"""Build the map of the Seven Years' War: python3 scripts/sevenyears.py FOLDER   (needs Shapely 2.1)

FOLDER holds ne_10m_admin_1_states_provinces.geojson and ne_10m_lakes.geojson from
https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain) and cliopatria.geojson from
https://doi.org/10.5281/zenodo.24518977 (Cliopatria 0.2.2, CC BY 4.0), used for India only.

The states at the start of 1756 are put together from the provinces of today. Where a border of
1756 crossed a province, a polygon below moves a part of it to another state. These polygons were
drawn by hand and are accurate to some 10 to 30 km in Europe and far less in North America, where
the claims had no fixed limits. Towns are in data/sevenyears-towns.txt. Writes
public/sevenyears/map.json and detail.json. "python3 scripts/sevenyears.py FOLDER india" replaces only India. Coordinates are steps from point to point in 1/1000
and 1/10000 degree.
"""
import json
import sys
from pathlib import Path

import shapely
from shapely.geometry import Polygon, box, shape

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
GRID = 1e-4

# Tint, English and German name, place of the name. States named like their capital go without a name.
# Tints: B Britain, H its German allies, P Prussia, F France, A Austria, R Russia, S Sweden, X Saxony,
# D claimed by Britain and France, E Spain, L Portugal, I estates of the Empire, N neutral, M Indian states, O Ottoman Empire.
STATES = {
    'GB': ('B', 'Great Britain', 'Großbritannien', -1.6, 52.7), 'HA': ('H', 'Hanover', 'Hannover', 9.4, 52.85), 'BW': ('H', 'Brunswick', 'Braunschweig', 10.7, 52.2),
    'HK': ('H', 'Hesse-Kassel', 'Hessen-Kassel', 9.4, 51.05), 'PR': ('P', 'Prussia', 'Preußen', 14.6, 52.85), 'FR': ('F', 'France', 'Frankreich', 2.4, 46.9),
    'LO': ('F', 'Lorraine', 'Lothringen', 6.2, 48.65), 'AT': ('A', 'Austria', 'Österreich', 15.2, 47.6), 'BO': ('A', 'Bohemia', 'Böhmen', 14.3, 49.6), 'HU': ('A', 'Hungary', 'Ungarn', 19.9, 47.2),
    'NL': ('N', 'Dutch Republic', 'Niederlande', 5.7, 52.3), 'BE': ('A', 'Austrian Netherlands', 'Österreichische Niederlande', 4.3, 50.65), 'MI': ('A', '', '', 9.3, 45.4),
    'RU': ('R', 'Russian Empire', 'Russisches Reich', 36.5, 55.8), 'SE': ('S', 'Sweden', 'Schweden', 15.2, 61.3), 'SA': ('X', 'Saxony', 'Sachsen', 13.4, 51.25),
    'PL': ('N', 'Poland-Lithuania', 'Polen-Litauen', 23.5, 52.6), 'CU': ('N', 'Courland', 'Kurland', 22.6, 56.8), 'DK': ('N', 'Denmark and Norway', 'Dänemark und Norwegen', 9.2, 61.0),
    'BY': ('I', 'Bavaria', 'Bayern', 12.2, 48.6), 'ME': ('I', 'Mecklenburg', 'Mecklenburg', 12.0, 53.75), 'HR': ('I', 'Imperial states', 'Reichsstände', 9.7, 49.5),
    'CH': ('N', 'Switzerland', 'Schweiz', 8.2, 46.8), 'SR': ('N', 'Sardinia', 'Sardinien', 7.7, 44.9), 'GE': ('N', 'Genoa', 'Genua', 8.6, 44.5), 'VE': ('N', 'Venice', 'Venedig', 11.8, 45.6),
    'PA': ('N', '', '', 10, 44.8), 'MD': ('N', '', '', 10.8, 44.5), 'TO': ('N', 'Tuscany', 'Toskana', 11.2, 43.4), 'KI': ('N', 'Papal States', 'Kirchenstaat', 12.6, 42.9),
    'NA': ('N', 'Naples and Sicily', 'Neapel und Sizilien', 15.6, 40.9), 'MT': ('N', '', '', 14.4, 35.9), 'ES': ('E', 'Spain', 'Spanien', -3.9, 39.6), 'PT': ('L', 'Portugal', 'Portugal', -8.1, 39.7),
    'OT': ('O', 'Ottoman Empire', 'Osmanisches Reich', 30.6, 39.5), 'MO': ('O', 'Moldavia', 'Moldau', 27.3, 47.0), 'WA': ('O', 'Wallachia', 'Walachei', 25.5, 44.5), 'KR': ('O', 'Crimean Khanate', 'Krimkhanat', 34.2, 46.3),
    'N1': ('B', 'British colonies', 'Britische Kolonien', -77.4, 38.0), 'N2': ('B', 'Nova Scotia', 'Nova Scotia', -64.2, 45.1), 'N3': ('B', 'Newfoundland', 'Neufundland', -56.2, 48.7), 'N4': ('B', 'Rupert’s Land', 'Ruperts Land', -88.0, 53.5),
    'F1': ('F', 'New France', 'Neufrankreich', -73.6, 48.6), 'F2': ('F', 'Louisiana', 'Louisiana', -92.6, 36.5), 'F3': ('D', 'Ohio Country', 'Ohio-Land', -82.6, 40.2), 'F4': ('D', 'Acadia', 'Akadien', -66.6, 46.7),
    'E1': ('E', 'Florida', 'Florida', -81.9, 28.6), 'E2': ('E', 'New Spain', 'Neuspanien', -101.5, 23.6), 'E3': ('E', 'Cuba', 'Kuba', -78.4, 21.6), 'E4': ('E', 'New Granada', 'Neugranada', -72.6, 5.0), 'E5': ('E', 'Peru', 'Peru', -71.0, -13.0),
    'E6': ('E', 'Philippines', 'Philippinen', 121.4, 16.6), 'L1': ('L', 'Brazil', 'Brasilien', -46.0, -12.0), 'WI': ('B', 'Jamaica', 'Jamaika', -77.3, 18.15), 'WF': ('F', 'Saint-Domingue', 'Saint-Domingue', -72.4, 19.1),
    'WE': ('E', '', '', 0, 0), 'WN': ('N', '', '', 0, 0), 'IF': ('F', '', '', 0, 0),
}
COUNTRIES = dict(
    GB='GBR IRL IMN JEY GGY GIB', FR='FRA MCO', NL='NLD', BE='BEL LUX', HR='DEU LIE', DK='DNK NOR ISL FRO', SE='SWE FIN ALD', RU='RUS EST LVA',
    PL='POL LTU BLR', AT='AUT SVN', BO='CZE', HU='HUN SVK', CH='CHE', KI='ITA SMR VAT', ES='ESP AND', PT='PRT', MT='MLT', VE='HRV',
    OT='BIH KOS MKD ALB GRC BGR CYP CYN TUR SYR LBN ISR PSX JOR IRQ EGY MNE SRB', MO='MDA', WA='ROU',
    E2='MEX GTM HND SLV NIC CRI', E3='CUB', E4='COL VEN ECU PAN', E5='PER BOL CHL ARG PRY URY', E6='PHL', L1='BRA',
    WI='JAM BHS BRB ATG KNA MSR AIA VGB BMU CYM TCA', WF='HTI LCA GRD MAF', WE='DOM PRI TTO', WN='CUW ABW SXM VIR DMA VCT GUY SUR', F1='SPM', IF='MUS')
