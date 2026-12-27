#!/usr/bin/env python3
"""Draw the fields of battles for which no survey map without a modern town, or no free one, exists: python3 scripts/battle-fields.py <folder> [id ...]

Writes public/battles/<id>.webp, <id>-thumb.webp and <id>.dem. The folder holds Copernicus GLO-30, one tile per degree, as N38_E023.tif
(https://copernicus-dem-30m.s3.amazonaws.com). Water, woods, roads and villages come from `lands` of battle-land.py, in units of a plan
1200 wide; run that script afterwards. The relief is that of today, the rest is drawn by hand after the accounts named in docs/battles.md.
Needs numpy, scipy, Pillow and rasterio.
"""
import importlib.util
import math
import sys
from pathlib import Path
import numpy as np
import rasterio
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

here = Path(__file__).resolve().parent
OUT = here.parent / 'public/battles'
spec = importlib.util.spec_from_file_location('battle_land', here / 'battle-land.py')
battle_land = importlib.util.module_from_spec(spec)
spec.loader.exec_module(battle_land)
# west, south, east, north, columns and rows of the heights, height of the plan, tiles, metres between contours
BOXES = {'marathon': (23.94, 38.095, 24.05, 38.162, 320, 248, 929, ['N38_E023', 'N38_E024'], 20),
         'cannae': (16.10, 41.278, 16.205, 41.334, 320, 227, 852, ['N41_E016'], 5),
         'hastings': (.468, 50.8975, .518, 50.9215, 280, 213, 913, ['N50_E000'], 5),
         'agincourt': (2.108, 50.446, 2.178, 50.4795, 300, 226, 902, ['N50_E002'], 5)}
# Modern woods and houses stand in the heights: size in metres of the window that takes them away
CLEAR = {'hastings': 90, 'agincourt': 150, 'cannae': 60, 'marathon': 60}


def heights(box, nx, ny, folder):
    west, south, east, north = box[:4]
    x, y = np.meshgrid(np.linspace(west, east, nx), np.linspace(north, south, ny))
    out = np.zeros((ny, nx))
    for name in box[7]:
        with rasterio.open(Path(folder) / f'{name}.tif') as d:
            c, r = ~d.transform * (x, y)
            own = (c >= -.5) & (c < d.width)
            out = np.where(own, nd.map_coordinates(d.read(1), [r - .5, c - .5], order=1, mode='nearest'), out)
    return out


def rounded(line):
    for _ in range(3):
        line = [line[0]] + [((a[0] * k + b[0] * (4 - k)) / 4, (a[1] * k + b[1] * (4 - k)) / 4) for a, b in zip(line, line[1:]) for k in (3, 1)] + [line[-1]]
    return line


