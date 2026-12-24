"""Build the map of Danish history: python3 scripts/denmark.py FOLDER

FOLDER holds these files, all open data:
  g/                      wheel basemap-data-hires from PyPI, unpacked: GSHHG shorelines (LGPL)
  DNK-ADM2, SWE-ADM2, NOR-ADM1, EST-ADM1, DEU-ADM2, DEU-ADM3 .geojson   districts from geoBoundaries (CC BY 4.0 or open)
  ne_10m_admin_0_countries.zip, ne_10m_admin_1_states_provinces.zip      Natural Earth (public domain)
  viabundus/              nodes.csv and edges.csv of Viabundus 2, zenodo.org/records/25012263 (CC BY 4.0)
  ov-water.parquet        rivers and lakes of Overture Maps, west 7.9 to 15.5° E, 53.4 to 58° N (OpenStreetMap, ODbL)
  monuments.json          protected monuments of Denmark from Wikidata (CC0): i, type, at, name for each
  monasteries.json        the same for monasteries, manors and palaces: i, t, at, name
Needs shapely 2.1, pyshp and pyarrow.

The realm is put together from the districts of today, so a border follows the nearest parish or
municipal border, not a survey of its time. The Eider, Finland's eastern border before 1595 and
Danevirke are drawn by hand. TERRITORY says which year each part belonged to the realm. Writes
map.json, detail.json and monuments.json to public/denmark. Shapes are steps from point to point
in 1/1000 and 1/10000 degree.
"""
import csv
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapefile
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
out = root / 'public/denmark'
out.mkdir(exist_ok=True)
csv.field_size_limit(10 ** 9)

# Shapes in this box are drawn finely.
FINE = box(7.8, 53.3, 15.95, 57.9).union(box(17.9, 56.8, 19.5, 58.1))

# Which districts make up each unit. Names as in geoBoundaries and Natural Earth.
NORTH = 'Haderslev|Aabenraa|Sønderborg|Tønder'
BOHUS = 'Strömstad|Tanum|Sotenäs|Lysekil|Munkedal|Uddevalla|Orust|Tjörn|Stenungsund|Kungälv|Öckerö'
JAMT = 'Krokom|Åre|Berg|Östersund|Ragunda|Bräcke|Strömsund|Härjedalen'
SKANE = ('Bjuv|Bromölla|Burlöv|Båstad|Eslöv|Helsingborg|Hässleholm|Höganäs|Hörby|Höör|Klippan|Kristianstad|Kävlinge|Landskrona|Lomma|Lund|Malmö|Osby|'
         'Perstorp|Simrishamn|Sjöbo|Skurup|Staffanstorp|Svalöv|Svedala|Tomelilla|Trelleborg|Vellinge|Ystad|Åstorp|Ängelholm|Örkelljunga|Östra Göinge')
LAPP = 'Kiruna|Gällivare|Jokkmokk|Arjeplog|Arvidsjaur|Sorsele|Storuman|Vilhelmina|Dorotea|Åsele|Lycksele|Malå'
SWEDEN = dict(SK=SKANE, BL='Olofström|Sölvesborg|Karlshamn|Ronneby|Karlskrona', HA='Kungsbacka|Varberg|Falkenberg|Halmstad|Laholm|Hylte',
              BO=BOHUS, JA=JAMT, GO='Gotland', **{'': LAPP})
EIDER = [(8.4, 54.31), (8.85, 54.30), (9.08, 54.37), (9.35, 54.30), (9.66, 54.30), (9.85, 54.36), (10.07, 54.375), (10.17, 54.43), (10.6, 54.47)]

