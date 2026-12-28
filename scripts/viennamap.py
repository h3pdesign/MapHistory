"""Measure the houses, trees and ground of Vienna for its 3D view: python3 scripts/viennamap.py SOURCES

Reads SOURCES/vienna_building.parquet and vienna_segment.parquet (Overture Maps 2026-12-16.0, from OpenStreetMap, ODbL; the box
16.292,48.170,16.420,48.236) and the laser scan of the Federal Office of Metrology and Surveying (BEV), ground and surface of one metre,
https://data.bev.gv.at, stand 15 September 2025, CC BY 4.0. It is read in part and kept as SOURCES/vienna_dtm.npy and vienna_dsm.npy.

Most streets of Vienna still run as in 1900, and most of its houses still stand. So each house of today gets its outline and the measured
height of its walls and roof, but not what is higher than the building code once allowed, nor whole quarters that came later (LATER).
What stood on the same plot before is derived: see quarter(). When a single house was built is not known here; the years are drawn by lot
from those in which its quarter grew.
Writes SOURCES/vienna_houses.json for scripts/cityhouses.py:
  houses  [lon, lat, direction east, direction south, length, width, height of the walls, first year, last year or null, rise of the
          roof or null, how well known: 0 measured, 1 outline of today and height estimated, 2 an earlier house on the same plot]
  crowns  the trees of today in the old parks: [lon, lat, height]
Needs numpy, scipy, opencv, rasterio, pyarrow, pyproj and Shapely. Takes about three minutes.
"""
import json
import math
import multiprocessing
import sys
from pathlib import Path

import cv2
import numpy as np
import pyarrow.parquet as pq
import rasterio
import shapely
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.windows import from_bounds
from scipy import ndimage
from scipy.interpolate import RegularGridInterpolator
from shapely import affinity
from shapely.geometry import Polygon

from berlin1910 import bodies, solid

SOURCES = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
# The box is that of `ground` in src/vienna3d.js. The grid counts metres from its north-western corner.
WEST, SOUTH, EAST, NORTH = 16.300, 48.1745, 16.4075, 48.2285
METRES = 111195
LON, LAT = (WEST + EAST) / 2, (SOUTH + NORTH) / 2
K = math.cos(math.radians(LAT)) * METRES
X1, Z1 = (EAST - LON) * K, (NORTH - LAT) * METRES
WIDE, HIGH = int(2 * X1), int(2 * Z1)
SCAN = '/vsicurl/https://data.bev.gv.at/download/ALS/{0}/20250915/ALS_{0}_CRS3035RES50000mN{1}E{2}.tif'
FIRST, LAST = 1700, 1938


def points(text):
    return [tuple(map(float, p.split(','))) for p in text.split()]


def flat(shape):
    """Degrees to metres from the middle, x to the east and z to the south."""
    return affinity.affine_transform(shape, [K, 0, 0, -METRES, -LON * K, LAT * METRES])


def area(text):
    shape = flat(Polygon(points(text)))
    shapely.prepare(shape)
    return shape


# The city within its walls, the open ground before them, the island across the canal, and the line of 1704 around the suburbs.
CORE = area('16.3628,48.2133 16.3618,48.2118 16.3612,48.2098 16.3635,48.2068 16.3680,48.2045 16.3705,48.2037 16.3740,48.2037 16.3768,48.2058 16.3790,48.2078 16.3795,48.2105 16.3785,48.2120 16.3762,48.2122 16.3735,48.2130 16.3690,48.2155 16.3655,48.2155 16.3630,48.2140')
GLACIS = area('16.3572,48.2188 16.3556,48.2145 16.3556,48.2058 16.3570,48.2025 16.3610,48.2003 16.3690,48.1992 16.3765,48.1995 16.3830,48.2040 16.3860,48.2085 16.3862,48.2117 16.3795,48.2119 16.3760,48.2128 16.3738,48.2141 16.3705,48.2176 16.3690,48.2203 16.3640,48.2197')
ISLAND = area('16.3785,48.2122 16.3850,48.2127 16.3920,48.2130 16.3900,48.2175 16.3830,48.2210 16.3760,48.2260 16.3700,48.2250 16.3705,48.2200 16.3740,48.2145')
LINE = area('16.3590,48.2320 16.3510,48.2265 16.3435,48.2195 16.3385,48.2080 16.3375,48.1960 16.3420,48.1870 16.3560,48.1820 16.3700,48.1815 16.3800,48.1830 16.3960,48.1840 16.4050,48.1880 16.4080,48.1950 16.3990,48.2060 16.3930,48.2120 16.3850,48.2118 16.3785,48.2122 16.3690,48.2155 16.3680,48.2230')
# Old streets out of the city, along which the suburbs began, and the villages before the line: a point and its reach in metres.
ROADS = ['Mariahilfer Straße', 'Landstraßer Hauptstraße', 'Wiedner Hauptstraße', 'Währinger Straße', 'Lerchenfelder Straße', 'Josefstädter Straße', 'Alser Straße', 'Burggasse', 'Neustiftgasse', 'Ungargasse', 'Rennweg',
         'Margaretenstraße', 'Gumpendorfer Straße', 'Taborstraße', 'Praterstraße', 'Liechtensteinstraße', 'Favoritenstraße', 'Rechte Wienzeile', 'Schönbrunner Straße', 'Piaristengasse', 'Lange Gasse', 'Spittelberggasse', 'Lazarettgasse', 'Erdbergstraße']
