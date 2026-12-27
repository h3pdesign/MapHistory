"""Shared by scripts/astronomers.py and scripts/writers.py: the maps of a life, the portraits, the rows of the event database."""
import json,math
from pathlib import Path
from shapely.geometry import box
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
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

def portraits(cache,files,target):
    """Fetches {id: file on Commons} into the folder target. Returns the licences and {id: [title, author, licence]}."""
    from concurrent.futures import ThreadPoolExecutor
    from portraits import FREE,commons,fetch,plain,scan
    found = commons(cache,list(dict.fromkeys(file.split('#')[0] for file in files.values())),960)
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
