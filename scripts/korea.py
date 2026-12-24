"""Build the map of Korean history: python3 scripts/korea.py FOLDER

FOLDER holds these files, all open data:
  div.parquet      division_area of Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL): regions and counties in KR, KP, CN and RU, 118 to 136° E, 32 to 49° N
  water.parquet    rivers and lakes of the same release, 123.5 to 132° E, 32.8 to 43.3° N
  heritage.json    fortresses, temples and other heritage of Korea from Wikidata (CC0): i, t, at, en for each
Needs shapely 2.1 and pyarrow.

The states are put together from the counties of today, whose borders mostly follow old ridges and rivers.
North Korea has no county borders in the source, so lines drawn by hand through named places cut its
provinces. No source gives exact borders before the 15th century. STATES says who held what and when.
Writes map.json, detail.json and monuments.json to public/korea, which src/kingdomMap.js draws.
"""
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from random import Random

import pyarrow.parquet as pq
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
from realms import pack, parts

source = Path(sys.argv[1])
out = root / 'public/korea'
out.mkdir(exist_ok=True)

# Lines from west to east that divide the north, each through the places named.
LINES = dict(
    # Mouth of the Taedong, its course above Pyongyang, Wonsan
    taedong=[(124, 38.62), (125.1, 38.68), (125.5, 38.75), (125.68, 38.95), (125.95, 39.1), (126.35, 39.0), (126.9, 39.12), (127.35, 39.2), (129, 39.5)],
    # Mouth of the Chongchon, Anju, Huichon, south to the coast above Wonsan
    chongchon=[(124, 39.45), (125.3, 39.55), (125.6, 39.65), (125.85, 39.75), (126.25, 39.75), (126.7, 39.45), (127.15, 39.35), (127.45, 39.3), (129, 39.5)],
    # The long wall of 1033 to 1044, from the mouth of the Yalu by Unsan and Yongwon to the coast near Chongpyong
    wall=[(124, 40.0), (124.4, 40.17), (124.75, 40.22), (125.4, 40.2), (125.9, 40.15), (126.3, 40.05), (126.55, 39.85), (127.0, 39.75), (127.35, 39.72), (127.6, 39.7), (129, 39.6)],
    # The north regained from 1356 on: the Yalu to Kanggye, then to the coast north of Kilju
    regained=[(124, 41.0), (125.9, 40.95), (126.6, 41.15), (127.3, 40.95), (128.1, 41.1), (128.9, 41.1), (129.4, 41.05), (130.5, 41.0)],
    # Chabi Pass, border of the Mongol prefecture in Pyongyang
    chabi=[(124, 38.45), (125.3, 38.5), (125.9, 38.55), (126.3, 38.62), (126.75, 38.8), (127, 39.0), (127.3, 39.4), (129, 39.6)],
    imjin=[(124, 37.72), (126.2, 37.75), (126.68, 37.78), (126.8, 37.95), (126.95, 38.02), (127.1, 38.2), (127.4, 38.4), (128.2, 38.55), (129, 38.7)],
    yesong=[(124, 37.6), (126.1, 37.72), (126.4, 37.9), (126.45, 38.1), (126.6, 38.35), (127.0, 38.45), (127.4, 38.4), (128.2, 38.55), (129, 38.7)],
    parallel=[(123, 38), (132, 38)],
)
def bend(a, b, depth=6):
    """Points of a line that winds a little like a ridge or a river. The same two ends always give the same line."""
    if not depth: return [a]
    swing = Random(f'{a}{b}').uniform(-.13, .13)
    middle = ((a[0] + b[0]) / 2 - swing * (b[1] - a[1]), (a[1] + b[1]) / 2 + swing * (b[0] - a[0]))
    return bend(a, middle, depth - 1) + bend(middle, b, depth - 1)
def north(name):
    line = LINES[name]
    if name != 'parallel': line = [q for a, b in zip(line, line[1:]) for q in bend(a, b)] + [line[-1]]
    return Polygon([(110, line[0][1]), *line, (140, line[-1][1]), (140, 50), (110, 50)])

