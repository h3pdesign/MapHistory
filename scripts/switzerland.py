"""Build the map of Swiss history: python3 scripts/switzerland.py FOLDER

FOLDER holds these files, all open data:
  CHE-ADM2, CHE-ADM3, FRA-ADM3, ITA-ADM3 .geojson   districts from geoBoundaries (CC BY 4.0 or open)
  ov-water.parquet        rivers and lakes of Overture Maps, 5.6 to 10.9° E, 45.4 to 48° N (OpenStreetMap, ODbL)
  m_castle, m_abbey, m_fort .json   castles, monasteries and forts from Wikidata (CC0): i, iLabel, at
Needs shapely 2.1 and pyarrow.

The lands are put together from the municipalities of today, so a border follows the nearest municipal border, not a
survey of its time. TERRITORY says who held which part and when. Writes map.json, detail.json and monuments.json to
public/switzerland, which src/kingdomMap.js draws.
"""
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import pyarrow.parquet as pq
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
from realms import pack

source = Path(sys.argv[1])
out = root / 'public/switzerland'
out.mkdir(exist_ok=True)

# Units and the districts of today in them. Municipalities named in PLACES go before.
DISTRICTS = dict(
    ZH='Zürich|Horgen|Meilen', US='Uster', HI='Hinwil', BU='Bülach|Dielsdorf', AF='Affoltern', KY='Pfäffikon|Winterthur|Andelfingen', DI='Dietikon',
    BE='Bern|Laupen|Seftigen|Konolfingen|Fraubrunnen', OH='Oberhasli', AB='Aarberg', TB='Thun|Burgdorf', OB='Interlaken|Frutigen|Niedersimmental|Obersimmental', EM='Signau|Trachselwald', SE='Büren|Nidau',
    OA='Wangen|Aarwangen', ER='Erlach', SW='Schwarzenburg', SA='Saanen', JS='Courtelary|Moutier|La Neuveville', BI='Biel',
    LU='Luzern', LE='Entlebuch', LW='Willisau', LS='Sursee', LH='Hochdorf', UR='Uri', SZ='Schwyz', GS='Gersau', KU='Küssnacht', EI='Einsiedeln', MA='March', HO='Höfe', OW='Obwalden', NW='Nidwalden', GL='Glarus', ZG='Zug',
    FR='La Sarine|Sense', GY='La Gruyère', MU='Lac', RO='La Glâne|La Broye|La Veveyse', SO='Solothurn|Lebern|Bucheggberg|Wasseramt', ST='Thal|Gäu|Olten|Gösgen', SD='Dorneck|Thierstein',
    BS='Basel|Bettingen|Riehen', BL='Liestal|Sissach|Waldenburg', AR='Arlesheim', LN='Laufen', SH='Schaffhausen|Oberklettgau|Reiat|Schleitheim|Unterklettgau', SN='Stein',
    IR='Appenzell Innerrhoden', XR='Appenzell Ausserrhoden', FL='Sankt Gallen|Rorschach|Wil', TO='Toggenburg', RH='Rheintal', WE='Werdenberg', SR='Sarganserland', UZ='See-Gaster',
    TG='Arbon|Bischofszell|Bodensee|Diessenhofen|Frauenfeld|Kreuzlingen|Münchwilen|Steckborn|Weinfelden', AA='Aarau|Brugg|Kulm|Lenzburg|Zofingen', FA='Bremgarten|Muri', BA='Baden|Zurzach', FT='Laufenburg|Rheinfelden',
    GU='Surselva|Imboden|Hinterrhein|Moësa', GO='Albula|Maloja|Bernina|Inn|Plessur', ZE='Prättigau/Davos|Landquart',
    LV='Leventina', BN='Blenio|Riviera', BZ='Bellinzona', LO='Locarno|Vallemaggia', LG='Lugano', MN='Mendrisio',
    VO='Goms|Brig|Visp|Raron|West Raron|Leuk|Sierre|Sion|Hérens', VU='Conthey|Martigny|Entremont|Saint-Maurice|Monthey', VD='Broye-Vully|Gros-de-Vaud|Jura-North Vaudois|Morges|Nyon|Ouest lausannois', LA='Lausanne|Lavaux-Oron', AI='Aigle', PE="Pays-d'Enhaut",
    NE='Boudry|La Chaux-de-Fonds|Le Locle|Neuchâtel|Val-de-Ruz|Val-de-Travers', GE='Genève', JU='Delémont|Les Franches-Montagnes|Porrentruy')
PLACES = dict(
    UV='Andermatt|Hospental|Realp', EN='Engelberg', RJ='Rapperswil-Jona', SX='Sennwald', GA='Gams', MO='Moutier',
    GD="Grandson|Fiez|Giez|Bonvillars|Champagne|Concise|Corcelles-près-Concise|Fontaines-sur-Grandson|Grandevent|Mauborget|Mutrux|Novalles|Onnens (VD)|Provence|Tévenon|Bullet|Vugelles-La Mothe|Orbe|Echallens|Assens|Bottens|Bretigny-sur-Morrens|Etagnières|Froideville|Goumoëns|Montilliez|Morrens (VD)|Oulens-sous-Echallens|Penthéréaz|Poliez-Pittet|Saint-Barthélemy (VD)|Villars-le-Terroir")
