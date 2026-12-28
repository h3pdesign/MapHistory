"""Build the land around the 3D castles: python3 scripts/castle_land.py [krak ...]

Writes public/castles/<castle>.dem: heights in decimetres above the sea as little-endian 16-bit numbers, row by row from the
north-west. First FINE x FINE points every 30 m, then FAR x FAR points every 400 m, both around the castle. src/castles/view.js
reads it. Copernicus GLO-30 (read from https://copernicus-dem-30m.s3.amazonaws.com) measures the surface of today with its houses
and trees, so the ground close to a castle comes from the `land` of its own file. Needs numpy, rasterio and scipy.
"""
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.warp import reproject
from rasterio.transform import from_origin
from scipy import ndimage

root = Path(__file__).resolve().parents[1]
FINE, STEP = 97, 30
FAR, WIDE = 65, 400


def tile(lat, lon):
    name = f"Copernicus_DSM_COG_10_{'NS'[lat < 0]}{abs(lat):02d}_00_{'EW'[lon < 0]}{abs(lon):03d}_00_DEM"
    return f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{name}/{name}.tif'


def grid(lon, lat, n, step):
    """Heights on n x n points around a place, x to the east, rows to the south."""
    half = (n - 1) / 2 * step
    where = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +ellps=WGS84'
    out = np.zeros((n, n), 'float32')
    reach = half / 111000 + .02
    wide = reach / math.cos(math.radians(lat))
    for a in range(math.floor(lat - reach), math.floor(lat + reach) + 1):
        for o in range(math.floor(lon - wide), math.floor(lon + wide) + 1):
            part = np.full((n, n), np.nan, 'float32')
            try:
                data = rasterio.open(tile(a, o))
            except rasterio.errors.RasterioIOError:
                continue  # open sea has no tile
            with data:
                reproject(rasterio.band(data, 1), part, dst_transform=from_origin(-half - step / 2, half + step / 2, step, step),
                          dst_crs=where, dst_nodata=np.nan, resampling=Resampling.average if step > 60 else Resampling.bilinear)
            out = np.where(np.isfinite(part) & (part != 0), part, out)
    return out


def summits(name, x, z, high):
    """Steep summits that the radar cut off, raised to `PEAKS` of the castle's file: [[x, z, [[distance, height] ...]] ...]."""
    found = re.search(r'^const PEAKS=(\[.*\])$', (root / f'src/castles/{name}.js').read_text(), re.M)
    for px, pz, slopes in json.loads(found[1]) if found else []:
        turn = np.arctan2(x - px, z - pz)
        away = np.hypot(x - px, z - pz) * (1 + .1 * np.sin(3 * turn + 1) + .07 * np.sin(8 * turn) + .06 * np.sin(17 * turn + 2))
        high = np.maximum(high, np.interp(away, *np.transpose(slopes), right=-1e4))
    return high


def main(names):
    found = {}
    for file in (root / 'src/castles').glob('*.js'):
        text = file.read_text()
        spot = re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text)
        if spot:
            found[file.stem] = tuple(float(v) for v in spot.groups())
    for name in names or found:
        lon, lat = found[name]
        line = (np.arange(FINE) - (FINE - 1) / 2) * STEP
        near = summits(name, *np.meshgrid(line, line), ndimage.gaussian_filter(grid(lon, lat, FINE, STEP), .6))
        data = np.concatenate([near.ravel(), grid(lon, lat, FAR, WIDE).ravel()])
        np.round(data * 10).astype('<i2').tofile(root / f'public/castles/{name}.dem')
        print(name, near[FINE // 2, FINE // 2], near.min(), near.max(), data[FINE * FINE:].min(), data[FINE * FINE:].max())


if __name__ == '__main__':
    main(sys.argv[1:])
