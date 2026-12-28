"""Read the houses of Munich from the survey of Bavaria: python3 scripts/munichhouses.py SOURCES

Munich was rebuilt after 1945 largely on its old plots, with old eaves and roofs, so the measured houses of today stand for those
before the war where they have a pitched roof. Those with a flat roof keep only their outline, large ones are left out.
  lod2/citygml     closed bodies of every house (LoD2), Bayerische Vermessungsverwaltung, https://geodaten.bayern.de/opengeodata/, CC BY 4.0
  munich_segment.parquet, munich_land_use.parquet    streets and railways, extracts of Overture Maps as for scripts/plans.py
Writes for scripts/cityhouses.py
  SOURCES/munich_1910.json    plots in the form that scripts/berlin1910.py explains; without `tall` the height is not known
  SOURCES/munich_blocks.txt   the blocks that hold a house left out, as lines B for data/plans/munich-town.txt. Houses are invented
                              there along the streets where nothing else stands
Needs numpy, opencv (through berlin1910.py), shapely, pyproj, pyarrow and lxml. Loads 1.3 GB; the first run takes some minutes.
"""
import json
import math
import multiprocessing
import os
import pathlib
import sys

import numpy as np
import pyarrow.parquet as pq
import shapely
from lxml import etree
from pyproj import Transformer
from shapely.geometry import LineString, Point, Polygon

import berlin1910 as kit

SOURCES = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SERVER = 'https://download1.bayernwolke.de/a/lod2/citygml/{}_{}.gml'
WEST, SOUTH, EAST, NORTH = 11.538, 48.117, 11.614, 48.166
there, back = Transformer.from_crs(4326, 25832, always_xy=True), Transformer.from_crs(25832, 4326, always_xy=True)
# Ground on which nothing of today stood before 1943: longitude, latitude, metres.
LATER = [
    (11.5710, 48.1500, 75), (11.5722, 48.1472, 85), (11.5740, 48.1478, 40), (11.5728, 48.1345, 55), (11.5910, 48.1315, 95), (11.5800, 48.1322, 100),
    (11.5764, 48.1378, 30), (11.5590, 48.1405, 150), (11.5555, 48.1413, 190), (11.5480, 48.1425, 260), (11.5420, 48.1430, 260), (11.5825, 48.1428, 40),
    (11.5440, 48.1335, 170), (11.5945, 48.1295, 90), (11.5530, 48.1310, 190), (11.5500, 48.1290, 230), (11.5497, 48.1330, 170), (11.5930, 48.1367, 75)]


def standing(file):
    """The houses of a tile: outline, eaves and ridge above the ground, and whether the roof is flat."""
    out = []
    for _, house in etree.iterparse(str(file), tag='{*}Building', huge_tree=True):
        faces = {k: [np.array(p.text.split(), float).reshape(-1, 3) for s in house.iter('{*}' + k) for p in s.iter('{*}posList')] for k in ('GroundSurface', 'RoofSurface')}
        if all(faces.values()):
            foot = shapely.union_all([shapely.make_valid(Polygon(f[:, :2])) for f in faces['GroundSurface'] if len(f) > 3])
            low, sizes = faces['GroundSurface'][0][0, 2], [Polygon(f[:, :2]).area for f in faces['RoofSurface']]
            level = sum(a for a, f in zip(sizes, faces['RoofSurface']) if np.ptp(f[:, 2]) < .3)
            # The eaves of the larger slopes: towers and dormers do not count.
            order = sorted(zip(sizes, (f[:, 2].min() for f in faces['RoofSurface']), (f[:, 2].max() for f in faces['RoofSurface'])), reverse=True)
            main = [o for o in order if o[0] > order[0][0] * .3]
            out.append((foot, float(np.median([m[1] for m in main]) - low), float(max(m[2] for m in main) - low), level > .6 * sum(sizes)))
        house.clear()
        while house.getprevious() is not None:
            del house.getparent()[0]
    return out


