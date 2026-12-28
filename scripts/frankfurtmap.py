"""Read the houses of Frankfurt before 1944 from an old plan and from today's survey: python3 scripts/frankfurtmap.py SOURCES

SOURCES/frankfurt_1844.png is the "Neuester Plan der freyen Stadt Frankfurt am Main und Sachsenhausen", printed in relief and colours by
Bauerkeller around 1844 (David Rumsey Map Collection, list no. 12210.001), 11440 x 8937 pixels, joined from the squares of its IIIF service.
It leaves everything that is built white and paints the public buildings dark red. SOURCES/lod2.zip holds "3D-Gebäudemodelle LoD2" of the city
of Frankfurt from https://gds.hessen.de. Writes SOURCES/frankfurt_1844.json for scripts/cityhouses.py, all in degrees:
  plan      the built-up blocks inside the ramparts and in Sachsenhausen
  public    the outlines of the public buildings
  measured  the houses of today: outline, height of the eaves and of the ridge, share of the roof that slopes
The plan is laid on buildings that still stand; there it fits to 1 to 10 metres, at the edges of the city to 20.
Needs numpy, scipy, shapely, pyproj, lxml and opencv. Takes about a minute.
"""
import io
import json
import multiprocessing
import pathlib
import sys
import zipfile

import cv2
import numpy as np
import shapely
from lxml import etree
from pyproj import Transformer
from scipy.interpolate import RBFInterpolator
from shapely.geometry import Polygon
from shapely.ops import unary_union

SOURCES = pathlib.Path(sys.argv[1])
to = Transformer.from_crs(4326, 25832, always_xy=True)
back = Transformer.from_crs(25832, 4326, always_xy=True)
EAST, NORTH = 477000, 5551000  # metres count from here (EPSG:25832)
# Column and row on the plan, and the place in metres: Hauptwache, St Catherine's, Liebfrauenkirche, Dominicans, library, cathedral, Paulskirche, St Nicholas's, St Leonard's.
TIES = [(4900, 3477, 30, 299), (5108, 3625, 78, 267), (5642, 3680, 221, 249), (7187, 4104, 657, 119), (8709, 5127, 1055, -155), (6629, 4650, 502, -17),
        (5457, 4469, 174, 43), (5839, 4971, 286, -93), (5276, 5439, 130, -211)]
LEFT, LOW, RIGHT, TOP, FINE = -750, -950, 1420, 1030, 4  # what is read, in metres, and pixels of a metre
BOX = 8.655, 50.0975, 8.709, 50.1295


def outline(text):
    return Polygon([np.subtract(to.transform(*map(float, p.split(','))), (EAST, NORTH)) for p in text.split()])


# Beyond the ramparts the plan draws roads and gardens in white too.
WITHIN = unary_union([outline('8.67402,50.10682 8.67329,50.10878 8.67102,50.11013 8.66918,50.11255 8.67112,50.11484 8.67104,50.11618 8.67404,50.11648 8.67619,50.11754 8.67883,50.11755 8.68062,50.11893 8.68285,50.11836 8.68613,50.11967 8.68851,50.11823 8.69094,50.11828 8.69279,50.11669 8.69558,50.11583 8.69465,50.11336 8.69549,50.11202 8.69399,50.11088 8.69398,50.10914 8.68760,50.10943 8.68299,50.10896 8.67859,50.10832'),
                      outline('8.68172,50.10689 8.68323,50.10727 8.68620,50.10733 8.68785,50.10718 8.69125,50.10730 8.69568,50.10709 8.69356,50.10476 8.69102,50.10396 8.68785,50.10453 8.68465,50.10503 8.68293,50.10605')])


