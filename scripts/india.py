"""Build the map of India in eleven periods, from the Indus cities to the Mughals, in public/india.

Usage: python3 scripts/india.py SOURCES   (needs NumPy and Shapely 2.1)

SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (Seshat, CC BY 4.0)
  ne_10m_land.geojson  https://github.com/nvkelso/natural-earth-vector (Natural Earth, public domain)

Periods have the same ids and years as the campaigns in data/campaigns/india.txt. Points count from
the one before, in 1/1000 of a degree (detail: 1/10000), as in rome.py.
"""
import collections, gzip, json, re, sys
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString, box, shape
from shapely.ops import linemerge, polygonize, unary_union
from realms import fine
from shore import offshore

root = Path(__file__).resolve().parents[1]
source, out = Path(sys.argv[1]), root / 'public/india'
out.mkdir(exist_ok=True)

# Period, year of the borders, then its realms: name in Cliopatria | English | German | place of the name if set by hand.
# The first realm of a period is its leading one.
periods = '''
= indus -2200
Indus Valley Civilization|Indus civilisation|Indus-Kultur|71.6,27.6
= buddha -500
Magadha - Haryanka Dynasty|Magadha|Magadha
Janapada of Avanti|Avanti|Avanti
Janapada of Malla|Malla|Malla
Janapada of Vajji|Vajji|Vajji
Janapada of Cedī|Chedi|Chedi
Janapada of Kuru|Kuru|Kuru
Janapada of Kosala|Kosala|Kosala
Janapada of Matsya|Matsya|Matsya
Janapada of Surasena|Surasena|Surasena
Janapada of Pañcāla|Panchala|Panchala
Janapada of Vatsa|Vatsa|Vatsa
Janapada of Kāśī|Kashi|Kashi
Janapada of Aśmaka|Ashmaka|Ashmaka
Achaemenid Empire|Persian Empire|Perserreich|69.6,31.5
= maurya -250
Maurya Empire|Maurya Empire|Maurya-Reich
Early Cheras|Cheras|Chera
Early Pandyas|Pandyas|Pandya
Early Cholas|Cholas|Chola
Anurādhapura|Anuradhapura|Anuradhapura
= kushan 150
Kushan Empire|Kushan Empire|Kuschan-Reich|77,28.6
Satavahana Dynasty|Satavahanas|Satavahana
Western Satraps|Western Satraps|Westliche Satrapen
Indo-Scythians|Indo-Scythians|Indo-Skythen
Early Cheras|Cheras|Chera
Early Pandyas|Pandyas|Pandya
Early Cholas|Cholas|Chola
Anurādhapura|Anuradhapura|Anuradhapura
= gupta 400
Gupta Empire|Gupta Empire|Gupta-Reich
Western Satraps|Western Satraps|Westliche Satrapen
Vakataka Kingdom|Vakatakas|Vakataka
Kadamba Empire|Kadambas|Kadamba
Late Pallava Empire|Pallavas|Pallava
Kalabhra Dynasty|Kalabhras|Kalabhra
Kamarupa Kingdom|Kamarupa|Kamarupa
Kidarites|Kidarites|Kidariten
Anurādhapura|Anuradhapura|Anuradhapura
= harsha 640
Harsha's Empire|Harsha’s empire|Reich Harshas
Chalukya Dynasty|Chalukyas|Chalukya
Late Pallava Empire|Pallavas|Pallava
Pandya Dynasty|Pandyas|Pandya
Maitraka Dynasty|Maitrakas|Maitraka
Kamarupa Kingdom|Kamarupa|Kamarupa
Turk Shahis|Turk Shahis|Turk-Schahi
Kashmir|Kashmir|Kaschmir
Anurādhapura|Anuradhapura|Anuradhapura
= chola 1030
Chola Empire|Chola Empire|Chola-Reich|79,12.2
Western Chalukya Empire|Western Chalukyas|Westliche Chalukya
Ghaznavid Empire|Ghaznavids|Ghaznawiden|69.6,32.4
Paramara Dynasty|Paramaras|Paramara
Chaulukya Dynasty|Chaulukyas|Chaulukya
Chauhan Dynasty|Chauhans|Chauhan
Chandela Kingdom|Chandellas|Chandella
Gurjara-Pratihara Dynasty|Pratiharas|Pratihara
Pala Empire|Palas|Pala
Kamarupa Kingdom|Kamarupa|Kamarupa
Lohara Dynasty|Kashmir|Kaschmir
Sind-Habbari Dynasty|Sindh|Sindh
Chandra Dynasty||
= delhi 1335
Tughlaq Dynasty|Sultanate of Delhi|Sultanat von Delhi
Hoysala Kingdom|Hoysalas|Hoysala
Eastern Ganga Kingdom|Eastern Gangas|Östliche Ganga
Kashmir|Kashmir|Kaschmir
Jaffna kingdom|Jaffna|Jaffna
Ceylon kingdoms|Gampola|Gampola
= vijayanagara 1500
Vijayanagara Empire|Vijayanagara|Vijayanagara
Lodi Dynasty|Sultanate of Delhi|Sultanat von Delhi
Sultanate of Bengal|Bengal|Bengalen
Bijapur Sultanate|Bijapur|Bijapur
Ahmadnagar Sultanate|Ahmadnagar|Ahmadnagar
Berar Sultanate|Berar|Berar
Bidar Sultanate|Bidar|Bidar
Sind-Samma Dynasty|Sindh|Sindh
Kashmiri Sultanate|Kashmir|Kaschmir
Kingdom of Kotte|Kotte|Kotte
Jaffna kingdom|Jaffna|Jaffna
= mughal 1605
Mughal Empire|Mughal Empire|Mogulreich
Bijapur Sultanate|Bijapur|Bijapur
Golconda Sultanate|Golconda|Golkonda
Ahmadnagar Sultanate|Ahmadnagar|Ahmadnagar
Bidar Sultanate|Bidar|Bidar
Kingdom of Mysore|Mysore|Mysore
Nayaks of Madurai|Madurai|Madurai
Nayaks of Thanjavur|Thanjavur|Thanjavur
Gorkha Kingdom|Himalayan realms|Himalaya-Reiche
Portuguese Ceylon|Portuguese Ceylon|Portugiesisch-Ceylon
= aurangzeb 1700
Mughal Empire|Mughal Empire|Mogulreich
Kingdom of Mysore|Mysore|Mysore
Nayaks of Madurai|Madurai|Madurai
Thanjavur Maratha Kingdom|Thanjavur|Thanjavur
Gorkha Kingdom|Himalayan realms|Himalaya-Reiche
Kingdom of Bhutan|Bhutan|Bhutan
Dutch Ceylon|Dutch Ceylon|Niederländisch-Ceylon
'''

