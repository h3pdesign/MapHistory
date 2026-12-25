"""Builds the ground plans of the Gothic churches: python3 scripts/cathedrals.py SOURCES [key ...]

SOURCES holds one extract of Overture Maps per church and layer, as scripts/plans.py reads them: KEY_building.parquet,
KEY_part.parquet (building parts), KEY_segment.parquet, KEY_water.parquet. Names, places and sources of the churches are in
data/gothic.txt, their layout is in data/cathedrals.txt. Writes public/plans/church-KEY.json and src/cathedralPlans.js.

The outline is the mapped one, turned so that x runs in metres from the west end and y to the north (left) of the axis.
What stands inside, piers, vaults and the walls between, is drawn from the layout: evenly spaced and schematic.

A line of data/cathedrals.txt: KEY vHALF aWIDTH[,WIDTH] [yOFFSET] [ZLON,LAT,AZIMUTH] [!LAST] parts ...
  vHALF    half the width of the main vessel between its piers      aWIDTH   width of the aisles, inner first
  yOFFSET  how far the axis of the church lies from that of the outline
  Z        where the west end was: the church is lost, and its outline follows from the layout      !LAST  its last year
Parts, all with @FIRST-DONE[!LAST] and "English/German" where the usual name does not fit, _ for a space:
  W0-16           west front from x to x            N16-60/7        nave and its bays
  X60-74:20,22:b  transept, how far it reaches to the south and north, aisles west, east, both sides or 0
  C74-100/4       choir       R7+2   apse with 7 sides after the last part, with 2 ambulatories, R0 a straight end
  :*2 aisles on each side (1 where not given), :v6 :a5 :y3 other measures here, vaults :s sexpartite :g with ridges
  :n net :f fan :d domed :o none, :z a part that no longer stands and is drawn after its size
  T8,10,9=66      tower: middle, width, height in metres       O100,0,11    the same with eight sides, half its width
  E"Name":x,y,x,y   the outline within these bounds is a building of its own, :t church, :A cloister, else another building
  B"Name":x,y       a building beside the church at this place, kinds likewise
"""
import json, math, pathlib, re, sys

import numpy as np
import pyarrow.parquet as pq
import shapely
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

import plans

root = pathlib.Path(__file__).resolve().parent.parent
source = pathlib.Path(sys.argv[1])
METRES = 111195
FAR = 1000
# Where the east end points, for churches whose axis is far from east or doubtful.
AZIMUTH = {'siena': 45, 'frari': 225, 'bologna': 180, 'milan': 110, 'florence': 110, 'santacroce': 100, 'chartres': 45, 'metz': 45, 'burgos': 42,
           'santamariadelmar': 30, 'valencia': 40, 'sibenik': 141, 'lemans': 143, 'tournai': 137, 'tarragona': 34, 'nicosia': 80}
NAMES = {'W': ('West front', 'Westbau'), 'N': ('Nave', 'Langhaus'), 'X': ('Transept', 'Querhaus'), 'C': ('Choir', 'Chor'), 'R': ('Ambulatory', 'Chorumgang')}
SIDES = [('North', 'Nord'), ('East', 'Ost'), ('South', 'Süd'), ('West', 'West')]


def rows_of(key, layer):
    rows = pq.read_table(source / f'{key}_{layer}.parquet').to_pylist()
    return rows, shapely.from_wkb([r['geometry'] for r in rows]) if rows else []


class Frame:
    """Metres along the axis of a church, x from its west end and y to the left of the way east."""
    def __init__(self, lon, lat, azimuth):
        self.lon, self.lat, self.azimuth, self.k = lon, lat, azimuth, math.cos(math.radians(lat))

    def into(self, shape):
        shape = affinity.affine_transform(shape, [METRES * self.k, 0, 0, METRES, -self.lon * METRES * self.k, -self.lat * METRES])
        return affinity.rotate(shape, self.azimuth - 90, origin=(0, 0))

    def back(self, shape):
        shape = affinity.rotate(shape, 90 - self.azimuth, origin=(0, 0))
        return affinity.affine_transform(shape, [1 / METRES / self.k, 0, 0, 1 / METRES, self.lon, self.lat])


