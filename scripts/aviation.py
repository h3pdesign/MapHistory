"""Build the places of early aviation: python3 -I scripts/aviation.py

Reads data/aviation-places.txt and writes public/aviation/map.json with kinds and sites as in scripts/malta.py. A site ends
with the ids of its aircraft, makers and airlines in src/aviationData.js. The coast is empty, because the globe has it already."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
END = 2100
KINDS = dict(
    F=('Flying field of the pioneers', 'Flugfeld der Pioniere'), P=('Airport', 'Flughafen'),
    S=('Harbour of flying boats', 'Hafen für Flugboote'), W=('Aircraft works', 'Flugzeugwerk'))

sites = []
for line in (root / 'data/aviation-places.txt').read_text().splitlines():
    if not line or line[0] == '#':
        continue
    head, en, de, text, german, sources, pages = line.split('|')
    what, first, last, at = head.split(' ')
    since, until, rough = int(first), END if last == '-' else int(last), at.startswith('~')
    lon, lat = map(float, at.lstrip('~').split(','))
    dates = [['o', since, until, 0, '']] if last != '-' else []
    if rough:
        text += ' The place is approximate.'
        german += ' Der Ort ist ungefähr.'
    sites.append([list(KINDS).index(what[0]), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german], sources.split(' '), pages.split()])
sites.sort(key=lambda site: site[1])
out = root / 'public/aviation/map.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'kinds': [[group, *names] for group, names in KINDS.items()], 'coast': [], 'sites': sites}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(sites), 'sites')
