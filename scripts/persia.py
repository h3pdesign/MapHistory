#!/usr/bin/env python3
"""Build the map of the Persian Empire, Alexander and his successors, 560 to 30 BCE. Needs shapely 2.1.

Usage: python3 scripts/persia.py SOURCES

SOURCES holds
  cliopatria.geojson  https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0)
  ne_10m_land.geojson Natural Earth (public domain)

Every state of the map is a list of realms. The source names some of them after later rulers and
draws others too early or too late, so the table below puts them together anew. public/persia/map.json
holds all states for the overview, detail-YEAR.json the fine lines of one state. Points count from
the one before, in 1/1000 of a degree (detail: 1/5000).
"""
import json,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString,Polygon,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source,out=Path(sys.argv[1]),root/'public/persia'
out.mkdir(exist_ok=True)
window=box(18.7,8,90,49)
records={}
for f in json.load(open(source/'cliopatria.geojson'))['features']:
    p=f['properties']
    if p['Type']=='POLITY' and p['FromYear']<=-30 and p['ToYear']>=-560:
        records.setdefault(p['Name'],[]).append((p['FromYear'],p['ToYear'],f['geometry']))

def src(year,*names):
    found=[shapely.make_valid(shape(g)).intersection(window).buffer(0) for name in names for a,b,g in records[name] if a<=year<=b]
    assert len(found)==len(names),(year,names)
    return unary_union(found)

# Areas set by hand after the standard accounts.
persis=Polygon([(50,30.6),(51.2,31.6),(54.5,31.4),(57.5,28.6),(57.2,26),(50,26)])
# The Indus lands: Gandhara, the Panjab up to the Hyphasis, and Sind down to the sea.
indus=Polygon([(66.3,24.6),(66.9,26.5),(67.6,28.6),(69,31),(70,33.2),(71,34.8),(73.2,35),(74.6,33.4),(75.8,31.9),(74.6,30.6),(72.2,29.2),(70.6,27.6),(69.6,25.8),(69.2,23.9),(67.5,23.5)])
west_indus=Polygon([(66.3,24.6),(66.9,26.5),(67.6,28.6),(69,31),(70,33.2),(71,34.8),(73.2,35),(73.4,33.6),(72.2,32),(71,30),(70,28.2),(69.4,25.8),(69.2,23.9),(67.5,23.5)])
west_of=lambda x:box(-20,0,x,60)
hellas=lambda y,*more:src(y,'Greek City-States',*more)

greeks=('Greek states','Griechische Staaten',5)
macedon=('Macedon','Makedonien',1)
persia=('Persian Empire','Persisches Reich',0)
alexander=('Empire of Alexander','Alexanderreich',1)
seleucids=('Seleucid Empire','Seleukidenreich',2)
ptolemies=('Ptolemaic Kingdom','Ptolemäerreich',3)
parthia=('Parthian Empire','Partherreich',0)
bactria=('Bactria','Baktrien',7)
rome=('Rome','Rom',9)
maurya=('Maurya Empire','Maurya-Reich',6)
pontus=('Pontus','Pontos',8)
kush=('Kush','Kusch',8)
armenia=('Armenia','Armenien',4)
thrace=('Odrysian Thrace','Odrysenreich',4)
small=lambda y,*names:[((en,de,tint),src(y,name)) for en,de,tint,name in SMALL if name in names or en in names]
SMALL=[('Bithynia','Bithynien',7,'Kingdom of Bithynia'),('Paphlagonia','Paphlagonien',6,'Paphlagonia'),('Galatia','Galatien',9,'Galatia'),('Cappadocia','Kappadokien',6,'Kingdom of Cappadocia'),
       ('Pontus','Pontos',8,'Kingdom of Pontus'),('Pergamon','Pergamon',1,'Kingdom of Pergamon'),('Armenia','Armenien',4,'Kingdom of Armenia'),('Sophene','Sophene',5,'Kingdom of Sophene'),('Atropatene','Atropatene',6,'Atropatene'),
       ('Thrace','Thrakien',4,'Thracian Kingdom'),('Colchis','Kolchis',9,'Colchis'),('Rhodes','Rhodos',5,'Rhodes'),('Nabataeans','Nabatäer',9,'Nabataeans'),('Judaea','Judäa',4,'Judea'),('Kush','Kusch',8,'Kingdom of Kush'),('Yuezhi','Yuezhi',9,'Yuezhi')]

