"""Build the sites of Malta, Gozo and Comino: python3 -I scripts/malta.py [LAND]

Reads data/malta.txt (sites with a text) and data/malta-more.txt (more sites from Wikidata, CC0) and writes
public/malta/map.json. LAND is the land theme of Overture Maps for the islands as a JSON list, outlines
as well-known binary (OpenStreetMap, ODbL).
Without it the coast of the last build stays.

map.json: kinds as group, English, German; coast as rings of steps in 1/100000 degree; sites as kind, level, first
year, last year, dates of the card, longitude, latitude, names, text, sources. Levels are those of src/maltaMap.js.
"""
import json
import re
import struct
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'public/malta/map.json'
SOURCES = dict(
    F7='https://www.um.edu.mt/library/oar/handle/123456789/64217', M9='https://www.um.edu.mt/library/oar/handle/123456789/9224',
    C4='https://www.um.edu.mt/library/oar/handle/123456789/45212', TC='https://www.um.edu.mt/library/oar/handle/123456789/87955',
    RO='https://doi.org/10.1515/opar-2020-0122', PT='https://core.ac.uk/download/46604094.pdf',
    U130='https://whc.unesco.org/en/list/130', U131='https://whc.unesco.org/en/list/131', U132='https://whc.unesco.org/en/list/132',
    HB='https://heritagemalta.mt/explore/borg-in-nadur/', LJ='https://www.mpg.de/24496805/human-presence-in-malta-earlier-than-previously-thought',
    CH='https://sites.google.com/view/churches-chapels-of-malta/catacombs', OS='https://www.openstreetmap.org/#map=19/{lat}/{lon}')
# What a site is: group, words in its English name, English and German kind. The first line that fits counts.
KINDS = [line.split(';') for line in '''T;;Megalithic temple;Megalithtempel
G;Catacomb;Catacombs;Katakomben
G;catacomb;Catacombs;Katakomben
G;Abbatija;Catacombs;Katakomben
G;;Tombs of the temple age;Gräber der Tempelzeit
D;dolmen;Dolmen;Dolmen
D;;Standing stone;Menhir
S;cave;Cave;Höhle
S;Għar;Cave;Höhle
S;silos;Storage pits;Speichergruben
S;;Prehistoric village;Vorgeschichtliches Dorf
C;;Cart ruts;Schleifspuren
R;^(Melite|Gaulos)$;Ancient town;Antike Stadt
R;[Tt]omb;Phoenician or Punic tombs;Phönizische oder punische Gräber
R;tower;Punic or Roman tower;Punischer oder römischer Turm
R;villa;Roman villa or farm;Römische Villa oder Gutshof
R;Temple;Roman temple;Römischer Tempel
R;Tas-Silġ;Sanctuary;Heiligtum
R;Wardija;Sanctuary;Heiligtum
R;;Punic or Roman site;Punische oder römische Stätte
M;^(Mdina|Birgu|Senglea|Cospicua|Valletta|Floriana)$;Town;Stadt
M;Citadel;Citadel;Zitadelle
M;Stone;Arabic gravestone;Arabischer Grabstein
M;;Medieval site;Mittelalterliche Stätte
P;;Part of a fortification;Teil einer Befestigung
F;;Battery of the blockade of 1798–1800;Batterie der Blockade von 1798–1800
K;[Tt]ower;Coastal or private tower;Küsten- oder Privatturm
K;Battery;Coastal battery;Küstenbatterie
K;[Rr]edoubt;Redoubt;Redoute
K;[Ee]ntrenchment;Coastal wall;Küstenmauer
K;Fougasse;Fougasse, a stone mortar cut into the rock;Fougasse, ein Steinmörser im Fels
K;Gate;Gate;Tor
K;^Fort ;Fort;Fort
K;;Fortification;Befestigung
A;Auberge;Auberge, a house of the knights;Auberge, ein Haus der Ritter
A;Pal;Palace;Palast
A;Villa;Villa;Villa
A;Gate;Gate;Tor
A;[Gg]ate;Gate;Tor
A;;Historic building;Historisches Gebäude
E;[Cc]hapel;Chapel;Kapelle
E;Cathedral;Cathedral;Kathedrale
E;;Church;Kirche
W;[Mm]ill;Windmill;Windmühle
W;Mitħna;Windmill;Windmühle
W;[Aa]queduct;Aqueduct;Aquädukt
W;Granaries;Granaries;Kornspeicher
W;[Ss]alt;Salt pans;Salzpfannen
W;;Waterworks;Wasserbau
B;Cemetery;Cemetery;Friedhof
B;cemetery;Cemetery;Friedhof
B;[Ll]ighthouse;Lighthouse;Leuchtturm
B;Semaphore;Signal tower;Signalturm
B;Kenuna;Signal tower;Signalturm
B;Battery;British battery;Britische Batterie
B;Fort ;British fort;Britisches Fort
B;Lines;British line of forts;Britische Befestigungslinie
B;hospital;Hospital;Krankenhaus
B;;Building of the British period;Bau der britischen Zeit
X;RAF;Airfield;Flugplatz
X;air;Airfield;Flugplatz
X;strip;Airfield;Flugplatz
X;shelter;Air-raid shelter;Luftschutzraum
X;Memorial;Memorial;Denkmal
X;;Site of the Second World War;Stätte des Zweiten Weltkriegs'''.split('\n')]
GROUP = dict(P='K', F='B')
# Years from which undated sites of a group show. Their cards say nothing about their age.
SINCE = dict(E=1500, K=1566, A=1571, W=1674, B=1814)
END = 2100


