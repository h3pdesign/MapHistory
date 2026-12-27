"""Read the houses of Dresden before 1945 from an old map: python3 scripts/oldmap.py SOURCES

Reads the official map 1:25,000 of 1938 (Messtischblatt 4948) from the service of GeoSN, the survey of Saxony, and the measured
houses of today: SOURCES/lod2 holds the tiles of "Digitales 3D-Stadtmodell (LoD2)" from https://www.geodaten.sachsen.de as zip files
(eastings 408 to 414, northings 5652 to 5658). Writes SOURCES/dresden_1938.json for scripts/cityhouses.py, all in degrees:
  blocks    grounds of closed fronts, which the map fills with strokes falling to the right
  drawn     houses that the map draws one by one, in solid black, and that are gone or were changed since
  measured  houses of today that stand on a black one of the map, or within a closed block that did not burn in 1945, each with the
            height of its eaves and of its ridge above the ground, and the share of its roof that slopes
The map lies up to 15 metres off, so it is fitted to the measured houses, in the large and then in squares of 180 metres.
Needs numpy, scipy, shapely, pyproj, lxml and opencv. Takes some five minutes.
"""
import concurrent.futures
import glob
import io
import json
import math
import pathlib
import sys
import urllib.request
import zipfile

import cv2
import numpy as np
import shapely
from lxml import etree
from pyproj import Transformer
from scipy.ndimage import map_coordinates
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

SOURCES = pathlib.Path(sys.argv[1])
ROOT = pathlib.Path(__file__).resolve().parent.parent
WEST, NORTH, WIDE, HIGH, PIXELS = 408465, 5659621, 7, 6, 2  # corner in metres (EPSG:25833), size in kilometres, pixels of a metre
MAP = 'https://geodienste.sachsen.de/wms_geosn_hist/guest?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=messtischblatt_vor_1945&STYLES=&SRS=EPSG:25833&BBOX={},{},{},{}&WIDTH=2000&HEIGHT=2000&FORMAT=image/png'
to = Transformer.from_crs(4326, 25833, always_xy=True)
back = Transformer.from_crs(25833, 4326, always_xy=True)


def outline(text):
    return Polygon([to.transform(*map(float, p.split(','))) for p in text.split()])


# Where the city burned in February 1945. No house of today is taken for an old one there unless the map draws the very same.
BURNED = [
    '13.7225,51.0540 13.7332,51.0545 13.7350,51.0555 13.7400,51.0540 13.7470,51.0535 13.7520,51.0535 13.7560,51.0545 13.7800,51.0560 13.7800,51.0475 13.7690,51.0455 13.7580,51.0470 13.7520,51.0400 13.7440,51.0350 13.7330,51.0335 13.7230,51.0345 13.7230,51.0450 13.7120,51.0440 13.7060,51.0460 13.7080,51.0500',
    '13.7370,51.0600 13.7400,51.0572 13.7480,51.0575 13.7500,51.0600 13.7455,51.0632 13.7400,51.0635']
