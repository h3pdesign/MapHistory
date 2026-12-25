"""Build the map of German history: python3 scripts/germany.py FOLDER

FOLDER holds these files, all open data:
  ohm.geojson              borders of the Empire and its territories from OpenHistoricalMap (CC0), made by scripts/ohm.py
  cliopatria.geojson       https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0), borders until 961, and
                           where OpenHistoricalMap has none
  ohm-europe.geojson       states of Europe from OpenHistoricalMap (CC0), the borders of 1815 to 1944, see europe.py
  towns/                   cities_borders.shp and cities_polities.csv from https://doi.org/10.5281/zenodo.13141937 (Cantoni, Mohr
                           and Weigand, CC BY 4.0): the rulers of 2390 towns from 1300 to 1789
  histogis/                single_files of https://github.com/acdh-oeaw/histogis-data (CC BY 4.0): Imperial Circles from
                           1512 to 1792, the German states from 1815 to 1918, whose outlines ohm.sharpen() makes finer
  ne_10m_land, ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces .geojson      Natural Earth (public domain)
  viabundus/               nodes.csv and edges.csv of Viabundus 2.1, zenodo.org/records/25012263 (CC BY 4.0)
  monuments.json           castles, palaces and monasteries in Germany from Wikidata (CC0), see MONUMENTS
Needs shapely 2.1 and NumPy. "python3 scripts/germany.py FOLDER borders" builds only the borders and keeps the towns and
monuments, so it needs neither viabundus nor monuments.json. First years after it, all after 1805, build only those stages.

Each stage shows the borders of one year for a span of years. From 962 the outer border and the territories come from
OpenHistoricalMap, see limits() and territories(). Where it knows a territory only for a later time, SINCE carries it back.
Cliopatria follows a coarse grid, so its lines are rounded. The duchies of 925 to 1180, the three kingdoms, the zones of 1945 within Baden-Württemberg and the border
through Berlin are drawn by hand in LINES. src/kingdomMap.js draws the files: map.json, detail.json, monuments.json, and
for each stage from 1260 to 1814 one like 1455.json with 1455-detail.json, see sheet().
empire.json holds only the outer border of the Empire from 962 to 1805, for the maps of other themes.
"""
import csv, gzip, json, multiprocessing, re, sys
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

import numpy as np
import pyproj
import shapefile
import shapely
from shapely.geometry import LineString, Point, box, shape
from shapely.ops import linemerge, polygonize, unary_union

import ohm
from realms import napoleon, pack, parts, smooth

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
    q=('#a9c0c4', 'Church lands', 'Geistliche Gebiete'), i=('#cdb79a', 'Imperial Italy and Savoy', 'Reichsitalien und Savoyen'),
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
    (1806, 1813, 'Confederation of the Rhine', 'Rheinbund', 11, 51, 17), (1814, 1870, 'German Confederation', 'Deutscher Bund', 12, 50.8, 17), (1871, 1918, 'Empire', 'Kaiserreich', 13, 51.3, 18),
    (1919, 1932, 'Weimar', 'Weimar', 13, 51.3, 18), (1933, 1945, 'Dictatorship and war', 'Diktatur und Krieg', 13, 51.2, 18), (1945, 1989, 'Division', 'Teilung', 10.6, 51.2, 24), (1990, 2026, 'Unity', 'Einheit', 10.6, 51.2, 24)]

LINES = dict(
    # The kingdoms of Burgundy and Italy, then the duchies, after maps of about 1000. Accurate to some tens of kilometres.
    burgundy=[[(4.3, 47.6), (5.6, 47.6), (6.8, 47.8), (7.5, 47.55), (8.05, 47.35), (8.3, 46.95), (8.3, 46.5), (7.9, 46.0), (7.0, 45.85), (6.8, 45.1), (7.1, 44.6), (6.95, 44.2), (7.5, 43.6)]],
    italy=[[(6.8, 45.95), (7.9, 46.0), (8.45, 46.45), (9.2, 46.45), (10.1, 46.4), (10.45, 46.55), (11.1, 46.35), (11.7, 46.45), (12.4, 46.68), (13.7, 46.5), (13.75, 45.95), (13.6, 45.7), (13.3, 45.45)]],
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
           ('Thuringia', 'Thüringen', 'm', 10.9, 51.0), ('Marches', 'Marken', 'p', 13.3, 51.3), ('Carinthia', 'Kärnten', 'h', 14.4, 46.9), ('Burgundy', 'Burgund', 'g', 5.8, 46.2), ('Italy', 'Italien', 'i', 10, 45), ('Italy', 'Italien', 'i', 11.3, 43.6)]

def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area, method='structure', keep_collapsed=False), 'Polygon')), 1e-6)
def natural(name): return json.load(open(source / f'{name}.geojson'))['features']
print('sources')
everything = [f for f in natural('cliopatria') if f['properties']['ToYear'] >= 840 and f['properties']['FromYear'] <= 1939 and f['properties']['Type'] == 'POLITY']
countries = {f['properties']['ADM0_A3']: shape(f['geometry']).buffer(0) for f in natural('ne_10m_admin_0_countries') if f['properties']['CONTINENT'] == 'Europe'}
laender = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in natural('ne_10m_admin_1_states_provinces') if f['properties']['adm0_a3'] == 'DEU'}
switzerland = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in natural('ne_10m_admin_1_states_provinces') if f['properties']['adm0_a3'] == 'CHE'}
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

CIRCLES = dict(zip('bayerischer burgundischer frankischer kurrheinischer niederrheinisch-westfalischer niedersachsischer oberrheinischer obersachsischer osterreichischer schwabischer'.split(), [
    ('Bavarian Circle', 'Bayerischer Kreis'), ('Burgundian Circle', 'Burgundischer Kreis'), ('Franconian Circle', 'Fränkischer Kreis'), ('Electoral Rhine', 'Kurrheinischer Kreis'), ('Westphalian Circle', 'Westfälischer Kreis'),
    ('Lower Saxon Circle', 'Niedersächsischer Kreis'), ('Upper Rhenish Circle', 'Oberrheinischer Kreis'), ('Upper Saxon Circle', 'Obersächsischer Kreis'), ('Austrian Circle', 'Österreichischer Kreis'), ('Swabian Circle', 'Schwäbischer Kreis')]))

# From OpenHistoricalMap. Territories that it has only from a later year, with the year from which they are shown here.
# Their borders changed little in between.
SINCE = {'Electorate of Mainz': 1260, 'Prince-Bishopric of Münster': 1260, 'Prince-Bishopric of Osnabrück': 1260, 'Prince-Bishopric of Hildesheim': 1260, 'Electorate of Cologne': 1260, 'Duchy of Lorraine': 1260,
         'Duchy of Cleves': 1260, 'Duchy of Berg': 1260, 'County of Mark': 1260, 'County of Oldenburg': 1260, 'Duchy of Bar': 1260, 'Mecklenburg': 1260}
OLD = ohm.load(source)
@lru_cache(None)
def old(name, year):
    """A boundary of OpenHistoricalMap in a year."""
    found = [solid(r[5]) for r in OLD if r[3] == name and r[0] <= year < r[1]]
    if not found: raise KeyError(f'{name} in {year}')
    return unary_union(found)
def nearest():
    """The land around each town."""
    turn = pyproj.Transformer.from_crs(32632, 4326, always_xy=True).transform
    return {str(s.record[0]): shapely.make_valid(shapely.transform(shape(s.shape.__geo_interface__), lambda p: np.stack(turn(*p.T), 1))) for s in shapefile.Reader(str(source / 'towns/cities_borders.shp')).shapeRecords()}
