"""Build public/antarctica/shelves.json, the ice shelves of Antarctica, for src/iceShelves.js.

    python3 scripts/shelves.py DOWNLOADS

DOWNLOADS holds
  land.parquet             land south of 60° south from Overture Maps (OpenStreetMap, ODbL), see scripts/south.py
  icemask_composite.nc     ice masks of 1997 to 2021 in cells of 240 m, Greene and others 2022,
                           https://doi.org/10.1038/s41586-022-05037-w, from github.com/chadagreene/ice-shelf-geometry, MIT
Names, texts and the great breaks come from data/ice-shelves.txt.

A shelf is ice that floats. Its edge is either the front, where the sea begins, or the line where the ice lifts off
the ground. The ice that broke off is what an early mask shows and the last one of March 2021 does not, so a front that
has grown back since is left out. Needs numpy, scipy, shapely, pyproj, pyarrow, netCDF4 and OpenCV.
"""
import json
import sys
from pathlib import Path

import cv2
import netCDF4
import numpy as np
import pyarrow.parquet as pq
import shapely
from pyproj import Geod, Transformer
from scipy import ndimage as nd

ROOT=Path(__file__).resolve().parents[1]
DATA=Path(sys.argv[1])
UNIT=1000
# Square kilometres of the smallest shelf and the smallest piece that broke off.
SHELF,LOSS=60,100
CELL=480
HALF=3000e3
to,back=(Transformer.from_crs(*c,always_xy=True) for c in ((4326,3031),(3031,4326)))
metres=lambda g:shapely.transform(g,lambda p:np.c_[to.transform(p[:,0],p[:,1])])
earth=Geod(ellps='WGS84')

def packed(points):
    out,x,y=[],0,0
    for a,b in points:
        i,j=round(a*UNIT),round(b*UNIT)
        if out and i==x and j==y:continue
        out+=[i-x,j-y]
        x,y=i,j
    return out

def degrees(points,middle):
    lon,lat=back.transform(points[:,0],points[:,1])
    # Points on the 180th meridian belong to the side of their piece.
    lon=np.where(np.abs(lon)>179.999,180*np.sign(middle or 1),lon)
    return np.c_[lon,lat]

def rings(area):
    """The rings of an area in degrees, cut at the 180th meridian for the flat map."""
    found=[]
    for side in (-1,1):
        half=area.intersection(shapely.box(min(0,side*HALF),-HALF,max(0,side*HALF),HALF))
        for part in shapely.get_parts(half):
            if part.geom_type!='Polygon' or part.area<2e6:continue
            found+=[packed(degrees(shapely.get_coordinates(r)[:-1],side)) for r in [part.exterior,*part.interiors] if r.length>4e3]
    return found

def size(area):
    lonlat=shapely.transform(shapely.segmentize(area,20e3),lambda p:np.c_[back.transform(p[:,0],p[:,1])])
    total=0
    for part in shapely.get_parts(lonlat):
        total+=abs(earth.polygon_area_perimeter(*shapely.get_coordinates(part.exterior).T)[0])
        total-=sum(abs(earth.polygon_area_perimeter(*shapely.get_coordinates(r).T)[0]) for r in part.interiors)
    return total/1e6

def rounded(km):return int(round(km,-3 if km>=20000 else -2 if km>=1000 else -1))

def both(text):
    en,*de=text.split('~')
    return [en,de[0] if de else en]

rows=pq.read_table(DATA/'land.parquet',columns=['subtype','class','source_tags','geometry']).to_pylist()
floating,land=[],np.zeros((int(2*HALF/CELL),)*2,np.uint8)
for row in rows:
    g=None
    if dict(row['source_tags'] or []).get('glacier:type') in ('shelf','ice_tongue') or row['subtype']=='land' and row['class'] in ('land','island','islet'):
        g=metres(shapely.segmentize(shapely.from_wkb(row['geometry']),.2))
    if g is None:continue
    if row['subtype']=='land':
        for part in shapely.get_parts(g):
            if part.geom_type=='Polygon':
                cv2.fillPoly(land,[np.c_[(c[:,0]+HALF)/CELL,(HALF-c[:,1])/CELL].round().astype(np.int32) for r in [part.exterior,*part.interiors] for c in [shapely.get_coordinates(r)]],1)
    else:floating.append(g.buffer(0))
