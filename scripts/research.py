"""Import ArchaeoScape region folders into the public research database.

Usage: python scripts/research.py FOLDER [--add]   (needs numpy and rasterio)

FOLDER holds one subfolder per region with sources, sites, contexts, c14 and, if
available, artifacts as CSV, and dtm.tif. Writes public/research/regions.gpkg, an OGC GeoPackage, and from it one
JSON index and one terrain grid per region for the browser. Rows from restricted
sources are left out, because this repository and its website are public.
With --add the regions in FOLDER join the existing database instead of replacing it.
"""
from pathlib import Path
import csv, datetime, json, sqlite3, struct, sys
import numpy as np, rasterio
from rasterio.warp import Resampling, calculate_default_transform, reproject, transform as project

data = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1] / 'public' / 'research'
names = {'ALT':'Altmark', 'SJA':'Zealand', 'WES':'Wessex', 'ORK':'Orkney', 'FAL':'Falbygden', 'WDE':'Western German corridor', 'RUG':'Rügen'}

schema = """
PRAGMA application_id=0x47504B47;
PRAGMA user_version=10300;
CREATE TABLE gpkg_spatial_ref_sys(srs_name TEXT NOT NULL,srs_id INTEGER PRIMARY KEY,organization TEXT NOT NULL,
  organization_coordsys_id INTEGER NOT NULL,definition TEXT NOT NULL,description TEXT);
CREATE TABLE gpkg_contents(table_name TEXT NOT NULL PRIMARY KEY,data_type TEXT NOT NULL,identifier TEXT UNIQUE,description TEXT DEFAULT '',
  last_change DATETIME NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),min_x DOUBLE,min_y DOUBLE,max_x DOUBLE,max_y DOUBLE,
  srs_id INTEGER REFERENCES gpkg_spatial_ref_sys(srs_id));
CREATE TABLE gpkg_geometry_columns(table_name TEXT NOT NULL UNIQUE REFERENCES gpkg_contents(table_name),column_name TEXT NOT NULL,
  geometry_type_name TEXT NOT NULL,srs_id INTEGER NOT NULL REFERENCES gpkg_spatial_ref_sys(srs_id),z TINYINT NOT NULL,m TINYINT NOT NULL,
  PRIMARY KEY(table_name,column_name));
CREATE TABLE region(fid INTEGER PRIMARY KEY,region_id TEXT NOT NULL UNIQUE,name TEXT NOT NULL);
CREATE TABLE source(fid INTEGER PRIMARY KEY,source_id TEXT NOT NULL UNIQUE,citation TEXT NOT NULL,url TEXT,accession TEXT,rights TEXT NOT NULL,
  access_class TEXT NOT NULL CHECK(access_class='open'),source_date TEXT,retrieved_date TEXT,sha256 TEXT);
CREATE TABLE site(fid INTEGER PRIMARY KEY,geom BLOB NOT NULL,site_id TEXT NOT NULL UNIQUE,region_id TEXT NOT NULL REFERENCES region(region_id),
  label TEXT NOT NULL,site_type TEXT,source_id TEXT NOT NULL REFERENCES source(source_id),source_record_id TEXT,
  accuracy_m REAL CHECK(accuracy_m>0),location_status TEXT NOT NULL CHECK(location_status IN ('known','approximate')),survey_status TEXT);
CREATE TABLE context(fid INTEGER PRIMARY KEY,context_id TEXT NOT NULL UNIQUE,site_id TEXT NOT NULL REFERENCES site(site_id),context_type TEXT,
  phase_event TEXT,valid_from INTEGER CHECK(valid_from<>0),valid_to INTEGER CHECK(valid_to<>0),dating_basis TEXT,
  source_id TEXT NOT NULL REFERENCES source(source_id),source_locator TEXT,CHECK((valid_from IS NULL)=(valid_to IS NULL) AND valid_from<=valid_to));
CREATE TABLE radiocarbon_date(fid INTEGER PRIMARY KEY,date_id TEXT NOT NULL UNIQUE,context_id TEXT NOT NULL REFERENCES context(context_id),
  lab_code TEXT NOT NULL,age_bp INTEGER NOT NULL,sigma_bp INTEGER NOT NULL CHECK(sigma_bp>0),material TEXT,species TEXT,
  calibration_curve TEXT,reservoir_note TEXT,old_wood_note TEXT,source_id TEXT NOT NULL REFERENCES source(source_id),source_locator TEXT);
CREATE TABLE artifact(fid INTEGER PRIMARY KEY,artifact_id TEXT NOT NULL UNIQUE,context_id TEXT NOT NULL REFERENCES context(context_id),
  material TEXT,artifact_type TEXT NOT NULL,quantity INTEGER,observation TEXT,source_id TEXT NOT NULL REFERENCES source(source_id),source_locator TEXT);
CREATE INDEX site_region ON site(region_id);
CREATE INDEX context_site ON context(site_id);
CREATE INDEX context_span ON context(valid_from,valid_to);
CREATE INDEX date_context ON radiocarbon_date(context_id);
CREATE INDEX artifact_context ON artifact(context_id);
"""
wkt = ('GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],'
       'UNIT["degree",0.0174532925199433],AUTHORITY["EPSG","4326"]]')


