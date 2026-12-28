"""Build the land that several 3D castles share: python3 scripts/castle_region.py potsdam

Writes public/castles/<region>.region.dem, little-endian 16-bit numbers, for src/castles/region.js. All places are metres from the `spot`
of the first castle of the region, x to the east and z to the south. First the numbers of the head:
  STEP, columns and rows of the heights, x and z of the first one in metres.
Then the heights in decimetres above the sea, row by row, each as the difference to the one before. Then lists, each with its length first, as thousands and the rest:
  ways (width in decimetres, number of points, points in half metres), waters, woods and lawns (each a ring: number of points, points in half
  metres; holes are left out for woods and are rings of a second kind for waters), trees (x and z in half metres, height in decimetres),
  houses (x and z of the middle in half metres, length and width in decimetres, direction of the length in degrees, height of the eaves and of
  the roof in decimetres).
A region with a `garden` has five more lists at the end, all places and lengths in decimetres: courts and squares (rings painted as gravel),
  lawns in them (number of rings, then each ring), hedges as lines (width, height, number of points, points), hedges and box as areas (height,
  number of rings, then each ring), beds (kind, number of rings, then each ring), kind 0 flowers, 1 white gravel.
A region with `oldtown` is the finer land of an old town in a wider region: `street` is the least width of its streets in decimetres, `squares`
writes squares and lawns, and its measured houses come from scripts/castle_oldtown.py, so the lists leave them out.
Trees and ways within the 500 metres around a palace of the region are left out: its own .dem has them. The castle that bears the name of
the region may be such a palace too (`survey` in its file).

Sources: terrain and surface model of the surveying office that `office` names (OFFICES in scripts/castle_survey.py), or, where a region has
`heights` instead, two GeoTIFFs in the folder CASTLE_TILES: the ground and the surface with trees and houses. In Berlin also
its map of the height of the vegetation, east of Hesse scripts/castle_shade.py. Ways, waters, woods and houses from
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
from scipy.spatial import cKDTree
from shapely import make_valid, unary_union
from shapely.geometry import LineString, Point, Polygon, box

import castle_oldtown as oldtown
import castle_survey as survey

root = Path(__file__).resolve().parents[1]
# A long list has its length in two numbers: thousands and the rest.
many = lambda items: divmod(len(items), 1000)
# The surveying office, or heights=(ground, surface) with the zone of their grid; west, south, east and north; the parks, where trees stand close; the castles, places are measured from the first;
# `step`: metres between two heights.
REGIONS = {'potsdam': dict(office='bb', frame=(13.004, 52.3895, 13.104, 52.4245), parks=['Park Sanssouci', 'Neuer Garten', 'Park Babelsberg', 'Schlosspark Glienicke', 'Park Glienicke', 'Paradiesgarten', 'Winzerberg'],
                            castles=['potsdam', 'sanssouci', 'orangerieschloss', 'neuespalais', 'charlottenhof', 'marmorpalais', 'cecilienhof', 'babelsberg', 'glienicke'],
                            # Circles (x, z to the south, radius) round the garden buildings that src/castles/potsdamPark.js draws; the names of the wide avenues.
                            drawn=[(0, 118, 16), (-869, -644, 15), (-718, -545, 22), (-892, 84, 11), (-906, -105, 17), (248, -268, 58), (611, -291, 20), (215, -312, 17), (244, -317, 11), (698, -228, 13), (852, -205, 21), (765, 25, 52), (-268, 405, 42), (455, -950, 50)],
                            insets=['potsdamtown'], open='Hauptallee', avenues={'Hauptallee': 90, 'Maulbeerallee': 70, 'Ökonomieweg': 45, 'Lindenavenue': 60}, bare={'neuespalais': 205}),
           # The old town: every house comes from scripts/castle_oldtown.py. street: how wide the streets are at least, in decimetres, from house to house; squares: paved squares and lawns.
           'potsdamtown': dict(office='bb', step=5, frame=(13.0466, 52.3930, 13.0663, 52.4049), parks=['Platz der Einheit', 'Neuer Lustgarten', 'Freundschaftsinsel', 'Ehrenfriedhof Bassinplatz'], castles=['potsdamtown'], open=None, avenues={}, street=150, squares=True, oldtown=True),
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
           'grossergarten': dict(office='sn', frame=(13.7405, 51.0252, 13.7855, 51.0505), parks=['Großer Garten', 'Botanischer Garten', 'Zoo Dresden'], castles=['grossergarten'], drawn=[],
                                  open='Hauptallee', avenues={'Hauptallee': 90, 'Querallee': 60, 'Herkulesallee': 60, 'Südallee': 50, 'Fürstenallee': 50}),
           # Its heights: the services dgm_wcs and dom_wcs on opendata.geoservices.lgln.niedersachsen.de, coverages ni_dgm1 and ni_dom1, CC BY 4.0.
           # axis: the frame of the garden, x and z of its zero and the degrees it is turned; clear: rectangles in it that src/castles/herrenhausenGarden.js fills; level: heights along it, metres from the zero and over the sea.
           'herrenhausen': dict(zone=25832, heights=('herrenhausen_ground.tif', 'herrenhausen_surface.tif'), frame=(9.6885, 52.3796, 9.7205, 52.3988), parks=['Großer Garten', 'Berggarten', 'Georgengarten', 'Welfengarten', 'Palaisgarten'], castles=['herrenhausen'],
                                drawn=[(59, -189, 30), (15, 763, 8), (-391, 700, 8), (451.7, 453.7, 8)], open=None, avenues={'Herrenhäuser Allee': 80}, garden='Großer Garten',
                                axis=(-26.4, -27, 11.96), level=[(-62, 52.8), (-20, 51.8), (20, 51.6), (62, 50.95), (100, 50.5), (180, 50.2), (820, 50.2)], width=196,
                                turf=[(-222, 90, -188, 800), (186, 20, 222, 790), (-222, 750, 222, 800)],
                                clear=[(134, 62, 152, 92), (120, 131, 166, 164), (-101, -7, 94, 24), (-42, -64, 42, -5), (-65, 0, 66, 64), (96, -52, 191, 12), (118, 162, 168, 226), (124, -120, 162, -102), (-9, -486, 9, -455)]),
           # No survey yet: level meadows of the Elbe, trees after the map. thin: metres between the trees of a wood.
           'woerlitz': dict(zone=25832, flat=61.6, thin=9, frame=(12.4085, 51.8370, 12.4400, 51.8555), parks=['Wörlitzer Park'], castles=['woerlitz'], open=None, avenues={},
                            drawn=[(0, 0, 24), (-3, -342, 30), (840, -225, 12), (197, 56, 9), (50, 131, 32), (43, 60, 24), (101, 102, 17), (636, 432, 30), (-82, -561, 9), (106, -721, 7), (307, -486, 9), (-246, -536, 18), (-418, 107, 22), (-85, 115, 32), (177, -182, 9), (-65, 131, 18), (-510, -122, 13), (717, 181, 10)],
                            mounds=[(840, -225, 5, 34), (307, -486, 2.5, 26), (106, -721, 5, 32), (177, -184, 2, 22), (197, 56, 1, 16)],
                            # Woods that no map shows but photographs do: x, z, radius.
                            groves=[(106, -748, 42), (70, -725, 26), (145, -722, 26), (-92, -585, 24), (-108, -566, 14), (-55, -572, 16)],
                            # Views kept open between the trees: from x, z in a bearing, length and width in metres.
                            views=[(0, 0, 214, 95, 50), (0, 0, 34, 110, 22), (-12, -350, 341, 90, 46), (-419, 107, 236, 60, 24), (197, 56, 20, 70, 32), (-246, -536, 203, 60, 34), (-82, -558, 162, 70, 24), (106, -721, 172, 90, 18), (307, -486, 150, 60, 22), (717, 181, 0, 50, 20), (717, 181, 180, 50, 20), (-510, -122, 60, 80, 22), (315, -345, 196, 440, 9), (315, -345, 210.6, 560, 9), (843, -230, 198, 80, 14)]),
           'coburghofgarten': dict(office='by', frame=(10.956, 50.252, 10.994, 50.2705), parks=['Hofgarten', 'Kleiner Rosengarten'],
                                   castles=['coburghofgarten', 'coburg', 'ehrenburg'],
                                   # The garden buildings of src/castles/coburghofgarten.js.
                                   drawn=[(-267, 93, 14), (-185, 118, 14), (-225, 108, 14), (-71, 159, 8), (-40, -90, 32), (-78, -67, 26), (-202, 338, 26)], open=None, avenues={},
                                   bare={'coburg': 190, 'ehrenburg': 200}),
           # A city between its churches and the castle in the lake; src/castles/schwerinGarden.js draws theatre and museum.
           'schwerindom': dict(zone=25833, office='mv', step=12, frame=(11.3995, 53.6165, 11.4440, 53.6390), parks=['Schlossgarten', 'Burggarten'], castles=['schwerindom', 'schwerinschelf', 'schwerinpaul', 'schwerin'],
                               drawn=[(176, 302, 48), (254, 357, 40)], open=None, avenues={}, bare={'schwerindom': 300, 'schwerinschelf': 190, 'schwerinpaul': 190, 'schwerin': 150}),
           # Two castles across a valley, without a park; `tall`: the usual height of a house that the survey does not show.
           'werra': dict(zone=25832, office='thhe', step=15, frame=(9.8890, 51.3090, 9.9550, 51.3475), castles=['hanstein', 'ludwigstein'], tall=7)}
WIDE = {'footway': 24, 'path': 18, 'steps': 24, 'track': 30, 'service': 36, 'cycleway': 24, 'pedestrian': 60, 'living_street': 50, 'residential': 60, 'tertiary': 75, 'secondary': 90, 'primary': 110, 'trunk': 110, 'motorway': 125, 'unclassified': 60}


def spot(name):
    return tuple(float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', (root / f'src/castles/{name}.js').read_text()).groups())


def measured(name):
    """Whether a castle has a survey of its own."""
    return bool(re.search(r'\bsurvey:', (root / f'src/castles/{name}.js').read_text()))


def sight(region):
    """The open views of a region."""
    return [LineString([(x, -z), (x + math.sin(math.radians(b)) * far, -z + math.cos(math.radians(b)) * far)]).buffer(wide / 2, cap_style='flat') for x, z, b, far, wide in region.get('views', [])]


def planted(region, read, rings, water, houses, thin, parks):
    """Trees without a survey: mapped ones and rows where they stand, woods and scrub filled by chance, groups in the parks beside ways and views."""
    luck = np.random.default_rng(7)
    out = []
    for row, shape in read('land'):
        if row['class'] == 'tree' and shape.geom_type == 'Point':
            out.append((shape.x, shape.y, luck.uniform(13, 22)))
        elif row['class'] == 'tree_row' and 'Line' in shape.geom_type:
            for part in getattr(shape, 'geoms', [shape]):
                out += [(p.x, p.y, luck.uniform(11, 15)) for p in (part.interpolate(t) for t in np.arange(1, part.length, 8))]
        elif 'Polygon' in shape.geom_type and (row['subtype'] == 'forest' or row['class'] in ('scrub', 'shrub')):
            low = row['subtype'] != 'forest'
            step = 5 if low else thin
            for part in rings(shape, 20):
                a, b, c, d = part.bounds
                for x in np.arange(a, c, step):
                    for y in np.arange(b, d, step):
                        p = Point(x + luck.uniform(-.4, .4) * step, y + luck.uniform(-.4, .4) * step)
                        if part.contains(p):
                            out.append((p.x, p.y, luck.uniform(2.6, 6) if low else luck.uniform(12, 27)))
    for x, z, r in region.get('groves', []):
        for q in luck.uniform(-r, r, (int(r * r * 3.1 / thin ** 2 * 1.6), 2)):
            if q @ q < r * r:
                out.append((x + q[0], -z + q[1], luck.uniform(13, 25)))
    a, b, c, d = parks.bounds
    groups = ndimage.gaussian_filter(luck.random((int((d - b) / 8) + 2, int((c - a) / 8) + 2)), 4)
    free = unary_union([shape.buffer(4.5) for row, shape in read('segment')] + [shape.buffer(11) for row, shape in read('infrastructure') if row['class'] == 'cutline']
                       + [make_valid(shape) for row, shape in read('land_use') if row['subtype'] in ('agriculture', 'recreation', 'pedestrian')])
    open_ = unary_union(sight(region))
    shore = water.buffer(16)
    for shape in (free, shore, parks):
        shapely.prepare(shape)
    line = np.quantile(groups, .58)
    for x in np.arange(a, c, thin):
        for y in np.arange(b, d, thin):
            p = Point(x + luck.uniform(-.45, .45) * thin, y + luck.uniform(-.45, .45) * thin)
            if parks.contains(p) and not free.contains(p) and groups[int((p.y - b) / 8) if p.y > b else 0, int((p.x - a) / 8) if p.x > a else 0] > line - (.012 if shore.contains(p) else 0):
                out.append((p.x, p.y, luck.uniform(11, 26)))
    near = cKDTree([t[:2] for t in out])
    first = {min(group) for group in near.query_ball_point([t[:2] for t in out], 2.5)}
    return [t for i, t in enumerate(out) if i in first and not water.contains(Point(t[0], t[1])) and not houses.contains(Point(t[0], t[1])) and not open_.contains(Point(t[0], t[1]))]


def squared(region, key):
    """Rectangles in the frame of the garden."""
    a, b, turn = region.get('axis', (0, 0, 0))
    co, si = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    return [Polygon([(a + u * co - v * si, -(b + u * si + v * co)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]) for u0, v0, u1, v1 in region.get(key, [])]


def garden(region, read, rings, rise, x0, y1, woods):
    """Courts, lawns, hedges, box and flower beds of a formal garden."""
    fine = lambda points: [v for x, y in points for v in (round(x * 10), round(-y * 10))]
    ring = lambda r: [len(r.coords) - 1, *fine(list(r.coords)[:-1])]
    whole = next(make_valid(shape) for row, shape in read('land_use') if (row['names'] or {}).get('primary') == region['garden'])

    def height(shape, low, high):
        """How high a hedge stands, from the surface model along its middle."""
        points = [shape.interpolate(t, normalized=True) for t in np.linspace(.05, .95, 12)] if shape.geom_type == 'LineString' else [shape.representative_point()]
        values = [rise[max(0, int(y1 - p.y)):int(y1 - p.y) + 2, max(0, int(p.x - x0)):int(p.x - x0) + 2] for p in points if shape.length]
        values = [float(np.nanmax(v)) for v in values if v.size and np.isfinite(v).any()]
        h = float(np.percentile(values, 40)) if values else low
        return round(min(high, max(low, h)) * 10)

    turf = squared(region, 'turf')
    courts, lawns, lines, areas, beds = list(rings(whole, 50)), list(turf), [], [], []
    for row, shape in read('land_use'):
        if row['class'] == 'pedestrian' and 'Polygon' in shape.geom_type:
            courts += rings(shape, 20)
        elif row['class'] == 'flowerbed':
            beds += [(0, p) for p in rings(shape, 1)]
        elif row['class'] in ('grass', 'village_green', 'garden') and shape.representative_point().within(whole):
            # A long narrow strip is the border round a compartment, white gravel fills what the lawns leave open inside it.
            border = shape.length > 200 and shape.area / shape.length < 1.2
            if border:
                beds += [(1, Polygon(p.exterior)) for p in rings(shape.buffer(1.5, join_style='mitre').buffer(-1.5, join_style='mitre'), 50)]
            if row['class'] != 'garden' or border:
                parts = rings(shape, .5)
                flowers = border and max(shape.bounds[2] - shape.bounds[0], shape.bounds[3] - shape.bounds[1]) > 45
                if flowers:
                    beds += [(0, p) for p in parts]
                    # Low box along both edges.
                    lines += [(3, 4, fine(r.coords)) for p in parts for r in (p.buffer(-.2).exterior, *p.buffer(-.2).interiors)]
                else:
                    lawns += parts
    for row, shape in read('infrastructure'):
        if row['class'] != 'hedge':
            continue
        if shape.geom_type == 'LineString':
            # A low hedge is thin.
            h = height(shape, .6, 4)
            lines.append((round(min(12, 5 + h * .25)), h, fine(shape.simplify(.08).coords)))
        else:
            for p in rings(shape, .15):
                small = p.area / p.length < .45 and not p.within(woods)
                p = p.simplify(.05)
                areas.append((3 if small and p.area < 60 else height(p, .4, 4), p))
    out = []
    around = lambda p: [1 + len(p.interiors), *(v for r in (p.exterior, *p.interiors) for v in ring(r))]
    out += [*many(courts), *(v for p in courts for v in ring(p.simplify(.1).exterior))]
    out += [*many(lawns), *(v for p in lawns for v in around(p.simplify(.06)))]
    out += [*many(lines), *(v for w, h, points in lines for v in (w, h, len(points) // 2, *points))]
    out += [*many(areas), *(v for h, p in areas for v in (h, *around(p)))]
    out += [*many(beds), *(v for kind, p in beds for v in (kind, *around(p.simplify(.06))))]
    print(len(courts), 'courts', len(lawns), 'lawns', len(lines), 'hedges', len(areas), 'areas', len(beds), 'beds', len(out) * 2 // 1024, 'KB')
    return out


def paved(read, rings):
    """The paved squares of a town and the lawns in them, in the form of a garden without hedges and beds."""
    ring = lambda r: [len(r.coords) - 1, *(v for x, y in list(r.coords)[:-1] for v in (round(x * 10), round(-y * 10)))]
    courts = [p.simplify(.4) for row, shape in read('land_use') if row['class'] in ('pedestrian', 'plaza') and 'Polygon' in shape.geom_type for p in rings(shape, 60)]
    lawns = [p.simplify(.4) for row, shape in read('land_use') if row['class'] in ('grass', 'park', 'garden', 'village_green', 'cemetery') and 'Polygon' in shape.geom_type for p in rings(shape, 40)]
    print(len(courts), 'squares', len(lawns), 'lawns')
    return [*many(courts), *(v for p in courts for v in ring(p.exterior)), *many(lawns), *(v for p in lawns for v in [1 + len(p.interiors), *(v for r in (p.exterior, *p.interiors) for v in ring(r))]), *[0] * 6]


def main(name):
    region = REGIONS[name]
    STEP, office = region.get('step', 8), region.get('office')
    zone = region.get('zone') or survey.OFFICES[office][0]
    lon, lat = spot(region['castles'][0])
    here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
    local, grid = Transformer.from_crs(4326, here, always_xy=True), Transformer.from_crs(zone, here, always_xy=True)
    w, s, e, n = region['frame']
    x0, y0 = (math.floor(v / STEP) * STEP for v in local.transform(w, s))
    x1, y1 = (math.ceil(v / STEP) * STEP for v in local.transform(e, n))
    frame = box(x0, y0, x1, y1)
    folder = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around'))
    corners = [grid.transform(x, y, direction='INVERSE') for x in (x0, x1) for y in (y0, y1)]
    # Places so close together that the squares around them, which an office is asked for, leave no gap.
    lines = [np.linspace(min(v) + 250, max(v) - 250, math.ceil((max(v) - min(v)) / 500)) for v in zip(*corners)]

    def picture(kind, step, how):
        """The ground (0), the surface (1) or Berlin's map of trees ('crowns') on squares of `step` metres."""
        shape = (round((y1 - y0) / step) + 1, round((x1 - x0) / step) + 1)
        out = np.full(shape, np.nan, 'float32')
        if kind == 'crowns':
            files = set(map(str, survey.crowns(*grid.transform((x0 + x1) / 2, (y0 + y1) / 2, direction='INVERSE'), (x1 - x0) / 2 + 40, (y1 - y0) / 2 + 40)))
        else:
            files = {str(survey.cache / region['heights'][kind])} if 'heights' in region else set()
        for x in lines[0] if not files else []:
            for y in lines[1]:
                try:
                    files.update(map(str, survey.OFFICES[office][2 + kind](x, y)))
                except Exception as problem:
                    print('no tile', kind, round(x), round(y), problem)
        for file in sorted(files):
            part = np.full(shape, np.nan, 'float32')
            with rasterio.open(survey.gridded(Path(file), zone) if file.endswith('.xyz') else file) as data:
                reproject(rasterio.band(data, 1), part, src_crs=zone, dst_transform=from_origin(x0 - step / 2, y1 + step / 2, step, step), dst_crs=here, dst_nodata=np.nan, resampling=how)
            out = np.where(np.isfinite(part), part, out)
        return out

    level = 'flat' in region
    if level:
        # Level land without a survey, with mounds: x, z, height and radius.
        ground = np.full((round((y1 - y0) / STEP) + 1, round((x1 - x0) / STEP) + 1), region['flat'], 'float32')
        gx, gz = np.meshgrid(x0 + np.arange(ground.shape[1]) * STEP, -y1 + np.arange(ground.shape[0]) * STEP)
        for x, z, h, reach in region['mounds']:
            ground += h * np.cos(np.clip(np.hypot(gx - x, gz - z) / reach, 0, 1) * math.pi / 2) ** 2
    else:
        ground = picture(0, STEP, Resampling.average)
        far = ndimage.distance_transform_edt(~np.isfinite(ground), return_indices=True)[1]
        ground = ground[tuple(far)]
    if 'axis' in region:
        # The garden is level across, so that beds, hedges and paths lie flat on it.
        a, b, turn = region['axis']
        co, si = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        gx, gz = np.meshgrid(x0 + np.arange(ground.shape[1]) * STEP - a, -y1 + np.arange(ground.shape[0]) * STEP - b)
        u, v = gx * co + gz * si, -gx * si + gz * co
        flat = np.interp(v, *zip(*region['level']))
        far = np.maximum(np.maximum(np.abs(u) - region['width'], 0), np.maximum(region['level'][0][0] - v, v - 785))
        near = np.clip(1 - far / 14, 0, 1)
        ground = ground * (1 - near) + flat * near
    high = np.full((round(y1 - y0) + 1, round(x1 - x0) + 1), np.nan, 'float32') if level else picture(1, 1, Resampling.max)

    def read(kind):
        for row in parquet.read_table(folder / f'{name}_{kind}.parquet').to_pylist():
            shape = shapely.transform(shapely.from_wkb(row['geometry']), local.transform, interleaved=False)
            if shape.intersects(frame):
                yield row, shape

    def rings(shape, small):
        shape = make_valid(shape).intersection(frame)
        return [p for p in getattr(shape, 'geoms', [shape]) if p.geom_type == 'Polygon' and p.area > small]

    half = lambda points: [v for x, y in points for v in (round(x * 2), round(-y * 2))]
    palaces = [c for c in region['castles'] if c != name or measured(c)]
    near = [Point(*local.transform(*spot(c))) for c in palaces]
    squares = unary_union([box(p.x - 246, p.y - 246, p.x + 246, p.y + 246) for p in near])
    round_ = unary_union([p.buffer(region.get('bare', {}).get(c, 170)) for p, c in zip(near, palaces)] + [Point(x, -z).buffer(r) for x, z, r in region.get('drawn', [])] + squared(region, 'clear')
                         + ([Polygon([(x, -z) for x, z in oldtown.TOWNS[name]])] if 'oldtown' in region else []))
    own_ = unary_union(squared(region, 'clear'))

    # What the finer land of another region draws, and the circles that a castle fills with the city around it.
    taken = unary_union([box(*local.transform(*REGIONS[c]['frame'][:2]), *local.transform(*REGIONS[c]['frame'][2:])) for c in region.get('insets', [])])
    filled = unary_union([taken] + [Point(*local.transform(a, b)).buffer(r) for a, b, r in region.get('free', [])])

    water = unary_union([make_valid(shape).buffer(0) for row, shape in read('water') if 'Polygon' in shape.geom_type and row['class'] != 'swimming_pool'])
    if level:
        ground -= .8 * rasterize([water.buffer(-2)], ground.shape, transform=from_origin(x0 - STEP / 2, y1 + STEP / 2, STEP, STEP))
    houses, tall = [], []
    for row, shape in read('building'):
        for p in rings(shape, 30):
            houses.append(p)
            # What the survey does not show gets the usual height of the region.
            tall.append(row.get('height') or region.get('tall', 6 if level else 0))
    built = rasterize([p.buffer(1.5) for p in houses], high.shape, transform=from_origin(x0 - .5, y1 + .5, 1, 1)).astype(bool)
    wet = rasterize([water], high.shape, transform=from_origin(x0 - .5, y1 + .5, 1, 1)).astype(bool)
    # Mecklenburg-Vorpommern gives the height above the ground itself.
    rise = high if office == 'mv' else high - ndimage.map_coordinates(ground, np.mgrid[:high.shape[0], :high.shape[1]] / STEP, order=1, mode='nearest')

    # Trees: the tops of what stands higher than 4 m beside the houses, closer together in the parks.
    leaves = np.where(~np.isfinite(rise) | (rise > 45), 0, rise)
    if office == 'be':
        crown = picture('crowns', 1, Resampling.bilinear)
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
    if level:
        trees = planted(region, read, rings, water.buffer(1.5), unary_union([p.buffer(3) for p in houses]), region['thin'], parks)
    # Nothing grows on the wide avenues.
    alleys = unary_union([shape.buffer(13) for row, shape in read('segment') if (row['names'] or {}).get('primary') == (region.get('open') or '-')])
    if 'garden' in region:
        clipped = unary_union([shape.buffer(1.6) for row, shape in read('infrastructure') if row['class'] == 'hedge'])
        keep = ~shapely.contains_xy(clipped, [t[0] for t in trees], [t[1] for t in trees])
        trees = [t for t, there in zip(trees, keep) if there or t[2] > 7]
        # Trees that somebody mapped stand exactly where they are; the others keep away from them.
        mapped = [(shape.x, shape.y) for row, shape in read('land') if row['class'] == 'tree' and shape.geom_type == 'Point' and shape.within(frame)]
        tall_ = [float(np.nan_to_num(rise[max(0, int(y1 - y) - 2):int(y1 - y) + 4, max(0, int(x - x0) - 2):int(x - x0) + 4]).max()) for x, y in mapped]
        # Rows of clipped or young trees are lower than the survey sees them beside an old one.
        mapped = [(x, y, min(30, max(1.8, h))) for (x, y), h in zip(mapped, tall_)]
        near = cKDTree([t[:2] for t in mapped])
        trees = [t for t in trees if near.query(t[:2])[0] > 5] + mapped
    trees = [t for t in trees if not alleys.contains(Point(t[0], t[1])) and not own_.contains(Point(t[0], t[1]))]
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
        if row['class'] in ('pedestrian', 'living_street', 'residential', 'tertiary', 'secondary', 'primary', 'unclassified'):
            broad = max(broad, region.get('street', 0))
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
    if 'garden' in region:
        out += garden(region, read, rings, rise, x0, y1, woods)
    if 'squares' in region:
        out += paved(read, rings)
    # The 30 metre grid of the region's own .dem (scripts/castle_land.py) gets the measured ground, without trees.
    own = root / f'public/castles/{name}.dem'
    if own.exists() and not (office == 'be' and name in palaces):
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
