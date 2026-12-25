"""Build the map of the Mongol Empire, its heirs and the Silk Road in public/mongols, public/timurids
and public/steppe. Needs shapely 2.1.

Usage: python3 scripts/mongols.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  silk_roads.geojson   https://doi.org/10.5281/zenodo.22734751 (CC BY 4.0), Silk_Roads_digitalized.zip
  ne_10m_land.geojson  Natural Earth (public domain)
  towns.csv            https://doi.org/10.5281/zenodo.24136717 (CC BY 4.0), plague outbreaks after Biraben

Borders exist for each of the years in STAGES and count until the next one. public/mongols holds those until
1368 with towns and routes, public/timurids those after the fall of the Yuan and public/steppe those from
Altan Khan to the Dzungars. In each, map.json has the overview, detail.json the same shapes with finer
lines. Points count from the one before, in 1/1000 of a degree (detail: 1/10000).
"""
import csv,json,sys
from multiprocessing import Pool
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import linemerge,polylabel,unary_union
from realms import ASIA
from borders import seamless

source,out=Path(sys.argv[1]),Path(__file__).resolve().parents[1]/'public'
STAGES={
    'mongols':(1190,1204,1206,1210,1216,1220,1227,1236,1241,1250,1260,1279,1294,1314,1333,1344,1352,1363),
    'timurids':(1375,1390,1398,1404,1412,1430,1445,1451,1461,1470,1490,1500,1508),
    'steppe':(1530,1560,1580,1620,1640,1660,1689,1697,1720,1740,1757)
}
window=box(14,-9.5,150,66)
# Where the borders of the source are fine, see europe.py and asia.py.
FINE=unary_union([box(13,34.7,68.5,66),ASIA])

