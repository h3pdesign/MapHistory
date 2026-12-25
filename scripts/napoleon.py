"""Build the map of Napoleonic Europe: python3 scripts/napoleon.py FOLDER

FOLDER holds
  ohm-europe.geojson, ohm-baltic.geojson and ohm.geojson    dated borders from OpenHistoricalMap (CC0), made by scripts/ohm.py and
                           europe.py
  histogis/                single_files of https://github.com/acdh-oeaw/histogis-data (CC BY 4.0), for the Thuringian states of 1815
  ne_10m_land, ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces .geojson      Natural Earth (public domain)
Needs shapely 2.1, takes about three minutes. The small states of the Holy Roman Empire until 1805 come from public/germany.

Nine stages show the borders of 1800 to 1815, see STAGES. In each the states take their land in the order of the list. What
OpenHistoricalMap does not know is what its neighbours leave, given out by the rules in rest(): Bavaria, Württemberg and
Baden before 1810, Nassau, Würzburg, Frankfurt and the Saxon duchies. Only LINES are drawn by hand.
The stages share their lines, so a border that stays is stored once. Towns are in data/napoleon-towns.txt.
Writes public/napoleon/map.json and detail.json: arcs in 1/1000 and 1/10000 degree as steps from point to point, and for each
stage its states and borders as numbers of arcs, ~n for arc n backwards. realms.napoleon() reads them for other scripts.
"""
import json
import sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from multiprocessing import get_context
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Point, Polygon, box, shape

import ohm

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
GRID = 1e-4
WINDOW = box(-25, 21.9, 72, 74)

# Year of the borders, first and last year of the stage and its name.
STAGES = [
    (1800, 1800, 1800, 'Before Marengo', 'Vor Marengo'), (1801, 1801, 1802, 'Peace of Lunéville', 'Frieden von Lunéville'),
    (1803, 1803, 1805, 'End of the small states', 'Reichsdeputationshauptschluss'), (1806, 1806, 1806, 'Confederation of the Rhine', 'Rheinbund'),
    (1808, 1807, 1809, 'Peace of Tilsit', 'Frieden von Tilsit'), (1810, 1810, 1810, 'Peace of Schönbrunn', 'Frieden von Schönbrunn'),
    (1812, 1811, 1813, 'The Empire at its height', 'Das Kaiserreich auf dem Höhepunkt'), (1814, 1814, 1814, 'First Peace of Paris', 'Erster Pariser Frieden'),
    (1815, 1815, 1815, 'Congress of Vienna', 'Wiener Kongress')]
USUAL = 1812

