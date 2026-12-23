"""Rebuild History of the World. Use --vision PATH to refresh dated source links."""
import argparse
import json
import sqlite3
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'public/history'
out.mkdir(exist_ok=True)
snapshot = root / 'data/history-vision.json'
parser = argparse.ArgumentParser()
parser.add_argument('--vision',type=Path)
path = parser.parse_args().vision
vision = sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True) if path else None
links = {} if vision else json.loads(snapshot.read_text())

def write(file,data):
    file.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')

def source(key,year):
    if key.startswith('@'):
        if vision:
            rows=vision.execute("""SELECT id,start_label,source_url FROM timeline_records
                WHERE id LIKE 'chronology:%' AND instr(title,?)=1""",(key[1:],)).fetchall()
            assert len(rows)==1,(key,rows)
            links[key]=rows[0]
        ident,label,url=links[key]
        # History Vision numeric values use astronomical years. Use the historical labels.
        assert label.removeprefix('c. ')==f"{abs(year)} {'BCE' if year<0 else 'CE'}",(key,label)
        return ident,url
    if key.startswith('https://'):
        return None,key
    if key.startswith('!'):
        return None,'https://www.worldhistory.org/timeline/'+key[1:]+'/'
    return None,'https://en.wikipedia.org/wiki/'+key

places={}
for line in (root/'data/history-places.txt').read_text().splitlines():
    key,x,y,name=line.split(' ',3)
    assert key not in places and -180<=float(x)<=180 and -90<=float(y)<=90
    places[key]=(float(x),float(y),name.split('~')[0],name.split('~')[-1])
events=[]
for line in (root/'data/history.txt').read_text().splitlines():
    if not line or line.startswith('#'):continue
    head,en,de,note,detail,ref=line.split('|')
    when,groups,kind,key=head.split()
    year=int(when.strip('~'))
    assert year and kind.lower() in 'bpnicdl' and set(groups)<=set('EGRMU')
    assert all([en,de,note,detail,ref])
    if key not in 'Mainz Runnymede Vienna Berlin Paris Waterloo Wall Kalkriese Lisbon Alesia Gaugamela Babylon Toledo Turin Guernica Sarajevo Srebrenica Kosovo Sevastopol Yalta LisbonCarmo'.split() and places[key][1]<45.5 and 'M' not in groups:
        groups+='M'
    if key in 'Academy Actium Adrianople Aegates Aigai Alesia Andros Antikythera Arpinum Athens Attica Brindisi Cannae Capua Chaeronea Circus Colosseum Constantinople Corinth Delos Dimini Forum Kalkriese Knossos Kos Leuctra Marathon Messina Milan Milvian Mycenae Nola Olympia Pantheon Pella Pharsalus Philippi Piraeus Plataea Pompeii Pompey Pydna Ravenna Rome Rubicon Salamis Sesklo Sophia Sparta Stagira Syracuse Thera Thermopylae Thessaloniki Trasimene Trebia Vesuvius Wall Malta Gozo'.split():
        groups+='U'
    ident,url=source(ref,year)
    events.append((year,int(when.startswith('~')),groups,kind.lower(),int(kind.isupper()),*places[key],en,de,note,detail,url,ident))
events.sort(key=lambda r:r[0])
if vision:
    write(snapshot,links)
    vision.close()
with tempfile.TemporaryDirectory() as tmp:
    file=Path(tmp)/'events.sqlite'
    db=sqlite3.connect(file)
    db.executescript("""
      CREATE TABLE events(id INTEGER PRIMARY KEY,year INTEGER NOT NULL CHECK(year<>0),approximate INTEGER,
        groups_text TEXT,category TEXT,highlight INTEGER,longitude REAL,latitude REAL,place_en TEXT,place_de TEXT,
        title_en TEXT,title_de TEXT,description_en TEXT,description_de TEXT,source_url TEXT,vision_id TEXT);
      CREATE INDEX chronology ON events(year,category);
      CREATE INDEX categories ON events(category,year);
      CREATE VIRTUAL TABLE spatial USING rtree(id,west,east,south,north,first_year,last_year);
      CREATE VIRTUAL TABLE search USING fts5(title_en,title_de,place_en,place_de,description_en,description_de,content='events',content_rowid='id');
    """)
    db.executemany("INSERT INTO events VALUES(NULL,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",events)
    db.execute("INSERT INTO spatial SELECT id,longitude,longitude,latitude,latitude,year,year FROM events")
    db.execute("INSERT INTO search(search) VALUES('rebuild')")
    db.commit()
    assert db.execute('pragma integrity_check').fetchone()==('ok',)
    db.close()
    (out/file.name).write_bytes(file.read_bytes())
pages=[]
for i in range(0,len(events),64):
    batch=events[i:i+64]
    write(out/f'index-{i//64}.json',[r[:11] for r in batch])
    write(out/f'notes-{i//64}.json',[r[11:] for r in batch])
    pages.append([batch[0][0],batch[-1][0],''.join(sorted(set(''.join(r[2] for r in batch))))])
write(out/'manifest.json',dict(count=len(events),size=64,pages=pages))
print(len(events),'events,',len(links),'History Vision records,',len(places),'places')
