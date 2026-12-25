"""Shared steps for the maps of overseas empires drawn by src/colonialMap.js, which describes map.json.

expansion.py is an example. build() takes
  states  (power, first year, last year, area). Areas come from polities() or are drawn by hand.
          A fifth value True keeps the area as it is, without fitting it to the coast: for the exact lands of today.
          In its place can stand the area for close views, already carried out to sea
  names   lines  English|German|longitude,latitude|power or empty|first|last|width in degrees
  posts   lines  rank|English|German if different|longitude,latitude|kind|power first last, power first last
  lanes   lines  English|German|power|kind|first|last|longitude,latitude longitude,latitude ...
  journeys  lines  power and the ids of its journeys in Discovering the World
build() writes map.json and, for close views, detail.json with the shapes in 1/10000 of a degree. Those reach out to sea,
where the coast of src/shore.js cuts them.
"""
import functools
import json
import sqlite3
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import box,shape
from shapely.ops import unary_union
from realms import coarse

root = Path(__file__).resolve().parents[1]
FINE = 10000
# The powers behind the tints of public/africastates, see TINTS in africastates.py.
AFRICA='BFPSGIKNO1234D'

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
def india(source):
    """Function that gives a state of OpenHistoricalMap in India in a year, or in the year nearest to it. SOURCES/ohm-india.geojson comes from scripts/asia.py."""
    found={}
    for f in json.load(open(source/'ohm-india.geojson'))['features']:
        p=f['properties']
        found.setdefault(p['en'],[]).append((p['first'],p['last'],shapely.make_valid(shape(f['geometry']))))
    return lambda name,year:min(found[name],key=lambda s:max(s[0]-year,year-s[1]+1,0))[2]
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
REACH=.16
@functools.cache
def seaward(source):
    """Function that carries an area out to sea. A general outline also takes the strip along the coast that it misses.

    others are the lands of the neighbours in the same years, which stay as they are."""
    raw=[p for f in json.load(open(source/'ne_10m_land.geojson'))['features'] for p in parts(shapely.make_valid(shape(f['geometry'])))]
    shapely.prepare(raw)
    tree,cells=shapely.STRtree(raw),[box(x,y,x+5,y+5) for x in range(-180,180,5) for y in range(-60,85,5)]
    land=[]
    for cell in cells:
        near=tree.query(cell,predicate='intersects')
        land.append(unary_union(parts(unary_union(shapely.intersection([raw[i] for i in near],cell)))) if len(near) else shapely.Polygon())
    inland=[]
    for cell in cells:
        around=cell.buffer(REACH*1.5,join_style='mitre')
        ground=shapely.intersection([raw[i] for i in tree.query(around,predicate='intersects')],around)
        inland.append(unary_union([g.simplify(.01).buffer(-REACH,quad_segs=2) for g in parts(ground)]).intersection(cell) if len(ground) else shapely.Polygon())
    small=[g for g in raw if g.area<4]
    smaller,squares=shapely.STRtree(small),shapely.STRtree(cells)
    def under(area,store):return unary_union([store[i] for i in squares.query(area,predicate='intersects')])
    done={}
    def carried(piece,exact,others=()):
        key=piece.wkb,exact,*(o.wkb for o in others)
        if key in done:return done[key]
        near=piece.simplify(.02).buffer(REACH,quad_segs=1 if exact else 2).simplify(.03 if exact else 0)
        if exact:strip=near.difference(under(near,land))
        else:
            strip=near.difference(under(near,inland))
            for i in smaller.query(near,predicate='intersects'):
                ground=small[i]
                cover=ground.intersection(piece).area/ground.area
                # As in coast(): small islands belong wholly to whoever holds most of them.
                if cover>.45 or ground.area<.25 and cover>.2:strip=strip.union(ground.buffer(REACH/2,quad_segs=2))
                elif cover<.02:strip=strip.difference(ground.buffer(.02,quad_segs=1))
            strip=strip.difference(unary_union(others))
        whole=shapely.union_all([piece,strip],grid_size=1e-4)
        done[key]=[shapely.Polygon(p.exterior,[i for i in p.interiors if shapely.Polygon(i).area>.002]) for p in parts(whole,1e-4)]
        return done[key]
    return carried
