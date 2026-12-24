"""Build the Greek and Roman aqueducts: python3 scripts/aqueducts.py SOURCES

Reads data/aqueducts.txt and writes public/aqueducts/map.json. SOURCES holds
  aqueducts.geojson     Cultural-Data/aqueducts of github.com/AWMC/geodata (ODbL)
  pleiades.zip          pleiades.datasets-v4.1.zip of doi.org/10.5281/zenodo.15540082 (CC BY 3.0)
  aqueducts.parquet     Overture Maps 2026-12-16.0, base/infrastructure, class aqueduct (OpenStreetMap, ODbL)
Needs pyarrow and Shapely.

A line "source KEY | label | address" names a source. An aqueduct begins with
  RANK ancient place = today in English = today in German ; shapes
and indented lines can follow: name English | German, date YEAR with ~ for about, km LENGTH,
fact English | German, src KEY (pleiades for its page there).
rank    from 0 (shows first) to 3
place   ? where no ancient name is known. Names equal to the one before can be left out
shapes  a:1,2 lines of the Ancient World Mapping Center, by position in the file
        p:1,2 records of Pleiades. Their shape counts only where a: is missing and it is no mere map square
        o:Name_with_lines[@lon,lat] bridges in OpenStreetMap, near a point if the name is common
        w:Q1@lon,lat a point of Wikidata
        v:1@lon,lat a point of vici.org
        x:lon,lat the town, for aqueducts whose course is not in the data
        @Town the same by its title in Pleiades
        r:lon,lat/lon,lat known places from the spring to the town, in order, joined by straight lines: an approximate
        course. An open end / leads to the town of x: or @. Several r: are branches
        b:lon,lat,Name a bridge and t:lon,lat,Name a tunnel on the way, with lines instead of spaces
kind    in map.json: 0 course, 1 known place, 2 town, 3 approximate course
"""
import collections
import json
import math
import re
import sys
import zipfile
from pathlib import Path

import pyarrow.parquet as pq
import shapely
from shapely.geometry import Point, shape

root, source = Path(__file__).resolve().parents[1], Path(sys.argv[1])
awmc = [shape(f['geometry']) for f in json.loads((source / 'aqueducts.geojson').read_text())['features']]
bridges = collections.defaultdict(list)
for row in pq.read_table(source / 'aqueducts.parquet').to_pylist():
    name = (row['names'] or {}).get('primary')
    if name:
        bridges[name].append(shapely.from_wkb(row['geometry']))


def records():
    """What the data file asks of Pleiades: the records of aqueducts by number and the towns with a position."""
    towns, places = [], {}
    with zipfile.ZipFile(source / 'pleiades.zip') as z:
        for name in z.namelist():
            if '/data/json/' not in name or not name.endswith('.json'):
                continue
            number, raw = name.rsplit('/', 1)[1][:-5], z.read(name)
            wanted = number in asked
            if not wanted and b'"settlement' not in raw and b'"urban' not in raw:
                continue
            d = json.loads(raw)
            if wanted:
                places[number] = d
            elif d.get('reprPoint') and any(exact(shape(l['geometry'])) for l in d['locations'] if l['geometry']):
                towns.append((d['title'], *d['reprPoint'], len(d['references'])))
    return towns, places


def exact(geometry):
    """Pleiades gives a square of its grid where it knows no better position."""
    return geometry.geom_type != 'Polygon' or geometry.area < .01


