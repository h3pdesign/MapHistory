#!/usr/bin/env python3
"""Build the states of South Asia from 1600 to today in public/southasia. Needs NumPy, pyshp and Shapely 2.1, takes about a minute.

Usage: python3 scripts/southasia.py SOURCES   (optional years after SOURCES rebuild only those stages)

SOURCES holds
  cliopatria.geojson    https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0) with the finer borders of scripts/asia.py (SOURCES/fine),
                        for the stages before 1858
  ohm-india.geojson     https://www.openhistoricalmap.org (CC0), made by "python3 scripts/asia.py SOURCES sources", for Hyderabad and Kalat in 1947
  ne_10m_land.geojson, ne_10m_admin_0_countries.geojson, ne_10m_admin_1_states_provinces.geojson, ne_10m_admin_0_disputed_areas.zip
                        Natural Earth (public domain), the stages from 1858

The stages before 1858 hold for the same years as the lands of the East India Company in scripts/empire.py, so that both maps agree.
The stages before 1764 are shown by the map of the East India Company, src/eastIndiaMap.js. There the source draws the harbours of the
Europeans as large as provinces, so that land goes to its neighbours, and only Ceylon and Goa stay with them. The land of Shivaji is missing
in the source, so its extent of 1724 stands for it.
From 1858 to 1946 that map leads in British India, and this one only draws its neighbours beside it. Land that is held by one state and
claimed by another is pale in the colour of the holder. Writes public/southasia, described in src/realmsMap.js.
"""
import json, re, sys
from multiprocessing import get_context
from pathlib import Path
import shapefile
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import unary_union
from colonial import india
from realms import pack
from shore import offshore

source, root = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
out = root / 'public/southasia'
window = box(58, 4, 99, 39.5)

# The tints up to OWN belong to this map. British India from 1858 on is left to the map of the British expansion in the view of all maps.
BRITISH, INDIA, AFGHAN, WEST, NORTH, SOUTH, SMALL, PAKISTAN, BENGAL, EUROPE, OPEN, OWN = range(12)
tints = ['#c0504d', '#d98f3f', '#a99bc0', '#d9c15f', '#7fa48f', '#6f9fb0', '#c9a27e', '#7d9f5c', '#5f9a8c', '#8a7fae', '#d8d2c2', '#cd8a80', '#ead9bd']
key = [[BRITISH, 'East India Company, Britain and the states under them', 'Ostindien-Kompanie, Großbritannien und die Staaten unter ihnen'],
    [EUROPE, 'Other European powers', 'Andere europäische Mächte'],
    [12, 'Paler: held by this state, claimed by another too', 'Blasser: von diesem Staat gehalten, auch von einem anderen beansprucht'],
    [OPEN, 'Disputed, and held by neither India nor Pakistan', 'Umstritten und weder von Indien noch von Pakistan gehalten']]

