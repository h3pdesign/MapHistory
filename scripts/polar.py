"""Build public/arctic/map.json and public/antarctica/map.json for src/polarMap.js.

    python3 scripts/polar.py DOWNLOADS [arctic|antarctica]

DOWNLOADS holds
  psn25.nc, pss25.nc        NOAA/NSIDC Climate Data Record of sea ice concentration, monthly, public domain
                            https://noaa-cdr-sea-ice-concentration-pds.s3.amazonaws.com
  ne/ne_10m_land.json       Natural Earth, public domain, for the Arctic
  land.parquet              land south of 60° south from Overture Maps (OpenStreetMap, ODbL), see scripts/south.py.
                            The sea ice of Antarctica ends at the same coast as the ground there
Names, stations and claims come from data/polar.txt. The magnetic dip poles are calculated from the
International Geomagnetic Reference Field. Needs numpy, scipy, netCDF4, shapely, pyproj, scikit-image, ppigrf.
"""
import json
import sys
from datetime import datetime
from pathlib import Path

import netCDF4
import numpy as np
import ppigrf
import pyarrow.parquet as pq
import shapely
from pyproj import Transformer
from scipy import ndimage
from scipy.optimize import minimize
from shapely.geometry import LineString, Polygon, box, shape
from skimage import measure

ROOT=Path(__file__).resolve().parents[1]
DATA=Path(sys.argv[1])
STEP=.25
UNIT,FINE=100,1000

def median_ice(file,lat0,lon0,month,north):
    """Mask of cells with at least 15 % ice in half of the years 1981 to 2010, on a grid of longitude and latitude."""
    d=netCDF4.Dataset(DATA/file)
    v=d['cdr_seaice_conc_monthly']
    v.set_auto_maskandscale(False)
    time=netCDF4.num2date(d['time'][:],d['time'].units)
    a=np.stack([v[i] for i,t in enumerate(time) if t.month==month and 1981<=t.year<=2010]).astype(float)
    valid=a<=100
    part=np.where(valid,a>=15,0).sum(0)/np.maximum(1,valid.sum(0))
    # Coastal cells count as land in the source. They take the value of the nearest sea.
    part=part[tuple(ndimage.distance_transform_edt(~valid.any(0),return_distances=False,return_indices=True))]
    part=ndimage.gaussian_filter(part,.8)
    x,y=d['x'][:].data,d['y'][:].data
    to=Transformer.from_crs(4326,f'+proj=stere +lat_0={lat0} +lat_ts={70 if north else -70} +lon_0={lon0} +a=6378273 +b=6356889.449',always_xy=True)
    lon=np.arange(-180,180+STEP,STEP)
    lat=np.arange(40,90.01,STEP) if north else np.arange(-90,-39.99,STEP)
    gx,gy=to.transform(*np.meshgrid(lon,np.clip(lat,-89.9,89.9)))
    return lon,lat,ndimage.map_coordinates(part,[(gy-y[0])/(y[1]-y[0]),(gx-x[0])/(x[1]-x[0])],order=1,mode='constant',cval=0)

def outline(lon,lat,part):
    grid=np.pad(part,1)
    at=lambda p:(float(np.clip(lon[0]+(p[1]-1)*STEP,-180,180)),float(np.clip(lat[0]+(p[0]-1)*STEP,-90,90)))
    whole=Polygon()
    for ring in measure.find_contours(grid,.5):
        if len(ring)>3:whole=whole.symmetric_difference(shapely.make_valid(Polygon([at(p) for p in ring])))
    return whole

def packed(points,unit=UNIT):
    out,x,y=[],0,0
    for a,b in points:
        i,j=round(a*unit),round(b*unit)
        if out and i==x and j==y:continue
        out+=[i-x,j-y]
        x,y=i,j
    return out

