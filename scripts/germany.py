"""Build the map of German history: python3 scripts/germany.py FOLDER

FOLDER holds these files, all open data:
  cliopatria.geojson       https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0), borders until 1805 and 1919
  histogis/                single_files of https://github.com/acdh-oeaw/histogis-data (CC BY 4.0): Imperial Circles from
                           1512 to 1792, the German states from 1815 to 1918
  ne_10m_land, ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces .geojson      Natural Earth (public domain)
  viabundus/               nodes.csv and edges.csv of Viabundus 2.1, zenodo.org/records/25012263 (CC BY 4.0)
  monuments.json           castles, palaces and monasteries in Germany from Wikidata (CC0), see MONUMENTS
Needs shapely 2.1 and NumPy.

Each stage shows the borders of one year for a span of years. Cliopatria follows a coarse grid, so its lines are
rounded. The duchies of 925 to 1180, the three kingdoms, the zones of 1945 within Baden-Württemberg and the border
through Berlin are drawn by hand in LINES. src/kingdomMap.js draws the files: map.json, detail.json, monuments.json.
empire.json holds only the outer border of the Empire from 962 to 1805, for the maps of other themes.
"""
import csv, gzip, json, multiprocessing, re, sys
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point, box, shape
from shapely.ops import linemerge, polygonize, unary_union

from realms import pack, parts, smooth

root = Path(__file__).resolve().parents[1]
source, out = Path(sys.argv[1]), root / 'public/germany'
out.mkdir(exist_ok=True)
csv.field_size_limit(10 ** 9)
window = box(1.5, 40.8, 24, 57)

# Colour and name of each group. Capitals mark land outside the Empire or the Confederation.
STATUSES = dict(
    e=('#d9b64f', 'Kingdom and Empire', 'Königreich und Reich'), h=('#cf8a5b', 'Habsburg', 'Habsburg'), b=('#b58cc0', 'Bohemia and Luxembourg', 'Böhmen und Luxemburger'),
    w=('#7f9fc6', 'Wittelsbach: Bavaria and Palatinate', 'Wittelsbach: Bayern und Pfalz'), s=('#7fae78', 'Saxony', 'Sachsen'), p=('#8791a0', 'Brandenburg and Prussia', 'Brandenburg und Preußen'),
    g=('#c26a78', 'Hanover', 'Hannover'), m=('#d9cfa4', 'Smaller states', 'Kleinere Staaten'), c=('#c5ba8b', 'Imperial Circles without their large states', 'Reichskreise ohne ihre großen Staaten'),
    o=('#c4a98c', 'Other lands of the Empire', 'Andere Länder des Reiches'), r=('#8fb6a6', 'Confederation of the Rhine', 'Rheinbund'), F=('#a48bc4', 'Annexed by France', 'Von Frankreich annektiert'),
    P=('#a9b0ba', 'Prussia outside the Empire or Confederation', 'Preußen außerhalb von Reich oder Bund'), L=('#cdbf9f', 'Frankish Middle Kingdom', 'Fränkisches Mittelreich'),
    d=('#d9b64f', 'German Empire and Weimar Republic', 'Deutsches Reich'), x=('#c9705c', 'Annexed in 1938 and 1939', '1938 und 1939 annektiert'), k=('#d9b64f', 'Federal Republic', 'Bundesrepublik'),
    A=('#7f9fc6', 'American zone', 'Amerikanische Zone'), B=('#c9ae62', 'British zone', 'Britische Zone'), Z=('#a48bc4', 'French zone', 'Französische Zone'), S=('#c9705c', 'Soviet zone', 'Sowjetische Zone'),
    D=('#c9705c', 'German Democratic Republic', 'Deutsche Demokratische Republik'), T=('#b9b39a', 'Saar Protectorate', 'Saarprotektorat'), W=('#d9b64f', 'West Berlin', 'West-Berlin'))

# Buttons for the periods: first and last year, name, longitude, latitude and zoom.
PERIODS = [
    (-9, 842, 'Romans, tribes, Franks', 'Römer, Stämme, Franken', 9.5, 50.6, 17), (843, 961, 'East Francia', 'Ostfrankenreich', 10, 50.2, 14), (962, 1137, 'Ottonians and Salians', 'Ottonen und Salier', 10.5, 48.6, 11),
    (1138, 1272, 'Hohenstaufen', 'Staufer', 10.5, 48, 10.5), (1273, 1437, 'Electors and Hanse', 'Kurfürsten und Hanse', 11, 50.3, 15), (1438, 1516, 'Imperial reform', 'Reichsreform', 11, 50, 16),
    (1517, 1617, 'Reformation', 'Reformation', 10.5, 50.8, 18), (1618, 1700, 'Westphalia', 'Westfälischer Frieden', 10.5, 50.8, 18), (1701, 1805, 'End of the Empire', 'Ende des Reiches', 11, 50.8, 17),
    (1806, 1814, 'Confederation of the Rhine', 'Rheinbund', 11, 51, 17), (1815, 1870, 'German Confederation', 'Deutscher Bund', 12, 50.8, 17), (1871, 1918, 'Empire', 'Kaiserreich', 13, 51.3, 18),
    (1919, 1932, 'Weimar', 'Weimar', 13, 51.3, 18), (1933, 1945, 'Dictatorship and war', 'Diktatur und Krieg', 13, 51.2, 18), (1945, 1989, 'Division', 'Teilung', 10.6, 51.2, 24), (1990, 2026, 'Unity', 'Einheit', 10.6, 51.2, 24)]

