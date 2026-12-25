#!/usr/bin/env python3
"""Give Cyprus one fine coast and its borders of each period on every map. Needs numpy and Shapely 2.1.

Usage: python3 scripts/cyprus.py            patch the built maps in public/
       python3 scripts/cyprus.py SOURCES    first renew data/cyprus.json, which also needs pyarrow

Run it last, after the script of any map that shows Cyprus: those scripts know the island only as part of their coarser
sources. It can run any number of times. The relief of scripts/earth.py takes its coast from data/cyprus.json too.
SOURCES holds land.parquet, water.parquet, land_use.parquet and division_boundary.parquet, extracts of Overture Maps
release 2026-12-16.0 (OpenStreetMap, ODbL) for the box 32,34.3,34.9,35.9.

data/cyprus.json has rings and lines of longitude and latitude: coast, lakes (the two salt lakes), buffer (the United Nations
buffer zone), bases (Akrotiri, Dhekelia) and enclaves (land of the Republic within Dhekelia).
The Genoese land around Famagusta and the land of Kition are drawn by hand, see docs/historical-maps.md.
"""
import json, sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import MultiPolygon, Point, Polygon, box

root = Path(__file__).resolve().parents[1]
FILE = root / 'data/cyprus.json'
AREA = box(31.6, 34, 35.3, 35.99)
HEART = Point(33.33, 35.12)


def parts(area): return [p for p in shapely.get_parts(area) if p.geom_type == 'Polygon']


def extract(source):
    import pyarrow.parquet as pq
    def rows(name): return pq.read_table(source / f'{name}.parquet').to_pylist()
    def area(row): return shapely.from_wkb(row['geometry'])
    land = parts(shapely.union_all([area(r) for r in rows('land') if r['subtype'] == 'land'], grid_size=1e-7))
    coast = [Polygon(p.exterior).simplify(.0003) for p in land if p.area > 3e-7]
    salt = [max((area(r) for r in rows('water') if r['subtype'] == 'lake' and area(r).contains(Point(at))), key=lambda p: p.area)
            for at in ((32.9735, 34.619), (33.617, 34.8957))]
    zone = next(area(r) for r in rows('land_use') if r['sources'][0]['record_id'].startswith('r3263909@'))
    line = next(area(r) for r in rows('division_boundary') if r['sources'][0]['record_id'].startswith('r3263728@'))
    island = max(coast, key=lambda p: p.area)
    # The border of the bases, the edge of the buffer zone and the coast together divide the island.
    ends = [Point(p) for r in shapely.get_parts(line) if not r.is_ring for p in (r.coords[0], r.coords[-1])]
    ends = [p for p in ends if zone.distance(p) > 1e-4]
    ties = [shapely.LineString([p, (2 * q.x - p.x, 2 * q.y - p.y)]) if p.distance(q) > 1e-7 else shapely.buffer(p, 2e-6).boundary
            for p in ends for q in [island.boundary.interpolate(island.boundary.project(p))]]
    cells = parts(island.difference(shapely.union_all([line, zone.boundary, *ties]).buffer(1e-6, quad_segs=1)))
    rings = shapely.union_all([Polygon(r.coords) for r in shapely.get_parts(line) if r.is_ring])
    def of(at): return next(c for c in cells if c.contains(Point(at)))
    akrotiri, dhekelia = of((32.985, 34.585)), of((33.74, 34.99))
    # Enclaves are the rings within Dhekelia: Xylotymbou, Ormideia and the two parts of the power station.
    whole = Polygon(dhekelia.exterior)
    def out(area, step=.0001):
        return [np.round(np.array(r.coords), 5).tolist() for p in parts(area.simplify(step)) for r in (p.exterior, *p.interiors)]
    data = dict(coast=[r for p in coast for r in out(p, 0)], lakes=[r for p in salt for r in out(Polygon(max(parts(p), key=lambda q: q.area).exterior), .0002)],
                buffer=out(zone), bases=[out(akrotiri), [np.round(np.array(whole.simplify(.0001).exterior.coords), 5).tolist()]], enclaves=out(rings))
    FILE.write_text(json.dumps(data, separators=(',', ':')) + '\n')
    print({k: (len(v), sum(map(len, v))) for k, v in data.items() if k != 'bases'}, akrotiri.area, whole.area, rings.area, zone.area)


