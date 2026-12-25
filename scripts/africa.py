#!/usr/bin/env python3
"""Build the vector map of the African kingdoms in public/africa. Needs Shapely 2.1.

Usage: python3 scripts/africa.py SOURCES
SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson   Natural Earth (public domain)
  ne_10m_rivers_lake_centerlines.geojson

Each realm has the years in which the map shows it. Realms that the source lacks were drawn by hand
as approximate heartlands. All borders are moved onto the rivers and ridges next to these outlines. Points count from the one before, in 1/1000 of a degree.
detail.json has the rings of the realms for close views. They reach out to sea, where the coast of src/shore.js cuts them.
"""
import json,sys
from pathlib import Path
import shapely
from shapely.geometry import LineString,Polygon,box,shape
from shapely.ops import unary_union
from course import course

source,out=Path(sys.argv[1]),Path(__file__).resolve().parents[1]/'public/africa'
out.mkdir(exist_ok=True)

# English | German | first year | last year | label position | tint | outline: name and year in Cliopatria, or the
# places of a hand-drawn heartland | p for a phase shown only when few centuries are visible.
realms='''
Kush|Kusch|-800|350|32.6,17.6|0|Kingdom of Kush@-640|
Kush and Egypt|Kusch und Ägypten|-744|-656|31.2,24|0|Kingdom of Kush@-690|p
Garamantes|Garamanten|-300|650|13.6,25.7|2|10,26.9 11.5,27.9 14,27.8 15.9,26.6 15.6,25.2 13.6,24.4 11,24.6 9.8,25.6|
Aksum|Aksum|50|900|38.6,13.5|1|Kingdom of Axum@400|
Nobadia|Nobatien|400|650|31.6,21.4|4|Nobatia@500|
Makuria|Makurien|550|650|31.4,18.8|4|29.8,19.4 30.4,20.3 31.6,19.6 32.8,20 33.9,19.4 34.2,18 33,17.8 31.8,17.4 30.4,17.4|
Makuria|Makurien|650|1365|32,19.6|4|29.8,19.4 30.3,21.4 31.8,23 32.4,24.1 33.4,23.8 33.4,21.6 34,19.6 34.2,18 33,17.8 31.8,17.4 30.4,17.4|
Alwa|Alwa|550|1500|33.2,14.7|3|31.2,16.2 32.6,17.3 34.2,17.8 35,16.4 34.9,14.4 34.6,13 33.2,12.8 32.2,14|
Ghana|Ghana|500|1200|-7.6,15|2|Ghana Empire@1000|
Takrur|Takrur|1030|1235|-13.8,16|3|Takrur@1100|
Kanem|Kanem|900|1390|16.2,14.8|5|13.4,13.9 13.6,15.6 15.2,16.8 17.8,16.6 18.9,14.8 17.4,13.2 15.3,13.2|
Mali|Mali|1235|1464|-7.5,12.6|0|Mali Empire@1300|
Songhai|Songhai|1464|1591|-1.2,15.3|1|-11,14.6 -9.4,16.6 -5.4,17.2 -2.6,18.2 1.2,18.6 4.2,17 4.4,13.6 3.6,11.8 2,12.4 .2,14 -2.4,13.8 -4.6,12.4 -7.6,12.8|
Mali|Mali|1464|1600|-9.5,12|0|Mali Empire@1500|p
Bornu|Bornu|1390|1893|12.3,12.4|5|Bornu Empire@1520|
Zagwe kingdom|Reich der Zagwe|1137|1270|38.9,12.7|1|37.6,12.6 38,14 38.8,14.9 39.6,14.7 39.7,13 39.8,11.4 39,10.9 38,11.4|
Ethiopia|Äthiopien|1270|1530|38,10.6|1|Ethiopian Empire@1450|
Ethiopia|Äthiopien|1543|1768|38,10.6|1|Ethiopian Empire@1650|p
Ifat|Ifat|1285|1415|41.6,10.2|2|Ifat Sultanate@1350|
Adal|Adal|1415|1577|43.6,10|2|Adal Sultanate@1450|
Conquests of Adal|Eroberungen Adals|1531|1543|40,8.6|2|Adal Sultanate@1536|p
Funj Sultanate|Funj-Sultanat|1504|1821|33.6,13.4|4|Funj Sultanate@1550|
Ife|Ife|1000|1420|4.5,7.6|3|3.7,8.3 4.8,8.4 5.4,7.8 5.1,7 4.2,6.8 3.6,7.4|
Benin|Benin|1200|1897|5.8,6.6|0|4.4,6.4 4.9,7.2 5.9,7.5 6.5,6.9 6.4,5.9 5.6,5.4 5,5.7|
Asante|Asante|1701|1900|-1.6,7|4|-3,7.4 -2.2,8.3 -.6,8.3 .2,7.4 -.3,6.3 -1.4,5.7 -2.7,5.9|
Kongo|Kongo|1390|1710|14.7,-5.9|1|Kingdom of Kongo@1500|
Mapungubwe|Mapungubwe|1050|1300|29.3,-22.4|3|27.7,-21.9 28.6,-21.3 30,-21.4 31.1,-22 30.9,-22.9 29.7,-23.3 28.2,-23|
Great Zimbabwe|Groß-Simbabwe|1100|1450|30.8,-19.8|2|28.9,-19.2 30.2,-18.4 31.9,-18.4 32.8,-19.4 32.7,-20.9 31.8,-21.7 30.2,-21.6 29,-20.7|
Mutapa|Mutapa|1450|1693|31.4,-17|5|29.4,-16.2 30.8,-15.8 32.6,-16.2 33.6,-17 33,-18 31.4,-18.2 29.8,-17.8|
Torwa and Rozvi|Torwa und Rozvi|1450|1836|28.8,-19.6|0|27.1,-19.7 28,-18.7 29.6,-18.7 30.6,-19.6 30.4,-20.8 29.1,-21.3 27.6,-20.9|
'''