LINES = dict(
    # The kingdoms of Burgundy and Italy, then the duchies, after maps of about 1000. Accurate to some tens of kilometres.
    burgundy=[[(4.3, 47.6), (5.6, 47.6), (6.8, 47.8), (7.5, 47.55), (8.05, 47.35), (8.3, 46.95), (8.3, 46.5), (7.9, 46.0), (7.0, 45.85), (6.8, 45.1), (7.1, 44.6), (6.95, 44.2), (7.5, 43.6)]],
    italy=[[(6.8, 45.95), (7.9, 46.0), (8.45, 46.45), (9.2, 46.45), (10.1, 46.4), (10.45, 46.55), (11.1, 46.35), (11.7, 46.45), (12.4, 46.68), (13.7, 46.5), (13.75, 45.95), (13.7, 45.3)]],
    duchies=[
        [(3.0, 53.6), (7.0, 53.7), (6.95, 52.9), (6.8, 52.3), (6.75, 51.75), (7.0, 51.4), (7.35, 51.15), (7.55, 50.85), (7.35, 50.55), (7.35, 50.25), (7.1, 49.9), (7.1, 49.5), (7.3, 49.1), (7.15, 48.6), (6.95, 48.1), (6.8, 47.8), (5.6, 47.6), (4.3, 47.6)],
        [(7.55, 50.85), (8.1, 50.95), (8.65, 51.3), (9.35, 51.35), (9.9, 51.35), (10.45, 51.6), (11.5, 51.45), (11.95, 51.2)],
        [(9.9, 51.35), (10.1, 50.9), (10.6, 50.6), (11.3, 50.4), (12.0, 50.35)],
        [(7.3, 49.1), (7.9, 48.97), (8.6, 48.85), (9.3, 48.95), (10.2, 49.05), (10.65, 48.95)],
        [(10.65, 48.95), (10.85, 48.7), (10.9, 48.3), (10.8, 47.8), (10.6, 47.5), (10.3, 47.0), (10.45, 46.55)],
        [(10.65, 48.95), (11.2, 49.1), (11.3, 49.5), (11.7, 49.95), (12.0, 50.35), (12.6, 50.45), (13.6, 50.65)],
        [(12.4, 46.68), (12.9, 47.05), (13.8, 47.4), (15.0, 47.65), (16.8, 47.8)],
        [(12.0, 50.35), (11.7, 50.75), (11.95, 51.2), (11.9, 51.9), (11.8, 52.6), (11.2, 53.1), (10.6, 53.7), (10.75, 54.6)]],
    neckar=[[(7.9, 48.9), (8.15, 48.93), (8.33, 48.9), (8.52, 48.85), (8.75, 48.72), (8.95, 48.62), (9.12, 48.6), (9.25, 48.58), (9.45, 48.53), (9.6, 48.45), (9.75, 48.33), (9.98, 48.3), (10.2, 48.2)]],
    berlin=[[(13.2, 52.72), (13.3, 52.655), (13.345, 52.625), (13.39, 52.625), (13.405, 52.555), (13.375, 52.535), (13.377, 52.508), (13.41, 52.504), (13.445, 52.5), (13.465, 52.48), (13.48, 52.45), (13.51, 52.42), (13.42, 52.405), (13.42, 52.36)]])
DUCHIES = [('Saxony', 'Sachsen', 's', 9.6, 52.4), ('Franconia', 'Franken', 'e', 9, 50.1), ('Swabia', 'Schwaben', 'o', 9.2, 48.2), ('Bavaria', 'Bayern', 'w', 12, 48.5), ('Lotharingia', 'Lothringen', 'b', 5.9, 50.2),
           ('Thuringia', 'Thüringen', 'm', 10.9, 51.0), ('Marches', 'Marken', 'p', 13, 52.2), ('Carinthia', 'Kärnten', 'h', 14.4, 46.9), ('Burgundy', 'Burgund', 'g', 5.8, 46.2), ('Italy', 'Italien', 'm', 10, 45), ('Italy', 'Italien', 'm', 11.3, 43.6)]

def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area, method='structure', keep_collapsed=False), 'Polygon')), 1e-6)
def natural(name): return json.load(open(source / f'{name}.geojson'))['features']
print('sources')
everything = [f for f in natural('cliopatria') if f['properties']['ToYear'] >= 840 and f['properties']['FromYear'] <= 1939 and f['properties']['Type'] == 'POLITY']
countries = {f['properties']['ADM0_A3']: shape(f['geometry']).buffer(0) for f in natural('ne_10m_admin_0_countries') if f['properties']['CONTINENT'] == 'Europe'}
laender = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in natural('ne_10m_admin_1_states_provinces') if f['properties']['adm0_a3'] == 'DEU'}
land = unary_union([(shape(f['geometry']).buffer(0) & window) for f in natural('ne_10m_land')])
land = unary_union([p for p in parts(land, 'Polygon') if p.area > .0008])
shore = land.boundary.buffer(.015, quad_segs=1)
shapely.prepare(shore)

@lru_cache(None)
def realms(year):
    """All states of Cliopatria in a year by name, with '=' as the Empire."""
    found = {}
    for f in everything:
        p = f['properties']
        if not p['FromYear'] <= year <= p['ToYear']: continue
        name = '=' if p['Name'] == '(Holy Roman Empire)' else p['Name']
        if name[0] == '(': continue
        area = shapely.make_valid(shape(f['geometry']))
        if area.intersects(window): found[name] = solid(area & window)
    return found
