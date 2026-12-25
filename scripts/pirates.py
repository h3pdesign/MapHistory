"""Build the map of the Caribbean between 1523 and 1830: who held which island and coast, ports, forts, havens and wrecks.

Usage: python3 scripts/pirates.py SOURCES   (needs Shapely 2.1)

SOURCES holds ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson from
https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain).

Islands and coasts are put together from modern countries and provinces. Each has a list of owners with the first year
of each. Lands that a power only claimed are pale. src/realmsMap.js describes the files.
"""
import json, sys
from pathlib import Path
import shapely
from shapely.geometry import box, shape
from shapely.ops import unary_union
from shore import offshore

source, out = Path(sys.argv[1]), Path(__file__).parent.parent / 'public/pirates'
out.mkdir(exist_ok=True)
first, last = 1523, 1830
window = box(-107, -5, -56, 37)

periods = '''1523|Spanish sea|Spanisches Meer
1635|First rivals|Erste Rivalen
1655|Jamaica English|Jamaika englisch
1671|After Panama|Nach Panama
1697|Peace of Ryswick|Frieden von Rijswijk
1706|Pirates of Nassau|Piraten von Nassau
1718|Rogers in Nassau|Rogers in Nassau
1763|Peace of Paris|Frieden von Paris
1783|New republics|Neue Republiken
1821|Spain withdraws|Spanien zieht ab'''
# Letter, colour, name in the key.
owners = '''S #dcab52 Spain Spanien
B #c56f7a England/Britain England/Großbritannien
F #7486c4 France Frankreich
N #e08e4a Netherlands Niederlande
D #5f9f9a Denmark Dänemark
W #8fb6d8 Sweden Schweden
P #4d4a52 Buccaneers_and_pirates Bukaniere_und_Piraten
K #9fb17c Indigenous_lands Indigene_Gebiete
U #9aa7b8 United_States Vereinigte_Staaten
A #b69bc0 New_states Neue_Staaten'''
owners = [row.split() for row in owners.split('\n')]
tint = {row[0]: i for i, row in enumerate(owners)}

