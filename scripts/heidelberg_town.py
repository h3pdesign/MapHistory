"""The old town below Heidelberg Castle in 3D: python3 scripts/heidelberg_town.py EXTRACTS TILES

Writes src/castles/towns/heidelberg.js, which src/castles/heidelbergTown.js draws. EXTRACTS holds heidelberg_segment, _water and _land
.parquet of Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL) for 8.654,49.381,8.746,49.441. TILES holds the 1 km tiles E 477-481,
N 5471-5475 of LGL Baden-Württemberg (opengeodata.lgl-bw.de, dl-de/by-2-0): LoD2_32_*.gml and dgm1_32_*.xyz.
The lines of the walls and the ground of the town come from data/plans/heidelbergcity.txt.

Measured: ground, river, and the roofs of the houses of today. The town before 1693 is made up: narrow houses with their gables to
the lanes, set along the streets that are old. Needs numpy, pyarrow, pyproj, rasterio and Shapely.
"""
import base64
import glob
import math
import random
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from pyproj import Transformer
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).parent))
root = Path(__file__).resolve().parents[1]
LON, LAT, ZERO = 8.7153, 49.4106, 195
HERE = f'+proj=aeqd +lat_0={LAT} +lon_0={LON} +units=m +datum=WGS84'
utm = Transformer.from_crs(25832, HERE, always_xy=True).transform
back = Transformer.from_crs(HERE, 25832, always_xy=True).transform
degrees = Transformer.from_crs(4326, HERE, always_xy=True).transform
RIVER = -89.6             # its level below the Karlstor weir
UNIT = .2                 # metres of one step in the file
GRID, WEST, NORTH, WIDE, DEEP = 20, -1720, -900, 140, 72   # the ground: step, first corner, columns, rows
SURVEY = 190              # metres round the castle whose houses the .dem holds, see src/castles/heidelberg.js


def local(x, y):
    e, n = utm(x, y)
    return e, -n


def plan():
    """The areas and lines of the 2D plan by English name and kind, in metres round the castle."""
    out = {}
    for line in (root / 'data/plans/heidelbergcity.txt').read_text().splitlines():
        part = line.split('|')
        if len(part) < 8 or not part[7].startswith(('poly:', 'line:')) or '+' in part[7]:
            continue
        points = [degrees(*map(float, p.split(','))) for p in part[7].split(' - ')[0][5:].split()]
        out.setdefault((part[0], part[2], part[5]), []).append([(x, -y) for x, y in points])
    return out


def bodies(file):
    from castle_survey import buildings
    x, y = back(-600, 100)
    return buildings([file], x, y, 1750)


def parts(g):
    return [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and not p.is_empty]


class Out:
    """Numbers of any size as bytes: seven bits each, the sign in the lowest one."""
    def __init__(self):
        self.all = bytearray()

    def add(self, *numbers):
        for v in numbers:
            v = int(round(v))
            v = v * 2 if v >= 0 else -v * 2 - 1
            while v > 127:
                self.all.append(v & 127 | 128)
                v >>= 7
            self.all.append(v)

    def ring(self, points, unit):
        x = z = 0
        self.add(len(points))
        for p in points:
            a, b = round(p[0] / unit), round(p[1] / unit)
            self.add(a - x, b - z)
            x, z = a, b

    def areas(self, polygons, unit):
        self.add(len(polygons))
        for p in polygons:
            rings = [p.exterior, *p.interiors]
            self.add(len(rings))
            for r in rings:
                self.ring(r.coords[:-1], unit)


def ground(folder):
    import rasterio
    x, z = np.meshgrid(WEST + np.arange(WIDE) * GRID, NORTH + np.arange(DEEP) * GRID)
    gx, gy = back(x, -z)
    out = np.full(x.shape, np.nan)
    for f in glob.glob(f'{folder}/dgm1_32_*.xyz'):
        with rasterio.open(f) as d:
            c, r = ~d.transform * (gx, gy)
            c, r = np.floor(c).astype(int), np.floor(r).astype(int)
            on = (c >= 3) & (r >= 3) & (c < d.width - 3) & (r < d.height - 3)
            if on.any():
                b = d.read(1)
                out[on] = np.mean([b[r[on] + i, c[on] + j] for i in (-3, 0, 3) for j in (-3, 0, 3)], axis=0)
    # Rims of the tiles: the nearest known place.
    from scipy.ndimage import distance_transform_edt
    at = distance_transform_edt(np.isnan(out), return_distances=False, return_indices=True)
    return out[tuple(at)] - ZERO


