#!/usr/bin/env python3
"""Build the maps of the Persian empires, 700 BCE to 1925, and of the Seleucid Empire, 312 to 64 BCE. Needs shapely 2.1.

Usage: python3 scripts/iran.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson  Natural Earth (public domain)

Run scripts/asia.py first and use SOURCES/fine, or the borders are coarse.

It writes public/iran and public/seleucids in the format of scripts/empires.py, with the outlines in a list of their own and YEAR.json for close views. From 550 to 300 BCE the realms are
those that scripts/persia.py corrects for the map of Persia and Alexander, so that both maps agree.
"""
import collections,gzip,json,multiprocessing,re,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString,Point,box,shape
from shapely.ops import linemerge,polygonize,unary_union
import empires,persia,russia
from borders import common,cut
from empires import at,pack,parts
from realms import coarse,fine

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
WINDOW=box(18.7,8,90,49)
# Year of the borders and the first and last year for which they are shown.
PERIODS={'iran':[(-650,-700,-626),(-550,-625,-548),(-540,-547,-540),(-530,-539,-526),(-520,-525,-514),(-500,-513,-480),(-450,-479,-405),(-380,-404,-344),(-336,-343,-335),
    (-332,-334,-331),(-323,-330,-322),(-303,-321,-302),(-270,-301,-247),(-238,-246,-199),(-185,-198,-148),(-140,-147,-130),(-115,-129,-96),(-90,-95,-84),(-75,-83,-64),(-55,-63,-30),
    (20,-29,113),(116,114,117),(150,118,197),(205,198,223),(225,224,237),(245,238,259),(270,260,297),(310,298,362),(395,363,438),(450,439,484),(500,485,538),(545,539,560),(570,561,590),(600,591,611),(620,612,628),(631,629,636),
    (645,637,650),(700,651,749),(780,750,869),(885,870,899),(905,900,931),(950,932,960),(985,961,998),(1010,999,1037),(1050,1038,1054),(1080,1055,1140),(1180,1141,1193),(1214,1194,1220),(1232,1221,1255),(1300,1256,1335),
    (1360,1336,1379),(1400,1380,1405),(1430,1406,1452),(1465,1453,1467),(1480,1468,1500),(1505,1501,1509),(1512,1510,1514),(1545,1515,1577),(1595,1578,1602),(1615,1603,1622),(1630,1623,1637),(1660,1638,1721),(1724,1722,1726),
    (1728,1727,1729),(1735,1730,1735),(1740,1736,1747),(1755,1748,1762),(1775,1763,1793),(1800,1794,1812),(1820,1813,1827),(1840,1828,1880),(1900,1881,1925)],
  'seleucids':[(-303,-312,-302),(-300,-301,-282),(-281,-281,-280),(-270,-279,-247),(-238,-246,-219),(-217,-218,-217),(-205,-216,-199),(-195,-198,-189),(-185,-188,-148),(-146,-147,-142),(-140,-141,-130),(-115,-129,-96),(-90,-95,-84),(-75,-83,-70),(-65,-69,-64)]}
