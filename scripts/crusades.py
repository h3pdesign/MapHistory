#!/usr/bin/env python3
"""Build the borders of the crusader states and their neighbours. Needs shapely and numpy.

Usage: python3 scripts/crusades.py SOURCES
SOURCES is the folder that scripts/empires.py uses, with cliopatria.geojson and ne_10m_land.geojson.

It writes public/crusades. The crusader states are drawn by hand below, because the source keeps them
unchanged for generations. scripts/levant.py gives them their course along rivers and ridges, run it after a change to STATES. The neighbours come from Cliopatria and fill what the hand-drawn borders leave free.
"""
import collections,gzip,json,re,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import Point,Polygon,box,shape
from shapely.ops import Point,linemerge,polygonize,unary_union
import empires
from empires import JOIN,KNOWN,at,pack,parts,rings,smooth,source
from realms import share

root=Path(__file__).resolve().parents[1]
# West and north of this the map fades, and other maps of the same time go on.
WINDOW=box(10,25.5,47.5,48)
# Year of the borders and the first and last year for which they are shown.
PERIODS=[(1096,1095,1098),(1100,1099,1103),(1105,1104,1108),(1118,1109,1123),(1130,1124,1134),(1140,1135,1143),(1146,1144,1150),(1160,1151,1163),
         (1185,1164,1186),(1188,1187,1190),(1195,1191,1203),(1214,1204,1228),(1230,1229,1239),(1241,1240,1243),(1254,1244,1264),(1266,1265,1267),
         (1275,1268,1288),(1290,1289,1291),(1310,1292,1343),(1350,1344,1373),(1400,1374,1425),(1450,1426,1488),(1500,1489,1522)]
# How far a border may lie off the source. Neighbours share the line, so unlike in rings() no gaps open. Other maps set it wider.
LINE=.006
# Classes: 1 Jerusalem, 2 Tripoli, 3 Antioch, 4 Edessa, 5 Cyprus, 6 Hospitallers and Smyrna, 7 Latin Greece, 8 Cilicia.
LATIN={'J':('Kingdom of Jerusalem','Königreich Jerusalem',1),'T':('County of Tripoli','Grafschaft Tripolis',2),'A':('Principality of Antioch','Fürstentum Antiochia',3),
       'E':('County of Edessa','Grafschaft Edessa',4),'H':('Knights Hospitaller','Johanniterorden',6),'S':('Smyrna (crusaders)','Smyrna (Kreuzfahrer)',6),
       'I':('Cyprus (Isaac Komnenos)','Zypern (Isaak Komnenos)',0),'G':('Famagusta (Genoa)','Famagusta (Genua)',0),
       'D':('Damascus','Damaskus',0),'B':('Tripoli (Banu Ammar)','Tripolis (Banu Ammar)',0),'F':('Fatimid Caliphate','Kalifat der Fatimiden',0)}
OWN={'Kingdom of Cyprus':('Kingdom of Cyprus','Königreich Zypern',5),'Armenian Kingdom of Cilicia':('Armenian Cilicia','Armenisches Kilikien',8),
     'Latin Empire':('Latin Empire','Lateinisches Kaiserreich',7),'Kingdom of Thessalonica':('Thessalonica','Thessalonike',7),
     'Principality of Achaea':('Achaea','Achaia',7),'Duchy of Athens':('Athens','Athen',7)}