NEAREST = nearest()
RULERS = [(int(r['year']), r['city_id'], r['terr_id'], r['sterr_id']) for r in csv.DictReader(open(source / 'towns/cities_polities.csv'))]
def circle(name, year):
    first, last = next(s for s in (('1512-01-01', '1554-12-31'), ('1555-01-01', '1647-12-31'), ('1648-01-01', '1791-12-31'), ('1792-01-01', '1792-12-31')) if year <= int(s[1][:4]) or s[0][:4] == '1792')
    return gis(f'{name}__{first}_{last}')
# Territories that OpenHistoricalMap lacks, from the rulers of 2390 towns in each year from 1300 to 1789 (folder towns/).
# Each town stands for the land nearest to it, so these borders are approximate. Codes of the rulers, names, status and
# the box in which they count, since many of them ruled elsewhere too.
RULED = [(codes.split(), *title, status, box(*at)) for codes, *title, status, at in (
    ('W480', 'Württemberg', 'Württemberg', 'm', (7.8, 47.8, 10.5, 49.5)),
    ('B0170 B017 B019', 'Baden', 'Baden', 'm', (7.4, 47.4, 9, 49.2)),
    ('H010 H0101 H0102 H0103 H0104 T085 T0851', 'Further Austria', 'Vorderösterreich', 'h', (7.3, 47.4, 10.6, 48.7)),
    ('F213 0F0029', 'Fürstenberg', 'Fürstenberg', 'm', (7.8, 47.6, 9.6, 48.6)),
    ('H350', 'Hohenberg', 'Hohenberg', 'm', (8.3, 47.9, 9.3, 48.8)),
    ('W021', 'Waldburg', 'Waldburg', 'm', (9, 47.6, 10.3, 48.4)),
    ('A268', 'Augsburg', 'Augsburg', 'q', (10, 47.4, 11.2, 48.8)),
    ('P054 P047', 'Palatinate-Neuburg', 'Pfalz-Neuburg', 'w', (10.2, 48.4, 12.3, 49.2)),
    ('P047 0N0017', 'Palatinate', 'Pfalz', 'w', (7, 48.6, 9.7, 50.2)),
    ('P060', 'Palatinate-Zweibrücken', 'Pfalz-Zweibrücken', 'w', (7, 48.9, 8.4, 50)),
    ('N016 N019 N027 N029 N030 N031 0N0013 0N0014 0N0015', 'Nassau', 'Nassau', 'm', (7.6, 49.9, 8.8, 51.1)),
    ('N027 N031 0N0013 0N0014', 'Nassau-Saarbrücken', 'Nassau-Saarbrücken', 'm', (6.7, 49, 7.6, 49.8)),
    ('H069 H070 H262', 'Hanau', 'Hanau', 'm', (8.5, 49.8, 9.7, 50.5)),
    ('K041', 'Katzenelnbogen', 'Katzenelnbogen', 'm', (7.5, 49.6, 9, 50.5)),
    ('J032 J034 C016 P054 P047', 'Jülich', 'Jülich', 'm', (5.8, 50.3, 6.95, 51.35)),
    ('W031', 'Waldeck', 'Waldeck', 'm', (8.5, 51, 9.4, 51.5)),
    ('L243', 'Lippe', 'Lippe', 'm', (8.2, 51.6, 9.4, 52.3)),
    ('S388', 'Schwarzburg', 'Schwarzburg', 'm', (10.3, 50.3, 11.6, 51.5)),
    ('A134 A154 A158', 'Anhalt', 'Anhalt', 'm', (10.8, 51.4, 12.7, 52.2)),
    ('H044', 'Halberstadt', 'Halberstadt', 'q', (10.5, 51.6, 11.8, 52.2)),
    ('O161', 'East Frisia', 'Ostfriesland', 'm', (6.8, 53, 8, 53.8)),
    ('S037', 'Saxe-Lauenburg', 'Sachsen-Lauenburg', 'm', (10, 53.2, 11, 53.8)),
    ('H426 0I0006 O104 S253', 'Holstein', 'Holstein', 'm', (8.7, 53.4, 11.3, 54.4)))]
@lru_cache(None)
def ruled(year):
    """The territories of RULED in a year, without corners."""
    year, ruler = min(max(year, 1300), 1789), {}
    for y, town, first, second in RULERS:
        if y == year: ruler[town] = second or first
    found = []
    for codes, en, de, status, at in RULED:
        area = unary_union([NEAREST[t] for t, code in ruler.items() if code in codes and t in NEAREST and at.contains(NEAREST[t].representative_point())])
        area = solid(area.buffer(.02).buffer(-.045).buffer(.025))
        if area.area > .02 and (en != 'Palatinate-Neuburg' or year >= 1505): found.append((status, en, de, area))
    return found
def without(area, *others): return solid(area - unary_union(others))
def broad(area, wide=.03): return unary_union([p for p in parts(area.buffer(-wide).buffer(wide * 1.1) & area, 'Polygon') if p.area > .002])
def crown(year): return circle('kreisfreies-gebiet', 1512) & box(11.5, 48, 20, 52.6)

@lru_cache(None)
def pomerania(): return old('Duchy of Pomerania', 1500) | old('Prince-Bishopric of Cammin', 1500)
def bohemian(year):
    """Moravia, before 1335 with the corner of Silesia that belonged to it."""
    moravia = old('Moravia', 1600)
    return moravia if year >= 1335 else moravia | (limits(year) & box(17, 49.3, 19.2, 50.6)) - old('Bohemia', 1600)
# The Uckermark was Pomeranian until 1250. Its southern border by hand.
UCKERMARK = shapely.Polygon([(13.2, 53.5), (13.3, 53.32), (13.42, 53.2), (13.58, 53.13), (13.8, 53.07), (14.0, 53.09), (14.15, 53.02), (14.35, 53.07), (14.7, 53.2), (14.9, 54), (13.3, 54)])

FEHMARN = box(10.93, 54.385, 11.4, 54.7)
@lru_cache(None)
def limits(year):
    """The Empire with Italy and Burgundy as long as they belonged to it, without the gaps of the sources."""
    area = realm(year)
    # Eastern Holstein, Lübeck and Lauenburg came to the Empire by 1143. The older borders of the source leave them out.
    if 1157 <= year < 1459: area = area | (old('Holy Roman Empire', 1650) & box(8.4, 53.3, 11.4, 54.7))
    # Fehmarn belonged to Schleswig.
    area = area - FEHMARN
    if year >= 1648: return area
    # Holes are gaps of the source, unless they lie in France, such as Vaucouleurs.
    france = old('Kingdom of France', 1650)
    return solid(unary_union([area, *[h for p in parts(area, 'Polygon') for h in map(shapely.Polygon, p.interiors) if h.area < .05 and not france.contains(h.representative_point())]]))
