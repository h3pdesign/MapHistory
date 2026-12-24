"""Build the map of Dutch history: python3 scripts/netherlands.py FOLDER

FOLDER holds these files, all open data:
  g/                      wheel basemap-data-hires from PyPI, unpacked: GSHHG shorelines (LGPL)
  NLD-ADM1, NLD-ADM2, BEL-ADM3, BEL-ADM4, LUX-ADM1, FRA-ADM3, DEU-ADM2 .geojson   districts from geoBoundaries (CC BY 4.0 or open)
  nodes.csv, water-1500.geojson   towns, and water about 1500, of Viabundus 2.1, zenodo.org/records/25012263 (CC BY 4.0)
  Core_area.gpkg          coast of about 100 CE by M. R. Groenhuijzen, zenodo.org/records/25073721 (CC BY 4.0)
  ov-water.parquet        rivers, canals and lakes of Overture Maps, 2.3 to 8° E, 49.3 to 53.8° N (OpenStreetMap, ODbL)
  m_*.json                windmills, terps, castles, monasteries, forts, barrows and megalithic tombs from Wikidata (CC0): i, iLabel, at, y
Needs shapely 2.1, geopandas and pyarrow.

The lands are put together from the municipalities of today, so a border follows the nearest municipal
border, not a survey of its time. TERRITORY says who held which part and when; in the Dutch Revolt it
follows the towns that ruled a district. Old water and old land come from the two reconstructions;
POLDERS says when a part of the water of 1500 was drained. Writes map.json, detail.json and
monuments.json to public/netherlands, which src/kingdomMap.js draws.
"""
import csv
import gzip
import html
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import geopandas
import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
from realms import pack

source = Path(sys.argv[1])
out = root / 'public/netherlands'
out.mkdir(exist_ok=True)
csv.field_size_limit(10 ** 9)

# The Rhine of Roman times, by hand from the coast at Katwijk by Leiden, Woerden, Utrecht and Arnhem to Lobith.
RHINE = [(4.2, 52.24), (4.39, 52.21), (4.5, 52.165), (4.66, 52.13), (4.884, 52.088), (5.12, 52.093), (5.24, 52.03), (5.35, 51.975), (5.57, 51.955), (5.9, 51.975), (5.98, 51.93), (6.1, 51.87), (6.3, 51.83)]
# Units and the municipalities in them. Those not named go by province, see collect.
DUTCH = dict(
    WF='Hoorn|Medemblik|Enkhuizen|Drechterland|Stede Broec|Opmeer|Koggenland|Hollands Kroon|Schagen|Den Helder|Dijk en Waard', FV='Almere|Zeewolde|Lelystad|Dronten', NP='Noordoostpolder|Urk',
    ZU='Aalten|Berkelland|Bronckhorst|Doesburg|Doetinchem|Duiven|Lochem|Montferland|Oost Gelre|Oude IJsselstreek|Westervoort|Winterswijk|Zevenaar|Zutphen',
    TW='Almelo|Borne|Dinkelland|Enschede|Haaksbergen|Hengelo (O)|Hof van Twente|Losser|Oldenzaal|Rijssen-Holten|Tubbergen|Twenterand|Wierden',
    ZF='Sluis|Terneuzen|Hulst', HS='Altena|Vijfheerenlanden|Geertruidenberg', PG='Bergen (L)|Gennep|Horst aan de Maas|Venray|Peel en Maas|Mook en Middelaar', VE='Venlo|Beesel',
    RO='Roermond|Echt-Susteren|Leudal|Maasgouw|Roerdalen|Weert|Nederweert')
PROVINCES = {'Friesland': 'FR', 'Fryslân': 'FR', 'Groningen': 'GR', 'Drenthe': 'DR', 'Overijssel': 'SA', 'Zeeland': 'ZE', 'Noord-Brabant': 'NB', 'Limburg': 'LS', 'Flevoland': 'FV'}
BELGIAN = dict(FL='Alost|Audenarde|Bruges|Courtrai|Dixmude|Eeklo|Furnes|Gand|Mouscron|Ostende|Roulers|Saint-Nicolas|Termonde|Tielt|Ypres', BR='Anvers|Bruxelles-Capitale|Hal-Vilvorde|Louvain|Malines|Nivelles|Turnhout',
               HA='Ath|Charleroi|Mons|Soignies|Thuin', TO='Tournai', NA='Namur', LG='Dinant|Philippeville|Hasselt|Huy|Liège|Maaseik|Tongres|Waremme', LW='Arlon|Bastogne|Marche-en-Famenne|Neufchâteau|Virton')
VERVIERS = dict(LG='Spa|Theux|Verviers|Pepinster|Jalhay|Olne', ST='Stavelot|Trois-Ponts|Lierneux|Stoumont', ML='Malmedy|Waimes', EU='Eupen|Raeren|Lontzen|Kelmis', SV='Sankt Vith|Burg-Reuland|Büllingen|Bullange|Amel|Bütgenbach')
FRENCH = dict(AR='Arras|Béthune|Lens|Saint-Omer', FF='Lille|Dunkerque|Douai', CB='Cambrai', VA='Valenciennes|Avesnes-sur-Helpe')

