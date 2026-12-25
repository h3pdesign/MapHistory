#!/usr/bin/env python3
"""Give the hand-drawn borders of the crusader states a natural course: python3 scripts/levant.py SOURCES

No source records these borders exactly. scripts/crusades.py knows them as a few points each, from sea to sea. This script
moves each inland point up to 4 km to a river or ridge and joins the points along rivers, valley floors and ridges.
So the borders look natural but remain estimates. Towns keep the side on which the plain line has them.

Writes data/crusader-borders.txt: one line for each pair of points, the pair and then its course. SOURCES holds
t/ZOOM/X-Y.png, the Terrain Tiles of scripts/earth.py, which are downloaded if missing. The rivers are those of
public/earth/rivers.json. Needs numpy, scipy, shapely, OpenCV and the packages of scripts/earth.py.
"""
import json,re
from pathlib import Path
import cv2
import numpy as np
import shapely
from scipy import ndimage,sparse
from scipy.sparse.csgraph import dijkstra
from earth import elevation

root=Path(__file__).resolve().parents[1]
WEST,SOUTH,EAST,NORTH=33.5,29,40,38.2
STEP=.004 # degrees, about 400 m
KM=111.2*STEP
SNAP,REACH=4,7 # km that a point may move, and that a course may leave the straight line
at=lambda text:tuple(map(float,text.split(',')))
def cell(x,y):return round((NORTH-y)/STEP-.5),round((x-WEST)/STEP-.5)
def place(i,j):return WEST+(j+.5)*STEP,NORTH-(i+.5)*STEP

def table(name):
    # crusades.py reads its sources when imported, so take only the text.
    return re.search(name+"='''(.*?)'''",(root/'scripts/crusades.py').read_text(),re.S).group(1).splitlines()

def ground():
    """The cost of a border in each cell: low on rivers, valley floors and ridges."""
    shape=round((NORTH-SOUTH)/STEP),round((EAST-WEST)/STEP)
    z=ndimage.gaussian_filter(elevation(WEST,NORTH,STEP,shape[1],shape[0],9),.8)
    rise=sum(z-ndimage.gaussian_filter(z,s) for s in (3,8))/2
    relief=np.sqrt(ndimage.gaussian_filter(rise**2,12))+15
    cost=1/(1+3*np.clip(abs(rise)/relief-.3,0,2))
    river=np.zeros(shape,np.uint8)
    for rank,lines in json.load(open(root/'public/earth/rivers.json')):
        if rank>11:break
        for line in lines:
            p=np.array(line)
            if p[:,0].max()<WEST or p[:,0].min()>EAST or p[:,1].max()<SOUTH or p[:,1].min()>NORTH:continue
            cv2.polylines(river,[np.stack([(p[:,0]-WEST)/STEP-.5,(NORTH-p[:,1])/STEP-.5],1).round().astype(np.int32)],False,1)
    cost[river>0]=.12
    return cost

