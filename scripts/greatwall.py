"""Build the Great Wall of China: python3 scripts/greatwall.py SOURCES

Reads data/greatwall.txt and writes public/greatwall/map.json (works, lines for the overview, passes) and detail.json
(all mapped remains, towers, forts and buildings, loaded close up). SOURCES holds files of Overture Maps 2026-12-16.0
(OpenStreetMap, ODbL) for 74-136 E and 30-52 N with id, names, class, source_tags and geometry:
  infrastructure.parquet  city walls, ditches and towers
  b_NAME.parquet          buildings around the passes with plans
Needs pyarrow, NumPy, SciPy and Shapely.
"""
import collections
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from scipy.sparse.csgraph import connected_components, minimum_spanning_tree
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
FINE, COARSE = 1e6, 1e4
# Kilometres per degree in the middle of the walls. Lengths and distances use these flat kilometres.
FLAT = np.array([111.2 * math.cos(math.radians(40)), 111.2])


def flat(geometry):
    return shapely.transform(geometry, lambda a: a * FLAT)


def back(geometry):
    return shapely.transform(geometry, lambda a: a / FLAT)


def pack(points, unit):
    out, x, y = [], 0, 0
    for lon, lat in points:
        a, b = round(lon * unit), round(lat * unit)
        if out and (a, b) == (x, y):
            continue
        out += [a - x, b - y]
        x, y = a, b
    return out


def packed(line, simple, unit):
    """A line or ring in flat kilometres, simplified by some kilometres."""
    return pack(back(line.simplify(simple)).coords, unit)


def parts(geometry):
    return [p for g in getattr(geometry, 'geoms', [geometry]) for p in (parts(g) if hasattr(g, 'geoms') else [g])]


works, courses, boxes, passes, rooms = [], [], [], [], []
at = lambda text: tuple(map(float, text.split(',')))
for number, line in enumerate((root / 'data/greatwall.txt').read_text().splitlines(), 1):
    if not line or line[0] == '#':
        continue
    row = line[2:].split('|')
    try:
        if line[0] == 'W':
            ident, era, first, last, *words, link = row
            assert len(words) == 6
            works.append([ident, era, int(first), int(last), *words, link])
        elif line[0] == 'D':
            courses.append((row[0], [at(p) for p in row[1].split()]))
        elif line[0] == 'B':
            boxes.append((row[0], box(*at(row[1])), row[2]))
        elif line[0] == 'P':
            place, rank, first, *words, link = row
            assert len(words) == 7
            first, _, last = first.partition(':')
            passes.append([int(rank), int(first), int(last or 1644), *words, link, *at(place)])
        elif line[0] == 'R':
            place, first, *words, link = row
            assert len(words) == 4
            rooms.append((Point(at(place)), int(first), words, link))
    except Exception as error:
        raise SystemExit(f'data/greatwall.txt:{number}: {error!r}')
index = {w[0]: i for i, w in enumerate(works)}

rows = []
for r in pq.read_table(source / 'infrastructure.parquet').to_pylist():
    names = r['names'] or {}
    common = dict(names.get('common') or {})
    rows.append({'kind': r['class'], 'name': names.get('primary') or '', 'en': common.get('en') or '', 'tags': dict(r['source_tags'] or []),
                 'shape': shapely.from_wkb(r['geometry'])})


def letter(r):
    text = ' '.join([r['name'], r['en'], r['tags'].get('alt_name', ''), r['tags'].get('description', '')])
    for sign, words in (('j', 'Jin [Dd]ynasty|金界|金初|Jinjie|Genghis'), ('h', 'Han dynasty|汉长城|Yangguan|阳关长城'), ('q', 'Qin dynasty|秦长城|Qin Great'),
                        ('i', '齐长城|Great Wall of Qi'), ('o', '宋长城'), ('m', '长城|Great Wall|墙体|二道关村')):
        if re.search(words, text):
            return sign
    return '-' if not text.strip() else ''


