#!/usr/bin/env python3
"""Writes the pictures of the ground around the launch pads, public/moon/starts/*.webp, for src/moon/scene.js.

  python3 scripts/launchground.py <folder> [names]     needs rasterio, scipy, pillow, pyarrow and shapely; keeps what it loads in the folder

Each launch site has pictures that lie in each other, and each is about five times as sharp as the one around it:
<region>-far 1600 km across, <region>-mid 320 km, <region>-wide 60 km, <pad> 8 km and, in Florida, <pad>-close 1.4 km.
Beside each lies <name>-kind: red is built-up land, green water, blue trees and shrubs.
<region>.bin and <pad>.bin hold heights in metres above the pad for the two launch sites between hills.

Colours come from the cloudless Sentinel-2 mosaic of 2021 and the land cover of ESA WorldCover (CC BY 4.0). Around the pads in
Florida the aerial photographs of NOAA's Emergency Response Imagery (public domain) add what is finer; they get the
colours of the satellite, so that no edge shows. Heights: Copernicus DEM GLO-30.
"""
import json,math,sys,warnings
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np,rasterio
from PIL import Image
from rasterio.transform import from_bounds
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates,maximum_filter,zoom
warnings.filterwarnings('ignore',category=rasterio.errors.NodataShadowWarning)
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/moon/starts'
PADS={k:p['at'] for k,p in json.loads((ROOT/'public/moon/missions.json').read_text())['pads'].items()}
region=lambda k:'cape' if k.startswith(('lc','slc')) else 'tyuratam' if k=='proton' else k
REGIONS={r:[-80.575,28.53] if r=='cape' else PADS[r] for r in sorted({region(k) for k in PADS})}
HILLY=['xichang','tanegashima']
S2='https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/{a}/ESA_WorldCover_10m_2021_v200_{a}{b}_S2RGBNIR.tif'
KIND='https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{a}{b}_Map.tif'
DEM='https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_{a}_00_{b}_00_DEM/Copernicus_DSM_COG_10_{a}_00_{b}_00_DEM.tif'
# Flights over Florida, the best light first
AERIAL=['2022_Hurricane_Ian/20221001','2024_Pre_Event/','2024_Hurricane_Milton/2024101','2019_Hurricane_Dorian/20190905a_RGB']
ENV=dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY=4,GDAL_HTTP_RETRY_DELAY=2,VSI_CACHE=True)

def plane(at,half): return f'+proj=aeqd +lat_0={at[1]} +lon_0={at[0]} +R=6371000 +units=m',from_bounds(-half,-half,half,half,1,1)
def corners(at,half):
    """Longitudes and latitudes that a picture reaches."""
    a=np.linspace(-half,half,41); x,y=np.meshgrid(a,a); lon0,lat0=map(math.radians,at); r=np.hypot(x,y); c=r/6371000; s=np.where(r>0,np.sin(c)/np.maximum(r,1e-9),0)
    lat=np.arcsin(np.cos(c)*math.sin(lat0)+y*s*math.cos(lat0)); lon=lon0+np.arctan2(x*s,math.cos(lat0)*np.cos(c)-y*s*math.sin(lat0))
    return np.degrees(lon),np.degrees(lat)
def tiles(at,half,step):
    lon,lat=corners(at,half); return sorted({(math.floor(a/step)*step,math.floor(b/step)*step) for a,b in zip(lon.ravel(),lat.ravel())})
def named(url,w,s): return '/vsicurl/'+url.format(a=f"{'N' if s>=0 else 'S'}{abs(s):02d}",b=f"{'E' if w>=0 else 'W'}{abs(w):03d}")
def warp(path,at,half,size,how,bands=None):
    """A piece of a map in the plane of the picture. Reads only as fine as needed."""
    crs,_=plane(at,half)
    try:
        with rasterio.Env(**ENV),rasterio.open(path) as f,WarpedVRT(f,crs=crs,transform=from_bounds(-half,-half,half,half,size,size),width=size,height=size,resampling=how,warp_mem_limit=256) as v:
            return v.read(bands),v.dataset_mask()>0
    except rasterio.errors.RasterioIOError as e:
        if '404' in str(e) or 'does not exist' in str(e) or 'not recognized' in str(e): return None
        raise
def mosaic(paths,at,half,size,how,bands,kind='float32'):
    whole=np.zeros((bands,size,size),kind); seen=np.zeros((size,size),bool)
    with ThreadPoolExecutor(10) as pool:
        for part in pool.map(lambda p:warp(p,at,half,size,how),paths):
            if part is None: continue
            a,m=part; m=m&(a[:bands].max(0)>0)&~seen; whole[:,m]=a[:bands,m]; seen|=m
    return whole,seen

