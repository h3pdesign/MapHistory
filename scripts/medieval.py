#!/usr/bin/env python3
"""Build the vector map of Europe around 1400 in public/medieval. Needs shapely, SciPy, pyshp and pyproj.

Usage: python3 scripts/medieval.py SOURCES
SOURCES holds
  viabundus/   edges.csv and nodes.csv from https://doi.org/10.5281/zenodo.25012263 (CC BY 4.0)
  gough/       roads.geojson and stations.csv from https://doi.org/10.5281/zenodo.24043678 (CC BY 4.0)
  villuga/     both shapefiles from https://doi.org/10.5281/zenodo.8239461 and .8239622 (CC BY 4.0),
               renamed to roads.* and towns.*
  itinere_roads.gpkg   https://doi.org/10.5281/zenodo.17122148 (CC BY 4.0)
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  stadester.json       https://doi.org/10.5281/zenodo.17180328 (MIT), only for names and positions of towns
  ne_10m_land.geojson  Natural Earth (public domain)
"""
import collections,csv,gzip,json,math,sqlite3,sys,unicodedata
from pathlib import Path
import numpy as np
import pyproj
import shapefile
import shapely
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from shapely.geometry import LineString,MultiLineString,Point,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
csv.field_size_limit(10**9)
YEAR=1400
window=box(-25,33.8,60,71.4)

# Name in Cliopatria, English and German label, label position. Empty labels leave small areas unnamed.
realms='''
Kingdom of Portugal|Portugal|Portugal|-8,39.7
Crown of Castile|Castile|Kastilien|-4.3,40.2
Crown of Aragon|Aragon|Aragón|-0.7,41.4
Kingdom of Navarre|Navarre|Navarra|-1.6,42.7
Emirate of Granada|Granada|Granada|-3.7,37
County of Urgell||
Principality of Orange||
Kingdom of France|France|Frankreich|2.6,48.1
Duchy of Brittany|Brittany|Bretagne|-2.9,48.2
Duchy of Burgundy|Burgundy|Burgund|4.6,47.2
Duchy of Aquitaine|Aquitaine|Aquitanien|-0.8,44.4
House of Valois-Anjou|Anjou|Anjou|-0.3,47.4
House of Bourbon|Bourbon|Bourbon|3.1,46.4
County of Blôis|Blois|Blois|1.3,47.7
County of Auvergne|Auvergne|Auvergne|3,45.4
County of Béarn|Béarn|Béarn|-0.6,43.3
County of Armagnac|Armagnac|Armagnac|0.5,43.8
County of Foix|Foix|Foix|1.5,43
County of Périgord|Périgord|Périgord|0.7,45.1
County of Touraine|Touraine|Touraine|0.7,47.2
Comtat Venaissin||
Kingdom of England|England|England|-1.3,52.6
Kingdom of Scotland|Scotland|Schottland|-4,56.8
Isle of Man||
Earldom of Desmond|Desmond|Desmond|-9.4,52
Kingdom of Denmark|Denmark|Dänemark|9.3,56
Kingdom of Sweden|Sweden|Schweden|15.4,60.2
Old Kingdom of Norway|Norway|Norwegen|9.2,61.2
Teutonic Order|Teutonic Order|Deutscher Orden|21,54.2
Holy Roman Empire Minor States|Imperial lands|Reichsgebiete|8.8,51.2
Kingdom of Bohemia|Bohemia|Böhmen|14.4,49.9
Margraviate of Moravia|Moravia|Mähren|17,49.3
Margraviate of Brandenburg|Brandenburg|Brandenburg|13.4,52.8
Electorate of Saxony|Saxony|Sachsen|13,51.7
Electorate of Trier|Trier|Trier|7,50.1
County of Brabant|Brabant|Brabant|4.9,51.1
House of Luxembourg|Luxembourg|Luxemburg|5.9,49.8
House of Ascania||
Duchy of Bavaria|Bavaria|Bayern|12,48.6
House of Habsburg|Austria|Österreich|14.7,47.4
Duchy of Styria||
Patriarchate of Aquileia|Aquileia|Aquileia|13,46.2
Swiss Confederation|Swiss Confederation|Eidgenossenschaft|8.3,46.9
County of Savoy|Savoy|Savoyen|6.6,45.6
Republic of Venice|Venice|Venedig|12.2,45.7
Republic of Genoa|Genoa|Genua|8.9,44.5
Republic of Florence|Florence|Florenz|11.2,43.6
Republic of Pisa||
Papal States|Papal States|Kirchenstaat|12.4,42.9
Kingdom of Naples|Naples|Neapel|15.3,41
Giudicato of Arborea|Arborea|Arborea|8.9,40.2
Kingdom of Poland|Poland|Polen|19.4,51.4
Grand Duchy of Lithuania|Lithuania|Litauen|28,53.4
Kingdom of Hungary|Hungary|Ungarn|20.3,47.2
Kingdom of Bosnia|Bosnia|Bosnien|17.7,44.1
Republic of Ragusa||
Moravian Serbia|Serbia|Serbien|20.8,43.7
Albanian Principalities|Albania|Albanien|20,41.4
Principality of Valona and Kanina||
Despotate of Epirus|Epirus|Epirus|20.6,39.8
Despotate of Arta|Arta|Arta|21.2,38.9
House of Tocco||
Principality of Achaea|Achaea|Achaia|21.8,37.7
Byzantine Empire|Byzantine Empire|Byzanz|22.4,37.2
Ottoman Empire|Ottoman Empire|Osmanisches Reich|27.6,41.6
Principality of Wallachia|Wallachia|Walachei|25.3,44.5
Principality of Moldavia|Moldavia|Moldau|27.3,47
Principality of Theodoro||
Kingdom of Cyprus|Cyprus|Zypern|33.1,35.05
Beylik of Menteshe|Menteshe|Mentesche|28.4,37.2
Beylik of Aydin|Aydin|Aydın|27.8,37.9
Beylik of Saruhan|Saruhan|Saruhan|27.9,38.7
Germiyanids|Germiyan|Germiyan|30,39.1
Beylik of Teke|Teke|Teke|30.5,37
Beylik of Karaman|Karaman|Karaman|33,37.7
Beylik of Isfendiyar|Isfendiyar|Isfendiyar|33.9,41.5
Empire of Trebizond|Trebizond|Trapezunt|39.4,40.8
Kingdom of Georgia|Georgia|Georgien|43.5,42
Pskov Republic|Pskov|Pskow|28.6,57.4
Novgorod Republic|Novgorod|Nowgorod|34,61.5
Grand Principality of Moscow|Moscow|Moskau|39.5,57.5
Principality of Tver|Tver|Twer|35.6,57
Principality of Smolensk|Smolensk|Smolensk|32.3,55
Golden Horde|Golden Horde|Goldene Horde|40,48.4'''

