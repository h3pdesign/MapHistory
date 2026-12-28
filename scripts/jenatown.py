"""Read and date the houses of Jena: python3 -I scripts/jenatown.py SOURCES

Writes SOURCES/jena_houses.json for the line `houses` in data/plans/jena-town.txt, as scripts/weimartown.py does for Weimar, with the same
kinds. Needs numpy, scipy, opencv, shapely and pyarrow. In SOURCES:
  jena_alkis.geojson     every building of today with its use, storeys and address, in degrees, from the land register of Thuringia
                         (layer ave:GebaeudeBauwerk of https://www.geoproxy.geoportal-th.de/geoproxy/services/adv_alkis_wfs, © GDI-Th, CC BY 4.0)
  jena_dop.jpg           the inner town from the air (layer th_dop of the same office), 0.7 m to the pixel, from 681200,5645600 in EPSG:25832 on
  jena_building.parquet  Overture Maps, only for the shape of a roof and for heights where the register has no storeys
  1836.jpg 1914.jpg      two old plans from Wikimedia Commons, out of copyright, each 3840 pixels wide: "Plan-Jena-1836-CTH" (surveyed by Wenzel in
                         1813, brought up to date by Wiessner) and "Jena 1914" (Wagner & Debes, for Baedeker's guide)

The plans are laid over today's town by places that both show, to about 10 metres. The plan of 1836 tints the ground of every house, that of
1914 the blocks. A house of today is taken for old where the plan of 1836 shows houses, if it is small and has a tiled roof; the air raids of
1945 and the clearing of 1968 took most of the others. What the plans show and what is gone is divided into houses of the usual width along the
edge of the block, with lower ones in the yard; that division is invented.
sure: 0 stands today and on one of the plans, 1 stands today, the year is estimated, 2 gone, its ground drawn on a plan
"""
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np
import pyarrow.parquet as pq
import shapely
import shapely.affinity
from pyproj import Transformer
from scipy.interpolate import RBFInterpolator
from shapely.geometry import Point, Polygon