# Provinces that differ from their country. None leaves a part out.
UNITS = {
    'ESP': {None: 'Las_Palmas Santa_Cruz_de_Tenerife Ceuta Melilla'},
    'FRA': {'LO': 'Meurthe-et-Moselle Meuse Moselle Vosges', 'SR': 'Savoie Haute-Savoie Alpes-Maritimes', 'GE': 'Corse-du-Sud Haute-Corse', 'WF': 'Guadeloupe Martinique', 'IF': 'La_Réunion', 'F9': 'Guyane_française', None: 'Mayotte'},
    'NLD': {None: 'Bonaire Saba St._Eustatius'},
    'BEL': dict(HR='Liege Limburg'),
    'DEU': dict(HA='Niedersachsen', PR='Brandenburg Berlin', ME='Mecklenburg-Vorpommern', BY='Bayern', SA='Sachsen', DK='Schleswig-Holstein'),
    'POL': dict(PR='Silesian Lower_Silesian Opole Warmian-Masurian Lubusz West_Pomeranian'),
    'LVA': dict(CU='Aizputes Alsungas Auces Bauska Brocenu Dobele Dundagas Durbes Engures Grobinas Iecavas Ilukstes Jaunjelgavas Jaunpils Jelgava Jurmala Kandavas Kuldigas Liepāja Mersraga Neretas Nicas Olaines Ozolnieku Pavilostas Priekules Rojas Rucavas Rundales Salas Saldus Skrundas Talsi Tervetes Tukums Vainodes Vecumnieku Ventspils Viesites Aknistes Jekabpils',
                PL='Aglonas Baltinavas Balvu Ciblas Dagdas Daugavpils Karsavas Kraslavas Krustpils Livanu Ludzas Preilu Rezekne Rezeknes Riebinu Rugaju Varaklanu Varkavas Vilakas Vilanu Zilupes'),
    'AUT': dict(HR='Salzburg'),
    'CZE': {}, 'CHE': dict(PR='Neuchâtel'),
    'ITA': dict(SR="Aoste Cuneo Turin Asti Alessandria Vercelli Biella Novara Verbano-Cusio-Ossola Pavia Carbonia-Iglesias Sassari Nuoro Olbia-Tempio Oristrano Medio_Campidano Cagliari Ogliastra",
                GE='Imperia Savona Genova La_Spezia', MI='Milano Como Lecco Lodi Cremona Mantova Monza_e_Brianza Varese', CH='Sondrio', AT='Bozen Trento Gorizia Trieste',
                VE='Bergamo Brescia Verona Vicenza Padova Rovigo Venezia Treviso Belluno Pordenone Udine', PA='Parma Piacenza', MD='Modena Reggio_Emilia Massa-Carrara',
                TO='Lucca Pistoia Prato Firenze Pisa Livorno Arezzo Siena Grosseto',
                NA="Teramo Pescara Chieti L'Aquila Campobasso Isernia Foggia Barletta-Andria_Trani Bari Brindisi Lecce Taranto Matera Potenza Cosenza Crotene Catanzaro Reggio_Calabria Vibo_Valentia Salerno Napoli Caserta Benevento Avellino Trapani Messina Palermo Agrigento Caltanissetta Ragusa Siracusa Catania Enna"),
    'HRV': dict(HU='Medimurska Viroviticko-Podravska Koprivničko-Križevačka Osjecko-Baranjska Brodsko-Posavska Vukovarsko-Srijemska Varaždinska Krapinsko-Zagorska Bjelovarsko-bilogorska Sisacko-Moslavacka Zagrebacka Grad_Zagreb Karlovacka Licko-Senjska'),
    'SRB': dict(HU='Severno-Backi Zapadno-Backi Severno-Banatski Sremski Južno-Backi Srednje-Banatski Južno-Banatski'),
    'MNE': dict(VE='Herceg_Novi Kotor Tivat Budva'),
    'ROU': dict(HU='Satu_Mare Arad Bihor Timis Caras-Severin Maramures Cluj Bistrita-Nasaud Salaj Hunedoara Covasna Brasov Sibiu Mures Harghita Alba',
                MO='Botosani Iasi Vaslui Galati Neamt Bacau Vrancea Suceava', OT='Constanta Tulcea'),
    'UKR': dict(PL="L'viv Ivano-Frankivs'k Ternopil' Khmel'nyts'kyy Vinnytsya Zhytomyr Rivne Volyn Cherkasy Kiev", HU='Transcarpathia', MO='Chernivtsi', OT='Odessa',
                KR='Kherson', RU="Chernihiv Sumy Kharkiv Poltava Kiev_City Dnipropetrovs'k Donets'k Luhans'k Kirovohrad Mykolayiv Zaporizhzhya"),
    'RUS': {'PR': 'Kaliningrad', 'PL': '', 'KR': 'Crimea Sevastopol',
            None: "Amur Primor'ye Khabarovsk Yevrey Tuva Dagestan Chechnya Ingush North_Ossetia Kabardin-Balkar Karachay-Cherkess Adygey Sakhalin Krasnodar Stavropol'"},
    'USA': dict(N1='New_Hampshire Massachusetts Maine Rhode_Island Connecticut New_York New_Jersey Pennsylvania Delaware Maryland District_of_Columbia Virginia North_Carolina South_Carolina Georgia',
                F3='Ohio Indiana West_Virginia Kentucky Tennessee', F1='Vermont Michigan Wisconsin', F2='Illinois Alabama Mississippi Louisiana Arkansas Missouri Iowa Minnesota Oklahoma Kansas Nebraska',
                E1='Florida', E2='Texas New_Mexico'),
    'CAN': dict(N2='Nova_Scotia', N3='Newfoundland_and_Labrador', N4='Manitoba Ontario', F1='Québec Prince_Edward_Island', F4='New_Brunswick'),
    'MEX': {None: 'Baja_California Baja_California_Sur'},
    'PHL': {None: 'Agusan_del_Norte Agusan_del_Sur Basilan Bukidnon Compostela_Valley Cotabato Davao Davao_Oriental Davao_del_Norte Davao_del_Sur General_Santos Lanao_del_Norte Lanao_del_Sur Maguindanao Palawan Puerto_Princesa Sarangani South_Cotabato Sultan_Kudarat Sulu Tawi-Tawi'},
}
codes = {c: s for s, text in COUNTRIES.items() for c in text.split()}
codes |= {'USA': None, 'CAN': None, 'UKR': None, 'GUF': 'WF', 'GLP': 'WF', 'MTQ': 'WF', 'REU': 'IF'}
polygons = lambda g, least=2e-5: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > least]

