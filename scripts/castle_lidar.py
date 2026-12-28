"""Bring measured ground, trees and houses around the British castles in 3D: python3 scripts/castle_lidar.py edinburghcastle [...]

Run scripts/castle_land.py first. Adds to public/castles/<castle>.dem the numbers that castle_survey.py describes, from open
laser scans: heights of the ground every 2.5 m, the houses around the castle as simple bodies (outlines from Overture Maps, eaves
and ridges from the scan), waters, roads and trees, and the outlines of the
town up to 900 m away as areas of the kind 10 + height in metres. The castle itself is drawn by hand in its own file after the same scan;
the file has a line `scan:{"own":[[x,z],...],...}`, in JSON: own, a ring inside which no house or tree is placed; ledges, rings (the high side within) and
lines [[x,z],...] of steep walls on whose sides the ground must not be smoothed; paving, rings of yards and streets; lawns, rings of
grass within the paving; keep, points of trees within the ring; flat, true: all houses have flat roofs;
levels, [height or null, ring] of terraces that the model of the bare ground has cut away (null: the top of the scan); masses, [height, ring] of
walls and platforms that the scan holds for ground: the ground around runs on under their edge, further inside it lies at that height; rise, for a castle without an open scan: points [x, z, height above
level 0] of the ground, estimated by hand. Further out than 60 m from them the ground is that of castle_land.py, houses get heights by
their size, and trees stand in the woods of the map.

Sources: Scottish Public Sector LiDAR, Open Government Licence v3.0, https://remotesensingdata.gov.scot, read from the bucket
srsp-open-data. Welsh Government LiDAR 2020-2023, Open Government Licence v3.0; the layer
geonode:welsh_government_lidar_tile_catalogue_2020_2023 of https://datamap.gov.wales gives the names of its tiles. Environment
Agency LIDAR Composite 2022, Open Government Licence v3.0, https://environment.data.gov.uk/survey, tiles of 5 km. Overture Maps and OpenStreetMap, ODbL, as <castle>_<building, water, segment>.parquet in the folder
CASTLE_AROUND. Puerto Rico: 2018 USGS Lidar, public domain, points from NOAA Digital Coast (https://coast.noaa.gov/digitalcoast/),
which need laspy and lazrs. Needs numpy, rasterio, pyproj, shapely, pyarrow and scipy.
"""
import json
import os
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
import rasterio
import shapely
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import reproject, transform_bounds
from rasterio.windows import from_bounds
from scipy import ndimage
from scipy.interpolate import griddata
from shapely import make_valid, unary_union
from shapely.geometry import Polygon, box
from shapely.ops import transform

from castle_survey import CLOSE, HEAD, PAVED, STEP, WAYS, root

SCOTLAND = 'https://srsp-open-data.s3.eu-west-2.amazonaws.com/lidar/{}/{}/27700/gridded/{}_{}_{}_{}.tif'


def scotland(phase, *tiles, cell='50CM'):
    folder, end = f'phase-{phase}', f'PHASE{phase}'
    return [[SCOTLAND.format(folder, kind.lower(), t, cell, kind, end) for t in tiles] for kind in ('DSM', 'DTM')]


WALES = 'https://dmwproductionblob.blob.core.windows.net/lidar-zips/{2}/{0}/{1}{0}.tif'


def wales(*tiles, folder='2020-22'):
    return [[WALES.format(kind, 'wg_del_' + t, folder) for t in tiles] for kind in ('dsm', 'dtm')]


ENGLAND = 'https://environment.data.gov.uk/tiles/collections/survey/lidar_composite_{}/2022/1/{}'


def england(*tiles):
    return [[ENGLAND.format(kind, t) for t in tiles] for kind in ('first_return_dsm', 'dtm')]


def opened(file):
    """An English file comes as a zip and is kept in the folder CASTLE_AROUND."""
    if 'environment.data.gov.uk' not in file:
        return rasterio.open('/vsicurl/' + file if file.startswith('http') else file)
    kept = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around')) / ('_'.join(file.split('/')[-4::3]) + '.zip')
    if not kept.exists():
        with urllib.request.urlopen(file, timeout=300) as answer:
            kept.write_bytes(answer.read())
    name = next(n for n in zipfile.ZipFile(kept).namelist() if n.lower().endswith('.tif'))
    return rasterio.open(f'/vsizip/{kept}/{name}')


