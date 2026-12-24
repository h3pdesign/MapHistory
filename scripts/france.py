"""Build the map of the French Revolution, 1789 to 1799: python3 scripts/france.py SOURCES

SOURCES holds
  provinces_1789.geojson
                  https://github.com/t-fressin/atlas-ancien-regime, donnees/provinces (CC BY-SA 4.0)
  gf_bridging.csv https://doi.org/10.5281/zenodo.21797226 (CC BY 4.0), places and days of the Great Fear
  ne_10m_admin_1_states_provinces.geojson
                  https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)
Needs pyproj and Shapely 2.1. Towns come from data/france-towns.txt.

The kingdom of 1789 and its provinces come from the atlas. Everything else is put together from the provinces
and departments of today, and polygons below split them where an old border crossed them. These
polygons were drawn by hand and are accurate to some 10 to 20 km. Every piece has an owner and, in France,
a department for each date. The viewer draws the lines between pieces that differ at the date shown.
Points count from the one before, in 1/1000 of a degree (detail: 1/10000).
"""
import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

import shapely
from shapely.geometry import LineString, MultiLineString, Polygon, box, shape
from shapely.ops import linemerge

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
GRID = 1e-4
# First year of each state of the borders, and what the viewer writes about it.
DATES = [(1789, 'early 1789', 'Anfang 1789'), (1791, 'late 1791', 'Ende 1791'), (1792, 'late 1792', 'Ende 1792'), (1793, 'late 1793', 'Ende 1793'),
         (1794, 'late 1794', 'Ende 1794'), (1795, 'late 1795', 'Ende 1795'), (1796, 'late 1796', 'Ende 1796'), (1797, 'late 1797', 'Ende 1797'),
         (1798, 'late 1798', 'Ende 1798'), (1799, 'March 1799', 'März 1799')]
