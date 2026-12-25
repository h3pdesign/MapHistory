"""Build the map of the South American wars of independence, 1776 to 1830: whose land it was, year by year.

Usage: python3 scripts/bolivar.py SOURCES CELLS   (needs Shapely 2.1)

SOURCES holds ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson from
https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain).

Lands are put together from modern countries and provinces. Each has a list of owners with the first year of each.
Where only part of a province counts, the edge follows the catchments of scripts/catchments.py, which CELLS holds.
The owner of a year is the one at its end. Contested or only claimed lands are pale. Lands of one owner are joined.
src/realmsMap.js describes the files.
"""
import json, sys
from pathlib import Path
import shapely
from shapely.geometry import box, shape
from shapely.ops import unary_union
from natural import Natural
from shore import offshore

source, natural, out = Path(sys.argv[1]), Natural(sys.argv[2]), Path(__file__).parent.parent / 'public/bolivar'
out.mkdir(exist_ok=True)
first, last = 1776, 1830
window = box(-93, -57, -30, 24)

periods = '''1776|Spain’s viceroyalties|Spaniens Vizekönigreiche
1780|Risings in the Andes|Aufstände in den Anden
1784|Unrest and new ideas|Unruhe und neue Ideen
1810|The first juntas|Die ersten Juntas
1812|War to the death|Krieg bis zum Tod
1815|Spain returns|Spanien kehrt zurück
1817|Across the Andes|Über die Anden
1819|Boyacá and Colombia|Boyacá und Kolumbien
1821|Carabobo, Lima, Quito|Carabobo, Lima, Quito
1823|Junín and Ayacucho|Junín und Ayacucho
1825|New republics|Neue Republiken
1830|Colombia breaks up|Kolumbien zerfällt'''
# Letter, colour, name in the key.
owners = '''S #dcab52 Spain Spanien
R #d9825f First_republics_and_juntas Erste_Republiken_und_Juntas
G #6f8fc9 Republic_of_Colombia Republik_Kolumbien
V #8a6fb5 Venezuela Venezuela
Q #5fa58f Ecuador Ecuador
P #c0678c Peru Peru
B #a39a3c Bolivia Bolivien
C #c4544c Chile Chile
U #86bfe0 United_Provinces_(Argentina) Vereinigte_Provinzen_(Argentinien)
Y #b58d6a Paraguay Paraguay
O #4f9aa3 Banda_Oriental,_Uruguay Banda_Oriental,_Uruguay
L #6d9a6a Portugal Portugal
Z #93b95a Empire_of_Brazil Kaiserreich_Brasilien
E #b9a7cf Other_colonies Andere_Kolonien
A #9aa7b8 Other_new_states Andere_neue_Staaten
K #cdd0b0 Indigenous_lands Indigene_Gebiete'''
owners = [row.split() for row in owners.split('\n')]
tint = {row[0]: i for i, row in enumerate(owners)}

# Names of states on the map: owner with a small letter for one of its lands, both languages, place.
labels = '''Sv|Captaincy General of Venezuela|Generalkapitanat Venezuela|-66.3,8.4
Sn|Viceroyalty of New Granada|Vizekönigreich Neugranada|-74.2,5.6
Sq|Audiencia of Quito|Audiencia Quito|-78.8,-1.2
Sp|Viceroyalty of Peru|Vizekönigreich Peru|-75.2,-11.9
Si|Viceroyalty of Peru|Vizekönigreich Peru|-72.4,-14.6
Sa|Viceroyalty of the Río de la Plata|Vizekönigreich Río de la Plata|-63.6,-25.4
Sh|Upper Peru|Oberperu|-65.4,-18.6
Sc|Captaincy General of Chile|Generalkapitanat Chile|-71.2,-34
So|Montevideo|Montevideo|-56,-32.9
Sx|Paraguay|Paraguay|-56.3,-25.6
Rv|Republic of Venezuela|Republik Venezuela|-66.3,8.7
Rn|United Provinces of New Granada|Vereinigte Provinzen von Neugranada|-74.4,6
Rq|State of Quito|Staat Quito|-78.6,-.7
Rg|Free Province of Guayaquil|Freie Provinz Guayaquil|-80,-1.4
G|Republic of Colombia|Republik Kolumbien|-73.4,4.9
V|State of Venezuela|Staat Venezuela|-66.3,8.4
Q|State of Ecuador|Staat Ecuador|-78.8,-1.2
P|Republic of Peru|Republik Peru|-75.2,-11.9
B|Republic of Bolivia|Republik Bolivien|-64.8,-17.6
C|Chile|Chile|-71.2,-34
U|United Provinces of the Río de la Plata|Vereinigte Provinzen des Río de la Plata|-64.4,-30.4
Uh|Upper Peru|Oberperu|-65.4,-18.6
Uo|Banda Oriental|Banda Oriental|-56,-32.9
Y|Paraguay|Paraguay|-56.3,-25.6
Of|Federal League|Föderale Liga|-58.4,-31.2
Oo|Banda Oriental|Banda Oriental|-56,-32.9
O|Uruguay|Uruguay|-56,-32.9
L|Portuguese Brazil|Portugiesisches Brasilien|-46.5,-13
Lo|Banda Oriental|Banda Oriental|-56,-32.9
Z|Empire of Brazil|Kaiserreich Brasilien|-46.5,-13
Zo|Cisplatina|Cisplatina|-56,-32.9
Ah|Haiti|Haiti|-72.4,19.1'''
labels = {key: (en, de, *map(float, spot.split(','))) for key, en, de, spot in (row.split('|') for row in labels.split('\n'))}

