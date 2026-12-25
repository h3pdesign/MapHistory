#!/usr/bin/env python3
"""Build the map of the Viking Age. Needs shapely and numpy.

Usage: python3 scripts/vikings.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson.

It writes public/vikings. Towns, forts, graves, rune stones and assemblies stand in data/viking-places.txt.
The borders come from Cliopatria, which draws few lines inside Scandinavia before the kingdoms. Until then the lands of the
Danes, the Norwegians and the Svear are divided along the borders that the source gives for the year 1000.
"""
import json,re
from concurrent.futures import ProcessPoolExecutor
import shapely
from shapely.geometry import box,shape
from shapely.ops import unary_union
import crusades,empires
from realms import coarse,share
from empires import KNOWN,at,rings,source

# Europe to the Volga, the farms of Greenland, and Newfoundland with the south of Labrador.
WINDOW=unary_union([box(-26,33,55,72),box(-55,59,-38,66),box(-60,46.4,-52,54)])
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(800,750,839),(850,840,864),(870,865,877),(880,878,899),(905,900,917),(925,918,936),(945,937,955),(965,956,979),
         (985,980,999),(1005,1000,1015),(1018,1016,1027),(1030,1028,1034),(1040,1035,1049),(1060,1050,1066),(1090,1067,1100)]
# Classes: 4 Norse lands overseas, 5 Denmark, 6 Norway, 7 Sweden, 8 the Rus'.
REALMS={'Danes':('Danes','Dänen',5),'Norwegians':('Norwegian petty kingdoms','Norwegische Kleinkönigreiche',6),'Svear':('Svear and Götar','Svear und Götar',7),
        'Kingdom of Denmark':('Denmark','Dänemark',5),'Old Kingdom of Norway':('Norway','Norwegen',6),'Kingdom of Sweden':('Sweden','Schweden',7),
        'North Sea Empire':('Empire of Cnut the Great','Reich Knuts des Großen',5),'Denmark-England':('Denmark and England','Dänemark und England',5),
        'Danelaw':('Danelaw','Danelag',4),'Jorvik':('Kingdom of York','Königreich York',4),'Isles':('Norse Isles','Nordische Inseln',4),'Kingdom of the Isles':('Kingdom of the Isles','Königreich der Inseln',4),
        'Ports':('Norse ports','Nordische Häfen',4),'Iceland':('Iceland','Island',4),'Greenland':('Norse Greenland','Nordisches Grönland',4),'Vinland':('Vinland','Vinland',4),
        'Normans':('Normandy','Normandie',4),'Brittany':('Norsemen in Brittany','Nordleute in der Bretagne',4),'Frisia':('Danish Frisia','Dänisches Friesland',4),
        "Kievan Rus'":("Rus'",'Rus',8),'Ladoga':("Rus' at Ladoga",'Rus am Ladogasee',8)}
NEIGHBOURS={'Kingdom of the Franks':('Frankish Empire','Frankenreich',0),'West Franks':('West Francia','Westfrankenreich',0),'East Franks':('East Francia','Ostfrankenreich',0),'France':('France','Frankreich',0),
            'Lotharingia':('Lotharingia','Lotharingien',0),'Kingdom of Germany':('Kingdom of Germany','Ostfränkisches Reich',0),'Holy Roman Empire':('Holy Roman Empire','Heiliges Römisches Reich',0),'Burgundy':('Burgundy','Burgund',0),
            'England':('England','England',0),'Kingdom of Wessex':('Wessex','Wessex',0),'Kingdom of Mercia':('Mercia','Mercia',0),'Kingdom of Northumbria':('Northumbria','Northumbrien',0),'Kingdom of East Anglia':('East Anglia','Ostanglien',0),
            'Dál Riata':('Picts and Scots','Pikten und Skoten',0),'Kingdom of Alba':('Alba','Alba',0),'Wales':('Welsh kingdoms','Walisische Königreiche',0),'Strathclyde':('Strathclyde','Strathclyde',0),'Kingdom of Brittany':('Brittany','Bretagne',0),
            'Emirate of Córdoba':('Emirate of Córdoba','Emirat von Córdoba',0),'Caliphate of Córdoba':('Caliphate of Córdoba','Kalifat von Córdoba',0),'Taifas':('Taifa kingdoms','Taifa-Königreiche',0),
            'Kingdom of Asturias':('Asturias','Asturien',0),'Kingdom of León':('León','León',0),'Kingdom of Castile':('Castile','Kastilien',0),'Kingdom of Pamplona':('Pamplona','Pamplona',0),
            'Khazaria':('Khazars','Chasaren',0),'Volga Bulgaria':('Volga Bulgars','Wolgabulgaren',0),'Magyars':('Magyars','Magyaren',0),'Kimek-Kipchak confederation':('Kipchaks','Kiptschaken',0),
            'Byzantine Empire':('Byzantium','Byzanz',0),'First Bulgarian Empire':('Bulgaria','Bulgarien',0),'Hungary':('Hungary','Ungarn',0),'Kingdom of Poland':('Poland','Polen',0),'Great Moravia':('Great Moravia','Großmähren',0),
            'Duchy of Bohemia':('Bohemia','Böhmen',0),'Obotrites':('Obotrites','Abodriten',0),'Avar Khaganate':('Avars','Awaren',0),'Norman Italy':('Normans in Italy','Normannen in Italien',0),'Jaemtland':('Jämtland','Jämtland',0)}
