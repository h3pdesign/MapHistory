#!/usr/bin/env python3
"""Builds the museum of writers (src/writers.js) from data/writers.txt and data/fontane.txt.

python3 scripts/writers.py [FOLDER]      needs shapely; with FOLDER also the pictures, which needs Pillow and numpy

Run it after scripts/history.py. Writes public/writers/writers.json, {licences, writers}, public/writers/maps.json, {id: map of the
places of a life} as scripts/lifemap.py draws them, and public/writers/fontane.json, his own room. With FOLDER it fetches the
portraits from Wikimedia Commons into public/writers/people, only those in the public domain or under CC0, CC BY or CC BY-SA, and
draws public/writers/brandenburg.webp, the ground of the map of Fontane's walks, from the relief of the globe.

Pairs are [English, German], years [year, 1 if uncertain] or 0.
"""
import json,math,sys
from shapely.geometry import shape
from lifemap import chart,portraits,read,root,year

out = root/'public'/'writers'
WEST,EAST,SOUTH,NORTH = 11.75,14.65,51.75,53.25
WIDE = 1200
HIGH = round(WIDE/(EAST-WEST)/math.cos(math.radians((SOUTH+NORTH)/2))*(NORTH-SOUTH))
pair = lambda text:[text.split('~')[0],text.split('~')[-1]]
def lines(name):return (root/'data'/name).read_text().splitlines()

def ground(target):
    """Brandenburg between WEST, EAST, SOUTH and NORTH, 1200 pixels wide: the relief on old paper, lakes and rivers in blue."""
    import numpy
    from PIL import Image,ImageDraw,ImageFilter
    # Tiles of level 4 span 2.25 degrees with 1080 pixels and an edge of 2, the first one begins at 9 W and 47.25 N.
    size,step = 1080,2.25
    sheets = [Image.new('L',(2*size,2*size),128) for _ in range(2)]
    for i in (9,10):
        for j in (-3,-2):
            tile = Image.open(root/'public'/'earth'/f'4-{i}-{j}.webp').convert('L')
            for k,sheet in enumerate(sheets):sheet.paste(tile.crop((2,2+k*(size+4),2+size,2+size+k*(size+4))),((i-9)*size,(j+3)*size))
    west,north = -9+9*step,47.25+3*step
    frame = [(lon-west)/step*size for lon in (WEST,EAST)]
    top = [(north-lat)/step*size for lat in (NORTH,SOUTH)]
    relief,shore = [numpy.asarray(sheet.resize((WIDE,HIGH),Image.LANCZOS,(frame[0],top[0],frame[1],top[1])),float) for sheet in sheets]
    light = numpy.clip((relief-numpy.median(relief))/70,-1,1)[...,None]
    paper = numpy.array([238,228,203.])
    picture = paper+numpy.where(light>0,light*14,light*70*numpy.array([.8,.9,1.1]))
    water = numpy.clip((126-shore)/6,0,1)[...,None]
    picture = picture*(1-water)+numpy.array([120,158,172.])*water
    picture = Image.fromarray(numpy.clip(picture,0,255).astype('uint8'))
    large = Image.new('L',(WIDE*2,HIGH*2))
    pen = ImageDraw.Draw(large)
    for rank,parts in json.loads((root/'public'/'earth'/'rivers-centre.json').read_text()):
        for part in parts:
            line = [((lon-WEST)/(EAST-WEST)*WIDE*2,(NORTH-lat)/(NORTH-SOUTH)*HIGH*2) for lon,lat in part]
            if any(-50<x<WIDE*2+50 and -50<y<HIGH*2+50 for x,y in line):pen.line(line,255,7 if rank<=5 else 4,'curve')
    picture.paste((120,158,172),(0,0),large.resize((WIDE,HIGH),Image.LANCZOS))
    picture.save(target,quality=58,method=6)

