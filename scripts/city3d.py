"""Build the ground of the 3D views of ancient cities: python3 scripts/city3d.py rome athens paris dresden lisbon berlin kassel munich flensburg frankfurt vienna prague weimar jena

Writes public/plans/<city>.dem: heights in decimetres as little-endian 16-bit numbers, row by row from the north-west,
on the grid of `ground` in src/rome3d.js, src/athens3d.js, src/paris3d.js, src/dresden3d.js, src/lisbon3d.js, src/berlin3d.js, src/kassel3d.js, src/munich3d.js, src/flensburg3d.js, src/frankfurt3d.js, src/vienna3d.js, src/prague3d.js, src/weimar3d.js and src/jena3d.js. Needs numpy, scipy, rasterio and Shapely.

Copernicus GLO-30 (read from https://copernicus-dem-30m.s3.amazonaws.com) measures the surface of today with its houses.
The lowest heights nearby, spread out again, give the ground between the houses. It still lies too high where modern Rome is
dense, and today's streets run metres above the ancient ones. KNOWN pulls the ground to the height given for each place. Only
the Forum Boarium has a published ancient height; the others are estimates, so the view calls its ground a reconstruction.

In the file of Athens the hills and the sea around it follow, on a coarse grid that continues the fine one.
Its hills have the heights given in Pauly-Wissowa. The top of the Acropolis is set from the outline of its walls.

The ground of Paris is the bare surface without buildings that IGN measured (RGE ALTI, https://geoservices.ign.fr, Licence
Ouverte 2.0). Cuttings, quays and embankments of today are smoothed away; the hills keep their height. The country around it
follows on a coarse grid, and public/plans/paris-river.json holds the Seine there, from the extract of Overture Maps in the
folder named by the variable SOURCES (paris-wide_water.parquet: rivers in the box 2.05,48.72,2.63,48.99).

Dresden lies in a wide flat valley. Its ground is Copernicus GLO-30 without the houses, as in Rome but smoothed more, and the
Elbe with its meadows as in Paris (dresden-wide_water.parquet: the box 13.35,50.85,14.13,51.26).

Lisbon rises from the mouth of the Tagus, which lies here at the level of the sea (lisbon_water.parquet, the extract of its plan).
The ground is that of today with the harbour; the view lowers it again where the river still ran, see `form` in src/lisbon3d.js.

Berlin lies on the flat floor of an ice-age valley. Its ground is the bare surface that the city measured (DGM1, https://gdi.berlin.de,
Datenlizenz Deutschland Zero 2.0) with cuttings and banks smoothed away, and Copernicus GLO-30 further out. The waters are those of
the plan (public/plans/berlin.json) and, further out, of berlin-wide_water.parquet: the box 13.05,52.33,13.75,52.70.

Kassel climbs from the Fulda to the Hercules, 400 metres higher and 8 kilometres away. Its ground is the terrain model of the survey of
Hesse without houses and trees (DGM1, https://gds.hessen.de, free to use), read by scripts/castle_survey.py; the country around it
Copernicus GLO-30, brought to the height of the other at the edge. The river: kassel-wide_water.parquet, the box 9.02,51.10,9.89,51.52.

Munich is built like Kassel: the terrain model of the survey of Bavaria (DGM1, https://geodaten.bayern.de, CC BY 4.0) and Copernicus GLO-30
further out. The Isar falls by 14 metres within the plan; the ground is tilted by that slope, 2.8 metres on a kilometre, so that the water
can lie level (munich-wide_water.parquet, the box 11.40,48.02,11.76,48.26).

Flensburg lies between two hills at the head of its fjord. Its ground is Copernicus GLO-30 without the houses, as in Lisbon, and
flensburg-wide_water.parquet (the box 8.90,54.40,10.00,55.15) the fjord. The view lowers the ground where the harbour once reached further.

Frankfurt lies on a low rise in a bend of the Main. Its ground is made as that of Kassel (frankfurt-wide_water.parquet: the box
8.45,49.98,8.92,50.24).

Vienna lies between the Danube and the hills of the Wienerwald. Its ground is the laser scan that scripts/viennamap.py keeps in SOURCES
(BEV, CC BY 4.0), so run that first; the country is Copernicus GLO-30. The rivers: vienna-wide_water.parquet, the box 16.12,48.08,16.60,48.33.

Prague lies on both banks of the Vltava between hills up to 200 metres high. Its ground is the terrain model of the Czech survey (DMR 5G,
https://ags.cuzk.gov.cz, CC BY 4.0), read by scripts/prague_survey.py into the folder SOURCES; the country around it as for Kassel. The river:
prague-wide_water.parquet, the box 14.0,49.85,14.85,50.3. Its weirs are left out: it has the level below Charles Bridge everywhere.

Jena lies in the narrow valley of the Saale between hills 200 metres higher. Its ground is SOURCES/jena-ground.tif, which
scripts/relief_ground.py makes from the relief and the height lines of the survey of Thuringia; the country and the river are made as for
Kassel, from jena-wide_water.parquet, the box 11.15,50.70,12.03,51.15.

Weimar lies in the valley of the Ilm, 150 metres below the hills around it. The height files of Thuringia could not be downloaded in December
2026, but its map service (GDI-Th, CC BY 4.0) shows the bare ground as light and shade (layer DGM2) and its topographic map prints
heights and height lines: the ground is the surface that fits all three, see map_heights() and light_and_shade(). Copernicus GLO-30 leads
the first round, and gives the country around. The Ilm (weimar_water.parquet, the extract of its plan) is cut into it, as it falls 20 metres on its way.
"""
import json
import math
import os
import sys
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
import rasterio
import shapely
from rasterio.windows import from_bounds
from scipy import ndimage

root = Path(__file__).resolve().parents[1]
WEST, SOUTH, EAST, NORTH = 12.440, 41.862, 12.535, 41.922
NX, NY = 394, 334
RIVER = 5
SOURCE = '/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N41_00_E012_00_DEM/Copernicus_DSM_COG_10_N41_00_E012_00_DEM.tif'
# Longitude, latitude, metres above the sea, reach in metres.
KNOWN = [
    (12.4810, 41.8890, 9, 170),  # Forum Boarium, raised to about 9 m by the third century BCE (Brock, Motta and Terrenato, JRS 111, 2021)
    (12.4817, 41.8925, 45, 80), (12.4833, 41.8938, 46, 60),  # the two summits of the Capitol, worn down by the filter
    (12.4835, 41.8900, 11, 130),  # Velabrum
    (12.4853, 41.8922, 13, 140),  # Forum Romanum
    (12.4862, 41.8942, 16, 150), (12.4838, 41.8960, 17, 130),  # imperial forums
    (12.4922, 41.8902, 21, 200),  # valley of the Colosseum
    (12.4915, 41.8952, 23, 180), (12.4940, 41.8962, 30, 130),  # Subura
    (12.4835, 41.8875, 12, 150), (12.4855, 41.8860, 14, 150), (12.4878, 41.8843, 16, 150),  # Circus Maximus
    (12.4920, 41.8800, 20, 220), (12.4965, 41.8785, 22, 200),  # Via Appia
    (12.4768, 41.8985, 13, 260), (12.4732, 41.8990, 14, 260), (12.4765, 41.8955, 13, 220), (12.4745, 41.9020, 14, 260),
    (12.4765, 41.9060, 14, 260), (12.4802, 41.9005, 15, 220), (12.4808, 41.8965, 15, 200), (12.4775, 41.8930, 13, 180),
    (12.4700, 41.8965, 13, 240), (12.4770, 41.9095, 15, 200),  # Campus Martius
    (12.4730, 41.8895, 11, 240), (12.4705, 41.8925, 12, 180), (12.4745, 41.8855, 11, 220), (12.4695, 41.8860, 13, 180),  # across the Tiber
    (12.4730, 41.8800, 12, 280), (12.4790, 41.8790, 13, 200),  # river port
    (12.4665, 41.9032, 13, 220), (12.4620, 41.9030, 16, 250), (12.4640, 41.9080, 15, 350), (12.4560, 41.9120, 18, 350),
]


