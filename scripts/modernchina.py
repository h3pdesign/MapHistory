"""Build the borders of China in twenty-three stages from the Opium War to today, and the towns of their map.

Usage: python3 scripts/modernchina.py SOURCES   (needs NumPy and Shapely 2.1, takes about a minute on four cores)

SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0), the stages before 1951
  ne_10m_land.geojson, ne_10m_lakes.geojson, ne_10m_admin_0_countries.geojson, ne_10m_admin_1_states_provinces.geojson
                       https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain), the stages from 1951
                       and the lands of the warlords, put together from today's provinces

Changes to Cliopatria: the parts of China that it leaves empty go to the revolts of their time. Xinjiang stays with the
Republic in 1938 and 1940, and northern Manchuria is with the Communists in 1947, after the Soviet army had left.
Manchukuo stands apart from Japan. The land around Aksai Chin that China and India both claim has a colour of its own.
Writes public/modernchina, described in src/realmsMap.js.
"""
import collections, json, sys
from multiprocessing import get_context
from pathlib import Path
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union
from realms import pack, smooth
from shore import offshore

source, root = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
out = root / 'public/modernchina'
window, core = box(66, 11, 147, 58.5), box(72, 17, 137, 55)

# 0 Qing, 1 Republic, 2 Communists, 3 rebels and lands with a government of their own, 4 warlords, 5 Japan, 6 disputed land, 7 to 12 neighbours.
QING, REPUBLIC, RED, APART, LORDS, JAPAN, DISPUTED, OTHER = range(8)
tints = ['#d9a93f', '#5b86a8', '#c4574a', '#8d7fa8', '#8fa06a', '#b98f7a', '#d8d2c2', '#d9cfa4', '#c7c795', '#cdbf9f', '#d8c0a0', '#c4b8a8', '#bcc4a6']
key = [[QING, 'Qing Empire', 'Reich der Qing'], [REPUBLIC, 'Republic of China', 'Republik China'], [RED, 'Communists, People’s Republic from 1949', 'Kommunisten, ab 1949 Volksrepublik'],
    [APART, 'Revolts and lands with a government of their own', 'Aufstände und Gebiete mit eigener Regierung'], [LORDS, 'Warlords', 'Kriegsherren'], [JAPAN, 'Japan and land under its rule', 'Japan und Land unter seiner Herrschaft'],
    [DISPUTED, 'Claimed by China and India', 'Von China und Indien beansprucht']]

# Year of the borders, first and last year of the stage and its name.
stages = [
    (1840, 1839, 1852, 'Qing Empire of the Opium War', 'Qing-Reich im Opiumkrieg'),
    (1856, 1853, 1859, 'Taiping, Nian and Panthay', 'Taiping, Nian und Panthay'),
    (1861, 1860, 1863, 'Outer Manchuria lost, Taiping on the coast', 'Äußere Mandschurei verloren, Taiping an der Küste'),
    (1870, 1864, 1872, 'Muslim revolts', 'Aufstände der Muslime'),
    (1875, 1873, 1876, 'Yakub Beg in Kashgar', 'Jakub Beg in Kaschgar'),
    (1880, 1877, 1894, 'Xinjiang reconquered', 'Xinjiang zurückerobert'),
    (1896, 1895, 1899, 'Taiwan lost to Japan', 'Taiwan an Japan verloren'),
    (1902, 1900, 1904, 'Russian army in Manchuria', 'Russisches Heer in der Mandschurei'),
    (1908, 1905, 1911, 'Last years of the Qing', 'Letzte Jahre der Qing'),
    (1913, 1912, 1915, 'Republic, Mongolia and Tibet apart', 'Republik, Mongolei und Tibet getrennt'),
    (1926, 1916, 1926, 'Warlords, summer of 1926', 'Kriegsherren, Sommer 1926'),
    (1929, 1927, 1931, 'Nationalist China', 'Nationalistisches China'),
    (1932, 1932, 1936, 'Manchukuo and the soviets', 'Mandschukuo und die Sowjetgebiete'),
    (1938, 1937, 1938, 'Japan invades', 'Japan greift an'),
    (1940, 1939, 1943, 'Occupied China', 'Besetztes China'),
    (1945, 1944, 1945, 'After Japan’s last offensive', 'Nach Japans letzter Offensive'),
    (1947, 1946, 1947, 'Civil war', 'Bürgerkrieg'),
    (1948, 1948, 1948, 'Civil war, end of 1948', 'Bürgerkrieg, Ende 1948'),
    (1949, 1949, 1949, 'Civil war, spring of 1949', 'Bürgerkrieg, Frühjahr 1949'),
    (1950, 1950, 1950, 'People’s Republic', 'Volksrepublik'),
    (1980, 1951, 1991, 'China beside the Soviet Union', 'China neben der Sowjetunion'),
    (1995, 1992, 1998, 'After the Soviet Union', 'Nach der Sowjetunion'),
    (2020, 1999, 2026, 'Today’s borders', 'Heutige Grenzen')]

