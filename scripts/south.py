"""Build the fine ground of Antarctica in public/south for src/atlasSurface.js.

    python3 scripts/south.py DOWNLOADS [LEVEL ...]

DOWNLOADS holds
  32m_dem_tiles.vrt   Reference Elevation Model of Antarctica (REMA), mosaic v2, Polar Geospatial Center, CC BY 4.0,
                      https://pgc-opendata-dems.s3.us-west-2.amazonaws.com/rema/mosaics/v2.0/32m_dem_tiles.vrt
                      The elevations themselves are read from there while the script runs
  land.parquet        land south of 60° south from Overture Maps, theme base, type land (OpenStreetMap, ODbL)
LEVEL is 0 to 6, or index to list the present files again. Without one, everything is built.

The tiles of scripts/earth.py follow longitude and latitude, so near the pole they are narrow slivers of the ground.
These lie on a plane around the pole instead: the distance from the middle is the angle from the pole in degrees, and
0° of longitude points up. Like the others, each tile stacks two grey pictures with a border of two cells: shaded
relief above, distance to the shore below. The shore is the outer edge of the ice, ice shelves included. Bare rock is
darker in the relief. Needs numpy, scipy, Pillow, OpenCV, rasterio, pyproj, pyarrow and shapely.
"""
import json
import math
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

os.environ.update(AWS_NO_SIGN_REQUEST='YES',AWS_REGION='us-west-2',GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='5',GDAL_HTTP_RETRY_DELAY='1')
import cv2
import numpy as np
import pyarrow.parquet as pq
import rasterio
import shapely
from PIL import Image
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.windows import Window
from scipy import ndimage as nd

SOURCE=Path(sys.argv[1])
OUT=Path(__file__).resolve().parents[1]/'public/south'
SIZE,BORDER,REACH,MARGIN=1080,2,8,16
WEST,NORTH=-36,36
# Degrees per tile and, for the finer levels, places as longitude, latitude and kilometres around them.
LEVELS=[(18,None),(9,None),(4.5,None),
        # Everywhere except on the smooth ice of the interior.
        (2.25,None),
        # Bases, huts and landing places of the expeditions.
        (1.125,[(166.5,-77.7,75),(162,-77.6,60),(170.2,-71.5,45),(142.7,-67,30),(-60.6,-62.7,60),(-56.9,-63.5,45),(-57,-64.4,40),(-63.5,-64.8,50),(-55,-61.1,35),(-67.5,-67.8,45),(-164,-85.4,60),(171,-83.7,60)]),
        (.5625,[(166.6,-77.7,32),(162.5,-77.6,30),(170.2,-71.35,15),(-60.6,-62.95,14),(-55,-61.1,22),(-57,-63.45,18)])]
RADIUS=111.195

to_metres=Transformer.from_crs(4326,3031,always_xy=True)

def plane(lon,lat):
    away,turn=90+np.asarray(lat,float),np.radians(lon)
    return away*np.sin(turn),away*np.cos(turn)

def coarse():
    """All of REMA in cells of 256 m, kept in DOWNLOADS after the first run."""
    file=SOURCE/'rema256.npy'
    if not file.exists():
        with rasterio.open(SOURCE/'32m_dem_tiles.vrt') as d:
            high,wide=math.ceil(d.height/8),math.ceil(d.width/8)
            grid=np.full((high,wide),np.nan,np.float32)
            for top in range(0,high,512):
                for left in range(0,wide,512):
                    h,w=min(512,high-top),min(512,wide-left)
                    part=d.read(1,window=Window(left*8,top*8,w*8,h*8),out_shape=(h,w),masked=True,boundless=True,resampling=Resampling.average)
                    grid[top:top+h,left:left+w]=part.filled(np.nan)
        np.save(file,grid)
    return np.load(file,mmap_mode='r')

@lru_cache
def model():
    return rasterio.open(SOURCE/'32m_dem_tiles.vrt')

