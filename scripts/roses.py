#!/usr/bin/env python3
"""Build the counties, neighbours and places of the Wars of the Roses in public/roses. Needs shapely 2.1 and pyshp.

Usage: python3 scripts/roses.py SOURCES

SOURCES holds the two Natural Earth files that scripts/counties.py names. The lands across the Channel and the Calais
Pale come from the last period of public/hundred. scripts/fronts.py then tells who held which county, from
data/fronts/roses.txt. The format of map.json is described in src/worldWarMap.js and src/warPlaces.js.
"""
import gzip,json,re,sys
from itertools import accumulate
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from counties import load,polygons

root = Path(__file__).resolve().parents[1]
WINDOW = box(-11.6,46.4,9,61.2)
# German names where they differ.
GERMAN = {'Scotland':'Schottland','Ireland':'Irland','France':'Frankreich','Burgundy':'Burgund','Brittany':'Bretagne',
    'Denmark':'Dänemark','Holy Roman Empire':'Heiliges Römisches Reich','Swiss Confederation':'Eidgenossenschaft','Savoy':'Savoyen',
    'Calais Pale':'Calais','Channel Islands':'Kanalinseln'}
# Rank from 0 to 3, longitude, latitude, name, German name, kind and the years in which it shows.
PLACES = '''
0 -.12 51.51 London|London t
0 -1.082 53.96 York|York t
0 -1.51 52.408 Coventry|Coventry t
0 1.856 50.952 Calais|Calais t
0 -6.265 53.344 Dublin|Dublin t
0 -3.195 55.949 Edinburgh|Edinburgh t
0 -2.723 52.367 Ludlow|Ludlow c
0 -4.109 52.86 Harlech|Harlech c
1 -2.594 51.455 Bristol|Bristol t
1 -2.244 51.865 Gloucester|Gloucester t
1 -3.533 50.722 Exeter|Exeter t
1 -1.614 54.971 Newcastle|Newcastle t
1 -2.939 54.895 Carlisle|Carlisle t
1 -2.004 55.77 Berwick|Berwick t
1 -1.15 52.953 Nottingham|Nottingham t
1 -1.137 52.634 Leicester|Leicester t
1 -.884 52.223 Northampton|Northampton b 1460 1460
1 -.895 52.24 Northampton|Northampton t 1461 1487
1 -.337 51.754 St Albans|St Albans b 1455 1461
1 -.337 51.754 St Albans|St Albans t 1462 1487
1 -1.497 53.672 Wakefield|Wakefield b 1460 1461
1 -1.273 53.837 Towton|Towton b 1461 1461
1 -.2 51.664 Barnet|Barnet b 1471 1471
1 -2.161 51.985 Tewkesbury|Tewkesbury b 1471 1471
1 -1.41 52.591 Bosworth|Bosworth b 1485 1485
1 -.888 53.035 Stoke|Stoke b 1487 1487
1 -2.425 52.914 Blore Heath|Blore Heath b 1459 1459
1 -2.869 52.319 Mortimer’s Cross|Mortimer’s Cross b 1461 1461
1 -1.247 52.114 Edgecote|Edgecote b 1469 1469
1 -1.924 55.471 Hedgeley Moor|Hedgeley Moor b 1464 1464
1 -2.1 54.945 Hexham|Hexham b 1464 1464
1 -.536 52.686 Losecoat Field|Losecoat Field b 1470 1470
1 -1.807 54.284 Middleham|Middleham c
1 -1.711 55.609 Bamburgh|Bamburgh c
1 -1.591 52.348 Kenilworth|Kenilworth c
1 -4.921 51.677 Pembroke|Pembroke c
2 -1.304 53.695 Pontefract|Pontefract c
2 -.436 52.524 Fotheringhay|Fotheringhay c
2 -1.586 52.28 Warwick|Warwick c
2 -3.421 53.181 Denbigh|Denbigh c
2 -1.594 55.491 Dunstanburgh|Dunstanburgh c
2 -1.706 55.416 Alnwick|Alnwick c
2 -1.612 55.345 Warkworth|Warkworth c
2 -2.15 55.722 Norham|Norham c
2 -2.257 52.863 Eccleshall|Eccleshall c
2 -5.478 50.117 St Michael’s Mount|St Michael’s Mount c
2 1.87 50.869 Guînes|Guînes c
2 -1.005 54.088 Sheriff Hutton|Sheriff Hutton c
2 -3.174 54.063 Piel|Piel c
2 -3.391 51.948 Brecon|Brecon c
2 -2.676 51.644 Chepstow|Chepstow c
2 -2.85 51.77 Raglan|Raglan c
2 -1.273 53.712 Ferrybridge|Ferrybridge b 1461 1461
2 -2.399 51.66 Nibley Green|Nibley Green b 1470 1470
2 -1.541 53.807 Leeds|Leeds t
2 -2.754 52.708 Shrewsbury|Shrewsbury t
2 -2.891 53.191 Chester|Chester t
2 -2.221 52.192 Worcester|Worcester t
2 -2.716 52.056 Hereford|Hereford t
2 -1.797 51.069 Salisbury|Salisbury t
2 -1.258 51.752 Oxford|Oxford t
2 .121 52.205 Cambridge|Cambridge t
2 1.297 52.63 Norwich|Norwich t
2 -.54 53.231 Lincoln|Lincoln t
2 1.08 51.279 Canterbury|Canterbury t
2 1.34 51.274 Sandwich|Sandwich t
2 .397 52.752 Lynn|Lynn t
2 -4.309 51.856 Carmarthen|Carmarthen t
2 -4.662 52.084 Cardigan|Cardigan t
2 -3.58 50.351 Dartmouth|Dartmouth t
2 -2.458 50.608 Weymouth|Weymouth t
2 -.608 51.484 Windsor|Windsor c
2 -1.451 50.822 Beaulieu|Beaulieu a
2 -.127 51.4995 Westminster|Westminster a
3 -1.491 53.659 Sandal|Sandal c
3 -2.719 52.362 Ludford Bridge|Ludford Bridge b 1459 1459
3 -2.88 53.078 Holt|Holt c
3 -2.869 52.318 Wigmore|Wigmore c
3 -2.015 53.964 Skipton|Skipton c
3 -1.654 54.734 Brancepeth|Brancepeth c
3 -1.925 54.951 Bywell|Bywell c
3 -2.689 54.956 Naworth|Naworth c
3 -1.69 52.86 Tutbury|Tutbury c
3 1.701 52.65 Caister|Caister s 1469 1469
3 -.193 53.101 Tattershall|Tattershall c
3 -.783 52.895 Belvoir|Belvoir c
3 -1.226 53.484 Conisbrough|Conisbrough c
3 -2.873 52.159 Weobley|Weobley c
3 -1.826 52.683 Lichfield|Lichfield t
3 -2.117 52.806 Stafford|Stafford t
3 -.48 52.652 Stamford|Stamford t
3 -.642 52.912 Grantham|Grantham t
3 -.809 53.077 Newark|Newark c
3 -1.547 52.576 Atherstone|Atherstone t
3 -1.337 52.062 Banbury|Banbury t
3 -1.968 51.717 Cirencester|Cirencester t
3 -2.36 51.381 Bath|Bath t
3 -2.645 51.209 Wells|Wells t
3 -2.481 50.81 Cerne|Cerne a
3 -4.139 50.371 Plymouth|Plymouth t
3 -4.7 51.672 Tenby|Tenby t
3 -5.166 51.706 Dale|Dale t 1485 1485
3 -3.853 52.592 Machynlleth|Machynlleth t
'''

