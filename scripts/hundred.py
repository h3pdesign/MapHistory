#!/usr/bin/env python3
"""Build the borders of the Hundred Years' War. Needs shapely and numpy.

Usage: python3 scripts/hundred.py SOURCES
SOURCES holds
  arr.geojson          arrondissements of France, IGN Admin Express 2018 (Licence Ouverte), from
                       https://github.com/gregoiredavid/france-geojson (arrondissements-version-simplifiee or larger)
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson  Natural Earth (public domain)

It writes public/hundred. Inside France each arrondissement of today is given by hand to the side that held
its chief towns, so the lines are approximate. The lands outside France come from Cliopatria.
"""
import collections,gzip,json,re,sys
from pathlib import Path
import numpy as np
import shapely
from realms import ZONE,coarse
from shapely.geometry import LineString,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
# Wide enough that the neighbours end at their own borders.
WINDOW=box(-11,35.8,20,59.5)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1337,1337,1346),(1347,1347,1359),(1360,1360,1371),(1380,1372,1383),(1400,1384,1416),(1419,1417,1419),
         (1422,1420,1424),(1429,1425,1429),(1430,1430,1435),(1444,1436,1449),(1453,1450,1453)]
# Lands of today's France by arrondissement or whole department.
STRIP='33001 33002 33004 33005 33006 40 64001'
NORMANDY='14 27 50 61 76'
PARIS='75 91 92 93 94 95 78 77'
ENGLISH={
    1337:STRIP+' 80001',
    1347:STRIP+' 33003 24001 47002 62006',
    1360:'33 40 64001 86 79 85 17 16 87 19 24 46 82 47 12 65 32 80001 62006',
    1380:STRIP+' 62006',1400:STRIP+' 62006',
    1419:STRIP+' 62006 '+NORMANDY,
    1422:' '.join([STRIP,'62006',NORMANDY,PARIS,'60 80001 80002 51 10 08 02001 02002 02004 28001 28003 89003']),
    1429:' '.join([STRIP,'62006',NORMANDY,PARIS,'60 80001 80002 51 10 08 02001 02002 02004 02005 28001 28003 28004 89003 72 53']),
    1430:' '.join([STRIP,'62006',NORMANDY,'75 91 92 93 94 95 78 77001 77005 80001 80002 28001 28003 28004 72 53003']),
    1444:'33001 33002 33004 33005 33006 40001 64001 62006 14 27001 27002 50 61 76002 76003 78001 72 53003',
    1453:'62006'}
FLANDERS='59003 59004 59005'
DUCHY='21 71001 71002 71003 71004 89002'
COUNTY='25 39 70'
ARTOIS='62001 62002 62005 62007'
def burgundian(year):
    if year<1363:return ''
    lands=DUCHY
    if year>=1384:lands+=' '.join([' 58',COUNTY,FLANDERS,ARTOIS])
    if year>=1420:lands+=' 62003 80003 80004 02003 89001 71005'
    if year>=1433:lands+=' 59001 59002 59006' # Hainaut. Cambrai was a bishopric under Burgundian influence.
    if year>=1435:lands+=' 80 62004'
    return lands
BRITTANY='22 29 35 44 56'
OTHERS=[('Holy Roman Empire','Heiliges Römisches Reich','54 55 57 67 68 88 90 59001 59002 59006'),('Savoy','Savoyen','01 73 74'),
        ('Provence','Provence','04 06 13 83 84001'),('Papal lands','Päpstliche Lande','84002 84003'),('Aragon','Aragón','66'),
        ('Genoa','Genua','2A 2B'),('Béarn','Béarn','64002 64003'),('Free County','Freigrafschaft',COUNTY),
        ('Flanders','Flandern','59004'),('Dauphiné','Dauphiné','05 26 38')]
# Outside France: pattern in the source, English and German name and class.
JOIN=[('Kingdom of England','England','England',1),('Duchy of Burgundy','Burgundy','Burgund',3),('County of Flanders','Flanders','Flandern',0),
      ('Kingdom of Scotland','Scotland','Schottland',0),('Kingdom of Navarre','Navarre','Navarra',0),('Swiss','Swiss Confederation','Eidgenossenschaft',0),
      ('Savoy','Savoy','Savoyen',0),('^Crown of Aragon|Kingdom of (Aragon|Majorca)|Ampuria|Urgell','Aragon','Aragón',0),('Castile','Castile','Kastilien',0),('Portugal','Portugal','Portugal',0),
      ('Genoa','Genoa','Genua',0),('Milan','Milan','Mailand',0),('Venice','Venice','Venedig',0),('Denmark|Kalmar','Denmark','Dänemark',0),
      ('Empire Minor|Luxembourg|Holland|Brabant|Trier|Ascania|Habsburg|Bavaria|Bohemia|Lorraine|Arles','Holy Roman Empire','Heiliges Römisches Reich',0)]
