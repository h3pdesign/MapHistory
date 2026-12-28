"""Read every house of Berlin about 1910 from an old plan: python3 scripts/berlin1910.py SOURCES

All sources come from Berlin's Geoportal, https://gdi.berlin.de, Datenlizenz Deutschland Zero 2.0:
  straubeplan   Straube's plan 1:4,000 of about 1910, a picture. Black lines part the plots, tan are private and grey public buildings
  berlin1900    the same plan of the old town, already traced (Archäologisches Informationssystem Berlin); it wins where it reaches
  a_lod2        the measured houses of today. Where one still has the outline of the plan, its height counts
Writes SOURCES/berlin_1910.json for scripts/cityhouses.py: plots as {kind, at, area, wide, bodies, tall, rise}
  kind    house, public, or hall (hatched on the plan: banks, theatres, halls)
  at      a point inside, in degrees; wide: length of its front on the street in metres
  bodies  rectangles [lon, lat, direction east, direction south, length, width, 1 on the street], cut from the outline without its yards
  tall    height of the measured eaves, rise: how far the measured roof rises above them, both only for houses that still stand
Needs numpy, opencv, shapely, pyproj and lxml. Loads some 300 MB into SOURCES/berlin; the first run takes about ten minutes.
"""
import concurrent.futures
import json
import math
import multiprocessing
import os
import pathlib
import sys
import urllib.request
import zipfile

import cv2
import numpy as np
import shapely
from lxml import etree
from pyproj import Transformer
from shapely.geometry import Polygon

SOURCES = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.') / 'berlin'
WEST, NORTH, WIDE, HIGH, PIXELS = 388600, 5822100, 6, 6, 2  # corner in metres (EPSG:25833), size in kilometres, pixels of a metre
SERVER = 'https://gdi.berlin.de/'
MAP = SERVER + 'services/wms/straubeplan?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=straubeplan&STYLES=&SRS=EPSG:25833&BBOX={},{},{},{}&WIDTH=2000&HEIGHT=2000&FORMAT=image/png'
TRACED = SERVER + 'services/wfs/berlin1900?service=WFS&version=2.0.0&request=GetFeature&typeNames=berlin1900:b_berlin1900_flaechen&outputFormat=application/json&srsName=EPSG:25833'
MEASURED = SERVER + 'data/a_lod2/atom/LoD2_{}_{}.zip'
back = Transformer.from_crs(25833, 4326, always_xy=True)


def load(url, name):
    file = SOURCES / name
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url, timeout=180) as answer:
            part = file.with_name(file.name + '.part')
            part.write_bytes(answer.read())
            part.rename(file)
    return file


def picture():
    out = np.zeros((HIGH * 1000 * PIXELS, WIDE * 1000 * PIXELS, 3), 'u1')

    def tile(place):
        i, j = place
        x, y = WEST + i * 1000, NORTH - j * 1000
        out[j * 2000:j * 2000 + 2000, i * 2000:i * 2000 + 2000] = cv2.imread(str(load(MAP.format(x, y - 1000, x + 1000, y), f'straube/{i}_{j}.png')))
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(tile, [(i, j) for i in range(WIDE) for j in range(HIGH)]))
    return out


def outlines(mask, least, step):
    """Rings of every patch of a mask in pixels, yards after the outline."""
    found, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    for n, ring in enumerate(found):
        if tree[0][n][3] >= 0 or cv2.contourArea(ring) < least:
            continue
        rings, inner = [ring], tree[0][n][2]
        while inner >= 0:
            if cv2.contourArea(found[inner]) > 90:
                rings.append(found[inner])
            inner = tree[0][inner][0]
        rings = [r for r in (cv2.approxPolyDP(r, step, True)[:, 0, :] for r in rings) if len(r) > 2]
        if rings:
            yield rings


