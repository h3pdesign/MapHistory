"""Build public/castles/around.json, the country around every castle, for the small map beside a castle in 3D (src/castleWhere.js).

  python3 scripts/castle_around.py SOURCES

SOURCES holds ne_10m_land, _minor_islands, _lakes, _rivers_lake_centerlines, _admin_0_countries, _admin_0_boundary_lines_land and
_populated_places as .geojson, from https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain). Needs shapely.
Run it again when src/castles.test.js finds a castle beyond the edge of this map.

Lines and rings are [first x, first y, step x, step y, ...] in units of 1/200 degree. Written are
land and lakes: rings; rivers: [rank, line]; borders: [1 if disputed, line]; countries: [English, German, places for the name];
towns: [rank, longitude, latitude, English, German if it differs]; reach: boxes in which the map is whole, [west, south, east, north].
"""
import json, math, re, sys
from pathlib import Path
import shapely
from shapely.geometry import Point, box, shape

root, UNIT = Path(__file__).resolve().parent.parent, 200
# Half of the map in degrees of latitude, and what it shows around a castle: 330 x 210 pixels at 55 to the degree, with some room.
HIGH, WIDE = 2.1, 3.3
# Territories whose state is disputed carry no name of a country: on the small map it would take a side.
SILENT = {'Turkish Republic of Northern Cyprus', 'United Nations Buffer Zone in Cyprus', 'Western Sahara', 'Dhekelia Cantonment', 'Akrotiri Sovereign Base Area', 'Vatican City'}
CRIMEA = box(32.4, 44.3, 36.7, 46.2)
SHORT = {'Republik Moldau': 'Moldau', 'Republik Zypern': 'Zypern', 'Czech Republic': 'Czechia'}

def read(name): return [(f['properties'], shapely.make_valid(shape(f['geometry']))) for f in json.load(open(Path(sys.argv[1])/f'ne_10m_{name}.geojson'))['features'] if f['geometry']]
def parts(area, kind): return [p for g in shapely.get_parts(area) for p in (shapely.get_parts(g) if g.geom_type.startswith('Multi') or g.geom_type == 'GeometryCollection' else [g]) if p.geom_type == kind]
def steps(line):
    points = []
    for x, y in line.coords:
        p = (round(x*UNIT), round(y*UNIT))
        if not points or p != points[-1]: points.append(p)
    return [v for i, (x, y) in enumerate(points) for v in ((x, y) if not i else (x-points[i-1][0], y-points[i-1][1]))]
def rings(area, least):
    return [steps(r) for p in parts(area.simplify(.009), 'Polygon') for i, r in enumerate([p.exterior, *p.interiors]) if shapely.Polygon(r).area > least]
def lines(line): return [s for l in parts(shapely.line_merge(line) if line.geom_type == 'MultiLineString' else line, 'LineString') if len(s := steps(l.simplify(.009))) > 2]

spots = [(c[2], c[3]) for c in json.loads((root/'public/castles/map.json').read_text())]
# Places that are no castles, such as the cities of the Maya, have no line there but name their spot in their file.
spots += [tuple(float(v) for v in m.groups()) for f in sorted((root/'src/castles').glob('*.js')) if (m := re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', f.read_text()))]
boxes = {(math.floor(x-WIDE/math.cos(math.radians(y))), math.floor(y-HIGH), math.ceil(x+WIDE/math.cos(math.radians(y))), math.ceil(y+HIGH)) for x, y in spots}
reach = [b for b in sorted(boxes) if not any(o != b and o[0] <= b[0] and o[1] <= b[1] and o[2] >= b[2] and o[3] >= b[3] for o in boxes)]
near = shapely.union_all([box(*b) for b in reach])
cut = lambda rows: [(p, g.intersection(near)) for p, g in rows if g.intersects(near)]

land = shapely.union_all([g for _, g in cut(read('land')+read('minor_islands'))])
countries, STATES = [], cut(read('admin_0_countries'))
for p, area in STATES:
    if p['NAME_EN'] in SILENT: continue
    # The name stands where there is room around it: a grid of places away from the border, or the middle of a small country.
    inner = area.difference(CRIMEA).buffer(-.25)
    west, south, east, north = area.bounds
    grid = [(x/2, y/2) for x in range(math.ceil(west*2), math.floor(east*2)+1) for y in range(math.ceil(south*2), math.floor(north*2)+1) if inner.contains(Point(x/2, y/2))]
    if not grid:
        middle = max(parts(area, 'Polygon'), key=lambda q: q.area).representative_point()
        # Beside a small island the name also finds room in the sea, south or north of it.
        alone = area.area < 1.2 and all(o is area or o.distance(area) > .02 for _, o in STATES)
        grid = [(round(middle.x, 2), round(middle.y, 2)), *([(round(middle.x, 2), round(y, 2)) for y in (south-.22, north+.22)] if alone else [])]
    en, de = p['NAME_EN'], p['NAME_DE']
    countries.append([SHORT.get(en, en), SHORT.get(de, de), [v for q in grid for v in q]])
towns = []
for p, g in read('populated_places'):
    if near.contains(g):
        en, de = p['NAME_EN'] or p['NAME'], p['NAME_DE'] or p['NAME']
        towns.append([p['SCALERANK'], round(g.x, 3), round(g.y, 3), en, *([de] if de != en else [])])
data = {
    'reach': reach, 'land': rings(land, .0004), 'lakes': [r for _, g in cut(read('lakes')) for r in rings(g, .002)],
    'rivers': [[int(p['scalerank']), l] for p, g in cut(read('rivers_lake_centerlines')) if p['featurecla'] != 'Lake Centerline' for l in lines(g)],
    'borders': [[int('International' not in p['FEATURECLA']), l] for p, g in cut(read('admin_0_boundary_lines_land')) if p['FEATURECLA'] != 'Overlay limit' for l in lines(g)],
    'countries': countries, 'towns': sorted(towns, key=lambda t: t[0])}
text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
(root/'public/castles/around.json').write_text(text+'\n')
print(f'{len(text.encode())//1024} KB', {k: len(v) for k, v in data.items()})
