"""Build the map of the American Civil War: the states and territories of 1861 to 1865 and their towns.

Usage: python3 scripts/civilwar.py SOURCES   (needs NumPy and Shapely 2.1)

SOURCES holds ne_10m_admin_1_states_provinces.json and ne_10m_lakes.json from
https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain).

Borders are today's state lines, put together or cut to the territories of late 1864. West Virginia
was part of Virginia until June 1863. The format is that of public/revolution, see revolution.py.
"""
import json, sys
from pathlib import Path
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import unary_union

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/civilwar'
out.mkdir(exist_ok=True)

modern = {}
for feature in json.load(open(source / 'ne_10m_admin_1_states_provinces.json'))['features']:
    about = feature['properties']
    if about['adm0_a3'] == 'USA': modern[about['iso_3166_2'][3:]] = shape(feature['geometry']).buffer(0)
lakes = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(source / 'ne_10m_lakes.json'))['features'] if f['properties']['scalerank'] <= 2]) & box(-125, 24, -66, 50)
land = lambda *codes: unary_union([modern[code].buffer(1e-6) for code in codes]) - lakes
nevada = land('NV') & box(-121, 37, -115, 43)
strip = land('OK') & box(-103.1, 36.49, -100, 37.1)

# English and German name, place of the name, group, area. Groups: 0 free states of the Union,
# 1 slave states that stayed in it, 2 Confederate states, 3 territories.
states = [(en, de or en, x, y, group, area) for group, rows in enumerate((
    [('Maine', '', -69.2, 45.3, land('ME')), ('New Hampshire', '', -71.6, 43.75, land('NH')), ('Vermont', '', -72.75, 44.1, land('VT')), ('Massachusetts', '', -72.1, 42.4, land('MA')),
     ('Rhode Island', '', -71.55, 41.65, land('RI')), ('Connecticut', '', -72.7, 41.6, land('CT')), ('New York', '', -75.3, 42.85, land('NY')), ('New Jersey', '', -74.5, 40.0, land('NJ')),
     ('Pennsylvania', '', -77.6, 40.9, land('PA')), ('Ohio', '', -82.8, 40.3, land('OH')), ('Indiana', '', -86.2, 40.0, land('IN')), ('Illinois', '', -89.2, 40.1, land('IL')),
     ('Michigan', '', -84.8, 43.6, land('MI')), ('Wisconsin', '', -89.9, 44.4, land('WI')), ('Minnesota', '', -94.6, 45.9, land('MN')), ('Iowa', '', -93.4, 42.0, land('IA')),
     ('Kansas', '', -98.4, 38.45, land('KS')), ('Oregon', '', -120.5, 43.9, land('OR')), ('California', 'Kalifornien', -119.6, 36.9, land('CA')), ('Nevada', '', -117.2, 39.5, nevada)],
    [('Missouri', '', -92.5, 38.35, land('MO')), ('Kentucky', '', -85.3, 37.5, land('KY')), ('West Virginia', '', -80.7, 38.6, land('WV')), ('Maryland', '', -76.8, 39.35, land('MD', 'DC')),
     ('Delaware', '', -75.5, 38.95, land('DE'))],
    [('Virginia', '', -78.4, 37.5, land('VA')), ('North Carolina', '', -78.9, 35.5, land('NC')), ('South Carolina', '', -80.7, 33.95, land('SC')), ('Georgia', '', -83.4, 32.6, land('GA')),
     ('Florida', '', -81.8, 28.6, land('FL')), ('Alabama', '', -86.8, 32.9, land('AL')), ('Mississippi', '', -89.7, 33.0, land('MS')), ('Tennessee', '', -86.6, 35.75, land('TN')),
     ('Arkansas', '', -92.5, 34.9, land('AR')), ('Louisiana', '', -92.5, 31.0, land('LA')), ('Texas', '', -99.0, 31.4, land('TX'))],
    [('Indian Territory', 'Indianerterritorium', -96.9, 35.4, land('OK') - strip), ('Nebraska Territory', 'Nebraska-Territorium', -99.8, 41.5, land('NE')),
     ('Dakota Territory', 'Dakota-Territorium', -101.0, 45.6, land('ND', 'SD', 'WY')), ('Montana Territory', 'Montana-Territorium', -109.4, 46.9, land('MT')),
     ('Idaho Territory', 'Idaho-Territorium', -114.6, 43.8, land('ID')), ('Washington Territory', 'Washington-Territorium', -120.3, 47.4, land('WA')),
     ('Utah Territory', 'Utah-Territorium', -111.7, 39.4, land('UT') | (land('NV') & box(-115, 37, -113, 43))), ('Colorado Territory', 'Colorado-Territorium', -105.6, 39.0, land('CO')),
     ('New Mexico Territory', 'New-Mexico-Territorium', -106.1, 34.4, land('NM')), ('Arizona Territory', 'Arizona-Territorium', -111.7, 34.3, land('AZ') | (land('NV') & box(-120, 34, -113, 37))),
     ('', '', -101.5, 36.75, strip)])) for en, de, x, y, area in rows]

