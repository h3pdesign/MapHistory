#!/usr/bin/env python3
"""Build public/<id>/stages.json: who held which land of a war on certain days. Needs shapely.

Usage: python3 scripts/fronts.py COUNTRIES [ID …]
  COUNTRIES  countries-10m.json of the npm package world-atlas 2 (Natural Earth, public domain).
             - if no zone is part of a present country
  ID         files to build, such as ww2. All without it

data/fronts/<id>.txt describes the days for the states in public/<id>/map.json. Its lines, with # for comments:

  side X | #8f7466 | Axis | Achsenmächte            a side with its colour. V, - and others are free letters
  own Italy | X 1940-06-10 | W 1943-10-13           the side of a state itself from these days on, - before
  zone Austria | now Austria                        a part of a state: its overlap with a present country, with a
  zone Alsace | 1914 German Empire                  state of July 1914 (public/ww1), or, after "not", what lies
  zone Gains | not now Hungary                      outside. "in" and points narrow it: "| now Poland in 14,50 18,50 …"
  show east1941 | 1941-12-05                        the stage that belongs to a campaign of data/campaigns
  usual 1942-11-01                                  the stage for a view of the whole war
  note | Text | Text                                the line below the key, in place of that on fronts
  plain                                             every side in full colour, for a war without occupied states

  = 1941-12-05 | Caption | Bildunterschrift         a stage. What it does not mention stays as in the one before
  ~ East | Eastern Front | Ostfront | 30.2,59.9 …   a front of this day, longitude and latitude of its points
                                                    "same" instead of points keeps the line of the last stage
  X Poland; Greece                                  a side holds whole states
  X Soviet Union | East 20,43 20,60                 or the land between a front and further points. The first line
  S Poland | East Poland                            about a state in a stage replaces what held before, the next
                                                    ones add to it. A name of a zone stands for that zone
  free Belgium                                      a state is back with its own side
  name Bohemia and Moravia | Czechoslovakia | Tschechoslowakei      another label from this day on
"""
import gzip,json,math,re,sys
from pathlib import Path
import shapely
from shapely.geometry import MultiPolygon,Polygon
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
polygons = lambda g:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>1e-6]

def unfold(numbers,unit):
    out,x,y = [],0,0
    for i in range(0,len(numbers),2):
        x += numbers[i];y += numbers[i+1]
        out.append((x/unit,y/unit))
    return out
def states_of(folder):
    names = [s[0] for s in json.loads((root/'public'/folder/'map.json').read_text())['states']]
    detail = json.loads((root/'public'/folder/'detail.json').read_text())
    return names,[evenodd([unfold(r,10000) for r in rings]) for rings in detail]
def evenodd(rings):
    # Holes follow as rings of their own.
    shapes = sorted((shapely.make_valid(Polygon(r)) for r in rings if len(r)>2),key=lambda p:-p.area)
    out = []
    tree = shapely.STRtree(shapes)
    for i,p in enumerate(shapes):
        inside = [j for j in tree.query(p.representative_point(),'within') if j<i]
        if len(inside)%2:continue
        holes = [shapes[j] for j in tree.query(p,'contains') if j>i]
        out.append(p.difference(unary_union(holes)) if holes else p)
    return unary_union(out)
def straight(points):
    """A ring that crosses the date line, such as Chukotka's, runs on beyond 180 degrees."""
    out,turn = [],0
    for i,(x,y) in enumerate(points):
        if i:turn += 360*((points[i-1][0]-x>180)-(x-points[i-1][0]>180))
        out.append((x+turn,y))
    return out
def around(area):
    west,_,east,_ = area.bounds
    turns = [t for t,beyond in ((0,True),(360,west<-180),(-360,east>180)) if beyond]
    return unary_union([shapely.transform(area,lambda p:p+(t,0)) for t in turns])