def lines(geometry):
    if geometry.geom_type in ('Polygon', 'MultiPolygon'):
        # A bridge drawn as an area: its long axis.
        box = geometry.minimum_rotated_rectangle.exterior.coords
        sides = sorted(zip(box, box[1:]), key=lambda s: math.dist(*s))[:2]
        return [shapely.LineString([((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in sides])]
    return [g for g in shapely.get_parts(geometry) if g.geom_type == 'LineString']


def pack(line):
    out, x, y = [], 0, 0
    for lon, lat, *_ in line.simplify(4e-6).coords:
        a, b = round(lon * 1e6), round(lat * 1e6)
        if (a, b) != (x, y):
            out += [a - x, b - y]
        x, y = a, b
    return out


def period(found):
    """First year and name of the period in Pleiades."""
    times = [(l['start'], l['end']) for d in found for l in d['locations'] if l.get('start') is not None and l['start'] < 640]
    first, last = min((t[0] for t in times), default=-30), max((t[1] for t in times), default=640)
    if first < -330:
        return first, 'c'
    if first < -30:
        return first, 'h' if last <= -30 else 'b'
    return (first, 'l') if first >= 300 else (-30, 'r')


pairs = lambda text: (lambda a: [a[0], a[-1]])([p.strip() for p in text.split('|')])
sources, entries = {}, []
for line in (root / 'data/aqueducts.txt').read_text().splitlines():
    if not line.strip() or line.startswith('#'):
        continue
    if line.startswith('source '):
        key, label, address = [p.strip() for p in line[7:].split('|')]
        sources[key] = [label, address]
    elif line[0] == ' ':
        key, _, value = line.strip().partition(' ')
        assert key in ('name', 'date', 'km', 'fact', 'src') and key not in entries[-1], line
        entries[-1][key] = value
    else:
        head, shapes = line.split(' ; ') if ' ; ' in line else (line, '')
        entries.append({'rank': int(head[0]), 'place': [p.strip() for p in head[2:].split(' = ')], 'shapes': shapes, 'line': line})
asked = {n for e in entries for m in re.findall(r'p:([\d,]+)', e['shapes']) for n in m.split(',')}
towns, places = records()
used, cited, out, seen = set(), [], [], collections.Counter()
for e in entries:
    found, points, kind, link, stand, rough, built = [], [], 0, None, None, [], []
    town = re.search(r'@([^\d-].*)$', e['shapes'])
    shapes = e['shapes'][:town.start()] if town and ':' not in town[1] else e['shapes']
    town = town if shapes != e['shapes'] else None
    numbers = [n for m in re.findall(r'p:([\d,]+)', shapes) for n in m.split(',')]
    near = [places[n] for n in numbers]
    for token in shapes.split():
        how, _, rest = token.partition(':')
        if how == 'a':
            for n in map(int, rest.split(',')):
                assert n not in used, f'{n} twice'
                used.add(n)
                found += lines(awmc[n])
        elif how == 'o':
            name, _, where = rest.partition('@')
            parts = bridges[name.replace('_', ' ')]
            if where:
                parts = [g for g in parts if g.distance(Point(*map(float, where.split(',')))) < .03]
            assert parts, token
            found += [l for g in parts for l in lines(g)]
        elif how in ('w', 'v'):
            number, where = rest.split('@')
            link = link or how + number
            points.append(Point(*map(float, where.split(','))))
        elif how == 'r':
            rough.append([tuple(map(float, p.split(','))) if p else None for p in rest.split('/')])
        elif how in ('b', 't'):
            lon, lat, name = rest.split(',', 2)
            built.append([how, round(float(lon) * 1e6), round(float(lat) * 1e6), name.replace('_', ' ')])
        elif how == 'x':
            stand = Point(*map(float, rest.split(',')))
        else:
            assert how == 'p', token
    if not found and not points:
        for d in near:
            for l in d['locations']:
                g = l['geometry'] and shape(l['geometry'])
                if g and exact(g):
                    found += lines(g)
                    points.append(g.centroid)
    if not found and not points and stand:
        points, kind = [stand], 2
    elif not found and not points:
        assert town, e['line']
        text = town[1].strip().lower()
        fit = [t for t in towns if re.search(r'(^|[/ (])' + re.escape(text), t[0].lower())]
        square = next((Point(d['reprPoint']) for d in near if d.get('reprPoint')), None)
        if square:
            fit = [t for t in fit if abs(t[1] - square.x) < .75 and abs(t[2] - square.y) < .75]
        assert fit, e['line']
        best = max(fit, key=lambda t: t[3])
        print('town', text, '->', best)
        points, kind = [Point(best[1], best[2])], 2
    elif not any(t.startswith('a:') for t in shapes.split()):
        # A bridge alone is a place on the way, not the course.
        kind = 1
    if rough:
        assert kind, e['line']
        if any(None in r for r in rough):
            assert kind == 2, e['line']
            rough = [[p or (points[0].x, points[0].y) for p in r] for r in rough]
        kind, points = 3, []
    ways = [shapely.LineString(r) for r in rough]
    longest = max(ways or found, key=lambda l: l.length, default=None)
    middle = longest.interpolate(.5, normalized=True) if longest else points[0]
    if e.get('src') and e['src'] != 'pleiades':
        if e['src'] not in cited:
            assert e['src'] in sources, e['line']
            cited.append(e['src'])
        link = cited.index(e['src'])
    elif numbers:
        link = 'p' + numbers[0]
    elif link is None:
        link = 'a' if 'a:' in shapes else 'o'
    place = e['place'] + e['place'][-1:] * (3 - len(e['place']))
    first, about = (int(e['date'].split()[0]), 'about' if '~' in e['date'] else 'year') if 'date' in e else (None, None)
    known = [first, 'a' if about == 'about' else 'y'] if first is not None else list(period(near))
    name = pairs(e['name']) if 'name' in e else 0
    seen[kind] += 1
    # Metres would be false precision for places that stand for a town.
    extra = [[round(p.x * 1e6), round(p.y * 1e6)] for p in points if not found or p.distance(middle) > .02]
    out.append([e['rank'], place, name, *known, float(e['km']) if 'km' in e else 0, pairs(e['fact']) if 'fact' in e else 0, link, kind,
                round(middle.x * 1e6), round(middle.y * 1e6), extra if len(extra) > 1 else [], [pack(l) for l in found if len(pack(l)) >= 4],
                *([[pack(l) for l in ways], built] if ways or built else [])])
print('lines not used:', sorted(set(range(len(awmc))) - used), 'sources without use:', set(sources) - set(cited))
target = root / 'public/aqueducts'
target.mkdir(exist_ok=True)
(target / 'map.json').write_text(json.dumps({'sources': [sources[k] for k in cited], 'items': out}, ensure_ascii=False, separators=(',', ':')))
print(len(out), 'aqueducts; courses, places, towns, approximate:', [seen[k] for k in range(4)], (target / 'map.json').stat().st_size)