# Letters of the periods in the order above, so that a place appears only in its time. A capital
# letter marks a seat of rule. Then the kind: t town, p port, h holy site or temple, e edict of
# Ashoka, f fort. Rank 0 appears first.
places = '''
0 68.1383 27.3292 Mohenjo-daro|A|t
0 72.8640 30.6290 Harappa|A|t
0 70.2133 23.8884 Dholavira|A|t
1 72.2490 22.5220 Lothal|A|p
1 76.1140 29.2920 Rakhigarhi|A|t
1 74.1300 29.4740 Kalibangan|A|t
1 71.1500 28.5960 Ganweriwala|A|t
2 68.3230 26.1730 Chanhu-daro|A|t
2 75.3920 29.5980 Banawali|A|t
2 70.8400 23.6200 Surkotada|A|f
2 61.9900 25.5000 Sutkagen-dor|A|p
2 69.5150 37.3290 Shortugai|A|t
2 68.7070 27.3460 Kot Diji|A|t
2 68.0200 26.1790 Amri|A|t
2 67.6160 29.3870 Mehrgarh|A|t
2 76.5330 30.9670 Rupnagar|A|t
2 77.4840 29.0040 Alamgirpur|A|t
2 63.4170 25.3000 Sotka Koh|A|p
0 85.1376 25.6100 Pataliputra|bCDEFg|t
1 85.4200 25.0280 Rajagriha|Bcdefg|t
1 83.2763 27.4689 Lumbini|bcde|h
1 84.9916 24.6959 Bodh Gaya|bcdefg|h
1 83.0227 25.3762 Sarnath|bcdefg|h
1 83.8900 26.7400 Kushinagar|Bcdef|h
2 85.1300 25.9900 Vaishali|Bcdef|t
2 82.0430 27.5170 Shravasti|Bcdef|t
1 83.0100 25.3100 Varanasi|Bcdefghijk|t
2 81.3930 25.3380 Kaushambi|Bcde|t
2 87.0000 25.2400 Champa|bcdef|t
2 82.2000 26.7950 Ayodhya|bcdefghijk|t
1 77.6737 27.5036 Mathura|BcDefghijk|t
2 79.1350 28.3700 Ahichchhatra|Bcdefg|t
2 78.0100 29.1600 Hastinapur|Bcd|t
0 75.7680 23.1830 Ujjain|BCDEfgHijk|t
2 75.5900 22.1770 Mahishmati|Bcdef|t
0 72.8280 33.7460 Taxila|BCDe|t
1 77.8060 23.5250 Vidisha|bcdefg|t
1 77.7397 23.4794 Sanchi|cdefg|h
2 75.3830 19.4760 Pratishthana|bcDef|t
2 74.5230 32.4930 Sagala|bcDE|t
1 72.9980 21.7050 Bharukaccha|bcdef|p
2 87.9200 22.2900 Tamralipti|bcdef|p
1 80.4030 8.3500 Anuradhapura|CDEFg|h
2 78.1200 9.9190 Madurai|CDefGHijK|t
2 85.7900 20.2000 Tosali|Cd|t
1 65.7000 31.6030 Alexandria in Arachosia|cd|t
2 70.4795 21.5251 Girnar|c|e
2 85.8426 20.1892 Dhauli|c|e
2 84.8309 19.5226 Jaugada|c|e
2 72.7951 19.4142 Sopara|c|e
2 77.8482 30.5180 Kalsi|c|e
2 77.5769 15.2097 Erragudi|c|e
2 76.9329 16.8350 Sannati|c|e
2 72.1600 34.2360 Shahbazgarhi|c|e
2 73.1990 34.3360 Mansehra|c|e
3 84.0383 24.9414 Sasaram|c|e
3 80.0319 23.6408 Rupnath|c|e
3 76.1850 27.4519 Bairat|c|e
3 76.8061 14.8136 Brahmagiri|c|e
3 76.6412 15.9572 Maski|c|e
3 76.1621 15.3373 Gavimath|c|e
3 78.5459 25.5770 Gujarra|c|e
3 77.5199 22.7299 Panguraria|c|e
3 76.8327 15.5472 Nittur|c|e
3 83.0200 25.0200 Ahraura|c|e
3 85.0630 25.0050 Barabar|c|h
3 84.4080 26.9980 Lauriya Nandangarh|c|e
3 84.4990 27.2700 Rampurva|c|e
3 77.1620 30.1250 Topra|c|e
0 71.5700 34.0100 Purushapura|DEF|t
2 69.2700 34.9600 Kapisa|DEF|t
1 76.2000 10.1520 Muziris|cd|p
2 79.8300 11.9000 Arikamedu|d|p
2 79.8550 11.1400 Puhar|cde|p
2 78.0800 10.9570 Karur|CDe|t
2 80.3570 16.5750 Amaravati|cde|h
2 79.2420 16.5220 Nagarjunakonda|d|h
2 78.0640 8.6330 Korkai|cd|p
2 73.4710 18.7830 Karla|cde|h
2 73.7490 19.9410 Nashik|cdefghijk|h
2 70.4570 21.5230 Girinagara|DEF|t
2 80.8600 24.4500 Bharhut|cd|h
1 75.7000 20.5532 Ajanta|cdef|h
1 81.8500 25.4300 Prayaga|bcdefg|h
1 85.4438 25.1367 Nalanda|efgh|h
2 78.1700 24.0900 Eran|e|t
2 77.7720 23.5360 Udayagiri|e|h
2 79.3700 21.3960 Nandivardhana|E|t
2 75.0180 14.5340 Banavasi|dEF|t
1 79.7000 12.8390 Kanchipuram|cdEFGhi|t
0 79.9200 27.0550 Kannauj|deFGhij|t
1 75.6770 15.9180 Badami|F|t
1 80.1920 12.6170 Mamallapuram|fg|p
2 76.8300 29.9730 Thanesar|bcdeFghijk|h
2 71.8800 21.8800 Valabhi|eF|t
2 81.0900 16.8100 Vengi|eFG|t
2 91.7500 26.1800 Pragjyotishpura|EFG|t
2 72.2700 25.0000 Bhinmal|f|t
2 67.5200 24.7500 Debal|f|p
1 75.1794 20.0264 Ellora|fgh|h
2 75.8800 16.0200 Aihole|f|h
2 74.8000 34.0900 Srinagar|FGHIjk|t
2 88.9770 25.0310 Somapura|fg|h
0 79.1320 10.7830 Thanjavur|GhijK|t
1 79.4500 11.2060 Gangaikonda Cholapuram|Gh|t
1 79.8420 10.7660 Nagapattinam|ghijk|p
1 81.0000 7.9400 Polonnaruwa|gH|t
1 79.9330 24.8530 Khajuraho|gh|h
2 75.2990 22.5980 Dhara|Gh|t
1 72.1200 23.8600 Anahilavada|Gh|t
1 70.4010 20.8880 Somnath|ghijk|h
2 74.6380 26.4500 Ajmer|GhijK|t
2 77.0000 17.8730 Kalyani|G|t
1 74.3200 31.5700 Lahore|GhiJk|t
1 71.4700 30.2000 Multan|abcdefgHijk|t
1 68.4180 33.5530 Ghazni|GHijk|t
1 85.8330 20.2380 Bhubaneswar|gh|h
2 85.8180 19.8050 Puri|hijk|h
1 86.0945 19.8876 Konark|hi|h
2 75.8650 13.1650 Belur|gh|h
0 77.2100 28.6400 Delhi|gHIJK|t
1 75.9930 13.2160 Dwarasamudra|H|t
1 79.6100 17.9550 Warangal|Hij|t
1 75.2130 19.9430 Daulatabad|Hijk|f
2 88.1290 24.8680 Lakhnauti~Gaur|HIj|t
2 74.6460 24.8870 Chittor|hIJk|f
2 76.4550 26.0170 Ranthambore|ghij|f
2 79.9430 18.2590 Palampet|h|h
2 67.9240 24.7460 Thatta|hIjk|p
2 75.7800 11.2500 Calicut|hIjk|p
2 76.5900 8.8900 Quilon|hij|p
2 78.0600 8.5700 Kayal|hi|p
0 76.4620 15.3350 Vijayanagara|hIj|t
1 76.8380 17.3430 Gulbarga|hIj|t
1 77.5300 17.9200 Bidar|IJk|t
1 72.5800 23.0260 Ahmedabad|Ijk|t
1 78.0220 27.1800 Agra|iJk|t
2 82.6840 25.7480 Jaunpur|hIj|t
2 72.6200 22.3000 Cambay|ghij|p
1 73.9120 15.5040 Goa|iJK|p
2 76.2430 9.9660 Cochin|ijk|p
2 70.9870 20.7140 Diu|ijk|p
2 75.4000 22.3300 Mandu|hIj|t
1 74.7360 19.0960 Ahmadnagar|IJk|t
1 75.7210 16.8260 Bijapur|IJk|t
1 78.4010 17.3830 Golconda|iJk|f
2 79.8600 6.9300 Colombo|ijk|p
2 77.6610 27.0930 Fatehpur Sikri|J|t
2 74.8765 31.6200 Amritsar|jk|h
2 69.1750 34.5300 Kabul|iJKh|t
1 65.7000 31.6100 Kandahar|hijk|f
1 72.8310 21.1950 Surat|jk|p
2 76.2300 21.3100 Burhanpur|ijk|t
2 81.8500 25.4310 Allahabad|jk|f
1 85.1400 25.6000 Patna|jk|t
1 90.4000 23.7100 Dhaka|K|t
2 88.4000 22.9000 Hooghly|jk|p
2 73.0240 26.2980 Jodhpur|ijK|f
2 73.6840 24.5760 Udaipur|jK|t
2 75.8510 26.9860 Amber|ijK|t
0 75.3430 19.8770 Aurangabad|K|t
1 73.4400 18.2340 Raigad|K|f
1 80.2870 13.0800 Madras|k|p
1 72.8350 18.9300 Bombay|k|p
1 88.3420 22.5700 Calcutta|k|p
2 79.8330 11.9340 Pondicherry|k|p
2 79.4180 12.2520 Gingee|ijK|f
2 73.8560 18.5180 Pune|jk|t
2 76.6550 12.3050 Mysore|jK|t
2 78.1420 26.2300 Gwalior|ghijk|f
2 76.5200 31.2350 Anandpur|k|h
2 81.1370 16.1870 Masulipatnam|jk|p
2 80.6400 7.2930 Kandy|jK|t
'''
letters = 'abcdefghijk'

