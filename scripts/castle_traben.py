"""Heights, river and fortress plan for Grevenburg and Mont Royal: python3 scripts/castle_traben.py FOLDER

FOLDER holds the open one metre ground tiles of LVermGeoRP (dgm1_32_EEE_NNNN_1_rp_*.tif, geobasis-rlp.de, dl-de/by-2-0) for
UTM 362-366 / 5532-5539. Writes src/castles/towns/traben.js, which traben.js reads: the land of both castles every 40 m, that of the
fortress every 10 m, the plateau as it was before the fortress was blown up, the Moselle, and the works of Mont Royal.
The works are read off the French plan of about 1695 (Karte der Festung Mont Royal, public domain, Wikimedia Commons), turned so
that north is up. PLACE lays its pixels on the laser survey: curtain, casemates, ravelin and hornwork of today lie on it.
"""
import base64
import json
import math
import sys
from pathlib import Path

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.features import shapes
from rasterio.transform import from_origin
from scipy import ndimage
from shapely import contains_xy
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge, unary_union

GREV, MONT = (7.11589, 49.94665), (7.11556, 49.97425)
ZERO = {'g': 236, 'm': 286}

# Places in pixels of the plan. Rings run with the clock.
OUT = '1378,167 1443,223 1492,203 1497,227 1519,311 1592,283 1592,382 1616,380 1607,541 1578,554 1597,656 1617,674 1612,695 1662,820 1731,995 1653,992 1646,1018 1621,1012 1571,1118 1511,1075 1505,1092 1489,1088 1477,1266 1415,1232 1402,1247 1387,1232 1309,1286 1282,1204 1264,1208 1260,1191 1174,1188 1262,1020 1248,1013 1248,1001 1177,1003 1191,897 1165,888 1175,858 1137,835 1208,696 1231,695 1254,572 1240,543 1262,521 1288,381 1280,377 1276,232 1310,234 1317,213 1338,222 1342,215'
WORKS = {
    'town': '1301,393 1382,411 1386,420 1380,428 1369,430 1370,443 1390,443 1520,452 1524,447 1519,437 1512,432 1514,424 1604,411 1596,530 1566,544 1583,667 1600,667 1607,679 1601,695 1589,697 1618,846 1652,853 1692,965 1605,961 1598,953 1600,945 1610,940 1606,926 1598,920 1452,955 1444,963 1444,974 1463,975 1466,987 1384,1032 1343,958 1347,950 1357,949 1366,953 1372,943 1368,933 1272,826 1262,825 1248,834 1250,846 1240,856 1165,810 1216,706 1240,704 1267,562 1252,548 1274,532',
    'north': '1290,262 1340,267 1343,277 1334,284 1336,299 1350,292 1440,282 1444,277 1440,268 1434,263 1436,253 1483,237 1532,403 1505,406 1462,415 1310,372 1290,370',
    'south': '1318,984 1337,991 1332,1008 1371,1075 1440,1038 1443,1022 1464,1028 1452,1217 1396,1186 1400,1177 1409,1175 1412,1167 1405,1160 1290,1128 1284,1134 1288,1143 1297,1150 1293,1160 1225,1157',
    'moonNorth': '1382,203 1417,237 1418,245 1355,255 1354,247',
    'east': '1511,328 1570,316 1569,400 1543,403',
    'moonWest': '1237,881 1313,955 1299,970 1213,971 1225,895',
    'moonEast': '1485,1005 1592,975 1594,990 1557,1072 1486,1021',
    'moonSouth': '1302,1177 1373,1194 1365,1212 1323,1241 1302,1190',
}
LINES = {
    'tenailles': ['1348,271 1395,275 1428,261', '1390,417 1450,436 1503,428', '1251,861 1300,888 1337,947', '1475,983 1525,957', '1530,958 1593,961', '1301,1158 1343,1158', '1350,1160 1386,1180'],
    'bridges': ['1391,249 1396,290', '1423,403 1424,448', '1274,919 1316,876', '1267,969 1267,991', '1527,994 1524,942', '1340,1187 1347,1143', '1362,238 1347,219'],
    'camp': ['1202,1129 1091,1076 1078,1098 1050,1095 1040,1120 1092,1222 1032,1285 1036,1300 1028,1363 1000,1480 975,1485 940,1550 947,1638 962,1640 955,1760 938,1760 925,1845 952,1915 968,1918 940,2115 922,2115 902,2215 914,2222 897,2405 975,2420 978,2410 1100,2440 1103,2455 1188,2502 1258,2460 1262,2445 1355,2420 1368,2432 1447,2418 1480,2360 1465,2345 1515,2285 1535,2285 1580,2245 1587,2160 1570,2155 1640,2030 1662,2025 1704,1965 1692,1910 1672,1905 1727,1785 1752,1785 1815,1722 1812,1650 1797,1650 1803,1540 1818,1535 1832,1495 1557,1548 1527,1284'],
    'way': ['1477,1266 1532,1284 1544,1268 1600,1300 1625,1238 1595,1188 1611,1178 1613,1160 1718,1124 1738,1131 1742,1110 1808,1116 1806,1052 1782,1031'],
    'walls': ['1782,1031 1930,985 2065,943', '1047,1092 1040,1072 850,1066 812,1130 705,1105'],
}
AREAS = {
    'blocks': ['1342,504 1411,508 1398,578 1329,567', '1424,522 1482,533 1471,592 1413,582', '1501,514 1535,517 1548,603 1487,593', '1327,580 1395,592 1388,632 1319,622', '1315,634 1386,646 1379,686 1309,673',
               '1283,682 1375,698 1366,756 1274,740', '1390,701 1448,711 1437,769 1380,758', '1465,714 1542,728 1531,786 1455,773', '1308,757 1363,767 1357,808 1335,805 1306,777', '1378,770 1434,780 1424,837 1390,831 1391,815 1369,811',
               '1453,784 1528,797 1516,853 1443,840', '1539,801 1554,803 1566,863 1529,857', '1385,842 1422,848 1417,879 1393,873 1382,857', '1441,853 1515,865 1511,883 1470,893 1436,884', '1484,607 1501,609 1497,638 1479,634', '1472,675 1490,677 1486,704 1467,701',
               '1313,350 1388,341 1385,392 1312,370', '1467,315 1488,319 1512,404 1463,414'],
    # Long barracks and the houses of the officers at their ends.
    'long': ['1347,480 1389,483 1389,492 1346,490', '1461,489 1532,494 1531,503 1460,499', '1314,503 1327,504 1304,638 1292,637', '1271,768 1280,763 1325,810 1315,818', '1375,882 1383,874 1413,911 1406,916', '1456,906 1570,877 1573,889 1458,918', '1555,734 1569,732 1588,840 1573,842', '1328,1053 1345,1057 1327,1105 1310,1099', '1395,1074 1415,1076 1406,1129 1386,1123'],
    'ends': ['1389,480 1416,482 1415,498 1388,495', '1433,482 1462,483 1460,502 1431,498', '1315,475 1336,478 1333,504 1312,501', '1287,637 1305,640 1299,670 1280,667', '1313,818 1328,809 1343,826 1330,841', '1354,867 1370,855 1384,873 1372,884', '1427,909 1455,903 1458,920 1432,929', '1571,843 1592,839 1595,866 1574,867'],
    'powder': ['1562,470 1573,470 1573,489 1562,489', '1223,785 1242,774 1247,784 1228,794', '1599,883 1618,882 1619,893 1600,893'],
    'gates': ['1384,301 1394,300 1395,309 1385,310', '1402,298 1413,297 1414,306 1403,307', '1411,459 1421,459 1421,469 1410,468', '1429,460 1440,461 1439,470 1429,469', '1316,857 1322,852 1329,860 1322,865', '1327,873 1333,867 1341,876 1335,882'],
    'church': ['1478,642 1510,648 1512,641 1526,644 1525,652 1534,653 1539,662 1534,676 1521,674 1519,682 1505,680 1506,672 1473,666'],
    'redoubts': ['1558,1240 1593,1225 1600,1236 1587,1268 1560,1253', '1748,1080 1775,1051 1785,1062 1785,1090 1755,1088'],
    'posts': ['2146,1372 2158,1372 2158,1384 2146,1384', '2172,1790 2184,1790 2184,1802 2172,1802', '2238,2252 2250,2252 2250,2264 2238,2264'],
}