# Name in both languages, place of the name, area, owners. The area is a list of countries (three letters) and provinces,
# with ' in west,south,east,north' to keep only a part and ' not NAME' to leave out another land.
# Owners: year and letter, a star for a claim. Years without an owner are left out.
lands = '''Tortuga|Tortuga|-72.79,20.04|HTI in -73.1,19.97,-72.5,20.2|1523 S*,1630 P,1665 F,1804 A
Saint-Domingue|Saint-Domingue|-72.5,19.2|HTI not Tortuga|1523 S,1665 F*,1697 F,1804 A
Santo Domingo|Santo Domingo|-70.4,18.9|DOM|1523 S,1795 F,1809 S,1822 A
Cuba|Kuba|-78.6,21.6|CUB,USG|1523 S
Puerto Rico|Puerto Rico|-66.4,18.2|PRI|1523 S
Jamaica|Jamaika|-77.3,18.15|JAM|1523 S,1655 B
Cayman Islands|Kaimaninseln|-81.2,19.45|CYM|1670 B
Bahamas|Bahamas|-76.6,24.2|BHS|1648 B,1706 P,1718 B
Turks and Caicos|Turks- und Caicosinseln|-71.8,21.75|TCA|1764 B
Bermuda|Bermuda|-64.77,32.38|BMU|1612 B
Old Providence|Providencia|-81.37,13.35|CO-SAP|1630 B,1641 S,1821 A
Virgin Islands|Jungferninseln|-64.6,18.5|VGB|1523 K,1672 B
St Thomas|St. Thomas|-64.93,18.36|VIR in -65.2,18.28,-64.83,18.5|1523 K,1672 D
St John|St. John|-64.74,18.34|VIR in -64.83,18.28,-64.5,18.5|1523 K,1718 D
St Croix|St. Croix|-64.75,17.73|VIR in -65,17.5,-64.4,17.9|1523 K,1651 F,1696 F*,1733 D
Anguilla|Anguilla|-63.05,18.22|AIA|1523 K,1650 B
St Martin|St. Martin|-63.06,18.09|MAF|1523 K,1648 F
Sint Maarten|Sint Maarten|-63.06,18.03|SXM|1523 K,1648 N
St Barthélemy|St. Barthélemy|-62.83,17.9|BLM|1523 K,1648 F,1784 W
Saba and Statia|Saba und Statia|-63,17.52|NLD in -63.4,17.4,-62.9,17.7|1523 K,1636 N
St Kitts|St. Kitts|-62.78,17.34|KNA in -63,17.3,-62.6,17.38|1523 K,1624 B
Basseterre|Basseterre|-62.7,17.28|KNA in -63,17.215,-62.5,17.3|1523 K,1627 F,1713 B
Capesterre|Capesterre|-62.82,17.4|KNA in -63,17.38,-62.6,17.5|1523 K,1627 F,1713 B
Nevis|Nevis|-62.58,17.15|KNA in -62.7,17,-62.5,17.215|1523 K,1628 B
Barbuda|Barbuda|-61.8,17.63|ATG in -62,17.4,-61.5,17.9|1523 K,1666 B
Antigua|Antigua|-61.8,17.08|ATG in -62.5,16.8,-61.5,17.4|1523 K,1632 B
Montserrat|Montserrat|-62.19,16.74|MSR|1523 K,1632 B
Guadeloupe|Guadeloupe|-61.55,16.2|FR-GP|1523 K,1635 F
Dominica|Dominica|-61.36,15.42|DMA|1523 K,1763 B
Martinique|Martinique|-61.02,14.66|FR-MQ|1523 K,1635 F
St Lucia|St. Lucia|-60.98,13.9|LCA|1523 K,1763 F,1814 B
St Vincent|St. Vincent|-61.2,13.25|VCT|1523 K,1763 B
Grenada|Grenada|-61.68,12.12|GRD|1523 K,1650 F,1763 B
Barbados|Barbados|-59.55,13.18|BRB|1627 B
Tobago|Tobago|-60.7,11.24|TTO in -60.95,11,-60.4,11.4|1523 K,1763 B,1781 F,1793 B
Trinidad|Trinidad|-61.25,10.4|TTO in -62,10,-60.9,10.95|1523 S,1797 B
Curaçao|Curaçao|-68.98,12.18|CUW|1523 S,1634 N
Aruba|Aruba|-69.97,12.5|ABW|1523 S,1636 N
Bonaire|Bonaire|-68.27,12.18|NLD in -68.6,11.9,-68,12.4|1523 S,1636 N
Venezuela|Venezuela|-65.6,7.6|VEN|1523 S*,1528 S,1821 A
New Granada|Neugranada|-74.2,5.9|COL not Old Providence|1523 S*,1533 S,1821 A
Panama|Panama|-80.4,8.3|PAN|1523 S,1821 A
Costa Rica|Costa Rica|-84,9.9|CRI|1523 S*,1563 S,1821 A
Mosquito Coast|Moskitoküste|-84,13.6|NI-AN,NI-AS,HN-GD|1523 K
Nicaragua|Nicaragua|-86,12.6|NIC not Mosquito Coast|1524 S,1821 A
Honduras|Honduras|-86.8,14.8|HND not Mosquito Coast|1524 S,1821 A
Guatemala|Guatemala|-90.4,15.2|GTM,SLV not Petén|1524 S,1821 A
Petén|Petén|-89.9,16.9|GT-PE|1523 K,1697 S,1821 A
Belize|Belize|-88.7,17.2|BLZ|1523 K,1662 B*,1798 B
Yucatán|Yucatán|-89,20.2|MX-YUC,MX-CAM,MX-ROO|1523 K,1542 S,1821 A
Nuevo Santander|Nuevo Santander|-98.6,24.2|MX-TAM|1523 K,1748 S,1821 A
New Spain|Neuspanien|-98.2,19.4|MX-VER,MX-TAB,MX-CHP,MX-OAX,MX-PUE,MX-TLA,MX-HID,MX-MEX,MX-DIF,MX-MOR,MX-GRO,MX-QUE,MX-SLP,MX-GUA,MX-MIC,MX-JAL,MX-COL,MX-AGU|1523 S,1821 A
Texas|Texas|-98.5,31|US-TX|1523 K,1716 S*,1821 A
Louisiana|Louisiana|-92.4,31|US-LA|1523 K,1699 F,1763 S,1803 U
West Florida|Westflorida|-88.3,30.65|US-MS in -98,29,-80,31;US-AL in -98,29,-80,31|1523 K,1699 F,1763 B,1783 S,1813 U
Mississippi|Mississippi|-88.2,32.8|US-MS in -98,31,-80,36.6;US-AL in -98,31,-80,36.6|1523 K,1798 U
Florida|Florida|-81.8,28.5|US-FL|1523 K,1565 S*,1763 B,1783 S,1821 U
Georgia|Georgia|-83.2,32.6|US-GA|1523 K,1733 B,1783 U
South Carolina|South Carolina|-80.7,33.8|US-SC|1523 K,1670 B,1783 U
North Carolina|North Carolina|-78.6,35.5|US-NC|1523 K,1663 B,1783 U
Essequibo|Essequibo|-58.9,5.4|GUY|1523 K,1616 N*,1803 B'''
lands = [row.split('|') for row in lands.split('\n')]

