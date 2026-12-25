"""Build the sites of the Hawaiian Islands and of Tahiti with the Society Islands: python3 scripts/pacific.py [FOLDER]

Reads data/<id>.txt (sites with a text) and data/<id>-more.txt (more sites from Wikidata, CC0) for hawaii and tahiti
and writes public/<id>/map.json. FOLDER holds the themes land and water of Overture Maps for both groups
(OpenStreetMap, ODbL) as <id>-land.parquet and <id>-water.parquet, read with PyArrow and Shapely.
Without it coast, reefs, lava and fishponds of the last build stay.

map.json: kinds, coast and sites as scripts/malta.py writes them; reefs and ponds as rings of the same steps; lava as
first year or 0 if unknown, and rings. The signs of the groups are in src/hawaiiMap.js and src/tahitiMap.js.
"""
import json
import re
import sys
from pathlib import Path

from malta import thin, year

root = Path(__file__).resolve().parents[1]
END = 2100
NPS = 'https://www.nps.gov/'
CAILLOT = 'https://archive.org/details/histoiredelapoly00cail'
SOURCES = dict(
    A91='https://archive.org/details/briefhistoryofha1891alex', FOOT=NPS + 'havo/learn/historyculture/footprints.htm',
    HAVO=NPS + 'havo/learn/historyculture/puuloa.htm', PUHO=NPS + 'puho/learn/historyculture/index.htm',
    KALA=NPS + 'kala/learn/historyculture/index.htm', KAHOI=NPS + 'kaho/learn/historyculture/index.htm',
    HALE=NPS + 'hale/learn/historyculture/index.htm', HONO=NPS + 'hono/learn/historyculture/index.htm',
    V18='https://www.usgs.gov/volcanoes/kilauea/2018-lower-east-rift-zone-eruption-and-summit-collapse',
    ML='https://www.usgs.gov/volcanoes/mauna-loa', KAHO='https://www.kahoolawe.hawaii.gov/history.shtml',
    TSU='https://files.hawaii.gov/dbedt/economic/databook/2023-individual/05/052223.pdf',
    ARCH='https://www.archives.gov/education/lessons/hawaii-petition',
    LAHF='https://mauinow.com/2024/10/02/lahaina-wildfire-ruled-accidental-caused-by-downed-power-line-that-ignited-dry-vegetation/',
    MOL='https://www.cambridge.org/core/product/000020B908CAAB6AC53C55293ECEDA0E',
    UT='https://whc.unesco.org/document/156567', MT='https://paulturnbull.org/project/southseas/journals/marua/070.html',
    SS='https://paulturnbull.org/project/southseas/', ARII='https://www.pseudopodium.org/repress/tahiti/15.html',
    MW='https://core.ac.uk/download/483646816.pdf', DCP='https://www.service-public.pf/dcp/nos-sites-culturels-2/',
    TTM='https://www.tahititourisme.fr/?p=20464', OP='https://www.service-public.pf/dcp/2022/02/11/les-sites-archeologiques-restaures-de-la-vallee-dopunohu/',
    FA='https://pacificarchaeology.org/index.php/journal/article/view/279',
    EL='https://archive.org/details/polynesianresear04elli', ELL='https://archive.org/details/polynesianresear04elli',
    HEN='https://archive.org/details/30081001140304', CAI=CAILLOT, SPA='https://www.redalyc.org/pdf/5257/525753091001.pdf',
    EM='https://openresearch-repository.anu.edu.au/items/2b6883b5-866b-4a18-9737-d9edbd3e3ef8', AN='https://www.herodote.net/29_juin_1880-evenement-18800629.php',
    ATI='https://www.service-public.pf/dcp/2025/10/06/les-vestiges-de-la-rhumerie-datimaono-reveilles-hiroa-n-214-octobre-2025/',
    OM='https://welcome-tahiti.com/en/chinois-de-tahiti-des-premiers-migrants-a-la-naturalisation-1865-1973/', MET='https://www.metmuseum.org/essays/paul-gauguin-1848-1903',
    PP='https://ww2.dsm.museum/DSA/DSA07_1984_147152_Burmester.pdf', IBI='https://ibiblio.org/hyperwar/USN/Building_Bases/bases-24.html',
    MEM='https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-10/Tahitiens.pdf',
    NUC='https://www.linfodurable.fr/de-1966-1996-193-essais-nucleaires-en-polynesie-francaise-28046',
    LIB='https://libcom.org/article/1995-tahitians-campaign-stop-french-nuclear-testing',
    OLY='https://olympics.com/en/news/the-museum-of-tahiti-and-the-islands-reveals-the-history-of-surfing-in-its-exhibition-horue-waves-from-the-past-waves-from-the-present',
    POU='https://www.rnz.co.nz/international/pacific-news/369485/french-court-quashes-conviction-of-tahitian-separatist-leader',
    UN='https://news.un.org/en/story/2013/05/440012-general-assembly-adds-french-polynesia-un-decolonization-list',
    OS='https://www.openstreetmap.org/#map=17/{lat}/{lon}')