# Shown as names only: first and last year, English, German, position.
PROVINCES='''1337|1453|Normandy|Normandie|0.1,49.0
1337|1453|Champagne|Champagne|4.3,48.75
1337|1453|Languedoc|Languedoc|2.4,43.55
1337|1453|Auvergne|Auvergne|3.1,45.5
1337|1453|Berry|Berry|2.2,47.0
1337|1453|Anjou|Anjou|-0.4,47.35
1337|1453|Maine|Maine|-0.1,48.05
1337|1453|Picardy|Picardie|2.6,49.75
1337|1453|Poitou|Poitou|-0.2,46.55
1337|1453|Guyenne|Guyenne|-0.3,44.7
1337|1453|Gascony|Gascogne|-0.2,43.85
1337|1453|Bourbonnais|Bourbonnais|3.1,46.4
1337|1453|Limousin|Limousin|1.6,45.7
1337|1453|Rouergue|Rouergue|2.6,44.3
1337|1362|Burgundy|Burgund|4.6,47.3
1349|1453|Dauphiné|Dauphiné|5.5,45.1
1337|1383|Artois|Artois|2.6,50.45
1384|1453|Artois|Artois|2.6,50.45
1384|1453|Flanders|Flandern|3.4,51.0
1384|1453|Free County|Freigrafschaft|6.0,47.1
1384|1453|Nevers|Nevers|3.5,47.15'''
# Rank, English name, German name if it differs, position and kind: c capital, f fortress.
TOWNS='''0|Paris||2.349,48.854|c
0|London||-0.09,51.51|c
0|Bordeaux||-0.572,44.838|
0|Calais||1.86,50.952|f
1|Rouen||1.095,49.443|
1|Orléans||1.905,47.902|
1|Reims||4.034,49.254|
1|Bruges|Brügge|3.225,51.209|
1|Ghent|Gent|3.725,51.054|
1|Dijon||5.042,47.322|
1|Tours||0.685,47.394|
1|Bourges||2.396,47.084|
1|Poitiers||0.34,46.58|
1|Toulouse||1.444,43.604|
1|Nantes||-1.554,47.218|
1|Rennes||-1.68,48.111|
1|Avignon||4.808,43.951|
1|Lyon||4.832,45.758|
1|Bayonne||-1.475,43.493|
1|La Rochelle||-1.151,46.16|
1|Edinburgh||-3.19,55.95|c
1|Pamplona||-1.644,42.818|
1|Caen||-0.363,49.183|
1|Troyes||4.074,48.297|
1|Arras||2.777,50.291|
1|Southampton||-1.404,50.9|
2|Amiens||2.302,49.895|
2|Cherbourg||-1.624,49.64|f
2|Harfleur||0.198,49.506|f
2|Dieppe||1.08,49.925|f
2|Falaise||-0.202,48.893|f
2|Alençon||0.091,48.431|
2|Le Mans||0.199,48.008|
2|Angers||-0.554,47.472|
2|Chinon||0.236,47.168|f
2|Blois||1.334,47.588|
2|Chartres||1.488,48.448|
2|Compiègne||2.826,49.418|f
2|Soissons||3.324,49.381|
2|Laon||3.624,49.564|
2|Châlons||4.363,48.957|
2|Sens||3.283,48.198|
2|Auxerre||3.573,47.798|
2|Nevers||3.159,46.989|
2|Mâcon||4.831,46.307|
2|Limoges||1.262,45.834|
2|Périgueux||0.721,45.184|
2|Angoulême||0.156,45.65|
2|Agen||0.619,44.203|
2|Cahors||1.441,44.448|
2|Rodez||2.573,44.35|
2|Montpellier||3.877,43.611|
2|Carcassonne||2.363,43.206|f
2|Narbonne||3.004,43.184|
2|Dax||-1.053,43.708|
2|Pau||-0.37,43.295|
2|Tournai||3.389,50.606|
2|Ypres|Ypern|2.886,50.851|
2|Lille||3.063,50.637|
2|Cambrai||3.236,50.176|
2|Saint-Omer||2.253,50.75|
2|Boulogne||1.614,50.726|
2|Abbeville||1.834,50.106|
2|Brest||-4.495,48.383|f
2|Vannes||-2.759,47.658|
2|Mont-Saint-Michel||-1.511,48.636|f
2|Brussels|Brüssel|4.352,50.847|
2|Metz||6.176,49.12|
2|Besançon||6.026,47.236|
2|Dover||1.32,51.128|f
2|Bristol||-2.59,51.455|
2|York||-1.08,53.96|
2|Winchester||-1.313,51.063|
2|Plymouth||-4.14,50.37|
2|Burgos||-3.704,42.341|
3|Bergerac||0.483,44.853|
3|La Réole||-0.037,44.581|f
3|Libourne||-0.243,44.915|
3|Blaye||-0.664,45.127|f
3|Saint-Sever||-0.573,43.758|
3|Bayeux||-0.703,49.276|
3|Saint-Lô||-1.09,49.116|
3|Évreux||1.151,49.024|
3|Honfleur||0.233,49.419|
3|Mantes||1.717,48.99|
3|Meaux||2.878,48.96|
3|Melun||2.66,48.54|
3|Provins||3.3,48.56|
3|Saint-Denis||2.357,48.936|
3|Senlis||2.586,49.207|
3|Beauvais||2.081,49.43|
3|Noyon||2.999,49.581|
3|Saint-Quentin||3.288,49.847|
3|Montargis||2.733,47.997|
3|Gien||2.631,47.686|
3|Beaugency||1.632,47.778|
3|Loches||0.996,47.128|f
3|Saumur||-0.077,47.26|f
3|Châtellerault||0.546,46.817|
3|Saintes||-0.633,45.746|
3|Niort||-0.465,46.324|
3|Quimper||-4.102,47.996|
3|Saint-Malo||-2.01,48.649|f
3|Ploërmel||-2.397,47.932|
3|Domrémy||5.675,48.441|
3|Vaucouleurs||5.668,48.602|
3|Autun||4.299,46.951|
3|Beaune||4.84,47.024|
3|Guînes||1.871,50.868|f
3|Sandwich||1.34,51.274|
3|Winchelsea||0.708,50.924|
3|Windsor||-0.604,51.484|'''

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
def smooth(line):
    """Round the borders that the source draws as steps of its grid."""
    if line.length < .03 * len(line.coords) or ZONE.contains(line): return line  # already fine, see borders.py
    points=np.array(line.simplify(.07).coords)
    for _ in range(2):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)

