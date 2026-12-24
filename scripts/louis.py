"""Build the map of Europe under Louis XIV, 1643 to 1715, with the lands that France won and lost in each treaty.

Usage: python3 scripts/louis.py SOURCES   (needs NumPy and Shapely 2.1)

SOURCES holds
  atlas-ancien-regime/      git clone of https://github.com/t-fressin/atlas-ancien-regime (bailiwicks of 1789 and
                            territories outside modern France, CC BY 4.0, after Brette and Gay, Gobbi and Goñi)
  cliopatria.geojson        https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0)
  geoBoundaries-BEL-ADM3_simplified.geojson
                            Belgian arrondissements from https://www.geoboundaries.org (CC0)
  ne_10m_land.geojson, ne_10m_lakes.geojson, ne_10m_admin_1_states_provinces.geojson
                            https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)

France is put together from bailiwicks, and its former lands in Belgium and Luxembourg from modern districts. All
other states come from Cliopatria, whose borders follow a coarse grid and are rounded here.
src/realmsMap.js describes the files.
"""
import json, sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString, box, shape
from shapely.ops import linemerge, polygonize, unary_union

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/louis'
out.mkdir(exist_ok=True)
window = box(-11, 34, 42, 71.4)

# First year of each set of borders, and the year of Cliopatria that gives the states around France.
periods = [(1643, 1643), (1648, 1650), (1659, 1665), (1662, 1665), (1668, 1670), (1678, 1680), (1681, 1680), (1684, 1688), (1697, 1700), (1713, 1715)]
last = 1715
notes = '''1643|Accession|Regierungsantritt
1648|Westphalia|Westfälischer Friede
1659|Pyrenees|Pyrenäenfriede
1662|Dunkirk|Dünkirchen
1668|Aix-la-Chapelle|Aachen
1678|Nijmegen|Nimwegen
1681|Strasbourg|Straßburg
1684|Luxembourg|Luxemburg
1697|Ryswick|Rijswijk
1713|Utrecht|Utrecht'''
# 0 France, 1 French gains, 2 Spain, 3 Austrian Habsburgs, 4 Dutch Republic, 5 British kingdoms, 6 Empire,
# 7 Savoy, 8 Sweden, 9 Brandenburg-Prussia, 10 Bavaria, 11 Ottoman Empire and its vassals, 12 other states.
tints = ['#9c8bc9', '#5c3d9e', '#cf8f62', '#d9b64f', '#dd9a4e', '#c26a78', '#d9cfa4', '#86a889', '#6f93bd', '#8d97a3', '#7f9fc6', '#6fa39a', '#cdbf9f']
# Names in Cliopatria, English and German label, place of the label, tint. Names with a star are built here.
states = [row.split('|') for row in '''*France|France|Frankreich|2.2,46.7|0
*Gains||||1
*Lorraine|Lorraine|Lothringen|6.1,48.5|12
*Netherlands|Spanish Netherlands|Spanische Niederlande|4.6,50.75|2
*Austrian|Austrian Netherlands|Österreichische Niederlande|4.6,50.75|3
Kingdom of Spain|Spain|Spanien|-3.8,40|2
Kingdom of Portugal|Portugal|Portugal|-8,39.6|12
*British|England, Scotland and Ireland|England, Schottland und Irland|-1.6,52.7|5
Dutch Republic|Dutch Republic|Niederlande|5.7,52.4|4
Habsburg Monarchy|Habsburg Monarchy|Habsburgermonarchie|15.2,48|3
Duchy of Bavaria|Bavaria|Bayern|12,48.6|10
Holy Roman Empire Minor States,Electorate of Saxony,Electorate of Hanover|Holy Roman Empire|Heiliges Römisches Reich|9.6,50.8|6
Brandenburg-Prussia,Kingdom of Prussia|Brandenburg-Prussia|Brandenburg-Preußen|14.2,52.7|9
Swiss Confederation|Switzerland|Schweiz|8.2,46.8|12
House of Savoy|Savoy|Savoyen|7.6,44.9|7
Republic of Genoa|Genoa|Genua|8.9,44.45|12
Republic of Venice|Venice|Venedig|11.9,45.6|12
Grand Duchy of Tuscany|Tuscany|Toskana|11.2,43.4|12
Papal States,Comtat Venaissin|Papal States|Kirchenstaat|12.6,42.8|12
Denmark-Norway|Denmark–Norway|Dänemark-Norwegen|9.2,56|12
Swedish Empire|Sweden|Schweden|15,60.2|8
Polish-Lithuanian Commonwealth|Poland–Lithuania|Polen-Litauen|21.6,52|12
Tsardom of Russia,Zaporozhian Cossacks,Sloboda Ukraine|Russia|Russland|36,56|12
Ottoman Empire|Ottoman Empire|Osmanisches Reich|23.5,42.6|11
Principality of Transylvania,Principality of Upper Hungary|Transylvania|Siebenbürgen|23.6,46.6|11
Principality of Wallachia|Wallachia|Walachei|25.2,44.5|11
Principality of Moldavia|Moldavia|Moldau|27.4,47.2|11
Crimean Khanate,Nogai Horde|Crimean Khanate|Krimkhanat|34.3,45.9|11
Republic of Ragusa||||12
*Barbary||||12'''.split('\n')]
number = {name: i for i, (names, *_) in enumerate(states) for name in names.split(',')}
lands = [row.split('|') for row in '''Artois|Artois|2.45,50.42
Flanders|Flandern|3.55,50.98
Alsace|Elsass|7.45,48.3
Franche-Comté|Franche-Comté|6,47.15
Roussillon|Roussillon|2.55,42.62
Luxembourg|Luxemburg|5.8,49.85
Brabant|Brabant|4.9,51.05
Brittany|Bretagne|-2.9,48.2
Normandy|Normandie|0,49.05
Picardy|Picardie|2.4,49.85
Champagne|Champagne|4.2,48.75
Burgundy|Burgund|4.6,47.1
Dauphiné|Dauphiné|5.6,45
Provence|Provence|6.1,43.8
Languedoc|Languedoc|3.2,43.75
Cévennes|Cevennen|3.75,44.2
Guyenne|Guyenne|0.4,44.5
Gascony|Gascogne|0.2,43.75
Poitou|Poitou|-0.4,46.6
Auvergne|Auvergne|3.1,45.5
Catalonia|Katalonien|1.6,41.8
Castile|Kastilien|-3.9,41.3
Andalusia|Andalusien|-4.8,37.5
Palatinate|Pfalz|8,49.45
Swabia|Schwaben|9.7,48.3
Milan|Mailand|9.3,45.35
Piedmont|Piemont|7.8,44.7
Naples|Neapel|15.3,40.9
Sicily|Sizilien|14.2,37.55
Sardinia|Sardinien|9,40.1
Hungary|Ungarn|19.2,47
Bohemia|Böhmen|14.6,49.85
Saxony|Sachsen|13.2,51.1
Hanover|Hannover|9.6,52.6
England|England|-1.3,52.2
Scotland|Schottland|-4.1,56.7
Ireland|Irland|-7.8,53.2'''.split('\n')]
# Rank, position, English and German name, kind: c town, f fortress.
towns = '''0 2.352 48.857 Paris Paris c|0 2.12 48.805 Versailles Versailles c|0 -0.128 51.507 London London c|0 -3.704 40.417 Madrid Madrid c|0 16.373 48.208 Vienna Wien c|0 4.904 52.373 Amsterdam Amsterdam c|0 4.352 50.847 Brussels Brüssel c|0 7.686 45.07 Turin Turin c|0 12.483 41.893 Rome Rom c|0 -9.139 38.714 Lisbon Lissabon c
1 3.064 50.637 Lille Lille f|1 2.377 51.038 Dunkirk Dünkirchen f|1 7.75 48.583 Strasbourg Straßburg f|1 6.024 47.238 Besançon Besançon f|1 6.133 49.611 Luxembourg Luxemburg f|1 4.867 50.467 Namur Namur f|1 5.69 50.849 Maastricht Maastricht f|1 4.835 45.764 Lyon Lyon c|1 5.37 43.296 Marseille Marseille c|1 5.931 43.124 Toulon Toulon f|1 -0.579 44.838 Bordeaux Bordeaux c|1 1.444 43.605 Toulouse Toulouse c|1 -1.553 47.218 Nantes Nantes c|1 -4.486 48.39 Brest Brest f|1 -1.151 46.16 La_Rochelle La_Rochelle c|1 1.099 49.443 Rouen Rouen c|1 4.032 49.258 Reims Reims c|1 5.041 47.322 Dijon Dijon c|1 -0.963 45.937 Rochefort Rochefort f|1 2.895 42.699 Perpignan Perpignan f|1 2.177 41.383 Barcelona Barcelona f|1 4.307 52.079 The_Hague Den_Haag c|1 5.12 52.091 Utrecht Utrecht c|1 5.865 51.846 Nijmegen Nimwegen f|1 6.958 50.941 Cologne Köln c|1 8.274 49.999 Mainz Mainz f|1 8.71 49.412 Heidelberg Heidelberg c|1 11.575 48.137 Munich München c|1 12.097 49.02 Regensburg Regensburg c|1 9.19 45.464 Milan Mailand c|1 8.934 44.407 Genoa Genua c|1 14.268 40.852 Naples Neapel c|1 19.04 47.498 Buda Ofen f|1 -6.26 53.35 Dublin Dublin c|1 13.405 52.517 Berlin Berlin c|1 6.143 46.204 Geneva Genf c|1 4.4 51.221 Antwerp Antwerpen f|1 6.176 49.12 Metz Metz f|1 6.184 48.692 Nancy Nancy c|1 -5.353 36.14 Gibraltar Gibraltar f
2 2.777 50.291 Arras Arras f|2 3.389 50.606 Tournai Tournai f|2 3.08 50.37 Douai Douai f|2 3.523 50.358 Valenciennes Valenciennes f|2 3.236 50.176 Cambrai Cambrai f|2 2.885 50.851 Ypres Ypern f|2 3.952 50.454 Mons Bergen_(Mons) f|2 4.444 50.412 Charleroi Charleroi f|2 3.777 50.631 Ath Ath f|2 3.265 50.828 Courtrai Kortrijk f|2 3.608 50.845 Oudenaarde Oudenaarde f|2 3.725 51.054 Ghent Gent f|2 3.225 51.209 Bruges Brügge c|2 2.252 50.748 Saint-Omer Saint-Omer f|2 3.973 50.278 Maubeuge Maubeuge f|2 3.283 49.848 Saint-Quentin Saint-Quentin c|2 6.168 49.358 Thionville Diedenhofen f|2 5.767 49.527 Longwy Longwy f|2 5.384 49.16 Verdun Verdun f|2 6.751 49.314 Saarlouis Saarlouis f|2 8.123 49.199 Landau Landau f|2 8.455 49.237 Philippsburg Philippsburg f|2 7.58 48.033 Breisach Breisach f|2 7.852 47.995 Freiburg Freiburg f|2 7.808 48.573 Kehl Kehl f|2 7.355 48.079 Colmar Colmar c|2 6.863 47.638 Belfort Belfort f|2 7.33 44.885 Pinerolo Pinerolo f|2 7.055 45.14 Susa Susa f|2 7.262 43.703 Nice Nizza f|2 5.918 45.566 Chambéry Chambéry c|2 5.725 45.188 Grenoble Grenoble f|2 4.36 43.837 Nîmes Nîmes c|2 3.877 43.611 Montpellier Montpellier c|2 4.806 43.949 Avignon Avignon c|2 4.808 44.138 Orange Orange c|2 3.697 43.403 Sète Sète c|2 -1.475 43.493 Bayonne Bayonne f|2 -1.66 43.39 Saint-Jean-de-Luz Saint-Jean-de-Luz c|2 0.083 42.98 Tarbes Tarbes c|2 -2.026 48.649 Saint-Malo Saint-Malo f|2 -3.366 47.748 Lorient Lorient c|2 0.107 49.494 Le_Havre Le_Havre f|2 -1.622 49.64 Cherbourg Cherbourg c|2 1.855 50.951 Calais Calais f|2 -0.361 49.182 Caen Caen c|2 1.909 47.903 Orléans Orléans c|2 0.685 47.394 Tours Tours c|2 0.341 46.58 Poitiers Poitiers c|2 2.295 49.894 Amiens Amiens c|2 2.702 48.402 Fontainebleau Fontainebleau c|2 6.643 49.757 Trier Trier c|2 7.099 50.735 Bonn Bonn f|2 8.43 49.319 Speyer Speyer c|2 8.365 49.632 Worms Worms c|2 8.467 49.488 Mannheim Mannheim f|2 10.898 48.369 Augsburg Augsburg c|2 9.992 48.398 Ulm Ulm f|2 4.776 51.589 Breda Breda f|2 6.61 51.66 Wesel Wesel f|2 6.158 52.255 Deventer Deventer f|2 4.698 50.879 Leuven Löwen c|2 5.571 50.64 Liège Lüttich f|2 2.825 41.982 Girona Girona f|2 0.626 41.615 Lleida Lleida f|2 -0.376 39.47 Valencia Valencia c|2 -0.889 41.649 Zaragoza Saragossa c|2 -5.984 37.389 Seville Sevilla c|2 -6.293 36.527 Cádiz Cádiz f|2 15.554 38.194 Messina Messina f|2 9.667 45.137 Cremona Cremona f|2 10.791 45.156 Mantua Mantua f|2 -8.569 51.7 Kinsale Kinsale f|2 -7.321 54.997 Londonderry Londonderry f|2 -8.63 52.668 Limerick Limerick f|2 16.879 48.0 Neusiedl Neusiedl c
3 2.125 50.987 Gravelines Gravelines f|3 2.433 50.968 Bergues Bergues f|3 2.662 51.072 Furnes Veurne f|3 3.121 50.795 Menin Menen f|3 3.931 50.109 Avesnes Avesnes f|3 3.638 50.249 Le_Quesnoy Le_Quesnoy f|3 3.692 50.126 Landrecies Landrecies f|3 3.312 50.287 Bouchain Bouchain f|3 3.59 50.45 Condé Condé f|3 4.533 50.057 Rocroi Rocroi_(Festung) f|3 4.824 50.135 Givet Givet f|3 4.545 50.195 Philippeville Philippeville f|3 5.363 49.518 Montmédy Montmédy f|3 5.238 50.519 Huy Huy f|3 7.253 48.858 Phalsbourg Pfalzburg f|3 7.35 49.35 Zweibrücken Zweibrücken c|3 7.459 48.017 Neuf-Brisach Neubreisach f|3 7.562 47.592 Huningue Hüningen f|3 7.79 48.816 Haguenau Hagenau c|3 6.643 44.898 Briançon Briançon f|3 6.627 44.659 Mont-Dauphin Mont-Dauphin f|3 6.65 44.387 Barcelonnette Barcelonnette c|3 7.545 44.389 Cuneo Cuneo f|3 8.452 45.133 Casale Casale f|3 2.367 42.487 Prats-de-Mollo Prats-de-Mollo f|3 2.115 42.505 Mont-Louis Mont-Louis f|3 3.179 42.267 Roses Roses f|3 4.081 44.128 Alès Alès c|3 -2.977 47.572 Belle-Île Belle-Île c|3 5.509 47.093 Dole Dole f|3 5.589 47.446 Gray Gray f|3 2.05 41.55 Sabadell Sabadell c|3 10.905 45.19 Legnago Legnago f|3 4.29 51.495 Bergen_op_Zoom Bergen_op_Zoom f|3 5.304 51.689 ’s-Hertogenbosch ’s-Hertogenbosch f|3 10.489 48.851 Nördlingen Nördlingen c|3 10.779 48.718 Donauwörth Donauwörth f|3 9.92 48.78 Aalen Aalen c'''

