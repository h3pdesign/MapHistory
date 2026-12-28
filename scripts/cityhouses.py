"""Build the houses, trees and extra buildings of a city in 3D: python3 scripts/cityhouses.py SOURCES paris

For cities whose houses stand along known streets, as in the bird's-eye view of Paris. Rome and Athens fill their free
ground in the browser instead (houses() in src/cityModel.js).

Reads data/plans/<city>-town.txt, which explains its own lines, the plan in public/plans/<city>.json, the ground and the
monuments in src/<city>3d.js, and the extracts of scripts/plans.py in SOURCES. Run scripts/city3d.py first, for Berlin also scripts/berlin1910.py, for Vienna scripts/viennamap.py.
Writes public/plans/<city>-town.json with
  items  buildings, squares, gardens and roads that the plan leaves out, in the form of a plan
  roofs  the roofs of monuments, by English name: [corners, triangles]. A corner is x and z in decimetres from the middle of the
         ground, and how far it lies from the eaves
and public/plans/<city>-town.dem, two lists of little-endian numbers, each after its length in 32 bits:
  houses 10 bytes: x and z in quarter metres from the middle (16 bits), direction (256 for half a turn), length, width and height
         in eighths of a metre, first and last year counted in twos from 1400 or from the first number of `pack` in the city's file (255: none). If the highest bit of the count is set,
         12 bytes: also the rise of the roof in eighths of a metre (255: unknown), and in the last byte from the lowest bit on
         3 bits for how well the house is known (`known` in the city's file), 3 for its kind (src/parisHouses.js), 1 if the street
         lies on its other side, and 1 if it stands at a corner
  trees  8 bytes: x and z, height in eighths of a metre, first and last year, and 0
Needs what scripts/plans.py needs, and node.

Where a survey shows the houses ("vasserot" in the text file), each stands on its own ground: SOURCES/vasserot holds BATI and
VASSEROT_VOIES as shapefiles from https://purl.stanford.edu/kk239hv5615 and https://purl.stanford.edu/db591kz1574 (ALPAGE, ODbL),
which also need pyshp and pyproj. SOURCES/paris_old.json holds the buildings of today with a year before 1800 and a height of at most
19.8 metres, as {year, height, shape in degrees}, from the layer BDTOPO_V3:batiment of https://data.geopf.fr/wfs/ows (IGN, Licence
Ouverte 2.0; date_d_apparition and hauteur). Elsewhere each street gets a row of narrow houses on both sides, most with a wing or a second
house in the yard behind. Those are invented; only the streets, squares and the outline of the settled ground are known.

A city with `timed` in its file, so far Dresden, Lisbon and those after them, grows and is built anew within its years: each monument, street and rampart
clears the houses on its ground when it comes, and gives the ground free when it goes. See quarters(). With `standing` the houses
of today stand on their own outlines (SOURCES/<city>_building.parquet), in the quarters that the text file names. See outlines().
With lines `C ... part:` a survey also knows their years, heights, roofs and trees, so far for Prague (scripts/prague_survey.py). See registered().
With a line `houses` in the text file, so far for Weimar, SOURCES/<city>_houses.json lists every house. See listed().
"""
import json
import math
import pathlib
import re
import subprocess
import sys
from pathlib import Path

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
# What kind of house stands there, see src/parisHouses.js.
BRICK, GABLED, PLASTERED, MASONRY, MANSION, GATE, YARD, SUBURB = range(8)