LOWER = 'HN HS WF ZE UN US GN GB ZU SA TW DR'
SOUTH = 'ZF BW BO VE RO PG LS FL BR HA TO NA LG LB LW LU ST ML EU SV'
KINGDOM = 'HN HS WF ZE UN US GN GB ZU SA TW DR FR GR BW BO ZF LS FV NP'
# First and last year, status, units, name in English and German, place of the name.
TERRITORY = [
    (-12, 400, 'r', f'HS US GB ZE {SOUTH} AR FF CB VA', 'Roman Empire', 'Römisches Reich', 5.0, 51.1), (-12, 400, 'f', 'FR GR HN WF', 'Frisii', 'Friesen', 5.95, 53.12),
    (510, 843, 'e', f'BW BO {SOUTH} AR FF CB VA'.replace('ZF ', ''), 'Frankish kingdom', 'Frankenreich', 4.9, 50.75),
    (650, 718, 'f', 'FR GR HN HS WF ZE ZF UN US GB', 'Frisia', 'Friesland', 5.0, 52.4), (719, 733, 'f', 'FR GR', 'Frisia', 'Friesland', 5.95, 53.12), (734, 784, 'f', 'GR', 'Frisia', 'Friesland', 6.7, 53.25),
    (719, 843, 'e', 'HN HS WF ZE ZF UN US GB', '', '', 0, 0), (734, 843, 'e', 'FR', '', '', 0, 0), (785, 843, 'e', 'GR GN ZU SA TW DR', '', '', 0, 0),
    (844, 925, 'e', f'{LOWER} FR GR BW BO VE RO PG LS BR HA NA LG LB LW LU ST ML EU SV CB VA', 'Lotharingia', 'Lotharingien', 5.3, 51.3), (844, 862, 'e', 'ZF FL FF AR TO', '', '', 0, 0),
    (863, 1383, 'l', 'FL ZF FF', 'Flanders', 'Flandern', 3.35, 51.02), (863, 1190, 'l', 'AR TO', '', '', 0, 0), (1237, 1383, 'l', 'AR', 'Artois', 'Artois', 2.6, 50.45),
    (926, 1099, 'l', f'{LOWER} BW BO VE RO PG LS BR HA NA LG LB LW LU ST ML EU SV CB VA', 'Lower Lotharingia', 'Niederlothringen', 5.2, 51.3),
    (926, 1497, 'f', 'FR', 'Frisia', 'Friesland', 5.8, 53.1), (926, 1535, 'f', 'GR', 'Groningen', 'Groningen', 6.7, 53.25), (926, 1288, 'f', 'WF', 'West Frisia', 'Westfriesland', 4.95, 52.74),
    # Principalities
    (1100, 1432, 'l', 'HN HS', 'Holland', 'Holland', 4.65, 52.2), (1289, 1432, 'l', 'WF', '', '', 0, 0), (1100, 1432, 'l', 'ZE', 'Zeeland', 'Seeland', 3.85, 51.52), (1100, 1432, 'l', 'HA VA', 'Hainaut', 'Hennegau', 3.9, 50.4),
    (1100, 1527, 'b', 'UN US', 'Utrecht', 'Utrecht', 5.2, 52.1), (1100, 1527, 'b', 'SA TW', 'Oversticht', 'Oberstift', 6.4, 52.45), (1100, 1535, 'b', 'DR', 'Drenthe', 'Drenthe', 6.6, 52.87),
    (1100, 1472, 'l', 'GN GB ZU VE RO PG', 'Guelders', 'Geldern', 5.85, 52.1), (1477, 1542, 'l', 'GN GB ZU VE RO PG', 'Guelders', 'Geldern', 5.85, 52.1),
    (1100, 1429, 'l', 'BR BW BO', 'Brabant', 'Brabant', 4.85, 51.2), (1100, 1429, 'l', 'LB LS EU', 'Limburg', 'Limburg', 5.9, 50.72), (1100, 1428, 'l', 'NA', 'Namur', 'Namur', 4.8, 50.45),
    (1100, 1442, 'l', 'LW LU SV', 'Luxembourg', 'Luxemburg', 5.8, 49.9), (1100, 1542, 'b', 'CB', 'Cambrai', 'Cambrai', 3.3, 50.12), (1100, 1794, 'b', 'LG', 'Liège', 'Lüttich', 5.3, 50.55), (1100, 1794, 'b', 'ST ML', 'Stavelot', 'Stablo', 5.93, 50.35),
    (1498, 1523, 'l', 'FR', 'Friesland under Saxony', 'Friesland unter Sachsen', 5.8, 53.1),
    # Dukes of Burgundy
    (1384, 1476, 'd', 'FL ZF FF', 'Flanders', 'Flandern', 3.35, 51.02), (1384, 1476, 'd', 'AR', 'Artois', 'Artois', 2.6, 50.45), (1430, 1476, 'd', 'BR BW BO', 'Brabant', 'Brabant', 4.85, 51.2), (1430, 1476, 'd', 'LB LS EU', 'Limburg', 'Limburg', 5.9, 50.72),
    (1429, 1476, 'd', 'NA', 'Namur', 'Namur', 4.8, 50.45), (1433, 1476, 'd', 'HN HS WF', 'Holland', 'Holland', 4.65, 52.2), (1433, 1476, 'd', 'ZE', 'Zeeland', 'Seeland', 3.85, 51.52), (1433, 1476, 'd', 'HA VA', 'Hainaut', 'Hennegau', 3.9, 50.4),
    (1443, 1476, 'd', 'LW LU SV', 'Luxembourg', 'Luxemburg', 5.8, 49.9), (1473, 1476, 'd', 'GN GB ZU VE RO PG', 'Guelders', 'Geldern', 5.85, 52.1),
    # Habsburgs, to the abdication of Charles V
    (1477, 1555, 'a', 'FL ZF FF', 'Flanders', 'Flandern', 3.35, 51.02), (1493, 1555, 'a', 'AR', 'Artois', 'Artois', 2.6, 50.45), (1521, 1555, 'a', 'TO', '', '', 0, 0), (1477, 1555, 'a', 'BR BW BO', 'Brabant', 'Brabant', 4.85, 51.2),
    (1477, 1555, 'a', 'LB LS EU', 'Limburg', 'Limburg', 5.9, 50.72), (1477, 1555, 'a', 'NA', 'Namur', 'Namur', 4.8, 50.45), (1477, 1555, 'a', 'HN HS WF', 'Holland', 'Holland', 4.65, 52.2), (1477, 1555, 'a', 'ZE', 'Zeeland', 'Seeland', 3.85, 51.52),
    (1477, 1555, 'a', 'HA VA', 'Hainaut', 'Hennegau', 3.9, 50.4), (1477, 1555, 'a', 'LW LU SV', 'Luxembourg', 'Luxemburg', 5.8, 49.9), (1524, 1555, 'a', 'FR', 'Friesland', 'Friesland', 5.8, 53.1), (1528, 1555, 'a', 'UN US', 'Utrecht', 'Utrecht', 5.2, 52.1),
    (1528, 1555, 'a', 'SA TW', 'Overijssel', 'Overijssel', 6.4, 52.45), (1536, 1555, 'a', 'GR', 'Groningen', 'Groningen', 6.7, 53.25), (1536, 1555, 'a', 'DR', 'Drenthe', 'Drenthe', 6.6, 52.87),
    (1543, 1555, 'a', 'GN GB ZU VE RO PG', 'Guelders', 'Geldern', 5.85, 52.1), (1543, 1555, 'a', 'CB', 'Cambrai', 'Cambrai', 3.3, 50.12),
    # Philip II and the Revolt
    (1556, 1576, 's', 'FL ZF', 'Flanders', 'Flandern', 3.35, 51.02), (1556, 1576, 's', 'BR BW BO', 'Brabant', 'Brabant', 4.85, 51.2), (1556, 1571, 's', 'HN HS WF', 'Holland', 'Holland', 4.65, 52.2), (1556, 1571, 's', 'ZE', 'Zeeland', 'Seeland', 3.85, 51.52),
    (1556, 1576, 's', 'UN US', 'Utrecht', 'Utrecht', 5.2, 52.1), (1556, 1576, 's', 'FR', 'Friesland', 'Friesland', 5.8, 53.1), (1556, 1576, 's', 'SA TW', 'Overijssel', 'Overijssel', 6.4, 52.45), (1556, 1576, 's', 'GR', 'Groningen', 'Groningen', 6.7, 53.25),
    (1556, 1576, 's', 'DR', 'Drenthe', 'Drenthe', 6.6, 52.87), (1556, 1576, 's', 'GN GB ZU', 'Guelders', 'Geldern', 5.85, 52.1),
    (1556, 1658, 's', 'AR', 'Artois', 'Artois', 2.6, 50.45), (1556, 1666, 's', 'FF', '', '', 0, 0), (1556, 1677, 's', 'CB VA', '', '', 0, 0), (1556, 1666, 's', 'TO', '', '', 0, 0),
    (1556, 1713, 's', 'HA', 'Hainaut', 'Hennegau', 3.9, 50.45), (1556, 1713, 's', 'NA', 'Namur', 'Namur', 4.8, 50.45), (1556, 1713, 's', 'LW LU SV', 'Luxembourg', 'Luxemburg', 5.8, 49.9), (1556, 1713, 's', 'LB EU', 'Limburg', 'Limburg', 5.95, 50.68),
    (1556, 1631, 's', 'LS', '', '', 0, 0), (1556, 1713, 's', 'RO', 'Upper Guelders', 'Obergeldern', 5.95, 51.25), (1556, 1714, 's', 'VE', '', '', 0, 0), (1556, 1712, 's', 'PG', '', '', 0, 0),
    (1577, 1583, 'n', 'FL ZF', 'Flanders in revolt', 'Flandern im Aufstand', 3.35, 51.02), (1577, 1584, 'n', 'BR', 'Brabant in revolt', 'Brabant im Aufstand', 4.6, 51.05),
    (1584, 1713, 's', 'FL', 'Flanders', 'Flandern', 3.35, 51.02), (1585, 1713, 's', 'BR', 'Brabant', 'Brabant', 4.7, 50.95),
    (1572, 1794, 'n', 'HN HS WF', 'Holland', 'Holland', 4.65, 52.2), (1572, 1794, 'n', 'ZE', 'Zeeland', 'Seeland', 3.85, 51.52), (1577, 1794, 'n', 'UN US', 'Utrecht', 'Utrecht', 5.2, 52.1), (1577, 1794, 'n', 'FR', 'Friesland', 'Friesland', 5.8, 53.1),
    (1577, 1794, 'n', 'SA', 'Overijssel', 'Overijssel', 6.25, 52.5), (1577, 1579, 'n', 'TW', '', '', 0, 0), (1580, 1596, 's', 'TW', '', '', 0, 0), (1597, 1604, 'n', 'TW', '', '', 0, 0), (1605, 1625, 's', 'TW', '', '', 0, 0), (1626, 1794, 'n', 'TW', '', '', 0, 0),
    (1577, 1579, 'n', 'GR', 'Groningen', 'Groningen', 6.7, 53.25), (1580, 1593, 's', 'GR', 'Groningen', 'Groningen', 6.7, 53.25), (1594, 1794, 'n', 'GR', 'Groningen', 'Groningen', 6.7, 53.25),
    (1577, 1579, 'n', 'DR', 'Drenthe', 'Drenthe', 6.6, 52.87), (1580, 1593, 's', 'DR', 'Drenthe', 'Drenthe', 6.6, 52.87), (1594, 1794, 'n', 'DR', 'Drenthe', 'Drenthe', 6.6, 52.87),
    (1577, 1794, 'n', 'GN', 'Guelders', 'Geldern', 5.85, 52.15), (1577, 1584, 'n', 'GB', '', '', 0, 0), (1585, 1590, 's', 'GB', '', '', 0, 0), (1591, 1794, 'n', 'GB', '', '', 0, 0),
    (1577, 1582, 'n', 'ZU', '', '', 0, 0), (1583, 1590, 's', 'ZU', '', '', 0, 0), (1591, 1794, 'n', 'ZU', '', '', 0, 0),
    (1577, 1580, 'n', 'BW', '', '', 0, 0), (1581, 1589, 's', 'BW', '', '', 0, 0), (1590, 1624, 'g', 'BW', '', '', 0, 0), (1625, 1636, 's', 'BW', '', '', 0, 0), (1637, 1794, 'g', 'BW', '', '', 0, 0),
    (1577, 1578, 'n', 'BO', '', '', 0, 0), (1579, 1628, 's', 'BO', '', '', 0, 0), (1629, 1794, 'g', 'BO', 'States Brabant', 'Staats-Brabant', 5.35, 51.55),
    (1584, 1603, 's', 'ZF', '', '', 0, 0), (1604, 1794, 'g', 'ZF', '', '', 0, 0), (1632, 1794, 'g', 'LS', '', '', 0, 0), (1715, 1794, 'g', 'VE', '', '', 0, 0),
    # Austrian Habsburgs
    (1714, 1794, 'o', 'FL', 'Flanders', 'Flandern', 3.35, 51.02), (1714, 1794, 'o', 'BR', 'Brabant', 'Brabant', 4.7, 50.95), (1714, 1794, 'o', 'HA TO', 'Hainaut', 'Hennegau', 3.8, 50.5), (1714, 1794, 'o', 'NA', 'Namur', 'Namur', 4.8, 50.45),
    (1714, 1794, 'o', 'LW LU SV', 'Luxembourg', 'Luxemburg', 5.8, 49.9), (1714, 1794, 'o', 'LB EU', 'Limburg', 'Limburg', 5.95, 50.68), (1714, 1794, 'o', 'RO', '', '', 0, 0),
    # French time and kingdoms
    (1795, 1805, 'n', 'HN HS WF ZE UN US GN GB ZU SA TW DR FR GR BW BO', 'Batavian Republic', 'Batavische Republik', 5.3, 52.2), (1795, 1813, 'p', SOUTH.replace('BW BO ', ''), 'Annexed by France', 'Von Frankreich annektiert', 4.8, 50.65),
    (1806, 1809, 'k', 'HN HS WF ZE UN US GN GB ZU SA TW DR FR GR BW BO', 'Kingdom of Holland', 'Königreich Holland', 5.3, 52.2), (1810, 1812, 'p', 'HN HS WF ZE UN US GN GB ZU SA TW DR FR GR BW BO', '', '', 0, 0),
    (1813, 1814, 'k', KINGDOM.replace(' ZF LS', ''), 'Netherlands', 'Niederlande', 5.4, 52.2), (1814, 1814, 'k', 'ZF', '', '', 0, 0),
    (1815, 1829, 'k', KINGDOM + ' VE RO PG FL BR HA TO NA LG LB ST', 'United Kingdom of the Netherlands', 'Vereinigtes Königreich der Niederlande', 5.0, 51.3), (1815, 1829, 'u', 'LW LU', 'Luxembourg', 'Luxemburg', 5.8, 49.9),
    (1830, 1939, 'k', KINGDOM, 'Netherlands', 'Niederlande', 5.4, 52.2), (1839, 1939, 'k', 'VE RO PG', '', '', 0, 0), (1830, 1889, 'u', 'LU', 'Luxembourg', 'Luxemburg', 6.1, 49.75),
    (1940, 1944, 'z', KINGDOM + ' VE RO PG', 'Occupied Netherlands', 'Besetzte Niederlande', 5.4, 52.2), (1945, 9999, 'k', KINGDOM + ' VE RO PG', 'Netherlands', 'Niederlande', 5.4, 52.2),
]
# Colour and name of each status, in the order of the key.
STATUSES = dict(
    r=('#b5524a', 'Roman Empire', 'Römisches Reich'), f=('#7fa58f', 'Frisian lands', 'Friesische Lande'), e=('#a08cc4', 'Frankish realm', 'Fränkisches Reich'), l=('#c9ad6a', 'Counties and duchies', 'Grafschaften und Herzogtümer'),
    b=('#a58bc9', 'Lands of bishops and abbeys', 'Länder von Bischöfen und Abteien'), d=('#c25d78', 'Burgundian Netherlands', 'Burgundische Niederlande'), a=('#d8b13c', 'Habsburg Netherlands', 'Habsburgische Niederlande'),
    s=('#d8b13c', 'Spanish Netherlands', 'Spanische Niederlande'), o=('#cfc06a', 'Austrian Netherlands', 'Österreichische Niederlande'), n=('#e8833a', 'The Revolt and the Dutch Republic', 'Aufstand und Republik der Niederlande'),
    g=('#f2b98a', 'Generality Lands under the States General', 'Generalitätslande unter den Generalstaaten'), p=('#6f8fc0', 'France', 'Frankreich'), k=('#e8833a', 'Kingdom', 'Königreich'),
    u=('#7fa58f', 'Luxembourg under the same king', 'Luxemburg unter demselben König'), z=('#7d7a75', 'Under German occupation', 'Unter deutscher Besatzung'))