def parts(area, kind='Polygon'):
    return [p for p in getattr(area, 'geoms', [area]) if p.geom_type == kind and not p.is_empty]

def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')

def at(text): return [float(v) for v in text.split(',')] if text else [0, 0]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def features(name): return json.load(open(source / name))['features']
def natural(name): return features(f'{name}.geojson')
def joined(areas, gap=2e-3):
    """Neighbouring districts of different sources, without the slits between them."""
    return solid(unary_union(areas).buffer(gap, quad_segs=1).buffer(-gap, quad_segs=1))

lakes = unary_union([shape(f['geometry']).buffer(0) for f in natural('ne_10m_lakes') if f['properties']['scalerank'] <= 2]) & window
land = unary_union([shape(f['geometry']).buffer(0) & window for f in natural('ne_10m_land')])
land = unary_union([p for p in parts(land) if p.area > 4e-4]) - lakes

# France in bailiwicks of 1789.
atlas = 'atlas-ancien-regime/donnees/'
bailiwicks = {f['properties']['nom']: solid(shape(f['geometry'])) for f in features(atlas + 'bailliages/bailliages_1789.geojson')}
beyond = [(f['properties']['nom'], f['properties']['province'], shape(f['geometry'])) for f in features(atlas + 'exterieurs/territoires_exterieurs_1789.geojson')]
provinces = {f['properties']['nom']: solid(shape(f['geometry'])) for f in features(atlas + 'provinces/provinces_1789.geojson')}
belgium = {f['properties']['shapeName']: solid(shape(f['geometry'])) for f in features('geoBoundaries-BEL-ADM3_simplified.geojson')}
modern = {f['properties']['iso_3166_2']: solid(shape(f['geometry'])) for f in natural('ne_10m_admin_1_states_provinces')}
def units(text):
    """Bailiwicks by the end of their name, separated by commas."""
    found = []
    for name in text.split(','):
        match = [area for key, area in bailiwicks.items() if key == name or key.endswith((' de ' + name, " d'" + name, ' du ' + name, ' des ' + name, ' et ' + name))]
        assert len(match) == 1, (name, len(match))
        found += match
    return found
