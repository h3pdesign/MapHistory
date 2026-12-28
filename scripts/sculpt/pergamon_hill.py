"""The castle hill of Pergamon around the Great Altar, for src/sculptures/pergamonHill.js: python3 scripts/sculpt/pergamon_hill.py FOLDER

Writes public/art/models/pergamon-hill.bin, all as little-endian 16-bit numbers: NEAR x NEAR heights every 10 m and FAR x FAR every 150 m,
in decimetres above the ground of the altar, row by row from east to west and in a row from north to south; then the number of ruined
walls, and for each its number of points and the points (x, z) in decimetres. x runs to the south and z to the west, as in the model of the altar, whose
foundations give the middle and the direction.

Sources: Terrain Tiles on AWS (https://registry.opendata.aws/terrain-tiles/, here SRTM), a smooth picture of the hill without its terraces;
walls that stand or are marked on the ground: OpenStreetMap, ODbL, as infrastructure.txt from Overture Maps in FOLDER, a line for each with
type|name|subtype|class|WKT, inside 27.1785 to 27.1895 E and 39.1275 to 39.1375 N.
"""
import io
import math
import sys
import urllib.request
from pathlib import Path

import numpy as np
import shapely
from PIL import Image

LON, LAT = 27.1838925, 39.1308125
TURN = math.radians(3.6)
NEAR, FAR = 81, 61
EAST, NORTH = 111320 * math.cos(math.radians(LAT)), 111030


def heights(x, z, zoom):
    """Metres above the sea at points of the model."""
    e, n = -z * math.cos(TURN) - x * math.sin(TURN), -x * math.cos(TURN) + z * math.sin(TURN)
    lon, lat = LON + e / EAST, np.radians(LAT + n / NORTH)
    size = 256 * 2 ** zoom
    u, v = (lon + 180) / 360 * size - .5, (1 - np.arcsinh(np.tan(lat)) / math.pi) / 2 * size - .5
    a, b, c, d = int(u.min() // 256), int(v.min() // 256), int((u.max() + 1) // 256), int((v.max() + 1) // 256)
    rows = []
    for j in range(b, d + 1):
        row = []
        for i in range(a, c + 1):
            data = urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{zoom}/{i}/{j}.png', timeout=60).read()
            row.append(np.array(Image.open(io.BytesIO(data)).convert('RGB')).astype(float) @ [256, 1, 1 / 256] - 32768)
        rows.append(np.hstack(row))
    grid = np.vstack(rows)
    u, v = u - a * 256, v - b * 256
    i, j = u.astype(int), v.astype(int)
    s, t = u - i, v - j
    return (grid[j, i] * (1 - s) + grid[j, i + 1] * s) * (1 - t) + (grid[j + 1, i] * (1 - s) + grid[j + 1, i + 1] * s) * t


def square(count, step, zoom):
    line = (np.arange(count) - (count - 1) / 2) * step
    z, x = np.meshgrid(line, line, indexing='ij')
    return heights(x, z, zoom)


if __name__ == '__main__':
    near, far = square(NEAR, 10, 15), square(FAR, 150, 12)
    middle = NEAR // 2
    ground = near[middle - 1:middle + 2, middle - 1:middle + 2].mean()
    out = [np.round((near - ground) * 10).ravel(), np.round((far - ground) * 10).ravel()]
    walls = []
    for line in open(Path(sys.argv[1]) / 'infrastructure.txt', encoding='utf-8'):
        *_, subtype, kind, wkt = line.rstrip('\n').split('|')
        if subtype != 'barrier' or kind == 'fence':
            continue
        points = np.array(shapely.from_wkt(wkt).coords)
        e, n = (points[:, 0] - LON) * EAST, (points[:, 1] - LAT) * NORTH
        x, z = -n * math.cos(TURN) - e * math.sin(TURN), -e * math.cos(TURN) + n * math.sin(TURN)
        if max(abs(x).max(), abs(z).max()) < 390:
            walls.append(np.stack([x, z], 1))
    out.append([len(walls)])
    for wall in walls:
        out += [[len(wall)], np.round(wall * 10).ravel()]
    data = np.concatenate(out).astype('<i2').tobytes()
    file = Path(__file__).resolve().parents[2] / 'public/art/models/pergamon-hill.bin'
    file.write_bytes(data)
    print(round(ground, 1), 'm above the sea,', len(walls), 'walls,', len(data) // 1024, 'KB')
