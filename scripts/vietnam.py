#!/usr/bin/env python3
"""Build public/vietnam/map.json and detail.json: Vietnam, Laos, Cambodia and their neighbours, 1945 to 1975. Needs shapely.

Usage: python3 scripts/vietnam.py FOLDER, then python3 scripts/fronts.py - vietnam
  FOLDER  ne_10m_admin_0_countries.geojson and ne_10m_lakes.geojson from Natural Earth (public domain)

Vietnam is one state. data/fronts/vietnam.txt parts it at the demarcation line and tells who held which land,
src/worldWarMap.js draws it. States of the side n are names only: they label the two halves.
"""
import json,sys
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union

source,root = Path(sys.argv[1]),Path(__file__).resolve().parents[1]
WINDOW = box(90,1,118,28.5)
STATES = [('Vietnam','Vietnam',106.2,20.6,'VNM'),('Laos','Laos',102.9,19.9,'LAO'),('Cambodia','Kambodscha',104.7,12.9,'KHM'),('Thailand','Thailand',101.3,15.6,'THA'),
    ('China','China',108.3,24.6,'CHN HKG MAC'),('Burma','Birma',96.6,20.6,'MMR'),('Malaysia','Malaysia',102.2,4.4,'MYS'),('','',97,3,'IDN SGP BRN'),('','',92,24,'IND BGD'),('Philippines','Philippinen',121,15,'PHL')]
HALVES = [('North Vietnam','Nordvietnam',105.6,20.3),('South Vietnam','Südvietnam',108.1,12.9)]
# Rank, longitude, latitude, name in English and in German if it differs, kind as in src/warPlaces.js, with first and last year.
# t town, f base, b battle, s siege. The events of data/chronology-vietnam.txt mark their own places.
PLACES = '''
0 105.85 21.03 Hanoi t
0 106.7 10.777 Saigon t
0 104.92 11.565 Phnom_Penh t
0 102.6 17.965 Vientiane t
0 100.5 13.755 Bangkok t
1 106.68 20.86 Haiphong t
1 107.585 16.465 Huế t
1 108.21 16.06 Da_Nang t
1 102.135 19.89 Luang_Prabang t
1 109.19 12.245 Nha_Trang t
1 105.785 10.035 Cần_Thơ t
1 103.017 21.387 Điện_Biên_Phủ t
2 105.68 18.675 Vinh t
2 106.6 17.47 Đồng_Hới t
2 107.19 16.745 Quảng_Trị t
2 109.22 13.77 Qui_Nhơn t
2 108.0 13.98 Pleiku t
2 108.0 14.35 Kon_Tum t
2 108.05 12.67 Buôn_Ma_Thuột t
2 108.44 11.94 Đà_Lạt t
2 106.17 20.42 Nam_Định t
2 106.76 21.85 Lạng_Sơn t
2 106.26 22.665 Cao_Bằng t
2 105.84 21.59 Thái_Nguyên t
2 105.785 19.805 Thanh_Hóa t
2 103.2 13.1 Battambang t
2 103.86 13.365 Siem_Reap t
2 103.53 10.62 Kompong_Som t
2 106.02 12.49 Kratie t
2 105.97 13.525 Stung_Treng t
2 104.75 16.555 Savannakhet t
2 105.8 15.12 Pakse t
2 104.05 20.415 Sam_Neua t
2 103.18 19.45 Plain_of_Jars Ebene_der_Tonkrüge f 1961 1973
2 102.92 19.11 Long_Tieng f 1962 1975
2 100.98 12.68 U-Tapao f 1966 1975
2 102.08 14.935 Korat f 1962 1975
2 102.79 17.385 Udorn f 1964 1975
2 104.76 17.38 Nakhon_Phanom f 1963 1975
2 104.87 15.25 Ubon f 1965 1974
2 100.28 15.275 Takhli f 1961 1974
2 109.2 11.99 Cam_Ranh_Bay Cam-Ranh-Bucht f 1965 1972
2 106.82 10.97 Biên_Hòa f 1961 1975
2 108.7 15.41 Chu_Lai f 1965 1971
2 106.93 10.93 Long_Bình f 1966 1972
2 108.655 13.98 An_Khê f 1965 1971
3 107.38 16.56 Camp_Evans f 1966 1972
3 107.68 16.4 Phú_Bài f 1965 1972
3 106.93 16.763 Camp_Carroll f 1966 1972
3 106.98 16.91 Con_Thien s 1967 1967
3 109.04 13.955 Phù_Cát f 1966 1971
3 106.6 11.28 Lai_Khê f 1965 1970
3 106.5 11.01 Củ_Chi f 1966 1970
3 107.22 10.555 Núi_Đất f 1966 1971
3 106.33 10.34 Đồng_Tâm f 1967 1969
3 107.08 10.345 Vũng_Tàu t
3 106.36 10.355 Mỹ_Tho t
3 106.1 11.31 Tây_Ninh t
3 107.24 10.93 Xuân_Lộc t
3 108.8 15.12 Quảng_Ngãi t
3 108.99 11.565 Phan_Rang t
3 108.1 10.93 Phan_Thiết t
3 109.3 13.09 Tuy_Hòa t
3 105.15 9.177 Cà_Mau t
3 105.08 10.01 Rạch_Giá t
3 107.25 11.81 Bù_Đăng t
3 106.42 21.27 Bắc_Giang t
3 103.95 22.485 Lào_Cai t
3 103.91 21.33 Sơn_La t
3 107.08 20.95 Hòn_Gai t
3 104.98 22.83 Hà_Giang t
3 104.87 21.71 Yên_Bái t
3 105.97 20.25 Ninh_Bình t
3 106.23 16.69 Tchepone t
3 106.83 14.81 Attapeu t
3 106.42 15.72 Saravane t
3 102.1 21.68 Phong_Saly t
3 101.4 20.95 Nam_Tha t
3 102.45 18.93 Vang_Vieng t
3 104.82 17.4 Thakhek t
3 105.46 11.995 Kompong_Cham t
3 104.89 12.71 Kompong_Thom t
3 104.18 10.61 Kampot t
3 105.28 11.26 Neak_Luong t
3 105.8 11.09 Svay_Rieng t
3 103.92 12.54 Pursat t
'''
def read(name):return json.loads((source/f'ne_10m_{name}.geojson').read_text())['features']
def pack(ring,unit):
    points = [(round(x*unit),round(y*unit)) for x,y in ring]
    points = [p for i,p in enumerate(points) if not i or p!=points[i-1]]
    return [n for a,b in zip([(0,0),*points],points) for n in (b[0]-a[0],b[1]-a[1])]