@lru_cache(None)
def gis(name):
    return solid(shape(json.load(open(source / f'histogis/{name}.geojson'))['geometry']))
def cut(area, *names):
    """Pieces of an area between hand-drawn lines."""
    pieces = parts(area, 'Polygon')
    net = unary_union([LineString(l) for n in names for l in LINES[n]] + [p.exterior for p in pieces] + [r for p in pieces for r in p.interiors])
    whole = shapely.prepared.prep(area)
    return [c for c in polygonize(net) if whole.contains(c.representative_point())]

# States of Cliopatria within the Empire: status and names. The Electorate of Trier there is the Palatinate.
HELD = {
    'House of Habsburg': ('h', 'Habsburg', 'Habsburg'), 'Habsburg Monarchy': ('h', 'Habsburg', 'Habsburg'), 'Kingdom of Spain': ('h', 'Habsburg', 'Habsburg'), 'Iberian Union': ('h', '', ''), 'Duchy of Styria': ('h', 'Styria', 'Steiermark'),
    'Kingdom of Bohemia': ('b', 'Bohemia', 'Böhmen'), 'House of Luxembourg': ('b', 'Luxembourg', 'Luxemburg'), 'Duchy of Luxembourg': ('b', 'Luxembourg', 'Luxemburg'), 'Margraviate of Moravia': ('b', 'Moravia', 'Mähren'),
    'Duchy of Bavaria': ('w', 'Bavaria', 'Bayern'), 'House of Wittelsbach': ('w', 'Wittelsbach', 'Wittelsbach'), 'Electorate of Trier': ('w', 'Palatinate', 'Pfalz'),
    'House of Ascania': ('s', 'Saxony', 'Sachsen'), 'Electorate of Saxony': ('s', 'Saxony', 'Sachsen'),
    'Margraviate of Brandenburg': ('p', 'Brandenburg', 'Brandenburg'), 'Electorate of Brandenburg': ('p', 'Brandenburg', 'Brandenburg'), 'Brandenburg-Prussia': ('p', 'Brandenburg', 'Brandenburg'), 'Kingdom of Prussia': ('p', 'Prussia', 'Preußen'),
    'Electorate of Hanover': ('g', 'Hanover', 'Hannover'), 'Kingdom of Hanover': ('g', 'Hanover', 'Hannover'),
    'House of Hohenstaufen': ('e', 'Hohenstaufen', 'Staufer'), 'Swiss Confederation': ('o', 'Swiss Confederation', 'Eidgenossenschaft'), 'Duchy of Lorraine': ('o', 'Lorraine', 'Lothringen'), 'Duchy of Savoy': ('o', 'Savoy', 'Savoyen'), 'County of Savoy': ('o', 'Savoy', 'Savoyen'),
    'Free County of Burgundy': ('o', 'Free County of Burgundy', 'Freigrafschaft Burgund'), 'County of Brabant': ('o', 'Brabant', 'Brabant'), 'County of Holland': ('o', 'Holland', 'Holland'), 'Duchy of Milan': ('o', 'Milan', 'Mailand'), 'Republic of Florence': ('o', 'Florence', 'Florenz'),
    'Patriarchate of Aquileia': ('o', 'Aquileia', 'Aquileia'), 'Duchy of Burgundy': ('o', 'Burgundy', 'Burgund'), 'Dutch Republic': ('o', 'Dutch Republic', 'Niederlande'),
    'Electorate of Baden': ('m', 'Baden', 'Baden'), 'Electorate of Württemberg': ('m', 'Württemberg', 'Württemberg'), 'Electorate of Hesse': ('m', 'Hesse', 'Hessen'), 'Electorate of Salzburg': ('m', 'Salzburg', 'Salzburg')}
CIRCLES = dict(zip('bayerischer burgundischer frankischer kurrheinischer niederrheinisch-westfalischer niedersachsischer oberrheinischer obersachsischer osterreichischer schwabischer'.split(), [
    ('Bavarian Circle', 'Bayerischer Kreis'), ('Burgundian Circle', 'Burgundischer Kreis'), ('Franconian Circle', 'Fränkischer Kreis'), ('Electoral Rhine', 'Kurrheinischer Kreis'), ('Westphalian Circle', 'Westfälischer Kreis'),
    ('Lower Saxon Circle', 'Niedersächsischer Kreis'), ('Upper Rhenish Circle', 'Oberrheinischer Kreis'), ('Upper Saxon Circle', 'Obersächsischer Kreis'), ('Austrian Circle', 'Österreichischer Kreis'), ('Swabian Circle', 'Schwäbischer Kreis')]))

