"""Build what lies beyond the plans of modern cities: python3 scripts/suburbs.py SOURCES [id ...]

From about 1950 on the frame of a plan cuts through the town. public/plans/beyond/<id>.json lets the town go on to its
edge, with the main roads, railways, waters and woods around it, so that the plan does not end in a square. All of it is
of today, like the ground of the plan itself in those years, from Overture Maps release 2026-12-16.0 (OpenStreetMap, ODbL).
Every town whose newest ground (kind g, rank 9) reaches the frame of its plan needs a file; run this again after a change
of that ground or of the box in src/plans.js.

SOURCES is an empty folder at first. The script fetches into it the extracts of all towns, about 5 minutes. Needs
pyarrow, numpy and Shapely.

A file holds its box as west, south, east, north, the year from which it shows, and one list for each kind, with points in
1/100000 degree, each counted from the one before:
  areas  g built-up ground, that of the plan joined with the ground around it, which is made as `built` in scripts/plans.py
         does it, with a rounded edge; w wood, h water
  lines  r main road, e railway, l river or canal
"""
import json
import os
import re
import sys
import threading
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.fs as fs
import pyarrow.parquet as pq
import shapely
from shapely import affinity
from shapely.geometry import Polygon, box
from shapely.ops import linemerge, unary_union

root = Path(__file__).resolve().parents[1]
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0'
METRES, UNIT = 111195, 100000
LAYERS = {'segment': 'transportation/segment', 'water': 'base/water', 'land': 'base/land', 'building': 'buildings/building'}
ROADS, RAILS = ('motorway', 'trunk', 'primary', 'secondary'), ('standard_gauge', 'narrow_gauge')
# Buildings closer together than twice so many metres are one town, as in the plans. Near the frame the ground of a plan is
# measured again, because the houses beyond it were missing there.
GROW, OVERLAP = 30, 60
# How many metres of steps and narrow necks the edge of a town loses.
ROUND = 40
# The part of the plan's box in which it is drawn in full, see softFrame in src/softEdge.js.
INNER = .7
# The least size of a wood and a water in square metres and of a road and a railway in metres.
WOOD, WATER, ROAD, RAIL = 60000, 6000, 250, 400


def towns():
    """The box of each town that its frame cuts, and the first year in which it does."""
    out = {}
    for id, frame, rest in re.findall(r"^  \{id:'(\w+)'.*?\bbox:\[(.*?)\](.*)$", (root / 'src/plans.js').read_text(), re.M):
        path = root / f'public/plans/{id}.json'
        line = re.search(rf"^  \{{id:'{id}'.*$", (root / 'src/plans.js').read_text(), re.M)[0]
        if re.search(r"inside:|region:'(castles|loire|monasteries|cathedrals)", line) or not path.exists():
            continue
        data, sides = json.loads(path.read_text()), list(map(float, frame.split(',')))
        first = None
        for row in data['items']:
            if row[0] != 'g' or row[1] != 9 or row[3] is not None:
                continue
            cut = 0
            for ring in row[10]:
                at = np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / data.get('unit', 1e6)
                after = np.roll(at, -1, axis=0)
                for axis in (0, 1):
                    for side in (sides[axis], sides[axis + 2]):
                        on = (np.abs(at[:, axis] - side) < 4e-6) & (np.abs(after[:, axis] - side) < 4e-6)
                        cut += np.abs(at - after)[on, 1 - axis].sum() / (sides[3 - axis] - sides[1 - axis])
            if cut > .03:
                first = min(first if first is not None else 9999, row[2] if row[2] is not None else -9999)
        if first is not None:
            wide, high = (sides[2] - sides[0]) * np.cos(np.radians(sides[1])) * METRES, (sides[3] - sides[1]) * METRES
            # A plan marked wide shows nearly the whole city already.
            by = 1500 if 'wide:true' in line else min(5000, max(1600, .7 * max(wide, high)))
            x, y = by / METRES / np.cos(np.radians(sides[1])), by / METRES
            out[id] = dict(plan=sides, box=[round(v, 5) for v in (sides[0] - x, sides[1] - y, sides[2] + x, sides[3] + y)], since=first)
    return out


