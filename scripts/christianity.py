#!/usr/bin/env python3
"""Build the map of the establishing of Christianity. Needs shapely and numpy.

Usage: python3 scripts/christianity.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson. It also holds
  congregations.csv             list of early Christian congregations, S9 file of https://doi.org/10.1371/journal.pone.0208744 (CC BY 4.0)
  church_of_the_east_YYYY.csv   sees of the Church of the East for 410, 650, 800 and 1000, https://doi.org/10.5281/zenodo.22734751 (CC BY 4.0)

It writes public/christianity. The borders are made as in scripts/empires.py. RULES gives each realm its name and the standing
of Christianity in it, which gives the colour. Sees, monasteries and the
churches of the apostles stand in data/christianity-places.txt.
"""
import csv,json,math,re
from concurrent.futures import ProcessPoolExecutor
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import unary_union
import empires
from empires import KNOWN,at,rings,root,source

WINDOW=box(-25,8,66,71)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(50,-6,63),(120,64,192),(200,193,259),(280,260,302),(305,303,312),(330,313,338),(370,339,379),(390,380,409),(420,410,455),
         (480,456,496),(510,497,533),(565,534,589),(600,590,634),(660,635,688),(720,689,750),(760,751,787),(800,788,843),(870,844,885),
         (920,886,954),(970,955,986),(1000,987,1014),(1030,1015,1040),(1054,1041,1054)]
