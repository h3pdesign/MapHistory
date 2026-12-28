"""Measured lines of the redoubts of Dybbøl in 3D: python3 scripts/castle_dybbol.py FOLDER

Writes src/castles/dybbolLand.js: heights, shore, redoubts, trenches, batteries, houses and ways in metres around the spot of
src/castles/dybbol.js. What stood in 1864 comes from data/dybbol.txt and data/plans/dybbol.txt (Plan VIII of Graf Waldersee, 1865),
the heights from Copernicus GLO-30 with houses and trees taken off, what stands today from Overture Maps: FOLDER holds its extracts
dybbol_{building,segment,water,land}.parquet around the place. Needs numpy, scipy, rasterio, shapely, pyproj and pyarrow.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
import shapely
from pyproj import Transformer
from scipy import ndimage
from shapely.geometry import LineString, Point, Polygon, box

sys.path.insert(0, str(Path(__file__).parent))
from castle_land import grid  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
LON, LAT = 9.7560, 54.9085
WEST, NORTH, CELL, COLS, ROWS = -2700, -2460, 60, 91, 83
DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'
to = Transformer.from_crs('EPSG:4326', f'+proj=aeqd +lat_0={LAT} +lon_0={LON} +units=m +ellps=WGS84', always_xy=True)


def spot(lon, lat):
    x, y = to.transform(lon, lat)
    return x, -y


def base(v, n):
    out = ''
    for _ in range(n):
        out = DIGITS[int(v) % 36] + out
        v = int(v) // 36
    return out


def lines(text):
    """'lon,lat lon,lat + lon,lat' as lines in metres."""
    return [[spot(*map(float, p.split(','))) for p in part.split()] for part in text.split('+')]


def write(all_lines, digits=0):
    form = (lambda v: str(round(v))) if not digits else (lambda v: f'{v:.{digits}f}'.rstrip('0').rstrip('.'))
    return '|'.join(' '.join(f'{form(x)},{form(z)}' for x, z in line) for line in all_lines)


def rows(folder, kind):
    for r in parquet.read_table(Path(folder) / f'dybbol_{kind}.parquet').to_pylist():
        shape = shapely.transform(shapely.from_wkb(bytes(r['geometry'])), lambda p: np.array([spot(*q) for q in p]))
        yield r.get('class'), (r.get('names') or {}).get('primary'), r, shape


def oblong(shape):
    """The smallest rectangle around a shape: middle, bearing of its long side, length, width."""
    ring = list(shape.minimum_rotated_rectangle.exterior.coords)
    (a, b), (c, d), (e, f) = ring[:3]
    one, two = math.hypot(c - a, d - b), math.hypot(e - c, f - d)
    dx, dz = (c - a, d - b) if one >= two else (e - c, f - d)
    mid = shape.minimum_rotated_rectangle.centroid
    return mid.x, mid.y, math.degrees(math.atan2(dx, -dz)) % 180, max(one, two), min(one, two)


def main(folder):
    out = {}
    # Heights, without houses and woods.
    high = grid(LON, LAT, 181, 30)
    bare = ndimage.gaussian_filter(ndimage.percentile_filter(high, 28, 5), 1.0)
    out['ground'] = '\n'.join(''.join(base(max(0, min(1295, round(10 * float(bare[90 + (NORTH + j * CELL) // 30, 90 + (WEST + i * CELL) // 30])))), 2) for i in range(COLS)) for j in range(ROWS))
    frame = box(WEST - 60, NORTH - 60, WEST + (COLS + 1) * CELL, NORTH + (ROWS + 1) * CELL)
    sea = shapely.union_all([s.buffer(0) for kind, _, _, s in rows(folder, 'water') if kind in ('ocean', 'strait', 'bay') and s.area]).intersection(frame).simplify(5)
    out['sea'] = write([list(p.exterior.coords)[:-1] for p in getattr(sea, 'geoms', [sea]) if p.area > 4000])

    siege, plan = [], []
    for path, rowsof in ((ROOT / 'data/dybbol.txt', siege), (ROOT / 'data/plans/dybbol.txt', plan)):
        for line in path.read_text().splitlines():
            if line and not line.startswith('#'):
                rowsof.append([p.strip() for p in line.split('|')])

    def drawn(kind, name):
        return next(lines(r[5]) for r in siege if r[0] == kind and r[3] == name)
    works = [r for r in plan if r[0] == 'f' and r[3] == '1865']
    out['works'] = write([lines(r[7].removeprefix('poly:'))[0] for r in works], 1)
    out['trenches'] = write(drawn('t', 'Trenches between the redoubts') + drawn('t', 'Cover for the reserves'))
    out['second'] = write(drawn('t', 'Second line with lunettes A to D'))
    out['head'] = write(drawn('t', 'Bridgehead'))
    out['bridges'] = write(drawn('x', 'Bridges to Sønderborg'))
    out['parallels'] = write([l for r in siege if r[0] == 'u' for l in lines(r[5])])
    guns = {}
    for r in siege:
        if r[0] in 'bc':
            (x, z), (u, v) = lines(r[5])[0]
            if abs(x) < 2650 and abs(z) < 2400:
                guns.setdefault(r[0] + ('9' if r[1] == '8' else r[1]), []).append((r[3] if r[0] == 'b' else '0', x, z, math.degrees(math.atan2(u - x, z - v)) % 360))
    out['batteries'] = '|'.join(f'{k[0]} {n} {round(x)} {round(z)} {round(t)}' for k, all_ in guns.items() if k[1] != '9' for n, x, z, t in all_)
    # Farms and houses of 1864: an oblong for each block of the plan. kind 0 in the country, 1 the barracks, 2 the town.
    burnt = [Polygon(l).buffer(3) for r in siege if r[0] == 'v' for l in lines(r[5])]
    farms = []
    for r in plan:
        if r[0] == 'x' and r[7].startswith('poly:'):
            for part in r[7].split('+'):
                shape = Polygon(lines(part.removeprefix('poly:'))[0]).buffer(0)
                x, z, turn, l, w = oblong(shape)
                if abs(x) < 2650 and abs(z) < 2400:
                    farms.append((1 if 'barracks' in r[5] else 2 if r[5] == 'Sønderborg' or x > 1650 else 0, x, z, turn, l, w, any(b.contains(Point(x, z)) for b in burnt)))
    out['farms'] = '|'.join(f'{k} {round(x)} {round(z)} {round(t)} {round(l)} {round(w)} {int(b)}' for k, x, z, t, l, w, b in farms)
    out['roads'] = write([LineString(l).simplify(2).coords for r in plan if r[0] == 'r' and r[7].startswith('line:') for l in lines(r[7].replace('line:', ''))])

    # Today: houses with more than 80 square metres, ways for cars and the paths on the hill.
    houses, named = [], []
    for kind, name, r, s in rows(folder, 'building'):
        x, z, turn, l, w = oblong(s)
        near = math.hypot(x, z)
        if -120 < x < -40 and 150 < z < 215 or name in ('Dybbøl Mølle', 'Sønderborg Slot') or 60 < x < 190 and 120 < z < 220:
            named.append((x, z, turn, l, w, name or '-'))
        elif s.area > 80 and near < 2150 and kind not in ('shed', 'garage', 'roof', 'slurry_tank'):
            houses.append((x, z, turn, min(l, 170), min(w, 170)))
    out['houses'] = ''.join(base(x + 2700, 3) + base(z + 2700, 3) + base(t / 5, 1) + base(min(1295, l * 5), 2) + base(min(1295, w * 5), 2) for x, z, t, l, w in houses)
    out['named'] = '|'.join(f'{x:.1f} {z:.1f} {t:.0f} {l:.1f} {w:.1f} {n}' for x, z, t, l, w, n in named)
    ways = {}
    for kind, _, r, s in rows(folder, 'segment'):
        rank = 0 if kind in ('motorway', 'trunk', 'primary', 'secondary') else 1 if kind in ('tertiary', 'residential', 'unclassified') else 2 if kind in ('path', 'footway', 'track', 'service') else None
        area = Point(0, 0).buffer(2150) if rank != 2 else box(-330, -1330, 480, 1330)
        s = s.intersection(area) if rank is not None else None
        if s is not None and not s.is_empty:
            ways.setdefault(rank, []).extend(p for p in getattr(s, 'geoms', [s]) if p.length > (40 if rank == 2 else 25))
    out['ways'] = ';'.join(write([l.simplify(2.5 if k < 2 else 3).coords for l in getattr(shapely.line_merge(shapely.union_all(ways[k])), 'geoms')]) for k in range(3))
    german = [i for i in json.loads((ROOT / 'public/plans/dybbol.json').read_text())['items'] if 'German Redoubt' in i[5] or 'King' in i[5]]
    out['german'] = write([[spot(*p) for p in np.cumsum(np.array(i[10][0]).reshape(-1, 2), 0) / 1e6] for i in german])
    woods = shapely.union_all([s.buffer(0) for kind, _, _, s in rows(folder, 'land') if kind in ('forest', 'wood', 'scrub') and s.area > 900]).intersection(Point(0, 0).buffer(2100)).simplify(8)
    out['woods'] = write([list(p.exterior.coords)[:-1] for p in getattr(woods, 'geoms', [woods]) if p.area > 900])
    text = ("// Written by scripts/castle_dybbol.py from data/dybbol.txt, data/plans/dybbol.txt, Copernicus GLO-30 and Overture Maps (OpenStreetMap).\n// Metres around 9.7560 E, 54.9085 N, x to the east, z to the south.\nexport default {\n"
            + ',\n'.join(f'{k}:`{v}`' for k, v in out.items() if v) + '\n}\n')
    (ROOT / 'src/castles/dybbolLand.js').write_text(text)
    print({k: len(v) for k, v in out.items()}, len(text), 'houses', len(houses), 'farms', len(farms))
    for n in named:
        print(n)


main(sys.argv[1])
