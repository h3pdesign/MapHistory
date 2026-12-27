"""Builds the landscapes in public/regional: old maps laid on real terrain, with a satellite picture of today.

    python3 scripts/regional_maps.py CACHE [REGION ...] [--only SHEET]

CACHE is a folder for the downloads. Needs rasterio, numpy, scipy, opencv-python-headless and Pillow 11.3 or later.
Sources and licences are in docs/regional-maps.md. Texts and names are in src/regions.js.
"""
import io
import math
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import rasterio
from PIL import Image
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject, transform
from scipy.interpolate import RBFInterpolator

USGS = 'https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/'
LOC = 'https://tile.loc.gov/image-services/iiif/service:gmd:'
S2 = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'
CASSINI = 'AN-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI'
STAFF = 'GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40'
FIFTIES = 'GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950'
OUT = Path(__file__).parents[1] / 'public/regional'


def usgs(*quads):
    """Survey sheets with their printed frame in NAD27: file, west, south, east, north."""
    return 'usgs', quads


def ign(layer, zoom):
    return 'ign', (layer, zoom)


def scan(path, points, outline=None, smoothing=0):
    """A scan without coordinates. points: x, y in the picture, then longitude and latitude."""
    return 'scan', (path, points, outline, smoothing)


# box: west, south, east, north. sheets: source and longest side in pixels.
REGIONS = {
    'canyon': dict(box=(-112.25, 36.0, -112.0, 36.25), dem='int16', tiles=['12/S/UF/2023/9/S2A_12SUF_20230924_0_L2A', '12/S/UE/2023/9/S2A_12SUE_20230924_0_L2A', '12/S/VF/2023/9/S2A_12SVF_20230924_0_L2A', '12/S/VE/2023/9/S2A_12SVE_20230924_0_L2A'], sheets={
        '1886': (usgs(('AZ/AZ_Kaibab_315511_1886_250000_geo.tif', -113, 36, -112, 37)), 1700),
        '1903': (usgs(('AZ/AZ_Bright Angel_314251_1903_48000_geo.tif', -112.25, 36, -112, 36.25)), 3000),
        '1962': (usgs(('AZ/AZ_Bright Angel_314414_1962_62500_geo.tif', -112.25, 36, -112, 36.25)), 2600)}),
    'helens': dict(box=(-122.25, 46.125, -122.05, 46.32), dem='int16', tiles=['10/T/ES/2024/7/S2B_10TES_20240710_0_L2A'], sheets={
        '1919': (usgs(('WA/WA_Mt St Helens_242695_1919_125000_geo.tif', -122.5, 46, -122, 46.5)), 2000),
        '1958': (usgs(('WA/WA_Mt St Helens_242704_1958_62500_geo.tif', -122.25, 46, -122, 46.25), ('WA/WA_Spirit Lake_243906_1957_62500_geo.tif', -122.25, 46.25, -122, 46.5)), 2600),
        '1983': (usgs(('WA/WA_Mount St Helens_242548_1983_24000_geo.tif', -122.25, 46.125, -122.125, 46.25), ('WA/WA_Smith Creek Butte_243794_1983_24000_geo.tif', -122.125, 46.125, -122, 46.25),
                       ('WA/WA_Spirit Lake West_243903_1984_24000_geo.tif', -122.25, 46.25, -122.125, 46.375), ('WA/WA_Spirit Lake East_243899_1984_24000_geo.tif', -122.125, 46.25, -122, 46.375)), 3000)}),
    'francisco': dict(box=(-122.5, 37.75, -122.37, 37.86), dem='float32', tiles=['10/S/EG/2024/7/S2A_10SEG_20240702_0_L2A', '10/S/EH/2024/7/S2A_10SEH_20240702_0_L2A'], sheets={
        '1895': (usgs(('CA/CA_San Francisco_298889_1895_62500_geo.tif', -122.5, 37.75, -122.25, 38)), 2200),
        '1915': (usgs(('CA/CA_San Francisco_298896_1915_62500_geo.tif', -122.5, 37.75, -122.25, 38)), 2200)}),
    'newyork': dict(box=(-74.022, 40.695, -73.965, 40.742), dem='float32', tiles=['18/T/WL/2025/8/S2C_18TWL_20250822_0_L2A'], sheets={
        '1897': (usgs(('NY/NY_Brooklyn_123118_1897_62500_geo.tif', -74, 40.5, -73.75, 40.75)), 1400),
        '1956': (usgs(('NJ/NJ_Jersey City_254500_1955_24000_geo.tif', -74.125, 40.625, -74, 40.75), ('NY/NY_Brooklyn_123127_1956_24000_geo.tif', -74, 40.625, -73.875, 40.75)), 2800)}),
    'montblanc': dict(box=(6.82, 45.79, 7.0, 45.96), dem='int16', tiles=['32/T/LR/2023/9/S2A_32TLR_20230926_0_L2A'], sheets={
        '1866': (ign(STAFF, 15), 3000), '1950': (ign(FIFTIES, 15), 3000)}),
    'saintmichel': dict(box=(-1.6, 48.59, -1.42, 48.69), dem='float32', tiles=['30/U/XU/2023/9/S2A_30UXU_20230915_0_L2A'], sheets={
        'cassini': (ign(CASSINI, 14), 2600), '1866': (ign(STAFF, 15), 2800), '1950': (ign(FIFTIES, 15), 2800)}),
    'paris': dict(box=(2.23, 48.81, 2.45, 48.91), dem='float32', tiles=['31/U/DQ/2023/9/S2B_31UDQ_20230907_0_L2A'], sheets={
        'cassini': (ign(CASSINI, 14), 2800), '1824': (ign('GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR10', 15), 2800), '1950': (ign(FIFTIES, 15), 2800)}),
}