def realm(year):
    """The Empire as the sources have it."""
    east = old('Brandenburg', 1405)
    if year < 1201:
        area = old('Holy Roman Empire', 1017 if 1002 <= year < 1017 else year)
        # Brandenburg was won in 1157, Mecklenburg and Pomerania became fiefs by 1181.
        if year >= 1157: area = area | (east - UCKERMARK) | old('Prince-Archbishopric of Magdeburg', 1200) | old('Lordship of Ruppin', 1475)
        return solid(area.buffer(.02).buffer(-.02))
    # OpenHistoricalMap has no border for 1660 to 1677, when it did not change.
    late = old('Holy Roman Empire', 1650 if year < 1678 else year)
    if year >= 1648: return late
    circles = unary_union([circle(f'{n}-kreis', 1512) for n in CIRCLES] + [circle('kreisfreies-gebiet', 1512)])
    swiss = old('Swiss Confederacy', 1700)
    # Flanders west of the Scheldt and Artois were fiefs of France until 1529.
    france = old('County of Artois', 1500) | (old('County of Flanders', 1720) | old('French Flanders', 1720) | box(2.4, 51, 3.35, 51.5)) - box(3.72, 50.75, 5, 52)
    if year >= 1459:
        # Metz, Toul and Verdun, Alsace, the Swiss and the Dutch left in 1648.
        area = late | broad(without(circles, late)) | swiss
        if year < 1529: area = area - france - box(1.5, 50.4, 3, 51)
        return solid(area.buffer(.02).buffer(-.02))
    # The kingdom of Burgundy lost Lyon in 1307 and the Dauphiné in 1349, Savoy and the Free County stayed. The Papal States and Venice were apart.
    burgundy, first = old('Kingdom of Burgundy', 1170), old('Holy Roman Empire', 1170)
    if year < 1378: rest = old('Kingdom of Burgundy', year)
    else: rest = old('Savoyard state', max(year, 1390)) | old('Free County of Burgundy', 1500) | (old('Kingdom of Burgundy', 1360) & (swiss | box(5.3, 45.7, 8.6, 47.6)))
    area = (first - burgundy) | rest | east | old('Mecklenburg', 1750) | pomerania() | old('Bohemia', 1600) | old('Moravia', 1600) | old('Lordship of Ruppin', 1475) | old('Prince-Archbishopric of Magdeburg', 1200)
    if year >= 1260: area = area | old('Brandenburg', 1401)
    if year >= 1335: area = area | crown(year)
    area = area - old('Papal States', year) - old('Republic of Venice', max(year, 1210)) - france
    return solid(unary_union([p for p in parts(area.buffer(.02).buffer(-.02), 'Polygon') if p.area > .3]))

def early(year, mode=''):
    """The Empire without inner states until 1259: whole, in its kingdoms or in its duchies."""
    known, rows = realms(year), []
    if year < 911: rows.append(('e', 'East Francia', 'Ostfrankenreich', known['East Franks']))
    else: area = known['Kingdom of Germany'] if year < 962 else limits(year)
    if year < 870: rows.append(('L', 'Lotharingia and Italy', 'Lotharingien und Italien', known['Lotharingia']))
    if year < 911: return rows
    if not mode: return [('e', 'Kingdom of Germany', 'Königreich der Deutschen', area)]
    if year >= 1003:
        bohemia = old('Bohemia', 1600) | bohemian(year)
        rows.append(('b', 'Bohemia', 'Böhmen', bohemia & area)); area = solid(area - bohemia)
    if year >= 1157:
        brandenburg = (old('Brandenburg', 1405) | old('Lordship of Ruppin', 1475)) - (UCKERMARK if year < 1250 else shapely.Point())
        rows.append(('p', 'Brandenburg', 'Brandenburg', brandenburg & area)); area = solid(area - brandenburg)
    if year >= 1181:
        coast = pomerania() | (old('Brandenburg', 1405) & UCKERMARK)
        rows += [('m', 'Mecklenburg', 'Mecklenburg', old('Mecklenburg', 1750) & area), ('m', 'Pomerania', 'Pommern', coast & area)]; area = solid(area - coast - old('Mecklenburg', 1750))
    if mode == 'kingdoms':
        rows.append(('g', 'Kingdom of Burgundy', 'Königreich Burgund', old('Kingdom of Burgundy', year) & area)); area = solid(area - old('Kingdom of Burgundy', year))
        for piece in cut(broad(area, .012), 'italy'):
            if piece.area < .01: continue
            south = any(piece.contains(Point(*p)) for p in ((10, 45), (11.3, 43.6)))
            rows.append(('i', 'Kingdom of Italy', 'Königreich Italien', piece) if south else
                        ('e', 'Kingdom of Germany', 'Königreich der Deutschen', piece) if piece.area > 20 else ('e', '', '', piece))
        return rows
    # Burgundy came to the Empire in 1033.
    if year >= 1033:
        burgundy = old('Kingdom of Burgundy', year) | (area & box(3, 42, 5.6, 47.9))
        rows.append(('g', 'Burgundy', 'Burgund', burgundy & area)); area = solid(area - burgundy)
    pieces = cut(broad(area, .012) if year >= 962 else area, 'duchies', *(['italy'] if year >= 962 else []))
    seeds = [(d, Point(*d[3:])) for d in DUCHIES]
    named = [(next((d for d, p in seeds if piece.contains(p)), None), piece) for piece in pieces]
    # Small pieces beside the lines belong to the duchy with the longest common border.
    whole = defaultdict(list)
    for d, piece in named:
        if d is None:
            shared, near = max(((piece.boundary & q.boundary.buffer(.01)).length, i) for i, (e, q) in enumerate(named) if e)
            d = named[near][0] if shared else DUCHIES[6]
        whole[d[:3]].append(piece)
    return rows + [(status, en, de, unary_union(p)) for (en, de, status), p in whole.items()]

# Boundaries that hold several territories, or that lie within one of another name.
WHOLES = re.compile('Circle|Kreis|Holy Roman|Bohemian Crown|^Kingdom|Voivod|Commonwealth|Union|Swedish Empire|Republic of Venice|Burgundian State|Prussia|Brandenburg|Savoyard|Gubernium|Directory|Gottorp|Swiss|Netherlands|Royal|'
    'Moravia|^Bohemia|Silesia|Lusatia|Carniola|Krnov|Austria|Bavaria|Upper Palatinate|Hanover|Wolfenb|Electorate of Saxony|Duchy of Saxony|Saxe-Wittenberg|Hesse|Bremen-Verden|Styria|Carinthia|Ens|Istria|Triest|Champagne|Papal|Aprutium|Schleswig$|Swedish Pomerania|Province')
LOW = re.compile('Flanders|Brabant|Holland|Hainaut|Artois|Namur|Luxembourg|Limburg|Mechelen|Guelders|Friesland|Drenthe|Zeeland|Utrecht|Overijssel|Groningen|Cambr|Tourn|Zutphen')
CHURCH = re.compile('Prince-|Princely|Bishop|Abbey|Provost|Priory|Electorate of (Mainz|Cologne|Trier)|Duchy of Westphalia|Teutonic|Recklinghausen|Eichsfeld|Erfurt')
FIRST = re.compile(r"^(the |Republic of |Signoria of |State of |Grand |Free and Hanseatic City of |Free Imperial City of |Imperial City of |Prince-Archbishopric of |Prince-Bishopric of |Prince-Provostry of |Princely Abbey of |Imperial Abbey of |Imperial County of |Princely County of |Electorate of |Archduchy of |Duchy of |Principality of |Margraviate of |Burgraviate of |Landgraviate of |Free County of |Imperial Lordship of |Wild- and Rhinegraviate of |County of |Lordship of |Bauernrepublik )+")
ERST = re.compile(r'^(das |Republik |Signoria von |Staat |Großherzogtum |Duchia di |Ducato di |Estado de |Freie Reichsstadt |Freie und Hansestadt |Reichsstadt |Freie Stadt |Erzstift |Hochstift |Fürstbistum |Fürsterzbistum |Erzbistum |Bistum |Fürstpropstei |Fürststift |Reichsabtei |Fürstabtei |Reichskloster |Reichsgrafschaft |Kurfürstentum |Erzherzogtum |Herzogtum |Fürstentum |Markgrafschaft |Burggrafschaft |Landgrafschaft |Freigrafschaft |Grafschaft |Herrschaft |Bauernrepublik )+')
SPELLING = {'Nuremberg': 'Nürnberg', 'Cologne': 'Köln', 'Lorraine': 'Lothringen', 'Cleves': 'Kleve', 'Liège': 'Lüttich', 'Savoy': 'Savoyen', 'Milan': 'Mailand', 'Mantua': 'Mantua', 'Tuscany': 'Toskana', 'Genoa': 'Genua', 'Basel': 'Basel', 'Westphalia': 'Westfalen', 'East Frisia': 'Ostfriesland', 'Burgundy': 'Burgund', 'Pomerania': 'Pommern', 'Florence': 'Florenz', 'Siena': 'Siena', 'Pisa': 'Pisa', 'Verona': 'Verona', 'Golden Ambrosian Republic': 'Mailand', 'Asti': 'Asti', 'Lucca': 'Lucca', 'Massa': 'Massa', 'Oneglia': 'Oneglia', 'Piombino': 'Piombino', 'Santa Fiora': 'Santa Fiora', 'Bonndorf': 'Bonndorf',
            'Saint Blaise Abbey': 'Sankt Blasien', 'Swedish Wismar': 'Schwedisch-Wismar', 'Three Bishoprics': 'Drei Bistümer', 'Anhalt-Köthen': 'Anhalt-Köthen', 'Salm-Salm': 'Salm-Salm'}