# Name in Cliopatria or Natural Earth | English and German label | tint, if fixed | place of the name if set by hand. Others stay without a name.
names = {}
for row in '''Qing Dynasty|Qing Empire|Reich der Qing|0|104.5,34.5
Taiping Heavenly Kingdom|Taiping|Taiping|3
Nian|Nian|Nian|3
Panthay Rebellion|Dali sultanate (Panthay)|Sultanat von Dali (Panthay)|3
Muslim revolts|Muslim revolts|Aufstände der Muslime|3
Kashgaria|Kashgar (Yakub Beg)|Kaschgar (Jakub Beg)|3
Republic of China|Republic of China|Republik China|1
Kuomintang|Republic of China|Republik China|1|109,31.5
Great Mongol State|Mongolia|Mongolei|3
Mongolian People's Republic|Mongolian People’s Republic|Mongolische Volksrepublik|3
Republic of Uryankhay|Uryankhay|Urjanchai|
Tibet|Tibet|Tibet|3
East Turkestan Republic|East Turkestan Republic|Republik Ostturkestan|3
Communist Party of China|Communists|Kommunisten|2
Chinese Communists|||2
People's Republic of China|People’s Republic of China|Volksrepublik China|2
Empire of Japan|Japan|Japan|5|138.3,36.3
Occupied|Japanese occupation|Japanische Besetzung|5|115.6,37.6
Manchukuo|Manchukuo|Mandschukuo|5|125.5,46
Tokugawa Shogunate|Japan (shogunate)|Japan (Shogunat)||138.3,36.3
Japan|Japan|Japan||138.3,36.3
Joseon|Korea (Joseon)|Korea (Joseon)
Korean Empire|Korean Empire|Kaiserreich Korea
Democratic People's Republic of Korea|North Korea|Nordkorea
Republic of Korea|South Korea|Südkorea
Russian Empire|Russian Empire|Russisches Reich||101,55.3
Russian army|Russian occupation|Russische Besatzung||125.5,46.8
Union of Soviet Socialist Republics|Soviet Union|Sowjetunion||101,55.3
United States of America|||
Fengtien|Zhang Zuolin|Zhang Zuolin|4|125,46
Shandong|Zhang Zongchang|Zhang Zongchang|4
Guominjun|Feng Yuxiang|Feng Yuxiang|4|106,38.6
Shanxi|Yan Xishan|Yan Xishan|4
Zhili|Wu Peifu|Wu Peifu|4|112.6,31.3
Lower Yangtze|Sun Chuanfang|Sun Chuanfang|4|117.3,28.8
Guangzhou|Nationalists in Guangzhou|Nationalisten in Kanton|1|110.6,23.4
Sichuan|Generals of Sichuan|Generäle von Sichuan|4
South-west|Tang Jiyao and others|Tang Jiyao und andere|4|103.6,25.6
Xinjiang|Yang Zengxin|Yang Zengxin|4|84.5,41.5
Khanate of Kokand|Kokand|Kokand
Emirate of Bukhara|Bukhara|Buchara
British East India Company|British India|Britisch-Indien||79,24.5
British Raj|British India|Britisch-Indien||79,24.5
Sikh Empire|Sikh Empire|Sikh-Reich
Kashmir and Jammu|Kashmir|Kaschmir
Kingdom of Nepal|Nepal|Nepal
Kingdom of Bhutan|Bhutan|Bhutan
Burma|Burma|Birma||95.8,21.5
Nguyễn Dynasty|Vietnam|Vietnam
Rattanakosin Kingdom|Siam|Siam
Kingdom of Thailand|Thailand|Thailand
French Indochina|French Indochina|Französisch-Indochina
Spanish Empire|Philippines (Spain)|Philippinen (Spanien)
Republic of India|India|Indien||79,24.5
Islamic Republic of Pakistan|Pakistan|Pakistan
Disputed|||6
China|People’s Republic of China|Volksrepublik China|2|104.5,34.5
Taiwan|Taiwan (Republic of China)|Taiwan (Republik China)|1
Mongolia|Mongolia|Mongolei
Soviet Union|Soviet Union|Sowjetunion||101,55.3
Russia|Russia|Russland||101,55.3
Kazakhstan|Kazakhstan|Kasachstan
Kyrgyzstan|Kyrgyzstan|Kirgisistan
Tajikistan|Tajikistan|Tadschikistan
Uzbekistan|Uzbekistan|Usbekistan
Afghanistan|Afghanistan|Afghanistan
Pakistan|Pakistan|Pakistan
India|India|Indien||79,24.5
Nepal|Nepal|Nepal
Bhutan|Bhutan|Bhutan
Bangladesh|Bangladesh|Bangladesch
Myanmar|Myanmar|Myanmar||95.8,21.5
Laos|Laos|Laos
Vietnam|Vietnam|Vietnam
Thailand|Thailand|Thailand
North Korea|North Korea|Nordkorea
South Korea|South Korea|Südkorea
Philippines|Philippines|Philippinen'''.split('\n'):
    name, en, de, tint, at = (row + '||||').split('|')[:5]
    names[name] = en, de, tint and int(tint), at and tuple(map(float, at.split(',')))