# Name for the asserts below, area, owners. The area is a list of countries (three letters) and provinces, with
# ' in west,south,east,north' to keep only a part and ' not NAME' to leave out other lands.
# Owners: year and key of labels, a star for a pale land. Lands without a label of their own use the letter alone.
lands = '''Caracas|VE-A,VE-X,VE-M,VE-D,VE-G,VE-U,VE-H,VE-P,VE-K,VE-J,VE-W|1776 Sv,1810 Rv,1812 Sv,1813 Rv,1814 Sv,1821 G,1830 V
Mérida|VE-L,VE-T,VE-E,VE-S|1776 Sv,1810 Rv,1812 Sv,1813 Rv,1814 Sv,1820 G,1830 V
Coro and Maracaibo|VE-I,VE-V|1776 Sv,1821 G,1822 Sv*,1823 G,1830 V
Cumaná|VE-B,VE-N,VE-R|1776 Sv,1810 Rv,1812 Sv,1813 Rv,1814 Sv,1816 Rv*,1819 G*,1821 G,1830 V
Margarita|VE-O|1776 Sv,1810 Rv,1812 Sv,1813 Rv,1815 Sv,1816 Rv,1819 G,1830 V
Guayana|VE-F in -68,6.3,-59,10;VE-Y|1776 Sv,1817 Rv,1819 G,1830 V
Apure|VE-C|1776 Sv,1810 Rv,1812 Sv,1816 Rv,1819 G,1830 V
Upper Orinoco|VE-F in -68,3,-59,6.3;VE-Z|1776 K
Bogotá|CO-CUN,CO-BOY,CO-SAN,CO-NSA,CO-TOL,CO-HUI,CO-CAL,CO-RIS,CO-ANT|1776 Sn,1810 Rn,1816 Sn,1819 G
Cartagena|CO-BOL,CO-ATL,CO-SUC,CO-COR|1776 Sn,1810 Rn,1815 Sn,1819 S,1821 G
Guajira|CO-LAG in -72.9,11.3,-71,12.7|1776 K
Santa Marta|CO-MAG,CO-CES,CO-LAG not Guajira|1776 Sn,1819 S,1820 G
Popayán|CO-CAU,CO-VAC,CO-QUI|1776 Sn,1811 Rn,1816 Sn,1819 S,1820 G
Pasto|CO-NAR|1776 Sn,1819 S,1822 G
Chocó|CO-CHO|1776 Sn,1810 Rn,1816 Sn,1819 S,1820 G
Casanare|CO-CAS,CO-ARA,CO-MET|1776 Sn,1810 Rn,1816 Rn*,1819 G
Caquetá|CO-AMA,CO-CAQ,CO-PUT,CO-GUA,CO-GUV,CO-VAU,CO-VID|1776 K
Panama|PAN|1776 Sn,1819 S,1821 G
Quito|EC-P,EC-C,EC-I,EC-X,EC-T,EC-B,EC-H,EC-SD,EC-E|1776 Sq,1810 Rq,1812 Sq,1822 G,1830 Q
Cuenca|EC-A,EC-F,EC-L|1776 Sq,1822 G,1830 Q
Guayaquil|EC-G,EC-M,EC-R,EC-O,EC-SE|1776 Sq,1820 Rg,1822 G,1830 Q
Oriente|EC-D,EC-N,EC-S,EC-U,EC-Y,EC-Z|1776 K
Trujillo|PE-TUM,PE-PIU,PE-LAM,PE-LAL,PE-CAJ,PE-AMA,PE-SAM|1776 Sp,1820 P
Lima|PE-LIM,PE-CAL,PE-ANC,PE-ICA|1776 Sp,1821 P
Central highlands|PE-HUC,PE-PAS,PE-JUN,PE-HUV,PE-AYA|1776 Sp,1821 Si*,1824 P
Cuzco|PE-CUS,PE-APU,PE-PUN|1776 Sp,1780 Sp*,1782 Sp,1814 Sp*,1815 Sp,1821 Si,1824 P
Arequipa|PE-ARE,PE-MOQ,PE-TAC,CL-AP,CL-TA|1776 Sp,1821 Si,1824 P
Ucayali|PE-LOR,PE-UCA,PE-MDD|1776 K
La Paz and Potosí|BO-L,BO-O,BO-P,BO-C,BO-H,BO-T,CL-AN|1776 Sa,1780 Sa*,1782 Sa,1810 Uh*,1811 Sh*,1817 Sh,1825 B
Santa Cruz|BO-S|1776 Sa,1810 Uh*,1811 Sh,1813 Uh*,1816 Sh,1825 B
Beni|BO-B|1776 Sa*,1810 Sh*,1825 B*
Pando|BO-N|1776 K
Salta|AR-A,AR-Y|1776 Sa,1810 U,1812 U*,1822 U
Tucumán and Cuyo|AR-T,AR-G,AR-K,AR-F,AR-X,AR-D,AR-J;AR-M in -71,-35,-66,-31.5|1776 Sa,1810 U
Buenos Aires|AR-C;AR-B in -64,-36,-56,-33|1776 Sa,1810 U
Litoral|AR-E,AR-W,AR-N;AR-S in -63,-35,-59,-29.6|1776 Sa,1810 U,1815 Of,1820 U
Chaco|AR-H,AR-P;AR-S in -63,-29.6,-58,-27.5;PY-15,PY-16,PY-19|1776 K
Pampas and Patagonia|AR-B in -64,-42,-56,-36;AR-M in -71,-38,-66,-35;AR-L,AR-Q,AR-R,AR-U,AR-Z,AR-V|1776 K
Paraguay|PY-1,PY-2,PY-3,PY-4,PY-5,PY-6,PY-7,PY-8,PY-9,PY-10,PY-11,PY-12,PY-13,PY-14,PY-ASU|1776 Sa,1810 Sx,1811 Y
Uruguay|UY-AR,UY-CA,UY-CL,UY-CO,UY-DU,UY-FD,UY-FS,UY-LA,UY-MA,UY-MO,UY-PA,UY-RN,UY-RO,UY-RV,UY-SA,UY-SJ,UY-SO,UY-TA,UY-TT|1776 Sa,1810 So,1811 So*,1814 Uo,1815 Of,1817 Lo*,1820 Lo,1822 Zo,1825 Oo*,1828 O
Falklands|FLK|1776 Sa,1811 K*,1829 U*
Santiago|CL-AT,CL-CO,CL-VS,CL-RM,CL-LI,CL-ML|1776 Sc,1810 C,1814 Sc,1817 C
Concepción|CL-NB,CL-BI|1776 Sc,1810 C,1813 Sc,1817 C*,1819 C
Araucanía|CL-AR|1776 K
Chiloé|CL-LL in -76,-45,-71,-41.75|1776 Sc,1817 S,1826 C
Valdivia|CL-LR,CL-LL not Chiloé|1776 Sc,1817 S,1820 C
Fjords|CL-AI,CL-MA|1776 K
Eastern Missions|BR-RS in -58,-30,-54.2,-27|1776 Sa,1801 L,1822 Z
Brazil|BR-AL,BR-CE,BR-DF,BR-ES,BR-GO,BR-MG,BR-MS,BR-PB,BR-PE,BR-PR,BR-RJ,BR-RN,BR-RS,BR-SC,BR-SE,BR-SP,BR-TO,BR-MT not Eastern Missions|1776 L,1822 Z
Bahia|BR-BA|1776 L,1822 Z*,1823 Z
Pará and Maranhão|BR-PA,BR-MA,BR-PI|1776 L,1822 Ln,1823 Z
Amazonas|BR-AM,BR-RR,BR-RO,BR-AP|1776 Ln*,1823 Z*
Acre|BR-AC|1776 K
French Guiana|FR-GF|1776 E,1809 Ln,1817 E
Guiana|GUY,SUR|1776 E
Trinidad|TTO|1776 S,1797 E
Lesser Antilles|CUW,ABW,NLD,GRD,VCT,BRB,LCA,FR-MQ,FR-GP,DMA,ATG,MSR,KNA,SXM,MAF,AIA,VGB,VIR,JAM,CYM,BHS,TCA,BLZ|1776 E
Haiti|HTI|1776 E,1804 Ah
Santo Domingo|DOM|1776 S,1795 E,1809 S,1822 Ah
Cuba and Puerto Rico|CUB,USG,PRI|1776 S
Central America|GTM,SLV,HND,NIC,CRI|1776 S,1821 A'''
lands = [row.split('|') for row in lands.split('\n')]