flat = lambda g: shapely.MultiPolygon(polygons(g, 1e-9))
parts, found = [], set()
for f in json.loads((source/'ne_10m_admin_1_states_provinces.geojson').read_text())['features']:
    code, name = f['properties']['adm0_a3'], (f['properties']['name'] or '').replace(' ', '_')
    if code not in codes:
        continue
    state = codes[code]
    for other, names in UNITS.get(code, {}).items():
        if name in names.split():
            state = 'WF' if other == 'F9' else other
            found.add((code, name))
    if state is None:
        continue
    g = shapely.make_valid(shape(f['geometry']))
    # Antarctic and Pacific islands and those far from the mainland play no part.
    far = dict(ECU=box(-93, -3, -88, 3), CRI=box(-88, 4, -86.5, 6), BRA=box(-35, -21, -28, 1), PRT=box(-32, 29, -15, 41), NOR=box(-10, 70, 40, 82), CHL=box(-111, -40, -78, -20)).get(code)
    if far is not None and code != 'NOR':
        g = g.difference(far)
    if code == 'NOR':
        g = shapely.union_all([p for p in polygons(g) if not (p.bounds[1] > 74 or p.bounds[0] < 0)])
    if not g.is_empty:
        parts.append([name, state, flat(shapely.set_precision(g, GRID))])
