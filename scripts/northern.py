"""Build the map of the states around 1700 for the Great Northern War, and the towns and forts of the war.

Usage: python3 scripts/northern.py SOURCES   (needs NumPy and Shapely 2.1)

SOURCES holds
  cliopatria.geojson        https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0)
  ne_10m_land.geojson, ne_10m_lakes.geojson
                            https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)

Borders of the source follow a coarse grid. They are rounded here, and coasts come from Natural Earth.
The lands that Sweden gave up in 1719 to 1721 are its area of 1700 without that of 1721.
Points count from the one before, in 1/1000 of a degree (detail: 1/10000), as in rome.py.
"""
import json, sys
from pathlib import Path
import numpy as np
import shapely
from realms import ZONE
from shapely.geometry import LineString, Point, box, shape
from shapely.ops import linemerge, polygonize, unary_union

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/northern'
out.mkdir(exist_ok=True)
window = box(-11, 34, 60, 71.4)
# Beyond this box the armies did not march, so the detailed file leaves it out.
region = box(2, 43, 48, 70.5)

# 0 Sweden, 1 Denmark-Norway, 2 Russia, 3 Poland and Saxony, 4 Prussia, 5 Ottoman Empire and its vassals,
# 6 Cossacks, 7 not at war here.
tints = ['#5f86bd', '#c0604e', '#8fae6a', '#d6b85f', '#9a86ad', '#6fa39a', '#c78fb0', '#cdbf9f']
# Name in Cliopatria, English and German label, place of the label, tint.
states = [row.split('|') for row in '''Swedish Empire|Sweden|Schweden|15.2,60.6|0
Denmark-Norway|Denmark–Norway|Dänemark-Norwegen|9.3,61.3|1
Tsardom of Russia|Russia|Russland|38.5,57.6|2
Polish-Lithuanian Commonwealth|Poland–Lithuania|Polen-Litauen|22.6,51.6|3
Brandenburg-Prussia|Brandenburg-Prussia|Brandenburg-Preußen|14.6,52.75|4
Ottoman Empire|Ottoman Empire|Osmanisches Reich|26.5,42.3|5
Principality of Moldavia|Moldavia|Moldau|27.2,47.3|5
Principality of Wallachia|Wallachia|Walachei|25.2,44.5|5
Crimean Khanate|Crimean Khanate|Krimkhanat|34.3,45.8|5
Nogai Horde|Nogai|Nogaier|40.5,46.9|5
Zaporozhian Cossacks|Zaporozhian Cossacks|Saporoger Kosaken|35,48.4|6
Sloboda Ukraine|Sloboda Ukraine|Sloboda-Ukraine|37.6,50|6
Holy Roman Empire Minor States|Holy Roman Empire|Heiliges Römisches Reich|9,50.6|7
Habsburg Monarchy|Habsburg Monarchy|Habsburgermonarchie|18.2,47.6|7
Duchy of Bavaria|Bavaria|Bayern|11.9,48.7|7
Dutch Republic|Dutch Republic|Niederlande|5.7,52.3|7
Kingdom of France|France|Frankreich|2.6,47|7
Kingdom of Spain|Spain|Spanien|-3.8,40|7
Kingdom of England|England|England|-1.4,52.6|7
Kingdom of Portugal|Portugal|Portugal|-8,39.6|7
Swiss Confederation|Switzerland|Schweiz|8.2,46.8|7
House of Savoy|Savoy|Savoyen|7.5,44.9|7
Papal States|Papal States|Kirchenstaat|12.6,42.8|7
Republic of Venice|Venice|Venedig|12,45.6|7
Grand Duchy of Tuscany|Tuscany|Toskana|11.2,43.4|7
Republic of Genoa|||0,0|7
Duchy of Lorraine|||0,0|7
Comtat Venaissin|||0,0|7
Republic of Ragusa|||0,0|7
Kalmyk Khanate|Kalmyks|Kalmücken|45.8,46.8|7
Kingdom of Kartli|||0,0|7
Kingdom of Imereti|||0,0|7
Principality of Guria|||0,0|7
Principality of Mingrelia|||0,0|7
Principality of Abkhazia|||0,0|7'''.split('\n')]
# Lands inside or beside these states, with the change of 1719 to 1721 where there was one.
lands = [row.split('|') for row in '''Livonia · to Russia 1721|Livland · 1721 an Russland|25.6,57.35
Estonia · to Russia 1721|Estland · 1721 an Russland|25.6,59.02
Ingria · to Russia 1721|Ingermanland · 1721 an Russland|29.4,59.35
Karelia · to Russia 1721|Karelien · 1721 an Russland|30,61.1
Finland|Finnland|25.6,62.6
Scania|Schonen|13.6,55.85
Bohuslän|Bohuslän|11.75,58.45
Swedish Pomerania|Schwedisch-Pommern|13.2,54.02
Bremen-Verden · to Hanover 1719|Bremen-Verden · 1719 an Hannover|9.1,53.35
Hanover|Hannover|9.7,52.5
Holstein-Gottorp|Holstein-Gottorf|9.6,54.25
Mecklenburg|Mecklenburg|12.2,53.7
Saxony|Sachsen|13.3,51.05
Courland|Kurland|22.6,56.85
Lithuania|Litauen|24.6,55.2
Prussia|Preußen|21.4,54.35
Hetmanate|Hetmanat|32.6,50.6
Volhynia|Wolhynien|25.6,50.8
Silesia|Schlesien|17,50.85'''.split('\n')]
# Rank, position, name and German name, kind: c town, f fort.
towns = '''0 18.0706 59.3252 Stockholm Stockholm c|0 12.5765 55.679 Copenhagen Kopenhagen c|0 37.6175 55.752 Moscow Moskau c|0 30.3167 59.9501 St_Petersburg Sankt_Petersburg f|0 21.0122 52.2497 Warsaw Warschau c|0 13.7383 51.0533 Dresden Dresden c
1 28.2012 59.3753 Narva Narwa f|1 24.1052 56.9496 Riga Riga f|1 24.7453 59.437 Reval Reval f|1 28.7291 60.7156 Viborg Wiborg f|1 22.2787 60.4518 Åbo Åbo c|1 24.9525 60.1699 Helsingfors Helsingfors c|1 13.0878 54.3153 Stralsund Stralsund f|1 11.4653 53.8925 Wismar Wismar f|1 14.5601 53.4247 Stettin Stettin f|1 15.5866 56.1608 Karlskrona Karlskrona f|1 11.9668 57.7072 Gothenburg Göteborg f|1 10.7361 59.9076 Christiania Christiania f|1 10.3951 63.4305 Trondheim Drontheim f|1 13.0002 55.6055 Malmö Malmö f|1 34.5514 49.5883 Poltava Poltawa f|1 30.5234 50.4501 Kyiv Kiew c|1 23.8258 53.6778 Grodno Grodno f|1 19.9383 50.0614 Kraków Krakau c|1 18.6536 54.3485 Danzig Danzig c|1 18.6035 53.0104 Thorn Thorn f|1 20.5106 54.7104 Königsberg Königsberg c|1 25.2797 54.6872 Vilna Wilna c|1 32.0453 54.7826 Smolensk Smolensk f|1 31.2755 58.5211 Novgorod Nowgorod c|1 28.3319 57.822 Pskov Pskow f|1 29.4806 46.8186 Bender Bender f|1 9.9937 53.5511 Hamburg Hamburg c|1 13.4050 52.5200 Berlin Berlin c|1 24.0316 49.8419 Lemberg Lemberg c
2 26.7208 58.3806 Dorpat Dorpat f|2 24.4971 58.3859 Pernau Pernau f|2 31.0381 59.9538 Nöteborg Nöteborg f|2 30.1286 61.0292 Kexholm Kexholm f|2 28.8878 61.8640 Nyslott Nyslott f|2 27.7286 64.2272 Kajaneborg Kajaneborg f|2 24.4608 60.9969 Tavastehus Tavastehus f|2 21.6146 63.0951 Vasa Wasa c|2 25.4682 65.0121 Uleåborg Uleåborg c|2 20.2630 63.8258 Umeå Umeå c|2 17.1413 60.6749 Gävle Gävle c|2 16.1924 58.5877 Norrköping Norrköping c|2 17.0086 58.7530 Nyköping Nyköping c|2 18.2948 57.6348 Visby Visby f|2 12.6945 56.0465 Helsingborg Helsingborg f|2 12.8302 55.8708 Landskrona Landskrona f|2 13.1932 55.7047 Lund Lund c|2 11.5770 57.8864 Marstrand Marstrand f|2 11.1712 58.9395 Strömstad Strömstad c|2 11.3989 59.1199 Fredriksten Fredriksten f|2 10.9345 59.2050 Fredrikstad Fredrikstad f|2 5.3242 60.3971 Bergen Bergen c|2 8.9430 54.3170 Tönning Tönning f|2 9.4761 53.5996 Stade Stade f|2 9.9355 53.5497 Altona Altona c|2 9.5536 54.5160 Schleswig Schleswig c|2 12.3731 51.3397 Leipzig Leipzig c|2 16.9336 52.4082 Posen Posen c|2 18.0918 51.7611 Kalisch Kalisch c|2 19.4045 54.1522 Elbing Elbing f|2 21.0963 52.7029 Pultusk Pultusk c|2 23.7212 56.6511 Mitau Mitau f|2 27.5618 53.9023 Minsk Minsk c|2 30.3449 53.8945 Mogilev Mogiljow c|2 32.8773 51.3439 Baturyn Baturyn f|2 32.8071 52.5854 Starodub Starodub f|2 33.9900 50.3710 Hadiach Hadjatsch c|2 33.9156 51.6765 Hlukhiv Hluchiw c|2 27.5870 47.1585 Iași Jassy c|2 27.9614 45.2692 Brăila Brăila f|2 39.4167 47.1121 Azov Asow f|2 40.5158 64.5393 Archangel Archangelsk c|2 26.0930 52.1115 Pinsk Pinsk c|2 21.1443 55.7033 Memel Memel f
3 28.2230 59.3730 Ivangorod Iwangorod f|3 26.3558 59.3464 Wesenberg Wesenberg f|3 21.9683 56.9677 Goldingen Goldingen c|3 21.4097 60.8003 Nystad Nystad c|3 24.7561 56.1933 Birsen Birsen f|3 13.0733 54.0960 Greifswald Greifswald c|3 10.6865 53.8655 Lübeck Lübeck c|3 8.6821 53.0793 Bremen Bremen c|3 26.6800 53.2230 Nesvizh Neswisch f|3 29.2214 53.1384 Bobruisk Bobruisk c|3 31.7217 54.0185 Mstislavl Mstislawl c|3 33.4879 50.7511 Romny Romny c|3 34.3668 50.2080 Zinkiv Sinkiw c|3 34.6130 49.9630 Opishnia Opischnja c|3 34.1170 48.8170 Perevolochna Perewolotschna f'''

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

