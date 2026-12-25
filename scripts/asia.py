"""Finer borders for Asia, from Anatolia and Arabia to Japan: python3 scripts/asia.py SOURCES [YEAR ...]

Run it after scripts/europe.py and before the scripts of the maps. It reads SOURCES/fine/cliopatria.geojson and writes it back
with finer borders in the years of YEARS. The coarse lines come from SOURCES/cliopatria-balkans.geojson. With YEAR it only writes pictures of these years to SOURCES/asia-YEAR.png, the old
borders in red.

Cliopatria follows a coarse grid with long straight pieces. No open source has finer borders for old Asia. As scripts/balkans.py
does for the Balkans, this script keeps what Cliopatria says about who held which land and looks for the course of each border
within about 40 km of the coarse line:
1. From the year of its treaty on, along the border of today, see TREATIES, such as the Durand Line from 1893.
2. Along the borders of OpenHistoricalMap, where it draws the same realm in the same year with nearly the same extent and with
   many points, such as Ming China, Siam, Nepal and the Mughal Empire, see SAME.
3. Elsewhere along rivers and the crests of mountains, and in plains along low watersheds. Where a desert has none of them,
   the line gets light bends of its own, because nobody knows its course.
These lines look natural but are approximate, no more exact than Cliopatria itself. Towns of the maps stay on their side.

What other scripts have refined stays: the Balkans and Anatolia from 330 on, and in the years of europe.py all land north of the
Caucasus and west of the Caspian Sea and the lower Ural. The basins of europe.py do not suit the deserts beyond.

SOURCES holds, besides the files of europe.py, ohm-asia.geojson from "python3 scripts/asia.py SOURCES sources" (about 6 minutes), ne_10m_admin_0_countries.geojson and ne_10m_rivers_lake_centerlines.geojson (Natural
Earth, public domain). SOURCES/terrain7 is filled with heights from https://registry.opendata.aws/terrain-tiles/.
Needs numpy, scipy, shapely 2.1, numba, Pillow and OpenCV, 12 GB of memory.
"""
import json, math, pickle, sys, urllib.request
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from multiprocessing import get_context
from pathlib import Path

import cv2
import numpy as np
import shapely
from PIL import Image
from scipy import ndimage
from shapely.geometry import Polygon, box, mapping, shape

import balkans
import europe
from balkans import paint, parts, solid, spot, spread, stroke
from realms import ASIA, HAND, ZONE

source, root = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
WEST, SOUTH, EAST, NORTH = 25.5, -11.5, 150, 66
DX, DY = .016, .012 # degrees of a cell, about 1.3 km each way
WIDTH, HEIGHT = round((EAST - WEST) / DX), round((NORTH - SOUTH) / DY)
KM = 111.2 * DY
SAME, DENSE = .6, .1 # share of common land, and the most degrees between two points, from which a realm of OpenHistoricalMap counts
REACH = 40 # km on both sides of the coarse border in which the new one may run
# The functions of balkans.py work on this grid here.
vars(balkans).update(WEST=WEST, SOUTH=SOUTH, EAST=EAST, NORTH=NORTH, DX=DX, DY=DY, WIDTH=WIDTH, HEIGHT=HEIGHT, KM=KM)

