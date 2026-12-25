"""Build the land around the castles and monasteries: python3 scripts/surroundings.py SOURCES [id ...]

Reads the plans in public/plans and writes public/plans/around/<id>.json: woods, meadows, fields, waters and country
roads around each plan, so that it lies in its landscape. They are those of today, from Overture Maps release
2026-12-16.0 (OpenStreetMap, ODbL). Run it again for a plan whose waters or streets have changed.

SOURCES holds sites.json, the box of each plan as west, south, east, north, and for each plan the extracts land,
land_use, water and segment in that box, such as chambord_land.parquet. The boxes are 1.7 times as large as those in
src/plans.js, see AROUND there. Needs pyarrow, numpy and Shapely.

A file holds one list for each kind, with points in 1/100000 degree, each counted from the one before:
  areas  w wood, s scrub and heath, m meadow and grass, f field, v vineyard, o orchard, b bare rock and sand, h water
  lines  l river, canal or stream, r country road, p track or path
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely import affinity
from shapely.geometry import LineString, Polygon, box
from shapely.ops import linemerge, substring, unary_union

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
METRES, UNIT = 111195, 100000
AREAS = {
    'w': {'forest', 'wood'}, 's': {'scrub', 'heath', 'shrubbery'}, 'm': {'meadow', 'grassland', 'grass', 'fell'},
    'f': {'farmland'}, 'v': {'vineyard'}, 'o': {'orchard'}, 'b': {'bare_rock', 'shingle', 'sand', 'beach', 'scree'},
}
KIND = {c: k for k, classes in AREAS.items() for c in classes}
MODERN = {'swimming_pool', 'fountain', 'wastewater', 'reflecting_pool', 'fish_pass', 'drain', 'ditch'}
ROADS = {'r': {'primary', 'secondary', 'tertiary', 'unclassified'}, 'p': {'track', 'path', 'bridleway'}}
# The least size of an area in square metres and of a line in metres, and how far a line may move in metres.
LEAST, SHORT, FINE = 1500, 80, 3.5

# The length of the fading end of a street, see src/landscape.js.
TAIL = 50
# The part of this box in which the plan is drawn in full: 1 / 1.7 of it without the fading of softFrame.
INNER = .38


def read(name, layer):
    table = pq.read_table(source / f'{name}_{layer}.parquet')
    return list(zip(table['class'].to_pylist(), shapely.make_valid(shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False)))))


def polygons(shape):
    return [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon'] if not shape.is_empty else []


def lines(shape):
    parts = [p for p in shapely.get_parts(shape) if p.geom_type == 'LineString']
    if not parts:
        return []
    joined = linemerge(parts) if len(parts) > 1 else parts[0]
    return list(shapely.get_parts(joined))


def build(name):
    w, s, e, n = json.loads((source / 'sites.json').read_text())[name]
    lon, lat = (w + e) / 2, (s + n) / 2
    wide = METRES * np.cos(np.radians(lat))
    flat = lambda shape: affinity.affine_transform(shape, [wide, 0, 0, METRES, -lon * wide, -lat * METRES])
    frame = flat(box(w, s, e, n))
    clip = lambda shapes: [g for g in (flat(x).intersection(frame) for x in shapes) if not g.is_empty]

    # What the plan itself draws is left out here, or it would show twice.
    plan = json.loads((root / f'public/plans/{name}.json').read_text())
    unit, drawn = plan.get('unit', 1e6), {'h': [], 'r': []}
    # A street of later years is needed here before them.
    first = min((row[2] for row in plan['items'] if row[0] == 'g' and row[2] is not None), default=None)
    for row in plan['items']:
        if row[0] in 'hr' and row[3] is None and (row[2] is None or first is not None and row[2] <= first):
            for ring in row[10] + row[11]:
                points = np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / unit
                line = LineString(points) if len(points) > 1 else None
                if line:
                    line = flat(line)
                    if row[0] == 'r':
                        # A street that ends in the open fades there and goes on as the road below it.
                        if line.length < 3 * TAIL:
                            continue
                        line = substring(line, TAIL, line.length - TAIL)
                    drawn[row[0]].append(flat(Polygon(points)).buffer(0) if row[0] == 'h' and ring in row[10] and len(points) > 3 else line)
    # Under the ground of the plan no water shows through.
    ground = unary_union([flat(Polygon(np.cumsum(np.array(r).reshape(-1, 2), axis=0) / unit)).buffer(0) for row in plan['items'] if row[0] == 'g' and row[1] != 8 for r in row[10] if len(r) > 6])
    # The plan fades out towards its frame, and there both are needed.
    whole_plan = affinity.scale(frame, INNER, INNER)
    drawn = {k: unary_union([g.buffer(7) for g in v]).intersection(whole_plan) for k, v in drawn.items()}

    found = {k: [] for k in 'wsmfvobhlrp'}
    for layer in ('land', 'land_use'):
        for kind, shape in read(name, layer):
            if kind in KIND and 'Polygon' in shape.geom_type or kind in KIND and shape.geom_type == 'GeometryCollection':
                found[KIND[kind]].append(shape)
    for kind, shape in read(name, 'water'):
        if kind not in MODERN:
            found['l' if 'Line' in shape.geom_type else 'h'].append(shape)
    for kind, shape in read(name, 'segment'):
        for road, classes in ROADS.items():
            if kind in classes:
                found[road].append(shape)

    water = unary_union(clip(found['h'])).buffer(0)
    out = {}
    # What lies on a beach at low tide is water here too.
    taken = water
    for kind in 'hwbvofsm':
        whole = water.difference(drawn['h']).difference(ground) if kind == 'h' else unary_union([p for g in clip(found[kind]) for p in polygons(g)]).difference(taken)
        if kind != 'h':
            # Nearby pieces of a wood, parted by a road only, become one.
            whole = whole.buffer(4).buffer(-4)
            taken = taken.union(whole)
        rings = []
        for p in polygons(whole.simplify(FINE)):
            if p.area >= (150 if kind == 'h' else LEAST):
                rings += [p.exterior] + [r for r in p.interiors if Polygon(r).area >= LEAST]
        out[kind] = [r.coords[:-1] for r in rings]
    for kind in 'lrp':
        whole = unary_union(clip(found[kind])).difference(water.union(ground) if kind == 'l' else Polygon()).difference(drawn['h' if kind == 'l' else 'r'])
        out[kind] = [g.simplify(FINE).coords for g in lines(whole) if g.length >= SHORT]
    packed = {}
    for kind, shapes in out.items():
        rows = []
        for points in shapes:
            at = np.round((np.array(points)[:, :2] / [wide, METRES] + [lon, lat]) * UNIT).astype(int)
            steps = np.diff(at, axis=0, prepend=[[0, 0]])
            steps = steps[np.r_[True, np.any(steps[1:] != 0, axis=1)]]
            if len(steps) > 1:
                rows.append(steps.ravel().tolist())
        if rows:
            packed[kind] = rows
    path = root / 'public/plans/around' / f'{name}.json'
    path.write_text(json.dumps(packed, separators=(',', ':')))
    return name, path.stat().st_size


if __name__ == '__main__':
    (root / 'public/plans/around').mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        sizes = dict(pool.map(build, sys.argv[2:] or json.loads((source / 'sites.json').read_text()), chunksize=4))
    print(len(sizes), 'plans', sum(sizes.values()) // 1000, 'KB, largest', max(sizes.items(), key=lambda x: x[1]))
