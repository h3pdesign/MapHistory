"""Build the map of the American War of Independence: the colonies around 1775 and their towns.

Usage: python3 scripts/revolution.py SOURCES   (needs NumPy and Shapely 2.1)

SOURCES holds ne_10m_admin_1_states_provinces.json and ne_10m_lakes.json from
https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain).

Borders are put together from modern state lines, which mostly follow the colonial ones. The
Proclamation Line of 1763 and the edges of the Floridas were set by hand. Points count from the
one before, in 1/1000 of a degree (detail: 1/10000), as in rome.py.
"""
import json, sys
from pathlib import Path
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import unary_union

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/revolution'
out.mkdir(exist_ok=True)

# The watershed of the Appalachians from the St. Marys River to Quebec.
line = [(-82.05, 30.36), (-82.25, 30.75), (-82.9, 31.6), (-83.5, 32.2), (-83.9, 33.2), (-84.25, 33.8), (-83.75, 34.45), (-83.35, 34.95), (-82.95, 35.15), (-82.4, 35.3),
        (-82.27, 35.6), (-82.1, 35.85), (-81.68, 36.13), (-81.3, 36.4), (-80.75, 36.65), (-80.3, 37.0), (-80.4, 37.3), (-80.3, 37.6), (-79.9, 38.15), (-79.6, 38.6),
        (-79.45, 39.1), (-79.3, 39.35), (-78.9, 39.85), (-78.7, 40.2), (-78.55, 40.5), (-78.75, 40.85), (-78.5, 41.4), (-78.0, 41.85), (-77.7, 42.15), (-77.0, 42.45), (-76.3, 42.6),
        (-75.6, 42.85), (-75.4, 43.2), (-75.2, 43.5), (-74.9, 43.8), (-74.35, 44.2), (-74.1, 44.6), (-74.1, 45.0)]
east = Polygon([(-82.05, 25), *line, (-74.1, 60), (-50, 60), (-50, 25)])

modern = {}
for feature in json.load(open(source / 'ne_10m_admin_1_states_provinces.json'))['features']:
    about = feature['properties']
    if about['adm0_a3'] in ('USA', 'CAN'): modern[about['iso_3166_2'][3:]] = shape(feature['geometry']).buffer(0)
lakes = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(source / 'ne_10m_lakes.json'))['features'] if f['properties']['scalerank'] <= 2]) & box(-93, 40, -72, 50)
land = lambda *codes: unary_union([modern[code].buffer(1e-6) for code in codes]) - lakes
gulf = land('MS', 'AL', 'LA', 'FL')
# East of the Mississippi and the lakes, up to the line of 1764, and to the Apalachicola in the east.
west_florida = gulf & Polygon([(-91.6, 31), (-91.55, 31.25), (-91.0, 32.47), (-85.05, 32.47), (-85.0, 31), (-84.86, 30.7), (-85.0, 29.5), (-89.3, 30), (-89.5, 30.2), (-90.5, 30.3), (-91.0, 30.3), (-91.25, 30.5)])

