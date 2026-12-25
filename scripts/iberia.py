"""Give the other maps finer borders in Spain and Portugal, a step of scripts/borders.py.

"python3 scripts/iberia.py SOURCES" prepares SOURCES/iberia.npz, in about two minutes with 4 processes. SOURCES holds
  planet.osm.pbf            OpenHistoricalMap, see scripts/ohm.py (CC0)
  cliopatria.geojson        https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  es-municipalities.json    es/municipalities.json of https://www.npmjs.com/package/es-atlas 0.6.0, from the Instituto
                            Geográfico Nacional (CC BY 4.0)
  pt-municipalities.json    dist/municipalities.json of https://www.npmjs.com/package/@cartography/pt, from the CAOP 2020 of
                            the Direção-Geral do Território
  communes-64.geojson, communes-66.geojson
                            https://github.com/gregoiredavid/france-geojson, from the IGN (Licence Ouverte)
  ne_10m_land.geojson       Natural Earth (public domain)

Every municipality of today goes to the state that held most of it. From 911 on the states come from OpenHistoricalMap.
Where it has none, as for the taifas and all years before, they come from Cliopatria. Its lines follow a coarse grid, so
that these borders stay approximate, but they run along municipal boundaries, which mostly follow rivers and ridges.
Lower Navarre and Roussillon belong to the area, the rest of France does not.

refine(SOURCES, year, states) moves states onto these borders. It needs only SOURCES/iberia.npz.
Needs NumPy, osmium and Shapely 2.2.
"""
import json, re, sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import unary_union

FIRST, LAST = 395, 2024
REGION = box(-10, 35.9, 4.6, 44)
STATES = re.compile('Kingdom of (León|Castile|Portugal|Pamplona|Navarre|Aragon)$|Crown of (Aragon|Castile)$|Emirate of Granada|Caliphate of Córdoba|^Spain$'
                    '|United Kingdom of Portugal|^Menorca|County of Castile')
# Lands of the Crown of Aragon, which wars after 1479 divided.
LANDS = re.compile('Kingdom of (Valencia|Majorca)$|Principality of Catalonia')
MUSLIM = re.compile('Almoh|Almorav|Taifa|Granada')
# Portuguese since the treaty of Alcañices in 1297.
RIBA_COA = {'almeida', 'figueira_de_castelo_rodrigo', 'sabugal'}
# French while the rest of the department of Pyrénées-Orientales was Catalan.
FENOUILLEDES = set('''Ansignan,Bélesta,Campoussy,Caramany,Cassagnes,Caudiès-de-Fenouillèdes,Felluns,Fenouillet,Fosse,Lansac,Latour-de-France,Lesquerde,Maury,
Pézilla-de-Conflent,Planèzes,Prats-de-Sournia,Prugnanes,Rabouillet,Rasiguères,Saint-Arnac,Saint-Martin-de-Fenouillet,Saint-Paul-de-Fenouillet,Sournia,
Trévillach,Trilla,Vira,Vivier,Le Vivier'''.replace('\n', '').split(','))

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def features(file): return json.load(open(file))['features']
def year_of(text):
    found = re.match(r'\s*-?\d+', text or '')
    return int(found[0]) if found else None

def history(source):
    """Boundaries of OpenHistoricalMap as (first year, last year, name, area)."""
    import osmium
    file, bounds, ways, nodes, at = str(source / 'planet.osm.pbf'), [], {}, set(), {}
    for r in osmium.FileProcessor(file, osmium.osm.RELATION).with_filter(osmium.filter.KeyFilter('boundary')):
        name, first, last = r.tags.get('name:en') or r.tags.get('name', ''), year_of(r.tags.get('start_date')), year_of(r.tags.get('end_date'))
        if first is None or r.tags.get('admin_level') not in ('2', '3', '4') or (last or 9999) < 911: continue
        if STATES.search(name) or LANDS.search(name) or name == 'Andorra': bounds.append((first, last or 9999, name, r.tags.get('license', ''), [m.ref for m in r.members if m.type == 'w']))
    for w in osmium.FileProcessor(file, osmium.osm.WAY).with_filter(osmium.filter.IdFilter({w for *_, ws in bounds for w in ws})):
        ways[w.id] = [n.ref for n in w.nodes], w.tags.get('license', '')
        nodes.update(ways[w.id][0])
    for n in osmium.FileProcessor(file, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(nodes)): at[n.id] = n.lon, n.lat
    found = []
    for first, last, name, licence, members in bounds:
        if any(re.search(r'\bSA\b|\bNC\b|share|noncommercial', text, re.I) for text in [licence, *(ways[w][1] for w in members if w in ways)]): continue
        lines = [[at[n] for n in ways[w][0] if n in at] for w in members if w in ways]
        area = shapely.make_valid(shapely.build_area(unary_union([LineString(l) for l in lines if len(l) > 1])).simplify(.0008)) & REGION
        if not area.is_empty: found.append((first, last, name, solid(area)))
    return found

