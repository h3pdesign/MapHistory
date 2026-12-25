"""Give the Balkans, Greece and Anatolia finer borders: python3 scripts/balkans.py SOURCES [YEAR ...]

Cliopatria follows a coarse grid with long straight pieces, up to 25 km beside the real border. No open source has finer
borders for the whole of this area. This script keeps what Cliopatria says about who held which land and looks for the
course of each border within about 28 km of the coarse line: along rivers, along the crests of mountains, and
from 1417 along the borders in OpenHistoricalMap where it has any, such as those of Wallachia, Venetian Dalmatia and the
Ottoman Empire. In open country the border runs halfway. So the borders look natural but are approximate, not surveyed.

TOWNS holds places whose ruler is known, and the border keeps them on the right side. NAMES corrects realms that
Cliopatria counts to another one.

Writes SOURCES/cliopatria-balkans.geojson, which scripts/borders.py then takes instead of cliopatria.geojson. All years
from 330 to 1914 change. With YEAR it only writes pictures of these years to SOURCES/balkans-YEAR.png.

SOURCES holds cliopatria.geojson, ne_10m_land.geojson and ne_10m_rivers_lake_centerlines.geojson (Natural Earth),
ohm-east.geojson from "python3 scripts/ohm.py SOURCES east", and terrain/X-Y.png, Terrain Tiles of zoom 8, which are
downloaded if missing. Needs numpy, scipy, shapely 2.1, numba, Pillow and OpenCV, 2 GB for each process.
"""
import heapq, json, math, sys, urllib.request
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from multiprocessing import get_context
from pathlib import Path

import cv2
import numba
import numpy as np
import shapely
from PIL import Image
from scipy import ndimage
from shapely.geometry import LineString, Polygon, box, mapping, shape
from realms import ZONE

source = Path(sys.argv[1])
FIRST, LAST = 330, 1914
WEST, SOUTH, EAST, NORTH = 13, 34, 46, 49.1
DX, DY = .008, .006 # degrees of a cell, about 650 m each way
WIDTH, HEIGHT = round((EAST - WEST) / DX), round((NORTH - SOUTH) / DY)
KM = 111.2 * DY
REACH = 28 # km on both sides of the coarse border in which the new one may run

THRACE = [(26.1, 40.2), (27.2, 40.7), (27.4, 41.3), (27.3, 41.9), (26.4, 42.15), (24.4, 42.4), (24.3, 41.9), (25.7, 41.4), (25.95, 40.7)]
# Realms that Cliopatria counts to another: name there, years, box or outline, name.
NAMES = [('Ottoman Empire', 1335, 1380, (33.6, 34, 44, 42), 'Eretnids'), ('Ottoman Empire', 1381, 1394, (34.5, 34, 44, 42), 'Kadi Burhan al-Din'),
         ('Germiyanids', 1300, 1408, (35, 34, 45, 42), 'Artuqids'),
         # The Ottomans held inner Thrace from the 1360s.
         ('Byzantine Empire', 1363, 1374, THRACE, 'Ottoman Empire'), ('Second Bulgarian Empire', 1363, 1374, THRACE, 'Ottoman Empire')]