def rome():
    with rasterio.open(SOURCE) as data:
        window = from_bounds(WEST - .01, SOUTH - .01, EAST + .01, NORTH + .01, data.transform)
        surface, place = data.read(1, window=window), data.window_transform(window)
    disc = np.hypot(*np.mgrid[-2:3, -2:3]) <= 2.5
    low = ndimage.percentile_filter(surface, 12, footprint=disc)
    ground = (low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2
    ground = ndimage.gaussian_filter(ground, 1)
    lon, lat = np.meshgrid(np.linspace(WEST, EAST, NX), np.linspace(NORTH, SOUTH, NY))
    heights = ndimage.map_coordinates(ground, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1)

    # Each known place moves the low ground around it by what is missing there. Slopes and hills keep their height.
    metre = 111195
    wide = metre * math.cos(math.radians(41.89))
    total, weight, start = np.zeros_like(heights), np.full_like(heights, .15), heights.copy()
    for x, y, height, reach in KNOWN:
        far = np.hypot((lon - x) * wide, (lat - y) * metre)
        now = start[np.unravel_index(far.argmin(), far.shape)]
        near = np.exp(-(far / reach) ** 2)
        total += near * (height - now) * np.clip(1 - (start - max(now, height) - 3) / 10, 0, 1)
        weight += near
    heights = start + total / weight

    # The river of the plan lies level, with banks that rise from it.
    items = json.loads((root / 'public/plans/rome.json').read_text())['items']
    rings = [np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6 for r in next(i for i in items if i[5] == 'Tiber')[10]]
    river = shapely.Polygon(rings[0])
    for ring in rings[1:]:
        river = river.symmetric_difference(shapely.make_valid(shapely.Polygon(ring)))
    flat = shapely.transform(river, lambda p: p * [wide, metre])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 8, RIVER, np.minimum(heights, RIVER + 1 + far * .35))
    heights = np.where(far < 8, RIVER, np.maximum(heights, RIVER + 2))

    out = root / 'public/plans/rome.dem'
    out.write_bytes(np.round(heights * 10).astype('<i2').tobytes())
    for name, x, y in [('Capitol', 12.4828, 41.8932), ('Palatine', 12.4868, 41.8890), ('Aventine', 12.4800, 41.8840), ('Quirinal', 12.4870, 41.8995), ('Forum', 12.4853, 41.8922), ('Colosseum', 12.4922, 41.8902), ('Pantheon', 12.4768, 41.8986), ('Circus', 12.4855, 41.8860), ('Velabrum', 12.4835, 41.89), ('Esquiline', 12.4988, 41.8975)]:
        print(name, round(float(heights[round((NORTH - y) / (NORTH - SOUTH) * (NY - 1)), round((x - WEST) / (EAST - WEST) * (NX - 1))]), 1))
    print(out.stat().st_size, 'bytes', heights.min(), heights.max())


# Athens. The far grid has the same cells over the fine one, which it leaves out, and REACH more on each side.
A_WEST, A_SOUTH, A_EAST, A_NORTH = 23.698, 37.955, 23.752, 37.997
A_NX, A_NY = 394, 390
CELLS, REACH = 24, 100
TILE = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N{0}_00_E{1:03}_00_DEM/Copernicus_DSM_COG_10_N{0}_00_E{1:03}_00_DEM.tif'
A_KNOWN = [
    # Summits, Pauly-Wissowa, Athenai 1a: https://de.wikisource.org/wiki/RE:Athenai_1a
    (23.7234, 37.9723, 115, 45), (23.7192, 37.9717, 107, 60), (23.7213, 37.9674, 147, 60), (23.7184, 37.9731, 104, 60),
    (23.7432, 37.9819, 278, 70), (23.7214, 37.9756, 68, 60),
    # Estimates: Agora, Kerameikos, Roman Agora, Olympieion
    (23.7230, 37.9752, 56, 110), (23.7189, 37.9785, 47, 120), (23.7264, 37.9745, 68, 90), (23.7331, 37.9694, 77, 120),
]
# Longitude, latitude and height of places on the Acropolis. Only the highest, 156 m, is published there; the rest are estimates.
PLATEAU = [(23.7267, 37.9715, 155), (23.7280, 37.9717, 154), (23.7265, 37.9721, 152), (23.7257, 37.9718, 149), (23.7251, 37.9717, 145), (23.7249, 37.9715, 146), (23.7246, 37.9717, 134), (23.7254, 37.9713, 151)]