def disc(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def laid():
    """The plan on a grid of metres."""
    ties = np.array(TIES, float)
    bend = RBFInterpolator(ties[:, 2:], ties[:, :2], kernel='thin_plate_spline', smoothing=20)
    wide, high, step = (RIGHT - LEFT) * FINE, (TOP - LOW) * FINE, 40
    u, v = np.meshgrid(np.linspace(LEFT, RIGHT, wide // step + 1), np.linspace(TOP, LOW, high // step + 1))
    coarse = bend(np.c_[u.ravel(), v.ravel()]).reshape(*u.shape, 2).astype('f4')
    x, y = np.meshgrid(np.linspace(0, u.shape[1] - 1, wide, dtype='f4'), np.linspace(0, u.shape[0] - 1, high, dtype='f4'))
    at = cv2.remap(coarse, x, y, cv2.INTER_LINEAR)
    return cv2.remap(cv2.imread(str(SOURCES / 'frankfurt_1844.png')), at, None, cv2.INTER_LINEAR, borderValue=(200, 200, 200))


def shapes(mask, least, error):
    rings, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    out = []
    for i, ring in enumerate(rings):
        if tree[0][i][3] >= 0 or cv2.contourArea(ring) < least * FINE ** 2:
            continue
        holes, j = [], tree[0][i][2]
        while j >= 0:
            if cv2.contourArea(rings[j]) > 14 * FINE ** 2:
                holes.append(rings[j][:, 0])
            j = tree[0][j][0]
        shape = shapely.transform(shapely.make_valid(Polygon(ring[:, 0], holes)), lambda at: np.c_[LEFT + at[:, 0] / FINE, TOP - at[:, 1] / FINE]).simplify(error)
        out += [p for p in shapely.get_parts(shape) if p.geom_type == 'Polygon' and p.area > least and WITHIN.contains(p.representative_point())]
    return out


def drawn():
    lab = cv2.cvtColor(cv2.medianBlur(laid(), 3), cv2.COLOR_BGR2LAB).astype('i2')
    light, red, yellow = lab[..., 0], lab[..., 1], lab[..., 2]
    paper = ((light > 205) & (red < 140) & (red > 126) & (yellow < 146)).astype('u1')
    # A public building: a broad red line with paper inside it.
    line = cv2.morphologyEx(((light < 105) & (red > 145) & (yellow > 130)).astype('u1'), cv2.MORPH_CLOSE, disc(4))
    line = cv2.morphologyEx(line, cv2.MORPH_OPEN, disc(2))
    whole = np.zeros_like(line)
    cv2.drawContours(whole, [c for c in cv2.findContours(line, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0] if cv2.contourArea(c) > 60 * FINE ** 2], -1, 1, -1)
    built = cv2.morphologyEx(paper & (1 - whole), cv2.MORPH_CLOSE, disc(3))
    # The names of the streets leave small holes.
    _, label, size, _ = cv2.connectedComponentsWithStats(1 - built, connectivity=4)
    small = size[:, 4] < 14 * FINE ** 2
    small[0] = False
    built = cv2.morphologyEx((built | small[label]).astype('u1'), cv2.MORPH_OPEN, disc(6)) & (1 - whole)
    return shapes(built, 20, .8), shapes(whole, 60, .7)


def houses(name):
    """The measured houses of a district."""
    west, south, east, north = BOX
    (x0, y0), (x1, y1) = to.transform(west, south), to.transform(east, north)
    out, gml = [], '{http://www.opengis.net/gml}'
    with zipfile.ZipFile(SOURCES / 'lod2.zip') as pack, zipfile.ZipFile(io.BytesIO(pack.read(name))) as part:
        for file in (n for n in part.namelist() if n.lower().endswith(('.gml', '.xml'))):
            for _, body in etree.iterparse(io.BytesIO(part.read(file)), tag=('{*}Building', '{*}BuildingPart'), huge_tree=True):
                ground, roof = ([np.array(' '.join(p.text for p in ring.iter(gml + 'posList')).split(), float).reshape(-1, 3) for face in body.iter('{*}' + kind)
                                 if face.getparent().getparent() is body for ring in face.iter(gml + 'exterior')] for kind in ('GroundSurface', 'RoofSurface'))
                if not ground or not roof or not (x0 < ground[0][0, 0] < x1 and y0 < ground[0][0, 1] < y1):
                    continue
                shape = unary_union([shapely.make_valid(Polygon(v[:, :2] - (EAST, NORTH))) for v in ground if len(v) > 3])
                base, size = min(v[:, 2].min() for v in ground), np.array([max(Polygon(v[:, :2]).area, .01) for v in roof])
                low, top = np.array([v[:, 2].min() for v in roof]) - base, max(v[:, 2].max() for v in roof) - base
                order = np.argsort(low)
                share = np.cumsum(size[order])
                if shape.area >= 24 and top > 2.5:
                    out.append((shape, round(float(low[order][np.searchsorted(share, share[-1] / 2)]), 1), round(float(top), 1),
                                round(float(sum(a for v, a in zip(roof, size) if np.ptp(v[:, 2]) > .6) / size.sum()), 2)))
    return out


def main():
    plan, public = drawn()
    with zipfile.ZipFile(SOURCES / 'lod2.zip') as pack:
        names = [n for n in pack.namelist() if 'Bezirk' in n]
    with multiprocessing.Pool() as pool:
        measured = sum(pool.map(houses, names, 1), [])

    def rings(p):
        return [[[round(float(v), 6) for v in at] for at in zip(*back.transform(*(np.array(r.coords)[:-1] + (EAST, NORTH)).T))] for r in (p.exterior, *p.interiors)]
    out = {'plan': [rings(p) for p in plan], 'public': [rings(p) for p in public],
           'measured': [[rings(p), *more] for shape, *more in measured for p in shapely.get_parts(shape) if p.geom_type == 'Polygon']}
    (SOURCES / 'frankfurt_1844.json').write_text(json.dumps(out, separators=(',', ':')))
    print({k: len(v) for k, v in out.items()})


if __name__ == '__main__':
    main()
