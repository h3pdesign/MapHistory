"""Compile the bilingual archive into an offline SQLite database and small viewer pages."""
import json
import re
import sqlite3
import tempfile
import unicodedata
from multiprocessing import Pool
from pathlib import Path
from urllib.parse import quote, urlparse

from curves import rounded
from shapely import LineString

from coast import harbour
from sealanes import clear,detour,mend

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/expeditions"
OUT.mkdir(exist_ok=True)
builtins = {
    "endeavour": (1768,"1768–1771","sea","James Cook · Joseph Banks · Tupaia","First voyage · Endeavour","Erste Reise · Endeavour"),
    "resolution": (1772,"1772–1775","sea","James Cook · Georg & Reinhold Forster","Second voyage · Resolution & Adventure","Zweite Reise · Resolution & Adventure"),
    "discovery": (1776,"1776–1780","sea","James Cook · Charles Clerke · John Gore","Third voyage · Resolution & Discovery","Dritte Reise · Resolution & Discovery"),
    "rhein": (1790,"1790","land","Georg Forster · Alexander von Humboldt","The Lower Rhine and western Europe","Niederrhein und Westeuropa"),
    "russland": (1765,"1765–1766","land","Georg & Reinhold Forster","Journey to Russia","Russlandreise")
}

# Geographic windows overlap deliberately. Pacific crosses the antimeridian.
regions = [
    ('Europe','Europa',-12,36,35,71), ('Mediterranean','Mittelmeer',-6,30,37,46),
    ('Africa','Afrika',-26,-36,52,36), ('Indian Ocean','Indischer Ozean',30,-48,118,26),
    ('Asia','Asien',40,5,170,75), ('East Asia','Ostasien',100,20,150,55),
    ('Southeast Asia','Südostasien',94,-11,141,24), ('Oceania','Ozeanien',110,-50,-125,23),
    ('Pacific','Pazifik',125,-60,-70,62), ('North America','Nordamerika',-170,15,-52,84),
    ('Caribbean','Karibik',-89,9,-59,28), ('South America','Südamerika',-82,-57,-34,13),
    ('North Atlantic','Nordatlantik',-65,30,-5,67), ('South Atlantic','Südatlantik',-66,-57,20,0),
    ('Arctic · 66° N+','Arktis · ab 66° N',-180,66,180,90),
    ('Antarctic · 60° S+','Antarktis · ab 60° S',-180,-90,180,-60)
]

def normal(text):
    return ''.join(c for c in unicodedata.normalize("NFKD", text.casefold()) if not unicodedata.combining(c))

def write(name, data):
    (OUT/name).write_text(json.dumps(data, ensure_ascii=False, separators=(',',':'))+'\n')

def records():
    features = json.loads((ROOT/'public/forster.geojson').read_text())['features']
    en = json.loads((ROOT/'src/atlas.en.json').read_text())
    for key, values in builtins.items():
        stops = []
        for feature in features:
            p = feature['properties']
            if p['journey_id'] != key:
                continue
            if feature['geometry']['type'] == 'MultiLineString':
                path = feature['geometry']['coordinates']
            else:
                translated = en[p['id']]
                stops.append([*feature['geometry']['coordinates'],p['date'],translated.get('name',p['name']),p['name'],translated['description'],p['description'],p.get('source',p['reference'])])
        yield [key,*values,stops[0][-1]],stops,path
    for block in (ROOT/'data/expeditions.txt').read_text().strip().split('\n\n'):
        header,*rows = block.splitlines()
        key,year,years,kind,people,title_en,title_de,source=header.split('|')
        source=source.replace('wiki:', 'https://en.wikipedia.org/wiki/')
        assert re.fullmatch('[a-z0-9-]+',key) and source.startswith('https://')
        stops,points=[],[]
        for row in rows:
            place,*detail=row.split('|')
            lon,lat,*name=place.split(' ',2)
            lon,lat=float(lon),float(lat)
            assert -180<=lon<=180 and -90<=lat<=90
            points.append([lon,lat])
            if name:
                date,en_text,de_text=detail
                names=name[0].split('~')
                assert en_text and de_text
                stops.append([lon,lat,date or years,names[0],names[-1],en_text,de_text,source])
        assert len(stops)>=2 and stops[0][:2]==points[0] and stops[-1][:2]==points[-1]
        yield [key,int(year),years,kind,people,title_en,title_de,source],stops,[points]