# Rank | English | German if different | longitude,latitude | kind | years shown.
# Kinds: c capital, t trading town, h harbour, r temple, church or mosque, n royal cemetery,
# x other ruins, s salt, g gold.
places='''
0|Napata||31.817,18.533|c|-800 350
0|Meroë||33.751,16.935|c|-800 350
1|Jebel Barkal|Dschebel Barkal|31.828,18.537|r|-800 350
2|El-Kurru||31.771,18.409|n|-860 -270
1|Nuri||31.917,18.567|n|-690 -300
2|Sanam||31.819,18.483|r|-750 0
2|Kawa||30.526,19.102|r|-750 350
1|Pnubs (Dukki Gel)||30.412,19.609|r|-800 350
1|Naqa||33.275,16.269|r|-300 350
1|Musawwarat es-Sufra||33.324,16.416|r|-300 350
2|Wad ban Naqa||33.112,16.511|c|-100 300
2|Qasr Ibrim||31.992,22.65|x|-750 1500
1|Faras||31.467,22.2|r|300 1300
0|Old Dongola|Alt-Dongola|30.744,18.223|c|500 1365
1|Soba||32.681,15.524|c|550 1500
1|Sennar||33.62,13.55|c|1504 1821
0|Aksum||38.717,14.128|c|1 1900
1|Yeha||39.017,14.283|r|-800 100
0|Adulis||39.661,15.264|h|1 700
2|Qohaito||39.424,14.866|t|1 700
2|Matara||39.425,14.675|t|-400 700
2|Debre Damo||39.29,14.374|r|500 1900
0|Lalibela||39.046,12.036|r|1137 1900
1|Gondar||37.467,12.6|c|1636 1900
2|Debre Libanos||38.847,9.712|r|1284 1900
1|Harar||42.128,9.311|c|1200 1900
1|Zeila||43.474,11.354|h|800 1900
2|Berbera||45.013,10.44|h|1000 1900
2|Massawa||39.46,15.61|h|800 1900
0|Koumbi Saleh||-7.971,15.756|c|500 1250
1|Aoudaghost||-10.41,17.424|t|650 1450
1|Oualata||-7.024,17.298|t|1100 1900
2|Tichitt||-9.494,18.44|t|1150 1900
1|Ouadane||-11.62,20.932|t|1100 1900
2|Chinguetti||-12.362,20.457|t|1100 1900
0|Sijilmasa|Sidschilmasa|-4.28,31.28|t|757 1700
0|Timbuktu|Timbuktu|-3.007,16.773|t|1100 1900
0|Gao||-0.045,16.272|c|800 1900
1|Djenné||-4.555,13.906|t|1200 1900
1|Djenné-Djenno||-4.54,13.89|t|-250 1400
1|Niani (site debated)|Niani (Lage umstritten)|-8.38,11.38|c|1235 1600
2|Kukiya||0.77,15.35|c|800 1300
2|Tadmekka||1.11,18.77|t|800 1400
1|Taghaza||-5.01,23.6|s|1000 1600
2|Taoudenni||-3.954,22.632|s|1585 1900
2|Bilma||12.918,18.693|s|900 1900
1|Agadez||7.991,16.973|t|1300 1900
0|Garama||13.067,26.533|c|-400 1500
2|Zuwila||15.117,26.16|t|700 1500
1|Ghadames||9.5,30.133|t|-20 1900
2|Ghat||10.175,24.961|t|-100 1900
1|Njimi (site unknown)|Njimi (Lage unbekannt)|15.3,14.1|c|1070 1390
1|Ngazargamu||12.228,13.047|c|1470 1810
1|Kano||8.517,12|t|1000 1900
1|Katsina||7.601,12.989|t|1100 1900
0|Ife||4.56,7.482|c|900 1900
0|Benin City|Benin-Stadt|5.614,6.318|c|1200 1900
1|Igbo-Ukwu||7.017,6.017|n|850 1100
2|Owo||5.586,7.196|c|1400 1600
1|Old Oyo|Alt-Oyo|4.308,8.975|c|1300 1837
0|Kumasi||-1.625,6.7|c|1690 1900
1|Elmina||-1.35,5.083|h|1482 1900
2|Begho||-2.483,7.85|t|1200 1750
2|Loropéni||-3.56,10.25|x|1000 1850
2|Sukur||13.572,10.741|x|1500 1900
0|Mbanza Kongo||14.25,-6.267|c|1390 1900
2|Loango||11.811,-4.656|c|1500 1850
0|Great Zimbabwe|Groß-Simbabwe|30.933,-20.27|c|1100 1450
0|Mapungubwe||29.388,-22.212|c|1050 1300
1|Khami||28.423,-20.143|c|1450 1684
2|Danangombe||29.32,-19.95|c|1650 1836
2|Naletale||29.531,-19.881|x|1600 1836
2|Thulamela||31.198,-22.433|c|1250 1700
2|Zvongombe||31.212,-16.707|c|1430 1650
2|Manyikeni||34.845,-22.186|x|1150 1700
2|Domboshaba||30.068,-21.264|x|1250 1700
1|Ingombe Ilede||28.733,-16.55|t|1400 1600
0|Sofala||34.717,-20.15|h|900 1900
0|Kilwa Kisiwani||39.517,-8.982|h|800 1850
2|Songo Mnara||39.552,-9.039|x|1375 1550
0|Mombasa||39.667,-4.05|h|1000 1900
1|Malindi||40.117,-3.219|h|1000 1900
2|Gedi||40.017,-3.31|x|1050 1650
1|Lamu||40.9,-2.269|h|1350 1900
2|Shanga||41.071,-2.132|x|750 1425
2|Pate||40.999,-2.133|h|1300 1900
0|Mogadishu|Mogadischu|45.342,2.039|h|900 1900
2|Merca||44.77,1.716|h|1000 1900
2|Barawa||44.03,1.113|h|1000 1900
2|Unguja Ukuu||39.358,-6.299|h|500 1000
1|Zanzibar|Sansibar|39.19,-6.163|h|1100 1900
2|Angoche||39.911,-16.231|h|1450 1900
1|Island of Mozambique|Insel Mosambik|40.733,-15.037|h|900 1900
2|Thimlich Ohinga||34.326,-0.891|x|1500 1900
2|Ntusi||31.217,0.05|x|1000 1400
1|Bambuk goldfields|Goldfelder von Bambuk|-11.6,13.3|g|500 1600
1|Bure goldfields|Goldfelder von Bure|-9.6,11.9|g|1050 1600
1|Akan goldfields|Goldfelder der Akan|-2,6.3|g|1350 1900
'''

