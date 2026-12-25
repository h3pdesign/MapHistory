"""Realms of one year from Cliopatria, fitted to the Natural Earth coast. Used by medieval.py and renaissance.py."""
import collections,json
import numpy as np
import shapely
from shapely.geometry import LineString,Polygon,shape
from shapely.ops import linemerge,polygonize,unary_union

# The Balkans and Anatolia,whose borders scripts/balkans.py draws finer. Beyond it the borders stay,and towards its edge the new course nears the old one.
ZONE=Polygon([(13.4,44.4),(14.5,45.15),(15.6,45.7),(17,45.55),(18.6,45.45),(20,45.4),(21.3,45.1),(21.9,45.25),(22.6,45.75),(24.5,46),(25.3,46.5),
    (24.9,47.6),(24.6,48.4),(26.5,48.9),(29.5,48.4),(31,47.2),(31.8,46.2),(34,43.9),(40,43.4),(42.5,42.7),(45,42),(45.5,38),(44,36.5),(41,35.5),
    (36.5,34.7),(32,34.2),(24,34.3),(20.5,35.6),(18.7,39.5),(17.5,42.2),(15,43)])
# Asia, whose borders scripts/asia.py draws finer. From the Aegean along the coast of the Levant and through the Red Sea.
ASIA=Polygon([(26, 65.8), (26, 34.2), (32.2, 32), (32.3, 29.9), (34, 27.4), (38.6, 20), (42.3, 14.5), (43.3, 12.5), (45, 11.8), (52, 13), (60, -11.3), (149.8, -11.3), (149.8, 65.8)])
# Areas that Cliopatria lacks, for scripts/persia.py: Persis, the Indus lands with Gandhara, the Panjab up to the Hyphasis, and Sind,
# and their part west of the river. Drawn roughly by hand after the standard accounts and laid along rivers and ridges like
# all others. They stand in the result under these names, each in a year of its own.
HAND = {
    'Hand: Persis': (-9001, [(50, 30.6), (51.2, 31.6), (54.5, 31.4), (57.5, 28.6), (57.2, 26), (50, 26)]),
    'Hand: Indus': (-9002, [(66.3, 24.6), (66.9, 26.5), (67.6, 28.6), (69, 31), (70, 33.2), (71, 34.8), (73.2, 35), (74.6, 33.4), (75.8, 31.9), (74.6, 30.6), (72.2, 29.2), (70.6, 27.6), (69.6, 25.8), (69.2, 23.9), (67.5, 23.5)]),
    'Hand: Western Indus': (-9003, [(66.3, 24.6), (66.9, 26.5), (67.6, 28.6), (69, 31), (70, 33.2), (71, 34.8), (73.2, 35), (73.4, 33.6), (72.2, 32), (71, 30), (70, 28.2), (69.4, 25.8), (69.2, 23.9), (67.5, 23.5)])}

def parts(g,kind):
    return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y]
        x,y=a,b
    return out
def coarse(item,step):
    """Packed lines, in lists of any depth, on a grid of so many units. Points that lines share stay shared, and the file gets much smaller."""
    if not item or not isinstance(item,list):return item
    if len(item)<4 or not all(isinstance(v,int) for v in item):return [coarse(v,step) for v in item]
    out,x,y,p,q=[],0,0,0,0
    for i in range(0,len(item),2):
        x,y=x+item[i],y+item[i+1]
        a,b=round(x/step)*step,round(y/step)*step
        if out and (a,b)==(p,q):continue
        out+=[a-p,b-q]
        p,q=a,b
    return out if len(out)>2 else [*out,0,0]
def fine(line):
    """Whether borders.py, balkans.py, europe.py or asia.py drew this line already, with points closer than the grid of the source."""
    return line.length<.08*len(line.coords) or ZONE.contains(line)
def smooth(line):
    if fine(line):return line
    points=np.array(line.simplify(.07).coords)
    for _ in range(3):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*p.interiors]]
def join(arcs,ring):
    """The numbered lines of a ring, ~n backwards, as one line in steps, like joinArcs in src/arcs.js."""
    points=[]
    for n in ring:
        line=np.cumsum(np.array(arcs[n if n>=0 else ~n]).reshape(-1,2),axis=0)
        if n<0:line=line[::-1]
        points+=line[1 if points else 0:].tolist()
    return pack(points,1)
def napoleon(root,year,name='map'):
    """The states of one year from public/napoleon as [group,English,German,longitude,latitude,rings]. The rings are lines in
    steps of 1/1000 degree, with the name detail in 1/10000. A ring within another is a hole."""
    read=lambda n:json.load(open(root/f'public/napoleon/{n}.json'))
    data,drawn=read('map'),read(name)
    at=next(i for i,(_,first,last,*_) in enumerate(data['stages']) if first<=year<=last)
    areas=[r[5] for r in data['sheets'][at]['states']] if name=='map' else drawn['sheets'][at]['states']
    return [[*r[:5],[join(drawn['arcs'],ring) for ring in rings]] for r,rings in zip(data['sheets'][at]['states'],areas)]