# Islands that Cliopatria leaves out or counts to others: number in OpenHistoricalMap, years, name.
ISLANDS = [(2861791, 1310, 1522, 'Knights Hospitaller'), (2751425, 1207, 1537, 'Duchy of the Archipelago')]
# Name in Cliopatria, years, position and radius in km. Only for years in which Cliopatria knows the realm.
TOWNS = '''
Byzantine Empire|330|1203|28.95,41.02|12
Latin Empire|1204|1260|28.95,41.02|12
Byzantine Empire|1261|1452|28.93,41.04|14
Ottoman Empire|1363|1911|26.56,41.68|14
Ottoman Empire|1363|1911|26.5,41.35|10
Ottoman Empire|1363|1914|26.62,40.4|9
Ottoman Empire|1364|1877|24.75,42.15|12
Ottoman Empire|1326|1914|29.06,40.18|14
Ottoman Empire|1331|1914|29.72,40.43|12
Ottoman Empire|1337|1914|29.92,40.77|10
Ottoman Empire|1363|1401|32.86,39.94|14
Byzantine Empire|1246|1344|22.95,40.64|14
Byzantine Empire|1350|1386|22.95,40.64|12
Ottoman Empire|1387|1401|22.95,40.64|12
Byzantine Empire|1403|1422|22.95,40.64|12
Ottoman Empire|1430|1911|22.95,40.64|14
Serbian Empire|1346|1371|23.55,41.09|10
Ottoman Empire|1383|1911|23.55,41.09|10
Second Bulgarian Empire|1200|1384|23.32,42.7|12
Ottoman Empire|1385|1877|23.32,42.7|12
Second Bulgarian Empire|1186|1392|25.65,43.08|14
Ottoman Empire|1393|1877|25.65,43.08|14
Byzantine Empire|1262|1459|22.37,37.07|14
Byzantine Empire|1262|1459|23.05,36.69|10
Byzantine Empire|1300|1389|28.52,38.35|11
Empire of Trebizond|1204|1460|39.72,41|12
Kingdom of Hungary|1427|1520|20.45,44.82|7
Ottoman Empire|1521|1687|20.45,44.82|10
Republic of Ragusa|1358|1807|18.11,42.65|5
Republic of Venice|1420|1796|16.44,43.51|6
Republic of Venice|1409|1796|15.23,44.12|8
Republic of Venice|1420|1796|18.77,42.42|5
'''
TOWNS = [(n, int(a), int(b), *map(float, at.split(',')), float(r)) for n, a, b, at, r in (l.split('|') for l in TOWNS.strip().splitlines())]

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.union_all(parts(shapely.make_valid(area)))
def spot(x, y): return (np.asarray(x) - WEST) / DX - .5, (NORTH - np.asarray(y)) / DY - .5
def paint(grid, area, value):
    """Fill the cells whose middle lies in an area."""
    rings = []
    for p in parts(area):
        for r in (p.exterior, *p.interiors):
            x, y = spot(*np.array(r.coords).T)
            rings.append(np.rint(np.stack([x, y], 1) * 256).astype(np.int32))
    # All rings at once, so that a ring within another is a hole.
    if rings: cv2.fillPoly(grid, rings, value, shift=8)
def stroke(grid, lines, value, wide=2):
    for l in lines:
        x, y = spot(*np.array(l.coords)[:, :2].T)
        cv2.polylines(grid, [np.rint(np.stack([x, y], 1) * 256).astype(np.int32)], False, value, wide, shift=8)