sources = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
WEST, SOUTH, EAST, NORTH = 11.546, 50.9055, 11.629, 50.9545
LON, LAT, METRES = 11.5875, 50.93, 111195
WIDE = METRES * np.cos(np.radians(LAT))
# Places on each plan: pixels, degrees.
PLANS = {
    '1836': [[1866, 1478, 11.588061, 50.929054], [1542, 826, 11.582714, 50.930716], [1018, 1801, 11.583234, 50.925469], [2429, 2045, 11.59505, 50.92858], [2592, 2112, 11.5969, 50.92842], [1532, 1148, 11.58406, 50.9293], [1853, 1916, 11.59009, 50.92715], [2102, 1536, 11.58975, 50.92945], [1686, 1594, 11.587332, 50.927952]],
    '1914': [[1420, 1298, 11.590411, 50.929739], [1285, 1300, 11.589177, 50.929793], [792, 1615, 11.583833, 50.928291], [1388, 1705, 11.590154, 50.927077], [1095, 1580, 11.587343, 50.927959], [1308, 1800, 11.589426, 50.926538], [1400, 1800, 11.590197, 50.926529], [1060, 1890, 11.586617, 50.925303], [1929, 1497, 11.59505, 50.92858], [410, 1710, 11.580101, 50.927939], [1273, 682, 11.588642, 50.933741], [1097, 650, 11.587643, 50.933786], [1439, 703, 11.590354, 50.933687], [596, 1183, 11.582714, 50.930716], [703, 1348, 11.583291, 50.929577], [383, 1065, 11.57922, 50.930641], [1820, 1492, 11.59415, 50.928583], [1311, 1918, 11.590477, 50.925759], [735, 1840, 11.583393, 50.926321], [840, 1845, 11.584888, 50.926333]],
}
# The land round the middle in metres, to the east and north, where the plans are read, and what is no house there: river, roads, border, a fold of the paper.
BOX, STEP = (-760, -620, 700, 520), .5
NOTHING = {
    '1836': [[(0, 0), (1390, 0), (1390, 395), (640, 395), (645, 690), (590, 690), (600, 480), (235, 440), (230, 500), (0, 505)], [(1240, 300), (1330, 440), (1420, 580), (1560, 720), (1660, 900), (1700, 880), (1460, 380), (1390, 380)],
             [(1390, 0), (1450, 240), (1395, 480), (1345, 700), (1330, 850), (1385, 960), (1435, 1100), (1440, 1200), (1290, 1325), (1040, 1405), (840, 1470), (1927, 1505), (1927, 0)],
             [(0, 820), (130, 870), (250, 1010), (300, 1110), (410, 1180), (445, 1260), (430, 1505), (0, 1505)]],
    '1914': [[(1040, 0), (980, 180), (1010, 330), (1035, 480), (1025, 640), (1010, 770), (1090, 920), (900, 1040), (650, 1140), (1460, 1140), (1460, 0)], [(0, 0), (740, 0), (740, 330), (420, 330), (480, 460), (440, 470), (250, 330), (0, 330)]],
}
SPARED = {'1836': [[(1450, 700), (1660, 700), (1660, 900), (1600, 930), (1560, 1080), (1470, 1140), (1400, 960), (1365, 850), (1370, 780)]], '1914': [[(1045, 520), (1195, 520), (1195, 700), (1130, 860), (1045, 700)]]}
# What the war and the clearing took.
BURNT = [[(11.58410, 50.92920), (11.58680, 50.92930), (11.58780, 50.92980), (11.58960, 50.92910), (11.58900, 50.92840), (11.58860, 50.92730), (11.58680, 50.92720), (11.58500, 50.92760), (11.58400, 50.92800)]]
CLEARED = [(11.58425, 50.92925), (11.58690, 50.92908), (11.58692, 50.92818), (11.58425, 50.92835)]
# Blocks of the inner town that were built anew: first and last year, ground in degrees.
ANEW = [(1957, 1960, (11.58655, 50.92905, 11.58755, 50.9300)), (1995, 1999, (11.5856, 50.9271, 11.5870, 50.9280)), (1999, 1999, (11.58715, 50.9283, 11.5877, 50.9288)),
        (2022, 2024, (11.59115, 50.9287, 11.59385, 50.9301)), (1960, 1996, (11.5855, 50.9260, 11.5877, 50.9269)), (1960, 1972, (11.5907, 50.9264, 11.5921, 50.9285)), (1994, 1996, (11.5792, 50.9266, 11.5838, 50.9292))]

# The main works of Zeiss took the ground of older houses from 1906 on and gave way to new ones in 1994; src/jenaModels.js draws them.
WORKS = [(11.58020, 50.92880), (11.58180, 50.92945), (11.58360, 50.92915), (11.58355, 50.92790), (11.58280, 50.92745), (11.58080, 50.92760), (11.58040, 50.92810)]
# Schiller's garden before the walls: west, south, east, north.
GARDEN = 11.58275, 50.92508, 11.58372, 50.92582


def metres(lon, lat):
    return np.stack([(np.asarray(lon, float) - LON) * WIDE, (np.asarray(lat, float) - LAT) * METRES], -1)


def luck(*what):
    """A number from 0 to 1 that stays the same from run to run."""
    return int(hashlib.md5('|'.join(map(str, what)).encode()).hexdigest()[:8], 16) / 2 ** 32


def between(a, b, *what):
    return int(a + (b - a) * luck(*what))


def disc(wide):
    return np.ones((wide, wide), np.uint8)