missing = [(c, u) for c, d in UNITS.items() for v in d.values() for u in v.split() if (c, u) not in found]
if missing:
    print('not found:', missing)

# The watershed of the Appalachians, west of which the French held forts and British colonies had claims.
ridge = [(-82.05, 30.36), (-82.25, 30.75), (-82.9, 31.6), (-83.5, 32.2), (-83.9, 33.2), (-84.25, 33.8), (-83.75, 34.45), (-83.35, 34.95), (-82.95, 35.15), (-82.4, 35.3),
         (-82.27, 35.6), (-82.1, 35.85), (-81.68, 36.13), (-81.3, 36.4), (-80.75, 36.65), (-80.3, 37.0), (-80.4, 37.3), (-80.3, 37.6), (-79.9, 38.15), (-79.6, 38.6),
         (-79.45, 39.1), (-79.3, 39.35), (-78.9, 39.85), (-78.7, 40.2), (-78.55, 40.5), (-78.75, 40.85), (-78.5, 41.4), (-78.0, 41.85), (-77.7, 42.15), (-77.0, 42.45), (-76.3, 42.6)]
elbe = [(11.9, 51.95), (11.64, 52.13), (11.85, 52.45), (11.95, 52.85), (11.6, 53.05)]
# New state, the states or provinces it takes from, and the area.
MOVES = [
    ('GB', 'Baleares', [(3.7, 39.7), (4.5, 39.7), (4.5, 40.2), (3.7, 40.2)]),
    # Germany: estates of the Empire around Hanover, then the Prussian and Saxon lands.
    ('PR', 'Niedersachsen', [(6.8, 53.2), (7.3, 53.18), (7.7, 53.25), (7.85, 53.4), (7.95, 53.9), (6.4, 53.8)]),
    ('DK', 'Niedersachsen', [(7.7, 53.25), (7.85, 53.4), (7.95, 53.9), (8.35, 53.7), (8.5, 53.4), (8.5, 53.1), (8.3, 52.95), (7.9, 53.0)]),
    ('HR', 'Niedersachsen', [(6.5, 53.2), (7.7, 53.25), (7.9, 53.0), (8.3, 52.95), (8.55, 52.75), (8.45, 52.45), (8.45, 52.0), (6.5, 52.0)]),
    ('PR', 'HR', [(7.2, 52.45), (7.55, 52.55), (7.65, 52.35), (7.95, 52.25), (7.75, 52.1), (7.45, 52.25)]),
    ('PR', 'Nordrhein-Westfalen', [(8.35, 52.5), (8.7, 52.45), (9.1, 52.5), (9.15, 52.3), (8.95, 52.12), (8.7, 52.1), (8.65, 51.93), (8.35, 51.9), (8.25, 52.05), (8.45, 52.15), (8.6, 52.25)]),
    ('PR', 'Nordrhein-Westfalen', [(7.25, 51.55), (7.75, 51.75), (8.1, 51.72), (8.0, 51.55), (7.95, 51.3), (7.8, 51.05), (7.55, 51.05), (7.45, 51.3), (7.2, 51.35), (7.05, 51.45)]),
    ('PR', 'Nordrhein-Westfalen', [(5.95, 51.88), (6.4, 51.88), (6.85, 51.7), (6.8, 51.4), (6.5, 51.38), (6.2, 51.45), (5.95, 51.75)]),
    ('HR', 'Niedersachsen', [(9.75, 52.28), (10.15, 52.28), (10.2, 52.1), (10.1, 51.95), (9.8, 51.95), (9.7, 52.05)]),
    ('BW', 'Niedersachsen', [(10.2, 52.35), (10.5, 52.5), (10.95, 52.5), (11.1, 52.2), (10.95, 52.05), (10.6, 52.05), (10.2, 52.1), (10.15, 52.28)]),
    ('BW', 'Niedersachsen', [(9.4, 52.0), (9.8, 51.97), (10.1, 51.95), (10.1, 51.85), (9.7, 51.8), (9.4, 51.75)]),
    ('HK', 'Hessen Nordrhein-Westfalen', [(9.05, 51.5), (9.4, 51.7), (9.7, 51.45), (9.95, 51.4), (10.2, 51.2), (10.2, 50.95), (9.9, 50.8), (9.65, 50.72), (9.5, 50.7), (9.3, 50.85), (9.1, 50.78), (8.85, 50.72), (8.65, 50.75), (8.6, 50.95), (8.8, 51.05), (9.05, 51.1), (9.0, 51.3)]),
    ('HK', 'Hessen', [(8.75, 50.12), (9.0, 50.25), (9.45, 50.4), (9.65, 50.3), (9.45, 50.18), (9.0, 50.08), (8.8, 50.08)]),
    ('HK', 'HA HR', [(8.95, 52.35), (9.15, 52.42), (9.4, 52.3), (9.4, 52.12), (9.15, 52.15)]),
    ('HA', 'DK ME', [(10.3, 53.4), (10.45, 53.8), (10.75, 53.8), (10.95, 53.6), (10.95, 53.35), (10.55, 53.35)]),
    ('PR', 'Sachsen-Anhalt', [(10.5, 52.9), (10.5, 52.5), (10.95, 52.5), (11.1, 52.2), (10.8, 52.03), (10.55, 51.95), (10.7, 51.8), (11.2, 51.8), (11.6, 51.95), (11.9, 51.95), (12.3, 52.02), (12.45, 52.1), (13, 52.1), (13, 53.1), (10.5, 53.1)]),
    ('PR', 'Sachsen-Anhalt', [(11.4, 51.62), (11.7, 51.72), (11.95, 51.65), (12.1, 51.6), (12.1, 51.45), (11.8, 51.42), (11.45, 51.48)]),
    ('SA', 'HR', [(11.0, 51.42), (11.4, 51.5), (11.45, 51.3), (11.35, 50.95), (11.9, 50.9), (12.4, 50.9), (13.4, 51.3), (13.4, 52.05), (12.3, 52.05), (11.9, 51.6), (11.3, 51.6)]),
    ('HR', 'Sachsen-Anhalt', [(11.2, 51.8), (11.6, 51.95), (11.85, 51.95), (12.3, 52), (12.45, 51.9), (12.45, 51.75), (12.2, 51.68), (11.95, 51.65), (11.7, 51.72), (11.4, 51.68)]),
    ('HR', 'Sachsen-Anhalt', [(10.55, 51.95), (10.7, 51.8), (11.2, 51.8), (11.4, 51.68), (11.4, 51.5), (11.0, 51.42), (10.5, 51.5)]),
    ('SA', 'Thüringen', [(10.45, 51.1), (10.9, 51.1), (11.1, 51.15), (11.45, 51.1), (11.6, 51.2), (11.3, 51.45), (11, 51.42), (10.75, 51.35), (10.6, 51.25)]),
    ('SA', 'Brandenburg Lubusz Lower_Silesian', [(12.3, 52), (12.5, 52.2), (12.85, 52.2), (13, 52.05), (13.35, 52.06), (13.5, 51.98), (13.75, 52.05), (14.1, 52.05), (14.4, 52.15), (14.9, 52.15), (15.2, 51.75), (15.3, 51.3), (15.3, 50.8), (14, 51), (12.5, 51.2)]),
    ('PR', 'SA', [(14.15, 51.85), (14.45, 51.85), (14.5, 51.7), (14.3, 51.6), (14.1, 51.68)]),
    ('SE', 'ME', [(12.3, 54.35), (12.5, 54.15), (12.8, 54.05), (13, 53.93), (13.4, 53.87), (13.72, 53.87), (13.8, 54.12), (14, 54.3), (14, 54.9), (12.3, 54.9)]),
    ('PR', 'ME', [(13, 53.93), (13.05, 53.8), (13.3, 53.7), (13.7, 53.5), (13.95, 53.4), (14.6, 53.2), (14.6, 54.3), (13.95, 54.25), (13.8, 54.12), (13.72, 53.87), (13.4, 53.87)]),
    # Franconia, Swabia and the bishoprics south of the Danube were not Bavarian.
    ('HR', 'Bayern', [(8.9, 50.6), (12.3, 50.6), (12.2, 50.25), (12.3, 50.0), (11.95, 49.85), (11.6, 49.85), (11.5, 49.55), (11.35, 49.3), (11.25, 49.05), (10.95, 48.8), (10.95, 48.55), (11.0, 48.4), (10.9, 48.2), (10.9, 47.75), (10.75, 47.5), (9.4, 47.2), (8.9, 49.3)]),
    ('BY', 'Oberösterreich', [(12.6, 47.7), (13.55, 47.75), (13.7, 48), (13.85, 48.2), (13.85, 48.4), (13.73, 48.52), (13.4, 48.65), (12.6, 48.5)]),
    ('AT', 'Baden-Württemberg', [(7.5, 48.15), (7.85, 48.2), (8.15, 48.05), (8.2, 47.8), (8.05, 47.55), (7.75, 47.53), (7.7, 47.75), (7.9, 47.95), (7.55, 48.0)]),
    # Poland
    ('PL', 'Silesian', [(18.85, 51.2), (18.75, 50.9), (18.95, 50.65), (19.05, 50.4), (19.1, 50.1), (18.95, 49.8), (19.05, 49.3), (20.5, 49.3), (20.5, 51.4), (18.8, 51.4)]),
    ('BO', 'Silesian', [(18.3, 49.2), (18.5, 49.95), (18.7, 49.93), (18.95, 49.8), (19.05, 49.3)]),
    ('PR', 'Pomeranian', [(16.6, 54.8), (17.9, 54.9), (17.95, 54.6), (17.75, 54.35), (17.5, 54.2), (17.35, 54.0), (16.8, 54.0)]),
    ('PL', 'West_Pomeranian', [(16.05, 53.0), (16.1, 53.3), (16.4, 53.45), (16.8, 53.6), (17.2, 53.6), (17.2, 53), (16.3, 52.9)]),
    ('PL', 'Lubusz', [(15.6, 52.7), (15.45, 52.55), (15.45, 52.3), (15.75, 52.15), (16.0, 51.9), (16.5, 51.8), (16.5, 52.9), (15.8, 52.8)]),
    ('PL', 'Warmian-Masurian', [(18.8, 54.45), (19.65, 54.45), (19.6, 54.1), (19.35, 53.97), (18.8, 53.95)]),
    ('PL', 'Warmian-Masurian', [(19.6, 54.4), (20.1, 54.35), (20.8, 54.15), (21.1, 53.95), (20.9, 53.7), (20.4, 53.65), (20.2, 53.9), (19.9, 54.15), (19.65, 54.25)]),
    ('PL', 'Warmian-Masurian', [(19.1, 53.6), (19.6, 53.55), (20.05, 53.3), (20.1, 53.0), (19.4, 53.0), (19.1, 53.3)]),
    ('PR', 'Pomeranian', [(18.85, 53.95), (19.4, 53.95), (19.4, 53.55), (18.8, 53.55)]),
    ('PR', 'Klaipedos Taurages', [(20.9, 55.93), (21.25, 55.9), (21.6, 55.55), (22.1, 55.2), (22.7, 55.08), (22.7, 54.9), (20.5, 55)]),
    # Finland after 1743, the Dnieper and the Black Sea.
    ('RU', 'South_Karelia Kymenlaakso Southern_Savonia', [(26.75, 60.2), (26.8, 60.6), (26.75, 61.0), (27.6, 61.15), (27.9, 61.45), (28.4, 61.95), (28.9, 62.1), (30, 62), (30, 60)]),
    ('RU', "Kiev Cherkasy", [(30.2, 50.6), (30.75, 50.75), (30.6, 50.4), (30.9, 50.0), (31.4, 49.85), (31.9, 49.6), (32.3, 49.35), (32.9, 49.1), (34, 49), (34, 52), (30.7, 51.4), (30.55, 50.9)]),
    ('PL', 'Kirovohrad', [(29.7, 48.9), (32.0, 48.95), (32.0, 48.6), (30.9, 48.35), (30.2, 48.15), (29.7, 48.2)]),
    ('KR', 'Zaporizhzhya Donets\'k Mykolayiv', [(31.9, 47.0), (33.2, 47.35), (33.9, 47.55), (34.6, 47.45), (35.3, 47.55), (36.5, 47.4), (37.7, 47.3), (37.7, 46.4), (31.9, 46.2)]),
    ('OT', 'Mykolayiv', [(30.8, 47.7), (31.9, 47.3), (32.1, 46.9), (32.1, 46.3), (30.8, 46.3)]),
    ('OT', 'MDA', [(28.1, 46.2), (28.9, 46.4), (29.4, 46.95), (30.2, 46.95), (30.2, 45.4), (28.1, 45.4)]),
    # North America
    ('F3', 'Pennsylvania New_York Virginia North_Carolina Georgia Maryland', [*ridge, (-90, 42.6), (-90, 30.36)]),
    ('N1', 'West_Virginia Tennessee', [*ridge, (-70, 42.6), (-70, 30.36)]),
    ('F1', 'New_York', [(-76.3, 42.6), (-77.0, 42.45), (-77.7, 42.15), (-80, 42.0), (-80, 45.5), (-73, 45.5), (-73, 43.85), (-74.0, 43.75), (-74.9, 43.5), (-75.4, 43.35), (-76.0, 43.2)]),
    ('N1', 'Vermont', [(-73.5, 42.7), (-72.3, 42.7), (-71.4, 45.1), (-72.0, 45.0), (-72.5, 44.2), (-72.9, 43.7), (-73.5, 43.6)]),
    ('F4', 'Maine', [(-70.9, 46), (-70.3, 45.3), (-69.6, 44.8), (-68.9, 44.6), (-68.6, 44.2), (-66, 44), (-66, 47.7), (-70.9, 47.7)]),
    ('F1', 'Nova_Scotia', [(-61.55, 45.75), (-61.4, 45.6), (-61.25, 45.5), (-60.8, 45.3), (-59, 45.3), (-59, 47.5), (-61.4, 47.5)]),
    ('F1', 'Newfoundland_and_Labrador', [(-68.5, 55.3), (-63.5, 60.8), (-55, 53.2), (-55.6, 52.0), (-57.3, 51.35), (-59, 50), (-69, 51)]),
    ('N4', 'F1', [(-81, 50.0), (-76.5, 49.6), (-74.0, 50.3), (-71.5, 52.2), (-68.5, 55.3), (-63.5, 60.8), (-81, 64)]),
    ('F1', 'Ontario', [(-95.5, 41), (-73, 41), (-73, 50), (-79.5, 48.6), (-83, 48.4), (-86, 49.9), (-89.5, 49.9), (-92, 48.6), (-95.5, 49.5)]),
    ('F3', 'Alabama', [(-86.7, 36), (-86.7, 32.5), (-86, 31), (-84, 31), (-84, 36)]),
    ('F2', 'Tennessee Kentucky', [(-91, 37.5), (-91, 34), (-87.9, 34.5), (-88.0, 37.9)]),
    ('E1', 'F2 F3 N1', [(-87.6, 29.5), (-87.6, 31.0), (-85.0, 31.0), (-82.1, 30.8), (-81.2, 30.8), (-81.2, 29.5)]),
    ('E2', 'Louisiana', [(-94.2, 33.2), (-93.6, 32.3), (-93.3, 31.5), (-93.4, 30.5), (-93.4, 29.5), (-94.4, 29.5)]),
    ('F2', 'Texas New_Mexico', [(-94.0, 33.4), (-95.5, 33.95), (-97.5, 34.0), (-100, 34.7), (-100, 37), (-94, 37)]),
]
for state, origin, area in MOVES:
    area, origin = shapely.set_precision(shapely.make_valid(Polygon(area)), GRID), origin.split()
    if 'MDA' in origin:
        origin = [n for c, n in ((f, m) for m, f, _ in parts) if c == 'MO']
    hit = False
    for part in list(parts):
        name, now, g = part
        if now == state or now not in origin and name not in origin or not g.intersects(area):
            continue
        moved = flat(shapely.intersection(g, area, grid_size=GRID))
        if moved.area < 1e-6:
            continue
        hit = True
        part[2] = flat(shapely.difference(g, area, grid_size=GRID))
        parts.append([name, state, moved])
    if not hit:
        print('nothing moved to', state, 'from', origin[:3])
