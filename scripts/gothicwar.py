#!/usr/bin/env python3
"""Build public/gothicwar/map.json and detail.json: Italy and its neighbours in the Gothic War, 526 to 562. Needs shapely.

Usage: python3 scripts/gothicwar.py SOURCES, then python3 scripts/fronts.py - gothicwar
SOURCES holds ne_10m_admin_1_states_provinces.geojson of Natural Earth (public domain).

The kingdom of the Ostrogoths and its neighbours are those of 526 in public/migrations, see scripts/migrations.py, so that both maps
share their outer borders and coasts. Inside Italy the provinces of late antiquity are put together from today's provinces, because
their exact borders are not known. data/fronts/gothicwar.txt tells who held which land, src/worldWarMap.js draws it.
"""
import json,sys
from itertools import accumulate
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import polygonize,unary_union

root = Path(__file__).resolve().parents[1]
window = box(-3,31,33,51)
# English and German name, longitude and latitude of the name, today's provinces. "Rome" is the surroundings of the city.
ITALY = [
    ('Venetia and Histria','Venetien und Histrien',12.1,45.75,'Belluno Padova Rovigo Treviso Venezia Verona Vicenza Gorizia Pordenone Trieste Udine Bozen Trento Brescia Mantova Cremona Bergamo'),
    ('Liguria','Ligurien',8.75,45.5,'Milano Pavia Lodi Como Lecco Monza_e_Brianza Varese Sondrio Novara Verbano-Cusio-Ossola Biella Vercelli Aoste Turin'),
    ('Cottian Alps','Kottische Alpen',8.3,44.5,'Genova Savona Imperia Cuneo Asti Alessandria'),
    ('Aemilia','Ämilien',10.7,44.6,'Piacenza Parma Reggio_Emilia Modena Bologna Ferrara'),
    ('Flaminia','Flaminien',12.2,44.1,'Ravenna Forlì-Cesena Rimini Pesaro_e_Urbino'),
    ('Tuscia','Tuszien',11.1,43.2,'La_Spezia Massa-Carrara Lucca Pistoia Prato Firenze Arezzo Siena Pisa Livorno Grosseto Viterbo'),
    ('Umbria','Umbrien',12.55,42.95,'Perugia Terni'),
    ('Picenum','Picenum',13.4,43.1,'Ancona Macerata Fermo Ascoli_Piceno Teramo Pescara'),
    ('Valeria','Valeria',13.2,42.25,"Rieti L'Aquila"),
    ('Rome','Rom',12.75,42.02,'Roma'),
    ('Campania','Kampanien',14.1,41.3,'Latina Frosinone Caserta Napoli Salerno'),
    ('Samnium','Samnium',14.6,41.65,'Isernia Campobasso Chieti Benevento Avellino'),
    ('Apulia and Calabria','Apulien und Kalabrien',16.4,41,'Foggia Barletta-Andria_Trani Bari Brindisi Lecce Taranto Matera'),
    ('Lucania and Bruttium','Lukanien und Bruttium',16.2,39.7,'Potenza Cosenza Crotene Catanzaro Vibo_Valentia Reggio_Calabria')]
# The rest of the kingdom and its neighbours.
OTHERS = [('Sicily','Sizilien',14.2,37.55),('Sardinia','Sardinien',9.05,40.1),('Corsica','Korsika',9.15,42.2),('Dalmatia and Savia','Dalmatien und Savia',16.7,44.5),
    ('Noricum and Raetia','Noricum und Rätien',12.6,47.3),('Provence','Provence',5.9,43.75),('Africa','Africa',9.3,35.6),
    ('Eastern Roman Empire','Oströmisches Reich',22.8,41.3),('Franks','Franken',3.2,48.3),('Burgundy','Burgund',5.3,46.2),('Thuringians','Thüringer',10.7,50.3),
    ('Visigoths','Westgoten',.8,42.3),('Gepids','Gepiden',21.6,46),('Lombards','Langobarden',17.2,47.3)]