flanders, = units('Bailleul')
# Lands that changed hands: name, first year in France, first year no longer in France, owner before and after, area.
# An asterisk before the first year marks years in which France held the land without full title, shown paler.
NL, AT, ES, HRE = '*Netherlands', '*Austrian', 'Kingdom of Spain', 'Holy Roman Empire Minor States'
gains = [
    ('Upper Alsace', 1648, None, HRE, units('Districts de Belfort et Huningue,Districts de Colmar et Schlestadt')),
    ('Lower Alsace', 1681, None, HRE, units('Districts de Haguenau et Wissembourg,Les Dix villes impériales,Ville de Strasbourg') + [g for _, p, g in beyond if p == 'Alsace']),
    ('Artois', 1659, None, NL, units("Gouvernance d'Arras,Saint-Pol,Béthune,Lens,Bapaume,Hesdin")),
    ('Gravelines', 1659, None, NL, [flanders & box(2, 50.85, 2.27, 51.1)]),
    ('Avesnes', 1659, None, NL, units('Quesnoy,Avesnes') + [g for n, *_, g in beyond if n.startswith(('Philippeville', 'Jamagne', 'Mariembourg', 'Frasnes'))]),
    ('Thionville', 1659, None, NL, units('Thionville,Montmédy,Marville')),
    ('Roussillon', 1659, None, ES, units('Roussillon et Vallespir,Conflent et Capsir,Cerdagne')),
    ('Dunkirk', 1662, None, NL, [flanders & box(2.27, 50.98, 2.6, 51.2)]),
    ('Bergues', 1668, None, NL, [flanders & box(2.27, 50.9, 2.7, 50.98)]),
    ('Lille', 1668, None, NL, units('Lille,Douai,Saint-Amand,Prévôté de Mortagne')),
    ('Tournai', 1668, 1713, NL, [belgium['Tournai'], belgium['Furnes']]),
    ('Charleroi', 1668, 1678, NL, [belgium[n] for n in ('Charleroi', 'Ath', 'Audenarde', 'Courtrai', 'Mouscron')]),
    ('Franche-Comté', 1678, None, HRE, units('Vesoul,Baume-les-Dames,Gray,Besançon,Dôle,Ornans,Quingey,Lons-le-Saunier,Poligny,Pontarlier,Salins,Arbois,Orgelet,Saint-Claude') + [g for _, p, g in beyond if p == 'Franche-Comté']),
    ('Cambrai', 1678, None, NL, units("Bailliage de Cambrai,Saint-Omer,Aire,Prévôté de Valenciennes,Ville de Valenciennes,Bouchain,Condé,Maubeuge,Bavay") + [flanders & box(2, 50.6, 3.2, 50.9), flanders & box(2, 50.6, 2.27, 50.85)] + [g for n, *_, g in beyond if n.startswith(('Barben', 'Erpion', 'Renlies'))]),
    ('Ypres', 1678, 1713, NL, [belgium['Ypres']]),
    ('Givet', 1681, None, NL, units('Givet,Fumay,Revin') + [g for n, *_, g in beyond if n == 'Agimont']),
    ('Saarlouis', 1681, None, '*Lorraine', units('Sarrelouis,Longwy')),
    ('Luxembourg', 1684, 1697, NL, [modern[k] for k in ('LU-D', 'LU-G', 'LU-L', 'BE-WLX')]),
    ('Barcelonnette', 1713, None, 'House of Savoy', units('Barcelonnette')),
    ('Orange', 1713, None, HRE, units("Orange")),
]
# Land held in war or without full title, first and last year.
held = [
    (1643, 1658, 'Artois,Roussillon,Thionville'), (1648, 1680, 'Lower Alsace'), (1674, 1677, 'Franche-Comté'), (1643, 1647, 'Upper Alsace'),
    (1643, 1652, [modern['ES-B'], modern['ES-GI']]), (1643, 1661, '*Lorraine'), (1670, 1697, '*Lorraine'),
    (1690, 1696, [modern['FR-73'], modern['FR-74']]), (1703, 1713, [modern['FR-73'], modern['FR-74']])]