# Buttons for the periods: first and last year, name, longitude, latitude and zoom.
PERIODS = [
    (-9000, -13, 'Prehistory', 'Vorgeschichte', 5.5, 52.1, 44), (-12, 400, 'Romans, Batavi and Frisii', 'Römer, Bataver und Friesen', 5.2, 51.8, 42), (401, 925, 'Frisians and Franks', 'Friesen und Franken', 5.2, 51.9, 42),
    (926, 1383, 'Counties and bishops', 'Grafen und Bischöfe', 5.0, 51.4, 36), (1384, 1476, 'Dukes of Burgundy', 'Herzöge von Burgund', 4.9, 51.35, 35), (1477, 1565, 'Habsburg Netherlands', 'Habsburgische Niederlande', 4.9, 51.35, 35),
    (1566, 1609, 'Revolt', 'Aufstand', 4.9, 51.6, 38), (1610, 1648, 'Twelve Years’ Truce to Münster', 'Waffenstillstand bis Münster', 4.9, 51.6, 38), (1649, 1713, 'Golden Age and wars with Louis XIV', 'Goldenes Zeitalter und Kriege mit Ludwig XIV.', 4.9, 51.6, 38),
    (1714, 1794, 'Regents and Patriots', 'Regenten und Patrioten', 5.0, 51.5, 37), (1795, 1814, 'French time', 'Franzosenzeit', 5.0, 51.5, 37), (1815, 1839, 'United Kingdom and Belgium', 'Vereinigtes Königreich und Belgien', 5.0, 51.35, 35),
    (1840, 1914, 'Constitution and industry', 'Verfassung und Industrie', 5.3, 52.05, 44), (1915, 1945, 'World wars', 'Weltkriege', 5.3, 52.05, 44), (1946, 2026, 'Modern Netherlands', 'Moderne Niederlande', 5.3, 52.05, 44)]
