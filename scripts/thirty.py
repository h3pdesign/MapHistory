"""Build the map of the Holy Roman Empire and its neighbours in 1618, and the towns of the Thirty Years' War.

Usage: python3 scripts/thirty.py SOURCES   (needs NumPy and Shapely 2.1)

SOURCES holds
  circles/*__1555-01-01_1647-12-31.geojson
                            Imperial Circles from single_files in https://github.com/acdh-oeaw/histogis-data (CC BY 4.0)
  cliopatria.geojson        https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0)
  ne_10m_land.geojson, ne_10m_lakes.geojson
                            https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)

The Imperial Circles give the shape of the Empire. The four largest principalities and the states outside
come from Cliopatria, whose borders follow a coarse grid and are rounded here. Coasts come from Natural Earth.
src/realmsMap.js describes the files.
"""
import json, sys
from pathlib import Path
import numpy as np
import shapely
from realms import ZONE
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/thirty'
out.mkdir(exist_ok=True)
window = box(-11, 34, 42, 71.4)

# 0 Austrian Habsburgs, 1 Spain, 2 Bavaria, 3 Palatinate, 4 Saxony, 5 Brandenburg and Prussia, 6 Sweden,
# 7 Denmark, 8 France, 9 Dutch Republic, 10 and 11 Imperial Circles, 12 other states.
tints = ['#d9b64f', '#c97f5c', '#7f9fc6', '#9a86ad', '#7fae78', '#8d97a3', '#5f86bd', '#c26a78', '#a48bc4', '#dd9a4e', '#d9cfa4', '#c7c795', '#cdbf9f']
# Name in the sources, English and German label, place of the label, tint. An entry takes what those above it leave.
# A star marks an Imperial Circle. Cliopatria calls the lands of the Elector Palatine the Electorate of Trier.
states = [row.split('|') for row in '''Dutch Republic|Dutch Republic|Niederlande|5.7,52.4|9
Electorate of Trier|Palatinate|Kurpfalz|12,49.5|3
Duchy of Bavaria|Bavaria|Bayern|12,48.35|2
Electorate of Saxony|Saxony|Sachsen|13.2,51.2|4
Electorate of Brandenburg|Brandenburg|Brandenburg|13.4,52.75|5
Swiss Confederation|Swiss Confederation|Eidgenossenschaft|8,46.8|12
House of Savoy|Savoy|Savoyen|7.2,45.1|12
Duchy of Lorraine|Lorraine|Lothringen|6.2,48.45|12
Denmark-Norway|Denmark–Norway|Dänemark-Norwegen|9.2,55.9|7
Republic of Venice|Venice|Venedig|11.9,45.65|12
*frankischer-kreis|Franconian Circle|Fränkischer Kreis|10.6,49.75|10
*schwabischer-kreis|Swabian Circle|Schwäbischer Kreis|9.7,48.3|11
*bayerischer-kreis||||10
*kurrheinischer-kreis|Electoral Rhine|Kurrheinischer Kreis|7.1,50.2|11
*oberrheinischer-kreis|Upper Rhenish Circle|Oberrheinischer Kreis|9.2,50.85|10
*niederrheinisch-westfalischer-kreis|Westphalian Circle|Westfälischer Kreis|7.8,52.1|10
*niedersachsischer-kreis|Lower Saxon Circle|Niedersächsischer Kreis|10.2,52.75|11
*obersachsischer-kreis|Upper Saxon Circle|Obersächsischer Kreis|15.5,53.85|10
*osterreichischer-kreis|Austria|Österreich|14.6,47.5|0
*burgundischer-kreis|Spanish Netherlands|Spanische Niederlande|4.3,50.75|1
bohemia|Lands of the Bohemian Crown|Länder der Böhmischen Krone|15.4,49.8|0
Habsburg Monarchy|Royal Hungary|Königliches Ungarn|18.9,48.55|0
Iberian Union|Spain|Spanien|-3.8,40|1
Kingdom of France|France|Frankreich|2.4,47.2|8
Swedish Empire|Sweden|Schweden|15,59.6|6
Duchy of Prussia|Prussia|Preußen|21.2,54.3|5
Polish-Lithuanian Commonwealth|Poland–Lithuania|Polen-Litauen|21,52|12
Principality of Transylvania|Transylvania|Siebenbürgen|23.6,46.6|12
Ottoman Empire|Ottoman Empire|Osmanisches Reich|20.5,45.2|12
Principality of Wallachia|Wallachia|Walachei|25.2,44.5|12
Principality of Moldavia|Moldavia|Moldau|27.3,47|12
Tsardom of Russia|Russia|Russland|36,56|12
Kingdom of England|England and Scotland|England und Schottland|-1.4,52.7|12
Grand Duchy of Tuscany|Tuscany|Toskana|11.2,43.4|12
Papal States|Papal States|Kirchenstaat|12.6,42.8|12
Republic of Genoa|Genoa|Genua|8.9,44.45|12
Holy Roman Empire Minor States||||12
Comtat Venaissin||||12
Republic of Ragusa||||12
Crimean Khanate||||12'''.split('\n')]
lands = [row.split('|') for row in '''Upper Palatinate|Oberpfalz|12.1,49.35
Bohemia|Böhmen|14.3,49.85
Moravia|Mähren|16.9,49.25
Silesia|Schlesien|17.2,50.9
Lusatia|Lausitz|14.6,51.45
Tyrol|Tirol|11.3,47.15
Franche-Comté|Franche-Comté|6,47.15
Milan|Mailand|9.3,45.3
Alsace|Elsass|7.45,48.3
Württemberg|Württemberg|9.2,48.6
Baden|Baden|8.1,48.65
Hesse|Hessen|9.2,51.1
Thuringia|Thüringen|11,50.85
Brunswick|Braunschweig|10.3,52.35
Magdeburg|Magdeburg|11.8,52.3
Westphalia|Westfalen|7.7,51.75
Mecklenburg|Mecklenburg|12.2,53.7
Pomerania|Pommern|15.2,54
Holstein|Holstein|9.9,54.1
Jutland|Jütland|9.2,56.2
Scania|Schonen|13.6,55.85
Picardy|Picardie|2.8,49.75
Burgundy|Burgund|4.7,47.3
Salzburg|Salzburg|13.1,47.4
Valtellina|Veltlin|10,46.18'''.split('\n')]
# Rank, position, English and German name, kind: c town, f fortress.
towns = '''0 16.373 48.208 Vienna Wien c|0 14.421 50.087 Prague Prag c|0 11.575 48.137 Munich München c|0 13.738 51.051 Dresden Dresden c|0 13.405 52.517 Berlin Berlin c|0 11.077 49.453 Nuremberg Nürnberg f|0 6.958 50.941 Cologne Köln c|0 2.352 48.857 Paris Paris c|0 4.352 50.847 Brussels Brüssel c|0 12.578 55.678 Copenhagen Kopenhagen c
1 7.628 51.962 Münster Münster c|1 8.048 52.279 Osnabrück Osnabrück c|1 11.635 52.125 Magdeburg Magdeburg f|1 12.375 51.34 Leipzig Leipzig c|1 8.71 49.412 Heidelberg Heidelberg f|1 8.274 49.999 Mainz Mainz c|1 8.682 50.111 Frankfurt Frankfurt c|1 10.898 48.369 Augsburg Augsburg c|1 12.097 49.02 Regensburg Regensburg c|1 7.75 48.583 Strasbourg Straßburg f|1 9.993 53.551 Hamburg Hamburg c|1 13.091 54.314 Stralsund Stralsund f|1 14.561 53.427 Stettin Stettin f|1 17.032 51.11 Breslau Breslau c|1 16.608 49.195 Brno Brünn f|1 17.107 48.144 Pressburg Pressburg c|1 4.904 52.373 Amsterdam Amsterdam c|1 4.307 52.079 The_Hague Den_Haag c|1 7.589 47.557 Basel Basel c|1 11.029 50.978 Erfurt Erfurt c|1 9.929 49.793 Würzburg Würzburg c|1 7.58 48.033 Breisach Breisach f|1 9.19 45.464 Milan Mailand c|1 18.653 54.349 Danzig Danzig c|1 18.07 59.325 Stockholm Stockholm c|1 14.286 48.306 Linz Linz c
2 13.378 49.747 Pilsen Pilsen f|2 12.374 50.08 Eger Eger f|2 14.475 48.975 Budweis Budweis c|2 17.251 49.594 Olomouc Olmütz f|2 14.55 52.347 Frankfurt_(Oder) Frankfurt_(Oder) f|2 16.09 51.659 Glogau Glogau f|2 16.488 50.843 Schweidnitz Schweidnitz f|2 14.424 51.181 Bautzen Bautzen c|2 12.237 51.835 Dessau Dessau c|2 12.647 51.866 Wittenberg Wittenberg f|2 13.005 51.56 Torgau Torgau f|2 11.97 51.483 Halle Halle c|2 10.532 52.162 Wolfenbüttel Wolfenbüttel f|2 9.476 53.601 Stade Stade f|2 9.935 51.533 Göttingen Göttingen f|2 9.497 51.313 Kassel Kassel c|2 8.467 49.488 Mannheim Mannheim f|2 8.354 49.535 Frankenthal Frankenthal f|2 8.455 49.237 Philippsburg Philippsburg f|2 7.79 48.816 Hagenau Hagenau c|2 7.852 47.995 Freiburg Freiburg c|2 9.178 48.777 Stuttgart Stuttgart c|2 9.219 49.142 Heilbronn Heilbronn c|2 9.176 47.66 Constance Konstanz c|2 10.779 48.718 Donauwörth Donauwörth c|2 10.489 48.851 Nördlingen Nördlingen c|2 11.425 48.765 Ingolstadt Ingolstadt f|2 9.992 48.398 Ulm Ulm f|2 10.887 49.892 Bamberg Bamberg c|2 10.222 50.045 Schweinfurt Schweinfurt c|2 6.176 49.12 Metz Metz f|2 6.184 48.692 Nancy Nancy c|2 6.168 49.358 Thionville Diedenhofen f|2 6.642 49.757 Trier Trier c|2 6.133 49.611 Luxembourg Luxemburg f|2 4.776 51.589 Breda Breda f|2 5.304 51.689 ’s-Hertogenbosch ’s-Hertogenbosch f|2 5.69 50.849 Maastricht Maastricht f|2 4.4 51.221 Antwerp Antwerpen f|2 2.777 50.291 Arras Arras f|2 5.041 47.322 Dijon Dijon c|2 11.463 53.893 Wismar Wismar f|2 10.687 53.866 Lübeck Lübeck c|2 8.808 53.076 Bremen Bremen f|2 13.767 54.05 Wolgast Wolgast f|2 9.664 54.304 Rendsburg Rendsburg f|2 10.139 54.323 Kiel Kiel c|2 9.472 55.491 Kolding Kolding c|2 11.393 47.268 Innsbruck Innsbruck c|2 13.044 47.8 Salzburg Salzburg c|2 21.258 48.72 Kassa Kaschau c|2 13.0 55.605 Malmö Malmö f
3 12.921 50.833 Chemnitz Chemnitz c|3 13.343 50.918 Freiberg Freiberg f|3 12.496 50.718 Zwickau Zwickau c|3 14.132 50.534 Leitmeritz Leitmeritz c|3 15.591 49.396 Jihlava Iglau f|3 16.049 48.856 Znojmo Znaim c|3 15.614 48.41 Krems Krems c|3 16.333 48.345 Korneuburg Korneuburg f|3 15.661 48.663 Horn Horn c|3 12.074 52.825 Havelberg Havelberg c|3 11.25 53.141 Dömitz Dömitz f|3 13.044 53.905 Demmin Demmin f|3 13.261 53.557 Neubrandenburg Neubrandenburg c|3 13.381 54.096 Greifswald Greifswald c|3 14.65 52.583 Küstrin Küstrin f|3 10.556 53.372 Lauenburg Lauenburg c|3 9.208 52.641 Nienburg Nienburg f|3 9.357 52.104 Hamelin Hameln f|3 9.951 52.153 Hildesheim Hildesheim c|3 8.755 51.719 Paderborn Paderborn c|3 11.047 51.896 Halberstadt Halberstadt c|3 11.809 51.152 Naumburg Naumburg c|3 9.676 50.554 Fulda Fulda c|3 9.148 49.975 Aschaffenburg Aschaffenburg c|3 10.964 50.259 Coburg Coburg f|3 11.059 49.719 Forchheim Forchheim f|3 10.179 49.377 Rothenburg Rothenburg c|3 10.32 49.069 Dinkelsbühl Dinkelsbühl c|3 10.913 48.685 Rain Rain c|3 12.152 48.537 Landshut Landshut c|3 12.574 48.882 Straubing Straubing c|3 11.749 48.403 Freising Freising c|3 9.748 47.503 Bregenz Bregenz f|3 9.171 47.769 Überlingen Überlingen c|3 8.625 48.168 Rottweil Rottweil c|3 7.794 47.554 Rheinfelden Rheinfelden f|3 7.362 48.742 Saverne Zabern f|3 7.867 49.843 Kreuznach Kreuznach f|3 8.43 49.319 Speyer Speyer c|3 7.594 50.36 Koblenz Koblenz f|3 4.944 49.702 Sedan Sedan f|3 5.264 47.103 Saint-Jean-de-Losne Saint-Jean-de-Losne f|3 2.508 49.909 Corbie Corbie f|3 3.952 50.454 Mons Bergen_(Mons) f|3 4.288 51.494 Bergen_op_Zoom Bergen_op_Zoom f'''

