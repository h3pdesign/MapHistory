"""Build the map of the history of Australia: python3 scripts/australia.py FOLDER

FOLDER holds these files, all free to use:
  ne_10m_admin_1_states_provinces.json, ne_10m_admin_0_countries.json, ne_10m_lakes.json,
  ne_10m_rivers_lake_centerlines.json   from https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)
  heritage.json   places on the heritage registers of the Commonwealth, states and territories from Wikidata (CC0): i, at, en, t, see KINDS
  sea/X-Y.png     height and sea depth, Terrain Tiles in Terrarium encoding, zoom 5, see scripts/earth.py
Needs shapely 2.1, NumPy, OpenCV and Pillow.

The colonies are put together from the state lines of today and from meridians and parallels. Their dates and lines are those of the
Official Year Book of the Commonwealth, 1908. LIMITS says how far settlement had come in some years. These lines are drawn by hand
after the founding years of towns and are only a rough guide: beyond them the land was claimed but lived on and ruled by
Aboriginal and Torres Strait Islander peoples. Their names, as they are known since 1788, stand from the year 1000 where the peoples live, without borders.
The coasts of the Ice Age follow the sea floor of today at the sea levels in LEVELS.
Writes map.json, detail.json and monuments.json to public/australia, which src/kingdomMap.js draws.
"""
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np
import shapely
from PIL import Image
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
from realms import pack, parts
from shore import offshore

source = Path(sys.argv[1])
out = root / 'public/australia'
out.mkdir(exist_ok=True)

def features(name): return json.load(open(source / f'{name}.json'))['features']
def solid(g): return unary_union(parts(g, 'Polygon') + parts(g, 'MultiPolygon'))
modern = defaultdict(list)
for f in features('ne_10m_admin_1_states_provinces'):
    p = f['properties']
    if p['adm0_a3'] in ('AUS', 'PNG') and p['name'] not in ('Lord Howe Island', 'Macquarie Island'): modern[p['iso_3166_2'][3:]].append(shape(f['geometry']).buffer(0))