# Letter of the state, first and last year of the borders, and the border from sea to sea. The part in the sea is cut at the coast.
STATES='''J|1100|1100|34.5,32.05 34.72,31.98 34.86,31.78 34.95,31.45 35.1,31.35 35.5,31.45 35.58,31.9 35.58,32.6 35.72,32.75 35.68,33.05 35.45,33.02 35.3,32.86 35.12,32.8 34.98,32.86 34.6,32.7
J|1105|1105|34.5,32.02 34.72,31.95 34.86,31.72 34.92,31.4 35.1,31.25 35.5,31.35 35.58,31.9 35.62,32.6 35.8,32.8 35.7,33.12 35.45,33.2 35.3,33.08 35.05,33.08 34.8,33.08
J|1118|1118|34.5,32.02 34.72,31.95 34.86,31.72 34.92,31.3 35.05,31 35.05,30.3 34.94,29.6 34.9,29.45 35.05,29.45 35.35,29.9 35.7,30.3 35.88,30.8 35.92,31.3 35.7,31.8 35.6,32.2 35.72,32.62 35.88,32.85 35.7,33.25 35.62,33.6 35.72,33.9 35.75,34.05 35.55,34.05 35.2,34 35.1,33.5 35.2,33.42 35.36,33.3 35.28,33.16 35.05,33.1 34.8,33.05
J|1130|1146|34.3,32 34.72,31.9 34.84,31.62 34.72,31.25 34.8,30.7 34.75,30 34.8,29.5 34.9,29.4 35.05,29.45 35.35,29.9 35.7,30.3 35.9,30.8 35.95,31.3 35.72,31.8 35.65,32.2 35.8,32.62 35.95,32.85 35.82,33.3 35.68,33.6 35.76,33.9 35.75,34.05 35.55,34.05 34.8,34.05
J|1160|1160|33.9,31.35 34.2,31.27 34.35,31.15 34.5,30.7 34.6,30 34.78,29.5 34.9,29.4 35.05,29.45 35.35,29.9 35.7,30.3 35.9,30.8 35.95,31.3 35.72,31.8 35.65,32.2 35.8,32.62 35.95,32.85 35.85,33.3 35.68,33.6 35.76,33.9 35.75,34.05 35.55,34.05 34.8,34.05
J|1185|1185|33.9,31.35 34.2,31.27 34.35,31.15 34.6,30.8 34.95,30.4 35.05,30 35.25,30 35.7,30.3 35.9,30.8 35.95,31.3 35.72,31.8 35.6,32.2 35.7,32.62 35.68,33.1 35.6,33.4 35.62,33.6 35.72,33.9 35.75,34.05 35.55,34.05 34.8,34.05
J|1188|1188|35,33.2 35.2,33.2 35.27,33.2 35.29,33.3 35.22,33.36 35,33.36
J|1195|1195|34.5,32 34.76,31.97 34.93,31.98 35,32.15 35,32.5 35.2,32.75 35.27,32.95 35.3,33.2 35.32,33.35 35.25,33.42 34.8,33.42
J|1214|1214|34.5,32 34.76,31.97 34.93,31.98 35,32.15 35,32.5 35.2,32.75 35.27,32.95 35.3,33.2 35.34,33.45 35.43,33.6 35.58,33.8 35.66,34 35.62,34.05 34.8,34.05
J|1230|1230|34.5,31.98 34.76,31.95 34.95,31.86 35.12,31.74 35.16,31.66 35.27,31.68 35.3,31.82 35.15,31.88 35,32 35.02,32.5 35.18,32.62 35.36,32.66 35.36,32.8 35.4,33 35.52,33.12 35.52,33.25 35.4,33.35 35.5,33.6 35.62,33.85 35.68,34.05 34.8,34.05
J|1241|1241|34,31.6 34.5,31.55 34.72,31.55 34.95,31.68 35.16,31.6 35.32,31.68 35.35,31.85 35.15,31.95 35.05,32.2 35.12,32.45 35.4,32.5 35.56,32.55 35.6,32.75 35.62,33.05 35.65,33.35 35.58,33.55 35.62,33.8 35.68,34.05 34.8,34.05
J|1254|1254|34.5,32 34.76,31.97 34.92,31.98 34.98,32.15 35,32.5 35.18,32.62 35.36,32.66 35.42,32.85 35.55,32.92 35.57,33.1 35.62,33.35 35.55,33.55 35.6,33.8 35.68,34.05 34.8,34.05
J|1266|1266|34.5,32 34.76,31.97 34.84,32 34.86,32.1 34.75,32.13 34.5,32.13
J|1266|1275|34.7,32.66 34.96,32.64 35.02,32.72 34.98,32.79 34.7,32.8
J|1266|1266|34.8,32.86 35.1,32.82 35.2,32.85 35.3,32.98 35.35,33.12 35.45,33.25 35.6,33.32 35.55,33.45 35.48,33.6 35.6,33.8 35.68,34.05 34.8,34.05
J|1275|1290|34.8,32.86 35.1,32.82 35.18,32.86 35.21,33 35.25,33.15 35.33,33.3 35.4,33.5 35.46,33.65 35.58,33.8 35.64,34 35.62,34.05 34.8,34.05
J|1290|1290|34.7,32.66 34.96,32.64 35.02,32.72 34.98,32.79 34.7,32.8
T|1105|1105|35.2,34.8 35.85,34.78 36,34.82 36,34.95 35.85,35.02 35.2,35.02
T|1118|1160|34.8,34.05 35.55,34.05 35.75,34.05 35.95,34.2 36.1,34.35 36.28,34.5 36.48,34.68 36.5,34.9 36.3,35.02 36.05,35.05 35.85,35.03 35.2,35.03
T|1185|1185|34.8,34.05 35.55,34.05 35.75,34.05 35.95,34.2 36.1,34.35 36.28,34.5 36.42,34.68 36.38,34.85 36.2,35 36.05,35.05 35.85,35.03 35.2,35.03
T|1188|1188|35.2,34.22 35.7,34.22 35.95,34.28 36.1,34.38 36.28,34.55 36.4,34.7 36.35,34.85 36.18,35 36.08,35.12 36.1,35.2 35.95,35.24 35.2,35.24
T|1195|1266|34.8,34.05 35.62,34.05 35.72,34.08 35.95,34.25 36.1,34.38 36.28,34.55 36.4,34.7 36.35,34.85 36.18,35 36.08,35.12 36.1,35.2 35.95,35.24 35.2,35.24
T|1275|1275|34.8,34.05 35.62,34.05 35.7,34.08 35.85,34.28 36,34.42 36.02,34.6 36.02,34.85 36.05,35.1 36.08,35.2 35.95,35.24 35.2,35.24
T|1290|1290|35.2,34.82 35.87,34.82 35.95,34.86 35.93,34.95 35.2,34.95
T|1290|1290|35.2,34.08 35.65,34.08 35.72,34.12 35.68,34.17 35.2,34.17
A|1100|1100|35.2,35.95 35.95,35.9 36.2,35.75 36.55,35.6 36.72,35.62 36.75,35.85 36.65,36.1 36.75,36.4 36.6,36.65 36.3,36.8 36.05,36.85 35.6,36.6 35.2,36.3
A|1105|1105|35.2,35.95 35.95,35.9 36.2,35.75 36.4,35.85 36.55,36.1 36.65,36.3 36.7,36.5 36.55,36.75 36.4,37 36.1,37.2 35.4,37.2 34.8,37.1 34.5,36.8 34.6,36.45 35.4,36.4
A|1118|1118|35.2,35.03 35.85,35.03 36.05,35.05 36.25,35.15 36.42,35.32 36.62,35.35 36.8,35.6 36.88,35.9 36.95,36.15 36.85,36.4 36.78,36.7 36.7,37 36.5,37.25 36,37.3 35.4,37.25 34.8,37.1 34.5,36.8 34.6,36.45 35.3,36.3
A|1130|1130|35.2,35.03 35.85,35.03 36.05,35.05 36.25,35.15 36.42,35.32 36.62,35.35 36.75,35.6 36.8,35.9 36.88,36.15 36.8,36.4 36.75,36.7 36.7,37 36.45,37.1 36,37.05 35.7,36.95 35.4,36.4
A|1140|1146|35.2,35.03 35.85,35.03 36.05,35.05 36.25,35.15 36.35,35.35 36.48,35.7 36.62,36 36.72,36.25 36.7,36.5 36.62,36.8 36.4,36.95 36.15,36.9 36,36.7 35.5,36.5
A|1160|1160|35.2,35.03 35.85,35.03 36.05,35.05 36.22,35.15 36.3,35.4 36.34,35.75 36.55,35.98 36.65,36.2 36.55,36.4 36.4,36.6 36.2,36.7 35.95,36.7 35.5,36.5
A|1185|1185|35.2,35.03 35.85,35.03 36.05,35.05 36.2,35.15 36.24,35.4 36.28,35.75 36.36,36 36.42,36.25 36.38,36.45 36.25,36.6 35.95,36.62 35.5,36.45
A|1188|1254|35.2,35.95 35.95,35.92 36.12,35.98 36.28,36.05 36.36,36.2 36.33,36.38 36.15,36.38 35.9,36.45 35.5,36.45
A|1266|1266|35.2,35.4 35.85,35.42 35.98,35.5 36,35.75 36.12,35.95 36.28,36.05 36.36,36.2 36.33,36.38 36.15,36.38 35.9,36.45 35.5,36.45
A|1275|1275|35.2,35.44 35.82,35.44 35.92,35.5 35.88,35.62 35.7,35.66 35.2,35.66
E|1100|1100|37.1,36.75 37.6,36.7 38.1,36.8 38.6,36.75 39.2,36.85 39.4,37.2 39.15,37.6 38.55,37.72 38,37.65 37.5,37.4 37.1,37.2
E|1105|1105|36.7,37 37.1,36.75 37.6,36.65 38.1,36.75 38.5,36.75 39,36.95 39.3,37.2 39.1,37.6 38.6,37.7 38,37.65 37.4,37.55 36.8,37.7 36.55,37.5
E|1118|1130|36.7,37 36.78,36.7 37.3,36.65 37.8,36.5 38.3,36.6 38.8,36.8 39.2,37 39.6,37.1 39.7,37.4 39.3,37.7 38.7,37.8 38,37.85 37.4,37.75 36.8,37.8 36.55,37.6 36.5,37.25
E|1140|1140|36.62,36.8 37.1,36.7 37.6,36.6 38.2,36.7 38.8,36.8 39.35,36.95 39.5,37.3 39.1,37.65 38.4,37.78 37.8,37.7 37.4,37.7 36.8,37.75 36.55,37.6 36.45,37.2 36.4,36.95
E|1146|1146|36.62,36.8 37.1,36.7 37.6,36.6 37.95,36.7 37.98,37.05 37.85,37.3 38.1,37.42 38.55,37.5 38.45,37.68 37.9,37.7 37.4,37.7 36.8,37.75 36.55,37.6 36.45,37.2 36.4,36.95
D|1100|1100|35.4,32.6 35.5,31.9 36.3,31.8 37,32.3 37.3,33.2 37.4,34 36.7,34.25 36.2,34.4 35.85,34.1 35.6,33.7 35.5,33.1
D|1105|1146|35.4,32.2 35.5,31.75 36.3,31.8 37,32.3 37.3,33.2 37.4,34 36.7,34.25 36.2,34.45 35.7,34.2 35.5,33.7 35.4,33.4 35.4,33.1 35.4,32.8
B|1100|1105|35.2,34.05 35.6,34.05 35.85,34.2 36.15,34.42 36.12,34.65 35.95,34.75 35.2,34.75
F|1100|1100|33.8,31.2 34.4,31.1 34.9,31.35 34.95,31.45 34.86,31.78 34.72,31.98 34.4,32.05 33.8,32
F|1100|1100|34.7,32.86 35.12,32.8 35.3,32.86 35.45,33.02 35.5,33.4 35.62,33.75 35.7,34.05 34.7,34.05
F|1105|1105|34.7,33 35.3,33 35.5,33.2 35.55,33.4 35.62,33.75 35.7,34.05 34.7,34.05
F|1105|1118|33.8,31.2 34.4,31.1 34.92,31.3 34.86,31.72 34.72,31.95 34.4,32.02 33.8,32
F|1118|1118|34.7,33.1 35.28,33.16 35.36,33.3 35.2,33.42 34.7,33.42
F|1130|1146|33.8,31.2 34.4,31.1 34.72,31.25 34.84,31.62 34.72,31.9 34.3,32 33.8,32
I|1185|1188|32,34.3 33.2,34.3 34.8,34.8 34.8,35.8 33.6,35.6 32,35.4
H|1310|1500|27.55,35.8 28.05,35.8 28.4,36.1 28.35,36.5 28,36.65 27.7,36.75 27.35,36.95 26.85,36.95 26.85,36.6 27.1,36.35
H|1450|1500|27.38,36.99 27.5,36.99 27.52,37.07 27.38,37.07
S|1350|1400|27.05,38.38 27.18,38.36 27.24,38.42 27.18,38.48 27.05,38.46
G|1400|1450|33.88,35.05 34.05,35.05 34.05,35.2 33.88,35.2'''
# To whom the lands go that the source gives to the crusaders and the borders above do not: period, name in the source, box.
FILL='''1100|Great Seljuk Empire|30,24,48,40
1105|Great Seljuk Empire|30,24,48,40
1118|Danishmendids|30,37.8,48,40
1118|Great Seljuk Empire|30,24,48,40
1130|Danishmendids|30,37.7,48,40
1130|Great Seljuk Empire|30,24,48,40
1140|Danishmendids|30,37.7,48,40
1140|Zengid Dynasty|30,24,48,40
1146|Sultanate of Rum|30,37.6,37.6,40
1146|Danishmendids|30,37.7,48,40
1146|Zengid Dynasty|30,24,48,40
1160|Zengid Dynasty|30,24,48,40
1185|Ayyubid Sultanate|30,24,48,40
1188|Ayyubid Sultanate|30,24,48,40
1195|Ayyubid Sultanate|30,24,48,40
1214|Ayyubid Sultanate|30,24,48,40
1230|Ayyubid Sultanate|30,24,48,40
1241|Ayyubid Sultanate|30,24,48,40
1254|Ayyubid Sultanate|30,24,48,40
1266|Mamluk Sultanate|30,24,48,40
1275|Mamluk Sultanate|30,24,48,40
1290|Mamluk Sultanate|30,24,48,40'''
CRUSADERS={'Kingdom of Jerusalem','County of Tripoli','Principality of Antioch','County of Edessa'}
# Shown as names only: first and last year, English, German, position.
PROVINCES='''1115|1188|Oultrejordain|Oultrejordain|35.75,30.8
1100|1187|Galilee|Galiläa|35.42,32.88
1100|1187|Samaria|Samaria|35.2,32.2
1100|1187|Judaea|Judäa|35.05,31.6'''
# Rank, name of the crusaders in English and German, today's name in English and German, position, kind and first year:
# c capital, p patriarch, f castle.
TOWNS='''0|Jerusalem||||35.2298,31.7784|c|
0|Acre|Akkon|||35.0690,32.9225|c|
0|Antioch|Antiochia|Antakya||36.165,36.204|p|
0|Constantinople|Konstantinopel|Istanbul||28.97,41.01|p|
0|Rome|Rom|||12.48,41.9|p|
1|Tripoli|Tripolis|||35.8440,34.4335|c|
1|Edessa||Şanlıurfa||38.79,37.15|c|
1|Tyre|Tyrus|Sur||35.1960,33.2705|p|
1|Sidon||Saida||35.3705,33.5631||
1|Beirut||||35.504,33.899||
1|Jaffa||||34.7520,32.0545||
1|Ascalon|Askalon|Ashkelon|Aschkelon|34.5470,31.6640||
1|Caesarea|Cäsarea|||34.8920,32.5005||
1|Nicosia|Nikosia|||33.364,35.176|c|
1|Famagusta||||33.9430,35.1250||
1|Rhodes|Rhodos|||28.2245,36.4450|c|
1|Damascus|Damaskus|||36.3065,33.5116|c|
1|Aleppo||||37.1625,36.1990|c|
1|Cairo|Kairo|||31.2600,30.0460|c|
1|Damietta||||31.815,31.42||
1|Alexandria||||29.91,31.2||
1|Venice|Venedig|||12.34,45.435||
1|Genoa|Genua|||8.93,44.408||
1|Pisa||||10.396,43.72||
1|Messina||||15.554,38.193||
1|Marseille||||5.37,43.296||
1|Clermont||Clermont-Ferrand||3.087,45.778||
1|Paris||||2.349,48.854||
1|Regensburg||||12.098,49.02||
1|Cologne|Köln|||6.96,50.938||
1|Lisbon|Lissabon|||-9.139,38.713||
1|London||||-0.09,51.51||
1|Nicaea|Nikaia|İznik||29.72,40.43||
1|Iconium|Ikonion|Konya||32.49,37.87||
1|Smyrna||İzmir||27.14,38.42||
1|Tunis||||10.171,36.8||
1|Baghdad|Bagdad|||44.4,33.33|c|
1|Mosul|Mossul|||43.13,36.34||
1|Clairvaux||||4.789,48.147||1115
2|Nazareth||||35.2978,32.7021|p|
2|Bethlehem||||35.2075,31.7043||
2|Hebron||||35.1108,31.5245||
2|Nablus||||35.262,32.221||
2|Tiberias||||35.5405,32.7870||
2|Haifa||||34.985,32.823||
2|Arsuf||||34.8065,32.1955||
2|Ramla||||34.8700,31.9260||
2|Lydda||Lod||34.8965,31.9530||
2|Gaza||||34.4645,31.5040||
2|Darum||Deir al-Balah||34.349,31.418|f|1170
2|Byblos (Gibelet)|Byblos (Gibelet)|Jbeil||35.6455,34.1190||
2|Tortosa||Tartus||35.8745,34.8895||
2|Latakia|Latakia|||35.7780,35.5180||
2|Jabala|Dschabala|Jableh||35.9280,35.3610||
2|Tarsus|Tarsos|||34.8950,36.9170||
2|Adana||||35.3310,36.9860||
2|Sis||Kozan||35.807,37.448|c|
2|Marash|Marasch|Kahramanmaraş||36.925,37.588||
2|Turbessel||Gündoğan||37.5570,36.8730|f|1098
2|Samosata||Samsat||38.476,37.548||
2|Harran||||39.031,36.863||
2|Homs||||36.7145,34.7230||
2|Hama||||36.750,35.1350||
2|Shaizar|Schaizar|||36.5665,35.2680|f|
2|Ma'arrat al-Numan|Maarat an-Numan|||36.671,35.644||
2|Baalbek||||36.204,34.006||
2|Heraclea|Herakleia|Ereğli||34.05,37.515||
2|Dorylaeum|Dorylaion|Eskişehir||30.52,39.78||
2|Attalia||Antalya||30.704,36.885||
2|Ephesus|Ephesos|Selçuk||27.37,37.95||
2|Caesarea of Cappadocia|Kaisareia|Kayseri||35.49,38.73||
2|Limassol||||33.0420,34.6720||
2|Paphos||||32.41,34.757||
2|Mansura||||31.381,31.041||1219
2|Tinnis||||32.236,31.2||
2|Bilbeis||||31.562,30.419||
2|Ayla (Aqaba)|Aila (Akaba)|Aqaba|Akaba|35.0010,29.5210||
2|Krak des Chevaliers||Qalaat al-Hosn||36.2945,34.7570|f|1142
2|Margat||Marqab||35.9490,35.1510|f|1140
2|Saône||Sahyun||36.0570,35.5957|f|1108
2|Kerak||Al-Karak||35.7010,31.1805|f|1142
2|Montreal||Shobak|Schaubak|35.5605,30.5313|f|1115
2|Safed||||35.4938,32.9690|f|1140
2|Belvoir||||35.5210,32.5956|f|1168
2|Montfort||||35.2258,33.0448|f|1226
2|Beaufort||||35.5317,33.3240|f|1139
2|Château Pèlerin||Atlit||34.9345,32.7065|f|1217
2|Banias||||35.6945,33.2485||
2|Toron||Tebnine||35.4115,33.1950|f|1107
2|Kyrenia||||33.3225,35.3415|f|1191
2|Bodrum||||27.4295,37.0315|f|1407
2|Kos||||27.2920,36.8955||
2|Brindisi||||17.946,40.638||
2|Bari||||16.87,41.13||
2|Durazzo||Durrës||19.45,41.31||
2|Thessalonica|Thessalonike|||22.95,40.64|c|
2|Belgrade|Belgrad|||20.45,44.825||
2|Nish|Nisch|Niš||21.9,43.32||
2|Adrianople|Adrianopel|Edirne||26.56,41.68||
2|Philippopolis||Plovdiv||24.75,42.15||
2|Zara||Zadar||15.227,44.115||
2|Aigues-Mortes||||4.191,43.567||1240
2|Vézelay||||3.748,47.466||
2|Metz||||6.176,49.12||
2|Speyer||||8.442,49.317||
2|Mainz||||8.271,50||
2|Lyon||||4.832,45.758||
2|Toulouse||||1.444,43.604||
2|Bouillon||||5.066,49.793|f|
2|Troyes||||4.074,48.297||
2|Cîteaux||||5.095,47.128||1098
2|Cluny||||4.659,46.434||
2|Dartmouth||||-3.579,50.351||
2|Bergen||||5.324,60.395||
2|Clarence (Glarentza)|Clarence (Glarentza)|Kyllini||21.137,37.944||1255
2|Athens|Athen|||23.726,37.972|c|
2|Negroponte||Chalkis||23.595,38.463||
2|Modon||Methoni||21.700,36.815||
2|Candia||Heraklion||25.13,35.34||
2|Nicopolis|Nikopolis|Nikopol||24.89,43.7||
2|Varna|Warna|||27.91,43.2||
2|Gallipoli||Gelibolu||26.67,40.41||
2|Buda|Ofen|||19.04,47.5||
2|Vienna|Wien|||16.37,48.21||
3|Sebaste||Sebastia||35.1955,32.2765||
3|Jericho||||35.444,31.871||
3|Mirabel||Migdal Tsedek||34.9565,32.0830|f|1152
3|Ibelin||Yavne||34.7465,31.8660|f|1141
3|Blanchegarde||Tell es-Safi||34.8470,31.6995|f|1142
3|Bethgibelin||Beit Guvrin||34.8980,31.6135|f|1136
3|Castellum Arnaldi||Yalo||35.024,31.842|f|1132
3|Toron des Chevaliers||Latrun||34.9805,31.8365|f|1137
3|Belmont||Suba||35.1255,31.7845|f|1169
3|Aqua Bella||Ein Hemed||35.127,31.7965||1160
3|Abu Ghosh (Emmaus)|Abu Gosch (Emmaus)|||35.1085,31.8078||1140
3|Caco||Qaqun||34.9955,32.3600|f|1123
3|Merle||Tel Dor||34.9165,32.6175|f|1187
3|Le Destroit||Atlit||34.9430,32.7090|f|1105
3|Caymont||Yokneam||35.1090,32.6635||
3|La Fève||Merhavia||35.3080,32.6060|f|1172
3|Saforie||Sepphoris||35.2805,32.7535|f|1160
3|Mount Tabor|Berg Tabor|||35.3905,32.6870|f|1099
3|Hattin (battle, 1187)|Hattin (Schlacht 1187)|||35.4595,32.8005||1187
3|Château du Roi||Mi'ilya||35.2590,33.0245|f|1160
3|Judin||Yehiam||35.2220,32.9940|f|1192
3|Scandalion||Iskandarouna||35.1700,33.1550|f|1117
3|Chastel Neuf||Hunin||35.5452,33.2200|f|1107
3|Chastellet (Jacob's Ford)|Chastellet (Jakobsfurt)|||35.6280,33.0050|f|1178
3|Subeiba||Nimrod||35.7147,33.2528|f|1228
3|Habis Jaldak||Ain al-Habis||35.813,32.738|f|1109
3|Tyron||Shaqif Tirun||35.5695,33.5590|f|1133
3|Pharaoh's Island|Pharaoneninsel|||34.8595,29.4635|f|1116
3|Petra (Li Vaux Moyse)|Petra (Li Vaux Moyse)|Wadi Musa||35.4640,30.3275|f|1116
3|Tafilah||||35.604,30.84|f|1140
3|Botron||Batroun||35.658,34.255||
3|Nephin||Enfeh||35.7270,34.3565|f|1110
3|Arqa (Archas)||||36.0445,34.5310|f|1109
3|Gibelacar||Akkar||36.2495,34.5275|f|1109
3|Chastel Blanc||Safita||36.1170,34.8207|f|1112
3|Chastel Rouge||Qalaat Yahmur||35.9680,34.7970|f|1112
3|Arima||Al-Arimah||36.0270,34.7440|f|1130
3|Ruad||Arwad||35.8570,34.8555|f|1300
3|Coliath||Qlaiaat||36.0010,34.5910|f|1127
3|Montferrand||Barin||36.416,34.950|f|1127
3|Rafaniyya|Rafaniyya|||36.386,34.916||
3|Maraclea||Kharab Maraqiyya||35.8906,35.0678||
3|Masyaf (Assassins)|Masyaf (Assassinen)|||36.3430,35.0664|f|1140
3|Qadmus (Assassins)|Qadmus (Assassinen)|||36.161,35.101|f|1132
3|Apamea||||36.398,35.42||
3|Kafartab||||36.595,35.459||
3|Bourzey||Qalaat Barzuya||36.2620,35.6590|f|1103
3|Balatanos||Qalaat al-Mahaliba||36.1050,35.4810|f|1118
3|Saint Symeon|Sankt Symeon|Samandağ||35.93,36.12||
3|Baghras (Gaston)||Bakras||36.2237,36.4267|f|1137
3|Trapessac||Darbsak||36.3655,36.532|f|1137
3|Cursat||Kozkalesi||36.2070,36.0940|f|1155
3|Harim (Harenc)||||36.5190,36.2080|f|1098
3|Artah||||36.51,36.30||
3|Atharib||||36.829,36.137|f|1110
3|Alexandretta||İskenderun||36.17,36.59||
3|Mamistra||Yakapınar (Misis)||35.626,36.957||
3|Servantikar||Savranda||36.459,37.149|f|1098
3|Anazarbus||Anavarza||35.9050,37.2640||
3|Corycus|Korykos|Kızkalesi||34.1560,36.4650|f|1199
3|Seleucia|Seleukeia|Silifke||33.925,36.378|f|1210
3|Lampron||Çamlıyayla||34.596,37.173|f|
3|Ravendel||Ravanda||36.949,36.793|f|1098
3|Hromgla||Rumkale||37.8390,37.2710|f|1150
3|Birejik|Bira|Birecik||37.9765,37.0285||
3|Saruj|Sarudsch|Suruç||38.427,36.976||
3|Aintab||Gaziantep||37.383,37.066||
3|Kolossi||||32.9338,34.6655|f|1210
3|Saint Hilarion|Sankt Hilarion|||33.2810,35.3121|f|1191
3|Buffavento||||33.4100,35.2873|f|1191
3|Kantara||||33.9233,35.4060|f|1191
3|Bellapais||||33.3551,35.3064||1205
3|Lindos||||28.0880,36.0915|f|1309
3|Kastellorizo||||29.5930,36.1505|f|1309
3|Fariskur||||31.715,31.33||
3|Rosetta||||30.419,31.401||
3|La Forbie (battle, 1244)|La Forbie (Schlacht 1244)|||34.545,31.585||1244
3|Écry||Asfeld||4.128,49.46||
3|Saint-Gilles||||4.432,43.677||
3|Le Puy||||3.885,45.045||
3|Otranto||||18.49,40.147||
3|Civetot||Altınova||29.51,40.69|f|1096
3|Xerigordon (near İznik)|Xerigordon (bei İznik)|||29.804,40.3925|f|1096
3|Philomelium|Philomelion|Akşehir||31.416,38.357||
3|Laodicea|Laodikeia|Denizli||29.11,37.84||
3|Coxon||Göksun||36.497,38.021||
3|Myriokephalon (battle, 1176)|Myriokephalon (Schlacht 1176)|||30.95,38.05||1176
3|Mistra||||22.37,37.07||1249
3|Bodonitsa||Mendenitsa||22.61,38.75|f|1204
3|Chlemoutsi||||21.142,37.891|f|1220'''

