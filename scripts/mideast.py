#!/usr/bin/env python3
"""Build the map of the modern Middle East, 1918 to today. Needs shapely 2.1.

Usage: python3 scripts/mideast.py SOURCES
SOURCES holds the GeoJSON files of Natural Earth (public domain, https://github.com/nvkelso/natural-earth-vector)
  ne_10m_admin_0_countries, ne_10m_admin_0_disputed_areas, ne_10m_admin_1_states_provinces, ne_10m_land, ne_10m_populated_places
and levant.parquet, the country areas between 34.1° and 36.6° E, 29.2° and 34.8° N from Overture Maps (theme divisions,
type division_area, OpenStreetMap, ODbL). They give Israel, the West Bank, Gaza, the Golan Heights, Jordan and Lebanon
finer borders, among them the lines of 1949.

It writes public/mideast in the format of scripts/empires.py. The lands of today are cut into pieces that never
change, and each period joins them to the states of its time. Lines that no source file holds are drawn by hand from
published descriptions: the lines of 1974, 1975 and 1979 in Sinai, the zones in southern Lebanon and the lands held by
armed groups in Iraq and Syria. They are approximate.
"""
import gzip,json,sys
from collections import Counter
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union

root=Path(__file__).resolve().parents[1]
WINDOW=box(19,8,71,47)
# Around Israel, borders come from OpenStreetMap and stay finer than elsewhere.
LEVANT=box(33.9,29,39.4,34.8)
UNIT=10000
out=root/'public/mideast'

# Hand-drawn areas, west to east or clockwise, as longitude and latitude.
HAND={
    # West of the line of September 1975, Egypt's strip on the canal, and the oil fields on the gulf.
    'canal':[(32,31.4),(32.62,31.4),(32.62,31.02),(32.72,30.6),(32.78,30.2),(32.86,29.86),(32.98,29.55),(33.2,29.0),(33.42,28.65),(33.72,28.2),(33.4,28),(32,29.6)],
    # West of the line from El Arish to Ras Muhammad, reached in January 1980.
    'west':[(32,31.6),(33.8,31.6),(33.8,31.12),(33.75,30.4),(33.88,29.6),(34.05,28.7),(34.25,27.72),(33.4,27.4),(32,29)],
    # Israel's security zone of 1985 to 2000.
    'zone':[(35.05,33.05),(35.05,33.16),(35.2,33.17),(35.38,33.24),(35.47,33.33),(35.55,33.5),(35.63,33.56),(35.72,33.5),(35.82,33.4),(35.7,33.2),(35.55,33.05)],
    # South of the Litani, since 2026 largely held by Israel.
    'litani':[(35.05,33.05),(35.05,33.27),(35.2,33.3),(35.35,33.29),(35.46,33.31),(35.56,33.33),(35.64,33.36),(35.75,33.3),(35.65,33.05)],
    # The Islamic State in the summer of 2015.
    'isis':[(37.35,36.66),(38.0,36.62),(38.1,36.35),(38.6,36.38),(39.2,36.32),(39.9,36.2),(40.4,36.1),(40.9,36.05),(41.35,35.95),(41.8,36.3),(42.4,36.4),(42.8,36.65),(43.2,36.6),(43.5,36.25),(43.65,35.85),(43.75,35.4),(43.95,35.15),(43.75,34.95),(43.3,34.9),(43.1,34.5),(43.2,34.0),(43.75,33.65),(43.85,33.35),(43.4,33.25),(42.7,33.75),(42.1,33.6),(41.2,33.2),(40.3,32.6),(39.3,32.9),(38.7,33.6),(37.9,33.9),(37.5,34.3),(37.6,34.75),(37.95,35.15),(38.2,35.5),(37.9,35.9),(37.4,36.05),(37.2,36.35)],
    # The Kurdish-led forces: north of the front of 2015, and all lands east of the Euphrates after 2019.
    'north15':[(38.0,37.2),(38.05,36.62),(38.1,36.35),(38.6,36.38),(39.2,36.32),(39.9,36.2),(40.4,36.1),(40.9,36.05),(41.35,35.95),(42.6,36.5),(42.6,37.6),(40,37.2)],
    'north20':[(37.95,36.75),(37.9,36.45),(38.15,36.15),(38.3,35.95),(38.75,35.85),(39.05,35.85),(39.6,35.85),(40.05,35.6),(40.25,35.3),(40.5,35.0),(40.75,34.7),(41.0,34.42),(41.6,34.6),(42.6,37.6),(40,37.2)],
    # The north-west after 2020: rebels in Idlib and lands held with Turkish troops.
    'idlib':[(35.8,36.9),(37.95,36.9),(37.85,36.55),(37.4,36.35),(37.0,36.4),(36.85,36.15),(36.7,35.9),(36.55,35.6),(36.3,35.62),(36.1,35.85),(35.85,35.95)],
}
SOUTH=['Hadramawt','Al Mahrah','Lahij','`Adan','Abyan','Shabwah',"Al Dali'"]
HOUTHI=['Sa`dah','Hajjah','Amran',"Sana'a",'Amanat Al Asimah','Al Mahwit','Al Hudaydah','Raymah','Dhamar','Ibb',"Al Bayda'",'Al Jawf']
SOVIET='GEO ARM AZE RUS UKR KAZ TKM UZB TJK KGZ MDA KAB'

