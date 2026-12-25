"""Build public/ice/north.json and public/ice/south.json, the sea ice of every decade since 1870, for src/ice.js.

    python3 scripts/seaice.py DOWNLOADS

DOWNLOADS holds
  hadisst.nc               HadISST 1.1 sea ice, monthly in cells of one degree, © British Crown Copyright, Met Office,
                           Open Government Licence. The unchanged copy is HadISST_ice.nc.gz of
                           https://zenodo.org/records/24692082, unpacked
  ne/ne_10m_land.json      Natural Earth, public domain, for the north
  land.parquet             land south of 60° south from Overture Maps (OpenStreetMap, ODbL), see scripts/south.py
The edge is where the mean of the decade reaches 15 % ice, in March and in September. The ice goes on below the land, and
the map cuts it at the land of the same file. Needs numpy, scipy, netCDF4, shapely, scikit-image and pyarrow.

Format: {unit, land:[ring…], decades:{1870:{3:[areas,edges],9:[areas,edges]}…}}, each line as steps of 1/unit degree.
"""
import json
import sys
from pathlib import Path

import netCDF4
import numpy as np
import pyarrow.parquet as pq
import shapely
from scipy import ndimage
from shapely.geometry import Polygon, box, shape
from skimage import measure

ROOT=Path(__file__).resolve().parents[1]
DATA=Path(sys.argv[1])
STEP,UNIT=.5,100

def packed(points):
    out,x,y=[],0,0
    for a,b in points:
        i,j=round(a*UNIT),round(b*UNIT)
        if out and i==x and j==y:continue
        out+=[i-x,j-y]
        x,y=i,j
    return out

def outline(part,lon,lat):
    grid=np.pad(part,1)
    at=lambda p:(float(np.clip(lon[0]+(p[1]-1)*STEP,-180,180)),float(np.clip(lat[0]+(p[0]-1)*STEP,-90,90)))
    whole=Polygon()
    for ring in measure.find_contours(grid,.15):
        if len(ring)>3:whole=whole.symmetric_difference(shapely.make_valid(Polygon([at(p) for p in ring])))
    return shapely.union_all([p for p in shapely.get_parts(whole.simplify(.08)) if p.geom_type=='Polygon' and p.area>3])

def northern():
    found=[shapely.make_valid(shape(f['geometry'])) for f in json.loads((DATA/'ne/ne_10m_land.json').read_text())['features']]
    near=shapely.union_all(found).intersection(box(-180,42,180,90))
    return shapely.union_all([p.simplify(.05) for p in shapely.get_parts(near) if p.area>.12]).buffer(0)

def southern():
    rows=pq.read_table(DATA/'land.parquet',columns=['subtype','class','geometry']).to_pylist()
    found=[shapely.from_wkb(r['geometry']) for r in rows if r['subtype']=='land' and r['class'] in ('land','island','islet')]
    whole=shapely.union_all([p.buffer(.0005) for g in found for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>.01])
    return shapely.union_all([whole.simplify(.02),box(-180,-90,180,-84)]).buffer(0)

d=netCDF4.Dataset(DATA/'hadisst.nc')
# The copy has no times, but its months run on without a gap from January 1870.
time=[(1870+i//12,i%12+1) for i in range(d['sic'].shape[0])]
rows=d['latitude'][:].data
for name,north in (('north',True),('south',False)):
    band=np.flatnonzero(rows>42 if north else rows<-50)
    sic=np.ma.filled(d['sic'][:,band.min():band.max()+1,:],np.nan)
    for year in range(1871,time[-1][0]):
        at=(year-1870)*12
        if np.array_equal(sic[at:at+12],sic[at-12:at],equal_nan=True):continue
        print(name,'first year unlike the one before:',year)
        break
    sic[(sic<0)|(sic>1)]=np.nan
    land=northern() if north else southern()
    parts=lambda g,w:[p for p in shapely.get_parts(g.intersection(box(w,-90,w+30,90))) if p.geom_type=='Polygon' and p.area>.02]
    # Meridians need points between their ends, or they would bend on the flat map.
    areas=lambda g:[packed(shapely.segmentize(r,5).coords[:-1]) for w in range(-180,180,30) for p in parts(g,w) for r in [p.exterior,*p.interiors]]
    data=dict(unit=UNIT,land=areas(land),decades={})
    lon=np.arange(-180,180+STEP,STEP)
    lat=np.arange(42,90+STEP/2,STEP) if north else np.arange(-90,-50+STEP/2,STEP)
    y=(rows[band.min()]-lat)
    for first in range(1870,2030,10):
        out={}
        for month in (3,9):
            pick=[i for i,(y0,m) in enumerate(time) if m==month and first<=y0<first+10]
            mean=np.nanmean(sic[pick],axis=0) if len(pick) else None
            sea=np.isfinite(mean)
            wide=np.tile(np.where(sea,mean,0),(1,3))
            near=ndimage.distance_transform_edt(~np.tile(sea,(1,3)),sampling=(1,.35),return_distances=False,return_indices=True)
            wide=ndimage.gaussian_filter(wide[tuple(near)],(.45,.9))
            gy,gx=np.meshgrid(y,lon+179.5+360,indexing='ij')
            region=outline(ndimage.map_coordinates(wide,[gy,gx],order=1,mode='nearest'),lon,lat)
            line=region.boundary.intersection(box(-179.9,-89.5,179.9,89.5)).difference(land.buffer(.25))
            if north:line=line.intersection(box(-180,43,180,89.5))
            edges=[]
            for piece in shapely.get_parts(shapely.line_merge(line)):
                c=piece.coords
                if piece.length>1.5:edges+=[packed(c[i:i+25]) for i in range(0,len(c)-1,24)]
            out[month]=[areas(region),edges]
            # Sea ice of at least 15 % in millions of square kilometres, to compare with published figures.
            size=np.cos(np.radians(rows[band]))*111.2**2/1e6
            print(name,first,month,round(float((np.where(sea,mean>.15,0).sum(1)*size).sum()),1))
        data['decades'][first]=out
    file=ROOT/'public/ice'/(name+'.json')
    file.parent.mkdir(exist_ok=True)
    file.write_text(json.dumps(data,separators=(',',':'))+'\n')
    print(file.name,file.stat().st_size//1024,'KB')