# Name in the source or in persia.py, English, German and class. Other names come from the maps of Byzantium and Russia.
# Persia: 1 Persian empire, 2 Iranian dynasty or kingdom, 3 other rulers of Iran, 4 dependent kingdom, 0 neighbour.
IRAN='''Neo-Assyrian Empire|Assyria|Assyrien|3
Assyrian Egypt|Assyria|Assyrien|3
Elam|Elam|Elam|2
Media|Media|Medien|1
Persis|Persis|Persis|2
Persian Empire|Persian Empire|Persisches Reich|1
Empire of Alexander|Empire of Alexander|Alexanderreich|3
Seleucus|Seleucus|Seleukos|3
Seleucid Empire|Seleucid Empire|Seleukidenreich|3
Atropatene|Atropatene|Atropatene|2
Parthian Empire|Parthian Empire|Partherreich|1
Sasanian Empire|Sasanian Empire|Sassanidenreich|1
Indo-Sasanian Empire|Kushano-Sasanians|Kuschano-Sassaniden|4
Lakhmid Kingdom|Lakhmids|Lachmiden|4
Rashidun Caliphate|Caliphate|Kalifat|3
Umayyad Caliphate|Umayyad Caliphate|Kalifat der Umayyaden|3
Abbasid Caliphate|Abbasid Caliphate|Kalifat der Abbasiden|3
Dabuyid Dynasty|Tabaristan|Tabaristan|2
Zaydi Alid dynasties|Alids of Tabaristan|Aliden von Tabaristan|2
Saffarid Dynasty|Saffarids|Saffariden|2
Samanid Empire|Samanids|Samaniden|2
Sajid Dynasty|Sajids|Sadschiden|2
Ziyarid Dynasty|Ziyarids|Ziyariden|2
Buyid Dynasty|Buyids|Buyiden|2
Abbasid Caliphate/Buyid Dynasty|Buyids|Buyiden|2
Ghaznavid Empire|Ghaznavids|Ghaznawiden|3
Great Seljuk Empire|Great Seljuks|Großseldschuken|3
Ghurid Dynasty|Ghurids|Ghuriden|2
Khwarezmid Dynasty|Khwarazm|Choresmien|3
Khwarezmid Empire|Empire of Khwarazm|Reich von Choresmien|3
Mongol Empire|Mongol Empire|Mongolenreich|3
Ilkhanate|Ilkhanate|Ilchanat|3
Jalayirid Sultanate|Jalayirids|Dschalairiden|3
Chobanids|Chobanids|Tschobaniden|3
Muzaffarids|Muzaffarids|Muzaffariden|2
Injuids|Injuids|Indschuiden|2
Sarbadars|Sarbadars|Sarbadaren|2
Kartids|Karts of Herat|Kartiden von Herat|2
Timurid Empire|Timurids|Timuriden|3
Qara Qoyunlu|Qara Qoyunlu|Qara Qoyunlu|3
Aq Qoyunlu|Aq Qoyunlu|Aq Qoyunlu|3
Safavid Dynasty|Safavid Empire|Safawidenreich|1
Hotaki Dynasty|Hotaki Afghans|Hotaki-Afghanen|3
Afsharid Iran|Empire of Nader Shah|Reich Nadir Schahs|1
Zand Dynasty|Zand Persia|Persien der Zand|1
Qajar Dynasty|Persia of the Qajars|Persien der Kadscharen|1'''
# Seleucids: 1 the empire, 2 lands that broke away, 3 Ptolemies, 4 other successors of Alexander, 5 Rome, 0 neighbour.
SELEUCIDS='''Seleucus|Seleucus|Seleukos|1
Seleucid Empire|Seleucid Empire|Seleukidenreich|1
Parthian Empire|Parthians|Parther|2
Bactria|Bactria|Baktrien|2
Pergamon|Pergamon|Pergamon|2
Judaea|Judaea|Judäa|2
Sophene|Sophene|Sophene|2
Ptolemy|Ptolemy|Ptolemaios|3
Ptolemaic Kingdom|Ptolemaic Kingdom|Ptolemäerreich|3
Antigonus|Antigonus|Antigonos|4
Cassander|Cassander|Kassandros|4
Lysimachus|Lysimachus|Lysimachos|4
Macedon|Macedon|Makedonien|4
Rome|Rome|Rom|5'''
# Neighbours that no other map names.
OTHERS='''Babylonia|Babylonia|Babylonien
Kingdom of Urartu|Urartu|Urartu
Kingdom of Armenia|Armenia|Armenien
Caucasian Albania|Caucasian Albania|Kaukasisches Albanien
Kingdom of Kush|Kush|Kusch
Kushan Empire|Kushans|Kuschan
Western Kushans|Kushans|Kuschan
Xionites|Chionites|Chioniten
Hephthalites|Hephthalites|Hephthaliten
Gupta Empire|Gupta Empire|Gupta-Reich
Oghuz Turks|Oghuz|Ogusen
Greek City-States|Greek states|Griechische Staaten
Scythia|Scythians|Skythen
Himyarite Kingdom|Himyar|Himjar
Kingdom of Axum|Aksum|Aksum
Indo-Parthians|Indo-Parthians|Indo-Parther
Indo-Scythians|Sakas|Saken
Kidarites|Kidarites|Kidariten
Turk Shahis|Turk Shahis|Turk-Schahi
Satavahana Dynasty|Satavahanas|Satavahana
Hamdanid Emirates|Hamdanids|Hamdaniden
Seljuk Dynasty|Seljuks|Seldschuken
Gurjara-Pratihara Dynasty|Pratiharas|Pratihara
Tughlaq Dynasty|Sultanate of Delhi|Sultanat von Delhi
Khalji Dynasty|Sultanate of Delhi|Sultanat von Delhi
Mamluk Dynasty|Sultanate of Delhi|Sultanat von Delhi
Maratha Empire|Marathas|Marathen
Sultanate of Oman|Oman|Oman
Yarubid Dynasty|Oman|Oman
Tibet|Tibet|Tibet
Kara-Khanids|Karakhanids|Karachaniden
Western Karakhanid Khanate|Karakhanids|Karachaniden
Kara-Khitans|Qara Khitai|Kara Kitai
Delhi Sultanate|Sultanate of Delhi|Sultanat von Delhi
Chagatai Khanate|Chagatai Khanate|Tschagatai-Khanat
White Horde|White Horde|Weiße Horde
Mughal Empire|Mughal Empire|Mogulreich
Shaybanids|Uzbeks|Usbeken
Emirate of Diriyah|Saudi state|Saudischer Staat
Emirate of Nejd|Nejd|Nadschd
British East India Company|British India|Britisch-Indien
British Raj|British India|Britisch-Indien
Maratha Confederacy|Marathas|Marathen
Sikh Empire|Sikh Empire|Sikh-Reich
Hunnic Empire|Huns|Hunnen
Ghassanids|Ghassanids|Ghassaniden
Union of Soviet Socialist Republics|Soviet Union|Sowjetunion
Republic of Turkey|Turkey|Türkei'''
CLASSES={folder:{r[0]:(r[1],r[2],int(r[3])) for r in (l.split('|') for l in text.splitlines())} for folder,text in (('iran',IRAN),('seleucids',SELEUCIDS))}
NEAR={r[0]:(r[1],r[2],0) for r in (l.split('|') for l in OTHERS.splitlines())}
# Lands shown as names only: first and last year, English, German, position.
PROVINCES='''-700|-548|Media|Medien|48.9,35.3
-700|-548|Persis|Persis|52.8,29.6
-700|-548|Parthia|Parthien|57,36.6
-547|-30|Media|Medien|49.4,34.9
-547|638|Persis|Persis|53.2,29.6
-539|650|Babylonia|Babylonien|45,32.2
-547|-331|Assyria|Assyrien|43,35.9
-547|-303|Lydia|Lydien|28.4,38.6
-547|-303|Cappadocia|Kappadokien|35.3,38.9
-547|-331|Armenia|Armenien|42.5,39.5
-525|-450|Egypt|Ägypten|30.6,28.4
-336|-332|Egypt|Ägypten|30.6,28.4
-539|-64|Syria|Syrien|37.2,34.9
-547|-300|Parthia|Parthien|56.5,36.4
-547|-140|Bactria|Baktrien|66.6,36.2
-547|-300|Sogdia|Sogdien|66.6,39.4
-547|-140|Arachosia|Arachosien|65.9,31.9
-547|-140|Gedrosia|Gedrosien|62.6,26.7
-547|600|Carmania|Karmanien|57.6,29.3
-330|-64|Mesopotamia|Mesopotamien|40.6,36.1
-195|-140|Coele Syria|Koilesyrien|36,33.2
-281|-195|Phrygia|Phrygien|30.9,39
-55|205|Media|Medien|49.4,34.9
-55|205|Hyrcania|Hyrkanien|54.3,37
-55|600|Margiana|Margiane|62,37.9
-55|600|Sakastan|Sakastan|61.6,31.2
245|636|Media|Medien|49.4,34.9
245|636|Asoristan|Asoristan|44.4,33.4
245|636|Khorasan|Chorasan|59,35.8
245|636|Adurbadagan|Adurbadagan|46.8,37.6
570|631|Yemen|Jemen|45,15.4
645|1510|Fars|Fars|53,29.3
645|1240|Jibal|Dschibal|49.4,34.6
645|1500|Khorasan|Chorasan|59.4,35.4
645|1500|Azerbaijan|Aserbaidschan|47,37.7
645|1500|Kerman|Kerman|57.4,29.6
645|1500|Sistan|Sistan|61.6,31
700|1240|Iraq|Irak|44.6,32.6
1512|1930|Fars|Fars|53,29.3
1512|1930|Khorasan|Chorasan|58.6,35
1512|1930|Azerbaijan|Aserbaidschan|46.8,37.6
1512|1930|Kerman|Kerman|57.4,29.6
1512|1930|Khuzestan|Chusistan|49,31.3
1512|1820|Shirvan|Schirwan|48.4,40.6
1545|1755|Gilan|Gilan|49.7,37.1
1630|1630|Iraq|Irak|44.6,32.6'''
# Rank, English, German, other name in English and German, position, kind (c capital at some time, f fortress), first and last year on the map.
TOWNS='''0|Ecbatana|Ekbatana|Hamadan||48.516,34.798|c||636
1|Hamadan||Ecbatana|Ekbatana|48.516,34.798||637|
0|Persepolis||||52.891,29.935|c|-518|-300
0|Susa||||48.248,32.19|c||1200
0|Babylon||||44.42,32.54|c||50
0|Pasargadae|Pasargadai|||53.179,30.194|c|-546|-300
0|Nineveh|Ninive|||43.162,36.358|c||-612
0|Ctesiphon|Ktesiphon|||44.581,33.094|c|-140|700
0|Seleucia on the Tigris|Seleukeia am Tigris|||44.522,33.094|c|-305|165
0|Antioch|Antiochia|Antakya||36.16,36.2|c|-300|
0|Baghdad|Bagdad|||44.4,33.34|c|762|
0|Isfahan||Gabae|Gabai|51.67,32.66|c|224|
0|Tehran|Teheran|||51.42,35.69|c|1220|
0|Tabriz|Täbris|||46.29,38.08|c|700|
0|Shiraz|Schiras|||52.54,29.61|c|693|
0|Mashhad|Maschhad|||59.61,36.29|c|823|
0|Constantinople|Konstantinopel|Istanbul||28.97,41.01||330|
1|Hatra||||42.72,35.588|f|50|363
1|Rhagae|Rhagai|Ray|Rey|51.44,35.59|||650
1|Ray|Rey|Rhagae|Rhagai|51.44,35.59|c|651|1220
1|Hecatompylos|Hekatompylos|||54.04,35.96|c|-330|850
1|Nisa||||58.198,37.965|c|-171|224
1|Merv|Merw|||62.19,37.66||-540|1794
1|Bactra|Baktra|Balkh|Balch|66.897,36.759|||650
1|Balkh|Balch|Bactra|Baktra|66.897,36.759||651|1900
1|Maracanda|Marakanda|Samarkand||66.98,39.67|||650
1|Samarkand||Maracanda|Marakanda|66.98,39.67|c|651|
1|Bukhara|Buchara|||64.42,39.77|c|500|
1|Sardis|Sardes|||28.04,38.488|||616
1|Memphis||||31.255,29.849|||641
1|Alexandria||||29.906,31.196||-331|
1|Istakhr|Istachr|||52.909,29.981|c|-200|1000
1|Ardashir-Khwarrah (Gur)|Ardaschir-Chwarrah (Gur)|Firuzabad||52.53,28.85|c|215|900
1|Bishapur|Bischapur|||51.571,29.778|c|260|1000
1|Gundeshapur|Gundischapur|||48.515,32.283||260|1100
1|Nishapur|Nischapur|||58.83,36.17||270|
1|Kerman||||57.08,30.29||240|
1|Yazd||||54.369,31.897||440|
1|Qazvin|Qaswin|||50.004,36.268|c|260|
1|Ardabil||||48.293,38.251||500|
1|Herat||Alexandria in Aria|Alexandria in Areia|62.19,34.345|||
1|Kandahar||Alexandria in Arachosia|Alexandria in Arachosien|65.7,31.61|f|-330|
1|Zaranj|Zarandsch|||61.86,30.95|c|-200|1400
1|Ghazni||||68.418,33.553|c|680|
1|Kabul||||69.175,34.53||400|
1|Maragha||||46.24,37.39|c|720|
1|Soltaniyeh|Soltanije|||48.8,36.43|c|1305|1600
1|Takht-e Soleyman|Tacht-e Soleiman|Ganzak||47.235,36.604||450|1300
1|Hormuz|Hormus|||56.451,27.095|f|1300|1700
1|Bandar Abbas||||56.28,27.18||1622|
1|Bushehr|Buschehr|||50.84,28.97||1734|
1|Tiflis||Tbilisi||44.8,41.69||480|
1|Erivan|Eriwan|Yerevan|Jerewan|44.51,40.18|f|1500|
1|Artaxata||||44.575,39.885|c|-185|400
1|Tyre|Tyros|||35.2,33.27|||
1|Damascus|Damaskus|||36.309,33.512|||
1|Jerusalem||||35.23,31.78|||
1|Delhi||||77.23,28.65||1060|
1|Tus|Tus|||59.52,36.48|||1389
1|Gurganj|Gurgandsch|||59.14,42.32|c|700|1390
2|Bisotun|Bisutun|||47.435,34.39||-520|
2|Kermanshah|Kermanschah|||47.07,34.32||390|
2|Dura-Europos||||40.73,34.747|f|-303|256
2|Nisibis||||41.215,37.068|f||
2|Edessa||Urfa||38.787,37.149||-303|
2|Carrhae|Karrhai|Harran||39.03,36.86|||1260
2|Amida||Diyarbakır||40.24,37.91|f|300|
2|Dara||||40.95,37.18|f|506|1150
2|Hira||||44.4,31.96|c|270|700
2|Basra||||47.82,30.51||638|
2|Arbela||Erbil||44.009,36.191|||
2|Mosul|Mossul|||43.13,36.34||640|
2|Shushtar|Schuschtar|||48.857,32.045||260|
2|Ahvaz|Ahwas|||48.67,31.32||230|
2|Siraf||||52.34,27.667||360|1100
2|Lar||||54.34,27.68||1200|
2|Bam||||58.37,29.11|f|600|
2|Kashan|Kaschan|||51.44,33.98||650|
2|Qom|Ghom|||50.88,34.64||650|
2|Rasht|Rascht|||49.58,37.28||1500|
2|Sari||||53.06,36.57||650|
2|Gorgan||||55.17,37.25||450|1300
2|Astarabad||Gorgan||54.43,36.84||800|
2|Alamut||||50.586,36.445|f|860|1256
2|Damghan||||54.348,36.168||700|
2|Urmia||||45.07,37.55||650|
2|Khoy|Choi|||44.95,38.55||650|
2|Ganja|Gandscha|||46.36,40.68|f|860|
2|Shamakhi|Schemacha|||48.64,40.63|c|700|
2|Baku||||49.84,40.37||900|
2|Derbent||||48.29,42.06|f|450|
2|Shusha|Schuscha|||46.75,39.76|f|1750|
2|Taxila||||72.82,33.745|||500
2|Begram||||69.31,34.98||-329|300
2|Ai Khanoum||||69.408,37.165||-300|-145
2|Peshawar|Peschawar|||71.58,34.01||100|
2|Lahore||||74.32,31.57||1000|
2|Khiva|Chiwa|||60.36,41.38||1000|
2|Panjikent|Pandschikent|||67.62,39.49||450|770
2|Apamea|Apameia|||36.4,35.42||-300|1150
2|Seleucia Pieria|Seleukeia Pieria|||35.93,36.12||-300|500
2|Laodicea|Laodikeia|Latakia||35.777,35.519||-300|
2|Apamea in Phrygia|Apameia in Phrygien|||30.17,38.07||-275|600
2|Pergamon||||27.184,39.132||-399|700
2|Ephesus|Ephesos|||27.341,37.941|||600
2|Gordion||||31.995,39.655|||-180
2|Miletus|Milet|||27.278,37.53|||600
2|Gaza||||34.45,31.5|||
2|Palmyra||||38.268,34.551|||750
2|Aleppo||Beroea|Beroia|37.16,36.2|||
2|Zeugma||||37.87,37.058||-300|500
2|Charax||||47.58,30.89||-324|900
2|Uruk||||45.639,31.323|||300
2|Trebizond|Trapezunt|||39.72,41|||
2|Kars||||43.09,40.61|f|900|
2|Erzurum||Theodosiopolis||41.28,39.91|f|420|
2|Van||||43.34,38.5|f||
2|Sanaa||||44.215,15.354||200|
2|Aden||||45.033,12.785|||'''