# Lands that the source lists on their own and that belonged to a larger realm: pattern, first and last year, realm.
JOINED=[(r"Kievan Rus'|Principality of (Volhynia|Chernigov|Rostov-Suzdal|Kiev|Polotsky|Smolensk|Pereyaslavl|Peremyshl|Terebovlia)",880,1100,"Kievan Rus'"),
        (r'Kingdom of France|Duchy of (Aquitaine|Gascony|Burgundy|Brittany)|County of (Blôis|Toulouse|Anjou|Champagne|Maine|Flanders|Vermandois|Nevers|Vexin|Rouergue)',980,1100,'France'),
        (r'Duchy of Normandy',1000,1100,'France'),(r'Duchy of Normandy',900,999,'Normans'),(r'Duchy of Brittany',900,979,'Kingdom of Brittany'),
        (r'Kingdom of (Arles|Lower Burgundy)|Upper Burgundy|Lower Burgundy',870,1100,'Burgundy'),(r'Kingdom of England|Norman England',930,1100,'England'),
        (r'Brythons|Kingdom of (Gwynedd|Powys|Deheubarth|Seisyllwg)',750,1100,'Wales'),(r'Breton Kingdoms',750,1100,'Kingdom of Brittany'),
        (r'Taifa of .*',1010,1100,'Taifas'),(r'(Principality|Kingdom) of Hungary',900,1100,'Hungary'),(r'Icelandic Commonwealth',930,1100,'Iceland'),(r'Norse Greenland',980,1100,'Greenland')]
# Names of regions and peoples without borders: first and last year, English, German, position.
PROVINCES='''750|1100|Jutland|Jütland|9.2,56.0
750|1100|Scania|Schonen|13.6,55.9
750|1100|Viken|Viken|10.8,59.6
750|1100|Vestland|Vestland|6.4,60.7
750|1100|Trøndelag|Trøndelag|10.6,63.9
750|1100|Hålogaland|Hålogaland|14.8,67.1
750|1100|Svealand|Svealand|16.6,59.9
750|1100|Götaland|Götaland|14.3,57.9
750|1100|Gotland|Gotland|18.5,57.45
750|1100|Sámi|Samen|21.5,67.8
750|1100|Finns|Finnen|24.3,61.6
750|1100|Bjarmaland|Bjarmaland|40.5,63.8
750|1100|Estonians|Esten|25.6,58.7
750|1100|Curonians|Kuren|21.9,56.9
750|1100|Prussians|Prußen|21,54.2
750|1100|Shetland|Shetland|-1.3,60.45
750|1100|Orkney|Orkney|-3,58.95
750|1100|Hebrides|Hebriden|-7,57.6
750|1100|Faroe Islands|Färöer|-7,62.2
980|1100|Eastern Settlement|Ostsiedlung|-45.6,60.7
1000|1100|Western Settlement|Westsiedlung|-50.4,64.4
1000|1030|Vinland|Vinland|-56,50.6
840|900|Rus'|Rus|32.5,58.9'''
SORTS={'p':['Trading place or town','Handelsplatz oder Stadt'],'R':['Ring fort','Ringburg'],'f':['Fort, camp or other earthwork','Burg, Lager oder anderes Bauwerk'],'S':['Ship burial or other grave','Schiffsgrab oder anderes Grab'],
       'U':['Rune stone or runic inscription','Runenstein oder Runeninschrift'],'A':['Assembly place (thing)','Versammlungsplatz (Thing)'],'h':['Farm or seat of a chieftain','Hof oder Sitz eines Anführers'],'o':['Hoard','Hortfund'],
       't':['Monastery or church','Kloster oder Kirche'],'':['Town','Stadt']}

