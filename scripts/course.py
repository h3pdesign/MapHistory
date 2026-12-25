"""Moves borders that are only known roughly onto the rivers, ridges and low watersheds beside them. For the maps of the Hittites, the
Peloponnesian War, the Phoenicians, the African kingdoms and the old American states, and for scripts/oldafrica.py.

course(source, areas) works as scripts/asia.py does for Asia: what lies far enough from the drawn line keeps its owner, and the new border is
the natural line that is easiest to follow within REACH km of the old one. Where a plain or a desert has none, it bends lightly, because
nobody knows its course. The new lines are no more exact than the old ones. The coast is not a border: areas reach over it.

SOURCES holds ne_10m_land.geojson and ne_10m_rivers_lake_centerlines.geojson (Natural Earth, public domain). Heights from
https://registry.opendata.aws/terrain-tiles/ fill SOURCES/heights. Needs numpy, scipy, shapely 2.1, numba, Pillow and OpenCV.
"""
import json, math, urllib.request
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
import shapely
from PIL import Image
from scipy import ndimage
from shapely.geometry import box, shape

import balkans
from balkans import paint, solid, spot, spread, stroke

def distance(free, km): return cv2.distanceTransform(free.astype(np.uint8), cv2.DIST_L2, 5) * np.float32(km)

@lru_cache
def features(source, name): return [(f['properties'], shape(f['geometry'])) for f in json.load(open(Path(source) / f'{name}.geojson'))['features'] if f['geometry']]

@lru_cache
def pieces(source):
    """The land and the rivers of the world as single polygons and lines, with a tree to find those of a window."""
    land = np.array([p for _, g in features(source, 'ne_10m_land') for p in balkans.parts(shapely.make_valid(g))])
    rows = [(p['scalerank'], l) for p, g in features(source, 'ne_10m_rivers_lake_centerlines') for l in shapely.get_parts(g)]
    rivers = np.array([l for _, l in rows])
    return land, shapely.STRtree(land), rivers, shapely.STRtree(rivers), [r for r, _ in rows]

def frame(window, step):
    """Sets the grid of balkans.py: cells of about step km, wider in degrees from west to east."""
    west, south, east, north = window
    dy = step / 111.2
    dx = dy / max(.5, math.cos(math.radians((south + north) / 2)))
    wide, high = math.ceil((east - west) / dx), math.ceil((north - south) / dy)
    vars(balkans).update(WEST=west, NORTH=north, EAST=west + wide * dx, SOUTH=north - high * dy, DX=dx, DY=dy, WIDTH=wide, HEIGHT=high, KM=step)
    return high, wide

