#!/usr/bin/env python3
"""Build the borders of Africa from 1800 to today in public/africastates. Needs Shapely 2.1, NumPy and pyshp.

Usage: python3 scripts/africastates.py SOURCES
SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_admin_0_map_units.zip, ne_10m_admin_1_states_provinces.zip   Natural Earth (public domain)
  ohm-africa.geojson    states and colonies in OpenHistoricalMap (CC0), made by "python3 scripts/ohm.py SOURCES africa"
  cells-af.npz          river basins of Africa, made by "python3 scripts/africastates.py SOURCES basins" with the files that
                        basins() of europe.py needs
Then run empire.py and colonies.py, which take their African lands from here.

Most borders of the colonies are those of today, so they are put together from today's countries and provinces. Where
a border ran elsewhere, OpenHistoricalMap gives it, or a line in AREAS that was set by hand and is approximate. Before the
partition the outlines of Cliopatria are rough. There each river basin goes to the state that holds most of it, so
the limits follow rivers and ridges and are approximate. Every year shows the state of its last day.

data/africa-states.txt lists the states, one per line, a later line lies over the earlier ones:
  first last | English | German | tint | longitude,latitude or empty | area
An area is a list of pieces: DZA a country of today, BFA.Yatenga a province, @name an area of AREAS, #name a state in
OpenHistoricalMap and ~name one of Cliopatria, both with the outline of each year or of the year in #name@1900. A&B+C is the part of A
within B and C, -A takes A away. Tint E stands for an African state, which gets one of four colours so that neighbours differ.
"""
import gzip, json, sys
from collections import defaultdict
from functools import lru_cache
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import shapefile
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import polygonize, unary_union

from shore import offshore, pack

root = Path(__file__).resolve().parents[1]
source, out = Path(sys.argv[1]), root / 'public/africastates'
FIRST, LAST = 1800, 2026
TINTS = {'B': '#c4504a', 'F': '#4470b5', 'P': '#2b8a78', 'S': '#c9962a', 'G': '#5c6068', 'I': '#7d9f3a', 'K': '#8a5a9e', 'N': '#e07b28',
         'O': '#a8573c', '1': '#d9b26a', '2': '#b9bf7f', '3': '#d39a7c', '4': '#9fb8a4', 'D': '#8d8792'}
KEY = '''B|Britain and its dominions|Großbritannien und seine Dominions
F|France|Frankreich
P|Portugal|Portugal
S|Spain|Spanien
G|Germany|Deutschland
I|Italy|Italien
K|Belgium|Belgien
O|Ottoman Empire and Egypt|Osmanisches Reich und Ägypten
1|African states|Afrikanische Staaten
D|Occupied, administered or disputed|Besetzt, verwaltet oder umstritten'''
PERIODS = '''1800|Kingdoms and trading posts|Reiche und Handelsposten
1850|Before the partition|Vor der Aufteilung
1885|After the Berlin Conference|Nach der Berliner Konferenz
1900|The partition completed|Die Aufteilung vollendet
1919|Between the World Wars|Zwischen den Weltkriegen
1946|Towards independence|Auf dem Weg zur Unabhängigkeit
1960|The Year of Africa|Das Afrikanische Jahr
1976|After Portugal's empire|Nach dem Ende von Portugals Kolonialreich
1994|Africa today|Afrika heute'''

# Small Spanish places on the coast of Morocco: rank, longitude, latitude, names, kind, first and last year.
PLACES = [[1, -5.316, 35.889, 'Ceuta (Spanish)', 'Ceuta (spanisch)', 'c', 1800, 2026], [1, -2.938, 35.293, 'Melilla (Spanish)', 'Melilla (spanisch)', 'c', 1800, 2026],
          [3, -4.301, 35.172, 'Peñón de Vélez (Spanish)', 'Peñón de Vélez (spanisch)', 'f', 1800, 2026],
          [3, -3.889, 35.213, 'Peñón de Alhucemas (Spanish)', 'Peñón de Alhucemas (spanisch)', 'f', 1800, 2026],
          [3, -2.431, 35.182, 'Chafarinas Islands (Spanish)', 'Chafarinas-Inseln (spanisch)', 'f', 1848, 2026]]

