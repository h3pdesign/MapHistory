#!/usr/bin/env python3
"""Build the map of the early Islamic world in public/caliphates. Needs shapely, pyshp and NumPy.

Usage: python3 scripts/caliphates.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.zip      https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip (public domain)
Regions, towns and trade routes are listed below by hand.
"""
import gzip,json,sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path
import numpy as np
import shapefile
from realms import coarse
import shapely
from realms import fine
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
window=box(-25,-12,125,66)

# First and last year of a period, the year of its borders, and its name.
periods='''
622 634 633|Arabia united|Arabien geeint
635 661 655|First four caliphs|Die ersten vier Kalifen
662 750 740|Umayyad caliphate|Kalifat der Umayyaden
751 850 800|Early Abbasids|Frühe Abbasiden
851 930 900|Regional dynasties|Regionale Dynastien
931 1030 970|Three caliphates|Drei Kalifate
1031 1055 1040|Taifas and early Seljuks|Taifas und frühe Seldschuken
1056 1150 1090|Seljuks and Almoravids|Seldschuken und Almoraviden
1151 1230 1180|Ayyubids and Almohads|Ayyubiden und Almohaden
1231 1258 1250|The Mongol advance|Vormarsch der Mongolen'''
# Name in Cliopatria, English and German label, colour. Colour 0 is a caliphate, 9 a neighbour.
# A year limits a neighbour in the far east to the periods from then to 850.
realms='''
Rashidun Caliphate|Caliphate|Kalifat|0
Umayyad Caliphate|Umayyad Caliphate|Kalifat der Umayyaden|0
Abbasid Caliphate|Abbasid Caliphate|Kalifat der Abbasiden|0
Emirate of Córdoba|Emirate of Córdoba|Emirat von Córdoba|1
Caliphate of Córdoba|Caliphate of Córdoba|Kalifat von Córdoba|1
Fatimid Caliphate|Fatimid Caliphate|Kalifat der Fatimiden|2
Almohad Caliphate|Almohads|Almohaden|1
Idrisids|Idrisids|Idrisiden|3
Rustamid Dynasty|Rustamids|Rustamiden|5
Aghlabid Dynasty|Aghlabids|Aghlabiden|2
Barghawata Conference|Barghawata|Barghawata|4
Emirate of Nekor|||4
Emirate of Sicily|Sicily|Sizilien|2
Emirate of Crete|Crete|Kreta|5
Tulunids|Tulunids|Tuluniden|3
Samanid Empire|Samanids|Samaniden|4
Sind-Habbari Dynasty|Habbarids of Sind|Habbariden von Sind|3
Ziyadid Dynasty|Ziyadids|Ziyadiden|5
Zaydi Alid dynasties|Zaydis|Zaiditen|1
Qarmatians|Qarmatians|Qarmaten|2
Sajid Dynasty|Sajids|Sadschiden|5
Shirvan|Shirvan|Schirwan|1
Buyid Dynasty|Buyids|Buyiden|5
Uqaylid Dynasty|Uqaylids|Uqailiden|3
Hamdanid Emirates|Hamdanids|Hamdaniden|4
Ziyarid Dynasty|Ziyarids|Ziyariden|3
Ghaznavid Empire|Ghaznavids|Ghaznawiden|1
Great Seljuk Empire|Seljuk Empire|Reich der Seldschuken|4
Almoravid Dynasty|Almoravids|Almoraviden|1
Eastern Kara-Khanids|Karakhanids|Karachaniden|3
Kara-Khanids|Karakhanids|Karachaniden|3
Taifa of Seville|Seville|Sevilla|3
Taifa of Badajoz|Badajoz|Badajoz|5
Taifa of Toledo|Toledo|Toledo|2
Taifa of Zaragoza|Zaragoza|Saragossa|4
Taifa of Valencia|Valencia|Valencia|5
Taifa of Granada|Granada|Granada|2
Taifa of Almería|||4
Taifa of Tortosa|||2
Taifa of Albarracín|||3
Taifa of Dénia|||3
Taifa of Alpuente|||4
Taifa of Córdoba|Córdoba|Córdoba|1
Taifa of Algeciras|||4
Taifa of Arcos|||5
Taifa of Carmona|||4
Taifa of Morón|||2
Taifa of Niebla|||4
Taifa of Ronda|||3
Taifa of Saltés and Huelva|||5
Taifa of Santa Maria do Algarve|||4
Taifa of Silves|||2
Hammadid Dynasty|Hammadids|Hammadiden|3
Zirid Dynasty|Zirids|Ziriden|5
Najahid Dynasty|Najahids|Nadschahiden|5
Uyunid Emirate|Uyunids|Uyuniden|2
Zurayid Dynasty|||2
Ayyubid Sultanate|Ayyubids|Ayyubiden|3
Zengid Dynasty|Zengids|Zengiden|5
Sultanate of Rum|Sultanate of Rum|Sultanat Rum|2
Danishmendids|Danishmendids|Danischmendiden|1
Khwarezmid Dynasty|Khwarazm|Choresmien|2
Ghurid Dynasty|Ghurids|Ghuriden|5
Nabhani Dynasty|Oman|Oman|1
Marinid Sultanate|Marinids|Meriniden|1
Zayyanid Dynasty|Zayyanids|Zayyaniden|4
Hafsid Dynasty|Hafsids|Hafsiden|2
Emirate of Granada|Granada|Granada|5
Mamluk Sultanate|Mamluks|Mamluken|3
Rasulid Dynasty|Rasulids|Rasuliden|5
Mamluk Dynasty|Delhi Sultanate|Sultanat von Delhi|2
Sasanian Empire|Sasanian Empire|Sassanidenreich|9
Byzantine Empire|Byzantine Empire|Byzantinisches Reich|9
Ghassanids|Ghassanids|Ghassaniden|9
Lakhmid Kingdom|Lakhmids|Lachmiden|9
Visigothic Kingdom|Visigoths|Westgoten|9
Kingdom of the Franks|Franks|Franken|9
West Franks|West Francia|Westfranken|9
Khazaria|Khazars|Chasaren|9
Turk Shahis|Turk Shahis|Turk-Schahi|9
Western Göktürks|Western Turks|Westtürken|9
Türgesh|Türgesh|Türgesch|9
Tang Dynasty|Tang China|China der Tang|9|662
Tibetan Empire|Tibetan Empire|Tibetisches Reich|9|662
Oghuz Turks|Oghuz|Ogusen|9
Makuria|Makuria|Makuria|9
Alodia|Alodia|Alodien|9
Kingdom of Axum|Aksum|Aksum|9
Ghana Empire|Ghana|Ghana|9
Kingdom of Asturias|Asturias|Asturien|9
Kingdom of León|León|León|9
Kingdom of Castile|Castile|Kastilien|9
Crown of Castile|Castile|Kastilien|9
Crown of Aragon|Aragon|Aragón|9
Kingdom of Aragon|Aragon|Aragón|9
Kingdom of Portugal|Portugal|Portugal|9
Kingdom of Georgia|Georgia|Georgien|9
Bagratid Armenia|Armenia|Armenien|9
Kingdom of Jerusalem|Jerusalem|Jerusalem|9
County of Tripoli|||9
Principality of Antioch|Antioch|Antiochia|9
Armenian Kingdom of Cilicia|Cilicia|Kilikien|9
Norman Italy|Normans|Normannen|9
Kingdom of Sicily|Sicily|Sizilien|9
Kara-Khitans|Qara Khitai|Kara Kitai|9
Nicaean Empire|Nicaea|Nikaia|9
Mongol Empire|Mongol Empire|Mongolenreich|9'''
# Provinces and regions named on the map of the conquests, with the room for the name in degrees.
regions='''
Arabia|Arabien|45,23.6|12
Yemen|Jemen|45.4,15.5|5
Oman|Oman|56.6,22|4
Syria|Syrien|38.4,34.9|5
Iraq|Irak|44.6,32.1|5
Jazira|Dschazira|40.6,36.5|4
Egypt|Ägypten|29.6,27.2|7
Barqa|Barka|22,31.4|4
Ifriqiya|Ifrikija|9.6,34|5
Maghreb|Maghreb|-3.6,33.2|9
al-Andalus|al-Andalus|-4,39.2|8
Fars|Fars|53,29.2|5
Jibal|Dschibal|49.6,34.2|5
Khurasan|Chorasan|59.6,35.8|8
Sistan|Sistan|62,31|4
Transoxiana|Transoxanien|65.6,40.2|6
Armenia|Armenien|44.4,40.1|4
Sind|Sind|68.4,26.8|4
Kirman|Kirman|57.4,30|4'''
# Rank, name, German name if different, position, first year on the map, note in English and German.
towns='''
0|Mecca|Mekka|39.826,21.423|||
0|Medina||39.611,24.468||Seat of the caliphs until 656|Sitz der Kalifen bis 656
0|Damascus|Damaskus|36.306,33.511||Umayyad capital 661–744|Hauptstadt der Umayyaden 661–744
0|Baghdad|Bagdad|44.37,33.34|762|Abbasid capital from 762|Hauptstadt der Abbasiden ab 762
0|Córdoba||-4.779,37.879||Umayyad capital 756–1031|Hauptstadt der Umayyaden 756–1031
0|Cairo|Kairo|31.261,30.046|969|Fatimid capital from 973|Hauptstadt der Fatimiden ab 973
0|Jerusalem||35.235,31.778|||
0|Kairouan||10.104,35.681|670|Aghlabid capital|Hauptstadt der Aghlabiden
0|Samarkand||66.975,39.655|||
0|Bukhara|Buchara|64.415,39.775||Samanid capital from 892|Hauptstadt der Samaniden ab 892
0|Merv|Merw|62.17,37.663||Seat of al-Ma'mun until 819|Sitz al-Mamuns bis 819
0|Constantinople|Konstantinopel|28.98,41.008|||
1|Fustat||31.236,30.006|641||
1|Alexandria||29.9,31.2|||
1|Kufa||44.401,32.03|638||
1|Basra||47.75,30.39|636||
1|Samarra||43.874,34.2|836|Abbasid capital 836–892|Hauptstadt der Abbasiden 836–892
1|Raqqa|Rakka|39.03,35.945||Seat of Harun al-Rashid 796–808|Sitz Harun ar-Raschids 796–808
1|Mosul|Mossul|43.13,36.345|||
1|Aleppo||37.157,36.199|||
1|Isfahan||51.67,32.66|||
1|Rayy|Rey|51.44,35.59|||
1|Nishapur|Nischapur|58.83,36.17|||
1|Balkh|Balch|66.897,36.758|||
1|Shiraz|Schiras|52.54,29.61|693||
1|Hamadan||48.515,34.8|||
1|Herat||62.19,34.345|||
1|Ghazni||68.42,33.56|||
1|Gurganj|Gurgandsch|59.14,42.32|||
1|Siraf||52.34,27.667|||
1|Daybul|Daibul|67.52,24.75|||
1|Multan||71.47,30.2|||
1|Mansura||68.777,25.882|738||
1|Aden||45.033,12.785|||
1|Sanaa||44.215,15.354|||
1|Zabid||43.315,14.195|820||
1|Jeddah|Dschidda|39.187,21.484|||
1|Tunis||10.17,36.8|698||
1|Mahdia||11.06,35.505|921|Fatimid capital 921–948|Hauptstadt der Fatimiden 921–948
1|Tripoli|Tripolis|13.18,32.9|||
1|Fez|Fès|-4.977,34.065|789|Idrisid capital|Hauptstadt der Idrisiden
1|Marrakesh|Marrakesch|-7.989,31.629|1070|Almoravid and Almohad capital|Hauptstadt der Almoraviden und Almohaden
1|Sijilmasa|Sidschilmasa|-4.278,31.281|757||
1|Tangier|Tanger|-5.812,35.785|||
1|Ceuta||-5.31,35.889|||
1|Seville|Sevilla|-5.99,37.386|||
1|Toledo||-4.024,39.857|||
1|Granada||-3.598,37.178|1013||
1|Zaragoza|Saragossa|-0.878,41.656|||
1|Valencia||-0.375,39.475|||
1|Almería||-2.467,36.84|955||
1|Palermo||13.361,38.115|||
1|Tahert|Tahart|1.315,35.42|761|Rustamid capital|Hauptstadt der Rustamiden
2|Mérida||-6.345,38.918|||
2|Badajoz||-6.97,38.882|875||
2|Málaga||-4.418,36.721|||
2|Lisbon|Lissabon|-9.133,38.712|||
2|Coimbra||-8.428,40.208|||
2|Tudela||-1.606,42.065|802||
2|Barcelona||2.176,41.383|||
2|Narbonne||3.003,43.184|||
2|Murcia||-1.13,37.984|825||
2|Medina Azahara||-4.867,37.888|936|Palace city of Abd al-Rahman III|Palaststadt Abd ar-Rahmans III.
2|Palma||2.65,39.569|902||
2|Meknes||-5.56,33.895|||
2|Rabat||-6.836,34.024|1150||
2|Tlemcen||-1.315,34.883|||
2|Aghmat||-7.8,31.422|||
2|Algiers|Algier|3.061,36.786|960||
2|Qal'a of Beni Hammad|Kalaa der Beni Hammad|4.787,35.818|1007||
2|Béjaïa||5.084,36.755|1067||
2|Constantine||6.614,36.366|||
2|Sousse||10.637,35.827|||
2|Gabès||10.098,33.888|||
2|Barqa|Barka|20.89,32.49|||
2|Zawila||15.122,26.167|||
2|Ghadames||9.496,30.133|||
2|Awdaghust|Audaghost|-10.417,17.433|||
2|Kumbi Saleh||-7.969,15.766|||
2|Syracuse|Syrakus|15.289,37.063|||
2|Mazara||12.589,37.651|||
2|Qayrawan al-Mansuriya|al-Mansurija|10.098,35.65|947||
2|Damietta|Damiette|31.813,31.417|||
2|Tinnis||32.232,31.2|||
2|Qus|Kus|32.764,25.915|||
2|Aswan|Assuan|32.898,24.089|||
2|Aydhab|Aidhab|36.49,22.332|||
2|Qulzum|Kulsum|32.55,29.974|||
2|Gaza||34.462,31.504|||
2|Ramla||34.868,31.926|716||
2|Tiberias||35.541,32.787|||
2|Acre|Akkon|35.069,32.921|||
2|Tyre|Tyrus|35.196,33.27|||
2|Tripoli (Syria)|Tripolis (Syrien)|35.844,34.437|||
2|Homs||36.716,34.731|||
2|Hama||36.753,35.135|||
2|Antioch|Antiochia|36.157,36.203|||
2|Tarsus||34.895,36.917|||
2|Malatya||38.364,38.42|||
2|Harran||39.031,36.864||Seat of Marwan II 744–750|Sitz Marwans II. 744–750
2|Edessa||38.793,37.158|||
2|Amida||40.237,37.914|||
2|Aqaba|Akaba|35.001,29.53|||
2|Tabuk||36.565,28.384|||
2|Khaybar|Chaibar|39.292,25.699|||
2|Taif||40.416,21.27|||
2|Najran|Nadschran|44.156,17.492|||
2|Anbar||43.717,33.38|||
2|Ctesiphon|Ktesiphon|44.581,33.094|||
2|Wasit||46.3,32.188|703||
2|Hira||44.4,31.96|||
2|Tikrit||43.68,34.607|||
2|Ahvaz|Ahwas|48.67,31.32|||
2|Shushtar|Schuschtar|48.857,32.045|||
2|Istakhr|Istachr|52.909,29.981|||
2|Hulwan|Hulwan|45.86,34.465|||
2|Qarmisin|Kermanschah|47.065,34.314|||
2|Nahavand|Nehawend|48.377,34.189|||
2|Qazvin|Qaswin|50.004,36.268|||
2|Damghan||54.348,36.168|||
2|Gurgan||55.17,37.25|||
2|Tus||59.52,36.48|||
2|Sarakhs|Sarachs|61.157,36.545|||
2|Tabriz|Täbris|46.292,38.08|||
2|Ardabil||48.293,38.251|||
2|Barda|Barda|47.126,40.374|||
2|Derbent||48.29,42.057|||
2|Tiflis||44.808,41.69|||
2|Dvin||44.577,40.005|||
2|Yazd||54.369,31.897|||
2|Sirjan|Sirdschan|55.735,29.48|||
2|Zaranj|Sarandsch|61.86,30.95|||
2|Bust||64.36,31.5|||
2|Kabul||69.17,34.52|||
2|Bamiyan||67.825,34.832|||
2|Termez|Termes|67.19,37.265|||
2|Amul|Amul|63.58,39.03|||
2|Paykand|Paikend|64.01,39.585|||
2|Kath|Kath|61,41.68|||
2|Tashkent|Taschkent|69.28,41.31|||
2|Akhsikath|Achsikath|71.36,40.89|||
2|Isfijab|Isfidschab|69.76,42.32|||
2|Talas||71.37,42.9|||
2|Balasagun||75.25,42.746|||
2|Kashgar|Kaschgar|75.99,39.47|||
2|Hormuz|Hormus|57.08,27.09|||
2|Sohar|Suhar|56.745,24.36|||
2|Muscat|Maskat|58.594,23.615|||
2|al-Hasa|al-Hasa|49.6,25.4|||
2|Alor||68.956,27.66|||
2|Lahore|Lahor|74.31,31.585|||
2|Shihr|Schihr|49.606,14.757|||
2|Itil||47.9,46.1|||
2|Bulghar|Bolgar|49.05,54.975|||
2|Ascalon|Askalon|34.547,31.663|||
2|Konya||32.493,37.872|||
2|Amorium||31.289,39.02|||
2|Kilwa||39.512,-8.96|1000||
2|Shanga|Schanga|41.069,-2.131|750||
2|Quilon||76.593,8.885|||
2|Mangalore||74.84,12.865|||
2|Mantai||79.97,8.955|||
2|Kalah||98.27,8.88|||
2|Palembang||104.76,-2.99|||
2|Guangzhou||113.26,23.13|||'''
# s by sea or l by land, first year on the map, names and stops. Points at sea have no name.
trade='''
l 762|Khurasan Road|Chorasan-Straße|Baghdad;Hulwan;Qarmisin;Hamadan;Rayy;Damghan;Nishapur;Sarakhs;Merv;Amul;Bukhara;Samarkand;Tashkent;Isfijab;Talas;Balasagun
l 762|Road to China|Weg nach China|Samarkand;70.0,40.1;Akhsikath;72.8,40.5;73.9,39.8;Kashgar
l 762|Darb Zubayda|Darb Zubaida|Baghdad;Kufa;44.23,31.54;43.91,30.94;43.75,30.62;43.62,30.14;43.56,29.4;43.33,28.48;42.52,27.12;41.59,25.55;41.29,24.63;40.83,22.2;Mecca
l 690|Syrian pilgrim road|Syrischer Pilgerweg|Damascus;36.05,32.0;35.73,30.2;Tabuk;37.95,26.79;Medina;39.0,22.8;Mecca
l 762|Euphrates road|Euphratstraße|Baghdad;Anbar;42.83,33.64;41.0,34.45;40.42,35.02;Raqqa;Aleppo;Antioch
l 789|Road of the Maghreb|Straße des Maghreb|Fustat;Alexandria;27.24,31.3;25.1,31.45;23.2,32.1;Barqa;20.3,31.9;20.3,30.9;19.3,30.2;18.1,30.35;16.9,31;15.6,31.5;14.9,32.2;13.9,32.55;Tripoli;11.7,32.9;10.6,33.35;Gabès;Kairouan;Constantine;Tahert;Tlemcen;Fez;Tangier
l 789|Western gold road|Westliche Goldstraße|Fez;Sijilmasa;-5.6,28.2;-5,23.6;-8,20.3;Awdaghust;Kumbi Saleh
l 762|Zawila road|Weg über Zawila|Tripoli;13.95,29.1;Zawila;13.6,22.2;13.3,18.6;14.2,14.4
l 762|Fur road to Bulghar|Pelzstraße nach Bolgar|Merv;Amul;Kath;Gurganj;55.6,44.6;53.4,47.8;51.8,51.2;Bulghar
l 762|Indus road|Industraße|Daybul;Mansura;Alor;Multan;Lahore
s 762|Sea route to China|Seeweg nach China|Basra;48.9,29.65;50.3,28.4;Siraf;54.2,26.1;55.9,26.35;56.55,26.55;56.95,25.2;Sohar;Muscat;60.6,22.1;66,17.6;72,11.8;75.6,8.7;77.2,7.5;79.1,6.2;80.6,5.5;82.5,5.8;90,6.6;95,6.1;97.6,8.1;Kalah;98,7.4;99.8,4.6;101.1,2.6;102.9,1.3;103.9,1.15;104.4,.2;104.9,-1.4;105.05,-2.2;105.1,-1.5;104.75,1.3;104.3,2.8;106.5,7.4;109.9,11.3;109.4,14.6;108.6,16;110.3,17.2;112.3,20.4;113.7,21.9;Guangzhou
s 762|Route to East Africa|Weg nach Ostafrika|Muscat;59.95,22.55;58.9,20;56.2,17;52.3,14.4;51.8,11.9;51,9.2;48.7,5;45.9,1.9;42.6,-1.2;Shanga;40.9,-3.3;40,-5.2;39.9,-7.4;Kilwa
l 973|Nile and desert road|Nil- und Wüstenweg|Cairo;30.76,28.08;31.7,26.56;Qus;34.2,23.7;35.2,22.7;Aydhab
s 973|Red Sea route to India|Seeweg durch das Rote Meer|Aydhab;37.4,21.9;Jeddah;38.8,20.4;40.5,17.6;41.8,15.4;42.7,13.7;43.3,12.6;43.8,12.3;Aden;47,13;52,14.4;60,14.6;70,13.2;Mangalore
s 909|Mediterranean sea route|Seeweg im Mittelmeer|Alexandria;27.5,32.2;22,33.9;16,34.6;12.4,35.6;11.8,36.9;11.8,37.8;Palermo;11.5,38.2;8.6,37.8;4,37.4;0,36.7;Almería
s 762|Sea route to Sind|Seeweg nach Sind|Siraf;54.2,26.1;55.9,26.35;56.55,26.55;58.2,25.4;61.7,24.9;65,25;Daybul'''

