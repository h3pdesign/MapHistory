"""Draw the map of the landing area of 6 June 1944 and cut the survey map of Omaha Beach: python3 scripts/dday.py <folder> [dday|omaha]

Writes public/battles/<id>.webp and <id>.dem. The folder holds
  demW001.tif, demW002.tif   Copernicus GLO-30, tiles N49 W001 and N49 W002 (https://copernicus-dem-30m.s3.amazonaws.com)
  water.parquet, land.parquet, land_use.parquet, segment.parquet   Overture Maps, themes base and transportation, box -1.56,49.0,-0.05,49.6
Omaha Beach comes from the IGN map of 1950 on data.geopf.fr, layer GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950, fetched here.
Needs numpy, scipy, Pillow, rasterio, shapely, networkx and pyarrow.

The roads are those that joined the towns before the bypasses: the shortest ways on today's network without motorways and trunk roads.
Land under water in 1944 is drawn from low ground within the valleys that the Germans flooded, so its edge is approximate.
The boxes below also place the troops: x = (lon - west) / (east - west) * 1200, y counts down from north.
"""
import io
import math
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/battles'
# west, east, north, height in units of a plan 1200 wide, columns and rows of the heights
BOXES = {'dday': (-1.50, -.10, 49.585, 720, 640, 384), 'omaha': (-.932, -.812, 49.3895, 800, 300, 200)}


def box(name):
    west, east, north, height, nx, ny = BOXES[name]
    unit = (east - west) * 111320 * math.cos(math.radians(49.32)) / 1200
    return west, east, north, north - height * unit / 111200, height, unit, nx, ny


def heights(folder, name, nx, ny):
    """Heights on a grid whose first and last points lie on the edges of the plan."""
    import rasterio
    from scipy.ndimage import map_coordinates
    west, east, north, south, *_ = box(name)
    tiles = [rasterio.open(folder / f'dem{t}.tif').read(1) for t in ('W002', 'W001')]
    both = np.hstack(tiles)
    lon, lat = np.meshgrid(np.linspace(west, east, nx), np.linspace(north, south, ny))
    return map_coordinates(both, [(50 - lat) * tiles[0].shape[0] - .5, (lon + 2) * tiles[0].shape[1] - .5], order=1, mode='nearest')


def save_dem(folder, name):
    *_, height, unit, nx, ny = box(name)
    z = np.maximum(heights(folder, name, nx, ny), 0)
    np.round(z * 10).astype('<i2').tofile(OUT / f'{name}.dem')
    print(f'{name}: {unit:.2f} m per unit, grid {nx} x {ny}, width {round(1200 * unit)}, depth {round(height * unit)}, highest {z.max():.0f} m')


