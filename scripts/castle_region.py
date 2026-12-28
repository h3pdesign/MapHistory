"""Build the land that several 3D castles share: python3 scripts/castle_region.py potsdam

Writes public/castles/<region>.region.dem, little-endian 16-bit numbers, for src/castles/region.js. All places are metres from the `spot`
of the first castle of the region, x to the east and z to the south. First the numbers of the head:
  STEP, columns and rows of the heights, x and z of the first one in metres.
Then the heights in decimetres above the sea, row by row, each as the difference to the one before. Then lists, each with its length first, as thousands and the rest:
  ways (width in decimetres, number of points, points in half metres), waters, woods and lawns (each a ring: number of points, points in half
  metres; holes are left out for woods and are rings of a second kind for waters), trees (x and z in half metres, height in decimetres),
  houses (x and z of the middle in half metres, length and width in decimetres, direction of the length in degrees, height of the eaves and of
  the roof in decimetres).
Trees and ways within the 500 metres around a palace of the region are left out: its own .dem has them. The castle that bears the name of
the region may be such a palace too (`survey` in its file).

Sources: terrain and surface model of the surveying office of the state (scripts/castle_survey.py; Brandenburg unless `office` names another; in Berlin also its map of the height of the vegetation, east of Hesse scripts/castle_shade.py), ways, waters, woods and houses from
Overture Maps and OpenStreetMap, ODbL, as <region>_<segment, water, land, building>.parquet in the folder CASTLE_AROUND.
Needs numpy, rasterio, pyproj, shapely, pyarrow and scipy.
"""
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
import rasterio
import shapely
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import reproject
from scipy import ndimage
from shapely import make_valid, unary_union
from shapely.geometry import Point, Polygon, box

import castle_survey as survey

root = Path(__file__).resolve().parents[1]
# A long list has its length in two numbers: thousands and the rest.
many = lambda items: divmod(len(items), 1000)
# West, south, east and north; the castles, places are measured from the first; the parks, where trees stand close;
# `step`: metres between two heights.
REGIONS = {'potsdam': dict(zone=25833, frame=(13.004, 52.3895, 13.104, 52.4245), parks=['Park Sanssouci', 'Neuer Garten', 'Park Babelsberg', 'Schlosspark Glienicke', 'Park Glienicke', 'Paradiesgarten', 'Winzerberg'],
                            castles=['potsdam', 'sanssouci', 'orangerieschloss', 'neuespalais', 'charlottenhof', 'marmorpalais', 'cecilienhof', 'babelsberg', 'glienicke'],
                            # Circles (x, z to the south, radius) round the garden buildings that src/castles/potsdamPark.js draws; the names of the wide avenues.
                            drawn=[(0, 118, 16), (-869, -644, 15), (-718, -545, 22), (-892, 84, 11), (-906, -105, 17), (248, -268, 58), (611, -291, 20), (215, -312, 17), (244, -317, 11), (698, -228, 13), (852, -205, 21), (765, 25, 52), (-268, 405, 42), (455, -950, 50)],
                            open='Hauptallee', avenues={'Hauptallee': 90, 'Maulbeerallee': 70, 'Ökonomieweg': 45, 'Lindenavenue': 60}),
           # One palace with its park: finer land, trees after the crowns of summer.
           'charlottenburg': dict(zone=25833, office='be', step=5, frame=(13.2845, 52.5165, 13.3085, 52.5325), parks=['Schlosspark Charlottenburg'], castles=['charlottenburg'],
                                  # Belvedere, Mausoleum, and the New Pavilion, which the palace draws.
                                  drawn=[(-23, -662, 16), (-265, -290, 22), (222, 28, 18)], open=None, avenues={}),
           # The city between two of its sights. The finer land of a region in `insets` lies in it, with its own houses, ways and trees.
           # free: circles (lon, lat, radius) that a castle fills with the city around it. least: the lowest tree. room: how far it keeps the next one away, as a part of its height.
           'berlin': dict(zone=25833, office='be', step=12, frame=(13.279, 52.5035, 13.394, 52.5345), parks=['Großer Tiergarten'], castles=['berlin', 'charlottenburg'], insets=['charlottenburg'], free=[(13.3762, 52.5186, 620)],
                          drawn=[(0, 0, 34)], open=None, avenues={'Straße des 17. Juni': 160, 'Großer Stern': 160}, least=6, room=.6),
           'bergpark': dict(zone=25832, office='he', frame=(9.3865, 51.3055, 9.4375, 51.3255), parks=['Bergpark Wilhelmshöhe'], castles=['bergpark', 'herkules', 'wilhelmshoehe'],
                            drawn=[(272, -193, 26), (296, -81, 8), (20, -55, 26), (471, -63, 9), (186, -299, 9), (125, 127, 8), (291, 26, 8), (824, 371, 9), (262, 398, 48)],
                            open='', avenues={'Wilhelmshöher Allee': 240}),
           # Two castles across a valley, without a park; `tall`: the usual height of a house that the survey does not show.
           'werra': dict(zone=25832, office='th', step=15, frame=(9.8890, 51.3090, 9.9550, 51.3475), castles=['hanstein', 'ludwigstein'], tall=7)}