def main(extracts, tiles):
    random.seed(1693)
    out, p = Out(), plan()
    first = lambda *k: Polygon(p[k][0]).buffer(0)
    inner, outer, east = first('g', '1196', '-'), first('g', '1392', '-'), first('g', '1300', '-')
    town = unary_union([inner, outer, east])
    def read(layer):
        for r in pq.read_table(f'{extracts}/heidelberg_{layer}.parquet').to_pylist():
            yield (r['names'] or {}).get('primary'), r['subtype'], r['class'], shapely.transform(shapely.from_wkb(r['geometry']), lambda q: np.stack([(v := degrees(q[:, 0], q[:, 1]))[0], -v[1]], 1))

    view = box(-2100, -1400, 1430, 1400)
    river = [g for _, kind, _, w in read('water') if kind == 'river' and w.geom_type == 'Polygon' and w.area > 1e5 for g in parts(w.intersection(view)) if g.area > 3e4]
    river.sort(key=lambda g: g.centroid.x)
    water = unary_union(river)
    high = ground(tiles)
    # The scan sees the surface of the river; its bed lies lower.
    bed = shapely.contains_xy(water.buffer(-3), *np.meshgrid(WEST + np.arange(WIDE) * GRID, NORTH + np.arange(DEEP) * GRID))
    high[bed] = np.minimum(high[bed], RIVER - 2)
    out.add(GRID, WEST, NORTH, WIDE, DEEP)
    last = 0
    for v in np.round(high / UNIT).astype(int).ravel():
        out.add(v - last)
        last = v

    def level(x, z):
        i, j = min(WIDE - 2, max(0, (x - WEST) / GRID)), min(DEEP - 2, max(0, (z - NORTH) / GRID))
        a, b, i, j = i % 1, j % 1, int(i), int(j)
        return (high[j, i] * (1 - a) + high[j, i + 1] * a) * (1 - b) + (high[j + 1, i] * (1 - a) + high[j + 1, i + 1] * a) * b

    out.areas([Polygon(g.simplify(1.2).exterior) for g in river], .5)
    woods = unary_union([w.buffer(0) for _, kind, _, w in read('land') if kind == 'forest' and w.geom_type.endswith('Polygon')]).intersection(box(-1430, -1430, 1430, 1430))
    # Gardens and houses climb the slopes above the river; the wood begins behind them.
    woods = woods.difference(water.buffer(25)).difference(town.buffer(12)).buffer(-8).buffer(8).simplify(9)
    out.areas([g for g in parts(woods) if g.area > 3000], 1)

    # ---- the houses of today, roof by roof
    houses = []
    with ProcessPoolExecutor() as pool:
        for found in pool.map(bodies, sorted(glob.glob(f'{tiles}/LoD2_32_*.gml'))):
            for body in found:
                roofs = [[(*local(q[0], q[1]), q[2] - ZERO) for q in rings[0]] for kind, rings in body if kind == 0]
                foot = shapely.make_valid(unary_union([shapely.make_valid(Polygon([local(q[0], q[1]) for q in rings[0]])) for kind, rings in body if kind == 2]))
                if not foot.is_empty and roofs and foot.area > 55:
                    houses.append((foot, roofs, min(q[2] for kind, rings in body for q in rings[0]) - ZERO))
    print(len(houses), 'houses measured')
    slope = Polygon([(-600, 100), (-190, -60), (-120, 30), (-190, 170), (-420, 260), (-600, 190)])
    old = town.buffer(6).union(slope)
    # Large blocks are of the 19th and 20th centuries, but for these.
    KEEP = [(8.70520, 49.41277), (8.70620, 49.41131), (8.70811, 49.40964), (8.71174, 49.41225), (8.70337, 49.41176), (8.71134, 49.41175), (8.71206, 49.41165), (8.71081, 49.41076)]
    keep = [Point(*(lambda e, n: (e, -n))(*degrees(*q))) for q in KEEP]
    # Drawn by hand: churches, Karlstor and the gate of the bridge.
    HAND = [(8.70966, 49.41210), (8.70770, 49.41091), (8.70606, 49.40932), (8.70201, 49.41087), (8.70959, 49.41332), (8.7178, 49.41412)]
    hand = [Point(*(lambda e, n: (e, -n))(*degrees(*q))).buffer(9) for q in HAND]
    groups, plain = {'old': [], 'near': [], 'late': []}, []
    tree = shapely.STRtree([h[0] for h in houses])
    for i, (foot, roofs, base) in enumerate(houses):
        c = foot.representative_point()
        if any(foot.intersects(h) for h in hand[:4]) or foot.distance(hand[4]) < 1 or foot.distance(hand[5]) < 1 or c.distance(Point(0, 0)) < 110 and not old.contains(c):
            continue
        near = math.hypot(*np.mean([q[:2] for r in roofs for q in r], axis=0)) < SURVEY + 4
        if old.contains(c):
            size = foot.area
            late = size > 620 and not any(foot.buffer(2).contains(q) for q in keep)
            groups['near' if near else 'late' if late else 'old'].append((i, foot, roofs, base))
        elif not near and foot.area > 90 and math.hypot(c.x, c.y) < 1500:
            plain.append((foot, roofs, base))

    def walls(i, roofs):
        """The edges of the roofs that need a wall below them: the outer ones, but for walls that the next house hides."""
        points, faces, count = {}, [], {}
        for r in roofs:
            ids = []
            for q in r:
                key = tuple(round(v / UNIT) for v in q)
                n = points.setdefault(key, len(points))
                if not ids or ids[-1] != n:
                    ids.append(n)
            if len(ids) > 1 and ids[0] == ids[-1]:
                ids.pop()
            if len(set(ids)) > 2:
                faces.append(ids)
                for a, b in zip(ids, ids[1:] + ids[:1]):
                    count[a, b] = 1
        at, edges = list(points), []
        for a, b in count:
            if (b, a) in count:
                continue
            (x0, z0, y0), (x1, z1, y1) = at[a], at[b]
            length = math.hypot(x1 - x0, z1 - z0) * UNIT
            if length < .3:
                continue
            mx, mz = (x0 + x1) / 2 * UNIT, (z0 + z1) / 2 * UNIT
            hidden = 0
            for s in (-1, 1):
                q = Point(mx - (z1 - z0) * UNIT / length * .5 * s, mz + (x1 - x0) * UNIT / length * .5 * s)
                for n in tree.query(q):
                    if n != i and houses[n][0].contains(q) and min(v[2] for r in houses[n][1] for v in r) > max(y0, y1) * UNIT - 1.2:
                        hidden = 1
            if not hidden:
                edges.append((a, b))
        return at, faces, edges

    for name in ('old', 'near', 'late'):
        group = groups[name]
        out.add(len(group))
        tris = 0
        lx = lz = 0
        for i, foot, roofs, base in group:
            at, faces, edges = walls(i, roofs)
            x, z = at[0][:2]
            out.add(x - lx, z - lz, base / UNIT, len(at))
            lx, lz = x, z
            a = (x, z, round(base / UNIT))
            for q in at:
                out.add(*(v - w for v, w in zip(q, a)))
                a = q
            out.add(len(faces))
            for f in faces:
                out.add(len(f), *f)
            out.add(len(edges))
            for e in edges:
                out.add(*e)
            tris += sum(len(f) - 2 for f in faces) + 2 * len(edges)
        print(name, len(group), 'houses', tris, 'triangles', len(out.all), 'bytes so far')

    def simple(all_):
        """Plain houses: a rectangle with a saddle roof along its first side."""
        out.add(len(all_))
        lx = lz = 0
        for x, z, long, wide, turn, eaves, rise, foot in sorted(all_, key=lambda h: (round(h[0] / 40), h[1])):
            a, b = round(x / UNIT), round(z / UNIT)
            out.add(a - lx, b - lz, long / UNIT, wide / UNIT, turn, eaves / UNIT, rise / UNIT, foot / UNIT)
            lx, lz = a, b

    def frame(g):
        r = g.minimum_rotated_rectangle
        q = list(r.exterior.coords)
        a, b = math.dist(q[0], q[1]), math.dist(q[1], q[2])
        if a < b:
            q, a, b = q[1:] + q[1:2], b, a
        return r.centroid.x, r.centroid.y, a, b, round(math.degrees(math.atan2(q[1][0] - q[0][0], -(q[1][1] - q[0][1])))) % 180

    rest = []
    for foot, roofs, base in plain:
        x, z, a, b, turn = frame(foot)
        fill = foot.area / (a * b)
        top, low = max(q[2] for r in roofs for q in r), min(q[2] for r in roofs for q in r)
        if a * b < 40:
            continue
        rise = min(top - low, b * .55)
        rest.append((x, z, a * fill ** .5, b * fill ** .5, turn, top - rise - base, rise, base))

    # ---- the town before 1693
    LATE = {'Neckarstaden', 'Am Hackteufel', 'Friedrich-Ebert-Anlage', 'Neue Schlossstraße', 'Sofienstraße', 'Friedrich-Ebert-Platz', 'Anna-Blum-Platz', 'Universitätsplatz', 'Marktplatz', 'Kornmarkt', 'Karlsplatz', 'Marstallhof', 'Neckarmünzplatz', 'Kurfürsten-Anlage', 'Am Karlstor'}
    lanes = [(n, g) for n, kind, c, g in read('segment') if kind == 'road' and n and n not in LATE and c not in ('steps', 'cycleway', 'footway', 'path', 'track') and g.intersects(old)]
    streets = unary_union([g.buffer(3.6 if n == 'Hauptstraße' else 2.3, cap_style='flat') for n, g in lanes])
    here = lambda s: Polygon([(lambda e, n: (e, -n))(*degrees(*map(float, q.split(',')))) for q in s.split()])
    # Left free: market places, churches, monasteries, the Marstall and its yard.
    free = unary_union([*[h.buffer(16) for h in hand[:4]],
                        here('8.7100,49.4119 8.7108,49.4120 8.7107,49.4123 8.7100,49.4122'), here('8.7113,49.4118 8.7117,49.4119 8.7116,49.4122 8.7112,49.4121'),
                        here('8.7036,49.4123 8.7055,49.4124 8.7056,49.4133 8.7038,49.4131'),
                        *[Polygon(q).buffer(4) for k in p if k[0] == 't' for q in p[k]]])
    river_wall = 7
    simple_groups = []
    for zone, share, name in ((inner, .97, 'core'), (outer.difference(inner), .36, 'suburb'), (east, .8, 'east')):
        limit = zone.buffer(-5).difference(water.buffer(river_wall)).difference(streets).difference(free)
        got, taken = [], []

        def place(x, z, long, wide, turn, low, floors, sure=False):
            a = math.radians(turn)
            u, v = (math.sin(a), -math.cos(a)), (math.cos(a), math.sin(a))
            q = Polygon([(x + u[0] * long / 2 * i + v[0] * wide / 2 * j, z + u[1] * long / 2 * i + v[1] * wide / 2 * j) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
            if not limit.contains(q.buffer(-.4)) or any(abs(x - o.centroid.x) < 22 and abs(z - o.centroid.y) < 22 and o.intersection(q).area > 1.5 for o in taken):
                return False
            foot = min(level(*c) for c in q.exterior.coords)
            if max(level(*c) for c in q.exterior.coords) - foot > 7:
                return False
            taken.append(q)
            got.append((x, z, long, wide, round(turn) % 360, low + 2.9 * floors, wide * .5 * random.uniform(1.15, 1.5), foot))
            return True

        for n, g in sorted(lanes, key=lambda s: (s[0] != 'Hauptstraße', s[0] not in ('Untere Straße', 'Steingasse', 'Plöck'), -s[1].length)):
            main_ = n == 'Hauptstraße'
            for line in shapely.get_parts(g.intersection(zone)):
                if line.geom_type != 'LineString' or line.length < 8:
                    continue
                for side in (-1, 1):
                    s = random.uniform(0, 3)
                    while s < line.length - 4:
                        wide = random.uniform(7.2, 10.5) if main_ else random.uniform(5.8, 8.8)
                        long = random.uniform(12, 18) if main_ else random.uniform(9, 14)
                        a, b = line.interpolate(s), line.interpolate(min(line.length, s + wide))
                        d = math.dist(a.coords[0], b.coords[0]) or 1
                        nx, nz = -(b.y - a.y) / d * side, (b.x - a.x) / d * side
                        off = (3.7 if main_ else 2.4) + long / 2
                        cx, cz = (a.x + b.x) / 2 + nx * off, (a.y + b.y) / 2 + nz * off
                        if random.random() < share and place(cx, cz, long, wide - .15, math.degrees(math.atan2(nx, -nz)), 1.2 if main_ else .6, random.choice((2, 3, 3)) if main_ else random.choice((2, 2, 3))):
                            s += wide
                        else:
                            s += 2.5
        # Sheds and back houses in the yards.
        w, n_, e, s_ = zone.bounds
        for _ in range(int(zone.area / (75 if name == 'core' else 420))):
            place(random.uniform(w, e), random.uniform(n_, s_), random.uniform(6, 10), random.uniform(4.5, 6), random.choice((78, 168)) + random.uniform(-4, 4), .4, random.choice((1, 1, 2)))
        print(name, len(got), 'made up')
        simple_groups.append(got)
    for g in (*simple_groups, rest):
        simple(g)
    # The walls, with the height of the ground at every corner.
    lines = [p['w', y, n] for y, n in (('1235', 'Town wall'), ('1235', '-'), ('1392', 'Wall of the extension'), ('1392', '-'))]
    for all_ in ((*lines[0], *lines[1]), (*lines[2], *lines[3])):
        out.add(len(all_))
        for q in all_:
            out.ring(q, UNIT)
    text = base64.b64encode(bytes(out.all)).decode()
    (root / 'src/castles/towns/heidelberg.js').write_text("// Written by scripts/heidelberg_town.py. Houses and ground from LGL Baden-Württemberg, river and woods from OpenStreetMap.\nexport default '" + text + "'\n")
    print(len(rest), 'houses beyond the old town;', len(text) // 1024, 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
