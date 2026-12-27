"""Build the houses, trees and extra buildings of a city in 3D: python3 scripts/cityhouses.py SOURCES paris

For cities whose houses stand along known streets, as in the bird's-eye view of Paris. Rome and Athens fill their free
ground in the browser instead (houses() in src/cityModel.js).

Reads data/plans/<city>-town.txt, which explains its own lines, the plan in public/plans/<city>.json, the ground and the
monuments in src/<city>3d.js, and the extracts of scripts/plans.py in SOURCES. Run scripts/city3d.py first.
Writes public/plans/<city>-town.json with
  items  buildings, squares, gardens and roads that the plan leaves out, in the form of a plan
  roofs  the roofs of monuments, by English name: [corners, triangles]. A corner is x and z in decimetres from the middle of the
         ground, and how far it lies from the eaves
and public/plans/<city>-town.dem, two lists of little-endian numbers, each after its length in 32 bits:
  houses 10 bytes: x and z in quarter metres from the middle (16 bits), direction (256 for half a turn), length, width and height
         in eighths of a metre, first and last year counted in twos from 1400 (255: none)
         With an old map (see known()) the highest bit of the length is set and a house has 12 bytes: how high its roof rises in
         eighths of a metre (255: unknown), and what is known of it, an index of `known` in the city's file
  trees  8 bytes: x and z, height in eighths of a metre, first and last year, and 0
Needs what scripts/plans.py needs, and node.

Where a survey shows the houses ("vasserot" in the text file), each stands on its own ground: SOURCES/vasserot holds BATI and
VASSEROT_VOIES as shapefiles from https://purl.stanford.edu/kk239hv5615 and https://purl.stanford.edu/db591kz1574 (ALPAGE, ODbL),
which also need pyshp and pyproj. Elsewhere each street gets a row of narrow houses on both sides, most with a wing or a second
house in the yard behind. Those are invented; only the streets, squares and the outline of the settled ground are known.

A city with `timed` in its file, so far Dresden, grows and is built anew within its years: each monument, street and rampart
clears the houses on its ground when it comes, and gives the ground free when it goes. See quarters().
"""
import json
import math
import pathlib
import re
import subprocess
import sys

import numpy as np
import shapely
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

import plans

SOURCES = sys.argv[1] if len(sys.argv) > 1 else ''

root = plans.root
METRES = plans.METRES
NONE = 255