def course(path,kind,changes,stops):
    # Each override replaces one original outgoing leg with (mode, arrival)
    # pairs. Keep numbered visits and split the display path at the date line.
    points=sum(path,[])
    result=[[points[0]]]
    modes=[]
    index=0
    for i,end in enumerate(points[1:]):
        for mode,point in changes.get(str(i),[[kind,end]]):
            if not modes or modes[-1]['mode']!=mode:
                modes.append(dict(start=index,mode=mode))
            if abs(result[-1][-1][0]-point[0])==360:
                result.append([])
            result[-1].append(point)
            index+=1
    visits=iter(sum(result,[]))
    assert all(stop[:2] in visits for stop in stops)
    return smooth(*around(result,modes,stops))

def around(path,modes,stops):
    # Lead voyages around land, see scripts/sealanes.py. Bends of the line that lie ashore move to the water.
    index=0
    marked={tuple(s[:2]) for s in stops}
    ways=[m['mode'] for m,after in zip(modes,[*modes[1:],dict(start=sum(map(len,path))-1)]) for _ in range(m['start'],after['start'])]
    for part in path:
        for n,point in enumerate(part):
            if 0<index<len(ways) and tuple(point) not in marked and abs(point[0])<180 and {ways[index-1],ways[index]}&{'sea','port'}:part[n]=[round(v,3) for v in harbour(tuple(point))]
            index+=1
    result,moved,index,extra=[],{},0,0
    starts={m['start']:m['mode'] for m in modes}
    mode=None
    for part in path:
        result.append([])
        for n,point in enumerate(part):
            result[-1].append(point)
            if index in starts:
                mode=starts[index]
                moved[index]=index+extra
            if n<len(part)-1 and mode in ('sea','port'):
                between=detour(tuple(point),tuple(part[n+1]))
                result[-1]+=between
                extra+=len(between)
            index+=1
    return result,[dict(start=moved[m['start']],mode=m['mode']) for m in modes]

def smooth(path,modes):
    # Add the bends between the points. The points themselves stay, and so do their modes.
    points=sum(path,[])
    kinds=[m['mode'] for m,last in zip(modes,[*[m['start'] for m in modes[1:]],len(points)-1]) for _ in range(m['start'],last)]
    legs=rounded(points,kinds)
    # A wide bend can touch an island again.
    for i,leg in enumerate(legs):
        if kinds[i] in ('sea','port'):
            line=[tuple(points[i]),*map(tuple,leg),tuple(points[i+1])]
            legs[i]=[[round(v,3) for v in p] for a,b in zip(line,line[1:]) for p in [a,*(clear(a,b) if abs(a[0]-b[0])<180 else [])]][1:]
            legs[i]=[list(p) for p in LineString([points[i],*legs[i],points[i+1]]).simplify(.002).coords[1:-1]] if abs(points[i][0]-points[i+1][0])<180 and legs[i] else legs[i]
            legs[i]=[list(p) for p in mend([points[i],*legs[i],points[i+1]])[1:-1]]
    result,starts,count,index=[],[],0,0
    for part in path:
        result.append([])
        for n,point in enumerate(part):
            starts.append(count)
            result[-1].append(point)
            count+=1
            if n<len(part)-1:
                before=point[0]
                for lon,lat in legs[index]:
                    # A bend at the date line stays on its side, unless the leg itself crosses it.
                    if abs(part[n+1][0]-point[0])<=180 and abs(lat)<85:
                        lon=max(-180,min(180,lon+360*round((before-lon)/360)))
                    result[-1].append([lon,lat])
                    before=lon
                    count+=1
            index+=1
    return dict(type='MultiLineString',coordinates=result,modes=[dict(start=starts[m['start']],mode=m['mode']) for m in modes])

