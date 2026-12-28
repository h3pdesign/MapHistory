"""Rebuild the public GeoPackage and its browser index from SLKS, OSM and Wikidata."""
from pathlib import Path
from osgeo import ogr, osr, gdal
import collections, json, re, sqlite3, sys

ogr.UseExceptions()
gdal.UseExceptions()
data = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1] / 'public'
dest = out / 'archaeology.gpkg'
wgs = osr.SpatialReference()
wgs.ImportFromEPSG(4326)
wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)

def extent(key):
    raster = gdal.Open(str(out / (key+'.tif')))
    x, dx, _, y, _, dy = raster.GetGeoTransform()
    return [x, y + dy*raster.RasterYSize, x + dx*raster.RasterXSize, y]

boxes = {k:extent(k) for k in ('aarhus','bryrup','rugen')}
def inside(point,box):
    x,y=point
    w,s,e,n=box
    return w<=x<=e and s<=y<=n

# Every polygon and line in the public extract has a corresponding locality point.
# Group by system number, never by position (separate finds can coincide).
records = {}
ff = ogr.Open(str(data/'ff.gpkg'))
layer = ff.GetLayerByName('lokalitet')
transform = osr.CoordinateTransformation(layer.GetSpatialRef(),wgs)
source = sqlite3.connect((data/'ff.gpkg').resolve().as_uri()+'?mode=ro', uri=True)
stamp = source.execute("SELECT last_change FROM gpkg_contents WHERE table_name='lokalitet'").fetchone()[0][:10]
for f in layer:
    point = transform.TransformPoint(*f.geometry().GetPoint())[:2]
    region = next((k for k in ('aarhus','bryrup') if inside(point,boxes[k])),None)
    if region is None: continue
    number=str(f['systemnr'])
    records[f['id']]=dict(key='FF-'+number,region=region,ref=f['sted_lok_nr'],name='',source='SLKS',
        status=f['lokalitet_type'],protection=f['beskyttelses_id'],date=stamp,
        lon=round(point[0],7),lat=round(point[1],7),items=[],events=0)

for row in source.execute('SELECT lokalitet_id,anlaeg_hovedtype,anlaeg_type,datering_fra_aar,datering_til_aar,min_antal,max_antal FROM anlaeg ORDER BY fid'):
    if row[0] in records: records[row[0]]['items'].append(row[1:])
events=[]
for row in source.execute('SELECT lokalitet_id,begivenhed_hovedtype,begivenhed_type,start_dato,slut_dato FROM begivenhed'):
    if row[0] in records:
        site=records[row[0]]
        site['events']+=1
        events.append((site['key'],*row[1:]))

osm = json.loads((data/'rugen.json').read_text())
wd = json.loads((data/'wd.json').read_text())
seen=set()
# Additional matches checked against names, object types and location.
matches={289893412:'Q127693651',346176906:'Q79219472',8270491330:'Q60431291'}
def german(key,source,ref,name,kind,point,link):
    if not inside(point,boxes['rugen']):return
    # Named sites only, following the local heritage guide (see credits).
    label={'Q127693651':'Bronze Age','Q832458':'Neolithic','Q17123431':'Neolithic',
           'Q18624785':'Neolithic','Q19964265':'Neolithic','Q460230':'Slavic period',
           'Q893167':'Slavic period','Q1016165':'Slavic period'}.get(ref)
    if name=='Herthaburg': label='Slavic period'
    if ref=="Q460230": kind="Fortification"  # Wikidata wallfort and LPV site guide
    records[key]=dict(period=label,key=key,region='rugen',ref=ref,name=name,source=source,
        status='Public inventory',protection=None,date=osm['osm3s']['timestamp_osm_base'][:10] if source=='OSM' else sys.argv[2],
        lon=point[0],lat=point[1],items=[('Archaeology',kind,None,None,None,None)],events=0,url=link)
for f in osm['elements']:
    t=f['tags']
    if t.get('historic') not in ('archaeological_site','fort') and t.get('name') not in ('Wüstung Wesselin','Slawenburg Garz'): continue
    p=f.get('center',f)
    ref=t.get('wikidata') or matches.get(f['id'],'')
    key=f['type']+'/'+str(f['id'])
    kind=t.get('archaeological_site',t.get('historic','site')).replace('_',' ').capitalize()
    german('OSM-'+key,'OSM',ref,t.get('name',''),kind,(p['lon'],p['lat']),'https://www.openstreetmap.org/'+key)
    seen.add(ref)