# Water of about 1500 that was drained later: year, field (west, south, east, north or a course). The first that fits counts.
POLDERS = [
    (1957, [(5.33, 52.6), (5.3, 52.56), (5.45, 52.5), (5.52, 52.40), (5.62, 52.37), (5.86, 52.5), (5.87, 52.58), (5.7, 52.62)]), (1968, (5.0, 52.2, 5.66, 52.56)), (1942, (5.55, 52.6, 6.04, 52.86)), (1930, (4.93, 52.75, 5.14, 52.96)),
    (1852, (4.53, 52.22, 4.8, 52.395)), (1876, (4.62, 52.38, 4.93, 52.48)), (1612, (4.86, 52.5, 4.98, 52.6)), (1622, (4.95, 52.47, 5.03, 52.55)), (1626, (4.83, 52.48, 4.92, 52.53)), (1635, (4.75, 52.54, 4.88, 52.66)), (1631, (4.79, 52.63, 4.9, 52.72)),
    (1597, (4.63, 52.74, 4.79, 52.86)), (1846, (4.7, 52.82, 4.92, 52.98)), (1610, (4.88, 52.78, 5.0, 52.87)), (1969, (6.1, 53.3, 6.35, 53.42)), (1505, (5.5, 53.2, 5.82, 53.35)), (1700, (6.95, 53.1, 7.4, 53.35)), (1650, (2, 49, 8, 54))]