# Standing of Christianity: 0 other faiths, 1 Christian rulers in communion with the church of the empire, 2 Arian kings,
# 3 churches of their own (Armenia, Nubia, Aksum and others), 4 tolerated or unnoticed, 5 outlawed or persecuted, 6 Muslim rule.
# Pattern for the name in the source / English / German / standing, or standings from a year on. \1 takes the name from the pattern. The first pattern that fits counts.
# The years are those of the borders in PERIODS.
RULES=r'''Gallic Empire/Gallic Empire/Gallisches Sonderreich/4
Roman Empire/Roman Empire/Römisches Reich/4 120:5 280:4 305:5 330:1
Eastern Roman Empire/Eastern Roman Empire/Oströmisches Reich/1
Western Roman Empire/Western Roman Empire/Weströmisches Reich/1
Byzantine Empire|Cyprus Condominium/Byzantine Empire/Byzantinisches Reich/1
Kingdom of Soissons/Soissons/Soissons/1
Parthian Empire/Parthian Empire/Partherreich/4
Sasanian Empire/Sasanian Empire/Sassanidenreich/4 370:5 390:4
Kingdom of Osroene/Osroene/Osrhoene/4
Kingdom of (Adiabene|Gordyene)/Adiabene/Adiabene/4
Kingdom of (Commagene|Pontus)|Nabataeans|Thracian Kingdom|Greek City-States|Cimmerian Bosporus/\1/\1/4
Kingdom of Armenia/Armenia/Armenien/4 330:3
Bagratid Armenia|Kingdom of Vaspurakan/Armenia/Armenien/3
Caucasian Albania/Albania/Albania/0 370:3
Caucasian Iberia/Iberia (Georgia)/Iberien (Georgien)/0 370:1 510:3
Kingdom of the Iberians|Principality of Iberia|Kingdom of Georgia|Georgia/Georgia/Georgien/1
(Kingdom of )?Lazica/Lazica/Lasika/0 565:1
Gothia/Goths/Goten/4 370:5
Goths|Scandinavian minor kingdoms|Norse///0
Hunnic Empire|Huns/Huns/Hunnen/0
Lakhmid Kingdom/Lakhmids/Lachmiden/4 600:3
Ghassanids/Ghassanids/Ghassaniden/3
Himyarite Kingdom/Himyar/Himjar/0 510:5
Kingdom of Kush/Kush/Kusch/0
(Kingdom of )?Axum|Kingdom of Axum/Aksum/Aksum/0 370:3
Zagwe Dynasty/Ethiopia/Äthiopien/3
Nobatia/Nobatia/Nobatien/0 565:3
Makuria/Makuria/Makuria/0 565:3
Alodia/Alodia/Alodien/0 600:3
Vandal Kingdom|Vandals/Vandals/Vandalen/0 420:2
Visigothic Kingdom|Visigoths/Visigoths/Westgoten/2 600:1
Ostrogothic Kingdom|Ostrogoths/Ostrogoths/Ostgoten/2
Burgundian Kingdom/Burgundians/Burgunden/2
Kingdom of the Suebi/Suebi/Sueben/0 480:2 565:1
Kingdom of the Gepids/Gepids/Gepiden/2
Rugiland/Rugians/Rugier/2
Kingdom of the Lombards|Lombards/Lombards/Langobarden/0 565:2 660:1
Alans/Alans/Alanen/0
Kingdom of Thuringia|Duchy of Thuringia/Thuringians/Thüringer/0 720:1
Kingdom of Alamannia/Alemanni/Alamannen/0
(Ripuarian|Salian) Franks/Franks/Franken/0
Kingdom of the Franks/Franks/Franken/0 510:1
Carolingian Empire|Aquitaine/Franks/Franken/1
Duchy of Gascony/Gascony/Gascogne/1
Bavarians/Bavarians/Baiern/0 720:1
Carantania/Carantania/Karantanien/0
Samo's Empire/Samo’s realm/Reich des Samo/0
Magna Frisia/Frisians/Friesen/0
Dál Riata/Dál Riata/Dál Riata/1
Kingdom of (Rheged|Dunoting|Dumnonia|Gwynedd|Powys|Brycheiniog|Morgannwg|Gwent|Seisyllwg)|Brythons|Strathclyde/Britons/Briten/1
Breton Kingdoms|Kingdom of Brittany|Duchy of Brittany/Brittany/Bretagne/1
Kingdom of Kent/Kent/Kent/0 600:1
Kingdom of Essex/Essex/Essex/0 600:1
Kingdom of Sussex|Wihtgar/Sussex/Sussex/0 720:1
Kingdom of (Mercia|Wessex|East Anglia|Northumbria)/\1/\1/0 660:1
Kingdom of (Deira|Bernicia|Lindsey)|Hwicce|Anglo-Saxon England/Anglo-Saxons/Angelsachsen/0
Danelaw/Danelaw/Danelag/1
Kingdom of England/England/England/1
Kingdom of Alba/Scotland/Schottland/1
West Franks|Kingdom of France|Duchy of (Aquitaine|Normandy)|County of (Rouergue|Champagne|Flanders|Toulouse|Vermandois|Maine|Blôis|Anjou|Vexin|Nevers)/France/Frankreich/1
East Franks|Kingdom of Germany/East Francia/Ostfrankenreich/1
Holy Roman Empire/Holy Roman Empire/Heiliges Römisches Reich/1
Kingdom of Arles|(Lower|Upper) Burgundy/Burgundy/Burgund/1
Kingdoms of the Lombards|Duchy of (Benevento|Naples)|Principality of (Salerno|Capua)|Papal States|Republic of (Venice|Genoa|Pisa|Amalfi)|Norman Italy/Italy/Italien/1
Giudicato of .*/Sardinia/Sardinien/1
Kingdom of (Asturias|León|Castile|Galicia|Aragon)|County of (Ribagorza|Urgell|Aragon|Barcelona|Pallars|Pallars Sobirà|Pallars Jussà|Rosellón|Berga|Besalú|Osona|Ampuria)/Christian Spain/Christliches Spanien/1
Duchy of Croatia|Kingdom of Croatia/Croatia/Kroatien/0 800:1
Principality of Serbia/Serbia/Serbien/0 870:1
First Bulgarian Empire/Bulgaria/Bulgarien/0 870:1
Great Moravia/Great Moravia/Großmähren/1
Duchy of Bohemia/Bohemia/Böhmen/1
Kingdom of Poland/Poland/Polen/1
Principality of Hungary|Magyars/Hungarians/Ungarn/0
Kingdom of Hungary/Hungary/Ungarn/1
Kievan Rus'/Rus’/Rus/0 1000:1
Kingdom of Denmark/Denmark/Dänemark/1
Old Kingdom of Norway/Norway/Norwegen/0 1000:1
North Sea Empire/Realm of Cnut/Reich Knuts/1
Icelandic Commonwealth/Iceland/Island/0 1000:1
Kingdom of Sweden/Sweden/Schweden/0 1030:1
Jaemtland///0 1054:1
Viking settlements/Vikings/Wikinger/0 1000:1
Obotrites/Obotrites/Abodriten/0
Avar Khaganate/Avars/Awaren/0
Old Great Bulgaria/Bulgars/Bulgaren/0
Volga Bulgaria/Volga Bulgars/Wolgabulgaren/0
Khazaria/Khazars/Chasaren/0
Rashidun Caliphate|Umayyad Caliphate|Abbasid Caliphate/Caliphate/Kalifat/6
Emirate of Córdoba|Caliphate of Córdoba|Taifa of .*/al-Andalus/al-Andalus/6
Fatimid Caliphate/Fatimids/Fatimiden/6
Samanid Empire/Samanids/Samaniden/6
Ghaznavid Empire/Ghaznavids/Ghasnawiden/6
Great Seljuk Empire|Seljuk Dynasty/Seljuks/Seldschuken/6
Buyid Dynasty/Buyids/Buyiden/6
Emirate of (Sicily|Crete|Nekor)|Aghlabid Dynasty|Idrisids|Rustamid Dynasty|Kharijites|Hammadid Dynasty|Hamdanid Emirates|Uqaylid Dynasty|Sind-Habbari Dynasty|Saffarid Dynasty|Ziyadid Dynasty|Ziyarid Dynasty|Shirvan|Sajid Dynasty|Zaydi Alid dynasties|Qarmatians///6
Barghawata Conference|Ghana Empire|Takrur|Türgesh|Kara-Khanids|Western Karakhanid Khanate|Turk Shahis|Karkota Dynasty|Dabuyid Dynasty|Kimek-Kipchak confederation|Oghuz Turks|(Western )?Göktürks?( Khaganate)?|Hephthalites|Kidarites|Xionites|Kushan Empire|Indo-Scythians|Indo-Sasanian Empire|Sabaeans|Hadhramaut|Indo-Parthians|Western Satraps|Gupta Empire///0'''
RULES=[(re.compile(p),en,de,kinds) for p,en,de,kinds in (l.split('/') for l in RULES.splitlines())]
SHORT={'Pontus':'Pontos','Commagene':'Kommagene','East Anglia':'Ostanglien','Northumbria':'Northumbrien'}
# Peoples and lands without borders in the source, drawn roughly: name, outline, standing, first and last year of the borders.
IRELAND=box(-11,51.2,-5.35,55.5)
EXTRA=[('Ireland','Irland',IRELAND,1,480,1054),
       ('Picts','Pikten',Polygon([(-5.2,58.7),(-3,58.8),(-1.6,57.7),(-2,56.6),(-2.7,56.15),(-3.8,56.05),(-4.6,56.5),(-4.9,57.2),(-5.6,58.2)]),'0 660:1',480,720),
       ('Saxons','Sachsen',Polygon([(8.7,53.95),(9.9,54.1),(10.6,53.6),(11.1,53),(11.6,52.3),(11.4,51.6),(10.6,51.4),(9.5,51.4),(8.3,51.3),(7.2,51.5),(6.9,52.2),(7.3,52.8),(8.1,53.3)]),0,510,760)]