# Two sheets fitted by hand. The chart of 1859 has a printed net of lines two minutes apart, tied to Fort Point light,
# because the longitudes of the time are off. The plan of New York follows churches, forts and crossroads that still exist.
REGIONS['francisco']['sheets']['1859'] = (scan('gmd436:g4362:g4362s:ct001224/full/6000,/0/default.jpg', [
    (900 + 2 * x, 2 * y, -122.4771 + (x - 828) / 172.4 / 30, 37.8106 - (y - 925 + (828 - x) * .0025) / 214.6 / 30)
    for x in (449, 792, 1138, 1483) for y in (347, 774, 1100)]), 2600)
REGIONS['newyork']['sheets']['1775'] = (scan('gmd380:g3804:g3804n:ar110600/full/5000,/0/default.jpg', [
    (925, 4420, -74.0121, 40.7081), (1667, 4262, -74.0087, 40.7113), (305, 4788, -74.0137, 40.7040), (1005, 4642, -74.0103, 40.7073),
    (983, 5108, -74.0091, 40.7049), (2067, 4375, -74.0050, 40.7126), (2856, 4778, -73.9975, 40.7135), (3667, 4311, -73.9949, 40.7183),
    (4300, 5200, -73.9835, 40.7150), (4800, 6400, -73.9785, 40.7108), (4978, 3133, -73.9912, 40.7291), (4580, 1100, -74.0018, 40.7384), (3570, 1170, -74.0075, 40.7328)],
    outline=[(75, 610), (4985, 610), (4985, 6400), (75, 6400)], smoothing=.02), 2800)


def fetch(url, path):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        part = path.with_suffix('.part')
        subprocess.run(['curl', '-sSf', '-m', '300', '--retry', '4', '--retry-all-errors', '-o', part, url.replace(' ', '%20')], check=True)
        part.rename(path)
    return path


def grid(box, longest):
    w, s, e, n = box
    width, depth = (e - w) * math.cos(math.radians((s + n) / 2)), n - s
    scale = longest / max(width, depth)
    return round(width * scale), round(depth * scale)


def lonlat(box, nx, ny):
    w, s, e, n = box
    return np.meshgrid(w + (np.arange(nx) + .5) / nx * (e - w), n - (np.arange(ny) + .5) / ny * (n - s))