# Year of the borders, first and last year of the stage and its name.
stages = [
    (1605, 1600, 1635, 'The first ships of the Company', 'Die ersten Schiffe der Kompanie'),
    (1640, 1636, 1664, 'Fort St George in Madras', 'Fort St. George in Madras'),
    (1665, 1665, 1673, 'Bombay comes to the Company', 'Bombay kommt zur Kompanie'),
    (1675, 1674, 1686, 'Kingdom of Shivaji', 'Reich Shivajis'),
    (1690, 1687, 1699, 'Aurangzeb takes the Deccan', 'Aurangzeb nimmt den Dekkan'),
    (1700, 1700, 1723, 'Mughal Empire at its largest', 'Größte Ausdehnung des Mogulreichs'),
    (1728, 1724, 1739, 'Bengal, Awadh and Hyderabad', 'Bengalen, Awadh und Hyderabad'),
    (1740, 1740, 1754, 'Wars in the Carnatic', 'Kriege im Karnatik'),
    (1757, 1755, 1763, 'Plassey', 'Plassey'),
    (1763, 1764, 1774, 'Marathas and Durranis', 'Marathen und Durrani'),
    (1775, 1775, 1782, 'War of the Company with the Marathas', 'Krieg der Kompanie mit den Marathen'),
    (1783, 1783, 1791, 'Mysore under Tipu Sultan', 'Mysore unter Tipu Sultan'),
    (1792, 1792, 1798, 'Mysore loses half its land', 'Mysore verliert die Hälfte seines Landes'),
    (1799, 1799, 1804, 'After the fall of Tipu Sultan', 'Nach dem Fall Tipu Sultans'),
    (1805, 1805, 1819, 'The Company in Delhi', 'Die Kompanie in Delhi'),
    (1820, 1820, 1827, 'End of the Maratha empire', 'Ende des Marathenreichs'),
    (1828, 1828, 1841, 'Sikh Empire of Ranjit Singh', 'Sikh-Reich Ranjit Singhs'),
    (1842, 1842, 1842, 'Before Sindh falls', 'Vor dem Fall von Sindh'),
    (1843, 1843, 1845, 'Sindh falls to the Company', 'Sindh fällt an die Kompanie'),
    (1846, 1846, 1848, 'Kashmir under the Dogras', 'Kaschmir unter den Dogra'),
    (1849, 1849, 1852, 'The Company in the Punjab', 'Die Kompanie im Punjab'),
    (1853, 1853, 1857, 'Before the great revolt', 'Vor dem großen Aufstand'),
    (1905, 1858, 1946, 'British India and its neighbours', 'Britisch-Indien und seine Nachbarn'),
    (1947, 1947, 1948, 'Partition', 'Teilung'),
    (1950, 1949, 1954, 'Ceasefire line in Kashmir', 'Waffenstillstandslinie in Kaschmir'),
    (1956, 1955, 1961, 'After the French left', 'Nach dem Abzug der Franzosen'),
    (1965, 1962, 1971, 'Goa Indian, Aksai Chin Chinese', 'Goa indisch, Aksai Chin chinesisch'),
    (1973, 1972, 1974, 'Bangladesh', 'Bangladesch'),
    (1980, 1975, 1983, 'Sikkim joins India', 'Sikkim kommt zu Indien'),
    (2020, 1984, 2026, 'Today’s borders', 'Heutige Grenzen')]

# Name in Cliopatria or below | English and German label | tint | place of the name if set by hand.
names = {}
for row in '''Maratha Empire|Maratha Empire|Marathenreich|1
Mughal Empire|Mughal Empire|Mogulreich|3
Durrani Empire|Durrani Empire|Durrani-Reich|2|65.5,32.8
Durrani Dynasty|Afghanistan|Afghanistan|2|65.5,33.6
Emirate of Afghanistan|Afghanistan|Afghanistan|2|65.5,33.6
Hyderabad State|Hyderabad|Hyderabad|4
Carnatic Sultanate|Carnatic|Karnatik|7
Nawab of Awadh|Awadh|Awadh|5
Kingdom of Mysore|Mysore|Mysore|5
Thanjavur Maratha Kingdom|Thanjavur|Thanjavur|6
Sikh Confederacy|Sikh states|Sikh-Staaten|8
Sikh Empire|Sikh Empire|Sikh-Reich|8
Talpur Dynasty|Sindh (Talpurs)|Sindh (Talpur)|7
Dardistan|Chitral, Gilgit and Hunza|Chitral, Gilgit und Hunza|7
Rajputs|Rajput states|Rajputen-Staaten|3
Kashmir and Jammu|Jammu and Kashmir|Jammu und Kaschmir|4
Gorkha Kingdom|Gorkha and its neighbours|Gorkha und seine Nachbarn|6
Kingdom of Nepal|Nepal|Nepal|6
Kingdom of Bhutan|Bhutan|Bhutan|3
Bijapur Sultanate|Bijapur|Bijapur|5
Ahmadnagar Sultanate|Ahmadnagar|Ahmadnagar|7
Bidar Sultanate|Bidar|Bidar|8
Golconda Sultanate|Golconda|Golkonda|4
Nayaks of Madurai|Madurai|Madurai|7
Nayaks of Thanjavur|Thanjavur|Thanjavur|6
Nawabs of Bengal|Bengal|Bengalen|8
Kingdom of Mrauk U|Arakan|Arakan|2
British|||0
Dutch|Ceylon (Dutch)|Ceylon (niederländisch)|9
Portuguese Colonies|||9
Portuguese Ceylon|Ceylon (Portuguese)|Ceylon (portugiesisch)|9
French|||9
Afghanistan|Afghanistan|Afghanistan|2
Nepal|Nepal|Nepal|6
Bhutan|Bhutan|Bhutan|3
British India|British India and princely states|Britisch-Indien und Fürstenstaaten|11|79,23
India|India|Indien|1|79,23
Pakistan|Pakistan|Pakistan|7|68.3,29.2
East Pakistan|East Pakistan|Ostpakistan|7
Bangladesh|Bangladesh|Bangladesch|8
Sri Lanka|Sri Lanka|Sri Lanka|4
Ceylon|Ceylon|Ceylon|4
Hyderabad|Hyderabad|Hyderabad|4
Kalat|Kalat|Kalat|3
Kashmir|Jammu and Kashmir|Jammu und Kaschmir|10
Sikkim|Sikkim|Sikkim|5
Open|||10'''.split('\n'):
    name, en, de, tint, at = (row + '|').split('|')[:5]
    names[name] = en, de, int(tint), at and tuple(map(float, at.split(',')))

