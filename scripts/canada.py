"""Build the borders of Canada in twenty-six stages from before the colonies to Nunavut, and the towns of their map.

Usage: python3 scripts/canada.py SOURCES CELLS   (needs NumPy and Shapely 2.1, takes two minutes)

SOURCES holds ne_10m_admin_1_states_provinces.geojson, ne_10m_admin_0_countries.geojson, ne_10m_lakes.geojson and
ne_10m_rivers_lake_centerlines.geojson of https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain).

The provinces, territories and states of today are put together or cut along parallels, meridians, rivers and watersheds.
The dates and lines follow "Territorial Evolution" in The Canadian Encyclopedia. The watershed of Hudson Bay (Rupert's Land)
follows the catchments of scripts/catchments.py, which CELLS holds, to the south of 61 degrees. The settled lands of New France
and all claims are drawn by hand along these catchments and approximate. Claims are pale, and lands that no
colony held stay without colour. Writes public/canada, described in src/realmsMap.js.
"""
import json, sys
from multiprocessing import Pool
from pathlib import Path
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import polygonize, unary_union
from natural import Natural
from realms import pack
from shore import offshore

source, natural, root = Path(sys.argv[1]), Natural(sys.argv[2]), Path(__file__).resolve().parents[1]
out = root / 'public/canada'
out.mkdir(exist_ok=True)
SOUTH = 37

# 0 provinces, 1 French, 2 British colonies, 3 Hudson's Bay Company, 4 territories, 5 to 9 neighbours.
tints = ['#b8564a', '#5b78a8', '#c98a5a', '#8d9a5f', '#d6b36a', '#c9c3a4', '#a9b7a4', '#b3bcc4', '#d8c79c', '#c4b8a8']
key = [[0, 'Provinces of Canada', 'Provinzen Kanadas'], [1, 'French colonies', 'Französische Kolonien'], [2, 'British colonies', 'Britische Kolonien'], [3, 'Hudson’s Bay Company', 'Hudson’s Bay Company'], [4, 'Territories of Canada', 'Territorien Kanadas']]

# Year of the borders, first and last year of the stage and its name.
stages = [
    (1000, 1000, 1603, 'Before the colonies', 'Vor den Kolonien'),
    (1650, 1604, 1662, 'First French settlements', 'Erste französische Siedlungen'),
    (1700, 1663, 1712, 'New France', 'Neufrankreich'),
    (1740, 1713, 1762, 'After the Peace of Utrecht', 'Nach dem Frieden von Utrecht'),
    (1765, 1763, 1773, 'Province of Quebec', 'Provinz Quebec'),
    (1775, 1774, 1783, 'Quebec Act', 'Quebec Act'),
    (1785, 1784, 1790, 'Loyalist colonies', 'Kolonien der Loyalisten'),
    (1800, 1791, 1808, 'Upper and Lower Canada', 'Ober- und Niederkanada'),
    (1812, 1809, 1817, 'War of 1812', 'Krieg von 1812'),
    (1820, 1818, 1840, 'The 49th parallel', 'Der 49. Breitengrad'),
    (1843, 1841, 1845, 'Province of Canada', 'Provinz Kanada'),
    (1850, 1846, 1857, 'Border to the Pacific', 'Grenze bis zum Pazifik'),
    (1860, 1858, 1862, 'Gold on the Fraser', 'Gold am Fraser'),
    (1865, 1863, 1866, 'Before Confederation', 'Vor der Konföderation'),
    (1868, 1867, 1869, 'Confederation', 'Konföderation'),
    (1870, 1870, 1870, 'Manitoba and the North-West', 'Manitoba und der Nordwesten'),
    (1872, 1871, 1872, 'British Columbia joins', 'Beitritt von British Columbia'),
    (1878, 1873, 1881, 'Prince Edward Island and Keewatin', 'Prince Edward Island und Keewatin'),
    (1885, 1882, 1888, 'Districts of the prairies', 'Distrikte der Prärie'),
    (1892, 1889, 1897, 'Ontario grows', 'Ontario wächst'),
    (1900, 1898, 1904, 'Yukon', 'Yukon'),
    (1908, 1905, 1911, 'Alberta and Saskatchewan', 'Alberta und Saskatchewan'),
    (1920, 1912, 1926, 'Provinces reach Hudson Bay', 'Provinzen bis zur Hudson Bay'),
    (1935, 1927, 1948, 'Border of Labrador', 'Grenze Labradors'),
    (1960, 1949, 1998, 'Newfoundland joins', 'Beitritt Neufundlands'),
    (2020, 1999, 2026, 'Nunavut', 'Nunavut')]

