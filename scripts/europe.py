"""Finer borders for the rest of Europe: python3 scripts/europe.py SOURCES

Run it after scripts/balkans.py and scripts/borders.py, which includes the step for Iberia. It reads SOURCES/fine/cliopatria.geojson
and writes it back with finer borders in the years of YEARS, for the scripts of the other maps. The Empire, Prussia, the
Teutonic Order and the lands of KEPT stay as those scripts drew them.

Cliopatria follows a coarse grid with long straight lines. Two sources replace them:
1. OpenHistoricalMap, wherever it draws a state of the year with nearly the same extent, see SAME.
2. Elsewhere natural lines: each river basin, divided along the larger rivers, goes to the state that holds most of it. So
   borders follow rivers and ridges close to the coarse line. They are approximate, no more exact than Cliopatria itself.

SOURCES holds, besides the files of borders.py,
  planet.osm.pbf        https://planet.openhistoricalmap.org/planet/ (24 December 2026), only to make ohm-europe.geojson. CC0
                        except where a line names another licence. Boundaries with lines under other licences than CC BY are left out
  ne_10m_rivers_lake_centerlines.geojson, ne_10m_rivers_europe.geojson   Natural Earth (public domain)
  terrarium/            is filled with heights from https://registry.opendata.aws/terrain-tiles/
"python3 scripts/europe.py SOURCES sources" makes SOURCES/ohm-europe.geojson and SOURCES/cells-eu.npz from them (needs osmium,
pyflwdir, rasterio, SciPy, about 15 minutes). Later runs need only Shapely 2.1 and NumPy.
"python3 scripts/europe.py SOURCES louis gallia" changes these two built maps instead, once after "borders.py SOURCES louis gallia".
"python3 scripts/europe.py SOURCES finland" gives the Danish map the north and east of Sweden in the Kalmar Union, after scripts/denmark.py.
"""
import json, math, re, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box, mapping, shape
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parent))
import borders
import ohm
from iberia import REGION as IBERIA
from realms import ZONE

WINDOW = box(-25, 34, 69, 71.8)
# Areas that other scripts draw: Iberia, the Balkans with Anatolia (ZONE), North Africa and the Levant. Basins with their middle in
# one of them keep what they have, so that the edge of an area lies on a natural line too.
KEPT = [
    [(-25, 34), (-25, 45), (-2.4, 45), (-1.75, 43.36), (-1.2, 43.3), (-.7, 42.95), (.6, 42.85), (1.8, 42.65), (2.2, 42.9), (3.3, 42.95), (4.6, 41.5), (4.6, 34)],
    ZONE,
    [(4.6, 34), (4.6, 37.6), (11.3, 38), (11.7, 35.4), (19, 35), (19, 34)]]
FIXED = {'Teutonic Order', 'Livonian Conference', 'Duchy of Prussia', 'Livonian Order', 'Margraviate of Brandenburg', 'Electorate of Brandenburg', 'Brandenburg-Prussia', 'Kingdom of Prussia'}
# OpenHistoricalMap counts as the same state from this share of common land on.
SAME = .8
# These differ more, mostly because Cliopatria leaves the far north empty.
KNOWN = {('Old Kingdom of Norway', 'Kingdom of Norway'): .6, ('Kingdom of Sweden', 'Kingdom of Sweden'): .6, ('Kingdom of Sweden', 'Sweden'): .6, ('Swedish Empire', 'Swedish Empire'): .6, ('Kingdom of England', 'Kingdom of England'): .6,
         ('Kingdom of Scotland', 'Kingdom of Scotland'): .6, ('Papal States', 'Papal States'): .6, ('Kingdom of Naples', 'Kingdom of Naples'): .6, ('Kingdom of Poland', 'Kingdom of Poland'): .65, ('Kingdom of Hungary', 'Kingdom of Hungary'): .65,
         ('Grand Duchy of Lithuania', 'Grand Duchy of Lithuania'): .65, ('Grand Principality of Moscow', 'Grand Principality of Moscow'): .65, ('Tsardom of Russia', 'Tsardom of Russia'): .65,
         ('Polish-Lithuanian Commonwealth', 'Poland-Lithuania'): .65}
