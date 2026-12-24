"""Build the maps of Japanese history and of the shoguns: python3 scripts/japan.py FOLDER

FOLDER holds these files, all open data:
  g/                   wheel basemap-data-hires from PyPI, unpacked: GSHHG shorelines (LGPL)
  jp-div.parquet       division areas of country JP from Overture Maps (OpenStreetMap and others, ODbL)
  ov-water.parquet     rivers and lakes from Overture Maps, west 128 to 146° E, 30.8 to 45.6° N (ODbL)
  ne_10m_admin_0_countries.zip, ne_10m_admin_1_states_provinces.zip    Natural Earth (public domain)
  wd-castle.json, wd-kofun.json, wd-site.json, wd-station.json, wd-temple.json, wd-famous.json
                       castles, burial mounds, sites, post stations, temples and shrines from Wikidata (CC0):
                       i, c, en, ja, t for each
Needs shapely 2.1, pyshp and pyarrow.

The old provinces are put together from the municipalities of today. Where a modern city lies in two
provinces it counts for the one of its centre, so a border can be some kilometres off. PROVINCES says which
municipality belonged where, JAPAN which land belonged to the state in which years, and data/shogun-lands.txt
which house held which provinces. Places are in data/japan-places.txt.

Writes map.json, detail.json and monuments.json to public/japan, and map.json to public/shogun, whose close
views use the other two files of public/japan. kingdomMap.js draws both.
"""
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapefile
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])

