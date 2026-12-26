"""Build the places of the U-boat war: python3 -I scripts/uboats.py

Reads data/uboats.txt, data/uboats-lost-ww1.txt and data/uboats-lost-ww2.txt and writes public/uboats/map.json with kinds
and sites as in scripts/malta.py, and with the lost boats: longitude, latitude, 1 if the place is only roughly known, and
the boats lost there as name, date, sign of the cause (see data/uboats-lost-ww1.txt), and by whom. The coast is empty,
because the globe has it already."""
import json
import math
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
END = 2100
KINDS = dict(
    B=('U-boat base', 'U-Boot-Stützpunkt'), Y=('Shipyard that built U-boats', 'Werft, die U-Boote baute'), S=('Sunk by a U-boat', 'Von einem U-Boot versenkt'),
    C=('Convoy battle', 'Geleitzugschlacht'), H=('Hunting the U-boats', 'Jagd auf die U-Boote'), M=('Museum or memorial', 'Museum oder Gedenkort'))
POINTS = 'N NxE NNE NExN NE NExE ENE ExN E ExS ESE SExE SE SExS SSE SxE S SxW SSW SWxS SW SWxW WSW WxS W WxN WNW NWxW NW NWxN NNW NxW'.split()


def lost(file):
    """The lost boats of one war, with bearings turned into positions."""
    marks, boats = {}, []
    for line in (root / 'data' / file).read_text().splitlines():
        if line.startswith('@ '):
            _, name, at = line.split(' ')
            marks[name] = tuple(map(float, at.split(',')))
        elif line and line[0] != '#':
            name, day, at, how, by = line.split('|')
            assert re.fullmatch(r'\d{4}-\d\d(-\d\d)?', day) and how in 'RGDNTMOABSXQUC', line
            rough, *way = at.startswith('~'), *at.lstrip('~').split(' ')
            if len(way) == 3:
                miles, point, mark = way
                lon, lat = marks.get(mark) or map(float, mark.split(','))
                angle, far = math.radians(POINTS.index(point) * 11.25), float(miles) / 60
                lon, lat = lon + far * math.sin(angle) / math.cos(math.radians(lat)), lat + far * math.cos(angle)
            else:
                lon, lat = map(float, way[0].split(','))
            assert -180 <= lon <= 180 and -80 <= lat <= 80, line
            boats.append((round(lon, 3), round(lat, 3), int(rough), [name, day, how, by]))
    return boats


sites = []
for line in (root / 'data/uboats.txt').read_text().splitlines():
    if not line or line[0] == '#':
        continue
    head, en, de, text, german, books = line.split('|')
    what, first, last, at = head.split(' ')
    since, until, rough = int(first), END if last == '-' else int(last), at.startswith('~')
    lon, lat = map(float, at.lstrip('~').split(','))
    dates = [['d', since, 9, 0, '']] if since == until else [] if last == '-' else [['o', since, until, 0, '']]
    if rough:
        text += ' Its position is approximate.'
        german += ' Die Lage ist nur ungefähr.'
    sites.append([list(KINDS).index(what[0]), int(what[1]), since, until, dates, lon, lat, [en, de], [text, german],
                  [book if book.startswith('https') else 'https://uboat.net/' + book for book in books.split(' ')]])
sites.sort(key=lambda site: site[1])

# Boats lost at the same place, such as a harbour, share a point.
spots = {}
for lon, lat, rough, boat in lost('uboats-lost-ww1.txt') + lost('uboats-lost-ww2.txt'):
    spot = spots.setdefault((lon, lat, boat[1] < '1919'), [lon, lat, rough, []])
    spot[2] |= rough
    spot[3].append(boat)
out = root / 'public/uboats/map.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'kinds': [[group, *names] for group, names in KINDS.items()], 'coast': [], 'sites': sites, 'lost': list(spots.values())}, ensure_ascii=False, separators=(',', ':')))
print(len(sites), 'sites,', sum(len(spot[3]) for spot in spots.values()), 'boats at', len(spots), 'places')