def broad(url,at,half,size,step,per,bands,turn=lambda a:a):
    """The same for wide pictures: small copies of whole tiles, per points a degree, laid out by longitude and latitude and bent once."""
    list_=tiles(at,half,step); w=min(t[0] for t in list_); s=min(t[1] for t in list_); e=max(t[0] for t in list_)+step; n=max(t[1] for t in list_)+step; whole=None
    def read(t):
        try:
            with rasterio.Env(**ENV),rasterio.open(named(url,*t)) as f: return t,turn(f.read(list(range(1,bands+1)),out_shape=(bands,per*step,per*step),resampling=Resampling.nearest))
        except rasterio.errors.RasterioIOError as error:
            if '404' in str(error) or 'does not exist' in str(error): return t,None
            raise
    with ThreadPoolExecutor(12) as pool:
        for (x,y),a in pool.map(read,list_):
            if a is None: continue
            if whole is None: whole=np.zeros((a.shape[0],(n-s)*per,(e-w)*per),a.dtype)
            whole[:,(n-y-step)*per:(n-y)*per,(x-w)*per:(x-w+step)*per]=a
    # Averages of what falls into one point of the picture
    c=(np.arange(size)+.5)/size*2*half-half; x,y=np.meshgrid(c,-c); lon0,lat0=map(math.radians,at); r=np.hypot(x,y); k=r/6371000; q=np.sin(k)/np.maximum(r,1e-9)
    lat=np.degrees(np.arcsin(np.cos(k)*math.sin(lat0)+y*q*math.cos(lat0))); lon=np.degrees(lon0+np.arctan2(x*q,math.cos(lat0)*np.cos(k)-y*q*math.sin(lat0))); spots=[(n-lat)*per-.5,(lon-w)*per-.5]
    blur=max(.4,2*half/size/111200*per/2.6); return whole,lambda a:map_coordinates(gaussian_filter(a.astype('float32'),blur),spots,order=1,mode='nearest')

def photograph(folder,name,at,half,size):
    """Colours of the ground, as the eye sees them, and where there is a picture."""
    to=folder/f'{name}-s2.npz'
    if half>100000 and not to.exists():
        whole,bend=broad(S2,at,half,size,1,750 if half<400000 else 187,3); there=whole.max(0)>0; share=bend(there); v=np.stack([bend(a)/np.maximum(share,1e-3) for a in whole]); np.savez(to,v=v.astype('uint16'),seen=share>.5)
    if not to.exists():
        v,seen=mosaic([named(S2,*t) for t in tiles(at,half,1)],at,half,size,Resampling.average if half>5000 else Resampling.cubic,3); np.savez(to,v=v.astype('uint16'),seen=seen)
    d=np.load(to); v,seen=d['v'].astype('float32')/10000,d['seen']
    # One curve for all pictures, so that they agree where they meet.
    v=np.clip(v-np.array([.0,.007,.012])[:,None,None],0,None)*np.array([1.,1.,1.03])[:,None,None]
    p=1-np.exp(-v*4.3); return np.clip(p,0,1)**.72,seen
def kinds(folder,name,at,half,size):
    """Shares of built-up land, water and trees."""
    to=folder/f'{name}-kind.npz'
    if half>100000 and not to.exists():
        whole,bend=broad(KIND,at,half,size,3,750 if half<400000 else 187,1,lambda a:a+1); v=whole[0]; np.savez(to,k=(255*np.stack([bend(v==51),bend((v==81)|(v<2)),bend((v==11)|(v==21)|(v==96))])).astype('uint8'))
    if not to.exists():
        fine=min(size*4,3600); v,_=mosaic([named(KIND,*t) for t in tiles(at,half,3)],at,half,fine,Resampling.nearest,1,'uint8'); v=v[0]
        k=np.stack([v==50,(v==80)|(v==0),(v==10)|(v==20)|(v==95)]).astype('float32')
        if half<5000: k=np.stack([gaussian_filter(a,10/(2*half/fine)*.8) for a in k])
        k=np.stack([np.asarray(Image.fromarray(a).resize((size,size),Image.BOX if fine%size==0 else Image.BILINEAR)) for a in k]); np.savez(to,k=(k*255).astype('uint8'))
    return np.load(to)['k'].astype('float32')/255