PROVINCES='''50|Judaea|Judäa|34.95,31.5
50|Syria|Syrien|37.4,35
50|Cilicia|Kilikien|35.4,37.2
50|Galatia|Galatien|32.8,39.2
50|Asia|Asia|28.6,38.7
50|Macedonia|Makedonien|21.8,41
50|Achaia|Achaia|22.2,37.6
50|Egypt|Ägypten|30.6,28.4
50|Cyrenaica|Kyrenaika|21.5,32.2'''

# Pages of facts. Without an address the page belongs to the New Catholic Encyclopedia and other works on encyclopedia.com.
HOME='https://www.encyclopedia.com/'
SHELF='/encyclopedias-almanacs-transcripts-and-maps/'
CONGREGATIONS='https://doi.org/10.1371/journal.pone.0208744'
EAST='https://doi.org/10.5281/zenodo.22734751'
ACTS='https://archive.org/details/missionexpansio02harn' # Harnack lists the places of the first century with their passages in the New Testament
def page(name):
    if name=='A':return ACTS
    if name=='E':return EAST
    if name.startswith('http'):return name
    shelf,_,slug=name.rpartition(':')
    return HOME+{'':'religion','h':'history','u':'humanities','e':'environment','r':'reference','w':'women'}[shelf]+SHELF+slug
