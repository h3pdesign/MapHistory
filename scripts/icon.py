"""Draws the icon of Orbiseum, an O around the Mediterranean, for the website and all apps.

    pip install shapely pillow
    python3 scripts/icon.py            # writes every icon in place
    python3 scripts/icon.py some/dir   # only the drawings, to look at

The coasts come from public/land.json. They are rounded off, and more so in
public/mark.svg, which is also shown at 16 pixels.
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parent.parent
CLAY = (217, 121, 63), (178, 79, 38)   # background, top and bottom
INK, LAND, RING = '#201d1b', '#fbd9ae', '#c8642f'
LAT, LON = math.radians(39), math.radians(15)


def project(lon, lat):
    lon, lat = math.radians(lon) - LON, math.radians(lat)
    x = math.cos(lat) * math.sin(lon)
    y = math.cos(LAT) * math.sin(lat) - math.sin(LAT) * math.cos(lat) * math.cos(lon)
    z = math.sin(LAT) * math.sin(lat) + math.cos(LAT) * math.cos(lat) * math.cos(lon)
    if z < 0:   # behind the horizon: push it out of the picture
        h = math.hypot(x, y) or 1
        x, y = x / h * (2 - h), y / h * (2 - h)
    return x, -y, z


def land(zoom, round_by, smallest):
    """Land in a disc of radius 1, `zoom` times larger than the whole globe would be."""
    shapes = []
    for geometry in json.loads((ROOT / 'public/land.json').read_text())['geometries']:
        parts = geometry['coordinates'] if geometry['type'] == 'MultiPolygon' else [geometry['coordinates']]
        for part in parts:
            rings = [[project(*p[:2]) for p in ring] for ring in part]
            if max(z for _, _, z in rings[0]) < 0:
                continue
            flat = [[(x * zoom, y * zoom) for x, y, _ in ring] for ring in rings]
            shapes.append(Polygon(flat[0], flat[1:]).buffer(0))
    disc = Point(0, 0).buffer(1, 90)
    # the White Sea would only be a speck at the edge
    white_sea = Polygon([(x * zoom, y * zoom) for x, y, _ in (project(*p) for p in [(30, 62), (46, 62), (46, 69), (30, 69)])])
    shape = unary_union([*shapes, white_sea]).intersection(disc.buffer(.2))
    r = round_by
    shape = shape.buffer(r * .5).buffer(-r).buffer(r).buffer(-r * .5)   # round the corners, close hair-thin inlets
    shape = shape.simplify(r * .06).intersection(disc)
    parts = getattr(shape, 'geoms', [shape])
    keep = []
    for p in parts:
        if p.area < smallest:
            continue
        keep.append(Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > smallest]))
    return keep


# The same seas in a few strokes, with Italy, Greece and the straits wider than they are.
SEAS = [
    [(-5.6, 36.6), (-2, 37), (.2, 38.8), (.6, 40.8), (3.4, 42.4), (4.5, 43.8), (8.8, 44.8), (10, 42.6),
     (14, 40), (14.6, 38.8), (11.8, 38.4), (12.2, 37), (15.6, 36), (16.6, 37.8), (18.6, 39.4), (17.6, 41.2),
     (14.6, 42.6), (13, 44.4), (13.4, 46.2), (16, 45), (19.4, 42.4), (20.2, 39.6), (21.2, 36.4), (23.6, 36),
     (24.2, 38.2), (23, 40.6), (26.4, 41), (26.4, 38), (27.6, 36.4), (32, 35.8), (36.4, 37), (35.9, 34),
     (34.3, 31), (30, 30.8), (25, 31.2), (21.6, 32.4), (19.8, 30.2), (17, 30.2), (14.6, 32), (10.6, 33.4),
     (10.6, 36.6), (5, 36.6), (0, 35.6), (-5.6, 34.9)],
    [(28, 41.6), (27.8, 43.6), (30.4, 46.6), (34, 45), (38.4, 46.6), (41.8, 42.4), (40, 40.8), (36, 41.6), (32, 41.2)],
    [(-5.4, 36.8), (-9.2, 37), (-9.4, 43.6), (-1.6, 43.4), (-1.6, 46.4), (-5, 48.8), (1, 50), (4, 52.2), (8.6, 54),
     (8, 57), (11, 59), (5.4, 59), (5, 62), (14, 68), (25, 72), (20, 84), (-60, 84), (-80, 40), (-45, 5), (-20, 8), (-17, 15), (-16.6, 22),
     (-10, 30), (-6, 34.6)],
    [(38, 21), (42.6, 13.6), (44, 12.4), (40, 14), (33, 27.4), (35, 28)],
]
BRITAIN = [(-5.4, 51.2), (.8, 52), (1.4, 53.4), (-1.8, 57.6), (-5.4, 58.6), (-5.4, 54.4), (-4.6, 52)]


def few_strokes(zoom, round_by):
    flat = lambda points: Polygon([(x * zoom, y * zoom) for x, y, _ in (project(*p) for p in points)]).buffer(0)
    sea = unary_union([flat(s) for s in SEAS]).difference(flat(BRITAIN))
    r = round_by
    sea = sea.buffer(-r).buffer(r * 2).buffer(-r)
    shape = Point(0, 0).buffer(1.05, 90).difference(sea).simplify(r * .08)   # the ring covers the edge
    return [p for p in getattr(shape, 'geoms', [shape]) if p.area > .004]


def path(parts, r, cx, cy, digits):
    def ring(points):
        return 'M' + 'L'.join(f'{round(cx + x * r, digits):g} {round(cy + y * r, digits):g}' for x, y in list(points)[:-1]) + 'Z'
    return ''.join(ring(p.exterior.coords) + ''.join(ring(h.coords) for h in p.interiors) for p in parts)


OUT, IN = .865, .80   # inner edge of the ring, radius of the globe
MARK_IN = .84         # the globe in the mark, whose ring touches it


def emblem(size, sea=INK, soil=LAND, ring=INK, parts=None):
    """The O with its globe, `size` pixels wide, on nothing."""
    n = size * 4
    c = n / 2
    image = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    def disc(radius, fill):
        draw.ellipse((c - radius * c, c - radius * c, c + radius * c, c + radius * c), fill=fill)
    disc(1, ring)
    disc(OUT, (0, 0, 0, 0))
    disc(IN, sea)
    for p in parts or FINE:
        for points, fill in [(p.exterior, soil), *((h, sea) for h in p.interiors)]:
            draw.polygon([(c + x * c * IN, c + y * c * IN) for x, y in points.coords], fill=fill)
    return image.resize((size, size), Image.LANCZOS)


def clay(w, h, colours=CLAY):
    column = Image.new('RGB', (1, h))
    for y in range(h):
        t = y / (h - 1)
        column.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(*colours)))
    return column.resize((w, h))


def tile(w, h, share, ground=True, colours=CLAY, **look):
    """The O in the middle of a picture; `share` is its width against the height."""
    image = clay(w, h, colours).convert('RGBA') if ground else Image.new('RGBA', (w, h), (0, 0, 0, 0))
    size = round(h * share)
    image.alpha_composite(emblem(size, **look), ((w - size) // 2, (h - size) // 2))
    return image.convert('RGB') if ground else image


def mark():
    r = 50
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">\n'
            f'<circle cx="50" cy="50" r="46" fill="{INK}"/>\n'
            f'<path fill="{LAND}" fill-rule="evenodd" d="{path(few_strokes(2.4, .028), r * MARK_IN, 50, 50, 1)}"/>\n'
            f'<circle cx="50" cy="50" r="{r * (1 + MARK_IN) / 2 - .2:g}" fill="none" stroke="{RING}" stroke-width="{r * (1 - MARK_IN) + .4:g}"/>\n</svg>\n')


FINE = land(2.1, .016, .0012)

if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT
    def save(image, name):
        file = out / name
        file.parent.mkdir(parents=True, exist_ok=True)
        image.save(file, optimize=True)
    for name in 'public/mark.svg', 'iOS/Assets.xcassets/Mark.imageset/mark.svg':
        (out / name).parent.mkdir(parents=True, exist_ok=True)
        (out / name).write_text(mark())
    app = tile(1024, 1024, .78)
    for folder in 'Mac', 'iOS', 'Watch':
        save(app, f'{folder}/Assets.xcassets/AppIcon.appiconset/icon.png')
    # dark and tinted Home Screens of iPhone and iPad; Apple wants the tinted one in grey
    save(tile(1024, 1024, .78, colours=((44, 34, 28), (20, 16, 13)), ring='#e08a50', sea='#3b2c23', soil='#eba469'),
         'iOS/Assets.xcassets/AppIcon.appiconset/dark.png')
    save(tile(1024, 1024, .78, colours=((40, 40, 40), (14, 14, 14)), ring='#d0d0d0', sea='#3a3a3a', soil='#f2f2f2').convert('L'),
         'iOS/Assets.xcassets/AppIcon.appiconset/tinted.png')
    for size, name in (192, 'icon-192'), (512, 'icon-512'), (180, 'apple-touch-icon'):
        save(tile(size, size, .78), f'public/icons/{name}.png')
    vision = 'iOS/Vision.xcassets/AppIconVision.solidimagestack'
    save(clay(1024, 1024), f'{vision}/Back.solidimagestacklayer/Content.imageset/Back.png')
    save(tile(1024, 1024, .74, ground=False), f'{vision}/Front.solidimagestacklayer/Content.imageset/Front.png')
    tv = 'TV/Assets.xcassets/App Icon & Top Shelf Image.brandassets'
    for stack, scale, w, h in ('Home', 1, 400, 240), ('Home', 2, 800, 480), ('Store', 1, 1280, 768):
        save(clay(w, h), f'{tv}/{stack}.imagestack/Back.imagestacklayer/Content.imageset/Back{scale}.png')
        save(tile(w, h, .74, ground=False), f'{tv}/{stack}.imagestack/Front.imagestacklayer/Content.imageset/Front{scale}.png')
    for name, w in ('Top', 1920), ('Wide', 2320):
        for scale in 1, 2:
            save(tile(w * scale, 720 * scale, .7), f'{tv}/{name}.imageset/Top{scale}.png')
