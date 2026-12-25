#!/usr/bin/env python3
"""Lay the borders of the World War maps in Europe and the Near East along those of OpenHistoricalMap, and carry the coasts out to sea.

Usage: python3 scripts/warborders.py OHM [1] [2]   (needs NumPy and Shapely 2.1, takes about a minute. Then run fronts.py)
  OHM   ohm-europe.geojson, borders of OpenHistoricalMap (CC0) with first and last year, see europe.py

scripts/worldwars.py puts the states together from today's districts. Where OpenHistoricalMap knows the border of the time, this
script moves the land to the right state in public/ww1 and public/ww2, in map.json and detail.json. The order of the states stays.
coast.json holds the same states for close views. They reach out to sea there, and the coast of src/shore.js cuts them.
"""
import json, sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import Polygon, box, shape
from realms import coarse
from shore import offshore, pack

root = Path(__file__).resolve().parents[1]
# The source ends here. Beyond it the districts of today stay.
WINDOW = box(-25, 34.02, 60, 71.7)
# Number in OpenHistoricalMap | state it belongs to, followed by others whose land it holds too.
KNOWN = {1: '''
2692361 | Austria-Hungary
2692425 | German Empire
2692585 | Greece
2693260 | Romania
2696424 | Italy, Libya
2830316 | Italy
2739656 | Montenegro
2746680 | Bulgaria
2746681 | Serbia
2797729 | Belgium
2798802 | Switzerland
2748545 | Luxembourg
2746467 | Liechtenstein
2855613 | Albania
2849728 | Ottoman Empire
2851294 | Russian Empire
2860486 | Spain
2866012 | France, Algeria
2869935 | Denmark, Iceland, Greenland
2883430 | Netherlands
2692524 | Sweden
2692537 | Norway
2807009 | Portugal
''', 2: '''
2704709 | German Reich, Bohemia and Moravia
2691478 | Danzig
2741574 | Poland
2855606 | Lithuania
2704702 | Latvia
2801387 | Estonia
2959045 | Finland
2851157 | Soviet Union
2693259 | Romania
2747871 | Hungary
2692768 | Slovakia
2747831 | Yugoslavia
2848878 | Bulgaria
2873762 | Greece
2855615 | Albania
2851104 | Italy, Libya
2920371 | Italy
2864004 | Turkey
2860484 | Spain
2696299 | France, Algeria
2800293 | Belgium
2798802 | Switzerland
2748545 | Luxembourg
2746467 | Liechtenstein
2869937 | Denmark, Iceland, Greenland
2883430 | Netherlands
2870046 | Sweden
2851798 | Norway
2807009 | Portugal
'''}
# Lands that only the border of the Spanish zone changes. Those without a name are colonies.
KEPT = {'', 'Algeria', 'Tunisia', 'Morocco', 'Libya'}
# Lands of Denmark that the first map names as if they were states of their own.
NAMES = {1: {'Iceland': ('Iceland (Danish)', 'Island (dänisch)'), 'Greenland': ('Greenland (Danish)', 'Grönland (dänisch)')}, 2: {}}

polygons = lambda g: [p for p in shapely.get_parts(shapely.get_parts(np.atleast_1d(g))) if p.geom_type == 'Polygon' and p.area > 0]

def unfold(numbers, unit):
    return np.cumsum(np.reshape(numbers, (-1, 2)), axis=0) / unit

def filled(rings):
    """Rings drawn with the rule "evenodd" as one area."""
    found = shapely.Point()
    for ring in sorted((shapely.make_valid(Polygon(unfold(r, 10000))) for r in rings if len(r) > 5), key=lambda p: -p.area):
        found = shapely.symmetric_difference(found, ring) if shapely.intersects(found, ring) else shapely.multipolygons(polygons([found, ring]))
    return found

def rings(area, unit, least):
    parts = sorted(polygons(area), key=lambda p: -p.area)
    lines = [line for i, p in enumerate(parts) if not i or p.area >= least(p) for line in (p.exterior, *p.interiors)]
    return [r for r in (pack(line.coords[:-1], unit) for line in lines) if len(r) > 5]