def athens():
    dx, dy = (A_EAST - A_WEST) / CELLS, (A_NORTH - A_SOUTH) / CELLS
    west, east, south, north = A_WEST - REACH * dx, A_EAST + REACH * dx, A_SOUTH - REACH * dy, A_NORTH + REACH * dy
    per = 3600
    lon0, lat1 = math.floor(west), math.floor(north) + 1
    rows = []
    for lat in range(lat1 - 1, math.floor(south) - 1, -1):
        row = []
        for lon in range(lon0, math.floor(east) + 1):
            with rasterio.open('/vsicurl/' + TILE.format(lat, lon)) as data:
                row.append(data.read(1))
        rows.append(np.hstack(row))
    surface = np.vstack(rows)
    left, top = lon0 - .5 / per, lat1 + .5 / per
    i0, j0 = int((west - left) * per) - 6, int((top - north) * per) - 6
    i1, j1 = int((east - left) * per) + 6, int((top - south) * per) + 6
    surface = surface[j0:j1, i0:i1]
    left, top = left + i0 / per, top - j0 / per
    disc = np.hypot(*np.mgrid[-2:3, -2:3]) <= 2.5
    low = ndimage.percentile_filter(surface, 12, footprint=disc)
    ground = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 1)

    def sample(grid, nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(grid, [(top - lat) * per - .5, (lon - left) * per - .5], order=1)

    n = CELLS + 2 * REACH + 1
    far = sample(ndimage.gaussian_filter(ground, 1.5), n, n, (west, south, east, north))[2]
    far = np.where(far < .8, -1, far)

    lon, lat, heights = sample(ground, A_NX, A_NY, (A_WEST, A_SOUTH, A_EAST, A_NORTH))
    metre = 111195
    wide = metre * math.cos(math.radians((A_SOUTH + A_NORTH) / 2))
    total, weight, start = np.zeros_like(heights), np.full_like(heights, .15), heights.copy()
    for x, y, height, reach in A_KNOWN:
        away = np.hypot((lon - x) * wide, (lat - y) * metre)
        now = start[np.unravel_index(away.argmin(), away.shape)]
        near = np.exp(-(away / reach) ** 2)
        total += near * (height - now)
        weight += near
    heights = start + total / weight

    # The rock falls steeply from its walls. Today's surface blurs that edge.
    items = json.loads((root / 'public/plans/athens.json').read_text())['items']
    rings = [np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6 * [wide, metre] for r in next(i for i in items if i[5] == 'Acropolis')[10]]
    walls = shapely.union_all([shapely.make_valid(shapely.Polygon(r)) for r in rings])
    rock = shapely.Polygon(shapely.union_all(walls.buffer(16)).exterior).buffer(-16)
    points = shapely.points(lon * wide, lat * metre)
    # The ground ends some metres before the walls, or its slope would cover them. The view fills the gap.
    top = shapely.contains(rock.buffer(-9), points)
    away = shapely.distance(rock, points)
    sums, parts = np.zeros_like(heights), np.zeros_like(heights)
    for x, y, height in PLATEAU:
        w = 1 / (((lon - x) * wide) ** 2 + ((lat - y) * metre) ** 2 + 150) ** 1.5
        sums += w * height
        parts += w
    plateau = sums / parts
    foot = np.minimum(heights, plateau - 14 - np.minimum(away, 45) * .55)
    # In the west the way up leads to the gate.
    gentle = np.clip((23.72475 - lon) * wide / 25, 0, 1)
    foot = np.where(away < 90, foot * (1 - gentle) + np.minimum(heights, 132 - away * .3) * gentle, heights)
    heights = np.where(top, plateau, np.minimum(heights, np.where(away < 90, foot, heights)))
    (root / 'public/plans/athens.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, far)))
    print('rock', round(rock.area), 'm2, heights', heights.min(), heights.max(), 'far', far.max())
    for name, x, y in [('Parthenon', 23.7266, 37.9715), ('Propylaia', 23.72515, 37.97175), ('Theatre', 23.7277, 37.9703), ('Asklepieion', 23.7268, 37.9708), ('Areopagus', 23.7234, 37.9723), ('Muses', 23.7213, 37.9674), ('Lykabettos', 23.7432, 37.9819), ('Agora', 23.7230, 37.9752), ('Hephaisteion', 23.7214, 37.9756), ('Dipylon', 23.7189, 37.9785), ('Olympieion', 23.7331, 37.9694), ('Stadium', 23.7408, 37.9683), ('Ilissos', 23.7365, 37.9681)]:
        print(name, round(float(heights[round((A_NORTH - y) / (A_NORTH - A_SOUTH) * (A_NY - 1)), round((x - A_WEST) / (A_EAST - A_WEST) * (A_NX - 1))]), 1))


# Paris. The box and the grids are those of `ground` in src/paris3d.js.
P_WEST, P_SOUTH, P_EAST, P_NORTH = 2.275, 48.815, 2.405, 48.897
P_NX, P_NY = 394, 377
P_CELLS, P_REACH, P_RIVER = 72, 110, 26.5
IGN = 'https://data.geopf.fr/wms-r/wms?'


def ign(west, south, east, north, nx, ny):
    """Heights in metres at the middle of nx by ny cells."""
    query = dict(SERVICE='WMS', VERSION='1.3.0', REQUEST='GetMap', LAYERS='ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES', STYLES='normal',
                 CRS='EPSG:4326', BBOX=f'{south},{west},{north},{east}', WIDTH=nx, HEIGHT=ny, FORMAT='image/x-bil;bits=32')
    with urllib.request.urlopen(IGN + urllib.parse.urlencode(query), timeout=120) as answer:
        return np.frombuffer(answer.read(), '<f4').reshape(ny, nx).astype(float)


def paris():
    import pyarrow.parquet as pq
    metre = 111195
    wide = metre * math.cos(math.radians((P_SOUTH + P_NORTH) / 2))

    def grid(west, south, east, north, nx, ny, finer):
        """Heights on the points of a grid, whose outer points lie on the edge of the box."""
        dx, dy = (east - west) / (nx - 1) / finer, (north - south) / (ny - 1) / finer
        cells = ign(west - dx * finer / 2, south - dy * finer / 2, east + dx * finer / 2, north + dy * finer / 2, nx * finer, ny * finer)
        cells = np.where(cells < -50, P_RIVER, cells)
        return cells

    fine = grid(P_WEST, P_SOUTH, P_EAST, P_NORTH, P_NX, P_NY, 3)
    # Narrow cuttings and embankments go, a hill stays.
    disc = np.hypot(*np.mgrid[-7:8, -7:8]) <= 7.5
    fine = ndimage.gaussian_filter(ndimage.median_filter(fine, footprint=disc), 5)
    heights = fine[1::3, 1::3]
    lon, lat = np.meshgrid(np.linspace(P_WEST, P_EAST, P_NX), np.linspace(P_NORTH, P_SOUTH, P_NY))
    items = json.loads((root / 'public/plans/paris.json').read_text())['items']
    river = shapely.Polygon()
    for item in items:
        if item[5] == 'La Seine' or item[0] == 'h' and item[1] == 0 and item[10]:
            for r in item[10]:
                river = river.symmetric_difference(shapely.make_valid(shapely.Polygon(np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6)))
    flat = shapely.transform(river, lambda p: p * [wide, metre])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 14, P_RIVER, np.minimum(heights, P_RIVER + 1.5 + far * .12))
    heights = np.where(far < 14, P_RIVER, np.maximum(heights, P_RIVER + 2.5))

    n = P_CELLS + 2 * P_REACH + 1
    dx, dy = (P_EAST - P_WEST) / P_CELLS, (P_NORTH - P_SOUTH) / P_CELLS
    west, east, south, north = P_WEST - P_REACH * dx, P_EAST + P_REACH * dx, P_SOUTH - P_REACH * dy, P_NORTH + P_REACH * dy
    country = ndimage.gaussian_filter(grid(west, south, east, north, n, n, 3), 2.5)[1::3, 1::3]
    rows = pq.read_table(Path(os.environ['SOURCES']) / 'paris-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in rows if r['subtype'] == 'river']
    seine = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(seine, lambda p: p * [wide, metre])
    parts = [p for p in shapely.get_parts(flat.buffer(8).buffer(-8).simplify(9)) if p.geom_type == 'Polygon' and p.area > 40000]
    flat = shapely.MultiPolygon(parts)
    lon, lat = np.meshgrid(np.linspace(west, east, n), np.linspace(north, south, n))
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    cell = dx * wide * 1.5
    country = np.where(away < cell, P_RIVER, np.clip(country, P_RIVER + 1, P_RIVER + 2 + (away - cell) * .15))
    (root / 'public/plans/paris.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    # The river beyond the fine ground, in metres from its middle.
    x0, y0 = (P_WEST + P_EAST) / 2 * wide, (P_SOUTH + P_NORTH) / 2 * metre
    hole = shapely.box(P_WEST * wide, P_SOUTH * metre, P_EAST * wide, P_NORTH * metre)
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.difference(hole)) if p.geom_type == 'Polygon']
    (root / 'public/plans/paris-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Paris', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for name, x, y in [('Montmartre', 2.3405, 48.8866), ('Sainte-Geneviève', 2.3465, 48.8462), ('Notre-Dame', 2.3499, 48.8530), ('Louvre', 2.3383, 48.8603), ('Belleville', 2.3890, 48.8720)]:
        print(name, round(float(heights[round((P_NORTH - y) / (P_NORTH - P_SOUTH) * (P_NY - 1)), round((x - P_WEST) / (P_EAST - P_WEST) * (P_NX - 1))]), 1))


# Dresden. The box and the grids are those of `ground` in src/dresden3d.js. The river has its usual level at the gauge of the city.
D_WEST, D_SOUTH, D_EAST, D_NORTH = 13.695, 51.028, 13.785, 51.078
D_NX, D_NY = 394, 348
D_CELLS, D_REACH, D_RIVER = 72, 110, 104.5


def dresden():
    import pyarrow.parquet as pq
    metre = 111195
    wide = metre * math.cos(math.radians((D_SOUTH + D_NORTH) / 2))
    n = D_CELLS + 2 * D_REACH + 1
    dx, dy = (D_EAST - D_WEST) / D_CELLS, (D_NORTH - D_SOUTH) / D_CELLS
    west, east, south, north = D_WEST - D_REACH * dx, D_EAST + D_REACH * dx, D_SOUTH - D_REACH * dy, D_NORTH + D_REACH * dy
    # The box crosses the 51st parallel, so two tiles.
    rows = []
    for lat in (51, 50):
        with rasterio.open('/vsicurl/' + TILE.format(lat, 13)) as data:
            window = from_bounds(west - .01, max(south - .01, lat), east + .01, min(north + .01, lat + 1), data.transform)
            window = window.round_offsets().round_lengths()
            rows.append((data.read(1, window=window).astype(float), data.window_transform(window)))
    surface, place = np.vstack([r[0] for r in rows]), rows[0][1]
    disc = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.5
    low = ndimage.percentile_filter(surface, 15, footprint=disc)
    ground = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 2)

    def sample(nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(ground, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')

    items = pq.read_table(Path(os.environ['SOURCES']) / 'dresden-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] == 'river']
    elbe = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(elbe, lambda p: p * [wide, metre])
    # Only the Elbe, not the brooks: what is wider than 50 metres.
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat.buffer(-25).buffer(25).intersection(flat).simplify(4)) if p.geom_type == 'Polygon' and p.area > 40000])

    lon, lat, heights = sample(D_NX, D_NY, (D_WEST, D_SOUTH, D_EAST, D_NORTH))
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 12, D_RIVER, np.minimum(heights, D_RIVER + 1.5 + far * .1))
    heights = np.where(far < 12, D_RIVER, np.maximum(heights, D_RIVER + 2 + np.minimum(far, 100) * .035))

    lon, lat, country = sample(n, n, (west, south, east, north))
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    cell = dx * wide * 1.5
    country = np.where(away < cell, D_RIVER, np.maximum(np.minimum(country, D_RIVER + 2 + (away - cell) * .2), D_RIVER + 1))
    (root / 'public/plans/dresden.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (D_WEST + D_EAST) / 2 * wide, (D_SOUTH + D_NORTH) / 2 * metre
    hole = shapely.box(D_WEST * wide, D_SOUTH * metre, D_EAST * wide, D_NORTH * metre)
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.difference(hole)) if p.geom_type == 'Polygon']
    (root / 'public/plans/dresden-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Dresden', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for name, x, y in [('Neumarkt', 13.7407, 51.0514), ('Theaterplatz', 13.7357, 51.0541), ('Altmarkt', 13.7379, 51.0498), ('Albertplatz', 13.7462, 51.0631), ('Hauptbahnhof', 13.7325, 51.0403)]:
        print(name, round(float(heights[round((D_NORTH - y) / (D_NORTH - D_SOUTH) * (D_NY - 1)), round((x - D_WEST) / (D_EAST - D_WEST) * (D_NX - 1))]), 1))


# Lisbon. The box and the grids are those of `ground` in src/lisbon3d.js.
L_WEST, L_SOUTH, L_EAST, L_NORTH = -9.226, 38.682, -9.112, 38.734
L_NX, L_NY = 394, 230
L_CELLS, L_REACH, L_RIVER = 72, 110, 1


def lisbon():
    import pyarrow.parquet as pq
    metre = 111195
    wide = metre * math.cos(math.radians((L_SOUTH + L_NORTH) / 2))
    n = L_CELLS + 2 * L_REACH + 1
    dx, dy = (L_EAST - L_WEST) / L_CELLS, (L_NORTH - L_SOUTH) / L_CELLS
    west, east, south, north = L_WEST - L_REACH * dx, L_EAST + L_REACH * dx, L_SOUTH - L_REACH * dy, L_NORTH + L_REACH * dy
    # The box crosses the ninth meridian, so two tiles.
    parts = []
    for name, lon in (('W010', -10), ('W009', -9)):
        with rasterio.open('/vsicurl/' + TILE.replace('E{1:03}', name).format(38)) as data:
            window = from_bounds(max(west - .01, lon), south - .01, min(east + .01, lon + 1), north + .01, data.transform).round_offsets().round_lengths()
            parts.append((data.read(1, window=window).astype(float), data.window_transform(window)))
    surface, place = np.hstack([p[0] for p in parts]), parts[0][1]
    disc = np.hypot(*np.mgrid[-2:3, -2:3]) <= 2.5
    low = ndimage.percentile_filter(surface, 15, footprint=disc)
    ground = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 1)

    def sample(nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(ground, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')

    rows = pq.read_table(Path(os.environ['SOURCES']) / 'lisbon_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in rows if r['subtype'] in ('ocean', 'physical', 'water')]
    river = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type and s.area > 5e-6]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(river, lambda p: p * [wide, metre]).simplify(4)
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat) if p.geom_type == 'Polygon' and p.area > 40000])

    lon, lat, heights = sample(L_NX, L_NY, (L_WEST, L_SOUTH, L_EAST, L_NORTH))
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 10, L_RIVER, np.clip(heights, L_RIVER + 2.4, L_RIVER + 2.4 + np.maximum(0, far - 20) * .8))

    lon, lat, country = sample(n, n, (west, south, east, north))
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    cell = dx * wide * .8
    country = np.where(away < cell, -1, np.maximum(country, L_RIVER + 1))
    (root / 'public/plans/lisbon.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (L_WEST + L_EAST) / 2 * wide, (L_SOUTH + L_NORTH) / 2 * metre
    # It reaches 20 metres into the fine ground, so that no seam shows.
    hole = shapely.box(L_WEST * wide, L_SOUTH * metre, L_EAST * wide, L_NORTH * metre).buffer(-20, join_style='mitre')
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.simplify(12).difference(hole)) if p.geom_type == 'Polygon']
    (root / 'public/plans/lisbon-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Lisbon', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for name, x, y in [('Castle', -9.1335, 38.7139), ('Rossio', -9.1393, 38.7138), ('Praça do Comércio', -9.1365, 38.7077), ('Bairro Alto', -9.1447, 38.7130), ('Carmo', -9.1402, 38.7122), ('São Vicente', -9.1275, 38.7147), ('Graça', -9.1310, 38.7165), ('Ajuda', -9.1978, 38.7076), ('Jerónimos', -9.2055, 38.6977), ('Belém Tower', -9.2160, 38.6916), ('São Bento', -9.1538, 38.7127)]:
        print(name, round(float(heights[round((L_NORTH - y) / (L_NORTH - L_SOUTH) * (L_NY - 1)), round((x - L_WEST) / (L_EAST - L_WEST) * (L_NX - 1))]), 1))


# Berlin. The box and the grids are those of `ground` in src/berlin3d.js. The Spree in the old town has the level above the weir.
B_WEST, B_SOUTH, B_EAST, B_NORTH = 13.363, 52.4965, 13.441, 52.5365
B_NX, B_NY = 372, 314
B_CELLS, B_REACH, B_RIVER = 72, 110, 32.2


def berlin():
    import pyarrow.parquet as pq
    from pyproj import Transformer
    sys.path.insert(0, str(root / 'scripts'))
    import castle_survey as survey
    metre = 111195
    wide = metre * math.cos(math.radians((B_SOUTH + B_NORTH) / 2))
    grid = Transformer.from_crs(4326, 25833, always_xy=True)
    lon, lat = np.meshgrid(np.linspace(B_WEST, B_EAST, B_NX), np.linspace(B_NORTH, B_SOUTH, B_NY))
    x, y = grid.transform(lon, lat)
    # Squares of 8 metres over the tiles of 2 km.
    x0, y0, step = 388000, 5824000, 8
    rough = np.full((1000, 1000), np.nan)
    for a in range(388, 396, 2):
        for b in range(5816, 5824, 2):
            for file in survey.packed(f'{survey.BERLIN}data/dgm1/atom/DGM1_{a}_{b}.zip', ['.xyz']):
                with rasterio.open(survey.gridded(file, 25833)) as data:
                    part = data.read(1, out_shape=(250, 250), resampling=rasterio.enums.Resampling.average).astype(float)
                    # The rows of these files run from south to north.
                    part = part[::-1] if data.transform.e > 0 else part
                    top, left = round((y0 - max(data.bounds.top, data.bounds.bottom)) / step), round((data.bounds.left - x0) / step)
                    rough[top:top + 250, left:left + 250] = np.where(np.abs(part) < 500, part, np.nan)
    rough = rough[tuple(ndimage.distance_transform_edt(np.isnan(rough), return_indices=True)[1])]
    # Railway banks stand out, cuttings and canals sink in: the usual height nearby counts.
    calm = ndimage.gaussian_filter(ndimage.median_filter(rough, 21), 4)
    heights = ndimage.map_coordinates(calm, [(y0 - y) / step - .5, (x - x0) / step - .5], order=1, mode='nearest')
    heights = np.maximum(heights, B_RIVER + 1.6)
    n = B_CELLS + 2 * B_REACH + 1
    dx, dy = (B_EAST - B_WEST) / B_CELLS, (B_NORTH - B_SOUTH) / B_CELLS
    west, east, south, north = B_WEST - B_REACH * dx, B_EAST + B_REACH * dx, B_SOUTH - B_REACH * dy, B_NORTH + B_REACH * dy
    with rasterio.open('/vsicurl/' + TILE.format(52, 13)) as data:
        window = from_bounds(max(west - .01, 13), south - .01, east + .01, north + .01, data.transform).round_offsets().round_lengths()
        surface, place = data.read(1, window=window).astype(float), data.window_transform(window)
    disc = np.hypot(*np.mgrid[-6:7, -6:7]) <= 6.5
    low = ndimage.gaussian_filter(ndimage.percentile_filter(surface, 12, footprint=disc), 5)
    lon, lat = np.meshgrid(np.linspace(west, east, n), np.linspace(north, south, n))
    country = ndimage.map_coordinates(low, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')
    items = pq.read_table(Path(os.environ['SOURCES']) / 'berlin-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] in ('river', 'lake', 'canal')]
    water = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(water, lambda p: p * [wide, metre])
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat.buffer(-9).buffer(9).intersection(flat).simplify(5)) if p.geom_type == 'Polygon' and p.area > 40000])
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    cell = dx * wide * 1.5
    country = np.where(away < cell, B_RIVER, np.maximum(country, B_RIVER + 1.6))
    (root / 'public/plans/berlin.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (B_WEST + B_EAST) / 2 * wide, (B_SOUTH + B_NORTH) / 2 * metre
    hole = shapely.box(B_WEST * wide, B_SOUTH * metre, B_EAST * wide, B_NORTH * metre)
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.difference(hole)) if p.geom_type == 'Polygon' and p.area > 20000]
    (root / 'public/plans/berlin-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Berlin', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')


# Kassel. The box and the grids are those of `ground` in src/kassel3d.js. The Fulda has its level above the weir of the city.
K_WEST, K_SOUTH, K_EAST, K_NORTH = 9.385, 51.290, 9.527, 51.335
K_NX, K_NY = 618, 314
K_CELLS, K_REACH, K_RIVER = 48, 130, 136.3


def surveyed(name, box, grid, far, level, state, tile, marks, lie=None):
    """The ground of a city on a river in Germany: the terrain model of the state around the houses, Copernicus further out.
    `lie` gives how far the river falls: metres to take away at each latitude, so that its water lies level."""
    import pyarrow.parquet as pq
    from pyproj import Transformer
    from castle_survey import OFFICES
    metre = 111195
    west0, south0, east0, north0 = box
    (fine_x, fine_y), (cells, reach) = grid, far
    slope = lie or (lambda lat: 0 * lat)
    wide = metre * math.cos(math.radians((south0 + north0) / 2))
    n = cells + 2 * reach + 1
    dx, dy = (east0 - west0) / cells, (north0 - south0) / cells
    west, east, south, north = west0 - reach * dx, east0 + reach * dx, south0 - reach * dy, north0 + reach * dy
    with rasterio.open('/vsicurl/' + TILE.format(*tile)) as data:
        window = from_bounds(max(west - .01, tile[1]), south - .01, east + .01, north + .01, data.transform).round_offsets().round_lengths()
        surface, place = data.read(1, window=window).astype(float), data.window_transform(window)
    disc = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.5
    low = ndimage.percentile_filter(surface, 15, footprint=disc)
    rough = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 2)

    def sample(nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(rough, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest') - slope(lat)

    # The fine ground: means of 8 metres of the terrain model, laid on the grid.
    lon, lat, guess = sample(fine_x, fine_y, (west0, south0, east0, north0))
    x, y = Transformer.from_crs(4326, 25832, always_xy=True).transform(lon, lat)
    x0, y0 = math.floor(x.min() / 1000), math.floor(y.min() / 1000)
    x1, y1 = math.floor(x.max() / 1000) + 1, math.floor(y.max() / 1000) + 1
    fine, files = np.full(((y1 - y0) * 125, (x1 - x0) * 125), np.nan), set()
    for e in range(x0, x1):
        for m in range(y0, y1):
            files |= set(OFFICES[state][2](e * 1000 + 500, m * 1000 + 500))
    for file in files:
        with rasterio.open(file) as data:
            tile, box = data.read(1, masked=True).astype(float).filled(np.nan), data.bounds
        i, j = round((box.left - x0 * 1000) / 8), round((y1 * 1000 - box.top) / 8)
        if 0 <= i < fine.shape[1] and 0 <= j < fine.shape[0]:
            fine[j:j + 125, i:i + 125] = np.nanmean(tile.reshape(125, 8, 125, 8), (1, 3))
    hole = np.isnan(fine)
    fine = fine[tuple(ndimage.distance_transform_edt(hole, return_distances=False, return_indices=True))]
    at = [(y1 * 1000 - y) / 8 - .5, (x - x0 * 1000) / 8 - .5]
    heights = ndimage.map_coordinates(ndimage.gaussian_filter(fine, .8), at, order=1, mode='nearest') - slope(lat)
    heights = np.where(ndimage.map_coordinates(hole.astype(float), at, order=1, mode='nearest') > .5, guess, heights)

    items = pq.read_table(Path(os.environ['SOURCES']) / f'{name}-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] == 'river']
    stream = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(stream, lambda p: p * [wide, metre])
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat.buffer(-12).buffer(12).intersection(flat).simplify(4)) if p.geom_type == 'Polygon' and p.area > 20000])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 10, level, np.maximum(heights, level + 1.2 + np.minimum(far, 100) * .02))

    # The country takes the height of the fine ground at its edge, as far as some kilometres away.
    lon, lat, country = sample(n, n, (west, south, east, north))
    a, b = np.clip((lon - west0) / (east0 - west0), 0, 1), np.clip((north0 - lat) / (north0 - south0), 0, 1)
    gap = ndimage.gaussian_filter(heights - guess, 6)
    off = ndimage.map_coordinates(gap, [b * (fine_y - 1), a * (fine_x - 1)], order=1)
    beside = np.hypot(np.maximum(0, np.maximum(west0 - lon, lon - east0)) * wide, np.maximum(0, np.maximum(south0 - lat, lat - north0)) * metre)
    country = country + off * np.exp(-beside / 1500)
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    country = np.where(away < dx * wide, level, np.maximum(country, level + 1))
    (root / f'public/plans/{name}.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (west0 + east0) / 2 * wide, (south0 + north0) / 2 * metre
    hole = shapely.box(west0 * wide, south0 * metre, east0 * wide, north0 * metre)
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.difference(hole)) if p.geom_type == 'Polygon']
    (root / f'public/plans/{name}-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print(name, heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for mark, u, v in marks:
        print(mark, round(float(heights[round((north0 - v) / (north0 - south0) * (fine_y - 1)), round((u - west0) / (east0 - west0) * (fine_x - 1))]), 1))


def kassel():
    surveyed('kassel', (K_WEST, K_SOUTH, K_EAST, K_NORTH), (K_NX, K_NY), (K_CELLS, K_REACH), K_RIVER, 'he', (51, 9),
             [('Hercules', 9.3930, 51.3163), ('Palace', 9.4163, 51.3150), ('Friedrichsplatz', 9.4964, 51.3135), ('Martinskirche', 9.5013, 51.3172), ('Karlswiese', 9.4989, 51.3088)])


M_WEST, M_SOUTH, M_EAST, M_NORTH = 11.540, 48.119, 11.612, 48.164
M_NX, M_NY = 420, 392
M_CELLS, M_REACH, M_RIVER = 48, 90, 505


def munich():
    # The Isar falls by 14 metres within the plan. The water of a view is level, so the whole ground is tilted by that slope.
    surveyed('munich', (M_WEST, M_SOUTH, M_EAST, M_NORTH), (M_NX, M_NY), (M_CELLS, M_REACH), M_RIVER, 'by', (48, 11),
             [('Marienplatz', 11.5755, 48.1371), ('Odeonsplatz', 11.5775, 48.1422), ('Königsplatz', 11.5651, 48.1459), ('Theresienwiese', 11.5497, 48.1315),
              ('Maximilianeum', 11.5943, 48.1363), ('Monopteros', 11.5912, 48.1497), ('Gasteig', 11.5915, 48.1310)], lambda lat: 512.5 - 311 * (lat - M_SOUTH) - M_RIVER)


# Flensburg. The box and the grids are those of `ground` in src/flensburg3d.js.
F_WEST, F_SOUTH, F_EAST, F_NORTH = 9.410, 54.768, 9.464, 54.820
F_NX, F_NY = 248, 414
F_CELLS, F_REACH, F_RIVER = 48, 130, 1


def flensburg():
    import pyarrow.parquet as pq
    metre = 111195
    wide = metre * math.cos(math.radians((F_SOUTH + F_NORTH) / 2))
    n = F_CELLS + 2 * F_REACH + 1
    dx, dy = (F_EAST - F_WEST) / F_CELLS, (F_NORTH - F_SOUTH) / F_CELLS
    west, east, south, north = F_WEST - F_REACH * dx, F_EAST + F_REACH * dx, F_SOUTH - F_REACH * dy, F_NORTH + F_REACH * dy
    with rasterio.open('/vsicurl/' + TILE.format(54, 9)) as data:
        window = from_bounds(west - .01, south - .01, east + .01, north + .01, data.transform).round_offsets().round_lengths()
        surface, place = data.read(1, window=window).astype(float), data.window_transform(window)
    # The disc is wide enough to look under the close blocks of the old town.
    disc = np.hypot(*np.mgrid[-3:4, -3:4]) <= 3.5
    low = ndimage.percentile_filter(surface, 12, footprint=disc)
    ground = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 1.2)

    def sample(nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(ground, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')

    rows = pq.read_table(Path(os.environ['SOURCES']) / 'flensburg-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in rows if r['subtype'] in ('ocean', 'physical', 'lake', 'water')]
    water = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type and s.area > 5e-6]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(water, lambda p: p * [wide, metre]).simplify(4)
    # Lakes inland lie higher than the sea and stay out.
    flat = max(shapely.get_parts(flat), key=lambda p: p.area)

    lon, lat, heights = sample(F_NX, F_NY, (F_WEST, F_SOUTH, F_EAST, F_NORTH))
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 8, F_RIVER, np.clip(heights, F_RIVER + 1.6, F_RIVER + 1.8 + np.maximum(0, far - 25) * .5))

    lon, lat, country = sample(n, n, (west, south, east, north))
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    country = np.where(away < dy * metre * .7, -1, np.maximum(country, F_RIVER + 1))
    (root / 'public/plans/flensburg.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (F_WEST + F_EAST) / 2 * wide, (F_SOUTH + F_NORTH) / 2 * metre
    hole = shapely.box(F_WEST * wide, F_SOUTH * metre, F_EAST * wide, F_NORTH * metre).buffer(-20, join_style='mitre')
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.simplify(12).difference(hole)) if p.geom_type == 'Polygon']
    (root / 'public/plans/flensburg-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Flensburg', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for name, x, y in [('Duburg', 9.4266, 54.7928), ('St Mary', 9.4321, 54.7899), ('St Nicholas', 9.4357, 54.7832), ('St John', 9.4408, 54.7836), ('Museum', 9.4317, 54.7857), ('St Jürgen', 9.4416, 54.7911), ('Water tower', 9.4228, 54.7842), ('Naval school', 9.4596, 54.8153), ('Station', 9.4370, 54.7746), ('St Petri', 9.4215, 54.8008)]:
        print(name, round(float(heights[round((F_NORTH - y) / (F_NORTH - F_SOUTH) * (F_NY - 1)), round((x - F_WEST) / (F_EAST - F_WEST) * (F_NX - 1))]), 1))


def frankfurt():
    surveyed('frankfurt', (8.656, 50.0985, 8.708, 50.1285), (394, 355), (24, 130), 91.0, 'he', (50, 8),
            [('Römerberg', 8.6820, 50.1104), ('Cathedral', 8.6853, 50.1107), ('Zeil', 8.6830, 50.1144), ('Station', 8.6650, 50.1070), ('Deutschordenshaus', 8.6885, 50.1064)])


# Vienna. The box and the grids are those of `ground` in src/vienna3d.js. The canal has its level in the middle of the city.
V_WEST, V_SOUTH, V_EAST, V_NORTH = 16.300, 48.1745, 16.4075, 48.2285
V_NX, V_NY = 398, 300
V_CELLS, V_REACH, V_RIVER = 72, 110, 156.5


def vienna():
    import pyarrow.parquet as pq
    metre = 111195
    wide = metre * math.cos(math.radians((V_SOUTH + V_NORTH) / 2))
    scan = np.load(Path(os.environ['SOURCES']) / 'vienna_dtm.npy')
    # Means of 8 metres. Cuttings of railways and of the river Wien, vaulted or dug deep about 1899, are filled in: the usual height nearby counts.
    rows, columns = scan.shape[0] // 8, scan.shape[1] // 8
    rough = scan[:rows * 8, :columns * 8].reshape(rows, 8, columns, 8).mean((1, 3))
    calm = ndimage.gaussian_filter(ndimage.median_filter(rough, 15), 2)
    lon, lat = np.meshgrid(np.linspace(V_WEST, V_EAST, V_NX), np.linspace(V_NORTH, V_SOUTH, V_NY))
    heights = ndimage.map_coordinates(calm, [(V_NORTH - lat) * metre / 8 - .5, (lon - V_WEST) * wide / 8 - .5], order=1, mode='nearest')

    n = V_CELLS + 2 * V_REACH + 1
    dx, dy = (V_EAST - V_WEST) / V_CELLS, (V_NORTH - V_SOUTH) / V_CELLS
    west, east, south, north = V_WEST - V_REACH * dx, V_EAST + V_REACH * dx, V_SOUTH - V_REACH * dy, V_NORTH + V_REACH * dy
    items = pq.read_table(Path(os.environ['SOURCES']) / 'vienna-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] in ('river', 'lake', 'canal')]
    water = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(water, lambda p: p * [wide, metre])
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat.buffer(-9).buffer(9).intersection(flat).simplify(4)) if p.geom_type == 'Polygon' and p.area > 40000])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 8, V_RIVER, np.maximum(heights, V_RIVER + 2 + np.minimum(far, 60) * .05))

    with rasterio.open('/vsicurl/' + TILE.format(48, 16)) as data:
        window = from_bounds(west - .01, south - .01, east + .01, north + .01, data.transform).round_offsets().round_lengths()
        surface, place = data.read(1, window=window).astype(float), data.window_transform(window)
    disc = np.hypot(*np.mgrid[-5:6, -5:6]) <= 5.5
    low = ndimage.gaussian_filter(ndimage.percentile_filter(surface, 15, footprint=disc), 3)
    lon, lat = np.meshgrid(np.linspace(west, east, n), np.linspace(north, south, n))
    country = ndimage.map_coordinates(low, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    country = np.where(away < dx * wide * 1.2, V_RIVER, np.maximum(country, V_RIVER + 1.6))
    (root / 'public/plans/vienna.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (V_WEST + V_EAST) / 2 * wide, (V_SOUTH + V_NORTH) / 2 * metre
    # The far water reaches a little into the fine ground, so no gap shows between the two.
    hole = shapely.box(V_WEST * wide, V_SOUTH * metre, V_EAST * wide, V_NORTH * metre).buffer(-20, join_style='mitre')
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.difference(hole)) if p.geom_type == 'Polygon' and p.area > 20000]
    (root / 'public/plans/vienna-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Vienna', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for name, u, v in [('St Stephen’s', 16.3732, 48.2085), ('Hofburg', 16.3659, 48.2063), ('Schönbrunn', 16.3123, 48.1850), ('Gloriette', 16.3087, 48.1783), ('Belvedere', 16.3808, 48.1915), ('Prater', 16.3959, 48.2167)]:
        print(name, round(float(heights[round((V_NORTH - v) / (V_NORTH - V_SOUTH) * (V_NY - 1)), round((u - V_WEST) / (V_EAST - V_WEST) * (V_NX - 1))]), 1))


# Prague. The box and the grids are those of `ground` in src/prague3d.js.
G_WEST, G_SOUTH, G_EAST, G_NORTH = 14.383, 50.0605, 14.4545, 50.0985
G_NX, G_NY = 426, 353
G_CELLS, G_REACH, G_RIVER = 72, 110, 185.2


def prague():
    import pyarrow.parquet as pq
    from prague_survey import model, on
    metre = 111195
    wide = metre * math.cos(math.radians((G_SOUTH + G_NORTH) / 2))
    n = G_CELLS + 2 * G_REACH + 1
    dx, dy = (G_EAST - G_WEST) / G_CELLS, (G_NORTH - G_SOUTH) / G_CELLS
    west, east, south, north = G_WEST - G_REACH * dx, G_EAST + G_REACH * dx, G_SOUTH - G_REACH * dy, G_NORTH + G_REACH * dy
    with rasterio.open('/vsicurl/' + TILE.format(50, 14)) as data:
        window = from_bounds(west - .01, south - .01, east + .01, north + .01, data.transform).round_offsets().round_lengths()
        surface, place = data.read(1, window=window).astype(float), data.window_transform(window)
    disc = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.5
    low = ndimage.percentile_filter(surface, 15, footprint=disc)
    rough = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 2)

    def sample(nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(rough, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')

    # The fine ground: means of 8 metres of the terrain model.
    lon, lat, guess = sample(G_NX, G_NY, (G_WEST, G_SOUTH, G_EAST, G_NORTH))
    fine = model(os.environ['SOURCES'], 'dmr5g', 500)
    fine = fine.reshape(fine.shape[0] // 4, 4, -1, 4).mean((1, 3))
    heights = on(ndimage.gaussian_filter(fine, .7), 125, lon, lat)

    items = pq.read_table(Path(os.environ['SOURCES']) / 'prague-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] == 'river']
    river = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(river, lambda p: p * [wide, metre])
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat.simplify(3)) if p.geom_type == 'Polygon' and p.area > 20000])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 9, G_RIVER, np.maximum(heights, G_RIVER + 1.6 + np.minimum(far, 100) * .02))

    # The country takes the height of the fine ground at its edge, as far as some kilometres away.
    lon, lat, country = sample(n, n, (west, south, east, north))
    a, b = np.clip((lon - G_WEST) / (G_EAST - G_WEST), 0, 1), np.clip((G_NORTH - lat) / (G_NORTH - G_SOUTH), 0, 1)
    gap = ndimage.gaussian_filter(heights - guess, 6)
    off = ndimage.map_coordinates(gap, [b * (G_NY - 1), a * (G_NX - 1)], order=1)
    beside = np.hypot(np.maximum(0, np.maximum(G_WEST - lon, lon - G_EAST)) * wide, np.maximum(0, np.maximum(G_SOUTH - lat, lat - G_NORTH)) * metre)
    country = country + off * np.exp(-beside / 1500)
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    country = np.where(away < dx * wide, G_RIVER - 2, np.maximum(country, G_RIVER + 1))
    (root / 'public/plans/prague.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    x0, y0 = (G_WEST + G_EAST) / 2 * wide, (G_SOUTH + G_NORTH) / 2 * metre
    hole = shapely.box(G_WEST * wide, G_SOUTH * metre, G_EAST * wide, G_NORTH * metre)
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.simplify(8).difference(hole)) if p.geom_type == 'Polygon']
    (root / 'public/plans/prague-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Prague', heights.min(), heights.max(), 'country', country.min(), country.max(), len(rings), 'waters')
    for name, u, v in [('Castle', 14.4005, 50.0905), ('Old Town Square', 14.4212, 50.0873), ('Kampa', 14.4080, 50.0850), ('Petřín', 14.3951, 50.0835), ('Vyšehrad', 14.4178, 50.0645)]:
        print(name, round(float(heights[round((G_NORTH - v) / (G_NORTH - G_SOUTH) * (G_NY - 1)), round((u - G_WEST) / (G_EAST - G_WEST) * (G_NX - 1))]), 1))