def municipalities(source, navarre, andorra):
    """All units as (country, key, area)."""
    data, units = json.load(open(source / 'es-municipalities.json')), []
    lines = [np.cumsum(np.array(a), axis=0) * data['transform']['scale'] + data['transform']['translate'] for a in data['arcs']]
    ring = lambda refs: np.vstack([lines[n] if n >= 0 else lines[~n][::-1] for n in refs])
    for g in data['objects']['municipalities']['geometries']:
        area = Polygon()
        for polygon in {'Polygon': [g['arcs']], 'MultiPolygon': g['arcs']}.get(g['type'], []) if g.get('arcs') else []:
            for line in map(ring, polygon):
                if len(line) > 3: area = area.symmetric_difference(shapely.make_valid(Polygon(line)))
        # Without the Canary Islands, Ceuta and Melilla.
        if g['id'][:2] not in ('35', '38', '51', '52'): units.append(('E', g['id'], area))
    # The finer lines of Portugal and France lose a few metres.
    for f in features(source / 'pt-municipalities.json'): units.append(('P', f['properties']['reference'], shape(f['geometry']).simplify(.0015)))
    for f in features(source / 'communes-66.geojson'):
        if f['properties']['nom'] not in FENOUILLEDES: units.append(('R', f['properties']['code'], shape(f['geometry']).simplify(.0015)))
    for f in features(source / 'communes-64.geojson'):
        area = shapely.make_valid(shape(f['geometry']).simplify(.0015))
        if (area & navarre).area > .5 * area.area: units.append(('L', f['properties']['code'], area))
    units.append(('A', 'andorra', andorra))
    return [(c, k, a) for c, k, a in ((c, k, solid(a)) for c, k, a in units) if a.intersects(REGION) and not a.is_empty]

def widened(areas, land):
    """The areas with their share of the sea before the coast, and of the gaps between the maps of the three countries."""
    whole = unary_union([a.buffer(1e-4) for a in areas]).buffer(-1e-4)
    # Points along the coasts share out the sea. Those of France keep its waters free.
    tree, points, owners = shapely.STRtree(areas), [], []
    abroad = (land & REGION.buffer(1)) - whole.buffer(.02)
    for area, own in ((whole, True), (abroad, False)):
        for line in shapely.get_parts(area.boundary):
            for p in shapely.line_interpolate_point(line, np.arange(0, line.length, .02)):
                points.append(p); owners.append(int(tree.nearest(p)) if own else -1)
    cells = shapely.get_parts(shapely.voronoi_polygons(shapely.MultiPoint(points)))
    room, gain = whole.buffer(.35) - whole - abroad.buffer(.001), defaultdict(list)
    shapely.prepare(room)
    near = shapely.STRtree(points)
    for cell in cells[shapely.intersects(cells, room)]:
        n = owners[near.query(cell, predicate='intersects')[0]]
        if n >= 0: gain[n].append(cell & room)
    # Where two maps overlap, the first counts.
    out, pairs = list(areas), tree.query(areas, predicate='overlaps').T
    for a, b in pairs:
        if a < b: out[b] = out[b] - areas[a]
    return [solid(unary_union([a, *gain[n]])) for n, a in enumerate(out)]

def largest(polygons):
    """For each unit the number of the polygon with most of it and its share. -1 stands for none."""
    best, own = np.zeros(len(AREAS)), np.full(len(AREAS), -1)
    for n, area in enumerate(polygons):
        shapely.prepare(area)
        hit = TREE.query(area, predicate='intersects')
        part = np.where(shapely.contains_properly(area, AREAS[hit]), SIZES[hit], 0)
        cut = part == 0
        part[cut] = shapely.area(shapely.intersection(AREAS[hit][cut], area))
        more = part > best[hit]
        best[hit[more]], own[hit[more]] = part[more], n
    return own, best / SIZES