def rounded(points):
    """Cut the corners of a closed line."""
    for _ in range(3):
        after=np.roll(points,-1,0)
        points=np.stack([points*.75+after*.25,points*.25+after*.75],1).reshape(-1,2)
    return points
def exact(g):return shapely.set_precision(g,1e-4)

def neighbour(name,area,year):
    """Corrections of the source, as pieces of one area with their names."""
    if name=='Kingdom of Cyprus': # Corycus, the only place on the mainland, as a round spot and not a rectangle.
        spot=Point(34.156,36.465).buffer(.2);coast=box(32,35.75,36,38)
        return [(name,area.difference(coast.difference(spot))),('Beylik of Karaman',area.intersection(coast).difference(spot))]
    if name=='Germiyanids':return [(name,area.intersection(box(20,30,33,45)))]
    if name=='Republic of Genoa' and year==1254:return [(name,area.intersection(box(5,40,12,46)))]
    if name=='Mamluk Sultanate' and year<1250:return [('Ayyubid Sultanate',area)]
    if name=='Mamluk Sultanate' and year==1254: # Syria east of the Jordan stayed Ayyubid until 1260.
        syria=Polygon(rounded(np.array([(34.6,20),(34.9,29.3),(35.45,30.6),(35.5,31.5),(35.55,32.3),(35.1,32.7),(34.6,33),(34.4,36.5),(35.5,40),(50,40),(50,20)])))
        return [('Ayyubid Sultanate',area.intersection(syria)),(name,area.difference(syria))]
    if name in ('Mongol Empire','Ilkhanate') and year==1266: # The Mamluks held Syria up to the Euphrates from 1260.
        syria=Polygon(rounded(np.array([(34.5,30),(34.5,36.2),(36,36.8),(37.6,37),(38.1,36.5),(38.3,36),(39.2,35.8),(40.1,35.2),(41,34.5),(40,32),(38,30)])))
        return [('Mamluk Sultanate',area.intersection(syria)),(name,area.difference(syria))]
    return [(name,area)]

