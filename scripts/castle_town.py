"""Build the town around a castle in 3D: python3 scripts/castle_town.py ID folder [--reach 1100] [--floors 4.5] [--skip "x,z,r x,z,r"] [--high "x,z,h x,z,h"] [--valley]

Writes src/castles/towns/ID.js, which src/castles/town.js draws: quays and shores, parks, streets, trees and the outlines of
the houses with their heights. The folder holds extracts of Overture Maps as ID_building.parquet, ID_water, ID_segment,
ID_land_use and ID_land (columns id, class, subtype, geometry, height, num_floors). The place is the `spot` of the castle's own file.
Houses whose middle lies in a circle x,z,r of --skip are left out, because the castle's file draws them by hand.
--high gives the house whose middle lies within 3 m of x,z another height, where the map names only that of its highest part.
--valley adds rivers, woods and vineyards, which src/castles/valley.js draws; --lakes counts lakes, bays and moats as rivers, for a castle by a lake.
Needs numpy, pyarrow and shapely.
"""
import argparse
import base64
import math
import re
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely.geometry import MultiPolygon, Point, Polygon
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
WIDTH = {'motorway': 14, 'trunk': 13, 'primary': 13, 'secondary': 11, 'tertiary': 9, 'residential': 7.5, 'unclassified': 7,
         'living_street': 6, 'pedestrian': 7, 'service': 4}
GREEN = {'park', 'grass', 'garden', 'cemetery', 'forest', 'recreation_ground', 'pitch', 'village_green', 'meadow', 'grave_yard'}