# Beyond today's border: the lands south of Lake Geneva are cut along the Dranse, the Ossola along its watershed, both by hand.
DRANSE = [(6.505, 46.7), (6.505, 46.40), (6.56, 46.36), (6.63, 46.335), (6.69, 46.27), (6.70, 46.2), (6.72, 46.0)]
OSSOLA = [(7.7, 45.9), (8.05, 45.93), (8.2, 45.945), (8.31, 45.96), (8.36, 46.0), (8.45, 46.06), (8.5, 46.1), (8.62, 46.13), (8.8, 46.6), (7.7, 46.6)]

ZURICH = 'ZH US HI BU AF KY'
BERN = 'BE OH AB TB OB EM SE OA ER'
JURA = 'JU JS MO'
AARGAU = 'AA FA BA DI'
SCHWYZ = 'SZ KU EI MA HO'
TICINO = 'LV BN BZ LO LG MN'
WEST = 'BE OH AB TB OB EM SE OA ER SW SA PE BI FR GY MU RO SO ST SD NE VD LA GD AI VU VO JU JS MO GE'
EAST = 'ZH US HI BU AF KY DI AA FA BA FT LU LE LW LS LH UR UV SZ GS KU EI MA HO OW NW EN GL ZG SH SN IR XR FL TO RH WE SX GA SR RJ UZ TG'
LUCERNE = 'LU LE LW LS LH'
VAUD = 'VD LA GD AI PE'
GERMANIA = f'{ZURICH} DI AA FA BA {BERN} SW SA PE BI {LUCERNE} ZG FR GY MU RO SO ST NE VD LA GD BS BL AR LN SD FT JU JS MO SH SN'
# First and last year, status, units, name in English and German, and the place of the name if not in the middle.
TERRITORY = [
    # Peoples of the late Iron Age, and the Roman provinces
    (-200, -16, 'h', f'{ZURICH} DI AA FA BA {BERN} SW SA PE BI {LUCERNE} ZG FR GY MU RO SO ST NE VD LA GD', 'Helvetii', 'Helvetier', 7.75, 46.98), (-200, -16, 'h', 'BS BL AR LN SD FT JU JS MO', 'Rauraci', 'Rauriker'),
    (-200, -16, 'h', 'VO VU AI', 'Seduni and Veragri', 'Seduner und Veragrer', 7.6, 46.2), (-200, -16, 'h', TICINO, 'Lepontii', 'Lepontier'), (-200, -16, 'h', 'GU GO ZE SR WE SX GA RH IR XR FL TO GL UZ RJ', 'Raeti', 'Räter', 9.6, 46.75),
    (-200, -121, 'h', 'GE GX CW CE', 'Allobroges', 'Allobroger'), (-120, 400, 'r', 'GE GX CW CE', 'Gallia Narbonensis', 'Gallia Narbonensis'),
    (-15, 400, 'r', GERMANIA, 'Helvetii and Rauraci', 'Helvetier und Rauriker', 7.75, 47.0), (-15, 400, 'r', 'VO VU AI', 'Vallis Poenina', 'Vallis Poenina', 7.6, 46.2),
    (-15, 400, 'r', f'{TICINO} OS', 'Italia', 'Italia', 8.75, 46.25), (-15, 400, 'r', 'GU GO ZE SR WE SX GA RH IR XR FL TO GL UZ RJ TG VT', 'Raetia', 'Raetia', 9.6, 46.75),
    # Burgundians, Franks and the kingdoms after them
    (443, 533, 'b', 'GE GX CW CE VD LA GD AI VU VO NE FR GY MU RO PE', 'Kingdom of the Burgundians', 'Königreich der Burgunder', 6.9, 46.55), (401, 536, 'v', 'GU GO ZE SR WE GA', 'Raetia', 'Rätien', 9.6, 46.75),
    (534, 842, 'e', f'{WEST} GX CW CE', 'Frankish realm', 'Fränkisches Reich', 7.5, 46.85), (537, 842, 'e', EAST + ' BS BL AR LN', '', ''), (537, 916, 'e', 'GU GO ZE', 'Raetia', 'Rätien', 9.6, 46.75),
    (569, 773, 'i', f'{TICINO} OS VT', 'Lombard kingdom', 'Langobardenreich', 8.8, 46.25), (774, 1032, 'i', f'{TICINO} OS VT', 'Kingdom of Italy', 'Königreich Italien', 8.8, 46.25),
    (843, 887, 'e', f'{WEST} BS BL AR LN GX CW CE', 'Middle Frankish realm', 'Mittleres Frankenreich', 7.2, 46.75), (843, 916, 'e', EAST, 'East Frankish realm', 'Ostfränkisches Reich', 8.6, 47.2),
    (888, 1032, 'g', f'{WEST} BS BL AR LN GX CW CE', 'Kingdom of Burgundy', 'Königreich Burgund', 7.2, 46.75), (917, 1217, 'l', EAST.replace(' FL', '').replace(' UR', '').replace(' EN', ''), 'Duchy of Swabia', 'Herzogtum Schwaben', 8.7, 47.25), (917, 1217, 'c', 'FL', 'Abbey of St. Gallen', 'Abtei St. Gallen'),
    (917, 1230, 'c', 'UR', '', ''), (917, 1119, 'l', 'EN', '', ''), (1120, 1797, 'c', 'EN', 'Engelberg', 'Engelberg'),
    # In the Empire: dukes, counts, bishops and free towns
    (917, 1366, 'c', 'GO', 'Bishopric of Chur', 'Bistum Chur'), (917, 1394, 'c', 'GU', '', ''), (917, 1435, 'l', 'ZE', '', ''), (1033, 1334, 'l', f'{TICINO} OS VT', 'Bishops of Como and Milan', 'Bischöfe von Como und Mailand', 8.8, 46.25),
    (1033, 1126, 'l', f'{BERN} SW BI FR SO', 'Burgundy in the Empire', 'Burgund im Reich', 7.4, 46.9), (1127, 1217, 'l', f'{BERN} SW FR SO', 'Dukes of Zähringen', 'Herzöge von Zähringen', 7.5, 46.9), (1127, 1351, 'c', 'BI', '', ''), (1033, 1206, 'l', 'VD GD MU RO', 'Lords of Vaud', 'Herren der Waadt'),
    (1033, 1474, 's', 'AI VU', 'Savoy', 'Savoyen'), (1033, 1415, 'c', 'VO', 'Bishopric of Sion', 'Bistum Sitten'), (1033, 1535, 'c', 'LA', 'Bishopric of Lausanne', 'Bistum Lausanne'), (1033, 1525, 'c', 'GE', 'Bishopric of Geneva', 'Bistum Genf'), (1033, 1535, 's', 'GX CW CE', '', ''),
    (1033, 1792, 'c', 'JU', 'Bishopric of Basel', 'Bistum Basel'), (1033, 1797, 'c', 'JS MO', '', ''), (1033, 1792, 'c', 'AR LN', '', ''), (1033, 1500, 'c', 'BS', '', ''), (1033, 1399, 'c', 'BL', '', ''),
    (1033, 1554, 'l', 'GY SA PE', 'County of Gruyère', 'Grafschaft Greyerz'), (1033, 1405, 'l', 'NE', 'County of Neuchâtel', 'Grafschaft Neuenburg'), (1033, 1401, 'l', 'ST', '', ''), (1033, 1484, 'l', 'SD', '', ''),
    # After the Zähringer
    (1207, 1535, 's', 'VD RO', 'Vaud under Savoy', 'Waadt unter Savoyen', 6.55, 46.65), (1207, 1474, 's', 'GD MU', '', ''), (1218, 1473, 's', 'ER', '', ''), (1218, 1263, 'l', 'KY TG ZG AA BA DI', 'Counts of Kyburg', 'Grafen von Kyburg'), (1218, 1276, 'l', 'FR', '', ''), (1218, 1422, 'l', 'SW', '', ''),
    (1218, 1383, 'l', 'TB', 'Counts of Kyburg-Burgdorf', 'Grafen von Kyburg-Burgdorf'), (1218, 1405, 'l', 'OA', '', ''), (1218, 1385, 'l', 'OB', 'Barons of the Oberland', 'Freiherren im Oberland'), (1218, 1407, 'l', 'EM', '', ''), (1218, 1387, 'l', 'SE', '', ''), (1218, 1357, 'l', 'AB', '', ''),
    (1218, 1350, 'w', 'ZH', 'Zurich', 'Zürich'), (1218, 1352, 'w', 'BE', 'Bern', 'Bern'), (1218, 1352, 'w', 'OH', '', ''), (1218, 1352, 'w', 'SO', 'Solothurn', 'Solothurn'), (1231, 1290, 'w', 'UR', 'Uri', 'Uri'), (1218, 1239, 'l', 'SZ', '', ''), (1240, 1290, 'w', 'SZ', 'Schwyz', 'Schwyz'), (1218, 1290, 'l', 'OW NW', 'Unterwalden', 'Unterwalden'),
    (1218, 1290, 'l', 'US HI BU AF', '', ''), (1218, 1282, 'l', 'UV', '', ''), (1283, 1381, 'a', 'UV', '', ''), (1382, 1409, 'w', 'UV', '', ''), (1218, 1290, 'c', 'LU', 'Lucerne', 'Luzern'), (1218, 1290, 'l', 'LE', '', ''),
    (1218, 1450, 'c', 'FL', 'Abbey of St. Gallen', 'Abtei St. Gallen'), (1218, 1402, 'c', 'IR XR', '', ''), (1218, 1467, 'l', 'TO', 'Toggenburg', 'Toggenburg'), (1218, 1436, 'l', 'UZ', '', ''), (1218, 1516, 'l', 'WE', '', ''), (1218, 1496, 'l', 'GA', '', ''), (1218, 1614, 'l', 'SX', '', ''),
    (1218, 1394, 'l', 'RH', '', ''), (1395, 1489, 'l', 'RH', '', ''), (1218, 1482, 'l', 'SR', 'Werdenberg', 'Werdenberg'), (1218, 1353, 'l', 'RJ MA', '', ''), (1218, 1287, 'c', 'GL', 'Glarus', 'Glarus'), (1218, 1393, 'c', 'EI', 'Einsiedeln', 'Einsiedeln'),
    (1218, 1329, 'w', 'SH', 'Schaffhausen', 'Schaffhausen'), (1330, 1414, 'a', 'SH', '', ''), (1415, 1453, 'w', 'SH', 'Schaffhausen', 'Schaffhausen'), (1218, 1456, 'l', 'SN', '', ''), (1457, 1483, 'w', 'SN', '', ''),
    # Habsburg
    (1218, 1414, 'a', 'FA', 'Habsburg', 'Habsburg'), (1218, 1414, 'a', 'LS', '', ''), (1218, 1385, 'a', 'LH', '', ''), (1218, 1406, 'a', 'LW', '', ''), (1218, 1358, 'a', 'GS', '', ''), (1218, 1401, 'a', 'KU', '', ''), (1218, 1439, 'a', 'HO', '', ''), (1218, 1800, 'a', 'FT', 'Fricktal', 'Fricktal'),
    (1264, 1423, 'a', 'KY', '', ''), (1424, 1441, 'o', 'KY', '', ''), (1442, 1451, 'a', 'KY', '', ''), (1264, 1459, 'a', 'TG', 'Thurgau under Habsburg', 'Thurgau unter Habsburg'), (1264, 1351, 'a', 'ZG', '', ''), (1352, 1352, 'o', 'ZG', 'Zug', 'Zug'), (1353, 1364, 'a', 'ZG', '', ''), (1264, 1414, 'a', 'AA BA DI', 'Aargau under Habsburg', 'Aargau unter Habsburg'),
    (1277, 1451, 'a', 'FR', 'Fribourg', 'Freiburg'), (1452, 1476, 's', 'FR', 'Fribourg', 'Freiburg'), (1477, 1480, 'w', 'FR', 'Fribourg', 'Freiburg'), (1291, 1331, 'a', 'LU', 'Lucerne', 'Luzern'), (1291, 1404, 'a', 'LE', '', ''), (1291, 1401, 'a', 'US', '', ''), (1291, 1407, 'a', 'HI', '', ''), (1291, 1408, 'a', 'BU', '', ''), (1291, 1414, 'a', 'AF', '', ''),
    (1288, 1351, 'a', 'GL', 'Glarus', 'Glarus'), (1352, 1352, 'o', 'GL', 'Glarus', 'Glarus'), (1353, 1385, 'a', 'GL', 'Glarus', 'Glarus'), (1354, 1457, 'a', 'RJ', '', ''), (1354, 1404, 'a', 'MA', '', ''),
    (1335, 1402, 'i', 'LV', '', ''), (1335, 1418, 'i', 'BN BZ', 'Milan', 'Mailand'), (1419, 1421, 'u', 'BN BZ', '', ''), (1422, 1494, 'i', 'BN', 'Milan', 'Mailand'), (1422, 1499, 'i', 'BZ', '', ''), (1335, 1511, 'i', 'LO LG MN VT', '', ''), (1335, 1409, 'i', 'OS', '', ''),
    # The Confederation: full members with their lands
    (1291, 1797, 'o', 'UR', 'Uri', 'Uri'), (1410, 1797, 'o', 'UV', '', ''), (1291, 1797, 'o', 'SZ', 'Schwyz', 'Schwyz'), (1394, 1797, 'o', 'EI', '', ''), (1405, 1797, 'o', 'MA', '', ''), (1402, 1797, 'o', 'KU', '', ''), (1440, 1797, 'o', 'HO', '', ''), (1291, 1797, 'o', 'OW NW', 'Unterwalden', 'Unterwalden'),
    (1332, 1797, 'o', 'LU', 'Lucerne', 'Luzern'), (1386, 1797, 'o', 'LH', '', ''), (1405, 1797, 'o', 'LE', '', ''), (1407, 1797, 'o', 'LW', '', ''), (1415, 1797, 'o', 'LS', '', ''),
    (1351, 1797, 'o', 'ZH', 'Zurich', 'Zürich'), (1402, 1797, 'o', 'US', '', ''), (1408, 1797, 'o', 'HI', '', ''), (1409, 1797, 'o', 'BU', '', ''), (1415, 1797, 'o', 'AF', '', ''), (1452, 1797, 'o', 'KY', '', ''), (1484, 1797, 'o', 'SN', '', ''),
    (1386, 1797, 'o', 'GL', 'Glarus', 'Glarus'), (1365, 1797, 'o', 'ZG', 'Zug', 'Zug'),
    (1353, 1797, 'o', 'BE', 'Bern', 'Bern'), (1353, 1797, 'o', 'OH', '', ''), (1358, 1797, 'o', 'AB', '', ''), (1384, 1797, 'o', 'TB', '', ''), (1386, 1797, 'o', 'OB', '', ''), (1408, 1797, 'o', 'EM', '', ''), (1388, 1797, 'o', 'SE', '', ''), (1406, 1797, 'o', 'OA', '', ''), (1474, 1797, 'o', 'ER', '', ''),
    (1415, 1797, 'o', 'AA', 'Bernese Aargau', 'Berner Aargau'), (1475, 1797, 'o', 'AI', '', ''), (1536, 1797, 'o', 'VD LA', 'Vaud under Bern', 'Waadt unter Bern'), (1555, 1797, 'o', 'SA PE', '', ''), (1536, 1566, 'o', 'GX CW', '', ''),
    (1481, 1797, 'o', 'FR', 'Fribourg', 'Freiburg'), (1536, 1797, 'o', 'RO', '', ''), (1555, 1797, 'o', 'GY', '', ''), (1481, 1797, 'o', 'SO ST', 'Solothurn', 'Solothurn'), (1485, 1797, 'o', 'SD', '', ''),
    (1501, 1797, 'o', 'BS BL', 'Basel', 'Basel'), (1501, 1797, 'o', 'SH', 'Schaffhausen', 'Schaffhausen'), (1513, 1596, 'o', 'IR XR', 'Appenzell', 'Appenzell'), (1597, 1797, 'o', 'XR', 'Appenzell Outer Rhodes', 'Appenzell Ausserrhoden'), (1597, 1797, 'o', 'IR', 'Appenzell Inner Rhodes', 'Appenzell Innerrhoden'),
    # Allies
    (1353, 1480, 't', 'SO', 'Solothurn', 'Solothurn'), (1402, 1480, 't', 'ST', '', ''), (1352, 1797, 't', 'BI', '', ''), (1359, 1797, 't', 'GS', '', ''), (1403, 1410, 'w', 'IR XR', 'Appenzell', 'Appenzell'), (1411, 1512, 't', 'IR XR', 'Appenzell', 'Appenzell'), (1406, 1797, 't', 'NE', 'Neuchâtel', 'Neuenburg'),
    (1416, 1797, 't', 'VO', 'Valais', 'Wallis'), (1451, 1797, 't', 'FL', 'Abbey and town of St. Gallen', 'Abtei und Stadt St. Gallen'), (1468, 1797, 't', 'TO', 'Toggenburg', 'Toggenburg'), (1454, 1500, 't', 'SH', 'Schaffhausen', 'Schaffhausen'), (1458, 1797, 't', 'RJ', '', ''), (1400, 1500, 'w', 'BL', '', ''),
    (1367, 1497, 'v', 'GO', 'League of God’s House', 'Gotteshausbund'), (1395, 1496, 'v', 'GU', 'Grey League', 'Grauer Bund'), (1436, 1497, 'v', 'ZE', '', ''), (1497, 1497, 't', 'GU', 'Grey League', 'Grauer Bund'), (1498, 1798, 't', 'GU GO ZE', 'The Three Leagues', 'Drei Bünde', 9.6, 46.7), (1526, 1797, 't', 'GE', 'Geneva', 'Genf'),
    # Lands ruled by several members, and subjects of the allies
    (1415, 1797, 'u', 'BA DI', 'Baden', 'Baden'), (1415, 1797, 'u', 'FA', 'Freie Ämter', 'Freie Ämter'), (1460, 1797, 'u', 'TG', 'Thurgau', 'Thurgau'), (1483, 1797, 'u', 'SR', 'Sargans', 'Sargans'), (1490, 1797, 'u', 'RH', 'Rheintal', 'Rheintal'), (1437, 1797, 'u', 'UZ', 'Uznach and Gaster', 'Uznach und Gaster'),
    (1517, 1797, 'u', 'WE', 'Werdenberg', 'Werdenberg'), (1615, 1797, 'u', 'SX', '', ''), (1497, 1797, 'u', 'GA', '', ''), (1423, 1797, 'u', 'SW', '', ''), (1475, 1797, 'u', 'MU', '', ''), (1475, 1797, 'u', 'GD', '', ''), (1475, 1797, 'u', 'VU', 'Lower Valais', 'Unterwallis'),
    (1403, 1421, 'u', 'LV', 'Leventina', 'Leventina'), (1422, 1438, 'i', 'LV', '', ''), (1439, 1797, 'u', 'LV', 'Leventina', 'Leventina'), (1495, 1797, 'u', 'BN', '', ''), (1500, 1797, 'u', 'BZ', 'Bellinzona', 'Bellinzona'), (1512, 1797, 'u', 'LO', 'Locarno', 'Locarno'), (1512, 1797, 'u', 'LG', 'Lugano', 'Lugano'), (1512, 1797, 'u', 'MN', 'Mendrisio', 'Mendrisio'),
    (1512, 1796, 'u', 'VT', 'Valtellina', 'Veltlin'), (1410, 1421, 'u', 'OS', 'Ossola', 'Eschental'), (1422, 1511, 'i', 'OS', '', ''), (1512, 1515, 'u', 'OS', 'Ossola', 'Eschental'), (1536, 1569, 'u', 'CE', '', ''),
    # French time
    (1793, 1813, 'f', 'JU AR LN', 'Annexed by France', 'Von Frankreich annektiert'), (1798, 1813, 'f', 'JS MO BI', '', ''), (1798, 1813, 'f', 'GE', 'Geneva in France', 'Genf bei Frankreich'), (1798, 1805, 'n', 'NE', 'Neuchâtel', 'Neuenburg'), (1806, 1813, 'f', 'NE', 'Neuchâtel', 'Neuenburg'),
    (1814, 1814, 'n', 'NE', 'Neuchâtel', 'Neuenburg'), (1802, 1809, 'n', 'VO VU', 'Republic of Valais', 'Republik Wallis'), (1810, 1813, 'f', 'VO VU', 'Annexed by France', 'Von Frankreich annektiert'),
]
HELVETIC = {
    'Zurich~Zürich': f'{ZURICH} SN', 'Bern': 'BE AB TB EM SE OA ER SW', 'Oberland': 'OH OB SA', 'Léman': VAUD, 'Fribourg~Freiburg': 'FR GY MU RO', 'Solothurn': 'SO ST SD', 'Basel': 'BS BL', 'Aargau': 'AA', 'Baden': 'BA FA DI', 'Lucerne~Luzern': LUCERNE,
    'Waldstätten': f'UR UV {SCHWYZ.replace(" MA HO", "")} GS OW NW EN ZG', 'Linth': 'GL UZ RJ SR MA HO WE SX GA TO', 'Säntis': 'IR XR FL RH', 'Thurgau': 'TG', 'Schaffhausen': 'SH', 'Bellinzona': 'LV BN BZ', 'Lugano': 'LO LG MN'}