YEARS = [int(y) for y in '''390 395 420 450 460 480 500 511 526 555 565 568 590 600 620 633 655 660 687 700 720 740 760 780 800 814 843 870 900 920 970 987 1000 1025 1030 1054 1090 1095 1096 1100 1105 1118 1130 1140 1146 1160
1170 1180 1185 1188 1190 1195 1204 1206 1210 1214 1216 1220 1227 1230 1236 1241 1250 1254 1260 1265 1266 1275 1279 1280 1290 1294 1307 1310 1314 1319 1328 1330 1333 1337 1344 1347 1350 1352 1355 1360
1363 1375 1380 1389 1390 1398 1400 1404 1405 1412 1419 1422 1425 1429 1430 1440 1444 1445 1450 1451 1452 1453 1461 1465 1470 1480 1481 1484 1485 1490 1494 1495 1497 1500 1502 1505 1508 1510 1513 1517
1520 1524 1530 1539 1550 1555 1559 1560 1566 1575 1580 1590 1595 1598 1600 1601 1615 1618 1620 1622 1625 1636 1639 1640 1643 1645 1650 1659 1660 1661 1665 1670 1675 1680 1683 1688 1689 1690 1697 1699
1700 1710 1715 1720 1721 1725 1730 1735 1738 1740 1757 1760 1765 1766 1776 1785 1786 1789 1796 1797 1799 1800 1815 1835 1855 1865 1885 1914'''.split()]

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == 'Polygon' and not p.is_empty]
def rim(area): return shapely.union_all([p.boundary for p in parts(area)])
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)

# ---- Sources ----
def extract(source, window=WINDOW, to='ohm-europe', since=400):
    """SOURCES/ohm-europe.geojson: every state of Europe from 400 to 1950, or of another window for scripts/asia.py, with its number, first and last year, name and level."""
    import osmium
    file, bounds = str(source / 'planet.osm.pbf'), []
    for r in osmium.FileProcessor(file, osmium.osm.RELATION).with_filter(osmium.filter.KeyFilter('boundary')):
        first, last = ohm.year(r.tags.get('start_date')), ohm.year(r.tags.get('end_date'))
        if first is None or first > 1950 or last is not None and last < since or r.tags.get('admin_level', '0') not in '0234': continue
        bounds.append((r.id, first, last or 9999, dict(r.tags), [m.ref for m in r.members if m.type == 'w']))
    need, ways, nodes, at = {w for *_, ws in bounds for w in ws}, {}, set(), {}
    for w in osmium.FileProcessor(file, osmium.osm.WAY).with_filter(osmium.filter.IdFilter(need)):
        ways[w.id] = [n.ref for n in w.nodes], w.tags.get('license', '')
        nodes.update(ways[w.id][0])
    for n in osmium.FileProcessor(file, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(nodes)): at[n.id] = n.lon, n.lat
    west, south, east, north = window.bounds
    global feature
    def feature(bound):
        ident, first, last, tags, members = bound
        lines = [l for w in members if w in ways if len(l := [at[n] for n in ways[w][0] if n in at]) > 1]
        if not any(west < x < east and south < y < north for l in lines for x, y in l[::20]): return
        if any(re.search(r'\bSA\b|\bNC\b|share|noncommercial|odbl', text, re.I) for text in [tags.get('license', ''), *(ways[w][1] for w in members if w in ways)]): return
        area = shapely.set_precision(shapely.make_valid(ohm.faces(lines).simplify(.0008)) & window, 1e-5)
        if area.area > .002: return dict(type='Feature', geometry=mapping(area), properties=dict(id=ident, first=first, last=last, level=tags.get('admin_level', ''), en=tags.get('name:en') or tags.get('name', '')))
    with get_context('fork').Pool(4) as pool: features = [f for f in pool.imap(call, bounds, chunksize=8) if f]
    (source / f'{to}.geojson').write_text(json.dumps(dict(type='FeatureCollection', features=features), ensure_ascii=False), encoding='utf-8')
    print(len(features), 'boundaries')

def call(bound): return feature(bound)