# Drawn by hand. Genoa held Famagusta from 1374 to 1464 with the land around it, here about 8 km deep. Sigouri, where the king built a
# castle against the town, lies outside. Kition ruled its plain and, from the 5th century BCE, Idalion.
GENOA = Point(33.94, 35.12).buffer(.088, quad_segs=6)
KITION = Polygon([(33.34, 34.6), (33.35, 34.85), (33.34, 34.97), (33.37, 35.05), (33.47, 35.08), (33.58, 35.05), (33.7, 35.01), (33.8, 34.99), (33.84, 34.94), (33.84, 34.6)])

# Byzantium and the Caliphate shared the taxes of the island from 688 to 965.
SHARED = ('Cyprus (shared rule)', 'Zypern (gemeinsam verwaltet)')
GENOESE = ('Famagusta (Genoa)', 'Famagusta (Genua)')
# Map | years of the borders | owner. An owner is a realm of that period, or a new one: English, German, class.
OWNERS = [
    ('iran', (-530, -380), 'Persian Empire'), ('iran', (-332, -323), 'Empire of Alexander'), ('iran', (-303,), 'Antigonus'), ('iran', (-55,), 'Rome'),
    ('seleucids', (-303,), 'Antigonus'), ('seleucids', (-300,), ('Demetrius', 'Demetrios', 4)),
    ('christianity', (660,), 'Byzantine Empire'), ('venice', (1190,), ('Cyprus (Isaac Komnenos)', 'Zypern (Isaak Komnenos)', 0)),
    ('byzantium', (700, 780), (*SHARED, 0)), ('iran', (700, 780, 885, 905, 950), (*SHARED, 0)), ('vikings', (800, 850, 870, 905, 925, 945), (*SHARED, 0)),
    ('venice', (811,), (*SHARED, 0)), ('russia', (1465, 1490), ('Cyprus', 'Zypern', 0)), ('russia', (1530, 1560), ('Cyprus (Venice)', 'Zypern (Venedig)', 0)),
    ('russia', (1885, 1914), ('Cyprus (British)', 'Zypern (britisch)', 0)), ('iran', (1900,), ('Cyprus (British)', 'Zypern (britisch)', 0)),
]
GENOESE_YEARS = {'byzantium': 0, 'ottoman': 0, 'iran': 0, 'venice': 6}
# The map of Alexander and his successors by the year of its borders.
SUCCESSORS = {-530: 'Persian Empire', -380: 'Persian Empire', -332: 'Empire of Alexander', -328: 'Empire of Alexander', -323: 'Empire of Alexander',
              -303: 'Antigonus', -300: ('Demetrius', 'Demetrios', 4), -55: 'Rome'}


def ring(numbers, unit):
    start = len(numbers) % 2
    return np.cumsum(np.array(numbers[start:], float).reshape(-1, 2), axis=0) / unit


def pack(points, unit):
    whole = np.round(np.asarray(points) * unit).astype(int)
    steps = np.diff(whole, axis=0, prepend=[[0, 0]])
    return steps[np.r_[True, np.any(steps[1:], axis=1)]].ravel().tolist()


def rings(area, unit): return [pack(r.coords, unit) for p in parts(area) for r in (p.exterior, *p.interiors)]
def flat(item): return isinstance(item, list) and len(item) > 7 and all(type(n) in (int, float) for n in item)


def island():
    data = json.loads(FILE.read_text())
    return shapely.union_all([Polygon(r) for r in data['coast']]), data