# Names of the provinces of today in the source, by the names used here.
REGIONS = {'Jeju': 'Jeju', 'Jeolla': 'Jeonnam|Jeonbuk', 'Gyeongsang': 'Busan|South Gyeongsang|Ulsan|North Gyeongsang|Daegu', 'Chungnam': 'Sejong|Daejeon|South Chungcheong',
           'Chungbuk': 'North Chungcheong', 'Gyeonggi': 'Incheon|Gyeonggi|Seoul', 'Gangwon': 'Gangwon'}
NORTHERN = {'Pyongan': "P'yŏngyang|North Pyongan|South Pyongan|Nampo", 'Chagang': 'Chagang', 'Hwanghae': 'Hwanghae|Kaesong', 'Kangwon': 'Kangwon', 'Hamgyong': 'Hamgyong|Ryanggang|Rason'}
LIAODONG = 'Dalian|Shenyang|Liaoyang|Anshan|Yingkou|Dandong|Benxi|Fushun'
SONGHUA = 'Jilin City|Changchun|Siping|Liaoyuan'
COAST = 'Khasansky|Vladivostok|Фокино|Находкинский|Надеждинский|Уссурийский|Artyom|Большой Камень|Mikhaylovsky|Shkotovsky|Partizansk|Oktyabrsky'
GAYA = 'Gimhae|Haman|Changwon|Goseong|Sacheon|Jinju|Hapcheon|Goryeong|Sancheong|Hamyang|Uiryeong|Geochang|Hadong|Tongyeong|Geoje|Namhae|Seongju|Changnyeong'
NAJU = 'Naju|Muan|Mokpo|Sinan|Jindo|Yeongam'

table = pq.read_table(source / 'div.parquet')
rows = [(dict(n['common'] or []).get('en', n['primary']), n['primary'], s, c, shapely.make_valid(shapely.from_wkb(g)))
        for n, s, k, c, g in zip(*(table.column(x).to_pylist() for x in ('names', 'subtype', 'class', 'country', 'geometry'))) if k == 'land']
solid = lambda g: unary_union(parts(g, 'Polygon') + parts(g, 'MultiPolygon'))
def district(country, level, names): return [g for en, own, s, c, g in rows if c == country and s == level and re.search(names, en + '|' + own)]
def area(shapes): return solid(shapely.set_precision(unary_union(shapes), 1e-5))
base = {k: area(district('KR', 'region', v)) for k, v in REGIONS.items()}
base |= {k: area(district('KP', 'region', v)) for k, v in NORTHERN.items()}
base |= dict(Liaodong=area(district('CN', 'county', LIAODONG)), Dandong=area(district('CN', 'county', 'Dandong')), Tonghua=area(district('CN', 'county', 'Tonghua|Baishan')), Yanbian=area(district('CN', 'county', 'Yanbian')),
             Tieling=area(district('CN', 'county', 'Tieling')), Songhua=area(district('CN', 'county', SONGHUA)), Mudan=area(district('CN', 'county', 'Mudanjiang')), Coast=area([g for g in district('RU', 'county', COAST) if g.centroid.x < 134 and g.centroid.y < 44.5]))
# Counties reach out into bays, regions end at the shore.
shore = area([base[k] for k in REGIONS])
counties = [(en, solid(g & shore)) for en, _, s, c, g in rows if c == 'KR' and s == 'county']
def some(names, within=None):
    found = [g for en, g in counties if re.match(f'(?:{names})(?:-|$)', en) and (not within or base[within].contains(g.representative_point()))]
    return area(found)
# Counties of the south whose middle lies in a polygon.
def those(*points): return area([g for _, g in counties if Polygon(points).contains(g.centroid)])
southern = [k for k in REGIONS if k != 'Jeju']
def of(*names): return area([base[n] for n in names])
KP, KR = of(*NORTHERN), of(*southern)
gaya = some(GAYA, 'Gyeongsang')
east = those((127.95, 38.7), (127.95, 37.95), (128.35, 37.3), (128.7, 36.98), (129.8, 36.95), (129.8, 38.7))
hanbasin = area([base['Gyeonggi'], base['Gangwon'], some('Chungju|Jecheon|Danyang|Eumseong|Jincheon|Goesan|Jeungpyeong')])
manchu = of('Liaodong', 'Tieling', 'Tonghua', 'Yanbian')
hanseong = area([base['Gyeonggi']]) - north('imjin')
young = some('Gyeongju|Ulju|Pohang|Yeongcheon|Gyeongsan|Cheongdo', 'Gyeongsang') | area([g for en, g in counties if en in ('Nam-gu', 'Dong-gu', 'Buk-gu', 'Jung-gu') and 129.2 < g.centroid.x and 35.45 < g.centroid.y < 35.7])
later_baekje = base['Jeolla'] - some(NAJU, 'Jeolla') | some('Nonsan|Buyeo|Seocheon|Geumsan|Gongju|Gyeryong|Boryeong|Cheongyang', 'Chungnam') | area(district('KR', 'region', 'Daejeon'))