# Surface and ground of each castle, the first file that holds a value counts.
SCANS = {
    'edinburghcastle': scotland(5, 'NT27SE', 'NT27SW'),
    'stirling': scotland(4, 'NS79SE'),
    'caernarfon': wales('29_247362_20220318', '29_248362_20220318'),
    'harlech': wales('27_258331_20220111', '30_257331_20220320', '20_258330_20220111', '30_257330_20220320'),
    'beaumaris': wales('29_260376_20220319', '29_260375_20220319', '29_261376_20220319'),
    'caerphilly': wales('3_315187_20201201', '3_315186_20201125'),
    'tower': england('TQ3080'),
    'windsor': england('SU9575'),
    'dover': england('TR3040'),
    'warwick': england('SP2560', 'SP2565'),
    'bamburgh': england('NU1530', 'NU1535'),
    'alnwick': england('NU1510'),
    'leeds': england('TQ8050'),
    'rochester': england('TQ7065'),
    'arundel': england('TQ0005'),
    'blenheim': england('SP4015'),
    'hamptoncourt': england('TQ1565'),
    'balmoral': scotland(1, 'NO29', cell='1M'),
    'corfe': england('SY9580'),
    'kenilworth': england('SP2570'),
    'pembroke': wales('35_198202_20201205', '35_197201_20201205', '35_197202_20201205', '35_198201_20201205', folder='2023-24'),
    'raglan': wales('10_341207_20210227', '10_340207_20210227', '10_340208_20210227', '10_341208_20210227'),
    'chepstow': wales('31_352194_20220401', '5_352193_20201224', '31_353194_20220401', '31_353193_20220401'),
    'caerlaverock': scotland(3, 'NY06NW'),
    'carisbrooke': england('SZ4585'),
    'durhamcastle': england('NZ2540'),
}

NOAA = 'https://noaa-nos-coastal-lidar-pds.s3.amazonaws.com/laz/geoid18/9102/prvi_e/'
# Castles read from the points of a scan: the files of NOAA's Digital Coast, UTM zone 19 north.
POINTS = {
    'sanjuan': ['20180513_PR_PRVI_E_2018_19QHA33006900', '20180513_PR_PRVI_E_2018_19QHA33007050',
                '20180513_PR_PRVI_E_2018_19QHA31506900', '20180507_PR_PRVI_E_2018_19QHA31507050'],
    'sancristobal': ['20180513_PR_PRVI_E_2018_19QHA33006900', '20180513_PR_PRVI_E_2018_19QHA33007050'],
}
R = 2  # squares per metre


def cloud(names, here, size=520):
    """Surface and ground around a castle from classified points, empty squares take the nearest height."""
    import laspy
    n = size * R
    top, ground = np.full(n * n, -99, 'float32'), np.full(n * n, 999, 'float32')
    move = Transformer.from_crs(26919, here, always_xy=True)
    for name in names:
        kept = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around')) / f'{name}.laz'
        if not kept.exists():
            with urllib.request.urlopen(f'{NOAA}{name}.copc.laz', timeout=300) as answer:
                kept.write_bytes(answer.read())
        with laspy.open(kept) as file:
            for part in file.chunk_iterator(4_000_000):
                x, y = move.transform(np.asarray(part.x), np.asarray(part.y))
                kind, z = np.asarray(part.classification), np.asarray(part.z, 'float32')
                inside = (np.maximum(abs(x), abs(y)) < size / 2) & (kind != 7) & (kind != 18)
                at = ((size / 2 - y[inside]) * R).astype(int) * n + ((x[inside] + size / 2) * R).astype(int)
                np.maximum.at(top, at, z[inside])
                low = np.isin(kind[inside], (2, 9))
                np.minimum.at(ground, at[low], z[inside][low])
    top, ground = (np.where(abs(a) > 98, np.nan, a).reshape(n, n) for a in (top, ground))
    return [a[tuple(ndimage.distance_transform_edt(~np.isfinite(a), return_distances=False, return_indices=True))] for a in (top, ground)]


def scan(files, here, size=520):
    """A model around a castle, `size` metres wide."""
    n = size * R
    out = np.full((n, n), np.nan, 'float32')
    for file in files:
        with opened(file) as data:
            h = size / 2 + 5
            window = from_bounds(*transform_bounds(here, data.crs, -h, -h, h, h), data.transform).round_offsets().round_lengths()
            part = data.read(1, window=window, boundless=True, fill_value=-9999).astype('float32')
            part[(part < -50) | (part > 3000)] = np.nan
            moved = np.full((n, n), np.nan, 'float32')
            reproject(part, moved, src_transform=data.window_transform(window), src_crs=data.crs, src_nodata=np.nan, dst_transform=from_origin(-size / 2, size / 2, 1 / R, 1 / R),
                      dst_crs=here, dst_nodata=np.nan, resampling=Resampling.bilinear)
        out = np.where(np.isfinite(out), out, moved)
    return out