def heights():
    folder, zoom = source / 'terrain', 8
    folder.mkdir(exist_ok=True)
    count = 2 ** zoom
    column = lambda lon: (np.asarray(lon) + 180) / 360 * count
    row = lambda lat: (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * count
    left, right, top, bottom = int(column(WEST)), int(column(EAST)), int(row(NORTH)), int(row(SOUTH))
    def tile(at):
        file = folder / '{}-{}.png'.format(*at)
        if not file.exists(): file.write_bytes(urllib.request.urlopen('https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{}/{}/{}.png'.format(zoom, *at)).read())
        rgb = np.asarray(Image.open(file).convert('RGB')).astype(np.float32)
        return at, rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
    whole = np.zeros(((bottom - top + 1) * 256, (right - left + 1) * 256), np.float32)
    with ThreadPoolExecutor(8) as pool:
        for (x, y), tiles in pool.map(tile, [(x, y) for x in range(left, right + 1) for y in range(top, bottom + 1)]): whole[(y - top) * 256:(y - top + 1) * 256, (x - left) * 256:(x - left + 1) * 256] = tiles
    lon, lat = WEST + (np.arange(WIDTH) + .5) * DX, NORTH - (np.arange(HEIGHT) + .5) * DY
    x, y = np.meshgrid(((column(lon) - left) * 256 - .5).astype(np.float32), ((row(lat) - top) * 256 - .5).astype(np.float32))
    return cv2.remap(whole, x, y, cv2.INTER_AREA)

def terrain():
    """What a border costs to cross each cell, and where there is land."""
    file = source / 'balkans-cost.npz'
    if file.exists(): return (d := np.load(file))['cost'], d['land']
    high = np.maximum(heights(), 0)
    land = np.zeros((HEIGHT, WIDTH), np.uint8)
    paint(land, solid(shapely.union_all([solid(shape(f['geometry'])) & box(WEST - 1, SOUTH - 1, EAST + 1, NORTH + 1) for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])), 1)
    smooth = lambda km: ndimage.gaussian_filter(high, km / KM)
    # Whole ranges, then the line of their crests, where the ground falls away on both sides.
    ranges = np.clip((smooth(1.5) - smooth(12) - 60) / 450, 0, 1)
    even = smooth(1.8)
    dy, dx = np.gradient(even)
    yy, yx = np.gradient(dy); xy, xx = np.gradient(dx)
    fall = np.clip(((xx + yy) / 2 - np.hypot((xx - yy) / 2, xy)) * -1 / 14, 0, 1)
    # In plains the low watersheds count, measured against the land around them, or a border would run straight there.
    even = smooth(1.2)
    dy, dx = np.gradient(even)
    yy, yx = np.gradient(dy); xy, xx = np.gradient(dx)
    low = np.maximum(np.hypot((xx - yy) / 2, xy) - (xx + yy) / 2, 0)
    cost = 1 + 2.5 * ranges + 9 * fall + 5 * np.clip(low / (ndimage.gaussian_filter(low, 6 / KM) + .3) - .6, 0, 1.4)
    streams = np.zeros((HEIGHT, WIDTH), np.uint8)
    rivers = [(f['properties'], shape(f['geometry'])) for f in json.load(open(source / 'ne_10m_rivers_lake_centerlines.geojson'))['features'] if f['geometry']]
    near = box(WEST, SOUTH, EAST, NORTH)
    for rank, value in ((99, 22), (7, 30), (4, 95)):
        stroke(streams, [l for p, g in rivers if p['scalerank'] <= rank and g.intersects(near) for l in shapely.get_parts(g & near) if l.geom_type == 'LineString'], value)
    cost = np.maximum(cost, streams)
    # The land of a realm goes on across narrow water only, and some 40 km out to sea, where the maps cut it at the coast.
    cost[land == 0] = 8
    np.savez(file, cost=cost.astype(np.float32), land=land)
    return cost.astype(np.float32), land

@numba.njit(cache=True)
def spread(owner, cost, far):
    """Give each free cell to the owner that reaches it first."""
    rows, columns = owner.shape
    reached = np.full(owner.shape, np.float32(1e9))
    heap = [(np.float32(0), 0)]
    heap.pop()
    for y in range(rows):
        for x in range(columns):
            if owner[y, x] < 0: continue
            reached[y, x] = 0
            for k in range(4):
                b, a = y + (k == 0) - (k == 1), x + (k == 2) - (k == 3)
                if 0 <= b < rows and 0 <= a < columns and owner[b, a] < 0:
                    heapq.heappush(heap, (np.float32(0), y * columns + x)); break
    while heap:
        length, at = heapq.heappop(heap)
        y, x = at // columns, at % columns
        if length > reached[y, x] or length > far: continue
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                b, a = y + dy, x + dx
                if not (dy or dx) or not (0 <= b < rows and 0 <= a < columns): continue
                step = length + (1.4142 if dy and dx else 1.) * .5 * (cost[y, x] + cost[b, a])
                if step < reached[b, a]:
                    reached[b, a] = step; owner[b, a] = owner[y, x]
                    heapq.heappush(heap, (np.float32(step), b * columns + a))
    return owner

def curved(line):
    """A line of cell edges as a smooth one between the same ends."""
    points = np.array(line.coords)
    if len(points) < 4: return line
    closed = (points[0] == points[-1]).all()
    if closed: points = points[:-1]
    even = ndimage.gaussian_filter1d(points, 2.2, axis=0, mode='wrap' if closed else 'nearest')
    if closed: even = np.vstack([even, even[:1]])
    else:
        # The ends stay, and the line bends towards them.
        n = len(points); pull = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 5, 0, 1)[:, None]
        even = points * (1 - pull) + even * pull
    return LineString(even).simplify(.0022)