def early(year, mode=''):
    """The Empire without inner states until 1259: whole, in its kingdoms or in its duchies."""
    known, rows = realms(year), []
    if year < 911: rows.append(('e', 'East Francia', 'Ostfrankenreich', known['East Franks']))
    else: area = known['Kingdom of Germany'] if year < 962 else max(parts(known['='], 'Polygon'), key=lambda p: p.area)
    if year < 870: rows.append(('L', 'Lotharingia and Italy', 'Lotharingien und Italien', known['Lotharingia']))
    if year < 911: return rows
    if not mode: return [('e', 'Kingdom of Germany', 'Königreich der Deutschen', area)]
    if year >= 1003:
        bohemia = realms(1220)['Kingdom of Bohemia'] & area
        rows.append(('b', 'Bohemia', 'Böhmen', bohemia)); area = solid(area - bohemia)
    if mode == 'kingdoms':
        for piece in cut(area, 'burgundy', 'italy'):
            c = piece.representative_point()
            south = any(piece.contains(Point(*p)) for p in ((10, 45), (11.3, 43.6)))
            west = piece.contains(Point(5.8, 46.2))
            rows.append(('m', 'Kingdom of Italy', 'Königreich Italien', piece) if south else ('g', 'Kingdom of Burgundy', 'Königreich Burgund', piece) if west else
                        ('e', 'Kingdom of Germany', 'Königreich der Deutschen', piece) if piece.area > 20 else ('e', '', '', piece))
        return rows
    pieces = cut(area, 'duchies', *(['italy'] if year >= 962 else []), *(['burgundy'] if year >= 1003 else []))
    # Burgundy came to the Empire in 1033.
    if year < 1033: pieces = [p for p in pieces if not p.contains(Point(5.8, 46.2))]
    seeds = [(d, Point(*d[3:])) for d in DUCHIES]
    named = [(next((d for d, p in seeds if piece.contains(p)), None), piece) for piece in pieces]
    # Small pieces beside the lines belong to the duchy with the longest common border.
    whole = defaultdict(list)
    for d, piece in named:
        if d is None: d = max(((piece.boundary & q.boundary.buffer(.01)).length, i) for i, (e, q) in enumerate(named) if e)[1]; d = named[d][0]
        whole[d[:3]].append(piece)
    return rows + [(status, en, de, unary_union(p)) for (en, de, status), p in whole.items()]

def middle(year):
    """States of Cliopatria from 1260 to 1458."""
    known = realms(year)
    limit = known['='] - unary_union([a for n, a in known.items() if n == 'Teutonic Order' or n.startswith('Duch') and ('Poland' in n or 'Silesia' in n or 'Masovia' in n or n in ('Duchy of Opole', 'Duchy of Głogów', 'Duchy of Sandomierz', 'Duchy of Jawor', 'Duchy of Legnica', 'Duchy of Bytom', 'Duchy of Racibórz'))])
    limit = solid(max(parts(limit, 'Polygon'), key=lambda p: p.area))
    rows = [(*HELD[n], a & limit) for n, a in known.items() if n in HELD and (a & limit).area > .02]
    if year == 1340:
        # The Wittelsbach held Brandenburg from 1323 to 1373. Cliopatria gives them one area.
        rows = [r for r in rows if r[1] != 'Brandenburg']
        for en, de, side in (('Brandenburg', 'Brandenburg', box(0, 50.5, 30, 60)), ('Bavaria', 'Bayern', box(0, 40, 30, 50.5))): rows.append(('w', en, de, known['Margraviate of Brandenburg'] & limit & side))
    rest = limit - unary_union([a for *_, a in rows]).buffer(.01)
    # The minor states of Germany, without those of Italy and Burgundy.
    for piece in cut(rest, 'italy', 'burgundy'):
        south = piece.representative_point().y < 46.4 and piece.representative_point().x > 7
        rows.append(('o' if south or piece.representative_point().x < 6.6 and piece.representative_point().y < 47.6 else 'm', '', '', piece))
    return rows

def circled(year, circles):
    """The Empire with the shape of its Imperial Circles, and the large states from Cliopatria within them."""
    known, span = realms(year), {1512: '1512-01-01_1554-12-31', 1555: '1555-01-01_1647-12-31', 1648: '1648-01-01_1791-12-31', 1792: '1792-01-01_1792-12-31'}[circles]
    # Savoy and the Italian lands had left the business of the Empire.
    north = window - box(1, 40, 14, 46.05) - box(1, 40, 6.9, 46.55)
    areas = {n: gis(f'{n}-kreis__{span}') & north for n in CIRCLES}
    free = gis(f'kreisfreies-gebiet__{span}') & north
    swiss = free & box(5.5, 45, 10.8, 48)
    crown = gis('kreisfreies-gebiet__1512-01-01_1554-12-31') & box(11.5, 48, 20, 52.6)
    limit = solid(unary_union([*areas.values(), free, crown]))
    rows = []
    if year < 1548: rows.append(('o', 'Swiss Confederation', 'Eidgenossenschaft', swiss))
    limit -= swiss
    known = {'Electorate of Saxony': realms(1770)['Electorate of Saxony'], **known}
    if year < 1635: rows.append(('b', 'Bohemia', 'Böhmen', crown) if year < 1526 else ('h', 'Bohemia and Silesia', 'Böhmen und Schlesien', crown))
    for name in ('Dutch Republic', 'Electorate of Trier', 'Duchy of Bavaria', 'Electorate of Saxony', 'House of Ascania', 'Electorate of Brandenburg', 'Brandenburg-Prussia', 'Kingdom of Prussia', 'Electorate of Hanover', 'Kingdom of Hanover',
                 'Duchy of Lorraine', 'Electorate of Baden', 'Electorate of Württemberg', 'Electorate of Hesse', 'Electorate of Salzburg'):
        if name in known and not (name == 'Dutch Republic' and year >= 1648): rows.append((*HELD[name], known[name] & limit))
    for name in ('Brandenburg-Prussia', 'Kingdom of Prussia'):
        if name in known: rows.append(('P', 'Duchy of Prussia' if year < 1701 else '', 'Herzogtum Preußen' if year < 1701 else '', known[name] - limit.buffer(.12)))
    if year >= 1742:
        # Prussia took Silesia. The strips left between the two sources go with it.
        rest = crown - known['Kingdom of Prussia']
        rows.append(('p', '', '', rest - rest.buffer(-.15).buffer(.17))); crown = rest & rest.buffer(-.15).buffer(.17)
    if year >= 1635: rows.append(('h', 'Bohemia and Silesia' if year < 1740 else 'Bohemia', 'Böhmen und Schlesien' if year < 1740 else 'Böhmen', crown))
    rows.append(('h', 'Austria', 'Österreich', areas.pop('osterreichischer')))
    low = areas.pop('burgundischer')
    names = ('Netherlands', 'Niederlande') if year < 1581 else ('Spanish Netherlands', 'Spanische Niederlande') if year < 1714 else ('Austrian Netherlands', 'Österreichische Niederlande')
    rows.append(('h', *names, low) if year < 1794 else ('F', '', '', low))
    if year >= 1798: rows.insert(0, ('F', 'Left bank of the Rhine', 'Linkes Rheinufer', next(known[n] for n in ('French Directory', 'French Consulate', 'First French Empire') if n in known) & limit))
    return rows + [('c', *CIRCLES[n], a) for n, a in areas.items()] + [('c', '', '', limit)]

