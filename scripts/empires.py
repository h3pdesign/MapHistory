#!/usr/bin/env python3
"""Build the vector maps of Byzantium, the Ottoman Empire and Constantinople. Needs shapely and pyarrow.

Usage: python3 scripts/empires.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson  Natural Earth (public domain)
  ov/                  building and infrastructure as .parquet for 28.88-29.08° E and 40.96-41.1° N from
                       Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL)

It writes public/byzantium, public/ottoman and public/constantinople. The first two hold the land once and
the realms of each period. The viewer cuts the realms at the coast, so they reach a little into the sea.
"""
import collections,gzip,json,re,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.affinity
from shapely.geometry import LineString,Point,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])

# Year of the borders and the first and last year for which they are shown.
WINDOW={'byzantium':box(-7,26,50,50),'ottoman':box(-2,12,56,53)}
PERIODS={
    'byzantium':[(390,330,394),(450,395,526),(565,527,602),(620,603,629),(700,630,716),(780,717,866),(1025,867,1070),(1095,1071,1117),
                 (1170,1118,1203),(1214,1204,1260),(1280,1261,1329),(1355,1330,1379),(1400,1380,1429),(1452,1430,1453)],
    'ottoman':[(1330,1299,1345),(1355,1346,1370),(1389,1371,1395),(1400,1396,1402),(1405,1403,1429),(1451,1430,1452),(1481,1453,1511),(1520,1512,1525),
               (1566,1526,1589),(1639,1590,1671),(1683,1672,1698),(1699,1699,1699)]}
# Realms joined into one area: pattern in the source, English and German name.
JOIN=[(r'Taifa|Caliphate of Córdoba','Taifas','Taifas'),
      (r'Holy Roman Empire|Electorate|House of (Ascania|Luxembourg|Wittelsbach)|Margraviate|Duchy of (Bavaria|Luxembourg|Lorraine)|County of (Brabant|Holland)|Brandenburg','Holy Roman Empire','Heiliges Römisches Reich'),
      (r'County of|Duchy of (Aquitaine|Brittany|Burgundy|Gascony|Normandy)|House of (Bourbon|Valois)|Dauphiné|Free County|Kingdom of (France|Arles)|Angevin Empire','France','Frankreich'),
      (r"Kievan Rus|Principality of (Chernigov|Halych|Kiev|Peremyshl|Pereyaslavl|Ryazan|Smolensk|Terebovlia|Turov|Volhynia|Galicia)|Volhynia",'Rus’ principalities','Fürstentümer der Rus'),
      (r'Duch(y|ies) of (Poland|Greater|Masovia|Opole|Sandomierz|Silesia|Wroc)|Duchy of Kraków|Kingdom of Poland','Poland','Polen'),
      (r'Giudicato','Sardinia','Sardinien'),
      (r'Kingdom of (Castile|León|Navarre|Asturias)|Crown of Castile','Castile','Kastilien'),(r'(Kingdom|Crown) of Aragon','Aragon','Aragón'),
      (r'Kingdom of Spain|Iberian Union|Spanish Empire','Spain','Spanien'),(r'(House|Duchy) of Savoy','Savoy','Savoyen'),
      (r'Habsburg','Habsburg lands','Habsburger Länder'),(r'Kingdom of (Imereti|Kakheti|Kartli)|Mingrelia|Guria|Abkhazia|Samtskhe|Kingdom of Georgia|^Georgia|Principality of Iberia','Georgia','Georgien'),
      (r'Lazica','Lazica','Lasika'),(r'Umayyad','Umayyad Caliphate','Kalifat der Umayyaden'),(r'Abbasid','Abbasid Caliphate','Kalifat der Abbasiden'),
      (r'Mongol Empire|Ilkhanate','Mongols (Ilkhanate)','Mongolen (Ilchane)'),(r'Republic of Florence|Tuscany','Florence','Florenz'),(r'Kingdom of Vaspurakan|Bagratid','Armenia','Armenien')]
