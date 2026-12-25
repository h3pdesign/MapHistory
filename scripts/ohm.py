"""Borders of the Holy Roman Empire and its territories from OpenHistoricalMap: python3 scripts/ohm.py SOURCES

SOURCES holds planet.osm.pbf from https://planet.openhistoricalmap.org/planet/ (state of 2026-12-24), 1.5 GB. Writes
SOURCES/ohm.geojson: every boundary of Central Europe that was in use between 900 and 1806, down to the level of counties, with its number in
OpenHistoricalMap, first and last year, names, level and enclaves cut out. OpenHistoricalMap is CC0 except where a line
names another licence. Boundaries with lines under CC BY-SA or a non-commercial licence are left out.
Needs osmium and shapely 2.1, 5 GB of memory and about five minutes.

"python3 scripts/ohm.py SOURCES baltic" writes SOURCES/ohm-baltic.geojson instead: the lands around the Baltic from the Elbe to
Livonia until 1815, for the Teutonic Order and Prussia in borders.py.
"python3 scripts/ohm.py SOURCES britain" writes SOURCES/ohm-britain.geojson: the borders of England, Scotland, Wales and Northern Ireland
today with their course through the estuaries, for britain.py. Their lines are from OS Boundary-Line and the LSIB.
"python3 scripts/ohm.py SOURCES east" writes SOURCES/ohm-east.geojson: the Balkans and Anatolia until 1922, for balkans.py.
"python3 scripts/ohm.py SOURCES africa" writes SOURCES/ohm-africa.geojson: the states and colonies of Africa since 1780, for africastates.py.

germany.py and borders.py read the results with load(SOURCES).
"""
import json, re, sys
from pathlib import Path

import shapely
from shapely.geometry import LineString, mapping, shape
from shapely.ops import unary_union

REGION = shapely.box(1.5, 40.8, 24, 57)
BALTIC = shapely.box(5, 49, 33, 60.5)
EAST = shapely.box(12, 33.5, 48, 50)
AFRICA = shapely.box(-19, -36, 52, 38)

def year(text):
    found = re.match(r'\s*-?\d+', text or '')
    return int(found[0]) if found else None
def faces(lines):
    """The area within the lines. A ring within a ring is an enclave."""
    return shapely.build_area(unary_union([LineString(l) for l in lines]))
def load(source, name='ohm'):
    """All boundaries as [first year, last year, level, English name, German name, area, number]."""
    found = []
    for f in json.load(open(Path(source) / f'{name}.geojson'))['features']:
        p = f['properties']
        found.append((p['first'], p['last'], p['level'], p['en'], p['de'], shape(f['geometry']), p['id']))
    return found

def extract(source, region=REGION, name='ohm', end=1806, start=900, within=0):
    """Boundaries in use between start and end that have a point in the region, or at least this share of their points within it."""
    import osmium
    west, south, east, north = region.bounds
    file, bounds = str(source / 'planet.osm.pbf'), []
    for r in osmium.FileProcessor(file, osmium.osm.RELATION).with_filter(osmium.filter.KeyFilter('boundary')):
        first, last = year(r.tags.get('start_date')), year(r.tags.get('end_date'))
        if first is None or first >= end or last is not None and last < start or r.tags.get('admin_level', '0') not in '02345': continue
        bounds.append((r.id, first, last or 9999, dict(r.tags), [m.ref for m in r.members if m.type == 'w']))
    need, ways, nodes, at = {w for *_, ws in bounds for w in ws}, {}, set(), {}
    for w in osmium.FileProcessor(file, osmium.osm.WAY).with_filter(osmium.filter.IdFilter(need)):
        ways[w.id] = [n.ref for n in w.nodes], w.tags.get('license', '')
        nodes.update(ways[w.id][0])
    for n in osmium.FileProcessor(file, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(nodes)): at[n.id] = n.lon, n.lat
    features = []
    for ident, first, last, tags, members in bounds:
        lines = [[at[n] for n in ways[w][0] if n in at] for w in members if w in ways]
        lines = [l for l in lines if len(l) > 1]
        spots = [west < x < east and south < y < north for l in lines for x, y in l[::20]]
        if not any(spots) or sum(spots) < within * len(spots): continue
        if any(re.search(r'\bSA\b|\bNC\b|share|noncommercial', text, re.I) for text in [tags.get('license', ''), *(ways[w][1] for w in members if w in ways)]): continue
        area = shapely.set_precision(shapely.make_valid(faces(lines).simplify(.0008)) & region, 1e-5)
        if area.area < .002: continue
        title = tags.get('name', '')
        features.append(dict(type='Feature', geometry=mapping(area), properties=dict(id=ident, first=first, last=last, level=tags.get('admin_level', ''), en=tags.get('name:en') or title, de=tags.get('name:de') or title)))
    (source / f'{name}.geojson').write_text(json.dumps(dict(type='FeatureCollection', features=features), ensure_ascii=False), encoding='utf-8')
    print(len(features), 'boundaries')

