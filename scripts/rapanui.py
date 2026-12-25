"""Build the sites of Easter Island (Rapa Nui): python3 -I scripts/rapanui.py [SOURCES]

Reads data/rapanui.txt (sites with a text) and data/rapanui-more.txt (statues, platforms, caves, hills and
springs from open surveys) and writes public/rapanui/map.json. With SOURCES it first writes rapanui-more.txt
and the shapes of the island anew; without it the shapes of the last build stay.

SOURCES holds
  land, water, infrastructure, segment and building.parquet
                 Overture Maps for the island (OpenStreetMap, ODbL), as in scripts/plans.py
  ahu.shp, water.shp
                 platforms and measured fresh water: DiNapoli and others 2019, doi 10.1371/journal.pone.0210409,
                 supplements S2 and S5 (CC BY 4.0), UTM zone 12 south
  Mulch_Cleaned.tif
                 possible rock gardens: Davis and others 2024, doi 10.5061/dryad.gqnk98swd (CC0), UTM zone 12 south

map.json: kinds and sites as in scripts/malta.py. coast, gardens, lakes, rims, streams, cliffs, roads, tracks and
avenues are lists of lines in steps of 1/100000 degree. buildings.json holds today's houses in the same way.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from malta import thin

root = Path(__file__).resolve().parents[1]
out = root / 'public/rapanui/map.json'
MORE = root / 'data/rapanui-more.txt'
PLOS = 'https://doi.org/10.1371/journal.pone.0210409'
OSM = 'https://www.openstreetmap.org/#map=19/{lat}/{lon}'
ROUTLEDGE = 'https://www.gutenberg.org/ebooks/69807'
IMAGINA = 'https://imaginarapanui.com/en/easter-island-sightseeing/'
TRAVEL = 'https://www.easterisland.travel/places-to-visit/'
SOURCES = dict(
    OSM=OSM, WA=PLOS, WF=PLOS, RT=ROUTLEDGE, TG=TRAVEL + 'ahu-tongariki', RR=TRAVEL + 'rano-raraku', AN=TRAVEL + 'anakena', TH=TRAVEL + 'tahai',
    KT2=TRAVEL + 'ana-kai-tangata', OG=TRAVEL + 'orongo', KA=TRAVEL + 'rano-kau', PP=TRAVEL + 'puna-pau', CC=TRAVEL + 'catholic-church',
    MU='https://www.easterisland.travel/things-to-do/museum',
    IN=IMAGINA + 'easter-island-archaeology/ahu-nau-nau/', VI=IMAGINA + 'easter-island-archaeology/vinapu/', AH=IMAGINA + 'easter-island-archaeology/ahu-akahanga/',
    VH=IMAGINA + 'easter-island-archaeology/ahu-hanga-tee-vaihu/', PK=IMAGINA + 'easter-island-archaeology/ahu-te-pito-kura/', TP=IMAGINA + 'easter-island-archaeology/ahu-te-peu/',
    HK=IMAGINA + 'easter-island-archaeology/hanga-kioe/', HU=IMAGINA + 'easter-island-archaeology/ahu-huri-a-urenga/', PV=IMAGINA + 'easter-island-archaeology/papa-vaka/',
    PH=IMAGINA + 'easter-island-archaeology/pu-o-hiro/', CV=IMAGINA + 'easter-island-caves/',
    NT='https://www.pbs.org/wgbh/nova/lostempires/easter/explore/ahutongariki.html', AK='https://www.pbs.org/wgbh/nova/lostempires/easter/explore/ahuakivi.html',
    TA='https://pages.uoregon.edu/wsayres/easter_island/Tahai.html', RK='https://pages.uoregon.edu/wsayres/easter_island/RuaTokitoki.html',
    EV='https://orb.binghamton.edu/cgi/viewcontent.cgi?article=1043&context=anthropology_fac', KT='https://www.kon-tiki.no/en/heyerdahls-expeditions/easterisland',
    LI='https://pmc.ncbi.nlm.nih.gov/articles/PMC12654881/', OB='https://core.ac.uk/download/286811653.pdf', HT='https://faculty.washington.edu/plape/pacificarchaut12/Hunt%202007.pdf',
    BM='https://www.britishmuseum.org/about-us/british-museum-story/objects-news/moai', DA='https://www.dainst.org/forschung/projekte/noslug/5844',
    DE='https://publications.dainst.org/journals/efb/article/view/2204/6619', CB='https://www.cbsnews.com/news/moai-statue-found-easter-island-volcano-crater-dry-laguna',
    GO='https://easterisland.travel/easter-island-facts-and-info/history/ship-logs-and-journals/don-felipe-gonzalez-1770/',
    TC='https://www.theclinic.cl/2010/09/15/rapa-nui-una-historia-de-abusos/', UP='https://www.upi.com/amp/Archives/1987/08/17/Emergency-space-shuttle-landing-strip-opened/9293556171200/',
    AV='https://www.investigacion.patrimoniocultural.gob.cl/sites/www.investigacion.patrimoniocultural.gob.cl/files/2022-05/El_avion_en_rapa_nui_ctapa_baja.pdf')
# What a site is: group, words in its English name, English and German kind. The first line that fits counts.
KINDS = [line.split(';') for line in '''S;;Platform with moai standing again;Plattform mit wieder aufgerichteten Moai
A;^Moai;Fallen moai;Gestürzte Moai
A;;Stone platform (ahu);Steinplattform (Ahu)
M;quarry;Moai at the quarry of Rano Raraku;Moai am Steinbruch Rano Raraku
M;platform;Moai of a platform;Moai einer Plattform
M;;Single moai;Einzelner Moai
Q;^Rano Raraku;Quarry of the moai;Steinbruch der Moai
Q;Puna;Quarry of the red hats;Steinbruch der roten Hüte
Q;Orito;Obsidian quarry;Obsidiansteinbruch
Q;Rua;Quarry for adzes;Steinbruch für Beile
Q;;Moai at the quarry of Rano Raraku;Moai am Steinbruch Rano Raraku
B;Motu;Islet of the birdman race;Insel des Vogelmann-Wettlaufs
B;;Place of the birdman cult;Stätte des Vogelmannkults
V;Ava;Shrine of water;Wasserheiligtum
V;;Village;Dorf
C;Papa;Rock carvings;Felsbilder
C;Pu o;Sounding stone;Klangstein
C;;Cave;Höhle
W;^(Rano|Lake);Crater lake;Kratersee
W;[Ww]ell;Well;Brunnen
W;;Fresh water at the shore or inland;Süßwasser an der Küste oder im Inland
H;Motu;Islet;Insel
H;;Volcano or hill;Vulkan oder Hügel
N;Hanga Roa;Town;Ort
N;Church;Church;Kirche
N;airport;Airport;Flughafen
N;Museum;Museum;Museum
N;;Sheep ranch;Schafranch'''.split('\n')]
END = 2100
# Texts of the sites in rapanui-more.txt by their mark: English and German. # is the remark of the line.
TEXTS = dict(
    r=('One of the statues that never left the quarry. Number # of the island’s survey of archaeological sites.',
       'Eine der Statuen, die den Steinbruch nie verließen. Nummer # der archäologischen Bestandsaufnahme der Insel.'),
    m=('A moai of a platform. Most of these statues were overthrown between 1722 and about 1840 and lie where they fell, many face down. Number in the survey: #.',
       'Ein Moai einer Plattform. Die meisten dieser Statuen wurden zwischen 1722 und etwa 1840 umgestürzt und liegen, wo sie fielen, viele auf dem Gesicht. Nummer der Bestandsaufnahme: #.'),
    t=('A moai of a platform that was restored in the 20th century. Number in the survey: #.',
       'Ein Moai einer Plattform, die im 20. Jahrhundert wiederhergestellt wurde. Nummer der Bestandsaufnahme: #.'),
    w=('A moai far from any platform. Many such statues lie along the old roads that led away from Rano Raraku. Katherine Routledge thought they had lined these roads; others think they fell on the way. Number in the survey: #.',
       'Ein Moai weitab von jeder Plattform. Viele solcher Statuen liegen an den alten Wegen, die vom Rano Raraku wegführten. Katherine Routledge hielt sie für Figuren am Wegrand; andere meinen, sie seien unterwegs gestürzt. Nummer der Bestandsaufnahme: #.'),
    a=('One of the platforms on which moai stood. It is one of 93 that a study of 2019 compared with the springs of the island: they lie strikingly often near fresh water.',
       'Eine der Plattformen, auf denen Moai standen. Sie gehört zu 93, die eine Studie von 2019 mit den Quellen der Insel verglich: Sie liegen auffallend oft nahe am Süßwasser.'),
    c=('A cave or lava tube. People used many of them as homes, hiding places or graves.',
       'Eine Höhle oder Lavaröhre. Viele dienten als Wohnung, Versteck oder Grab.'),
    h=('One of the many small volcanic cones of the island.', 'Einer der vielen kleinen Vulkankegel der Insel.'),
    i=('An islet or rock off the coast.', 'Eine kleine Insel oder ein Felsen vor der Küste.'),
    s=('Fresh water seeps from the rock here. Researchers measured # grams of salt per litre; the open sea has about 35. The islanders drank such water, as the island has no lasting streams.',
       'Hier tritt Süßwasser aus dem Fels. Forscher maßen # Gramm Salz je Liter; das offene Meer hat etwa 35. Die Bewohner tranken solches Wasser, denn die Insel hat keine dauerhaften Bäche.'),
    p=('An old well or walled pool (puna). Researchers measured # grams of salt per litre; the open sea has about 35.',
       'Ein alter Brunnen oder gefasstes Becken (Puna). Forscher maßen # Gramm Salz je Liter; das offene Meer hat etwa 35.'))
# Mark: group, level, first year, dates, sources.
SORTS = dict(r=('M', 5, 1250, ['u', 1250, 1750, 0, ''], [OSM, SOURCES['LI']]), m=('M', 5, 1250, ['u', 1250, 1750, 0, ''], [OSM, ROUTLEDGE]), t=('M', 5, 1250, ['u', 1250, 1750, 0, ''], [OSM]),
             w=('M', 3, 1250, ['u', 1250, 1750, 0, ''], [OSM, ROUTLEDGE]), a=('A', 3, 1300, ['u', 1300, 1750, 0, ''], [PLOS]), c=('C', 4, 1200, None, [OSM]), h=('H', 4, -100000, None, [OSM]),
             i=('H', 4, -100000, None, [OSM]), s=('W', 4, 1200, None, [PLOS]), p=('W', 4, 1200, None, [PLOS]))
# What the names of the statues in rapanui-more.txt do not say.
HINTS = dict(r='quarry', m='platform', t='platform', w='')


def kind(group, name):
    return next(i for i, (g, words, *_) in enumerate(KINDS) if g == group and re.search(words, name))


def lines(path):
    return [line for line in path.read_text().splitlines() if line and line[0] != '#']


def sites():
    for line in lines(root / 'data/rapanui.txt'):
        head, en, de, text, german, books = line.split('|')
        what, first, last, at = head.split(' ')
        since, about, rough = int(first.lstrip('~')), int(first[0] == '~'), at[0] == '~'
        lon, lat = map(float, at.lstrip('~').split(','))
        until = END if last == '-' else int(last)
        dates = [] if since < -9999 else [['d', since, 9, about, '']] if last == '-' else [['o', since, until, about, '']]
        if rough:
            text += ' Its position is approximate.'
            german += ' Die Lage ist nur ungefähr.'
        links = [SOURCES[b].format(lat=lat, lon=lon) if b in SOURCES else 'https://www.wikidata.org/wiki/' + b for b in books.split(' ')]
        # Fallen statues lie there to this day.
        yield [kind(what[0], en), int(what[1]), since, END if what[0] in 'AQC' else until, dates, lon, lat, [en, de], [text, german], links]
    for line in lines(MORE):
        sort, at, en, de, remark = line.split('|')
        group, level, first, date, links = SORTS[sort]
        lon, lat = map(float, at.split(','))
        texts = [t.replace('#', remark.replace('.', ',') if german and sort in 'sp' else remark) for german, t in enumerate(TEXTS[sort])]
        if sort in 'mtwr' and remark == '-':
            texts = [t[:t.rindex('Num')].strip() for t in texts]
        yield [kind(group, HINTS.get(sort, en)), level, first, END, [date] if date else [], lon, lat, [en, de] if de else [en], texts, [u.format(lat=lat, lon=lon) for u in links]]


# From here on: only with SOURCES.
METRE = 1 / 111000
# The three roads of the statues after Katherine Routledge (1919), drawn through the statues that lie beside them.
AVENUES = [
    [(-109.2895, -27.1272), (-109.29088, -27.12853), (-109.29328, -27.13005), (-109.29446, -27.13043), (-109.29647, -27.13145), (-109.30329, -27.13421), (-109.30468, -27.13491), (-109.31305, -27.13505), (-109.31866, -27.13659),
     (-109.32131, -27.13672), (-109.32334, -27.13804), (-109.32754, -27.14078), (-109.33148, -27.14349), (-109.34003, -27.14573), (-109.35044, -27.15221), (-109.35340, -27.15324)],
    [(-109.2912, -27.1236), (-109.29716, -27.12246), (-109.29865, -27.12363), (-109.30443, -27.12386), (-109.31378, -27.12446), (-109.31759, -27.12268), (-109.32337, -27.12222), (-109.32600, -27.12084), (-109.33105, -27.11534),
     (-109.33532, -27.11485), (-109.34764, -27.10296)],
    [(-109.32337, -27.12222), (-109.32603, -27.12426), (-109.34183, -27.12710), (-109.37545, -27.12846)],
    [(-109.2912, -27.1236), (-109.29480, -27.12106), (-109.29803, -27.11828), (-109.29986, -27.11699), (-109.30329, -27.11532), (-109.30609, -27.11346), (-109.31141, -27.1089)]]


def steps(line):
    found, x, y = [], 0, 0
    for lon, lat in line:
        a, b = round(lon * 1e5), round(lat * 1e5)
        if not found or a != x or b != y:
            found += [a - x, b - y]
            x, y = a, b
    return found


def rounded(line, times=3):
    for _ in range(times):
        line = [line[0]] + [((a[0] * p + b[0] * (4 - p)) / 4, (a[1] * p + b[1] * (4 - p)) / 4) for a, b in zip(line, line[1:]) for p in (3, 1)] + [line[-1]]
    return line


def gardens(path):
    """Areas in which gardens cover at least a fifth of the ground within some 40 metres."""
    import cv2
    import numpy as np
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None
    from pyproj import Transformer
    there = Transformer.from_crs(32712, 4326, always_xy=True)
    share = cv2.GaussianBlur((np.array(Image.open(path)) < 200).astype(np.float32), (0, 0), 9)[::4, ::4]
    rings = []
    for ring in cv2.findContours((share > .2).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(ring) < 12:
            continue
        ring = cv2.approxPolyDP(ring, .8, True)[:, 0].astype(float)
        x, y = there.transform(656032.94 + (ring[:, 0] * 4 + .5) * 3.7, 7006598.24 - (ring[:, 1] * 4 + .5) * 3.7)
        ring = list(zip(x, y))
        rings.append(rounded(ring + ring[:1], 1))
    return rings


def extract(source):
    import pyarrow.parquet as pq
    import shapefile
    import shapely
    from pyproj import Transformer
    there = Transformer.from_crs(32712, 4326, always_xy=True)

    def rows(name):
        for r in pq.read_table(source / f'{name}.parquet').to_pylist():
            yield r, shapely.from_wkb(r['geometry']), (r['names'] or {}).get('primary') or '', dict(r.get('source_tags') or [])

    def parts(g):
        return [p for q in getattr(g, 'geoms', [g]) for p in ([q.exterior] if q.geom_type == 'Polygon' else [q] if q.geom_type in ('LineString', 'LinearRing') else [])]

    def far(a, b):
        return (((a[0] - b[0]) * .89) ** 2 + (a[1] - b[1]) ** 2) ** .5 / METRE

    def shorelike(g, limit=.00003):
        return [steps(thin(list(p.coords), limit)) for p in parts(g) if len(p.coords) > 3]
    named = [line.split('|') for line in lines(root / 'data/rapanui.txt')]
    named = [(h.split(' ')[0][0], tuple(map(float, h.split(' ')[3].lstrip('~').split(','))), en) for h, en, *_ in named]
    shapes = dict(coast=[], gardens=[steps(r) for r in gardens(source / 'Mulch_Cleaned.tif')], lakes=[], rims=[], streams=[], cliffs=[], roads=[], tracks=[], avenues=[steps(rounded(a)) for a in AVENUES])
    more, ahu, moai = [], [], []
    for r in shapefile.Reader(str(source / 'ahu.shp')).records():
        at = there.transform(r['POINT_X'], r['POINT_Y'])
        name = re.sub(r"\?|'$", '', r['Name']).strip()
        plain = not name or name == 'Unknown' or 'N. Coast' in name
        ahu.append((at, '' if plain else 'Ahu ' + name.replace('NauNau I', 'Nau Nau').replace("'", '’').replace(' - ', ' and ').replace('-', ' ')))
    for r, g, name, tags in rows('infrastructure'):
        if r['class'] == 'artwork' and name == 'Moai':
            number = re.sub(r'.*?: ?', '', tags.get('note', '')) or '-'
            moai.append(((g.x, g.y), number if re.search(r'\d', number) else '-'))
    platforms = [(at, name) for at, name in ahu] + [(at, en) for group, at, en in named if group in 'SA']
    again = [at for group, at, _ in named if group == 'S']
    for at, name in ahu:
        if not any(group in 'SA' and far(at, b) < 60 for group, b, _ in named):
            more.append(('a', at, name or 'Ahu', '', ''))
    for at, number in moai:
        if any(group == 'Q' and en in ('Tukuturi', 'Te Tokanga', 'Piro Piro', 'Hinariru') and far(at, b) < 6 for group, b, en in named):
            continue
        beside = sum(far(at, b) < 45 for b, _ in moai)
        near, name = min((far(at, b), i, n) for i, (b, n) in enumerate(platforms))[::2]
        # The names of rapanui.txt go first.
        name = next((n for b, n in platforms[len(ahu):] if far(at, b) < 110), name)
        if number.startswith('RR'):
            more.append(('r', at, 'Moai ' + number, '', number))
        elif near < 110 or beside > 3:
            title = ' of ' + name if near < 110 and name.startswith('Ahu ') else ' of a platform'
            german = ' von ' + name if near < 110 and name.startswith('Ahu ') else ' einer Plattform'
            sort = 't' if any(far(at, b) < 110 for b in again) else 'm'
            more.append((sort, at, 'Moai' + title, 'Moai' + german, number))
        else:
            more.append(('w', at, 'Moai', '', number))
    taken = {re.sub(r'\W', '', en).lower() for _, _, en in named}
    for r, g, name, tags in rows('land'):
        name = name.replace('ꞌ', '’').replace("'", '’').replace('ŋ', 'ng').replace('ʻ', '’')
        name = re.sub(r'^Islote \(Motu\)', 'Motu', name)
        middle = g.representative_point()
        at = middle.x, middle.y
        if r['class'] in ('island', 'islet') and g.geom_type != 'Point':
            shapes['coast'] += shorelike(g)
        elif r['class'] == 'volcanic_caldera_rim':
            shapes['rims'] += shorelike(g, .00005)
        elif r['class'] == 'cliff':
            shapes['cliffs'] += shorelike(g, .00005)
        elif r['class'] == 'wetland':
            # The floating mats on the lake of Rano Kau.
            shapes['lakes'] += shorelike(g)
        close = min(far(at, b) for group, b, _ in named)
        if r['class'] == 'cave_entrance' and close > 60 and 'Moai' not in name:
            plain = name in ('', 'Cueva', 'Lava Cave') or 'w/' in name
            more.append(('c', at, 'Cave' if plain else name.replace(' (salida)', ' (exit)').replace(' (entrada)', ' (entrance)'), 'Höhle' if plain else '', ''))
        elif r['class'] in ('peak', 'volcano') and name and close > 300:
            more.append(('h', at, name, '', ''))
        elif r['class'] == 'islet' and name.startswith('Motu') and close > 60:
            more.append(('i', at, name, '', ''))
    for r, g, name, tags in rows('water'):
        if r['subtype'] in ('lake', 'water') or r['subtype'] == 'pond' and shapely.area(g) > 2e-8:
            shapes['lakes'] += shorelike(g)
        elif r['subtype'] == 'stream':
            shapes['streams'] += shorelike(g)
    # Of measurements within 60 metres the freshest counts.
    seen = []
    found = [(float(r['Salinity_p']), r['Type'].lower(), there.transform(r['POINT_X'], r['POINT_Y'])) for r in shapefile.Reader(str(source / 'water.shp')).records() if r['Salinity_p'] is not None]
    for salt, sort, at in sorted(found):
        if salt > 28 or sort in ('lake', 'cave') or any(far(at, b) < 60 for b in seen):
            continue
        seen.append(at)
        if sort in ('puna', 'well', 'pool'):
            more.append(('p', at, 'Well or pool', 'Brunnen oder Becken', f'{salt:g}'))
        else:
            more.append(('s', at, 'Freshwater seep', 'Süßwasserquelle', f'{salt:g}'))
    for r, g, name, _ in rows('segment'):
        if r['class'] in ('tertiary', 'secondary', 'unclassified', 'residential', 'living_street'):
            shapes['roads'] += shorelike(g)
        elif r['class'] in ('track', 'path'):
            shapes['tracks'] += shorelike(g, .00005)
    houses = []
    for r, g, *_ in rows('building'):
        houses += [steps(list(p.coords)[:-1]) for p in parts(shapely.simplify(g, .00001))]
    more = sorted({(sort, round(at[0], 5), round(at[1], 5), en, de, remark) for sort, at, en, de, remark in more})
    MORE.write_text('# Written by scripts/rapanui.py from open surveys; do not edit. Each line: mark as in TEXTS there | longitude,\n# latitude | English name | German name if it differs | number of the statue or grams of salt per litre\n'
                    + ''.join(f'{sort}|{x:.5f},{y:.5f}|{en}|{de}|{remark}\n' for sort, x, y, en, de, remark in more))
    (out.parent / 'buildings.json').write_text(json.dumps(houses, separators=(',', ':')))
    return {name: sorted((s for s in shape if len(s) > 2), key=len, reverse=True) for name, shape in shapes.items()}


if __name__ == '__main__':
    out.parent.mkdir(exist_ok=True)
    shapes = extract(Path(sys.argv[1])) if len(sys.argv) > 1 else {k: v for k, v in json.loads(out.read_text()).items() if k not in ('kinds', 'sites')}
    found = sorted(sites(), key=lambda s: s[1])
    kinds = [[g, en, de] for g, _, en, de in KINDS]
    out.write_text(json.dumps(dict(kinds=kinds, **shapes, sites=found), ensure_ascii=False, separators=(',', ':')))
    print(len(found), 'sites,', {name: (len(s), sum(map(len, s)) // 2) for name, s in shapes.items()}, out.stat().st_size, 'bytes')