def kind(group, name):
    return next(i for i, (g, words, *_) in enumerate(KINDS) if g == group and re.search(words, name))


def lines(name):
    return [line for line in (root / 'data' / name).read_text().splitlines() if line and line[0] != '#']


def year(text):
    return int(text.lstrip('~')), int(text.startswith('~'))


def sites():
    for line in lines('malta.txt'):
        head, en, de, text, german, books = line.split('|')
        what, first, last, at = head.split(' ')
        (since, about), rough = year(first), at.startswith('~')
        lon, lat = map(float, at.lstrip('~').split(','))
        until = END if last == '-' else int(last)
        # Dolmens and cart ruts have the usual or proposed time of their kind, never one of their own.
        if what[0] in 'DC':
            dates = ['u', since, until, 0, 'm']
        elif last == '-' or until == since:
            dates = ['d', since, 9, about, '']
        else:
            dates = ['o', since, until, about, '']
        if rough:
            text += ' Its position is approximate.'
            german += ' Die Lage ist nur ungefähr.'
        links = [SOURCES[b].format(lat=lat, lon=lon) if b in SOURCES else
                 'https://www.megalithic.co.uk/article.php?sid=' + b[3:] if b.startswith('sid') else
                 'https://www.wikidata.org/wiki/' + b for b in books.split(' ')]
        yield [kind(what[0], en), int(what[1]), since, until, [dates], lon, lat, [en, de], [text, german], links]
    known = {}
    for line in lines('malta-more.txt'):
        group, first, at, item, en, de = line.split('|')
        lon, lat = map(float, at.split(','))
        # Some churches have two items of the same name side by side.
        twins = known.setdefault(re.sub(r'\W+', '', en).lower(), [])
        if any(abs(lon - x) < .002 and abs(lat - y) < .002 for x, y in twins):
            continue
        twins.append((lon, lat))
        since, about = year(first) if first else (SINCE[group], 0)
        dates = [['d', since, 9, about, '']] if first else [['u', 1674, 1880, 0, 'm']] if re.search('[Mm]ill|Mitħna', en) else []
        # Parts of fortifications show last, after churches, windmills and houses.
        level = 5 if group == 'P' else 3 if group in 'KFB' else 4
        yield [kind(group, en), level, since, END, dates, lon, lat, [en, de] if de else [en], 0, item]


def thin(ring, limit):
    """Leaves out points that lie closer than the limit to the line between their neighbours."""
    keep = [False] * len(ring)
    keep[0] = keep[-1] = keep[len(ring) // 2] = True
    parts = [(0, len(ring) // 2), (len(ring) // 2, len(ring) - 1)]
    while parts:
        a, b = parts.pop()
        (ax, ay), (bx, by) = ring[a], ring[b]
        dx, dy = (bx - ax) * .81, by - ay
        size = dx * dx + dy * dy
        most, far = limit, None
        for i in range(a + 1, b):
            px, py = (ring[i][0] - ax) * .81, ring[i][1] - ay
            t = max(0, min(1, (px * dx + py * dy) / size)) if size else 0
            d = ((px - t * dx) ** 2 + (py - t * dy) ** 2) ** .5
            if d > most:
                most, far = d, i
        if far:
            keep[far] = True
            parts += [(a, far), (far, b)]
    return [p for p, k in zip(ring, keep) if k]


def outlines(data):
    """The outer rings of a polygon or of several, from well-known binary (little endian)."""
    def polygon(at):
        count, = struct.unpack_from('<I', data, at + 5)
        at += 9
        rings = []
        for _ in range(count):
            size, = struct.unpack_from('<I', data, at)
            flat = struct.unpack_from(f'<{size * 2}d', data, at + 4)
            rings.append(list(zip(flat[::2], flat[1::2])))
            at += 4 + size * 16
        return rings[0], at
    sort, count = struct.unpack_from('<II', data, 1)
    if sort == 3:
        return [polygon(0)[0]]
    found, at = [], 9
    for _ in range(count if sort == 6 else 0):
        ring, at = polygon(at)
        found.append(ring)
    return found


def coast(path):
    rings = []
    for f in json.loads(Path(path).read_text()):
        if f['class'] not in ('island', 'islet'):
            continue
        for ring in outlines(bytes.fromhex(f['geometry'])):
            ring = thin(ring, .00005)
            if len(ring) < 5 or max(p[0] for p in ring) - min(p[0] for p in ring) < .0008:
                continue
            steps, x, y = [], 0, 0
            for lon, lat in ring:
                a, b = round(lon * 1e5), round(lat * 1e5)
                steps += [a - x, b - y]
                x, y = a, b
            rings.append(steps)
    return sorted(rings, key=len, reverse=True)


if __name__ == '__main__':
    rings = coast(sys.argv[1]) if len(sys.argv) > 1 else json.loads(out.read_text())['coast']
    found = sorted(sites(), key=lambda s: s[1])
    out.parent.mkdir(exist_ok=True)
    kinds = [[GROUP.get(g, g), en, de] for g, _, en, de in KINDS]
    out.write_text(json.dumps(dict(kinds=kinds, coast=rings, sites=found), ensure_ascii=False, separators=(',', ':')))
    print(len(found), 'sites,', sum(map(len, rings)) // 2, 'points of', len(rings), 'coasts,', out.stat().st_size, 'bytes')