# Statuses: k kingdom of Denmark, f duchies held by the king, u other lands under the same king, o held only for a time or as overlord, s overseas.
# From, to, status, units, name in English and German, place of the name.
TERRITORY = [
    (965, 9999, 'k', 'DK BH AE', 'Denmark', 'Dänemark', 9.25, 56.22),
    (965, 1231, 'k', 'NS SS', '', '', 0, 0), (1920, 9999, 'k', 'NS', '', '', 0, 0),
    (1232, 1863, 'f', 'NS SS', 'Schleswig', 'Schleswig', 9.2, 54.8),
    (1201, 1225, 'o', 'HO DI LA', 'Holstein', 'Holstein', 9.9, 54.05), (1460, 1863, 'f', 'HO', 'Holstein', 'Holstein', 9.9, 54.05),
    (1559, 1863, 'f', 'DI', 'Dithmarschen', 'Dithmarschen', 9.08, 54.13), (1815, 1863, 'f', 'LA', 'Lauenburg', 'Lauenburg', 10.67, 53.57),
    (965, 1331, 'k', 'SK HA', 'Scania', 'Schonen', 13.6, 55.85), (1060, 1331, 'k', 'BL', 'Blekinge', 'Blekinge', 15.1, 56.28),
    (1360, 1657, 'k', 'SK', 'Scania', 'Schonen', 13.6, 55.85), (1360, 1657, 'k', 'BL', 'Blekinge', 'Blekinge', 15.1, 56.28),
    (1360, 1644, 'k', 'HA', 'Halland', 'Halland', 12.75, 56.95),
    (1361, 1397, 'k', 'GO', 'Gotland', 'Gotland', 18.5, 57.45), (1408, 1644, 'k', 'GO', 'Gotland', 'Gotland', 18.5, 57.45),
    (1168, 1324, 'f', 'RU', 'Rügen', 'Rügen', 13.4, 54.45), (1185, 1226, 'o', 'ME', 'Mecklenburg and Pomerania', 'Mecklenburg und Pommern', 12.6, 53.75),
    (1219, 1227, 'k', 'ES', 'Estonia', 'Estland', 25.8, 59.3), (1238, 1345, 'k', 'ES', 'Estonia', 'Estland', 25.8, 59.3),
    (1559, 1644, 'k', 'OS', 'Ösel', 'Ösel', 22.5, 58.4),
    (1028, 1034, 'u', 'NO TR BO', 'Norway', 'Norwegen', 9.2, 61.2), (1380, 1813, 'u', 'NO', 'Norway', 'Norwegen', 9.2, 61.2),
    (1380, 1657, 'u', 'TR BO', '', '', 0, 0), (1660, 1813, 'u', 'TR', '', '', 0, 0), (1380, 1644, 'u', 'JA', 'Jämtland', 'Jämtland', 14.4, 63.3),
    (1397, 1522, 'u', 'SE FI', 'Sweden', 'Schweden', 15.4, 60.4),
    (1013, 1013, 'o', 'EN', 'England', 'England', -1.4, 52.6), (1016, 1034, 'u', 'EN', 'England', 'England', -1.4, 52.6), (1040, 1041, 'u', 'EN', 'England', 'England', -1.4, 52.6),
    (1380, 1943, 'u', 'IS', 'Iceland', 'Island', -18.6, 64.9), (1380, 9999, 'u', 'FO', 'Faroe Islands', 'Färöer', -6.95, 62.05),
    (1721, 9999, 'u', 'GL', 'Greenland', 'Grönland', -41, 72), (1380, 1468, 'u', 'SH', 'Orkney and Shetland', 'Orkney und Shetland', -2.2, 59.7),
    (1672, 1916, 's', 'ST', 'Danish West Indies', 'Dänisch-Westindien', -64.93, 18.34), (1718, 1916, 's', 'SJ', '', '', 0, 0), (1733, 1916, 's', 'SC', '', '', 0, 0),
]
# Colour and name of each status, in the order of the key.
STATUSES = dict(k=('#d4493d', 'Kingdom of Denmark', 'Königreich Dänemark'), f=('#e8a33d', 'Duchies and fiefs of the king', 'Herzogtümer und Lehen des Königs'),
                u=('#7fa58f', 'Other lands under the same king', 'Andere Länder desselben Königs'), o=('#c9a3a0', 'Under Danish overlordship', 'Unter dänischer Oberhoheit'),
                s=('#a58bc9', 'Overseas', 'Übersee'))