def fitted(shape, lon, lat, want):
    """The frame of an outline: its long walls give the direction, its symmetry the axis."""
    flat = Frame(lon, lat, 90)
    here = flat.into(shape)
    corners = np.array(here.exterior.coords)
    step = np.diff(corners, axis=0)
    long, turn = np.hypot(*step.T), np.degrees(np.arctan2(step[:, 0], step[:, 1]))
    tries = np.arange(0, 90, .25)
    best = tries[int(np.argmax([(long * np.exp(-(((turn - t + 45) % 90 - 45) / 2.5) ** 2)).sum() for t in tries]))]
    azimuth = min((best + 90 * i for i in range(4)), key=lambda a: abs((a - want + 180) % 360 - 180))
    laid = affinity.rotate(here, azimuth - 90, origin=(0, 0))
    west, south, _, north = laid.bounds
    even = lambda y: laid.intersection(affinity.scale(laid, 1, -1, origin=(0, y))).area
    middle = max(np.arange(south + (north - south) * .2, south + (north - south) * .8, .5), key=even)
    middle = max(np.arange(middle - .6, middle + .6, .1), key=even)
    start = flat.back(affinity.rotate(Point(west, middle), 90 - azimuth, origin=(0, 0)))
    return Frame(start.x, start.y, azimuth)


def read_layout(line):
    key, *tokens = line.split()
    out = {'key': key, 'a': [0], 'y': 0, 'z': None, 'last': None, 'parts': []}
    for token in tokens:
        if m := re.fullmatch(r'([vy])(-?[\d.]+)', token):
            out[m[1]] = float(m[2])
        elif m := re.fullmatch(r'a([\d.,]+)', token):
            out['a'] = list(map(float, m[1].split(',')))
        elif token[0] == 'Z':
            out['z'] = tuple(map(float, token[1:].split(',')))
        elif token[0] == '!':
            out['last'] = int(token[1:])
        else:
            part = {'kind': token[0], 'name': None, 'years': None, 'last': None}
            if m := re.search(r'"([^"]*)"', token):
                names = m[1].replace('_', ' ').split('/')
                part['name'] = (names[0], names[-1])
                token = token.replace(m[0], '')
            if m := re.search(r'=(\d+)$', token):
                part['high'] = int(m[1])
                token = token[:m.start()]
            if m := re.search(r'@(\d+)-(\d+)(?:!(\d+))?', token):
                part['years'] = int(m[1]), int(m[2])
                part['last'] = int(m[3]) if m[3] else None
                token = token.replace(m[0], '')
            if m := re.search(r'=(\d+)$', token):
                part['high'] = int(m[1])
                token = token[:m.start()]
            head, *options = token[1:].lstrip(':').split(':')
            part['head'], part['options'] = head, options
            out['parts'].append(part)
    return out


def ribs(x0, x1, y0, y1, how):
    """The lines of a vault over one bay."""
    xm, ym = (x0 + x1) / 2, (y0 + y1) / 2
    lines = [((x0, y0), (x0, y1)), ((x1, y0), (x1, y1))]
    cross = [((x0, y0), (x1, y1)), ((x0, y1), (x1, y0))]
    if how == 'o':
        return lines
    if how == 's':
        return lines + cross + [((xm, y0), (xm, y1))]
    if how == 'g':
        h, w = (y1 - y0) / 4, (x1 - x0) / 4
        star = [((x, y), end) for x in (x0, x1) for y in (y0, y1) for end in ((xm, ym + (h if y > ym else -h)), (xm + (w if x > xm else -w), ym))]
        return lines + cross + star + [((x0, ym), (x1, ym)), ((xm, y0), (xm, y1))]
    if how == 'n':
        low, high = (y0 + ym) / 2, (y1 + ym) / 2
        zig = [((x0, y0), (xm, low)), ((xm, low), (x1, y0)), ((x0, ym), (xm, low)), ((xm, low), (x1, ym)), ((x0, ym), (xm, high)), ((xm, high), (x1, ym)), ((x0, y1), (xm, high)), ((xm, high), (x1, y1))]
        return lines[:0] + zig + cross
    if how == 'f':
        reach, out = min((y1 - y0) / 2, (x1 - x0) / 2), []
        for x, sx in ((x0, 1), (x1, -1)):
            for y, sy in ((y0, 1), (y1, -1)):
                rim = [(x + sx * reach * math.cos(a), y + sy * reach * math.sin(a)) for a in np.linspace(0, math.pi / 2, 7)]
                out += [tuple(rim)] + [((x, y), rim[i]) for i in (1, 3, 5)]
        return lines + out
    if how == 'd':
        r = min(x1 - x0, y1 - y0) * .3
        return lines + cross + [tuple((xm + r * math.cos(a), ym + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 17))]
    return lines + cross