def aerial(folder,name,at,half,size,wet):
    """Photographs from the aircraft, laid over each other until the land is covered. They end a little way off the shore."""
    to=folder/f'{name}-air.npz'
    if not to.exists():
        import pyarrow.parquet as pq,urllib.request
        list_=folder/'noaa_eri_stac.parquet'
        if not list_.exists(): urllib.request.urlretrieve('https://noaa-eri-pds.s3.amazonaws.com/noaa_eri_stac.parquet',list_)
        b=pq.read_table(list_,columns=['bbox','assets']); lon,lat=corners(at,half); w,e,s,n=lon.min(),lon.max(),lat.min(),lat.max(); x=b['bbox'].combine_chunks(); f=lambda k:x.field(k).to_numpy(zero_copy_only=False)
        near=np.nonzero((f('xmin')<e)&(f('xmax')>w)&(f('ymin')<n)&(f('ymax')>s))[0]; hrefs=[b['assets'][int(i)].as_py()['visual']['href'] for i in near]
        whole=np.zeros((3,size,size),'uint8'); seen=np.zeros((size,size),bool)
        for flight in AERIAL:
            files=sorted(h for h in hrefs if flight in h); part,m=mosaic(['/vsicurl/'+h for h in files],at,half,size,Resampling.average,3,'uint8'); m&=~seen
            whole[:,m]=part[:,m]; seen|=m; print(name,flight,len(files),round(float(seen.mean()),3),flush=True)
            if ((~seen)&(wet<.5)).mean()<.003: break
        np.savez(to,v=whole,seen=seen)
    d=np.load(to); return d['v'].astype('float32')/255,d['seen']
def finer(ground,air,seen,metre):
    """The fine lines of the aerial photograph in the colours of the satellite."""
    s=45/metre; soft=lambda a:gaussian_filter(a,s); k=soft(seen.astype('float32'))+1e-3; out=[]
    grey=air.mean(0)
    for g,a in zip(ground,air):
        a=.5*a+.5*grey; low=soft(a*seen)/k; out.append(np.clip(np.where(seen,soft(g)+(a-low)*np.clip(1.15*soft(g)/np.maximum(low,.08),.5,1.7),g),0,1))
    return np.stack(out)
def fill(p,seen):
    """Water without a picture gets the colour of the nearest water that has one, then plain blue."""
    sea=np.array([.055,.135,.20],'float32')[:,None,None]
    if seen.all() or not seen.any(): return p if seen.any() else np.broadcast_to(sea,p.shape).copy()
    far,(j,i)=distance_transform_edt(~seen,return_indices=True); k=np.clip(far/(p.shape[1]*.05),0,1); q=np.stack([gaussian_filter(np.where(seen,a,a[j,i]),2) for a in p])
    return np.where(seen,p,q*(1-k)+sea*k)

def summer(p,k,name):
    """The mosaic takes a middle of the whole year, in which woods look brown. They get some of their green back, near Vostochny grass and moors too."""
    built,wet,trees=k; dry=np.clip((p.mean(0)-.42)/.2,0,1); g=np.clip(trees+(.75 if name.startswith('vostochny') else 0),0,1)*(1-built)*(1-wet)*(1-dry)
    red=np.minimum(p[0],p[1]*.86); p=np.stack([p[0]*(1-wet)+np.minimum(p[0],p[1]*.85)*wet,p[1],p[2]]); return np.stack([p[0]*(1-g)+red*g,p[1]*(1+.06*g),p[2]*(1-.12*g)])

def offshore(p,at,half,k,seen):
    """Far from the shore the water takes the colour that src/moon/earthLook.js gives the open sea there, so that no edge of a satellite picture shows."""
    n=p.shape[1]; c=(np.arange(n)+.5)/n*2*half-half; x,y=np.meshgrid(c,-c); lon0,lat0=map(math.radians,at); r=np.hypot(x,y); a=r/6371000; q=np.sin(a)/np.maximum(r,1e-9)
    lat=np.degrees(np.arcsin(np.cos(a)*math.sin(lat0)+y*q*math.cos(lat0))); lon=np.degrees(lon0+np.arctan2(x*q,math.cos(lat0)*np.cos(a)-y*q*math.sin(lat0)))
    sea=np.asarray(Image.open(ROOT/'public/earth/sea.webp').convert('L'),'float32')/255; d=map_coordinates(sea,[(90-lat)/180*sea.shape[0]-.5,(lon+180)/360*sea.shape[1]-.5],order=1,mode='nearest')
    # On that map the land is black and darkens the water beside it.
    wide=map_coordinates(gaussian_filter(maximum_filter(sea,7),1.5),[(90-lat)/180*sea.shape[0]-.5,(lon+180)/360*sea.shape[1]-.5],order=1,mode='nearest'); far=distance_transform_edt(k>.5)*2*half/n
    d=wide+(d-wide)*np.clip((far-25000)/70000,0,1); d=np.clip((d-.55)/.45,0,1); d=d*d*(3-2*d); open_=np.array([.022,.075,.145])[:,None,None]*(1-d)+np.array([.10,.33,.40])[:,None,None]*d
    m=np.clip((far-3500)/8500,0,1); m=np.maximum(m,np.clip(1-gaussian_filter(np.minimum(distance_transform_edt(np.pad(seen,1,constant_values=True))[1:-1,1:-1]*2*half/n,9000),1500*n/2/half)/8500,0,1)*(k>.5)*(not seen.all())); m=m*m*(3-2*m); return p*(1-m)+open_*m

