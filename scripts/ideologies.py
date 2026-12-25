#!/usr/bin/env python3
"""Build the world of National Socialism and Communism, 1917 to 1991, in public/ideologies. Needs NumPy and Shapely 2.1, takes a few minutes.

Usage: python3 scripts/ideologies.py FOLDER
  FOLDER  ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson from Natural Earth (public domain),
          ohm-europe.geojson and ohm-asia.geojson, borders of OpenHistoricalMap (CC0) with first and last year, see europe.py and asia.py

Every year shows the state of its last day. In Europe, Turkey and the Soviet Union the borders of the year come from
OpenHistoricalMap, elsewhere from today's countries and provinces, with the table of scripts/coldwar.py for the years from 1946.
What Germany and its allies held in the Soviet Union, and the Red Army beyond its border, comes from public/ww2/stages.json, which scripts/fronts.py builds.
See docs/historical-maps.md for what the colours mean.
"""
import ast, json, sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import polygonize, unary_union
from realms import coarse, pack
from shore import offshore

source = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
out = root / 'public/ideologies'
FIRST, LAST = 1917, 1991
YEARS = range(FIRST, LAST + 1)
USUAL = 1942 # the year on the map while all years are visible
TINTS = {'N': '#6f4a35', 'O': '#b98f74', 'F': '#5f7488', 'C': '#c5402f', 'S': '#ec9f8b', 'D': '#d1ab4a', 'W': '#8fb0c9', 'X': '#e2e4c6', 'K': '#c3b5cd'}
KEY = '''N | National Socialist Germany | Nationalsozialistisches Deutschland
O | Occupied by Germany and its allies | Von Deutschland und Verbündeten besetzt
F | Fascist Italy, and states on Germany’s side in the war | Faschistisches Italien und Staaten auf Deutschlands Seite im Krieg
C | Communist or Marxist-Leninist one-party state | Kommunistischer oder marxistisch-leninistischer Einparteienstaat
S | Under Soviet occupation or control | Unter sowjetischer Besatzung oder Kontrolle
D | Other dictatorship (Europe only) | Andere Diktatur (nur Europa)
W | Held by opponents of the Bolsheviks, 1918–1919 | Von Gegnern der Bolschewiki gehalten, 1918–1919
X | Other states | Andere Staaten
K | Colony or under foreign rule | Kolonie oder unter fremder Herrschaft'''
PERIODS = '''1917 | Revolution in Russia | Revolution in Russland
1918 | Civil war | Bürgerkrieg
1922 | The Soviet Union is founded | Gründung der Sowjetunion
1925 | Mussolini’s dictatorship | Mussolinis Diktatur
1933 | Hitler comes to power | Hitler kommt an die Macht
1938 | Austria and the Sudetenland | Österreich und das Sudetenland
1939 | Poland is divided | Teilung Polens
1941 | War of annihilation in the east | Vernichtungskrieg im Osten
1943 | Germany is driven back | Deutschland wird zurückgedrängt
1945 | End of National Socialism | Ende des Nationalsozialismus
1949 | Communist rule from the Elbe to China | Kommunistische Herrschaft von der Elbe bis China
1961 | The Wall and new allies | Die Mauer und neue Verbündete
1975 | Greatest extent of communist rule | Größte Ausdehnung kommunistischer Herrschaft
1989 | The peaceful revolutions | Die friedlichen Revolutionen
1991 | End of the Soviet Union | Ende der Sowjetunion'''
# Names in OpenHistoricalMap, parted by / | longitude,latitude of the name | from year, colour, English name~German name; ... A state ends with "-".
# "1918-1920=ID" takes the border number ID for years in which the source has none, where no other state of the year lies.
# Where two states overlap, the later line wins. After 1949 the borders of 1949 stay.
EUROPE = '''
Austria-Hungary | 18.5,47.4 | 1917 X Austria-Hungary~Österreich-Ungarn; 1918 -
Russian Soviet Federative Socialist Republic / Soviet Union / Azerbaijan SSR / SSR of Armenia / SSR of Georgia / FUSSR of Transcaucasia / Ukrainian SSR / Estonia SSR / Latvian Soviet Socialist Republic / Lithuanian SSR | 42,56.5 | 1917 C Soviet Russia~Sowjetrussland; 1922 -
Russian Soviet Federative Socialist Republic / Soviet Union / Azerbaijan SSR / SSR of Armenia / SSR of Georgia / FUSSR of Transcaucasia / Ukrainian SSR / Estonia SSR / Latvian Soviet Socialist Republic / Lithuanian SSR | 92,61 | 1922 C Soviet Union~Sowjetunion; 1991 -
Transcaucasian Commissariat | 45,42 | 1917 X Transcaucasia~Transkaukasien; 1918 -
Crimean People's Republic | 34.3,45.4 | 1917 X Crimea~Krim; 1918 -
Ukraine | 31,49.3 | 1918 X Ukraine; 1919 -
Georgia | 43.5,42.1 | 1918 X Georgia~Georgien; 1921 -
Armenia | 44.6,40.3 | 1918 X Armenia~Armenien; 1920 -
Azerbaijan | 48,40.4 | 1918 X Azerbaijan~Aserbaidschan; 1920 -
Mountainous Republic of the Northern Caucasus | 44.6,43.2 | 1918 X North Caucasus~Nordkaukasus; 1919 -
German Reich | 10.5,51.3 | 1917 X German Empire~Deutsches Reich; 1919 X German Reich~Deutsches Reich; 1933 N; 1945 -
Free City of Danzig | | 1920 X Danzig; 1933 N; 1939 -
Klaipėda Region | | 1920 K Memel (French)~Memelland (französisch); 1923 -
Poland; 1918-1921=2741472 | 19.5,52 | 1918 X Poland~Polen; 1926 D; 1939 -; 1945 S Poland~Polen; 1947 C; 1989 X
Generalgouvernement | 21.2,51.6 | 1939 O General Government~Generalgouvernement; 1945 -
Protectorate of Bohemia and Moravia | 15.6,49.5 | 1939 O Bohemia and Moravia~Böhmen und Mähren; 1945 -
Austria; 1918-1919=2692711 | 14.4,47.4 | 1918 X Austria~Österreich; 1933 D; 1938 -; 1945 X Austria~Österreich
Czechoslovakia / Czechoslovak Republic | 16.6,49.4 | 1918 X Czechoslovakia~Tschechoslowakei; 1939 -; 1945 X Czechoslovakia~Tschechoslowakei; 1948 C; 1989 X
Slovak Republic | 19.4,48.6 | 1939 F Slovakia~Slowakei; 1945 -
Kingdom of Hungary / Hungarian Republic / Hungarian People's Republic; 1918-1920=2693462; 1944-1944=2878067 | 19.4,47 | 1918 X Hungary~Ungarn; 1920 D; 1940 F; 1944 S; 1949 C; 1989 X
Kingdom of Romania / Romanian People's Republic; 1918-1918=2693464; 1944-1944=2877966 | 25.2,45.8 | 1917 X Romania~Rumänien; 1938 D; 1940 F; 1944 S; 1947 C; 1989 X
Tsardom of Bulgaria / People's Republic of Bulgaria | 25.2,42.7 | 1917 X Bulgaria~Bulgarien; 1934 D; 1941 F; 1944 S; 1946 C; 1990 X
Kingdom of Serbia | 21.4,43.8 | 1917 O Serbia (occupied)~Serbien (besetzt); 1918 -
Kingdom of Montenegro | 19.3,42.8 | 1917 O Montenegro; 1918 -
Kingdom of Serbs, Croats and Slovenes / Kingdom of Yugoslavia / Democratic Federal Yugoslavia / FPR of Yugoslavia; 1918-1919=2747828 | 18.6,44.2 | 1918 X Yugoslavia~Jugoslawien; 1929 D; 1941 -; 1944 O Yugoslavia~Jugoslawien; 1945 C; 1990 X; 1991 -
Independent State of Croatia | 17.4,44.7 | 1941 F Croatia~Kroatien; 1944 -
Territory of the Military Commander in Serbia | 21.1,44.2 | 1941 O Serbia~Serbien; 1944 -
Governorate of Montenegro / German-occupied territory of Montenegro | 19.3,42.8 | 1941 O Montenegro; 1944 -
Principality of Albania / Albanian Republic / Albanian Kingdom / Italian protectorate of Albania / German occupation of Albania / Democratic Government of Albania / People's Republic of Albania | 20,41.1 | 1917 O Albania~Albanien; 1919 X; 1925 D; 1939 O; 1944 C; 1991 X
Kingdom of Greece / Greece | 21.8,39.3 | 1917 X Greece~Griechenland; 1936 D; 1941 O; 1944 X; 1967 D; 1974 X
Italy; 1918-1919=2696325 | 12.5,42.9 | 1917 X Italy~Italien; 1925 F; 1943 X
Italian Social Republic | 10.6,44.9 | 1943 O Italian Social Republic~Italienische Sozialrepublik; 1945 -
German occupation of Italy | 13.2,46.4 | 1943 N Operational zones~Operationszonen; 1945 -
Italian Islands of the Aegean / German occupation of the Dodecanese | | 1917 K Dodecanese (Italian)~Dodekanes (italienisch); 1943 O Dodecanese~Dodekanes; 1945 K; 1947 -
Free Territory of Trieste | | 1947 K Trieste~Triest; 1954 -
Free State of Fiume | | 1920 X Fiume; 1924 -
French Republic / French State / France; 1944-1944=2696301 | 2.4,46.6 | 1917 X France~Frankreich; 1940 O; 1944 X
Kingdom of the Netherlands | 5.5,52.3 | 1917 X Netherlands~Niederlande; 1940 O; 1945 X
Belgium / Military Administration in Belgium and Northern France; 1944-1944=2692857 | 4.6,50.7 | 1917 O Belgium (occupied)~Belgien (besetzt); 1918 X Belgium~Belgien; 1940 O; 1944 X
Luxembourg; 1944-1944=2692839 | | 1917 O Luxembourg~Luxemburg; 1918 X
Denmark | 9.2,56 | 1917 X Denmark~Dänemark; 1940 O; 1945 X
Norway | 9.5,61.3 | 1917 X Norway~Norwegen; 1940 O; 1945 X
Sweden | 15,61.5 | 1917 X Sweden~Schweden
Finland | 26,63 | 1917 X Finland~Finnland; 1941 F; 1944 X
Estonia | 25.6,58.8 | 1918 X Estonia~Estland; 1934 D; 1940 -
Latvia; 1918-1919=2704702 | 25.6,56.9 | 1918 X Latvia~Lettland; 1934 D; 1940 -
Lithuania; 1918-1919=2693086 | 23.7,55.3 | 1918 X Lithuania~Litauen; 1926 D; 1940 -
Switzerland / Liechtenstein | 8.2,46.8 | 1917 X Switzerland~Schweiz
Spain | -3.6,40 | 1917 X Spain~Spanien; 1923 D; 1930 X; 1936 D; 1977 X
Portugal | -8,39.6 | 1917 X Portugal; 1926 D; 1974 X
United Kingdom of Great Britain and Ireland / United Kingdom | -1.6,52.8 | 1917 X United Kingdom~Vereinigtes Königreich
Irish Free State / Ireland | -8,53.2 | 1922 X Ireland~Irland
Ottoman Empire / State of Turkey / Turkey | 33,39 | 1917 X Ottoman Empire~Osmanisches Reich; 1922 X Turkey~Türkei
West Germany; 1945-1948=2692237 | 8.9,50.4 | 1945 K Western occupation zones~Westliche Besatzungszonen; 1949 X West Germany~Bundesrepublik Deutschland; 1990 X Germany~Deutschland
Saar Protectorate; 1945-1945=2690512 | | 1945 K Saar~Saarland; 1957 -
East Germany; 1945-1948=2695015 | 12.6,52.2 | 1945 S Soviet zone~Sowjetische Zone; 1949 C East Germany~DDR; 1990 -
East Germany | 8.9,50.4 | 1990 X Germany~Deutschland
Far Eastern Republic | 121,52.3 | 1920 S Far Eastern Republic~Fernöstliche Republik; 1922 -
Bukharan People's Soviet Republic; 1920-1923=2851346 | 65.5,39 | 1920 S Bukhara~Buchara; 1924 -
Emirate of Bukhara / Khanate of Khiva | 65.5,39 | 1917 X Bukhara and Khiva~Buchara und Chiwa; 1920 -
Tuvan People's Republic | 95,51.6 | 1921 C Tuva; 1944 -
Manchukuo | 126,46.5 | 1932 K Manchukuo~Mandschukuo; 1945 -'''
# The same for the other states before 1946: countries of Natural Earth or parts cut out in scripts/coldwar.py. What is not named here has
# in all these years the name and colour that it has there in 1946.
WORLD = '''
TUV | | 1917 K
MNG | | 1917 X; 1924 C; 1990 X
CHN CHN/T | 103,34.5 | 1917 X China; 1949 C People’s Republic of China~Volksrepublik China
PRK BJN KOR | 127.6,37.5 | 1917 K Korea (Japanese)~Korea (japanisch); 1945 -
PRK BJN | 127,40.3 | 1945 S Soviet zone~Sowjetische Zone; 1948 C North Korea~Nordkorea
KOR | 128,36.4 | 1945 K American zone~Amerikanische Zone; 1948 X South Korea~Südkorea
TWN | | 1917 K Taiwan; 1945 X
JPN JPN/O | 138,36.3 | 1917 X Japan; 1940 F; 1945 K Japan (occupied)~Japan (besetzt); 1952 X Japan
THA | 101,15.8 | 1917 X Siam; 1939 X Thailand; 1942 F; 1945 X
PHL SPI PGA SCR | 122,12.5 | 1917 K Philippines~Philippinen; 1946 X
VNM/N VNM/S LAO KHM | 106,16 | 1917 K French Indochina~Französisch-Indochina; 1946 -
IND KAS PAK BRT BGD | 79,22.5 | 1917 K British India~Britisch-Indien; 1947 -
AFG | 66,33.8 | 1917 X; 1978 C
IRN | 54.2,32.5 | 1917 X Persia~Persien; 1935 X Iran
IRQ | 43.6,33 | 1917 K Iraq~Irak; 1932 X
SYR UNDOF LBN | 38.4,35 | 1917 X; 1918 K Syria and Lebanon~Syrien und Libanon; 1944 -
SYR UNDOF | 38.4,35 | 1944 X Syria~Syrien
LBN | | 1944 X
ISR PSX | | 1917 K Palestine~Palästina; 1948 -
JOR | | 1917 K Transjordan~Transjordanien; 1946 X Jordan~Jordanien
EGY HLB | 29.5,26.8 | 1917 K Egypt~Ägypten; 1922 X
SAU | 44.8,23.8 | 1917 X Arabia~Arabien; 1932 X Saudi Arabia~Saudi-Arabien
ETH | 39.3,8.4 | 1917 X Ethiopia~Äthiopien; 1936 K; 1941 X; 1952 -
ISL | | 1917 X Iceland~Island
CYP CYN ESB WSB | | 1917 K Cyprus~Zypern; 1960 X
MLT | | 1917 K Malta; 1964 X
NOR/J | 16,78.7 | 1917 X Svalbard~Spitzbergen
FRA/O | -53,4 | 1917 K French Guiana~Französisch-Guayana; 1946 X
GRL | | 1917 K Greenland~Grönland
IRL | | 1922 X
LBR | | 1917 X
ZAF | 23.4,-30.3 | 1917 X
CUB USG | -78.6,21.8 | 1917 X Cuba~Kuba; 1961 C'''
# Changes from 1946 on in the table of scripts/coldwar.py: member | from year, colour. Communist parties, and governments that called their states Marxist-Leninist.
RED = '''VNM/N | 1954 C
VNM/S | 1954 X; 1975 C
VNM/N VNM/S | 1976 C
LAO | 1975 C
KHM | 1975 C; 1991 X
YEM/S | 1969 C
BEN | 1975 C; 1989 X
COG | 1970 C; 1991 X
SOM SOL | 1970 C; 1991 X
ETH ERI | 1976 C; 1991 X
AGO | 1975 C; 1991 X
MOZ | 1977 C; 1989 X
GRD | 1979 C; 1983 X'''
# States of the last day of 1991 in the place of the Soviet Union and Yugoslavia.
HEIRS = '''RUS | 92,61 | Russia~Russland
UKR RUS/C CNM | 31.5,49 | Ukraine
BLR | 28,53.5 | Belarus
MDA | | Moldova~Moldau
EST | | Estonia~Estland
LVA | | Latvia~Lettland
LTU | | Lithuania~Litauen
GEO | | Georgia~Georgien
ARM | | Armenia~Armenien
AZE | | Azerbaijan~Aserbaidschan
KAZ KAB | 67,48.5 | Kazakhstan~Kasachstan
UZB | | Uzbekistan~Usbekistan
TKM | | Turkmenistan
KGZ | | Kyrgyzstan~Kirgisistan
TJK | | Tajikistan~Tadschikistan
SRB KOS MNE BIH | 20,44 | Yugoslavia~Jugoslawien
SVN | | Slovenia~Slowenien
HRV | | Croatia~Kroatien
MKD | | Macedonia~Mazedonien'''
# Drawn by hand: English name~German name | longitude,latitude of the name | year | colour | state that held it by law | outline.
# The fronts of the Russian Civil War join towns whose holder at the end of the year is known, so they are rough.
HAND = '''Occupied by the Central Powers~Von den Mittelmächten besetzt | 23.4,53.6 | 1917 | O | C | 20,58.7 23.6,58.75 23.6,57.6 24.6,57.2 25.4,56.7 26.4,56 26.6,55.4 26.8,54.7 26.4,54 26.1,53.2 26,52.3 25.6,51.6 25.2,50.9 25.4,50.2 25.6,49.6 26.2,49.4 26.3,48.6 26.6,48.2 24,48 16,50 18,55
Kolchak’s Siberia~Koltschaks Sibirien | 92,61 | 1918 | W | C | 69,78 68,69 66,68 63.5,66.7 60.3,65.2 59.4,63 59.2,61.2 57,60 55.6,58.6 55.2,57.3 56.8,56.3 57.2,55 56.4,53.6 54.4,52.6 53,51.5 55,50.6 56.5,48.5 58,46 80,44 92,40 180,38 180,80
Siberia (Whites)~Sibirien (Weiße) | 112,60 | 1919 | W | C | 89,78 87,70 88.5,66 89.6,61 88.6,57 87.4,54.6 86.4,52 85,49 92,40 180,38 180,80
Northern Region (Whites and Allies)~Nordgebiet (Weiße und Alliierte) | 41,65.5 | 1918 | W | C | 28,71 28,66.8 31,65.6 33,64 36,63.2 39,62.9 41,62.7 43.5,62.5 46,63 48.5,64.2 52,64.6 56,64.4 60,64.8 63.5,66.7 66,68 68,69 69,78 28,78
Northern Region (Whites)~Nordgebiet (Weiße) | 41,65.5 | 1919 | W | C | 28,71 28,66.8 31,65.6 33,64 36,63.2 39,62.9 41,62.7 43.5,62.5 46,63 48.5,64.2 52,64.6 56,64.4 60,64.8 63.5,66.7 66,68 68,69 69,78 28,78
Crimea (Whites and Allies)~Krim (Weiße und Alliierte) | 34.3,45.4 | 1918 | W | C | 32,46.1 33.6,46.12 34.9,45.95 35.4,45.4 36.6,45.5 36.8,44 32,44
Don and Kuban (Whites)~Don und Kuban (Weiße) | 41.5,47.4 | 1918 | W | C | 36.8,44.4 36.9,45.3 38,46.6 38.2,47.4 38.8,48.4 39.6,49.7 41,50.8 42.3,50.8 43.3,50.2 43.5,48.7 44.4,47.4 44.5,46.2 43.4,44.6 41.6,43.6 40,43.3 38,44
Denikin’s South Russia~Denikins Südrussland | 41.5,46.6 | 1919 | W | C | 28.5,45 29,46.4 30,47.6 31.6,48.2 33.4,47.8 34.8,47.7 36,48 37.4,48.3 38.5,48.2 40.5,48.7 42,49.2 43.4,48.9 44.4,48.4 45.4,47.4 46.6,46.4 47.6,45.4 50,44 50,41 47,41.4 44,42.6 40,43.2 36,44 32,44'''
# Provinces of the Spanish Republic at the end of these years, whole provinces only.
REPUBLIC = {1936: 'Madrid,Cuenca,Guadalajara,Ciudad Real,Albacete,Valencia,Castellón,Alicante,Murcia,Almería,Jaén,Málaga,Barcelona,Tarragona,Lérida,Gerona,Asturias,Cantabria,Bizkaia',
            1937: 'Madrid,Cuenca,Guadalajara,Ciudad Real,Albacete,Valencia,Castellón,Alicante,Murcia,Almería,Jaén,Barcelona,Tarragona,Lérida,Gerona',
            1938: 'Madrid,Cuenca,Guadalajara,Ciudad Real,Albacete,Valencia,Alicante,Murcia,Almería,Jaén,Barcelona,Tarragona,Gerona'}