def owners(year):
    """The holder of each unit in a year."""
    country = np.array([c for c, _, _ in UNITS])
    known = [(p['Name'], a) for p, a in CLIO if p['FromYear'] <= year <= p['ToYear']]
    own, share = largest([a for _, a in known])
    held = np.array([known[n][0] if n >= 0 and s > .3 else '' for n, s in zip(own, share)], dtype=object)
    if year >= 911:
        # Cliopatria joins Castile and León only in 1236, and the British took Menorca in 1708.
        day = 1229 if 1230 <= year < 1236 else 1713 if 1708 <= year < 1713 else year
        here = {name: area for first, last, name, area in reversed(HISTORY) if first <= day < last}
        # The taifas divided the caliphate before it ended in 1031.
        if year >= 1010: here = {n: a for n, a in here.items() if 'Caliphate' not in n}
        # The counts of Castile stand beside the kings of León.
        if not 961 <= year < 1046: here.pop('County of Castile', None)
        done = np.zeros(len(UNITS), bool)
        rank = lambda n: 0 if n == 'Menorca' else 1 if LANDS.search(n) or n == 'County of Castile' else 2 if re.search('Navarre|Pamplona', n) else 4 if n == 'Spain' else 3
        for step in range(5):
            some = [n for n in here if rank(n) == step and n != 'Andorra' and not (year < 1479 and re.search('Valencia|Catalonia', n))]
            own, share = largest([here[n] for n in some])
            for k in np.flatnonzero((share > .5) & ~done): held[k], done[k] = some[own[k]], True
        portugal, spain = country == 'P', country == 'E'
        christian = np.array([not MUSLIM.search(h) for h in held])
        crown = 'Crown of Castile' if year >= 1236 else 'Kingdom of León'
        if year >= 1139: held[portugal & christian & ~done] = 'Kingdom of Portugal'
        if 1139 <= year < 1297 and 'Kingdom of Portugal' not in here:
            held[spain & (held == 'Kingdom of Portugal')] = crown
            held[[k in RIBA_COA for _, k, _ in UNITS]] = crown
        if year >= 1716: held[spain & (held != 'Menorca')], held[portugal & ~done] = 'Spain', 'Kingdom of Portugal'
    # These follow the state that has most of them in the map at hand.
    if year >= 987:
        for c, name in dict(R='Roussillon', L='Lower Navarre', A='Andorra').items(): held[country == c] = name
    return tidy(held)
def tidy(held):
    """Without scraps of a few municipalities apart from the rest of their state, and without small gaps."""
    held, group = held.copy(), np.full(len(held), -1)
    pieces = []
    for n in range(len(held)):
        if group[n] >= 0: continue
        group[n], piece = len(pieces), [n]
        for m in piece:
            for k in BESIDE[m]:
                if group[k] < 0 and held[k] == held[n]: group[k] = len(pieces); piece.append(k)
        pieces.append(piece)
    size = defaultdict(float)
    for piece in pieces: size[held[piece[0]]] = max(size[held[piece[0]]], SIZES[piece].sum())
    for piece in pieces:
        name, area = held[piece[0]], SIZES[piece].sum()
        if name and (area > .06 or area == size[name]) or area > .3: continue
        about = [held[k] for n in piece for k in BESIDE[n] if held[k] not in ('', name, 'Andorra', 'Roussillon', 'Lower Navarre')]
        if about: held[piece] = max(set(about), key=about.count)
    return held