def prepare():
    """Cut the land for this map and give the realms their names here."""
    empires.prepare()
    empires.LAND=unary_union([shape(f['geometry']).buffer(0).intersection(WINDOW.buffer(1)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    crusades.WINDOW=WINDOW;crusades.OWN=REALMS;crusades.PROVINCES=PROVINCES
    # Neighbours are drawn more coarsely, to keep the file small.
    crusades.LINE=.045
    crusades.rings=lambda area,within,unit,least:rings(area,.03 if within==.03 else .015,unit,max(least,.02 if within==.03 else .004))
    KNOWN.update(NEIGHBOURS)
    old=lambda name,year:unary_union([shapely.make_valid(shape(g)) for p,g in empires.FEATURES if p['Name']==name and p['FromYear']<=year<=p['ToYear']])
    denmark,norway=old('Kingdom of Denmark',1005).buffer(.05),old('Old Kingdom of Norway',1005).buffer(.05)
    west=box(-30,33,3,72)
    abroad=[('Vinland',box(-65,40,-50,57)),('Greenland',box(-60,57,-30,75)),('Iceland',box(-26,62.8,-12,68)),('Ladoga',box(27,54,45,63)),
            ('Frisia',box(3,51,8.5,54)),('Normans',box(-.6,48.5,2.5,50.5)),('Brittany',box(-6,46.5,-.6,49.2)),('Ports',box(-11,51,-5.6,53.8))]
    def neighbour(name,area,year):
        if name=='Scandinavian minor kingdoms':
            rest=area.difference(denmark)
            return [('Danes' if year<936 else 'Kingdom of Denmark',area.intersection(denmark)),('Norwegians',rest.intersection(norway)),('Svear',rest.difference(norway))]
        if name=='Viking settlements':
            # Wolin was a Slavic town with Norse traders, whatever the sagas tell of Jomsborg.
            out=[];area=area.difference(box(13.5,53,16,55))
            for label,where in abroad:out.append((label,area.intersection(where)));area=area.difference(where)
            # What is left in the Baltic are single ports, and in the north the Lofoten Islands.
            return [*out,('Isles',area.intersection(west)),('Norwegians' if year<1000 else 'North Sea Empire' if year==1030 else 'Old Kingdom of Norway',area.intersection(box(3,62,40,72)))]
        if name=='Old Kingdom of Norway':
            return [('Isles',area.intersection(west)),(name,area.difference(west))]
        # Outside the north of England the kings of Wessex had won back the Danelaw by 918.
        if name=='Danelaw' and year>=918:name='Jorvik'
        # Lands of the French counts that the source lists on their own.
        if year<980 and any(re.search(pattern,name) for pattern,en,de in empires.JOIN if en=='France'):name='West Franks' if year>843 else 'Kingdom of the Franks'
        # The source carries the western Franks as far as Iceland for some years.
        if name=='West Franks':area=area.intersection(box(-6,41,12,52.5))
        for pattern,first,last,realm in JOINED:
            if first<=year<=last and re.fullmatch(pattern,name):return [(realm,area)]
        return [(name,area)]
    crusades.neighbour=neighbour

def places():
    out=[]
    for row in (crusades.root/'data/viking-places.txt').read_text().splitlines():
        if not row or row[0]=='#':continue
        rank,name,later,where,kind,years,page,date,*note=row.split('|')
        two=lambda text:(text.split('~')+[''])[:2]
        page='https://lex.dk/'+page[2:] if page[:2]=='L:' else page
        first,last=map(int,years.split('-'));dates=[]
        if date:
            about=int(date[1]=='c');year=int(date[1+about:])
            # A grave, a stone or a hoard dates from a year, it was not founded.
            dates=[['d' if kind and kind in 'SUo' else date[0],year,9,about,page]]
        out.append([int(rank),*at(where),*two(name),*two(later),kind,first,last,[dates,['',0,0,''],SORTS[kind],[*note,page]]])
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    out=crusades.root/'public/vikings';out.mkdir(exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(name,(out/(name+'.json')).stat().st_size//1024,'KB')

if __name__=='__main__':
    listed=places()
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(crusades.period,PERIODS))
    prepare()
    land=empires.LAND.intersection(WINDOW)
    lands=share(done)
    lands['shapes']=coarse(lands['shapes'],5)
    save('map',dict(land=rings(land,.02,1000,.0015),**lands,places=listed))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