def year(value, last=False, since=1400):
    if value is None:
        return NONE if last else 0
    return int(np.clip((value - since) // 2, 0, 254))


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
        self.sheet = self.plots = self.measured = self.list = None
        self.parts = {}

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
            if f'{name}|{"null" if first is None else first}' in self.city.get('moved', []):
                continue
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
            if text.startswith('sheet'):
                self.sheet = json.loads(pathlib.Path(f'{SOURCES}/{self.name}_{text[6:] or 1938}.json').read_text())
                continue
            if text == 'plots':
                self.plots = json.loads(pathlib.Path(f'{SOURCES}/{self.name}_1910.json').read_text())
                continue
            if text == 'measured':
                self.measured = json.loads(pathlib.Path(f'{SOURCES}/{self.name}_houses.json').read_text())
            if text == 'houses':
                self.list = json.loads(pathlib.Path(f'{SOURCES}/{self.name}_houses.json').read_text())
                continue
            if text == 'vasserot':
                self.survey()
                continue
            if text.startswith('part:'):
                self.parts |= {int(code): (int(first), int(last), float(english), german == 'old') for code in text[5:].split('+')}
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
        self.surveyed = [(int(row['BATI']) == 1, shapely.make_valid(shape), row['QUARTIER']) for row, shape in layer('BATI') if int(row['BATI']) in (1, 2)]

    def split(self, shape):
        """Rectangles that stand for a building of any outline: middle, direction, length and width."""
        for part in shapely.get_parts(shape):
            if part.geom_type != 'Polygon' or part.area < 20:
                continue
            box = part.minimum_rotated_rectangle
            # The library fails on a few outlines.
            box = box if box.area > part.area * .9 else part.envelope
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

    def fronts(self, blocked, since, until, dense, only, heart):
        """The surveyed houses: a body along the street, wings and houses in the yard behind it.

        Each stands on the outline that Vasserot drew. A side looks onto a street where neither a building nor a yard lies beyond it.
        Where a building of today with a year before 1800 covers the outline, its height is taken over."""
        random = self.random
        shapes = np.array([s for _, s, _ in self.surveyed])
        tree = shapely.STRtree(shapes)
        yards = np.array([not built for built, _, _ in self.surveyed])
        sizes = shapely.area(shapes)
        old = json.loads((Path(SOURCES) / 'paris_old.json').read_text())
        stands = [self.flat(shapely.make_valid(shapely.geometry.shape(b['shape']))) for b in old]
        standing = shapely.STRtree(stands)
        # Quarters where noblemen and financiers built between a court and a garden.
        noble = {'Marais', 'Faubourg Saint-Germain', 'Place Vendome', 'Roule', 'Tuileries', 'Feydeau', 'Ile Saint-Louis', 'Mont de Piete', 'Sainte-Avoie', 'Temple',
                 'Monnaie', 'Banque de France', 'Palais-Royal', 'Mail', 'Arsenal', 'Ecole de Medecine'}

        def frame(shape, ux, uz):
            c = shapely.get_coordinates(shape)
            a, b = c[:, 0] * ux + c[:, 1] * uz, c[:, 1] * ux - c[:, 0] * uz
            return a.min(), a.max(), b.min(), b.max()

        def strip(ux, uz, a0, a1, b0, b1):
            return Polygon([(a * ux - b * uz, a * uz + b * ux) for a, b in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))])

        def solid(shape):
            return [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and p.area >= 9]

        def fit(part, ux, uz):
            a0, a1, b0, b1 = frame(part, ux, uz)
            full = part.area / max(.1, (a1 - a0) * (b1 - b0))
            return part.centroid.x, part.centroid.y, ux, uz, (a1 - a0) * math.sqrt(full), (b1 - b0) * math.sqrt(full), full

        def cut(shape, ux, uz, deep=0):
            """Rectangles along one direction. Of several cuts the one counts whose halves fill their rectangles best."""
            for p in solid(shape):
                a0, a1, b0, b1 = frame(p, ux, uz)
                l, w = a1 - a0, b1 - b0
                full, best = p.area / (l * w), None
                if deep < 5 and p.area > 40 and (full < .72 or max(l, w) > 22):
                    for t in (.3, .5, .7):
                        for along in (True, False):
                            if (l if along else w) < 6:
                                continue
                            half = strip(ux, uz, a0 - 1, a0 + l * t, b0 - 1, b1 + 1) if along else strip(ux, uz, a0 - 1, a1 + 1, b0 - 1, b0 + w * t)
                            x, y, score = p.intersection(half), p.difference(half), 0
                            for z in (*shapely.get_parts(x), *shapely.get_parts(y)):
                                if z.geom_type == 'Polygon' and z.area > .5:
                                    c0, c1, d0, d1 = frame(z, ux, uz)
                                    score += z.area * z.area / max(.1, (c1 - c0) * (d1 - d0)) / p.area
                            if best is None or score > best[0]:
                                best = score, x, y
                if best and (best[0] > full + .04 or max(l, w) > 22):
                    yield from cut(best[1], ux, uz, deep + 1)
                    yield from cut(best[2], ux, uz, deep + 1)
                else:
                    yield fit(p, ux, uz)

        def edges(shape, squares):
            """Sides that look onto a street, or onto a yard as large as a square."""
            sides = []
            for part in shapely.get_parts(shape):
                if part.geom_type != 'Polygon':
                    continue
                c = np.array(shapely.geometry.polygon.orient(part).exterior.coords)
                for (ax, az), (bx, bz) in zip(c, c[1:]):
                    l = math.hypot(bx - ax, bz - az)
                    if l >= 1.5:
                        ux, uz = (bx - ax) / l, (bz - az) / l
                        sides += [(l, ux, uz, ax, az, ax + ux * l * t + uz * 2.2, az + uz * l * t - ux * 2.2) for t in (.25, .5, .75)]
            if not sides:
                return []
            hit = np.zeros(len(sides), bool)
            at, over = tree.query(shapely.points([s[5:] for s in sides]), predicate='within')
            hit[at[~(yards[over] & (sizes[over] > 420))] if squares else at] = True
            return [s[:5] for i, s in enumerate(sides) if i % 3 == 1 and hit[i - 1:i + 2].sum() < 2]

        square = Polygon([self.place(*p) for p in self.city['brick']]).buffer(17) if self.city.get('brick') else Polygon()
        houses, count = [], 0
        for n, (built, shape, quarter) in enumerate(self.surveyed):
            x, z = shape.centroid.x, shape.centroid.y
            i, j = int(x + self.x1), int(z + self.z1)
            if not built or not (0 <= i < self.wide and 0 <= j < self.high) or shape.area > 2500 or dense[j, i] <= 0 or only[j, i]:
                continue
            away = math.hypot(x - heart.x, z - heart.y)
            settled = since[j, i] + (until[j, i] - since[j, i]) * min(1, max(0, random.normal(.35 + min(.4, away / 9000), .22)))
            # A building of before 1800 that still stands on this ground.
            year_, tall_ = None, None
            for k in standing.query(shape, predicate='intersects'):
                both = shape.intersection(stands[k]).area
                if both > .55 * shape.area and both > .25 * stands[k].area:
                    year_, tall_ = old[k]['year'], old[k]['height']
                    count += 1
                    break
            sides = edges(shape, False) or edges(shape, True)
            parts = []
            if sides:
                _, ux, uz, *_ = max(sides, key=lambda s: sum(t[0] for t in sides if t[1] * s[1] + t[2] * s[2] > .97))
                line = min(t[4] * ux - t[3] * uz for t in sides if t[1] * ux + t[2] * uz > .97)
                a0, a1, b0, b1 = frame(shape, ux, uz)
                deep = b1 - line if b1 - line < 15.5 else 11.5
                front = strip(ux, uz, a0 - 1, a1 + 1, b0 - 1, line + deep)
                for p in solid(shape.intersection(front)):
                    c0, c1, d0, d1 = frame(p, ux, uz)
                    # A long front belongs to several houses.
                    many = max(1, round((c1 - c0) / 13)) if c1 - c0 > 19 else 1
                    for m in range(many):
                        piece = p if many == 1 else max(solid(p.intersection(strip(ux, uz, c0 + (c1 - c0) * m / many, c0 + (c1 - c0) * (m + 1) / many, d0 - 1, d1 + 1))), key=lambda q: q.area, default=None)
                        if piece is None:
                            continue
                        rect = fit(piece, ux, uz)
                        parts += [(rect, True)] if rect[6] > .6 else [(r, False) for r in cut(piece, ux, uz)]
                parts += [(r, False) for r in cut(shape.difference(front), ux, uz)]
            else:
                part = max(shapely.get_parts(shape), key=lambda p: p.area)
                c = np.array(part.exterior.coords)
                d = np.diff(c, axis=0)
                l = np.hypot(d[:, 0], d[:, 1])
                parts = [(r, False) for r in cut(shape, *(d[l.argmax()] / l.max()))]
            near = [k for k in tree.query(shape.buffer(.6), predicate='intersects') if yards[k]]
            court = max((sizes[k] for k in near), default=0)
            bodies = [r for r, street in parts if not street]
            mansion = quarter in noble and shape.area > 300 and court > 200 and sum(r[4] * r[5] for r in bodies) > 130
            main = max(bodies, key=lambda r: r[4] * r[5]) if mansion else None
            # When the houses that Vasserot saw were built. Before that a lower one stood on the plot.
            when = year_ if year_ else int(random.triangular(1590, 1690, 1815))
            level = random.uniform(.93, 1.07)
            # From 1667 on fronts on the street might be 8 toises high, about 16 metres.
            grown = (4.6 if away < 1300 else 3.9 if away < 1900 else 2.6 if away < 2500 else 1.9) + random.uniform(-.9, .7)
            for rect, street in parts:
                x, z, ux, uz, long, broad, _ = rect
                a, b = self.spots(x, z, ux, uz, long, broad)
                # Monuments, gardens and squares keep their ground.
                if long < 2.2 or broad < 2.2 or blocked[a, b].mean() > .3:
                    continue
                measured = tall_ and (street or rect is main)
                sure = 0 if measured else 1
                if rect is main:
                    houses.append((x, z, ux, uz, long, broad, tall_ or 12.5 * level, max(settled, min(when, 1740)), None, None, sure, MANSION, 0, 0))
                elif not street:
                    houses.append((x, z, ux, uz, long, broad, max(2.6, min(2 + 1.15 * min(long, broad), 5.5 if mansion else min(13, 3.1 * grown * .72)) * random.uniform(.75, 1.15)), settled + 4, None, None, 1, YARD, 0, 0))
                elif mansion:
                    houses.append((x, z, ux, uz, long, broad, 7.5 * level, max(settled, min(when, 1740)), None, None, 1, GATE, -1, 0))
                else:
                    corner = int(sum(s[0] for s in sides if abs(s[1] * ux + s[2] * uz) < .5) > 5)
                    narrow = long < 8.2
                    late = MASONRY if when > 1715 and long > 9 or when > 1765 or long > 13 else PLASTERED
                    tall = tall_ or (min(15.8, 3.15 * grown * level) if when < 1735 else 3.35 * grown * level)
                    # Low houses of the suburbs, and none that is higher than a tower on so small a plot.
                    if not tall_:
                        tall = max(2.9, min(tall, 4 + 1.5 * min(long, broad)))
                    if away > 1900 and tall < 8 and late == PLASTERED:
                        late = SUBURB
                    since_ = max(settled, when)
                    # The houses of the Place Dauphine were built together from 1607 on, of brick and stone.
                    if square.intersects(Point(x, z)):
                        houses.append((x, z, ux, uz, long, broad, tall_ or 12.4, 1608, None, None, sure, BRICK, -1, 1))
                        continue
                    if since_ > settled + 12 and since_ > self.city['span'][0]:
                        houses.append((x, z, ux, uz, long, broad, 2.95 * max(2, round(grown - random.uniform(.6, 1.6))), settled, min(since_, 1808), None, 1, GABLED if narrow and random.random() < .7 else PLASTERED, -1, corner))
                    if since_ < self.city['span'][1]:
                        houses.append((x, z, ux, uz, long, broad, tall, since_, None, None, sure, late, -1, corner))
        print(count, 'outlines still stand')
        return houses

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
        if self.parts:
            self.register = json.loads(pathlib.Path(f'{SOURCES}/{self.name}_houses.json').read_text())
            self.rise, self.roof = (np.load(f'{SOURCES}/{self.name}_{k}.npy') for k in ('rise', 'roof'))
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
        # Nothing is invented on the quays.
        if self.city.get('quays'):
            for kind, *_, shape in self.shapes:
                if kind == 'h' and shape.area > 1e5:
                    rows, columns, inside = self.mask(shape, 20)
                    taken[rows, columns] |= inside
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

        def put(x, z, ux, uz, long, broad, tall, start, kind=YARD, street=0):
            j, i = self.spots(x, z, ux, uz, long, broad)
            if taken[j, i].mean() > .04:
                return False
            taken[j, i] = True
            houses.append((x, z, ux, uz, long, broad, max(2.6, tall), start, None, None, 2, kind, street, 0))
            return True

        ways = []
        for shape, broad, start, name in lines:
            if re.match(self.city['bridges'], name or '-'):
                continue
            merged = shapely.line_merge(shape) if shape.geom_type == 'MultiLineString' else shape
            ways += [(p, broad, start) for p in shapely.get_parts(merged) if p.geom_type == 'LineString']
        ways.sort(key=lambda w: (-w[1], -w[0].length))
        if self.surveyed:
            houses += self.fronts(blocked, since, until, dense, only, heart)
            # Nothing is invented on surveyed ground.
            from scipy import ndimage
            known = np.zeros((self.high, self.wide), bool)
            for _, shape, _ in self.surveyed:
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
                        kind = SUBURB if share <= .6 or away > 1900 else MASONRY if front > 10 and start > 1700 else GABLED if front < 7 and random.random() < .3 else PLASTERED
                        if kind == SUBURB:
                            tall = random.choice([3.1, 3.4, 5.8, 6.3], p=[.3, .3, .25, .15]) * random.uniform(.93, 1.07)
                        if put(x, z, ux, uz, front, deep, tall, start, kind, -side):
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
                put(px, pz, ux, uz, random.uniform(7, 13), random.uniform(5, 7.5), random.uniform(3.2, 7.5), start)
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
        built = [s for s in self.shapes if s[0] in 'hfw' or self.city['models'].get(s[4], ['site'])[0] not in ('site', 'towers') and s[0] not in 'rgoija']
        mapped = self.sheet or self.plots or self.measured or self.list or self.city.get('standing') or self.parts
        if mapped:
            for kind, rank, start, end, name, shape in built:
                if shape.area or kind in 'hfw':
                    claim(shape, 9 if kind == 'h' and shape.area else 3 if kind in 'hw' else .5, start, end)
        # Streets and squares that were cut through the old houses.
        for kind, rank, start, end, name, shape in self.shapes:
            if kind in 'ra' and name in self.city.get('cuts', []):
                claim(shape, 1 if kind == 'a' else 6.5, start, end)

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
                if offsets.startswith(('wood', 'crowns')) or offsets == 'old':
                    continue
                claim(shape, 2 if offsets.startswith('grove') else max(abs(float(v)) for v in offsets.split('@')[0].split(',')) + 3, start, end)

        houses, self.sure, self.kind = [], 4, 0

        def put(x, z, ux, uz, long, broad, tall, start, end=None, spare=.06, rise=None, roof=None):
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
            elif mapped and start > first:
                until[j, i] = np.minimum(until[j, i], start)
            else:
                taken[j, i] = True
            houses.append((x, z, ux, uz, long, broad, tall, start, stop if stop < 9999 else None, rise, self.sure, self.kind if roof is None else roof))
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

        if self.sheet and 'plan' in self.sheet:
            real = self.walled(put, front, outline)
        elif self.sheet:
            real = self.known(put, front, outline)
        elif self.plots:
            real = self.homes(put)
        elif self.measured:
            real = self.scanned(put)
        elif self.parts:
            real = self.registered(put)
        elif self.list:
            real = self.listed(put)
        elif mapped:
            real = self.outlines(put)
        others()
        self.sure, self.kind = 3, 0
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

    def listed(self, put):
        """Houses that a script of the city has already read and dated, each as {ring in degrees, tall, first, last, sure, kind, rise, along}: tall is the
        height of the walls, kind the kind of house, 0 to 7, for the file that draws them. Returns the ground of all."""
        ground = []
        for house in self.list:
            shape = shapely.make_valid(self.flat(Polygon(house['ring'])))
            self.sure, self.kind = house['sure'], house.get('kind', 0)
            for x, z, ux, uz, long, broad in self.split(shape):
                # A house in a row lies along its street, whichever side is longer.
                if 'along' in house and abs(ux * house['along'][0] + uz * house['along'][1]) < .7:
                    ux, uz, long, broad = -uz, ux, broad, long
                put(x, z, ux, uz, long, broad, house['tall'], house['first'], house.get('last'), .2, house.get('rise'))
            ground.append(shape)
        self.sure = 0
        return unary_union([s.buffer(1) for s in ground])

    def outlines(self, put):
        """Houses of today on their own outlines, for a city that kept its streets. Each belongs to the first quarter (C) that holds it, which
        says when it came and how high it is where no height is known. Returns the ground of all."""
        import pyarrow.parquet as pq
        random, ground = self.random, []
        quarters = [b for b in self.blocks if b[0] == 'C']
        for _, shape, *_ in quarters:
            shapely.prepare(shape)
        # What stood in the lower city before it fell, with room around it.
        lost = unary_union([q[5] for q in self.shapes if q[0] in 'ab' and q[3] == 1755 and q[5].area]).buffer(6)
        rows = pq.read_table(Path(SOURCES) / f'{self.name}_building.parquet').to_pylist()
        for row in sorted(rows, key=lambda r: r['id']):
            shape = shapely.from_wkb(row['geometry'])
            if 'Polygon' not in shape.geom_type:
                continue
            shape = shapely.make_valid(self.flat(shape))
            at = shape.representative_point()
            quarter = next((q for q in quarters if q[1].contains(at)), None)
            old = row['class'] in ('church', 'chapel', 'monastery', 'religious', 'palace', 'house') or (row['names'] or {}).get('primary')
            # Halls and large blocks came later.
            if not quarter or shape.area < 18 or shape.area > (9000 if old else 1300 if quarter[4] > 1850 else 5000):
                continue
            _, _, _, since, until, usual, how = quarter
            # Department stores and car parks of today.
            if how == 'renewed' and shape.area > 900 and not old:
                continue
            measured = row['height'] or (row['num_floors'] and row['num_floors'] * 3.15 + .8)
            fits = measured and usual * .45 < measured < usual * 1.55
            level = usual * random.uniform(.8, 1.16) if shape.area > 55 else random.uniform(3, 6)
            start = int(random.integers(since, until + 1))
            # A lower house stood on most plots before the one of today.
            new = int(random.triangular(1690, 1840, 1908)) if how == 'renewed' and random.random() < .7 else 0
            for x, z, ux, uz, long, broad in self.split(shape):
                self.sure = 0 if fits else 1
                tall = measured if fits else level
                if how == 'quake':
                    self.sure = 2
                    lost.intersects(shape) or put(x, z, ux, uz, long, broad, usual * random.uniform(.7, 1.1), start, 1755, .2)
                    self.sure = 0 if fits else 1
                    put(x, z, ux, uz, long, broad, max(tall, 11), int(random.triangular(1760, 1772, 1805)), None, .2)
                else:
                    if new > start:
                        self.sure = 2
                        put(x, z, ux, uz, long, broad, usual * random.uniform(.6, .9), start, new, .2)
                        self.sure = 0 if fits else 1
                    put(x, z, ux, uz, long, broad, tall, max(start, new), None, .2)
            ground.append(shape)
        return unary_union([s.buffer(1) for s in ground])

    def under(self, x, z, ux, uz, long, broad):
        """Eaves, rise and colour of the roof over a rectangle, and whether its ridge runs along the first direction, from the survey."""
        n, m = max(3, int(long * 1.6)), max(3, int(broad * 1.6))
        a, b = np.meshgrid(np.linspace(-.5, .5, n) * max(1, long - 1.4), np.linspace(-.5, .5, m) * max(1, broad - 1.4), indexing='ij')
        i = np.clip(((x + a * ux - b * uz + self.x1) * 2).astype(int), 0, self.rise.shape[1] - 1)
        j = np.clip(((z + a * uz + b * ux + self.z1) * 2).astype(int), 0, self.rise.shape[0] - 1)
        heights = self.rise[j, i] / 4
        low, high = np.percentile(heights, [12, 94])
        rise = (high - low) / .82
        across, along = heights.mean(0).std(), heights.mean(1).std()
        inks = self.roof[np.minimum(j // 2, self.roof.shape[0] - 1), np.minimum(i // 2, self.roof.shape[1] - 1)].reshape(-1, 3).astype(float)
        light = inks.sum(1)
        red, green, blue = np.median(inks[light >= np.median(light)], 0)
        if green > red * 1.03 and green > blue * 1.0 and green + blue > 210:
            ink = 4  # copper
        elif red > green * 1.16 and red > blue * 1.2:
            ink = 1 if red > 135 else 2  # red and brown tiles
        else:
            ink = 3 if red + green + blue > 480 else 5 if red + green + blue < 260 else 6  # light sheet, slate, grey sheet
        return low - .12 * rise, rise, ink, across >= along

    def registered(self, put):
        """Houses whose outline, year, height and roof a survey knows. The lines `C ... part:` of the text file say for each part of the city
        between which years its houses rose that were finished by 1919, from which height of the eaves on this holds, and whether older ones stood there
        (old): then lower houses are as old as the town, and an invented one stood on the plot of a higher one. Returns the ground of all."""
        random, ground = self.random, []
        rows = [(when, part, shapely.make_valid(self.flat(Polygon(rings[0], [r for r in rings[1:] if len(r) > 3])))) for when, part, rings in self.register]
        numbered = [r for r in rows if r[1] in self.parts]
        near = shapely.STRtree([r[2] for r in numbered])
        named = [(s[2], s[5]) for s in self.shapes if s[0] in 'txbs' and s[2] and not s[3] and s[5].area]
        # Invented blocks tell what stood there before.
        lanes = unary_union([b[1] for b in self.blocks if b[0] == 'B']).buffer(3)
        for whole in (lanes, *(n[1] for n in named)):
            shapely.prepare(whole)
        for when, part, shape in rows:
            if shape.area < 14:
                continue
            quarter = self.parts.get(part) or self.parts[numbered[near.nearest(shape.representative_point())][1]]
            since, until, limit, old = quarter
            bodies = [(b, self.under(*b)) for b in self.split(shape)]
            if not bodies:
                continue
            eaves = max((b[4] * b[5], e) for b, (e, *_) in bodies)[1]
            if eaves < 2:
                continue
            before, luck, middle = None, random.random(), shape.representative_point()
            famous = next((y for y, whole in named if whole.contains(middle)), None)
            self.sure = 0
            if famous:
                # The plan tells its year.
                start = famous
            elif when is None and (eaves <= 5 or not old):
                # Sheds, workshops and halls without a number.
                self.sure = 1
                start = int(random.integers(since, 1960))
            elif when and when > 1919:
                # The register rounds many years up to 1945, 1960 and the tens that follow.
                start = when - int(random.integers(1, {1945: 24, 1960: 14}.get(when, 9))) if when in (1945, 1960, 1970, 1980, 1990, 2000) else when
                before = old and eaves > 9 and luck < .7 and start
            elif when and when < 1919:
                start = when
                before = old and start
            else:
                self.sure = 1
                high = eaves > limit
                start = int(random.triangular(since, since + .62 * (until - since), until)) if high else 0 if old else int(random.integers(since - 15, until - 10))
                before = high and old and start
            before = before and not lanes.contains(middle) and before
            sure = self.sure
            for (x, z, ux, uz, long, broad), (tall, rise, ink, along) in bodies:
                # Metal roofs came with the 19th century.
                ink = 2 if start < 1860 and ink > 2 and not famous else ink
                # Parts of one height keep it exactly.
                tall = eaves if abs(tall - eaves) < 1.6 else tall
                if tall < 2.2:
                    continue
                if not along:
                    ux, uz, long, broad = -uz, ux, broad, long
                if before and tall > 5:
                    self.sure = 2
                    put(x, z, ux, uz, long, broad, max(3.2, min(tall * .62, 11.5) * random.uniform(.85, 1.1)), 0, before, .2, min(broad * .45, 5), 2)
                self.sure = sure
                put(x, z, ux, uz, long, broad, min(31.8, tall), start, None, .2, float(np.clip(rise, 0, min(9, max(2, broad * .9)))) if rise > 1.1 else 0, ink)
            ground.append(shape)
        return unary_union([s.buffer(1) for s in ground])

    def grown(self, houses):
        """The trees that the survey sees: the highest points of all that is no house. Where a quarter of the time after 1850 lies, they came with it."""
        from scipy import ndimage
        built = np.zeros(self.rise.shape, bool)
        for x, z, ux, uz, long, broad, *_ in houses:
            a, b = np.meshgrid(np.arange(-long / 2 - 1.5, long / 2 + 1.5, .5), np.arange(-broad / 2 - 1.5, broad / 2 + 1.5, .5))
            i, j = ((x + a * ux - b * uz + self.x1) * 2).astype(int), ((z + a * uz + b * ux + self.z1) * 2).astype(int)
            built[np.clip(j, 0, built.shape[0] - 1), np.clip(i, 0, built.shape[1] - 1)] = True
        for kind, _, start, end, name, shape in self.shapes:
            if (shape.area and kind in 'hxtsbwf' or kind in 'xw') and name != 'Vyšehrad' and not end:
                rows, columns, inside = self.mask(shape, 4 if shape.area else 9)
                built[rows.start * 2:rows.stop * 2, columns.start * 2:columns.stop * 2] |= inside.repeat(2, 0).repeat(2, 1)
        heights = ndimage.gaussian_filter(np.where(built, 0, self.rise).astype('f4'), 1.6)
        top = (heights == ndimage.maximum_filter(heights, 21)) & (heights > 18)
        young = [(s[2], s[5]) for s in self.shapes if s[0] == 'g' and s[2] and 1850 < s[2] < 1940 and s[5].area]
        old = unary_union([s[5] for s in self.shapes if s[0] == 'g' and s[2] and s[2] < 1850 and s[5].area] + [s[0] for s in self.rows if s[1] == 'old'])
        shapely.prepare(old)
        for _, shape in young:
            shapely.prepare(shape)
        for j, i in zip(*np.nonzero(top)):
            red, green, blue = self.roof[max(0, j // 2 - 1):j // 2 + 2, max(0, i // 2 - 1):i // 2 + 2].reshape(-1, 3).mean(0)
            # Crowns are green, unlike masts and the roofs of sheds.
            if green < red * 1.04 or green < blue * 1.04:
                continue
            x, z = (i + .5) / 2 - self.x1, (j + .5) / 2 - self.z1
            tall = float(np.clip(self.rise[max(0, j - 2):j + 3, max(0, i - 2):i + 3].max() / 4, 4, 26))
            at = Point(x, z)
            start = None if old.contains(at) else next((s for s, g in young if g.contains(at)), None)
            yield x, z, tall, start and start + int(self.random.integers(0, 40)), None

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
            start, tall, old = when(shape.representative_point())
            # A high house in a village is younger than the village.
            start = start if old and (tall > 8 or eaves < 7) else min(1930, max(1815, start) + random.integers(3, 34) + (45 if old else 0))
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

    def walled(self, put, front, outline):
        """A walled town on a plan that shows its blocks but not the single houses (scripts/frankfurtmap.py), and the suburbs as the survey of
        today finds them. Quarters (C) say when houses came, how high they are, and what became of them:
          old    narrow houses that mostly stayed      new   wider ones, most of which made room for higher ones between 1862 and 1912
          gone   pulled down in the last year given    out   houses of today, built between the two years given
        Returns the ground of all."""
        random, last = self.random, self.city['span'][1]
        quarters = [b for b in self.blocks if b[0] == 'C']
        for _, shape, *_ in quarters:
            shapely.prepare(shape)

        def lay(rings):
            return shapely.make_valid(self.flat(Polygon(rings[0], [r for r in rings[1:] if len(r) > 2])))

        def quarter(at, *roles):
            return next((q for q in quarters if q[6] in roles and q[1].contains(at)), None)
        ground, self.fronts = [], []
        for shape in map(lay, self.sheet['plan']):
            home = quarter(shape.representative_point(), 'old', 'new', 'gone')
            if not home:
                continue
            _, _, share, first, end, tall, role = home
            self.fronts.append((first, shape))
            ground.append(shape)
            for part in shapely.get_parts(shape):
                if part.geom_type != 'Polygon':
                    continue
                broad, self.sure = 2 * part.area / part.length, 2
                if broad < 7 or part.area < 260:
                    built = end if role == 'gone' else None if role == 'old' or random.random() < .4 else int(random.integers(1866, 1908))
                    for x, z, ux, uz, long, thin in self.split(part):
                        put(x, z, ux, uz, long, thin, tall * random.uniform(.6, 1), first, built, .2)
                        if built and role == 'new':
                            put(x, z, ux, uz, long, thin, min(16.5, 6 + long) * random.uniform(.85, 1.05), built, None, .2)
                    continue
                deep = min(12 if role == 'new' else 10.5, broad * .85)
                for ring, inner in enumerate((.2, deep + 5.5)):
                    if ring and (broad < 26 or role == 'new'):
                        break
                    for line in outline(part, inner):
                        points = list(line.simplify(1.2).coords)
                        for a, b in zip(points, points[1:]):
                            # Each stretch of some 35 metres was renewed at one time.
                            length = math.dist(a, b)
                            parts = max(1, round(length / 35))
                            for i in range(parts):
                                piece = shapely.ops.substring(LineString([a, b]), length * i / parts, length * (i + 1) / parts)
                                kept = role == 'gone' or random.random() < share
                                again = end if role == 'gone' else None if kept else int(random.triangular(1862, 1890, 1912))
                                front(piece, [4.8, 5.6, 6.6, 7.8, 9.5] if role != 'new' else [8, 10, 12, 14.5], deep, tall * (.72 if ring else 1), .9 if role != 'new' else .5, first, again)
                                if again and not kept:
                                    front(piece, [11, 13, 15.5, 18], deep + .8, 16.4 if role == 'new' else 14.8, .6, again, None)
        # Whole outlines of today. What was built after the war only keeps its ground.
        for rings, eaves, top, slope in self.sheet['measured']:
            shape = lay(rings)
            home = quarter(shape.representative_point(), 'out')
            if not home or shape.area > 1500:
                continue
            _, _, _, first, end, tall, _ = home
            start, size = int(random.triangular(first, first + (end - first) * .6, end)), shape.area
            fits = slope > .35 and eaves < 21.5 and top < 30
            self.sure = 0 if fits else 1
            high = eaves if fits else (tall if size > 90 else 4.5 if size < 55 else 8) * random.uniform(.88, 1.08)
            for x, z, ux, uz, long, broad in self.split(shape):
                put(x, z, ux, uz, long, broad, max(2.6, min(high, 5 + 2.2 * min(long, broad))), start, None, .2, min(top - eaves, broad * .8) if fits else None)
            ground.append(shape)
        return unary_union([s.buffer(1) for s in ground])

    def homes(self, put):
        """The houses of a plan that draws every one of them (scripts/berlin1910.py), and what stood on their ground before. Known are the outline
        of about 1910, its yards, and the height of what still stands. When a house came follows from the quarter and from the size of its plot:
        first a low house on the street alone, then a higher one, and from about 1862 on the tenements with wings and houses in the yards."""
        random, last = self.random, self.city['span'][1]
        grown = sorted(((s[2] or 0, s[5]) for s in self.shapes if s[0] == 'g' and s[5].area), key=lambda g: g[0])
        tree, ground = shapely.STRtree([g for _, g in grown]), []
        spots = [Point(*self.place(*p['at'])) for p in self.plots]
        reached = {}
        for i, k in zip(*tree.query(spots, predicate='within')):
            reached[i] = min(reached.get(i, 9999), grown[k][0])
        for i, plot in enumerate(self.plots):
            start, bodies, luck = reached.get(i, 1880), [], random.random()
            for lon, lat, ux, uz, long, broad, street in plot['bodies']:
                x, z = self.place(lon, lat)
                bodies.append((x, z, ux, uz, long, broad, street))
                a, b = (long / 2 * ux, long / 2 * uz), (-broad / 2 * uz, broad / 2 * ux)
                ground.append(Polygon([(x + s * a[0] + t * b[0], z + s * a[1] + t * b[1]) for s, t in ((1, 1), (1, -1), (-1, -1), (-1, 1))]))
            fronts = [b for b in bodies if b[6]]
            private, small, tall = plot['kind'] == 'house', plot['wide'] < 11.5 or plot['area'] < 280, plot.get('tall')
            old = start < 1740
            # In the oldest quarters small plots often kept their house of the 18th century.
            stays = private and old and small and luck < .62 and not (tall and tall > 15)
            built = min(1908, max(start + random.integers(2, 12), int(random.triangular(1862, 1886, 1908)))) if start < 1890 else min(1908, start + random.integers(0, 9))
            if not private:
                built = min(1908, max(start, int(random.triangular(1825, 1885, 1908))))
            storeys = random.choice([2, 3], p=[.62, .38]) if old else random.choice([1, 2, 3], p=[.3, .5, .2])
            now = built
            if private and start < 1850:
                # The low house, and in the old quarters a higher one after it.
                again = int(max(start + 8, random.triangular(1715, 1765, 1835))) if old else built
                self.sure = 2
                for x, z, ux, uz, long, broad, _ in fronts:
                    put(x, z, ux, uz, long, min(broad, 13.5), 3.1 * storeys * random.uniform(.94, 1.1), start, min(again, built), .2)
                if old:
                    self.sure = 1 if stays else 2
                    high, end = 3.25 * (3 if luck < .4 or not small else 4) * random.uniform(.93, 1.05), None if stays else built
                    for x, z, ux, uz, long, broad, street in bodies:
                        if street or stays or long * broad > 45 and random.random() < .45:
                            put(x, z, ux, uz, long, broad, high if street else high * random.uniform(.55, .85), again, end, .2)
            if stays:
                continue
            # Eaves stood at 22 metres at most.
            high = tall or (random.choice([14.6, 18.2, 20.6], p=[.16, .42, .42]) if private else random.uniform(14, 19.5)) * random.uniform(.97, 1.04)
            self.sure = 0 if tall else 1
            for x, z, ux, uz, long, broad, street in bodies:
                own = high if street or not private or long * broad > 90 else high * random.choice([1, .86, .45], p=[.55, .25, .2])
                put(x, z, ux, uz, long, broad, max(2.8, min(own, 5 + 2.2 * min(long, broad))), now, None, .2, min(plot['rise'], broad * .8) if tall and 'rise' in plot else None)
        return unary_union([g.buffer(1) for g in ground])

    def scanned(self, put):
        """The houses of today and those before them on the same plots, as scripts/viennamap.py measured and derived them. Returns the ground of all."""
        ground, squares = [], [(start, shape) for kind, _, start, last, _, shape in self.shapes if kind == 'a' or kind == 'o' and not last]
        spots = shapely.points([self.place(h[0], h[1]) for h in self.measured['houses'] if h[4] * h[5] >= 45])
        near = shapely.STRtree(spots)
        for lon, lat, ux, uz, long, broad, tall, start, end, rise, sure in self.measured['houses']:
            x, z = self.place(lon, lat)
            # Stairs and sheds in the yards, and small bodies that stand alone like towers.
            if long * broad < 45 or tall > 1.3 * broad and long * broad < 260 and len(near.query(Point(x, z), 'dwithin', 22)) - len(near.query(Point(x, z), 'dwithin', 4)) < 2:
                continue
            # Squares and parks of the town file stay free.
            since = [a or 0 for a, square in squares if square.contains(Point(x, z))]
            if since:
                end = min(end or 9999, min(since))
                if end <= (start or 0):
                    continue
            self.sure = sure
            put(x, z, ux, uz, long, broad, tall, start, end, .2, rise)
            if not end:
                a, b = (long / 2 * ux, long / 2 * uz), (-broad / 2 * uz, broad / 2 * ux)
                ground.append(Polygon([(x + s * a[0] + t * b[0], z + s * a[1] + t * b[1]) for s, t in ((1, 1), (1, -1), (-1, -1), (-1, 1))]))
        return unary_union([g.buffer(1) for g in ground])

    def place(self, lon, lat):
        return (lon - self.lon0) * self.k, (self.lat0 - lat) * METRES

    def wood(self, region):
        """The trees that a survey measured around the castles of a region (src/castles/region.js). Two thirds of them are enough here.
        With "mapped" the single trees and rows of trees that OpenStreetMap knows today."""
        if region == 'mapped':
            for row in self.plan.layers['land'][0]:
                if row['class'] in ('tree', 'tree_row'):
                    shape = self.flat(shapely.from_wkb(row['geometry']))
                    spots = [shape] if shape.geom_type == 'Point' else [shape.interpolate(at) for at in np.arange(0, shape.length, 9)]
                    yield from ((p.x, p.y, self.random.uniform(8, 13)) for p in spots)
            return
        script = f"""
            import {{readFileSync}} from 'node:fs'
            const {{members,layOut}}=await import('./src/castles/region.js'),dem=n=>{{const b=readFileSync(`public/castles/${{n}}.dem`);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}},all=members['{region}']
            const {{trees}}=layOut('{region}','{region}',Object.fromEntries([['region',dem('{region}.region')],...all.map(c=>[c.id,dem(c.id)])]))
            console.log(JSON.stringify([all.find(c=>c.id==='{region}').spot,...trees.map(t=>[t.x,t.z,t.h])]))"""
        spot, *trees = json.loads(subprocess.run(['node', '--input-type=module', '-e', script], cwd=root, capture_output=True, check=True, text=True).stdout)
        (ox, oz), k = self.place(*spot), math.cos(math.radians(self.lat0)) / math.cos(math.radians(spot[1]))
        for x, z, tall in trees:
            if self.random.random() < .67:
                yield ox + x * k, oz + z, tall

    def trees(self, dense, only, houses):
        random, out, taken = self.random, [], self.taken
        if self.parts:
            out = list(self.grown(houses))
            print(len(out), 'trees')
            return out
        for shape, how, start, end in self.rows:
            if how.startswith('wood'):
                out += [(x, z, tall, start, end) for x, z, tall in self.wood(how[5:]) if shape.contains(Point(x, z))]
                continue
            if how == 'crowns':
                # The measured trees of today.
                shapely.prepare(shape)
                spots = [(*self.place(lon, lat), tall) for lon, lat, tall in self.measured['crowns']]
                out += [(x, z, tall, start, end) for x, z, tall in spots if shape.contains(Point(x, z))]
                continue
            # How tall they are may follow behind an @.
            how, _, tall = how.partition('@')
            size = (float(tall) * .8, float(tall) * 1.2) if tall else None
            if how.startswith('grove'):
                gap = float(how[5:] or 7.5)
                # Wide gaps would show as a grid.
                off = gap * .42 if self.measured else 1.5 if gap < 16 else gap * .4
                for part in shapely.get_parts(shape):
                    west, north, east, south = part.bounds
                    for x in np.arange(west, east, gap):
                        for z in np.arange(north, south, gap):
                            px, pz = x + random.uniform(-off, off), z + random.uniform(-off, off)
                            if abs(px) < self.x1 and abs(pz) < self.z1 and part.contains(Point(px, pz)):
                                out.append((px, pz, random.uniform(*(size or (9, 14))), start, end))
                continue
            for part in shapely.get_parts(shapely.line_merge(shape) if shape.geom_type == 'MultiLineString' else shape):
                for off in map(float, how.split(',')):
                    line = part.offset_curve(off)
                    for at in np.arange(4, line.length, 9):
                        p = line.interpolate(at)
                        out.append((p.x, p.y, random.uniform(*(size or (9, 12.5))), start, end))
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
        known, since = self.sheet is not None, self.city.get('pack', [1400])[0]
        if self.plots:
            print([sum(h[10] == k for h in houses) for k in range(4)], 'measured, drawn on the plan of 1910, older on the same plot, invented')
        if self.measured:
            print([sum(h[10] == k for h in houses) for k in range(4)], 'measured, on an outline of today, older on the same plot, invented')
        if self.parts:
            print([sum(h[10] == k for h in houses) for k in range(4)], 'with a year, without one, the lower house before, invented')
        if self.city.get('standing'):
            print([sum(h[10] == k for h in houses) for k in range(4)], 'measured, on an outline of today, the same before 1755, invented')
        # What is known of each house beyond its size needs two more bytes. The highest bit of the count says so.
        more = any(len(h) > 9 for h in houses)
        rows = np.zeros(len(houses), dtype=[('x', '<i2'), ('z', '<i2'), ('turn', 'u1'), ('l', 'u1'), ('w', 'u1'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), *([('rise', 'u1'), ('sure', 'u1')] if more else [])])
        for i, (x, z, ux, uz, long, broad, tall, start, *rest) in enumerate(houses):
            angle = math.atan2(uz, ux)
            turn = angle % math.pi / math.pi * 256
            end, rise, sure, kind, street, corner = (*rest, *(None, None, 0, 0, 0, 0)[len(rest):])
            # Directions count for half a turn only, so the street may come to lie on the other side.
            if angle < 0 or round(turn) == 256:
                street = -street
            row = (round(x * 4), round(z * 4), round(turn) % 256, min(255, round(long * 8)), min(255, round(broad * 8)), min(255, round(tall * 8)), year(int(start), since=since), year(end, True, since))
            rows[i] = (*row, 255 if rise is None else min(254, round(rise * 8)), sure | kind << 3 | (street < 0) << 6 | corner << 7) if more else row
        green = np.zeros(len(trees), dtype=[('x', '<i2'), ('z', '<i2'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), ('_', 'u1')])
        for i, (x, z, tall, start, end) in enumerate(trees):
            green[i] = (round(x * 4), round(z * 4), min(255, round(tall * 8)), year(start, since=since), year(end, True, since), 0)
        out = root / f'public/plans/{self.name}-town.dem'
        out.write_bytes(b''.join(np.uint32(n).astype('<u4').tobytes() + r.tobytes() for n, r in ((len(rows) | more << 31, rows), (len(green), green))))
        data = {'items': self.items, 'roofs': self.roofs()}
        if known:
            # The blocks of closed fronts, for the streets around them: the year they stood, then rings with corners in half metres.
            data['blocks'] = [[start, *([round(v * 2) for p in ring.simplify(1).coords[:-1] for v in p] for part in shapely.get_parts(shape) if part.geom_type == 'Polygon' for ring in (part.exterior, *part.interiors))] for start, shape in self.fronts]
            print([sum(h[10] == k for h in houses) for k in range(4)], 'measured, drawn or on an outline of today, along drawn blocks, invented')
        text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        (root / f'public/plans/{self.name}-town.json').write_text(text)
        print(out.stat().st_size, 'and', len(text), 'bytes')


if __name__ == '__main__':
    for city in sys.argv[2:]:
        Town(city).build()