# Regions and peoples with the first and last year in which their names are shown.
lands = [row.split('|') for row in '''1000 1762|Beothuk|Beothuk|-56.2,48.9
1000 1762|Mi’kmaq|Mi’kmaq|-63.6,45.2
1000 1762|Innu|Innu|-68.5,51.2
1000 1650|Wendat|Wendat|-79.9,44.6
1000 1762|Haudenosaunee|Haudenosaunee|-76.2,42.9
1000 1840|Anishinaabe|Anishinaabe|-85.5,48.9
1000 1869|Cree|Cree|-88.5,53.3
1000 1869|Dene|Dene|-113.5,62.6
1000 1869|Inuit|Inuit|-73.5,60
1000 1869|Inuit|Inuit|-102,68
1000 1869|Blackfoot|Blackfoot|-112.2,50.7
1000 1857|Haida|Haida|-132.2,53.3
1000 1857|Nuu-chah-nulth|Nuu-chah-nulth|-126,49.8
1000 1857|Secwépemc|Secwépemc|-120.6,51.6
1000 1869|Assiniboine|Assiniboine|-104.5,50.4
1604 1762|Acadia|Akadien|-65.4,45.9
1663 1762|Pays d’en Haut|Pays d’en Haut|-87.5,46.4
1818 1840|Red River Colony|Red-River-Kolonie|-97.2,49.6
1870 2026|Cape Breton|Cape Breton|-60.7,46.15
1870 2026|Vancouver Island|Vancouver Island|-125.4,49.6
1880 2026|Baffin Island|Baffininsel|-71,68.6
1880 2026|Ellesmere Island|Ellesmere-Insel|-78,80
1927 2026|Labrador|Labrador|-61.8,53.6'''.split('\n')]

towns = [row.split('|') for row in (root / 'data/canada-towns.txt').read_text().split('\n') if row and row[0] != '#']

def parts(area, kind='Polygon'):
    return [p for p in shapely.get_parts(shapely.get_parts(area)) if p.geom_type == kind and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def features(name): return json.load(open(source / f'{name}.geojson'))['features']
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
def join(*areas): return solid(unary_union(areas))
def rounded(*points):
    """Area inside hand drawn points, with the corners rounded."""
    ring = list(points)
    for _ in range(3):
        ring = [q for a, b in zip(ring, ring[1:] + ring[:1]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))]
    return shapely.make_valid(Polygon(ring))

lakes = unary_union([shape(f['geometry']).buffer(0).simplify(.003) for f in features('ne_10m_lakes') if f['properties']['scalerank'] <= 1])
ca, us = {}, {}
units = [f for f in features('ne_10m_admin_1_states_provinces') if f['properties']['adm0_a3'] in ('CAN', 'USA') and f['properties']['iso_3166_2'][3:] not in ('HI', 'DC')]
# Points and islets too small for the closest view would only slow down the cutting.
for f, area in zip(units, shapely.coverage_simplify([solid(shape(f['geometry'])) for f in units], .003)):
    p = f['properties']
    area = join(*[q for q in parts(area) if q.area > 1.5e-3]) - lakes
    if p['adm0_a3'] == 'USA': area = area - box(100, -90, 180, 90)
    (ca if p['adm0_a3'] == 'CAN' else us)[p['iso_3166_2'][3:]] = area if p['adm0_a3'] == 'CAN' or p['iso_3166_2'] == 'US-AK' else solid(area & box(-130, SOUTH, -60, 60))
