"""Read what the Czech survey knows of the houses of Prague: python3 scripts/prague_survey.py SOURCES

All from https://ags.cuzk.gov.cz (ČÚZK, CC BY 4.0). The register of buildings (RÚIAN) gives the outline of each and, for three out of four, the
year it was finished: 1919 stands there for all that is older, and 1945 for the years between the wars. The model of the surface (DMP) less
that of the bare ground (DMR 5G) gives the heights. Writes to SOURCES
  prague_houses.json  [year or null, code of the part of the city, rings in degrees] of each building
  prague_rise.npy     heights above the ground in quarter metres, two squares to a metre, on the ground of src/prague3d.js from its north-west corner
  prague_roof.npy     red, green and blue of the aerial picture on the same ground, one square to a metre
The tiles are kept in SOURCES/cz; scripts/city3d.py reads the ground from them. Needs numpy, scipy, rasterio and pyproj.
"""
import json
import math
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np
from pyproj import Transformer

SERVER = 'https://ags.cuzk.gov.cz/'
BOX = 14.383, 50.0605, 14.4545, 50.0985
EAST, NORTH = range(-746000, -740000, 1000), range(-1046400, -1040400, 1000)
METRE = 111195


def ask(path, **query):
    for i in range(6):
        try:
            return urllib.request.urlopen(f'{SERVER}{path}?{urllib.parse.urlencode(query)}', timeout=120).read()
        except OSError as error:
            if i == 5:
                raise error


def model(sources, name, size):
    """One of the two height models as a whole, `size` squares to a kilometre. Its first row lies in the north."""
    import rasterio
    folder = Path(sources) / 'cz'
    folder.mkdir(exist_ok=True)
    whole = np.zeros((len(NORTH) * size, len(EAST) * size), 'f4')

    def tile(place):
        i, j = place
        file = folder / f'{name}_{EAST[i]}_{NORTH[j]}.tif'
        if not file.exists():
            file.write_bytes(ask(f'arcgis2/rest/services/{name}/ImageServer/exportImage', bbox=f'{EAST[i]},{NORTH[j]},{EAST[i] + 1000},{NORTH[j] + 1000}',
                                 bboxSR=5514, imageSR=5514, size=f'{size},{size}', format='tiff', pixelType='F32', f='image'))
        with rasterio.open(file) as data:
            whole[(len(NORTH) - 1 - j) * size:(len(NORTH) - j) * size, i * size:(i + 1) * size] = data.read(1)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(tile, [(i, j) for i in range(len(EAST)) for j in range(len(NORTH))]))
    return whole


def picture(sources, lon, lat):
    """The colours of the aerial picture (ORTOFOTO), four pixels to a metre there, at places in rows."""
    from PIL import Image
    x, y = Transformer.from_crs(4326, 5514, always_xy=True).transform(lon, lat)
    out = np.zeros((*x.shape, 3), 'u1')

    def tile(place):
        e, n = place
        file = Path(sources) / 'cz' / f'dop_{e}_{n}.jpg'
        if not file.exists():
            file.write_bytes(ask('arcgis1/rest/services/ORTOFOTO/MapServer/export', bbox=f'{e},{n},{e + 1000},{n + 1000}', bboxSR=5514, imageSR=5514, size='4000,4000', format='jpg', f='image'))
        colours = np.asarray(Image.open(file).convert('RGB').reduce(4))
        here = (x >= e) & (x < e + 1000) & (y >= n) & (y < n + 1000)
        out[here] = colours[(n + 999.99 - y[here]).astype(int), (x[here] - e).astype(int)]
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(tile, [(e, n) for e in EAST for n in NORTH]))
    return out


def on(whole, size, lon, lat, order=1):
    """Its heights at some places."""
    from scipy import ndimage
    x, y = Transformer.from_crs(4326, 5514, always_xy=True).transform(np.asarray(lon), np.asarray(lat))
    return ndimage.map_coordinates(whole, [(NORTH[-1] + 1000 - y) * size / 1000 - .5, (x - EAST[0]) * size / 1000 - .5], order=order, mode='nearest')


def buildings():
    def part(place):
        a, b = place
        text = ask('arcgis/rest/services/RUIAN/MapServer/3/query', geometry=f'{a},{b},{a + 760},{b + 760}', geometryType='esriGeometryEnvelope', inSR=5514, outSR=4326,
                   outFields='kod,dokonceni,castobce', returnGeometry='true', geometryPrecision=7, f='json')
        return json.loads(text)['features']
    found = {}
    with ThreadPoolExecutor(4) as pool:
        for features in pool.map(part, [(a, b) for a in range(EAST[0], EAST[-1] + 1000, 750) for b in range(NORTH[0], NORTH[-1] + 1000, 750)]):
            for f in features:
                a, when = f['attributes'], f['attributes']['dokonceni']
                found[a['kod']] = [when and (datetime(1970, 1, 1) + timedelta(milliseconds=when)).year, a['castobce'], f['geometry']['rings']]
    return [found[k] for k in sorted(found)]


if __name__ == '__main__':
    sources = Path(sys.argv[1])
    west, south, east, north = BOX
    houses = [h for h in buildings() if west < h[2][0][0][0] < east and south < h[2][0][0][1] < north]
    (sources / 'prague_houses.json').write_text(json.dumps(houses, separators=(',', ':')))
    surface, ground = model(sources, 'dmp', 2000), model(sources, 'dmr5g', 500)
    wide = int(2 * (east - west) * METRE * math.cos(math.radians((south + north) / 2)))
    lon, lats = west + (np.arange(wide) + .5) / wide * (east - west), np.arange(north, south, -.5 / METRE)
    rise = np.zeros((len(lats), wide), 'u1')
    for i in range(0, len(lats), 500):
        x, y = np.meshgrid(lon, lats[i:i + 500])
        rise[i:i + 500] = np.clip((on(surface, 2000, x, y, 0) - on(ground, 500, x, y)) * 4, 0, 255)
    np.save(sources / 'prague_rise.npy', rise)
    np.save(sources / 'prague_roof.npy', picture(sources, *np.meshgrid(lon[::2], lats[::2])))
    print(len(houses), 'buildings,', sum(h[0] is not None for h in houses), 'with a year;', rise.shape, 'squares')