# From, to, status, area, name in English and German, place of the name.
STATES = [
    # Buyeo, Okjeo, Ye and the three Han of the south
    (-300, -109, 'o', of('Pyongan', 'Hwanghae', 'Chagang', 'Dandong'), 'Old Joseon', 'Alt-Joseon', 126.0, 39.4),
    (-300, -101, 'o', KR - base['Gangwon'], 'Jin', 'Jin', 127.7, 36.2),
    (-200, 493, 'o', of('Songhua'), 'Buyeo', 'Buyeo', 125.9, 43.9),
    (-108, 312, 'c', of('Pyongan', 'Hwanghae'), 'Lelang', 'Lelang', 125.9, 39.2),
    (-100, 55, 'o', of('Hamgyong'), 'Okjeo', 'Okjeo', 128.4, 40.9),
    (-100, 312, 'o', of('Gangwon', 'Kangwon'), 'Ye', 'Ye', 128.2, 38.0),
    (-100, -19, 'o', of('Gyeonggi', 'Chungnam', 'Chungbuk', 'Jeolla'), 'Mahan', 'Mahan', 127.0, 36.0),
    (-18, 259, 'o', of('Gyeonggi', 'Chungnam', 'Chungbuk', 'Jeolla') - some('Hanam|Gwangju|Seongnam|Songpa|Gangdong', 'Gyeonggi'), 'Mahan', 'Mahan', 127.0, 36.0),
    (260, 368, 'o', of('Jeolla'), 'Mahan', 'Mahan', 126.9, 35.2),
    (-100, -58, 'o', of('Gyeongsang') - gaya, 'Jinhan', 'Jinhan', 128.8, 36.2), (-57, 355, 'o', of('Gyeongsang') - gaya - young, 'Jinhan', 'Jinhan', 128.7, 36.5),
    (-100, 41, 'o', gaya, 'Byeonhan', 'Byeonhan', 128.2, 35.3),
    # Goguryeo
    (-37, 55, 'g', of('Tonghua', 'Chagang'), 'Goguryeo', 'Goguryeo', 126.4, 41.5), (56, 312, 'g', of('Tonghua', 'Chagang', 'Hamgyong'), 'Goguryeo', 'Goguryeo', 126.9, 41.4),
    (313, 368, 'g', of('Tonghua', *NORTHERN), 'Goguryeo', 'Goguryeo', 126.6, 40.8),
    (369, 395, 'g', of('Tonghua') | KP & north('yesong'), 'Goguryeo', 'Goguryeo', 126.6, 40.8),
    (396, 474, 'g', manchu | KP | base['Gyeonggi'] & north('imjin') | base['Gangwon'], 'Goguryeo', 'Goguryeo', 125.9, 41.2),
    (475, 550, 'g', manchu | KP | hanbasin - some('Gangneung|Donghae|Samcheok|Taebaek'), 'Goguryeo', 'Goguryeo', 125.9, 41.2),
    (494, 667, 'g', of('Songhua'), '', '', 0, 0),
    (551, 667, 'g', manchu | KP & north('imjin'), 'Goguryeo', 'Goguryeo', 125.9, 41.2),
    # Baekje
    (-18, 259, 'b', some('Hanam|Gwangju|Seongnam|Songpa|Gangdong', 'Gyeonggi'), 'Baekje', 'Baekje', 127.15, 37.45),
    (260, 368, 'b', of('Gyeonggi', 'Chungnam', 'Chungbuk'), 'Baekje', 'Baekje', 127.0, 36.9),
    (369, 395, 'b', of('Gyeonggi', 'Chungnam', 'Chungbuk', 'Jeolla') | KP - north('yesong') - base['Kangwon'], 'Baekje', 'Baekje', 127.0, 36.5),
    (396, 474, 'b', hanseong | of('Chungnam', 'Chungbuk', 'Jeolla'), 'Baekje', 'Baekje', 127.0, 36.2),
    (475, 659, 'b', of('Chungnam', 'Jeolla'), 'Baekje', 'Baekje', 127.0, 35.9),
    # Gaya
    (42, 531, 'y', gaya, 'Gaya', 'Gaya', 128.2, 35.3), (532, 561, 'y', gaya - some('Gimhae|Changwon'), 'Gaya', 'Gaya', 128.1, 35.35),
    # Silla
    (-57, 355, 's', young, 'Silla', 'Silla', 129.2, 35.85), (356, 531, 's', of('Gyeongsang') - gaya, 'Silla', 'Silla', 128.8, 36.3),
    (532, 561, 's', of('Gyeongsang') - gaya | some('Gimhae|Changwon'), 'Silla', 'Silla', 128.8, 36.3), (562, 900, 's', of('Gyeongsang'), 'Silla', 'Silla', 128.6, 36.1),
    (475, 550, 's', some('Boeun|Okcheon|Yeongdong|Cheongju', 'Chungbuk') | some('Gangneung|Donghae|Samcheok|Taebaek'), '', '', 0, 0),
    (551, 900, 's', KR - of('Gyeongsang', 'Chungnam', 'Jeolla') | KP - north('imjin'), '', '', 0, 0),
    (676, 900, 's', of('Chungnam', 'Jeolla'), '', '', 0, 0), (668, 900, 's', KP & north('imjin') - north('taedong'), '', '', 0, 0),
    (660, 675, 'c', of('Chungnam', 'Jeolla'), 'Tang commandery of Ungjin', 'Tang-Kommandantur Ungjin', 127.0, 35.9),
    (668, 697, 'c', (manchu | KP) & north('taedong'), 'Tang: Protectorate of the East', 'Tang: Protektorat des Ostens', 125.9, 41.0), (668, 697, 'c', of('Songhua'), '', '', 0, 0),
    # Balhae and the later Three Kingdoms
    (698, 925, 'p', of('Tonghua', 'Yanbian', 'Songhua', 'Mudan', 'Coast', 'Dandong') | KP & north('taedong'), 'Balhae', 'Balhae', 128.0, 42.7),
    (901, 934, 's', of('Gyeongsang'), 'Silla', 'Silla', 128.7, 36.2),
    (901, 935, 'l', later_baekje, 'Later Baekje', 'Späteres Baekje', 127.1, 35.6),
    (901, 917, 'r', KR - of('Gyeongsang') - later_baekje | KP - north('taedong'), 'Later Goguryeo (Taebong)', 'Späteres Goguryeo (Taebong)', 127.3, 37.7),
    (918, 925, 'r', KR - of('Gyeongsang') - later_baekje | KP - north('taedong'), 'Goryeo', 'Goryeo', 127.3, 37.8),
    (926, 934, 'r', KR - of('Gyeongsang') - later_baekje | KP - north('chongchon'), 'Goryeo', 'Goryeo', 127.3, 37.8),
    # Goryeo
    (935, 935, 'r', KR - later_baekje | KP - north('chongchon'), 'Goryeo', 'Goryeo', 127.6, 37.0),
    (936, 993, 'r', KR | KP - north('chongchon'), 'Goryeo', 'Goryeo', 127.6, 37.0), (994, 1257, 'r', KR | KP - north('wall'), 'Goryeo', 'Goryeo', 127.6, 37.0),
    (1258, 1269, 'r', KR | KP - north('wall') - (base['Hamgyong'] | base['Kangwon'] & north('imjin')), 'Goryeo', 'Goryeo', 127.6, 37.0),
    (1258, 1355, 'm', (KP - north('wall')) & (base['Hamgyong'] | base['Kangwon'] & north('imjin')), 'Ssangseong (Mongol)', 'Ssangseong (mongolisch)', 127.4, 39.3),
    (1270, 1289, 'm', KP - north('wall') - of('Hamgyong', 'Kangwon') & KP & north('chabi'), 'Dongnyeong (Mongol)', 'Dongnyeong (mongolisch)', 125.9, 39.4),
    (1270, 1289, 'r', KR | KP - north('chabi') - (base['Hamgyong'] | base['Kangwon'] & north('imjin')), 'Goryeo', 'Goryeo', 127.6, 37.0),
    (1290, 1355, 'r', KR | KP - north('wall') - (base['Hamgyong'] | base['Kangwon'] & north('imjin')), 'Goryeo', 'Goryeo', 127.6, 37.0),
    (1356, 1391, 'r', KR | KP - north('regained'), 'Goryeo', 'Goryeo', 127.6, 37.0),
    # Jeju, the kingdom of Tamna
    (400, 1104, 't', of('Jeju'), 'Tamna', 'Tamna', 126.55, 33.38), (1105, 1272, 'r', of('Jeju'), '', '', 0, 0), (1273, 1293, 'm', of('Jeju'), 'Tamna (Mongol)', 'Tamna (mongolisch)', 126.55, 33.38), (1294, 1391, 'r', of('Jeju'), '', '', 0, 0),
    # Joseon and the Korean Empire
    (1392, 1448, 'k', KR | of('Jeju') | KP - north('regained'), 'Joseon', 'Joseon', 127.6, 37.0), (1449, 1896, 'k', KR | of('Jeju') | KP, 'Joseon', 'Joseon', 127.6, 37.0),
    (1897, 1909, 'k', KR | of('Jeju') | KP, 'Korean Empire', 'Kaiserreich Korea', 127.6, 37.0),
    (1910, 1944, 'j', KR | of('Jeju') | KP, 'Korea under Japan', 'Korea unter Japan', 127.6, 37.0),
    # Two states
    (1945, 1947, 'n', (KR | KP) & north('parallel'), 'Soviet zone', 'Sowjetische Zone', 126.8, 39.7), (1945, 1947, 'u', (KR | KP | of('Jeju')) - north('parallel'), 'American zone', 'Amerikanische Zone', 127.8, 36.3),
    (1948, 1952, 'n', (KR | KP) & north('parallel'), 'North Korea', 'Nordkorea', 126.8, 39.7), (1948, 1952, 'u', (KR | KP | of('Jeju')) - north('parallel'), 'South Korea', 'Südkorea', 127.8, 36.3),
    (1953, 9999, 'n', KP, 'North Korea', 'Nordkorea', 126.8, 39.7), (1953, 9999, 'u', KR | of('Jeju'), 'South Korea', 'Südkorea', 127.8, 36.3),
]
STATUSES = dict(
    o=('#cdbf9f', 'Early states and peoples', 'Frühe Staaten und Völker'), g=('#c9705c', 'Goguryeo', 'Goguryeo'), b=('#6fa392', 'Baekje', 'Baekje'), s=('#d9b64f', 'Silla', 'Silla'), y=('#a58bc9', 'Gaya', 'Gaya'),
    t=('#8fb0c9', 'Tamna', 'Tamna'), c=('#9a9a92', 'Under Chinese rule', 'Unter chinesischer Herrschaft'), p=('#7f9fc6', 'Balhae', 'Balhae'), l=('#6fa392', 'Later Baekje', 'Späteres Baekje'),
    r=('#7fae9b', 'Taebong and Goryeo', 'Taebong und Goryeo'), m=('#8f8478', 'Under the Mongols', 'Unter den Mongolen'), k=('#d98f6a', 'Joseon and Korean Empire', 'Joseon und Kaiserreich Korea'),
    j=('#a8716f', 'Under Japanese rule', 'Unter japanischer Herrschaft'), n=('#c98a7a', 'North', 'Norden'), u=('#7fa3c9', 'South', 'Süden'))