# Regions with the first and last year in which their names are shown.
lands = [row.split('|') for row in '''1949 2026|Jammu and Kashmir · (held by India)|Jammu und Kaschmir · (von Indien gehalten)|75.6,33.6
1949 2026|Gilgit-Baltistan · (held by Pakistan)|Gilgit-Baltistan · (von Pakistan gehalten)|74.8,35.9
1949 2026|Azad Kashmir · (held by Pakistan)|Asad Kaschmir · (von Pakistan gehalten)|73.75,34.1
1949 1961|Aksai Chin · (claimed by India and China)|Aksai Chin · (von Indien und China beansprucht)|79.3,35.2
1962 2026|Aksai Chin · (held by China)|Aksai Chin · (von China gehalten)|79.3,35.2
1949 2026|Claimed by China|Von China beansprucht|94.6,28.2
1949 1961|Goa (Portuguese)|Goa (portugiesisch)|74.1,15.3
1764 2026|Punjab|Punjab|73.2,31
1764 2026|Bengal|Bengalen|88,23.6
1764 2026|Rajputana|Rajputana|73.2,26.6
1764 2026|Gujarat|Gujarat|71.6,22.7
1764 2026|Sindh|Sindh|68.7,26
1764 2026|Assam|Assam|93,26.4'''.split('\n')]

# Rank, English name, German name if different, position, first and last year.
towns = [row.split('|') for row in '''0|Agra||78.021,27.18|1600 1763
1|Bijapur||75.72,16.83|1600 1686
1|Golconda|Golkonda|78.401,17.383|1600 1687
1|Burhanpur||76.23,21.31|1600 1763
1|Ahmedabad||72.585,23.026|1600 1763
1|Patna||85.14,25.61|1600 1763
1|Murshidabad||88.27,24.18|1704 1793
2|Rajmahal||87.83,25.05|1600 1706
2|Raigad||73.44,18.235|1674 1689
0|Delhi||77.23,28.65|1600 2026
0|Pune||73.856,18.519|1720 1819
1|Hyderabad||78.474,17.362|1600 2026
1|Srirangapatna||76.679,12.424|1610 1799
1|Lucknow||80.916,26.87|1600 2026
1|Nagpur||79.09,21.146|1764 2026
1|Gwalior||78.169,26.23|1764 1947
1|Indore||75.858,22.72|1764 1947
1|Baroda (Vadodara)||73.2,22.307|1764 1947
1|Jaipur||75.823,26.925|1727 2026
2|Jodhpur||73.018,26.298|1600 2026
2|Udaipur||73.683,24.576|1600 2026
2|Arcot||79.319,12.905|1692 1801
2|Thanjavur||79.132,10.783|1600 1855
0|Lahore||74.315,31.588|1600 2026
1|Amritsar||74.877,31.62|1600 2026
1|Srinagar||74.81,34.09|1600 2026
1|Peshawar||71.573,34.01|1764 2026
0|Kabul||69.18,34.52|1600 2026
1|Kandahar||65.71,31.62|1764 2026
1|Herat||62.2,34.345|1764 2026
2|Kalat||66.59,29.026|1764 1948
2|Hyderabad (Sindh)||68.366,25.38|1768 2026
0|Kathmandu|Kathmandu|85.307,27.704|1768 2026
2|Gorkha||84.628,28.0|1764 1768
2|Punakha||89.863,27.582|1764 1955
2|Thimphu||89.639,27.472|1955 2026
2|Gangtok||88.612,27.331|1894 2026
0|Calcutta (Kolkata)|Kalkutta (Kolkata)|88.363,22.565|1764 2026
0|Bombay (Mumbai)||72.835,18.94|1764 2026
0|Madras (Chennai)||80.287,13.08|1764 2026
1|Colombo||79.848,6.935|1600 2026
2|Kandy||80.641,7.294|1600 2026
1|Goa||73.91,15.502|1600 2026
2|Pondicherry (Puducherry)||79.835,11.934|1764 2026
0|Karachi|Karatschi|67.01,24.86|1839 2026
0|Islamabad||73.06,33.707|1963 2026
0|Dhaka||90.4,23.715|1610 2026
2|Chittagong (Chattogram)||91.82,22.34|1764 2026
2|Leh||77.585,34.165|1764 2026
2|Gilgit||74.31,35.92|1846 2026
2|Muzaffarabad||73.471,34.37|1948 2026'''.split('\n')]

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def join(*areas): return solid(unary_union([a.buffer(1e-5) for a in areas]))
def features(name): return json.load(open(source / f'{name}.geojson'))['features']
def rings(area, unit, least):
    return [pack(r.coords, unit) for p in parts(area) if p.area >= least for r in (p.exterior, *p.interiors) if Polygon(r).area >= least]