def rows(text):return [r.split('|') for r in text.strip().splitlines()]
def at(text):return tuple(map(float,text.split(',')))
def parts(g,kind):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out
def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>.02]]]

wanted={r[0]:r for r in rows(realms)}
span=[(list(map(int,r[0].split())),r[1:]) for r in rows(periods)]
years=[s[0][2] for s in span]
found={y:{} for y in years}
for f in json.load(open(source/'cliopatria.geojson'))['features']:
    p=f['properties']
    if p['Type']!='POLITY' or p['Name'] not in wanted:continue
    for y in years:
        if p['FromYear']<=y<=p['ToYear'] and (len(wanted[p['Name']])<5 or int(wanted[p['Name']][4])<=y<=850):found[y][p['Name']]=shapely.make_valid(shape(f['geometry'])).intersection(window)
land=unary_union([shape(s.__geo_interface__).buffer(0).intersection(window) for s in shapefile.Reader(str(source/'ne_10m_land.zip')).shapes()])
land=unary_union([p.simplify(.002) for p in parts(land,'Polygon') if p.area>.0008]).buffer(0)
shore=land.boundary.simplify(.01).buffer(.03,quad_segs=1)
shapely.prepare(shore)
coast=land.boundary.simplify(.03).buffer(.2,quad_segs=1)

