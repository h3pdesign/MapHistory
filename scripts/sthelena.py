"""Build the map of St Helena: python3 -I scripts/sthelena.py [FOLDER]

Reads data/sthelena.txt and writes public/sthelena/map.json. FOLDER holds what the ground is made from. Without it the
ground of the last build stays and only the sites change.
  land.json water.json buildings.json roads.json   themes of Overture Maps for the island as JSON lists, outlines as
                                                   well-known binary (OpenStreetMap, ODbL)
  north.tif south.tif                              Copernicus DEM GLO-30, tiles S16 W006 and S17 W006

map.json: kinds, coast and sites as in scripts/malta.py. Further ground, all lines as steps in 1/100000 degree:
  relief     west, south, east, north of public/sthelena/relief.webp
  contours   [height in metres, line]
  streams    lines
  roads      [class 0 main road, 1 road, 2 path, first year, line]
  buildings  [first year, outline], 0 for those without a known year
Needs shapely, rasterio, contourpy and Pillow for the ground.
"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'public/sthelena/map.json'
WEST, SOUTH, EAST, NORTH = BOX = -5.81, -16.05, -5.62, -15.88
END = 2100
SITE = 'https://sainthelenaisland.info/'
SOURCES = dict(
    FO=SITE + 'forts.htm', CL=SITE + 'sthelenasouthatlanticfortressbillclements2007.pdf', OM=SITE + 'othermilitary.htm', IN=SITE + 'invasion.htm',
    UN=SITE + 'unrest.htm', SB=SITE + 'sandybay.htm', LW=SITE + 'longwoodhouse.htm', NA=SITE + 'napoleon.htm', BP=SITE + 'briarspavilion.htm',
    LB=SITE + 'lostbuildings.htm', JA=SITE + 'stjames.htm', PA=SITE + 'stpaulscathedral.htm', MA=SITE + 'stmatthews.htm', JD=SITE + 'jamestowndistrict.htm',
    BH=SITE + 'briefhistory.htm', BC=SITE + 'briefhistorycont.htm', PH=SITE + 'plantationhouse.htm', HI=SITE + 'historicbuildings.htm',
    HC=SITE + 'historicbuildingsc.htm', BO=SITE + 'boerprisoners.htm', FV=SITE + 'famousvisitors.htm', JL=SITE + 'jacobsladder.htm', FL=SITE + 'flax.htm',
    TM=SITE + 'transatlanticslavememorialplan2020.pdf', NP='https://www.napoleon.org/en/history-of-the-two-empires/articles/saint-helena-prison-island',
    NE='https://www.napoleon-empire.org/en/chronology/chronology-1816-1821.php', NC='https://www.napoleon-empire.org/en/chronology/chronology-1840.php',
    NF='https://shannonselin.com/?p=5565', BR='https://bristol.ac.uk/news/2012/8294.html', CO='https://www.commonwealthheritage.org/heritage-at-risk-st-helena/',
    HA='https://www.friendsofsthelena.com/upload/files/Halleys_Mount,_St_Helena.pdf', HG='https://hgss.copernicus.org/articles/8/9/2017/hgss-8-9-2017.pdf',
    DD='https://historicalrfa.uk/rfa-darkdale/', TO='https://www.openstreetmap.org/#map=18/{lat}/{lon}',
    LI='https://www.sainthelena.gov.sh/app/uploads/2026/01/Appendix-7-Listed-Buildings-2.pdf', PM='https://prefecturemission.org/island-parishes/saint-helena',
    EH='https://sthelenaehrc.org/wp-content/uploads/2020/08/conditions-of-detention-at-hmp-jamestown-2018.pdf',
    HD='https://api.parliament.uk/historic-hansard/commons/1961/jun/19/st-helena-bahraini-prisoners', MQ='https://maritimequest.com/daily_event_archive/2005/sept/11_papanui.htm')
# What a site is: group, words in its English name, English and German kind. The first line that fits counts.
KINDS = [line.split(';') for line in '''F;Dutch landing;Landing of 1672;Landung von 1672
F;Holdfast;Landing of 1673;Landung von 1673
F;(Fort|Castle)$;Fort;Fort
F;Tower|tower;Gun tower;Geschützturm
F;Line;Line of defence;Verteidigungslinie
F;;Coastal battery;Küstenbatterie
N;Tomb;Grave;Grab
N;Camp;Camp of the guards;Lager der Wachen
N;;House of the exile;Haus des Exils
E;Chapel;Chapel;Kapelle
E;Cathedral;Cathedral;Kathedrale
E;;Church;Kirche
H;^Jamestown$;Town;Stadt
H;Hollow;Settlement;Siedlung
H;(House|Lodge)$;House;Haus
H;;Public building;Öffentliches Gebäude
L;burial;Burial ground;Gräberfeld
L;;Depot for freed Africans;Lager für befreite Afrikaner
P;Camp;Prisoner of war camp;Kriegsgefangenenlager
P;Cemetery;Cemetery;Friedhof
P;;Place of exile;Ort der Verbannung
S;signal|Alarm;Signal station;Signalstation
S;Cable;Telegraph station;Telegrafenstation
S;;Place of observation;Beobachtungsort
W;Airport;Airport;Flughafen
W;Wharf;Harbour;Hafen
W;;Work and traffic;Arbeit und Verkehr
X;Rebellion;Mutiny;Meuterei
X;Rockfall|rollers;Natural disaster;Naturkatastrophe
X;;Shipwreck;Schiffswrack
G;Forest;Forest;Wald
G;Waterfall;Waterfall;Wasserfall
G;Plain;Plain;Ebene
G;(Peak|Hill)$;Mountain;Berg
G;;Rock;Fels'''.split('\n')]


def year(text):
    return int(text.lstrip('~')), int(text.startswith('~'))


def sites():
    for line in (root / 'data/sthelena.txt').read_text().splitlines():
        if not line or line[0] == '#':
            continue
        head, en, de, text, german, books = line.split('|')
        what, first, last, at = head.split(' ')
        (since, about), rough = year(first), at.startswith('~')
        until, late = (END, 0) if last == '-' else year(last)
        lon, lat = map(float, at.lstrip('~').split(','))
        # Mountains and rocks have no beginning of their own.
        dates = [] if what[0] == 'G' and since == 1502 else [['d', since, 9, about, '']] if last == '-' or since == until else [['o', since, until, about or late, '']]
        if rough:
            text += ' Its position is approximate.'
            german += ' Die Lage ist nur ungefähr.'
        links = ['https://www.wikidata.org/wiki/' + b if re.match(r'Q\d', b) else SOURCES[b].format(lat=lat, lon=lon) for b in books.split(' ')]
        kind = next(i for i, (g, words, *_) in enumerate(KINDS) if g == what[0] and re.search(words, en))
        yield [kind, int(what[1]), since, until, dates, lon, lat, [en, de], [text, german], links]


def steps(points):
    found, x, y = [], 0, 0
    for lon, lat in points:
        a, b = round(lon * 1e5), round(lat * 1e5)
        if found and (a, b) == (x, y):
            continue
        found += [a - x, b - y]
        x, y = a, b
    return found


def ground(folder, sites):
    import contourpy
    import numpy as np
    import rasterio
    import shapely
    from PIL import Image

    def theme(name):
        return [(f, shapely.from_wkb(bytes.fromhex(f['geometry']))) for f in json.loads((folder / (name + '.json')).read_text())]

    def lines(shape, limit):
        for part in shapely.get_parts(shapely.simplify(shape, limit)):
            for piece in shapely.get_parts(part) if part.geom_type.startswith('Multi') else [part]:
                if piece.geom_type == 'LineString' and piece.length > limit * 2:
                    yield steps(piece.coords)

    land = [(f['class'], shape) for f, shape in theme('land') if f['class'] in ('island', 'islet')]
    rings = [part.exterior for _, shape in land for part in shapely.get_parts(shape)]
    coast = [steps(shapely.simplify(ring, .00004).coords) for ring in rings if ring.bounds[2] - ring.bounds[0] > .0006]
    island = max((part for _, shape in land for part in shapely.get_parts(shape)), key=lambda part: part.area)

    # The heights of both tiles in one grid, rows from north to south.
    blocks = []
    for name in ('north', 'south'):
        with rasterio.open(folder / (name + '.tif')) as tile:
            columns = [round((lon - tile.bounds.left) / tile.res[0]) for lon in (WEST, EAST)]
            rows = [min(tile.height, max(0, round((tile.bounds.top - lat) / tile.res[1]))) for lat in (NORTH, SOUTH)]
            blocks.append(tile.read(1)[rows[0]:rows[1], columns[0]:columns[1]])
            if name == 'north':
                step = tile.res[0]
                left, top = tile.bounds.left + columns[0] * step, tile.bounds.top - rows[0] * step
    heights = np.vstack(blocks)
    tall, wide = heights.shape
    fine = np.asarray(Image.fromarray(heights).resize((wide * 2, tall * 2), Image.Resampling.BICUBIC), dtype=np.float32)
    across = 111320 * np.cos(np.radians(15.96)) * step / 2
    down, right = np.gradient(fine, 110650 * step / 2, across)
    # Light from the north-west, softened with light from above, as on older relief maps.
    slope, facing = np.arctan(np.hypot(down, right) * 1.2), np.arctan2(down, -right)
    shade = np.clip(np.sin(np.radians(48)) * np.cos(slope) + np.cos(np.radians(48)) * np.sin(slope) * np.cos(np.radians(135) - facing), 0, 1)
    light = .52 + .62 * shade
    levels = [0, 120, 300, 430, 560, 700, 820]
    tints = np.array([(214, 187, 146), (217, 193, 152), (216, 202, 158), (190, 192, 139), (156, 176, 119), (124, 157, 101), (104, 141, 90)])
    colour = np.stack([np.interp(fine, levels, tints[:, i]) for i in range(3)], -1) * light[..., None]
    out.parent.mkdir(exist_ok=True)
    Image.fromarray(np.clip(colour, 0, 255).astype(np.uint8)).save(out.parent / 'relief.webp', quality=90, method=6)
    relief = [round(v, 6) for v in (left, top - tall * step, left + wide * step, top)]

    # Contours stop at the coast, because the heights at the foot of the cliffs are blurred.
    xs, ys = left + (np.arange(wide) + .5) * step, top - (np.arange(tall) + .5) * step
    draw, inside = contourpy.contour_generator(xs, ys, heights), island.buffer(-.0002)
    contours = []
    for height in range(50, 801, 50):
        for line in draw.lines(height):
            if len(line) > 12:
                contours += [[height, part] for part in lines(shapely.intersection(shapely.LineString(line), inside), .00006)]

    streams = [part for f, shape in theme('water') if f['subtype'] in ('stream', 'river') for part in lines(shape, .00004)]
    grade = dict(tertiary=0, unclassified=1, residential=1, service=1, track=2, path=2, footway=2, steps=2)
    # The roads to the airport and on its plain are of this century.
    plain = shapely.box(-5.664, -15.975, -5.63, -15.945)
    # Side streets outside Jamestown lead to houses of the last generations.
    town = shapely.box(-5.7205, -15.936, -5.711, -15.922)
    roads = []
    for f, shape in theme('roads'):
        name = (f['names'] or {}).get('primary') or ''
        since = 2013 if 'Airport' in name or 'Haul' in name or shape.intersects(plain) else 1829 if 'Ladder' in name else 1950 if f['class'] in ('residential', 'service') and not shape.intersects(town) else 0
        roads += [[grade[f['class']], since, part] for part in lines(shape, .00003)]

    # A building has the year of the site that stands in it or beside it.
    dated = [(shapely.Point(s[5], s[6]), s[2]) for s in sites if KINDS[s[0]][0] in 'FNEHPW' and s[3] == END or s[7][0] in ('Longwood House', 'The Briars', 'Bertrand’s Cottage', 'Hutt’s Gate')]
    earlier = {'Longwood House': 1743}
    names = {(s[5], s[6]): earlier.get(s[7][0]) for s in sites}
    buildings, taken = [], {}
    shapes = [shape for _, shape in theme('buildings')]
    for point, since in dated:
        near = min(shapes, key=lambda shape: shape.distance(point))
        if near.distance(point) < .00012:
            taken[id(near)] = names[point.x, point.y] or since
    for shape in shapes:
        for part in shapely.get_parts(shape):
            buildings.append([taken.get(id(shape), 0), steps(shapely.simplify(part.exterior, .000012).coords[:-1])])
    print(len(contours), 'contours,', len(streams), 'streams,', len(roads), 'roads,', len(buildings), 'buildings,', len(taken), 'dated')
    return dict(coast=sorted(coast, key=len, reverse=True), relief=relief, contours=contours, streams=streams, roads=roads, buildings=buildings)


if __name__ == '__main__':
    found = sorted(sites(), key=lambda s: s[1])
    if len(sys.argv) > 1:
        under = ground(Path(sys.argv[1]), found)
    else:
        under = {key: value for key, value in json.loads(out.read_text()).items() if key not in ('kinds', 'sites')}
    out.write_text(json.dumps(dict(kinds=[[g, en, de] for g, _, en, de in KINDS], **under, sites=found), ensure_ascii=False, separators=(',', ':')))
    print(len(found), 'sites,', out.stat().st_size, 'bytes')
