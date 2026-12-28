"""Build the hill of Liebenstein Castle above Bad Liebenstein in Thuringia: python3 scripts/liebenstein_land.py

Run scripts/castle_land.py badliebenstein first: this adds the close ground to public/castles/badliebenstein.dem, in the form that
scripts/castle_survey.py describes. The state's height files could not be downloaded in December 2026, but its map service shows
the same hill in two ways: height lines every five metres on the topographic map, and the relief of the terrain model as light and
shade every two metres. The height lines are traced by their colour, the heights in LEVELS were read off the map, and the ground is
the surface that fits both. Right at the castle, where walls and rocks disturb the relief, the heights in SPOTS were read in
photographs, between the height lines of 455 and 460 m. Woods and houses come from the same maps, ways were traced by hand.

Source: GDI-Th, CC BY 4.0, https://www.geoportal-th.de. Needs numpy, scipy, pillow, pyproj and shapely.
"""
import io
import math
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy import ndimage, sparse
from scipy.interpolate import RBFInterpolator
from scipy.sparse.linalg import spsolve
from shapely.geometry import LineString, Point, Polygon

root = Path(__file__).resolve().parents[1]
FILE = root / 'public/castles/badliebenstein.dem'
LON, LAT = 10.36186, 50.81778
HEAD, CLOSE, STEP, PAVED = 97 * 97 + 65 * 65, 201, 2.5, 1000
HALF, N = 280, 280  # The maps reach 280 m to each side; the ground is solved on squares of two metres.
to_grid = Transformer.from_crs(4326, 25832, always_xy=True)
EAST, NORTH = to_grid.transform(LON, LAT)
HERE = f'+proj=aeqd +lat_0={LAT} +lon_0={LON} +units=m +datum=WGS84'
local, back = (Transformer.from_crs(*pair, always_xy=True) for pair in ((25832, HERE), (HERE, 25832)))
# Places on the height lines of the map, in its pixels of a quarter of a metre, by their height above the sea.
LEVELS = {
    360: '39 1908, 212 2116',
    365: '243 1942, 431 2146',
    370: '286 1805, 582 2148',
    375: '642 2042, 446 1841, 224 1677',
    380: '406 1722, 818 2110',
    385: '666 1840, 874 2035',
    390: '852 1913, 1015 2122',
    395: '814 1823, 993 2046, 1034 1972, 1087 2084, 1076 2189',
    400: '205 91, 574 166, 804 60, 96 1348, 243 1415, 485 1513, 956 1842, 1144 2173',
    405: '293 227, 416 257, 551 265, 691 249, 815 229, 922 163, 931 40, 17 1176, 181 1349, 454 1441, 605 1533, 700 1620',
    410: '151 259, 347 324, 679 331, 1037 153, 69 1139, 529 1424',
    415: '77 363, 214 383, 339 410, 396 415, 505 422, 705 399, 984 437, 1132 268, 1102 55, 20 768, 136 1013, 210 1224, 332 1255, 517 1337, 742 1525',
    420: '298 515, 446 509, 591 496, 958 527, 1211 241, 270 1109, 373 1177, 633 1338',
    425: '537 612, 851 587, 987 624, 1033 634, 1097 647, 1311 647, 1225 20, 1253 166, 1373 450, 307 753, 350 930, 397 1050, 610 1210, 789 1393',
    430: '495 868, 1149 730, 1531 716, 1520 676, 1582 552, 1340 218, 505 1023, 610 1130, 894 1426, 1631 2193',
    435: '705 863, 894 803, 1031 795, 1258 776, 1434 782, 1555 819, 1718 847, 1784 775, 1766 701, 1685 532, 1453 225, 619 990, 632 1031, 668 1084, 710 1130, 739 1159, 791 1216, 876 1323, 992 1463, 1115 1541, 1201 1587, 1513 2004, 1557 2080, 1651 2121, 1836 2132, 2003 2014, 2200 1855',
    440: '936 885, 1230 838, 1337 833, 1658 1008, 1935 1170, 2046 1174, 778 1064, 883 1231, 1248 1555, 1565 1976, 1807 2057, 1977 1759, 2025 1607, 1673 327, 2043 805, 2172 81',
    445: '1090 943, 1279 908, 1426 973, 1516 1099, 1602 1213, 1706 1308, 1771 1362, 1823 1412, 1884 1532, 1885 1670, 1853 1840, 1815 1934, 1645 1960, 1600 1859, 1587 1818, 1484 1665, 1247 1505, 1002 1353, 913 1084, 1899 302, 1777 91, 2086 534, 1989 55, 2078 215, 2134 308',
    450: '1149 991, 1408 1238, 1709 1465, 1253 1455, 1711 1852',
    455: '1121 1071, 1278 1085, 1271 1316, 1148 1327, 1036 1178, 1692 1563, 1636 1653',
    460: '1195 1132, 1118 1199, 1199 1191, 1630 1611',
}
# Metres to the east and south in the grid of the map, and height above 450 m, beside the walls of the castle.
SPOTS = '''3 -7 6.5, 0 -12 4.7, -8 -6 5.2, -13 -3 5, -10 8 7.2, -9 14 7.6, -3 20 9, 2 22 10, 6 20 9.8, 8 15 8.6, 11 12 8.4, 14 17 9.3, 18 12 8.4,
14 24 9.2, 18 6 8.2, 18 -2 8.2, 19 -9 8, 24 -4 8.4, 31 -10 8.2, 27 6 8.3, 22 15 8.5, 14 -15 5.8, 20 -18 5.6, 24 -25 4.4, 10 -18 4.8, 4 30 8.6,
8 37 7.4, 12 30 8.2, 0 30 8.4, -4 28 8.4, -10 24 7.4, -16 20 6.3, 18 28 7.4, 27 22 5.8, 40 -6 5, 37 4 5, 31 15 5.2, 40 -14 4.8'''
# The clearing around the castle, and the ways: [half width, points], in the same metres.
CLEARING = [(-28, -36), (-4, -43), (12, -30), (24, -24), (30, -10), (24, -4), (22, 14), (30, 20), (60, 58), (42, 66), (16, 50), (-14, 50), (-26, 28), (-30, 0)]
WAYS = [
    (.7, '-77 -16, -60 0, -52 27, -42 60, -22 91, 7 115, 42 137, 75 160, 90 200'), (.7, '-77 -16, -100 -37, -127 -51, -165 -59, -192 -37'),
    (.7, '-77 -16, -52 -31, -40 -34, -28 -30, -26 -10, -32 12, -25 34, -2 45, 12 40, 25 52, 41 62'), (.8, '12 40, 14 30, 15 24'),
    (1.3, '41 47, 42 65, 47 76, 65 85, 77 82, 100 71, 132 60, 200 46, 262 14'), (1, '96 -105, 80 -75, 59 -41, 55 -25, 55 0'),
    (.7, '-100 -132, -80 -106, -60 -90, -25 -70, 15 -52, 47 -30, 52 -20'), (2.4, '-90 -262, -30 -200, 12 -168, 97 -114, 150 -85, 200 -40, 262 14'),
    (1.3, '-100 -132, -20 -118, 37 -114, 57 -118, 77 -130, 95 -145, 97 -155, 90 -175, 75 -200, 55 -262'),
    (1.3, '-100 -132, -117 -120, -154 -115, -190 -67, -199 -47, -195 -37'), (.7, '-262 -20, -200 -5, -158 20, -137 46, -40 130, 0 160'), (.7, '132 60, 155 90, 175 110, 190 140, 195 200')]