free, pieces = None, {}
for name, first, end, before, areas in gains:
    area = joined(areas) if free is None else solid(joined(areas) - free)
    free = area if free is None else solid(free | area)
    pieces[name] = area
duchy = solid(provinces['Lorraine'] | provinces['Barrois']).simplify(.005)
shapely.prepare(duchy)
lorraine = solid(joined([area for area in bailiwicks.values() if duchy.intersects(area) and duchy.intersection(area.simplify(.005)).area > area.area * .5]
                        + [g for _, p, g in beyond if p == 'Lorraine']) - free)
core = solid(joined([area for name, area in bailiwicks.items() if area.centroid.x < 8.4]) - free - lorraine)
# The finest detail is dropped once, on all shared borders alike.
names = list(pieces)
core, lorraine, *simple = [solid(a) for a in shapely.coverage_simplify([core, lorraine, *(pieces[n] for n in names)], .004)]
pieces = dict(zip(names, simple))
kingdom = solid(unary_union([core, lorraine, *simple]))

# The states around it, one set of borders after the other. Small differences between two years are left out.
def known(year):
    found = {}
    for feature in clio:
        about = feature['properties']
        if about['Type'] == 'POLITY' and about['FromYear'] <= year <= about['ToYear']:
            name = about['Name']
            if name in ('Saadi Sultanate', 'Sharifian Empire', 'Regency of Algiers', 'Beylik of Tunis'): name = '*Barbary'
            if name in ('Kingdom of England', 'Kingdom of Great Britain'): name = '*British'
            if name in number:
                area = solid(shape(feature['geometry'])) & window
                if name == 'Kingdom of Spain' or name == 'Habsburg Monarchy':
                    low = area & box(1.5, 49.2, 6.6, 51.7)
                    n = number['*Netherlands' if name == 'Kingdom of Spain' else '*Austrian']
                    found[n] = found.get(n, shapely.Polygon()) | low
                    area -= low
                    area -= box(5.2, 46, 7.2, 48.2) # the Franche-Comté comes from the bailiwicks
                found[number[name]] = found.get(number[name], shapely.Polygon()) | area
    return found