def division(land, data):
    """The parts of the island since 1960 and 1974: akrotiri, dhekelia, buffer, north and south."""
    enclaves = shapely.union_all([Polygon(r) for r in data['enclaves']])
    akrotiri, dhekelia = (Polygon(b[0], b[1:]).buffer(0) for b in data['bases'])
    dhekelia = dhekelia.difference(enclaves)
    zone = shapely.union_all([Polygon(r).buffer(0) for r in data['buffer'][:1]])
    for r in data['buffer'][1:]: zone = zone.symmetric_difference(Polygon(r).buffer(0))
    bases = akrotiri.union(dhekelia)
    zone = zone.intersection(land).difference(bases.union(enclaves))
    north, south = [], [enclaves]
    for p in parts(land.difference(shapely.union_all([bases, enclaves, zone]).buffer(2e-5, quad_segs=1))):
        # The strip at Kokkina is held from the north as well.
        side = north if p.contains(Point(33.3, 35.3)) or p.distance(Point(32.61, 35.17)) < .02 and p.area < .01 else south
        side.append(p)
    # Close the hairlines between the parts again.
    taken = shapely.union_all([bases, zone])
    north = shapely.union_all(north).buffer(5e-5, quad_segs=1).intersection(land).difference(taken.union(enclaves))
    south = land.difference(taken.union(north))
    cut = [akrotiri, dhekelia, zone, north, south]
    return [MultiPolygon(parts(shapely.set_precision(c, 1e-5))) for c in cut]


def seaward(cells):
    """The parts carried out to sea, for maps that cut them at their coast."""
    sys.path.insert(0, str(Path(__file__).parent))
    from shore import offshore
    return [MultiPolygon(parts(c)) for c in offshore(np.array(cells, object), reach=.09)]


def fine(area, step): return MultiPolygon([p for p in parts(shapely.make_valid(area.simplify(step))) if p.area > step * step * 4])


def surround(land):
    """The island with a strip of sea, for maps that cut their realms at their coast."""
    around = land.buffer(.13, quad_segs=3).simplify(.03).intersection(AREA)
    return Polygon(max(parts(around), key=lambda p: p.area).exterior)


def coasts(land):
    """Replace the rough outline of the island wherever a map has it."""
    main = max(parts(land), key=lambda p: p.area)
    around = surround(land)
    changed = 0
    for path in sorted((root / 'public').glob('*/*.json')):
        if path.parent.name in ('plans', 'shore', 'campaigns', 'roads', 'railways', 'stops', 'expeditions', 'history', 'places', 'days', 'empire', 'colonies', 'coldwar', 'earth', 'dybbol', 'music', 'genealogy'): continue
        text = path.read_text()
        data, sheet = json.loads(text), 'detail' in path.name
        # Close to its limit of size.
        tight = path.parent.name == 'rome' and path.name == 'detail.json'
        def own(numbers):
            for unit in (1000, 10000, 5000):
                x, y = numbers[len(numbers) % 2] / unit, numbers[len(numbers) % 2 + 1] / unit
                if not (32 < x < 34.8 and 34.4 < y < 35.9): continue
                points = ring(numbers, unit)
                low, high = points.min(0), points.max(0)
                if low[0] > 32.2 and high[0] < 34.65 and low[1] > 34.5 and high[1] < 35.75: return unit, high[0] - low[0]
        def walk(item, key=''):
            if isinstance(item, dict):
                for key, value in item.items(): walk(value, key)
            elif isinstance(item, list) and not flat(item):
                found = [(i, *hit) for i, value in enumerate(item) if flat(value) and (hit := own(value))]
                if any(width > 2.2 for *_, width in found):
                    gone = []
                    for i, unit, width in found:
                        if width > 2.2:
                            step = .006 if not sheet or tight else .0015 if unit == 5000 else .0008
                            # The realms of the Reformation reach out to sea.
                            shape = around if path.parent.name == 'reformation' and key != 'land' else main.simplify(step)
                            item[i] = item[i][:len(item[i]) % 2] + pack(shape.exterior.coords, unit)
                        # Holes left by the bases and the buffer zone of today.
                        elif path.parent.name in ('france', 'napoleon', 'sevenyears') and width < .3: gone.append(i)
                    for i in reversed(gone): del item[i]
                for value in item: walk(value, key)
        walk(data)
        new = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n' * text.endswith('\n')
        if new != text: path.write_text(new); changed += 1
    print(changed, 'files with a new coast')


