"""Bring the measured land and houses of France to the 3D castles: python3 scripts/castle_france.py chambord [...]

Run scripts/castle_land.py first. Adds to public/castles/<castle>.dem what scripts/castle_survey.py describes. Everything comes from
data.geopf.fr (IGN, Licence Ouverte 2.0, no key): the ground and the surface measured by laser (LiDAR HD, MNT and MNS, 50 cm), the
aerial picture (BD ORTHO, 20 cm) and the outlines of the houses (BD TOPO). France has no open model of roofs, so each house gets
the saddle, hipped or flat roof that fits the laser heights best. The castle itself is drawn by hand in its own file: houses whose
middle lies within a ring of `BARE` there, [[x, z], ...] in metres, are left out; no tree grows there either (clearOf in
src/castles/valois.js).
Waters, and ways under trees: Overture Maps and OpenStreetMap, ODbL, as for castle_survey.py. The tiles stay in CASTLE_TILES.
"""
import io
import json
import math
import re
import sys
import urllib.parse
import urllib.request

import numpy as np
import rasterio
from PIL import Image
from pyproj import Transformer
from rasterio.transform import from_origin
from scipy import ndimage
from shapely.geometry import Point, Polygon, shape

import castle_survey as survey

ZONE = 2154
GROUND, SURFACE = (f'IGNF_LIDAR-HD_{n}_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93' for n in ('MNT', 'MNS'))
# Heights of the ground and of every surface from aerial pictures, where the laser has not flown yet (Josselin).
OLDER = {GROUND: 'ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES', SURFACE: 'ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES.MNS'}
PHOTO, INFRARED = 'HR.ORTHOIMAGERY.ORTHOPHOTOS', 'ORTHOIMAGERY.ORTHOPHOTOS.IRC'
HALF = 270  # metres around the castle that are fetched


def ask(url, words):
    for turn in range(5):
        try:
            return urllib.request.urlopen(url + '?' + urllib.parse.urlencode(words), timeout=120).read()
        except OSError:
            if turn == 4:
                raise


def sheet(layer, x, y, step):
    """A layer around a place as a file, rows from north to south, squares of `step` metres."""
    survey.cache.mkdir(exist_ok=True, parents=True)
    file = survey.cache / f'fr_{layer[11:18]}{layer[-6:]}_{x:.0f}_{y:.0f}.tif'
    if not file.exists():
        n = round(2 * HALF / step)
        form = 'image/png' if 'ORTHOPHOTOS' in layer else 'image/x-bil;bits=32'
        data = ask('https://data.geopf.fr/wms-r/wms', dict(
            SERVICE='WMS', VERSION='1.3.0', REQUEST='GetMap', LAYERS=layer, STYLES='', CRS=f'EPSG:{ZONE}', WIDTH=n, HEIGHT=n, FORMAT=form,
            BBOX=f'{x - HALF},{y - HALF},{x + HALF},{y + HALF}'))
        rows = np.moveaxis(np.asarray(Image.open(io.BytesIO(data)).convert('RGB')), 2, 0) if 'ORTHOPHOTOS' in layer else np.frombuffer(data, '<f4').reshape(1, n, n)
        if layer in OLDER and (rows < -9000).mean() > .5:  # not flown by laser yet
            return sheet(OLDER[layer], x, y, step)
        with rasterio.open(file, 'w', driver='GTiff', width=n, height=n, count=len(rows), dtype=rows.dtype, crs=f'EPSG:{ZONE}', transform=from_origin(x - HALF, y + HALF, step, step)) as out:
            out.write(rows)
    return file


def painted(x, y):
    """The aerial picture with lawns in green and ways in the colour of sand, told apart by the infrared light that plants send back."""
    file = survey.cache / f'fr_painted_{x:.0f}_{y:.0f}.tif'
    if not file.exists():
        with rasterio.open(sheet(PHOTO, x, y, .3)) as data:
            colour, place = data.read().astype(float), data.profile
        near = rasterio.open(sheet(INFRARED, x, y, .3)).read().astype(float)
        plants = ndimage.gaussian_filter((near[0] - near[1]) / (near[0] + near[1] + 1), .8)
        high = ndimage.zoom(rasterio.open(sheet(SURFACE, x, y, .5)).read(1) - rasterio.open(sheet(GROUND, x, y, .5)).read(1), 1800 / 1080, order=1)
        light = colour.mean(0)
        # Sand and paving make a sharp peak below zero; lawns begin at the first dip behind it, dry ones too.
        count, edge = np.histogram(plants[(high < .4) & (light > 95)], 110, (-.5, .6))
        count = ndimage.gaussian_filter1d(count.astype(float), 1.2)
        peak = np.argmax(count[:46])
        limit = edge[peak + np.argmin(count[peak:peak + 15])] + .005
        flat = high < 1.5
        for mask, ink in ((flat & (plants > limit) & (light > 50), (88, 128, 58)), (flat & (plants <= limit) & (light > 90), (196, 184, 160))):
            colour[:, mask] = np.array(ink)[:, None]
        with rasterio.open(file, 'w', **place) as out:
            out.write(colour.astype('uint8'))
    return file