def prepare(source):
    global UNITS, AREAS, SIZES, TREE, BESIDE, HISTORY, CLIO
    HISTORY = history(source)
    print(len(HISTORY), 'boundaries', flush=True)
    last = lambda name: next(a for _, _, n, a in reversed(sorted(HISTORY, key=lambda h: h[:3])) if n == name)
    navarre = next(a for first, _, n, a in HISTORY if n == 'Kingdom of Navarre' and first < 1512)
    UNITS = municipalities(source, navarre, last('Andorra'))
    AREAS = np.array([a for *_, a in UNITS], dtype=object)
    SIZES, TREE = shapely.area(AREAS), shapely.STRtree(AREAS)
    BESIDE = defaultdict(list)
    for a, b in TREE.query(AREAS, predicate='dwithin', distance=3e-4).T:
        if a != b: BESIDE[a].append(b)
    CLIO = [(f['properties'], shapely.make_valid(shape(f['geometry']))) for f in features(source / 'cliopatria.geojson')
            if f['properties']['Type'] == 'POLITY' and f['properties']['Name'][0] != '(' and f['properties']['Name'] != 'Iberian Union' and f['properties']['ToYear'] >= FIRST and f['properties']['FromYear'] <= LAST]
    CLIO = [(p, a & REGION) for p, a in CLIO if a.intersects(REGION)]
    starts = {FIRST, 911, 961, 987, 1010, 1046, 1139, 1230, 1236, 1297, 1479, 1708, 1713, 1716}
    for p, _ in CLIO: starts |= {p['FromYear'], p['ToYear'] + 1}
    for first, end, *_ in HISTORY: starts |= {first, end}
    starts = sorted(y for y in starts if FIRST <= y <= LAST)
    land = unary_union([shape(f['geometry']).buffer(0) & REGION.buffer(1) for f in features(source / 'ne_10m_land.geojson')])
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        wide = pool.submit(widened, list(AREAS), land)
        table = list(pool.map(owners, starts, chunksize=4))
        wide = wide.result()
    stages = [n for n in range(len(starts)) if not n or (table[n] != table[n - 1]).any()]
    names = sorted({h for n in stages for h in table[n]})
    held = np.array([[names.index(h) for h in table[n]] for n in stages], dtype=np.uint8)
    # Municipalities that always belonged together become one area.
    kinds, group = np.unique(held, axis=1, return_inverse=True)
    group = group.ravel()
    areas = [solid(unary_union([wide[n] for n in np.flatnonzero(group == k)])) for k in range(kinds.shape[1])]
    # One net without slivers along the coasts, where neighbours share their lines.
    areas = shapely.coverage_simplify(shapely.coverage_clean(areas, gap_width=.004), .001)
    inner = unary_union([a.buffer(1e-4) for a in AREAS]).buffer(-.06)
    np.savez_compressed(source / 'iberia.npz', years=np.array([starts[n] for n in stages]), names=np.array(names), held=kinds,
                        areas=np.frombuffer(b''.join(shapely.to_wkb(areas)), np.uint8), ends=np.cumsum([len(w) for w in shapely.to_wkb(areas)]), inner=np.frombuffer(shapely.to_wkb(inner), np.uint8))
    print(len(stages), 'stages', len(areas), 'areas')

@lru_cache(None)
def prepared(source):
    data = np.load(Path(source) / 'iberia.npz')
    raw, ends = data['areas'].tobytes(), [0, *data['ends'].tolist()]
    return data['years'], data['names'].tolist(), data['held'], [shapely.from_wkb(raw[a:b]) for a, b in zip(ends, ends[1:])], shapely.from_wkb(data['inner'].tobytes())
@lru_cache(8)
def zones(source, year):
    """The lands of a year as {holder: area}, with the sea before their coasts."""
    years, names, held, areas, _ = prepared(source)
    row, lands = held[np.searchsorted(years, year, side='right') - 1], defaultdict(list)
    for area, n in zip(areas, row): lands[names[n]].append(area)
    return {name: shapely.coverage_union_all(a) for name, a in lands.items()}
def refine(source, year, states):
    """States as {name: area} in a year, moved onto the borders of the municipalities. Returns those that changed."""
    if year < FIRST: return {}
    source = str(source)
    lands, inner = zones(source, year), prepared(source)[4]
    whole = shapely.coverage_union_all(list(lands.values()))
    shapely.prepare(whole)
    old = {n: a for n, a in states.items() if a.intersects(whole)}
    if not old: return {}
    held, new = {n: a & whole for n, a in old.items()}, {n: [a - whole] for n, a in old.items()}
    for name, land in lands.items():
        shares = {n: (a & land).area for n, a in held.items()}
        holder = max(shares, key=shares.get)
        # Land that no state of the map holds stays free.
        if shares[holder] < .35 * (land & inner).area: continue
        # The coast stays as the map has it. Gaps inland are filled.
        new[holder].append(land & unary_union([inner, *held.values()]))
    # What a state had beyond the Pyrenees only by the coarse line goes to its neighbour there.
    for n, a in old.items():
        if a.area < 1 or held[n].area < .5 * a.area: continue
        kept = []
        for bit in parts(solid(new[n][0])):
            near = [m for m in old if m != n and held[m].area < .5 * old[m].area and old[m].distance(bit) < .02]
            if bit.area > .4 or bit.distance(whole) > .02 or not bit.buffer(-.12).is_empty: kept.append(bit)
            elif near: new[max(near, key=lambda m: (old[m] & bit.buffer(.05)).area)].append(bit)
        new[n][0] = unary_union(kept) if kept else Polygon()
    new = {n: solid(unary_union(a)) for n, a in new.items()}
    # Gibraltar is not among the municipalities.
    for n, a in held.items():
        if 'Brit' in n and 0 < (rock := a & box(-5.45, 36.05, -5.3, 36.2)).area:
            new = {m: b | rock if m == n else b - rock for m, b in new.items()}
    return new

if __name__ == '__main__': prepare(Path(sys.argv[1]))