CANTONS = {
    'Zurich~Zürich': f'{ZURICH} DI', 'Bern': f'{BERN} SW SA', 'Lucerne~Luzern': LUCERNE, 'Uri': 'UR UV', 'Schwyz': f'{SCHWYZ} GS', 'Obwalden': 'OW', 'Nidwalden': 'NW', 'Glarus': 'GL', 'Zug': 'ZG', 'Fribourg~Freiburg': 'FR GY MU RO', 'Solothurn': 'SO ST SD', 'Basel': 'BS BL',
    'Schaffhausen': 'SH SN', 'Appenzell Outer Rhodes~Appenzell Ausserrhoden': 'XR', 'Appenzell Inner Rhodes~Appenzell Innerrhoden': 'IR', 'St. Gallen': 'FL TO RH WE SX GA SR RJ UZ', 'Graubünden': 'GU GO ZE', 'Aargau': 'AA BA FA FT', 'Thurgau': 'TG', 'Ticino~Tessin': TICINO, 'Vaud~Waadt': VAUD}


def cantons(first, last, table, status='o'):
    for name, units in table.items(): TERRITORY.append((first, last, status, units, *(name.split('~') * 2)[:2]))


cantons(1798, 1802, HELVETIC)
cantons(1798, 1801, {'Valais~Wallis': 'VO VU'})
cantons(1799, 1802, {'Rhaetia~Rätien': 'GU GO ZE'})
cantons(1801, 1802, {'Fricktal': 'FT'})
cantons(1803, 1813, {**CANTONS, 'Unterwalden': 'OW', 'Nidwalden': 'NW EN', 'Obwalden': ''})
cantons(1814, 1814, {**CANTONS, 'Nidwalden': 'NW EN'})
CANTONS |= {'Obwalden': 'OW EN', 'Bern': CANTONS['Bern'] + ' JU JS MO BI LN', 'Basel': 'BS BL AR', 'Valais~Wallis': 'VO VU', 'Neuchâtel~Neuenburg': 'NE', 'Geneva~Genf': 'GE'}
cantons(1815, 1832, CANTONS)
del CANTONS['Basel']
CANTONS |= {'Basel-Stadt': 'BS', 'Basel-Landschaft': 'BL AR'}
LEAGUE = {'Lucerne~Luzern', 'Uri', 'Schwyz', 'Obwalden', 'Nidwalden', 'Zug', 'Fribourg~Freiburg', 'Valais~Wallis'}
cantons(1833, 1844, CANTONS)
cantons(1845, 1847, {n: u for n, u in CANTONS.items() if n not in LEAGUE})
cantons(1845, 1847, {n: CANTONS[n] for n in LEAGUE}, 'q')
cantons(1848, 1978, CANTONS, 'd')
CANTONS |= {'Bern': CANTONS['Bern'].replace(' JU', ''), 'Jura': 'JU'}
cantons(1979, 1993, CANTONS, 'd')
CANTONS |= {'Bern': CANTONS['Bern'].replace(' LN', ''), 'Basel-Landschaft': 'BL AR LN'}
cantons(1994, 2025, CANTONS, 'd')
CANTONS |= {'Bern': CANTONS['Bern'].replace(' MO', ''), 'Jura': 'JU MO'}
cantons(2026, 9999, CANTONS, 'd')
TERRITORY = [row for row in TERRITORY if row[3]]
# Colour and name of each status, in the order of the key.
STATUSES = dict(
    h=('#7fa58f', 'Celtic and Raetian peoples', 'Keltische und rätische Völker'), r=('#b5524a', 'Roman Empire', 'Römisches Reich'), b=('#c25d78', 'Burgundians', 'Burgunder'), e=('#a08cc4', 'Frankish realm', 'Fränkisches Reich'), g=('#c25d78', 'Kingdom of Burgundy', 'Königreich Burgund'),
    i=('#6f8fc0', 'Italy, later Milan', 'Italien, später Mailand'), l=('#c9ad6a', 'Dukes, counts and lords', 'Herzöge, Grafen und Herren'), c=('#a58bc9', 'Lands of bishops and abbeys', 'Länder von Bischöfen und Abteien'), a=('#d8b13c', 'Habsburg', 'Habsburg'), s=('#7f9fb8', 'Savoy', 'Savoyen'),
    w=('#e3a27c', 'Free towns and valleys', 'Freie Städte und Täler'), o=('#cf3b32', 'Members of the Confederation with their lands', 'Orte der Eidgenossenschaft mit ihrem Gebiet'), t=('#e58a5c', 'Allies of the Confederation', 'Zugewandte Orte'), u=('#f0c795', 'Subject lands', 'Untertanengebiete'), v=('#8fae7c', 'Raetia and its leagues', 'Rätien und seine Bünde'),
    f=('#5f7fb5', 'France', 'Frankreich'), n=('#9a9385', 'Separate states', 'Eigene Staaten'), q=('#6b5a86', 'The Sonderbund', 'Sonderbund'), d=('#cf3b32', 'Cantons of the federal state', 'Kantone des Bundesstaats'))