# Who ruled the provinces in the summer of 1926, before the Northern Expedition. The east of Inner Mongolia, then Jehol, went with Manchuria.
jehol = Polygon([(115.6, 47.9), (115.7, 45.6), (116.6, 44.8), (117.3, 43.9), (116.8, 43.2), (117.5, 42.6), (116.8, 42), (116.5, 41.4), (116.6, 39), (140, 39), (140, 60), (115.6, 60)])
warlords = {
    'Fengtien': 'Heilongjiang Jilin Liaoning Hebei Beijing Tianjin', 'Shandong': 'Shandong', 'Guominjun': 'Shaanxi Gansu Ningxia Qinghai', 'Shanxi': 'Shanxi',
    'Zhili': 'Henan Hubei Hunan', 'Lower Yangtze': 'Jiangsu Shanghai Zhejiang Anhui Jiangxi Fujian', 'Guangzhou': 'Guangdong Guangxi Hainan',
    'Sichuan': 'Sichuan Chongqing', 'South-west': 'Yunnan Guizhou', 'Xinjiang': 'Xinjiang'}

# Regions with the first and last year in which their names are shown.
lands = [row.split('|') for row in '''1839 1931|Manchuria|Mandschurei|126,45.2
1839 1859|Outer Manchuria|Äußere Mandschurei|135.5,48.6
1839 1911|Outer Mongolia|Äußere Mongolei|103,46.8
1839 2026|Inner Mongolia|Innere Mongolei|112.6,42.4
1839 1863|Xinjiang|Xinjiang|84.5,41.3
1877 1915|Xinjiang|Xinjiang|84.5,41.3
1927 2026|Xinjiang|Xinjiang|84.5,41.3
1839 1911|Tibet|Tibet|87.5,31.6
1951 2026|Tibet|Tibet|87.5,31.6
1839 2026|Qinghai|Qinghai|96,35.4
1839 1928|Zhili|Zhili|115.4,38.2
1929 2026|Hebei|Hebei|115.4,38.2
1839 2026|Shandong|Shandong|118.2,36.3
1839 2026|Shanxi|Shanxi|112.3,37
1839 2026|Shaanxi|Shaanxi|109,35.3
1839 2026|Gansu|Gansu|103.8,36.2
1839 2026|Henan|Henan|113.6,33.9
1839 2026|Hubei|Hubei|112.3,30.9
1839 2026|Hunan|Hunan|111.6,27.6
1839 2026|Jiangxi|Jiangxi|115.6,27.4
1839 2026|Anhui|Anhui|117,31.9
1839 2026|Jiangsu|Jiangsu|119.8,33.1
1839 2026|Zhejiang|Zhejiang|120.2,29.1
1839 2026|Fujian|Fujian|117.9,26
1839 2026|Guangdong|Guangdong|114.4,23.8
1839 2026|Guangxi|Guangxi|108.7,23.9
1839 2026|Guizhou|Guizhou|106.7,26.9
1839 2026|Yunnan|Yunnan|101.7,24.6
1839 2026|Sichuan|Sichuan|102.9,30.9
1839 2026|Hainan|Hainan|109.7,19.2
1839 1894|Taiwan|Taiwan|120.95,23.8
1895 1945|Taiwan (Japan)|Taiwan (Japan)|120.95,23.8
1946 1950|Taiwan|Taiwan|120.95,23.8
1911 1945|Korea (Japan)|Korea (Japan)|127.4,37.7
1951 2026|Aksai Chin|Aksai Chin|79.4,35.2'''.split('\n')]

