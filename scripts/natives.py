#!/usr/bin/env python3
"""Build the map of the Native peoples of North America in public/natives. Needs Shapely 2.1 and pyshp.

Usage: python3 scripts/natives.py SOURCES CELLS
CELLS holds the catchments of scripts/catchments.py. With --texts only the texts change, and SOURCES is not read.
SOURCES holds these files, each in its own folder
  fs/S_USA.TRIBALCEDEDLANDS.shp                    land cessions after Royce, US Forest Service (CC0)
  royce/royce-areas.csv                            their nations and dates, Wovoka.org, https://doi.org/10.5281/zenodo.23584965 (CC BY 4.0)
  treaty/Traite_historique_Historic_Treaty_SHP.shp  historic treaties of Canada (Open Government Licence - Canada)
  modern/x/Traite_moderne_Modern_Treaty_SHP.shp     modern treaties of Canada (the same licence)
  census/cb_2023_us_aiannh_500k.shp                reservations of today, US Census Bureau (public domain)
  alta/AL_TA_CA_2_191_eng.shp                      reserves of Canada (Open Government Licence - Canada)
  ne/ne_10m_lakes.shp, ne/a1/ne_10m_admin_1_states_provinces.shp  Natural Earth (public domain)

map.json holds
  lands   [culture area, year lost, 1 if the claim stayed open or a modern treaty followed, rings]
  peoples, nations, realms, trade, places  from data/natives.txt
today.json holds
  lands   [name, first year on the map, longitude, latitude, rings] of the larger reservations and reserves
  small   [name, longitude, latitude] of the others
  ceded   [nations, year, longitude, latitude, width in degrees] of cessions and treaties
Points count from the one before, in 1/1000 of a degree. detail.json has the lands for close views, in 1/10000.
"""
import csv
import json
import re
import sys
import time
import warnings
from pathlib import Path
import numpy as np
import shapefile
import shapely
from shapely import affinity
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union
from colonial import pack,parts
from natural import Natural
from shore import offshore

warnings.filterwarnings('ignore')
root=Path(__file__).resolve().parents[1]
out=root/'public/natives'