# The outer border of these lands is thin, so that the Confederation stands out.
THIN = 'hrbegilcaswvfn'
# Buttons for the periods: first and last year, name, longitude, latitude and zoom.
VIEW = 8.25, 46.82, 62
PERIODS = [(*p, *VIEW) for p in [
    (-13000, -801, 'Ice Age to Bronze Age', 'Eiszeit bis Bronzezeit'), (-800, -16, 'Celts and Raetians', 'Kelten und Räter'), (-15, 400, 'Roman time', 'Römerzeit'), (401, 887, 'Burgundians, Alemanni and Franks', 'Burgunder, Alemannen und Franken'), (888, 1217, 'Kingdom of Burgundy and Zähringer', 'Königreich Burgund und Zähringer'),
    (1218, 1314, 'Free valleys and Habsburg', 'Freie Täler und Habsburg'), (1315, 1414, 'The eight old members', 'Die acht alten Orte'), (1415, 1473, 'Aargau, Zurich War and Thurgau', 'Aargau, Zürichkrieg und Thurgau'), (1474, 1515, 'Burgundian Wars to Marignano', 'Burgunderkriege bis Marignano'),
    (1516, 1617, 'Reformation', 'Reformation'), (1618, 1712, 'Grisons, peasants and religious wars', 'Bündner Wirren, Bauern und Glaubenskriege'), (1713, 1797, 'Old Confederation', 'Alte Eidgenossenschaft'), (1798, 1814, 'Helvetic Republic and Mediation', 'Helvetik und Mediation'), (1815, 1847, 'Restoration to Sonderbund', 'Restauration bis Sonderbund'),
    (1848, 1913, 'Federal state and railways', 'Bundesstaat und Eisenbahnen'), (1914, 1945, 'World wars', 'Weltkriege'), (1946, 2026, 'Modern Switzerland', 'Moderne Schweiz')]]