# A name for the whole of Italy that changes with its rulers.
WHOLE = ('Kingdom of the Ostrogoths','Reich der Ostgoten',13.2,43.65)
# Rank, longitude, latitude, name with its German form, and kind as in src/warPlaces.js: t town, c castle, b battle, s siege, with
# its years. The events of data/chronology-gothicwar.txt mark their own places, so what they name is left out here.
PLACES = '''
1 13.37 45.77 Aquileia t
1 7.69 45.07 Taurini · Turin t
1 8.93 44.41 Genua t
1 11.34 44.49 Bononia · Bologna t
1 11.255 43.77 Florentia · Florence~Florentia · Florenz t
1 16.87 41.12 Barium · Bari t
1 13.36 38.12 Panormus · Palermo t
1 9.11 39.22 Caralis · Cagliari t
1 10.32 36.85 Carthage~Karthago t
1 22.95 40.64 Thessalonica~Thessaloniki t
1 21.39 42.02 Scupi t
2 10.33 44.8 Parma t
2 10.63 44.7 Regium · Reggio t
2 9.67 45.7 Bergomum · Bergamo t
2 9.09 45.81 Comum · Como t
2 8.62 45.45 Novaria · Novara t
2 9.69 45.05 Placentia · Piacenza s 545 546
2 8.86 44.9 Dertona · Tortona t
2 11.88 45.41 Patavium · Padua t
2 12.245 45.667 Tarvisium · Treviso t
2 12.24 44.14 Caesena · Cesena t
2 12.637 43.726 Urbinum · Urbino s 538 538
2 12.11 42.718 Urbs Vetus · Orvieto s 538 539
2 12.735 42.735 Spoletium · Spoleto t
2 12.516 42.52 Narnia · Narni t
2 12.61 43.07 Asisium · Assisi s 545 545
2 11.95 43.02 Clusium · Chiusi t
2 11.88 43.463 Arretium · Arezzo t
2 12.91 43.91 Pisaurum · Pesaro t
2 13.02 43.84 Fanum · Fano t
2 13.51 43.62 Ancona s 538 551
2 13.72 43.16 Firmum · Fermo s 545 545
2 13.575 42.854 Asculum · Ascoli s 545 545
2 12.72 43.646 Petra Pertusa · Furlo c
2 12.798 41.963 Tibur · Tivoli t
2 14.78 41.13 Beneventum · Benevent~Beneventum · Benevent t
2 14.63 40.745 Nuceria · Nocera t
2 14.21 41.105 Capua t
2 15.98 40.88 Acherontia · Acerenza c
2 17.23 40.476 Tarentum · Taranto t
2 18.49 40.147 Hydruntum · Otranto s 544 548
2 17.125 39.08 Croton s 551 552
2 15.55 38.19 Messana · Messina s 550 550
2 15.09 37.5 Catana · Catania t
2 11.8 42.09 Centumcellae · Civitavecchia s 549 552
2 10.4 43.716 Pisae · Pisa t
2 10.86 43.4 Volaterrae · Volterra t
2 10.02 44.064 Luna t
2 10.22 45.54 Brixia · Brescia s 561 562
2 11.12 46.07 Tridentum · Trento~Tridentum · Trient t
2 13.65 45.65 Tergeste · Trieste~Tergeste · Triest t
'''
def rings(flat,unit):
    return list(zip([x/unit for x in accumulate(flat[::2])],[y/unit for y in accumulate(flat[1::2])]))
def pack(ring,unit):
    points = [(round(x*unit),round(y*unit)) for x,y in ring]
    points = [p for i,p in enumerate(points) if not i or p!=points[i-1]]
    return [n for a,b in zip([(0,0),*points],points) for n in (b[0]-a[0],b[1]-a[1])]
def outlines(area,unit,least):
    out = []
    for p in getattr(area,'geoms',[area]):
        if p.geom_type=='Polygon' and p.area>=least:
            out += [pack(r.coords,unit) for r in [p.exterior,*p.interiors] if len(r.coords)>3 and Polygon(r).area>=least]
    return [r for r in out if len(r)>=8]
clean = lambda g:unary_union([p for p in getattr(g,'geoms',[g]) if p.geom_type in ('Polygon','MultiPolygon')])
def joined(flats):
    area = Polygon()
    for flat in flats:
        if len(flat)>6:area = area.symmetric_difference(shapely.make_valid(Polygon(rings(flat,10000))))
    return clean(area)
steps = json.loads((root/'public/migrations/map.json').read_text())['steps']
fine = json.loads((root/'public/migrations/detail.json').read_text())['steps']
def realms(year):
    at = next(i for i,s in enumerate(steps) if s[0]==year)
    return {r[0]:clean(joined(flats).intersection(window)) for r,flats in zip(steps[at][1],fine[at])}
old = realms(526)
kingdom,vandals = old['Ostrogoths'],old['Vandals']
modern = {}
for f in json.loads((Path(sys.argv[1])/'ne_10m_admin_1_states_provinces.geojson').read_text())['features']:
    if f['properties']['admin'] in ('Italy','San Marino','Vatican'):
        name = f['properties']['name'] if f['properties']['admin']=='Italy' else 'Rimini' if f['properties']['admin']=='San Marino' else 'Roma'
        modern[name] = modern.get(name,Polygon()).union(shapely.make_valid(shape(f['geometry'])))