def rounded(line):
    """The source draws borders as steps of its grid."""
    if fine(line):return line
    points=np.array(line.simplify(.09).coords)
    for _ in range(3):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
def fit(shapes):
    """Carry the areas to the finer coast and round the borders between them."""
    total=unary_union([g.buffer(0) for g in shapes.values()])
    missing=land.intersection(total.buffer(.2,quad_segs=2)).difference(total).intersection(coast)
    areas,used={},Polygon()
    for name,area in sorted(shapes.items(),key=lambda s:s[1].area):
        area=area.buffer(0).difference(used)
        used=used.union(area)
        gap=missing.intersection(area.buffer(.2,quad_segs=2))
        missing=missing.difference(gap)
        areas[name]=area.intersection(land).union(gap).buffer(.004,quad_segs=1).buffer(-.004,quad_segs=1)
    net=unary_union([a.boundary for a in areas.values()])
    arcs=[l if shore.intersects(l) and shore.intersection(l).length>l.length*.5 else rounded(l) for l in parts(linemerge(net),'LineString')]
    names=list(areas);shapely.prepare(list(areas.values()))
    cells={n:[] for n in names}
    for cell in polygonize(unary_union(arcs)):
        inside=cell.representative_point()
        owner=next((n for n in names if areas[n].contains(inside)),None)
        if owner and cell.area>.0008:cells[owner].append(cell)
    return {n:unary_union(c) for n,c in cells.items() if c}
