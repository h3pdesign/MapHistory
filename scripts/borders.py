"""Give the other maps the finer borders of the Holy Roman Empire: python3 scripts/borders.py SOURCES

Cliopatria follows a coarse grid, up to 25 km beside the real border, for instance around Brandenburg. This script moves
its states onto the territories of public/germany, which scripts/germany.py takes from OpenHistoricalMap, and writes
SOURCES/fine/cliopatria.geojson for the years in YEARS. All other sources are linked into SOURCES/fine, so that the
scripts of the other maps run with that folder, for example "python3 scripts/prussia.py SOURCES/fine".

Within the Empire each territory goes to the state of Cliopatria that holds most of it. Territories that several states
share are cut along their borders, and Brandenburg always gets its own. Beyond the Empire its neighbours reach up to its border.
"""
import json, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from functools import lru_cache
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Polygon, box, mapping, shape
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
# The years whose borders the scripts of other maps read.
YEARS = [int(y) for y in '''1160 1170 1185 1188 1190 1195 1204 1206 1210 1214 1216 1220 1227 1230 1236 1241 1250 1254 1260 1265 1266 1275 1279 1280 1290 1294 1307 1310 1314 1319 1330 1333 1337 1344 1347 1350 1352 1355 1360 1363
1375 1380 1389 1390 1398 1400 1404 1405 1412 1419 1422 1429 1430 1440 1444 1445 1450 1451 1452 1453 1461 1465 1470 1481 1485 1490 1494 1495 1500 1502 1505 1508 1510 1513 1517 1520 1524 1530 1550 1560
1566 1580 1590 1598 1600 1618 1620 1622 1625 1639 1640 1645 1660 1665 1670 1680 1683 1688 1689 1690 1697 1699 1700 1710 1715 1720 1721 1725 1730 1738 1740 1757 1760 1766 1776 1785 1786 1789 1796 1797
1799'''.split()]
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
        if not 1157 <= first <= 1805: continue
        area, own = Polygon(), folded(first)
        for unit in units:
            for line in own[unit] if own else [steps(r) for r in whole[unit]]:
                if len(line) > 3: area = area.symmetric_difference(shapely.make_valid(Polygon(line)))
        # Lands of Prussia outside the Empire carry a capital letter.
        stages[first, last].append((en if en or status != 'P' else 'Prussia', status, solid(area)))
    return stages
def improve(year):
    """The states of Cliopatria in a year, as {name: area}, for those that change."""
    rows = next(r for (first, last), r in STAGES.items() if first <= year <= last)
    old = {f['properties']['Name']: solid(shape(f['geometry'])) for f in FEATURES if f['properties']['FromYear'] <= year <= f['properties']['ToYear']}
    old = {n: a for n, a in old.items() if a.intersects(REGION) and n != EMPIRE}
    march = next((n for n in old if n in OWN), None)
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
    # The border of the Empire itself, which some maps draw.
    empire = unary_union([a for _, status, a in rows if status > 'Z'])
    return year, {n: solid(unary_union(a)) for n, a in new.items()} | {EMPIRE: solid(empire.buffer(.01).buffer(-.01))}

if __name__ == '__main__':
    source = Path(sys.argv[1])
    data = json.load(open(source / 'cliopatria.geojson'))
    REGION, STAGES = box(2, 41, 24, 56), territories()
    LAND = unary_union([shape(f['geometry']).buffer(0) & REGION for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])
    shapely.prepare(LAND)
    inside = lambda p: p['Type'] == 'POLITY' and (p['Name'][0] != '(' or p['Name'] == EMPIRE) and p['ToYear'] >= YEARS[0] and p['FromYear'] <= YEARS[-1]
    FEATURES = [f for f in data['features'] if inside(f['properties'])]
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool: fine = dict(pool.map(improve, YEARS))
    out = [f for f in data['features'] if not inside(f['properties'])]
    for f in FEATURES:
        about = f['properties']
        first = about['FromYear']
        for year in [y for y in YEARS if about['FromYear'] <= y <= about['ToYear'] and about['Name'] in fine[y]]:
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