regions = '''Llanos|Llanos|-68.6,7.9
Altiplano|Altiplano|-68.1,-18.9
Pampas|Pampa|-62.6,-36.6
Patagonia|Patagonien|-69.2,-43.5
Araucanía|Araukanien|-72.3,-38.4
Gran Chaco|Gran Chaco|-61,-23.3
Cuyo|Cuyo|-67.6,-32.2
Banda Oriental|Banda Oriental|-54.8,-33.8
Amazon rainforest|Amazonas-Regenwald|-66,-5
Orinoco|Orinoco|-65.2,7.75
Guajira|Guajira|-72,12
Casanare|Casanare|-71.6,5.4
Pasto|Pasto|-77.9,1.5
Atacama|Atacama|-69.3,-23.6
Titicaca|Titicacasee|-69.4,-15.85
Caribbean Sea|Karibisches Meer|-72,14.5
Pacific Ocean|Pazifischer Ozean|-83,-20
Río de la Plata|Río de la Plata|-56.7,-35.3'''
regions = [row.split('|') for row in regions.split('\n')]

# Rank, position, English and German name, kind (c town, f fortress), years.
places = '''0 -66.914 10.506 Caracas Caracas c
0 -74.076 4.598 Bogotá Bogotá c
0 -78.513 -0.22 Quito Quito c
0 -77.031 -12.046 Lima Lima c
0 -65.26 -19.047 Chuquisaca_(Sucre) Chuquisaca_(Sucre) c
0 -70.65 -33.438 Santiago_de_Chile Santiago_de_Chile c
0 -58.372 -34.608 Buenos_Aires Buenos_Aires c
0 -57.636 -25.282 Asunción Asunción c
0 -56.203 -34.906 Montevideo Montevideo f
0 -43.175 -22.903 Rio_de_Janeiro Rio_de_Janeiro c
0 -72.338 18.547 Port-au-Prince Port-au-Prince c
1 -75.551 10.424 Cartagena Cartagena f
1 -74.211 11.244 Santa_Marta Santa_Marta c
1 -79.535 8.952 Panama Panama c
1 -63.549 8.139 Angostura_(Ciudad_Bolívar) Angostura_(Ciudad_Bolívar) c
1 -71.606 10.642 Maracaibo Maracaibo c
1 -68.009 10.478 Puerto_Cabello Puerto_Cabello f
1 -72.504 7.889 Cúcuta Cúcuta c
1 -76.606 2.441 Popayán Popayán c
1 -79.883 -2.194 Guayaquil Guayaquil c
1 -79.004 -2.897 Cuenca Cuenca c
1 -77.147 -12.064 Callao Callao f
1 -71.978 -13.517 Cuzco Cuzco c
1 -79.029 -8.112 Trujillo_(Peru) Trujillo_(Peru) c
1 -71.537 -16.399 Arequipa Arequipa c
1 -68.134 -16.496 La_Paz La_Paz c
1 -65.753 -19.589 Potosí Potosí c
1 -65.411 -24.789 Salta Salta c
1 -65.204 -26.83 Tucumán Tucumán c
1 -64.183 -31.417 Córdoba Córdoba c
1 -68.844 -32.89 Mendoza Mendoza c
1 -73.05 -36.827 Concepción Concepción c
1 -73.246 -39.814 Valdivia Valdivia f
1 -71.63 -33.046 Valparaíso Valparaíso c
1 -38.511 -12.974 Salvador Salvador c
1 -34.877 -8.063 Recife Recife c
1 -46.634 -23.548 São_Paulo São_Paulo c
1 -51.23 -30.033 Porto_Alegre Porto_Alegre c
1 -48.504 -1.456 Belém Belém c
1 -76.793 17.968 Kingston Kingston c
1 -82.352 23.139 Havana Havanna c
2 -64.175 10.457 Cumaná Cumaná c
2 -64.684 10.133 Barcelona Barcelona c
2 -69.674 11.405 Coro Coro c
2 -68.007 10.18 Valencia Valencia c
2 -69.32 10.067 Barquisimeto Barquisimeto c
2 -71.145 8.598 Mérida Mérida c
2 -70.434 9.366 Trujillo_(Venezuela) Trujillo_(Venezuela) c
2 -70.207 8.622 Barinas Barinas c
2 -67.472 7.888 San_Fernando_de_Apure San_Fernando_de_Apure c
2 -67.429 8.924 Calabozo Calabozo c
2 -66.932 10.601 La_Guaira La_Guaira f
2 -74.426 9.242 Mompox Mompox c
2 -73.356 8.238 Ocaña Ocaña c
2 -73.261 6.468 Socorro Socorro c
2 -73.362 5.535 Tunja Tunja c
2 -74.736 5.206 Honda Honda c
2 -75.564 6.251 Medellín Medellín c
2 -76.532 3.452 Cali Cali c
2 -77.281 1.214 Pasto Pasto c
2 -78.647 -1.672 Riobamba Riobamba c
2 -80.632 -5.194 Piura Piura c
2 -78.51 -7.164 Cajamarca Cajamarca c
2 -74.224 -13.163 Huamanga_(Ayacucho) Huamanga_(Ayacucho) c
2 -75.499 -11.775 Jauja Jauja c
2 -76.203 -13.71 Pisco Pisco c
2 -70.02 -15.84 Puno Puno c
2 -70.314 -18.478 Arica Arica c
2 -67.115 -17.97 Oruro Oruro c
2 -66.157 -17.393 Cochabamba Cochabamba c
2 -63.181 -17.784 Santa_Cruz Santa_Cruz c
2 -64.73 -21.535 Tarija Tarija c
2 -65.3 -24.186 Jujuy Jujuy c
2 -64.261 -27.783 Santiago_del_Estero Santiago_del_Estero c
2 -60.7 -31.63 Santa_Fe Santa_Fe c
2 -58.834 -27.468 Corrientes Corrientes c
2 -60.525 -31.733 Paraná Paraná c
2 -57.844 -34.471 Colonia Colonia c
2 -68.525 -31.537 San_Juan San_Juan c
2 -71.252 -29.903 La_Serena La_Serena c
2 -71.655 -35.427 Talca Talca c
2 -72.103 -36.607 Chillán Chillán c
2 -73.828 -41.868 Ancud_(San_Carlos_de_Chiloé) Ancud_(San_Carlos_de_Chiloé) f
2 -73.116 -36.717 Talcahuano Talcahuano f
2 -43.504 -20.386 Ouro_Preto_(Vila_Rica) Ouro_Preto_(Vila_Rica) c
2 -44.306 -2.53 São_Luís São_Luís c
2 -52.099 -32.034 Rio_Grande Rio_Grande c
2 -61.516 10.65 Port_of_Spain Port_of_Spain c
2 -73.75 18.194 Les_Cayes Les_Cayes c
2 -72.535 18.234 Jacmel Jacmel c'''