SEAM = Polygon([(-30, 42), (-30, 72), (53.6, 72), (53.6, 46.6), (50, 43.5), (48.8, 42), (45, 42)])
# The years of the maps of Asia, besides those of europe.py: Persia, Seleucids, the Caliphates, India, Siam, China, Christianity, European colonies.
YEARS = sorted({*europe.YEARS, *(int(y) for y in '''-650 -551 -550 -540 -530 -520 -500 -450 -380 -350 -336 -332 -330 -325 -323 -320 -305 -303 -301 -300 -281 -270 -250 -238 -217 -205 -195 -185 -146 -140 -115 -90 -75 -65 -55
20 50 116 120 150 200 205 225 245 250 270 280 305 310 330 370 400 510 545 570 631 640 645 780 885 905 950 985 1010 1040 1050 1080 1150 1210 1214 1232 1250 1300 1335 1360 1366 1378 1400 1430 1512 1545
1580 1605 1610 1630 1724 1728 1740 1755 1757 1763 1775 1783 1792 1799 1805 1820 1828 1840 1842 1846 1849 1850 1853 1856 1857 1861 1864 1870 1875 1880 1886 1895 1896 1900 1902 1908 1909 1913 1926 1929
1932 1938 1940 1943 1945 1947 1948 1949 1950
1788 1801 1803 1809 1811 1814 1822 1824 1825 1834 1860 1862 1866 1873 1890 1898 1905'''.split())})
# Year of the treaty or survey from which a border ran about as today, and its two countries.
TREATIES = '''1712 CHN-PRK|1727 MNG-RUS|1826 IND-MMR BGD-MMR|1828 IRN-AZE IRN-ARM|1847 IRN-IRQ IRN-TUR|1860 CHN-RUS IND-NPL|1865 BTN-IND|1868 MMR-THA|1872 IRN-PAK AFG-IRN|1881 CHN-KAZ IRN-TKM|1882 CHN-KGZ
1887 AFG-TKM AFG-UZB CHN-VNM|1891 IDN-MYS|1893 AFG-PAK LAO-VNM|1895 AFG-TJK AFG-CHN CHN-TJK CHN-LAO IDN-PNG|1897 CHN-MMR|1907 LAO-THA KHM-THA KHM-VNM|1909 MYS-THA|1915 CHN-MNG|1921 SYR-TUR
1922 IRQ-SAU KWT-SAU IRQ-KWT|1923 IRQ-SYR IRQ-JOR JOR-SYR LBN-SYR|1925 JOR-SAU|1926 IRQ-TUR|1934 SAU-YEM|1945 KOR-PRK|1947 IND-PAK BGD-IND'''
# Where Cliopatria puts a town on the wrong side of a border: realm, first and last year, position and radius in km.
TOWNS = '''
'''
TOWNS = [(n, int(a), int(b), *map(float, at.split(',')), float(r)) for n, a, b, at, r in (l.split('|') for l in TOWNS.strip().splitlines())]

def distance(free): return cv2.distanceTransform(free.astype(np.uint8), cv2.DIST_L2, 5) * np.float32(KM)

