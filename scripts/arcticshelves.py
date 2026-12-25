"""Build public/arctic/shelves.json, the ice shelves of the Arctic, for src/iceShelves.js.

    python3 scripts/arcticshelves.py DOWNLOADS [PICTURE]

DOWNLOADS holds
  ov/north.parquet         land and glaciers north of 77.5° north from Overture Maps (OpenStreetMap, ODbL)
  tp/TermPicks_V2.shp      measured ice fronts of Greenland, https://doi.org/10.5281/zenodo.6557981, CC BY 4.0
  pg/petermann_grounding_lines_1992-2022.shp   https://doi.org/10.5281/zenodo.7862575, CC0
Names and texts come from data/ice-shelves-arctic.txt. The file has the format of public/antarctica/shelves.json: what is
left today are the shelves, and what broke off are pieces that belong to them until their year.

Greenland: the floating ice between two measured fronts, or between a front and the line where the ice lifts off the
ground. That line is measured only at Petermann. Elsewhere it is set so that the size agrees with Millan and others 2023,
https://doi.org/10.1038/s41467-023-42198-2, and at 79 North by eye.

Ellesmere Island: no open outlines of the single years were found, only sizes (Mueller, Copland and Jeffries 2017, White and
others 2015). The outlines of about 1990 in OpenStreetMap and the bays are filled from the land outwards until the
size is right. So the sizes are measured and the edges are estimates, and the texts say so.
Needs numpy, scipy, shapely, pyproj, pyarrow, pyshp and OpenCV.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
import pyarrow.parquet as pq
import shapefile
import shapely
from pyproj import Transformer
from scipy import ndimage as nd

ROOT=Path(__file__).resolve().parents[1]
DATA=Path(sys.argv[1])
UNIT=1000
to,back=(Transformer.from_crs(*c,always_xy=True) for c in ((4326,3413),(3413,4326)))

rows=[r for r in pq.read_table(DATA/'ov/north.parquet',columns=['subtype','class','names','bbox','geometry']).to_pylist() if r['class'] in ('land','island','islet','glacier') and r['bbox']['xmax']>-96 and r['bbox']['xmin']<-10]
for r in rows:r['area']=shapely.transform(shapely.from_wkb(r['geometry']),lambda p:np.c_[to.transform(p[:,0],p[:,1])])

class Window:
    """A part of the map in cells: where there is land, and where ice that flows from it."""
    def __init__(self,west,south,east,north,cell):
        self.west,self.north,self.cell=west,north,cell
        self.shape=(round((north-south)/cell),round((east-west)/cell))
        frame=shapely.box(west,south,east,north)
        self.land,self.ice=(self.fill([r['area'].intersection(frame) for r in rows if (r['subtype']=='glacier')==ice and r['area'].intersects(frame)]) for ice in (False,True))
    def at(self,points):
        p=np.asarray(points,float)
        return np.c_[(p[:,0]-self.west)/self.cell,(self.north-p[:,1])/self.cell]
    def fill(self,areas):
        out=np.zeros(self.shape,np.uint8)
        for g in areas:
            for p in shapely.get_parts(g):
                if p.geom_type!='Polygon':continue
                # Each area is filled by itself, so that areas over one another do not cancel out.
                west,north,east,south=(int(v) for v in (*self.at([[p.bounds[0],p.bounds[3]]])[0],*self.at([[p.bounds[2],p.bounds[1]]])[0]+2))
                one=np.zeros((south-north,east-west),np.uint8)
                cv2.fillPoly(one,[(self.at(shapely.get_coordinates(r))-(west,north)).round().astype(np.int32) for r in [p.exterior,*p.interiors]],1)
                part=out[max(0,north):south,max(0,west):east]
                part|=one[max(0,-north):,max(0,-west):][:part.shape[0],:part.shape[1]]
        return out>0
    def km(self,mask):
        # The projection is true to scale at 70° north.
        y,x=np.nonzero(mask)
        if not len(x):return 0
        lat=np.radians(back.transform(self.west+x.mean()*self.cell,self.north-y.mean()*self.cell)[1])
        scale=(1+np.sin(np.radians(70)))/(1+np.sin(lat))
        return len(x)*(self.cell/1e3)**2/scale**2
    def outline(self,mask,least=1.5):
        """The areas of a mask with smooth edges, on the ground of the projection."""
        big=cv2.resize(mask.astype(np.float32),None,fx=2,fy=2,interpolation=cv2.INTER_LINEAR)
        big=(cv2.GaussianBlur(big,(0,0),1.6)>.5).astype(np.uint8)
        found,tree=cv2.findContours(big,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        ring=lambda c:np.c_[self.west+(c[:,0,0]+.5)*self.cell/2,self.north-(c[:,0,1]+.5)*self.cell/2]
        out=[]
        for i,c in enumerate(found):
            if tree[0][i][3]>=0 or len(c)<8:continue
            holes=[ring(found[j]) for j in range(len(found)) if tree[0][j][3]==i and len(found[j])>12]
            p=shapely.Polygon(ring(c),holes).simplify(self.cell*.6).buffer(0)
            out+=[q for q in shapely.get_parts(p) if q.area>least*1e6]
        return out

def packed(points):
    out,x,y=[],0,0
    for a,b in points:
        i,j=round(a*UNIT),round(b*UNIT)
        if out and i==x and j==y:continue
        out+=[i-x,j-y]
        x,y=i,j
    return out
degrees=lambda c:np.c_[back.transform(c[:,0],c[:,1])]
def rings(areas):return [packed(degrees(shapely.get_coordinates(r)[:-1])) for p in areas for r in [p.exterior,*p.interiors]]
def edges(w,areas,ground):
    """The outline as fronts to the sea and as lines where the ice lifts off."""
    front,off=[],[]
    # Sea within a few cells means a front, unless the ground line lies closer.
    solid=w.land|ground
    near=nd.distance_transform_edt(~solid)
    for p in areas:
        for r in [p.exterior,*p.interiors]:
            c=shapely.get_coordinates(shapely.segmentize(r,w.cell*2))
            x,y=w.at(c).astype(int).T
            by=near[y.clip(0,w.shape[0]-1),x.clip(0,w.shape[1]-1)]<3
            by=nd.median_filter(by.astype(np.uint8),5,mode='wrap')
            cuts=[0,*(np.flatnonzero(np.diff(by))+1),len(c)-1]
            for a,b in zip(cuts,cuts[1:]):
                if b-a<2:continue
                line=shapely.get_coordinates(shapely.LineString(c[a:b+1]).simplify(w.cell*.6))
                (off if by[a] else front).extend(packed(degrees(line[i:i+61])) for i in range(0,len(line)-1,60))
    return [front,off]

pieces,shelves={},{}

# Northern Ellesmere Island.
E=Window(-790e3,-810e3,-240e3,-480e3,200)
sea=~E.land
shore=nd.distance_transform_edt(~E.land)
def grow(seed,room,km):
    """The cells of room that are nearest to a point by water, until the size is reached."""
    x,y=E.at([to.transform(*seed)])[0].astype(int)
    near=np.s_[max(0,y-300):y+300,max(0,x-300):x+300]
    whole,room=np.zeros(E.shape,bool),room[near]
    seen=np.zeros(room.shape,bool)
    y0,x0=np.nonzero(room)
    k=np.argmin((y0+near[0].start-y)**2+(x0+near[1].start-x)**2)
    seen[y0[k],x0[k]]=True
    per=E.km(whole|(shore==shore[y,x]))/(shore==shore[y,x]).sum()
    round_,cross=nd.generate_binary_structure(2,2),nd.generate_binary_structure(2,1)
    for i in range(2000):
        if seen.sum()*per>=km:break
        seen=nd.binary_dilation(seen,round_ if i%2 else cross)&room
    whole[near]=seen
    return whole
def shrink(mask,km):
    """What is left of a shelf that wears off from the sea."""
    order=np.sort(shore[mask])
    return mask&(shore<=order[min(len(order)-1,int(len(order)*km/E.km(mask)))])
def named(point,box):
    west,south,east,north=box
    mask=E.ice&sea
    yy,xx=np.nonzero(mask)
    lon,lat=back.transform(E.west+xx*E.cell,E.north-yy*E.cell)
    keep=(lon>west)&(lon<east)&(lat>south)&(lat<north)
    out=np.zeros(E.shape,bool);out[yy[keep],xx[keep]]=True
    names,_=nd.label(out)
    x,y=E.at([to.transform(*point)])[0].astype(int)
    return names==names[y,x]
wardhunt=named((-75,83.12),(-78,82.8,-69,83.4))
milne=named((-81.5,82.7),(-83.5,82.5,-80,82.9))
serson=named((-85.8,82.35),(-87,82.2,-84,82.5))
print('outlines of OpenStreetMap:',*(round(E.km(m)) for m in (wardhunt,milne,serson)))
# The outline of Ward Hunt holds the Markham Ice Shelf at its eastern end.
markham=grow((-71.5,83.07),wardhunt,50)
wardhunt&=~markham
def fit(mask,km):
    """An outline worn off or carried out to sea until it has the size."""
    if E.km(mask)>km:return shrink(mask,km)
    far,near=nd.distance_transform_edt(~mask),sea&~markham
    order=np.sort(far[near])
    return near&(far<=order[int(len(order)*km/E.km(near))])
wardhunt,milne,serson=fit(wardhunt,1283),fit(milne,288),fit(serson,199)
taken=wardhunt|milne|markham
taken|=serson
petersen=grow((-81.8,82.52),sea&~taken,51);taken|=petersen
ayles=grow((-80.1,82.8),sea&~taken,101);taken|=ayles
mclintock=grow((-77.3,82.95),sea&~taken,190);taken|=mclintock
# The shelf of 1906: a strip along the coast that bridges the bays.
R=30e3/E.cell
yy,xx=np.indices(E.shape)
lon,lat=back.transform(E.west+xx*E.cell,E.north-yy*E.cell)
coast=(lat>81.6)&(lon>-91.2)&(lon<-64.4)&(lat>82.9-np.abs(lon+75)*.09)
closed=nd.distance_transform_edt(nd.distance_transform_edt(~E.land)<R)>=R
beyond=np.where(closed|E.land,-nd.distance_transform_edt(closed|E.land),nd.distance_transform_edt(~(closed|E.land)))
room=sea&coast&(beyond>-9e3/E.cell)
strip=room&(beyond<20e3/E.cell)
names,_=nd.label(room);strip&=names==np.bincount(names[strip]).argmax()
low,high=-9e3/E.cell,40e3/E.cell
for _ in range(18):
    half=(low+high)/2
    if E.km(room&(beyond<half)|taken)<8597:low=half
    else:high=half
whole=room&(beyond<high)|taken
print('strip of 1906:',round(E.km(whole)),'km², reaches',round(high*E.cell/1e3,1),'km beyond the capes')
def lost(id,year,w,mask):pieces.setdefault(id,[]).append((year,w,mask))
def kept(id,w,mask,ground):shelves[id]=(w,mask,ground)
none=np.zeros(E.shape,bool)
lost('fringe',1950,E,whole&~taken)
for id,now,steps in (('wardhunt',wardhunt,((1962,684),(2003,450),(2011,224))),('milne',milne,((2015,187),(2020,106))),('petersen',petersen,((2012,20),))):
    for year,km in steps:
        left=shrink(now,km)
        lost(id,year,E,now&~left)
        now=left
    kept(id,E,now,none)
for id,year,mask in (('serson',2008,serson),('ayles',2005,ayles),('markham',2008,markham),('mclintock',1966,mclintock)):lost(id,year,E,mask)

# Greenland.
fronts=shapefile.Reader(DATA/'tp/TermPicks_V2.shp')
grounds=shapefile.Reader(DATA/'pg/petermann_grounding_lines_1992-2022.shp')
def between(w,seed,*lines,room):
    """The floating ice around a point, held by the bare land, a frame and lines across the fjord."""
    frame=np.zeros(w.shape,np.uint8)
    cv2.fillPoly(frame,[w.at(room).round().astype(np.int32)],1)
    room=((w.ice|~w.land)&(frame>0)).astype(np.uint8)
    for line in lines:
        p=np.asarray(line,float)
        # A front often ends a little before the bank.
        for i in (0,-1):
            step=p[i]-p[np.argmax(np.hypot(*(p-p[i]).T)>min(1e3,np.hypot(*(p[0]-p[-1]))/2))]
            step/=np.hypot(*step) or 1
            p=np.r_[[p[0]+step*3e3],p] if i==0 else np.r_[p,[p[-1]+step*3e3]]
        cv2.polylines(room,[w.at(p).round().astype(np.int32)],False,0,2)
    names,_=nd.label(room)
    x,y=w.at([seed])[0].astype(int)
    mask=names==names[y,x]
    if not names[y,x]:return np.zeros(w.shape,bool)
    # Side glaciers hang on by a narrow neck.
    names,_=nd.label(nd.binary_opening(mask,iterations=6))
    return nd.binary_dilation(names==names[y,x],iterations=2)&(w.ice|~w.land)
front=lambda i:fronts.shape(i).points
k=lambda *p:[(x*1e3,y*1e3) for x,y in zip(p[::2],p[1::2])]
def line_mask(w,line):
    m=np.zeros(w.shape,np.uint8);cv2.polylines(m,[w.at(line).round().astype(np.int32)],False,1,3);return m>0

P=Window(-320e3,-1010e3,-230e3,-895e3,100)
G=k(-284,-975,-276,-992,-270,-990,-262,-988,-250,-992,-252,-975)
seed=(-268e3,-965e3)
F=k(-292,-900,-266,-900,-262,-945,-260,-972,-248,-994,-282,-994,-286,-945)
steps=[between(P,seed,front(i),G,room=F) for i in (14249,14253,14266,14276,14303)]
print('Petermann',*(round(P.km(m)) for m in steps))
lost('petermann',2010,P,steps[0]&~steps[1]);lost('petermann',2012,P,steps[2]&~steps[3]);kept('petermann',P,steps[4],line_mask(P,G))

W=Window(-120e3,-950e3,-40e3,-855e3,100)
seed=(-86e3,-893e3)
F=k(-98,-872,-80,-872,-72,-940,-98,-940)
ends=max((i for i in range(len(fronts)) if fronts.record(i)['GlacierID']==90 and int(fronts.record(i)['Year'])>=2017),key=lambda i:len(front(i)))
far=min(range(-935,-895),key=lambda y:abs(W.km(between(W,seed,front(ends),k(-105,y,-60,y),room=F))-280))
ryder=between(W,seed,front(ends),k(-105,far,-60,far),room=F)
print('Ryder',round(W.km(ryder)),'ground at',far);kept('ryder',W,ryder,line_mask(W,k(-105,far,-60,far)))

S=Window(-185e3,-940e3,-120e3,-880e3,100)
seed=(-153.5e3,-912e3)
F=k(-162,-890,-145,-890,-140,-930,-160,-930)
far=min(np.arange(-930,-913,.5),key=lambda y:abs(S.km(between(S,seed,front(14146),k(-165,y,-145,y),room=F))-24))
line=k(-165,far,-145,far)
now,old=between(S,seed,front(14146),line,room=F),between(S,seed,front(14134),line,room=F)
print('Steensby',round(S.km(old)),round(S.km(now)),'ground at',far)
kept('steensby',S,now,line_mask(S,line));lost('steensby',2014,S,old&~now)

O=Window(-55e3,-930e3,30e3,-860e3,100)
# The front of 2000 runs all around the long, torn tongue.
now=np.zeros(O.shape,np.uint8)
cv2.fillPoly(now,[O.at(front(14699)).round().astype(np.int32)],1)
now=nd.binary_closing(now>0,iterations=4)|between(O,(-9e3,-905e3),front(14710),front(14725),room=k(-18,-900,0,-900,0,-914,-18,-914))
now&=~O.land|O.ice
print('Ostenfeld',round(O.km(now)));lost('ostenfeld',2003,O,now)
H=Window(235e3,-945e3,320e3,-855e3,100)
now=between(H,(284e3,-880e3),front(14999),front(15052),room=k(270,-890,270,-868,296,-868,300,-895))
print('Hagen',round(H.km(now)));lost('hagen',2010,H,now)
Z=Window(390e3,-1140e3,560e3,-980e3,100)
now=between(Z,(502e3,-1095e3),front(15497),front(15509),room=k(486,-1086,503,-1078,505,-1073,511,-1064,520,-1062,521,-1108,497,-1108,488,-1096))
print('Zachariæ',round(Z.km(now)));lost('zachariae',2012,Z,now)
line=k(418,-1036,455,-1072)
old=between(Z,(470e3,-1035e3),line,front(15400),front(15221),room=k(405,-1030,458,-1000,472,-1000,472,-1014,480,-1006,500,-1006,500,-1040,486,-1040,474,-1046,459,-1062,455,-1080,405,-1080))
# The outline of OpenStreetMap is younger than the break of the northern branch.
now=old&(Z.ice|(np.indices(Z.shape)[1]>(474e3-Z.west)/Z.cell))
lost('nioghalvfjerds',2020,Z,old&~now)
print('79 North',round(Z.km(now)));kept('nioghalvfjerds',Z,now,line_mask(Z,line))

both=lambda text:text.split('~')
table=[line.split('|') for line in (ROOT/'data/ice-shelves-arctic.txt').read_text().splitlines() if line and line[0]!='#']
number=lambda km:int(round(km,-2 if km>=1000 else -1 if km>=100 else 0))
out=dict(unit=UNIT,shelves=[],names=[],lost=[])
for kind,id,*rest in table:
    if kind=='shelf':
        rank,lon,lat,name,text=rest
        w,mask,ground=shelves.pop(id)
        areas=w.outline(mask)
        out['names'].append([int(rank),float(lon),float(lat),len(out['shelves']),*both(name),*both(text)])
        out['shelves'].append([number(w.km(mask)),0,rings(areas),*edges(w,areas,ground)])
    else:
        year,name,text,source,link=rest
        found=next(p for p in pieces[id] if p[0]==int(year))
        pieces[id].remove(found)
        _,w,mask=found
        out['lost'].append([int(year),0,0,number(w.km(mask)),rings(w.outline(mask,2.5)),[*both(name),*both(text),source,link]])
        print(id,year,round(w.km(mask)),'km²')
print('without a text:',list(shelves),[(k,[q[0] for q in v]) for k,v in pieces.items() if v])
file=ROOT/'public/arctic/shelves.json'
file.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(file.stat().st_size//1024,'KB')
if len(sys.argv)>2:
    views=[]
    for w in (E,P,W,S,O,H,Z):
        im=np.full((*w.shape,3),(120,80,40),np.uint8);im[w.land]=(170,200,170);im[w.ice]=(250,250,240)
        def draw(r,tone,fill):
            c=np.cumsum(np.array(r).reshape(-1,2),0)/UNIT
            q=[w.at(np.c_[to.transform(c[:,0],c[:,1])]).round().astype(np.int32)]
            (lambda:cv2.fillPoly(im,q,tone) if fill else cv2.polylines(im,q,False,tone,3))()
        for i,p in enumerate(out['lost']):
            for r in p[4][:1 if p[0]!=1950 else None]:draw(r,(60,70+(i*37)%120,200),True)
        for s in out['shelves']:
            for r in s[2]:draw(r,(210,160,60),True)
            for r in s[3]:draw(r,(120,0,0),False)
            for r in s[4]:draw(r,(0,150,0),False)
        views.append(im)
    cv2.imwrite(sys.argv[2]+'-0.png',cv2.resize(views[0],None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA))
    cv2.imwrite(sys.argv[2]+'-1.png',np.hstack([cv2.resize(v,(600,600)) for v in views[1:4]]));cv2.imwrite(sys.argv[2]+'-2.png',np.hstack([cv2.resize(v,(600,600)) for v in views[4:]]))