def rows(region, table):
    path = data / region / (table+'.csv')
    if not path.exists(): return []
    with path.open(encoding='utf-8-sig', newline='') as f:
        return [{k:v.strip() or None for k,v in r.items()} for r in csv.DictReader(f)]


def insert(db, table, row):
    fields = [r[1] for r in db.execute(f'PRAGMA table_info({table})') if r[1] in row]
    db.execute(f"INSERT INTO {table}({','.join(fields)}) VALUES({','.join('?'*len(fields))})", [row[f] for f in fields])


def load(db, region):
    sources = {r['source_id']:r for r in rows(region, 'sources')}
    if any(s['access_class'] == 'synthetic' for s in sources.values()): sys.exit(region+': synthetic data')
    public = lambda r: sources[r['source_id']]['access_class'] == 'open'
    insert(db, 'region', dict(region_id=region, name=names.get(region, region)))
    for s in filter(public, sources.values()):
        if not db.execute('SELECT 1 FROM source WHERE source_id=?', [s['source_id']]).fetchone(): insert(db, 'source', s)
    sites = {}
    for s in filter(public, rows(region, 'sites')):
        if s['x'] is None or s['location_status'] not in ('known','approximate'): continue
        x, y = float(s['x']), float(s['y'])
        if s['epsg'] != '4326': (x,), (y,) = project('EPSG:'+s['epsg'], 'EPSG:4326', [x], [y])
        # GeoPackage header (little endian, no envelope), then a WKB point.
        s['geom'] = struct.pack('<2sBBi', b'GP', 0, 1, 4326)+struct.pack('<BIdd', 1, 1, x, y)
        insert(db, 'site', s)
        sites[s['site_id']] = s
    # Site spans are not imported: they can include restricted contexts and follow from the contexts anyway.
    contexts = {c['context_id']:c for c in rows(region, 'contexts') if c['site_id'] in sites}
    for c in filter(public, contexts.values()): insert(db, 'context', c)
    for d in filter(public, rows(region, 'c14')):
        c = contexts.get(d['context_id'])
        if not c: continue
        if not public(c):
            # The date is open, its assignment to a context is not.
            d['context_id'] = c['site_id']+'_14C_OPEN'
            if not db.execute('SELECT 1 FROM context WHERE context_id=?', [d['context_id']]).fetchone():
                insert(db, 'context', dict(context_id=d['context_id'], site_id=c['site_id'], context_type='unspecified', source_id=d['source_id']))
        insert(db, 'radiocarbon_date', d)
    for a in filter(public, rows(region, 'artifacts')):
        if a['context_id'] in contexts and public(contexts[a['context_id']]): insert(db, 'artifact', a)


def terrain(region):
    """Resample to WGS 84 at the resolution the viewer uses and trim the empty edge."""
    with rasterio.open(data/region/'dtm.tif') as src:
        transform, width, height = calculate_default_transform(src.crs, 4326, src.width, src.height, *src.bounds)
        scale = max(1, max(width, height)/1250)
        width, height = round(width/scale), round(height/scale)
        transform = transform*transform.scale(scale, scale)
        grid = np.full((height, width), np.nan, 'float32')
        reproject(rasterio.band(src, 1), grid, dst_transform=transform, dst_crs=4326, dst_nodata=np.nan,
                  resampling=Resampling.average if scale > 1.5 else Resampling.bilinear)
        source = src.tags().get('source', '')
    top, bottom, left, right = 0, height, 0, width
    while True:
        part = np.isnan(grid[top:bottom, left:right])
        edges = [part[0].mean(), part[-1].mean(), part[:,0].mean(), part[:,-1].mean()]
        worst = int(np.argmax(edges))
        if edges[worst] == 0: break
        if worst == 0: top += 1
        elif worst == 1: bottom -= 1
        elif worst == 2: left += 1
        else: right -= 1
    grid = np.round(grid[top:bottom, left:right]*2)/2
    transform = transform*transform.translation(left, top)
    with rasterio.open(out/(region+'.tif'), 'w', driver='GTiff', width=grid.shape[1], height=grid.shape[0], count=1, dtype='float32',
                       crs=4326, transform=transform, nodata=np.nan, compress='deflate', zlevel=9, predictor=3) as dst:
        dst.write(grid, 1)
        dst.update_tags(source=source)
        return dst.bounds