# Rank, name, German name if different, position, notes: u university and founding year, h Hanseatic town,
# k office (kontor) of the Hanse, s seat of an archbishop, m major fair.
cities='''
0|Paris||2.35,48.86|u1200
0|London||-0.09,51.51|k
0|Bruges|Brügge|3.22,51.21|k
0|Ghent|Gent|3.72,51.05|
0|Cologne|Köln|6.96,50.94|h u1388 s
0|Lübeck||10.69,53.87|h
0|Prague|Prag|14.42,50.09|u1348 s
0|Vienna|Wien|16.37,48.21|u1365
0|Kraków|Krakau|19.94,50.06|u1364
0|Buda|Ofen|19.04,47.5|u1395
0|Milan|Mailand|9.19,45.46|s
0|Venice|Venedig|12.34,45.44|
0|Genoa|Genua|8.93,44.41|s
0|Florence|Florenz|11.26,43.77|u1349
0|Rome|Rom|12.48,41.9|
0|Naples|Neapel|14.26,40.85|u1224 s
0|Palermo||13.36,38.12|s
0|Barcelona||2.18,41.38|
0|Valencia||-0.38,39.47|
0|Seville|Sevilla|-5.99,37.39|s
0|Granada||-3.6,37.18|
0|Lisbon|Lissabon|-9.13,38.71|u1290 s
0|Santiago de Compostela||-8.54,42.88|s
0|Constantinople|Konstantinopel|28.98,41.01|
0|Thessalonica|Thessaloniki|22.95,40.64|s
0|Novgorod|Nowgorod|31.28,58.52|k s
0|Moscow|Moskau|37.62,55.75|
0|Avignon||4.81,43.95|u1303
1|Hamburg||9.99,53.55|h
1|Bremen||8.81,53.08|h s
1|Stralsund||13.09,54.31|h
1|Rostock||12.14,54.09|h
1|Wismar||11.46,53.89|h
1|Greifswald||13.38,54.1|h
1|Szczecin|Stettin|14.56,53.43|h
1|Gdańsk|Danzig|18.65,54.35|h
1|Toruń|Thorn|18.6,53.01|h
1|Elbląg|Elbing|19.4,54.16|h
1|Königsberg||20.51,54.71|h
1|Riga||24.11,56.95|h s
1|Reval||24.75,59.44|h
1|Dorpat||26.72,58.38|h
1|Visby||18.29,57.64|h
1|Lüneburg||10.41,53.25|h
1|Braunschweig||10.52,52.27|h
1|Magdeburg||11.64,52.13|h s
1|Goslar||10.43,51.91|h
1|Dortmund||7.47,51.51|h
1|Soest||8.11,51.57|h
1|Münster||7.63,51.96|h
1|Deventer||6.16,52.25|h m
1|Kampen||5.91,52.56|h
1|Bergen||5.32,60.39|k
1|Trondheim|Drontheim|10.4,63.43|s
1|Oslo||10.75,59.9|
1|Stockholm||18.07,59.32|
1|Uppsala||17.63,59.86|s
1|Lund||13.19,55.7|s
1|Copenhagen|Kopenhagen|12.57,55.68|
1|Åbo||22.27,60.45|
1|Frankfurt||8.68,50.11|m
1|Mainz||8.27,50|s
1|Trier||6.64,49.76|s
1|Aachen||6.08,50.78|
1|Erfurt||11.03,50.98|u1392
1|Leipzig||12.37,51.34|
1|Nuremberg|Nürnberg|11.08,49.45|
1|Augsburg||10.9,48.37|
1|Regensburg||12.1,49.02|
1|Ulm||9.99,48.4|
1|Munich|München|11.58,48.14|
1|Heidelberg||8.71,49.41|u1386
1|Strasbourg|Straßburg|7.75,48.58|
1|Basel||7.59,47.56|
1|Zurich|Zürich|8.54,47.37|
1|Bern||7.45,46.95|
1|Constance|Konstanz|9.18,47.66|
1|Geneva|Genf|6.15,46.2|m
1|Innsbruck||11.39,47.27|
1|Salzburg||13.04,47.8|s
1|Graz||15.44,47.07|
1|Wrocław|Breslau|17.03,51.11|
1|Poznań|Posen|16.93,52.41|
1|Gniezno|Gnesen|17.6,52.54|s
1|Warsaw|Warschau|21.01,52.25|
1|Lviv|Lemberg|24.03,49.84|
1|Vilnius|Wilna|25.29,54.68|
1|Kyiv|Kiew|30.52,50.45|
1|Smolensk||32.05,54.78|
1|Pskov|Pskow|28.33,57.82|
1|Tver|Twer|35.91,56.86|
1|Brno|Brünn|16.61,49.19|
1|Pressburg||17.11,48.14|
1|Esztergom|Gran|18.74,47.79|s
1|Pécs|Fünfkirchen|18.23,46.07|u1367
1|Kassa|Kaschau|21.26,48.72|
1|Kolozsvár|Klausenburg|23.59,46.77|
1|Brassó|Kronstadt|25.59,45.64|
1|Suceava||26.26,47.64|
1|Zagreb|Agram|15.98,45.81|
1|Zara||15.23,44.12|s
1|Ragusa||18.11,42.64|s
1|Belgrade|Belgrad|20.45,44.82|
1|Skopje||21.43,42|
1|Sofia||23.32,42.7|
1|Tarnovo||25.65,43.08|
1|Adrianople|Adrianopel|26.56,41.68|
1|Durazzo||19.45,41.31|
1|Athens|Athen|23.73,37.98|
1|Mistra|Mystras|22.37,37.07|
1|Candia||25.13,35.34|
1|Rhodes|Rhodos|28.23,36.44|
1|Famagusta||33.94,35.12|
1|Bursa||29.06,40.18|
1|Konya||32.49,37.87|
1|Trebizond|Trapezunt|39.72,41|
1|Caffa|Kaffa|35.38,45.03|
1|Tana||39.27,47.27|
1|Bologna||11.34,44.49|u1088
1|Padua||11.88,45.41|u1222
1|Verona||10.99,45.44|
1|Pavia||9.16,45.19|u1361
1|Ferrara||11.62,44.84|u1391
1|Piacenza||9.69,45.05|
1|Turin||7.68,45.07|
1|Pisa||10.4,43.72|u1343 s
1|Lucca||10.5,43.84|
1|Siena||11.33,43.32|u1240
1|Perugia||12.39,43.11|u1308
1|Ancona||13.51,43.62|
1|Bari||16.87,41.13|s
1|Brindisi||17.94,40.64|s
1|Messina||15.55,38.19|s
1|Syracuse|Syrakus|15.29,37.06|
1|Cagliari||9.11,39.22|s
1|Marseille||5.37,43.3|
1|Lyon||4.83,45.76|s
1|Montpellier||3.88,43.61|u1289
1|Toulouse||1.44,43.6|u1229 s
1|Bordeaux||-0.57,44.84|s
1|Cahors||1.44,44.45|u1332
1|Poitiers||0.34,46.58|
1|Tours||0.69,47.39|s
1|Angers||-0.55,47.47|u1337
1|Orléans||1.9,47.9|u1306
1|Bourges||2.4,47.08|s
1|Dijon||5.04,47.32|
1|Reims||4.03,49.25|s
1|Troyes||4.08,48.3|m
1|Metz||6.18,49.12|
1|Rouen||1.1,49.44|s
1|Rennes||-1.68,48.11|
1|Nantes||-1.55,47.22|
1|Amiens||2.3,49.89|
1|Calais||1.85,50.95|
1|Tournai||3.39,50.61|
1|Ypres|Ypern|2.89,50.85|
1|Antwerp|Antwerpen|4.4,51.22|
1|Brussels|Brüssel|4.35,50.85|
1|Liège|Lüttich|5.57,50.64|
1|Utrecht||5.12,52.09|
1|Dordrecht||4.67,51.81|
1|Perpignan||2.9,42.7|u1350
1|Saragossa||-0.88,41.66|s
1|Lleida||0.62,41.61|u1300
1|Huesca||-0.41,42.14|u1354
1|Palma||2.65,39.57|
1|Pamplona||-1.64,42.82|
1|Burgos||-3.7,42.34|
1|León||-5.57,42.6|
1|Valladolid||-4.72,41.65|u1346
1|Salamanca||-5.66,40.96|u1218
1|Medina del Campo||-4.91,41.31|
1|Toledo||-4.02,39.86|s
1|Córdoba||-4.78,37.88|
1|Málaga||-4.42,36.72|
1|Porto||-8.61,41.15|
1|Braga||-8.43,41.55|s
1|Coimbra||-8.43,40.21|
1|Oxford||-1.26,51.75|u1096
1|Cambridge||0.12,52.21|u1209
1|Canterbury||1.08,51.28|s
1|York||-1.08,53.96|s
1|Winchester||-1.31,51.06|
1|Bristol||-2.59,51.45|
1|Norwich||1.3,52.63|
1|Lincoln||-0.54,53.23|
1|Chester||-2.89,53.19|
1|Exeter||-3.53,50.72|
1|Newcastle||-1.61,54.97|
1|Edinburgh||-3.19,55.95|
1|St Andrews||-2.79,56.34|
1|Dublin||-6.27,53.34|s
1|Galway||-9.05,53.27|
1|Skálholt||-20.52,64.13|'''
passes='''
Brenner|11.51,47
St Gotthard|8.57,46.56
Great St Bernard|7.17,45.87
Mont Cenis|6.9,45.26
Septimer|9.64,46.42
Simplon|8.03,46.25
Semmering|15.83,46.63
Somport|-0.53,42.8
Roncesvalles|-1.32,43.02'''
# English and German name and the stops that fix the course. The way between them follows the road data.
# An underscore starts a section without road data, drawn straight.
routes='''
Via Francigena|Via Francigena|1.08,51.28 1.31,51.13 _1.85,50.95 2.78,50.29 4.03,49.25 4.36,48.96 4.71,48.23 6.03,47.24 6.36,46.9 6.63,46.52 7.17,45.87 7.32,45.74 7.87,45.47 8.42,45.32 9.16,45.19 9.69,45.05 10.06,44.86 10.5,43.84 11.33,43.32 12.1,42.42 12.48,41.9
Way of St James|Jakobsweg|2.35,48.86 1.9,47.9 0.69,47.39 0.34,46.58 -0.63,45.75 -0.57,44.84 -1.05,43.71 -1.32,43.02 -1.64,42.82 -2.45,42.47 -3.7,42.34 -5.57,42.6 -8.54,42.88
Way of St James|Jakobsweg|4.63,43.68 3.88,43.61 1.44,43.6 0.59,43.65 -0.37,43.3 -0.53,42.8 -0.55,42.57 -1.64,42.82
Way of St James|Jakobsweg|3.88,45.04 1.44,44.45 1.09,44.1 0.62,43.96 -1.32,43.02
Way of St James|Jakobsweg|3.75,47.47 2.4,47.08 1.26,45.83 0.72,45.18 -0.5,43.89 -1.32,43.02
Brenner Road|Brennerstraße|11.08,49.45 _10.97,49.03 10.78,48.72 10.9,48.37 11.39,47.27 11.51,47 11.35,46.5 11.12,46.07 10.99,45.44 11.88,45.41 12.24,45.49
Gotthard Road|Gotthardweg|7.59,47.56 8.31,47.05 _8.57,46.56 _9.02,46.19 9.08,45.81 9.19,45.46
Mont Cenis Road|Mont-Cenis-Straße|4.83,45.76 5.92,45.57 6.9,45.26 7.05,45.14 7.68,45.07 9.19,45.46
Via Regia|Via Regia|8.68,50.11 9.68,50.55 11.03,50.98 12.37,51.34 14.99,51.15 17.03,51.11 19.94,50.06
Hellweg|Hellweg|6.76,51.43 7.47,51.51 8.11,51.57 8.75,51.72 10.45,51.9 11.64,52.13
Via Imperii|Via Imperii|11.08,49.45 11.92,50.32 12.37,51.34 12.65,51.87 13.4,52.52 14.56,53.43
Old Salt Road|Alte Salzstraße|10.41,53.25 10.69,53.87
Ox Road|Ochsenweg|9.4,56.45 9.47,55.5 9.43,54.79 9.56,54.52 9.7,53.58
Rhine Road|Rheinstraße|7.59,47.56 7.75,48.58 8.44,49.32 8.27,50 7.59,50.36 6.96,50.94
Great North Road|Great North Road|-0.09,51.51 -0.48,52.65 -1.08,53.96 -1.61,54.97
Vienna–Venice road|Venedigerstraße|16.37,48.21 15.83,47.63 15.27,47.41 13.85,46.61 13.24,46.07 12.24,45.49
Danube road|Donaustraße|16.37,48.21 17.63,47.69 19.04,47.5 18.94,46.96 18.68,45.99 18.69,45.56 20.45,44.82
Imperial road|Heerstraße|20.45,44.82 21.9,43.32 23.32,42.7 24.75,42.15 26.56,41.68 28.98,41.01
Via Egnatia|Via Egnatia|19.45,41.31 20.8,41.11 22.95,40.64 24.41,40.94 25.87,40.92 27.95,40.97 28.98,41.01
Novgorod road|Nowgoroder Straße|24.11,56.95 26.72,58.38 28.33,57.82 31.28,58.52'''

