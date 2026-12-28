"""Ground plans of Greek and Roman buildings, drawn in metres from their published measures, for scripts/plans.py.

A line that starts with = in a file of data/plans draws the inside of the building in the line before it, in the same years:
  =|SCHEME key=value key=value
Each scheme lies on the middle and along the axis of that building. Lengths are in metres, a size is LENGTHxWIDTH.
Common keys: az, the azimuth of the front (else the end that looks more to the east); size, the floor (else the outline);
about, for a plan whose inside is estimated from its size and its kind;
off, metres by which it lies further to the front than the middle; d, the lower diameter of the columns; t, thickness of walls.

temple    cols=6x13 (front x flank, corners counted twice; without it there is no ring of columns), rows=2 or 2,3 (rings of columns,
          on the flanks and on the ends), fore=3 (a second row in front, at that column of the flank), engaged (a wall joins the columns),
          cella=LENGTHxWIDTH, shift (metres by which the cella lies further to the front), porch and back (columns there: 2 between the
          ends of the walls, 4p in front of them, 0 none), pd and bd (depth of these rooms), in=2x7 (rows x columns in the hall), axis
          (the row or rows run on through the porch), adyton (depth of a closed room at the back), rear (the same, open to the back)
          Roman ones: steps (depth of the stairs in front, part of the size), sine (no columns at the back), half=8 (half columns on the
          flanks of the cella), rooms=3 (side by side), apse, aside=METRES (the door is in the left
          flank, so far to the front), twin (two halls back to back)
tholos    rings=DIAMETER:NUMBER:THICKNESS,... wall=DIAMETER outside, or DIAMETER:THICKNESS,... for several, floor=DIAMETER
pantheon  the porch of 16 columns and the round hall with its niches
stoa      cols (in front), in (a second row), rooms (at the back), deep (their depth), ends (none: open ends)
court     yard=LENGTHxWIDTH, cols=ALONGxACROSS (corners counted twice), out (columns outside, on each side), rooms (on each side)
hall      in=ROWSxCOLUMNS, az is the side with the door
basilica  nave=LENGTHxWIDTH, cols=ALONGxACROSS around it, rings (of columns or piers), square (piers), open (no walls), apses=1 or 2
vaults    nave (width), bays, piers and walls of a vaulted basilica
thermae   caldarium (its diameter, else it is square): the rooms of great imperial baths, always estimated. az is the side of the caldarium
walls     walls of the thickness t along the outline
arch      pass=MIDDLE,SIDE (widths of the passages), four (passages both ways)
seats     at=LON,LAT (middle of the orchestra), orchestra (radius), rows, wedges, gap (after which row the passage runs), to (radius),
          open (degrees to each side, 90 for a Roman theatre), stage=LENGTHxDEPTH (a Roman stage with its columns)
arena     arena=LENGTHxWIDTH, rows, bays (arches of the front), wedges: an amphitheatre
stands    rows, deep (depth of the stands), gates: a circus or stadium, with seats along its outline
track     size, lines (metres of the start and the finish from the middle), a race track
Columns and walls have the kind P, floors F, steps and rows of seats L.
"""
import math

import shapely
import shapely.affinity
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import unary_union


def pair(text, how=float):
    return [how(v) for v in text.split('x')]


def column(x, y, d):
    return Point(x, y).buffer(d / 2, 2 if d < 3 else 4)


def between(a, b, n):
    return [(a + b) / 2] if n == 1 else [a + (b - a) * i / (n - 1) for i in range(n)]


def wall(x0, y0, x1, y1, t, door=0):
    """A straight wall along its middle line, with a door in its middle."""
    line = LineString([(x0, y0), (x1, y1)])
    shape = line.buffer(t / 2, cap_style='square')
    return shape.difference(Point(line.centroid).buffer(door / 2, cap_style='square')) if door else shape


