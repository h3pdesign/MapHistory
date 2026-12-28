"""Work out the bare ground of Jena from pictures of the maps of Thuringia: SOURCES=folder python3 scripts/relief_ground.py

Writes SOURCES/jena-ground.tif, heights in metres every 8 metres (EPSG:25832), which scripts/city3d.py jena reads. The survey's height files
could not be downloaded in December 2026. Its map service (https://www.geoproxy.geoportal-th.de, GDI-Th, CC BY 4.0) shows the bare ground as
light and shade (layer DGM2), and its topographic map (th_dtk) prints height lines and heights. The ground is the surface that fits all of
them. Copernicus GLO-30 leads the first rounds. Needs numpy, scipy, rasterio, pyproj and Pillow, and some minutes.
"""
import io
import os
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image
from pyproj import Transformer
from rasterio.transform import from_origin
from rasterio.windows import from_bounds
from scipy import ndimage, sparse
from scipy.sparse.linalg import cg

BOX, STEP = (11.528, 50.898, 11.640, 50.962), 8
SERVICE = 'https://www.geoproxy.geoportal-th.de/geoproxy/services?'
TILE = '/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N{0}_00_E011_00_DEM/Copernicus_DSM_COG_10_N{0}_00_E011_00_DEM.tif'
# The light of the relief picture (east, north, up) and the grey of ground without light.
EAST, NORTH, UP, DARK = -104., -108.4, 136.9, 55.8
# Heights printed on the topographic map: a corner of the sheet that was read, then metres east and south of it, and the height.
SPOTS = np.array([(x + u, y - v, h) for x, y, spots in (
    (681200, 5645600, [(575, 605, 148.1), (168, 748, 152.2), (772, 858, 143.7)]),
    (682400, 5647200, [(1183, 87, 139.5), (944, 719, 140.9), (270, 1180, 141.8), (68, 1178, 143.7), (1367, 1171, 202.7)]),
    (681000, 5644400, [(822, 245, 144.1), (590, 415, 144.9), (850, 588, 144.8), (689, 1126, 145.5), (1405, 185, 169.1)]),
    (682300, 5645800, [(1152, 252, 177.6), (348, 428, 142.8), (1298, 820, 242.5), (734, 1448, 186.2), (1463, 1383, 262.7)]),
    (680100, 5646500, [(740, 668, 205.7), (462, 900, 172.7), (1020, 1030, 173.5), (198, 240, 321.0), (299, 279, 323.), (1017, 187, 297.9)])) for u, v, h in spots])