J_WEST, J_SOUTH, J_EAST, J_NORTH = 11.545, 50.905, 11.630, 50.955
J_NX, J_NY = 426, 397
J_CELLS, J_REACH, J_RIVER = 48, 130, 139.6


def jena():
    import pyarrow.parquet as pq
    from pyproj import Transformer
    metre = 111195
    wide = metre * math.cos(math.radians((J_SOUTH + J_NORTH) / 2))
    n = J_CELLS + 2 * J_REACH + 1
    dx, dy = (J_EAST - J_WEST) / J_CELLS, (J_NORTH - J_SOUTH) / J_CELLS
    west, east, south, north = J_WEST - J_REACH * dx, J_EAST + J_REACH * dx, J_SOUTH - J_REACH * dy, J_NORTH + J_REACH * dy
    disc = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.5

    def country(lon, lat):
        """The satellite's surface without most of its houses and trees."""
        out = np.full(lon.shape, np.nan)
        for row in (50, 51):
            with rasterio.open('/vsicurl/' + TILE.format(row, 11)) as data:
                window = from_bounds(max(west - .01, 11), max(south - .01, row), min(east + .01, 12), min(north + .01, row + 1), data.transform).round_offsets().round_lengths()
                surface, place = data.read(1, window=window).astype(float), data.window_transform(window)
            low = ndimage.percentile_filter(surface, 15, footprint=disc)
            rough = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 2)
            here = np.floor(lat) == row
            out[here] = ndimage.map_coordinates(rough, [(lat[here] - place.f) / place.e - .5, (lon[here] - place.c) / place.a - .5], order=1, mode='nearest')
        return out

    def grid(nx, ny, box):
        return np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))

    with rasterio.open(Path(os.environ['SOURCES']) / 'jena-ground.tif') as data:
        fine, place = data.read(1).astype(float), data.transform
    turn = Transformer.from_crs(4326, 25832, always_xy=True)

    def measured(lon, lat):
        x, y = turn.transform(lon, lat)
        return ndimage.map_coordinates(ndimage.gaussian_filter(fine, .7), [(y - place.f) / place.e - .5, (x - place.c) / place.a - .5], order=1, mode='nearest')

    lon, lat = grid(J_NX, J_NY, (J_WEST, J_SOUTH, J_EAST, J_NORTH))
    heights, guess = measured(lon, lat), country(lon, lat)
    items = pq.read_table(Path(os.environ['SOURCES']) / 'jena-wide_water.parquet').to_pylist()
    shapes = [shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] == 'river']
    saale = shapely.union_all([s for s in shapes if 'Polygon' in s.geom_type]).intersection(shapely.box(west, south, east, north))
    flat = shapely.transform(saale, lambda p: p * [wide, metre])
    flat = shapely.MultiPolygon([p for p in shapely.get_parts(flat.buffer(8).buffer(-8).simplify(3)) if p.geom_type == 'Polygon' and p.area > 20000])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 6, J_RIVER, np.maximum(heights, J_RIVER + .8 + np.minimum(far, 100) * .01))

    # The country takes the height of the fine ground at its edge, as far as some kilometres away.
    lon, lat = grid(n, n, (west, south, east, north))
    a, b = np.clip((lon - J_WEST) / (J_EAST - J_WEST), 0, 1), np.clip((J_NORTH - lat) / (J_NORTH - J_SOUTH), 0, 1)
    off = ndimage.map_coordinates(ndimage.gaussian_filter(heights - guess, 6), [b * (J_NY - 1), a * (J_NX - 1)], order=1)
    beside = np.hypot(np.maximum(0, np.maximum(J_WEST - lon, lon - J_EAST)) * wide, np.maximum(0, np.maximum(J_SOUTH - lat, lat - J_NORTH)) * metre)
    around = country(lon, lat) + off * np.exp(-beside / 1200)
    away = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    around = np.where(away < dx * wide, J_RIVER, np.maximum(around, J_RIVER + 1))
    (root / 'public/plans/jena.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, around)))
    x0, y0 = (J_WEST + J_EAST) / 2 * wide, (J_SOUTH + J_NORTH) / 2 * metre
    hole = shapely.box(J_WEST * wide + 20, J_SOUTH * metre + 20, J_EAST * wide - 20, J_NORTH * metre - 20)
    rings = [[np.round(np.array(r.coords)[:-1] * [1, -1] - [x0, -y0]).astype(int).tolist() for r in (p.exterior, *p.interiors)]
             for p in shapely.get_parts(flat.difference(hole)) if p.geom_type == 'Polygon']
    (root / 'public/plans/jena-river.json').write_text(json.dumps(rings, separators=(',', ':')))
    print('Jena', heights.min(), heights.max(), 'country', around.min(), around.max(), len(rings), 'waters')
    for name, u, v in [('Market', 11.5876, 50.9283), ('Paradise', 11.588, 50.924), ('Landgrafen', 11.5783, 50.9371), ('Fuchsturm', 11.6215, 50.9236), ('Schott', 11.5757, 50.9214)]:
        print(name, round(float(heights[round((J_NORTH - v) / (J_NORTH - J_SOUTH) * (J_NY - 1)), round((u - J_WEST) / (J_EAST - J_WEST) * (J_NX - 1))]), 1))


# Weimar. The box and the grids are those of `ground` in src/weimar3d.js.
W_WEST, W_SOUTH, W_EAST, W_NORTH = 11.300, 50.943, 11.372, 50.999
W_NX, W_NY = 421, 520
W_CELLS, W_REACH = 28, 105
# Heights printed on the topographic map (layer th_dtk), read on four pictures of 1500 x 1850 pixels for a quarter of the box each: south-west
# corner, then pixel and height.
W_SPOTS = {
    (11.300, 50.971): """145 135 268, 875 115 254.9, 1375 200 249.3, 355 328 258, 830 367 243.9, 1058 349 244.5, 705 505 239, 1440 585 235.7, 643 716 232.5, 855 722 227.1,
        1058 714 225, 1445 742 229.3, 1210 830 217, 875 890 219, 655 968 220.3, 217 1108 229.6, 970 1175 220.3, 372 1332 230.2, 1210 1088 215.2, 610 1463 228.5,
        820 1473 225.2, 945 1525 228, 773 1589 230.1, 886 1667 232.6, 1022 1703 235, 517 1788 273.3, 282 1845 281.9""",
    (11.336, 50.971): """473 85 227, 273 184 232.9, 678 160 233.8, 70 296 244, 1262 300 199.5, 1005 537 218, 850 768 246.2, 543 965 243.5, 780 953 252, 1172 962 260.8,
        325 1025 249.7, 435 1052 252.7, 797 1106 265.9, 567 1193 267, 45 1082 245.7, 1040 1245 278, 210 1538 247.7, 410 1585 263, 1135 1650 258.8, 843 1750 254.4,
        1155 1766 253.4, 65 1694 213.2, 377 1794 249.4""",
    (11.300, 50.943): """390 130 272, 695 158 276.6, 945 204 248.4, 1028 188 256.7, 1213 290 251.2, 862 513 275.1, 1110 611 251.5, 22 640 293, 383 650 280.8, 662 712 282.9,
        838 800 285, 1165 971 300, 160 1160 323.4, 593 1362 347.5, 153 1391 338.4, 283 1392 343.5, 1440 1372 311.8, 533 1638 356.3, 1272 1828 310.1""",
    (11.336, 50.943): """882 76 242.3, 350 101 243.4, 490 163 241.2, 915 235 259.2, 1056 192 259.7, 1251 160 262.7, 75 277 217.2, 128 375 214.8, 675 397 239.4, 940 430 259.2,
        560 510 221.1, 660 625 217.8, 850 630 249.2, 335 705 219, 597 786 216.5, 262 1047 246.4, 825 1115 237.5, 1297 722 286.6, 938 1350 240, 1190 1378 244,
        547 1499 294.6, 71 1660 313.5, 298 1678 315.2, 1190 1730 259.6, 1487 1743 230.6""",
}

# The Ilm, estimated between the printed heights beside it: longitude, latitude, metres.
W_ILM = [(11.3515, 50.9615, 215.5), (11.3425, 50.9665, 212), (11.3372, 50.9737, 210.8), (11.3333, 50.9775, 208), (11.3337, 50.9803, 206.5), (11.3341, 50.9822, 205), (11.3345, 50.9850, 204),
         (11.3435, 50.9877, 202), (11.3500, 50.9863, 201), (11.3542, 50.9920, 199.5), (11.3625, 50.9925, 197.5), (11.3670, 50.9965, 196), (11.3580, 50.9985, 195)]


def map_heights(guess, chart, spots):
    """The ground on a grid of some 24 metres from a topographic map: from its printed heights (row, column and height on the grid) and its
    height lines every five metres. Each piece of a line takes the multiple of five that is nearest to the ground so far, in several rounds."""
    from scipy import sparse
    from scipy.sparse.linalg import spsolve
    ny, nx = guess.shape
    lines = (np.abs(chart - np.array([204, 102, 102])).sum(2) < 24) & ~ndimage.binary_dilation((chart > 250).all(2), iterations=2)
    piece, _ = ndimage.label(ndimage.binary_dilation(lines), np.ones((3, 3)))
    piece[~lines] = 0
    size = np.bincount(piece.ravel())
    size[0] = 0
    y, x = np.nonzero(size[piece] > 14)
    names, of = np.unique(piece[y, x], return_inverse=True)

    def at(r, c):
        """What takes the heights of a place from the grid."""
        r, c = np.clip(r, 0, ny - 1.001), np.clip(c, 0, nx - 1.001)
        i, j, k = r.astype(int), c.astype(int), np.arange(len(r))
        a, b = r - i, c - j
        return sparse.csr_matrix((np.r_[(1 - a) * (1 - b), (1 - a) * b, a * (1 - b), a * b], (np.r_[k, k, k, k], np.r_[i * nx + j, i * nx + j + 1, i * nx + nx + j, i * nx + nx + j + 1])), shape=(len(r), nx * ny))
    along, spots = at(y / chart.shape[0] * (ny - 1), x / chart.shape[1] * (nx - 1)), np.array(spots)
    points, level = at(spots[:, 0], spots[:, 1]), spots[:, 2]
    bend = lambda n: sparse.diags([1., -2., 1.], [0, 1, 2], shape=(n - 2, n))
    bx, by = sparse.kron(sparse.eye(ny), bend(nx)), sparse.kron(bend(ny), sparse.eye(nx))
    stiff, first = .25 * (bx.T @ bx + by.T @ by), guess.ravel()
    ground = first.copy()
    for turn in range(6):
        now = along @ ground
        goal = (np.round(ndimage.median(now, of, np.arange(len(names))) / 5) * 5)[of]
        a = .3 / (1 + ((now - goal) / max(1.2, 5 - turn)) ** 2) if turn else np.zeros(len(goal))
        b = 4 / (1 + ((level - points @ ground) / (3 if turn > 1 else 30)) ** 2)
        c = (.05 if turn < 3 else .005) / (1 + ((first - ground) / 3) ** 2)
        ground = spsolve((along.T @ sparse.diags(a) @ along + points.T @ sparse.diags(b) @ points + sparse.diags(c) + stiff).tocsc(), along.T @ (a * goal) + points.T @ (b * level) + c * first)
    print('printed heights missed by', np.round(np.percentile(np.abs(points @ ground - level), [50, 95]), 1), 'm')
    return ground.reshape(ny, nx)


def light_and_shade(ground, shade, dx, dy):
    """Adds to a smooth ground what a picture of its relief shows, lit from the north-west 42 degrees high."""
    from scipy import sparse
    from scipy.sparse.linalg import spsolve
    ny, nx = ground.shape
    slope = lambda n: sparse.diags([-.5, .5], [-1, 1], shape=(n, n)).tocsr()
    gx, gy = sparse.kron(sparse.eye(ny), slope(nx) / dx).tocsr(), sparse.kron(slope(ny) / dy, sparse.eye(nx)).tocsr()
    smooth = sparse.diags([1., -2., 1.], [0, 1, 2], shape=(nx - 2, nx)), sparse.diags([1., -2., 1.], [0, 1, 2], shape=(ny - 2, ny))
    bx, by = sparse.kron(sparse.eye(ny), smooth[0]), sparse.kron(smooth[1], sparse.eye(nx))
    stiff = .15 * (bx.T @ bx + by.T @ by)
    inside = np.zeros((ny, nx))
    inside[1:-1, 1:-1] = 1
    lx, ly, lz, dark, first = -97., -106., 137.9, 56.5, ground.ravel()
    ground = first.copy()
    for _ in range(3):
        p, q = gx @ ground, gy @ ground
        r, n = np.sqrt(1 + p * p + q * q), lz - lx * p - ly * q
        miss = inside.ravel() * (shade.ravel() - dark - n / r)
        # Over some hundred metres a small error of the light adds up to a false slope; there the map leads.
        miss = miss - ndimage.gaussian_filter(miss.reshape(ny, nx), 12).ravel()
        trust = sparse.diags(inside.ravel() / np.maximum(1, np.abs(miss) / 6) / 9)
        turn = sparse.diags(-lx / r - n * p / r ** 3) @ gx + sparse.diags(-ly / r - n * q / r ** 3) @ gy
        ground = ground + spsolve((turn.T @ trust @ turn + .3 * sparse.eye(nx * ny) + stiff).tocsc(), turn.T @ trust @ miss + .3 * (first - ground) - stiff @ ground)
    print('light and shade missed by', round(np.abs(miss).mean(), 1), 'of 255; changed by', round(np.abs(ground - first).mean(), 1), 'm')
    return ground.reshape(ny, nx)


def weimar():
    import io
    import pyarrow.parquet as pq
    from PIL import Image
    metre = 111195
    wide = metre * math.cos(math.radians((W_SOUTH + W_NORTH) / 2))
    n = W_CELLS + 2 * W_REACH + 1
    dx, dy = (W_EAST - W_WEST) / W_CELLS, (W_NORTH - W_SOUTH) / W_CELLS
    west, east, south, north = W_WEST - W_REACH * dx, W_EAST + W_REACH * dx, W_SOUTH - W_REACH * dy, W_NORTH + W_REACH * dy
    # The box crosses the 51st parallel, so two tiles.
    rows = []
    for lat in (51, 50):
        with rasterio.open('/vsicurl/' + TILE.format(lat, 11)) as data:
            window = from_bounds(west - .01, max(south - .01, lat), east + .01, min(north + .01, lat + 1), data.transform).round_offsets().round_lengths()
            rows.append((data.read(1, window=window).astype(float), data.window_transform(window)))
    surface, place = np.vstack([r[0] for r in rows]), rows[0][1]
    disc = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.5
    low = ndimage.percentile_filter(surface, 15, footprint=disc)
    rough = ndimage.gaussian_filter((low + np.minimum(ndimage.grey_dilation(low, footprint=disc), surface)) / 2, 2)

    def sample(nx, ny, box):
        lon, lat = np.meshgrid(np.linspace(box[0], box[2], nx), np.linspace(box[3], box[1], ny))
        return lon, lat, ndimage.map_coordinates(rough, [(lat - place.f) / place.e - .5, (lon - place.c) / place.a - .5], order=1, mode='nearest')

    lon, lat, guess = sample(W_NX, W_NY, (W_WEST, W_SOUTH, W_EAST, W_NORTH))
    a, b = (W_EAST - W_WEST) / (W_NX - 1), (W_NORTH - W_SOUTH) / (W_NY - 1)

    def picture(layer, box, across, down):
        ask = dict(SERVICE='WMS', VERSION='1.1.1', REQUEST='GetMap', LAYERS=layer, STYLES='', SRS='EPSG:4326', WIDTH=across, HEIGHT=down, FORMAT='image/png', BBOX=','.join(str(round(v, 6)) for v in box))
        with urllib.request.urlopen('https://www.geoproxy.geoportal-th.de/geoproxy/services?' + urllib.parse.urlencode(ask), timeout=120) as answer:
            return Image.open(io.BytesIO(answer.read()))
    shade = np.asarray(picture('DGM2', (W_WEST - a / 2, W_SOUTH - b / 2, W_EAST + a / 2, W_NORTH + b / 2), W_NX * 3, W_NY * 3).convert('L')).astype(float).reshape(W_NY, 3, W_NX, 3).mean((1, 3))
    parts, spots = {}, []
    for (x0, y0), text in W_SPOTS.items():
        parts[x0, y0] = np.asarray(picture('th_dtk', (x0, y0, x0 + .036, y0 + .028), 1500, 1850).convert('RGB')).astype(int)
        for spot in text.replace('\n', ' ').split(','):
            u, v, h = map(float, spot.split())
            spots.append(((W_NORTH - (y0 + .028 - v / 1850 * .028)) / b / 2, (x0 + u / 1500 * .036 - W_WEST) / a / 2, h))
    spots += [((W_NORTH - v) / b / 2, (u - W_WEST) / a / 2, h) for u, v, h in W_ILM]
    chart = np.vstack([np.hstack([parts[x, y] for x in (11.300, 11.336)]) for y in (50.971, 50.943)])
    # The grid of the map has every second point of the fine one.
    coarse = map_heights(guess[::2, ::2], chart, spots)
    r, c = np.mgrid[:W_NY, :W_NX] / 2
    heights = light_and_shade(ndimage.map_coordinates(coarse, [r, c], order=1, mode='nearest'), shade, a * wide, b * metre)
    # The Ilm and its ponds lie a little below their banks.
    items = pq.read_table(Path(os.environ['SOURCES']) / 'weimar_water.parquet').to_pylist()
    ilm = shapely.union_all([shapely.make_valid(shapely.from_wkb(r['geometry'])) for r in items if r['subtype'] == 'river' or (r['names'] or {}).get('primary') == 'Ilm'])
    flat = shapely.transform(ilm, lambda p: p * [wide, metre])
    far = shapely.distance(flat, shapely.points(lon * wide, lat * metre))
    heights = np.where(far < 7, ndimage.minimum_filter(heights, 3) - .9, heights)

    # The country takes the height of the fine ground at its edge, as far as some kilometres away.
    lon, lat, country = sample(n, n, (west, south, east, north))
    u, v = np.clip((lon - W_WEST) / (W_EAST - W_WEST), 0, 1), np.clip((W_NORTH - lat) / (W_NORTH - W_SOUTH), 0, 1)
    off = ndimage.map_coordinates(ndimage.gaussian_filter(heights - guess, 6), [v * (W_NY - 1), u * (W_NX - 1)], order=1)
    beside = np.hypot(np.maximum(0, np.maximum(W_WEST - lon, lon - W_EAST)) * wide, np.maximum(0, np.maximum(W_SOUTH - lat, lat - W_NORTH)) * metre)
    country = country + off * np.exp(-beside / 1500)
    (root / 'public/plans/weimar.dem').write_bytes(b''.join(np.round(h * 10).astype('<i2').tobytes() for h in (heights, country)))
    print('Weimar', heights.min(), heights.max(), 'country', country.min(), country.max())
    for name, u, v in [('Market', 11.3299, 50.9796), ('Palace', 11.3324, 50.9806), ('Goethe', 11.32866, 50.97751), ('Station', 11.3263, 50.9912), ('Belvedere', 11.3497, 50.9474), ('Tiefurt', 11.3645, 50.9945), ('Ilm at the Star Bridge', 11.3343, 50.9803)]:
        print(name, round(float(heights[round((W_NORTH - v) / b), round((u - W_WEST) / a)]), 1))


for city in sys.argv[1:]:
    {'rome': rome, 'athens': athens, 'paris': paris, 'dresden': dresden, 'lisbon': lisbon, 'berlin': berlin, 'kassel': kassel, 'munich': munich, 'flensburg': flensburg, 'frankfurt': frankfurt, 'vienna': vienna, 'prague': prague, 'weimar': weimar, 'jena': jena}[city]()