# What a site is: group, words in its English name, English and German kind. The first line that fits counts.
KINDS = dict(hawaii='''H;Refuge|refuge|Puʻuhonua;Place of refuge;Zufluchtsort
H;stones;Birth stones;Geburtssteine
H;;Heiau, a temple;Heiau, ein Tempel
V;[Ff]ishpond|Fish [Pp]ond|Loko|Kaloko|pond of;Fishpond;Fischteich
V;[Ff]ield|Ditch;Fields and water channels;Felder und Wasserkanäle
V;[Ss]lide|Complex;Course for sledges;Schlittenbahn
V;Cave;Cave;Höhle
V;Valley;Settled valley;Besiedeltes Tal
V;;Old settlement;Alte Siedlung
P;quarry;Quarry for stone tools;Steinbruch für Werkzeuge
P;[Pp]etroglyphs;Petroglyphs;Felsbilder
P;Footprints;Footprints;Fußspuren
P;;Archaeological site;Archäologische Stätte
B;[Mm]assacre;Massacre;Massaker
B;Cook;Fight;Gefecht
B;Rising;Rising;Aufstand
B;;Battle;Schlacht
K;Mausoleum;Royal tomb;Königsgrab
K;Lāhainā|Kamakahonu|Mokuʻula;Royal seat;Königssitz
K;Square;Memorial place;Gedenkort
K;Barracks;Barracks of the royal guard;Kaserne der königlichen Garde
K;;Palace or royal house;Palast oder Königshaus
E;Buddhist|Hongwanji|Jodo|Soto|Shingon|Shrine|Jinja|Jinsha|Daijingu|Taishakyo|Byodo|Chozen|Wood Valley|Zen;Buddhist temple or Shinto shrine;Buddhistischer Tempel oder Shinto-Schrein
E;Iraivan|Kadavul;Hindu temple;Hindutempel
E;Emanu;Synagogue;Synagoge
E;Kalaupapa;Settlement of the leprosy patients;Siedlung der Leprakranken
E;School;Mission school;Missionsschule
E;[Mm]ission;Mission;Mission
E;Cathedral;Cathedral;Kathedrale
E;Temple;Mormon temple;Mormonentempel
E;;Church;Kirche
L;Fort;Fort;Fort
L;;Landing place;Landeplatz
S;[Ll]ight;Lighthouse;Leuchtturm
S;Harbor;Harbour;Hafen
S;Tower;Harbour tower;Hafenturm
S;;Plantation or mill;Plantage oder Mühle
F;tsunami|Laupāhoehoe;Tsunami;Tsunami
F;Observatory;Observatory;Observatorium
F;^(Kīlauea|Mauna);Volcano;Vulkan
F;;Eruption or lava flow;Ausbruch oder Lavastrom
X;USS;Warship;Kriegsschiff
X;Cemetery;Cemetery;Friedhof
X;[Aa]irfield|Air|Strip|Field;Airfield;Flugplatz
X;Honouliuli;Internment camp;Internierungslager
X;Kahoʻolawe;Bombing range;Bombenziel
X;;Site of the armed forces;Stätte der Streitkräfte
N;^Honolulu$;Capital;Hauptstadt
N;Museum|Center;Museum;Museum
N;;Historic place;Historischer Ort''', tahiti='''M;Valley;Marae and old settlement;Marae und alte Siedlung
M;;Marae, a sacred court;Marae, ein heiliger Hof
V;[Bb]urials;Graves;Gräber
V;traps;Fish traps;Fischfallen
V;forts;Hill fort;Bergfestung
V;Archery;Archery platform;Bogenschützen-Plattform
V;;Old settlement;Alte Siedlung
L;;Landing place;Landeplatz
K;Battle;Battle;Schlacht
K;tombs;Royal tomb;Königsgrab
K;^Papeete$;Capital;Hauptstadt
K;Cathedral;Cathedral;Kathedrale
K;Mission;Mission;Mission
K;Mormon;Mormon temple;Mormonentempel
K;Chapel;Chapel;Kapelle
K;;Church;Kirche
W;^Fort;Fort;Fort
W;Siege;Siege;Belagerung
W;War;War;Krieg
W;;Battle;Schlacht
C;[Ll]ighthouse;Lighthouse;Leuchtturm
C;[Cc]emetery;Cemetery;Friedhof
C;Market;Market;Markt
C;Chim;Execution;Hinrichtung
C;;Plantation;Plantage
A;Museum;Museum;Museum
A;;Place of an artist or writer;Ort eines Künstlers oder Dichters
X;Bombardment;Bombardment;Beschießung
X;Airfield;Airfield;Flugplatz
X;;Site of the armed forces;Stätte der Streitkräfte
N;Airport;Airport;Flughafen
N;Museum;Museum;Museum
N;Assembly;Parliament;Parlament
N;;Surf break;Surfwelle''')
# West, south, east and north of the islands.
AREA = dict(hawaii=(-160.6, 18.8, -154.7, 22.35), society=(-152.4, -18, -149, -16.1))
# Years from which undated sites of a group show. Their cards say nothing about their age.
SINCE = dict(hawaii=dict(H=1500, V=1400, K=1820, E=1830, S=1870, X=1908, N=1890), tahiti=dict(K=1850, C=1860, N=1950))