def names(en, de):
    en, de = re.sub(r' \(.*', '', FIRST.sub('', en)), ERST.sub('', de)
    if en == 'Golden Ambrosian Republic': en = 'Milan'
    return en, SPELLING.get(en, de)

# First and last year of each stage from 1260 to 1805 and the year of its borders.
TERRITORIAL = [(1260, 1272, 1265), (1273, 1322, 1290), (1323, 1372, 1340), (1373, 1401, 1380), (1402, 1414, 1408), (1415, 1454, 1440), (1455, 1476, 1475), (1477, 1511, 1500), (1512, 1528, 1520), (1529, 1547, 1540),
               (1548, 1580, 1560), (1581, 1617, 1600), (1618, 1647, 1630), (1648, 1679, 1670), (1680, 1700, 1690), (1701, 1741, 1725), (1742, 1771, 1770), (1772, 1794, 1780), (1795, 1802, 1798), (1803, 1805, 1804)]
def territories(year):
    """The Empire with its territories from 1260 to 1805. Earlier rows win over later ones."""
    limit, known, rows = limits(year), realms(year), []
    def add(status, en, de, area): rows.append((status, en, de, solid(area)))
    def inside(status, en, de, area): add(status, en, de, area & limit)
    # Brandenburg and Prussia. The Wittelsbach held the march from 1323, the Luxembourg from 1373.
    ruler = 'w' if 1323 <= year < 1373 else 'b' if 1373 <= year < 1415 else 'p'
    name = 'Brandenburg' if year < 1618 else 'Brandenburg-Prussia' if year < 1701 else 'Kingdom of Prussia'
    held = old(name, max(year, 1401 if year < 1401 else 1400))
    title = ('Brandenburg', 'Brandenburg') if year < 1701 else ('Prussia', 'Preußen')
    inside(ruler, *title, held)
    if year >= 1618: add('P', *(('Duchy of Prussia', 'Herzogtum Preußen') if year < 1701 else ('', '')), broad(without(held, limit), .02))
    # The Teutonic Order held the Neumark from 1402 to 1454.
    if 1402 <= year < 1455: inside('o', 'Neumark', 'Neumark', without(old('Brandenburg', 1401), held))
    # Bohemia, with Silesia from 1335 and the Lusatias until 1635.
    ruler, lands = 'b' if year < 1526 else 'h', crown(year)
    bohemia, moravia = old('Bohemia', 1600), old('Moravia', 1600)
    upper, lower = old('Margraviate of Upper Lusatia', 1700), old('Margraviate of Lower Lusatia', 1700)
    inside(ruler, 'Bohemia', 'Böhmen', bohemia); inside(ruler, 'Moravia', 'Mähren', moravia if year >= 1335 else bohemian(year))
    if year < 1477: lower = lower | (limit & old('Electorate of Saxony', 1430) & box(13.7, 52.05, 14.7, 52.5))
    if year >= 1319 and year < 1635: inside(ruler, 'Upper Lusatia', 'Oberlausitz', upper)
    if year >= 1367 and year < 1635: inside(ruler, 'Lower Lusatia', 'Niederlausitz', lower)
    if year >= 1335:
        silesia = without(lands | (limit & (box(16.5, 49.4, 20, 52.2) | (box(14.95, 51.4, 15.6, 52) if year < 1472 else shapely.Point()))), bohemia, moravia, upper, lower)
        inside(ruler, 'Silesia' if year < 1742 else 'Austrian Silesia', 'Schlesien' if year < 1742 else 'Österreichisch-Schlesien', silesia if year < 1742 else broad(without(silesia, held), .05))
        # Strips that are left between the two sources go to Prussia.
        if year >= 1742: inside('p', '', '', silesia)
    # The Habsburg lands: Austria and Styria from 1282, Carinthia and Carniola from 1335, Tyrol from 1363.
    alps = old('Austrian Circle', 1520)
    if year < 1363:
        tyrol = alps & gis('gefurstete-grafschaft-tirol-mit-dem-lande-vorarlberg__1815-06-09_1860-10-20')
        south = [(alps & gis(f'{n}__1849-03-05_1867-12-21') - tyrol, *t) for n, *t in (('herzogtum-karnten', 'Carinthia', 'Kärnten'), ('herzogtum-krain', 'Carniola', 'Krain'))]
        inside('o', 'Tyrol', 'Tirol', tyrol)
        for area, *title in south: inside('h' if year >= 1335 else 'o', *title, area)
        inside('h' if year >= 1282 else 'b', 'Austria', 'Österreich', without(alps, tyrol, *[a for a, *_ in south]))
    else: inside('h', 'Austria', 'Österreich', old('Austrian Circle', year) if year >= 1512 else alps)
    # The Low Countries under Burgundy, then under the Habsburgs. The Dutch Republic from 1581.
    low = circle('burgundischer-kreis', max(year, 1512))
    church = solid(unary_union([r[5] for r in OLD if r[0] <= year < r[1] and r[3] in ('Prince-Bishopric of Liège', 'Princely Abbey of Stavelot-Malmedy', 'Duchy of Bouillon')] + [shapely.Point()]))
    if 1581 <= year < 1648: inside('o', 'Dutch Republic', 'Niederlande', old('Republic of the Seven United Netherlands', year))
    if 1430 <= year < 1477: inside('o', 'Burgundian Netherlands', 'Burgundische Niederlande', old('Burgundian State', max(year, 1470)) - church - box(1, 40, 9, 48.6))
    elif year >= 1477:
        # With the edge that is left between the two sources.
        low = low | (limit & box(1.5, 49.8, 4.5, 51.6)) - old('Kingdom of France', 1650)
        title = ('Netherlands', 'Niederlande') if year < 1581 else ('Spanish Netherlands', 'Spanische Niederlande') if year < 1714 else ('Austrian Netherlands', 'Österreichische Niederlande')
        inside('h', *title, low - church - (box(1, 40, 9, 48.6) if year < 1548 else shapely.Point()))
    swiss = old('Swiss Confederacy', 1700)
    if year < 1548: inside('h' if year >= 1493 else 'o', 'Free County', 'Freigrafschaft', unary_union([shapely.Polygon(p.exterior) for p in parts(old('Free County of Burgundy', 1500), 'Polygon')]) - swiss)
    # The Swiss: the old cantons, then with their allies until they left the Empire in 1648.
    if 1315 <= year < 1415:
        # The first cantons in their present borders, eight from 1353.
        cantons = ['Uri', 'Schwyz', 'Obwalden', 'Nidwalden', 'Lucerne'] + (['Zürich', 'Glarus', 'Zug'] if year >= 1353 else [])
        inside('o', 'Swiss Confederation', 'Eidgenossenschaft', unary_union([switzerland[n] for n in cantons] + ([old('Free Imperial City of Bern', year)] if year >= 1353 else [])))
    elif 1415 <= year < 1648: inside('o', 'Swiss Confederation', 'Eidgenossenschaft', swiss - (old('Savoyard state', year) if year < 1536 else shapely.Point()))
    if 1323 <= year < 1388: inside('i', 'Savoy', 'Savoyen', old('Savoyard state', 1390) - swiss)
    elif 1388 <= year < 1601: inside('i', 'Savoy', 'Savoyen', old('Savoyard state', year) - swiss if year >= 1536 else old('Savoyard state', year))
    # Wettin: Meissen and Thuringia, Saxony from 1423. The electorate went to the younger line in 1547.
    wettin, elector = old('Electorate of Saxony', 1430), old('Electorate of Saxony', 1800)
    # Beeskow and Sagan came to Saxony only in the 1470s.
    if year < 1477: wettin = solid(wettin - box(13.7, 52.05, 14.7, 52.5) - box(14.7, 51.2, 15.6, 52))
    if year < 1423:
        inside('s', 'Saxe-Wittenberg', 'Sachsen-Wittenberg', old('Duchy of Saxe-Wittenberg', 1300)); inside('s', 'Meissen and Thuringia', 'Meißen und Thüringen', wettin)
    elif year < 1547: inside('s', 'Saxony', 'Sachsen', wettin)
    else:
        inside('s', 'Saxony', 'Sachsen', elector - (upper | lower if year < 1635 else shapely.Point()))
    # Welf: Brunswick, from 1692 the electorate of Hanover.
    hanover, wolfenbuettel = old('Hanover', 1770), old('Brunswick-Wolfenbüttel', 1804)
    inside('g', 'Brunswick', 'Braunschweig', wolfenbuettel)
    if year < 1701: inside('g', 'Lüneburg', 'Lüneburg', hanover - old('Bremen-Verden', 1670) - old('Duchy of Saxe-Lauenburg', 1700))
    else: inside('g', 'Hanover', 'Hannover', old('Hanover', max(year, 1735)) if year < 1803 else old('Hanover', 1804))
    # Bavaria is the Bavarian Circle without its bishops. The Upper Palatinate was apart from 1329 to 1628.
    bavaria, wide = old('Duchy of Bavaria', 1520), old('Bavarian Circle', 1502)
    bishops = unary_union([r[5] for r in OLD if r[0] <= 1500 < r[1] and r[3] in ('Prince-Archbishopric of Salzburg', 'Prince-Bishopric of Passau', 'Prince-Bishopric of Freising', 'Prince-Bishopric of Regensburg', 'Imperial Abbey of Berchtesgaden', 'Prince-Bishopric of Eichstätt', 'Prince-Bishopric of Bamberg', 'Free Imperial City of Nuremberg', 'Principality of Bayreuth')])
    palatine = broad(without(wide, bavaria, bishops)) & box(10.5, 48.95, 13, 50.3)
    if year >= 1803: bishops = shapely.Point()
    if year < 1329: inside('w', 'Bavaria', 'Bayern', wide - bishops)
    elif year < 1505: inside('w', 'Upper Palatinate', 'Oberpfalz', palatine); inside('w', 'Bavaria', 'Bayern', wide - bishops)
    else:
        name = 'Duchy of Bavaria' if year < 1623 else 'Electorate of Bavaria'
        inside('w', 'Bavaria', 'Bayern', old(name, min(year, 1778)))
        if year < 1628: inside('w', 'Upper Palatinate', 'Oberpfalz', palatine)
    # The Rhenish electors: Trier in the north and the Palatinate in the south of what Mainz and Cologne leave of the Electoral Rhine.
    rhine = without(circle('kurrheinischer-kreis', max(1512, min(year, 1792))), old('Electorate of Mainz', 1700), old('Electorate of Cologne', 1700), old('Duchy of Westphalia', 1700))
    if year < 1803:
        north = unary_union([p for p in cut_at(rhine, 49.93) if p.representative_point().y > 49.93 and p.representative_point().x < 8.1])
        inside('q', 'Trier', 'Trier', broad(north, .015)); inside('w', 'Palatinate', 'Pfalz', broad(rhine - north, .015))
    hesse = old('Hesse-Kassel', 1770) | old('Hesse-Darmstadt', 1770)
    hanau = old('Hesse-Hanau', 1770)
    if year < 1803: inside('m', 'Hesse', 'Hessen', hesse - hanau - (box(5, 48, 12, 50.35) if year < 1479 else shapely.Point()))
    else: inside('m', 'Hesse', 'Hessen', old('Electorate of Hesse', 1804))
    if year < 1648 or year >= 1720: pass
    # All others, the smaller first, since some lie within another.
    others = {}
    for first, last, level, en, de, area, ident in OLD:
        if level not in ('3', '4') and en not in ('Duchy of Westphalia', 'Mecklenburg', 'Duchy of Saxe-Lauenburg', 'Vest Recklinghausen'): continue
        if not (first <= year < last or SINCE.get(en, 9999) <= year < first) or WHOLES.search(en) and en != 'Duchy of Upper Guelders': continue
        if LOW.search(en) and year >= 1430 and en != 'Prince-Bishopric of Utrecht': continue
        if en == 'Mecklenburg' and any(r[0] <= year < r[1] and r[3].startswith('Duchy of Mecklenburg-S') for r in OLD): continue
        area = area & limit
        if area.area < .02: continue
        if en not in others or first <= year < last: others[en] = (de, area)
    if 1648 <= year < 1815: others['Swedish Pomerania'] = ('Schwedisch-Pommern', old('Swedish Pomerania', year) & limit)
    elif year < 1478 or 1529 <= year: others['Duchy of Pomerania'] = ('Herzogtum Pommern', pomerania() & limit)
    if 1648 <= year < 1715: others['Bremen-Verden'] = ('Bremen-Verden', old('Bremen-Verden', 1670) & limit)
    for en, (de, area) in sorted(others.items(), key=lambda o: o[1][1].area):
        c = area.representative_point()
        status = 'i' if c.y < 46.25 and c.x > 6.6 or 'Savoy' in en or c.y < 45.7 else 'q' if CHURCH.search(en) and not (year >= 1803 and 'Salzburg' in en) else 'o' if LOW.search(en) or c.x < 6.6 and c.y < 49.6 else 'm'
        add(status, *names(en, de), area)
    if 1547 <= year < 1803 or year >= 1803: inside('s', 'Saxon duchies', 'Sächsische Herzogtümer', wettin - elector)
    if 1798 <= year: add('F', 'Left bank of the Rhine', 'Linkes Rheinufer', broad(without(old('Holy Roman Empire', 1790) & next(known[n] for n in ('French Directory', 'French Consulate', 'First French Empire') if n in known), limit)))
    for row in ruled(year) if 1273 <= year < 1803 else ():
        # Not where OpenHistoricalMap has the territory or its lines, except lands that it holds only in part.
        if row[1] in ('Palatinate', 'Nassau') or not any((r[1] + '-').startswith(row[1] + '-') for r in rows): inside(*row)
    # What is left: the circles from 1512, unnamed before.
    if year >= 1512:
        for n, title in CIRCLES.items():
            if n not in ('osterreichischer', 'burgundischer'): inside('c', *title, circle(f'{n}-kreis', year) - box(1, 40, 14, 46.05) - box(1, 40, 6.9, 46.55))
    # Slivers go to a neighbour in fit().
    rest, left = defaultdict(list), broad(without(limit, *[r[3] for r in rows]), .012)
    if year < 1378:
        rest['burgundy'].append(left & old('Kingdom of Burgundy', year)); left = solid(left - old('Kingdom of Burgundy', year))
    for piece in cut(left, 'italy'):
        c = piece.representative_point()
        rest['i' if c.y < 46.4 and c.x > 6.8 else 'o' if c.x < 6.6 and c.y < 47.6 else 'c' if year >= 1512 else 'm'].append(piece)
    for status, area in rest.items(): add(*(('o', 'Kingdom of Burgundy', 'Königreich Burgund') if status == 'burgundy' else (status, '', '')), unary_union(area))
    return rows
