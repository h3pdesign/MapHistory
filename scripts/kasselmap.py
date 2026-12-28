"""Read the houses of Kassel before 1943 from an old map: python3 scripts/kasselmap.py SOURCES

Reads "Plan der Stadt Cassel und Umgebung 1925" (1:10,000), scanned by the university library of Kassel:
https://orka.bibliothek.uni-kassel.de/viewer/image/1535113582549/. SOURCES/orka holds it in the squares that the picture service of the
library sends (<sheet>_<x>_<y>.jpg, at most 1536 pixels wide, see tiles()); SOURCES/lod2.zip the houses of today, "3D-Gebäudemodelle LoD2"
of the city of Kassel from https://gds.hessen.de; SOURCES/kassel_segment.parquet the streets of today (scripts/plans.py).
Writes SOURCES/kassel_1925.json for scripts/cityhouses.py, all in degrees, as scripts/oldmap.py does for Dresden:
  blocks    built-up blocks, which the map paints red
  drawn     public buildings and single houses that the map draws one by one, and that are gone or were changed since
  measured  houses of today that stand on a single one of the map, or high and with a steep roof within a block that did not burn in 1943
The map is laid on the streets of today, in the large and then in squares of 600 and 500 metres; most of them fit to 3 metres.
Needs numpy, scipy, shapely, pyproj, pyarrow, lxml and opencv. Takes some three minutes.
"""
import json
import subprocess
import time
import zipfile

import cv2
import numpy as np
import pyarrow.parquet as pq
import shapely
from lxml import etree
from pyproj import Transformer
from shapely.geometry import Polygon
from shapely.ops import unary_union

from oldmap import SOURCES, disc

WEST, NORTH, WIDE, HIGH = 527000, 5687300, 9700, 4300  # corner and size in metres (EPSG:25832)
PICTURE = 'https://orka.bibliothek.uni-kassel.de/viewer/api/v1/records/1535113582549/files/images/0000000{}.tif/{},{},{},{}/{},/0/default.jpg'
# The three sheets: number, first and last column that is read, and where column 0 and the rows lie on the second one. They overlap.
SHEETS = [(1, 3000, 6155, -5982, 2), (2, 0, 4575, 0, 0), (3, 0, 1536, 4303, 25)]
ROWS = 4608, 9216
to = Transformer.from_crs(4326, 25832, always_xy=True)
back = Transformer.from_crs(25832, 4326, always_xy=True)
# Four corners of the first guess: column and row on the second sheet, and the place (Karlskirche, Martinskirche, Königsplatz, Fridericianum).
KNOWN = [(2815, 7058, 9.494767, 51.311747), (3322, 6384, 9.501291, 51.317236), (3060, 6570, 9.497907, 51.315726), (3038, 6813, 9.497423, 51.313766)]


def outline(text):
    return Polygon([to.transform(*map(float, p.split(','))) for p in text.split()])


# Where the town burned on 22 October 1943 or was cleared later: no house of today is taken for an old one there.
BURNED = outline('9.4835,51.3085 9.4835,51.3215 9.4900,51.3262 9.5120,51.3262 9.5185,51.3190 9.5185,51.3080 9.5080,51.3090 9.5020,51.3115 9.4960,51.3085 9.4900,51.3060')
# Outside the closed quarters the villages and villas are lower.
LOW = [outline('9.4270,51.3095 9.4270,51.3170 9.4385,51.3190 9.4470,51.3150 9.4470,51.3080 9.4400,51.3060'), outline('9.4330,51.3180 9.4330,51.3270 9.4530,51.3270 9.4530,51.3190')]


def tiles():
    """The squares of the map that are missing, one after another, as the library asks machines to go easy on it."""
    folder = SOURCES / 'orka'
    folder.mkdir(exist_ok=True)
    for sheet, first, last, *_ in SHEETS:
        for y in range(*ROWS, 1536):
            for x in range(first, last, 1536):
                file, w = folder / f'{sheet}_{x}_{y}.jpg', min(1536, last - x)
                if not file.exists():
                    subprocess.run(['curl', '-sSf', '-o', file, PICTURE.format(sheet, x, y, w, 1536, w)], check=True)
                    time.sleep(1)


