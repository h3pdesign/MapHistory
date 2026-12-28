"""Data of the 3D model of Giza: python3 scripts/giza_site.py EXTRACTS

Writes src/castles/towns/giza.js: the ground without pyramids and houses every 40 m, the outlines of the tombs, the houses of today in
the valley, and the roads of today. EXTRACTS holds giza_building.parquet and giza_segment.parquet, Overture Maps release 2026-12-16.0
(from OpenStreetMap, ODbL), 1.7 km around the place. Heights from Copernicus GLO-30, as in castle_land.py. Needs pyarrow and Shapely too.
"""
import math
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from scipy import ndimage

import castle_land

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
LON, LAT, ZERO = 31.1335, 29.976, 60
KX, KZ = 111320 * math.cos(math.radians(LAT)) * 1.0008, 110850
N, STEP = 61, 40


def local(shape):
    return shapely.transform(shapely.from_wkb(shape), lambda a: np.c_[(a[:, 0] - LON) * KX, -(a[:, 1] - LAT) * KZ])


def code(values, low=0):
    """Whole numbers as two signs of base 36 each."""
    signs = '0123456789abcdefghijklmnopqrstuvwxyz'
    out = []
    for v in values:
        v = min(1295, max(0, int(round(v)) - low))
        out.append(signs[v // 36] + signs[v % 36])
    return ''.join(out)


def rows(name):
    return pq.read_table(source / f'giza_{name}.parquet').to_pylist()


# Squares of the pyramids and courts: the satellite measured their stones. Middle, half the side, level above ZERO.
FLAT = [(68.5, -351.5, 150, 0), (-266, 1.9, 135, 10), (-505.9, 387.7, 62, 12.5), (-543, 485, 60, 11)]


def ground():
    fine = castle_land.grid(LON, LAT, N * 2 - 1, STEP / 2) - ZERO
    half = (N - 1) / 2 * STEP
    x, z = np.meshgrid(np.linspace(-half, half, N * 2 - 1), np.linspace(-half, half, N * 2 - 1))
    # Houses of the valley and tombs stand out of their surroundings: the lower envelope of a square of 100 m is close to the ground.
    low = ndimage.gaussian_filter(ndimage.percentile_filter(fine, 25, size=5), 1.2)
    for a, b, r, level in FLAT:
        d = np.maximum(abs(x - a), abs(z - b))
        k = np.clip((r + 35 - d) / 45, 0, 1)
        low = low * (1 - k) + level * k
    return low[::2, ::2]


def corners(shape, most=8):
    for by in (.5, 1, 2, 3):
        ring = shape.simplify(by).exterior.coords[:-1]
        if len(ring) <= most:
            return ring
    return shape.minimum_rotated_rectangle.exterior.coords[:-1]


def tomb(x, z):
    west, east = -640 < x < -60 and -582 < z < -225, 190 < x < 480 and -470 < z < -60
    south, central = -60 < x < 260 and -230 < z < -128, 10 < x < 405 and 60 < z < 330
    builders = 410 < x < 605 and 296 < z < 520
    return west or east or south or central or builders


def main():
    tombs, houses = [], []
    for r in rows('building'):
        for part in shapely.get_parts(local(r['geometry'])):
            x, z = part.centroid.x, part.centroid.y
            name = (r.get('names') or {}).get('primary')
            if part.area < 6 or abs(x) > 1290 or abs(z) > 1290:
                continue
            if tomb(x, z):
                # The queens' pyramids and the tomb of Khentkawes are drawn by hand, larger outlines are courts.
                if not (r.get('height') and r['height'] > 15) and part.area < 5200:
                    tombs.append((x, z, corners(part)))
            elif not name or x > 560:
                valley = x > 515 and not (560 < x < 640 and 120 < z < 260)
                if valley and part.area > 25 and math.hypot(x - 300, z) < 1150:
                    q = np.array(part.minimum_rotated_rectangle.exterior.coords[:4])
                    a, b = q[1] - q[0], q[2] - q[1]
                    if np.hypot(*a) < np.hypot(*b):
                        a, b = b, a
                    houses.append([x + 1300, z + 1300, np.hypot(*a) * math.sqrt(part.area / max(1, np.hypot(*a) * np.hypot(*b))) * 4,
                                   np.hypot(*b) * 4, math.degrees(math.atan2(a[0], -a[1])) % 180, min(9, r.get('num_floors') or 0)])
    roads = []
    for r in rows('segment'):
        if r['class'] not in ('service', 'tertiary', 'secondary', 'primary', 'unclassified', 'unknown', 'pedestrian', 'track'):
            continue
        line = shapely.intersection(local(r['geometry']), shapely.box(-1000, -800, 640, 800))
        for part in shapely.get_parts(line):
            if part.geom_type == 'LineString' and part.length > 25:
                roads.append(part.simplify(1.2).coords[:])
    text = ['// Written by scripts/giza_site.py. Numbers are whole metres or parts of them, two signs of base 36 each.',
            f"export const GROUND='{code(ground().ravel() * 8, -480)}'",
            "/** Tombs: outlines, each corner x and z in steps of 1.25 m from -650. */",
            "export const TOMBS='" + ' '.join(code([v for p in ring for v in ((p[0] + 650) * 2 / 2.5, (p[1] + 650) * 2 / 2.5)]) for _, _, ring in tombs) + "'",
            "/** Houses of today: middle, length and width in quarter metres, bearing, floors. */",
            "export const HOUSES='" + ''.join(code([h[0] / 2.5, h[1] / 2.5, h[2], h[3], h[4], h[5]]) for h in houses) + "'",
            "/** Roads of today: x and z from -1000 in steps of 1.5 m. */",
            "export const ROADS='" + ' '.join(code([v for p in line for v in ((p[0] + 1000) / 1.5, (p[1] + 1000) / 1.5)]) for line in roads) + "'"]
    out = root / 'src/castles/towns/giza.js'
    out.write_text('\n'.join(text) + '\n')
    print(len(tombs), 'tombs', len(houses), 'houses', len(roads), 'roads', out.stat().st_size, 'bytes')


main()