# Allied towns beyond today's border: first and last year, longitude, latitude, name.
POSTS = [(1466, 1797, 7.3389, 47.7486, 'Mulhouse, allied town', 'Mülhausen, zugewandter Ort'), (1463, 1689, 8.6247, 48.1681, 'Rottweil, allied town', 'Rottweil, zugewandter Ort')]


def features(name):
    return [(f['properties']['shapeName'].strip(), shape(f['geometry']).buffer(0)) for f in json.load(open(source / f'{name}.geojson'))['features']]


def solid(s): return unary_union([p for p in getattr(s, 'geoms', [s]) if p.geom_type in ('Polygon', 'MultiPolygon')])


def pieces(s): return [p for p in getattr(s, 'geoms', [s]) if p.geom_type == 'Polygon' and p.area]


def collect():
    """The municipalities of today for each unit."""
    parts = defaultdict(list)
    old = features('CHE-ADM2')
    tree = shapely.STRtree([s for _, s in old])
    by_district = {n: u for u, names in DISTRICTS.items() for n in names.split('|')}
    by_place = {n: u for u, names in PLACES.items() for n in names.split('|')}
    missing = (set(by_district) - {n for n, _ in old}) | {n for n, _ in old if n not in by_district}
    assert not missing, missing
    found = set()
    for name, s in features('CHE-ADM3'):
        hit = tree.query(s.representative_point(), predicate='within')
        # Liechtenstein, Campione and Büsingen are not in the districts.
        if len(hit) == 0 and name != 'Vacallo': continue
        found.add(name)
        parts[by_place.get(name) or (by_district[old[hit[0]][0]] if len(hit) else 'MN')].append(s)
    assert set(by_place) <= found, set(by_place) - found
    for name, s in features('FRA-ADM3'):
        if name == 'Gex': parts['GX'].append(s)
        if name == 'Thonon-les-Bains':
            west = Polygon([*DRANSE, (5.5, 46.0), (5.5, 46.7)])
            parts['CW'].append(s & west); parts['CE'].append(s - west)
    for name, s in features('ITA-ADM3'):
        if name == 'Sondrio': parts['VT'].append(s)
        if name.startswith('Verban'): parts['OS'].append(s & Polygon(OSSOLA))
    return {u: unary_union(p) for u, p in parts.items()}


