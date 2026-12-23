"""Build the detailed terrain of the study regions from Copernicus DEM GLO-30.

Usage: python scripts/research_terrain.py FOLDER [REGION ...]   (needs numpy, rasterio and curl)

FOLDER keeps the downloaded tiles (about 1.2 GB for all regions). Each region covers
exactly the bounds of its overview grid public/research/ID.tif. Writes ID-detail.tif:
band 1 holds the height in quarter metres, band 2 the share of water in sixteenths,
from the water body mask that comes with the elevation model.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import math, subprocess, sys
import numpy as np, rasterio
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject

cache = Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)
out = Path(__file__).resolve().parents[1] / 'public' / 'research'
host = 'https://copernicus-dem-30m.s3.amazonaws.com/'
LONGEST = 3600  # cells, below the texture limit of every WebGL 2 device


def fetch(tile, kind):
    lat, lon = tile
    name = f"Copernicus_DSM_COG_10_{'NS'[lat < 0]}{abs(lat):02d}_00_{'EW'[lon < 0]}{abs(lon):03d}_00_"
    path = cache/(name+kind+'.tif')
    if not path.exists():
        part = path.with_suffix('.part')
        url = f"{host}{name}DEM/{'' if kind == 'DEM' else 'AUXFILES/'}{name}{kind}.tif"
        subprocess.run(['curl', '-sSf', '--retry', '4', '-o', part, url], check=True)
        part.rename(path)
    return path


def build(region):
    with rasterio.open(out/(region+'.tif')) as src: west, south, east, north = src.bounds
    width = (east-west)*111320*math.cos(math.radians((south+north)/2))
    depth = (north-south)*111132
    cell = max(30, max(width, depth)/LONGEST)
    nx, ny = round(width/cell), round(depth/cell)
    grid = from_bounds(west, south, east, north, nx, ny)
    # Tiles are registered on cell centres, so include the neighbours of the outermost cells.
    tiles = [(lat, lon) for lat in range(math.floor(south-.001), math.ceil(north+.001))
             for lon in range(math.floor(west-.001), math.ceil(east+.001))]
    height, water = np.full((ny, nx), np.nan, 'float32'), np.full((ny, nx), np.nan, 'float32')
    for tile in tiles:
        for kind, target in (('DEM', height), ('WBM', water)):
            with rasterio.open(fetch(tile, kind)) as src:
                values = src.read(1).astype('float32')
                if kind == 'WBM': values = np.where(values > 0, 16, 0).astype('float32')
                part = np.full((ny, nx), np.nan, 'float32')
                reproject(values, part, src_transform=src.transform, src_crs=src.crs, dst_transform=grid, dst_crs=4326,
                          dst_nodata=np.nan, resampling=Resampling.average if cell > 45 else Resampling.bilinear)
            known = np.isfinite(part)
            target[known] = part[known]
    if np.isnan(height).any(): sys.exit(region+': gaps in the terrain')
    bands = np.stack([np.round(height*4), np.round(np.nan_to_num(water))]).astype('int16')
    path = out/(region+'-detail.tif')
    with rasterio.open(path, 'w', driver='GTiff', width=nx, height=ny, count=2, dtype='int16', crs=4326, transform=grid, interleave='band',
                       tiled=True, blockxsize=512, blockysize=512, compress='deflate', zlevel=9, predictor=2) as dst:
        dst.write(bands)
        dst.scales = (.25, 1/16)
        dst.update_tags(source='Copernicus DEM GLO-30 (DSM)')
    return f'{region} {nx} x {ny}, {cell:.0f} m, {path.stat().st_size/1e6:.1f} MB'


regions = sys.argv[2:] or sorted(p.stem for p in out.glob('???.tif'))
with ThreadPoolExecutor(3) as pool:
    for line in pool.map(build, regions): print(line, flush=True)