# Dams and barriers: first year, course.
DAMS = [
    (1932, [(5.045, 52.937), (5.10, 52.965), (5.2, 53.01), (5.3337, 53.0722), (5.38, 53.09)]), (1975, [(5.295, 52.705), (5.33, 52.655), (5.42, 52.57), (5.433, 52.535)]), (1986, [(3.72, 51.692), (3.70, 51.66), (3.69, 51.63), (3.71, 51.60)]),
    (1961, [(3.645, 51.573), (3.675, 51.592)]), (1971, [(3.82, 51.735), (3.85, 51.76), (3.86, 51.78)]), (1971, [(4.03, 51.822), (4.055, 51.842), (4.06, 51.86)]), (1997, [(4.155, 51.957), (4.168, 51.952)]), (1969, [(6.16, 53.408), (6.2, 53.413), (6.235, 53.41)]),
    (1932, [(4.93, 52.905), (4.97, 52.93)])]
# Canals by the names they carry today: opening year.
CANALS = {'Noordzeekanaal': 1876, 'Nieuwe Waterweg': 1872, 'Noordhollandsch Kanaal': 1824, 'Noordhollandsch kanaal': 1824, 'Amsterdam-Rijnkanaal': 1952, 'Zuid-Willemsvaart': 1826, 'Julianakanaal': 1935, 'Twentekanaal': 1938, 'Albertkanaal': 1939, 'Wilhelminakanaal': 1923,
          'Maas-Waalkanaal': 1927, 'Kanaal door Walcheren': 1873, 'Kanaal door Zuid-Beveland': 1866, 'Kanaal Gent-Terneuzen': 1827, 'Trekvliet': 1638, 'Haarlemmertrekvaart': 1632, 'Eemskanaal': 1876, 'Prinses Margrietkanaal': 1951, 'Van Starkenborghkanaal': 1938}


def features(name):
    return [(f['properties']['shapeName'].strip(), shape(f['geometry']).buffer(0)) for f in json.load(open(source / f'{name}.geojson'))['features']]


def shorelines(level, least):
    """Land for level 1, lakes for level 2, larger than some square kilometres."""
    folder = source / 'g/mpl_toolkits/basemap_data'
    raw = np.memmap(folder / 'gshhs_f.dat', '<f4', 'r').reshape(-1, 2)
    for text in open(folder / 'gshhsmeta_f.dat'):
        kind, area, count, south, north, start = text.split()[:6]
        if kind != level or float(area) < least or float(north) < 49 or float(south) > 54: continue
        at = int(start) // 8
        p = Polygon(np.array(raw[at:at + int(count)], float))
        if p.intersects(FRAME): yield shapely.make_valid(p) & FRAME


