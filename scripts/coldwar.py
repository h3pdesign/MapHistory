#!/usr/bin/env python3
"""Build the world of the Cold War, 1946 to 1991, in public/coldwar. Needs shapely.

Usage: python3 scripts/coldwar.py FOLDER
  FOLDER  ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson
          from Natural Earth (public domain)

The states are put together from today's countries and provinces, so a border follows the present
line that lies nearest to the old one. Every year shows the state of its last day.
See docs/historical-maps.md for what the colours mean.
"""
import json, sys
from pathlib import Path
import shapely
from shapely.geometry import LineString, box, shape
from shapely.ops import polygonize, unary_union

source = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1] / 'public/coldwar'
FIRST, LAST = 1946, 1991
USUAL = 1985 # the year on the map while all years are visible
TINTS = {'N': '#4f84d0', 'A': '#a5cdf2', 'W': '#d64a37', 'S': '#f0a08e', 'C': '#f2b01e', 'X': '#e3e0a0', 'K': '#ab8cc0'}
KEY = '''N | United States and NATO | USA und NATO
A | Allied with the United States | Mit den USA verbündet
W | Soviet Union and Warsaw Pact | Sowjetunion und Warschauer Pakt
S | Allied with the Soviet Union | Mit der Sowjetunion verbündet
C | China and its allies, from 1961 | China und Verbündete, ab 1961
X | Non-aligned or neutral | Blockfrei oder neutral
K | Colony or under foreign rule | Kolonie oder unter fremder Verwaltung'''
PERIODS = '''1946 | After the war | Nach dem Krieg
1949 | NATO and two Germanys | NATO und zwei deutsche Staaten
1955 | The Warsaw Pact | Der Warschauer Pakt
1961 | The Wall and new states of Africa | Mauerbau und neue Staaten Afrikas
1968 | War in Vietnam, détente | Vietnamkrieg und Entspannung
1975 | New allies of Moscow | Neue Verbündete Moskaus
1980 | Afghanistan and new armament | Afghanistan und neues Wettrüsten
1989 | The Eastern bloc breaks up | Der Ostblock zerbricht
1991 | End of the Soviet Union | Ende der Sowjetunion'''
# Members | longitude,latitude of the name, or nothing | from year, colour, English name~German name; ...
# Without a name the state keeps the one before, or its present one. A member is a country of Natural Earth
# or a part cut out below. A state ends with "-". Members named again later leave their first state then.
STATES = '''
USA | -99,39.5 | 1946 N United States~Vereinigte Staaten
CAN | -101,60 | 1946 A Canada~Kanada; 1949 N
CAN/N | -60,54 | 1946 K Newfoundland~Neufundland; 1949 -
GBR IMN GGY JEY | -1.6,52.8 | 1946 A United Kingdom~Vereinigtes Königreich; 1949 N
IRL | | 1946 X
FRA MCO SPM BLM MAF | 2.4,46.6 | 1946 A France~Frankreich; 1949 N
BEL |  | 1946 A; 1949 N
NLD |  | 1946 A; 1949 N
LUX |  | 1946 A; 1949 N
DNK FRO | 9.2,56 | 1946 A Denmark~Dänemark; 1949 N
GRL | | 1946 K Greenland~Grönland; 1949 N
NOR | 9.5,61.3 | 1946 A Norway~Norwegen; 1949 N
ISL | | 1946 A; 1949 N
ITA SMR VAT | 12.5,42.9 | 1946 K Italy~Italien; 1947 A; 1949 N
PRT | | 1946 X; 1949 N
ESP AND GIB | -3.6,40 | 1946 X Spain~Spanien; 1953 A; 1982 N
GRC | 21.8,39.3 | 1946 X; 1947 A; 1952 N
TUR | | 1946 X; 1947 A; 1952 N
CHE LIE |  | 1946 X Switzerland~Schweiz
SWE | 15,61.5 | 1946 X
FIN ALD | 26,63 | 1946 X Finland~Finnland
AUT |  | 1946 K Austria (occupied)~Österreich (besetzt); 1955 X Austria~Österreich
MLT |  | 1946 K; 1964 X
CYP CYN ESB WSB |  | 1946 K Cyprus~Zypern; 1960 X
DEU/W | 8.9,50.6 | 1946 K Western occupation zones~Westliche Besatzungszonen; 1949 A West Germany~Bundesrepublik Deutschland; 1955 N; 1990 -
DEU/S | | 1946 K Saar~Saarland; 1957 -
DEU/B | | 1946 K West Berlin; 1949 A; 1955 N; 1990 -
DEU/E | 12.6,52.2 | 1946 K Soviet zone~Sowjetische Zone; 1949 S East Germany~DDR; 1955 W; 1990 -
DEU/W DEU/S | 8.9,50.6 | 1957 N West Germany~Bundesrepublik Deutschland; 1990 -
DEU/W DEU/S DEU/B DEU/E | 10.3,51.2 | 1990 N Germany~Deutschland
POL | 19.3,52.1 | 1946 S; 1955 W; 1991 X
CZE SVK | 16.6,49.4 | 1946 X Czechoslovakia~Tschechoslowakei; 1948 S; 1955 W; 1991 X
HUN | | 1946 S; 1955 W; 1991 X
ROU | | 1946 S; 1955 W; 1991 X
BGR | | 1946 S; 1955 W; 1991 X
ALB | | 1946 S; 1955 W; 1961 C; 1978 X
SVN HRV BIH SRB KOS MNE MKD | 19.2,44.2 | 1946 S Yugoslavia~Jugoslawien; 1948 X; 1991 -
SRB KOS MNE BIH | 20,44 | 1991 X Yugoslavia~Jugoslawien
SVN | | 1991 X
HRV | | 1991 X
MKD | | 1991 X Macedonia~Mazedonien
RUS RUS/C UKR BLR MDA EST LVA LTU GEO ARM AZE KAZ KAB UZB TKM KGZ TJK CNM | 92,61 | 1946 W Soviet Union~Sowjetunion; 1991 -
RUS | 92,61 | 1991 X Russia~Russland
UKR RUS/C CNM | 31.5,49 | 1991 X Ukraine
BLR | | 1991 X Belarus
MDA | | 1991 X
EST | | 1991 X
LVA | | 1991 X
LTU | | 1991 X
GEO | | 1991 X
ARM | | 1991 X
AZE | | 1991 X
KAZ KAB | 67,48.5 | 1991 X Kazakhstan~Kasachstan
UZB | | 1991 X
TKM | | 1991 X
KGZ | | 1991 X
TJK | | 1991 X
MNG | | 1946 S
CHN CHN/T | 103,34.5 | 1946 X China; 1949 S People’s Republic of China~Volksrepublik China; 1961 C
TWN | | 1946 X Taiwan; 1950 A
HKG | | 1946 K
MAC | | 1946 K
PRK BJN | 127,40.3 | 1946 K Soviet zone~Sowjetische Zone; 1948 S North Korea~Nordkorea
KOR | 128,36.4 | 1946 K American zone~Amerikanische Zone; 1948 A South Korea~Südkorea
JPN | 138,36.3 | 1946 K Japan (occupied)~Japan (besetzt); 1952 A Japan
JPN/O | | 1946 K Okinawa; 1972 A
VNM/N VNM/S | 107,16 | 1946 K Vietnam (French)~Vietnam (französisch); 1954 -
VNM/N | 105.2,21 | 1954 S North Vietnam~Nordvietnam; 1976 -
VNM/S | 108,13.5 | 1954 A South Vietnam~Südvietnam; 1975 S; 1976 -
VNM/N VNM/S | 107,16 | 1976 S Vietnam
LAO | | 1946 K; 1953 X; 1975 S
KHM | | 1946 K Cambodia~Kambodscha; 1953 X; 1970 A; 1975 C; 1979 S; 1991 X
THA | 101,15.8 | 1946 X; 1954 A
MMR | 96.3,21.5 | 1946 K Burma~Birma; 1948 X; 1989 X Myanmar
MYS/P | 102.2,4 | 1946 K Malaya; 1957 X; 1963 -
MYS/B | 115,3.4 | 1946 K Sarawak and Sabah~Sarawak und Sabah; 1963 -
SGP | | 1946 K; 1965 X
MYS/P MYS/B | 102.2,4 | 1963 X Malaysia
BRN | | 1946 K; 1984 X
IDN | 113.5,-1 | 1946 K Netherlands Indies~Niederländisch-Indien; 1949 X Indonesia~Indonesien
IDN/P | 138,-4 | 1946 K Dutch New Guinea~Niederländisch-Neuguinea; 1963 -
TLS | | 1946 K East Timor~Osttimor
PHL SPI PGA SCR | 122,12.5 | 1946 A Philippines~Philippinen
PNG | | 1946 K New Guinea~Neuguinea; 1975 X Papua New Guinea~Papua-Neuguinea
AUS | 134,-25 | 1946 A
NZL | | 1946 A
IND KAS | 79,22.5 | 1946 K British India~Britisch-Indien; 1947 X India~Indien
PAK BRT | 69.5,29.7 | 1946 K; 1947 X Pakistan; 1954 A
BGD | 90,24 | 1946 K; 1947 X East Pakistan~Ostpakistan; 1954 A; 1971 X Bangladesh~Bangladesch
LKA | | 1946 K Ceylon; 1948 X; 1972 X Sri Lanka
NPL | | 1946 X
BTN | | 1946 X
MDV | | 1946 K; 1965 X
AFG | 66,33.8 | 1946 X; 1978 S
IRN | 54.2,32.5 | 1946 X; 1955 A; 1979 X
IRQ | 43.6,33 | 1946 X; 1955 A; 1959 X; 1972 S; 1990 X
SYR UNDOF | | 1946 X; 1966 S; 1991 X
LBN | | 1946 X
JOR | | 1946 X; 1957 A
ISR | | 1946 K Palestine~Palästina; 1948 X Israel; 1962 A
PSX | | 1946 K
SAU | 44.8,23.8 | 1946 X Saudi Arabia~Saudi-Arabien; 1951 A
KWT | | 1946 K; 1961 X; 1991 A
BHR | | 1946 K; 1971 A
QAT | | 1946 K; 1971 X
ARE | | 1946 K Trucial States~Vertragsstaaten; 1971 X United Arab Emirates~Vereinigte Arabische Emirate
OMN | 56.4,21 | 1946 X; 1980 A
YEM | 44.2,15.4 | 1946 X Yemen~Jemen; 1967 X North Yemen~Nordjemen; 1990 -
YEM/S | 48.5,15.8 | 1946 K Aden; 1967 S South Yemen~Südjemen; 1990 -
YEM YEM/S | 47.5,15.6 | 1990 X Yemen~Jemen
EGY HLB | 29.5,26.8 | 1946 X; 1967 S; 1976 X; 1979 A
LBY | 18,27 | 1946 K; 1951 X; 1954 A; 1970 X
TUN | | 1946 K; 1956 X
DZA | 2.6,28.2 | 1946 K; 1962 X
MAR | -6.3,31.8 | 1946 K; 1956 X
SAH MAR/S | -13.5,24.6 | 1946 K Spanish Sahara~Spanisch-Sahara; 1976 -
SAH | | 1976 K Western Sahara~Westsahara
MRT | | 1946 K; 1960 X
SEN | | 1946 K; 1960 X
GMB | | 1946 K; 1965 X
MLI | | 1946 K French Sudan~Französisch-Sudan; 1960 X Mali
GIN | | 1946 K; 1958 X
GNB | | 1946 K; 1974 X
SLE | | 1946 K; 1961 X
LBR | | 1946 A
CIV | | 1946 K; 1960 X
BFA | | 1946 K Upper Volta~Obervolta; 1960 X; 1984 X Burkina Faso
GHA | | 1946 K Gold Coast~Goldküste; 1957 X Ghana
TGO | | 1946 K; 1960 X
BEN | | 1946 K Dahomey; 1960 X; 1975 S Benin
NER | | 1946 K; 1960 X
NGA | 8,9.6 | 1946 K; 1960 X
TCD | | 1946 K; 1960 X
CMR | | 1946 K; 1960 X
CAF | | 1946 K Ubangi-Shari; 1960 X Central African Republic~Zentralafrikanische Republik
GNQ | | 1946 K; 1968 X
GAB | | 1946 K; 1960 X
COG | | 1946 K; 1960 X Congo~Kongo; 1969 S
COD | 23.5,-3 | 1946 K Belgian Congo~Belgisch-Kongo; 1960 X Congo~Kongo; 1965 A; 1971 A Zaire
RWA | | 1946 K; 1962 X
BDI | | 1946 K; 1962 X
UGA | | 1946 K; 1962 X
KEN | | 1946 K; 1963 X
TZA | | 1946 K Tanganyika~Tanganjika; 1961 X; 1964 X Tanzania~Tansania
SDN SDS | 30,14 | 1946 K Sudan; 1956 X
ERI | | 1946 K; 1952 -
ETH | 39.3,8.4 | 1946 X Ethiopia~Äthiopien; 1952 -
ETH ERI | 39.3,8.4 | 1952 X Ethiopia~Äthiopien; 1953 A; 1977 S; 1991 X
DJI | | 1946 K; 1977 X
SOM SOL | 45.6,3.6 | 1946 K Somalia; 1960 X; 1969 S; 1977 X; 1980 A
AGO | 17.8,-12.2 | 1946 K; 1975 S
ZMB | | 1946 K Northern Rhodesia~Nordrhodesien; 1964 X Zambia~Sambia
MWI | | 1946 K Nyasaland~Njassaland; 1964 X Malawi
ZWE | | 1946 K Southern Rhodesia~Südrhodesien; 1965 X Rhodesia~Rhodesien; 1980 X Zimbabwe~Simbabwe
MOZ | 37.8,-13.8 | 1946 K; 1975 S
NAM | | 1946 K South West Africa~Südwestafrika; 1990 X Namibia
BWA | | 1946 K Bechuanaland~Betschuanaland; 1966 X Botswana
ZAF | 23.4,-30.3 | 1946 X
LSO | | 1946 K Basutoland; 1966 X Lesotho
SWZ | | 1946 K Swaziland~Swasiland; 1968 X
MDG | | 1946 K; 1960 X
COM | | 1946 K; 1975 X
MUS | | 1946 K; 1968 X
SYC | | 1946 K; 1976 X
STP | | 1946 K; 1975 X
CPV | | 1946 K; 1975 X
MEX | | 1946 A
GTM | | 1946 A
BLZ | | 1946 K British Honduras~Britisch-Honduras; 1973 K Belize; 1981 X
HND | | 1946 A
SLV | | 1946 A
NIC | | 1946 A; 1979 S; 1990 X
CRI | | 1946 A
PAN | | 1946 A
CUB USG | -78.6,21.8 | 1946 A Cuba~Kuba; 1959 X; 1961 S
HTI | | 1946 A
DOM | | 1946 A
JAM | | 1946 K; 1962 X
PRI | | 1946 K
BHS | | 1946 K; 1973 X
TTO | | 1946 K; 1962 X
GRD | | 1946 K; 1974 X; 1979 S; 1983 X
BRB | | 1946 K; 1966 X
LCA | | 1946 K; 1979 X
VCT | | 1946 K; 1979 X
DMA | | 1946 K; 1978 X
ATG | | 1946 K; 1981 X
KNA | | 1946 K; 1983 X
COL | | 1946 A
VEN | | 1946 A
GUY | | 1946 K British Guiana~Britisch-Guayana; 1966 X Guyana
SUR | | 1946 K; 1975 X
ECU | | 1946 A
PER | | 1946 A
BOL | | 1946 A
CHL | | 1946 A
ARG | -65.5,-35 | 1946 A
PRY | | 1946 A
URY | | 1946 A
BRA | | 1946 A
FJI | | 1946 K; 1970 X
SLB | | 1946 K; 1978 X
VUT | | 1946 K New Hebrides~Neue Hebriden; 1980 X Vanuatu
WSM | | 1946 K; 1962 X
TON | | 1946 K; 1970 X
KIR | | 1946 K; 1979 X
TUV | | 1946 K; 1978 X
NRU | | 1946 K; 1968 X
FSM | | 1946 K; 1986 X
MHL | | 1946 K; 1986 X
PLW | | 1946 K
FLK | | 1946 K Falkland Islands~Falklandinseln
NCL | | 1946 K
PYF | | 1946 K
ATF | | 1946 K
SGS | | 1946 K
'''
# English name | German name | longitude,latitude of regions
LANDS = '''Siberia|Sibirien|100,56
Alaska|Alaska|-152,65
Kamchatka|Kamtschatka|159,56
Ukraine|Ukraine|32,49.6
Kazakhstan|Kasachstan|67,47
Baltic States|Baltikum|25.5,57
Crimea|Krim|34.3,45.3
Tibet|Tibet|88,32
Xinjiang|Xinjiang|85,41
Manchuria|Mandschurei|126,46.5
Kashmir|Kaschmir|76.5,34.3
Ogaden|Ogaden|44,7
Katanga|Katanga|26,-9.6
Eritrea|Eritrea|38.8,15.6
Biafra|Biafra|7.6,5.6
Florida|Florida|-81.6,28.2
Texas|Texas|-99,31.4
Bavaria|Bayern|11.6,48.9
Transylvania|Siebenbürgen|24,46.6
Sinai|Sinai|33.8,29.4
Panama · Canal|Panama- · kanal|-79.8,9.1'''
# Rank | longitude latitude English_name German_name kind, then first and last year
TOWNS = '''0 -77.037 38.907 Washington Washington c|37.617 55.755 Moscow Moskau c
1 -.128 51.507 London London c|2.352 48.857 Paris Paris c|7.1 50.73 Bonn Bonn c 1949 1990|13.405 52.52 Berlin Berlin c|21.012 52.23 Warsaw Warschau c|14.421 50.088 Prague Prag c|19.04 47.498 Budapest Budapest c|26.103 44.427 Bucharest Bukarest c|23.322 42.698 Sofia Sofia c|20.457 44.817 Belgrade Belgrad c|16.373 48.208 Vienna Wien c|12.496 41.903 Rome Rom c|32.86 39.93 Ankara Ankara c|23.728 37.984 Athens Athen c|-3.704 40.417 Madrid Madrid c|18.069 59.329 Stockholm Stockholm c|24.938 60.17 Helsinki Helsinki c|116.397 39.904 Beijing Peking c|139.77 35.68 Tokyo Tokio c|126.978 37.567 Seoul Seoul c|125.754 39.03 Pyongyang Pjöngjang c|105.85 21.03 Hanoi Hanoi c|106.66 10.776 Saigon Saigon c 1946 1975|106.66 10.776 Ho_Chi_Minh_City Ho-Chi-Minh-Stadt c 1976 1991|77.21 28.61 New_Delhi Neu-Delhi c|106.83 -6.2 Jakarta Jakarta c|69.17 34.53 Kabul Kabul c|51.39 35.69 Tehran Teheran c|31.236 30.044 Cairo Kairo c|-82.38 23.13 Havana Havanna c|-75.7 45.42 Ottawa Ottawa c|149.13 -35.28 Canberra Canberra c|38.75 9.02 Addis_Ababa Addis_Abeba c|13.235 -8.838 Luanda Luanda c|15.31 -4.32 Léopoldville Léopoldville c 1946 1965|15.31 -4.32 Kinshasa Kinshasa c 1966 1991|-70.65 -33.45 Santiago Santiago c|-86.25 12.13 Managua Managua c|28.19 -25.75 Pretoria Pretoria c|-47.88 -15.79 Brasília Brasília c 1960 1991|-58.38 -34.6 Buenos_Aires Buenos_Aires c
2 30.31 59.94 Leningrad Leningrad c|60.6 56.84 Sverdlovsk Swerdlowsk c|131.89 43.12 Vladivostok Wladiwostok c|63.3 45.96 Baikonur Baikonur f 1955 1991|40.68 62.93 Plesetsk Plessezk f 1957 1991|33.42 69.07 Severomorsk Seweromorsk f|77.8 50.4 Semipalatinsk Semipalatinsk f 1949 1991|-80.6 28.4 Cape_Canaveral Cape_Canaveral f 1950 1991|-116.05 37.1 Nevada_Test_Site Atomtestgelände_Nevada f 1951 1991|-104.85 38.74 Cheyenne_Mountain Cheyenne_Mountain f 1966 1991|-95.93 41.12 Offutt Offutt f 1948 1991|-74 40.71 New_York New_York c|7.6 49.44 Ramstein Ramstein f 1953 1991|11.77 49.69 Grafenwöhr Grafenwöhr f 1949 1991|-68.7 76.53 Thule Thule f 1951 1991|-75.15 19.9 Guantánamo Guantánamo f|72.41 -7.31 Diego_Garcia Diego_Garcia f 1971 1991|144.92 13.58 Guam Guam f|127.77 26.35 Kadena Kadena f|120.28 14.82 Subic_Bay Subic_Bay f|109.2 11.93 Cam_Ranh Cam_Ranh f 1965 1991|108.2 16.07 Da_Nang Da_Nang c|102.6 17.97 Vientiane Vientiane c|104.92 11.56 Phnom_Penh Phnom_Penh c|91.12 29.65 Lhasa Lhasa c|88.7 41.55 Lop_Nur Lop_Nor f 1964 1991|129.87 62.03 Yakutsk Jakutsk c|82.93 55.03 Novosibirsk Nowosibirsk c|44.8 41.72 Tbilisi Tiflis c|49.87 40.4 Baku Baku c|69.25 41.3 Tashkent Taschkent c|30.52 50.45 Kiev Kiew c|27.56 53.9 Minsk Minsk c|18.65 54.35 Gdańsk Danzig c|24.1 56.95 Riga Riga c|10 53.55 Hamburg Hamburg c|11.58 48.14 Munich München c|12.37 51.34 Leipzig Leipzig c|4.35 50.85 Brussels Brüssel c|6.14 46.2 Geneva Genf c|10.75 59.91 Oslo Oslo c|12.57 55.68 Copenhagen Kopenhagen c|-21.9 64.15 Reykjavik Reykjavik c|-9.14 38.72 Lisbon Lissabon c|3.06 36.75 Algiers Algier c|45.03 12.78 Aden Aden c|44.37 33.31 Baghdad Bagdad c|36.29 33.51 Damascus Damaskus c|73.05 33.69 Islamabad Islamabad c 1967 1991|90.4 23.73 Dhaka Dhaka c|121.56 25.04 Taipei Taipeh c|120.98 14.6 Manila Manila c|100.5 13.75 Bangkok Bangkok c|45.34 2.04 Mogadishu Mogadischu c|38.93 15.33 Asmara Asmara c|32.58 -25.97 Maputo Maputo c 1976 1991|17.08 -22.56 Windhoek Windhoek c|31.05 -17.83 Salisbury Salisbury c 1946 1981|31.05 -17.83 Harare Harare c 1982 1991|-90.51 14.63 Guatemala_City Guatemala-Stadt c|-89.2 13.7 San_Salvador San_Salvador c|-68.15 -16.5 La_Paz La_Paz c
3 13.09 52.4 Potsdam Potsdam c|13.09 52.41 Glienicke_Bridge Glienicker_Brücke f 1962 1986|11 52.21 Helmstedt Helmstedt f 1949 1990|9.93 50.72 Point_Alpha Point_Alpha f 1965 1990|15.55 55.95 Karlskrona Karlskrona f|21.9 39.6 Larissa Larisa f|48.2 41.25 Gabala_Radar Radar_Gabala f 1985 1991|36.6 55.1 Obninsk Obninsk f 1954 1991|43.17 54.92 Arzamas-16 Arsamas-16 f 1946 1991|60.8 55.76 Chelyabinsk-65 Tscheljabinsk-65 f 1948 1991|-106.31 35.88 Los_Alamos Los_Alamos f|-119.6 46.6 Hanford Hanford f|-.6 51.38 Greenham_Common Greenham_Common f 1981 1991|-1.7 54.02 Menwith_Hill Menwith_Hill f 1956 1991|-4.95 55.97 Holy_Loch Holy_Loch f 1961 1991|19.13 -15.16 Cuito_Cuanavale Cuito_Cuanavale c'''
CUT = {'CAN/N': ('CAN', 'Newfoundland and Labrador'), 'DEU/S': ('DEU', 'Saarland'), 'DEU/B': ('DEU', 'Berlin'),
       'DEU/E': ('DEU', 'Brandenburg,Mecklenburg-Vorpommern,Sachsen,Sachsen-Anhalt,Thüringen'), 'RUS/C': ('RUS', 'Crimea,Sevastopol'),
       'JPN/O': ('JPN', 'Okinawa'), 'IDN/P': ('IDN', 'Papua,Papua Barat'), 'YEM/S': ('YEM', "Hadramawt,Al Mahrah,Lahij,`Adan,Abyan,Shabwah,Al Dali'")}
