"""Measure the real mountains around the 3D castles in and near the Alps: python3 scripts/castle_alps.py [hohenschwangau ...]

Writes public/castles/alps/<castle>.dem and <castle>.webp for the castles named in src/castles/beyond.js, which reads them.

The .dem holds little-endian 16-bit numbers, each the difference to the one before it: NEAR x NEAR heights every STEP metres from the
north-west, with the height of the woods taken off; the share of wood on the same points, 0 to 100; then RINGS x TURNS heights,
ring by ring from the edge of that square out to FAR metres, each from the north clockwise. Heights are in fifths of a metre above
the sea; further out they sink with the curve of the Earth, less what the air bends the light.

The picture holds the colour of the land by bearing, from the north clockwise, and by distance, from INNER metres at its top out to
FAR, in even steps of the logarithm. Pure blue is water.

Heights: Copernicus GLO-30. Colours: ESA WorldCover 2021 (kinds of land, and Sentinel-2 pictures of the same year), CC BY 4.0.
The kind of land gives the tone; the pictures give its small detail and tell rock from meadow. Needs numpy, rasterio, scipy and Pillow.
"""
import math
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image
from rasterio.enums import Resampling
from rasterio.transform import from_origin
from rasterio.warp import reproject
from scipy import ndimage

from castle_land import summits, tile

root = Path(__file__).resolve().parents[1]
NEAR, STEP = 141, 20
HALF = (NEAR - 1) / 2 * STEP
RINGS, TURNS, FAR = 200, 768, 70000
INNER, WIDE, HIGH = 200, 2048, 1024
COVER = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{}_Map.tif'
SEEN = 'https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/{}/ESA_WorldCover_10m_2021_v200_{}_S2RGBNIR.tif'
WOOD, WATER, SNOW, BUILT, FIELD = 10, 80, 70, 50, 40


def place(lat, lon):
    return f"{'NS'[lat < 0]}{abs(lat):02d}", f"{'EW'[lon < 0]}{abs(lon):03d}"


