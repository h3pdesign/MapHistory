"""The shore of the Elbe in the 3D view of Dresden: python3 scripts/elbe.py SOURCES

Run it after scripts/city3d.py dresden and scripts/cityhouses.py SOURCES dresden, because it changes what they write:
  data/plans/dresden-town.txt, public/plans/dresden-town.json   two outlines of the river, until 1856 and from 1857 on
  public/plans/dresden-town.dem                                 the years of trees that stood in the river
  public/plans/dresden.dem                                      the ground up to 140 metres beside the river

From 1857: the water of the official map 1:25,000 of 1938 (Messtischblatt 4948), read by its blue, and the walls of the quays from the
outline of today, which the map draws up to 10 metres off. OpenStreetMap has the river at low water, with banks of gravel that are
up to 50 metres wide. Until 1856: the survey of about 1781 (Meilenblatt), read by hand. It draws the river much wider, but it does not
fit the map of today exactly, so no more than 60 metres are added.
The ground: heights of the survey's terrain model (DGM), asked for one by one on lines across the bank every 75 metres. SOURCES keeps
the map and the heights. Needs numpy, scipy, shapely, pyproj and opencv. Takes some three minutes, later a few seconds.
"""
import concurrent.futures
import json
import re
import sys
import urllib.request
from pathlib import Path

import cv2
import numpy as np
import shapely
from pyproj import Transformer
from scipy.ndimage import gaussian_filter1d, median_filter
from shapely.geometry import Polygon

SOURCES, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parents[1]
WMS = 'https://geodienste.sachsen.de/wms_geosn_{}/guest?SERVICE=WMS&VERSION=1.1.1&STYLES=&SRS=EPSG:25833&FORMAT=image/png'
LEFT, TOP, WIDE, HIGH = 408300, 5659500, 7200, 3200  # the piece of the map around the river, EPSG:25833, two pixels to a metre
BOX, NX, NY, RIVER = (13.695, 51.028, 13.785, 51.078), 394, 348, 104.5  # `ground` and `river` in src/dresden3d.js
to = Transformer.from_crs(4326, 25833, always_xy=True)
back = Transformer.from_crs(25833, 4326, always_xy=True)
ACROSS = [0, 3, 6, 12, 20, 32, 48, 70, 100, 140]
# The water below the Marienbrücke, where the map draws none.
BRIDGE = [(13.73029, 51.06222), (13.73082, 51.06132), (13.73129, 51.06050), (13.73183, 51.05963), (13.73439, 51.05992), (13.73374, 51.06081), (13.73350, 51.06149), (13.73327, 51.06229)]
# The banks about 1781 in pixels of three pictures of the Meilenblatt, whose west, north, and degrees of a pixel come first. The right
# bank runs upstream, the left one back.
WEST, MIDDLE, EAST = (13.690, 51.082, .045 / 1876, .03 / 1987), (13.725, 51.064, .032 / 2000, .015 / 1490), (13.745, 51.077, .045 / 1876, .03 / 1987)
BANKS = [
    (WEST, '100,1130 208,1080 290,980 345,900 385,800 400,700 415,590 480,490 560,420 640,370 730,330 780,308 940,300 1060,310 1130,350 1210,390 1265,470 1300,570 1335,645 1400,730 1480,800 1550,865 1640,935 1740,1040 1800,1120 1840,1200 1860,1340'),
    (MIDDLE, '612,290 640,440 690,560 750,660 820,740 910,800 1000,835 1090,850 1200,835 1350,780 1450,710 1550,650 1640,595'),
    (EAST, '370,1180 470,1110 600,1015 690,950 780,890 900,865 970,845 1050,805 1200,790 1330,760 1440,740 1600,745 1700,790 1850,850'),
    (EAST, '1850,960 1667,915 1560,900 1380,912 1200,930 1130,950 1050,975 950,1005 850,1050 760,1100 660,1170 560,1240 470,1310 380,1370 280,1430 200,1470'),
    (MIDDLE, '1440,985 1330,1005 1230,1022 1150,1050 1080,1062 1020,1045 960,1020 880,1005 850,992 790,950 740,890 700,845 690,800 640,770 590,710 540,640 490,570 450,500 420,420 405,330 400,260 425,180'),
    (WEST, '1735,1220 1700,1170 1640,1140 1590,1100 1545,1040 1500,1000 1480,955 1430,900 1380,830 1290,740 1250,650 1210,570 1150,470 1080,420 990,395 900,405 810,430 755,470 700,520 700,590 680,650 620,705 550,745 520,790 515,870 470,960 430,1040 380,1090 310,1130 208,1190 100,1250'),
]