def from_usgs(quads, box, size, cache):
    nx, ny = size
    out = np.zeros((ny, nx, 4), np.uint8)
    lon, lat = lonlat(box, nx, ny)
    for name, *edges in quads:
        with rasterio.open(fetch(USGS + name, cache / name.split('/')[1].replace(' ', '_'))) as d:
            part = np.zeros((3, ny, nx), np.uint8)
            # Average where the sheet is much finer than the picture, so that thin lines stay.
            reproject(rasterio.band(d, (1, 2, 3)), part, dst_transform=from_bounds(*box, nx, ny), dst_crs='EPSG:4326', resampling=Resampling.lanczos)
        step = 40
        x, y = transform('EPSG:4326', 'EPSG:4267', lon[::step, ::step].ravel(), lat[::step, ::step].ravel())
        shape = lon[::step, ::step].shape
        dx = np.mean(np.array(x) - lon[::step, ::step].ravel())
        dy = np.mean(np.array(y) - lat[::step, ::step].ravel())
        inside = (lon + dx >= edges[0]) & (lon + dx <= edges[2]) & (lat + dy >= edges[1]) & (lat + dy <= edges[3])
        out[inside, :3] = part.transpose(1, 2, 0)[inside]
        out[inside, 3] = 255
    return out


def from_ign(spec, box, size, cache):
    layer, z = spec
    w, s, e, n = box
    tile = lambda lon, lat: ((lon + 180) / 360 * 2**z, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * 2**z)
    x0, y0 = (int(v) for v in tile(w, n))
    x1, y1 = (int(v) for v in tile(e, s))
    whole = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), np.uint8)
    kind = 'image/jpeg'

    def one(at):
        x, y = at
        url = f'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER={layer}&STYLE=normal&FORMAT={kind}&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'
        return x, y, np.asarray(Image.open(fetch(url, cache / layer / f'{z}-{x}-{y}.jpg')).convert('RGB'))
    with ThreadPoolExecutor(8) as pool:
        for x, y, picture in pool.map(one, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
            whole[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = picture
    x, y = tile(*lonlat(box, *size))
    return sample(whole, (x - x0) * 256 - .5, (y - y0) * 256 - .5)


def sample(picture, x, y):
    # Blur a little first where the picture shrinks, against broken lines.
    shrink = abs(x[0, 1] - x[0, 0]) + abs(y[0, 1] - y[0, 0])
    if shrink > 1.3:
        picture = cv2.GaussianBlur(picture, (0, 0), shrink * .32)
    out = cv2.remap(picture, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    inside = (x >= 0) & (y >= 0) & (x < picture.shape[1]) & (y < picture.shape[0])
    return np.dstack([out, np.where(inside, 255, 0).astype(np.uint8)])


def from_scan(spec, box, size, cache):
    path, points, outline, smoothing = spec
    picture = np.asarray(Image.open(fetch(LOC + path, cache / (path.split('/')[0].replace(':', '-') + '.jpg'))).convert('RGB'))
    points = np.array(points, float)
    middle, scale = points[:, 2:].mean(0), points[:, 2:].std()
    warp = RBFInterpolator((points[:, 2:] - middle) / scale, points[:, :2], kernel='thin_plate_spline', smoothing=smoothing)
    nx, ny = size
    lon, lat = lonlat(box, 80, 80)
    xy = warp((np.column_stack([lon.ravel(), lat.ravel()]) - middle) / scale).reshape(80, 80, 2).astype(np.float32)
    # Straight between the 80 by 80 points, which lie on cell centres.
    u, v = np.meshgrid((np.arange(nx) + .5) / nx * 80 - .5, (np.arange(ny) + .5) / ny * 80 - .5)
    u, v = np.clip(u, 0, 79).astype(np.float32), np.clip(v, 0, 79).astype(np.float32)
    x, y = (cv2.remap(xy[..., i], u, v, cv2.INTER_LINEAR) for i in (0, 1))
    out = sample(picture, x, y)
    if outline:
        mask = np.zeros(picture.shape[:2], np.uint8)
        cv2.fillPoly(mask, [np.array(outline, np.int32)], 255)
        out[..., 3] = cv2.remap(mask, x, y, cv2.INTER_LINEAR)
    # Left over from the fit without each point in turn: how far the map is out between the points.
    errors = []
    for i in range(len(points)):
        rest = np.delete(points, i, 0)
        there = RBFInterpolator((rest[:, :2] - rest[:, :2].mean(0)) / rest[:, :2].std(), rest[:, 2:], kernel='thin_plate_spline', smoothing=smoothing)
        dlon, dlat = there(((points[i, :2] - rest[:, :2].mean(0)) / rest[:, :2].std())[None])[0] - points[i, 2:]
        errors.append(math.hypot(dlon * math.cos(math.radians(points[i, 3])), dlat) * 111320)
    print('   left out in turn, metres:', ' '.join(f'{v:.0f}' for v in errors))
    return out


def save(name, picture, quality):
    path = OUT / f'{name}.avif'
    path.parent.mkdir(parents=True, exist_ok=True)
    whole = picture.shape[2] == 3 or picture[..., 3].min() == 255
    image = Image.fromarray(picture[..., :3] if whole else picture)
    image.save(path, quality=quality, speed=4)
    if not name.endswith('today'):
        # For the lists and the frames in the museum, without empty margins. Their shapes are in src/regionStories.js.
        small = image if whole else image.crop(image.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox())
        small = small.copy()
        small.thumbnail((680, 680))
        small.save(OUT / f'{name}-s.avif', quality=48, speed=4)
    print(f'{name} {image.size} {path.stat().st_size / 1e6:.2f} MB')


def satellite(tiles, box, size):
    nx, ny = size
    out = np.zeros((3, ny, nx), np.uint8)
    for name in tiles:
        part = np.zeros_like(out)
        with rasterio.open(S2 + name.replace(name.split('/')[-1], name.split('/')[-1] + '/TCI.tif')) as d:
            reproject(rasterio.band(d, (1, 2, 3)), part, dst_transform=from_bounds(*box, nx, ny), dst_crs='EPSG:4326', resampling=Resampling.cubic)
        empty = out.max(0) == 0
        out[:, empty] = part[:, empty]
    # The pictures of the archive are dark. Lift the middle tones and leave black and white alone.
    return (255 * (out / 255.) ** .8).astype(np.uint8).transpose(1, 2, 0)


def heights(name, region):
    w, s, e, n = region['box']
    nx, ny = grid(region['box'], round(max((e - w) * math.cos(math.radians(s)), n - s) * 3600))
    out = np.zeros((ny, nx), np.float32)
    for lat in range(math.floor(s - .01), math.ceil(n + .01)):
        for lon in range(math.floor(w - .01), math.ceil(e + .01)):
            at = f"Copernicus_DSM_COG_10_{'N' if lat >= 0 else 'S'}{abs(lat):02}_00_{'E' if lon >= 0 else 'W'}{abs(lon):03}_00_DEM"
            with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{at}/{at}.tif') as d:
                part = np.full_like(out, np.nan)
                reproject(rasterio.band(d, 1), part, dst_transform=from_bounds(w, s, e, n, nx, ny), dst_crs='EPSG:4326', dst_nodata=np.nan, resampling=Resampling.bilinear)
                out = np.where(np.isfinite(part), part, out)
    # The radar puts pits into docks and water.
    out = np.maximum(out, -3)
    kind = region['dem']
    out = np.round(out).astype('int16') if kind == 'int16' else np.round(out, 1)
    path = OUT / f'{name}/terrain.tif'
    path.parent.mkdir(parents=True, exist_ok=True)
    with rasterio.open(path, 'w', driver='GTiff', width=nx, height=ny, count=1, dtype=kind, crs='EPSG:4326', transform=from_bounds(w, s, e, n, nx, ny), compress='deflate', predictor=2 if kind == 'int16' else 1, zlevel=9) as d:
        d.write(out, 1)
    print(f'{name} terrain {nx}x{ny}, {out.min()} to {out.max()} m, {path.stat().st_size / 1e6:.2f} MB')


def main():
    args = sys.argv[1:]
    only = args.pop(args.index('--only') + 1) if '--only' in args else None
    cache, *names = [a for a in args if a != '--only']
    for name in names or REGIONS:
        region = REGIONS[name]
        if only in (None, 'terrain'):
            heights(name, region)
        for sheet, ((kind, spec), longest) in region['sheets'].items():
            if only in (None, sheet):
                read = {'usgs': from_usgs, 'ign': from_ign, 'scan': from_scan}[kind]
                save(f'{name}/{sheet}', read(spec, region['box'], grid(region['box'], longest), Path(cache)), 50)
        if only in (None, 'today'):
            save(f'{name}/today', satellite(region['tiles'], region['box'], grid(region['box'], 2000)), 55)


if __name__ == '__main__':
    main()