def parts(g,kind):
    return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y]
        x,y=a,b
    return out
def at(text):return tuple(map(float,text.split(',')))

# Realms. The source coast is general, so carry each area to the finer Natural Earth coast.
rows=[(r+'|').split('|') for r in realms.strip().splitlines()]
wanted={r[0]:r for r in rows}
shapes,empire={},None
for f in json.load(open(source/'cliopatria.geojson'))['features']:
    p=f['properties']
    if not p['FromYear']<=YEAR<=p['ToYear'] or p['Type']!='POLITY':continue
    if p['Name'] in wanted:shapes[p['Name']]=shapely.make_valid(shape(f['geometry'])).intersection(window)
    if p['Name']=='(Holy Roman Empire)':empire=shapely.make_valid(shape(f['geometry']))
for name in wanted:
    if name not in shapes:print('no area for',name)
# The source gives the Germiyanids a second area in Upper Mesopotamia, and counts Livonia to the Empire.
shapes['Germiyanids']=shapes['Germiyanids'].intersection(box(27,36,34,42))
empire=max(parts(empire,'Polygon'),key=lambda p:p.area)
land=unary_union([shape(f['geometry']).simplify(.0015).buffer(0).intersection(window) for f in json.load(open(source/'ne_10m_land.geojson'))['features']])
land=unary_union([p for p in parts(land,'Polygon') if p.area>.0004])
total=unary_union([g.buffer(0) for g in shapes.values()])
coast=land.boundary.simplify(.03).buffer(.16,quad_segs=1)
missing=land.intersection(total.buffer(.15,quad_segs=2)).difference(total).intersection(coast)
areas,used=[],None
for name,_ in sorted(shapes.items(),key=lambda s:s[1].area):
    area=shapes[name].buffer(0)
    if used:area=area.difference(used)
    used=unary_union([used,area]) if used else area
    gap=missing.intersection(area.buffer(.15,quad_segs=2))
    missing=missing.difference(gap)
    area=area.intersection(land).union(gap).buffer(.002,quad_segs=1).buffer(-.002,quad_segs=1)
    areas.append((wanted[name],area))
