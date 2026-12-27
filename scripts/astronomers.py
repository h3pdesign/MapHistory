#!/usr/bin/env python3
"""Builds the hall of astronomers of the science section (src/astronomers.js) from data/astronomers.txt.

python3 scripts/astronomers.py [FOLDER]      needs shapely; with FOLDER also the portraits, which needs Pillow

Run it after scripts/science.py. Writes public/science/astronomers.json, {licences, people}, and
public/science/astronomers-maps.json, {id: [land as an SVG path, dots [x, y, true x, true y]]}, a small map 480 by 270 of
the places of each person. With FOLDER it fetches the portraits from Wikimedia Commons, only those in the public domain or
under CC0, CC BY or CC BY-SA, into public/science/people/ID.webp, 384 by 480 pixels. A file may be followed by
"#x,y,width", the middle of the top edge and the width of the part to show, as parts of the width of the picture.

A person: [id, name en, de, born, died, room, culture, in short en, de, life en, de, places [years, en, de, what en, de],
events [year, title en, de, 1 if the year is exact, 1 for an entry of the science section], experiments, others [id, en,
de], sources [name, address], portrait [title on Commons, author, licence, kind] or 0]. Years are [year, 1 if uncertain].
"""
import json,math,re,sys
from pathlib import Path
from shapely.geometry import box,shape
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
science = root/'public'/'science'
width,height = 480,270

def read(kind):
    files = sorted((root/'public'/'history').glob(kind+'-*.json'),key=lambda f:int(f.stem.split('-')[1]))
    return [row for file in files for row in json.loads(file.read_text())]

def year(text):
    return [int(text.lstrip('~')),int(text[0]=='~')] if text else 0

def chart(land,points):
    """The land around the points and the dots, pushed apart where they would cover each other."""
    west,east = min(p[0] for p in points),max(p[0] for p in points)
    south,north = min(p[1] for p in points),max(p[1] for p in points)
    x,y = (west+east)/2,(south+north)/2
    shrink = math.cos(math.radians(y))
    span = max((east-west)*1.35,(north-south)*1.5*width/height/shrink,(24 if len(points)==1 else 16)/shrink)
    scale = width/span
    tall = scale/shrink
    # A large map stays between the poles.
    y = min(max(y,-82+height/2/tall),82-height/2/tall) if height/tall<164 else 0
    spot = lambda lon,lat:(width/2+(lon-x)*scale,height/2-(lat-y)*tall)
    edge = 6/scale
    frame = box(x-span/2-edge,y-height/2/tall-edge,x+span/2+edge,y+height/2/tall+edge)
    near = unary_union([part.intersection(frame) for part in land if part.intersects(frame)]).simplify(.9/scale)
    path = ''
    for part in getattr(near,'geoms',[near]):
        if part.geom_type!='Polygon' or part.area*scale*tall<5:continue
        for ring in [part.exterior,*[hole for hole in part.interiors if box(*hole.bounds).area*scale*tall>30]]:
            line = ' '.join(f'{round(a)} {round(b)}' for a,b in (spot(*p[:2]) for p in ring.coords[:-1]))
            path += f'M{line}Z'
    true = [spot(*p) for p in points]
    dots = [list(p) for p in true]
    for _ in range(200):
        for i,a in enumerate(dots):
            for j,b in enumerate(dots):
                far = math.dist(a,b)
                if i<j and far<25:
                    turn = math.atan2(b[1]-a[1],b[0]-a[0]) if far>.01 else j*2.4
                    push = (25-far)/2
                    for dot,sign in ((a,-1),(b,1)):
                        dot[0] = min(max(dot[0]+sign*push*math.cos(turn),14),width-14)
                        dot[1] = min(max(dot[1]+sign*push*math.sin(turn),14),height-14)
    return [path,[[round(v) for v in (*dot,*spot_)] for dot,spot_ in zip(dots,true)]]