# Pieces: name, countries, and optionally provinces or hand-drawn areas. A piece keeps what no earlier one took.
PIECES=[
    ('gaza','PSX',['Gaza Strip']),('westbank','PSX',None),('golan','SYR','GOLAN'),
    ('zone','LBN','zone'),('litani','LBN','litani'),('lebanon','LBN',None),
    ('canal','EGY','canal&SINAI'),('west','EGY','west&SINAI'),('sinai','EGY','SINAI'),('egypt','EGY BRT',None),
    ('israel','ISR',None),('jordan','JOR',None),
    ('isissyria','SYR','isis'),('north15','SYR','north15'),('north20','SYR','north20'),('idlib','SYR','idlib'),('syria','SYR',None),
    ('hatay','TUR',['Hatay']),('turkey','TUR',None),
    ('isisiraq','IRQ','isis'),('kurdistan','IRQ',['Dihok','Arbil','As-Sulaymaniyah']),('iraq','IRQ',None),
    ('hejaz','SAU',['Makkah','Al Madinah','Tabuk','Al Bahah']),('asir','SAU',['`Asir','Jizan']),('nejd','SAU',None),
    ('southyemen','YEM',SOUTH),('houthi','YEM',HOUTHI),('northyemen','YEM',None),
    ('northcyprus','CYN',None),('cyprus','CYP CNM ESB WSB',None),
    *[(c.lower(),c,None) for c in 'KWT BHR QAT ARE OMN IRN SDN SDS ERI ETH DJI SOL SOM LBY TCD GRC BGR ROU SRB MKD KOS ALB HUN PAK AFG IND CHN CAF'.split()],
    ('armenia','ARM',None),('azerbaijan','AZE',None),('georgia','GEO',None),('russia','RUS',None),('ukraine','UKR',None),
    ('kazakhstan','KAZ KAB',None),('turkmenistan','TKM',None),('uzbekistan','UZB',None),('tajikistan','TJK',None),('kyrgyzstan','KGZ',None),('moldova','MDA',None),
]
USSR='armenia azerbaijan georgia russia ukraine kazakhstan turkmenistan uzbekistan tajikistan kyrgyzstan moldova'