# English and German name, place of the name, tint, modern states. Tints 0 to 4 rebelled, 5 stayed British.
colonies = [
    ('New Hampshire', 'New Hampshire', -71.6, 43.75, 1, land('NH')),
    ('Massachusetts', 'Massachusetts', -72.1, 42.4, 0, land('MA')),
    ('Maine · Massachusetts', 'Maine · Massachusetts', -69.3, 45.1, 0, land('ME')),
    ('Rhode Island', 'Rhode Island', -71.55, 41.65, 3, land('RI')),
    ('Connecticut', 'Connecticut', -72.7, 41.6, 2, land('CT')),
    ('New York', 'New York', -74.6, 42.55, 4, land('NY')),
    ('New Hampshire Grants', 'New Hampshire Grants', -72.75, 44.1, 2, land('VT')),
    ('New Jersey', 'New Jersey', -74.5, 40.0, 1, land('NJ')),
    ('Pennsylvania', 'Pennsylvania', -77.0, 40.85, 0, land('PA')),
    ('Delaware', 'Delaware', -75.5, 38.95, 4, land('DE')),
    ('Maryland', 'Maryland', -76.85, 39.35, 3, land('MD', 'DC')),
    ('Virginia', 'Virginia', -78.2, 37.6, 2, land('VA', 'WV', 'KY')),
    ('North Carolina', 'North Carolina', -78.9, 35.5, 1, land('NC', 'TN')),
    ('South Carolina', 'South Carolina', -80.7, 33.85, 0, land('SC')),
    ('Georgia', 'Georgia', -82.5, 32.5, 4, land('GA')),
    ('Nova Scotia', 'Nova Scotia', -65.0, 45.2, 5, land('NS', 'NB')),
    ('St. John’s Island', 'Insel St. John', -63.2, 46.35, 5, land('PE')),
    ('Quebec', 'Québec', -73.5, 47.4, 5, land('QC', 'ON', 'OH', 'IN', 'IL', 'MI', 'WI') & box(-93, 36, -57, 50)),
    ('East Florida', 'Ostflorida', -81.7, 28.8, 5, land('FL') - box(-90, 29, -85, 32) - west_florida),
    ('West Florida', 'Westflorida', -88.0, 31.55, 5, west_florida),
]
peoples = [('Haudenosaunee', 'Haudenosaunee', -76.9, 43.0), ('Lenape', 'Lenape', -81.6, 40.4), ('Shawnee', 'Shawnee', -83.3, 39.4), ('Cherokee', 'Cherokee', -84.3, 35.5), ('Muscogee (Creek)', 'Muskogee (Creek)', -85.6, 32.95),
           ('Chickasaw', 'Chickasaw', -89.0, 34.4), ('Choctaw', 'Choctaw', -89.2, 32.75), ('Miami', 'Miami', -85.6, 40.9), ('Wyandot', 'Wyandot', -83.2, 41.2), ('Abenaki', 'Abenaki', -71.0, 45.9), ('Mi’kmaq', 'Mi’kmaq', -64.6, 46.9), ('Catawba', 'Catawba', -81.0, 34.85),
           ('Line of 1763', 'Linie von 1763', -80.9, 37.75), ('Spanish Louisiana', 'Spanisch-Louisiana', -92.6, 31.6)]