# Beyond the last posts of the European powers the land stays blank.
beyond = shapely.union_all([
    Polygon([(-103.5, 61), (-101, 57), (-100.5, 55), (-98.5, 53), (-97, 51), (-95.8, 49.5), (-95.5, 48.5), (-95.2, 47), (-96.2, 45), (-97, 43), (-98, 41), (-98.4, 39), (-98, 37), (-97.8, 35), (-98.2, 33),
             (-99.8, 31.5), (-102, 31), (-103.8, 32), (-104.3, 34), (-104.6, 36), (-105.2, 37.2), (-107, 37.5), (-108, 35), (-108.6, 32), (-109.5, 31.5), (-111.5, 32.2), (-130, 33), (-130, 61)]),
    Polygon([(-76, -43.5), (-72, -43.5), (-71.5, -38.5), (-69.5, -36), (-66, -34.5), (-62, -34.3), (-59.5, -35.8), (-57, -36.5), (-50, -45), (-50, -60), (-80, -60)])])
for part in parts:
    if part[1] and part[1][0] in 'NFE' and part[1][1:].isdigit():
        part[2] = flat(shapely.difference(part[2], beyond, grid_size=GRID))
lakes = shapely.union_all([shape(f['geometry']).buffer(0) for f in json.loads((source/'ne_10m_lakes.geojson').read_text())['features'] if f['properties']['scalerank'] <= 1])
lakes = shapely.set_precision(shapely.intersection(lakes, box(-100, 40, -70, 66)), GRID)

