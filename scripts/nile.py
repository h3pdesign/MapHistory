"""The Nile of earlier times for the map of Egypt, and its course through Sudan and Egypt for all other maps.

Usage: python3 scripts/nile.py OVERTURE_FOLDER

OVERTURE_FOLDER holds water.parquet, the features of Overture Maps (OpenStreetMap, ODbL) from 29.3 to 34.4 E and
15.4 to 31.7 N. Run it after scripts/egypt.py, after scripts/plans.py for Memphis and after `scripts/earth.py … rivers`.

public/egypt/old.json   courses: of the river at Memphis, the same as on the plan of the city. years: first and last,
                        ring: the water, joined to today's river, edges: its banks, now: the reach of today that did not exist
                        branch: [first year, last year, ring] of the lost western branch
                        rest: lines of the Bahr el-Libeini, 1/20000 of a degree, like the courses
                        The branch is in 1/10000 of a degree, each point from the one before.
public/earth/rivers.json  the lines of the Nile from Khartoum to the sea, after the middle of the river in OpenStreetMap

The western branch joins the places that Ghoneim and others describe (Communications Earth & Environment 5, 2024,
CC BY 4.0, doi.org/10.1038/s43247-024-01379-7) with the hollows in the elevation model along the foot of the desert.
It is approximate, and so is its width of 400 metres: they found 200 to 700.
"""
import heapq,json,math,sys
from collections import defaultdict
from pathlib import Path
import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.affinity
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Polygon,box

root=Path(__file__).parent.parent/'public'
WEST='''31.2060,29.4400 31.2010,29.4600 31.2120,29.4800 31.2230,29.5000 31.2270,29.5200 31.2330,29.5400 31.2330,29.5600
31.2310,29.5800 31.2290,29.6000 31.2285,29.6200 31.2290,29.6400 31.2310,29.6600 31.2385,29.6800 31.2430,29.7000 31.2430,29.7200
31.2420,29.7400 31.2380,29.7600 31.2350,29.7800 31.2365,29.7950 31.2365,29.8100 31.2350,29.8200 31.2310,29.8350 31.2320,29.8500
31.2300,29.8620 31.2295,29.8750 31.2230,29.8870 31.2110,29.9000 31.2010,29.9120 31.1880,29.9280 31.1760,29.9450 31.1600,29.9600
31.1460,29.9720 31.1470,29.9850 31.1380,30.0000 31.1290,30.0200 31.1200,30.0400 31.1240,30.0600 31.1240,30.0800'''

KHARTOUM,FORK=(32.49,15.635),(31.142,30.171)
FAR=math.cos(math.radians(29.8))
REACH=(31.15,29.70,31.40,29.968)

def pack(points,unit):
    whole=np.round(np.array(points)*unit).astype(int)
    whole=whole[np.r_[True,np.abs(np.diff(whole,axis=0)).sum(1)>0]]
    return [*whole[0].tolist(),*np.diff(whole,axis=0).ravel().tolist()]
def unpack(numbers,unit):return np.cumsum(np.array(numbers).reshape(-1,2),axis=0)/unit
def soft(points):
    for _ in range(3):
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2),points[-1:]])
    return points
# A river of a width in metres that narrows over so many metres at its northern end.
def broad(points,width,narrow):
    line=LineString(soft(points)*[FAR,1]);long=line.length*111195
    steps=np.arange(0,long,60)
    half=[max(12,width/2*min(1,(long-s)/narrow))/111195 for s in steps]
    at=[np.array(line.interpolate(s/111195).coords[0]) for s in steps]
    parts=[shapely.MultiPoint([a,b]).convex_hull.buffer((h+k)/2) for a,b,h,k in zip(at,at[1:],half,half[1:])]
    ring=shapely.union_all(parts).simplify(.00003).exterior
    return np.array(ring.coords)/[FAR,1]

rows=pq.read_table(Path(sys.argv[1])/'water.parquet').to_pylist()
lines=defaultdict(list)
for r in rows:
    shape=shapely.from_wkb(r['geometry'])
    if 'Line' in shape.geom_type:lines[(r['names'] or {}).get('primary') if isinstance(r['names'],dict) else r['names']].append(shape)