ZOOM, LEFT, RIGHT, TOP, BOTTOM = 7, 55, 88, 26, 51
def basins(source, name='cells-eu', window=(-30, 30, 75, 73)):
    """SOURCES/cells-eu.npz: river basins of about 100 square kilometres and more, divided along the larger rivers."""
    import urllib.request
    from concurrent.futures import ThreadPoolExecutor
    import pyflwdir
    from PIL import Image, ImageDraw
    from rasterio.features import shapes
    from scipy import ndimage
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    folder, side = source / 'terrarium', 2 ** ZOOM
    folder.mkdir(exist_ok=True)
    def tile(x, y):
        file = folder / f'{ZOOM}-{x}-{y}.png'
        if not file.exists(): file.write_bytes(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{ZOOM}/{x}/{y}.png', timeout=60).read())
        a = np.asarray(Image.open(file).convert('RGB')).astype(np.float32)
        return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    with ThreadPoolExecutor(16) as pool: heights = np.block([list(pool.map(lambda x: tile(x, y), range(LEFT, RIGHT + 1))) for y in range(TOP, BOTTOM + 1)])
    high, wide = heights.shape
    def pixel(lon, lat): return ((lon + 180) / 360 * side - LEFT) * 256, ((1 - math.asinh(math.tan(math.radians(max(-60, min(84, lat))))) / math.pi) / 2 * side - TOP) * 256
    def features(name): return [f for f in json.load(open(source / f'{name}.geojson'))['features'] if f['geometry']]
    def drawn(paint):
        image = Image.new('L', (wide, high))
        paint(ImageDraw.Draw(image))
        return np.asarray(image).astype(bool)
    def coast(draw):
        for f in features('ne_10m_land'):
            for ring, *_ in [f['geometry']['coordinates']] if f['geometry']['type'] == 'Polygon' else f['geometry']['coordinates']: draw.polygon([pixel(*p) for p in ring], fill=1)
    def rivers(rank):
        def paint(draw):
            for f in features('ne_10m_rivers_lake_centerlines') + features('ne_10m_rivers_europe'):
                if f['properties'].get('scalerank', 9) > rank: continue
                for line in [f['geometry']['coordinates']] if f['geometry']['type'] == 'LineString' else f['geometry']['coordinates']:
                    near = [pixel(*p[:2]) for p in line if window[0] < p[0] < window[2] and window[1] < p[1] < window[3]]
                    if len(near) > 1: draw.line(near, fill=1)
        return paint
    land, large = drawn(coast), drawn(rivers(8))
    heights[drawn(rivers(99))] -= 60
    heights[~land] = -9999
    flow = pyflwdir.from_dem(heights, nodata=-9999, outlets='edge', latlon=False)
    lat = np.arctan(np.sinh(np.pi * (1 - 2 * (TOP + (np.arange(high) + .5) / 256) / side)))
    area = flow.accuflux(np.repeat(((40075 / (side * 256) * np.cos(lat)) ** 2)[:, None], wide, 1).astype(np.float32))
    # Each stretch of a stream between two confluences has a basin.
    stream, down, here = (area > 90).ravel(), flow.idxs_ds, np.arange(high * wide)
    valid, inflow = down >= 0, np.zeros(high * wide, np.int32)
    np.add.at(inflow, down[stream & valid & (down != here)], 1)
    ends = np.flatnonzero(stream & valid & ((down == here) | (inflow[np.where(valid, down, 0)] >= 2)))
    basin = flow.basins(idxs=ends, ids=np.arange(1, len(ends) + 1).astype(np.uint32)).astype(np.int64)
    # The larger rivers divide them.
    free = np.where(land & ~large & (area <= 4000), basin, 0)
    ids, inside = here.reshape(high, wide), free > 0
    across, along = inside[:, 1:] & (free[:, 1:] == free[:, :-1]), inside[1:] & (free[1:] == free[:-1])
    one, two = np.concatenate([ids[:, 1:][across], ids[1:][along]]), np.concatenate([ids[:, :-1][across], ids[:-1][along]])
    label = connected_components(coo_matrix((np.ones(len(one), bool), (one, two)), shape=(high * wide,) * 2), directed=False)[1].reshape(high, wide)
    large_enough = inside & (np.bincount(label[inside], minlength=label.max() + 1)[label] >= 60)
    row, column = ndimage.distance_transform_edt(~large_enough, return_distances=False, return_indices=True)
    mask = ndimage.binary_dilation(land, iterations=12)
    label = np.unique(np.where(mask, label[row, column], -1), return_inverse=True)[1].reshape(high, wide).astype(np.int32)
    cells = shapely.coverage_simplify(np.array([Polygon(g['coordinates'][0], g['coordinates'][1:]) for g, _ in shapes(label, mask=mask, connectivity=4)]), 1.6)
    def back(p): return np.stack([(p[:, 0] / 256 + LEFT) / side * 360 - 180, np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (p[:, 1] / 256 + TOP) / side))))], 1)
    cells = shapely.set_precision(shapely.make_valid(shapely.transform(cells, back)), 1e-5)
    np.savez_compressed(source / f'{name}.npz', wkb=np.array(shapely.to_wkb(cells), dtype=object))
    print(len(cells), 'basins')