def courses():
    """The way of the border from point to point, from data/crusader-borders.txt."""
    found={}
    for line in open(root/'data/crusader-borders.txt'):
        ends,way=([at(p) for p in part.split()] for part in line.split('|'))
        found[ends[0],ends[1]]=way;found[ends[1],ends[0]]=way[::-1]
    return found

def border(text):
    points=[at(p) for p in text.split()]
    ways=[COURSES.get(pair) for pair in zip(points,points[1:]+points[:1])]
    if not any(ways):return Polygon(rounded(np.array(points)))
    line=Polygon([q for p,way in zip(points,ways) for q in way or [p]])
    # Where two pieces run back over each other a thin spur is left.
    return max(parts(shapely.make_valid(line).buffer(-.002).buffer(.002)),key=lambda p:p.area)

COURSES=courses()

def states(year):
    """The lands drawn by hand, by name. scripts/venice.py puts its own in their place."""
    drawn=collections.defaultdict(list)
    for letter,since,until,text in (l.split('|') for l in STATES.splitlines()):
        if int(since)<=year<=int(until):drawn[LATIN[letter]].append(border(text))
    return drawn

# South of the Euphrates the finer source follows single hills of open desert, with spikes. A calm line says as much.
DESERT=Polygon([(37,35.7),(38.2,35.6),(39.5,35.1),(41,33.9),(44,31.3),(47.5,29.6),(47.5,25.5),(37,25.5)])
def calm(line):
    out=[]
    inside=[p for p in parts(shapely.intersection(line,DESERT),'LineString') if p.length>.3]
    if not inside:return line
    for piece in inside:
        points=np.array([piece.interpolate(t,normalized=True).coords[0] for t in np.linspace(0,1,max(8,int(piece.length/.03)))])
        way=np.linspace(points[0],points[-1],len(points))
        # Take the straight way off first, so that both ends stay where they are.
        off=points-way;reach=min(24,len(points)-1)
        full=np.concatenate([-off[reach:0:-1],off,-off[-2:-reach-2:-1]])
        steps=np.arange(-reach,reach+1);weights=np.exp(-steps**2/(2*(reach/3)**2));weights/=weights.sum()
        soft=np.stack([np.convolve(full[:,i],weights,'same')[reach:reach+len(points)] for i in (0,1)],1)
        soft[0]=soft[-1]=0
        out.append(shapely.LineString(way+soft))
    rest=parts(shapely.difference(line,shapely.union_all([p.buffer(1e-7) for p in inside])),'LineString')
    return shapely.line_merge(shapely.union_all([*out,*rest],grid_size=1e-5))