# Rank, position, English and German name, kind, first and last year on the map.
towns = [row.split('|') for row in (root / 'data/modernchina-towns.txt').read_text().split('\n') if row and row[0] != '#']

def parts(area, kind='Polygon'):
    return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == kind and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def features(name): return json.load(open(source / f'{name}.geojson'))['features']
def rings(area, unit, least):
    return [pack(r.coords, unit) for p in parts(area) if p.area >= least for r in (p.exterior, *p.interiors) if Polygon(r).area >= least]
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')

def held(when): return {name: solid(shape(g)) & window for name, first, last, g in polities if first <= when <= last and shape(g).intersects(window)}
def largest(area): return max(parts(area), key=lambda p: p.area)

def cliopatria(year):
    states = held(1925 if year == 1926 else year)
    china = held(1908)['Qing Dynasty']
    inland = china.buffer(.15) - held(1894)['Joseon']
    if year >= 1912: china = china - held(1929)['Mongolian People\'s Republic']
    # Leased harbours and concessions of the powers are too small for this map.
    home = 'Qing Dynasty' if year < 1912 else 'Republic of China' if 'Republic of China' in states else 'Kuomintang'
    if year < 1950:
        for n in list(states):
            if n in ('Taiping Heavenly Kingdom', 'Panthay Rebellion', 'Tibet', 'Communist Party of China', 'Chinese Communists', home) or n.startswith('East T'): continue
            specks = [p for p in parts(states[n]) if p.area < 3 and p.buffer(-.02).intersects(inland) and p.intersection(inland).area > p.area * .5]
            if not specks: continue
            states[home] = solid(unary_union([states[home], *(p.buffer(1e-4) for p in specks)]))
            states[n] = solid(states[n] - unary_union(specks))
            if states[n].is_empty: del states[n]
    if year == 1902:
        states['Russian army'] = solid(states['Russian Empire'] & china.buffer(-.02))
        states['Russian Empire'] = solid(states['Russian Empire'] - states['Russian army'])
    if year in (1938, 1940):
        for n in 'Communist Party of China', 'Union of Soviet Socialist Republics':
            west = solid(states[n] & china & box(70, 30, 97, 50))
            states[n] = solid(states[n] - west)
            states['Republic of China'] = solid(states['Republic of China'] | west.buffer(1e-4))
    if year == 1947:
        north = solid(states['Union of Soviet Socialist Republics'] & china & box(112, 38, 136, 54))
        states['Union of Soviet Socialist Republics'] = solid(states['Union of Soviet Socialist Republics'] - north)
        states['Communist Party of China'] = solid(states['Communist Party of China'] | north.buffer(1e-4))
    if 1932 <= year <= 1945:
        colonies = held(1929)['Empire of Japan']
        taken = solid(states['Empire of Japan'] - colonies.buffer(.02))
        manchu = solid(held(1932)['Empire of Japan'] - colonies.buffer(.02)) & box(112, 38.6, 136, 54)
        states['Empire of Japan'] = solid(states['Empire of Japan'] & colonies.buffer(.02))
        states['Manchukuo'] = solid(taken & manchu)
        rest = solid(taken - manchu)
        if rest.area > 1: states['Occupied'] = rest
    if year == 1926:
        del states[home]
        free = solid(china - unary_union(list(states.values())))
        groups = collections.defaultdict(list)
        for f in features('ne_10m_admin_1_states_provinces'):
            p = f['properties']
            if p['adm0_a3'] != 'CHN': continue
            area = shapely.make_valid(shape(f['geometry']))
            if 'Mongol' in (p['name_en'] or p['name']):
                groups['Fengtien'].append(area & jehol)
                groups['Guominjun'].append(area - jehol)
                continue
            owner = [n for n, wanted in warlords.items() if any(w in wanted.split() for w in (p['name_en'] or '', p['name'] or '', (p['name_en'] or '').split(' ')[0]))]
            if not owner: print('  left to Tibet or without an owner:', p['name'])
            else: groups[owner[0]].append(area)
        used = unary_union(list(states.values()))
        own = {n: solid(unary_union(a) & free) for n, a in groups.items()}
        # Slivers along the coast and the borders go to the nearest neighbour.
        for piece in parts(free - unary_union(list(own.values()))):
            near = min(own, key=lambda n: own[n].distance(piece.representative_point()))
            own[near] = own[near] | piece.buffer(1e-4)
        states |= {n: solid(a) for n, a in own.items()}
    hole = solid(china - unary_union(list(states.values())) - disputed)
    name = {1856: 'Nian', 1861: 'Nian', 1870: 'Muslim revolts', 1875: 'Kashgaria'}.get(year, 'Republic of China' if 1912 < year < 1950 and year != 1926 else 'Kuomintang' if year == 1929 else '')
    left = [p for p in parts(hole) if p.area > .3]
    if left: print(' ', year, 'empty', [(round(p.area, 1), *(round(v) for v in p.representative_point().coords[0])) for p in left], 'to', name)
    if left and name: states[name] = solid(unary_union([states.get(name, Polygon()), *(p.buffer(1e-4) for p in left)]))
    # Hills and steppes that the source gives to nobody stay without a name.
    empty = [p for p in parts((land & core) - unary_union(list(states.values())) - disputed) if p.area > .3]
    if empty: states['Nobody'] = solid(unary_union(empty))
    states['Disputed'] = disputed
    states = {n: a if n == 'Disputed' else solid(a - disputed) for n, a in states.items()}
    rows = {n: [a, *names.get(n, ('', '', '', ''))] for n, a in states.items() if a.intersects(core)}
    if 'French Indochina' in rows and year < 1885: rows['French Indochina'][1:3] = '', ''
    if year == 1947: rows['British Raj'][1:] = 'Burma (Britain)', 'Birma (Großbritannien)', '', (95.8, 21.5)
    if year > 1945: rows["Mongolian People's Republic"][3] = ''
    return rows