land=cv2.morphologyEx(land,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
def edges(area):
    """The outline as fronts and as lines where the ice lifts off."""
    front,ground=[],[]
    for ring in [area.exterior,*area.interiors]:
        if ring.length<8e3:continue
        c=shapely.get_coordinates(shapely.segmentize(ring,1e3))
        near=shore[((HALF-c[:,1])/CELL).astype(int),((c[:,0]+HALF)/CELL).astype(int)]<3.2
        near=nd.median_filter(near.astype(np.uint8),5,mode='wrap')
        cuts=[0,*(np.flatnonzero(np.diff(near))+1),len(c)-1]
        for a,b in zip(cuts,cuts[1:]):
            line=shapely.get_coordinates(shapely.LineString(c[a:b+1]).simplify(200)) if b>a else []
            for start in range(0,len(line)-1,60):
                piece=line[start:start+61]
                # A line over the 180th meridian is parted there.
                turn=[0,*(np.flatnonzero((piece[1:,0]*piece[:-1,0]<0)&(piece[1:,1]<0))+1),len(piece)]
                for i,j in zip(turn,turn[1:]):
                    if j-i>1:(front if near[a] else ground).append(packed(degrees(piece[i:j],piece[i:j,0].mean())))
    return [front,ground]

# When each cell last had ice.
d=netCDF4.Dataset(DATA/'icemask_composite.nc')
years=[float(y) for y in d['year'][:]]
x0,y0=float(d['x'][0]),float(d['y'][0])
kept=DATA/'last.npy'
if kept.exists():last=np.load(kept)
else:
    last=np.full(d['ice'].shape[1:],-1,np.int8)
    for i in range(len(years)):last[d['ice'][i]>0]=i
    np.save(kept,last)
lost=[]
for i in range(len(years)-1):
    names,_=nd.label(cv2.morphologyEx((last==i).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)))
    count=np.bincount(names.ravel())
    boxes=nd.find_objects(names)
    for k in np.flatnonzero(count*.24**2>LOSS):
        if k==0:continue
        rowed,columned=boxes[k-1]
        cells=np.pad((names[rowed,columned]==k).astype(np.float32),6)
        smooth=(nd.gaussian_filter(cells,1.5)>.5).astype(np.uint8)
        shape=[]
        for c in cv2.findContours(smooth,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
            if len(c)>12:shape.append(shapely.Polygon(np.c_[x0+(c[:,0,0]-6+columned.start)*240,y0-(c[:,0,1]-6+rowed.start)*240]).buffer(0))
        shape=shapely.union_all(shape).simplify(200).buffer(0)
        if not shape.is_empty:lost.append(dict(area=shape,from_=years[i],to=years[i+1]))

# Some outlines are older than the last mask, so the ice that broke off is taken from them.
for piece in lost:
    for part in shapely.get_parts(piece['area']):
        c=shapely.get_coordinates(part.exterior)
        cv2.fillPoly(land,[np.c_[(c[:,0]+HALF)/CELL,(HALF-c[:,1])/CELL].round().astype(np.int32)],0)
# Only the open sea counts, not a hole in the land.
sea,_=nd.label(land==0)
shore=cv2.distanceTransform((sea!=sea[0,0]).astype(np.uint8),cv2.DIST_L2,5)
whole=shapely.union_all([g.buffer(60) for g in floating]).buffer(-60).simplify(150).buffer(0)
whole=whole.difference(shapely.union_all([p['area'] for p in lost])).buffer(0)
shelves=[p for p in shapely.get_parts(whole) if p.area>SHELF*1e6]
print(len(shelves),'shelves')

table=[line.split('|') for line in (ROOT/'data/ice-shelves.txt').read_text().splitlines() if line and line[0]!='#']
out=dict(unit=UNIT,shelves=[],names=[],lost=[])
owners=[[] for _ in shelves]
for kind,*rest in table:
    if kind!='shelf':continue
    rank,lon,lat,name,text=rest
    away=[s.distance(shapely.Point(to.transform(float(lon),float(lat)))) for s in shelves]
    at=int(np.argmin(away))
    if away[at]>10e3:print('far from any shelf:',name,round(away[at]/1e3),'km')
    owners[at].append(both(name))
    out['names'].append([int(rank),float(lon),float(lat),at,*both(name),*both(text)])
gone={}
for kind,lon,lat,*rest in table:
    if kind!='loss':continue
    year,name,text,source,link,*whole_shelf=rest
    year,point=int(year),shapely.Point(to.transform(float(lon),float(lat)))
    about=[*both(name),*both(text),source,link]
    if whole_shelf:
        at=min(range(len(shelves)),key=lambda i:shelves[i].distance(point))
        gone[at]=year
        out['lost'].append([year,0,0,rounded(size(shelves[at])),[],about])
        continue
    near=[p for p in lost if p['from_']<year+1 and p['to']>=year and p['area'].distance(point)<120e3]
    if not near:print('no piece for',name);continue
    best=max(near,key=lambda p:p['area'].area)
    print(name,'mask piece',round(size(best['area'])),'km²',round(best['from_'],1),round(best['to'],1))
    best.update(about=about,year=year)
stamp=lambda y:[int(y),int((y%1)*12)+1]
for piece in lost:
    near=min(range(len(shelves)),key=lambda i:shelves[i].distance(piece['area']))
    km=rounded(size(piece['area']))
    out['lost'].append([piece.get('year') or int(piece['to']),stamp(piece['from_']),stamp(piece['to']),km,rings(piece['area']),piece.get('about') or 0])
for at,shelf in enumerate(shelves):
    out['shelves'].append([rounded(size(shelf)),gone.get(at,0),rings(shelf),*edges(shelf)])
file=ROOT/'public/antarctica/shelves.json'
file.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(lost),'pieces lost,',file.stat().st_size//1024,'KB')
for owner,row in zip(owners,out['shelves']):
    if owner:print(row[0],'km²',' · '.join(n[0] for n in owner))
print('without a name:',sorted((r[0] for o,r in zip(owners,out['shelves']) if not o),reverse=True)[:12])