def picture(layer, pixels):
    ask = dict(SERVICE='WMS', VERSION='1.1.1', REQUEST='GetMap', LAYERS=layer, STYLES='', SRS='EPSG:25832', WIDTH=pixels, HEIGHT=pixels, FORMAT='image/png',
               BBOX=','.join(str(v) for v in (EAST - HALF, NORTH - HALF, EAST + HALF, NORTH + HALF)))
    with urllib.request.urlopen('https://www.geoproxy.geoportal-th.de/geoproxy/services?' + urllib.parse.urlencode(ask), timeout=120) as answer:
        return np.asarray(Image.open(io.BytesIO(answer.read())).convert('RGB')).astype(int)


def coloured(image, colour, off):
    return np.abs(image - np.array(colour)).sum(2) < off


def places(text):
    return [tuple(float(v) for v in p.split()) for p in text.replace('\n', ' ').split(',')]


def solve(chart):
    """The ground above the sea on N x N squares."""
    lines, _ = ndimage.label(ndimage.binary_closing(coloured(chart, (205, 102, 102), 70), iterations=2), np.ones((3, 3)))
    level = np.zeros(lines.max() + 1)
    for height, points in LEVELS.items():
        for x, y in places(points):
            level[lines[int(y), int(x)]] = height
    level[0] = 0
    known = level[lines]
    y, x = np.nonzero(known)
    at = y // 8 * N + x // 8
    count = np.bincount(at, minlength=N * N)
    mean, held = np.bincount(at, known[y, x], N * N) / np.maximum(count, 1), (count > 0) * 1.
    one = sparse.eye(N)
    slope = sparse.diags([-.5, .5], [-1, 1], shape=(N, N)).tolil()
    slope[0, 0:2] = slope[-1, -2:] = [-1, 1]
    bend = sparse.diags([1., -2., 1.], [-1, 0, 1], shape=(N, N)).tolil()
    bend[0] = bend[-1] = 0
    dx, dy = sparse.kron(one, slope.tocsr() / 2).tocsr(), sparse.kron(slope.tocsr() / 2, one).tocsr()
    bx, by, twist = sparse.kron(one, bend.tocsr()), sparse.kron(bend.tocsr(), one), dx @ dy
    stiff = bx.T @ bx + by.T @ by + .5 * twist.T @ twist
    ground = spsolve((sparse.diags(held) + .02 * stiff).tocsc(), held * mean)
    shade = picture('DGM2', N * 2)[..., 0].reshape(N, 2, N, 2).mean((1, 3)).ravel()
    # The light of the relief, fitted once to the ground from the height lines alone: from the north-west, 42 degrees high.
    lx, ly, lz, dark = -104., -108.4, 136.9, 55.8
    for _ in range(8):
        p, q = dx @ ground, dy @ ground
        r, n = np.sqrt(1 + p * p + q * q), lz - lx * p - ly * q
        miss = shade - dark - n / r
        trust = sparse.diags(1 / np.maximum(1, np.abs(miss) / 8) / 36)
        turn = sparse.diags(-lx / r - n * p / r**3) @ dx + sparse.diags(-ly / r - n * q / r**3) @ dy
        step = spsolve((turn.T @ trust @ turn + sparse.diags(held * .6 + 1e-6) + .12 * stiff).tocsc(), turn.T @ trust @ miss + held * .6 * (mean - ground) - .12 * (stiff @ ground))
        ground += np.clip(step, -3, 3)
    print('height lines missed by', round(np.abs(ground - mean)[held > 0].mean(), 2), 'm, light and shade by', round(np.abs(miss).mean(), 1), 'of 255')
    return ground.reshape(N, N)