# Edges of the works without a rampart, open towards the main wall: numbers of their first corners.
GORGE = {'town': [], 'north': [12, 13, 14, 15], 'south': [0, 1, 2, 3, 4, 5], 'moonNorth': [2], 'east': [2, 3], 'moonWest': [0], 'moonEast': [0], 'moonSouth': [0]}
# Cross section of a rampart: metres behind the wall and above the old ground. Kinds of ground: 0 grass, 1 inner wall, 2 walk, 3 court.
SECTION = [(.5, 4.6, 0), (2.4, 6, 0), (7, 6.6, 0), (7.5, 5.4, 1), (9, 5.3, 2), (9.6, 4.6, 2), (15, 4.6, 2), (20.5, 0, 0)]


def strips(ring, gorge, lower):
    """The top of a work in level or leaning pieces: [kind, rings of x, z, height]."""
    work, n = Polygon(ring).buffer(0), len(ring)
    line = unary_union([LineString([ring[i], ring[(i + 1) % n]]) for i in range(n) if i not in gorge])
    line = linemerge(line) if line.geom_type != 'LineString' else line
    out, last = [], None
    many = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > .3]
    for d, h, kind in SECTION:
        area = line.buffer(d, join_style=2, cap_style=2, mitre_limit=3).intersection(work)
        if last:
            before, height, _, near = last
            for p in many(area.difference(before)):
                def tall(c):
                    a, b = near.distance(Point(c)), area.boundary.distance(Point(c))
                    return h if b < .02 and a > .02 and work.boundary.distance(Point(c)) > .02 else height if a < .02 and b > .02 else height + (h - height) * max(0, min(1, (line.distance(Point(c)) - was) / (d - was)))
                out.append([kind, [[(x, z, tall((x, z)) - lower) for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors)]])
        else:
            out += [[2, [[(x, z, h - lower) for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors)]] for p in many(area)]
        last, was = (area, h, kind, area.boundary), d
    out += [[3, [[(x, z, 0) for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors)]] for p in many(work.difference(last[0]))]
    return out


