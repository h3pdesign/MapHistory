"""Build the plan of Paris during the Revolution: python3 scripts/paris.py SOURCES

SOURCES holds extracts of Overture Maps release 2026-12-16.0, which come from OpenStreetMap (ODbL), for the box
2.24,48.81,2.42,48.905: ov_building, ov_land_use, ov_water and ov_segment, all .parquet.
Needs pyarrow and Shapely.

Buildings that stood in 1789 have their outline of today, later wings included. Streets are those of today
that already existed. The Wall of the Farmers-General runs along the boulevards that replaced it. What has
vanished (KEY: Bastille, Temple, Tuileries, Manege and others) was drawn by hand and is accurate to some 20 to 50 m.
"""
import json
import sys
from pathlib import Path

import pyarrow.parquet as pq
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])

# Name in OpenStreetMap | name on the plan | kind for siteMap.js | rank from which the name shows.
BUILDINGS = '''Palais du Louvre|Louvre|b|0
Hôtel des Invalides|Invalides|t|0
Cathédrale Notre-Dame de Paris|Notre-Dame|t|0
Palais Royal|Palais-Royal|b|0
Palais du Luxembourg|Luxembourg|b|0
Palais de Justice de Paris|Palais de Justice|b|0
Sainte-Chapelle|Sainte-Chapelle|t|2
Panthéon|Panthéon|t|0
Église Saint-Sulpice|Saint-Sulpice|t|1
Église Saint-Germain des Prés|Saint-Germain-des-Prés|t|1
Église Saint-Eustache|Saint-Eustache|t|1
Église Saint-Roch|Saint-Roch|t|1
Église Saint-Germain l'Auxerrois|Saint-Germain-l’Auxerrois|t|2
Église Saint-Merri|Saint-Merri|t|2
Église Saint-Paul-Saint-Louis|Saint-Paul|t|2
Église Saint-Joseph des Carmes|Carmes|t|1
Église Saint-Laurent|Saint-Laurent|t|2
Église du Val-de-Grâce|Val-de-Grâce|t|1
Chapelle Saint-Louis de la Salpêtrière|Salpêtrière|t|1
Temple de l'Oratoire du Louvre|Oratoire|t|2
Hôtel de la Monnaie|Hôtel de la Monnaie|x|1
Institut de France|Collège des Quatre-Nations|x|1
Palais Bourbon|Palais Bourbon|b|1
Palais de l'Élysée|Élysée|b|2
Palais de la Légion d'Honneur|Hôtel de Salm|b|2
Hôtel de la Marine|Garde-Meuble|x|1
Hôtel de Soubise|Hôtel de Soubise|b|2
Hôtel Carnavalet|Hôtel Carnavalet|b|2
Réfectoire des Cordeliers|Cordeliers|x|0
Odéon–Théâtre de l'Europe|Théâtre-Français (Odéon)|x|1
Observatoire de Paris|Observatoire|x|1
Bourse de Commerce|Halle au Blé|x|1
Ancienne Église Saint-Martin des Champs|Saint-Martin-des-Champs|t|2'''
PARKS = {'Jardin des Tuileries', 'Jardin du Luxembourg', 'Champ-de-Mars', 'Jardin des Plantes', 'Jardins des Champs-Élysées', 'Carré Marigny', 'Jardin du Palais Royal', 'Parc Monceau'}
# Sites that have vanished: name, kind, rank, outline.
VANISHED = [
    ('Bastille', 'f', 0, '2.36885,48.85345 2.36940,48.85350 2.36950,48.85290 2.36895,48.85283'),
    ('Temple', 'f', 0, '2.36070,48.86430 2.36095,48.86430 2.36095,48.86412 2.36070,48.86412'),
    ('Tuileries', 'b', 0, '2.33045,48.86095 2.33085,48.86080 2.33235,48.86335 2.33195,48.86350'),
    ('Manège', 'x', 0, '2.32700,48.86505 2.32780,48.86478 2.32790,48.86492 2.32710,48.86519'),
    ('Jacobins', 'x', 0, '2.33085,48.86685 2.33150,48.86665 2.33165,48.86685 2.33100,48.86705'),
    ('Feuillants', 'x', 1, '2.32800,48.86545 2.32860,48.86525 2.32875,48.86550 2.32815,48.86570'),
    ('Abbaye', 'f', 1, '2.33480,48.85335 2.33515,48.85335 2.33515,48.85315 2.33480,48.85315'),
    ('Hôtel de Ville', 'b', 0, '2.35190,48.85665 2.35265,48.85690 2.35295,48.85640 2.35220,48.85615'),
    ('Châtelet', 'f', 1, '2.34715,48.85765 2.34765,48.85775 2.34775,48.85745 2.34725,48.85735'),
    ('La Force', 'f', 1, '2.36150,48.85625 2.36225,48.85640 2.36235,48.85605 2.36160,48.85590'),
]
# Names without an outline: rank, place, name, kind.
LABELS = [(0, 2.32115, 48.86548, 'Place de la Révolution', 'x'), (0, 2.29800, 48.85600, 'Champ de la Fédération', 'o'), (1, 2.32700, 48.86350, 'Jardin des Tuileries', 'o'), (1, 2.36000, 48.84400, 'Jardin des Plantes', 'o'),
          (1, 2.34560, 48.85630, 'Conciergerie', 'f'), (0, 2.30350, 48.85180, 'École militaire', 'x'), (1, 2.35330, 48.85690, 'Place de Grève', 'x'), (1, 2.38500, 48.85000, 'Faubourg Saint-Antoine', 'x'),
          (1, 2.35200, 48.83900, 'Faubourg Saint-Marcel', 'x'), (1, 2.39560, 48.84845, 'Place du Trône-Renversé', 'x'), (2, 2.32950, 48.86750, 'Place des Piques (Vendôme)', 'x'), (2, 2.34130, 48.86580, 'Place des Victoires', 'x'),
          (2, 2.34530, 48.86180, 'Les Halles', 'x'), (2, 2.36540, 48.85560, 'Place Royale', 'x')]
