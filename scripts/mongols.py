"""Build the map of the Mongol Empire and the Silk Road in public/mongols. Needs shapely 2.1.

Usage: python3 scripts/mongols.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  silk_roads.geojson   https://doi.org/10.5281/zenodo.22734751 (CC BY 4.0), Silk_Roads_digitalized.zip
  ne_10m_land.geojson  Natural Earth (public domain)
  towns.csv            https://doi.org/10.5281/zenodo.24136717 (CC BY 4.0), plague outbreaks after Biraben

Borders exist for each of the years in STAGES and count until the next one. map.json has the
overview, detail.json the same shapes with finer lines. Points count from the one before, in
1/1000 of a degree (detail: 1/10000).
"""
import csv,json,sys
from multiprocessing import Pool
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import linemerge,polylabel,unary_union

source,out=Path(sys.argv[1]),Path(__file__).resolve().parents[1]/'public/mongols'
out.mkdir(exist_ok=True)
STAGES=(1206,1210,1216,1220,1227,1236,1241,1250,1260,1279,1294,1314,1333,1344,1352,1363)
window=box(14,-9.5,150,66)

# Names in Cliopatria, English and German label, tint. Tints 0 to 4 are Mongol states, the others
# neighbours. A label position follows where the middle of the largest part does not suit.
realms='''
Mongol Empire|Mongol Empire|Mongolisches Reich|0|98,47.5
Yuan Dynasty|Yuan|Yuan|1|108,37
Golden Horde|Golden Horde|Goldene Horde|2|55,50
Ilkhanate|Ilkhanate|Ilchanat|3|53,33.5
Chagatai Khanate|Chagatai Khanate|Tschagatai-Khanat|4|76,43.5
White Horde|White Horde|Weiße Horde|2|
Blue Horde|Blue Horde|Blaue Horde|2|
Kimek-Kipchak confederation|Kipchaks (Cumans)|Kiptschaken (Kumanen)|7|
Khwarezmid Empire|Khwarazm|Choresmien|8|
Kara-Khitans|Qara Khitai|Kara Kitai|6|
Great Jin|Jin|Jin|8|
Southern Song|Song|Song|6|
Western Xia|Western Xia|Westliche Xia|7|
Kingdom of Dali|Dali|Dali|9|
Tibetans/Tibet|Tibet|Tibet|5|
Yenisei Kyrgyz|Kyrgyz|Kirgisen|9|
Goryeo|Goryeo|Goryeo|7|
Kamakura Shogunate/Kenmu Restoration/Ashikaga Shogunate|Japan|Japan|5|138,36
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
Novgorod Republic|Novgorod|Nowgorod|6|33,58.6
Volga Bulgaria|Volga Bulgars|Wolgabulgaren|8|
Principality of Rostov-Suzdal/Principality of Vladimir-Suzdal|Vladimir-Suzdal|Wladimir-Susdal|5|
Grand Principality of Moscow|Moscow|Moskau|5|
Principality of Kiev/Principality of Pereyaslavl/Principality of Turov and Pinsk|Kiev|Kiew|9|
Principality of Chernigov|Chernigov|Tschernigow|7|
Principality of Ryazan|Ryazan|Rjasan|8|
Principality of Smolensk|Smolensk|Smolensk|5|
Principality of Galicia-Volhynia/Kingdom of Galicia-Volhynia|Galicia-Volhynia|Galizien-Wolhynien|7|
Duchies of Poland/(Duchies of Poland)/(Kingdom of Poland)|Poland|Polen|5|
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
0|Dadu (Khanbaliq)|Dadu (Khanbalik)|116.38,39.94|c|Yuan capital, today Beijing|Hauptstadt der Yuan, heute Peking|1267|
0|Samarkand||66.98,39.67|t||||
0|Tabriz|Täbris|46.29,38.08|c|Main city of the Ilkhans|Hauptort der Ilchane||
0|Baghdad|Bagdad|44.4,33.34|c|Seat of the caliphs until 1258|Sitz der Kalifen bis 1258||
0|Sarai||47.43,47.17|c|Residence of the Golden Horde|Residenz der Goldenen Horde|1250|
0|Hangzhou (Lin’an)||120.17,30.25|c|Capital of the Song until 1276|Hauptstadt der Song bis 1276||
0|Constantinople|Konstantinopel|28.98,41.01|c||||
0|Cairo|Kairo|31.26,30.05|c||||
0|Delhi||77.19,28.52|c||||
1|Shangdu (Xanadu)||116.18,42.36|c|Summer capital of the Yuan|Sommerhauptstadt der Yuan|1256|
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
1|Kaifeng||114.35,34.79|c|Last great capital of the Jin|Letzte große Hauptstadt der Jin||
1|Zhongxing (Yinchuan)||106.27,38.47|c|Capital of Western Xia|Hauptstadt der Westlichen Xia||
1|Kaesong||126.55,37.97|c|Capital of Goryeo|Hauptstadt von Goryeo||
1|Thăng Long (Hanoi)||105.84,21.04|c||||
1|Pagan||94.86,21.17|c||||
1|Damascus|Damaskus|36.31,33.51|t||||
1|Alexandria||29.9,31.2|t||||
1|Venice|Venedig|12.34,45.44|t||||
1|Genoa|Genua|8.93,44.41|t||||
1|Soltaniyeh|Soltanije|48.8,36.43|c|Capital of Öljeitü|Hauptstadt Öldscheitüs|1306|
1|Buda||19.04,47.5|c||||
1|Herat||62.19,34.34|t||||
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
2|Mecca|Mekka|39.83,21.42|o||||'''

