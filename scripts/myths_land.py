#!/usr/bin/env python3
"""Coasts, lakes and rivers for the map of the myths (src/countries/myths/atlas.js).

python3 scripts/myths_land.py FOLDER     needs pyshp and shapely

FOLDER holds the unpacked shapefiles of Natural Earth: ne_10m_land, ne_50m_land, ne_50m_lakes, ne_10m_rivers_lake_centerlines.
Writes public/countries/myths/land.json: paths in hundredths of a degree, Mercator, y downwards. Greece, Italy and the coast of Asia Minor are finer than the rest.
"""
import json,math,os,sys
import shapefile
from shapely.geometry import box,shape
from shapely.ops import unary_union

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRAME=box(-30,12,64,70.5)
FINE=box(8,34.2,30.5,46.2)
RIVERS={'Nile','Danube','Donau','Rhine','Rhein','Tiber','Tevere','Don','Po','Rhône','Euphrates','Tigris','Dnieper','Dnipro','Rioni','Elbe','Labe','Göta älv','Volga','Rosetta Branch','Damietta Branch'}

def read(folder,name):
    source=shapefile.Reader(os.path.join(folder,name,name+'.shp'),encoding='utf-8')
    for item in source.iterShapeRecords():yield shape(item.shape.__geo_interface__).buffer(0) if source.shapeTypeName=='POLYGON' else shape(item.shape.__geo_interface__),item.record.as_dict()
def spot(lon,lat):return round(lon*100),round(-math.degrees(math.log(math.tan(math.pi/4+math.radians(lat)/2)))*100)
def line(points,close):
    done=[]
    for p in points:
        q=spot(*p[:2])
        if not done or q!=done[-1]:done.append(q)
    if close and len(done)>1 and done[0]==done[-1]:done.pop()
    if len(done)<(3 if close else 2):return ''
    return f'M{done[0][0]} {done[0][1]}l'+' '.join(f'{b[0]-a[0]} {b[1]-a[1]}' for a,b in zip(done,done[1:]))+('z' if close else '')
def areas(shapes,least):
    out=''
    for part in shapes:
        for own in getattr(part,'geoms',[part]):
            if own.geom_type!='Polygon' or own.area<least:continue
            out+=line(own.exterior.coords,True)+''.join(line(h.coords,True) for h in own.interiors if box(*h.bounds).area>least)
    return out

def main(folder):
    far=unary_union([s.intersection(FRAME) for s,_ in read(folder,'ne_50m_land') if s.intersects(FRAME)]).difference(FINE)
    near=unary_union([s.intersection(FINE) for s,_ in read(folder,'ne_10m_land') if s.intersects(FINE)])
    # Joined into one, so that no coast is drawn where the two meet.
    joined=unary_union([far.simplify(.03).buffer(.012),near.simplify(.009).buffer(.0005)]).buffer(-.0005)
    land=areas([joined],.0007)
    lakes=areas([s.intersection(FRAME).simplify(.03) for s,_ in read(folder,'ne_50m_lakes') if s.intersects(FRAME)],.03)
    rivers=''
    for s,about in read(folder,'ne_10m_rivers_lake_centerlines'):
        if not {about.get('name'),about.get('name_en')}&RIVERS or not s.intersects(FRAME):continue
        own=s.intersection(FRAME).simplify(.02)
        rivers+=''.join(line(part.coords,False) for part in getattr(own,'geoms',[own]) if part.geom_type=='LineString')
    file=os.path.join(ROOT,'public/countries/myths/land.json')
    os.makedirs(os.path.dirname(file),exist_ok=True)
    json.dump({'land':land,'lakes':lakes,'rivers':rivers},open(file,'w'),separators=(',',':'))
    print(len(land),len(lakes),len(rivers))

if __name__=='__main__':main(sys.argv[1])
