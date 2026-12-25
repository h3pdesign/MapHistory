"""Build the borders of the Khmer Empire and Thailand in twenty-two stages from Funan to today, and the towns of their map.

Usage: python3 scripts/siam.py SOURCES   (needs NumPy and Shapely 2.1, takes about a minute)

SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0), the stages before 1909
  ne_10m_land.geojson, ne_10m_lakes.geojson, ne_10m_admin_0_countries.geojson, ne_10m_admin_1_states_provinces.geojson
                       https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain), the stages from 1909

Changes to Cliopatria: from about 1025 to 1238 Lopburi belongs to the Khmer Empire, as its inscriptions show
(Briggs, The Ancient Khmer Empire, 1951). Between 1569 and 1592 Siam stands apart as a vassal of Burma. The lands
that Thailand held from 1941 to 1946 are put together from the provinces of today and only approximate.
Writes public/siam, described in src/realmsMap.js.
"""
import collections, json, sys
from pathlib import Path
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union
from realms import pack, smooth
from shore import offshore

source, root = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
out = root / 'public/siam'
out.mkdir(exist_ok=True)
window, core = box(88, -4, 113, 27.5), box(91.5, 1, 110.5, 24)

# 0 Khmer, 1 Siam, 2 Funan and Chenla, 3 Mon and northern Thai states, 4 vassals of Siam or land it held for a time, 5 to 10 neighbours.
tints = ['#b5623c', '#4f7f86', '#c79a4b', '#8a9a5b', '#93b5b3', '#d9cfa4', '#c7c795', '#cdbf9f', '#d8b9a0', '#c4b8a8', '#bcc4a6']
key = [[0, 'Khmer kingdoms', 'Khmer-Reiche'], [1, 'Siam and Thailand', 'Siam und Thailand'], [2, 'Funan and Chenla', 'Funan und Zhenla'], [3, 'Mon and northern Thai states', 'Mon- und nördliche Thai-Staaten'], [4, 'Vassals of Siam and land held for a time', 'Vasallen Siams und zeitweiliger Besitz']]

# Year of the borders, first and last year of the stage and its name.
stages = [
    (250, 50, 549, 'Funan', 'Funan'),
    (700, 550, 717, 'Chenla', 'Zhenla'),
    (780, 718, 801, 'Land and Water Chenla', 'Land- und Wasser-Zhenla'),
    (900, 802, 1000, 'Rise of Angkor', 'Aufstieg Angkors'),
    (1040, 1001, 1079, 'Suryavarman I', 'Suryavarman I.'),
    (1150, 1080, 1202, 'Angkor Wat', 'Angkor Wat'),
    (1210, 1203, 1237, 'Greatest extent, Champa occupied', 'Größte Ausdehnung, Champa besetzt'),
    (1250, 1238, 1278, 'Sukhothai breaks away', 'Sukhothai löst sich'),
    (1300, 1279, 1350, 'Ramkhamhaeng and Lan Na', 'Ramkhamhaeng und Lan Na'),
    (1400, 1351, 1438, 'Rise of Ayutthaya', 'Aufstieg Ayutthayas'),
    (1500, 1439, 1563, 'Ayutthaya and Lan Na', 'Ayutthaya und Lan Na'),
    (1580, 1564, 1592, 'Under Burma', 'Unter Birma'),
    (1610, 1593, 1700, 'Naresuan and Narai', 'Naresuan und Narai'),
    (1757, 1701, 1767, 'Late Ayutthaya', 'Spätes Ayutthaya'),
    (1775, 1768, 1782, 'Taksin in Thonburi', 'Taksin in Thonburi'),
    (1800, 1783, 1825, 'Bangkok and its vassals', 'Bangkok und seine Vasallen'),
    (1850, 1826, 1862, 'Tenasserim under Britain', 'Tenasserim unter Großbritannien'),
    (1875, 1863, 1892, 'Cambodia under France', 'Kambodscha unter Frankreich'),
    (1895, 1893, 1908, 'After the crisis of 1893', 'Nach der Krise von 1893'),
    (1909, 1909, 1940, 'Siam between the empires', 'Siam zwischen den Kolonialreichen'),
    (1943, 1941, 1946, 'Gains of the World War', 'Gewinne im Weltkrieg'),
    (1990, 1947, 2026, 'Today’s borders', 'Heutige Grenzen')]