lands,used = {},Polygon()
for en,_,_,_,names in ITALY:
    lands[en] = clean(unary_union([modern[n.replace('_',' ')] for n in names.split()]).intersection(kingdom).difference(used))
    used = used.union(lands[en])
inside = used
rest = clean(kingdom.difference(used))
def take(name,area):
    global rest
    lands[name] = clean(lands.get(name,Polygon()).union(rest.intersection(area)))
    rest = clean(rest.difference(area))
take('Sicily',box(11.5,36,15.66,38.9).difference(inside.buffer(.02)))
near = inside.buffer(.12)
take('Venetia and Histria',Polygon([(13.2,44.6),(14.2,44.6),(14.45,45.35),(14.1,45.75),(13.5,46.0),(13.2,45.4)]))
away = clean(rest.difference(near))
for name,area in (('Provence',box(3,42,8,46.5)),('Noricum and Raetia',Polygon([(6,46.2),(13.9,46.2),(14.6,46.45),(16.6,46.45),(16.6,50),(6,50)])),('Dalmatia and Savia',box(13,41.5,21,46.6))):
    lands[name] = clean(away.intersection(area).difference(unary_union([lands.get(n,Polygon()) for n in ('Provence','Noricum and Raetia')])))
    rest = clean(rest.difference(lands[name]))
# What is left between the coast of one source and the other goes to the nearest land.
for reach in range(1,60):
    if rest.area<1e-5:break
    for name in list(lands):
        won = clean(lands[name].buffer(.006,quad_segs=2).intersection(rest))
        if not won.is_empty:
            lands[name] = lands[name].union(won)
            rest = clean(rest.difference(won))
islands = {'Sardinia':box(7.9,38.7,10,41.31),'Corsica':box(8.3,41.31,9.8,43.2)}
for name,area in islands.items():lands[name] = clean(vandals.intersection(area))
lands['Africa'] = clean(vandals.difference(unary_union([*islands.values()])))
for name in ('Eastern Roman Empire','Franks','Thuringians','Visigoths','Gepids'):lands[name] = old[name]
lands['Burgundy'] = old['Burgundians']
# The Lombards moved from the Danube into Pannonia. Their land of 555 without that of the neighbours of 526, and the
# corner of Pannonia that the source gives to the Ostrogoths apart from the rest of their kingdom.
lands['Lombards'] = clean(unary_union([old['Lombards'],realms(555)['Lombards']]).difference(unary_union([g for n,g in lands.items() if n!='Lombards']).buffer(.002)).union(rest))
STATES = [s[:4] for s in ITALY]+OTHERS
order = [s[0] for s in STATES]
done = Polygon()
for name in order:
    lands[name] = clean(lands[name].difference(done))
    done = done.union(lands[name])
# Cut into fields along all borders, neighbours have the same points, and simpler lines still meet.
lines = shapely.union_all([lands[n].boundary for n in order],grid_size=1e-4)
shapes = [lands[n] for n in order]
tree = shapely.STRtree(shapes)
fields = {name:[] for name in order}
for field in polygonize(lines):
    home = tree.query(field.representative_point(),'within')
    if len(home):fields[order[home[0]]].append(field)
exact = [unary_union(fields[n]) for n in order]
provinces = {s[0] for s in ITALY}
states,detail = [],[]
for (en,de,lon,lat),wide,close in zip(STATES,shapely.coverage_simplify(exact,.015),shapely.coverage_simplify(exact,.002)):
    states.append([en,de,lon,lat,'c' if en in provinces else '-',0,outlines(wide,1000,.0015)])
    detail.append(outlines(close,10000,.0001))
    print(f'{en:24}',[round(v,1) for v in close.bounds],round(close.area,2))
frame = [pack([(9,41),(17,41),(17,46),(9,46),(9,41)],1000)]
states.append([*WHOLE,'n',0,frame])
detail.append([[n*10 for n in frame[0]]])
places = []
for row in PLACES.strip().splitlines():
    rank,lon,lat,*words = row.split()
    years = [int(n) for n in words if n.isdigit()]
    en,_,de = ' '.join(words[:len(words)-len(years)-1]).partition('~')
    places.append([int(rank),float(lon),float(lat),en,de or en,words[len(words)-len(years)-1],*years])
out = root/'public/gothicwar'
out.mkdir(exist_ok=True)
for name,data in (('map',dict(states=states,places=places)),('detail',detail)):
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/f'{name}.json').write_text(text)
    print(name,len(text)//1024,'KB')
