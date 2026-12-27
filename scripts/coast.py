"""The fine coast and the ways that ships take along it, for sealanes.py and curves.py.

The coast is that of public/shore, the one that close views draw. data/waterways.txt lists the rivers and canals that ships
use, which count as water here. curved() is smooth() of src/curve.js, so that lead() can check a route as it is drawn.
"""
import heapq
import json
import math
from bisect import bisect
from collections import defaultdict,deque
from functools import cache
from itertools import accumulate
from pathlib import Path

import numpy as np
import shapely

ROOT = Path(__file__).resolve().parents[1]
# Degrees that a river or canal is wide here, and the size of a square of land that is searched at once.
WIDE,CELL = .03,2
# Shorter stretches on land, in degrees, are lost in the thickness of a line.
SLACK = .002

@cache
def rivers():
    lines = [line.split('|') for line in (ROOT/'data/waterways.txt').read_text().splitlines() if line and line[0]!='#']
    courses = [[tuple(map(float,p.split(','))) for p in course.split()] for _,course in lines]
    return courses,shapely.STRtree([shapely.LineString(c) for c in courses])

@cache
def tile(column,row):
    """The land of one file of public/shore, cut into smaller squares. Rings within rings are lakes and their islands."""
    file = ROOT/f'public/shore/{column}-{row}.json'
    if not file.exists():return {}
    rings = [np.cumsum(np.reshape(r,(-1,2)),axis=0)/1e4 for r in json.loads(file.read_text())]
    areas = sorted((shapely.make_valid(shapely.Polygon(r)) for r in rings if len(r)>3),key=lambda a:-a.area)
    tree = shapely.STRtree(areas)
    west,south,cells = column*10-180,row*10-90,{}
    for x in range(west,west+10,CELL):
        for y in range(south,south+10,CELL):
            square = shapely.box(x,y,x+CELL,y+CELL)
            here = None
            # From the largest to the smallest, each ring turns land into water or water into land.
            for i in sorted(tree.query(square,'intersects')):
                part = areas[i].intersection(square)
                here = part if here is None else here.symmetric_difference(part)
            if here is None:continue
            courses,known = rivers()
            wet = [courses[i] for i in known.query(square.buffer(WIDE),'intersects')]
            if wet:here = here.difference(shapely.union_all([shapely.LineString(c) for c in wet]).buffer(WIDE/2))
            parts = [p for p in shapely.get_parts(here) if p.geom_type=='Polygon']
            if parts:cells[x,y] = shapely.multipolygons(parts)
            if parts:shapely.prepare(cells[x,y])
    return cells

