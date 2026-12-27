"""Bring measured buildings and ground to the 3D castles: python3 scripts/castle_survey.py neuschwanstein [...]

Run scripts/castle_land.py first: this adds to public/castles/<castle>.dem, after the two grids described there,
  CLOSE x CLOSE heights in decimetres above the sea, every 2.5 m, each as the difference to the one before,
  the number of buildings, and for each the number of its points and faces,
  its points as x, z and height above level 0 in centimetres (x to the east, z to the south),
  its faces: 0 roof, 1 wall, 2 ground, 3 other; number of rings; for each ring its length and the numbers of its points.
Then the colour of each roof from above (5 bits each for red, green and blue), and what lies around, in decimetres: the number of
areas (kind 1 water, 2 wood, 3 flower bed, number of rings, for each its length and points), of streams (width, length, points)
and of trees (x, z, height). Last the ways and yards on PAVED x PAVED squares of half a metre: lengths of runs, row by row,
starting with grass, each row filled up.
All are little-endian 16-bit numbers. src/castles/survey.js draws them.

Sources: the open 3D buildings (LoD2), the 1 m terrain model (DGM1), the 20 cm surface model (DOM20) and the aerial picture
(DOP40) of the Bavarian surveying office, CC BY 4.0,
www.geodaten.bayern.de. The tiles stay in the folder CASTLE_TILES, else /tmp/castle-tiles. Waters, and ways under trees: Overture Maps
and OpenStreetMap, ODbL, as <castle>_<segment, water, land, land_use>.parquet in the folder CASTLE_AROUND; paved yards are the
spaces that the buildings enclose.
Needs numpy, rasterio, pyproj, shapely, pyarrow, scipy and lxml.
"""
import math
import os
import re
import sys
import urllib.request
from pathlib import Path

import numpy as np
import pyarrow.parquet as parquet
import rasterio
import shapely
from lxml import etree
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import reproject
from scipy import ndimage
from shapely import make_valid, unary_union
from shapely.geometry import Polygon, box
from shapely.ops import transform

root = Path(__file__).resolve().parents[1]
os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
cache = Path(os.environ.get('CASTLE_TILES', '/tmp/castle-tiles'))
HEAD = 97 * 97 + 65 * 65
CLOSE, STEP = 201, 2.5
PAVED = 1000
BAVARIA = 'https://download1.bayernwolke.de/a/'


def fetch(path):
    file = cache / path.rsplit('/', 1)[1]
    if not file.exists():
        cache.mkdir(exist_ok=True, parents=True)
        part = file.with_suffix('.part')
        with urllib.request.urlopen(BAVARIA + path, timeout=300) as answer, part.open('wb') as out:
            while block := answer.read(1 << 20):
                out.write(block)
        part.rename(file)
    return file