# English | German | years | stops. Lines join documented stops, the course between them is approximate.
trade='''
Nile Valley road|Weg durch das Niltal|-800 1500|32.9,24.09 31.992,22.65 31.33,21.9 30.35,20.4 30.41,19.6 30.744,18.223 31.82,18.53
Bayuda road|Bajuda-Straße|-700 350|31.82,18.53 32.6,17.6 33.751,16.935
Adulis–Aksum road|Straße von Adulis nach Aksum|50 700|39.661,15.264 39.424,14.866 39.425,14.675 39.017,14.283 38.717,14.128
Taghaza road|Taghaza-Straße|750 1600|-4.28,31.28 -4.6,27.7 -5.01,23.6 -7.024,17.298 -7.971,15.756
Western road|Weststraße|700 1450|-4.28,31.28 -8,28.4 -11.62,20.932 -10.41,17.424 -7.971,15.756
Timbuktu road|Timbuktu-Straße|1300 1900|-5.01,23.6 -3.95,20.2 -3.007,16.773
Tuat road|Tuat-Straße|1100 1900|-0.29,27.87 0.2,23 1.11,18.77 -0.045,16.272
Bilma road|Bilma-Straße|900 1900|13.18,32.89 13.934,25.914 13.6,22.2 12.918,18.693 13.6,14.4
Gold road to the coast|Goldstraße zur Küste|1100 1600|30.933,-20.27 32.6,-20.4 34.717,-20.15
Zambezi road|Sambesi-Straße|1450 1700|28.733,-16.55 30.6,-15.7 32.7,-15.7 33.59,-16.16 36,-17.8 36.9,-17.88
Swahili coastal voyage|Küstenfahrt der Swahili|900 1600|45.342,2.039 41.1,-2.3 39.72,-4.08 39.15,-6.2 39.6,-8.95 40.8,-12 40.85,-15 38.5,-17.6 34.85,-20.2
'''