def read(name):
    """The ground that a plan shows as built on, in squares of STEP metres of BOX."""
    points = np.array(PLANS[name], float)
    places, picture = metres(points[:, 2], points[:, 3]) / 1000, cv2.imread(str(sources / f'{name}.jpg'))
    x, y = np.meshgrid(np.arange(BOX[0], BOX[2], STEP), np.arange(BOX[3], BOX[1], -STEP))
    here = np.stack([x.ravel(), y.ravel()], -1) / 1000
    at = RBFInterpolator(places, points[:, :2], kernel='thin_plate_spline', smoothing=1e-3 if name == '1836' else 3e-4)(here)
    at = at.astype(np.float32).reshape(*x.shape, 2)
    sheet = cv2.remap(picture, at[..., 0], at[..., 1], cv2.INTER_LINEAR, borderValue=(255, 255, 255))
    if name == '1836':
        # The tint of houses is an even grey; gardens are dotted, with white between the dots.
        grey = cv2.GaussianBlur(cv2.cvtColor(sheet, cv2.COLOR_BGR2GRAY), (3, 3), 0)
        mask = (cv2.erode(cv2.dilate(grey, disc(7)), disc(5)) < 236).astype(np.uint8)
        mask, scale = cv2.morphologyEx(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, disc(7)), cv2.MORPH_OPEN, disc(13)), 1.32
    else:
        red = cv2.GaussianBlur(cv2.cvtColor(sheet, cv2.COLOR_BGR2LAB)[..., 1].astype(np.float32), (0, 0), 6)
        mask, scale = cv2.morphologyEx((red > 127.3).astype(np.uint8), cv2.MORPH_OPEN, disc(25)), 1
    spared = np.zeros_like(mask)
    for ring in SPARED[name]:
        cv2.fillPoly(spared, [np.round(np.array(ring) / scale / STEP).astype(np.int32)], 1)
    none = np.zeros_like(mask)
    for ring in NOTHING[name]:
        cv2.fillPoly(none, [np.round(np.array(ring) / scale / STEP).astype(np.int32)], 1)
    return mask * (1 - none * (1 - spared))


def pixels(flat):
    return np.round((np.asarray(flat) * [1, -1] + [-BOX[0], BOX[3]]) / STEP).astype(np.int32)


def share(mask, flat):
    """How much of an outline is built on; None beyond the box."""
    p = pixels(flat)
    (x0, y0), (x1, y1) = p.min(0), p.max(0) + 1
    if x0 < 0 or y0 < 0 or x1 >= mask.shape[1] or y1 >= mask.shape[0]:
        return None
    own = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.fillPoly(own, [p - [x0, y0]], 1)
    return float(mask[y0:y1, x0:x1][own > 0].mean())


def area(ring):
    return Polygon(metres(*np.array(ring, float).T))


def pieces(rings):
    """A building round a yard, cut through the yard into bodies without a hole, in degrees."""
    whole = shapely.make_valid(Polygon(rings[0], [r for r in rings[1:] if Polygon(metres(*np.array(r).T)).area > 25]))
    for hole in rings[1:]:
        middle, (west, south, east, north) = Polygon(hole).centroid, whole.bounds
        parts = [shapely.intersection(p, side) for p in shapely.get_parts(whole)
                 for side in (shapely.box(west - 1, south - 1, middle.x, north + 1), shapely.box(middle.x, south - 1, east + 1, north + 1))]
        whole = shapely.GeometryCollection([q for p in parts for q in shapely.get_parts(p) if q.geom_type == 'Polygon'])
    return [np.array(p.exterior.coords) for p in shapely.get_parts(whole) if p.geom_type == 'Polygon' and Polygon(metres(*np.array(p.exterior.coords).T)).area > 12]


