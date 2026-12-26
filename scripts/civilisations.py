"""Builds public/civilisations/overview.json for the comparison of civilisations (src/civilisations.js).

The texts, dates and sources stand in data/civilisations.txt. Titles and inventions come from public/history, so run
it after scripts/history.py has changed them. src/civilisations.test.js tells when it is out of date.
"""
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parent.parent
public = root / 'public'
starts = {
    'enc:': 'https://www.encyclopedia.com/', 'sci:': 'https://scispace.com/papers/',
    'wh:': 'https://www.worldhistory.org/', 'mt:': 'https://mathshistory.st-andrews.ac.uk/HistTopics/',
}
rows = [row for file in sorted((public / 'history').glob('index-*.json')) for row in json.loads(file.read_text())]


def event(start):
    """The one event whose year and title begin this way: its key and both titles."""
    plain = start.replace('’', "'")
    found = [row for row in rows if f'{row[0]} {row[9]}'.replace('’', "'").startswith(plain)]
    if len(found) != 1:
        raise SystemExit(f'{len(found)} events begin with "{start}"')
    row = found[0]
    return [f'{row[0]} {row[9]}', row[9], row[10]]


def simple(points, least):
    """Douglas and Peucker: leaves out points that lie closer to the line than least."""
    keep, parts = {0, len(points) - 1}, [(0, len(points) - 1)]
    while parts:
        a, b = parts.pop()
        (ax, ay), (bx, by) = points[a], points[b]
        length = math.hypot(bx - ax, by - ay)
        far, at = 0, 0
        for i in range(a + 1, b):
            x, y = points[i]
            d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length if length else math.hypot(x - ax, y - ay)
            if d > far:
                far, at = d, i
        if far > least:
            keep.add(at)
            parts += [(a, at), (at, b)]
    return [points[i] for i in sorted(keep)]


def land():
    """The coasts for a small map of the world, in tenths of a degree, each point as the step from the last."""
    rings = []
    for shape in json.loads((public / 'land.json').read_text())['geometries']:
        for polygon in [shape['coordinates']] if shape['type'] == 'Polygon' else shape['coordinates']:
            ring = polygon[0]
            xs, ys = [p[0] for p in ring], [p[1] for p in ring]
            if max(ys) < -56 or (max(xs) - min(xs)) * (max(ys) - min(ys)) < .6:
                continue
            line = [(round(x * 10), round(y * 10)) for x, y in simple(ring, .22)]
            if len(line) > 3:
                rings.append([n for i, (x, y) in enumerate(line) for n in (x - line[i - 1][0] * (i > 0), y - line[i - 1][1] * (i > 0))])
    return rings


civs, places, techs, sources, known, cells = [], {}, [], {}, [], []
for line in (root / 'data/civilisations.txt').read_text().splitlines():
    if not line or line.startswith('#'):
        continue
    kind, *part = line.split('|')
    if kind == 'civ':
        key, area, start, end, lon, lat, *words = part
        civs.append({'id': key, 'area': area, 'span': [int(start), int(end)], 'at': [float(lon), float(lat)], 'name': words[:2], 'text': words[2:]})
    elif kind == 'place':
        places[part[0]] = [float(part[1]), float(part[2]), *part[3:]]
    elif kind == 'tech':
        key, icon, *words = part
        techs.append({'id': key, 'icon': icon, 'name': words[:2], 'text': words[2:]})
    elif kind == 'source':
        key, name, address = part
        for short, full in starts.items():
            if address.startswith(short):
                address = full + address[len(short):]
        sources[key] = [name, address]
    elif kind == 'known':
        known.append(part)
    else:
        cells.append((kind, part))

order = {civ['id']: civ for civ in civs}
subjects = [tech['id'] for tech in techs]
made, used = {}, []
for civ, (tech, year, origin, en, de, source, start) in cells:
    if civ not in order or tech not in subjects or (civ, tech) in made or not (source or start):
        raise SystemExit(f'Check the line {civ}|{tech}')
    how, _, places_from = origin.partition(':')
    giving = places_from.split(',') if places_from else []
    if how not in ('own', 'from', 'mixed', 'none') or (how == 'from') > bool(giving) or [g for g in giving if g not in order and g not in places]:
        raise SystemExit(f'Check the origin of {civ}|{tech}')
    if source and source not in used:
        used.append(source)
    made[civ, tech] = {
        'civ': civ, 'tech': tech, 'origin': how, 'from': giving, 'text': [en, de],
        **({'year': int(year.rstrip('!')), 'exact': year.endswith('!')} if year else {}),
        **({'source': used.index(source)} if source else {}), **({'event': event(start)} if start else {}),
    }
for tech, earlier, later in known:
    for civ in later.split():
        if (civ, tech) in made or (earlier, tech) not in made:
            raise SystemExit(f'Check the line known|{tech}|{earlier}')
        made[civ, tech] = {'civ': civ, 'tech': tech, 'origin': 'known', 'from': [earlier], 'year': order[civ]['span'][0]}
if set(sources) - set(used):
    raise SystemExit(f'Sources without a cell: {set(sources) - set(used)}')

# An event that the table tells for one civilisation is not listed as an invention of its neighbours.
told = {}
for (civ, _), cell in made.items():
    if 'event' in cell:
        told.setdefault(cell['event'][0], set()).add(civ)

for civ in civs:
    # Africa has one map for both kingdoms on the Nile and in the west.
    side = {'kush': lambda lon: lon > 20, 'westafrica': lambda lon: lon <= 20}.get(civ['id'], lambda lon: True)
    found = [row for row in rows if '9' in row[2] and civ['area'] in row[2] and side(row[5]) and civ['span'][0] <= row[0] <= civ['span'][1]
             and not set({'europe': 'L', 'rome': 'G', 'phoenicia': 'G'}.get(civ['id'], '')) & set(row[2])
             and told.get(f'{row[0]} {row[9]}', {civ['id']}) >= {civ['id']}]
    best = sorted(sorted(found, key=lambda row: -row[4])[:6], key=lambda row: row[0])
    civ['inventions'] = [[f'{row[0]} {row[9]}', row[9], row[10]] for row in best]

target = public / 'civilisations/overview.json'
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps({
    'civs': civs, 'places': places, 'techs': techs, 'cells': [made[c['id'], t] for c in civs for t in subjects if (c['id'], t) in made],
    'sources': [sources[key] for key in used], 'land': land(),
}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(target, target.stat().st_size, 'bytes,', len(made), 'cells')