NAMES = {'Bayern': 'Bavaria', 'Hannover': 'Hanover', 'Sachsen': 'Saxony', 'Braunschweig': 'Brunswick', 'Holstein': 'Holstein', 'Hessen-Kassel': 'Electoral Hesse', 'Hessen-Darmstadt': 'Hesse', 'Lübeck': 'Lübeck', 'Preußen': 'Prussia',
         'Sachsen-Weimar-Eisenach': 'Saxe-Weimar', 'Sachsen-Meiningen': 'Saxe-Meiningen', 'Sachsen-Coburg und Gotha': 'Saxe-Coburg-Gotha', 'Sachsen-Altenburg': 'Saxe-Altenburg', 'Thüringen': 'Thuringia', 'Niedersachsen': 'Lower Saxony',
         'Nordrhein-Westfalen': 'North Rhine-Westphalia', 'Rheinland-Pfalz': 'Rhineland-Palatinate', 'Sachsen-Anhalt': 'Saxony-Anhalt', 'Mecklenburg-Vorpommern': 'Mecklenburg-Western Pomerania', 'Hessen': 'Hesse', 'Saarland': 'Saarland'}
def german(name): return NAMES.get(name, name), name
@lru_cache(None)
def states(day):
    """The German states of HistoGIS on a day."""
    found = {}
    for file in sorted((source / 'histogis').glob('*.geojson')):
        first, last = file.stem.split('__')[1].split('_')
        if not first <= day <= last or first < '1815' or last < '1849' and day > '1849': continue
        p = json.load(open(file))['properties']
        if p['source_name'].startswith('German States') and not re.match('deutsch|norddeutsch', file.stem): found[p['name']] = file.stem
    return found
def of(name): return {'Preußen': 'p', 'Bayern': 'w', 'Sachsen': 's', 'Hannover': 'g'}.get(name, 'm')
AUSTRIA = ['konigreich-bohmen__1815-06-09_1867-12-21', 'markgrafschaft-mahren__1815-06-09_1867-12-21', 'herzogtum-ober-und-niederschlesien__1815-06-09_1867-12-21', 'erzherzogtum-osterreich-ob-der-enns__1815-06-09_1849-03-04',
           'erzherzogtum-osterreich-unter-der-enns__1815-06-09_1867-12-21', 'herzogtum-steiermark__1815-06-09_1867-12-21', 'gefurstete-grafschaft-tirol-mit-dem-lande-vorarlberg__1815-06-09_1860-10-20', 'konigreich-illyrien__1815-06-09_1849-03-04']
EAST = ['ostpreuen__1815-06-09_1829-12-02', 'westpreuen__1815-06-09_1829-12-02', 'posen__1815-06-09_1870-12-31']
def rhine():
    """1812, from the map of Napoleonic Europe in public/napoleon."""
    data, rows = json.load(open(root / 'public/napoleon/map.json')), []
    limit = solid(unary_union([gis(f'{n}-kreis__1648-01-01_1791-12-31') for n in [*CIRCLES]] + [gis('kreisfreies-gebiet__1648-01-01_1791-12-31'), gis('kreisfreies-gebiet__1512-01-01_1554-12-31') & box(11.5, 48, 20, 52.6)]) - box(1, 40, 14, 46.05) - box(1, 40, 6.9, 46.55))
    for group, en, de, *_, rings in data['states']:
        area = None
        for r in rings:
            p = shapely.Polygon(np.cumsum(np.array(r, float).reshape(-1, 2), 0) / 1000).buffer(0)
            area = p if area is None else area ^ p
        area = solid(area & window)
        if group == 'F': rows.append(('F', '', '', area & limit))
        elif group == 'C': rows.append(('w' if en == 'Bavaria' else 's' if en == 'Saxony' else 'r', en, de, area))
        elif group == 'P': rows.append(('p', en, de, area))
        elif group == 'A': rows.append(('h', 'Austria', 'Österreich', area & limit))
    return rows
def bund():
    rows = [(of(n), *(german(n) if gis(f).area > .25 else ('', '')), gis(f)) for n, f in states('1840-01-01').items() if n != 'Preußen']
    whole, east = gis(states('1840-01-01')['Preußen']), unary_union([gis(n) for n in EAST])
    return rows + [('p', 'Prussia', 'Preußen', whole - east), ('P', 'East Prussia, West Prussia, Posen', 'Ostpreußen, Westpreußen, Posen', whole & east), ('h', 'Austria', 'Österreich', unary_union([gis(n) for n in AUSTRIA])), ('m', 'Luxembourg', 'Luxemburg', gis('letzebuerg__1839-04-09_1919-12-31'))]