def label(folder,name,year):
    if folder=='iran':
        # Armenia had kings from the Parthian royal house, and later Persia appointed the rulers of eastern Georgia.
        if name in('Kingdom of Armenia','Armenia') and 118<=year<=390:return 'Armenia','Armenien',4
        if name=='Caucasian Albania' and 260<=year<=600:return 'Caucasian Albania','Kaukasisches Albanien',4
        if name in('Kingdom of Kartli','Kingdom of Kakheti') and 1555<=year<=1747:return 'Georgia','Georgien',4
    if folder=='seleucids' and name=='Armenia' and year>=-189:return 'Armenia','Armenien',2
    found=CLASSES[folder].get(name) or NEAR.get(name)
    if found:return found
    if name in empires.KNOWN:return (*empires.KNOWN[name][:2],0)
    return next(((en,de,0) for pattern,en,de,_ in russia.RULES if pattern.fullmatch(name)),None) \
        or next(((en,de,0) for pattern,en,de in empires.JOIN if re.search(pattern,name)),(name,'',9))

def ancient(year):
    """Realms between 560 and 30 BCE as name, English, German and area, from the tables of persia.py."""
    if year<=-300:return [(en,en,de,area) for first,last,_,realms in persia.states if first<=year<=last for (en,de,_),area in realms]
    return [(en,en,de,persia.src(year,name)) for (en,de,_),name in [*[((en,de,t),n) for en,de,t,n in persia.SMALL],*persia.names]
        if any(a<=year<=b for a,b,_ in persia.records.get(name,[]))]
