"""Build the map of Napoleonic Europe: python3 scripts/napoleon.py FOLDER

FOLDER holds three files of Natural Earth 1:10m (public domain) as GeoJSON:
ne_10m_admin_1_states_provinces, ne_10m_rivers_lake_centerlines and ne_10m_rivers_europe.
Needs shapely 2.1. The states of 1812 are put together from the provinces of today. Where a
border of 1812 crossed a province, a polygon or a river below moves a part of it to another state.
These polygons were drawn by hand and are accurate to some 10 to 20 km. Prussia, Saxony, the Duchy of Warsaw and
Danzig have finer borders from OpenHistoricalMap (CC0), in FOLDER/ohm-baltic.geojson by scripts/ohm.py. Towns are in
data/napoleon-towns.txt. Writes public/napoleon/map.json and detail.json. Coordinates are steps
from point to point in 1/1000 and 1/10000 degree.
"""
import heapq
import json
import sys
from collections import defaultdict
from pathlib import Path

import shapely
import shapely.affinity
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box, shape
from shapely.ops import linemerge

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
GRID = 1e-4

# Tint group, name, place of the name. States named like their capital go without a name. Tints: F French Empire, V its vassals and allies,
# C Confederation of the Rhine, A Austria, P Prussia, R Russia, B Britain and allies, S Sweden,
# D Denmark, O Ottoman Empire, W vassals of the Ottomans.
STATES = {
    'FR': ('F', 'French Empire', 'Kaiserreich Frankreich', 2.4, 46.9), 'IL': ('F', 'Illyrian Provinces', 'Illyrische Provinzen', 15.2, 44.9),
    'IT': ('V', 'Kingdom of Italy', 'Königreich Italien', 11.0, 45.3), 'NA': ('V', 'Kingdom of Naples', 'Königreich Neapel', 15.6, 40.9),
    'LU': ('V', 'Principality of Lucca', 'Fürstentum Lucca', 10.45, 44.02), 'CH': ('V', 'Switzerland', 'Schweiz', 8.2, 46.8), 'NC': ('V', '', '', 6.8, 46.98),
    'ES': ('V', 'Spain', 'Spanien', -3.9, 39.6), 'DW': ('V', 'Duchy of Warsaw', 'Herzogtum Warschau', 19.8, 51.9), 'DZ': ('V', '', '', 18.75, 54.3),
    'BY': ('C', 'Bavaria', 'Bayern', 11.7, 48.6), 'WU': ('C', 'Württemberg', 'Württemberg', 9.5, 48.6), 'BA': ('C', 'Baden', 'Baden', 8.1, 48.2),
    'WE': ('C', 'Westphalia', 'Westphalen', 10.2, 52.1), 'BE': ('C', 'Berg', 'Berg', 7.5, 51.35), 'HE': ('C', 'Hesse', 'Hessen', 8.9, 50.55),
    'NS': ('C', 'Nassau', 'Nassau', 8.0, 50.4), 'FF': ('C', '', '', 9.2, 50.2), 'WZ': ('C', '', '', 10.1, 49.95),
    'SA': ('C', 'Saxony', 'Sachsen', 13.6, 51.35), 'TH': ('C', 'Saxon duchies', 'Sächsische Herzogtümer', 11.2, 50.75), 'AN': ('C', 'Anhalt', 'Anhalt', 12.0, 51.82),
    'ME': ('C', 'Mecklenburg', 'Mecklenburg', 12.0, 53.75), 'SM': ('C', '', '', 0, 0),
    'AT': ('A', 'Austrian Empire', 'Kaisertum Österreich', 19.3, 47.6), 'PR': ('P', 'Prussia', 'Preußen', 15.6, 53.1), 'RU': ('R', 'Russian Empire', 'Russisches Kaiserreich', 33.0, 54.3),
    'GB': ('B', 'United Kingdom', 'Vereinigtes Königreich', -1.7, 52.7), 'PT': ('B', 'Portugal', 'Portugal', -8.1, 39.7), 'SI': ('B', 'Kingdom of Sicily', 'Königreich Sizilien', 14.2, 37.6),
    'SR': ('B', 'Kingdom of Sardinia', 'Königreich Sardinien', 9.05, 40.1), 'IO': ('B', '', '', 0, 0), 'SE': ('S', 'Sweden', 'Schweden', 15.2, 61.3),
    'DK': ('D', 'Denmark and Norway', 'Dänemark und Norwegen', 9.2, 61.0), 'OT': ('O', 'Ottoman Empire', 'Osmanisches Reich', 29.6, 40.0), 'EG': ('O', 'Egypt', 'Ägypten', 29.5, 28.6),
    'MO': ('W', 'Moldavia', 'Moldau', 27.2, 46.7), 'WA': ('W', 'Wallachia', 'Walachei', 25.5, 44.5), 'SB': ('W', 'Serbia', 'Serbien', 20.9, 44.1), 'MN': ('W', 'Montenegro', 'Montenegro', 18.95, 42.55),
}
COUNTRIES = dict(
    FR='FRA BEL NLD LUX MCO VAT', IT='ITA SMR', CH='CHE', SM='LIE', ES='ESP AND', DW='POL', WE='DEU', AT='AUT CZE SVK HUN', IL='SVN HRV',
    RU='RUS FIN ALD EST LVA LTU BLR UKR MDA GEO', GB='GBR IRL IMN JEY GGY GIB MLT', PT='PRT', SE='SWE', DK='DNK NOR ISL FRO',
    OT='BIH KOS MKD ALB GRC BGR CYP CYN TUR SYR LBN ISR PSX JOR IRQ', EG='EGY', WA='ROU', SB='SRB', MN='MNE')