def north():
    lines = states('1867-06-01')
    return [(of(n), *(german(n) if gis(f).area > .25 else ('', '')), gis(f)) for n, f in lines.items()]
def empire():
    alsace = gis('deutsches-reich__1871-02-27_1919-12-31') - gis('deutsches-reich__1871-01-01_1871-02-26').buffer(.002)
    return [*north(), ('m', 'Alsace-Lorraine', 'Elsass-Lothringen', unary_union([p for p in parts(alsace, 'Polygon') if p.area > .1]))]
def republic():
    known = realms(1924)
    lost = unary_union([countries[c] for c in ('FRA', 'BEL', 'DNK', 'CZE')] + [known[n] for n in known if n in ('Second Polish Republic', 'Free City of Danzig', 'Lithuania', 'Republic of Lithuania')] + [box(21, 55.27, 23, 56)])
    area = gis('deutsches-reich__1871-02-27_1919-12-31') - lost
    return solid(unary_union([p for p in parts(area.buffer(-.03).buffer(.03), 'Polygon') if p.area > .02]))
def weimar(): return [('d', 'Germany', 'Deutsches Reich', republic())]
def dictatorship():
    base, wide = republic(), realms(1938).get('Nazi Germany')
    austria = countries['AUT']
    sudeten = (wide & countries['CZE']) - base
    return [('d', 'Germany', 'Deutsches Reich', base), ('x', 'Austria', 'Österreich', austria), ('x', 'Sudetenland', 'Sudetenland', sudeten - austria)]
ZONES = dict(A='Bayern Hessen Bremen', B='Schleswig-Holstein Hamburg Niedersachsen Nordrhein-Westfalen', Z='Rheinland-Pfalz', S='Brandenburg Mecklenburg-Vorpommern Sachsen Sachsen-Anhalt Thüringen')
def berlin(): return sorted(cut(laender['Berlin'], 'berlin'), key=lambda p: p.centroid.x)
def divided(year):
    south = sorted((c for c in cut(laender['Baden-Württemberg'], 'neckar') if c.area > .1), key=lambda p: -p.centroid.y)
    city = [c for c in berlin() if c.area > .005]
    west, east = unary_union([c for c in city if c.centroid.x < 13.4]), unary_union([c for c in city if c.centroid.x >= 13.4])
    zone = {k: unary_union([laender[n] for n in v.split()]) for k, v in ZONES.items()}
    if year < 1949:
        return [('T', 'Saar', 'Saar', laender['Saarland']), ('A', 'American zone', 'Amerikanische Zone', zone['A'] | south[0]), ('B', 'British zone', 'Britische Zone', zone['B']), ('Z', 'French zone', 'Französische Zone', zone['Z'] | south[1]),
                ('S', 'Soviet zone', 'Sowjetische Zone', zone['S'] | east), ('W', 'Berlin (West)', 'Berlin (West)', west)]
    west_land = unary_union([zone[k] for k in 'ABZ'] + south)
    return [('T', 'Saar', 'Saar', laender['Saarland'])] * (year < 1957) + [('k', 'Federal Republic', 'Bundesrepublik', west_land | laender['Saarland'] if year >= 1957 else west_land), ('D', 'GDR', 'DDR', zone['S'] | east), ('W', 'Berlin (West)', 'Berlin (West)', west)]
def unity(): return [('k', *german(n), a) for n, a in laender.items()]

# First and last year, the borders, and how to treat their lines: Cliopatria is rounded.
STAGES = [
    (843, 869, lambda: early(850), 1), (870, 910, lambda: early(875), 1), (911, 924, lambda: early(919), 1), (925, 961, lambda: early(936, 'duchies'), 1), (962, 1002, lambda: early(965, 'duchies'), 1),
    (1003, 1032, lambda: early(1020, 'duchies'), 1), (1033, 1137, lambda: early(1080, 'duchies'), 1), (1138, 1180, lambda: early(1155, 'duchies'), 1), (1181, 1259, lambda: early(1230, 'kingdoms'), 1),
    (1260, 1272, lambda: middle(1265), 1), (1273, 1322, lambda: middle(1290), 1), (1323, 1372, lambda: middle(1340), 1), (1373, 1414, lambda: middle(1380), 1), (1415, 1458, lambda: middle(1440), 1),
    (1459, 1525, lambda: circled(1500, 1512), 1), (1526, 1547, lambda: circled(1530, 1512), 1), (1548, 1580, lambda: circled(1560, 1555), 1), (1581, 1647, lambda: circled(1618, 1555), 1), (1648, 1700, lambda: circled(1670, 1648), 1),
    (1701, 1741, lambda: circled(1725, 1648), 1), (1742, 1794, lambda: circled(1770, 1648), 1), (1795, 1802, lambda: circled(1798, 1792), 1), (1803, 1805, lambda: circled(1804, 1792), 1),
    (1806, 1814, rhine, 0), (1815, 1866, bund, 0), (1867, 1870, north, 0), (1871, 1918, empire, 0), (1919, 1937, weimar, 0), (1938, 1944, dictatorship, 0), (1945, 1948, lambda: divided(1947), 0), (1949, 1956, lambda: divided(1950), 0),
    (1957, 1989, lambda: divided(1960), 0), (1990, 9999, unity, 0)]

def merged(lines):
    """Lines joined end to end."""
    net = unary_union(lines)
    return parts(linemerge(net) if net.geom_type == 'MultiLineString' else net, 'LineString')