def cut_at(area, y): return parts(area & box(0, y, 30, 60), 'Polygon') + parts(area & box(0, 30, 30, y), 'Polygon')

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
def rhine(year):
    """A year from 1806 to 1814, from the map of Napoleonic Europe in public/napoleon."""
    rows = []
    limit = solid(unary_union([gis(f'{n}-kreis__1648-01-01_1791-12-31') for n in [*CIRCLES]] + [gis('kreisfreies-gebiet__1648-01-01_1791-12-31'), gis('kreisfreies-gebiet__1512-01-01_1554-12-31') & box(11.5, 48, 20, 52.6)]) - box(1, 40, 14, 46.05) - box(1, 40, 6.9, 46.55))
    for group, en, de, *_, rings in napoleon(root, year, 'detail'):
        area = None
        for r in rings:
            p = shapely.Polygon(np.cumsum(np.array(r, float).reshape(-1, 2), 0) / 10000).buffer(0)
            area = p if area is None else area ^ p
        area = solid(area & window)
        if group == 'F':
            # In 1814 France is back within its old border.
            if year < 1814: rows.append(('F', '', '', area & limit))
        elif en == 'Allied administration': rows.append(('m', en, de, area & limit))
        elif group in 'CH': rows.append(('w' if en == 'Bavaria' else 's' if en == 'Saxony' else 'g' if en == 'Hanover' else 'r' if group == 'C' else 'm', en, de, area))
        elif group == 'P': rows.append(('p', en, de, area))
        elif group == 'A': rows.append(('h', 'Austria', 'Österreich', area & limit))
    return rows
