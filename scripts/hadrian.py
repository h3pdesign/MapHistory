"""Build Hadrian's Wall: python3 scripts/hadrian.py SOURCES

Reads data/hadrian.txt and writes public/hadrian/map.json (lines, forts, milecastles, turrets) and detail.json
(earthworks, stone remains and buildings, loaded close up). SOURCES holds
  WallGIS_*/           shapefiles CurtainWall_polyline, Ditch_polyline, Vallum_polyline, Fort_polygon, Milecastle_polygon
                       and Turret_polygon of WallGIS, unpacked (doi.org/10.5284/1100071, Newcastle University, CC BY 4.0)
  aerial.geojson       layer 0 of Historic England's service HE_AIM_data, PERIOD LIKE '%ROMAN%', box -3.24,54.88,-1.42,55.07
  monuments.geojson    scheduled monuments of Historic England around the Wall (both Open Government Licence)
  coast.geojson        the same for the fortlets and towers of the Cumbrian coast
Needs pyproj, pyshp and Shapely.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import shapefile
import shapely
from pyproj import Transformer
from shapely.geometry import Point, Polygon, shape
from shapely.ops import unary_union

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
degrees = Transformer.from_crs(27700, 4326, always_xy=True)
metres = Transformer.from_crs(4326, 27700, always_xy=True)
END = 410
# The first plan, the forts and the Vallum, the stone wall next to Birdoswald and in the west.
WALL, FORTS, NORTH, STONE = 122, 124, 130, 160


def move(geometry, to):
    return shapely.transform(geometry, lambda a: np.column_stack(to.transform(a[:, 0], a[:, 1])))


def layer(name):
    path = next(source.glob(f'WallGIS_{name}/**/*.shp'))
    for item in shapefile.Reader(str(path)).iterShapeRecords():
        yield shape(item.shape.__geo_interface__), item.record.as_dict()


def features(name):
    data = json.loads((source / name).read_text())
    return data if isinstance(data, list) else data['features']


def pack(points):
    """Steps in ten-millionths of a degree, about a centimetre, for views of single walls."""
    out, x, y = [], 0, 0
    for lon, lat in points:
        a, b = round(lon * 1e7), round(lat * 1e7)
        if out and (a, b) == (x, y):
            continue
        out += [a - x, b - y]
        x, y = a, b
    return out


def packed(geometry, simple=0):
    """Coordinates of lines, or of the rings of areas, in British metres."""
    out = []
    for part in getattr(geometry, 'geoms', [geometry]):
        if part.is_empty:
            continue
        if part.geom_type == 'Polygon':
            part = part.simplify(simple)
            rings = [part.exterior, *part.interiors] if part.geom_type == 'Polygon' and not part.is_empty else []
        else:
            rings = [part.simplify(simple)]
        out += [pack(move(ring, degrees).coords) for ring in rings]
    return out


def number(value):
    return round(float(value), 1) if value else 0


# The numbers in data/hadrian.txt marked with a letter were read from plots of the surveys: pixels and their scale.
plots = {
    'h': (-2.3321, 82, 177895, 55.0143, 31, 310870), 'c': (-2.1412, 850, 154773, 55.0271, 46, 269231),
    'b': (-2.6041, 80, 192941, 54.9905, 811, 336190), 'v': (-2.3615, 44, 235000, 54.9916, 153, 409000),
    'o': (-2.0309, 855, 177778, 54.9795, 34, 309565), 's': (-1.4326, 53, 210294, 55.0054, 48, 366842),
    'g': (-2.4664, 52, 177895, 54.9957, 825, 310000)}


def spots(text):
    plot, _, rest = text.rpartition(':')
    pairs = [tuple(map(float, p.split(','))) for p in rest.split()]
    if not plot:
        return pairs
    lon, x0, wide, lat, y0, high = plots[plot]
    return [(lon + (x - x0) / wide, lat - (y - y0) / high) for x, y in pairs]


forts, buildings, texts = [], [], {}
for line in (root / 'data/hadrian.txt').read_text().splitlines():
    if line.startswith('F '):
        key, *rest = line[2:].split('|')
        texts[key] = rest
    elif line.startswith('B '):
        buildings.append(line[2:].split('|'))

outlines = {}
for geometry, record in layer('Fort_polygon'):
    outlines.setdefault(record['ModernName'], []).append(geometry)
assert set(outlines) == set(texts), set(outlines) ^ set(texts)
# The second outline of Corbridge are the compounds of the legions, listed as a building.
outlines['Corbridge'] = [max(outlines['Corbridge'], key=lambda g: g.area)]
for key, (name, latin, first, about, size, *words, link) in texts.items():
    rings = sorted(outlines[key], key=lambda g: -g.area)
    # A town followed the fort of Corbridge, so only its outline ends.
    last = 160 if key == 'Corbridge' else END
    # The western extension of Halton Chesters came later.
    forts.append([name, latin, int(first), last, int(about == '~'), size, words, link,
                  [packed(g, .2)[0] for g in rings], [208 if i else int(first) for i in range(len(rings))]])
on_wall = [(unary_union(outlines[k]), int(texts[k][2])) for k in outlines
           if k not in ('Newcastle upon Tyne', 'Chesterholm', 'Carvoran', 'Castlesteads', 'Corbridge', 'South Shields', 'Carlisle')]


def cut(geometry, first, last, add):
    """Lines give way inside a fort from the year it was built."""
    outside = geometry
    for area, year in on_wall:
        if area.intersects(geometry):
            outside = outside.difference(area)
            if year > first:
                add(geometry.intersection(area), first, min(last, year))
    add(outside, first, last)


aerial = []
for f in features('aerial.geojson'):
    p = f['properties']
    if p['PERIOD'] == 'ROMAN' and p['LAYER'] in ('BANK', 'DITCH', 'STRUCTURE'):
        aerial.append((shapely.make_valid(move(shape(f['geometry']), metres)), p))

curtain, ditch, vallum, whole = [], [], [], []
for geometry, record in layer('CurtainWall_polyline'):
    mile, turf = record['WallMile'], record['Constructi'] == 'Turf'
    whole.append(geometry)

    def keep(kind):
        return lambda g, a, b: curtain.extend([kind, a, b, line] for line in packed(g, .3))
    if turf:
        cut(geometry, WALL, NORTH, keep(1))
    elif mile in (49, 50):
        cut(geometry, NORTH, END, keep(0))
    elif mile > 50:
        cut(geometry, WALL, STONE, keep(1))
        cut(geometry, STONE, END, keep(0))
    else:
        cut(geometry, WALL, END, keep(0))
trenches = shapely.union_all([g.buffer(15) for g, p in aerial if p['LAYER'] == 'DITCH' and 'WALL' in p['MONUMENT_TYPE']])
for geometry, record in layer('Ditch_polyline'):
    state = record['ConditionD']
    if re.search(r'^No |no ditch was dug', state):
        continue
    # On the crags only the gaps had a ditch.
    if 'Whin Sill' in state:
        geometry = geometry.intersection(trenches)
    cut(geometry, WALL, END, lambda g, a, b: ditch.extend([a, b, line] for line in packed(g, .3)))
for geometry, record in layer('Vallum_polyline'):
    cut(geometry, FORTS, END, lambda g, a, b: vallum.extend([a, b, line] for line in packed(g, .3)))


def small(geometry, record, name, known, size):
    middle = move(geometry.centroid, degrees)
    return [name, known, int(record['Confirmed/'] == 'Confirmed'), record.get('Current Co') or record.get('Condition') or '',
            number(record['Height Max']), size, max(WALL, record['Start Date'] or WALL), record['End Date'] or END,
            pack([middle.coords[0]]), packed(geometry, .1)[0]]


def size(record, first, second):
    for a, b, inside in ((record[first + ' Extern'], record[second + ' Extern'], 0), (record[first + ' Intern'], record[second + ' Intern'], 1)):
        if number(a) > 2 and number(b) > 2:
            return [number(a), number(b), inside]
    return []


names = {'Cowallhill': 'Codlawhill', 'Maften Piers': 'Matfen Piers'}
castles, turrets = [], []
for geometry, record in layer('Milecastle_polygon'):
    known = record['Known As'].strip()
    kind = 'TW' if known.endswith('TW') or record['Milecastle'] in (50, 79) and record['Axis Type'] == 'Turf Wall' else ''
    known = re.sub(r' [TS]W$', '', names.get(known, known))
    # One entry for Solway House carries the name of Wallsend by mistake.
    if record['Milecastle'] == 79:
        known = 'Solway House'
    castles.append(small(geometry, record, str(record['Milecastle']) + kind, '' if known.startswith('Milecastle') else known, size(record, 'N-S', 'E-W')))
for geometry, record in layer('Turret_polygon'):
    name = record['Turret'].replace('Turret ', '').strip()
    known = record['Known As'].strip()
    turrets.append(small(geometry, record, name, '' if known.startswith('Turret') or known == name else known, size(record, 'N-S', 'E-W')))
castles.sort(key=lambda c: int(re.match(r'\d+', c[0])[0]))
turrets.sort(key=lambda t: t[8][0], reverse=True)

coast = []
for f in features('coast.geojson'):
    title, listed = f['properties']['Name'], f['properties']['ListEntry']
    found = re.search(r'(milefortlet|tower) (\d+[ab]?)', title) or re.search(r'(milefortlet) \(Mf (\d+)', title)
    if found:
        place = re.sub(r'\s*[(,].*| (milefortlet|tower)\b.*', '', title)
        coast.append([int(found[1] == 'tower'), found[2], place, listed, pack([shape(f['geometry']).centroid.coords[0]])])

# Earthworks and stone remains near the Wall and its forts.
near = shapely.union_all([g.buffer(700) for g in whole] + [g.buffer(500) for k in outlines for g in outlines[k]])
kinds = {'BANK': 0, 'DITCH': 1, 'STRUCTURE': 2}
# Banks, ditches, stone and paved streets.
earth, camps, water = [[], [], [], []], [], []
listed = [(move(shape(f['geometry']), metres), f['properties']) for f in features('monuments.geojson')
          if re.search(r'(?i)roman (temporary )?camp', f['properties']['Name'])]
sites = {}


def beyond_irthing(geometry):
    return move(geometry.centroid, degrees).x < -2.593


for geometry, p in aerial:
    what = p['MONUMENT_TYPE']
    if what == 'TEMPORARY CAMP':
        sites.setdefault(p['HE_UID'], []).append(geometry)
    elif what.startswith('AQUEDUCT'):
        water += packed(geometry, .5)
    # The stone wall beyond the Irthing came later than its forts, and its line shows it anyway.
    elif what == 'WALL' and p['LAYER'] == 'STRUCTURE' and beyond_irthing(geometry):
        continue
    elif geometry.intersects(near) and not re.search('ENCLOSURE|HUT|FIELD|CORD', what):
        earth[3 if p['LAYER'] == 'STRUCTURE' and 'ROAD' in what else kinds[p['LAYER']]] += packed(geometry, .12 if p['LAYER'] == 'STRUCTURE' else .4)
for geometry in sites.values():
    whole_camp = unary_union(geometry)
    match = min(((m.distance(whole_camp.centroid), q) for m, q in listed), key=lambda d: d[0], default=None)
    name = re.split(r' Roman (?:temporary )?camp', match[1]['Name'])[0] if match and match[0] < 60 else ''
    if len(name) > 30 or re.search('(?i)wall|camp', name):
        name = ''
    camps.append([name, match[1]['ListEntry'] if name else 0, [r for g in geometry for r in packed(g, .4)]])

rooms = []
for fort, en, de, first, where, *words in buildings:
    points = spots(where)
    if len(points) > 1:
        points.append(points[0])
    rooms.append([list(texts).index(fort), en, de, int(first), pack(points), words])

folder = root / 'public/hadrian'
folder.mkdir(exist_ok=True)
for name, data in (('map', {'curtain': curtain, 'ditch': ditch, 'vallum': vallum, 'forts': forts, 'castles': castles, 'turrets': turrets, 'coast': coast}),
                   ('detail', {'earth': earth, 'camps': camps, 'water': water, 'rooms': rooms})):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (folder / f'{name}.json').write_text(text + '\n')
    print(name, len(text) // 1000, 'KB', {k: len(v) for k, v in data.items()})