# Areas by name: lines set by hand, longitude and latitude, or a list of pieces like those of the data file.
AREAS = {
    # Spanish Sahara north of 27°40' to the Draa, given back to Morocco in 1958.
    'tarfaya': [(-13.6, 27.6667), (-8.667, 27.6667), (-8.667, 28.72), (-9.5, 28.6), (-10.3, 28.55), (-11.12, 28.68), (-12, 29.2)],
    'sahara': 'SAH',
    'ifni': '#Territory_of_Ifni',
    # The Spanish zone in the north, by the treaty of 1912: from the Moulouya past Ketama and Chefchaouen to the 35th parallel.
    'rif': [(-2.2, 35.3), (-2.33, 35.12), (-2.42, 34.95), (-2.62, 34.78), (-2.95, 34.75), (-3.4, 34.8), (-3.9, 34.82), (-4.3, 34.82), (-4.7, 34.85), (-5, 34.92),
            (-5.35, 34.98), (-5.6, 34.9), (-5.9, 34.93), (-6.15, 35), (-6.6, 35), (-6.6, 36.2), (-2.2, 36.2)],
    # The Spanish towns on the coast, in the limits of the treaties of 1860 and 1862.
    'ceuta': [(-5.376, 35.93), (-5.3775, 35.918), (-5.3826, 35.909), (-5.381, 35.898), (-5.376, 35.889), (-5.366, 35.881), (-5.354, 35.876), (-5.343, 35.8715), (-5.3, 35.865), (-5.26, 35.88), (-5.26, 35.93)],
    'melilla': [(-2.952, 35.325), (-2.9555, 35.319), (-2.965, 35.31), (-2.9695, 35.3), (-2.9695, 35.288), (-2.963, 35.277), (-2.954, 35.269), (-2.946, 35.2655), (-2.93, 35.262), (-2.9, 35.27), (-2.9, 35.325)],
    'tangier': [(-6.1, 35.57), (-5.95, 35.57), (-5.72, 35.6), (-5.66, 35.72), (-5.6, 35.86), (-5.7, 36), (-6.1, 36)],
    # The south that Mauritania held from 1976 to 1979, by the line of April 1976 from the coast at 24° to 23° inland.
    'tiris': 'SAH&@tiris-line',
    'tiris-line': [(-18, 20.5), (-12.9, 20.5), (-12.9, 23), (-16.1, 24), (-18, 24)],
    # The hills between Calabar and Kamerun, which the outline of Southern Nigeria leaves out.
    'calabar': [(8, 4.4), (9.4, 4.4), (9.4, 6.3), (8, 6.3)],
    # Walvis Bay, British from 1878, South African until 1994.
    'walvis': '#Walvis_Bay_Colony',
    'darfur': 'SDN.Central_Darfur SDN.Southern_Darfur SDN.North_Darfur SDN.Western_Darfur SDN.Eastern_Darfur',
    'zanzibar': '#Zanzibar_Protectorate&TZA',
    # The heartland of Benin, as on the map of the kingdoms.
    'benin': [(4.4, 6.4), (4.6, 6.85), (4.9, 7.2), (5.4, 7.45), (5.9, 7.5), (6.3, 7.3), (6.5, 6.9), (6.53, 6.4), (6.4, 5.9), (6.05, 5.55), (5.6, 5.4), (5.25, 5.45), (5, 5.7), (4.65, 6.05)],
    # Small settlements with the land around them.
    'saintlouis': [(-16.8, 15.7), (-16.3, 15.7), (-16.3, 16.25), (-16.8, 16.25)],
    'bathurst': [(-16.95, 13.3), (-16.5, 13.3), (-16.5, 13.6), (-16.95, 13.6)],
    'freetown': [(-13.5, 8), (-12.95, 8), (-12.95, 8.55), (-13.5, 8.55)],
    'monrovia': [(-11.5, 6.75), (-11.1, 7), (-10.6, 6.75), (-9.9, 6.2), (-9, 5.45), (-8.9, 4.9), (-10, 5.3), (-11.5, 6.2)],
    # The Hodh passed from French Sudan to Mauritania in 1944.
    'hodh': 'MRT&#French_Sudan@1930',
    # Upper Volta was divided from 1932 to 1947, here along today's provinces.
    'volta-sudan': 'BFA.Yatenga BFA.Loroum BFA.Zondoma BFA.Passoré BFA.Sourou BFA.Kossi BFA.Nayala BFA.Soum',
    'volta-niger': 'BFA.Oudalan BFA.Séno BFA.Yagha BFA.Tapoa BFA.Kompienga BFA.Gourma BFA.Gnagna BFA.Komondjari',
}
# Today's states in OpenHistoricalMap. It lacks Algeria, Tunisia and Morocco, which come from Natural Earth.
TODAY = {'SAH': 'Province of the Sahara', 'MRT': 'Mauritania', 'SEN': 'Senegal', 'GMB': 'The Gambia', 'GNB': 'Guinea-Bissau', 'GIN': 'Guinea', 'SLE': 'Sierra Leone', 'LBR': 'Liberia', 'CIV': 'Ivory Coast',
         'GHA': 'Ghana', 'TGO': 'Togo', 'BEN': 'Benin', 'NGA': 'Nigeria', 'NER': 'Niger', 'MLI': 'Mali', 'BFA': 'Burkina Faso', 'TCD': 'Chad', 'CMR': 'Cameroon', 'CAF': 'Central African Republic', 'GAB': 'Gabon',
         'COG': 'Republic of the Congo', 'COD': 'Democratic Republic of the Congo', 'GNQ': 'Equatorial Guinea', 'AGO': 'Angola', 'ZMB': 'Zambia', 'ZWE': 'Zimbabwe', 'MWI': 'Malawi', 'MOZ': 'Mozambique', 'BWA': 'Botswana',
         'NAM': 'Namibia', 'ZAF': 'South Africa', 'LSO': 'Lesotho', 'SWZ': 'Eswatini', 'TZA': 'Tanzania', 'KEN': 'Kenya', 'UGA': 'Uganda', 'RWA': 'Rwanda', 'BDI': 'Burundi', 'ETH': 'Ethiopia (1993-)', 'ERI': 'Eritrea',
         'DJI': 'Djibouti', 'SOL': 'Somaliland', 'SOM': 'Somalia', 'SDN': 'Sudan', 'SDS': 'South Sudan', 'EGY': 'Egypt', 'LBY': 'Libya', 'MDG': 'Madagascar'}