ap = argparse.ArgumentParser()
ap.add_argument('id')
ap.add_argument('folder', type=Path)
ap.add_argument('--reach', type=float, default=1100, help='metres of town around the castle')
ap.add_argument('--floors', type=float, default=4.5, help='usual number of floors, where the map has none')
ap.add_argument('--skip', default='')
ap.add_argument('--high', default='')
ap.add_argument('--valley', action='store_true')
ap.add_argument('--lakes', action='store_true')
a = ap.parse_args()
lon, lat = map(float, re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', (root / f'src/castles/{a.id}.js').read_text()).groups())
east = 111320 * math.cos(math.radians(lat))


def rows(kind):
    for r in pq.read_table(a.folder / f'{a.id}_{kind}.parquet').to_pylist():
        r['g'] = shapely.make_valid(shapely.transform(shapely.from_wkb(r['geometry']), lambda p: np.c_[(p[:, 0] - lon) * east, (lat - p[:, 1]) * 111320]))
        yield r


def polygons(g):
    if g.geom_type == 'Polygon':
        return [g] if not g.is_empty else []
    return [p for part in getattr(g, 'geoms', []) for p in polygons(part)]


out = []


def points(p):
    """The first point and the steps to the next ones, in decimetres."""
    q = np.round(np.asarray(p) * 10).astype(int)
    out.append(len(q))
    out.extend(np.diff(q, axis=0, prepend=[[0, 0]]).ravel().tolist())


def ring(line, close=False):
    """Rings run against the clock on the map and do not repeat their first point."""
    p = np.asarray(line.coords)[:, :2]
    if close:
        p = p[:-1]
        if line.is_ccw:  # z points south, so this turns it against the clock on the map
            p = p[::-1]
    points(p)


def areas(g, small):
    some = [p for p in polygons(g) if p.area > small]
    out.append(len(some))
    for p in some:
        holes = [h for h in p.interiors if Polygon(h).area > small / 2]
        out.append(len(holes) + 1)
        for r in (p.exterior, *holes):
            ring(r, True)


disc = Point(0, 0).buffer(a.reach + 260, 24)
water = unary_union([r['g'] for r in rows('water') if r['g'].geom_type.endswith('Polygon') and r['class'] not in ('reflecting_pool', 'swimming_pool')] or [MultiPolygon()]).intersection(disc)
water = unary_union([p for p in polygons(water.simplify(.7)) if p.area > 60])
land = disc.difference(water)
areas(land, 25)
uses = list(rows('land_use'))
green = unary_union([r['g'] for r in uses if r['class'] in GREEN] + [r['g'] for r in rows('land') if r['subtype'] == 'forest']).buffer(0).intersection(land.buffer(-.6))
areas(green.simplify(.8), 120)
roads = [(WIDTH[r['class']], g) for r in rows('segment') if r['class'] in WIDTH for g in [r['g'].intersection(disc).simplify(.6)]]
lines = [(w, p) for w, g in roads for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > 12]
out.append(len(lines))
for w, p in lines:
    out.append(int(w * 10))
    ring(p)
trees = [r['g'] for r in rows('land') if r['class'] == 'tree' and r['g'].geom_type == 'Point' and math.hypot(r['g'].x, r['g'].y) < a.reach * .75]
out.append(len(trees))
for p in trees:
    out += [int(p.x * 10), int(p.y * 10)]


def inset(p, d):
    """The same corners moved into the house by d, as src/castles/kit.js does it, or None where they would cross."""
    n, r = len(p), []
    for i in range(n):
        u, v = p[i] - p[i - 1], p[(i + 1) % n] - p[i]
        e, f = (np.array([w[1], -w[0]]) / (np.hypot(*w) or 1) for w in (u, v))
        r.append(p[i] + (e + f) * d / max(.35, 1 + e @ f))
    q = Polygon(r)
    yard = Polygon(p).exterior.is_ccw
    return q if q.is_valid and q.area > 2 and (q.contains(Polygon(p)) if yard else Polygon(p).contains(q)) and q.exterior.is_ccw == Polygon(p).exterior.is_ccw else None


skip = [tuple(map(float, s.split(','))) for s in a.skip.split()]
given = [tuple(map(float, s.split(','))) for s in a.high.split()]
houses, corners = [], 0
for r in rows('building'):
    for p in polygons(r['g']):
        c = p.centroid
        far = math.hypot(c.x, c.y)
        if far > a.reach or p.area < (25 if far < 400 else 60) or any(math.hypot(c.x - x, c.y - z) < w for x, z, w in skip):
            continue
        yards = list(p.interiors)
        p = Polygon(p.exterior).simplify(.5 if far < 350 else 1 if far < 700 else 1.8)
        if p.geom_type != 'Polygon' or p.area < 20:
            continue
        coords = np.asarray(p.exterior.coords)[:-1, :2]
        if p.exterior.is_ccw:
            coords = coords[::-1]
        box = p.minimum_rotated_rectangle.exterior.coords
        wide = min(math.dist(box[0], box[1]), math.dist(box[1], box[2]))
        high = next((h for x, z, h in given if math.hypot(c.x - x, c.y - z) < 3), 0) or r.get('height') or (r['num_floors'] * 3.3 + 3 if r.get('num_floors') else 0)
        seed = abs(hash((round(c.x), round(c.y)))) % 100 / 100
        if not high:
            high = min((a.floors + seed * 1.4 - .7) * 3.3 + 2, 4 + wide * 1.7)
        # The roof leans in by d; what is too narrow for a flat middle gets a small one.
        lean = next((d for d in (4.8, 4, 3.2, 2.4, 1.6, .8) if d < wide * .47 and high > d + 3 and inset(coords, d)), 0)
        rect = p.area / (Polygon(box).area or 1) > .86 and len(coords) < 9 and wide < 19
        rings = [np.asarray(box)[:4] if rect and lean else coords]
        # The yards of a block; its roof slopes down to them as well.
        for h in yards:
            y = Polygon(h).simplify(1 if far < 700 else 1.8)
            if y.geom_type != 'Polygon' or y.area < 60:
                continue
            c = np.asarray(y.exterior.coords)[:-1, :2]
            c = c if y.exterior.is_ccw else c[::-1]
            now = [inset(q, lean) if lean else Polygon(q) for q in rings + [c]] if not rect else [None]
            if all(now) and now[0].contains(now[-1]) and not any(now[-1].intersects(q) for q in now[1:-1]):
                rings.append(c)
        houses.append((far, high, 100 + min(60, wide * .5) if rect and lean else lean, rings))
houses.sort(key=lambda h: h[0])
out.append(len(houses))
for far, high, lean, rings in houses:
    if Polygon(rings[0]).exterior.is_ccw:
        rings[0] = rings[0][::-1]
    out += [int(high * 10), int(lean * 10), len(rings)]
    for q in rings:
        points(q)
        corners += len(q)
if a.valley:
    river = [r['g'] for r in rows('water') if r['subtype'] in ('river', 'canal', *(('lake', 'water', 'reservoir') if a.lakes else ())) and r['g'].geom_type.endswith('Polygon')]
    areas(unary_union(river or [MultiPolygon()]).intersection(disc).simplify(1.5), 1500 if a.lakes else 5000)
    woods = [r['g'] for r in rows('land') if r['subtype'] == 'forest'] + [r['g'] for r in uses if r['class'] == 'forest']
    areas(unary_union(woods or [MultiPolygon()]).intersection(land).simplify(5), 900)
    areas(unary_union([r['g'] for r in uses if r['class'] == 'vineyard'] or [MultiPolygon()]).intersection(land).simplify(4), 900)
data = np.array(out, '<i2')
(root / 'src/castles/towns').mkdir(exist_ok=True)
(root / f'src/castles/towns/{a.id}.js').write_text(
    f"// Written by scripts/castle_town.py from OpenStreetMap through Overture Maps (ODbL). See there for the order of the numbers.\nexport default '{base64.b64encode(data.tobytes()).decode()}'\n")
print(a.id, len(houses), 'houses', corners, 'corners', len(lines), 'streets', len(trees), 'trees', data.nbytes, 'bytes')