WIDE = {'footway': 24, 'path': 18, 'steps': 24, 'track': 30, 'service': 36, 'cycleway': 24, 'pedestrian': 60, 'living_street': 50, 'residential': 60, 'tertiary': 75, 'secondary': 90, 'primary': 110, 'trunk': 110, 'motorway': 125, 'unclassified': 60}


def spot(name):
    return tuple(float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', (root / f'src/castles/{name}.js').read_text()).groups())


def main(name):
    region = REGIONS[name]
    STEP, office = region.get('step', 8), region.get('office', 'bb')
    lon, lat = spot(region['castles'][0])
    here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
    local, grid = Transformer.from_crs(4326, here, always_xy=True), Transformer.from_crs(region['zone'], here, always_xy=True)
    w, s, e, n = region['frame']
    x0, y0 = (math.floor(v / STEP) * STEP for v in local.transform(w, s))
    x1, y1 = (math.ceil(v / STEP) * STEP for v in local.transform(e, n))
    frame = box(x0, y0, x1, y1)
    folder = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around'))
    corners = [grid.transform(x, y, direction='INVERSE') for x in (x0, x1) for y in (y0, y1)]
    tiles = [(a, b) for a in range(int(min(c[0] for c in corners) // 1000), int(max(c[0] for c in corners) // 1000) + 1)
             for b in range(int(min(c[1] for c in corners) // 1000), int(max(c[1] for c in corners) // 1000) + 1)]

    def berlin(start):
        """The tiles of 2 km of Berlin's terrain or surface model, or the squares of its map of trees."""
        if start == 'crowns':
            cx, cy = grid.transform((x0 + x1) / 2, (y0 + y1) / 2, direction='INVERSE')
            return survey.crowns(cx, cy, (x1 - x0) / 2 + 40, (y1 - y0) / 2 + 40)
        names = {'dgm': 'dgm1/atom/DGM1_{}_{}.zip', 'bdom': 'bdom/atom/{}_{}.zip'}
        return [survey.gridded(file, region['zone']) for a, b in sorted({(a // 2 * 2, b // 2 * 2) for a, b in tiles})
                for file in survey.packed(f'{survey.BERLIN}data/' + names[start].format(a, b), ['.xyz'])]

    def brandenburg(folder_, start):
        for a, b in tiles:
            try:
                yield from survey.packed(f'{survey.MARK}{folder_}/{start}_33{a}-{b}.zip', ['.tif'])
            except Exception as problem:
                print('no tile', start, a, b, problem)

    def other(start):
        for a, b in tiles:
            try:
                yield from survey.OFFICES[office][2 if start == 'dgm' else 3](a * 1000 + 500, b * 1000 + 500)
            except Exception as problem:
                print('no tile', start, a, b, problem)

    def picture(folder_, start, step, how):
        """The heights of a model on squares of `step` metres."""
        shape = (round((y1 - y0) / step) + 1, round((x1 - x0) / step) + 1)
        out = np.full(shape, np.nan, 'float32')
        for file in berlin(start) if office == 'be' else brandenburg(folder_, start) if office == 'bb' else other(start):
            part = np.full(shape, np.nan, 'float32')
            with rasterio.open(file) as data:
                reproject(rasterio.band(data, 1), part, src_crs=region['zone'], dst_transform=from_origin(x0 - step / 2, y1 + step / 2, step, step), dst_crs=here, dst_nodata=np.nan, resampling=how)
            out = np.where(np.isfinite(part), part, out)
        return out

    ground = picture('dgm/tif', 'dgm', STEP, Resampling.average)
    far = ndimage.distance_transform_edt(~np.isfinite(ground), return_indices=True)[1]
    ground = ground[tuple(far)]
    high = picture('bdom/tif', 'bdom', 1, Resampling.max)

    def read(kind):
        for row in parquet.read_table(folder / f'{name}_{kind}.parquet').to_pylist():
            shape = shapely.transform(shapely.from_wkb(row['geometry']), local.transform, interleaved=False)
            if shape.intersects(frame):
                yield row, shape

    def rings(shape, small):
        shape = make_valid(shape).intersection(frame)
        return [p for p in getattr(shape, 'geoms', [shape]) if p.geom_type == 'Polygon' and p.area > small]

    half = lambda points: [v for x, y in points for v in (round(x * 2), round(-y * 2))]
    # A castle without a survey of its own is only the place that the region is named after.
    palaces = [c for c in region['castles'] if re.search(r'\bsurvey:', (root / f'src/castles/{c}.js').read_text())]
    near = [Point(*local.transform(*spot(c))) for c in palaces]
    squares = unary_union([box(p.x - 246, p.y - 246, p.x + 246, p.y + 246) for p in near])
    round_ = unary_union([p.buffer(205 if c == 'neuespalais' else 170) for p, c in zip(near, palaces)] + [Point(x, -z).buffer(r) for x, z, r in region.get('drawn', [])])

    # What the finer land of another region draws, and the circles that a castle fills with the city around it.
    taken = unary_union([box(*local.transform(*REGIONS[c]['frame'][:2]), *local.transform(*REGIONS[c]['frame'][2:])) for c in region.get('insets', [])])
    filled = unary_union([taken] + [Point(*local.transform(a, b)).buffer(r) for a, b, r in region.get('free', [])])

    water = unary_union([make_valid(shape).buffer(0) for row, shape in read('water') if 'Polygon' in shape.geom_type and row['class'] != 'swimming_pool'])
    houses, tall = [], []
    for row, shape in read('building'):
        for p in rings(shape, 30):
            houses.append(p)
            # What the survey does not show gets the usual height of the region.
            tall.append(row.get('height') or region.get('tall', 0))
    built = rasterize([p.buffer(1.5) for p in houses], high.shape, transform=from_origin(x0 - .5, y1 + .5, 1, 1)).astype(bool)
    wet = rasterize([water], high.shape, transform=from_origin(x0 - .5, y1 + .5, 1, 1)).astype(bool)
    rise = high - ndimage.map_coordinates(ground, np.mgrid[:high.shape[0], :high.shape[1]] / STEP, order=1, mode='nearest')

    # Trees: the tops of what stands higher than 4 m beside the houses, closer together in the parks.
    leaves = np.where(~np.isfinite(rise) | (rise > 45), 0, rise)
    if office == 'be':
        crown = picture('', 'crowns', 1, Resampling.bilinear)
        leaves = np.where(crown > 2.5, crown * .85 + leaves * .15, 0)
    leafy = ndimage.gaussian_filter(np.where(built | wet, 0, leaves), 1.3)
    parks = unary_union([make_valid(shape) for row, shape in read('land_use') if (row['names'] or {}).get('primary') in region.get('parks', [])])
    print('parks', round(parks.area / 1e4), 'ha')
    park = rasterize([parks], high.shape, transform=from_origin(x0 - .5, y1 + .5, 1, 1)).astype(bool)
    close, wide = (leafy == ndimage.maximum_filter(leafy, k) for k in (7, 15))
    tops = np.argwhere((leafy > 3.6) & np.where(park, close, wide))
    trees = [(x0 + j, y1 - i, min(34, leafy[i, j] * 1.12)) for i, j in tops]
    if office == 'be':
        trees = [(x0 + j, y1 - i, tall) for i, j, tall in survey.planted(leafy, 1, region.get('least', 2.6), region.get('room', .43))]
    # Nothing grows on the wide avenues.
    alleys = unary_union([shape.buffer(13) for row, shape in read('segment') if region.get('open') and (row['names'] or {}).get('primary') == region['open']])
    trees = [t for t in trees if not alleys.contains(Point(t[0], t[1]))]
    inside = shapely.contains_xy(squares | filled, [t[0] for t in trees], [t[1] for t in trees])
    trees = [t for t, there in zip(trees, inside) if not there]

    out = []
    ways = []
    around = parks.buffer(60)
    for row, shape in read('segment'):
        if row['subtype'] != 'road' or row['class'] not in WIDE or 'Line' not in shape.geom_type:
            continue
        part = shape.intersection(frame).difference(taken).simplify(.6)
        # In the town only the streets, not every pavement and drive.
        if 'parks' in region and row['class'] in ('footway', 'service', 'path', 'steps', 'cycleway', 'track') and not part.intersects(around):
            continue
        broad = region.get('avenues', {}).get((row['names'] or {}).get('primary'), WIDE[row['class']])
        ways += [(broad, half(p.coords)) for p in getattr(part, 'geoms', [part]) if p.geom_type == 'LineString' and p.length > 4]
    out += [*many(ways), *(v for width, points in ways for v in (width, len(points) // 2, *points))]
    shapes = [[], [], []]
    for p in rings(water - taken, 25):
        p = p.simplify(.8)
        shapes[0].append(half(list(p.exterior.coords)[:-1]))
        shapes[1] += [half(list(r.coords)[:-1]) for r in p.interiors if Polygon(r).area > 25]
    woods = unary_union([make_valid(shape) for row, shape in read('land') if row['subtype'] == 'forest' and 'Polygon' in shape.geom_type])
    for p in rings(woods - taken, 600):
        shapes[2].append(half(list(p.simplify(3).exterior.coords)[:-1]))
    for group in shapes:
        out += [*many(group), *(v for points in group for v in (len(points) // 2, *points))]
    out += [*many(trees), *(v for x, y, h in sorted(trees, key=lambda t: (t[0] // 60, t[1])) for v in (round(x * 2), round(-y * 2), round(h * 10)))]
    town = []
    for p, h in zip(houses, tall):
        if p.area < 45 or p.centroid.within(round_ | filled):
            continue
        frame_ = p.minimum_rotated_rectangle
        if frame_.geom_type != 'Polygon':
            continue
        i, j = (int(y1 - p.centroid.y), int(p.centroid.x - x0))
        mask = rise[max(0, i - 3):i + 4, max(0, j - 3):j + 4]
        top = float(np.nanmedian(mask)) if np.isfinite(mask).any() else h
        top = top if 2.5 < top < 60 else h
        if top < 2.5:
            continue
        c = list(frame_.exterior.coords)
        a, b = math.dist(c[0], c[1]), math.dist(c[1], c[2])
        k = 0 if a >= b else 1
        turn = math.degrees(math.atan2(c[k + 1][0] - c[k][0], c[k + 1][1] - c[k][1])) % 180
        a, b = max(a, b), min(a, b)
        # A house with wings is no full box: the box gets the area of the house.
        b *= max(.45, min(1, p.area / (a * b)))
        roof = min(b * .38, 5, top * .45) if b < 22 else .4
        town.append((round(p.centroid.x * 2), round(-p.centroid.y * 2), round(a * 10), round(b * 10), round(turn), round((top - roof * .45) * 10), round((top + roof * .55) * 10)))
    out += [*many(town), *(v for house in town for v in house)]
    # The 30 metre grid of the region's own .dem (scripts/castle_land.py) gets the measured ground, without trees.
    own = root / f'public/castles/{name}.dem'
    if own.exists() and name not in palaces:
        near = np.fromfile(own, '<i2')
        x, z = np.meshgrid((np.arange(97) - 48) * 30., (np.arange(97) - 48) * 30.)
        i, j = (y1 + z) / STEP, (x - x0) / STEP
        here_ = (i >= 0) & (i <= ground.shape[0] - 1) & (j >= 0) & (j <= ground.shape[1] - 1)
        exact = ndimage.map_coordinates(ground, [i, j], order=1, mode='nearest')
        near[:97 * 97] = np.where(here_, np.round(exact * 10), near[:97 * 97].reshape(97, 97)).ravel()
        near.tofile(own)
    head = [STEP, ground.shape[1], ground.shape[0], x0, -y1]
    heights = np.diff(np.round(ground.ravel() * 10).astype(int), prepend=0)
    result = np.concatenate([head, heights, out])
    assert np.abs(result).max() < 32768, 'too far from the middle'
    file = root / f'public/castles/{name}.region.dem'
    result.astype('<i2').tofile(file)
    print(name, head, len(ways), 'ways', [len(g) for g in shapes], 'waters, islands, woods', len(trees), 'trees', len(town), 'houses', file.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1])
