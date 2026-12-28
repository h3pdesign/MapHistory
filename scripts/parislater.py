"""Build the houses and trees of Paris from 1889 to today: python3 scripts/parislater.py SOURCES

The earlier city, up to 1789, comes from scripts/cityhouses.py, which also describes the files. This one writes
public/plans/paris-later-town.json and .dem for src/parisLater3d.js. Years are counted singly from 1800, heights in
half metres, lengths and widths in quarter metres.

SOURCES holds bd.json, all buildings of the layer BDTOPO_V3:batiment of https://data.geopf.fr/wfs/ows inside the ground of the view
(IGN, Licence Ouverte 2.0; date_d_apparition and hauteur), and paris_land.parquet, the extract of Overture Maps, for single trees.

Each building stands on its own ground, simplified to rectangles, with its measured height. Where the year is missing, it is that
of the nearest building of about the same height. Where the building of today came after 1891, an older house is assumed on its
ground before, always inside the city of 1850, less often towards the wall of 1844 and beyond it; those houses are invented.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Point

import cityhouses
from cityhouses import Town, plans, root

OLD, STONE, BRICK, SLAB, RECENT, TOWER, COTTAGE, SHED = range(8)
FIRST, LAST = 1889, 2026


class Later(Town):
    def __init__(self):
        Town.__init__(self, 'paris')
        script = "import('./src/parisLater3d.js').then(m=>console.log(JSON.stringify(m.parisLater3d)))"
        self.city = json.loads(cityhouses.subprocess.run(['node', '-e', script], cwd=root, capture_output=True, check=True, text=True).stdout)
        self.random = np.random.default_rng(1889)

    def build(self):
        self.name = 'paris-later'
        plan = root / 'public/plans/paris.json'
        link = root / 'public/plans/paris-later.json'
        link.write_bytes(plan.read_bytes())
        try:
            self.read()
        finally:
            link.unlink()
        self.wide, self.high = int(2 * self.x1), int(2 * self.z1)
        random, models = self.random, self.city['models']
        # Named buildings and the river keep their ground.
        keep = np.zeros((self.high, self.wide), bool)
        grounds = {}
        for kind, _, start, end, name, shape in self.shapes:
            if kind == 'g' and start in (1790, 1850):
                grounds[start] = shape
            if not shape.area or (end or 9999) < FIRST:
                continue
            if kind == 'h' and shape.area > 400 or name in models and kind not in 'rgoij':
                whole = shape if kind == 'h' or shape.geom_type != 'Polygon' else shapely.Polygon(shape.exterior)
                rows, columns, inside = self.mask(whole, 0 if kind == 'h' else 2)
                keep[rows, columns] |= inside
        for shape in grounds.values():
            shapely.prepare(shape)
        raw = []
        for f in json.loads((Path(sys.argv[1]) / 'bd.json').read_text()):
            p = f['properties']
            shape = shapely.make_valid(shapely.force_2d(self.flat(shapely.geometry.shape(f['geometry']))))
            at, high = shape.representative_point(), p['hauteur'] or 0
            if p['construction_legere'] or p['etat_de_l_objet'] != 'En service' or not (abs(at.x) < self.x1 - 25 and abs(at.y) < self.z1 - 25):
                continue
            town = grounds[1850].contains(at)
            if shape.area < (70 if town else 130) or not high and shape.area < 150 or high and high < 2.6:
                continue
            year = int((p['date_d_apparition'] or '0')[:4])
            raw.append((shape, at, high or 5, year if year <= LAST else 0, p['usage_1'] or '', town))
        dated = [r for r in raw if r[3]]
        tree = shapely.STRtree([r[1] for r in dated])
        houses = []

        def add(rects, high, start, end, sure, kind):
            for x, z, ux, uz, long, broad in rects:
                a, b = self.spots(x, z, ux, uz, long, broad)
                if long > 2.6 and broad > 2.6 and keep[a, b].mean() < .3:
                    houses.append((x, z, ux, uz, long, broad, high, start, end, sure, kind))
        for shape, at, high, year, use, town in raw:
            sure = 0
            if not year:
                near = tree.query_nearest(at, max_distance=250, all_matches=False)
                around = tree.query(at.buffer(70))
                alike = [i for i in around if abs(dated[i][2] - high) < 3.5]
                pick = min(alike or near, key=lambda i: dated[i][1].distance(at), default=None)
                year, sure = dated[pick][3] if pick is not None else 1930, 1
                # Houses above the old limit of 31 metres came with the building rules of the 1960s.
                if high > 35:
                    year = max(year, 1968)
            if high > 45:
                year = max(year, 1965)
            large = shape.area
            # What stands for the most part on the ground of a named building is that building.
            rows, columns, inside = self.mask(shape if shape.geom_type == 'Polygon' else shape.convex_hull, 0)
            if inside.any() and keep[rows, columns][inside].mean() > .5:
                continue
            if high > 37:
                kind = TOWER
            elif high < 6.5 and (use in ('Industriel', 'Commercial et services', 'Annexe', 'Indifférencié') or large < 60 or large > 500):
                kind = SHED
            elif high < 9.5 and large < 260:
                kind = COTTAGE
            else:
                kind = OLD if year < 1850 else STONE if year < 1915 else BRICK if year < 1946 else SLAB if year < 1976 else RECENT
            simple = shape.simplify(.8 if town else 1.6)
            rects = list(self.parts(simple))
            # Of small wings in the yard only those that show from above.
            most = max((r[4] * r[5] for r in rects), default=0)
            rects = [r for r in rects if r[4] * r[5] > min(45 if town else 80, most * .5)]
            start = max(1800, year)
            add(rects, min(high, 126), start, None, sure, kind)
            if start > FIRST + 2 and high > 4:
                inner = grounds[1790].contains(at)
                if random.random() < (1 if inner else .62 if town else .16):
                    tall = random.uniform(13, 19) if inner else random.uniform(6, 15) if town else random.uniform(4, 8)
                    big = [r for r in rects if r[4] * r[5] > 90][:3] or rects[:1]
                    add(big, min(high * 1.15, tall), 1800, start - 1, 2, STONE if inner and random.random() < .5 else COTTAGE if tall < 7 else OLD)
        print(len(houses), 'rectangles', [sum(h[9] == k for h in houses) for k in range(3)], [sum(h[10] == k for h in houses) for k in range(8)])
        for y in (1889, 1930, 2026):
            print(y, sum(h[7] <= y <= (h[8] or 9999) for h in houses))
        self.write(houses, self.green(keep))

    def parts(self, shape):
        """Rectangles for a building, larger than those of split(): only what bends or has a court is cut."""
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
            if long > 60 or part.area > 90 and full < .56 or part.area > 420 and full < .74:
                x, z = box.centroid.x, box.centroid.y
                half = shapely.Polygon([(x - uz * 999, z + ux * 999), (x + uz * 999, z - ux * 999), (x + (ux + uz) * 999, z + (uz - ux) * 999), (x + (ux - uz) * 999, z + (uz + ux) * 999)])
                yield from self.parts(part.intersection(half))
                yield from self.parts(part.difference(half))
            else:
                fit = math.sqrt(full)
                yield part.centroid.x, part.centroid.y, ux, uz, long * fit, broad * fit

    def green(self, keep):
        """Single trees of the map; of every wood and crowded park only some."""
        import pyarrow.parquet as pq
        out, cells = [], {}
        for row in pq.read_table(Path(sys.argv[1]) / 'paris_land.parquet').to_pylist():
            if row['subtype'] != 'tree' or row['class'] != 'tree':
                continue
            p = shapely.from_wkb(row['geometry'])
            if p.geom_type != 'Point':
                continue
            x, z = self.place(p.x, p.y)
            if abs(x) > self.x1 - 30 or abs(z) > self.z1 - 30:
                continue
            i, j = int(x + self.x1), int(z + self.z1)
            cell = int(x // 17), int(z // 17)
            if keep[j, i] or cells.get(cell, 0) >= 1:
                continue
            cells[cell] = 1
            out.append((x, z, self.random.uniform(8, 14)))
        for shape, how, *_ in self.rows:
            gap = float(how[5:] or 9)
            for part in shapely.get_parts(shape):
                west, north, east, south = part.bounds
                for x in np.arange(west, east, gap):
                    for z in np.arange(north, south, gap):
                        q = Point(x + self.random.uniform(-3, 3), z + self.random.uniform(-3, 3))
                        if part.contains(q) and (int(q.x // 17), int(q.y // 17)) not in cells:
                            out.append((q.x, q.y, self.random.uniform(8, 14)))
        print(len(out), 'trees')
        return out

    def write(self, houses, trees):
        rows = np.zeros(len(houses), dtype=[('x', '<i2'), ('z', '<i2'), ('turn', 'u1'), ('l', 'u1'), ('w', 'u1'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), ('rise', 'u1'), ('sure', 'u1')])
        for i, (x, z, ux, uz, long, broad, tall, start, end, sure, kind) in enumerate(houses):
            turn = math.atan2(uz, ux) % math.pi / math.pi * 256
            rows[i] = (round(x * 4), round(z * 4), round(turn) % 256, min(255, round(long * 4)), min(255, round(broad * 4)), round(tall * 2), start - 1800, 255 if end is None else end - 1800, 255, sure | kind << 3)
        green = np.zeros(len(trees), dtype=[('x', '<i2'), ('z', '<i2'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), ('_', 'u1')])
        for i, (x, z, tall) in enumerate(trees):
            green[i] = (round(x * 4), round(z * 4), round(tall * 8), 0, 255, 0)
        out = root / 'public/plans/paris-later-town.dem'
        out.write_bytes(b''.join(np.uint32(n).astype('<u4').tobytes() + r.tobytes() for n, r in ((len(rows) | 1 << 31, rows), (len(green), green))))
        text = json.dumps({'items': self.items, 'roofs': self.roofs()}, ensure_ascii=False, separators=(',', ':'))
        (root / 'public/plans/paris-later-town.json').write_text(text)
        print(out.stat().st_size, 'and', len(text), 'bytes')


if __name__ == '__main__':
    Later().build()
