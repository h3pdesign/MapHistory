"""Borders of Europe for more years of the medieval and Renaissance maps: python3 scripts/stages.py SOURCES/fine [YEAR ...]

public/medieval and public/renaissance show Europe in 1400 and 1494. In the view of all maps they fill the land that no other
map leads in, see src/cover.js, so there they need the borders of the visible years. This script writes a file with the
realms and borders of each year in STAGES, such as public/medieval/1310.json, and 1310-detail.json for close views, and
their years as "stages" into map.json. Run it after medieval.py and renaissance.py. It takes their names of realms and
colours, those of empires.py, and NAMES. Realms without a name there stay unnamed.
"""
import ast, collections, json, sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path

import shapely
from shapely.geometry import box, shape

from realms import build, pack, parts, rings

root = Path(__file__).resolve().parents[1]
STAGES = {'medieval': [1115, 1145, 1175, 1205, 1235, 1270, 1310, 1333, 1355, 1375, 1422, 1444, 1465], 'renaissance': [1517, 1530, 1550, 1575]}
OWN = {'medieval': 1400, 'renaissance': 1494}
WINDOW = box(-25, 33.8, 60, 71.4)
NAMES = """Electorate of Trier|Trier|Trier
Principality of Mingrelia|Mingrelia|Mingrelien
County of Maine|Maine|Maine
Duchy of Luxembourg|Luxembourg|Luxemburg
Duchy of Głogów|Glogau|Glogau
House of Wittelsbach|Wittelsbach|Wittelsbach
Republic of Pisa|Pisa|Pisa
Ahi Republic|Ahis of Ankara|Achis von Ankara
County of Holland|Holland|Holland
House of Ascania|Wettin lands|Wettinische Länder
Kartids|Kartids|Kartiden
Blue Horde|Golden Horde|Goldene Horde
White Horde|White Horde|Weiße Horde
Ilkhanate|Ilkhanate|Ilchanat
Denmark-Norway|Denmark–Norway|Dänemark-Norwegen
Kingdom of Spain|Spain|Spanien
Spanish Empire|Spain|Spanien
Kazakh Khanate|Kazakhs|Kasachen
Khanate of Sibir|Sibir|Sibir
Sarbadars|Sarbadars|Sarbadaren
Muzaffarids|Muzaffarids|Muzaffariden
Principality of Vladimir-Suzdal|Vladimir|Wladimir
Kingdom of Galicia-Volhynia|Galicia–Volhynia|Galizien-Wolhynien
Principality of Minsk|Minsk|Minsk
Principality of Pinsk|Pinsk|Pinsk
Principality of Turov|Turov|Turow
Principality of Beloozero|Beloozero|Beloosero
Nizhny Novgorod|Nizhny Novgorod|Nischni Nowgorod
Duchy of Masovia|Masovia|Masowien
Duchy of Prussia|Prussia|Preußen
Wattasid Dynasty|Wattasids|Wattasiden
Saadi Sultanate|Saadis|Saadier
Khanate of Khiva|Khiva|Chiwa
House of Savoy|Savoy|Savoyen
Grand Duchy of Tuscany|Tuscany|Toskana
County of Flanders|Flanders|Flandern
County of Anjou|Anjou|Anjou
Free County of Burgundy|Free County of Burgundy|Freigrafschaft Burgund
Dauphiné|Dauphiné|Dauphiné
Kingdom of Arles|Provence|Provence
Kingdom of Majorca|Majorca|Mallorca
Kingdom of Syrmia|Syrmia|Syrmien
Beylik of Sinop|Sinop|Sinop
Eshrefids|Eshrefids|Eschrefoğulları
Mongol Empire|Mongol Empire|Mongolenreich
Holy Roman Empire|Holy Roman Empire|Heiliges Römisches Reich
House of Hohenstaufen|Hohenstaufen lands|Lande der Staufer
Kievan Rus'|Rus’|Rus
Principality of Kiev|Kiev|Kiew
Principality of Volhynia|Volhynia|Wolhynien
Principality of Halych|Halych|Halytsch
Kingdom of Galicia|Halych|Halytsch
Principality of Galicia-Volhynia|Galicia–Volhynia|Galizien-Wolhynien
Halych-Volhynia occupation|Galicia–Volhynia|Galizien-Wolhynien
Principality of Peremyshl|Peremyshl|Peremyschl
Principality of Terebovlia|Terebovlia|Terebowlja
Principality of Chernigov|Chernigov|Tschernigow
Principality of Pereyaslavl|Pereyaslavl|Perejaslawl
Principality of Rostov-Suzdal|Rostov–Suzdal|Rostow-Susdal
Principality of Ryazan|Ryazan|Rjasan
Principality of Turov and Pinsk|Turov|Turow
Principality of Vitebsk|Vitebsk|Witebsk
Principality of Polotsky|Polotsk|Polozk
Principality of Drutsk|Drutsk|Druzk
Principality of Jersika|Jersika|Gerzika
Livonian Brothers of the Sword|Brothers of the Sword|Schwertbrüderorden
Duchy of Silesia|Silesia|Schlesien
Duchy of Greater Poland|Greater Poland|Großpolen
Duchy of Sandomierz|Sandomierz|Sandomir
Duchy of Wrocław|Breslau|Breslau
Duchy of Opole|Oppeln|Oppeln
Duchy of Pomerania|Pomerania|Pommern
Duchy of Styria|Styria|Steiermark
Khwarezmid Dynasty|Khwarazm|Choresmien
Abbasid Caliphate|Abbasids|Abbasiden
Volga Bulgaria|Volga Bulgars|Wolgabulgaren
Zirid Dynasty|Zirids|Ziriden
Angevin Empire|Angevin lands|Angevinisches Reich
Angevins|Anjou|Anjou
Norman England|England|England
Kingdom of Alba|Scotland|Schottland
Kingdom of the Isles|Kingdom of the Isles|Königreich der Inseln
Kingdom of Gwynedd|Gwynedd|Gwynedd
Viking settlements|Norse settlements|Nordische Siedlungen
Icelandic Commonwealth|Iceland|Island
Jaemtland|Jämtland|Jämtland
Kingdom of Castile|Castile|Kastilien
Kingdom of León|León|León
Kingdom of Aragon|Aragon|Aragonien
County of Barcelona|Barcelona|Barcelona
County of Portugal|Portugal|Portugal
Taifa of Murcia|Murcia|Murcia
County of Toulouse|Toulouse|Toulouse
County of Champagne|Champagne|Champagne
County of Poitou|Poitou|Poitou
County of Vermandois|Vermandois|Vermandois
County of Edessa|Edessa|Edessa
Kingdom of Duklja|Duklja|Duklja"""

