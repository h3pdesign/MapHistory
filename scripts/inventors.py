#!/usr/bin/env python3
"""Rebuild public/inventors: the German inventors, their towns, workplaces and links, and the world's fairs.

python3 scripts/inventors.py [FOLDER]          with FOLDER also the pictures, needs Pillow

Reads data/inventors.txt, which describes its own format, data/art/inventors.txt, data/fairs.txt and the event database.
map.json has the form that src/people.js describes. Its meetings are the links between two people and the events of the
history globe that data/inventors.txt names. Besides:

  works   [group,rank,first,last or 0,1 if destroyed then,longitude,latitude,en,de,people,text,German text,source,address]
  sources by person: [name,address] pairs
  large   people with a larger portrait

fairs.json lists [year,title of the event,name,German name,first day,last day,millions of visits,picture or 0], where a
picture is [name in public/inventors,title of the file on Commons,author,licence,its address,1 if there is a larger one].
With FOLDER it asks Wikidata for the picture of each person and Wikimedia Commons for the licences, keeps only pictures in
the public domain or under CC0, CC BY and CC BY-SA, and writes public/art/people/KEY.webp and public/inventors/YEAR.webp for
the walls and larger ones to public/inventors/large for the pages.
Answers and downloads stay in FOLDER. data/art/portraits.txt holds choices made by hand.
Run it after scripts/history.py.
"""
import json,os,re,sqlite3,sys,unicodedata,urllib.parse
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
lines = lambda name:[line for line in (root/'data'/name).read_text().splitlines() if line.strip() and not line.startswith('#')]
GROUPS = dict(
    E=['#a8650c','Electricity and computing','Elektrizität und Rechner'],
    M=['#4a5a68','Machines and railways','Maschinen und Eisenbahnen'],
    I=['#8f3b22','Iron, steel and glass','Eisen, Stahl und Glas'],
    V=['#1f6f5c','Engines and cars','Motoren und Autos'],
    F=['#2a6da3','Flight','Luftfahrt'],
    O=['#6a4a9c','Optics and measuring','Optik und Messen'],
    C=['#7d6a00','Chemistry','Chemie'],
    H=['#b03a5b','Medicine','Medizin'],
    D=['#8a5a2b','Daily life','Alltag'])
KINDS = dict(b=['family','Familie'],p=['partners and colleagues','Partner und Kollegen'],t=['teacher and pupil','Lehrer und Schüler'],
    c=['customer or supplier','Kunde oder Lieferant'],r=['rivals','Konkurrenten'])
# Families of whom several are shown keep their first names.
SHARED = {'Siemens','Krupp','Bosch','Benz','Henschel'}
letters = list(GROUPS)
db = sqlite3.connect(root/'public/history/events.sqlite')

known,gnd,towns = {},{},{}
for line in lines('art/inventors.txt'):
    key,ident,en,de,born,died,english,german = line[1:].split('|')
    assert key not in known and re.fullmatch(r'Q\d+',ident),line
    known[key] = dict(id=ident,name=[en,de or en],born=int(born),died=int(died),text=[english,german])
def short(name):
    name = re.sub(r' \(.*?\)','',name)
    last = name.split()[-1]
    return re.sub(r'^(\S+) von ',r'\1 ',name) if last in SHARED else name[name.rindex(' von '):][5:] if ' von ' in name else last
def source(text):
    name,_,value = text.partition('=')
    if name.startswith('ndb'):
        key = name[4:]
        name,value = 'Neue Deutsche Biographie: '+known[key]['name'][1],f'https://www.deutsche-biographie.de/pnd{gnd[key]}.html'
    assert not value or value.startswith('https://'),text
    return [name,value]

