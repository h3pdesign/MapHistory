#!/usr/bin/env python3
"""Build public/bombing/map.json, the bombing war over Germany: python3 scripts/bombing.py THOR_WWII_DATA_CLEAN.csv

The list of missions is the Theater History of Operations (THOR) of the US Department of Defense, public domain, for the Second World War.
Towns and their destruction come from data/bombing-cities.txt, the great raids from data/bombing-raids.txt, their texts from the event files.

The American missions stand twice or more in THOR under different numbers. Rows with the same day, target, aircraft, height and weights count
once. Checked against the known totals, this gives 21,200 short tons for Berlin (22,100 known) and 16,000 for Hamburg (17,100). The British
rows need no change: 50,100 for Berlin (51,000) and 25,300 for Hamburg (25,300). All weights here are metric tons, rounded.

map.json: cities [names, lon, lat, people in thousands, share, share of the inner city, exact shares, tons British, tons American,
days with raids, months [month from January 1940, British, American, share of the final damage so far in hundredths]],
raids [day from 1 January 1940, days, force, city, names, texts, source, address, start, tons, aircraft, dead, event, source of the dead with its address if it is another one], months [month, British, American] for all of Germany.
"""
import csv, json, math, re, sys, unicodedata
from collections import defaultdict
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parents[1]
FIRST = date(1940, 1, 1)
METRIC = .907185
# Names in THOR that differ from the German ones by more than umlauts. Its spelling varies.
ALIAS = {'BERLIN': 'Berlin', 'COLOGNE': 'Köln', 'MUNICH': 'München', 'NUREMBERG': 'Nürnberg', 'NURNBURG': 'Nürnberg', 'BRUNSWICK': 'Braunschweig',
         'COBLENZ': 'Koblenz', 'DUISBERG': 'Duisburg', 'HAMBORN': 'Duisburg', 'MANHEIM': 'Mannheim', 'MUNCHEN GLADBACH': 'Mönchengladbach', 'RHEYDT': 'Mönchengladbach',
         'WANNE EICKEL': 'Wanne-Eickel', 'STERKRADE': 'Oberhausen', 'OSTERFELD': 'Oberhausen', 'FREFELD': 'Krefeld', 'CLEVE': 'Kleve', 'CASTROP RAUXEL': 'Castrop-Rauxel',
         'HELIGOLAND': 'Helgoland', 'HARBURG': 'Hamburg', 'WESERMUNDE': 'Bremerhaven', 'LEUNA': 'Merseburg', 'FRANKFURT': 'Frankfurt am Main', 'FRANKFURT ON MAIN': 'Frankfurt am Main',
         'BARMEN': 'Wuppertal', 'ELBERFELD': 'Wuppertal', 'VOHWINKEL': 'Wuppertal', 'OPLADEN': 'Leverkusen'}
# Places of the same name elsewhere, for which only the position counts.
DOUBLE = {'LANDAU', 'NEUBURG', 'BURG', 'HOMBURG', 'FRIEDLAND'}

def plain(name):
    return unicodedata.normalize('NFD', name.replace('ß', 'ss')).encode('ascii', 'ignore').decode().upper().strip()

def rows(file):
    return [line for line in (root/'data'/file).read_text().splitlines() if line and line[0] != '#']

def far(a, b):
    return math.hypot((a[0]-b[0])*math.cos(math.radians(a[1]))*111.3, (a[1]-b[1])*111.3)

cities = []
for line in rows('bombing-cities.txt'):
    name, english, spot, people, share, inner, exact, core = line.split('|')
    lon, lat = map(float, spot.split())
    number = lambda text: float(text) if text else None
    cities.append(dict(name=name, english=english or name, at=(lon, lat), people=int(people or 0), share=None if share == '-' else int(share),
                       inner=int(inner) if inner else None, exact=[round(float(v)) if v else 0 for v in (exact, core)], days=defaultdict(lambda: [0, 0, 0])))
named = {plain(c['name']): c for c in cities}
named |= {other: named[plain(name)] for other, name in ALIAS.items() if plain(name) in named}