# Provinces that differ from their country. None leaves a part out.
UNITS = {
    'DEU': dict(NS='Rheinland-Pfalz', FR='Saarland Bremen Hamburg', BE='Nordrhein-Westfalen', DK='Schleswig-Holstein', WU='Baden-Württemberg', BY='Bayern',
                PR='Brandenburg Berlin', ME='Mecklenburg-Vorpommern', TH='Thüringen', SA='Sachsen'),
    'POL': dict(PR='Silesian Lower_Silesian Opole Warmian-Masurian Lubusz West_Pomeranian Pomeranian', AT='Subcarpathian'),
    'AUT': dict(BY='Vorarlberg Tirol Salzburg'),
    'CHE': dict(FR='Valais Jura Genève', NC='Neuchâtel'),
    'NLD': {None: 'Bonaire St._Eustatius Saba'},
    'ITA': dict(FR="Aoste Cuneo Turin Asti Alessandria Vercelli Biella Imperia Savona Genova La_Spezia Parma Piacenza Grosseto Livorno Pisa Siena Arezzo Firenze Pistoia Prato Perugia Terni Rieti Roma Viterbo Latina Frosinone",
                LU='Lucca Massa-Carrara', IL='Gorizia Trieste', SI='Trapani Messina Palermo Agrigento Caltanissetta Ragusa Siracusa Catania Enna',
                SR='Carbonia-Iglesias Sassari Nuoro Olbia-Tempio Oristrano Medio_Campidano Cagliari Ogliastra',
                NA="Teramo Pescara Chieti L'Aquila Campobasso Isernia Foggia Barletta-Andria_Trani Bari Brindisi Lecce Taranto Matera Potenza Cosenza Crotene Catanzaro Reggio_Calabria Vibo_Valentia Salerno Napoli Caserta Benevento Avellino"),
    'HRV': dict(AT='Medimurska Viroviticko-Podravska Koprivničko-Križevačka Osjecko-Baranjska Brodsko-Posavska Vukovarsko-Srijemska Varaždinska Krapinsko-Zagorska Bjelovarsko-bilogorska'),
    'SRB': dict(AT='Severno-Backi Zapadno-Backi Severno-Banatski Sremski Južno-Backi Srednje-Banatski Južno-Banatski'),
    'MNE': {'IL': 'Herceg_Novi Kotor Tivat Budva', 'OT': 'Rožaje Berane Plav Pljevlja Bijelo_Polje Bar Ulcinj Podgorica Nikšic Plužine Žabljak Šavnik Mojkovac Andrijevica'},
    'LTU': dict(DW='Marijampoles'),
    'ROU': dict(AT='Satu_Mare Arad Bihor Timis Caras-Severin Maramures Cluj Bistrita-Nasaud Salaj Hunedoara Covasna Brasov Sibiu Mures Harghita Alba Suceava',
                MO='Botosani Iasi Vaslui Galati Neamt Bacau Vrancea', OT='Constanta Tulcea'),
    'UKR': dict(AT="L'viv Ivano-Frankivs'k Transcarpathia Chernivtsi"),
    'RUS': {'PR': 'Kaliningrad', None: "Amur Primor'ye Khabarovsk Yevrey Tuva Dagestan Chechnya Ingush North_Ossetia Kabardin-Balkar Karachay-Cherkess Adygey Sakhalin"},
    'GEO': dict(OT='Ajaria'),
    'ESP': {None: 'Las_Palmas Santa_Cruz_de_Tenerife'},
}