def main():
    cost=ground()
    rows=[line.split('|') for line in table('STATES')]
    # Only the Levant, not the islands.
    borders=[[at(p) for p in text.split()] for letter,_,_,text in rows if letter in 'JTAEDBF']
    towns=[at(line.split('|')[5]) for line in table('TOWNS')]
    # A border keeps 3 km away from towns.
    yy,xx=np.mgrid[:cost.shape[0],:cost.shape[1]]
    for x,y in towns:
        if not (WEST<x<EAST and SOUTH<y<NORTH):continue
        i,j=cell(x,y);r=int(4/KM)
        a,b=slice(max(0,i-r),i+r+1),slice(max(0,j-r),j+r+1)
        cost[a,b]=np.where(np.hypot(yy[a,b]-i,(xx[a,b]-j)*.84)*KM<3,8,cost[a,b])
    land=elevation(WEST,NORTH,STEP,cost.shape[1],cost.shape[0],9)
    sea=ndimage.binary_opening((land<1)&(land>-3000),iterations=3)
    names,_=ndimage.label(sea);sea=names==names[cell(33.8,34)]
    # Behind each town, seen from a plain line, stands a wall that the new course of this line may not pass.
    def walls(a,b):
        line=shapely.LineString([a,b]);found=[]
        for t in towns:
            town=shapely.Point(t);gap=line.distance(town)
            if gap>.09:continue
            near=np.array(line.interpolate(line.project(town)).coords[0]);away=(np.array(t)-near)/max(gap,1e-6)
            found.append(shapely.LineString([t,np.array(t)+away*.12]))
        return found
    inland=lambda p:WEST<p[0]<EAST and SOUTH<p[1]<NORTH and not sea[cell(*p)]
    behind={}
    for line in borders:
        for a,b in zip(line,line[1:]+line[:1]):
            for p in (a,b):behind.setdefault(p,[]).extend(walls(a,b))
    def snapped(p):
        # A step beside a wall counts as passing it.
        block=shapely.union_all(behind[p]).buffer(.006);shapely.prepare(block)
        free=lambda a,b:not block.intersects(shapely.LineString([p,place(a,b)]))
        i,j=cell(*p);r=int(SNAP/KM)+1
        ii,jj=np.mgrid[i-r:i+r+1,j-r:j+r+1]
        far=np.hypot(ii-i,(jj-j)*.84)*KM
        return min((cost[a,b]+d*.12,a,b) for a,b,d in zip(ii.flat,jj.flat,far.flat) if (d<=SNAP and not sea[a,b] and free(a,b)) or d==0)[1:]
    spots={p:snapped(p) for line in borders for p in line if inland(p)}
    def course(a,b):
        (i,j),(k,l)=spots[a],spots[b];r=int(REACH/KM)+1
        top,left=min(i,k)-r,min(j,l)-r
        box=cost[max(top,0):max(i,k)+r+1,max(left,0):max(j,l)+r+1];top,left=max(top,0),max(left,0)
        h,w=box.shape;number=np.arange(h*w).reshape(h,w)
        y,x=np.mgrid[:h,:w];line=np.array([k-i,(l-j)*.84]);size=max(np.hypot(*line),1e-9)
        v=np.stack([y-(i-top),(x-(j-left))*.84],-1);t=np.clip(v@line/size**2,0,1)
        far=np.hypot(*(v-t[...,None]*line).transpose(2,0,1))*KM
        box=np.where(far>REACH,1e3,box+.02*far)
        wall=np.zeros((h,w),np.uint8)
        for n in walls(a,b):
            p=np.array(n.coords)
            cv2.polylines(wall,[np.stack([(p[:,0]-WEST)/STEP-.5-left,(NORTH-p[:,1])/STEP-.5-top],1).round().astype(np.int32)],False,1,2)
        box=np.where(wall>0,1e4,box)
        starts,ends,weights=[],[],[]
        for dy,dx in ((0,1),(1,0),(1,1),(1,-1)):
            A=(slice(0,h-dy),slice(max(0,-dx),w-max(0,dx)));B=(slice(dy,h),slice(max(0,dx),w+min(0,dx)))
            starts.append(number[A].ravel());ends.append(number[B].ravel())
            weights.append(((box[A]+box[B])/2*np.hypot(dy,dx*.84)).ravel())
        graph=sparse.coo_matrix((np.concatenate(weights),(np.concatenate(starts),np.concatenate(ends))),(h*w,h*w)).tocsr()
        begin,end=number[i-top,j-left],number[k-top,l-left]
        _,before=dijkstra(graph,False,begin,return_predecessors=True)
        path=[end]
        while path[-1]!=begin:path.append(before[path[-1]])
        points=np.array([place(n//w+top,n%w+left) for n in path[::-1]])
        # Steps of the grid become a flowing line with fixed ends.
        if len(points)>4:points[1:-1]=ndimage.gaussian_filter1d(points,1.3,axis=0,mode='nearest')[1:-1]
        return points
    done={}
    for line in borders:
        for a,b in zip(line,line[1:]+line[:1]):
            key=min(a,b),max(a,b)
            if key not in done and a in spots and b in spots:done[key]=course(*key)
    text=[' '.join(f'{x:g},{y:g}' for x,y in key)+'|'+' '.join(f'{x:.4f},{y:.4f}' for x,y in line) for key,line in sorted(done.items())]
    (root/'data/crusader-borders.txt').write_text('\n'.join(text)+'\n')
    print(len(done),'courses')

if __name__=='__main__':main()