clio = [f for f in features('cliopatria.geojson') if f['properties']['ToYear'] >= 1643 and f['properties']['FromYear'] <= 1715]
fixed = known(1665)[number['*British']]
usual = known(1700)
ground = solid(land.simplify(.03).buffer(.05, quad_segs=1)) - kingdom
def complete(found):
    """All land outside the kingdom, shared out without gaps or overlaps."""
    found[number['*British']] = fixed
    taken, wide = None, []
    for i, area in sorted(found.items(), key=lambda item: item[1].area):
        area = solid(area & ground) if taken is None else solid((area & ground) - taken)
        taken = area if taken is None else solid(taken | area)
        wide.append([i, area])
    return wide, taken
def split(area, x, y, size):
    """The area in squares of at most 0.15 degrees."""
    part = shapely.clip_by_rect(area, x, y, x + size, y + size)
    if part.is_empty: return []
    if size <= .15: return parts(part)
    return [p for dx in (0, size / 2) for dy in (0, size / 2) for p in split(part, x + dx, y + dy, size / 2)]
def grow(wide, taken):
    """Small gaps go to the nearest state."""
    wide = [item for item in wide if not item[1].is_empty]
    pieces = [p for p in split(solid(ground - taken), -11, 34, 57.6) if p.area > 1e-7]
    blocks = [(n, p) for n, (_, area) in enumerate(wide) for p in split(area, -11, 34, 57.6)]
    near = shapely.STRtree([p for _, p in blocks]).nearest(pieces)
    more = {}
    for piece, n in zip(pieces, near): more.setdefault(blocks[n][0], []).append(piece)
    return {i: solid(unary_union([area, *more.get(n, [])])) for n, (i, area) in enumerate(wide)}