# Buttons for the periods: first and last year, name, longitude, latitude and zoom.
WHOLE = (127.6, 38.2, 14.5)
PERIODS = [
    (-300000, -1001, 'Stone Age', 'Steinzeit', *WHOLE), (-1000, -58, 'Dolmens and Old Joseon', 'Dolmen und Alt-Joseon', *WHOLE), (-57, 312, 'First kingdoms', 'Erste Königreiche', 127.4, 38.8, 13),
    (313, 562, 'Three Kingdoms', 'Drei Reiche', 127, 38.6, 13), (563, 676, 'Wars with Sui and Tang', 'Kriege mit Sui und Tang', 126.5, 38.6, 13), (677, 900, 'Silla and Balhae', 'Silla und Balhae', 128, 39.6, 12),
    (901, 936, 'Later Three Kingdoms', 'Spätere Drei Reiche', 127.6, 36.6, 24), (937, 1230, 'Goryeo', 'Goryeo', *WHOLE), (1231, 1391, 'Goryeo and the Mongols', 'Goryeo und die Mongolen', *WHOLE),
    (1392, 1591, 'Early Joseon', 'Frühes Joseon', *WHOLE), (1592, 1598, 'Imjin War', 'Imjin-Krieg', 127.6, 37, 18), (1599, 1800, 'Later Joseon', 'Spätes Joseon', *WHOLE), (1801, 1896, 'Opening of Korea', 'Öffnung Koreas', *WHOLE),
    (1897, 1909, 'Korean Empire', 'Kaiserreich Korea', *WHOLE), (1910, 1945, 'Japanese rule', 'Japanische Herrschaft', *WHOLE), (1945, 1953, 'Division and war', 'Teilung und Krieg', *WHOLE), (1954, 2026, 'Two states', 'Zwei Staaten', *WHOLE)]