def compile_archive(db):
    changes=json.loads((ROOT/'data/courses.json').read_text())
    core={}
    db.executescript("""
    CREATE TABLE expeditions(id TEXT PRIMARY KEY, start_year INTEGER, dates TEXT, mode TEXT,
      people TEXT, title_en TEXT, title_de TEXT, source TEXT, geometry_geojson TEXT);
    CREATE TABLE stops(expedition_id TEXT REFERENCES expeditions(id), sequence INTEGER,
      longitude REAL, latitude REAL, date_label TEXT, name_en TEXT, name_de TEXT,
      description_en TEXT, description_de TEXT, source TEXT, PRIMARY KEY(expedition_id,sequence));
    CREATE TABLE explorers(expedition_id TEXT PRIMARY KEY REFERENCES expeditions(id), summary_en TEXT, summary_de TEXT,
      points_en TEXT, points_de TEXT, picture TEXT, picture_en TEXT, picture_de TEXT, author TEXT, licence TEXT, picture_source TEXT);
    CREATE INDEX chronology ON expeditions(start_year,mode);
    CREATE VIRTUAL TABLE search USING fts5(expedition_id UNINDEXED, people, title, places, notes);
    """)
    # Written by scripts/explorers.py. Points stand on lines of their own.
    about=json.loads((OUT/'explorers.json').read_text())
    index,chunk,files=[],{},[]
    known=sorted(records(),key=lambda r:r[0][1])
    with Pool() as pool:courses=pool.starmap(course,[(path,meta[3],changes.get(meta[0],{}),stops) for meta,stops,path in known],2)
    for (meta,stops,path),geometry in zip(known,courses):
        key,year,years,kind,people,en,de,source=meta
        if key in builtins:
            core[key]=geometry
        db.execute('INSERT INTO expeditions VALUES(?,?,?,?,?,?,?,?,?)',[*meta,json.dumps(geometry)])
        db.executemany('INSERT INTO stops VALUES(?,?,?,?,?,?,?,?,?,?)',([key,i,*p] for i,p in enumerate(stops,1)))
        if key in about['journeys']:
            picture,summary_en,summary_de,points_en,points_de=about['journeys'][key]
            shown=[None]*6
            if picture:
                file,author,licence,shows_en,shows_de=about['pictures'][picture]
                shown=[picture,shows_en,shows_de,author,about['licences'][licence][0],'https://commons.wikimedia.org/wiki/File:'+quote(file)]
            db.execute('INSERT INTO explorers VALUES(?,?,?,?,?,?,?,?,?,?,?)',(key,summary_en,summary_de,'\n'.join(points_en),'\n'.join(points_de),*shown))
        places=' '.join(' '.join(p[3:5]) for p in stops)
        notes=' '.join(' '.join(p[5:7]) for p in stops)
        db.execute('INSERT INTO search VALUES(?,?,?,?,?)',(key,people,en+' '+de,places,notes))
        shard=None
        if key not in builtins:
            shard=len(files)
            chunk[key]=dict(stops=[p[:-1] for p in stops],path=geometry['coordinates'],modes=geometry['modes'],source=source,credit=urlparse(source).hostname.removeprefix('www.'))
            if len(chunk)==8:
                files.append(chunk)
                chunk={}
        terms=normal(' '.join([key,'wikinger viking'*(key.startswith('viking-') or key in ('vinland','fadlan')),years,people,en,de,places,*[p[2] for p in stops]]))
        areas=[i for i,(_,_,w,s,e,n) in enumerate(regions)
               if any(s<=y<=n and (w<=x<=e if w<=e else x>=w or x<=e) for x,y,*_ in stops)]
        index.append(dict(id=key,areas=areas,year=year,years=years,kind=kind,people=people,en=en,de=de,count=len(stops),page=shard,terms=terms))
    write('../atlas-core.json',core)
    if chunk: files.append(chunk)
    for i,chunk in enumerate(files):write(f'routes-{i}.json',chunk)
    for i in range(0,len(index),128):write(f'index-{i//128}.json',index[i:i+128])
    write('manifest.json',dict(regions=regions,count=len(index),pages=(len(index)+127)//128))
    db.commit()
    assert db.execute('PRAGMA integrity_check').fetchone()==('ok',)
    print(len(index),'routes,',db.execute('SELECT count(*) FROM stops').fetchone()[0],'stops')

with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'expeditions.sqlite'
    db=sqlite3.connect(path)
    compile_archive(db)
    db.close()
    (OUT/path.name).write_bytes(path.read_bytes())