def opened(area, r=.07): return solid(area.buffer(-r).buffer(r * 1.2, quad_segs=2))
sets, before = [], None
for first, sample in periods:
    found = known(sample)
    wide, taken = complete(found)
    # Land that Cliopatria counts as French or leaves empty has its owner of 1700.
    for item in wide:
        if item[0] in usual: item[1] = solid(item[1] | ((usual[item[0]] & ground) - taken))
    seen, clean = None, []
    for i, area in wide:
        area = area if seen is None else solid(area - seen)
        seen = area if seen is None else solid(seen | area)
        clean.append([i, area])
    now = grow(clean, seen)
    if before is not None:
        change = {i: opened(area - before.get(i, shapely.Polygon())) & area for i, area in now.items()}
        moved = solid(unary_union([a for a in change.values() if not a.is_empty]))
        next_ = {}
        for i in set(before) | set(now):
            area = solid((before.get(i, shapely.Polygon()) - moved) | change.get(i, shapely.Polygon()))
            if not area.is_empty: next_[i] = area
        now = grow([[i, a] for i, a in next_.items()], solid(unary_union(list(next_.values()))))
    before = now
    sets.append(now)
    print('states of', sample)

# All borders of all periods cut the map into small areas once. The states of each period are put together from
# them, so that a line that did not change is the same in every period and is stored only once.
def rounded(line):
    points = np.array(line.simplify(.06).coords)
    for _ in range(3):
        if len(points) < 3: break
        a, b = points[:-1], points[1:]
        points = np.vstack([points[:1], np.stack([a * .75 + b * .25, a * .25 + b * .75], 1).reshape(-1, 2)[1:-1], points[-1:]])
    return LineString(points)