def patch(names, bands, lon, lat, reach, step, resampling):
    """A square of a map around the castle, x to the east, rows to the south."""
    n = round(reach * 2 / step)
    out = np.full((len(bands), n, n), np.nan, 'float32')
    for name in names:
        try:
            data = rasterio.open(name)
        except rasterio.errors.RasterioIOError:
            continue  # open sea has no tile
        # Far off the smaller sizes kept in the file are enough.
        fine = data.transform.a * 111000
        level = sum(size * fine <= step * 1.01 for size in data.overviews(1))
        if level:
            data.close()
            data = rasterio.open(name, overview_level=level - 1)
        with data:
            part = np.full_like(out, np.nan)
            reproject(rasterio.band(data, bands), part, dst_transform=from_origin(-reach, reach, step, step), dst_nodata=np.nan,
                      dst_crs=f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +ellps=WGS84', resampling=resampling)
        out = np.where(np.isfinite(part), part, out)
    return out


def degrees(lon, lat, reach, size=1):
    a, b = reach / 111000 + .01, reach / 111000 / math.cos(math.radians(lat + reach / 111000)) + .01
    return [(y * size, x * size) for y in range(math.floor((lat - a) / size), math.floor((lat + a) / size) + 1)
            for x in range(math.floor((lon - b) / size), math.floor((lon + b) / size) + 1)]


def heights(lon, lat, reach, step):
    got = patch([tile(y, x) for y, x in degrees(lon, lat, reach)], [1], lon, lat, reach, step, Resampling.bilinear if step < 60 else Resampling.average)[0]
    return np.nan_to_num(got)


def smooth(low, high, v):
    t = np.clip((v - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def colours(lon, lat, reach, step):
    """Colour of the land in a square, 0 to 1, and its share of wood."""
    names = ['/vsicurl/' + COVER.format(''.join(place(y, x))) for y, x in degrees(lon, lat, reach, 3)]
    pictures = ['/vsicurl/' + SEEN.format(place(y, x)[0], ''.join(place(y, x))) for y, x in degrees(lon, lat, reach)]
    kind = np.nan_to_num(patch(names, [1], lon, lat, reach, step, Resampling.nearest if step < 25 else Resampling.mode)[0])
    red, green, blue, warm = np.nan_to_num(patch(pictures, [1, 2, 3, 4], lon, lat, reach, step, Resampling.bilinear if step < 25 else Resampling.average))
    alive = (warm - red) / np.maximum(warm + red, 1)
    soft = lambda mask, by=.8: ndimage.gaussian_filter(mask.astype('float32'), by)
    # Brightness against the ground around it. Slopes in shade are too bright in the pictures, so only small detail counts.
    light = red * .4 + green * .45 + blue * .15 + 60
    detail = np.clip(light / ndimage.gaussian_filter(light, max(3, 140 / step)), .5, 1.9)
    ink = lambda *hexes: [np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], 'float32') for h in hexes]
    lush, dry, wood, leafy, rock, scree, snow, water, town = ink('6c8a45', '8c8a58', '34492d', '4d6636', '8e8a81', 'aba69b', 'f1f4f8', '1c30c8', '7b8260')
    mix = lambda a, b, t: a * (1 - t[..., None]) + b * t[..., None]
    out = mix(np.broadcast_to(dry, (*kind.shape, 3)), lush, smooth(.45, .82, alive))
    # Broad leaves send back more of the near infrared than needles.
    trees = mix(np.broadcast_to(wood, out.shape), leafy, smooth(2300, 3900, ndimage.gaussian_filter(warm, 1)))
    grown = soft(kind == WOOD)
    out = mix(out, trees, grown)
    bare = smooth(.5, .26, alive) * (1 - soft(np.isin(kind, [WATER, BUILT, FIELD])))
    out = mix(out, mix(np.broadcast_to(rock, out.shape), scree, smooth(1, 1.5, detail)), bare)
    out = mix(out, town, soft(kind == BUILT) * smooth(.7, .3, alive))
    out = out * np.clip(detail, .6, 1.35)[..., None] ** (.55 + .25 * bare[..., None])
    out = mix(out, snow, soft(kind == SNOW))
    out = mix(out, water, (kind == WATER).astype('float32'))
    return np.clip(out, 0, 1), grown * (1 - bare)


def sample(grid, reach, step, x, z):
    return ndimage.map_coordinates(grid, [(z + reach) / step - .5, (x + reach) / step - .5], order=1, mode='nearest')


def rings(lon, lat, read):
    """Squares around the castle, each three times as wide and coarse as the one before: [(reach, step, what read gives)]."""
    sizes = [(3200, 10), (9000, 20), (26000, 60), (FAR + 600, 160)]
    with ThreadPoolExecutor(4) as pool:
        return [(reach, step, data) for (reach, step), data in zip(sizes, pool.map(lambda s: read(lon, lat, *s), sizes))]


def around(squares, x, z, pick=lambda d: d):
    """Values at places, each from the finest square that holds it."""
    out, left, d = np.zeros(x.shape, 'float32'), np.ones(x.shape, bool), np.maximum(abs(x), abs(z))
    for reach, step, data in squares:
        here = left & (d < reach - step)
        out[here] = sample(pick(data), reach, step, x[here], z[here])
        left &= ~here
    return out


def main(names):
    listed = re.search(r'export const alpine={(.*?)\n}', (root / 'src/castles/beyond.js').read_text(), re.S)[1]
    folder = root / 'public/castles/alps'
    folder.mkdir(exist_ok=True)
    for name in names or re.findall(r'(\w+):{', listed):
        lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', (root / f'src/castles/{name}.js').read_text()).groups())
        land, look = rings(lon, lat, heights), rings(lon, lat, colours)
        for i, (reach, step, high) in enumerate(land[:2]):
            line = -reach + (np.arange(len(high)) + .5) * step
            land[i] = reach, step, summits(name, *np.meshgrid(line, line), high)
        if re.search(name + r':{[^}]*cliffs:true', listed):
            for i, (reach, step, (ink, wood)) in enumerate(look):
                high = ndimage.gaussian_filter(land[i][2], 1)
                steep = np.hypot(*np.gradient(high, step))
                rough = high - ndimage.gaussian_filter(high, 40 / step + 1)
                # Rock shows in streaks between shrubs that hold on to ledges.
                shrubs = ndimage.gaussian_filter(np.random.default_rng(5).standard_normal(high.shape), 25 / step + .5)
                bare = smooth(1.0, 1.9, steep + rough / 40 + .3 * shrubs / shrubs.std())[..., None] * .75 * (ink[..., 2:] < .7)
                look[i] = reach, step, (ink * .9 * (1 - bare) + np.array([.47, .455, .4], 'float32') * bare, wood * (1 - .7 * bare[..., 0]))
        line = (np.arange(NEAR) - (NEAR - 1) / 2) * STEP
        x, z = np.meshgrid(line, line)
        wood = around(look, x, z, lambda d: d[1])
        # The satellite measured the tops of the trees rather than the ground, though its waves go some way into them.
        bare = lambda x, z: around(land, x, z) - 12 * around(look, x, z, lambda d: d[1])
        near = ndimage.gaussian_filter(bare(x, z), .6)
        a = np.arange(TURNS) / TURNS * 2 * math.pi
        start = HALF / np.maximum(abs(np.sin(a)), abs(np.cos(a)))
        d = np.exp(np.log(start) + np.linspace(0, 1, RINGS)[:, None] * (math.log(FAR) - np.log(start)))
        wide = bare(np.sin(a) * d, -np.cos(a) * d) - d ** 2 / 2 / 6371000 * .87
        data = np.round(np.concatenate([near.ravel() * 5, wood.ravel() * 100, wide.ravel() * 5])).astype('int32')
        np.diff(data, prepend=0).astype('<i2').tofile(folder / f'{name}.dem')
        a, d = np.meshgrid((np.arange(WIDE) + .5) / WIDE * 2 * math.pi, INNER * (FAR / INNER) ** ((np.arange(HIGH) + .5) / HIGH))
        ink = np.stack([around(look, np.sin(a) * d, -np.cos(a) * d, lambda q, i=i: q[0][..., i]) for i in range(3)], -1)
        Image.fromarray(np.round(ink * 255).astype('uint8')).save(folder / f'{name}.webp', quality=62, method=6)
        print(name, near.min(), near.max(), wide.min(), wide.max(), (folder / f'{name}.webp').stat().st_size)


if __name__ == '__main__':
    main(sys.argv[1:])
