"""Carry a measured old town further than its .dem reaches: python3 scripts/castle_wide.py rothenburg

The .dem of a castle holds houses within 325 m and fine ground within 250 m of its middle. For a larger old town this writes
src/castles/towns/<id>Wide.js, which src/castles/wide.js reads: the ground around on two grids, the measured houses beyond 325 m, the trees
beyond the fine ground, and the lanes with their free width between the houses. What belongs to the town is said by TOWNS below.
Run scripts/castle_survey.py first; the tiles and the extracts of Overture Maps lie in the same folders as there.

The file is one list of numbers, each as the difference to an earlier one in steps of 7 bits: for each grid its west, north, step, columns
and rows in metres and its heights above level 0 in decimetres; the houses as in the .dem, but in decimetres, without the closing
faces, and with one number for the first ring of a face (its length times 8, twice the kind, 1 if holes follow); the trees as x, z, height; the lanes as number of points and for each x, z and the free space to its left and right.
"""
import base64
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
import rasterio
import shapely
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import reproject
from scipy import ndimage
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from castle_survey import OFFICES, buildings

root = Path(__file__).resolve().parents[1]
# rings: the old town, in metres from its middle, x to the east and z to the south. skip: [x, z, radius] of houses that are drawn by hand.
# fine: west, north, east, south of the ground every `step` metres; far: reach of the ground every 24 m. small: leave out sheds under so many square metres.
TOWNS = {
    'rothenburg': dict(rings=['-232,-545 -205,-540 -200,-495 -120,-484 -38,-481 128,-490 240,-503 296,-505 340,-410 366,-310 364,-200 384,-100 372,-55 330,-60 306,5 268,55 215,115 118,200 126,330 124,520 155,548 145,585 110,592 90,555 -10,592 -35,596 -80,450 -74,425 -15,345 -12,330 10,262 12,225 10,160 -20,92 -62,58 -125,45 -215,-10 -300,-22 -345,-80 -350,-112 -325,-160 -300,-220 -304,-285 -288,-340 -290,-360 -318,-418 -312,-438 -240,-486'],
                       skip=[], fine=(-600, -570, 420, 630), step=6, far=1500, small=9),
    # The old town, Oberer Wöhrd and Stadtamhof.
    'regensburg': dict(rings=['-700,-370 -350,-290 60,-215 420,-110 640,-60 640,250 610,330 430,400 330,480 180,505 -60,500 -100,620 -300,620 -360,560 -420,420 -470,300 -560,280 -650,110 -700,40',
                              '-420,-460 -300,-580 -20,-385 -40,-300 -360,-345', '-230,-600 -120,-700 240,-700 500,-600 500,-500 100,-485 -110,-470'],
                       skip=[], fine=(-740, -740, 660, 640), step=10, far=1500, small=36),
}
NEAR, KNOWN = 246, 325


def packed(numbers):
    out = bytearray()
    for v in numbers:
        v = int(v)
        v = v * 2 if v >= 0 else -v * 2 - 1
        while v > 127:
            out.append(v & 127 | 128)
            v >>= 7
        out.append(v)
    return base64.b64encode(bytes(out)).decode()