def parts(area, kind='Polygon'): return [p for p in getattr(area, 'geoms', [area]) if p.geom_type == kind and not p.is_empty]
def pack(points, unit):
    flat, x, y = [], 0, 0
    for a, b in points:
        p, q = round(a * unit), round(b * unit)
        if flat and p == x and q == y: continue
        flat += [p - x, q - y]
        x, y = p, q
    return flat
def rings(area, tolerance, unit, least):
    return [pack(r.coords, unit) for p in parts(area.simplify(tolerance)) if p.area > least for r in (p.exterior, *p.interiors)]
def smooth(line):
    """Round the steps of the source grid."""
    if fine(line): return line
    points = np.array(line.simplify(.07).coords)
    for _ in range(3):
        if len(points) < 3: break
        a, b = points[:-1], points[1:]
        points = np.vstack([points[:1], np.stack([a * .75 + b * .25, a * .25 + b * .75], 1).reshape(-1, 2)[1:-1], points[-1:]])
    return LineString(points)

land = unary_union([shape(f['geometry']).buffer(0) & box(40, 0, 110, 50) for f in json.load(open(source / 'ne_10m_land.geojson'))['features']])
land = unary_union([p for p in parts(land) if p.area > .0004])
beach = land.boundary.simplify(.03).buffer(.3, quad_segs=1)
shore = land.boundary.simplify(.01).buffer(.03, quad_segs=1)
shapely.prepare(shore)
polities = collections.defaultdict(list)
for f in json.load(open(source / 'cliopatria.geojson'))['features']:
    about = f['properties']
    if about['Type'] == 'POLITY': polities[about['Name']].append((about['FromYear'], about['ToYear'], f['geometry']))