# Name in the source, English, German and class: 0 neighbour, 1 Byzantium, 2 Byzantine successor,
# 3 crusader state, 4 Ottomans, 5 land that paid tribute to the Ottomans.
NAMES='''Roman Empire|Roman Empire|Römisches Reich|1
Eastern Roman Empire|Eastern Roman Empire|Oströmisches Reich|1
Byzantine Empire|Byzantine Empire|Byzantinisches Reich|1
Nicaean Empire|Empire of Nicaea|Kaiserreich Nikaia|2
Despotate of Epirus|Epirus|Epirus|2
Despotate of Arta|Arta|Arta|2
Empire of Trebizond|Trebizond|Trapezunt|2
Latin Empire|Latin Empire|Lateinisches Kaiserreich|3
Kingdom of Thessalonica|Thessalonica|Thessalonike|3
Principality of Achaea|Achaea|Achaia|3
Duchy of Athens|Athens|Athen|3
Kingdom of Jerusalem|Jerusalem|Jerusalem|3
Principality of Antioch|Antioch|Antiochia|3
County of Tripoli|Tripoli|Tripolis|3
Ottoman Empire|Ottoman Empire|Osmanisches Reich|4
Crimean Khanate|Crimean Khanate|Khanat der Krim|5
Principality of Wallachia|Wallachia|Walachei|5
Principality of Moldavia|Moldavia|Moldau|5
Principality of Transylvania|Transylvania|Siebenbürgen|5
Eastern Hungarian Kingdom|Transylvania|Siebenbürgen|5
Principality of Upper Hungary|Upper Hungary (Thököly)|Oberungarn (Thököly)|5
Western Roman Empire|Western Roman Empire|Weströmisches Reich|0
Sasanian Empire|Sasanian Empire|Sassanidenreich|0
Hunnic Empire|Huns|Hunnen|0
Kingdom of Armenia|Armenia|Armenien|0
Caucasian Albania|Albania|Albania|0
Caucasian Iberia|Iberia|Iberien|0
Lakhmid Kingdom|Lakhmids|Lachmiden|0
Ghassanids|Ghassanids|Ghassaniden|1
Vandals|Vandals|Vandalen|0
Vandal Kingdom|Vandals|Vandalen|0
Visigothic Kingdom|Visigoths|Westgoten|0
Burgundian Kingdom|Burgundians|Burgunden|0
Kingdom of the Franks|Franks|Franken|0
Kingdom of the Gepids|Gepids|Gepiden|0
Lombards|Lombards|Langobarden|0
Kingdom of the Lombards|Lombards|Langobarden|0
Avar Khaganate|Avars|Awaren|0
Göktürk Khaganate|Western Turks|Westtürken|0
Western Göktürks|Western Turks|Westtürken|0
Bavarians|Bavarians|Baiern|0
Khazaria|Khazars|Chasaren|0
First Bulgarian Empire|Bulgaria|Bulgarien|0
Second Bulgarian Empire|Bulgaria|Bulgarien|0
Aquitaine|Aquitaine|Aquitanien|0
Duchy of Benevento|Benevento|Benevent|0
Emirate of Córdoba|Córdoba|Córdoba|0
Rustamid Dynasty|Rustamids|Rustamiden|0
Papal States|Papal States|Kirchenstaat|0
Principality of Serbia|Serbia|Serbien|0
Grand Principality of Serbia|Serbia|Serbien|0
Kingdom of Serbia|Serbia|Serbien|0
Serbian Empire|Serbian Empire|Serbisches Reich|0
Moravian Serbia|Serbia|Serbien|0
Serbian Despots|Serbia|Serbien|0
Duchy of Croatia|Croatia|Kroatien|0
Kingdom of Croatia|Croatia|Kroatien|0
Fatimid Caliphate|Fatimid Caliphate|Kalifat der Fatimiden|0
Buyid Dynasty|Buyids|Buyiden|0
Uqaylid Dynasty|Uqaylids|Uqailiden|0
Hammadid Dynasty|Hammadids|Hammadiden|0
Emirate of Sicily|Emirate of Sicily|Emirat Sizilien|0
Kingdom of Hungary|Hungary|Ungarn|0
Kimek-Kipchak confederation|Cumans|Kumanen|0
Great Seljuk Empire|Great Seljuks|Großseldschuken|0
Sultanate of Rum|Sultanate of Rum|Sultanat Rum|0
Danishmendids|Danishmendids|Danischmenden|0
Almoravid Dynasty|Almoravids|Almoraviden|0
Almohad Caliphate|Almohads|Almohaden|0
Norman Italy|Normans|Normannen|0
Kingdom of Sicily|Sicily|Sizilien|0
Armenian Kingdom of Cilicia|Cilicia|Kilikien|0
Zengid Dynasty|Zengids|Zengiden|0
Ayyubid Sultanate|Ayyubids|Ayyubiden|0
Khwarezmid Empire|Khwarezmians|Choresmier|0
Banate of Bosnia|Bosnia|Bosnien|0
Kingdom of Bosnia|Bosnia|Bosnien|0
Republic of Venice|Venice|Venedig|0
Republic of Genoa|Genoa|Genua|0
Kingdom of Cyprus|Cyprus|Zypern|0
Mamluk Sultanate|Mamluk Sultanate|Mamlukensultanat|0
Golden Horde|Golden Horde|Goldene Horde|0
Hafsid Dynasty|Hafsids|Hafsiden|0
Capetian House of Anjou|Naples|Neapel|0
Kingdom of Naples|Naples|Neapel|0
House of Anjou-Sicily|Sicily|Sizilien|0
Thessaly|Thessaly|Thessalien|2
Catalan Company|Catalans|Katalanen|0
Zayyanid Dynasty|Zayyanids|Zayyaniden|0
Marinid Sultanate|Marinids|Mariniden|0
Jalayirid Sultanate|Jalayirids|Dschalairiden|0
Chobanids|Chobanids|Tschobaniden|0
Germiyanids|Germiyan|Germiyan|0
Beylik of Karaman|Karaman|Karaman|0
Beylik of Dulkadir|Dulkadir|Dulkadir|0
Beylik of Isfendiyar|Isfendiyar|Isfendiyar|0
Beylik of Aydin|Aydin|Aydın|0
Beylik of Menteshe|Menteshe|Mentesche|0
Beylik of Saruhan|Saruhan|Saruhan|0
Beylik of Teke|Teke|Teke|0
Beylik of Hamid|Hamid|Hamid|0
Beylik of Karasi|Karasi|Karasi|0
Kastamonu|Kastamonu|Kastamonu|0
Ramadanid Emirate|Ramadan|Ramadan|0
Qara Qoyunlu|Qara Qoyunlu|Qara Qoyunlu|0
Aq Qoyunlu|Aq Qoyunlu|Aq Qoyunlu|0
Timurid Empire|Timurids|Timuriden|0
Albanian Principalities|Albania|Albanien|0
Despotate of Vidin|Vidin|Widin|0
Despotate of Dobruja|Dobruja|Dobrudscha|0
Grand Duchy of Lithuania|Lithuania|Litauen|0
House of Jagiellon|Poland–Lithuania|Polen-Litauen|0
Polish-Lithuanian Commonwealth|Poland–Lithuania|Polen-Litauen|0
Duchy of Milan|Milan|Mailand|0
Kingdom of Bohemia|Bohemia|Böhmen|0
Swiss Confederation|Swiss Confederation|Eidgenossenschaft|0
Safavid Dynasty|Safavid Iran|Safawidischer Iran|0
Astrakhan Khanate|Astrakhan|Astrachan|0
Nogai Horde|Nogais|Nogaier|0
Kalmyk Khanate|Kalmyks|Kalmücken|0
Don Cossacks|Don Cossacks|Donkosaken|0
Zaporozhian Cossacks|Zaporozhian Cossacks|Saporoger Kosaken|0
Tsardom of Russia|Russia|Russland|0
Shirvan|Shirvan|Schirwan|0
Ethiopian Empire|Ethiopia|Äthiopien|0
Funj Sultanate|Funj|Fundsch|0
Qasimids|Yemen (Qasimids)|Jemen (Qasimiden)|0
Rasulid Dynasty|Yemen (Rasulids)|Jemen (Rasuliden)|0
Tahirid Sultanate|Yemen (Tahirids)|Jemen (Tahiriden)|0
Makuria|Makuria|Makuria|0
Bani Khalid Emirate|Bani Khalid|Bani Chalid|0
Jabrids|Jabrids|Dschabriden|0'''
KNOWN={r[0]:(r[1],r[2],int(r[3])) for r in (l.split('|') for l in NAMES.splitlines())}
# The first year in which these lands count as tributaries. Before that they are neighbours.
TRIBUTE={'Crimean Khanate':1475,'Principality of Wallachia':1462,'Principality of Moldavia':1538}
# Provinces, shown as names only: period, English, German, position.
PROVINCES={'byzantium':'''780|Opsikion|Opsikion|29.9,39.9
780|Anatolikon|Anatolikon|31.6,38.3
780|Armeniakon|Armeniakon|36.3,40.3
780|Boukellarion|Bukellarion|32.4,40.5
780|Thrakesion|Thrakesion|28.2,38.5
780|Kibyrrhaiotai|Kibyrrhaioten|30.2,36.9
780|Thrace|Thrakien|27.3,41.5
780|Sicily|Sizilien|14.2,37.5
1025|Bulgaria|Bulgarien|22.3,42.3
1025|Paradounavon|Paradunavon|27,43.6
1025|Hellas|Hellas|22.6,39
1025|Peloponnese|Peloponnes|22.2,37.5
1025|Longobardia|Longobardia|16.6,40.9
1025|Anatolikon|Anatolikon|31.4,38.4
1025|Cappadocia|Kappadokien|34.7,38.5
1025|Chaldia|Chaldia|39.6,40.5
1025|Iberia|Iberien|42.2,40
1025|Vaspurakan|Vaspurakan|43.4,38.6
1025|Antioch|Antiochia|36.3,36.1
1025|Cilicia|Kilikien|35.3,37.1''','ottoman':'''1566|Rumelia|Rumelien|22.6,41.9
1566|Anatolia|Anatolien|30.4,39.4
1566|Karaman|Karaman|33.6,38.1
1566|Rum|Rum|36.8,40.1
1566|Buda|Ofen|19,46.6
1566|Temesvár|Temeschwar|21.3,45.6
1566|Damascus|Damaskus|36.4,32.6
1566|Aleppo|Aleppo|37.4,35.8
1566|Diyarbekir|Diyarbekir|40.3,37.7
1566|Erzurum|Erzurum|41,40
1566|Van|Van|43.2,38.5
1566|Baghdad|Bagdad|43.6,33
1566|Basra|Basra|47,30.7
1566|Egypt|Ägypten|30,28.6
1566|Algiers|Algier|3,35.4
1566|Tripoli|Tripolis|14,31.6
1683|Rumelia|Rumelien|22.6,41.9
1683|Bosnia|Bosnien|17.9,44.2
1683|Buda|Ofen|19,46.6
1683|Temesvár|Temeschwar|21.3,45.6
1683|Silistra|Silistra|27.6,43.6
1683|Podolia|Podolien|27.4,48.8
1683|Morea|Morea|22.2,37.5
1683|Crete|Kreta|24.9,35.25
1683|Cyprus|Zypern|33.1,35
1683|Anatolia|Anatolien|30.4,39.4
1683|Karaman|Karaman|33.6,38.1
1683|Sivas|Sivas|36.8,40.1
1683|Diyarbekir|Diyarbekir|40.3,37.7
1683|Damascus|Damaskus|36.4,32.6
1683|Aleppo|Aleppo|37.4,35.8
1683|Baghdad|Bagdad|43.6,33
1683|Basra|Basra|47,30.7
1683|Egypt|Ägypten|30,28.6
1683|Tunis|Tunis|9.4,34.9
1683|Tripoli|Tripolis|14,31.6'''}
# Rank, Greek or Latin name in English and German, Turkish or later name in English and German, position and kind:
# c capital at some time, p seat of a patriarch, f fortress. An empty German name is the same.
TOWNS='''0|Constantinople|Konstantinopel|Istanbul||28.97,41.01|c
1|Nicaea|Nikaia|İznik||29.72,40.43|c
1|Thessalonica|Thessalonike|Selanik||22.95,40.64|
1|Adrianople|Adrianopel|Edirne||26.56,41.68|c
1|Prusa||Bursa||29.06,40.18|c
1|Trebizond|Trapezunt|Trabzon||39.72,41.0|c
1|Antioch|Antiochia|Antakya||36.16,36.2|p
1|Alexandria||Alexandria||29.91,31.2|p
1|Jerusalem||Jerusalem||35.23,31.78|p
1|Rome|Rom|Rome|Rom|12.48,41.9|p
1|Ravenna||Ravenna||12.2,44.42|
1|Carthage|Karthago|Tunis||10.24,36.84|
1|Athens|Athen|Athens|Athen|23.73,37.98|
1|Mystras||Mizistre||22.37,37.07|c
1|Smyrna||İzmir||27.14,38.42|
1|Ancyra|Ankyra|Ankara||32.86,39.94|
1|Iconium|Ikonion|Konya||32.49,37.87|
1|Caesarea|Kaisareia|Kayseri||35.49,38.73|
1|Damascus|Damaskus|Damascus|Damaskus|36.31,33.51|
1|Syracuse|Syrakus|Syracuse|Syrakus|15.29,37.06|
1|Singidunum||Belgrade|Belgrad|20.45,44.82|f
1|Vindobona||Vienna|Wien|16.37,48.21|
1|Buda|Ofen|Buda|Ofen|19.04,47.5|
1|Babylon (Fustat)||Cairo|Kairo|31.24,30.03|
1|Baghdad|Bagdad|Baghdad|Bagdad|44.4,33.33|
1|Venice|Venedig|Venice|Venedig|12.34,45.44|
2|Philippopolis||Filibe||24.75,42.15|
2|Serdica|Serdika|Sofia||23.32,42.7|
2|Naissus|Nissa|Niš|Nisch|21.9,43.32|
2|Dyrrhachium|Dyrrhachion|Durrës|Durazzo|19.45,41.31|f
2|Scupi|Skopia|Üsküp||21.43,42.0|
2|Corinth|Korinth|Corinth|Korinth|22.88,37.91|
2|Monemvasia||Monemvasia||23.06,36.69|f
2|Candia (Chandax)|Chandax|Candia||25.13,35.34|f
2|Rhodes|Rhodos|Rhodes|Rhodos|28.23,36.44|f
2|Nicomedia|Nikomedia|İzmit||29.92,40.77|
2|Chalcedon|Chalkedon|Kadıköy||29.03,40.99|
2|Callipolis|Kallipolis|Gelibolu||26.67,40.41|f
2|Ephesus|Ephesos|Ayasuluk||27.34,37.94|
2|Philadelphia||Alaşehir||28.52,38.35|
2|Amorium|Amorion|Hisarköy||31.29,39.02|
2|Attaleia||Antalya||30.7,36.89|
2|Sebasteia||Sivas||37.02,39.75|
2|Melitene||Malatya||38.36,38.42|
2|Theodosiopolis||Erzurum||41.28,39.91|f
2|Manzikert||Malazgirt||42.54,39.14|f
2|Amida||Diyarbakır||40.24,37.91|f
2|Edessa||Urfa||38.79,37.15|
2|Tarsus|Tarsos|Tarsus||34.9,36.92|
2|Beroea|Beroia|Aleppo||37.16,36.2|
2|Sinope||Sinop||35.15,42.03|
2|Cherson||Sevastopol|Sewastopol|33.49,44.61|
2|Caffa|Kaffa|Kefe||35.38,45.03|
2|Preslav|Preslaw|Preslav|Preslaw|26.81,43.16|
2|Tarnovo|Tarnowo|Tarnovo|Tarnowo|25.65,43.08|
2|Ochrid|Achrida|Ohrid||20.8,41.11|
2|Varna|Warna|Varna|Warna|27.91,43.2|
2|Dorostolon||Silistra||27.26,44.12|f
2|Bononia (Vidin)|Vidin|Vidin|Widin|22.87,43.99|f
2|Nicopolis|Nikopolis|Nicopolis|Nikopol|24.89,43.7|f
2|Bari||Bari||16.87,41.13|
2|Naples|Neapel|Naples|Neapel|14.26,40.85|
2|Hydruntum (Otranto)|Hydrus (Otranto)|Otranto||18.49,40.15|
2|Tripoli|Tripolis|Tripoli|Tripolis|13.18,32.9|
2|Melite||Malta||14.51,35.89|
2|Salamis (Constantia)|Konstantia|Famagusta||33.94,35.12|f
2|Leucosia|Leukosia|Nicosia|Nikosia|33.36,35.17|
2|Mohács||Mohács|Mohatsch|18.68,45.99|
2|Szigetvár||Szigetvár||17.8,46.05|f
2|Agria||Eger|Erlau|20.38,47.9|f
2|Strigonium||Esztergom|Gran|18.74,47.79|f
2|Arrabona||Győr|Raab|17.63,47.69|f
2|Temesvár||Temesvár|Temeschwar|21.23,45.76|f
2|Kamianets||Kamianets|Kamieniec|26.58,48.67|f
2|Chotyn||Khotyn|Chotyn|26.5,48.52|f
2|Tabriz|Täbris|Tabriz|Täbris|46.29,38.08|
2|Mosul|Mossul|Mosul|Mossul|43.13,36.34|
2|Basra||Basra||47.82,30.5|
2|Klysma||Suez||32.55,29.97|
2|Medina||Medina||39.61,24.47|
2|Mecca|Mekka|Mecca|Mekka|39.83,21.42|
2|Algiers|Algier|Algiers|Algier|3.06,36.78|
3|Arcadiopolis||Lüleburgaz||27.36,41.4|
3|Selymbria||Silivri||28.25,41.08|
3|Heraclea|Herakleia|Marmaraereğlisi||27.95,40.97|
3|Serres|Serrhai|Siroz||23.55,41.09|
3|Christoupolis||Kavala||24.41,40.94|
3|Larissa||Yenişehir||22.42,39.64|
3|Ioannina|Joannina|Yanya||20.85,39.66|
3|Arta||Narda||20.99,39.16|
3|Patras||Balyabadra||21.73,38.25|
3|Thebes|Theben|İstefe||23.32,38.32|
3|Kastoria||Kesriye||21.27,40.52|
3|Mesembria||Misivri||27.73,42.66|
3|Anchialos||Ahyolu||27.64,42.56|
3|Develtos||Debelt||27.28,42.4|
3|Sardis|Sardeis|Sart||28.04,38.49|
3|Pergamon||Bergama||27.18,39.12|
3|Magnesia||Manisa||27.43,38.61|
3|Nymphaion||Kemalpaşa||27.42,38.43|
3|Dorylaion||Eskişehir||30.52,39.78|
3|Cotyaeum|Kotyaion|Kütahya||29.98,39.42|
3|Sozopolis||Uluborlu||30.45,38.08|
3|Laodicea|Laodikeia|Denizli||29.11,37.84|
3|Chonae|Chonai|Honaz||29.27,37.75|
3|Gangra||Çankırı||33.61,40.6|
3|Amaseia||Amasya||35.83,40.65|
3|Neocaesarea|Neokaisareia|Niksar||36.95,40.59|
3|Tyana||Kemerhisar||34.61,37.85|
3|Mopsuestia||Misis||35.62,36.96|
3|Anazarbus|Anazarbos|Anavarza||35.9,37.26|
3|Samosata||Samsat||38.48,37.58|
3|Dara||Dara||40.95,37.18|f
3|Nisibis||Nusaybin||41.22,37.07|f
3|Ani||Ani||43.57,40.51|
3|Emesa||Homs||36.72,34.73|
3|Apamea|Apameia|Afamya||36.4,35.42|
3|Berytus|Berytos|Beirut||35.5,33.9|
3|Tyre|Tyros|Sur||35.2,33.27|
3|Caesarea Maritima||Kaisariye||34.89,32.5|
3|Gaza||Gaza||34.47,31.5|
3|Paphos||Baf||32.41,34.76|
3|Catania||Catania||15.09,37.5|
3|Panormus|Panormos|Palermo||13.36,38.12|
3|Rhegium|Rhegion|Reggio||15.65,38.11|
3|Tarentum|Taranto|Taranto||17.23,40.47|
3|Salona||Split||16.44,43.51|
3|Ragusium|Rausion|Ragusa||18.11,42.64|
3|Sirmium||Mitrovica||19.61,44.97|
3|Semendria||Smederevo|Semendria|20.93,44.67|f
3|Kruševac||Kruševac||21.33,43.58|
3|Vrhbosna||Sarajevo||18.43,43.86|
3|Banja Luka||Banja Luka||17.19,44.77|
3|Szeged||Szeged|Szegedin|20.15,46.25|
3|Székesfehérvár||Székesfehérvár|Stuhlweißenburg|18.41,47.19|f
3|Kanizsa||Kanizsa||16.99,46.45|f
3|Kassa||Kassa|Kaschau|21.26,48.72|
3|Bender||Bender||29.48,46.82|f
3|Akkerman|Asprokastron|Akkerman||30.35,46.2|f
3|Tana||Azak|Asow|39.42,47.11|f
3|Bucharest|Bukarest|Bucharest|Bukarest|26.1,44.43|
3|Yerevan|Eriwan|Revan||44.5,40.18|f
3|Tbilisi|Tiflis|Tiflis||44.8,41.69|
3|Kars||Kars||43.09,40.61|f
3|Tushpa||Van||43.34,38.5|f'''
# Places that matter on one of the two maps only.
OTTOMAN_ONLY=set('Buda|Vindobona|Mohács|Szigetvár|Agria|Strigonium|Arrabona|Temesvár|Kamianets|Chotyn|Tabriz|Mosul|Basra|Medina|Mecca|Algiers|Kruševac|Vrhbosna|Banja Luka|Szeged|Székesfehérvár|Kanizsa|Kassa|Bender|Bucharest|Yerevan|Tushpa'.split('|'))
BYZANTINE_ONLY=set('Amorium|Develtos|Sardis|Nymphaion|Sozopolis|Laodicea|Chonae|Tyana|Mopsuestia|Anazarbus|Samosata|Dara|Apamea|Preslav|Chalcedon|Heraclea|Anchialos|Caesarea Maritima|Neocaesarea|Dorylaion|Manzikert|Catania|Salona|Ephesus'.split('|'))