VILLAGES = [(16.3055, 48.1885, 330), (16.3015, 48.1870, 260), (16.3290, 48.1855, 260), (16.3400, 48.1800, 200), (16.3270, 48.1925, 230), (16.3330, 48.1945, 230), (16.3180, 48.1985, 200), (16.3290, 48.2180, 260), (16.3230, 48.2130, 230), (16.3370, 48.2265, 230)]
# What was built after 1938 on railway yards, barracks and gardens: the general hospital, the quarters at the main station and on the
# grounds of the northern stations, the offices on the canal, the hall over the Franz-Josefs station.
LATER = [area(t) for t in (
    '16.3435,48.2222 16.3500,48.2222 16.3510,48.2190 16.3440,48.2183', '16.3715,48.1870 16.3790,48.1888 16.3850,48.1855 16.3890,48.1800 16.3950,48.1745 16.3760,48.1745 16.3700,48.1815',
    '16.3870,48.2285 16.4075,48.2285 16.4075,48.2240 16.3985,48.2205 16.3925,48.2200 16.3890,48.2230', '16.3790,48.2285 16.3870,48.2285 16.3865,48.2240 16.3810,48.2240',
    '16.3590,48.2285 16.3625,48.2285 16.3625,48.2235 16.3605,48.2235', '16.3840,48.2110 16.3880,48.2115 16.3870,48.2040 16.3835,48.2035', '16.3385,48.1985 16.3370,48.1965 16.3230,48.1915 16.3220,48.1925')]
# Parks whose trees of today stand for those of old.
PARKS = [area(t) for t in (
    '16.3000,48.1870 16.3125,48.1835 16.3210,48.1815 16.3185,48.1745 16.3000,48.1745', '16.3700,48.2275 16.3745,48.2285 16.3830,48.2285 16.3805,48.2215 16.3760,48.2225', '16.3960,48.2160 16.4075,48.2130 16.4075,48.2040 16.3960,48.2100',
    '16.3785,48.1975 16.3860,48.1925 16.3835,48.1895 16.3795,48.1910 16.3765,48.1965', '16.3760,48.2065 16.3815,48.2065 16.3800,48.2015 16.3765,48.2020', '16.3595,48.2095 16.3640,48.2095 16.3635,48.2060 16.3595,48.2065',
    '16.3640,48.2055 16.3685,48.2045 16.3670,48.2030 16.3640,48.2035', '16.3575,48.2125 16.3612,48.2125 16.3612,48.2090 16.3575,48.2090', '16.3580,48.2245 16.3612,48.2245 16.3612,48.2215 16.3580,48.2215', '16.3595,48.2060 16.3630,48.2050 16.3615,48.2030 16.3585,48.2045',
    '16.3600,48.2175 16.3615,48.2150 16.3580,48.2135 16.3570,48.2160', '16.3690,48.2010 16.3735,48.2010 16.3735,48.1985 16.3690,48.1985', '16.3480,48.1985 16.3535,48.1985 16.3535,48.1965 16.3480,48.1965')]


def scan(kind):
    """The laser scan on the grid of the city."""
    file = SOURCES / f'vienna_{kind.lower()}.npy'
    if file.exists():
        return np.load(file)
    to = Transformer.from_crs(4326, 3035, always_xy=True)
    gx, gz = np.arange(0, WIDE + 50, 50), np.arange(0, HIGH + 50, 50)
    a, b = np.meshgrid(gx, gz)
    east, north = to.transform(LON + (a + .5 - X1) / K, LAT - (b + .5 - Z1) / METRES)
    # The tiles of 50 kilometres meet elsewhere.
    with rasterio.open(SCAN.format(kind, 2800000, 4750000)) as data:
        window = from_bounds(int(east.min()) - 9, int(north.min()) - 9, int(east.max()) + 9, int(north.max()) + 9, data.transform).round_offsets().round_lengths()
        whole, place = data.read(1, window=window), data.window_transform(window)
    spots = np.stack(np.meshgrid(np.arange(HIGH), np.arange(WIDE), indexing='ij'), -1).reshape(-1, 2)
    column, row = ((RegularGridInterpolator((gz, gx), v)(spots).reshape(HIGH, WIDE)).astype('f4') for v in ((east - place.c) / place.a - .5, (north - place.f) / place.e - .5))
    out = cv2.remap(whole, column, row, cv2.INTER_LINEAR).astype('f4')
    np.save(file, out)
    return out