def frames():
    away = {n: Transformer.from_crs('EPSG:25832', f'+proj=aeqd +lat_0={p[1]} +lon_0={p[0]} +units=m +ellps=WGS84', always_xy=True) for n, p in (('g', GREV), ('m', MONT))}
    return away


def place(away, x, y):
    """Metres in the frame of Mont Royal of a pixel of the plan."""
    u, v, r = (x - 1445) * .94197, (y - 800) * .94197, math.radians(-3.6315)
    e, s = u * math.cos(r) - v * math.sin(r) + 16.44, u * math.sin(r) + v * math.cos(r) - 242.72
    a, b = away['m'].transform(364850 + e, 5537300 - s)
    return a, -b


def zigzag(numbers):
    out = bytearray()
    for d in numbers:
        z = d * 2 if d >= 0 else -d * 2 - 1
        while z > 127:
            out.append(z & 127 | 128)
            z >>= 7
        out.append(z)
    return base64.b64encode(bytes(out)).decode()


def pack(rows):
    """16 bit heights in decimetres as steps from the point to the west (first column: to the north), one or two bytes each."""
    return zigzag([int(v) - int(row[i - 1] if i else rows[j - 1][0] if j else 0) for j, row in enumerate(rows) for i, v in enumerate(row)])


def main(folder):
    away = frames()
    ground = np.full((8000, 5000), np.nan, 'float32')
    for f in Path(folder).glob('dgm1_32_36?_553?_1_rp_*.tif'):
        e, n = (int(v) for v in f.name.split('_')[2:4])
        if 362 <= e < 367 and 5532 <= n < 5540:
            with rasterio.open(f) as d:
                ground[(5539 - n) * 1000:(5540 - n) * 1000, (e - 362) * 1000:(e - 361) * 1000] = np.where(d.read(1) > 0, d.read(1), np.nan)
    print('missing', np.isnan(ground).mean())

    def sample(img, frame, xs, zs):
        x, z = np.meshgrid(xs, zs)
        e, n = away[frame].transform(x, -z, direction='INVERSE')
        return ndimage.map_coordinates(img, [5540000 - n - .5, e - 362000 - .5], order=1, mode='nearest')

    fold = Path(__file__).resolve().parents[1] / 'src/castles/towns/traben.js'
    ox, oz = (lambda e, n: (round(e, 1), round(-n, 1)))(*away['g'].transform(*away['m'].transform(0, 0, direction='INVERSE')))
    grids = {}
    soft = ndimage.uniform_filter(ground, 21)
    grids['wide'] = [-2680, -5400, 40, sample(soft, 'g', np.arange(-2680, 2001, 40), np.arange(-5400, 2281, 40))]
    grids['fort'] = [-400, -680, 10, sample(ndimage.uniform_filter(ground, 5), 'm', np.arange(-400, 341, 10), np.arange(-680, 561, 10))]

    to = lambda text: [place(away, *map(float, p.split(','))) for p in text.split()]
    out = Polygon(to(OUT)).buffer(0)
    works = {n: Polygon(to(t)).buffer(0) for n, t in WORKS.items()}
    # The plateau before 1698: today's heights within the outer line, without its walls and ditches.
    xs, zs = np.arange(-400, 341, 5), np.arange(-680, 561, 5)
    y = sample(ground, 'm', xs, zs)
    inner = out.buffer(-8)
    m = contains_xy(inner, *np.meshgrid(xs, zs)).astype('float32')
    y = np.where(m > 0, y, 0)
    many = ndimage.gaussian_filter(m, 9, truncate=9)
    low = ndimage.gaussian_filter(y, 9, truncate=9) / np.maximum(many, 1e-12)
    near = ndimage.distance_transform_edt(m < .5, return_distances=False, return_indices=True)
    low = np.where(many > 1e-4, low, low[tuple(near)])
    grids['old'] = [-400, -680, 40, low[::8, ::8]]

    # The Moselle: level ground at the height of the water, above and below the lock of Enkirch.
    small = ground[2::5, 2::5]
    rivers = []
    for low, high, level in ((100.2, 101.35, 101.2), (90, 94.6, 94.2)):
        wet = ndimage.binary_closing(ndimage.binary_opening((small > low) & (small < high), iterations=3), iterations=2)
        for g, v in shapes(wet.astype('uint8'), mask=wet, transform=from_origin(362000, 5540000, 5, 5)):
            p = Polygon(g['coordinates'][0], [h for h in g['coordinates'][1:] if Polygon(h).area > 3000]).simplify(6)
            if p.area > 60000:
                rivers.append([level, [[[round(a), round(-b)] for a, b in (away['g'].transform(*c) for c in r.coords[:-1])] for r in (p.exterior, *p.interiors)]])
    one = lambda r: [[round(a, 1), round(b, 1)] for a, b in r]
    ring = lambda p: one(p.exterior.coords[:-1])
    old = {n: to(t) for n, t in WORKS.items()}
    surface, count = [], 0
    for n, r in old.items():
        all_ = strips(r, GORGE[n], 1.6 if n.startswith('moon') or n == 'east' else 0)
        surface.append(len(all_))
        for kind, rings in all_:
            surface += [kind, len(rings)]
            for q in rings:
                surface.append(len(q))
                count += len(q)
                at = (0, 0, 0)
                for c in q:
                    c = tuple(round(v * 10) for v in c)
                    surface += [a - b for a, b in zip(c, at)]
                    at = c
    print('surface', count)
    parts = lambda p: [[ring(q), *[one(h.coords[:-1]) for h in q.interiors]] for q in getattr(p, 'geoms', [p]) if q.area > 30]
    solid = unary_union([w for w in works.values()])
    moat = out.buffer(-10).buffer(-3).buffer(3).difference(solid.buffer(.01)).simplify(.4)
    cut = moat.boundary.difference(solid.buffer(.6))
    cut = linemerge(cut) if cut.geom_type != 'LineString' else cut
    data = {
        'offset': [ox, oz], 'rivers': rivers, 'out': ring(out), 'works': {n: one(r) for n, r in old.items()}, 'gorge': GORGE,
        'moat': parts(moat), 'way': parts(out.difference(moat).difference(solid).simplify(.3)),
        'scarp': [one(q.coords) for q in getattr(cut, 'geoms', [cut]) if q.length > 2],
        **{n: [one(to(t)) for t in lines] for n, lines in LINES.items() if n != 'way'}, 'path': one(to(LINES['way'][0])),
        **{n: [one(to(t)) for t in lines] for n, lines in AREAS.items()},
    }
    lines = ['// Written by scripts/castle_traben.py. Heights: GeoBasis-DE / LVermGeoRP, dl-de/by-2-0, changed. Works: French plan of about 1695.', 'export const heights={']
    for n, (x, z, step, v) in grids.items():
        v = np.round(v * 10).astype(int)
        lines.append(f"  {n}:[{x},{z},{step},{v.shape[1]},'{pack(v.tolist())}'],")
    lines += ['}', f"export const surface='{zigzag(surface)}'", 'export const plan={'] + [f'  {n}:{json.dumps(v, separators=(",", ":"))},' for n, v in data.items()] + ['}']
    fold.write_text('\n'.join(lines).replace('"', '') + '\n')
    print(fold.stat().st_size, 'bytes; offset', ox, oz, 'moat', len(data['moat']), 'way', len(data['way']), 'river', [[len(q) for q in r[1]] for r in rivers], 'old', grids['old'][3].min(), grids['old'][3].max())


main(sys.argv[1])
