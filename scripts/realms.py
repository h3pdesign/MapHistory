"""Realms of one year from Cliopatria, fitted to the Natural Earth coast. Used by medieval.py and renaissance.py."""
import collections,json
import numpy as np
import shapely
from shapely.geometry import LineString,shape
from shapely.ops import linemerge,polygonize,unary_union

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
def smooth(line):
    if line.length < .05 * len(line.coords): return line  # already fine, see borders.py
    points=np.array(line.simplify(.07).coords)
    for _ in range(3):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*p.interiors]]
def build(source,year,rows,window,correct=None):
    """Areas in the order of their size with their row, tints, borders as (0,line), and the limit of the Empire as (1,line).

    rows start with the name in the source. correct(shapes) may change the areas by name before they are fitted.
    The source coast is general, so each area is carried to the finer coast."""
    wanted={r[0]:r for r in rows}
    shapes,empire={},None
    for f in json.load(open(source/'cliopatria.geojson'))['features']:
        p=f['properties']
        if not p['FromYear']<=year<=p['ToYear'] or p['Type']!='POLITY':continue
        if p['Name'] in wanted:shapes[p['Name']]=shapely.make_valid(shape(f['geometry'])).intersection(window)
        if p['Name']=='(Holy Roman Empire)':empire=shapely.make_valid(shape(f['geometry']))
    for name in wanted:
        if name not in shapes:print('no area for',name)
    if correct:correct(shapes)
    # The source counts Livonia to the Empire.
    empire=max(parts(empire,'Polygon'),key=lambda p:p.area)
    land=unary_union([shape(f['geometry']).simplify(.0015).buffer(0).intersection(window) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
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
