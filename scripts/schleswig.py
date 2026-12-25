"""Give the map of Danish history the true borders of Schleswig: python3 scripts/schleswig.py OHM   (once, after scripts/denmark.py)

OHM is ohm-europe.geojson, borders of OpenHistoricalMap (CC0), see europe.py.

denmark.py draws Schleswig with the municipalities of today. The border along the Kongeå lies elsewhere: the land around Rødding belonged
to Schleswig and was German from 1864 to 1920. This adds three units:
  KO  parts of the duchy that came to Denmark in 1864: Ærø aside, the eight parishes south of Kolding and the land around Ribe
  RE  parts of the kingdom within Schleswig until 1864, such as Møgeltønder, German until 1920
  RS  the same on Amrum, western Föhr and the north of Sylt, German to this day
"""
import json
import sys

import numpy as np
import shapely
from shapely.geometry import shape

from borders import joined, load, packed, save, solid, thinner

DUCHY, GERMANY = 2691969, 2692425
known = {f['properties']['id']: shapely.make_valid(shape(f['geometry'])) for f in json.load(open(sys.argv[1]))['features'] if f['properties']['id'] in (DUCHY, GERMANY)}
duchy, germany = known[DUCHY], known[GERMANY]
units = load('denmark/map')['units']
assert 'KO' not in units, 'done before'
at = {u: units.index(u) for u in ('DK', 'NS', 'SS')} | {u: len(units) + i for i, u in enumerate(('KO', 'RE', 'RS'))}
for name, unit, tolerance, least in (('map', 1000, .003, 1e-4), ('detail', 10000, .0004, 1e-6)):
    data = load(f'denmark/{name}')
    old = {u: solid(joined(data['areas'][at[u]], unit)) for u in ('DK', 'NS', 'SS')}
    # Strips along coasts are only the difference between two sources.
    clear = lambda area, size: solid(shapely.union_all([p for p in shapely.get_parts(solid(area)) if p.area > size]))
    new = dict(KO=clear((old['DK'] & duchy) - germany, .001), RE=clear((old['NS'] & germany) - duchy, .002), RS=clear((old['SS'] & germany) - duchy, .002))
    # The islets near Amrum and Föhr belong to them, the coast of the mainland does not.
    new['RS'] = clear(new['RS'] & shapely.box(8, 54.5, 8.6, 55.2), .002)
    gain = clear(old['DK'] & germany, .001)
    new['NS'] = solid((old['NS'] | gain) - new['RE'])
    new['DK'] = solid(old['DK'] - gain - new['KO'])
    new['SS'] = solid(old['SS'] - new['RS'])
    new = thinner({at[u]: a for u, a in new.items()}, tolerance)
    data['areas'] += [[], [], []]
    for i, area in new.items(): data['areas'][i] = packed(area, unit, least)
    pairs = {(a, b) for a in new for b in new if a < b}
    lines = [b for b in data['borders'] if (min(b[:2]), max(b[:2])) not in pairs]
    for a, b in sorted(pairs):
        shared = shapely.line_merge(shapely.set_precision(new[a], 1 / unit).boundary & shapely.set_precision(new[b], 1 / unit).boundary)
        for l in shapely.get_parts(shared):
            if l.geom_type == 'LineString': lines.append([a, b, *np.diff(np.rint(shapely.get_coordinates(l) * unit).astype(int), axis=0, prepend=[[0, 0]]).ravel().tolist()])
    data['borders'] = lines
    if name == 'map':
        data['units'] += ['KO', 'RE', 'RS']
        ko, re, rs, ae, rows = at['KO'], at['RE'], at['RS'], units.index('AE'), []
        for first, last, status, held, *rest in data['rows']:
            # Ærø too belonged to the duchy until 1864.
            if ae in held:
                rows += [[first, last, status, [u for u in held if u != ae], *rest], [965, 1231, 'k', [ae, ko], '', '', 0, 0], [1864, 9999, 'k', [ae, ko], '', '', 0, 0],
                         [first, 1863, 'k', [re, rs], '', '', 0, 0], [1920, 9999, 'k', [re], '', '', 0, 0]]
            else: rows.append([first, last, status, held + [ae, ko] if held == [at['NS'], at['SS']] and status == 'f' else held, *rest])
        data['rows'] = rows
    save(f'denmark/{name}', data)