WINDOW = box(-26, -36, 64, 38)

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-5)

def ground():
    """Land of the relief without its great lakes, see shore.py."""
    from mpl_toolkits import basemap_data
    from shore import land
    found = shapely.simplify(land(list(basemap_data.__path__)[0], WINDOW), .004)
    return solid(unary_union([p for p in parts(shapely.make_valid(found)) if p.area > .0002]))
def zipped(name): return shapefile.Reader(str(source / f'{name}.zip')).iterShapeRecords()

def prepare():
    global LAND, OHM, CLIO, NOW, PROVINCES, CELLS
    LAND = ground() & WINDOW
    shapely.prepare(LAND)
    OHM = defaultdict(list)
    for f in json.load(open(source / 'ohm-africa.geojson'))['features']:
        p = f['properties']
        OHM[p['en']].append((p['first'], p['last'], solid(shape(f['geometry']))))
    CLIO = defaultdict(list)
    for f in json.load(open(source / 'cliopatria.geojson'))['features']:
        p = f['properties']
        if p['ToYear'] >= FIRST and p['Name'][0] != '(': CLIO[p['Name']].append((p['FromYear'], p['ToYear'], f['geometry']))
    units = defaultdict(list)
    for r in zipped('ne_10m_admin_0_map_units'):
        if r.record['CONTINENT'] == 'Africa' or r.record['GU_A3'] in ('REU', 'MUS', 'SYC'): units[r.record['GU_A3']].append(shapely.make_valid(shape(r.shape.__geo_interface__)))
    units = {code: unary_union(g) for code, g in units.items()}
    units['MAR'] = units['MAR'] & box(-14, 27.6667, 0, 37)
    NOW = {}
    for code, name in TODAY.items(): NOW[code] = max(OHM[name], key=lambda o: o[1])[2]
    NOW['SOM'] = NOW['SOM'] - NOW['SOL']
    NOW['COM'], NOW['MYT'], NOW['CPV'], NOW['STP'], NOW['REU'], NOW['MUS'], NOW['SYC'] = (units[c].buffer(.1) for c in ('COM', 'MYT', 'CPV', 'STP', 'REU', 'MUS', 'SYC'))
    NOW['COM'] = NOW['COM'] - NOW['MYT']
    rest = solid(LAND - unary_union(list(NOW.values())))
    # The remaining land goes to the nearest of the other states, small gaps at their borders with it.
    near = {c: units[c] for c in ('DZA', 'TUN', 'MAR')}
    shares = {c: solid(rest & near[c].buffer(.0)) for c in near}
    left = solid(rest - unary_union(list(shares.values())))
    for p in parts(left):
        code = min(near, key=lambda c: near[c].distance(p))
        if near[code].distance(p) < .02: shares[code] = shares[code] | p
    # The outlines of Ceuta and Melilla there are too large. AREAS has their limits.
    shares['MAR'] = shares['MAR'] | rest & unary_union([box(-5.5, 35.8, -5.2, 36), box(-3, 35.2, -2.85, 35.4)])
    NOW |= {c: solid(a) for c, a in shares.items()}
    NOW = {c: solid(a & LAND) for c, a in NOW.items()}
    PROVINCES = defaultdict(list)
    for r in zipped('ne_10m_admin_1_states_provinces'):
        if r.record['adm0_a3'] in ('SDN', 'BFA'): PROVINCES[r.record['adm0_a3'] + '.' + (r.record['name'] or '').replace(' ', '_')].append(shapely.make_valid(shape(r.shape.__geo_interface__)))
    CELLS = shapely.from_wkb(np.load(source / 'cells-af.npz', allow_pickle=True)['wkb'])
    shapely.prepare(list(NOW.values()))