YEARS = [d[0] for d in DATES]
# F France, X occupied by France, 1 to 7 sister republics, A Austria, P Prussia, B Britain, R Russia, K Sardinia,
# E other states of the Empire, L Poland, H Dutch Republic, C Switzerland, V Venice, Q Papal States, G Genoa, M Naples,
# T Tuscany, N Modena, J Parma, Y Lucca, I Spain, U Portugal, D Denmark, W Sweden, O Ottoman Empire, Z others.
# Owner with its changes | country | provinces, * for the rest | department with its changes
PIECES = '''K 1792F|FRA|Savoie|1792:Mont-Blanc
K 1792F|FRA|Haute-Savoie|1792:Mont-Blanc 1798:Léman
K 1793F|FRA|Alpes-Maritimes|1793:Alpes-Maritimes
Q 1791F|FRA|Vaucluse Drôme|1791:Bouches-du-Rhône 1793:Vaucluse
Z 1791F|FRA|Pyrénées-Atlantiques|1791:Basses-Pyrénées
Z 1793F|MCO|*|1793:Alpes-Maritimes
E 1793F|FRA|Doubs Haute-Saône|1793:Haute-Saône 1797:Mont-Terrible
C 1798F|FRA|Haute-Rhin|1798:Haut-Rhin
E 1793F|FRA|Bas-Rhin|1793:Bas-Rhin
E 1793F|FRA|Vosges|1793:Vosges
A 1794X 1795F|BEL|West_Flanders|1795:Lys
A 1794X 1795F|BEL|East_Flanders|1795:Escaut
A 1794X 1795F|BEL|Antwerp|1795:Deux-Nèthes
A 1794X 1795F|BEL|Flemish_Brabant Walloon_Brabant Brussels|1795:Dyle
A 1794X 1795F|BEL|Hainaut|1795:Jemappes
A 1794X 1795F|BEL|Namur|1795:Sambre-et-Meuse
A 1794X 1795F|BEL|Luxembourg|1795:Forêts
A 1795F|LUX|*|1795:Forêts
E 1794X 1795F|BEL|Liege|1795:Ourthe
E 1794X 1795F|BEL|Limburg|1795:Meuse-Inférieure
H 1794X 1795F|NLD|Limburg|1795:Meuse-Inférieure
H 17951|NLD|*|
E|DEU|*|
P|DEU|Brandenburg Berlin|
D|DEU|Schleswig-Holstein|
A|AUT|*|
E|AUT|Salzburg|
Z|LIE|*|
A|CZE|*|
A|SVK|*|
A|HUN|*|
A|SVN|*|
A|HRV|*|
V 1797A|HRV|Istarska Zadarska Šibensko-Kninska Splitsko-Dalmatinska|
Z|HRV|Dubrovacko-Neretvanska|
O|BIH|*|
O|SRB|*|
A|SRB|Severno-Backi Zapadno-Backi Severno-Banatski Sremski Južno-Backi Srednje-Banatski Južno-Banatski|
O|MNE|*|
V 1797A|MNE|Herceg_Novi Kotor Tivat Budva|
O|KOS|*|
O|MKD|*|
O|ALB|*|
O|GRC|*|
V 1797F 1799Z|GRC|Ionioi_Nisoi|
O|BGR|*|
O|TUR|*|
O|CYP|*|
O|CYN|*|
O|SYR|*|
O|LBN|*|
O|ISR|*|
O|PSX|*|
O|JOR|*|
O 1798X|EGY|*|
O|ROU|*|
A|ROU|Satu_Mare Arad Bihor Timis Caras-Severin Maramures Cluj Bistrita-Nasaud Salaj Hunedoara Covasna Brasov Sibiu Mures Harghita Alba Suceava|
O|MDA|*|
C 17985|CHE|*|
C 17995|CHE|Graubünden|
E 1793F|CHE|Jura|1793:Mont-Terrible
Z 1798F|CHE|Genève|1798:Léman
P|CHE|Neuchâtel|
K 1799X|ITA|Aoste Verbano-Cusio-Ossola Cuneo Turin Asti Vercelli Biella Novara Alessandria|
K|ITA|Carbonia-Iglesias Sassari Nuoro Olbia-Tempio Oristrano Medio_Campidano Cagliari Ogliastra|
G 17973|ITA|Imperia Savona Genova La_Spezia|
A 1796X 17972|ITA|Varese Como Lecco Milano Monza_e_Brianza Lodi Pavia Cremona|
A 17972|ITA|Mantova|
C 17972|ITA|Sondrio|
V 17972|ITA|Bergamo Brescia|
V 1797A|ITA|Verona Vicenza Padova Rovigo Venezia Treviso Belluno Udine Pordenone|
A|ITA|Bozen Trento Gorizia Trieste|
N 17967 17972|ITA|Modena Reggio_Emilia|
N 17972|ITA|Massa-Carrara|
Q 17967 17972|ITA|Bologna Ferrara|
Q 17972|ITA|Ravenna Forlì-Cesena Rimini|
J|ITA|Parma Piacenza|
T 1799X|ITA|Grosseto Livorno Pisa Siena Arezzo Firenze Pistoia Prato|
Y 1799X|ITA|Lucca|
Q 17984|ITA|Roma Viterbo Latina Frosinone Terni Perugia Rieti Pesaro_e_Urbino Ancona Macerata Fermo Ascoli_Piceno|
M 17996|ITA|*|
M|ITA|Trapani Messina Palermo Agrigento Caltanissetta Ragusa Siracusa Catania Enna|
Z|SMR|*|
Z 1798F|MLT|*|
I|ESP|*|
Z|AND|*|
U|PRT|*|
B|GBR|*|
B|IRL|*|
B|IMN|*|
B|JEY|*|
B|GGY|*|
D|DNK|*|
D|NOR|*|
D|ISL|*|
D|FRO|*|
W|SWE|*|
W|FIN|*|
W|ALD|*|
R|RUS|*|
P|RUS|Kaliningrad|
R|EST|*|
R|LVA|*|
R|UKR|*|
R|BLR|*|
R|GEO|*|
L 1793R|BLR|Minsk City_of_Minsk|
L 1795R|BLR|Brest Grodno|
L 1795R|LTU|*|
L 1795P|LTU|Marijampoles|
P|LTU|Klaipedos|
L 1793R|UKR|Zhytomyr Vinnytsya Khmel'nyts'kyy Cherkasy|
L 1795R|UKR|Volyn Rivne|
A|UKR|L'viv Ivano-Frankivs'k Transcarpathia Chernivtsi Ternopil'|
O 1792R|UKR|Odessa|
L 1795P|POL|Masovian Podlachian|
P|POL|Warmian-Masurian Pomeranian West_Pomeranian Kuyavian-Pomeranian Lubusz Lower_Silesian Opole Silesian|
L 1793P|POL|Greater_Poland Łódź|
L 1795A|POL|Lublin Świętokrzyskie|
A|POL|Subcarpathian Lesser_Poland|'''
SKIP = {'RUS': "Amur Primor'ye Khabarovsk Yevrey Tuva Dagestan Chechnya Ingush North_Ossetia Kabardin-Balkar Karachay-Cherkess Adygey Sakhalin", 'ESP': 'Las_Palmas Santa_Cruz_de_Tenerife'}
# Owner and department for a part of the pieces from the named provinces or country.
left_bank = [(7.59, 47.5), (7.6, 48.0), (7.8, 48.5), (8.2, 48.97), (8.36, 49.1), (8.47, 49.45), (8.36, 49.75), (8.28, 50.0), (7.9, 49.97), (7.6, 50.36), (7.1, 50.73), (6.96, 50.94), (6.77, 51.22), (6.72, 51.45), (6.6, 51.66), (6.2, 51.85), (5.9, 51.9), (5, 51.9), (5, 47.5)]
SPLITS = [
    ('E 1794X 1798F', '1798:Mont-Tonnerre', 'Rheinland-Pfalz', left_bank),
    ('E 1794X 1798F', '1798:Rhin-et-Moselle', 'Rheinland-Pfalz', [(6.9, 50.7), (6.75, 50.3), (6.95, 50.05), (7.25, 49.85), (7.75, 49.72), (8.0, 49.98), (7.95, 50.0), (7.6, 50.36), (7.2, 50.7)]),
    ('E 1794X 1798F', '1798:Sarre', 'Rheinland-Pfalz', [(6.0, 50.4), (6.75, 50.4), (6.95, 50.05), (7.25, 49.85), (7.5, 49.65), (7.3, 49.35), (6.3, 49.3), (6.0, 49.6)]),
    ('A 1795F', '1795:Forêts', 'Rheinland-Pfalz', [(6.05, 50.25), (6.45, 50.2), (6.6, 49.95), (6.5, 49.75), (6.05, 49.75)]),
    ('E 1794X 1798F', '1798:Sarre', 'Saarland', [(6, 49), (8, 49), (8, 50), (6, 50)]),
    ('E 1794X 1798F', '1798:Roer', 'Nordrhein-Westfalen', left_bank),
    ('P 1794X 1798F', '1798:Roer', 'Nordrhein-Westfalen', [(5.9, 51.9), (5.9, 51.6), (6.25, 51.5), (6.5, 51.35), (6.72, 51.45), (6.6, 51.66), (6.2, 51.85)]),
    ('P', '', 'Nordrhein-Westfalen', [(6.2, 51.85), (6.6, 51.66), (6.72, 51.52), (6.95, 51.6), (6.75, 51.85), (6.3, 51.95)]),
    ('P', '', 'Nordrhein-Westfalen', [(7.1, 51.5), (7.15, 51.3), (7.5, 51.1), (7.9, 51.15), (7.85, 51.4), (8.2, 51.6), (8.1, 51.75), (7.6, 51.65)]),
    ('P', '', 'Nordrhein-Westfalen Niedersachsen', [(8.1, 52.1), (8.45, 51.93), (8.75, 52.05), (9.1, 52.25), (9.1, 52.5), (8.6, 52.55), (8.4, 52.3)]),
    ('P', '', 'Niedersachsen', [(6.6, 53.3), (7.1, 53.2), (7.6, 53.2), (7.95, 53.45), (8.0, 54), (6.6, 54)]),
    ('P', '', 'Sachsen-Anhalt', [(10.4, 53.2), (10.4, 51.75), (11.2, 51.8), (11.6, 51.95), (12.2, 52.02), (13, 52.1), (13, 53.2)]),
    ('W', '', 'Mecklenburg-Vorpommern', [(12.3, 54.35), (12.5, 54.15), (12.8, 54.05), (13, 53.93), (13.4, 53.87), (13.72, 53.87), (13.8, 54.12), (14, 54.3), (14, 54.9), (12.3, 54.9)]),
    ('P', '', 'Mecklenburg-Vorpommern', [(13, 53.93), (13.05, 53.8), (13.3, 53.7), (13.7, 53.5), (13.95, 53.4), (14.6, 53.2), (14.6, 54.3), (13.95, 54.25), (13.8, 54.12), (13.72, 53.87), (13.4, 53.87)]),
    ('E', '', 'Brandenburg', [(13, 51.3), (13, 51.95), (13.75, 52.0), (14.2, 52.05), (14.9, 52.1), (14.9, 51.3)]),
    ('A', '', 'Baden-Württemberg', [(7.5, 47.85), (7.7, 48.15), (8.05, 48.15), (8.3, 47.95), (8.25, 47.55), (7.75, 47.5), (7.7, 47.7)]),
    ('H 1795F', '1795:Escaut', 'Zeeland', [(3.2, 51.42), (3.75, 51.37), (4.0, 51.42), (4.3, 51.38), (4.3, 51.1), (3.2, 51.1)]),
    ('E 1794X 1795F', '1795:Sambre-et-Meuse', 'Namur', [(4.35, 50.05), (4.7, 50.35), (4.85, 50.35), (5.05, 50.2), (5.0, 49.7), (4.35, 49.8)]),
    ('E 1797F', '1797:Mont-Terrible', 'Bern', [(6.8, 47.13), (7.05, 47.1), (7.25, 47.12), (7.55, 47.3), (7.55, 47.45), (6.9, 47.4)]),
    ('K 1799X', '', 'Pavia', [(8.4, 45.4), (8.85, 45.3), (9.05, 45.13), (9.35, 45.1), (9.6, 44.5), (8.4, 44.5)]),
    ('E 1792P', '', 'Bayern', [(10.3, 49.55), (10.9, 49.55), (10.95, 49.3), (10.95, 49.1), (10.6, 49.0), (10.15, 49.2)]),
    ('E 1792P', '', 'Bayern', [(11.3, 50.1), (11.6, 50.2), (11.75, 50.42), (12.1, 50.35), (12.05, 50.1), (11.75, 49.75), (11.4, 49.8)]),
    ('L 1793P', '', 'Pomeranian', [(18.5, 54.45), (18.5, 54.22), (18.9, 54.2), (18.95, 54.4)]),
    ('L 1793P', '', 'Kuyavian-Pomeranian', [(18.4, 53.1), (18.4, 52.95), (18.8, 52.95), (18.8, 53.1)]),
    ('L 1795P', '', 'Kuyavian-Pomeranian', [(18.2, 52.75), (18.7, 52.85), (19.2, 53.0), (19.8, 53.1), (19.8, 52.2), (18.2, 52.3)]),
    ('L 1795P', '', 'Silesian', [(18.85, 51.2), (18.75, 50.9), (18.95, 50.65), (19.05, 50.4), (19.1, 50.1), (20.5, 50), (20.5, 51.4), (18.8, 51.4)]),
    ('A', '', 'Silesian', [(18.3, 49.2), (18.5, 49.95), (18.7, 49.93), (19.05, 50.05), (19.4, 50), (19.6, 49.2)]),
    ('L 1795A', '', 'Lesser_Poland', [(19.1, 50.07), (19.94, 50.05), (20.5, 50.2), (21.2, 50.35), (21.2, 50.8), (19, 50.8)]),
    ('L 1795A', '', 'Masovian', [(20.3, 51.0), (20.45, 51.55), (20.9, 51.75), (21.25, 52.0), (21.5, 52.35), (22.4, 52.6), (23.2, 52.3), (23.2, 51.0)]),
    ('L 1793P', '', 'Masovian', [(19.0, 52.0), (20.2, 52.0), (20.1, 52.4), (19.9, 53.2), (19.0, 53.2)]),
    ('L 1793R', '', "Kiev Kiev_City Odessa Kirovohrad", [(28, 51.6), (30.55, 51.5), (30.45, 50.6), (30.35, 50.3), (31.2, 49.9), (31.9, 49.3), (30.8, 48.6), (29.5, 48.1), (28, 48.2)]),
    ('L 1795R', '', 'LVA', [(20.5, 55.4), (20.5, 57.9), (22.9, 57.9), (23.9, 57.1), (24.1, 56.95), (24.6, 56.8), (25.5, 56.55), (26.0, 56.4), (26.6, 55.9), (26.8, 55.4)]),
    # Departments of 1790 whose limits moved later.
    ('F', 'Moselle', 'Meurthe-et-Moselle', [(5.3, 49.05), (5.9, 49.02), (6.1, 49.0), (6.1, 49.7), (5.3, 49.7)]),
    ('F', 'Meurthe', 'Moselle', [(6.1, 48.85), (6.35, 48.9), (6.65, 48.95), (6.85, 48.87), (7.0, 48.9), (7.12, 48.83), (7.35, 48.85), (7.35, 48.5), (6.1, 48.5)]),
    ('F', 'Haute-Garonne', 'Tarn-et-Garonne', [(0.7, 44.02), (1.0, 44.08), (1.2, 43.99), (1.4, 43.9), (1.6, 43.8), (1.6, 43.6), (0.7, 43.6)]),
]
# Department of today: that of 1790, with changes. All others kept their name and roughly their limits.
OLD = {'Charente-Maritime': 'Charente-Inférieure', 'Loire-Atlantique': 'Loire-Inférieure', 'Seine-Maritime': 'Seine-Inférieure', "Côtes-d'Armor": 'Côtes-du-Nord',
       'Alpes-de-Haute-Provence': 'Basses-Alpes', 'Pyrénées-Atlantiques': 'Basses-Pyrénées', 'Meurthe-et-Moselle': 'Meurthe', 'Haute-Rhin': 'Haut-Rhin', 'Territoire de Belfort': 'Haut-Rhin',
       'Paris': 'Paris', 'Hauts-de-Seine': 'Paris', 'Seine-Saint-Denis': 'Paris', 'Val-de-Marne': 'Paris', "Val-d'Oise": 'Seine-et-Oise', 'Yvelines': 'Seine-et-Oise', 'Essonne': 'Seine-et-Oise',
       'Seien-et-Marne': 'Seine-et-Marne', 'Alpes-Maritimes': 'Var', 'Vaucluse': 'Bouches-du-Rhône 1793:Vaucluse', 'Rhône': 'Rhône-et-Loire 1793:Rhône', 'Loire': 'Rhône-et-Loire 1793:Loire',
       'Haute-Corse': 'Corse 1793:Golo', 'Corse-du-Sud': 'Corse 1793:Liamone', 'Tarn-et-Garonne': 'Lot', 'Savoie': 'Isère', 'Haute-Savoie': 'Ain'}