# Name in Cliopatria | English and German label | tint of the country itself | place of the name if set by hand. Others stay without a name.
names = {}
for row in '''Funan|Funan|Funan|2|105.2,11.3
Chenla|Chenla|Zhenla|2|104.9,13.2
Land Chenla|Land Chenla|Land-Zhenla|2
Water Chenla|Water Chenla|Wasser-Zhenla|2
Khmer Empire|Khmer Empire|Khmer-Reich|0|104.4,13.9
Cambodia|Cambodia|Kambodscha|0
Lavo Kingdom|Dvaravati (Lavo)|Dvaravati (Lavo)|3
Haripuñjaya|Hariphunchai|Hariphunchai|3
Sukhothai Kingdom|Sukhothai|Sukhothai|1
Ayutthaya Kingdom|Ayutthaya|Ayutthaya|1
Siam|Siam (vassal of Burma)|Siam (Vasall Birmas)|1
Thonburi Kingdom|Siam|Siam|1
Rattanakosin Kingdom|Siam|Siam|1|101.2,15.4
Lan Na Kingdom|Lan Na|Lan Na|3
Lan Na|Lan Na|Lan Na|3
Nakhon Chiang Mai|Chiang Mai|Chiang Mai|3
Phayao Kingdom|Phayao|Phayao|3
Kingdom of Luang Phrabang|Luang Prabang|Luang Prabang
Kingdom of Vientiane|Vientiane|Vientiane
Kingdom of Champasak|Champasak|Champasak
Lan Xang|Lan Xang|Lan Xang
Pyu City-States|Pyu cities|Pyu-Städte
Pagan Kingdom|Pagan|Bagan
Chámpa|Champa|Champa
Đại Việt|Dai Viet|Dai Viet
Lê Dynasty|Dai Viet|Dai Viet
Trịnh lords|Trinh lords|Trinh-Fürsten
Nguyễn lords|Nguyen lords|Nguyen-Fürsten
Tây Sơn Dynasty|Tay Son|Tay Son
Mạc Dynasty|Mac|Mac
Nguyễn Dynasty|Vietnam|Vietnam
French Indochina|French Indochina|Französisch-Indochina
Srivijaya|Srivijaya|Srivijaya
Nanzhao|Nanzhao|Nanzhao
Kingdom of Dali|Dali|Dali
Eastern Wu|China (Wu)|China (Wu)
Shu Han|China (Shu)|China (Shu)
Tang Dynasty|China (Tang)|China (Tang)
Northern Song|China (Song)|China (Song)
Southern Song|China (Song)|China (Song)
Yuan Dynasty|China (Yuan)|China (Yuan)
Ming Dynasty|China (Ming)|China (Ming)
Qing Dynasty|China (Qing)|China (Qing)
Hanthawaddy Kingdom|Hanthawaddy|Hanthawaddy
Myinsaing Kingdom|Myinsaing|Myinsaing
Shan States|Shan states|Shan-Staaten
Ava Kingdom|Ava|Ava
Kingdom of Mrauk U|Mrauk U|Mrauk U
Toungoo Dynasty|Burma (Toungoo)|Birma (Taungu)
Konbaung Dynasty|Burma (Konbaung)|Birma (Konbaung)
Burma|Burma|Birma
British East India Company|British India|Britisch-Indien
British Raj|British India|Britisch-Indien
British Colonial Empire|British territory|Britisches Gebiet
Sultanate of Malacca|Malacca|Malakka
Sultanate of Johor|Johor|Johor
Sultanate of Aceh|Aceh|Aceh
Sultanate of Kedah|Kedah|Kedah
Sultanate of Perak|Perak|Perak
Sultanate of Terengganu|Terengganu|Terengganu
Kelantan|Kelantan|Kelantan
Patani Kingdom|Patani|Patani
Majapahit|Majapahit|Majapahit
Malaya|Malay states|Malaiische Staaten
Chandra Dynasty|Bengal|Bengalen'''.split('\n'):
    name, en, de, tint, at = (row + '||').split('|')[:5]
    names[name] = en, de, tint and int(tint), at and tuple(map(float, at.split(',')))