# For each prefecture of today the province of most of its land, then the exceptions. Mutsu, Dewa, Shinano, Omi and Yamato
# are cut into parts, because their lords differed. Names as in Overture Maps.
PROVINCES = {
    1: ('ezo', dict(matsumae='Matsumae|Fukushima|Shiriuchi|Kikonai|Kaminokuni|Esashi|Assabu|Otobe|Hokuto|Hakodate|Nanae')),
    2: ('mutsu-n', {'mutsu-t': 'Aomori|Hirosaki|Kuroishi|Goshogawara|Tsugaru|Hirakawa|Ajigasawa|Fukaura|Nishimeya|Fujisaki|Owani|Inakadate|Itayanagi|Tsuruta|Nakadomari|Sotogahama|Imabetsu|Yomogita|Hiranai'}),
    3: ('mutsu-n', {'mutsu-i': 'Oshu|Kanegasaki|Hiraizumi|Ichinoseki|Rikuzen Takata|Ofunato|Sumita'}),
    4: ('mutsu-m', {}),
    5: ('dewa-a', {'mutsu-n': 'Kazuno|Kosaka', 'dewa-n': 'Odate|Kitaakita|Kamikoani|Noshiro|Mitane|Happou|Fujisato'}),
    6: ('dewa-m', {'dewa-s': 'Tsuruoka|Sakata|Shonai|Mikawa|Yuza', 'dewa-y': 'Yonezawa|Nanyo|Nagai|Takahata|Kawanishi|Oguni|Shirataka|Iide'}),
    7: ('mutsu-s', {'mutsu-a': 'Aizuwakamatsu|Kitakata|Kitashiobara|Nishiaizu|Bandai|Inawashiro|Aizubange|Yugawa|Yanaizu|Mishima|Kaneyama|Showa|Aizumisato|Shimogo|Hinoemata|Tadami|Minamiaizu',
                    'mutsu-h': 'Iwaki|Soma|Minamisoma|Shinchi|Futaba|Okuma|Namie|Naraha|Tomioka|Katsurao|Kawauchi|Hirono|Iitate'}),
    8: ('hitachi', dict(shimosa='Koga|Yuki|Bando|Joso|Moriya|Sakai|Goka|Yachiyo|Tone|Toride')),
    9: ('shimotsuke', {}), 10: ('kozuke', {}), 11: ('musashi', {}),
    12: ('shimosa', {'kazusa': 'Ichihara|Kisarazu|Kimitsu|Futtsu|Sodegaura|Mobara|Toogane|Oamishirasato|Sanmu|Kujukuri|Yokoshibahikari|Shibayama|Chonan|Chosei|Ichinomiya|Mutsuzawa|Nagara|Shirako|Isumi|Onjuku|Katsuura|Otaki',
                     'awa': 'Tateyama|Minamibouso|Kamogawa|Kyonan'}),
    13: ('musashi', {}), 14: ('sagami', dict(musashi='Yokohama|Kawasaki')), 15: ('echigo', dict(sado='Sado')), 16: ('etchu', {}),
    17: ('noto', dict(kaga='Kanazawa|Hakusan|Komatsu|Nomi|Kaga|Nonoichi|Kawakita|Tsubata|Uchinada|Kahoku')),
    18: ('echizen', dict(wakasa='Obama|Ooi|Takahama|Wakasa|Mihama')), 19: ('kai', {}),
    20: ('shinano-s', {'shinano-n': 'Nagano|Suzaka|Nakano|Iiyama|Obuse|Takayama|Yamanouchi|Kijimadaira|Nozawaonsen|Shinano|Iiduna|Ogawa|Sakae'}),
    21: ('mino', dict(hida='Takayama|Hida|Gero')),
    22: ('totomi', dict(izu='Atami|Ito|Shimoda|Izu|Izunokuni|Kannami|Mishima|Higashiizu|Kawadu|Minamiizu|Matsuzaki|Nishiizu-Cho',
                        suruga='Shizuoka|Fuji|Fujinomiya|Numadu|Gotenba|Susono|Nagaizumi|Shimizu|Oyama|Yaidu|Fujieda|Shimada')),
    23: ('owari', dict(mikawa='Toyohashi|Okazaki|Toyokawa|Hekinan|Kariya|Toyota|Anjo|Nishio|Gamagori|Shinshiro|Chiryu|Takahama|Tahara|Miyoshi|Kouta|Shitara|Touei|Toyone')),
    24: ('ise', dict(iga='Iga|Nabari', shima='Toba|Shima', kii='Owase|Kumano|Kihoku|Mihama|Kiho')),
    25: ('omi-s', {'omi-n': 'Nagahama|Maibara'}),
    26: ('yamashiro', dict(tango='Kyotango|Miyazu|Ine|Yosano|Maizuru', tanba='Kameoka|Nantan|Kyotanba|Ayabe|Fukuchiyama')),
    27: ('kawachi', dict(izumi='Sakai|Izumi|Kishiwada|Kaizuka|Izumisano|Izumiotsu|Takaishi|Tadaoka|Kumatori|Tajiri|Sennan|Hannan|Misaki',
                         settsu='Osaka|Toyonaka|Suita|Ikeda|Mino|Takatsuki|Ibaraki|Settsu|Shimamoto|Toyono|Nose')),
    28: ('harima', dict(settsu='Kobe|Amagasaki|Nishinomiya|Ashiya|Itami|Takarazuka|Kawanishi|Sanda|Inagawa', tanba='Sasayama|Tamba',
                        tajima='Toyooka|Yabu|Asago|Kami|Shin-onsen', awaji='Awaji|Sumoto|Minamiawaji')),
    29: ('yamato-n', {'yamato-s': 'Yoshino|Oyodo|Shimoichi|Kurotaki|Tenkawa|Nosegawa|Totsukawa|Shimokitayama|Kamikitayama|Kawakami|Higashiyoshino|Gojo'}),
    30: ('kii', {}), 31: ('inaba', dict(hoki='Yonago|Sakaiminato|Kurayoshi|Hiedu|Daisen|Nanbu|Houki|Nichinan|Hino|Koufu|Kotoura|Hokuei|Yurihama|Miasa')),
    32: ('izumo', dict(iwami='Hamada|Masuda|Ooda|Goutsu|Kawamoto|Misato|Oonan|Tsuwano|Yoshika', oki='Ama|Chibu|Nishinoshima|Okinoshima')),
    33: ('bitchu', dict(bizen='Okayama|Bizen|Setouchi|Akaiwa|Wake|Tamano|Kibichuo', mimasaka='Tsuyama|Maniwa|Mimasaka|Shinjo|Kagamino|Shoo|Nagi|Nishiawakura|Kumenan|Misaki')),
    34: ('bingo', dict(aki='Hiroshima|Kure|Takehara|Higashi Hiroshima|Ootake|Hatsukaichi|Akitakata|Etajima|Kaita|Kumano|Saka|Akioota|KIta Hiroshima|Osakikamijima')),
    35: ('nagato', dict(suo='Yamaguchi|Houfu|Kudamatsu|Iwakuni|Hikari|Yanai|Shunan|Suo Ooshima|Waki|Kaminoseki|Tabuse|Hirao')),
    36: ('awa-s', {}), 37: ('sanuki', {}), 38: ('iyo', {}), 39: ('tosa', {}),
    40: ('chikuzen', dict(buzen='Kita Kyushu|Yukuhashi|Buzen|Kanda|Miyako|Yoshitomi|Kouge|Chikujo|Tagawa|Kawara|Soeda|Itoda|Kawasaki|Oto|Akamura|Fukuchi',
                          chikugo='Oomura|Kume|Yanagawa|Yame|Chikugo|Ookawa|Ogoori|Ukiha|Miyama|Tachiarai|Ooki|Hirokawa')),
    41: ('hizen', {}), 42: ('hizen', dict(iki='Iki', tsushima='Tsushima')), 43: ('higo', {}), 44: ('bungo', dict(buzen='Nakatsu|Usa')), 45: ('hyuga', {}),
    46: ('satsuma', dict(osumi='Kanoya|Tarumizu|Kirishima|Aira|Kimotsuki|Kinkou|Minami Oosumi|Higashi Kushira|Yuusui|Nishinoomote|Naka Tane|Minami Tane|Yakushima',
                         hyuga='Shibushi|Soo|Oosaki', amami='Amami|Yamato|Uken|Setouchi|Tatsugo|Kikai|Tokunoshima|Amagi|Isen|Wadomari|China|Yoron')),
    47: ('okinawa', {}),
}
# English and German names of the provinces that are not simply their key with a capital letter.
NAMES = {'awa': 'Awa', 'awa-s': 'Awa', 'mutsu': 'Mutsu', 'dewa': 'Dewa'}
PREFECTURES = ('Hokkaidō Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu '
               'Shizuoka Aichi Mie Shiga Kyoto Osaka Hyōgo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kōchi Fukuoka Saga Nagasaki Kumamoto Ōita '
               'Miyazaki Kagoshima Okinawa').split()