to_metres = Transformer.from_crs(4326, 25832, always_xy=True)
xs, ys = to_metres.transform([BOX[0], BOX[2], BOX[0], BOX[2]], [BOX[1], BOX[1], BOX[3], BOX[3]])
x0, y1 = min(xs) // 100 * 100 - 100, max(ys) // 100 * 100 + 200
W, H = (int(d // 64 * 64 // STEP) for d in (max(xs) // 100 * 100 + 200 - x0, y1 - (min(ys) // 100 * 100 - 100)))


def picture(layer, metres, size=2000):
    """A layer of the map service over the whole ground, a pixel for so many metres."""
    across, down = W * STEP // metres, H * STEP // metres
    whole = Image.new('RGB', (across, down))

    def part(corner):
        i, j = corner
        w, h = min(size, across - i), min(size, down - j)
        ask = dict(SERVICE='WMS', VERSION='1.1.1', REQUEST='GetMap', LAYERS=layer, STYLES='', SRS='EPSG:25832', WIDTH=w, HEIGHT=h, FORMAT='image/png',
                   BBOX=f'{x0 + i * metres},{y1 - (j + h) * metres},{x0 + (i + w) * metres},{y1 - j * metres}')
        with urllib.request.urlopen(SERVICE + urllib.parse.urlencode(ask), timeout=90) as answer:
            return corner, Image.open(io.BytesIO(answer.read())).convert('RGB')
    with ThreadPoolExecutor(4) as pool:
        for corner, image in pool.map(part, [(i, j) for i in range(0, across, size) for j in range(0, down, size)]):
            whole.paste(image, corner)
    return np.asarray(whole)


def down(a, k):
    return a.reshape(a.shape[0] // k, k, a.shape[1] // k, k).mean((1, 3))


def up(a):
    return ndimage.zoom(a, 2, order=1, grid_mode=True, mode='nearest')


def far(colour):
    return np.abs(chart.astype('i2') - np.array(colour, 'i2')).sum(2)


shade = down(picture('DGM2', 2)[..., 0].astype('f4'), STEP // 2)
chart = picture('th_dtk', 1)
lines = far((205, 102, 102)) < 60


def share(mask):
    return down(ndimage.uniform_filter(mask.astype('f4'), 25), STEP)


wood = share((chart[..., 1] > 225) & (chart[..., 0] > 165) & (chart[..., 0] < 205) & (chart[..., 2] < 150))
houses = share(np.abs(chart.astype('i2') - 102).max(2) < 20)
bare = np.clip(1 - wood * 3, 0, 1) * np.clip(1 - houses * 4, 0, 1)

lon, lat = Transformer.from_crs(25832, 4326, always_xy=True).transform(*np.meshgrid(x0 + (np.arange(W) + .5) * STEP, y1 - (np.arange(H) + .5) * STEP))
satellite = np.zeros((H, W))
for row in (50, 51):
    with rasterio.open(TILE.format(row)) as data:
        here = np.floor(lat) == row
        if not here.any():
            continue
        window = from_bounds(BOX[0] - .02, max(BOX[1] - .02, row), BOX[2] + .02, min(BOX[3] + .02, row + 1), data.transform).round_offsets().round_lengths()
        place = data.window_transform(window)
        satellite[here] = ndimage.map_coordinates(data.read(1, window=window).astype(float), [(lat[here] - place.f) / place.e - .5, (lon[here] - place.c) / place.a - .5], order=1, mode='nearest')
low = np.minimum(satellite, ndimage.percentile_filter(satellite, 25, 9))


def solve(ground, k, rounds, trust, stiff, level=None):
    """Bends the ground, k cells in one, until light and shade, the satellite and the levels of the map fit it."""
    h, w = H // k, W // k

    def slope(n):
        a = sparse.diags([-.5, .5], [-1, 1], shape=(n, n)).tolil()
        a[0, :2] = a[-1, -2:] = [-1, 1]
        return a.tocsr() / (STEP * k)

    def bend(n):
        a = sparse.diags([1., -2., 1.], [-1, 0, 1], shape=(n, n)).tolil()
        a[0] = a[-1] = 0
        return a.tocsr()
    dx, dy = sparse.kron(sparse.eye(h), slope(w)).tocsr(), sparse.kron(slope(h), sparse.eye(w)).tocsr()
    bx, by = sparse.kron(sparse.eye(h), bend(w)).tocsr(), sparse.kron(bend(h), sparse.eye(w)).tocsr()
    smooth, light, guide, trust, ground = bx.T @ bx + by.T @ by, down(shade, k).ravel(), down(low, k).ravel(), trust.ravel(), ground.ravel().copy()
    for _ in range(rounds):
        p, q = dx @ ground, dy @ ground
        r, n = np.sqrt(1 + p * p + q * q), UP - EAST * p - NORTH * q
        miss = light - DARK - n / r
        sure = 1 / np.maximum(1, np.abs(miss) / 8) / 36
        turn = sparse.diags(-EAST / r - n * p / r ** 3) @ dx + sparse.diags(-NORTH / r - n * q / r ** 3) @ dy
        off = guide - ground
        a = trust / np.maximum(1, np.abs(off) / 2.5)
        gap, b = level(ground) if level else (0, 0 * ground)
        left = turn.T @ sparse.diags(sure) @ turn + sparse.diags(a + b + 1e-7) + stiff * smooth
        step, _ = cg(left, turn.T @ (sure * miss) + a * off + b * gap - stiff * (smooth @ ground), rtol=1e-3, maxiter=400, M=sparse.diags(1 / left.diagonal()))
        ground += np.clip(step, -15, 15)
    print('cells of', k * STEP, 'm, light missed by', round(float(np.abs(miss).mean()), 1), 'of 255', flush=True)
    return ground.reshape(h, w)


ground = down(low, 8)
for k in (8, 4, 2, 1):
    ground = solve(up(ground) if k < 8 else ground, k, 8 if k > 1 else 5, down(.002 + .03 * bare, k) * k, .002)

# The height lines: every connected piece of colour lies on one level, the thick ones on a multiple of 25 metres, the others of five.
piece, count = ndimage.label(lines, np.ones((3, 3)))
y, x = np.nonzero(piece)
piece = piece[y, x]
size = np.bincount(piece, minlength=count + 1)
thick = np.bincount(piece, ndimage.distance_transform_cdt(lines, 'chessboard')[y, x], count + 1) / np.maximum(size, 1)
spot = (y1 - SPOTS[:, 1]) / STEP - .5, (SPOTS[:, 0] - x0) / STEP - .5


def levels(k, bold, limit):
    height = ndimage.map_coordinates(ground, [(y + .5) / STEP - .5, (x + .5) / STEP - .5], order=1)
    mean = np.bincount(piece, height, count + 1) / np.maximum(size, 1)
    spread = np.sqrt(np.maximum(0, np.bincount(piece, height * height, count + 1) / np.maximum(size, 1) - mean ** 2))
    step = 25 if bold else 5
    level = np.round(mean / step) * step
    use = (size >= 60) & (spread < 4) & (np.abs(level - mean) < limit)
    if bold:
        use &= (thick > 1.12) & (size > 150)
    use[0] = False
    chosen, w = use[piece], W // k
    cell = y[chosen] // (STEP * k) * w + x[chosen] // (STEP * k)
    n = np.bincount(cell, minlength=H // k * w)
    goal = np.bincount(cell, level[piece][chosen], len(n)) / np.maximum(n, 1)
    weight = np.minimum(n / 6, 1) * (.35 if bold else .12)
    at = ((y1 - SPOTS[:, 1]) / (STEP * k)).astype(int) * w + ((SPOTS[:, 0] - x0) / (STEP * k)).astype(int)
    goal[at], weight[at] = SPOTS[:, 2], 6 / k
    return lambda now: (goal - now, weight / np.maximum(1, np.abs(goal - now) / 1.5))


def missed():
    return SPOTS[:, 2] - ndimage.map_coordinates(ground, spot, order=1)


for k, bold, limit in ((4, 1, 9), (4, 1, 9), (2, 1, 7), (2, 0, 2.6), (2, 0, 2.6), (2, 0, 2.6), (1, 0, 2.6)):
    if k == 4:
        # The printed heights lift or lower the country around them first.
        rows, columns = np.mgrid[:H // 4, :W // 4] * 32. + 16
        near = [np.exp(-((columns - u + x0) ** 2 + (rows - y1 + v) ** 2) / 2 / 450 ** 2) for u, v, _ in SPOTS]
        ground = ground + up(up(sum(w * m for w, m in zip(near, missed())) / np.maximum(sum(near), .6)))
    now = down(ground, k)
    change = solve(now, k, 3 if k > 1 else 2, down((.0003 + .002 * bare) * (.15 if k < 4 else 1), k), .002 if k > 1 else .004, levels(k, bold, limit)) - now
    for _ in range(int(np.log2(k))):
        change = up(change)
    ground = ground + change
print('printed heights missed by', np.round(np.percentile(np.abs(missed()), [50, 95]), 1), 'm')
with rasterio.open(Path(os.environ['SOURCES']) / 'jena-ground.tif', 'w', driver='GTiff', width=W, height=H, count=1, dtype='float32', crs='EPSG:25832', transform=from_origin(x0, y1, STEP, STEP), compress='deflate') as out:
    out.write(ground.astype('float32'), 1)
