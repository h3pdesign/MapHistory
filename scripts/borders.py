"""Give the other maps the finer borders of the Holy Roman Empire: python3 scripts/borders.py SOURCES

Cliopatria follows a coarse grid, up to 25 km beside the real border, for instance around Brandenburg. This script moves
its states onto the territories of public/germany, which scripts/germany.py takes from OpenHistoricalMap, and writes
SOURCES/fine/cliopatria.geojson for the years in YEARS. All other sources are linked into SOURCES/fine, so that the
scripts of the other maps run with that folder, for example "python3 scripts/prussia.py SOURCES/fine".

Within the Empire each territory goes to the state of Cliopatria that holds most of it. Territories that several states
share are cut along their borders, and Brandenburg always gets its own. Beyond the Empire its neighbours reach up to its border.
The Teutonic Order, Livonia, the Duchy of Prussia and Courland get their borders from SOURCES/ohm-baltic.geojson, see baltic().
A second step, scripts/iberia.py, does the same for Spain and Portugal. It reads SOURCES/iberia.npz.

"python3 scripts/borders.py SOURCES sevenyears louis gallia denmark" changes these four maps in public/ instead. Run it once after
the scripts that build them.
"""
import collections, json, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from functools import lru_cache
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Polygon, box, mapping, shape
from shapely.ops import unary_union

import iberia
import ohm

root = Path(__file__).resolve().parents[1]
# The years whose borders the scripts of other maps read.
YEARS = [int(y) for y in '''987 1025 1095 1096 1100 1105 1118 1130 1140 1146 1160 1170 1185 1188 1190 1195 1204 1206 1210 1214 1216 1220 1227 1230 1236 1241 1250 1254 1260 1265 1266 1275 1279 1280 1290 1294 1307 1310 1314 1319 1330 1333 1335 1337 1344 1347 1350 1352 1355 1360 1363 1366
1375 1378 1380 1389 1390 1398 1400 1404 1405 1412 1419 1422 1425 1429 1430 1440 1444 1445 1450 1451 1452 1453 1461 1465 1470 1481 1485 1490 1494 1495 1500 1502 1505 1508 1510 1513 1517 1520 1524 1530 1550 1560
1566 1580 1590 1598 1600 1618 1620 1622 1625 1639 1640 1645 1660 1665 1670 1680 1683 1688 1689 1690 1697 1699 1700 1710 1715 1720 1721 1725 1730 1738 1740 1757 1760 1766 1776 1785 1786 1789 1796 1797
1799'''.split()]
# Further years that only the maps of Spain and Portugal need.
IBERIA = [int(y) for y in '''395 420 450 460 480 500 510 511 526 555 565 568 590 600 620 633 655 660 687 700 720 740 760 780 800 814 843 870 900 920 970 1000 1030 1040 1054
1090 1180 1328 1415 1462 1484 1487 1511 1521 1534 1546 1559 1565 1579 1580 1601 1624 1641 1643 1644 1648 1655 1659 1661 1662 1668 1678 1681 1684 1713 1756 1800
1801 1812 1815 1850 1860 1871 1900 1907 1919 1930 1980'''.split()]
OWN = {'Margraviate of Brandenburg', 'Electorate of Brandenburg', 'Brandenburg-Prussia', 'Kingdom of Prussia'}
EMPIRE = '(Holy Roman Empire)'
MARCH = {'Brandenburg', 'Prussia', 'Duchy of Prussia'}

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def steps(line): return np.cumsum(np.array(line).reshape(-1, 2), axis=0) / 10000
@lru_cache(None)
def folded(first):
    """The rings of a stage with a file of its own, see sheet() in scripts/germany.py."""
    file = root / f'public/germany/{first}-detail.json'
    if not file.exists(): return None
    data = json.loads(file.read_text())
    lines = [steps(l[2:]) for l in data['lines']]
    return [[np.vstack([lines[n] if n >= 0 else lines[~n][::-1] for n in ring]) for ring in rings] for rings in data['areas']]