def in_rows(houses):
    """Houses that share a wall with their neighbours: which one, and the direction of the row. They face the street with the other sides."""
    tree, points, owners, weights = shapely.STRtree(houses), [], [], []
    for i, shape in enumerate(houses):
        for part in shapely.get_parts(shape):
            if part.geom_type == 'Polygon':
                c = np.array(shapely.geometry.polygon.orient(part).exterior.coords)
                d = np.diff(c, axis=0)
                for a, e, n in zip(c, d, np.hypot(*d.T)):
                    for t in (.25, .5, .75) if n > 1 else ():
                        points.append(a + e * t + np.array([e[1], -e[0]]) / n * .7)
                        owners.append(i)
                        weights.append((e[1] / n, -e[0] / n, n / 3))
    owners, weights = np.array(owners), np.array(weights)
    hit = np.zeros(len(points), bool)
    at, other = tree.query(shapely.points(points), predicate='within')
    hit[at[other != owners[at]]] = True
    beside = np.bincount(owners[hit], weights[hit, 2], len(houses))
    turn = np.exp(2j * np.arctan2(weights[hit, 1], weights[hit, 0])) * weights[hit, 2]
    axis = np.angle(np.bincount(owners[hit], turn.real, len(houses)) + 1j * np.bincount(owners[hit], turn.imag, len(houses))) / 2
    return [(i, axis[i]) for i, shape in enumerate(houses) if beside[i] > .16 * shape.length]


old, late = read('1836'), read('1914')
if len(sys.argv) > 2:
    cv2.imwrite(sys.argv[2], np.dstack([old * 200, old * 0, late * 200]))
burnt, cleared = shapely.union_all([area(r) for r in BURNT]), area(CLEARED)
walls = area([(11.5839, 50.9279), (11.5842, 50.9301), (11.5904, 50.9299), (11.5904, 50.9271), (11.5868, 50.927)])
grown, villages = [], []
for line in (root / 'data/plans/jena.txt').read_text().splitlines():
    f = line.split('|')
    if f[0] == 'g' and f[7].startswith(('poly:', 'round:')):
        ring = [tuple(map(float, p.split(','))) for p in f[7].split(':', 1)[1].split(' - ')[0].split()]
        (villages if f[7].startswith('round:') else grown).append((int(f[2]), area(ring).buffer(12)))
# Buildings of today that src/jenaModels.js draws. Left to the register, they would keep the older houses off their ground.
models = []
for line in (root / 'data/plans/jena-town.txt').read_text().splitlines():
    f = line.split('|')
    if f[0] in ('x', 'b') and not f[3] and f[7].startswith(('rect:', 'circle:')):
        u, v, long, *rest = map(float, f[7].split(':')[1].split(','))
        box = shapely.box(-rest[0] / 2, -long / 2, rest[0] / 2, long / 2) if rest else Point(0, 0).buffer(long / 2)
        models.append(shapely.affinity.translate(shapely.affinity.rotate(box, -rest[1] if rest else 0, origin=(0, 0)), *metres(u, v)))
models = shapely.union_all(models)
anew = [(a, b, area([(w, s), (e, s), (e, n), (w, n)])) for a, b, (w, s, e, n) in ANEW]
works, garden = area(WORKS), area([(GARDEN[i], GARDEN[j]) for i, j in ((0, 1), (2, 1), (2, 3), (0, 3))])
air = cv2.imread(str(sources / 'jena_dop.jpg')).astype(np.int16)

grid = Transformer.from_crs(4326, 25832, always_xy=True)

overture = [r for r in pq.read_table(sources / 'jena_building.parquet').to_pylist() if r['roof_shape'] or r['height']]
shapes = [shapely.transform(shapely.from_wkb(r['geometry']), lambda c: metres(c[:, 0], c[:, 1])) for r in overture]
near = shapely.STRtree(shapes)