def at(text): return [float(v) for v in text.split(',')]

old, new = {}, {}
for feature in json.load(open(source / 'cliopatria.geojson'))['features']:
    about = feature['properties']
    if about['Type'] != 'POLITY': continue
    for year, store in ((1700, old), (1721, new)):
        if about['FromYear'] <= year <= about['ToYear']:
            store[about['Name']] = shapely.make_valid(shape(feature['geometry'])).buffer(0) & window
kept = new['Kingdom of Sweden'].buffer(.12)
pieces = []
for i, (name, *_) in enumerate(states):
    if name == 'Swedish Empire': pieces += [(i, 0, old[name] & kept), (i, 1, old[name] - kept)]
    else: pieces.append((i, 0, old[name]))

natural = lambda name: json.load(open(source / f'{name}.geojson'))['features']
lakes = unary_union([shape(f['geometry']).buffer(0) for f in natural('ne_10m_lakes') if f['properties']['scalerank'] <= 2]) & window
land = unary_union([shape(f['geometry']).buffer(0) & window for f in natural('ne_10m_land')])
land = unary_union([p for p in parts(land) if p.area > 4e-4]) - lakes

# Round the border lines between two states. Each line is shared, so neighbours keep the same border.
def rounded(line):
    if line.length < .05 * len(line.coords) or ZONE.contains(line): return line  # already fine, see borders.py
    points = np.array(line.simplify(.09).coords)
    for _ in range(3):
        if len(points) < 3: break
        a, b = points[:-1], points[1:]
        points = np.vstack([points[:1], np.stack([a * .75 + b * .25, a * .25 + b * .75], 1).reshape(-1, 2)[1:-1], points[-1:]])
    return LineString(points)