def finer(areas, year): return {n: solid(a & window) for n, a in ohm.sharpen(source, areas, year, land).items()}
def schleswig(): return without(land & box(8.2, 54.15, 10.3, 55.2), old('Holy Roman Empire', 1650)) | (land & FEHMARN)
def bund():
    lines = finer({n: gis(f) for n, f in states('1840-01-01').items()}, 1840)
    # Both sources draw the border with Schleswig too far north in the east and too far south in the west. It was the Eider and the Levensau.
    lines['Holstein'] = solid((lines['Holstein'] | (old('Holy Roman Empire', 1650) & land & box(8.7, 54.05, 10.2, 54.6))) - schleswig())
    rows = [(of(n), *(german(n) if area.area > .25 else ('', '')), area) for n, area in lines.items() if n != 'Preußen']
    whole, east = lines['Preußen'], unary_union([*finer({'Preußen': gis(EAST[0]) | gis(EAST[1]), 'Posen': gis(EAST[2])}, 1840).values()])
    return rows + [('p', 'Prussia', 'Preußen', whole - east), ('P', 'East Prussia, West Prussia, Posen', 'Ostpreußen, Westpreußen, Posen', whole & east), ('h', 'Austria', 'Österreich', unary_union([gis(n) for n in AUSTRIA])), ('m', 'Luxembourg', 'Luxemburg', gis('letzebuerg__1839-04-09_1919-12-31'))]
def north():
    # Bergedorf fell to Hamburg in 1868, Lauenburg to Prussia in 1876.
    lines = finer({n: gis(f) for n, f in states('1867-06-01').items() if n != 'Bergedorf'}, 1872)
    return [(of(n), *(german(n) if area.area > .25 else ('', '')), area) for n, area in lines.items()]
def empire():
    alsace = gis('deutsches-reich__1871-02-27_1919-12-31') - gis('deutsches-reich__1871-01-01_1871-02-26').buffer(.002)
    return [*north(), ('m', 'Alsace-Lorraine', 'Elsass-Lothringen', unary_union([p for p in parts(alsace, 'Polygon') if p.area > .1]))]
# Germany between the wars and the states around it, relations of OpenHistoricalMap at the highest level.
REICH = {1919: 2696516, 1922: 2696515, 1935: 2693085, 1938: 2704711}
BESIDE = [2691478, 2692205, 2692218, 2692233, 2850547, 2883430, 2800293, 2748545, 2696299, 2798802, 2858751]
@lru_cache(None)
def between():
    wanted = {*REICH.values(), *BESIDE}
    return {f['properties']['id']: solid(shapely.make_valid(shape(f['geometry'])) & window) for f in natural('ohm-europe') if f['properties']['id'] in wanted}
def beyond(year):
    """The land of the neighbours of 1815 to 1866 and 1919 to 1944, into which fit() must not carry Germany."""
    if year == 1815: return schleswig()
    if year not in REICH: return None
    around = [between()[i] for i in BESIDE if not (year == 1938 and i in (2858751, 2692233))]
    return solid(unary_union(around) - between()[REICH[year]])
def republic(year):
    rows, saar = [('d', 'Germany', 'Deutsches Reich', between()[REICH[year]])], between()[REICH[1935]] - between()[REICH[1922]]
    return rows if year == 1935 else rows + [('T', 'Saar Basin', 'Saargebiet', solid(saar & box(6, 49, 8, 50)))]
def dictatorship():
    base, austria = between()[REICH[1935]], between()[2858751]
    sudeten = between()[REICH[1938]] - base - austria
    return [('d', 'Germany', 'Deutsches Reich', base), ('x', 'Austria', 'Österreich', austria), ('x', 'Sudetenland', 'Sudetenland', unary_union([p for p in parts(solid(sudeten), 'Polygon') if p.area > .002]))]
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

# The time of the Confederation of the Rhine. Like the stages with territories these have files of their own.
RHINE = [(1806, 1806), (1807, 1809), (1810, 1810), (1811, 1813), (1814, 1814)]
# First and last year, the borders, and how to treat their lines: Cliopatria is rounded.
STAGES = [
    (843, 869, lambda: early(850), 1), (870, 910, lambda: early(875), 1), (911, 924, lambda: early(919), 1), (925, 961, lambda: early(936, 'duchies'), 1),
    (962, 982, lambda: early(965, 'duchies'), 1), (983, 1002, lambda: early(990, 'duchies'), 1), (1003, 1032, lambda: early(1020, 'duchies'), 1), (1033, 1156, lambda: early(1080, 'duchies'), 1),
    (1157, 1180, lambda: early(1170, 'duchies'), 1), (1181, 1259, lambda: early(1230, 'kingdoms'), 1),
    *((first, last, lambda y=y: territories(y), 1) for first, last, y in TERRITORIAL),
    *((first, last, lambda y=first: rhine(y), 0) for first, last in RHINE), (1815, 1866, bund, 0), (1867, 1870, north, 0), (1871, 1918, empire, 0), *((first, last, lambda y=first: republic(y), 0) for first, last in ((1919, 1921), (1922, 1934), (1935, 1937))), (1938, 1944, dictatorship, 0), (1945, 1948, lambda: divided(1947), 0), (1949, 1956, lambda: divided(1950), 0),
    (1957, 1989, lambda: divided(1960), 0), (1990, 9999, unity, 0)]