def spine(ring):
    """The middle line of a long narrow area."""
    points = np.array(ring.coords)[:-1]
    a = np.hypot(*(points - points.mean(0)).T).argmax()
    b = np.hypot(*(points - points[a]).T).argmax()
    one, two = (LineString(np.roll(points, -s, 0)[:(e - s) % len(points) + 1]) for s, e in ((a, b), (b, a)))
    steps = np.linspace(0, 1, max(2, int(max(one.length, two.length) / .02)))
    return LineString([((p.x + q.x) / 2, (p.y + q.y) / 2) for t in steps for p, q in [(one.interpolate(t, normalized=True), two.interpolate(1 - t, normalized=True))]])


def axis(found):
    """A calm line through all pieces of a work, along which its name stands from afar."""
    points = np.array([l.interpolate(d).coords[0] for l in found for d in np.arange(.25, l.length, .5)])
    if len(points) < 20:
        return []
    middle = points.mean(0)
    main = np.linalg.svd(points - middle, full_matrices=False)[2][0]
    along = (points - middle) @ main
    bins = np.floor((along - along.min()) / max(15, np.ptp(along) / 40))
    line = np.array([np.median(points[bins == b], 0) for b in np.unique(bins)])
    for _ in range(3):
        line[1:-1] = (line[:-2] + 2 * line[1:-1] + line[2:]) / 4
    return pack(back(LineString(line)).coords, COARSE) if len(line) > 1 else []


# Remains of walls. Closed rings are forts or walled towns.
lines, rings, unnamed = collections.defaultdict(list), [], collections.defaultdict(list)
for r in rows:
    if r['kind'] != 'city_wall':
        continue
    sign, middle = letter(r), r['shape'].centroid
    for part in parts(r['shape']):
        area = part.geom_type == 'Polygon'
        line = LineString(part.exterior.coords) if area else part
        if line.geom_type not in ('LineString', 'LinearRing') or len(line.coords) < 2:
            continue
        if line.is_closed and line.length > 0:
            hull = flat(Polygon(line.coords)).buffer(0)
            # Broad walls are mapped as narrow areas.
            if area and hull.length > 0 and 4 * hull.area / hull.length < .02:
                rings.append(('body', r, hull))
                line = back(spine(hull.exterior))
            else:
                if .12 < hull.length < 12:
                    rings.append(('fort', r, hull))
                continue
        for ident, frame, signs in boxes:
            if frame.covers(middle) and (sign in signs or signs == '*') and (sign or False):
                (unnamed if sign == '-' and signs != '*' else lines)[ident].append(flat(line))
                break


def chains(found, snap=.03):
    """Joins lines whose ends lie within some kilometres of each other."""
    ends = np.array([p for l in found for p in (l.coords[0], l.coords[-1])])
    tree, group = cKDTree(ends), np.arange(len(ends))
    pairs = tree.query_pairs(snap, output_type='ndarray')
    if len(pairs):
        n, group = connected_components(coo_matrix((np.ones(len(pairs)), pairs.T), shape=(len(ends),) * 2), directed=False)
        middles = np.array([np.bincount(group, ends[:, k]) / np.bincount(group) for k in (0, 1)]).T
    else:
        middles = ends
    out = [LineString([middles[group[i * 2]], *l.coords[1:-1], middles[group[i * 2 + 1]]]) for i, l in enumerate(found)]
    return parts(linemerge([l for l in out if l.length > 0]))


def gaps(found, longest):
    """The shortest links that join separate remains to one line, each up to some kilometres long."""
    tree = shapely.STRtree(found)
    pairs = tree.query(found, predicate='dwithin', distance=longest)
    pairs = pairs[:, pairs[0] < pairs[1]]
    if not pairs.size:
        return []
    far = np.array([found[a].distance(found[b]) for a, b in pairs.T])
    wide = minimum_spanning_tree(coo_matrix((far + 1e-6, pairs), shape=(len(found),) * 2)).tocoo()
    return [link for a, b, d in zip(wide.row, wide.col, wide.data) if d > .05 for link in [shapely.shortest_line(found[a], found[b])]]