def fit(rows):
    """Areas without overlaps, the first row winning, carried to the coast of Natural Earth."""
    found, taken = [], None
    for status, en, de, area in rows:
        area = solid(area) if taken is None else solid(solid(area) - taken)
        taken = area if taken is None else solid(taken | area)
        if area.area > .0003: found.append([status, en, de, area])
    # Slivers between the sources, and the strip between their coast and the finer one.
    closed = taken.buffer(.04, quad_segs=2).buffer(-.04, quad_segs=2)
    gap = (closed | (taken.buffer(.1, quad_segs=2) & land.boundary.buffer(.1, quad_segs=1))) & land
    foreign = unary_union([countries[c] for c in ('DNK', 'SWE')]) if not any(r[2] in ('Holstein',) for r in rows) else shapely.Point()
    gap = solid(gap - taken - foreign)
    shards = parts(gap, 'Polygon')
    tree = shapely.STRtree([r[3] for r in found])
    more = defaultdict(list)
    for shard in shards:
        near = tree.query(shard, predicate='dwithin', distance=.02)
        if not len(near): continue
        # A long strip along the coast is shared out between those who touch it.
        if len(near) > 1 and shard.area > .003:
            left = shard
            for i in near:
                piece = left & found[i][3].buffer(.11, quad_segs=2)
                more[i].append(piece); left = left - piece
        else: more[max(near, key=lambda i: (shard.boundary & found[i][3].buffer(.003)).length)].append(shard)
    rows = []
    for i, r in enumerate(found):
        area = solid(unary_union([r[3], *more[i]]) & land)
        rows.append((*r[:3], area))
    return rows

def pieces(rows, rounded):
    """Lines between the areas, simplified for the overview and for close views, and the areas between them."""
    arcs = []
    for l in merged([a.boundary for *_, a in rows]):
        coast = shore.intersects(l) and (shore & l).length > l.length * .5
        arcs.append(smooth(l) if rounded and not coast else l)
    tree, result = shapely.STRtree([a for *_, a in rows]), []
    for near, unit in ((.02, 1000), (.0032 if not rounded else .0046, 10000)):
        lines = [a.simplify(near) for a in arcs]
        cells = [c for c in polygonize(unary_union(lines)) if c.area > (.004 if unit == 1000 else .0007)]
        areas, sides = [[] for _ in rows], defaultdict(set)
        for c in cells:
            hit = tree.query(c.representative_point(), predicate='within')
            if not len(hit): continue
            areas[hit[0]].append(c)
        kept = []
        for i, cs in enumerate(areas):
            whole = parts(unary_union(cs), 'Polygon') if cs else []
            kept.append([pack(r.coords, unit) for p in whole for r in (p.exterior, *p.interiors)])
            for p in whole:
                for r in (p.exterior, *p.interiors):
                    c = list(r.coords)
                    for a, b in zip(c, c[1:]): sides[tuple(sorted((a, b)))].add(i)
        shared = defaultdict(list)
        for stretch, own in sides.items():
            if len(own) == 2: shared[tuple(sorted(own))].append(stretch)
            # A side with one owner is the outer border, unless it is the coast.
            elif not shore.intersects(Point((stretch[0][0] + stretch[1][0]) / 2, (stretch[0][1] + stretch[1][1]) / 2)): shared[-1, next(iter(own))].append(stretch)
        borders = [[a, b, *pack(l.coords, unit)] for (a, b), s in sorted(shared.items()) for l in merged([LineString(x) for x in s]) if a >= 0 or l.length > .06]
        result.append((kept, borders))
    return result

# Statuses within the Empire, whose border src/empireBorder.js draws on the maps of other themes.
INSIDE = set('ehbwspgmco')
def filled(own):
    """The land of these areas together, with the small gaps between them closed."""
    rings = []
    for i in own:
        for ring in coarse[0][i]:
            line = np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / 1000
            if len(line) > 3: rings.append(shapely.Polygon(line).buffer(0))
    # A ring within another is a hole.
    whole = shapely.Polygon()
    for ring in sorted(rings, key=lambda r: -r.area): whole = whole.symmetric_difference(ring)
    whole = whole.buffer(.06, quad_segs=2).buffer(-.06, quad_segs=2) & land
    return [shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > .15]) for p in parts(whole, 'Polygon')]
def outline(own):
    """The border of the Empire from the areas of its stage, without the coast and small exclaves."""
    border = unary_union([p.boundary for p in filled(own) if p.area > .05]).simplify(.015) - shore
    return [pack(l.coords, 1000) for l in merged([border]) if l.length > .06]
def outside(borders, unit, near):
    """The borders without the edges of small gaps in the middle of a stage."""
    return [b for b in borders if b[0] >= 0 or near[b[1]].intersects(LineString(np.cumsum(np.array(b[2:]).reshape(-1, 2), axis=0) / unit).interpolate(.5, normalized=True))]

def stage(index):
    """One stage: its rows with names, and its areas and borders twice."""
    first, last, make, rounded = STAGES[index]
    rows = fit(make())
    drawn = pieces(rows, rounded)
    # A name stands where its largest area is widest, and only once.
    best = {}
    for i, (status, en, de, area) in enumerate(rows):
        big = max(parts(area, 'Polygon'), key=lambda p: p.area)
        if en and big.area > best.get(en, (0,))[0]: best[en] = (big.area, i, shapely.maximum_inscribed_circle(big, .05).coords[0])
    named = []
    for i, (status, en, de, area) in enumerate(rows):
        own = best.get(en, (0, -1))
        named.append([first, last, status, i, *([en, de, round(own[2][0], 2), round(own[2][1], 2)] if own[1] == i else ['', '', 0, 0])])
    return named, drawn