# Culture areas in the usual ten, drawn by hand. Each takes what the ones before it left. Subarctic is the rest.
AREAS='arctic coast plateau basin california southwest plains southeast northeast subarctic'.split()
outlines={
'arctic':'-189,50 -170,50 -158,54.6 -151,56 -147,59.2 -145,59.7 -145.6,60.8 -149,60.7 -151.3,59.5 -153.6,59.6 -155,60.5 -157,61.6 -159.5,62.4 -160,63.6 -159,65 -157,66.5 -153,67.7 -147,68.4 -141,68.9 -136,68.6 -133,68.8 -128,68.8 -122,68.2 -117,67.1 -112,66.4 -107,65.4 -102,63.6 -98,61.6 -94.5,60 -90,59 -79,57 -76,57.4 -70,58 -66,58.1 -63.6,57.3 -61.9,55.4 -60,54.2 -57.6,52.8 -55,51.9 -50,52 -50,84 -189,84',
'coast':'-141.6,59 -141,60.4 -139,60.4 -137,59.9 -135.2,59.7 -133,58.2 -131.3,56.9 -129.6,55.8 -128.2,55.5 -128,54 -127,52.8 -126,51.6 -124,50.6 -122.7,49.8 -121.5,49 -121.3,47.5 -121.6,46 -122,44.5 -122.5,43 -122.9,42 -123,41 -123.6,40.4 -126,40.3 -131,48 -136,53',
'plateau':'-124.4,50.4 -124.2,51.8 -121,52.4 -119,52.3 -117,51.6 -115.5,50.4 -114,49 -113.4,47.5 -113.2,46 -114.5,45 -116.5,44.6 -118.5,44.5 -120.3,43.3 -121.4,41.8 -122.9,41.8 -122,44.5 -121.4,46 -120.6,47.5 -121,49.2',
'basin':'-121.6,44 -118.5,44.8 -114.5,45.2 -111,44.6 -108.8,43.5 -107.5,41.6 -106,40.2 -105.4,38 -105.6,37 -108.5,37 -111,36.9 -113.4,36.1 -114.6,35.1 -116,35 -117.8,35.5 -118.4,36.8 -119.6,38.6 -120.3,40 -121,41.5',
'california':'-126,40.6 -123,42 -121,42 -119,38 -116,35.4 -114.8,34.6 -114.8,31.4 -112.6,28.4 -112.8,26.4 -117,26.4 -126,36',
'southwest':'-115.2,30 -115,35.4 -113.5,36.6 -111,37 -108.5,37.1 -105.4,37.1 -104.2,36.4 -103.8,34 -103.4,32 -102.8,30.4 -101,29.6 -99.6,29.6 -98.2,28.8 -97.2,27.7 -96.8,25 -103,24.5 -113,25.6',
'plains':'-114,48.4 -115.3,51.4 -114.4,53.4 -109,53.6 -104,52.2 -100,50.6 -97,50.1 -96.4,47.5 -96,45.4 -95,43.3 -94.5,41 -94.1,38.6 -94.4,36.6 -95.4,34.6 -96.8,32.2 -97.4,30.2 -98.6,28.8 -104,29 -108,37 -113,44',
'southeast':'-98,29.2 -97.4,30.2 -96.8,32.2 -95.4,34.6 -94.6,36.6 -91,36.8 -88.6,37.1 -85,37.1 -82,37.4 -80,37.2 -78,36.9 -76.8,36.2 -75,35.2 -78,30 -79,23 -98,23',
'northeast':'-98,49 -95.2,49.4 -92,48.9 -90,49 -86,49 -83,48.1 -79.5,47.9 -76,47.6 -72,47.9 -69,48.6 -66,49.6 -63,49.3 -60.2,47.4 -59,45.6 -66,40 -72,34 -84,33 -98,36'}

