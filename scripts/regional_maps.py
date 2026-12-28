"""Builds the landscapes in public/regional: old maps laid on real terrain, with a satellite picture of today.

    python3 scripts/regional_maps.py CACHE [REGION ...] [--only SHEET]

CACHE is a folder for the downloads. Needs rasterio, numpy, scipy, pyproj, opencv-python-headless and Pillow 11.3 or later.
Sources and licences are in docs/regional-maps.md. Texts and names are in src/regions.js.
"""
import io
import math
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import rasterio
from PIL import Image
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject, transform
from scipy.interpolate import RBFInterpolator

USGS = 'https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/'
LOC = 'https://tile.loc.gov/image-services/iiif/service:gmd:'
S2 = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'
CASSINI = 'AN-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI'
STAFF = 'GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40'
FIFTIES = 'GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950'
OUT = Path(__file__).parents[1] / 'public/regional'


def usgs(*quads):
    """Survey sheets with their printed frame in NAD27: file, west, south, east, north."""
    return 'usgs', quads


def ign(layer, zoom):
    return 'ign', (layer, zoom)


def scan(path, points, outline=None, smoothing=0):
    """A scan without coordinates. points: x, y in the picture, then longitude and latitude. path: a full address, or one at the Library of Congress."""
    return 'scan', [(path, points, outline, smoothing)]


def pages(*scans):
    """Neighbouring pages or sheets, each with its own points. Later ones fill what earlier ones leave empty."""
    return 'scan', [part for _, parts in scans for part in parts]