map_rows, coarse, fine = [], ([], []), ([], [])
only = [int(a) for a in sys.argv[2:]]
with multiprocessing.get_context('fork').Pool() as pool:
    for named, drawn in pool.imap(stage, [i for i, s in enumerate(STAGES) if not only or s[0] in only]):
        start = len(coarse[0])
        for (areas, borders), target in zip(drawn, (coarse, fine)):
            target[0].extend(areas)
            target[1].extend([a if a < 0 else a + start, b + start, *line] for a, b, *line in borders)
        map_rows += [[*r[:3], [start + r[3]], *r[4:]] for r in named]
        print(named[0][0], len(named), ', '.join(r[4] for r in named if r[4])[:150], flush=True)

print('border of the Empire')
together = defaultdict(list)
for first, last, status, own, *_ in map_rows: together[first] += own
edge = {}
for own in together.values():
    edges = shapely.prepared.prep(unary_union([p.boundary for p in filled(own)]).buffer(.03))
    for i in own: edge[i] = edges
coarse, fine = (coarse[0], outside(coarse[1], 1000, edge)), (fine[0], outside(fine[1], 10000, edge))
inside = defaultdict(list)
for first, last, status, own, *_ in map_rows:
    if 962 <= first < 1806 and status in INSIDE: inside[first, last] += own
empire_rows = [[*years, outline(own)] for years, own in sorted(inside.items())]

print('roads and towns')
region = box(4.2, 46.8, 17.5, 55.1)
year = lambda text, other: int(text) if re.fullmatch(r'\d+', text or '') else other
groups = defaultdict(list)
for e in csv.DictReader(open(source / 'viabundus/edges.csv', encoding='utf-8-sig')):
    if e['type'] != 'land' or not e['geometry'].startswith('LINESTRING') or int(e['zoomlevel']) > 3: continue
    g = shapely.from_wkt(e['geometry'])
    if g.intersects(region): groups[0, int(e['zoomlevel']), year(e['fromyear'], 0), year(e['toyear'], 9999)].append(g)
def ways(tolerance, unit):
    return [[*key, *pack(l.simplify(tolerance).coords, unit)] for key, g in sorted(groups.items()) for l in merged(g)]
# Towns by hand: rank, first and last year on the map, place, names. They come before those of Viabundus.
towns, seen, sites, home = [], [], [], shapely.prepared.prep(unary_union(list(laender.values())))
for text in open(root / 'data/germany-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d*))?', span).groups()
    row = [int(rank), int(first), int(last or 9999), *map(float, at.split(',')), *names]
    if kind == 't': towns.append(row); seen.append(row[3:5])
    else: sites.append([kind, *row])
for n in csv.DictReader(open(source / 'viabundus/nodes.csv', encoding='utf-8-sig')):
    if n['Is_Town'] not in ('t', '1', 'true', 'True', 'TRUE', 'y'): continue
    x, y = float(n['longitude']), float(n['latitude'])
    if not home.contains(Point(x, y)): continue
    if any(abs(x - a) < .05 and abs(y - b) < .03 for a, b in seen): continue
    name = n['name'].strip().replace('Reuterstadt ', '').removesuffix(', Lutherstadt')
    towns.append([2, year(n['Town_From'], 1200), year(n['Town_To'], 9999), round(x, 4), round(y, 4), name])
towns.sort(key=lambda t: t[0])

print('monuments')
# Name, first year from which they show, and their Wikidata classes. The first kind waits for the closest views.
MONUMENTS = [('Castle mounds', 'Burgställe', 1000, 'Q1021645', 'Castle mound', 'Burgstall'), ('Castles', 'Burgen', 1000, 'Q23413 Q17715832', 'Castle', 'Burg'), ('Hillforts', 'Wallanlagen', -800, 'Q744099', 'Hillfort', 'Wallanlage'), ('Monasteries', 'Klöster', 750, 'Q44613 Q160742', 'Monastery', 'Kloster'), ('Palaces', 'Schlösser', 1500, 'Q751876 Q16560', 'Palace', 'Schloss')]
kinds, best = {q: i for i, k in enumerate(MONUMENTS) for q in k[3].split()}, {}
for q, rows in json.load(open(source / 'monuments.json')).items():
    for ident, at, name, links in rows:
        m = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', at)
        if q not in kinds or not m or not links: continue
        if ident not in best or kinds[q] < best[ident][0]: best[ident] = (kinds[q], *map(float, m.groups()), name, links)
grid, named = defaultdict(list), []
for kind, x, y, name, links in sorted(best.values(), key=lambda b: -b[4]):
    if not (5.8 < x < 15.1 and 47.2 < y < 55.1): continue
    grid[kind, int(x * 2), int(y * 2)].append((x, y))
    if name and not re.match(r'Q\d+$', name): named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], 0] for k in MONUMENTS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)

def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text + '\n', encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(stages=1, statuses=STATUSES, periods=PERIODS, rows=map_rows, areas=coarse[0], borders=coarse[1], roads=[w for w in ways(.012, 1000) if w[1] < 3], towns=towns, sites=sites, posts=[], rings=[], walls=[], lakes=[]))
save('detail', dict(areas=fine[0], borders=fine[1], roads=ways(.002, 10000), rivers=[], lakes=[]))
save('monuments', monuments)
save('empire', empire_rows)