# Tint group, name and place of the name. Small states go without a name. Tints: F French Empire, V its vassals and allies, C Confederation
# of the Rhine, A Austria, P Prussia, R Russia, B Britain and allies, S Sweden, D Denmark, O Ottoman Empire, W vassals of the
# Ottomans, H other states of Germany, N other states.
STATES = {
    'FR': ('F', 'French Empire', 'Kaiserreich Frankreich', 2.4, 46.9), 'IL': ('F', 'Illyrian Provinces', 'Illyrische Provinzen', 15.2, 44.9), 'FA': ('F', '', '', 0, 0),
    'IT': ('V', 'Kingdom of Italy', 'Königreich Italien', 11.0, 45.3), 'NA': ('V', 'Kingdom of Naples', 'Königreich Neapel', 15.6, 40.9), 'PI': ('V', 'Piedmont', 'Piemont', 7.9, 44.8), 'LG': ('V', 'Ligurian Republic', 'Ligurische Republik', 8.9, 44.45),
    'LU': ('V', 'Lucca', 'Lucca', 10.45, 44.02), 'PM': ('N', 'Parma', 'Parma', 9.9, 44.7), 'MD': ('N', 'Modena', 'Modena', 10.8, 44.5), 'TU': ('N', 'Tuscany', 'Toskana', 11.2, 43.4), 'KS': ('N', 'Papal States', 'Kirchenstaat', 12.6, 42.7),
    'CH': ('V', 'Switzerland', 'Schweiz', 8.2, 46.8), 'WS': ('V', 'Valais', 'Wallis', 7.6, 46.2), 'NC': ('V', '', '', 6.8, 46.98), 'NL': ('V', 'Holland', 'Holland', 5.7, 52.3),
    'ES': ('V', 'Spain', 'Spanien', -3.9, 39.6), 'DW': ('V', 'Duchy of Warsaw', 'Herzogtum Warschau', 19.8, 51.9), 'DZ': ('V', '', '', 18.75, 54.3),
    'BY': ('C', 'Bavaria', 'Bayern', 11.7, 48.6), 'WU': ('C', 'Württemberg', 'Württemberg', 9.5, 48.6), 'BA': ('C', 'Baden', 'Baden', 8.1, 48.2), 'PF': ('H', 'Palatinate', 'Pfalz', 8.86, 49.35),
    'WE': ('C', 'Westphalia', 'Westphalen', 10.2, 52.1), 'BE': ('C', 'Berg', 'Berg', 7.5, 51.35), 'HE': ('C', 'Hesse', 'Hessen', 8.9, 50.55), 'HK': ('H', 'Hesse-Kassel', 'Hessen-Kassel', 9.4, 51.1),
    'NS': ('C', 'Nassau', 'Nassau', 8.0, 50.4), 'FF': ('C', 'Frankfurt', 'Frankfurt', 9.3, 50.2), 'WZ': ('C', 'Würzburg', 'Würzburg', 10.1, 49.95),
    'SA': ('C', 'Saxony', 'Sachsen', 13.6, 51.35), 'TH': ('C', 'Saxon duchies', 'Sächsische Herzogtümer', 11.2, 50.75), 'AN': ('C', 'Anhalt', 'Anhalt', 12.0, 51.82),
    'ME': ('C', 'Mecklenburg', 'Mecklenburg', 12.0, 53.75), 'OL': ('C', 'Oldenburg', 'Oldenburg', 8.1, 53.0), 'SM': ('C', '', '', 0, 0), 'HR': ('H', '', '', 0, 0), 'HN': ('H', 'Hanover', 'Hannover', 9.8, 52.8),
    'BR': ('H', 'Brunswick', 'Braunschweig', 10.6, 52.2), 'SZ': ('H', 'Salzburg', 'Salzburg', 13.1, 47.45), 'MU': ('H', 'Münster', 'Münster', 7.5, 51.95),
    'AT': ('A', 'Austrian Empire', 'Kaisertum Österreich', 19.3, 47.6), 'PR': ('P', 'Prussia', 'Preußen', 15.6, 53.1), 'RU': ('R', 'Russian Empire', 'Russisches Kaiserreich', 33.0, 54.3), 'FI': ('R', 'Finland', 'Finnland', 26.0, 62.8),
    'GB': ('B', 'United Kingdom', 'Vereinigtes Königreich', -1.7, 52.7), 'PT': ('B', 'Portugal', 'Portugal', -8.1, 39.7), 'SI': ('B', 'Kingdom of Sicily', 'Königreich Sizilien', 14.2, 37.6),
    'SR': ('B', 'Kingdom of Sardinia', 'Königreich Sardinien', 9.05, 40.1), 'IO': ('B', '', '', 0, 0), 'SE': ('S', 'Sweden', 'Schweden', 15.2, 61.3),
    'DK': ('D', 'Denmark and Norway', 'Dänemark und Norwegen', 9.2, 61.0), 'OT': ('O', 'Ottoman Empire', 'Osmanisches Reich', 29.6, 40.0), 'EG': ('O', 'Egypt', 'Ägypten', 29.5, 28.6),
    'MO': ('W', 'Moldavia', 'Moldau', 27.2, 46.7), 'WA': ('W', 'Wallachia', 'Walachei', 25.5, 44.5), 'SB': ('W', 'Serbia', 'Serbien', 20.9, 44.1), 'MN': ('W', 'Montenegro', 'Montenegro', 18.95, 42.55),
    'RA': ('N', 'Ragusa', 'Ragusa', 17.7, 42.85), 'KR': ('N', '', '', 0, 0), 'BL': ('N', 'Belgium (Allies)', 'Belgien (Verbündete)', 4.6, 50.6), 'XA': ('N', 'Allied administration', 'Verwaltung der Verbündeten', 6.9, 50.1)}