# Names in Cliopatria, English and German label, tint. Tints 0 to 4 and 10 are the Mongol states and those that
# followed them, the others neighbours. A label position follows where the middle of the largest part does not suit.
realms='''
Mongol Empire|Mongol Empire|Mongolisches Reich|0|98,47.5
Yuan Dynasty|Yuan|Yuan|1|108,37
Golden Horde|Golden Horde|Goldene Horde|2|55,50
Ilkhanate|Ilkhanate|Ilchanat|3|53,33.5
Chagatai Khanate|Chagatai Khanate|Tschagatai-Khanat|4|76,43.5
White Horde|White Horde|Weiße Horde|2|
Timurid Empire|Timurid Empire|Timuridenreich|0|
Northern Yuan|Northern Yuan|Nördliche Yuan|1|
Khalkha Mongols|Khalkha|Chalcha|1|
Tümed|Tümed|Tümed|3|
Four Oirats/Oirat Confederation|Oirats|Oiraten|10|
Dzungar Khanate|Dzungars|Dsungaren|10|
Khoshut Khanate|Khoshuts|Choschuten|10|
Kalmyk Khanate|Kalmyks|Kalmücken|10|
Moghulistan/Eastern Moghulistan|Moghulistan|Mogulistan|4|
Western Moghulistan|Moghulistan (west)|Mogulistan (Westen)|4|
Khanate of Sibir|Sibir|Sibir|2|
Khanate of Kazan|Kazan|Kasan|2|
Astrakhan Khanate|Astrakhan|Astrachan|2|
Crimean Khanate|Crimean Khanate|Krimkhanat|2|
Nogai Horde|Nogai Horde|Nogaier-Horde|2|
Kazakh Khanate|Kazakhs|Kasachen|3|
Shaybanids/Khanate of Bukhara|Uzbeks (Bukhara)|Usbeken (Buchara)|2|
Khanate of Khiva|Khiva|Chiwa|2|
Khanate of Kokand|Kokand|Kokand|2|
Blue Horde|Blue Horde|Blaue Horde|2|
Kimek-Kipchak confederation|Kipchaks (Cumans)|Kiptschaken (Kumanen)|7|
Great Seljuk Empire|Seljuks|Seldschuken|6|
Khwarezmid Dynasty/Khwarezmid Empire|Khwarazm|Choresmien|8|
Kara-Khitans|Qara Khitai|Kara Kitai|6|
Great Jin|Jin|Jin|8|
Southern Song|Song|Song|6|
Western Xia|Western Xia|Westliche Xia|7|
Kingdom of Dali|Dali|Dali|9|
Tibetans/Tibet|Tibet|Tibet|5|
Yenisei Kyrgyz|Kyrgyz|Kirgisen|9|
Goryeo|Goryeo|Goryeo|7|
Joseon|Joseon|Joseon|5|
Ming Dynasty|Ming|Ming|7|
Southern Ming|Southern Ming|Südliche Ming|7|
Shun Dynasty|Shun|Shun|6|
Later Jin Dynasty|Manchus (Later Jin)|Mandschu (Spätere Jin)|8|
Qing Dynasty|Qing|Qing|8|
Safavid Dynasty|Safavids|Safawiden|7|
Hotaki Dynasty|Hotaki Afghans|Hotaki-Afghanen|9|
Afsharid Iran|Nader Shah’s Iran|Iran Nader Schahs|7|
Zand Dynasty|Zand|Zand|7|
Durrani Empire|Afghans (Durrani)|Afghanen (Durrani)|9|
Qara Qoyunlu|Qara Qoyunlu|Kara Koyunlu|7|
Aq Qoyunlu|Aq Qoyunlu|Ak Koyunlu|9|
Beylik of Karaman|Karaman|Karaman|5|
Eretnids|Eretnids|Eretniden|8|
Artuqids|Artuqids|Artuqiden|7|
Mughal Empire|Mughal Empire|Mogulreich|6|
Sur Empire|Sur Empire|Suriden|6|
Maratha Empire|Marathas|Marathen|7|
Nawabs of Bengal|Bengal|Bengalen|8|
Hyderabad State|Hyderabad|Hyderabad|9|
Bijapur Sultanate|Bijapur|Bijapur|9|
Golconda Sultanate|Golconda|Golkonda|8|
Ahmadnagar Sultanate|Ahmadnagar|Ahmadnagar|5|
Jaunpur Sultanate|Jaunpur|Jaunpur|8|
Kashmiri Sultanate|Kashmir|Kaschmir|8|
Sind-Samma Dynasty|Sindh|Sindh|9|
Shan States|Shan|Schan|7|
Ava Kingdom|Ava|Ava|6|
Toungoo Dynasty/Konbaung Dynasty|Burma|Birma|6|
Ayutthaya Kingdom|Ayutthaya|Ayutthaya|8|
Lan Xang|Lan Xang|Lan Xang|9|
Cambodia|Cambodia|Kambodscha|6|
Lê Dynasty/Mạc Dynasty/Trịnh lords|Đại Việt|Đại Việt|5|
Nguyễn lords|Nguyễn|Nguyễn|7|
Makuria/Makuria Kingdom|Makuria|Makuria|8|
Kamakura Shogunate/Kenmu Restoration/Ashikaga Shogunate|Japan|Japan|5|138,36
Warring States Japan/Tokugawa Shogunate|Japan|Japan|5|138,36
Đại Việt|Đại Việt|Đại Việt|7|
Chámpa|Champa|Champa|8|
Khmer Empire|Khmer|Khmer|6|
Pagan Kingdom|Pagan|Pagan|8|
Sukhothai Kingdom|Sukhothai|Sukhothai|9|
Singhasari/Majapahit|Java|Java|7|112,-7.4
(Delhi Sultanate)|Sultanate of Delhi|Sultanat von Delhi|6|
Ghurid Dynasty|Ghurids|Ghuriden|9|
Yadava Dynasty|Yadavas|Yadava|9|
Bahmani Sultanate|Bahmanis|Bahmaniden|9|
Vijayanagara Empire|Vijayanagara|Vijayanagara|7|
Sultanate of Bengal|Bengal|Bengalen|8|
Abbasid Caliphate|Abbasid Caliphate|Abbasidenkalifat|5|
Ayyubid Sultanate|Ayyubids|Ayyubiden|9|
Mamluk Sultanate|Mamluks|Mamluken|9|
Zengid Dynasty|Zengids|Zengiden|8|
Sultanate of Rum|Sultanate of Rum|Sultanat der Rum-Seldschuken|6|
Kingdom of Georgia|Georgia|Georgien|5|
Armenian Kingdom of Cilicia|Cilicia|Kilikien|7|
Empire of Trebizond|Trebizond|Trapezunt|8|
Nicaean Empire|Nicaea|Nizäa|7|
Latin Empire|Latin Empire|Lateinisches Kaiserreich|8|
Byzantine Empire|Byzantium|Byzanz|7|
Second Bulgarian Empire|Bulgaria|Bulgarien|6|
Ottoman Empire|Ottomans|Osmanen|8|
Kingdom of Hungary|Hungary|Ungarn|9|
Grand Duchy of Lithuania|Lithuania|Litauen|8|
House of Jagiellon/Polish-Lithuanian Commonwealth|Poland-Lithuania|Polen-Litauen|8|
Principality of Moldavia|Moldavia|Moldau|7|
Don Cossacks|Don Cossacks|Donkosaken|9|
Zaporozhian Cossacks/Sloboda Ukraine|Cossacks|Kosaken|9|
Tsardom of Russia/Russian Empire|Russia|Russland|5|
Novgorod Republic|Novgorod|Nowgorod|6|33,58.6
Volga Bulgaria|Volga Bulgars|Wolgabulgaren|8|
Principality of Rostov-Suzdal/Principality of Vladimir-Suzdal|Vladimir-Suzdal|Wladimir-Susdal|5|
Grand Principality of Moscow|Moscow|Moskau|5|
Principality of Kiev/Principality of Pereyaslavl/Principality of Turov and Pinsk|Kiev|Kiew|9|
Principality of Chernigov|Chernigov|Tschernigow|7|
Principality of Ryazan|Ryazan|Rjasan|8|
Principality of Smolensk|Smolensk|Smolensk|5|
Principality of Galicia-Volhynia/Kingdom of Galicia-Volhynia|Galicia-Volhynia|Galizien-Wolhynien|7|
Duchies of Poland/(Duchies of Poland)/(Kingdom of Poland)/Kingdom of Poland|Poland|Polen|5|
Jalayirid Sultanate|Jalayirids|Dschalairiden|3|
Muzaffarids|Muzaffarids|Muzaffariden|7|
Kartids|Kartids|Kartiden|8|
Sarbadars|Sarbadars|Sarbadaren|6|
Chobanids|Chobanids|Tschobaniden|9|'''

