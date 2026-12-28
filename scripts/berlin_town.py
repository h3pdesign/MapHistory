"""Berlin around the Reichstag in 3D, about 1910 and today: python3 scripts/berlin_town.py EXTRACTS TILES

Writes src/castles/towns/reichstag.js, which src/castles/berlinTown.js draws. EXTRACTS holds berlin_water, _segment, _land and _land_use
.parquet of Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL) for 1300 m around the building. TILES holds the 1 km tiles LoD2_33_389-390_5819-5820
of Geoportal Berlin (https://gdi.berlin.de/data/a_lod2/atom/, dl-de/zero-2-0). The older city comes from Straube's plan of about 1910, which the same
office serves as a map (straubeplan, dl-de/zero-2-0): its colours tell houses, yards, streets, parks and water apart, and its dark lines one plot
from the next. The plan has no heights, so those of the houses that are gone are estimates.
Needs numpy, scipy, pillow, rasterio, pyarrow, pyproj, lxml and Shapely.
"""
import base64
import glob
import io
import math
import sys
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from PIL import Image, ImageFilter
from pyproj import Transformer
from rasterio.features import shapes
from scipy import ndimage
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).parent))
from castle_survey import buildings  # noqa: E402
from heidelberg_town import Out, parts  # noqa: E402

root = Path(__file__).resolve().parents[1]
REACH, SEEN, HALF, FINE = 620, 900, 1000, .5   # metres: houses, ground, half the side of the plan, one of its pixels
X, Y = Transformer.from_crs(4326, 25833, always_xy=True).transform(13.3762, 52.5186)
utm = Transformer.from_crs(4326, 25833, always_xy=True).transform
UNIT = .2
disc = Point(0, 0).buffer(SEEN, 24)
# The building itself with its ramps, drawn in src/castles/reichstag.js.
OWN = box(-66, -76, 52, 76)
# Here the ground of the castle itself shows the ways and lawns of today, painted after the aerial picture.
NEAR = box(-246, -246, 246, 246)
# Ground built on or built anew after 1989, as polygons in metres east and south. Houses there are not shown beside the Wall.
NEW = [box(-640, -300, -95, 0), box(-215, -240, 40, -120), Polygon([(-240, -640), (-25, -640), (45, -480), (125, -380), (175, -330), (262, -225), (262, -112), (10, -112), (40, -300), (-60, -450)]),
       box(80, 140, 330, 640), box(80, -40, 280, 80), box(110, 80, 178, 160), box(226, 80, 290, 160)]
# On the plan of 1910 monuments, ramps and huts in the park, and the gate.
BARE = [box(-372, -110, 60, 640), box(-640, 90, -300, 640), box(60, 215, 125, 312)]
OLD = [box(-360, -300, -295, -265), box(82, -30, 160, 8), box(200, 330, 250, 420)]
# Drawn by hand, or no houses at all: gate, Soviet memorial, huts and tunnels.
SKIP = [box(85, 225, 120, 305), box(-350, 150, -235, 280), box(-125, 25, -75, 70), box(-185, 90, 10, 175), box(65, 435, 240, 620), box(-640, 90, -20, 640)]
# The quarter in the bend of the Spree, cleared from 1938 on for the hall that Hitler planned. Three great houses stayed.
BEND = Polygon([(-640, -420), (30, -420), (45, -60), (-190, -60), (-640, 60)])
KEPT = [box(-480, -250, -375, -130), box(-370, -310, -290, -260), box(-470, -370, -385, -290)]


def bodies(file):
    return buildings([file], X, Y, REACH + 20)


def plan():
    out = np.zeros((int(2 * HALF / FINE),) * 2, 'u1')
    url = f'https://gdi.berlin.de/services/wms/straubeplan?service=WMS&version=1.3.0&request=GetMap&layers=straubeplan&styles=&crs=EPSG:25833&bbox={X - HALF},{Y - HALF},{X + HALF},{Y + HALF}&width={len(out)}&height={len(out)}&format=image/png'
    with urllib.request.urlopen(url, timeout=120) as answer:
        picture = Image.open(io.BytesIO(answer.read())).convert('RGB')
    a = ndimage.gaussian_filter(np.asarray(picture.filter(ImageFilter.MedianFilter(3))).astype('f4'), (.7, .7, 0))
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    kind = np.ones(r.shape, 'u1')                                 # houses in olive and brown
    kind[(r - g > 11.5) & (r - b > 48) & (r > 185)] = 2           # streets in yellow
    kind[(r > 226) & (b > 188)] = 0                               # yards in cream
    kind[(g - r > 1.5) & (g > 150)] = 3                           # parks in green
    kind[(g - r > 1.5) & (g > 120) & (b > r - 4)] = 4             # water in blue
    kind[(b > g - 9) & (abs(r - g) < 12) & (r - g > 2) & (r > 150) & (kind != 0)] = 5   # railways in violet
    grey = np.asarray(picture.convert('L')).astype('f4')
    line = ndimage.gaussian_filter(grey, .6) < ndimage.median_filter(grey, 13) - 22
    return kind, line


