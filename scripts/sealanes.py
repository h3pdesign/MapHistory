"""Leads ships around land.

lead(stops) gives the whole course of a route between its stops, in degrees, detour(a,b) the same for a leg of a voyage. A long
way is first searched roughly, then coast.py leads it around the fine coast of close views. Around Hawaii and Tahiti the ways
also keep clear of the exact coast, because the fine coast misses or shifts small islands. What crosses land after all has to be
corrected in the data: node scripts/ashore.mjs lists it. A river or canal that ships use belongs in data/waterways.txt.

    python3 scripts/sealanes.py

leads the trade lanes in the finished maps around land. Run it after a script that writes one of the files in LANES.
Needs numpy and shapely.
"""
import heapq
import json
import math
from functools import cache
from itertools import accumulate
from multiprocessing import Pool

import numpy as np
import shapely
from shapely.affinity import translate

from coast import SLACK,curved,dry,firm,harbour,refine,tidy
from curves import ROOT,angle,arcs,land,vector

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

def circles(points):
    """A line of great circles between the points, cut every two degrees as in pieces() of src/voyage.js."""
    line = [tuple(points[0])]
    for a,b in zip(points,points[1:]):
        if tuple(a)==tuple(b):continue
        ends = vector(a),vector(b)
        part = arcs(ends,max(1,math.ceil(math.degrees(angle(*ends))/2)))
        part[:,0] = np.unwrap(part[:,0],period=360)
        part[:,0] += 360*round((line[-1][0]-part[0,0])/360)
        line += [tuple(map(float,p)) for p in part[1:]]
    return line

def led(line,stay):
    """A line of circles() around the land it touches. Only the parts beside land change, and the points in stay remain."""
    old = set(line)
    way = refine(line)
    # The great circle needs no points of its own, except where the way leaves it.
    kept = [p for i,p in enumerate(way) if i in (0,len(way)-1) or p in stay or p not in old or way[i-1] not in old or way[i+1] not in old]
    return tidy(kept,stay)

def detour(a,b):
    """The points to add to a leg of a voyage, which follows the great circle."""
    ends = harbour(a),harbour(b)
    line = circles(ends)
    stay = line[0],line[-1]
    # Turns in a harbour stay as they are.
    line = led(line,stay) if dry(line)>SLACK and math.dist(*stay)>.02 else [*stay]
    line = [p for q,r in zip(line,line[1:]) for p in (q,*clear(q,r))]+line[-1:]
    if ends[0]==a:line = line[1:]
    if ends[1]==b:line = line[:-1]
    found = [[round((x+180)%360-180,3),round(y,3)] for x,y in line]
    return [p for i,p in enumerate(found) if p not in ([*a],[*b]) and (not i or p!=found[i-1])]

def mend(points):
    """A leg of a voyage with its bends, led around what the bends touch."""
    line = circles(points)
    if dry(line)<=SLACK*2 or math.dist(line[0],line[-1])<.02:return points
    way = led(line,(line[0],line[-1]))
    if dry(circles(way))>=dry(line):return points
    return [points[0],*([round((x+180)%360-180,3),round(y,3)] for x,y in way[1:-1]),points[-1]]

@cache
def fine(a,b):
    if a>b:return fine(b,a)[::-1]
    return tuple(tidy(refine([a,*lane(a,b),b]),(a,b)))

def lead(stops):
    """The whole course of a ship between its stops, and where each stop is on it. Places inland move to their harbour."""
    stops = [harbour(tuple(p)) for p in stops]
    course,at = [stops[0]],[0]
    for a,b in zip(stops,stops[1:]):
        if a!=b:
            leg = fine(a,b)
            course += [p for q,r in zip(leg,leg[1:]) for p in (*clear(q,r),r)]
        at.append(len(course)-1)
    # The bends get their own points, so the stops are looked up again.
    drawn,spots,n = firm(course),[0],0
    for i in at[1:]:
        while drawn[n]!=course[i]:n += 1
        spots.append(n)
    return drawn,spots

def leads(routes):
    """lead() for many routes at once, on all processors."""
    with Pool() as pool:return dict(zip(routes,pool.imap(lead,routes,4)))

def lane(a,b):
    if a>b:return lane(b,a)[::-1]
    if (a,b) in known:return known[a,b]
    long = math.dist(a,b)
    dry,found = over([a,b]),[]
    if dry>max(.12,.03*long):
        line = search(a,b,max(.05,long/250),max(3,long*.4))
        # A long way is searched roughly. refine() leads it around the fine coast.
        length = lambda points:sum(math.hypot((q[0]-p[0])*math.cos(math.radians((p[1]+q[1])/2)),q[1]-p[1]) for p,q in zip(points,points[1:]))
        if over(line)<dry*.5 and length(line)<4*length([a,b])+1:found = line[1:-1]
        else:print(f'  no way by sea from {a} to {b}')
    known[a,b] = found
    return found

# Where the maps keep their lanes, how to find a sea lane in a row, where its points begin and their unit.
LANES = [
    *((name,'lanes',lambda row:row[6],lambda row,line:[*row[:6],line],1000) for name in ('colonies/map','danishcolonies/map','eastindia/map','empire/map','expansion/map')),
    ('caliphates/map','routes',lambda row:row[4] if row[0]=='s' else None,lambda row,line:[*row[:4],line],1000),
    *((f'mongols/{name}','routes',lambda row:row[1:] if row[0]>1 else None,lambda row,line:[row[0],*line],unit) for name,unit in (('map',1000),('detail',10000)))]

def mended(points):
    """A lane whose stops are no longer known apart from its bends. It stays as it is if it keeps off land."""
    points = [p for i,p in enumerate(points) if not i or p!=points[i-1]]
    if dry([p for p,_ in curved(points)])<=SLACK:return points
    line = [harbour(p) for p in points]
    line = [p for i,p in enumerate(line) if not i or p!=line[i-1]]
    return firm(tidy(refine(line),set(points)))

def main():
    for name,key,get,put,unit in LANES:
        file = ROOT/f'public/{name}.json'
        data = json.loads(file.read_text())
        rows = [i for i,row in enumerate(data[key]) if get(row)]
        lines = [list(zip((v/unit for v in accumulate(get(data[key][i])[::2])),(v/unit for v in accumulate(get(data[key][i])[1::2])))) for i in rows]
        with Pool() as pool:found = pool.map(mended,lines,1)
        changed = 0
        for i,old,new in zip(rows,lines,found):
            if new==old:continue
            changed += 1
            whole = np.round(np.array(new)*unit).astype(int)
            data[key][i] = put(data[key][i],np.diff(whole,axis=0,prepend=[[0,0]]).ravel().tolist())
        if changed:file.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
        print(name,changed,'of',len(rows),'lanes changed')

if __name__=='__main__':main()