def distance(free):
    """Kilometres from each free cell to the nearest other one."""
    return cv2.distanceTransform(free.astype(np.uint8), cv2.DIST_L2, 5) * KM

def outlines(owner, count):
    """The cells of each owner as areas that share their smooth borders."""
    rows, columns = owner.shape
    padded = np.full((rows + 2, columns + 2), -9, owner.dtype); padded[1:-1, 1:-1] = owner
    y, x = np.nonzero(padded[:, 1:] != padded[:, :-1])
    upright = np.stack([x, y - 1, x, y], 1)
    v, u = np.nonzero(padded[1:] != padded[:-1])
    level = np.stack([u - 1, v, u, v], 1)
    edges = np.vstack([upright, level]).astype(float)
    lines = shapely.linestrings(np.stack([WEST + edges[:, [0, 2]] * DX, NORTH - edges[:, [1, 3]] * DY], 2).round(4))
    merged = shapely.get_parts(shapely.line_merge(shapely.multilinestrings(lines)))
    net = shapely.union_all([curved(l) for l in merged], grid_size=1e-5)
    cells = defaultdict(list)
    faces = shapely.get_parts(shapely.polygonize([net]))
    inside = shapely.point_on_surface(faces)
    i, j = spot(shapely.get_x(inside), shapely.get_y(inside))
    for face, a, b in zip(faces, np.rint(i).astype(int).clip(0, columns - 1), np.rint(j).astype(int).clip(0, rows - 1)): cells[int(owner[b, a])].append(face)
    return {n: shapely.union_all(cells[n]) for n in range(count) if cells[n]}

def states(year):
    """The realms of Cliopatria that touch the zone, with the corrections of NAMES."""
    found = defaultdict(list)
    for about, area in FEATURES:
        if about['FromYear'] <= year <= about['ToYear'] and area.intersects(ZONE):
            for name, first, last, where, other in NAMES:
                if name == about['Name'] and first <= year <= last:
                    part = Polygon(where) if isinstance(where, list) else box(*where)
                    found[other].append(area & part); area = area - part
            found[about['Name']].append(area)
    for area, first, last, name in ISLES_OF:
        if first <= year <= last: found[name] = [area]
    return {n: solid(shapely.union_all(a)) for n, a in found.items() if not shapely.union_all(a).is_empty}

