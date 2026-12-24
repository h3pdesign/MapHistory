"""Leads the sea routes of campaigns.py around land.

way(a,b) gives points to add between two stops, in degrees. Stops whose straight line stays on the water
get none, and so do ways up a river, where no water connects them on the map.
"""
import heapq
import math

import numpy as np
import shapely
from shapely.affinity import translate

from curves import land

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

def way(a,b):
    if a>b:return way(b,a)[::-1]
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
