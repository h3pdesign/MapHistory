"""Streets, quays and the canal of Wismar's old town in 3D: python3 scripts/wismar_town.py FOLDER

Writes src/castles/towns/wismarGround.js, which src/castles/wismarGround.js draws. FOLDER holds extracts of Overture Maps (OpenStreetMap,
ODbL) as wismar_segment.parquet and wismar_water.parquet; heights come from the terrain model that scripts/castle_survey.py left in
CASTLE_TILES (GeoBasis-DE/M-V). All numbers are decimetres, each line starts with its place and goes on with steps.
"""
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import rasterio
import shapely
from pyproj import Transformer
from shapely.geometry import LineString, Polygon, box
from shapely.ops import linemerge, unary_union

root, folder = Path(__file__).resolve().parents[1], Path(sys.argv[1])
lon, lat = map(float, re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', (root / 'src/castles/wismar.js').read_text()).groups())
here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
local, zone = Transformer.from_crs(4326, here, always_xy=True), Transformer.from_crs(here, 25833, always_xy=True)
tile = rasterio.open(next(Path(os.environ.get('CASTLE_TILES', '/tmp/castle-tiles')).glob('dgm_mv_*_760.tif')))
land = tile.read(1)
WIDTH = {'residential': 11, 'tertiary': 13, 'secondary': 13, 'pedestrian': 11, 'living_street': 10, 'unclassified': 11, 'unknown': 6, 'service': 5}
OLD = Polygon([(-500, 60), (-430, 10), (-290, 0), (-240, -190), (-190, -320), (-150, -440), (0, -470), (190, -470), (350, -400), (450, -200), (440, 90), (330, 230), (260, 400), (120, 560), (-60, 560), (-280, 430), (-440, 170)])


def rows(kind):
    for r in pq.read_table(folder / f'wismar_{kind}.parquet').to_pylist():
        r['g'] = shapely.make_valid(shapely.transform(shapely.from_wkb(r['geometry']), lambda p: np.c_[local.transform(p[:, 0], p[:, 1])] * [1, -1]))
        yield r


def height(x, z, reach=0):
    e, n = zone.transform(x, -z)
    c, r = ~tile.transform * (e, n)
    r, c = int(r), int(c)
    return float(np.min(land[max(0, r - reach):r + reach + 1, max(0, c - reach):c + reach + 1]))


def lines(g):
    return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > 4]


def steps(points):
    q = np.round(np.asarray(points, float) * 10).astype(int)
    return ','.join(map(str, np.diff(q, axis=0, prepend=np.zeros((1, q.shape[1]), int)).ravel()))


ways, sea, canals = {}, [], []
for r in rows('segment'):
    if r['subtype'] != 'road' or r['class'] not in WIDTH or r['g'].geom_type != 'LineString':
        continue
    if r['class'] == 'service' and not r['g'].intersects(OLD):
        continue
    ways.setdefault(WIDTH[r['class']], []).append(r['g'].intersection(box(-690, -690, 690, 690)))
for r in rows('water'):
    if r['class'] == 'ocean':
        sea.append(r['g'].intersection(box(-1390, -1390, 1390, 1390)))
    elif 'Line' in r['g'].geom_type and (r.get('names') or {}).get('primary') == 'Mühlenbach':
        canals.append(r['g'].intersection(box(-240, -330, 470, -195)))
streets = ';'.join(f'{w}:' + '/'.join(steps(p.simplify(.5).coords) for p in lines(linemerge([q for g in gs for q in lines(g)]))) for w, gs in sorted(ways.items()))
sea = unary_union(sea).simplify(.3)
polygons = [p for p in getattr(sea, 'geoms', [sea]) if p.geom_type == 'Polygon' and p.area > 40]
basins = ';'.join('/'.join(steps(list(r.coords)[:-1]) for r in [p.exterior, *p.interiors]) for p in polygons)
canal = []
for line in lines(linemerge([q for g in canals for q in lines(g)])):
    line = line.simplify(.3)
    n = max(1, round(line.length / 6))
    points = []
    for i in range(n + 1):
        a, b, m = (line.interpolate(np.clip((i + d) / n, 0, 1), normalized=True) for d in (-.3, .3, 0))
        l = math.hypot(b.x - a.x, b.y - a.y) or 1
        nx, nz = -(b.y - a.y) / l, (b.x - a.x) / l
        # The water, and the ground four and a half metres to both sides.
        points.append((m.x, m.y, height(m.x, m.y, 2), height(m.x + nx * 5, m.y + nz * 5), height(m.x - nx * 5, m.y - nz * 5)))
    canal.append(steps(points))
text = "// Written by scripts/wismar_town.py from OpenStreetMap through Overture Maps (ODbL) and the terrain model of Mecklenburg-Vorpommern. See there.\n"
text += f"export const STREETS='{streets}'\nexport const SEA='{basins}'\nexport const CANAL='{'/'.join(canal)}'\n"
(root / 'src/castles/towns/wismarGround.js').write_text(text)
print(len(streets), len(basins), len(canal), sum(len(c) for c in canal), [p.bounds for p in polygons])
for c in canal:
    print(c[:300])