def estimated(name, points, zero, read, size=520):
    """Surface and ground of a castle without a scan, see `rise` above."""
    n = size * R
    side = (np.arange(n) + .5) / R - size / 2
    x, z = np.meshgrid(side, side)
    wide = np.fromfile(root / f'public/castles/{name}.dem', '<i2')[:97 * 97].reshape(97, 97) / 10
    ground = ndimage.map_coordinates(ndimage.gaussian_filter(wide, .8), [z / 30 + 48, x / 30 + 48], order=1, mode='nearest')
    spots = np.array(points, float)
    near = griddata(spots[:, :2], spots[:, 2] + zero, (x, z), method='linear')
    outside = ~np.isfinite(near)
    far, at = ndimage.distance_transform_edt(outside, return_indices=True)
    share = np.clip(far / R / 60, 0, 1)
    share = share * share * (3 - 2 * share)
    ground = ndimage.gaussian_filter(near[tuple(at)] * (1 - share) + ground * share, 1.2 * R)

    def drawn(shape):
        return rasterize([shape], (n, n), transform=from_origin(-size / 2, size / 2, 1 / R, 1 / R)).astype(bool)
    here = box(-size / 2, -size / 2, size / 2, size / 2)
    for _, shape in read('water'):
        if 'Polygon' in shape.geom_type and shape.intersects(here):
            ground -= 1.2 * np.clip(ndimage.distance_transform_edt(drawn(shape)) / R / 2.5, 0, 1)
    top = ground.copy()
    dice = np.random.default_rng(7)
    for row, shape in read('land'):
        if row['class'] in ('wood', 'forest') and 'Polygon' in shape.geom_type:
            inside = drawn(shape) if shape.intersects(here) else np.zeros((1, 1), bool)
            for i, j in np.argwhere(inside[::8 * R, ::8 * R]) * 8 * R if inside.any() else []:
                i, j = (int(np.clip(v + dice.integers(-2 * R, 2 * R), 6 * R, n - 6 * R)) for v in (i, j))
                part = np.s_[i - 5 * R:i + 5 * R, j - 5 * R:j + 5 * R]
                reach = np.hypot(x[part] - x[i, j], z[part] - z[i, j])
                top[part] = np.maximum(top[part], ground[part] + dice.uniform(9, 15) * np.clip(1.2 - reach / 4.5, 0, 1))
    for row, shape in read('building'):
        if not shape.intersects(here) or shape.area < 20:
            continue
        inside = drawn(shape)
        if inside.any():
            eaves = row['height'] * .7 if row['height'] else min(7, 2.6 + shape.area ** .5 / 6)
            top[inside] = ground[inside].min() + eaves + np.minimum(ndimage.distance_transform_edt(inside)[inside] / R * .8, 4.5)
    return top.astype('float32'), ground.astype('float32')


def house(shape, top, ground, drawn, zero, flat=False):
    """A closed body for one house: (points, faces)."""
    inside = drawn([shape.buffer(-.8)]) & np.isfinite(top)
    if inside.sum() < 20:
        return None
    high, base = top[inside], float(np.nanmin(ground[drawn([shape.buffer(1)])]))
    ridge, eaves = np.percentile(high, 95), np.percentile(high, 12)
    if ridge - base < 2.5:
        return None
    frame = shape.minimum_rotated_rectangle
    pitched = not flat and shape.area > .8 * frame.area and ridge - eaves > 1.2 and shape.area < 1500
    ring = list((frame if pitched else shapely.simplify(shape, .7)).exterior.coords)[:-1]
    if not shapely.LinearRing(ring).is_ccw:
        ring.reverse()
    points, faces = [], []

    def add(kind, *corners):
        numbers = []
        for x, y, h in corners:
            points.append((round(x * 100), round(-y * 100), round((h - zero) * 100)))
            numbers.append(len(points) - 1)
        faces.append([kind, 1, len(numbers), *numbers])
    n = len(ring)
    add(2, *[(x, y, base) for x, y in reversed(ring)])
    if pitched:
        eaves = max(base + 2, min(eaves, ridge - 1))
        if np.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) < np.hypot(ring[2][0] - ring[1][0], ring[2][1] - ring[1][1]):
            ring = ring[1:] + ring[:1]
        a, b, c, d = ring
        p, q = [((s[0] + t[0]) / 2, (s[1] + t[1]) / 2) for s, t in ((d, a), (b, c))]
        add(1, (*a, base), (*b, base), (*b, eaves), (*a, eaves))
        add(1, (*b, base), (*c, base), (*c, eaves), (*q, ridge), (*b, eaves))
        add(1, (*c, base), (*d, base), (*d, eaves), (*c, eaves))
        add(1, (*d, base), (*a, base), (*a, eaves), (*p, ridge), (*d, eaves))
        add(0, (*a, eaves), (*b, eaves), (*q, ridge), (*p, ridge))
        add(0, (*c, eaves), (*d, eaves), (*p, ridge), (*q, ridge))
    else:
        level = max(base + 2.5, float(np.median(high)))
        for i in range(n):
            a, b = ring[i], ring[(i + 1) % n]
            add(1, (*a, base), (*b, base), (*b, level), (*a, level))
        add(0, *[(x, y, level) for x, y in ring])
    return points, faces