old=src(-520,'Achaemenid Empire')
europe=unary_union([src(-450,'Odrysian Kingdom'),src(-500,'Macedonian Empire')])
nile=src(-350,'Thirtieth Dynasty of Egypt')
ionia=hellas(-390).intersection(box(25.4,35.5,30.5,41.2)).difference(box(20,39,26,41.2))
whole=unary_union([src(-325,'Ptolemaic Kingdom','Macedonian Empire'),src(-320,'Macedonian Empire','Kingdom of Lysimachus')]).difference(box(20,28,24,34)).difference(src(-325,'Kingdom of Armenia'))
india=src(-325,'Nanda Empire').difference(indus).difference(box(60,20,76,40))
# First and last year, year of the state, and its realms. The first realm that claims an area keeps it.
states=[
(-560,-548,-550,[(('Lydia','Lydien',1),src(-551,'Lydia')),(('Babylonia','Babylonien',2),src(-551,'Neo-Babylonian Empire')),(('Persis','Persis',0),src(-551,'Median Kingdom').intersection(persis)),
    (('Media','Medien',6),src(-551,'Median Kingdom','Kingdom of Urartu').intersection(west_of(61))),(('Egypt','Ägypten',3),src(-551,'Twenty-sixth Dynasty of Egypt')),(greeks,hellas(-551)),*small(-551,'Kush')]),
(-547,-540,-540,[(persia,src(-540,'Achaemenid Empire')),(('Babylonia','Babylonien',2),src(-540,'Neo-Babylonian Empire')),(('Egypt','Ägypten',3),src(-540,'Twenty-sixth Dynasty of Egypt')),(greeks,hellas(-540)),*small(-540,'Kush')]),
(-539,-526,-530,[(persia,src(-540,'Achaemenid Empire','Neo-Babylonian Empire')),(('Egypt','Ägypten',3),src(-540,'Twenty-sixth Dynasty of Egypt')),(greeks,hellas(-540)),*small(-540,'Kush')]),
(-525,-514,-520,[(persia,old),(greeks,hellas(-520)),*small(-520,'Kush')]),
(-513,-480,-500,[(persia,unary_union([src(-500,'Achaemenid Empire'),europe,west_indus])),(greeks,hellas(-500,*(n for n in ['Peloponnesian League'] if n in records))),*small(-500,'Kush')]),
(-479,-405,-450,[(greeks,unary_union([hellas(-450,'Peloponnesian League'),ionia])),(macedon,src(-450,'Macedonian Empire')),(thrace,src(-450,'Odrysian Kingdom')),(persia,unary_union([src(-450,'Achaemenid Empire'),west_indus])),*small(-450,'Kush')]),
(-404,-344,-380,[(('Egypt','Ägypten',3),nile),(macedon,src(-380,'Macedonian Empire')),(thrace,src(-380,'Odrysian Kingdom')),(persia,unary_union([src(-380,'Achaemenid Empire'),ionia,west_indus])),(greeks,hellas(-380)),*small(-380,'Kush')]),
(-343,-335,-336,[(macedon,src(-336,'Macedonian Empire')),(persia,unary_union([src(-336,'Achaemenid Empire'),west_indus])),(greeks,hellas(-336)),*small(-336,'Kush')]),
(-334,-331,-332,[(alexander,src(-330,'Ptolemaic Kingdom','Macedonian Empire')),*small(-330,'Kingdom of Bithynia'),(persia,unary_union([src(-330,'Achaemenid Empire'),west_indus])),(greeks,hellas(-330)),*small(-330,'Kush')]),
(-330,-327,-328,[*small(-325,'Kingdom of Bithynia','Kingdom of Armenia'),(alexander,whole.difference(indus)),(greeks,hellas(-325)),*small(-325,'Kush')]),
(-326,-322,-323,[*small(-325,'Kingdom of Bithynia','Kingdom of Armenia'),(alexander,unary_union([whole,indus])),(('Nanda Empire','Nanda-Reich',6),india),(greeks,hellas(-325)),*small(-325,'Kush')]),
(-321,-302,-303,[*small(-305,'Kingdom of Bithynia','Kingdom of Armenia','Atropatene'),(('Antigonus','Antigonos',4),src(-305,'Macedonian Empire').intersection(box(24.8,29,50,40.9)).difference(src(-305,'Kingdom of Lysimachus'))),
    (('Cassander','Kassandros',1),src(-305,'Macedonian Empire')),(('Lysimachus','Lysimachos',9),src(-305,'Kingdom of Lysimachus')),(('Ptolemy','Ptolemaios',3),src(-305,'Ptolemaic Kingdom')),(('Seleucus','Seleukos',2),src(-305,'Seleucid Empire')),(maurya,src(-305,'Maurya Empire')),(greeks,hellas(-305)),*small(-305,'Kush')]),
(-301,-282,-300,[*small(-301,'Kingdom of Bithynia','Kingdom of Armenia','Atropatene','Colchis'),(('Cassander','Kassandros',1),src(-301,'Macedonian Empire')),(('Lysimachus','Lysimachos',9),src(-301,'Kingdom of Lysimachus')),(ptolemies,src(-301,'Ptolemaic Kingdom')),(seleucids,src(-301,'Seleucid Empire')),(maurya,src(-301,'Maurya Empire')),(greeks,hellas(-301)),*small(-301,'Kush')]),
]
later=[(-281,-247,-270),(-246,-201,-238),(-200,-189,-195),(-188,-148,-185),(-147,-130,-140),(-129,-84,-115),(-83,-64,-75),(-63,-30,-55)]
names=[(macedon,'Antigonid Macedonia'),(ptolemies,'Ptolemaic Kingdom'),(ptolemies,'Ankhwennefer'),(ptolemies,'Cyrenaica'),(seleucids,'Seleucid Empire'),(parthia,'Parthian Empire'),(bactria,'Greco-Bactrian Kingdom'),(('Indo-Greeks','Indo-Griechen',7),'Indo-Greeks'),(('Sakas','Saken',5),'Indo-Scythians'),
       (rome,'Roman Republic'),(maurya,'Maurya Empire'),(('Shunga','Shunga',6),'Shunga Empire'),(greeks,'Greek City-States'),(greeks,'Greek Colonies')]