def periods(land):
    """Who held the island, on the maps with borders by period."""
    around = surround(land)
    centre = [33.1, 35.02]
    wanted = {}
    for name, years, owner in OWNERS:
        for year in years: wanted[name, year] = owner
    for name in sorted({n for n, _ in wanted} | set(GENOESE_YEARS)):
        path = root / f'public/{name}/map.json'
        data = json.loads(path.read_text())
        shapes, unit, seen = data.get('shapes'), data.get('unit', 100), {}
        def outline(r): return ring(shapes[r], unit) if isinstance(r, int) else ring(r, 1000)
        def holds(realm):
            """The number of its smallest ring around the island, unless that is a hole."""
            found = [(area.area, i) for i, x in enumerate(realm[6]) if (area := Polygon(outline(x)).buffer(0)).contains(HEART)]
            return min(found)[1] if len(found) % 2 else None
        def stored(points):
            numbers = pack(points, unit if shapes is not None else 1000)
            if shapes is None: return numbers
            key = tuple(numbers)
            if key not in seen:
                same = next((i for i, s in enumerate(shapes) if s == numbers), None)
                if same is None: shapes.append(numbers); same = len(shapes) - 1
                seen[key] = same
            return seen[key]
        for period in data['periods']:
            year, realms = period['year'], period['realms']
            sheet = root / f'public/{name}/{year}.json'
            exact = json.loads(sheet.read_text()) if sheet.exists() else None
            # Lines of many periods stand in shared.json and come first in the numbers, see common() in scripts/borders.py.
            shared = json.loads((sheet.parent / 'shared.json').read_text()) if exact and exact.get('shared') else []
            if exact: lines = shared + exact['lines']
            def add(en, de, kind, place):
                realms.append([en, de, *place, kind, 0, []])
                if exact: exact['realms'].append([])
                return realms[-1]
            owner = wanted.get((name, year))
            if owner and not any(r[0] == owner[0] for r in realms if isinstance(owner, tuple)):
                held = [(r, i) for r in realms if (i := holds(r)) is not None]
                assert len(held) == 1, (name, year, [r[0] for r, _ in held])
                (old, at), = held
                area = Polygon(outline(old[6][at])).buffer(0)
                own = AREA.buffer(.35).contains(area)
                if isinstance(owner, tuple) and own and len(old[6]) == 1 and not old[0]:
                    old[0], old[1] = owner[:2]
                    old[2], old[3] = centre
                elif isinstance(owner, tuple) or old[0] != owner:
                    new = add(*owner, centre) if isinstance(owner, tuple) else next(r for r in realms if r[0] == owner)
                    old[6][at:at + 1] = [] if own else [stored(r.coords) for p in parts(area.difference(around)) if p.area > .02 for r in (p.exterior, *p.interiors)]
                    new[6].append(stored(around.exterior.coords))
                    if exact:
                        # There the island and the sea around it are a ring of their own, which goes to the new owner.
                        before, after = (next(i for i, r in enumerate(realms) if r is x) for x in (old, new))
                        def closed(numbers): return Polygon(np.concatenate([ring(lines[x], 1000) if x >= 0 else ring(lines[~x], 1000)[::-1] for x in numbers])).buffer(0)
                        alone = [r for r in exact['realms'][before] if (area := closed(r)).contains(HEART) and AREA.buffer(1).contains(area)]
                        if alone:
                            exact['realms'][before].remove(alone[0])
                            exact['realms'][after].append(alone[0])
                        # Where its sea joins the land of the old owner, the island is a hole in that.
                        else:
                            exact['lines'].append(pack(around.exterior.coords, 1000))
                            for n in (before, after): exact['realms'][n].append([len(shared) + len(exact['lines']) - 1])
                        sheet.write_text(json.dumps(exact, ensure_ascii=False, separators=(',', ':')))
            if name in GENOESE_YEARS and 1374 <= year <= 1464 and not any(r[0] == GENOESE[0] for r in realms):
                held = [(n, r) for n, r in enumerate(realms) if holds(r) is not None]
                (n, king), = held
                # The same ring is a hole in the land of the king.
                hole = stored(GENOA.exterior.coords)
                king[6].append(hole)
                add(*GENOESE, GENOESE_YEARS[name], [33.86, 35.12])[6].append(hole)
                if exact:
                    exact['lines'].append(pack(GENOA.exterior.coords, 1000))
                    exact['realms'][n].append([len(shared) + len(exact['lines']) - 1])
                    exact['realms'][-1].append([len(shared) + len(exact['lines']) - 1])
                    sheet.write_text(json.dumps(exact, ensure_ascii=False, separators=(',', ':')))
            if (name, year) == ('iran', -650) and not any(r[0] == 'Kition' for r in realms):
                near = AREA.buffer(.9)
                for realm in realms: realm[6] = [x for x in realm[6] if not (near.contains(area := Polygon(outline(x)).buffer(0)) and area.intersects(land))]
                town = stored(KITION.exterior.coords)
                next(r for r in realms if r[0] == 'Greek states')[6] += [stored(around.exterior.coords), town]
                add('Kition', 'Kition', 0, [33.55, 34.93])[6].append(town)
                realms[:] = [r for r in realms if r[6]]
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    # The crusades map has Famagusta already, as a rough box.
    path = root / 'public/crusades/map.json'
    data = json.loads(path.read_text())
    shapes = data['shapes']
    def number(points):
        numbers = pack(points, data['unit'])
        if numbers not in shapes: shapes.append(numbers)
        return shapes.index(numbers)
    for period in data['periods']:
        for town in [r for r in period['realms'] if r[0] == GENOESE[0]]:
            town[6] = [number(GENOA.exterior.coords)]
            king = next(r for r in period['realms'] if r[0] == 'Kingdom of Cyprus')
            own = [(x, Polygon(ring(shapes[x], data['unit'])).buffer(0)) for x in king[6]]
            king[6] = [number(around.exterior.coords) if area.contains(HEART) else x for x, area in own if area.contains(HEART) or not area.intersects(land)] + town[6]
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))


