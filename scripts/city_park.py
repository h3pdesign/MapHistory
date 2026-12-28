"""Give the park of a 3D castle to the city in 3D in which it lies: python3 scripts/city_park.py dresden

Run it after scripts/cityhouses.py, whose files public/plans/<city>-town.dem and -town.json it changes. Inside the outline that the plan
has for the park, the trees become those measured for the castle (public/castles/<castle>.dem and .region.dem), its paths of today
are added as painted ground, and the houses make room that the castle draws by hand. It can run again without harm.
Needs numpy, shapely and rasterio.
"""
import json
import math
import subprocess
import sys

import numpy as np
import shapely
import shapely.affinity
from rasterio.features import shapes
from rasterio.transform import from_origin
from shapely.geometry import LineString, Polygon, shape
from shapely.ops import unary_union

import plans

root, METRES = plans.root, plans.METRES
# Castle, its spot, the park in the plan, its first year and that of the winding paths, places drawn by hand (x, z and radius from the spot), and gravel
# that the survey does not show, as outlines from the spot.
PARKS = {'dresden': ('grossergarten', (13.76286, 51.03785), 'Great Garden', 1676, 1820,
                     [(0, 0, 32), (19.3, 84.9, 11), (-86.3, 20.6, 11), (-19.4, -85.6, 11), (85.2, -19.8, 11), (157, 170.3, 11), (-121, -76, 9), (-32, -19.5, 12), (-229.5, -144.5, 9), (-624, -304, 11), (73, 8, 4), (38, 62, 4), (169, 144.5, 4), (204, 90, 4), (230, 145, 5), (-804, -507, 7), (886, 366, 11), (-712, -642, 11)],
                     [[(12.2, -6.4), (22.8, 0.2), (9.4, 21.6), (-1.2, 14.9)], [(0.4, -13.9), (-10.2, -20.5), (-23.6, 0.8), (-13.1, 7.5)]])}


def numbers(file):
    """A reader of 16-bit numbers: take(n) gives the next ones."""
    data, at = np.fromfile(file, '<i2').tolist(), [0]

    def take(n=1):
        at[0] += n
        return data[at[0] - n] if n == 1 else data[at[0] - n:at[0]]
    return take


def far(file):
    """Ways [(width, points)] and trees [(x, z, height)] of a .region.dem, see src/castles/region.js."""
    take = numbers(file)
    _, cols, rows, _, _ = take(5)
    take(cols * rows)
    many = lambda: take() * 1000 + take()
    ring = lambda: np.reshape(take(take() * 2), (-1, 2)) / 2
    ways = [(take() / 10, ring()) for _ in range(many())]
    for _ in range(3):
        for _ in range(many()):
            ring()
    return ways, [(take() / 2, take() / 2, take() / 10) for _ in range(many())]


def near(file):
    """Paved ground and trees of a castle's own .dem, see survey() in src/castles/survey.js."""
    take = numbers(file)
    take(97 * 97 + 65 * 65 + 201 * 201)
    count = take()
    for _ in range(count):
        points, faces = take(), take()
        take(points * 3)
        for _ in range(faces):
            take()
            for _ in range(take()):
                for _ in range(take()):
                    take()
    for _ in range(count):
        take()
    ring = lambda: [(take() / 10, take() / 10) for _ in range(take())]
    for _ in range(take()):
        take()
        for _ in range(take()):
            ring()
    for _ in range(take()):
        take()
        ring()
    trees = [(take() / 10, take() / 10, take() / 10) for _ in range(take())]
    paved = np.zeros((1000, 1000), np.uint8)
    for row in paved:
        at = 0
        for k in range(take()):
            long = take()
            row[at:at + long] = k % 2
            at += long
    # x to the east and z to the south, in half metres.
    ground = [shapely.affinity.scale(shape(s), 1, -1, origin=(0, 0)) for s, v in shapes(paved, transform=from_origin(-250, 250, .5, .5)) if v]
    return unary_union([g.buffer(.4).buffer(-.4) for g in ground if g.area > 12]).simplify(.6), trees