# Every part that the same states held one after another is one unit.
print('units')
shapes = [solid(shapely.set_precision(s[3], 1e-5)) for s in STATES]
net = shapely.set_precision(unary_union([s.boundary for s in shapes]), 1e-5)
whole = [p for p in polygonize(unary_union(net)) if p.area > 1e-7]
tree = shapely.STRtree(whole)
held = [set() for _ in whole]
points = [p.representative_point() for p in whole]
near = shapely.STRtree(points)
for i, s in enumerate(shapes):
    shapely.prepare(s)
    for k in near.query(s, predicate='contains'): held[k].add(i)
key = {}
for p, h in zip(whole, held):
    if h: key.setdefault(frozenset(h), []).append(p)
# Slivers where two borders almost meet go to the neighbour with the longest common line.
groups = {k: unary_union(v) for k, v in key.items()}
small = {k for k, v in groups.items() if v.area < .002 and not v.buffer(-.002).area}
for k in small:
    piece = groups.pop(k)
    best = max((g for g in groups if g not in small), key=lambda g: groups[g].boundary.intersection(piece.boundary).length)
    groups[best] = unary_union([groups[best], piece])
units = list(groups)
print(len(units), 'units')
index = {u: i for i, u in enumerate(units)}
land = [groups[u] for u in units]