# Other names, colours or places of the first years or the last. The entry with the nearest later year counts, for the end of the time that of 9999.
CHANGES = {
    'FR': {1803: ('F', 'French Republic', 'Französische Republik', 2.4, 46.9), 1812: None, 9999: ('F', 'Kingdom of France', 'Königreich Frankreich', 2.4, 46.9)},
    'IT': {1801: ('V', 'Cisalpine Republic', 'Cisalpinische Republik', 10.3, 45.2), 1803: ('V', 'Italian Republic', 'Italienische Republik', 10.3, 45.2)},
    'TU': {1800: None, 1806: ('V', 'Etruria', 'Etrurien', 11.2, 43.4)}, 'NA': {1803: ('B', 'Naples and Sicily', 'Neapel und Sizilien', 15.6, 40.9), 1814: None, 9999: ('N', 'Kingdom of Naples', 'Königreich Neapel', 15.6, 40.9)},
    'SI': {1803: ('B', '', '', 0, 0)}, 'PM': {1808: ('V', 'Parma', 'Parma', 9.9, 44.7)}, 'LU': {1812: None, 9999: ('N', '', '', 0, 0)},
    'NL': {1803: ('V', 'Batavian Republic', 'Batavische Republik', 5.7, 52.3), 1808: None, 9999: ('B', 'Netherlands', 'Niederlande', 5.5, 52.1)},
    'CH': {1801: ('V', 'Helvetic Republic', 'Helvetische Republik', 8.2, 46.8), 1812: None, 9999: ('N', 'Switzerland', 'Schweiz', 8.2, 46.8)}, 'NC': {1803: ('P', '', '', 0, 0)},
    'ES': {1812: None, 9999: ('B', 'Spain', 'Spanien', -3.9, 39.6)},
    'DW': {1812: None, 1814: ('R', 'Duchy of Warsaw', 'Herzogtum Warschau', 19.8, 51.9), 9999: ('R', 'Kingdom of Poland', 'Königreich Polen', 20.6, 51.9)},
    'SA': {1806: ('H', 'Saxony', 'Sachsen', 13.6, 51.35)}, 'AT': {1803: ('A', 'Habsburg lands', 'Habsburgische Länder', 19.3, 47.6)},
    'GB': {1800: ('B', 'Great Britain and Ireland', 'Großbritannien und Irland', -1.7, 52.7)}, 'SE': {1812: None, 9999: ('S', 'Sweden and Norway', 'Schweden und Norwegen', 14.6, 61.3)},
    'DK': {1812: None, 9999: ('D', 'Denmark', 'Dänemark', 9.4, 56.1)}, 'EG': {1800: ('F', 'Egypt', 'Ägypten', 29.5, 28.6)}, 'HN': {1801: None, 1808: ('F', 'Hanover', 'Hannover', 9.8, 52.8)}, 'IO': {1806: ('N', '', '', 0, 0)},
    'SR': {1812: None, 9999: ('B', 'Kingdom of Sardinia', 'Königreich Sardinien', 8.0, 44.8)}}
GERMANS = 'BY WU BA HE NS TH AN ME OL SM SA WZ FF BE'.split()
def about(key, year):
    row = next((v for k, v in sorted(CHANGES.get(key, {}).items()) if year <= k), None) or STATES[key]
    # Before and after the Confederation of the Rhine its members are states like others. Those of the north joined after 1806.
    return ('H', *row[1:]) if key in GERMANS and (year < 1806 or year > 1812 or year == 1806 and key in ('TH', 'AN', 'ME', 'OL')) else row

# Drawn by hand: around the Ionian Islands that Britain took in 1809 and 1810, and the Budjak with Bender, which the Ottomans ruled themselves.
LINES = dict(
    ionian=[[(20.3, 39.1), (21.2, 39.1), (21.2, 37.4), (20.3, 37.4)], [(22.6, 35.9), (23.3, 35.9), (23.3, 36.45), (22.6, 36.45)]],
    budjak=[[(28, 46.4), (28.25, 46.5), (28.6, 46.53), (29, 46.68), (29.25, 46.85), (29.5, 46.96), (29.8, 46.7), (31, 46.6), (31, 44.9), (28, 44.9)]])
drawn = lambda name: shapely.union_all([Polygon(p) for p in LINES[name]])

polygons = lambda g: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon']
solid = lambda g: shapely.union_all(polygons(shapely.make_valid(g)))
unite = lambda *a: shapely.union_all([g for g in a if not g.is_empty])
def natural(name): return json.loads((source / f'{name}.geojson').read_text())['features']
@lru_cache(None)
def land():
    """The coast of Natural Earth, without the islands of Portugal and Spain in the Atlantic."""
    whole = shapely.union_all([shape(f['geometry']).buffer(0) & WINDOW for f in natural('ne_10m_land')], grid_size=GRID) - box(-30, 27, -12.5, 45)
    return shapely.MultiPolygon([p for p in polygons(whole) if p.area > 1e-4])
@lru_cache(None)
def dated():
    rows = {}
    for name in ('ohm-europe', 'ohm-baltic', 'ohm'):
        for f in json.loads((source / f'{name}.geojson').read_text())['features']:
            p = f['properties']
            if p['last'] > 1799 and p['first'] <= 1816: rows.setdefault(p['id'], (p['en'], p['first'], p['last'], f['geometry']))
    return rows
