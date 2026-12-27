"""Build the places of world trade: python3 -I scripts/trade.py

Reads data/trade-places.txt and writes public/trade/map.json with kinds and sites as in scripts/liners.py. A site ends with
its ships as name and id of the ships register. The coast is empty, because the globe has it already.
Run scripts/ships.mjs before it, from which the names come."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
END = 2100
KINDS = dict(
    P=('Port or market of world trade', 'Hafen oder Markt des Welthandels'), C=('Canal or strait', 'Kanal oder Meerenge'),
    G=('Place where goods came from', 'Ort, von dem Waren kamen'), M=('Place that remembers the slave trade', 'Ort, der an den Sklavenhandel erinnert'),
    W=('Ship found with its cargo', 'Mit seiner Ladung gefundenes Schiff'))
names = {ship['id']: ship['n'] for ship in json.loads((root / 'public/ships/index.json').read_text())}

sites = []
for line in (root / 'data/trade-places.txt').read_text().splitlines():
    if not line or line[0] == '#':
        continue
    head, en, de, text, german, sources, ships = line.split('|')
    what, first, last, at = head.split(' ')
    since, until, rough = int(first), END if last == '-' else int(last), at.startswith('~')
    lon, lat = map(float, at.lstrip('~').split(','))
    # The year of a wreck, or the years in which the place had its part in world trade.
    dates = [['d', since, 9, 0, '']] if what[0] == 'W' or since == until else [['o', since, 0 if last == '-' else until, 0, '']]
    if rough:
        text += ' The place is approximate.'
        german += ' Der Ort ist ungefähr.'
    assert all(book.startswith('https://') for book in sources.split(' ')), en
    sites.append([list(KINDS).index(what[0]), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german],
                  sources.split(' '), [[names[ship][0], ship] for ship in ships.split(' ') if ship != '-']])
sites.sort(key=lambda site: site[1])
out = root / 'public/trade/map.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'kinds': [[group, *names] for group, names in KINDS.items()], 'coast': [], 'sites': sites}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(sites), 'sites')