def countries(file):
    data = json.loads(Path(file).read_text())
    (sx,sy),(tx,ty) = data['transform']['scale'],data['transform']['translate']
    arcs = [[(x*sx+tx,y*sy+ty) for x,y in unfold([n for step in arc for n in step],1)] for arc in data['arcs']]
    line = lambda n:arcs[n] if n>=0 else arcs[~n][::-1]
    ring = lambda parts:[c for k,n in enumerate(parts) for c in line(n)[bool(k):]]
    out = {}
    for item in data['objects']['countries']['geometries']:
        if not item.get('arcs'):continue
        groups = [item['arcs']] if item['type']=='Polygon' else item['arcs']
        rings = [[r for r in map(straight,map(ring,g)) if len(r)>3] for g in groups]
        out[item['properties']['name']] = around(unary_union([shapely.make_valid(Polygon(g[0],g[1:])) for g in rings if g]))
    return out
def curve(points):
    """A smooth line through all points (centripetal Catmull-Rom)."""
    points = [p for i,p in enumerate(points) if not i or p!=points[i-1]]
    if len(points)<3:return points
    ends = [tuple(2*a-b for a,b in zip(points[0],points[1])),*points,tuple(2*a-b for a,b in zip(points[-1],points[-2]))]
    out = [points[0]]
    for a,b,c,d in zip(ends,ends[1:],ends[2:],ends[3:]):
        t = [0]
        for p,q in ((a,b),(b,c),(c,d)):t.append(t[-1]+max(1e-6,math.dist(p,q)**.5))
        for k in range(1,7):
            u = t[1]+(t[2]-t[1])*k/6
            mix = lambda p,q,m,n:tuple((p[i]*(t[n]-u)+q[i]*(u-t[m]))/(t[n]-t[m]) for i in (0,1))
            e,f,g = mix(a,b,0,1),mix(b,c,1,2),mix(c,d,2,3)
            out.append(mix(mix(e,f,0,2),mix(f,g,1,3),1,2))
    return out
def steps(points):
    out,last = [],(0,0)
    for x,y in points:
        p = (round(x*1000),round(y*1000))
        if out and p==last:continue
        out += [p[0]-last[0],p[1]-last[1]];last = p
    return out
def numbers(text):
    return [tuple(map(float,p.split(','))) for p in text.split()]

now = {} if sys.argv[1]=='-' else countries(sys.argv[1])
old_names,old_shapes = states_of('ww1')
before = dict(zip(old_names,old_shapes))