def solid(s): return unary_union([p for p in getattr(s, 'geoms', [s]) if p.geom_type in ('Polygon', 'MultiPolygon')])


def pieces(s): return [p for p in getattr(s, 'geoms', [s]) if p.geom_type == 'Polygon' and p.area]


def collect():
    """The districts of today for each unit. '0' is land outside the Low Countries."""
    parts = defaultdict(list)
    provinces = features('NLD-ADM1')
    south = Polygon([*RHINE, (6.3, 51), (2, 51), (2, RHINE[0][1])])
    named = {n: u for u, names in DUTCH.items() for n in names.split('|')}
    for name, s in features('NLD-ADM2'):
        c = s.representative_point()
        province = next((p for p, t in provinces if t.contains(c)), '')
        unit = named.get(name) or PROVINCES.get(province)
        if unit == 'NB': unit = 'BW' if c.x < 4.95 else 'BO'
        if unit: parts[unit].append(s); continue
        low, high = dict(G=('GB', 'GN'), U=('US', 'UN')).get(province[:1], ('HS', 'HN'))
        parts[low].append(s & south); parts[high].append(s - south)
    named = {n: u for u, names in BELGIAN.items() for n in names.split('|')}
    for name, s in features('BEL-ADM3'):
        if name in named: parts[named[name]].append(s)
        else: verviers = s.buffer(.002)
    named = {n: u for u, names in VERVIERS.items() for n in names.split('|')}
    for name, s in features('BEL-ADM4'):
        if verviers.contains(s.representative_point()): parts[named.get(name, 'LB')].append(s)
    parts['LU'] = [s for _, s in features('LUX-ADM1')]
    named = {n: u for u, names in FRENCH.items() for n in names.split('|')}
    for name, s in features('FRA-ADM3'):
        if s.intersects(FRAME): parts[named.get(name, '0')].append(s & FRAME)
    parts['0'] += [s & FRAME for _, s in features('DEU-ADM2') if s.intersects(FRAME)]
    return {u: unary_union(p) for u, p in parts.items()}


def cells(units, land):
    """Units widened to the shore, without gaps or overlaps between them."""
    taken, found = None, {}
    order = [u for u in units if u != '0'] + ['0']
    for u in order:
        near = box(*units[u].bounds).buffer(.04)
        others = unary_union([units[v] & near for v in order if v != u and near.intersects(box(*units[v].bounds))])
        wide = (units[u].buffer(.03, quad_segs=2) - others) | units[u]
        if taken is not None: wide = wide - taken
        found[u] = wide
        taken = wide if taken is None else taken | wide
    return {u: solid(shapely.set_precision(s & land, 1e-5)) for u, s in found.items()}


def layer(arcs, units, index, tolerance, unit):
    """Areas and borders between simplified lines, each closed area given to the unit that holds it."""
    drawn = [a.simplify(tolerance, preserve_topology=False) for a in arcs]
    whole = [(k, p) for k, s in units.items() for p in pieces(s)]
    tree = shapely.STRtree([p for _, p in whole])
    closed = [p for p in polygonize(unary_union([a for a in drawn if a.length])) if p.area > tolerance ** 2 * 4]
    hit = dict(zip(*tree.query([p.representative_point() for p in closed], predicate='within')))
    areas, owner = [[] for _ in index], defaultdict(set)
    for i, p in enumerate(closed):
        if i not in hit: continue
        key = whole[hit[i]][0]
        for ring in (p.exterior, *p.interiors):
            if key != '0': areas[index[key]].append(pack(ring.coords, unit))
            c = list(ring.coords)
            for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(key)
    # A stretch between two units is a border, one with a single unit is a shore.
    shared = defaultdict(list)
    for stretch, keys in owner.items():
        if len(keys) == 2: shared[tuple(sorted(keys))].append(stretch)
    borders = []
    for (a, b), stretches in sorted(shared.items()):
        s = linemerge(stretches)
        borders += [[-1 if a == '0' else index[a], index[b], *pack(l.coords, unit)] for l in getattr(s, 'geoms', [s])]
    return areas, borders


FRAME = box(1.4, 48.9, 8.2, 54)
print('land')
land = unary_union(list(shorelines('1', .05))) - unary_union(list(shorelines('2', 8)))
shapely.prepare(land)
units = cells(collect(), land)
index = {u: i for i, u in enumerate(u for u in units if u != '0')}
merged = linemerge(unary_union([s.boundary for s in units.values()]))
arcs = list(merged.geoms)
coarse, fine = layer(arcs, units, index, .003, 1000), layer(arcs, units, index, .0005, 10000)

# Old water and old land: rows of first and last year, kind (0 water, 1 land), then rings.
print('coasts')
core = {k: solid(unary_union(geopandas.read_file(source / 'Core_area.gpkg', layer=k).to_crs(4326).geometry)) for k in ('sea', 'land')}
water = [shape(f['geometry']).buffer(0) for f in json.load(open(source / 'water-1500.geojson'))['features']]
water = unary_union([w for w in water if w.intersects(box(2.3, 50.9, 7.45, 53.8))]) & box(2.3, 50.9, 7.45, 53.8)
ground = unary_union([s for u, s in units.items() if u != '0'])
# Narrow strips are rivers or differences between the sources, not lost land.
def clear(s, wide): return solid(s.buffer(-wide).buffer(wide * 1.05) & s)
old = [(-500, 1169, 0, clear(ground & core['sea'], .004)), (-500, 1169, 1, clear((box(3.2, 51.3, 7.25, 53.65) - land) & core['land'], .004))]
later, rest = [], clear(ground & water, .0025)
for year, field in POLDERS:
    field = box(*field) if isinstance(field[0], (int, float)) else Polygon(field)
    later.append((1170, year - 1, 0, solid(rest & field))); rest = solid(rest - field)