# Buttons for the periods: first and last year, name, longitude, latitude and zoom.
PERIODS = [
    (-11000, -1701, 'Stone Age', 'Steinzeit', 11, 56, 60), (-1700, -501, 'Bronze Age', 'Bronzezeit', 10.8, 56, 60), (-500, 749, 'Iron Age', 'Eisenzeit', 11, 55.9, 60),
    (750, 1042, 'Vikings and Cnut', 'Wikinger und Knut', 11, 56.3, 45), (1043, 1241, 'Age of the Valdemars', 'Waldemarzeit', 13, 56, 30), (1242, 1396, 'Decline and Atterdag', 'Verfall und Atterdag', 13, 56.3, 36),
    (1397, 1522, 'Kalmar Union', 'Kalmarer Union', 13, 60, 10), (1523, 1644, 'Reformation to Christian IV', 'Reformation bis Christian IV.', 13, 60, 13),
    (1645, 1660, 'Loss of the east', 'Verlust des Ostens', 12, 56.2, 45), (1661, 1814, 'Absolutism', 'Absolutismus', 11, 58.5, 17), (1815, 1864, 'Golden Age and Schleswig', 'Goldenes Zeitalter und Schleswig', 10.6, 55.7, 55),
    (1865, 1920, 'Democracy and reunion', 'Demokratie und Wiedervereinigung', 10.8, 56, 60), (1921, 2026, 'Modern Denmark', 'Modernes Dänemark', 10.8, 56, 60)]
# Forts and trading posts overseas: from, to, longitude, latitude, name.
POSTS = [(1620, 1844, 79.855, 11.027, 'Tranquebar', 'Tranquebar'), (1755, 1844, 88.34, 22.75, 'Serampore', 'Serampur'), (1659, 1849, -.183, 5.547, 'Christiansborg', 'Christiansborg')]
# Ring fortresses of about 975: longitude, latitude, inner diameter in metres.
RINGS = [(11.265, 55.394, 'Trelleborg', 136), (9.255, 56.9955, 'Aggersborg', 240), (9.770, 56.623, 'Fyrkat', 120), (10.388, 55.392, 'Nonnebakken', 120), (12.122, 55.470, 'Borgring', 120)]
# Danevirke, by hand through the centres of the sections of the UNESCO site 1553 (whc.unesco.org/en/list/1553/maps); approximate between them. First year, course.
WALLS = [
    (500, [(9.43, 54.46), (9.4541, 54.4619), (9.4891, 54.4783), (9.5029, 54.4873), (9.512, 54.4937)]),
    (700, [(9.33, 54.453), (9.3468, 54.4556), (9.3866, 54.465), (9.43, 54.46)]),
    (737, [(9.512, 54.4937), (9.5235, 54.4992), (9.5325, 54.5062)]),
    (737, [(9.72, 54.485), (9.747, 54.4809), (9.7733, 54.4764), (9.79, 54.4766)]),
    (968, [(9.512, 54.4937), (9.5179, 54.4933), (9.5353, 54.4918), (9.544, 54.491), (9.5529, 54.4906), (9.556, 54.4906), (9.5586, 54.4905), (9.5608, 54.4908)]),
    (985, [(9.45, 54.461), (9.4782, 54.463), (9.4848, 54.4639), (9.5177, 54.4682), (9.5595, 54.4737), (9.5663, 54.4743), (9.5738, 54.4756)])]


def features(name):
    return [(f['properties']['shapeName'].strip(), shape(f['geometry']).buffer(0)) for f in json.load(open(source / f'{name}.geojson'))['features']]


def natural(name, keep):
    r = shapefile.Reader(str(source / f'{name}.zip'))
    return [(x.record, shape(x.shape.__geo_interface__).buffer(0)) for x in r.iterShapeRecords() if keep(x.record)]


def shorelines(level='1', least=.03):
    """Land for level 1, lakes for level 2, larger than some square kilometres."""
    folder = source / 'g/mpl_toolkits/basemap_data'
    raw = np.memmap(folder / 'gshhs_f.dat', '<f4', 'r').reshape(-1, 2)
    for text in open(folder / 'gshhsmeta_f.dat'):
        kind, area, count, south, north, start = text.split()[:6]
        if kind != level or float(area) < least or float(north) < 17 or float(south) > 84: continue
        at = int(start) // 8
        p = np.array(raw[at:at + int(count)], float)
        p[:, 0] = np.where(p[:, 0].mean() > 200, p[:, 0] - 360, p[:, 0])
        yield Polygon(p)