def heights(source):
    b = balkans
    zoom = 7 if b.KM > 1 else 8 if b.KM > .5 else 9
    count, folder = 2 ** zoom, Path(source) / 'heights'
    folder.mkdir(exist_ok=True)
    column = lambda lon: (np.asarray(lon) + 180) / 360 * count
    row = lambda lat: (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * count
    left, right, top, bottom = int(column(b.WEST)), int(column(b.EAST)), int(row(b.NORTH)), int(row(b.SOUTH))
    def tile(at):
        file = folder / '{}-{}-{}.png'.format(zoom, *at)
        if not file.exists():
            data = urllib.request.urlopen('https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{}/{}/{}.png'.format(zoom, *at), timeout=60).read()
            file.write_bytes(data)
        rgb = np.asarray(Image.open(file).convert('RGB')).astype(np.float32)
        return at, rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
    whole = np.zeros(((bottom - top + 1) * 256, (right - left + 1) * 256), np.float32)
    with ThreadPoolExecutor(16) as pool:
        for (x, y), tiles in pool.map(tile, [(x, y) for x in range(left, right + 1) for y in range(top, bottom + 1)]): whole[(y - top) * 256:(y - top + 1) * 256, (x - left) * 256:(x - left + 1) * 256] = tiles
    lon, lat = b.WEST + (np.arange(b.WIDTH) + .5) * b.DX, b.NORTH - (np.arange(b.HEIGHT) + .5) * b.DY
    x, y = ((column(lon) - left) * 256 - .5).astype(np.float32), ((row(lat) - top) * 256 - .5).astype(np.float32)
    return cv2.remap(whole, np.tile(x, (len(y), 1)), np.tile(y[:, None], (1, len(x))), cv2.INTER_LINEAR)

def curvature(even):
    """The largest and the mean curvature of a surface, in metres per square kilometre."""
    dy, dx = np.gradient(even, balkans.KM)
    yy, yx = np.gradient(dy, balkans.KM); xy, xx = np.gradient(dx, balkans.KM)
    return np.hypot((xx - yy) / 2, xy), (xx + yy) / 2

def terrain(source):
    """What a border costs to cross each cell, and where there is land. The same weights as in scripts/asia.py."""
    km, shape_ = balkans.KM, (balkans.HEIGHT, balkans.WIDTH)
    near = box(balkans.WEST, balkans.SOUTH, balkans.EAST, balkans.NORTH)
    high = np.maximum(heights(source), 0)
    land = np.zeros(shape_, np.uint8)
    ground, near_land, lines, near_lines, ranks = pieces(source)
    for p in ground[near_land.query(near)]: paint(land, shapely.clip_by_rect(p, *near.buffer(1).bounds), 1)
    smooth = lambda wide, of=high: cv2.GaussianBlur(of, (0, 0), wide / km)
    bend, mean = curvature(smooth(2.6))
    fall = np.clip((bend - mean) / 28, 0, 1)
    bend, mean = curvature(smooth(2))
    low = np.maximum(bend - mean, 0).astype(np.float32)
    cost = 1 + 2.5 * np.clip((smooth(2) - smooth(14) - 60) / 450, 0, 1) + 9 * fall + 5 * np.clip(low / (smooth(9, low) + .3) - .6, 0, 1.4)
    # Light bends for land without any features, the same ones in every run.
    chance = np.random.default_rng(1)
    bends = sum(cv2.resize(chance.normal(size=tuple(max(2, int(n * km / wide)) for n in shape_)).astype(np.float32), shape_[::-1], interpolation=cv2.INTER_CUBIC) * size for wide, size in ((45, .8), (18, .6), (8, .4)))
    cost += np.maximum(0, 1.2 - np.abs(bends) * 2.2) * 3
    streams = np.zeros(shape_, np.uint8)
    rivers = [(ranks[i], l) for i in near_lines.query(near, 'intersects') for l in shapely.get_parts(lines[i] & near) if l.geom_type == 'LineString']
    for rank, value in ((99, 22), (7, 30), (5, 95)): stroke(streams, [l for r, l in rivers if r <= rank], value)
    cost = np.maximum(cost, streams)
    cost[land == 0] = 8
    return cost.astype(np.float32), land

def neighbours(grid):
    """Cells beside another value."""
    edge = np.zeros(grid.shape, np.uint8)
    for a, b in ((np.s_[1:], np.s_[:-1]), (np.s_[:, 1:], np.s_[:, :-1])):
        other = grid[a] != grid[b]
        edge[a] |= other; edge[b] |= other
    return edge

def move(areas, ground, reach, towns=()):
    """The areas, {name: area}, with their new borders on the grid of frame(). ground is what terrain() returned."""
    cost, land = ground
    km, names, empty = balkans.KM, list(areas), len(areas)
    owner = np.full(land.shape, -1, np.int16)
    # Where areas overlap, the smaller one lies on top.
    for n, name in sorted(enumerate(names), key=lambda s: -areas[s[1]].area): paint(owner, areas[name], n)
    coarse = owner.copy()
    size = 2 * round(30 / km) + 1
    coast = cv2.dilate((land == 0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size))) & land
    # Land that no area holds stays free, apart from the strip along a rough coast. A small area does not grow by the whole reach.
    away, near = cv2.distanceTransformWithLabels((coarse < 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_CCOMP)
    away *= np.float32(km)
    held, deep = coarse >= 0, distance(coarse >= 0, km)
    size = np.zeros(near.max() + 1, np.float32); np.maximum.at(size, near[held], deep[held])
    owner[~held & (away > np.minimum(reach, size[near])) & (land == 1) & ((away > reach + 5) | (coast == 0))] = empty
    # What lies far enough from every border is certain. Small areas keep their middle.
    away = distance(neighbours(np.where(~held & ((land == 0) | (coast == 1)), -2, coarse)) == 0, km)
    for n, window in enumerate(ndimage.find_objects(coarse + 1, max_label=empty)):
        if not window: continue
        mine = coarse[window] == n
        pieces, labels = cv2.connectedComponents(mine.astype(np.uint8), connectivity=4)
        most = np.zeros(pieces, np.float32); np.maximum.at(most, labels.ravel(), away[window].ravel())
        owner[window][mine & (away[window] < np.minimum(reach, most[labels] * .55))] = -1
    # Towns stay with their area.
    for x, y in towns:
        i, j = np.rint(spot(x, y)).astype(int)
        if not (0 <= i < land.shape[1] and 0 <= j < land.shape[0]) or coarse[j, i] < 0: continue
        cv2.circle(owner, (int(i), int(j)), int(min(8, reach / 3, away[j, i]) / km), int(coarse[j, i]), -1)
    owner = spread(owner, cost, 600. / km)
    owner[owner < 0] = empty
    # Specks of a few cells that hold nothing of the old area go to the area around them.
    for n, window in enumerate(ndimage.find_objects(owner + 1, max_label=empty + 1)):
        if not window: continue
        window = tuple(slice(max(0, w.start - 1), w.stop + 1) for w in window)
        piece = owner[window]
        pieces, labels, about, _ = cv2.connectedComponentsWithStats((piece == n).astype(np.uint8), connectivity=4)
        for k in range(1, pieces):
            x, y, wide, high, count = about[k]
            if count >= 40: continue
            close = slice(max(0, y - 1), y + high + 1), slice(max(0, x - 1), x + wide + 1)
            speck = labels[close] == k
            if (coarse[window][close][speck] == n).any(): continue
            around = piece[close][ndimage.binary_dilation(speck) & ~speck]
            piece[close][speck] = np.bincount(around).argmax()
    new = balkans.outlines(owner, empty)
    return {name: new.get(n, shapely.Polygon()) for n, name in enumerate(names)}

def course(source, areas, window=None, step=1.3, reach=40, towns=()):
    """The areas with their new borders. They end at window, or 1.2 degrees beyond the areas."""
    if window is None:
        west, south, east, north = shapely.total_bounds(list(areas.values()))
        window = west - 1.2, south - 1.2, east + 1.2, north + 1.2
    frame(window, step)
    return move(areas, terrain(source), reach, [(t.x, t.y) if hasattr(t, 'x') else t for t in towns])
