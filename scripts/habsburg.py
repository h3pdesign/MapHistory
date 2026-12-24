"""Build the lands of the Habsburgs in twenty-one stages from 1265 to 1914, and the towns of their map.

Usage: python3 scripts/habsburg.py SOURCES   (needs NumPy and Shapely 2.1, takes a few minutes; years of stages after SOURCES build only these)

SOURCES holds the same files as for scripts/prussia.py, whose functions fit, round and write the borders:
Cliopatria (stages before 1805), HistoGIS (from 1815) and Natural Earth. The stage of 1812 comes from public/napoleon.
Cliopatria draws the Habsburg lands as one or two areas. The lands of the Bohemian and the Hungarian crown are cut out
of them along the borders that both kingdoms had before 1526. From 1815 every crown land has its own border.
Writes public/habsburg, described in src/realmsMap.js.
"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import unary_union
import prussia as base
from prussia import feature_list, parts, solid, source

base.out = out = base.root / 'public/habsburg'
out.mkdir(exist_ok=True)
base.window, base.core = window, core = box(-12, 34, 33, 58.5), box(-10, 35.5, 28.5, 55)

# 0 Austrian lands, 1 Spain and the lands of its kings, 2 Bohemian crown, 3 Hungarian crown, 4 other lands of the Austrian line,
# 5 not used, 6 to 11 neighbours.
OWN = 5
tints = ['#c9503c', '#d9a441', '#8a6bb0', '#5b9467', '#c98a9b', '#b9c6cf', '#d9cfa4', '#c7c795', '#cdbf9f', '#d8b9a0', '#c4b8a8', '#bcc4a6']
key = [[0, 'Austrian lands', 'Österreichische Länder'], [1, 'Spain and the lands of its kings', 'Spanien und Länder seiner Könige'],
       [2, 'Lands of the Bohemian crown', 'Länder der böhmischen Krone'], [3, 'Lands of the Hungarian crown', 'Länder der ungarischen Krone'],
       [4, 'Burgundy, Netherlands, Italy, Galicia and others', 'Burgund, Niederlande, Italien, Galizien und andere']]

# Year of the borders, first and last year of the stage and its name.
stages = [(int(a), int(b), int(c), en, de) for a, b, c, en, de in (row.split('|') for row in '''1265|1020|1277|Counts from the Aargau|Grafen aus dem Aargau
1290|1278|1362|Austria and Styria|Österreich und Steiermark
1400|1363|1476|Tyrol, Carinthia and Trieste|Tirol, Kärnten und Triest
1500|1477|1515|Maximilian and Burgundy|Maximilian und Burgund
1524|1516|1525|Charles V|Karl V.
1550|1526|1555|Bohemia and Hungary|Böhmen und Ungarn
1590|1556|1647|Two lines, Madrid and Vienna|Zwei Linien, Madrid und Wien
1680|1648|1698|After the Peace of Westphalia|Nach dem Westfälischen Frieden
1700|1699|1700|Hungary won back|Ungarn zurückerobert
1710|1701|1713|War of the Spanish Succession|Spanischer Erbfolgekrieg
1715|1714|1717|The Spanish inheritance|Das spanische Erbe
1725|1718|1734|The greatest extent|Größte Ausdehnung
1738|1735|1739|Naples and Sicily lost|Verlust von Neapel und Sizilien
1760|1740|1771|Maria Theresa without Silesia|Maria Theresia ohne Schlesien
1785|1772|1796|Galicia and Bukovina|Galizien und Bukowina
1799|1797|1804|Venice for the Netherlands|Venedig statt der Niederlande
1812|1805|1814|Defeated by Napoleon|Von Napoleon besiegt
1850|1815|1858|Austrian Empire|Kaisertum Österreich
1865|1859|1866|Lombardy lost|Verlust der Lombardei
1900|1867|1907|Austria-Hungary|Österreich-Ungarn
1914|1908|1918|Bosnia annexed, the last years|Bosnien annektiert, die letzten Jahre'''.split('\n'))]

base.names.update({a: (b, c) for a, b, c in (row.split('|') for row in '''Crown of Castile|Castile|Kastilien
Crown of Aragon|Aragon|Aragonien
Kingdom of Portugal|Portugal|Portugal
Kingdom of Spain|Spain|Spanien
Kingdom of Prussia|Prussia|Preußen
Brandenburg-Prussia|Brandenburg-Prussia|Brandenburg-Preußen
Electorate of Brandenburg|Brandenburg|Brandenburg
Emirate of Granada|Granada|Granada
Kingdom of Naples|Naples|Neapel
Kingdom of Sicily|Sicily|Sizilien
Kingdom of England|England|England
Kingdom of Great Britain|Great Britain|Großbritannien
Republic of Venice|Venice|Venedig
Republic of Genoa|Genoa|Genua
Republic of Florence|Florence|Florenz
Grand Duchy of Tuscany|Tuscany|Toskana
Papal States|Papal States|Kirchenstaat
Duchy of Milan|Milan|Mailand
County of Savoy|Savoy|Savoyen
Duchy of Savoy|Savoy|Savoyen
House of Savoy|Savoy|Savoyen
Kingdom of Sardinia|Sardinia-Piedmont|Sardinien-Piemont
Principality of Wallachia|Wallachia|Walachei
Kingdom of Serbia|Serbia|Serbien
Moravian Serbia|Serbia|Serbien
Kingdom of Bosnia|Bosnia|Bosnien
Second Bulgarian Empire|Bulgaria|Bulgarien
Eastern Hungarian Kingdom|Transylvania|Siebenbürgen
Cisalpine Republic|Cisalpine Republic|Cisalpinische Republik
Helvetic Republic|Helvetic Republic|Helvetische Republik
Revolutionary Roman Republic|Roman Republic|Römische Republik
Sharifian Empire||
Napoli|Two Sicilies|Beide Sizilien
Regno delle Due Sicilie|Two Sicilies|Beide Sizilien
Sardegna|Sardinia-Piedmont|Sardinien-Piemont
Toscana|Tuscany|Toskana
Status Pontificius|Papal States|Kirchenstaat
Modena|Modena|Modena
Parma|Parma|Parma
Italia|Italy|Italien
Devlet-i Aliyye-i Osmâniyye|Ottoman Empire|Osmanisches Reich
Vasílio tis Elládos|Greece|Griechenland
Srbija|Serbia|Serbien
Crna Gora|Montenegro|Montenegro
România|Romania|Rumänien
Balgarija|Bulgaria|Bulgarien
Shqipëri|Albania|Albanien
España|Spain|Spanien
Portugal|Portugal|Portugal
Preußen|Prussia|Preußen
United Kingdom of Great Britain and Ireland|United Kingdom|Vereinigtes Königreich
Deutsches Reich|German Empire|Deutsches Reich'''.split('\n'))})

# Crown lands of HistoGIS from 1815: name there, tint.
crowns = dict(Böhmen=2, Mähren=2, schlesien=2, Ungarn=3, Kroatien=3, Siebenbürgen=3, Militärgrenze=3, Serbien=3, Slawonien=3, Fiume=3,
              Galizien=4, Bukowina=4, Lombard=4, Venet=4, Dalmatien=4, Bosni=4)
# Names of lands with the first and last year in which they are shown.
base.lands = [row.split('|') for row in '''1020 1362|Aargau|Aargau|8.2,47.4
1020 1647|Sundgau|Sundgau|7.25,47.6
1278 1918|Styria|Steiermark|15,47.3
1335 1918|Carinthia|Kärnten|13.9,46.75
1335 1804|Carniola|Krain|14.6,45.95
1363 1804|Tyrol|Tirol|11.4,47.2
1368 1804|Breisgau|Breisgau|7.95,47.95
1278 1918|Austria|Österreich|15.6,48.35
1477 1555|Netherlands|Niederlande|4.9,51.9
1477 1677|Franche-Comté|Freigrafschaft|6.1,47.1
1516 1713|Castile|Kastilien|-4,41.4
1516 1713|Aragon|Aragonien|-0.6,41.6
1516 1713|Catalonia|Katalonien|1.6,41.8
1516 1713|Andalusia|Andalusien|-4.8,37.4
1526 1804|Moravia|Mähren|16.8,49.3
1526 1740|Silesia|Schlesien|17,51
1526 1804|Croatia|Kroatien|16,45.6
1742 1918|Austrian Silesia|Österreichisch-Schlesien|17.7,49.95
1699 1804|Slavonia|Slawonien|17.9,45.45
1699 1804|Transylvania|Siebenbürgen|24.4,46.5
1718 1804|Banat|Banat|21.3,45.6
1718 1739|Serbia|Serbien|20.7,44.2
1718 1739|Lesser Wallachia|Kleine Walachei|23.7,44.6
1772 1804|Galicia|Galizien|23.6,49.5
1775 1918|Bukovina|Bukowina|25.7,47.95
1797 1804|Venetia|Venetien|12,45.75
1797 1804|Dalmatia|Dalmatien|16.3,43.85
1815 1918|Bohemia|Böhmen|14.6,49.8
1815 1918|Moravia|Mähren|16.8,49.3
1815 1918|Galicia|Galizien|23.6,49.5
1815 1918|Tyrol|Tirol|11.4,47
1815 1918|Salzburg|Salzburg|13.2,47.4
1815 1918|Carniola|Krain|14.6,45.95
1815 1918|Dalmatia|Dalmatien|16.3,43.85
1815 1858|Lombardy|Lombardei|9.8,45.6
1815 1866|Venetia|Venetien|12,45.75
1815 1918|Hungary|Ungarn|19.6,47.1
1815 1918|Croatia-Slavonia|Kroatien-Slawonien|16.6,45.5
1815 1866|Transylvania|Siebenbürgen|24.4,46.5
1815 1880|Military Frontier|Militärgrenze|20.9,44.95
1849 1860|Banat and Vojvodina|Banat und Woiwodschaft|20.6,45.7
1878 1918|Bosnia and Herzegovina|Bosnien und Herzegowina|17.8,44.2'''.split('\n')]
# Rank, position, English and German name, kind, first year on the map if it was founded later.
towns = [row.split('|') for row in '''0|16.373,48.208|Vienna|Wien|c|
0|14.421,50.087|Prague|Prag|c|
0|19.04,47.498|Budapest|Budapest|c|1873
0|-3.704,40.417|Madrid|Madrid|c|
0|4.352,50.847|Brussels|Brüssel|c|
0|2.352,48.857|Paris|Paris|c|
0|28.977,41.009|Constantinople|Konstantinopel|c|
0|12.483,41.893|Rome|Rom|c|
0|13.405,52.517|Berlin|Berlin|c|1237
0|-9.139,38.714|Lisbon|Lissabon|c|
0|8.18,47.463|Habsburg|Habsburg|f|
1|19.035,47.497|Buda|Ofen (Buda)|f|1247
1|17.107,48.143|Pressburg|Pressburg|c|
1|15.439,47.071|Graz|Graz|c|
1|11.394,47.268|Innsbruck|Innsbruck|c|
1|13.045,47.8|Salzburg|Salzburg|c|
1|14.286,48.306|Linz|Linz|c|
1|13.77,45.65|Trieste|Triest|c|
1|14.506,46.051|Ljubljana|Laibach|c|
1|15.978,45.815|Zagreb|Agram|c|
1|16.608,49.195|Brno|Brünn|f|
1|17.25,49.594|Olomouc|Olmütz|f|
1|17.032,51.11|Wrocław|Breslau|c|
1|19.94,50.061|Kraków|Krakau|c|
1|24.03,49.842|Lviv|Lemberg|c|1256
1|25.935,48.292|Chernivtsi|Czernowitz|c|1408
1|20.457,44.823|Belgrade|Belgrad|f|
1|21.226,45.757|Timișoara|Temeswar|f|
1|23.59,46.77|Cluj|Klausenburg|c|
1|24.152,45.797|Sibiu|Hermannstadt|c|
1|18.431,43.859|Sarajevo|Sarajevo|c|1462
1|9.19,45.464|Milan|Mailand|c|
1|12.336,45.437|Venice|Venedig|c|
1|11.256,43.77|Florence|Florenz|c|
1|14.268,40.852|Naples|Neapel|c|
1|13.362,38.116|Palermo|Palermo|c|
1|-4.024,39.857|Toledo|Toledo|c|
1|-4.724,41.652|Valladolid|Valladolid|c|
1|-5.984,37.389|Seville|Sevilla|c|
1|2.177,41.383|Barcelona|Barcelona|c|
1|4.4,51.221|Antwerp|Antwerpen|c|
1|3.725,51.054|Ghent|Gent|c|
1|4.904,52.373|Amsterdam|Amsterdam|c|1275
1|8.542,47.372|Zurich|Zürich|c|
1|7.852,47.995|Freiburg|Freiburg|c|1120
1|8.682,50.111|Frankfurt|Frankfurt|c|
1|10.898,48.369|Augsburg|Augsburg|c|
1|11.575,48.137|Munich|München|c|1158
1|12.097,49.02|Regensburg|Regensburg|c|
1|13.738,51.051|Dresden|Dresden|c|
1|21.012,52.23|Warsaw|Warschau|c|
1|18.93,47.0|Kecskemét|Kecskemét|c|
2|16.325,48.292|Klosterneuburg|Klosterneuburg|c|
2|16.245,47.814|Wiener Neustadt|Wiener Neustadt|f|1194
2|15.628,48.204|Sankt Pölten|Sankt Pölten|c|
2|14.421,48.042|Steyr|Steyr|c|
2|14.026,48.16|Wels|Wels|c|
2|13.623,47.711|Bad Ischl|Bad Ischl|c|
2|14.308,46.624|Klagenfurt|Klagenfurt|f|1250
2|13.85,46.615|Villach|Villach|c|
2|15.645,46.557|Maribor|Marburg|c|
2|11.121,46.067|Trento|Trient|c|
2|11.355,46.498|Bolzano|Bozen|c|
2|9.747,47.503|Bregenz|Bregenz|c|
2|13.62,45.941|Gorizia|Görz|c|
2|14.442,45.327|Rijeka|Fiume|c|
2|13.847,44.867|Pula|Pola|f|
2|14.905,44.99|Senj|Zengg|f|
2|15.548,45.487|Karlovac|Karlstadt|f|1579
2|15.231,44.119|Zadar|Zara|c|
2|16.44,43.508|Split|Spalato|c|
2|18.11,42.641|Dubrovnik|Ragusa|c|
2|18.695,45.554|Osijek|Esseg|f|
2|19.863,45.252|Petrovaradin|Peterwardein|f|
2|20.64,44.871|Pančevo|Pantschowa|f|
2|18.233,46.076|Pécs|Fünfkirchen|c|
2|17.634,47.687|Győr|Raab|f|
2|18.128,47.763|Komárom|Komorn|f|
2|18.74,47.793|Esztergom|Gran|f|
2|16.542,47.388|Kőszeg|Güns|f|
2|16.584,47.685|Sopron|Ödenburg|c|
2|20.377,47.9|Eger|Erlau|f|
2|21.625,47.532|Debrecen|Debrezin|c|
2|20.148,46.253|Szeged|Szegedin|c|
2|21.317,46.176|Arad|Arad|f|
2|17.833,46.05|Szigetvár|Szigetvár|f|
2|21.261,48.721|Košice|Kaschau|c|
2|19.146,48.736|Banská Bystrica|Neusohl|c|1255
2|18.893,48.459|Banská Štiavnica|Schemnitz|c|
2|21.92,47.05|Oradea|Großwardein|f|
2|25.59,45.642|Brașov|Kronstadt|c|
2|23.572,46.067|Alba Iulia|Karlsburg|f|
2|13.377,49.747|Plzeň|Pilsen|c|1295
2|14.475,48.975|České Budějovice|Budweis|c|1265
2|14.315,48.811|Český Krumlov|Krumau|c|
2|12.373,50.08|Cheb|Eger (Bohemia)|c|
2|12.871,50.232|Karlovy Vary|Karlsbad|c|1370
2|15.833,50.209|Hradec Králové|Königgrätz|f|
2|15.057,50.767|Liberec|Reichenberg|c|1352
2|16.638,48.806|Mikulov|Nikolsburg|c|
2|17.9,49.938|Opava|Troppau|c|
2|18.627,49.75|Cieszyn|Teschen|c|
2|22.77,49.784|Przemyśl|Przemyśl|f|
2|20.985,50.013|Tarnów|Tarnau|c|
2|24.711,48.922|Ivano-Frankivsk|Stanislau|c|1662
2|17.191,44.772|Banja Luka|Banja Luka|c|
2|17.808,43.343|Mostar|Mostar|c|1452
2|10.791,45.156|Mantua|Mantua|f|
2|10.992,45.438|Verona|Verona|f|
2|10.215,45.539|Brescia|Brescia|c|
2|11.876,45.408|Padua|Padua|c|
2|10.69,45.44|Peschiera|Peschiera|f|
2|11.309,45.192|Legnago|Legnago|f|
2|9.158,45.186|Pavia|Pavia|c|
2|15.554,38.194|Messina|Messina|c|
2|9.111,39.215|Cagliari|Cagliari|c|
2|6.024,47.238|Besançon|Besançon|c|
2|5.041,47.322|Dijon|Dijon|c|
2|4.701,50.88|Leuven|Löwen|c|
2|4.478,51.028|Mechelen|Mecheln|c|
2|3.225,51.209|Bruges|Brügge|c|
2|6.133,49.611|Luxembourg|Luxemburg|f|
2|2.777,50.291|Arras|Arras|c|
2|3.064,50.637|Lille|Lille|c|
2|9.176,47.66|Konstanz|Konstanz|c|
2|7.58,48.033|Breisach|Breisach|f|
2|7.808,47.553|Rheinfelden|Rheinfelden|f|
2|8.306,47.05|Lucerne|Luzern|c|
2|8.724,47.499|Winterthur|Winterthur|c|
2|8.218,47.48|Brugg|Brugg|c|
2|-0.889,41.649|Zaragoza|Saragossa|c|
2|-0.376,39.47|Valencia|Valencia|c|
2|-3.599,37.177|Granada|Granada|c|
2|-6.293,36.527|Cádiz|Cádiz|f|
2|-4.148,40.589|El Escorial|El Escorial|c|1563
2|-5.739,40.114|Yuste|Yuste|c|1408
2|-8.411,43.362|A Coruña|La Coruña|c|
2|-3.804,43.462|Santander|Santander|c|'''.split('\n') if 'Kecskem' not in row]

spain = [box(-11, 35, 4.6, 44.3), box(8, 35.9, 18.7, 43.05)] # Iberia with the Balearics, Sardinia, Sicily and Naples
low, comte, milan = box(1.5, 49, 7.6, 54), box(5, 46, 7.2, 48.1), box(7.9, 43.7, 10.5, 46.6) | box(10.4, 44.2, 11.7, 45.75)

# Northern Serbia with Belgrade and Lesser Wallachia, Austrian from 1718 to 1739, south of the Sava, the Danube and the mountains.
danube = Polygon([(18.9, 44.85), (20.4, 44.82), (21, 44.75), (21.4, 44.8), (22, 44.5), (22.4, 44.7), (22.6, 44.55), (23, 45.3), (24.8, 45.5), (24.8, 43), (18.9, 43)])

def cut(area, *shapes): return solid(area & unary_union(shapes))
def early(states, year, crown):
    """Rows of a stage before 1805 as [area, English name, German name, place of the name, tint]."""
    names = ['House of Habsburg', 'Habsburg Monarchy', 'Austrian Empire'] + (['Kingdom of Spain', 'Iberian Union', 'Spanish Empire'] if 1516 <= year <= 1700 else [])
    whole = solid(unary_union([states.pop(n) for n in names if n in states]))
    rows = []
    def take(en, de, tint, where, *shapes):
        nonlocal whole
        area = cut(whole, *shapes)
        if area.is_empty: return
        whole = solid(whole - area)
        rows.append([area, en, de, where, tint])
    if year <= 1700: # up to then Spain and its lands
        if year >= 1516:
            africa = box(-13, 33, 12, 36.9) - box(-9.6, 35.95, -1.8, 38) - box(-2, 36.5, 0, 38)
            whole = solid(whole - africa)
            if year == 1590: take('Portugal', 'Portugal', 1, (-8.1, 39.6), box(-10, 36.5, -6, 42.2) - spanish)
            take('Spain', 'Spanien', 1, (-3.9, 40.2), spain[0])
            take('Sardinia', 'Sardinien', 1, (9, 40.1), box(7.9, 38.7, 10, 41.35))
            take('Sicily', 'Sizilien', 1, (14.2, 37.5), box(11.8, 36.5, 15.63, 38.4))
            take('Naples', 'Neapel', 1, (15.6, 40.75), spain[1])
            take('Milan', 'Mailand', 1, (9.4, 45.3), milan - austria.buffer(.1))
        tint, label = (1, ('Spanish Netherlands', 'Spanische Niederlande')) if year >= 1556 else (1 if year >= 1516 else 4, ('Burgundian Netherlands', 'Burgundische Niederlande'))
        if year >= 1477:
            take(*label, tint, (4.8, 50.7), low)
            take('', '', tint, (6.1, 47.1), comte - austria.buffer(.05))
    else:
        take('Austrian Netherlands', 'Österreichische Niederlande', 4, (4.7, 50.5), low)
        take('Naples', 'Neapel', 4, (15.6, 40.75), box(13, 37.9, 18.7, 42.9) - box(13, 37, 15.63, 38.4) - box(15.5, 42.3, 19, 43))
        take('Sicily', 'Sizilien', 4, (14.2, 37.5), box(11.8, 36.5, 15.63, 38.4))
        take('Sardinia', 'Sardinien', 4, (9, 40.1), box(7.9, 38.7, 10, 41.35))
        take('Milan', 'Mailand', 4, (9.6, 45.2), milan - austria.buffer(.1))
        if year > 1737: take('Tuscany', 'Toskana', 4, (11.2, 43.4), box(9.6, 42.2, 12.4, 44.2))
    if year >= 1526:
        take('Bohemia', 'Böhmen', 2, (14.6, 49.75), crown['Kingdom of Bohemia'].buffer(.12) - austria - crown['Kingdom of Hungary'])
        if year in (1725, 1738): take('', '', 4, (0, 0), danube)
        take('Hungary', 'Ungarn', 3, (18.4, 48.1) if year < 1687 else (19.6, 47.2), crown['Kingdom of Hungary'].buffer(.12) - austria)
        if year >= 1772: take('Galicia', 'Galizien', 4, (23, 49.6), box(18.9, 47.2, 27.5, 54))
        if year >= 1797:
            take('Venetia', 'Venetien', 4, (12, 45.75), box(10.6, 44.8, 13.75, 46.7) - austria)
            take('Dalmatia', 'Dalmatien', 4, (16.2, 43.9), box(14, 42, 19.3, 45.3) - austria)
        take('', '', 4, (0, 0), box(17, 42, 27, 46))
    # Small lands far from Austria, such as the Charolais and the Spanish harbours in Tuscany.
    if year >= 1477: take('', '', 1 if 1516 <= year <= 1700 else 4, (0, 0), window - austria.buffer(.4) - box(9, 45.7, 13, 47.6))
    en, de = ('Habsburg lands', 'Habsburgische Länder') if year < 1278 else ('Austria', 'Österreich')
    rows.append([whole, en, de, (8.2, 47.4) if year < 1278 else (14.6, 47.6), 0])
    for name in sorted(states):
        if states[name].intersects(core): rows.append([states[name], *base.names.get(name, ('', '')), None, 10 if 'Prussia' in name else 6 + sum(map(ord, name)) % 6])
    return rows

def late(year):
    """Rows of a stage from 1815, with every crown land."""
    day = {1850: '1850-11-01', 1865: '1865-06-01', 1900: '1900-11-01', 1914: '1914-01-01'}[year]
    own, others = [], []
    for file in (source / 'histogis').glob('*.geojson'):
        data = json.load(open(file)); about = data['properties']; name, where = about['name'], about['source_name']
        if not about['start_date'] <= day <= about['end_date']: continue
        ours = 'Crownlands' in where
        if not ours and not where.startswith(('Europe Stateborders', 'German States Stateborders' if year < 1870 else 'German Empire Stateborders')): continue
        if name in ('Österreich', 'Österreich-Ungarn', 'Bodensee', 'Norddeutscher Bund', 'Deutscher Bund'): continue
        area = shapely.make_valid(shape(data['geometry']))
        if not area.intersects(core): continue
        area = solid(solid(area).simplify(.002)) & window
        if ours or name == 'Bosna i Hercegovina':
            tint = 4 if name == 'Bosna i Hercegovina' else next((t for w, t in crowns.items() if w in name), 0)
            own.append([area, tint])
        else: others.append([area, *base.names.get(name, ('', '')), None, 6 + sum(map(ord, name)) % 6])
    label = {0: ('Austrian Empire', 'Kaisertum Österreich') if year < 1867 else ('Austria-Hungary', 'Österreich-Ungarn')}
    return [[area, *label.get(tint, ('', '')), (15.3, 47.75), tint] for area, tint in own] + others

def around1812():
    rows = []
    for area, (kind, en, de, x, y, *_) in base.drawn('napoleon', lambda n, head: str(n)).values():
        if area.intersects(core): rows.append([area, en, de, (x, y), 0 if en in ('Austria', 'Austrian Empire') else 6 + sum(map(ord, en)) % 6])
    assert any(r[4] == 0 for r in rows), [r[1] for r in rows]
    # The same crowns as in 1850. Galicia and what remains is left over.
    first = [r for r in rows if r[4] == 0]
    whole = solid(unary_union([r[0] for r in first]))
    split = []
    for en, de, tint, where, area in (('Bohemia', 'Böhmen', 2, (14.6, 49.75), kingdoms['Kingdom of Bohemia'].buffer(.12) - austria - kingdoms['Kingdom of Hungary']), ('Hungary', 'Ungarn', 3, (19.6, 47.2), kingdoms['Kingdom of Hungary'].buffer(.12) - austria), ('Galicia', 'Galizien', 4, (23, 49.6), box(18.9, 47.2, 27.5, 54))):
        part = solid(whole & area); whole = solid(whole - part)
        split.append([part, en, de, where, tint])
    split.append([whole, 'Austrian Empire', 'Kaisertum Österreich', (14.8, 47.9), 0])
    return split + [r for r in rows if r[4] != 0]

if __name__ == '__main__':
    years = [s[0] for s in stages]
    states, before = {}, {}
    for f in feature_list('cliopatria'):
        about = f['properties']
        if about['Type'] != 'POLITY' or about['Name'][0] == '(': continue
        for year in [y for y in years if y < 1805]+[1511]:
            if about['FromYear'] <= year <= about['ToYear']:
                area = shape(f['geometry'])
                if area.intersects(core): states.setdefault(year, {})[about['Name']] = solid(area) & window
    # Under its Polish kings Saxony is missing in the source.
    for year in (1715, 1725, 1738):
        states[year]['Electorate of Saxony'] = states[1760].get('Electorate of Saxony', states[1680]['Electorate of Saxony'])
        states[year]['Polish-Lithuanian Commonwealth'] -= states[year]['Electorate of Saxony'].buffer(.1)
    if 'Electorate of Saxony' not in states[1760]:
        states[1760]['Electorate of Saxony'] = states[1725]['Electorate of Saxony']
        states[1760]['Polish-Lithuanian Commonwealth'] -= states[1760]['Electorate of Saxony'].buffer(.1)
    # The source leaves out the old lands on the Aare in 1290, and keeps a Duchy of Milan in 1799.
    states[1290]['House of Habsburg'] = solid(states[1290]['House of Habsburg'] | states[1265]['House of Habsburg'])
    if 'Duchy of Milan' in states[1799]: states[1799]['Cisalpine Republic'] = solid(states[1799]['Cisalpine Republic'] | states[1799].pop('Duchy of Milan'))
    # The Emperor held Naples from 1707 and Sardinia from 1708. The source gives them to Spain until 1713.
    south = states[1710]['Kingdom of Spain'] & (box(13, 37.9, 18.7, 42.9) - box(13, 37, 15.63, 38.4) | box(7.9, 38.7, 10, 41.35))
    states[1710]['Kingdom of Spain'] = solid(states[1710]['Kingdom of Spain'] - south)
    states[1710]['Habsburg Monarchy'] = solid(states[1710]['Habsburg Monarchy'] | south)
    spanish = states[1550]['Kingdom of Spain'].buffer(.05)
    kingdoms = states.pop(1511)
    austria = solid(states[1500]['House of Habsburg'])
    lakes = unary_union([shape(f['geometry']).buffer(0) for f in feature_list('ne_10m_lakes') if f['properties']['scalerank'] <= 2]) & window
    land = unary_union([shape(f['geometry']).buffer(0) & window for f in feature_list('ne_10m_land')])
    land = unary_union([p for p in parts(land) if p.area > 4e-4]) - lakes
    chosen = [s for s in stages if not sys.argv[2:] or str(s[0]) in sys.argv[2:]]
    with ProcessPoolExecutor(4, mp_context=get_context('fork')) as pool:
        jobs = [(*s, None) for s in chosen]
        rows = [pool.submit(late, s[0]) if s[0] > 1812 else pool.submit(around1812) if s[0] == 1812 else pool.submit(early, states[s[0]], s[0], kingdoms) for s in chosen]
        rows = [r.result() for r in rows]
        for line in pool.map(base.build, [(job, r, None, land) for job, r in zip(jobs, rows)]): print(*line, flush=True)
    base.write('map', dict(tints=tints, key=key, usual=1914, own=OWN, stages=[list(s) for s in stages],
        places=[[int(rank), *map(float, at.split(',')), en, de, kind, int(since or 0)] for rank, at, en, de, kind, since in towns]))
    for file in sorted(out.glob('*.json')): print(file.name, file.stat().st_size // 1024, 'KB')