country = {f['properties']['ADM0_A3']: solid(shape(f['geometry']).simplify(.003)) for f in features('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] in ('GRL', 'SPM')}
canada = join(*ca.values())
everything = join(canada, *us.values())
def states(names): return join(*(us[n] for n in names.split()))
def river(name):
    return unary_union([shape(f['geometry']) for f in features('ne_10m_rivers_lake_centerlines') if f['properties']['name'] == name and shape(f['geometry']).intersects(canada)])

def along(*strips):
    """The catchments beside lines or areas drawn by hand."""
    return natural(unary_union(strips))
mainland = max(parts(ca['NL']), key=lambda p: p.area)
labrador = solid(join(*[p for p in parts(ca['NL']) if p.centroid.y > 51.7 and p.centroid.x < -55.3 or p.equals(mainland)]))
island = solid(ca['NL'] - labrador)
shoreline = LineString([(-57.1, 51.4), (-55.7, 52.2), (-55.8, 53.4), (-57.6, 54.6), (-59.6, 55.3), (-61.5, 56.6), (-62, 58), (-63.6, 59.4), (-64.5, 60.4)])
coast = solid(labrador & along(shoreline.buffer(.8)))
inland = solid(labrador - coast)
breton = solid(ca['NS'] & rounded((-61.6, 47.3), (-59.4, 47.3), (-59.4, 45.3), (-61.05, 45.35), (-61.36, 45.6), (-61.5, 45.72)))
nova = solid(ca['NS'] - breton)

# Watershed of Hudson Bay: Labrador, the height of land north of the St Lawrence and the lakes, the Missouri, the Rockies,
# Churchill and Thelon rivers, and Foxe Basin.
rupert = rounded((-64.6, 61), (-64.6, 60.2), (-65.2, 58.8), (-64, 57.4), (-64.6, 56), (-66.9, 55), (-67.2, 53.7), (-68.2, 52.7), (-70.4, 52.1), (-71.6, 51.2), (-73, 50.3),
    (-74.3, 49.4), (-75.6, 48.6), (-77.4, 48.1), (-79.6, 48), (-81.4, 47.8), (-82.6, 47.7), (-83.9, 48.4), (-85.1, 49.4), (-87, 50), (-88.3, 50.8), (-90.1, 50.4), (-90.4, 49.2), (-90.6, 48.2),
    (-92, 47.6), (-94.8, 47.2), (-96, 45.7), (-97.8, 45.8), (-99.2, 47.6), (-101.4, 48), (-104, 48.9), (-107, 49.4), (-110, 49.7), (-111.8, 49.2), (-113.6, 48.9), (-114.3, 49.7), (-115.3, 50.7), (-116.6, 51.8),
    (-117.2, 52.3), (-116.3, 52.9), (-114.6, 53.8), (-112.6, 54.6), (-111.4, 55.5), (-109.7, 56.7), (-106.5, 57.4), (-103.4, 58.2), (-103, 59.6), (-104.6, 60.8), (-107.5, 61.6), (-109, 63.2), (-106.8, 64.6),
    (-102, 65.2), (-97, 66.1), (-91, 67), (-87, 67.7), (-85.5, 69.3), (-82, 70.2), (-76.5, 70), (-71, 68.8), (-68.6, 67), (-67.4, 64.8), (-66, 63), (-64.4, 62.2))
north = box(-180, 61, 0, 85)
# Some small rivers end in a hollow of the relief, so the middle of the drawn area counts as a whole.
rupert = unary_union([rupert & north, rupert.buffer(-1), natural.basin((-97, 50.9, -64.7, 72)) - north]).buffer(.25, quad_segs=2).buffer(-.25, quad_segs=2)
rupert = solid(unary_union([Polygon(p.exterior) for p in parts(rupert) if p.area > 1]) - box(-60, 0, 0, 90))
hudson = solid(canada & rupert)
border49 = box(-130, 49, -95.15, 60)

upper = solid(ca['ON'] - rupert)
lower = solid(ca['QC'] - rupert)
def above(name, west, east, *more):
    """Area north of a river between two points to its west and east."""
    points = sorted((c for l in parts(river(name), 'LineString') for c in l.simplify(.02).coords if west[0] < c[0] < east[0]))
    if not points: raise SystemExit(f'{name} is missing')
    return Polygon([(west[0], 85), west, *more, *points, east, (east[0], 85)]).buffer(0)
ontario = solid(ca['ON'] - above('Albany', (-95.3, 50.3), (-81, 52.3), (-93.9, 50.2), (-92.8, 50.4), (-91.4, 50.8)))
quebec = solid(ca['QC'] - Polygon([(-80.5, 85), (-80.5, 52.24), (-78.5, 52.24), (-77.3, 52.3), (-76, 52.2), (-74.5, 52.2), (-73, 52.3), (-71.5, 52.5), (-69.5, 52.85), (-67, 52.9), (-62, 52.9), (-62, 85)]))
old_west = solid(canada - join(ca['ON'], ca['QC'], ca['NL'], ca['NS'], ca['NB'], ca['PE'], ca['BC'], ca['YT'], ca['AB'], ca['SK'], ca['MB']))
islands = solid(join(*[p for p in parts(join(ca['NU'], ca['NT'])) if p.centroid.y > 66.5 and p.area < 200 and not p.intersects(box(-125, 60, -95, 66))], *[p for p in parts(ca['NU']) if p.intersects(box(-70, 66, -68, 68))]))
west = -101.36
manitoba70 = solid(canada & box(-99, 49, -96, 50.5))
manitoba81 = solid(canada & box(west, 48.9, -95.15, 52.83))
valley = LineString([(-74.4, 45.3), (-73.5, 45.6), (-72.6, 46.3), (-71.2, 46.8), (-70.3, 47.3)])
quebec63 = solid(join(ca['QC'], ca['ON'], us['NY'], us['VT']) & rounded((-79.9, 46.3), (-76, 47.6), (-72, 48.9), (-68, 50.6), (-64.6, 51), (-63.8, 50.2), (-64, 48.9), (-63.8, 47.8), (-66.4, 47.9), (-68, 47.9), (-69.2, 47.3), (-70.4, 45.9), (-71.4, 45), (-74.8, 45), (-76.5, 45.2)) - us['NY'] - us['VT'])
fraser = solid(ca['BC'] & Polygon([(-140, 48), (-113, 48), (-113, 53), (-120, 53.7), (-123, 56), (-125.2, 57), (-127, 56.3), (-130, 55), (-140, 54.8)]))
vancouver = solid(ca['BC'] & rounded((-129, 51.2), (-126.5, 50.95), (-125.25, 50.32), (-124.6, 49.6), (-123.4, 49), (-123.1, 48.3), (-124.5, 48), (-129, 49.6)))

# The United States and the colonies before them.
new_england = join(states('MA CT RI NH'), us['ME'] & along(box(-72, 42, -69.6, 45)), us['VT'] & along(box(-73.5, 42, -72, 43.6)))
middle = join(states('NJ DE'), us['MD'] & along(box(-77.6, 37, -74, 40)), us['VA'] & along(box(-78, 37, -74, 40)), us['PA'] & along(box(-77, 39, -74, 41.2)), us['NY'] & along(box(-74.6, 40, -71, 43.1)))
thirteen = join(new_england, middle, states('ME VT NH'), us['NY'] & along(box(-76, 40, -71, 45.1)), us['PA'] & along(box(-79, 39, -74, 42.1)), states('MD'), us['VA'] & along(box(-80.5, 36, -74, 40)))
east = join(states('ME NH VT MA CT RI NY PA NJ DE MD VA WV OH IN IL MI WI KY'), us['MN'] & rounded((-95.3, 47.3), (-94.5, 46.4), (-94.2, 45.7), (-93.1, 44.8), (-91.2, 43.4), (-89, 43.4), (-89, 49.5), (-95.2, 49.5)))
plains = solid(join(states('MN IA MO KS NE SD ND MT WY'), us['CO'] & box(-105.5, 37, -100, 42)) - east)
# West of the Continental Divide the rivers reach the Pacific.
divide = solid(natural.basin((-180, 20, -108, 60)) & box(-126, 41, -106, 50))
plains = solid(plains - divide)
oregon = solid(join(states('WA OR ID'), join(us['MT'], us['WY']) & divide) & box(-130, 42, -100, 49.1))
mexico = solid(join(states('CA NV UT CO'), us['WY'] & box(-112, 40, -108, 42)) - plains)
union = join(*(a for n, a in us.items() if n != 'AK'))
ohio = solid(join(states('OH IN IL MI WI'), us['MN'] & east, us['PA'] & box(-81, 39, -79, 42.4), us['NY'] & box(-80, 42, -76, 45)))

NF = 'Newfoundland', 'Neufundland'
def neighbours(year):
    rows = []
    if year >= 1700: rows.append(('Greenland (Denmark)', 'Grönland (Dänemark)', 7, (-42, 70), country['GRL'], 0)) if year > 1720 else None
    if year >= 1763: rows.append(('', '', 1, '', country['SPM'], 0))
    if 1604 < year < 1700: rows += [('New England', 'Neuengland', 9, (-71.8, 42.4), new_england, 0), ('', '', 9, '', middle, 0)]
    elif 1700 <= year < 1713: rows.append(('English colonies', 'Englische Kolonien', 9, (-73.6, 41.7), join(new_england, middle), 0))
    elif 1713 <= year < 1783: rows.append(('British colonies', 'Britische Kolonien', 9, (-74.6, 42), thirteen, 0))
    if 1763 <= year < 1803: rows.append(('Louisiana (Spain)', 'Louisiana (Spanien)', 8, (-98, 42.5), solid(plains - rupert), 1))
    if 1783 < year < 1803: rows.append(('United States', 'Vereinigte Staaten', 5, (-80.5, 40.4), solid(east - (rupert if year < 1818 else Polygon())), 0))
    elif 1803 <= year < 1846: rows.append(('United States', 'Vereinigte Staaten', 5, (-88, 41), solid(join(east, plains) - (rupert if year < 1818 else Polygon())), 0))
    elif 1846 <= year: rows.append(('United States', 'Vereinigte Staaten', 5, (-98, 41.5), union if year >= 1848 else solid(union - mexico), 0))
    if 1800 <= year < 1846: rows.append(('Mexico' if year >= 1820 else 'New Spain', 'Mexiko' if year >= 1820 else 'Neuspanien', 8, (-115, 39.6), mexico, 1))
    if 1800 <= year < 1867: rows.append(('Russian America', 'Russisch-Amerika', 6, (-153, 64.5), us['AK'], int(year < 1825)))
    elif year >= 1867: rows.append(('Alaska (USA)', 'Alaska (USA)', 5, (-153, 64.5), us['AK'], 0))
    return rows

def colonies(year):
    """States of a year as English and German name, tint, place of the name, area and 1 for a claim. The first of two that overlap wins."""
    newfoundland = (*NF, 2, (-56, 48.6), join(island, coast), 0)
    rows = []
    def add(*row): rows.append(row)
    if year < 1604: return rows
    if year == 1650:
        add('New France', 'Neufrankreich', 1, (-72.2, 47), solid(ca['QC'] & along(LineString([(-73.6, 45.5), (-72.6, 46.3), (-71.2, 46.8), (-69.8, 48)]).buffer(.35))), 0)
        add('Acadia', 'Akadien', 1, (-65.3, 44.5), solid(join(nova, breton, ca['NB']) & along(LineString([(-66, 44.3), (-64.3, 45.2)]).buffer(.35), LineString([(-60.9, 45.6), (-60.4, 46.2)]).buffer(.3))), 0)
        add('English shore', 'Englische Küste', 2, (-53.6, 48.1), solid(island & along(LineString([(-53, 46.8), (-52.9, 47.8), (-53.4, 48.6)]).buffer(.55))), 0)
        return rows
    if year == 1700:
        add('New France', 'Neufrankreich', 1, (-72.2, 47), solid(join(ca['QC'], ca['ON']) & along(valley.buffer(.5), LineString([(-70.3, 47.3), (-68.5, 48.4), (-64.6, 49), (-64.4, 48.4)]).buffer(.3))), 0)
        add('Acadia', 'Akadien', 1, (-64.6, 45.1), solid(join(nova, breton, ca['NB'] & along(box(-68, 44, -63, 46.9)), ca['PE'])), 0)
        add('Plaisance', 'Plaisance', 1, (-55.6, 47.6), solid(island & along(LineString([(-54, 47.2), (-55.8, 47.1), (-56.6, 47.7), (-58.5, 47.8)]).buffer(.35))), 0)
        add('English shore', 'Englische Küste', 2, (-53.6, 48.1), solid(island & along(LineString([(-53, 46.8), (-52.9, 47.8), (-53.4, 48.6), (-54, 49.4)]).buffer(.6))), 0)
        add('', '', 1, '', solid(join(lower, upper, ohio, ca['NB'], us['ME'] & along(box(-69.6, 43, -66, 48)))), 1)
        add('Rupert’s Land', 'Ruperts Land', 3, (-88, 56), hudson, 1)
        return rows
    if year == 1740:
        add('New France', 'Neufrankreich', 1, (-72.2, 47), solid(join(ca['QC'], ca['ON']) & along(valley.buffer(.7), LineString([(-70.3, 47.3), (-68.5, 48.4), (-64.6, 49), (-64.4, 48.4)]).buffer(.45))), 0)
        add('Île Royale', 'Île Royale', 1, (-60.7, 46.4), join(breton, ca['PE']), 0)
        add('Nova Scotia', 'Neuschottland', 2, (-64.4, 44.9), nova, 0)
        add(*NF, 2, (-56, 48.6), island, 0)
        add('', '', 1, '', solid(join(lower, upper, ohio, ca['NB'], plains & along(box(-97, 37, -88, 44))) - rupert), 1)
        add('Rupert’s Land', 'Ruperts Land', 3, (-88, 56), hudson, 1)
        return rows
    if year < 1784:
        if year == 1765:
            add('Province of Quebec', 'Provinz Quebec', 2, (-73.3, 46.6), quebec63, 0)
            add(*newfoundland)
            add('', '', 2, '', inland, 1)
        else:
            add('Province of Quebec', 'Provinz Quebec', 2, (-74.3, 47.2), solid(join(lower, upper, ohio, us['KY'] & Polygon()) - thirteen), 0)
            add('', '', 2, '', labrador, 1)
            add(*NF, 2, (-56, 48.6), island, 0)
        add('Nova Scotia', 'Neuschottland', 2, (-64.7, 45), join(nova, breton, ca['NB']), 0)
        add('St John’s Island', 'St. John’s Island', 2, (-63.3, 46.4), ca['PE'], 0)
        add('Rupert’s Land', 'Ruperts Land', 3, (-88, 56), solid(everything & rupert), 1)
        return rows
    if year < 1867:
        prince = ('St John’s Island', 'St. John’s Island') if year < 1799 else ('Prince Edward Island', 'Prince Edward Island')
        add('Nova Scotia', 'Neuschottland', 2, (-64.2, 44.8), nova if year < 1820 else ca['NS'], 0)
        if year < 1820: add('Cape Breton', 'Cape Breton', 2, (-60.7, 46.2), breton, 0)
        add('New Brunswick', 'New Brunswick', 2, (-66.4, 46.5), ca['NB'], 0)
        add(*prince, 2, (-63.3, 46.4), ca['PE'], 0)
        if year < 1809:
            add(*NF, 2, (-56, 48.6), island, 0)
            add('', '', 2, '', labrador, 1)
        else:
            add(*newfoundland)
            add('', '', 2, '', inland, 1)
        if year < 1791: add('Province of Quebec', 'Provinz Quebec', 2, (-74.3, 47.2), join(lower, upper), 0)
        elif year < 1841:
            add('Lower Canada', 'Niederkanada', 2, (-73.4, 47.2), lower, 0)
            add('Upper Canada', 'Oberkanada', 2, (-79.6, 44.8), upper, 0)
        else: add('Province of Canada', 'Provinz Kanada', 2, (-76.6, 46.4), join(lower, upper), 0)
        if year in (1820, 1843): add('Oregon Country (British and American)', 'Oregon (britisch und amerikanisch)', 2, (-119.6, 47.4), join(oregon, ca['BC'] & box(-140, 48, -110, 54.67)), 1)
        if year in (1850, 1860, 1865): add('Vancouver Island' if year < 1865 else 'Vancouver Island', 'Vancouver Island', 2, (-125.5, 49.7), vancouver, 0)
        if year in (1860, 1865): add('British Columbia', 'British Columbia', 2, (-122.6, 52.9), fraser if year == 1860 else ca['BC'], 0)
        add('Rupert’s Land', 'Ruperts Land', 3, (-88, 56), hudson if year >= 1818 else solid(everything & rupert), 1)
        if year >= 1820: add('North-Western Territory', 'North-Western Territory', 3, (-118, 62), solid(canada - islands), 1)
        if year >= 1850: add('British Arctic', 'Britische Arktis', 2, (-100, 73), islands, 1)
        return rows
    # The Dominion of Canada.
    P, T = 0, 4
    add('Nova Scotia', 'Neuschottland', P, (-64.2, 44.8), ca['NS'], 0)
    add('New Brunswick', 'New Brunswick', P, (-66.4, 46.5), ca['NB'], 0)
    add('Prince Edward Island', 'Prince Edward Island', P if year >= 1873 else 2, (-63.3, 46.4), ca['PE'], 0)
    if year >= 1949: add('Newfoundland and Labrador' if year > 2001 else 'Newfoundland', 'Neufundland und Labrador' if year > 2001 else 'Neufundland', P, (-56, 48.6), ca['NL'], 0)
    elif year >= 1927: add(*NF, 2, (-56, 48.6), ca['NL'], 0)
    else:
        add(*newfoundland)
        add('', '', 2, '', inland, 1)
    add('Quebec', 'Quebec', P, (-73.6, 47.4) if year < 1898 else (-73, 49.6) if year < 1912 else (-73, 52.6), lower if year < 1898 else quebec if year < 1912 else ca['QC'], 0)
    add('Ontario', 'Ontario', P, (-79.6, 44.9) if year < 1889 else (-85.5, 49.8) if year < 1912 else (-86.5, 50.8), upper if year < 1889 else ontario if year < 1912 else ca['ON'], 0)
    if year < 1870:
        add('British Columbia', 'British Columbia', 2, (-124, 54.4), ca['BC'], 0)
        add('Rupert’s Land', 'Ruperts Land', 3, (-88, 56), hudson, 1)
        add('North-Western Territory', 'North-Western Territory', 3, (-118, 62), solid(canada - islands), 1)
        add('British Arctic', 'Britische Arktis', 2, (-100, 73), islands, 1)
        return rows
    add('British Columbia', 'British Columbia', P if year >= 1871 else 2, (-124, 54.4), ca['BC'], 0)
    add('Manitoba', 'Manitoba', P, (-97.6, 49.9) if year < 1882 else (-98.7, 51) if year < 1912 else (-97.6, 54.6), manitoba70 if year < 1882 else manitoba81 if year < 1912 else ca['MB'], 0)
    if year < 1880: add('British Arctic', 'Britische Arktis', 2, (-100, 73), islands, 1)
    if 1876 <= year < 1882: add('Keewatin', 'Keewatin', T, (-94.5, 57.5), solid(canada & Polygon([(-100, 49), (-100, 69), (-88, 69), (-88, 62), (-92, 57.5), (-89.5, 56.9), (-89.1, 49)])), 0)
    if 1882 <= year < 1905:
        add('Assiniboia', 'Assiniboia', T, (-106, 50.5), solid(canada & box(-111.36, 49, west, 52)), 0)
        add('Alberta', 'Alberta', T, (-114.1, 52.6), solid(canada & box(-121, 48.9, -111.36, 54.97)), 0)
        add('Saskatchewan', 'Saskatchewan', T, (-106, 53.5), solid(canada & box(-111.36, 52, -98.2, 54.97)), 0)
        add('Athabaska', 'Athabaska', T, (-115, 57.6) if year < 1895 else (-110, 57.6), solid(canada & box(-121, 54.97, -111.36 if year < 1895 else -100, 60)), 0)
        add('Keewatin', 'Keewatin', T, (-93.5, 57.3) if year < 1898 else (-95, 60), solid((canada - islands) & box(-100, 48, -79.6, 69 if year > 1885 else 68) - ca['QC'] - box(-88, 65, -79, 70)), 0)
    if year in (1892, 1900):
        add('Yukon' if year == 1892 else 'Yukon Territory', 'Yukon' if year == 1892 else 'Yukon-Territorium', T, (-135.3, 63.4), ca['YT'], 0)
        add('Mackenzie', 'Mackenzie', T, (-117, 64.4), solid((canada - islands) & box(-137, 60, -100, 71)), 0)
        add('Ungava', 'Ungava', T, (-73.4, 57.2), ca['QC'], 0)
        add('Franklin', 'Franklin', T, (-100, 73), join(islands, canada & box(-100, 65, -61, 84)), 0)
    if year >= 1905:
        add('Alberta', 'Alberta', P, (-115, 55), ca['AB'], 0)
        add('Saskatchewan', 'Saskatchewan', P, (-106, 54.6), ca['SK'], 0)
        add('Yukon', 'Yukon', T, (-135.3, 63.4), ca['YT'], 0)
    if year >= 1999: add('Nunavut', 'Nunavut', T, (-97, 65.5), ca['NU'], 0)
    add('Northwest Territories', 'Nordwest-Territorien', T, (-112, 63.4), canada, 0)
    return rows

def arcs(shapes, unit):
    """Splits all rings where their neighbours change. A ring becomes a list of arcs, ~n for arc n backwards."""
    whole = [[[(round(x * unit), round(y * unit)) for x, y in ring] for ring in row[2]] for row in shapes]
    beside = {}
    for rows in whole:
        for ring in rows:
            for a, b, c in zip(ring[-2:-1] + ring[:-1], ring[:-1], ring[1:]): beside.setdefault(b, set()).update((a, c))
    known, table, result = {}, [], []
    for rows in whole:
        found = []
        for ring in rows:
            ring = ring[:-1]
            node = next((i for i, point in enumerate(ring) if len(beside[point]) > 2), ring.index(min(ring)))
            ring = ring[node:] + ring[:node + 1]
            line, refs = ring[:1], []
            for i, point in enumerate(ring[1:], 2):
                line.append(point)
                if len(beside[point]) > 2 or i == len(ring):
                    key = tuple(line)
                    if key not in known and key[::-1] in known: refs.append(~known[key[::-1]])
                    else:
                        if key not in known:
                            known[key] = len(table)
                            table.append(pack(line, 1))
                        refs.append(known[key])
                    line = [point]
            found.append(refs)
        result.append(found)
    return [[*row[:2], refs, *row[3:]] for row, refs in zip(shapes, result)], table

# All borders of all years cut the land into cells. Each stage joins those of one owner, so that its lines are the same in every year.
states, held, areas = [], [], []
for year, first, last, *_ in stages:
    mine = []
    for en, de, tint, at, area, pale in colonies(year) + neighbours(year):
        head = [en, de, *(at or (0, 0)), tint]
        if head not in states: states.append(head)
        number = next((n for n, a in enumerate(areas) if a.equals(area)), None)
        if number is None:
            number = len(areas)
            areas.append(area)
        mine.append((states.index(head), pale, number))
    held.append((first, last, mine))
cells = [c for c in polygonize(unary_union([a.boundary for a in areas])) if c.area > 1e-6]
tree = shapely.STRtree([c.representative_point() for c in cells])
within = [set(tree.query(a, 'contains').tolist()) for a in areas]
cells = [solid(c) for c in cells]
print(len(states), 'states,', len(areas), 'areas,', len(cells), 'cells', flush=True)
def sheet(level):
    name, unit, tolerance, least = level
    close = name == 'detail'
    simple, rows = [solid(shapely.set_precision(c, 1 / unit)) for c in shapely.coverage_simplify(offshore(cells) if close else cells, tolerance)], []
    joined = {}
    def ringed(group, small):
        if (group, small) not in joined:
            area = shapely.set_precision(shapely.union_all([simple[c] for c in group], grid_size=1 / unit), 1 / unit)
            joined[group, small] = [list(r.coords) for p in parts(area) if p.area >= small for r in (p.exterior, *p.interiors) if Polygon(r).area >= small / 4]
        return joined[group, small]
    for first, last, mine in held:
        taken = set()
        for state, pale, number in mine:
            group = frozenset(within[number] - taken)
            taken |= group
            item = ringed(group, least if areas[number] is not country['SPM'] else 1e-4)
            if not item: continue
            same = next((r for r in rows if r[0] == state and r[1] == pale and r[2] is item and r[4] == first - 1), None)
            if same: same[4] = last
            else: rows.append([state, pale, item, first, last])
    shapes, table = arcs(rows, unit)
    data = dict(shore=1, arcs=table, shapes=shapes)
    if name == 'map':
        data |= dict(tints=tints, key=key, own=5, states=states, periods=[[first, en, de] for _, first, _, en, de in stages],
            lands=[[en, de, *map(float, at.split(',')), *map(int, span.split())] for span, en, de, at in lands],
            places=[[int(rank), *map(float, at.split(',')), en, de, kind, int(since or -5000), *([int(until)] if until else [])] for rank, at, en, de, kind, since, until in towns])
    write(name, data)
    return f'{name}: {len(rows)} shapes, {len(table)} lines, {(out / f"{name}.json").stat().st_size // 1024} KB'
with Pool(2) as pool: print(*pool.map(sheet, [('map', 1000, .035, 1.2e-2), ('detail', 10000, .0015, 1e-4)], 1), sep='\n')