def smooth(line):
    if fine(line):return line
    points=np.array(line.simplify(.09).coords)
    for _ in range(2):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
def rings(g,tolerance,unit,least):
    # Long straight edges get points in between, because the globe joins two points by a straight line.
    return [pack(r.segmentize(2).coords,unit) for p in parts(g.simplify(tolerance)) if p.area>least for r in [p.exterior,*(i for i in p.interiors if shapely.Polygon(i).area>least)]]

FEATURES=LAND=None
def prepare():
    global FEATURES,LAND
    years={y for rows in PERIODS.values() for y,*_ in rows}
    FEATURES=[(f['properties'],f['geometry']) for f in json.load(open(source/'cliopatria.geojson'))['features'] if f['properties']['Type']=='POLITY' and f['properties']['Name'][0]!='('
        and any(f['properties']['FromYear']<=y<=f['properties']['ToYear'] and (y<-560 or y>-30) for y in years)]
    LAND=unary_union([shape(f['geometry']).buffer(0).intersection(WINDOW) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])

def period(job):
    folder,(year,first,last)=job
    found=collections.defaultdict(list)
    def add(name,area,en=None,de=None):
        area=shapely.make_valid(area).intersection(WINDOW)
        if area.is_empty:return
        names=label(folder,name,year)
        if names[2]==9 and en:names=en,de,0
        found[names].append(area)
    if -560<=year<=-30:
        for name,en,de,area in ancient(year):add(name,area,en,de)
    else:
        for p,g in FEATURES:
            if p['FromYear']<=year<=p['ToYear']:add(p['Name'],shape(g))
    areas,used=[],None
    # In the tables of persia.py the first realm that claims an area keeps it, elsewhere the smallest.
    order=list(found.items()) if -560<=year<=-300 else sorted(found.items(),key=lambda s:sum(a.area for a in s[1]))
    for name,shapes in order:
        area=unary_union([s.buffer(.004) for s in shapes]).buffer(0)
        if used:area=area.difference(used)
        used=unary_union([used,area]) if used else area
        areas.append([name,area])
    # Carry each area out to sea and over the strip of land the general coast of the source leaves free.
    open_=unary_union([WINDOW.difference(LAND),LAND.boundary.simplify(.03).buffer(.16,quad_segs=1)]).difference(used)
    for entry in areas:
        gain=entry[1].buffer(.4,quad_segs=2).intersection(open_)
        open_=open_.difference(gain)
        entry[1]=entry[1].union(gain).buffer(.003,quad_segs=1).buffer(-.003,quad_segs=1)
    # Round the borders, which the source draws as steps of its grid.
    net=unary_union([a.boundary for _,a in areas])
    arcs=[smooth(l) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas];shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        inside=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
        if owner is not None and cell.area>.004:cells[owner].append(cell)
    done,rows=[],[]
    kept=[(name,unary_union(c)) for (name,_),c in zip(areas,cells) if c]
    exact=shapely.coverage_simplify([a for _,a in kept],.008)
    for (name,area),sharp in zip(kept,exact):
        near=area.buffer(.08)
        taken=collections.Counter(t for t,a in done if a.intersects(near))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=name
        shown=max(parts(area.intersection(LAND)),key=lambda p:p.area,default=None)
        if shown is None:continue
        if kind==9 or shown.area<(.1 if kind else .9):en=de=''
        # Whole hundredths of a degree keep the file small.
        # The middle of the widest place keeps the name on land.
        spot=shapely.maximum_inscribed_circle(shown.simplify(.05),tolerance=.1).coords[0]
        rows.append([en,de,round(spot[0],2),round(spot[1],2),0 if kind==9 else kind,shade,rings(area,.075,100,.02),rings(sharp,0,1000,.0005)])
    rows.sort(key=lambda r:r[4])
    names=[[en,de,*at(where)] for start,end,en,de,where in (l.split('|') for l in PROVINCES.splitlines()) if int(start)<=year<=int(end)]
    arcs,refs=cut([r for row in rows for r in row[7]])
    refs=iter(refs)
    save(folder,str(year),dict(lines=arcs,realms=[[next(refs) for _ in row.pop()] for row in rows]))
    print(folder,year,', '.join(f'{r[0]}:{r[4]}' for r in rows if r[4]),'| near:',', '.join(r[0] for r in rows if not r[4] and r[0]),'| no name:',', '.join(sorted(l[0] for l,_ in areas if l[2]==9)),flush=True)
    return dict(year=year,first=first,last=last,realms=rows,provinces=names)