SITES = [(0, 2.3500, 48.8566, 'Paris', '', 'c'), (1, 2.3693, 48.8532, 'Bastille', '', 'f'), (1, 2.3214, 48.8635, 'Tuileries', '', 'b'), (1, 2.2982, 48.8556, 'Champ-de-Mars', '', 'x'), (1, 2.3462, 48.8462, 'Panthéon', '', 't')]
# The wall, by the metro stations that now stand on its line, clockwise from the Seine at Passy.
NORTH = """2.2858,48.8575 2.2870,48.8630 2.2900,48.8668 2.2931,48.8714 2.2950,48.8738 2.2981,48.8782 2.3034,48.8793 2.3094,48.8805 2.3157,48.8813 2.3214,48.8823 2.3274,48.8836 2.3325,48.8838 2.3374,48.8822
2.3442,48.8829 2.3495,48.8838 2.3602,48.8844 2.3658,48.8842 2.3706,48.8816 2.3704,48.8777 2.3767,48.8722 2.3802,48.8693 2.3834,48.8664 2.3869,48.8627 2.3905,48.8581 2.3947,48.8563 2.3982,48.8517
2.3989,48.8483 2.4013,48.8451 2.4008,48.8414 2.3961,48.8394 2.3896,48.8390 2.3794,48.8402 2.3757,48.8380"""
SOUTH = """2.3727,48.8370 2.3681,48.8350 2.3628,48.8332 2.3555,48.8314 2.3506,48.8298 2.3434,48.8312 2.3372,48.8329 2.3325,48.8338 2.3305,48.8391 2.3252,48.8409 2.3210,48.8424 2.3129,48.8428 2.3095,48.8456
2.3030,48.8476 2.2985,48.8491 2.2937,48.8504 2.2894,48.8540 2.2880,48.8553"""
STREETS = {'Rue Saint-Honoré', 'Rue du Faubourg Saint-Honoré', 'Rue Saint-Denis', 'Rue du Faubourg Saint-Denis', 'Rue Saint-Martin', 'Rue du Faubourg Saint-Martin', 'Rue Saint-Antoine', 'Rue François Miron', 'Rue du Faubourg Saint-Antoine',
           'Rue Saint-Jacques', 'Rue du Faubourg Saint-Jacques', 'Rue de la Harpe', 'Rue du Bac', 'Rue de Vaugirard', 'Rue de Sèvres', 'Rue de Grenelle', 'Rue Saint-Dominique', "Rue de l'Université", 'Rue de Varenne', 'Rue Mouffetard',
           'Rue de Charonne', 'Rue de Charenton', 'Rue du Temple', 'Rue Vieille du Temple', 'Rue Montmartre', 'Rue du Faubourg Montmartre', 'Rue Montorgueil', 'Rue Poissonnière', 'Rue du Faubourg Poissonnière', 'Rue de Richelieu',
           'Rue Saint-André des Arts', 'Rue Dauphine', 'Rue Saint-Victor', 'Boulevard de la Madeleine', 'Boulevard des Capucines', 'Boulevard des Italiens', 'Boulevard Montmartre', 'Boulevard Poissonnière', 'Boulevard de Bonne Nouvelle',
           'Boulevard Saint-Denis', 'Boulevard Saint-Martin', 'Boulevard du Temple', 'Boulevard Beaumarchais', 'Boulevard des Filles du Calvaire', 'Avenue des Champs-Élysées', 'Pont Neuf', 'Pont Royal', 'Pont Marie', 'Pont au Change',
           'Pont Notre-Dame', 'Pont de la Tournelle', 'Pont Saint-Michel', 'Pont de la Concorde'}