def draw(name, folder):
    box, land, rng = BOXES[name], battle_land.lands[name], np.random.default_rng(5)
    west, south, east, north, nx, ny, tall, _, step = box
    wide = (east - west) * 111320 * math.cos(math.radians((south + north) / 2))
    fine = heights(box, 1200, tall, folder)
    size = max(3, round(CLEAR[name] / (wide / 1200)))
    fine = nd.gaussian_filter(nd.grey_opening(fine, size), size * .35)
    points = battle_land.points
    mask = lambda polygons: battle_land.fill((tall, 1200), polygons)
    sea = mask(land.get('sea', []))
    if sea.any():
        fine = np.where(sea, 0, np.maximum(fine, np.clip(nd.distance_transform_edt(~sea) * .06, .3, 2.5)))
    for text in land.get('river', []):
        # The bed lies a little lower than its banks.
        width, rest = text.split(' ', 1)
        bed = Image.new('L', (1200, tall))
        ImageDraw.Draw(bed).line(rounded(points(rest)), fill=255, width=int(width) + 2)
        fine -= nd.gaussian_filter(np.asarray(bed) / 255., 3) * (1.5 if int(width) > 8 else .6)
    grid = nd.zoom(fine, (ny / tall, nx / 1200), order=1)
    np.round(grid * 10).astype('<i2').tofile(OUT / f'{name}.dem')

    # The map, three pixels to a unit
    K = 3
    W, H = 1200 * K, tall * K
    z = nd.zoom(fine, K, order=1)[:H, :W]
    z = nd.gaussian_filter(z, 4)
    gy, gx = np.gradient(z, wide / W)
    low, high = np.percentile(z[z > .4], [2, 99.5])
    steep = 3.2 if high - low < 150 else 1.1
    light = np.clip(1 + (-gx - gy) * steep * .32, .62, 1.13)
    level = np.clip((z - low) / (high - low), 0, 1)[..., None]
    paper = np.array([238, 226, 190.]) * (1 - level) + np.array([214, 189, 146.]) * level
    a = paper * light[..., None]
    grain = nd.gaussian_filter(rng.standard_normal((H // 6 + 1, W // 6 + 1)), 6)
    a *= 1 + np.kron(grain / grain.std(), np.ones((6, 6)))[:H, :W, None] * .008
    for k, at in enumerate(np.arange(math.floor(low / step) * step, high, step)):
        inside = z > at
        edge = inside ^ nd.binary_erosion(inside, iterations=2 if k % 5 == 0 else 1)
        a[edge] = a[edge] * .8 + np.array([140, 96, 52]) * .2 * .8
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    at = lambda line: [(x * K, y * K) for x, y in line]
    blue, shade, ink = (122, 164, 178), (92, 132, 148), (92, 66, 40)
    if sea.any():
        big = np.asarray(Image.fromarray(sea).resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4))) > 127 if sea.dtype != bool else nd.zoom(nd.gaussian_filter(sea.astype(np.float32), 1.5), K, order=1)[:H, :W] > .5
        a = np.asarray(im).astype(np.float32)
        off = nd.distance_transform_edt(big)
        a[big] = np.array(blue) * (1 - .12 * np.clip(off[big] / 500, 0, 1))[:, None]
        # Lines along the shore, wider and fainter out at sea
        for far, strong in (0, .7), (9, .4), (22, .3), (40, .22), (64, .15), (96, .1):
            line = big & (abs(off - far - 1.5) < 1.6)
            a[line] = a[line] * (1 - strong) + np.array(shade) * strong * .8
        im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
        d = ImageDraw.Draw(im)
    for polygon in land.get('marsh', []):
        spot = Image.new('L', (W, H))
        ImageDraw.Draw(spot).polygon(at(points(polygon)), fill=255)
        im.paste(Image.new('RGB', (W, H), (186, 201, 170)), (0, 0), spot.filter(ImageFilter.GaussianBlur(14)).point(lambda v: v * .6))
        d, inside = ImageDraw.Draw(im), np.asarray(spot)
        for y in range(8, H - 8, 26):
            for x in range(10 + y % 3 * 17, W - 40, 54):
                x1, y1 = x + rng.integers(-12, 12), y + rng.integers(-6, 6)
                if 0 < x1 < W - 40 and 0 < y1 < H and inside[y1, x1] and inside[y1, x1 + 30]:
                    d.line((x1, y1, x1 + 30, y1), fill=shade, width=3)
                    for k in (-7, 0, 7):
                        d.line((x1 + 15 + k * .4, y1 - 3, x1 + 15 + k, y1 - 15 + abs(k)), fill=(104, 124, 72), width=2)
    # Smooth lines: drawn three times as large, then reduced
    def stroke(lines, colour):
        spot = Image.new('L', (W * 3, H * 3))
        for line, thick in lines:
            ImageDraw.Draw(spot).line([(x * 3, y * 3) for x, y in line], fill=255, width=round(thick * 3), joint='curve')
        im.paste(Image.new('RGB', (W, H), colour), (0, 0), spot.resize((W, H), Image.BOX))
    roads = [at(rounded(points(text))) for text in land.get('road', [])]
    stroke([(line, 9) for line in roads], (150, 116, 76))
    stroke([(line, 4) for line in roads], (240, 226, 188))
    rivers = [(at(rounded(points(rest))), int(width) * K) for width, rest in (text.split(' ', 1) for text in land.get('river', []))]
    stroke([(line, thick + 4) for line, thick in rivers], shade)
    stroke([(line, max(3, thick - 2)) for line, thick in rivers], blue)
    d = ImageDraw.Draw(im)
    # Woods tree by tree, from the back
    woods = nd.gaussian_filter((mask(land.get('wood', [])) & ~mask(land.get('cut', []))).astype(np.float32), 5)
    bend = nd.gaussian_filter(rng.standard_normal((tall, 1200)), 9)
    woods = woods + bend / bend.std() * .2 * (woods > .08) * (woods < .97) > .5
    trees = [(y + rng.uniform(-3, 3), x + rng.uniform(-3, 3)) for row, y in enumerate(range(2, tall, 6)) for x in range(2 + row % 2 * 3, 1200, 7) if woods[y, x]]
    for y, x in sorted(trees):
        x, y, r = x * K, y * K, rng.uniform(9, 13)
        d.ellipse((x - r + 5, y - r * .5 + 6, x + r + 7, y + r * .9 + 6), fill=(134, 128, 84))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(112, 136, 80), outline=(66, 84, 46), width=2)
        d.arc((x - r * .6, y - r * .7, x + r * .5, y + r * .4), 180, 300, fill=(162, 180, 116), width=3)
    for item in land.get('village', '').split():
        x, y, r = map(float, item.rstrip('*').split(','))
        for n in range(max(1, int(r * 1.1))):
            q, b = rng.uniform(0, 6.28), r * K * math.sqrt(rng.uniform(.02, 1)) if n else 0
            u, v, t, l, w = x * K + math.cos(q) * b, y * K + math.sin(q) * b * .8, rng.choice([0, .3, 1.57]), rng.uniform(8, 13), rng.uniform(5, 7)
            c, s = math.cos(t), math.sin(t)
            d.polygon([(u + i * l * c - j * w * s, v + i * l * s + j * w * c) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], fill=(178, 92, 70), outline=ink)
        if item.endswith('*'):
            d.rectangle((x * K - 9, y * K - 7, x * K + 15, y * K + 7), fill=(150, 62, 50), outline=ink, width=2)
    for item in land.get('camp', []):
        x, y, r = (float(v) * K for v in item.split(','))
        d.rectangle((x - r * .62, y - r * .45, x + r * .62, y + r * .45), outline=ink, width=6)
        d.line((x - r * .62, y, x + r * .62, y), fill=ink, width=2)
        d.line((x, y - r * .45, x, y + r * .45), fill=ink, width=2)
    d.rectangle((9, 9, W - 10, H - 10), outline=ink, width=4)
    d.rectangle((20, 20, W - 21, H - 21), outline=ink, width=2)
    im.save(OUT / f'{name}.webp', quality=66, method=6)
    im.resize((600, round(600 * H / W)), Image.LANCZOS).save(OUT / f'{name}-thumb.webp', quality=80, method=6)
    print(f'{name:12}{wide:6.0f} m wide  {(north - south) * 111320:6.0f} m high  heights {grid.min():.0f} to {grid.max():.0f} m  {(OUT / f"{name}.webp").stat().st_size // 1024} KB')


for name in sys.argv[2:] or BOXES:
    draw(name, sys.argv[1])