features = json.loads((source/'ne_10m_admin_1_states_provinces.geojson').read_text())['features']
country = {c: s for s, codes in COUNTRIES.items() for c in codes.split()}
parts, found = [], set()
europe = box(-26, 21.9, 190, 78)
for f in features:
    p = f['properties']
    code, name = p['adm0_a3'], p['name']
    if code not in country:
        continue
    state = country[code]
    for other, names in UNITS.get(code, {}).items():
        if (name or '').replace(' ', '_') in names.split():
            state = other
            found.add((code, name.replace(' ', '_')))
    if state is None:
        continue
    g = shapely.make_valid(shape(f['geometry']))
    g = shapely.union_all([a for a in shapely.get_parts(g) if a.geom_type == 'Polygon' and (europe.intersects(a)) and not (a.bounds[1] > 74 and code == 'NOR')])
    if g.is_empty or code == 'FRA' and g.bounds[1] < 41 or code == 'PRT' and g.bounds[0] < -12:
        continue
    parts.append([name, state, shapely.set_precision(g, GRID)])
missing = [(c, u) for c, d in UNITS.items() for v in d.values() for u in v.split() if (c, u) not in found]
if missing:
    print('not found:', missing)

# Rivers that were borders, as the shortest way along the river lines between two places.
net = defaultdict(dict)
for file in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
    for f in json.loads((source/(file+'.geojson')).read_text())['features']:
        g = shape(f['geometry']) if f['geometry'] else None
        if g is None or not g.intersects(box(5, 44, 24, 55)):
            continue
        for line in shapely.get_parts(g):
            c = [(round(x, 3), round(y, 3)) for x, y in line.coords]
            for a, b in zip(c, c[1:]):
                net[a][b] = net[b][a] = ((a[0]-b[0])**2+(a[1]-b[1])**2)**.5
# The two files meet with small gaps. Bridge them at a higher cost.
nodes = list(net)
tree = shapely.STRtree(shapely.points(nodes))
for n in [n for n in nodes if len(net[n]) == 1]:
    for i in tree.query(Point(n), predicate='dwithin', distance=.12):
        m = nodes[i]
        if m != n and m not in net[n]:
            net[n][m] = net[m][n] = 4*((m[0]-n[0])**2+(m[1]-n[1])**2)**.5
def river(*stops):
    out = []
    ends = [min(net, key=lambda n: (n[0]-x)**2+(n[1]-y)**2) for x, y in stops]
    for a, b in zip(ends, ends[1:]):
        best, back, queue = {a: 0}, {}, [(0, a)]
        while queue:
            d, n = heapq.heappop(queue)
            if n == b:
                break
            for m, step in net[n].items():
                if d+step < best.get(m, 1e9):
                    best[m] = d+step
                    back[m] = n
                    heapq.heappush(queue, (d+step, m))
        assert b in best, (a, b)
        way = [b]
        while way[-1] != a:
            way.append(back[way[-1]])
        out += way[::-1]
    return out

rhine = river((7.59, 47.56), (8.27, 50.0), (7.6, 50.36), (6.1, 51.84))
elbe = river((11.9, 51.95), (11.64, 52.13), (11.76, 53.0))
vistula = river((19.2, 50.04), (19.94, 50.05), (21.8, 50.7))
sava = river((15.7, 45.87), (16.9, 45.27))
near = lambda x, y, w, h: list(shapely.affinity.scale(Point(x, y).buffer(1, 6), w, h).exterior.coords)

