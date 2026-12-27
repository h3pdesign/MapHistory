"""Build the places of the search for the longitude: python3 -I scripts/longitude.py

Reads data/longitude-places.txt and writes public/longitude/map.json with kinds and sites as in scripts/trade.py. A site ends
with the pages that src/longitudeMap.js names. The coast is empty, because the globe has it already."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
END = 2100
KINDS = dict(
    Z=('Zero meridian', 'Nullmeridian'), O=('Observatory or place measured from the sky', 'Sternwarte oder vom Himmel aus vermessener Ort'),
    K=('Clocks and their makers', 'Uhren und ihre Erbauer'), T=('Time signal', 'Zeitsignal'),
    W=('Ship lost or in distress', 'Schiff in Not oder verloren'))

sites = []
for line in (root / 'data/longitude-places.txt').read_text().splitlines():
    if not line or line[0] == '#':
        continue
    head, en, de, text, german, sources, pages = line.split('|')
    what, first, last, at = head.split(' ')
    since, until, rough = int(first.lstrip('~')), END if last == '-' else int(last.lstrip('~')), at.startswith('~')
    lon, lat = map(float, at.lstrip('~').split(','))
    # The year of an event, or the years in which the place had its part. A line that is still in use has no end.
    dates = [['d', since, 9, 0, '']] if since == until else [['o', since, 0 if last == '-' else until, int('~' in first + last), '']]
    if rough:
        text += ' The place is approximate.'
        german += ' Der Ort ist ungefähr.'
    assert all(book.startswith('https://') for book in sources.split(' ')), en
    sites.append([list(KINDS).index(what[0]), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german],
                  sources.split(' '), [page for page in pages.split(' ') if page != '-']])
sites.sort(key=lambda site: site[1])
out = root / 'public/longitude/map.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'kinds': [[group, *names] for group, names in KINDS.items()], 'coast': [], 'sites': sites}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(sites), 'sites')