states = {}
for key in STATES:
    pieces = [p for _, s, g in parts if s == key for p in polygons(g)]
    # Close the slivers that provinces from different surveys leave between them.
    whole = shapely.union_all(pieces, grid_size=GRID).buffer(.004, join_style='mitre').buffer(-.004, join_style='mitre')
    whole = shapely.difference(whole, lakes)
    if not whole.is_empty:
        states[key] = flat(shapely.set_precision(whole, GRID))

# India follows the political outlines of Cliopatria with the finer borders of scripts/asia.py.
INDIA = {
    'Kingdom of Mysore': ('M', 'Mysore', 'Mysore', 76.4, 13.1), 'Nawab of Awadh': ('M', 'Awadh', 'Avadh', 81.6, 26.6), 'Carnatic Sultanate': ('M', 'Carnatic', 'Karnatik', 78.7, 11.2),
    'Hyderabad State': ('M', 'Hyderabad', 'Haidarabad', 78.6, 17.6), 'Nawabs of Bengal': ('M', 'Bengal', 'Bengalen', 87.6, 24.6), 'Mughal Empire': ('M', 'Mughal Empire', 'Mogulreich', 76.6, 28.4),
    'Maratha Empire': ('M', 'Marathas', 'Marathen', 76.2, 21.8), 'Durrani Empire': ('M', 'Durrani Empire', 'Durrani-Reich', 67.8, 30.5)}