def main(names):
    for name in names:
        text = (root / f'src/castles/{name}.js').read_text()
        lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text).groups())
        zero = float(re.search(r'zero:([-\d.]+)', text)[1])
        plan = json.loads(re.search(r'^ *scan:(\{.*\}),$', text, re.M)[1])
        rings = {key: [Polygon([(x, -z) for x, z in ring]) for ring in plan.get(key, [])] for key in ('ledges', 'paving', 'lawns')}
        own = Polygon([(x, -z) for x, z in plan['own']])
        here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'  # datum, not ellps: else the 90 m between the British grid and GPS are lost
        local = Transformer.from_crs(4326, here, always_xy=True)

        def read(kind):
            file = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around')) / f'{name}_{kind}.parquet'
            for row in parquet.read_table(file).to_pylist() if file.exists() else []:
                yield row, transform(lambda a, b: local.transform(a, b), shapely.from_wkb(row['geometry']))
        top, ground = estimated(name, plan['rise'], zero, read) if 'rise' in plan else cloud(POINTS[name], here) if name in POINTS else (scan(files, here) for files in SCANS[name])
        hole = ~np.isfinite(ground)
        if hole.any():
            print(name, f'{hole.mean():.1%} of the ground has no height')
            ground = ground[tuple(ndimage.distance_transform_edt(hole, return_distances=False, return_indices=True))]
        n = len(top)
        drawn_at = from_origin(-n / R / 2, n / R / 2, 1 / R, 1 / R)

        def drawn(shapes):
            shapes = [s for s in shapes if not s.is_empty]
            return rasterize(shapes, (n, n), transform=drawn_at).astype(bool) if shapes else np.zeros((n, n), bool)

        # Terraces that the model of the bare ground has cut away together with the walls: at a height, or null for the top of the scan.
        for level, ring in plan.get('levels', []):
            inside = drawn([Polygon([(x, -z) for x, z in ring])])
            if level is None:
                low = ndimage.minimum_filter(np.where(inside & np.isfinite(top), top, 1e4), 13)
                ground = np.where(inside, ndimage.maximum_filter(np.where(low < 5e3, low, -1e4), 13), ground)
            else:
                ground = np.where(inside, level + zero, ground)
        # Masses of masonry that the scan took for ground: they are cut out, so that the ground beside them runs on under their walls.
        for level, ring in plan.get('masses', []):
            mass = Polygon([(x, -z) for x, z in ring])
            around = ndimage.distance_transform_edt(drawn([mass.buffer(2.4)]), return_distances=False, return_indices=True)
            ground = np.where(drawn([mass.buffer(-3.2)]), level + zero, ground[tuple(around)])
        side = (np.arange(CLOSE) - (CLOSE - 1) / 2) * STEP
        rows = (side + n / R / 2) * R - .5
        # Beside a steep wall a point takes the height of its own side, so that the step stays sharp under the wall.
        sharp = ground.copy()
        for ring in rings['ledges']:
            inner, rim = drawn([ring]), drawn([ring.exterior.buffer(4)])
            for side_, find in ((inner, ndimage.maximum_filter), (~inner, ndimage.minimum_filter)):
                far = np.where(side_, ground, -1e4 if find is ndimage.maximum_filter else 1e4)
                sharp = np.where(rim & side_, find(far, 7), sharp)
        close = ndimage.map_coordinates(sharp, np.meshgrid(rows, rows, indexing='ij'), order=0, mode='nearest')
        out = list(np.diff(np.round(close.ravel() * 10).astype(int), prepend=0))

        frame, edge = box(-246, -246, 246, 246), box(-240, -240, 240, 240)
        feet, found, town = [], [], []
        for row, shape in read('building'):
            for part in getattr(shape, 'geoms', [shape]):
                part = make_valid(part)
                if part.geom_type != 'Polygon' or part.area < 25 or part.intersection(own).area > .3 * part.area:
                    continue
                feet.append(part)
                if not edge.contains(part) and part.area > 60:
                    # The town further away: only outlines, with a height in the place of the kind of an area.
                    near = shapely.simplify(part, 1.5)
                    town.append((part.distance(own), 10 + round(min(60, row['height'] or min(12, 4 + part.area ** .5 / 3))), [near.exterior]))
                    continue
                body = house(part, top, ground, drawn, zero, plan.get('flat'))
                if body:
                    found.append(body)
        out.append(len(found))
        for points, faces in found:
            out += [len(points), len(faces), *(v for p in points for v in p), *(v for f in faces for v in f)]
        out += [0] * len(found)
        houses, areas, streams, paved = unary_union(feet) if feet else Polygon(), [], [], []

        def flat(points):
            points = [(round(p[0] * 10), round(-p[1] * 10)) for p in points]
            return [len(points), *(v for p in points for v in p)]
        waters = []
        for row, shape in read('water'):
            if 'Polygon' in shape.geom_type:
                waters.append(make_valid(shape).buffer(0))
            elif 'Line' in shape.geom_type and row['subtype'] in ('stream', 'canal'):
                part = shape.intersection(frame).simplify(.5)
                streams += [(25, p.coords) for p in getattr(part, 'geoms', [part]) if p.geom_type == 'LineString' and p.length > 3]
        waters = unary_union(waters) if waters else Polygon()
        shape = waters.difference(houses).intersection(frame).simplify(.5)
        for part in getattr(shape, 'geoms', [shape]):
            if part.geom_type == 'Polygon' and part.area > 12:
                areas.append((1, [part.exterior, *(r for r in part.interiors if Polygon(r).area > 12)]))
        areas += [(kind, rings_) for _, kind, rings_ in sorted(town, key=lambda t: t[0])[:1500]]
        for row, shape in read('segment'):
            if row['subtype'] == 'road' and 'Line' in shape.geom_type:
                paved.append(shape.buffer(WAYS.get(row['class'], 70) / 20))
        # Trees: tops of what stands higher than 3 m outside the castle and beside the houses, one every six metres.
        high = np.where(drawn([houses.buffer(1.5), own]) | ~np.isfinite(top) | (top - ground > 45), 0, top - ground)
        smooth = ndimage.gaussian_filter(high, 2.4)
        tops = np.argwhere((smooth == ndimage.maximum_filter(smooth, 13)) & (smooth > 2.4))
        tops = tops[np.abs(tops - n / 2).max(1) < 246 * R]
        if len(tops) > 1000:
            tops = tops[np.random.default_rng(5).permutation(len(tops))[:1000]]
        trees = [(round((j / R - n / R / 2) * 10), round((i / R - n / R / 2) * 10), round(min(30, max(3.5, smooth[i, j] * 1.15)) * 10)) for i, j in tops]
        trees += [(round(x * 10), round(z * 10), round(h * 10)) for x, z, h in plan.get('keep', [])]

        def squares(shapes):
            return rasterize(shapes, (PAVED, PAVED), transform=from_origin(-250, 250, .5, .5)).astype(bool) if shapes else np.zeros((PAVED, PAVED), bool)
        way = squares(paved + rings['paving']) & ~squares(rings['lawns'])
        runs = []
        for row in way:
            turns = np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int), [0]])))
            turns = [0, *turns.tolist()] if len(turns) else [0]
            if turns[-1] != PAVED:
                turns.append(PAVED)
            runs += [len(turns) - 1, *np.diff(turns).tolist()]
        out += [len(areas), *(v for kind, rings in areas for v in [kind, len(rings), *(w for r in rings for w in flat(list(r.coords)[:-1]))])]
        out += [len(streams), *(v for width, points in streams for v in [width, *flat(points)]), len(trees), *(v for t in trees for v in t), *runs]
        file = root / f'public/castles/{name}.dem'
        assert max(map(abs, out)) < 32768, 'too far from the middle'
        np.concatenate([np.fromfile(file, '<i2')[:HEAD], np.array(out, '<i2')]).astype('<i2').tofile(file)
        print(name, len(found), 'houses', len(trees), 'trees', file.stat().st_size // 1024, 'KB', 'ground in the middle', close[CLOSE // 2, CLOSE // 2])


if __name__ == '__main__':
    main(sys.argv[1:])
