"""Build public/arctic/svalbard.json, the glaciers of Svalbard for src/polarMap.js.

    python3 scripts/glaciers.py LAND_COVER.parquet

LAND_COVER.parquet holds the features of base/land_cover of Overture Maps in 10 to 34 E, 76.4 to 80.9 N with their columns
subtype, cartography and geometry. They come from ESA WorldCover 2020 (CC BY 4.0), so this is snow and ice at the end of a
summer of today. OpenStreetMap knows only half of the glaciers. Needs numpy, OpenCV, pyarrow, shapely 2.1.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
import pyarrow.parquet as pq
import shapely
from shore import pack

ROOT=Path(__file__).resolve().parents[1]
WEST,NORTH,UNIT=10,81,10000
# About 100 m each way.
X,Y,WIDE,HIGH=.005,.001,4900,4700

rows=pq.read_table(sys.argv[1],columns=['subtype','cartography','geometry'],filters=[('subtype','=','snow')]).to_pylist()
ice=np.zeros((HIGH,WIDE),np.uint8)
cells=lambda ring:((np.asarray(ring.coords)-(WEST,NORTH))/(X,-Y)-.5).round().astype(np.int32)
for area in shapely.get_parts(shapely.from_wkb([r['geometry'] for r in rows if r['cartography']['max_zoom']>7])):
    if area.geom_type=='Polygon':cv2.fillPoly(ice,[cells(r) for r in (area.exterior,*area.interiors)],1)
# Close seams, drop small patches of snow and round off the cells.
disk=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))
ice=cv2.morphologyEx(cv2.morphologyEx(ice,cv2.MORPH_CLOSE,disk),cv2.MORPH_OPEN,disk)
ice=(cv2.GaussianBlur(ice.astype(np.float32),(0,0),1.5)>.5).astype(np.uint8)
def large(mask,least):
    _,names,sizes,_=cv2.connectedComponentsWithStats(mask,connectivity=4)
    keep=sizes[:,4]>=least
    keep[0]=False
    return keep[names].astype(np.uint8)
# Fronts have drawn back since 2020, so the ice ends at the coast of the maps, from scripts/shore.py.
land=np.zeros_like(ice)
for ring in json.loads((ROOT/'public/islands/svalbard.json').read_text()):
    points=np.cumsum(np.reshape(ring,(-1,2)),0)/UNIT
    cv2.fillPoly(land,[((points-(WEST,NORTH))/(X,-Y)-.5).round().astype(np.int32)],1)
ice&=land
ice=1-large(1-large(ice,80),30)
width=np.cos(np.radians(NORTH-np.arange(HIGH)*Y))
rings=[]
for line in cv2.findContours(ice,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]:
    if len(line)<8:continue
    points=line[:,0]*(X,-Y)+(WEST+X/2,NORTH-Y/2)
    slim=np.array(shapely.simplify(shapely.Polygon(points*(.2,1)),.0009).exterior.coords[:-1])/(.2,1)
    if len(slim)>3:rings.append(pack(slim,UNIT))
out=ROOT/'public/arctic/svalbard.json'
out.write_text(json.dumps(rings,separators=(',',':'))+'\n')
print(len(rings),'rings,',out.stat().st_size//1024,'KB,',round((ice*width[:,None]).sum()*X*Y*12364),'square kilometres')