def successors():
    """The island among the states of Alexander's time, with its own coast."""
    path = root / 'public/persia/map.json'
    data = json.loads(path.read_text())
    for _, _, year, realms in data['states']:
        owner = SUCCESSORS.get(year)
        if not owner: continue
        sheet = root / f'public/persia/detail{year}.json'
        exact = json.loads(sheet.read_text())
        def find(lists, unit):
            return next(((n, i) for n, own in enumerate(lists) for i, r in enumerate(own) if 2.2 < np.ptp(ring(r, unit)[:, 0]) < 2.4 and AREA.contains(Point(ring(r, unit)[0]))), None)
        coarse, close = find([r[5] for r in realms], 1000), find(exact, 5000)
        name = owner if isinstance(owner, str) else owner[0]
        if realms[coarse[0]][0] == name: continue
        if isinstance(owner, tuple):
            realms.append([owner[0], owner[1], 33.1, 35.02, owner[2], []]); exact.append([])
        n = next(i for i, r in enumerate(realms) if r[0] == name)
        realms[n][5].append(realms[coarse[0]][5].pop(coarse[1]))
        exact[n].append(exact[close[0]].pop(close[1]))
        sheet.write_text(json.dumps(exact, separators=(',', ':')))
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))


def caliphates(land):
    """The shared rule of 688 to 965 and the kingdom of the Lusignans were missing."""
    paths = [root / f'public/caliphates/{n}.json' for n in ('map', 'detail')]
    data, exact = (json.loads(p.read_text()) for p in paths)
    main = Polygon(max(parts(land), key=lambda p: p.area).exterior)
    for period, close in zip(data['periods'], exact['periods']):
        name = SHARED if period['year'] in (740, 800, 900) else ('Kingdom of Cyprus', 'Königreich Zypern') if period['year'] == 1250 else None
        if not name or any(r[0] == name[0] for r in period['realms']): continue
        period['realms'].append([*name, 33.1, 35.02, 9, [pack(main.simplify(.006).exterior.coords, 1000)]])
        close.append([pack(main.simplify(.0008).exterior.coords, 10000)])
    for path, content in zip(paths, (data, exact)): path.write_text(json.dumps(content, ensure_ascii=False, separators=(',', ':')))


def kition(land):
    """The land of Kition, until Ptolemy ended the kingdom in 312 BCE."""
    area = max(parts(KITION.intersection(land)), key=lambda p: p.area)
    for name, unit, step in (('map', 1000, .006), ('detail', 10000, .0008)):
        path = root / f'public/phoenicia/{name}.json'
        data = json.loads(path.read_text())
        for shape in data['shapes']:
            if shape[0] == 'p' and any(Polygon(ring(r, unit)).buffer(0).contains(Point(33.6, 34.95)) for r in shape[3]):
                shape[1:] = [-840, -312, rings(area.simplify(step), unit)]
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))