# Where the maps of the cessions are silent, above all in the old colonies: the state or province, the year by
# which most land there had been lost, and an outline for a part of it. The first match counts. All are estimates.
losses='''
Massachusetts|1640|-71.2,41.9 -71.2,43 -70,43 -70,41.9
Massachusetts|1676|
Rhode Island|1676|
Connecticut|1660|
New Hampshire|1700|-73,42 -73,43.3 -70,43.5 -70,42
New Hampshire|1763|
Vermont|1763|
Maine|1727|-71.5,42.8 -71.5,44 -69.5,44.4 -67,44.8 -66,44 -70,42.8
Maine|1796|-71.5,43.5 -71.5,45.6 -68.6,45.4 -66.5,45.2 -66,44
Maine|1820|
New York|1664|-74.3,40.4 -74.1,41.3 -71.5,41.4 -71.5,40.4
New York|1700|-74.8,41 -74.4,43 -73,43.6 -73,41
New York|1768|-75.3,41.8 -75.3,43.2 -74.2,43.3 -74,41.5
New York|1788|
New Jersey|1710|-75.8,38.8 -75.2,40.1 -74,41 -73.5,40
New Jersey|1758|
Delaware|1700|
Maryland|1665|-77.3,37.8 -77.3,39 -76,39.8 -75,39.8 -75,37.8
Maryland|1744|
Pennsylvania|1701|-76.2,39.6 -76.2,40.2 -74.8,40.4 -74.8,39.6
Pennsylvania|1737|-76.6,39.6 -76.6,40.6 -75,41.2 -74.6,41 -74.6,39.6
Pennsylvania|1758|-78.4,39.6 -77.6,40.6 -76,41.2 -74.6,41.5 -74.6,39.6
Pennsylvania|1768|
Virginia|1646|-77.4,36.5 -77.5,38.4 -75,38.4 -75,36.5
Virginia|1722|-79.6,36.4 -78.4,38.4 -77.4,39.4 -76.6,39.4 -76.6,36.4
Virginia|1744|-80.6,37 -79.8,38 -78.2,39.6 -77,39.6 -77,36.4
Virginia|1770|
West Virginia|1744|-78.9,38.6 -79.4,39.3 -78,39.8 -77.6,39.2
West Virginia|1768|
Kentucky|1775|-86.4,36.4 -86.4,38.4 -82,39 -81.8,36.4
Kentucky|1818|-90,36.4 -90,37.5 -88.1,37.2 -88,36.4
Kentucky|1784|
Tennessee|1775|
North Carolina|1663|-76.7,35.8 -76.7,36.6 -75.4,36.6 -75.4,35.8
North Carolina|1715|-78.6,33.6 -78,36.6 -75.2,36.6 -75.2,33.6
North Carolina|1755|-81,34.5 -80.6,36.6 -77.5,36.6 -77.5,34
North Carolina|1777|
South Carolina|1716|-81.6,32 -80.2,33.8 -78,34.4 -78,32
South Carolina|1755|-82.4,33.2 -81.6,35.3 -79,35 -79,32.5
South Carolina|1777|
Georgia|1739|-81.7,30.3 -81.6,32.6 -80.5,32.4 -80.5,30.3
Georgia|1763|-83,30.2 -82.3,33.4 -80.5,33 -80.5,30.2
Georgia|1773|
Florida|1823|
Alabama|1765|
Mississippi|1765|
Louisiana|1731|-92.2,28.5 -91.9,31.6 -89,31.6 -88.5,28.5
Louisiana|1803|
Ohio|1805|
Michigan|1836|
Texas|1840|-98.4,28 -97.6,31 -97.2,34.5 -93,34.5 -93,28
Texas|1859|
Wisconsin|1842|
Minnesota|1863|
North Dakota|1876|
South Dakota|1876|
California|1800|-118.8,33.6 -117,32.4 -116.8,33.6 -118,34.4
California|1852|
Oklahoma|1907|
Newfoundland and Labrador|1829|-60,46 -59.5,50 -56.6,51.8 -52,51.8 -52,46
Newfoundland and Labrador|2005+|
Nova Scotia|1783+|
New Brunswick|1784+|
Prince Edward Island|1767+|
Québec|1701|-74.8,44.9 -74.6,45.8 -72.8,46.7 -71,47.2 -69.6,48.2 -68.6,48.6 -69.2,47.6 -70.6,46.4 -71.2,45
Québec|1784+|-75,44.8 -71.2,46 -69,47.8 -67,48 -63.6,48 -63.6,49.6 -67,49.4 -69.5,48.3 -70,46 -71,44.8
Québec|1850+|-80,45 -80,48 -75,48.2 -71,49.2 -67,50 -60,51 -56,51.5 -57,49 -66,48 -72,45
Québec|1977+|
Ontario|1784|-77.6,43.6 -77.2,45 -74,45.7 -74,44.6
Ontario|1784+|-79.2,45.4 -79,46.4 -77,46.4 -74.4,45.9 -74.2,45.2 -77.2,45
Ontario|1818|
Manitoba|1909|
Saskatchewan|1906|
Alberta|1899|
British Columbia|1871+|
Yukon|1995+|
Northwest Territories|1921+|
Nunavut|1993+|
Alaska|1971|
'''
# Years that differ from the last date in the list of cessions. The Comanche held their plains until the Red River War.
fixed={'478':1875,'50':1804,'444':1863}
# Parts of Canadian treaties that joined later or were signed piece by piece.
treaties={
'Treaty 5 (1875)':[(1875,'-106,48 -106,53.3 -96,53.6 -90,53 -90,48'),(1909,None)],
'Treaty 9 (1905-1906)':[(1906,'-96,46 -96,50.6 -90,51.6 -82,52.2 -78,51.6 -78,46'),(1930,None)],
'Southern Ontario Treaties (1764-1862)':[(1790,'-83.8,41 -83.8,42.6 -81.4,42.9 -80.4,42.4 -80.4,41'),(1784,'-80.4,42.4 -80.6,43.6 -79.6,43.5 -78.4,43.6 -78.4,42.4'),(1784,'-77.7,43.6 -77.2,45 -74,45.8 -74,43.6'),(1827,'-83,42.6 -82,43.9 -80.6,43.8 -80.4,42.6'),(1836,'-82.4,43.6 -82,45.6 -80.7,45.4 -80.4,43.8'),(1862,'-84,45.4 -83.4,46.2 -81.4,46.1 -81.4,45.3'),(1818,None)],
}

