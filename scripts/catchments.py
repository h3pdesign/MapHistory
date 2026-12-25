"""Divide the Americas into small catchments of about 100 square kilometres, along which scripts/natural.py leads rough borders.

Usage: python3 scripts/catchments.py SOURCES n|s OUT   (needs NumPy, Pillow, pyflwdir, rasterio, SciPy and Shapely 2.1, about two minutes and 12 GB of memory each)

SOURCES holds ne_10m_land, ne_10m_rivers_lake_centerlines and ne_10m_rivers_north_america as .geojson from Natural Earth (public
domain), and the folder tiles, which is filled with Terrain Tiles of level 7 (https://registry.opendata.aws/terrain-tiles/).
OUT/cells-n.npz and cells-s.npz hold wkb, the catchments, and sea, where the water of each reaches the sea. Large rivers divide them.
"""
import json,math,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
import pyflwdir,shapely
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from rasterio.features import shapes
t0=time.time();source,which,target=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3])
box_={'n':(-136,6.2,-52,62),'s':(-94,-57,-33,19)}[which]
n=128
X=lambda l:int((l+180)/360*n)
Y=lambda a:int((1-math.asinh(math.tan(math.radians(a)))/math.pi)/2*n)
x0,x1,y0,y1=X(box_[0]),X(box_[2]),Y(box_[3]),Y(box_[1])
(source/'tiles').mkdir(exist_ok=True)
def get(at):
    file=source/'tiles'/f'{at[0]}-{at[1]}.png'
    if not file.exists():file.write_bytes(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/7/{at[0]}/{at[1]}.png',timeout=60).read())
with ThreadPoolExecutor(24) as pool:list(pool.map(get,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
def tile(x,y):
    a=np.asarray(Image.open(source/'tiles'/f'{x}-{y}.png').convert('RGB')).astype(np.float32)
    return a[...,0]*256+a[...,1]+a[...,2]/256-32768
dem=np.block([[tile(x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)]);H,W=dem.shape
def px(p):
    lon,lat=p[0],max(-80,min(84,p[1]));return ((lon+180)/360*n-x0)*256,((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-y0)*256
lines=lambda g:[g['coordinates']] if g['type']=='LineString' else g['coordinates']
polys=lambda g:[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
hit=lambda pts:any(box_[0]-2<c[0]<box_[2]+2 and box_[1]-2<c[1]<box_[3]+2 for c in pts)
land=Image.new('L',(W,H));d=ImageDraw.Draw(land)
for f in json.load(open(source/'ne_10m_land.geojson'))['features']:
    for p in polys(f['geometry']):
        if hit(p[0]):d.polygon([px(c) for c in p[0]],fill=1)
land=np.asarray(land).astype(bool)
riv=Image.new('L',(W,H));d=ImageDraw.Draw(riv);big=Image.new('L',(W,H));e=ImageDraw.Draw(big)
for name in ('ne_10m_rivers_lake_centerlines','ne_10m_rivers_north_america'):
    for f in json.load(open(source/(name+'.geojson')))['features']:
        if not f['geometry']:continue
        for l in lines(f['geometry']):
            if hit(l) and len(l)>1:
                q=[px(c) for c in l];d.line(q,fill=1,width=1)
                if f['properties'].get('scalerank',9)<=(8 if 'lake' in name else 0):e.line(q,fill=1,width=1)
riv=np.asarray(riv).astype(bool);big=np.asarray(big).astype(bool)
dem[riv]-=60;dem[~land]=-9999
fl=pyflwdir.from_dem(dem,nodata=-9999,outlets='edge',latlon=False);print('dirs',time.time()-t0,flush=True)
lat=np.array([math.degrees(math.atan(math.sinh(math.pi*(1-2*(y0+(r+.5)/256)/n)))) for r in range(H)])
km=(40075/(n*256)*np.cos(np.radians(lat)))**2
area=fl.accuflux(np.repeat(km[:,None],W,1).astype(np.float32))
flat=(area>110).ravel();ds=fl.idxs_ds;idd=np.arange(H*W);valid=ds>=0
cnt=np.zeros(H*W,np.int16);m=flat&valid&(ds!=idd);np.add.at(cnt,ds[m],1)
o=np.flatnonzero(flat&valid&((ds==idd)|(cnt[np.where(valid,ds,0)]>=2)))
lab=fl.basins(idxs=o,ids=np.arange(1,len(o)+1).astype(np.uint32)).astype(np.int32);print('links',len(o),time.time()-t0,flush=True)
pit=fl.idxs_pit;end=fl.basins().astype(np.int32)
wall=(big|(area>5000))&land;del dem,fl,ds,cnt,valid,idd,flat,area
free=np.where(land&~wall,lab,0);f=free>0
ids=np.arange(H*W,dtype=np.int32).reshape(H,W)
h=f[:,1:]&(free[:,1:]==free[:,:-1]);v=f[1:]&(free[1:]==free[:-1])
i=np.concatenate([ids[:,1:][h],ids[1:][v]]);j=np.concatenate([ids[:,:-1][h],ids[:-1][v]]);del ids,h,v
c,comp=connected_components(coo_matrix((np.ones(len(i),bool),(i,j)),shape=(H*W,H*W)),directed=False);del i,j
comp=comp.reshape(H,W);size=np.bincount(comp[f],minlength=c)
good=f&(size[comp]>=40);ind=nd.distance_transform_edt(~good,return_distances=False,return_indices=True)
near=comp[ind[0],ind[1]];del ind
grown=nd.binary_dilation(land,iterations=14);near=np.where(grown,near,-1)
u,q=np.unique(near,return_inverse=True);q=q.reshape(H,W).astype(np.int32);print(len(u),'cells',time.time()-t0,flush=True)
G=np.array([shapely.Polygon(g['coordinates'][0],g['coordinates'][1:]) for g,val in shapes(q,mask=grown,connectivity=4)])
spot=shapely.get_coordinates(shapely.point_on_surface(G)).astype(int);out=end[np.clip(spot[:,1],0,H-1),np.clip(spot[:,0],0,W-1)]
G=shapely.coverage_simplify(G,1.5);N=n*256
def back(p):return np.stack([(p[:,0]+x0*256)/N*360-180,np.degrees(np.arctan(np.sinh(np.pi*(1-2*(p[:,1]+y0*256)/N))))],1)
G=shapely.transform(G,back);
mouth=back(np.stack([pit%W,pit//W],1).astype(float));sea=np.where((out>0)[:,None],mouth[out-1],np.nan)
np.savez_compressed(target/f'cells-{which}.npz',wkb=np.array(shapely.to_wkb(G),dtype=object),sea=sea)
print(len(G),shapely.coverage_is_valid(G),time.time()-t0)