def parts(area, kind='Polygon'):
    return [p for p in getattr(area, 'geoms', [area]) if p.geom_type == kind and not p.is_empty]

def pack(points, unit):
    flat, x, y = [], 0, 0
    for a, b in points:
        p, q = round(a * unit), round(b * unit)
        if flat and p == x and q == y: continue
        flat += [p - x, q - y]
        x, y = p, q
    return flat

def rings(area, unit, least):
    return [pack(ring.coords, unit) for part in parts(area) if part.area >= least for ring in (part.exterior, *part.interiors)
            if shapely.Polygon(ring).area >= least]

def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')

def at(text): return [float(v) for v in text.split(',')] if text else [0, 0]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def natural(name): return json.load(open(source / f'{name}.geojson'))['features']

known = {}
for feature in natural('cliopatria'):
    about = feature['properties']
    if about['Type'] == 'POLITY' and about['FromYear'] <= 1618 <= about['ToYear']:
        known[about['Name']] = solid(shape(feature['geometry'])) & window
for file in (source / 'circles').glob('*.geojson'):
    known['*' + file.name.split('__')[0]] = solid(shape(json.load(open(file))['geometry']))
# The Bohemian lands belonged to no circle. The source keeps them together with the Swiss.
known['bohemia'] = known['*kreisfreies-gebiet'] & box(12, 48.4, 20, 52.6)
# Bresse had been French since 1601. Of the small states only those in Italy are not drawn from the circles.
known['*oberrheinischer-kreis'] -= box(4, 44, 6.4, 47)
known['Holy Roman Empire Minor States'] &= box(6, 43, 14, 47)

