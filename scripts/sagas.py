"""Build the places of the Norse sagas: python3 -I scripts/sagas.py

Reads data/sagas.txt and writes public/sagas/map.json with kinds and sites as in scripts/malta.py. The coast is empty,
because the globe has it already."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
END = 2100
GUTENBERG, ARCHIVE = 'https://www.gutenberg.org/ebooks/', 'https://archive.org/details/'
SOURCES = dict(
    VO=GUTENBERG + '1152', FA=GUTENBERG + '33471', ED=GUTENBERG + '18947', SX=GUTENBERG + '1150', HE=GUTENBERG + '598', NJ=GUTENBERG + '597',
    LX=GUTENBERG + '17803', GR=GUTENBERG + '347', TH=ARCHIVE + 'the-saga-of-thidrek-of-bern', LO=ARCHIVE + 'threenorthernlo00magngoog',
    YN=ARCHIVE + 'sagalibrarydonei03snor', RA=ARCHIVE + 'ragnars-saga', EG=ARCHIVE + 'thestoryofegilskallagrigreen', EY=ARCHIVE + 'sagalibrary02unse',
    SA=ARCHIVE + 'sagalibrary01unse', GI=ARCHIVE + 'storygislioutla00dasegoog', OR=ARCHIVE + 'originesislandic02gudb', VI=ARCHIVE + 'findingofwinelan00reev',
    FO=ARCHIVE + 'talethrondgatec00powegoog', OK=ARCHIVE + 'orkneyingasaga00goudgoog', LE='https://etheses.durham.ac.uk/id/eprint/6397/',
    LJ='https://viking.ucla.edu/hrolf/archaeology.html', JB='https://lex.dk/Jomsborg', SN='https://snl.no/Hylestadportalen',
    RM='https://www.raa.se/app/uploads/2014/11/09.Runstenen-Ramsundsberget.pdf', IM='https://imuseum.im/search/collections/objects/mnh-museum-303798.html',
    AM='https://www.arnastofnun.is/en/arni-magnusson-collection',
    NT='https://nors.ku.dk/english/research/collections/arnamagnaean_collection/transfer_iceland/')
KINDS = dict(
    V=('Place of the heroes', 'Ort der Heldensagen'), K=('Place of kings and Jomsvikings', 'Ort der Könige und Jomswikinger'), R=('Place in the saga of Ragnar', 'Ort der Ragnarssaga'),
    I=('Place in the sagas of Icelanders', 'Ort der Isländersagas'), W=('Place in the Vinland sagas', 'Ort der Vinland-Sagas'), O=('Place on Orkney or the Faroes', 'Ort der Orkneys und Färöer'),
    P=('Sigurd in a picture', 'Sigurd im Bild'), M=('Where sagas were written and kept', 'Wo Sagas entstanden und bewahrt sind'))


def year(text):
    return int(text.lstrip('~')), int(text.startswith('~'))


sites = []
for line in (root / 'data/sagas.txt').read_text().splitlines():
    if not line or line[0] == '#':
        continue
    head, en, de, text, german, books = line.split('|')
    what, first, last, at = head.split(' ')
    (since, about), rough = year(first), at.startswith('~')
    until, late = (END, 0) if last == '-' else year(last)
    lon, lat = map(float, at.lstrip('~').split(','))
    dates = [['d', since, 9, about, '']] if last == '-' or since == until else [['o', since, until, about or late, '']]
    if rough:
        text += ' Its position is approximate.'
        german += ' Die Lage ist nur ungefähr.'
    sites.append([list(KINDS).index(what[0]), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german], [SOURCES[b] for b in books.split(' ')]])
sites.sort(key=lambda site: site[1])
out = root / 'public/sagas/map.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'kinds': [[group, *names] for group, names in KINDS.items()], 'coast': [], 'sites': sites}, ensure_ascii=False, separators=(',', ':')))
print(len(sites), 'sites')