GERMAN = dict(Tokyo='Tokio')
LONG = dict(Echigo='Echigo', Hyuga='Hyūga', Osumi='Ōsumi', Omi='Ōmi', Totomi='Tōtōmi', Settsu='Settsu', Kozuke='Kōzuke', Shimosa='Shimōsa', Hoki='Hōki', Suo='Suō', Etchu='Etchū', Bitchu='Bitchū', Chikugo='Chikugo')
# Groups of parts under one name.
MAIN = 'yamashiro yamato kawachi izumi settsu iga ise shima owari mikawa totomi suruga izu kai sagami musashi awa kazusa shimosa hitachi omi mino hida shinano kozuke shimotsuke wakasa echizen kaga noto etchu echigo sado '\
    'tanba tango tajima inaba hoki izumo iwami oki harima mimasaka bizen bitchu bingo aki suo nagato kii awaji awa-s sanuki iyo tosa chikuzen chikugo buzen bungo hizen higo hyuga osumi satsuma iki tsushima'.split()
NORTH = 'mutsu-s mutsu-a mutsu-h mutsu-m mutsu-i mutsu-n mutsu-t dewa-s dewa-m dewa-y dewa-a dewa-n'.split()
# Younger provinces with the one that they were cut from and their first year. Shoku Nihongi has the years.
YOUNG = dict(tango=('tanba', 713), mimasaka=('bizen', 713), osumi=('satsuma', 713), noto=('echizen', 718), awa=('kazusa', 718), izumi=('kawachi', 757), kaga=('echizen', 823))

# Statuses: w lands of the Yamato kings and their allies, p provinces of the state, e lands beyond it, a Ezo, m Matsumae, r Ryukyu,
# q prefectures, o colonies and leased land, v Manchukuo, u under the United States.
STATUSES = dict(w=('#c9744f', 'Yamato kings and their allies (approximate)', 'Könige von Yamato und Verbündete (ungefähr)'), p=('#d2954a', 'Provinces of the state', 'Provinzen des Staates'),
                e=('#a9a08c', 'Emishi and Hayato, beyond the state', 'Emishi und Hayato, außerhalb des Staates'), a=('#8fa77b', 'Ezo, land of the Ainu', 'Ezo, Land der Ainu'),
                m=('#5f8f7b', 'Matsumae domain', 'Fürstentum Matsumae'), r=('#6f8fc4', 'Ryukyu Kingdom', 'Königreich Ryūkyū'), q=('#d4776a', 'Prefectures of Japan', 'Präfekturen Japans'),
                o=('#a58bc9', 'Colonies, mandate and leased land', 'Kolonien, Mandat und Pachtgebiet'), v=('#c7b3d6', 'Manchukuo, state under Japanese control', 'Mandschukuo, von Japan beherrschter Staat'),
                u=('#7fa3a8', 'Under United States administration', 'Unter Verwaltung der USA'))
PERIODS = [
    (-14000, -901, 'Jōmon', 'Jōmon-Zeit', 137.5, 38, 14), (-900, 249, 'Yayoi', 'Yayoi-Zeit', 134.5, 35, 17), (250, 592, 'Burial mounds', 'Hügelgräberzeit (Kofun)', 135.5, 35.2, 22),
    (593, 709, 'Asuka', 'Asuka-Zeit', 134.5, 35, 17), (710, 793, 'Nara', 'Nara-Zeit', 136.5, 35.5, 15), (794, 1184, 'Heian', 'Heian-Zeit', 137, 36, 14),
    (1185, 1333, 'Kamakura', 'Kamakura-Zeit', 136.5, 35.8, 14), (1334, 1466, 'Two courts and Muromachi', 'Zwei Höfe und Muromachi', 136, 35.3, 15), (1467, 1602, 'Warring provinces', 'Zeit der streitenden Reiche', 136, 35.3, 16),
    (1603, 1867, 'Edo', 'Edo-Zeit', 137, 36.5, 12), (1868, 1911, 'Meiji', 'Meiji-Zeit', 135.5, 38, 8), (1912, 1945, 'Empire and war', 'Kaiserreich und Krieg', 133, 38, 7), (1946, 2026, 'Since the war', 'Seit dem Krieg', 137, 36.5, 11)]