def collect():
    """The districts of today for each unit. '0' is land that never belonged to the realm."""
    parts = defaultdict(list)
    for name, s in features('DNK-ADM2'):
        parts['NS' if re.search(NORTH, name) else 'BH' if 'Bornholm' in name or 'Christians' in name else 'AE' if name.startswith('Ærø') else 'DK'].append(s)
    for name, s in features('SWE-ADM2'):
        parts[next((u or '0' for u, names in SWEDEN.items() if re.sub(r' .*(kommun|stad)$', '', name) in names.split('|') or name in names.split('|')), 'SE')].append(s)
    for name, s in features('NOR-ADM1'): parts['TR' if name == 'Trøndelag' else 'NO'].append(s)
    for name, s in features('EST-ADM1'):
        parts['OS' if name.startswith('Saare') else 'ES' if re.match('Harju|Lääne-Viru', name) else '0'].append(s)
    north = Polygon([*EIDER, (10.6, 55.2), (8.0, 55.2)])
    for name, s in features('DEU-ADM3'):
        if s.bounds[1] < 53.2 or s.bounds[0] > 11.5: continue
        if name.startswith('Pinneberg'):
            # Without Heligoland.
            parts['HO'].append(s - box(7, 54, 8.2, 54.4)); continue
        if re.match('Flensburg|Schleswig-Flensburg|Nordfriesland', name): parts['SS'].append(s)
        elif re.match('Rendsburg-Eckernförde|Kiel', name): parts['SS'].append(s & north); parts['HO'].append(s - north)
        elif re.match('Dithmarschen', name): parts['DI'].append(s)
        elif re.match('Herzogtum Lauenburg', name): parts['LA'].append(s)
        elif re.match('Lübeck', name): parts['0'].append(s)
        elif re.match('Ostholstein', name):
            fehmarn = box(10.98, 54.39, 11.4, 54.6)
            parts['SS'].append(s & fehmarn); parts['HO'].append(s - fehmarn)
        elif re.match('Neumünster|Plön|Segeberg|Steinburg|Stormarn', name): parts['HO'].append(s)
    # The principality of Rügen reached over the mainland to the rivers Recknitz and Ryck.
    rugen = Polygon([(12.3, 54.8), (12.3, 54.4), (12.47, 54.27), (12.75, 54.02), (13.05, 54.02), (13.25, 54.07), (13.45, 54.11), (13.62, 54.15), (13.95, 54.2), (13.95, 54.8)])
    for r, s in natural('ne_10m_admin_1_states_provinces', lambda r: r['name'] in ('Mecklenburg-Vorpommern', 'West Pomeranian') or r['geonunit'] == 'England' or r['adm0_a3'] in ('DEU', 'POL')):
        if r['geonunit'] == 'England': parts['EN'].append(s)
        elif r['name'] in ('Mecklenburg-Vorpommern', 'West Pomeranian'): parts['RU'].append(s & rugen); parts['ME'].append(s - rugen)
        elif r['name'] != 'Schleswig-Holstein': parts['0'].append(s)
    east = Polygon([(18, 59), (22, 59.2), (28.5, 60.1), (28.5, 60.3), (24.5, 64.5), (24.1, 66), (18, 66)])
    for r, s in natural('ne_10m_admin_0_countries', lambda r: r['ADM0_A3'] in ('FIN', 'ALD', 'RUS', 'LVA', 'GBR')):
        if r['ADM0_A3'] in ('FIN', 'ALD'): parts['FI'].append(s & east); parts['0'].append(s - east)
        elif r['ADM0_A3'] == 'GBR': parts['0'].append(s)
        else: parts['0'].append(s & box(18, 50, 45, 72))
    return {u: unary_union(p) for u, p in parts.items()}


def cells(units, land):
    """Units widened to the shore of the relief, without gaps or overlaps between them."""
    taken, found = None, {}
    order = [u for u in units if u != '0'] + ['0']
    # England's own border is that of Natural Earth; the other parts of Britain count as foreign.
    others = {u: unary_union([units[v].buffer(.0005) for v in order if v != u and units[v].distance(units[u]) < .1]) for u in order}
    for u in order:
        wide = units[u].buffer(.035, quad_segs=2) - others[u]
        wide = wide | units[u]
        if taken is not None: wide = wide - taken
        found[u] = wide
        taken = wide if taken is None else taken | wide
    # Touching borders leave points and lines behind.
    areas = lambda s: unary_union([p for p in getattr(s, 'geoms', [s]) if p.geom_type in ('Polygon', 'MultiPolygon')])
    return {u: areas(shapely.set_precision(s & land, 1e-5)) for u, s in found.items()}