def write(name, data): (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
def largest(area): return max(parts(area), key=lambda p: p.area)

def cliopatria(year):
    """The realms of a year. Europeans count only within today's India, Pakistan, Bangladesh and Sri Lanka."""
    when = 1842 if year == 1843 else year
    held = {f['properties']['Name']: solid(shape(f['geometry'])) & window for f in features('cliopatria') if f['properties']['FromYear'] <= when <= f['properties']['ToYear']}
    coast = unary_union([countries[n] for n in ('India', 'Pakistan', 'Bangladesh', 'Sri Lanka')]).buffer(.2) & box(60, 5, 97.5, 37)
    islands = box(92, 5, 94.5, 14.5)
    groups = {'British': ('English Colonial Empire', 'British Colonial Empire', 'British East India Company', 'British Ceylon', 'British Empire'),
        'Dutch': ('Dutch Ceylon', 'Dutch East India Company'), 'Portuguese Colonies': ('Portuguese Colonies',)}
    # The source makes the harbours of the French and Danes as large as provinces. The French have their real towns, those of the Danes
    # stand only as posts on the map of the British expansion, and the Company takes what is left.
    groups['British'] += ('Danish India', 'French India', 'French First Republic', 'French Second Republic', 'Second French Empire', 'New Caledonia')
    rows = {n: a for n, a in held.items() if n in names and n not in groups}
    for name, members in groups.items():
        area = solid(unary_union([held[n] for n in members if n in held] or [Polygon()]) & coast - islands)
        if not area.is_empty: rows[name] = area
    rows['French'] = solid(provinces['Puducherry'])
    # The last lands that the source still counts to the Mughals are those of the Rajputs.
    if 1770 < year < 1820: rows['Rajputs'] = rows.pop('Mughal Empire')
    if year >= 1842:
        # It leaves the mountains beyond Kashmir with the lords of Sindh, who lost their own land in 1843.
        sindh = solid(rows['Talpur Dynasty'] & box(60, 20, 75, 31.5))
        rows['Dardistan'] = solid(rows.pop('Talpur Dynasty') - sindh)
        if year == 1842: rows['Talpur Dynasty'] = sindh
        else: rows['British'] = join(rows['British'], sindh)
    return [(n, 0, a) for n, a in rows.items()]

def early(year):
    """The realms before the Company held land, see the head of this file."""
    found = lambda when: {f['properties']['Name']: solid(shape(f['geometry'])) & window for f in features('cliopatria') if f['properties']['FromYear'] <= when <= f['properties']['ToYear']}
    held, ceylon, inland = found(year), countries['Sri Lanka'].buffer(.2), unary_union([countries[n] for n in ('India', 'Pakistan', 'Bangladesh')]).buffer(.2) & box(60, 5, 97.5, 37)
    rows = {n: a for n, a in held.items() if n in names and names[n][2] != 9}
    # Bijapur took much of the south by 1675, which the source leaves without a ruler in that year.
    if year == 1675:
        shivaji = found(1724)['Maratha Empire'] & box(72, 15, 78, 21.5)
        rows['Bijapur Sultanate'] = found(1665)['Bijapur Sultanate']
        rows = {n: solid(a - shivaji) for n, a in rows.items()} | {'Maratha Empire': shivaji}
    # Ahmadnagar was divided in 1636.
    if year == 1640: rows['Mughal Empire'] = join(rows['Mughal Empire'], rows.pop('Ahmadnagar Sultanate'))
    if year == 1757: rows['British'] = held['British East India Company'] & box(87, 21, 90, 24.5)
    goa = solid(provinces['Goa'])
    rows = {n: solid(a - goa) for n, a in rows.items()}
    europe = unary_union([a for n, a in held.items() if re.search('Dutch|Portug|Spanish|English|British|French|Danish', n) and n[0] != '('])
    # Each harbour goes to the realm with which it shares most of its border.
    for piece in parts(solid((europe & inland) - unary_union([goa, ceylon, *rows.values()]))):
        near = max(rows, key=lambda n: rows[n].intersection(piece.buffer(.03)).area if n != 'British' else 0)
        rows[near] = join(rows[near], piece)
    rows['Portuguese Colonies'] = goa
    rows['Portuguese Ceylon' if year < 1658 else 'Dutch'] = solid(europe & ceylon)
    # The joined pieces leave slivers, so they go to a coarser grid.
    return [(n, 0, shapely.set_precision(unary_union(parts(a)).buffer(1e-4).buffer(-1e-4), 1e-4)) for n, a in rows.items()]

def modern(year):
    """The states from 1858 on, put together from today's lands."""
    c = countries
    west, east = c['Pakistan'], c['Bangladesh']
    kashmir_pakistan = solid(join(disputed['Azad Kashmir'], disputed['Gilgit-Baltistan']) & west)
    pakistan = solid(west - kashmir_pakistan)
    siachen, aksai = c['Siachen Glacier'], solid(disputed['Aksai Chin'] & c['China'])
    shaksam = solid(disputed['Shaksam Valley'] & c['China'])
    kashmir_india = solid(disputed['Jammu and Kashmir'] & c['India'])
    arunachal = solid(disputed['Arunachal Pradesh'] & c['India'])
    sikkim = solid(provinces['Sikkim'] & c['India'])
    # Portugal lost the inland villages of Dadra and Nagar Haveli in 1954.
    villages = box(72.9, 20, 73.3, 20.38)
    coast = provinces['Dadra and Nagar Haveli and Daman and Diu']
    portuguese = solid(unary_union([provinces['Goa'], coast if year < 1955 else coast - villages]) & c['India'])
    french = solid(provinces['Puducherry'] & c['India'])
    rows = [('Afghanistan', 0, c['Afghanistan']), ('Nepal', 0, c['Nepal']), ('Bhutan', 0, c['Bhutan'])]
    foreign = [portuguese] * (year < 1962) + [french] * (year < 1955)
    if year == 1905:
        whole = join(c['India'], west, east, siachen, c['Sri Lanka'])
        return rows + [('British India', 0, solid(whole - unary_union(foreign)))]
    if year < 1962: rows.append(('Portuguese Colonies', 0, portuguese))
    if year < 1955: rows.append(('French', 0, french))
    rows.append(('Ceylon' if year < 1972 else 'Sri Lanka', 0, c['Sri Lanka']))
    rows.append(('Bangladesh' if year > 1971 else 'East Pakistan', 0, east))
    own = [kashmir_india, arunachal, *foreign]
    if year < 1975:
        rows.append(('Sikkim', 0, sikkim))
        own.append(sikkim)
    if year == 1947:
        # Before the ceasefire the whole princely state was fought over. Hyderabad and Kalat had joined neither side.
        hyderabad, kalat = solid(princely('Princely State of Hyderabad', 1947) & c['India']), solid(princely('Khanate of Kalat', 1947) & pakistan)
        rows += [('Kashmir', 0, join(kashmir_india, kashmir_pakistan, siachen, aksai, shaksam)), ('Hyderabad', 0, hyderabad), ('Kalat', 0, kalat)]
        own.append(hyderabad)
        pakistan = solid(pakistan - kalat)
    else:
        # Pakistan left the Shaksam valley to China in 1963. India has held the Siachen glacier since 1984.
        rows += [('India', 1, join(kashmir_india, siachen) if year > 1983 else kashmir_india), ('Pakistan', 1, join(kashmir_pakistan, shaksam) if year < 1962 else kashmir_pakistan)]
        rows.append(('Open', 0, join(*[aksai], *[siachen] * (year < 1984), *[shaksam] * (year > 1961))))
    return rows + [('India', 1, arunachal), ('India', 0, solid(c['India'] - unary_union(own))), ('Pakistan', 0, pakistan)]

def middle(area):
    spot = shapely.maximum_inscribed_circle(largest(area).simplify(.03), tolerance=.03)
    return [round(v, 2) for v in spot.coords[0]]

def build(stage):
    year, first, last = stage[:3]
    rows = (early if year < 1763 else cliopatria if year < 1858 else modern)(year)
    # The smaller area keeps what two of them share.
    used, cells = Polygon(), []
    for name, pale, area in sorted(rows, key=lambda r: r[2].area):
        area = solid(area - used)
        used = unary_union([used, area])
        if area.area > 1e-3: cells.append((name, pale, area))
    others = [p for p in parts(land - unary_union([a.buffer(2e-3) for *_, a in cells])) if p.area > 1e-4]
    reach = offshore([a for *_, a in cells], others)
    heads = list(dict.fromkeys(n for n, *_ in cells))
    whole = {n: unary_union([a for m, _, a in cells if m == n]) for n in heads}
    states = []
    for n in heads:
        en, de, tint, at = names[n]
        # Bits of a state that has gone need no name.
        states.append([*((en, de) if largest(whole[n]).area > .3 else ('', '')), *(at or middle(whole[n])), tint])
    ground = [solid(a & land) for a in reach]
    for suffix, unit, tolerance, least, areas in (('', 1000, .03, 4e-3, ground), ('-detail', 10000, .004, 2e-4, reach)):
        areas = shapely.coverage_simplify([solid(a) for a in areas], tolerance)
        data = dict(shapes=[[heads.index(n), pale, rings(a, unit, least)] for (n, pale, _), a in zip(cells, areas)])
        if not suffix:
            data.update(states=states, lands=[[en, de, *map(float, at.split(','))] for span, en, de, at in lands if int(span.split()[0]) <= first and last <= int(span.split()[1])])
        write(f'{year}{suffix}', data)
    return year, ', '.join(f'{n}{"*" * pale} {a.area:.1f} {middle(a)}' for n, pale, a in cells)

land = unary_union([shapely.make_valid(shape(f['geometry'])) & window for f in features('ne_10m_land')])
countries = {f['properties']['ADMIN']: solid(shape(f['geometry'])) & window for f in features('ne_10m_admin_0_countries') if shape(f['geometry']).intersects(window)}
provinces = {f['properties']['name']: shapely.make_valid(shape(f['geometry'])) for f in features('ne_10m_admin_1_states_provinces') if f['properties']['adm0_a3'] == 'IND'}
disputed = {r.record['BRK_NAME']: shapely.make_valid(shape(r.shape.__geo_interface__)) for r in shapefile.Reader(str(source / 'ne_10m_admin_0_disputed_areas.zip')).iterShapeRecords()}
princely = india(source)

if __name__ == '__main__':
    out.mkdir(exist_ok=True)
    with get_context('fork').Pool(4) as pool:
        for year, note in pool.imap(build, [s for s in stages if len(sys.argv) < 3 or str(s[0]) in sys.argv[2:]]): print(year, note, flush=True)
    places = [[int(rank), *map(float, at.split(',')), en, de or en, '', *map(int, years.split())] for rank, en, de, at, years in towns]
    write('map', dict(shore=1, tints=tints, key=key, usual=2020, own=OWN, stages=[list(s) for s in stages], places=places))
    print(sum(f.stat().st_size for f in out.glob('*.json')) // 1024, 'KB')
