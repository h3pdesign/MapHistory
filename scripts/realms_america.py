#!/usr/bin/env python3
"""Lay the borders of the Aztec, Maya and Inca maps along rivers and ridges, see course.py.

Usage: python3 scripts/realms_america.py SOURCES [aztec] [maya] [inca]   (once: it starts from the lines in public/)

SOURCES is the folder described in course.py. The outlines come from Cliopatria and are about 20 km rough. Only the "realm" of
map.json and detail.json changes. Towns that lay inside stay inside.
"""
import json, sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Polygon

import course as natural
from shore import pack

root = Path(__file__).resolve().parents[1]
polygons = lambda area: [p for p in shapely.get_parts(shapely.get_parts(np.atleast_1d(area))) if p.geom_type == 'Polygon' and p.area > 0]

def build(source, name):
    maps = {file: json.loads((root / f'public/{name}/{file}.json').read_text()) for file in ('map', 'detail')}
    old = {kind: shapely.union_all([shapely.make_valid(Polygon(np.cumsum(np.reshape(r[1:], (-1, 2)), axis=0) / 10000)) for r in maps['detail']['realm'] if r[0] == kind]) for kind in (0, 1)}
    old = {kind: area for kind, area in old.items() if not area.is_empty}
    west, south, east, north = shapely.total_bounds(list(old.values()))
    # Small islands stay as they are. The rest may reach over the coast, which cuts it afterwards.
    towns = [tuple(p[1:3]) for p in maps['map']['places']]
    new = natural.course(source, old, (west - 1, south - 1, east + 1, north + 1), 1.3 if name == 'inca' else .9, 30, towns)
    land, tree, *_ = natural.pieces(source)
    ground = shapely.union_all(land[tree.query(shapely.box(west - 1, south - 1, east + 1, north + 1))])
    cells = [shapely.intersection(new[kind], ground) for kind in old]
    for file, unit, tolerance, least in (('map', 1000, .008, .004), ('detail', 10000, .0015, .0005)):
        rows = []
        for kind, area in zip(old, shapely.coverage_simplify(cells, tolerance)):
            for p in sorted(polygons(area), key=lambda p: -p.area):
                if p.area > least: rows += [[kind, *pack(line.coords[:-1], unit)] for line in (p.exterior, *(h for h in p.interiors if Polygon(h).area > least))]
        maps[file]['realm'] = rows
        (root / f'public/{name}/{file}.json').write_text(json.dumps(maps[file], ensure_ascii=False, separators=(',', ':')) + '\n')
    print(name, {kind: (round(old[kind].area, 2), round(cells[i].area, 2)) for i, kind in enumerate(old)})

if __name__ == '__main__':
    for name in sys.argv[2:] or ('aztec', 'maya', 'inca'): build(sys.argv[1], name)