def temple(o, long, wide):
    d, t = o.get('d', 1.), o.get('t')
    solid, floor, steps = [], [], []
    stairs = float(o.get('steps', 0))
    long -= stairs
    w, l, e = wide / 2, long / 2, d * .55
    stylobate = box(-w, -l, w, l)
    cl, cw = pair(o['cella']) if 'cella' in o else (long, wide)
    t = t or max(.45, min(1.6, cw * .085))
    if 'cols' in o:
        front, flank = pair(o['cols'], int)
        xs, ys = between(-w + e, w - e, front), between(-l + e, l - e, flank)
        rows = [int(v) for v in str(o.get('rows', 1)).split(',')]
        sides, ends = rows[0], rows[-1]
        for i, y in enumerate(ys):
            for j, x in enumerate(xs):
                if min(j, front - 1 - j) < sides or flank - 1 - i < ends or i < ends and 'sine' not in o:
                    solid.append(column(x, y, d))
        if 'fore' in o:
            solid += [column(x, ys[-int(o['fore'])], d * .95) for x in xs[1:-1]]
        if 'engaged' in o:
            thin = d * float(o['engaged'] or .5) / 2
            ring = box(xs[0], ys[0], xs[-1], ys[-1])
            solid = [unary_union([ring.buffer(thin, join_style='mitre').difference(ring.buffer(-thin, join_style='mitre')), *solid])]
    shift = float(o.get('shift', 0))
    x, top, bottom = cw / 2 - t / 2, cl / 2 + shift, -cl / 2 + shift
    if 'twin' in o:
        r = x * .62
        arcs = [Point(0, s * (r + t)).buffer(r + t, 12).difference(Point(0, s * (r + t)).buffer(r, 12)).intersection(box(-x, min(0, s * (r + t)), x, max(0, s * (r + t)))) for s in (-1, 1)]
        walls = [wall(s * x, bottom, s * x, top, t) for s in (-1, 1)] + [wall(s * x, v * (r + t * 1.5), s * (r + t / 2), v * (r + t * 1.5), t) for s in (-1, 1) for v in (-1, 1)]
        solid += [column(v, s * top, d) for s in (-1, 1) for v in between(-x, x, 6)[1:-1]]
        return [*solid, unary_union(walls + arcs)], [stylobate.difference(box(-cw / 2, bottom, cw / 2, top))], []
    porch, back = str(o.get('porch', '0')), str(o.get('back', ''))
    # Porches with columns in front of the walls take their depth from the length of the cella.
    pd, bd = float(o.get('pd', cl * .2)), float(o.get('bd', cl * .16)) if back else 0
    antae, rear = top - (pd if porch[-1] == 'p' else 0), bottom + (bd if back[-1:] == 'p' else 0)
    walls = [wall(-x, rear + t / 2, -x, antae - t / 2, t), wall(x, rear + t / 2, x, antae - t / 2, t)]
    door = 0 if 'aside' in o else min(cw * .34, 6.5)
    hall_top = antae - (t if porch[-1] == 'p' else pd)
    walls.append(wall(-x, hall_top + t / 2, x, hall_top + t / 2, t, door))
    if porch == '0' and pd > t * 1.5:
        walls.append(wall(-x, antae - t / 2, x, antae - t / 2, t, door))
    hall_low = rear + (t if back[-1:] in ('', 'p') else bd)
    walls.append(wall(-x, hall_low - t / 2, x, hall_low - t / 2, t))
    if 'aside' in o:
        walls = [v.difference(box(-cw, float(o['aside']) - 2.2, 0, float(o['aside']) + 2.2)) if v.bounds[2] < 0 else v for v in walls]
    if 'apse' in o:
        r, middle = cw * .24, Point(0, hall_low)
        walls = [v.difference(middle.buffer(r)) for v in walls] + [middle.buffer(r + t, 12).difference(middle.buffer(r, 12)).intersection(box(-cw, hall_low - cw, cw, hall_low))]
    if 'rooms' in o:
        n = int(o['rooms'])
        cuts = between(-x, x, n + 1)
        walls = [v.difference(unary_union([box((a + b) / 2 - 1.3, hall_top - t, (a + b) / 2 + 1.3, hall_top + t * 2) for a, b in zip(cuts, cuts[1:])])) for v in walls]
        walls += [wall(v, hall_low, v, hall_top, t * .8) for v in cuts[1:-1]]
    if 'half' in o:
        n = int(o['half'])
        solid += [column(s * cw / 2, v, d * .9) for v in between(rear + d * .45, antae - d * .45, n) for s in (-1, 1)]
        solid += [column(v, rear, d * .9) for v in between(-cw / 2, cw / 2, int(porch.rstrip('p') or 4))[1:-1]]
    small = float(o.get('dp', d * (.9 if 'cols' in o else 1)))
    for n, y, out in ((porch, top, 1), (back, bottom, -1)):
        count = int(n.rstrip('p') or 0)
        if n[-1:] == 'p':
            solid += [column(v, y - out * small * .55, small) for v in between(-cw / 2 + small * .55, cw / 2 - small * .55, count)]
            # A deep porch has columns on its sides too.
            deep = int((pd - small) // (small * 2.6)) if out > 0 else 0
            solid += [column(s * (cw / 2 - small * .55), y - small * .55 - (pd - small * .3) * i / (deep + .4), small) for i in range(1, deep + 1) for s in (-1, 1)]
        elif count:
            solid += [column(v, y - out * t / 2, small) for v in between(-x, x, count + 2)[1:-1]]
    for key in ('adyton', 'rear'):
        if key in o:
            depth = float(o[key])
            walls.append(wall(-x, hall_low + depth, x, hall_low + depth, t, door * .7 if key == 'adyton' else 0))
            if key == 'rear':
                # This room opens to the back, and four columns hold its roof.
                walls = [v.difference(box(-door / 2, hall_low - t * 1.2, door / 2, hall_low + t * .2)) for v in walls]
                solid += [column(u * cw * .14, hall_low + depth * (.5 + v * .19), small * .8) for u in (-1, 1) for v in (-1, 1)]
            hall_low += depth + t / 2
    if 'in' in o:
        rows, count = pair(o['in'], int)
        thin = float(o.get('di', small * .7))
        inner = cw - 2 * t
        ends = (bottom + t, top - t) if 'axis' in o else (hall_low, hall_top)
        gap = (ends[1] - ends[0]) / (count + 1)
        for across in ([0] if rows == 1 else [-inner * .24, inner * .24]):
            solid += [column(across, ends[0] + gap * (i + 1), thin) for i in range(count)]
    solid.append(unary_union(walls))
    if 'cols' in o:
        floor.append(stylobate.difference(box(-cw / 2, bottom, cw / 2, top)))
    else:
        floor += [box(-x, hall_top, x, top)] if porch != '0' else []
    if not stairs:
        for k in (1, 2):
            steps.append(LineString(stylobate.buffer(k * min(.45, d * .3), join_style='mitre').exterior))
        return solid, floor, steps
    # The stairs lie between two low walls.
    side = min(1.2, w * .1)
    solid += [box(min(s * w, s * (w - side)), l, max(s * w, s * (w - side)), l + stairs) for s in (-1, 1)]
    steps += [LineString([(-w + side, l + stairs * k / 8), (w - side, l + stairs * k / 8)]) for k in range(1, 9)]
    down = lambda part: [shapely.transform(s, lambda c: c - [0, stairs / 2]) for s in part]
    return down(solid), down(floor), down(steps)


def tholos(o, long, wide):
    solid, size, t = [], float(o.get('floor', long)), o.get('t', .75)
    for ring in filter(None, o.get('rings', '').split(',')):
        across, count, d = map(float, ring.split(':'))
        solid += [column(across / 2 * math.sin(a), across / 2 * math.cos(a), d) for a in (2 * math.pi * (i + .5) / count for i in range(int(count)))]
    walls = [[float(v) for v in w.split(':')] for w in o['wall'].split(',')]
    out, door = walls[0][0] / 2, min(walls[0][0] * .11, 3)
    for across, *thick in walls:
        ring = Point(0, 0).buffer(across / 2, 12)
        solid.append(ring.difference(Point(0, 0).buffer(across / 2 - (thick or [t])[0], 12)).difference(box(-door, 0, door, across)))
    floor = [Point(0, 0).buffer(size / 2, 12).difference(Point(0, 0).buffer(out, 10))] if size / 2 > out + .5 else []
    return solid, floor, []


def pantheon(o, long, wide):
    """The middle of the round hall is the middle of the plan."""
    middle, r, t = Point(0, 0), 21.7, 6.2
    whole = middle.buffer(r + t, 24).union(box(-17, 20, 17, 34)).difference(middle.buffer(r, 24))
    for k in range(8):
        a = math.radians(45 * k)
        niche = Point(r * math.sin(a), r * math.cos(a))
        whole = whole.difference(box(-3.2, 10, 3.2, 40) if k == 0 else niche.buffer(4.4, 8) if k % 2 == 0 else shapely.affinity.rotate(box(niche.x - 6, niche.y - 4.2, niche.x + 6, niche.y + 4.2), -45 * k))
    solid = [whole] + [column(r * .99 * math.sin(a), r * .99 * math.cos(a), 1.1) for a in (math.radians(45 * k + s) for k in range(1, 8) for s in (-6, 6) if k != 4)]
    xs = between(-15.6, 15.6, 8)
    solid += [column(x, 48.5, 1.5) for x in xs] + [column(xs[i], y, 1.5) for i in (0, 2, 5, 7) for y in (39.5, 44)]
    return solid, [box(-17, 34, 17, 49.6), middle.buffer(r, 24)], []


def basilica(o, long, wide):
    d, t = o.get('d', 1.), o.get('t') or 1.
    w, l = wide / 2, long / 2
    nl, nw = pair(o['nave'])
    n, m = pair(o['cols'], int)
    rings, edge = int(o.get('rings', 1)), d * .6 if 'open' in o else (t + (w - nw / 2) / (int(o.get('rings', 1)) + (0 if 'open' in o else 1)))
    spots = lambda a, b, n, m: [(x, y) for i, y in enumerate(between(-a, a, n)) for j, x in enumerate(between(-b, b, m)) if i in (0, n - 1) or j in (0, m - 1)]
    solid = []
    for k in range(rings):
        part = k / (rings - 1) if rings > 1 else 0
        a, b = (nl + (long - 2 * edge - nl) * part) / 2, (nw + (wide - 2 * edge - nw) * part) / 2
        for x, y in spots(a, b, round((n - 1) * 2 * a / nl) + 1, round((m - 1) * 2 * b / nw) + 1):
            solid.append(box(x - d / 2, y - d / 2, x + d / 2, y + d / 2) if 'square' in o else column(x, y, d))
    whole = box(-w, -l, w, l)
    if 'open' not in o:
        walls = whole.difference(whole.buffer(-t, join_style='mitre'))
        r = nw / 2
        for s in (-1, 1)[:int(o.get('apses', 0))]:
            y = s * (l - t - r * .9)
            behind = box(-r - t, min(y, s * l), r + t, max(y, s * l))
            solid = [c for c in solid if not c.intersects(Point(0, y).buffer(r + t))]
            walls = walls.union(behind.difference(shapely.affinity.scale(Point(0, y).buffer(1, 12), r, r * .9)))
        gates = [box(-3, l - 3 * t, 3, l + t)] if not o.get('apses') else [box(-w - t, y - 2, -w + 2 * t, y + 2) for y in between(-l * .5, l * .5, 3)]
        solid.append(walls.difference(unary_union(gates)))
    return solid, [box(-nw / 2, -nl / 2, nw / 2, nl / 2)], []


def vaults(o, long, wide):
    t, w, l, half, bays = o.get('t') or 3.5, wide / 2, long / 2, float(o['nave']) / 2, int(o['bays'])
    whole = box(-w, -l, w, l)
    walls = [whole.difference(whole.buffer(-t, join_style='mitre'))]
    cuts = between(-l + t / 2, l - t / 2, bays + 1)
    for y in cuts[1:-1]:
        for s in (-1, 1):
            walls.append(wall(s * (half + t), y, s * (w - t), y, t * 1.4).difference(box(-w, y - t, w, y + t).intersection(Point(s * (half + w) / 2, y).buffer(3.2, cap_style='square'))))
    rooms = [Point(0, -l).buffer(half * .62, 12), Point(w, 0).buffer(half * .5, 12)]
    walls = unary_union(walls).union(unary_union([r.buffer(t * .7).difference(r) for r in rooms]).difference(whole)).difference(unary_union(rooms))
    walls = walls.difference(unary_union([box(x - 2.4, l - 2 * t, x + 2.4, l + t) for x in (-half * .6, 0, half * .6)]))
    solid = [column(s * (half - 1), y, 1.9) for y in cuts for s in (-1, 1)]
    return [walls, *[c for c in solid if whole.buffer(-1).contains(c)]], [box(-half, -l + t, half, l - t)], []


def thermae(o, long, wide):
    """Long runs across. The order of the rooms is that of the great baths of Rome, their sizes are parts of the whole."""
    w, h, t = long / 2, wide / 2, o.get('t') or 2.4
    middle = [(-.25, -1, .25, -.52), (-.27, -.52, .27, -.02), (-.1, -.02, .1, .34)]
    side = [(.25, -1, .38, -.52), (.38, -1, .56, -.52), (.56, -1, .78, -.72), (.78, -1, 1, -.72), (.27, -.52, .42, -.02), (.56, -.72, 1, .3), (.42, -.52, .56, .3),
            (.1, -.02, .27, .34), (.27, -.02, .42, .34), (.2, .34, .42, .92), (.42, .3, .62, .92), (.62, .3, .81, .92), (.81, .3, 1, .92)]
    rooms = [box(a * w, b * h, c * w, d * h) for a, b, c, d in middle + side + [(-c, b, -a, d) for a, b, c, d in side]]
    hot = float(o.get('caldarium', 0)) / 2
    rooms.append(Point(0, h * .34 + hot * .96).buffer(hot, 16) if hot else box(-.2 * w, .34 * h, .2 * w, h))
    walls = unary_union([r.exterior.buffer(t / 2, join_style='mitre') for r in rooms])
    doors = []
    for i, a in enumerate(rooms):
        for b in rooms[:i]:
            both = a.boundary.intersection(b.boundary)
            if both.length > 7:
                doors.append(both.centroid.buffer(min(3, both.length * .16), cap_style='square'))
    if hot:
        doors += [box(-3, .34 * h - 3, 3, .34 * h + 6)]
    solid = [walls.difference(unary_union(doors))]
    solid += [column(x * w * .25, y * h, 1.6) for x in (-.92, -.36, .36, .92) for y in (-.48, -.06)]
    for s in (-1, 1):
        solid += [column(s * x * w, y * h, .9) for y in between(-.64, .22, 11) for x in (.6,)]
        solid += [column(s * x * w, y * h, .9) for x in between(.6, .96, 9)[1:] for y in (-.64, .22)]
    return solid, [rooms[1], rooms[-1], box(-w, -.72 * h, -.56 * w, .3 * h), box(.56 * w, -.72 * h, w, .3 * h)], []


def arch(o, long, wide):
    """Long runs across."""
    main, *side = [float(v) for v in o['pass'].split(',')]
    gates = [box(-main / 2, -wide, main / 2, wide)]
    if side:
        x = main / 2 + (long - main - 2 * side[0]) / 4 + side[0] / 2
        gates += [box(s * x - side[0] / 2, -wide, s * x + side[0] / 2, wide) for s in (-1, 1)]
    if 'four' in o:
        gates.append(box(-long, -main / 2, long, main / 2))
    whole, gates = box(-long / 2, -wide / 2, long / 2, wide / 2), unary_union(gates)
    return [whole.difference(gates)], [whole.intersection(gates)], []


def ring(long, wide, n=24):
    return shapely.affinity.scale(Point(0, 0).buffer(1, n), wide / 2, long / 2)


def arena(o, long, wide):
    al, aw = pair(o['arena'])
    n, bays, wedges = int(o.get('rows', 12)), int(o.get('bays', 0)), int(o.get('wedges', 16))
    # With arches a gallery runs around the seats.
    edge = min(4., (wide - aw) * .07) if bays else 1.
    at = lambda part: (al + (long - 2 * edge - al) * part, aw + (wide - 2 * edge - aw) * part)
    lines = [LineString(ring(*at(k / n)).exterior) for k in range(1, n + 1)]
    spot = lambda part, a: (at(part)[1] / 2 * math.sin(a), at(part)[0] / 2 * math.cos(a))
    lines += [LineString([spot(.02, a), spot(1, a)]) for a in (2 * math.pi * (k + .5) / wedges for k in range(wedges))]
    gates = unary_union([box(-2, -long, 2, long), box(-wide, -1.5, wide, 1.5)])
    solid = [ring(al + 1.6, aw + 1.6).difference(ring(al, aw)).difference(gates)]
    if bays:
        # The arches are evenly wide, so the angles are not.
        for out, part in ((0, .62), (edge * 1.15, .5)):
            line = LineString(ring(long - 2 * out - 1.8, wide - 2 * out - 1.8, 48).exterior)
            step, deep = line.length / bays, max(1.2, edge * part)
            for k in range(bays):
                p, q = line.interpolate(step * (k + .5)), line.interpolate(step * (k + .5) + .3)
                pier = box(-step * .19, -deep / 2, step * .19, deep / 2)
                solid.append(shapely.affinity.translate(shapely.affinity.rotate(pier, math.degrees(math.atan2(q.y - p.y, q.x - p.x)), origin=(0, 0)), p.x, p.y))
    return solid, [ring(al, aw)], [p for line in lines for p in shapely.get_parts(line.difference(gates)) if p.length > 1.5]


def walls(o, shape):
    t = o.get('t') or .8
    whole = shape.simplify(.3)
    return [whole.difference(whole.buffer(-t, join_style='mitre'))], [], []


def stands(o, shape):
    """Seats along the outline, which may be that of the stands alone or of the whole."""
    whole = unary_union([Polygon(p.exterior) for p in shapely.get_parts(shape) if p.geom_type == 'Polygon'])
    deep, n = float(o['deep']), int(o.get('rows', 6))
    lines = [whole.buffer(-deep * k / n).boundary for k in range(1, n)]
    return [], [], [LineString(p) for line in lines for p in shapely.get_parts(line.intersection(whole)) if p.length > 5]


def stoa(o, long, wide):
    d, t = o.get('d', .8), o.get('t') or .8
    w, l, n = long / 2, wide / 2, int(o['cols'])
    solid = [column(x, l - d * .6, d) for x in (between(-w + d * .6, w - d * .6, n) if 'ends' in o else between(-w + t / 2, w - t / 2, n + 2)[1:-1])]
    walls, back = [wall(-w + t / 2, -l + t / 2, w - t / 2, -l + t / 2, t)], -l + t
    if 'ends' not in o:
        walls += [wall(s * (w - t / 2), -l + t / 2, s * (w - t / 2), l - t / 2, t) for s in (-1, 1)]
    if 'rooms' in o:
        count, deep = int(o['rooms']), float(o.get('deep', wide * .35))
        cuts, back = between(-w + t / 2, w - t / 2, count + 1), -l + t + deep
        walls += [wall(a, back + t / 2, b, back + t / 2, t, (b - a) * .4) for a, b in zip(cuts, cuts[1:])]
        walls += [wall(x, -l + t / 2, x, back + t / 2, t * .8) for x in cuts[1:-1]]
    if 'in' in o:
        solid += [column(x, (back + l) / 2, d * .9) for x in between(-w + t / 2, w - t / 2, int(o['in']) + 2)[1:-1]]
    return [*solid, unary_union(walls)], [box(-w + t, back, w - t, l)], []


def court(o, long, wide):
    d, t = o.get('d', .7), o.get('t') or .9
    yl, yw = pair(o['yard'])
    n, m = pair(o['cols'], int)
    place = lambda a, b, n, m, r: [column(x, y, r) for i, y in enumerate(between(-a, a, n)) for j, x in enumerate(between(-b, b, m)) if i in (0, n - 1) or j in (0, m - 1)]
    solid = place(yl / 2, yw / 2, n, m, d)
    l, w = long / 2, wide / 2
    if 'out' in o:
        many = int(o['out'])
        solid += place(l - d * .7, w - d * .7, many, many, d)
        l, w = l - float(o.get('walk', 4)), w - float(o.get('walk', 4))
    whole = box(-w, -l, w, l)
    walls = [whole.difference(whole.buffer(-t, join_style='mitre'))]
    porch = float(o.get('porch', 4))
    a, b = yl / 2 + porch, yw / 2 + porch
    if 'rooms' in o:
        count = int(o['rooms'])
        inner = box(-b - t / 2, -a - t / 2, b + t / 2, a + t / 2)
        ring = inner.buffer(t / 2, join_style='mitre').difference(inner.buffer(-t / 2, join_style='mitre'))
        doors = [Point(x, s * (a + t / 2)).buffer(1.1, cap_style='square') for s in (-1, 1) for x in between(-b, b, count * 2 + 1)[1::2]]
        doors += [Point(s * (b + t / 2), y).buffer(1.1, cap_style='square') for s in (-1, 1) for y in between(-a, a, count * 2 + 1)[1::2]]
        walls.append(ring.difference(unary_union(doors)))
        walls += [wall(x, s * (a + t), x, s * (l - t / 2), t * .8) for s in (-1, 1) for x in between(-b - t / 2, b + t / 2, count + 1)]
        walls += [wall(s * (b + t), y, s * (w - t / 2), y, t * .8) for s in (-1, 1) for y in between(-a - t / 2, a + t / 2, count + 1)]
    whole = unary_union(walls).difference(box(-1.6, l - t * 1.5, 1.6, l + t))
    return [*solid, whole], [box(-b, -a, b, a).difference(box(-yw / 2, -yl / 2, yw / 2, yl / 2))], []


def hall(o, long, wide):
    """Here long runs across, as the door is in the middle of a side."""
    d, t, w, l = o.get('d', .8), o.get('t') or .8, long / 2, wide / 2
    whole = box(-w, -l, w, l)
    walls = whole.difference(whole.buffer(-t, join_style='mitre')).difference(box(-t * 1.4, l - t * 1.5, t * 1.4, l + t))
    rows, count = pair(o['in'], int)
    solid = [column(x, y, d) for y in between(-l + t, l - t, rows + 2)[1:-1] for x in between(-w + t, w - t, count + 2)[1:-1]]
    return [*solid, walls], [], []


def track(o, long, wide):
    ends = [float(v) for v in o['lines'].split(',')]
    return [box(-wide / 2, y - .25, wide / 2, y + .25) for y in ends], [box(-wide / 2, -long / 2, wide / 2, long / 2)], []


def seats(o, clip):
    """Rows of seats and stairs around the orchestra, as far as the outline of the theatre reaches."""
    r, to, n = float(o['orchestra']), float(o['to']), int(o['rows'])
    turned = float(o.get('open', 100))
    arc = lambda radius, step=6: LineString([(radius * math.sin(a), -radius * math.cos(a)) for a in (math.radians(v) for v in range(-int(turned), int(turned) + 1, step))])
    gap = int(o.get('gap', 0))
    deep = (to - r - 1) / (n + (2 if gap else 0))
    lines = [arc(r + 1 + deep * (i + (2 if gap and i >= gap else 0)), 5) for i in range(n + 1)]
    wedges = int(o.get('wedges', 0))
    if wedges:
        lines += [LineString([((r + 1) * math.sin(a), -(r + 1) * math.cos(a)), (to * math.sin(a), -to * math.cos(a))]) for a in (math.radians(v) for v in between(-turned + 8, turned - 8, wedges + 1))]
    lines = [p for line in lines for p in shapely.get_parts(line.intersection(clip)) if p.geom_type == 'LineString' and p.length > 1.5]
    if 'stage' not in o:
        return [], [Point(0, 0).buffer(r, 12)], lines
    long, deep = pair(o['stage'])
    w, y, t = long / 2, r * .5, max(.8, min(1.8, deep * .12))
    front = y + deep * .55
    doors = unary_union([box(x - 1.4, front - t, x + 1.4, front + t) for x in (-w * .45, 0, w * .45)])
    walls = [wall(-w + t / 2, front, w - t / 2, front, t).difference(doors), wall(-w + t / 2, y + deep - t / 2, w - t / 2, y + deep - t / 2, t), wall(-w, y + .3, w, y + .3, .6)]
    walls += [wall(s * (w - t / 2), y + t / 2, s * (w - t / 2), y + deep - t / 2, t) for s in (-1, 1)]
    count = max(6, int(long / 4.5) // 2 * 2)
    solid = [c for x in between(-w * .9, w * .9, count) if not (c := column(x, front - t * 1.6, max(.6, t * .5))).intersects(doors)]
    ground = Point(0, 0).buffer(r, 12).intersection(box(-r, -r, r, y))
    return [unary_union(walls), *solid], [ground, box(-w + t, y, w - t, front)], lines


SCHEMES = {'temple': temple, 'tholos': tholos, 'stoa': stoa, 'court': court, 'hall': hall, 'track': track, 'pantheon': pantheon, 'basilica': basilica, 'vaults': vaults, 'thermae': thermae, 'arch': arch, 'arena': arena}
METRES = 111195


def inside(text, outline):
    """The columns and walls, the floors and the lines of a scheme on an outline in degrees."""
    name, *rest = text.split()
    o = dict((v.split('=') + [''])[:2] for v in rest)
    for key in ('d', 't', 'az', 'off'):
        if key in o:
            o[key] = float(o[key])
    middle = unary_union(outline).centroid
    k = math.cos(math.radians(middle.y))
    flat = lambda shape, lon, lat: shapely.transform(shape, lambda c: (c - [lon, lat]) * [METRES * k, METRES])
    lon, lat = map(float, o['at'].split(',')) if 'at' in o else (middle.x, middle.y)
    shape = flat(unary_union(outline), lon, lat)
    corners = list(shape.minimum_rotated_rectangle.exterior.coords)
    sides = sorted(((math.dist(a, b), math.degrees(math.atan2(b[0] - a[0], b[1] - a[1])) % 180) for a, b in zip(corners, corners[1:3])), reverse=True)
    (long, along), (wide, _) = sides
    across = name in ('stoa', 'hall', 'thermae', 'arch')
    ways = [along + (90 if across else 0) + 180 * i for i in (0, 1)] if name != 'court' else [along + 90 * i for i in range(4)]
    wish = o.get('az', 90.)
    front = min(ways, key=lambda a: abs((a - wish + 180) % 360 - 180))
    if name in ('seats', 'tholos', 'pantheon', 'arena') and 'az' in o or 'size' in o and long / wide < 1.15 and 'az' in o:
        front = wish
    if name == 'court' and 45 < (front - along) % 180 < 135:
        long, wide = wide, long
    if 'size' in o:
        long, wide = pair(o['size'])
    a = math.radians(front)
    turn = lambda c: shapely.transform(c, lambda p: p @ [[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]])
    if name in ('seats', 'stands', 'walls'):
        back = shapely.transform(shape, lambda p: p @ [[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
        parts = {'seats': seats, 'stands': stands, 'walls': walls}[name](o, back)
    else:
        parts = SCHEMES[name](o, long, wide)
    parts = [*parts]
    off = o.get('off', 0.)
    put = lambda s: shapely.transform(turn(s), lambda c: (c + [off * math.sin(a), off * math.cos(a)]) / [METRES * k, METRES] + [lon, lat])
    # Half columns are one with their wall.
    parts[0] = [unary_union(parts[0])] if parts[0] else []
    return [[put(s) for s in part] for part in parts]