# Province in the atlas, English and German name.
PROVINCES = {'Bourgogne': ('Burgundy', 'Burgund'), 'Bretagne': ('Brittany', 'Bretagne'), 'Corse': ('Corsica', 'Korsika'), 'Flandre': ('Flanders', 'Flandern'), 'Gascogne': ('Gascony', 'Gascogne'),
             'Lorraine': ('Lorraine', 'Lothringen'), 'Normandie': ('Normandy', 'Normandie'), 'Picardie': ('Picardy', 'Picardie'), 'Alsace': ('Alsace', 'Elsass'), 'Hainaut': ('Hainaut', 'Hennegau'),
             'Trois-Évêchés': ('Three Bishoprics', 'Drei Bistümer'), 'Île-de-France': ('Île-de-France', 'Île-de-France')}
# Name in English and German, place, room in degrees, first and last year. A name shows when it fits.
NAMES = '''Kingdom of France|Königreich Frankreich|2.3,46.9|7|1789-1791
French Republic|Französische Republik|2.3,46.9|7|1792-
Austrian Netherlands|Österreichische Niederlande|4.4,50.85|2.4|1789-1793
Liège|Lüttich|5.55,50.6|.9|1789-1793
Belgium, occupied|Belgien, besetzt|4.7,50.75|2.6|1794-1794
Belgium, annexed 1795|Belgien, 1795 annektiert|4.7,50.75|2.6|1795-
Dutch Republic|Vereinigte Niederlande|5.6,52.3|2.4|1789-1794
Batavian Republic|Batavische Republik|5.6,52.3|2.4|1795-
Left bank of the Rhine|Linkes Rheinufer|7.1,50.1|1.6|1794-
Switzerland|Schweiz|8.2,46.85|3|1789-1797
Helvetic Republic|Helvetische Republik|8.2,46.85|3|1798-
Geneva|Genf|6.15,46.22|.5|1789-1797
Bishopric of Basel|Hochstift Basel|7.15,47.32|.6|1789-1792
Avignon and Comtat|Avignon und Comtat|5.1,44.05|.7|1789-1790
Savoy|Savoyen|6.45,45.65|1.2|1789-
Nice|Nizza|7.25,43.95|.6|1789-
Piedmont (Sardinia)|Piemont (Sardinien)|7.9,44.85|2|1789-1798
Piedmont, occupied|Piemont, besetzt|7.9,44.85|2|1799-
Sardinia|Sardinien|9.05,40.1|1.3|1789-
Genoa|Genua|8.8,44.42|1.8|1789-1796
Ligurian Republic|Ligurische Republik|8.8,44.42|1.8|1797-
Milan|Mailand|9.5,45.4|1.5|1789-1796
Cisalpine Republic|Cisalpinische Republik|10.4,45.2|2.6|1797-
Cispadane Republic|Cispadanische Republik|11.0,44.6|1.8|1796-1796
Venice|Venedig|11.9,45.65|2.4|1789-1796
Venetia (Austrian)|Venetien (österreichisch)|12.2,45.8|2|1797-
Parma|Parma|9.8,44.72|.9|1789-
Modena|Modena|10.85,44.45|.8|1789-1795
Tuscany|Toskana|11.1,43.3|1.7|1789-
Papal States|Kirchenstaat|12.7,42.6|2|1789-1797
Roman Republic|Römische Republik|12.7,42.6|2|1798-
Kingdom of Naples|Königreich Neapel|15.7,40.8|3|1789-1798
Parthenopean Republic|Parthenopäische Republik|15.7,40.8|3|1799-
Sicily|Sizilien|14.2,37.6|2.4|1799-
Corsica (British 1794–96)|Korsika (britisch 1794–96)|9.1,42.15|1.6|1794-1795
Holy Roman Empire|Heiliges Römisches Reich|10,50.6|5|1789-
Bavaria|Bayern|12.0,48.6|2|1789-
Hanover|Hannover|9.6,52.6|1.8|1789-
Saxony|Sachsen|13.5,51.2|2|1789-
Prussia|Preußen|15.4,53.1|4|1789-
Austria (Habsburg lands)|Österreich (Habsburger Länder)|18,47.6|7|1789-
Poland–Lithuania|Polen-Litauen|23,52.8|7|1789-1792
Poland, divided 1793|Polen, 1793 geteilt|22.8,53|4|1793-1794
Poland, divided 1795|Polen, 1795 aufgeteilt|22.4,52.6|5|1795-
Russia|Russland|34,56.3|9|1789-
Great Britain|Großbritannien|-1.6,52.8|4|1789-
Ireland|Irland|-7.8,53.3|3|1789-
Spain|Spanien|-3.8,40|7|1789-
Portugal|Portugal|-8.1,39.7|2|1789-
Denmark–Norway|Dänemark-Norwegen|9.2,60.8|4|1789-
Sweden|Schweden|15.2,60.6|4|1789-
Ottoman Empire|Osmanisches Reich|23.5,42.2|7|1789-
Egypt|Ägypten|29.8,28.6|5|1789-1797
Egypt, occupied|Ägypten, besetzt|29.8,28.6|5|1798-'''