lakes = unary_union([shape(f['geometry']).buffer(0) for f in natural('ne_10m_lakes') if f['properties']['scalerank'] <= 2]) & window
land = unary_union([shape(f['geometry']).buffer(0) & window for f in natural('ne_10m_land')])
land = unary_union([p for p in parts(land) if p.area > 4e-4]) - lakes

# Where the sources disagree, narrow strips and small pieces go to the neighbour with the longest common border.
taken, wide, loose = None, [], []
for i, (name, *_) in enumerate(states):
    area = known[name] if taken is None else solid(known[name] - taken)
    taken = solid(known[name]) if taken is None else solid(taken | known[name])
    # Tiny holes at the coast make GEOS fail.
    whole = unary_union([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 1e-3]) for p in parts(area)])
    core = solid(whole.buffer(-.04).buffer(.045, quad_segs=2) & whole)
    small = .06 if name[0] == '*' or name == 'bohemia' else .01
    core = unary_union([p for p in parts(core) if p.area > small])
    loose += parts(solid(area - core))
    wide.append([i, core])
for piece in sorted(loose, key=lambda p: -p.area):
    if piece.area < 1e-5: continue
    rim = piece.buffer(.01)
    share = max(range(len(wide)), key=lambda n: rim.intersection(wide[n][1]).area if rim.intersects(wide[n][1]) else 0)
    wide[share][1] = solid(wide[share][1] | piece.buffer(1e-4))