def middle(area):
    """The centre of the widest place, where the name fits best."""
    biggest=max(parts(area,'Polygon'),key=lambda p:p.area).simplify(.1)
    line=shapely.maximum_inscribed_circle(biggest,tolerance=.1)
    return [round(v,1) for v in line.coords[0]]
def rows_of(areas):
    order=sorted(areas,key=lambda n:-areas[n].area)
    return [[wanted[n][1],wanted[n][2],*middle(areas[n]),int(wanted[n][3])] for n in order],[areas[n] for n in order]

overview,detail=[],[]
with ProcessPoolExecutor(mp_context=get_context('fork')) as pool:fitted=dict(zip(years,pool.map(fit,[found[y] for y in years])))
for (first,last,year),name in span:
    heads,shapes=rows_of(fitted[year])
    overview.append({'years':[first,last],'year':year,'name':name,'realms':[h+[rings(a,.03,1000,.01)] for h,a in zip(heads,shapes)]})
    detail.append([rings(a,.004,10000,.0008) for a in shapes])
    print(year,', '.join(f'{h[0]} {h[2]},{h[3]}' for h in heads))
# The conquests in three steps. Slivers between the borders of two years are dropped.
steps,used=[],Polygon()
for year in years[:3]:
    held=unary_union([a for n,a in fitted[year].items() if wanted[n][3]=='0'])
    gain=held.difference(used.buffer(.02)).buffer(-.12,quad_segs=2).buffer(.13,quad_segs=2).intersection(held)
    steps.append(gain);used=used.union(held)