def merged(lines):
    """Lines joined end to end."""
    net = unary_union(lines)
    return parts(linemerge(net) if net.geom_type == 'MultiLineString' else net, 'LineString')
def fit(rows, limit=None, others=None):
    """Areas without overlaps, the first row winning, carried to the coast of Natural Earth, but not beyond the limit of the Empire."""
    found = []
    for status, en, de, area in rows:
        area = solid(area)
        beside = [r[3] for r in found if r[3].intersects(area)]
        if beside: area = solid(area - unary_union(beside))
        if area.area > .0003: found.append([status, en, de, area]); shapely.prepare(area)
    taken = solid(unary_union([r[3] for r in found]))
    # Slivers between the sources, and the strip between their coast and the finer one.
    closed = taken.buffer(.04, quad_segs=2).buffer(-.04, quad_segs=2)
    gap = (closed | (taken.buffer(.1, quad_segs=2) & land.boundary.buffer(.1, quad_segs=1))) & land
    foreign = unary_union([countries[c] for c in ('DNK', 'SWE')]) if not any(r[2] in ('Holstein',) for r in rows) else shapely.Point()
    if limit: gap = gap & unary_union([limit.buffer(.01), *[r[3].buffer(.1) for r in found if r[0] < 'a']])
    # The Eider and the Levensau were the border with Schleswig.
    if limit and limit.contains(Point(9.6, 54.1)): foreign = schleswig()
    if others: foreign = foreign | others
    gap = solid(gap - taken - foreign)
    shards = parts(gap, 'Polygon')
    tree = shapely.STRtree([r[3] for r in found])
    more = defaultdict(list)
    reach = lru_cache(None)(lambda i: found[i][3].simplify(.01).buffer(.11, quad_segs=2))
    def beside(shard, i):
        """How much of an area lies along the edge of a shard."""
        rim = solid(shard.buffer(.003, quad_segs=1))
        return (rim & solid(shapely.clip_by_rect(found[i][3], *rim.bounds))).area
    for shard in shards:
        near = tree.query(shard, predicate='dwithin', distance=.02)
        if not len(near): continue
        # A long strip along the coast is shared out between those who touch it.
        if len(near) > 1 and shard.area > .003:
            left = shard
            for i in near:
                piece = left & reach(i)
                more[i].append(piece); left = left - piece
        else: more[near[0] if len(near) == 1 else max(near, key=lambda i: beside(shard, i))].append(shard)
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
        arcs.append(smooth(l) if rounded and not coast and l.length > .05 * len(l.coords) else l)
    tree, result = shapely.STRtree([a for *_, a in rows]), []
    for near, unit in ((.02, 1000), (.0032 if not rounded else .0046, 10000)):
        lines = [a.simplify(near) for a in arcs]
        cells, small = [], []
        for c in polygonize(unary_union(lines)): (cells if c.area > (.004 if unit == 1000 else .0007) else small).append(c)
        areas, sides = [[] for _ in rows], defaultdict(set)
        for c in cells:
            hit = tree.query(c.representative_point(), predicate='within')
            if not len(hit): continue
            areas[hit[0]].append(c)
        # Exclaves too small to show go to the land around them, or they would leave holes without colour.
        around = shapely.STRtree(cells)
        owner = {id(c): i for i, cs in enumerate(areas) for c in cs}
        for c in small:
            if not len(tree.query(c.representative_point(), predicate='within')): continue
            near = [cells[n] for n in around.query(c, predicate='intersects') if id(cells[n]) in owner]
            if near: areas[owner[id(max(near, key=lambda n: (n.boundary & c.boundary).length))]].append(c)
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
INSIDE = set('ehbwspgmcoqi')
@lru_cache(None)
def filled(own):
    """The land of these areas together, with the small gaps between them closed."""
    areas = []
    for i in own:
        # A ring within another is a hole.
        lines = [np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / 1000 for ring in coarse[0][i]]
        areas.append(shapely.Polygon())
        for ring in sorted((shapely.make_valid(shapely.Polygon(l)) for l in lines if len(l) > 3), key=lambda r: -r.area): areas[-1] = areas[-1].symmetric_difference(ring)
    whole = unary_union(areas)
    whole = whole.buffer(.06, quad_segs=2).buffer(-.06, quad_segs=2) & land
    return [shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > .15]) for p in parts(whole, 'Polygon')]
sea = window - land
beach = sea.buffer(.025, quad_segs=1)
def lands(own, areas, unit):
    """The land of some areas as they are drawn, without the finest gaps between them."""
    whole = []
    for i in own:
        # A ring within another is a hole.
        whole.append(shapely.Polygon())
        for ring in areas[i]:
            line = np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / unit
            if len(line) > 3: whole[-1] = whole[-1].symmetric_difference(shapely.make_valid(shapely.Polygon(line)))
    whole = solid(unary_union(whole).buffer(.004, quad_segs=1).buffer(-.004, quad_segs=1))
    return solid(unary_union([shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > (.012 if unit == 1000 else .003)]) for p in parts(whole, 'Polygon')]))
def cover(own, areas, unit):
    """The land of a stage, where the other maps leave out theirs, so that both meet at the border. At the coast it reaches
    out to sea, because theirs is coarser there."""
    whole = lands(own, areas, unit)
    whole = solid(unary_union([whole, whole.buffer(.1, quad_segs=2) & sea, whole.buffer(.02, quad_segs=1) & shore]).simplify(3 / unit))
    return [pack(r.coords, unit) for p in parts(whole, 'Polygon') if p.area > .0007 for r in (p.exterior, *p.interiors)]
def outline(own, areas, unit):
    """The border of the Empire in a stage, the same line as that of its lands, without the coast and small exclaves."""
    whole = lands(own, areas, unit)
    border = unary_union([p.boundary for p in parts(whole, 'Polygon') if p.area > (.012 if unit == 1000 else .003)]) - beach
    return [pack(l.coords, unit) for l in merged([border]) if l.length > .06]
def outside(borders, unit, near):
    """The borders without the edges of small gaps in the middle of a stage."""
    return [b for b in borders if b[0] >= 0 or near[b[1]].intersects(LineString(np.cumsum(np.array(b[2:]).reshape(-1, 2), axis=0) / unit).interpolate(.5, normalized=True))]

def stage(index):
    """One stage: its rows with names, and its areas and borders twice."""
    first, last, make, rounded = STAGES[index]
    year = {962: 965, 983: 990, 1003: 1020, 1033: 1080, 1157: 1170, 1181: 1230, **{f: y for f, _, y in TERRITORIAL}}.get(first)
    rows = fit(make(), limits(year) if year else None, beyond(first))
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