# States: pieces | English | German | class | first and last year. A later line takes its pieces from an earlier one.
# Classes: 1 independent state, 2 under British rule or protection, 3 French mandate, 4 occupied, annexed or disputed,
# 5 held by an armed group or self-governing, 0 neighbour.
STATES='''turkey|Turkey|Türkei|1|1918-2026
hatay|Syria|Syrien|3|1918-1938
hatay|Turkey|Türkei|1|1939-2026
irn|Iran|Iran|1|1918-2026
egypt sinai west canal|Egypt|Ägypten|1|1918-2026
sdn sds|Anglo-Egyptian Sudan|Anglo-Ägyptischer Sudan|2|1918-1955
sdn sds|Sudan|Sudan|0|1956-2010
sdn|Sudan|Sudan|0|2011-2026
sds|South Sudan|Südsudan|0|2011-2026
israel westbank gaza|Palestine|Palästina|2|1918-1947
israel|Israel|Israel|1|1948-2026
westbank|West Bank (Jordan)|Westjordanland (Jordanien)|4|1948-1966
gaza|Gaza Strip (Egypt)|Gazastreifen (Ägypten)|4|1948-1966
westbank|West Bank|Westjordanland|4|1967-2026
gaza|Gaza Strip|Gazastreifen|4|1967-2026
golan|Golan Heights|Golanhöhen|4|1967-2026
sinai west canal|Sinai (Israel)|Sinai (Israel)|4|1967-1973
sinai west|Sinai (Israel)|Sinai (Israel)|4|1974-1978
sinai|Sinai (Israel)|Sinai (Israel)|4|1979-1981
jordan|Transjordan|Transjordanien|2|1918-1945
jordan|Transjordan|Transjordanien|1|1946-1947
jordan|Jordan|Jordanien|1|1948-2026
lebanon zone litani|Lebanon|Libanon|3|1918-1945
lebanon zone litani|Lebanon|Libanon|1|1946-2026
zone|Israeli zone in Lebanon|Israelische Zone im Libanon|4|1982-1999
zone litani|Israeli zone in Lebanon|Israelische Zone im Libanon|4|2026-2026
syria isissyria north15 north20 idlib|Syria|Syrien|3|1918-1945
syria isissyria north15 north20 idlib|Syria|Syrien|1|1946-2026
golan|Syria|Syrien|3|1918-1945
golan|Syria|Syrien|1|1946-1966
egypt sinai west canal syria isissyria north15 north20 idlib golan|United Arab Republic|Vereinigte Arabische Republik|1|1958-1961
iraq isisiraq kurdistan|Iraq|Irak|2|1918-1931
iraq isisiraq kurdistan|Iraq|Irak|1|1932-2026
kurdistan|Kurdish region|Kurdische Region|5|1991-2026
isisiraq isissyria|Islamic State|Islamischer Staat|5|2014-2017
north15|Kurdish-led forces|Kurdisch geführte Kräfte|5|2014-2017
north15 north20|Kurdish-led forces|Kurdisch geführte Kräfte|5|2018-2025
idlib|Rebels and Turkish troops|Rebellen und türkische Truppen|5|2014-2024
hejaz|Hejaz|Hedschas|1|1918-1925
asir|Asir|Asir|1|1918-1925
nejd|Nejd|Nadschd|1|1918-1925
hejaz nejd asir|Hejaz and Nejd|Hedschas und Nadschd|1|1926-1931
hejaz nejd asir|Saudi Arabia|Saudi-Arabien|1|1932-2026
northyemen houthi|Yemen|Jemen|1|1918-1989
northyemen houthi|North Yemen|Nordjemen|1|1967-1989
southyemen|Aden Protectorate|Protektorat Aden|2|1918-1966
southyemen|South Yemen|Südjemen|1|1967-1989
northyemen houthi southyemen|Yemen|Jemen|1|1990-2026
houthi|Houthis|Huthi|5|2014-2026
omn|Muscat and Oman|Maskat und Oman|2|1918-1970
omn|Oman|Oman|1|1971-2026
are|Trucial States|Vertragsstaaten|2|1918-1970
are|United Arab Emirates|Vereinigte Arabische Emirate|1|1971-2026
qat|Qatar|Katar|2|1918-1970
qat|Qatar|Katar|1|1971-2026
bhr|Bahrain|Bahrain|2|1918-1970
bhr|Bahrain|Bahrain|1|1971-2026
kwt|Kuwait|Kuwait|2|1918-1960
kwt|Kuwait|Kuwait|1|1961-2026
kwt|Kuwait (Iraq)|Kuwait (Irak)|4|1990-1990
cyprus northcyprus|Cyprus|Zypern|2|1918-1959
cyprus northcyprus|Cyprus|Zypern|1|1960-2026
northcyprus|Northern Cyprus|Nordzypern|4|1974-2026
lby|Libya (Italian)|Libyen (italienisch)|0|1918-1942
lby|Libya|Libyen|0|1943-2026
USSR|Soviet Union|Sowjetunion|0|1918-1990
armenia|Armenia|Armenien|0|1991-2026
azerbaijan|Azerbaijan|Aserbaidschan|0|1991-2026
georgia|Georgia|Georgien|0|1991-2026
russia|Russia|Russland|0|1991-2026
ukraine|Ukraine|Ukraine|0|1991-2026
kazakhstan|Kazakhstan|Kasachstan|0|1991-2026
turkmenistan|Turkmenistan|Turkmenistan|0|1991-2026
uzbekistan|Uzbekistan|Usbekistan|0|1991-2026
tajikistan|Tajikistan|Tadschikistan|0|1991-2026
kyrgyzstan|Kyrgyzstan|Kirgisistan|0|1991-2026
moldova|Moldova|Moldau|0|1991-2026
pak ind|British India|Britisch-Indien|0|1918-1946
pak|Pakistan|Pakistan|0|1947-2026
ind|India|Indien|0|1947-2026
afg|Afghanistan|Afghanistan|0|1918-2026
eth|Ethiopia|Äthiopien|0|1918-2026
eri|Eritrea|Eritrea|0|1918-1951
eri eth|Ethiopia|Äthiopien|0|1952-1992
eri|Eritrea|Eritrea|0|1993-2026
dji|Djibouti|Dschibuti|0|1918-2026
sol som|Somalia|Somalia|0|1960-2026
sol|British Somaliland|Britisch-Somaliland|0|1918-1959
som|Italian Somalia|Italienisch-Somalia|0|1918-1959
tcd|Chad|Tschad|0|1918-2026
grc|Greece|Griechenland|0|1918-2026
bgr|Bulgaria|Bulgarien|0|1918-2026
rou|Romania|Rumänien|0|1918-2026
srb mkd kos|Yugoslavia|Jugoslawien|0|1918-1991
srb|Serbia|Serbien|0|1992-2026
mkd|North Macedonia|Nordmazedonien|0|1992-2026
kos|Kosovo|Kosovo|0|2008-2026
alb|Albania|Albanien|0|1918-2026
hun|Hungary|Ungarn|0|1918-2026
chn|China|China|0|1918-2026
caf|Central Africa|Zentralafrika|0|1918-2026'''
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1923,1918,1925),(1930,1926,1931),(1935,1932,1938),(1940,1939,1945),(1947,1946,1947),(1950,1948,1955),(1957,1956,1957),(1960,1958,1961),(1965,1962,1966),
    (1968,1967,1970),(1972,1971,1973),(1976,1974,1978),(1980,1979,1981),(1985,1982,1989),(1990,1990,1990),(1995,1991,1999),(2005,2000,2013),(2015,2014,2017),(2020,2018,2024),(2025,2025,2025),(2026,2026,2026)]