# ---- Borders ----
def shares(states, cells):
    """For every cell the number of the state that holds most of it, or -1."""
    tree, found = shapely.STRtree(cells), [[] for _ in cells]
    for n, area in enumerate(states):
        shapely.prepare(area)
        near = tree.query(area, predicate='intersects')
        whole = shapely.contains_properly(area, cells[near])
        for c in near[whole]: found[c].append((SIZE[c], n))
        rest = near[~whole]
        for c, a in zip(rest, shapely.area(shapely.intersection(cells[rest], area))): found[c].append((a, n))
    return found
def carry(year, names, outside, fixed):
    """Areas of a year outside the fixed land, moved to finer borders, by their number, and the names that OpenHistoricalMap knows."""
    # Basins outside the fixed areas, cut at their edge.
    shapely.prepare(fixed)
    touch, within = shapely.intersects(fixed, CELLS), shapely.contains_properly(fixed, CELLS)
    cells = CELLS.copy()
    edge = touch & ~within
    cells[edge] = shapely.difference(CELLS[edge], fixed)
    keep = ~within & (shapely.area(cells) > 1e-5)
    global SIZE
    cells, ground = cells[keep], GROUND[keep]
    SIZE = shapely.area(cells)
    found = shares(outside, cells)
    owner = np.full(len(cells), -1)
    for c, held in enumerate(found):
        if not held: continue
        most, n = max(held)
        # The coarse coast leaves strips of land free. Inland, land without a state stays free.
        if sum(a for a, _ in held) > (.12 if ground[c] else .5) * SIZE[c]: owner[c] = n
    loose = np.flatnonzero((owner < 0) & ground)
    if len(loose) and names:
        near = shapely.STRtree(outside).query_nearest(cells[loose], max_distance=.2, all_matches=False)
        owner[loose[near[0]]] = near[1]
    # States that OpenHistoricalMap knows with nearly the same extent.
    exact, bound = {}, shapely.make_valid(fixed.simplify(.01))
    ready = [(m, rough, rough.area) for m, (_, first, last, area, _) in enumerate(OHM) if first <= year < last for rough in [area - bound] if rough.area > .02]
    for n, area in enumerate(outside):
        here = shapely.make_valid(area.simplify(.02)) & ROUGH
        if here.area < .05: continue
        found = [(near / (here.area + size - near), m) for m, rough, size in ready if shapely.box(*rough.bounds).intersects(here) and min(size, here.area) > .5 * max(size, here.area) for near in [(rough & here).area]]
        best = max((f for f in found if f[0] > KNOWN.get((names[n], OHM[f[1]][0]), SAME)), default=None)
        if best: exact[n] = best
    taken, new = Polygon(), {}
    for n, (match, m) in sorted(exact.items(), key=lambda e: -e[1][0]):
        new[n] = solid(solid(shape(OHM[m][4])) - fixed - taken)
        taken = solid(taken | new[n])
    # Its outline can hold lands that were states of their own, such as the Cossacks within Russia. They keep their land.
    lost = {n: [m] for n, area in enumerate(outside) if n not in exact and area.area > .2 for m in exact if (new[m] & area).area > .5 * area.area}
    apart = divide(lost, outside, new)
    for n, (m,) in lost.items(): new[m] = solid(new[m] - apart[n])
    shapely.prepare(taken)
    slivers = []
    for n in range(len(names)):
        mine = unary_union(cells[owner == n]) if (owner == n).any() else Polygon()
        rest = solid(mine - taken)
        if n not in exact: new[n] = solid(rest | apart[n]) if n in apart else rest
        else: slivers += [(n, p) for p in parts(rest)]
    # What a state held beyond its finer border goes to the neighbour, larger pieces far from it stay.
    tree = [new[n] for n in range(len(names))]
    shapely.prepare(tree)
    for n, piece in slivers:
        beside = [((rim(piece) & rim(tree[m])).length if m != n else 0, m) for m in range(len(names)) if tree[m].intersects(piece)]
        length, m = max(beside, default=(0, n))
        if not length or piece.area > 1.5: m = n
        new[m] = new[m] | piece
    # Cliopatria leaves small holes in states, mostly at coasts and lagoons.
    held = shapely.union_all([fixed, *new.values()], grid_size=1e-5)
    for hole in [Polygon(ring) for p in parts(held) for ring in p.interiors]:
        if hole.area > .3 or not (hole & LAND).area: continue
        if not any(a.intersects(hole) for a in new.values()): continue
        length, n = max(((rim(hole) & rim(new[n])).length, n) for n in new if new[n].intersects(hole))
        if length: new[n] = new[n] | hole
    return new, [(names[n], OHM[m][0], round(q, 2)) for n, (q, m) in exact.items()]