def sheet(own, areas, borders):
    """The areas and borders of one stage as lines that are stored once: each [a, b, ...steps] with the areas on both sides,
    -1 for the land outside and -2 for a coast. The areas are rings of the numbers of these lines, ~n for one backwards."""
    place, first = {u: i for i, u in enumerate(own)}, lambda line: [tuple(p) for p in np.cumsum(np.array(line).reshape(-1, 2), axis=0).tolist()]
    side = lambda a, b: (a, b) if a < b else (b, a)
    sides, kind, rings = defaultdict(set), {}, []
    for a, b, *line in borders:
        points = first(line)
        for p, q in zip(points, points[1:]): kind[side(p, q)] = (place.get(a, -1), place[b])
    for u in own:
        rings.append([])
        for flat in areas[u]:
            ring = first(flat)
            if ring[0] == ring[-1]: ring.pop()
            if len(ring) < 3: continue
            rings[-1].append(ring)
            for p, q in zip(ring, ring[1:] + ring[:1]): sides[p].add(q); sides[q].add(p)
    at = lambda p, q: kind.get(side(p, q), (-2, -2))
    known, lines, made = {}, [], []
    for unit in rings:
        made.append([])
        for ring in unit:
            n = len(ring)
            # A line ends where three meet or where the kind of the border changes.
            ends = [i for i in range(n) if len(sides[ring[i]]) != 2 or at(ring[i - 1], ring[i]) != at(ring[i], ring[(i + 1) % n])] or [ring.index(min(ring))]
            refs = []
            for i, j in zip(ends, ends[1:] + [ends[0] + n]):
                line = [ring[k % n] for k in range(i, j + 1)]
                back = tuple(line[::-1])
                if back in known: refs.append(~known[back]); continue
                if tuple(line) not in known:
                    known[tuple(line)] = len(lines)
                    lines.append([*at(line[0], line[1]), *pack(line, 1)])
                refs.append(known[tuple(line)])
            made[-1].append(refs)
    return dict(lines=lines, areas=made)
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text + '\n', encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
SHEETS = [[first, last] for first, last, *_ in [*TERRITORIAL, *RHINE]]
map_rows, coarse, fine = [], ([], []), ([], [])
only = [int(a) for a in sys.argv[2:] if a.isdigit()]
with multiprocessing.get_context('fork').Pool() as pool:
    for named, drawn in pool.imap(stage, [i for i, s in enumerate(STAGES) if not only or s[0] in only]):
        start = len(coarse[0])
        for (areas, borders), target in zip(drawn, (coarse, fine)):
            target[0].extend(areas)
            target[1].extend([a if a < 0 else a + start, b + start, *line] for a, b, *line in borders)
        map_rows += [[*r[:3], [start + r[3]], *r[4:]] for r in named]
        print(named[0][0], len(named), ', '.join(r[4] for r in named if r[4])[:150], flush=True)

if only:
    # Put the stages after 1805 into the files that are there.
    names, old, places = {s[0] for s in STAGES}, json.load(open(out / 'map.json')), {}
    assert min(only) > 1805, 'the stages before 1806 need a full run'
    rows, apart, starts = [r for r in old['rows'] if r[0] in names and r[0] not in only], {f for f, _ in SHEETS}, {}
    for r in rows:
        if r[0] not in apart:
            for i in r[3]: places.setdefault(i, len(places))
    # Stages with files of their own count their areas from 0.
    moved = {}
    for r in map_rows:
        starts.setdefault(r[0], min(i for q in map_rows if q[0] == r[0] for i in q[3]))
        if r[0] not in apart:
            for i in r[3]: moved.setdefault(i, len(places) + len(moved))
    rows = sorted([[*r[:3], r[3] if r[0] in apart else [places[i] for i in r[3]], *r[4:]] for r in rows] + [[*r[:3], [i - starts[r[0]] if r[0] in apart else moved[i] for i in r[3]], *r[4:]] for r in map_rows], key=lambda r: r[0])
    for name, (areas, borders), unit in (('map', coarse, 1000), ('detail', fine, 10000)):
        data = json.load(open(out / f'{name}.json'))
        near = {}
        for year in only:
            own = [i for r in map_rows if r[0] == year for i in r[3]]
            near |= dict.fromkeys(own, shapely.prepared.prep(unary_union([p.boundary for p in parts(lands(own, areas, unit), 'Polygon')]).buffer(.05)))
        drawn = outside(borders, unit, near)
        for first in apart & set(only):
            own = [i for r in map_rows if r[0] == first for i in r[3]]
            save(f'{first}' + '-detail' * (name == 'detail'), sheet(own, areas, [b for b in drawn if own[0] <= b[1] <= own[-1]]))
        data['areas'] = [data['areas'][i] for i in places] + [areas[i] for i in moved]
        data['borders'] = [[places.get(a, -1), places[b], *line] for a, b, *line in data['borders'] if b in places and (a < 0 or a in places)] + [[a if a < 0 else moved[a], moved[b], *line] for a, b, *line in drawn if b in moved]
        if name == 'map': data.update(rows=rows, sheets=SHEETS, periods=PERIODS)
        text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        (out / f'{name}.json').write_text(text + '\n', encoding='utf-8')
        print(name, len(gzip.compress(text.encode())) // 1000, 'kB compressed')
    sys.exit()

print('border of the Empire')
together = defaultdict(list)
for first, last, status, own, *_ in map_rows: together[first] += own
edge = {}
for own in together.values():
    edges = shapely.prepared.prep(unary_union([p.boundary for p in filled(tuple(own))]).buffer(.05))
    for i in own: edge[i] = edges
coarse, fine = (coarse[0], outside(coarse[1], 1000, edge)), (fine[0], outside(fine[1], 10000, edge))
inside = defaultdict(list)
for first, last, status, own, *_ in map_rows:
    if 962 <= first < 1806 and status in INSIDE: inside[first, last] += own
empire_rows, empire_fine = ([[*years, outline(own, areas, unit)] for years, own in sorted(inside.items())] for (areas, _), unit in ((coarse, 1000), (fine, 10000)))
covers, covers_fine = ([[first, last, cover(together[first], areas, unit)] for first, last in sorted(inside)] for (areas, _), unit in ((coarse, 1000), (fine, 10000)))

before = json.load(open(out / 'map.json')) if 'borders' in sys.argv else None
if before: towns, sites = before['towns'], before['sites']
else:
    print('towns')
    region = box(4.2, 46.8, 17.5, 55.1)
    year = lambda text, other: int(text) if re.fullmatch(r'\d+', text or '') else other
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

# The stages with territories get files of their own, which load when the timeline reaches them. Their rows count areas from 0.
for first, _ in SHEETS:
    own = [i for r in map_rows if r[0] == first for i in r[3]]
    for part, (areas, borders) in (('', coarse), ('-detail', fine)):
        data = sheet(own, areas, [b for b in borders if own[0] <= b[1] <= own[-1]])
        # The land for close views, see cover().
        if part and first < 1806: data['cover'] = next(c for f, _, c in covers_fine if f == first)
        save(f'{first}{part}', data)
kept = [i for r in map_rows if r[0] not in {f for f, _ in SHEETS} for i in r[3]]
place = {-1: -1, **{u: i for i, u in enumerate(kept)}}
starts = {f: min(i for r in map_rows if r[0] == f for i in r[3]) for f, _ in SHEETS}
map_rows = [[*r[:3], [u - starts[r[0]] if r[0] in starts else place[u] for u in r[3]], *r[4:]] for r in map_rows]
coarse, fine = [([areas[u] for u in kept], [[place[a], place[b], *line] for a, b, *line in borders if b in place]) for areas, borders in (coarse, fine)]
save('map', dict(stages=1, sheets=SHEETS, statuses=STATUSES, periods=PERIODS, rows=map_rows, covers=covers, areas=coarse[0], borders=coarse[1], towns=towns, sites=sites, posts=[], rings=[], walls=[], lakes=[]))
save('detail', dict(areas=fine[0], borders=fine[1], covers=[c for c in covers_fine if c[0] not in {f for f, _ in SHEETS}], rivers=[], lakes=[]))
if not before: save('monuments', monuments)
save('empire', empire_rows)
save('empire-detail', empire_fine)