taken = None
for item in wide:
    item[1] = item[1] if taken is None else solid(item[1] - taken)
    taken = item[1] if taken is None else solid(taken | item[1])
# Carry every state a little over the coast, so that the finer coast can cut it.
free = solid(land.simplify(.02).buffer(.07, quad_segs=1)) - taken
for reach in (.12, .3, .6):
    for item in wide:
        gap = solid(item[1].simplify(.02).buffer(reach, quad_segs=1)) & free
        free = solid(free - gap)
        item[1] = solid(item[1] | gap)

# Round the border lines between two states. Each line is shared, so neighbours keep the same border.
def rounded(line):
    if line.length < .05 * len(line.coords) or ZONE.contains(line): return line  # already fine, see borders.py
    points = np.array(line.simplify(.05).coords)
    for _ in range(3):
        if len(points) < 3: break
        a, b = points[:-1], points[1:]
        points = np.vstack([points[:1], np.stack([a * .75 + b * .25, a * .25 + b * .75], 1).reshape(-1, 2)[1:-1], points[-1:]])
    return LineString(points)
net = unary_union([area.boundary for _, area in wide])
owners = [area for _, area in wide]
shapely.prepare(owners)
cells = [[] for _ in wide]
for cell in polygonize(unary_union([rounded(l) for l in parts(linemerge(net), 'LineString')])):
    if cell.area < 1e-4: continue
    inside = cell.representative_point()
    owner = next((n for n, area in enumerate(owners) if area.contains(inside)), None)
    if owner is not None: cells[owner].append(cell)
areas = [(i, shapely.set_precision(unary_union(c), 1e-5)) for (i, _), c in zip(wide, cells) if c]
print(len(areas), 'areas, land without a state', round((land - unary_union([a for _, a in areas])).area, 1))

for name, unit, tolerance, least in (('map', 1000, .012, 3e-3), ('detail', 10000, .004, 5e-4)):
    cut = [solid(shapely.set_precision(area & land, 1e-5)) for _, area in areas]
    index = [n for n, area in enumerate(cut) if not area.is_empty]
    simple = shapely.coverage_simplify([cut[n] for n in index], tolerance)
    data = {'shapes': [[areas[n][0], 0, rings(area, unit, least)] for n, area in zip(index, simple)]}
    if name == 'map':
        data |= {'tints': tints, 'states': [[en, de, *at(where), int(tint)] for _, en, de, where, tint in states], 'lands': [[en, de, *at(where)] for en, de, where in lands],
                 'places': [[int(rank), float(x), float(y), en.replace('_', ' '), de.replace('_', ' '), kind] for row in towns.split('\n') for rank, items in [row.split(' ', 1)]
                            for x, y, en, de, kind in (town.split()[-5:] for town in items.split('|'))]}
    write(name, data)