SHOGUN_PERIODS = [
    (1185, 1221, 'Yoritomo and the Hōjō', 'Yoritomo und die Hōjō', 136.5, 35.8, 14), (1222, 1333, 'Regents of Kamakura', 'Regenten von Kamakura', 136, 35.6, 14), (1334, 1392, 'Two courts', 'Zwei Höfe', 135.5, 35, 17),
    (1393, 1466, 'Ashikaga shoguns', 'Ashikaga-Shōgune', 136, 35.4, 15), (1467, 1477, 'Ōnin War', 'Ōnin-Krieg', 135.5, 35, 20), (1478, 1545, 'Warring provinces', 'Streitende Reiche', 136, 35.4, 16),
    (1546, 1567, 'Shingen and Kenshin', 'Shingen und Kenshin', 137.5, 36, 22), (1568, 1582, 'Nobunaga', 'Nobunaga', 136.5, 35.4, 22), (1583, 1598, 'Hideyoshi', 'Hideyoshi', 135.5, 35.2, 15),
    (1599, 1602, 'Sekigahara', 'Sekigahara', 136, 35.4, 18), (1603, 1852, 'Tokugawa peace', 'Frieden der Tokugawa', 137, 36, 14), (1853, 1869, 'End of the shoguns', 'Ende der Shōgune', 137.5, 37, 12)]
# Kinds of monuments: names, usual start, name of a single one, usual end or 0. Their order gives the colour in kingdomMap.js.
KINDS = [
    ('Burial mounds', 'Hügelgräber', 250, 'Burial mound', 'Hügelgrab', 700), ('Shell middens', 'Muschelhaufen', -8000, 'Shell midden', 'Muschelhaufen', 300),
    ('Finds and settlements', 'Funde und Siedlungen', -14000, 'Archaeological site', 'Archäologische Fundstätte', 0), ('Keyhole tombs', 'Schlüssellochgräber', 250, 'Keyhole-shaped tomb', 'Schlüssellochförmiges Hügelgrab', 600),
    ('Castles', 'Burgen', 1330, 'Castle or its site', 'Burg oder Burgstelle', 0), ('Post stations', 'Poststationen', 1601, 'Post station', 'Poststation', 1870),
    ('Shinto shrines', 'Shintō-Schreine', 600, 'Shinto shrine', 'Shintō-Schrein', 0), ('Buddhist temples', 'Buddhistische Tempel', 600, 'Buddhist temple', 'Buddhistischer Tempel', 0)]


def natural(name, keep):
    r = shapefile.Reader(str(source / f'{name}.zip'), encoding='utf-8')
    return [(x.record, shape(x.shape.__geo_interface__).buffer(0)) for x in r.iterShapeRecords() if keep(x.record)]


def shorelines(window, level='1', least=.05):
    folder = source / 'g/mpl_toolkits/basemap_data'
    raw = np.memmap(folder / 'gshhs_f.dat', '<f4', 'r').reshape(-1, 2)
    for text in open(folder / 'gshhsmeta_f.dat'):
        kind, area, count, south, north, start = text.split()[:6]
        if kind != level or float(area) < least or float(north) < window.bounds[1] or float(south) > window.bounds[3]: continue
        at = int(start) // 8
        p = np.array(raw[at:at + int(count)], float)
        if p[:, 0].max() < window.bounds[0] or p[:, 0].min() > window.bounds[2]: continue
        yield shapely.make_valid(Polygon(p)) & window


def pieces(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]


def solid(g):
    """Only the areas, because touching borders leave points and lines behind."""
    return unary_union([p for q in getattr(g, 'geoms', [g]) for p in pieces(q)])