@lru_cache(None)
def get(*idents):
    """Boundaries of OpenHistoricalMap by their numbers."""
    return shapely.union_all([solid(shape(dated()[i][3]) & WINDOW) for i in idents])
@lru_cache(None)
def gis(name): return solid(shape(json.loads((source / f'histogis/{name}.geojson').read_text())['geometry']))
@lru_cache(None)
def country(*codes): return shapely.union_all([shape(f['geometry']).buffer(0) & WINDOW for f in natural('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] in codes])
@lru_cache(None)
def serbia():
    """The land of the uprising of 1804 to 1813: Serbia south of the Danube and Sava, without Novi Pazar, Niš and the south-east."""
    out = 'Raški Pcinjski Pčinjski Jablanicki Jablanički Pirotski Nišavski Toplicki Toplički'.split()
    return shapely.union_all([shape(f['geometry']).buffer(0) for f in natural('ne_10m_admin_1_states_provinces') if f['properties']['adm0_a3'] == 'SRB' and f['properties']['name'] not in out])
@lru_cache(None)
def empire(sheet):
    """The lands of the Holy Roman Empire in a sheet of public/germany by English name."""
    folder = root / 'public/germany'
    head, data = json.loads((folder / 'map.json').read_text()), json.loads((folder / f'{sheet}-detail.json').read_text())
    lines = [np.cumsum(np.array(l[2:], float).reshape(-1, 2), 0) / 10000 for l in data['lines']]
    found = defaultdict(Polygon)
    for first, last, _, areas, en, *_ in head['rows']:
        if first <= sheet <= last and en:
            for ring in (r for n in areas for r in data['areas'][n]):
                found[en] = found[en] ^ shapely.make_valid(Polygon(np.concatenate([lines[i] if i >= 0 else lines[~i][::-1] for i in ring])))
    return {k: solid(g).buffer(.004) for k, g in found.items()}
lands = lambda sheet, names: unite(*[empire(sheet)[n] for n in names.split('|')])

BAVARIA, WUERTTEMBERG, BADEN, TIROL = 2835381, 2661271, 2744913, 2806830
def claims(year):
    """The states of a stage as (key, area), the first to take its land first."""
    early, y = year < 1806, year
    rows = []
    add = lambda key, *areas: rows.append((key, unite(*[get(a) if isinstance(a, int) else a for a in areas])))
    if y < 1804: add('NC', 2748493)
    elif y < 1814: add('NC', 2748491)
    # Germany. The small ones first.
    if early:
        old = 1795 if y < 1803 else 1803
        add('HR', 2806824, 2698297)
        limit = get(2696467 if y < 1803 else 2806831)
        if y < 1803:
            add('SZ', 2806820); add('MU', 2807030); add('WZ', lands(1795, 'Würzburg')); add('PF', lands(1795, 'Palatinate'))
            add('BY', lands(1795, 'Bavaria|Palatinate-Neuburg')); add('BA', 2830880); add('HE', 2830885); add('HK', 2806989); add('HN', 2807027); add('ME', 2856449, 2694809)
        else:
            add('SZ', 2809504, 2830374); add('FF', 2835311, 2835309); add('BA', 2830880, get(BADEN) & (lands(1795, 'Palatinate') | box(8.2, 48.9, 8.75, 49.8))); add('HK', 2806987)
            add('BY', lands(1795, 'Bavaria|Palatinate-Neuburg|Würzburg|Bamberg|Augsburg|Freising|Passau|Kempten|Ottobeuren|Ulm|Rothenburg'))
            add('HE', get(2830562) - unite(*[get(i) for i in (2830665, 2830563)])); add('HN', 2807026); add('ME', 2856451, 2694809)
            add('OL', 2851708); add('BE', 2696468)
        add('WU', lands(1795, 'Württemberg')); add('BR', 2748631); add('SA', 2806956); add('TH', lands(old, 'Saxon duchies')); add('AN', *([2856572] if y < 1803 else [2809690, 2809688, 2809689]))
        add('NS', lands(1795, 'Nassau|Nassau-Weilburg'))
    else:
        add('SM', 2746467, 2698293, 2694607, 2806794, 2690422, 2806795, *([2661254, 2661274] if y < 1815 else []), 2690420 if y > 1806 else 2806793)
        add('AN', 2808603, 2808605 if y < 1807 else 2809697, 2808604)
        add('TH', *([2830673, 2830676] if y < 1809 else [2831863, 2830677]), 2831854, 2831855)
        add('ME', *([2856448, 2856450] if y < 1815 else [2830658, 2694810]))
        if y < 1812: add('OL', 2851709); add('SM', 2832643)
        if y < 1814:
            add('HE', 2830562)
            add('FF', 2835310, *([2835308] if y < 1810 else [2830568, lands(1795, 'Hanau')]), 2690440)
        if y == 1806: add('HR', 2830567, 2748578); add('HK', 2806986); add('BR', 2748631); add('BE', 2835443); add('SA', 2808061)
        if y == 1808: add('FA', 2830568, lands(1795, 'Hanau'), 2810163); add('WE', 2693695); add('BE', 2960342); add('HN', 2835470); add('SA', 2808060)
        if y == 1810: add('WE', get(2693695), get(2835470) - get(2693615)); add('FA', 2835470, 2810163); add('BE', 2960342); add('SA', 2808059)
        if y == 1812: add('WE', 2750711); add('BE', 2835455); add('SA', 2808059)
        if y >= 1814: add('HR', 2691499, 2856441, 2748578, 2690440); add('BR', 2691497); add('OL', get(2697612) & box(7, 52, 12, 55)); add('HN', 2745246); add('HK', 2745247); add('SA', 2808059 if y == 1814 else 2693578)
        if y == 1814: add('HE', 2830562)
        if y == 1815: add('SM', 2690441); add('HE', 2661272); add('NS', 2690443)
        if y < 1810:
            # What Bavaria gave to Württemberg in 1810: the land of Ulm, Montfort at Lake Constance and the west of Ansbach.
            add('BY', get(WUERTTEMBERG) & unite(lands(1795, 'Ulm'), lands(1795, 'Further Austria') & box(9.4, 47.4, 10.3, 47.95), get(2748626) & box(9.8, 48.9, 10.7, 49.6)))
        add('WU', WUERTTEMBERG); add('BA', BADEN)
    # Italy and the Adriatic.
    if y < 1808: add('RA', 2830352)
    if y == 1800: add('IT', 2832287, 2853735); add('AT', 2832649); add('TU', 2832269, 2961064)
    elif y == 1801: add('IT', 2832650, 2853735); add('AT', 2832651); add('TU', 2961062, 2961064)
    elif y == 1803: add('IT', 2832286, 2853735); add('AT', 2832651); add('TU', 2961058, 2961064)
    elif y == 1806: add('LU', 2832631); add('IT', 2832296, 2853735); add('TU', 2961061)
    elif y == 1808: add('LU', 2832631); add('IT', 2832341, 2830352, 2853735)
    elif y < 1814: add('LU', 2832631); add('IL', 2747001); add('IT', 2832596, 2853735)
    else:
        if y == 1814: add('FA', 2750710)
        add('LU', 2696937); add('MD', 2747005, 2832340); add('PM', 2696938); add('TU', 2696931); add('KS', 2696930, 2853735); add('AT', 2747006)
    if early: add('LU', 2860166); add('LG', 2750805)
    if y < 1808: add('PM', 2800011 if y < 1802 else 2832333)
    if y < 1809: add('KS', 2750678)
    add('NA', 2750744 if early else 2750051); add('SI', 2750114)
    if y < 1808: add('IO', 2827695)
    elif y == 1808: add('FR', 2980086)
    elif y < 1814: add('IO', get(2980086) & drawn('ionian')); add('FR', 2980086)
    else: add('IO', 2827696)
    if y < 1814: add('SR', 2961021)
    # The West.
    add('GB', 2693293, 2828270, 2828299, *([] if y == 1800 else [2801184]), *([2848139] if y > 1806 else []), country('GIB'), *([2698449, 2697729] if y == 1800 else [2828388]))
    if y == 1800: add('FR', 2801183)
    if y in (1803, 1806, 1808, 1810): add('WS', 2956014)
    add('CH', 2852249 if y < 1803 else 2852251 if y < 1814 else 2852042)
    if y != 1810 and y != 1812: add('NL', {1800: 2810045, 1801: 2810048, 1803: 2810048, 1806: 2810047, 1808: 2959056, 1814: 2801355, 1815: 2748546}[y])
    if y == 1814: add('BL', get(2748546))
    # The strip on the right bank at Saint-Goarshausen became French only later.
    if early: add('HR', box(7.85, 50.05, 8.3, 50.35))
    add('FR', {1800: 2982827, 1801: 2982827, 1803: 2809393, 1806: 2696591, 1808: 2696590, 1810: 2810166, 1812: 2914131, 1814: 2913635, 1815: 2913644}[y])
    if y >= 1814: add('SR', 2852041)
    add('PT', 2878364 if y == 1800 else 2860981); add('ES', 2878363 if y == 1800 else 2860664, 2835764, 2739874)
    # The North and the East. Denmark had only a claim to Swedish Pomerania, which came to Prussia. Holstein belonged to the Empire and to the king of Denmark.
    if early: add('DK', lands(1795, 'Holstein'))
    if y == 1814: add('SE', 2693977)
    add('DK', 2696595 if early else 2835380 if y < 1814 else 2850548 if y == 1814 else 2870400)
    add('SE', *([2851880] if y < 1803 else [2696823] if y < 1810 else [2696822] if y < 1814 else [2969296] if y == 1814 else [2956665]))
    if y in (1808, 1810, 1812): add('DZ', 2855709)
    if y == 1815: add('KR', 2692575)
    if y > 1806: add('DW', 2696464 if y == 1808 else 2692577 if y < 1815 else 2692576)
    add('PR', {1800: 2748626, 1801: 2748626, 1803: 2748627, 1806: 2835457, 1815: 2694593}.get(y, 2693944))
    if early: add('AT', {1800: 2804285, 1801: 2804285, 1803: 2809507}[y], 2830395, 2829140, 2983307, 2746424, 2983123, 2878295, *([2748049, 2748050] if y < 1803 else [2746470]))
    else: add('AT', {1806: 2831267, 1808: 2831261, 1810: 2806826, 1812: 2806826, 1814: 2961012, 1815: 2961013}[y])
    if y > 1808: add('FI', get(2696816))
    add('RU', {1800: 2693946, 1801: 2851960, 1803: 2851960, 1806: 2851960, 1808: 2693947, 1810: 2746528, 1812: 2746684, 1814: 2851959, 1815: 2746527}[y])
    # The Ottomans.
    if y in (1806, 1808, 1810, 1812): add('SB', serbia())
    add('MN', 2857706); add('WA', 2929116)
    add('MO', get(2694163), *([(get(2746684) - get(2746528)) & box(26, 45, 31, 49) - drawn('budjak')] if y < 1812 else []))
    add('EG', country('EGY'))
    beyond = box(-25, 21, 25.1, 34) | box(-25, 21, 11.7, 37.6) | country('LBY', 'TUN', 'SAU', 'SDN', 'KWT', 'DZA', 'YEM', 'IRN', 'QAT', 'ARE', 'BHR')
    add('OT', get(2746685) - beyond)
    return rows

@lru_cache(None)
def bavaria1815(): return gis('bayern__1815-06-09_1870-12-31')
def rest(year):
    """Who gets what is left, as (key, area) in the order of the list."""
    y, b = year, box
    old = get(BAVARIA)
    thuringia, rhine = b(9.8, 50.15, 12.9, 51.75), get(2982827)
    if y < 1806: return [('PI', b(6.5, 43.7, 9.75, 46.6)), ('HR', get(2696467 if y < 1803 else 2806831).buffer(.05))]
    if y < 1814:
        rules = [('FA', get(2830568).buffer(.02))] if y == 1808 else [('FF', get(2830568).buffer(.02))] if y > 1808 else []
        if y < 1810: rules += [('AT', get(2831267) & b(12, 46, 14, 49)), ('BY', unite(old, get(TIROL)).buffer(.02))]
        elif y > 1808: rules += [('BY', old.buffer(.02))]
        # What Bavaria of 1815 has more than that of 1810 is the Grand Duchy of Würzburg, apart from what Frankfurt held.
        return rules + [('WZ', bavaria1815() & b(9.4, 49.3, 11.4, 50.6)), ('TH', thuringia), ('NS', b(7.3, 49.9, 8.75, 51.05)), ('HE', b(8.2, 49.3, 9.6, 51.2)), ('SM', b(6.2, 51.5, 8.4, 52.6)), ('HR', b(7.8, 53, 11, 54.2))]
    rules = [('AT', unite(get(2961013), get(2746441), b(10.4, 45.6, 12.6, 46.6), b(24.5, 48.5, 26.5, 50))), ('BY', unite(old, bavaria1815())& b(8.95, 46.6, 14, 50.7))]
    if y == 1814:
        rules += [('XA', rhine), ('SR', get(2852041)), ('NS', get(2690443)), ('HK', b(8.7, 50, 10.2, 50.8)), ('PR', get(2694593))]
    else: rules += [('XA', rhine)]
    return rules + [('TH', thuringia), ('NS', b(7.3, 49.9, 8.75, 51.05)), ('PR', b(5.8, 50.3, 13, 53)), ('HR', b(7.8, 53, 11, 54.2))]

def stage(year):
    """The states of a stage, without gaps or overlaps on the grid."""
    ground, states = land(), defaultdict(list)
    free = ground
    shapely.prepare(ground)
    def take(key, area):
        nonlocal free
        got = shapely.union_all(polygons(shapely.intersection(free, area, grid_size=GRID)))
        if got.is_empty: return
        states[key].append(got)
        free = shapely.union_all(polygons(shapely.difference(free, got, grid_size=GRID)))
    for key, area in claims(year): take(key, area)
    # What is left: strips of coast and hairlines between the sources go to the neighbour with the longest common line, the rest by rule.
    def slivers(least):
        nonlocal free
        known = {k: shapely.union_all(v, grid_size=GRID) for k, v in states.items()}
        keys = list(known); tree = shapely.STRtree([known[k] for k in keys]); kept = []
        for p in polygons(free):
            wide = p.buffer(-.012).area > 0 and p.area > least
            near = [] if wide else [(shapely.intersection(p.buffer(.002).boundary, known[keys[i]]).length, keys[i]) for i in tree.query(p.buffer(.002), predicate='intersects')]
            if not near and p.area < .05 and not wide:
                near = [(-known[keys[i]].distance(p), keys[i]) for i in tree.query(p, predicate='dwithin', distance=.4)]
            if near: states[max(near)[1]].append(p)
            else: kept.append(p)
        free = shapely.union_all(kept)
    slivers(.02)
    for key, area in rest(year): take(key, area)
    slivers(.25)
    left = [(round(p.area, 2), [round(v, 1) for v in p.representative_point().coords[0]]) for p in polygons(free) if p.area > .05]
    return year, {k: shapely.union_all(v, grid_size=GRID) for k, v in states.items()}, left

def cells(found):
    """The pieces of land between all lines of all stages, joined where their owners are the same throughout."""
    years = [s[0] for s in STAGES]
    net = shapely.union_all([g.boundary for y in years for g in found[y].values()] + [land().boundary], grid_size=GRID)
    faces = shapely.get_parts(shapely.polygonize([net]))
    spots = shapely.point_on_surface(faces)
    owners = np.full((len(faces), len(years)), '', object)
    for n, y in enumerate(years):
        keys = list(found[y])
        for face, i in shapely.STRtree([found[y][k] for k in keys]).query(spots, predicate='within').T: owners[face, n] = keys[i]
    owners = [tuple(o) for o in owners]
    ground = shapely.STRtree(polygons(land())); inside = set(ground.query(spots, predicate='within')[0])
    whole = defaultdict(list)
    for n, (f, o) in enumerate(zip(faces, owners)):
        if n in inside and any(o): whole[o].append(f)
    return {o: shapely.union_all(g, grid_size=GRID) for o, g in whole.items()}
def clean(pieces, thin, least):
    """Give strips and spots to the neighbour with the longest common line, so that all stages keep the same lines."""
    for _ in range(4):
        parts = [(o, p) for o, g in pieces.items() for p in polygons(g)]
        tree, moved = shapely.STRtree([p for _, p in parts]), 0
        whole = defaultdict(list)
        small = [p.area < least or p.buffer(-thin).area < min(least, p.area * .05) for _, p in parts]
        for (o, p), bad in zip(parts, small):
            if bad:
                near = [(shapely.intersection(p.boundary, parts[i][1].boundary).length * (.2 if small[i] else 1), parts[i][0]) for i in tree.query(p, predicate='intersects') if parts[i][1] is not p]
                near = [x for x in near if x[0] > 0 and x[1] != o]
                if near: o = max(near, key=lambda x: x[0])[1]; moved += 1
                elif p.area < least: continue
            whole[o].append(p)
        pieces = {o: shapely.union_all(g, grid_size=GRID) for o, g in whole.items()}
        if not moved: break
    return pieces

def delta(points):
    out, x, y = [], 0, 0
    for a, b in points:
        out += [a - x, b - y]
        x, y = a, b
    return out
def write(name, pieces, tolerance, unit, thin, least, extra):
    pieces = clean(pieces, thin, least)
    owners = list(pieces)
    simple = shapely.coverage_simplify([pieces[o] for o in owners], tolerance)
    # Each edge between two points with the cells beside it, then the lines between points where three or more meet.
    sides, near = defaultdict(set), defaultdict(set)
    for n, g in enumerate(simple):
        for p in polygons(g):
            for ring in (p.exterior, *p.interiors):
                pts = [(round(x * unit), round(y * unit)) for x, y in ring.coords]
                for a, b in zip(pts, pts[1:]):
                    if a == b: continue
                    sides[min(a, b), max(a, b)] ^= {n}
                    near[a].add(b); near[b].add(a)
    of = lambda a, b: frozenset(sides[min(a, b), max(a, b)])
    knot = {p for p, n in near.items() if len(n) != 2 or len({of(p, q) for q in n}) > 1}
    arcs, beside, done = [], [], set()
    def follow(a, b):
        line = [a, b]; done.add((min(a, b), max(a, b)))
        while line[-1] not in knot and line[-1] != line[0]:
            c = next(q for q in near[line[-1]] if q != line[-2])
            done.add((min(line[-1], c), max(line[-1], c))); line.append(c)
        if of(a, b): arcs.append(line); beside.append(of(a, b))
    for a in sorted(knot):
        for b in sorted(near[a]):
            if (min(a, b), max(a, b)) not in done: follow(a, b)
    for a, b in sorted(sides):
        if (a, b) not in done: follow(a, b)
    def chain(numbers, open_ends=False):
        """Put lines together to rings, or to lines as long as they go on without a fork."""
        ends = defaultdict(list)
        for n in numbers: ends[arcs[n][0]].append(n); ends[arcs[n][-1]].append(~n)
        left, out = set(numbers), []
        start = lambda n: arcs[n][0] if n >= 0 else arcs[~n][-1]
        def grow(n):
            way = [n]; left.discard(n if n >= 0 else ~n)
            while True:
                end = start(~way[-1])
                if not open_ends and end == start(way[0]): return way
                on = [m for m in ends[end] if (m if m >= 0 else ~m) in left]
                if not on or open_ends and len(ends[end]) != 2: return way
                way.append(on[0]); left.discard(on[0] if on[0] >= 0 else ~on[0])
        if open_ends:
            for p in sorted(ends):
                if len(ends[p]) != 2:
                    for n in ends[p]:
                        if (n if n >= 0 else ~n) in left: out.append(grow(n))
        while left: out.append(grow(min(left)))
        return out
    stages = []
    for n, (year, *_) in enumerate(STAGES):
        who = [{owners[i][n] for i in b} for b in beside]
        rims, kinds = defaultdict(list), defaultdict(list)
        for i, (b, o) in enumerate(zip(beside, who)):
            if len(o) < 2 and len(b) > 1: continue
            for key in o - {''}: rims[key].append(i)
            if len(o) < 2 or '' in o: continue
            group = {about(k, year)[0] for k in o}
            # 0 between powers, 1 inside the Confederation or one empire, 2 around the French Empire.
            kinds[2 if 'F' in group and len(group) > 1 else 1 if len(group) == 1 and group <= {'C', 'H', 'F', 'R'} else 0].append(i)
        keys = [k for k in STATES if k in rims]
        rows = [[*about(k, year), chain(rims[k])] for k in keys]
        stages.append(dict(states=rows if name == 'map' else [r[-1] for r in rows], borders=[[kind, *way] for kind in sorted(kinds) for way in chain(kinds[kind], True)]))
        if name == 'detail': stages[-1]['keys'] = keys
    data = dict(extra, arcs=[delta(a) for a in arcs], sheets=stages)
    return data

def main():
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        found = {}
        for year, states, left in pool.map(stage, [s[0] for s in STAGES]):
            found[year] = states
            print(year, len(states), 'states, left over:', left)
    towns = []
    for line in (root / 'data/napoleon-towns.txt').read_text().splitlines():
        if line and not line.startswith('#'):
            rank, kind, x, y, names = line.split(' ', 4)
            en, _, de = names.partition('~')
            towns.append([int(rank), kind, float(x), float(y), en, de or en])
    towns.sort(key=lambda t: t[0])
    pieces = cells(found)
    out = root / 'public/napoleon'
    out.mkdir(exist_ok=True)
    data = write('map', pieces, .02, 1000, .012, 1e-3, dict(stages=STAGES, usual=USUAL, towns=towns))
    fine = write('detail', pieces, .002, 10000, .004, 1.5e-4, {})
    # Both files list the same states in the same order. The overview may lack the smallest.
    for coarse, close in zip(data['sheets'], fine['sheets']):
        keys = close.pop('keys')
        assert len(coarse['states']) == len(keys), (len(coarse['states']), len(keys))
    for name, content in (('map', data), ('detail', fine)):
        (out / (name + '.json')).write_text(json.dumps(content, ensure_ascii=False, separators=(',', ':')) + '\n')
        print(name, len(content['arcs']), 'lines')

if __name__ == '__main__': main()