# Year | stage in public/ww2/stages.json | state there | state on this map that loses the land | side | colour, name and its place, or the state that gains it.
HELD = '''1940 | 4 | France | France | V | F Vichy France~Vichy-Frankreich 2.6,44.6
1941 | 6 | France | France | V | F Vichy France~Vichy-Frankreich 2.6,44.6
1941 | 6 | Soviet Union | Soviet Union | X | O Occupied Soviet territory~Besetzte Sowjetgebiete 30,51.6
1942 | 8 | Soviet Union | Soviet Union | X | O Occupied Soviet territory~Besetzte Sowjetgebiete 33,49.6
1943 | 10 | Soviet Union | Soviet Union | X | O Occupied Soviet territory~Besetzte Sowjetgebiete 27.8,52.5
1944 | 13 | Poland | General Government | S | S Poland~Polen 22.3,51.6
1944 | 13 | Yugoslavia | Yugoslavia | P | C Yugoslavia~Jugoslawien 20.8,43.8'''
LANDS = '''Siberia|Sibirien|100,56
Ukraine|Ukraine|32,49.2|1922 1990
Kazakhstan|Kasachstan|67,47|1922 1990
Baltic States|Baltikum|25.5,57|1940 1990
Kolyma|Kolyma|152,64|1931 1991
Volga|Wolga|47,51.8
Crimea|Krim|34.3,45.3|1920 1991
Rhineland|Rheinland|6.9,50.4|1919 1945
Silesia|Schlesien|17,51|1917 1945
East Prussia|Ostpreußen|21,54|1917 1944
Sudetenland|Sudetenland|13.2,50.4|1938 1944
Bavaria|Bayern|11.6,48.9
Catalonia|Katalonien|1.6,41.8
Tibet|Tibet|88,32
Xinjiang|Xinjiang|85,41
Manchuria|Mandschurei|126,46.5|1917 1931
Transylvania|Siebenbürgen|24,46.6'''
# Rank | longitude,latitude | English name | German name | c town, k camp or prison | first and last year
TOWNS = '''0|37.617,55.755|Moscow|Moskau|c|
0|13.405,52.52|Berlin|Berlin|c|
1|30.31,59.94|Petrograd||c|1917 1923
1|30.31,59.94|Leningrad||c|1924 1991
1|11.575,48.137|Munich|München|c|
1|11.077,49.454|Nuremberg|Nürnberg|c|
1|16.373,48.208|Vienna|Wien|c|
1|12.496,41.903|Rome|Rom|c|
1|2.352,48.857|Paris||c|
1|-.128,51.507|London||c|
1|-3.704,40.417|Madrid||c|
1|2.17,41.385|Barcelona||c|
1|-9.14,38.72|Lisbon|Lissabon|c|
1|21.012,52.23|Warsaw|Warschau|c|
1|14.421,50.088|Prague|Prag|c|
1|19.04,47.498|Budapest||c|
1|26.103,44.427|Bucharest|Bukarest|c|
1|23.322,42.698|Sofia||c|
1|20.457,44.817|Belgrade|Belgrad|c|
1|19.82,41.33|Tirana||c|1920 1991
1|23.728,37.984|Athens|Athen|c|
1|30.52,50.45|Kyiv|Kyjiw|c|
1|36.23,49.99|Kharkiv|Charkiw|c|
1|27.56,53.9|Minsk||c|
1|24.1,56.95|Riga||c|
1|24.94,60.17|Helsinki||c|
1|44.8,41.72|Tiflis||c|1917 1935
1|44.8,41.72|Tbilisi|Tiflis|c|1936 1991
1|44.51,48.71|Stalingrad||c|1925 1960
1|116.397,39.904|Beijing|Peking|c|
1|109.49,36.59|Yan’an||c|1936 1949
1|116.03,25.88|Ruijin||c|1931 1934
1|106.92,47.92|Ulaanbaatar|Ulan Bator|c|1924 1991
1|125.754,39.03|Pyongyang|Pjöngjang|c|
1|105.85,21.03|Hanoi||c|
1|104.92,11.56|Phnom Penh||c|
1|102.6,17.97|Vientiane||c|
1|-82.38,23.13|Havana|Havanna|c|
1|69.17,34.53|Kabul||c|
1|38.75,9.02|Addis Ababa|Addis Abeba|c|
1|13.235,-8.838|Luanda||c|
1|32.58,-25.97|Lourenço Marques||c|1917 1975
1|32.58,-25.97|Maputo||c|1976 1991
2|139.77,35.68|Tokyo|Tokio|c|
2|-74,40.71|New York||c|
2|59,53.41|Magnitogorsk||c|1929 1991
2|76.95,43.25|Alma-Ata||c|1921 1991
2|60.6,56.84|Sverdlovsk|Swerdlowsk|c|1924 1991
2|82.93,55.03|Novosibirsk|Nowosibirsk|c|1926 1991
2|50.1,53.2|Samara||c|1917 1934
2|50.1,53.2|Kuybyshev|Kuibyschew|c|1935 1990
2|11.329,50.98|Weimar||c|
2|12.37,51.34|Leipzig||c|
2|10,53.55|Hamburg||c|
2|18.65,54.35|Danzig||c|1917 1944
2|18.65,54.35|Gdańsk|Danzig|c|1945 1991
2|19.94,50.06|Kraków|Krakau|c|
2|24.03,49.84|Lwów|Lemberg|c|1917 1944
2|24.03,49.84|Lviv|Lwiw|c|1945 1991
2|25.28,54.69|Vilnius|Wilna|c|
2|24.75,59.44|Tallinn||c|1918 1991
2|12.4,51.87|Wittenberg||c|
2|7.1,50.73|Bonn||c|1949 1990
2|18.95,69.65|Tromsø||c|
1|11.468,48.27|Dachau||k|1933 1945
2|13.264,52.766|Sachsenhausen||k|1936 1950
2|11.249,51.021|Buchenwald||k|1937 1950
2|12.356,49.735|Flossenbürg||k|1938 1945
2|14.501,48.257|Mauthausen||k|1938 1945
2|13.166,53.189|Ravensbrück||k|1939 1945
2|10.231,53.431|Neuengamme||k|1938 1945
2|16.278,50.998|Groß-Rosen||k|1940 1945
2|19.154,54.329|Stutthof||k|1939 1945
2|9.908,52.758|Bergen-Belsen||k|1940 1945
2|10.754,51.535|Mittelbau-Dora||k|1943 1945
2|7.255,48.455|Natzweiler-Struthof||k|1941 1944
1|19.178,50.036|Auschwitz||k|1940 1945
1|22.052,52.631|Treblinka||k|1941 1943
1|23.594,51.447|Sobibór||k|1942 1943
1|23.458,50.372|Bełżec|Belzec|k|1942 1943
2|18.725,52.154|Chełmno|Kulmhof|k|1941 1945
2|22.6,51.219|Majdanek||k|1941 1944
2|27.703,53.852|Maly Trostenets|Malyj Trostenez|k|1942 1944
2|16.935,45.282|Jasenovac||k|1941 1945
2|14.166,50.513|Theresienstadt||k|1940 1945
2|6.607,52.917|Westerbork||k|1939 1945
2|2.51,48.905|Drancy||k|1941 1944
1|35.71,65.025|Solovki|Solowezki|k|1923 1939
2|34.78,62.92|Medvezhyegorsk (White Sea Canal)|Medweschjegorsk (Weißmeerkanal)|k|1931 1941
1|64.05,67.5|Vorkuta|Workuta|k|1932 1960
2|53.68,63.56|Ukhta|Uchta|k|1929 1955
2|60.13,66.04|Inta||k|1941 1956
1|88.2,69.35|Norilsk||k|1935 1956
1|150.8,59.57|Magadan||k|1932 1957
2|148.15,62.78|Susuman||k|1938 1957
2|124.72,55.15|BAM camps, Tynda|BAM-Lager, Tynda|k|1932 1953
2|128.13,51.38|Svobodny|Swobodny|k|1932 1953
2|72.95,49.8|Karaganda (Karlag)||k|1931 1959
2|70.98,51.07|Akmolinsk (ALZhIR)|Akmolinsk (ALSCHIR)|k|1938 1953
2|87.75,56.21|Siblag, Mariinsk|Siblag, Mariinsk|k|1929 1960
2|56.77,59.63|Usollag, Solikamsk||k|1938 1960
2|60.43,60.69|Ivdellag, Ivdel|Iwdellag, Iwdel|k|1937 1960
2|40.1,60.8|Kargopollag|Kargopollag|k|1937 1960
2|42.86,54.42|Dubravlag, Yavas|Dubrawlag, Jawas|k|1931 1991
2|57.43,58.263|Perm-36||k|1946 1988
2|14.82,44.84|Goli Otok||k|1949 1956
2|24.87,44.86|Pitești||k|1942 1977
2|23.9,47.93|Sighet||k|1950 1974
2|25.13,43.66|Belene||k|1949 1959
2|13.5,52.542|Hohenschönhausen||k|1945 1989
2|14.15,51.18|Bautzen||k|1945 1989
2|104.918,11.549|Tuol Sleng (S-21)||k|1976 1979
2|104.9,11.484|Choeung Ek||k|1977 1979'''
EASTERN = 'RUS RUS/C UKR BLR MDA EST LVA LTU GEO ARM AZE KAZ KAB UZB TKM KGZ TJK CNM'.split()
# Claims of European states and the Soviet Union count only on this land. So their borders with Persia, China or Morocco and all colonies stay those of Natural Earth.
NORTH = set(EASTERN) | set('''GBR IMN GGY JEY IRL FRA MCO BEL NLD LUX DNK NOR SWE FIN ALD DEU/W DEU/S DEU/B DEU/E ITA SMR VAT PRT ESP AND GIB GRC TUR CHE LIE AUT
POL CZE SVK HUN ROU BGR ALB SVN HRV BIH SRB KOS MNE MKD'''.split())
FAR = {'Far Eastern Republic', "Tuvan People's Republic", 'Manchukuo', "Bukharan People's Soviet Republic", 'Emirate of Bukhara', 'Khanate of Khiva'}

