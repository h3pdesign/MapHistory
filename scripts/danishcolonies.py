"""Build the map of the Danish and Brandenburg colonies: python3 -I scripts/danishcolonies.py [FOLDER]

Reads data/danishcolonies.txt and writes public/danishcolonies/sites.json for the close views of src/danishColonies.js.
FOLDER holds what the ground and the world map are made from. Without it both stay and only the sites change.
  building land water segment division .parquet    themes of Overture Maps for the boxes below (OpenStreetMap, ODbL)
  N17_W065.tif N18_W065.tif N18_W066.tif           tiles of Copernicus DEM GLO-30
  cliopatria.geojson ne_10m_land.geojson ne_10m_admin_0_map_units.zip   as in scripts/colonies.py

sites.json: kinds, coast and sites as in scripts/malta.py. Further ground, all lines as steps in 1/100000 degree:
  reliefs    [name of the picture, west, south, east, north]
  patches    [box, rings of the sea, rings of rivers and ponds] of towns whose land is no small island
  roads      [class 0 main road, 1 road, 2 path, line]
  buildings  [first year, outline], 0 for those without a known year
map.json and detail.json are the world map of the possessions, see scripts/colonial.py.
Needs shapely, pyarrow, rasterio, Pillow and pyshp for FOLDER.
"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
folder = root / 'public/danishcolonies'
END = 2100
LEX, NPS, NATMUS = 'https://lex.dk/', 'https://www.nps.gov/', 'https://en.natmus.dk/historical-knowledge/historical-knowledge-the-world/asia/india/'
SOURCES = dict(
    FC='https://npgallery.nps.gov/NRHP/GetAsset/3030ccc9-437d-4846-99f6-2f05d17b0a9f', FB='https://npgallery.nps.gov/GetAsset/d07eb503-83b6-4a3c-9ad3-8b8b1558a5e0',
    CB='https://npgallery.nps.gov/NRHP/GetAsset/NRHP/78000269_text', EM='https://npgallery.nps.gov/GetAsset/e34cea74-754f-468a-bfc9-a796a3dbce87',
    AN='https://npshistory.com/publications/viis/brochures/annaberg-sugar-mill.pdf', PG=NPS + 'viis/planyourvisit/placestogo.htm', SJ='https://home.nps.gov/viis/learn/timeline.htm',
    AK=NPS + 'viis/learn/historyculture/the-1733-akwamu-insurrection.htm', HI=NPS + 'nr/travel/prvi/pr31.htm', CH=NPS + 'chri/learn/historyculture/places.htm',
    FF=NPS + 'places/fort-frederiksted-usvi.htm', VU='https://www.visitusvi.com/experience/explore-historic-usvi-sites/', WH='https://www.stcroixlandmarks.org/history/estate-whim/',
    WE='https://archive.org/details/danishwestindies01west', SC='https://archive.org/details/bub_gb_0RISAQAAIAAJ', WI='https://lateinamerika.phil-fak.uni-koeln.de/sites/aspla/bilder/arbeitspapiere/weindl.pdf',
    GF='https://gmmb.gov.gh/?p=1216', AS='https://theworld.org/stories/2019/08/16/resistance-and-collaboration-asameni-and-keys-christiansborg-castle-accra',
    EA='https://www.eaumf.org/ejm-blog/2017/8/8/august-7-1826-battle-of-dodowa-katamanso', IC='https://whc.unesco.org/en/list/34',
    FG='https://natmus.dk/fileadmin/user_upload/Editor/natmus/forskning/dokumenter/Ghana/Frederiksgave_Plantation_booklet.pdf', UF='https://snl.no/Fredensborg_-_dansk-norsk_slaveskip',
    NT=NATMUS + 'tranquebar/', NG=NATMUS + 'tranquebar/governors-residence/', NS=NATMUS + 'serampore/the-history-of-serampore/the-danish-trading-post/',
    NO=NATMUS + 'serampore/st-olavs-church/', ND=NATMUS + 'serampore/denmark-tavern/', GA='https://artsandculture.google.com/story/ewWBrYIFOxSJtA', BP='https://en.banglapedia.org/index.php/Danes,_The',
    GU='https://www.gutenberg.org/ebooks/26781', LGH='https://guidetogreenland.com/about-greenland/groenlands-historie-da/lichtenaua-settlement-i-south-greenland',
    OS='https://www.openstreetmap.org/#map=18/{lat}/{lon}',
    **{key: LEX + page for key, page in dict(
        LT='Saint_Thomas', LV='Dansk_Vestindien', LS='dansk_slaverihistorie_1660-1848', LJ='Saint_John_-_%C3%B8_i_US_Virgin_Islands', LX='Saint_Croix', LC='Christiansted', LF='Frederiksted',
        LP='Peter_von_Scholten', LJG='John_Gottliff', LHS='Heinrich_Carl_Schimmelmann', LFB='Fireburn-opr%C3%B8ret_1878', LMT='Mary_Thomas', LDH='David_Hamilton_Jackson', LG='Guldkysten',
        LCB='Christiansborg_-_fort', LFR='Fredensborg_-_fort', LIS='Paul_Isert', LO='Ostindisk_Kompagni', LVG='Vestindisk-guineisk_Kompagni', LA='Asiatisk_Kompagni', KG='Det_Kongelige_Gr%C3%B8nlandske_Handel',
        LD='Dansborg', LTR='Tranquebar', LZ='Bartholom%C3%A4us_Ziegenbalg', LFN='Frederiksnagore', LFI='Nicobarerne', LE='Hans_Egede', LNU='Nuuk', LQS='Qasigiannguit', LIL='Ilulissat', LPA='Paamiut',
        LMA='Maniitsoq', LSI='Sisimiut', LAA='Aasiaat', LUU='Uummannaq', LUP='Upernavik', LQE='Qeqertarsuaq_-_by', LQA='Qaqortoq', LNA='Nanortalik', LTA='Tasiilaq', LTH='Qaanaaq', LIT='Ittoqqortoormiit',
        KG2='kirker_og_kirkebyggeri_i_Gr%C3%B8nland').items()})
GROUPS = 'FBTPEMCGXL'
ESTATE = ('L', 'Estate, its Danish-era name', 'Gut, Name aus dänischer Zeit')
# Small islands with their whole coast. Everywhere else a patch of the true shore lies around the town.
ISLANDS = dict(virgin=(-65.12, 17.64, -64.53, 18.43), nicobars=(92.6, 6.6, 94.1, 9.4), arguin=(-16.6, 20.4, -16.3, 20.75))
RELIEFS = dict(stcroix=(-64.92, 17.65, -64.54, 17.82), stthomas=(-65.11, 18.24, -64.59, 18.44))
PATCHES = [(79.82, 11.0, 79.87, 11.05), (88.32, 22.73, 88.365, 22.775), (-2.16, 4.78, -2.11, 4.81), (-.21, 5.53, -.16, 5.57), (.15, 5.72, .21, 5.77), (.6, 5.76, .65, 5.8), (.96, 5.88, 1.01, 5.95),
    (-1.275, 5.085, -1.22, 5.13), (-2.06, 4.725, -1.99, 4.775), (-1.77, 4.87, -1.73, 4.9), (-.13, 5.56, -.08, 5.6), (.03, 5.67, .13, 5.73), (-51.78, 64.15, -51.68, 64.19), (-46.07, 60.70, -46.0, 60.74),
    (-51.14, 69.2, -51.05, 69.24), (-53.72, 66.92, -53.62, 66.96), (-51.23, 68.8, -51.15, 68.84), (-49.72, 61.98, -49.62, 62.01), (-52.93, 65.39, -52.83, 65.44), (-52.93, 68.69, -52.83, 68.73),
    (-52.16, 70.66, -52.08, 70.69), (-56.2, 72.77, -56.1, 72.8), (-53.6, 69.23, -53.5, 69.26), (-45.27, 60.12, -45.2, 60.16), (-52.2, 64.05, -51.9, 64.2)]


def year(text):
    return int(text.lstrip('~')), int(text.startswith('~'))


def sites():
    """Each site as [(group, English kind, German kind), level, ...] with the further fields of scripts/malta.py."""
    for line in (root / 'data/danishcolonies.txt').read_text().splitlines():
        if not line or line[0] == '#':
            continue
        head, en, de, kind, art, text, german, books = line.split('|')
        what, first, last, at = head.split(' ')
        assert what[0] in GROUPS, line
        (since, about), rough = year(first), at.startswith('~')
        until, late = (END, 0) if last == '-' else year(last)
        lon, lat = map(float, at.lstrip('~').split(','))
        dates = [['d', since, 9, about, '']] if last == '-' or since == until else [['o', since, until, about or late, '']]
        if rough and 'position' not in text:
            text += ' Its position is approximate.'
            german += ' Die Lage ist nur ungefähr.'
        yield [(what[0], kind, art), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german], [SOURCES[b].format(lat=lat, lon=lon) for b in books.split(' ')]]


def steps(points):
    found, x, y = [], 0, 0
    for lon, lat in points:
        a, b = round(lon * 1e5), round(lat * 1e5)
        if found and (a, b) == (x, y):
            continue
        found += [a - x, b - y]
        x, y = a, b
    return found


def hills(source, name, box):
    """Relief picture of an island from the tiles that it touches."""
    import numpy as np
    import rasterio
    from rasterio.merge import merge
    from PIL import Image
    tiles = [rasterio.open(source / f'N{lat:02}_W{-lon:03}.tif') for lat in (int(box[1]),) for lon in range(int(box[0]) - 1, int(box[2])) if (source / f'N{lat:02}_W{-lon:03}.tif').exists()]
    (heights,), place = merge(tiles, bounds=box)
    tall, wide = heights.shape
    fine = np.asarray(Image.fromarray(heights).resize((wide * 2, tall * 2), Image.Resampling.BICUBIC), dtype=np.float32)
    down, right = np.gradient(fine, 110650 * -place.e / 2, 111320 * np.cos(np.radians(box[1])) * place.a / 2)
    # Light from the north-west, softened with light from above, as on older relief maps.
    slope, facing = np.arctan(np.hypot(down, right) * 1.3), np.arctan2(down, -right)
    shade = np.clip(np.sin(np.radians(48)) * np.cos(slope) + np.cos(np.radians(48)) * np.sin(slope) * np.cos(np.radians(135) - facing), 0, 1)
    levels = [0, 25, 80, 160, 260, 400]
    tints = np.array([(228, 214, 172), (217, 211, 160), (192, 197, 141), (164, 182, 121), (132, 163, 102), (108, 145, 91)])
    colour = np.stack([np.interp(fine, levels, tints[:, i]) for i in range(3)], -1) * (.52 + .62 * shade)[..., None]
    Image.fromarray(np.clip(colour, 0, 255).astype(np.uint8)).save(folder / (name + '.webp'), quality=86, method=6)
    return [name, *(round(v, 6) for v in (place.c, place.f + tall * place.e, place.c + wide * place.a, place.f))]


def ground(source, found):
    import numpy as np
    import pyarrow.parquet as pq
    import shapely

    def theme(name):
        table = pq.read_table(source / (name + '.parquet'))
        return table.drop(['geometry']).to_pylist(), shapely.from_wkb(table['geometry'].to_numpy(zero_copy_only=False))

    land, shapes = theme('land')
    coast = []
    for box in ISLANDS.values():
        for f, shape in zip(land, shapes):
            if f['class'] in ('island', 'islet') and shape.geom_type.endswith('Polygon') and shape.intersects(shapely.box(*box)):
                for part in shapely.get_parts(shape):
                    w, s, e, n = part.bounds
                    if .0006 < e - w < .6:
                        coast.append(part)
    # An islet can be there twice, as an island and as land.
    coast = [c for i, c in enumerate(coast) if not any(c.equals(d) for d in coast[:i])]

    water, waters = theme('water')
    patches = []
    for west, south, east, north in PATCHES:
        box, rings = shapely.box(west, south, east, north), []
        for kinds in (('ocean',), ('river', 'lagoon', 'lake', 'pond', 'water', 'reservoir', 'salt_pond')):
            near = [shape for f, shape in zip(water, waters) if f['class'] in kinds and shape.geom_type.endswith('Polygon') and shape.intersects(box)]
            area = shapely.simplify(shapely.union_all(near).intersection(box), .00004) if near else shapely.Polygon()
            rings.append([steps(ring.coords[:-1]) for part in shapely.get_parts(area) if part.geom_type == 'Polygon' and part.area > 2e-8 for ring in (part.exterior, *part.interiors)])
        patches.append([[west, south, east, north], *rings])

    # Roads and houses only around the towns and sites.
    spots = shapely.union_all([shapely.Point(s[5], s[6]).buffer(.007 if s[1] < 2 else .003) for s in found if s[0][0] not in 'XL'])
    shapely.prepare(spots)
    virgin = shapely.box(*ISLANDS['virgin'])
    grade = dict(trunk=0, primary=0, secondary=0, tertiary=0, unclassified=1, residential=1, living_street=1, pedestrian=1, service=2, steps=2, footway=2)
    roads = []
    segments, ways = theme('segment')
    near, island = shapely.intersects(spots, ways), shapely.intersects(virgin, ways)
    for f, way, close, here in zip(segments, ways, near, island):
        rank = grade.get(f['class'])
        if rank is None or rank == 2 and f['class'] == 'service' or not (close or here and rank == 0):
            continue
        for part in shapely.get_parts(shapely.simplify(way if rank == 0 else way.intersection(spots), .00004)):
            if part.geom_type == 'LineString' and part.length > .0001:
                roads.append([rank, steps(part.coords)])

    _, shapes = theme('building')
    shapes = shapes[shapely.intersects(spots, shapes)]
    tree, taken = shapely.STRtree(shapes), {}
    for (group, *_), level, since, until, _, lon, lat, *_ in found:
        if group in 'FTMP' and until == END or group in 'FTMP' and level < 3:
            i = tree.nearest(shapely.Point(lon, lat))
            if shapes[i].distance(shapely.Point(lon, lat)) < .00012:
                taken[i] = min(since, taken.get(i, since))
    buildings = [[int(taken.get(i, 0)), steps(shapely.simplify(part.exterior, .000015).coords[:-1])] for i, shape in enumerate(shapes) for part in shapely.get_parts(shape)
        if part.geom_type == 'Polygon' and (i in taken or part.area > 4e-9)]
    print(len(coast), 'islands,', len(roads), 'roads,', len(buildings), 'buildings,', len(taken), 'dated')
    return dict(coast=[steps(shapely.simplify(c.exterior, .00005).coords) for c in sorted(coast, key=lambda c: -c.area)], reliefs=[hills(source, *r) for r in RELIEFS.items()],
        patches=patches, roads=roads, buildings=buildings)


def estates(source, found):
    """The estates of the Danish time whose names are still those of quarters today."""
    import pyarrow.parquet as pq
    import shapely
    known = {s[7][0].lower() for s in found}
    for f in sorted(pq.read_table(source / 'division.parquet').to_pylist(), key=lambda f: f['id']):
        name, spot = (f['names'] or {}).get('primary'), shapely.from_wkb(f['geometry'])
        # Tortola and its neighbours were never Danish.
        if not name or f['class'] in ('city', 'town') or spot.geom_type != 'Point' or spot.y > 18.31 and spot.x > -64.66 or spot.y > 18.375 and spot.x > -64.8:
            continue
        # Districts, modern quarters and parts of an estate are no estates of their own.
        if re.search(r'District|^Saint (Croix|John)$|^St\. John$|^United States|Water Island| Quarter$|Street$|^(North|South)(west|side|central)$|Frenchtown|Havensight|Flamboyant|Grande Gardens|Tide Village|Seven Flags|^Limetree$|^Coble$| (North|South|West|Southeast|2)$', name):
            continue
        name = name.removeprefix('Estate ').removesuffix(' Estate').replace('Cartlon', 'Carlton').replace('Sotitude', 'Solitude')
        if name.lower() in known:
            continue
        known.add(name.lower())
        west = spot.y > 18
        first = 1672 if west and spot.x < -64.81 else 1718 if west else 1735
        yield [ESTATE, 4, first, END, [], round(spot.x, 5), round(spot.y, 5), [name], None, [SOURCES['OS'].format(lat=round(spot.y, 5), lon=round(spot.x, 5))]]


def world(source):
    """The possessions, posts and sea lanes of the far view."""
    import shapefile
    import shapely
    from shapely.geometry import box, shape
    from colonial import build, polities
    at, units = polities(source), {}
    for r in shapefile.Reader(str(source / 'ne_10m_admin_0_map_units.zip')).iterShapeRecords():
        if r.record['GEOUNIT'] in ('Greenland', 'Iceland', 'Faroe Islands', 'United States Virgin Islands'):
            units[r.record['GEOUNIT']] = shapely.make_valid(shape(r.shape.__geo_interface__))
    virgin = units['United States Virgin Islands']
    east, north = box(-64.81, 18.2, -64, 19), box(-66, 18, -64, 19)
    parts = [(virgin.intersection(north).difference(east), 1672), (virgin.intersection(east), 1718), (virgin.difference(north), 1734)]
    states = [('D', 1721, 2026, units['Greenland'], True), ('D', 1616, 1943, units['Iceland'], True), ('D', 1616, 2026, units['Faroe Islands'], True)]
    for area, since in parts:
        states += [('D', since, 1916, area, True), ('U', 1917, 2026, area, True)]
    years = [1659, 1662, 1734, 1744]
    for since, until in zip(years, [*(y - 1 for y in years[1:]), 1849]):
        # The source draws the inland border in steps; round them.
        states.append(('D', since, until, at('Danish Gold Coast', since).intersection(box(-4, 4, 2, 8)).buffer(.15).buffer(-.2).buffer(.05)))
    text = (root / 'data/danishcolonies-world.txt').read_text().split('\n= ')
    parts = {block.split('\n', 1)[0].strip(): block.split('\n', 1)[1] for block in text[1:]}
    powers = dict(D=['#b0607f', 'Denmark(-Norway)', 'Dänemark(-Norwegen)'], H=['#2f5d8a', 'Brandenburg-Prussia', 'Brandenburg-Preußen'], J=['#8a6a1e', 'Jan Conny of Ahanta', 'Jan Conny von Ahanta'],
        N=['#c98a3a', 'Netherlands', 'Niederlande'], B=['#b0564a', 'Britain', 'Großbritannien'], F=['#5a78b8', 'France', 'Frankreich'], P=['#5f8f5a', 'Portugal', 'Portugal'],
        W=['#c9a93a', 'Sweden', 'Schweden'], U=['#5d7fa3', 'United States', 'Vereinigte Staaten'], A=['#7a6a55', 'Akwamu', 'Akwamu'], I=['#8f8468', 'Independent today', 'Heute unabhängig'])
    build(source, 'danishcolonies', [1616, 2026], powers, ['D', 'H'], states, parts['names'], parts['posts'], parts['lanes'], tolerance=.01, least=.0003)


if __name__ == '__main__':
    out, found = folder / 'sites.json', list(sites())
    folder.mkdir(exist_ok=True)
    if len(sys.argv) > 1:
        source = Path(sys.argv[1])
        world(source)
        under, more = ground(source, found), list(estates(source, found))
    else:
        old = json.loads(out.read_text())
        under = {key: value for key, value in old.items() if key not in ('kinds', 'sites')}
        more = [[tuple(old['kinds'][s[0]]), *s[1:]] for s in old['sites'] if old['kinds'][s[0]][0] == 'L']
    found = sorted(found + more, key=lambda s: s[1])
    kinds = sorted({s[0] for s in found})
    out.write_text(json.dumps(dict(kinds=kinds, **under, sites=[[kinds.index(s[0]), *s[1:]] for s in found]), ensure_ascii=False, separators=(',', ':')))
    print(len(found), 'sites,', out.stat().st_size, 'bytes')