# The source draws borders as steps of its grid. Round the lines between two realms, keep the coast,
# and give enclaves smaller than a few places to the realm around them.
def smooth(line):
    points=np.array(line.simplify(.07).coords)
    for _ in range(3):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)
shore=land.boundary.simplify(.01).buffer(.03,quad_segs=1)
shapely.prepare(shore)
net=unary_union([a.boundary for _,a in areas])
arcs=[l if shore.intersects(l) and shore.intersection(l).length>l.length*.5 else smooth(l) for l in parts(linemerge(net),'LineString')]
owners=[a for _,a in areas]
shapely.prepare(owners)
cells=[[] for _ in areas]
for cell in polygonize(unary_union(arcs)):
    if cell.area<.0004:continue
    inside=cell.representative_point()
    owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
    if owner is None:continue
    if cell.area<.05 and owners[owner].area>.3:
        beside=[(cell.boundary.intersection(a.boundary.buffer(.03)).length,i) for i,a in enumerate(owners) if i!=owner and a.distance(cell)<.03]
        if beside and max(beside)[0]>cell.length*.8:owner=max(beside)[1]
    cells[owner].append(cell)
areas=[(row,unary_union(c)) for (row,_),c in zip(areas,cells) if c]
# Neighbours never share a colour.
tint={}
for i,(row,area) in sorted(enumerate(areas),key=lambda a:-a[1][1].area):
    near=area.buffer(.05,quad_segs=1)
    taken=collections.Counter(tint[j] for j in tint if near.intersects(areas[j][1]))
    tint[i]=min(range(6),key=lambda c:(taken[c],(c+i)%6))