def realms(year, rows):
    """Areas of one year, carried to the finer coast, with rounded borders that neighbours share."""
    found, used = [], None
    for row in rows:
        shapes = [g for first, last, g in polities[row[0]] if first <= year <= last]
        assert shapes, (year, row[0])
        found.append((row, unary_union([shapely.make_valid(shape(g)).buffer(0) for g in shapes])))
    total = unary_union([area for _, area in found])
    missing = (land & total.buffer(.28, quad_segs=2) & beach) - total
    areas = []
    for row, area in sorted(found, key=lambda r: r[1].area):
        if used: area = area - used
        used = unary_union([used, area]) if used else area
        gap = missing & area.buffer(.28, quad_segs=2)
        missing = missing - gap
        areas.append((row, ((area & land) | gap).buffer(.002, quad_segs=1).buffer(-.002, quad_segs=1)))
    owners = [area for _, area in areas]
    net = linemerge(unary_union([area.boundary for area in owners]))
    arcs = [l if shore.intersects(l) and shore.intersection(l).length > l.length * .5 else smooth(l) for l in parts(net, 'LineString')]
    cells = [[] for _ in areas]
    shapely.prepare(owners)
    for cell in polygonize(unary_union(arcs)):
        if cell.area < .0004: continue
        inside = cell.representative_point()
        owner = next((i for i, area in enumerate(owners) if area.contains(inside)), None)
        if owner is not None: cells[owner].append(cell)
    done = {row[0]: (row, unary_union(c)) for (row, _), c in zip(areas, cells)}
    return [done[row[0]] for row in rows]