people,places,order,works,meetings,sources,position,shared = [],[],{},[],[],{},{},{}
rows = lines('inventors.txt')
for line in rows:
    if line.startswith('p '):
        key,number = line.split()[1],re.search(r'\|ndb=(\w+)',line)
        if number:gnd[key] = number[1]
    elif line.startswith('o '):
        name,point,*german = line[2:].split('|')
        towns[name] = [*map(float,point.split(',')),name,(german or [name])[0]]
def spot(name):
    if name not in order:
        order[name] = len(places)
        places.append(towns[name])
    return order[name]
def home(i,year):
    """Where a person lived in a year."""
    homes = people[i][10]
    return places[next((h for h in reversed(homes) if h[1]<=year),homes[0])[0]][:2]
for line in rows:
    try:
        head,*rest = line.split('|')
        if head[0]=='o':continue
        if head[0]=='p':
            _,key,field = head.split()
            p = known[key]
            stops = [(int(s[:4]),s[5:]) for s in rest[0].split('; ')]
            years = [y for y,_ in stops]
            assert years==sorted(years) and years[0]>=p['born'] and years[-1]<=p['died'],'years'
            homes = [[spot(town),year,years[n+1] if n+1<len(years) else p['died']] for n,(year,town) in enumerate(stops)]
            position[key] = len(people)
            people.append([key,letters.index(field),*map(short,p['name']),*p['name'],p['born'],p['died'],*p['text'],homes])
            for event in rest[1].split('; '):shared.setdefault((int(event[:4]),event[5:]),[]).append(position[key])
            sources[key] = [source(re.sub(r'^ndb=\w+$','ndb:'+key,s)) for s in rest[2].split('; ')]
        elif head[0]=='w':
            _,field,rank,span = head.split()
            first,_,last = span.rstrip('!').partition('-')
            lon,lat = map(float,rest[0].split(','))
            en,_,de = rest[1].partition('~')
            assert -10<lon<50 and 35<lat<65 and int(first)<int(last or 9999)
            works.append([letters.index(field),int(rank),int(first),int(last or 0),int(span.endswith('!')),lon,lat,en,de or en,
                [position[k] for k in rest[2].split(',')],*rest[3:5],*source(rest[5])])
        else:
            a,b,kind,year = head[2:].split()
            a,b,year = position[a],position[b],int(year)
            both = [f'{short(people[a][4+n])} {w} {short(people[b][4+n])} · {KINDS[kind][n]}' for n,w in enumerate(('and','und'))]
            key = people[a][0] if people[a][0] in gnd else people[b][0]
            meetings.append([year,[a,b],*home(a,min(year,people[a][7])),*both,*rest,*source('ndb:'+key)])
    except (AssertionError,ValueError,KeyError,TypeError,IndexError) as error:
        raise SystemExit(f'inventors.txt: {error!r}\n{line}')
assert len(people)==len(known),set(known)-set(position)
assert len({frozenset(m[1]) for m in meetings})==len(meetings),'a link stands twice'
for (year,title),who in shared.items():
    found = db.execute('SELECT longitude,latitude,title_en,title_de,description_en,description_de,source,source_url FROM events WHERE year=? AND title_en=?',(year,title)).fetchall()
    assert len(found)==1,(year,title)
    meetings.append([year,who,*found[0][:6],found[0][6] or 'MapHistory',found[0][7]])
meetings.sort(key=lambda m:m[0])

out = root/'public/inventors'
out.mkdir(exist_ok=True)
def older(name,of):
    file = out/name
    return of(json.loads(file.read_text())) if file.exists() else {}
pictures = older('map.json',lambda data:data['pictures'])
views = older('fairs.json',lambda data:{f'{f[0]} {f[1]}':f[7] and f[7][:5] for f in data})
fairs = []
for line in lines('fairs.txt'):
    year,title,en,de,first,last,visits,file = line.split('|')
    assert db.execute('SELECT count(*) FROM events WHERE year=? AND title_en=?',(year,title)).fetchone()==(1,),line
    fairs.append([int(year),title,en,de,first,last,float(visits or 0),file])