# Names of landscapes and peoples: English | German | position | years.
regions='''
Sahara|Sahara|5,23|-800 1900
Swahili Coast|Swahiliküste|41.6,-5.6|800 1900
Fezzan|Fessan|14.6,24.9|-800 1900
Nubia|Nubien|30.2,21.2|-800 1500
Akan states|Akan-Staaten|-2.4,6.9|1400 1700
Hausa cities|Hausa-Städte|8,12.4|1000 1804
'''

land=unary_union([shape(f['geometry']).buffer(0).intersection(box(-19,-36,56,33)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
inland=shapely.simplify(land,.005).buffer(-.02)
wanted={(n,int(y)) for line in realms.strip().splitlines() if '@' in line for n,y in [line.split('|')[6].split('@')]}
found={}
for f in json.load(open(source/'cliopatria.geojson'))['features']:
    about=f['properties']
    for name,year in wanted:
        if about['Name']==name and about['FromYear']<=year<=about['ToYear']:found[name,year]=shape(f['geometry']).buffer(0)
assert not wanted-set(found),wanted-set(found)

def curve(points,steps=8):
    """A closed smooth line through hand-set points (Catmull-Rom)."""
    n,done=len(points),[]
    for i in range(n):
        a,b,c,d=(points[(i+k)%n] for k in (-1,0,1,2))
        for s in range(steps):
            t=s/steps
            done.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in (0,1)))
    return Polygon(done).buffer(0)
def pairs(text):return [tuple(map(float,p.split(','))) for p in text.split()]
def delta(points):
    last,done=(0,0),[]
    for x,y in points:
        point=(round(x*1000),round(y*1000))
        if done and point==last:continue
        done+=[point[0]-last[0],point[1]-last[1]]
        last=point
    return done
def rings(area):
    done=[]
    for part in getattr(area,'geoms',[area]):
        if part.geom_type!='Polygon' or part.area<.01:continue
        done+=[delta(r.coords) for r in (part.exterior,*part.interiors) if Polygon(r).area>.01]
    return done

data=dict(realms=[],places=[],trade=[],regions=[])
for line in realms.strip().splitlines():
    en,de,first,last,at,tint,outline,phase=line.split('|')
    if '@' in outline:
        name,year=outline.split('@')
        area=found[name,int(year)]
        # Rough coasts of the source reach to the real shore.
        area=unary_union([area,area.buffer(.35).difference(area).intersection(land.boundary.buffer(.35))])
    else:area=curve(pairs(outline))
    area=course(source,{en:area})[en]
    # The strip along the coast between this area and the open sea.
    strip=area.buffer(.15).difference(inland)
    area=area.intersection(land)
    seaward=shapely.simplify(area.union(strip.intersection(area.buffer(.15))),.004)
    area=shapely.simplify(area,.015)
    x,y=map(float,at.split(','))
    if not area.buffer(.3).contains(shapely.Point(x,y)):print('label outside',en,first)
    data['realms'].append([en,de,int(first),int(last),x,y,int(tint),int(phase=='p'),rings(area),rings(seaward)])
# Every capital must lie in its realm.
seats='''Kush:Napata,Meroë,Naqa
Aksum:Aksum,Adulis,Yeha
Nobadia:Faras,Qasr Ibrim
Makuria:Old Dongola
Alwa:Soba
Ghana:Koumbi Saleh
Mali:Djenné
Songhai:Gao,Timbuktu,Djenné,Kukiya
Kanem:Njimi (site unknown)
Bornu:Ngazargamu
Zagwe kingdom:Lalibela
Ethiopia:Debre Libanos,Lalibela,Aksum
Ifat:Zeila
Adal:Harar,Zeila
Funj Sultanate:Sennar
Ife:Ife
Benin:Benin City
Asante:Kumasi
Kongo:Mbanza Kongo
Mapungubwe:Mapungubwe
Great Zimbabwe:Great Zimbabwe
Mutapa:Zvongombe
Torwa and Rozvi:Khami,Danangombe
Garamantes:Garama'''
spots={line.split('|')[1]:shapely.Point(*map(float,line.split('|')[3].split(','))) for line in places.strip().splitlines()}
def area_of(r):
    done=Polygon()
    for q in r[8]:
        x=y=0;points=[]
        for i in range(0,len(q),2):x+=q[i];y+=q[i+1];points.append((x/1000,y/1000))
        done=done.symmetric_difference(Polygon(points).buffer(0))
    return done
for line in seats.splitlines():
    realm,towns=line.split(':')
    for r in data['realms']:
        for town in towns.split(',') if r[0]==realm and not r[7] else ():
            gap=area_of(r).distance(spots[town])
            if gap>.05:print('outside',realm,r[2],town,round(gap,2))
# Large realms lie below small ones.
def size(realm):return sum(Polygon([(sum(r[0:2*i+1:2]),sum(r[1:2*i+2:2])) for i in range(len(r)//2)]).area for r in realm[8] if len(r)>7)
data['realms'].sort(key=size,reverse=True)
for line in places.strip().splitlines():
    rank,en,de,at,kind,years=line.split('|')
    first,last=map(int,years.split());assert first<=last and kind in 'cthrnxsg',line
    x,y=map(float,at.split(','))
    if land.distance(shapely.Point(x,y))>.05:print('in the sea',en)
    data['places'].append([int(rank),x,y,en,de if de!=en else '',kind,first,last])
data['places'].sort(key=lambda p:p[0])
for line in trade.strip().splitlines():
    en,de,years,stops=line.split('|')
    data['trade'].append([en,de,*map(int,years.split()),delta(pairs(stops))])
for line in regions.strip().splitlines():
    en,de,at,years=line.split('|')
    data['regions'].append([en,de,*map(float,at.split(',')),*map(int,years.split())])
detail=[r.pop() for r in data['realms']]
(out/'detail.json').write_text(json.dumps(dict(realms=detail),separators=(',',':'))+'\n')
text=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
(out/'map.json').write_text(text)
print(*(f'{len(v)} {k}' for k,v in data.items()),len(text)//1024,'KB')