# Rank, position, name and kind: c town, f fort. Rank 0 also holds the two capitals.
towns = '''0 -77.0365 38.8977 Washington c|0 -77.4344 37.5341 Richmond c|0 -74.0060 40.7128 New York c|0 -90.0633 29.9584 New Orleans c|0 -87.6298 41.8781 Chicago c|0 -90.1848 38.6247 St. Louis c|0 -84.3880 33.7490 Atlanta c
1 -71.0589 42.3601 Boston c|1 -75.1452 39.9526 Philadelphia c|1 -76.6122 39.2904 Baltimore c|1 -79.9959 40.4406 Pittsburgh c|1 -84.5120 39.1031 Cincinnati c|1 -85.7585 38.2527 Louisville c|1 -86.7816 36.1627 Nashville c|1 -90.0490 35.1495 Memphis c|1 -90.8779 32.3526 Vicksburg c|1 -88.0399 30.6954 Mobile c|1 -79.9311 32.7765 Charleston c|1 -81.0912 32.0809 Savannah c|1 -77.9447 34.2257 Wilmington c|1 -86.3077 32.3777 Montgomery c|1 -94.7977 29.3013 Galveston c|1 -85.3097 35.0456 Chattanooga c|1 -76.2859 36.8468 Norfolk c|1 -92.2896 34.7465 Little Rock c|1 -97.7431 30.2672 Austin c|1 -105.9378 35.6870 Santa Fe c
2 -77.4019 37.2279 Petersburg c|2 -77.4605 38.3032 Fredericksburg c|2 -78.1633 39.1857 Winchester c|2 -79.0717 38.1496 Staunton c|2 -79.1422 37.4138 Lynchburg c|2 -78.4767 38.0293 Charlottesville c|2 -79.3950 36.5860 Danville c|2 -76.8867 40.2732 Harrisburg c|2 -77.2311 39.8309 Gettysburg c|2 -77.4105 39.4143 Frederick c|2 -83.9207 35.9606 Knoxville c|2 -86.3903 35.8456 Murfreesboro c|2 -88.5223 34.9343 Corinth c|2 -90.1848 32.2988 Jackson c|2 -91.4032 31.5604 Natchez c|2 -91.1871 30.4515 Baton Rouge c|2 -92.4451 31.3113 Alexandria c|2 -93.7502 32.5252 Shreveport c|2 -89.1762 37.0053 Cairo c|2 -88.6000 37.0834 Paducah c|2 -86.4436 36.9903 Bowling Green c|2 -84.5037 38.0406 Lexington c|2 -84.8733 38.2009 Frankfort c|2 -92.1735 38.5767 Jefferson City c|2 -93.2923 37.2090 Springfield c|2 -94.5786 39.0997 Kansas City c|2 -95.2353 38.9717 Lawrence c|2 -94.3985 35.3859 Fort Smith f|2 -83.6324 32.8407 Macon c|2 -81.9661 33.4709 Augusta c|2 -81.0348 34.0007 Columbia c|2 -80.8431 35.2271 Charlotte c|2 -78.6382 35.7796 Raleigh c|2 -79.7920 36.0726 Greensboro c|2 -78.8784 35.0527 Fayetteville c|2 -77.0441 35.1085 New Bern c|2 -87.0211 32.4074 Selma c|2 -88.7034 32.3643 Meridian c|2 -87.2169 30.4213 Pensacola c|2 -81.6557 30.3322 Jacksonville c|2 -84.2807 30.4383 Tallahassee c|2 -97.4975 25.9017 Brownsville c|2 -95.3698 29.7604 Houston c|2 -98.4936 29.4241 San Antonio c|2 -106.4850 31.7619 El Paso c|2 -106.6504 35.0844 Albuquerque c|2 -86.1581 39.7684 Indianapolis c|2 -82.9988 39.9612 Columbus c|2 -89.6501 39.7817 Springfield c|2 -76.2983 37.0036 Fort Monroe f
3 -77.7300 39.3254 Harpers Ferry c|3 -77.7200 39.6418 Hagerstown c|3 -77.6611 39.9376 Chambersburg c|3 -76.7277 39.9626 York c|3 -77.1890 40.2015 Carlisle c|3 -77.0469 38.8048 Alexandria c|3 -77.4753 38.7509 Manassas Junction c|3 -77.7953 38.7135 Warrenton c|3 -77.9964 38.4732 Culpeper c|3 -78.1109 38.2454 Orange c|3 -78.1880 38.1379 Gordonsville c|3 -78.8689 38.4496 Harrisonburg c|3 -78.4597 38.6651 Luray c|3 -77.9639 39.4562 Martinsburg c|3 -79.4428 37.7840 Lexington c|3 -80.0217 39.3409 Grafton c|3 -81.5615 39.2667 Parkersburg c|3 -78.3908 37.3021 Farmville c|3 -76.7075 37.2707 Williamsburg c|3 -76.5089 37.2388 Yorktown c|3 -83.6724 36.6048 Cumberland Gap f|3 -84.6496 37.7565 Perryville c|3 -85.4669 37.8092 Bardstown c|3 -86.2092 35.3620 Tullahoma c|3 -87.0353 35.6151 Columbia c|3 -87.0308 35.1998 Pulaski c|3 -86.5861 34.7304 Huntsville c|3 -86.9833 34.6059 Decatur c|3 -87.6773 34.7998 Florence c|3 -88.7034 34.2576 Tupelo c|3 -89.4487 34.7676 Holly Springs c|3 -89.5192 34.3665 Oxford c|3 -90.5859 34.5295 Helena c|3 -84.9702 34.7698 Dalton c|3 -85.1647 34.2570 Rome c|3 -84.5499 33.9526 Marietta c|3 -83.2321 33.0801 Milledgeville c|3 -81.9493 32.8043 Millen c|3 -84.1302 32.1946 Andersonville f|3 -78.0128 35.3849 Goldsboro c|3 -79.8834 34.6977 Cheraw c|3 -91.2762 30.6460 Port Hudson f|3 -93.0863 31.7607 Natchitoches c|3 -92.8313 33.5846 Camden c|3 -94.7040 37.8398 Fort Scott f|3 -91.7715 37.9514 Rolla c|3 -106.7970 32.2740 Mesilla c'''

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

# Simplify all states together, so that neighbours keep the same border.
parts = [unary_union([part for part in getattr(area, 'geoms', [area]) if part.geom_type == 'Polygon']) for *_, area in states]
for name, unit, tolerance, least in (('map', 1000, .012, 2e-3), ('detail', 10000, .002, 5e-5)):
    simple = shapely.coverage_simplify(shapely.set_precision(parts, 1e-5), tolerance)
    data = {'shapes': [[i, 0, rings(area, unit, least)] for i, area in enumerate(simple)]}
    if name == 'map':
        data |= {'colonies': [[en, de, x, y, group] for en, de, x, y, group, _ in states], 'peoples': [],
                 'places': [[int(rank), float(x), float(y), ' '.join(words[:-1]), words[-1]] for rank, x, y, *words in (town.split() for row in towns.split('\n') for town in row.split('|'))]}
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')