def ask(url):
    for _ in range(4):
        try:
            return urllib.request.urlopen(url, timeout=60).read()
        except OSError as error:
            last = error
    raise last


def old_map():
    path = SOURCES / 'elbe-1938.png'
    if not path.exists():
        def tile(at):
            x, y = LEFT + at[0], TOP - at[1]
            data = ask(WMS.format('hist') + f'&REQUEST=GetMap&LAYERS=messtischblatt_vor_1945&BBOX={x},{y - 800},{x + 800},{y}&WIDTH=1600&HEIGHT=1600')
            return at, cv2.imdecode(np.frombuffer(data, np.uint8), 1)
        image = np.zeros((HIGH * 2, WIDE * 2, 3), np.uint8)
        with concurrent.futures.ThreadPoolExecutor(6) as pool:
            for (x, y), part in pool.map(tile, [(x, y) for x in range(0, WIDE, 800) for y in range(0, HIGH, 800)]):
                image[y * 2:y * 2 + 1600, x * 2:x * 2 + 1600] = part
        cv2.imwrite(str(path), image)
    return cv2.imread(str(path)).astype(int)


def metres(points):
    return Polygon(np.c_[to.transform(*np.array(points).T)])


def largest(shape):
    return max(shapely.get_parts(shape), key=lambda part: part.area)


def smooth(shape, reach, step=6):
    edge = shape.exterior
    points = np.array([edge.interpolate(i * step).coords[0] for i in range(int(edge.length / step))])
    return Polygon(gaussian_filter1d(points, reach / step, axis=0, mode='wrap')).buffer(0)