# Rank, name, German name if different, position, kind (c capital, t trading town, o other), note in
# English and German, first and last year where they matter.
towns='''
0|Karakorum||102.84,47.2|c|Capital of the empire from 1235|Hauptstadt des Reiches ab 1235|1235|
0|Zhongdu||116.35,39.88|c|Capital of the Jin until 1215|Hauptstadt der Jin bis 1215||1266
0|Dadu (Khanbaliq)|Dadu (Khanbalik)|116.38,39.94|c|Yuan capital, today Beijing|Hauptstadt der Yuan, heute Peking|1267|1368
0|Beijing|Peking|116.38,39.91|c|Capital of the Ming from 1421|Hauptstadt der Ming ab 1421|1369|
0|Samarkand||66.98,39.67|t||||1369
0|Samarkand||66.98,39.67|c|Capital of Timur and Ulugh Beg|Hauptstadt Timurs und Ulugh Begs|1370|
0|Tabriz|Täbris|46.29,38.08|c|Main city of the Ilkhans|Hauptort der Ilchane||
0|Baghdad|Bagdad|44.4,33.34|c|Seat of the caliphs until 1258|Sitz der Kalifen bis 1258||
0|Sarai||47.43,47.17|c|Residence of the Golden Horde|Residenz der Goldenen Horde|1250|
0|Hangzhou (Lin’an)||120.17,30.25|c|Capital of the Song until 1276|Hauptstadt der Song bis 1276||1368
0|Constantinople|Konstantinopel|28.98,41.01|c||||
0|Cairo|Kairo|31.26,30.05|c||||
0|Delhi||77.19,28.52|c||||
1|Shangdu (Xanadu)||116.18,42.36|c|Summer capital of the Yuan|Sommerhauptstadt der Yuan|1256|1368
1|Bukhara|Buchara|64.42,39.775|t||||
1|Kashgar|Kaschgar|75.99,39.47|t||||
1|Dunhuang||94.66,40.14|t||||
1|Xi’an (Jingzhao)||108.94,34.27|t||||
1|Quanzhou (Zaiton)||118.59,24.91|t|Great port for the southern seas|Großer Hafen für die südlichen Meere||
1|Hormuz|Hormus|56.46,27.1|t|Port on the Persian Gulf|Hafen am Persischen Golf||
1|Caffa|Kaffa|35.39,45.03|t|Genoese colony|Genuesische Kolonie|1266|
1|Tana||39.42,47.11|t|Italian trading post on the Don|Italienischer Handelsplatz am Don|1300|
1|Urgench (Gurganj)|Urgentsch (Gurgandsch)|59.15,42.33|t||||
1|Kiev|Kiew|30.52,50.45|c||||
1|Moscow|Moskau|37.62,55.75|o||||
1|Novgorod|Nowgorod|31.28,58.52|t||||
1|Kaifeng||114.35,34.79|c|Last great capital of the Jin|Letzte große Hauptstadt der Jin||1368
1|Zhongxing (Yinchuan)||106.27,38.47|c|Capital of Western Xia|Hauptstadt der Westlichen Xia||1368
1|Kaesong||126.55,37.97|c|Capital of Goryeo|Hauptstadt von Goryeo||1392
1|Thăng Long (Hanoi)||105.84,21.04|c||||
1|Pagan||94.86,21.17|c||||
1|Damascus|Damaskus|36.31,33.51|t||||
1|Alexandria||29.9,31.2|t||||
1|Venice|Venedig|12.34,45.44|t||||
1|Genoa|Genua|8.93,44.41|t||||
1|Soltaniyeh|Soltanije|48.8,36.43|c|Capital of Öljeitü|Hauptstadt Öldscheitüs|1306|1400
1|Buda||19.04,47.5|c||||
1|Herat||62.19,34.34|t||||1404
1|Herat||62.19,34.34|c|Capital of Shah Rukh and Husayn Bayqara|Hauptstadt Schah Ruchs und Husain Baiqaras|1405|
1|Merv|Merw|62.19,37.66|t|Destroyed in 1221|1221 zerstört||
1|Quilon||76.59,8.89|t||||
1|Kamakura||139.55,35.32|c||||
2|New Sarai|Neu-Sarai|45.36,48.7|c|||1330|
2|Astrakhan|Astrachan|47.9,46.55|t|||1300|
2|Bolghar|Bolgar|49.05,54.98|t||||
2|Otrar||68.3,42.85|t||||
2|Almaliq|Almalik|80.55,44.2|c|Centre of the Chagatai lands|Hauptort im Gebiet Tschagatais||
2|Balasagun (Burana)||75.25,42.75|t||||
2|Beshbalik|Beschbalik|89.2,44.1|t||||
2|Turfan (Qocho)|Turfan (Kotscho)|89.53,42.85|t||||
2|Hami||93.51,42.83|t||||
2|Kucha|Kutscha|82.96,41.72|t||||
2|Khotan|Hotan|79.92,37.11|t||||
2|Yarkand|Jarkand|77.25,38.41|t||||
2|Lanzhou||103.83,36.06|t||||
2|Ganzhou (Zhangye)||100.45,38.93|t||||
2|Dali||100.16,25.69|c||||
2|Chengdu||104.07,30.66|o||||
2|Xiangyang||112.14,32.03|o||||
2|Yangzhou||119.43,32.4|t||||
2|Guangzhou||113.26,23.13|t||||
2|Balkh|Balch|66.9,36.76|t||||
2|Nishapur|Nischapur|58.83,36.18|t||||
2|Termez|Termes|67.28,37.26|t||||
2|Ghazni||68.42,33.56|o||||
2|Khujand|Chudschand|69.62,40.29|t||||
2|Rayy||51.45,35.59|t||||
2|Isfahan||51.68,32.66|t||||
2|Shiraz|Schiras|52.54,29.61|t||||
2|Kerman||57.08,30.29|t||||
2|Yazd|Jasd|54.37,31.9|t||||
2|Hamadan||48.51,34.8|t||||
2|Maragha|Maragheh|46.24,37.39|c|Observatory of Nasir al-Din al-Tusi|Sternwarte Nasir ad-Din at-Tusis||
2|Mosul|Mossul|43.13,36.34|t||||
2|Basra||47.8,30.45|t||||
2|Trebizond|Trapezunt|39.72,41.0|t||||
2|Erzurum||41.28,39.91|t||||
2|Sivas||37.02,39.75|t||||
2|Ayas (Laiazzo)|Ayas (Lajazzo)|35.79,36.77|t||||
2|Konya||32.49,37.87|c||||
2|Acre|Akkon|35.07,32.92|t||||
2|Aleppo||37.16,36.2|t||||
2|Tiflis||44.81,41.69|c||||
2|Derbent||48.29,42.06|o||||
2|Soldaia (Sudak)||34.97,44.85|t||||
2|Kraków|Krakau|19.94,50.06|c||||
2|Vladimir|Wladimir|40.41,56.13|c||||
2|Lahore||74.32,31.59|o||||
2|Multan||71.47,30.2|t||||
2|Calicut||75.78,11.25|t||||
2|Cambay||72.62,22.31|t||||
2|Majapahit||112.38,-7.56|c|||1293|
2|Aden||45.03,12.78|t||||
1|Shahrisabz (Kesh)|Schahrisabs (Kesch)|66.83,39.06|o|Timur’s birthplace and his White Palace|Timurs Geburtsort und sein Weißer Palast|1336|
1|Hohhot (Köke Khota)|Hohhot (Köke Chota)|111.65,40.81|c|Town of Altan Khan of the Tümed|Stadt Altan Khans, des Herrschers der Tümed|1575|
1|Lhasa||91.12,29.65|o||||
1|Ghulja (Ili)|Gulja (Ili)|81.32,43.92|c|Centre of the Dzungars|Hauptort der Dsungaren|1690|1757
1|Mukden (Shenyang)||123.45,41.8|c|Capital of the Manchus from 1625|Hauptstadt der Mandschu ab 1625|1625|
2|Yasi (Turkestan)||68.27,43.3|t|Shrine of Ahmad Yasawi|Mausoleum Ahmad Yasawis||
2|Tashkent|Taschkent|69.24,41.32|t||||
2|Andijan|Andidschan|72.34,40.78|o|Birthplace of Babur|Geburtsort Baburs||
2|Qarshi|Karschi|65.8,38.86|o||||
2|Kabul||69.18,34.53|o||||
2|Mashhad|Maschhad|59.6,36.29|o|Shrine of Imam Reza|Schrein des Imams Reza||
2|Khiva|Chiwa|60.36,41.38|c||||
2|Yelets|Jelez|38.5,52.62|o||||
2|Bakhchysarai|Bachtschyssaraj|33.86,44.75|c|Seat of the Crimean khans|Sitz der Krimkhane|1532|
2|Kazan|Kasan|49.11,55.8|c||||
2|Erdene Zuu||102.84,47.2|o|Monastery beside the ruins of Karakorum|Kloster neben den Ruinen von Karakorum|1586|
2|Urga (Ulaanbaatar)|Urga (Ulaanbaatar)|106.92,47.92|o||||
2|Datong||113.3,40.09|o|Garrison of the Ming on the wall|Garnison der Ming an der Mauer|1368|
2|Dolon Nor||116.47,42.19|t|The Khalkha princes submitted to the Qing here in 1691|Hier unterwarfen sich 1691 die Fürsten der Chalcha den Qing|1691|
2|Mecca|Mekka|39.83,21.42|o||||'''