class Church:
    def __init__(self, layout, lon, lat, first):
        self.key, self.layout, self.first = layout['key'], layout, first
        self.lon, self.lat = lon, lat
        rows, shapes = rows_of(self.key, 'building')
        self.near = list(zip(rows, shapes))
        if layout['z']:
            self.frame, self.outline = Frame(*layout['z']), None
        else:
            shape = self.pick(rows, shapes)
            self.shape = shape
            self.frame = fitted(shape, lon, lat, AZIMUTH.get(self.key, 90))
            self.outline = self.frame.into(shape)
        self.items = []
        self.draw()

    def pick(self, rows, shapes):
        spot, k = Point(self.lon, self.lat), math.cos(math.radians(self.lat))
        best = None
        for row, shape in zip(rows, shapes):
            size, far = shape.area * METRES ** 2 * k, shape.distance(spot) * METRES
            if size < 500 or far > 60:
                continue
            score = (row['class'] in ('cathedral', 'church', 'chapel', 'mosque', 'monastery')) * 2 + min(size / 4000, 1.5) - far / 40
            if self.key == 'nicosia':
                score = size if size < 4000 else 0
            if best is None or score > best[0]:
                best = score, shape
        return max(shapely.get_parts(shapely.make_valid(best[1])), key=lambda s: s.area)

    def add(self, kind, rank, years, sure, names, shapes, note=None):
        shapes = [s for shape in shapes for s in shapely.get_parts(shape) if s.geom_type == 'Polygon' and s.area > .5 or s.geom_type == 'LineString' and s.length > .3]
        if shapes:
            english, german = names or ('-', '')
            self.items.append(plans.entry(kind, rank, years, sure, english, german, [self.frame.back(s) for s in shapes]) + ([note] if note else []))

    def built(self, part, high=None):
        first, done = part['years']
        note = [f'Built in {done}' if first == done else f'Built about {first} to {done}', f'Erbaut {done}' if first == done else f'Erbaut etwa {first} bis {done}']
        if high:
            note = [f'{note[0]}, {high} m high', f'{note[1]}, {high} m hoch']
        return note

    def draw(self):
        layout, y = self.layout, self.layout['y']
        body = [p for p in layout['parts'] if p['kind'] in 'WNXC']
        apse = next((p for p in layout['parts'] if p['kind'] == 'R'), None)
        for part in body:
            span, _, bays = part['head'].partition('/')
            part['x0'], part['x1'] = (float(v) for v in re.fullmatch(r'(-?[\d.]+)-(-?[\d.]+)', span).groups())
            part['bays'] = int(bays or 1)
            part.update(v=layout['v'], a=layout['a'], y=y, n=1, vault='q', arms=None, sides='0')
            for option in part['options']:
                if option[0] == '*':
                    part['n'] = int(option[1:])
                elif m := re.fullmatch(r'([vy])(-?[\d.]+)', option):
                    part[m[1]] = float(m[2])
                elif m := re.fullmatch(r'a([\d.,]+)', option):
                    part['a'] = list(map(float, m[1].split(',')))
                elif re.fullmatch(r'[\d.]+,[\d.]+', option):
                    part['arms'] = tuple(map(float, option.split(',')))
                elif part['kind'] == 'X' and option in 'web0':
                    part['sides'] = option
                elif option == 'z':
                    part['lost'] = True
                elif option in 'sgnfdo':
                    part['vault'] = option
                else:
                    raise SystemExit(f'{self.key}: option {option}')
            if part['a'][0] == 0:
                part['n'] = 0
            part['aisles'] = [part['a'][min(i, len(part['a']) - 1)] for i in range(part['n'])]
        if self.outline is None:
            self.outline = self.footprint(body)
        elif lost := [p for p in body if p.get('lost')]:
            self.outline = self.outline.union(self.footprint(lost))
        whole = self.outline
        # Chapels, cloisters and sacristies that the outline includes.
        for part in layout['parts']:
            if part['kind'] == 'E':
                x0, y0, x1, y1 = map(float, part['head'].split(','))
                cut = whole.intersection(box(x0, y0, x1, y1))
                whole = whole.difference(box(x0, y0, x1, y1))
                self.house(part, cut)
            elif part['kind'] == 'B':
                spot = Point(*map(float, part['head'].split(',')))
                found = [self.frame.into(s) for _, s in self.near]
                found = [s for s in found if s.distance(spot) < 4 and s.distance(self.outline.representative_point()) > 1]
                if not found:
                    raise SystemExit(f'{self.key}: no building for {part["name"][0]}')
                self.house(part, min(found, key=lambda s: (s.distance(spot) > 0, s.area)))
        # Buttresses are too narrow for the inside, so only walls stay between it and the outline.
        self.floor = whole.buffer(-2.1).buffer(.7)
        regions = self.regions(body, whole)
        if apse and apse['years']:
            end = body[-1]['x1']
            regions[-1] = (*regions[-1][:3], regions[-1][3].intersection(box(-FAR, -FAR, end, FAR)))
            regions.append((apse['name'] or NAMES['R'], apse, 'C', whole.intersection(box(end, -FAR, FAR, FAR))))
        merged = {}
        for names, part, kind, shape in regions:
            merged.setdefault((names, part['years'], part['last']), []).append((part, kind, shape))
        for (names, years, last), group in merged.items():
            shape = unary_union([s for _, _, s in group])
            until = last or layout['last']
            if years[0] < years[1] - 4:
                self.add('t', 9, [years[0], years[1] - 1], 2, None, [shape])
            self.add('t', 1, [years[1], until], 0, names, [shape], self.built(group[0][0]))
            self.add('F', 9, [years[1], until], 0, None, [shape.intersection(self.floor)])
        for part in body:
            end = part is body[-1] and apse
            self.inside(part, body, None if not end else apse, apse['years'] if end and apse['years'] else None)
        for part in layout['parts']:
            if part['kind'] in 'TO':
                self.tower(part, body)

    def house(self, part, shape):
        kind = part['options'][0] if part['options'] else 'x'
        shape = max(shapely.get_parts(shapely.make_valid(shape)), key=lambda s: s.area) if kind != 't' else shape
        years = [part['years'][1], part['last'] or self.layout['last']]
        self.add(kind, 2, years, 0, part['name'], [shape], self.built(part, part.get('high')))
        if kind == 't':
            self.add('F', 9, years, 0, None, [shape.buffer(-2.1).buffer(.7)])

    def footprint(self, body):
        """The outline of a lost church, walls and all, from its layout."""
        parts = []
        for part in body:
            half = part['v'] + sum(part['aisles']) + 1.8
            parts.append(box(part['x0'] - .1, part['y'] - half, part['x1'] + .1, part['y'] + half))
            if part['kind'] == 'X':
                west = part['aisles'][0] if part['sides'] in 'wb' else 0
                east = part['aisles'][0] if part['sides'] in 'eb' else 0
                parts.append(box(part['x0'] - west - 1.8, part['y'] - part['arms'][0] - 1.8, part['x1'] + east + 1.8, part['y'] + part['arms'][1] + 1.8))
        gaps = [box(a['x1'], a['y'] - a['v'] - sum(a['aisles']) - 1.8, b['x0'], a['y'] + a['v'] + sum(a['aisles']) + 1.8) for a, b in zip(body, body[1:]) if b['x0'] > a['x1']]
        return unary_union(parts + gaps)

    def regions(self, body, whole):
        """Which part of the outline belongs to which part of the church. A transept within a choir comes first."""
        out, main = [], []
        for part in body:
            inner = main and part['kind'] == 'X' and main[-1]['x1'] > part['x0'] + 1
            if inner:
                shape = whole.intersection(box(part['x0'] - .8, -FAR, part['x1'] + .8, FAR))
                out.append((part['name'] or ('Eastern transept', 'Östliches Querhaus'), part, 'X', shape))
                whole = whole.difference(shape)
            else:
                main.append(part)
        edge = -FAR
        for i, part in enumerate(main):
            if i + 1 == len(main):
                end = FAR
            else:
                after = main[i + 1]
                end = (part['x1'] + after['x0']) / 2 if part['kind'] != 'X' and after['kind'] != 'X' else after['x0'] if after['kind'] == 'X' else part['x1']
                # The aisle of a transept belongs to it.
                if after['kind'] == 'X' and after['sides'] in 'wb':
                    end -= after['aisles'][0]
                elif part['kind'] == 'X' and part['sides'] in 'eb':
                    end += part['aisles'][0]
            second = part['kind'] == 'X' and any(p['kind'] == 'X' for p in main[:i])
            name = part['name'] or (('Eastern transept', 'Östliches Querhaus') if second else NAMES[part['kind']])
            out.append((name, part, part['kind'], whole.intersection(box(edge, -FAR, end, FAR))))
            edge = end
        return out

    def inside(self, part, body, apse, apse_years):
        kind, v, y, aisles, x0, x1 = part['kind'], part['v'], part['y'], part['aisles'], part['x0'], part['x1']
        years = [part['years'][1], part['last'] or self.layout['last']]
        vessel, lines, piers = [], [], []
        plain = {'s': 'q', 'n': 'q', 'g': 'q'}.get(part['vault'], part['vault'])
        if kind == 'X':
            south, north = part['arms']
            vessel.append(box(x0, y - south, x1, y + north))
            lines += ribs(x0, x1, y - v, y + v, part['vault'])
            piers += [(x, y + s * v, 1.5) for x in (x0, x1) for s in (-1, 1)]
            for sign, reach in ((-1, south), (1, north)):
                deep = reach - v
                if deep < 3:
                    continue
                count = max(1, round(deep / 7.5))
                marks = [y + sign * (v + deep * i / count) for i in range(count + 1)]
                for a, b in zip(marks, marks[1:]):
                    a, b = sorted((a, b))
                    lines += ribs(x0, x1, a, b, part['vault'])
                    if aisles and part['sides'] in 'wb':
                        lines += ribs(x0 - aisles[0], x0, a, b, plain)
                    if aisles and part['sides'] in 'eb':
                        lines += ribs(x1, x1 + aisles[0], a, b, plain)
                if aisles:
                    piers += [(x, m, 1) for m in marks[1:-1] for x, on in ((x0, 'wb'), (x1, 'eb')) if part['sides'] in on]
        elif kind == 'W' and not part['head'].count('/'):
            vessel.append(box(x0, y - v, x1, y + v))
        else:
            vessel.append(box(x0 - .1, y - v, x1 + .1, y + v))
            marks = [x0 + (x1 - x0) * i / part['bays'] for i in range(part['bays'] + 1)]
            # Two bays of the aisles lie beside one with six parts.
            half = [x0 + (x1 - x0) * i / part['bays'] / 2 for i in range(part['bays'] * 2 + 1)] if part['vault'] == 's' else marks
            for a, b in zip(marks, marks[1:]):
                lines += ribs(a, b, y - v, y + v, part['vault'])
            edge = v
            for wide in aisles:
                for sign in (-1, 1):
                    for a, b in zip(half, half[1:]):
                        low, high = sorted((y + sign * edge, y + sign * (edge + wide)))
                        lines += ribs(a, b, low, high, plain)
                    piers += [(x, y + sign * edge, 1.05 if edge == v and x in marks else .8) for x in half]
                edge += wide
        # What another transept covers is drawn with that one.
        inner = [box(p['x0'] - .2, -FAR, p['x1'] + .2, FAR) for p in body if p is not part and p['kind'] == 'X' and kind != 'X' and p['x0'] < x1 - 1 and p['x1'] > x0 + 1]
        # The bay beside a transept stands only once the transept does.
        later = [box(p['x0'] - (p['aisles'][0] if p['sides'] in 'wb' else 0), -FAR, p['x1'] + (p['aisles'][0] if p['sides'] in 'eb' else 0), FAR)
                 for p in body if p['kind'] == 'X' and kind != 'X' and p['aisles'] and p['years'][1] > years[0]]
        self.fill(vessel, lines, piers, years, inner + later)
        for p, bay in zip([p for p in body if p['kind'] == 'X' and p['aisles'] and p['years'][1] > years[0]], later):
            rest = box(-FAR, -FAR, FAR, FAR).difference(bay)
            self.fill(vessel, lines, piers, [p['years'][1], years[1]], inner + [rest])
        if not apse:
            return
        sides, _, rings = apse['head'].partition('+')
        sides, rings = int(sides), int(rings or 0)
        if not sides:
            return
        for option in apse['options']:
            if option[0] == 'v':
                v = float(option[1:])
            elif option[0] == 'a':
                aisles = list(map(float, option[1:].split(',')))
        angles = [math.radians(-90 + 180 * i / sides) for i in range(sides + 1)]
        ring = lambda r: [(x1 + r * math.cos(a), y + r * math.sin(a)) for a in angles]
        rim = ring(v)
        vessel, lines, piers = [Polygon([(x1 - .1, y - v), *rim, (x1 - .1, y + v)])], [((x1, y), p) for p in rim], []
        radius = v
        for i in range(rings):
            wide = aisles[min(i, len(aisles) - 1)] if aisles else 5
            inner_ring, outer_ring = ring(radius), ring(radius + wide)
            lines += [tuple(inner_ring), tuple(outer_ring)] + list(zip(inner_ring, outer_ring))
            for j in range(sides):
                lines += [(inner_ring[j], outer_ring[j + 1]), (inner_ring[j + 1], outer_ring[j])]
            piers += [(*p, .8) for p in inner_ring]
            radius += wide
        self.fill(vessel, lines, piers, [apse_years[1], self.layout['last']] if apse_years else years, [])

    def fill(self, vessel, lines, piers, years, leave):
        room = self.floor.difference(unary_union(leave)) if leave else self.floor
        self.add('V', 9, years, 0, None, [unary_union(vessel).intersection(room)])
        seen, kept = set(), []
        for line in lines:
            mark = tuple(sorted((round(p[0], 1), round(p[1], 1)) for p in line))
            if mark not in seen:
                seen.add(mark)
                kept.append(LineString(line).intersection(room))
        self.add('L', 9, years, 0, None, kept)
        dots, thin = [], min(1, self.layout['v'] / 6)
        for x, y, r in piers:
            if room.buffer(.5).contains(Point(x, y)) and not any(math.hypot(x - a, y - b) < 2 for a, b, _ in dots):
                dots.append((x, y, r))
        self.add('P', 9, years, 0, None, [Point(x, y).buffer(r * thin, 2) for x, y, r in dots])

    def side(self, x, y):
        """The point of the compass towards which a tower stands. A church roughly to the east counts as due east, as usual."""
        if abs(self.frame.azimuth - 90) < 61:
            return SIDES[0 if y > 0 else 2 if y else 3]
        turn = self.frame.azimuth + (-90 if y > 0 else 90) if y else self.frame.azimuth + 180
        return SIDES[round(turn % 360 / 90) % 4]

    def tower(self, part, body):
        x, y, size = map(float, part['head'].split(','))
        home = next((p for p in body if p['x0'] - .5 <= x <= p['x1'] + .5), body[0])
        years = part['years'] or home['years']
        part['years'] = years
        if not part['name']:
            on = next((p for p in body if p['kind'] == 'X' and p['x0'] - 1 < x < p['x1'] + 1), None)
            off = y - self.layout['y']
            if on and abs(off) < 3:
                part['name'] = 'Crossing tower', 'Vierungsturm'
            else:
                english, german = self.side(x, 0 if abs(off) < 3 else off)
                part['name'] = f'{english} tower', f'{german}turm'
        shape = Point(x, y).buffer(size / math.cos(math.pi / 8), 2) if part['kind'] == 'O' else box(x - size / 2, y - size / 2, x + size / 2, y + size / 2)
        if part['kind'] == 'O':
            shape = affinity.rotate(shape, 22.5)
        self.add('T', 1 if part.get('high') else 2, [years[1], part['last'] or self.layout['last']], 0, part['name'], [shape], self.built(part, part.get('high')))