# The Wall through Berlin from north to south, by eye along its best known points.
WALL = [(13.39, 52.75), (13.39, 52.628), (13.402, 52.6), (13.384, 52.555), (13.394, 52.54), (13.37, 52.53), (13.377, 52.516), (13.377, 52.508), (13.42, 52.503), (13.445, 52.494),
        (13.47, 52.47), (13.455, 52.452), (13.5, 52.41), (13.53, 52.39), (13.535, 52.3)]

def parts(area): return [p for p in getattr(area, 'geoms', [area]) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def features(name): return json.load(open(source / f'{name}.geojson'))['features']
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, (out / f'{name}.json').stat().st_size // 1024, 'KB')

land, usual, provinces = {}, {}, {}
for f in features('ne_10m_admin_0_countries'):
    p = f['properties']
    if p['ADM0_A3'] == 'ATA': continue
    land[p['ADM0_A3']] = solid(shape(f['geometry']))
    usual[p['ADM0_A3']] = (p['NAME_EN'], p['NAME_DE'], p['LABEL_X'], p['LABEL_Y'])
wanted = {code for code, _ in CUT.values()}
for f in features('ne_10m_admin_1_states_provinces'):
    p = f['properties']
    if p['adm0_a3'] in wanted and p['name']: provinces.setdefault((p['adm0_a3'], p['name']), []).append(shape(f['geometry']))
for part, (code, names) in CUT.items():
    area = solid(unary_union([g for name in names.split(',') for g in provinces[code, name]]))
    if part == 'DEU/B':
        west = shapely.Polygon([*WALL, (12.8, 52.3), (12.8, 52.75)])
        eastern = solid(area - west)
        area = solid(area & west)
        land['DEU/E'], land['DEU'] = eastern, solid(land['DEU'] - eastern)
    land[part] = solid(unary_union([land[part], area & land[code]]) if part in land else area & land[code])
    land[code] = solid(land[code] - area)
land['DEU/W'] = land.pop('DEU')
# The demarcation line of 1954 along the Ben Hai, the sea between Malaya and Borneo.
land['VNM/N'], land['VNM/S'] = solid(land['VNM'] & box(100, 17.01, 112, 24)), solid(land['VNM'] & box(100, 5, 112, 17.01))
land['MYS/P'], land['MYS/B'] = solid(land['MYS'] & box(98, 0, 107, 8)), solid(land['MYS'] & box(107, 0, 121, 8))
del land['VNM'], land['MYS']
# Natural Earth counts the west of the Spanish Sahara, which Morocco has held since 1976, as Morocco.
land['MAR/S'], land['MAR'] = solid(land['MAR'] & box(-18, 20, -8, 27.6667)), solid(land['MAR'] - box(-18, 20, -8, 27.6667))

# One mesh for all, so that neighbours share their borders.
codes = list(land)
lines = unary_union([p.boundary for area in land.values() for p in parts(area)])
cells = list(polygonize(getattr(lines, 'geoms', [lines])))
tree = shapely.STRtree([land[c] for c in codes])
owner, kept = [], []
for cell in cells:
    spot = cell.representative_point()
    found = [i for i in tree.query(spot, 'within')]
    if found: owner.append(codes[found[0]]); kept.append(cell)
cells = kept
print(len(cells), 'areas')

states, spells = [], []
for row in STATES.strip().split('\n'):
    members, where, times = (v.strip() for v in row.split('|'))
    members = [m for m in members.split() if m in land]
    name, times = None, [t.strip().split(' ', 2) for t in times.split(';')]
    en, de, x, y = usual[members[0]] if members[0] in usual else (None,) * 4
    if where: x, y = map(float, where.split(','))
    if x is None:
        spot = max((p for m in members for p in parts(land[m])), key=lambda p: p.area).representative_point()
        x, y = spot.x, spot.y
    for i, (year, tint, *named) in enumerate(times):
        if tint == '-': assert i == len(times) - 1; break
        if named: en, de = (named[0].split('~') * 2)[:2]
        assert en and de, row
        until = int(times[i + 1][0]) - 1 if i + 1 < len(times) else LAST
        state = [en, de, round(x, 2), round(y, 2), list(TINTS).index(tint)]
        if state not in states: states.append(state)
        spells.append((states.index(state), members, int(year), until))
# A part that has a state of its own leaves it for a larger one, for example Eritrea.
held = {}
for n, (state, members, start, until) in enumerate(spells):
    for m in members:
        for year in range(max(start, FIRST), until + 1): held.setdefault((m, year), []).append(n)
# Later rows and those that begin later win; what belongs to nobody joins its country.
home = {'MAR/S': 'MAR', 'CAN/N': 'CAN', 'IDN/P': 'IDN', 'JPN/O': 'JPN', 'DEU/S': 'DEU/W', 'HLB': 'EGY', 'CHN/T': 'CHN'}
missing = sorted({c for c in codes if not any((c, y) in held for y in range(FIRST, LAST + 1)) and land[c].area > .2})
if missing: print('Without a state:', missing)
def holder(code, year):
    found = held.get((code, year)) or held.get((home.get(code), year))
    return max(found, key=lambda n: (spells[n][2], n)) if found else None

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

for name, unit, tolerance, least in (('map', 1000, .06, .02), ('detail', 10000, .015, .002)):
    simple = [solid(shapely.set_precision(c, 1 / unit)) for c in shapely.coverage_simplify(cells, tolerance)]
    def ringed(area):
        area = shapely.set_precision(area, 1 / unit)
        pieces = parts(area)
        # West Berlin and small island states stay, however small they are.
        kept = [p for p in pieces if p.area >= least] or sorted(pieces, key=lambda p: -p.area)[:1]
        return [list(ring.coords) for p in kept for ring in (p.exterior, *p.interiors) if ring is p.exterior or shapely.Polygon(ring).area >= least / 8]
    areas, rows = {}, []
    for year in range(FIRST, LAST + 1):
        groups = {}
        for i, code in enumerate(owner):
            n = holder(code, year)
            if n is not None: groups.setdefault(spells[n][0], []).append(i)
        for state, group in sorted(groups.items()):
            group = tuple(group)
            if group not in areas: areas[group] = ringed(shapely.union_all([simple[i] for i in group], grid_size=1 / unit))
            if not areas[group]: continue
            same = next((s for s in rows if s[0] == state and s[5] == group and s[4] == year - 1), None)
            if same: same[4] = year
            else: rows.append([state, 0, areas[group], year, year, group])
    shapes, table = arcs([r[:5] for r in rows], unit)
    print(len(rows), 'shapes,', len(table), 'lines')
    data = {'arcs': table, 'shapes': shapes}
    if name == 'map':
        spelt = lambda text: [[v.strip() for v in row.split('|')] for row in text.split('\n')]
        towns = []
        for row in TOWNS.split('\n'):
            rank, items = row.split(' ', 1)
            for town in items.split('|'):
                x, y, en, de, kind, *years = town.split()
                towns.append([int(rank), float(x), float(y), en.replace('_', ' '), de.replace('_', ' '), kind, *map(int, years)])
        data |= {'periods': [[int(year), en, de] for year, en, de in spelt(PERIODS)], 'usual': USUAL, 'tints': list(TINTS.values()), 'states': states,
                 'key': [[list(TINTS).index(tint), en, de] for tint, en, de in spelt(KEY)],
                 'lands': [[en, de, *map(float, where.split(','))] for en, de, where in spelt(LANDS)], 'places': towns}
    write(name, data)
