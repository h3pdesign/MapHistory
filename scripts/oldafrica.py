"""Finer borders for Africa before 1800: python3 scripts/oldafrica.py SOURCES

Run it after scripts/asia.py and before the scripts of the maps. It reads SOURCES/fine/cliopatria.geojson and writes it back with finer
borders in Africa in the years of YEARS. From 1800 on scripts/africastates.py draws the continent.

Cliopatria follows a coarse grid, and in Africa nine tenths of its inland borders are straight pieces of 13 km and more. scripts/course.py
moves them onto the rivers, ridges and low watersheds within 40 km. In the desert, where there are none, they bend lightly. These lines
are approximate, no more exact than Cliopatria itself: most of these states ruled over towns, oases and peoples, not up to a line.
SOURCES holds the files of scripts/course.py besides.
"""
import json, pickle, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path

import shapely
from shapely.geometry import Polygon, box, mapping

import asia
import course
from balkans import solid

source, root = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
# Along the northern coast, then along the edge of ASIA in realms.py.
AFRICA = Polygon([(-18.9, -35.9), (-18.9, 35.8), (-6.2, 35.8), (-5.6, 35.97), (-5.1, 35.97), (-1.5, 36.3), (4.6, 37.6), (11.3, 38), (11.7, 35.4), (13, 34.5), (24, 33.5), (32.2, 32),
                  (32.3, 29.9), (34, 27.4), (38.6, 20), (42.3, 14.5), (43.3, 12.5), (45, 11.8), (51.9, 12.3), (51.9, -11), (41.5, -13), (41.5, -35.9)])
WINDOW = -19, -36, 52, 38.2
YEARS = [y for y in asia.YEARS if y <= 1800]

def rows(features, year): 
    found = defaultdict(list)
    for about, area in features:
        if about['FromYear'] <= year <= about['ToYear']: found[about['Name']].append(area)
    return found
def join(areas): return solid(shapely.union_all([solid(shapely.from_wkb(a)) for a in areas]))
def improve(areas):
    """The areas of one set of states, {name: tuple of WKB}, with their new borders."""
    old = {n: join(a) & box(*WINDOW).buffer(.5) for n, a in areas}
    return {n: shapely.to_wkb(a & AFRICA) for n, a in course.move(old, GROUND, 40, PLACES).items()}

def main():
    global GROUND, PLACES
    file = source / 'fine/cliopatria.geojson'
    changes = lambda p: p['Type'] == 'POLITY' and p['Name'][0] != '(' and p['ToYear'] >= YEARS[0] and p['FromYear'] <= YEARS[-1]
    kept, changing = [], []
    shapely.prepare(AFRICA)
    for f in asia.read(file): (changing if changes(f['properties']) and AFRICA.intersects(shapely.from_wkb(f['geometry'])) else kept).append(f)
    fine = [(f['properties'], f['geometry']) for f in changing]
    coarse = [(f['properties'], f['geometry']) for f in asia.read(source / 'cliopatria.geojson') if changes(f['properties']) and AFRICA.intersects(shapely.from_wkb(f['geometry']))]
    course.frame(WINDOW, 1.33)
    GROUND = course.terrain(source)
    inner = box(*WINDOW).buffer(-.2) & AFRICA
    PLACES = sorted({(r[0], r[1]) for f in (root / 'public/places').glob('*.json') for r in json.loads(f.read_text()) if inner.contains(shapely.Point(r[0], r[1]))})
    # Years with the same states share their borders.
    sets = {y: tuple(sorted((n, tuple(sorted(a))) for n, a in rows(coarse, y).items())) for y in YEARS}
    jobs = list(dict.fromkeys(sets.values()))
    print(len(YEARS), 'years,', len(jobs), 'different', flush=True)
    ready = source / 'oldafrica.pickle'
    done = pickle.loads(ready.read_bytes()) if ready.exists() else {}
    with ProcessPoolExecutor(3, mp_context=get_context('fork')) as pool:
        todo = [j for j in jobs if j not in done]
        for n, (job, areas) in enumerate(zip(todo, pool.map(improve, todo))):
            done[job] = areas
            if n % 10 == 9 or n == len(todo) - 1: ready.write_bytes(pickle.dumps(done)); print(n + 1, end=' · ', flush=True)
    new = {}
    for year in YEARS:
        beyond = rows(fine, year)
        for name, area in done[sets[year]].items():
            area = shapely.from_wkb(area)
            if name not in beyond: continue
            rest = join(beyond[name]) - AFRICA
            # The joint at the edge of Africa closes without a gap.
            if not rest.is_empty: area = solid(shapely.union_all([rest.buffer(.012, join_style='mitre'), area]).buffer(-.006, join_style='mitre').buffer(.006, join_style='mitre')) if area.intersects(rest.buffer(.01)) else shapely.union_all([rest, area])
            if not area.is_empty: new[name, year] = shapely.set_precision(area, 1e-4)
    out, wrote = kept, set()
    for f in changing:
        about, first = f['properties'], f['properties']['FromYear']
        for year in [y for y in YEARS if first <= y <= about['ToYear'] and (about['Name'], y) in new]:
            if first < year: out.append(dict(f, properties=dict(about, FromYear=first, ToYear=year - 1)))
            if (about['Name'], year) not in wrote: out.append(dict(f, properties=dict(about, FromYear=year, ToYear=year), geometry=shapely.to_wkb(new[about['Name'], year])))
            wrote.add((about['Name'], year))
            first = year + 1
        if first <= about['ToYear']: out.append(dict(f, properties=dict(about, FromYear=first)))
    with open(file, 'w') as target:
        for n, f in enumerate(out): target.write((',' if n else '{"type":"FeatureCollection","features":[') + json.dumps(dict(f, geometry=mapping(shapely.from_wkb(f['geometry'])))))
        target.write(']}')
    print(len(out), 'areas')

if __name__ == '__main__': main()