regions = '''Greater Antilles|Große Antillen|-74.6,18.95
Leeward Islands|Inseln über dem Winde · Norden|-62.1,18.4
Windward Islands|Inseln über dem Winde · Süden|-60.5,14.4
Spanish Main|Spanisches Festland|-71.4,10.45
Isthmus of Darien|Landenge von Darién|-77.7,8.7
Bay of Honduras|Golf von Honduras|-87.4,16.7
Bay of Campeche|Bucht von Campeche|-93.4,19.6
Gulf of Mexico|Golf von Mexiko|-90,25
Florida Strait|Floridastraße|-80.6,24.1
Bahama Channel|Bahamakanal|-79.4,27.2
Windward Passage|Windward-Passage|-74,20.2
Mona Passage|Mona-Passage|-67.9,18.7
Yucatán Channel|Yucatánkanal|-85.7,21.7
Caribbean Sea|Karibisches Meer|-75.2,14.8
Caicos Passage|Caicos-Passage|-72.9,22
Llanos|Llanos|-68,8'''
regions = [row.split('|') for row in regions.split('\n')]

# Rank, position, English and German name, kind (c town, f fortress, p haven of pirates, w wreck), years.
places = '''0 -82.352 23.139 Havana Havanna c
0 -69.884 18.473 Santo_Domingo Santo_Domingo c
0 -75.551 10.424 Cartagena Cartagena c
0 -96.133 19.2 Veracruz Veracruz c
0 -76.841 17.937 Port_Royal Port_Royal p 1655-1692
0 -77.342 25.078 Nassau Nassau p 1695-1718
0 -77.342 25.078 Nassau Nassau c 1719-1830
0 -66.118 18.466 San_Juan San_Juan c
0 -79.485 9.006 Old_Panama Alt-Panama c 1523-1671
0 -79.535 8.952 Panama Panama c 1673-1830
1 -72.725 20.009 Basse-Terre_(Tortuga) Basse-Terre_(Tortuga) p 1630-1694
1 -72.867 18.431 Petit-Goâve Petit-Goâve p 1665-1713
1 -79.655 9.554 Portobelo Portobelo f 1597-1830
1 -79.468 9.57 Nombre_de_Dios Nombre_de_Dios c 1523-1596
1 -71.612 10.642 Maracaibo Maracaibo c 1529-1830
1 -90.535 19.846 Campeche Campeche f 1540-1830
1 -75.829 20.021 Santiago_de_Cuba Santiago_de_Cuba c
1 -76.793 17.968 Kingston Kingston c 1692-1830
1 -76.957 17.996 Spanish_Town Spanish_Town c
1 -81.31 29.895 St_Augustine St._Augustine f 1565-1830
1 -79.931 32.776 Charles_Town_(Charleston) Charles_Town_(Charleston) c 1680-1830
1 -90.064 29.957 New_Orleans New_Orleans c 1718-1830
1 -72.2 19.76 Cap-Français Cap-Français c 1670-1830
1 -61.073 14.601 Fort-Royal Fort-Royal f 1638-1830
1 -59.616 13.097 Bridgetown Bridgetown c 1628-1830
1 -68.933 12.105 Willemstad Willemstad c 1634-1830
1 -64.931 18.342 Charlotte_Amalie Charlotte_Amalie c 1672-1830
1 -66.917 10.506 Caracas Caracas c 1567-1830
1 -96.927 19.53 Jalapa Jalapa c
1 -90 29.27 Barataria_(Grande_Terre) Barataria_(Grande_Terre) p 1808-1814
1 -94.79 29.305 Galveston Galveston p 1816-1820
1 -75.995 35.114 Ocracoke Ocracoke p 1718-1718
1 -73.65 18.08 Île-à-Vache Île-à-Vache p 1650-1700
1 -81.373 13.38 Old_Providence Providencia p 1630-1671
1 -88.188 17.495 Belize Belize c 1662-1830
2 -72.634 18.511 Léogâne Léogâne c 1665-1830
2 -72.838 19.937 Port-de-Paix Port-de-Paix c 1665-1830
2 -80.003 9.323 San_Lorenzo_(Chagres) San_Lorenzo_(Chagres) f 1597-1830
2 -77.909 21.381 Puerto_Príncipe_(Camagüey) Puerto_Príncipe_(Camagüey) c 1528-1830
2 -81.578 23.05 Matanzas Matanzas c 1693-1830
2 -79.443 21.934 Sancti_Spíritus Sancti_Spíritus c
2 -79.984 21.802 Trinidad_(Cuba) Trinidad_(Kuba) c
2 -80.465 22.066 Jagua_(Cienfuegos) Jagua_(Cienfuegos) f 1745-1830
2 -74.5 20.347 Baracoa Baracoa c
2 -75.21 19.94 Guantánamo_Bay Bucht_von_Guantánamo c
2 -74.21 11.245 Santa_Marta Santa_Marta c 1525-1830
2 -72.909 11.553 Ríohacha Ríohacha c 1545-1830
2 -75.585 9.525 Tolú Tolú c 1535-1830
2 -71.6 10.98 San_Carlos_de_la_Barra San_Carlos_de_la_Barra f 1623-1830
2 -71.133 9.267 Gibraltar_(Venezuela) Gibraltar_(Venezuela) c 1592-1830
2 -69.674 11.405 Coro Coro c 1527-1830
2 -68.009 10.478 Puerto_Cabello Puerto_Cabello f 1730-1830
2 -66.932 10.601 La_Guaira La_Guaira f 1589-1830
2 -64.175 10.457 Cumaná Cumaná c
2 -63.794 10.999 Pampatar_(Margarita) Pampatar_(Margarita) f 1535-1830
2 -61.516 10.65 Puerto_de_España Port_of_Spain c 1560-1830
2 -85.956 11.93 Granada Granada c 1524-1830
2 -84.41 11.018 El_Castillo_(San_Juan_River) El_Castillo_(Río_San_Juan) f 1675-1830
2 -85.954 15.92 Trujillo Trujillo c 1525-1830
2 -88.617 15.69 Santo_Tomás_de_Castilla Santo_Tomás_de_Castilla c 1604-1830
2 -88.993 15.637 San_Felipe_(Río_Dulce) San_Felipe_(Río_Dulce) f 1652-1830
2 -86.35 16.35 Roatán Roatán p 1638-1650
2 -92.93 17.99 Villahermosa Villahermosa c 1564-1830
2 -97.394 20.96 Tuxpan Tuxpan c
2 -91.83 18.64 Laguna_de_Términos Laguna_de_Términos p 1600-1716
2 -88.389 18.676 Bacalar Bacalar f 1545-1830
2 -89.624 20.967 Mérida Mérida c 1542-1830
2 -77.92 18.48 Montego_Bay Montego_Bay c 1655-1830
2 -78.35 18.27 Negril Negril c 1655-1830
2 -70.69 19.8 Puerto_Plata Puerto_Plata c
2 -69.337 19.205 Samaná Samaná p 1673-1756
2 -70.697 19.45 Santiago_de_los_Caballeros Santiago_de_los_Caballeros c
2 -62.725 17.297 Basseterre Basseterre c 1627-1830
2 -62.837 17.347 Brimstone_Hill Brimstone_Hill f 1690-1830
2 -62.624 17.137 Charlestown_(Nevis) Charlestown_(Nevis) c 1660-1830
2 -61.761 17.008 English_Harbour English_Harbour f 1725-1830
2 -62.984 17.482 Oranjestad_(St_Eustatius) Oranjestad_(St._Eustatius) c 1636-1830
2 -61.726 15.995 Basse-Terre_(Guadeloupe) Basse-Terre_(Guadeloupe) c 1643-1830
2 -61.177 14.742 Saint-Pierre Saint-Pierre c 1635-1830
2 -61.753 12.052 St_George’s St._George’s f 1650-1830
2 -61.24 13.01 Bequia Bequia c
2 -64.703 17.747 Christiansted Christiansted c 1735-1830
2 -81.8 24.555 Key_West_(Thompson’s_Island) Key_West_(Thompson’s_Island) c 1822-1830
2 -81.092 32.081 Savannah Savannah c 1733-1830
2 -76.667 34.715 Beaufort_(Topsail_Inlet) Beaufort_(Topsail_Inlet) c 1709-1830
2 -76.814 35.471 Bath Bath c 1705-1830
2 -87.217 30.413 Pensacola Pensacola f 1698-1830
2 -88.043 30.694 Mobile Mobile c 1711-1830
2 -64.678 32.381 St_George’s_(Bermuda) St._George’s_(Bermuda) c 1612-1830
2 -76.639 25.5 Harbour_Island_(Eleuthera) Harbour_Island_(Eleuthera) p 1700-1718
2 -65.655 18.325 Fajardo Fajardo c 1772-1830
2 -67.146 18.087 Cabo_Rojo Cabo_Rojo p 1818-1825
2 -89.191 13.699 San_Salvador San_Salvador c 1525-1830
2 -83.919 9.864 Cartago Cartago c 1563-1830
2 -80.98 8.1 Santiago_de_Veraguas Santiago_de_Veraguas c 1621-1830
2 -90.734 14.557 Santiago_de_Guatemala Santiago_de_Guatemala c 1543-1830
3 -77.72 8.917 Golden_Island Golden_Island p 1680-1700
3 -79.567 9.633 Isla_Grande Isla_Grande c
3 -77.8 25.77 Great_Harbour_Cay Great_Harbour_Cay c
3 -79.808 19.714 Cayman_Brac Cayman_Brac c
3 -64.433 18.45 Spanish_Town_(Virgin_Gorda) Spanish_Town_(Virgin_Gorda) c 1680-1830
3 -80.394 27.71 Wreck_of_the_1715_fleet Wrack_der_Flotte_von_1715 w 1715-1830
3 -82.33 24.53 Wreck_of_the_Atocha Wrack_der_Atocha w 1622-1830
3 -80.68 24.85 Wrecks_of_the_1733_fleet Wracks_der_Flotte_von_1733 w 1733-1830
3 -76.688 34.665 Wreck_of_the_Queen_Anne’s_Revenge Wrack_der_Queen_Anne’s_Revenge w 1718-1830
3 -67.5 11.95 Las_Aves,_wrecks_of_1678 Las_Aves,_Wracks_von_1678 w 1678-1830
3 -69.0 18.345 Wreck_of_the_Quedagh_Merchant Wrack_der_Quedagh_Merchant w 1699-1830
3 -80.62 24.85 Wreck_of_USS_Alligator Wrack_der_USS_Alligator w 1822-1830'''


