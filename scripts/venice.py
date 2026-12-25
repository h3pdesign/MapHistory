#!/usr/bin/env python3
"""Build the map of the Republic of Venice, 697 to 1797. Needs shapely and numpy.

Usage: python3 scripts/venice.py SOURCES
SOURCES holds ne_10m_land.geojson, cliopatria.geojson with the corrections of scripts/balkans.py and scripts/borders.py,
and ohm.geojson and ohm-east.geojson, the stages of the Republic that scripts/ohm.py reads from OpenHistoricalMap.

It writes public/venice. OpenHistoricalMap has fine borders on the mainland but leaves out Dalmatia before 1510 and most
places in Greece and Albania. So the lands are put together from pieces with their own years in LANDS: stages of
OpenHistoricalMap, whole islands of Natural Earth, and small areas drawn by hand. The neighbours come from Cliopatria.
"""
import collections,json,math,re
from concurrent.futures import ProcessPoolExecutor
import shapely
from shapely.geometry import MultiPolygon,Point,Polygon,box,shape
from shapely.ops import unary_union
import crusades,empires
from empires import KNOWN,at,parts,rings,source

WINDOW=box(8.6,34.2,36.4,47.3)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(811,697,999),(1000,1000,1018),(1060,1019,1114),(1150,1115,1179),(1190,1180,1203),(1212,1204,1214),(1240,1215,1260),(1278,1261,1338),(1350,1339,1357),
         (1370,1358,1380),(1385,1381,1387),(1400,1388,1403),(1410,1404,1419),(1424,1420,1425),(1435,1426,1440),(1450,1441,1453),(1465,1454,1470),(1480,1471,1488),
         (1495,1489,1498),(1508,1499,1508),(1510,1509,1516),(1530,1517,1539),(1560,1540,1570),(1590,1571,1644),(1660,1645,1668),(1675,1669,1683),(1690,1684,1698),
         (1710,1699,1714),(1730,1715,1797)]
# Classes: 1 Venice, 2 lands of Venetian lords or under its protection, 4 Ottomans, 5 Byzantium, 6 Genoa. Those up to 3 are put together here.
NAMES={'V':('Republic of Venice','Republik Venedig',1),'D':('Venetian Dalmatia','Venezianisches Dalmatien',1),'I':('Ionian Islands','Ionische Inseln',1),'K':('Crete (Candia)','Kreta (Candia)',1),
       'C':('Venetian Cyprus','Venezianisches Zypern',1),'N':('Negroponte','Negroponte',1),'M':('Morea','Morea',1),'.':('','',1),
       'p':('Papal States','Kirchenstaat',0),'r':('Ragusa','Ragusa',0),'d':('Dalmatia','Dalmatien',2),'n':('Negroponte','Negroponte',2),'a':('Duchy of the Archipelago','Herzogtum Archipelagos',2),'c':('Kingdom of Cyprus','Königreich Zypern',2),'.2':('','',2)}