land = shapely.union_all([shapely.make_valid(shape(f['geometry'])) for f in json.loads((source/'ne_10m_admin_1_states_provinces.geojson').read_text())['features']
                          if f['properties']['adm0_a3'] in 'IND PAK BGD AFG KAS'.split()], grid_size=GRID)
taken = Polygon()
raw = {}
for f in json.loads((source/'cliopatria.geojson').read_text())['features']:
    p = f['properties']
    if p['Type'] == 'POLITY' and p['Name'] in INDIA and p['FromYear'] <= 1755 <= p['ToYear']:
        raw[p['Name']] = shapely.make_valid(shape(f['geometry']))
assert set(raw) == set(INDIA), set(INDIA)-set(raw)
# Close the slivers between neighbours. The coast of the source is general, so reach beyond it and cut at the finer coast.
strip = shapely.union_all([p.boundary for p in polygons(shapely.union_all([p for p in polygons(land)], grid_size=1e-3))]).simplify(.02).buffer(.16)
whole = shapely.union_all([shapely.union_all(list(raw.values())).buffer(.03).buffer(-.03), strip])
for name, area in sorted(raw.items(), key=lambda item: item[1].area):
    others = shapely.union_all([g for n, g in raw.items() if n != name])
    area = shapely.union_all([area, area.buffer(.16).difference(others)]).intersection(whole)
    area = flat(shapely.difference(flat(shapely.intersection(flat(area), land, grid_size=GRID)), taken, grid_size=GRID))
    taken = shapely.union_all([taken, area], grid_size=GRID)
    STATES[name] = INDIA[name]
    states[name] = area