vassals = {1775: ['Nakhon Chiang Mai', 'Kingdom of Luang Phrabang', 'Kingdom of Vientiane', 'Kingdom of Champasak'],
    1800: ['Nakhon Chiang Mai', 'Kingdom of Luang Phrabang', 'Kingdom of Vientiane', 'Kingdom of Champasak', 'Cambodia', 'Sultanate of Kedah', 'Kedah-Perlis District', 'Kelantan', 'Sultanate of Terengganu', 'Patani Kingdom'],
    1850: ['Nakhon Chiang Mai', 'Kingdom of Luang Phrabang', 'Kingdom of Champasak', 'Cambodia', 'Sultanate of Kedah', 'Kedah-Perlis District', 'Kelantan', 'Sultanate of Terengganu'],
    1875: ['Nakhon Chiang Mai', 'Kingdom of Luang Phrabang', 'Kingdom of Champasak', 'Sultanate of Kedah', 'Kedah-Perlis District', 'Kelantan', 'Sultanate of Terengganu'],
    1895: ['Sultanate of Kedah', 'Kedah-Perlis District', 'Kelantan', 'Sultanate of Terengganu']}

# Regions with the first and last year in which their names are shown.
lands = [row.split('|') for row in '''50 549|Dvaravati|Dvaravati|100.2,14.6
802 1202|Tambralinga|Tambralinga|99.6,8.6
1001 1237|Lavo|Lavo|100.6,14.9
802 1350|Mun valley|Mun-Tal|103.3,15.2
1001 1470|Vijaya|Vijaya|108.7,14
802 1692|Panduranga|Panduranga|108.6,11.7
802 1000|Amaravati|Amaravati|107.9,15.6
1351 1767|Nakhon Si Thammarat|Nakhon Si Thammarat|99.6,8.7
1439 1767|Tenasserim|Tenasserim|98.9,12.3
1610 1782|Isan|Isan|103,15.6
1768 1908|Isan|Isan|103.6,16.2
1795 1908|Battambang and Siem Reap|Battambang und Siem Reap|103.3,13.3
1785 1908|Patani|Patani|101.4,6.5
1909 2026|Isan|Isan|103.2,16
1909 2026|Northern Thailand|Nordthailand|99.6,18.6
1909 1940|Cambodia|Kambodscha|104.9,12.6
1909 1940|Laos|Laos|102.6,19.6
1941 1946|Phra Tabong|Phra Tabong|102.9,13.3
1941 1946|Lan Chang|Lan Chang|101.4,18.9
1941 1946|Saharat Thai Doem|Saharat Thai Doem|100,21
1941 1946|Si Rat Malai|Si Rat Malai|102,5.4'''.split('\n')]

# Rank, position, English and German name, kind, first and last year on the map.
towns = [row.split('|') for row in (root / 'data/siam-towns.txt').read_text().split('\n') if row and row[0] != '#']

def parts(area, kind='Polygon'):
    return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == kind and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def features(name): return json.load(open(source / f'{name}.geojson'))['features']
def rings(area, unit, least):
    return [pack(r.coords, unit) for p in parts(area) if p.area >= least for r in (p.exterior, *p.interiors) if Polygon(r).area >= least]
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')

def cliopatria(year):
    def held(when): return {name: solid(shape(g)) & window for name, first, last, g in polities if first <= when <= last and g}
    states = held(year)
    if 1025 <= year < 1238 and 'Lavo Kingdom' in states:
        states['Khmer Empire'] = solid(states['Khmer Empire'] | states.pop('Lavo Kingdom').buffer(.05))
    if year == 1580:
        siam = solid(held(1560)['Ayutthaya Kingdom'] & states['Toungoo Dynasty'].buffer(.05) & box(97, 5, 106, 18.4))
        states['Siam'] = siam
        states['Toungoo Dynasty'] = solid(states['Toungoo Dynasty'] - siam)
    if year == 1895 and 'Rattanakosin Kingdom' not in states: raise SystemExit('Siam is missing')
    rows = {}
    for name, area in states.items():
        if name[0] == '(' or not area.intersects(core): continue
        en, de, tint, at = names.get(name, ('', '', '', ''))
        if name in vassals.get(year, []): tint = 4
        if name == 'Lavo Kingdom' and year > 1200: en = de = 'Lavo'
        if name == 'Khmer Empire' and year == 1400: at = ''
        rows[name] = area, en, de, at, tint
    return rows