def layer(tolerance, unit, least):
    """Areas and the borders between them from the same simplified lines, so that neighbours fit."""
    arcs = parts(linemerge(unary_union([g.boundary for g in land])), 'LineString')
    drawn = [a.simplify(tolerance, preserve_topology=False) for a in arcs]
    cells = [p for p in polygonize(unary_union([a for a in drawn if a.length])) if p.area > least]
    find = shapely.STRtree(land)
    areas, owner = [[] for _ in units], defaultdict(set)
    middles = [p.representative_point() for p in cells]
    hit = dict(zip(*find.query(middles, predicate='within')))
    for i, p in enumerate(cells):
        if i not in hit: continue
        for ring in (p.exterior, *p.interiors):
            areas[hit[i]].append(pack(ring.coords, unit))
            c = list(ring.coords)
            for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(int(hit[i]))
    # A stretch between two units is a border. One with a single unit is a shore, or the edge towards other lands.
    shared = defaultdict(list)
    for stretch, keys in owner.items():
        if len(keys) == 2: shared[tuple(sorted(keys))].append(stretch)
        elif len(keys) == 1 and shapely.dwithin(others, LineString(stretch).centroid, .02): shared[(-1, *keys)].append(stretch)
    borders = []
    for (a, b), stretches in sorted(shared.items()):
        s = linemerge(stretches)
        borders += [[a, b, *pack(l.coords, unit)] for l in getattr(s, 'geoms', [s])]
    return areas, borders


# Other lands: what districts cover beyond the states of Korea. A shore does not touch them.
others = unary_union([g for en, own, s, c, g in rows if s == 'region' and c == 'CN' or c == 'RU' and s == 'county' and g.bounds[1] < 46]) - unary_union(land).buffer(.004, quad_segs=1)
others = unary_union([p for p in parts(others, 'Polygon') if p.area > .01])
shapely.prepare(others)
coarse, fine = layer(.004, 1000, .00006), layer(.0005, 10000, .000004)