M = {k: solid(unary_union(v)) for k, v in modern.items()}
def of(names): return unary_union([M[n] for n in names.split()])
countries = {f['properties']['ADM0_A3']: solid(shape(f['geometry']).buffer(0)) for f in features('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] in ('IDN', 'PNG', 'AUS', 'NZL')}
def north(y): return box(100, y, 180, 0)
def west(x): return box(100, -50, x, 0)

JERVIS = M.pop('X02~')
MAINLAND = of('NSW VIC QLD SA WA NT ACT') | JERVIS
WHOLE_LAND = MAINLAND | M['TAS']
PAPUA = of('CPM GPK MBA NCD NPP SHM WPD')
NEW_GUINEA = of('CPK EBR EHG EPW ESW MPL MPM MRL NIK NSB SAN WBK WHM')

# How far the settlers had come at the end of a year: a line for each stage, each within the next.
LIMITS = [
    (1788, [[(151.35, -33.6), (150.95, -33.65), (150.95, -34.05), (151.35, -34.1)]]),
    (1794, [[(151.45, -33.45), (150.75, -33.5), (150.65, -34.2), (151.3, -34.15)]]),
    (1804, [[(151.45, -33.45), (150.75, -33.5), (150.65, -34.2), (151.3, -34.15)], [(151.9, -32.8), (151.6, -32.75), (151.6, -33.1), (151.9, -33.1)],
            [(147.7, -42.6), (147.0, -42.65), (147.0, -43.1), (147.7, -43.1)], [(147.4, -41.0), (146.7, -41.1), (146.9, -41.7), (147.4, -41.6)]]),
    (1821, [[(152.3, -32.5), (151.0, -32.3), (150.6, -33.1), (149.4, -33.1), (149.3, -33.8), (150.2, -34.2), (149.5, -34.9), (150.2, -35.1), (151.4, -34.5)],
            [(148.1, -41.2), (147.4, -40.9), (146.6, -41.2), (146.7, -42.2), (146.7, -43.1), (148.1, -43.2)]]),
    (1829, [[(153, -31.5), (151.4, -31.5), (150.0, -31.9), (148.8, -32.4), (148.5, -33.6), (148.7, -34.8), (149.2, -35.6), (150.0, -36.1), (150.7, -36.0), (152, -34)],
            [(148.5, -40.7), (147.4, -40.8), (145.3, -40.6), (146.3, -41.6), (146.5, -42.4), (146.7, -43.3), (148.6, -43.4)],
            [(116.1, -31.7), (115.5, -31.7), (115.5, -32.3), (116.1, -32.3)], [(118.05, -34.85), (117.7, -34.85), (117.7, -35.15), (118.05, -35.15)], [(153.3, -27.2), (152.6, -27.3), (152.7, -27.8), (153.3, -27.8)]]),
    (1840, [[(153.9, -28.0), (152.4, -27.0), (151.2, -27.2), (150.6, -28.8), (149.4, -29.6), (148.3, -31.0), (147.6, -32.6), (146.6, -34.2), (145.0, -35.3), (144.2, -36.3), (142.4, -36.8), (141.6, -37.4), (141.1, -38.5), (145, -39.2), (146.2, -37.9), (147.5, -36.4), (149.2, -37.3), (151, -37), (154, -30)],
            [(139.2, -33.6), (138.0, -33.6), (137.9, -35.8), (138.9, -35.8), (139.4, -34.6)],
            [(148.8, -40.5), (144.4, -40.5), (145.7, -41.6), (146.4, -42.5), (146.7, -43.8), (148.8, -43.8)],
            [(117.3, -31.2), (115.5, -31.2), (115.4, -33.8), (116.0, -33.8), (117.3, -32.8)], [(118.3, -34.6), (117.4, -34.6), (117.4, -35.2), (118.3, -35.2)]]),
    (1850, [[(154, -24.8), (151.4, -24.8), (149.0, -26.2), (148.2, -28.4), (146.4, -30.0), (145.2, -31.8), (143.4, -33.4), (141.0, -33.9), (139.0, -31.8), (137.6, -31.8), (137.3, -33.4), (135.2, -33.4), (135.2, -35.2), (139, -36.5), (140, -39.5), (150, -39.5), (154, -30)],
            [(149, -40.3), (144.2, -40.3), (145.2, -41.8), (146.2, -42.6), (146.5, -44), (149, -44)],
            [(118.0, -30.6), (115.9, -29.6), (114.0, -28.0), (114.0, -35.5), (118.6, -35.5), (118.4, -34.2)]]),
    (1865, [[(154, -19), (146.5, -18.3), (144.0, -20.4), (143.4, -23.0), (144.8, -26.0), (143.0, -29.0), (141.0, -30.4), (139.6, -29.2), (137.2, -29.6), (135.4, -31.2), (133.4, -32.0), (133.4, -36), (139, -40), (150, -40), (154, -30)],
            [(149, -40.0), (144, -40.0), (145.0, -42.2), (146.2, -43.0), (146.5, -44), (149, -44)],
            [(118.6, -30.2), (116.0, -28.6), (113.6, -27.6), (113.6, -35.5), (119.8, -35.5), (119.6, -33.6)], [(118.6, -20.0), (116.2, -20.4), (116.4, -21.6), (118.6, -21.2)]]),
    (1885, [[(154, -10), (145.6, -14.2), (143.4, -15.2), (141.4, -16.2), (138.6, -17.4), (136.0, -17.0), (134.4, -14.6), (133.4, -11.8), (130.0, -11.8), (130.0, -14.6), (131.6, -15.8), (132.6, -19.0), (133.0, -24.0), (133.0, -27.8), (131.6, -30.8), (131.6, -36), (139, -40), (150, -40), (154, -30)],
            [(153, -39.2), (140, -39.2), (140, -47), (153, -47)],
            [(119.6, -29.0), (117.6, -27.0), (117.6, -24.4), (119.6, -22.6), (121.6, -20.8), (122.6, -18.6), (125.0, -18.6), (128.0, -18.4), (128.9, -16.4), (127.8, -14.8), (125.6, -16.4), (123.0, -16.6), (121.0, -18.4), (113, -20), (112, -36), (121.6, -36), (121.0, -33.0)]])]
def rounded(points):
    """Corners cut four times, so that the rough guide does not look like a surveyed border."""
    for _ in range(4): points = [(a[0] * k + b[0] * (1 - k), a[1] * k + b[1] * (1 - k)) for a, b in zip(points, points[1:] + points[:1]) for k in (.75, .25)]
    return Polygon(points).buffer(0)
stages = [(y, solid(unary_union([rounded(p) for p in shapes])) & WHOLE_LAND) for y, shapes in LIMITS]
for i in range(1, len(stages)): stages[i] = (stages[i][0], solid(stages[i][1] | stages[i - 1][1]))

AREAS = []
def add(first, last, status, area, en='', de='', at=None):
    """From, to, status, area, name in English and German, place of the name."""
    area = solid(area)
    if area.is_empty: return
    if en and not at:
        big = max(parts(area, 'Polygon'), key=lambda p: p.area)
        at = big.centroid if big.contains(big.centroid) else big.representative_point()
        at = (round(at.x, 2), round(at.y, 2))
    AREAS.append((first, last, status, area, en, de or en, *(at or (0, 0))))
def colony(first, last, area, en, de='', at=None):
    """A colony: the settled part and the rest that it only claimed, by the stages of LIMITS."""
    if at is None: at = area.representative_point(); at = (round(at.x, 2), round(at.y, 2))
    for i, (year, settled) in enumerate(stages):
        a, b = max(first, year), min(last, stages[i + 1][0] - 1 if i + 1 < len(stages) else 9999)
        if a > b: continue
        # The name stands once. A space keeps the borders between two parts of the same colour.
        mostly = (area & settled).area > area.area / 2
        add(a, b, 'c', area & settled, *((en, de, at) if mostly else (' ', ' ', at)))
        add(a, b, 'q', area - settled, *((' ', ' ', at) if mostly else (en, de, at)))

# Before the claims: one land of many peoples. British New South Wales first ended at 135 degrees, from 1825 at 129.
add(-63000, -8001, 'o', WHOLE_LAND, 'Sahul', '', (134, -24)); add(-8000, 999, 'o', WHOLE_LAND, 'Lands of hundreds of peoples', 'Länder Hunderter Völker', (134, -24)); add(1000, 1787, 'o', WHOLE_LAND)
add(1788, 1824, 'o', MAINLAND & west(135), 'New Holland', 'Neuholland', (124.5, -30.6)); add(1825, 1828, 'o', M['WA'], 'New Holland', 'Neuholland', (124.5, -30.6))
east = MAINLAND - west(135)
colony(1788, 1824, east | M['TAS'], 'New South Wales (British claim)', 'New South Wales (britischer Anspruch)', (144.8, -26.0))
eastern = MAINLAND - M['WA']
colony(1825, 1835, eastern, 'New South Wales', '', (144.8, -26.0))
colony(1825, 1855, M['TAS'], 'Van Diemen’s Land', 'Van-Diemens-Land'); colony(1856, 1900, M['TAS'], 'Tasmania', 'Tasmanien')
colony(1829, 1900, M['WA'], 'Western Australia', 'Westaustralien', (121.5, -27.6))
south = M['SA'] - west(132)
colony(1836, 1860, south, 'South Australia', 'Südaustralien', (135.4, -30.4)); colony(1861, 1900, M['SA'], 'South Australia', 'Südaustralien', (135.4, -30.4))
colony(1836, 1850, eastern - south, 'New South Wales', '', (144.8, -26.0)); colony(1851, 1858, eastern - south - M['VIC'], 'New South Wales', '', (144.8, -26.0))
colony(1851, 1900, M['VIC'], 'Victoria')
nsw = of('NSW ACT') | JERVIS
strip = M['SA'] & west(132)
gulf = M['QLD'] & north(-26) & west(141)
colony(1859, 1900, nsw, 'New South Wales', '', (146.2, -32.2))
colony(1859, 1861, M['QLD'] - gulf, 'Queensland', '', (145.0, -23.4)); colony(1862, 1900, M['QLD'], 'Queensland', '', (145.0, -23.4))
colony(1859, 1860, M['NT'] | gulf | strip, 'Under New South Wales', 'Zu New South Wales', (134.0, -20.6)); colony(1861, 1861, M['NT'] | gulf, 'Under New South Wales', 'Zu New South Wales', (134.0, -20.6)); colony(1862, 1862, M['NT'], 'Under New South Wales', 'Zu New South Wales', (134.0, -20.6))
colony(1863, 1900, M['NT'], 'Northern Territory (South Australia)', 'Nordterritorium (zu Südaustralien)', (133.6, -20.6))

# States and territories.
add(1901, 9999, 's', M['WA'], 'Western Australia', 'Westaustralien', (121.5, -27.6)); add(1901, 9999, 's', M['SA'], 'South Australia', 'Südaustralien', (135.4, -30.4)); add(1901, 9999, 's', M['QLD'], 'Queensland', '', (145.0, -23.4))
add(1901, 9999, 's', M['VIC'], 'Victoria'); add(1901, 9999, 's', M['TAS'], 'Tasmania', 'Tasmanien')
add(1901, 1910, 's', nsw, 'New South Wales', '', (146.2, -32.2)); add(1911, 1914, 's', M['NSW'] | JERVIS, 'New South Wales', '', (146.2, -32.2)); add(1915, 9999, 's', M['NSW'], 'New South Wales', '', (146.2, -32.2))
add(1911, 1914, 't', M['ACT'], 'Federal Capital Territory', 'Bundeshauptstadt-Territorium'); add(1915, 1937, 't', M['ACT'] | JERVIS, 'Federal Capital Territory', 'Bundeshauptstadt-Territorium'); add(1938, 9999, 't', M['ACT'] | JERVIS, 'Australian Capital Territory', 'Australisches Hauptstadtterritorium')
add(1901, 1910, 't', M['NT'], 'Northern Territory (South Australia)', 'Nordterritorium (zu Südaustralien)', (133.6, -20.6)); add(1911, 1926, 't', M['NT'], 'Northern Territory', 'Nordterritorium', (133.6, -20.6)); add(1931, 9999, 't', M['NT'], 'Northern Territory', 'Nordterritorium', (133.6, -20.6))
add(1927, 1930, 't', M['NT'] & north(-20), 'North Australia', 'Nordaustralien', (133.6, -16.6)); add(1927, 1930, 't', M['NT'] - north(-20), 'Central Australia', 'Zentralaustralien', (133.6, -22.6))

# Beyond the continent.
add(1840, 1840, 'c', countries['NZL'], 'New Zealand (New South Wales)', 'Neuseeland (New South Wales)', (174.5, -40.2))
add(1884, 1905, 'c', PAPUA, 'British New Guinea', 'Britisch-Neuguinea', (145.0, -7.4)); add(1906, 1974, 'a', PAPUA, 'Papua', '', (145.0, -7.4))
add(1884, 1913, 'G', NEW_GUINEA, 'German New Guinea', 'Deutsch-Neuguinea', (144.6, -4.9)); add(1914, 1974, 'a', NEW_GUINEA, 'New Guinea', 'Neuguinea', (144.6, -4.9))

STATUSES = dict(
    o=('#c9a469', 'Lands of Aboriginal and Torres Strait Islander peoples', 'Länder der Aborigines und der Torres-Strait-Insulaner'),
    q=('#dcc3a0', 'Claimed by Britain, still lived on and ruled by the First Peoples', 'Von Großbritannien beansprucht, noch von den ersten Völkern bewohnt und beherrscht'),
    c=('#c9705c', 'British colonies, settled land (approximate)', 'Britische Kolonien, besiedeltes Land (ungefähr)'), s=('#7f9fc6', 'States', 'Bundesstaaten'), t=('#b5c08a', 'Territories', 'Territorien'),
    a=('#9ab7a8', 'Administered by Australia', 'Von Australien verwaltet'), G=('#8d9fcf', 'Germany', 'Deutschland'))
# Some of more than 250 languages and peoples: name, last year on the map, place.
PEOPLES = [
    ('Gadigal', '', 1787, 151.2, -33.9), ('Wiradjuri', '', 1839, 147.6, -33.6), ('Gamilaraay', '', 1839, 149.2, -30.0), ('Yolngu', '', 9999, 135.6, -12.9), ('Arrernte', '', 9999, 134.4, -23.9), ('Pitjantjatjara', '', 9999, 130.6, -26.4),
    ('Noongar', '', 1849, 117.4, -32.9), ('Palawa', '', 1828, 146.6, -42.0), ('Kulin', '', 1839, 144.9, -37.1), ('Gunditjmara', '', 1839, 142.0, -37.9), ('Larrakia', '', 1884, 131.2, -12.9), ('Tiwi', '', 9999, 130.8, -11.5), ('Meriam', '', 9999, 144.05, -9.9),
    ('Warlpiri', '', 9999, 130.9, -20.9), ('Martu', '', 9999, 123.5, -22.4), ('Bunuba', '', 1884, 125.4, -17.6), ('Yamatji', '', 1884, 115.8, -26.0), ('Kaurna', '', 1839, 138.5, -34.5), ('Barkindji', '', 1864, 142.4, -32.0), ('Ngarrindjeri', '', 1849, 139.4, -35.7),
    ('Kalkadoon', '', 1884, 139.8, -20.6), ('Wik', '', 9999, 141.9, -13.6), ('Yuin', '', 1839, 149.9, -36.4), ('Bundjalung', '', 1839, 152.9, -28.7), ('Dharug', '', 1793, 150.7, -33.6), ('Gurindji', '', 9999, 130.6, -17.6), ('Adnyamathanha', '', 1849, 139.0, -30.6), ('Mirning', '', 9999, 127.6, -31.6), ('Dieri', '', 1884, 138.6, -28.4), ('Guugu Yimithirr', '', 1884, 144.9, -15.2)]
WHOLE = (134, -27, 4.4)
PERIODS = [
    (-63000, -10000, 'Ice Age', 'Eiszeit', 134, -22, 3.7), (-9999, 1605, 'Many peoples', 'Viele Völker', *WHOLE), (1606, 1787, 'Ships from afar', 'Schiffe aus der Ferne', 134, -20, 3.8), (1788, 1812, 'Convict colony', 'Sträflingskolonie', 149.5, -36.5, 10),
    (1813, 1850, 'Sheep and frontier wars', 'Schafe und Kämpfe um das Land', 140, -31, 5.6), (1851, 1868, 'Gold and new colonies', 'Gold und neue Kolonien', *WHOLE), (1869, 1900, 'Road to federation', 'Weg zum Bundesstaat', *WHOLE),
    (1901, 1918, 'Commonwealth and First World War', 'Bundesstaat und Erster Weltkrieg', *WHOLE), (1919, 1938, 'Between the wars', 'Zwischen den Kriegen', *WHOLE), (1939, 1945, 'Second World War', 'Zweiter Weltkrieg', 136, -18, 3.8),
    (1946, 1971, 'Immigration and industry', 'Einwanderung und Industrie', *WHOLE), (1972, 2026, 'Today', 'Heute', *WHOLE)]

# Every part that the same owners held one after another is one unit.
print('units')
areas = [solid(shapely.set_precision(a[3], 1e-5)) for a in AREAS]
net = shapely.set_precision(unary_union([a.boundary for a in areas]), 1e-5)
whole = [p for p in polygonize(unary_union(net)) if p.area > 1e-8]
near = shapely.STRtree([p.representative_point() for p in whole])
held = [set() for _ in whole]
for i, a in enumerate(areas):
    shapely.prepare(a)
    for k in near.query(a, predicate='contains'): held[k].add(i)
key = defaultdict(list)
for p, h in zip(whole, held):
    if h: key[frozenset(h)].append(p)
groups = {k: unary_union(v) for k, v in key.items()}
# Slivers where two lines almost meet go to the neighbour with the longest common line. Islands stay.
for k in [k for k, v in groups.items() if v.area < .02 and not v.buffer(-.012).area]:
    piece = groups[k]
    best = max((g for g in groups if g != k), key=lambda g: groups[g].boundary.intersection(piece.boundary).length)
    if groups[best].boundary.intersection(piece.boundary).length: groups[best] = unary_union([groups[best], groups.pop(k)])
units = list(groups)
land = [groups[u] for u in units]
index = {u: i for i, u in enumerate(units)}
print(len(units), 'units')
for a, u in enumerate(units):
    for i in u:
        for j in u:
            if i < j and AREAS[i][0] <= AREAS[j][1] and AREAS[j][0] <= AREAS[i][1]: print('two owners', AREAS[i][:3], AREAS[i][4], '/', AREAS[j][:3], AREAS[j][4], round(land[a].area, 3), land[a].representative_point().wkt)

def layer(tolerance, unit, least, land, others):
    """Areas and the borders between them from the same simplified lines, so that neighbours fit."""
    arcs = parts(linemerge(unary_union([g.boundary for g in land])), 'LineString')
    drawn = [a.simplify(tolerance, preserve_topology=False) for a in arcs]
    cells = [p for p in polygonize(unary_union([a for a in drawn if a.length])) if p.area > least]
    find = shapely.STRtree(land)
    shapes, owner = [[] for _ in units], defaultdict(set)
    hit = dict(zip(*find.query([p.representative_point() for p in cells], predicate='within')))
    for i, p in enumerate(cells):
        if i not in hit: continue
        for ring in (p.exterior, *p.interiors):
            shapes[hit[i]].append(pack(ring.coords, unit))
            c = list(ring.coords)
            for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(int(hit[i]))
    # A stretch between two units is a border. One with a single unit is a shore, or the edge towards Indonesia.
    shared = defaultdict(list)
    for stretch, keys in owner.items():
        if len(keys) == 2: shared[tuple(sorted(keys))].append(stretch)
        elif len(keys) == 1 and shapely.dwithin(others, LineString(stretch).centroid, .02): shared[(-1, *keys)].append(stretch)
    borders = []
    for (a, b), stretches in sorted(shared.items()):
        s = linemerge(stretches)
        borders += [[a, b, *pack(l.coords, unit)] for l in getattr(s, 'geoms', [s])]
    return shapes, borders
others = countries['IDN']
shapely.prepare(others)
coarse = layer(.012, 1000, .0008, land, others)
# In close views the coast of src/shore.js cuts the areas, which reach out to sea.
print('offshore')
*grown, indonesia = shapely.set_precision(offshore([*land, others]), 1e-5)
grown, indonesia = [solid(g) for g in grown], solid(indonesia)
shapely.prepare(indonesia)
fine = layer(.0015, 10000, .00004, grown, indonesia)

print('places')
towns, sites = [], []
for text in open(root / 'data/australia-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d+))?', span).groups()
    place = [int(first), int(last or 9999), *map(float, at.split(',')), *names]
    if kind == 't': towns.append([int(rank), *place])
    else: sites.append([kind, int(rank), *place])
towns.sort(key=lambda t: (t[0], t[5]))

streams = defaultdict(list)
for f in features('ne_10m_rivers_lake_centerlines'):
    if f['geometry'] and f['properties'].get('name'): streams[f['properties']['name']] += parts(shape(f['geometry']), 'LineString')
inside = WHOLE_LAND.buffer(.05)
shapely.prepare(inside)
def rivers(tolerance, unit, least):
    found = []
    for lines in streams.values():
        lines = [l for l in lines if inside.intersects(l)]
        if not lines: continue
        s = linemerge(lines) if len(lines) > 1 else lines[0]
        found += [pack(l.simplify(tolerance).coords, unit) for l in parts(s, 'LineString') if l.length > least]
    return found

print('coasts')
# First and last year with the sea level in metres, rounded. The sea was lowest about 21,000 years ago.
LEVELS = [(-63000, -28001, -75), (-28000, -17001, -120), (-17000, -13001, -105), (-13000, -11001, -75), (-11000, -10001, -58), (-10000, -8001, -42), (-8000, -7001, -22), (-7000, -6001, -10)]
tiles = [tuple(map(int, p.stem.split('-'))) for p in (source / 'sea').glob('*.png')]
x0, y0 = min(t[0] for t in tiles), min(t[1] for t in tiles)
height = np.zeros(((max(t[1] for t in tiles) - y0 + 1) * 256, (max(t[0] for t in tiles) - x0 + 1) * 256), np.float32)
for x, y in tiles:
    r, g, b = np.moveaxis(np.asarray(Image.open(source / f'sea/{x}-{y}.png').convert('RGB'), np.float32), 2, 0)
    height[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = r * 256 + g + b / 256 - 32768
height = cv2.GaussianBlur(height, (0, 0), 1.2)
def place(p):
    n = 2 ** 5 * 256
    x, y = (p[:, 0] + .5 + x0 * 256) / n, (p[:, 1] + .5 + y0 * 256) / n
    return np.stack([x * 360 - 180, np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * y))))], 1)
