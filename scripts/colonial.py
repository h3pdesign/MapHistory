"""Shared steps for the maps of overseas empires drawn by src/colonialMap.js, which describes map.json.

expansion.py is an example. build() takes
  states  (power, first year, last year, area). Areas come from polities() or are drawn by hand.
          A fifth value True keeps the area as it is, without fitting it to the coast
  names   lines  English|German|longitude,latitude|power or empty|first|last|width in degrees
  posts   lines  rank|English|German if different|longitude,latitude|kind|power first last, power first last
  lanes   lines  English|German|power|kind|first|last|longitude,latitude longitude,latitude ...
  journeys  lines  power and the ids of its journeys in Discovering the World
"""
import json
import sqlite3
from pathlib import Path
import shapely
from shapely.geometry import box,shape
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
GRID = 1e-3

def parts(g,least=0):
    return [p for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>least]
def pack(points,unit=1000):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y]
        x,y=a,b
    return out
def polities(source):
    """Function that gives the area of a polity of Cliopatria in a year, empty where it has none."""
    found={}
    for f in json.load(open(source/'cliopatria.geojson'))['features']:
        p=f['properties']
        found.setdefault(p['Name'],[]).append((p['FromYear'],p['ToYear'],f['geometry']))
    def at(name,year):
        return unary_union([shapely.make_valid(shape(g)) for a,b,g in found[name] if a<=year<=b] or [shapely.Polygon()])
    return at
def coast(source):
    """Function that fits a general outline to the coast of Natural Earth."""
    land=[p for f in json.load(open(source/'ne_10m_land.geojson'))['features'] for p in parts(shapely.make_valid(shape(f['geometry'])).simplify(.004).buffer(0),2e-4)]
    tree=shapely.STRtree(land)
    done={}
    def fitted(piece):
        key=piece.normalize().wkb
        if key in done:return done[key]
        near=piece.buffer(.16,quad_segs=2)
        out=[]
        for i in tree.query(near,predicate='intersects'):
            ground=land[i]
            cover=ground.intersection(piece).area/ground.area
            # Small islands belong wholly to whoever holds most of them.
            if ground.area<4 and cover>.45 or ground.area<.25 and cover>.2:out.append(ground);continue
            if ground.area<4 and cover<.02:continue
            shore=ground.boundary.intersection(near.envelope).buffer(.16,quad_segs=2)
            out.append(ground.intersection(piece).union(ground.intersection(near).intersection(shore)))
        done[key]=unary_union(out).buffer(.003,quad_segs=1).buffer(-.003,quad_segs=1) if out else shapely.Polygon()
        return done[key]
    return fitted
def fields(text,count):
    for row in text.strip().splitlines():
        if not row or row.startswith('#'):continue
        cells=[c.strip() for c in row.split('|')]
        assert len(cells)==count,row
        yield cells
def spot(text):
    x,y=map(float,text.split(','))
    assert -180<=x<=360 and -90<=y<=90,text
    return x,y
def build(source,folder,span,powers,empires,states,names,posts,lanes,journeys='',tolerance=.012,least=.0006):
    fitted,runs=coast(source),{}
    # A part that stays the same from one state to the next is stored once with all its years.
    for power,first,last,area,*exact in states:
        for piece in parts(area,1e-5):
            g=shapely.set_precision((piece if exact else fitted(piece)).simplify(tolerance),GRID)
            rings=tuple(tuple(pack(r.coords)) for p in parts(g,least) for r in [p.exterior,*p.interiors] if r.is_closed and shapely.Polygon(r).area>least)
            if not rings:continue
            years=runs.setdefault((power,rings),[])
            if years and first<=years[-1][1]+1:years[-1][1]=max(last,years[-1][1])
            else:years.append([first,last])
    grouped={}
    for (power,rings),years in runs.items():
        for first,last in years:grouped.setdefault((power,first,last),[]).extend(rings)
    data=dict(span=span,powers=powers,empires=empires,
        shapes=[[power,first,last,sorted(rings,key=len,reverse=True)] for (power,first,last),rings in sorted(grouped.items(),key=lambda s:s[0][1])],
        names=[],posts=[],lanes=[])
    for en,de,at,power,first,last,wide in fields(names,7):
        assert not power or power in powers,en
        data['names'].append([en,de,*spot(at),power,int(first),int(last),float(wide)])
    for rank,en,de,at,kind,owners in fields(posts,6):
        held=[]
        for owner in owners.split(','):
            power,first,last=owner.split()
            assert power in powers and int(first)<=int(last) and (not held or held[-1][2]<int(first)),en
            held.append([power,int(first),int(last)])
        assert kind in 'cfpms' and rank in '012',en
        data['posts'].append([int(rank),*spot(at),en,de,kind,held])
    data['posts'].sort(key=lambda p:p[0])
    for en,de,power,kind,first,last,line in fields(lanes,7):
        assert power in powers and kind in 'te',en
        data['lanes'].append([en,de,power,kind,int(first),int(last),pack([spot(p) for p in line.split()])])
    with sqlite3.connect((root/'public/expeditions/expeditions.sqlite').as_uri()+'?mode=ro',uri=True) as archive:
        known={id for id, in archive.execute('SELECT id FROM expeditions')}
    for line in journeys.strip().splitlines():
        power,*ids=line.split()
        assert power in powers and set(ids)<=known,line
        data.setdefault('journeys',[]).extend([i,power] for i in ids)
    out=root/'public'/folder
    out.mkdir(exist_ok=True)
    (out/'map.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(data['shapes']),'shapes,',len(data['names']),'names,',len(data['posts']),'posts,',len(data['lanes']),'lanes,',(out/'map.json').stat().st_size//1024,'KB')
