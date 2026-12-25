#!/usr/bin/env python3
"""Build the map of the Knights Templar. Needs shapely and numpy.

Usage: python3 scripts/templars.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson.

It writes public/templars. The borders are made as in scripts/crusades.py, from which the hand-drawn crusader
states come, for a larger part of Europe. The castles and houses of the order stand in PLACES below.
"""
import json,re
from concurrent.futures import ProcessPoolExecutor
import shapely
from shapely.geometry import box,shape
from shapely.ops import unary_union
import crusades,empires
from realms import coarse,share
from empires import KNOWN,at,rings,source

# West of this lies the ocean, elsewhere the map fades.
WINDOW=box(-11,29,45.5,60)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1130,1119,1136),(1146,1137,1150),(1160,1151,1163),(1185,1164,1186),(1188,1187,1190),(1214,1191,1228),(1230,1229,1239),
         (1241,1240,1243),(1254,1244,1264),(1275,1265,1288),(1290,1289,1291),(1307,1292,1311),(1319,1312,1325)]
# Classes: 1 Latin East with Cyprus, 4 Aragon, 5 Castile and León, 6 Portugal, 7 France, 8 England, 10 Holy Roman Empire.
CYPRUS=11 # until the realms are finished, because scripts/crusades.py treats classes up to 3 as drawn by hand
REALMS={'Kingdom of Cyprus':('Kingdom of Cyprus','Königreich Zypern',CYPRUS),'Crown of Aragon':('Crown of Aragon','Krone Aragón',4),'Kingdom of Aragon':('Aragon','Aragón',4),
        'County of Barcelona':('Barcelona','Barcelona',4),'León and Castile':('León and Castile','León und Kastilien',5),'Kingdom of Castile':('Castile','Kastilien',5),
        'Kingdom of León':('León','León',5),'Kingdom of Portugal':('Portugal','Portugal',6),'Kingdom of France':('Kingdom of France','Königreich Frankreich',7),
        'Kingdom of England':('Kingdom of England','Königreich England',8),'Angevin Empire':('Lands of the King of England','Länder des Königs von England',8),
        'Holy Roman Empire':('Holy Roman Empire','Heiliges Römisches Reich',10)}
NEIGHBOURS={'Kingdom of Alba':('Scotland','Schottland',0),'Kingdom of Scotland':('Scotland','Schottland',0),'Old Kingdom of Norway':('Norway','Norwegen',0),'Kingdom of Sweden':('Sweden','Schweden',0),
            'Kingdom of Denmark':('Denmark','Dänemark',0),'Kingdom of Navarre':('Navarre','Navarra',0),'Emirate of Granada':('Granada','Granada',0),'Taifa of Murcia':('Murcia','Murcia',0),
            'Poland':('Poland','Polen',0),'Teutonic Order':('Teutonic Order','Deutscher Orden',0),'Duchy of Pomerania':('Pomerania','Pommern',0),'Zirid Dynasty':('Zirids','Ziriden',0)}
# Lands that the source lists on their own and that belonged to a larger realm: pattern, first and last year, realm.
JOINED=[(r'County of (Urgell|Rosellón|Pallars Sobirà|Berga|Barcelona)',1137,1400,'Crown of Aragon'),(r'County of (Urgell|Rosellón|Pallars Sobirà|Berga)',1100,1136,'County of Barcelona'),
        (r'Kingdom of Aragon',1137,1400,'Crown of Aragon'),(r'Kingdom of Majorca',1100,1400,'Crown of Aragon'),
        (r'Kingdom of León',1100,1136,'León and Castile'),(r'Kingdom of Castile',1137,1163,'León and Castile'),(r'Crown of Castile',1100,1400,'Kingdom of Castile'),
        (r'County of Portugal',1100,1400,'Kingdom of Portugal'),(r'Norman England',1100,1153,'Kingdom of England'),(r'Norman England',1154,1200,'Angevin Empire'),(r'Duchy of Aquitaine',1204,1400,'Kingdom of England'),
        (r'Kingdom of Arles|Kingdom of Bohemia|Holy Roman Empire Minor States|Margraviate of Brandenburg|House of (Ascania|Wittelsbach|Luxembourg|Habsburg)|Duchy of Bavaria|County of (Savoy|Holland|Brabant)|Dauphiné|Patriarchate of Aquileia|Swiss Confederation',1100,1400,'Holy Roman Empire'),
        (r'Duch(y|ies) of (Poland|Greater Poland|Masovia|Opole|Sandomierz|Silesia|Wrocław|Kuyavia|Kalisz|Głogów|Racibórz|Legnica|Bytom|Jawor)|Kingdom of Poland|Grand Duchy of Kraków',1100,1400,'Poland'),
        (r'Angevins|Duchy of (Aquitaine|Brittany|Burgundy)|County of (?!Savoy|Holland|Brabant|Portugal|Barcelona|Tripoli|Edessa)',1100,1400,'Kingdom of France')]