def faces(arcs, units, least):
    """Closed areas between simplified lines, each given to the unit that holds it."""
    keys = list(units)
    whole = [(k, p) for k in keys for p in getattr(units[k], 'geoms', [units[k]]) if p.geom_type == 'Polygon']
    tree = shapely.STRtree([p for _, p in whole])
    areas = [p for p in polygonize(unary_union(arcs)) if p.area > least(p)]
    found = defaultdict(list)
    points = [p.representative_point() for p in areas]
    hit = dict(zip(*tree.query(points, predicate='within')))
    for i, p in enumerate(areas):
        if i in hit: found[whole[hit[i]][0]].append(p)
    return found


def pack(points, unit):
    row, last = [], (0, 0)
    for x, y, *_ in points:
        p = (round(x * unit), round(y * unit))
        if row and p == last: continue
        row += [p[0] - last[0], p[1] - last[1]]; last = p
    return row


def layer(arcs, units, index, near, far, unit):
    fine = lambda s: FINE.intersects(box(*s.bounds)) and s.bounds[3] < 60
    drawn = [a.simplify(near if fine(a) else far, preserve_topology=False) for a in arcs]
    found = faces([a for a in drawn if a.length], units, lambda p: near * near * 4 if fine(p) else far * far * 4)
    areas, owner = [[] for _ in index], defaultdict(set)
    for key, polygons in found.items():
        for p in polygons:
            for ring in (p.exterior, *p.interiors):
                if key != '0': areas[index[key]].append(pack(ring.coords, unit))
                c = list(ring.coords)
                for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(key)
    # A stretch between two units is a border, one with a single unit is a shore.
    shared = defaultdict(list)
    for stretch, keys in owner.items():
        if len(keys) == 2: shared[tuple(sorted(keys))].append(stretch)
    borders = []
    for (a, b), stretches in sorted(shared.items()):
        s = linemerge(stretches)
        for l in getattr(s, 'geoms', [s]):
            borders.append([-1 if a == '0' else index[a], index[b], *pack(l.coords, unit)])
    return areas, borders


def islands(shores):
    """Lands beyond the sea, taken whole from the shorelines."""
    boxes = dict(IS=(-25, 63, -13, 67), FO=(-8, 61, -6, 62.6), GL=(-75, 59, -10, 84), SH=(-3.6, 58.68, -.5, 61), ST=(-65.06, 18.29, -64.83, 18.41), SJ=(-64.81, 18.29, -64.65, 18.38), SC=(-64.92, 17.65, -64.54, 17.8))
    found = {}
    for u, b in boxes.items():
        field = box(*b)
        found[u] = [p for p in shores if field.contains(p.centroid) and (u != 'SH' or p.bounds[1] > 58.68) and (u != 'GL' or p.bounds[0] > -73.5) and p.area > dict(GL=.05, IS=.0004).get(u, .00004)]
    return found


print('land')
shores = list(shorelines())
frame = box(-6.5, 49.5, 32, 71.5)
land = unary_union([shapely.make_valid(p) for p in shores if p.intersects(frame)]) & frame
# The Limfjord, the Schlei and the lagoons of the west coast count as lakes in GSHHG.
fjords = unary_union([shapely.make_valid(p) for p in shorelines('2', 8) if box(7.9, 54.4, 10.5, 57.3).contains(p)])
fjords -= unary_union([shapely.make_valid(p) for p in shorelines('3', .1) if fjords.contains(p.representative_point())])
land -= fjords
shapely.prepare(land)
print('units')
units = cells(collect(), land)
index = {u: i for i, u in enumerate([u for u in units if u != '0'] + ['IS', 'FO', 'GL', 'SH', 'ST', 'SJ', 'SC'])}
lines = unary_union([s.boundary for s in units.values()])
merged = linemerge(lines)
arcs = list(merged.geoms)
print(len(arcs), 'arcs')
coarse = layer(arcs, units, index, .003, .012, 1000)
fine = layer(arcs, units, index, .0004, .0025, 10000)
steps = dict(IS=(.01, .002), FO=(.004, .0006), GL=(.05, .01), SH=(.006, .001), ST=(.002, .0004), SJ=(.002, .0004), SC=(.002, .0004))
for u, polygons in islands(shores).items():
    for k, (result, unit) in enumerate(((coarse, 1000), (fine, 10000))):
        result[0][index[u]] = [pack(p.simplify(steps[u][k]).exterior.coords, unit) for p in polygons]

