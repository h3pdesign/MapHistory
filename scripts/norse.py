"""Build the map of Norse Iceland and Greenland: python3 -I scripts/norse.py [FOLDER]

Reads data/norse.txt and data/norse-more.txt and writes public/norse/map.json. With FOLDER it first writes norse-more.txt
again from the survey of farms and summer farms in TransIce, Helgason and Júlíusson 2025, https://doi.org/10.5281/zenodo.17537206
(CC BY 4.0): farms.shp and shielings.shp with their tables. That step needs pyshp and pyproj.

map.json: kinds and sites as in scripts/malta.py. The coast is empty, because src/islands.js draws Iceland and Greenland.
norse-more.txt: F|name|lon,lat|owner in 1703 and X|name|lon,lat|its farm|ruins|first mention.
"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
more = root / 'data/norse-more.txt'
END = 2100
SURVEY = 'https://doi.org/10.5281/zenodo.17537206'
SOURCES = dict(
    LB='https://archive.org/details/booksettlementi00ellwgoog', LS='https://canadianmysteries.ca/sites/vinland/vikinglife/navigation/4571en.html',
    TH='https://archaeology.org/issues/online/collection/trenches-thingvellir-iceland', UT='https://whc.unesco.org/en/list/1152',
    VE='https://eaglehill.us/JONAonline/articles/JONA-Sp-5/18-Vesteinsson.shtml', AD='https://visitreykjavik.is/service/adalstraeti-settlement-exhibition',
    MV='https://uio.no/studier/emner/hf/ikos/MAS2300/v05/undervisningsmateriale/Pensum/McGovern%20et%20al%202005%20in%20press%20-%20Landscapes%20of%20Settlement.pdf',
    SM='https://www.smithsonianmag.com/smart-news/viking-dwelling-iceland-may-be-oldest-ever-found-180975176/',
    EI='https://canadianmysteries.uvic.ca/sites/vinland/archives/chapterinbook/4161en.html', TU='https://hurstwic.org/history/articles/daily_living/text/Turf_Houses.htm',
    GB='https://visitreykjavik.is/service/hofstadir-viking-settlement', HB='https://www.cambridge.org/core/product/BB550DA459E93282F2BF53073559E5D1/core-reader',
    SU='https://archaeology.org/issues/may-june-2017/features/iceland-surtshellir-viking-cave/', HE='https://www.spri.cam.ac.uk/library/catalogue/records/98160/',
    TL='https://www.medievalists.net/2022/11/medieval-iceland-a-timeline/', HR='https://guidetoiceland.is/connect-with-locals/regina/holar-in-hjaltadalur-in-north-iceland',
    RE='https://thjodminjasafn.is/en/baekur-og-syningarskrar/reykholt-the-church-excavations', OD='https://english.sagatrail.is/?p=1012',
    CE='https://doaj.org/article/3456bcd98d224f2c917b55a6d38035cb', BU='https://eaglehill.us/JONAonline/articles/JONA-Sp-7/19-Price.shtml',
    MO='https://nat.is/monestaries-convents-churches-around-iceland/', MD='https://www.mdpi.com/2077-1444/14/6/778',
    GA='https://eaglehill.us/JONAonline/articles/JONA-Vol-1/10-Harrison,%20Roberts,%20and%20Adderley.shtml',
    WA='https://deremilitari.org/2016/09/warfare-in-thirteenth-century-iceland/', FM='https://nat.is/?p=29715',
    NJ='https://www.gutenberg.org/ebooks/17919', LX='https://www.gutenberg.org/files/17803/17803-h/17803-h.htm',
    UN='https://whc.unesco.org/document/155721', JA='https://www.eaglehill.us/JONAonline/articles/JONA-Sp-3/10-Arneborg.shtml',
    TR='https://trap.gl/en/historie/the-norse/', TO='https://doi.org/10.5281/zenodo.10806222', DR='https://pmc.ncbi.nlm.nih.gov/articles/PMC8942370',
    MS='https://scispace.com/pdf/marine-shielings-in-medieval-norse-greenland-25eemhac87.pdf', SC='https://eprints.gla.ac.uk/201719/7/201719.pdf',
    WI='https://www.cam.ac.uk/research/news/lost-norse-of-greenland-fuelled-the-medieval-ivory-trade-ancient-walrus-dna-suggests',
    LA='https://parks.canada.ca/lhn-nhs/nl/meadows')
# What a site is: group, words in its English name, English and German kind. The first line that fits counts.
KINDS = [line.split(';') for line in '''T;;Assembly place;Thingplatz
S;höfði$;First winter camp;Erstes Winterlager
S;;Farm of a first settler, about 870–930;Hof eines ersten Siedlers, um 870–930
H;Surtshellir;Cave;Höhle
H;;Excavated hall or farm;Ausgegrabene Halle oder Hof
C;Skálholt|Hólar;See of a bishop;Bischofssitz
C;Keldudalur|Skeljastaðir;Early churchyard;Früher Friedhof
C;;Church farm;Kirchhof
M;convent;Convent;Nonnenkloster
M;;Monastery;Kloster
G;;Viking Age graves;Gräber der Wikingerzeit
W;Gásir;Trading place;Handelsplatz
W;;Landmark for sailors;Landmarke für Seefahrer
B;;Battle;Schlacht
L;;Farm in the sagas;Hof aus den Sagas
E;Vatnahverfi|Middle;Farm district;Siedlungsgebiet
E;578;Lake with climate record;See als Klimaarchiv
E;;Norse farm in Greenland;Nordischer Hof in Grönland
N;L’Anse;Norse camp in America;Nordisches Lager in Amerika
N;Hvarf;Landmark for sailors;Landmarke für Seefahrer
N;Norðursetur;Hunting grounds;Jagdgründe
N;;Trace of hunting voyages;Spur der Jagdfahrten
F;;Old farm site, surveyed;Alte Hofstelle aus einer Vermessung
X;;Summer farm (shieling);Sommerhof (Sel)'''.split('\n')]
# Owners of farms in the land register of 1703.
OWNERS = {'P': ('private property', 'Privatbesitz'), 'K': ('property of the crown', 'Besitz der Krone'), 'B': ('the living of a parish priest', 'Pfründe eines Pfarrers'),
          'S': ('property of the see of Skálholt', 'Besitz des Bistums Skálholt'), 'H': ('property of the see of Hólar', 'Besitz des Bistums Hólar'),
          'C': ('property of a private church', 'Besitz einer Eigenkirche'), 'O': ('owned by the farmer', 'Eigentum des Bauern')}
OWNED = {'Private property': 'P', 'Crown property': 'K', 'Beneficium': 'B', 'Skálholt See': 'S', 'Hólar See': 'H', 'Private church property': 'C', 'Owner-occupied': 'O'}


def survey(folder):
    import pyproj
    import shapefile
    grid = pyproj.Transformer.from_crs(pyproj.CRS.from_wkt((Path(folder) / 'farms.prj').read_text()), 4326, always_xy=True).transform
    read = lambda name, code: shapefile.Reader(str(Path(folder) / name), encoding=code, encodingErrors='replace').iterShapeRecords()
    clean = lambda text: ' '.join(str(text or '').replace('|', '/').split())
    farms, lines = {}, ['# Farms and summer farms of Iceland, written by scripts/norse.py from TransIce (CC BY 4.0). Do not edit.']
    for item in read('farms.shp', 'cp1252'):
        r, (lon, lat) = item.record, grid(*item.shape.points[0])
        name = clean(r['place_name'])
        farms[r['id']] = name
        if name:
            lines.append(f"F|{name}|{lon:.5f},{lat:.5f}|{OWNED.get(clean(r['owner_1703']), '')}")
    for item in read('shielings.shp', 'utf8'):
        r, (lon, lat) = item.record, grid(*item.shape.points[0])
        first = clean(r['first_ment'])
        lines.append(f"X|{clean(r['place_name'])}|{lon:.5f},{lat:.5f}|{farms.get(r['farm_id'], '')}|{r['no_of_ruin'] or ''}|{first}")
    more.write_text('\n'.join(lines) + '\n')


def year(text):
    return int(text.lstrip('~')), int(text.startswith('~'))


def number(group, name):
    return next(i for i, (g, words, *_) in enumerate(KINDS) if g == group and re.search(words, name))


def written():
    for line in (root / 'data/norse.txt').read_text().splitlines():
        if not line or line[0] == '#':
            continue
        head, en, de, text, german, books = line.split('|')
        what, first, last, at = head.split(' ')
        (since, about), rough = year(first), at.startswith('~')
        until, late = (END, 0) if last == '-' else year(last)
        lon, lat = map(float, at.lstrip('~').split(','))
        # The first settlers have no year of their own, see the name of their kind.
        dates = [] if since == 870 or what == 'N2' or what == 'W2' else [['d', since, 9, about, '']] if last == '-' or since == until else [['o', since, until, about or late, '']]
        if rough:
            text += ' Its position is approximate.'
            german += ' Die Lage ist nur ungefähr.'
        yield [number(what[0], en), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german], [SOURCES[b] for b in books.split(' ')]]


def surveyed(known):
    for line in more.read_text().splitlines():
        if line[0] == '#':
            continue
        group, name, at, *rest = line.split('|')
        lon, lat = map(float, at.split(','))
        if group == 'F':
            if any(abs(lon - a) < .012 and abs(lat - b) < .005 for a, b in known):
                continue
            en, de = 'Farm site from a survey of the land. It is not dated and may be younger than the Viking Age.', 'Hofstelle aus einer Vermessung des Landes. Sie ist nicht datiert und kann jünger als die Wikingerzeit sein.'
            if rest[0]:
                one, two = OWNERS[rest[0]]
                en += f' In 1703 the farm was {one}.' if rest[0] != 'O' else ' In 1703 the farmer owned it.'
                de += f' 1703 war der Hof {two}.'
        else:
            farm, ruins, first = rest
            en, de = 'Here milk was made into butter and cheese in summer.', 'Hier wurde im Sommer Milch zu Butter und Käse verarbeitet.'
            if farm:
                en, de = f'{en} It belonged to the farm {farm}.', f'{de} Das Sel gehörte zum Hof {farm}.'
            if ruins:
                en += f' {ruins} ruins are left.' if ruins != '1' else ' One ruin is left.'
                de += f' {ruins} Ruinen sind erhalten.' if ruins != '1' else ' Eine Ruine ist erhalten.'
            if first == '1703':
                en, de = en + ' It is listed in the land register of 1703.', de + ' Es steht im Grundbuch von 1703.'
            elif first:
                en, de = en + f' First mentioned in the {int(first) // 100 + 1}th century.', de + f' Zuerst genannt im {int(first) // 100 + 1}. Jahrhundert.'
            else:
                en, de = en + ' It is not dated.', de + ' Es ist nicht datiert.'
        name = name or 'Sel'
        yield [number(group, name), 4 if group == 'F' else 5, 870, END, [], lon, lat, [name, name], [en, de], [SURVEY]]


if __name__ == '__main__':
    if len(sys.argv) > 1:
        survey(sys.argv[1])
    sites = list(written())
    sites += surveyed([site[5:7] for site in sites])
    sites.sort(key=lambda site: site[1])
    used = sorted({site[0] for site in sites})
    for site in sites:
        site[0] = used.index(site[0])
    out = root / 'public/norse/map.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps({'kinds': [[KINDS[i][0], *KINDS[i][2:]] for i in used], 'coast': [], 'sites': sites}, ensure_ascii=False, separators=(',', ':')))
    print(len(sites), 'sites', out.stat().st_size // 1024, 'KB')
