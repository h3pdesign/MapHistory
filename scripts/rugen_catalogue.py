"""Prepare the study region Rügen as an ArchaeoScape region folder.

Usage: python scripts/rugen_catalogue.py DOWNLOADS FOLDER   (needs rasterio)
Then:  python scripts/research.py FOLDER --add
       python scripts/research_terrain.py TILES RUG

DOWNLOADS holds the public source files:
  p3k14c_scrubbed_fuzzed.csv  github.com/people3k/p3k14c, release 2025.07
  megaliths.csv               github.com/Tristan-Hotham/megalith-highway
  work.csv                    from supplementary_material.zip, zenodo.org/records/11357874
  dem.tif                     Copernicus GLO-30 tile N54 E013

A radiocarbon date counts if its 95.4 % range (IntCal20) touches 4000-1701 BCE.
The span of a site is the envelope of its dates, as in the other regions.
"""
from pathlib import Path
import csv, hashlib, math, re, sys
import rasterio
from rasterio.enums import Resampling
from rasterio.transform import Affine
from rasterio.windows import from_bounds

downloads, target = Path(sys.argv[1]), Path(sys.argv[2])/'RUG'
target.mkdir(parents=True, exist_ok=True)
BOX = 13.05, 54.2, 13.8, 54.72
MATERIAL = {'food remains'}


def read(name):
    with (downloads/name).open(encoding='utf-8-sig', errors='replace', newline='') as f: return list(csv.DictReader(f))


def inside(lon, lat):
    try: lon, lat = float(lon), float(lat)
    except ValueError: return False
    return BOX[0] <= lon <= BOX[2] and BOX[1] <= lat <= BOX[3]


curve = []
for line in (Path(__file__).resolve().parents[1]/'forschungsfragen/daten/intcal20-ausschnitt.14c').read_text().splitlines():
    if line[:1].isdigit(): curve.append([float(v) for v in line.split(',')[:3]])
curve.sort()


def calibrate(bp, sigma):
    """Outer limits of the 95.4 % highest density range, rounded outwards to 10 years. BCE is negative."""
    weights, k = [], 0
    for age in range(int(curve[0][0]), int(curve[-1][0])+1):
        while curve[k+1][0] < age: k += 1
        (a, m, s), (b, n, t) = curve[k], curve[k+1]
        f = (age-a)/(b-a)
        mean, error = m+f*(n-m), s+f*(t-s)
        spread = math.hypot(sigma, error)
        weights.append((math.exp(-.5*((bp-mean)/spread)**2)/spread, age))
    total, share, chosen = sum(w for w, _ in weights), 0, []
    for w, age in sorted(weights, reverse=True):
        chosen.append(age)
        share += w
        if share >= .954*total: break
    first, last = 1949-max(chosen), 1949-min(chosen)  # 1 BCE is -1 and there is no year zero
    return math.floor(first/10)*10, math.ceil(last/10)*10


def sha(name): return hashlib.sha256((downloads/name).read_bytes()).hexdigest()


sources = [
    dict(source_id='P3K14C_2025_07', citation='Bird, D. et al. 2022. p3k14c, a synthetic global database of archaeological radiocarbon dates. Scientific Data 9, 27. doi:10.1038/s41597-022-01118-7',
         url='https://github.com/people3k/p3k14c', accession='p3k14c_scrubbed_fuzzed.csv, Release 2025.07', rights='CC0 1.0; Nennung erbeten', access_class='open', source_date='2025-07-24',
         retrieved_date='2026-12-23', sha256=sha('p3k14c_scrubbed_fuzzed.csv')),
    dict(source_id='OSM_MEGALITHS', citation='© OpenStreetMap contributors; Auszug: Hotham, T. 2026. The Megalith Highway. doi:10.5281/zenodo.23685254',
         url='https://github.com/Tristan-Hotham/megalith-highway', accession='data/megaliths.csv', rights='ODbL 1.0; Nennung und gleiche Lizenz für abgeleitete Datenbanken', access_class='open',
         source_date='2026-10-27', retrieved_date='2026-12-23', sha256=sha('megaliths.csv')),
    dict(source_id='KIEL_LABOUR', citation='Laabs, J. and Wunderlich, M. 2025. Supplementary material: (Re)building Societies: Labour Expenditure Associated with Monumental Grave Landscapes in Northern European Prehistory. Zenodo. doi:10.5281/zenodo.11357874',
         url='https://zenodo.org/records/11357874', accession='data/data_derived/work.csv', rights='CC BY 4.0', access_class='open', source_date='2025-12-15',
         retrieved_date='2026-12-23', sha256=sha('work.csv'))]