def today(year):
    """Borders of today, in 1943 with the provinces that Thailand held."""
    rows = {}
    for f in features('ne_10m_admin_0_countries'):
        area = shapely.make_valid(shape(f['geometry'])) & window
        if area.intersects(core): rows[f['properties']['ADMIN']] = solid(area)
    if year == 1943:
        wanted = {'KHM': ('Battambang', 'Pailin', 'Bântéay Méan', 'Banteay Mean', 'Otdar', 'Siem'), 'LAO': ('Xaignabouri', 'Sayab'), 'MYS': ('Kedah', 'Perlis', 'Kelantan', 'Trengganu', 'Terengganu'), 'MMR': ('Shan',)}
        gained, seen = [], []
        for f in features('ne_10m_admin_1_states_provinces'):
            p = f['properties']
            if p['adm0_a3'] in wanted and any(w in (p['name'] or '') + '|' + (p['name_en'] or '') + '|' + (p['name_alt'] or '') for w in wanted[p['adm0_a3']]):
                area = shapely.make_valid(shape(f['geometry']))
                # Of the Shan states Thailand held those east of the Salween, Siem Reap town stayed French.
                if p['adm0_a3'] == 'MMR': area = area & Polygon([(98.75, 19.5), (98.85, 20.3), (98.75, 21), (98.9, 21.7), (98.9, 22.2), (101.5, 22.2), (101.5, 19.5)])
                if 'Siem' in p['name'] + str(p['name_en']): area = area - box(103.6, 12, 105, 13.62)
                gained.append(area); seen.append(p['name'])
        # The bank of the Mekong opposite Pakse.
        gained.append(rows['Laos'] & Polygon([(105.3, 14.2), (105.85, 14.2), (105.85, 14.75), (105.75, 15.12), (105.4, 15.4)]))
        print('  held in 1943:', ', '.join(seen))
        gain = solid(unary_union(gained)) - rows['Thailand']
        rows = {n: solid(a - gain) for n, a in rows.items()}
        rows['Gains'] = gain
    label = {'Thailand': ('Thailand' if year > 1940 else 'Siam', 'Thailand' if year > 1940 else 'Siam', (101.2, 15.4), 1), 'Gains': ('', '', '', 4)}
    if year < 1947:
        rows['India'] = solid(rows['India'] | rows.pop('Bangladesh'))
        rows['Malaysia'] = solid(rows['Malaysia'] | rows.pop('Singapore'))
        french = solid(unary_union([rows.pop(n) for n in ('Laos', 'Cambodia', 'Vietnam')]))
        rows['Indochina'] = french
        label.update(Indochina=('French Indochina', 'Französisch-Indochina', (106.2, 14.4), ''), Myanmar=('British Burma', 'Britisch-Birma', (95.9, 20.6), ''), Malaysia=('British Malaya', 'Britisch-Malaya', '', ''))
        if year == 1943: label.update(Myanmar=('Burma (occupied by Japan)', 'Birma (von Japan besetzt)', (95.9, 20.6), ''), Malaysia=('Malaya (occupied by Japan)', 'Malaya (von Japan besetzt)', '', ''))
    else:
        label.update(Cambodia=('Cambodia', 'Kambodscha', '', 0), Laos=('Laos', 'Laos', '', ''), Vietnam=('Vietnam', 'Vietnam', '', ''), Myanmar=('Myanmar', 'Myanmar', (95.9, 20.6), ''), Malaysia=('Malaysia', 'Malaysia', (102.2, 4.4), ''))
    label.update(China=('China', 'China', '', ''), India=('India', 'Indien', '', '') if year > 1946 else ('British India', 'Britisch-Indien', '', ''), Bangladesh=('Bangladesh', 'Bangladesch', '', ''), Indonesia=('Indonesia', 'Indonesien', '', '') if year > 1950 else ('Dutch East Indies', 'Niederländisch-Indien', '', ''))
    return {n: (a, *label.get(n, ('', '', '', ''))) for n, a in rows.items()}