inner = {'*core': core, '*Lorraine': lorraine, **pieces}
edges = shapely.union_all([a.boundary for a in inner.values()], grid_size=1e-5)
outer = shapely.union_all([a.boundary for areas in sets for a in areas.values()], grid_size=1e-3).difference(kingdom.buffer(2e-3))
lines = [rounded(l) for l in parts(linemerge(outer), 'LineString')]
# The ends near France reach over its border, and what lies inside is cut off.
def longer(line):
    near = kingdom.distance(shapely.points(np.array(line.coords)[[0, -1]]))
    points = list(line.coords)
    for end, step in ((0, 1), (-1, -2)):
        if near[end] < .02 and len(points) > 1:
            x, y = np.array(points[end]) * 2 - np.array(points[step])
            touch = kingdom.boundary.interpolate(kingdom.boundary.project(shapely.Point(points[end])))
            points.insert(0 if end == 0 else len(points), (touch.x, touch.y))
    return LineString(points)
cells = [c for c in polygonize(shapely.union_all([edges, *(longer(l) for l in lines)], grid_size=1e-5)) if c.area > 1e-6]
shapely.prepare(land)
cells = [solid(c if land.contains(c) else c & land) for c in cells if land.intersects(c)]
cells = [c for c in cells if not c.is_empty]
spots = [max(parts(c), key=lambda p: p.area).representative_point() for c in cells]
def owners(areas):
    """The name or number of the area below each cell, the nearest one for a cell beside all of them."""
    keys, tree = list(areas), shapely.STRtree(list(areas.values()))
    return [keys[n] for n in tree.nearest(spots)]