def parts(area): return [p for p in getattr(area, 'geoms', [area]) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')
def at(text): return [float(v) for v in text.split(',')]
def words(text): return text.replace('_', ' ')

units = {}
for file, key in (('ne_10m_admin_0_countries', 'ADM0_A3'), ('ne_10m_admin_1_states_provinces', 'iso_3166_2')):
    for feature in json.load(open(source / f'{file}.geojson'))['features']:
        area, name = shape(feature['geometry']), feature['properties'][key]
        if name and area.intersects(window): units[name] = solid(area & window)
areas = {}
# Lands that leave out others come after those.
for name, _, _, text, _ in sorted(lands, key=lambda row: ' not ' in row[3]):
    text, _, less = text.partition(' not ')
    area = shapely.Polygon()
    for part in text.split(';'):
        codes, _, limits = part.partition(' in ')
        piece = unary_union([units[n] for n in codes.split(',')])
        area |= piece & box(*at(limits)) if limits else piece
    areas[name] = solid(area - areas[less] if less else area)
    assert not areas[name].is_empty, name

def ring(points, unit):
    flat, x, y = [], 0, 0
    for a, b in points:
        a, b = round(a * unit), round(b * unit)
        if flat and (a, b) == (x, y): continue
        flat += [a - x, b - y]
        x, y = a, b
    return flat
def rings(area, unit, least):
    found = [ring(r.coords, unit) for p in sorted(parts(area), key=lambda p: -p.area) if p.area > least for r in (p.exterior, *p.interiors)]
    return [r for r in found if len(r) >= 8]

lands_of = {row[0]: row[3] for row in lands}
states, spans = [], []
for name, german, spot, _, text in lands:
    rows = [row.split() for row in text.split(',')]
    for n, (year, owner) in enumerate(rows):
        end = int(rows[n + 1][0]) - 1 if n + 1 < len(rows) else last
        state = [name, german, *at(spot), tint[owner[0]]]
        # These names came with the colonies.
        if owner == 'K' and ('US-' in lands_of[name] and name != 'Florida'): state[:2] = ['', '']
        # The western part of Hispaniola became Haiti.
        if name == 'Saint-Domingue':
            if owner == 'A': state[:2] = ['Haiti', 'Haiti']
            if owner == 'S': state[:2] = ['Hispaniola', 'Hispaniola']
        if state not in states: states.append(state)
        spans.append((name, states.index(state), int(owner.endswith('*')), int(year), end))
names = [row[0] for row in lands]
# The lands around that this map does not show, so that no area spreads into them.
whole = unary_union(list(areas.values()))
others = [rest for name, area in units.items() if len(name) == 3 and not (rest := solid(area - whole)).is_empty]
def shapes(tolerance, unit, least, close=False):
    # Neighbours keep their common border.
    simple = dict(zip(names, shapely.coverage_simplify(offshore([areas[n] for n in names], others) if close else [areas[n] for n in names], tolerance)))
    done = {}
    for n in names:
        done[n] = rings(simple[n], unit, least) or rings(simple[n], unit, 0) or rings(areas[n], unit, 0)
        assert done[n], n
    return [[state, pale, done[n], a, b] for n, state, pale, a, b in spans]
towns = []
for row in places.split('\n'):
    rank, lon, lat, en, de, kind, *years = row.split()
    towns.append([int(rank), float(lon), float(lat), words(en), words(de), kind, *([int(v) for v in years[0].split('-')] if years else [])])

write('map', dict(shore=1, own=len(owners), tints=[o[1] for o in owners], key=[[i, *map(words, o[2:])] for i, o in enumerate(owners)], states=states, shapes=shapes(.012, 1000, 3e-4),
    lands=[[en, de, *at(spot)] for en, de, spot in regions], places=towns,
    periods=[[int(y), en, de] for y, en, de in (row.split('|') for row in periods.split('\n'))]))
write('detail', dict(shapes=shapes(.0012, 10000, 1e-5, True)))
print(len(lands), 'lands,', len(states), 'owners,', len(towns), 'places')