def ice(file,lat0,lon0,month,land,north):
    # The coast of Antarctica is finer.
    unit,small=(UNIT,.15) if north else (FINE,.004)
    region=outline(*median_ice(file,lat0,lon0,month,north))
    region=shapely.unary_union([p for p in shapely.get_parts(region.simplify(.06)) if p.geom_type=='Polygon' and p.area>1.5])
    sea=region.difference(land)
    fill,edge,whole=[],[],[]
    for w in range(-180,180,30):
        part=sea.intersection(box(w,-90,w+30,90))
        # Meridians need points between their ends, or they would bend on the flat map.
        for p in shapely.get_parts(part):
            if p.geom_type=='Polygon' and p.area>small:
                fill+=[packed(shapely.segmentize(r,5).coords[:-1],unit) for r in [p.exterior,*[h for h in p.interiors if Polygon(h).area>small]]]
        # Close up the fine coast of public/shore cuts the ice, so there it goes on beneath the land.
        for p in shapely.get_parts(region.intersection(box(w,-90,w+30,90))) if north else []:
            if p.geom_type=='Polygon':whole+=[packed(shapely.segmentize(r,5).coords[:-1]) for r in [p.exterior,*p.interiors]]
        line=region.boundary.intersection(box(w+.01,-89.5,w+29.99,89.5)).difference(land.buffer(.15))
        for piece in shapely.get_parts(shapely.line_merge(line)):
            if piece.length>1:
                c=piece.coords
                edge+=[packed(c[i:i+25],unit) for i in range(0,len(c)-1,24)]
    print(file,month,len(fill),'areas',len(edge),'edges')
    return [fill,edge,whole]

def dip_pole(start):
    track,at=[],start
    for year in range(1900,2026,5):
        field=lambda q:float(np.hypot(*ppigrf.igrf(q[0],q[1],0,datetime(year,1,1))[:2]).squeeze())
        at=minimize(field,at,method='Nelder-Mead',options=dict(xatol=.005,fatol=.05)).x
        track.append([year,round((at[0]+540)%360-180,2),round(at[1],2)])
    return track

def geometry(file):
    return [shapely.make_valid(shape(f['geometry'])) for f in json.loads((DATA/'ne'/file).read_text())['features']]

def names(name):
    en,*de=name.split('~')
    return [en,de[0] if de else en]

def southern():
    rows=pq.read_table(DATA/'land.parquet',columns=['subtype','class','geometry']).to_pylist()
    found=[shapely.from_wkb(r['geometry']) for r in rows if r['subtype']=='land' and r['class'] in ('land','island','islet')]
    # The pieces touch, so grow them a little to join them.
    whole=shapely.union_all([p.buffer(.0005) for g in found for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>.002])
    return shapely.union_all([whole.simplify(.008),box(-180,-90,180,-84)]).buffer(0)

wanted=sys.argv[2:] or ['arctic','antarctica']
rows=[line.split('|') for line in (ROOT/'data/polar.txt').read_text().splitlines() if line and line[0]!='#']
number=lambda t:int(t) if t else 0
for key,file,lat0,lon0,start in [('arctic','psn25.nc',90,-45,(-96.2,70.5)),('antarctica','pss25.nc',-90,0,(148.3,-71.7))]:
    if key not in wanted:continue
    north=lat0>0
    if north:
        near=shapely.unary_union(geometry('ne_10m_land.json')).intersection(box(-180,40,180,90))
        near=shapely.unary_union([p.simplify(.05) for p in shapely.get_parts(near) if p.area>.25]).buffer(0)
    else:near=southern()
    data=dict(unit=UNIT if north else FINE,ice={m:ice(file,lat0,lon0,m,near,north) for m in (3,9)},track=dip_pole(start),labels=[],places=[],claims=[])
    for which,kind,*rest in rows:
        if which!=key:continue
        if kind=='claim':
            west,east,year,lat,name=rest
            data['claims'].append([float(west),float(east),int(year),float(lat),*names(name)])
        elif kind=='place':
            sort,rank,lon,lat,first,last,name=rest
            data['places'].append([sort,int(rank),float(lon),float(lat),number(first),number(last),*names(name)])
        else:
            rank,lon,lat,first,last,name=rest
            data['labels'].append([kind,int(rank),float(lon),float(lat),number(first),number(last),*names(name)])
    out=ROOT/'public'/key
    out.mkdir(exist_ok=True)
    (out/'map.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(key,(out/'map.json').stat().st_size//1024,'KB')
