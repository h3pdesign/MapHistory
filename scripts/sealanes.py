"""Leads the sea routes of campaigns.py around land.

way(a,b) gives points to add between two stops, in degrees. Stops whose straight line stays on the water
get none, and so do ways up a river, where no water connects them on the map. Around Hawaii and Tahiti
the ways also keep clear of the exact coast, because the land of the globe misses or shifts small islands.
"""
import heapq
import json
import math
from itertools import accumulate

import numpy as np
import shapely
from shapely.affinity import translate

from curves import ROOT,arcs,land,vector

world = shapely.get_parts(shapely.unary_union([translate(land,turn) for turn in (-360,0,360)]))
tree = shapely.STRtree(world)
known = {}

def over(points,coast=None):
    line = shapely.LineString(points)
    return line.intersection(coast).length if coast is not None else sum(line.intersection(world[i]).length for i in tree.query(line,'intersects'))

def search(a,b,step,pad):
    """The cheapest way from a to b on a grid. It keeps off the shore where there is room."""
    west,east = min(a[0],b[0])-pad,max(a[0],b[0])+pad
    south,north = max(-85,min(a[1],b[1])-pad),min(85,max(a[1],b[1])+pad)
    x,y = np.arange(west,east,step),np.arange(south,north,step)
    gx,gy = np.meshgrid(x,y)
    view = shapely.box(west-1,south-1,east+1,north+1)
    coast = shapely.union_all([world[i].intersection(view) for i in tree.query(view,'intersects')])
    shapely.prepare(coast)
    margin = min(.15,step)
    wide = coast.buffer(margin)
    shapely.prepare(wide)
    cost = np.where(shapely.contains_xy(coast,gx,gy),50,np.where(shapely.contains_xy(wide,gx,gy),4,1)).tolist()
    cell = lambda p:(int(np.abs(y-p[1]).argmin()),int(np.abs(x-p[0]).argmin()))
    start,end = cell(a),cell(b)
    best,back,queue = {start:0},{},[(0,start)]
    slim = [math.cos(math.radians(v)) for v in y]
    while queue:
        spent,at = heapq.heappop(queue)
        if at==end:break
        if spent>best[at]:continue
        for i in (-1,0,1):
            for j in (-1,0,1):
                r,c = at[0]+i,at[1]+j
                if (i or j) and 0<=r<len(y) and 0<=c<len(x):
                    total = spent+math.hypot(i,j*slim[r])*cost[r][c]
                    if total<best.get((r,c),math.inf):
                        best[r,c] = total
                        back[r,c] = at
                        heapq.heappush(queue,(total,(r,c)))
    cells = [end]
    while cells[-1]!=start:cells.append(back[cells[-1]])
    line = [a,*[(float(x[c]),float(y[r])) for r,c in cells[-2:0:-1]],b]
    # Leave out every point that the line can do without.
    tight = coast.buffer(margin/2)
    shapely.prepare(tight)
    kept,i = [a],0
    while i<len(line)-1:
        # The furthest point that can be reached, looking ahead in growing steps.
        j,reach = i+1,1
        while reach:
            ahead = min(i+1+reach,len(line)-1)
            if ahead>j and shapely.LineString([line[i],line[ahead]]).intersection(tight).length<=step*.1:
                j = ahead
                reach = 0 if ahead==len(line)-1 else reach*2
            else:reach = 0
        while j<len(line)-1 and shapely.LineString([line[i],line[j+1]]).intersection(tight).length<=step*.1:j += 1
        kept.append(line[j])
        i = j
    return kept

def islands():
    """The exact coast of the Pacific islands, points around each at two distances, and the open water between these points."""
    for name in ('hawaii','tahiti'):
        rings = json.loads((ROOT/f'public/{name}/map.json').read_text())['coast']
        coast = shapely.union_all([shapely.make_valid(shapely.Polygon([(x/1e5,y/1e5) for x,y in zip(accumulate(r[::2]),accumulate(r[1::2]))])) for r in rings])
        coast = shapely.union_all([p.simplify(.001) for p in shapely.get_parts(coast) if p.area>1e-6])
        # Straits of a few kilometres between reefs, as between Raiatea and Tahaʻa, count as closed.
        near = coast.buffer(.03).buffer(-.02)
        marks = np.array([q for wide,rough in ((.008,.005),(.04,.03)) for p in shapely.get_parts(near.buffer(wide).simplify(rough)) for q in p.exterior.coords[1:]])
        shapely.prepare(coast)
        marks = marks[~shapely.contains_xy(near,marks)]
        i,j = np.triu_indices(len(marks),1)
        shapely.prepare(near)
        free = ~shapely.intersects(near,shapely.linestrings(np.stack([marks[i],marks[j]],1)))
        steps = np.full((len(marks),)*2,np.inf)
        steps[i[free],j[free]] = steps[j[free],i[free]] = np.hypot((marks[i,0]-marks[j,0])*np.cos(np.radians(marks[i,1])),marks[i,1]-marks[j,1])[free]
        yield coast,near,marks,steps