def main(folder=None):
    titles = {(row[0],row[9]):(row[10],int(not row[1])) for row in read('index')}
    writers,files,kinds,points = [],{},{},{}
    for line in lines('writers.txt'):
        if not line or line[0]=='#':continue
        if line[0]=='@':
            key,_,name,born,died,hall,land,gnd,kind = line[1:].split('|')
            writer = dict(id=key,name=pair(name),born=year(born),died=year(died),hall=int(hall),land=pair(land),short=[],life=[],works=[],places=[],events=[],kin=[],
                sources=[['Deutsche Biographie',f'https://www.deutsche-biographie.de/pnd{gnd}.html']])
            writers.append(writer)
            points[key],kinds[key] = [],kind
            continue
        mark,rest = line[0],line[2:].split('|')
        assert mark=='v' and len(rest)==4 or len(rest)=={'f':1,'s':2,'t':2,'w':5,'v':3,'p':5,'e':2,'l':3,'q':2}[mark],line
        if mark=='f':files[key] = rest[0]
        elif mark=='s':writer['short'] = rest
        elif mark=='t':writer['life'] = rest
        elif mark=='w':writer['works'].append([year(rest[0]),*rest[1:]])
        elif mark=='v':writer['quote'] = [*rest[:2],*pair(rest[2]),*rest[3:]]
        elif mark=='p':
            points[key].append([float(v) for v in rest[0].split()])
            writer['places'].append([rest[1],*pair(rest[2]),*rest[3:]])
        elif mark=='e':
            event = int(rest[0]),rest[1]
            german,exact = titles[event]
            writer['events'].append([*event,german,exact])
        elif mark=='l':writer['kin'].append(rest)
        elif mark=='q':writer['sources'].append(rest)
    ids = {writer['id'] for writer in writers}
    for writer in writers:
        assert all(writer[part] for part in ('short','life','works','places')),writer['id']
        assert {other[0] for other in writer['kin']}<=ids-{writer['id']},writer['id']

    room = dict(life=[],novels=[],truth=[],places=[],poems=[])
    for line in lines('fontane.txt'):
        if line[:1]=='#':continue
        if line[:1]=='@':
            key,when,title,other,*about = line[1:].split('|')
            room['poems'].append(dict(id=key,year=int(when),title=title,other=other,about=about,verses=[[]]))
            continue
        if room['poems']:
            verses = room['poems'][-1]['verses']
            if not line:verses.append([])
            else:
                assert line.count('|')==1,line
                verses[-1].append(line.split('|'))
            continue
        if not line:continue
        mark,rest = line[0],line[2:].split('|')
        assert len(rest)=={'y':5,'n':5,'x':4,'b':4,'p':5}[mark],line
        if mark=='y':room['life'].append([int(rest[0]),*rest[1:]])
        elif mark=='n':room['novels'].append([int(rest[0]),*rest[1:]])
        elif mark=='x':room['novels'][-1].append(rest)
        elif mark=='b':room['truth'].append(rest)
        else:
            lon,lat = map(float,rest[0].split())
            assert WEST<lon<EAST and SOUTH<lat<NORTH,line
            room['places'].append([(lon-WEST)/(EAST-WEST)*WIDE,(NORTH-lat)/(NORTH-SOUTH)*HIGH,int(rest[1]),*rest[2:]])
    # The pins move apart where they would cover each other. In percent of the map.
    for _ in range(200):
        for i,a in enumerate(room['places']):
            for b in room['places'][:i]:
                far = math.dist(a[:2],b[:2])
                if far<40:
                    x,y = [(one-other)/far*(40-far)/2 for one,other in zip(a[:2],b[:2])]
                    a[0] += x;a[1] += y;b[0] -= x;b[1] -= y
    for place in room['places']:place[:2] = round(place[0]/WIDE*100,2),round(place[1]/HIGH*100,2)
    for poem in room['poems']:poem['verses'] = [verse for verse in poem['verses'] if verse]

    out.mkdir(exist_ok=True)
    target = out/'writers.json'
    if folder:
        licences,shown = portraits(folder,files,out/'people')
        ground(out/'brandenburg.webp')
    else:
        old = json.loads(target.read_text())
        licences,shown = old['licences'],{writer['id']:writer['portrait'][:3] for writer in old['writers'] if writer['portrait']}
    for writer in writers:writer['portrait'] = [*shown[writer['id']],kinds[writer['id']]] if writer['id'] in files else 0
    land = [shape(part).buffer(0) for part in json.loads((root/'public'/'land.json').read_text())['geometries']]
    def write(name,data):(out/name).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    write('writers.json',{'licences':licences,'writers':writers})
    write('maps.json',{key:chart(land,spots) for key,spots in points.items()})
    write('fontane.json',room)
    print(len(writers),'writers,',sum(len(writer['works']) for writer in writers),'works,',len(files),'portraits,',target.stat().st_size,'bytes')

if __name__=='__main__':main(*sys.argv[1:2])
