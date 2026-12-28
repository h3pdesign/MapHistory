"""Bring all measured houses of an old town to the 3D castles: python3 scripts/castle_oldtown.py potsdamtown

Run scripts/castle_land.py first. Like scripts/castle_survey.py this adds the fine ground and the bodies of the houses to
public/castles/<town>.dem, but for every house whose middle lies in a ring, however long it is, not only within 250 metres. So
that the numbers still fit, places are kept in parts of a metre that `unit` in src/castles/<town>.js names (50 are 2 centimetres).
The colour of each roof comes from the aerial picture. Waters, trees and ways are left empty: the town lies in a region
(scripts/castle_region.py), which has them.

Sources: as in scripts/castle_survey.py, the office from `office` in the town's file. Needs the same modules.
"""
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
import shapely
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.windows import Window
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

import castle_survey as survey

# The ring around each old town, x to the east and z to the south in metres from its spot, and the places of houses left out.
TOWNS = {'potsdamtown': [(-590, -265), (-415, -300), (-180, -385), (-10, -465), (95, -530), (410, -575), (455, -345), (330, -285), (460, -230),
                         (465, -105), (620, -40), (550, 30), (412, 60), (412, 150), (270, 182), (250, 282), (340, 280), (412, 342), (512, 390),
                         (500, 430), (430, 562), (220, 575), (205, 500), (50, 470), (40, 460), (-120, 440), (-220, 425), (-210, 365), (-255, 410),
                         (-350, 392), (-405, 370), (-385, 252), (-550, 262), (-600, 50)]}


def bodies(file):
    """All bodies of a tile, wherever they lie."""
    return survey.buildings([file], 0, 0, float('inf'))


def colours(shapes, files, zone, here):
    """The colour of each roof from above, 5 bits each for red, green and blue as in scripts/castle_survey.py, 0 where no picture is."""
    grid, out = Transformer.from_crs(here, zone, always_xy=True), [0] * len(shapes)
    for file in files:
        with rasterio.open(file) as data:
            for i, shape in enumerate(shapes):
                area = shapely.transform(shape.buffer(-1.2) if shape.buffer(-1.2).area > 9 else shape, lambda a, b: grid.transform(a, -b), interleaved=False)
                size, area = area.area, area.intersection(box(*data.bounds))
                if out[i] or area.area < max(size * .4, .1):
                    continue
                west, south, east, north = area.bounds
                (left, high), (right, low) = ~data.transform * (west, north), ~data.transform * (east, south)
                view = Window(int(left), int(high), int(right - left) + 1, int(low - high) + 1)
                seen = data.read([1, 2, 3], window=view)
                inside = rasterize([area], seen.shape[1:], transform=data.window_transform(view)).astype(bool)
                if inside.any():
                    r, g, b = (int(v) >> 3 for v in np.median(seen[:, inside], axis=1))
                    out[i] = r << 10 | g << 5 | b
    return out


def main(name):
    text = (survey.root / f'src/castles/{name}.js').read_text()
    lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text).groups())
    zero, unit = float(re.search(r'zero:([-\d.]+)', text)[1]), int(re.search(r'unit:(\d+)', text)[1])
    zone, houses, land, _, picture = survey.OFFICES[re.search(r"office:'(\w+)'", text)[1]]
    here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
    local, grid = Transformer.from_crs(zone, here, always_xy=True), Transformer.from_crs(here, zone, always_xy=True)
    x, y = Transformer.from_crs(4326, zone, always_xy=True).transform(lon, lat)
    ring = Polygon(TOWNS[name])
    side = (np.arange(survey.CLOSE) - (survey.CLOSE - 1) / 2) * survey.STEP
    east, south = np.meshgrid(side, side)
    gx, gy = grid.transform(east, -south)
    close = np.full(gx.shape, np.nan)
    for file in land(x, y):
        with rasterio.open(file) as data:
            band = data.read(1, masked=True).astype(float).filled(np.nan)
            col, row = (np.floor(v).astype(int) for v in ~data.transform * (gx, gy))
            good = (col >= 0) & (row >= 0) & (col < data.width) & (row < data.height)
            close[good] = band[row[good], col[good]]
    assert np.isfinite(close).all(), 'the terrain model leaves holes'
    out = list(np.diff(np.round(close.ravel() * 10).astype(int), prepend=0))
    with ProcessPoolExecutor(4) as crew:
        found = [b for some in crew.map(bodies, sorted(set(houses(x, y, 700)))) for b in some]
    kept = []
    for faces in found:
        flat = [[(kind, [[(*(v * s for v, s in zip(local.transform(*p[:2]), (1, -1))), p[2] - zero) for p in r] for r in rings]) for kind, rings in faces]][0]
        points = [p for _, rings in flat for p in rings[0]]
        mid = np.mean([p[:2] for p in points], axis=0)
        ground = sum(Polygon([p[:2] for p in rings[0]]).area for kind, rings in flat if kind == 2 and len(rings[0]) > 2)
        tall = max(p[2] for p in points) - min(p[2] for p in points)
        # Sheds and low annexes in the yards stay away.
        if ring.contains(Point(*mid)) and not (ground < 20 or ground < 70 and tall < 5.5):
            kept.append(flat)
    out.append(len(kept))
    for faces in kept:
        points, body = {}, []
        for kind, rings in faces:
            body += [kind, len(rings)]
            for r in rings:
                body += [len(r), *(points.setdefault(tuple(round(v * unit) for v in p), len(points)) for p in r)]
        out += [len(points), len(faces), *(v for p in points for v in p), *body]
    feet = [unary_union([Polygon([p[:2] for p in rings[0]]).buffer(0) for kind, rings in faces if kind == 2 and len(rings[0]) > 2]) for faces in kept]
    out += colours(feet, sorted({f for a in (-400, 0, 400) for b in (-400, 0, 400) for f in picture(x + a, y + b)}), zone, here)
    # No areas, streams and trees, and no way in any row.
    out += [0] * (3 + survey.PAVED)
    assert max(map(abs, out)) < 32768, 'too far from the middle'
    file = survey.root / f'public/castles/{name}.dem'
    np.concatenate([np.fromfile(file, '<i2')[:survey.HEAD], np.array(out, '<i2')]).astype('<i2').tofile(file)
    print(name, len(kept), 'bodies', file.stat().st_size // 1024, 'KB, ground in the middle', close[survey.CLOSE // 2, survey.CLOSE // 2])


if __name__ == '__main__':
    main(sys.argv[1])
