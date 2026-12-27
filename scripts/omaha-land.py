"""Heights and painted ground of Omaha Beach for its 3D view: python3 scripts/omaha-land.py [folder for the downloads]

Writes public/battles/omaha.dem and omaha-ground.webp, and the water into omaha-land.webp, so run it after battle-land.py and dday.py.
Everything is fetched from data.geopf.fr (IGN, Licence Ouverte): the bare ground measured by laser (ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES)
and the air photo of 1950-1965 (ORTHOIMAGERY.ORTHOPHOTOS.1950-1965), whose hedgerows and fields are still those of the war.
The photo is grey, its colours here are invented. The American cemetery, the airstrip of June 1944 and the wrecks on the beach are painted over.
Needs numpy, scipy and Pillow.
"""
import io
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import binary_opening, distance_transform_edt, gaussian_filter, label, map_coordinates
sys.path.insert(0, str(Path(__file__).resolve().parent))
from dday import OUT, box

NX, NY, TW, TH = 2400, 1600, 600, 400
WEST, EAST, NORTH, SOUTH, *_ = box('omaha')


def fetch(layer, style, form):
    def tile(cell):
        i, j = cell
        lon, lat = (lambda c: WEST + (EAST - WEST) * c / NX), (lambda r: NORTH - (NORTH - SOUTH) * r / NY)
        ask = dict(SERVICE='WMS', VERSION='1.3.0', REQUEST='GetMap', LAYERS=layer, STYLES=style, CRS='EPSG:4326', WIDTH=TW, HEIGHT=TH, FORMAT=form,
                   BBOX=f'{lat(j + TH)},{lon(i)},{lat(j)},{lon(i + TW)}')
        for turn in range(4):
            try:
                return urllib.request.urlopen('https://data.geopf.fr/wms-r/wms?' + urllib.parse.urlencode(ask), timeout=40).read()
            except OSError:
                if turn == 3:
                    raise
    cells = [(i, j) for j in range(0, NY, TH) for i in range(0, NX, TW)]
    sheet = np.zeros((NY, NX), np.float32)
    with ThreadPoolExecutor(6) as pool:
        for (i, j), data in zip(cells, pool.map(tile, cells)):
            part = np.frombuffer(data, '<f4').reshape(TH, TW) if 'bil' in form else np.asarray(Image.open(io.BytesIO(data)).convert('L'), np.float32)
            sheet[j:j + TH, i:i + TW] = part
    return sheet


def kept(folder, name, *ask):
    file = folder / f'{name}.npy'
    if not file.exists():
        np.save(file, fetch(*ask))
    return np.load(file)


def ramp(value, *steps):
    at = [s[0] for s in steps]
    return np.stack([np.interp(value, at, [s[1][k] for s in steps]) for k in range(3)], -1)


def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    z = kept(folder, 'ground', 'ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES', '', 'image/x-bil;bits=32')
    photo = kept(folder, 'photo', 'ORTHOIMAGERY.ORTHOPHOTOS.1950-1965', 'BDORTHOHISTORIQUE', 'image/png')
    z = np.where(z < -50, -2, z)
    # Heights for the grid of the 3D view, first and last points on the edges of the plan
    nx, ny = 480, 320
    rows, columns = np.meshgrid(np.linspace(0, NY - 1, ny), np.linspace(0, NX - 1, nx), indexing='ij')
    grid = map_coordinates(gaussian_filter(np.maximum(z, 0), 1.6), [rows, columns], order=1)
    np.round(grid * 10).astype('<i2').tofile(OUT / 'omaha.dem')
    # The sea of the first landings, at low water; only what hangs together with it in the north
    water = z < .3
    marks, _ = label(binary_opening(water, iterations=2))
    water = marks == marks[40, NX - 40]
    # On D-Day the sea stood about 300 yards from the high-water line at low tide, farther out than when the ground was measured
    water = distance_transform_edt(water) > 44
    low = label(z < 4.8)[0]
    beach = (low == low[40, NX - 40]) & ~water
    # Not the wet ground behind the shingle: the beach is what lies nearer to the sea than 95 points
    beach &= distance_transform_edt(~water) < 95
    beach = gaussian_filter(beach.astype(np.float32), 1.5) > .5

    def cover(x0, y0, x1, y1, fx, fy):
        """Lays another piece of the photo over a place, with soft edges."""
        soft = np.zeros_like(photo)
        soft[y0:y1, x0:x1] = 1
        soft = gaussian_filter(soft, 5)[y0 - 12:y1 + 12, x0 - 12:x1 + 12]
        h, w = soft.shape
        here = photo[y0 - 12:y1 + 12, x0 - 12:x1 + 12][:h, :w]
        soft = soft[:here.shape[0]]
        here += (photo[fy:fy + here.shape[0], fx:fx + w] - here) * soft
    cover(1372, 884, 1468, 1000, 1150, 722)
    cover(1780, 1450, 2130, NY, 900, 1438)
    tone = gaussian_filter(photo, .6)
    calm = gaussian_filter(np.where(beach, tone, 150), 22)
    sand = np.clip(np.where(tone < calm - 26, calm, tone), 60, 215)
    land = ramp(tone, (30, (40, 50, 28)), (70, (60, 78, 37)), (96, (84, 108, 50)), (116, (112, 134, 64)), (136, (150, 150, 82)), (165, (190, 170, 106)), (235, (212, 198, 158)))
    shore = ramp(sand, (60, (120, 103, 76)), (130, (172, 152, 114)), (215, (214, 196, 158)))
    k = gaussian_filter((beach | water).astype(np.float32), 1.6)[..., None]
    out = land * (1 - k) + shore * k
    # Under water only wet sand, so that the edges of the air photos don't show
    k = gaussian_filter((distance_transform_edt(water) > 30).astype(np.float32), 12)[..., None]
    out += (np.array([150, 131, 98]) - out) * k
    # The shingle bank, a grey strip along the high-water line
    edge = distance_transform_edt(beach | water)
    bank = np.exp(-((edge - 4) / 3.2) ** 2) * beach
    speck = np.random.default_rng(6).normal(0, 13, bank.shape)
    out += ((np.array([139, 136, 128]) + speck[..., None]) - out) * (bank * .85)[..., None]
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(OUT / 'omaha-ground.webp', quality=58, method=6)
    old = np.asarray(Image.open(OUT / 'omaha-land.webp').convert('RGB')).copy()
    size = (old.shape[1], old.shape[0])
    old[..., 2] = np.asarray(Image.fromarray((gaussian_filter(water.astype(np.float32), 2.5) * 255).astype(np.uint8)).resize(size, Image.BOX))
    for c in (0, 1):
        old[..., c][old[..., 2] > 40] = 0
    Image.fromarray(old).save(OUT / 'omaha-land.webp', lossless=True, quality=100, method=6)
    # The high-water line, for the obstacles in scenes.js
    line = []
    for x in range(560, NX, 160):
        ys = np.nonzero(beach[:, x])[0]
        if len(ys):
            line.append([x // 2, int(ys[-1]) // 2])
    print('high water', line, 'highest', grid.max(), 'ground', (OUT / 'omaha-ground.webp').stat().st_size, 'heights', (OUT / 'omaha.dem').stat().st_size)


if __name__ == '__main__':
    main(Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/omaha'))