def cells(units):
    """Units without gaps or overlaps between them: small gaps go to a neighbour."""
    whole = unary_union([s.buffer(.0008) for s in units.values()]).buffer(-.0008)
    whole = unary_union([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > .0003]) for p in pieces(whole)])
    taken, found = None, {}
    for u in units:
        near = box(*units[u].bounds).buffer(.03)
        others = unary_union([units[v] & near for v in units if v != u and near.intersects(box(*units[v].bounds))])
        wide = (units[u].buffer(.01, quad_segs=2) - others) | units[u]
        if taken is not None: wide = wide - taken
        found[u] = wide & whole
        taken = found[u] if taken is None else taken | found[u]
    return {u: solid(shapely.set_precision(s, 1e-5)) for u, s in found.items()}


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
            areas[index[key]].append(pack(ring.coords, unit))
            c = list(ring.coords)
            for a, b in zip(c, c[1:]): owner[tuple(sorted((a, b)))].add(key)
    shared = defaultdict(list)
    for stretch, keys in owner.items(): shared[tuple(sorted(keys))].append(stretch)
    borders = []
    for keys, stretches in sorted(shared.items()):
        s = linemerge(stretches)
        borders += [[-1 if len(keys) == 1 else index[keys[0]], index[keys[-1]], *pack(l.coords, unit)] for l in getattr(s, 'geoms', [s])]
    return areas, borders