def parts(g,kind='Polygon'):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b,*_ in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out
def rings(g,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(g.simplify(tolerance)) if p.area>least for r in [p.exterior,*(i for i in p.interiors if shapely.Polygon(i).area>least)]]
def at(text):return tuple(map(float,text.split(',')))
def smooth(line):
    points=np.array(line.simplify(.07).coords)
    for _ in range(2):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)

FEATURES=LAND=None
def prepare():
    global FEATURES,LAND
    FEATURES=[(f['properties'],f['geometry']) for f in json.load(open(source/'cliopatria.geojson'))['features'] if f['properties']['Type']=='POLITY' and f['properties']['ToYear']>=330 and f['properties']['FromYear']<1700 and f['properties']['Name'][0]!='(']
    LAND=unary_union([shape(f['geometry']).buffer(0).intersection(box(-10,10,60,56)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])

def period(job):
    folder,(year,first,last)=job
    window=WINDOW[folder]
    land=LAND.intersection(window)
    found=collections.defaultdict(list)
    for p,g in FEATURES:
        if not p['FromYear']<=year<=p['ToYear']:continue
        area=shapely.make_valid(shape(g)).intersection(window)
        if area.is_empty:continue
        name=p['Name']
        if name=='Kingdom of Vaspurakan' and year==1025:name='Byzantine Empire' # annexed in 1022
        # The source adds central and eastern Anatolia too early. Ankara was the eastern edge.
        if name=='Ottoman Empire' and year<1395:area=area.intersection(box(20,34,33.2 if year<1380 else 34.5,46))
        label=KNOWN.get(name) or next(((en,de,0) for pattern,en,de in JOIN if re.search(pattern,name)),('','',0))
        if label[2]==5 and year<TRIBUTE.get(name,0):label=(*label[:2],0)
        if name=='Ghassanids':label=('Ghassanids','Ghassaniden',0)
        found[label if label[0] else (name,'',9)].append(area)
    areas,used=[],None
    for label,shapes in sorted(found.items(),key=lambda s:sum(a.area for a in s[1])):
        area=unary_union([s.buffer(.004) for s in shapes]).buffer(0)
        if used:area=area.difference(used)
        used=unary_union([used,area]) if used else area
        areas.append([label,area])
    # Carry each area out to sea and over the strip of land the general coast of the source leaves free.
    open_=unary_union([window.difference(land),land.boundary.simplify(.03).buffer(.16,quad_segs=1)]).difference(used)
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
    tint,done,rows=[],[],[]
    for (label,_),c in zip(areas,cells):
        if not c:continue
        area=unary_union(c)
        near=area.buffer(.08)
        taken=collections.Counter(t for t,a in done if a.intersects(near))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=label
        shown=max(parts(area.intersection(land)),key=lambda p:p.area,default=None)
        if shown is None:continue
        if kind==9 or shown.area<(.02 if kind else .9):en=de=''
        # The middle of the widest place keeps the name on land.
        spot=shapely.maximum_inscribed_circle(shown.simplify(.05),tolerance=.1).coords[0]
        rows.append([en,de,round(spot[0],2),round(spot[1],2),0 if kind==9 else kind,shade,rings(area,.018,1000,.004)])
    rows.sort(key=lambda r:r[4])
    names=[[en,de,*at(where)] for y,en,de,where in (l.split('|') for l in PROVINCES[folder].splitlines()) if int(y)==year]
    print(folder,year,len(rows),'realms',flush=True)
    return dict(year=year,first=first,last=last,realms=rows,provinces=names)

def save(folder,name,data):
    out=root/'public'/folder;out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(folder,name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')

def realms():
    jobs=[(f,p) for f in PERIODS for p in PERIODS[f]]
    with ProcessPoolExecutor(3,initializer=prepare) as pool:done=list(pool.map(period,jobs))
    prepare()
    for folder in PERIODS:
        land=LAND.intersection(WINDOW[folder])
        towns=[]
        for row in TOWNS.splitlines():
            rank,en,de,later,spaeter,where,kind=row.split('|')
            greek,turkish=(en,de),(later,spaeter)
            if en in (OTTOMAN_ONLY if folder=='byzantium' else BYZANTINE_ONLY):continue
            a,b=(greek,turkish) if folder=='byzantium' else (turkish,greek)
            same={a[0],a[1]}&{b[0],b[1]}-{''}
            show=folder=='byzantium' or en not in OTTOMAN_ONLY
            x,y=at(where)
            if WINDOW[folder].contains(Point(x,y)):towns.append([int(rank),x,y,*a,*(('','') if same or not show else b),kind])
        save(folder,'map',dict(land=rings(land,.02,1000,.0015),periods=[d for (f,_),d in zip(jobs,done) if f==folder],places=towns))
        save(folder,'detail',dict(land=rings(land,.0012,10000,.00001)))

# Constantinople. Standing walls and churches come from OpenStreetMap. The rest was placed by hand
# from published plans of the city and is approximate.
# Name in the source | name on the map | kind | rank
SURVIVORS='''Ayasofya|Hagia Sophia|t|0
Aya İrini Kilisesi|Hagia Eirene|t|1
Küçük Ayasofya Camii|Sergius and Bacchus|t|1
Zeyrek Molla Camii|Pantokrator Monastery|t|1
Kariye Camii|Chora Church|t|1
Fethiye Camii|Pammakaristos|t|1
Kalenderhane Camii|Theotokos Kyriotissa|t|2
Molla Fenari İsa Camii|Monastery of Lips|t|2
Gül Cami|Rose Mosque (church)|t|3
Vefa Kilise Camii|Vefa Church|t|3
Tekfur Sarayı Müzesi|Palace of the Porphyrogenitus|b|1
Arap Camii|San Domenico, Galata|t|2
Sümbül Efendi Camii|St Andrew in Krisei|t|3
Bozdoğan Su Kemeri|Aqueduct of Valens|f|0'''
OTTOMAN='''Fatih Camii|Fatih Mosque (1470), on the site of the Holy Apostles|t|1
Süleymaniye Camii|Süleymaniye Mosque (1557)|t|1
Şehzadebaşı Camii|Şehzade Mosque (1548)|t|2
Beyazıt Camii|Bayezid II Mosque (1506)|t|2
Yavuz Sultan Selim Câmi|Selim I Mosque (1522)|t|2
Rüstem Paşa Camii|Rüstem Pasha Mosque|t|3
Sultanahmet Camii|Sultan Ahmed Mosque (1616)|t|1
Yeni Camii|New Mosque (1665)|t|3
Sur-u Sultani|Topkapı Palace|b|1'''
# Rank, name, second name, position, kind
SPOTS='''0|Constantinople|Istanbul|28.9680,41.0125|c
2|Galata|Pera|28.9735,41.0245|c
2|Chalcedon|Kadıköy|29.0270,40.9910|c
2|Chrysopolis|Üsküdar|29.0150,41.0265|c
3|Blachernae|Ayvansaray|28.9425,41.0385|b
3|Hebdomon|Bakırköy|28.8790,40.9790|x
2|Rumeli Hisarı|1452|29.0560,41.0848|f
2|Anadolu Hisarı|1394|29.0670,41.0820|f'''
LABELS='''0|28.9229,40.9930|Golden Gate
1|28.9200,41.0010|Second Military Gate
1|28.9216,41.0060|Gate of the Spring
1|28.9229,41.0133|Rhesion Gate
1|28.9262,41.0216|Gate of St Romanus
0|28.9298,41.0243|Lycus Valley: breach of 29 May 1453
1|28.9345,41.0293|Gate of Charisius
1|28.9400,41.0345|Kerkoporta
1|28.9736,41.0052|Hippodrome
1|28.9786,41.0050|Great Palace
1|28.9752,41.0084|Milion
1|28.9713,41.0086|Forum of Constantine
1|28.9641,41.0102|Forum of Theodosius
2|28.9551,41.0098|Forum of the Ox
2|28.9430,41.0070|Forum of Arcadius
2|28.9777,41.0083|Basilica Cistern
0|28.9560,41.0052|Harbour of Theodosius
2|28.9700,41.0032|Harbour of Julian
2|28.9750,41.0185|Neorion Harbour
2|28.9760,41.0021|Boukoleon
1|28.9860,41.0170|Chain across the Golden Horn'''
# Course set by hand. Sea walls, the first wall of Constantine, the Mese and other main streets.
SEA='28.9207,40.9901 28.9253,40.9908 28.9258,40.9916 28.9277,40.9929 28.9292,40.9945 28.9312,40.9955 28.9323,40.9976 28.9368,41.0013 28.9385,41.0018 28.9470,41.0030 28.9515,41.0048 28.9560,41.0040 28.9620,41.0030 28.9690,41.0027 28.9722,41.0022 28.9764,41.0022 28.9805,41.0028 28.9819,41.0038 28.9855,41.0064 28.9863,41.0083 28.9873,41.0102 28.9876,41.0124 28.9871,41.0148 28.9850,41.0164 28.9800,41.0163 28.9750,41.0163 28.9710,41.0178 28.9655,41.0192 28.9620,41.0224 28.9585,41.0252 28.9545,41.0280 28.9510,41.0302 28.9490,41.0330 28.9465,41.0360 28.9445,41.0385 28.9425,41.0396'
CONSTANTINE='28.9385,41.0018 28.9368,41.0050 28.9372,41.0100 28.9395,41.0150 28.9425,41.0195 28.9460,41.0235 28.9490,41.0265 28.9530,41.0290'
STREETS=['28.9765,41.0083 28.9713,41.0086 28.9641,41.0102 28.9600,41.0106 28.9551,41.0098 28.9500,41.0085 28.9430,41.0070 28.9370,41.0040 28.9290,40.9985 28.9229,40.9930',
         '28.9600,41.0106 28.9545,41.0150 28.9498,41.0197 28.9430,41.0245 28.9345,41.0293']
GALATA='28.9672,41.0247 28.9695,41.0262 28.9722,41.0277 28.9742,41.0287 28.9765,41.0278 28.9795,41.0258 28.9805,41.0243'
CHAIN='28.9845,41.0172 28.9800,41.0208 28.9768,41.0222'
HIPPODROME='28.9762,41.0076 28.9771,41.0072 28.9741,41.0036 28.9735,41.0033 28.9728,41.0035 28.9729,41.0041'
HARBOUR='28.9480,41.0042 28.9500,41.0062 28.9535,41.0068 28.9575,41.0060 28.9590,41.0046 28.9560,41.0040 28.9515,41.0046'
PALACE='28.9772,41.0070 28.9800,41.0066 28.9820,41.0050 28.9800,41.0030 28.9764,41.0026 28.9757,41.0040'
FORUMS=[(28.9713,41.0086,70),(28.9641,41.0102,65),(28.9551,41.0098,50),(28.9430,41.0070,45)]

def city():
    def course(text):return [at(p) for p in text.split()]
    def table(name):
        for r in pq.read_table(source/f'ov/{name}.parquet').to_pylist():
            yield (r['names'] or {}).get('primary') or '',r['class'],dict(r['source_tags'] or []) if 'source_tags' in r else {},shapely.from_wkb(r['geometry'])
    marks,labels,walls=[],[],[]
    wanted={r[0]:r[1:] for r in (l.split('|') for l in (SURVIVORS+'\n'+OTTOMAN).splitlines())}
    seen=set()
    def mark(kind,g):marks.append([kind,[pack(r.coords,1e6) for p in parts(shapely.make_valid(g)) for r in [p.exterior,*p.interiors]]])
    mark('h',shapely.Polygon(course(HARBOUR)));mark('b',shapely.Polygon(course(PALACE)));mark('q',shapely.Polygon(course(HIPPODROME)))
    for x,y,r in FORUMS:mark('q',shapely.affinity.scale(Point(x,y).buffer(r/111195,quad_segs=8),1/np.cos(np.radians(y)),1))
    for name,kind,tags,g in [*table('building'),*table('infrastructure')]:
        inside=28.915<g.centroid.x<28.99 and 40.985<g.centroid.y<41.042
        if inside and name in wanted and name not in seen and g.geom_type.endswith('Polygon'):
            title,k,rank=wanted[name];seen.add(name);mark(k,g)
            p=g.representative_point()
            labels.append([int(rank),round(p.x,6),round(p.y,6),title,k,round((g.bounds[2]-g.bounds[0])*.45,6)])
        elif inside and kind=='city_wall' or tags.get('historic') in ('citywalls','city_wall') and inside:
            if g.geom_type.endswith('Polygon'):mark('f',g)
            else:walls+=[pack(l.coords,1e6) for l in parts(g,'LineString')]
    print('not found:',set(wanted)-seen)
    for row in LABELS.splitlines():
        rank,where,name=row.split('|');labels.append([int(rank),*at(where),name,'x',0])
    land=[l for n,k,t,g in table('infrastructure') if n=='Theodosian Wall' for l in ([g] if g.geom_type=='LineString' else [LineString(p.exterior.coords) for p in parts(g)])]
    lines=[course(SEA),course(GALATA),*[list(l.simplify(.0001).coords) for l in land]]
    roads=[course(s) for s in STREETS]+[course(CONSTANTINE),course(CHAIN)]
    places=[]
    for row in SPOTS.splitlines():
        rank,name,other,where,kind=row.split('|');places.append([int(rank),*at(where),name,other,kind])
    save('constantinople','map',dict(places=places,regions=[],roads=[pack(r,2000) for r in roads],ramparts=[pack(l,2000) for l in lines]))
    save('constantinople','detail',dict(roads=[pack(r,20000) for r in roads],ramparts=[pack(l,20000) for l in lines],marks=marks,walls=walls,labels=sorted(labels,key=lambda l:l[0])))

if __name__=='__main__':
    city()
    if len(sys.argv)<3:realms()