def quarter(at, spread, luck, roads, rough):
    """Where a house stands, and when its ground was first built on: (quarter, year)."""
    if CORE.contains(at):
        return 'core', 1300
    if GLACIS.contains(at) and not ISLAND.contains(at):
        return 'ring', 1862 + int(spread * 22)
    if ISLAND.contains(at):
        return 'suburb', 1684 if luck < .6 else 1700 + int(spread * 120)
    if LINE.contains(at):
        # The suburbs began along the old roads. Gardens and vineyards behind them filled up until about 1850.
        near = min(1, roads.distance(at) / 330)
        return 'suburb', int(1690 + 150 * np.clip(near * .75 + rough * .22 + spread * .2, 0, 1))
    if any(math.hypot(at.x - (x - LON) * K, at.y - (LAT - y) * METRES) < reach for x, y, reach in VILLAGES):
        return 'village', 1690 + int(spread * 90)
    return 'outer', int(1850 + 45 * np.clip(.5 + rough * .3 + (spread - .5) * .5, 0, 1))


def main():
    ground, surface = scan('DTM'), scan('DSM')
    tall = surface - ground
    # Outlines of houses, without roofs over yards, sheds and halls of today.
    skip = {'roof', 'parking', 'kiosk', 'hut', 'shed', 'garages', 'carport', 'allotment_house', 'greenhouse', 'service', 'stadium', 'grandstand', 'supermarket', 'sports_hall', 'transportation', 'tent', 'container', 'silo', 'storage_tank'}
    rows = []
    for row in pq.read_table(SOURCES / 'vienna_building.parquet').to_pylist():
        shape = shapely.from_wkb(row['geometry'])
        if 'Polygon' not in shape.geom_type or row['class'] in skip:
            continue
        shape = shapely.make_valid(flat(shape))
        at = shape.representative_point()
        if shape.area > 45 and abs(at.x) < X1 - 45 and abs(at.y) < Z1 - 45 and not any(a.contains(at) for a in LATER):
            rows.append((row['id'], row['class'], shape, at))
    rows.sort(key=lambda r: r[0])
    # Free ground within some metres of a roadway is street.
    place = [1, 0, -X1, 0, 1, -Z1]
    built = rasterize([r[2] for r in rows], out_shape=(HIGH, WIDE), transform=place, dtype='uint8').astype(bool)
    ways, old = [], []
    for row in pq.read_table(SOURCES / 'vienna_segment.parquet').to_pylist():
        name = (row['names'] or {}).get('primary')
        if row['class'] in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian', 'trunk'):
            way = flat(shapely.from_wkb(row['geometry']))
            ways.append(way.buffer(15))
            if name in ROADS:
                old.append(way)
    street = rasterize(ways, out_shape=(HIGH, WIDE), transform=place, dtype='uint8').astype(bool) & ~built
    old = shapely.union_all(old)
    print(len(rows), 'outlines', flush=True)
    jobs = []
    for _, kind, shape, _ in rows:
        sides = []
        # The frames of berlin1910.py count to the north, so z is turned round.
        turned = affinity.scale(shape, 1, -1, origin=(0, 0))
        for part in solid(turned):
            ring = np.array(shapely.geometry.polygon.orient(part.simplify(.4)).exterior.coords)
            for (ax, ay), (bx, by) in zip(ring, ring[1:]):
                l = math.hypot(bx - ax, by - ay)
                if l < 2.5:
                    continue
                ux, uy, hits = (bx - ax) / l, (by - ay) / l, 0
                for t in (.2, .4, .6, .8):
                    for off in (2, 4):
                        i, j = int(ax + ux * l * t + uy * off + X1), int(-(ay + uy * l * t - ux * off) + Z1)
                        hits += 0 <= i < WIDE and 0 <= j < HIGH and street[j, i]
                if hits > 5:
                    sides.append((ux, uy, l, ax, ay))
        jobs.append(('house', turned, sides))
    with multiprocessing.Pool() as pool:
        cuts = pool.map(bodies, jobs, chunksize=200)

    def measured(x, z, ux, uz, long, broad):
        """The walls and the ridge of a body above the ground beside it."""
        a, b = np.meshgrid(np.arange(-long / 2 + 1, long / 2 - .5, 1.), np.arange(-broad / 2 + 1, broad / 2 - .5, 1.))
        i, j = (x + a * ux - b * uz + X1).astype(int), (z + a * uz + b * ux + Z1).astype(int)
        if not i.size:
            return None
        h = tall[np.clip(j, 0, HIGH - 1), np.clip(i, 0, WIDE - 1)]
        low, high = np.percentile(h, [14, 92])
        return low - .1 * (high - low), high

    random = np.random.default_rng(1857)
    rough = ndimage.gaussian_filter(random.normal(size=(HIGH // 20 + 2, WIDE // 20 + 2)), 6)
    rough /= rough.std()
    houses, count = [], {}
    for (_, kind, shape, at), (_, parts) in zip(rows, cuts):
        spread, luck = random.random(), random.random()
        where, start = quarter(at, spread, luck, old, float(rough[int(at.y + Z1) // 20, int(at.x + X1) // 20]))
        count[where] = count.get(where, 0) + 1
        out = []
        for x, y, ux, uy, l, w, front in parts:
            z, uz = -y, -uy
            if min(l, w) < 2.6 or not front and l * w < 34:
                continue
            out.append((x, z, ux, uz, l, w, front, measured(x, z, ux, uz, l, w)))
        fronts = [b for b in out if b[6] and b[7]] or [b for b in out if b[7]]
        if not fronts:
            continue
        walls = float(np.median([b[7][0] for b in fronts]))
        # No house was higher than 25 metres to its eaves, and none in the suburbs of the 18th century had more than three storeys.
        fits = 3 < walls < 25.5
        again = {'core': (1715, 1775, 1845), 'suburb': (1775, 1825, 1858), 'village': (1790, 1835, 1870)}.get(where)
        again = int(max(start + 12, random.triangular(*again))) if again else None
        stays = again and fits and (where == 'core' and walls < 22 and luck < .5 or where != 'core' and walls < 12.5 and luck < .75)
        now = {'core': (1862, 1890, 1912), 'ring': (1862, 1872, 1890), 'suburb': (1862, 1888, 1912), 'village': (1868, 1892, 1914), 'outer': (1866, 1893, 1914)}[where]
        now = int(max(start + (0 if where == 'ring' else 4), random.triangular(*now)))
        floors = {'core': (3.3 * random.choice([3, 4], p=[.45, .55]), 3.5 * random.choice([4, 5], p=[.6, .4])), 'suburb': (3.1 * random.choice([1, 2], p=[.45, .55]), 3.2 * random.choice([2, 3], p=[.55, .45]))}.get(where, (3.0, 3.1 * random.choice([1, 2])))
        rest = {'core': 20.5, 'ring': 22.5, 'suburb': 18.5, 'village': 9, 'outer': 15.5}[where] * random.uniform(.9, 1.07)
        entry = lambda b, h, first, last, rise, sure: houses.append([round(LON + b[0] / K, 6), round(LAT - b[1] / METRES, 6), round(b[2], 3), round(b[3], 3), round(b[4], 1), round(b[5], 1), round(float(h), 1), int(first), last and int(last), rise and round(float(rise), 1), sure])
        end = again if stays else now
        if again and start < end - 4:
            for b in fronts:
                early = min(again, end)
                if early > max(start, FIRST) + 3:
                    entry(b, floors[0] * random.uniform(.94, 1.06), start, early, None, 2)
                if not stays and now > max(again, FIRST) + 3:
                    entry(b, floors[1] * random.uniform(.94, 1.06), max(start, again), now, None, 2)
        elif where in ('outer', 'suburb') and start < now - 6:
            for b in fronts:
                entry((*b[:4], b[4], min(b[5], 11), *b[6:]), 3.2 * random.choice([1, 2]) * random.uniform(.95, 1.1), start, now, None, 2)
        for b in out:
            low, high = b[7] or (0, 0)
            if fits and 2.6 < low < 26:
                entry(b, low, end, None, np.clip(high - low, .4, b[5] * .8), 0)
            else:
                entry(b, rest if b[6] or b[4] * b[5] > 110 else rest * random.choice([1, .8, .4]), end, None, None, 1)
    # Crowns: the highest points of what is no house, some metres apart.
    crowns, high = [], ndimage.gaussian_filter(np.where(built, 0, np.clip(tall, 0, 38)), 1.2)
    peaks = (ndimage.maximum_filter(high, 9) == high) & (high > 4.5)
    for j, i in np.argwhere(peaks):
        x, z = i + .5 - X1, j + .5 - Z1
        if any(shapely.contains_xy(p, x, z) for p in PARKS):
            crowns.append([round(LON + x / K, 6), round(LAT - z / METRES, 6), round(float(min(high[j, i], 28)), 1)])
    (SOURCES / 'vienna_houses.json').write_text(json.dumps({'houses': houses, 'crowns': crowns}, separators=(',', ':')))
    sure = [sum(h[10] == k for h in houses) for k in range(3)]
    print(count, len(houses), 'bodies:', sure, 'measured, estimated, earlier;', len(crowns), 'trees')


if __name__ == '__main__':
    main()