OTHERS={'Ottoman Empire':('Ottoman Empire','Osmanisches Reich',4),'Byzantine Empire':('Byzantine Empire','Byzantinisches Reich',5),'Republic of Genoa':('Genoa','Genua',6)}
# Name, first and last year, and the pieces: a name of prepare(), i islands by a point, o a round spot with its radius, or a border drawn by hand.
LANDS='''V|697|1797|lagoon
V|1267|1797|istria
V|1339|1380|treviso
V|1388|1797|treviso
V|1404|1508|padua verona
V|1509|1516|padua
V|1517|1797|padua verona
V|1420|1797|friuli
V|1426|1508|brescia bergamo
V|1517|1797|brescia bergamo
V|1441|1508|ravenna
V|1484|1797|rovigo
V|1499|1508|9.52,45.55 9.5,45.4 9.62,45.25 9.86,45.13 10,45.1 10.18,45.03 10.35,44.98 10.52,44.97 10.52,45.1 10.3,45.2 10.12,45.3 9.98,45.4 9.88,45.47 9.68,45.5
V|1503|1508|o 11.88,44.29,.13;o 12.55,44.04,.13
p|1517|1539|9.35,45.08 9.7,45.12 10,45.12 10.4,45.02 10.52,44.9 10.38,44.6 10.1,44.33 9.6,44.42 9.25,44.7
.|1495|1508|o 17.29,40.95,.09;o 16.42,41.27,.08;o 17.94,40.63,.1;o 18.48,40.15,.09
d|1000|1018|kvarner islands;o 15.23,44.12,.13;o 16.25,43.52,.08;o 16.45,43.52,.1
D|1115|1179|kvarner;o 15.23,44.12,.18;i 15.1,44.05
D|1180|1203|kvarner
D|1204|1277|kvarner;o 15.23,44.12,.2;i 15.1,44.05
D|1278|1338|kvarner islands;o 15.23,44.12,.2;o 15.9,43.74,.12;o 16.25,43.54,.1;o 16.45,43.53,.1
D|1339|1357|kvarner islands;o 15.23,44.12,.2;o 15.9,43.74,.14;o 16.25,43.54,.12;o 16.45,43.53,.12
.2|1205|1332|17.6,42.92 17.9,42.93 18.2,42.78 18.42,42.62 18.52,42.48 18.45,42.38 18.2,42.5 17.9,42.68 17.6,42.72;i 17.55,42.74;i 16.88,42.74
.2|1333|1357|17,43.06 17.4,43.03 17.62,42.97 17.9,42.93 18.2,42.78 18.42,42.62 18.52,42.48 18.45,42.38 18.2,42.5 17.7,42.75 17,42.93;i 17.55,42.74;i 16.88,42.74
r|1358|1797|17,43.06 17.4,43.03 17.62,42.97 17.9,42.93 18.2,42.78 18.42,42.62 18.52,42.48 18.45,42.38 18.2,42.5 17.7,42.75 17,42.93;i 17.55,42.74;i 16.88,42.74
D|1409|1419|kvarner;o 15.23,44.12,.28;o 15.65,43.94,.2;o 15.9,43.76,.18;i 15.1,44.05
D|1420|1537|kvarner islands old
D|1538|1647|kvarner islands coast
D|1648|1670|kvarner islands coast;o 16.52,43.56,.09
D|1671|1683|kvarner islands old
D|1684|1717|kvarner islands grimani
D|1718|1797|kvarner islands dalmatia
.|1420|1797|cattaro
.|1442|1797|o 18.84,42.29,.07
.|1687|1797|castelnuovo
.|1443|1571|o 19.1,42.09,.09
.|1421|1571|o 19.22,41.94,.08
.|1396|1479|19.28,42.2 19.45,42.18 19.62,42.12 19.68,41.95 19.6,41.78 19.45,41.74 19.36,41.86 19.4,41.98 19.3,42.08
.|1392|1501|o 19.47,41.33,.11
I|1206|1214|i 19.85,39.6
I|1386|1797|i 19.85,39.6;i 20.18,39.2
.|1386|1797|o 20.03,39.74,.06
.|1401|1797|o 20.4,39.29,.05
I|1484|1797|i 20.8,37.79
I|1500|1797|i 20.58,38.2;i 20.7,38.4
I|1684|1797|i 20.65,38.72
.|1684|1698|o 20.74,38.96,.05;o 20.89,38.9,.05
.|1717|1797|o 20.74,38.96,.05;o 20.89,38.9,.05
.|1363|1797|i 22.98,36.25;i 23.3,35.86
.|1207|1499|21.6,36.98 21.74,36.97 21.86,36.9 22.02,36.92 22.02,36.72 21.8,36.7 21.6,36.75
.|1423|1499|o 21.72,36.95,.08
.|1388|1539|22.72,37.52 22.8,37.63 22.96,37.62 23.02,37.5 22.9,37.42 22.76,37.45
.|1394|1463|22.6,37.62 22.68,37.74 22.82,37.72 22.8,37.63 22.72,37.52 22.62,37.53
.|1463|1539|o 23.03,36.7,.08
.|1407|1498|o 21.84,38.41,.08
.|1423|1430|o 22.95,40.63,.14
.|1394|1402|23.4,38 23.6,38.16 23.9,38.2 24.1,38.05 24.1,37.62 23.9,37.62 23.6,37.9
n|1209|1389|i 23.9,38.5
N|1390|1470|i 23.9,38.5
a|1207|1537|i 25.5,37.05;i 25.2,37.05;i 25.43,36.38;i 24.42,36.7;i 24.92,37.44;i 25.3,36.72;i 25.13,36.62;i 25.88,36.83;i 24.43,37.4;i 24.48,37.17;i 24.7,36.98;i 24.92,36.63;i 25.04,37.1
a|1207|1565|i 24.85,37.85;i 24.33,37.62
a|1207|1389|i 25.15,37.6;i 25.37,37.45
.|1390|1714|i 25.15,37.6
.|1390|1537|i 25.37,37.45
.|1451|1537|i 23.5,37.73
.|1453|1538|i 24.55,38.87;i 23.46,39.17;i 23.7,39.12
.2|1306|1537|i 27.15,35.6;i 26.92,35.38
.|1377|1383|i 26.04,39.82
K|1211|1648|i 24.9,35.2
.|1649|1669|o 25.13,35.32,.1;o 24.15,35.49,.03;o 25.74,35.3,.03
.|1670|1714|o 24.15,35.49,.02;o 25.74,35.3,.02
c|1474|1488|cyprus
C|1489|1570|cyprus
M|1685|1714|morea;i 23.5,37.73'''
# Names in lands that have none of their own: first and last year, English, German, position.
PROVINCES='''1428|1508|Terraferma|Terraferma|10.6,45.42
1517|1797|Terraferma|Terraferma|10.6,45.42
1420|1797|Friuli|Friaul|13,46.15
1267|1797|Istria|Istrien|13.85,45.2
1420|1797|Venetian Albania|Venezianisch-Albanien|18.95,42.25'''
# Where the source gives Venice more than the pieces above, the land goes to the neighbour named here: year, name, box.
FILL='''1060|Kingdom of Croatia|14,42.5,18.5,45.4
1190|Kingdom of Hungary|14,43.2,18.5,45.5
1212|Kingdom of Hungary|14,43.2,18.5,45.5
1240|Kingdom of Hungary|14,43.2,18.5,45.5
1278|Kingdom of Hungary|14,43.2,18.5,45.5
1350|Kingdom of Hungary|14,43.2,18.5,45.5
1370|Kingdom of Hungary|14,43.2,18.5,45.5
1385|Kingdom of Hungary|14,43.2,18.5,45.5
1400|Kingdom of Hungary|14,43.2,18.5,45.5
1410|Kingdom of Hungary|14,43.2,18.5,45.5
1424|Kingdom of Hungary|14,43.2,18.5,45.5
1435|Kingdom of Hungary|14,43.2,18.5,45.5
1450|Kingdom of Hungary|14,43.2,18.5,45.5
1465|Kingdom of Hungary|14,43.2,18.5,45.5
1480|Kingdom of Hungary|14,43.2,18.5,45.5
1495|Kingdom of Hungary|14,43.2,18.5,45.5
1508|Kingdom of Hungary|14,43.2,18.5,45.5
1510|Kingdom of Hungary|14,43.2,18.5,45.5
1530|Kingdom of Hungary|14,43.2,18.5,45.5
1278|Banate of Bosnia|17,42.2,19,43.2
1350|Banate of Bosnia|17,42.2,19,43.2
1370|Banate of Bosnia|17,42.2,19,43.2
1385|Banate of Bosnia|17,42.2,19,43.2
1400|Banate of Bosnia|17,42.2,19,43.2
1410|Banate of Bosnia|17,42.2,19,43.2
1424|Banate of Bosnia|17,42.2,19,43.2
1435|Banate of Bosnia|17,42.2,19,43.2
1450|Banate of Bosnia|17,42.2,19,43.2
1465|Ottoman Empire|14.9,41.5,20,45
1480|Ottoman Empire|14.9,41.5,20,45
1495|Ottoman Empire|14.9,41.5,20,45
1508|Ottoman Empire|14.9,41.5,20,45
1510|Ottoman Empire|14.9,41.5,20,45
1530|Ottoman Empire|14.9,41.5,20,45
1560|Ottoman Empire|14.9,41.5,20,45
1590|Ottoman Empire|14.9,41.5,20,45
1660|Ottoman Empire|14.9,41.5,20,45
1675|Ottoman Empire|14.9,41.5,20,45
1690|Ottoman Empire|14.9,41.5,20,45
1710|Ottoman Empire|14.9,41.5,20,45
1730|Ottoman Empire|14.9,41.5,20,45
1510|Kingdom of France|8.6,44.3,10.85,46.7
1510|Holy Roman Empire|10.85,44.95,11.7,46.7
1510|Papal States|11.3,43.8,12.8,44.8
1660|Ottoman Empire|23,34.5,27,36
1675|Ottoman Empire|23,34.5,27,36'''
TREC='https://www.treccani.it/enciclopedia/'
PAGES={'G':'https://mostre.museogalileo.it/framauro/en/historical-context/venice-in-the-era-of-fra-mauro/the-trade-routes.html','W':'https://www.worldstatesmen.org/Greece_Ionian.html','E':'https://www.encyclopedia.com/history/modern-europe/italian-history/venice'}
# rank | English | German | other name | other name in German | position | kind | years | source | note in English and German
# Kinds: c the capital, p towns under Venice, f fortresses and naval bases, t quarters of Venetian merchants abroad, none for other towns.
PLACES='''0|Venice|Venedig|||12.3385,45.4342|c|811-1797|venezia_(Enciclopedia-Italiana)|Seat of the doge, first in Heraclea and Malamocco and from about 811 on the Rialto. About 133,000 people lived here in 1338 and 190,000 in the 15th century.|Sitz des Dogen, zuerst in Heraclea und Malamocco, ab etwa 811 am Rialto. 1338 lebten hier rund 133.000 Menschen, im 15. Jahrhundert 190.000.
2|Heraclea|Heraclea|Eraclea|Eraclea|12.68,45.58|c|697-741|venezia_(Enciclopedia-Italiana)|First seat of the doges.|Erster Sitz der Dogen.
2|Malamocco||||12.34,45.37|c|742-810|venezia_(Enciclopedia-Italiana)|Second seat of the doges, on the shore of the lagoon.|Zweiter Sitz der Dogen, am Rand der Lagune.
2|Torcello||||12.418,45.498|p|697-1797||
2|Chioggia||||12.279,45.219|p|697-1797|chioggia_(Enciclopedia-Italiana)|The Genoese took the town in August 1379. Pisani and Zeno starved them out, and they gave up on 24 June 1380.|Die Genuesen nahmen die Stadt im August 1379 ein. Pisani und Zeno hungerten sie aus, am 24. Juni 1380 gaben sie auf.
2|Murano||||12.352,45.458|p|1291-1797||
1|Treviso||||12.245,45.667|p|1339-1380||
1|Treviso||||12.245,45.667|p|1388-1797||
1|Padua|Padua|Padova|Padova|11.877,45.407|p|1405-1797|padova_(Enciclopedia-Italiana)|Taken from the Carrara family in November 1405. Its university, founded in 1222, became that of the Republic.|Im November 1405 der Familie Carrara abgenommen. Die 1222 gegründete Universität wurde die der Republik.
2|Vicenza||||11.546,45.547|p|1404-1797||
1|Verona||||10.993,45.439|p|1405-1508||
1|Verona||||10.993,45.439|p|1517-1797||
1|Brescia||||10.220,45.539|p|1426-1508|brescia_(Enciclopedia-Italiana)|Went over to Venice in 1426 and was sacked by the French in 1512 for returning to it.|Ging 1426 zu Venedig über und wurde 1512 von den Franzosen geplündert, weil es zu Venedig zurückkehrte.
1|Brescia||||10.220,45.539|p|1517-1797|brescia_(Enciclopedia-Italiana)|Went over to Venice in 1426 and was sacked by the French in 1512 for returning to it.|Ging 1426 zu Venedig über und wurde 1512 von den Franzosen geplündert, weil es zu Venedig zurückkehrte.
1|Bergamo||||9.663,45.703|p|1428-1508||
1|Bergamo||||9.663,45.703|p|1517-1797||
2|Crema||||9.687,45.363|p|1449-1797||
2|Belluno||||12.217,46.140|p|1420-1797||
1|Udine||||13.235,46.064|p|1420-1797|friuli_(Enciclopedia-Italiana)|Surrendered in June 1420. The secular state of the patriarchs of Aquileia ended with it.|Ergab sich im Juni 1420. Damit endete der weltliche Staat der Patriarchen von Aquileia.
2|Palmanova|Palmanova|||13.310,45.905|f|1593-1797|palmanova_(Enciclopedia-Italiana)|Fortress town in the shape of a star against Turks and Austrians. The first stone was laid on 7 October 1593.|Festungsstadt in Form eines Sterns gegen Türken und Österreicher. Der Grundstein wurde am 7. Oktober 1593 gelegt.
2|Ravenna||||12.200,44.417|p|1441-1508||
2|Rovigo||||11.791,45.070|p|1484-1797||
2|Asolo||||11.913,45.800|p|1388-1797|caterina-corner-regina-di-cipro_(Dizionario-Biografico)|Given to Catherine Cornaro in 1489 when she gave up the crown of Cyprus.|1489 Caterina Cornaro gegeben, als sie auf die Krone Zyperns verzichtete.
2|Capodistria|Capodistria|Koper|Koper|13.729,45.548|p|1279-1797||
2|Parenzo|Parenzo|Poreč|Poreč|13.594,45.228|p|1267-1797||
1|Pola|Pola|Pula|Pula|13.849,44.870|p|1331-1797||
1|Zara|Zara|Zadar|Zadar|15.224,44.116|p|1000-1018||
1|Zara|Zara|Zadar|Zadar|15.224,44.116|p|1115-1179||
1|Zara|Zara|Zadar|Zadar|15.224,44.116|p|1203-1357|zara_(Enciclopedia-Italiana)|Chief town of Dalmatia. It rose against Venice several times; the crusaders took it for the doge in 1202, and a siege ended in 1346.|Hauptort Dalmatiens. Es erhob sich mehrmals gegen Venedig; die Kreuzfahrer nahmen es 1202 für den Dogen ein, eine Belagerung endete 1346.
1|Zara|Zara|Zadar|Zadar|15.224,44.116|f|1409-1797|dalmazia_(Enciclopedia-Italiana)|Bought with the rights to Dalmatia from Ladislaus of Naples on 9 July 1409 for 100,000 ducats. Seat of the governor of Dalmatia.|Am 9. Juli 1409 mit den Rechten auf Dalmatien für 100.000 Dukaten von Ladislaus von Neapel gekauft. Sitz des Statthalters von Dalmatien.
2|Sebenico|Sebenico|Šibenik|Šibenik|15.889,43.735|f|1412-1797||
2|Traù|Traù|Trogir|Trogir|16.251,43.517|p|1420-1797||
1|Spalato|Spalato|Split|Split|16.440,43.508|p|1420-1797||
2|Clissa|Clissa|Klis|Klis|16.523,43.560|f|1648-1797||
2|Knin||||16.197,44.036|f|1688-1797||
2|Lesina|Lesina|Hvar|Hvar|16.441,43.172|p|1278-1357||
2|Lesina|Lesina|Hvar|Hvar|16.441,43.172|p|1420-1797||
2|Curzola|Curzola|Korčula|Korčula|17.135,42.962|p|1420-1797||
1|Ragusa|Ragusa|Dubrovnik|Dubrovnik|18.111,42.641|p|1205-1357|dalmazia_(Enciclopedia-Italiana)|Under Venetian counts until 1358, then a republic of its own and a rival in trade.|Bis 1358 unter venezianischen Grafen, danach eine eigene Republik und Rivalin im Handel.
1|Cattaro|Cattaro|Kotor|Kotor|18.771,42.425|f|1420-1797|cattaro_(Enciclopedia-Italiana)|Venice took the town in on 25 July 1420, after refusing its offer four times. It kept its own statute.|Venedig nahm die Stadt am 25. Juli 1420 auf, nachdem es ihr Angebot viermal abgelehnt hatte. Sie behielt ihr eigenes Statut.
1|Scutari|Skutari|Shkodër|Shkodër|19.493,42.047|f|1396-1479|scutari_(Enciclopedia-Italiana)|Ceded by George II Balša in 1396. Antonio Loredan held it in the siege of 1474; the peace of 1479 gave it to the Ottomans.|1396 von Georg II. Balša abgetreten. Antonio Loredan hielt es in der Belagerung von 1474; der Frieden von 1479 gab es den Osmanen.
1|Durazzo|Durazzo|Durrës|Durrës|19.445,41.312|f|1392-1501||
1|Corfu|Korfu|Kerkyra|Kerkyra|19.927,39.624|f|1206-1214|W||
1|Corfu|Korfu|Kerkyra|Kerkyra|19.927,39.624|f|1386-1797|corfu_(Enciclopedia-Italiana)|Naval base at the mouth of the Adriatic, occupied in 1386 and bought in 1401. It withstood Turkish sieges in 1537 and 1716.|Flottenstützpunkt am Eingang der Adria, 1386 besetzt und 1401 gekauft. Es hielt türkischen Belagerungen 1537 und 1716 stand.
2|Butrint|Butrint|||20.021,39.745|f|1386-1797||
2|Parga||||20.399,39.284|f|1401-1797||
2|Santa Maura|Santa Maura|Lefkada|Lefkada|20.715,38.835|f|1684-1797|francesco-morosini_(Dizionario-Biografico)|Taken by Francesco Morosini on 6 August 1684.|Von Francesco Morosini am 6. August 1684 eingenommen.
2|Argostoli||||20.489,38.175|f|1500-1797||
2|Zante|Zante|Zakynthos|Zakynthos|20.900,37.787|p|1484-1797||
2|Lepanto|Lepanto|Nafpaktos|Nafpaktos|21.827,38.393|f|1407-1499||
1|Modon|Modon|Methoni|Methoni|21.705,36.821|f|1207-1500|modone_(Enciclopedia-Italiana)|With Coron one of the “chief eyes of the Republic”, a stop of all galleys to the Levant. The Ottomans stormed it on 9 August 1500.|Mit Coron eines der „Hauptaugen der Republik“, Halt aller Galeeren in die Levante. Die Osmanen stürmten es am 9. August 1500.
1|Modon|Modon|Methoni|Methoni|21.705,36.821|f|1686-1715||
2|Coron|Coron|Koroni|Koroni|21.960,36.795|f|1207-1500||
2|Coron|Coron|Koroni|Koroni|21.960,36.795|f|1685-1715||
2|Monemvasia|Monemvasia|||23.056,36.688|f|1463-1540||
2|Monemvasia|Monemvasia|||23.056,36.688|f|1690-1715||
1|Nauplia|Nauplia|Nafplio|Nafplio|22.796,37.565|f|1388-1540|nauplia_(Enciclopedia-Italiana)|Bought in 1388 from Maria of Enghien, ceded to the Ottomans in 1540.|1388 von Maria von Enghien gekauft, 1540 an die Osmanen abgetreten.
1|Nauplia|Nauplia|Nafplio|Nafplio|22.796,37.565|f|1686-1715|nauplia_(Enciclopedia-Italiana)|Retaken in 1686 and capital of the Morea. Morosini died here on 6 January 1694. Lost again in 1715.|1686 zurückerobert und Hauptstadt der Morea. Morosini starb hier am 6. Januar 1694. 1715 wieder verloren.
2|Cerigo|Cerigo|Kythira|Kythira|22.990,36.150|f|1363-1797||
1|Negroponte|Negroponte|Chalkis|Chalkis|23.595,38.463|f|1209-1470|eubea_(Enciclopedia-Italiana)|Main base in the Aegean. Venice shared the island with Lombard lords until 1390. Mehmed II took it in July 1470.|Hauptstützpunkt in der Ägäis. Bis 1390 teilte Venedig die Insel mit lombardischen Herren. Mehmed II. nahm sie im Juli 1470 ein.
2|Tinos|Tinos|||25.163,37.579|f|1390-1715||
2|Naxos||||25.376,37.106|p|1207-1566||
1|Candia|Candia|Heraklion|Heraklion|25.134,35.339|f|1211-1669|candia_(Enciclopedia-Italiana)|Capital of Crete. After a siege of more than twenty years Morosini surrendered it on 6 September 1669.|Hauptstadt Kretas. Nach mehr als zwanzig Jahren Belagerung übergab Morosini sie am 6. September 1669.
2|Canea|Canea|Chania|Chania|24.018,35.517|f|1252-1645||
2|Rettimo|Rettimo|Rethymno|Rethymno|24.471,35.372|f|1211-1646||
2|Suda|Suda|Souda|Souda|24.152,35.488|f|1573-1715||
2|Spinalonga||||25.738,35.298|f|1579-1715||
1|Famagusta|Famagusta|||33.943,35.125|f|1489-1571|marcantonio-bragadin_(Dizionario-Biografico)|Surrendered on 1 August 1571. The Turks killed its commander Marcantonio Bragadin on 17 August.|Ergab sich am 1. August 1571. Die Türken töteten den Kommandanten Marcantonio Bragadin am 17. August.
1|Nicosia|Nikosia|||33.364,35.175|f|1489-1570||
1|Constantinople|Konstantinopel|Istanbul|Istanbul|28.965,41.012|t|1082-1171|venezia_(Enciclopedia-Italiana)|Quarter of the Venetians on the Golden Horn. On 12 March 1171 the emperor had them arrested in the whole empire.|Viertel der Venezianer am Goldenen Horn. Am 12. März 1171 ließ der Kaiser sie im ganzen Reich verhaften.
1|Constantinople|Konstantinopel|Istanbul|Istanbul|28.965,41.012|t|1204-1261|pietro-ziani_(Dizionario-Biografico)|Three eighths of the city belonged to Venice under a podestà until the Byzantines returned in 1261.|Drei Achtel der Stadt gehörten unter einem Podestà Venedig, bis 1261 die Byzantiner zurückkehrten.
1|Constantinople|Konstantinopel|Istanbul|Istanbul|28.965,41.012|t|1277-1797|venezia_(Enciclopedia-Italiana)|Seat of the bailo, head of the Venetians in the city and envoy to the emperor and later the sultan.|Sitz des Bailo, der die Venezianer in der Stadt leitete und Gesandter beim Kaiser und später beim Sultan war.
1|Thessaloniki|Thessaloniki|||22.944,40.633|f|1423-1430|francesco-foscari_(Dizionario-Biografico)|Handed over by the Byzantines in 1423, lost to Murad II in 1430.|1423 von den Byzantinern übergeben, 1430 an Murad II. verloren.
1|Acre|Akkon|||35.070,32.921|t|1110-1291|domenico-michiel_(Dizionario-Biografico)|The treaty of 1123 promised Venice a street, a church and its own court in every town of the kingdom of Jerusalem.|Der Vertrag von 1123 versprach Venedig in jeder Stadt des Königreichs Jerusalem eine Straße, eine Kirche und ein eigenes Gericht.
2|Tyre|Tyros|||35.196,33.270|t|1124-1291|domenico-michiel_(Dizionario-Biografico)|A third of the town went to Venice for its help in the siege of 1124.|Ein Drittel der Stadt ging für die Hilfe bei der Belagerung von 1124 an Venedig.
1|Beirut|Beirut|||35.510,33.901|t|1366-1500|G|Port of the galleys of Beirut, where the spices of Damascus were loaded.|Hafen der Galeeren von Beirut, wo die Gewürze aus Damaskus geladen wurden.
2|Laiazzo|Laiazzo|Yumurtalık|Yumurtalık|35.790,36.768|t|1261-1347||
1|Genoa|Genua|Genova|Genova|8.934,44.408||697-1797||
1|Milan|Mailand|Milano|Milano|9.190,45.464||697-1797||
1|Ferrara||||11.619,44.836||753-1797||
2|Mantua|Mantua|Mantova|Mantova|10.791,45.157||697-1797||
1|Bologna||||11.343,44.494||697-1797||
1|Florence|Florenz|Firenze|Firenze|11.256,43.770||697-1797||
0|Rome|Rom|Roma|Roma|12.483,41.893||697-1797||
1|Ancona||||13.510,43.617||697-1797||
1|Naples|Neapel|Napoli|Napoli|14.252,40.840||697-1797||
1|Bari||||16.870,41.128||697-1797||
2|Trieste|Triest|||13.768,45.650||697-1797||
2|Segna|Segna|Senj|Senj|14.906,44.990||1537-1617|uscocchi_(Enciclopedia-Italiana)|Nest of the Uskoks, pirates in Austrian pay who raided Venetian and Turkish ships until 1617.|Nest der Uskoken, Seeräuber in österreichischem Sold, die bis 1617 venezianische und türkische Schiffe überfielen.
1|Vienna|Wien|||16.373,48.208||881-1797||
1|Athens|Athen|||23.726,37.976||697-1797||
1|Smyrna|Smyrna|İzmir|İzmir|27.140,38.420||697-1797||
1|Rhodes|Rhodos|||28.224,36.446||697-1797||'''
SORTS={'c':['Seat of the doge','Sitz des Dogen'],'p':['Town under Venetian rule','Stadt unter venezianischer Herrschaft'],'f':['Venetian fortress and harbour','Venezianische Festung und Hafen'],'t':['Quarter of Venetian merchants','Viertel venezianischer Kaufleute']}