# Lands shown as names only: first and last year, English, German, position.
PROVINCES='''1918|2026|Kurdistan|Kurdistan|43.6,37.3
1918|1966|Sinai|Sinai|33.8,29.6
1982|2026|Sinai|Sinai|33.8,29.6
1918|2026|Khuzestan|Chusistan|49,31.3
1918|2026|Hadramawt|Hadramaut|49.4,16.6
1918|2026|Dhofar|Dhofar|54.2,17.9
1926|2026|Hejaz|Hedschas|39.2,23.6
1926|2026|Nejd|Nadschd|44.4,25.2
1918|2026|Anatolia|Anatolien|33.4,39.2
1918|2026|Cyrenaica|Kyrenaika|22.6,31.4
1918|2026|Anbar|Anbar|41.4,32.9'''
# Rank, English, German, kind (c capital), position where Natural Earth has none or another name, first and last year.
TOWNS='''0|Cairo|Kairo|c
0|Jerusalem|Jerusalem|
0|Damascus|Damaskus|c
0|Baghdad|Bagdad|c
0|Tehran|Teheran|c
0|Istanbul|Istanbul|
0|Ankara|Ankara|c
0|Mecca|Mekka||39.826,21.422
0|Riyadh|Riad|c
0|Beirut|Beirut|c
0|Amman|Amman|c
0|Kuwait City|Kuwait-Stadt|c|47.978,29.37
0|Tel Aviv|Tel Aviv||34.78,32.08
0|Sanaa|Sanaa|c|44.207,15.352
1|Aden|Aden||45.033,12.785
1|Alexandria|Alexandria|
1|Port Said|Port Said||32.3,31.262
1|Suez|Suez||32.55,29.967
1|Haifa|Haifa||34.99,32.815
1|Gaza|Gaza||34.45,31.51
1|Aleppo|Aleppo||37.16,36.2
1|Homs|Homs||36.72,34.73
1|Mosul|Mossul||43.13,36.34
1|Basra|Basra||47.82,30.51
1|Kirkuk|Kirkuk||44.39,35.47
1|Erbil|Erbil||44.009,36.191
1|Abadan|Abadan||48.29,30.34
1|Tabriz|Täbris||46.29,38.08
1|Isfahan|Isfahan||51.67,32.66
1|Shiraz|Schiras||52.54,29.61
1|Mashhad|Maschhad||59.61,36.29
1|Jeddah|Dschidda||39.19,21.49
1|Medina|Medina||39.61,24.47
1|Dhahran|Dhahran||50.11,26.29
1|Manama|Manama|c|50.58,26.23
1|Doha|Doha|c|51.53,25.29
1|Abu Dhabi|Abu Dhabi|c|54.37,24.47
1|Dubai|Dubai||55.31,25.27
1|Muscat|Maskat|c|58.59,23.61
1|Izmir|Izmir||27.14,38.42
1|Nicosia|Nikosia|c|33.36,35.17
1|Khartoum|Khartum|c|32.53,15.59
1|Benghazi|Bengasi||20.07,32.12
1|Diyarbakır|Diyarbakır||40.24,37.91
2|Port Sudan|Port Sudan||37.22,19.62
2|Ismailia|Ismailia||32.27,30.6
2|El Arish|El-Arisch||33.8,31.13
2|Sharm el-Sheikh|Scharm el-Scheich||34.33,27.91
2|Eilat|Eilat||34.95,29.56
2|Aqaba|Akaba||35.0,29.53
2|Beersheba|Be’er Scheva||34.79,31.25
2|Hebron|Hebron||35.1,31.53
2|Nablus|Nablus||35.26,32.22
2|Khan Yunis|Chan Yunis||34.3,31.35
2|Irbid|Irbid||35.85,32.56
2|Tripoli|Tripoli||35.84,34.44
2|Sidon|Sidon||35.37,33.56
2|Tyre|Tyros||35.2,33.27
2|Latakia|Latakia||35.78,35.52
2|Hama|Hama||36.75,35.13
2|Idlib|Idlib||36.63,35.93
2|Daraa|Daraa||36.1,32.62
2|Palmyra|Palmyra||38.28,34.56
2|Raqqa|Rakka||39.01,35.95
2|Deir ez-Zor|Deir ez-Zor||40.14,35.34
2|Qamishli|Qamischli||41.23,37.05
2|Kobani|Kobane||38.35,36.89
2|Fallujah|Falludscha||43.78,33.35
2|Ramadi|Ramadi||43.3,33.43
2|Tikrit|Tikrit||43.68,34.6
2|Samarra|Samarra||43.87,34.2
2|Najaf|Nadschaf||44.33,32.0
2|Karbala|Kerbela||44.02,32.61
2|Nasiriyah|Nasirija||46.26,31.04
2|Sulaymaniyah|Sulaimaniyya||45.43,35.56
2|Halabja|Halabdscha||45.99,35.18
2|Khorramshahr|Chorramschahr||48.17,30.44
2|Ahvaz|Ahwas||48.67,31.32
2|Dezful|Desful||48.4,32.38
2|Kermanshah|Kermanschah||47.07,34.32
2|Qom|Ghom||50.88,34.64
2|Natanz|Natans||51.91,33.51
2|Bushehr|Buschehr||50.84,28.97
2|Bandar Abbas|Bandar Abbas||56.28,27.18
2|Kerman|Kerman||57.08,30.29
2|Zahedan|Zahedan||60.86,29.5
2|Taif|Taif||40.42,21.27
2|Tabuk|Tabuk||36.57,28.38
2|Hail|Hail||41.69,27.52
2|Abha|Abha||42.51,18.22
2|Najran|Nadschran||44.13,17.49
2|Saada|Saada||43.76,16.94
2|Hodeidah|Hodeida||42.95,14.8
2|Taiz|Taiz||44.02,13.58
2|Marib|Marib||45.32,15.46
2|Mukalla|Mukalla||49.13,14.54
2|Salalah|Salala||54.09,17.02
2|Nizwa|Nizwa||57.53,22.93
2|Sharjah|Schardscha||55.39,25.36
2|Adana|Adana||35.33,37.0
2|Antakya|Antakya||36.16,36.2
2|Gaziantep|Gaziantep||37.38,37.07
2|Erzurum|Erzurum||41.28,39.91
2|Trabzon|Trabzon||39.72,41.0
2|Van|Van||43.38,38.49
2|Famagusta|Famagusta||33.94,35.12
2|Aswan|Assuan||32.9,24.09
2|Luxor|Luxor||32.64,25.69
2|Tobruk|Tobruk||23.96,32.08
3|Metula|Metulla||35.58,33.28
3|Quneitra|Quneitra||35.82,33.12
3|Bint Jbeil|Bint Dschbeil||35.43,33.12
3|Rafah|Rafah||34.25,31.29
3|Jenin|Dschenin||35.3,32.46
3|Ramallah|Ramallah||35.2,31.9
3|Baalbek|Baalbek||36.21,34.0
3|Umm Qasr|Umm Kasr||47.93,30.04
3|Sinjar|Sindschar||41.86,36.32
3|Fordow|Fordo||50.99,34.88
3|Kharg|Charg||50.32,29.25'''