def territories():
    """Stages of public/germany as first and last year with [name, area]."""
    rows = json.load(open(root / 'public/germany/map.json'))['rows']
    whole = json.load(open(root / 'public/germany/detail.json'))['areas']
    stages = defaultdict(list)
    for first, last, status, units, en, *_ in rows:
        if not 962 <= first <= 1805: continue
        area, own = Polygon(), folded(first)
        for unit in units:
            for line in own[unit] if own else [steps(r) for r in whole[unit]]:
                if len(line) > 3: area = area.symmetric_difference(shapely.make_valid(Polygon(line)))
        # Lands of Prussia outside the Empire carry a capital letter.
        stages[first, last].append((en if en or status != 'P' else 'Prussia', status, solid(area)))
    return stages
def rows_of(year): return next(r for (first, last), r in STAGES.items() if first <= year <= last)
def improve(year):
    """The states of Cliopatria in a year, as {name: area}, for those that change."""
    states = {f['properties']['Name']: solid(shape(f['geometry'])) for f in FEATURES if f['properties']['FromYear'] <= year <= f['properties']['ToYear']}
    new = within(year, states) if year in YEARS else {}
    return year, new | iberia.refine(SOURCE, year, {n: a for n, a in (states | new).items() if n != EMPIRE and not a.is_empty})
def within(year, states):
    """The first step, for the Empire."""
    rows = rows_of(year)
    old = {n: a for n, a in states.items() if (a.intersects(REGION) or a.intersects(NORTH)) and n != EMPIRE}
    # The border of the Empire itself, which some maps draw.
    empire = unary_union([a for _, status, a in rows if status > 'Z'])
    return baltic(year, moved(old, rows, next((n for n in old if n in OWN), None)), empire) | {EMPIRE: solid(empire.buffer(.01).buffer(-.01))}
def moved(old, rows, march):
    """States as {name: area} on the territories of a stage. march is the name of Brandenburg among them."""
    # The margin takes in the coarse coast of Cliopatria, which lies up to 25 km beside the real one.
    whole = solid(unary_union([a for _, status, a in rows]).buffer(.01).buffer(-.01))
    new = {n: [a - whole] for n, a in old.items()}
    shapely.prepare(whole)
    for name, status, area in rows:
        if march and name in MARCH: new[march].append(area); continue
        for piece in parts(area):
            shares = sorted((((a & piece).area, n) for n, a in old.items() if n != march and a.intersects(piece)), reverse=True)
            if not shares: shares = [(0, min((n for n in old if n != march), key=lambda n: old[n].distance(piece)))]
            if len(shares) == 1 or piece.area < .4 or shares[0][0] > .75 * piece.area: new[shares[0][1]].append(piece); continue
            left = piece
            for share, n in shares:
                got = left & old[n]
                new[n].append(got); left = left - got
            # What only Brandenburg held in the coarse borders goes to the neighbour.
            for bit in parts(solid(left)): new[min((n for _, n in shares), key=lambda n: old[n].distance(bit))].append(bit)
    # Strips outside the Empire that a state of the Empire had by mistake go to the neighbour outside.
    beyond = {n for n, a in old.items() if (a & whole).area < .5 * a.area}
    for n in list(old):
        if n in beyond and n != march: continue
        kept = []
        for bit in parts(solid(new[n][0])):
            near = [m for m in beyond if m != n and old[m].distance(bit) < .02]
            if near and (n == march or bit.area < 1.5 and bit.intersects(LAND)): new[max(near, key=lambda m: (old[m] & bit.buffer(.05)).area)].append(bit)
            elif n != march: kept.append(bit)
        new[n][0] = unary_union(kept) if kept else Polygon()
    return {n: solid(unary_union(a)) for n, a in new.items()}

@lru_cache(None)
def known(name, year):
    """A boundary of OpenHistoricalMap around the Baltic in a year."""
    return unary_union([r[5] for r in BALTIC if r[3] == name and r[0] <= year < r[1]])