def today(year):
    rows = {}
    for f in features('ne_10m_admin_0_countries'):
        area = shapely.make_valid(shape(f['geometry'])) & window
        if area.intersects(core): rows[f['properties']['ADMIN']] = solid(area)
    def join(name, *others):
        rows[name] = solid(unary_union([rows[n].buffer(1e-5) for n in (name, *others) if n in rows]))
        for n in others: rows.pop(n, None)
    if year < 1992:
        join('Russia', 'Kazakhstan', 'Kyrgyzstan', 'Tajikistan', 'Uzbekistan', 'Turkmenistan')
        rows['Soviet Union'] = rows.pop('Russia')
        names['Bangladesh'] = 'Bangladesh (East Pakistan until 1971)', 'Bangladesch (bis 1971 Ostpakistan)', '', ''
    if year > 1998: join('China', 'Hong Kong S.A.R.', 'Macao S.A.R')
    rows['Disputed'] = solid(disputed & rows['China'])
    rows['China'] = solid(rows['China'] - disputed)
    return {n: (a, *names.get(n, ('', '', '', ''))) for n, a in rows.items()}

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
    line = shapely.maximum_inscribed_circle(largest(area & box(69, 14, 144, 56)).simplify(.05), tolerance=.05)
    return [round(v, 2) for v in line.coords[0]]