def mosaic():
    left = SHEETS[0][1] + SHEETS[0][3]
    out = np.full((ROWS[1] - ROWS[0], SHEETS[2][2] + SHEETS[2][3] - left, 3), 255, 'u1')
    for sheet, first, last, along, down in (SHEETS[0], SHEETS[2], SHEETS[1]):
        for y in range(*ROWS, 1536):
            for x in range(first, last, 1536):
                part = cv2.imread(str(SOURCES / f'orka/{sheet}_{x}_{y}.jpg'))
                # The outer columns of a sheet show its edge.
                a, b = max(0, first + 60 - x) if sheet == 3 else 0, part.shape[1] - (20 if x + part.shape[1] == last and sheet != 3 else 0)
                top, col = y - ROWS[0] + down, x + along - left
                rows = min(part.shape[0], out.shape[0] - top)
                out[top:top + rows, col + a:col + b] = part[:rows, a:b]
    return out, left


def fit(red, start, streets):
    """How far the map lies from the streets of today at each metre, after the first guess."""
    x, y = np.meshgrid(np.arange(WIDE, dtype='f4'), np.arange(HIGH, dtype='f4'))
    away = np.zeros((HIGH, WIDE, 2), 'f4')
    first = cv2.warpAffine(red * 255, start, (WIDE, HIGH))
    for side, reach, step, near in ((600, 45, 150, 900), (500, 16, 125, 420)):
        now, rows = (cv2.remap(first, x + away[..., 0], y + away[..., 1], cv2.INTER_LINEAR) > 127).astype('f4'), []
        for j in range(0, HIGH - side + 1, step):
            for i in range(0, WIDE - side + 1, step):
                a, b = now[j:j + side, i:i + side], streets[j + reach:j + side - reach, i + reach:i + side - reach]
                if a.mean() < .3 or b.mean() < .06:
                    continue
                on = cv2.matchTemplate(a, b, cv2.TM_CCORR) / b.sum()
                least, _, (u, v), _ = cv2.minMaxLoc(on)
                if 0 < u < 2 * reach and 0 < v < 2 * reach and np.median(on) - least > .12:
                    rows.append((i + side / 2, j + side / 2, u - reach, v - reach, np.median(on) - least))
        q = np.array(rows)
        print(len(q), 'squares, off by', np.median(np.hypot(q[:, 2], q[:, 3])).round(1), 'm')
        gx, gy = np.meshgrid(np.arange(0, WIDE + 100, 100.), np.arange(0, HIGH + 100, 100.))
        field = np.zeros((gx.size, 2))
        for k, at in enumerate(np.c_[gx.ravel(), gy.ravel()]):
            close, terms = q[:, 4] * np.exp(-((q[:, :2] - at) ** 2).sum(1) / (2 * near ** 2)), np.c_[np.ones(len(q)), (q[:, :2] - at) / 1000]
            weight = close + 1e-5
            for _ in range(6):
                m = terms.T * weight
                plane = np.linalg.solve(m @ terms + np.diag([1e-9, .02 * weight.sum(), .02 * weight.sum()]), m @ q[:, 2:4])
                weight = close / (1 + (np.linalg.norm(terms @ plane - q[:, 2:4], axis=1) / 3) ** 2) + 1e-6
            field[k] = plane[0]
        field = field.reshape(*gx.shape, 2).astype('f4')
        away += np.stack([cv2.remap(field[..., k], x / 100, y / 100, cv2.INTER_LINEAR) for k in (0, 1)], -1)
    return away


def shapes(mask, least, hole, error):
    """Outlines of a picture with two pixels to the metre, in metres of the grid."""
    rings, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for i, ring in enumerate(rings):
        if tree[0][i][3] >= 0 or cv2.contourArea(ring) < least * 4:
            continue
        holes, j = [], tree[0][i][2]
        while j >= 0:
            if cv2.contourArea(rings[j]) > hole * 4:
                holes.append(rings[j][:, 0])
            j = tree[0][j][0]
        shape = shapely.transform(shapely.make_valid(Polygon(ring[:, 0], holes)), lambda at: np.c_[WEST + at[:, 0] / 2, NORTH - at[:, 1] / 2]).simplify(error)
        out += [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and p.area > least]
    return out