def improve(year):
    old = states(year)
    names = sorted(old)
    owner = np.full((HEIGHT, WIDTH), -1, np.int16)
    for n, name in sorted(enumerate(names), key=lambda s: -old[s[1]].area): paint(owner, old[name], n)
    coarse = owner.copy()
    # Land that the source leaves free stays free, apart from the strip along its general coast.
    empty = len(names)
    away = distance(coarse < 0)
    owner[(away > REACH) & (LAND == 1) & ((away > 70) | (ISLES == 1))] = empty
    # What lies far enough from every border is certain. Small realms keep their middle.
    edge = np.zeros(coarse.shape, np.uint8)
    for a, b in ((np.s_[1:], np.s_[:-1]), (np.s_[:, 1:], np.s_[:, :-1])):
        other = coarse[a] != coarse[b]
        edge[a] |= other; edge[b] |= other
    away = distance(edge == 0)
    for n, window in enumerate(ndimage.find_objects(coarse + 1, max_label=empty)):
        if not window: continue
        mine = coarse[window] == n
        pieces, labels = cv2.connectedComponents(mine.astype(np.uint8), connectivity=4)
        most = np.asarray(ndimage.maximum(away[window], labels, range(pieces)))[labels]
        owner[window][mine & (away[window] < np.minimum(np.minimum(REACH, most * .55), MARGIN[window]))] = -1
    for name, first, last, x, y, wide in TOWNS:
        if first <= year <= last and name in names:
            i, j = spot(x, y)
            # Far from the other land of the realm the source has another opinion, which stays, except for Philadelphia.
            if old[name].distance(shapely.Point(x, y)) > .3 and (x, y) != (28.52, 38.35): continue
            r = int(wide / KM) + 1
            for b in range(int(j) - r, int(j) + r + 1):
                for a in range(int(i) - r, int(i) + r + 1):
                    if math.hypot(a - i, b - j) * KM <= wide: owner[b, a] = names.index(name)
    cost = COST
    lines = [l for first, last, l in GUIDES if first <= year < last]
    if lines:
        marks = np.zeros(COST.shape, np.uint8)
        stroke(marks, [p for l in lines for p in shapely.get_parts(l)], 140)
        # Its lines count on land only. Where a river runs beside them they are the same border.
        cost = np.where((LAND == 1) & (marks > 0), np.float32(140), np.where((LAND == 1) & (cv2.dilate(marks, np.ones((9, 9), np.uint8)) > 0), np.minimum(COST, 6), COST)).astype(np.float32)
    owner = spread(owner, cost, 500.)
    owner[(owner < 0) | (INSIDE == 0)] = empty + 1
    for area, first, last, name in ISLES_OF:
        if first <= year <= last and name in names:
            marks = np.zeros(COST.shape, np.uint8); paint(marks, area, 1)
            owner[(marks == 1) & (INSIDE == 1)] = names.index(name)
    # Specks of a few cells go to the realm around them.
    for n, window in enumerate(ndimage.find_objects(owner + 1, max_label=empty + 1)):
        if not window: continue
        window = tuple(slice(max(0, w.start - 1), w.stop + 1) for w in window)
        here = owner[window]
        pieces, labels, about, _ = cv2.connectedComponentsWithStats((here == n).astype(np.uint8), connectivity=4)
        for k in range(1, pieces):
            x, y, wide, high, size = about[k]
            if size >= 25: continue
            close = slice(max(0, y - 1), y + high + 1), slice(max(0, x - 1), x + wide + 1)
            speck = labels[close] == k
            if (coarse[window][close][speck] == n).any(): continue
            around = here[close][ndimage.binary_dilation(speck) & ~speck]
            here[close][speck] = np.bincount(around).argmax()
    new = outlines(owner, empty)
    out = {}
    for n, name in enumerate(names):
        rest = old[name] - ZONE
        # The joint at the edge of the zone closes without a gap.
        out[name] = solid(shapely.union_all([rest.buffer(.006, join_style='mitre'), new[n]]).buffer(-.003, join_style='mitre').buffer(.003, join_style='mitre') if not rest.is_empty and n in new else new.get(n, rest))
    return year, {n: shapely.set_precision(a, 1e-4) for n, a in out.items() if not a.is_empty}

def picture(year):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    _, new = improve(year)
    figure, axes = plt.subplots(1, 1, figsize=(26, 16), dpi=75)
    low = COST[::2, ::2]
    axes.imshow(np.where(LAND[::2, ::2] == 1, 1 - np.log(low) / 9, .55), extent=(WEST, EAST, SOUTH, NORTH), cmap='gray', vmin=0, vmax=1.05, aspect='auto')
    tones = plt.get_cmap('tab20')
    for k, (name, area) in enumerate(sorted(new.items())):
        for p in parts(area): axes.fill(*p.exterior.xy, color=tones(k % 20), alpha=.4, ec='k', lw=1.3)
        middle = shapely.point_on_surface(area & box(WEST, SOUTH, EAST, NORTH))
        if not middle.is_empty: axes.text(middle.x, middle.y, name[:24], ha='center', fontsize=13)
    for name, area in states(year).items():
        for p in parts(area): axes.plot(*p.exterior.xy, color='red', lw=.5)
    axes.set_xlim(WEST, EAST); axes.set_ylim(SOUTH, NORTH); axes.set_title(year)
    plt.tight_layout(); plt.savefig(source / f'balkans-{year}.png'); plt.close()