def rivers():
    items = json.loads((ROOT / 'public/plans/dresden.json').read_text())['items']

    def shape(item):
        whole = Polygon()
        for ring in item[10]:
            whole = whole.symmetric_difference(metres(np.cumsum(np.reshape(ring, (-1, 2)), axis=0) / 1e6).buffer(0))
        return whole
    today = shape(next(i for i in items if i[0] == 'h' and i[1] == 0 and not i[5]))
    harbours = shapely.union_all([shape(i).buffer(16, join_style=2) for i in items if i[0] == 'h' and re.search('hafen|Hafen', i[5])])

    image = old_map()
    disc = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    blue = (image[..., 0] - image[..., 2] > 60).astype(np.uint8)
    blue = cv2.morphologyEx(cv2.morphologyEx(blue, cv2.MORPH_CLOSE, disc(41)), cv2.MORPH_OPEN, disc(31))
    rings, _ = cv2.findContours(blue, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    water = shapely.union_all([Polygon(r[:, 0]).buffer(0) for r in rings if cv2.contourArea(r) > 250000])
    water = shapely.transform(water, lambda p: np.c_[LEFT + p[:, 0] / 2, TOP - p[:, 1] / 2])
    # The gaps at the bridges are closed. Harbours have outlines and years of their own.
    water = largest(water.buffer(48).buffer(-48).union(metres(BRIDGE)).difference(harbours).buffer(-25).buffer(25))
    new = smooth(Polygon(water.exterior).buffer(45).buffer(-45), 18)
    new = smooth(largest(new.union(today.intersection(new.buffer(16))).buffer(6).buffer(-6)), 9)

    old = smooth(metres([(w + x * a, n - y * b) for (w, n, a, b), line in BANKS for x, y in (map(int, p.split(',')) for p in line.split())]), 14)
    old = smooth(old.intersection(new.buffer(60)).union(new).buffer(20).buffer(-40).buffer(20).union(new), 14)
    frame = metres([(BOX[0] - .0005, BOX[1] - .001), (BOX[2] + .0005, BOX[1] - .001), (BOX[2] + .0005, BOX[3] + .001), (BOX[0] - .0005, BOX[3] + .001)])
    return [largest(r.intersection(frame)).simplify(.4) for r in (old, new)]


def heights(river, step=75):
    """The bank along the river: metres along its outline, and the height at each distance of ACROSS."""
    edge = shapely.geometry.polygon.orient(river).exterior
    path = SOURCES / 'elbe-banks.json'
    if not path.exists():
        points = []
        for i in range(int(edge.length / step)):
            a, b = (np.array(edge.interpolate(i * step + d).coords[0]) for d in (0, 4))
            u = (b - a) / np.hypot(*(b - a))
            points += [a + np.array([u[1], -u[0]]) * far for far in ACROSS]

        def height(p):
            x, y = p
            text = ask(WMS.format('hoehe') + f'&REQUEST=GetFeatureInfo&LAYERS=gelaendehoehe&QUERY_LAYERS=gelaendehoehe&BBOX={x - 5},{y - 5},{x + 5},{y + 5}&WIDTH=11&HEIGHT=11&X=5&Y=5&INFO_FORMAT=text/plain').decode('utf8', 'replace')
            found = re.search(r'HOEHE DHHN: ([\d,]+)', text)
            return float(found[1].replace(',', '.')) if found else RIVER
        with concurrent.futures.ThreadPoolExecutor(10) as pool:
            path.write_text(json.dumps(list(pool.map(height, points))))
    rows = np.reshape(json.loads(path.read_text()), (-1, len(ACROSS)))
    # The dams of today's bridges and single walls go.
    return edge, median_filter(rows, (3, 1), mode='wrap')


def ground(river):
    edge, rows = heights(river)
    path = ROOT / 'public/plans/dresden.dem'
    data = np.frombuffer(path.read_bytes(), '<i2').copy()
    lon, lat = np.meshgrid(np.linspace(BOX[0], BOX[2], NX), np.linspace(BOX[3], BOX[1], NY))
    x, y = to.transform(lon.ravel(), lat.ravel())
    points = shapely.points(x, y)
    far = shapely.distance(river, points)
    items = json.loads((ROOT / 'public/plans/dresden.json').read_text())['items']
    harbours = shapely.union_all([metres(np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6).buffer(20) for i in items if i[0] == 'h' and re.search('hafen|Hafen', i[5]) for r in i[10]])
    inner = (lon.ravel() > BOX[0] + .0012) & (lon.ravel() < BOX[2] - .0012)
    near = (far < ACROSS[-1]) & inner & ~shapely.contains(harbours, points)
    old = data[:NX * NY] / 10
    for i in np.flatnonzero(near):
        s = edge.project(points[i]) / edge.length * len(rows)
        a, t = int(s) % len(rows), s % 1
        row = rows[a] * (1 - t) + rows[(a + 1) % len(rows)] * t
        height = max(RIVER + min(1, far[i] * .1), np.interp(far[i], ACROSS, row)) if far[i] else RIVER
        fade = min(1, max(0, (ACROSS[-1] - far[i]) / 50))
        data[i] = round(10 * (height * fade + old[i] * (1 - fade)))
    path.write_bytes(data.tobytes())
    print(near.sum(), 'points of the ground')


def trees(old, new):
    """Trees that stand in the wide old river come with the narrow one. Those in both go."""
    path = ROOT / 'public/plans/dresden-town.dem'
    data = path.read_bytes()
    count = int(np.frombuffer(data, '<u4', 1)[0])
    at = 4 + count % 2 ** 31 * (12 if count >> 31 else 10)
    rows = np.frombuffer(data, [('x', '<i2'), ('z', '<i2'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), ('_', 'u1')], offset=at + 4).copy()
    lon0, lat0 = (BOX[0] + BOX[2]) / 2, (BOX[1] + BOX[3]) / 2
    points = shapely.points(*to.transform(lon0 + rows['x'] / 4 / (111195 * np.cos(np.radians(lat0))), lat0 - rows['z'] / 4 / 111195))
    rows['first'][shapely.contains(old, points) & (rows['first'] < 229)] = 229  # (1858 - 1400) / 2
    rows = rows[~shapely.contains(new, points)]
    path.write_bytes(data[:at] + np.uint32(len(rows)).astype('<u4').tobytes() + rows.tobytes())


def write(shapes):
    town, plan = ROOT / 'data/plans/dresden-town.txt', ROOT / 'public/plans/dresden-town.json'
    data = json.loads(plan.read_text())
    data['items'] = [i for i in data['items'] if i[5] != 'Elbe']
    lines = [line for line in town.read_text().splitlines() if '|Elbe|' not in line and line != TITLE]
    lines.append(TITLE)
    for shape, first, last in zip(shapes, (None, 1857), (1856, None)):
        points = np.round(np.c_[back.transform(*np.array(shape.exterior.coords).T)] * 1e6).astype(int)
        lines.append(f'h|0|{first or ""}|{last or ""}|~|Elbe||poly:' + ' '.join(f'{x / 1e6:.6f},{y / 1e6:.6f}' for x, y in points[:-1]))
        ring = np.diff(points, axis=0, prepend=[[0, 0]]).ravel().tolist()
        data['items'].append(['h', 0, first, last, 1, 'Elbe', 'Elbe', 13.748, 51.0547, .09, [ring], []])
    town.write_text('\n'.join(lines) + '\n')
    plan.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))


TITLE = '# The Elbe until 1856 and from 1857 on, written by scripts/elbe.py'
if __name__ == '__main__':
    both = rivers()
    write(both)
    trees(*both)
    ground(both[1])
    print([len(r.exterior.coords) for r in both], 'corners', [round(r.area / 1e4) for r in both], 'hectares')