def lines(name):
    return [line for line in (root / 'data' / name).read_text().splitlines() if line and line[0] != '#']


def link(book, lon, lat):
    if book.startswith('N:'):
        return NPS + 'places/' + book[2:] + '.htm'
    if re.fullmatch(r'Q\d+', book):
        return 'https://www.wikidata.org/wiki/' + book
    return SOURCES[book].format(lat=lat, lon=lon)


def sites(name, kinds):
    def kind(group, title):
        return next(i for i, (g, words, *_) in enumerate(kinds) if g == group and re.search(words, title))
    for line in lines(name + '.txt'):
        head, en, de, text, german, books = line.split('|')
        what, first, last, at = head.split(' ')
        (since, about), rough = year(first), at.startswith('~')
        lon, lat = map(float, at.lstrip('~').split(','))
        until = END if last == '-' else int(last)
        dates = [['d', since, 9, about, '']] if last == '-' or until == since else [['o', since, until, about, '']]
        # Volcanoes have no beginning on this map.
        if kinds[kind(what[0], en)][2] == 'Volcano':
            dates = []
        if rough:
            text += ' Its position is approximate.'
            german += ' Die Lage ist nur ungefähr.'
        # What happened in one year stays visible afterwards.
        yield [kind(what[0], en), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german], [link(b, lon, lat) for b in books.split(' ')]]
    for line in lines(name + '-more.txt'):
        group, first, at, item, en, de = line.split('|')
        lon, lat = map(float, at.split(','))
        since = int(first) if first else SINCE[name][group]
        yield [kind(group, en), 3 if group in 'FHKX' else 4, since, since if group == 'F' else END, [['d', since, 9, 0, '']] if first else [], lon, lat,
               [en, de] if de else [en], 0, [link('OS', lon, lat)] if item == 'OS' else item]


