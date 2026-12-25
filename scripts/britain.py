#!/usr/bin/env python3
"""Build the map of Britain and Ireland in public/britain. Needs shapely, pyshp and NumPy.

Usage: python3 scripts/britain.py SOURCES
SOURCES holds
  g/                basemap_data_hires from PyPI, unpacked (GSHHG shorelines, LGPL), as for scripts/earth.py
  ohm-britain.geojson  borders of England, Scotland, Wales and Northern Ireland from OpenHistoricalMap (CC0), made by
                       "scripts/ohm.py SOURCES britain"
  forts.csv         hillforts after the Atlas of Hillforts, https://doi.org/10.5281/zenodo.23649936 (CC BY-SA 4.0)
  battlefields.json Registered Battlefields of Historic England as GeoJSON (Open Government Licence)
Places are in data/britain-places.txt. Borders, names of regions, walls and military roads are listed below by hand.
The other roads come from scripts/roads.py.

Borders cut the whole window including the sea, so that islands need no lists: each realm fills the cells
around its points, and the map draws these cells through the shape of the land.
"""
import csv,gzip,json,sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString,MultiPoint,Point,Polygon,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
window=box(-12,49.05,3,61.6)
def rows(text):return [r.split('|') for r in text.strip().splitlines() if r and r[0]!='#']
def at(text):return tuple(map(float,text.split(',')))
def line(text):return [at(p) for p in text.split()]