def collect():
    parts, matched = defaultdict(list), defaultdict(set)
    for r in pq.read_table(source / 'jp-div.parquet', columns=['region', 'subtype', 'class', 'names', 'geometry']).to_pylist():
        if r['subtype'] != 'county' or r['class'] != 'land' or not r['region']: continue
        number, name, s = int(r['region'][3:]), r['names']['primary'], shapely.from_wkb(r['geometry']).buffer(0)
        x, y = s.centroid.coords[0]
        other, exceptions = PROVINCES[number]
        province = next((p for p, names in exceptions.items() if name in names.split('|')), other)
        if province != other: matched[number].add(name)
        # Places of the same name in one prefecture, and the islands of Tokyo.
        if number == 1 and name in ('Esashi', 'Fukushima') and y > 42.5: province = 'ezo'
        if number == 21 and name == 'Shirakawa': province = 'hida' if x < 137 else 'mino'
        if number == 34 and name == 'Fuchu': province = 'aki' if x < 132.9 else 'bingo'
        if number == 13 and y < 35: province = 'ogasawara' if y < 28 or x > 141 else 'izu'
        parts[f'{province}.{number}'].append(s)
    for number, (_, exceptions) in PROVINCES.items():
        missing = {n for names in exceptions.values() for n in names.split('|')} - matched[number]
        if missing: print('not found in', PREFECTURES[number - 1], missing)
    return {u: unary_union(p) for u, p in parts.items()}


def cells(units, land):
    """Units widened to the shore of the relief, without gaps or overlaps between them."""
    units, found = {u: s.simplify(.0003).buffer(0) for u, s in units.items()}, {}
    keys = list(units)
    tree = shapely.STRtree(list(units.values()))
    for u, s in units.items():
        near = [keys[i] for i in tree.query(s.buffer(.06)) if keys[i] != u]
        others = unary_union([units[n].buffer(.0004, quad_segs=1) for n in near] + [found[n] for n in near if n in found])
        wide = (s.simplify(.001).buffer(.03, quad_segs=2) - others) | s
        found[u] = wide - unary_union([found[n] for n in near if n in found])
    found = {u: solid(s & land) for u, s in found.items()}
    # Lakes and new land go to the unit with the longest common shore.
    owners, shapes = zip(*((u, p) for u, s in found.items() for p in pieces(s)))
    tree, extra = shapely.STRtree(shapes), defaultdict(list)
    for p in pieces(solid(land - unary_union(shapes))):
        edge, shore = p.buffer(.001, quad_segs=1), defaultdict(float)
        for i in tree.query(edge, predicate='intersects'): shore[owners[i]] += edge.intersection(shapes[i]).area
        if shore: extra[max(shore, key=shore.get)].append(p); continue
        i = tree.nearest(p.representative_point())
        if shapes[i].distance(p) < .15: extra[owners[i]].append(p)
    found = {u: unary_union([s, *extra[u]]) for u, s in found.items()}
    return {u: solid(shapely.set_precision(s, 1e-5)) for u, s in found.items()}


def pack(points, unit):
    row, last = [], (0, 0)
    for x, y, *_ in points:
        p = (round(x * unit), round(y * unit))
        if row and p == last: continue
        row += [p[0] - last[0], p[1] - last[1]]; last = p
    return row


def layer(arcs, units, index, tolerance, unit):
    drawn = [a.simplify(tolerance, preserve_topology=False) for a in arcs]
    whole = [(k, p) for k, s in units.items() for p in pieces(s)]
    areas = [p for p in polygonize(unary_union([a for a in drawn if a.length])) if p.area > tolerance ** 2 * 4]
    hit = dict(zip(*shapely.STRtree([p for _, p in whole]).query([p.representative_point() for p in areas], predicate='within')))
    rows, owner = [[] for _ in index], defaultdict(set)
    for i, p in enumerate(areas):
        if i not in hit: continue
        key = whole[hit[i]][0]
        for ring in (p.exterior, *p.interiors):
            c = list(ring.coords)
            rows[index[key]].append(pack(c, unit))
            for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(key)
    # A stretch between two units is a border, one with a single unit is a shore.
    shared = defaultdict(list)
    for stretch, keys in owner.items():
        if len(keys) == 2: shared[tuple(sorted(keys, key=index.get))].append(stretch)
    borders = []
    for (a, b), stretches in sorted(shared.items(), key=lambda s: (index[s[0][0]], index[s[0][1]])):
        s = linemerge(stretches)
        borders += [[index[a], index[b], *pack(l.coords, unit)] for l in getattr(s, 'geoms', [s])]
    return rows, borders


print('land')
window = box(122.5, 23.8, 146.2, 45.8)
land = unary_union(list(shorelines(window)))
shapely.prepare(land)
print('units', flush=True)
units = cells(collect(), land - box(145.1, 43.65, 146.2, 45.8) - box(141.7, 45.6, 146.2, 45.8))