@lru_cache(None)
def basins(code):
    near = CELLS[shapely.intersects(NOW[code], CELLS)]
    edge = ~shapely.contains_properly(NOW[code], near)
    near[edge] = shapely.intersection(near[edge], NOW[code])
    return near[shapely.area(near) > 0]
@lru_cache(None)
def settled(wkb):
    """The land of a rough outline: whole states where it covers nearly all, otherwise the river basins that lie mostly within it."""
    rough, found = shapely.from_wkb(wkb), []
    shapely.prepare(rough)
    for code, area in NOW.items():
        if not area.intersects(rough): continue
        share = (area & rough).area / area.area
        if share > .93: found.append(area); continue
        if share * area.area < .03: continue
        near = basins(code)
        part = np.where(shapely.contains_properly(rough, near), shapely.area(near), 0)
        edge = (part == 0) & shapely.intersects(rough, near)
        part[edge] = shapely.area(shapely.intersection(near[edge], rough))
        within = near[part > .5 * shapely.area(near)]
        mine = unary_union(within)
        # Strips along a border or the coast that a rough outline misses or oversteps.
        missed = [p for p in parts(area - mine) if p.area < .6 and shapely.simplify(p, .01).buffer(-.1).is_empty]
        mine = unary_union([mine, *missed])
        found.append(unary_union([p for p in parts(mine) if p.area > .3 * area.area or not shapely.simplify(p, .01).buffer(-.07).is_empty]))
    return solid(unary_union(found))
def named(token, year):
    """An area without & by its name, and what tells it from that of another year."""
    name = token[1:].replace('_', ' ')
    if token[0] == '#':
        name, _, fixed = name.partition('@')
        when = int(fixed or year)
        rows = OHM[name]
        assert rows, token
        n = min(range(len(rows)), key=lambda i: max(rows[i][0] - when, when - rows[i][1] + 1, 0))
        return (token, n), lambda: rows[n][2]
    if token[0] == '~':
        name, _, fixed = name.partition('@')
        assert name in CLIO, token
        found = [(a, g) for a, b, g in CLIO[name] if a <= int(fixed or year) <= b]
        return (token, found[0][0] if found else None), lambda: settled(shapely.to_wkb(shapely.make_valid(shape(found[0][1])))) if found else Polygon()
    if token[0] == '@':
        area = AREAS[token[1:]]
        if isinstance(area, str): return built(area, year)
        return token, lambda: Polygon(area)
    if '.' in token:
        assert token in PROVINCES, token
        return token, lambda: unary_union(PROVINCES[token]) & NOW[token[:3]]
    return token, lambda: NOW[token]
made = {}
def built(text, year):
    """The area of a list of pieces in a year."""
    steps = []
    for word in text.split():
        less = word[0] == '-'
        ways = [[named(t, year) for t in options.split('+')] for options in word.lstrip('-').split('&')]
        steps.append((less, ways))
    key = str([(less, [[k for k, _ in w] for w in ways]) for less, ways in steps])
    def make():
        if key not in made:
            total = Polygon()
            for less, ways in steps:
                area = None
                for options in ways:
                    one = unary_union([get() for _, get in options])
                    area = one if area is None else area & one
                area = solid(area if ways[0][0][0][0][0] in '~' or ways[0][0][0][0] in NOW else area & shapely.clip_by_rect(LAND, *area.bounds)) if not area.is_empty else area
                total = total - area if less else total | area
            made[key] = solid(total)
        return made[key]
    return key, make

