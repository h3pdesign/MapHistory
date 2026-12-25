"""The old counties of England and Wales, with Scotland, Ireland and the Isle of Man, for maps of wars at home.

  from counties import load
  shapes = load(SOURCES)      {'Yorkshire': shape, …}, longitude and latitude

SOURCES holds ne_10m_admin_1_states_provinces.zip and ne_10m_admin_0_map_units.zip from
https://naturalearth.s3.amazonaws.com/10m_cultural/ (Natural Earth, public domain).

The counties are put together from today's units, so a border follows the present administrative line nearest to the
old one. Where one unit holds two old counties, an outline below parts them along rivers and hills. Detached parts of
counties are left out. The coast is that of public/britain/detail.json (GSHHG). Needs shapely 2.1 and pyshp.
"""
import json
from itertools import accumulate
from pathlib import Path
import shapefile
import shapely
from shapely.geometry import Polygon, box, shape
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
STEP = .03
WINDOW = box(-11.5, 49.4, 2.4, 61.5)
# County: today's units. A name with a number is a part from the list below.
COUNTIES = '''
Northumberland: Northumberland, North Tyneside, Newcastle upon Tyne
Durham: Durham, Gateshead, South Tyneside, Sunderland, Hartlepool, Stockton-on-Tees, Darlington
Cumberland: Cumbria 1
Westmorland: Cumbria 2
Lancashire: Cumbria 3, Lancashire, Blackpool, Blackburn with Darwen, Merseyside, Knowsley, Liverpool, Sefton, Wigan, Salford, Bolton, Manchester, Oldham, Rochdale, Bury
Yorkshire: North Yorkshire, York, East Riding of Yorkshire, Kingston upon Hull, Redcar and Cleveland, Middlesbrough, Leeds, Bradford, Wakefield, Calderdale, Kirklees, Barnsley, Sheffield, Rotherham, Doncaster
Cheshire: Cheshire West and Chester, Cheshire East, Halton, Warrington, Stockport, Trafford, Tameside
Derbyshire: Derbyshire, Derby
Nottinghamshire: Nottinghamshire, Nottingham
Lincolnshire: Lincolnshire, North Lincolnshire, North East Lincolnshire
Shropshire: Shropshire, Telford and Wrekin
Staffordshire: Staffordshire, Stoke-on-Trent, Wolverhampton, Walsall, Sandwell
Leicestershire: Leicestershire, Leicester
Rutland: Rutland
Northamptonshire: Northamptonshire, Peterborough
Herefordshire: Herefordshire
Worcestershire: Worcestershire, Dudley
Warwickshire: Warwickshire, Coventry, Birmingham, Solihull
Huntingdonshire: Cambridgeshire 1
Cambridgeshire: Cambridgeshire 2
Norfolk: Norfolk
Suffolk: Suffolk
Essex: Essex, Southend-on-Sea, Thurrock, Waltham Forest, Redbridge, Havering, Newham, Barking and Dagenham
Hertfordshire: Hertfordshire, Barnet
Middlesex: Westminster, Kensington and Chelsea, Hounslow, Ealing, Hammersmith and Fulham, City, Tower Hamlets, Enfield, Hillingdon, Brent, Harrow, Camden, Islington, Haringey, Hackney
Bedfordshire: Bedford, Central Bedfordshire, Luton
Buckinghamshire: Buckinghamshire, Milton Keynes, Slough
Oxfordshire: Oxfordshire 1
Berkshire: Oxfordshire 2, West Berkshire, Wokingham, Bracknell Forest, Royal Borough of Windsor and Maidenhead, Reading
Gloucestershire: Gloucestershire, South Gloucestershire, Bristol
Wiltshire: Wiltshire, Swindon
Somerset: Somerset, North Somerset, Bath and North East Somerset
Dorset: Dorset, Poole
Devon: Devon, Torbay, Plymouth
Cornwall: Cornwall, Isles of Scilly
Hampshire: Hampshire, Portsmouth, Southampton, Bournemouth, Isle of Wight
Surrey: Surrey, Wandsworth, Merton, Richmond upon Thames, Sutton, Lambeth, Southwark, Croydon, Kingston upon Thames
Sussex: East Sussex, Brighton and Hove, West Sussex
Kent: Kent, Medway, Bexley, Lewisham, Greenwich, Bromley
Anglesey: Anglesey
Caernarfonshire: Gwynedd 1, Conwy 1
Merioneth: Gwynedd 2
Denbighshire: Conwy 2, Denbighshire, Wrexham
Flintshire: Flintshire
Montgomeryshire: Powys 1
Radnorshire: Powys 2
Brecknockshire: Powys 3
Cardiganshire: Ceredigion
Carmarthenshire: Carmarthenshire
Pembrokeshire: Pembrokeshire
Glamorgan: Swansea, Neath Port Talbot, Bridgend, Vale of Glamorgan, Cardiff, Rhondda, Cynon, Taff, Merthyr Tydfil, Caerphilly
Monmouthshire: Monmouthshire, Newport, Torfaen, Blaenau Gwent
'''
# Unit | outlines of its parts in the order of their numbers. The last part is the rest.
CUTS = '''
Cumbria | -4,55.3 -4,54 -3.35,54.1 -3.24,54.30 -3.21,54.39 -3.10,54.45 -3.0,54.50 -2.9,54.58 -2.78,54.63 -2.7,54.66 -2.55,54.68 -2.35,54.69 -2,54.70 -2,55.3; -3.10,54.45 -3.0,54.50 -2.9,54.58 -2.78,54.63 -2.7,54.66 -2.55,54.68 -2.35,54.69 -2,54.70 -2,54.1 -2.8,54.1 -2.82,54.21 -2.93,54.27 -2.95,54.33 -2.98,54.42
Cambridgeshire | -.7,52.30 -.25,52.19 -.15,52.19 -.02,52.26 .02,52.33 0,52.40 .02,52.45 -.08,52.52 -.2,52.56 -.7,52.65
Oxfordshire | -2,51.68 -1.69,51.69 -1.55,51.695 -1.45,51.70 -1.37,51.75 -1.33,51.78 -1.27,51.75 -1.25,51.72 -1.24,51.68 -1.27,51.665 -1.18,51.65 -1.12,51.60 -1.13,51.55 -1.12,51.52 -1.0,51.47 -.8,51.45 -.7,52.3 -2,52.3
Gwynedd | -5,52.7 -4.45,52.84 -4.22,52.905 -4.12,52.92 -4.07,52.95 -4.03,53.02 -3.95,53.05 -3.85,53.02 -3.5,53.02 -3.5,53.5 -5,53.5
Conwy | -4.2,53.5 -3.8,53.5 -3.79,53.2 -3.78,53.1 -3.75,53.0 -3.7,52.8 -4.2,52.8
Powys | -4.1,52.43 -3.6,52.44 -3.45,52.42 -3.3,52.43 -3.1,52.45 -2.8,52.4 -2.8,53.1 -4.1,53.1; -4.1,52.43 -3.6,52.44 -3.45,52.42 -3.3,52.43 -3.1,52.45 -2.8,52.4 -2.8,52.08 -3.0,52.08 -3.15,52.06 -3.3,52.07 -3.38,52.13 -3.5,52.17 -3.65,52.23 -4.1,52.24
'''
numbers = lambda text: [tuple(map(float, p.split(','))) for p in text.split()]
polygons = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 1e-8]