islands = clear((box(3.2, 51.3, 7.25, 53.65) - land) - water.buffer(.0005), .003)
old += later + [(1170, 1699, 1, islands)]


def coasts(tolerance, unit, least):
    found = []
    for first, last, kind, s in old:
        rings = [pack(r.coords, unit) for p in pieces(s.simplify(tolerance)) if p.area > least for r in (p.exterior, *[i for i in p.interiors if Polygon(i).area > least])]
        if rings: found.append([first, last, kind, rings])
    return found


# Towns. The roads come from scripts/roads.py.
print('towns')
region = unary_union([units[u] for u in units if u != '0']).buffer(.01)
shapely.prepare(region)
year = lambda text, other: int(text) if re.fullmatch(r'\d+', text or '') else other
GERMAN = {"'s-Hertogenbosch": 'Herzogenbusch', 'Nijmegen': 'Nimwegen', 'The Hague': 'Den Haag', 'Vlissingen': 'Vlissingen', 'Antwerp': 'Antwerpen', 'Ghent': 'Gent', 'Bruges': 'Brügge', 'Brussels': 'Brüssel', 'Liège': 'Lüttich', 'Leuven': 'Löwen', 'Mechelen': 'Mecheln', 'Ypres': 'Ypern', 'Luxembourg': 'Luxemburg', 'Dunkirk': 'Dünkirchen', 'Flushing': 'Vlissingen'}
ENGLISH = {'Antwerpen': 'Antwerp', 'Gent': 'Ghent', 'Brugge': 'Bruges', 'Brussel': 'Brussels', 'Luik': 'Liège', 'Ieper': 'Ypres', 'Vlissingen': 'Flushing', "'s-Gravenhage": 'The Hague', 'Den Haag': 'The Hague', 'Bruxelles': 'Brussels', 'Luxemburg': 'Luxembourg'}
LARGE = {'Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Leiden', 'Haarlem', 'Delft', 'Dordrecht', 'Groningen', 'Maastricht', 'Nijmegen', "'s-Hertogenbosch", 'Middelburg', 'Deventer', 'Antwerp', 'Ghent', 'Bruges', 'Brussels', 'Leeuwarden', 'Arnhem', 'Liège', 'Eindhoven'}
MIDDLE = {'Gouda', 'Alkmaar', 'Enkhuizen', 'Hoorn', 'Breda', 'Zwolle', 'Kampen', 'Zutphen', 'Brielle', 'Flushing', 'Venlo', 'Roermond', 'Leuven', 'Mechelen', 'Ypres', 'Namur', 'Mons', 'Tournai', 'Luxembourg', 'Bergen op Zoom', 'Harlingen', 'Amersfoort', 'Tilburg', 'Enschede', 'Zierikzee', 'Harderwijk', 'Franeker', 'Lille', 'Arras', 'Tiel', 'Lelystad', 'Almere', 'Apeldoorn', 'Geertruidenberg', 'Assen', 'Emmen', 'Naarden', 'Medemblik', 'Zaandam', 'Hilversum', 'Kortrijk', 'Oudenaarde'}
# Towns missing in Viabundus, which leaves out the south, and places that grew late: first year, place.
LATE = [(979, 4.3525, 50.8467, 'Brussels'), (884, 4.7009, 50.8796, 'Leuven'), (705, 5.5714, 50.6451, 'Liège'), (600, 4.8622, 50.4642, 'Namur'), (650, 3.9517, 50.4550, 'Mons'), (-10, 3.3881, 50.6071, 'Tournai'), (902, 2.8857, 50.8512, 'Ypres'),
        (1030, 3.0636, 50.6366, 'Lille'), (-50, 2.7772, 50.2916, 'Arras'), (1000, 3.6047, 50.8440, 'Oudenaarde'), (963, 6.1319, 49.6100, 'Luxembourg'), (1020, 5.5, 50.93, 'Hasselt'), (1137, 6.9072, 52.7858, 'Emmen'), (1666, 4.4447, 50.4117, 'Charleroi'), (1239, 6.0353, 50.6278, 'Eupen'), (-15, 5.4649, 50.7805, 'Tongeren'), (980, 3.5236, 50.3581, 'Valenciennes'), (-50, 3.2353, 50.1767, 'Cambrai'), (960, 2.3772, 51.0344, 'Dunkirk'),
        (1240, 4.3113, 52.0800, 'The Hague'), (1967, 5.4714, 52.5185, 'Lelystad'), (1976, 5.2222, 52.3714, 'Almere'), (1943, 5.7486, 52.7108, 'Emmeloord'), (1809, 5.0914, 51.5606, 'Tilburg'), (1811, 4.8264, 52.4420, 'Zaandam'), (1809, 6.5625, 52.9967, 'Assen'), (793, 5.9694, 52.2117, 'Apeldoorn'), (1424, 5.1764, 52.2241, 'Hilversum'), (1826, 4.76, 52.9533, 'Den Helder')]
towns, seen = [], set()
for n in csv.DictReader(open(source / 'nodes.csv', encoding='utf-8-sig')):
    if n['Is_Town'] not in ('t', '1', 'true', 'True', 'TRUE', 'y'): continue
    x, y = float(n['longitude']), float(n['latitude'])
    if not region.contains(Point(x, y)): continue
    name = html.unescape(n['name']).strip().replace(' (Walcheren)', '')
    name = ENGLISH.get(name, name)
    if name in seen: continue
    seen.add(name)
    towns.append([0 if name in LARGE else 1 if name in MIDDLE else 2, year(n['Town_From'], 1300), year(n['Town_To'], 9999), round(x, 4), round(y, 4), name, *([GERMAN[name]] if GERMAN.get(name, name) != name else [])])