def history(text, default=''):
    """'K 1792F' or 'Corse 1793:Golo' as one value for each date."""
    out, words = [default]*len(YEARS), text.split()
    for word in words:
        if word[:4].isdigit():
            year, value = int(word[:4]), word[4:].lstrip(':')
        else:
            year, value = 0, word
        for i, y in enumerate(YEARS):
            if y >= year:
                out[i] = value
    return tuple(out)

def owners(text):
    return ''.join(history(text))

def clean(g):
    return shapely.MultiPolygon([p for p in shapely.get_parts(g) if p.geom_type == 'Polygon'])
def cut(a, b):
    return clean(shapely.difference(clean(a), clean(b), grid_size=GRID))
def meet(a, b):
    return clean(shapely.intersection(clean(a), clean(b), grid_size=GRID))
polygons = lambda g: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > 2e-5]
exact = lambda g: shapely.set_precision(g, GRID)

# The kingdom of 1789.
provinces = [(f['properties']['nom'], exact(shapely.make_valid(shape(f['geometry'])).simplify(.0008))) for f in json.loads((source/'provinces_1789.geojson').read_text())['features']]
kingdom = shapely.union_all([g for _, g in provinces], grid_size=GRID).buffer(.004, join_style='mitre').buffer(-.004, join_style='mitre')
kingdom = exact(shapely.union_all([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 4e-4]) for p in polygons(kingdom)]))
shapely.prepare(kingdom)