# Works of which only short pieces are mapped.
SPARSE = {'qins', 'liaodong', 'liaoxi', 'qi', 'taihang', 'other', 'song'}
castles = shapely.union_all([hull.buffer(.1) for kind, _, hull in rings if kind == 'fort'])
overview, detail, whole, names = [], [], {}, {}
for ident, i in index.items():
    found = lines[ident]
    if found:
        # Walls without a name count only where they go on from a known one.
        extra, line = unnamed[ident], shapely.union_all(found)
        for _ in range(4):
            near = [l for l in extra if l.distance(line) < 2.5]
            if not near:
                break
            extra = [l for l in extra if l.distance(line) >= 2.5]
            found += near
            line = shapely.union_all([line, *near])
        found = chains(found)
        # Lone short pieces far from the rest are mostly something else.
        if ident not in SPARSE:
            tree = shapely.STRtree(found)
            pairs = tree.query(found, predicate='dwithin', distance=10)
            group = connected_components(coo_matrix((np.ones(pairs.shape[1]), pairs), shape=(len(found),) * 2), directed=False)[1]
            long = np.bincount(group, [l.length for l in found])
            found = [l for l, g in zip(found, group) if long[g] > 3]
        detail += [[i, 0, packed(l, .0012, FINE)] for l in found if l.length > .01]
        # Afar, pieces that follow each other become one line, and lone short ones disappear.
        links = gaps(found, {'badaling': 2.5, 'jin': 45, 'gansu': 25, 'xixia': 60, 'arc': 60, 'lopnur': 60, 'yumen': 60, 'outer': 30, 'qi': 60}.get(ident, 22))
        # The walls of a fort close the gap by themselves.
        links = [l for l in links if not castles.covers(l.centroid)]
        detail += [[i, 1, packed(l, 0, FINE)] for l in links]
        joined = chains([*found, *[l for l in links if l.length < 2.5]], .001)
        overview += [[i, 0, packed(l, .12, COARSE)] for l in joined if l.length > .8]
        overview += [[i, 1, packed(l, .3, COARSE)] for l in links if l.length >= 2.5]
        whole[ident] = shapely.union_all(found)
        names[ident] = axis(joined)
        print(f'{ident:9}{sum(l.length for l in found):7.0f} km mapped, {len(found)} pieces, {len(links)} gaps {sum(l.length for l in links):.0f} km')
for ident, points in courses:
    # Rounded, because only some places on the way are known.
    line = np.array(points)
    for _ in range(3):
        a, b = line[:-1], line[1:]
        line = np.vstack([line[:1], np.stack([a * .75 + b * .25, a * .25 + b * .75], 1).reshape(-1, 2), line[-1:]])
    for out, unit in ((overview, COARSE), (detail, FINE)):
        out.append([index[ident], 2, pack(back(flat(LineString(line)).simplify(.1)).coords, unit)])

keys = list(whole)
nearest = lambda shape: min(((whole[k].distance(shape), k) for k in keys), key=lambda d: d[0])
# Walls built as broad areas keep their true outline.
bodies, forts, seen = [], [], []
# Old Dunhuang is a film set, Suiyuan a town of the Qing and Yingchang one of the Yuan.
OTHER = re.compile('敦煌古城|绥远城|应昌路')
FORTS = {'榆林城墙': ('Yulin', 'Yulin'), '红山堡': ('Hongshan Fort', 'Festung Hongshan'), '清水营城址': ('Qingshuiying Fort', 'Festung Qingshuiying'),
         '高平堡城址': ('Gaoping Fort', 'Festung Gaoping'), '花马池堡': ('Huamachi Fort', 'Festung Huamachi'), '府州城': ('Fuzhou', 'Fuzhou'),
         '小石口城': ('Xiaoshikou Fort', 'Festung Xiaoshikou'), '杀虎堡': ('Shahu Fort', 'Festung Shahu'), '拒门堡': ('Jumen Fort', 'Festung Jumen'),
         '沿河城城墙': ('Yanhecheng', 'Yanhecheng'), '遥桥古堡': ('Yaoqiao Fort', 'Festung Yaoqiao')}