print('places')
towns, sites = [], []
for text in open(root / 'data/korea-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d+))?', span).groups()
    if len(names) == 2 and names[0] == names[1]: names.pop()
    place = [int(first), int(last or 9999), *map(float, at.split(',')), *names]
    if kind == 't': towns.append([int(rank), *place])
    else: sites.append([kind, int(rank), *place])
towns.sort(key=lambda t: (t[0], t[5]))

print('water')
table = pq.read_table(source / 'water.parquet')
inside = unary_union([KR, KP]).buffer(.02)
shapely.prepare(inside)
rivers, lakes = defaultdict(list), []
for data, names, kind in zip(*(table.column(c).to_pylist() for c in ('geometry', 'names', 'class'))):
    g = shapely.from_wkb(data)
    if kind == 'river' and 'Line' in g.geom_type and names and names.get('primary') and inside.intersects(g): rivers[names['primary']].append(g)
    # Nearly every large lake is a reservoir of the 20th century, also those marked as lakes. Only the crater lake of Paektu and the lagoons of the east coast are old.
    elif kind == 'lake' and g.geom_type == 'Polygon' and g.area > .0001 and (g.centroid.y > 41.9 or g.centroid.x > 128.3 and g.centroid.y > 37.6): lakes.append(g)
def streams(tolerance, unit, least):
    found = []
    for lines in rivers.values():
        s = linemerge(lines) if len(lines) > 1 else lines[0]
        found += [pack(l.simplify(tolerance).coords, unit) for l in parts(s, 'LineString') if l.length > least]
    return found
def ponds(tolerance, unit, least): return [pack(p.simplify(tolerance).exterior.coords, unit) for p in lakes if p.area > least]

print('monuments')
# Names, usual start, Wikidata classes, names of a single one, usual end or 0
KINDS = [
    ('Dolmens', 'Dolmen', -1000, 'Q101659', 'Dolmen', 'Dolmen', -200), ('Royal tombs and burial mounds', 'Königsgräber und Grabhügel', -50, 'Q381885 Q34023', 'Royal tomb or burial mound', 'Königsgrab oder Grabhügel', 1900),
    ('Archaeological sites', 'Archäologische Fundstätten', -5000, 'Q839954', 'Archaeological site', 'Archäologische Fundstätte', 0), ('Fortresses and castles', 'Festungen und Burgen', 100, 'Q57831 Q23413 Q57821', 'Fortress or castle', 'Festung oder Burg', 1890),
    ('Buddhist temples', 'Buddhistische Tempel', 372, 'Q5393308 Q160742', 'Buddhist temple', 'Buddhistischer Tempel', 0), ('Palaces', 'Paläste', 1392, 'Q16560', 'Palace', 'Palast', 0)]
kinds = {q: i for i, k in enumerate(KINDS) for q in k[3].split()}
best = {}
for r in json.load(open(source / 'heritage.json')):
    kind = kinds.get(r['t']['value'].split('/')[-1])
    at = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', r['at']['value'], re.I)
    if kind is None or not at: continue
    x, y = map(float, at.groups())
    if not inside.contains(Point(x, y)): continue
    i = r['i']['value']
    if i not in best or (kind != 2, kind) > (best[i][0] != 2, best[i][0]): best[i] = (kind, x, y, r['en']['value'])
grid, named = defaultdict(list), []
listed = [(s[4], s[5]) for s in sites]
for kind, x, y, name in sorted(best.values()):
    # The hand-made list already shows the best known ones.
    if any(abs(x - a) < .004 and abs(y - b) < .004 for a, b in listed): continue
    grid[kind, int(x * 4), int(y * 4)].append((x, y))
    if not re.match(r'Q\d+$', name): named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], k[6]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)

territory = [[a, b, s, [index[u] for u in units if i in u], en, de, x, y] for i, (a, b, s, _, en, de, x, y) in enumerate(STATES)]
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text, encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(units=[f'k{i}' for i in range(len(units))], statuses=STATUSES, periods=PERIODS, rows=territory, areas=coarse[0], borders=coarse[1], towns=towns, sites=sites, posts=[], rings=[], walls=[], lakes=ponds(.002, 1000, .002)))
save('detail', dict(areas=fine[0], borders=fine[1], rivers=streams(.0006, 10000, .05), lakes=ponds(.0003, 10000, .0001)))
save('monuments', monuments)