# Dividing lines. scotland, wales and ulster are modern borders. The lines _w, _e, _n and _s carry them on at sea.
# channel surrounds the Channel Islands. It divides in every period, but they only have a colour where a realm lists them.
borders='''
irishsea|-7.8,49 -7,50.6 -5.9,51.7 -5.6,52.4 -5.3,53.3 -5.25,54.2 -5.3,54.7 -5.75,55.12 -6,55.38 -6.7,55.52 -8,55.95 -12.5,56.3
scotland_w|-4.075,54.5 -4.3,54.55 -4.9,54.57 -5.4,54.55
scotland_e|-1.727,55.917 3.5,56.2
wales_n|-3.536,53.529 -4,53.7 -5.5,53.85
wales_s|-4.628,51.406 -6.6,51.4
ulster_e|-5.826,53.87 -5,53.95
ulster_n|-6.744,55.416 -6.85,55.8
channel|-3,49.15 -3,49.85 -1.9,49.85 -1.86,49.5 -1.9,49.15 -3,49.15
man|-5,54 -4.6,53.98 -4.2,54.2 -4.2,54.45 -4.6,54.5 -5,54.3 -5,54
isles|-12.5,60 -9,59.6 -6,58.8 -5.55,58.2 -5.92,57.7 -5.92,57.42 -5.745,57.31 -5.7,57.283 -5.655,57.245 -5.63,57.23 -5.72,57.13 -5.9,57.03 -6.03,56.83 -6.35,56.77 -6.32,56.68 -6.04,56.645 -5.93,56.57 -5.75,56.495 -5.62,56.46 -5.6,56.38 -5.72,56.22 -5.72,56.05 -5.65,55.95 -5.45,55.87
kintyre|-5.45,55.87 -5.38,55.85 -5.42,55.62 -5.45,55.4 -5.45,55.2 -5.45,54.9 -5.35,54.7
clyde|-5.45,55.87 -5.35,55.86 -5.28,55.89 -5.18,55.94 -5.04,55.91 -4.97,55.83 -4.96,55.7 -5,55.35 -5.15,55.1 -5.3,54.9 -5.45,54.8
orkney|-12.5,60 -9,59.6 -5,58.85 -3.3,58.72 -2.9,58.71 -2.4,58.75 3.5,59
caithness|-9,59.6 -5.1,58.75 -4.85,58.4 -4.75,58.1 -4.35,57.91 -3.95,57.86 -3.6,57.88 -3.2,57.95 3.5,58.3
forth|3.5,56.2 -2.5,56.12 -3,56.03 -3.4,56.005 -3.6,56.03 -3.95,56.13 -4.6,56.23
drumalban|-4.6,56.23 -4.75,56.45 -4.85,56.65 -5.3,56.82 -5.9,56.92 -6.5,56.9 -8,56.6 -12.5,56.6
alban|-4.6,56.23 -4.75,56 -4.9,55.9 -4.96,55.7 -5,55.35 -5.15,55.1 -5.45,54.8
strath700|-3.95,56.13 -3.6,55.85 -3.55,55.5 -3.9,55.35 -4.6,55.2 -5.5,54.95
lennox|-3.95,56.13 -4.6,56.23
strath900|-3.95,56.13 -3.5,55.7 -3.2,55.4 -2.88,55.18 -2.75,55.05
cumbria|-2.75,55.05 -2.55,54.92 -2.35,54.65 -2.7,54.5 -3.2,54.42 -3.7,54.38 -4.1,54.52 -5.5,54.52
humber|3.5,53.7 0.15,53.57 -0.3,53.7 -0.75,53.69 -1.2,53.5 -1.6,53.4 -2,53.45 -2.4,53.42 -2.95,53.33 -3.2,53.42 -3.6,53.62 -4.2,53.6
severn|-2.75,51.7 -2.75,51.55 -2.6,51.52 -2.3,51.55 -1.9,51.66 -1.3,51.66 -1.15,51.55 -0.95,51.5 -0.6,51.49 -0.3,51.46 0,51.49
thames|0,51.49 0.2,51.475 0.4,51.455 0.7,51.49 1.2,51.55 3.5,51.7
anglia|3.5,53.3 0.5,53.08 0.25,52.95 0.15,52.65 0.2,52.3 0.4,52.07
stour|0.4,52.07 0.75,51.97 1.05,51.95 1.3,51.935 3.5,51.9
lea|0.4,52.07 0.05,51.95 -0.02,51.7 0,51.49
kent|0.05,51.6 0.05,51.15 0.6,51.05 0.7,50.94 0.95,50.8 1.1,49
sussex|0.6,51.05 0.05,51.13 -0.7,51.07 -0.93,50.95 -0.93,50.7 -0.9,49
dumnonia|-3.3,51.6 -3.3,51.1 -3.1,50.9 -3,50.7 -3,49
guthrum|0,51.49 -0.02,51.7 -0.2,51.88 -0.42,51.9 -0.45,52.13 -0.85,52.05 -1.2,52.4 -1.7,52.63 -1.75,52.9 -1.9,53.2 -2.05,53.6
tees|3.5,54.8 -1.15,54.64 -1.9,54.55 -2.3,54.65 -2.35,54.2 -2.1,53.6 -2,53.45
march|-3.05,53.35 -3.15,52.95 -3.1,52.55 -3.35,52.2 -3.5,52 -4,51.85 -4.5,52 -4.68,52.13 -5.7,52.3
lordship|-9.5,49 -9,51.9 -8.6,52.4 -7.9,52.9 -7.6,53.5 -7.2,54 -6.5,54.1 -6.6,54.4 -6.4,54.7 -6.6,55 -6.9,55.2 -6.7,55.52
pale|-5,54.15 -6.3,54.05 -6.75,53.85 -6.95,53.65 -6.8,53.3 -6.6,53.15 -6.3,53.2 -5,53.15
dublin|-5.2,53.65 -6.3,53.62 -6.5,53.4 -6.4,53.2 -6,52.95 -5.4,52.9
wall|-3.4,54.9 -3.214,54.953 -3.05,54.92 -2.93,54.905 -2.76,54.96 -2.602,54.99 -2.52,54.985 -2.46,54.995 -2.331,55.013 -2.22,55.034 -2.139,55.026 -2.01,55.01 -1.83,55 -1.66,54.978 -1.61,54.969 -1.532,54.988 -1.3,55.02 3.5,55.1
wall_w|-3.4,54.9 -4.2,54.62 -4.9,54.57 -5.4,54.55'''
# First and last year, name, the lines used, then the realms: name, colour, label position, room in degrees,
# and further points in cells that belong to it. A realm without points holds the cell of its label.
# A line with ~ divides nothing: it is a border between countries of one state.
periods='''
# -9000 42|Before the Romans|Vor den Römern|
# 43 409|Roman Britain|Römisches Britannien|irishsea wall wall_w
Britannia||0|-1.6,52.6|4|
Caledonia|Kaledonien|1|-4,57|2.6|
Hibernia||3|-8,53.2|2.6|
# 410 792|Early kingdoms|Frühe Königreiche|irishsea forth drumalban alban strath700 humber severn thames anglia stour lea kent sussex dumnonia wales_n wales_s wales man
Picts|Pikten|1|-3.7,57.3|2.6|
Dál Riata||2|-5.4,56.2|1.6|
Strathclyde||4|-4.4,55.6|1.4|
Northumbria||0|-1.9,54.7|2.4|
Mercia|Mercien|3|-1.7,52.7|2.2|
East Anglia|Ostanglien|5|0.95,52.5|1.4|
Essex||4|0.5,51.8|.9|
Kent||2|0.75,51.25|.9|
Sussex||1|-0.3,50.95|.9|
Wessex||5|-1.9,51.1|1.8|
Dumnonia||4|-4,50.6|1.6|
Welsh kingdoms|Walisische Reiche|1|-3.7,52.4|1.4|
Irish kingdoms|Irische Königreiche|0|-8,53.2|2.6|
Man||4|-4.6,54.25|.5|
# 793 926|Vikings and Alfred|Wikinger und Alfred|irishsea isles kintyre caithness forth alban strath900 scotland_w scotland humber severn thames guthrum tees dublin wales_n wales_s wales man
Alba||1|-3.8,56.9|2.2|
Norse Hebrides|Nordische Hebriden|2|-6.9,57.3|1.8|
Norse earldom of Orkney|Nordisches Jarltum Orkney|2|-3.6,58.75|2.4|
Strathclyde||4|-4.2,55.5|1.4|
Northumbria (Bamburgh)||0|-1.9,55.1|1.9|
Kingdom of York|Königreich York|2|-1.1,54.1|1.6|
Danelaw||2|0.2,52.7|2.2|
English Mercia|Englisches Mercien|3|-2.2,52.5|1.6|
Wessex||5|-1.9,51.1|2.4|
Welsh kingdoms|Walisische Reiche|1|-3.7,52.4|1.4|
Irish kingdoms|Irische Königreiche|0|-8,53.2|2.6|
Dublin||2|-6.3,53.35|.8|
Man||2|-4.6,54.25|.5|
# 927 1065|England and Alba|England und Alba|irishsea isles kintyre caithness lennox alban strath900 cumbria scotland scotland_e dublin wales_n wales_s wales man
Kingdom of England|Königreich England|0|-1.4,52.6|3.6|
Alba (Scotland)|Alba (Schottland)|1|-3.6,56.9|2.4|
Cumbria (Strathclyde)||4|-4,55.4|1.9|-2.94,54.77
Kingdom of the Isles|Königreich der Inseln|2|-6.9,57.3|1.8|-4.55,54.25
Earldom of Orkney|Jarltum Orkney|3|-3.6,58.75|2|
Welsh kingdoms|Walisische Reiche|5|-3.7,52.4|1.4|
Irish kingdoms|Irische Königreiche|1|-8,53.2|2.6|
Dublin||2|-6.3,53.35|.8|
# 1066 1285|Normans and Scottish kings|Normannen und schottische Könige|irishsea isles clyde orkney scotland_w scotland_e scotland march lordship wales_n wales_s wales man
England||0|-1.4,52.6|3.4|
Scotland|Schottland|1|-3.9,56.7|2.4|
Kingdom of the Isles|Königreich der Inseln|2|-6.9,57.3|1.8|-4.55,54.25
Orkney and Shetland (Norway)|Orkney und Shetland (Norwegen)|3|-2.4,59.5|2.4|
Welsh princes|Walisische Fürsten|5|-3.85,52.7|1.3|
Marcher lords|Marcher Lords|4|-3.4,51.75|1.2|-2.99,53.04 -3.14,52.81 -3.07,52.7 -3.11,52.56 -3.06,52.52 -3.19,52.45
Lordship of Ireland|Lordschaft Irland|0|-6.9,52.8|1.7|
Irish kings|Irische Könige|1|-8.8,53.5|1.7|
# 1286 1370|Wars of Independence|Unabhängigkeitskriege|irishsea orkney scotland_w scotland_e scotland lordship wales_n wales_s wales man
England||0|-1.4,52.6|3.4|
Wales||4|-3.7,52.4|1.3|
Scotland|Schottland|1|-4.1,56.8|2.6|
Orkney and Shetland (Norway)|Orkney und Shetland (Norwegen)|3|-2.4,59.5|2.4|
Lordship of Ireland|Lordschaft Irland|0|-6.9,52.8|1.7|
Irish kings|Irische Könige|5|-8.8,53.5|1.7|
Man||2|-4.6,54.25|.5|
Channel Islands|Kanalinseln|2|-2.45,49.58|1.1|
# 1371 1502|Stewarts and the Roses|Stewarts und Rosenkriege|irishsea isles kintyre orkney scotland_w scotland_e scotland pale wales_n wales_s wales man
England||0|-1.4,52.6|3.4|
Wales||4|-3.7,52.4|1.3|
Scotland|Schottland|1|-3.9,56.8|2.4|
Lordship of the Isles (to 1493)|Herrschaft der Inseln (bis 1493)|2|-6.9,57.1|2|
Orkney and Shetland (Norway to 1468–69)|Orkney und Shetland (norwegisch bis 1468–69)|3|-2.4,59.5|2.6|
English Pale|Englischer Pale|0|-6.45,53.5|.9|
Irish and Anglo-Irish lords|Irische und anglo-irische Herren|5|-8.2,53.1|2.3|
Man||4|-4.6,54.25|.5|
Channel Islands|Kanalinseln|4|-2.45,49.58|1.1|
# 1503 1602|Tudors and Reformation|Tudors und Reformation|irishsea scotland_w scotland_e scotland wales_n wales_s wales man
Kingdom of England|Königreich England|0|-1.4,52.6|3.4|
Wales||0|-3.7,52.4|1.3|
Kingdom of Scotland|Königreich Schottland|1|-4.1,56.8|2.8|
Kingdom of Ireland (from 1541)|Königreich Irland (ab 1541)|5|-8,53.2|2.6|
Man||4|-4.6,54.25|.5|
Channel Islands|Kanalinseln|4|-2.45,49.58|1.1|
# 1603 1706|Union of the Crowns|Union der Kronen|irishsea scotland_w scotland_e scotland man
England and Wales|England und Wales|0|-1.8,52.6|3.6|
Scotland|Schottland|1|-4.1,56.8|2.8|
Ireland|Irland|5|-8,53.2|2.6|
Man||4|-4.6,54.25|.5|
Channel Islands|Kanalinseln|4|-2.45,49.58|1.1|
# 1707 1800|Great Britain|Großbritannien|irishsea man ~scotland ~wales
Great Britain|Großbritannien|0|-2.6,54.3|3|
Kingdom of Ireland|Königreich Irland|5|-8,53.2|2.6|
Man||4|-4.6,54.25|.5|
Channel Islands|Kanalinseln|4|-2.45,49.58|1.1|
# 1801 1921|United Kingdom|Vereinigtes Königreich|irishsea man ~scotland ~wales
United Kingdom|Vereinigtes Königreich|0|-2.6,54.3|3|-8,53.2
Man||4|-4.6,54.25|.5|
Channel Islands|Kanalinseln|4|-2.45,49.58|1.1|
# 1922 2100|Since Irish independence|Seit der Unabhängigkeit Irlands|irishsea scotland_w scotland_e scotland wales_n wales_s wales ulster_n ulster_e ulster man
England||0|-1.4,52.6|3.4|
Scotland|Schottland|1|-4.1,56.8|2.8|
Wales||4|-3.7,52.4|1.3|
Northern Ireland|Nordirland|3|-6.8,54.65|1.3|
Ireland|Irland|5|-8,53|2.6|
Man||2|-4.6,54.25|.5|
Channel Islands|Kanalinseln|2|-2.45,49.58|1.1|'''
# First and last year, name, position, room in degrees. Tribes, provinces, regions and clans.
regions='''
-9000 1000|Wiltshire chalk|Kreideland von Wiltshire|-1.95,51.3|.9
-200 409|Catuvellauni||-0.4,51.95|.9
-200 409|Trinovantes||0.65,51.95|.8
-200 409|Iceni||1,52.65|.9
-200 409|Cantiaci||0.8,51.2|.7
-200 409|Atrebates||-1.2,51.3|.8
-200 409|Durotriges||-2.3,50.85|.8
-200 409|Dumnonii||-4,50.75|1.1
-200 409|Dobunni||-2.1,51.8|.8
-200 409|Corieltavi||-0.8,52.9|.9
-200 409|Cornovii||-2.75,52.8|.8
-200 409|Silures||-3.3,51.8|.8
-200 409|Demetae||-4.5,51.95|.8
-200 409|Ordovices||-3.6,52.65|.9
-200 409|Brigantes||-1.9,54.1|1.7
-200 409|Parisi||-0.5,53.95|.7
-200 409|Votadini||-2.3,55.7|1
-200 409|Selgovae||-3.1,55.4|.9
-200 409|Novantae||-4.3,55|.9
-200 409|Damnonii||-4.2,55.8|.9
-200 409|Venicones||-3.1,56.35|.8
-200 409|Taexali||-2.5,57.25|.9
-200 409|Vacomagi||-3.5,57.3|.8
-200 409|Epidii||-5.45,55.9|.6
500 1000|Fortriu||-3.7,57.5|1
500 1000|Fife||-3,56.25|.7
500 1000|Gwynedd||-3.95,52.95|.9
500 1000|Powys||-3.2,52.6|.8
500 1000|Dyfed||-4.6,51.9|.8
500 900|Bernicia|Bernizien|-1.95,55.4|.8
500 900|Deira||-0.8,54.1|.8
500 900|Lindsey||-0.3,53.35|.7
500 1200|Ulaid||-6.1,54.45|.8
500 1500|Connacht||-8.9,53.7|1.2
500 1500|Munster||-8.8,52.2|1.4
500 1500|Leinster||-6.8,52.85|1
500 1500|Ulster||-7.1,54.7|1.1
500 1100|Mide||-7.3,53.5|.9
900 1600|Moray||-3.6,57.45|1.1
900 1700|Galloway||-4.4,55|1
900 1700|Lothian||-2.9,55.85|1
900 1700|Buchan||-2.2,57.5|.8
900 1700|Mar||-2.9,57.2|.7
900 1700|Angus||-2.9,56.7|.8
900 1700|Atholl||-3.85,56.75|.8
900 1700|Argyll||-5.2,56.25|.9
900 1700|Lennox||-4.5,56.1|.7
900 1700|Ross||-4.6,57.7|1
900 1700|Sutherland||-4.4,58.15|1
900 1700|Caithness||-3.5,58.4|.8
900 1700|Badenoch||-4.1,57.02|.8
900 1700|Lochaber||-5,56.95|.8
900 1700|Strathearn||-3.9,56.35|.7
900 1700|Annandale||-3.4,55.2|.6
900 1700|Teviotdale||-2.75,55.4|.7
900 1700|Skye||-6.25,57.35|.6
900 1700|Lewis||-6.65,58.2|.6
1066 1700|Northumberland||-2,55.25|.9
1066 1700|Yorkshire||-1.3,54.05|1.3
1066 1700|Norfolk||0.9,52.7|.9
1066 1700|Suffolk||1,52.2|.8
1066 1700|Devon||-3.8,50.85|1
1066 1700|Cornwall||-4.8,50.4|1
1066 1700|Lancashire||-2.6,53.85|.8
1066 1700|Cumberland||-3.1,54.7|.8
1066 1700|Lincolnshire||-0.3,53.2|.9
1500 1800|Mackay||-4.5,58.35|.7
1500 1800|MacLeod||-6.45,57.4|.6
1500 1800|MacKenzie||-5.1,57.65|.8
1500 1800|MacDonald of Sleat|MacDonald von Sleat|-6.25,57.6|.6
1500 1800|MacDonald of Clanranald|MacDonald von Clanranald|-5.65,56.88|.7
1500 1800|MacDonell of Glengarry|MacDonell von Glengarry|-5.3,57.05|.7
1500 1800|Fraser of Lovat|Fraser von Lovat|-4.65,57.4|.6
1500 1800|Cameron||-5.15,56.9|.6
1500 1800|Macpherson||-4.25,57|.6
1500 1800|Mackintosh||-4.1,57.33|.6
1500 1800|Grant||-3.6,57.35|.5
1500 1800|Gordon||-2.8,57.42|.7
1500 1800|Campbell||-5.05,56.3|.8
1500 1800|MacLean||-5.95,56.45|.6
1500 1800|Stewart of Appin|Stewart von Appin|-5.25,56.6|.5
1500 1800|MacGregor||-4.6,56.35|.6
1500 1800|Robertson||-4.1,56.72|.5
1500 1800|Murray||-3.75,56.62|.6
1500 1800|Munro||-4.35,57.72|.4
1500 1800|MacNeil||-7.45,57|.4
1500 1700|Douglas||-3.7,55.5|.6
1500 1700|Scott||-3,55.35|.5
1500 1700|Kerr||-2.6,55.5|.4
1500 1700|Armstrong||-2.9,55.18|.5
1707 1921|England||-1.4,52.6|2.6
1707 1921|Scotland|Schottland|-4.1,56.9|2.4
1707 1921|Wales||-3.7,52.4|1.2
1801 1921|Ireland|Irland|-7.8,53.3|2.2
1760 1980|Black Country||-2.1,52.5|.5
1760 1980|South Wales coalfield|Kohlerevier Südwales|-3.4,51.7|.8
1760 1980|Potteries||-2.18,53.02|.4
1760 1980|Clydeside||-4.35,55.88|.5'''
# Kind (w wall, d dyke, m military road), first and last year on the map, name, course.
works='''
w 122 1000|Hadrian's Wall|Hadrianswall|-3.217,54.953 -3.212,54.954 -3.201,54.949 -3.187,54.949 -3.181,54.941 -3.163,54.938 -3.158,54.929 -3.064,54.922 -3.019,54.924 -3.013,54.922 -3.009,54.916 -2.988,54.912 -2.978,54.902 -2.959,54.899 -2.942,54.902 -2.916,54.918 -2.894,54.926 -2.88,54.934 -2.799,54.948 -2.767,54.967 -2.747,54.972 -2.672,54.974 -2.633,54.984 -2.588,54.992 -2.573,54.989 -2.519,54.987 -2.49,54.996 -2.461,54.996 -2.451,54.993 -2.428,54.996 -2.406,55.002 -2.387,55.001 -2.358,55.006 -2.353,55.01 -2.329,55.014 -2.317,55.019 -2.315,55.024 -2.312,55.025 -2.195,55.039 -2.105,55.02 -2.072,55.019 -2.007,55.011 -1.981,55.013 -1.908,55.009 -1.881,55.009 -1.786,54.996 -1.748,54.996 -1.665,54.978 -1.61,54.969 -1.596,54.974 -1.533,54.988 -1.527,54.986
w 142 1000|Antonine Wall|Antoninuswall|-3.56,56.009 -3.7,56.002 -3.784,55.998 -3.857,55.998 -3.95,55.98 -4.03,55.969 -4.073,55.961 -4.157,55.94 -4.255,55.913 -4.314,55.919 -4.41,55.922 -4.46,55.924
d 784 1300|Offa's Dyke|Offa's Dyke|-3.1,53.1 -3.05,52.98 -3.09,52.93 -3.07,52.78 -3.13,52.56 -3.05,52.345 -3.03,52.2 -2.87,52.1
d 784 1300|Offa's Dyke|Offa's Dyke|-2.71,51.83 -2.67,51.72 -2.66,51.63
m 1730 1850|Wade's road|Wades Straße|-3.589,56.565 -3.73,56.704 -3.846,56.766 -3.98,56.8 -4.19,56.86 -4.24,56.94 -4.06,57.075 -3.85,57.19 -3.83,57.28 -4.03,57.37 -4.225,57.478
m 1726 1850|Great Glen road|Straße im Great Glen|-5.107,56.818 -4.95,56.89 -4.86,57 -4.679,57.144 -4.49,57.25 -4.36,57.37 -4.225,57.478
m 1731 1850|Corrieyairack Pass|Corrieyairack-Pass|-4.679,57.144 -4.64,57.08 -4.6,57.045 -4.45,57.01 -4.3,57.01 -4.24,56.94
m 1730 1850|Wade's road|Wades Straße|-3.838,56.373 -3.8,56.46 -3.866,56.621 -3.95,56.7 -4.05,56.77 -4.12,56.82
m 1752 1850|Military road|Militärstraße|-3.936,56.118 -4.21,56.243 -4.23,56.35 -4.32,56.39 -4.62,56.43 -4.71,56.44 -4.76,56.54 -4.84,56.6 -5.05,56.68 -4.97,56.715 -5.107,56.818
m 1746 1850|Military road|Militärstraße|-4.57,55.945 -4.61,56 -4.69,56.1 -4.8,56.2 -4.82,56.23 -5.073,56.231 -5.03,56.4 -4.71,56.44
m 1757 1850|Military road|Militärstraße|-3.337,56.592 -3.42,56.87 -3.4,57.006 -3.25,57.18 -3.6,57.33 -3.8,57.45 -4.07,57.584'''