def parts(area): return [p for p in shapely.get_parts(shapely.get_parts(np.atleast_1d(area))) if p.geom_type == 'Polygon' and not p.is_empty]
def solid(area): return shapely.set_precision(unary_union(parts(shapely.make_valid(area))), 1e-6)
def many(ps): return shapely.multipolygons(ps) if ps else shapely.MultiPolygon()
def features(name): return json.load(open(source / f'{name}.geojson'))['features']
def rows(text): return [[v.strip() for v in line.split('|')] for line in text.strip().split('\n')]
def named(text): return (text.split('~') * 2)[:2]
def write(name, data):
    (out / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')

def constants(file, *names):
    """Tables of another script without running it."""
    found = {}
    for node in ast.parse((root / 'scripts' / file).read_text()).body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', None) in names: found[node.targets[0].id] = ast.literal_eval(node.value)
    return [found[n] for n in names]

def countries():
    """Today's countries and the parts of them that scripts/coldwar.py cuts out."""
    CUT, WALL = constants('coldwar.py', 'CUT', 'WALL')
    land, usual, provinces = {}, {}, {}
    for f in features('ne_10m_admin_0_countries'):
        p = f['properties']
        if p['ADM0_A3'] == 'ATA': continue
        land[p['ADM0_A3']] = solid(shape(f['geometry']))
        usual[p['ADM0_A3']] = (p['NAME_EN'], p['NAME_DE'], p['LABEL_X'], p['LABEL_Y'])
    wanted = {code for code, _ in CUT.values()} | {'ESP'}
    for f in features('ne_10m_admin_1_states_provinces'):
        p = f['properties']
        if p['adm0_a3'] in wanted and p['name']: provinces.setdefault((p['adm0_a3'], p['name']), []).append(shape(f['geometry']))
    for part, (code, names) in CUT.items():
        area = solid(unary_union([g for name in names.split(',') for g in provinces[code, name]]))
        if part == 'DEU/B':
            west = Polygon([*WALL, (12.8, 52.3), (12.8, 52.75)])
            eastern, area = solid(area - west), solid(area & west)
            land['DEU/E'], land['DEU'] = eastern, solid(land['DEU'] - eastern)
        land[part] = solid(unary_union([land[part], area & land[code]]) if part in land else area & land[code])
        land[code] = solid(land[code] - area)
    land['DEU/W'] = land.pop('DEU')
    land['VNM/N'], land['VNM/S'] = solid(land['VNM'] & box(100, 17.01, 112, 24)), solid(land['VNM'] & box(100, 5, 112, 17.01))
    land['MYS/P'], land['MYS/B'] = solid(land['MYS'] & box(98, 0, 107, 8)), solid(land['MYS'] & box(107, 0, 121, 8))
    del land['VNM'], land['MYS']
    land['MAR/S'], land['MAR'] = solid(land['MAR'] & box(-18, 20, -8, 27.6667)), solid(land['MAR'] - box(-18, 20, -8, 27.6667))
    far = box(-12, 70, -6, 82) | box(-6, 72, 40, 82)
    land['NOR/J'], land['NOR'] = solid(land['NOR'] & far), solid(land['NOR'] - far)
    far = box(-180, -60, 180, 40)
    land['FRA/O'], land['FRA'] = solid(land['FRA'] & far), solid(land['FRA'] - far)
    spain = {name: solid(unary_union(g)) for (code, name), g in provinces.items() if code == 'ESP'}
    return land, usual, spain

def spells(times, until=LAST):
    """[first year, last year, colour, English name, German name or nothing] from "1917 X Name~Name; 1933 N; 1945 -"."""
    found, times = [], [t.strip().split(' ', 2) for t in times.split(';')]
    en = de = None
    for i, (year, tint, *name) in enumerate(times):
        if name: en, de = named(name[0])
        if tint != '-': found.append([int(year), int(times[i + 1][0]) - 1 if i + 1 < len(times) else until, tint, en, de])
    return found

def zone(numbers):
    """An area of public/ww2/stages.json from its list of rings."""
    found = shapely.Point()
    for n in numbers:
        for ring in STAGES['zones'][n]:
            line = np.cumsum(np.reshape(ring, (-1, 2)), axis=0) / 1000
            found = shapely.symmetric_difference(found, shapely.make_valid(Polygon(line)))
    return found

land, usual, spain = countries()
codes = list(land)
ground = shapely.union_all(list(land.values()), grid_size=1e-6)
STAGES = json.loads((root / 'public/ww2/stages.json').read_text())
HOLDERS = [s[0] for s in json.loads((root / 'public/ww2/map.json').read_text())['states']]

# Borders of OpenHistoricalMap by name and number. Those of Asia only for what lies beyond the European file.
table, wanted, spare = [], set(), {}
for names, where, times in rows(EUROPE):
    names, *fills = names.split(';')
    names = [n.strip() for n in names.split('/')]
    fills = [(int(f.split('=')[0].split('-')[0]), int(f.split('=')[0].split('-')[1]), int(f.split('=')[1])) for f in fills]
    wanted |= set(names)
    spare |= {n: None for *_, n in fills}
    table.append((names, fills, where, spells(times)))
dated, areas = {}, {}
for file in ('ohm-europe', 'ohm-asia'):
    for f in features(file):
        p = f['properties']
        if p['id'] not in spare and (p['en'] not in wanted or p['level'] not in '23' or p['last'] <= FIRST) or p['id'] in areas or (file == 'ohm-asia') != (p['en'] in FAR): continue
        areas[p['id']] = shapely.set_precision(shapely.make_valid(shape(f['geometry'])), 1e-6)
        dated.setdefault(p['en'], []).append((p['first'], p['last'], p['id']))
print(len(areas), 'borders of OpenHistoricalMap; none for', sorted(wanted - set(dated)), flush=True)
def border(names, year):
    year = min(year, 1949)
    return [i for n in names for first, last, i in dated.get(n, []) if first <= year < last]

republic = {year: solid(unary_union([spain[n] for n in names.split(',')])) for year, names in REPUBLIC.items()}
hand = [(name, where, int(year), tint, Polygon([tuple(map(float, p.split(','))) for p in line.split()])) for name, where, year, tint, _, line in rows(HAND)]
held = []
for year, stage, state, loser, side, gain in rows(HELD):
    _, _, *pieces = STAGES['stages'][int(stage)][3][str(HOLDERS.index(state))]
    area = shapely.Point()
    # Later zones lie over earlier ones.
    for who, *numbers in pieces: area = area | zone(numbers) if who == side else area - zone(numbers)
    held.append((int(year), loser, shapely.make_valid(area), gain))

# All lines together cut the land into cells.
north = solid(unary_union([land[c] for c in NORTH if c in land]))
lines = [p.boundary for area in land.values() for p in parts(area)]
used = {i for names, fills, _, times in table for first, last, *_ in times for year in range(first, last + 1) for i in border(names, year)} | set(spare)
lines += [shapely.boundary(areas[i]) for i in used]
lines += [g.boundary for g in republic.values()] + [h[-1].boundary for h in hand] + [h[2].boundary for h in held]
lines = shapely.union_all(np.array([l for l in shapely.get_parts(np.array(lines))]), grid_size=1e-5)
cells = np.array([c for c in shapely.get_parts(shapely.polygonize([lines])) if c.area > 1e-9])
spots = shapely.point_on_surface(cells)
shapely.prepare(ground)
inland = shapely.contains(ground, spots)
cells, spots = cells[inland], spots[inland]
inside = lambda area: (shapely.prepare(area), shapely.contains(area, spots))[1]
code = np.full(len(cells), '', object)
for c in codes: code[inside(land[c])] = c
print(len(cells), 'cells', flush=True)
europe = np.isin(code, list(NORTH))
claims = {i: inside(areas[i]) for i in used}

states, held_by = [], {}
def state(en, de, where, tint):
    head = [en, de, *(round(float(v), 2) for v in where), list(TINTS).index(tint)]
    if head not in states: states.append(head)
    return states.index(head)
def middle(members):
    en, de, x, y = usual[members[0]]
    return x, y
def paint(year, mask, number): held_by[year][mask] = number
for year in YEARS: held_by[year] = np.full(len(cells), -1)
size = shapely.area(cells)

STATES, home = constants('coldwar.py', 'STATES', 'home')
# Outside Europe: the table of the Cold War for the years from 1946, its first row before.
world, changes = [], {tuple(m.split()): t for m, t in rows(RED)}
covered = {m for members, *_ in rows(WORLD) for m in members.split()}
for members, where, times in rows(STATES):
    members = [m for m in members.split() if m in land]
    if not members or set(members) <= NORTH: continue
    times = [t.strip().split(' ', 2) for t in times.split(';')]
    en, de = usual[members[0]][:2] if members[0] in usual else (None, None)
    at = [float(v) for v in where.split(',')] if where else middle(members) if members[0] in usual else (0, 0)
    red = spells(changes.get(tuple(members), '')) if tuple(members) in changes else []
    for i, (first, tint, *name) in enumerate(times):
        if name: en, de = named(name[0])
        if tint == '-': continue
        first, last = int(first), int(times[i + 1][0]) - 1 if i + 1 < len(times) else LAST
        for year in range(FIRST if first == 1946 and not set(members) <= covered else first, last + 1):
            colour = next((r[2] for r in reversed(red) if r[0] <= year <= r[1]), 'K' if tint == 'K' else 'X')
            world.append((year, first, members, en, de, at, colour))
for members, where, times in rows(WORLD):
    members = [m for m in members.split() if m in land]
    at = [float(v) for v in where.split(',')] if where else middle(members)
    whole = members and any(set(members) == set(m.split()) & set(land) for m, *_ in rows(STATES))
    for first, last, tint, en, de in spells(times):
        en, de = en or usual[members[0]][0], de or usual[members[0]][1]
        # The table of the Cold War goes on from 1946, except where colours change here.
        for year in range(first, last + 1):
            if year < 1946 or members[0] in ('CHN', 'MNG', 'AFG', 'CUB', 'PRK', 'KOR', 'JPN', 'PHL', 'THA', 'IRN', 'IRQ', 'EGY', 'CYP', 'MLT', 'ZAF', 'JOR', 'SAU', 'IND', 'NOR/J', 'FRA/O'): world.append((year, 9999, members, en, de, at, tint))
for year, _, members, en, de, at, tint in sorted(world, key=lambda w: (w[0], w[1])):
    mask = np.isin(code, members)
    paint(year, mask & ~europe, state(en, de, at, tint))

said = nameless = None
for year in YEARS:
    mine = held_by[year]
    owner = np.full(len(cells), '', object)
    for low in (True, False): # borders of another year first, so that all others lie over them
        for names, fills, where, times in table:
            now = next((t for t in times if t[0] <= year <= t[1]), None)
            if not now: continue
            ids = [i for first, last, i in fills if first <= year <= last] if low else border(names, year)
            if not ids: continue
            mask = np.any([claims[i] for i in ids], axis=0) & (europe if not set(names) & FAR else True)
            _, _, tint, en, de = now
            spot = where.split(',') if where else None
            if not spot:
                big = max(ids, key=lambda i: areas[i].area)
                p = max(parts(areas[big] & ground), key=lambda p: p.area).representative_point()
                spot = (p.x, p.y)
            number = state(en, de, spot, tint)
            mine[mask] = number
            owner[mask] = en
    # The lands of the Soviet Union beyond the European file, and its heirs.
    red = np.isin(code, EASTERN)
    russia = state(*(('Soviet Russia', 'Sowjetrussland') if year < 1922 else ('Soviet Union', 'Sowjetunion')), (42, 56.5) if year < 1922 else (92, 61), 'C') if year < 1991 else None
    if year < 1991:
        # Between the three states of the Caucasus the land without a claim goes to a neighbour.
        empty = red & (mine < 0) & ~(np.isin(code, ['GEO', 'ARM', 'AZE']) & (year in (1918, 1919)))
        mine[empty], owner[empty] = russia, 'Soviet Union'
        owner[owner == 'Soviet Russia'] = 'Soviet Union'
    else:
        for members, where, name in rows(HEIRS):
            members = [m for m in members.split() if m in land]
            en, de = named(name)
            mask = np.isin(code, members) & (mine < 0)
            mine[mask] = state(en, de, where.split(',') if where else middle(members), 'X')
    for name, where, when, tint, area in hand:
        if when != year: continue
        mask = inside(area) & (owner == 'Soviet Union')
        mine[mask] = state(*named(name), where.split(','), tint)
    if year in republic:
        mask = inside(republic[year]) & (owner == 'Spain')
        mine[mask] = state('Spanish Republic', 'Spanische Republik', (-2.6, 39.4), 'X')
        mine[(owner == 'Spain') & ~mask] = state('Nationalist Spain', 'Nationales Spanien', (-5.4, 41.2), 'D')
    for when, loser, area, gain in held:
        if when != year: continue
        mask = inside(area) & (owner == loser)
        tint, rest = gain.split(' ', 1)
        name, where = rest.rsplit(' ', 1)
        mine[mask] = state(*named(name), where.split(','), tint)
    # Islands far from Europe belong to the state that holds most of their country.
    for c in {c for c in code[(mine < 0) & europe]}:
        gap, rest = (mine < 0) & (code == c), (mine >= 0) & (code == c)
        gap &= size > .002
        if gap.any() and rest.any(): mine[gap] = np.argmax(np.bincount(mine[rest], size[rest]))
    for part, whole in home.items():
        gap = (mine < 0) & (code == part)
        if gap.any() and (code == whole).any(): mine[gap] = mine[code == whole][0]
    # Germany never held these islands, so they need a name of their own while it holds the rest of the country.
    for part, last, name in (('FRO', 1944, 'Faroe Islands~Färöer'), ('SPM', 1943, 'Saint Pierre and Miquelon~Saint-Pierre und Miquelon')):
        if 1940 <= year <= last and (code == part).any(): mine[code == part] = state(*named(name), middle([part]), 'X')
    # What nobody claims goes to the neighbour with the longest common border.
    if year == FIRST:
        tree = shapely.STRtree(cells)
        a, b = tree.query(cells, predicate='touches')
        keep = a < b
        a, b = a[keep], b[keep]
        common = shapely.length(shapely.intersection(shapely.boundary(cells[a]), shapely.boundary(cells[b])))
        a, b, common = a[common > 0], b[common > 0], common[common > 0]
        a, b, common = np.concatenate([a, b]), np.concatenate([b, a]), np.concatenate([common, common])
        order = np.argsort(-common)
        a, b = a[order], b[order]
    lost = (mine < 0) & europe
    gaps = {c: float(round(size[lost & (code == c)].sum(), 2)) for c in sorted(set(code[lost])) if size[lost & (code == c)].sum() > .1}
    if gaps and gaps != said: print(year, 'without a state:', gaps, flush=True)
    said = gaps
    for _ in range(12):
        gap = (mine[a] < 0) & europe[a] & (mine[b] >= 0)
        if not gap.any(): break
        first = np.unique(a[gap], return_index=True)
        mine[first[0]] = mine[b[gap][first[1]]]
    rest = (mine < 0) & europe
    if rest.any():
        full = np.flatnonzero(mine >= 0)
        near = shapely.STRtree(cells[full]).nearest(cells[rest])
        mine[rest] = mine[full[near]]
    none = sorted({c for c in code[mine < 0]})
    if none != nameless: print(year, 'left out:', *none, flush=True)
    nameless = none

# Cells that never part need no line between them. Slivers between two sources go to a neighbour.
pattern = np.stack([held_by[year] for year in YEARS], axis=1)
def merge(cells, pattern):
    _, group = np.unique(pattern, axis=0, return_inverse=True)
    group = group.ravel()
    order = np.argsort(group, kind='stable')
    cuts = np.flatnonzero(np.diff(group[order])) + 1
    found, rows_ = [], []
    for members in np.split(order, cuts):
        for p in parts(shapely.coverage_union_all(cells[members])): found.append(p); rows_.append(pattern[members[0]])
    return np.array(found), np.array(rows_)
cells, pattern = merge(cells, pattern)
for _ in range(3):
    thin = (shapely.area(cells) < .02) & shapely.is_empty(shapely.buffer(cells, -.012)) & (shapely.area(cells) < .0015 * shapely.length(cells) * 8)
    a, b = shapely.STRtree(cells).query(cells[thin], predicate='touches')
    a = np.flatnonzero(thin)[a]
    keep = ~thin[b]
    a, b = a[keep], b[keep]
    common = shapely.length(shapely.intersection(shapely.boundary(cells[a]), shapely.boundary(cells[b])))
    order = np.argsort(-common)
    a, b, common = a[order], b[order], common[order]
    first = np.unique(a[common > 0], return_index=True)
    pattern[first[0]] = pattern[b[common > 0][first[1]]]
    cells, pattern = merge(cells, pattern)
print(len(cells), 'areas,', len(states), 'states', flush=True)

def arcs(shapes, unit):
    """Splits all rings where their neighbours change. A ring becomes a list of arcs, ~n for arc n backwards."""
    whole = [[[(round(x * unit), round(y * unit)) for x, y in ring] for ring in rings] for _, _, rings, *_ in shapes]
    beside = {}
    for shape_ in whole:
        for ring in shape_:
            for p, q, r in zip(ring[-2:-1] + ring[:-1], ring[:-1], ring[1:]): beside.setdefault(q, set()).update((p, r))
    known, lines, result = {}, [], []
    for shape_ in whole:
        found = []
        for ring in shape_:
            ring = ring[:-1]
            node = next((i for i, point in enumerate(ring) if len(beside[point]) > 2), ring.index(min(ring)))
            ring = ring[node:] + ring[:node + 1]
            line, refs = ring[:1], []
            for i, point in enumerate(ring[1:], 1):
                line.append(point)
                if len(beside[point]) > 2 or i == len(ring) - 1:
                    key = tuple(line)
                    if key not in known and key[::-1] in known: refs.append(~known[key[::-1]])
                    else:
                        if key not in known:
                            known[key] = len(lines)
                            lines.append(pack(line, 1))
                        refs.append(known[key])
                    line = [point]
            found.append(refs)
        result.append(found)
    return [[*row[:2], refs, *row[3:]] for row, refs in zip(shapes, result)], lines

def sheet(level):
    name, unit, tolerance, least, step = level
    close = name == 'detail'
    carried = shapely.set_precision(np.array([many(parts(c)) for c in offshore(cells)]), 1e-5) if close else cells
    simple = [many(parts(shapely.set_precision(c, step / unit))) for c in shapely.coverage_simplify(carried, tolerance)]
    joined, found = {}, []
    def ringed(group):
        if group not in joined:
            pieces = parts(shapely.set_precision(shapely.union_all([simple[c] for c in group], grid_size=step / unit), step / unit))
            kept = [p for p in pieces if p.area >= least] or sorted(pieces, key=lambda p: -p.area)[:1]
            joined[group] = [list(r.coords) for p in kept for r in (p.exterior, *p.interiors) if r is p.exterior or Polygon(r).area >= least / 4]
        return joined[group]
    for n, year in enumerate(YEARS):
        mine = pattern[:, n]
        for number in np.unique(mine[mine >= 0]):
            item = ringed(tuple(np.flatnonzero(mine == number)))
            if not item: continue
            same = next((r for r in found if r[0] == int(number) and r[2] is item and r[4] == year - 1), None)
            if same: same[4] = year
            else: found.append([int(number), 0, item, year, year])
    shapes, lines = arcs(found, unit)
    data = dict(shore=1, arcs=lines, shapes=shapes)
    if not close:
        towns = [[int(rank), *map(float, at.split(',')), en, de or en, kind, *map(int, span.split())] for rank, at, en, de, kind, span in rows(TOWNS)]
        data |= dict(tints=list(TINTS.values()), usual=USUAL, states=states, periods=[[int(y), en, de] for y, en, de in rows(PERIODS)],
            key=[[list(TINTS).index(t), en, de] for t, en, de in rows(KEY)], lands=[[en, de, *map(float, at.split(',')), *map(int, (span or [''])[0].split())] for en, de, at, *span in rows(LANDS)], places=towns)
    write(name, data)
    return f'{name}: {len(shapes)} shapes, {len(lines)} lines, {(out / f"{name}.json").stat().st_size // 1024} KB'
if __name__ == '__main__':
    out.mkdir(exist_ok=True)
    with Pool(2) as pool:
        for text in pool.imap(sheet, (('map', 1000, .05, .02, 4), ('detail', 10000, .003, .0004, 4))): print(text, flush=True)