def areas(mask, grow=0):
    found = [Polygon(s['coordinates'][0], s['coordinates'][1:]) for s, v in shapes(mask.astype('u1'), mask, connectivity=4) if v]
    return [shapely.transform(p, lambda q: q * FINE - HALF) for p in found]


def smooth(p, by):
    """A plan has no steps: outline without the corners of the pixels."""
    q = p.buffer(.35, join_style='mitre').buffer(-.35, join_style='mitre').simplify(by)
    return max(parts(q), key=lambda g: g.area, default=None)


def lean(p, high, most=4.4):
    """How far a roof slopes inwards: as far as the outline allows."""
    whole = Polygon(p.exterior)
    for d in (4.4, 3.4, 2.4, 1.6):
        if d <= most and high > d + 4 and not p.buffer(-d - .3).is_empty and p.buffer(-d - .3).area > 1:
            ring = inset(np.asarray(whole.exterior.coords)[:-1], d)
            if ring is not None and whole.contains(ring) and all(inset_ok(h, d, ring) for h in p.interiors):
                return d
    return 0


def inset(c, d):
    """The corners moved to the left of their line, as grow() in src/castles/kit.js does it."""
    n, r, on = len(c), [], Polygon(c).exterior.is_ccw
    for i in range(n):
        u, v = c[i] - c[i - 1], c[(i + 1) % n] - c[i]
        e, f = (np.array([-w[1], w[0]]) / (np.hypot(*w) or 1) for w in (u, v))
        r.append(c[i] + (e + f) * d / max(.35, 1 + e @ f) * (1 if on else -1))
    q = Polygon(r)
    return q if q.is_valid and q.area > 1 and q.exterior.is_ccw == on else None


def inset_ok(hole, d, ring):
    q = inset(np.asarray(hole.coords)[:-1], -d)
    return q is not None and ring.contains(q)