rules = defaultdict(list)
for line in PIECES.split('\n'):
    owner, country, names, department = line.split('|')
    rules[country].append((owner, names.split(), department))
europe = box(-26, 21.9, 60, 72)
parts, used, modern = [], set(), []
for f in json.loads((source/'ne_10m_admin_1_states_provinces.geojson').read_text())['features']:
    code, name = f['properties']['adm0_a3'], f['properties']['name'] or ''
    word = name.replace(' ', '_')
    if code not in rules or word in SKIP.get(code, '').split():
        continue
    g = shapely.make_valid(shape(f['geometry']))
    if not g.intersects(europe):
        continue
    g = exact(shapely.union_all(polygons(g & europe)))
    if code == 'FRA':
        if g.is_empty or g.bounds[1] < 41:
            continue
        modern.append((name, g))
        g = exact(shapely.union_all([p for p in polygons(g - kingdom) if p.buffer(-.012).area > 1e-5]))
        if g.is_empty:
            continue
    if code == 'PRT' and g.bounds[0] < -12:
        continue
    rule = next((r for r in rules[code] if word in r[1]), next((r for r in rules[code] if r[1] == ['*']), None))
    if rule is None:
        print('left out:', code, name, round(g.area, 4))
        continue
    used.add((code, word))
    parts.append([word, owners(rule[0]), history(rule[2]), cut(g, kingdom), code])