def files(folder,wanted,size,target,quality,large,halves=(),width=960):
    """The free pictures among wanted, {key:file on Commons}, saved as target(key) and, within the size large, in
    public/inventors/large, with their credits.
    Of the stereo cards in halves only the left picture stays."""
    from portraits import FREE,commons,fetch,plain,scan
    (out/'large').mkdir(exist_ok=True)
    answers = commons(folder,sorted(set(wanted.values())),width)
    found = {}
    for key,name in wanted.items():
        info = answers.get(name)
        meta = {k:v['value'] for k,v in info['extmetadata'].items()} if info else {}
        licence = meta.get('LicenseShortName','')
        path = fetch(folder,info,whole=True) if FREE.match(licence) else None
        if not path:
            print('no picture',key,name,licence)
            continue
        picture = scan(path,info)
        if key in halves:
            wide,high = picture.size
            picture = picture.crop((wide*.07,high*.06,wide*.49,high*.94))
        small = picture.copy()
        small.thumbnail(size,1)
        small.save(target(key),quality=quality,method=6)
        picture.thumbnail(large,1)
        if picture.width>small.width*1.2:picture.save(out/'large'/(key+'.avif'),quality=50)
        else:(out/'large'/(key+'.avif')).unlink(missing_ok=True)
        author = plain(meta.get('Artist',''))
        found[key] = [info['title'],'' if 'uploader' in author else author,licence,meta.get('LicenseUrl','')]
    return found
def portraits(folder):
    from genealogy import ask_all
    from portraits import PICTURES
    os.makedirs(folder,exist_ok=True)
    chosen,skip = {},set()
    for line in lines('art/portraits.txt'):
        kind,key,*name = line.split(None,2)
        if key not in known:continue
        if kind=='skip':skip.add(key)
        else:chosen[key] = name[0]
    names = {p['id']:key for key,p in known.items()}
    for row in sorted(ask_all(folder,sorted(names),PICTURES),key=lambda r:r['i']):
        if 'FilePath/' in row['i']:chosen.setdefault(names[row['p']],urllib.parse.unquote(row['i'].split('FilePath/')[1]))
    target = root/'public/art/people'
    target.mkdir(parents=True,exist_ok=True)
    return files(folder,{k:v for k,v in chosen.items() if k not in skip},(320,420),lambda key:target/(key+'.webp'),72,(680,900))

plain_name = lambda name:unicodedata.normalize('NFD',name).encode('ascii','ignore').decode().lower()
slug = lambda f:f'{f[0]}-'+re.sub(r'\W+','-',plain_name(f[2].split(',')[0].rsplit(' ',1)[0]))
if len(sys.argv)>1:
    pictures = portraits(sys.argv[1])
    large = os.path.join(sys.argv[1],'fairs')
    os.makedirs(large,exist_ok=True)
    got = files(large,{slug(f):f[7].lstrip('<') for f in fairs if f[7]},(560,420),lambda key:out/(key+'.webp'),62,(1280,960),{slug(f) for f in fairs if f[7][:1]=='<'},1280)
    views = {f'{f[0]} {f[1]}':[slug(f),*got[slug(f)]] for f in fairs if slug(f) in got}
has_large = lambda key:(out/'large'/(key+'.avif')).exists()
views = {key:[*view,int(has_large(view[0]))] for key,view in views.items() if view}
def save(name,data):
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/name).write_text(text)
    print(name,len(text)//1024+1,'KB')
save('map.json',dict(groups=list(GROUPS.values()),people=people,places=places,meetings=meetings,pictures=pictures,works=works,sources=sources,large=[key for key in pictures if has_large(key)]))
save('fairs.json',[[*f[:7],views.get(f'{f[0]} {f[1]}',0)] for f in fairs])
print(len(people),'people,',len(works),'works,',len(meetings),'links and events,',len(pictures),'portraits,',len(fairs),'fairs,',len(views),'pictures of fairs')