# Names, numbers, bridge heads and rows of trees that look like houses, and strokes of embankments and of an avenue that look like
# blocks: west, north, east and south in metres from WEST + 1250 and NORTH - 1250.
WORDS = [(350, 373, 1106, 700), (56, 158, 316, 237), (45, 813, 501, 869), (734, 836, 1072, 881), (982, 564, 1084, 655), (1445, 1870, 1574, 1919), (2439, 2789, 2664, 2856), (2450, 2890, 2563, 2958), (2823, 2811, 3188, 2890), (2981, 2902, 3071, 2981), (2461, 3026, 2574, 3093), (2755, 2992, 2935, 3093), (2484, 3240, 2924, 3308), (2619, 3342, 3093, 3403), (3511, 3285, 3703, 3353), (3556, 3353, 4008, 3421), (2698, 3421, 2879, 3568), (3071, 3500, 3184, 3568), (3263, 3489, 3387, 3590), (3726, 3613, 3929, 3714), (3669, 3748, 3872, 3866), (4166, 3568, 4335, 3617), (4087, 881, 4324, 993), (3782, 1073, 3979, 1152), (4369, 1219, 4516, 1264), (4313, 971, 4516, 1027), (3884, 1739, 4437, 1800), (2439, 1411, 2935, 1666), (1931, 1445, 2059, 1675), (2382, 1524, 2484, 1666), (813, 1637, 1005, 1716), (1061, 1174, 1174, 1310), (1377, 3398, 1479, 3466), (361, 282, 440, 339), (1569, 723, 1773, 899), (621, 835, 903, 993)]
# Blocks and buildings around the Postplatz and on the old ring that the reading below misses, read by hand.
MISSED = {'blocks': ['13.732410,51.051933 13.732630,51.051769 13.732590,51.051568 13.732090,51.051241 13.731840,51.051348',
    '13.731630,51.051191 13.732170,51.051034 13.732030,51.050656 13.730710,51.050311 13.730660,51.050386',
    '13.720799,51.051182 13.722104,51.051392 13.722799,51.049907 13.720854,51.049558',
    '13.734410,51.046956 13.736771,51.047200 13.736799,51.046956 13.734466,51.046764',
    '13.746910,51.051112 13.747243,51.050938 13.745160,51.049680 13.744799,51.049855',
    '13.743354,51.049645 13.743854,51.049506 13.743299,51.048423 13.742854,51.047462 13.742466,51.047200 13.742243,51.047340 13.742854,51.048248 13.743021,51.049121'],
    'drawn': ['13.732960,51.050059 13.733380,51.050103 13.733810,51.048751 13.733410,51.048645',
    '13.732590,51.049965 13.732730,51.049996 13.733190,51.048676 13.733050,51.048645',
    '13.733470,51.050122 13.733630,51.050141 13.734170,51.048802 13.734010,51.048764',
    '13.734030,51.055642 13.734760,51.055956 13.735090,51.055856 13.735010,51.055642 13.734460,51.055391 13.734110,51.055435',
    '13.728460,51.049632 13.729130,51.049871 13.729190,51.049757 13.728530,51.049518',
    '13.728170,51.049443 13.728860,51.049594 13.728930,51.049506 13.728210,51.049317']}
STROKES = [(1197, 271, 1445, 598), (361, 700, 632, 813), (971, 903, 1106, 1027), (2111, 3218, 2360, 3489), (2416, 3263, 2506, 3331), (3274, 3477, 3613, 3748), (3658, 3703, 3748, 3771)]
AVENUE = Polygon([(WEST + 1250 + x, NORTH - 1250 - y) for x, y in ((3229, 2800), (3387, 2800), (4539, 3590), (4539, 3726), (4426, 3703), (3274, 2935))])


def boxes(rows):
    x, y = WEST + 1250, NORTH - 1250
    return unary_union([shapely.box(x + w, y - s, x + e, y - n) for w, n, e, s in rows])


def disc(n):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def sheet():
    def tile(at):
        x, y = WEST + at[0] * 1000, NORTH - at[1] * 1000 - 1000
        data = urllib.request.urlopen(MAP.format(x, y, x + 1000, y + 1000), timeout=90).read()
        return at, cv2.imdecode(np.frombuffer(data, 'u1'), cv2.IMREAD_COLOR)
    out = np.full((HIGH * 1000 * PIXELS, WIDE * 1000 * PIXELS, 3), 255, 'u1')
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        for (i, j), picture in pool.map(tile, [(i, j) for i in range(WIDE) for j in range(HIGH)]):
            out[j * 2000:(j + 1) * 2000, i * 2000:(i + 1) * 2000] = picture
    return out