# Lands beyond the main islands. Karafuto is cut at 50° N. The edge of Manchukuo is drawn by hand.
north = list(shorelines(box(141, 43, 157, 55)))
south = lambda p: p.centroid.x < 149.6 and p.centroid.y < 45.6 or p.centroid.x < 147.3 and p.centroid.y < 44.6
kurils = [q for p in north for q in pieces(p) if q.centroid.x > 145.3 and q.centroid.y < 51 and q.centroid.x < 156.9 and q.area > .0008]
kurils = [p for p in kurils if not any(p.distance(s) < .001 for s in units.values())]
units['etorofu'] = unary_union([p for p in kurils if south(p)])
units['kurils'] = unary_union([p for p in kurils if not south(p)])
units['karafuto'] = unary_union([q for p in north for q in pieces(p) if 141.5 < q.centroid.x < 145.2 and q.centroid.y > 45.9]) & box(141, 45, 146, 50)
units['taiwan'] = unary_union([q for p in shorelines(box(119.2, 21.8, 122.2, 25.4)) for q in pieces(p) if q.area > .0008 and q.centroid.x > 119.25 and not (q.centroid.y > 24.2 and q.centroid.x < 120.1)])
korea = unary_union([s for r, s in natural('ne_10m_admin_0_countries', lambda r: r['ADM0_A3'] in ('KOR', 'PRK'))])
east = Polygon([(115.4, 47.6), (115.4, 50), (119, 54), (136, 54), (136, 39.7), (124, 39), (122, 38.5), (120, 39.6), (119.83, 40), (119.2, 40.2), (118, 40.45), (117.2, 40.7), (116.6, 41), (116, 41.9), (116.7, 42.9), (118.3, 44), (119, 45.2), (119.6, 46.4), (118.5, 46.7), (116.5, 46.3)])
china = unary_union([s for r, s in natural('ne_10m_admin_1_states_provinces', lambda r: r['adm0_a3'] == 'CHN' and r['name'] in ('Heilongjiang', 'Jilin', 'Liaoning', 'Inner Mongol', 'Hebei'))])
lease = Polygon([(121, 38.5), (121, 39.2), (121.65, 39.33), (122.5, 39.55), (122.9, 39.2), (122.9, 38.5)])
units['korea'] = korea
units['kwantung'] = solid(china & lease)
units['manchukuo'] = solid((china & east) - lease - korea)
index = {u: i for i, u in enumerate(units)}
print(len(units), 'units', flush=True)

arcs = list(linemerge(unary_union([s.boundary for s in units.values()])).geoms)
coarse, fine = layer(arcs, units, index, .006, 1000), layer(arcs, units, index, .0012, 10000)


def parts(name):
    """All units of a province, or of one of its parts, in every prefecture."""
    found = [u for u in units if u == name or u.split('.')[0] == name or re.fullmatch(re.escape(name) + r'(-[a-z])?', u.split('.')[0]) and not (name == 'awa' and u.startswith('awa-s'))]
    assert found, name
    return found


rough = {u: max(pieces(s), key=lambda p: p.area).simplify(.01).buffer(.01, quad_segs=1) for u, s in units.items()}


def middle(names):
    """Where the name of a land has most room."""
    whole = unary_union([rough[u] for u in names]).simplify(.02)
    circle = shapely.maximum_inscribed_circle(Polygon(max(pieces(whole), key=lambda p: p.area).exterior), .05)
    return [round(v, 2) for v in circle.coords[0]]


def title(name): return NAMES.get(name) or LONG.get(name.capitalize(), name.capitalize())


def row(first, last, status, provinces, en, de=None):
    names = [u for p in provinces for u in parts(p)]
    return [first, last, status, [index[u] for u in names], en, de or en, *(middle(names) if en else (0, 0))]