for kind, r, hull in rings:
    if OTHER.search(r['name']) or r['name'].startswith('镇北台'):
        continue
    away, ident = nearest(hull.centroid)
    if kind == 'body':
        if away < 2:
            bodies.append([index[ident], packed(hull.exterior, .0003, 1e7)])
    elif away < 12 and not any(o.symmetric_difference(hull).area < .3 * hull.area for o in seen if o.intersects(hull)):
        seen.append(hull)
        forts.append([index[ident], *(FORTS.get(r['name']) or ('', '')), round(hull.length * 1000), packed(hull.exterior, .001, FINE)])

# Names of towers: a place and a number, or a name of their own.
PLACES = {'延庆': 'Yanqing', '密云': 'Miyun', '平谷': 'Pinggu', '九渡河': 'Jiuduhe', '渤海镇': 'Bohai', '水塘子': 'Bohai', '西栅子': 'Xizhazi', '坊安峪': "Fang'anyu", '外井': 'Waijing',
          '庙港': 'Miaogang', '水头': 'Shuitou', '石洞': 'Shidong', '罗庄': 'Luozhuang', '陆家坡': 'Lujiapo', '陈家堡': 'Chenjiapu', '前甘涧': 'Qianganjian', '岔道城': 'Chadao'}
KINDS = {'敌台': ('Tower', 'Turm'), '敌楼': ('Tower', 'Turm'), '登城楼': ('Tower', 'Turm'), '战台': ('Gun platform', 'Geschützplattform'), '马面': ('Bastion', 'Bastion'),
         '烽火台': ('Beacon', 'Signalturm'), '护城墩': ('Outer tower', 'Vorturm')}
TOWERS = {'仙女楼': ('Fairy Tower', 'Feenturm'), '望京楼': ('Wangjing Tower', 'Wangjing-Turm'), '九眼楼': ('Nine-Eye Tower', 'Neunaugenturm'), '将军楼': ('General Tower', 'Generalsturm'),
          '圆楼': ('Round Tower', 'Runder Turm'), '望海楼': ('Wanghai Tower', 'Wanghai-Turm'), '镇北台': ('Zhenbei Platform', 'Zhenbei-Plattform'), '花楼': ('Flower Tower', 'Blumenturm'),
          '大金山楼': ('Great Jinshan Tower', 'Großer Jinshan-Turm'), '小金山楼': ('Small Jinshan Tower', 'Kleiner Jinshan-Turm'), '二十四眼楼': ('24-Eye Tower', '24-Augen-Turm'),
          '沙子楼': ('Shazi Tower', 'Shazi-Turm'), '后川楼': ('Houchuan Tower', 'Houchuan-Turm'), '桃春楼': ('Taochun Tower', 'Taochun-Turm'), '水关箭楼': ('Water Pass Tower', 'Turm am Wasserpass'),
          '平胡墩': ('Pinghu Beacon', 'Signalturm Pinghu'), '御戎墩': ('Yurong Beacon', 'Signalturm Yurong'), '六眼楼': ('Six-Window Tower', 'Sechsfensterturm'), '四眼楼': ('Four-Window Tower', 'Vierfensterturm'),
          '东五眼楼': ('East Five-Window Tower', 'Östlicher Fünffensterturm'), '西五眼楼': ('West Five-Window Tower', 'Westlicher Fünffensterturm'),
          '砖垛楼': ('Brick Battlement Tower', 'Ziegelzinnenturm'), '猫眼楼': ("Cat's-Eye Tower", 'Katzenaugenturm')}