# Roads, ferries and towns.
print('roads and towns')
region = box(7.9, 53.4, 15.6, 58.1)
year = lambda text, other: int(text) if re.fullmatch(r'\d+', text or '') else other
roads = []
for e in csv.DictReader(open(source / 'viabundus/edges.csv', encoding='utf-8-sig')):
    if e['type'] not in ('land', 'ferry') or not e['geometry'].startswith('LINESTRING'): continue
    g = shapely.from_wkt(e['geometry'])
    if g.intersects(region): roads.append((e['type'], int(e['zoomlevel']), year(e['fromyear'], 0), year(e['toyear'], 9999), g))
groups = defaultdict(list)
for kind, rank, first, last, g in roads: groups[1 if kind == 'ferry' else 0, rank, first, last].append(g)
def ways(tolerance, unit):
    rows = []
    for key, parts in sorted(groups.items()):
        s = linemerge(parts) if len(parts) > 1 else parts[0]
        rows += [[*key, *pack(l.simplify(tolerance).coords, unit)] for l in getattr(s, 'geoms', [s])]
    return rows

GERMAN = {'København': 'Kopenhagen', 'Aabenraa': 'Apenrade', 'Åbenrå': 'Apenrade', 'Haderslev': 'Hadersleben', 'Tønder': 'Tondern', 'Sønderborg': 'Sonderburg', 'Helsingør': 'Helsingör', 'Ribe': 'Ripen',
          'Viborg': 'Wiborg', 'Møgeltønder': 'Mögeltondern', 'Højer': 'Hoyer', 'Ærøskøbing': 'Ærösköping', 'Nordborg': 'Norburg'}
ENGLISH = {'København': 'Copenhagen', 'Helsingør': 'Elsinore', 'Flensborg': 'Flensburg', 'Husum': 'Husum'}
LARGE = {'København', 'Aarhus', 'Århus', 'Odense', 'Aalborg', 'Ålborg', 'Ribe', 'Viborg', 'Roskilde', 'Lund', 'Malmö', 'Flensburg', 'Schleswig', 'Helsingør', 'Kiel', 'Lübeck', 'Hamburg'}
MIDDLE = {'Randers', 'Horsens', 'Kolding', 'Vejle', 'Haderslev', 'Aabenraa', 'Sønderborg', 'Tønder', 'Svendborg', 'Nyborg', 'Næstved', 'Slagelse', 'Kalundborg', 'Køge', 'Nakskov', 'Nykøbing Falster', 'Vordingborg', 'Helsingborg',
          'Landskrona', 'Halmstad', 'Ystad', 'Kristianstad', 'Rendsburg', 'Husum', 'Rostock', 'Stralsund', 'Wismar', 'Rønne', 'Fredericia', 'Thisted', 'Skagen', 'Hjørring', 'Ringkøbing', 'Varberg', 'Trelleborg', 'Assens', 'Faaborg', 'Holbæk', 'Greifswald'}
towns, seen = [], set()
for n in csv.DictReader(open(source / 'viabundus/nodes.csv', encoding='utf-8-sig')):
    if n['Is_Town'] not in ('t', '1', 'true', 'True', 'TRUE', 'y'): continue
    x, y = float(n['longitude']), float(n['latitude'])
    if not region.contains(shapely.Point(x, y)): continue
    name = n['name'].strip().replace('Reuterstadt ', '').removesuffix(', Lutherstadt')
    if name in seen: continue
    seen.add(name)
    rank = 0 if name in LARGE else 1 if name in MIDDLE else 2
    row = [rank, year(n['Town_From'], 1200), year(n['Town_To'], 9999), round(x, 4), round(y, 4), ENGLISH.get(name, name)]
    towns.append(row + ([GERMAN[name]] if GERMAN.get(name, row[5]) != row[5] else []))
towns.sort(key=lambda t: (t[0], t[5]))

sites = []
for text in open(root / 'data/denmark-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d*))?', span).groups()
    sites.append([kind, int(rank), int(first), int(last or 9999), *map(float, at.split(',')), *names])

# Rivers and lakes.
print('water')
table = pq.read_table(source / 'ov-water.parquet', columns=['geometry', 'names', 'class'])
rivers, lakes = defaultdict(list), []
for data, names, kind in zip(*(table.column(c).to_pylist() for c in ('geometry', 'names', 'class'))):
    if kind == 'river':
        g = shapely.from_wkb(data)
        if 'Line' in g.geom_type and names and names.get('primary'): rivers[names['primary']].append(g)
    elif kind in ('lake', 'water'):
        g = shapely.from_wkb(data)
        if g.geom_type == 'Polygon' and g.area > .0001 and land.intersects(g.centroid) and units['0'].disjoint(g.centroid): lakes.append(g)