wrong = [(c, w) for c, rows in rules.items() for _, names, _ in rows for w in names if w != '*' and (c, w) not in used]
if wrong:
    print('not found:', wrong)
# Departments inside the kingdom, then the pieces of the kingdom outside the France of today.
rest = kingdom
for name, g in modern:
    inside = meet(g, kingdom)
    if inside.area > 1e-4:
        parts.append([name.replace(' ', '_'), owners('F 1794B 1796F' if 'Cors' in name else 'F'), history(OLD.get(name, name.replace(' ', '_'))), inside, 'FRA'])
    rest = cut(rest, g)
inner = [p for p in parts if p[1][0] == 'F']
for piece in polygons(rest):
    near = min(inner, key=lambda p: p[3].distance(piece)+(0 if p[3].distance(piece) else -shapely.intersection(p[3].buffer(.002), piece).area))
    near[3] = shapely.union_all([near[3], piece], grid_size=GRID)

def rounded(corners):
    """Cuts the corners of a small land that was drawn with few points."""
    for _ in range(3):
        corners = [((3*a+c)/4, (3*b+d)/4) if first else ((a+3*c)/4, (b+3*d)/4) for (a, b), (c, d) in zip(corners, corners[1:]+corners[:1]) for first in (True, False)]
    return corners