# The map of Egypt.
memphis=json.loads((root/'plans/memphis.json').read_text())['items']
today=shapely.union_all([Polygon(unpack(r,20000)).buffer(0) for r in json.loads((root/'egypt/detail.json').read_text())['river']]).intersection(box(*REACH))
scaled=lambda shape,x:shapely.transform(shape,lambda p:p*[x,1])
# One stretch of water: the old course, longer by a kilometre at both ends, and today's river before and after it, with rounded corners
# where they meet. What is left of today's river to the east of the old course is the reach that did not exist yet.
def joined(ring):
    course=Polygon(unpack(ring,1e6)).buffer(0)
    west,south,east,north=course.bounds
    middle=lambda lat:np.mean(course.intersection(LineString([(31,lat),(32,lat)])).coords,axis=0)
    def on(end,inner,far):
        a,b=middle(end),middle(inner)
        return shapely.union_all([course.intersection(box(31,min(end,inner),32,max(end,inner))),shapely.affinity.translate(course.intersection(box(31,min(end,inner),32,max(end,inner))),*((a-b)*far))])
    long=shapely.union_all([course,on(south+.002,south+.012,.9),on(north-.002,north-.012,.9)])
    now=[p for p in shapely.get_parts(today.intersection(box(31,south-.004,32,north+.004)).difference(long)) if p.area>2e-6 and p.representative_point().x>middle(min(max(p.representative_point().y,south+.001),north-.001))[0]]
    now=shapely.union_all(now)
    water=scaled(shapely.union_all([course,today.difference(now.buffer(1e-6)).intersection(shapely.union_all([box(31,REACH[1],32,south+.012),box(31,north-.012,32,REACH[3])]))]),FAR)
    water=water.buffer(.0012).buffer(-.0024).buffer(.0012)
    water=max(shapely.get_parts(scaled(water,1/FAR)),key=lambda p:p.area).simplify(.00003)
    edges=water.boundary.difference(shapely.union_all([box(31,REACH[1]-1,32,REACH[1]+.0003),box(31,REACH[3]-.0003,32,REACH[3]+1)]))
    edges=shapely.line_merge(edges) if edges.geom_type!='LineString' else edges
    outer=[p for p in shapely.get_parts(now) if p.area>2e-6]
    return {'ring':[pack(r.coords,2e4) for r in (water.exterior,*water.interiors)],'edges':[pack(l.coords,2e4) for l in shapely.get_parts(edges)],'now':[pack(r.coords,2e4) for p in outer for r in (p.exterior,*p.interiors)]}
courses=[{'years':[i[2],i[3]],**joined(i[10][0])} for i in memphis if i[0]=='h' and i[5].startswith('Nile')]
assert len(courses)==3
branch=[-3000,-1550,*pack(broad(np.array([[float(v) for v in p.split(',')] for p in WEST.split()]),400,6000),1e4)]
rest=shapely.line_merge(shapely.union_all(lines['Bahr el Libeini'])).simplify(.0001)
# Where the map has short gaps the line runs on.
rest=sorted((list(l.coords) if l.coords[0][1]<l.coords[-1][1] else list(l.coords)[::-1] for l in shapely.get_parts(rest)),key=lambda l:l[0][1])
bridges=[LineString([a[-1],b[0]]) for a,b in zip(rest,rest[1:]) if math.dist(a[-1],b[0])<.02]
rest=shapely.line_merge(shapely.union_all([*map(LineString,rest),*bridges]))
rest=[pack(part.coords,20000) for part in shapely.get_parts(rest)]
(root/'egypt/old.json').write_text(json.dumps({'courses':courses,'branch':branch,'rest':rest},separators=(',',':')))
print(len(courses),'courses,',len(rest),'lines of the Bahr el-Libeini')

# The lines of the river for all maps: the shortest way along them from Khartoum to each mouth.
links=defaultdict(dict)
key=lambda p:(round(p[0],5),round(p[1],5))
for name in ('نهر النيل','النيل','Nile','النيل الأبيض','فرع رشيد','فرع دمياط',None):
    for shape in lines[name]:
        # The bed below the Merowe reservoir has no name there.
        if not name and not shape.within(box(32,18.6,32.7,19.2)):continue
        points=[key(p) for p in shape.coords]
        for a,b in zip(points,points[1:]):links[a][b]=links[b][a]=math.dist(a,b)
def way(start,end):
    nearest=lambda goal:min(links,key=lambda p:math.dist(p,goal))
    start,end=nearest(start),nearest(end)
    best,before,queue={start:0},{},[(0,start)]
    while queue:
        far,p=heapq.heappop(queue)
        if p==end:break
        if far>best[p]:continue
        for q,step in links[p].items():
            if far+step<best.get(q,1e9):best[q]=far+step;before[q]=p;heapq.heappush(queue,(far+step,q))
    course=[end]
    while course[-1]!=start:course.append(before[course[-1]])
    return course[::-1]
# Short gaps between the parts are closed.
def part(start):
    found,queue={start},[start]
    while queue:
        for q in links[queue.pop()]:
            if q not in found:found.add(q);queue.append(q)
    return found
while True:
    first=part(min(links,key=lambda p:math.dist(p,KHARTOUM)))
    others=[p for p in links if p not in first]
    if not others:break
    first=list(first)
    far,at=cKDTree(others).query(first)
    if far.min()>.1:break
    p,q=first[far.argmin()],others[at[far.argmin()]]
    links[p][q]=links[q][p]=math.dist(p,q)
courses=[[KHARTOUM,*way(KHARTOUM,FORK)],way(FORK,(30.371,31.459)),way(FORK,(31.845,31.526))]
file=root/'earth/rivers.json'
rivers=json.loads(file.read_text())
# Its older lines there: all their points lie along the river between Khartoum and the sea.
old=lambda rank,line:rank==1 and all(29.9<x<34.2 and 15.6<y<31.6 for x,y in line)
kept=[[rank,[line for line in found if not old(rank,line)]] for rank,found in rivers]
new=[1.0,[[[round(x,4),round(y,4)] for x,y in LineString(line).simplify(.0008).coords] for line in courses]]
kept=[r for r in kept if r[1]]
kept.insert(next(i for i,r in enumerate(kept) if r[0]>1),new)
file.write_text(json.dumps(kept,separators=(',',':')))
print(len(rivers),'->',len(kept),'rivers,',[len(l) for l in new[1]],'points of the Nile')
