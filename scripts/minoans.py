"""Build the map of the Minoan world and its neighbours in the Aegean from 3000 to 1100 BCE.

Usage: python3 scripts/minoans.py LAND_GEOJSON   (needs Shapely 2.1)

LAND_GEOJSON is ne_10m_land.geojson from https://github.com/nvkelso/natural-earth-vector
(Natural Earth, public domain).

Places and their years were listed by hand, most positions come from Pleiades. The tints show cultures, not
states: nobody drew borders in the Bronze Age. On the mainland they fade between outlines drawn by hand, on
islands they follow the coast. Points count from the one before, in 1/1000 of a degree (detail: 1/10000), as
in rome.py.
"""
import json, sys
from pathlib import Path
import shapely, shapely.affinity
from shapely.geometry import Point, Polygon, box, shape
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

out = Path(__file__).parent.parent / 'public/minoans'
out.mkdir(exist_ok=True)
land = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(sys.argv[1]))['features']]) & box(18, 33, 32, 42)

# Kind (p palace, t town, v villa, s sanctuary or cave, n tombs, f citadel or palace of Mycenaean Greece, o other town),
# rank, position, first and last year on the map (~ for approximate), English and German name.
sites = '''
p 0 25.1631 35.298 -1950 -1200 Knossos
p 0 24.8144 35.0512 -1950 -1100 Phaistos
p 0 25.4925 35.2933 -1900 -1200 Malia
p 0 26.2611 35.0981 -1900 -1200 Zakros
p 1 25.2458 35.1744 -1700 -1450 Galatas
p 1 26.115 35.1975 -1900 -1200 Petras
p 1 25.7927 35.1093 -1800 -1200 Gournia
p 1 24.0187 35.5158 -2600 -1150 Kydonia · Chania
t 0 25.4036 36.3514 -3000 -1600 Akrotiri
t 1 24.505 36.7552 -2600 -1100 Phylakopi
t 1 24.327 37.668 -3000 -1100 Ayia Irini~Agia Irini
t 1 26.2755 35.1952 -2600 -1200 Palaikastro
t 1 24.7608 35.0132 -1900 -1200 Kommos
t 2 25.9065 35.1866 -2900 -1200 Mochlos
t 2 25.864 35.1856 -2900 -1450 Pseira
t 2 25.6092 35.0068 -2600 -2170 Myrtos
t 2 25.8114 35.0822 -2600 -1200 Vasiliki
t 2 25.4705 35.2176 -1200 -1000 Karphi
t 2 25.8581 35.11 -1200 -1000 Kavousi
t 2 25.2 35.32 -1900 -1200 Amnisos
t 2 24.668 35.225 -1900 -1700 Monastiraki
t 1 23.063 36.225 -2300 -1450 Kastri
t 1 28.16 36.412 -1700 -1200 Trianda
t 1 27.288 36.893 -1700 -1100 Serraglio · Kos
t 0 27.274 37.5287 -1900 -1100 Miletus~Milet
t 2 27.5849 37.2792 -1700 -1100 Iasos
t 2 24.9342 37.4907 -2500 -2200 Kastri (Syros)
t 1 25.3785 37.1075 -2900 -1100 Grotta
t 2 25.6042 36.8881 -2750 -2300 Dhaskalio
v 1 24.793 35.0593 -1650 -1200 Hagia Triada
v 1 25.0207 35.298 -1700 -1200 Tylissos
v 2 25.1574 35.1908 -1600 -1450 Vathypetro
v 1 25.1599 35.2363 -1900 -1200 Archanes
v 1 24.8871 35.2488 -1700 -1450 Zominthos
v 2 25.2555 35.3325 -1600 -1450 Nirou Khani
v 3 26.0504 35.1665 -1700 -1450 Achladia
v 3 26.1037 35.1908 -1700 -1450 Klimataria
v 3 26.2193 35.1073 -1600 -1450 Zakros villa~Villa von Zakros
s 1 25.1409 35.2325 -2100 -1200 Juktas
s 2 25.1446 35.2555 -1800 -1700 Anemospilia
s 1 26.283 35.182 -2000 -1450 Petsofas
s 1 24.829 35.2082 -1900 -1100 Ida Cave~Ida-Höhle
s 2 24.821 35.152 -1900 -1700 Kamares Cave~Kamares-Höhle
s 1 25.445 35.1628 -1900 -1100 Psychro Cave~Höhle von Psychro
s 2 25.2667 35.15 -1700 -1450 Arkalochori Cave~Höhle von Arkalochori
s 2 25.2105 35.3184 -2000 -1100 Eileithyia Cave~Höhle der Eileithyia
s 2 25.5 35.0559 -1900 -1100 Kato Syme
s 2 25.32 35.2 -2000 -1700 Papoura
s 2 22.998 36.2584 -1700 -1450 Agios Georgios
n 2 25.0133 34.9833 -2900 -1900 Koumasa
n 2 25.1588 35.2453 -2400 -1200 Phourni
n 2 24.7869 35.0454 -1900 -1450 Kamilari
n 2 24.7999 34.9753 -3000 -1900 Moni Odigitria
n 2 24.4655 35.304 -1390 -1190 Armenoi
n 3 23.8326 35.5235 -1350 -1200 Maleme
n 1 24.9357 37.4848 -2700 -2300 Chalandriani
n 2 22.8255 37.6569 -1600 -1200 Dendra
f 0 22.7554 37.7307 -1650 -1100 Mycenae~Mykene
f 1 22.8 37.5995 -2700 -1100 Tiryns
f 1 21.695 37.0272 -1700 -1200 Pylos
f 1 23.318 38.3205 -2700 -1200 Thebes~Theben
f 1 23.7257 37.9717 -1600 -1100 Athens~Athen
f 2 22.8414 37.6498 -1700 -1150 Midea
f 2 23.1819 38.4841 -1350 -1200 Gla
f 2 22.9747 38.4933 -1700 -1200 Orchomenos
f 2 22.4535 37.0657 -1600 -1200 Menelaion
f 2 22.949 39.361 -1600 -1150 Iolkos
o 1 22.7184 37.5511 -2900 -1100 Lerna
o 1 23.4237 37.7502 -2700 -1100 Kolonna
o 1 26.2387 39.9574 -2950 -1100 Troy~Troja
o 1 27.367 37.949 -1650 -1100 Ephesus · Apasa~Ephesos · Apasa
o 1 34.6167 40.0194 -1650 -1180 Hattusa
o 1 35.785 35.602 -2000 -1185 Ugarit
o 1 35.646 34.121 -3000 -1100 Byblos
o 2 35.139 33.009 -1800 -1600 Tel Kabri
o 2 36.385 36.238 -2000 -1190 Alalakh
o 1 33.901 35.163 -1700 -1100 Enkomi
o 0 31.824 30.786 -1850 -1100 Avaris~Auaris
o 1 31.255 29.85 -3000 -1100 Memphis
o 1 32.64 25.7 -2100 -1100 Thebes~Theben
o 2 27.27 31.37 -1400 -1200 Marsa Matruh
o 2 40.888 34.552 -2900 -1760 Mari
'''
# Events of data/chronology-minoans.txt whose text also describes a place on its card.
stories = {
    'Knossos': 'The great new palace of Knossos', 'Phaistos': 'The first palaces are destroyed', 'Malia': 'The craftsmen’s quarter of Malia burns', 'Zakros': 'The palace of Zakros is found',
    'Petras': 'The archive of Petras burns', 'Gournia': 'The town of Gournia', 'Kydonia · Chania': 'Fire at Kydonia', 'Akrotiri': 'The wall paintings of Akrotiri', 'Phylakopi': 'Flying fish on a wall at Phylakopi',
    'Ayia Irini': 'Great clay figures of women on Kea', 'Palaikastro': 'An ivory god is smashed at Palaikastro', 'Kommos': 'Ship sheds in the harbour of Kommos', 'Mochlos': 'Jewellery and stone vases in the tombs of Mochlos',
    'Myrtos': 'Village on the hill at Myrtos', 'Vasiliki': 'Large houses burn at Vasiliki', 'Karphi': 'Refuge on the peak of Karphi', 'Kastri': 'Cretans on Cythera', 'Trianda': 'A Cretan style town on Rhodes',
    'Miletus': 'Minoans at Miletus', 'Hagia Triada': 'Accounts in Linear A at Hagia Triada', 'Zominthos': 'A great house on Mount Ida', 'Anemospilia': 'A shrine collapses at Anemospilia', 'Petsofas': 'Mountain sanctuaries on Crete',
    'Arkalochori Cave': 'Swords and axes in the cave of Arkalochori', 'Papoura': 'Stone rings on Papoura Hill', 'Koumasa': 'Round tombs in the Mesara', 'Chalandriani': 'More than 600 graves at Chalandriani',
    'Mycenae': 'Gold in the shaft graves of Mycenae', 'Pylos': 'The palace of Pylos burns', 'Tiryns': 'Fires strike Tiryns and other strongholds', 'Lerna': 'The House of the Tiles burns at Lerna', 'Tel Kabri': 'Aegean painters at Tel Kabri',
}
labels = [
    (0, 'Crete', 'Kreta', 24.55, 35.32, -3000, -1100), (0, 'Cyclades', 'Kykladen', 25.05, 36.98, -3000, -1100),
    (0, 'Mycenaean Greece', 'Mykenisches Griechenland', 22.2, 37.95, -1600, -1100), (0, 'Arzawa', 'Arzawa', 28.3, 38.35, -1650, -1200),
    (0, 'Hittites', 'Hethiter', 33.6, 39.4, -1650, -1180), (0, 'Lukka', 'Lukka', 29.8, 36.75, -1500, -1180),
    (0, 'Alashiya · Cyprus', 'Alaschija · Zypern', 32.95, 35.0, -1900, -1100), (0, 'Cyprus', 'Zypern', 32.95, 35.0, -3000, -1901),
    (0, 'Egypt', 'Ägypten', 30.7, 28.7, -3000, -1100), (0, 'Canaan', 'Kanaan', 35.35, 32.2, -2000, -1100),
    (1, 'Mesara', 'Mesara', 24.93, 35.06, -3000, -1100), (1, 'Lasithi', 'Lasithi', 25.47, 35.18, -3000, -1100), (1, 'Argolid', 'Argolis', 22.65, 37.66, -3000, -1100),
    (1, 'Messenia', 'Messenien', 21.95, 37.2, -3000, -1100), (1, 'Boeotia', 'Böotien', 23.1, 38.4, -3000, -1100),
]
P = Polygon
crete = land & box(23.2, 34.7, 26.45, 35.75)
islands = land & P([(24.15, 37.75), (24.2, 36.5), (25.1, 36.25), (26.2, 36.3), (26.15, 37.2), (25.5, 37.68), (24.7, 38.02), (24.55, 37.98), (24.75, 37.85)])
greece = land & P([(21, 38.3), (20.95, 38.75), (21.5, 38.95), (22.1, 39.15), (22.3, 39.65), (22.75, 39.62), (23.45, 39.25), (24.7, 38.1), (24.12, 37.95), (24.12, 37.55), (23.6, 36.9), (23.25, 36.38), (21.4, 36.38), (20.3, 37.6), (20.25, 38.5), (20.7, 38.45)])
# Round the corners of the outline on the mainland, but keep the coast.
greece = greece.buffer(-.15).buffer(.3).buffer(-.15) & land
ends = lambda *names: unary_union([land & b for b in names])
cythera, rhodes, kos, karpathos = box(22.85, 36.1, 23.15, 36.4), box(27.6, 35.8, 28.35, 36.5), box(26.88, 36.6, 27.4, 36.95), box(26.8, 35.25, 27.3, 35.95)
belt = lambda x, y, r: shapely.affinity.scale(Point(x, y).buffer(r), 1.25, 1, origin=(x, y)) & land
milesia = belt(27.27, 37.53, .17)
cultures = [
    ('m', -3000, -1451, crete), ('y', -1450, -1100, crete),
    ('c', -3000, -1701, islands), ('i', -1700, -1451, islands), ('y', -1450, -1100, islands),
    ('m', -2300, -1451, ends(cythera)), ('i', -1700, -1451, ends(rhodes, kos, karpathos)), ('i', -1900, -1451, milesia | belt(27.585, 37.28, .1)),
    ('y', -1450, -1100, ends(cythera, rhodes, kos, karpathos) | milesia | belt(27.585, 37.28, .1)),
    ('h', -3000, -1601, greece), ('y', -1600, -1100, greece),
]