def index(db, region):
    db.row_factory = sqlite3.Row
    read = lambda sql: [{k:r[k] for k in r.keys() if r[k] is not None} for r in db.execute(sql, [region])]
    own = '(SELECT site_id FROM site WHERE region_id=?1)'
    tables = dict(
        sites=[{**{k:v for k,v in s.items() if k != 'geom'}, 'x':round(struct.unpack('<d', s['geom'][13:21])[0], 6),
                'y':round(struct.unpack('<d', s['geom'][21:29])[0], 6), 'epsg':4326}
               for s in read('SELECT geom,site_id,label,site_type,source_id,source_record_id,accuracy_m,location_status,survey_status FROM site WHERE region_id=?1 ORDER BY fid')],
        contexts=read(f'SELECT context_id,site_id,context_type,phase_event,valid_from,valid_to,dating_basis,source_id,source_locator FROM context WHERE site_id IN {own} ORDER BY fid'),
        c14=read(f'SELECT context_id,lab_code,age_bp,sigma_bp,material,source_id,source_locator FROM radiocarbon_date WHERE context_id IN (SELECT context_id FROM context WHERE site_id IN {own}) ORDER BY fid'))
    objects = read(f'SELECT context_id,artifact_type,source_id FROM artifact WHERE context_id IN (SELECT context_id FROM context WHERE site_id IN {own}) ORDER BY fid')
    if objects: tables['artifacts'] = objects
    used = {r['source_id'] for t in tables.values() for r in t}
    tables['sources'] = [dict(s) for s in db.execute('SELECT source_id,citation,url,rights,access_class,source_date,retrieved_date FROM source ORDER BY fid') if s['source_id'] in used]
    (out/(region+'.json')).write_text(json.dumps(tables, ensure_ascii=False, separators=(',',':'))+'\n')
    return {k:len(v) for k,v in tables.items()}


out.mkdir(exist_ok=True)
dest = out/'regions.gpkg'
add = '--add' in sys.argv[2:]
if not add: dest.unlink(missing_ok=True)
db = sqlite3.connect(dest)
if not add: db.executescript(schema)
db.execute('PRAGMA foreign_keys=ON')
if not add: db.executemany('INSERT INTO gpkg_spatial_ref_sys VALUES(?,?,?,?,?,?)', [
    ('Undefined cartesian SRS', -1, 'NONE', -1, 'undefined', None), ('Undefined geographic SRS', 0, 'NONE', 0, 'undefined', None),
    ('WGS 84 geodetic', 4326, 'EPSG', 4326, wkt, None)])
regions = [r for r in names if (data/r).is_dir()]
for region in regions: load(db, region)
stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
points = [struct.unpack('<dd', g[13:29]) for g, in db.execute('SELECT geom FROM site')]
xs, ys = zip(*points)
if add:
    db.execute('UPDATE gpkg_contents SET last_change=?', [stamp])
    db.execute("UPDATE gpkg_contents SET min_x=?,min_y=?,max_x=?,max_y=? WHERE table_name='site'", [min(xs), min(ys), max(xs), max(ys)])
else:
    db.execute('INSERT INTO gpkg_contents VALUES(?,?,?,?,?,?,?,?,?,?)', ('site','features','Sites','Archaeological sites with positional accuracy',stamp,min(xs),min(ys),max(xs),max(ys),4326))
    db.executemany('INSERT INTO gpkg_contents(table_name,data_type,identifier,description,last_change) VALUES(?,?,?,?,?)', [
        ('region','attributes','Regions','Study regions',stamp), ('source','attributes','Sources','Citations and licences. Every row in the database names its source.',stamp),
        ('context','attributes','Contexts','Dated contexts. Negative years are BCE, there is no year zero.',stamp),
        ('radiocarbon_date','attributes','Radiocarbon dates','Uncalibrated ages in years BP',stamp), ('artifact','attributes','Artefacts','Artefact types by context',stamp)])
    db.execute("INSERT INTO gpkg_geometry_columns VALUES('site','geom','POINT',4326,0,0)")
db.commit()
assert db.execute('PRAGMA integrity_check').fetchone()[0] == 'ok' and not db.execute('PRAGMA foreign_key_check').fetchall()
for region in regions:
    print(region, index(db, region), [round(v, 3) for v in terrain(region)])
db.execute('VACUUM')
db.close()