def parts(area): return [p for p in getattr(area, 'geoms', [area]) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def at(text): return [float(v) for v in text.split(',')]
def words(text): return text.replace('_', ' ')
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')

units = {}
for file, key in (('ne_10m_admin_0_countries', 'ADM0_A3'), ('ne_10m_admin_1_states_provinces', 'iso_3166_2')):
    for feature in json.load(open(source / f'{file}.geojson'))['features']:
        area, name = shape(feature['geometry']), feature['properties'][key]
        # The capital districts of Colombia and Peru share the code of their province.
        if name and area.intersects(window): units[name] = solid(units.get(name, shapely.Polygon()) | solid(area & window))
areas, spans = {}, []
for name, text, _ in sorted(lands, key=lambda row: ' not ' in row[1]):
    text, _, less = text.partition(' not ')
    area = shapely.Polygon()
    for part in text.split(';'):
        codes, _, limits = part.partition(' in ')
        area |= unary_union([units[n] for n in codes.split(',')]) & (natural(box(*at(limits))) if limits else window)
    areas[name] = solid(area - areas[less] if less else area)
    assert not areas[name].is_empty, name
names = [row[0] for row in lands]
rows = {name: [row.split() for row in text.split(',')] for name, _, text in lands}

# The lands of each owner for each run of years in which they stay the same.
def owner(name, year):
    key = [key for since, key in rows[name] if int(since) <= year][-1]
    return key.rstrip('*'), key.endswith('*')
states, runs, open_runs = [], [], {}
for year in range(first, last + 1):
    held = {}
    for name in names: held.setdefault(owner(name, year), []).append(name)
    for who in sorted({*held, *open_runs}):
        run = open_runs.get(who)
        if run and run[1] == held.get(who): run[3] = year; continue
        if who in held: open_runs[who] = run = [who, held[who], year, year]; runs.append(run)
        else: del open_runs[who]
for (key, _), *_ in runs:
    state = [*(labels.get(key) or ('', '', 0, 0)), tint[key[0]]]
    if state not in states: states.append(state)
def arcs(shapes, unit):
    """Splits all rings where their neighbours change. A ring becomes a list of arcs, ~n for arc n backwards."""
    whole = [[[(round(x * unit), round(y * unit)) for x, y in ring] for ring in rings] for _, _, rings, *_ in shapes]
    beside = {}
    for shape_ in whole:
        for ring in shape_:
            for a, b, c in zip(ring[-2:-1] + ring[:-1], ring[:-1], ring[1:]): beside.setdefault(b, set()).update((a, c))
    known, table, result = {}, [], []
    for shape_ in whole:
        found = []
        for ring in shape_:
            ring = ring[:-1]
            node = next((i for i, point in enumerate(ring) if len(beside[point]) > 2), ring.index(min(ring)))
            ring = ring[node:] + ring[:node + 1]
            line, refs = ring[:1], []
            for point in ring[1:]:
                line.append(point)
                if len(beside[point]) > 2 or point is ring[-1]:
                    key = tuple(line)
                    if key not in known and key[::-1] in known: refs.append(~known[key[::-1]])
                    else:
                        if key not in known:
                            known[key] = len(table)
                            table.append([v for i, (x, y) in enumerate(line) for v in (x - (line[i - 1][0] if i else 0), y - (line[i - 1][1] if i else 0))])
                        refs.append(known[key])
                    line = [point]
            found.append(refs)
        result.append(found)
    return [[*s[:2], r, *s[3:]] for s, r in zip(shapes, result)], table

# The lands around that this map does not show, so that no area spreads into them.
whole = unary_union(list(areas.values()))
others = [rest for name, area in units.items() if len(name) == 3 and not (rest := solid(area - whole)).is_empty]
def shapes(tolerance, unit, least, close=False):
    # Neighbours keep their common border.
    simple = dict(zip(names, (solid(shapely.set_precision(a, 1 / unit)) for a in shapely.coverage_simplify(offshore([areas[n] for n in names], others) if close else [areas[n] for n in names], tolerance))))
    found = []
    for (key, pale), members, since, until in runs:
        whole = shapely.union_all([simple[n] for n in members], grid_size=1 / unit)
        rings = [list(r.coords) for p in sorted(parts(whole), key=lambda p: -p.area) if p.area > least
                 for r in (p.exterior, *(r for r in p.interiors if shapely.Polygon(r).area > 1e-3))]
        state = [*(labels.get(key) or ('', '', 0, 0)), tint[key[0]]]
        found.append([states.index(state), int(pale), rings, since, until])
    found, lines = arcs(found, unit)
    return dict(arcs=lines, shapes=found)
towns = []
for row in places.split('\n'):
    rank, lon, lat, en, de, kind = row.split()
    towns.append([int(rank), float(lon), float(lat), words(en), words(de), kind])

write('map', dict(shore=1, own=len(owners), tints=[o[1] for o in owners], key=[[i, *map(words, o[2:])] for i, o in enumerate(owners)], states=states, **shapes(.012, 1000, 1e-3),
    lands=[[en, de, *at(spot)] for en, de, spot in regions], places=towns,
    periods=[[int(y), en, de] for y, en, de in (row.split('|') for row in periods.split('\n'))]))
write('detail', shapes(.0015, 10000, 1e-4, True))
print(len(lands), 'lands,', len(states), 'states,', len(runs), 'shapes,', len(towns), 'places')