def lands(names, areas):
    """The states that lie mostly within larger ones, such as the Cossacks within Russia: {number: numbers of the larger ones}."""
    size, shell = [a.area for a in areas], shapely.make_valid(shapely.simplify(areas, .02)) if areas else []
    tree, inner = shapely.STRtree(shell), {}
    for n, area in enumerate(shell):
        over = [int(m) for m in tree.query(area, predicate='intersects') if size[m] > size[n] and (shell[m] & area).area > .6 * area.area]
        if over: inner[n] = over
    return inner
def divide(inner, areas, new):
    """The areas of these states: each basin of the larger state goes to the one that holds most of it there."""
    done = {}
    # A state within several larger ones belongs to the smallest of them.
    within = {n: min((m for m in over if m not in inner), key=lambda m: areas[m].area, default=None) for n, over in inner.items()}
    global SIZE
    for m in {m for m in within.values() if m in new and new[m].area}:
        # Where they overlap each other, the smaller one comes first.
        mine = sorted((n for n in within if within[n] == m), key=lambda n: -areas[n].area)
        # Only the basins around these states matter, the others stay with the larger one.
        frame = shapely.box(*shapely.union_all([areas[n].envelope for n in mine]).buffer(.4).bounds)
        whole = solid(new[m] & frame)
        held = [solid((areas[m] & frame) - unary_union([areas[n] for n in mine])), *(areas[n] for n in mine)]
        shapely.prepare(whole)
        cells = CELLS[shapely.intersects(whole, CELLS)]
        inside = shapely.contains_properly(whole, cells)
        cells[~inside] = shapely.intersection(cells[~inside], whole)
        SIZE = shapely.area(cells)
        owner = np.array([max(h)[1] if h else -1 for h in shares(held, cells)], int)
        loose = np.flatnonzero((owner < 0) & (SIZE > 0))
        if len(loose):
            near = shapely.STRtree(held).query_nearest(cells[loose], all_matches=False)
            owner[loose[near[0]]] = near[1]
        for i, n in enumerate(mine, 1): done[n] = solid(unary_union(cells[owner == i])) if (owner == i).any() else Polygon()
    return done