@cache
def square(x,y):
    return tile((x+180)//10,(y+90)//10).get((x,y))

def squares(west,south,east,north):
    """The squares of land in a box, with the turns around the earth that bring them there."""
    for x in range(math.floor(west/CELL)*CELL,math.floor(east/CELL)*CELL+1,CELL):
        for y in range(max(-90,math.floor(south/CELL)*CELL),min(88,math.floor(north/CELL)*CELL)+1,CELL):
            turn = math.floor((x+180)/360)*360
            area = square(x-turn,y)
            if area is not None:yield area,turn

def ashore(points):
    """The stretches of a line on land: how far along the line each begins and ends, in degrees."""
    points = np.asarray(points,float)
    if len(points)<2:return []
    steps = np.hypot(*np.diff(points,axis=0).T)
    along = np.concatenate([[0],np.cumsum(steps)])
    found = []
    boxes = defaultdict(list)
    for i,(a,b) in enumerate(zip(points,points[1:])):
        if steps[i]==0:continue
        # A long leg crosses many squares, but few of a box around it.
        parts = max(1,int(steps[i]/CELL))
        for k in range(parts):
            p,q = a+(b-a)*k/parts,a+(b-a)*(k+1)/parts
            for x in range(math.floor(min(p[0],q[0])/CELL)*CELL,math.floor(max(p[0],q[0])/CELL)*CELL+1,CELL):
                for y in range(math.floor(min(p[1],q[1])/CELL)*CELL,math.floor(max(p[1],q[1])/CELL)*CELL+1,CELL):boxes[x,y].append((i,p,q))
    for (x,y),legs in boxes.items():
        turn = math.floor((x+180)/360)*360
        area = square(x-turn,y) if -90<=y<90 else None
        if area is None:continue
        lines = shapely.linestrings([(p-[turn,0],q-[turn,0]) for _,p,q in legs])
        for n in np.flatnonzero(shapely.intersects(area,lines)):
            i,p,q = legs[n]
            for part in shapely.get_parts(shapely.intersection(lines[n],area)):
                ends = shapely.get_coordinates(part)
                if len(ends)<2:continue
                s = sorted(along[i]+math.dist(e+[turn,0],points[i]) for e in (ends[0],ends[-1]))
                found.append(s)
    joined = []
    for start,end in sorted(found):
        if joined and start<=joined[-1][1]+1e-6:joined[-1][1] = max(end,joined[-1][1])
        else:joined.append([start,end])
    return joined

def dry(points):
    return sum(b-a for a,b in ashore(points) if b-a>SLACK)

def lengths(points):
    """How far each point lies along a line, in degrees."""
    return [0,*accumulate(math.dist(p,q) for p,q in zip(points,points[1:]))]

def cut(points,start,end):
    """The part of a line between two distances along it, at least 0 and at most its length. New points have three decimals, as in the maps."""
    along = lengths(points)
    def spot(s):
        if s<=0:return points[0]
        if s>=along[-1]:return points[-1]
        i = bisect(along,s)-1
        t = (s-along[i])/(along[i+1]-along[i])
        return tuple(round(p+(q-p)*t,3) for p,q in zip(points[i],points[i+1]))
    return [spot(start),*(tuple(p) for p,s in zip(points,along) if start<s<end),spot(end)]

def ground(west,south,east,north,step):
    """A grid of the box with 1 for land, and the course of rivers on it."""
    x,y = np.arange(west,east+step,step),np.arange(south,north+step,step)
    solid = np.zeros((len(y),len(x)),bool)
    for area,turn in squares(west,south,east,north):
        l,b,r,t = area.bounds
        i,j = np.searchsorted(x,[l+turn,r+turn]),np.searchsorted(y,[b,t])
        # Shares its edges with the next square.
        i,j = slice(max(0,i[0]-1),i[1]+1),slice(max(0,j[0]-1),j[1]+1)
        gx,gy = np.meshgrid(x[i]-turn,y[j])
        if gx.size:solid[j,i] |= shapely.intersects_xy(area,gx,gy)
    courses,known = rivers()
    spots = {}
    for turn in {math.floor((west+180)/360)*360,math.floor((east+180)/360)*360}:
        for n in known.query(shapely.box(west-turn,south,east-turn,north),'intersects'):
            course = courses[n]
            for a,b in zip(course,course[1:]):
                parts = max(1,math.ceil(math.dist(a,b)/step*2))
                for k in range(parts):
                    px,py = a[0]+(b[0]-a[0])*k/parts+turn,a[1]+(b[1]-a[1])*k/parts
                    c,r = round((px-west)/step),round((py-south)/step)
                    if 0<=c<len(x) and 0<=r<len(y) and solid[r,c]:spots[r,c] = (px,py)
    return x,y,solid,spots

def spread(mask):
    out = mask.copy()
    out[1:] |= mask[:-1];out[:-1] |= mask[1:];out[:,1:] |= mask[:,:-1];out[:,:-1] |= mask[:,1:]
    return out

def search(a,b,west,south,east,north,step,price):
    """The cheapest way from a to b in a box. It keeps off the shore where there is room. Land costs so many times the open sea."""
    x,y,solid,spots = ground(west,south,east,north,step)
    cost = np.ones(solid.shape)
    near = solid
    rings = max(2,min(8,round(.045/step)))
    for ring in range(rings):
        near = spread(near)
        cost[near&(cost==1)] = 1+2.5*(1-ring/rings)**2
    cost[solid] = price
    for at in spots:cost[at] = 1.5
    cost = cost.tolist()
    cell = lambda p:(min(len(y)-1,max(0,round((p[1]-south)/step))),min(len(x)-1,max(0,round((p[0]-west)/step))))
    start,end = cell(a),cell(b)
    slim = max(.05,math.cos(math.radians((south+north)/2)))
    moves = [(i,j,math.hypot(i,j*slim)) for i in (-1,0,1) for j in (-1,0,1) if i or j]
    best,back,done,queue = {start:0},{},set(),[(0,0,start)]
    high,wide = solid.shape
    while queue:
        _,spent,at = heapq.heappop(queue)
        if at==end:break
        if at in done:continue
        done.add(at)
        r0,c0 = at
        here = cost[r0][c0]
        for i,j,far in moves:
            r,c = r0+i,c0+j
            if 0<=r<high and 0<=c<wide:
                total = spent+far*(here+cost[r][c])/2
                if total<best.get((r,c),math.inf):
                    best[r,c] = total
                    back[r,c] = at
                    heapq.heappush(queue,(total+math.hypot(r-end[0],(c-end[1])*slim),total,(r,c)))
    if end not in best:return [a,b]
    cells = [end]
    while cells[-1]!=start:cells.append(back[cells[-1]])
    # Close to land the way keeps every bend, elsewhere only those it needs.
    rough = solid|spread(solid)
    def free(p,q):
        n = max(2,math.ceil(math.dist(p,q)/step*2))
        t = np.linspace(0,1,n)
        c = np.clip(np.round((p[0]+(q[0]-p[0])*t-west)/step).astype(int),0,wide-1)
        r = np.clip(np.round((p[1]+(q[1]-p[1])*t-south)/step).astype(int),0,high-1)
        return r,c
    line = [a,*[tuple(round(float(v),3) for v in spots.get((r,c)) or (x[c],y[r])) for r,c in cells[-2:0:-1]],b]
    weigh = np.array(cost)
    prices = [0]
    for p,q in zip(line,line[1:]):
        r,c = free(p,q)
        prices.append(prices[-1]+math.dist(p,q)*weigh[r,c].mean())
    kept,i = [a],0
    while i<len(line)-1:
        # The furthest point that a straight line reaches for about the same price.
        def good(j):
            r,c = free(line[i],line[j])
            return math.dist(line[i],line[j])*weigh[r,c].mean()<=(prices[j]-prices[i])*1.03+1e-9 and not (solid[r,c]&(weigh[r,c]>2)).any()
        j,reach = i+1,1
        while j+reach<len(line) and good(j+reach):
            j += reach
            reach *= 2
        while reach:
            if j+reach<len(line) and good(j+reach):j += reach
            reach //= 2
        kept.append(line[j])
        i = j
    return kept

def refine(line,rounds=15):
    """Leads the stretches of a way that touch the fine coast around it. Its ends stay."""
    line = [tuple(p) for p in line]
    tries = defaultdict(int)
    for _ in range(rounds):
        touched = [s for s in ashore(line) if s[1]-s[0]>SLACK]
        if not touched:break
        changed = False
        whole = lengths(line)[-1]
        # Stretches close together are one obstacle. From the last to the first, so that distances stay true.
        groups = []
        for s,e in touched:
            if groups and s-groups[-1][1]<max(.06,.7*(groups[-1][1]-groups[-1][0])):groups[-1][1] = e
            else:groups.append([s,e])
        for s,e in reversed(groups):
            mid = cut(line,(s+e)/2,math.inf)[0]
            key = (round(mid[0],1),round(mid[1],1))
            n = tries[key]
            if n>5:continue
            tries[key] += 1
            pad = max(.05,.6*(e-s))*1.9**n
            first,last = max(0,s-pad),min(whole,e+pad)
            part = cut(line,first,last)
            if len(part)<2 or math.dist(part[0],part[-1])<1e-6:continue
            xs,ys = [p[0] for p in part],[p[1] for p in part]
            span = max(max(xs)-min(xs),max(ys)-min(ys))
            # What still crosses land needs a wider view, for the way around a whole peninsula.
            room = max(.08*1.7**n,(.55 if n<2 else 1)*span)
            box = min(xs)-room,max(-89,min(ys)-room),max(xs)+room,min(89,max(ys)+room)
            step = max(.0025,(span+2*room)/(110 if n<2 else 200 if n<4 else 300))
            way = search(part[0],part[-1],*box,step,60 if n<2 else 400)
            if dry(way)<dry(part)*.7 or dry(way)<=SLACK<dry(part):
                line = [*cut(line,0,first)[:-1],*way,*cut(line,last,math.inf)[1:]]
                line = [p for i,p in enumerate(line) if not i or p!=line[i-1]]
                changed = True
        if not changed and all(tries[k]>5 for k in tries):break
    return line

def tidy(line,kept):
    """Leaves out points that the way can do without. kept are points that must stay."""
    clear = lambda a,b,r:not any(shapely.intersects(area,shapely.LineString([(a[0]-t,a[1]),(b[0]-t,b[1])]).buffer(r)) for area,t in squares(min(a[0],b[0])-r,min(a[1],b[1])-r,max(a[0],b[0])+r,max(a[1],b[1])+r))
    # A way back out of a bay that a wider search left behind.
    i = 0
    while i<len(line)-3:
        along = lengths(line[i:i+60])
        for j in range(min(len(line)-1,i+59),i+2,-1):
            if math.dist(line[i],line[j])<min(8,.8*along[j-i]) and not any(p in kept for p in line[i+1:j]) and clear(line[i],line[j],.012):
                del line[i+1:j]
                break
        i += 1
    i = 1
    while i<len(line)-1:
        a,p,b = line[i-1:i+2]
        if p not in kept and math.dist(a,b)<3 and clear(a,b,.012):line.pop(i)
        else:i += 1
    return line

STEPS = [.02,.05,.09,.15,.23,.32,.41,.5,.59,.68,.77,.85,.91,.95,.98]
def curved(points,bend=.12):
    """smooth() of src/curve.js. Each point comes with the number of its leg."""
    legs = []
    for (x,y),(lon,lat) in zip(points,points[1:]):
        wide = max(.05,math.cos(math.radians((y+lat)/2)))
        dx,dy = (lon-x)*wide,lat-y
        long = math.hypot(dx,dy)
        legs.append((wide,long,dx/long,dy/long))
    if len(points)<3:return [(p,0) for p in points]
    ways = []
    for i in range(len(points)):
        a,b = legs[max(0,i-1)],legs[min(len(legs)-1,i)]
        x,y = a[2]+b[2],a[3]+b[3]
        long = math.hypot(x,y)
        ways.append((x/long,y/long) if long>.02 else (a[3],-a[2]))
    def reach(leg,other,way):
        side,ahead = abs(leg[2]*way[1]-leg[3]*way[0]),leg[2]*way[0]+leg[3]*way[1]
        return min(leg[1]/3,math.sqrt(leg[1]*(other or leg)[1])/3,bend*leg[1]/max(.01,side if ahead>0 else 1))
    out = [(points[0],0)]
    for i,leg in enumerate(legs):
        a,b,u,v = points[i],points[i+1],ways[i],ways[i+1]
        h,k = reach(leg,legs[i-1] if i else None,u),reach(leg,legs[i+1] if i+1<len(legs) else None,v)
        p,q = (a[0]+u[0]*h/leg[0],a[1]+u[1]*h),(b[0]-v[0]*k/leg[0],b[1]-v[1]*k)
        last,(ux,uy) = a,u
        for t in STEPS:
            s = 1-t
            at = tuple(s*s*s*a[n]+3*s*s*t*p[n]+3*s*t*t*q[n]+t*t*t*b[n] for n in (0,1))
            vx,vy = (s*s*(p[n]-a[n])+2*s*t*(q[n]-p[n])+t*t*(b[n]-q[n]) for n in (0,1))
            vx *= leg[0]
            # Points where the line hardly turns are left out, which cuts the bend a little.
            if abs(math.atan2(ux*vy-uy*vx,ux*vx+uy*vy))<math.radians(8) and math.hypot((at[0]-last[0])*leg[0],at[1]-last[1])<2:continue
            out.append((at,i))
            last,ux,uy = at,vx,vy
        out.append((b,i))
    return out

def firm(line):
    """Adds points beside corners whose curve would touch land."""
    for _ in range(12):
        line = [p for i,p in enumerate(line) if not i or p!=line[i-1]]
        drawn = curved(line)
        points = [p for p,_ in drawn]
        touched = [s for s in ashore(points) if s[1]-s[0]>SLACK/2]
        if not touched:break
        along = lengths(points)
        legs = set()
        for s,e in touched:
            legs |= {drawn[i][1] for i in range(1,len(points)) if along[i]>=s and along[i-1]<=e}
        # A leg that lies on land itself gains nothing.
        legs = {i for i in legs if dry(line[i:i+2])<=2*SLACK and math.dist(line[i],line[i+1])>.004}
        if not legs:break
        line = [q for i,p in enumerate(line) for q in ([p,*(tuple(round(p[k]+(line[i+1][k]-p[k])*t,3) for k in (0,1)) for t in (.3,.7))] if i in legs else [p])]
    return line

@cache
def harbour(p):
    """The nearest open water of a place on land, or the place itself."""
    if not any(shapely.intersects_xy(area,p[0]-turn,p[1]) for area,turn in squares(*p,*p)):return p
    for room in (.12,.4):
        step = room/50
        x,y,solid,spots = ground(p[0]-room,p[1]-room,p[0]+room,p[1]+room,step)
        wet = ~solid
        for at in spots:wet[at] = True
        left,open_ = wet.copy(),np.zeros_like(wet)
        # Lagoons and docks that lead nowhere do not count.
        for r,c in zip(*np.nonzero(wet)):
            if not left[r,c]:continue
            group,queue = [],deque([(r,c)])
            left[r,c] = False
            while queue:
                at = queue.popleft()
                group.append(at)
                for i in (-1,0,1):
                    for j in (-1,0,1):
                        s,d = at[0]+i,at[1]+j
                        if 0<=s<len(y) and 0<=d<len(x) and left[s,d]:
                            left[s,d] = False
                            queue.append((s,d))
            rows,columns = zip(*group)
            if min(rows)==0 or min(columns)==0 or max(rows)==len(y)-1 or max(columns)==len(x)-1:
                open_[rows,columns] = True
        if open_.any():
            r,c = np.nonzero(open_)
            n = np.hypot((x[c]-p[0])*math.cos(math.radians(p[1])),y[r]-p[1]).argmin()
            at = (r[n],c[n])
            return tuple(round(float(v),3) for v in (spots.get(at) or (x[c[n]],y[r[n]])))
    return p