def fetch(source, found):
    """Row groups are chosen by their bounds, and each is read once for all towns."""
    pa.set_io_thread_count(48)
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', proxy_options=os.environ.get('HTTPS_PROXY'))
    def patient(work):
        for tries in range(5):
            try:
                return work()
            except OSError:
                if tries == 4:
                    raise
                time.sleep(2 + 3 * tries)
    for layer, kind in LAYERS.items():
        todo = {k: t['box'] for k, t in found.items() if not (source / f'{k}_{layer}.parquet').exists()}
        if not todo:
            continue
        theme, kind = kind.split('/')
        def groups(path):
            meta = patient(lambda: pq.ParquetFile(path, filesystem=s3).metadata)
            column = {meta.schema.column(i).path: i for i in range(meta.num_columns)}
            for g in range(meta.num_row_groups):
                stat = lambda f: meta.row_group(g).column(column['bbox.' + f]).statistics
                w, s, e, n = stat('xmin').min, stat('ymin').min, stat('xmax').max, stat('ymax').max
                near = [k for k, b in todo.items() if b[0] < e and b[2] > w and b[1] < n and b[3] > s]
                if near:
                    yield path, g, meta, near
        got, lock = {k: [] for k in todo}, threading.Lock()
        def read(job):
            path, g, meta, near = job
            columns = {'building': ['bbox'], 'segment': ['class', 'rail_flags', 'geometry', 'bbox']}.get(layer, ['class', 'subtype', 'geometry', 'bbox'])
            table = patient(lambda: pq.ParquetFile(path, filesystem=s3, metadata=meta, pre_buffer=True).read_row_group(g, columns=columns))
            if layer == 'segment':
                table = table.filter(pc.is_in(table['class'], pa.array(ROADS + RAILS)))
            bounds = table['bbox'].combine_chunks()
            x0, y0, x1, y1 = (bounds.field(c).to_numpy(zero_copy_only=False) for c in ('xmin', 'ymin', 'xmax', 'ymax'))
            for k in near:
                w, s, e, n = todo[k]
                hit = (x0 < e) & (x1 > w) & (y0 < n) & (y1 > s)
                part = pa.table({'x0': x0[hit], 'y0': y0[hit], 'x1': x1[hit], 'y1': y1[hit]}) if layer == 'building' else table.filter(pa.array(hit)).drop_columns(['bbox'])
                with lock:
                    got[k].append(part)
        files = [f.path for f in s3.get_file_info(fs.FileSelector(f'{RELEASE}/theme={theme}/type={kind}/')) if f.size]
        with ThreadPoolExecutor(48) as pool:
            jobs = [j for part in pool.map(lambda p: list(groups(p)), files) for j in part]
        print(layer, len(jobs), 'parts to fetch', flush=True)
        with ThreadPoolExecutor(12) as pool:
            list(pool.map(read, jobs))
        for k, parts in got.items():
            if parts:
                pq.write_table(pa.concat_tables(parts, promote_options='permissive'), source / f'{k}_{layer}.parquet')


def polygons(shape):
    return [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and not p.is_empty]


def lines(shapes, least, fine):
    parts = [p for p in shapely.get_parts(unary_union(shapes)) if p.geom_type == 'LineString' and not p.is_empty] if shapes else []
    joined = linemerge(parts) if len(parts) > 1 else shapely.MultiLineString(parts)
    return [g.simplify(fine).coords for g in shapely.get_parts(joined) if g.length >= least]


def rings(shape, least):
    return [r.coords[:-1] for p in polygons(shape) if p.area >= least for r in [p.exterior, *p.interiors] if r is p.exterior or Polygon(r).area >= least]