def likewide(p,r,at,half,wet):
    """The water around a pad gets the colours it has in the 60 km picture; surf and ripples stay."""
    n=p.shape[1]; w=np.asarray(Image.open(OUT/f'{r}-wide.webp').convert('RGB'),'float32').transpose(2,0,1)/255; m=w.shape[1]; at0=REGIONS[r]
    x0=math.radians(at[0]-at0[0])*math.cos(math.radians(at[1]))*6371000; y0=math.radians(at[1]-at0[1])*6371000; c=(np.arange(n)+.5)/n*2*half-half; x,y=np.meshgrid(c,-c)
    spots=[(30000-(y+y0))/60000*m-.5,(x+x0+30000)/60000*m-.5]; s=120*n/2/half; wet=np.asarray(Image.fromarray(wet).resize((n,n))); share=gaussian_filter(wet,s)+1e-3; soft=lambda a:gaussian_filter(a*wet,s)/share
    return np.clip(np.stack([a+(soft(map_coordinates(b,spots,order=1,mode='nearest'))-soft(a))*wet for a,b in zip(p,w)]),0,1)

def draw(folder,name,at,half,size,quality,sharp=False):
    p,seen=photograph(folder,name,at,half,size); k=kinds(folder,name,at,half,size); p=fill(p,seen); p=summer(p,np.stack([np.asarray(Image.fromarray(a).resize((size,size))) for a in k]),name)
    if half>9000: p=offshore(p,at,half,np.asarray(Image.fromarray(k[1]).resize((size,size))),seen)
    if sharp:
        a,m=aerial(folder,name,at,half,size,k[1]); p=finer(p,a,m,2*half/size)
    if half<9000: p=likewide(p,region(name.removesuffix('-close')),at,half,k[1])
    p=np.where(p>.6,.6+.3*(1-np.exp(-(np.maximum(p,.6)-.6)/.3)),p) # bright sand keeps its lines
    Image.fromarray((255*np.clip(p,0,1)).astype('uint8').transpose(1,2,0)).save(OUT/f'{name}.webp',quality=quality,method=6)
    small=min(512,size) if half<5000 else 768
    m=Image.fromarray((255*np.clip(k,0,1)).astype('uint8').transpose(1,2,0)).resize((small,small),Image.LANCZOS); m.save(OUT/f'{name}-kind.webp',quality=58,method=6,use_sharp_yuv=True)
    print(name,size,(OUT/f'{name}.webp').stat().st_size//1024,'KB +',(OUT/f'{name}-kind.webp').stat().st_size//1024,'KB',flush=True)
def heights(name,middle,at,half,size=129):
    """Metres above the pad, smooth, as 16 bit numbers from the north-west."""
    v,_=mosaic([named(DEM,*t) for t in tiles(at,half,1)],at,half,(size-1)*4+4,Resampling.average,1); v=gaussian_filter(v[0],2.2)
    zero,_=mosaic([named(DEM,*t) for t in tiles(middle,200,1)],middle,200,16,Resampling.average,1)
    v=zoom(v,size/v.shape[0],order=1)-float(zero.mean()); (OUT/f'{name}.bin').write_bytes(np.round(v).astype('<i2').tobytes()); print(name,'heights',round(float(v.min())),'to',round(float(v.max())),'m',flush=True)

def main(folder,only):
    folder.mkdir(parents=True,exist_ok=True); jobs=[]
    for r,at in REGIONS.items(): jobs+=[(folder,f'{r}-wide',at,30000,1536,58),(folder,f'{r}-mid',at,160000,1536,56),(folder,f'{r}-far',at,800000,1536,56)]
    for k,at in PADS.items():
        cape=region(k)=='cape'; jobs.append((folder,k,at,4000,1536 if cape else 1024,52 if cape else 62,cape))
        if cape: jobs.append((folder,f'{k}-close',at,700,1400,50,True))
    jobs=[j for j in jobs if not only or j[1] in only]
    # The pads take the colour of their water from the wide pictures.
    for step in (True,False):
        with ThreadPoolExecutor(2) as pool: list(pool.map(lambda j:draw(*j),[j for j in jobs if (j[3]>9000)==step]))
    for r in HILLY:
        if not only or r in only: heights(f'{r}-wide',PADS[r],PADS[r],30000); heights(r,PADS[r],PADS[r],4000)

if __name__=='__main__': main(Path(sys.argv[1]),sys.argv[2:])