def improve(year):
    """The states of Cliopatria in a year, as {name: area}, for those that change."""
    old = defaultdict(list)
    for name, first, last, wkb in FEATURES:
        if first <= year <= last: old[name].append(solid(shapely.from_wkb(wkb)))
    old = {n: a for n, a in ((n, unary_union(a)) for n, a in old.items()) if a.intersects(WINDOW)}
    inner = {n: a & WINDOW for n, a in old.items()}
    empire = unary_union([a for (first, last), rows in STAGES.items() if first <= year <= last for _, _, a in rows])
    orders = [a for n, a in inner.items() if n in FIXED]
    # The states of Iberia keep their borders to France, which run through some basins.
    spain = [part for a in inner.values() for part in [a & IBERIA] if part.area and (part & ZONES).area > .5 * part.area]
    fixed = solid(shapely.union_all([ZONES, empire, *orders, *spain], grid_size=1e-5))
    names = [n for n in inner if n not in FIXED and not (inner[n] - fixed).area < 1e-4]
    outside = [solid(inner[n] - fixed) for n in names]
    within = lands(names, outside)
    free = [n for n in range(len(names)) if n not in within]
    new, exact = carry(year, [names[n] for n in free], [outside[n] for n in free], fixed)
    new = {free[i]: a for i, a in new.items()}
    new |= divide(within, outside, new)
    out = {}
    for n, name in enumerate(names): out[name] = solid(shapely.union_all([a for a in (new.get(n, outside[n]), inner[name] & fixed, old[name] - WINDOW) if not a.is_empty], grid_size=1e-5))
    return year, out, exact
def prepare(source):
    global CELLS, GROUND, LAND, ROUGH, ZONES, STAGES, OHM, FEATURES
    borders.REGION = box(2, 41, 24, 56)
    STAGES = borders.territories()
    CELLS = shapely.from_wkb(np.load(source / 'cells-eu.npz', allow_pickle=True)['wkb'])
    CELLS = CELLS[shapely.intersects(CELLS, WINDOW)]
    LAND = unary_union([shape(f['geometry']).buffer(0) & WINDOW for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])
    shapely.prepare(LAND)
    # Basins at the coast.
    GROUND = ~shapely.contains_properly(LAND, CELLS)
    zones = unary_union([z if z is ZONE else Polygon(z) for z in KEPT])
    ZONES = solid(unary_union(CELLS[shapely.contains(zones, shapely.point_on_surface(CELLS))]))
    # Outlines good enough for comparing, and the exact ones as they are in the file.
    ROUGH = shapely.make_valid(LAND.simplify(.02))
    OHM = []
    for f in json.load(open(source / 'ohm-europe.geojson'))['features']:
        p = f['properties']
        if p['level'] not in ('2', '3'): continue
        OHM.append((p['en'], p['first'], p['last'], shapely.make_valid(shape(f['geometry']).simplify(.02)) & ROUGH, f['geometry']))
    print(len(CELLS), 'basins,', len(OHM), 'boundaries', flush=True)

def renewed(old, year, march, keep):
    """The areas of a built map on the finer borders outside the Empire and keep, in place of the function in borders.py."""
    empire = unary_union([a for (first, last), rows in STAGES.items() if first <= year <= last for _, _, a in rows])
    # Between Rethel and Domrémy the old districts miss the line of the Empire by up to 20 km, so France reaches up to that line.
    if year < 1552: keep = shapely.difference(keep, box(4.7, 48.1, 6.1, 49.8), grid_size=1e-5)
    fixed = solid(shapely.union_all([ZONES, empire, keep], grid_size=1e-5))
    names = [n for n, a in old.items() if (a - fixed).area > 1e-4]
    new, exact = carry(year, [str(n) for n in names], [solid(old[n] - fixed) for n in names], fixed)
    # A map that ends at the coast keeps it.
    coast = LAND if all((a - LAND).area < .1 * a.area for a in old.values()) else WINDOW
    print(year, exact, flush=True)
    finer = {n: solid(shapely.union_all([new[i] & coast, old[n] & fixed, old[n] - WINDOW], grid_size=1e-5)) for i, n in enumerate(names)}
    return borders.seamless(old | finer, unary_union([a.envelope for a in old.values()]).envelope)