# First carry every state a little over the coast, so that the finer coast can cut it.
taken, wide = None, []
for i, lost, area in sorted(pieces, key=lambda p: p[2].area):
    area = area - taken if taken else area
    taken = area if taken is None else taken | area
    wide.append((i, lost, unary_union(parts(area))))
free = land.buffer(.05) - taken
grown = []
for reach in (.12, .3, .6):
    for n, (i, lost, area) in enumerate(wide):
        gap = area.buffer(reach, quad_segs=2) & free
        free = free - gap
        wide[n] = (i, lost, unary_union(parts(area | gap)))
net = unary_union([area.boundary for *_, area in wide])
lines = [rounded(l) for l in parts(linemerge(net), 'LineString')] if net.geom_type != 'LineString' else [rounded(net)]
owners = [area for *_, area in wide]
shapely.prepare(owners)
cells = [[] for _ in wide]
for cell in polygonize(unary_union(lines)):
    if cell.area < .004: continue
    inside = cell.representative_point()
    owner = next((n for n, area in enumerate(owners) if area.contains(inside)), None)
    if owner is not None: cells[owner].append(cell)
areas = [(i, lost, shapely.set_precision(unary_union(c), 1e-5)) for (i, lost, _), c in zip(wide, cells) if c]
# Rounding leaves small pieces of coast and islands without a state. They go to the nearest one.
tree, extra = shapely.STRtree([a for *_, a in areas]), [[] for _ in areas]
for piece in parts(land - unary_union([a for *_, a in areas])):
    n = tree.nearest(piece)
    if piece.area < .5 and areas[n][2].distance(piece) < .6: extra[n].append(piece.buffer(1e-4))