# Japan: the lands of the Yamato kings, provinces from 701 to 1871, then prefectures. Taiga 724, Isawa 802 and the fall of the
# Northern Fujiwara mark the steps of the state to the north. Before 702 the south of Kyushu was not under the court.
STATE = [p for p in MAIN if p not in ('satsuma', 'osumi')]
japan = [
    row(250, 399, 'w', 'yamato kawachi izumi settsu yamashiro omi harima bizen bitchu tanba iga ise'.split(), 'Yamato', 'Yamato'),
    row(400, 700, 'w', [p for p in STATE if p != 'sado'] + ['mutsu-s', 'mutsu-h', 'mutsu-a'], 'Yamato', 'Yamato'),
    row(400, 700, 'e', ['satsuma', 'osumi'], 'Hayato'), row(400, 700, 'e', ['mutsu-m', 'mutsu-i', 'mutsu-n', 'mutsu-t', 'dewa'], 'Emishi'),
    row(701, 801, 'e', ['mutsu-i', 'mutsu-n', 'mutsu-t', 'dewa-n'], 'Emishi'), row(802, 1188, 'e', ['mutsu-n', 'mutsu-t', 'dewa-n'], 'Emishi (north of the forts)', 'Emishi (nördlich der Festungen)'),
    row(701, 711, 'p', ['echigo', 'dewa-s', 'dewa-m', 'dewa-y', 'dewa-a'], 'Echigo'), row(712, 1188, 'p', ['dewa-s', 'dewa-m', 'dewa-y', 'dewa-a'], 'Dewa'),
    row(712, 1871, 'p', ['echigo'], 'Echigo'), row(701, 801, 'p', ['mutsu-s', 'mutsu-a', 'mutsu-h', 'mutsu-m'], 'Mutsu'),
    row(802, 1188, 'p', ['mutsu-s', 'mutsu-a', 'mutsu-h', 'mutsu-m', 'mutsu-i'], 'Mutsu'), row(1189, 1871, 'p', ['mutsu'], 'Mutsu'), row(1189, 1871, 'p', ['dewa'], 'Dewa'),
    row(1200, 1868, 'a', ['ezo'], 'Ezo'), row(1200, 1603, 'a', ['matsumae'], ''), row(1604, 1868, 'm', ['matsumae'], 'Matsumae'),
    row(1429, 1610, 'r', ['okinawa', 'amami'], 'Ryukyu Kingdom', 'Königreich Ryūkyū'), row(1611, 1878, 'r', ['okinawa'], 'Ryukyu Kingdom', 'Königreich Ryūkyū'), row(1611, 1871, 'p', ['amami'], ''),
    row(1855, 1868, 'p', ['etorofu'], ''), row(1869, 1874, 'q', ['etorofu'], ''), row(1875, 1945, 'q', ['etorofu', 'kurils'], 'Kuril Islands', 'Kurilen'), row(1876, 1945, 'q', ['ogasawara'], ''),
    row(1946, 1967, 'u', ['ogasawara'], ''), row(1968, 9999, 'q', ['ogasawara'], ''),
    row(1895, 1945, 'o', ['taiwan'], 'Taiwan'), row(1905, 1945, 'o', ['karafuto'], 'Karafuto'), row(1905, 1945, 'o', ['kwantung'], 'Kwantung'), row(1910, 1945, 'o', ['korea'], 'Chōsen (Korea)'),
    row(1932, 1945, 'v', ['manchukuo'], 'Manchukuo', 'Mandschukuo'),
]
for p in MAIN:
    if p == 'echigo': continue
    start = YOUNG[p][1] if p in YOUNG else 701
    japan.append(row(start, 1871, 'p', [p], title(p)))
for old in {o for o, _ in YOUNG.values()}:
    # Before its younger neighbours were cut off, a province was larger.
    japan = [r for r in japan if not (r[2] == 'p' and r[4] == title(old) and r[0] == 701)]
    steps = sorted({701, 1872, *(y for o, y in YOUNG.values() if o == old)})
    for a, b in zip(steps, steps[1:]): japan.append(row(a, b - 1, 'p', [old, *(p for p, (o, y) in YOUNG.items() if o == old and y > a)], title(old)))
for number, name in enumerate(PREFECTURES, 1):
    own = [u for u in units if u.endswith(f'.{number}') and u.split('.')[0] not in ('ogasawara', 'amami')]
    spans = [(1869, 9999)] if number == 1 else [(1879, 1945), (1972, 9999)] if number == 47 else [(1872, 9999)]
    for a, b in spans: japan.append([a, b, 'q', [index[u] for u in own], name, GERMAN.get(name, name), *middle(own)])
okinawa = [u for u in units if u.startswith('okinawa')]
japan += [[1946, 1971, 'u', [index[u] for u in okinawa], 'Okinawa', 'Okinawa', *middle(okinawa)], row(1872, 1945, 'q', ['amami'], ''), row(1946, 1953, 'u', ['amami'], ''), row(1954, 9999, 'q', ['amami'], '')]

# The shoguns: which house held which provinces, from data/shogun-lands.txt.
statuses, shogun, span = {}, [], None
for number, text in enumerate(open(root / 'data/shogun-lands.txt', encoding='utf-8'), 1):
    text = text.split('#')[0].strip() if not re.search('#[0-9a-f]{6}', text) else text.strip()
    if not text: continue
    head, *rest = [t.strip() for t in text.split('|')]
    if head.startswith('colour '): statuses[head[7:]] = rest
    elif re.fullmatch(r'\d+-\d+', head): span = [int(y) for y in head.split('-')]
    else:
        provinces, *names = rest
        assert head in statuses, (number, head)
        shogun.append(row(*span, head, provinces.split(), *(names or [''])))