def year(value, last=False):
    if value is None:
        return NONE if last else 0
    return int(np.clip((value - 1400) // 2, 0, 254))


class Town:
    def __init__(self, name):
        self.name = name
        script = f"import('./src/{name}3d.js').then(m=>console.log(JSON.stringify(m.{name}3d)))"
        self.city = json.loads(subprocess.run(['node', '-e', script], cwd=root, capture_output=True, check=True, text=True).stdout)
        g = self.city['ground']
        self.lon0, self.lat0 = (g['west'] + g['east']) / 2, (g['south'] + g['north']) / 2
        self.k = math.cos(math.radians(self.lat0)) * METRES
        self.x1, self.z1 = (g['east'] - self.lon0) * self.k, (g['north'] - self.lat0) * METRES
        self.plan = plans.City(name)
        self.random = np.random.default_rng(1700)
        self.items, self.shapes, self.streets, self.zones, self.rows, self.surveyed, self.blocks = [], [], [], [], [], [], []
        self.sheet = None

    def flat(self, shape):
        """Degrees to metres from the middle, x to the east and z to the south."""
        return affinity.affine_transform(shape, [self.k, 0, 0, -METRES, -self.lon0 * self.k, self.lat0 * METRES])

    def part(self, text):
        if not text.startswith('bed:'):
            return self.plan.part(text)
        # Garden beds in rows, with paths between them.
        lon, lat, long, wide, azimuth, along, across = map(float, text[4:].split(','))
        beds, dl, dw = [], long / along, wide / across
        for i in range(int(along)):
            for j in range(int(across)):
                a, b = -long / 2 + i * dl, -wide / 2 + j * dw
                beds.append(shapely.box(b + 2.5, a + 2.5, b + dw - 2.5, a + dl - 2.5))
        return self.plan.lay(shapely.MultiPolygon(beds), (lon, lat), azimuth)

    def read(self):
        """The plan and the lines of the town, all as (kind, rank, first, last, name, shape in metres)."""
        data = json.loads((root / f'public/plans/{self.name}.json').read_text())
        for kind, rank, first, last, _, name, _, lon, lat, _, areas, lines, *_ in data['items']:
            rings = [np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6 for r in areas]
            shape = shapely.GeometryCollection()
            for r in rings:
                shape = shape.symmetric_difference(shapely.make_valid(Polygon(r)))
            ways = [LineString(np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6) for r in lines if len(r) > 2]
            self.shapes.append((kind, rank, first, last, name, self.flat(shape if areas else unary_union(ways) if ways else Point(lon, lat))))
        for number, line in enumerate((root / f'data/plans/{self.name}-town.txt').read_text().splitlines(), 1):
            if not line or line[0] == '#':
                continue
            fields = line.split('|')
            if len(fields) != 8:
                raise SystemExit(f'line {number}: {len(fields)} fields')
            kind, rank, first, last, sure, english, german, text = fields
            if text == 'sheet':
                self.sheet = json.loads(pathlib.Path(f'{SOURCES}/{self.name}_1938.json').read_text())
                continue
            if text == 'vasserot':
                self.survey()
                continue
            shapes = [self.part(p) for p in text.strip().split('+')]
            first, last = (int(v) if v else None for v in (first, last))
            whole = self.flat(unary_union(shapes))
            if self.city.get('timed') and kind in 'BC':
                self.blocks.append((kind, whole, int(rank or 0) / 9, first, last, float(english or 0), german))
            elif kind == 'S':
                self.streets.append(whole)
            elif kind == 'Z':
                self.zones.append((whole, int(rank) / 9, first, last, german == 'roads'))
            elif kind == 'T':
                self.rows.append((whole, english, first, last))
            else:
                self.items.append(plans.entry(kind, int(rank or 3), [first, last], {'': 0, '~': 1, '?': 2}[sure], english, german, shapes))
                self.shapes.append((kind, int(rank or 3), first, last, '' if english == '-' else english, whole))

    def survey(self):
        """Streets, houses and yards of the plans that Vasserot drew of every block from 1810 to 1836."""
        import shapefile
        from pyproj import Transformer
        turn = Transformer.from_crs(27561, 4326, always_xy=True)

        def layer(name):
            reader = shapefile.Reader(f'{SOURCES}/vasserot/{name}', encoding='latin-1')
            for row in reader.iterShapeRecords():
                shape = shapely.transform(shapely.geometry.shape(row.shape.__geo_interface__), lambda c: np.column_stack(turn.transform(c[:, 0], c[:, 1])))
                yield row.record, self.flat(shape)
        # The road along the wall of 1785 is left out.
        self.streets += [shape for row, shape in layer('VASSEROT_VOIES') if not re.search('Extérieur|Ronde', row['NOM_ENTIER'])]
        self.surveyed = [(int(row['BATI']) == 1, shapely.make_valid(shape)) for row, shape in layer('BATI') if int(row['BATI']) in (1, 2)]

    def split(self, shape):
        """Rectangles that stand for a building of any outline: middle, direction, length and width."""
        for part in shapely.get_parts(shape):
            if part.geom_type != 'Polygon' or part.area < 20:
                continue
            box = part.minimum_rotated_rectangle
            (ax, az), (bx, bz), (cx, cz) = list(box.exterior.coords)[:3]
            long, broad = math.hypot(bx - ax, bz - az), math.hypot(cx - bx, cz - bz)
            ux, uz = (bx - ax) / long, (bz - az) / long
            if long < broad:
                long, broad, ux, uz = broad, long, -uz, ux
            full = part.area / box.area
            if part.area > 60 and (full < .62 or long > 25 or part.area > 330):
                # Cut across the middle of its longer side.
                x, z = box.centroid.x, box.centroid.y
                half = shapely.Polygon([(x - uz * 99, z + ux * 99), (x + uz * 99, z - ux * 99), (x + ux * 99 + uz * 99, z + uz * 99 - ux * 99), (x + ux * 99 - uz * 99, z + uz * 99 + ux * 99)])
                yield from self.split(part.intersection(half))
                yield from self.split(part.difference(half))
            elif broad * math.sqrt(full) > 2.4:
                fit = math.sqrt(full)
                yield part.centroid.x, part.centroid.y, ux, uz, long * fit, broad * fit

    # The ground in squares of one metre: how many years from now on it is taken, and since when.
    def mask(self, shape, by=0):
        """Rows and columns of the squares whose middle lies in a shape."""
        if by:
            shape = shape.buffer(by)
        west, north, east, south = shape.bounds if not shape.is_empty else (0, 0, 0, 0)
        i0, i1 = max(0, int(west + self.x1)), min(self.wide, int(east + self.x1) + 2)
        j0, j1 = max(0, int(north + self.z1)), min(self.high, int(south + self.z1) + 2)
        if i1 <= i0 or j1 <= j0:
            return slice(0, 0), slice(0, 0), np.zeros((0, 0), bool)
        from rasterio.features import rasterize
        inside = rasterize([shape], out_shape=(j1 - j0, i1 - i0), transform=[1, 0, i0 - self.x1, 0, 1, j0 - self.z1], dtype='uint8').astype(bool)
        return slice(j0, j1), slice(i0, i1), inside

    def spots(self, x, z, ux, uz, long, wide):
        """The squares under a rectangle."""
        a, b = np.meshgrid(np.arange(-long / 2 + .5, long / 2, .8), np.arange(-wide / 2 + .5, wide / 2, .8))
        i, j = (x + a * ux - b * uz + self.x1).astype(int), (z + a * uz + b * ux + self.z1).astype(int)
        return np.clip(j, 0, self.high - 1), np.clip(i, 0, self.wide - 1)

    def build(self):
        self.read()
        self.wide, self.high = int(2 * self.x1), int(2 * self.z1)
        if self.city.get('timed'):
            houses = self.quarters()
            print(len(houses), 'houses')
            return self.save(houses, self.trees(None, None, houses))
        first, last = self.city['span']
        taken = np.zeros((self.high, self.wide), bool)
        # Width of the roadway by the rank of a street, and the space around a monument.
        wide = [10, 8, 7, 6]
        lines = []
        for kind, rank, start, end, name, shape in self.shapes:
            if (end or 9999) < first or (start or -9999) > last or shape.is_empty:
                continue
            if kind == 'r':
                lines.append((shape, wide[min(rank, 3)], start, name))
            elif kind == 'h':
                rows, columns, inside = self.mask(shape, 9 if shape.area else 3)
                taken[rows, columns] |= inside
            elif shape.area and kind not in 'gj' and not (kind == 'f' and rank == 9):
                # Yards inside a monument stay open.
                whole = shape if kind in 'aoh' else unary_union([Polygon(p.exterior) for p in shapely.get_parts(shape) if p.geom_type == 'Polygon'])
                rows, columns, inside = self.mask(whole, 1 if kind == 'a' else 5)
                taken[rows, columns] |= inside
        blocked = taken.copy()
        lines += [(s, 6, None, '') for s in self.streets]
        for shape, broad, _, _ in lines:
            for part in shapely.get_parts(shape):
                rows, columns, inside = self.mask(part.buffer(broad / 2, cap_style='flat'))
                taken[rows, columns] |= inside
        for shape, offsets, *_ in self.rows:
            far = 4 if offsets == 'grove' else max(abs(float(v)) for v in offsets.split(',')) + 4
            rows, columns, inside = self.mask(shape, far)
            taken[rows, columns] |= inside
        walls = [(s, start, end) for kind, _, start, end, _, s in self.shapes if kind == 'w' and (end or 9999) > first and (start or -9999) < last]
        for shape, _, _ in walls:
            rows, columns, inside = self.mask(shape, 5)
            taken[rows, columns] |= inside
        self.taken = taken

        # Which ground is settled, how densely, and when.
        dense, since, until = np.zeros((self.high, self.wide), 'f4'), np.zeros((self.high, self.wide), 'i2'), np.zeros((self.high, self.wide), 'i2')
        only = np.zeros((self.high, self.wide), bool)
        for shape, share, start, end, roads in sorted(self.zones, key=lambda z: z[1]):
            rows, columns, inside = self.mask(shape)
            for grid, value in ((dense, share), (since, start), (until, end), (only, roads)):
                grid[rows, columns][inside] = value
        random = self.random
        # The city frays out at its edges, and thin quarters have gaps between their groups of houses.
        from scipy import ndimage
        coarse = dense[::10, ::10]
        rough = ndimage.zoom(ndimage.gaussian_filter(random.normal(size=coarse.shape), 5), 10, order=1)
        rough = np.pad(rough, [(0, max(0, n - m)) for n, m in zip(dense.shape, rough.shape)], mode='edge')[:self.high, :self.wide] / rough.std()
        inner = ndimage.zoom(ndimage.gaussian_filter((coarse > .7).astype('f4'), 6), 10, order=1)
        inner = np.pad(inner, [(0, max(0, n - m)) for n, m in zip(dense.shape, inner.shape)], mode='edge')[:self.high, :self.wide]
        frayed = np.clip(inner * 1.9 - .45 + rough * .22, 0, 1)
        dense = np.where(only, dense, np.where(dense > .7, dense * frayed, dense * np.clip(1 + rough * .45, .1, 1.5)))
        houses = []
        heart = Point(*self.place(*self.city['heart']))

        def put(x, z, ux, uz, long, broad, tall, start):
            j, i = self.spots(x, z, ux, uz, long, broad)
            if taken[j, i].mean() > .04:
                return False
            taken[j, i] = True
            houses.append((x, z, ux, uz, long, broad, tall, start))
            return True

        ways = []
        for shape, broad, start, name in lines:
            if re.match(self.city['bridges'], name or '-'):
                continue
            merged = shapely.line_merge(shape) if shape.geom_type == 'MultiLineString' else shape
            ways += [(p, broad, start) for p in shapely.get_parts(merged) if p.geom_type == 'LineString']
        ways.sort(key=lambda w: (-w[1], -w[0].length))
        if self.surveyed:
            roads = shapely.STRtree([w[0] for w in ways])
            for built, shape in self.surveyed:
                x, z = shape.centroid.x, shape.centroid.y
                i, j = int(x + self.x1), int(z + self.z1)
                if not built or not (0 <= i < self.wide and 0 <= j < self.high) or shape.area > 2500 or dense[j, i] <= 0 or only[j, i]:
                    continue
                away, gone = math.hypot(x - heart.x, z - heart.y), since[j, i] + (until[j, i] - since[j, i]) * min(1, max(0, random.normal(.35 + min(.4, math.hypot(x - heart.x, z - heart.y) / 9000), .22)))
                tall = (13.5 if away < 1300 else 11.5 if away < 2100 else 9) * random.uniform(.76, 1.2)
                for x, z, ux, uz, long, broad in self.split(shape):
                    a, b = self.spots(x, z, ux, uz, long, broad)
                    # Monuments, gardens and squares keep their ground.
                    if blocked[a, b].mean() > .3:
                        continue
                    at = Point(x, z)
                    yard = at.distance(ways[roads.nearest(at)][0]) > 17
                    houses.append((x, z, ux, uz, long, broad, tall * (random.uniform(.55, .85) if yard else random.uniform(.94, 1.06)), gone + (4 if yard else 0)))
            # Nothing is invented on surveyed ground.
            from scipy import ndimage
            known = np.zeros((self.high, self.wide), bool)
            for _, shape in self.surveyed:
                if shape.area < 6000:
                    rows, columns, inside = self.mask(shape)
                    known[rows, columns] |= inside
            taken |= ndimage.maximum_filter(known, 25)
            print(len(houses), 'surveyed')
        for way, broad, opened in ways:
            points = np.array(way.simplify(.6).coords)
            for side in (-1, 1):
                for (ax, az), (bx, bz) in zip(points, points[1:]):
                    length = math.hypot(bx - ax, bz - az)
                    if length < 5:
                        continue
                    ux, uz, at = (bx - ax) / length, (bz - az) / length, 0
                    while at < length - 4:
                        front = min(length - at, random.choice([5.5, 6.5, 7.5, 9, 12], p=[.24, .3, .24, .14, .08]) * random.uniform(.92, 1.08))
                        if front < 4.4:
                            break
                        x, z = ax + ux * (at + front / 2), az + uz * (at + front / 2)
                        i, j = int(x + self.x1), int(z + self.z1)
                        if not (0 <= i < self.wide and 0 <= j < self.high):
                            at += 10
                            continue
                        share, away = float(dense[j, i]), math.hypot(x - heart.x, z - heart.y)
                        if only[j, i]:
                            # Along the roads out of the city the houses thin out.
                            share = min(.97, share * 1.7 * math.exp(-max(0, away - 2000) / 650))
                        # Houses stand in groups, so whole stretches stay open where they are few.
                        if share <= 0 or share < .95 and random.random() > share ** 1.2:
                            at += front if share > .5 else front * random.uniform(1, 4)
                            continue
                        deep = random.uniform(9, 14)
                        off = side * (broad / 2 + deep / 2)
                        x, z = x - uz * off, z + ux * off
                        start = since[j, i] + (until[j, i] - since[j, i]) * min(1, max(0, random.normal(.35 + min(.4, away / 9000), .22)))
                        start = max(start, opened or 0)
                        tall = (13.5 if away < 1300 else 11.5 if away < 2100 else 9 if share > .6 else 6.5) * random.uniform(.72, 1.22)
                        if put(x, z, ux, uz, front, deep, tall, start):
                            # A wing along the yard, then a house across it.
                            back = side * (deep / 2)
                            room = random.random()
                            if room < share * .68:
                                run, thin = random.uniform(6, 13), random.uniform(3.6, 5)
                                lean = random.choice([-1, 1]) * (front - thin) / 2
                                px, pz = x + ux * lean - uz * (back + side * run / 2), z + uz * lean + ux * (back + side * run / 2)
                                if put(px, pz, -uz, ux, run, thin, tall * random.uniform(.6, .9), start + 4) and room < share * .4:
                                    rear = random.uniform(6, 9)
                                    off = back + side * (run + rear / 2)
                                    put(x - uz * off, z + ux * off, ux, uz, front, rear, tall * random.uniform(.6, .95), start + 8)
                            at += front
                        else:
                            at += 1.5
        # What is left inside the dense blocks gets sheds, workshops and houses behind the yards.
        turn = shapely.STRtree([w[0] for w in ways])
        step = 11
        for z in np.arange(-self.z1 + step, self.z1 - step, step):
            for x in np.arange(-self.x1 + step, self.x1 - step, step):
                i, j = int(x + self.x1), int(z + self.z1)
                share = dense[j, i]
                if share < .65 or only[j, i] or random.random() > (share - .4) * .9:
                    continue
                px, pz = x + random.uniform(-3, 3), z + random.uniform(-3, 3)
                if taken[int(np.clip(pz + self.z1, 0, self.high - 1)), int(np.clip(px + self.x1, 0, self.wide - 1))]:
                    continue
                way = ways[turn.nearest(Point(px, pz))][0]
                at = way.project(Point(px, pz))
                a, b = way.interpolate(max(0, at - 2)), way.interpolate(at + 2)
                length = math.hypot(b.x - a.x, b.y - a.y) or 1
                ux, uz = ((b.x - a.x) / length, (b.y - a.y) / length) if length > .5 else (.94, .34)
                if random.random() < .5:
                    ux, uz = -uz, ux
                start = since[j, i] + (until[j, i] - since[j, i]) * random.uniform(.3, 1)
                put(px, pz, ux, uz, random.uniform(7, 13), random.uniform(5, 7.5), random.uniform(5, 11), start)
        print(len(houses), 'houses')
        trees = self.trees(dense, only, houses)
        self.save(houses, trees)

    def quarters(self):
        """The houses of an old map, then those along the edges of surveyed blocks (B) where the map leaves ground free."""
        random, (first, last), shape_ = self.random, self.city['span'], (self.high, self.wide)
        # Ground that is never free, or only until or since a year.
        taken, until, since = np.zeros(shape_, bool), np.full(shape_, 9999, 'i2'), np.zeros(shape_, 'i2')

        def claim(shape, by, start, end):
            start, end = start or 0, end or 9999
            if end <= first or start >= last or shape.is_empty:
                return
            rows, columns, inside = self.mask(shape, by)
            if start <= first and end >= last:
                taken[rows, columns] |= inside
            if start > first:
                until[rows, columns] = np.where(inside, np.minimum(until[rows, columns], start), until[rows, columns])
            if end < last:
                since[rows, columns] = np.where(inside, np.maximum(since[rows, columns], end), since[rows, columns])

        wide = [16, 11, 8, 7]
        # What an old map shows of houses leaves room only for water, walls and the buildings that have a model of their own.
        real = None
        built = [s for s in self.shapes if s[0] in 'hfw' or s[4] in self.city['models'] and s[0] not in 'rgoija']
        if self.sheet:
            for kind, rank, start, end, name, shape in built:
                if shape.area or kind in 'hfw':
                    claim(shape, 9 if kind == 'h' and shape.area else 3 if kind in 'hw' else .5, start, end)

        def others():
            for kind, rank, start, end, name, shape in self.shapes:
                if kind == 'r':
                    claim(shape.difference(real) if real else shape, 11 if re.match(self.city['bridges'], name or '-') else wide[min(rank, 3)] / 2, start, end)
                elif kind == 'h':
                    claim(shape, 9 if shape.area else 3, start, end)
                elif kind == 'e':
                    claim(shape, 12, start, end)
                elif shape.area and kind not in 'gjv' and not (kind == 'f' and rank == 9):
                    whole = shape if kind in 'aohfn' else unary_union([Polygon(p.exterior) for p in shapely.get_parts(shape) if p.geom_type == 'Polygon'])
                    claim(whole, 1 if kind in 'ao' else 3, start, end)
            for shape, offsets, start, end in self.rows:
                claim(shape, 2 if offsets.startswith('grove') else max(abs(float(v)) for v in offsets.split(',')) + 3, start, end)

        houses, self.sure = [], 4

        def put(x, z, ux, uz, long, broad, tall, start, end=None, spare=.06, rise=None):
            j, i = self.spots(x, z, ux, uz, long, broad)
            if taken[j, i].mean() > spare:
                return False
            # A few squares at the edge do not count.
            old, new = np.sort(since[j, i], axis=None), np.sort(until[j, i], axis=None)
            cut = int(old.size * spare)
            start, stop = max(start, int(old[-1 - cut])), min(end or 9999, int(new[cut]))
            if stop <= start + 3 or start > last or stop < first:
                return False
            if stop < 9999:
                since[j, i] = np.maximum(since[j, i], stop)
            elif self.sheet and start > first:
                until[j, i] = np.minimum(until[j, i], start)
            else:
                taken[j, i] = True
            houses.append((x, z, ux, uz, long, broad, tall, start, stop if stop < 9999 else None, rise, self.sure))
            return True

        def front(line, fronts, deep, tall, full, start, end, inward=1):
            """A row of houses along a line, on its right or, with inward -1, on its left. full: how often a wing and a house in the yard follow."""
            points = np.array(line.coords)
            for (ax, az), (bx, bz) in zip(points, points[1:]):
                length = math.hypot(bx - ax, bz - az)
                if length < 4.5:
                    continue
                ux, uz, at = (bx - ax) / length, (bz - az) / length, 0.
                while at < length - 4:
                    wide_ = min(random.choice(fronts) * random.uniform(.88, 1.14), length - at)
                    if length - at - wide_ < 5:
                        wide_ = length - at
                    if wide_ < 4.4:
                        break
                    if wide_ > 28:
                        wide_ /= 2
                    d = deep * random.uniform(.9, 1.1)
                    x, z = ax + ux * (at + wide_ / 2) - uz * inward * d / 2, az + uz * (at + wide_ / 2) + ux * inward * d / 2
                    if not (abs(x) < self.x1 - 40 and abs(z) < self.z1 - 40):
                        at += 10
                        continue
                    h = tall * random.uniform(.86, 1.12)
                    if put(x, z, ux, uz, wide_, d, h, start, end):
                        if random.random() < full:
                            run, thin, lean = random.uniform(6, 13), random.uniform(4, 5.5), random.choice([-1, 1]) * (wide_ - 5) / 2
                            off = inward * (d / 2 + run / 2)
                            if put(x + ux * lean - uz * off, z + uz * lean + ux * off, -uz, ux, run, thin, h * random.uniform(.6, .9), start, end, .02) and random.random() < full:
                                rear = random.uniform(6, 9)
                                off = inward * (d / 2 + run + rear / 2)
                                put(x - uz * off, z + ux * off, ux, uz, wide_, rear, h * random.uniform(.5, .9), start, end, .02)
                        at += wide_
                    else:
                        at += 2.5

        def outline(part, by):
            """The edge of a ground, run so that its inside lies on the right."""
            inner = part.buffer(-by, join_style='mitre')
            for p in shapely.get_parts(inner):
                if p.geom_type == 'Polygon' and p.area > 30:
                    for i, ring in enumerate((p.exterior, *p.interiors)):
                        yield LineString(ring.coords if ring.is_ccw == (i == 0) else ring.coords[::-1])

        if self.sheet:
            real = self.known(put, front, outline)
        others()
        self.sure = 3
        # The larger ground first. What is too narrow for two rows becomes one house after the other.
        for _, shape, full, start, end, tall, _ in sorted((b for b in self.blocks if b[0] == 'B'), key=lambda b: -b[1].area):
            for part in shapely.get_parts(shape):
                if part.geom_type != 'Polygon':
                    continue
                broad = 2 * part.area / part.length
                if broad < 9:
                    for x, z, ux, uz, long, thin in self.split(part):
                        put(x, z, ux, uz, long, thin, tall * random.uniform(.8, 1.1), start, end, .2)
                    continue
                deep = min(12.5, broad * .8)
                for line in outline(part, .3):
                    front(line.simplify(1), [6.5, 7.5, 9, 11, 14] if full > .5 else [9, 12, 16], deep, tall, full, start, end)
        print(len(houses), 'on surveyed blocks')
        self.taken = taken | (until < 9999) | (since > 0)
        return houses

    def known(self, put, front, outline):
        """The houses that an old map shows: those that still stand as they were measured, the others as they are drawn, and blocks of closed
        fronts, of which only the outline is known: the usual width of a house divides them. Returns the ground of all."""
        random = self.random
        grown = sorted(((s[2] or 0, s[5]) for s in self.shapes if s[0] == 'g' and s[5].area), key=lambda g: g[0])
        core = [(b[1], b[3], b[5]) for b in self.blocks if b[0] == 'C']
        for _, shape in grown:
            shapely.prepare(shape)

        def when(at):
            """When the city reached a place, how high it was built there, and whether it lies inside the old walls."""
            for shape, start, tall in core:
                if shape.contains(at):
                    return start, tall, True
            start = next((y for y, g in grown if g.contains(at)), 1890)
            return start, 16.5 if start < 1890 else 14.5, False

        def lay(rings):
            return shapely.make_valid(self.flat(Polygon(rings[0], [r for r in rings[1:] if len(r) > 2])))
        measured = [(lay(rings), *more) for rings, *more in self.sheet['measured']]
        drawn, blocks = ([lay(rings) for rings in self.sheet[k]] for k in ('drawn', 'blocks'))
        self.sure = 0
        for shape, eaves, top, slope in measured:
            start, _, old = when(shape.representative_point())
            start = start if old else min(1930, max(1815, start) + random.integers(3, 34))
            for x, z, ux, uz, long, broad in self.split(shape):
                put(x, z, ux, uz, long, broad, max(2.6, eaves), start, None, .2, 0 if slope < .3 else min(top - eaves, broad * .8))
        self.sure = 1
        for shape in drawn:
            start, tall, old = when(shape.representative_point())
            start = start if old else min(1934, max(1815, start) + random.integers(3, 40))
            # Small houses in gardens, long houses, halls and great buildings.
            size = shape.area
            high = (tall if old else 5.5 if size < 90 else 8.5 if size < 200 else 10 if size < 420 else 13.5) * random.uniform(.9, 1.1)
            for x, z, ux, uz, long, broad in self.split(shape):
                put(x, z, ux, uz, long, broad, high, start, None, .2)
        self.sure, self.fronts = 2, []
        for shape in blocks:
            start, tall, old = when(shape.representative_point())
            self.fronts.append((start if old else max(1830, start) + 14, shape))
            for part in shapely.get_parts(shape):
                if part.geom_type != 'Polygon':
                    continue
                for line in outline(part, .2):
                    points = list(line.simplify(1.5).coords)
                    for a, b in zip(points, points[1:]):
                        # Each stretch of some 60 metres was built at one time.
                        length = math.dist(a, b)
                        parts = max(1, round(length / 60))
                        for i in range(parts):
                            piece = shapely.ops.substring(LineString([a, b]), length * i / parts, length * (i + 1) / parts)
                            built = start if old else min(1908, max(1830, start) + random.integers(4, 34))
                            front(piece, [8, 10, 12, 14] if old else [14, 16, 18, 21], 12.5, tall, .9 if old else .62, built, None)
        return unary_union([s.buffer(1) for s in [m[0] for m in measured] + drawn + blocks])

    def place(self, lon, lat):
        return (lon - self.lon0) * self.k, (self.lat0 - lat) * METRES

    def trees(self, dense, only, houses):
        random, out, taken = self.random, [], self.taken
        for shape, how, start, end in self.rows:
            if how.startswith('grove'):
                gap = float(how[5:] or 7.5)
                for part in shapely.get_parts(shape):
                    west, north, east, south = part.bounds
                    for x in np.arange(west, east, gap):
                        for z in np.arange(north, south, gap):
                            px, pz = x + random.uniform(-1.5, 1.5), z + random.uniform(-1.5, 1.5)
                            if part.contains(Point(px, pz)):
                                out.append((px, pz, random.uniform(9, 14), start, end))
                continue
            for part in shapely.get_parts(shapely.line_merge(shape) if shape.geom_type == 'MultiLineString' else shape):
                for off in map(float, how.split(',')):
                    line = part.offset_curve(off)
                    for at in np.arange(4, line.length, 9):
                        p = line.interpolate(at)
                        out.append((p.x, p.y, random.uniform(9, 12.5), start, end))
        # Orchards and gardens lie behind the houses, thickest at the edge of the city.
        spots = np.array([(h[0], h[1]) for h in houses])
        near = shapely.STRtree(shapely.points(spots))
        count = 0
        while count < 9000:
            x, z = random.uniform(-self.x1 + 80, self.x1 - 80), random.uniform(-self.z1 + 80, self.z1 - 80)
            away = shapely.points(x, z).distance(near.geometries[near.nearest(shapely.points(x, z))])
            if away > 170 or taken[int(z + self.z1), int(x + self.x1)] or random.random() > (.55 if away < 45 else .9) * math.exp(-away / 110):
                continue
            # In small groups.
            for _ in range(random.integers(1, 6)):
                px, pz = x + random.normal(0, 9), z + random.normal(0, 9)
                i, j = int(px + self.x1), int(pz + self.z1)
                if 0 <= i < self.wide and 0 <= j < self.high and not taken[j, i]:
                    out.append((px, pz, random.uniform(5, 10), None, None))
                    count += 1
        # Copses between the fields.
        for _ in range(130):
            x, z = random.uniform(-self.x1 + 150, self.x1 - 150), random.uniform(-self.z1 + 150, self.z1 - 150)
            if shapely.points(x, z).distance(near.geometries[near.nearest(shapely.points(x, z))]) < 200:
                continue
            size, count = random.uniform(12, 55), random.integers(8, 60)
            for _ in range(count):
                px, pz = x + random.normal(0, size), z + random.normal(0, size * .6)
                i, j = int(px + self.x1), int(pz + self.z1)
                if 0 <= i < self.wide and 0 <= j < self.high and not taken[j, i]:
                    out.append((px, pz, random.uniform(6, 13), None, None))
        print(len(out), 'trees')
        return out

    def roofs(self):
        """A roof rises from all edges of an outline. Rings at equal distances from the edge give its slopes."""
        out = {}
        for kind, _, start, end, name, shape in self.shapes:
            model = self.city['models'].get(name)
            if not name or not shape.area or not model or model[0] not in ('palace', 'church', 'domed', *self.city.get('roofed', [])) or (end or 9999) < self.city['span'][0]:
                continue
            shape = shapely.make_valid(shape.buffer(.3, join_style='mitre').buffer(-.3, join_style='mitre').simplify(.35))
            corners, faces, index = [], [], {}
            now, inset = shape, 0
            while not now.is_empty and inset < 12:
                step = 2.2
                inner = shape.buffer(-(inset + step), join_style='mitre', mitre_limit=2).simplify(.15)
                inner = unary_union([p for p in shapely.get_parts(inner) if p.geom_type == 'Polygon' and p.area > 2])
                rest = now.difference(inner) if not inner.is_empty else now
                edge = now.boundary
                for part in shapely.get_parts(rest):
                    if part.geom_type != 'Polygon' or part.area < .3:
                        continue
                    for face in shapely.get_parts(shapely.constrained_delaunay_triangles(part)):
                        for x, z in list(face.exterior.coords)[:3]:
                            level = inset if edge.distance(Point(x, z)) < .05 else inset + step
                            key = (round(x * 10), round(z * 10), round(level * 10))
                            if key not in index:
                                index[key] = len(corners) // 3
                                corners += key
                            faces.append(index[key])
                now, inset = inner, inset + step
            out[f'{name}/{start}' if name in out else name] = [corners, faces]
        return out

    def save(self, houses, trees):
        known = self.sheet is not None
        rows = np.zeros(len(houses), dtype=[(n, '<i2') for n in 'xz'] + [(n, 'u1') for n in ('turn', 'l', 'w', 'h', 'first', 'last', *(('rise', 'sure') if known else ()))])
        for i, (x, z, ux, uz, long, broad, tall, start, *more) in enumerate(houses):
            turn = math.atan2(uz, ux) % math.pi / math.pi * 256
            end, rise, sure = (*more, None, None, None)[:3]
            rows[i] = (round(x * 4), round(z * 4), round(turn) % 256, round(long * 8), round(broad * 8), min(255, round(tall * 8)), year(int(start)), year(end, True),
                       *((NONE if rise is None else round(rise * 8), sure) if known else ()))
        green = np.zeros(len(trees), dtype=[('x', '<i2'), ('z', '<i2'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), ('_', 'u1')])
        for i, (x, z, tall, start, end) in enumerate(trees):
            green[i] = (round(x * 4), round(z * 4), min(255, round(tall * 8)), year(start), year(end, True), 0)
        out = root / f'public/plans/{self.name}-town.dem'
        out.write_bytes(b''.join(np.uint32(len(r) + (known and r is rows and 1 << 31)).astype('<u4').tobytes() + r.tobytes() for r in (rows, green)))
        data = {'items': self.items, 'roofs': self.roofs()}
        if known:
            # The blocks of closed fronts, for the streets around them: the year they stood, then rings with corners in half metres.
            data['blocks'] = [[start, *([round(v * 2) for p in ring.simplify(1).coords[:-1] for v in p] for part in shapely.get_parts(shape) if part.geom_type == 'Polygon' for ring in (part.exterior, *part.interiors))] for start, shape in self.fronts]
            print([sum(h[10] == k for h in houses) for k in range(4)], 'measured, drawn, along drawn blocks, on the ground of the first survey')
        text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        (root / f'public/plans/{self.name}-town.json').write_text(text)
        print(out.stat().st_size, 'and', len(text), 'bytes')


if __name__ == '__main__':
    for city in sys.argv[2:]:
        Town(city).build()