def text(script, name):
    """A text in quotes that a script sets as name, without running the script."""
    for node in ast.parse((root / 'scripts' / script).read_text()).body:
        if isinstance(node, ast.Assign) and node.targets[0].id == name: return node.value.value.strip().splitlines()
def labels(folder):
    known = {}
    for lines in (text('empires.py', 'NAMES'), text('renaissance.py', 'realms'), text('medieval.py', 'realms'), text(folder + '.py', 'realms'), NAMES.splitlines()):
        for name, en, de, *_ in (l.split('|') + ['', ''] for l in lines): known[name] = en, de
    return known

def stage(job):
    folder, year = job
    known = labels(folder)
    here = [f for f in FEATURES if f['properties']['FromYear'] <= year <= f['properties']['ToYear']]
    names = {f['properties']['Name'] for f in here if f['properties']['Name'][0] != '('}
    areas, _, borders, limit = build(None, year, [[n, *known.get(n, ('', ''))] for n in sorted(names)], WINDOW, features=here, land=LAND)
    # The Genoese colonies on the Black Sea have a name of their own.
    east = box(30, 40, 45, 50)
    for i, ((name, *_), area) in enumerate(areas[:]):
        if name == 'Republic of Genoa' and area.intersects(east) and not area.within(east):
            areas[i] = areas[i][0], area - east
            areas.append(([name, 'Genoese colonies', 'Genuesische Kolonien'], area & east))
    # A realm keeps the colour of the map's own year where no neighbour has it.
    usual = {en: tint for en, _, _, _, tint, _ in json.loads((root / 'public' / folder / 'map.json').read_text())['realms'] if en}
    tint, near = {}, [a.buffer(.05, quad_segs=1) for _, a in areas]
    for i in sorted(range(len(areas)), key=lambda i: -areas[i][1].area):
        taken = collections.Counter(tint[j] for j in tint if near[i].intersects(areas[j][1]))
        want = usual.get(areas[i][0][1], i % 6)
        tint[i] = min(range(6), key=lambda c: (taken[c], (c - want) % 6))
    rows = []
    for i, ((_, en, de), area) in enumerate(areas):
        widest = max(parts(area, 'Polygon'), key=lambda p: p.area)
        spot = shapely.maximum_inscribed_circle(widest.simplify(.05), tolerance=.1).coords[0]
        rows.append([en, de or en, round(spot[0], 2), round(spot[1], 2), tint[i], rings(area, .02, 1000, .003)])
    def save(name, data): (root / 'public' / folder / name).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    save(f'{year}.json', {'realms': rows, 'borders': [[k] + pack(l.simplify(.004).coords, 1000) for k, l in borders + limit]})
    save(f'{year}-detail.json', {'realms': [rings(a, .003, 1000, .0002) for _, a in areas]})
    return folder, year, [(n, round(a.area, 1)) for (n, en, _), a in areas if not en and a.area > 1]

if __name__ == '__main__':
    source, only = Path(sys.argv[1]), [int(y) for y in sys.argv[2:]]
    jobs = [(f, y) for f in STAGES for y in STAGES[f] if not only or y in only]
    first, last = min(y for _, y in jobs), max(y for _, y in jobs)
    FEATURES = [f for f in json.load(open(source / 'cliopatria.geojson'))['features'] if f['properties']['Type'] == 'POLITY' and f['properties']['FromYear'] <= last and f['properties']['ToYear'] >= first]
    LAND = json.load(open(source / 'ne_10m_land.geojson'))['features']
    with ProcessPoolExecutor(3, mp_context=get_context('fork')) as pool:
        for folder, year, unnamed in pool.map(stage, jobs): print(folder, year, 'without a name:', unnamed, flush=True)
    for folder, years in STAGES.items():
        file = root / 'public' / folder / 'map.json'
        data = json.loads(file.read_text())
        file.write_text(json.dumps(dict(data, stages=sorted([OWN[folder], *years])), ensure_ascii=False, separators=(',', ':')) + '\n')