# Where the facts on a place come from.
PAGES={'T':"https://www.treccani.it/enciclopedia/templari_(Enciclopedia-dell'-Arte-Medievale)/",'O':"https://www.treccani.it/enciclopedia/tomar_(Enciclopedia-dell'-Arte-Medievale)/",
       'D':'https://tu-dresden.de/gsw/fovog/textedaten/templerlexikon/templerniederlassungen','V':'https://patrimoni.gencat.cat/en/monuments/monuments/miravet-castle/miravet-castle',
       'L':'https://www.british-history.ac.uk/vch/london/vol1/pp485-491','R':'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/order-christ',
       'N':'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/knights-montesa','A':'https://archive.org/details/historyofknights00addi'}
# rank | English | German | today's name | position | kind | years | source | note in English and German
# Kinds: c seat of the order or main house of a province, f castle, t house, s seat of a successor, none for other towns.
# Years: 1149-1187 held in these years, b1172 held by this year, m1229 first recorded, ? first year not known here.
# Houses without a first year are shown from 1180, or from the year after the question mark. An end in 1311 means until the order was dissolved.
# The source is a letter from PAGES or an item of Wikidata.
PLACES='''0|Jerusalem||||35.2298,31.7784|c|1119-1187|T|Seat of the master, in the Aqsa Mosque on the Temple Mount, which the crusaders called Solomon's Temple.|Sitz des Meisters, in der Aqsa-Moschee auf dem Tempelberg, die die Kreuzfahrer Tempel Salomos nannten.
0|Jerusalem||||35.2298,31.7784||1188-1325||
0|Acre|Akkon|||35.0690,32.9225||1119-1190||
0|Acre|Akkon|||35.0690,32.9225|c|1191-1291|T|Seat of the master after the loss of Jerusalem. The fortified house stood by the sea.|Sitz des Meisters nach dem Verlust Jerusalems. Das befestigte Haus stand am Meer.
1|Limassol||||33.0420,34.6720||1119-1290||
0|Limassol||||33.0420,34.6720|c|1291-1311|T|Last seat of the order, after the fall of Acre.|Letzter Sitz des Ordens, nach dem Fall Akkons.
0|Paris (Temple)|Paris (Temple)|||2.3622,48.8653|c|b1147-1311|T|Main house in France and bank of the French kings. The quarter of the Temple lay north of the city wall.|Haupthaus in Frankreich und Bank der französischen Könige. Das Viertel des Temple lag nördlich der Stadtmauer.
0|London (Temple)|London (Temple)|||-0.1104,51.5132|c|1128-1311|L|First in Holborn, by 1185 at the New Temple on the Thames, whose round church still stands.|Zuerst in Holborn, spätestens 1185 im New Temple an der Themse, dessen Rundkirche noch steht.
0|Rome|Rom|||12.48,41.9||||
0|Constantinople|Konstantinopel|Istanbul||28.97,41.01||||
1|Antioch|Antiochia|Antakya||36.165,36.204||||
1|Tripoli|Tripolis|||35.8440,34.4335||||
1|Tyre|Tyrus|Sur||35.1960,33.2705||||
1|Damascus|Damaskus|||36.3065,33.5116||||
1|Aleppo||||37.1625,36.1990||||
1|Cairo|Kairo|||31.2600,30.0460||||
1|Damietta||||31.815,31.42||||
1|Ascalon|Askalon|Ashkelon|Aschkelon|34.5470,31.6640||||
1|Jaffa||||34.7520,32.0545||||
1|Famagusta||||33.9430,35.1250||||
1|Marseille||||5.37,43.296||||
1|Venice|Venedig|||12.34,45.435||||
1|Genoa|Genua|||8.93,44.408||||
1|Messina||||15.554,38.193||||
1|Barcelona||||2.177,41.383||||
1|Lisbon|Lissabon|||-9.139,38.713||||
1|Toledo||||-4.024,39.857||||
1|Zaragoza|Saragossa|||-0.877,41.656||||
1|Cologne|Köln|||6.96,50.938||||
2|Vienne||||4.874,45.526||||
2|Poitiers||||0.34,46.58||||
2|Clairvaux||||4.789,48.147||||
2|Chinon||||0.2428,47.1669||||
2|Mansura||||31.381,31.041||1219-1325||
1|Gaza||||34.4645,31.5040|f|1149-1187|T|A fortress against Egyptian Ascalon, given to the order in 1149.|Eine Festung gegen das ägyptische Askalon, dem Orden 1149 übergeben.
1|Safed||||35.4938,32.9690|f|1168-1188,1240-1266|T|Bought from King Amalric in 1168 with its town and district.|1168 mit Stadt und Umland von König Amalrich gekauft.
1|Château Pèlerin||Atlit||34.9345,32.7065|f|1217-1291|T|Built by the order and pilgrims on a headland. It was never taken by assault.|Vom Orden und von Pilgern auf einer Landzunge erbaut. Im Sturm wurde die Burg nie erobert.
1|Tortosa||Tartus||35.8745,34.8895|f|1152-1291|T|Main castle of the order in the County of Tripoli.|Hauptburg des Ordens in der Grafschaft Tripolis.
2|Baghras (Gaston)||Bakras||36.2237,36.4267|f|b1137-1188,1216-1268|T|Guard of the Belen Pass in the Amanus Mountains. Byzantines and Armenians held it at times before 1172.|Wächter des Belen-Passes im Amanusgebirge. Vor 1172 hielten sie zeitweise Byzantiner und Armenier.
2|Trapessac||Darbsak||36.3655,36.532|f|b1137-1188|T||
2|Chastel Blanc||Safita||36.1170,34.8207|f|?-1271|T|Its keep, with a chapel below and a hall above, still stands.|Ihr Wohnturm mit Kapelle unten und Saal oben steht noch.
3|Arima||Al-Arimah||36.0270,34.7440|f|?-1187|T|The year in which the order lost it is not certain.|Das Jahr, in dem der Orden sie verlor, ist nicht sicher.
2|Beaufort||||35.5317,33.3240|f|1260-1268|T||
2|Sidon||Saida||35.3705,33.5631||1119-1259||
2|Sidon||Saida||35.3705,33.5631|f|1260-1291|T|Town and sea castle, bought from their lord in 1260.|Stadt und Seeburg, 1260 von ihrem Herrn gekauft.
2|Toron des Chevaliers||Latrun||34.9805,31.8365|f|1141-1187|T|Built by a Castilian count between 1137 and 1141 and given to the order.|Zwischen 1137 und 1141 von einem kastilischen Grafen erbaut und dem Orden übergeben.
3|Castellum Arnaldi||Yalo||35.024,31.842|f|b1179-1187|T||
3|Maldoim||Qalaat ad-Damm||35.3600,31.8180|f|?-1187|T|A small castle on the road of the pilgrims from Jerusalem to the Jordan.|Eine kleine Burg an der Straße der Pilger von Jerusalem zum Jordan.
2|Ahamant||Amman||35.9340,31.9550|f|1166-1187|T|Given by Philip of Milly when he joined the order, whose master he became.|Von Philipp von Milly beim Eintritt in den Orden übergeben, dessen Meister er wurde.
3|La Fève||Merhavia||35.3080,32.6060|f|b1172-1187|T|From here the master rode to the Springs of Cresson in May 1187.|Von hier ritt der Meister im Mai 1187 zu den Quellen von Cresson.
2|Chastellet (Jacob's Ford)|Chastellet (Jakobsfurt)|||35.6280,33.0050|f|1178-1179|T|Built from October 1178 and destroyed by Saladin in August 1179.|Ab Oktober 1178 erbaut und im August 1179 von Saladin zerstört.
3|Le Destroit||Atlit||34.9430,32.7090|f|?-1216|T|A tower at a narrow place of the coast road, given up for Château Pèlerin.|Ein Turm an einer Engstelle der Küstenstraße, für Château Pèlerin aufgegeben.
2|Ruad||Arwad||35.8570,34.8555|f|1300-1302|T|The last foothold off the Syrian coast.|Der letzte Stützpunkt vor der syrischen Küste.
3|Gastria||||33.9900,35.3300|f|?1192-1311|T|Little is known of this castle.|Über diese Burg ist wenig bekannt.
3|Khirokitia||||33.3420,34.7960|f|?1192-1311|T||
3|Yermasogeia||||33.0870,34.7170|f|?1192-1311|T||
1|Miravet||||0.5936,41.0356|f|1153-1311|V|Seat of the provincial master and his archive in the late 13th century. Besieged by the king for a year from late 1307.|Im späten 13. Jahrhundert Sitz des Provinzmeisters und seines Archivs. Ab Ende 1307 ein Jahr lang vom König belagert.
1|Monzón||||0.1916,41.9091|f|1143-1311|T|Main house in Aragon. The young King James I grew up here from 1214 to 1217.|Haupthaus in Aragón. Von 1214 bis 1217 wuchs hier der junge König Jakob I. auf.
2|Gardeny||Lleida||0.6150,41.6086|f|1149-1311|T|A fortified house on the hill above Lleida, received after the city was taken.|Ein befestigtes Haus auf dem Hügel über Lleida, nach der Eroberung der Stadt erhalten.
2|Granyena||||1.2453,41.6240|f|1131-1311|T|First castle given to the order in Catalonia.|Die erste Burg, die der Orden in Katalonien erhielt.
2|Barberà||||1.2272,41.4114|f|1132-1311|T|Given in 1132 and promised again in 1143.|1132 geschenkt und 1143 noch einmal zugesagt.
3|Barbens||||1.0186,41.6792|t|?-1311|T||
3|Palau||||2.1729,41.5757|t|?-1311|T||
3|Ascó||||0.5660,41.1797|f|1210-1311|T||
3|Horta||Horta de Sant Joan||0.3171,40.9540|f|1174-1311|T||
3|Tortosa (Spain)|Tortosa (Spanien)|||0.5210,40.8150|t|1148-1311|T|A fifth of the city, for help in taking it.|Ein Fünftel der Stadt, als Lohn für die Hilfe bei ihrer Eroberung.
3|Encinacorba||||-1.2767,41.2852|f|1175-1311|T||
3|Cantavieja||||-0.4056,40.5264|f|1196-1311|T||
3|Castellote||||-0.3221,40.8015|f|1196-1311|Q2968787||
3|Xivert||||0.2551,40.3079|f|1233-1311|T||
2|Peñíscola||||0.4079,40.3588|f|1294-1311|T|The last great castle of the order, unfinished when it was dissolved.|Die letzte große Burg des Ordens, bei seiner Auflösung noch unvollendet.
3|Ares||Ares del Maestrat||-0.1327,40.4568|f|1294-1311|T||
3|Culla||||-0.1657,40.3365|f|1303-1311|T||
3|Burriana||||-0.0839,39.8896|t|1233-1311|T||
2|Majorca (Temple)|Mallorca (Temple)|Palma||2.6549,39.5678|f|1229-1311|T||
1|Tomar||||-8.4176,39.6034|c|1160-1311|O|Main castle in Portugal, begun in March 1160 by the master Gualdim Pais. Its round church is inspired by the Holy Sepulchre.|Hauptburg in Portugal, im März 1160 von Meister Gualdim Pais begonnen. Ihre Rundkirche folgt dem Heiligen Grab.
3|Almourol||||-8.3838,39.4619|f|1171-1311|O|On an island in the Tagus.|Auf einer Insel im Tejo.
2|Soure||||-8.6261,40.0569|f|1128-1311|T|Given by Teresa of Portugal, the first castle of the order in Iberia.|Von Teresa von Portugal geschenkt, die erste Burg des Ordens auf der Iberischen Halbinsel.
3|Pombal||||-8.6247,39.9139|f|?-1311|T||
3|Longroiva||||-7.2086,40.9639|f|1147-1311|T||
2|Castelo Branco||||-7.4961,39.8255|f|1214-1311|T||
3|Idanha-a-Velha||||-7.1439,39.9956|f|?-1311|T||
3|Monsanto||||-7.1139,40.0356|f|?-1311|T||
3|Salvaterra do Extremo||||-6.9145,39.8825|f|?1214-1311|T||
1|Ponferrada||||-6.5936,42.5442|f|b1176-1311|T|Guarded the bridge of the road to Santiago over the Sil.|Schützte die Brücke des Jakobswegs über den Sil.
3|Calatrava||||-3.8370,39.0730|f|?1147-1157|T|The order gave this frontier castle up. The Order of Calatrava was founded to hold it.|Der Orden gab diese Grenzburg auf. Um sie zu halten, entstand der Orden von Calatrava.
3|Coria||||-6.5360,39.9841|f|1168-1174|T|Given by the king of León and lost to the Almohads.|Vom König von León geschenkt und an die Almohaden verloren.
3|Alcañices||||-6.3584,41.6948|f|?-1311|T||
3|San Pedro de Latarce||||-5.3259,41.7356|f|1220-1311|T||
3|Villalcázar de Sirga||||-4.5425,42.3170|t|?-1311|T||
2|Jerez de los Caballeros||||-6.7701,38.3189|f|1230-1311|T||
3|Alconchel||||-7.0683,38.5222|f|1230-1311|T||
3|Burguillos||||-6.5911,38.3861|f|1230-1311|T||
3|Fregenal||||-6.6532,38.1706|f|1230-1311|T||
3|Capilla||||-5.0855,38.8207|f|1236-1311|T||
3|Almorchón||||-5.3154,38.6954|f|1236-1311|T||
2|Caravaca||||-1.8600,38.1075|f|?1244-1311|T||
3|Bullas||||-1.6723,38.0467|f|?1244-1311|T||
2|Payns||||3.9500,48.3800|t|?1130-1311|Q2985897|Home of the founder, Hugh of Payns.|Heimat des Gründers Hugo von Payns.
2|Troyes||||4.0744,48.2958|t|?1130-1311|Q2985931|Here a council gave the order its rule in January 1129.|Hier gab ein Konzil dem Orden im Januar 1129 seine Regel.
2|Coulommiers||||3.0945,48.8239|t|?-1311|T|One of the most complete houses that remain, with chapel and barn.|Eines der am besten erhaltenen Häuser, mit Kapelle und Scheune.
2|Laon||||3.6271,49.5630|t|?-1311|T|Its eight-sided chapel still stands.|Die achteckige Kapelle steht noch.
2|Reims||||4.0335,49.2596|t|?-1311|Q2985902||
3|Mont-de-Soissons||||3.4453,49.3236|t|?-1311|Q2985956||
3|Moisy-le-Temple||||3.0825,49.1148|t|?-1311|Q2985888||
3|Ivry-le-Temple||||2.0300,49.2286|t|?-1311|T||
3|Louvières||||1.7292,49.1508|t|?-1311|Q2985795||
3|Sours||||1.5981,48.4106|t|?-1311|Q2985925||
3|Savigny-le-Temple||||2.5826,48.5741|t|?-1311|Q2985919||
3|Passy-Grigny||||3.6986,49.1453|t|?-1311|Q2985895||
3|Coulours||||3.5836,48.1674|t|?-1311|Q2985838||
3|Avalleur||||4.3500,48.0983|t|?-1311|Q2985796||
3|Mormant||||5.1225,47.9794|t|?-1311|Q68164832||
3|Bure||||4.9060,47.7435|t|?-1311|Q2985825||
3|Épailly||||4.7175,47.9306|t|?-1311|Q2985798||
2|Beaune||||4.8389,47.0242|t|?-1311|Q2985810|Jacques de Molay was received into the order here in 1265.|Hier wurde Jacques de Molay 1265 in den Orden aufgenommen.
2|Metz||||6.1698,49.1145|t|?-1311|T|Its eight-sided chapel still stands.|Die achteckige Kapelle steht noch.
3|Libdeau||||5.9197,48.7137|t|?-1311|Q2985880||
3|Arbois||||5.7715,46.8983|t|?-1311|Q16010735||
3|Villemoison||||2.9851,47.4094|t|?-1311|Q2985937||
2|Arville||||0.9481,48.0641|t|?-1311|Q2985794|A farm with church, gate and barn, still largely standing.|Ein Gut mit Kirche, Tor und Scheune, das zum großen Teil noch steht.
3|Renneville||||0.9452,49.0967|t|?-1311|Q22950919||
3|Sainte-Vaubourg||||0.9931,49.3716|t|?-1311|T||
3|Baugy||||-0.8200,49.1747|t|?-1311|Q2985804||
3|Courval||||-0.6412,48.8695|t|?-1311|Q2985839||
2|La Rochelle||||-1.1531,46.1592|t|?-1311|Q2985874|Port of the order on the Atlantic.|Hafen des Ordens am Atlantik.
3|Coudrie||||-1.7919,46.8544|t|?-1311|Q22963161||
3|Limerzel||||-2.3702,47.6557|t|?-1311|Q2985881||
3|La Nouée||Yvignac-la-Tour||-2.1540,48.3757|t|?-1311|Q22925534||
3|Auzon||||0.5431,46.7972|t|?-1311|Q2373986||
3|Cressac||||0.0191,45.4605|t|?-1311|T|The chapel keeps wall paintings of knights in battle.|Die Kapelle bewahrt Wandbilder kämpfender Ritter.
3|Angoulême||||0.1547,45.6483|t|?-1311|Q24930766||
3|Sallebruneau||||-0.1230,44.7309|t|?-1311|Q2985917||
3|Le Temple-sur-Lot||||0.5242,44.3795|t|?-1311|Q2985926||
2|Toulouse||||1.4422,43.5970|t|?-1311|Q21294337||
3|Montsaunès||||0.9376,43.1121|t|?-1311|T|The church of about 1180 keeps its painted vault.|Die Kirche von etwa 1180 bewahrt ihr bemaltes Gewölbe.
3|Vaour||||1.8026,44.0693|t|?-1311|Q2985935||
3|Lacapelle-Livron||||1.7851,44.2669|t|?-1311|Q2985865||
3|Paulhac||||1.5090,46.1188|t|?-1311|Q2985896||
3|Charrières||||1.7104,45.8495|t|?-1311|Q2985833||
3|Ydes||||2.4545,45.3360|t|?-1311|T||
3|Celles||||2.9600,45.1207|t|?-1311|Q2985829||
2|Douzens||||2.5975,43.1867|t|?-1311|Q2985847||
2|Mas Deu||||2.8365,42.6072|t|?-1311|T|Main house in Roussillon.|Haupthaus im Roussillon.
3|Collioure||||3.0840,42.5260|f|?-1311|Q25422456||
2|Sainte-Eulalie-de-Cernon||||3.1358,43.9825|t|?-1311|Q2971560|Main house on the Larzac plateau.|Haupthaus auf der Hochebene Larzac.
3|La Couvertoirade||||3.3170,43.9124|f|?-1311|Q2985869|The castle is the order's. The walls of the village are later work of the Hospitallers.|Die Burg stammt vom Orden. Die Mauern des Dorfes bauten später die Johanniter.
3|La Cavalerie||||3.1575,44.0000|t|?-1311|Q2985867||
3|Pézenas||||3.4237,43.4603|t|?-1311|Q2985899||
3|Jalès||||4.2219,44.3700|t|?-1311|Q2985862||
3|Montfrin||||4.5928,43.8778|t|?-1311|Q22996435||
2|Saint-Gilles||||4.4311,43.6778|t|?-1311|T||
3|Arles||||4.6286,43.6769|t|?-1311|Q22986050||
3|Avignon||||4.8043,43.9485|t|?-1311|T||
2|Richerenches||||4.9125,44.3601|t|?-1311|T||
3|Roaix||||5.0143,44.2462|t|?-1311|Q66615274||
3|Le Ruou||||6.3211,43.5522|t|?-1311|Q2985957||
2|Cressing||||0.6102,51.8378|t|?-1311|T|Two great timber barns of the order still stand.|Zwei große Holzscheunen des Ordens stehen noch.
3|Shipley||||-0.3708,50.9854|t|?-1311|T||
3|Strood||||0.4881,51.3886|t|?-1311|T||
3|Temple Ewell||||1.2695,51.1526|t|?-1311|A||
3|South Witham||||-0.6293,52.7626|t|?-1307|T|A small farm of the order, excavated whole.|Ein kleines Gut des Ordens, vollständig ausgegraben.
2|Temple Bruer||||-0.4962,53.0711|t|?-1311|T||
3|Aslackby||||-0.3884,52.8601|t|?-1311|T||
3|Willoughton||||-0.5995,53.4225|t|?-1311|A||
3|Garway||||-2.7949,51.8975|t|?-1311|T||
2|Balsall||||-1.6963,52.3814|t|?-1311|Q2985809||
3|Sandford||||-1.2314,51.7129|t|?-1311|Q119108074||
3|Temple Guiting||||-1.8705,51.9413|t|?-1311|Q7698549||
3|Templecombe||||-2.4181,51.0012|t|?-1311|Q7698774||
3|Trebeigh||||-4.3918,50.4793|t|?-1311|Q119108080||
3|Temple Newsam||||-1.4598,53.7844|t|?-1311|Q7698622||
3|Temple Hirst||||-1.0972,53.7193|t|?-1311|A||
3|Penhill||||-1.9466,54.2946|t|?-1311|Q7162827||
2|Balantrodoch||Temple||-3.0944,55.8169|t|?-1311|Q17828872|Main house in Scotland.|Haupthaus in Schottland.
2|Clontarf||||-6.2069,53.3646|t|?-1311|Q5135071||
2|Rome (Aventine)|Rom (Aventin)|||12.4772,41.8831|t|?-1311|T||
2|Perugia||||12.4093,43.1106|t|?-1311|T|The church of San Bevignate was built from 1256 to 1262 and keeps its paintings.|Die Kirche San Bevignate wurde von 1256 bis 1262 gebaut und bewahrt ihre Wandbilder.
3|San Gimignano||||11.0420,43.4690|t|?-1311|T||
3|Siena||||11.3270,43.3230|t|?-1311|T||
3|Isana||Livorno Ferraris||8.0800,45.2700|t|?-1311|T||
3|Ormelle||||12.4243,45.7778|t|?-1311|T||
2|Barletta||||16.2833,41.3167|t|?-1311|T|Main house in Apulia, port for the Holy Land.|Haupthaus in Apulien, Hafen für das Heilige Land.
3|Villers-le-Temple||||5.3693,50.5080|t|?-1311|Q98399182||
3|Haneffe||||5.3182,50.6398|t|?-1311|Q97183824||
3|Slype||||2.8461,51.1547|t|?-1311|A||
2|Mainz||||8.2710,50.0000|t|m1216-1311|D||
3|Trier||||6.6286,49.7532|t|m1228-1311|D||
3|Breisig||||7.3032,50.5062|t|m1227-1311|D||
3|Augsburg||||10.8980,48.3700|t|m1270-1311|D||
3|Moosbrunn||||11.1892,48.8495|t|m1251-1311|D||
2|Brunswick|Braunschweig|||10.5268,52.2643|t|?-1311|D|In records from the middle of the 12th century.|Seit der Mitte des 12. Jahrhunderts belegt.
2|Süpplingenburg||||10.9167,52.2500|t|m1272-1311|D||
3|Halberstadt||||11.0667,51.9000|t|m1205-1306|D||
3|Magdeburg||||11.6350,52.1310|t|m1262-1311|D||
3|Mücheln||||11.8275,51.5758|t|m1269-1311|D||
2|Tempelhof||Berlin||13.3832,52.4636|t|?1205-1311|D|In records from the early 13th century. A district of Berlin keeps the name.|Seit dem frühen 13. Jahrhundert belegt. Ein Berliner Stadtteil trägt den Namen.
3|Lietzen||||14.3419,52.4708|t|m1229-1311|D||
1|Castro Marim||||-7.4425,37.2197|s|1319-1325|R|First seat of the Order of Christ, which took over the Templars of Portugal in 1319.|Erster Sitz des Christusordens, der 1319 die Templer Portugals aufnahm.
1|Tomar||||-8.4176,39.6034|s|1319-1325|O|Held by the Order of Christ from 1319, later its seat.|Ab 1319 im Besitz des Christusordens, später sein Sitz.
1|Montesa||||-0.6430,38.9510|s|1319-1325|N|Seat of an order founded by the pope in 1317 for the Templar lands in Valencia. The first knights were received in 1319.|Sitz eines Ordens, den der Papst 1317 für die Güter der Templer in Valencia gründete. Die ersten Ritter wurden 1319 aufgenommen.'''
SORTS={'c':['Seat of the Templars','Sitz der Templer'],'f':['Castle of the Templars','Burg der Templer'],'t':['House of the Templars','Haus der Templer'],'s':['Seat of a successor order','Sitz eines Nachfolgeordens']}