def period(job):
    year,first,last=job
    land=empires.LAND.intersection(WINDOW)
    drawn=states(year)
    found,lost=collections.defaultdict(list),[]
    for p,g in empires.FEATURES:
        if not p['FromYear']<=year<=p['ToYear']:continue
        whole=shapely.make_valid(shape(g)).intersection(WINDOW)
        if whole.is_empty:continue
        if p['Name'] in CRUSADERS:lost.append(whole);continue
        for name,area in neighbour(p['Name'],whole,year):
            if area.is_empty:continue
            label=OWN.get(name) or KNOWN.get(name) or next(((en,de,0) for pattern,en,de in JOIN if re.search(pattern,name)),(name,'',9))
            found[label if label[2]>3 and name in OWN else (*label[:2],9 if label[2]==9 else 0)].append(area)
    hole=unary_union(lost).difference(unary_union([a for shapes in found.values() for a in shapes])) if lost else Polygon()
    for y,name,where in (l.split('|') for l in FILL.splitlines()):
        if int(y)!=year:continue
        piece=hole.intersection(box(*at(where)));hole=hole.difference(piece)
        label=OWN.get(name) or (*KNOWN[name][:2],0);found[label].append(piece)
    areas,used=[],None
    for label in [*drawn,*sorted((l for l in found if l not in drawn),key=lambda l:sum(a.area for a in found[l]))]:
        shapes=drawn.get(label,[])+found.get(label,[])
        area=exact(unary_union([s.buffer(.004) for s in shapes]).buffer(0))
        if used:area=area.difference(used)
        used=unary_union([used,area]) if used else area
        areas.append([label,area])
    # Carry the neighbours out to sea and over the strip of land the general coast of the source leaves free.
    open_=unary_union([WINDOW.difference(land),land.boundary.simplify(.03).buffer(.16,quad_segs=1)]).difference(used)
    for reach in (.12,.4):
        for entry in areas:
            if entry[0] in drawn and entry[0][2]:continue
            gain=unary_union(parts(entry[1].buffer(reach,quad_segs=2).intersection(open_,grid_size=1e-6)))
            open_=unary_union(parts(open_.difference(gain,grid_size=1e-6)))
            entry[1]=entry[1].union(gain).buffer(.003,quad_segs=1).buffer(-.003,quad_segs=1)
    # Slits between the drawn borders and the rounder ones of the source.
    own=unary_union([a for l in drawn.values() for a in l]) if drawn else Polygon()
    if drawn:
        slit=own.buffer(.35).intersection(land).difference(unary_union([a for _,a in areas]))
        for entry in areas:
            if entry[0] in drawn:continue
            gain=entry[1].buffer(.35,quad_segs=2).intersection(slit);slit=slit.difference(gain)
            entry[1]=entry[1].union(gain).buffer(0)
    near=own.boundary.buffer(.01) if drawn else Polygon();shapely.prepare(near)
    net=shapely.union_all([exact(a.boundary) for _,a in areas],grid_size=1e-4)
    arcs=[l.simplify(.0015) if near.contains(l.interpolate(.5,normalized=True)) else calm(smooth(l)).simplify(LINE) for l in parts(linemerge(net),'LineString')]
    owners=[a for _,a in areas];shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(shapely.union_all(arcs,grid_size=1e-4)):
        spot=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(spot)),None)
        if owner is not None and cell.area>(.0008 if areas[owner][0][2] or areas[owner][0] in drawn else .004):cells[owner].append(cell)
    done,rows=[],[]
    for (label,_),c in zip(areas,cells):
        if not c:continue
        area=unary_union(c);close=area.buffer(.08)
        taken=collections.Counter(t for t,a in done if a.intersects(close))
        shade=min(range(3),key=lambda t:taken[t]);done.append((shade,area))
        en,de,kind=label
        shown=max(parts(area.intersection(land)),key=lambda p:p.area,default=None)
        if shown is None:continue
        if kind==9 or shown.area<.9 and not kind and label not in drawn:en=de=''
        spot=shapely.maximum_inscribed_circle(shown.simplify(.02 if shown.area<3 else .05),tolerance=.03).coords[0]
        # The Levant is drawn finer than the rest.
        levant=area.intersects(own) or kind
        rows.append([en,de,round(spot[0],2),round(spot[1],2),0 if kind==9 else kind,shade,rings(area,.002 if levant and area.area<30 else .03,1000,.0008 if kind else .012)])
    rows.sort(key=lambda r:r[4])
    names=[[en,de,*at(where)] for a,b,en,de,where in (l.split('|') for l in PROVINCES.splitlines()) if int(a)<=year<=int(b)]
    print(year,[r[0] for r in rows if r[0]],flush=True)
    return dict(year=year,first=first,last=last,realms=rows,provinces=names)

def save(name,data):
    out=root/'public/crusades';out.mkdir(exist_ok=True)
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(text+'\n')
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')

if __name__=='__main__':
    with ProcessPoolExecutor(4,initializer=empires.prepare) as pool:done=list(pool.map(period,PERIODS))
    empires.prepare()
    land=empires.LAND.intersection(WINDOW)
    towns=[]
    for row in TOWNS.splitlines():
        rank,en,de,later,spaeter,where,kind,since=row.split('|')
        towns.append([int(rank),*at(where),en,de,later,spaeter,kind,*([int(since)] if since else [])])
    save('map',dict(land=rings(land,.02,1000,.0015),**share(done),places=towns))
    save('detail',dict(land=rings(land,.0012,10000,.00001)))