def build(stage):
    year = stage[0]
    rows = today(year) if year > 1950 else cliopatria(year)
    areas = [[n, a] for n, a in fitted(rows, year < 1951) if not a.is_empty and a.intersects(core)]
    # Neighbours never share a colour.
    tint = {n: rows[n][3] for n, _ in areas if rows[n][3] != ''}
    for n, a in sorted(areas, key=lambda r: -r[1].area):
        if n in tint: continue
        near = a.buffer(.1, quad_segs=1)
        taken = collections.Counter(tint[m] for m, b in areas if m in tint and near.intersects(b))
        tint[n] = min(range(OTHER, len(tints)), key=lambda c: (taken[c], (c + sum(map(ord, n))) % 6))
    small = {n for n, a in areas if a.area < .5}
    heads = [[*(('', '') if n in small else rows[n][1:3]), *(rows[n][4] or middle(a)), tint[n]] for n, a in areas]
    for suffix, unit, tolerance, least in (('', 1000, .03, 1e-2), ('-detail', 10000, .006, 2e-3)):
        simple = shapely.coverage_simplify([solid(a) for _, a in areas], tolerance)
        if suffix:
            # Close up the areas reach out to sea, where the fine coast of src/shore.js cuts them.
            others = land - unary_union([a.buffer(1e-4) for a in simple])
            simple = shapely.coverage_simplify([solid(a & window) for a in offshore(list(simple), parts(others))], .006)
        # Points along the straight edges of the window, so that these follow their parallel on the globe and fade evenly.
        simple = shapely.segmentize(simple, 1.5)
        data = dict(shapes=[[i, 0, rings(a, unit, least)] for i, a in enumerate(simple)])
        if not suffix:
            data.update(states=heads, lands=[[en, de, *map(float, at.split(','))] for span, en, de, at in lands if int(span.split()[0]) <= stage[2] and stage[1] <= int(span.split()[1])])
        write(f'{year}{suffix}', data)
    return year, ', '.join(f'{rows[n][1] or n} {a.area:.0f}' for n, a in areas)

lakes = unary_union([shape(f['geometry']).buffer(0) for f in features('ne_10m_lakes') if f['properties']['scalerank'] <= 2 and shape(f['geometry']).intersects(window)])
land = unary_union([shape(f['geometry']).buffer(0) & window for f in features('ne_10m_land')])
land = unary_union([p for p in parts(land) if p.area > 1e-3]) - lakes
beach = land.boundary.simplify(.03).buffer(.3, quad_segs=1)
shore = land.boundary.simplify(.01).buffer(.03, quad_segs=1)
shapely.prepare(shore)
polities = [(p['Name'], p['FromYear'], p['ToYear'], f['geometry']) for f in features('cliopatria') if (p := f['properties'])['Type'] == 'POLITY' and p['ToYear'] >= 1839 and p['Name'][0] != '(' and f['geometry']]
disputed = largest(box(77.3, 32.4, 80.9, 36.8) - unary_union(list(held(1958).values())))

if __name__ == '__main__':
    out.mkdir(exist_ok=True)
    chosen = [s for s in stages if len(sys.argv) < 3 or str(s[0]) in sys.argv[2:]]
    with get_context('fork').Pool(4) as pool:
        for year, note in pool.imap(build, chosen): print(year, note, flush=True)
    write('map', dict(shore=1, tints=tints, key=key, usual=1932, own=5, stages=[list(s) for s in stages],
        places=[[int(rank), *map(float, at.split(',')), en, de, kind, int(since or -5000), *([int(until)] if until else [])] for rank, at, en, de, kind, since, until in towns]))
    print(sum(f.stat().st_size for f in out.glob('*.json')) // 1024, 'KB')