def omaha():
    west, east, north, south, height, *_ = box('omaha')
    zoom, layer = 15, 'GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950'
    size = 2 ** zoom * 256
    px = lambda lon: (lon + 180) / 360 * size
    py = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * size
    x0, x1, y0, y1 = px(west), px(east), py(north), py(south)
    ox, oy = int(x0) // 256, int(y0) // 256
    cells = [(a, b) for a in range(ox, int(x1) // 256 + 1) for b in range(oy, int(y1) // 256 + 1)]

    def tile(cell):
        address = (f'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER={layer}&STYLE=normal&FORMAT=image/jpeg'
                   f'&TILEMATRIXSET=PM&TILEMATRIX={zoom}&TILECOL={cell[0]}&TILEROW={cell[1]}')
        for turn in range(4):
            try:
                return Image.open(io.BytesIO(urllib.request.urlopen(address, timeout=30).read())).convert('RGB')
            except OSError:
                if turn == 3:
                    raise
    sheet = Image.new('RGB', ((int(x1) // 256 - ox + 1) * 256, (int(y1) // 256 - oy + 1) * 256))
    with ThreadPoolExecutor(12) as pool:
        for cell, picture in zip(cells, pool.map(tile, cells)):
            sheet.paste(picture, ((cell[0] - ox) * 256, (cell[1] - oy) * 256))
    plan = sheet.resize((2700, round(2700 * height / 1200)), Image.LANCZOS, box=(x0 - ox * 256, y0 - oy * 256, x1 - ox * 256, y1 - oy * 256))
    # The sea of the printed map is a dark blue that would swallow the symbols. Lift it, and leave the land as it is.
    a = np.asarray(plan).astype(np.float32)
    blue = np.clip((a[..., 2] - a[..., 0] - 40) / 70, 0, 1)
    blue = np.asarray(Image.fromarray((blue * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)[..., None] / 255
    a += (255 - a) * blue * .5
    plan = Image.fromarray(a.astype(np.uint8))
    save('omaha', plan, 80)


def save(name, plan, quality):
    plan.save(OUT / f'{name}.webp', quality=quality, method=6)
    thumb = plan.copy()
    thumb.thumbnail((900, 900))
    thumb.save(OUT / f'{name}-thumb.webp', quality=78, method=6)
    print(name, plan.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB', (OUT / f'{name}-thumb.webp').stat().st_size // 1024, 'KB')


# Towns: name, longitude, latitude, size (3 large, 2 town, 1 village, 0 a small place of the battle) and the side of the name (r, l, a above, b below)
TOWNS = '''Caen,-.363,49.183,3,b;Bayeux,-.703,49.277,3,b;Saint-Lô,-1.091,49.116,3,b;Carentan,-1.246,49.303,2,b;Isigny,-1.102,49.318,2,b
Valognes,-1.470,49.509,2,r;Montebourg,-1.380,49.488,2,l;Sainte-Mère-Église,-1.317,49.409,2,l;Pont-l’Abbé,-1.413,49.379,1,l;Quinéville,-1.300,49.515,1,l
Sainte-Marie-du-Mont,-1.226,49.379,1,b;Saint-Côme-du-Mont,-1.274,49.335,1,l;Grandcamp,-1.043,49.389,1,b;Trévières,-.905,49.309,1,b;Périers,-1.408,49.187,2,b
Port-en-Bessin,-.756,49.346,1,b;Arromanches,-.621,49.339,1,l;Creully,-.540,49.285,1,b;Courseulles,-.456,49.331,1,b
Ouistreham,-.258,49.277,1,r;Cabourg,-.121,49.290,1,b;Troarn,-.185,49.180,1,r;Tilly-sur-Seulles,-.625,49.176,1,b;Balleroy,-.838,49.181,1,b
Villers-Bocage,-.655,49.080,1,b;Douvres,-.381,49.294,1,l;Évrecy,-.503,49.100,1,b;Bretteville-l’Orgueilleuse,-.514,49.212,1,b;Marigny,-1.246,49.099,1,b;Bénouville,-.281,49.241,1,l
Pouppeville,-1.196,49.389,0,b;La Fière,-1.363,49.401,0,b;Saint-Martin-de-Varreville,-1.258,49.429,0,b;Luc-sur-Mer,-.357,49.317,0,l;Hermanville,-.312,49.286,0,l;Hillman,-.310,49.265,0,l;Biéville,-.334,49.237,0,l
Ranville,-.257,49.231,0,b;Merville,-.203,49.268,0,r;Bazenville,-.577,49.298,0,b;Brécy,-.577,49.272,0,b;Saint-Aubin,-.395,49.331,0,b;Vierville,-.905,49.372,0,b;Colleville,-.848,49.348,0,b;La Rivière,-.517,49.341,0,b;Le Hamel,-.590,49.339,0,b;Anisy,-.392,49.251,0,l'''
ROADS = '''Valognes Montebourg Sainte-Mère-Église Saint-Côme-du-Mont Carentan Isigny Bayeux Bretteville-l’Orgueilleuse Caen Troarn;Carentan Saint-Lô Bayeux
Carentan Périers;Saint-Lô Périers;Saint-Lô Villers-Bocage Caen;Saint-Lô Marigny;Bayeux Tilly-sur-Seulles Villers-Bocage;Bayeux Port-en-Bessin;Bayeux Arromanches
Caen Ouistreham;Caen Douvres Courseulles;Bayeux Creully Douvres;Creully Courseulles;Sainte-Mère-Église Pont-l’Abbé;Sainte-Mère-Église Sainte-Marie-du-Mont Carentan
Quinéville Montebourg;Trévières Isigny;Trévières Bayeux;Bayeux Balleroy Saint-Lô;Caen Évrecy;Caen Bénouville Ouistreham;Bénouville Cabourg;Troarn Cabourg;Courseulles Creully'''
COAST = [(-1.165, 49.4385), (-1.0436, 49.3895), (-.9057, 49.3789), (-.7555, 49.3515), (-.62, 49.3425), (-.4565, 49.3375), (-.33, 49.3055)]
# Valleys that were flooded or left marshy: outline and the height below which the ground counts as under water
FLOODED = [([(-1.50, 49.33), (-1.42, 49.345), (-1.375, 49.44), (-1.345, 49.44), (-1.345, 49.37), (-1.30, 49.345), (-1.25, 49.335), (-1.17, 49.345), (-1.165, 49.31), (-1.27, 49.28), (-1.35, 49.24), (-1.50, 49.26)], 3.4),
           ([(-1.30, 49.49), (-1.265, 49.49), (-1.165, 49.40), (-1.165, 49.365), (-1.20, 49.375), (-1.23, 49.41), (-1.29, 49.475)], 3.6),
           ([(-1.09, 49.32), (-1.04, 49.345), (-.98, 49.345), (-.90, 49.325), (-.90, 49.305), (-1.0, 49.31), (-1.08, 49.305)], 4.2),
           ([(-.20, 49.28), (-.11, 49.28), (-.10, 49.10), (-.18, 49.10), (-.185, 49.17), (-.20, 49.235)], 4.0),
           ([(-1.16, 49.30), (-1.08, 49.30), (-1.03, 49.20), (-1.12, 49.18), (-1.17, 49.24)], 3.4)]


def dday(folder):
    import networkx as nx_
    import pyarrow.parquet as pq
    import shapely
    from scipy.ndimage import gaussian_filter
    west, east, north, south, height, unit, *_ = box('dday')
    scale = 6
    wide, high = 1200 * scale, height * scale
    X = lambda lon: (lon - west) / (east - west) * wide
    Y = lambda lat: (north - lat) / (north - south) * high

    def table(name):
        rows = pq.read_table(folder / f'{name}.parquet').to_pylist()
        shapes = shapely.from_wkb([r['geometry'] for r in rows])
        return rows, shapes

    def fill(mask, shape):
        for part in shapely.get_parts(shapely.get_parts(shape)):
            if part.geom_type != 'Polygon':
                continue
            layer = [(X(a), Y(b)) for a, b in part.exterior.coords]
            if not part.interiors:
                mask.polygon(layer, fill=255)
                continue
            left, top = max(0, int(min(p[0] for p in layer))), max(0, int(min(p[1] for p in layer)))
            right, bottom = min(wide, int(max(p[0] for p in layer)) + 1), min(high, int(max(p[1] for p in layer)) + 1)
            if right <= left or bottom <= top:
                continue
            piece = Image.new('L', (right - left, bottom - top))
            pen = ImageDraw.Draw(piece)
            pen.polygon([(x - left, y - top) for x, y in layer], fill=255)
            for hole in part.interiors:
                pen.polygon([(X(a) - left, Y(b) - top) for a, b in hole.coords], fill=0)
            mask.bitmap((left, top), piece, fill=255)

    small = heights(folder, 'dday', 1800, height * 3 // 2)
    z = gaussian_filter(np.maximum(small, 0), .8)
    dy, dx = np.gradient(z, unit * height / z.shape[0], unit * 1200 / z.shape[1])
    slope = 7
    light = (1 + slope * (dx * .6 + dy * .6)) / np.sqrt(1 + (slope * dx) ** 2 + (slope * dy) ** 2)
    shade = np.clip(1 + (light - 1) * .34, .72, 1.1)
    tint = np.clip(z / 220, 0, 1)[..., None]
    land = (np.array([242, 236, 215]) * (1 - tint) + np.array([222, 200, 160]) * tint) * shade[..., None]
    plan = Image.fromarray(np.clip(land, 0, 255).astype(np.uint8)).resize((wide, high), Image.BICUBIC)

    rows, shapes = table('land')
    woods = Image.new('L', (wide, high))
    pen = ImageDraw.Draw(woods)
    for r, s in zip(rows, shapes):
        if r['subtype'] == 'forest' and s.geom_type != 'Point' and s.area * 8.1e9 > 6e4:
            fill(pen, s)
    plan.paste((190, 201, 158), mask=woods.point(lambda v: v * 200 // 255))

    wet = Image.new('L', (z.shape[1], z.shape[0]))
    low = gaussian_filter(small, 1.5)
    for outline, level in FLOODED:
        inside = Image.new('L', wet.size)
        ImageDraw.Draw(inside).polygon([(X(a) / wide * wet.width, Y(b) / high * wet.height) for a, b in outline], fill=255)
        wet.paste(255, mask=Image.fromarray(((np.asarray(inside) > 0) & (low < level)).astype(np.uint8) * 255))
    wet = wet.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1)).resize((wide, high), Image.BICUBIC).point(lambda v: max(0, min(255, (v - 110) * 12)))
    stripes = Image.new('RGB', (wide, high), (203, 219, 216))
    pen = ImageDraw.Draw(stripes)
    for y in range(0, high, 22):
        for x in range(-(y // 22 % 3) * 24, wide, 72):
            pen.line([(x, y), (x + 44, y)], fill=(110, 152, 168), width=4)
    plan.paste(stripes, mask=wet)

    rows, shapes = table('water')
    sea, inland = Image.new('L', (wide, high)), Image.new('L', (wide, high))
    pens = ImageDraw.Draw(sea), ImageDraw.Draw(inland)
    ink = ImageDraw.Draw(plan)
    for r, s in zip(rows, shapes):
        if 'Polygon' in s.geom_type:
            if r['subtype'] == 'ocean' or r['subtype'] in ('river', 'canal', 'water') and s.area * 8.1e9 > 4e4:
                fill(pens[r['subtype'] != 'ocean'], s)
        elif r['subtype'] in ('river', 'canal') and r['class'] in ('river', 'canal'):
            for line in shapely.get_parts(s):
                ink.line([(X(a), Y(b)) for a, b in line.coords], fill=(104, 148, 168), width=9, joint='curve')
    plan.paste((150, 186, 200), mask=inland)
    # The sea grows deeper in soft steps from the shore.
    far = np.asarray(sea.resize((1200, height), Image.BILINEAR), dtype=np.float32) / 255
    deep = np.zeros_like(far)
    for reach, share in ((3, .3), (9, .3), (24, .4)):
        deep += np.clip(gaussian_filter(far, reach, mode='nearest') * 2 - 1, 0, 1) * share
    deep = deep[..., None]
    water = np.array([205, 222, 224]) * (1 - deep) + np.array([158, 190, 202]) * deep
    plan.paste(Image.fromarray(water.astype(np.uint8)).resize((wide, high), Image.BICUBIC), mask=sea)
    edge = np.asarray(sea.filter(ImageFilter.GaussianBlur(5)), dtype=np.int16)
    plan.paste((74, 88, 92), mask=Image.fromarray(np.clip(255 - np.abs(edge - 128) * 4, 0, 255).astype(np.uint8)).point(lambda v: v * 200 // 255))

    towns = {n: (float(a), float(b), int(k), side) for n, a, b, k, side in (t.split(',') for t in TOWNS.replace('\n', ';').split(';'))}
    rows, shapes = table('segment')
    graph = nx_.Graph()
    ink = ImageDraw.Draw(plan)
    cost = {'primary': 1, 'secondary': 1, 'tertiary': 1.15, 'unclassified': 1.5, 'residential': 1.5}
    key = lambda p: (round(p[0], 5), round(p[1], 5))
    for r, s in zip(rows, shapes):
        points = list(s.coords)
        if r['subtype'] == 'rail' and r['class'] == 'standard_gauge':
            ink.line([(X(a), Y(b)) for a, b in points], fill=(70, 62, 56), width=5)
        elif r['class'] in cost:
            for a, b in zip(points, points[1:]):
                graph.add_edge(key(a), key(b), weight=math.hypot((a[0] - b[0]) * .652, a[1] - b[1]) * cost[r['class']])
    main = graph.subgraph(max(nx_.connected_components(graph), key=len))
    nodes = np.array(main.nodes)
    near = {n: tuple(nodes[np.argmin(np.hypot((nodes[:, 0] - a) * .652, nodes[:, 1] - b))]) for n, (a, b, *_) in towns.items()}
    ways = set()
    for road in ROADS.replace('\n', ';').split(';'):
        stops = road.split()
        for a, b in zip(stops, stops[1:]):
            ways.add(tuple(nx_.shortest_path(main, near[a], near[b], weight='weight')))
    for colour, width in (((120, 84, 58), 17), ((240, 205, 150), 9)):
        for way in ways:
            ink.line([(X(a), Y(b)) for a, b in way], fill=colour, width=width, joint='curve')

    fonts = '/usr/share/fonts/truetype/liberation/LiberationSerif-'
    font = lambda style, size: ImageFont.truetype(f'{fonts}{style}.ttf', round(size * scale))
    paper = (248, 243, 226)
    for n, (a, b, k, side) in towns.items():
        x, y, r = X(a), Y(b), (1.2, 1.7, 2.4, 3.6)[k] * scale
        ink.ellipse([x - r, y - r, x + r, y + r], fill=(60, 46, 38), outline=paper, width=5)
        gap = r + 2 * scale
        at, anchor = {'r': ((x + gap, y), 'lm'), 'l': ((x - gap, y), 'rm'), 'a': ((x, y - gap), 'ms'), 'b': ((x, y + gap), 'mt')}[side]
        ink.text(at, n, font=font('Bold' if k == 3 else 'Regular', (6.6, 8.6, 10.5, 14)[k]), fill=(46, 36, 30), anchor=anchor, stroke_width=round(1.1 * scale), stroke_fill=paper)

    # Names of the beaches along the shore, turned with the coast.
    for name, lon, lat, turn in (('UTAH', -1.128, 49.447, -50), ('OMAHA', -.832, 49.392, -14), ('GOLD', -.545, 49.372, 0), ('JUNO', -.425, 49.364, -6), ('SWORD', -.262, 49.327, -22)):
        label = Image.new('L', (150 * scale, 30 * scale))
        ImageDraw.Draw(label).text((75 * scale, 15 * scale), name, font=font('Bold', 17), fill=255, anchor='mm')
        label = label.rotate(turn, expand=True, resample=Image.BICUBIC)
        plan.paste((38, 70, 90), (round(X(lon) - label.width / 2), round(Y(lat) - label.height / 2)), label)
    ink = ImageDraw.Draw(plan)
    for text, lon, lat, size in (('BAIE DE LA SEINE', -.62, 49.545, 15), ('COTENTIN', -1.41, 49.555, 13), ('BESSIN', -.90, 49.245, 13)):
        ink.text((X(lon), Y(lat)), ' '.join(text), font=font('Italic', size), fill=(92, 104, 106) if size == 15 else (120, 98, 76), anchor='mm')
    # Scale of 20 km
    x, y, km = 1040 * scale, 696 * scale, 1000 / unit * scale
    ink.rectangle([x - 6 * scale, y - 15 * scale, x + 10 * km + 24 * scale, y + 8 * scale], fill=paper)
    for i in range(2):
        ink.rectangle([x + i * 5 * km, y, x + (i + 1) * 5 * km, y + 3 * scale], fill=(60, 46, 38) if i else paper, outline=(60, 46, 38), width=4)
        ink.text((x + i * 10 * km, y - 2 * scale), '0' if not i else '10 km', font=font('Regular', 9), fill=(46, 36, 30), anchor='ms')
    save('dday', plan.resize((3600, height * 3), Image.LANCZOS), 82)


if __name__ == '__main__':
    source, wanted = Path(sys.argv[1]), sys.argv[2:] or ['dday', 'omaha']
    for name in wanted:
        save_dem(source, name)
        dday(source) if name == 'dday' else omaha()