def main():
    x0, y0 = there.transform(WEST, SOUTH)
    x1, y1 = there.transform(EAST, NORTH)
    box = shapely.box(min(x0, there.transform(WEST, NORTH)[0]), y0, x1, y1)
    tiles = [(e, n) for e in range(int(box.bounds[0] // 2000) * 2, int(box.bounds[2] // 1000) + 1, 2) for n in range(int(box.bounds[1] // 2000) * 2, int(box.bounds[3] // 1000) + 1, 2)]
    kit.SOURCES = SOURCES / 'munich'
    files = [kit.load(SERVER.format(*t), '{}_{}.gml'.format(*t)) for t in tiles]
    with multiprocessing.Pool(os.cpu_count() or 2) as pool:
        today = [h for some in pool.map(standing, files, chunksize=1) for h in some]
    today = [h for h in today if box.contains(h[0].representative_point())]
    later = [Point(*there.transform(x, y)).buffer(r) for x, y, r in LATER]
    keep, gone = [], []
    for foot, eaves, top, flat in today:
        if foot.area < 24 or eaves < 2.2:
            continue
        lost = any(c.contains(foot.representative_point()) for c in later) or flat and foot.area > 650 or eaves > 27
        (gone if lost else keep).append((foot, eaves, top, flat))
    print(len(today), 'houses today,', len(keep), 'kept,', len(gone), 'left out')
    ways = [r for r in pq.read_table(SOURCES / 'munich_segment.parquet').to_pylist() if r['subtype'] == 'road' and r['class'] in
            ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian', 'trunk')]
    streets = [shapely.transform(shapely.from_wkb(r['geometry']), lambda p: np.column_stack(there.transform(p[:, 0], p[:, 1]))) for r in ways]
    tree, roads = shapely.STRtree([k[0] for k in keep]), shapely.STRtree(streets)
    jobs = []
    for i, (foot, *_) in enumerate(keep):
        sides, looks = [], []
        for part in kit.solid(foot):
            ring = np.array(shapely.geometry.polygon.orient(part.simplify(.25)).exterior.coords)
            for (ax, ay), (bx, by) in zip(ring, ring[1:]):
                l = math.hypot(bx - ax, by - ay)
                if l < 3:
                    continue
                ux, uy = (bx - ax) / l, (by - ay) / l
                x, y = (ax + bx) / 2, (ay + by) / 2
                # A street within 28 metres before the wall, and no house between.
                look = LineString([(x + uy * .7, y - ux * .7), (x + uy * 28, y - ux * 28)])
                near = [streets[k].intersection(look) for k in roads.query(look, predicate='intersects')]
                if near:
                    far = min(Point(x, y).distance(n) for n in near)
                    look = LineString([(x + uy * .7, y - ux * .7), (x + uy * far, y - ux * far)])
                    if not any(k != i for k in tree.query(look, predicate='intersects')):
                        sides.append((ux, uy, l, ax, ay))
        jobs.append(('house', foot, sides))
    with multiprocessing.Pool(os.cpu_count() or 2) as pool:
        cuts = pool.map(kit.bodies, jobs, chunksize=200)
    out = []
    for (_, foot, _), (wide, parts), (_, eaves, top, flat) in zip(jobs, cuts, keep):
        lon, lat = back.transform(foot.representative_point().x, foot.representative_point().y)
        plot = dict(kind='house' if foot.area < 1500 else 'public', at=[round(lon, 6), round(lat, 6)], area=round(foot.area), wide=round(wide, 1), bodies=[])
        for x, y, ux, uy, l, w, front in parts:
            if min(l, w) >= 2.4:
                lon, lat = back.transform(x, y)
                plot['bodies'].append([round(lon, 6), round(lat, 6), round(ux, 3), round(-uy, 3), round(l, 1), round(w, 1), front])
        if not flat or foot.area < 90:
            plot['tall'], plot['rise'] = round(eaves, 1), round(max(0, top - eaves), 1)
        if plot['bodies']:
            out.append(plot)
    (SOURCES / 'munich_1910.json').write_text(json.dumps(out, separators=(',', ':')))
    print(len(out), 'plots,', sum(len(p['bodies']) for p in out), 'bodies,', sum('tall' in p for p in out), 'measured', sum(p['wide'] > 0 for p in out), 'on a street')
    lines = []
    for block in shapely.get_parts(shapely.polygonize([shapely.unary_union(streets)])):
        block = block.buffer(-7.5, join_style='mitre')
        lost = [g[0] for g in gone if block.contains(g[0].representative_point())]
        if lost and 900 < block.area < 60000 and block.geom_type == 'Polygon':
            ring = np.array(block.simplify(1.5).exterior.coords)[:-1]
            lines.append('poly:' + ' '.join('{:.5f},{:.5f}'.format(*back.transform(x, y)) for x, y in ring))
    (SOURCES / 'munich_blocks.txt').write_text('\n'.join(lines))
    print(len(lines), 'blocks with gaps')


if __name__ == '__main__':
    main()