def heights():
    folder, zoom = source / 'terrain7', 7
    folder.mkdir(exist_ok=True)
    count = 2 ** zoom
    column = lambda lon: (np.asarray(lon) + 180) / 360 * count
    row = lambda lat: (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * count
    left, right, top, bottom = int(column(WEST)), int(column(EAST)), int(row(NORTH)), int(row(SOUTH))
    def tile(at):
        file = folder / '{}-{}.png'.format(*at)
        if not file.exists(): file.write_bytes(urllib.request.urlopen('https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{}/{}/{}.png'.format(zoom, *at), timeout=60).read())
        rgb = np.asarray(Image.open(file).convert('RGB')).astype(np.float32)
        return at, rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
    whole = np.zeros(((bottom - top + 1) * 256, (right - left + 1) * 256), np.float32)
    with ThreadPoolExecutor(16) as pool:
        for (x, y), tiles in pool.map(tile, [(x, y) for x in range(left, right + 1) for y in range(top, bottom + 1)]): whole[(y - top) * 256:(y - top + 1) * 256, (x - left) * 256:(x - left + 1) * 256] = tiles
    lon, lat = WEST + (np.arange(WIDTH) + .5) * DX, NORTH - (np.arange(HEIGHT) + .5) * DY
    x, y = np.meshgrid(((column(lon) - left) * 256 - .5).astype(np.float32), ((row(lat) - top) * 256 - .5).astype(np.float32))
    return cv2.remap(whole, x, y, cv2.INTER_LINEAR)

def curvature(even):
    """The largest and the mean curvature of a surface, in metres per square kilometre."""
    dy, dx = np.gradient(even, KM)
    yy, yx = np.gradient(dy, KM); xy, xx = np.gradient(dx, KM)
    return np.hypot((xx - yy) / 2, xy), (xx + yy) / 2

def terrain():
    """What a border costs to cross each cell, and where there is land. See balkans.py."""
    file = source / 'asia-cost.npz'
    if file.exists(): return (d := np.load(file))['cost'], d['land']
    high = np.maximum(heights(), 0)
    near = box(WEST, SOUTH, EAST, NORTH)
    land = np.zeros((HEIGHT, WIDTH), np.uint8)
    paint(land, solid(shapely.union_all([solid(shape(f['geometry'])) & near.buffer(1) for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])), 1)
    smooth = lambda km: ndimage.gaussian_filter(high, km / KM, truncate=3)
    ranges = np.clip((smooth(2) - smooth(14) - 60) / 450, 0, 1)
    bend, mean = curvature(smooth(2.6))
    fall = np.clip((bend - mean) / 28, 0, 1)
    bend, mean = curvature(smooth(2))
    low = np.maximum(bend - mean, 0)
    cost = 1 + 2.5 * ranges + 9 * fall + 5 * np.clip(low / (ndimage.gaussian_filter(low, 9 / KM, truncate=3) + .3) - .6, 0, 1.4)
    # Light bends for land without any features, the same ones in every year.
    chance = np.random.default_rng(1)
    bends = sum(cv2.resize(chance.normal(size=(int(HEIGHT * KM / wide), int(WIDTH * KM / wide))).astype(np.float32), (WIDTH, HEIGHT), interpolation=cv2.INTER_CUBIC) * high_ for wide, high_ in ((45, .8), (18, .6), (8, .4)))
    cost += np.maximum(0, 1.2 - np.abs(bends) * 2.2) * 3
    streams = np.zeros((HEIGHT, WIDTH), np.uint8)
    rivers = [(f['properties'], shape(f['geometry'])) for f in json.load(open(source / 'ne_10m_rivers_lake_centerlines.geojson'))['features'] if f['geometry']]
    for rank, value in ((99, 22), (7, 30), (5, 95)):
        stroke(streams, [l for p, g in rivers if p['scalerank'] <= rank and g.intersects(near) for l in shapely.get_parts(g & near) if l.geom_type == 'LineString'], value)
    cost = np.maximum(cost, streams)
    cost[land == 0] = 8
    np.savez(file, cost=cost.astype(np.float32), land=land)
    return cost.astype(np.float32), land

def zone(year):
    """The area whose borders change in a year."""
    kept = [a for a, there in ((ZONE, 330 <= year <= 1914), (SEAM, year in europe.YEARS)) if there]
    return ASIA - shapely.union_all(kept) if kept else ASIA
def ground(year):
    """The cells of the zone."""
    kind = 330 <= year <= 1914, year in europe.YEARS
    if kind not in ZONES:
        ZONES[kind] = np.zeros(COST.shape, np.uint8); paint(ZONES[kind], zone(year), 1)
    return ZONES[kind]

def states(year):
    """The realms of a year that touch the zone: with coarse borders, and as the scripts before this one drew them."""
    here, found = zone(year), []
    for rows in (COARSE, FINE):
        areas = defaultdict(list)
        for about, area in rows:
            if about['FromYear'] <= year <= about['ToYear']: areas[about['Name']].append(solid(shapely.from_wkb(area)))
        found.append({n: solid(shapely.union_all(a)) for n, a in areas.items()})
    names = sorted(n for n, a in found[0].items() if a.intersects(here))
    return names, *({n: a.get(n, Polygon()) for n in names} for a in found), here

def neighbours(grid):
    """Cells beside another value."""
    edge = np.zeros(grid.shape, np.uint8)
    for a, b in ((np.s_[1:], np.s_[:-1]), (np.s_[:, 1:], np.s_[:, :-1])):
        other = grid[a] != grid[b]
        edge[a] |= other; edge[b] |= other
    return edge

def improve(year):
    names, old, before, here = states(year)
    if not names: return year, {}
    inside = ground(year)
    owner, frame = np.full((HEIGHT, WIDTH), -1, np.int16), box(WEST - 1, SOUTH - 1, EAST + 1, NORTH + 1)
    # Where areas overlap, the smaller one lies on top.
    for n, name in sorted(enumerate(names), key=lambda s: -old[s[1]].area): paint(owner, old[name] & frame, n)
    coarse, empty = owner.copy(), len(names)
    plain = {n: shapely.make_valid(a.simplify(.05)) & ROUGH for n, a in old.items()}
    # Beyond the zone its neighbours have their final borders, and the new ones begin where those end.
    beyond = np.full((HEIGHT, WIDTH), empty, np.int16)
    for n, name in sorted(enumerate(names), key=lambda s: -before[s[1]].area): paint(beyond, before[name] & frame, n)
    # Land that the source leaves free stays free, apart from the strip along its general coast.
    # A small realm, such as a town, does not grow by the whole reach.
    away, near = cv2.distanceTransformWithLabels((coarse < 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_CCOMP)
    away *= np.float32(KM)
    deep = distance(coarse >= 0)
    size = np.zeros(near.max() + 1, np.float32); held = coarse >= 0; np.maximum.at(size, near[held], deep[held])
    owner[(coarse < 0) & (away > np.minimum(REACH, size[near])) & (LAND == 1) & ((away > 45) | (COAST == 0))] = empty
    # What lies far enough from every border is certain. Small realms keep their middle. The coast is no border.
    away = distance(neighbours(np.where((coarse < 0) & ((LAND == 0) | (COAST == 1)), -2, coarse)) == 0)
    for n, window in enumerate(ndimage.find_objects(coarse + 1, max_label=empty)):
        if not window: continue
        mine = coarse[window] == n
        pieces, labels = cv2.connectedComponents(mine.astype(np.uint8), connectivity=4)
        most = np.zeros(pieces, np.float32); np.maximum.at(most, labels.ravel(), away[window].ravel())
        owner[window][mine & (away[window] < np.minimum(REACH, most[labels] * .55))] = -1
    # Towns well within the coarse borders of a realm stay there, others only where it is known.
    known = []
    for x, y in PLACES:
        i, j = np.rint(spot(x, y)).astype(int)
        if coarse[j, i] >= 0 and away[j, i] > 6: known.append((coarse[j, i], x, y, min(8, away[j, i])))
    known += [(names.index(name), x, y, wide) for name, first, last, x, y, wide in TOWNS if first <= year <= last and name in names]
    for n, x, y, wide in known:
        (i, j), r = spot(x, y), int(wide / KM) + 1
        b, a = np.mgrid[max(0, int(j) - r):min(HEIGHT, int(j) + r + 2), max(0, int(i) - r):min(WIDTH, int(i) + r + 2)]
        near = (np.hypot((a - i) * math.cos(math.radians(y)) * DX / DY, b - j) * KM <= wide)
        owner[b[near], a[near]] = n
    owner[(inside == 0) & (LAND == 1)] = beyond[(inside == 0) & (LAND == 1)]
    lines, cost = [l for first, l in GUIDES if first <= year], COST
    for first, last, rough, border in OHM:
        if not first <= year < last: continue
        for name in names:
            area = plain[name]
            if .5 < area.area / rough.area < 2 and shapely.box(*area.bounds).intersects(rough) and (common := (area & rough).area) > SAME * (area.area + rough.area - common):
                lines += border
                break
    if lines:
        marks = np.zeros(COST.shape, np.uint8)
        stroke(marks, lines, 140)
        marks[SHORE == 1] = 0
        # Its lines count on land only. Where a river runs beside them they are the same border.
        cost = np.where(LAND == 1, np.where(marks > 0, np.float32(140), np.where(cv2.dilate(marks, np.ones((9, 9), np.uint8)) > 0, np.minimum(COST, 6), COST)), COST).astype(np.float32)
    owner = spread(owner, cost, 600.)
    owner[(owner < 0) | (inside == 0)] = empty + 1
    # Specks of a few cells go to the realm around them.
    for n, window in enumerate(ndimage.find_objects(owner + 1, max_label=empty + 1)):
        if not window: continue
        window = tuple(slice(max(0, w.start - 1), w.stop + 1) for w in window)
        piece = owner[window]
        pieces, labels, about, _ = cv2.connectedComponentsWithStats((piece == n).astype(np.uint8), connectivity=4)
        for k in range(1, pieces):
            x, y, wide, high, size = about[k]
            if size >= 40: continue
            close = slice(max(0, y - 1), y + high + 1), slice(max(0, x - 1), x + wide + 1)
            speck = labels[close] == k
            if (coarse[window][close][speck] == n).any(): continue
            around = piece[close][ndimage.binary_dilation(speck) & ~speck]
            piece[close][speck] = np.bincount(around).argmax()
    new, out = balkans.outlines(owner, empty), {}
    for n, name in enumerate(names):
        rest = before[name] - here
        # The joint at the edge of the zone closes without a gap.
        area = solid(shapely.union_all([rest.buffer(.012, join_style='mitre'), new[n]]).buffer(-.006, join_style='mitre').buffer(.006, join_style='mitre')) if not rest.is_empty and n in new else new.get(n, rest)
        if not area.is_empty: out[name] = shapely.set_precision(area, 1e-4)
    return year, out

def picture(year):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    _, new = improve(year)
    old = states(year)[1]
    figure, axes = plt.subplots(1, 1, figsize=(30, 22), dpi=75)
    axes.imshow(np.where(LAND[::3, ::3] == 1, 1 - np.log(COST[::3, ::3]) / 9, .55), extent=(WEST, EAST, SOUTH, NORTH), cmap='gray', vmin=0, vmax=1.05, aspect='auto')
    tones = plt.get_cmap('tab20')
    view = VIEW or (WEST, SOUTH, EAST, NORTH)
    for k, (name, area) in enumerate(sorted(new.items())):
        for p in parts(area): axes.fill(*p.exterior.xy, color=tones(k % 20), alpha=.4, ec='k', lw=1.3)
        middle = shapely.point_on_surface(area & box(*view))
        if not middle.is_empty: axes.text(middle.x, middle.y, name[:24], ha='center', fontsize=12)
    for area in old.values():
        for p in parts(area): axes.plot(*p.exterior.xy, color='red', lw=.6)
    axes.set_xlim(view[0], view[2]); axes.set_ylim(view[1], view[3]); axes.set_title(year)
    plt.tight_layout(); plt.savefig(source / f'asia-{year}.png'); plt.close()

def prepare(coarse, fine):
    global COARSE, FINE, COST, LAND, COAST, SHORE, PLACES, GUIDES, OHM, ROUGH, ZONES
    COARSE, FINE, ZONES = coarse, fine, {}
    COST, LAND = terrain()
    # Land within 30 km of the sea.
    COAST = (cv2.dilate((LAND == 0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45))) & LAND).astype(np.uint8)
    SHORE = cv2.dilate((LAND == 0).astype(np.uint8), np.ones((7, 7), np.uint8))
    inner = box(WEST + .2, SOUTH + .2, EAST - .2, NORTH - .2)
    PLACES = {(row[0], row[1]) for file in sorted((root / 'public/places').glob('*.json')) for row in json.loads(file.read_text()) if inner.contains(shapely.Point(row[0], row[1]))}
    PLACES = sorted(PLACES)
    countries = {f['properties']['ADM0_A3']: shape(f['geometry']) for f in json.load(open(source / 'ne_10m_admin_0_countries.geojson'))['features']}
    GUIDES = []
    for row in TREATIES.replace('\n', '|').split('|'):
        first, *pairs = row.split()
        for one, two in (p.split('-') for p in pairs):
            line = shapely.line_merge(countries[one].boundary & countries[two].boundary)
            GUIDES += [(int(first), l) for l in shapely.get_parts(line) if l.geom_type == 'LineString']

    ROUGH = shapely.make_valid(shapely.union_all([shapely.make_valid(shape(f['geometry']).simplify(.05)) & inner for f in json.load(open(source / 'ne_10m_land.geojson'))['features']]))
    shapely.prepare(ROUGH)
    OHM = []
    for f in json.load(open(source / 'ohm-asia.geojson'))['features']:
        p, area = f['properties'], shape(f['geometry'])
        rough = shapely.make_valid(area.simplify(.05)) & ROUGH
        if p['level'] != '2' or rough.area < .3: continue
        # Its lines inland, where they have enough points.
        lines = [l for part in parts(area) for l in shapely.get_parts(part.boundary)]
        if sum(l.length for l in lines) < DENSE * sum(len(l.coords) for l in lines): OHM.append((p['first'], p['last'], rough, lines))

def changes(p): return p['Type'] == 'POLITY' and p['Name'][0] != '(' and p['ToYear'] >= YEARS[0] and p['FromYear'] <= YEARS[-1]

def read(file):
    """The features of a file with their geometry as WKB, which takes much less memory."""
    return json.load(open(file), object_hook=lambda o: shapely.to_wkb(shape(o)) if 'coordinates' in o else o)['features']

def main():
    global VIEW
    if 'sources' in sys.argv:
        europe.extract(source, box(WEST, SOUTH - .5, EAST, NORTH), 'ohm-asia', -700)
        # For scripts/empire.py.
        return europe.extract(source, box(60, 4, 102, 38), 'ohm-india', 1757)
    # "asia.py SOURCES 1600 view=55,33,75,45" shows a part.
    VIEW = next((tuple(map(float, a[5:].split(','))) for a in sys.argv[2:] if a.startswith('view=')), None)
    wanted = [int(a) for a in sys.argv[2:] if not a.startswith('view=')]
    file, reach = source / 'fine/cliopatria.geojson', box(WEST, SOUTH, EAST, NORTH)
    kept, changing = [], []
    for f in read(file): (changing if changes(f['properties']) and shapely.box(*shapely.from_wkb(f['geometry']).bounds).intersects(reach) else kept).append(f)
    changing += [dict(type='Feature', properties=dict(Name=name, Type='POLITY', FromYear=year, ToYear=year), geometry=shapely.to_wkb(Polygon(points))) for name, (year, points) in HAND.items()]
    rows = lambda features: [(f['properties'], f['geometry']) for f in features]
    prepare(rows(f for f in read(source / 'cliopatria-balkans.geojson') if changes(f['properties'])) + rows(changing[-len(HAND):]), rows(changing))
    if wanted:
        for year in wanted: picture(year)
        return
    for year in (-500, 100, 400, 395): ground(year)
    # Finished years stay in SOURCES/asia-years, so that a run that broke off goes on there. Delete the folder after any change.
    ready, fine, years = source / 'asia-years', {}, [*(year for year, _ in HAND.values()), *YEARS]
    ready.mkdir(exist_ok=True)
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        for year, areas in pool.map(improve, [y for y in years if not (ready / f'{y}.pickle').exists()]):
            part = ready / f'{year}.part'
            part.write_bytes(pickle.dumps({n: shapely.to_wkb(a) for n, a in areas.items()}))
            part.rename(ready / f'{year}.pickle')
            print(year, len(areas), end=' · ', flush=True)
    for year in years: fine[year] = pickle.loads((ready / f'{year}.pickle').read_bytes())
    out, done = kept, set()
    for f in changing:
        about = f['properties']
        first = about['FromYear']
        for year in [y for y in years if about['FromYear'] <= y <= about['ToYear'] and about['Name'] in fine[y]]:
            if first < year: out.append(dict(f, properties=dict(about, FromYear=first, ToYear=year - 1)))
            if (about['Name'], year) not in done: out.append(dict(f, properties=dict(about, FromYear=year, ToYear=year), geometry=fine[year][about['Name']]))
            done.add((about['Name'], year))
            first = year + 1
        if first <= about['ToYear']: out.append(dict(f, properties=dict(about, FromYear=first)))
    # Feature by feature, because the whole file does not fit into memory.
    with open(file, 'w') as target:
        for n, f in enumerate(out): target.write((',' if n else '{"type":"FeatureCollection","features":[') + json.dumps(dict(f, geometry=mapping(shapely.from_wkb(f['geometry'])))))
        target.write(']}')
    print(len(out), 'areas')

if __name__ == '__main__': main()