sites, contexts, dates = {}, [], []


def site(key, label, kind, source, record, lon, lat, accuracy, note):
    sites[key] = dict(site_id=key, region_id='RUG', label=label, site_type=kind, source_id=source, source_record_id=record, x=lon, y=lat, epsg=4326,
                      accuracy_m=accuracy, location_status='approximate', survey_status=note)


def context(key, kind, event, span, basis, source, locator, suffix):
    contexts.append(dict(context_id=f'{key}_{suffix}', site_id=key, context_type=kind, phase_event=event, valid_from=span and span[0], valid_to=span and span[1],
                         dating_basis=basis, source_id=source, source_locator=locator))
    return contexts[-1]['context_id']


# Tombs in OpenStreetMap. The relation repeats the four tombs of Lancken-Granitz as a group.
tombs = {}
for r in read('megaliths.csv'):
    if not inside(r['lon'], r['lat']) or r['osm'].startswith('relation/'): continue
    key = 'RUG_OSM_'+r['osm'].replace('/', '_')
    label = r['name'] or f"Unbenannt ({r['osm']})"
    site(key, label, 'dolmen' if r['cls'] == 'dolmen' else 'megalithic_tomb', 'OSM_MEGALITHS', r['osm'], r['lon'], r['lat'], 25,
         'OSM-Eintrag; accuracy_m angenommen; Datierung nur typologischer Rahmen')
    tombs[label.replace('Großsteingrab ', '')] = key

# The Kiel table dates the tombs by type. A tomb with the same name keeps its OpenStreetMap position.
same = {'Lubkow':'Sieben Brüder'}  # 7 m apart
# Both Dwasieden tombs carry the coordinates of Mukran, several kilometres from Dwasieden.
misplaced = {'Dwasieden 1', 'Dwasieden 2'}
kinds = {'small_dolmen':'dolmen', 'great_dolmen':'dolmen', 'extended_dolmen':'dolmen', 'passage_grave':'passage_grave'}
dated = set()
for r in read('work.csv'):
    name = r['site_name'].strip()
    if r['grave_type_I'] != 'megalith' or not inside(r['X'], r['Y']) or name in misplaced: continue
    key = tombs.get(same.get(name, name))
    if key: sites[key]['survey_status'] = 'OSM-Lage; accuracy_m angenommen; Datierung nach Grabtyp aus Laabs und Wunderlich 2025'
    else:
        key = 'RUG_KIEL_'+r['ID_grave']
        # Tombs found in both sources lie up to 1.2 km apart.
        site(key, 'Großsteingrab '+name, kinds[r['grave_type_II']], 'KIEL_LABOUR', r['ID_grave'], round(float(r['X']), 5), round(float(r['Y']), 5), 1200,
             'Lage nach Laabs und Wunderlich 2025; accuracy_m aus dem Vergleich mit OSM; Datierung nach Grabtyp')
    sites[key]['site_type'] = kinds[r['grave_type_II']]
    dated.add(key)
    context(key, 'monument', 'Errichtung/Nutzung', (-int(r['dating_start']), -int(r['dating_end'])),
            f"typologischer Rahmen nach {r['reference']} (nicht gemessen)", 'KIEL_LABOUR', r['ID_grave'], 'KIEL')
for key in tombs.values():
    if key not in dated:
        context(key, 'monument', 'Errichtung/Nutzung', (-3700, -2800), 'typologischer Rahmen (nicht gemessen, nicht aus der Quelle)', 'OSM_MEGALITHS', sites[key]['source_record_id'], 'TYP')