PUBLIC = ('Hochschul', 'kulturelle', 'Museum', 'chule', 'Verwaltung', 'öffentliche', 'Bildung', 'Gericht', 'Rathaus', 'Theater', 'Krankenhaus', 'Schloss', 'Polizei', 'Forschung', 'Empfang', 'Konzert', 'Gesundheit', 'soziale')
HALLS = ('Gewerbe', 'Handel', 'Sport', 'Hallenbad', 'Parkhaus', 'Feuerwehr', 'Landwirtschaft', 'Land- und', 'Rettungs')
SMALL = ('Freizeit', 'Garage', 'Überdachung', 'Versorgung', 'Entsorgung', 'Schutzhütte', 'Gewächs', 'Betriebsgebäude', 'Pump', 'nicht zu spezifizieren', 'Erholung')
SKIP = ('Tiefgarage', 'Schornstein', 'Funkmast', 'Wasserbehälter', 'Biogas', 'Tank', 'turm')

out, counts, standing, rows = [], {}, [], []
for feature in json.loads((sources / 'jena_alkis.geojson').read_text())['features']:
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
        size = shape.area
        if size < 16:
            continue
        middle = shape.representative_point()
        if shape.intersection(models).area > .5 * size or 'spezifizieren' in use and not storeys and size > 400:
            continue
        small = any(w in use for w in SMALL) and size < 260 and (storeys or 1) < 2 or size < 34
        hall = any(w in use for w in HALLS) and (storeys or 1) < 3
        public = any(w in use for w in PUBLIC)
        level, tall = None, None
        for i in near.query(shape, predicate='intersects'):
            if shapes[i].intersection(shape).area > .6 * max(size, shapes[i].area):
                level, tall = overture[i]['roof_shape'] == 'flat', overture[i]['height']
        block = street or f'{int(middle.x // 90)} {int(middle.y // 90)}'
        village = next((v for _, v in villages if v.contains(middle)), None)
        # Tiled roofs are red from the air.
        x, y = grid.transform(lon, lat)
        i, j = int((x - 681200) / .7), int((5645600 - y) / .7)
        tiled = None
        if 3 <= i < air.shape[1] - 3 and 3 <= j < air.shape[0] - 3:
            spot = air[j - 3:j + 4, i - 3:i + 4]
            tiled = float((spot[..., 2] - spot[..., 0]).mean()) > 22

        # When it was built.
        a, b = share(old, flat), share(late, flat)
        sure, first = 1, None
        again = next((r for r in anew if r[2].contains(middle)), None)
        stage = next((y for y, g in sorted(grown, key=lambda g: g[0]) if g.contains(middle)), None)
        if works.contains(middle) or garden.contains(middle):
            first = between(1994, 1998, block) if works.contains(middle) else between(1862, 1895, own['oid'])
        elif again and not (tiled and size < 260 and a and a > .5 and again[0] < 1990):
            first = between(again[0], again[1] + 1, block)
        elif a is not None and a > .4 and size < 620 and (tiled or size < 90) and not (storeys or 0) > 5:
            sure, first = 0, between(1560, 1795, own['oid']) if walls.contains(middle) else between(1640, 1812, own['oid'])
        elif b is not None and b > .4 and (tiled or luck(own['oid'], 'slate') < .5) and size < 900 and not small and (storeys or 3) > 1:
            sure, first = 0, between(1862, 1908, block)
        elif village and not (storeys or 0) > 3 and size < 420 and luck(own['oid'], 'v') < .7:
            first = between(1690, 1890, own['oid'])
        elif small:
            first = between(1920, 1970, block) if 'Freizeit' in use else between(1962, 1995, block) if 'Garage' in use else between(1905, 1995, own['oid'])
        elif (storeys or 0) > 5 or (storeys or 0) >= 4 and shape.minimum_rotated_rectangle.length > 90 and not (stage and stage <= 1900):
            first = between(1961, 1986, block)
        elif hall:
            first = between(1955, 2010, own['oid'])
        elif public and size > 500 and not (stage and luck(own['oid']) < .5):
            first = between(1955, 2012, own['oid'])
        elif stage:
            until = {1850: 1876, 1875: 1899, 1900: 1914, 1925: 1938}.get(stage)
            first = between(stage - (22 if stage == 1925 else 12), until, block) if until and luck(own['oid'], 'war') < .82 else between(1950, 2008, own['oid']) if until or burnt.contains(middle) else between(1862, 1908, block)
        else:
            first = between(1926, 1939, block) if luck(block) < .3 else between(1955, 2012, block)
        # How high it is, and of what kind.
        kind = 6 if any(w in use for w in ('Kirche', 'Kapelle', 'religiöse')) else 3 if small else 2 if hall else 1 if public and size > 240 else 4 if first > 1950 and (storeys or 0) >= 4 else 5 if village and first < 1885 else 0
        usual = 2.9 if first < 1841 else 3.5 if first < 1920 else 2.85
        if kind == 3:
            height = 2.3 if size < 40 else 2.8
        elif kind == 2:
            height = 4.2 * (storeys or 1) + (1.5 if size > 600 else 0)
        elif storeys or public and first > 2015:
            storeys = storeys or 5
            height = storeys * (usual if kind != 1 else 3.7) + .5
        else:
            height = min(12, tall * .72) if tall and tall > 4 else 3.2 if size < 70 else 6.2
        rise = 0 if level or tiled is False and first > 1950 or kind == 4 or kind in (2, 3) and first > 1950 and (size > 260 or 'Garage' in use) or kind == 1 and first > 1955 else None
        for piece in pieces(polygon) if len(polygon) > 1 else [ring]:
            if kind == 0 and first < 1941:
                rows.append((len(out), shapely.make_valid(Polygon(metres(piece[:, 0], piece[:, 1])))))
            out.append({'ring': np.round(piece, 6).tolist(), 'tall': round(height, 1), 'first': first, 'sure': sure, 'kind': kind, 'rise': rise})
        standing.append((first, shape))
        counts[sure, first // 25 * 25] = counts.get((sure, first // 25 * 25), 0) + 1

for i, axis in in_rows([shape for _, shape in rows]):
    out[rows[i][0]] |= {'kind': 7, 'along': [round(float(np.cos(axis)), 3), round(float(-np.sin(axis)), 3)]}

# No house stands on the Market, whatever the tint of a plan says.
square = next(i for i in json.loads((root / 'public/plans/jena.json').read_text())['items'] if i[5] == 'Market')
market = pixels(metres(*(np.cumsum(np.reshape(square[10][0], (-1, 2)), axis=0) / 1e6).T))
# What is gone. scripts/cityhouses.py lets each stand until a building of today takes its ground.
gone = 0
taken = np.zeros_like(old)
for name, mask, first, last in (('1836', old, (1600, 1790), 1835), ('1914', late, (1866, 1908), 1913)):
    for start, shape in standing:
        if start <= last and -760 < shape.centroid.x < 700 and -620 < shape.centroid.y < 520:
            for part in shapely.get_parts(shape):
                if part.geom_type == 'Polygon':
                    cv2.fillPoly(taken, [pixels(part.exterior.coords)], 1)
    for ground in (market, pixels(garden.exterior.coords)):
        cv2.fillPoly(taken, [ground], 1)
    free = cv2.morphologyEx(mask & (1 - cv2.dilate(taken, disc(5))), cv2.MORPH_OPEN, disc(11))
    contours, tree = cv2.findContours(free, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)

    def lay(x, y, ux, uy, long, broad, high, spare=.12, row=False):
        """One house, if its ground is still free."""
        global gone
        corners = np.array([(x + a * ux - b * uy, y + a * uy + b * ux) for a, b in ((-long / 2, -broad / 2), (long / 2, -broad / 2), (long / 2, broad / 2), (-long / 2, broad / 2))])
        got = share(free, corners)
        if got is None or got < 1 - spare:
            return False
        cv2.fillPoly(free, [pixels(corners)], 0)
        at = Point(x, y)
        key = round(x), round(y)
        start = between(*first, *key)
        end = 1968 if cleared.contains(at) and luck(*key, 'left') < .75 else 1945 if burnt.contains(at) else between(1880, 1990, *key, 'end') if name == '1836' else between(1935, 1995, *key, 'end')
        if works.contains(at):
            end = 1906
            if start > 1900:
                return False
        degrees = np.round(corners / [WIDE, METRES] + [LON, LAT], 6).tolist()
        out.append({'ring': degrees, 'tall': round(high, 1), 'first': start, 'last': end, 'sure': 2, 'rise': None, **({'kind': 7, 'along': [round(float(ux), 3), round(float(-uy), 3)]} if row else {'kind': 0})})
        gone += 1
        return True

    if not contours:
        continue
    for contour, (_, _, _, parent) in zip(contours, tree[0]):
        size = cv2.contourArea(contour) * STEP * STEP
        if size < 40:
            continue
        ring = cv2.approxPolyDP(contour, 3, True)[:, 0] * STEP * [1, -1] + [BOX[0], BOX[3]]
        shape = shapely.make_valid(Polygon(ring)) if len(ring) > 2 else Polygon()
        inside = walls.contains(shape.representative_point()) if not shape.is_empty else False
        storeys = (3 if inside else 2) if name == '1836' else 3
        level = 2.9 if name == '1836' else 3.5
        if size < 190 and parent < 0:
            box = shape.minimum_rotated_rectangle
            (ax, ay), (bx, by), (cx, cy) = list(box.exterior.coords)[:3]
            long, broad = np.hypot(bx - ax, by - ay), np.hypot(cx - bx, cy - by)
            lay(box.centroid.x, box.centroid.y, (bx - ax) / long, (by - ay) / long, long * .94, broad * .94, (storeys - .6) * level, .45)
            continue
        # Houses side by side along the edge, first along its longest sides.
        clockwise = Polygon(ring).exterior.is_ccw if len(ring) > 2 else True
        sides = sorted(((np.hypot(*(q - p)), p, q) for p, q in zip(ring, np.roll(ring, -1, 0))), key=lambda s: -s[0])
        turn = (1 if clockwise else -1) * (1 if parent < 0 else -1)
        for length, p, q in sides:
            if length < 5:
                continue
            u, at, n = (q - p) / length, 0., 0
            while at < length - 4.5:
                wide = min((7.4 if name == '1836' else 14) * (.78 + .75 * luck(*np.round(p), n)), length - at)
                if length - at - wide < 5:
                    wide = length - at
                deep = 10 + 2.4 * luck(*np.round(q), n)
                m = p + u * (at + wide / 2) + np.array([-u[1], u[0]]) * turn * (deep / 2 + .3)
                high = level * (storeys - .35 + .8 * luck(*np.round(m), 'h')) if luck(*np.round(m), 'low') > .2 else level * (storeys - 1)
                if lay(*m, *u, wide, deep, high, .16, True):
                    at += wide
                else:
                    at += 2
                n += 1
        # Wings and sheds in the yards.
        west, south, east, north = shape.bounds
        u = (sides[0][2] - sides[0][1]) / sides[0][0]
        for column in np.arange(west + 4, east, 10):
            for row in np.arange(south + 4, north, 10):
                x, y = column + 5 * luck(round(column), round(row), 'e') - 2.5, row + 5 * luck(round(column), round(row), 'n') - 2.5
                if shape.contains(Point(x, y)) and luck(round(x), round(y), 'yard') < .8:
                    lay(x, y, *(u if luck(x, y) < .5 else (-u[1], u[0])), 6.5 + 5.5 * luck(x, y, 'l'), 5 + 2.6 * luck(x, y, 'w'), 2.6 + 6 * luck(x, y, 't'), .12)
    taken |= mask
(sources / 'jena_houses.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'houses,', gone, 'of them gone,', sum(h['kind'] == 7 for h in out), 'in rows')
print(*(f'{k}: {counts[k]}' for k in sorted(counts)), sep=', ')