def main():
    global FEATURES, GUIDES, COST, LAND, INSIDE, MARGIN, ISLES, ISLES_OF
    data = json.load(open(source / 'cliopatria.geojson'))
    changes = lambda p: p['Type'] == 'POLITY' and p['Name'][0] != '(' and p['ToYear'] >= FIRST and p['FromYear'] <= LAST
    FEATURES, kept = [], []
    for f in data['features']:
        area = solid(shape(f['geometry'])) if changes(f['properties']) else None
        if area is not None and area.intersects(ZONE): FEATURES.append((f['properties'], area))
        else: kept.append(f)
    COST, LAND = terrain()
    INSIDE = np.zeros(COST.shape, np.uint8); paint(INSIDE, ZONE, 1)
    MARGIN = np.maximum(ndimage.distance_transform_edt(INSIDE) * KM * .7 - 1, 0).astype(np.float32)
    labels, _ = ndimage.label(LAND)
    ISLES = (np.bincount(labels.ravel())[labels] < 20000).astype(np.uint8)
    # Borders on land in OpenHistoricalMap from the time when it follows real ones.
    GUIDES, ISLES_OF = [], []
    shores = shapely.union_all([shape(f['geometry']).boundary for f in json.load(open(source / 'ne_10m_land.geojson'))['features'] if shape(f['geometry']).intersects(ZONE)]).intersection(box(WEST, SOUTH, EAST, NORTH)).buffer(.03)
    for f in json.load(open(source / 'ohm-east.geojson'))['features']:
        p = f['properties']
        ISLES_OF += [(shape(f['geometry']).buffer(.02), first, last, name) for ident, first, last, name in ISLANDS if ident == p['id']]
        if p['first'] < 1417 or p['first'] >= LAST or p['level'] not in '23' or 'Mamluk' in p['en'] or 'Horde' in p['en'] or p['en'] == 'Ottoman Empire' and p['first'] < 1479: continue
        line = shape(f['geometry']).boundary & ZONE
        # The east of Anatolia is a few straight lines there before 1516.
        if p['en'] == 'Ottoman Empire' and p['first'] < 1516: line = line - box(34, 34, 46, 42)
        line = line - shores
        lines = [l for l in shapely.get_parts(line) if l.geom_type == 'LineString']
        if lines: GUIDES.append((p['first'], p['last'], shapely.multilinestrings(lines)))
    wanted = [int(y) for y in sys.argv[2:]]
    if wanted:
        for year in wanted: picture(year)
        return
    breaks = {FIRST} | {y for p, _ in FEATURES for y in (p['FromYear'], p['ToYear'] + 1)} | {y for _, a, b, *_ in TOWNS for y in (a, b + 1)} | {y for _, a, b, *_ in NAMES + ISLANDS for y in (a, b + 1)} | {y for a, b, _ in GUIDES for y in (a, b)}
    breaks = sorted(y for y in breaks if FIRST <= y <= LAST) + [LAST + 1]
    print(len(breaks) - 1, 'steps', flush=True)
    out, about = [], {}
    for p, area in FEATURES:
        about[p['Name']] = p
        for first, last in ((p['FromYear'], min(p['ToYear'], FIRST - 1)), (max(p['FromYear'], LAST + 1), p['ToYear'])):
            if first <= last: out.append(dict(type='Feature', properties=dict(p, FromYear=first, ToYear=last), geometry=mapping(area)))
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        last = {}
        for (first, after), (_, areas) in zip(zip(breaks, breaks[1:]), pool.map(improve, breaks[:-1])):
            for name, area in areas.items():
                before = last.get(name)
                # The same border goes on.
                if before and before['properties']['ToYear'] == first - 1 and before['area'].equals(area): before['properties']['ToYear'] = after - 1; continue
                p = about.get(name) or dict(about['Ottoman Empire'], Name=name, Wikipedia='', SeshatID='')
                last[name] = dict(type='Feature', properties=dict(p, FromYear=first, ToYear=after - 1), area=area)
                out.append(last[name])
            print(first, end=' ', flush=True)
    for f in out:
        if 'area' in f: f['geometry'] = mapping(f.pop('area'))
    (source / 'cliopatria-balkans.geojson').write_text(json.dumps(dict(data, features=kept + out)))
    print(len(out), 'areas')

if __name__ == '__main__': main()
