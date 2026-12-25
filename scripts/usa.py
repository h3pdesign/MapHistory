"""Build the map of the history of the United States: python3 scripts/usa.py FOLDER CELLS

FOLDER holds these files, all free to use:
  ne_10m_admin_1_states_provinces.json, ne_10m_admin_0_countries.json, ne_10m_lakes.json,
  ne_10m_rivers_lake_centerlines.json   from https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)
  landmarks.json   optional, without it monuments.json stays as it is. National Historic Landmarks from Wikidata (CC0): i, at, en and t for each, see KINDS
CELLS holds the catchments of scripts/catchments.py, along which lines drawn by hand run. Needs shapely 2.1.

The colonies, territories and states are put together from the state lines of today. Lines that no longer
exist are cut by hand along rivers, the Continental Divide and parallels, as the treaties and acts of
Congress name them. AREAS says what belonged to whom at the end of which years. Before 1783 most of it
shows claims of European powers on land where Native nations lived and ruled.
Writes map.json, detail.json and monuments.json to public/usa, which src/kingdomMap.js draws.
"""
import gzip
import json
import re
import sys
from collections import defaultdict
from heapq import heappop, heappush
from math import dist
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
from natural import Natural
from realms import pack, parts
from shore import offshore

source, natural = Path(sys.argv[1]), Natural(sys.argv[2])
out = root / 'public/usa'
out.mkdir(exist_ok=True)

def features(name): return json.load(open(source / f'{name}.json'))['features']
def solid(g): return unary_union(parts(g, 'Polygon') + parts(g, 'MultiPolygon'))
water = unary_union([shape(f['geometry']).buffer(0) for f in features('ne_10m_lakes') if f['properties']['scalerank'] <= 2]) & box(-125, 24, -66, 50)
modern = {}
for f in features('ne_10m_admin_1_states_provinces'):
    p = f['properties']
    if p['adm0_a3'] == 'USA': modern[p['iso_3166_2'][3:]] = solid(shape(f['geometry']).buffer(0) - water)