def parts(g):return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and not p.is_empty]
def read(folder,name):return json.load(open(folder/f'ne_10m_{name}.geojson'))['features']
def pack(ring,unit):
    """Coordinates as whole steps from point to point."""
    points=[(round(x*unit),round(y*unit)) for x,y in ring]
    kept=[p for i,p in enumerate(points) if not i or p!=points[i-1]]
    return [v for i,(x,y) in enumerate(kept) for v in ((x,y) if not i else (x-kept[i-1][0],y-kept[i-1][1]))]
def rings(g,unit,least=0):
    return [pack(r.coords,unit) for p in parts(g) if p.area>least for r in [p.exterior,*(i for i in p.interiors if Polygon(i).area>1e-4)]]

def cut(folder):
    """The pieces, each once, without gaps and carried a little out to sea, because the viewer cuts them at the coast."""
    countries={}
    for f in read(folder,'admin_0_countries'):
        area=shape(f['geometry']).buffer(0).intersection(WINDOW)
        if not area.is_empty:countries.setdefault(f['properties']['ADM0_A3'],[]).append(area)
    countries={k:unary_union(v) for k,v in countries.items()}
    provinces={(f['properties']['adm0_a3'],f['properties']['name']):shape(f['geometry']).buffer(0) for f in read(folder,'admin_1_states_provinces')}
    disputed={f['properties']['BRK_NAME']:shape(f['geometry']).buffer(0) for f in read(folder,'admin_0_disputed_areas')}
    # The United Nations count East Jerusalem and the strips between the lines of 1949 to the West Bank, the Golan Heights to Syria.
    east=unary_union([disputed[n] for n in ('East Jerusalem','Mount Scopus',"No Man's Land (Fort Latrun)","No Man's Land (Jerusalem)")])
    golan=unary_union([disputed[n] for n in ('Golan Heights','UNDOF Zone','Shebaa Farms') if n!='UNDOF Zone'])
    countries['PSX']=countries['PSX'].union(east);countries['SYR']=countries['SYR'].union(golan)
    countries['ISR']=countries['ISR'].difference(unary_union([east,golan]))
    # The codes of Overture Maps: XG Gaza, XW West Bank, XZ the strips between the lines of 1949 at Latrun, XH Golan Heights.
    import pyarrow.parquet as pq
    rows=pq.read_table(folder/'levant.parquet',columns=['subtype','class','country','geometry']).to_pylist()
    fine={r['country']:shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in rows if r['subtype']=='country' and r['class']=='land'}
    golan=fine['XH']
    provinces['PSX','Gaza Strip']=fine['XG']
    # Without the hole at Mount Scopus, as above.
    west=unary_union([Polygon(p.exterior) for p in parts(unary_union([fine[c] for c in ('XG','XW','XZ')]))])
    whole={'ISR':fine['IL'].difference(west),'PSX':west,'JOR':fine['JO'],'LBN':fine['LB']}
    fresh=unary_union(list(whole.values()))
    for code,own in (('SYR',unary_union([fine['SY'],golan])),('EGY',fine['EG']),('SAU',fine['SA'])):
        whole[code]=unary_union([countries[code].difference(LEVANT),own.intersection(LEVANT)]).difference(fresh)
    fresh=unary_union(list(whole.values()))
    countries={k:whole.get(k) or v.difference(fresh) for k,v in countries.items()}
    countries['EGY']=unary_union([countries['EGY'],disputed['Halayib Triangle'],disputed['Tiran and Sanafir Is.']])
    sinai=box(32.2,27.5,35.2,31.5).intersection(Polygon([(32.3,31.6),(35.2,31.6),(35.2,27.4),(34,27.4),(32.6,29.6),(32.57,29.95),(32.55,30.2),(32.35,30.35),(32.31,30.7),(32.33,31.2)]))
    hand={k:Polygon(v).buffer(0) for k,v in HAND.items()}
    hand|={'GOLAN':golan,'SINAI':sinai,'canal&SINAI':hand['canal'].intersection(sinai),'west&SINAI':hand['west'].intersection(sinai)}
    found,used=[],Polygon()
    for name,codes,limit in PIECES:
        area=unary_union([countries[c] for c in codes.split() if c in countries])
        if area.is_empty:continue
        if isinstance(limit,list):area=area.intersection(unary_union([provinces[codes,n] for n in limit]).buffer(.012))
        elif limit:area=area.intersection(hand[limit])
        area=area.difference(used)
        used=used.union(area)
        found.append([name,area])
    land=unary_union([shape(f['geometry']).buffer(0).intersection(WINDOW) for f in read(folder,'land')])
    # Lakes and the slivers between two sources go to the nearest piece, then a strip of sea.
    for reach,free in ((.03,WINDOW),(.25,WINDOW)):
        rest=free.difference(used)
        for entry in found:
            gain=entry[1].buffer(reach,quad_segs=2).intersection(rest)
            rest=rest.difference(gain)
            entry[1]=unary_union([entry[1],gain])
        used=unary_union([a for _,a in found])
    cover=[unary_union(parts(shapely.set_precision(a,1e-5))) for _,a in found]
    # The two parts share the straight edges of the box, which do not change.
    def side(areas,step):return shapely.coverage_simplify([shapely.MultiPolygon(parts(a)) for a in areas],step)
    near=side([a.intersection(LEVANT) for a in cover],.0007)
    far=side([a.difference(LEVANT) for a in cover],.004)
    cover=[unary_union([a,b]) for a,b in zip(near,far)]
    return {name:area for (name,_),area in zip(found,cover)},land