def finland(source):
    """Finland in the Kalmar Union, whose eastern border scripts/denmark.py draws as a straight line, and the north of Sweden."""
    file = next(f for f in (source / 'fine/cliopatria.geojson', source / 'cliopatria.geojson') if f.exists())
    union = next(shape(f['geometry']) for f in json.load(open(file))['features'] for p in [f['properties']] if p['Name'] == 'Kalmar Union' and p['FromYear'] <= 1444 <= p['ToYear'])
    land = unary_union([shape(f['geometry']).buffer(0) & box(14, 59, 32, 72) for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])
    units = borders.load('denmark/map')['units']
    for name, unit, tolerance, least in (('map', 1000, .008, 1e-3), ('detail', 10000, .0012, 1e-5)):
        data = borders.load(f'denmark/{name}')
        points = lambda line: np.cumsum(np.array(line).reshape(-1, 2), axis=0) / unit
        old = {u: solid(unary_union([shapely.make_valid(Polygon(points(r))) for r in data['areas'][n] if len(r) > 6]))
               for n, u in enumerate(units) if u in ('FI', 'SE', 'NO', 'JA')}
        finland, beside = units.index('FI'), {units.index(u): old[u] for u in ('SE', 'NO', 'JA')}
        others = unary_union(list(beside.values()))
        # Strips along Norway and Sweden are only the difference between two sources.
        new = solid((union & land) - others)
        new = [p for p in parts(new.buffer(-.04).buffer(.045) & new) if p.area > .05]
        new = solid(unary_union([*new, *(p for p in parts(old['FI']) if p.area < .2)]) - others)
        new = solid(new.simplify(tolerance) - others)
        data['areas'][finland] = borders.packed(new, unit, least)
        # Lines between two parts of the realm carry the numbers of both, those towards other realms -1.
        coast, around, lines = land.boundary.buffer(.02), new.buffer(.03), []
        def add(pair, line):
            for l in shapely.get_parts(shapely.line_merge(line)):
                if l.geom_type == 'LineString' and l.length > .3: lines.append([*pair, *(int(v) for v in np.diff(np.rint(np.array(l.coords) * unit).astype(int), axis=0, prepend=np.zeros((1, 2), int)).ravel())])
        for b in data['borders']:
            if finland in b[:2]: continue
            if -1 in b[:2] and max(b[:2]) in beside: add(b[:2], LineString(points(b[2:])) - around)
            else: lines.append(b)
        edge = rim(shapely.set_precision(new, 1 / unit)) - coast
        for n, area in beside.items():
            near = area.buffer(.02)
            add((n, finland), edge & near)
            edge -= near
        add((-1, finland), edge)
        data['borders'] = lines
        borders.save(f'denmark/{name}', data)

if __name__ == '__main__':
    source = Path(sys.argv[1])
    if 'finland' in sys.argv: finland(source), sys.exit()
    if 'sources' in sys.argv: extract(source), basins(source); sys.exit()
    built = [f for f in (borders.louis, borders.gallia) if f.__name__ in sys.argv]
    if built:
        prepare(source)
        borders.renewed, borders.REGION = renewed, box(-6, 41, 24, 56)
        for change in built: change()
        sys.exit()
    file = source / 'fine/cliopatria.geojson'
    data = json.load(open(file))
    only = [int(y) for y in sys.argv[2:]] or YEARS
    inside = lambda p: p['Type'] == 'POLITY' and p['Name'][0] != '(' and p['ToYear'] >= min(only) and p['FromYear'] <= max(only)
    changing = [f for f in data['features'] if inside(f['properties'])]
    FEATURES = [(p['Name'], p['FromYear'], p['ToYear'], shapely.to_wkb(shape(f['geometry']))) for f in changing for p in [f['properties']]]
    prepare(source)
    fine = {}
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        for year, areas, exact in pool.map(improve, only):
            fine[year] = areas
            print(year, len(areas), exact, flush=True)
    out = [f for f in data['features'] if not inside(f['properties'])]
    done = set()
    for f in changing:
        about = f['properties']
        first = about['FromYear']
        for year in [y for y in only if about['FromYear'] <= y <= about['ToYear'] and about['Name'] in fine[y]]:
            if first < year: out.append(dict(f, properties=dict(about, FromYear=first, ToYear=year - 1)))
            area = fine[year][about['Name']]
            if not area.is_empty and (about['Name'], year) not in done: out.append(dict(f, properties=dict(about, FromYear=year, ToYear=year), geometry=mapping(area)))
            done.add((about['Name'], year))
            first = year + 1
        if first <= about['ToYear']: out.append(dict(f, properties=dict(about, FromYear=first)))
    file.write_text(json.dumps(dict(data, features=out)))
    print(len(out), 'areas')