def beside(ground):
    """The heights read in photographs take over around the castle."""
    smooth = ndimage.gaussian_filter(ground, 1.6)
    spots = places(SPOTS)
    around = [(34 * math.sin(a), 34 * math.cos(a)) for a in np.arange(0, 6.28, .35)]
    centre = (7, 5)
    ring = [(centre[0] + x, centre[1] + z) for x, z in around]
    ring = [(x, z) for x, z in ring if all(math.hypot(x - a, z - b) > 9 for a, b, _ in spots)]
    at = lambda x, z: smooth[int(round(z / 2 + N / 2 - .5)), int(round(x / 2 + N / 2 - .5))]
    fit = RBFInterpolator([s[:2] for s in spots] + ring, [450 + s[2] for s in spots] + [at(x, z) for x, z in ring], kernel='thin_plate_spline', smoothing=1)
    z, x = np.mgrid[:N, :N] * 2. - HALF + 1
    far = np.hypot(x - centre[0], z - centre[1])
    near = far < 48
    own = smooth.copy()
    own[near] = fit(np.column_stack([x[near], z[near]]))
    share = np.clip((far - 27) / 15, 0, 1)
    return own * (1 - share) + smooth * share


def main():
    chart = picture('th_dtk', 2240)
    ground = beside(solve(chart))
    side = (np.arange(CLOSE) - (CLOSE - 1) / 2) * STEP
    east, south = np.meshgrid(side, side)
    gx, gy = back.transform(east, -south)
    close = ndimage.map_coordinates(ground, [(NORTH - gy + HALF) / 2 - .5, (gx - EAST + HALF) / 2 - .5], order=1, mode='nearest')
    here = lambda x, z: (lambda p: (p[0], -p[1]))(local.transform(EAST + x, NORTH - z))
    out = [*np.diff(np.round(close.ravel() * 10).astype(int), prepend=0), 0]
    # Houses of the cadastre, but not the castle itself.
    marks, many = ndimage.label(~coloured(picture('alkis_geb', 2240), (255, 255, 255), 12))
    areas = []
    for i, part in enumerate(ndimage.find_objects(marks)):
        z, x = np.nonzero(ndimage.binary_fill_holes(marks[part] == i + 1))
        if len(x) < 150:
            continue
        spots = np.column_stack([x + part[1].start, z + part[0].start]) / 4 - HALF
        house = Polygon([here(*p) for p in LineString(spots).minimum_rotated_rectangle.exterior.coords[:-1]])
        if house.distance(Point(7, 2)) > 20 and max(map(abs, house.bounds)) < 245:
            areas.append((13 if house.area < 60 else 18, list(house.exterior.coords)[:-1]))
    out += [len(areas), *(v for kind, ring in areas for v in [kind, 1, len(ring), *(round(c * 10) for p in ring for c in p)]), 0]
    # Woods: green on the map; one tree every six to seven metres, thinner far away. How they stand there is made up.
    green = ndimage.binary_erosion(ndimage.binary_closing(coloured(chart, (191, 242, 128), 40) | coloured(chart, (255, 153, 179), 40), iterations=14), iterations=8)
    ways = [(LineString(places(points)), half) for half, points in WAYS]
    roll, open_, trees = np.random.default_rng(3), Polygon(CLEARING), []
    for z in np.arange(-240, 240, 6.6):
        for x in np.arange(-240, 240, 6.6):
            a, b = x + roll.uniform(-2.6, 2.6), z + roll.uniform(-2.6, 2.6)
            far, spot = math.hypot(a, b), Point(a, b)
            if roll.random() < (far - 90) / 330 or not green[int((b + HALF) * 4), int((a + HALF) * 4)] or open_.contains(spot):
                continue
            if any(line.distance(spot) < half + 1.4 for line, half in ways):
                continue
            trees.append((*here(a, b), roll.uniform(12, 20) if open_.distance(spot) > 8 else roll.uniform(8, 14)))
    out += [len(trees), *(round(v * 10) for t in trees for v in t)]
    way = np.zeros((PAVED, PAVED), bool)
    z, x = np.mgrid[:PAVED, :PAVED] * .5 - 250 + .25
    for line, half in ways:
        points = [here(*p) for p in line.coords]
        for (ax, az), (bx, bz) in zip(points, points[1:]):
            along = np.clip(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax)**2 + (bz - az)**2), 0, 1)
            way |= np.hypot(ax + (bx - ax) * along - x, az + (bz - az) * along - z) < half
    for row in way:
        turns = [0, *np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int)]))).tolist()]
        turns = turns if turns[-1] == PAVED else [*turns, PAVED]
        out += [len(turns) - 1, *np.diff(turns).tolist()]
    np.concatenate([np.fromfile(FILE, '<i2')[:HEAD], np.array(out, '<i2')]).astype('<i2').tofile(FILE)
    print(len(areas), 'houses', len(trees), 'trees', FILE.stat().st_size // 1024, 'KB', 'ground in the middle', close[CLOSE // 2, CLOSE // 2])


if __name__ == '__main__':
    main()