def today():
    """The measured houses of today: shape, height of eaves and of the ridge, share of the roof that slopes."""
    out, gml = [], '{http://www.opengis.net/gml}'
    with zipfile.ZipFile(SOURCES / 'lod2.zip') as pack, pack.open(next(n for n in pack.namelist() if n.endswith('.gml'))) as file:
        for _, node in etree.iterparse(file, events=('end',), huge_tree=True, tag='{*}cityObjectMember'):
            whole = [e for e in node.iter() if isinstance(e.tag, str) and etree.QName(e).localname in ('Building', 'BuildingPart')]
            for body in whole:
                faces = {'GroundSurface': [], 'RoofSurface': []}
                for e in body.iter():
                    k = etree.QName(e).localname if isinstance(e.tag, str) else ''
                    if k in faces and next(a for a in e.iterancestors() if etree.QName(a).localname in ('Building', 'BuildingPart')) is body:
                        for ring in e.iter(gml + 'exterior'):
                            faces[k].append(np.array(' '.join(p.text for p in ring.iter(gml + 'posList', gml + 'pos')).split(), float).reshape(-1, 3))
                ground, roof = faces.values()
                if not ground or not roof:
                    continue
                shape = unary_union([shapely.make_valid(Polygon(v[:, :2])) for v in ground if len(v) > 3])
                base, size = min(v[:, 2].min() for v in ground), np.array([max(Polygon(v[:, :2]).area, .01) for v in roof])
                low, high = np.array([v[:, 2].min() for v in roof]) - base, max(v[:, 2].max() for v in roof) - base
                order = np.argsort(low)
                share = np.cumsum(size[order])
                if shape.area >= 28 and 2.5 < high < 40:
                    out.append((shape, float(low[order][np.searchsorted(share, share[-1] / 2)]), float(high), float(sum(a for v, a in zip(roof, size) if np.ptp(v[:, 2]) > .6) / size.sum())))
            node.clear()
            while node.getprevious() is not None:
                del node.getparent()[0]
    return out


