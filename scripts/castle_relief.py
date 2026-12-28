"""Write the fine ground inside a fortress, for walls and ramparts too sharp for the .dem: python3 scripts/castle_relief.py munkholmen kristiansten

Writes src/castles/rocks/ID.js: heights above the sea on a grid of 1 m, x to the east and z to the south of the `spot` of the castle,
each letter the step from its western neighbour in decimetres, the first of a row from the first of the row above. src/castles/bastion.js
reads it. The source is the open laser survey of Norway (hoydedata.no, Kartverket, CC BY 4.0): the terrain model, and the surface model
where the terrain model leaves out a building that carries earth, such as a rampart with rooms inside.
Needs numpy, rasterio, pyproj, scipy and shapely.
"""
import re
import sys
from pathlib import Path

import numpy as np
import rasterio
import shapely
from pyproj import Transformer
from scipy import ndimage

from castle_survey import NORWAY, window

root = Path(__file__).resolve().parents[1]
LETTERS = '#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}'
ZERO = LETTERS.index('P')
# West and north edge, columns and rows; where the surface counts; [ring, height] of places that both models show wrongly.
RELIEFS = {
    'munkholmen': (-60, -56, 133, 144, [], [[[(-16, -48), (0, -44), (0, -36), (-15, -38)], 10.4]]),
    'kristiansten': (-36, -102, 135, 176, [[(21.5, -62), (28.5, -83.5), (47, -97.5), (55.6, -77), (55.2, -56.4), (94, -47.2), (77, -19), (59, -20.4), (52, -10), (40, -18), (50.6, -31.6), (70, -30), (76, -41), (42.4, -48), (43.6, -73), (35, -74), (27, -54)]], []),
}


def main(names):
    for name in names:
        lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', (root / f'src/castles/{name}.js').read_text()).groups())
        x, y = Transformer.from_crs(4326, 25832, always_xy=True).transform(lon, lat)
        west, north, cols, rows, surface, given = RELIEFS[name]
        east, south = np.meshgrid(west + np.arange(cols), north + np.arange(rows))
        gx, gy = Transformer.from_crs(f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84', 25832, always_xy=True).transform(east, -south)

        def heights(kind):
            with rasterio.open(window(NORWAY.format(kind, 2120), f'{kind.lower()}_no25', x, y)) as data:
                col, row = ~data.transform * (gx, gy)
                band = data.read(1).astype(float)
                # Visitors, guns and posts on a rampart are not ground.
                band = band if kind == 'DTM' else ndimage.gaussian_filter(ndimage.grey_opening(band, size=13), 1.5)
                return band[np.floor(row).astype(int), np.floor(col).astype(int)]
        out, top = heights('DTM'), heights('DOM')
        for ring in surface:
            out = np.where(shapely.contains_xy(shapely.Polygon(ring), east, south), top, out)
        for ring, high in given:
            out = np.where(shapely.contains_xy(shapely.Polygon(ring), east, south), high, out)
        out, text, first = np.round(out * 10).astype(int), [], 0
        for row in out:
            line, last = '', first
            for i, v in enumerate(row):
                step = int(np.clip(v - last, -ZERO, len(LETTERS) - 1 - ZERO))
                last += step
                line += LETTERS[step + ZERO]
                if not i:
                    first = last
            text.append(line)
        (root / f'src/castles/rocks/{name}.js').write_text(
            f'// Written by scripts/castle_relief.py from the laser survey of Kartverket, hoydedata.no, CC BY 4.0. See there for the order of the letters.\nexport default {{west:{west},north:{north},cols:{cols},rows:`{chr(10).join(text)}`}}\n')
        print(name, out.min() / 10, out.max() / 10, len(text) * cols, 'letters')


if __name__ == '__main__':
    main(sys.argv[1:])