def share(periods):
    """Outlines that stay the same from one date to another stand in the file once, in 1/100 degree. The realms hold their numbers."""
    known={}
    for p in periods:
        for r in p['realms']: r[6]=[known.setdefault(tuple(ring),len(known)) for ring in r[6]]
    return dict(shapes=[list(ring) for ring in known],periods=periods)

def save(folder,name,data):
    out=root/'public'/folder;out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(folder,name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')

if __name__=='__main__':
    prepare()
    jobs=[(f,p) for f in PERIODS for p in PERIODS[f]]
    for f in PERIODS:assert all(a[2]+1==b[1] for a,b in zip(PERIODS[f],PERIODS[f][1:])),f
    # The workers share what was read.
    with ProcessPoolExecutor(4,mp_context=multiprocessing.get_context('fork')) as pool:done=list(pool.map(period,jobs))
    towns=[]
    for row in TOWNS.splitlines():
        rank,en,de,other,anders,where,kind,since,until=row.split('|')
        towns.append((int(rank),*at(where),en,de,other,anders,kind,int(since or -3000),int(until or 3000)))
    land=dict(land=rings(LAND,.02,1000,.0015))
    fine=dict(land=rings(LAND,.002,10000,.0001))
    for folder in PERIODS:
        first,last=PERIODS[folder][0][1],PERIODS[folder][-1][2]
        shared=share([d for (f,_),d in zip(jobs,done) if f==folder])
        shared['shapes']=coarse(shared['shapes'],2)
        save(folder,'map',dict(**land,**shared,places=[list(t) for t in towns if t[8]<=last and t[9]>=first]))
        save(folder,'detail',fine)
        common(root/'public'/folder,.01)