class Close(plans.City):
    """What lies around a church: ground, streets, water and the houses of today."""
    def __init__(self, church, reach=288):
        plans.source = source
        k = church.frame.k
        self.name, self.origin, self.ground = church.key, None, None
        middle = church.frame.back(church.outline.centroid)
        self.box = [round(v, 5) for v in (middle.x - reach / METRES / k, middle.y - reach / METRES, middle.x + reach / METRES / k, middle.y + reach / METRES)]
        self.middle, self.church = middle, church

    def around(self, first):
        church, k = self.church, self.church.frame.k
        area, out = box(*self.box), []
        stand = church.frame.back(church.outline)
        shapes = [shapely.make_valid(s) for _, s in church.near]
        grow = 14 / METRES
        flat = lambda s: affinity.scale(s, k, 1, origin=(0, 0))
        built = unary_union([box(*flat(s).bounds) for s in shapes] + [flat(stand)]).buffer(grow, 2).buffer(-grow * .7, 2)
        built = affinity.scale(built, 1 / k, 1, origin=(0, 0)).intersection(area).simplify(4e-5)
        built = [Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 2e-7]) for p in shapely.get_parts(built) if p.geom_type == 'Polygon' and p.area > 2e-7]
        out.append(plans.entry('g', 9, [first, None], 1, '-', '', built))
        rows, water = rows_of(church.key, 'water')
        for row, shape in zip(rows, water):
            shape = shapely.make_valid(shape).intersection(area)
            shape = unary_union([p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon'])
            if shape.area * METRES ** 2 * k > 250 and row['class'] not in ('swimming_pool', 'fountain'):
                name = plans.named(row) or '-'
                out.append(plans.entry('h', 3, [None, None], 0, name, name, [shape]))
        streets = {}
        for row, shape in zip(*rows_of(church.key, 'segment')):
            if row['class'] in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian') and shape.geom_type == 'LineString' and plans.named(row):
                streets.setdefault(plans.named(row), []).append(shape)
        lines = [shapely.line_merge(unary_union(group)).intersection(area).difference(stand).simplify(1.2e-5) for group in streets.values()]
        lines = [p for line in lines for p in shapely.get_parts(line) if p.geom_type == 'LineString' and p.length > 1e-4]
        if lines:
            out.append(plans.entry('r', 3, [first, None], 1, '-', '', lines))
        houses = []
        for shape in shapes:
            far = shape.distance(self.middle) * METRES
            if far < 190 and shape.geom_type == 'Polygon' and shape.area * METRES ** 2 * k > 25 and shape.intersection(stand).area < shape.area * .4:
                houses.append(shape)
        if houses and (church.layout['last'] or 2026) > 1800:
            out.append(plans.entry('x', 9, [1800, None], 1, '-', '', houses))
        return out


def rows_covered(city, church):
    """Buildings of a city plan that show the same church."""
    data = json.loads((root / f'public/plans/{city}.json').read_text())
    unit, stand = data.get('unit', 1e6), church.frame.back(church.outline)
    out = []
    for row in data['items']:
        # What stood there before the church, such as a mosque, stays.
        if row[0] not in 'txbn' or not row[5] or row[3] is not None and row[3] < (church.layout['last'] or 2026) or (row[2] or 0) > (church.layout['last'] or 2026):
            continue
        rings = []
        for numbers in row[10]:
            points = np.cumsum(np.array(numbers).reshape(-1, 2), axis=0) / unit
            if len(points) > 3:
                rings.append(shapely.make_valid(Polygon(points)))
        shape = unary_union(rings)
        if shape.area and shape.intersection(stand).area > .45 * min(shape.area, stand.area) and stand.area * .3 < shape.area < stand.area * 4:
            out.append(row[5])
    return sorted(set(out))


def main():
    places = {}
    for line in (root / 'data/gothic.txt').read_text().splitlines():
        if line and line[0] != '#':
            head, where, names, *_ = line.split('|')
            key, _, _, years = head.split()
            english, _, german = names.partition('~')
            places[key] = [*map(float, where.split(',')), english, german or english, int(re.search(r'\d+', years)[0])]
    layouts = [read_layout(line) for line in (root / 'data/cathedrals.txt').read_text().splitlines() if line and line[0] != '#']
    if missing := set(places) - {l['key'] for l in layouts}:
        raise SystemExit(f'no layout for {missing}')
    listed = root / 'src/cathedralPlans.js'
    old = {m[1]: m[0] for m in re.finditer(r"  \{id:'church-(\w+)'.*\n", listed.read_text())} if listed.exists() else {}
    towns = [m for m in re.findall(r"\{id:'([\w-]+)'.*?box:\[([^\]]*)\].*?span:\[-?\d+,(-?\d+)", (root / 'src/plans.js').read_text())]
    towns = [(name, list(map(float, bounds.split(',')))) for name, bounds, last in towns if int(last) > 1500]
    for layout in layouts:
        key = layout['key']
        if sys.argv[2:] and key not in sys.argv[2:]:
            continue
        lon, lat, english, german, first = places[key]
        church = Church(layout, lon, lat, first)
        starts = [i[2] for i in church.items if i[2] is not None]
        first = min(starts)
        close = Close(church)
        inside = next((name for name, b in towns if b[0] < lon < b[2] and b[1] < lat < b[3]), None)
        if inside:
            items = church.items
        else:
                items = close.around(first) + church.items
        (root / f'public/plans/church-{key}.json').write_text(json.dumps({'items': items, 'ruins': []}, ensure_ascii=False, separators=(',', ':')))
        # The whole church fits into the height of a window.
        west, south, east, north = church.outline.bounds
        scale = min(120000, round(76 * METRES / (max(east - west, north - south) * .62 + 8), -3))
        text = lambda t: "'" + t.replace("'", "\\'") + "'"
        more = f"inside:'{inside}',hides:{json.dumps(rows_covered(inside, church), ensure_ascii=False)}," if inside else ''
        until = layout['last'] or 2026
        usual = min(until, 1500)
        old[key] = (f"  {{id:'church-{key}',region:'cathedrals',name:[{text(english)},{text(german)}],{more}view:[{close.middle.x:.5f},{close.middle.y:.5f},{scale:.0f}],"
                    f"box:{str(close.box).replace(' ', '')},span:[{first},{until}],usual:{usual}}},\n")
        print(key, len(items), first, inside or '')
    listed.write_text('// The plans of the Gothic churches, written by scripts/cathedrals.py. inside: the city plan on which a church lies,\n// hides: the names under which that plan shows it already.\nexport const cathedrals=[\n'
                      + ''.join(old[l['key']] for l in layouts if l['key'] in old) + ']\n')


if __name__ == '__main__':
    main()
