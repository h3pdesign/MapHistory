"""Read and date the houses of Weimar: python3 -I scripts/weimartown.py SOURCES

Writes SOURCES/weimar_houses.json for the line `houses` in data/plans/weimar-town.txt, which scripts/cityhouses.py turns into the houses
of src/weimar3d.js. Needs numpy, opencv, shapely and pyarrow. In SOURCES:
  weimar_alkis.geojson     every building of today with its use, storeys and address, in degrees, from the land register of Thuringia
                           (layer ave:GebaeudeBauwerk of https://www.geoproxy.geoportal-th.de/geoproxy/services/adv_alkis_wfs, © GDI-Th, CC BY 4.0)
  weimar_building.parquet  Overture Maps, only for the shape of a roof and for heights where the register has no storeys
  1840.jpg 1894.jpg 1925.jpg  three old plans from Wikimedia Commons, all out of copyright: "BECHSTEIN(1844) p468 Plan der
                           Grossherzoglichen Residenzstadt Weimar", "Weimar map 1894" and "StadtplanWeimar1925" (Grieben), each 3840 pixels wide

The plans are laid over today's town by buildings that stand on both, to about 10 metres. A house of today is as old as the first plan that
shows its ground built on; within the years between two plans its street decides, by chance. The houses that the plans show and that are gone
today are read from the colour of their blocks: in the whole town from the first plan, and in the valley of the Asbach, which was cleared for
the Gauforum from 1937 on, also from the second. After 1925 the year is a guess from the use, the size and the district.
sure: 0 stands today and on one of the plans, 1 stands today, the year is estimated, 2 gone, drawn on a plan
kind: 0 by year and size, 1 public building, 2 hall or shop, 3 shed, garage or garden house, 4 slab, 5 farm or village house, 6 church,
7 like 0, in a row with its neighbours, with the direction of the row as `along`: to the east and to the south
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely.geometry import Polygon

sources = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
WEST, SOUTH, EAST, NORTH = 11.300, 50.943, 11.372, 50.999
LON, LAT, METRES = 11.329, 50.98, 111195
WIDE = METRES * np.cos(np.radians(LAT))
# Buildings on each plan: pixels (of a smaller copy, see the scale), degrees.
PLANS = {
    '1840': (1, [(1755, 1145, 11.33239, 50.98066), (1950, 1365, 11.32917, 50.97935), (1720, 1400, 11.32924, 50.98123), (1468, 1605, 11.32745, 50.98342),
                 (1985, 1690, 11.3253, 50.97975), (1940, 1570, 11.32667, 50.97976), (1575, 1075, 11.33365, 50.982), (1585, 1230, 11.33148, 50.98195),
                 (2859, 1472, 11.32567, 50.97264), (1520, 1780, 11.32551, 50.98336), (1930, 1255, 11.33039, 50.97952)]),
    '1894': (3840 / 1033, [(367, 797, 11.33239, 50.98066), (648, 1197, 11.32635, 50.98618), (655, 1585, 11.32632, 50.99124), (657, 200, 11.32567, 50.97264),
                           (225, 115, 11.33549, 50.97123), (937, 672, 11.32024, 50.97883), (143, 474, 11.33675, 50.97601), (537, 570, 11.32866, 50.97751),
                           (505, 838, 11.32924, 50.98123), (503, 347, 11.32918, 50.97458), (512, 703, 11.32917, 50.97935)]),
    '1925': (3840 / 1508, [(893, 893, 11.33239, 50.98066), (558, 955, 11.32469, 50.97965), (737, 975, 11.32917, 50.97935), (655, 130, 11.32632, 50.99124),
                           (650, 490, 11.32635, 50.98618), (560, 1440, 11.32567, 50.97264), (215, 1470, 11.31811, 50.97165), (348, 993, 11.32024, 50.97883),
                           (738, 1305, 11.32918, 50.97458), (975, 1553, 11.33549, 50.97123), (957, 733, 11.33455, 50.9833), (862, 792, 11.33148, 50.98195),
                           (885, 1045, 11.33221, 50.9785)]),
}
# Ground on the plan of 1840 that holds houses, in its pixels, so that trees, water and hatched gardens are not taken for some; and how old they may be.
TOWN = [
    (1650, 1770, [(1490, 1130), (1660, 1140), (1720, 1220), (1840, 1190), (2000, 1175), (2010, 1210), (2045, 1210), (2030, 1110), (2090, 1110), (2130, 1090), (2190, 1160),
                  (2265, 1385), (2255, 1410), (2060, 1370), (2100, 1540), (2010, 1600), (1960, 1650), (1840, 1725), (1690, 1700), (1640, 1680), (1550, 1420), (1500, 1330)]),
    (1700, 1790, [(1220, 1360), (1350, 1335), (1490, 1335), (1555, 1420), (1590, 1560), (1625, 1690), (1625, 1745), (1300, 1755), (1240, 1570), (1210, 1400)]),
    (1700, 1800, [(1220, 1250), (1390, 1220), (1490, 1160), (1500, 1300), (1350, 1310), (1230, 1300)]),
    (1715, 1800, [(2060, 1370), (2265, 1400), (2275, 1430), (2230, 1750), (2160, 1755), (2060, 1700), (1990, 1640), (2060, 1560)]),
    (1720, 1815, [(2250, 1320), (2400, 1190), (2480, 1120), (2600, 1280), (2610, 1410), (2290, 1410)]),
    (1770, 1830, [(2285, 1405), (2540, 1395), (2550, 1540), (2470, 1580), (2290, 1500)]),
    (1780, 1836, [(1940, 1650), (2030, 1650), (2100, 1880), (2000, 1900), (1960, 1760)]),
    (1770, 1834, [(1405, 1745), (1930, 1745), (2060, 1840), (2050, 1910), (1960, 1870), (1650, 1880), (1645, 1860), (1590, 1870), (1580, 1790), (1405, 1815)]),
    (1790, 1838, [(1630, 1980), (1990, 1830), (2060, 1930), (2020, 2080), (1680, 2060)]),
]
# The valley of the Asbach, cleared from 1937 on.
VALLEY = [(11.3236, 50.9862), (11.3236, 50.9836), (11.3262, 50.9830), (11.3275, 50.9838), (11.3300, 50.9836), (11.3318, 50.9843), (11.3318, 50.9862)]
# Old villages and when their houses are taken to be from; districts of the 20th century and when they grew.
VILLAGES = [[(11.3440, 50.9665), (11.3455, 50.9681), (11.3472, 50.9671), (11.3488, 50.9654), (11.3470, 50.9643), (11.3452, 50.9649)],
            [(11.3468, 50.9597), (11.3480, 50.9608), (11.3502, 50.9601), (11.3496, 50.9589), (11.3478, 50.9586)],
            [(11.3610, 50.9940), (11.3622, 50.9952), (11.3642, 50.9947), (11.3644, 50.9931), (11.3625, 50.9926)]]


def metres(lon, lat):
    return np.stack([(np.asarray(lon) - LON) * WIDE, (np.asarray(lat) - LAT) * METRES], -1)


def terms(p):
    x, y = np.asarray(p, float).T / 1000
    return np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1)


def fit(a, b):
    """A curved surface that takes the points a to the points b."""
    k = np.linalg.lstsq(terms(a), b, rcond=None)[0]
    return lambda p: terms(p) @ k


def tidy(mask, small, gap):
    mask = cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_OPEN, np.ones((small, small)))
    return cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((gap, gap)))


def read(name):
    """The ground that a plan shows as built on, and how to get from metres to its pixels and back."""
    scale, points = PLANS[name]
    picture = cv2.imread(str(sources / f'{name}.jpg'))
    pixels, places = np.array([p[:2] for p in points], float) * scale, metres([p[2] for p in points], [p[3] for p in points])
    grey = cv2.cvtColor(picture, cv2.COLOR_BGR2GRAY)
    if name == '1840':
        # Blocks are red or hatched in grey.
        mean = cv2.blur(grey.astype(np.float32), (7, 7))
        light = cv2.erode(cv2.dilate(grey, np.ones((7, 7))), np.ones((5, 5)))
        town = np.zeros(grey.shape, np.uint8)
        for _, _, ring in TOWN:
            cv2.fillPoly(town, [np.array(ring, np.int32)], 1)
        mask = tidy((mean < 162) & (light < 206) & (town > 0), 5, 7)
    elif name == '1894':
        soft = cv2.blur(grey, (3, 3))
        paper = cv2.dilate(cv2.erode((soft > 165).astype(np.uint8), np.ones((17, 17))), np.ones((17, 17)))
        mask = tidy((paper == 0) & (cv2.blur(grey.astype(np.float32), (31, 31)) < 185), 35, 1)
    else:
        red = cv2.blur(cv2.cvtColor(picture, cv2.COLOR_BGR2LAB)[..., 1].astype(np.float32), (17, 17))
        mask = tidy(red - cv2.blur(red, (601, 601)) > 1.6, 13, 41)
    return mask, fit(places, pixels), fit(pixels, places)


def share(plan, ring, wide=0):
    """How much of an outline the plan shows as built on; None beyond its edge."""
    mask, there, _ = plan
    p = np.round(there(ring)).astype(np.int32)
    (x0, y0), (x1, y1) = p.min(0) - wide, p.max(0) + wide + 1
    if x0 < 0 or y0 < 0 or x1 >= mask.shape[1] or y1 >= mask.shape[0]:
        return None
    own = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.fillPoly(own, [p - [x0, y0]], 1)
    return float(mask[y0:y1, x0:x1][own > 0].mean())


def luck(*what):
    """A number from 0 to 1 that stays the same from run to run."""
    return int(hashlib.md5('|'.join(map(str, what)).encode()).hexdigest()[:8], 16) / 2 ** 32


def between(a, b, *what):
    return int(a + (b - a) * luck(*what))


plans = {name: read(name) for name in PLANS}
quarters = [(a, b, np.array(ring, float)) for a, b, ring in TOWN]
grown = []
for line in (root / 'data/plans/weimar.txt').read_text().splitlines():
    f = line.split('|')
    if f[0] == 'g' and f[2] and int(f[2]) >= 1850 and f[7].startswith('poly:'):
        ring = np.array([list(map(float, p.split(','))) for p in f[7][5:].split(' - ')[0].split()])
        grown.append((int(f[2]), Polygon(metres(ring[:, 0], ring[:, 1]))))
villages = [Polygon(metres(*np.array(v).T)) for v in VILLAGES]
valley = Polygon(metres(*np.array(VALLEY).T))

overture = [r for r in pq.read_table(sources / 'weimar_building.parquet').to_pylist() if r['roof_shape'] or r['height']]
shapes = [shapely.transform(shapely.from_wkb(r['geometry']), lambda c: metres(c[:, 0], c[:, 1])) for r in overture]
near = shapely.STRtree(shapes)

# The outlines of the plan that have a model of their own in src/weimar3d.js.
modelled = subprocess.run(['node', '-e', "import('./src/weimar3d.js').then(m=>console.log(Object.entries(m.weimar3d.models).filter(e=>e[1][1]).map(e=>e[0]).join('|')))"], cwd=root, capture_output=True, check=True, text=True).stdout.strip().split('|')
named = []
for item in json.loads((root / 'public/plans/weimar.json').read_text())['items']:
    if item[5] in modelled and (item[3] or 9999) > 1900:
        for ring in item[10]:
            c = np.cumsum(np.reshape(ring, (-1, 2)), axis=0) / 1e6
            named.append(shapely.make_valid(Polygon(metres(c[:, 0], c[:, 1]))))
own_model = shapely.STRtree(named)

PUBLIC = ('Hochschul', 'kulturelle', 'Museum', 'schule', 'Schule', 'Verwaltung', 'öffentliche', 'Bildung', 'Gericht', 'Rathaus', 'Theater', 'Krankenhaus', 'Schloss', 'Polizei', 'Forschung', 'Empfang')
HALLS = ('Gewerbe und Industrie', 'Wirtschaft oder', 'Handel', 'Sport', 'Hallenbad', 'Parkhaus', 'Feuerwehr', 'Landwirtschaft', 'Forstwirtschaft', 'Straßenmeisterei')
SMALL = ('Freizeit', 'Garage', 'Überdachung', 'Versorgung', 'Entsorgung', 'Carport', 'Schutzhütte', 'Gewächs', 'Betriebsgebäude', 'Pump', 'nicht zu spezifizieren')
SKIP = ('Tiefgarage', 'Schornstein', 'Funkmast', 'Wasserbehälter', 'Solar', 'Zuschauer', 'Silo', 'turm')

out, standing, rows, counts = [], [], [], {}
for feature in json.loads((sources / 'weimar_alkis.geojson').read_text())['features']:
    own = feature['properties']
    use, storeys, street = own['funktion'], own.get('anzahlgs'), (own.get('lagebeztxt') or '').rstrip('0123456789 abcdefghijk-/').strip()
    if any(w in use for w in SKIP):
        continue
    storeys = int(storeys) if storeys and storeys.isdigit() else None
    for polygon in feature['geometry']['coordinates']:
        ring = np.array(polygon[0])
        lon, lat = ring.mean(0)
        if not (WEST < lon < EAST and SOUTH < lat < NORTH):
            continue
        flat = metres(ring[:, 0], ring[:, 1])
        shape = shapely.make_valid(Polygon(flat))
        if shape.area < 13:
            continue
        middle, area = shape.representative_point(), shape.area
        side = shape.minimum_rotated_rectangle.length / 2
        long = max(1, (side + max(0, side * side - 4 * shape.minimum_rotated_rectangle.area) ** .5) / 2)
        standing.append(shape)
        # The great buildings are drawn by src/weimarModels.js.
        if any(named[i].intersection(shape).area > .5 * shape.area for i in own_model.query(shape)):
            continue
        small = any(w in use for w in SMALL) and area < 260 and (storeys or 1) < 2 or area < 34
        hall = any(w in use for w in HALLS) and (storeys or 1) < 3
        public = any(w in use for w in PUBLIC)
        flat_, tall = None, None
        for i in near.query(shape, predicate='intersects'):
            if shapes[i].intersection(shape).area > .6 * max(area, shapes[i].area):
                flat_, tall = overture[i]['roof_shape'] == 'flat', overture[i]['height']

        # When it was built.
        a, b, c = (share(plans[n], flat) for n in PLANS)
        spot, sure, first = plans['1840'][1]([middle.coords[0]])[0], 0, None
        block = street or f'{int(middle.x // 90)} {int(middle.y // 90)}'
        quarter = next((q for q in quarters if cv2.pointPolygonTest(q[2].astype(np.float32), tuple(map(float, spot)), False) >= 0), None)
        late = small or (storeys or 0) > 5 or hall and area > 500
        if quarter and a is not None and a > (.12 if quarter[1] < 1775 else .3) and not (small and 'Garage' in use):
            first = between(quarter[0], quarter[1], own['oid'])
        elif b is not None and b > .45 and not late:
            old = next((g for g in grown if g[1].contains(middle)), (1875, None))[0]
            first = between(1845, 1874, block) if old == 1850 or quarter else between(1870, 1893, block)
        elif c is not None and c > .45 and not late:
            first = between(1893, 1913, block) if luck(block, 'war') < .8 else between(1920, 1926, block)
        if first is None:
            sure = 1
            village = next((v for v in villages if v.contains(middle)), None)
            before = [y for y, g in grown if y >= 1900 and g.contains(middle)]
            if village and not late:
                first = between(1690, 1880, own['oid'])
            elif small:
                # Garden houses, garages and sheds.
                first = between(1925, 1975, block) if 'Freizeit' in use else between(1960, 1995, block) if 'Garage' in use else between(1900, 1990, own['oid'])
            elif hall:
                first = between(1955, 2008, own['oid'])
            elif (storeys or 0) >= 4 and long > 28 and c is not None and c < .3 or (storeys or 0) > 5:
                first = between(1961, 1988, block)
            elif public:
                first = between(1930, 2005, own['oid'])
            elif before and min(before) == 1900:
                first = between(1902, 1925, block)
            elif before:
                first = between(1926, 1940, block)
            else:
                first = between(1932, 1940, block) if luck(block) < .25 else between(1955, 2008, block)
        # A large house with a flat roof took the place of an older one.
        if flat_ and area > 250 and first < 1915:
            first, sure = between(1960, 2000, own['oid']), 1
        # How high it is, and of what kind.
        village = any(v.contains(middle) for v in villages)
        kind = 6 if any(w in use for w in ('Kirche', 'Kapelle')) else 3 if small else 2 if hall else 1 if public and area > 240 else 4 if first > 1950 and (storeys or 0) >= 4 else 5 if village and first < 1885 else 0
        usual = 2.95 if first < 1841 else 3.35 if first < 1926 else 2.8
        if kind == 3:
            height = 2.3 if area < 40 else 2.8
        elif kind == 2:
            height = 4.2 * (storeys or 1) + (1.5 if area > 600 else 0)
        elif kind == 6:
            height = 8
        elif storeys:
            # The register also counts the storey under the roof: Schiller's house has three.
            height = min(3 if first < 1841 else 99, max(1, storeys if flat_ or kind == 4 else storeys - 1)) * (usual if kind != 1 else 3.7) + .5
        else:
            height = min(12, tall * .72) if tall and tall > 4 else 3.2 if area < 70 else 6.2
        rise = 0 if flat_ or kind == 4 or kind in (2, 3) and first > 1950 and (area > 260 or 'Garage' in use) or kind == 1 and first > 1955 else None
        if kind == 0:
            rows.append((len(out), shape))
        out.append({'ring': np.round(ring, 6).tolist(), 'tall': round(height, 1), 'first': first, 'sure': sure, 'kind': kind, 'rise': rise})
        counts[sure, first // 25 * 25] = counts.get((sure, first // 25 * 25), 0) + 1

# Houses that share a wall with their neighbours face the street with the other sides.
tree, points, owners, weights = shapely.STRtree([s for _, s in rows]), [], [], []
for i, (_, shape) in enumerate(rows):
    for part in shapely.get_parts(shape):
        if part.geom_type == 'Polygon':
            c = np.array(shapely.geometry.polygon.orient(part).exterior.coords)
            d = np.diff(c, axis=0)
            size = np.hypot(*d.T)
            for a, e, n in zip(c, d, size):
                for t in (.25, .5, .75) if n > 1 else ():
                    points.append(a + e * t + np.array([e[1], -e[0]]) / n * .7)
                    owners.append(i)
                    weights.append((e[1] / n, -e[0] / n, n / 3))
owners, weights = np.array(owners), np.array(weights)
hit = np.zeros(len(points), bool)
at, other = tree.query(shapely.points(points), predicate='within')
hit[at[other != owners[at]]] = True
beside = np.bincount(owners[hit], weights[hit, 2], len(rows))
turn = np.exp(2j * np.arctan2(weights[hit, 1], weights[hit, 0])) * weights[hit, 2]
axis = np.angle(np.bincount(owners[hit], turn.real, len(rows)) + 1j * np.bincount(owners[hit], turn.imag, len(rows))) / 2
for i, (k, shape) in enumerate(rows):
    if beside[i] > .16 * shape.length:
        out[k] |= {'kind': 7, 'along': [round(float(np.cos(axis[i])), 3), round(float(-np.sin(axis[i])), 3)]}
print(sum(h['kind'] == 7 for h in out), 'houses in rows')

# What is gone. A house of today, with some room for the error of the plans, takes its ground.
today = shapely.STRtree(standing)
gone = 0
for name, ground in (('1840', None), ('1894', valley)):
    mask, there, back = plans[name]
    step = 1.0
    x, y = np.meshgrid(np.arange(-900, 900, step), np.arange(-1000, 900, step))
    at = there(np.stack([x.ravel(), y.ravel()], -1)).round().astype(int)
    ok = (at[:, 0] >= 0) & (at[:, 1] >= 0) & (at[:, 0] < mask.shape[1]) & (at[:, 1] < mask.shape[0])
    built = np.zeros(x.size, np.uint8)
    built[ok] = mask[at[ok, 1], at[ok, 0]]
    built = built.reshape(x.shape)
    taken = np.zeros_like(built)
    for shape in standing:
        west, south, east, north = shape.bounds
        # The great halls of the Gauforum stand on ground that was built on before.
        if east < -900 or west > 900 or north < -1000 or south > 900 or shape.area > 3000 and valley.contains(shape.centroid):
            continue
        for part in shapely.get_parts(shape):
            if part.geom_type == 'Polygon':
                cv2.fillPoly(taken, [np.round((np.array(part.exterior.coords) + [900, 1000]) / step).astype(np.int32)], 1)
    taken = cv2.dilate(taken, np.ones((9, 9)))
    if ground is not None:
        inside = np.zeros_like(built)
        cv2.fillPoly(inside, [np.round((np.array(ground.exterior.coords) + [900, 1000]) / step).astype(np.int32)], 1)
        built &= inside
        for ring in lost:
            cv2.fillPoly(taken, [ring], 1)
    free = cv2.morphologyEx(built & (1 - taken), cv2.MORPH_OPEN, np.ones((7, 7)))
    lost = []
    for contour in cv2.findContours(free, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)[0]:
        if len(contour) < 3 or cv2.contourArea(contour) < 45:
            continue
        ring = cv2.approxPolyDP(contour, 1.6, True)[:, 0]
        if len(ring) < 3:
            continue
        lost.append(ring.astype(np.int32))
        flat = ring * step - [900, 1000]
        shape = shapely.make_valid(Polygon(flat))
        spot = there([shape.representative_point().coords[0]])[0]
        quarter = next((q for q in quarters if cv2.pointPolygonTest(q[2].astype(np.float32), tuple(map(float, spot)), False) >= 0), None)
        cleared = valley.contains(shape.centroid)
        first = between(quarter[0], quarter[1], ring[0]) if quarter and name == '1840' else between(1845, 1885, ring[0])
        last = 1937 if cleared else between(1862, 1945, ring[0], 'end')
        parts = [shape]
        if shape.area > 650:
            # A whole block: its houses stand around a yard.
            west, south, east, north = shape.bounds
            x, y = shape.centroid.coords[0]
            rows = shape.difference(shape.buffer(-10.5))
            parts = [rows.intersection(shapely.box(*box)) for box in ((west, south, x, y), (x, south, east, y), (west, y, x, north), (x, y, east, north))]
        for part in shapely.get_parts(parts):
            for piece in shapely.get_parts(part):
                if piece.geom_type != 'Polygon' or piece.area < 30:
                    continue
                degrees = np.round(np.array(piece.exterior.coords) / [WIDE, METRES] + [LON, LAT], 6).tolist()
                out.append({'ring': degrees, 'tall': round((2 if name == '1840' else 3) * 3 + luck(*ring[0]) * 2.4, 1), 'first': first, 'last': last, 'sure': 2, 'kind': 0, 'rise': None})
                gone += 1
(sources / 'weimar_houses.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'houses,', gone, 'of them gone')
for key in sorted(counts):
    print(*key, counts[key])