exact = []

def clear(a,b):
    """The shortest way from a to b that keeps off the exact coast of small islands, as points between them."""
    # Turns in a harbour stay as they are.
    if math.dist(a,b)<.1:return []
    if not exact:exact.extend(islands())
    turn = 360*round(((a[0]+b[0])/2+155)/360)
    ends = np.array([(p[0]-turn,p[1]) for p in (a,b)])
    for coast,near,marks,steps in exact:
        # A port may lie a little inland.
        def dry(lines):
            found = shapely.length(shapely.intersection(coast,lines))
            return np.where(found<.002,0,found)
        line = shapely.linestrings(ends)
        beside = shapely.length(shapely.intersection(near,line).difference(shapely.points(ends)[0].buffer(.05)).difference(shapely.points(ends)[1].buffer(.05)))
        if not dry(line) and beside<.01:continue
        ways = [shapely.linestrings(np.stack([np.broadcast_to(p,marks.shape),marks],1)) for p in ends]
        first,last = [200*dry(way)+3*shapely.length(shapely.intersection(near,way))+np.hypot((marks[:,0]-p[0])*np.cos(np.radians(marks[:,1])),marks[:,1]-p[1]) for p,way in zip(ends,ways)]
        # Dijkstra's algorithm, with a small price for every turn.
        best,back,left = first.copy(),np.full(len(marks),-1),np.ones(len(marks),bool)
        while left.any():
            at = int(np.where(left,best,np.inf).argmin())
            left[at] = False
            ahead = best[at]+steps[at]+.002
            shorter = left&(ahead<best)
            best[shorter],back[shorter] = ahead[shorter],at
        at,found = int((best+last).argmin()),[]
        while at>=0:
            found.append((float(marks[at,0]+turn),float(marks[at,1])))
            at = back[at]
        found = found[::-1]
        long = lambda points:sum(math.hypot((q[0]-p[0])*math.cos(math.radians(p[1])),q[1]-p[1]) for p,q in zip(points,points[1:]))
        return found if long([a,*found,b])<3*long([a,b])+.2 else []
    return []

def detour(a,b):
    """The same for a leg of a voyage, which follows the great circle. Only the part beside the islands changes."""
    line = arcs([vector(a),vector(b)],max(1,min(64,int(math.hypot((b[0]-a[0]+180)%360-180,b[1]-a[1])/.2))))
    line[:,0] = np.unwrap(line[:,0],period=360)
    line[:,0] += a[0]-line[0,0]
    # The end may lie beyond the date line.
    line = [a,*map(tuple,line[1:-1]),(b[0]+360*round((line[-1,0]-b[0])/360),b[1])]
    beside = [i for i,(p,q) in enumerate(zip(line,line[1:])) if clear(p,q)]
    if not beside:return []
    # Turn off half a degree before the land.
    first,last = beside[0],beside[-1]+1
    while first and math.dist(line[first],line[beside[0]])<.5:first -= 1
    while last<len(line)-1 and math.dist(line[last],line[beside[-1]+1])<.5:last += 1
    found = clear(line[first],line[last])
    if first:found = [line[first],*found]
    if last<len(line)-1:found.append(line[last])
    return [[round((float(x)+180)%360-180,3),round(float(y),3)] for x,y in found]

def way(a,b):
    """Around the land of the globe, then around the small islands."""
    course = [a,*lane(a,b),b]
    return [p for i,(q,r) in enumerate(zip(course,course[1:])) for p in ([q] if i else [])+clear(q,r)]

def lane(a,b):
    if a>b:return lane(b,a)[::-1]
    if (a,b) in known:return known[a,b]
    long = math.dist(a,b)
    dry,found = over([a,b]),[]
    if dry>max(.12,.03*long):
        line = search(a,b,max(.05,long/250),max(3,long*.4))
        # A long way is searched roughly, so the parts that still touch land are searched again.
        for _ in range(2):
            again = [line[0]]
            for p,q in zip(line,line[1:]):
                part = math.dist(p,q)
                if part<long*.8 and over([p,q])>.12:again += search(p,q,max(.03,part/250),max(1,part*.4))[1:]
                else:again.append(q)
            line = again
        length = lambda points:sum(math.hypot((q[0]-p[0])*math.cos(math.radians((p[1]+q[1])/2)),q[1]-p[1]) for p,q in zip(points,points[1:]))
        if over(line)<dry*.5 and length(line)<4*length([a,b])+1:found = line[1:-1]
        else:print(f'  no way by sea from {a} to {b}')
    known[a,b] = found
    return found