def exact(g):
    """Whole steps of 0.0001 degrees, so that the overlays stay valid."""
    return shapely.set_precision(g,1e-4)

def period(year,first,last,land,coast,near,kingdom,units,features):
    def take(text,left):
        codes=[c for c in left if any(c.startswith(t) for t in text.split())]
        return unary_union([left.pop(c) for c in codes]) if codes else shapely.Polygon()
    found,left=collections.defaultdict(list),dict(units)
    found['England','England',1].append(take(ENGLISH[year],left))
    found['Burgundy','Burgund',3].append(take(burgundian(year),left))
    found['Brittany','Bretagne',4].append(take(BRITTANY,left))
    for en,de,text in OTHERS:
        if en=='Dauphiné' and year>=1349:continue
        # Lille and Douai were French until 1369.
        found[en,de,0].append(take(FLANDERS if en=='Flanders' and year>=1369 else text,left))
    found['France','Frankreich',2].append(unary_union(list(left.values())))
    abroad=[]
    for p,g in features:
        # Later the source counts Navarre as Aragon, because its king also ruled there.
        if not p['FromYear']<=(min(year,1400) if p['Name']=='Kingdom of Navarre' else year)<=p['ToYear']:continue
        label=next((tuple(names) for pattern,*names in JOIN if re.search(pattern,p['Name'])),None)
        if not label:continue
        area=shapely.make_valid(shape(g)).intersection(WINDOW)
        if label[0]=='England':area=area.intersection(box(-11,49.85,1.9,59))
        if 'Habsburg' in p['Name']:area=area.intersection(box(-11,35,17,60)) # without Hungary
        if label[0]=='Denmark':area=area.intersection(box(7.5,54.3,16,57.9))
        if label[0]=='Flanders' and year>=1384:label=('Burgundy','Burgund',3)
        abroad.append((label,area))
        # The valley of Lower Navarre lies in today's district of Bayonne.
        if label[0]=='Navarre':found['England','England',1]=[a.difference(area) for a in found['England','England',1]];found[label].append(area.intersection(kingdom))
    inside=exact(unary_union([a for shapes in found.values() for a in shapes]))
    for label,area in sorted(abroad,key=lambda s:s[1].area):
        area=exact(area).difference(inside)
        found[label].append(area);inside=inside.union(area)
    areas,used=[],None
    for label,shapes in found.items():
        area=exact(unary_union([s.buffer(.002,quad_segs=1) for s in shapes]))
        if used:area=area.difference(used)
        used=used.union(area) if used else area
        areas.append([label,area])
    # Carry each area out to sea, over the strip of land the general coast leaves free and into gaps beside France.
    open_=coast.difference(used)
    for entry in areas:
        gain=exact(entry[1].buffer(.12,quad_segs=2)).intersection(open_)
        open_=open_.difference(gain);entry[1]=entry[1].union(gain)
    for entry in areas:
        gain=exact(entry[1].buffer(.3,quad_segs=2)).intersection(open_)
        open_=open_.difference(gain)
        entry[1]=exact(entry[1].union(gain).buffer(.003,quad_segs=1).buffer(-.003,quad_segs=1))
    islands=unary_union([box(-2.27,49.14,-1.99,49.28),box(-2.7,49.38,-2.32,49.53),box(-2.27,49.65,-2.13,49.75)]) # Channel Islands
    for entry in areas:entry[1]=exact(entry[1].union(islands) if entry[0][0]=='England' else entry[1].difference(islands))
    # Lines that follow French districts are fine already.
    arcs=[l.simplify(.008) if near.contains(l.interpolate(.5,normalized=True)) else smooth(l).simplify(.012) for l in parts(linemerge(shapely.union_all([a.boundary for _,a in areas],grid_size=1e-4)),'LineString')]
    owners=[a for _,a in areas];shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(shapely.union_all(arcs,grid_size=1e-4)):
        spot=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(spot)),None)
        if owner is not None and cell.area>.0015:cells[owner].append(cell)
    # polygonize sometimes leaves out a large face. Such an area keeps its unrounded shape.
    drawn=unary_union([c for list_ in cells for c in list_])
    for (label,area),c in zip(areas,cells):
        if sum(x.area for x in c)<area.area*.8:c[:]=[area.difference(drawn)]
    done,rows=[],[]
    for (label,_),c in zip(areas,cells):
        area=unary_union(c)
        if area.is_empty:continue
        near_=area.buffer(.08)
        taken=collections.Counter(t for t,a in done if a.intersects(near_))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=label
        shown=max(parts(area.intersection(land)),key=lambda p:p.area,default=None)
        if shown is None:continue
        spot=shapely.maximum_inscribed_circle(shown.simplify(.05),tolerance=.1).coords[0]
        rows.append([en,de,round(spot[0],2),round(spot[1],2),kind,shade,rings(area,.009,1000,.0015)])
    rows.sort(key=lambda r:r[4])
    names=[[en,de,*map(float,where.split(','))] for a,b,en,de,where in (l.split('|') for l in PROVINCES.splitlines()) if int(a)<=year<=int(b)]
    print(year,[r[0] for r in rows],flush=True)
    return dict(year=year,first=first,last=last,realms=rows,provinces=names)

