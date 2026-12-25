"""Build the map of the Phoenicians, Greeks and Carthage from 1100 to 146 BCE.

Usage: python3 scripts/phoenicia.py SOURCES   (needs Shapely 2.1)

SOURCES holds ne_10m_land.geojson from https://github.com/nvkelso/natural-earth-vector (Natural Earth,
public domain) and ne_10m_rivers_lake_centerlines.geojson.

Towns, their mother cities and years were listed by hand. The tinted coast is a belt around each
town, not a border. The lands of Carthage and Rome are outlined by hand. Belts and lands end at the
rivers and ridges next to these outlines, which is approximate too. Points count from the one
before, in 1/1000 of a degree (detail: 1/10000), as in rome.py.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path
import shapely, shapely.affinity
from shapely.geometry import MultiPoint, Point, Polygon, box, shape
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from course import course

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/phoenicia'
out.mkdir(exist_ok=True)
FIRST = -1200
land = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(source / 'ne_10m_land.geojson'))['features']]) & box(-12, 28, 45, 49)

# Kind (p Phoenician or Punic, g Greek, o other), rank, position, year of foundation (0 for older towns,
# ~ for approximate or debated), English and German name, mother city in both languages, and the
# year of its end where it matters for the map.
towns = '''
p 0 35.195 33.27 0 Tyre~Tyros
p 1 35.371 33.563 0 Sidon
p 1 35.646 34.121 0 Byblos
p 2 35.858 34.856 0 Arwad
p 3 35.505 33.9 0 Berytus~Berytos
p 3 35.295 33.457 0 Sarepta
p 2 35.07 32.923 0 Akko
p 1 33.63 34.917 ~-840 Kition|Tyre~Tyros
p 0 10.323 36.853 ~-814 Carthage~Karthago|Tyre~Tyros
p 1 10.062 37.057 ~-825 Utica|Tyre~Tyros
p 0 -6.294 36.53 ~-820 Gadir|Tyre~Tyros
p 2 -6.95 37.257 ~-870 Onoba · Huelva
p 1 -4.418 36.72 ~-600 Malaka
p 2 -3.69 36.734 ~-750 Sexi
p 3 -3.02 36.75 ~-750 Abdera
p 1 1.437 38.907 ~-654 Ebusus · Ibiza|Carthage~Karthago
p 1 -6.109 35.2 ~-750 Lixus
p 2 -5.81 35.785 ~-500 Tingis
p 2 -9.786 31.496 ~-650 Mogador
p 1 12.468 37.868 ~-730 Motya~Motye||-397
p 1 13.36 38.116 ~-730 Panormus
p 3 13.53 38.093 ~-700 Solus~Soluntum
p 1 12.43 37.8 -396 Lilybaion|Motya~Motye
p 2 11.099 36.946 ~-550 Kerkouane||-255
p 1 10.64 35.825 ~-650 Hadrumetum
p 2 11.044 35.624 ~-500 Thapsus
p 1 14.29 32.638 ~-650 Leptis
p 2 13.18 32.9 ~-500 Oea
p 3 12.485 32.805 ~-500 Sabratha
p 2 7.748 36.88 ~-500 Hippo
p 3 9.87 37.275 ~-500 Hippo Diarrhytos
p 3 2.44 36.59 ~-500 Tipasa
p 3 3.06 36.785 ~-400 Icosium
p 2 2.189 36.608 ~-400 Iol
p 3 10.92 33.69 ~-400 Meninx
p 1 9.015 38.985 ~-750 Nora
p 2 8.454 39.07 ~-760 Sulci
p 1 8.441 39.874 ~-700 Tharros
p 1 9.114 39.218 ~-700 Karalis
p 1 14.403 35.886 ~-720 Melite · Malta
p 3 14.24 36.044 ~-700 Gaulos · Gozo
p 3 11.946 36.83 ~-700 Kossyra
p 0 -.99 37.6 ~-228 New Carthage~Neukarthago|Carthage~Karthago
p 2 -.48 38.35 ~-231 Akra Leuke|Carthage~Karthago
g 0 23.726 37.974 0 Athens~Athen
g 0 22.88 37.91 0 Corinth~Korinth
g 1 23.6 38.46 0 Chalkis
g 2 23.79 38.398 0 Eretria
g 1 23.344 37.996 0 Megara
g 0 22.43 37.08 0 Sparta
g 1 26.75 38.667 0 Phokaia
g 0 27.278 37.53 0 Miletos~Milet
g 1 25.478 36.364 0 Thera
g 1 28.088 36.091 0 Lindos
g 1 26.94 37.69 0 Samos
g 2 27.375 36.687 0 Knidos
g 2 22.13 38.22 0 Helike
g 1 13.885 40.755 ~-750 Pithekoussai~Pithekussai|Chalkis
g 1 14.054 40.848 ~-740 Kyme · Cumae|Chalkis
g 1 15.273 37.823 -734 Naxos|Chalkis|-403
g 0 15.29 37.06 -733 Syracuse~Syrakus|Corinth~Korinth
g 1 19.92 39.605 ~-733 Kerkyra|Corinth~Korinth
g 1 15.555 38.19 ~-730 Zankle · Messana|Kyme and Chalkis~Kyme und Chalkis
g 2 15.087 37.503 -729 Katane|Naxos
g 2 14.997 37.283 -728 Leontinoi|Naxos
g 2 15.182 37.204 -727 Megara Hyblaia|Megara
g 1 15.644 38.107 ~-720 Rhegion|Chalkis
g 1 16.49 39.72 ~-720 Sybaris|Helike|-510
g 1 17.127 39.08 ~-710 Kroton|Achaea~Achaia
g 0 17.24 40.476 -706 Taras · Tarentum~Taras · Tarent|Sparta
g 2 16.824 40.383 ~-630 Metapontion|Achaea~Achaia
g 1 14.25 37.066 -688 Gela|Rhodes and Crete~Rhodos und Kreta
g 2 16.237 38.209 ~-680 Lokroi|Lokris
g 3 14.895 37.058 -663 Akrai|Syracuse~Syrakus
g 1 13.82 37.97 -648 Himera|Zankle|-409
g 1 12.83 37.58 -628 Selinous~Selinunt|Megara Hyblaia|-250
g 3 14.83 37.05 -643 Kasmenai|Syracuse~Syrakus
g 2 14.446 36.872 -599 Kamarina|Syracuse~Syrakus
g 1 15.005 40.42 ~-600 Poseidonia · Paestum|Sybaris
g 0 13.58 37.3 -580 Akragas|Gela
g 2 14.95 38.467 ~-580 Lipara|Knidos
g 0 5.37 43.296 ~-600 Massalia|Phokaia
g 1 3.12 42.134 ~-575 Emporion|Massalia
g 2 9.512 42.103 ~-565 Alalia|Phokaia
g 1 15.155 40.16 ~-540 Elea|Phokaia
g 3 3.47 43.31 ~-525 Agathe|Massalia
g 3 7.28 43.7 ~-300 Nikaia|Massalia
g 3 7.125 43.58 ~-400 Antipolis|Massalia
g 2 16.49 39.72 -444 Thourioi|Athens~Athen
g 2 16.66 40.22 -433 Herakleia|Taras
g 2 15.292 37.852 -358 Tauromenion
g 1 19.45 41.31 ~-627 Epidamnos|Kerkyra
g 2 19.47 40.72 ~-600 Apollonia|Corinth~Korinth
g 2 20.985 39.16 ~-625 Ambrakia|Corinth~Korinth
g 3 16.18 43.065 ~-390 Issa|Syracuse~Syrakus
g 3 16.655 43.183 ~-385 Pharos|Paros
g 0 21.858 32.825 -631 Kyrene|Thera
g 2 20.9 32.5 ~-560 Barke|Kyrene
g 2 20.08 32.13 ~-580 Euhesperides|Kyrene
g 1 30.59 30.9 ~-620 Naukratis|Miletos and others~Milet und andere
g 2 24.71 40.78 ~-680 Thasos|Paros
g 2 24.98 40.93 ~-654 Abdera|Klazomenai
g 2 23.33 40.19 ~-600 Poteidaia|Corinth~Korinth
g 2 23.84 40.82 -437 Amphipolis|Athens~Athen
g 0 28.984 41.012 ~-658 Byzantion|Megara
g 2 29.03 40.985 ~-685 Kalchedon|Megara
g 2 27.87 40.39 ~-675 Kyzikos|Miletos~Milet
g 2 26.405 40.195 ~-670 Abydos|Miletos~Milet
g 2 26.69 40.345 ~-654 Lampsakos|Phokaia
g 3 27.955 40.97 ~-600 Perinthos|Samos
g 1 35.15 42.03 ~-631 Sinope|Miletos~Milet
g 1 39.72 41.005 ~-630 Trapezous~Trapezunt|Sinope
g 2 36.33 41.29 ~-564 Amisos|Miletos and Phokaia~Milet und Phokaia
g 1 31.41 41.285 ~-560 Herakleia|Megara
g 1 28.774 44.547 ~-650 Istros|Miletos~Milet
g 2 28.66 44.175 ~-600 Tomis|Miletos~Milet
g 2 28.585 43.81 ~-400 Kallatis|Herakleia
g 2 27.915 43.205 ~-575 Odessos|Miletos~Milet
g 3 27.73 42.66 ~-500 Mesembria|Megara
g 1 27.697 42.42 ~-610 Apollonia|Miletos~Milet
g 2 31.41 46.6 ~-645 Borysthenes · Berezan|Miletos~Milet
g 0 31.9 46.69 ~-590 Olbia|Miletos~Milet
g 3 30.35 46.2 ~-500 Tyras|Miletos~Milet
g 1 33.493 44.611 ~-421 Chersonesos|Herakleia
g 2 35.39 45.025 ~-550 Theodosia|Miletos~Milet
g 0 36.468 45.351 ~-600 Pantikapaion|Miletos~Milet
g 2 36.966 45.277 ~-543 Phanagoria|Teos
g 2 39.33 47.27 ~-275 Tanais|Pantikapaion
g 2 41 43 ~-550 Dioskourias|Miletos~Milet
g 2 41.67 42.15 ~-550 Phasis|Miletos~Milet
o 0 12.49 41.89 -753 Rome~Rom
o 2 12.1 42 0 Caere
o 2 11.05 42.42 0 Vulci
o 2 14.25 41.09 0 Capua
o 1 6.61 36.365 ~-300 Cirta
o 3 9.28 36.11 ~-300 Zama
o 2 12.835 37.941 0 Segesta
o 3 12.587 38.037 0 Eryx
o 2 -.28 39.68 ~-400 Saguntum~Sagunt
o 3 -3.5 38 ~-400 Kastilo
o 3 -5.95 37.52 ~-400 Ilipa
o 2 1.25 41.12 ~-218 Tarraco
o 2 31.25 29.85 0 Memphis
o 2 35.235 31.778 0 Jerusalem
o 3 4.36 43.84 0 Nemausus
'''
# Lands ruled by Carthage (c) and Rome (r): first and last year and a generous outline that the coast cuts.
fossa = [(8.75, 37.4), (8.8, 36.9), (9.1, 36.5), (9.25, 36.1), (9.6, 35.8), (9.9, 35.2), (10.3, 34.8), (10.7, 34.5), (11.7, 34.4), (11.7, 37.6)]
italy = [(9.6, 43.7), (10.6, 44.1), (11.6, 43.95), (12.6, 44.2), (13.8, 44), (17, 42), (19, 40.3), (17.6, 38), (15.72, 37.7), (15.58, 38.33), (14, 39.8), (11, 41.8)]
sardinia, corsica, sicily = box(7.9, 38.7, 9.95, 41.29), box(8.4, 41.31, 9.7, 43.1), box(12.2, 36.5, 15.585, 38.35) | box(11.8, 37.8, 12.5, 38.1)
hiero = Polygon([(14.7, 36.4), (14.85, 37.0), (14.9, 37.35), (15.1, 37.6), (15.2, 38), (15.8, 37.8), (15.6, 36.4)])
west_sicily = Polygon([(11.8, 38.4), (13.85, 38.4), (13.75, 37.8), (13.45, 37.55), (13.25, 37.2), (12, 37.2)])
lands = [
    ('c', -480, -300, Polygon(fossa)),
    ('c', -299, -202, Polygon([(7.4, 37.4), (7.7, 36.6), (7.9, 35.4), (8.9, 34.6), (9.6, 33.9), (10.3, 33.3), (11.7, 33.6), (11.7, 37.6)])),
    ('c', -201, -147, Polygon(fossa)),
    ('c', -405, -242, west_sicily),
    ('c', -500, -239, Polygon([(7.9, 38.7), (9.8, 38.7), (9.7, 39.3), (9.1, 39.6), (8.9, 40.2), (8.4, 40.5), (7.9, 40.5)])),
    ('c', -237, -229, Polygon([(-7.1, 36.9), (-6.6, 37.6), (-5, 38), (-3.4, 38.2), (-1.5, 38.2), (-.6, 38.6), (.4, 38.8), (0, 37), (-5.5, 35.9)])),
    ('c', -228, -207, Polygon([(-7.4, 36.9), (-7, 38.2), (-5.2, 39.3), (-3.4, 39.7), (-1.8, 40.2), (-.4, 41), (.75, 40.75), (.4, 38.4), (0, 37), (-5.5, 35.9)])),
    ('r', -264, -146, Polygon(italy)),
    ('r', -241, -213, sicily - hiero),
    ('r', -212, -146, sicily),
    ('r', -238, -146, sardinia), ('r', -238, -146, corsica),
    ('r', -206, -146, Polygon([(-7.4, 36.9), (-7, 38), (-4.5, 38.7), (-2.6, 39.2), (-1.4, 40.3), (-.6, 41.8), (1, 42.4), (3.4, 42.5), (3.4, 41.6), (.4, 38.4), (0, 37), (-5.5, 35.9)])),
    ('r', -146, -146, Polygon(fossa)),
]
# Older settlement: the Greek homeland with the Aegean coasts.
greece = Polygon([(19.3, 39.95), (20.6, 39.8), (22.3, 40.3), (24.2, 40.5), (24.6, 39.8), (25.8, 39.5), (26.9, 39.3), (27.5, 38.4), (28.1, 37.4), (28.6, 36.7), (28.4, 35.7), (26.6, 34.8), (23.3, 34.8), (21, 36.5), (19.2, 38.5)])
labels = [(0, 'Phoenicia', 'Phönizien', 36.15, 33.75), (0, 'Etruscans', 'Etrusker', 11.4, 42.9), (0, 'Gauls', 'Gallier', 3.2, 45.6), (0, 'Iberians', 'Iberer', -.9, 39.1), (0, 'Celtiberians', 'Keltiberer', -2.2, 41.2),
          (0, 'Tartessians', 'Tartessier', -5.7, 38.0), (0, 'Lusitanians', 'Lusitaner', -7.6, 39.6), (0, 'Ligurians', 'Ligurer', 8.1, 44.6), (0, 'Mauri', 'Mauren', -5, 34.2), (0, 'Masaesyli', 'Masäsyler', -.2, 35.2), (0, 'Massyli', 'Massyler', 6.7, 35.7),
          (0, 'Libyans', 'Libyer', 17.2, 30.6), (0, 'Egypt', 'Ägypten', 30.6, 29.3), (0, 'Illyrians', 'Illyrer', 18.6, 43.4), (0, 'Thracians', 'Thraker', 25.6, 42.2), (0, 'Scythians', 'Skythen', 33.6, 47.3), (0, 'Colchians', 'Kolcher', 42.3, 42.3),
          (1, 'Sicels', 'Sikeler', 14.6, 37.65), (1, 'Sicans', 'Sikaner', 13.65, 37.6), (1, 'Elymians', 'Elymer', 12.85, 37.86), (0, 'Nuragic Sardinia', 'Nuragisches Sardinien', 9.2, 40.35), (0, 'Samnites', 'Samniten', 14.5, 41.6), (0, 'Lydia', 'Lydien', 28.6, 38.6)]

places = []
for line in towns.strip().splitlines():
    head, mother, end = (line + '||').split('|')[:3]
    kind, rank, x, y, year, name = head.split(' ', 5)
    pair = lambda text: [*text.split('~'), text][:2] if '~' in text else [text, text]
    places.append([kind, int(rank), float(x), float(y), int(year.strip('~')), int(year[0] == '~'), int(end or 0), *pair(name), *pair(mother)])
assert len({(p[7], p[2]) for p in places}) == len(places)
for p in places:
    assert land.distance(Point(p[2], p[3])) < .06, p

# Every town colours the coast nearer to it than to towns of the other people.
settled = [p for p in places if p[0] in 'pg']
cells = shapely.voronoi_polygons(MultiPoint(sorted({(p[2], p[3]) for p in settled})), extend_to=box(-15, 25, 50, 52))
near = {kind: unary_union([c for c in cells.geoms if any(p[0] == kind and c.covers(Point(p[2], p[3])) for p in settled)]) for kind in 'pg'}
belts = [('g', FIRST, 0, greece)]
for kind, rank, x, y, year, _, end, *_ in settled:
    # Degrees of longitude are shorter than those of latitude.
    belt = shapely.affinity.scale(Point(x, y).buffer(.36 if rank < 2 else .27), 1.25, 1, origin=(x, y))
    belts.append((kind, year or FIRST, end, belt & near[kind]))
belts += lands
def natural(area): return course(source, {0: area}, None, .9, 20)[0] & land
with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool: belts = [(*belt[:3], area) for belt, area in zip(belts, pool.map(natural, [b[3] for b in belts]))]

def rings(area, unit, tolerance, least):
    found = []
    for part in getattr(area.simplify(tolerance), 'geoms', [area.simplify(tolerance)]):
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

for name, unit, tolerance, least in (('map', 1000, .012, 4e-4), ('detail', 10000, .0015, 2e-5)):
    data = {'shapes': [[kind, first, last, rings(area, unit, tolerance, least)] for kind, first, last, area in belts]}
    if name == 'map': data |= {'places': places, 'labels': labels}
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')