def portraits(cache,files):
    from concurrent.futures import ThreadPoolExecutor
    from portraits import FREE,commons,fetch,plain,scan
    found = commons(cache,list(dict.fromkeys(file.split('#')[0] for file in files.values())),960)
    target = science/'people'
    target.mkdir(exist_ok=True)
    licences,shown = [],{}
    def save(item):
        person,file = item
        name,_,part = file.partition('#')
        info = found[name]
        meta = info['extmetadata']
        licence = meta['LicenseShortName']['value']
        assert FREE.match(licence),(name,licence)
        picture = scan(fetch(cache,info,True),info)
        wide = picture.width
        x,y,size = [float(v)*wide for v in part.split(',')] if part else (wide/2,0,min(wide,picture.height*.8))
        size = min(size,wide,(picture.height-y)*.8)
        left = min(max(0,x-size/2),wide-size)
        picture = picture.crop((round(left),round(y),round(left+size),round(y+size*1.25)))
        side = min(384,picture.width)
        picture.resize((side,round(side*1.25)),1).save(target/(person+'.webp'),quality=62,method=6)
        return person,info['title'],plain(meta.get('Artist',{}).get('value','')),[licence,meta.get('LicenseUrl',{}).get('value','')]
    with ThreadPoolExecutor(3) as pool:
        for person,title,author,licence in pool.map(save,files.items()):
            if licence not in licences:licences.append(licence)
            shown[person] = [title,author,licences.index(licence)]
    for file in target.glob('*.webp'):
        if file.stem not in files:file.unlink()
    return licences,shown

people,files,kinds,points = [],{},{},{}
titles = {(row[0],row[9]):(row[10],int(not row[1])) for row in read('index')}
entries = {}
for line in (root/'data'/'science.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    when,title,_,_,names = line.split('|')
    entries[int(when),title] = [name.split('~')[0] for name in names.split(';')]

for line in (root/'data'/'astronomers.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    if line[0]=='@':
        key,name,born,died,room,culture,file,kind = line[1:].split('|')
        english,german = name.split('~')[0],name.split('~')[-1]
        person = [key,english,german,year(born),year(died),int(room),culture,'','','','',[],[],[],[],[]]
        events = person[12]
        events += [when for when,names in entries.items() if english in names]
        people.append(person)
        points[key],kinds[key] = [],kind
        if file:files[key] = file
        continue
    mark,rest = line[0],line[2:].split('|')
    if mark=='s':person[7:9] = rest
    elif mark=='t':person[9:11] = rest
    elif mark=='p':
        spot,years,name,*what = rest
        assert len(what)==2,line
        points[key].append([float(v) for v in spot.split()])
        person[11].append([years,name.split('~')[0],name.split('~')[-1],*what])
    elif mark=='e':events.append((int(rest[0]),rest[1]))
    elif mark=='i':person[13] = rest[0].split()
    elif mark=='l':person[14].append(rest)
    elif mark=='q':person[15].append(rest)
    else:raise ValueError(line)

ids = {person[0] for person in people}
for person in people:
    assert all(person[1:3]) and all(person[7:11]) and person[11] and person[15],person[0]
    assert {other[0] for other in person[14]}<=ids-{person[0]} and all(len(other)==3 for other in person[14]),person[0]
    person[12] = [[*event,*titles[event],int(event in entries)] for event in sorted(set(person[12]))]

target = science/'astronomers.json'
if len(sys.argv)>1:licences,shown = portraits(sys.argv[1],files)
else:
    old = json.loads(target.read_text())
    licences,shown = old['licences'],{person[0]:person[16][:3] for person in old['people'] if person[16]}
for person in people:person.append([*shown[person[0]],kinds[person[0]]] if person[0] in files else 0)

land = [shape(part).buffer(0) for part in json.loads((root/'public'/'land.json').read_text())['geometries']]
def write(file,data):file.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
write(target,{'licences':licences,'people':people})
write(science/'astronomers-maps.json',{key:chart(land,spots) for key,spots in points.items()})
print(len(people),'astronomers,',len(files),'portraits,',target.stat().st_size,'bytes')