# Rank, position, name and kind: c town, f fort.
towns = '''0 -71.0565 42.3588 Boston c|0 -74.0135 40.7033 New York c|0 -75.1452 39.9526 Philadelphia c|0 -79.9325 32.7761 Charleston c|0 -71.2085 46.8125 Quebec c
1 -71.3128 41.4901 Newport c|1 -73.7562 42.6526 Albany c|1 -76.6122 39.2904 Baltimore c|1 -76.7075 37.2707 Williamsburg c|1 -81.0912 32.0809 Savannah c|1 -73.5538 45.508 Montreal c|1 -63.5752 44.6488 Halifax c|1 -76.2859 36.8468 Norfolk c|1 -81.3124 29.8947 St. Augustine c|1 -90.0633 29.9584 New Orleans c|1 -87.2169 30.4213 Pensacola c|1 -83.0458 42.3314 Detroit f
2 -71.4128 41.824 Providence c|2 -72.6734 41.7658 Hartford c|2 -72.9282 41.3083 New Haven c|2 -70.7626 43.0718 Portsmouth c|2 -70.8787 42.8126 Newburyport c|2 -71.8023 42.2626 Worcester c|2 -72.5898 42.1015 Springfield c|2 -73.9235 41.2901 Peekskill c|2 -74.1724 40.7357 Newark c|2 -74.4518 40.4862 New Brunswick c|2 -74.7647 40.2203 Trenton c|2 -75.5466 39.7447 Wilmington c|2 -76.4922 38.9784 Annapolis c|2 -76.3055 40.0379 Lancaster c|2 -76.7277 39.9626 York c|2 -77.4344 37.5341 Richmond c|2 -77.4019 37.2279 Petersburg c|2 -78.4767 38.0293 Charlottesville c|2 -77.0469 38.8048 Alexandria c|2 -77.4605 38.3032 Fredericksburg c|2 -77.0441 35.1085 New Bern c|2 -77.9486 34.2352 Wilmington c|2 -78.8784 35.0527 Cross Creek c|2 -79.0997 36.0754 Hillsborough c|2 -80.8431 35.2271 Charlotte c|2 -80.4742 35.6710 Salisbury c|2 -79.2795 33.3768 Georgetown c|2 -80.6072 34.2465 Camden c|2 -81.9661 33.4709 Augusta c|2 -80.0123 40.4417 Fort Pitt f|2 -88.0415 30.6861 Mobile c|2 -87.5356 38.6792 Vincennes f|2 -89.9164 37.9214 Kaskaskia c|2 -90.1848 38.6247 St. Louis c|2 -85.7585 38.2527 Louisville c|2 -73.3875 43.8417 Ticonderoga f|2 -75.4553 43.2106 Fort Stanwix f|2 -76.5067 43.4547 Oswego f|2 -79.0636 43.2617 Fort Niagara f|2 -73.2517 45.2989 St. Johns f
3 -73.4369 44.0288 Crown Point f|3 -73.5847 43.2683 Fort Edward f|3 -73.9554 41.3915 West Point f|3 -73.9897 41.3228 Fort Montgomery f|3 -73.9973 41.932 Kingston c|3 -74.0104 41.4965 Newburgh c|3 -74.481 40.7968 Morristown c|3 -74.6672 40.3487 Princeton c|3 -75.2099 40.6884 Easton c|3 -75.8813 41.2459 Wyoming c|3 -76.7927 40.8629 Fort Augusta f|3 -76.8283 39.4 Reisterstown c|3 -75.8333 39.6068 Head of Elk c|3 -76.5089 37.2388 Yorktown c|3 -76.2983 36.8354 Portsmouth c|3 -77.5889 36.3282 Halifax c|3 -80.2453 36.0877 Salem c|3 -82.0217 34.1469 Ninety Six f|3 -81.0867 34.3807 Winnsboro c|3 -79.8834 34.6977 Cheraw c|3 -81.2806 31.7681 Sunbury c|3 -91.1876 30.4507 Baton Rouge f|3 -91.4032 31.5604 Natchez f|3 -90.1728 38.5619 Cahokia c|3 -84.2807 37.918 Boonesborough f|3 -69.7655 44.3165 Fort Western f|3 -70.2553 43.6591 Falmouth c|3 -68.8 44.3878 Castine f|3 -69.63 44.5397 Fort Halifax f|3 -72.5477 46.3432 Trois-Rivières c|3 -73.7114 43.4203 Fort George f|3 -71.4489 42.2793 Framingham c|3 -72.0995 41.3557 New London c|3 -73.4082 41.1177 Norwalk c|3 -82.2558 36.3425 Sycamore Shoals f'''

def rings(area, unit, least):
    found = []
    for part in getattr(area, 'geoms', [area]):
        if part.geom_type != 'Polygon' or part.area < least: continue
        for ring in (part.exterior, *part.interiors):
            if Polygon(ring).area < least: continue
            flat, x, y = [], 0, 0
            for a, b in ring.coords:
                p, q = round(a * unit), round(b * unit)
                if flat and p == x and q == y: continue
                flat += [p - x, q - y]
                x, y = p, q
            found.append(flat)
    return found

def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')

# Simplify all parts together, so that neighbours keep the same border. Lighter parts lie west of the line.
parts, index = [], []
for i, (*_, tint, area) in enumerate(colonies):
    for west, piece in ((0, area & east), (1, area - east)) if tint < 5 else ((0, area),):
        if piece.area > 1e-3:
            parts.append(unary_union([part for part in getattr(piece, 'geoms', [piece]) if part.geom_type == 'Polygon']))
            index.append((i, west))
for name, unit, tolerance, least in (('map', 1000, .012, 2e-3), ('detail', 10000, .0015, 5e-5)):
    simple = shapely.coverage_simplify(shapely.set_precision(parts, 1e-5), tolerance)
    shapes = [[i, west, rings(area, unit, least)] for (i, west), area in zip(index, simple)]
    data = {'shapes': shapes}
    if name == 'map':
        flat, x, y = [], 0, 0
        for a, b in line:
            p, q = round(a * unit), round(b * unit)
            flat += [p - x, q - y]
            x, y = p, q
        data |= {'colonies': [[en, de, x, y, tint] for en, de, x, y, tint, _ in colonies], 'line': flat, 'peoples': peoples,
                 'places': [[int(rank), float(x), float(y), ' '.join(words[:-1]), words[-1]] for rank, x, y, *words in (town.split() for row in towns.split('\n') for town in row.split('|'))]}
    write(name, data)
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')