def ring(points, limit, least=.0006):
    points = thin(points, limit)
    if len(points) < 5 or max(p[0] for p in points) - min(p[0] for p in points) < least:
        return None
    steps, x, y = [], 0, 0
    for lon, lat in points:
        a, b = round(lon * 1e5), round(lat * 1e5)
        steps += [a - x, b - y]
        x, y = a, b
    return steps


def ground(folder, name):
    from pyarrow.parquet import read_table
    from shapely import wkb
    from shapely.ops import unary_union
    name = dict(tahiti='society').get(name, name)
    land = [(f, wkb.loads(f['geometry'])) for f in read_table(folder / f'{name}-land.parquet').to_pylist()
            if f['class'] in ('island', 'islet', 'reef', 'bare_rock')]
    # The extract can hold neighbours beyond the area.
    west, south, east, north = AREA[name]
    land = [(f, s) for f, s in land if west < s.centroid.x < east and south < s.centroid.y < north]
    outer = lambda shape, holes=False: [list(line.coords) for p in getattr(shape, 'geoms', [shape]) if p.geom_type == 'Polygon' for line in [p.exterior, *(p.interiors if holes else [])]]
    rings = lambda shapes, limit, least, holes=False: sorted((r for s in shapes for o in outer(s, holes) if (r := ring(o, limit, least))), key=len, reverse=True)
    islands = [s for f, s in land if f['class'] in ('island', 'islet')]
    # Reefs without the islands on them, and with their lagoons left free.
    reefs = unary_union([s.buffer(.0001) for f, s in land if f['class'] == 'reef' and s.area]).difference(unary_union([s for s in islands if s.area]))
    more = dict(coast=rings(islands, .00012, .0008), reefs=rings([reefs], .00018, .002, True))
    if name == 'hawaii':
        lava = {}
        for f, s in land:
            tags, title = dict(f['source_tags'] or []), (f['names'] or {}).get('primary') or ''
            if f['class'] != 'bare_rock' or s.area < 4e-5 or not (tags.get('geological') or tags.get('rock') == 'lava' or tags.get('start_date') or 'lava' in title.lower() or title == 'Keʻāmuku'):
                continue
            found = re.search(r'\d{4}', tags.get('start_date', '') + title)
            lava.setdefault(int(found[0]) if found else 0, []).append(s)
        more['lava'] = [[first, rings(shapes, .00025, .002)] for first, shapes in sorted(lava.items())]
        ponds = [wkb.loads(f['geometry']) for f in read_table(folder / f'{name}-water.parquet').to_pylist()
                 if re.search('Fishpond|^Loko (Wai|Ea)', (f['names'] or {}).get('primary') or '')]
        more['ponds'] = rings(ponds, .00004, .0002)
    return more


if __name__ == '__main__':
    for name in KINDS:
        out = root / f'public/{name}/map.json'
        kinds = [line.split(';') for line in KINDS[name].split('\n')]
        old = {} if len(sys.argv) > 1 else json.loads(out.read_text())
        more = ground(Path(sys.argv[1]), name) if len(sys.argv) > 1 else {k: old[k] for k in ('coast', 'reefs', 'lava', 'ponds') if k in old}
        found = sorted(sites(name, kinds), key=lambda s: s[1])
        out.parent.mkdir(exist_ok=True)
        out.write_text(json.dumps(dict(kinds=[[g, en, de] for g, _, en, de in kinds], **more, sites=found), ensure_ascii=False, separators=(',', ':')))
        print(name, len(found), 'sites,', sum(map(len, more['coast'])) // 2, 'points of', len(more['coast']), 'coasts,', len(more['reefs']), 'reefs,', out.stat().st_size, 'bytes')
