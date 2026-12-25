"""Give the map of French history the true borders of France since 1815: python3 scripts/latefrance.py SOURCES

Run it after scripts/gallia.py and the scripts that change its map. SOURCES holds ohm-europe.geojson, borders of OpenHistoricalMap (CC0), see
europe.py, and ne_10m_land.geojson. scripts/gallia.py joins the provinces of 1789 to the land of today, so that Saarbrücken, Landau and
other places that France lost by 1815 stayed French in all later periods. Can run again.
"""
import json
import sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import Polygon, box, shape

from borders import cut, load, packed, parts, save, seamless, solid, thinner
from realms import coarse
from shore import offshore

# Year of the borders in public/gallia and the relation of France at that time. 1871 and 1942
# have France with Alsace-Lorraine, which the map shows apart. Its border of 1871 is that of LEFT.
LEFT = 2696298
FRANCE = {1815: 2913644, 1860: 2747010, 1871: 2696299, 1919: 2696299, 1942: 2696299, 1950: 2692931}
source = Path(sys.argv[1])
near = box(-6, 41, 10.5, 52)
land = solid(shapely.union_all([shapely.make_valid(shape(f['geometry'])) & near for f in json.load(open(source / 'ne_10m_land.geojson'))['features']]))
known = {f['properties']['id']: solid(shape(f['geometry'])) for f in json.load(open(source / 'ohm-europe.geojson'))['features'] if f['properties']['id'] in {*FRANCE.values(), LEFT}}
data = load('gallia/map')
for period in data['periods']:
    year = period['year']
    if year not in FRANCE: continue
    fine = load(f'gallia/{year}')
    lines, areas = [np.cumsum(np.array(a).reshape(-1, 2), axis=0) / 1000 for a in fine['lines']], {}
    for n, rings in enumerate(fine['realms']):
        area = Polygon()
        for ring in rings:
            points = np.vstack([lines[k] if k >= 0 else lines[~k][::-1] for k in ring])
            if len(points) > 3: area = area.symmetric_difference(shapely.make_valid(Polygon(points)))
        areas[n] = solid(area)
    # The French lands have the kinds 1 and 5. The main one takes what was missing.
    french = [n for n, r in enumerate(period['realms']) if r[4]]
    main = max(french, key=lambda n: areas[n].area)
    france = known[FRANCE[year]].simplify(.0005)
    france = solid(offshore([solid(france & land)], [solid(land - france)])[0])
    before = solid(shapely.union_all([areas[n] for n in french]))
    lost, gained = solid(before - france), solid((shapely.union_all(list(areas.values())) & france) - before)
    new = {n: solid(a - lost if n in french else a - gained) for n, a in areas.items()}
    new[main] = solid(new[main] | gained)
    if year == 1871:
        alsace = next(n for n in french if n != main)
        whole = solid(new[alsace] | new[main])
        new[alsace] = solid(shapely.union_all([p for p in parts(solid(whole - known[LEFT])) if p.intersects(areas[alsace]) and p.area > .2]))
        new[main] = solid(whole - new[alsace])
    for piece in parts(lost):
        rim = piece.buffer(.01, quad_segs=1)
        beside = {n: (rim & a).area for n, a in new.items() if n not in french and a.intersects(rim)}
        if beside:
            n = max(beside, key=beside.get)
            new[n] = solid(new[n] | piece.buffer(1e-4, quad_segs=1) - france)
    new = seamless(new, shapely.union_all([a.envelope for a in areas.values()]).envelope)
    exact, wide = thinner(new, .003), thinner(new, .05)
    rings = [packed(exact[n], 1000, .0005) if n in exact else [] for n in areas]
    arcs, refs = cut([r for realm in rings for r in realm])
    refs = iter(refs)
    save(f'gallia/{year}', dict(lines=arcs, realms=[[next(refs) for _ in realm] for realm in rings]))
    for n, realm in enumerate(period['realms']): realm[6] = packed(wide[n], 1000, .01) if n in wide else []
    print(year, 'lost', round(lost.area, 2), 'gained', round(gained.area, 2), flush=True)
for period in data['periods']:
    for realm in period['realms']: realm[6] = coarse(realm[6], 3)
save('gallia/map', data)
