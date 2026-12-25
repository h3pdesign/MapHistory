"""Build the borders of Prussia in seventeen stages from 1290 to 1930, and the towns of its map.

Usage: python3 scripts/prussia.py SOURCES   (needs NumPy and Shapely 2.1, takes about ten minutes; years of stages after SOURCES build only these)

SOURCES holds
  cliopatria.geojson        https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0), the stages before 1807
  histogis/                 single_files from https://github.com/acdh-oeaw/histogis-data (CC BY 4.0), the stages from 1815
  ne_10m_land.geojson, ne_10m_lakes.geojson, ne_10m_admin_0_countries.geojson, ne_10m_admin_1_states_provinces.geojson
                            https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)
  ohm-europe.geojson        OpenHistoricalMap (CC0), see europe.py: finer borders of the German states and provinces, see sharpen() in ohm.py

The stage of 1812 comes from public/napoleon. The Free State is the Prussia of 1914 without the land lost
in 1919 to 1922, with the new borders of OpenHistoricalMap (CC0) from ohm-europe.geojson.
Cliopatria follows a coarse grid, so its borders are rounded. Writes public/prussia, described in src/realmsMap.js.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path
import numpy as np
import shapely
import ohm
from realms import ZONE
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

source, root = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
out = root / 'public/prussia'
out.mkdir(exist_ok=True)
window, core = box(-6, 42, 40, 64), box(5, 47.5, 24, 57.5)

# 0 Prussia, 1 land gained since the stage before, 2 Teutonic Order, 3 Brandenburg, 4 Duchy of Prussia,
# 5 other states of the North German Confederation and the Empire, 6 to 11 neighbours.
tints = ['#4a6f9c', '#d9a441', '#7d8791', '#b56a4c', '#7f9fc0', '#b9c6cf', '#d9cfa4', '#c7c795', '#cdbf9f', '#d8b9a0', '#c4b8a8', '#bcc4a6']

# Year of the borders, first and last year of the stage, its name, and the Prussian lands: name in Cliopatria,
# label, place of the label and tint.
stages = [
    (1290, 1226, 1308, 'The Order conquers Prussia', 'Der Orden erobert Preußen', [('Teutonic Order', 'Teutonic Order', 'Deutscher Orden', 20.9, 54.15, 2), ('Margraviate of Brandenburg', 'Brandenburg', 'Brandenburg', 13.3, 52.85, 3)]),
    (1405, 1309, 1410, 'The Order at its height', 'Der Orden auf dem Höhepunkt', [('Teutonic Order', 'Teutonic Order', 'Deutscher Orden', 20.9, 54.15, 2), ('Margraviate of Brandenburg', 'Brandenburg', 'Brandenburg', 13.0, 52.75, 3)]),
    (1440, 1411, 1465, 'First Hohenzollerns', 'Die ersten Hohenzollern', [('Teutonic Order', 'Teutonic Order', 'Deutscher Orden', 20.9, 54.15, 2), ('Electorate of Brandenburg', 'Brandenburg', 'Brandenburg', 13.0, 52.75, 3)]),
    (1500, 1466, 1524, 'Order under Polish overlordship', 'Orden unter polnischer Lehnshoheit', [('Teutonic Order', 'Teutonic Order', 'Deutscher Orden', 21.4, 54.4, 2), ('Electorate of Brandenburg', 'Brandenburg', 'Brandenburg', 13.4, 52.65, 3)]),
    (1600, 1525, 1617, 'Duchy of Prussia', 'Herzogtum Preußen', [('Duchy of Prussia', 'Duchy of Prussia', 'Herzogtum Preußen', 21.4, 54.4, 4), ('Electorate of Brandenburg', 'Brandenburg', 'Brandenburg', 13.4, 52.65, 3)]),
    (1622, 1618, 1647, 'Brandenburg-Prussia', 'Brandenburg-Preußen', [('Brandenburg-Prussia', 'Brandenburg-Prussia', 'Brandenburg-Preußen', 13.4, 52.65, 0)]),
    (1688, 1648, 1700, 'The Great Elector', 'Der Große Kurfürst', [('Brandenburg-Prussia', 'Brandenburg-Prussia', 'Brandenburg-Preußen', 13.8, 52.7, 0)]),
    (1730, 1701, 1739, 'The first kings', 'Die ersten Könige', [('Kingdom of Prussia', 'Kingdom of Prussia', 'Königreich Preußen', 14, 52.8, 0)]),
    (1766, 1740, 1771, 'Silesia', 'Schlesien', [('Kingdom of Prussia', 'Kingdom of Prussia', 'Königreich Preußen', 14, 52.8, 0)]),
    (1786, 1772, 1792, 'First Partition of Poland', 'Erste Teilung Polens', [('Kingdom of Prussia', 'Kingdom of Prussia', 'Königreich Preußen', 14.6, 52.9, 0)]),
    (1797, 1793, 1806, 'Second and Third Partition', 'Zweite und dritte Teilung', [('Kingdom of Prussia', 'Kingdom of Prussia', 'Königreich Preußen', 17, 52.8, 0)]),
    (1812, 1807, 1814, 'After the defeat by Napoleon', 'Nach der Niederlage gegen Napoleon', None),
    (1850, 1815, 1865, 'After the Congress of Vienna', 'Nach dem Wiener Kongress', None),
    (1867, 1866, 1870, 'North German Confederation', 'Norddeutscher Bund', None),
    (1900, 1871, 1918, 'Prussia in the Empire', 'Preußen im Kaiserreich', None),
    (1920, 1919, 1921, 'Free State before the division of Upper Silesia', 'Freistaat vor der Teilung Oberschlesiens', None),
    (1930, 1922, 1944, 'Free State of Prussia', 'Freistaat Preußen', None)]

# Neighbours: name in the sources, English and German label. Others stay without a name.
names = {a: (b, c) for a, b, c in (row.split('|') for row in '''Batavian Republic|Batavian Republic|Batavische Republik
County of Flanders|Flanders|Flandern
Denmark-Norway|Denmark–Norway|Dänemark-Norwegen
Duchies of Poland|Polish duchies|Polnische Herzogtümer
Duchy of Bavaria|Bavaria|Bayern
Duchy of Burgundy|Burgundy|Burgund
Duchy of Courland|Courland|Kurland
Duchy of Greater Poland|Greater Poland|Großpolen
Duchy of Lorraine|Lorraine|Lothringen
Duchy of Masovia|Masovia|Masowien
Duchy of Silesia|Silesia|Schlesien
Duchy of Sandomierz|Sandomierz|Sandomir
Dutch Republic|Dutch Republic|Niederlande
Electorate of Hanover|Hanover|Hannover
Electorate of Saxony|Saxony|Sachsen
French Directory|France|Frankreich
Grand Duchy of Kraków|Kraków|Krakau
Grand Duchy of Lithuania|Lithuania|Litauen
Habsburg Monarchy|Habsburg lands|Habsburgische Länder
Holy Roman Empire Minor States|Holy Roman Empire|Heiliges Römisches Reich
House of Ascania|Wettin lands|Wettinische Länder
House of Habsburg|Austria|Österreich
House of Jagiellon|Poland and Lithuania|Polen und Litauen
Iberian Union|Spanish Netherlands|Spanische Niederlande
Kalmar Union|Kalmar Union|Kalmarer Union
Kingdom of Bohemia|Bohemia|Böhmen
Kingdom of Denmark|Denmark|Dänemark
Kingdom of France|France|Frankreich
Kingdom of Hungary|Hungary|Ungarn
Kingdom of Poland|Poland|Polen
Kingdom of Spain|Spanish Netherlands|Spanische Niederlande
Kingdom of Sweden|Sweden|Schweden
Livonian Conference|Livonia|Livland
Margraviate of Moravia|Moravia|Mähren
Mongol Empire|Golden Horde|Goldene Horde
Ottoman Empire|Ottoman Empire|Osmanisches Reich
Polish-Lithuanian Commonwealth|Poland–Lithuania|Polen-Litauen
Principality of Moldavia|Moldavia|Moldau
Principality of Transylvania|Transylvania|Siebenbürgen
Russian Empire|Russia|Russland
Swedish Empire|Sweden|Schweden
Swiss Confederation|Switzerland|Eidgenossenschaft
Belgique|Belgium|Belgien
France|France|Frankreich
Koninkrijk der Nederlanden|Netherlands|Niederlande
Schweiz|Switzerland|Schweiz
Österreich|Austrian Empire|Kaisertum Österreich
Österreich-Ungarn|Austria-Hungary|Österreich-Ungarn
Rossiya|Russian Empire|Russisches Reich
Polska|Kingdom of Poland|Königreich Polen
Danmark|Denmark|Dänemark
Sverige|Sweden and Norway|Schweden und Norwegen
Hannover|Hanover|Hannover
Hessen-Kassel|Hesse-Kassel|Hessen-Kassel
Hessen-Darmstadt|Hesse-Darmstadt|Hessen-Darmstadt
Nassau|Nassau|Nassau
Holstein|Holstein|Holstein
Braunschweig|Brunswick|Braunschweig
Mecklenburg-Schwerin|Mecklenburg|Mecklenburg
Oldenburg|Oldenburg|Oldenburg
Sachsen|Saxony|Sachsen
Baden|Baden|Baden
Bayern|Bavaria|Bayern
Württemberg|Württemberg|Württemberg
Elsass-Lothringen|Alsace-Lorraine|Elsass-Lothringen
Thüringen|Thuringia|Thüringen
Poland|Poland|Polen
Danzig|Danzig|Danzig
Lithuania|Lithuania|Litauen
Latvia|Latvia|Lettland
Estonia|Estonia|Estland
Czechoslovakia|Czechoslovakia|Tschechoslowakei
Austria|Austria|Österreich
Hungary|Hungary|Ungarn
Romania|Romania|Rumänien
Denmark|Denmark|Dänemark
Sweden|Sweden|Schweden
Norway|Norway|Norwegen
Netherlands|Netherlands|Niederlande
Belgium|Belgium|Belgien
Switzerland|Switzerland|Schweiz
Saarland|Saar|Saargebiet
Soviet Union|Soviet Union|Sowjetunion'''.split('\n'))}

# Regions with the first and last year in which their names are shown.
lands = [row.split('|') for row in '''1226 1410|Pomerelia|Pommerellen|18.1,54.1
1226 1410|Livonia|Livland|25,57.2
1290 1410|Samland|Samland|20.4,54.85
1226 1465|Kulm Land|Kulmer Land|18.9,53.35
1290 1465|Warmia|Ermland|20.5,53.95
1404 1410|Samogitia|Schemaiten|22.4,55.7
1226 1524|Altmark|Altmark|11.6,52.65
1226 1524|Uckermark|Uckermark|13.8,53.2
1402 1465|Neumark|Neumark|15.4,52.95
1466 1771|Royal Prussia|Königliches Preußen|18.3,53.75
1466 1771|Warmia|Ermland|20.5,54
1525 1814|Neumark|Neumark|15.4,52.95
1525 1814|Altmark|Altmark|11.6,52.65
1618 1700|Duchy of Prussia|Herzogtum Preußen|21.4,54.4
1618 1814|Cleves|Kleve|6.2,51.7
1618 1806|Mark|Mark|7.7,51.4
1618 1806|Ravensberg|Ravensberg|8.4,52.1
1648 1814|Farther Pomerania|Hinterpommern|16,54.05
1680 1806|Magdeburg|Magdeburg|11.7,52.15
1648 1806|Halberstadt|Halberstadt|11.1,51.85
1648 1719|Swedish Pomerania|Schwedisch-Vorpommern|13.3,53.95
1701 1814|East Prussia|Ostpreußen|21.4,54.3
1744 1806|East Frisia|Ostfriesland|7.4,53.45
1740 1814|Silesia|Schlesien|16.9,51.2
1772 1814|West Prussia|Westpreußen|18.2,53.9
1772 1806|Netze District|Netzedistrikt|17.7,53.05
1793 1806|South Prussia|Südpreußen|18.4,52
1795 1806|New East Prussia|Neuostpreußen|21.7,53.2
1795 1806|New Silesia|Neuschlesien|19.2,50.55
1792 1806|Ansbach-Bayreuth|Ansbach-Bayreuth|11.2,49.6
1815 1918|Brandenburg|Brandenburg|13.3,52.35
1815 1947|Pomerania|Pommern|15.7,54
1815 1918|Silesia|Schlesien|17,51.1
1815 1918|Posen|Posen|17.3,52.3
1815 1947|Province of Saxony|Provinz Sachsen|11.7,51.75
1815 1947|Westphalia|Westfalen|7.8,51.75
1822 1947|Rhine Province|Rheinprovinz|6.8,50.4
1815 1918|East Prussia|Ostpreußen|21.4,54.3
1815 1918|West Prussia|Westpreußen|18.1,53.85
1850 1947|Hohenzollern|Hohenzollern|9.1,48.25
1866 1947|Schleswig-Holstein|Schleswig-Holstein|9.6,54.3
1866 1947|Hanover|Hannover|9.3,52.75
1866 1947|Hesse-Nassau|Hessen-Nassau|9.2,50.7
1919 1944|Brandenburg|Brandenburg|13.3,52.25
1919 1944|Lower Silesia|Niederschlesien|16.5,51.2
1919 1944|Upper Silesia|Oberschlesien|18,50.55
1919 1944|East Prussia|Ostpreußen|21.2,54.2
1922 1938|Posen-West Prussia|Grenzmark|16.7,53.35'''.split('\n')]
# Rank, position, English and German name, kind, first year on the map if it was founded later.
towns = [row.split('|') for row in '''0|13.405,52.517|Berlin|Berlin|c|1237
0|20.51,54.71|Königsberg|Königsberg|c|1255
0|18.653,54.349|Danzig|Danzig|c|
0|17.032,51.11|Breslau|Breslau|c|
0|19.028,54.04|Marienburg|Marienburg|f|1274
0|6.958,50.941|Cologne|Köln|c|
0|11.635,52.125|Magdeburg|Magdeburg|f|
0|16.373,48.208|Vienna|Wien|c|
0|21.012,52.23|Warsaw|Warschau|c|
0|14.421,50.087|Prague|Prag|c|
0|2.352,48.857|Paris|Paris|c|
0|12.578,55.678|Copenhagen|Kopenhagen|c|
1|13.06,52.4|Potsdam|Potsdam|c|
1|12.55,52.41|Brandenburg|Brandenburg|c|
1|14.561,53.427|Stettin|Stettin|f|
1|18.604,53.011|Thorn|Thorn|f|1231
1|19.405,54.156|Elbing|Elbing|c|1237
1|21.13,55.71|Memel|Memel|f|1252
1|16.92,52.407|Posen|Posen|f|
1|13.738,51.051|Dresden|Dresden|c|
1|12.375,51.34|Leipzig|Leipzig|c|
1|9.735,52.372|Hanover|Hannover|c|
1|9.993,53.551|Hamburg|Hamburg|c|
1|8.682,50.111|Frankfurt|Frankfurt|c|
1|7.628,51.962|Münster|Münster|c|
1|11.575,48.137|Munich|München|c|
1|11.077,49.453|Nuremberg|Nürnberg|c|
1|24.106,56.948|Riga|Riga|c|
1|19.94,50.061|Kraków|Krakau|c|
1|18.07,59.325|Stockholm|Stockholm|c|1252
1|7.012,51.457|Essen|Essen|c|1815
1|25.28,54.687|Vilnius|Wilna|c|
1|4.352,50.847|Brussels|Brüssel|c|
1|8.806,53.076|Bremen|Bremen|c|
2|18.93,53.735|Marienwerder|Marienwerder|f|1233
2|18.426,53.35|Kulm|Kulm|c|1232
2|20.58,54.13|Heilsberg|Heilsberg|f|1241
2|19.68,54.36|Frauenburg|Frauenburg|c|1278
2|21.89,55.08|Tilsit|Tilsit|c|1407
2|22.2,54.59|Gumbinnen|Gumbinnen|c|1724
2|21.38,54.08|Rastenburg|Rastenburg|c|1329
2|20.48,53.78|Allenstein|Allenstein|c|1353
2|19.91,54.65|Pillau|Pillau|f|1626
2|18.0,53.123|Bromberg|Bromberg|c|1346
2|18.75,53.49|Graudenz|Graudenz|f|1291
2|15.57,54.176|Kolberg|Kolberg|f|
2|17.03,54.465|Stolp|Stolp|c|1310
2|13.091,54.314|Stralsund|Stralsund|f|1234
2|13.38,54.096|Greifswald|Greifswald|c|1250
2|14.65,52.583|Küstrin|Küstrin|f|1535
2|14.55,52.347|Frankfurt (Oder)|Frankfurt (Oder)|c|1253
2|13.186,52.536|Spandau|Spandau|f|
2|14.334,51.757|Cottbus|Cottbus|c|
2|12.803,52.924|Neuruppin|Neuruppin|c|1238
2|11.856,52.606|Stendal|Stendal|c|
2|11.61,52.543|Tangermünde|Tangermünde|f|
2|16.09,51.659|Glogau|Glogau|f|
2|16.488,50.843|Schweidnitz|Schweidnitz|f|
2|17.334,50.474|Neisse|Neiße|f|
2|16.65,50.44|Glatz|Glatz|f|
2|17.92,50.67|Oppeln|Oppeln|c|
2|14.985,51.153|Görlitz|Görlitz|c|
2|19.02,50.26|Kattowitz|Kattowitz|c|1865
2|11.97,51.483|Halle|Halle|c|
2|11.029,50.978|Erfurt|Erfurt|f|
2|11.047,51.896|Halberstadt|Halberstadt|c|
2|12.647,51.866|Wittenberg|Wittenberg|c|
2|13.005,51.56|Torgau|Torgau|f|
2|8.917,52.289|Minden|Minden|f|
2|6.14,51.79|Cleves|Kleve|c|
2|6.612,51.658|Wesel|Wesel|f|
2|6.776,51.226|Düsseldorf|Düsseldorf|c|1288
2|7.598,50.356|Koblenz|Koblenz|f|
2|6.084,50.776|Aachen|Aachen|c|
2|6.642,49.757|Trier|Trier|c|
2|7.099,50.735|Bonn|Bonn|c|
2|9.497,51.313|Kassel|Kassel|c|
2|8.24,50.083|Wiesbaden|Wiesbaden|c|
2|10.139,54.323|Kiel|Kiel|c|1242
2|9.434,54.79|Flensburg|Flensburg|c|1284
2|7.206,53.367|Emden|Emden|c|
2|8.11,53.53|Wilhelmshaven|Wilhelmshaven|f|1869
2|10.573,49.3|Ansbach|Ansbach|c|
2|11.577,49.945|Bayreuth|Bayreuth|c|
2|9.0,48.0|Sigmaringen|Sigmaringen|c|
2|8.048,52.279|Osnabrück|Osnabrück|c|
2|9.935,51.533|Göttingen|Göttingen|c|'''.split('\n')]

def parts(area, kind='Polygon'):
    # Two rounds, because a collection can hold multipolygons.
    return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == kind and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def without(area, others):
    """An area less those of the others that touch it."""
    near = [other for other in others if other.intersects(area)]
    return solid(area - unary_union(near)) if near else solid(area)
def feature_list(name): return json.load(open(source / f'{name}.geojson'))['features']
def pack(points, unit):
    flat, x, y = [], 0, 0
    for a, b in points:
        p, q = round(a * unit), round(b * unit)
        if flat and p == x and q == y: continue
        flat += [p - x, q - y]
        x, y = p, q
    return flat
def rings(area, unit, least):
    return [pack(r.coords, unit) for part in parts(area) if part.area >= least for r in (part.exterior, *part.interiors) if Polygon(r).area >= least]
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
def unpack(flat, unit):
    points = np.cumsum(np.array(flat).reshape(-1, 2), 0) / unit
    return Polygon(points) if len(points) > 3 else Polygon()
def drawn(folder, wanted):
    """States of another drawn map. Rings inside rings are holes."""
    heads = json.load(open(root / f'public/{folder}/map.json'))['states']
    fine = json.load(open(root / f'public/{folder}/detail.json'))
    fine = fine['states'] if isinstance(fine, dict) else fine
    found = {}
    for n, (head, flat) in enumerate(zip(heads, fine)):
        area = Polygon()
        for ring in flat: area = area.symmetric_difference(shapely.make_valid(unpack(ring, 10000)))
        name = wanted(n, head)
        if name and not area.is_empty: found[name] = (solid(area) & window, head)
    return found

# The lands of one stage as [area, English name, German name, place of the name, tint]. An entry takes what those above leave.
def cliopatria(states, year, own):
    rows = [[states[key], en, de, (x, y), tint] for key, en, de, x, y, tint in own]
    used = {key for key, *_ in own}
    for key in sorted(states):
        if key not in used and states[key].intersects(core):
            rows.append([states[key], *names.get(key, ('', '')), None, 6 + sum(map(ord, key)) % 6])
    return rows
def histogis(rows, day, first, last='~'):
    return {n: g for s, n, a, z, g in rows if a <= day <= z and first in s and g.intersects(core)}
def modern(stage):
    year = stage[0]
    if year == 1812:
        found, lines = drawn('napoleon', lambda n, head: f'{n}'), []
        for area, (kind, en, de, x, y, *_) in found.values():
            if area.intersects(core): lines.append([area, en, de, (x, y), 0 if en == 'Prussia' else 6 + sum(map(ord, en)) % 6])
        return sorted(lines, key=lambda r: r[4] != 0)
    rows = []
    for file in (source / 'histogis').glob('*.geojson'):
        data = json.load(open(file)); about = data['properties']
        if ('Stateborders' in about['source_name'] or 'Prussia Provinces' in about['source_name']) and about['start_date'] < '1901' and about['end_date'] > '1850':
            area = shapely.make_valid(shape(data['geometry']))
            if area.intersects(core): rows.append((about['source_name'], about['name'], about['start_date'], about['end_date'], solid(solid(area).simplify(.002)) & window))
    pick = lambda day, word, *but: {n: g for s, n, a, z, g in rows if a <= day <= z and word in s and n not in but}
    germans = pick('1867-06-15', 'German States Stateborders') if year > 1850 else pick('1850-11-01', 'German States Stateborders')
    germans.pop('Preußen')
    germans.pop('Norddeutscher Bund', None)
    if year == 1850:
        for name in ('Hohenzollern-Hechingen', 'Hohenzollern-Sigmaringen'): germans.pop(name, None)
        provinces = pick('1850-11-01', 'Prussia Provinces 1850')
        provinces.update(Preußen=pick('1850-11-01', 'Prussia Provinces 1867')['Preußen'])
    elif year == 1867:
        provinces = pick('1868-12-10', 'Prussia Provinces 1867')
        germans.pop('Lauenburg', None)
        provinces['Lauenburg'] = pick('1867-06-15', 'German States')['Lauenburg']
    else:
        provinces = pick('1900-01-01', 'Prussia Provinces 1914')
        provinces['Brandenburg'] = pick('1900-01-01', 'Prussia Provinces 1890')['Brandenburg'] | pick('1900-01-01', 'Prussia Provinces 1890')['Berlin']
        germans.pop('Lauenburg', None)
    # Bergedorf fell to Hamburg in 1868.
    if year > 1850: germans.pop('Bergedorf', None)
    if year <= 1900: germans, provinces = (ohm.sharpen(source, g, {1867: 1872, 1900: 1895}.get(year, year), land) for g in (germans, provinces))
    small = [n for n in germans if n not in names]
    federal = (set(germans) - {'Bayern', 'Württemberg', 'Baden'}) if year == 1867 else set(germans) if year > 1867 else set()
    middle = {1850: (13.6, 52.75), 1867: (13.6, 52.8), 1900: (13.6, 52.8), 1920: (13.5, 52.75), 1930: (13.5, 52.75)}[year]
    label = ('Free State of Prussia', 'Freistaat Preußen') if year > 1900 else ('Kingdom of Prussia', 'Königreich Preußen')
    lines = [[g, *label, middle, 0] for g in provinces.values()]
    def other(name, area, tint=None):
        lines.append([area, *names.get(name, ('', '')), None, 6 + sum(map(ord, name)) % 6 if tint is None else tint])
    if year <= 1900:
        for name, area in germans.items(): other(name, area, 5 if name in federal else None)
        day = {1850: '1850-11-01', 1867: '1867-11-01', 1900: '1900-11-01'}[year]
        if year == 1900: other('Elsass-Lothringen', pick(day, 'German Empire Stateborders')['Deutsches Reich'] & box(5.5, 47.3, 8.4, 49.6), 5)
        for name, area in pick(day, 'Europe Stateborders', 'Bodensee').items(): other(name, area)
        return lines
    known = {f['properties']['id']: f['geometry'] for f in feature_list('ohm-europe') if f['properties']['id'] in {*AROUND.values(), *REICH.values()}}
    state = lambda id: solid(solid(shapely.make_valid(shape(known[id]))) & window)
    today = {name: state(id) for name, id in AROUND.items()}
    today['Saarland'] = solid(today['Saarland'] - state(REICH[1930])) & box(6, 49, 8, 50)
    today = {name: area if name == 'Saarland' else solid(area - state(REICH[year])) for name, area in today.items()}
    lost = solid(unary_union([*today.values()]))
    germans.pop('Waldeck')
    # The Thuringian states had joined in 1920.
    germans['Thüringen'] = solid(unary_union([germans.pop(n) for n in [*germans] if n.startswith(('Sachsen-', 'Reuß', 'Schwarzburg'))]))
    known = [*ohm.states(source, 1925)]
    whole = next(area for level, area in known if level == '3' and area.contains(shapely.Point(13.4, 52.3)))
    provinces = [area for level, area in known if level == '4' and whole.contains(area.representative_point())]
    lines = [[solid(g - lost) & window, *label, middle, 0] for g in provinces]
    for name, area in ohm.sharpen(source, germans, 1925, land).items(): other(name, area, 5)
    for name, area in today.items(): other(name, area)
    return lines

# The states around Germany about 1930 and Germany itself, relations of OpenHistoricalMap. The Saar comes from Germany of 1936.
REICH = {1920: 2696516, 1930: 2696515}
AROUND = dict(Lithuania=2692218, Latvia=2704702, Estonia=2801387, Czechoslovakia=2692233, Austria=2858751, Hungary=2695633, Romania=2693259, Denmark=2850547, Sweden=2692524, Norway=2851798,
              Netherlands=2883430, Belgium=2800293, Luxembourg=2748545, France=2696299, Switzerland=2798802, Poland=2692205, Danzig=2691478, Saarland=2693085)
AROUND['Soviet Union'] = 2851157

def rounded(line):
    if line.length < .05 * len(line.coords) or ZONE.contains(line): return line  # already fine, see borders.py
    points = np.array(line.simplify(.05).coords)
    for _ in range(3):
        if len(points) < 3: break
        a, b = points[:-1], points[1:]
        points = np.vstack([points[:1], np.stack([a * .75 + b * .25, a * .25 + b * .75], 1).reshape(-1, 2)[1:-1], points[-1:]])
    return LineString(points)

def common(rim, body):
    """How much of a narrow rim lies in a body. Where GEOS cannot cut the two, buffer(0) mends the clipped body first."""
    near = shapely.clip_by_rect(body, *rim.bounds)
    for mended in (shapely.make_valid(near), near.buffer(0), shapely.set_precision(shapely.make_valid(near), 1e-5)):
        try: return shapely.intersection(rim, mended, grid_size=1e-6).area
        except shapely.errors.GEOSException: continue
    # The share of the rim's points inside the body tells the same roughly.
    points = shapely.get_coordinates(shapely.segmentize(rim, .005))
    return rim.area * shapely.contains_xy(body, points[:, 0], points[:, 1]).mean()

def build(job):
    stage, rows, before, land = job
    year, first, last, *title, _ = stage
    # What the Prussian lands gained since the stage before. Both sources differ a little, so thin strips do not count.
    if before is not None:
        reach = .13 if year >= 1812 and year < 1867 else .06
        now = unary_union([r[0] for r in rows if r[4] in (0, 4)])
        gain = solid(now - before.buffer(reach, quad_segs=2)).buffer(-.03).buffer(.03 + reach, quad_segs=2) & now
        gain = unary_union([p for p in parts(solid(gain - before.buffer(.01))) if p.area > .02])
        split = []
        for r in rows:
            new = solid(r[0] & gain) if r[4] == 0 else Polygon()
            if new.area > .015: split += [[solid(r[0] - new), *r[1:]], [new, '', '', (0, 0), 1]]
            else: split.append(r)
        rows = split
    wide, loose, earlier = [], [], []
    coarse = year < 1807
    # Where the sources disagree, narrow strips go to the neighbour with the longest common border.
    for n, r in enumerate(rows):
        area = without(r[0], earlier)
        earlier.append(r[0])
        slim = .012 if not coarse else .03
        body = solid(shapely.make_valid(area.buffer(-slim).buffer(slim * 1.15, quad_segs=2)) & area)
        body = unary_union([p for p in parts(body) if p.area > .004])
        loose += parts(solid(area - body))
        wide.append([n, body])
    bodies = [body for _, body in wide]
    shapely.prepare(bodies)
    shares = [[body] for body in bodies]
    for piece in loose:
        if piece.area < 1e-5: continue
        rim = piece.buffer(.01, quad_segs=1)
        near = [n for n, body in enumerate(bodies) if body.intersects(rim)]
        if near: shares[max(near, key=lambda n: common(rim, bodies[n]))].append(piece.buffer(1e-4, quad_segs=1))
    for item, share in zip(wide, shares): item[1] = solid(unary_union(share))
    for n, item in enumerate(wide): item[1] = without(item[1], [other for _, other in wide[:n]])
    taken = solid(unary_union([area for _, area in wide]))
    # Carry every state over the coast, so that the finer coast can cut it, and close gaps between the sources.
    free = solid(land.simplify(.02).buffer(.07, quad_segs=1)) - taken
    for reach in (.06, .15, .4) if coarse else (.03, .08, .2):
        gaps = []
        for item in wide:
            near = solid(item[1].simplify(.01).buffer(reach, quad_segs=1))
            gap = without(near & solid(shapely.clip_by_rect(free, *near.bounds)), gaps)
            gaps.append(gap)
            item[1] = solid(item[1] | gap)
        free = solid(free - unary_union(gaps))
    if coarse:
        owners = [area for _, area in wide]
        shapely.prepare(owners)
        cells = [[] for _ in wide]
        for cell in polygonize(unary_union([rounded(l) for l in parts(linemerge(unary_union([a.boundary for a in owners])), 'LineString')])):
            if cell.area < 1e-4: continue
            inside = cell.representative_point()
            owner = next((n for n, area in enumerate(owners) if area.contains(inside)), None)
            if owner is not None: cells[owner].append(cell)
        wide = [[n, unary_union(c)] for (n, _), c in zip(wide, cells) if c]
    cut = [(n, solid(shapely.set_precision(area & land, 1e-5))) for n, area in wide]
    cut = [(n, area) for n, area in cut if not area.is_empty]
    # States of the same name share one entry.
    heads, index = [], {}
    for n, area in cut:
        _, en, de, where, tint = rows[n]
        key = (en, tint) if en else tint
        if key in index:
            if where is None and area.area > index[key][1]:
                index[key][1] = area.area; heads[index[key][0]][2:4] = middle_of(area)
            continue
        index[key] = [len(heads), area.area]
        heads.append([en, de, *(where or middle_of(area)), tint])
    # Cliopatria holds no finer lines before 1815.
    for suffix, unit, tolerance, least in (('', 1000, .014, 4e-3), ('-detail', 10000, .005 if year < 1815 else .0015, 6e-4)):
        simple = shapely.coverage_simplify([a for _, a in cut], tolerance)
        data = dict(shapes=[[index[(rows[n][1], rows[n][4]) if rows[n][1] else rows[n][4]][0], 0, rings(a, unit, least)] for (n, _), a in zip(cut, simple)])
        if not suffix: data.update(states=heads, lands=[[en, de, *map(float, at.split(','))] for span, en, de, at in lands if int(span.split()[0]) <= last and int(span.split()[1]) >= first and int(span.split()[0]) <= year + 5])
        write(f'{year}{suffix}', data)
    return year, len(cut), round((land.intersection(core) - unary_union([a for _, a in cut])).area, 2)

def middle_of(area):
    """The centre of the widest place, where the name fits best."""
    line = shapely.maximum_inscribed_circle(max(parts(area & window), key=lambda p: p.area).simplify(.05), tolerance=.05)
    return [round(v, 2) for v in line.coords[0]]

if __name__ == '__main__':
    states = {}
    for f in feature_list('cliopatria'):
        about = f['properties']
        if about['Type'] != 'POLITY' or about['Name'][0] == '(': continue
        for year, *_, own in stages:
            if own and about['FromYear'] <= year <= about['ToYear']:
                area = shape(f['geometry'])
                if area.intersects(core): states.setdefault(year, {})[about['Name']] = solid(area) & window
    # Under its Polish kings Saxony is missing in the source.
    states[1730]['Electorate of Saxony'] = states[1766]['Electorate of Saxony']
    states[1730]['Polish-Lithuanian Commonwealth'] -= states[1730]['Electorate of Saxony'].buffer(.1)
    lakes = unary_union([shape(f['geometry']).buffer(0) for f in feature_list('ne_10m_lakes') if f['properties']['scalerank'] <= 2]) & window
    land = unary_union([shape(f['geometry']).buffer(0) & window for f in feature_list('ne_10m_land')])
    land = unary_union([p for p in parts(land) if p.area > 4e-4]) - lakes
    chosen = [s for s in stages if not sys.argv[2:] or str(s[0]) in sys.argv[2:]]
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        table = dict(zip([s[0] for s in stages if not s[5]], pool.map(modern, [s for s in stages if not s[5]])))
        for year, *_, own in stages:
            if own: table[year] = cliopatria(states[year], year, own)
        held = {year: solid(unary_union([r[0] for r in rows if r[4] in (0, 4) or year == 1600 and r[4] == 3])) for year, rows in table.items()}
        years = [s[0] for s in stages]
        jobs = [(s, table[s[0]], held[years[n - 1]] if s[0] >= 1622 else None, land) for n, s in enumerate(stages) if s in chosen]
        for line in pool.map(build, jobs): print(*line, flush=True)
    write('map', dict(tints=tints, usual=1900, own=5, stages=[[year, first, last, en, de] for year, first, last, en, de, _ in stages],
        places=[[int(rank), *map(float, at.split(',')), en, de, kind, int(since or 0)] for rank, at, en, de, kind, since in towns]))
    for file in sorted(out.glob('*.json')): print(file.name, file.stat().st_size // 1024, 'KB')