def table(name):
    for r in pq.read_table(source/f'ov_{name}.parquet').to_pylist():
        yield (r['names'] or {}).get('primary') or '', shapely.from_wkb(r['geometry'])
def parts(g, kind='Polygon'):
    return [p for p in shapely.get_parts(g) if p.geom_type == kind and not p.is_empty]
def pack(points, unit):
    out, x, y = [], 0, 0
    for a, b in points:
        a, b = round(a*unit), round(b*unit)
        if out and a == x and b == y:
            continue
        out += [a-x, b-y]
        x, y = a, b
    return out
marks, labels = [], []
def mark(kind, g):
    marks.append([kind, [pack(r.coords, 1e6) for p in parts(shapely.make_valid(g)) for r in (p.exterior, *p.interiors)]])
def label(rank, g, name, kind):
    p = g.representative_point()
    labels.append([rank, round(p.x, 6), round(p.y, 6), name, kind, round((g.bounds[2]-g.bounds[0])*.45, 6)])
wanted = {r[0]: r[1:] for r in (l.split('|') for l in BUILDINGS.split('\n'))}
found = {}
for name, g in table('building'):
    if name in wanted and g.geom_type.endswith('Polygon') and (name not in found or g.area > found[name].area):
        found[name] = g
for name, g in found.items():
    title, kind, rank = wanted[name]
    mark(kind, g)
    label(int(rank), g, title, kind)
print('not found:', set(wanted)-set(found))
for name, kind, rank, outline in VANISHED:
    g = Polygon([tuple(map(float, p.split(','))) for p in outline.split()])
    mark(kind, g)
    label(rank, g, name, kind)
labels += [[rank, x, y, name, kind, 0] for rank, x, y, name, kind in LABELS]

river = shapely.union_all([g for name, g in table('water') if g.geom_type.endswith('Polygon') and (name == 'La Seine' or not name and g.area > 3e-5)])
parks = [g for name, g in table('land_use') if name in PARKS and g.geom_type.endswith('Polygon')]
roads = {}
for name, g in table('segment'):
    if g.geom_type == 'LineString':
        roads.setdefault(name, []).append(g)
print('streets not found:', STREETS-set(roads))
north, south = ([tuple(map(float, p.split(','))) for p in line.split()] for line in (NORTH, SOUTH))
inside = Polygon([*north, *south]).buffer(.004)
streets = []
for name in sorted(STREETS & set(roads)):
    whole = shapely.union_all(roads[name]).intersection(inside)
    lines = parts(linemerge(whole) if whole.geom_type == 'MultiLineString' else whole, 'LineString')
    streets += [l.simplify(.00002) for l in lines if l.length > .0004]

def layers(unit, tolerance):
    rings = lambda g: [pack(r.coords, unit) for p in parts(g.simplify(tolerance)) for r in (p.exterior, *p.interiors)]
    # The river uses twice the units of the green areas, see siteMap.js.
    double = lambda g: [pack(r.coords, unit*2) for p in parts(g.simplify(tolerance)) for r in (p.exterior, *p.interiors)]
    return dict(flood=[r for g in parks for r in rings(g)], river=double(river), causeways=[pack(l.simplify(tolerance).coords, unit*2) for l in streets], ramparts=[pack(l, unit*2) for l in (north, south)])

out = root/'public/paris'
out.mkdir(exist_ok=True)
for name, data in (('map', dict(places=[list(s) for s in SITES], regions=[], ramparts=layers(1000, .0005)['ramparts'])),
                   ('detail', dict(**layers(10000, .00006), marks=marks, walls=[], labels=sorted(labels, key=lambda l: l[0])))):
    (out/(name+'.json')).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n')
    print(name, (out/(name+'.json')).stat().st_size//1024, 'KB')