# Names in English and German and the middle of their pastures, after Pelliot (Enciclopedia Italiana, Mongoli).
tribes='''
Mongols|Mongolen|110.8,48.6
Taichiuds|Taitschiut|112.2,50.6
Tatars|Tataren|117.8,47.6
Merkits|Merkiten|106,50.3
Kereits|Kereit|104.5,47.2
Naimans|Naimanen|91.5,47.6
Oirats|Oiraten|99.5,51.3
Onggirats|Onggirat|119.5,49.6
Önggüts|Önggüt|110.8,41.7'''

land=unary_union([shape(f['geometry']).buffer(0).intersection(window) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
land=unary_union([p.simplify(.004) for p in land.geoms if p.area>.02]).buffer(0)
def flat(area):return unary_union([p for p in getattr(area,'geoms',[area]) if p.geom_type=='Polygon' and p.area>1e-4])

names,where=[],{}
for row in realms.strip().splitlines():
    keys,en,de,tint,at=row.split('|')
    for key in keys.split('/'):where[key]=len(names)
    names.append([en,de,int(tint),[float(v) for v in at.split(',')] if at else None])
source_rows=[f for f in json.load(open(source/'cliopatria.geojson'))['features'] if f['properties']['Name'] in where and f['properties']['ToYear']>=STAGES['mongols'][0] and f['properties']['FromYear']<=STAGES['steppe'][-1]]
known={f['properties']['Name'] for f in source_rows}
assert set(where)==known,set(where)-known
geometry=[flat(shape(f['geometry']).buffer(0).intersection(window)) for f in source_rows]

def rings(area,unit,least):
    found=[]
    for part in getattr(area,'geoms',[area]):
        if part.geom_type!='Polygon' or part.area<least:continue
        for ring in (part.exterior,*part.interiors):
            if Polygon(ring).area<least:continue
            numbers,x,y=[],0,0
            for a,b in ring.coords:
                # Steps of 1/1000 degree are finer than the tolerance and keep the file for close views small.
                p,q=(round(v*1000)*(unit//1000) for v in (a,b))
                if numbers and p==x and q==y:continue
                numbers+=[p-x,q-y]
                x,y=p,q
            found.append(numbers)
    return found

files={'map':(1000,.1,.02),'detail':(10000,.03,.002)}
def realms_of(year):
    parts={}
    for f,area in zip(source_rows,geometry):
        about=f['properties']
        if about['FromYear']<=year<=about['ToYear'] and not area.is_empty:
            i=where[about['Name']]
            parts[i]=parts[i].union(area) if i in parts else area
    # The source lets some areas overlap. Smaller ones come first.
    order=sorted(parts,key=lambda i:parts[i].area)
    done,clean=Polygon(),[]
    for i in order:
        clean.append(flat(parts[i].difference(done)))
        done=done.union(parts[i])
    order,clean=zip(*[(i,a) for i,a in zip(order,clean) if a.area>.3])
    # Its borders follow the steps of a grid, so straighten them, then carry them to the finer coast. In Europe and Asia they
    # are fine already with the sources of borders.py, europe.py and asia.py.
    clean=shapely.set_precision(clean,1e-4)
    smooth=shapely.coverage_simplify(shapely.difference(clean,FINE,grid_size=1e-4),.35)
    smooth=[a.buffer(0) for a in shapely.union([flat(a) for a in smooth],[flat(a) for a in shapely.intersection(clean,FINE,grid_size=1e-4)],grid_size=1e-4)]
    # Slivers stop GEOS unless every step snaps to a grid.
    cut=lambda a,b:flat(shapely.intersection(shapely.make_valid(a),b,grid_size=1e-5))
    less=lambda a,b:flat(shapely.difference(shapely.make_valid(a),b,grid_size=1e-5))
    total=shapely.union_all(smooth,grid_size=1e-5)
    gap=less(cut(land,cut(total.buffer(.5,quad_segs=2),land.boundary.buffer(.5,quad_segs=1))),total)
    fitted,taken=[],Polygon()
    for area in smooth:
        more=less(cut(gap,area.buffer(.55,quad_segs=2)),taken)
        taken=shapely.union(taken,more,grid_size=1e-5)
        fitted.append(cut(shapely.union(area,more,grid_size=1e-5).buffer(.002).buffer(-.002),land))
    fitted=list(shapely.set_precision(fitted,1e-5))
    order,fitted=zip(*[(i,a) for i,a in zip(order,fitted) if a.area>.3])
    # One net, so that neighbours share every line and coverage_simplify can thin them.
    net=list(seamless(dict(enumerate(fitted)),window).values())
    views={name:shapely.coverage_simplify([flat(a) for a in net],tolerance) for name,(_,tolerance,_) in files.items()}
    found=[]
    for n,(i,area) in enumerate(zip(order,fitted)):
        largest=max(getattr(area,'geoms',[area]),key=lambda p:p.area)
        middle=polylabel(largest,.3)
        # The khanates lie elsewhere after 1368.
        x,y=names[i][3] if names[i][3] and (year<1369 or names[i][2]>4) else (middle.x,middle.y)
        rows={name:rings(views[name][n],unit,least) for name,(unit,_,least) in files.items()}
        found.append((i,round(x,2),round(y,2),rows))
    return found

def borders(folder,done):
    shapes={name:[] for name in files}
    index,stages={},[]
    for year,found in zip(STAGES[folder],done):
        stage=[]
        for i,x,y,rows in found:
            # Areas that stay the same are stored once.
            key=json.dumps(rows['map'])
            if key not in index:
                index[key]=len(index)
                for name in files:shapes[name].append(rows[name])
            stage.append([i,x,y,index[key]])
        stages.append([year,stage])
        print(year,len(stage),'realms')
    return shapes,stages
def save(folder,name,data):
    (out/folder).mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/folder/f'{name}.json').write_text(text)
    print(folder,name,len(data['shapes']),'shapes,',len(text)//1024,'KB')
# A worker needs 3 GB with the finer borders of europe.py.
with Pool(3) as pool:built={folder:borders(folder,pool.map(realms_of,years,1)) for folder,years in STAGES.items()}

# Kinds: 0 main land route, 1 other land route, 2 main sea route, 3 other sea route.
routes={kind:[] for kind in range(4)}
for f in json.load(open(source/'silk_roads.geojson'))['features']:
    kind={1:0,11:1,2:2,22:3}[int(f['properties']['category'])]
    routes[kind]+=getattr(shape(f['geometry']),'geoms',[shape(f['geometry'])])
def lines(unit,tolerance):
    found=[]
    for kind,pieces in routes.items():
        joined=linemerge(pieces)
        for line in getattr(joined,'geoms',[joined]):
            numbers,x,y=[kind],0,0
            for a,b in line.simplify(tolerance).coords:
                p,q=round(a*unit),round(b*unit)
                numbers+=[p-x,q-y]
                x,y=p,q
            found.append(numbers)
    return found

places=[]
for row in towns.strip().splitlines():
    rank,en,de,at,kind,note,notiz,first,last=row.split('|')
    x,y=map(float,at.split(','))
    places.append([int(rank),x,y,en,de or en,kind,note,notiz,int(first or 0),int(last or 9999)])
places.sort(key=lambda p:p[0])
# Towns that the Black Death reached, with the first year on record.
plague=[]
with open(source/'towns.csv',encoding='utf-8') as file:
    for row in csv.DictReader(file):
        year=int(row['first_year'])
        if 1347<=year<=1353:
            name={'Dublin Industrial Estate':'Dublin'}.get(row['town'],row['town_english'] or row['town'])
            plague.append([year,round(float(row['lon']),2),round(float(row['lat']),2),name.replace('Danzig (Gdańsk)','Gdańsk')])
plague.sort()
# Peoples of the steppe before 1206. Their lands had no borders that a map could show.
peoples=[]
for row in tribes.strip().splitlines():
    en,de,at=row.split('|')
    peoples.append([en,de,*map(float,at.split(','))])
rows=[row[:3] for row in names]
for name,(unit,tolerance,_) in files.items():
    whole=name=='map'
    for folder,(shapes,stages) in built.items():
        data=dict(shapes=shapes[name])
        if folder=='mongols':data|=dict(routes=lines(unit,tolerance/2))
        if whole:data|=dict(realms=rows,stages=stages)
        if whole and folder=='mongols':data|=dict(places=places,plague=plague,peoples=peoples)
        save(folder,name,data)