for owner, department, names, area in SPLITS:
    names, hit = names.split(), False
    if not department and names[0] in ('Nordrhein-Westfalen', 'Bayern', 'Baden-Württemberg'):
        area = rounded(area)
    area = exact(shapely.make_valid(Polygon(area))) if area else None
    for part in list(parts):
        if part[0] not in names and part[4] not in names or (part[1][0] == 'F') != (owner == 'F'):
            continue
        moved = part[3] if area is None else meet(part[3], area)
        if moved.area < 1e-4:
            continue
        hit = True
        part[3] = cut(part[3], moved)
        parts.append([part[0], owners(owner), history(department), moved, part[4]])
    if not hit:
        print('nothing moved to', owner, 'from', names[:3])

# Pieces with the same history become one unit.
groups = defaultdict(list)
for _, owner, department, g, _ in parts:
    groups[owner, department] += polygons(g)
units = {k: exact(shapely.union_all(v, grid_size=GRID).buffer(.003, join_style='mitre').buffer(-.003, join_style='mitre')) for k, v in groups.items() if v}
claimed = Polygon()
for key in sorted(units, key=lambda k: (k[0][0] != 'F', units[k].area)):
    units[key] = shapely.MultiPolygon(polygons(cut(units[key], claimed)))
    claimed = shapely.union_all([claimed, units[key]], grid_size=GRID)
# Gaps between the two sources go to the unit beside them, islands of sea stay open.
filled = claimed.buffer(.03).buffer(-.03)
keys = [k for k in units if not units[k].is_empty]
land = shapely.union_all([units[k] for k in keys if k[0][0] != 'F'], grid_size=GRID)
gaps = [p for p in polygons(cut(filled, claimed)) if p.distance(kingdom) < .001 and p.distance(land) < .001 and p.buffer(.002).intersection(kingdom).area]
tree = shapely.STRtree([units[k] for k in keys])
for gap in gaps:
    if gap.length > 0:
        near = [keys[i] for i in tree.query(gap, predicate='dwithin', distance=.002) if keys[i][0][0] != 'F'] or [keys[i] for i in tree.query(gap, predicate='dwithin', distance=.002)]
        if near:
            best = max(near, key=lambda k: units[k].intersection(gap.buffer(.002)).area)
            units[best] = shapely.MultiPolygon(polygons(shapely.union_all([units[best], gap], grid_size=GRID)))