for row in wd['results']['bindings']:
    key=row['site']['value'].split('/')[-1]
    kind=row['typeLabel']['value']
    if key in seen or kind not in {'Archäologische Stätte','Befestigung','Dolmen','Festung','Findling','Großsteingrab','Gräberfeld','Hügelgrab','Landwehr','Megalith','Wallburg','Wüstung','archäologischer Fund','slawischer Burgwall'}: continue
    point=tuple(map(float,re.findall('[0-9.]+',row['location']['value'])))
    german(key,'Wikidata',key,row['label']['value'],kind,point,'https://www.wikidata.org/wiki/'+key)
    seen.add(key)

# Generate SQLite/GeoPackage for GIS and a lightweight local web index in one pass.
if any(not any(r['region']==k for r in records.values()) for k in boxes):
    raise ValueError('Missing regional data')
tmp = data/'archaeology.gpkg'
driver=ogr.GetDriverByName('GPKG')
if tmp.exists():driver.DeleteDataSource(str(tmp))
db=driver.CreateDataSource(str(tmp))
def table(name,columns,spatial=False):
    layer=db.CreateLayer(name,wgs if spatial else None,ogr.wkbPoint if spatial else ogr.wkbNone)
    for col in columns:
        typ=ogr.OFTReal if col in ['lon','lat'] else ogr.OFTInteger if col in ['events','year_from','year_to','min_count','max_count'] else ogr.OFTString
        layer.CreateField(ogr.FieldDefn(col,typ))
    return layer

fields=['key','region','ref','name','source','status','protection','date','lon','lat','events','url','period']
sites=table('sites',fields,True)
items=table('finds',['site_key','category','type','year_from','year_to','min_count','max_count'])
activity=table('events',['site_key','category','type','date_from','date_to'])
credits=table('credits',['source','terms','link'])
def insert(layer,row,xy=None):
    f=ogr.Feature(layer.GetLayerDefn())
    for i,v in enumerate(row):
        if v is not None:f.SetField(i,v)
    if xy:
        geom=ogr.Geometry(ogr.wkbPoint)
        geom.AddPoint_2D(*xy)
        f.SetGeometry(geom)
    layer.CreateFeature(f)

db.StartTransaction()
for row in [('SLKS','Fund og Fortidsminder, Slots- og Kulturstyrelsen','https://kulturarv.slks.dk/data'),('OSM','© OpenStreetMap contributors · ODbL 1.0','https://www.openstreetmap.org/copyright'),('Wikidata','Wikidata · CC0','https://www.wikidata.org/')]:insert(credits,row)
insert(credits,['Rügen periods','Selected named sites, LPV Rügen','https://lpv-ruegen.de/Konzept/Themenwege/Tafeln/Tafel_Heilige_Staetten_deutsch.pdf'])
for r in records.values():
    r.setdefault('period',None)
    r.setdefault('url','https://kulturarv.slks.dk/')
    insert(sites,[r[k] for k in fields],(r['lon'],r['lat']))
    for item in r['items']:insert(items,[r['key'],*item])
    r['items']=list(dict.fromkeys(t[:4]+(r['period'],) for t in r['items']))
for row in events:insert(activity,row)
db.CommitTransaction()
db=None
with sqlite3.connect(tmp) as c:
    for sql in ['CREATE UNIQUE INDEX site_id ON sites(key)','CREATE INDEX areas ON sites(region,status)','CREATE INDEX find_id ON finds(site_key)','CREATE INDEX event_id ON events(site_key)']:c.execute(sql)
    assert c.execute('PRAGMA integrity_check').fetchone()==('ok',)
    print(c.execute('select region,status,count(*) from sites group by 1,2').fetchall())
    print(c.execute('select count(*) from finds').fetchone(),len(events))
    print(c.execute('select category,type,year_from,year_to,count(*) from finds group by 1,2,3,4 order by 5 desc limit 10').fetchall())
    print('City',c.execute("select count(*) from sites where lon between 10.197 and 10.2185 and lat between 56.1505 and 56.1596").fetchone())
import shutil
shutil.copyfile(tmp,dest)
(out/'sites.json').write_text(json.dumps(list(records.values()),ensure_ascii=False,separators=(',',':')))
