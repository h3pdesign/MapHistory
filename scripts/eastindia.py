"""Build the world map of the East India Company: python3 -I scripts/eastindia.py FOLDER

Writes public/eastindia/map.json and detail.json, see scripts/colonial.py, from data/eastindia-world.txt. The states of
South Asia are drawn from public/southasia, so only the Company's lands outside are here. FOLDER holds
ne_10m_land.geojson, ne_10m_admin_1_states_provinces.geojson and ne_10m_admin_0_map_units.zip of Natural Earth.
Today's provinces stand for the lands of the treaties, which is close for the islands, Arakan and Tenasserim. Pegu ended
some way north of today's Bago, and at Bencoolen the Company held a strip along the coast.
Needs shapely, numpy and pyshp.
"""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
import shapefile
import shapely
from shapely.geometry import shape
from shapely.ops import unary_union
from colonial import build, coast
from sealanes import way

JAVA = 'Jawa Timur|Jawa Tengah|Jawa Barat|Jakarta Raya|Banten|Yogyakarta'
# Country, provinces of today, and the years of the Company and of the Crown.
LANDS = [
    ('Myanmar', 'Rakhine|Mon|Tanintharyi', 1826, 1857, True), ('Myanmar', 'Bago|Yangon|Ayeyarwady', 1853, 1857, True),
    ('Malaysia', 'Pulau Pinang', 1786, 1857, True), ('Malaysia', 'Melaka', 1825, 1857, True), ('Singapore', '', 1819, 1857, True),
    ('Indonesia', 'Bengkulu', 1685, 1824, False), ('Indonesia', JAVA, 1811, 1815, False), ('Yemen', '`Adan', 1839, 1857, True),
]


def lanes(text):
    """Each lane with its whole course around land."""
    for row in text.strip().splitlines():
        *head, stops = row.split('|')
        stops = [tuple(map(float, p.split(','))) for p in stops.split()]
        course = stops[:1]
        for a, b in zip(stops, stops[1:]):
            course += [*way(a, b), b]
        kind = 'e' if head[0].startswith('Enslaved') else 't'
        yield '|'.join([*head[:3], kind, *head[3:], ' '.join(f'{x:.3f},{y:.3f}' for x, y in course)])


def main(source):
    provinces = {}
    for f in json.loads((source / 'ne_10m_admin_1_states_provinces.geojson').read_text())['features']:
        p = f['properties']
        provinces.setdefault(p['admin'], []).append((p['name'], shapely.make_valid(shape(f['geometry']))))
    states = []
    for country, names, first, last, crown in LANDS:
        area = unary_union([g for name, g in provinces[country] if not names or name in names.split('|')])
        assert not area.is_empty, names
        if names == 'Bengkulu':
            shore = shapely.union_all([g.boundary for g in shapely.get_parts(shapely.from_geojson((source / 'ne_10m_land.geojson').read_text()))
                if g.intersects(area)])
            area = area.intersection(shore.buffer(.22))
        states.append(('E', first, last, area, True))
        if crown:
            states.append(('K', last + 1, 1874, area, True))
    for r in shapefile.Reader(str(source / 'ne_10m_admin_0_map_units.zip')).iterShapeRecords():
        if r.record['GEOUNIT'] == 'Saint Helena':
            island = min(shapely.get_parts(shapely.make_valid(shape(r.shape.__geo_interface__))), key=lambda g: g.distance(shapely.Point(-5.7, -15.95)))
            states += [('E', 1659, 1833, island, True), ('K', 1834, 1874, island, True)]
    assert any(s[1] == 1659 for s in states)
    text = (root / 'data/eastindia-world.txt').read_text().split('\n= ')
    parts = {block.split('\n', 1)[0].strip(): block.split('\n', 1)[1] for block in text[1:]}
    powers = dict(E=['#c0504d', 'East India Company', 'Ostindien-Kompanie'], K=['#d9a0a0', 'British Crown', 'Britische Krone'], N=['#d9822b', 'Netherlands', 'Niederlande'],
        P=['#2f7a4d', 'Portugal', 'Portugal'], F=['#3f5f9e', 'France', 'Frankreich'], D=['#8f6aa8', 'Denmark', 'Dänemark'])
    build(source, 'eastindia', [1600, 1874], powers, ['E', 'N', 'P', 'F', 'D'], states, parts['names'], parts['posts'], '\n'.join(lanes(parts['lanes'])), tolerance=.01, least=.0003)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