def save(name,data):
    out=root/'public/hundred';out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')

def load(name):return json.load(open(Path(sys.argv[1])/name))['features']
if __name__=='__main__':
    land=unary_union([shape(f['geometry']).buffer(0).intersection(WINDOW) for f in load('ne_10m_land.geojson')])
    districts=load('arr.geojson')
    shapes=shapely.coverage_simplify([shape(f['geometry']) for f in districts],.004)
    units={f['properties']['code']:exact(shapely.make_valid(s)) for f,s in zip(districts,shapes)}
    features=[(f['properties'],f['geometry']) for f in load('cliopatria.geojson') if f['properties']['Type']=='POLITY' and f['properties']['ToYear']>=1337 and f['properties']['FromYear']<=1453 and f['properties']['Name'][0]!='(']
    towns=[[int(rank),*map(float,where.split(',')),en,de,'','',kind] for rank,en,de,where,kind in (l.split('|') for l in TOWNS.splitlines())]
    rough=exact(land.simplify(.02));kingdom=exact(unary_union(list(units.values())))
    coast=exact(unary_union([WINDOW.difference(rough),rough.boundary.simplify(.03).buffer(.16,quad_segs=1),kingdom.simplify(.02).buffer(.35,quad_segs=2)]))
    near=unary_union([u.boundary.simplify(.01) for u in units.values()]).buffer(.03,quad_segs=1)
    shapely.prepare(near)
    done=[period(*p,rough,coast,near,kingdom,units,features) for p in PERIODS]
    for p in done:
        for realm in p['realms']:realm[6]=coarse(realm[6],3)
    save('map',dict(land=rings(land,.01,1000,.0006),periods=done,places=towns))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