def main(extracts, tiles):
    out = Out()
    kind, line = plan()
    chance = np.random.default_rng(1894)

    # ---- the houses of about 1910, plot by plot
    built = ndimage.binary_opening(kind == 1, np.ones((5, 5)))
    built = ndimage.binary_closing(built, np.ones((3, 3)))
    seeds, count = ndimage.label(ndimage.binary_opening(built & ~line, np.ones((3, 3))))
    small = np.isin(seeds, np.flatnonzero(np.bincount(seeds.ravel()) < 28 / FINE ** 2))
    seeds[small] = 0
    near = ndimage.distance_transform_edt(seeds == 0, return_distances=False, return_indices=True)
    plots = np.where(built, seeds[tuple(near)], 0).astype('i4')
    old, held = [], shapely.MultiPolygon()
    for s, v in shapes(plots, plots > 0, connectivity=4):
        p = shapely.transform(Polygon(s['coordinates'][0], s['coordinates'][1:]), lambda q: q * FINE - HALF)
        c = p.centroid
        away = math.hypot(c.x, c.y)
        if away > REACH or p.area < 40 or p.intersects(OWN) or any(q.contains(c) for q in BARE):
            continue
        p = Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 22])
        p = smooth(p, 1.1 if away < 330 else 1.9)
        # Lines that the plan prints wide, and letters.
        if p is None or p.area < (40 if away < 330 else 75) or p.buffer(-1.6).area < .12 * p.area or p.length ** 2 / p.area > 260:
            continue
        old.append(p)
    print(len(old), 'houses of about 1910')

    def read(layer):
        for r in pq.read_table(f'{extracts}/berlin_{layer}.parquet').to_pylist():
            g = shapely.make_valid(shapely.transform(shapely.from_wkb(r['geometry']), lambda q: np.stack([(e := utm(q[:, 0], q[:, 1]))[0] - X, Y - e[1]], 1)))
            if g.intersects(disc):
                yield (r['names'] or {}).get('primary'), r['subtype'], r['class'], g

    wet = [(n, k, g) for n, k, _, g in read('water') if g.geom_type.endswith('Polygon')]
    river = unary_union([g for n, k, g in wet if g.area > 9000]).intersection(disc)
    river = [p for p in parts(river.buffer(.5).simplify(.8)) if p.area > 3000]
    water = unary_union(river)
    land = [p for p in parts(disc.difference(water)) if p.area > 60]
    dry = unary_union(land)

    # ---- the houses of today, body by body
    now, stands = [], unary_union(old)
    with ProcessPoolExecutor() as pool:
        found = list(pool.map(bodies, sorted(glob.glob(f'{tiles}/LoD2_33_*.xml'))))
    for all_ in found:
        for body in all_:
            foot = unary_union([shapely.make_valid(Polygon([(q[0] - X, Y - q[1]) for q in rings[0]], [[(q[0] - X, Y - q[1]) for q in h] for h in rings[1:]])) for k, rings in body if k == 2])
            tops = [rings[0] for k, rings in body if k == 0]
            low, high = min(q[2] for _, rings in body for q in rings[0]), max((q[2] for r in tops for q in r), default=0)
            eaves = min((q[2] for r in tops for q in r), default=0)
            for p in parts(foot):
                c = p.representative_point()
                if p.area < (30 if math.hypot(c.x, c.y) < 330 else 75) or high - low < 3 or p.intersects(OWN) and p.intersection(OWN).area > .3 * p.area or any(q.contains(c) for q in SKIP):
                    continue
                away = math.hypot(c.x, c.y)
                was = any(q.contains(c) for q in OLD) or not any(q.contains(c) for q in NEW) and p.intersection(stands).area > .5 * p.area
                q = smooth(Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 25]), .4 if away < 330 else .8)
                if q is None or away > REACH:
                    continue
                slope = high - eaves
                # What spans the river stands on no ground: the bridge between the houses of parliament.
                over = q.intersection(water)
                for part, flag in ((q.difference(water), int(was)), (over, 2)) if over.area > 60 else ((q, int(was)),):
                    for g in parts(part):
                        if g.area > 30:
                            now.append((shapely.geometry.polygon.orient(g), high - low, min(4.4, max(1.6, slope * .7)) if slope > 2.2 and flag < 2 else 0, flag))
    print(len(now), 'houses of today,', sum(h[3] == 1 for h in now), 'of them old')

    def houses(all_):
        all_ = sorted(all_, key=lambda h: (round(h[0].centroid.x / 60), h[0].centroid.y))
        out.add(len(all_))
        x = z = 0
        for p, high, slope, flag in all_:
            p = shapely.geometry.polygon.orient(p, -1)
            rings = [np.asarray(r.coords)[:-1] for r in (p.exterior, *p.interiors)]
            a, b = np.round(rings[0][0] / UNIT)
            out.add(high / UNIT, slope / UNIT, flag, len(rings), a - x, b - z)
            x, z = a, b
            for r in rings:
                out.ring(r - np.array([x, z]) * UNIT, UNIT)

    houses([(p, h, lean(p, h), 0 if not BEND.contains(p.centroid) or any(q.contains(p.centroid) for q in KEPT) else 1)
            for p in old for h in [min(4 + 1.5 * math.sqrt(p.area), (17.5 if p.area > 150 else 14)) + chance.uniform(-1.6, 1.9)]])
    houses([(p, h, lean(p, h, s) if s else 0, w) for p, h, s, w in now])

    # ---- the ground: river, then parks and ponds of about 1910, then parks, ponds and streets of today

    def lids(g, small, by):
        out.areas([q for p in parts(g) for q in [smooth(Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > small / 2]), by)] if q is not None and q.area > small], .2)

    out.areas(river, .2)
    lids(dry.difference(OWN), 60, .3)
    lids(dry.difference(NEAR), 60, .3)
    clean = lambda k: unary_union(areas(ndimage.binary_opening(ndimage.binary_closing(kind == k, np.ones((5, 5))), np.ones((5, 5)))))
    # Königsplatz and the beds before the west front are drawn by hand in reichstagGarden.js.
    garden = unary_union([Point(-272, -7).buffer(96), box(-168, -72, -62, 68)])
    parks, pools = clean(3).intersection(dry.buffer(-3)).difference(garden), clean(4).intersection(dry.buffer(-6)).difference(garden)
    lids(parks.difference(pools).difference(OWN), 90, 1.4)
    lids(pools, 60, .8)
    GREEN = {'park', 'grass', 'garden', 'forest', 'recreation_ground', 'village_green', 'meadow', 'pitch'}
    ways = {'primary': 13, 'secondary': 12, 'tertiary': 10, 'residential': 8, 'unclassified': 8, 'living_street': 7, 'pedestrian': 6, 'service': 4, 'footway': 2.4, 'path': 2.4, 'cycleway': 2.4}
    lines = [(c, g) for _, k, c, g in read('segment') if k == 'road' and c in ways]
    today = unary_union([g for _, _, c, g in read('land_use') if c in GREEN and g.geom_type.endswith('Polygon')] + [g for _, _, c, g in read('land') if c in GREEN | {'wood', 'scrub'} and g.geom_type.endswith('Polygon')])
    roads = unary_union([g.buffer(ways[c] / 2) for c, g in lines if ways[c] > 5])
    paths = unary_union([g.buffer(ways[c] / 2) for c, g in lines if ways[c] < 5])
    ponds = unary_union([g for n, k, g in wet if 60 < g.area <= 9000]).intersection(dry)
    lids(today.intersection(dry.buffer(-2)).difference(roads).difference(paths).difference(ponds).difference(NEAR), 90, .8)
    lids(ponds, 60, .6)
    lids(roads.intersection(dry).difference(NEAR), 40, .5)
    # The bridges then and now: streets over the river.
    for g in (clean(2), unary_union([g.buffer(ways[c] / 2 + 1.5, cap_style='flat') for c, g in lines if ways[c] > 5])):
        lids(g.intersection(water.buffer(2)).intersection(disc).buffer(-3).buffer(3), 150, .7)
    text = base64.b64encode(bytes(out.all)).decode()
    (root / 'src/castles/towns/reichstag.js').write_text("// Written by scripts/berlin_town.py. Houses of today and Straube's plan from Geoportal Berlin, river, parks and streets of today from OpenStreetMap.\nexport default '" + text + "'\n")
    print(len(text) // 1024, 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