for first, x, y, name in LATE:
    if name not in seen: towns.append([0 if name in LARGE else 1 if name in MIDDLE else 2, first, 9999, x, y, name, *([GERMAN[name]] if name in GERMAN else [])])
towns.sort(key=lambda t: (t[0], t[5]))
print(len(towns), 'towns; not found', sorted((LARGE | MIDDLE) - {t[5] for t in towns}))
sites = []
for text in open(root / 'data/netherlands-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d*))?', span).groups()
    sites.append([kind, int(rank), int(first), int(last or 9999), *map(float, at.split(',')), *names])

print('water')
table = pq.read_table(source / 'ov-water.parquet')
near = region.buffer(.02)
shapely.prepare(near)
rivers, canals, lakes = defaultdict(list), defaultdict(list), []
for data, names, kind in zip(*(table.column(c).to_pylist() for c in ('geometry', 'names', 'class'))):
    g, name = shapely.from_wkb(data), (names or {}).get('primary')
    if 'Line' in g.geom_type:
        if name in CANALS: canals[CANALS[name]].append(g)
        elif kind == 'river' and name and near.intersects(g): rivers[name].append(g)
    elif kind != 'river' and kind != 'canal' and 'Polygon' in g.geom_type and g.area > .00006 and land.contains(g.representative_point()) and near.contains(g.representative_point()): lakes += pieces(g)


def lines(groups, tolerance, unit, least):
    for key, group in groups.items():
        s = linemerge(group) if len(group) > 1 else group[0]
        for l in getattr(s, 'geoms', [s]):
            if l.length > least: yield key, pack(l.simplify(tolerance).coords, unit)


def ponds(tolerance, unit, least): return [pack(p.simplify(tolerance).exterior.coords, unit) for p in lakes if p.area > least]


# Monuments: kinds as names, usual first year, Wikidata classes, names of a single one and usual last year, 0 if none.
print('monuments')
KINDS = [
    ('Barrows', 'Grabhügel', -2800, 'Q34023', 'Barrow', 'Grabhügel', -1000), ('Megalithic tombs', 'Großsteingräber', -3400, 'Q101659', 'Megalithic tomb', 'Großsteingrab', -2850), ('Terps', 'Warften', -600, 'Q14947481 Q505963', 'Terp', 'Warft', 1100),
    ('Castles', 'Burgen', 1100, 'Q23413', 'Castle', 'Burg', 0), ('Forts and defence works', 'Festungswerke', 1580, 'Q1785071 Q57821 Q2611489 Q91122', 'Fort or defence work', 'Festungswerk', 0), ('Windmills', 'Windmühlen', 1600, 'Q38720 Q3851468 Q301449 Q819774 mills', 'Windmill', 'Windmühle', 0),
    ('Watermills', 'Wassermühlen', 1200, 'Q185187', 'Watermill', 'Wassermühle', 0), ('Church towers and city towers', 'Türme', 1300, 'Q12518', 'Tower', 'Turm', 0), ('Monasteries', 'Klöster', 1100, 'Q44613 Q160742', 'Monastery', 'Kloster', 0), ('Manors and palaces', 'Herrenhäuser und Schlösser', 1600, 'Q751876 Q879050 Q16560 Q2927789', 'Manor or palace', 'Herrenhaus oder Schloss', 0)]
best = {}
for number, kind in enumerate(KINDS):
    for q in kind[3].split():
        for r in json.load(open(source / f'm_{q}.json'))['results']['bindings']:
            at = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', r['at']['value'], re.I)
            if at and region.contains(Point(*map(float, at.groups()))): best[r['i']['value']] = (number, *map(float, at.groups()), r['iLabel']['value'])
grid, named = defaultdict(list), []
for kind, x, y, name in sorted(best.values()):
    grid[kind, int(x * 4), int(y * 4)].append((x, y))
    if kind and len(name) < 40 and not re.match(r'Q\d+$|[\d-]+$', name) and not re.match('(Terrein|Wierde \\(|Cluster|Gedeelte)', name): named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], k[6]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)

for row in TERRITORY:
    for u in row[3].split(): index[u]
rows = [[a, b, s, [index[u] for u in us.split()], en, de, x, y] for a, b, s, us, en, de, x, y in TERRITORY]
def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text, encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(units=list(index), statuses=STATUSES, periods=PERIODS, rows=rows, areas=coarse[0], borders=coarse[1], towns=towns, sites=sites, posts=[], rings=[], walls=[[first, *pack(p, 10000)] for first, p in DAMS],
                 lakes=ponds(.002, 1000, .002), coasts=coasts(.003, 1000, .00004),
                 coastlines=[[-500, 1169, 'Coast as of about 100 CE.', 'Küste wie um 100 n. Chr.'], [1170, 1699, 'Coast and lakes as of about 1500.', 'Küste und Seen wie um 1500.'], [1700, 1967, 'Water that was drained later is shown.', 'Später trockengelegtes Wasser ist zu sehen.']],
                 hint=['Zoom in for rivers, canals, windmills, terps, castles and monasteries.', 'Näher heran: Flüsse, Kanäle, Windmühlen, Warften, Burgen und Klöster.']))
save('detail', dict(areas=fine[0], borders=fine[1], rivers=[l for _, l in lines(rivers, .0006, 10000, .04)], canals=[[y, *l] for y, l in lines(canals, .0004, 10000, .01)], lakes=ponds(.0004, 10000, .00012), coasts=coasts(.0005, 10000, .00001)))
save('monuments', monuments)