def unfold(ring,unit):
    return [(x/unit,y/unit) for x,y in zip(accumulate(ring[::2]),accumulate(ring[1::2]))]
def fold(shape,unit,least):
    """The rings of a shape as steps, without islands smaller than least."""
    out = []
    for p in polygons(shape):
        for ring in (p.exterior,*p.interiors):
            if Polygon(ring).area<least:continue
            points,last,steps = [(round(x*unit),round(y*unit)) for x,y in ring.coords[:-1]],(0,0),[]
            for q in points:
                if steps and q==last:continue
                steps += [q[0]-last[0],q[1]-last[1]];last = q
            if len(steps)>6:out.append(steps)
    return out
def even(rings,unit):
    """Rings of a realm, holes as rings of their own."""
    out = Polygon()
    for ring in rings:
        if len(ring)>6:out = out.symmetric_difference(shapely.make_valid(Polygon(unfold(ring,unit))))
    return out

shapes = load(sys.argv[1])
counties = set(shapes)-{'Scotland','Ireland','Isle of Man'}
hundred = json.loads((root/'public/hundred/map.json').read_text())
coast = even(json.loads((root/'public/hundred/detail.json').read_text())['land'],10000).intersection(WINDOW)
for name,_,_,_,_,_,rings,*_ in hundred['periods'][-1]['realms']:
    if name=='Scotland':continue
    area = even(rings,1000).buffer(.004).intersection(coast)
    if name=='England':
        shapes['Calais Pale'] = area.intersection(box(1.5,50.7,2.4,51.1))
        shapes['Channel Islands'] = area.intersection(box(-3,49,-1.95,49.8))
    elif area.area>.05:shapes[name] = area.difference(unary_union([shapes.get('Calais Pale',Polygon())]))
assert shapes['Calais Pale'].area>.02 and shapes['Channel Islands'].area>.01

states,detail = [],[]
for name,shape in shapes.items():
    county,near = name in counties,shape.simplify(.0012)
    point = shapely.maximum_inscribed_circle(max(polygons(shape),key=lambda p:p.area),.02).coords[0]
    if name=='Ireland':point = (-7.6,53.2)
    if name=='Scotland':point = (-4.1,56.8)
    states.append([name,GERMAN.get(name,name),round(point[0],2),round(point[1],2),'c' if county or name=='Isle of Man' else '-',0,fold(shape.simplify(.008),1000,.0012)])
    detail.append(fold(near,10000,.00004))
places = []
for line in PLACES.strip().splitlines():
    rank,lon,lat,name,german,kind,years = re.fullmatch(r'([0-3]) (\S+) (\S+) ([^|]+)\|(.+) ([tcabs])((?: \d{4}){0,2})',line).groups()
    places.append([int(rank),float(lon),float(lat),name,german,kind,*map(int,years.split())])
out = root/'public/roses'
out.mkdir(exist_ok=True)
for name,data in (('map',dict(states=states,places=places)),('detail',detail)):
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/f'{name}.json').write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
print(', '.join(s[0] for s in states))