conquests=[rings(g,.03,1000,.03) for g in steps]
finer=[rings(g,.004,10000,.01) for g in steps]

places,spots=[],{}
# Generous for islands and lagoons, strict for the course of the routes.
rough=land.simplify(.02)
near,dry,wet=rough.buffer(.15,quad_segs=2),rough.buffer(.05,quad_segs=2),rough.buffer(-.12,quad_segs=2)
for zone in near,dry,wet:shapely.prepare(zone)
for rank,en,de,where,year,note,merk in rows(towns):
    assert en not in spots,en
    spots[en]=at(where)
    places.append([int(rank),*at(where),en,de,int(year or 0),note,merk])
    if not near.contains(Point(at(where))):print('off the land:',en)
places.sort(key=lambda p:p[0])
routes=[]
for head,en,de,stops in rows(trade):
    kind,year=head.split()
    points=[spots[s] if s in spots else at(s) for s in stops.split(';')]
    line=LineString(points)
    wrong=line.intersection(wet).length if kind=='s' else line.difference(dry).length
    if wrong>.3:print('check the course of',en,round(wrong,1))
    routes.append([kind,int(year),en,de,pack(points,1000)])
out=root/'public/caliphates'
out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
save('map.json',{'periods':overview,'conquests':conquests,'routes':routes,'places':places,
    'regions':[[en,de,*at(where),float(room)] for en,de,where,room in rows(regions)]})
save('detail.json',{'periods':coarse(detail,4),'conquests':finer})