claimed = Polygon()
for key in sorted(keys, key=lambda k: (k[0][0] != 'F', units[k].area)):
    units[key] = shapely.MultiPolygon(polygons(cut(units[key], claimed)))
    claimed = shapely.union_all([claimed, units[key]], grid_size=GRID)

def delta(points):
    out, x, y = [], 0, 0
    for a, b in points:
        out += [a-x, b-y]
        x, y = a, b
    return out
def merged(segments):
    return [delta([(int(x), int(y)) for x, y in l.coords]) for l in shapely.get_parts(linemerge(MultiLineString([LineString(s) for s in segments])))]
def topology(shapes, tolerance, unit, smallest):
    """Rings of every shape, and the lines between each two shapes, with -1 for the coast."""
    rings, edges = [], defaultdict(list)
    for i, g in enumerate(shapely.coverage_simplify(shapes, tolerance)):
        out = []
        for poly in polygons(g):
            if poly.area < smallest:
                continue
            for ring in (poly.exterior, *poly.interiors):
                if Polygon(ring).area < smallest/4:
                    continue
                pts = [(round(x*unit), round(y*unit)) for x, y in ring.coords]
                pts = [p for n, p in enumerate(pts) if not n or p != pts[n-1]]
                if len(pts) < 4:
                    continue
                out.append(delta(pts[:-1]))
                for a, b in zip(pts, pts[1:]):
                    edges[min(a, b), max(a, b)].append(i)
        rings.append(out)
    lines = defaultdict(list)
    for edge, who in edges.items():
        if len(set(who)) == 2:
            lines[tuple(sorted(set(who)))].append(edge)
    return rings, [[a, b, line] for (a, b), segments in sorted(lines.items()) for line in merged(segments)]

def middle(g):
    p = shapely.maximum_inscribed_circle(max(polygons(g), key=lambda p: p.area), .02)
    return round(p.coords[0][0], 2), round(p.coords[0][1], 2), round(2*p.length, 2)

names = sorted({d for _, ds in keys for d in ds if d})
index = {n: i for i, n in enumerate(names)}
places = [[n, *middle(shapely.union_all([units[k] for k in keys if n in k[1]]))] for n in names]
old = [n for n, _ in provinces]
labels = [[*PROVINCES.get(n, (n, n)), *middle(g)] for n, g in provinces]
import pyproj
turn = pyproj.Transformer.from_crs(2154, 4326, always_xy=True).transform
fear = []
for row in csv.DictReader(open(source/'gf_bridging.csv')):
    if row['Date']:
        day, month = map(int, row['Date'].split('.')[:2])
        x, y = turn(*map(float, row['location'].strip('()').split(',')))
        fear.append([day+31*(month-7), round(x, 3), round(y, 3), row['name']])
fear.sort()

out = root/'public/france'
out.mkdir(exist_ok=True)
for name, tolerance, unit, smallest in (('map', .012, 1000, 8e-4), ('detail', .0022, 10000, 1e-4)):
    rings, lines = topology([units[k] for k in keys], tolerance, unit, smallest)
    inner = topology([g for _, g in provinces], tolerance, unit, smallest)[1]
    data = dict(rings=rings, lines=lines, provinces=[l[2] for l in inner])
    if name == 'map':
        towns = [row.split(' ', 2) for row in (root/'data/france-towns.txt').read_text().splitlines() if not row.startswith('#')]
        data |= dict(places=[[int(rank), *map(float, at.split(',')), *name.split('~')] for rank, at, name in towns], dates=[list(d) for d in DATES], units=[[k[0], [index.get(d, -1) for d in k[1]]] for k in keys], departments=places, provinceNames=labels, fear=fear,
                     names=[[en, de, *map(float, at.split(',')), float(room), *(int(y or 9999) for y in span.split('-'))] for en, de, at, room, span in (r.split('|') for r in NAMES.split('\n'))])
    (out/(name+'.json')).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n')
    print(name, (out/(name+'.json')).stat().st_size//1024, 'KB')
print(len(keys), 'units,', len(names), 'departments,', len(fear), 'places of the Great Fear')
