#!/usr/bin/env python3
"""Let the German name lead where a town was German: python3 scripts/german_names.py

Run it last, after scripts/medieval.py, denmark.py, germany.py, mongols.py or places.py: their sources know the towns only by
the names of today. It can run any number of times. data/german-names.txt lists the towns.

public/medieval, public/mongols   the German name takes the place of today's
public/denmark, public/germany    the German name until 1944, today's from 1945 on
public/places                     the cards bear the German name and tell today's
A town with a year in the list keeps its Polish name on the maps of the time before.
"""
import json, math, re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
towns = []
for line in (root / 'data/german-names.txt').read_text(encoding='utf-8').splitlines():
    if line and line[0] != '#':
        german, today, written, at, land, since = line.split('|')
        towns.append(dict(german=german, today=today, written=written, at=[float(v) for v in at.split(',')], land=land, since=int(since or 0)))


def near(town, lon, lat): return math.hypot((lon - town['at'][0]) * .6, lat - town['at'][1]) < .1


def plain(name): return re.sub(r' \(.*\)$', '', name).translate(str.maketrans('ąćęłńóśźżĄĆĘŁŃÓŚŹŻ', 'acelnoszzACELNOSZZ'))


# The town of a name of today, or with `german` also of a German one.
def find(name, lon, lat, german=False):
    return next((t for t in towns if near(t, lon, lat) and (plain(name) == plain(t['today']) or german and name == t['german'])), None)


def compact(value): return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def rows(file, edit):
    """Replace single rows in the text of a file, so that the rest of it stays as it is. edit gives pairs of old and new rows."""
    path = root / 'public' / file
    text = path.read_text(encoding='utf-8')
    pairs = edit(json.loads(text))
    for old, new in pairs:
        found = [w for w in (compact(old), json.dumps(old, ensure_ascii=False)) if w in text]
        assert found, (file, old)
        text = text.replace(found[0], ','.join(map(compact, new)), 1)
    path.write_text(text, encoding='utf-8')
    print(file, len(pairs))


def medieval(data):
    for row in data['places']:
        town = find(row[3], row[1], row[2])
        if town and not town['since'] and row[3] != town['german']:
            yield row, [[*row[:3], town['german'], '', *row[5:]]]


def plague(data):
    for row in data['plague']:
        town = find(row[3], row[1], row[2])
        if town and not town['since']:
            yield row, [[*row[:3], town['german']]]


def country(data):
    for row in data['towns']:
        town = row[1] < 1945 <= row[2] and find(row[5], row[3], row[4])
        if town and not town['since']:
            yield row, [[*row[:2], 1944, *row[3:5], town['german']], [row[0], 1945, *row[2:]]]


def cards(data):
    for row in data:
        # Records with a sort are sites such as castles or tombs, not the town.
        town = len(row) < 6 and find(row[2], row[0], row[1], True)
        if not town or town['since'] and row[2] != town['german']:
            continue
        new = [row[0], row[1], town['german'], row[3], ['l', town['today'], town['written'] or 0, town['land']]]
        if new != row:
            yield row, [new]


if __name__ == '__main__':
    rows('medieval/map.json', lambda d: list(medieval(d)))
    rows('mongols/map.json', lambda d: list(plague(d)))
    for name in ('denmark', 'germany'):
        rows(name + '/map.json', lambda d: list(country(d)))
    for cell in sorted({f"{math.floor(t['at'][0] / 10)}_{math.floor(t['at'][1] / 10)}" for t in towns}):
        rows(f'places/{cell}.json', lambda d: list(cards(d)))