events = {}
for line in (out.parent.parent / 'data/chronology-minoans.txt').read_text().splitlines():
    if line[0] != '#':
        head, en, de, text, german, _, url = line.split('|')
        events[en] = [text, german, url, int(head.split()[0].strip('~')), en, de]
places = []
for line in sites.strip().splitlines():
    kind, rank, x, y, first, last, name = line.split(' ', 6)
    names = [*name.split('~'), name][:2] if '~' in name else [name, name]
    places.append([kind, int(rank), float(x), float(y), int(first), int(last), *names, *([events[stories.pop(names[0])]] if names[0] in stories else [])])
assert not stories, stories
assert len({(p[6], p[2]) for p in places}) == len(places)
# Pseira and the islets of Dhaskalio and Mochlos are too small for the coast of Natural Earth.
for p in places:
    here = Point(p[2], p[3])
    if box(18.1, 33.1, 31.9, 41.9).covers(here): assert land.distance(here) < (.05 if p[6] in ("Pseira", "Dhaskalio", "Mochlos") else .02), p

def rings(area, unit, tolerance, least):
    found = []
    area = area.simplify(tolerance)
    for part in getattr(area, 'geoms', [area]):
        if part.geom_type != 'Polygon' or part.area < least: continue
        part = orient(part)
        for ring in (part.exterior, *part.interiors):
            flat, x, y = [], 0, 0
            for a, b in ring.coords:
                p, q = round(a * unit), round(b * unit)
                if flat and p == x and q == y: continue
                flat += [p - x, q - y]
                x, y = p, q
            if len(flat) > 6: found.append(flat)
    return found

for name, unit, tolerance, least in (('map', 1000, .006, 1e-4), ('detail', 10000, .0008, 2e-6)):
    data = {'shapes': [[kind, first, last, rings(area, unit, tolerance, least)] for kind, first, last, area in cultures]}
    if name == 'map': data |= {'places': places, 'labels': labels}
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')