def polygon(text):
    return Polygon([tuple(map(float,p.split(','))) for p in text.split()]).buffer(0)
def rounded(text,times=3):
    """An outline drawn by hand with its corners cut, so that no culture area shows straight borders."""
    p=[tuple(map(float,q.split(','))) for q in text.split()]
    for _ in range(times):
        p=[q for a,b in zip(p,p[1:]+p[:1]) for q in ((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]
    return Polygon(p).buffer(0)
def records(file,fine=.004):
    for r in shapefile.Reader(str(file)).iterShapeRecords():
        if r.shape.points:yield r.record.as_dict(),shapely.make_valid(shapely.make_valid(shape(r.shape.__geo_interface__)).simplify(fine)).buffer(0)
def near(big,small):
    """The part of a large area around a small one, which makes the steps after it much faster."""
    return shapely.clip_by_rect(big,*small.buffer(.05).bounds) if not small.is_empty else small
def solid(g,wide):
    """Drops slivers narrower than wide."""
    return g.buffer(-wide/2,quad_segs=2).buffer(wide/2,quad_segs=2)

def grounds(source):
    """States and provinces, and northern Mexico as far as the culture areas reach."""
    lakes=unary_union([g for r,g in records(source/'ne/ne_10m_lakes.shp') if g.area>.12 and g.intersects(box(-170,24,-52,75))])
    found,mexico={},[]
    for r,g in records(source/'ne/a1/ne_10m_admin_1_states_provinces.shp'):
        if r['adm0_a3']=='MEX':mexico.append(g)
        if r['adm0_a3'] not in('USA','CAN') or r['name']=='Hawaii':continue
        g=unary_union([affinity.translate(p,-360) if p.bounds[0]>0 else p for p in parts(g)])
        name={'District of Columbia':'Maryland'}.get(r['name'],r['name'])
        found[name]=found.get(name,Polygon()).union(g)
    for name,g in found.items():found[name]=g.difference(lakes)
    return found,unary_union(mexico).intersection(box(-118,27,-96,33))

def cells(source,states):
    """The land in pieces [year lost, claim still open, area], without overlaps. A piece keeps its latest year."""
    rows={}
    for r in csv.DictReader(open(source/'royce/royce-areas.csv')):rows.setdefault(r['royce_area'],[]).append(r)
    ceded=[]
    pieces=[]
    for r,g in records(source/'fs/S_USA.TRIBALCEDEDLANDS.shp'):
        key=r['CESSNUM']
        if key not in rows:continue
        year=fixed.get(key) or max(int(x['date'][:4]) for x in rows[key])
        pieces.append((year,0,g))
        ceded.append((rows[key][-1]['tribes_as_named_by_royce'],year,g))
    for r,g in records(source/'treaty/Traite_historique_Historic_Treaty_SHP.shp'):
        name=r['ENAME']
        if name.startswith('Peace'):continue
        spans=treaties.get(name) or [(int(re.findall(r'\d{4}',name)[-1]),None)]
        for year,part in spans:
            some=g.intersection(polygon(part)) if part else g
            g=g.difference(some)
            # The treaties with Britain for the south of Ontario lie below the Williams Treaties of 1923.
            pieces.append((year,0,some))
        ceded.append((name.split(' (')[0],spans[0][0] if len(spans)<3 else 0,unary_union([p for _,_,p in pieces[-len(spans):]])))
    rest=unary_union(list(states.values()))
    done=[]
    pieces.sort(key=lambda p:-p[0])
    areas=[g for _,_,g in pieces]
    tree=shapely.STRtree(areas)
    for i,(year,still,g) in enumerate(pieces):
        later=[areas[j] for j in tree.query(g,predicate='intersects') if j<i]
        mine=g.difference(unary_union(later)) if later else g
        done.append([year,still,mine.intersection(near(rest,mine))])
    rest=rest.difference(unary_union(areas))
    modern=unary_union([g for r,g in records(source/'modern/x/Traite_moderne_Modern_Treaty_SHP.shp')]).simplify(.01)
    # Slivers between the cessions join their neighbours later. What is left wide belongs to the estimates.
    tell('cessions')
    wide=unary_union([solid(p,.12) for p in parts(rest,1e-5)])
    tell('rest')
    slivers=rest.difference(wide)
    open_={}
    for row in losses.strip().splitlines():
        state,year,part=row.split('|')
        if state not in states:sys.exit('No state '+state)
        if state not in open_:open_[state]=near(wide,states[state]).intersection(states[state].buffer(1e-4,quad_segs=1))
        mine=open_[state].intersection(rounded(part,1)) if part else open_[state]
        open_[state]=open_[state].difference(mine)
        if not mine.is_empty:done.append([int(year.strip('+')),int('+' in year),mine])
    if missing:=[state for state,g in open_.items() if g.area>.3]+[state for state,g in states.items() if state not in open_ and near(wide,g).intersection(g).area>.3]:sys.exit(f'No year for parts of {missing}')
    # Lands of modern treaties stay on the map after the older treaties.
    more=[]
    for cell in done:
        if not cell[1] and cell[0]>1890 and cell[2].intersects(modern):
            more.append([cell[0],1,cell[2].intersection(modern)])
            cell[2]=cell[2].difference(modern)
    return [c for c in done+more if not c[2].is_empty],slivers,ceded

def lands(source):
    states,mexico=grounds(source)
    tell('states')
    pieces,slivers,ceded=cells(source,states)
    tell('cells')
    zones,taken={},Polygon()
    for name in AREAS[:-1]:
        zones[name]=rounded(outlines[name]).difference(taken)
        taken=taken.union(zones[name])
    zones['subarctic']=box(-189,40,-50,84).difference(taken)
    found={}
    def add(area,year,still,g):
        for p in parts(g,1e-4):found.setdefault((area,year,still),[]).append(p)
    for year,still,g in pieces:
        for p in parts(g,1e-5):
            shares={name:p.intersection(z).area/p.area for name,z in zones.items() if p.intersects(z)}
            best=max(shares,key=shares.get)
            # A cession belongs to one culture area unless it reaches far into another.
            if shares[best]>.72 or p.area<1.5:add(best,year,still,p);continue
            for name,share in shares.items():
                if share*p.area>.02:add(name,year,still,p.intersection(zones[name]))
    # Missions and mines reached the north of Mexico in the 17th century. This part fades out in the south.
    for name in('southwest','california'):add(name,1697 if name=='california' else 1690,0,mexico.intersection(zones[name]))
    keys=list(found)
    whole=[unary_union(found[k]) for k in keys]
    tree=shapely.STRtree(whole)
    gifts={}
    for p in parts(slivers,1e-6):
        near=tree.query(p.buffer(.02),predicate='intersects')
        if len(near):gifts.setdefault(max(near,key=lambda i:whole[i].intersection(p.buffer(.02)).area),[]).append(p)
    for i,more in gifts.items():whole[i]=unary_union([whole[i].buffer(1e-4,quad_segs=1)]+[m.buffer(1e-4,quad_segs=1) for m in more])
    tell('joined')
    # One grid and one simplification for all keep neighbours without gaps.
    whole=[shapely.set_precision(g,.002) for g in whole]
    clean,used=[],Polygon()
    single=[(k,p) for k,g in zip(keys,whole) for p in parts(g,4e-4)]
    order=sorted(range(len(single)),key=lambda i:-single[i][1].area)
    shapes=[p for _,p in single]
    tree=shapely.STRtree(shapes)
    rank={i:n for n,i in enumerate(order)}
    result=[]
    for i in range(len(shapes)):
        over=[shapes[j] for j in tree.query(shapes[i],predicate='intersects') if rank[j]>rank[i]]
        for p in parts(shapely.set_precision(shapes[i].difference(unary_union(over)) if over else shapes[i],.002),4e-4):result.append((single[i][0],p))
    tell('clean')
    slim=shapely.coverage_simplify([p for _,p in result],.03)
    final={}
    for (key,_),p in zip(result,slim):
        for q in parts(p,6e-4):final.setdefault(key,[]).append(q)
    return final,ceded

def rings(polygons):
    return [pack(r.coords) for p in polygons for r in [p.exterior,*p.interiors] if len(r.coords)>3]

def today(source):
    large,small=[],[]
    def add(name,g,first):
        spot=g.representative_point()
        if g.area<.012:small.append([name,round(spot.x,3),round(spot.y,3)]);return
        slim=[p for p in parts(g.simplify(.006),4e-4)]
        large.append([name,first,round(spot.x,2),round(spot.y,2),rings(slim)])
    for r,g in records(source/'census/cb_2023_us_aiannh_500k.shp'):
        # Reservations and trust land, and villages of Alaska. Statistical areas of Oklahoma are not reservations.
        again=r['LSAD']=='88' and r['NAME'] in AGAIN
        if g.centroid.y<24 or r['LSAD'] not in KEEP and not again:continue
        if g.bounds[0]>0:g=affinity.translate(g,-360)
        add(r['NAME'],g,2020 if again else FIRST)
    seen={}
    for r,g in records(source/'alta/AL_TA_CA_2_191_eng.shp'):seen.setdefault(re.sub(r'\s+(INDIAN RESERVE|NO\.?|I\.R\.).*$','',r['NAME1'],flags=re.I).title(),[]).append(g)
    for name,all_ in seen.items():
        joined=unary_union(all_)
        for p in parts(joined):
            if p.area>.012:
                spot=p.representative_point()
                large.append([name,FIRST,round(spot.x,2),round(spot.y,2),rings([p.simplify(.006)])])
        rest=[p for p in parts(joined) if p.area<=.012]
        if rest:
            spot=max(rest,key=lambda p:p.area).representative_point()
            small.append([name,round(spot.x,3),round(spot.y,3)])
    return large,small
# The other codes are statistical areas and the Hawaiian home lands.
# Most reservations and reserves existed by then, though many with other borders than today.
FIRST=1870
KEEP=set('79 81 82 83 84 85 86 87 89 91 93 94 95 96 97 98 99 9C 9D 00'.split())
# The Supreme Court found in 2020 that the reservation of the Muscogee still exists. Courts of Oklahoma followed for these others.
AGAIN={'Cherokee','Creek','Choctaw','Chickasaw','Seminole'}

def sections():
    found,now={},None
    for row in (root/'data/natives.txt').read_text().splitlines():
        if not row or row.startswith('#'):continue
        if row.startswith('['):now=found.setdefault(row.strip('[]'),[]);continue
        now.append(row.split('|'))
    return found
def point(text):
    x,y=map(float,text.split(','))
    return x,y
def course(text):
    return pack([point(p) for p in text.split()])
def spread(text):
    """An outline drawn by hand, its corners cut."""
    return pack(rounded(text,2).exterior.coords)

def main():
    started=time.time()
    global tell
    tell=lambda what:print(f'{time.time()-started:4.0f} s {what}',flush=True)
    source=Path(sys.argv[1])
    out.mkdir(exist_ok=True)
    text=sections()
    def people(rows):
        for rank,name,own,at,first,last in rows:
            en,de=(name.split('~')+[name])[:2]
            yield [int(rank),en,de,own if own!=en else '',*point(at),int(first),int(last)]
    texts={
        'peoples':[*people(text['peoples']),*people(text['nations'])],
        'realms':[[en,de,int(a),int(b),*point(at),int(tint),int(phase=='p'),spread(line)] for en,de,a,b,at,tint,line,phase in text['realms']],
        'trade':[[en,de,int(a),int(b),course(line)] for en,de,a,b,line in text['trade']],
        'places':[[int(rank),*point(at),en,de or en,kind,*map(int,years.split())] for rank,en,de,at,kind,years in text['places']]}
    if '--texts' in sys.argv:
        data=json.load(open(out/'map.json'))
    else:
        final,ceded=lands(source)
        data={'areas':AREAS,'lands':[[AREAS.index(area),year,still,rings(g)] for (area,year,still),g in sorted(final.items(),key=lambda i:(AREAS.index(i[0][0]),i[0][1]))]}
        large,small=today(source)
        marks=[]
        for nations,year,g in ceded:
            big=max(parts(g),key=lambda p:p.area)
            if big.area<.05 or not year:continue
            spot=shapely.maximum_inscribed_circle(big,.05).coords[0]
            names='; '.join(nations.split('; ')[:2])+(' …' if nations.count(';')>1 else '')
            marks.append([names,year,round(spot[0],2),round(spot[1],2),round(big.area**.5,1)])
        write('today',{'lands':large,'small':small,'ceded':marks})
    if '--texts' not in sys.argv:data['lands']=settle(data['lands'],Natural(sys.argv[2]))
    write('map',{**data,**texts})
    close(data['lands'])
def polygons(lands):
    """[number of the row in lands, polygon] for each part. Holes were stored as rings of their own."""
    pieces=[]
    for n,(_,_,_,rows) in enumerate(lands):
        area=Polygon()
        for r in sorted((shapely.make_valid(Polygon(np.cumsum(np.array(r).reshape(-1,2),axis=0)/1000)) for r in rows if len(r)>7),key=lambda r:-r.area):area=area.symmetric_difference(r)
        pieces+=[(n,p) for p in parts(area)]
    return pieces
# Here no source gives the limits of treaties, only the estimates in losses.
QUEBEC=box(-74.5,44.5,-50,56)
def settle(lands,natural):
    """The estimates of land lost before the first cessions of 1784 meet along catchments, not in straight cuts."""
    early=[(n,p) for n,p in polygons(lands) if lands[n][1]<1784 or QUEBEC.contains(p.representative_point())]
    areas=[p for _,p in early]
    whole=shapely.union_all(areas,grid_size=1e-5)
    cell,piece=shapely.STRtree(areas).query(natural.cells,predicate='intersects')
    share=shapely.area(shapely.intersection(natural.cells[cell],np.array(areas)[piece]))
    best={}
    for c,n,a in zip(cell,piece,share):
        if a>best.get(c,(0,0))[0]:best[c]=(a,early[n][0])
    won={}
    for c,(_,n) in best.items():won.setdefault(n,[]).append(c)
    for n in {n for n,_ in early}:
        area=shapely.union_all(natural.cells[won.get(n,[])],grid_size=1e-6).intersection(whole)
        lands[n][3]=[r for p in parts(area,6e-4) for r in rings([p.simplify(.004)])]
    return [l for l in lands if l[3]]
def close(lands):
    """The same lands reaching out to sea, for close views on the coast of src/shore.js."""
    pieces=polygons(lands)
    grown=offshore([p for _,p in pieces])
    write('detail',{'lands':[[*lands[n][:3],[pack(r.coords,10000) for i,g in zip((i for i,_ in pieces),grown) if i==n for p in parts(shapely.simplify(g,.002),1e-4) for r in (p.exterior,*p.interiors)]] for n in range(len(lands))]})
def write(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/f'{name}.json').write_text(text)
    import gzip
    print(name,len(text)//1000,'KB,',len(gzip.compress(text.encode()))//1000,'KB gzipped')
if __name__=='__main__':main()