def share(periods):
    """Outlines that stay the same from one date to another stand in the file once, in 1/1000 degree. The realms hold their numbers."""
    known={}
    for p in periods:
        for r in p['realms']:r[6]=[known.setdefault(tuple(ring),len(known)) for ring in r[6]]
    return dict(shapes=[list(ring) for ring in known],unit=1000,periods=periods)
def build(source,year,rows,window,correct=None,features=None,land=None):
    """Areas in the order of their size with their row, tints, borders as (0,line), and the limit of the Empire as (1,line).

    rows start with the name in the source. correct(shapes) may change the areas by name before they are fitted.
    The source coast is general, so each area is carried to the finer coast. features and land replace the two files of source."""
    wanted={r[0]:r for r in rows}
    shapes,empire={},None
    for f in features or json.load(open(source/'cliopatria.geojson'))['features']:
        p=f['properties']
        if not p['FromYear']<=year<=p['ToYear'] or p['Type']!='POLITY':continue
        if p['Name'] in wanted:shapes[p['Name']]=shapely.make_valid(shape(f['geometry'])).intersection(window)
        if p['Name']=='(Holy Roman Empire)':empire=shapely.make_valid(shape(f['geometry']))
    for name in wanted:
        if name not in shapes:print('no area for',name)
    if correct:correct(shapes)
    # The source counts Livonia to the Empire.
    empire=max(parts(empire,'Polygon'),key=lambda p:p.area)
    land=unary_union([shape(f['geometry']).simplify(.0015).buffer(0).intersection(window) for f in land or json.load(open(source/'ne_10m_land.geojson'))['features']])
    land=unary_union([p for p in parts(land,'Polygon') if p.area>.0004])
    total=unary_union([g.buffer(0) for g in shapes.values()])
    coast=land.boundary.simplify(.03).buffer(.16,quad_segs=1)
    missing=land.intersection(total.buffer(.15,quad_segs=2)).difference(total).intersection(coast)
    areas,used=[],None
    for name,_ in sorted(shapes.items(),key=lambda s:s[1].area):
        area=shapes[name].buffer(0)
        if used:area=area.difference(used)
        used=unary_union([used,area]) if used else area
        gap=missing.intersection(area.buffer(.15,quad_segs=2))
        missing=missing.difference(gap)
        area=area.intersection(land).union(gap).buffer(.002,quad_segs=1).buffer(-.002,quad_segs=1)
        areas.append((wanted[name],area))
    # The source draws borders as steps of its grid. Round the lines between two realms, keep the coast,
    # and give enclaves smaller than a few places to the realm around them.
    shore=land.boundary.simplify(.01).buffer(.03,quad_segs=1)
    shapely.prepare(shore)
    net=unary_union([a.boundary for _,a in areas])
    arcs=[l if shore.intersects(l) and shore.intersection(l).length>l.length*.5 else smooth(l) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas]
    shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        if cell.area<.0004:continue
        inside=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
        if owner is None:continue
        if cell.area<.05 and owners[owner].area>.3:
            beside=[(cell.boundary.intersection(a.boundary.buffer(.03)).length,i) for i,a in enumerate(owners) if i!=owner and a.distance(cell)<.03]
            if beside and max(beside)[0]>cell.length*.8:owner=max(beside)[1]
        cells[owner].append(cell)
    areas=[(row,unary_union(c)) for (row,_),c in zip(areas,cells) if c]
    # Neighbours never share a colour.
    tint={}
    for i,(row,area) in sorted(enumerate(areas),key=lambda a:-a[1][1].area):
        near=area.buffer(.05,quad_segs=1)
        taken=collections.Counter(tint[j] for j in tint if near.intersects(areas[j][1]))
        tint[i]=min(range(6),key=lambda c:(taken[c],(c+i)%6))
    print(len(areas),'realms')
    inland=land.boundary.simplify(.03).buffer(.13,quad_segs=1)
    def inner(line):return parts(linemerge(g) if (g:=line.difference(inland)).geom_type=='MultiLineString' else g,'LineString')
    borders=[(0,l) for l in inner(unary_union([a.simplify(.003).boundary for _,a in areas]))]
    borders=[(k,l) for k,l in borders if l.length>.05]
    limit=[(1,smooth(l)) for l in inner(empire.buffer(0).boundary) if l.length>.3]
    return areas,tint,borders,limit