def streams(tolerance, unit, least):
    rows = []
    for parts in rivers.values():
        s = linemerge(parts) if len(parts) > 1 else parts[0]
        rows += [pack(l.simplify(tolerance).coords, unit) for l in getattr(s, 'geoms', [s]) if l.length > least]
    return rows
def ponds(tolerance, unit, least): return [pack(p.simplify(tolerance).exterior.coords, unit) for p in lakes if p.area > least]

# Monuments: rows of kind and first year with places as steps in 1/10000 degree, sorted into cells so that far ones are skipped.
print('monuments')
# Names, usual start, Wikidata classes, names of a single one and usual end, 0 if none
KINDS = [
    ('Barrows', 'Grabhügel', -2800, 'Q34023 Q15120977 Q1399576', 'Barrow', 'Grabhügel', 1000), ('Dolmens and passage graves', 'Dolmen und Ganggräber', -3500, 'Q101659 Q1426772 Q26221546 Q1652352', 'Dolmen or passage grave', 'Dolmen oder Ganggrab', -3000),
    ('Standing stones and ship settings', 'Bautasteine und Schiffssetzungen', -500, 'Q19820204 Q1433492 Q2341654', 'Standing stone or ship setting', 'Bautastein oder Schiffssetzung', 1050), ('Runestones', 'Runensteine', 700, 'Q24566025 Q815241', 'Runestone', 'Runenstein', 1100),
    ('Castle mounds and moats', 'Burghügel und Gräben', 1100, 'Q23413 Q17715832 Q88480', 'Castle mound or moat', 'Burghügel oder Burggraben', 0), ('Ancient strongholds', 'Alte Wallburgen', -200, 'Q744099', 'Ancient stronghold', 'Alte Wallburg', 0), ('Earthworks', 'Schanzen', 1600, 'Q91203', 'Earthwork', 'Schanze', 0),
    ('Church ruins and holy wells', 'Kirchenruinen und heilige Quellen', 1050, 'Q17485079 Q1371047', 'Church ruin or holy well', 'Kirchenruine oder heilige Quelle', 0), ('Monasteries', 'Klöster', 1050, 'Q44613 Q160742', 'Monastery', 'Kloster', 0), ('Manors and palaces', 'Herrenhöfe und Schlösser', 1550, 'Q879050 Q751876 Q16560', 'Manor or palace', 'Herrenhof oder Schloss', 0)]
kinds = {q: i for i, k in enumerate(KINDS) for q in k[3].split()}
best = {}
for r in json.load(open(source / 'monuments.json')) + json.load(open(source / 'monasteries.json')):
    kind = kinds.get((r.get('type') or r['t'])['value'].split('/')[-1])
    at = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', r['at']['value'], re.I)
    if kind is None or not at: continue
    x, y = map(float, at.groups())
    if not (7.9 < x < 15.6 and 54.4 < y < 58): continue
    key = r['i']['value']
    # The rarer kind wins where a place has several.
    if key not in best or kind > best[key][0]: best[key] = (kind, x, y, r.get('name', {}).get('value', ''))
grid, named = defaultdict(list), []
for kind, x, y, name in sorted(best.values()):
    grid[kind, int(x * 4), int(y * 4)].append((x, y))
    if kind > 2 and kind != 6 and name and not re.match(r'Q\d+$|[\d-]+$', name): named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], k[6]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)

rows = [[a, b, s, [index[u] for u in us.split()], en, de, x, y] for a, b, s, us, en, de, x, y in TERRITORY]
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text, encoding='utf-8')
    import gzip
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(units=list(index), statuses=STATUSES, periods=PERIODS, rows=rows, areas=coarse[0], borders=coarse[1], roads=ways(.002, 1000), towns=towns, sites=sites, posts=POSTS, rings=RINGS,
                 walls=[[first, *pack(p, 10000)] for first, p in WALLS], lakes=ponds(.002, 1000, .002)))
save('detail', dict(areas=fine[0], borders=fine[1], roads=ways(.0003, 10000), rivers=streams(.0005, 10000, .03), lakes=ponds(.0003, 10000, .0001)))
save('monuments', monuments)