def outlines(area,unit,step,least):
    # A straight edge of the window would be a chord on the globe, so it gets points.
    out,area = [],shapely.segmentize(area.simplify(step),1)
    for p in getattr(area,'geoms',[area]):
        if p.geom_type=='Polygon' and p.area>=least:
            out += [pack(r.coords,unit) for r in [p.exterior,*p.interiors] if len(r.coords)>3 and Polygon(r).area>=least]
    return [r for r in out if len(r)>=8]
lands = {f['properties']['ADM0_A3']:shape(f['geometry']) for f in read('admin_0_countries')}
lakes = unary_union([shape(f['geometry']) for f in read('lakes') if f['properties']['name']=='Tonlé Sap'])
states,detail = [],[]
def add(en,de,lon,lat,side,area):
    states.append([en,de,lon,lat,side,0,outlines(area,1000,.01,.003)])
    detail.append(outlines(area,10000,.001,.0001) if side!='n' else [])
for en,de,lon,lat,codes in STATES:
    add(en,de,lon,lat,'-',unary_union([lands[c] for c in codes.split()]).intersection(WINDOW).difference(lakes))
line = 16.98
for (en,de,lon,lat),half in zip(HALVES,(box(90,line,118,28),box(90,1,118,line))):
    add(en,de,lon,lat,'n',lands['VNM'].intersection(half).simplify(.1))
places = []
for row in PLACES.strip().splitlines():
    rank,lon,lat,*rest = row.split()
    years = [int(n) for n in rest if n.isdigit()]
    names = [n.replace('_',' ') for n in rest[:len(rest)-len(years)-1]]
    places.append([int(rank),float(lon),float(lat),names[0],names[-1],rest[len(rest)-len(years)-1],*years])
out = root/'public/vietnam'
out.mkdir(exist_ok=True)
for name,data in (('map',dict(states=states,places=places)),('detail',detail)):
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/f'{name}.json').write_text(text)
    print(name,len(text)//1024,'KB')