def middle_east(wide, whole):
    """Independence without the British bases in 1960, the north and the buffer zone since 1974."""
    path = root / 'public/mideast/map.json'
    data = json.loads(path.read_text())
    unit, known = data['unit'], {}
    akrotiri, dhekelia, zone, north, south = wide
    def stored(area, step):
        found = []
        for numbers in rings(fine(area, step), unit):
            if tuple(numbers) not in known:
                if numbers not in data['shapes']: data['shapes'].append(numbers)
                known[tuple(numbers)] = data['shapes'].index(numbers)
            found.append(known[tuple(numbers)])
        return found
    ours = ('Cyprus', 'Northern Cyprus', 'British bases', 'UN buffer zone')
    old = {x for p in data['periods'] for r in p['realms'] if r[0] in ours for x in r[6]}
    for period in data['periods']:
        year, kept = period['year'], [r for r in period['realms'] if r[0] not in ours]
        if year < 1960: rows = [['Cyprus', 'Zypern', 33.1, 35.02, 2, 1, stored(whole, .004)]]
        else:
            split = year >= 1974
            rows = [['Cyprus', 'Zypern', 32.85, 34.9, 1, 1, stored(south if split else whole.difference(akrotiri.union(dhekelia)), .0004)]]
            rows.append(['British bases', 'Britische Basen', 33.77, 34.99, 2, 1, stored(akrotiri, .0004) + stored(dhekelia, .0004)])
            if split:
                rows.append(['Northern Cyprus', 'Nordzypern', 33.55, 35.27, 4, 0, stored(north, .0004)])
                rows.append(['UN buffer zone', 'UN-Pufferzone', 33.05, 35.13, 6, 0, stored(zone, .0004)])
        period['realms'] = sorted(kept + rows, key=lambda r: (r[4] > 3, r[4]))
    # Leave out the outlines that no period uses any more.
    used = sorted({x for p in data['periods'] for r in p['realms'] for x in r[6]})
    place = {x: i for i, x in enumerate(used)}
    data['shapes'] = [data['shapes'][x] for x in used]
    for period in data['periods']:
        for realm in period['realms']: realm[6] = [place[x] for x in realm[6]]
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))


def cold_war(land, cells):
    """The same steps in the colours of the blocs. The buffer zone was cut out of the island and had gone to the Soviet Union."""
    akrotiri, dhekelia, zone, north, south = cells
    bases = akrotiri.union(dhekelia)
    rest = land.difference(bases)
    rows = [('Cyprus', 'Zypern', 33.1, 35.02, 6, 1946, 1959, land), ('Cyprus', 'Zypern', 33.1, 35.02, 5, 1960, 1973, rest),
            ('Cyprus', 'Zypern', 32.85, 34.9, 5, 1974, 1991, south), ('Northern Cyprus', 'Nordzypern', 33.55, 35.27, 6, 1974, 1991, north),
            ('', '', 33.05, 35.13, 7, 1974, 1991, zone), ('', '', 33.77, 34.99, 0, 1960, 1991, bases)]
    # Strips too narrow for the letters of a state are named in the small ones of a region.
    small = [['UN buffer zone', 'UN-Pufferzone', 33.05, 35.13, 1974, 1991], ['Dhekelia (British)', 'Dekelia (britisch)', 33.77, 34.99, 1960, 1991], ['Akrotiri (British)', 'Akrotiri (britisch)', 32.95, 34.63, 1960, 1991]]
    names = {r[0] for r in rows if r[0]}
    paths = [root / f'public/coldwar/{n}.json' for n in ('map', 'detail')]
    data, exact = (json.loads(p.read_text()) for p in paths)
    data['tints'][7:] = ['#eceae2']
    data['key'] = [k for k in data['key'] if k[0] != 7] + [[7, 'Zone held by United Nations troops', 'Zone unter Truppen der Vereinten Nationen']]
    data['lands'] = [x for x in data['lands'] if x[0] not in [y[0] for y in small]] + small
    for content, unit, step in ((data, 1000, .004), (exact, 10000, .0006)):
        gone = {i for i, s in enumerate(data['states']) if s[0] in names or s in [list(r[:5]) for r in rows]}
        arcs = content['arcs']
        def inside(numbers): return shapely.contains_xy(AREA, ring(numbers, unit)).all()
        shapes = []
        for shape in content['shapes']:
            if shape[0] in gone and any(inside(arcs[x if x >= 0 else ~x]) for r in shape[2] for x in r): continue
            shape[2] = [r for r in shape[2] if not all(inside(arcs[x if x >= 0 else ~x]) for x in r)]
            shapes.append(shape)
        content['shapes'] = shapes
        content['new'] = []
        for en, de, lon, lat, tint, first, last, area in rows:
            own = []
            for numbers in rings(fine(area, step), unit):
                if numbers not in arcs: arcs.append(numbers)
                own.append([arcs.index(numbers)])
            content['new'].append(([en, de, lon, lat, tint], [0, own, first, last]))
    states = data['states']
    for (state, a), (_, b) in zip(data.pop('new'), exact.pop('new')):
        if state in states: n = states.index(state)
        else: states.append(state); n = len(states) - 1
        data['shapes'].append([n, *a]); exact['shapes'].append([n, *b])
    # Arcs keep their numbers, so those out of use only become empty.
    for content in (data, exact):
        used = {x if x >= 0 else ~x for s in content['shapes'] for r in s[2] for x in r}
        content['arcs'] = [a if i in used else [] for i, a in enumerate(content['arcs'])]
    for path, content in zip(paths, (data, exact)): path.write_text(json.dumps(content, ensure_ascii=False, separators=(',', ':')))