def fitted(rows, coarse):
    """Areas carried to the finer coast, with rounded borders that neighbours share."""
    used, areas = Polygon(), []
    total = unary_union([r[0] for r in rows.values()])
    missing = (land & total.buffer(.28, quad_segs=2) & beach) - total if coarse else Polygon()
    for name, row in sorted(rows.items(), key=lambda r: r[1][0].area):
        area = solid(row[0] - used)
        used = solid(used | area)
        gap = missing & area.buffer(.28, quad_segs=2)
        missing = missing - gap
        areas.append([name, solid((area & land) | gap).buffer(.002, quad_segs=1).buffer(-.002, quad_segs=1)])
    if not coarse: return areas
    owners = [a for _, a in areas]
    shapely.prepare(owners)
    net = linemerge(unary_union([a.boundary for a in owners]))
    arcs = [l if shore.intersects(l) and shore.intersection(l).length > l.length * .5 else smooth(l) for l in parts(net, 'LineString')]
    cells = [[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        if cell.area < .0004: continue
        inside = cell.representative_point()
        owner = next((n for n, a in enumerate(owners) if a.contains(inside)), None)
        if owner is not None: cells[owner].append(cell)
    return [[name, unary_union(c)] for (name, _), c in zip(areas, cells) if c]

def middle(area):
    line = shapely.maximum_inscribed_circle(max(parts(area & box(90, -1, 111, 25.5)), key=lambda p: p.area).simplify(.05), tolerance=.05)
    return [round(v, 2) for v in line.coords[0]]

lakes = unary_union([shape(f['geometry']).buffer(0) for f in features('ne_10m_lakes') if f['properties']['scalerank'] <= 3 and shape(f['geometry']).intersects(window)])
land = unary_union([shape(f['geometry']).buffer(0) & window for f in features('ne_10m_land')])
land = unary_union([p for p in parts(land) if p.area > 4e-4]) - lakes
beach = land.boundary.simplify(.03).buffer(.3, quad_segs=1)
shore = land.boundary.simplify(.01).buffer(.03, quad_segs=1)
shapely.prepare(shore)
polities = [(p['Name'], p['FromYear'], p['ToYear'], f['geometry']) for f in features('cliopatria') if (p := f['properties'])['Type'] == 'POLITY']

for year, first, last, *_ in stages:
    rows = today(year) if year > 1900 else cliopatria(year)
    areas = [[n, a] for n, a in fitted(rows, year < 1900) if not a.is_empty and a.intersects(core)]
    # Neighbours never share a colour.
    tint = {n: rows[n][4] for n, _ in areas if rows[n][4] != ''}
    for n, a in sorted(areas, key=lambda r: -r[1].area):
        if n in tint: continue
        near = a.buffer(.1, quad_segs=1)
        taken = collections.Counter(tint[m] for m, b in areas if m in tint and near.intersects(b))
        tint[n] = min(range(5, 11), key=lambda c: (taken[c], (c + sum(map(ord, n))) % 6))
    heads = [[rows[n][1], rows[n][2], *(rows[n][3] or middle(a)), tint[n]] for n, a in areas]
    for suffix, unit, tolerance, least in (('', 1000, .012, 3e-3), ('-detail', 10000, .003, 3e-4)):
        simple = shapely.coverage_simplify([solid(a) for _, a in areas], tolerance)
        if suffix:
            # Close up the areas reach out to sea, where the fine coast of src/shore.js cuts them.
            others = land - unary_union([a.buffer(1e-4) for a in simple])
            simple = shapely.coverage_simplify([solid(a & window) for a in offshore(list(simple), parts(others))], .003 if year > 1900 else .006)
        data = dict(shapes=[[i, 0, rings(a, unit, least)] for i, a in enumerate(simple)])
        if not suffix:
            data.update(states=heads, lands=[[en, de, *map(float, at.split(','))] for span, en, de, at in lands if int(span.split()[0]) <= year <= int(span.split()[1])])
        write(f'{year}{suffix}', data)
    print(year, ', '.join(f'{rows[n][1] or n} {a.area:.0f}' for n, a in areas))
write('map', dict(shore=1, tints=tints, key=key, usual=1210, own=5, stages=[list(s) for s in stages],
    places=[[int(rank), *map(float, at.split(',')), en, de, kind, int(since or -5000), *([int(until)] if until else [])] for rank, at, en, de, kind, since, until in towns]))
print(sum(f.stat().st_size for f in out.glob('*.json')) // 1024, 'KB')