# Radiocarbon. XRONOS names the find contexts and the species that p3k14c leaves out.
names = {'Augustenhof Ralswiek':'Ralswiek-Augustenhof', 'Stralsund 225 - Mischwasserspeicher':'Stralsund-Mischwasserspeicher', 'Lietzow':'Lietzow-Buddelin'}
kind = {'Lancken-Granitz':'grave', 'Baabe':'unspecified'}
chamber = {'BLN-991':'Lancken-Granitz 1', 'BLN-992':'Lancken-Granitz 2'}  # Schuldt 1972, Großdolmen 1 and 2
seal = {'KIA-12049', 'KIA-12051', 'KIA-12055', 'KIA-12129'}
groups = {}
for r in read('p3k14c_scrubbed_fuzzed.csv'):
    if not inside(r['Long'], r['Lat']): continue
    span = calibrate(int(r['Age']), int(r['Error']))
    if span[1] < -4000 or span[0] > -1701: continue
    name = names.get(r['SiteName'], r['SiteName'])
    groups.setdefault(chamber.get(r['LabID'], name), []).append((r, span, name))
for label, rows in groups.items():
    name = rows[0][2]
    key = tombs.get(label)
    if key: sites[key]['survey_status'] = 'OSM-Lage mit 14C-Daten aus p3k14c über die Nummer des Grabes verknüpft; accuracy_m angenommen'
    else:
        key = 'RUG_C14_'+re.sub(r'\W+', '_', label.replace('ö', 'oe'))
        best = max((r for r, _, _ in rows), key=lambda r: (r['LocAccuracy'], len(r['Long'])))
        site(key, label, kind.get(name, 'settlement'), 'P3K14C_2025_07', 'RUG:'+best['SiteName'], best['Long'], best['Lat'], 500,
             '14C-Datenbank; accuracy_m aus den Nachkommastellen geschätzt')
    measured = [span for r, span, _ in rows if r['LabID'] not in seal]
    ids = {}
    if measured:
        ids[False] = context(key, kind.get(name, 'settlement'), '14C-datierte Proben; Befundtyp nach XRONOS', (min(a for a, _ in measured), max(b for _, b in measured)),
                             '14C, 95,4 %, IntCal20, Hülle der Einzeldaten', 'P3K14C_2025_07', label, 'C14')
    if any(r['LabID'] in seal for r, _, _ in rows):
        ids[True] = context(key, kind.get(name, 'settlement'), 'Robbenknochen, wegen des marinen Reservoireffekts nicht für die Datierung verwendet', None, None, 'P3K14C_2025_07', label, 'SEAL')
    for r, _, _ in rows:
        is_seal, crust = r['LabID'] in seal, r['Material'] in MATERIAL
        dates.append(dict(date_id='RUG_'+r['LabID'].replace('-', '_'), context_id=ids[is_seal], lab_code=r['LabID'], age_bp=r['Age'], sigma_bp=r['Error'], material=r['Material'] or None,
                          species='Robbe' if is_seal else None, calibration_curve='IntCal20',
                          reservoir_note='mariner Reservoireffekt wahrscheinlich, nicht korrigiert' if is_seal else 'Speisekruste, Reservoireffekt möglich' if crust else 'nicht geprüft',
                          old_wood_note='nicht geprüft' if r['Material'] in ('charcoal', 'wood') else 'nicht zutreffend', source_id='P3K14C_2025_07',
                          source_locator='; '.join(filter(None, [r['Source'], r['Reference'], 'Robbenknochen' if is_seal else '']))))

for name, rows in dict(sources=sources, sites=list(sites.values()), contexts=contexts, c14=dates).items():
    with (target/(name+'.csv')).open('w', encoding='utf-8', newline='') as f:
        out = csv.DictWriter(f, rows[0].keys())
        out.writeheader()
        out.writerows(rows)
with rasterio.open(downloads/'dem.tif') as src:
    window = from_bounds(*BOX, src.transform).round_offsets().round_lengths()
    # The overview grid needs only half the resolution. research_terrain.py adds the detail.
    shape = int(window.height)//2, int(window.width)//2
    fit = src.window_transform(window)*Affine.scale(window.width/shape[1], window.height/shape[0])
    profile = src.profile | dict(width=shape[1], height=shape[0], transform=fit)
    with rasterio.open(target/'dtm.tif', 'w', **profile) as dst:
        dst.write(src.read(window=window, out_shape=(1, *shape), resampling=Resampling.average))
        dst.update_tags(source='Copernicus DEM GLO-30 (DSM)')
for c in contexts:
    if c['dating_basis'] and '14C' in c['dating_basis']: print(c['site_id'], c['valid_from'], c['valid_to'])
print(len(sites), 'sites', len(dates), 'dates', len(dated), 'dated by the Kiel table')