def spells():
    """Every state with its areas: (row, first year, last year, area)."""
    rows = []
    for line in (root / 'data/africa-states.txt').read_text(encoding='utf-8').splitlines():
        if not line or line[0] == '#': continue
        years, en, de, tint, at, text = line.split('|')
        first, last = map(int, years.split())
        assert FIRST <= first <= last <= LAST and tint in 'BFPSGIKNOED', line
        rows.append(((en, de, tint, at), first, last, text))
    with get_context('fork').Pool(4) as pool: found = pool.map(spell, rows, 1)
    return [s for row in found for s in row]
def spell(line):
    row, first, last, text = line
    found, begin, before = [], first, None
    for year in range(first, last + 2):
        now = built(text, year) if year <= last else (None, None)
        if before and now[0] != before[0]:
            area = before[1]()
            if area.is_empty: print('no area for', row[0], begin, year - 1, flush=True)
            else: found.append((row, begin, year - 1, area))
            begin = year
        before = now
    return found

def mesh(rows):
    """Cells that all areas are made of, and for each cell the row of rows that holds it in each year."""
    areas = [area for *_, area in rows]
    lines = unary_union([p.boundary for wkb in {shapely.to_wkb(a) for a in areas} for p in parts(shapely.from_wkb(wkb))])
    cells = np.array([c for c in polygonize(shapely.get_parts(lines)) if c.area > 0])
    # The same border in two sources leaves slivers. They join the neighbour with the longest shared border.
    thin = np.array([c.area < .5 and shapely.buffer(c, -.012).is_empty for c in cells])
    tree, group = shapely.STRtree(cells), np.arange(len(cells))
    def head(i):
        while group[i] != i: i = group[i]
        return i
    for i in sorted(np.flatnonzero(thin), key=lambda i: -cells[i].area):
        near = [j for j in tree.query(cells[i], 'touches') if head(j) != i]
        if not near: continue
        lengths = shapely.length(shapely.intersection(cells[i].boundary, shapely.boundary(cells[near])))
        best = max(range(len(near)), key=lambda n: (lengths[n] > 0) * (lengths[n] + 9 * (not thin[near[n]])))
        if lengths[best]: group[i] = head(near[best])
    members = defaultdict(list)
    for i in range(len(cells)): members[head(i)].append(i)
    whole, holders = [], []
    held = shapely.STRtree(areas)
    for first, all_ in members.items():
        rows_ = sorted(held.query(cells[first].representative_point(), 'within'))
        if not rows_: continue
        years = {}
        for n in rows_:
            for year in range(rows[n][1], rows[n][2] + 1): years[year] = n
        whole.append(solid(shapely.union_all(cells[all_], grid_size=1e-6)))
        holders.append(years)
    return whole, holders

def coloured(cells, holders, rows):
    """A tint 1-4 for each African state, so that neighbours differ."""
    beside = defaultdict(lambda: defaultdict(int))
    tree = shapely.STRtree(cells)
    for i, j in zip(*tree.query(cells, 'intersects')):
        if i >= j: continue
        for year, n in holders[i].items():
            m = holders[j].get(year)
            a, b = rows[n][0], rows[m][0] if m is not None else (None,) * 4
            if a[2] == b[2] == 'E' and a[0] != b[0]:
                beside[a[0]][b[0]] += 1
                beside[b[0]][a[0]] += 1
    names = {r[0][0] for r in rows if r[0][2] == 'E'}
    tint = {}
    for name in sorted(names, key=lambda n: (-len(beside[n]), n)):
        tint[name] = min('1234', key=lambda t: (sum(years for other, years in beside[name].items() if tint.get(other) == t), list(tint.values()).count(t)))
    return tint