land=unary_union([shape(f['geometry']).buffer(0).intersection(window) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
land=unary_union([p.simplify(.004) for p in land.geoms if p.area>.02]).buffer(0)
def flat(area):return unary_union([p for p in getattr(area,'geoms',[area]) if p.geom_type=='Polygon' and p.area>1e-4])

names,where=[],{}
for row in realms.strip().splitlines():
    keys,en,de,tint,at=row.split('|')
    for key in keys.split('/'):where[key]=len(names)
    names.append([en,de,int(tint),[float(v) for v in at.split(',')] if at else None])
source_rows=[f for f in json.load(open(source/'cliopatria.geojson'))['features'] if f['properties']['Name'] in where and f['properties']['ToYear']>=STAGES[0] and f['properties']['FromYear']<=STAGES[-1]]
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
                p,q=round(a*unit),round(b*unit)
                if numbers and p==x and q==y:continue
                numbers+=[p-x,q-y]
                x,y=p,q
            found.append(numbers)
    return found

files={'map':(1000,.06,.02),'detail':(10000,.01,.002)}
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
    # Its borders follow the steps of a grid, so straighten them, then carry them to the finer coast.
    smooth=[a.buffer(0) for a in shapely.coverage_simplify(shapely.set_precision(clean,1e-4),.35)]
    total=unary_union(smooth)
    gap=land.intersection(total.buffer(.5,quad_segs=2)).difference(total).intersection(land.boundary.buffer(.5,quad_segs=1))
    fitted,taken=[],Polygon()
    for area in smooth:
        more=gap.intersection(area.buffer(.55,quad_segs=2)).difference(taken)
        taken=taken.union(more)
        fitted.append(flat(area.union(more).buffer(.002).buffer(-.002).intersection(land)))
    fitted=list(shapely.set_precision(fitted,1e-5))
    order,fitted=zip(*[(i,a) for i,a in zip(order,fitted) if a.area>.3])
    views={name:shapely.coverage_simplify([flat(a) for a in fitted],tolerance) for name,(_,tolerance,_) in files.items()}
    found=[]
    for n,(i,area) in enumerate(zip(order,fitted)):
        largest=max(getattr(area,'geoms',[area]),key=lambda p:p.area)
        middle=polylabel(largest,.3)
        x,y=names[i][3] or (middle.x,middle.y)
        rows={name:rings(views[name][n],unit,least) for name,(unit,_,least) in files.items()}
        found.append((i,round(x,2),round(y,2),rows))
    return found

shapes={name:[] for name in files}
index,stages={},[]
with Pool(4) as pool:done=pool.map(realms_of,STAGES,1)
for year,found in zip(STAGES,done):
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
for name,(unit,tolerance,_) in files.items():
    data=dict(shapes=shapes[name],routes=lines(unit,tolerance/2))
    if name=='map':data|=dict(realms=[row[:3] for row in names],stages=stages,places=places,plague=plague)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/f'{name}.json').write_text(text)
    print(name,len(shapes[name]),'shapes,',len(data['routes']),'routes,',len(text)//1024,'KB')