def middle(area,land):
    shown=max(parts(area.intersection(land)),key=lambda p:p.area)
    return shapely.maximum_inscribed_circle(shown.simplify(.02),tolerance=.02).coords[0]

def main(folder):
    pieces,land=cut(folder)
    rough=land.simplify(.02)
    known,periods={},[]
    for year,first,last in PERIODS:
        owner={}
        for line in STATES.splitlines():
            names,en,de,kind,span=line.split('|')
            since,until=map(int,span.split('-'))
            if since<=year<=until:
                for name in names.replace('USSR',USSR).split():
                    if name in pieces:owner[name]=(en,de,int(kind))
        if year<1935:owner['irn']=('Persia','Persien',1)
        missing=set(pieces)-set(owner)
        assert not missing-{'kos'},(year,missing)
        areas={}
        for name,state in owner.items():areas.setdefault(state,[]).append(pieces[name])
        done,rows=[],[]
        for (en,de,kind),found in sorted(areas.items(),key=lambda s:-sum(a.area for a in s[1])):
            area=unary_union(found)
            near=area.buffer(.05)
            taken=Counter(t for t,a in done if a.intersects(near))
            shade=min(range(4),key=lambda t:taken[t]);done.append((shade,area))
            spot=middle(area,rough)
            shapes=[known.setdefault(tuple(r),len(known)) for r in rings(area,UNIT,1e-4)]
            rows.append([en,de,round(spot[0],2),round(spot[1],2),kind,shade,shapes])
        # Held lands lie over the states.
        rows.sort(key=lambda r:(r[4]>3,r[4]))
        names=[[en,de,*map(float,at.split(','))] for a,b,en,de,at in (l.split('|') for l in PROVINCES.splitlines()) if int(a)<=year<=int(b)]
        periods.append(dict(year=year,first=first,last=last,realms=rows,provinces=names))
    assert all(a[2]+1==b[1] for a,b in zip(PERIODS,PERIODS[1:]))
    towns={f['properties']['NAME']:f['geometry']['coordinates'] for f in read(folder,'populated_places') if f['properties']['ADM0_A3'] not in ('USA',)}
    places=[]
    for line in TOWNS.splitlines():
        rank,en,de,kind,*at=line.split('|')
        x,y=map(float,at[0].split(',')) if at else towns[en]
        places.append([int(rank),round(x,3),round(y,3),en,'' if de==en else de,'','',kind])
    out.mkdir(exist_ok=True)
    for name,data in (('map',dict(unit=UNIT,land=rings(rough,UNIT,.0015),shapes=[list(r) for r in known],periods=periods,places=places)),
                      ('detail',dict(land=rings(land.simplify(.002),10000,.0001)))):
        text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
        (out/(name+'.json')).write_text(text+'\n')
        print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed,',len(known),'outlines')

if __name__=='__main__':main(Path(sys.argv[1]))