def coast():
    data = json.loads((root/'public/britain/detail.json').read_text())
    rings = [Polygon([(x/10000, y/10000) for x, y in zip(accumulate(r[::2]), accumulate(r[1::2]))]) for r in data['land'] if len(r) > 6]
    return unary_union([shapely.make_valid(r) for r in rings])

def load(source):
    source, units = Path(source), {}
    for item in shapefile.Reader(str(source/'ne_10m_admin_1_states_provinces.zip')).iterShapeRecords():
        if item.record['geonunit'] in ('England', 'Wales'):
            units.setdefault(item.record['name'], []).append(shapely.make_valid(shape(item.shape.__geo_interface__)))
    units = {name: unary_union(shapes) for name, shapes in units.items()}
    for row in CUTS.strip().splitlines():
        name, outlines = [part.strip() for part in row.split('|')]
        rest = units.pop(name)
        outlines = outlines.split(';')
        for i, outline in enumerate(outlines, 1):
            area = Polygon(numbers(outline))
            units[f'{name} {i}'], rest = rest.intersection(area), rest.difference(area)
        units[f'{name} {len(outlines)+1}'] = rest
        assert all(not units[f'{name} {i}'].is_empty for i in range(1, len(outlines)+2)), name
    counties = {}
    for row in COUNTIES.strip().splitlines():
        county, names = row.split(':')
        names = names.replace('Rhondda, Cynon, Taff', 'Rhondda; Cynon; Taff')
        counties[county] = unary_union([units.pop(n.strip().replace(';', ',')) for n in names.split(',')])
    assert not units, f'left over: {list(units)}'
    others = {'Scotland': 'Scotland', 'N. Ireland': 'Ireland', 'Ireland': 'Ireland', 'Isle of Man': 'Isle of Man'}
    for item in shapefile.Reader(str(source/'ne_10m_admin_0_map_units.zip')).iterShapeRecords():
        name = others.get(item.record['NAME'])
        if name: counties[name] = unary_union([counties.get(name, Polygon()), shapely.make_valid(shape(item.shape.__geo_interface__)).buffer(.0005)])
    # Hand the strip between both coasts to the nearest county.
    land, known = coast().intersection(WINDOW), unary_union([c.buffer(.0005) for c in counties.values()])
    names, areas = list(counties), list(counties.values())
    pieces = []
    for part in polygons(land.difference(known)):
        w, s, e, n = part.bounds
        near = [i for i, area in enumerate(areas) if area.distance(part) < .001] if max(e-w, n-s) > STEP else [0]
        # A long strip along several counties is shared out in small squares.
        squares = [part] if len(near) < 2 else [part.intersection(box(w+i*STEP, s+j*STEP, w+(i+1)*STEP, s+(j+1)*STEP)) for i in range(int((e-w)/STEP)+1) for j in range(int((n-s)/STEP)+1)]
        pieces += [p for square in squares for p in polygons(square)]
    tree, gained = shapely.STRtree(areas), {name: [] for name in names}
    for piece, i in zip(pieces, tree.query_nearest([p.centroid for p in pieces], all_matches=False)[1]): gained[names[i]].append(piece)
    out, taken = {}, Polygon()
    for name, area in counties.items():
        area = unary_union([area.intersection(land), *gained[name]]).buffer(.0006).difference(taken).intersection(land)
        taken = unary_union([taken, area])
        out[name] = shapely.MultiPolygon(polygons(area))
    return out