def baltic(year, states, empire):
    """The same states, with the Order, Livonia, the Duchy of Prussia and Courland on borders of OpenHistoricalMap."""
    order, livonia = 'State of the Teutonic Order', known('State of the Teutonic Order', 1300)
    livonia = unary_union([livonia, *[known(n, 1300) for n in ('Archbishopric of Riga', 'Bishopric of Courland', 'Bishopric of Dorpat', 'Bishopric of Ösel-Wiek')]])
    # Estonia was Danish until 1346.
    if year < 1346: livonia = livonia - known('Duchy of Estonia', 1300)
    fine = {}
    if 1241 <= year < 1526 and 'Teutonic Order' in states:
        area = known(order, 1460) if year < 1466 else known(order, 1500)
        # Danzig and Pomerelia from 1309, Samogitia from 1404 to 1411.
        if year < 1309: area = unary_union([p for p in parts(area - known('Pomeranian Voivodeship', 1500)) if p.centroid.x > 18])
        if 1402 <= year < 1411: area = area | known('Duchy of Samogitia', 1400)
        if 'Livonian Conference' not in states: area = area | livonia
        # The land was won step by step until 1290. That line comes from Cliopatria.
        if year < 1290: area = area & states['Teutonic Order'].buffer(.1).buffer(-.05)
        fine['Teutonic Order'] = area
    if 'Livonian Conference' in states and year < 1561: fine['Livonian Conference'] = livonia
    if 'Duchy of Prussia' in states: fine['Duchy of Prussia'] = known('Duchy of Prussia', 1600)
    if 'Duchy of Courland' in states: fine['Duchy of Courland'] = known('Duchy of Courland and Semigallia', 1700)
    if not fine: return states
    # At the coast an area reaches out to sea, as those of Cliopatria do.
    fine = {n: solid(a.buffer(.002) - empire) for n, a in fine.items()}
    fine = {n: solid(a | (a.buffer(.15) - COAST - unary_union([b for m, b in fine.items() if m != n]))) for n, a in fine.items()}
    whole = unary_union(list(fine.values()))
    new = {n: [solid(a - whole)] for n, a in states.items() if n not in fine}
    near = {n: a for n, a in states.items() if n not in fine and a.distance(whole) < .3}
    for n in fine:
        # The Neumark within the Empire keeps the borders of its stage there.
        kept = [fine[n], *([states[n] & empire] if n == 'Teutonic Order' else [])]
        for bit in parts(solid((states[n] - whole - empire) & COAST)):
            # What the coarse border held too much goes to the neighbour, islands far away stay.
            shares = [(a.intersection(bit.buffer(.03)).area, m) for m, a in near.items() if a.distance(bit) < .02]
            if shares and max(shares)[0] > 0: new[max(shares)[1]].append(bit)
            # The district of Pilten within Courland was under Poland itself.
            elif n == 'Duchy of Courland' and 'Polish-Lithuanian Commonwealth' in new: new['Polish-Lithuanian Commonwealth'].append(bit)
            elif bit.distance(fine[n]) > .3: kept.append(bit)
        new[n] = kept
    return {n: solid(unary_union(a)) for n, a in new.items()}

# Maps that are not made from Cliopatria alone, or whose sources are hard to get, are changed as they are built.
def joined(rings, unit):
    """The area of rings that count from point to point. A ring within another is a hole."""
    area = Polygon()
    for ring in rings:
        line = np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / unit
        if len(line) > 3: area = area.symmetric_difference(shapely.make_valid(Polygon(line)))
    return solid(area)
def packed(area, unit, least):
    out = []
    for p in parts(shapely.set_precision(area, 1 / unit)):
        if p.area < least: continue
        for ring in (p.exterior, *(h for h in p.interiors if Polygon(h).area >= least)):
            points = np.rint(np.array(ring.coords) * unit).astype(int)
            out.append([int(v) for v in np.diff(points, axis=0, prepend=0 * points[:1]).ravel()])
    return out
def seamless(areas, window):
    """The same areas as one net without gaps and overlaps, so that neighbours share their lines."""
    keys, owners = list(areas), list(areas.values())
    tree = shapely.STRtree(owners)
    cells, loose = [[] for _ in keys], []
    whole = unary_union(owners)
    for cell in shapely.get_parts(shapely.polygonize([shapely.union_all([a.boundary for a in owners], grid_size=1e-5)])):
        inside = cell.representative_point()
        hit = tree.query(inside, predicate='within')
        if len(hit): (cells[min(hit)] if cell.area > 2e-4 else loose).append(cell)
        elif cell.area < .02 and window.contains(inside): loose.append(cell)
    solids = [unary_union(c) for c in cells]
    tree = shapely.STRtree(solids)
    more = defaultdict(list)
    for cell in loose:
        near = tree.query(cell, predicate='dwithin', distance=1e-6)
        if len(near): more[max(near, key=lambda n: (solids[n].boundary & cell.boundary).length)].append(cell)
    return {k: solid(unary_union([a, *more[n]])) for n, (k, a) in enumerate(zip(keys, solids))}
