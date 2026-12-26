"""Build the places of the ocean liners: python3 -I scripts/liners.py

Reads data/liner-places.txt and writes public/liners/map.json with kinds and sites as in scripts/malta.py. A site ends with
its ships as name and id of the ships register. The coast is empty, because the globe has it already.
Run scripts/ships.mjs before it, from which the names come."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
END = 2100
KINDS = dict(
    P=('Port of the liners', 'Hafen der Liner'), Y=('Shipyard of liners', 'Werft für Liner'),
    L=('Place where a liner was lost', 'Ort, an dem ein Liner verloren ging'), M=('Liner kept as a museum or hotel', 'Als Museum oder Hotel erhaltener Liner'))
books = dict(line[1:].split(' ')[:2] for line in (root / 'data/liners.txt').read_text().splitlines() if line.startswith('@'))
names = {ship['id']: ship['n'] for ship in json.loads((root / 'public/ships/index.json').read_text())}

sites = []
for line in (root / 'data/liner-places.txt').read_text().splitlines():
    if not line or line[0] == '#':
        continue
    head, en, de, text, german, sources, ships = line.split('|')
    what, first, last, at = head.split(' ')
    since, until, rough = int(first), END if last == '-' else int(last), at.startswith('~')
    lon, lat = map(float, at.lstrip('~').split(','))
    # The date of a loss, or the years in which liners used the place.
    dates = [['d', since, 9, 0, '']] if what[0] == 'L' else [] if last == '-' else [['o', since, until, 0, '']]
    if rough:
        text += ' The place is approximate.'
        german += ' Der Ort ist ungefähr.'
    sites.append([list(KINDS).index(what[0]), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german],
                  [book if book.startswith('https') else books[book] for book in sources.split(' ')],
                  [[names[ship][0].split(', later')[0].split(', built')[0], ship] for ship in ships.split(' ')]])
sites.sort(key=lambda site: site[1])
out = root / 'public/liners/map.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'kinds': [[group, *names] for group, names in KINDS.items()], 'coast': [], 'sites': sites}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(sites), 'sites')