def build(city):
    castle, spot, name, first, winding, drawn, gravel = PARKS[city]
    script = subprocess.run(['node', '-e', f"import('./src/{city}3d.js').then(m=>console.log(JSON.stringify(m.{city}3d.ground)))"], cwd=root, capture_output=True, check=True, text=True)
    g = json.loads(script.stdout)
    lon0, lat0 = (g['west'] + g['east']) / 2, (g['south'] + g['north']) / 2
    k = math.cos(math.radians(lat0)) * METRES
    ox, oz = (spot[0] - lon0) * k, (lat0 - spot[1]) * METRES
    row = next(i for i in json.loads((root / f'public/plans/{city}.json').read_text())['items'] if i[5] == name)
    park = shapely.GeometryCollection()
    for r in row[10]:
        points = np.cumsum(np.reshape(r, (-1, 2)), axis=0) / 1e6
        park = park.symmetric_difference(shapely.make_valid(Polygon(np.c_[(points[:, 0] - lon0) * k, (lat0 - points[:, 1]) * METRES])))
    shapely.prepare(park)
    ways, wide = far(root / f'public/castles/{castle}.region.dem')
    paved, close = near(root / f'public/castles/{castle}.dem')
    inside = lambda x, z: shapely.contains_xy(park, x, z)
    free = lambda x, z: all(math.hypot(x - ox - a, z - oz - b) > r for a, b, r in drawn)
    year = lambda v: (v - 1400) // 2

    file = root / f'public/plans/{city}-town.dem'
    data = file.read_bytes()
    count = int(np.frombuffer(data, '<u4', 1)[0])
    size, count = 12 if count >> 31 else 10, count % 2 ** 31
    houses = np.frombuffer(data, np.uint8, count * size, 4).reshape(-1, size)
    places = houses[:, :4].copy().view('<i2') / 4
    houses = houses[[free(x, z) for x, z in places]]
    old = np.frombuffer(data, np.uint8, offset=8 + count * size).reshape(-1, 8)
    places = old[:, :4].copy().view('<i2') / 4
    old = old[~inside(places[:, 0], places[:, 1])]
    trees = [(x + ox, z + oz, h) for x, z, h in wide + close if h > 3]
    trees = [t for t in trees if inside(*t[:2]) and free(*t[:2])]
    new = np.zeros(len(trees), dtype=[('x', '<i2'), ('z', '<i2'), ('h', 'u1'), ('first', 'u1'), ('last', 'u1'), ('_', 'u1')])
    for i, (x, z, h) in enumerate(trees):
        new[i] = (round(x * 4), round(z * 4), min(255, round(h * 8)), year(first), 255, 0)
    head = lambda n: np.uint32(n).astype('<u4').tobytes()
    file.write_bytes(head(len(houses) | (size == 12) << 31) + houses.tobytes() + head(len(old) + len(new)) + old.tobytes() + new.tobytes())
    print(count - len(houses), 'houses make room,', len(old), 'trees outside,', len(new), 'in the park')

    move = lambda s: shapely.affinity.translate(s, ox, oz)
    paths = unary_union([move(paved), *(move(Polygon(q)) for q in gravel), *(move(LineString(points).buffer(max(1.2, width / 2), cap_style='flat', quad_segs=2)) for width, points in ways if len(points) > 1)]).intersection(park).simplify(.5)
    # The broad straight avenues are older than the winding paths.
    broad = unary_union([paths.buffer(-2.6).buffer(3).intersection(paths), *(move(LineString(points).buffer(width / 2, cap_style='flat')).intersection(park) for width, points in ways if width >= 6 and len(points) > 1)]).simplify(.5)
    broad = unary_union([p for p in shapely.get_parts(broad) if p.geom_type == 'Polygon' and p.area > 500])
    degrees = lambda r: [(x / k + lon0, lat0 - z / METRES) for x, z in r.coords]
    file = root / f'public/plans/{city}-town.json'
    town = json.loads(file.read_text())
    mine = [9, row[7], row[8]]
    town['items'] = [i for i in town['items'] if [i[1], *i[7:9]] != mine]
    for start, end, ground in ((first, winding - 1, broad), (winding, None, paths)):
        rings = [r for p in plans.rings(ground) if Polygon(p[0]).area > 12 for r in (p[0], *(h for h in p[1:] if Polygon(h).area > 8))]
        town['items'].append(['a', 9, start, end, 1, '', '', row[7], row[8], row[9], [plans.pack(degrees(r)) for r in rings], []])
        print(len(rings), 'outlines of paths from', start)
    text = json.dumps(town, ensure_ascii=False, separators=(',', ':'))
    print(len(text) - len(file.read_text()), 'bytes more')
    file.write_text(text)


if __name__ == '__main__':
    for city in sys.argv[1:]:
        build(city)