def gridded(path, corners, scale=1, outline=None):
    """An Egyptian survey sheet with a printed km grid. corners: x, y in the picture at half size, then km in the Red Belt grid."""
    from pyproj import Transformer
    lonlat = Transformer.from_crs('EPSG:22992', 'EPSG:4326', always_xy=True).transform
    (x0, y0, e0, n0), (x1, y1, e1, _), (x2, y2, _, n1), (x3, y3, _, _) = corners
    points = []
    for i in range(5):
        for j in range(5):
            u, v = i / 4, j / 4
            mix = lambda a, b, c, d: (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
            points.append((mix(x0, x1, x2, x3) * scale, mix(y0, y1, y2, y3) * scale, *lonlat((e0 + (e1 - e0) * u) * 1000, (n0 + (n1 - n0) * v) * 1000)))
    size = 'pct:50' if scale == 1 else 'full'
    return scan(f'{path}/full/{size}/0/default.jpg', points, outline or [(x * scale, y * scale) for x, y in ((x0, y0), (x1, y1), (x3, y3), (x2, y2))])


def book(name, number, points, outline=None, smoothing=0):
    """A page of a book at the Internet Archive. number: the one in the name of its picture."""
    return scan(f'https://iiif.archive.org/image/iiif/3/{name}%2F{name}_jp2.zip%2F{name}_jp2%2F{name}_{number:04}.jp2/full/max/0/default.jpg', points, outline, smoothing)


def wms(url, layer):
    return 'wms', (url, layer)


# box: west, south, east, north. sheets: source and longest side in pixels.
REGIONS = {
    'canyon': dict(box=(-112.25, 36.0, -112.0, 36.25), dem='int16', tiles=['12/S/UF/2023/9/S2A_12SUF_20230924_0_L2A', '12/S/UE/2023/9/S2A_12SUE_20230924_0_L2A', '12/S/VF/2023/9/S2A_12SVF_20230924_0_L2A', '12/S/VE/2023/9/S2A_12SVE_20230924_0_L2A'], sheets={
        '1886': (usgs(('AZ/AZ_Kaibab_315511_1886_250000_geo.tif', -113, 36, -112, 37)), 1700),
        '1903': (usgs(('AZ/AZ_Bright Angel_314251_1903_48000_geo.tif', -112.25, 36, -112, 36.25)), 3000),
        '1962': (usgs(('AZ/AZ_Bright Angel_314414_1962_62500_geo.tif', -112.25, 36, -112, 36.25)), 2600)}),
    'helens': dict(box=(-122.25, 46.125, -122.05, 46.32), dem='int16', tiles=['10/T/ES/2024/7/S2B_10TES_20240710_0_L2A'], sheets={
        '1919': (usgs(('WA/WA_Mt St Helens_242695_1919_125000_geo.tif', -122.5, 46, -122, 46.5)), 2000),
        '1958': (usgs(('WA/WA_Mt St Helens_242704_1958_62500_geo.tif', -122.25, 46, -122, 46.25), ('WA/WA_Spirit Lake_243906_1957_62500_geo.tif', -122.25, 46.25, -122, 46.5)), 2600),
        '1983': (usgs(('WA/WA_Mount St Helens_242548_1983_24000_geo.tif', -122.25, 46.125, -122.125, 46.25), ('WA/WA_Smith Creek Butte_243794_1983_24000_geo.tif', -122.125, 46.125, -122, 46.25),
                       ('WA/WA_Spirit Lake West_243903_1984_24000_geo.tif', -122.25, 46.25, -122.125, 46.375), ('WA/WA_Spirit Lake East_243899_1984_24000_geo.tif', -122.125, 46.25, -122, 46.375)), 3000)}),
    'francisco': dict(box=(-122.5, 37.75, -122.37, 37.86), dem='float32', tiles=['10/S/EG/2024/7/S2A_10SEG_20240702_0_L2A', '10/S/EH/2024/7/S2A_10SEH_20240702_0_L2A'], sheets={
        '1895': (usgs(('CA/CA_San Francisco_298889_1895_62500_geo.tif', -122.5, 37.75, -122.25, 38)), 2200),
        '1915': (usgs(('CA/CA_San Francisco_298896_1915_62500_geo.tif', -122.5, 37.75, -122.25, 38)), 2200)}),
    'newyork': dict(box=(-74.022, 40.695, -73.965, 40.742), dem='float32', tiles=['18/T/WL/2025/8/S2C_18TWL_20250822_0_L2A'], sheets={
        '1897': (usgs(('NY/NY_Brooklyn_123118_1897_62500_geo.tif', -74, 40.5, -73.75, 40.75)), 1400),
        '1956': (usgs(('NJ/NJ_Jersey City_254500_1955_24000_geo.tif', -74.125, 40.625, -74, 40.75), ('NY/NY_Brooklyn_123127_1956_24000_geo.tif', -74, 40.625, -73.875, 40.75)), 2800)}),
    'montblanc': dict(box=(6.82, 45.79, 7.0, 45.96), dem='int16', tiles=['32/T/LR/2023/9/S2A_32TLR_20230926_0_L2A'], sheets={
        '1866': (ign(STAFF, 15), 3000), '1950': (ign(FIFTIES, 15), 3000)}),
    'saintmichel': dict(box=(-1.6, 48.59, -1.42, 48.69), dem='float32', tiles=['30/U/XU/2023/9/S2A_30UXU_20230915_0_L2A'], sheets={
        'cassini': (ign(CASSINI, 14), 2600), '1866': (ign(STAFF, 15), 2800), '1950': (ign(FIFTIES, 15), 2800)}),
    'paris': dict(box=(2.23, 48.81, 2.45, 48.91), dem='float32', tiles=['31/U/DQ/2023/9/S2B_31UDQ_20230907_0_L2A'], sheets={
        'cassini': (ign(CASSINI, 14), 2800), '1824': (ign('GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR10', 15), 2800), '1950': (ign(FIFTIES, 15), 2800)}),
}

# Two sheets fitted by hand. The chart of 1859 has a printed net of lines two minutes apart, tied to Fort Point light,
# because the longitudes of the time are off. The plan of New York follows churches, forts and crossroads that still exist.
REGIONS['francisco']['sheets']['1859'] = (scan('gmd436:g4362:g4362s:ct001224/full/6000,/0/default.jpg', [
    (900 + 2 * x, 2 * y, -122.4771 + (x - 828) / 172.4 / 30, 37.8106 - (y - 925 + (828 - x) * .0025) / 214.6 / 30)
    for x in (449, 792, 1138, 1483) for y in (347, 774, 1100)]), 2600)
REGIONS['newyork']['sheets']['1775'] = (scan('gmd380:g3804:g3804n:ar110600/full/5000,/0/default.jpg', [
    (925, 4420, -74.0121, 40.7081), (1667, 4262, -74.0087, 40.7113), (305, 4788, -74.0137, 40.7040), (1005, 4642, -74.0103, 40.7073),
    (983, 5108, -74.0091, 40.7049), (2067, 4375, -74.0050, 40.7126), (2856, 4778, -73.9975, 40.7135), (3667, 4311, -73.9949, 40.7183),
    (4300, 5200, -73.9835, 40.7150), (4800, 6400, -73.9785, 40.7108), (4978, 3133, -73.9912, 40.7291), (4580, 1100, -74.0018, 40.7384), (3570, 1170, -74.0075, 40.7328)],
    outline=[(75, 610), (4985, 610), (4985, 6400), (75, 6400)], smoothing=.02), 2800)

# Egypt. The grid printed on the survey sheets is the Red Belt of the Egyptian survey.
EGYPT = 'gmd8m:g8300m:g8300m:gct00107:cs00000'
REGIONS['giza'] = dict(box=(31.08, 29.83, 31.29, 30.03), dem='int16', tiles=['36/R/UU/2024/8/S2A_36RUU_20240815_0_L2A'], sheets={
    '1927': (pages(gridded(EGYPT + '4', [(334.6, 358.4, 611, 832), (3669.5, 358.4, 639, 832), (334.6, 3458, 611, 806), (3669.5, 3462.8, 639, 806)]),
                   gridded(EGYPT + '1', [(408.5, 318.7, 611, 810), (4108.7, 318.7, 642, 810), (401.4, 3543.6, 611, 783), (4101.7, 3543.6, 642, 783)])), 2800)})
REGIONS['cairo'] = dict(box=(31.2, 30.0, 31.3, 30.09), dem='float32', tiles=['36/R/UU/2024/8/S2A_36RUU_20240815_0_L2A'], sheets={
    '1928': (gridded(EGYPT + '2', [(239, 291.7, 635, 832), (3576.9, 282.7, 663, 832), (239, 3395.3, 635, 806), (3576.9, 3390.7, 663, 806)], 2), 2300),
    # Its km lines have no numbers; their place was read from bridges and mosques on the sheet of 1928.
    '1920': (gridded('gmd8:g8304:g8304c:ct002478', [(1051, 1096, 635.272, 817.89), (4710, 1096, 642.277, 817.89), (1051, 4760, 635.272, 810.876), (4710, 4760, 642.277, 810.876)],
                     outline=[(530, 585), (5560, 585), (5560, 2375), (4270, 4570), (4270, 5215), (530, 5215)]), 3000)})
REGIONS['aswan'] = dict(box=(32.82, 23.95, 32.96, 24.12), dem='int16', tiles=['36/Q/VM/2024/2/S2A_36QVM_20240204_0_L2A'], sheets={
    '1940': (gridded('gmdsetmaps:20:09:58:03:16:2009580316:cs000025r', [(522.6, 299.1, 780, 160), (4049.8, 300.8, 840, 160), (522.6, 2665.2, 780, 120), (4053.2, 2665.2, 840, 120)], 2), 2200)})
REGIONS['alexandria'] = dict(box=(29.85, 31.16, 29.94, 31.225), dem='float32', tiles=['35/R/QQ/2023/9/S2A_35RQQ_20230923_0_L2A'], sheets={
    '1908': (book('egyptsudanhandbo00karl', 199, [(1046, 53, 29.88546, 31.21402), (1951, 196, 29.90791, 31.20994), (1848, 64, 29.90436, 31.21343), (1666, 663, 29.9005, 31.20097), (1336, 1907, 29.89251, 31.1747), (2309, 1440, 29.91744, 31.18444), (2664, 1199, 29.92538, 31.19078), (1493, 1580, 29.8964, 31.1825)],
                 outline=[(75, 75), (2680, 75), (2680, 1935), (75, 1935)], smoothing=.002), 2700)})
REGIONS['thebes'] = dict(box=(32.583, 25.707, 32.642, 25.758), dem='int16', tiles=['36/R/VP/2024/6/S2A_36RVP_20240603_0_L2A'], sheets={
    '1908': (pages(book('egyptsudanhandbo00karl', 544, [(718, 3089, 32.60065, 25.71976), (1588, 2159, 32.60206, 25.72894), (2381, 2897, 32.61001, 25.72818), (1809, 3691, 32.61049, 25.7206), (520, 1659, 32.593, 25.72745), (2248, 208, 32.5978, 25.74352), (2392, 760, 32.6013, 25.7403), (2371, 683, 32.60107, 25.7408), (2007, 1209, 32.5999, 25.73645), (1607, 77, 32.5921, 25.7415)],
                       outline=[(1225, 85), (2455, 85), (2455, 3700), (90, 3700), (90, 1445), (1225, 1445)], smoothing=.002),
                  book('egyptsudanhandbo00karl', 545, [(171, 1712, 32.60854, 25.73685), (132, 2804, 32.61046, 25.72994), (1873, 3580, 32.62801, 25.7328), (1533, 970, 32.61355, 25.74743), (834, 310, 32.6056, 25.74757), (1669, 2542, 32.62225, 25.73804), (2251, 2523, 32.6251, 25.7415), (1785, 1358, 32.61685, 25.74609), (1679, 1552, 32.61775, 25.74447), (2018, 1698, 32.62045, 25.74447)],
                       outline=[(45, 85), (2415, 85), (2415, 3710), (45, 3710)], smoothing=.002)), 2800)})
# Humboldt.
REGIONS['mexico'] = dict(box=(-99.36, 19.02, -98.74, 19.95), dem='int16', tiles=['14/Q/MG/2024/2/S2A_14QMG_20240220_0_L2A', '14/Q/MH/2024/2/S2A_14QMH_20240220_0_L2A', '14/Q/NG/2024/2/S2A_14QNG_20240220_0_L2A', '14/Q/NH/2024/2/S2A_14QNH_20240220_0_L2A'], sheets={
    '1807': (book('cihm_18548', 16, [(1322, 1715, -99.1332, 19.4326), (1379, 697, -99.099, 19.797), (1959, 1479, -98.882, 19.514), (1911, 2336, -98.897, 19.262), (1825, 2318, -98.94, 19.275), (1095, 1616, -99.188, 19.459), (1075, 604, -99.203, 19.833), (1515, 1300, -99.05, 19.601), (2152, 1004, -98.8667, 19.685), (2325, 973, -98.756, 19.697), (1706, 1688, -98.954, 19.437), (1745, 1959, -98.976, 19.3585), (2009, 2125, -98.884, 19.3129), (1300, 3206, -99.234, 18.921), (1745, 3367, -99.0675, 18.885), (1682, 3242, -99.0998, 18.985), (643, 188, -99.341, 20.054), (1818, 911, -98.968, 19.713), (1322, 1041, -99.128, 19.686), (2379, 854, -98.667, 19.915), (1934, 2652, -98.858, 19.157), (1486, 1027, -99.053, 19.688)],
                 outline=[(210, 140), (2560, 140), (2560, 3390), (210, 3390)], smoothing=.01), 2800)})
REGIONS['caura'] = dict(box=(-65.2, 5.75, -63.9, 7.75), dem='int16', tiles=['20/N/KM/2023/9/S2A_20NKM_20230928_0_L2A', '20/N/KN/2023/9/S2A_20NKN_20230928_0_L2A', '20/N/KP/2024/1/S2A_20NKP_20240129_0_L2A', '20/N/KP/2022/2/S2B_20NKP_20220210_0_L2A', '20/N/LM/2023/9/S2A_20NLM_20230928_0_L2A', '20/N/LN/2023/9/S2A_20NLN_20230928_0_L2A', '20/N/LP/2023/9/S2B_20NLP_20230913_0_L2A', '20/N/MM/2024/3/S2A_20NMM_20240326_0_L2A', '20/N/MN/2024/3/S2A_20NMN_20240326_0_L2A', '20/N/MP/2024/3/S2A_20NMP_20240326_0_L2A'], sheets={
    # Tied at the mouth, the Nichare, the Pará falls and the Erebato, with helping points east and west of the first and last at the map's own scale.
    'draft': (scan('https://iiif.archive.org/image/iiif/3/jbc.bj.uj.edu.pl.NDIGORP017104_063_02987714%2FNDIGORP017104_063_02987714_jp2.zip%2FNDIGORP017104_063_02987714_jp2%2FNDIGORP017104_063_02987714_0000.jp2/full/max/0/default.jpg', [(1417, 830, -64.911, 7.627), (2486, 2263, -64.822, 6.566), (2702, 2498, -64.511, 6.318), (2741, 2819, -64.42, 5.935), (697, 830, -65.361, 7.627), (2377, 830, -64.311, 7.627), (2021, 2819, -64.87, 5.935), (3701, 2819, -63.82, 5.935)],
                   outline=[(400, 290), (4070, 290), (4080, 4540), (420, 4590)]), 2400),
    '1813': (scan('https://iiif.archive.org/image/iiif/3/jbc.bj.uj.edu.pl.NDIGORP017104_064_02987722%2FNDIGORP017104_064_02987722_jp2.zip%2FNDIGORP017104_064_02987722_jp2%2FNDIGORP017104_064_02987722_0000.jp2/full/max/0/default.jpg', [(987, 830, -64.911, 7.627), (1507, 2408, -64.822, 6.566), (2280, 2898, -64.511, 6.318), (2494, 3191, -64.42, 5.935), (128, 830, -65.361, 7.627), (2132, 830, -64.311, 7.627), (1635, 3191, -64.87, 5.935), (3639, 3191, -63.82, 5.935)],
                  outline=[(480, 350), (4060, 330), (4120, 5060), (560, 5130)]), 2400)})
REGIONS['quito'] = dict(box=(-78.53, -.24, -78.494, -.203), dem='int16', tiles=['17/M/QV/2023/9/S2B_17MQV_20230908_0_L2A'], sheets={
    '1875': (book('travelsamongstgr00whym_0', 220, [(2740, 1545, -78.51211, -0.22006), (3090, 310, -78.50255, -0.21488), (2960, 1410, -78.51008, -0.22056), (2400, 1490, -78.51377, -0.21768), (3160, 795, -78.50494, -0.21821), (2170, 2700, -78.52258, -0.2237), (3590, 2680, -78.51341, -0.23172), (2790, 1250, -78.51, -0.21865), (3060, 1965, -78.51254, -0.22428), (3070, 1590, -78.51043, -0.22225), (2700, 2045, -78.51531, -0.22255)],
                 outline=[(1645, 235), (3785, 160), (3800, 2925), (1655, 2880)], smoothing=.002), 2700)})
REGIONS['vesuvius'] = dict(box=(14.395, 40.74, 14.52, 40.88), dem='int16', tiles=['33/T/VF/2024/7/S2A_33TVF_20240730_0_L2A'], sheets={
    '1912': (book('southernitalysi00karl', 219, [(710, 1577, 14.4264, 40.8214), (184, 329, 14.4048, 40.8669), (909, 252, 14.4359, 40.8681), (1751, 832, 14.4785, 40.8505), (1761, 2951, 14.4774, 40.774), (1055, 3522, 14.444, 40.75309), (445, 3570, 14.41533, 40.75188), (2132, 3603, 14.4952, 40.7512), (252, 2757, 14.4052, 40.7805), (1006, 3019, 14.4397, 40.7709)],
                 outline=[(45, 140), (2415, 140), (2395, 3750), (45, 3750)], smoothing=.002), 2400)})
# Germany.
BERLIN = 'https://gdi.berlin.de/services/wms/'
SAXONY = 'https://geodienste.sachsen.de/wms_geosn_hist/guest'
REGIONS['berlin'] = dict(box=(13.33, 52.485, 13.45, 52.55), dem='float32', tiles=['33/U/UU/2023/9/S2B_33UUU_20230908_0_L2A'], sheets={
    '1862': (wms(BERLIN + 'hobrechtplan', 'hobrechtplan'), 3000), '1910': (wms(BERLIN + 'straubeplan', 'straubeplan'), 3000), '1928': (wms(BERLIN + 'luftbild_1928_04', 'c_luftbilder_1928_04_raster'), 3000)})
SAXON = {'1940': 'messtischblatt_vor_1945', '1985': 'tk25_ddr_ausgabe_staat'}
REGIONS['leipzig'] = dict(box=(12.27, 51.17, 12.45, 51.29), dem='float32', tiles=['33/U/US/2023/9/S2A_33UUS_20230910_0_L2A'], sheets={k: (wms(SAXONY, v), 3000) for k, v in SAXON.items()})
# Excavations.
REGIONS['troy'] = dict(box=(26.09, 39.79, 26.36, 40.06), dem='int16', tiles=['35/S/MD/2024/8/S2A_35SMD_20240814_0_L2A', '35/T/ME/2024/8/S2A_35TME_20240814_0_L2A'], sheets={
    '1880': (book('gri_33125007049196', 826, [(1376, 1600, 26.1995, 40.0087), (1181, 850, 26.1885, 40.042), (945, 825, 26.1738, 40.0438), (781, 583, 26.1665, 40.0538), (1691, 642, 26.2184, 40.0492), (2063, 2714, 26.239, 39.9575), (598, 3678, 26.15, 39.9136), (803, 4094, 26.1608, 39.895), (378, 5372, 26.1346, 39.8415), (1644, 5457, 26.208, 39.8357), (1543, 4456, 26.2093, 39.881), (2708, 4251, 26.2715, 39.888), (2702, 2346, 26.2764, 39.9738), (2503, 2834, 26.2612, 39.9522), (3738, 1386, 26.3317, 40.0136), (3747, 2252, 26.3385, 39.9758), (2803, 4724, 26.2792, 39.8648), (3558, 5007, 26.3205, 39.861), (2976, 3983, 26.2832, 39.9)],
                 outline=[(20, 560), (3910, 535), (3980, 5840), (20, 5860)], smoothing=.004), 2600)})
REGIONS['athens'] = dict(box=(23.71, 37.96, 23.755, 37.995), dem='int16', tiles=['34/S/GH/2024/7/S2B_34SGH_20240713_0_L2A'], sheets={
    '1909': (book('greecehandbookfo00karl', 651, [(1049, 1896, 23.72667, 37.97153), (1520, 2104, 23.73315, 37.96925), (2144, 2277, 23.7415, 37.96726), (1818, 1555, 23.737, 37.97539), (678, 1509, 23.7215, 37.9756), (454, 1705, 23.71829, 37.97339), (684, 2255, 23.72137, 37.96736), (1139, 1977, 23.7278, 37.9704), (898, 1941, 23.72451, 37.9708), (1284, 1936, 23.72994, 37.97108), (1488, 263, 23.73271, 37.9892), (1170, 711, 23.72808, 37.98426), (2113, 1397, 23.74078, 37.97685), (885, 1555, 23.7241, 37.9752), (1088, 1647, 23.72703, 37.9742), (1796, 1901, 23.7366, 37.97143), (735, 1088, 23.72265, 37.97994)],
                 outline=[(230, 220), (2350, 215), (2850, 410), (2840, 2380), (230, 2330)], smoothing=.002), 2600)})


def fetch(url, path):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        part = path.with_suffix('.part')
        subprocess.run(['curl', '-sSf', '-m', '300', '--retry', '4', '--retry-all-errors', '-o', part, url.replace(' ', '%20')], check=True)
        part.rename(path)
    return path


def grid(box, longest):
    w, s, e, n = box
    width, depth = (e - w) * math.cos(math.radians((s + n) / 2)), n - s
    scale = longest / max(width, depth)
    return round(width * scale), round(depth * scale)


def lonlat(box, nx, ny):
    w, s, e, n = box
    return np.meshgrid(w + (np.arange(nx) + .5) / nx * (e - w), n - (np.arange(ny) + .5) / ny * (n - s))


def from_usgs(quads, box, size, cache):
    nx, ny = size
    out = np.zeros((ny, nx, 4), np.uint8)
    lon, lat = lonlat(box, nx, ny)
    for name, *edges in quads:
        with rasterio.open(fetch(USGS + name, cache / name.split('/')[1].replace(' ', '_'))) as d:
            part = np.zeros((3, ny, nx), np.uint8)
            # Average where the sheet is much finer than the picture, so that thin lines stay.
            reproject(rasterio.band(d, (1, 2, 3)), part, dst_transform=from_bounds(*box, nx, ny), dst_crs='EPSG:4326', resampling=Resampling.lanczos)
        step = 40
        x, y = transform('EPSG:4326', 'EPSG:4267', lon[::step, ::step].ravel(), lat[::step, ::step].ravel())
        shape = lon[::step, ::step].shape
        dx = np.mean(np.array(x) - lon[::step, ::step].ravel())
        dy = np.mean(np.array(y) - lat[::step, ::step].ravel())
        inside = (lon + dx >= edges[0]) & (lon + dx <= edges[2]) & (lat + dy >= edges[1]) & (lat + dy <= edges[3])
        out[inside, :3] = part.transpose(1, 2, 0)[inside]
        out[inside, 3] = 255
    return out


def from_ign(spec, box, size, cache):
    layer, z = spec
    w, s, e, n = box
    tile = lambda lon, lat: ((lon + 180) / 360 * 2**z, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * 2**z)
    x0, y0 = (int(v) for v in tile(w, n))
    x1, y1 = (int(v) for v in tile(e, s))
    whole = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 3), np.uint8)
    kind = 'image/jpeg'

    def one(at):
        x, y = at
        url = f'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER={layer}&STYLE=normal&FORMAT={kind}&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'
        return x, y, np.asarray(Image.open(fetch(url, cache / layer / f'{z}-{x}-{y}.jpg')).convert('RGB'))
    with ThreadPoolExecutor(8) as pool:
        for x, y, picture in pool.map(one, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
            whole[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = picture
    x, y = tile(*lonlat(box, *size))
    return sample(whole, (x - x0) * 256 - .5, (y - y0) * 256 - .5)


def from_wms(spec, box, size, cache):
    """Asked for at twice the size in parts, because the services pick single points instead of averaging."""
    url, layer = spec
    w, s, e, n = box
    nx, ny = size[0] * 2, size[1] * 2
    whole = np.zeros((ny, nx, 3), np.uint8)
    step = 2000

    def one(at):
        x, y = at
        x1, y1 = min(x + step, nx), min(y + step, ny)
        edges = f'{w + (e - w) * x / nx},{n - (n - s) * y1 / ny},{w + (e - w) * x1 / nx},{n - (n - s) * y / ny}'
        ask = f'{url}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS={layer}&STYLES=&CRS=CRS:84&FORMAT=image/png&WIDTH={x1 - x}&HEIGHT={y1 - y}&BBOX={edges}'
        return x, y, np.asarray(Image.open(fetch(ask, cache / layer / f'{edges}-{nx}.png')).convert('RGB'))
    with ThreadPoolExecutor(4) as pool:
        for x, y, part in pool.map(one, [(x, y) for x in range(0, nx, step) for y in range(0, ny, step)]):
            whole[y:y + part.shape[0], x:x + part.shape[1]] = part
    out = cv2.resize(whole, size, interpolation=cv2.INTER_AREA)
    return np.dstack([out, np.full(out.shape[:2], 255, np.uint8)])


def sample(picture, x, y):
    # Blur a little first where the picture shrinks, against broken lines.
    shrink = abs(x[0, 1] - x[0, 0]) + abs(y[0, 1] - y[0, 0])
    if shrink > 1.3:
        picture = cv2.GaussianBlur(picture, (0, 0), shrink * .32)
    out = cv2.remap(picture, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    inside = (x >= 0) & (y >= 0) & (x < picture.shape[1]) & (y < picture.shape[0])
    return np.dstack([out, np.where(inside, 255, 0).astype(np.uint8)])


def from_scan(parts, box, size, cache):
    out = one_scan(parts[0], box, size, cache)
    for part in parts[1:]:
        more = one_scan(part, box, size, cache)
        empty = out[..., 3] < 128
        out[empty] = more[empty]
    return out


def one_scan(spec, box, size, cache):
    path, points, outline, smoothing = spec
    url = path if path.startswith('http') else LOC + path
    name = path.split('/')[0] if url != path else path.split('%2F')[-1].split('.jp2')[0]
    picture = np.asarray(Image.open(fetch(url, cache / (name.replace(':', '-') + ('-full' if '/full/full/' in path else '') + '.jpg'))).convert('RGB'))
    # A page photographed dark gets its paper back.
    paper = np.percentile(picture[::8, ::8], 90, axis=(0, 1))
    if paper.max() < 180:
        picture = np.clip(picture * (np.array([240, 228, 200]) / paper), 0, 255).astype(np.uint8)
    points = np.array(points, float)
    middle, scale = points[:, 2:].mean(0), points[:, 2:].std()
    warp = RBFInterpolator((points[:, 2:] - middle) / scale, points[:, :2], kernel='thin_plate_spline', smoothing=smoothing)
    nx, ny = size
    lon, lat = lonlat(box, 80, 80)
    xy = warp((np.column_stack([lon.ravel(), lat.ravel()]) - middle) / scale).reshape(80, 80, 2).astype(np.float32)
    # Straight between the 80 by 80 points, which lie on cell centres.
    u, v = np.meshgrid((np.arange(nx) + .5) / nx * 80 - .5, (np.arange(ny) + .5) / ny * 80 - .5)
    u, v = np.clip(u, 0, 79).astype(np.float32), np.clip(v, 0, 79).astype(np.float32)
    x, y = (cv2.remap(xy[..., i], u, v, cv2.INTER_LINEAR) for i in (0, 1))
    out = sample(picture, x, y)
    if outline:
        mask = np.zeros(picture.shape[:2], np.uint8)
        cv2.fillPoly(mask, [np.array(outline, np.int32)], 255)
        out[..., 3] = cv2.remap(mask, x, y, cv2.INTER_LINEAR)
    # Left over from the fit without each point in turn: how far the map is out between the points.
    errors = []
    for i in range(len(points)):
        rest = np.delete(points, i, 0)
        there = RBFInterpolator((rest[:, :2] - rest[:, :2].mean(0)) / rest[:, :2].std(), rest[:, 2:], kernel='thin_plate_spline', smoothing=smoothing)
        dlon, dlat = there(((points[i, :2] - rest[:, :2].mean(0)) / rest[:, :2].std())[None])[0] - points[i, 2:]
        errors.append(math.hypot(dlon * math.cos(math.radians(points[i, 3])), dlat) * 111320)
    print('   left out in turn, metres:', ' '.join(f'{v:.0f}' for v in errors))
    return out


def save(name, picture, quality):
    path = OUT / f'{name}.avif'
    path.parent.mkdir(parents=True, exist_ok=True)
    whole = picture.shape[2] == 3 or picture[..., 3].min() == 255
    image = Image.fromarray(picture[..., :3] if whole else picture)
    image.save(path, quality=quality, speed=4)
    if not name.endswith('today'):
        # For the lists and the frames in the museum, without empty margins. Their shapes are in src/regionStories.js.
        small = image if whole else image.crop(image.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox())
        small = small.copy()
        small.thumbnail((680, 680))
        small.save(OUT / f'{name}-s.avif', quality=48, speed=4)
    print(f'{name} {image.size} {path.stat().st_size / 1e6:.2f} MB')


def satellite(tiles, box, size):
    nx, ny = size
    out = np.zeros((3, ny, nx), np.uint8)
    for name in tiles:
        part = np.zeros_like(out)
        with rasterio.open(S2 + name.replace(name.split('/')[-1], name.split('/')[-1] + '/TCI.tif')) as d:
            reproject(rasterio.band(d, (1, 2, 3)), part, dst_transform=from_bounds(*box, nx, ny), dst_crs='EPSG:4326', resampling=Resampling.cubic)
        empty = out.max(0) == 0
        out[:, empty] = part[:, empty]
    # The pictures of the archive are dark. Lift the middle tones and leave black and white alone.
    return (255 * (out / 255.) ** .8).astype(np.uint8).transpose(1, 2, 0)


def heights(name, region):
    w, s, e, n = region['box']
    # 30 m where the landscape is small, and never more than 1100 points on a side.
    nx, ny = grid(region['box'], min(1100, round(max((e - w) * math.cos(math.radians(s)), n - s) * 3600)))
    out = np.zeros((ny, nx), np.float32)
    for lat in range(math.floor(s - .01), math.ceil(n + .01)):
        for lon in range(math.floor(w - .01), math.ceil(e + .01)):
            at = f"Copernicus_DSM_COG_10_{'N' if lat >= 0 else 'S'}{abs(lat):02}_00_{'E' if lon >= 0 else 'W'}{abs(lon):03}_00_DEM"
            with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{at}/{at}.tif') as d:
                part = np.full_like(out, np.nan)
                reproject(rasterio.band(d, 1), part, dst_transform=from_bounds(w, s, e, n, nx, ny), dst_crs='EPSG:4326', dst_nodata=np.nan, resampling=Resampling.bilinear)
                out = np.where(np.isfinite(part), part, out)
    # The radar puts pits into docks and water.
    out = np.maximum(out, -3)
    kind = region['dem']
    out = np.round(out).astype('int16') if kind == 'int16' else np.round(out, 1)
    path = OUT / f'{name}/terrain.tif'
    path.parent.mkdir(parents=True, exist_ok=True)
    with rasterio.open(path, 'w', driver='GTiff', width=nx, height=ny, count=1, dtype=kind, crs='EPSG:4326', transform=from_bounds(w, s, e, n, nx, ny), compress='deflate', predictor=2 if kind == 'int16' else 1, zlevel=9) as d:
        d.write(out, 1)
    print(f'{name} terrain {nx}x{ny}, {out.min()} to {out.max()} m, {path.stat().st_size / 1e6:.2f} MB')


def main():
    args = sys.argv[1:]
    only = args.pop(args.index('--only') + 1) if '--only' in args else None
    cache, *names = [a for a in args if a != '--only']
    for name in names or REGIONS:
        region = REGIONS[name]
        if only in (None, 'terrain'):
            heights(name, region)
        for sheet, ((kind, spec), longest) in region['sheets'].items():
            if only in (None, sheet):
                read = {'usgs': from_usgs, 'ign': from_ign, 'scan': from_scan, 'wms': from_wms}[kind]
                save(f'{name}/{sheet}', read(spec, region['box'], grid(region['box'], longest), Path(cache)), 50)
        if only in (None, 'today'):
            save(f'{name}/today', satellite(region['tiles'], region['box'], grid(region['box'], 2000)), 55)


if __name__ == '__main__':
    main()