areas = [(i, lost, unary_union([area, *more])) for (i, lost, area), more in zip(areas, extra)]
print(len(areas), 'areas, land without a state', round((land - unary_union([a for *_, a in areas])).area, 1))

for name, unit, tolerance, least in (('map', 1000, .012, 3e-3), ('detail', 10000, .002, 2e-4)):
    ground = land if name == 'map' else land & region
    cut = [unary_union(parts(shapely.set_precision(area & ground, 1e-5))) for *_, area in areas]
    index = [n for n, area in enumerate(cut) if not area.is_empty]
    simple = shapely.coverage_simplify([cut[n] for n in index], tolerance)
    data = {'shapes': [[areas[n][0], areas[n][1], rings(area, unit, least)] for n, area in zip(index, simple)]}
    if name == 'map':
        data |= {'tints': tints, 'states': [[en, de, *at(where), int(tint)] for _, en, de, where, tint in states], 'lands': [[en, de, *at(where)] for en, de, where in lands],
                 'places': [[int(rank), float(x), float(y), en.replace('_', ' '), de.replace('_', ' '), kind] for row in towns.split('\n') for rank, items in [row.split(' ', 1)]
                            for x, y, en, de, kind in (town.split()[-5:] for town in items.split('|'))]}
    write(name, data)