def drawn(plan):
    """Buildings of the plan as (kind, rings in pixels), and where its streets lie."""
    grey = cv2.cvtColor(plan, cv2.COLOR_BGR2GRAY)
    dark = cv2.morphologyEx(grey, cv2.MORPH_BLACKHAT, np.ones((9, 9), 'u1'))
    lab = cv2.cvtColor(cv2.medianBlur(cv2.dilate(plan, np.ones((3, 3), 'u1')), 5), cv2.COLOR_BGR2LAB).astype('i2')
    light, red, yellow = lab[..., 0], lab[..., 1], lab[..., 2]
    # Each sheet has its own tint: the usual colour of streets and of bare paper nearby.
    size = 500
    down, across = (math.ceil(n / size) for n in light.shape)
    usual = np.zeros((down, across, 4))
    for i in range(down):
        for j in range(across):
            near = slice(max(0, i - 1) * size, (i + 2) * size, 3), slice(max(0, j - 1) * size, (j + 2) * size, 3)
            l, r, y = light[near].ravel(), red[near].ravel(), yellow[near].ravel()
            for k, (of, else_) in enumerate((((r > 120) & (l > 195) & (l < 253) & (y >= 152), (218, 157)), ((r > 120) & (l > 222) & (l < 253) & (y < 146), (235, 141)))):
                usual[i, j, 2 * k:2 * k + 2] = (np.median(l[of]), np.median(y[of])) if of.sum() > 800 else else_
    # What black lines enclose has one colour.
    parts = cv2.erode((dark <= 30).astype('u1'), np.ones((2, 2), 'u1'))
    count, label, box, _ = cv2.connectedComponentsWithStats(parts, connectivity=4)
    order, ends = np.argsort(label.ravel(), kind='stable'), np.cumsum(np.bincount(label.ravel(), minlength=count))
    out, streets, flat = [], np.zeros(count, bool), [v.ravel() for v in (light, red, yellow)]
    for n in range(1, count):
        x, y, w, h, area = box[n]
        if area < 90:
            continue
        some = order[ends[n - 1]:ends[n]][::max(1, area // 3000)]
        l, r, b = (float(np.median(v[some])) for v in flat)
        street_l, street_y, paper_l, paper_y = usual[min(down - 1, (y + h // 2) // size), min(across - 1, (x + w // 2) // size)]
        if r < 122 or b < 130 or r > 133:  # green, water, railways
            continue
        if l >= 175 and (b >= street_y - 3.5 and l > street_l - 14 or area > 60000):
            streets[n] = l > street_l - 14
            continue
        if l > paper_l - 7 and b < paper_y + 5:
            continue
        one = cv2.copyMakeBorder((label[y:y + h, x:x + w] == n).astype('u1'), 3, 3, 3, 3, cv2.BORDER_CONSTANT)
        one = cv2.morphologyEx(cv2.dilate(one, np.ones((3, 3), 'u1')), cv2.MORPH_CLOSE, np.ones((3, 3), 'u1'))
        out += [('public' if l < 175 else 'house', [q + [x - 3, y - 3] for q in rings]) for rings in outlines(one, 90, 1.8)]
    street = streets[label]
    # Large public buildings without a line around them, then those the plan hatches.
    taken = np.zeros(grey.shape, 'u1')

    def take():
        for _, rings in out:
            cv2.fillPoly(taken, rings, 1)
        return cv2.dilate(taken, np.ones((5, 5), 'u1')) == 0
    free = take()
    calm = cv2.cvtColor(cv2.medianBlur(plan, 9), cv2.COLOR_BGR2LAB)
    solid = ((calm[..., 0] < 178) & (calm[..., 1] >= 122) & (calm[..., 1] <= 132) & (calm[..., 2] >= 132) & free).astype('u1')
    solid = cv2.morphologyEx(cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((7, 7), 'u1')), cv2.MORPH_OPEN, np.ones((13, 13), 'u1'))
    out += [('public', rings) for rings in outlines(solid, 400, 2.2)]
    free = take()
    strokes = (cv2.morphologyEx(grey, cv2.MORPH_BLACKHAT, np.ones((5, 5), 'u1')) > 14).astype('f4')
    hatched = ((cv2.boxFilter(strokes, -1, (25, 25)) > .36) & free & (red >= 122) & (red <= 131) & (yellow >= 130)).astype('u1')
    hatched = cv2.morphologyEx(cv2.morphologyEx(hatched, cv2.MORPH_CLOSE, np.ones((9, 9), 'u1')), cv2.MORPH_OPEN, np.ones((27, 27), 'u1'))
    out += [('hall', rings) for rings in outlines(hatched, 2600, 3)]
    return out, street


def standing(file):
    """The houses of a tile of today: outline, eaves and ridge above the ground."""
    out = []
    with zipfile.ZipFile(file) as archive:
        for name in (n for n in archive.namelist() if n.endswith(('.xml', '.gml'))):
            with archive.open(name) as text:
                for _, one in etree.iterparse(text, tag='{*}cityObjectMember', huge_tree=True):
                    for house in one.iter('{*}Building'):
                        faces = {k: [np.array(p.text.split(), float).reshape(-1, 3) for s in house.iter('{*}' + k) for p in s.iter('{*}posList')] for k in ('GroundSurface', 'RoofSurface')}
                        if all(faces.values()):
                            foot = shapely.union_all([shapely.make_valid(Polygon(f[:, :2])) for f in faces['GroundSurface'] if len(f) > 3])
                            low = faces['GroundSurface'][0][0, 2]
                            out.append((foot, float(np.median([f[:, 2].min() for f in faces['RoofSurface']]) - low), float(max(f[:, 2].max() for f in faces['RoofSurface']) - low)))
                    one.clear()
                    while one.getprevious() is not None:
                        del one.getparent()[0]
    return out


def solid(shape):
    return [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and p.area >= 9]


def frame(shape, ux, uy):
    c = shapely.get_coordinates(shape)
    a, b = c[:, 0] * ux + c[:, 1] * uy, c[:, 1] * ux - c[:, 0] * uy
    return a.min(), a.max(), b.min(), b.max()


def strip(ux, uy, a0, a1, b0, b1):
    return Polygon([(a * ux - b * uy, a * uy + b * ux) for a, b in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))])


def fit(part, ux, uy):
    a0, a1, b0, b1 = frame(part, ux, uy)
    share = math.sqrt(part.area / max(.1, (a1 - a0) * (b1 - b0)))
    return part.centroid.x, part.centroid.y, ux, uy, (a1 - a0) * share, (b1 - b0) * share


def cut(shape, ux, uy, most, deep=0):
    """Rectangles along one direction. Of several cuts the one counts whose halves fill their rectangles best."""
    for p in solid(shape):
        a0, a1, b0, b1 = frame(p, ux, uy)
        l, w = a1 - a0, b1 - b0
        full, best = p.area / (l * w), None
        if deep < 5 and p.area > 60 and (full < .74 or max(l, w) > most):
            for t in (.22, .36, .5, .64, .78):
                for along in (True, False):
                    if (l if along else w) < 7:
                        continue
                    half = strip(ux, uy, a0 - 1, a0 + l * t, b0 - 1, b1 + 1) if along else strip(ux, uy, a0 - 1, a1 + 1, b0 - 1, b0 + w * t)
                    x, y, score = p.intersection(half), p.difference(half), 0
                    for z in (*shapely.get_parts(x), *shapely.get_parts(y)):
                        if z.geom_type == 'Polygon' and z.area > .5:
                            c0, c1, d0, d1 = frame(z, ux, uy)
                            score += z.area * z.area / max(.1, (c1 - c0) * (d1 - d0)) / p.area
                    if best is None or score > best[0]:
                        best = score, x, y
        if best and (best[0] > full + .04 or max(l, w) > most):
            yield from cut(best[1], ux, uy, most, deep + 1)
            yield from cut(best[2], ux, uy, most, deep + 1)
        else:
            yield fit(p, ux, uy)


def bodies(job):
    """A plot as rectangles: the house on the street over its whole front, then wings and houses round the yards."""
    kind, shape, sides = job
    if sides:
        ux, uy = max(sides, key=lambda s: sum(t[2] for t in sides if t[0] * s[0] + t[1] * s[1] > .97))[:2]
        wide = sum(t[2] for t in sides if t[0] * ux + t[1] * uy > .97)
        # The street lies to the right of the side, so the house reaches to its left.
        line = min(t[4] * ux - t[3] * uy for t in sides if t[0] * ux + t[1] * uy > .97)
        a0, a1, _, b1 = frame(shape, ux, uy)
        deep = b1 - line if b1 - line < 17 else 13
        front = strip(ux, uy, a0 - 1, a1 + 1, line - 30, line + deep)
        out = []
        for p in solid(shape.intersection(front)):
            c0, c1, d0, d1 = frame(p, ux, uy)
            if p.area / max(.1, (c1 - c0) * (d1 - d0)) > .62:
                many = max(1, round((c1 - c0) / 24))
                for m in range(many):
                    piece = p if many == 1 else p.intersection(strip(ux, uy, c0 + (c1 - c0) * m / many, c0 + (c1 - c0) * (m + 1) / many, d0 - 1, d1 + 1))
                    out += [(*fit(q, ux, uy), 1) for q in solid(piece)]
            else:
                out += [(*r, 1) for r in cut(p, ux, uy, 24)]
        out += [(*r, 0) for r in cut(shape.difference(front), ux, uy, 30)]
        return wide, out
    ring = np.array(max(solid(shape), key=lambda p: p.area).exterior.coords)
    d = np.diff(ring, axis=0)
    l = np.hypot(d[:, 0], d[:, 1])
    return 0, [(*r, 0) for r in cut(shape, *(d[l.argmax()] / l.max()), 30)]


def main():
    plan = picture()
    found, street = drawn(plan)
    print(len(found), 'buildings on the plan', flush=True)
    metres = lambda ring: np.asarray(ring, float) / PIXELS * [1, -1] + [WEST, NORTH]
    plots = [(kind, shapely.make_valid(Polygon(metres(rings[0]), [metres(r) for r in rings[1:]]))) for kind, rings in found]
    traced = [(f['properties']['klassenname'], shapely.make_valid(shapely.geometry.shape(f['geometry']))) for f in json.loads(load(TRACED, 'berlin1900.json').read_text())['features']]
    known = shapely.union_all([s.buffer(1) for _, s in traced]).buffer(-3)
    shapely.prepare(known)
    names = {'gewerbliche und private Gebäude, Wohnbebauung': 'house', 'öffentliche Gebäude': 'public'}
    plots = [p for p in plots if not known.contains(p[1].representative_point())] + [(names[k], s) for k, s in traced if k in names]
    # Lines of tramways and lettering are thinner than any house.
    plots = [(k, s) for k, s in plots if s.area > 24 and 2 * s.area / s.length > 2.2]
    print(len(plots), 'plots,', sum(k != 'house' for k, _ in plots), 'public', flush=True)
    # Which sides look onto a street: looked for a few metres before them.
    jobs = []
    for kind, shape in plots:
        sides = []
        for part in solid(shape):
            ring = np.array(shapely.geometry.polygon.orient(part).exterior.coords)
            for (ax, ay), (bx, by) in zip(ring, ring[1:]):
                l = math.hypot(bx - ax, by - ay)
                if l < 1.5:
                    continue
                ux, uy = (bx - ax) / l, (by - ay) / l
                hits = 0
                for t in (.2, .4, .6, .8):
                    for off in (2.5, 4.5):
                        i, j = int((ax + ux * l * t + uy * off - WEST) * PIXELS), int((NORTH - ay - uy * l * t + ux * off) * PIXELS)
                        hits += 0 <= i < street.shape[1] and 0 <= j < street.shape[0] and street[j, i]
                if hits > 4:
                    sides.append((ux, uy, l, ax, ay))
        jobs.append((kind, shape, sides))
    tiles = [str(load(MEASURED.format(a, b), f'lod2/{a}_{b}.zip')) for a in range(WEST // 1000, WEST // 1000 + WIDE + 1) for b in range(NORTH // 1000 - HIGH, NORTH // 1000 + 1)]
    with multiprocessing.Pool(max(1, (os.cpu_count() or 2) - 1)) as pool:
        today = [h for some in pool.imap(standing, tiles) for h in some]
        cuts = pool.map(bodies, jobs, chunksize=200)
    print(len(today), 'measured houses')
    tree, out, kept = shapely.STRtree([h[0] for h in today]), [], 0
    for (kind, shape, _), (wide, parts) in zip(jobs, cuts):
        lon, lat = back.transform(shape.representative_point().x, shape.representative_point().y)
        plot = dict(kind=kind, at=[round(lon, 6), round(lat, 6)], area=round(shape.area), wide=round(wide, 1), bodies=[])
        for x, y, ux, uy, l, w, front in parts:
            if min(l, w) >= 2.4:
                lon, lat = back.transform(x, y)
                plot['bodies'].append([round(lon, 6), round(lat, 6), round(ux, 3), round(-uy, 3), round(l, 1), round(w, 1), front])
        # The same outline today, yards aside, is the same house.
        same = [today[k] for k in tree.query(shape, predicate='intersects') if today[k][0].intersection(shape).area > .75 * today[k][0].area]
        if same and shapely.union_all([h[0] for h in same]).intersection(shape).area > .72 * shape.area:
            best = max(same, key=lambda h: h[0].area)
            if 5 < best[1] < 30:
                plot['tall'], plot['rise'], kept = round(best[1], 1), round(best[2] - best[1], 1), kept + 1
        if plot['bodies']:
            out.append(plot)
    pathlib.Path(sys.argv[1], 'berlin_1910.json').write_text(json.dumps(out, separators=(',', ':')))
    print(len(out), 'plots,', sum(len(p['bodies']) for p in out), 'bodies,', kept, 'still stand')


if __name__ == '__main__':
    main()