for name, rows in ('japan', japan), ('shogun', shogun):
    for year in {r[0] for r in rows}:
        now = [u for r in rows if r[0] <= year <= r[1] for u in r[3]]
        twice = {list(units)[u] for u in now if now.count(u) > 1}
        if twice: raise SystemExit(f'{name} {year}: {twice} belong to two lands')
        if name == 'shogun':
            free = {u for u in units if index[u] not in now} - {'korea', 'kwantung', 'manchukuo', 'taiwan', 'karafuto', 'kurils', 'etorofu', 'ogasawara.13'}
            if free: print(name, year, 'without owner:', sorted(free))

print('water', flush=True)
table = pq.read_table(source / 'ov-water.parquet')
rivers, lakes = defaultdict(list), []
for data, names, kind in zip(*(table.column(c).to_pylist() for c in ('geometry', 'names', 'class'))):
    g = shapely.from_wkb(data)
    if kind == 'river' and 'Line' in g.geom_type and names and names.get('primary'): rivers[names['primary']] += getattr(g, 'geoms', [g])
    # Reservoirs are younger than most of the map.
    elif kind in ('lake', 'water') and g.geom_type == 'Polygon' and g.area > .0001 and land.contains(g.centroid): lakes.append(g)


# The course of a river through a lake is a line of the data only.
still = unary_union(lakes)


def streams(tolerance, unit, least):
    found = []
    for lines in rivers.values():
        lines = [part for l in lines for part in getattr(l.difference(still), 'geoms', [l.difference(still)]) if not part.is_empty]
        if not lines: continue
        s = linemerge(lines) if len(lines) > 1 else lines[0]
        found += [pack(l.simplify(tolerance).coords, unit) for l in getattr(s, 'geoms', [s]) if l.length > least]
    return found


def ponds(tolerance, unit, least): return [pack(p.simplify(tolerance).exterior.coords, unit) for p in lakes if p.area > least]


# Towns and sites, see the head of the file.
towns, sites = [], []
for text in open(root / 'data/japan-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [t.strip() for t in text.split('|')]
    kind, rank, years = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d*))?', years).groups()
    into = [int(first), int(last or 9999), *map(float, at.split(',')), *names]
    if kind == 't': towns.append([int(rank), *into])
    else: sites.append([kind, int(rank), *into])

print('monuments')
best = {}
def point(r): return [float(v) for v in r['c'][6:-1].split()]
def gather(file, kind):
    for r in json.load(open(source / f'wd-{file}.json')):
        x, y = point(r)
        k = kind(r) if callable(kind) else kind
        if not (122.5 < x < 146 and 24 < y < 45.7) or r['i'] in best and best[r['i']][0] >= k: continue
        best[r['i']] = (k, x, y, r.get('en', ''))
gather('site', lambda r: 1 if r['t'].endswith('Q1152199') else 2)
gather('kofun', lambda r: 3 if '前方後' in r.get('t', '') else 0)
gather('station', 5)
gather('temple', lambda r: 6 if r['t'].endswith('Q845945') else 7)
gather('famous', lambda r: 6 if r['t'].endswith('Q845945') else 7)
gather('castle', 4)


grid, named = defaultdict(list), []
for kind, x, y, name in sorted(best.values()):
    grid[kind, int(x * 4), int(y * 4)].append((x, y))
    if kind > 2 and name and not re.match(r'Q\d+$', name): named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:5], k[2], k[5]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)


def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    file = root / 'public' / f'{name}.json'
    file.parent.mkdir(exist_ok=True)
    file.write_text(text, encoding='utf-8')
    print(name, len(text) // 1000, 'kB,', len(gzip.compress(text.encode())) // 1000, 'kB compressed')


# The defence wall along Hakata Bay against the Mongols, and the water fort before Dazaifu. Approximate courses.
WALLS = [(1276, [(130.21, 33.587), (130.245, 33.59), (130.29, 33.585), (130.325, 33.582), (130.352, 33.588), (130.375, 33.593), (130.40, 33.601), (130.42, 33.615), (130.43, 33.64)]),
         (664, [(130.5035, 33.5195), (130.5115, 33.5125)])]
shared = dict(units=list(index), areas=coarse[0], borders=coarse[1], posts=[], rings=[], lakes=ponds(.002, 1000, .002))
walls = [[first, *pack(p, 10000)] for first, p in WALLS]
save('japan/map', dict(shared, stages=1, statuses=STATUSES, periods=PERIODS, rows=japan, towns=towns, sites=sites, walls=walls))
save('japan/detail', dict(areas=fine[0], borders=fine[1], rivers=streams(.0008, 10000, .06), lakes=ponds(.0004, 10000, .0002)))
save('japan/monuments', monuments)
save('shogun/map', dict(shared, stages=1, statuses=statuses, periods=SHOGUN_PERIODS, rows=shogun, walls=walls[:1],
                        towns=[t for t in towns if t[1] <= 1868 and t[2] >= 1185], sites=[s for s in sites if s[2] <= 1868 and s[3] >= 1185]))
