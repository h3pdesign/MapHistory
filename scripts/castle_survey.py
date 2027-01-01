"""Bring measured buildings and ground to the 3D castles: python3 scripts/castle_survey.py neuschwanstein [...]

Run scripts/castle_land.py first: this adds to public/castles/<castle>.dem, after the two grids described there,
  CLOSE x CLOSE heights in decimetres above the sea, every 2.5 m, each as the difference to the one before,
  the number of buildings, and for each the number of its points and faces,
  its points as x, z and height above level 0 in centimetres (x to the east, z to the south),
  its faces: 0 roof, 1 wall, 2 ground, 3 other; number of rings; for each ring its length and the numbers of its points.
Then the colour of each roof from above (5 bits each for red, green and blue), and what lies around, in decimetres: the number of
areas (kind 1 water, 2 wood, 3 flower bed, 10 and more a house 10 less high, number of rings, for each its length and points), of streams
(width, length, points)
and of trees (x, z, height). Last the ways and yards on PAVED x PAVED squares of half a metre: lengths of runs, row by row,
starting with grass, each row filled up.
All are little-endian 16-bit numbers. src/castles/survey.js draws them.
A whole town reaches further: with `survey` over 325 the number of buildings is negative, points come in steps of 2 cm, so that 650 m
fit into the numbers, trees and roof colours are read as far as that, and at the very end stand OUTER x OUTER heights of the ground
every SPREAD metres, in decimetres, as differences. Only for offices whose lines in OFFICES take a reach (mv).
Buildings that the survey holds twice are then drawn once, and those of the map (<castle>_building.parquet in CASTLE_AROUND) that it
lacks are added with the heights of the surface model.

Sources: the open 3D buildings (LoD2), the terrain model, the surface model and the aerial pictures of the surveying office of
the state that `office` names in src/castles/<castle>.js, else of Bavaria; OFFICES below reads them. The tiles stay in the folder CASTLE_TILES, else /tmp/castle-tiles. Waters, and ways under trees: Overture Maps
and OpenStreetMap, ODbL, as <castle>_<segment, water, land, land_use>.parquet in the folder CASTLE_AROUND; paved yards are the
spaces that the buildings enclose.
Needs numpy, rasterio, pyproj, shapely, pyarrow, scipy and lxml.
"""
import io
import json
import math
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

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
for setting, value in dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY='5', GDAL_HTTP_RETRY_DELAY='2').items():
    os.environ.setdefault(setting, value)
cache = Path(os.environ.get('CASTLE_TILES', '/tmp/castle-tiles'))
HEAD = 97 * 97 + 65 * 65
CLOSE, STEP = 201, 2.5
PAVED = 1000
OUTER, SPREAD = 91, 16


def fetch(url, name=None):
    file = cache / (name or url.rsplit('/', 1)[1])
    if not file.exists():
        cache.mkdir(exist_ok=True, parents=True)
        part = file.with_name(file.name + '.part')
        # Lower Saxony turns away clients that do not name themselves.
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'castle-survey/1.0'}), timeout=300) as answer, part.open('wb') as out:
            while block := answer.read(1 << 20):
                out.write(block)
        part.rename(file)
    return file


class Distant(io.RawIOBase):
    """A file on a server, of which only the parts that are needed are read."""
    def __init__(self, url):
        self.url, self.place, self.size = url, 0, 1
        with self.ask(0, 0) as answer:
            self.size = int(answer.headers['Content-Range'].split('/')[1])

    def ask(self, first, last):
        return urllib.request.urlopen(urllib.request.Request(self.url, headers={'Range': f'bytes={first}-{last}'}), timeout=120)

    def seekable(self):
        return True

    def readable(self):
        return True

    def tell(self):
        return self.place

    def seek(self, offset, whence=0):
        self.place = (0, self.place, self.size)[whence] + offset
        return self.place

    def readinto(self, room):
        if self.place >= self.size:
            return 0
        with self.ask(self.place, min(self.size, self.place + len(room)) - 1) as answer:
            block = answer.read()
        room[:len(block)] = block
        self.place += len(block)
        return len(block)


def packed(url, wanted, mark=''):
    """Files of an archive on a server whose name holds one of the wanted words. mark: tells apart what was asked of one archive."""
    note = cache / (re.sub(r'\W', '_', url)[-90:] + mark + '.names')
    if not note.exists():
        cache.mkdir(exist_ok=True, parents=True)
        # Mecklenburg sends only whole archives.
        source = fetch(url, re.sub(r'.*file=', '', url)) if 'file=' in url else io.BufferedReader(Distant(url), 1 << 22)
        with zipfile.ZipFile(source) as archive:
            names = [n for n in archive.namelist() if n.endswith(('.gml', '.xml', '.tif', '.xyz', '.jpg')) and not n.endswith('.aux.xml') and any(w in n for w in wanted)]
            for name in names:
                file = cache / name.rsplit('/', 1)[-1]
                if not file.exists():
                    part = file.with_name(file.name + '.part')
                    part.write_bytes(archive.read(name))
                    part.rename(file)
        note.write_text('\n'.join(n.rsplit('/', 1)[-1] for n in names))
    return [cache / n for n in note.read_text().split() if n]