def arcs(shapes, unit):
    """Splits all rings where their neighbours change. A ring becomes a list of arcs, ~n for arc n backwards."""
    whole = [[[(round(x * unit), round(y * unit)) for x, y in ring] for ring in rings] for _, _, rings, *_ in shapes]
    beside = {}
    for shape_ in whole:
        for ring in shape_:
            for a, b, c in zip(ring[-2:-1] + ring[:-1], ring[:-1], ring[1:]): beside.setdefault(b, set()).update((a, c))
    known, table, result = {}, [], []
    for shape_ in whole:
        found = []
        for ring in shape_:
            ring = ring[:-1]
            node = next((i for i, point in enumerate(ring) if len(beside[point]) > 2), ring.index(min(ring)))
            ring = ring[node:] + ring[:node + 1]
            line, refs = ring[:1], []
            for point in ring[1:]:
                line.append(point)
                if len(beside[point]) > 2 or point is ring[-1]:
                    key = tuple(line)
                    if key not in known and key[::-1] in known: refs.append(~known[key[::-1]])
                    else:
                        if key not in known:
                            known[key] = len(table)
                            table.append([v for i, (x, y) in enumerate(line) for v in (x - (line[i - 1][0] if i else 0), y - (line[i - 1][1] if i else 0))])
                        refs.append(known[key])
                    line = [point]
            found.append(refs)
        result.append(found)
    return [[*s[:2], r, *s[3:]] for s, r in zip(shapes, result)], table

def main():
    prepare()
    rows = spells()
    cells, holders = mesh(rows)
    tint = coloured(cells, holders, rows)
    print(len(rows), 'areas,', len(cells), 'cells')
    states, number = [], {}
    for n, ((en, de, colour, at), first, last, area) in enumerate(rows):
        if at: x, y = map(float, at.split(','))
        else:
            spot = shapely.get_point(shapely.maximum_inscribed_circle(max(parts(area), key=lambda p: p.area), .02), 0)
            x, y = spot.x, spot.y
        state = [en, de, round(x, 1), round(y, 1), list(TINTS).index(tint[en] if colour == 'E' else colour)]
        # A state whose borders move keeps its name in one place.
        if not at: state = next((s for s in states if s[0] == en and s[4] == state[4]), state)
        if state not in states: states.append(state)
        number[n] = states.index(state)
    beyond = [p for p in parts(LAND - unary_union(list(NOW.values()))) if p.area > .001]
    fine = offshore(cells, beyond)
    # Here the map leads over others: all of Africa, a little out to sea.
    whole = shapely.simplify(unary_union([shapely.simplify(c, .005).buffer(.02) for c in fine]).buffer(.05), .02)
    cover = [pack(p.exterior.coords, 1000) for p in parts(whole)]
    out.mkdir(exist_ok=True)
    for name, unit, tolerance, least, made in (('map', 1000, .045, .004, cells), ('detail', 10000, .002, .0001, fine)):
        simple = [shapely.set_precision(c, 1 / unit) for c in shapely.coverage_simplify(made, tolerance)]
        known, shapes = {}, []
        for year in range(FIRST, LAST + 1):
            groups = defaultdict(list)
            for i, years in enumerate(holders):
                if year in years: groups[number[years[year]]].append(i)
            for state, group in sorted(groups.items()):
                group = tuple(group)
                if group not in known:
                    pieces = parts(shapely.union_all([simple[i] for i in group], grid_size=1 / unit))
                    known[group] = [list(ring.coords) for p in pieces if p.area >= least for ring in (p.exterior, *p.interiors) if ring is p.exterior or Polygon(ring).area >= least]
                if not known[group]: continue
                same = next((s for s in reversed(shapes) if s[0] == state and s[4] == year - 1 and s[5] == group), None)
                if same: same[4] = year
                else: shapes.append([state, 0, known[group], year, year, group])
        shapes, table = arcs([s[:5] for s in shapes], unit)
        data = {'arcs': table, 'shapes': shapes}
        if name == 'map':
            spelt = lambda text: [row.split('|') for row in text.split('\n')]
            data |= {'shore': 1, 'periods': [[int(year), en, de] for year, en, de in spelt(PERIODS)], 'tints': list(TINTS.values()), 'states': states,
                     'key': [[list(TINTS).index(t), en, de] for t, en, de in spelt(KEY)], 'lands': [], 'places': PLACES, 'cover': cover}
        text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
        (out / f'{name}.json').write_text(text, encoding='utf-8')
        print(name, len(shapes), 'shapes,', len(table), 'lines,', len(gzip.compress(text.encode())) // 1000, 'KB gzipped')

def rivers():
    import europe
    europe.LEFT, europe.RIGHT, europe.TOP, europe.BOTTOM = 57, 82, 49, 77
    europe.basins(source, 'cells-af', (-19, -36, 53, 38))

if __name__ == '__main__': rivers() if 'basins' in sys.argv else main()