def tiles(x, y, reach, size):
    """Numbers of the tiles, in kilometres, that touch a square around a place."""
    return {(int((x + a) // (size * 1000)) * size, int((y + b) // (size * 1000)) * size) for a in (-reach, reach) for b in (-reach, reach)}


def buildings(x, y, reach):
    """Closed bodies near a place: [(kind, [rings of (east, north, height)])]."""
    out = []
    for e, n in tiles(x, y, reach + 60, 2):
        tree = etree.parse(str(fetch(f'lod2/citygml/{e}_{n}.gml')), etree.XMLParser(huge_tree=True))
        for body in tree.getroot().iter('{*}Building', '{*}BuildingPart'):
            faces = []
            for number, kind in enumerate(('RoofSurface', 'WallSurface', 'GroundSurface', 'ClosureSurface')):
                for surface in body.iter('{*}' + kind):
                    if next(a for a in surface.iterancestors() if etree.QName(a).localname in ('Building', 'BuildingPart')) is not body:
                        continue
                    for polygon in surface.iter('{*}Polygon'):
                        rings = [[float(v) for v in ring.text.split()] for ring in polygon.iter('{*}posList')]
                        faces.append((number, [[tuple(r[i:i + 3]) for i in range(0, len(r) - 3, 3)] for r in rings]))
            if faces:
                points = [p for _, rings in faces for p in rings[0]]
                if math.hypot(np.mean([p[0] for p in points]) - x, np.mean([p[1] for p in points]) - y) < reach:
                    out.append(faces)
    return out


WAYS = {'footway': 22, 'path': 16, 'steps': 24, 'track': 28, 'service': 34, 'cycleway': 24, 'pedestrian': 45, 'living_street': 50, 'residential': 55}


def above(path, tile, x, y, here, bands, how):
    """A picture of the land around, 1250 x 1250 squares of 40 cm, from tiles of one kilometre."""
    out = np.full((len(bands), 1250, 1250), np.nan, 'float32')
    for e, n in tiles(x, y, 255, 1):
        part = np.full_like(out, np.nan)
        with rasterio.open(f'/vsicurl/{BAVARIA}{path}/{tile.format(e, n)}') as data:
            reproject(rasterio.band(data, bands), part, dst_transform=from_origin(-250, 250, .4, .4), dst_crs=here, dst_nodata=np.nan, resampling=how)
        out = np.where(np.isfinite(part), part, out)
    return out


def around(name, lon, lat, x, y, feet, close):
    """Ways, waters, trees and the colours of the roofs within the close grid. feet: outlines of each building."""
    frame_ = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +ellps=GRS80'
    here = Transformer.from_crs(4326, frame_, always_xy=True)
    frame, areas, streams, paved = box(-246, -246, 246, 246), [], [], []

    def read(kind):
        file = Path(os.environ.get('CASTLE_AROUND', '/tmp/castle-around')) / f'{name}_{kind}.parquet'
        for row in parquet.read_table(file).to_pylist() if file.exists() else []:
            yield row, transform(lambda a, b: here.transform(a, b), shapely.from_wkb(row['geometry']))

    def area(kind, shape):
        shape = make_valid(shape).intersection(frame).simplify(.4)
        for part in getattr(shape, 'geoms', [shape]):
            if part.geom_type == 'Polygon' and part.area > 6:
                areas.append((kind, [part.exterior, *(r for r in part.interiors if Polygon(r).area > 6)]))

    houses = unary_union([f for each in feet for f in each])
    closed = houses.buffer(4, join_style='mitre').buffer(-4, join_style='mitre')
    closed = unary_union([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 7000]) for p in getattr(closed, 'geoms', [closed]) if p.geom_type == 'Polygon'])
    waters = []
    for row, shape in read('water'):
        if 'Polygon' in shape.geom_type and row['subtype'] != 'human_made' or row['class'] == 'reflecting_pool':
            waters.append(make_valid(shape).buffer(0))
        elif 'Line' in shape.geom_type and row['subtype'] in ('stream', 'canal') and row['class'] != 'drain':
            part = shape.intersection(frame).simplify(.4)
            streams.extend((18 if row['class'] == 'ditch' else 25, p.coords) for p in getattr(part, 'geoms', [part]) if p.geom_type == 'LineString' and p.length > 3)
    waters = unary_union(waters) if waters else Polygon()
    area(1, waters.difference(houses))
    paved.append(closed.difference(houses))
    for row, shape in read('land_use'):
        if row['subtype'] == 'pedestrian' and 'Polygon' in shape.geom_type:
            paved.append(shape)
        elif row['class'] == 'flowerbed':
            area(3, shape)
    for row, shape in read('land'):
        if row['subtype'] == 'forest' and 'Polygon' in shape.geom_type:
            area(2, shape.difference(houses.buffer(4)))
    for row, shape in read('segment'):
        if row['subtype'] == 'road' and row['class'] != 'motorway' and 'Line' in shape.geom_type:
            paved.append(shape.buffer(WAYS.get(row['class'], 65) / 20))

    grid, size = from_origin(-250, 250, .4, .4), (1250, 1250)

    def drawn(shapes):
        shapes = [s for s in shapes if not s.is_empty]
        return rasterize(shapes, size, transform=grid).astype(bool) if shapes else np.zeros(size, bool)
    colour = above('dop40/data', '32{}_{}.tif', x, y, frame_, [1, 2, 3], Resampling.bilinear)
    high = above('dom20/DOM', '32{}_{}_20_DOM.tif', x, y, frame_, [1], Resampling.max)[0]
    high -= ndimage.map_coordinates(close, np.mgrid[:1250, :1250] * .16, order=1, mode='nearest')
    house = drawn([houses.buffer(1.6)])
    # Trees: tops of what stands higher than 3 m beside the buildings, one every six metres.
    leafy = np.where(house | ~np.isfinite(high) | (high > 45), 0, high)
    leafy = np.where(colour[1] * 1.02 >= colour[0], leafy, 0)
    smooth = ndimage.gaussian_filter(leafy, 3)
    tops = np.argwhere((smooth == ndimage.maximum_filter(smooth, 15)) & (smooth > 2.4))
    if len(tops) > 1500:
        far = np.hypot(tops[:, 0] - 625, tops[:, 1] - 625) / 625
        tops = tops[np.argsort(far + np.random.default_rng(5).random(len(tops)) * .9)[:1500]]
    trees = [(round(j * 4 - 2500), round(i * 4 - 2500), round(min(30, max(3.5, smooth[i, j] * 1.15)) * 10)) for i, j in tops]
    # Ways: bright and pale from above; under trees and in shadow the map decides.
    light, pale = colour.mean(0), colour.max(0) - colour.min(0)
    grass = np.maximum(colour[1] - colour[0], 0) + np.maximum(colour[1] - colour[2], 0) * .35
    middle = np.nanpercentile(light, 50)
    way = (light > max(118, middle * 1.15)) & (grass < 10) & (pale < 40) & (high < 1.5)
    hidden = ndimage.binary_dilation((high > 2) | house, iterations=4) | (light < max(62, middle * .62))
    way = np.where(hidden, drawn(paved), way) & ~drawn([waters]) & ~drawn([houses])
    way = ndimage.zoom(ndimage.gaussian_filter(way.astype('float32'), .8), PAVED / 1250, order=1) > .5
    way = ndimage.median_filter(way, 3)
    # Cars and small stains are not lawn.
    marks, _ = ndimage.label(~way)
    way |= np.bincount(marks.ravel())[marks] < 130
    runs = []
    for row in way:
        turns = np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int), [0]])))
        turns = [0, *turns.tolist()] if len(turns) else [0]
        if turns[-1] != PAVED:
            turns.append(PAVED)
        runs += [len(turns) - 1, *np.diff(turns).tolist()]
    roofs = []
    for each in feet:
        inside = drawn([unary_union(each).buffer(-.5)])
        seen = colour[:, inside & np.isfinite(light)]
        if seen.shape[1] > 6:
            seen = seen[:, seen.mean(0) >= np.median(seen.mean(0))]
            r, g, b = (int(min(255, v)) >> 3 for v in np.median(seen, 1))
            roofs.append(r << 10 | g << 5 | b)
        else:
            roofs.append(0)

    def flat(points):
        points = [(round(p[0] * 10), round(-p[1] * 10)) for p in points]
        return [len(points), *(v for p in points for v in p)]
    return [*roofs, len(areas), *(v for kind, rings in areas for v in [kind, len(rings), *(w for r in rings for w in flat(list(r.coords)[:-1]))]),
            len(streams), *(v for width, points in streams for v in [width, *flat(points)]), len(trees), *(v for t in trees for v in t), *runs]