for first,last,year in later:
    realms={}
    for label,name in [*[((en,de,t),n) for en,de,t,n in SMALL],*names]:
        if any(a<=year<=b for a,b,_ in records.get(name,[])):realms.setdefault(label,[]).append(src(year,name))
    # Cyrene had its own king about 270 BCE and belongs to Rome after 74 BCE.
    states.append((first,last,year,[(label,unary_union(a)) for label,a in realms.items()]))
# Names of lands within the empires: English, German, position, first and last year.
lands='''
Lydia|Lydien|28.4,38.6|-547|-331
Ionia|Ionien|27.1,38.2|-560|-331
Phrygia|Phrygien|30.9,39|-547|-302
Cappadocia|Kappadokien|35.3,38.9|-547|-302
Cilicia|Kilikien|34.9,37.2|-539|-302
Armenia|Armenien|42.5,39.5|-547|-331
Media|Medien|49.4,34.9|-547|-30
Assyria|Assyrien|43,35.9|-539|-331
Mesopotamia|Mesopotamien|40.6,36.1|-330|-30
Babylonia|Babylonien|45,32.2|-539|-30
Syria|Syrien|37.2,34.9|-539|-30
Egypt|Ägypten|30.6,28.4|-525|-405
Egypt|Ägypten|30.6,28.4|-343|-30
Libya|Libyen|24,30.9|-525|-405
Elam|Elam|48.6,31.5|-547|-331
Persis|Persis|53.2,29.6|-547|-30
Carmania|Karmanien|57.6,29.3|-547|-30
Parthia|Parthien|56.5,36.4|-547|-248
Hyrcania|Hyrkanien|54.3,37|-547|-30
Chorasmia|Choresmien|60.3,42|-547|-331
Margiana|Margiane|62,37.9|-547|-30
Aria|Areia|62.3,34.5|-547|-30
Drangiana|Drangiane|61.6,31.2|-547|-30
Arachosia|Arachosien|65.9,31.9|-547|-30
Gedrosia|Gedrosien|62.6,26.7|-547|-30
Bactria|Baktrien|66.6,36.2|-547|-251
Sogdia|Sogdien|66.6,39.4|-547|-30
Sakas|Saken|70.5,43.4|-547|-331
Gandhara|Gandhara|71.9,34.3|-547|-30
Sattagydia|Sattagydien|70.6,32.8|-547|-331
Hindush|Hindusch|68.6,27.3|-513|-331
Panjab|Pandschab|73.6,31.6|-326|-30
Thrace|Thrakien|25.6,42.2|-513|-480
Thrace|Thrakien|25.6,42.2|-334|-322
Macedon|Makedonien|22.4,41|-334|-322
Coele Syria|Koilesyrien|35.9,33.2|-301|-64
'''
# Rank, English, German, position, first and last year on the map.
towns='''
0|Athens|Athen|23.727,37.973
0|Sparta|Sparta|22.43,37.08
0|Sardis|Sardes|28.04,38.488
0|Babylon|Babylon|44.42,32.54
0|Susa|Susa|48.248,32.19
0|Ecbatana|Ekbatana|48.516,34.798
0|Persepolis|Persepolis|52.891,29.935|-518|-330
0|Memphis|Memphis|31.25,29.85
0|Alexandria|Alexandria|29.91,31.2|-331|-30
0|Antioch|Antiochia|36.16,36.2|-300|-30
0|Seleucia on the Tigris|Seleukeia am Tigris|44.522,33.094|-305|-30
0|Pella|Pella|22.52,40.76|-400|-30
0|Bactra|Baktra|66.897,36.759
0|Pataliputra|Pataliputra|85.14,25.61|-490|-30
0|Ctesiphon|Ktesiphon|44.581,33.094|-140|-30
0|Taxila|Taxila|72.82,33.745
1|Pasargadae|Pasargadai|53.179,30.194|-546|-30
1|Tyre|Tyros|35.195,33.27
1|Sidon|Sidon|35.371,33.563
1|Jerusalem|Jerusalem|35.235,31.778
1|Damascus|Damaskus|36.305,33.511
1|Gordion|Gordion|31.995,39.655
1|Miletus|Milet|27.278,37.53
1|Ephesus|Ephesos|27.341,37.941
1|Pergamon|Pergamon|27.184,39.132|-399|-30
1|Halicarnassus|Halikarnassos|27.424,37.038
1|Rhodes|Rhodos|28.225,36.445|-408|-30
1|Byzantium|Byzantion|28.984,41.012
1|Tarsus|Tarsos|34.892,36.916
1|Celaenae|Kelainai|30.165,38.07|-560|-270
1|Apamea|Apameia|30.17,38.07|-269|-30
1|Dascylium|Daskyleion|28.055,40.13|-547|-330
1|Corinth|Korinth|22.88,37.91|-560|-146
1|Thebes|Theben|23.32,38.32
1|Cyrene|Kyrene|21.858,32.825
1|Thebes (Egypt)|Theben (Ägypten)|32.64,25.7
1|Arbela|Arbela|44.009,36.191
1|Rhagae|Rhagai|51.44,35.59
1|Hecatompylos|Hekatompylos|54.04,35.96|-330|-30
1|Nisa|Nisa|58.198,37.965|-171|-30
1|Maracanda|Marakanda|66.98,39.67
1|Merv|Merw|62.19,37.66
1|Alexandria in Aria|Alexandria in Areia|62.19,34.35|-330|-30
1|Alexandria in Arachosia|Alexandria in Arachosien|65.66,31.6|-330|-30
1|Alexandria Eschate|Alexandria Eschate|69.62,40.28|-329|-30
1|Ai Khanoum|Ai Khanoum|69.408,37.165|-300|-145
1|Pushkalavati|Pushkalavati|71.735,34.168
1|Ptolemais|Ptolemais|31.8,26.48|-310|-30
1|Cyropolis|Kyropolis|69,39.92|-540|-329
2|Gaza|Gaza|34.45,31.5
2|Pelusium|Pelusion|32.545,31.04
2|Naucratis|Naukratis|30.59,30.9
2|Siwa|Siwa|25.54,29.2
2|Elephantine|Elephantine|32.886,24.085
2|Issus|Issos|36.19,36.84|-560|-200
2|Side|Side|31.39,36.767
2|Xanthus|Xanthos|29.318,36.357
2|Perge|Perge|30.854,36.961
2|Sinope|Sinope|35.15,42.03
2|Trapezus|Trapezus|39.72,41.005
2|Amisus|Amisos|36.33,41.32
2|Ancyra|Ankyra|32.86,39.93
2|Nicomedia|Nikomedeia|29.92,40.765|-264|-30
2|Lysimachia|Lysimacheia|26.87,40.56|-309|-30
2|Thessalonica|Thessalonike|22.95,40.64|-315|-30
2|Amphipolis|Amphipolis|23.84,40.82|-437|-30
2|Demetrias|Demetrias|22.93,39.34|-293|-30
2|Delphi|Delphi|22.501,38.482
2|Olympia|Olympia|21.63,37.638
2|Argos|Argos|22.72,37.63
2|Salamis|Salamis|33.9,35.18
2|Paphos|Paphos|32.41,34.76
2|Cnossus|Knossos|25.163,35.298
2|Mytilene|Mytilene|26.55,39.11
2|Samos|Samos|26.94,37.69
2|Seleucia Pieria|Seleukeia Pieria|35.93,36.12|-300|-30
2|Apamea on the Orontes|Apameia am Orontes|36.4,35.42|-300|-30
2|Laodicea|Laodikeia|35.78,35.52|-300|-30
2|Thapsacus|Thapsakos|38.0,36.8|-560|-300
2|Zeugma|Zeugma|37.87,37.06|-300|-30
2|Dura-Europos|Dura-Europos|40.73,34.747|-303|-30
2|Carrhae|Karrhai|39.03,36.86
2|Nisibis|Nisibis|41.215,37.07
2|Edessa|Edessa|38.79,37.15|-303|-30
2|Petra|Petra|35.443,30.329|-312|-30
2|Samaria|Samaria|35.19,32.276
2|Uruk|Uruk|45.64,31.32
2|Borsippa|Borsippa|44.342,32.392
2|Nippur|Nippur|45.23,32.127
2|Sippar|Sippar|44.25,33.06
2|Opis|Opis|44.701,33.184|-560|-306
2|Charax|Charax|47.58,30.89|-324|-30
2|Bisitun|Bisutun|47.435,34.39
2|Gabae|Gabai|51.67,32.65
2|Artaxata|Artaxata|44.575,39.885|-185|-30
2|Tigranocerta|Tigranokerta|41.0,38.14|-80|-30
2|Phraaspa|Phraaspa|47,36.9|-200|-30
2|Susia|Susia|59.5,36.45
2|Zadracarta|Zadrakarta|54.43,36.84
2|Phrada|Phrada|62.11,32.37
2|Begram · Alexandria in the Caucasus|Begram · Alexandria im Kaukasus|69.31,34.98|-329|-30
2|Drapsaca|Drapsaka|68.87,36.73
2|Nautaca|Nautaka|66.7,38.9
2|Bucephala|Bukephala|73.6,32.8|-326|-30
2|Sagala|Sagala|74.53,32.49|-326|-30
2|Pattala|Pattala|68.4,25.4|-326|-30
2|Pura|Pura|60.7,27.2|-560|-200
2|Harmozia|Harmozeia|56.95,27.1|-325|-30
2|Mathura|Mathura|77.68,27.5|-560|-30
2|Barygaza|Barygaza|72.99,21.7|-300|-30
2|Meroe|Meroë|33.75,16.94
2|Hibis|Hibis|30.55,25.48
2|Dahan-e Ghulaman|Dahan-e Gholaman|61.6,30.78|-500|-330
'''
# The course after Herodotus 5.52, generalised between the places.
road=[(28.04,38.488),(29.4,38.7),(30.6,39.1),(31.995,39.655),(32.86,39.93),(34.6,40.0),(36.1,39.6),(37.4,38.9),(38.36,38.38),(39.4,38.1),(41.2,37.6),(42.3,37.1),(43.15,36.36),(44.009,36.191),(44.6,35.3),(45.3,34.4),(46.6,33.3),(48.248,32.19)]