print(len(areas),'realms')
europe=unary_union([a.simplify(.02).buffer(.08,quad_segs=1) for _,a in areas])
inland=land.boundary.simplify(.03).buffer(.13,quad_segs=1)
def inner(line):return parts(linemerge(g) if (g:=line.difference(inland)).geom_type=='MultiLineString' else g,'LineString')
borders=[(0,l) for l in inner(unary_union([a.simplify(.003).boundary for _,a in areas]))]
borders=[(k,l) for k,l in borders if l.length>.05]
limit=[(1,smooth(l)) for l in inner(empire.buffer(0).boundary) if l.length>.3]

# Roads: 0 main, 1 other, 2 uncertain course, 3 Roman road where no medieval source is available.
roads=[]
def road(kind,line):
    roads.extend((kind,l) for l in parts(line,'LineString') if l.length)
for e in csv.DictReader(open(source/'viabundus/edges.csv')):
    if e['type'] not in ('land','ferry','winter') or e['zoomlevel']=='4':continue
    if e['fromyear'] and int(e['fromyear'])>YEAR or e['toyear'] and int(e['toyear'])<YEAR:continue
    road(0 if e['zoomlevel']=='1' else 2 if e['certainty']=='3' else 1,shapely.from_wkt(e['geometry']))
utm=pyproj.Transformer.from_crs(25830,4326,always_xy=True)
villuga=[]
for s in shapefile.Reader(source/'villuga/roads.shp').shapes():
    ends=[*s.parts,len(s.points)]
    for a,b in zip(ends,ends[1:]):villuga.append(LineString(zip(*utm.transform(*zip(*s.points[a:b])))))