overview, detail = [], []
for block in periods.strip().split('= ')[1:]:
    head, *rows = block.strip().split('\n')
    name, year = head.split()
    rows = [(row + '|').split('|')[:4] for row in rows]
    areas = realms(int(year), rows)
    tint = {0: 0}
    # The leading realm keeps its own colour, and neighbours never share one.
    for i, (row, area) in sorted(enumerate(areas), key=lambda a: -a[1][1].area):
        near = area.buffer(.3, quad_segs=1)
        taken = collections.Counter(tint[j] for j in tint if j != i and near.intersects(areas[j][1]))
        if i: tint[i] = min(range(1, 6), key=lambda c: (taken[c], (c + i) % 5))
    listed, finer = [], []
    # Close up the realms reach out to sea, where the fine coast of src/shore.js cuts them. Lands of others keep their own shore.
    wide = offshore([area for _, area in areas], parts(land - unary_union([area.buffer(1e-4) for _, area in areas])))
    for i, ((_, en, de, at), area) in enumerate(areas):
        middle = shapely.maximum_inscribed_circle(max(parts(area), key=lambda p: p.area), tolerance=.05).coords[0]
        x, y = map(float, at.split(',')) if at else middle
        listed.append([en, de, round(x, 2), round(y, 2), tint[i], rings(area, .012, 1000, .002)])
        finer.append(rings(wide[i], .002, 10000, .0002))
    overview.append(dict(id=name, year=int(year), realms=listed))
    detail.append(finer)
    print(name, year, len(areas), 'realms')

towns = []
for line in places.strip().split('\n'):
    rank, x, y, rest = line.split(' ', 3)
    title, when, kind = rest.split('|')
    assert re.fullmatch('[a-kA-K]+', when) and kind in 'tphef', line
    towns.append([int(rank), float(x), float(y), title, kind, sum(1 << letters.index(c.lower()) for c in when), sum(1 << letters.index(c.lower()) for c in when if c.isupper())])
towns.sort(key=lambda t: t[0])
for name, data in ('map', dict(periods=overview, places=towns)), ('detail', detail):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    (out / f'{name}.json').write_text(text)
    print(name, len(text) // 1024, 'KB,', len(gzip.compress(text.encode())) // 1024, 'KB compressed')