def elevation(px,py,cell):
    """Heights at points of the plane and which of them the model covers."""
    away=np.hypot(px,py)
    x,y=to_metres.transform(np.degrees(np.arctan2(px,py)),away-90)
    d=model()
    col,row=(x-d.transform.c)/32-.5,(d.transform.f-y)/32-.5
    # Whole cells of the model that are at most as large as those of the tile.
    step=8 if cell>=200 else max(1,2**int(math.log2(cell/32)))
    a,b=int(col.min()//step)-4,int(row.min()//step)-4
    w,h=int(col.max()//step)+5-a,int(row.max()//step)+5-b
    grid=np.full((h,w),np.nan,np.float32)
    high,wide=math.ceil(d.height/step),math.ceil(d.width/step)
    l,t,r,u=max(0,a),max(0,b),min(wide,a+w),min(high,b+h)
    if l<r and t<u:
        grid[t-b:u-b,l-a:r-a]=coarse()[t:u,l:r] if step==8 else d.read(1,window=Window(l*step,t*step,(r-l)*step,(u-t)*step),out_shape=(u-t,r-l),masked=True,resampling=Resampling.average).filled(np.nan)
    known=np.isfinite(grid)
    if not known.any():return np.zeros_like(px,np.float32),np.zeros_like(px,bool)
    if not known.all():grid=grid[tuple(nd.distance_transform_edt(~known,return_distances=False,return_indices=True))]
    ratio=cell/32/step
    grid=nd.gaussian_filter(grid,max(.35,.42*ratio))
    at=[(row-(step-1)/2)/step-b,(col-(step-1)/2)/step-a]
    return nd.map_coordinates(grid,at,order=3,mode='nearest'),nd.map_coordinates(known.astype(np.float32),at,order=1)>.5

def shade(z,px,py,cell):
    """Light from the north-west of each place, as scripts/earth.py does, so that both meet without a seam."""
    down,right=np.gradient(z,cell)
    away=np.maximum(np.hypot(px,py),1e-6)
    sin,cos=px/away,py/away
    # Towards the east and towards the south of the place.
    dx,dy=right*cos+down*sin,-(right*sin-down*cos)
    factor=6*(cell/100)**.3
    sx,sy=-dx*factor,-dy*factor
    length=np.sqrt(sx*sx+sy*sy+1)
    light=sum(w*np.maximum(0,(sx*a+sy*b+.7071)/length) for w,a,b in ((.62,-.5,-.5),(.19,-.7071,0),(.19,0,-.7071)))/.7071
    value=np.where(light<1,.5+.5*np.power(light,.9),1+.42*(light-1))
    rise=(z-nd.gaussian_filter(z,7))*factor/(cell*16)
    value*=1+.16*np.clip(rise*1.6,-1,1)
    # Every direction is north at the pole.
    return 1+(value-1)*np.clip(away/1.5,0,1)

@lru_cache
def outlines():
    """Rings of land and of bare rock on the plane, each with its box."""
    found={'land':[],'rock':[]}
    for row in pq.read_table(SOURCE/'land.parquet',columns=['subtype','class','geometry']).to_pylist():
        kind='land' if row['subtype']=='land' and row['class'] in ('land','island','islet') else 'rock' if row['class'] in ('bare_rock','scree') else None
        if not kind:continue
        for part in shapely.get_parts(shapely.from_wkb(row['geometry'])):
            if part.geom_type!='Polygon':continue
            rings=[]
            for ring in [part.exterior,*part.interiors]:
                # Long edges follow a parallel, which is an arc here.
                c=shapely.get_coordinates(shapely.segmentize(ring,.25))
                rings.append(np.stack(plane(c[:,0],c[:,1]),1))
            low,high=rings[0].min(0),rings[0].max(0)
            found[kind].append((*low,*high,rings))
    return found

def painted(kind,left,top,step,n,k):
    canvas=np.zeros((n*k,n*k),np.uint8)
    size=n*step
    for x0,y0,x1,y1,rings in outlines()[kind]:
        if x1<left or x0>left+size or y1<top-size or y0>top or max(x1-x0,y1-y0)<step*.4:continue
        points=[np.clip((r-(left,top))/(step,-step)*k*16,-4e6,4e6).round().astype(np.int32) for r in rings]
        cv2.fillPoly(canvas,points,1,shift=4)
    return canvas

def grey(values):return np.clip(np.round(values*255),0,255).astype(np.uint8)

def tile(job):
    level,col,row=job
    size=LEVELS[level][0]
    step,n=size/SIZE,SIZE+2*MARGIN
    left,top=WEST+col*size-MARGIN*step,NORTH-row*size+MARGIN*step
    k=4
    land=painted('land',left,top,step,n,k)
    # The pieces of the land touch without overlapping.
    land=cv2.morphologyEx(land,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    cut=slice(MARGIN-BORDER,n-MARGIN+BORDER)
    if not land[cut.start*k:cut.stop*k,cut.start*k:cut.stop*k].any():return None
    limit=2*REACH
    inside,outside=(cv2.distanceTransform(a,cv2.DIST_L2,5) for a in (land,1-land))
    distance=np.clip(np.where(land>0,inside-.5,.5-outside)/k,-limit,limit)
    if land.all():distance[:]=limit
    distance=distance.reshape(n,k,n,k).mean((1,3))
    px,py=np.meshgrid(left+(np.arange(n)+.5)*step,top-(np.arange(n)+.5)*step)
    cell=step*RADIUS*1000
    z,known=elevation(px,py,cell)
    relief=shade(z,px,py,cell)
    known=nd.gaussian_filter(nd.binary_erosion(known,iterations=3,border_value=1).astype(np.float32),1.5)
    relief=1+(relief-1)*known
    # Smooth ice inland looks the same in the coarser tiles.
    if size<4 and distance.min()>=limit and np.abs(relief-nd.gaussian_filter(relief,12)).mean()<.012:return None
    rock=painted('rock',left,top,step,n,2).reshape(n,2,n,2).mean((1,3))
    relief*=1-.3*rock
    stack=np.concatenate([grey((relief-.4)/1.1)[cut,cut],grey(.5+distance/(2*REACH))[cut,cut]])
    Image.fromarray(stack).save(OUT/f'{level}-{col}-{row}.webp',quality=70,method=6)
    return job

def jobs(level):
    size,places=LEVELS[level]
    count=round((NORTH-WEST)/size)
    for row in range(count):
        for col in range(count):
            x0,y1=WEST+col*size,NORTH-row*size
            near=math.hypot(max(x0,0,-x0-size),max(y1-size,0,-y1))
            if near>30:continue
            if places and not any(math.hypot(max(x0-x,0,x-x0-size),max(y1-size-y,0,y-y1))*RADIUS<far for lon,lat,far in places for x,y in [plane(lon,lat)]):continue
            yield level,col,row

def index():
    found=[{'size':size,'tiles':sorted(f.stem.split('-',1)[1] for f in OUT.glob(f'{level}-*.webp'))} for level,(size,_) in enumerate(LEVELS)]
    (OUT/'index.json').write_text(json.dumps(found,separators=(',',':'))+'\n')

if __name__=='__main__':
    OUT.mkdir(exist_ok=True)
    wanted=sys.argv[2:] or [*map(str,range(len(LEVELS)))]
    coarse()
    with ProcessPoolExecutor() as pool:
        for level in wanted:
            if level=='index':continue
            for old in OUT.glob(level+'-*.webp'):old.unlink()
            made=[job for job in pool.map(tile,jobs(int(level))) if job]
            print('level',level,len(made),'tiles',sum(f.stat().st_size for f in OUT.glob(level+'-*.webp'))//1024,'KB',flush=True)
    index()