def build(job):
    source, name, town = job
    w, s, e, n = town['box']
    lon, lat = (w + e) / 2, (s + n) / 2
    wide = METRES * np.cos(np.radians(lat))
    flat = lambda shape: affinity.affine_transform(shape, [wide, 0, 0, METRES, -lon * wide, -lat * METRES])
    frame, plan = flat(box(w, s, e, n)), flat(box(*town['plan']))
    beyond = frame.difference(affinity.scale(plan, INNER, INNER))

    def read(layer):
        path = source / f'{name}_{layer}.parquet'
        if not path.exists():
            return []
        table = pq.read_table(path)
        shapes = shapely.make_valid(shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False)))
        return [(c, flat(shape), row) for c, shape, row in zip(table['class'].to_pylist(), shapes, table.drop_columns(['geometry', 'class']).to_pylist())]

    b = pq.read_table(source / f'{name}_building.parquet')
    x0, y0, x1, y1 = (b[c].to_numpy() for c in ('x0', 'y0', 'x1', 'y1'))
    houses = shapely.box((x0 - lon) * wide - GROW, (y0 - lat) * METRES - GROW, (x1 - lon) * wide + GROW, (y1 - lat) * METRES + GROW)
    houses = houses[~shapely.covers(plan.buffer(-3 * OVERLAP), houses)]
    ground = unary_union(houses).simplify(3).buffer(-GROW * .9, 1).intersection(frame).difference(plan.buffer(-OVERLAP, join_style='mitre'))
    own = Polygon()
    drawn = json.loads((root / f'public/plans/{name}.json').read_text())
    for row in drawn['items']:
        if row[0] == 'g' and row[1] == 9 and row[3] is None and (row[2] if row[2] is not None else -9999) <= town['since']:
            area = Polygon()
            for ring in row[10]:
                area = area.symmetric_difference(flat(Polygon(np.cumsum(np.array(ring).reshape(-1, 2), axis=0) / drawn.get('unit', 1e6))).buffer(0))
            own = own.union(area)
    water = [(c, g) for c, g, row in read('water') if row['subtype'] != 'human_made']
    # The town reaches under its rivers and lakes, which are drawn over it, but not into the sea.
    inland = unary_union([p for c, g in water if c != 'ocean' for p in polygons(g.intersection(frame))]).intersection(ground.buffer(ROUND))
    sea = unary_union([p for c, g in water if c == 'ocean' for p in polygons(g.intersection(frame))])
    # At the sea, houses that meet the plan where it has no town of this kind stand on land won since, which the plan dates.
    meets = own.buffer(ROUND)
    ground = unary_union([p for p in polygons(ground) if not p.intersects(plan) or p.intersection(plan).intersection(meets).area > .3 * p.intersection(plan).area or p.distance(sea) > 200]).union(own)
    ground = ground.union(inland).simplify(3).buffer(ROUND, 2).simplify(3).buffer(-2 * ROUND, 2).simplify(3).buffer(ROUND, 2).difference(sea).simplify(10)
    wet = unary_union([p for c, g in water for p in polygons(g.intersection(beyond))]).buffer(0)
    wood = unary_union([p for c, g, _ in read('land') if c in ('forest', 'wood') for p in polygons(g.intersection(frame))])
    wood = wood.buffer(8, 1).buffer(-8, 1).difference(wet).difference(inland).difference(ground)
    way = [(c, g.intersection(beyond), row) for c, g, row in read('segment')]
    hidden = lambda row: any('is_tunnel' in (f['values'] or []) and (not f['between'] or f['between'][1] - f['between'][0] > .5) for f in row.get('rail_flags') or [])
    out = {
        'g': rings(shapely.make_valid(ground), 30000), 'h': rings(wet.simplify(5), WATER), 'w': rings(wood.simplify(18), WOOD),
        'l': lines([g.intersection(beyond).difference(wet) for c, g in water if c in ('river', 'canal') and 'Line' in g.geom_type], 300, 6),
        'r': lines([g for c, g, _ in way if c in ROADS], ROAD, 5),
        'e': lines([g for c, g, row in way if c in RAILS and not hidden(row)], RAIL, 5),
    }
    packed = {'box': town['box'], 'since': town['since']}
    for kind, shapes in out.items():
        rows = []
        for points in shapes:
            at = np.round((np.array(points)[:, :2] / [wide, METRES] + [lon, lat]) * UNIT).astype(int)
            steps = np.diff(at, axis=0, prepend=[[0, 0]])
            steps = steps[np.r_[True, np.any(steps[1:] != 0, axis=1)]]
            if len(steps) > (2 if kind in 'ghw' else 1):
                rows.append(steps.ravel().tolist())
        if rows:
            packed[kind] = rows
    path = root / 'public/plans/beyond' / f'{name}.json'
    path.write_text(json.dumps(packed, separators=(',', ':')))
    return name, path.stat().st_size


if __name__ == '__main__':
    source, found = Path(sys.argv[1]), towns()
    chosen = sys.argv[2:] or list(found)
    source.mkdir(exist_ok=True)
    fetch(source, {k: found[k] for k in chosen})
    folder = root / 'public/plans/beyond'
    folder.mkdir(exist_ok=True)
    if not sys.argv[2:]:
        for old in folder.glob('*.json'):
            if old.stem not in found:
                old.unlink()
    with ProcessPoolExecutor(4) as pool:
        sizes = dict(pool.map(build, [(source, k, found[k]) for k in chosen], chunksize=2))
    print(len(sizes), 'towns', sum(sizes.values()) // 1000, 'KB, largest', max(sizes.items(), key=lambda x: x[1]))