def window(url, name, x, y, reach=265):
    """An answer of a map or coverage service for a square around a place."""
    box_ = dict(w=x - reach, s=y - reach, e=x + reach, n=y + reach)
    return fetch(url.format(**{k: round(v) for k, v in box_.items()}), f'{name}_{x:.0f}_{y:.0f}{"" if reach == 265 else f"_{reach}"}.tif')


def placed(file, zone):
    """The same file with its grid named properly, where a service gives a grid that no program knows."""
    with rasterio.open(file, 'r+') as data:
        data.crs = zone
    return file


def austria(kind, x, y, reach=300):
    """A square out of the terrain (DTM) or surface model (DSM) of Austria, whose tiles of 50 km are read in part."""
    cache.mkdir(exist_ok=True, parents=True)
    file = cache / f'at_{kind}_{x:.0f}_{y:.0f}.tif'
    if not file.exists():
        with rasterio.open(f'/vsicurl/https://data.bev.gv.at/download/ALS/{kind}/20250915/ALS_{kind}_CRS3035RES50000mN{int(y // 50000) * 50000}E{int(x // 50000) * 50000}.tif') as data:
            part = data.window(x - reach, y - reach, x + reach, y + reach).round_offsets().round_lengths()
            with rasterio.open(file, 'w', driver='GTiff', width=part.width, height=part.height, count=1, dtype='float32', crs=3035, transform=data.window_transform(part)) as out:
                out.write(data.read([1], window=part).astype('float32'))
    return file


def gridded(raw, zone):
    """A list of points as a picture that names its grid, or nothing of it is found."""
    file = raw.with_suffix('.tif')
    if not file.exists():
        with rasterio.open(raw) as data, rasterio.open(file, 'w', driver='GTiff', width=data.width, height=data.height, count=1, dtype='float32', crs=zone, transform=data.transform) as out:
            out.write(data.read(1), 1)
    return file


def seated(raw, zone):
    """A picture of 1 km whose place stands only in its name, as in dop20rgbi_32_528_5693_1_he.jpg."""
    file = raw.with_suffix('.tif')
    if not file.exists():
        e, n = (int(v) for v in raw.stem.split('_')[2:4])
        with rasterio.open(raw) as data, rasterio.open(file, 'w', driver='GTiff', width=data.width, height=data.height, count=3, dtype='uint8', crs=zone, transform=from_origin(e * 1000, n * 1000 + 1000, 1000 / data.width, 1000 / data.height)) as out:
            out.write(data.read([1, 2, 3]))
    return file


def pictured(url, name, x, y, zone, reach=265, size=1325):
    """The same for a picture of a map service, which carries no place."""
    w, s, e, n = (round(v) for v in (x - reach, y - reach, x + reach, y + reach))
    raw = fetch(url.format(w=w, s=s, e=e, n=n, size=size), f'{name}_{w}_{s}.png')
    file = raw.with_suffix('.tif')
    if not file.exists():
        with rasterio.open(raw) as data, rasterio.open(file, 'w', driver='GTiff', width=size, height=size, count=3, dtype='uint8', crs=zone, transform=from_origin(w, n, (e - w) / size, (n - s) / size)) as out:
            out.write(data.read([1, 2, 3]))
    return file


# The colours in which Berlin draws the height of its trees, and the metres in the middle of each class.
CROWNS = {(163, 255, 115): 2, (85, 255, 0): 4, (76, 230, 0): 7.5, (56, 168, 0): 12.5, (112, 168, 0): 17.5, (38, 115, 0): 22.5, (125, 112, 68): 27}