gough=[g for f in json.load(open(source/'gough/roads.geojson'))['features'] for g in parts(shape(f['geometry']),'LineString')]
for group in villuga,gough:road(0,unary_union([l.simplify(.0002) for l in group]))
medieval=len(roads)
def degrees(points,a=6378137,e=.0818191908426):
    x,y=np.asarray(points)[:,:2].T
    t=np.exp(-y/a);phi=np.pi/2-2*np.arctan(t)
    for _ in range(5):
        s=e*np.sin(phi);phi=np.pi/2-2*np.arctan(t*((1-s)/(1+s))**(e/2))
    return np.column_stack([np.degrees(x/a),np.degrees(phi)])
near=unary_union([l.simplify(.1).buffer(.45,quad_segs=1) for k,l in roads if k==0])
shapely.prepare(near);shapely.prepare(europe)
roman=[]
for blob,kind in sqlite3.connect(source/'itinere_roads.gpkg').execute('select geom,Type from itinere_roads_simplify'):
    head=8+[0,32,48,48,64][blob[3]>>1&7]
    for line in parts(shapely.force_2d(shapely.from_wkb(blob[head:])),'LineString'):
        line=LineString(degrees(line.coords))
        if not europe.intersects(line):continue
        roman.append(line)
        if kind=='Main Road' and not near.contains(line):roads.append((3,line))