def main(names):
    for name in names:
        text = (root / f'src/castles/{name}.js').read_text()
        lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text).groups())
        zero = float(re.search(r'zero:([-\d.]+)', text)[1])
        reach = float(re.search(r'survey:([\d.]+)', text)[1])
        here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +ellps=GRS80'
        x, y = Transformer.from_crs(4326, 25832, always_xy=True).transform(lon, lat)
        local, grid = Transformer.from_crs(25832, here, always_xy=True), Transformer.from_crs(here, 25832, always_xy=True)
        # The ground, from the terrain model without houses and trees.
        side = (np.arange(CLOSE) - (CLOSE - 1) / 2) * STEP
        east, south = np.meshgrid(side, side)
        gx, gy = grid.transform(east, -south)
        close = np.full(gx.shape, np.nan)
        for e, n in tiles(x, y, side[-1] + 20, 1):
            with rasterio.open(fetch(f'dgm/dgm1/{e}_{n}.tif')) as data:
                band = data.read(1, masked=True).astype(float).filled(np.nan)
                col, row = ~data.transform * (gx, gy)
                col, row = np.floor(col).astype(int), np.floor(row).astype(int)
                good = (col >= 0) & (row >= 0) & (col < data.width) & (row < data.height)
                close[good] = band[row[good], col[good]]
        assert np.isfinite(close).all(), 'the terrain model leaves holes'
        out = list(np.diff(np.round(close.ravel() * 10).astype(int), prepend=0))
        found = buildings(x, y, reach)
        # Long walls of a town may leave the space that the numbers cover.
        found = [faces for faces in found if all(math.hypot(p[0] - x, p[1] - y) < 325 for _, rings in faces for p in rings[0])]
        out.append(len(found))
        for faces in found:
            points, body = {}, []
            for kind, rings in faces:
                body += [kind, len(rings)]
                for ring in rings:
                    numbers = []
                    for px, py, pz in ring:
                        a, b = local.transform(px, py)
                        numbers.append(points.setdefault((round(a * 100), round(-b * 100), round((pz - zero) * 100)), len(points)))
                    body += [len(ring), *numbers]
            out += [len(points), len(faces), *(v for p in points for v in p), *body]
        feet = [[make_valid(Polygon([local.transform(*p[:2]) for p in rings[0]])) for kind, rings in faces if kind == 2 and len(rings[0]) > 2] for faces in found]
        out += around(name, lon, lat, x, y, feet, close)
        file = root / f'public/castles/{name}.dem'
        base = np.fromfile(file, '<i2')[:HEAD]
        assert max(map(abs, out)) < 32768, 'too far from the middle'
        np.concatenate([base, np.array(out, '<i2')]).astype('<i2').tofile(file)
        print(name, len(found), 'buildings', file.stat().st_size // 1024, 'KB', 'ground in the middle', close[CLOSE // 2, CLOSE // 2])


if __name__ == '__main__':
    main(sys.argv[1:])