def crowns(x, y, east, north):
    """The height of the trees in summer around a place in Berlin, whose surface model was flown before the leaves came out: squares of 500 m."""
    files = []
    for e in range(int((x - east) // 500), int((x + east) // 500) + 1):
        for n in range(int((y - north) // 500), int((y + north) // 500) + 1):
            w, s = e * 500, n * 500
            url = BERLIN + 'services/wms/ua_vegetationshoehen_2020' + MAP.format('c_vegetationshoehe_2020_raster', 25833)
            raw = fetch(url.format(w=w, s=s, e=w + 500, n=s + 500, size=500), f'crowns_be_{w}_{s}.png')
            file = raw.with_suffix('.tif')
            if not file.exists():
                # The picture comes with a list of its colours.
                with rasterio.open(raw) as data, rasterio.open(file, 'w', driver='GTiff', width=500, height=500, count=1, dtype='float32', crs=25833, transform=from_origin(w, s + 500, 1, 1)) as out:
                    out.write(np.array([CROWNS.get(data.colormap(1).get(i, ())[:3], 0) for i in range(256)], 'float32')[data.read(1)], 1)
            files.append(file)
    return files


def planted(tall, metres, least=2.6, room=.43):
    """Trees that fill the crowns of a wood seen from above, the highest first, each with room for its own crown, a part of its height: rows, columns and heights."""
    rows, cols = np.nonzero(tall > least)
    order = np.argsort(-(tall[rows, cols] + np.random.default_rng(5).random(len(rows)) * 3))
    free, out = np.ones(tall.shape, bool), []
    for i, j in zip(rows[order].tolist(), cols[order].tolist()):
        if free[i, j]:
            out.append((i, j, float(tall[i, j])))
            reach = max(2.2, room * tall[i, j]) / metres
            k = math.ceil(reach)
            a, b = max(0, i - k), max(0, j - k)
            y, x = np.ogrid[a:min(tall.shape[0], i + k + 1), b:min(tall.shape[1], j + k + 1)]
            free[a:i + k + 1, b:j + k + 1] &= (y - i) ** 2 + (x - j) ** 2 > reach ** 2
    return out


def listed(folder, start):
    """A file whose name goes on with the year of its flight."""
    index = fetch(folder, re.sub(r'\W', '_', folder) + '.html').read_text()
    return next(iter(re.findall(f'href="({start}[^"]*[.](?:tif|jp2))"', index)), None)


BAVARIA, SAXONY = 'https://download1.bayernwolke.de/a/', 'https://geocloud.landesvermessung.sachsen.de/public.php/dav/files/'
SWABIA, MARK = 'https://opengeodata.lgl-bw.de/data/', 'https://data.geobasis-bb.de/geobasis/daten/'
RHINE, COAST = 'https://geobasis-rlp.de/data/', 'https://www.geodaten-mv.de/dienste/'
BERLIN = 'https://gdi.berlin.de/'
WOODS = 'https://www.geoproxy.geoportal-th.de/geoproxy/services/'
LOWER = 'https://opendata.geoservices.lgln.niedersachsen.de/'
COVER = '?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID={}&FORMAT=image/tiff&SUBSET=x({{w}},{{e}})&SUBSET=y({{s}},{{n}})'
MAP = '?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS={}&STYLES=&SRS=EPSG:{}&BBOX={{w}},{{s}},{{e}},{{n}}&WIDTH={{size}}&HEIGHT={{size}}&FORMAT=image/png'

TYROL = 'https://geoservices9.civis.bz.it/geoserver/ows?service=WCS&version=2.0.1&request=GetCoverage&coverageId=p_bz-Elevation__Digital{}Model-0.5m&format=image/tiff&subset=E({{w}},{{e}})&subset=N({{s}},{{n}})'
CZECH = 'https://ags.cuzk.gov.cz/arcgis{0}?bbox={{w}},{{s}},{{e}},{{n}}&bboxSR=5514&imageSR=5514&size={1},{1}&format={2}&f=image'

NORWAY = 'https://hoydedata.no/arcgis/rest/services/{0}/ImageServer/exportImage?bbox={{w}},{{s}},{{e}},{{n}}&bboxSR=25832&imageSR=25832&size={1},{1}&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image'

def each(x, y, reach, size, odd=0):
    return sorted((e + odd, n) for e, n in tiles(x - odd * 1000, y, reach, size))


def swabia(kind, x, y, reach):
    pick = {f'_{e}_{n}_1_' for e, n in each(x, y, reach, 1)}
    return [f for e, n in each(x, y, reach, 2, 1) for f in packed(SWABIA + kind.format(f'32_{e}_{n}_2_bw.zip'), pick) if any(p in f.name for p in pick)]


def rhine(kind, start, x, y, reach, size=1):
    found = [(kind, listed(RHINE + kind, start.format(e, n))) for e, n in each(x, y, reach, size)]
    # The pictures are large, so only parts of them are read.
    return [f'/vsicurl/{RHINE}{folder}{name}' if name.endswith('.jp2') else fetch(RHINE + folder + name) for folder, name in found if name]


# Hesse packs each kind of data by municipality: its name there, and about where its castle lies, in kilometres. Add a line for a new one; the names stand at
# https://gds.hessen.de/INTERSHOP/rest/WFS/HLBG-Geodaten-Site/-/downloadcenter?path=3D-Daten and further down its links.
HESSE = {'Landkreis Kassel/Calden': (529, 5694), 'Kreisfreie Stadt Kassel/Kassel': (530, 5685), 'Landkreis Hersfeld-Rotenburg/Friedewald': (561, 5637),
         'Werra-Meißner-Kreis/Witzenhausen': (563, 5686), 'Kreisfreie Stadt Frankfurt am Main/Frankfurt_am_Main': (477, 5551),
         'Landkreis Marburg-Biedenkopf/Marburg': (484, 5628), 'Lahn-Dill-Kreis/Braunfels': (457, 5596), 'Wetteraukreis/Münzenberg': (484, 5589), 'Landkreis Waldeck-Frankenberg/Waldeck': (504, 5673)}


def hesse(kind, end, x, y, reach):
    """Tiles of 1 km out of the archive of the nearest municipality in HESSE; its address holds the day in Germany."""
    place = min(HESSE, key=lambda p: math.hypot(HESSE[p][0] - x / 1000, HESSE[p][1] - y / 1000))
    assert math.hypot(HESSE[place][0] - x / 1000, HESSE[place][1] - y / 1000) < 12, 'add the municipality to HESSE'
    day = datetime.now(ZoneInfo('Europe/Berlin')).strftime('%Y%m%d')
    # The spelling differs from district to district and between the kinds: with or without spaces around the dash, with or without umlauts.
    plain = place.translate(str.maketrans({'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss'}))
    urls = ['https://gds.hessen.de/downloadcenter/' + urllib.parse.quote(f'{day}/{kind}/{folder}/{town}{dash}{end}.zip')
            for folder in dict.fromkeys(p.split('/')[0] for p in (place, plain)) for town in dict.fromkeys(p.split('/')[1] for p in (place, plain)) for dash in ('-', ' - ')]
    # Names begin in many ways, but an archive holds one kind of file; houses lie in a single one.
    pick = [f'_32_{e}_{n}_' for e, n in each(x, y, reach, 1)] if reach else ['.gml']
    for i, url in enumerate(urls):
        try:
            # Heights come without the name of their grid, and without it newer versions of rasterio find nothing in them.
            return [seated(f, 25832) if f.suffix == '.jpg' else placed(f, 'EPSG:25832') if f.suffix == '.tif' else f for f in packed(url, pick, f'_{x:.0f}_{y:.0f}_{reach}')]
        except urllib.error.HTTPError as error:
            if error.code != 404 or i == len(urls) - 1:
                raise


def drawn_land(kind):
    """Tiles beyond the reach of Hesse's survey, made by scripts/castle_shade.py."""
    return sorted(cache.glob(f'shade_{kind}_*.tif'))


def swiss(collection, ending, x, y, reach):
    """The newest tiles of swisstopo, 1 km wide, read in parts."""
    found = []
    for e, n in each(x, y, reach, 1):
        lon, lat = Transformer.from_crs(2056, 4326, always_xy=True).transform(e * 1000 + 500, n * 1000 + 500)
        url = f'https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.{collection}/items?bbox={lon - .001},{lat - .001},{lon + .001},{lat + .001}'
        items = [i for i in json.loads(fetch(url, f'{collection}_{e}_{n}.json').read_text())['features'] if f'{e}-{n}' in i['id']]
        found += ['/vsicurl/' + a['href'] for a in max(items, key=lambda i: i['id'])['assets'].values() if ending in a['href']] if items else []
    return found


# For each state: the zone of its grid, and where its houses, ground, surface and picture lie around a place.
OFFICES = {
    'by': (25832, lambda x, y, r: [fetch(f'{BAVARIA}lod2/citygml/{e}_{n}.gml') for e, n in each(x, y, r, 2)],
           lambda x, y: [fetch(f'{BAVARIA}dgm/dgm1/{e}_{n}.tif') for e, n in each(x, y, 270, 1)],
           lambda x, y: [f'/vsicurl/{BAVARIA}dom20/DOM/32{e}_{n}_20_DOM.tif' for e, n in each(x, y, 255, 1)],
           lambda x, y: [f'/vsicurl/{BAVARIA}dop40/data/32{e}_{n}.tif' for e, n in each(x, y, 255, 1)]),
    'bw': (25832, lambda x, y, r: swabia('lod2/LoD2_{}', x, y, r), lambda x, y: swabia('dgm/dgm1_{}', x, y, 270),
           lambda x, y: swabia('dom1/dom1_{}', x, y, 255), lambda x, y: [placed(f, 25832) for f in swabia('dop20/dop20rgb_{}', x, y, 255)]),
    'rp': (25832, lambda x, y, r: [fetch(f'{RHINE}geb3dlo/current/gml/LoD2_32_{e}_{n}_2_RP.gml') for e, n in each(x, y, r, 2)],
           lambda x, y: rhine('dgm1/current/tif/', 'dgm1_32_{}_{}_', x, y, 270), lambda x, y: rhine('dom1/current/tif/', 'dom1_32_{}_{}_', x, y, 255),
           lambda x, y: rhine('dop20rgb/current/jp2/', 'dop20rgb_32_{}_{}_', x, y, 255, 2)),
    'bb': (25833, lambda x, y, r: [f for e, n in each(x, y, r, 1) for f in packed(f'{MARK}3d_gebaeude/lod2_gml/lod2_33{e}-{n}.zip', ['_geb.gml'])],
           lambda x, y: [f for e, n in each(x, y, 270, 1) for f in packed(f'{MARK}dgm/tif/dgm_33{e}-{n}.zip', ['.tif'])],
           lambda x, y: [f for e, n in each(x, y, 255, 1) for f in packed(f'{MARK}bdom/tif/bdom_33{e}-{n}.zip', ['.tif'])],
           lambda x, y: [f for e, n in each(x, y, 255, 1) for f in packed(f'{MARK}dop/rgbi_tif/dop_33{e}-{n}.zip', ['.tif'])]),
    'be': (25833, lambda x, y, r: [f for e, n in each(x, y, r, 1) for f in packed(f'{BERLIN}data/a_lod2/atom/LoD2_{e}_{n}.zip', ['.xml'])],
           lambda x, y: [f for e, n in each(x, y, 270, 2) for f in packed(f'{BERLIN}data/dgm1/atom/DGM1_{e}_{n}.zip', ['.xyz'])],
           lambda x, y: [gridded(f, 25833) for e, n in each(x, y, 255, 2) for f in packed(f'{BERLIN}data/bdom/atom/{e}_{n}.zip', ['.xyz'])],
           lambda x, y: [pictured(f'{BERLIN}services/wms/dop_2025_fruehjahr' + MAP.format('dop_2025', 25833), 'dop_be', x, y, 25833)]),
    'sn': (25833, lambda x, y, r: [f for e, n in each(x, y, r, 2) for f in packed(f'{SAXONY}AyJqXpJAZJXomCb/lod2_33{e}_{n}_2_sn_citygml.zip', ['.gml'])],
           lambda x, y: [f for e, n in each(x, y, 270, 2) for f in packed(f'{SAXONY}JCcXyifaNdLDnxZ/dgm1_33{e}_{n}_2_sn_tiff.zip', ['.tif'])],
           lambda x, y: [f for e, n in each(x, y, 255, 2) for f in packed(f'{SAXONY}S6wwnFwX7882sZm/dom1_33{e}_{n}_2_sn_tiff.zip', ['.tif'])],
           lambda x, y: [pictured('https://geodienste.sachsen.de/wms_geosn_dop-rgb/guest' + MAP.format('sn_dop_020', 25833), 'dop_sn', x, y, 25833)]),
    'he': (25832, lambda x, y, r: hesse('3D-Daten/3D-Gebäudemodelle/3D-Gebäudemodelle LoD2', 'LoD2', x, y, 0),
           lambda x, y: hesse('3D-Daten/Digitales Geländemodell (DGM1)', 'DGM1', x, y, 270),
           lambda x, y: hesse('3D-Daten/Digitales Oberflächenmodell (DOM1)', 'DOM1', x, y, 255),
           lambda x, y: hesse('Luftbildinformationen/Digitale Orthophotos DOP20', 'DOP20', x, y, 255)),
    # Thuringia along the border: Hesse's tiles as far as they reach, beyond them scripts/castle_shade.py. The state's own downloads did not answer in December 2026.
    'thhe': (25832, lambda x, y, r: [], lambda x, y: drawn_land('ground') + hesse('3D-Daten/Digitales Geländemodell (DGM1)', 'DGM1', x, y, 270),
           lambda x, y: drawn_land('surface') + hesse('3D-Daten/Digitales Oberflächenmodell (DOM1)', 'DOM1', x, y, 255),
           lambda x, y: [pictured(WOODS + 'DOP' + MAP.format('th_dop', 25832), 'dop_th', x, y, 25832)]),
    'mv': (25833, lambda x, y, r: [f for e, n in each(x, y, r, 2) for f in packed(f'{COAST}gebaeude_download?index=0&dataset=8397b554-5cb9-4274-8be8-c20490d9a6e8&file=lod2_33_{e}_{n}_2_gml.zip', ['.gml', '.xml'])],
           lambda x, y, r=265: [window(COAST + 'dgm_wcs' + COVER.format('mv_dgm'), 'dgm_mv', x, y, r)], lambda x, y, r=265: [window(COAST + 'ndom_wcs' + COVER.format('mv_ndom'), 'ndom_mv', x, y, r)],
           lambda x, y, r=265: [pictured(COAST + 'adv_dop' + MAP.format('mv_dop', 25833), 'dop_mv', x, y, 25833, r, r * 5 if r < 300 else r * 3)]),
    'ni': (25832, lambda x, y, r: [fetch(f'https://lod2.opengeodata.lgln.niedersachsen.de/LoD2_32_{e}_{n}_1_ni.gml') for e, n in each(x, y, r, 1)],
           lambda x, y: [window(LOWER + 'dgm_wcs' + COVER.format('ni_dgm1'), 'dgm_ni', x, y)], lambda x, y: [window(LOWER + 'dom_wcs' + COVER.format('ni_dom1'), 'dom_ni', x, y)],
           lambda x, y: [pictured(LOWER + 'dop_wcs' + COVER.format('ni_dop').replace('tiff', 'jpeg'), 'dop_ni', x, y, 25832, size=2650)]),
    # Norway: laser survey, ground and surface; the castles are drawn by hand.
    'no': (25832, lambda x, y, r: [], lambda x, y: [placed(window(NORWAY.format('DTM', 1060), 'dtm_no', x, y), 25832)],
           lambda x, y: [placed(window(NORWAY.format('DOM', 1060), 'dom_no', x, y), 25832)], lambda x, y: []),
    # Czechia (its grid is turned by up to 8 degrees, hence 300 m): the land, and a surface model of half a metre, after which castles are drawn by hand.
    'cz': (5514, lambda x, y, r: [], lambda x, y: [placed(window(CZECH.format('2/rest/services/dmr5g/ImageServer/exportImage', 600, 'tiff&pixelType=F32'), 'dmr_cz', x, y, 300), 5514)],
           lambda x, y: [placed(window(CZECH.format('2/rest/services/dmp/ImageServer/exportImage', 1200, 'tiff&pixelType=F32'), 'dmp_cz', x, y, 300), 5514)],
           lambda x, y: [pictured(CZECH.format('1/rest/services/ORTOFOTO/MapServer/export', 1500, 'png24'), 'dop_cz', x, y, 5514, 300, 1500)]),
    # Austria: the land and a surface model of one metre. There is no picture, so ways come from the map.
    'at': (3035, lambda x, y, r: [], lambda x, y: [austria('DTM', x, y)], lambda x, y: [austria('DSM', x, y)], lambda x, y: []),
    # South Tyrol: the land and a surface model of half a metre, both CC0. There is no picture, so ways come from the map.
    'bz': (25832, lambda x, y, r: [], lambda x, y: [window(TYROL.format('Terrain'), 'dtm_bz', x, y)], lambda x, y: [window(TYROL.format('Elevation'), 'dsm_bz', x, y)], lambda x, y: []),
    # Switzerland: the land only. Its measured roofs come as a geodatabase; the castle is drawn by hand after them.
    'ch': (2056, lambda x, y, r: [], lambda x, y: swiss('swissalti3d', '_0.5_2056_5728.tif', x, y, 270), lambda x, y: swiss('swisssurface3d-raster', '.tif', x, y, 255),
           lambda x, y: swiss('swissimage-dop10', '_0.1_2056.tif', x, y, 255)),
}


def tiles(x, y, reach, size):
    """Numbers of the tiles, in kilometres, that touch a square around a place."""
    return {(int((x + a) // (size * 1000)) * size, int((y + b) // (size * 1000)) * size) for a in (-reach, reach) for b in (-reach, reach)}


def members(file):
    """The buildings of a file one after the other, so that a whole city fits into memory."""
    for _, one in etree.iterparse(str(file), tag='{*}cityObjectMember', huge_tree=True):
        yield one
        one.clear()
        while one.getprevious() is not None:
            del one.getparent()[0]


def buildings(files, x, y, reach):
    """Closed bodies near a place: [(kind, [rings of (east, north, height)])]."""
    out = []
    for file in files:
        for body in (b for one in members(file) for b in one.iter('{*}Building', '{*}BuildingPart')):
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


def above(files, zone, here, bands, how, half=250):
    """A picture of the land around, 1250 x 1250 squares of 40 cm, or wider ones to reach `half` metres, from the tiles there."""
    out = np.full((len(bands), 1250, 1250), np.nan, 'float32')
    for file in files:
        part = np.full_like(out, np.nan)
        with rasterio.open(file, **({'overview_level': 0} if str(file).endswith('.jp2') else {})) as data:
            reproject(rasterio.band(data, bands), part, src_crs=zone, dst_transform=from_origin(-half, half, half / 625, half / 625), dst_crs=here, dst_nodata=np.nan, resampling=how)
        out = np.where(np.isfinite(part), part, out)
    return out


def around(name, office, lon, lat, x, y, feet, close, reach):
    """Ways, waters, trees and the colours of the roofs within the close grid. feet: outlines of each building."""
    frame_ = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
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

    # Without measured houses, their outlines come from the map; those beyond the castle are kept with their height.
    town = [] if feet else [make_valid(shape) for _, shape in read('building') if 'Polygon' in shape.geom_type and shape.intersects(frame)]
    houses = unary_union([f for each in feet for f in each] + town)
    closed = houses.buffer(4, join_style='mitre').buffer(-4, join_style='mitre')
    closed = unary_union([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 7000]) for p in getattr(closed, 'geoms', [closed]) if p.geom_type == 'Polygon'])
    waters = []
    for row, shape in read('water'):
        if 'Polygon' in shape.geom_type and row['subtype'] != 'human_made' or row['class'] == 'reflecting_pool':
            waters.append(make_valid(shape).buffer(0))
        elif 'Line' in shape.geom_type and row['subtype'] in ('stream', 'canal') and row['class'] != 'drain' and not (row.get('level') or 0) < 0:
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
    zone, _, _, top, picture = OFFICES[office]
    pictures = picture(x, y)
    # Without a picture everything counts as shadow, where the map decides.
    colour = above(pictures, zone, frame_, [1, 2, 3], Resampling.bilinear) if pictures else np.full((3, 1250, 1250), 60, 'float32')
    high = above(top(x, y), zone, frame_, [1], Resampling.max)[0]
    if office != 'mv':
        high -= ndimage.map_coordinates(close, np.mgrid[:1250, :1250] * .16, order=1, mode='nearest')
    for shape in town:
        tall = np.nanmedian(high[drawn([shape])]) if shape.area > 12 and math.hypot(shape.centroid.x, shape.centroid.y) > reach else 0
        if tall > 2:
            area(10 + round(float(tall)), shape)
    house = drawn([houses.buffer(1.6)])
    # Trees: tops of what stands higher than 3 m beside the buildings, one every six metres.
    leafy = np.where(house | ~np.isfinite(high) | (high > 45), 0, high)
    if office == 'be':
        # The bare branches only tell the crowns of one class apart.
        crown = above(crowns(x, y, 255, 255), zone, frame_, [1], Resampling.bilinear)[0]
        leafy = np.where(house | ~(crown > 2.5), 0, crown * .85 + leafy * .15)
    else:
        leafy = np.where(colour[1] * 1.02 >= colour[0], leafy, 0)
    smooth = ndimage.gaussian_filter(leafy, 3)
    tops = np.argwhere((smooth == ndimage.maximum_filter(smooth, 15)) & (smooth > 2.4))
    if len(tops) > 1500:
        far = np.hypot(tops[:, 0] - 625, tops[:, 1] - 625) / 625
        tops = tops[np.argsort(far + np.random.default_rng(5).random(len(tops)) * .9)[:1500]]
    trees = [(round(j * 4 - 2500), round(i * 4 - 2500), round(min(30, max(3.5, smooth[i, j] * 1.15)) * 10)) for i, j in tops]
    if reach > 325:
        trees += beyond(office, x, y, frame_, houses)
    if office == 'be':
        trees = [(round(j * 4 - 2500), round(i * 4 - 2500), round(max(3.5, tall) * 10)) for i, j, tall in planted(ndimage.gaussian_filter(leafy, 2), .4, 4.5)]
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
    if reach > 325:
        colour = above(picture(x, y, WIDE), zone, frame_, [1, 2, 3], Resampling.bilinear, 650)
        grid = from_origin(-650, 650, 1.04, 1.04)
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


WIDE = 670


def beyond(office, x, y, here, houses):
    """Trees between the close grid and 650 m, the tops of green things higher than 3 m beside the buildings."""
    zone, _, _, top, picture = OFFICES[office]
    colour = above(picture(x, y, WIDE), zone, here, [1, 2, 3], Resampling.bilinear, 650)
    high = above(top(x, y, WIDE), zone, here, [1], Resampling.max, 650)[0]
    house = rasterize([houses.buffer(2)], high.shape, transform=from_origin(-650, 650, 1.04, 1.04)).astype(bool)
    leafy = np.where(house | ~np.isfinite(high) | (high > 45) | (colour[1] * 1.02 < colour[0]), 0, high)
    smooth = ndimage.gaussian_filter(leafy, 1.4)
    tops = [(j * 1.04 - 650, i * 1.04 - 650, smooth[i, j]) for i, j in np.argwhere((smooth == ndimage.maximum_filter(smooth, 7)) & (smooth > 2.8))]
    # The highest, at least 10 m apart: a wood stays a wood with fewer trees.
    kept = []
    for a, b, h in sorted(tops, key=lambda t: -t[2]):
        if len(kept) < 650 and max(abs(a), abs(b)) > 247 and all(math.hypot(a - c, b - d) > 10 for c, d, _ in kept):
            kept.append((a, b, h))
    return [(round(a * 10), round(b * 10), round(min(30, max(3.5, h * 1.15)) * 10)) for a, b, h in kept]


def absent(name, x, y, zone, ground, top, reach, feet):
    """Buildings of the map that the survey of a town lacks, as plain bodies: a saddle roof where the heights above ground show one, else a flat top."""
    known, out = unary_union(feet).buffer(.3), []
    to_zone = Transformer.from_crs(4326, zone, always_xy=True)
    with rasterio.open(top) as data, rasterio.open(ground) as soil:
        high, low = (d.read(1, masked=True).astype(float).filled(np.nan) for d in (data, soil))

        def value(band, tile, points):
            col, row = ~tile.transform * np.asarray(points, float).T
            return band[row.astype(int).clip(0, band.shape[0] - 1), col.astype(int).clip(0, band.shape[1] - 1)]
        for row in parquet.read_table(Path(os.environ['CASTLE_AROUND']) / f'{name}_building.parquet').to_pylist():
            shape = make_valid(transform(to_zone.transform, shapely.from_wkb(row['geometry'])))
            place = shape.centroid
            if shape.geom_type != 'Polygon' or shape.area < 30 or math.hypot(place.x - x, place.y - y) > reach or shape.difference(known).area < .5 * shape.area:
                continue
            block = shape.minimum_rotated_rectangle
            corner = np.array(block.exterior.coords)[:4]
            a, b = corner[1] - corner[0], corner[3] - corner[0]
            u, v = np.meshgrid((np.arange(24) + .5) / 24, (np.arange(24) + .5) / 24)
            heights = value(high, data, corner[0] + u.reshape(-1, 1) * a + v.reshape(-1, 1) * b).reshape(24, 24)
            foot = float(np.nanmedian(value(low, soil, corner)))
            best = None
            for turned in (False, True):
                line = np.nanmedian(heights if turned else heights.T, axis=1)
                eaves, ridge = float(np.mean([line[2], line[-3]])), float(np.mean(line[10:14]))
                if best is None or ridge - eaves > best[1] - best[0]:
                    best = eaves, ridge, turned
            eaves, ridge, turned = best
            level = float(np.nanmedian(heights))
            if not level > 2.2 and not ridge > 2.8:
                continue
            if shape.area > .8 * block.area and ridge - eaves > 1.5 and eaves > 1.5:
                o, long, across = (corner[0], a, b) if turned else (corner[0], b, a)
                at = lambda s, t, h: (*(o + s * long + t * across), foot + h)
                p, q = [at(0, 0, eaves), at(1, 0, eaves), at(1, 1, eaves), at(0, 1, eaves)], [at(0, .5, ridge), at(1, .5, ridge)]
                faces = [(0, [p[0], p[1], q[1], q[0]]), (0, [p[2], p[3], q[0], q[1]]), (1, [at(0, 0, 0), at(1, 0, 0), p[1], p[0]]), (1, [at(1, 0, 0), at(1, 1, 0), p[2], q[1], p[1]]),
                         (1, [at(1, 1, 0), at(0, 1, 0), p[3], p[2]]), (1, [at(0, 1, 0), at(0, 0, 0), p[0], q[0], p[3]]), (2, [at(0, 0, 0), at(0, 1, 0), at(1, 1, 0), at(1, 0, 0)])]
                if long[0] * across[1] - long[1] * across[0] < 0:
                    faces = [(kind, ring[::-1]) for kind, ring in faces]
            else:
                ring = list(shapely.geometry.polygon.orient(shape.simplify(.4)).exterior.coords)[:-1]
                up = lambda ring, h: [(px, py, foot + h) for px, py in ring]
                faces = [(0, up(ring, level)), *((1, [*up([p, q], 0), *up([q, p], level)]) for p, q in zip(ring, ring[1:] + ring[:1])), (2, up(ring[::-1], 0))]
            out.append([(kind, [ring]) for kind, ring in faces])
    return out


def main(names):
    for name in names:
        text = (root / f'src/castles/{name}.js').read_text()
        lon, lat = (float(v) for v in re.search(r'spot:\[([-\d.]+),([-\d.]+)\]', text).groups())
        zero = float(re.search(r'zero:([-\d.]+)', text)[1])
        reach = float(re.search(r'survey:([\d.]+)', text)[1])
        here = f'+proj=aeqd +lat_0={lat} +lon_0={lon} +units=m +datum=WGS84'
        office = (re.search(r"office:'(\w+)'", text) or [0, 'by'])[1]
        zone, houses, land = OFFICES[office][:3]
        x, y = Transformer.from_crs(4326, zone, always_xy=True).transform(lon, lat)
        local, grid = Transformer.from_crs(zone, here, always_xy=True), Transformer.from_crs(here, zone, always_xy=True)
        # The ground, from the terrain model without houses and trees.
        side = (np.arange(CLOSE) - (CLOSE - 1) / 2) * STEP
        east, south = np.meshgrid(side, side)
        gx, gy = grid.transform(east, -south)
        close = np.full(gx.shape, np.nan)
        for file in land(x, y):
            with rasterio.open(file) as data:
                band = data.read(1, masked=True).astype(float).filled(np.nan)
                col, row = ~data.transform * (gx, gy)
                col, row = np.floor(col).astype(int), np.floor(row).astype(int)
                good = (col >= 0) & (row >= 0) & (col < data.width) & (row < data.height)
                close[good] = band[row[good], col[good]]
        assert np.isfinite(close).all(), 'the terrain model leaves holes'
        out = list(np.diff(np.round(close.ravel() * 10).astype(int), prepend=0))
        found = buildings(houses(x, y, reach + 60), x, y, reach)
        # Long walls of a town may leave the space that the numbers cover.
        wide = reach > 325
        found = [faces for faces in found if all(math.hypot(p[0] - x, p[1] - y) < (650 if wide else 325) for _, rings in faces for p in rings[0])]
        # A few buildings of Ulm carry heights above the ground instead of above the sea.
        found = [faces for faces in found if all(abs(p[2] - zero) < 320 for _, rings in faces for p in rings[0])]
        if wide:
            # Some buildings stand in the survey twice, as a whole and as parts: the later one goes.
            single, plans = [], []
            for faces in found:
                shape = unary_union([make_valid(Polygon([p[:2] for p in rings[0]])) for kind, rings in faces if kind == 2 and len(rings[0]) > 2])
                if not any(shape.intersects(other) and shape.intersection(other).area > .9 * max(shape.area, other.area) for other in plans):
                    single.append(faces)
                    plans.append(shape)
            found = single
            found += absent(name, x, y, zone, land(x, y, 760)[0], OFFICES[office][3](x, y, WIDE)[0], reach, [make_valid(Polygon([p[:2] for p in rings[0]])) for faces in found for kind, rings in faces if kind == 2 and len(rings[0]) > 2])
        out.append(-len(found) if wide else len(found))
        fine = 50 if wide else 100
        for faces in found:
            points, body = {}, []
            for kind, rings in faces:
                body += [kind, len(rings)]
                for ring in rings:
                    numbers = []
                    for px, py, pz in ring:
                        a, b = local.transform(px, py)
                        numbers.append(points.setdefault((round(a * fine), round(-b * fine), round((pz - zero) * fine)), len(points)))
                    body += [len(ring), *numbers]
            out += [len(points), len(faces), *(v for p in points for v in p), *body]
        feet = [[make_valid(Polygon([local.transform(*p[:2]) for p in rings[0]])) for kind, rings in faces if kind == 2 and len(rings[0]) > 2] for faces in found]
        out += around(name, office, lon, lat, x, y, feet, close, reach)
        if wide:
            side = (np.arange(OUTER) - (OUTER - 1) / 2) * SPREAD
            east, south = np.meshgrid(side, side)
            gx, gy = grid.transform(east, -south)
            outer = np.zeros(gx.shape)
            for tile in land(x, y, 760):
                with rasterio.open(tile) as data:
                    col, row = ~data.transform * (gx, gy)
                    band = data.read(1, masked=True).astype(float).filled(zero)
                    outer = ndimage.map_coordinates(ndimage.uniform_filter(band, 5), [row - .5, col - .5], order=1, mode='nearest')
            out += list(np.diff(np.round(outer.ravel() * 10).astype(int), prepend=0))
        file = root / f'public/castles/{name}.dem'
        base = np.fromfile(file, '<i2')[:HEAD]
        assert max(map(abs, out)) < 32768, 'too far from the middle'
        np.concatenate([base, np.array(out, '<i2')]).astype('<i2').tofile(file)
        print(name, len(found), 'buildings', file.stat().st_size // 1024, 'KB', 'ground in the middle', close[CLOSE // 2, CLOSE // 2])


if __name__ == '__main__':
    main(sys.argv[1:])