# New state, the states or provinces it takes from, and the area.
MOVES = [
    ('FR', 'Rheinland-Pfalz Nordrhein-Westfalen', rhine+[(5, 51.9), (5, 47)]),
    ('WE', 'BE', [(8.05, 52.25), (8.05, 51.95), (8.3, 51.75), (8.3, 51.6), (8.55, 51.5), (8.85, 51.42), (9, 51.3), (9.8, 51.3), (9.8, 52.6), (8.05, 52.6)]),
    ('HE', 'BE WE', [(7.75, 51.5), (7.9, 51.6), (8.2, 51.62), (8.5, 51.5), (8.8, 51.4), (8.6, 51.15), (8.45, 51), (8.2, 50.95), (8.05, 51.05), (7.78, 51), (7.75, 51.2), (7.8, 51.35)]),
    ('SM', 'WE BE', [(8.6, 52), (8.65, 51.87), (8.85, 51.8), (9.1, 51.82), (9.2, 51.92), (9.15, 52.08), (8.95, 52.1), (8.75, 52.1)]),
    ('SM', 'WE HE BE', [(8.55, 51.3), (8.6, 51.15), (8.85, 51), (9.1, 51.15), (9.05, 51.35), (8.8, 51.45)]),
    ('BE', 'Hessen', [(7.6, 50.8), (8.1, 50.72), (8.3, 50.75), (8.4, 50.9), (8.2, 51), (7.6, 51)]),
    ('HE', 'Hessen', [(8.3, 50.75), (8.4, 50.9), (8.45, 51), (8.6, 51), (8.65, 50.9), (8.6, 50.72), (8.75, 50.68), (8.85, 50.75), (9.1, 50.8), (9.35, 50.85), (9.45, 50.7), (9.35, 50.5), (9.1, 50.4), (8.95, 50.3), (8.7, 50.27), (8.55, 50.4), (8.45, 50.5), (8.35, 50.6)]),
    ('HE', 'Hessen', [(8.2, 49.95), (8.5, 50.03), (8.75, 50.09), (8.95, 50.03), (9.1, 49.9), (9.3, 49.3), (8.2, 49.3)]),
    ('NS', 'WE', [(7.6, 50.8), (8.1, 50.72), (8.3, 50.75), (8.35, 50.6), (8.45, 50.5), (8.55, 50.4), (8.5, 50.18), (8.5, 50.03), (8.2, 49.95), (7.6, 49.9)]),
    ('FF', 'WE HE BY', [(8.5, 50.03), (8.5, 50.18), (8.55, 50.25), (8.7, 50.27), (8.95, 50.3), (9.1, 50.4), (9.35, 50.5), (9.45, 50.7), (9.6, 50.75), (9.95, 50.7), (10, 50.5), (9.75, 50.35), (9.5, 50.15), (9.55, 50), (9.4, 49.8), (9.2, 49.75), (9.05, 49.85), (8.95, 50.03), (8.75, 50.09)]),
    ('WZ', 'BY WU', [(9.55, 50), (9.5, 50.15), (9.75, 50.35), (10, 50.5), (10.3, 50.6), (10.6, 50.35), (10.85, 50.15), (10.7, 49.95), (10.45, 49.75), (10.2, 49.5), (9.9, 49.45), (9.65, 49.75), (9.4, 49.8)]),
    ('TH', 'BY WZ', [(10.7, 50.25), (10.85, 50.15), (11.15, 50.2), (11.2, 50.4), (10.7, 50.5)]),
    ('BA', 'Baden-Württemberg', [(9.4, 47.4), (9.4, 47.78), (9.2, 47.92), (9, 48), (8.75, 47.95), (8.6, 48.05), (8.5, 48.15), (8.35, 48.2), (8.2, 48.42), (8.3, 48.6), (8.5, 48.68), (8.65, 48.82), (8.77, 48.93), (8.75, 49.05), (8.95, 49.1), (8.95, 49.25), (9.2, 49.3), (9.5, 49.4), (9.6, 49.5), (9.8, 49.55), (9.8, 49.9), (8.3, 49.9), (7.3, 49), (7.3, 47.4)]),
    ('SM', 'WU BA', [(8.7, 48.5), (8.9, 48.42), (9.05, 48.3), (9.25, 48.2), (9.3, 48.05), (9.15, 48.05), (9, 48.2), (8.8, 48.35)]),
    ('FR', 'TH', near(11.03, 50.98, .2, .11)),
    ('WE', 'Thüringen', [(9.8, 51.5), (10, 51.2), (10.35, 51.15), (10.6, 51.3), (10.75, 51.45), (11, 51.5), (11, 51.7), (10.3, 51.7)]),
    ('SA', 'TH', [(10.45, 51.1), (10.9, 51.1), (11.1, 51.15), (11.45, 51.1), (11.6, 51.2), (11.3, 51.45), (11, 51.42), (10.75, 51.35), (10.6, 51.25)]),
    ('SA', 'Sachsen-Anhalt', [(12.3, 51.95), (12.45, 52), (12.9, 52.1), (13.3, 52), (13.3, 51.4), (12.2, 51.4), (12.25, 51.6), (12.45, 51.75)]),
    ('SA', 'Sachsen-Anhalt', [(11.3, 51.1), (11.4, 51.35), (11.75, 51.4), (11.95, 51.43), (12.25, 51.45), (12.4, 51), (11.7, 50.85)]),
    ('AN', 'Sachsen-Anhalt', [(11.2, 51.8), (11.6, 51.95), (11.85, 51.95), (12.3, 52), (12.45, 51.9), (12.45, 51.75), (12.2, 51.68), (11.95, 51.65), (11.7, 51.72), (11.4, 51.68)]),
    ('PR', 'Sachsen-Anhalt', elbe+[(11.7, 53.2), (13, 53.2), (13, 52.1), (12.45, 52), (12.3, 52.02)]),
    ('SA', 'Brandenburg Lubusz Lower_Silesian', [(12.3, 52), (12.5, 52.2), (12.85, 52.2), (13, 52.05), (13.35, 52.06), (13.5, 51.98), (13.75, 52.05), (14.1, 52.05), (14.4, 52.15), (14.9, 52.15), (15.2, 51.75), (15.3, 51.3), (15.3, 50.8), (14, 51), (12.5, 51.2)]),
    ('SE', 'ME', [(12.3, 54.35), (12.5, 54.15), (12.8, 54.05), (13, 53.93), (13.4, 53.87), (13.72, 53.87), (13.8, 54.12), (14, 54.3), (14, 54.9), (12.3, 54.9)]),
    ('PR', 'ME', [(13, 53.93), (13.05, 53.8), (13.3, 53.7), (13.7, 53.5), (13.95, 53.4), (14.6, 53.2), (14.6, 54.3), (13.95, 54.25), (13.8, 54.12), (13.72, 53.87), (13.4, 53.87)]),
    ('FR', 'WE BE SM', [(6, 51.84), (6.62, 51.66), (7.18, 51.74), (7.78, 51.98), (8.77, 52.21), (9.08, 52.51), (9.7, 52.95), (10.55, 53.37), (10.6, 54.2), (6, 54.2)]),
    ('FR', 'Schleswig-Holstein', [(10.2, 53.3), (11.3, 53.3), (11.3, 54), (10.85, 53.99), (10.6, 53.9), (10.4, 53.7), (10.2, 53.6)]),
    ('GB', 'Schleswig-Holstein', near(7.88, 54.18, .1, .06)),
    ('BY', 'Oberösterreich', [(12.6, 47.7), (13.55, 47.75), (13.7, 48), (13.85, 48.2), (13.85, 48.4), (13.73, 48.52), (13.4, 48.65), (12.6, 48.5)]),
    ('IL', 'Tirol', [(12.13, 47.15), (12.9, 47.15), (13, 46.5), (12.13, 46.5)]),
    ('IL', 'Kärnten', [(12.5, 46.3), (14, 46.3), (14.05, 46.6), (13.9, 46.8), (13.9, 47.2), (12.5, 47.2)]),
    ('BY', 'Bozen', [(10.2, 46.6), (11, 46.62), (11.3, 46.58), (11.7, 46.58), (12.6, 46.6), (12.6, 47.2), (10.2, 47.2)]),
    ('AT', 'Zagrebacka Grad_Zagreb Sisacko-Moslavacka', sava+[(17.2, 45.2), (17.2, 46.3), (15.6, 46.3)]),
    ('AT', 'SVN', [(14.55, 46.5), (14.7, 46.35), (14.85, 46.2), (15, 46.1), (15.25, 46.1), (15.4, 46), (15.6, 45.93), (15.72, 45.85), (17, 46), (17, 47), (14.5, 47)]),
    ('DW', 'Silesian', [(18.85, 51.2), (18.75, 50.9), (18.95, 50.65), (19.05, 50.4), (19.1, 50.1), (20.5, 50), (20.5, 51.4), (18.8, 51.4)]),
    ('AT', 'Silesian', [(18.3, 49.2), (18.5, 49.95), (18.7, 49.93), (19.05, 50.05), (19.4, 50), (19.6, 49.2)]),
    ('AT', 'Lesser_Poland', vistula+[(22, 50.5), (22, 49), (19, 49), (19, 50)]),
    ('PR', 'Kuyavian-Pomeranian', [(17.2, 53.95), (19, 53.95), (18.8, 53.6), (18.4, 53.4), (18.1, 53.35), (17.6, 53.4), (17.2, 53.25)]),
    ('PR', 'Greater_Poland', [(15.6, 53.05), (16.3, 53), (16.75, 53), (17.1, 53.1), (17.5, 53.35), (17.5, 53.8), (15.6, 53.8)]),
    ('DZ', 'Pomeranian', near(18.72, 54.31, .22, .12)),
    ('RU', 'Podlachian', [(22.25, 52.7), (22.4, 52.95), (22.4, 53.15), (22.6, 53.5), (23.1, 53.62), (23.6, 53.75), (24.2, 53.75), (24.2, 52.1), (22.3, 52.2)]),
    ('PR', 'Klaipedos Taurages', [(20.9, 55.93), (21.25, 55.9), (21.6, 55.55), (22.1, 55.2), (22.7, 55.08), (22.7, 54.9), (20.5, 55)]),
    ('RU', 'Chernivtsi', [(26.25, 47.9), (26.25, 48.7), (28, 48.7), (28, 47.9)]),
    ('IO', 'Ionioi_Nisoi', [(20.3, 39.1), (21.2, 39.1), (21.2, 37.4), (20.3, 37.4)]),
    ('FR', 'Ionioi_Nisoi', [(19.2, 40), (20.35, 40), (20.35, 39.1), (19.2, 39.1)]),
    ('IO', 'OT', near(22.98, 36.25, .16, .2)),
]
codes = {f['properties']['name']: f['properties']['adm0_a3'] for f in features if f['properties']['name']}
for state, origin, area in MOVES:
    area, origin = shapely.set_precision(shapely.make_valid(Polygon(area)), GRID), origin.split()
    if origin == ['SVN']:
        origin = [n.replace(' ', '_') for n, c in codes.items() if c == 'SVN']
    hit = False
    for part in list(parts):
        name, now, g = part
        if now == state or now not in origin and (name or '').replace(' ', '_') not in origin:
            continue
        moved = shapely.intersection(g, area, grid_size=GRID)
        if moved.area < 1e-6:
            continue
        hit = True
        part[2] = shapely.difference(g, area, grid_size=GRID)
        parts.append([name, state, moved])
    if not hit:
        print('nothing moved to', state, 'from', origin[:3])