def signs(picture):
    """Which pixels belong to closed blocks and which to single houses."""
    b, g, r = (picture[..., i].astype('i2') for i in range(3))
    ink = ((cv2.cvtColor(picture, cv2.COLOR_BGR2GRAY) < 128) & (b - r <= 60)).astype('u1')
    solid = cv2.morphologyEx(ink, cv2.MORPH_OPEN, disc(9))
    # Direction of the fine strokes.
    soft = cv2.GaussianBlur(ink.astype('f4'), (0, 0), 1.2)
    dx, dy = cv2.Sobel(soft, cv2.CV_32F, 1, 0), cv2.Sobel(soft, cv2.CV_32F, 0, 1)
    fine = 1 - cv2.dilate(solid, disc(7))
    xx, yy, xy = (cv2.GaussianBlur(a * fine, (0, 0), 11) for a in (dx * dx, dy * dy, dx * dy))
    whole = xx + yy + 1e-6
    falling = (2 * xy / whole < -.3) & (np.sqrt((xx - yy) ** 2 + 4 * xy ** 2) / whole > .35)
    narrow = cv2.morphologyEx(1 - ink, cv2.MORPH_OPEN, disc(9)) == 0
    strokes = (falling & narrow & (solid == 0)).astype('u1')
    across = np.fliplr(np.eye(13, dtype='u1'))
    across |= np.roll(across, 1, 1)
    area = cv2.morphologyEx(cv2.morphologyEx(strokes, cv2.MORPH_CLOSE, across), cv2.MORPH_OPEN, disc(17))
    # The thick line along two sides of a block belongs to it.
    line = solid & (1 - cv2.dilate(cv2.morphologyEx(solid, cv2.MORPH_OPEN, disc(21)), disc(5)))
    area = cv2.morphologyEx(area | (line & cv2.dilate(area, disc(15))), cv2.MORPH_CLOSE, disc(9))
    reach = cv2.morphologyEx(area | line, cv2.MORPH_CLOSE, disc(9)) | line | area
    grown = area.copy()
    for _ in range(5):
        grown = cv2.dilate(grown, disc(7)) & reach
    area = cv2.morphologyEx(cv2.morphologyEx(grown | area, cv2.MORPH_CLOSE, disc(11)), cv2.MORPH_OPEN, disc(19))
    return area, cv2.morphologyEx(solid & (1 - area), cv2.MORPH_OPEN, disc(13))


def shapes(mask, least, hole, error):
    rings, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out, scale = [], PIXELS * PIXELS
    for i, ring in enumerate(rings):
        if tree[0][i][3] >= 0 or cv2.contourArea(ring) < least * scale:
            continue
        holes, j = [], tree[0][i][2]
        while j >= 0:
            if cv2.contourArea(rings[j]) > hole * scale:
                holes.append(rings[j][:, 0])
            j = tree[0][j][0]
        shape = shapely.make_valid(Polygon(ring[:, 0], holes)).simplify(error * PIXELS)
        out += [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and p.area > least * scale]
    return out


def tile_houses(file):
    out, gml = [], '{http://www.opengis.net/gml}'
    with zipfile.ZipFile(file) as pack:
        for name in pack.namelist():
            if not name.endswith(('.gml', '.xml')):
                continue
            for _, node in etree.iterparse(io.BytesIO(pack.read(name)), events=('end',), huge_tree=True):
                kind = etree.QName(node).localname
                if kind not in ('Building', 'BuildingPart'):
                    continue
                parts = [(etree.QName(e).localname, e) for e in node.iter() if isinstance(e.tag, str)]
                # Parts are read on their own.
                if kind == 'Building' and any(k == 'BuildingPart' for k, _ in parts):
                    continue
                faces = {'GroundSurface': [], 'RoofSurface': []}
                for k, e in parts:
                    for ring in e.iter(gml + 'exterior') if k in faces else ():
                        faces[k].append(np.array(' '.join(p.text for p in ring.iter(gml + 'posList', gml + 'pos')).split(), float).reshape(-1, 3))
                ground, roof = faces.values()
                if ground and roof:
                    base, size = ground[0][0, 2], [max(Polygon(v[:, :2]).area, .01) for v in roof]
                    low, high = np.array([v[:, 2].min() for v in roof]) - base, max(v[:, 2].max() for v in roof) - base
                    order = np.argsort(low)
                    share = np.cumsum(np.array(size)[order])
                    # Half of the roof starts below the height of the eaves.
                    eaves = low[order][np.searchsorted(share, share[-1] / 2)]
                    slope = sum(a for v, a in zip(roof, size) if np.ptp(v[:, 2]) > .6) / sum(size)
                    shape = unary_union([shapely.make_valid(Polygon(v[:, :2])) for v in ground if len(v) > 3])
                    if shape.area >= 28 and 2.5 < high < 40:
                        out.append((shape, float(eaves), float(high), float(slope)))
                node.clear()
    return out