print('land')
units = cells(collect())
index = {u: i for i, u in enumerate(units)}
merged = linemerge(unary_union([s.boundary for s in units.values()]))
arcs = list(getattr(merged, 'geoms', [merged]))
coarse, fine = layer(arcs, units, index, .002, 1000), layer(arcs, units, index, .0004, 10000)
home = [u for u in units if u not in ('GX', 'CW', 'CE', 'VT', 'OS')]

# Each unit has one ruler in each year.
rows, spans = [], defaultdict(list)
for first, last, status, names, *name in TERRITORY:
    names = names.split()
    assert status in STATUSES and first <= last, name
    for u in names:
        index[u]
        spans[u].append((first, last, status, name[0]))
    at = name[2:]
    if name[0] and not at:
        s = max(pieces(unary_union([units[u] for u in names])), key=lambda p: p.area)
        c = shapely.maximum_inscribed_circle(s.simplify(.004), tolerance=.01).coords[0]
        at = round(c[0], 3), round(c[1], 3)
    rows.append([first, last, status, [index[u] for u in names], *name[:2], *(at or (0, 0))])
for u, held in spans.items():
    held.sort()
    for (a, b, *x), (c, d, *y) in zip(held, held[1:]):
        if c <= b: print('  twice', u, (a, b, *x), (c, d, *y))
        # Free of a known ruler: the end of Rome, and the last months of 1814.
        if u in home and c > b + 1 and not (b == 400 or b == 1813 and c == 1815): print('  gap', u, b, c)