polygons = lambda g: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > 2e-5]
states = {}
for key in STATES:
    pieces = [p for _, s, g in parts if s == key for p in polygons(g)]
    # Close the slivers that provinces from different surveys leave between them.
    whole = shapely.union_all(pieces, grid_size=GRID).buffer(.003, join_style='mitre').buffer(-.003, join_style='mitre')
    states[key] = shapely.set_precision(whole, GRID)
# No overlaps: a state keeps only what an earlier one does not claim.
claimed = Polygon()
for key in sorted(states, key=lambda k: states[k].area):
    states[key] = shapely.MultiPolygon(polygons(shapely.difference(states[key], claimed, grid_size=GRID)))
    claimed = shapely.union_all([claimed, states[key]], grid_size=GRID)

# The states whose borders OpenHistoricalMap knows. What their old shape held too much goes to the neighbour beside it.
import ohm
ground = shapely.union_all(list(states.values()), grid_size=GRID)
found = {r[3]: r[5] for r in ohm.load(source, 'ohm-baltic') if r[0] <= 1812 < r[1]}
finer = {}
for key, name in dict(PR='Kingdom of Prussia', DZ='Free City of Danzig', SA='Kingdom of Saxony', DW='Duchy of Warsaw').items():
    area = found[name] if key != 'DW' else found[name].buffer(.02)
    rim = shapely.difference(shapely.difference(found[name].buffer(.12), ground), shapely.union_all([a for n, a in found.items() if n != name and n in ('Kingdom of Prussia', 'Free City of Danzig')]))
    # Along the coast the shape of the land is that of Natural Earth.
    shore = shapely.intersection(rim.buffer(.05), found[name].buffer(.05))
    area = shapely.intersection(shapely.union(area, shore), ground, grid_size=GRID)
    finer[key] = shapely.difference(area, shapely.union_all(list(finer.values())), grid_size=GRID)
