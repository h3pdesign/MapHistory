"""Heights of Thuringia out of its shaded relief: python3 scripts/castle_shade.py WEST SOUTH EAST NORTH (metres of UTM zone 32)

In December 2026 the state's terrain model could not be downloaded, but its map service still drew the shaded relief of it (DGM2, 2 m).
Hesse's own terrain model reaches over the border in places. Where both lie, the light of the relief is learnt from the measured slopes;
beyond, the heights are sought whose slopes give that shade, which meet the measured ones at the seam and follow Copernicus GLO-30 in the
large. Tried on land that is measured, the result was off by 4 to 5 m on gentle ground and by 13 to 21 m on a steep slope, less near the
seam. It is no survey: say so in `about`.

Writes shade_ground_<west>_<south>.tif and shade_surface_<west>_<south>.tif into the folder CASTLE_TILES, only where Hesse has nothing.
The surface is the ground with trees at made-up places in the woods of OpenStreetMap (region_land.parquet in CASTLE_AROUND, REGION as
the last word). scripts/castle_survey.py (office 'thhe') and castle_region.py read them. Needs numpy, rasterio, pyproj, scipy, shapely and pyarrow.
"""
import os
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
from scipy import ndimage, sparse
from scipy.optimize import least_squares
from scipy.sparse.linalg import cg

import castle_survey as survey
from castle_land import tile

STEP, ZONE = 4, 25832
RELIEF = survey.WOODS + 'DGM?service=WMS&version=1.1.1&request=GetMap&layers=DGM2&styles=&srs=EPSG:25832&bbox={},{},{},{}&width={}&height={}&format=image/png'


def shade(p, a, b):
    """The shade of a slope that rises by a to the east and b to the north."""
    return (p[0] + p[1] * a + p[2] * b) / np.sqrt(1 + p[3] ** 2 * (a * a + b * b)) + p[4]


def slopes(shape):
    """Two matrices that take heights, row by row from the north, to their slopes to the east and to the north; and one for bends."""
    rows, cols = shape
    number = np.arange(rows * cols).reshape(shape)

    def across(before, after, middle, sign):
        k = np.r_[middle.ravel(), middle.ravel()]
        return sparse.csr_matrix((np.r_[np.full(middle.size, -sign), np.full(middle.size, sign)] / 2 / STEP, (k, np.r_[before.ravel(), after.ravel()])), (rows * cols,) * 2)
    east = across(number[:, :-2], number[:, 2:], number[:, 1:-1], 1.)
    north = across(number[:-2], number[2:], number[1:-1], -1.)

    def beside(a, b):
        k = np.arange(a.size)
        return sparse.csr_matrix((np.r_[-np.ones(a.size), np.ones(a.size)], (np.r_[k, k], np.r_[a.ravel(), b.ravel()])), (a.size, rows * cols))
    x, y = beside(number[:, :-1], number[:, 1:]), beside(number[:-1], number[1:])
    return east, north, x.T @ x + y.T @ y