survey.OFFICES['fr'] = (ZONE, None, None, lambda x, y: [sheet(SURFACE, x, y, .5)], lambda x, y: [painted(x, y)])


def waters(name, here):
    """Ponds, moats and rivers from Overture Maps in metres around the castle."""
    turn = Transformer.from_crs(4326, here, always_xy=True).transform
    for row in survey.parquet.read_table(survey.Path(survey.os.environ.get('CASTLE_AROUND', '/tmp/castle-around')) / f'{name}_water.parquet').to_pylist():
        body = survey.transform(turn, survey.shapely.from_wkb(row['geometry']))
        if 'Polygon' in body.geom_type:
            yield survey.make_valid(body)


def houses(x, y):
    """Outlines from the BD TOPO that touch the square, each with its height there, None if unknown."""
    data = json.loads(ask('https://data.geopf.fr/wfs/ows', dict(
        SERVICE='WFS', VERSION='2.0.0', REQUEST='GetFeature', TYPENAMES='BDTOPO_V3:batiment', OUTPUTFORMAT='application/json',
        SRSNAME=f'EPSG:{ZONE}', BBOX=f'{x - 245},{y - 245},{x + 245},{y + 245},EPSG:{ZONE}', COUNT=3000)))
    for f in data['features']:
        body = shape(f['geometry'])
        for part in getattr(body, 'geoms', [body]):
            part = Polygon([p[:2] for p in part.exterior.coords]).simplify(.4)
            if part.area > 14 and part.is_valid:
                yield part, f['properties'].get('hauteur')


def roofed(ring, height, ground, known=None):
    """A closed body over an outline: faces as in castle_survey.buildings. height(points) reads the surface."""
    if not ring.exterior.is_ccw:
        ring = Polygon(list(ring.exterior.coords)[::-1])
    box = ring.minimum_rotated_rectangle
    c = np.array(box.exterior.coords)[:4]
    if np.hypot(*(c[1] - c[0])) < np.hypot(*(c[2] - c[1])):
        c = np.roll(c, -1, 0)
    if not Polygon(c).exterior.is_ccw:
        c = np.array([c[1], c[0], c[3], c[2]])
    long, wide = np.hypot(*(c[1] - c[0])), np.hypot(*(c[2] - c[1]))
    west, south, east, north = ring.bounds
    gx, gy = np.meshgrid(np.arange(west, east, .7), np.arange(south, north, .7))
    inner = ring.buffer(-.7)
    spots = np.array([p for p in zip(gx.ravel(), gy.ravel()) if inner.contains(Point(p))])
    if len(spots) < 5:
        return None
    seen = height(spots)
    # Under tall trees the laser meets their crowns: such a hut gets the height of the BD TOPO and a flat roof.
    if known and ring.area < 150 and np.median(seen) - ground > known + 6:
        seen = np.full(len(seen), ground + known)
    low, mean, high = np.percentile(seen, [10, 50, 96])
    if mean - ground < 2:
        return None
    best = (np.abs(seen - mean).mean() * .85, None)
    if ring.area / (long * wide) > .86 and long < 90:
        u = (spots - c[0]) @ (c[1] - c[0]) / long
        v = (spots - c[0]) @ (c[2] - c[1]) / wide
        side = np.minimum(v, wide - v) / (wide / 2)
        for hip in (0, wide / 2):
            if hip * 2 > long:
                hip = long / 2
            t = np.minimum(side, np.minimum(u, long - u) / hip) if hip else side
            for eaves in np.arange(max(ground + 1.8, low - 3), mean, .4):
                for top in np.arange(mean, high + 1.5, .4):
                    miss = np.abs(eaves + (top - eaves) * t - seen).mean()
                    if miss < best[0]:
                        best = (miss, (hip, eaves, top))
    if best[1] is None:
        base = [tuple(p) for p in list(ring.exterior.coords)[:-1]]
        n, up = len(base), [mean] * len(base)
        roof = [[(*p, mean) for p in base]]
        walls = [[(*base[i], ground), (*base[(i + 1) % n], ground), (*base[(i + 1) % n], up[0]), (*base[i], up[0])] for i in range(n)]
    else:
        hip, eaves, top = best[1]
        base = [tuple(p) for p in c]
        a, b, d, e = ((*p, eaves) for p in base)
        along = (c[1] - c[0]) / long
        middle = (c[0] + c[3]) / 2
        r, s = (*(middle + along * hip), top), (*(middle + along * (long - hip)), top)
        roof = [[a, b, s, r], [d, e, r, s]]
        walls = [[(*base[i], ground), (*base[(i + 1) % 4], ground), (*base[(i + 1) % 4], eaves), (*base[i], eaves)] for i in range(4)]
        if hip:
            roof += [[b, d, s], [e, a, r]] if hip < long / 2 else [[b, d, s], [e, a, s]]
            if hip == long / 2:
                roof[:2] = [[a, b, s], [d, e, s]]
        else:
            walls[1].insert(3, s)
            walls[3].insert(3, r)
    floor = [(*p, ground) for p in reversed(base)]
    return [*((0, [r]) for r in roof), *((1, [w]) for w in walls), (2, [floor])]