def parts(g,kind='Polygon'):
    return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind]
def polygons(g):
    return unary_union(parts(g)) if parts(g) else Polygon()
def flat(coords,unit):
    found,x,y=[],0,0
    for a,b in coords:
        p,q=round(a*unit),round(b*unit)
        if found and p==x and q==y:continue
        found+=[p-x,q-y]
        x,y=p,q
    return found
def rings(area,unit,least):
    found=[]
    for part in parts(area):
        if part.area<least:continue
        found+=[flat(r.coords,unit) for r in (part.exterior,*part.interiors) if Polygon(r).area>=least]
    return [r for r in found if len(r)>6]
# The source draws borders as steps of its grid.
def smooth(line):
    points=np.array(line.simplify(.09).coords)
    for _ in range(3):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
def write(name,data):
    (out/f'{name}.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')

land=unary_union([shape(f['geometry']).intersection(window).simplify(.004).buffer(0) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
land=unary_union([p for p in parts(land) if p.area>.0015])
coast=land.boundary.simplify(.03).buffer(.3,quad_segs=1)
shore=land.boundary.simplify(.01).buffer(.02,quad_segs=1)
shapely.prepare(shore)
def fit(realms):
    """Carry the general source coast to the finer one, round the inner borders and keep a clean coverage."""
    areas,used=[],Polygon()
    for label,area in realms:
        area=polygons(area.buffer(0).difference(used))
        used=unary_union([used,area])
        areas.append([label,area])
    missing=land.intersection(used.buffer(.3,quad_segs=2)).difference(used).intersection(coast)
    order=sorted(areas,key=lambda a:a[1].area)
    for item in order:
        gap=missing.intersection(item[1].buffer(.3,quad_segs=2))
        missing=missing.difference(gap)
        item[1]=polygons(item[1].intersection(land).union(gap).buffer(.004,quad_segs=1).buffer(-.004,quad_segs=1))
    net=unary_union([a.boundary for _,a in areas])
    arcs=[l if shore.intersection(l).length>l.length*.5 else smooth(l) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas]
    shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        if cell.area<.0015:continue
        inside=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
        if owner is not None:cells[owner].append(cell)
    joined={}
    for (label,_),c in zip(areas,cells):
        if c:joined.setdefault(label,[]).extend(c)
    return [(label,polygons(unary_union(c))) for label,c in joined.items()]

def rows(text):return [r.split('|') for r in text.strip().splitlines()]
if __name__=='__main__':
    result=[]
    assert all(a[1]+1==b[0] for a,b in zip(states,states[1:]))
    with ProcessPoolExecutor() as pool:every=list(pool.map(fit,[realms for *_,realms in states]))
    for (first,last,year,_),fitted in zip(states,every):
        sets={}
        for name,unit,tolerance,least in (('map',1000,.035,.02),('detail',5000,.004,.0015)):
            simple=shapely.coverage_simplify(shapely.set_precision([a for _,a in fitted],1e-5),tolerance)
            sets[name]=[rings(polygons(a),unit,least) for a in simple]
        write(f'detail{year}',sets['detail'])
        realm_rows=[]
        for (label,area),shapes in zip(fitted,sets['map']):
            biggest=max(parts(area),key=lambda p:p.area)
            # The largest area of the free Greek states can lie on the Black Sea.
            spot=(22.4,38.5) if label==greeks and year<-146 else shapely.maximum_inscribed_circle(biggest,tolerance=.1).coords[0]
            realm_rows.append([*label[:2],round(spot[0],2),round(spot[1],2),label[2],shapes])
        result.append([first,last,year,realm_rows])
        print(year,[(r[0],len(r[5])) for r in realm_rows],(out/f'detail{year}.json').stat().st_size//1024,'KB')
    place=lambda text:[float(v) for v in text.split(',')]
    write('map',dict(states=result,
        lands=[[en,de,*place(at),int(a),int(b)] for en,de,at,a,b in rows(lands)],
        towns=[[int(r[0]),r[1],r[2],*place(r[3]),*(map(int,r[4:]) if r[4:] else (-560,-30))] for r in rows(towns)],
        road=[-547,-330,'Royal Road','Königsstraße',flat(road,1000)]))
    print('map',(out/'map.json').stat().st_size//1024,'KB')