def fit(mask, houses):
    """How far the map lies from the measured houses, in metres, for any points of the picture."""
    def paint(shift):
        out = np.zeros(mask.shape, 'u1')
        for shape, _, high, _ in houses:
            if 60 < shape.area < 900 and 8 < high < 27:
                for p in shapely.get_parts(shape):
                    if p.geom_type == 'Polygon':
                        at = (np.array(p.exterior.coords) - [WEST, NORTH]) * [PIXELS, -PIXELS]
                        cv2.fillPoly(out, [np.round(at + shift(at[:1]) * PIXELS).astype(int)], 1)
        return out

    def compare(shift, side, reach, step, least):
        half = lambda a: cv2.resize(a.astype('f4'), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
        old, new, out = half(mask) * 2 - 1, half(paint(shift)), []
        for y in range(0, old.shape[0] - side + 1, step):
            for x in range(0, old.shape[1] - side + 1, step):
                part = new[y + reach:y + side - reach, x + reach:x + side - reach]
                if part.mean() < .095:
                    continue
                _, best, _, (i, j) = cv2.minMaxLoc(cv2.matchTemplate(old[y:y + side, x:x + side], part, cv2.TM_CCORR) / part.sum())
                if best > least and 0 < i < 2 * reach and 0 < j < 2 * reach:
                    out.append((x * 2 + side, y * 2 + side, i - reach, j - reach, best))
        return np.array(out)
    size = np.array([mask.shape[1], mask.shape[0]]) / 2
    rows = compare(lambda at: np.zeros((len(at), 2)), 700, 15, 350, .25)
    terms = lambda at: np.c_[np.ones(len(at)), at / size - 1]
    weight = np.ones(len(rows))
    for _ in range(20):
        plane = np.linalg.lstsq(terms(rows[:, :2]) * weight[:, None], rows[:, 2:4] * weight[:, None], rcond=None)[0]
        weight = 1 / (1 + (np.linalg.norm(rows[:, 2:4] - terms(rows[:, :2]) @ plane, axis=1) / 2) ** 2)
    rows = compare(lambda at: terms(at) @ plane, 360, 9, 120, .5)
    print(len(rows), 'squares fitted')
    x, y = np.meshgrid(np.arange(0, mask.shape[1] + 1, 250), np.arange(0, mask.shape[0] + 1, 250))
    grid = np.c_[x.ravel(), y.ravel()].astype(float)
    near = (rows[:, 4] - .4) ** 2 * np.exp(-((grid[:, None] - rows[None, :, :2]) ** 2).sum(2) / (2 * 500 ** 2))
    field = (terms(grid) @ plane + near @ rows[:, 2:4] / (near.sum(1) + .002)[:, None]).reshape(*x.shape, 2)
    return lambda at: np.stack([map_coordinates(field[..., i], [at[:, 1] / 250, at[:, 0] / 250], order=1, mode='nearest') for i in (0, 1)], 1)


def main():
    blocks, solid = signs(sheet())
    with concurrent.futures.ProcessPoolExecutor() as pool:
        houses = [h for part in pool.map(tile_houses, sorted(glob.glob(str(SOURCES / 'lod2/*.zip')))) for h in part]
    print(len(houses), 'measured houses')
    away = fit(blocks | solid, houses)

    def metres(shape):
        return shapely.transform(shape, lambda at: np.array([WEST, NORTH]) + (at / PIXELS - away(at)) * [1, -1]).simplify(.8)
    blocks, solid = [metres(p) for p in shapes(blocks, 500, 500, 1.6)], [metres(p) for p in shapes(solid, 70, 60, 1.3)]

    plan = json.loads((ROOT / 'public/plans/dresden.json').read_text())['items']
    points = lambda ring: np.c_[to.transform(*(np.cumsum(np.reshape(ring, (-1, 2)), axis=0) / 1e6).T)]
    rail = unary_union([LineString(points(r)) for i in plan if i[0] == 'e' for r in i[11] if len(r) > 2]).buffer(7)
    river = unary_union([shapely.make_valid(Polygon(points(r))) for i in plan if i[0] == 'h' for r in i[10] if len(r) > 40])
    burned, words, strokes = unary_union([outline(t) for t in BURNED]), boxes(WORDS), boxes(STROKES)
    for shape in (rail, river, burned, words, strokes):
        shapely.prepare(shape)

    def slim(shape):
        box = list(shape.minimum_rotated_rectangle.exterior.coords)
        return min(math.dist(box[0], box[1]), math.dist(box[1], box[2]))

    def share(ground, shape):
        return ground.intersection(shape).area / shape.area if ground.intersects(shape) else 0
    blocks = [p for p in blocks if share(river, p) < .2 and 2 * p.area / p.length > 7 and not (p.area < 2500 and share(rail, p) > .3)]
    solid = [p for p in solid if slim(p) > 6.5 and p.area / p.minimum_rotated_rectangle.area > .3 and not (p.area < 1500 and share(rail, p) > .35) and share(river, p) < .3]

    single, closed, measured = shapely.STRtree(solid), shapely.STRtree(blocks), []
    for house in houses:
        shape, _, high, slope = house
        # Towers of flats came later.
        if high > 30:
            continue
        lost = burned.contains(shape.representative_point())
        over = [(solid[i].intersection(shape.buffer(1.5)).area, solid[i].area) for i in single.query(shape.buffer(3))]
        if shape.area < 4000 and any(v > .55 * shape.area and (not lost or v > .6 * full) for v, full in over):
            measured.append(house)
        elif not lost and 38 < shape.area < 1400 and not (slope < .35 and (high > 9 or shape.area > 260)):
            # Flat roofs on tall or large houses came later.
            if any(blocks[i].buffer(3).intersection(shape).area > .85 * shape.area for i in closed.query(shape)):
                measured.append(house)

    ground, drawn = shapely.STRtree([m[0].buffer(1.5) for m in measured]), []
    for shape in solid:
        rest = shape.difference(unary_union([ground.geometries[i] for i in ground.query(shape)]))
        for p in shapely.get_parts(rest.buffer(-2.2, join_style='mitre').buffer(2.2, join_style='mitre')):
            core = p.buffer(-3.9).area
            if p.geom_type != 'Polygon' or p.area < 55 or words.contains(p.representative_point()) or core < max(4, .055 * p.area):
                continue
            # What is left of the thick lines along the blocks.
            if slim(p) < 9.5 and p.area < 900 and len(closed.query(p.buffer(5), predicate='intersects')):
                continue
            drawn.append(p.simplify(1))
    even = []
    for p in blocks:
        if not strokes.contains(p.representative_point()) and share(AVENUE, p) < .3:
            p = p.buffer(4, join_style='mitre').buffer(-9, join_style='mitre').buffer(5, join_style='mitre', mitre_limit=2).simplify(2.4)
            even += [q for q in shapely.get_parts(p) if q.area > 450]

    def rings(p):
        return [[[round(float(v), 6) for v in at] for at in zip(*back.transform(*np.array(r.coords)[:-1].T))] for r in (p.exterior, *p.interiors)]
    out = {'blocks': [rings(p) for p in even], 'drawn': [rings(p) for p in drawn],
           'measured': [[rings(p), round(eaves, 1), round(high, 1), round(slope, 2)] for shape, eaves, high, slope in measured for p in shapely.get_parts(shape) if p.geom_type == 'Polygon']}
    for kind, rows in MISSED.items():
        out[kind] += [[[[float(v) for v in p.split(',')] for p in row.split()]] for row in rows]
    (SOURCES / 'dresden_1938.json').write_text(json.dumps(out, separators=(',', ':')))
    print({k: len(v) for k, v in out.items()})


if __name__ == '__main__':
    main()