def write(file, data):
    file.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(file.name, file.stat().st_size // 1024, 'KB')

def build(number, features):
    folder = root / f'public/ww{number}'
    data = json.loads((folder / 'map.json').read_text())
    states = data['states']
    names = [s[0].removesuffix(' (Danish)') for s in states]
    old = [filled(r) for r in json.loads((folder / 'detail.json').read_text())]
    rules = [(line.split('|')[0].strip(), [names.index(n.strip()) for n in line.split('|')[1].split(',')]) for line in KNOWN[number].strip().splitlines()]
    known = [shapely.make_valid(shape(features[id])) for id, _ in rules]
    known = shapely.intersection(shapely.coverage_simplify(np.array([shapely.multipolygons(polygons(k)) for k in known]), .0012), WINDOW)
    # All lines together cut the land into faces, and each face has one owner.
    lines = shapely.union_all([*shapely.boundary(old), *shapely.boundary(known)], grid_size=1e-4)
    faces = shapely.get_parts(shapely.polygonize([lines]))
    spots = shapely.point_on_surface(faces)
    owner, claim = np.full(len(faces), -1), np.full(len(faces), -1)
    for owners, areas in ((owner, old), (claim, known)):
        face, area = shapely.STRtree(areas).query(spots, predicate='within')
        owners[face] = area
    before = owner.copy()
    for i in np.flatnonzero((owner >= 0) & (claim >= 0)):
        members = rules[claim[i]][1]
        if owner[i] in members or names[owner[i]] in KEPT and names[members[0]] != 'Spain': continue
        owner[i] = members[0] if len(members) == 1 else min(members, key=lambda m: shapely.distance(old[m], spots[i]))
    moved = {}
    for i in np.flatnonzero(owner != before): moved[names[before[i]], names[owner[i]]] = moved.get((names[before[i]], names[owner[i]]), 0) + faces[i].area
    print({k: round(v, 2) for k, v in moved.items() if v > .02})
    cells = [shapely.multipolygons(polygons(shapely.union_all(faces[owner == i], grid_size=1e-4))) for i in range(len(names))]
    assert all(not c.is_empty for c in cells)
    # Thin strips cut off from their state go to the neighbour with the longest common border.
    cells = settle(cells)
    europe = box(-12, 27, 50, 71)
    write(folder / 'detail.json', coarse([rings(c, 10000, lambda p: .00015 if europe.intersects(p) else .0005) for c in shapely.coverage_simplify(cells, .002)], 2))
    for state, area in zip(states, shapely.coverage_simplify(cells, .06)):
        state[6] = rings(area, 1000, lambda p: .02)
        state[:2] = NAMES[number].get(state[0], state[:2])
    data['shore'] = 1
    write(folder / 'map.json', data)
    write(folder / 'coast.json', [rings(c, 10000, lambda p: 0) for c in shapely.simplify(offshore(cells), 0)])

def settle(cells):
    parts, owner = zip(*((p, i) for i, c in enumerate(cells) for p in polygons(c)))
    parts, owner = np.array(parts), np.array(owner)
    small = np.flatnonzero((shapely.area(parts) < .01) & shapely.is_empty(shapely.buffer(parts, -.006)))
    tree, given = shapely.STRtree(parts), owner.copy()
    for i in small:
        near = [j for j in tree.query(parts[i], predicate='touches') if owner[j] != owner[i] and j not in small]
        shared = [shapely.length(shapely.intersection(parts[i].boundary, parts[j].boundary)) for j in near]
        if near and max(shared) > 0: given[i] = owner[near[int(np.argmax(shared))]]
    return [shapely.multipolygons(polygons(shapely.union_all(parts[given == i], grid_size=1e-4))) for i in range(len(cells))]

if __name__ == '__main__':
    wanted = {id.split('|')[0].strip() for rules in KNOWN.values() for id in rules.strip().splitlines()}
    source = {str(f['properties']['id']): f['geometry'] for f in json.load(open(sys.argv[1]))['features'] if str(f['properties']['id']) in wanted}
    for number in map(int, sys.argv[2:] or KNOWN): build(number, source)