old = []
near_land = WHOLE_LAND | countries['PNG']
now = solid(unary_union([WHOLE_LAND, countries['PNG'], countries['IDN']]).buffer(-.01))
# The way to Tasmania was cut about 12,000 years ago. These data of the sea floor are too coarse for the last strip of land there.
BASS = LineString([(146.7, -39.75), (147.3, -39.5), (147.7, -39.2), (148.5, -38.9)]).buffer(.24) | LineString([(146.9, -40.45), (147.7, -40.55), (148.25, -40.68), (149.2, -40.6)]).buffer(.13)
for first, last, level in LEVELS:
    # Twice as fine a grid, so that the steps of the pixels vanish.
    wide = cv2.resize(height, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    found, _ = cv2.findContours((wide > level).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    lands = [Polygon(place(c[:, 0, :] / 2 - .25)).buffer(0) for c in found if len(c) > 60]
    # Only the land joined to Australia and New Guinea, not the islands of Asia.
    shelf = unary_union([g for g in lands if g.area > .02 and shapely.dwithin(g, near_land, .1) and g.centroid.x > 111]) - now
    old.append((first, last, solid((shelf - BASS).buffer(-.06).buffer(.12).buffer(-.06) if first >= -10000 else shelf.buffer(.02).buffer(-.02))))
def coasts(tolerance, unit, least):
    return [[a, b, 1, [pack(r.coords, unit) for p in parts(g.simplify(tolerance), 'Polygon') if p.area > least for r in (p.exterior, *p.interiors)]] for a, b, g in old]

print('heritage')
# Names, usual start, words in the class or name, names of a single one, usual end or 0. Later kinds win where a place has several.
KINDS = [
    ('Other heritage places', 'Andere Denkmäler', 1830, '', 'Heritage place', 'Denkmal', 0),
    ('Houses and homesteads', 'Häuser und Gehöfte', 1793, 'house|homestead|cottage|villa|mansion|residence|terrace|farm|station homestead|woolshed|flats', 'House or homestead', 'Haus oder Gehöft', 0),
    ('Hotels, shops and offices', 'Hotels, Läden und Büros', 1820, 'hotel|pub|inn|shop|store|bank|arcade|office|warehouse|chambers|commercial|retail|exchange', 'Hotel, shop or office', 'Hotel, Laden oder Büro', 0),
    ('Schools, theatres and public buildings', 'Schulen, Theater und öffentliche Gebäude', 1810, 'school|university|college|theat|library|museum|court|town hall|city hall|rathaus|hospital|cinema|post office|police|fire station|custom|parliament|institute|school of arts|memorial|hall', 'Public building', 'Öffentliches Gebäude', 0),
    ('Churches and cemeteries', 'Kirchen und Friedhöfe', 1798, 'church|cathedral|chapel|synagogue|temple|mosque|convent|cemetery|grave|presbytery|rectory|manse|burial', 'Church or cemetery', 'Kirche oder Friedhof', 0),
    ('Railways, bridges and industry', 'Eisenbahnen, Brücken und Industrie', 1854, 'railway|bridge|mine|mill|factory|dam|weir|reservoir|power|smelter|brewery|kiln|works|tunnel|wharf|jetty|viaduct|tram|gold|battery|foundry|pumping|aqueduct', 'Railway, bridge or industry', 'Eisenbahn, Brücke oder Industrie', 0),
    ('Forts, gaols and convict sites', 'Forts, Gefängnisse und Orte der Sträflinge', 1788, 'fort|gaol|prison|convict|barrack|military|drill|bunker|penal|magazine|airfield|lock-up|probation', 'Fort, gaol or convict site', 'Fort, Gefängnis oder Ort der Sträflinge', 0),
    ('Ships and lighthouses', 'Schiffe und Leuchttürme', 1818, 'ship|lighthouse|wreck|lightstation|light station|hmas|pilot', 'Ship or lighthouse', 'Schiff oder Leuchtturm', 0),
    ('Parks and nature', 'Parks und Natur', 1816, 'park|garden|reserve|tree|lake|island|protected area|wetland', 'Park or natural place', 'Park oder Naturdenkmal', 0),
    ('Places of the First Peoples', 'Orte der ersten Völker', -63000, 'aboriginal|indigenous|rock art|rock shelter|corroboree|midden|stone arrangement|fish trap|mission', 'Place of the First Peoples', 'Ort der ersten Völker', 0)]
best = {}
for r in json.load(open(source / 'heritage.json')):
    at = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', r['at']['value'], re.I)
    name = r['en']['value']
    if not at or re.match(r'Q\d+$', name) or not (112 < float(at[1]) < 154 and -44 < float(at[2]) < -9): continue
    for words in (r.get('t', {}).get('value', '').lower(), name.lower()):
        kind = max([i for i, k in enumerate(KINDS) if k[3] and re.search(r'\b(?:' + k[3] + ')', words)], default=0)
        if kind: break
    best[r['i']['value']] = (kind, *map(float, at.groups()), name)
grid, named = defaultdict(list), []
listed = [(s[4], s[5]) for s in sites]
for kind, x, y, name in sorted(best.values()):
    if any(abs(x - a) < .003 and abs(y - b) < .003 for a, b in listed): continue
    grid[kind, int(x // .5), int(y // .5)].append((x, y))
    named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], k[6]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)
print(len(named), 'heritage places', {KINDS[k][0]: sum(n[0] == k for n in named) for k in range(len(KINDS))})

# Names of peoples stand over the land that their unit belongs to, whose own row follows and gives the colour.
ours = [i for i in range(len(land)) if land[i].representative_point().within(WHOLE_LAND)]
def unit_at(x, y): return min(ours, key=lambda i: land[i].distance(shapely.Point(x, y)))
peoples = [[1000, last, 'o', [unit_at(x, y)], en, de or en, x, y] for en, de, last, x, y in PEOPLES]
rows = [[a, b, s, [index[u] for u in units if i in u], en, de, x, y] for i, (a, b, s, _, en, de, x, y) in enumerate(AREAS)]
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text, encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(shore=1, units=[f'k{i}' for i in range(len(units))], statuses=STATUSES, periods=PERIODS, rows=peoples + [r for r in rows if r[3]], areas=coarse[0], borders=coarse[1], towns=towns, sites=sites, posts=[], rings=[], walls=[], lakes=[], coasts=coasts(.03, 1000, .01),
                 coastlines=[[-63000, -6001, 'Green: land above the sea of the Ice Age, joined to Tasmania and New Guinea.', 'Grün: Land über dem Meer der Eiszeit, verbunden mit Tasmanien und Neuguinea.']],
                 hint=['Zoom in for rivers and more than ten thousand heritage places.', 'Näher heran: Flüsse und mehr als zehntausend Denkmäler.']))
save('detail', dict(shore=1, areas=fine[0], borders=fine[1], rivers=rivers(.002, 10000, .3), lakes=[], coasts=coasts(.012, 10000, .003)))
save('monuments', monuments)