def africa():
    """The lands of Africa since 1800 from public/africastates as (tint, English name, first year, last year, area, area for close views)."""
    folder,made=root/'public/africastates',{}
    overview=json.loads((folder/'map.json').read_text())
    for data,unit in (overview,1000),(json.loads((folder/'detail.json').read_text()),10000):
        lines=[]
        for steps in data['arcs']:
            x=y=0;line=[]
            for i in range(0,len(steps),2):
                x+=steps[i];y+=steps[i+1];line.append((x/unit,y/unit))
            lines.append(line)
        for state,_,rings,first,last in data['shapes']:
            rings=[[p for n in ring for p in (lines[n] if n>=0 else lines[~n][::-1])] for ring in rings]
            area=shapely.make_valid(shapely.build_area(shapely.MultiLineString(rings)))
            for year in range(first,last+1):made.setdefault((state,year),[None,None])[unit>1000]=area
    found=[]
    for (state,year),(area,close) in sorted(made.items(),key=lambda m:m[0]):
        if area is None or close is None:continue
        if found and found[-1][0]==state and found[-1][2]==year-1 and found[-1][3] is area and found[-1][4] is close:found[-1][2]=year
        else:found.append([state,year,year,area,close])
    letters=dict(zip(overview['tints'],AFRICA))
    return [(letters[overview['tints'][overview['states'][s][4]]],overview['states'][s][0],*rest) for s,*rest in found]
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
def lines(runs,unit,tolerance,least):
    """The parts as shapes [power, first year, last year, rings] and their lines, for joinArcs() in src/arcs.js.

    runs has the spans of years of each part by power and rings. Rings are split where their neighbours change. Each line is
    simplified and stored once, so that all shapes with this border agree, in all years. ~n is line n backwards.
    Rings come in 1/10000 of a degree, where lines that are the same still are the same. Lines leave in 1/unit."""
    rings={r:np.frombuffer(r,int).reshape(-1,2)[:-1] for _,part in runs for r in part}
    ids={r:p[:,0]*2**24+p[:,1] for r,p in rings.items()}
    spots,where=np.unique(np.concatenate(list(ids.values())),return_inverse=True)
    ways,at=[],0
    for r,p in ids.items():
        ids[r]=where[at:at+len(p)];at+=len(p)
        ways.append(np.stack([ids[r],np.roll(ids[r],-1)],1))
    ways=np.unique(np.sort(np.concatenate(ways),axis=1),axis=0)
    node=np.bincount(ways.ravel(),minlength=len(spots))>2
    table,known,made=[],{},{}
    for r,points in rings.items():
        cuts=np.flatnonzero(node[ids[r]])
        start=cuts[0] if len(cuts) else int(ids[r].argmin())
        points=np.concatenate([np.roll(points,-start,axis=0),points[start:start+1]])
        cuts=[*(cuts-start),len(points)-1] if len(cuts) else [0,len(points)-1]
        refs,whole=[],[]
        for a,b in zip(cuts,cuts[1:]):
            line=points[a:b+1]
            key,back=line.tobytes(),line[::-1].tobytes()
            if key not in known:
                if back in known:known[key]=(~known[back][0],known[back][1][::-1])
                else:
                    # An island that would shrink to a line is simplified less.
                    for part in (1,3,10):
                        slim=shapely.get_coordinates(shapely.simplify(shapely.LineString(line),tolerance*FINE/part))
                        if len(cuts)>2 or len(slim)>4:break
                    known[key]=len(table),slim
                    table.append(pack(slim,unit/FINE))
            refs.append(known[key][0]);whole.extend(known[key][1])
        made[r]=refs if len(whole)>3 and shapely.Polygon(whole).area>least*FINE**2/4 else None
    grouped={}
    for (power,part),years in runs.items():
        for first,last in years:grouped.setdefault((power,first,last),[]).extend(made[r] for r in sorted(part,key=len,reverse=True) if made[r])
    return dict(arcs=table,shapes=[[power,first,last,rings] for (power,first,last),rings in sorted(grouped.items(),key=lambda s:s[0][1]) if rings])
def build(source,folder,span,powers,empires,states,names,posts,lanes,journeys='',tolerance=.012,least=.0006,detail=True):
    fitted,carried=coast(source),seaward(source) if detail else None
    def store(runs,areas,least,power,first,last):
        # A part that stays the same from one state to the next is stored once with all its years.
        g=shapely.set_precision(areas,1/FINE)
        rings=tuple(np.round(np.array(r.coords)*FINE).astype(int).tobytes() for p in parts(g,least) for r in [p.exterior,*p.interiors] if shapely.Polygon(r).area>least)
        if not rings:return
        years=runs.setdefault((power,rings),[])
        if years and first<=years[-1][1]+1:years[-1][1]=max(last,years[-1][1])
        else:years.append([first,last])
    runs,fine={},{}
    areas=[area for _,_,_,area,*_ in states]
    tree=shapely.STRtree(areas)
    for power,first,last,area,*exact in states:
        # Neighbours that hold their land for at least half of these years.
        beside=[] if exact or not detail else [i for i in tree.query(area.buffer(REACH),predicate='intersects') if states[i][0]!=power
            and 2*(min(last,states[i][2])-max(first,states[i][1])+1)>=last-first+1]
        pieces=parts(area,1e-5)
        drawn=exact and exact[0] is not True
        if drawn and detail:store(fine,exact[0],1e-5,power,first,last)
        for piece in pieces:store(runs,piece if exact else fitted(piece),least,power,first,last)
        if not detail:continue
        # Parts of a general outline so close together that their strips would lie over each other are carried as one.
        if not exact:pieces=[shapely.multipolygons(near) for ground in parts(unary_union([p.buffer(REACH+.01,quad_segs=2) for p in pieces])) if (near:=[p for p in pieces if p.intersects(ground)])]
        else:pieces=[shapely.multipolygons(pieces)] if pieces else []
        for piece in pieces:
            around=piece.envelope.buffer(2*REACH)
            others=[o for i in beside if not (o:=areas[i].intersection(around)).is_empty]
            for part in [] if drawn else carried(piece,bool(exact),others):store(fine,part,1e-4,power,first,last)
    data=dict(span=span,powers=powers,empires=empires,
        **lines(runs,1000,tolerance,least),
        names=[],posts=[],lanes=[])
    data['arcs']=coarse(data['arcs'],5)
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
    if detail:
        (out/'detail.json').write_text(json.dumps(lines(fine,10000,.0025,1e-4),separators=(',',':'))+'\n')
        print('detail',(out/'detail.json').stat().st_size//1024,'KB')
    print(len(data['shapes']),'shapes,',len(data['names']),'names,',len(data['posts']),'posts,',len(data['lanes']),'lanes,',(out/'map.json').stat().st_size//1024,'KB')