COAST=.14 # how far the lands reach into the sea, where the drawing cuts them at the coast
def prepare():
    """Read the pieces of the lands and give the neighbours their names here."""
    empires.prepare()
    # scripts/empires.py stops in 1700.
    empires.FEATURES+=[(f['properties'],f['geometry']) for f in json.load(open(source/'cliopatria.geojson'))['features']
        if f['properties']['Type']=='POLITY' and 1700<=f['properties']['FromYear']<1797 and not f['properties']['Name'].startswith('(')]
    land=unary_union([shape(f['geometry']).buffer(0).intersection(box(6,32,39,49)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    empires.LAND=land
    global LAND,ISLANDS,PIECES
    LAND=land;solids=sorted(parts(land),key=lambda p:p.area);ISLANDS=[p for p in solids if p.area<2]
    stages=collections.defaultdict(list)
    for name in('ohm-east.geojson','ohm.geojson'):
        for f in json.load(open(source/name))['features']:
            if f['properties'].get('en') in('Republic of Venice','Lordship of Venice'):stages[f['properties']['first']].append(shapely.make_valid(shape(f['geometry'])))
    stages={y:unary_union(g).buffer(.0005) for y,g in stages.items()}
    mainland=box(8,44.9,14,47.5);west=box(8,44,13,47.5)
    treviso=stages[1390].intersection(box(11,45.3,13,47)).difference(stages[1386])
    first=stages[1405].intersection(west).difference(stages[1401]);friuli=stages[1421].intersection(mainland).difference(stages[1412])
    # Venice held Rovigo only as a pledge before the war of Ferrara.
    rovigo=stages[1489].intersection(box(11.2,44.8,12.35,45.16)).difference(stages[1390])
    first=first.difference(rovigo);east=box(11.55,44.9,13,47)
    dalmatia=stages[1510].intersection(box(14,42,19.3,45.4)).difference(stages[1502])
    big=solids[-1];strip=big.boundary
    inner=box(14,43.2,17.6,44.6)
    coastal=dalmatia.intersection(box(14.4,42.8,17.7,44.6)).intersection(big)
    near=lambda reach:coastal.intersection(strip.buffer(reach))
    kotor=dalmatia.intersection(box(18.3,42,19.2,42.7))
    # Islands north of the line from Zara belonged to Venice longest.
    isles=[p for p in ISLANDS if p.representative_point().within(box(14.1,42.6,17.8,45.35)) and p.intersects(dalmatia)]
    north=[p for p in isles if p.centroid.y>44.3];south=[p for p in isles if p.centroid.y<=44.3]
    PIECES=dict(lagoon=stages[975],istria=stages[1300].intersection(box(13.3,44.6,14.4,45.65)).difference(stages[975]),treviso=treviso,padua=first.intersection(east),verona=first.difference(east),
        friuli=friuli,brescia=stages[1431].intersection(box(9.7,45,11.2,46.6)).difference(stages[1421]).intersection(box(9.85,45,11.2,46.6)),
        bergamo=stages[1449].intersection(box(9,45,11,46.6)).difference(stages[1421]).difference(stages[1431].intersection(box(9.85,45,11.2,46.6))),
        ravenna=stages[1441].intersection(box(11.5,43.9,12.6,44.75)),rovigo=rovigo,kvarner=unary_union(north),islands=unary_union(south),
        old=near(.2),coast=near(.09),dalmatia=coastal,grimani=coastal.difference(box(17,43.36,17.7,43.75)),
        cattaro=kotor.intersection(box(18.6,42.1,19.2,42.7)),castelnuovo=kotor.intersection(box(18.3,42.1,18.6,42.7)),
        morea=stages[1699].intersection(box(21,36.3,23.6,38.5)).difference(stages[1684]),cyprus=unary_union([p for p in solids if p.contains(Point(33.2,35)) or p.intersects(Point(34.3,35.55).buffer(.02))]),
        )
    crusades.WINDOW=WINDOW;crusades.states=states;crusades.CRUSADERS={'Republic of Venice','Republic of Ragusa','Negroponte','Duchy of the Archipelago'}
    crusades.FILL=FILL;crusades.OWN=OTHERS;crusades.PROVINCES=PROVINCES;crusades.neighbour=neighbour
    crusades.rings=lambda area,within,unit,least:rings(area,min(within,.012) if within<.01 else .025,unit,least)
    for name,en,de in NEIGHBOURS:KNOWN[name]=(en,de,0)

def piece(text):
    """One entry of LANDS as an area on land."""
    out=[]
    for part in text.split(';'):
        if part[0]=='o' and part[1]==' ':x,y,r=at(part[2:]);out.append(shapely.affinity.scale(Point(x,y).buffer(r),1/math.cos(math.radians(y))**.5,math.cos(math.radians(y))**.5))
        elif part[:2]=='i ':
            spot=Point(at(part[2:]));out.append(min(ISLANDS,key=lambda p:p.distance(spot)))
        elif part[0].isdigit():out.append(Polygon(crusades.rounded(crusades.np.array([at(p) for p in part.split()]))))
        else:out+=[PIECES[n] for n in part.split()]
    return unary_union(out).buffer(0)

def states(year):
    """The lands of Venice in one year, by name, carried a little out to sea."""
    out=collections.defaultdict(list)
    for name,first,last,text in (l.split('|') for l in LANDS.splitlines()):
        if int(first)<=year<=int(last):out[NAMES[name]].append(piece(text))
    whole={k:unary_union(v).buffer(.0015) for k,v in out.items()};done=[]
    for label,area in whole.items():
        others=unary_union([a for l,a in whole.items() if l!=label]+done) if len(whole)>1 else Polygon()
        # The sea off a coast of its own, but not the coast of the neighbours.
        shore=area.buffer(COAST,quad_segs=3).difference(LAND.difference(area.buffer(.02)).buffer(.012,quad_segs=1)).difference(others.buffer(.01))
        out[label]=[unary_union([area,shore])];done.append(out[label][0])
    return out

NEIGHBOURS=[tuple(l.split('|')) for l in '''Kingdom of the Lombards|Lombards|Langobarden
Kingdoms of the Lombards|Kingdom of Italy|Königreich Italien
Kingdom of the Franks|Frankish Empire|Frankenreich
Duchy of Spoleto|Spoleto|Spoleto
Duchy of Benevento|Benevento|Benevent
Papal States|Papal States|Kirchenstaat
First Bulgarian Empire|Bulgaria|Bulgarien
Second Bulgarian Empire|Bulgaria|Bulgarien
Duchy of Croatia|Croatia|Kroatien
Kingdom of Croatia|Croatia|Kroatien
Kingdom of Hungary|Hungary|Ungarn
Norman Italy|Normans|Normannen
Kingdom of Sicily|Sicily|Sizilien
Kingdom of Naples|Naples|Neapel
Republic of Pisa|Pisa|Pisa
Banate of Bosnia|Bosnia|Bosnien
Kingdom of Bosnia|Bosnia|Bosnien
Duchy of Milan|Milan|Mailand
Ambrosian Republic|Milan|Mailand
Kingdom of Cyprus|Cyprus|Zypern
Swiss Confederation|Swiss Confederation|Eidgenossenschaft
Patriarchate of Aquileia|Aquileia|Aquileia
Knights Hospitaller|Hospitallers|Johanniter
Holy Roman Empire|Holy Roman Empire|Heiliges Römisches Reich
Kingdom of France|France|Frankreich
Ahi Republic|Ahis|Achis
Grand Duchy of Tuscany|Tuscany|Toskana
Kingdom of Sardinia|Sardinia-Piedmont|Sardinien-Piemont'''.splitlines()]
def neighbour(name,area,year):
    # Before 962 the kingdoms of the Franks stand on their own; the parts of the later Empire carry one name.
    if re.fullmatch(r'Lotharingia|East Franks|West Franks|Bavarians|Kingdom of Alamannia',name):return [('Kingdom of the Franks',area)]
    if re.search(r'Holy Roman Empire|Kingdom of (Germany|Bohemia)|House of (Hohenstaufen|Habsburg)|Duchy of (Styria|Bavaria)|Margraviate',name):return [('Holy Roman Empire',area)]
    if name in('Kingdom of Spain','Iberian Union'): # Milan, Naples, Sicily and Sardinia of the Spanish crown
        north=box(7,43.8,11.3,46.65);east=box(7,45,20,50).difference(north)
        return [('Duchy of Milan',area.intersection(north)),('Habsburg Monarchy',area.intersection(east)),('Kingdom of Naples',area.difference(north).difference(east))]
    if name=='Crown of Aragon': # Naples came to the crown in 1504.
        south=Polygon([(15.63,37.8),(15.63,38.27),(15.2,38.6),(12,41),(12,44),(20,44),(20,37.8)])
        return [('Kingdom of Naples',area.intersection(south)),('Kingdom of Sicily',area.difference(south))] if year>1500 else [('Kingdom of Sicily',area)]
    if name=='Commune of the Zealots':return [('Byzantine Empire',area)]
    if name=='Beylik of Isfendiyar':return [('Kastamonu',area)]
    return [(name,area)]

def dates(lon,lat,names):
    """What public/places knows about a town: its dates and the name of today."""
    path=crusades.root/f'public/places/{math.floor(lon/10)}_{math.floor(lat/10)}.json'
    rows=json.loads(path.read_text()) if path.exists() else []
    near=[(math.hypot((r[0]-lon)*math.cos(math.radians(lat)),r[1]-lat),r) for r in rows]
    best=min((n for n in near if n[0]<.03 and n[1][2] in names),key=lambda n:n[0],default=None) or min((n for n in near if n[0]<.008),key=lambda n:n[0],default=None)
    return best[1][3:5] if best and len(best[1])>4 else [[],['',0,0,'']]

def places():
    out=[];spans=collections.defaultdict(list)
    for row in PLACES.splitlines():
        rank,en,de,later,anders,where,kind,years,page,*note=row.split('|');lon,lat=at(where);first,last=map(int,years.split('-'));note+=['']*(2-len(note))
        card=[*dates(lon,lat,[en,de or en,later,anders])]
        if kind or note[0]:
            card.append(SORTS.get(kind,['Town','Stadt']))
            text=[note[g] or (f'Venezianisch von {first} bis {last}.' if g else f'Venetian from {first} to {last}.') if kind else note[g] for g in (0,1)]
            card.append([*text,PAGES.get(page) or (TREC+page if page else 'https://github.com/h3pdesign/MapHistory/blob/main/docs/historical-maps.md#republic-of-venice')])
            place=[int(rank),lon,lat,en,de or en,later,anders,kind,first,last,card]
        else:place=[int(rank),lon,lat,en,de or en,later,anders,kind,first,last]
        out.append(place);spans[en].append((first,last,place))
    # The larger towns stay on the map before and after their time under Venice.
    for name,known in spans.items():
        rank=known[0][2][0]
        if rank>1 or not known[0][2][7] or name=='Venice':continue
        start=697
        for first,last,place in sorted(known,key=lambda k:k[0])+[(1798,0,known[0][2])]:
            if first>start:out.append([*place[:7],'',start,first-1])
            start=last+1
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    out=crusades.root/'public/venice';out.mkdir(exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(name,(out/(name+'.json')).stat().st_size//1024,'KB')

if __name__=='__main__':
    listed=places()
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(crusades.period,PERIODS))
    # Lands that stay the same for several periods are kept once.
    shapes,index=[],{}
    for period in done:
        for realm in period['realms']:
            for i,ring in enumerate(realm[6]):
                key=tuple(ring)
                if key not in index:index[key]=len(shapes);shapes.append(ring)
                realm[6][i]=index[key]
    prepare()
    land=empires.LAND.intersection(WINDOW)
    save('map',dict(land=rings(land,.015,1000,.0004),shapes=shapes,unit=1000,periods=done,places=listed))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
