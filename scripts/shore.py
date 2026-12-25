"""Build the fine coast of the world in public/shore, which src/shore.js lays over the maps in close views.

Usage: python3 scripts/shore.py SHORELINES SOURCES   (or SHORELINES islands to add only the islands in lakes. Needs NumPy, Shapely 2.1 and what earth.py needs, takes about three minutes)

SHORELINES is mpl_toolkits/basemap_data from basemap_data_hires on PyPI (GSHHG, LGPL), the coast of the relief of the globe.
index.json lists the tiles as [column, row]. Each is SIZE degrees wide, counted from 180 degrees west and 90 degrees south, and holds the
rings of its land, points in 1/10000 of a degree, each from the one before. Lakes are holes, drawn with the rule "evenodd".
Svalbard, Greenland and Iceland come from OpenStreetMap instead, as in the relief, from the same SOURCES as in earth.py. Their
coast is also in one file each in public/islands, whole islands without lakes, the largest first, for src/islands.js.
"""
import json, sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import box

SIZE, UNIT = 10, 10000
# The world without Antarctica.
AREA = box(-180, -60, 180, 84)

def land(folder, within=AREA, lakes=True):
    """Land of GSHHG as whole polygons without its larger lakes."""
    raw = np.memmap(Path(folder) / 'gshhs_f.dat', '<f4', 'r').reshape(-1, 2)
    west, south, east, north = within.bounds
    found = {1: [], 2: []}
    for line in open(Path(folder) / 'gshhsmeta_f.dat'):
        kind, area, count, low, high, start = line.split()[:6]
        kind = int(kind)
        if kind > 2 or float(high) < south or float(low) > north or float(area) < (.3 if kind == 1 else 60): continue
        points = np.array(raw[int(start) // 8:int(start) // 8 + int(count)], float)
        points[:, 0] -= 360 * (points[:, 0].mean() > 180)
        # Chukotka, Wrangel Island and Fiji lie on both sides of the date line.
        for turn in (0, 360, -360):
            if points[:, 0].max() + turn > west and points[:, 0].min() + turn < east: found[kind].append(shapely.Polygon(points + [turn, 0]))
    whole = shapely.make_valid(np.array(found[1]))
    whole = whole[shapely.intersects(whole, within)]
    if lakes:
        holes = shapely.make_valid(np.array(found[2]))
        tree = shapely.STRtree(holes)
        for i, area in enumerate(whole):
            near = tree.query(area, predicate='intersects')
            if len(near): whole[i] = shapely.difference(area, shapely.union_all(holes[near]))
    return whole

def squares(areas, step):
    """The areas cut into squares of so many degrees."""
    cells = np.array([box(max(-180, x), max(-90, y), min(180, x + step), min(90, y + step)) for x in range(-180, 180, step) for y in range(-90, 90, step)])
    areas = shapely.get_parts(np.atleast_1d(areas))
    area, cell = shapely.STRtree(cells).query(areas, predicate='intersects')
    cut = shapely.get_parts(shapely.get_parts(shapely.intersection(areas[area], cells[cell])))
    return cut[shapely.get_type_id(cut) == 3]

def offshore(cells, others=(), reach=.15):
    """Carries cells that share their borders out to sea, so that a finer coast can cut them.

    Each part of the water and of the land missing beyond a rough coast goes to the nearest cell. others are neighbours that keep
    their share of it but are not returned."""
    whole = [*cells, *others]
    total = shapely.union_all(whole, grid_size=1e-6)
    # Square by square, which is much faster than a buffer around all land at once.
    around = shapely.union_all(shapely.buffer(squares(shapely.simplify(total, .02), 10), reach, quad_segs=2))
    around = shapely.simplify(around, .03)
    gap = shapely.difference(shapely.union(around, total), total)
    # Points along the coast, each with its cell. Where two cells meet, both have the point, so it counts for neither.
    points = {}
    for i, cell in enumerate(whole):
        for x, y in shapely.get_coordinates(shapely.segmentize(cell.boundary, .04)): points.setdefault((round(x, 5), round(y, 5)), set()).add(i)
    spots = np.array([p for p, owners in points.items() if len(owners) == 1])
    owner = np.array([next(iter(o)) for o in points.values() if len(o) == 1])
    places, ring = shapely.get_coordinates(shapely.get_rings(shapely.get_parts(total)), return_index=True)
    lines = np.stack([places[:-1], places[1:]], axis=1)[ring[1:] == ring[:-1]]
    near = np.zeros(len(spots), bool)
    near[shapely.STRtree(shapely.linestrings(lines)).query(shapely.points(spots), predicate='dwithin', distance=1e-5)[0]] = True
    spots, owner = spots[near], owner[near]
    zones = shapely.get_parts(shapely.voronoi_polygons(shapely.multipoints(spots), extend_to=around, ordered=True))
    # One cell meets only a few squares of the sea.
    pieces = squares(squares(gap, 20), 4)
    tree, found = shapely.STRtree(pieces), []
    for i, cell in enumerate(cells):
        mine = zones[owner == i]
        if not len(mine): found.append(cell); continue
        try: zone = shapely.coverage_union_all(mine)
        except shapely.errors.GEOSException: zone = shapely.union_all(mine, grid_size=1e-7)  # Cells that overlap by a rounding error.
        near = tree.query(zone, predicate='intersects')
        share = shapely.intersection(pieces[near], zone)
        grown = shapely.union_all([cell, *(p for p in shapely.get_parts(shapely.get_parts(share)) if p.geom_type == 'Polygon')], grid_size=1e-6)
        found.append(shapely.multipolygons([p for p in shapely.get_parts(grown) if p.geom_type == 'Polygon']))
    return found

def pack(points, unit):
    whole = np.round(np.asarray(points) * unit).astype(int)
    steps = np.diff(whole, axis=0, prepend=[[0, 0]])
    return steps[np.r_[True, np.any(steps[1:], axis=1)]].ravel().tolist()

def text(rings):
    return json.dumps([r for r in rings if len(r) > 7], separators=(',', ':'))

def northern():
    """Land of the far north, and the rings on the sea around it."""
    import earth
    out = Path(__file__).resolve().parents[1] / 'public/islands'
    out.mkdir(exist_ok=True)
    found = []
    # Tolerance in degrees of latitude, and the smallest island in square kilometres.
    for name, (slim, least) in dict(svalbard=(.0008, .02), iceland=(.0008, .02), greenland=(.002, .05)).items():
        areas, lakes = (group for group, _ in earth.northern(name))
        # The source cuts the land along whole degrees.
        areas = shapely.get_parts(shapely.union_all(areas, grid_size=1e-7))
        flat = np.cos(np.radians(shapely.get_y(shapely.centroid(shapely.multipoints(earth.NORTH[name])))))
        km = shapely.area(areas) * np.cos(np.radians(shapely.get_y(shapely.centroid(areas)))) * 12364
        areas = areas[km > least][np.argsort(-km[km > least])]
        # The same tolerance to the east as to the north.
        narrow = shapely.transform(areas, lambda p: p * (flat, 1))
        areas = shapely.transform(shapely.simplify(narrow, slim), lambda p: p / (flat, 1))
        (out / f'{name}.json').write_text(text([pack(p.exterior.coords, UNIT) for p in areas]) + '\n')
        lakes = shapely.simplify(lakes[shapely.area(lakes) * flat * 12364 > 60], slim)
        tree = shapely.STRtree(lakes)
        for i, area in enumerate(areas):
            near = tree.query(area, predicate='intersects')
            if len(near): areas[i] = shapely.difference(area, shapely.union_all(lakes[near]))
        # The source of Greenland holds parts of Canada and Iceland too. Land drawn twice would count as sea.
        found.append(areas[shapely.intersects(shapely.point_on_surface(areas), shapely.Polygon(earth.NORTH[name]))])
    return np.concatenate(found), shapely.union_all([shapely.Polygon(ring) for ring in earth.NORTH.values()])

def islands(folder):
    """Adds the islands in lakes, such as Mors in the Limfjord and Manitoulin, to the tiles."""
    raw = np.memmap(Path(folder) / 'gshhs_f.dat', '<f4', 'r').reshape(-1, 2)
    out, added = Path(__file__).resolve().parents[1] / 'public/shore', 0
    found = []
    for line in open(Path(folder) / 'gshhsmeta_f.dat'):
        kind, area, count, _, _, start = line.split()[:6]
        if kind != '3' or float(area) < .5: continue
        points = np.array(raw[int(start) // 8:int(start) // 8 + int(count)], float)
        points[:, 0] -= 360 * (points[:, 0].mean() > 180)
        found.append(shapely.make_valid(shapely.simplify(shapely.Polygon(points), .0016)))
    tree = shapely.STRtree(found)
    for file in out.glob('*-*.json'):
        column, row = map(int, file.stem.split('-'))
        near = tree.query(box(column * SIZE - 180, row * SIZE - 90, (column + 1) * SIZE - 180, (row + 1) * SIZE - 90), predicate='contains')
        if not len(near): continue
        rings = json.loads(file.read_text())
        outlines = [shapely.Polygon(np.cumsum(np.reshape(r, (-1, 2)), axis=0) / UNIT) for r in rings]
        for i in near:
            # Lakes too small to be cut out of the land have no gap for their islands.
            spot = shapely.point_on_surface(found[i])
            if sum(shapely.contains(outlines, spot)) % 2: continue
            for part in shapely.get_parts(shapely.set_precision(found[i], 1 / UNIT)):
                if part.geom_type == 'Polygon': rings.append(pack(part.exterior.coords, UNIT)); added += 1
        file.write_text(text(rings))
    print(added, 'islands in lakes')

def main():
    out = Path(__file__).resolve().parents[1] / 'public/shore'
    out.mkdir(exist_ok=True)
    for old in out.glob('*.json'): old.unlink()
    folder = sys.argv.pop(1)
    ground = land(folder)
    north, sea = northern()
    ground = ground[~shapely.intersects(shapely.point_on_surface(ground), sea)]
    # Fine to the south of 62 degrees, coarser in the Arctic, where a degree of longitude is short and the coast endless.
    rough = shapely.get_coordinates(shapely.centroid(ground))[:, 1] > 62
    ground = np.where(rough, shapely.simplify(ground, .006), shapely.simplify(ground, .0016))
    ground = ground[shapely.area(ground) > np.where(rough, .0012, .000004)]
    ground = np.concatenate([ground, north])
    ground = shapely.get_parts(shapely.make_valid(shapely.set_precision(ground, 1 / UNIT)))
    ground = ground[shapely.get_type_id(ground) == 3]
    tree, tiles, total = shapely.STRtree(ground), [], 0
    for column in range(0, 36):
        for row in range(3, 18):
            cell = box(column * SIZE - 180, row * SIZE - 90, (column + 1) * SIZE - 180, (row + 1) * SIZE - 90)
            near = tree.query(cell, predicate='intersects')
            pieces = shapely.get_parts(shapely.intersection(ground[near], cell, grid_size=1 / UNIT))
            pieces = [p for p in pieces if p.geom_type == 'Polygon']
            if not pieces: continue
            rings = [pack(r.coords, UNIT) for p in pieces for r in (p.exterior, *p.interiors)]
            (out / f'{column}-{row}.json').write_text(text(rings))
            tiles.append([column, row]); total += len(text(rings))
    (out / 'index.json').write_text(json.dumps(tiles, separators=(',', ':')) + '\n')
    print(len(tiles), 'tiles,', total // 1024, 'KB')
    islands(folder)
if __name__ == '__main__': islands(sys.argv[1]) if sys.argv[2:] == ['islands'] else main()