seen, total, lost, spread = set(), defaultdict(lambda: [0, 0]), defaultdict(float), {}
for row in csv.DictReader(open(sys.argv[1], encoding='latin1')):
    if row['TGT_COUNTRY'] != 'GERMANY':
        continue
    british = row['NAF'] == 'RAF'
    if not british:
        key = tuple(row[k] for k in 'MSNDATE TGT_LOCATION TGT_TYPE AIRCRAFT_NAME TONS_OF_HE TONS_OF_IC TOTAL_TONS ALTITUDE'.split())
        if key in seen:
            continue
        seen.add(key)
    tons = float(row['TOTAL_TONS'] or 0)*METRIC
    month, day, year = map(int, row['MSNDATE'].split('/'))
    # The raid that burnt Heilbronn on 4 December 1944 stands a year too early.
    if row['TGT_LOCATION'] == 'HEILBRONN' and row['MSNDATE'] == '12/4/1943':
        year = 1944
    n = (date(year, month, day)-FIRST).days
    if not tons or n < 0:
        continue
    total[(year-1940)*12+month-1][not british] += tons
    target, at = row['TGT_LOCATION'].strip(), (float(row['LONGITUDE'] or 0), float(row['LATITUDE'] or 0))
    city = named.get(target) if target not in DOUBLE else None
    if not city:
        near = min(cities, key=lambda c: far(c['at'], at))
        # A plant outside a town belongs to it only within a few kilometres.
        city = near if far(near['at'], at) < 5 else None
    if not city:
        lost[target] += tons
        continue
    entry = city['days'][n]
    entry[not british] += tons
    # Raids on whole quarters destroyed far more homes than those on single works, railways and airfields.
    entry[2] += tons*(1 if re.search(r'AREA|^CITY|TOWN|BUILDINGS', row['TGT_TYPE']) else .25)

def grown(city):
    """Months of a city with the share of its final damage so far. The more is already in ruins, the less another ton destroys."""
    months, weight, final = defaultdict(lambda: [0, 0, 0]), 0, max(.1, min(.85, (city['exact'][0] or (city['share'] or 10)+5)/100))
    for n, (raf, us, w) in city['days'].items():
        day = date.fromordinal(FIRST.toordinal()+n)
        for i, value in enumerate((raf, us, w)):
            months[(day.year-1940)*12+day.month-1][i] += value
        weight += w
    out, so_far = [], 0
    for m, (raf, us, w) in sorted(months.items()):
        so_far += w
        out.append([m, round(raf), round(us), round((1-(1-final)**(so_far/weight))/final*100)])
    return out

# The texts of the events, by year and title.
events = {}
for file in sorted((root/'data').glob('chronology-*.txt')):
    for line in file.read_text().splitlines():
        parts = line.split('|')
        if len(parts) > 6:
            events[line.split(' ', 1)[0]+' '+parts[1]] = parts
raids = []
for line in rows('bombing-raids.txt'):
    when, days, force, name, start, planes, dead, known, event, *proof = line.split('|')
    n, city = (date.fromisoformat(when)-FIRST).days, named[plain(name)]
    # The British lists give the evening or the day after for one night.
    sides = dict(B=slice(0, 1), A=slice(1, 2), J=slice(0, 2))[force]
    tons = float(known) if known else sum(sum(v[sides]) for d, v in city['days'].items() if n <= d <= n+int(days))
    parts = events[event]
    raids.append([n, int(days), force, cities.index(city), parts[1:3], parts[3:5], parts[5], parts[6], list(map(float, start.split())),
                  round(tons), int(planes or 0), dead, event]+([proof] if proof else []))
    print(when, force, name, round(tons), 't', planes, 'aircraft')

kept, index = [], {}
for i, city in enumerate(cities):
    raf, us = (sum(v[k] for v in city['days'].values()) for k in (0, 1))
    if raf+us < 60 and not any(r[3] == i for r in raids):
        continue
    index[i] = len(kept)
    kept.append([[city['english'], city['name']], *city['at'], round(city['people']/1000), city['share'], city['inner'], city['exact'], round(raf), round(us),
                 sum(v[0]+v[1] >= 20 for v in city['days'].values()), grown(city)])
for raid in raids:
    raid[3] = index[raid[3]]
out = root/'public/bombing'
out.mkdir(exist_ok=True)
(out/'map.json').write_text(json.dumps(dict(cities=kept, raids=raids, months=[[m, round(a), round(b)] for m, (a, b) in sorted(total.items())]),
                                       ensure_ascii=False, separators=(',', ':'))+'\n')
print(len(kept), 'towns;', 'all of Germany', [round(sum(v[k] for v in total.values())) for k in (0, 1)])
if '-v' in sys.argv:
    print(sorted(lost.items(), key=lambda x: -x[1])[:60])
    for c in kept[:60]:
        print(c[0][1], c[3:10], c[10][-1])