def overseas(land, cells, wide, whole):
    """British rule from 1878 and the bases since 1960, on the maps of the overseas empires."""
    bases = cells[0].union(cells[1])
    for name, unit in (('map', 1000), ('detail', 10000)):
        path = root / f'public/empire/{name}.json'
        data = json.loads(path.read_text())
        arcs = data['arcs']
        inside = [bool(a) and shapely.contains_xy(AREA, ring(a, unit)).all() for a in arcs]
        for shape in data['shapes']:
            if shape[0] == 'B': shape[3] = [r for r in shape[3] if not all(inside[x if x >= 0 else ~x] for x in r)]
        def refs(area, step):
            own = []
            for numbers in rings(fine(area, step), unit):
                if numbers not in arcs: arcs.append(numbers)
                own.append([arcs.index(numbers)])
            return own
        rows = [(1878, 1959, land if unit == 1000 else whole, .006), (1960, 2026, bases if unit == 1000 else wide[0].union(wide[1]), .002 if unit == 1000 else .0004)]
        data['shapes'] = [s for s in data['shapes'] if s[3]] + [['B', first, last, refs(area, step)] for first, last, area, step in rows]
        # Lines keep their numbers, so those out of use only become empty.
        used = {x if x >= 0 else ~x for s in data['shapes'] for r in s[3] for x in r}
        data['arcs'] = [a if i in used else [] for i, a in enumerate(arcs)]
        if unit == 1000:
            data['names'] = [n for n in data['names'] if n[0] != 'British bases']
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    # The coast that cuts these maps in close views, see scripts/shore.py.
    path = root / 'public/shore/21-12.json'
    tile = json.loads(path.read_text())
    tile = [r for r in tile if not box(32.2, 34.5, 34.65, 35.75).contains(Polygon(ring(r, 10000)))]
    path.write_text(json.dumps(tile + rings(fine(land, .0008), 10000), separators=(',', ':')))


def main():
    land, data = island()
    cells = division(land, data)
    wide = seaward(cells)
    whole = Polygon(shapely.union_all(wide, grid_size=1e-6).buffer(.0005).exterior)
    coasts(land)
    periods(land)
    successors()
    caliphates(land)
    kition(land)
    middle_east(wide, whole)
    cold_war(land, cells)
    overseas(land, cells, wide, whole)
    print('km²:', *(round(c.area * 111.1 * 91.2) for c in cells))


if __name__ == '__main__':
    if len(sys.argv) > 1: extract(Path(sys.argv[1]))
    main()