def britain(source):
    """The lines that two countries of the British Isles share."""
    import osmium
    pairs = dict(scotland=(2874395, 2874396), wales=(2874395, 2697730), ulster=(2874715, 2873753))
    file, members, ways, at = str(source / 'planet.osm.pbf'), {}, {}, {}
    for r in osmium.FileProcessor(file, osmium.osm.RELATION).with_filter(osmium.filter.IdFilter({i for p in pairs.values() for i in p})):
        members[r.id] = {m.ref for m in r.members if m.type == 'w'}
    shared = {name: members[a] & members[b] for name, (a, b) in pairs.items()}
    for w in osmium.FileProcessor(file, osmium.osm.WAY).with_filter(osmium.filter.IdFilter(set().union(*shared.values()))): ways[w.id] = [n.ref for n in w.nodes]
    for n in osmium.FileProcessor(file, osmium.osm.NODE).with_filter(osmium.filter.IdFilter({n for w in ways.values() for n in w})): at[n.id] = n.lon, n.lat
    features = [dict(type='Feature', geometry=mapping(unary_union([LineString([at[n] for n in ways[w]]) for w in sorted(found)])), properties=dict(name=name)) for name, found in shared.items()]
    (source / 'ohm-britain.geojson').write_text(json.dumps(dict(type='FeatureCollection', features=features)))

def states(source, year):
    """The states and provinces of Europe in a year, with their level."""
    for f in json.load(open(source / 'ohm-europe.geojson'))['features']:
        about = f['properties']
        if about['level'] in ('2', '3', '4') and about['first'] <= year < about['last']: yield about['level'], shapely.make_valid(shape(f['geometry']))
def sharpen(source, areas, year, land):
    """Gives areas of HistoGIS, whose borders run straight for kilometres, the finer borders of OpenHistoricalMap in that year.

    areas is a dict. What has no counterpart with nearly the same land keeps its outline."""
    # OpenHistoricalMap counts the waters off the coast in, so only the land is compared.
    found = [area for _, area in states(source, year)]
    dry = [area & land for area in found]
    tree, result = shapely.STRtree(dry), {}
    for name, area in areas.items():
        own = area & land
        near = [i for i in tree.query(own) if own.area * .6 < dry[i].area < own.area / .6]
        share, best = max(((shapely.intersection(dry[i], own, grid_size=1e-6).area / shapely.union(dry[i], own, grid_size=1e-6).area, i) for i in near), default=(0, None))
        result[name] = found[best] if share > .6 else area
        if share <= .6: print(year, name, 'keeps its outline', round(share, 2))
    return result

if __name__ == '__main__' and 'britain' in sys.argv: britain(Path(sys.argv[1]))
elif __name__ == '__main__': extract(Path(sys.argv[1]), *((BALTIC, 'ohm-baltic', 1815) if 'baltic' in sys.argv else (EAST, 'ohm-east', 1923) if 'east' in sys.argv else (AFRICA, 'ohm-africa', 2100, 1780, .6) if 'africa' in sys.argv else ()))