# Towns and sites.
towns, sites = [], []
for text in open(root / 'data/switzerland-places.txt', encoding='utf-8'):
    if text.startswith('#') or not text.strip(): continue
    head, at, *names = [part.strip() for part in text.split('|')]
    kind, rank, span = head.split()
    first, last = re.fullmatch(r'(-?\d+)(?:-(-?\d*))?', span).groups()
    row = [int(rank), int(first), int(last or 9999), *map(float, at.split(',')), *names]
    if kind == 't': towns.append(row)
    else: sites.append([kind, *row])
towns.sort(key=lambda t: (t[0], t[5]))
print(len(towns), 'towns,', len(sites), 'sites')

print('water')
region = unary_union([units[u] for u in units]).buffer(.01)
shapely.prepare(region)
table = pq.read_table(source / 'ov-water.parquet')
rivers, lakes = defaultdict(list), []
for data, names, kind in zip(*(table.column(c).to_pylist() for c in ('geometry', 'names', 'class'))):
    g, name = shapely.from_wkb(data), (names or {}).get('primary')
    if 'Line' in g.geom_type:
        if kind == 'river' and name and region.intersects(g): rivers[name].append(g)
    elif kind in ('lake', 'water', 'reservoir') and 'Polygon' in g.geom_type and g.area > .00006 and region.intersects(g): lakes += pieces(g)


def lines(tolerance, unit, least):
    for group in rivers.values():
        s = linemerge(group) if len(group) > 1 else group[0]
        for l in getattr(s, 'geoms', [s]):
            if l.length > least and region.intersects(l): yield pack(l.simplify(tolerance).coords, unit)


def ponds(tolerance, unit, least): return [pack(p.simplify(tolerance).exterior.coords, unit) for p in lakes if p.area > least]


# Monuments: kinds as names, usual first year, file, names of a single one and usual last year, 0 if none.
print('monuments')
KINDS = [('Castles', 'Burgen', 1100, 'castle', 'Castle', 'Burg', 0), ('Monasteries', 'Klöster', 1050, 'abbey', 'Monastery', 'Kloster', 0), ('Forts', 'Festungswerke', 1850, 'fort', 'Fort', 'Festungswerk', 0)]
best = {}
for number, kind in enumerate(KINDS):
    for r in json.load(open(source / f'm_{kind[3]}.json'))['results']['bindings']:
        at = re.fullmatch(r'Point\((-?[\d.]+) (-?[\d.]+)\)', r['at']['value'], re.I)
        if at and region.contains(shapely.Point(*map(float, at.groups()))): best[r['i']['value']] = (number, *map(float, at.groups()), r['iLabel']['value'])
grid, named = defaultdict(list), []
for kind, x, y, name in sorted(best.values()):
    grid[kind, int(x * 4), int(y * 4)].append((x, y))
    if len(name) < 40 and not re.match(r'Q\d+$|[\d-]+$', name): named.append([kind, round(x, 4), round(y, 4), name])
monuments = dict(kinds=[[*k[:3], *k[4:6], k[2], k[6]] for k in KINDS], cells=[[k[0], *pack(sorted(p), 10000)] for k, p in sorted(grid.items())], names=named)


def save(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    (out / f'{name}.json').write_text(text, encoding='utf-8')
    print(name, len(text) // 1000, 'kB', len(gzip.compress(text.encode())) // 1000, 'kB compressed')
save('map', dict(units=list(index), statuses=STATUSES, periods=PERIODS, rows=rows, thin=THIN, areas=coarse[0], borders=coarse[1], towns=towns, sites=sites, posts=POSTS, rings=[], walls=[], lakes=ponds(.001, 1000, .0004),
                 hint=['Zoom in for rivers, castles, monasteries and forts.', 'Näher heran: Flüsse, Burgen, Klöster und Festungen.']))
save('detail', dict(areas=fine[0], borders=fine[1], rivers=list(lines(.0005, 10000, .06)), lakes=ponds(.0003, 10000, .0001)))
save('monuments', monuments)