def main(name):
    town = TOWNS[name]
    text = (root / f'src/castles/{name}.js').read_text()
    lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text).groups())
    zero = float(re.search(r'zero:([-\d.]+)', text)[1])
    zone, houses, land, top, _ = OFFICES[(re.search(r"office:'(\w+)'", text) or [0, 'by'])[1]]
    here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
    x, y = Transformer.from_crs(4326, zone, always_xy=True).transform(lon, lat)
    local = Transformer.from_crs(zone, here, always_xy=True)
    rings = [Polygon([tuple(map(float, p.split(','))) for p in r.split()]) for r in town['rings']]
    whole = unary_union(rings)
    spread = max(math.hypot(*p) for r in rings for p in r.exterior.coords)

    def picture(files, west, north, step, cols, rows, how):
        """Heights at the points of a grid. Columns to the east, rows to the south."""
        out = np.full((rows, cols), np.nan, 'float32')
        for file in files:
            part = np.full_like(out, np.nan)
            with rasterio.open(file) as data:
                reproject(rasterio.band(data, 1), part, src_crs=zone, dst_transform=from_origin(west - step / 2, -north + step / 2, step, step), dst_crs=here,
                          dst_nodata=np.nan, resampling=how)
            out = np.where(np.isfinite(part), part, out)
        return out

    def every(read, reach):
        """The files for a wide square: the offices name those around a place."""
        found = {}
        for a in np.arange(-reach, reach + 1, 400):
            for b in np.arange(-reach, reach + 1, 400):
                for file in read(x + a, y + b):
                    found[str(file)] = file
        return list(found.values())

    out = []
    west, north, east, south = town['fine']
    step, far = town['step'], town['far']
    ground = every(land, far)
    for w, n, s, cols, rows in ((west, north, step, (east - west) // step + 1, (south - north) // step + 1), (-far, -far, 24, far // 12 + 1, far // 12 + 1)):
        high = picture(ground, w, n, s, cols, rows, Resampling.average if s > 10 else Resampling.bilinear)
        assert np.isfinite(high).all(), 'the terrain model leaves holes'
        level = np.round((high - zero) * 10).astype(int)
        # Each height as the difference to the one before, the first of a row to the one above.
        level = np.concatenate([np.diff(level[:, :1], axis=0, prepend=0), np.diff(level, axis=1)], axis=1)
        out += [w, n, s, cols, rows, *level.ravel()]
    size = len(packed(out))

    found = []
    for faces in buildings(every(lambda a, b: houses(a, b, 10), spread), x, y, spread + 60):
        faces = [(kind, [[(lambda q: (q[0], -q[1], p[2] - zero))(local.transform(*p[:2])) for p in ring] for ring in rings_]) for kind, rings_ in faces]
        corners = [p for _, rings_ in faces for p in rings_[0]]
        a, b = (np.mean([p[i] for p in corners]) for i in (0, 1))
        foot = unary_union([shapely.make_valid(Polygon([p[:2] for p in rings_[0]])) for kind, rings_ in faces if kind == 2 and len(rings_[0]) > 2])
        found.append((a, b, foot, faces, all(math.hypot(*p[:2]) < KNOWN for p in corners) and math.hypot(a, b) < KNOWN))
    # What the .dem already has, by the same rule as in castle_survey.py.
    reach = float(re.search(r'survey:([\d.]+)', text)[1])
    more = [f for f in found if not (f[4] and math.hypot(f[0], f[1]) < reach) and whole.contains(Point(f[0], f[1])) and f[2].area > town['small']
            and not any(math.hypot(f[0] - q[0], f[1] - q[1]) < q[2] for q in town['skip'])]
    out.append(len(more))
    before = (0, 0, 0)
    for *_, faces, _ in more:
        points, body = {}, []
        faces = [f for f in faces if f[0] < 3]
        for kind, rings_ in faces:
            # One number for the kind, whether the face has holes, and the length of its outline.
            for i, ring in enumerate(rings_):
                body += [len(ring) * 8 + kind * 2 + (len(rings_) > 1), *([len(rings_)] if len(rings_) > 1 else [])] if not i else [len(ring)]
                last = 0
                for p in ring:
                    at = points.setdefault(tuple(round(v * 10) for v in p), len(points))
                    body.append(at - last)
                    last = at
        out += [len(points), len(faces)]
        for p in points:
            out += [p[i] - before[i] for i in range(3)]
            before = p
        out += body
    print(len(more), 'houses beyond the .dem', (len(packed(out)) - size) // 1024, 'KB')
    size = len(packed(out))

    # Trees: tops of what stands above the ground beside the houses, inside the town and a little around it.
    west, north, east, south = (round(v) for v in whole.buffer(60).bounds)
    cols, rows = east - west + 1, south - north + 1
    tall = picture(every(top, spread), west, north, 1, cols, rows, Resampling.max) - picture(ground, west, north, 1, cols, rows, Resampling.bilinear)
    shift = from_origin(west - .5, -north + .5, 1, 1)
    flip = [shapely.transform(f[2], lambda c: c * [1, -1]) for f in found if f[2].area > 0]
    house = rasterize([f.buffer(1.8) for f in flip], (rows, cols), transform=shift).astype(bool)
    soft = ndimage.gaussian_filter(np.where(house | ~np.isfinite(tall) | (tall > 40), 0, tall), 1.3)
    trees = []
    for i, j in np.argwhere((soft == ndimage.maximum_filter(soft, 7)) & (soft > 3)):
        a, b = j + west, i + north
        if max(abs(a), abs(b)) > NEAR:
            trees.append((a, b, round(min(28, soft[i, j] * 1.12))))
    out.append(len(trees))
    before = (0, 0)
    for a, b, h in trees:
        out += [a - before[0], b - before[1], h]
        before = a, b
    print(len(trees), 'trees', (len(packed(out)) - size) // 1024, 'KB')
    size = len(packed(out))

    # Lanes: their middle lines from the map; to each side the way to the next front, as far as such a way may be wide.
    walls = shapely.STRtree([f[2] for f in found])
    feet = [f[2] for f in found]
    globe = Transformer.from_crs(4326, here, always_xy=True)
    lanes = []
    folder = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around'))
    for row in parquet.read_table(folder / f'{name}_segment.parquet').to_pylist():
        if row['subtype'] != 'road' or row['class'] == 'steps' or (row.get('level') or 0) < 0:
            continue
        line = shapely.transform(shapely.from_wkb(row['geometry']), lambda c: np.array(globe.transform(c[:, 0], c[:, 1])).T * [1, -1])
        most = 1.1 if row['class'] in ('footway', 'path', 'track') else 2 if row['class'] in ('service', 'cycleway') else 4.6
        for part in getattr(line.intersection(whole.buffer(12)), 'geoms', [line.intersection(whole.buffer(12))]):
            if part.geom_type != 'LineString' or part.length < 4:
                continue
            part = part.simplify(.5)
            points = [part.interpolate(d) for d in np.linspace(0, part.length, max(2, round(part.length / 7) + 1))]
            lane = []
            for i, p in enumerate(points):
                a, b = points[max(0, i - 1)], points[min(len(points) - 1, i + 1)]
                l = math.hypot(b.x - a.x, b.y - a.y) or 1
                side = (b.y - a.y) / l, -(b.x - a.x) / l
                free = []
                for s in (1, -1):
                    ray = LineString([p, (p.x + side[0] * s * most * 1.7, p.y + side[1] * s * most * 1.7)])
                    hit = min((ray.intersection(feet[k]).distance(p) for k in walls.query(ray) if ray.intersects(feet[k])), default=None)
                    # A front in reach: the lane goes up to it.
                    free.append(min(most * .62, 2.6) if hit is None else max(.6, hit + .3))
                lane.append((round(p.x * 10), round(p.y * 10), round(free[0] * 10), round(free[1] * 10)))
            lanes.append(lane)
    out.append(len(lanes))
    before = (0, 0)
    for lane in lanes:
        out.append(len(lane))
        for a, b, l, r in lane:
            out += [a - before[0], b - before[1], l, r]
            before = a, b
    print(len(lanes), 'lanes', (len(packed(out)) - size) // 1024, 'KB')
    file = root / f'src/castles/towns/{name}Wide.js'
    file.write_text(f"// Written by scripts/castle_wide.py from the state's survey and OpenStreetMap through Overture Maps (ODbL). See there for the order of the numbers.\nexport default '{packed(out)}'\n")
    print(file.name, file.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for name in sys.argv[1:] or TOWNS:
        main(name)