print(medieval,'medieval road sections,',len(roads)-medieval,'Roman')

# Named routes: the shortest way through all road data between the stops.
lines=[l for _,l in roads[:medieval]]+roman
ends=np.round([p for l in lines for p in (l.coords[0],l.coords[-1])],4)
nodes,index=np.unique(ends,axis=0,return_inverse=True)
index=index.reshape(-1,2)
def metres(a,b):return np.hypot((a[...,0]-b[...,0])*np.cos(np.radians((a[...,1]+b[...,1])/2)),a[...,1]-b[...,1])*111195
length=[metres(c[1:],c[:-1]).sum() for c in (np.array(l.coords) for l in lines)]
edges={}
for i,((a,b),d) in enumerate(zip(index,length)):
    key=(min(a,b),max(a,b))
    if a!=b and d<edges.get(key,(1e12,))[0]:edges[key]=(d,i)
for a,b in cKDTree(nodes).query_pairs(.035):
    if (a,b) not in edges:edges[a,b]=(metres(nodes[a],nodes[b])*2+300,None)
pairs=np.array(list(edges));cost=[v[0] for v in edges.values()]
graph=csr_matrix((cost,pairs.T),shape=(len(nodes),)*2)
tree=cKDTree(nodes)
named=[]
for row in routes.strip().splitlines():
    en,de,stops=row.split('|')
    stops=stops.split()
    path=[]
    for a,b in zip(stops,stops[1:]):
        p,q=np.array(at(a.strip('_'))),np.array(at(b.strip('_')))
        i,j=tree.query(p)[1],tree.query(q)[1]
        direct=metres(p,q)
        if b[0]!='_':
            distance,before=dijkstra(graph,directed=False,indices=i,return_predecessors=True)
        if b[0]=='_' or distance[j]>direct*1.75:
            if b[0]!='_':print('straight:',en,a,b,round(distance[j]/direct,2))
            path+=[tuple(p),tuple(q)];continue
        steps=[j]
        while steps[-1]!=i:steps.append(before[steps[-1]])
        steps.reverse()
        for a,b in zip(steps,steps[1:]):
            _,k=edges[min(a,b),max(a,b)]
            piece=[tuple(nodes[a]),tuple(nodes[b])] if k is None else list(lines[k].coords)
            if k is not None and index[k][0]!=a:piece.reverse()
            path+=piece
    named.append((en,de,LineString(path)))

# Places
places=[]
taken=[]
def add(rank,x,y,en,de='',notes='',room=.03):
    if any(abs(a-x)<room*1.4 and abs(b-y)<room for a,b in taken):return
    taken.append((x,y));places.append([rank,round(x,4),round(y,4),en,de,notes])