def prepare():
    """Cut the land for this map and give the realms their names here."""
    empires.prepare()
    empires.LAND=unary_union([shape(f['geometry']).buffer(0).intersection(box(-13,27,48,62)) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
    crusades.WINDOW=WINDOW
    # Fine borders only for the Levant, to keep the file small.
    crusades.LINE=.045
    crusades.rings=lambda area,within,unit,least:rings(area,max(within,.0035),unit,least) if area.centroid.x>30 else rings(area,.055,unit,max(least,.02))
    crusades.LATIN={k:(en,de,1 if k in 'JTAE' else 0) for k,(en,de,_) in crusades.LATIN.items()}
    crusades.OWN=REALMS;crusades.PROVINCES='1115|1188|Oultrejordain|Oultrejordain|35.75,30.8'
    KNOWN.update(NEIGHBOURS)
    before=crusades.neighbour
    def neighbour(name,area,year):
        # The lands of the counts of Anjou: Anjou and Maine in France, Provence in the Empire, and Naples.
        if name=='Capetian House of Anjou':
            france,provence=box(-6,46,4,50),box(4,42.5,7.8,45.5)
            return [('Kingdom of France',area.intersection(france)),('Holy Roman Empire',area.intersection(provence)),(name,area.difference(france.union(provence)))]
        for pattern,first,last,realm in JOINED:
            if first<=year<=last and re.fullmatch(pattern if '(?!' not in pattern else pattern+'.*',name):return [(realm,area)]
        return before(name,area,year)
    crusades.neighbour=neighbour
def period(job):
    done=crusades.period(job)
    for r in done['realms']:
        if r[4]==CYPRUS:r[4]=1
    return done

def words(spans,start,german):
    """The years of a place as a sentence."""
    if spans[-1][1]==1311:
        end='bis zur Auflösung des Ordens 1307–1312' if german else 'until the order was dissolved, 1307–1312'
        return {'?':('Im Besitz der Templer ' if german else 'Held by the Templars ')+end+('. Das erste Jahr ist hier nicht bekannt.' if german else '. The first year is not known here.'),
                'm':('Danach im Besitz der Templer ' if german else 'Held by the Templars ')+end+'.','b':(f'Spätestens {spans[0][0]} im Besitz der Templer, ' if german else f'Held by the Templars by {spans[0][0]} and ')+end+'.',
                '':(f'Ab {spans[0][0]} im Besitz der Templer, ' if german else f'Held by the Templars from {spans[0][0]} ')+end+'.'}[start]
    if start in('?','m'):return f'Bis {spans[0][1]} im Besitz der Templer.'+(' Das erste Jahr ist hier nicht bekannt.' if start=='?' else '') if german else f'Held by the Templars until {spans[0][1]}.'+(' The first year is not known here.' if start=='?' else '')
    list_=(' und ' if german else ' and ').join(f'{a}–{b}' for a,b in spans)
    if start=='b':return f'Im Besitz der Templer {list_}, vielleicht schon früher.' if german else f'Held by the Templars {list_}, perhaps earlier too.'
    return f'Im Besitz der Templer {list_}.' if german else f'Held by the Templars {list_}.'
def places():
    out=[]
    for row in PLACES.splitlines():
        rank,en,de,later,*rest=row.split('|')
        # A German form of today's name may follow the English one.
        spaeter,where,kind,years,page,*note=rest
        note=note+['']*(2-len(note));lon,lat=at(where)
        spans=[];start=''
        for part in filter(None,years.split(',')):
            head,first,last=re.fullmatch(r'([?bm]?)(\d*)-(\d+)',part).groups()
            start=start or head
            spans.append((int(first or 1180),int(last)))
        base=[int(rank),lon,lat,en,de,later,spaeter,'c' if kind=='s' else kind]
        if not kind:
            out.append(base+(list(spans[0]) if spans else []));continue
        assert page and spans,en
        page=PAGES.get(page) or page
        dates=[['m',spans[0][0],9,0,page]] if start=='m' else []
        texts=[' '.join(filter(None,[note[g],words(spans,start,g) if kind!='s' else ''])) for g in (0,1)]
        for first,last in spans:out.append([*base,first,last,[dates,['',0,0,''],SORTS[kind],[*texts,page]]])
    return sorted(out,key=lambda r:r[0])

def save(name,data):
    out=crusades.root/'public/templars';out.mkdir(exist_ok=True)
    (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(name,(out/(name+'.json')).stat().st_size//1024,'KB')

if __name__=='__main__':
    listed=places()
    with ProcessPoolExecutor(4,initializer=prepare) as pool:done=list(pool.map(period,PERIODS))
    prepare()
    land=empires.LAND.intersection(WINDOW)
    lands=share(done)
    lands['shapes']=coarse(lands['shapes'],2)
    save('map',dict(land=rings(land,.02,1000,.0015),**lands,places=listed))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