SIDES = {'东': ('East', 'Ost'), '南': ('South', 'Süd'), '西': ('West', 'West'), '北': ('North', 'Nord')}
DIGITS = {c: i for i, c in enumerate('零一二三四五六七八九十')}


def called(name, en):
    """English and German name of a tower, empty where it has none."""
    if name in TOWERS:
        return TOWERS[name]
    if found := re.fullmatch('([东南西北])([一二三四五六七八九十]+)楼', name):
        n = sum(DIGITS[c] for c in found[2])
        return tuple(f'{side} Tower {n}' if k == 0 else f'{side}turm {n}' for k, side in enumerate(SIDES[found[1]]))
    if found := re.fullmatch(r'Tower (\d+)', name) or re.fullmatch(r'Tower (\d+)', en):
        return f'Tower {found[1]}', f'Turm {found[1]}'
    if found := re.search(r'(\d+) ?号(敌台|敌楼|登城楼|战台|马面|烽火台|护城墩)', name):
        place = next((f' · {v}' for k, v in PLACES.items() if k in name), '')
        return tuple(f'{kind} {found[1]}{place}' for kind in KINDS[found[2]])
    if found := re.fullmatch('(?!Corner)([A-Z][a-z]+) Tower', en):
        return en, f'{found[1]}-Turm'
    return '', ''


towers, outlines = [], []
for r in rows:
    tags = r['tags']
    if r['kind'] not in ('defensive', 'watchtower', 'observation'):
        continue
    old = tags.get('historic') or 'imperial' in tags.get('historic:civilization', '') or re.search('烽|敌|墩|楼|长城|[Bb]eacon', r['name'] + r['en'])
    if re.search('防火|산불|瞭望|森林|Fire|fire|观景|日军|公路|古亭', r['name'] + r['en']):
        continue
    shape = flat(r['shape'])
    away, ident = nearest(shape.centroid)
    x, y = r['shape'].centroid.coords[0]
    if away > (15 if old else 1.2 if r['kind'] == 'defensive' else .15):
        continue
    # On the wall, or a beacon beside it.
    en, de = called(r['name'], r['en'])
    towers.append([round(x, 6), round(y, 6), index[ident], int(away > .06), *([en, de] if en else [])])
    if shape.geom_type == 'Polygon':
        outlines.append([len(towers) - 1, packed(shape.exterior, .0003, 1e7)])
print(len(towers), 'towers', sum(t[3] for t in towers), 'beside the wall', len(outlines), 'with outline', len(forts), 'forts', len(bodies), 'bodies')

# Buildings of the passes, each the smallest shape around its point.
shapes = [r['shape'] for r in rows]
for file in sorted(source.glob('b_*.parquet')):
    shapes += [shapely.from_wkb(r['geometry']) for r in pq.read_table(file, columns=['geometry']).to_pylist()]
shapes = [s for s in shapes if s.geom_type == 'Polygon']
tree, plans = shapely.STRtree(shapes), []
for point, first, words, link in rooms:
    found = [shapes[i] for i in tree.query(point, predicate='within')]
    if not found:
        raise SystemExit(f'no outline at {point} for {words[0]}')
    plans.append([first, *words, link, packed(flat(min(found, key=lambda s: s.area)).exterior, .0002, 1e7)])

folder = root / 'public/greatwall'
folder.mkdir(exist_ok=True)
for name, data in (('map', {'works': works, 'names': [names.get(w[0], []) for w in works], 'lines': overview, 'passes': passes}),
                   ('detail', {'lines': detail, 'bodies': bodies, 'forts': forts, 'towers': towers, 'outlines': outlines, 'rooms': plans})):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (folder / f'{name}.json').write_text(text + '\n')
    print(name, len(text) // 1000, 'KB', {k: len(v) for k, v in data.items()})