taken = shapely.union_all(list(finer.values()), grid_size=GRID)
loose = [p for key in finer for p in polygons(shapely.difference(states[key], taken, grid_size=GRID))]
for key in states:
    states[key] = finer.get(key) or shapely.difference(states[key], taken, grid_size=GRID)
for piece in loose:
    near = max(states, key=lambda k: shapely.intersection(states[k], piece.buffer(.01)).area / (3 if k in finer else 1) if states[k].distance(piece) < .01 else 0)
    states[near] = shapely.union_all([states[near], piece], grid_size=GRID)
states = {k: shapely.MultiPolygon(polygons(g)) for k, g in states.items()}

def build(tolerance, unit, smallest):
    keys = list(states)
    simple = shapely.coverage_simplify([states[k] for k in keys], tolerance)
    whole = lambda ring: [(round(x*unit), round(y*unit)) for x, y in ring.coords]
    rings, edges = {}, defaultdict(set)
    for key, g in zip(keys, simple):
        out = []
        for poly in polygons(g):
            if poly.area < smallest:
                continue
            for ring in (poly.exterior, *poly.interiors):
                if Polygon(ring).area < smallest/4:
                    continue
                pts = whole(ring)
                pts = [p for i, p in enumerate(pts) if not i or p != pts[i-1]]
                if len(pts) < 4:
                    continue
                out.append(pts[:-1])
                for a, b in zip(pts, pts[1:]):
                    edges[min(a, b), max(a, b)].add(key)
        rings[key] = out
    kinds = defaultdict(list)
    for (a, b), who in edges.items():
        if len(who) < 2:
            continue
        group = [STATES[k][0] for k in who]
        # 0 between powers, 1 inside the Confederation or one empire, 2 around the French Empire.
        kinds[2 if 'F' in group and set(group) != {'F'} else 1 if len(set(group)) == 1 and group[0] != 'V' else 0].append((a, b))
    lines = []
    for kind, segments in sorted(kinds.items()):
        merged = linemerge(MultiLineString([LineString(s) for s in segments]))
        lines += [[kind, *delta(list(map(lambda c: (int(c[0]), int(c[1])), l.coords)))] for l in shapely.get_parts(merged)]
    return {k: [delta(r) for r in v] for k, v in rings.items()}, lines

def delta(points):
    out, x, y = [], 0, 0
    for a, b in points:
        out += [a-x, b-y]
        x, y = a, b
    return out

towns = []
for line in (root/'data/napoleon-towns.txt').read_text().splitlines():
    if line and not line.startswith('#'):
        rank, kind, x, y, names = line.split(' ', 4)
        en, _, de = names.partition('~')
        towns.append([int(rank), kind, float(x), float(y), en, de or en])
towns.sort(key=lambda t: t[0])
out = root/'public/napoleon'
out.mkdir(exist_ok=True)
rings, borders = build(.02, 1000, 1e-3)
keys = [k for k in STATES if rings[k]]
data = dict(states=[[STATES[k][0], *STATES[k][1:], rings[k]] for k in keys], borders=borders, towns=towns)
fine, lines = build(.002, 10000, 1e-4)
for name, content in (('map', data), ('detail', dict(states=[fine[k] for k in keys], borders=lines))):
    (out/(name+'.json')).write_text(json.dumps(content, ensure_ascii=False, separators=(',', ':'))+'\n')
print(len(keys), 'states,', len(borders), 'borders,', len(towns), 'towns')