PLACES=(root/'data/christianity-places.txt').read_text()
SORTS={'c':['Patriarchate or main see','Patriarchat oder Hauptsitz'],'f':['Monastery','Kloster'],'t':['Church or community','Kirche oder Gemeinde']}

def standing(text,year):
    first,*later=str(text).split()
    kind=int(first)
    for part in later:
        since,k=map(int,part.split(':'))
        if year>=since:kind=k
    return kind
def label(name,year):
    # In 1054 the source counts Norway among the settlements of the Vikings.
    if name=='Viking settlements' and year==1054:return 'Norway','Norwegen',1
    for pattern,en,de,kinds in RULES:
        m=pattern.fullmatch(name)
        if not m:continue
        if '\\' in en:
            en=(m[1] if m.lastindex else None) or name
            if en=='Greek City-States':en=de=''
            else:de=SHORT.get(en,en)
        return en,de,standing(kinds,year)
    raise SystemExit(f'No rule for {name}, {year}')

def prepare():
    """Give the realms of each date their names here, and cut the land for this map."""
    empires.WINDOW['christianity']=WINDOW
    empires.PROVINCES['christianity']=PROVINCES
    empires.rings=lambda area,within,unit,least:rings(area,.055,1000,.015)
    empires.LAND=unary_union([shape(f['geometry']).buffer(0).intersection(box(-28,6,69,73)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    empires.FEATURES=[]
    def add(name,year,geometry):
        en,de,kind=name
        key=f'{en or kind}~{year}'
        KNOWN[key]=(en,de,kind) if en else (key,'',kind)
        empires.FEATURES.append((dict(Name=key,FromYear=year,ToYear=year),geometry))
    window=shapely.prepared.prep(WINDOW)
    for f in json.load(open(source/'cliopatria.geojson'))['features']:
        p=f['properties']
        if p['Type']!='POLITY' or p['Name'][0]=='(' or p['ToYear']<50 or p['FromYear']>1054:continue
        dates=[y for y,_,_ in PERIODS if p['FromYear']<=y<=p['ToYear']]
        if not dates or not window.intersects(shapely.make_valid(shape(f['geometry']))):continue
        for year in dates:add(label(p['Name'],year),year,f['geometry'])
    for en,de,outline,kinds,first,last in EXTRA:
        area=outline.intersection(empires.LAND)
        for year,_,_ in PERIODS:
            if not first<=year<=last:continue
            # What the source draws there stays, so only the rest is added.
            others=unary_union([shapely.make_valid(shape(g)) for p,g in empires.FEATURES if p['FromYear']==year and shape(g).intersects(area)])
            add((en,de,standing(kinds,year)),year,shapely.geometry.mapping(area.difference(others)))
def period(job):
    done=empires.period(('christianity',job))
    for r in done['realms']:
        if '~' in r[0]:r[0]=''
    return done

def places():
    out=[];spots=[]
    for row in PLACES.splitlines():
        if not row or row[0]=='#':continue
        rank,names,later,where,kind,years,source_,date,en,de=(row.split('|')+['']*3)[:10]
        name,_,german=names.partition('~');other,_,anders=later.partition('~')
        first,last=map(int,re.fullmatch(r'(\d+)-(\d+)',years).groups())
        lon,lat=at(where)
        assert kind in SORTS and source_,row
        dates=[[date[0],int(date[1:]),int(date[1:]),0,page(source_)]] if date and date[1]!='c' else [[date[0],int(date[2:]),int(date[2:]),1,page(source_)]] if date else []
        out.append([int(rank),lon,lat,name,german,other,anders,kind,first,last,[dates,['',0,0,''],SORTS[kind],[en,de,page(source_)]]])
        spots.append((lon,lat,first,last))
    near=lambda lon,lat,first,far=.13:any(math.hypot((a-lon)*math.cos(math.radians(lat)),b-lat)<far and since<=first+60 for a,b,since,_ in spots)
    # Communities of the list, except where a place above stands for them.
    seen=set()
    with open(source/'congregations.csv',encoding='utf8') as file:rows=list(csv.DictReader(l for l in file if l[0]!='#'))
    for r in rows:
        name,lat,lon,by=r['atlas-title'].strip(),float(r['lat-y']),float(r['long-x']),int(float(r['christ']))
        # Two rows have latitude and longitude the wrong way round. Edessa in Macedonia has no source for a church so early.
        if name in('Parium','Pepuza'):lat,lon=lon,lat
        if (name=='Edessa' and lon<30) or name in('Eu.','Beit Zabde (Zabdizene)'):continue
        name=re.sub(r'\s*\(.*\)|\?','',name).strip()
        key=(round(lon,1),round(lat,1))
        if key in seen or near(lon,lat,by):continue
        seen.add(key);lon,lat=round(lon,3),round(lat,3)
        first={100:64,200:120,304:280}[by]
        out.append([3,lon,lat,name,'','','','t',first,634,[[['b',by,by,0,CONGREGATIONS]],['',0,0,''],SORTS['t'],
            ['On a list of the places with a Christian community before the great persecution. It ends in 304, and the map shows its places until 634.',
             'Auf einer Liste der Orte mit einer christlichen Gemeinde vor der großen Verfolgung. Sie endet 304, die Karte zeigt ihre Orte bis 634.',CONGREGATIONS]]])
    # Sees of the Church of the East, from the first to the last of the four dates.
    held={}
    for year in (410,650,800,1000):
        with open(source/f'church_of_the_east_{year:04}.csv',encoding='utf-8-sig') as file:
            for r in csv.DictReader(file):
                name=re.sub(r'\s*\(.*\)','',r['historical_name']).strip()
                if r['evidence_type']=='Disputed' or r['type'] in('Mission','Documented Presence') or name in('Destesana','Jerusalem','Damascus','Hatta','Radhan','Tirhan'):continue
                held.setdefault(name,[]).append((year,r))
    for name,rows in held.items():
        years=[y for y,_ in rows];r=rows[-1][1]
        lon,lat=round(float(r['lon']),3),round(float(r['lat']),3)
        if near(lon,lat,years[0],.1):continue
        first,last={410:410,650:590,800:751,1000:955}[years[0]],{410:534,650:688,800:843,1000:1054}[years[-1]]
        main=any('Metropolitan' in x['type'] for _,x in rows)
        # The dates at which the lists of the source name the see.
        said=', '.join(map(str,years))
        modern=re.split(r' / |,| \(',r['modern_name'])[0].strip()
        en=('Metropolitan see' if main else 'Community' if r['type']=='Community' else 'Monastery' if r['type']=='Monastery' else 'Bishopric')+f' of the Church of the East, listed for {said}.'
        de=('Metropolitansitz' if main else 'Gemeinde' if r['type']=='Community' else 'Kloster' if r['type']=='Monastery' else 'Bistum')+f' der Kirche des Ostens, verzeichnet für {said}.'
        if r['coordinate_precision'] in('Approximate','Region'):en+=' The position is approximate.';de+=' Die Lage ist ungefähr.'
        out.append([2 if main else 3,lon,lat,name,'',modern if modern!=name else '','','f' if r['type']=='Monastery' else 't',first,last,
            [[['b',years[0],years[0],0,EAST]],['',0,0,''],SORTS['f' if r['type']=='Monastery' else 't'],[en,de,EAST]]])
    print(len(out),'places')
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    out=root/'public/christianity';out.mkdir(exist_ok=True)
    empires.save('christianity',name,data)

if __name__=='__main__':
    listed=places()
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(period,PERIODS))
    # Outlines that stay the same from one date to the next stand once in a list.
    shapes,numbers=[],{}
    for p in done:
        for r in p['realms']:
            for i,ring in enumerate(r[6]):
                key=tuple(ring)
                if key not in numbers:numbers[key]=len(shapes);shapes.append(ring)
                r[6][i]=numbers[key]
    prepare()
    land=empires.LAND.intersection(WINDOW)
    save('map',dict(land=rings(land,.03,1000,.003),unit=1000,shapes=shapes,periods=done,places=listed))
    save('detail',dict(land=rings(land,.003,10000,.00005)))