def main(west, south, east, north, region):
    cols, rows = (east - west) // STEP, (north - south) // STEP
    grid = from_origin(west, north, STEP, STEP)
    half = STEP // 2
    raw = survey.fetch(RELIEF.format(west, south, east, north, cols * half, rows * half), f'relief_{west}_{south}_{east}_{north}.png')
    seen = rasterio.open(raw).read(1).astype(float).reshape(rows, half, cols, half)
    seen, drawn = seen.mean((1, 3)), seen.max((1, 3)) < 255

    def laid(files, how, zone=None):
        out = np.full((rows, cols), np.nan, 'float32')
        for file in files:
            part = np.full_like(out, np.nan)
            with rasterio.open(file) as data:
                reproject(rasterio.band(data, 1), part, src_crs=zone or data.crs, dst_transform=grid, dst_crs=ZONE, dst_nodata=np.nan, resampling=how)
            out = np.where(np.isfinite(part), part, out)
        return out
    middle, reach = ((west + east) / 2, (south + north) / 2), max(east - west, north - south) / 2 - 1
    # The archive is asked tile by tile, so that also the ones between the corners come.
    found = {f for x in range(west + 500, east, 1000) for y in range(south + 500, north, 1000) for f in survey.OFFICES['he'][2](x, y) if f.suffix == '.tif'}
    assert found, f'Hesse has nothing around {middle} within {reach:.0f} m'
    # What an earlier run made stays, so that strips meet.
    height = laid([*survey.drawn_land('ground'), *sorted(found)], Resampling.average, ZONE)
    lon, lat = Transformer.from_crs(ZONE, 4326, always_xy=True).transform(*middle)
    rough = laid([tile(int(lat), int(lon))], Resampling.cubic_spline)
    known = np.isfinite(height)

    local = Transformer.from_crs(4326, ZONE, always_xy=True)
    woods = []
    for row in parquet.read_table(Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around')) / f'{region}_land.parquet').to_pylist():
        if row['subtype'] == 'forest':
            shape = shapely.transform(shapely.from_wkb(row['geometry']), local.transform, interleaved=False)
            if 'Polygon' in shape.geom_type:
                woods.append(shape)
    wood = rasterize(woods, (rows, cols), transform=grid).astype(bool)
    # Copernicus stands on the trees, by how much is learnt where the ground is known.
    lift = {there: np.median((rough - height)[known & (wood == there)]) for there in (False, True)}
    rough = ndimage.gaussian_filter(rough - ndimage.gaussian_filter(np.where(wood, lift[True], lift[False]), 5), 3)
    a, b = np.gradient(height, STEP, axis=1), -np.gradient(height, STEP, axis=0)
    good = np.isfinite(a) & np.isfinite(b) & drawn
    light = least_squares(lambda p: shade(p, a[good][::7], b[good][::7]) - seen[good][::7], [180, 100, -100, 1, 0], loss='soft_l1', f_scale=5).x
    print('Copernicus above the ground', lift, 'light', light.round(1), 'off by', np.std(shade(light, a[good], b[good]) - seen[good]).round(1), 'of', seen[good].std().round(1))

    # Start with Copernicus, led to the measured heights at the seam.
    far, nearest = ndimage.distance_transform_edt(~known, return_indices=True)
    now = np.where(known, height, rough + np.nan_to_num(height - rough)[tuple(nearest)] * np.exp(-far * STEP / 250))
    sought = ~known
    to_east, to_north, bend = slopes(now.shape)
    pick = sparse.csr_matrix((np.ones(sought.sum()), (np.flatnonzero(sought), np.arange(sought.sum()))), (now.size, sought.sum()))
    use = (drawn & ndimage.binary_dilation(sought)).ravel()
    smooth, follow = .01 / STEP ** 2, .003
    even = pick.T @ (bend @ bend) @ pick
    for _ in range(14):
        a, b = to_east @ now.ravel(), to_north @ now.ravel()
        root = np.sqrt(1 + light[3] ** 2 * (a * a + b * b))
        top = light[0] + light[1] * a + light[2] * b
        change = (sparse.diags((light[1] / root - top * light[3] ** 2 * a / root ** 3) * use) @ to_east
                  + sparse.diags((light[2] / root - top * light[3] ** 2 * b / root ** 3) * use) @ to_north) @ pick / 6
        off = np.clip((seen.ravel() - shade(light, a, b)) * use / 6, -4, 4)
        left = change.T @ change + smooth * even + follow * sparse.identity(sought.sum())
        right = change.T @ off - smooth * (pick.T @ (bend @ (bend @ now.ravel()))) + follow * (rough - now)[sought]
        step, _ = cg(left, right, rtol=1e-3, maxiter=250, M=sparse.diags(1 / left.diagonal()))
        now[sought] += np.clip(step, -15, 15)
    print('shade off by', (np.sqrt(np.mean(off[use] ** 2)) * 6).round(1), 'heights', now[sought].min().round(1), now[sought].max().round(1))

    # Trees about 6.5 m apart, at places that a fixed throw of dice gives.
    dice = np.random.default_rng(7)
    fine = np.zeros((rows * STEP, cols * STEP), 'float32')
    for y in np.arange(3, rows * STEP - 3, 6.5):
        for x in np.arange(3, cols * STEP - 3, 6.5):
            i, j = int(y + dice.uniform(-2, 2)), int(x + dice.uniform(-2, 2))
            tall = dice.uniform(13, 23)
            if wood[min(rows - 1, i // STEP), min(cols - 1, j // STEP)] and dice.random() < .9 and i > 2 and j > 2:
                rows_, cols_ = np.ogrid[-3:4, -3:4]
                part = fine[i - 3:i + 4, j - 3:j + 4]
                if part.shape == (7, 7):
                    np.maximum(part, tall - 1.6 * np.hypot(rows_, cols_), out=part)
    # Metre by metre, without steps.
    ground = ndimage.map_coordinates(now, (np.mgrid[:rows * STEP, :cols * STEP] + .5) / STEP - .5, order=1, mode='nearest')
    there = np.repeat(np.repeat(known, STEP, 0), STEP, 1)
    for name, heights in (('ground', ground), ('surface', ground + fine)):
        with rasterio.open(survey.cache / f'shade_{name}_{west}_{south}.tif', 'w', driver='GTiff', width=cols * STEP, height=rows * STEP, count=1, dtype='float32', crs=ZONE, transform=from_origin(west, north, 1, 1), nodata=np.nan) as out:
            out.write(np.where(there, np.nan, heights).astype('float32'), 1)


if __name__ == '__main__':
    main(*(int(v) for v in sys.argv[1:5]), sys.argv[5])