def main():
    tiles()
    picture, left = mosaic()
    b, g, r = (picture[..., i].astype('i2') for i in range(3))
    red = ((r > 185) & (g < 135) & (b < 125)).astype('u1')
    dark = (picture.max(-1) < 95).astype('u1')
    # Names and numbers on the red ground, and the lines of the grid, belong to it; white streets do not.
    pale = (picture.min(-1) > 165).astype('u1')
    solid = cv2.morphologyEx(dark, cv2.MORPH_OPEN, disc(9))
    solid = cv2.dilate(solid, disc(3)) & dark
    red |= cv2.morphologyEx(red, cv2.MORPH_CLOSE, disc(9)) & (1 - pale) & (1 - cv2.dilate(solid, disc(3)))
    red = cv2.morphologyEx(cv2.morphologyEx(red, cv2.MORPH_CLOSE, disc(3)), cv2.MORPH_OPEN, disc(3))

    old = np.array([(x - left) - 1j * (y - ROWS[0]) for x, y, *_ in KNOWN])
    new = np.array([complex(*to.transform(*k[2:])) for k in KNOWN])
    turn, shift = np.linalg.lstsq(np.c_[old, np.ones(4)], new, rcond=None)[0]
    start = np.array([[turn.real, turn.imag, shift.real - WEST], [-turn.imag, turn.real, NORTH - shift.imag]])
    streets = np.zeros((HIGH, WIDE), 'u1')
    for row in pq.read_table(SOURCES / 'kassel_segment.parquet').to_pylist():
        if row['subtype'] == 'road' and row['class'] in ('primary', 'secondary', 'tertiary', 'residential', 'living_street', 'unclassified', 'pedestrian'):
            for line in shapely.get_parts(shapely.from_wkb(row['geometry'])):
                x, y = to.transform(*np.array(line.coords).T[:2])
                cv2.polylines(streets, [np.c_[x - WEST, NORTH - y].round().astype(int)], False, 1, 9)
    away = fit(red, start, streets.astype('f4'))
    # From each half metre of the ground to a pixel of the map.
    fine = cv2.resize(away, (WIDE * 2, HIGH * 2), interpolation=cv2.INTER_LINEAR)
    x, y = np.meshgrid(np.arange(WIDE * 2, dtype='f4') / 2, np.arange(HIGH * 2, dtype='f4') / 2)
    x, y = x + fine[..., 0], y + fine[..., 1]
    inverse = cv2.invertAffineTransform(start)
    at = [(inverse[i, 0] * x + inverse[i, 1] * y + inverse[i, 2]).astype('f4') for i in (0, 1)]

    def lay(mask):
        return (cv2.remap(cv2.GaussianBlur(mask * 255, (0, 0), .8), *at, cv2.INTER_LINEAR) > 127).astype('u1')
    cv2.imwrite(str(SOURCES / 'kassel_1925.jpg'), cv2.remap(picture, *at, cv2.INTER_AREA)[::2, ::2], [cv2.IMWRITE_JPEG_QUALITY, 88])
    grounds, solid = shapes(lay(red), 45, 420, 1.1), shapes(lay(solid), 90, 60, 1)

    def slim(shape):
        ring = list(shape.minimum_rotated_rectangle.exterior.coords)
        return min(np.hypot(*np.subtract(ring[i], ring[i + 1])) for i in (0, 1))
    # What is wide enough for houses round a yard is a block, the rest a single house.
    blocks, single = [], []
    for p in grounds:
        broad = p.buffer(-9)
        (blocks if broad.area > 60 and p.area > 900 else single).append(p)
    # House numbers and names nibble at the edges of the blocks.
    blocks = [q for p in blocks for q in shapely.get_parts(p.buffer(5, join_style='mitre').buffer(-9, join_style='mitre').buffer(4, join_style='mitre').simplify(1.5)) if q.geom_type == 'Polygon' and q.area > 300]
    single = [p for p in single if slim(p) > 5.5 and p.area / p.minimum_rotated_rectangle.area > .42]
    solid = [p for p in solid if slim(p) > 8 and p.buffer(-3.6).area > .06 * p.area]
    # The map also draws trees on the green of the parks, large letters and the tracks of the stations in black.
    green = lay((((g > r + 2) & (g > b + 38) & (g > 95)) | (b > r + 15) & (g > r + 12)).astype('u1'))
    tracks = unary_union([shapely.transform(shapely.from_wkb(row['geometry']), lambda at: np.c_[to.transform(*at.T[:2])])
                          for row in pq.read_table(SOURCES / 'kassel_segment.parquet').to_pylist() if row['subtype'] == 'rail' and row['class'] == 'standard_gauge']).buffer(9)

    def built(shape):
        ring = shape.buffer(5).exterior
        at = [ring.interpolate(k / 24, normalized=True) for k in range(24)]
        lawn = np.mean([green[np.clip(int((NORTH - q.y) * 2), 0, HIGH * 2 - 1), np.clip(int((q.x - WEST) * 2), 0, WIDE * 2 - 1)] for q in at])
        return not (lawn > .3 and shape.area < 420 or shape.area < 170) and shape.intersection(tracks).area < .25 * shape.area
    solid = [p for p in solid if built(p)]

    lod, alone, closed = today(), shapely.STRtree(single + solid), shapely.STRtree(blocks)
    print(len(lod), 'houses of today')
    shapely.prepare(BURNED)
    measured = []
    for house in lod:
        shape, eaves, high, slope = house
        middle = shape.representative_point()
        lost = BURNED.contains(middle)
        over = [(alone.geometries[i].intersection(shape.buffer(1.5)).area, alone.geometries[i].area) for i in alone.query(shape.buffer(3))]
        if not lost and high < 30 and any(v > .55 * shape.area and v > .5 * full for v, full in over):
            measured.append(house)
        elif not lost and 38 < shape.area < 1400 and slope > .4:
            # In the closed quarters of about 1900 the houses have four or five high storeys; those built after the war are lower.
            low = any(z.contains(middle) for z in LOW)
            if (eaves > (3 if low else 13.2) or shape.area < 90 and eaves < 7) and high < 28 and any(blocks[i].buffer(3).intersection(shape).area > .85 * shape.area for i in closed.query(shape)):
                measured.append(house)
    ground, drawn = shapely.STRtree([m[0].buffer(1.5) for m in measured]), []
    for shape in single + solid:
        rest = shape.difference(unary_union([ground.geometries[i] for i in ground.query(shape)]))
        drawn += [p.simplify(.8) for p in shapely.get_parts(rest.buffer(-1.6, join_style='mitre').buffer(1.6, join_style='mitre')) if p.geom_type == 'Polygon' and p.area > 40 and slim(p) > 5]

    def rings(p):
        return [[[round(float(v), 6) for v in at] for at in zip(*back.transform(*np.array(r.coords)[:-1].T))] for r in (p.exterior, *p.interiors)]
    out = {'blocks': [rings(p) for p in blocks], 'drawn': [rings(p) for p in drawn],
           'measured': [[rings(p), round(eaves, 1), round(high, 1), round(slope, 2)] for shape, eaves, high, slope in measured for p in shapely.get_parts(shape) if p.geom_type == 'Polygon']}
    # For the plan and the models: the great buildings with their outlines.
    (SOURCES / 'kassel_great.json').write_text(json.dumps([rings(p) for p in solid]))
    (SOURCES / 'kassel_1925.json').write_text(json.dumps(out, separators=(',', ':')))
    print({k: len(v) for k, v in out.items()})


if __name__ == '__main__':
    main()
