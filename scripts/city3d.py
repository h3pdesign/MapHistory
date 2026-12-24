"""Build the ground of the 3D view of ancient Rome: python3 scripts/city3d.py

Writes public/plans/rome.dem: heights in decimetres as little-endian 16-bit numbers, row by row from the north-west,
on the grid of `ground` in src/rome3d.js. Needs numpy, scipy, rasterio and Shapely.

Copernicus GLO-30 (read from https://copernicus-dem-30m.s3.amazonaws.com) measures the surface of today with its houses.
The lowest heights nearby, spread out again, give the ground between the houses. It still lies too high where modern Rome is
dense, and today's streets run metres above the ancient ones. KNOWN pulls the ground to the height given for each place. Only
the Forum Boarium has a published ancient height; the others are estimates, so the view calls its ground a reconstruction.
"""
import json
import math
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


def main():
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


main()