def renewed(old, year, march=None, keep=Polygon()):
    """The areas of a built map on the finer borders. What lies in keep stays."""
    near = {k: a for k, a in old.items() if a.intersects(REGION)}
    rows = [[n, status, solid(a - keep)] for n, status, a in rows_of(year)]
    new = moved({k: solid(a - keep) for k, a in near.items()}, [r for r in rows if not r[2].is_empty], march)
    return old | seamless({k: solid(new[k] | (near[k] & keep)) for k in near}, REGION)
def thinner(areas, tolerance):
    keys = [k for k in areas if not areas[k].is_empty]
    return dict(zip(keys, shapely.coverage_simplify([areas[k] for k in keys], tolerance)))
def load(name): return json.loads((root / f'public/{name}.json').read_text())
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    (root / f'public/{name}.json').write_text(text)
    print(name, len(text) // 1024, 'KB')

def sevenyears():
    """The states of 1756 with their borders from scripts/sevenyears.py."""
    data, fine = load('sevenyears/map'), load('sevenyears/detail')
    names = [s[0] for s in data['states']]
    old = {n: joined(s[2], 10000) for n, s in enumerate(fine['shapes']) if not s[1]}
    new = renewed(old, 1756, names.index('Prussia'))
    changed = {n: a for n, a in new.items() if a is not old[n]}
    for target, unit, tolerance, least in ((data, 1000, .012, 1.5e-3), (fine, 10000, .003, 2e-4)):
        for n, area in thinner(changed, tolerance).items(): target['shapes'][n][2] = packed(area, unit, least)
    save('sevenyears/map', data); save('sevenyears/detail', fine)

def louis():
    """The states of each period from scripts/louis.py. France, its gains and Lorraine have better borders there."""
    data, fine = load('louis/map'), load('louis/detail')
    starts = [p[0] for p in data['periods']] + [1716]
    lines = [steps(a) for a in fine['arcs']]
    def area(refs):
        whole = Polygon()
        for ring in refs:
            points = np.vstack([lines[n] if n >= 0 else lines[~n][::-1] for n in ring])
            if len(points) > 3: whole = whole.symmetric_difference(shapely.make_valid(Polygon(points)))
        return solid(whole)
    march = next(n for n, s in enumerate(data['states']) if s[0] == 'Brandenburg-Prussia')
    shapes = [(s[0], s[1], area(s[2]), *s[3:]) for s in fine['shapes']]
    sets = []
    for first, after in zip(starts, starts[1:]):
        old = {s[0]: s[2] for s in shapes if not s[1] and s[3] <= first <= s[4]}
        keep = unary_union([a for n, a in old.items() if n in (0, 1, 2)])
        sets.append(renewed(old, (first + after) // 2, march, keep))
        print('louis', first, flush=True)
    for name, target, unit, tolerance, least in (('map', data, 1000, .012, 1.5e-3), ('detail', fine, 10000, .004, 2e-4)):
        rows = []
        for first, after, areas in zip(starts, starts[1:], sets):
            for n, a in sorted(thinner(areas, tolerance).items()):
                rings = packed(a, unit, least)
                same = next((r for r in rows if r[0] == n and r[2] == rings and r[4] == first - 1), None)
                if same: same[4] = after - 1
                elif rings: rows.append([n, 0, rings, first, after - 1])
        rows += [[s[0], 1, packed(s[2].simplify(tolerance), unit, least), *s[3:]] for s in shapes if s[1]]
        arcs, refs = cut([r for row in rows for r in row[2]])
        refs = iter(refs)
        target['arcs'], target['shapes'] = arcs, [[*r[:2], [next(refs) for _ in r[2]], *r[3:]] for r in rows]
        save(f'louis/{name}', target)

def gallia():
    """The periods of scripts/gallia.py. Within France its old districts are better."""
    data = load('gallia/map')
    france = unary_union([shape(f['geometry']).buffer(.01) for f in json.load(open(Path(sys.argv[1]) / 'ne_10m_admin_1_states_provinces.geojson'))['features'] if f['properties']['adm0_a3'] == 'FRA' and shape(f['geometry']).intersects(REGION)])
    for period in data['periods']:
        year = period['year']
        if not 962 <= year <= 1805: continue
        fine = load(f'gallia/{year}')
        lines = [steps(a) * 10 for a in fine['lines']]
        old = {}
        for n, rings in enumerate(fine['realms']):
            whole = Polygon()
            for ring in rings:
                points = np.vstack([lines[k] if k >= 0 else lines[~k][::-1] for k in ring])
                if len(points) > 3: whole = whole.symmetric_difference(shapely.make_valid(Polygon(points)))
            old[n] = solid(whole)
        new = renewed(old, year, next((n for n, r in enumerate(period['realms']) if r[0] == 'Brandenburg'), None), france)
        exact, wide = thinner(new, .008), thinner(new, .07)
        rings = [packed(exact[n], 1000, .002) if n in exact else [] for n in old]
        arcs, refs = cut([r for realm in rings for r in realm])
        refs = iter(refs)
        save(f'gallia/{year}', dict(lines=arcs, realms=[[next(refs) for _ in realm] for realm in rings]))
        for n, realm in enumerate(period['realms']): realm[6] = packed(wide[n], 1000, .01) if n in wide else []
    save('gallia/map', data)

def denmark():
    """The border of Schleswig and Holstein along the Eider and the Levensau, which scripts/denmark.py draws by hand."""
    empire = unary_union([r[5] for r in ohm.load(Path(sys.argv[1])) if r[3] == 'Holy Roman Empire' and r[0] <= 1650 < r[1]])
    for name, unit, tolerance, least in (('map', 1000, .008, 1e-3), ('detail', 10000, .0012, 1e-5)):
        data = load(f'denmark/{name}')
        old = [joined(rings, unit) for rings in data['areas']]
        north, south, west = (next(i for i, a in enumerate(old) if a.contains(shapely.Point(*p))) for p in ((9.2, 54.62), (9.9, 54.1), (9.0, 54.15)))
        whole = solid(unary_union([old[i] for i in (north, south, west)]).buffer(1 / unit).buffer(-1 / unit))
        beyond = solid(whole & box(8, 54.1, 10.3, 55.3)) - empire
        new = {north: beyond | (old[north] - box(8, 54, 10.3, 55.3)), west: old[west] - beyond}
        new[south] = whole - unary_union(list(new.values()))
        new = thinner({i: solid(a) for i, a in new.items()}, tolerance)
        pairs = {(a, b) for a in new for b in new if a < b}
        for i, a in new.items(): data['areas'][i] = packed(a, unit, least)
        lines = [b for b in data['borders'] if (min(b[:2]), max(b[:2])) not in pairs]
        for a, b in sorted(pairs):
            shared = shapely.line_merge(shapely.set_precision(new[a], 1 / unit).boundary & shapely.set_precision(new[b], 1 / unit).boundary)
            for l in shapely.get_parts(shared):
                if l.geom_type == 'LineString': lines.append([a, b, *(int(v) for v in np.diff(np.rint(np.array(l.coords) * unit).astype(int), axis=0, prepend=0 * np.array(l.coords[:1]).astype(int)).ravel())])
        data['borders'] = lines
        save(f'denmark/{name}', data)

def cut(rings):
    """Lines between the points where three areas meet, and each ring as the numbers of its lines, ~n backwards."""
    loops, beside = [], {}
    for ring in rings: loops.append([tuple(p) for p in np.cumsum(np.array(ring).reshape(-1, 2), axis=0).tolist()][:-1])
    for line in loops:
        for i, q in enumerate(line):
            pair = {line[i - 1], line[(i + 1) % len(line)]}
            beside[q] = pair if beside.get(q, pair) == pair else None
    known, lines, out = {}, [], []
    def add(line):
        forward = line <= line[::-1]
        key = tuple(line if forward else line[::-1])
        if key not in known:
            known[key] = len(lines)
            lines.append([v for (x, y), (a, b) in zip(key, ((0, 0), *key)) for v in (x - a, y - b)])
        return known[key] if forward else ~known[key]
    for line in loops:
        cuts = [i for i, q in enumerate(line) if beside[q] is None] or [line.index(min(line))]
        line, cuts = line[cuts[0]:] + line[:cuts[0] + 1], [c - cuts[0] for c in cuts]
        out.append([add(line[a:b + 1]) for a, b in zip(cuts, [*cuts[1:], len(line) - 1])])
    return lines, out

def common(folder, tolerance):
    """Simplifies the lines in the YEAR.json files of a map and moves those of three or more years to shared.json, whose lines come first in the numbers of each ring."""
    files, lines, used = {}, {}, collections.Counter()
    for file in sorted(folder.glob('*.json')):
        if not file.stem.lstrip('-').isdigit(): continue
        data, slim = json.loads(file.read_text()), []
        for line in data['lines']:
            key = json.dumps(line)
            if key not in lines:
                points = np.cumsum(np.array(line).reshape(-1, 2), axis=0)
                thin = shapely.get_coordinates(shapely.simplify(shapely.LineString(points), tolerance * 1000, preserve_topology=False)) if len(points) > 4 else points
                if len(thin) < 4 and tuple(points[0]) == tuple(points[-1]): thin = points
                lines[key] = np.diff(thin, axis=0, prepend=[[0, 0]]).astype(int).ravel().tolist()
            slim.append(lines[key])
        used.update({json.dumps(line) for line in slim})
        files[file] = data, slim
    shared = {line: i for i, line in enumerate(sorted(line for line, years in used.items() if years > 2))}
    def save(file, data): file.write_text(json.dumps(data, separators=(',', ':')))
    for file, (data, slim) in files.items():
        own, at = [], []
        for line in slim:
            key = json.dumps(line)
            if key in shared: at.append(shared[key])
            else: at.append(len(shared) + len(own)); own.append(line)
        save(file, dict(shared=1, lines=own, realms=[[[at[n] if n >= 0 else ~at[~n] for n in ring] for ring in rings] for rings in data['realms']]))
    save(folder / 'shared.json', [json.loads(line) for line in shared])

if __name__ == '__main__':
    source = SOURCE = Path(sys.argv[1])
    # scripts/balkans.py runs first and gives the Balkans and Anatolia finer borders.
    data = json.load(open(next(f for f in (source / 'cliopatria-balkans.geojson', source / 'cliopatria.geojson') if f.exists())))
    REGION, STAGES = box(2, 41, 24, 56), territories()
    LAND = unary_union([shape(f['geometry']).buffer(0) & REGION for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])
    shapely.prepare(LAND)
    NORTH = box(18, 53, 29, 60)
    BALTIC, COAST = ohm.load(source, 'ohm-baltic'), unary_union([shape(f['geometry']).buffer(0) & ohm.BALTIC for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])
    built = [f for f in (sevenyears, louis, gallia, denmark) if f.__name__ in sys.argv]
    for change in built: change()
    if built: sys.exit()
    ALL = sorted({*YEARS, *IBERIA})
    inside = lambda p: p['Type'] == 'POLITY' and (p['Name'][0] != '(' or p['Name'] == EMPIRE) and p['ToYear'] >= ALL[0] and p['FromYear'] <= ALL[-1]
    FEATURES = [f for f in data['features'] if inside(f['properties'])]
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool: fine = dict(pool.map(improve, ALL))
    out = [f for f in data['features'] if not inside(f['properties'])]
    for f in FEATURES:
        about = f['properties']
        first = about['FromYear']
        for year in [y for y in ALL if about['FromYear'] <= y <= about['ToYear'] and about['Name'] in fine[y]]:
            if first < year: out.append(dict(f, properties=dict(about, FromYear=first, ToYear=year - 1)))
            area = fine[year][about['Name']]
            if not area.is_empty: out.append(dict(f, properties=dict(about, FromYear=year, ToYear=year), geometry=mapping(area)))
            first = year + 1
        if first <= about['ToYear']: out.append(dict(f, properties=dict(about, FromYear=first)))
    folder = source / 'fine'
    folder.mkdir(exist_ok=True)
    for file in source.iterdir():
        if file.name not in ('fine', 'cliopatria.geojson') and not (folder / file.name).exists(): (folder / file.name).symlink_to(file.resolve())
    (folder / 'cliopatria.geojson').write_text(json.dumps(dict(data, features=out)))
    print(len(out), 'areas')