france = owners({**inner, '': box(-11, 34, 42, 71.4) - kingdom})
around = [owners(areas) for areas in sets]
def owner(cell, p):
    first, name = periods[p][0], france[cell]
    if not name:
        i = around[p][cell]
        if i == number[ES] and spots[cell].y > 47: return number[HRE] # crumbs of Cliopatria on the Rhine
        return number[AT] if first >= 1713 and i == number[NL] else i
    if name == '*core': return number['*France']
    if name == '*Lorraine': return number['*Lorraine']
    start, end, before = next(g[1:4] for g in gains if g[0] == name)
    if start <= first and (end is None or first < end): return number['*Gains']
    return number[AT if before == NL and first >= 1713 else before]

def arcs(shapes, unit):
    """Splits all rings where their neighbours change. A ring becomes a list of arcs, ~n for arc n backwards."""
    whole = [[[(round(x * unit), round(y * unit)) for x, y in ring] for ring in rings] for _, _, rings, *_ in shapes]
    beside = {}
    for shape_ in whole:
        for ring in shape_:
            for a, b, c in zip(ring[-2:-1] + ring[:-1], ring[:-1], ring[1:]): beside.setdefault(b, set()).update((a, c))
    known, table, result = {}, [], []
    for shape_ in whole:
        found = []
        for ring in shape_:
            ring = ring[:-1]
            node = next((i for i, point in enumerate(ring) if len(beside[point]) > 2), ring.index(min(ring)))
            ring = ring[node:] + ring[:node + 1]
            line, refs = ring[:1], []
            for point in ring[1:]:
                line.append(point)
                if len(beside[point]) > 2 or point is ring[-1]:
                    key = tuple(line)
                    if key not in known and key[::-1] in known: refs.append(~known[key[::-1]])
                    else:
                        if key not in known:
                            known[key] = len(table)
                            table.append([v for i, (x, y) in enumerate(line) for v in (x - (line[i - 1][0] if i else 0), y - (line[i - 1][1] if i else 0))])
                        refs.append(known[key])
                    line = [point]
            found.append(refs)
        result.append(found)
    return [[*s[:2], r, *s[3:]] for s, r in zip(shapes, result)], table

shapes, tables = {}, {}
for name, unit, tolerance, least in (('map', 1000, .012, 1.5e-3), ('detail', 10000, .004, 2e-4)):
    simple, rows = [solid(shapely.set_precision(c, 1 / unit)) for c in shapely.coverage_simplify(cells, tolerance)], []
    def ringed(area):
        """Rings of clean whole coordinates, without small islands."""
        area = shapely.set_precision(area, 1 / unit)
        return [list(ring.coords) for part in parts(area) if part.area >= least for ring in (part.exterior, *part.interiors) if shapely.Polygon(ring).area >= least / 4]
    for p, (first, _) in enumerate(periods):
        until = periods[p + 1][0] - 1 if p + 1 < len(periods) else last
        groups = {}
        for cell in range(len(cells)): groups.setdefault(owner(cell, p), []).append(simple[cell])
        for i, group in sorted(groups.items()):
            item = ringed(shapely.union_all(group, grid_size=1 / unit))
            if not item: continue
            same = next((s for s in rows if s[0] == i and s[2] == item and s[4] == first - 1), None)
            if same: same[4] = until
            else: rows.append([i, 0, item, first, until])
    for start, end, which in held:
        if isinstance(which, str): area = shapely.union_all([simple[n] for n in range(len(cells)) if france[n] in which.split(',')], grid_size=1 / unit)
        else: area = shapely.set_precision(solid(joined(which) & land).simplify(tolerance), 1 / unit)
        rows.append([1, 1, ringed(area), start, end])
    shapes[name], tables[name] = arcs(rows, unit)
    print(name, len(cells), 'areas,', len(rows), 'shapes,', len(tables[name]), 'lines')
for name in shapes:
    data = {'arcs': tables[name], 'shapes': shapes[name]}
    if name == 'map':
        data |= {'periods': [[int(year), en, de] for year, en, de in (row.split('|') for row in notes.split('\n'))],
                 'tints': tints, 'states': [[en, de, *at(where), int(tint)] for _, en, de, where, tint in states], 'lands': [[en, de, *at(where)] for en, de, where in lands],
                 'places': [[int(rank), float(x), float(y), en.replace('_', ' '), de.replace('_', ' '), kind] for row in towns.split('\n') for rank, items in [row.split(' ', 1)]
                            for x, y, en, de, kind in (town.split()[-5:] for town in items.split('|'))]}
    write(name, data)