def main(names):
    for name in names:
        text = (survey.root / f'src/castles/{name}.js').read_text()
        lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text).groups())
        zero = float(re.search(r'zero:([-\d.]+)', text)[1])
        bare = [Polygon(r) for r in json.loads(re.search(r'BARE=(\[\[\[.*?\]\]\])', text)[1])]
        here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +ellps=GRS80'
        x, y = Transformer.from_crs(4326, ZONE, always_xy=True).transform(lon, lat)
        local, grid = Transformer.from_crs(ZONE, here, always_xy=True), Transformer.from_crs(here, ZONE, always_xy=True)
        ground, surface = (rasterio.open(sheet(layer, x, y, .5)).read(1) for layer in (GROUND, SURFACE))

        def read(data, east, north):
            return ndimage.map_coordinates(data, [(y + HALF - np.asarray(north)) * 2 - .5, (np.asarray(east) - x + HALF) * 2 - .5], order=1, mode='nearest')
        side = (np.arange(survey.CLOSE) - (survey.CLOSE - 1) / 2) * survey.STEP
        east, south = np.meshgrid(side, side)
        close = read(ndimage.gaussian_filter(ground, .8), *grid.transform(east, -south))
        # Laser light does not come back from water: it lies level, at its lowest measured height.
        for body in waters(name, here):
            wet = survey.shapely.contains_xy(body.buffer(1.2), east, -south)
            if wet.sum() > 3:
                close[wet] = np.percentile(close[wet], 12)
        out = list(np.diff(np.round(close.ravel() * 10).astype(int), prepend=0))
        found = []
        for ring, known in houses(x, y):
            px, pz = local.transform(ring.centroid.x, ring.centroid.y)
            if max(abs(px), abs(pz)) > 236 or any(b.contains(Point(px, -pz)) for b in bare):
                continue
            edge = np.array(ring.exterior.coords)
            body = roofed(ring, lambda p: read(surface, p[:, 0], p[:, 1]), float(read(ground, edge[:, 0], edge[:, 1]).min()), known)
            if body:
                found.append(body)
        out.append(len(found))
        for faces in found:
            points, body = {}, []
            for kind, rings in faces:
                body += [kind, len(rings)]
                for ring in rings:
                    numbers = []
                    for px, py, pz in ring:
                        a, b = local.transform(px, py)
                        numbers.append(points.setdefault((round(a * 100), round(-b * 100), round((pz - zero) * 100)), len(points)))
                    body += [len(ring), *numbers]
            out += [len(points), len(faces), *(v for p in points for v in p), *body]

        feet = [[Polygon([local.transform(*p[:2]) for p in rings[0]]) for kind, rings in faces if kind == 2] for faces in found]
        out += survey.around(name, 'fr', lon, lat, x, y, feet, close, math.inf)
        file = survey.root / f'public/castles/{name}.dem'
        base = np.fromfile(file, '<i2')[:survey.HEAD]
        assert max(map(abs, out)) < 32768 and math.isfinite(sum(out)), 'too far from the middle'
        np.concatenate([base, np.array(out, '<i2')]).astype('<i2').tofile(file)
        print(name, len(found), 'houses', file.stat().st_size // 1024, 'KB', 'ground in the middle', close[survey.CLOSE // 2, survey.CLOSE // 2])


if __name__ == '__main__':
    main(sys.argv[1:])