# No overlaps: a state keeps only what an earlier one does not claim.
claimed = Polygon()
for key in sorted(states, key=lambda k: states[k].area):
    states[key] = shapely.MultiPolygon(polygons(shapely.difference(states[key], claimed, grid_size=GRID)))
    claimed = shapely.union_all([claimed, states[key]], grid_size=GRID)

def delta(points):
    out, x, y = [], 0, 0
    for a, b in points:
        out += [a-x, b-y]
        x, y = a, b
    return out

def build(tolerance, unit, smallest):
    simple = shapely.coverage_simplify(list(states.values()), tolerance)
    shapes = []
    for key, g in zip(states, simple):
        out = []
        for poly in [p for p in polygons(g) if p.area >= smallest] or polygons(g):
            for ring in (poly.exterior, *poly.interiors):
                if Polygon(ring).area < smallest/4:
                    continue
                pts = [(round(x*unit), round(y*unit)) for x, y in ring.coords]
                pts = [p for i, p in enumerate(pts) if not i or p != pts[i-1]]
                if len(pts) > 3:
                    out.append(delta(pts[:-1]))
        if out:
            # Lands that both Britain and France claimed are pale.
            shapes.append([keys.index(key), int(STATES[key][0] == 'D'), out])
    return shapes

TINTS = dict(B='#d9695f', H='#eaa79b', P='#5d5aa6', F='#5b86d6', A='#e0b53c', R='#5fa577', S='#4fb3ab', X='#a7c36b',
             E='#e08a3a', L='#b56aa0', I='#cbb7dd', N='#d8cbb4', M='#c9a27a', O='#b98a5a', D='#b04fa0')
places, lands = [], []
for line in (root/'data/sevenyears-towns.txt').read_text().splitlines():
    if line and not line.startswith('#'):
        rank, kind, x, y, names = line.split(' ', 4)
        en, _, de = names.partition('~')
        if kind == 'n':
            lands.append([en, de or en, float(x), float(y)])
        else:
            places.append([min(int(rank), 3), float(x), float(y), en, de or en, 'f' if kind == 'f' else 'c'])
places.sort(key=lambda p: p[0])
keys = [k for k in STATES if k in states]
out = root/'public/sevenyears'
out.mkdir(exist_ok=True)
data = dict(tints=TINTS, states=[[en, de, lon, lat, tint] for tint, en, de, lon, lat in (STATES[k] for k in keys)],
            shapes=build(.03, 1000, 4e-3), lands=lands, places=places)
for name, content in (('map', data), ('detail', dict(shapes=build(.004, 10000, 1e-4)))):
    if 'india' in sys.argv:
        # Other scripts have changed the rest of these files since.
        old = json.loads((out/(name+'.json')).read_text())
        indian = {keys.index(k) for k in INDIA}
        content = dict(old, shapes=[s for s in old['shapes'] if s[0] not in indian]+[s for s in content['shapes'] if s[0] in indian])
    text = json.dumps(content, ensure_ascii=False, separators=(',', ':'))+'\n'
    (out/(name+'.json')).write_text(text)
    print(name, len(text)//1024, 'KB')
print(len(keys), 'states,', len(places), 'towns')