def parts(g,kind):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y];x,y=a,b
    return out

folder=source/'g/mpl_toolkits/basemap_data'
raw=np.memmap(folder/'gshhs_f.dat','<f4','r').reshape(-1,2)
land=[]
for text in open(folder/'gshhsmeta_f.dat'):
    kind,_,count,south,north,start,*_=text.split()
    if kind!='1' or float(north)<49.1 or float(south)>61.2:continue
    points=np.array(raw[int(start)//8:int(start)//8+int(count)])
    if points[:,0].min()>180:points[:,0]-=360
    # South of Cornwall only the Channel Islands.
    if float(north)<49.8 and not -2.8<points[:,0].mean()<-1.9:continue
    if points[:,0].min()>-11 and points[:,0].max()<2:land.append(Polygon(points).buffer(0))
land=sorted((p for g in land for p in parts(g,'Polygon')),key=lambda p:-p.area)
whole=unary_union(land);shapely.prepare(whole)
def outline(tolerance,unit,least):
    return [ring for p in land if p.area>least for q in parts(p.simplify(tolerance),'Polygon') if len(ring:=pack(q.exterior.coords,unit))>6]

lines={name:line(course) for name,course in rows(borders)}
# The modern borders from one end at sea to the other, with their courses beyond it.
modern={f['properties']['name']:shape(f['geometry']) for f in json.load(open(source/'ohm-britain.geojson'))['features']}
for name,ends in dict(scotland=('scotland_w','scotland_e'),wales=('wales_s','wales_n'),ulster=('ulster_e','ulster_n')).items():
    first,last=lines[ends[0]][0],lines[ends[1]][0]
    near=lambda p,q:np.hypot(p[0]-q[0],p[1]-q[1])
    pieces=[list(l.simplify(.0002).coords) for l in parts(linemerge(modern[name]),'LineString')]
    course=[first]
    while pieces:
        n=min(range(len(pieces)),key=lambda n:min(near(course[-1],pieces[n][0]),near(course[-1],pieces[n][-1])))
        piece=pieces.pop(n)
        if near(course[-1],piece[-1])<near(course[-1],piece[0]):piece.reverse()
        course+=piece
    lines[name]=[*course,last]
rough={name:list(LineString(course).simplify(.0015).coords) for name,course in lines.items()}

plain=whole.simplify(.001);shore=plain.buffer(.01)
def cut(block,lines,unit,say=False):
    """The cells and borders of a period."""
    head,*realms=block.splitlines()
    en,names=head.split('|')[1],[n for n in head.split('|')[3].split()]
    used=[lines[n] for n in ['channel',*names] if n in lines]
    inner=[lines[n[1:]] for n in names if n[0]=='~']
    cells=list(polygonize(unary_union([window.boundary,*(LineString(l).intersection(window) for l in used)]))) if realms else []
    owner={}
    for r in rows('\n'.join(realms)):
        for n in [i for i,c in enumerate(cells) for p in [r[3],*r[5].split()] if c.contains(Point(at(p)))]:
            if say and n in owner:print(en,r[0],'shares a cell with',owner[n])
            owner[n]=r[0]
    for n,c in enumerate(cells):
        if not say or n in owner:continue
        rest=c.intersection(plain)
        # In early periods other maps show the Channel Islands.
        if rest.area>.0005 and rest.bounds[3]>49.8:print(en,'no realm at',[round(v,2) for v in rest.representative_point().coords[0]],round(rest.area,3))
    def drawn(courses):
        shown=unary_union([LineString(l) for l in courses]).intersection(shore)
        return [pack(l.coords,unit) for l in parts(linemerge(shown) if shown.geom_type=='MultiLineString' else shown,'LineString') if l.length>.02]
    realm={r[0]:[pack(ring.coords,unit) for n in owner if owner[n]==r[0] for ring in (cells[n].exterior,*cells[n].interiors)] for r in rows('\n'.join(realms))}
    return realm,drawn([l for l in used if l is not lines['channel']]),drawn(inner)
eras,close=[],[]
for block in periods.strip().removeprefix('# ').split('\n# '):
    head,*realms=block.splitlines()
    span,en,de,_=head.split('|')
    cells,border,inner=cut(block,rough,1000,True)
    eras.append({'years':[int(y) for y in span.split()],'name':[en,de],'borders':border,'inner':inner,
        'realms':[[name,german or name,*at(where),int(tint),float(room),cells[name]] for name,german,tint,where,room,_ in rows('\n'.join(realms))]})
    # Close views have the full course of the borders.
    cells,border,inner=cut(block,lines,10000)
    close.append({'borders':border,'inner':inner,'realms':list(cells.values())})
eras[0]['years'][0]=-9000

# What the maps of the continent leave to this map, a little out to sea so that no strip of theirs remains at the coast.
reach=[pack(p.exterior.coords,1000) for p in parts(plain.simplify(.005).buffer(.1).simplify(.015),'Polygon')]

places=[]
for head,en,de,where in rows((root/'data/britain-places.txt').read_text()):
    kind,first,*last=head.split()
    places.append([kind[0],int(kind[1]),*at(where),en,de or en,int(first),int(last[0]) if last else 3000])
    if whole.distance(Point(at(where)))>.01:print('off the land:',en)
places.sort(key=lambda p:p[1])
spots=MultiPoint([(p[2],p[3]) for p in places])

forts=[]
for r in csv.DictReader(open(source/'forts.csv')):
    where=float(r['lon']),float(r['lat'])
    forts.append([float(r['pageviews_en_2016_2025'] or 0),*where,r['name'].split(',')[0].split(' (')[0].strip()])
forts.sort(key=lambda f:-f[0])
# Names for those that many people look up, unless the site is already on the map.
named=[[round(x,4),round(y,4),name if n<420 and spots.distance(Point(x,y))>.02 else 0] for n,(_,x,y,name) in enumerate(forts)]
fields={}
for f in json.load(open(source/'battlefields.json'))['features']:
    name=f['properties']['Name'].replace('The Site of The ','').replace(',','')
    if 'Powick' in name:name='Battle of Worcester 1651'
    if 'Winwick' in name:name='Battle of Winwick 1648'
    if 'Lostwithiel' in name:name='Battle of Lostwithiel 1644'
    fields.setdefault(name.split(' (')[0]+' '+name[-4:] if ' (' in name else name,[]).append(shape(f['geometry']).buffer(0))
battles=[]
for name,shapes in sorted(fields.items(),key=lambda f:f[0][-4:]):
    title,year=name.rsplit(' ',1)
    area=unary_union(shapes).simplify(.0002)
    middle=max(parts(area,'Polygon'),key=lambda p:p.area).representative_point()
    battles.append([int(year),title,round(middle.x,4),round(middle.y,4),[pack(p.exterior.coords,10000) for p in parts(area,'Polygon')]])

out=root/'public/britain'
out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
save('map.json',{'land':outline(.006,1000,.0004),'periods':eras,'places':places,
    'reach':reach,'regions':[[*map(int,span.split()),en,de or en,*at(where),float(room)] for span,en,de,where,room in rows(regions)],
    'works':[[head[0],*map(int,head.split()[1:]),en,de,pack(line(course),1000)] for head,en,de,course in rows(works)]})
save('detail.json',{'land':outline(.0002,10000,0),'periods':close,'forts':named,'battles':battles})