def build(file):
    folder = file.stem
    names,shapes = states_of(folder)
    index = {n:i for i,n in enumerate(names) if n}
    sides,own,zones,shows,usual,note,plain,stages = {},{},{},{},None,None,False,[]
    lands,known = [],{}
    held,labels,fronts,lines,fresh = {},{},{},{},set()
    def number(state):
        state = state.strip()
        i = int(state[1:]) if state.startswith('#') else index.get(state)
        assert i is not None,f'no state {state}'
        return i
    def area(i,text,lines):
        """The outline of a part of state i, reaching beyond the state itself."""
        if text in zones:
            rule,_,inside = zones[text].partition(' in ')
            outside = rule.startswith('not ')
            when,_,name = rule.removeprefix('not ').partition(' ')
            if when=='all':other = shapes[i]
            else:
                source = {'now':now,'1914':before,'state':{n:shapes[k] for n,k in index.items()}}[when]
                assert name in source,f'no country {name}'
                other = source[name].buffer(.02 if not outside else 0)
            piece = shapes[i].difference(other.buffer(.02)) if outside else shapes[i].intersection(other)
            if inside:piece = piece.intersection(shapely.make_valid(Polygon(numbers(inside))))
            piece = piece.buffer(-.01).buffer(.01)
            assert piece.area>1e-4,f'{text} is empty'
            # Beyond the coast as far as the states of coast.json, see warborders.py.
            grown = piece.buffer(.2).difference(shapes[i].difference(piece).buffer(-.004))
            return shapely.make_valid(grown).simplify(.008)
        points = []
        for word in re.findall(r'\[[^]]+\]|\S+',text):
            if ',' in word:points.append(tuple(map(float,word.split(','))))
            else:
                back = word.startswith('-')
                line = lines[word.lstrip('-')]
                points += line[::-1] if back else line
        assert len(points)>3,text
        return shapely.make_valid(shapely.segmentize(Polygon(points),2))
    def finish():
        if not stages:return
        date = stages[-1][0]
        out = {}
        for i in range(len(names)):
            mine = '-'
            for side,since in own.get(i,[]):
                if since<=date:mine = side
            holder,parts = held.get(i,(None,[]))
            made,taken = [],None
            # Later parts lie over earlier ones, so each loses what the next ones cover.
            for side,text,then in reversed(parts):
                shape = area(i,text,then)
                if taken:shape = shape.difference(taken)
                taken = unary_union([taken,shape]) if taken else shape
                shape = shape.intersection(shapes[i].envelope.buffer(1.5))
                rings = [[*line.coords] for p in polygons(shape) if p.intersection(shapes[i]).area>2e-4 for line in (p.exterior,*p.interiors)]
                if not rings:
                    print('  nothing of',names[i],'in',date,side,text[:40]);continue
                key = json.dumps([steps(r) for r in rings])
                if key not in known:known[key] = len(lands);lands.append(json.loads(key))
                made.append([side,known[key]])
            if mine!='-' or holder or made:out[i] = [mine,holder or mine,*made[::-1]]
        stages[-1] += [out,[[en,de,steps(line)] for en,de,line in fronts.values() if en],dict(labels)]
    for count,line in enumerate(file.read_text().splitlines(),1):
        line = line.strip()
        if not line or line.startswith('#'):continue
        try:
            head,*rest = [v.strip() for v in line.split('|')]
            word,_,after = head.partition(' ')
            if word=='side':sides[after] = rest
            elif word=='own':
                for state in after.split(';'):own[number(state)] = [r.split() for r in rest]
            elif word=='zone':zones[after] = rest[0]
            elif word=='show':shows[after] = rest[0]
            elif word=='usual':usual = after
            elif word=='note':note = rest
            elif word=='plain':plain = True
            elif word=='=':
                finish()
                assert not stages or after>stages[-1][0]
                stages.append([after,*rest]);fronts = {};fresh = set()
            elif word=='~':
                en,de,points = rest if len(rest)==3 else ('','',rest[0])
                fronts[after] = (en,de,lines[after] if points=='same' else curve(numbers(points)))
                lines = {**lines,after:fronts[after][2]}
            elif word=='name':labels[number(after)] = rest
            elif word=='free':
                for state in after.split(';'):held[number(state)] = (None,[]);fresh.add(number(state))
            else:
                assert word in sides,f'no side {word}'
                for state in after.split(';'):
                    i = number(state)
                    if i not in fresh:
                        fresh.add(i)
                        # A part on its own leaves the rest to the state.
                        held[i] = (None,[])
                    holder,parts = held[i]
                    held[i] = (holder,[*parts,(word,rest[0],lines)]) if rest else (word,parts)
        except (AssertionError,ValueError,KeyError) as error:
            raise SystemExit(f'{file.name}:{count}: {error!r}\n{line[:120]}')
    finish()
    order = [s[0] for s in stages]
    data = dict(sides=sides,usual=order.index(usual),shows={k:order.index(v) for k,v in shows.items()},zones=lands,stages=stages,**(dict(note=note) if note else {}),**(dict(plain=True) if plain else {}))
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (root/'public'/folder/'stages.json').write_text(text)
    print(folder,len(stages),'stages,',len(lands),'zones,',len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
for file in sorted((root/'data/fronts').glob('*.txt')):
    if not sys.argv[2:] or file.stem in sys.argv[2:]:build(file)