for row in cities.strip().splitlines():
    rank,en,de,where,notes=row.split('|')
    add(int(rank),*at(where),en,de,notes)
for row in passes.strip().splitlines():
    name,where=row.split('|')
    add(2,*at(where),name,'','p')
def plain(name):
    name=name.split(' (')[0].split(',')[0].strip()
    return name if 1<len(name)<26 and name[0].isupper() and not any(c in name for c in '`?*/0123456789') else ''
network=shapely.STRtree([l for _,l in roads])
main=shapely.STRtree([l for k,l in roads if k in (0,3)])
def onroad(x,y,d=.04):return len(network.query(Point(x,y),'dwithin',d))
towns=[n for n in csv.DictReader(open(source/'viabundus/nodes.csv')) if n['Is_Town']=='y' and n['Town_From'] and int(n['Town_From'])<=YEAR and not(n['Town_To'] and int(n['Town_To'])<YEAR)]
for n in sorted(towns,key=lambda n:int(n['zoomlevel'])):
    x,y=float(n['longitude']),float(n['latitude'])
    if name:=plain(n['name']):add(2 if int(n['zoomlevel'])<=8 else 3 if int(n['zoomlevel'])==9 else 4,x,y,name)
reader=shapefile.Reader(source/'villuga/towns.shp',encoding='utf-8',encodingErrors='replace')
ranks={'capital':2,'pueblo importante':3}
for s,r in sorted(zip(reader.shapes(),reader.records()),key=lambda p:ranks.get(p[1]['cat_jv1543'].strip(),4)):
    if s.points and (name:=plain(r['Name'])) and '\ufffd' not in name:add(ranks.get(r['cat_jv1543'].strip(),4),*utm.transform(*s.points[0]),name)
for r in csv.DictReader(open(source/'gough/stations.csv')):
    if name:=plain(r['name']):add(3,float(r['lon']),float(r['lat']),name)
# Further towns in the south and west, where the road sources name none. Its population figures are not used.
# Left out: modern suburbs and towns of other periods that the source merges with a medieval neighbour.
modern=set('Kensington and Chelsea|Fiumicino|Santa Maria Capua Vetere|Alcázar de San Juan|Vorst|Vught|Boulogne-Billancourt|Saint-Denis|Neuilly-sur-Seine'.split('|'))
countries='Italy|Southern Italy|Northern Italy|France|Belgium|Portugal|Hungary|Romania|Switzerland|Austria|Czech Republic|Slovakia|Croatia|Slovenia|Serbia|Ireland|San Marino|Bosnia and Herzegovina'.split('|')
found=[]
for v in json.load(open(source/'stadester.json')).values():
    size=v['population'].get(str(YEAR))
    if size and v.get('coords') and v.get('country') in countries and v['name'] not in modern:found.append((-size,v['coords'][1],v['coords'][0],v['name']))
for size,x,y,name in sorted(found):
    if (name:=plain(name)) and window.contains(Point(x,y)) and onroad(x,y,.06):add(2 if size<=-9000 else 3 if size<=-3500 else 4,x,y,name,room=.05)
places.sort(key=lambda p:p[0])

def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*p.interiors]]
out=root/'public/medieval'
out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
overview=[]
for kind in 0,3,1,2:
    merged=linemerge([l for k,l in roads if k==kind])
    overview+=[[kind]+pack(l.simplify(.02).coords,1000) for l in parts(merged,'LineString') if l.length>(0 if kind==0 else .12)]
save('map.json',{
    'realms':[[r[1],r[2],*(at(r[3]) if r[3] else (0,0)),tint[i],rings(a,.02,1000,.003)] for i,(r,a) in enumerate(areas)],
    'borders':[[k]+pack(l.simplify(.004).coords,1000) for k,l in borders+limit],
    'roads':overview,
    'routes':[[en,de,pack(l.simplify(.004).coords,1000)] for en,de,l in named],
    'places':places})
save('detail.json',{
    'realms':[rings(a,.003,10000,.0002) for _,a in areas],
    'roads':[[k]+pack(l.simplify(.0012).coords,10000) for kind in (0,3,1,2) for k,l in [(kind,m) for m in parts(linemerge([l for k,l in roads if k==kind]),'LineString')]]})
print(collections.Counter(p[0] for p in places))