overseas = {f['properties']['ADM0_A3']: solid(shape(f['geometry']).buffer(0)) for f in features('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] in ('PRI', 'PHL', 'GUM', 'ASM', 'VIR', 'MNP', 'PAN')}
def of(names): return unary_union([modern[n] for n in names.split()])

# Rivers as lines between two places.
streams = defaultdict(list)
for f in features('ne_10m_rivers_lake_centerlines'):
    if f['geometry'] and f['properties'].get('name'): streams[f['properties']['name']] += parts(shape(f['geometry']), 'LineString')
def river(name, a, b):
    """The course from a to b, also where lakes or mouths of other rivers divide the line."""
    links, ends = defaultdict(list), []
    for line in streams[name]:
        c = [(round(x, 5), round(y, 5)) for x, y in line.coords]
        ends += [c[0], c[-1]]
        for p, q in zip(c, c[1:]):
            links[p].append((q, dist(p, q))); links[q].append((p, dist(p, q)))
    for p in ends:
        links[p] += [(q, 3 * dist(p, q)) for q in ends if p != q and dist(p, q) < .8]
    start, goal = (min(links, key=lambda p: dist(p, at)) for at in (a, b))
    assert dist(start, a) < .6 and dist(goal, b) < .6, (name, start, goal)
    best, came, queue = {start: 0}, {}, [(0, start)]
    while queue:
        length, p = heappop(queue)
        if p == goal: break
        for q, step in links[p]:
            if length + step < best.get(q, 1e9):
                best[q], came[q] = length + step, p
                heappush(queue, (length + step, q))
    course = [goal]
    while course[-1] != start: course.append(came[course[-1]])
    return course[::-1]

# Areas on one side of a line. The first two run from south to north, the last two from west to east.
def west(line): return Polygon([(-190, line[0][1] - 9), (line[0][0], line[0][1] - 9), *line, (line[-1][0], line[-1][1] + 9), (-190, line[-1][1] + 9)]).buffer(0)
def north(line): return Polygon([(line[0][0] - 9, 80), (line[0][0] - 9, line[0][1]), *line, (line[-1][0] + 9, line[-1][1]), (line[-1][0] + 9, 80)]).buffer(0)

old = json.loads((root / 'public/revolution/map.json').read_text())['line']
PROCLAMATION, x, y = [], 0, 0
for i in range(0, len(old), 2):
    x += old[i] / 1000; y += old[i + 1] / 1000
    PROCLAMATION.append((round(x, 3), round(y, 3)))
def divide(line, inside, reach=1.2):
    """The land to the west of a line drawn by hand along a watershed. Beside it, inside tells by the mouths of the rivers which cells belong there."""
    chosen, near = natural.pick(west(line)), shapely.dwithin(natural.spots, LineString(line), reach)
    chosen[near] = inside(*natural.sea.T)[near]
    return natural.join(chosen)
# Rivers to the Atlantic between the Saint Johns and the Kennebec lie to the east of the line of 1763.
beyond = divide(PROCLAMATION, lambda x, y: ~((x > -81.8) & (x < -69) & (y > 30) & (y < 45)))
# From the Savannah along the falls of the rivers to the Delaware.
falls = natural(west([(-82.2, 30.7), (-82.0, 32.4), (-81.97, 33.47), (-81.03, 34.0), (-79.9, 34.7), (-78.7, 35.6), (-77.65, 36.46), (-77.45, 37.53), (-77.46, 38.3), (-77.1, 38.95), (-76.6, 39.35), (-75.75, 39.75), (-75.1, 40.2)]))
blue = natural(west([(-78.1, 39.7), (-77.3, 40.2), (-76.9, 40.4), (-76.0, 40.65), (-75.1, 41.0)]))
mississippi = west(river('Mississippi', (-89.4, 29.2), (-95.1, 47.2)) + [(-95.2, 47.2), (-95.15, 49.4)])
missouri = west([(-96.45, 42.4)] + river('Missouri', (-96.45, 42.4), (-103.9, 48.0)) + [(-103.9, 48.1), (-102.9, 49.1)])
# The Continental Divide from New Mexico to Canada.
DIVIDE = [(-106.6, 36.9), (-106.8, 37.48), (-107.4, 37.65), (-107.5, 37.87), (-106.95, 38.1), (-106.33, 38.5), (-106.47, 39.19), (-106.31, 39.36), (-106.06, 39.36), (-105.88, 39.66), (-105.78, 39.8), (-105.68, 40.0),
          (-105.65, 40.25), (-105.81, 40.42), (-106.62, 40.38), (-106.7, 40.7), (-106.95, 41.0), (-107.1, 41.4), (-107.25, 41.8), (-107.5, 42.0), (-108.2, 42.25), (-108.9, 42.37), (-109.15, 42.65), (-109.65, 43.18),
          (-110.07, 43.75), (-110.2, 44.1), (-110.6, 44.35), (-111.05, 44.5)]
BITTERROOT = [(-113.94, 45.69), (-113.6, 45.93), (-113.2, 45.95), (-112.85, 45.7), (-112.44, 45.85), (-112.31, 46.56), (-112.37, 47.08), (-112.8, 47.4), (-113.0, 47.9), (-113.35, 48.32), (-113.52, 48.57), (-113.8, 48.9), (-114.0, 49.05)]
pacific = lambda x, y: (x < -108) & (y < 50)
rockies = divide(DIVIDE, pacific)
# Between the two the divide is the state line of Idaho and Montana.
montana_west = modern['MT'] & divide([(-113.94, 45.0), *BITTERROOT], pacific)
# The Treaty of 1819: north from the source of the Arkansas to 42 degrees.
arkansas = river('Arkansas', (-106.3, 39.2), (-100.0, 37.75))
south_of_arkansas = Polygon([*arkansas, (-100, 37.75), (-100, 36), (-107, 36), (-107, 39.25), (-106.35, 39.25)]).buffer(0)
treaty = Polygon([(-106.35, 39.25), (-106.35, 42), (-125, 42), (-125, 36), (-106.35, 36)]) | south_of_arkansas
gila = river('Gila', (-114.6, 32.72), (-109.05, 32.65))
gadsden = of('AZ NM') & Polygon([(-115.2, 32.72), *[p for p in gila if p[0] < -109.8], (-109.8, 32.9), (-109.8, 32.37), (-106.9, 32.37), (-106.5, 31.78), (-106.5, 31), (-115.2, 31)]).buffer(0)
# Land that drains to Hudson Bay, British until 1818.
hudson = of('ND SD MN') & natural.basin((-100, 50, -60, 72)) & box(-105, 45, -95.15, 50)
# Lines of longitude and latitude.
def above(y): return box(-190, y, 0, 80)
def left(x): return box(-190, 0, x, 80)

M = modern
new_plymouth = M['MA'] & Polygon([(-71.45, 42.02), (-71.0, 42.07), (-70.75, 42.25), (-69.8, 42.4), (-69.8, 41.5), (-70.3, 41.5), (-70.7, 41.5), (-71.45, 41.4)])
maine_south = M['ME'] & natural(west([(-68.8, 43.6), (-68.8, 45.0)])) - above(45.0)
maine_east = M['ME'] - natural(west([(-68.8, 43.6), (-68.8, 47.6)])) - above(45.6)
aroostook = M['ME'] & north([(-70.35, 45.9), (-69.0, 46.2), (-67.79, 46.5)])
hudson_valley = M['NY'] & natural(Polygon([(-75.0, 41.0), (-75.0, 42.6), (-74.2, 43.1), (-73.2, 43.1), (-71.8, 41.4), (-71.8, 40.4), (-74.8, 40.4)]))
new_york_east = M['NY'] & natural(Polygon([(-75.6, 41.5), (-75.5, 43.0), (-74.5, 43.6), (-73.2, 43.7), (-71.8, 41.4), (-71.8, 40.4), (-75.6, 40.4)]))
georgia_coast = M['GA'] - natural(west([(-82.0, 30), (-82.0, 31.5), (-82.0, 33.5)])) - box(-83, 30, -80, 31.55)
guale = M['GA'] - natural(west([(-81.9, 30), (-81.9, 32)])) - above(32.0)
minnesota_east = M['MN'] - mississippi
hudson = hudson - minnesota_east
dakota_east = of('ND SD') - missouri
lower_michigan = M['MI'] & box(-87.2, 41, -82, 45.82)
upper_michigan = M['MI'] - lower_michigan
upper_east = upper_michigan - left(-84.8)
northwest = of('OH IN IL MI WI') | minnesota_east
parishes = M['LA'] & Polygon([(-92, 31.01), *reversed([p for p in river('Mississippi', (-91.1, 30.33), (-91.6, 31.0))]), (-90.7, 30.32), (-90.4, 30.27), (-90.1, 30.2), (-89.75, 30.17), (-89.5, 30.1), (-89.5, 31.01)]).buffer(0)
gulf = of('MS AL') - above(31.0)
strip = of('MS AL') & above(31.0) - above(32.47)
upland = of('MS AL') & above(32.47)
west_florida_east = M['FL'] & west([(-85.0, 29.5), (-84.86, 30.7), (-84.9, 31)])
spanish = of('TX NM UT NV AZ CA') | M['OK'] & left(-100.005) | of('KS CO WY') & treaty
panhandle = M['OK'] & left(-100.005)
old_louisiana = M['LA'] - parishes
purchase = solid((old_louisiana | of('AR MO IA OK KS NE SD ND') | M['MN'] - minnesota_east | of('CO WY') | M['MT'] - montana_west) - spanish - hudson - (M['WY'] & rockies & above(42)))
oregon = of('OR WA ID') | montana_west | M['WY'] & rockies & above(42)
wy_oregon, wy_mexico = M['WY'] & rockies & above(42), M['WY'] & treaty
wy_corner = wy_mexico & left(-110.05)
wy_plains = M['WY'] - wy_oregon - wy_mexico
co_west = M['CO'] & rockies & treaty
co_south = M['CO'] - co_west - above(38)
co_north, co_middle = (M['CO'] - co_west) & above(40), (M['CO'] - co_west) & above(38) - above(40)
platte = M['MO'] & left(-94.6) & above(39.1)
nevada_south = M['NV'] - above(37)
nm_east = M['NM'] - west([(-106.6, 31.7), *river('Rio Grande', (-106.6, 31.85), (-105.8, 36.95)), (-105.7, 37.1)])
oklahoma_west = M['OK'] & west([(-98.1, 33.5), (-98.1, 35.0), (-97.4, 34.95), (-96.95, 35.4), (-96.6, 36.2), (-96.0, 36.4), (-96.0, 37.1)]) - panhandle
california_coast = M['CA'] & natural(west([(-115.9, 32.4), (-116.5, 33.8), (-118.5, 34.6), (-120, 35.6), (-121.2, 37), (-122.2, 38.5), (-123.2, 38.7), (-123.8, 38.7)])) - above(38.65)
zone = overseas['PAN'] & LineString([(-79.95, 9.38), (-79.92, 9.2), (-79.8, 9.13), (-79.65, 9.05), (-79.53, 8.9)]).buffer(.075)
prairie = purchase - old_louisiana - M['AR']
old_carolina = of('NC SC') - falls
dc = M['DC']
# Virginia before the treaty of 1646: at first the peninsula around Jamestown, then both banks of the James up to its falls and the end of the Eastern Shore.
jamestown = M['VA'] & natural(Polygon([(-76.95, 37.33), (-76.72, 37.4), (-76.4, 37.23), (-76.25, 37.0), (-76.45, 36.93), (-76.68, 37.13), (-76.95, 37.22)]))
james = M['VA'] & (natural(Polygon([(-77.45, 37.62), (-77.1, 37.55), (-76.8, 37.48), (-76.4, 37.3), (-76.2, 37.0), (-76.25, 36.85), (-76.6, 36.9), (-77.0, 37.1), (-77.4, 37.25), (-77.5, 37.4)])) | box(-76.1, 37.0, -75.7, 37.5))

AREAS = []
def add(first, last, status, area, en='', de='', at=None):
    """From, to, status, area, name in English and German, place of the name."""
    area = solid(area)
    if en and not at:
        big = max(parts(area, 'Polygon'), key=lambda p: p.area)
        at = big.centroid if big.contains(big.centroid) else big.representative_point()
        at = (round(at.x, 2), round(at.y, 2))
    AREAS.append((first, last, status, area, en, de or en, *(at or (0, 0))))

# Spain, France, the Netherlands, Sweden, Russia and Britain. Claims rather than rule.
add(1565, 1762, 'P', M['FL'], 'Florida (Spain)', 'Florida (Spanien)'); add(1565, 1685, 'P', guale)
add(1598, 1818, 'P', M['NM'], 'New Mexico (Spain)', 'Neumexiko (Spanien)'); add(1716, 1818, 'P', M['TX'], 'Texas (Spain)', 'Texas (Spanien)')
add(1691, 1818, 'P', gadsden & M['AZ']); add(1769, 1818, 'P', california_coast, 'Alta California (Spain)', 'Alta California (Spanien)', (-120.2, 36.2))
add(1819, 1820, 'P', spanish, 'New Spain', 'Neuspanien', (-108.5, 36.2))
add(1763, 1802, 'P', purchase, 'Louisiana (Spain)', 'Louisiana (Spanien)', (-98.5, 41.5))
add(1783, 1820, 'P', M['FL'], 'Florida (Spain)', 'Florida (Spanien)'); add(1783, 1797, 'P', strip); add(1783, 1809, 'P', parishes); add(1783, 1812, 'P', gulf)
add(1682, 1762, 'F', purchase | of('LA MS AL') | of('IL IN OH KY TN') & beyond, 'Louisiana (France)', 'Louisiana (Frankreich)', (-96.5, 41.0))
add(1671, 1762, 'F', of('MI WI') | minnesota_east, 'New France', 'Neufrankreich', (-89.8, 44.6)); add(1635, 1759, 'F', maine_east)
add(1624, 1663, 'D', hudson_valley | M['NJ'], 'New Netherland', 'Neu-Niederland', (-74.2, 41.8)); add(1638, 1654, 'D', M['DE'], 'New Sweden', 'Neuschweden'); add(1655, 1663, 'D', M['DE'])
add(1670, 1817, 'B', hudson, 'Rupert’s Land', 'Ruperts Land')
add(1763, 1782, 'B', M['FL'] - west_florida_east, 'East Florida', 'Ostflorida'); add(1763, 1782, 'B', west_florida_east | gulf | parishes, 'West Florida', 'Westflorida', (-88.2, 30.9)); add(1764, 1782, 'B', strip)
add(1774, 1782, 'B', northwest, 'Quebec', 'Québec', (-86.0, 40.6))
add(1784, 1866, 'R', M['AK'], 'Russian America', 'Russisch-Amerika', (-153, 64.5))
add(1763, 1773, 'Q', northwest, 'Indian Reserve', 'Indianerreservat', (-87.5, 40.5)); add(1763, 1775, 'Q', of('KY WV VA PA NY TN NC GA SC MD') & beyond | upland, 'Indian Reserve', 'Indianerreservat', (-86.4, 35.6)); add(1763, 1763, 'Q', strip)

# English and British colonies.
east = lambda code: M[code] - beyond
add(1607, 1618, 'e', jamestown, 'Virginia'); add(1619, 1645, 'e', james, 'Virginia'); add(1646, 1715, 'e', M['VA'] - falls, 'Virginia'); add(1716, 1775, 'e', east('VA') | M['WV'] - beyond, 'Virginia')
add(1620, 1690, 'e', new_plymouth, 'Plymouth'); add(1629, 1690, 'e', M['MA'] - new_plymouth - box(-71, 41, -69.8, 41.5), 'Massachusetts Bay', '', (-72, 42.4)); add(1691, 1775, 'e', M['MA'], 'Massachusetts', '', (-72, 42.4))
add(1652, 1759, 'e', maine_south); add(1760, 1775, 'e', M['ME'], 'Maine (Massachusetts)'); add(1629, 1775, 'e', M['NH'], 'New Hampshire'); add(1749, 1763, 'e', M['VT']); add(1764, 1776, 'e', M['VT'])
add(1636, 1775, 'e', M['CT'], 'Connecticut'); add(1636, 1775, 'e', M['RI'], 'Rhode Island')
add(1634, 1729, 'e', (M['MD'] | dc) - left(-77.4), 'Maryland'); add(1730, 1775, 'e', (M['MD'] | dc) - beyond, 'Maryland')
add(1664, 1762, 'e', new_york_east, 'New York'); add(1763, 1775, 'e', east('NY'), 'New York'); add(1664, 1775, 'e', M['NJ'], 'New Jersey')
add(1664, 1775, 'e', M['DE'], 'Delaware'); add(1681, 1754, 'e', M['PA'] - blue, 'Pennsylvania'); add(1755, 1775, 'e', east('PA'), 'Pennsylvania')
add(1663, 1711, 'e', old_carolina, 'Carolina'); add(1712, 1729, 'e', M['NC'] - falls, 'North Carolina'); add(1712, 1729, 'e', M['SC'] - falls, 'South Carolina'); add(1730, 1775, 'e', east('NC'), 'North Carolina'); add(1730, 1775, 'e', east('SC'), 'South Carolina')
add(1733, 1762, 'e', georgia_coast, 'Georgia'); add(1763, 1775, 'e', east('GA'), 'Georgia')

def state(code, en, first, free=None, de='', at=None, area=None, seceded=None, back=None):
    """A state from its first year on. free is the year of its law against slavery, None if it never had it, 0 if slavery lasted to the war."""
    area = M[code] if area is None else area
    if first < 1865:
        until = 1860 if seceded else 1864
        if free is None: add(first, until, 'n', area, en, de, at)
        else:
            end = min(until, (free or 1865) - 1)
            if first <= end: add(first, end, 'v', area, en, de, at)
            if free and end + 1 <= until: add(max(first, free), until, 'n', area, en, de, at)
    if seceded: add(1861, 1864, 'C', area, en, de, at)
    if back: add(1865, back - 1, 'u', area, en, de, at)
    add(max(first, back or 1865), 9999, 's', area, en, de, at)
state('NH', 'New Hampshire', 1776, 1783); state('RI', 'Rhode Island', 1776, 1784); state('CT', 'Connecticut', 1776, 1784); state('NY', 'New York', 1776, 1799); state('NJ', 'New Jersey', 1776, 1804); state('PA', 'Pennsylvania', 1776, 1780)
state('DE', 'Delaware', 1776, 0)
# Maryland and Missouri ended slavery during the war or just before its end.
state('MD', 'Maryland', 1776, 1864, at=(-76.8, 39.45))
state('NC', 'North Carolina', 1776, 0, seceded=1, back=1868); state('SC', 'South Carolina', 1776, 0, seceded=1, back=1868); state('GA', 'Georgia', 1776, 0, seceded=1, back=1870)
add(1776, 1782, 'v', M['MA'], 'Massachusetts', '', (-72, 42.4)); add(1776, 1782, 'v', M['ME']); add(1783, 1864, 'n', M['MA'], 'Massachusetts', '', (-72, 42.4)); add(1865, 9999, 's', M['MA'], 'Massachusetts', '', (-72, 42.4))
add(1783, 1819, 'n', M['ME'] - aroostook, 'Maine (Massachusetts)'); add(1820, 1841, 'n', M['ME'] - aroostook, 'Maine'); add(1842, 1864, 'n', M['ME'], 'Maine'); add(1865, 9999, 's', M['ME'], 'Maine')
add(1783, 1841, 'J', aroostook, 'Disputed with Britain', 'Mit Großbritannien umstritten')
add(1777, 1790, 'x', M['VT'], 'Vermont Republic', 'Republik Vermont'); state('VT', 'Vermont', 1791)
virginia = M['VA'] | M['WV']
add(1776, 1860, 'v', virginia, 'Virginia', '', (-78.6, 37.6)); add(1861, 1864, 'C', M['VA'], 'Virginia'); add(1861, 1862, 'v', M['WV'], 'Western Virginia (Union)', 'Westliches Virginia (Union)'); add(1863, 1864, 'v', M['WV'], 'West Virginia'); add(1865, 1869, 'u', M['VA'], 'Virginia'); add(1870, 9999, 's', M['VA'], 'Virginia'); add(1865, 9999, 's', M['WV'], 'West Virginia')
add(1776, 1791, 'v', M['KY']); state('KY', 'Kentucky', 1792, 0)
add(1776, 1789, 'v', M['TN']); add(1790, 1795, 't', M['TN'], 'Southwest Territory', 'Südwestterritorium'); state('TN', 'Tennessee', 1796, 0, seceded=1, back=1866)
add(1776, 1790, 'v', dc); add(1791, 1861, 'v', dc, 'District of Columbia'); add(1862, 1864, 'n', dc, 'District of Columbia'); add(1865, 9999, 's', dc, 'District of Columbia')

# Between the Ohio and the Mississippi.
add(1783, 1786, 't', northwest, 'Western lands', 'Westliche Gebiete', (-86.5, 41.0)); add(1787, 1799, 't', northwest, 'Northwest Territory', 'Nordwestterritorium', (-86.5, 41.0))
michigan_half = lower_michigan - left(-84.8)
add(1800, 1802, 't', M['OH'] | michigan_half, 'Northwest Territory', 'Nordwestterritorium'); state('OH', 'Ohio', 1803)
add(1800, 1802, 't', northwest - M['OH'] - michigan_half, 'Indiana Territory', 'Indiana-Territorium', (-88, 41.3)); add(1803, 1804, 't', northwest - M['OH'], 'Indiana Territory', 'Indiana-Territorium', (-88, 41.3))
add(1805, 1817, 't', lower_michigan | upper_east, 'Michigan Territory', 'Michigan-Territorium', (-84.8, 43.5)); add(1805, 1808, 't', northwest - M['OH'] - lower_michigan - upper_east, 'Indiana Territory', 'Indiana-Territorium', (-88, 41.3))
add(1809, 1815, 't', M['IN'], 'Indiana Territory', 'Indiana-Territorium'); state('IN', 'Indiana', 1816)
add(1809, 1817, 't', of('IL WI') | minnesota_east | upper_michigan - upper_east, 'Illinois Territory', 'Illinois-Territorium', (-89.4, 41.5)); state('IL', 'Illinois', 1818)
add(1818, 1833, 't', of('MI WI') | minnesota_east, 'Michigan Territory', 'Michigan-Territorium', (-88.2, 44.5))
minnesota_west, dakotas = M['MN'] - minnesota_east, dakota_east
add(1834, 1835, 't', of('MI WI IA MN') | dakotas, 'Michigan Territory', 'Michigan-Territorium', (-91, 44.3)); add(1836, 1836, 't', M['MI'], 'Michigan Territory', 'Michigan-Territorium', (-84.8, 43.5)); state('MI', 'Michigan', 1837, at=(-84.8, 43.5))
add(1836, 1837, 't', of('WI IA MN') | dakotas, 'Wisconsin Territory', 'Wisconsin-Territorium', (-93, 44.5)); add(1838, 1847, 't', M['WI'] | minnesota_east, 'Wisconsin Territory', 'Wisconsin-Territorium', (-90, 44.6)); state('WI', 'Wisconsin', 1848)
add(1838, 1845, 't', M['IA'] | minnesota_west | dakotas, 'Iowa Territory', 'Iowa-Territorium', (-95, 43.8)); state('IA', 'Iowa', 1846)
add(1846, 1848, 't', minnesota_west | dakotas); add(1848, 1848, 't', minnesota_east)
add(1849, 1857, 't', M['MN'] | dakotas, 'Minnesota Territory', 'Minnesota-Territorium', (-96, 45.8)); state('MN', 'Minnesota', 1858, at=(-94.6, 46.1)); add(1858, 1860, 't', dakotas)

# The Gulf.
add(1776, 1801, 'v', upland); add(1802, 1803, 't', upland, 'Ceded by Georgia', 'Von Georgia abgetreten')
add(1798, 1803, 't', strip, 'Mississippi Territory', 'Mississippi-Territorium'); add(1804, 1812, 't', strip | upland, 'Mississippi Territory', 'Mississippi-Territorium'); add(1813, 1816, 't', of('MS AL'), 'Mississippi Territory', 'Mississippi-Territorium', (-88.2, 32.9))
state('MS', 'Mississippi', 1817, 0, seceded=1, back=1870); add(1817, 1818, 't', M['AL'], 'Alabama Territory', 'Alabama-Territorium'); state('AL', 'Alabama', 1819, 0, seceded=1, back=1868)
add(1821, 1844, 't', M['FL'], 'Florida Territory', 'Florida-Territorium'); state('FL', 'Florida', 1845, 0, seceded=1, back=1868)

# The Louisiana Purchase. The basin of the Red River of the North follows in 1818.
add(1803, 1803, 't', purchase, 'Louisiana Purchase', 'Louisiana-Kauf', (-99, 42)); add(1804, 1809, 't', old_louisiana, 'Orleans Territory', 'Orleans-Territorium'); add(1810, 1811, 't', M['LA'], 'Orleans Territory', 'Orleans-Territorium')
state('LA', 'Louisiana', 1812, 0, seceded=1, back=1868, at=(-92.5, 31.0))
rest = purchase - old_louisiana
add(1804, 1811, 't', rest, 'Louisiana Territory', 'Louisiana-Territorium', (-99, 42)); add(1812, 1818, 't', rest, 'Missouri Territory', 'Missouri-Territorium', (-99, 42))
indian = M['OK'] - panhandle
add(1819, 1820, 't', prairie - indian, 'Missouri Territory', 'Missouri-Territorium', (-99, 42)); add(1818, 1833, 't', hudson)
add(1819, 1827, 't', M['AR'] | indian, 'Arkansas Territory', 'Arkansas-Territorium', (-93.5, 35)); add(1828, 1835, 't', M['AR'], 'Arkansas Territory', 'Arkansas-Territorium'); state('AR', 'Arkansas', 1836, 0, seceded=1, back=1868)
add(1821, 1836, 'v', M['MO'] - platte, 'Missouri', '', (-92.5, 38.4)); add(1837, 1864, 'v', M['MO'], 'Missouri', '', (-92.5, 38.4)); add(1865, 9999, 's', M['MO'], 'Missouri', '', (-92.5, 38.4))
plains = solid(prairie - of('MO OK IA MN') - dakotas)
add(1821, 1836, 't', platte); add(1821, 1833, 't', M['IA'] | minnesota_west - hudson | dakotas - hudson); add(1821, 1853, 't', plains, 'Unorganized territory', 'Unorganisiertes Gebiet', (-100.5, 43)); add(1834, 1853, 't', hudson - dakotas - M['MN']); 
add(1828, 1833, 't', indian); add(1834, 1889, 't', indian, 'Indian Territory', 'Indianerterritorium'); add(1890, 1906, 't', oklahoma_west | panhandle, 'Oklahoma Territory', 'Oklahoma-Territorium', (-98.3, 35.7)); add(1890, 1906, 't', indian - oklahoma_west, 'Indian Territory', 'Indianerterritorium'); state('OK', 'Oklahoma', 1907)

# Mexico, Texas and the land won in the war.
add(1821, 1835, 'M', M['TX'], 'Texas (Mexico)', 'Texas (Mexiko)'); add(1836, 1844, 'x', M['TX'], 'Republic of Texas', 'Republik Texas'); state('TX', 'Texas', 1845, 0, seceded=1, back=1870)
mexico = spanish - M['TX']
add(1821, 1845, 'M', mexico - M['NM'] - M['CA'], '', ''); add(1821, 1845, 'M', M['NM'], 'New Mexico (Mexico)', 'Neumexiko (Mexiko)'); add(1821, 1845, 'M', M['CA'], 'Alta California (Mexico)', 'Alta California (Mexiko)', (-119.8, 37.2))
add(1846, 1847, 't', M['CA'], 'California (occupied)', 'Kalifornien (besetzt)', (-119.8, 37.2)); add(1846, 1847, 't', M['NM'] - gadsden, 'New Mexico (occupied)', 'Neumexiko (besetzt)'); add(1846, 1847, 'M', mexico - of('CA NM') - gadsden, 'Mexico', 'Mexiko', (-112, 38.5))
add(1846, 1853, 'M', gadsden, 'Mexico', 'Mexiko')
add(1848, 1849, 't', mexico - gadsden, 'Mexican Cession', 'Von Mexiko abgetreten', (-112, 38))
state('CA', 'California', 1850, de='Kalifornien', at=(-119.8, 37.2))
add(1850, 1853, 't', (of('NM AZ') - gadsden) | nevada_south | co_south, 'New Mexico Territory', 'Neumexiko-Territorium', (-108.5, 34.6)); add(1854, 1860, 't', of('NM AZ') | nevada_south | co_south, 'New Mexico Territory', 'Neumexiko-Territorium', (-108.5, 34.4))
add(1861, 1862, 't', of('NM AZ') | nevada_south, 'New Mexico Territory', 'Neumexiko-Territorium', (-108.5, 34.4)); add(1863, 1911, 't', M['NM'], 'New Mexico Territory', 'Neumexiko-Territorium'); state('NM', 'New Mexico', 1912)
add(1863, 1866, 't', M['AZ'] | nevada_south, 'Arizona Territory', 'Arizona-Territorium', (-111.7, 34.3)); add(1867, 1911, 't', M['AZ'], 'Arizona Territory', 'Arizona-Territorium'); state('AZ', 'Arizona', 1912)
nevada = M['NV'] - nevada_south
add(1850, 1860, 't', M['UT'] | nevada | co_west | wy_mexico, 'Utah Territory', 'Utah-Territorium', (-113, 39.5))
add(1861, 1861, 't', M['UT'] | nevada - left(-116.05) | wy_corner, 'Utah Territory', 'Utah-Territorium', (-112.5, 39.4)); add(1862, 1865, 't', M['UT'] | nevada - left(-115.05) | wy_corner, 'Utah Territory', 'Utah-Territorium', (-112, 39.4)); add(1866, 1867, 't', M['UT'] | wy_corner, 'Utah Territory', 'Utah-Territorium', (-111.7, 39.4)); add(1868, 1895, 't', M['UT'], 'Utah Territory', 'Utah-Territorium', (-111.7, 39.4)); state('UT', 'Utah', 1896, at=(-111.7, 39.4))
add(1861, 1861, 't', nevada & left(-116.05), 'Nevada Territory', 'Nevada-Territorium'); add(1862, 1863, 't', nevada & left(-115.05), 'Nevada Territory', 'Nevada-Territorium')
add(1864, 1864, 'n', nevada & left(-115.05), 'Nevada'); add(1865, 1865, 's', nevada & left(-115.05), 'Nevada'); add(1866, 1866, 's', nevada, 'Nevada'); add(1867, 9999, 's', M['NV'], 'Nevada')

# Oregon.
add(1818, 1845, 'J', oregon, 'Oregon Country', 'Oregon', (-118.6, 45.4)); add(1846, 1847, 't', oregon, 'Oregon Country', 'Oregon', (-118.6, 45.4)); add(1848, 1852, 't', oregon, 'Oregon Territory', 'Oregon-Territorium', (-118.6, 45.4))
northern = M['WA'] | (oregon & above(46)) - M['OR']
add(1853, 1858, 't', northern, 'Washington Territory', 'Washington-Territorium', (-119.5, 47.4)); add(1853, 1858, 't', oregon - northern, 'Oregon Territory', 'Oregon-Territorium', (-118.6, 43.9)); state('OR', 'Oregon', 1859)
add(1859, 1862, 't', oregon - M['OR'], 'Washington Territory', 'Washington-Territorium', (-117.5, 46.8)); add(1863, 1888, 't', M['WA'], 'Washington Territory', 'Washington-Territorium'); state('WA', 'Washington', 1889, at=(-120.3, 47.4))

# The plains and the mountains.
add(1850, 1853, 't', co_middle & treaty | co_north & treaty | M['KS'] & treaty); add(1850, 1889, 't', panhandle)
nebraska_plains = of('ND SD') - dakotas
kansas = M['KS'] | co_middle
add(1854, 1860, 't', kansas, 'Kansas Territory', 'Kansas-Territorium', (-99.5, 38.6)); state('KS', 'Kansas', 1861)
montana_plains = M['MT'] - montana_west
add(1854, 1860, 't', M['NE'] | co_north | wy_plains | montana_plains | nebraska_plains, 'Nebraska Territory', 'Nebraska-Territorium', (-102.5, 43.5))
add(1861, 1862, 't', M['NE'] | wy_plains - above(43) | wy_mexico - wy_corner, 'Nebraska Territory', 'Nebraska-Territorium', (-101, 41.7)); add(1863, 1866, 't', M['NE'], 'Nebraska Territory', 'Nebraska-Territorium'); state('NE', 'Nebraska', 1867)
add(1861, 1875, 't', M['CO'], 'Colorado Territory', 'Colorado-Territorium'); state('CO', 'Colorado', 1876)
add(1861, 1862, 't', of('ND SD') | montana_plains | wy_plains & above(43), 'Dakota Territory', 'Dakota-Territorium', (-103, 45.8)); add(1863, 1863, 't', of('ND SD'), 'Dakota Territory', 'Dakota-Territorium', (-100.5, 45.9)); add(1864, 1867, 't', of('ND SD WY') - wy_corner, 'Dakota Territory', 'Dakota-Territorium', (-102.5, 44.8)); add(1868, 1888, 't', of('ND SD'), 'Dakota Territory', 'Dakota-Territorium', (-100.5, 45.9))
state('ND', 'North Dakota', 1889); state('SD', 'South Dakota', 1889)
add(1863, 1863, 't', of('ID MT WY') - wy_corner, 'Idaho Territory', 'Idaho-Territorium', (-110, 45.3)); add(1864, 1889, 't', M['ID'], 'Idaho Territory', 'Idaho-Territorium', (-114.6, 43.8)); state('ID', 'Idaho', 1890, at=(-114.6, 43.8))
add(1864, 1888, 't', M['MT'], 'Montana Territory', 'Montana-Territorium'); state('MT', 'Montana', 1889); add(1868, 1889, 't', M['WY'], 'Wyoming Territory', 'Wyoming-Territorium'); state('WY', 'Wyoming', 1890)

# Beyond the continent.
add(1867, 1911, 't', M['AK'], 'Alaska', '', (-153, 64.5)); add(1912, 1958, 't', M['AK'], 'Alaska Territory', 'Alaska-Territorium', (-153, 64.5)); state('AK', 'Alaska', 1959, at=(-153, 64.5))
add(1810, 1892, 'x', M['HI'], 'Kingdom of Hawaiʻi', 'Königreich Hawaii', (-156.5, 20.4)); add(1893, 1897, 'x', M['HI'], 'Republic of Hawaii', 'Republik Hawaii', (-156.5, 20.4)); add(1898, 1958, 't', M['HI'], 'Territory of Hawaii', 'Hawaii-Territorium', (-156.5, 20.4)); state('HI', 'Hawaiʻi', 1959, de='Hawaii', at=(-156.5, 20.4))
O = overseas
add(1898, 9999, 'a', O['PRI'], 'Puerto Rico'); add(1898, 1945, 'a', O['PHL'], 'Philippines', 'Philippinen', (122.3, 12.3)); add(1898, 1940, 'a', O['GUM'], 'Guam'); add(1944, 9999, 'a', O['GUM'], 'Guam'); add(1900, 9999, 'a', O['ASM'], 'American Samoa', 'Amerikanisch-Samoa')
add(1917, 9999, 'a', O['VIR'], 'U.S. Virgin Islands', 'Amerikanische Jungferninseln'); add(1904, 1978, 'a', zone, 'Canal Zone', 'Kanalzone'); add(1947, 9999, 'a', O['MNP'], 'Northern Mariana Islands', 'Nördliche Marianen', (145.75, 15.4))

# Capital letters mark lands of other powers, so that a full border runs between them and the rest.
STATUSES = dict(
    P=('#d6b45c', 'Spain', 'Spanien'), F=('#8d9fcf', 'France', 'Frankreich'), D=('#d99a5b', 'Netherlands and Sweden', 'Niederlande und Schweden'), M=('#9fb873', 'Mexico', 'Mexiko'), R=('#8fae9c', 'Russia', 'Russland'),
    B=('#d3948a', 'Britain, not part of the thirteen colonies', 'Großbritannien, nicht Teil der dreizehn Kolonien'), Q=('#c9bda2', 'British, reserved for Native nations', 'Britisch, den indigenen Völkern vorbehalten'), J=('#b9a5c4', 'Disputed or held jointly with Britain', 'Mit Großbritannien umstritten oder gemeinsam gehalten'),
    e=('#c9705c', 'English and British colonies', 'Englische und britische Kolonien'), x=('#c78fb4', 'Independent states', 'Unabhängige Staaten'),
    n=('#7d9cc0', 'States without slavery or ending it by law', 'Staaten ohne Sklaverei oder mit Gesetz zu ihrer Abschaffung'), v=('#d98f5a', 'States with slavery', 'Staaten mit Sklaverei'), C=('#b5564a', 'Confederate states', 'Konföderierte Staaten'),
    u=('#c2a27e', 'Not yet readmitted to the Union', 'Noch nicht wieder in die Union aufgenommen'), s=('#7f9fc6', 'States', 'Bundesstaaten'), t=('#b5c08a', 'Territories', 'Territorien'), a=('#9ab7a8', 'Overseas territories', 'Überseegebiete'))
WHOLE = (-97, 39, 4)
# Buttons for the periods: first and last year, name, longitude, latitude and zoom.
PERIODS = [
    (1565, 1762, 'Colonies', 'Kolonien', -80, 38.5, 5), (1763, 1783, 'Road to independence', 'Weg zur Unabhängigkeit', -80, 38, 5.4), (1784, 1811, 'New republic', 'Junge Republik', -88, 38.5, 4.6),
    (1812, 1815, 'War of 1812', 'Krieg von 1812', -82, 37, 5), (1816, 1845, 'Westward expansion', 'Ausdehnung nach Westen', *WHOLE), (1846, 1860, 'War with Mexico and the slavery crisis', 'Krieg mit Mexiko und Streit um die Sklaverei', *WHOLE),
    (1861, 1865, 'Civil War', 'Bürgerkrieg', -88, 36.5, 4.8), (1866, 1877, 'Reconstruction', 'Reconstruction', *WHOLE), (1878, 1897, 'Industry and immigration', 'Industrie und Einwanderung', *WHOLE),
    (1898, 1916, 'Power overseas', 'Macht in Übersee', -130, 28, 1.6), (1917, 1929, 'World War and the twenties', 'Weltkrieg und zwanziger Jahre', *WHOLE), (1930, 1945, 'Depression and World War', 'Depression und Weltkrieg', *WHOLE),
    (1946, 1968, 'Cold War and civil rights', 'Kalter Krieg und Bürgerrechte', *WHOLE), (1969, 1991, 'From the Moon to the end of the Cold War', 'Vom Mond bis zum Ende des Kalten Krieges', *WHOLE), (1992, 2026, 'Today', 'Heute', *WHOLE)]

# Every part that the same owners held one after another is one unit.
print('units')
areas = [solid(shapely.set_precision(a[3], 1e-5)) for a in AREAS]
net = shapely.set_precision(unary_union([a.boundary for a in areas]), 1e-5)
whole = [p for p in polygonize(unary_union(net)) if p.area > 1e-8]
near = shapely.STRtree([p.representative_point() for p in whole])
held = [set() for _ in whole]
for i, a in enumerate(areas):
    shapely.prepare(a)
    for k in near.query(a, predicate='contains'): held[k].add(i)
key = defaultdict(list)
for p, h in zip(whole, held):
    if h: key[frozenset(h)].append(p)
groups = {k: unary_union(v) for k, v in key.items()}
# Slivers where two lines almost meet go to the neighbour with the longest common line. Islands stay.
for k in [k for k, v in groups.items() if v.area < .02 and not v.buffer(-.012).area]:
    piece = groups[k]
    best = max((g for g in groups if g != k), key=lambda g: groups[g].boundary.intersection(piece.boundary).length)
    if groups[best].boundary.intersection(piece.boundary).length: groups[best] = unary_union([groups[best], groups.pop(k)])
units = list(groups)
land = [groups[u] for u in units]
index = {u: i for i, u in enumerate(units)}
print(len(units), 'units')
for a, u in enumerate(units):
    for i in u:
        for j in u:
            if i < j and AREAS[i][0] <= AREAS[j][1] and AREAS[j][0] <= AREAS[i][1]: print('two owners', AREAS[i][:3], AREAS[i][4], '/', AREAS[j][:3], AREAS[j][4], round(land[a].area, 3), land[a].representative_point().wkt)

def layer(tolerance, unit, least, land, others):
    """Areas and the borders between them from the same simplified lines, so that neighbours fit."""
    arcs = parts(linemerge(unary_union([g.boundary for g in land])), 'LineString')
    drawn = [a.simplify(tolerance, preserve_topology=False) for a in arcs]
    cells = [p for p in polygonize(unary_union([a for a in drawn if a.length])) if p.area > least]
    find = shapely.STRtree(land)
    shapes, owner = [[] for _ in units], defaultdict(set)
    hit = dict(zip(*find.query([p.representative_point() for p in cells], predicate='within')))
    for i, p in enumerate(cells):
        if i not in hit: continue
        for ring in (p.exterior, *p.interiors):
            shapes[hit[i]].append(pack(ring.coords, unit))
            c = list(ring.coords)
            for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(int(hit[i]))
    # A stretch between two units is a border. One with a single unit is a shore, or the edge towards Canada and Mexico.
    shared = defaultdict(list)
    for stretch, keys in owner.items():
        if len(keys) == 2: shared[tuple(sorted(keys))].append(stretch)
        elif len(keys) == 1 and shapely.dwithin(others, LineString(stretch).centroid, .02): shared[(-1, *keys)].append(stretch)
    borders = []
    for (a, b), stretches in sorted(shared.items()):
        s = linemerge(stretches)
        borders += [[a, b, *pack(l.coords, unit)] for l in getattr(s, 'geoms', [s])]
    return shapes, borders
beside = [solid(shape(f['geometry']).buffer(0)) & box(-142, 14, -50, 72) for f in features('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] in ('CAN', 'MEX')]
others = solid(unary_union(beside) & box(-142, 25, -66, 71)) - water
shapely.prepare(others)
coarse = layer(.012, 1000, .0008, land, others)
# In close views the coast of src/shore.js cuts the areas, which reach out to sea.
print('offshore')
*grown, canada, mexico = shapely.set_precision(offshore([*land, *(solid(b - water) for b in beside)]), 1e-5)
grown = [solid(g) for g in grown]
outside = solid(canada | mexico)
shapely.prepare(outside)
fine = layer(.0015, 10000, .00004, grown, outside)
# Here this map leads when all maps are together, but for the years of quiet below. The strip of sea keeps out the rougher coasts of others.
sea = shapely.simplify(unary_union(grown), .02) - unary_union(land).buffer(-.02)
def covered(level, unit, spot):
    known = [shapely.make_valid(Polygon(np.cumsum(np.array(r).reshape(-1, 2), axis=0) / unit)) for g, rings in zip(land, level[0]) if spot(g.representative_point()) for r in rings if len(r) > 7]
    near = [p for p in parts(sea, 'Polygon') if any(p.dwithin(k, .05) for k in known if k.area > .5)]
    whole = unary_union([*known, *near]).buffer(1e-3, quad_segs=1)
    return [pack(p.exterior.coords, unit) for p in parts(whole, 'Polygon') if p.area > .02]
states, alaska = lambda p: 24 < p.y < 50 and -127 < p.x < -66, lambda p: p.y > 50
def covers(level, unit):
    early, late = covered(level, unit, states), covered(level, unit, lambda p: states(p) or alaska(p))
    return [[1565, 1774, early], [1784, 1860, late], [1866, 9999, late]]

print('places')
towns, sites = [], []
for text in open(root / 'data/usa-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d+))?', span).groups()
    place = [int(first), int(last or 9999), *map(float, at.split(',')), *names]
    if kind == 't': towns.append([int(rank), *place])
    else: sites.append([kind, int(rank), *place])
towns.sort(key=lambda t: (t[0], t[5]))

inside = unary_union([modern[c] for c in modern if c not in ('AK', 'HI')]).buffer(.05)
shapely.prepare(inside)
def rivers(tolerance, unit, least):
    found = []
    for lines in streams.values():
        lines = [l for l in lines if inside.intersects(l)]
        if not lines: continue
        s = linemerge(lines) if len(lines) > 1 else lines[0]
        found += [pack(l.simplify(tolerance).coords, unit) for l in parts(s, 'LineString') if l.length > least]
    return found

print('landmarks')
# Names, usual start, Wikidata classes, names of a single one, usual end or 0. Later kinds win where a place has several.
KINDS = [
    ('Other landmarks', 'Andere Denkmäler', 1700, '', 'National Historic Landmark', 'Nationales historisches Wahrzeichen', 0),
    ('Houses and estates', 'Häuser und Landgüter', 1650, 'house|mansion|farm|plantation|residence|villa|ranch|apartment|manor', 'Historic house or estate', 'Historisches Haus oder Landgut', 0),
    ('Historic districts', 'Historische Viertel', 1650, 'district|neighborhood|town|village|settlement', 'Historic district', 'Historisches Viertel', 0),
    ('Schools, theatres and public buildings', 'Schulen, Theater und öffentliche Gebäude', 1750, 'school|university|college|theat|library|museum|courthouse|city hall|capitol|hospital|hotel|building|skyscraper|cinema', 'Public building', 'Öffentliches Gebäude', 0),
    ('Churches and missions', 'Kirchen und Missionen', 1600, 'church|mission|cathedral|synagogue|temple|chapel|meeting house|monastery|convent', 'Church, mission or synagogue', 'Kirche, Mission oder Synagoge', 0),
    ('Industry, bridges and railways', 'Industrie, Brücken und Eisenbahnen', 1790, 'bridge|railway|railroad|station|mill|mine|factory|canal|dam|power|furnace|tunnel|laboratory|observatory|industrial|iron|launch|reactor', 'Industry, bridge, railway or laboratory', 'Industrie, Brücke, Eisenbahn oder Labor', 0),
    ('Forts and battlefields', 'Forts und Schlachtfelder', 1650, 'fort|battle|military|arsenal|barrack|camp|naval|armory|cemetery', 'Fort, battlefield or military site', 'Fort, Schlachtfeld oder militärischer Ort', 0),
    ('Ships and lighthouses', 'Schiffe und Leuchttürme', 1760, 'ship|boat|submarine|lighthouse|schooner|carrier|destroyer|vessel|lightvessel|sloop|tug|ferry|steam|barque|yacht|cutter', 'Ship or lighthouse', 'Schiff oder Leuchtturm', 0),
    ('Archaeological sites', 'Archäologische Stätten', -9000, 'archaeolog|mound|pueblo|petroglyph|earthwork|rock art', 'Archaeological site', 'Archäologische Stätte', 0)]
best = {}
known = source / 'landmarks.json'
for r in json.load(open(known)) if known.exists() else []:
    at = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', r['at']['value'], re.I)
    name = r['en']['value']
    if not at or re.match(r'Q\d+$', name): continue
    words = r.get('t', {}).get('value', '').lower()
    kind = max([i for i, k in enumerate(KINDS) if k[3] and re.search(r'\b(?:' + k[3] + ')', words)], default=0)
    if r['i']['value'] not in best or kind > best[r['i']['value']][0]: best[r['i']['value']] = (kind, *map(float, at.groups()), name)
grid, named = defaultdict(list), []
listed = [(s[4], s[5]) for s in sites]
for kind, x, y, name in sorted(best.values()):
    if any(abs(x - a) < .003 and abs(y - b) < .003 for a, b in listed): continue
    grid[kind, int(x // .5), int(y // .5)].append((x, y))
    named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], k[6]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)
print(len(named), 'landmarks', {KINDS[k][0]: sum(n[0] == k for n in named) for k in range(len(KINDS))})

rows = [[a, b, s, [index[u] for u in units if i in u], en, de, x, y] for i, (a, b, s, _, en, de, x, y) in enumerate(AREAS)]
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text, encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(shore=1, covers=covers(coarse, 1000), units=[f'k{i}' for i in range(len(units))], statuses=STATUSES, periods=PERIODS, rows=[r for r in rows if r[3]], areas=coarse[0], borders=coarse[1], towns=towns, sites=sites, posts=[], rings=[], walls=[], lakes=[],
                 # The maps of the Revolution and the Civil War show the land when all maps are together.
                 quiet=[[1775, 1783], [1861, 1865]],
                 hint=['Zoom in for rivers and National Historic Landmarks.', 'Näher heran: Flüsse und nationale historische Wahrzeichen.']))
save('detail', dict(shore=1, covers=covers(fine, 10000), areas=fine[0], borders=fine[1], rivers=rivers(.002, 10000, .3), lakes=[]))
if known.exists(): save('monuments', monuments)
