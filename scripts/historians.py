#!/usr/bin/env python3
"""Rebuild public/historians, the Greek and Roman historians, their works, journeys and the passages behind the events.

python3 scripts/historians.py [FOLDER]          needs shapely, with FOLDER also the portraits and Pillow

map.json holds the people and passages, lives.json a map of the homes of each, travels.json the overview of their journeys.

Reads data/historians.txt and data/historians-passages.txt, which describe their own formats, and the chronologies.
With FOLDER it fetches the portraits as scripts/weimar.py does and writes public/art/people/KEY.webp.
data/art/portraits.txt holds choices made by hand, data/historians-portraits.txt what each picture really shows.
The journeys have the keys of the travellers as ids. Run scripts/expeditions.py before, and scripts/history.py after, for the mark of the events.
"""
import json,os,re,sys,urllib.parse
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
lines = lambda name:[line for line in (root/'data'/name).read_text().splitlines() if line.strip() and not line.startswith('#')]
pair = lambda text:[text.split('~')[0],text.split('~')[-1]]
years = lambda text:[int(year) for year in text.split(':')]

# Events by year and English title.
where = {}
for file in sorted((root/'data').glob('history-places*.txt')):
    for line in file.read_text().splitlines():
        key,x,y,name = line.split(' ',3)
        where[key] = [float(x),float(y)]
events = {}
for line in lines('history.txt'):
    head,en,de,english,german,source = line.split('|')
    events[int(head.split()[0].strip('~')),en] = [*where[head.split()[3]],en,de,english,german,'','']
for file in sorted((root/'data').glob('chronology*.txt')):
    for line in lines(file.name):
        head,en,de,english,german,credit,url = line.split('|')
        year,_,place = head.split()[:3]
        events.setdefault((int(year.strip('~')),en),[*where[place],en,de,english,german,credit,url])
journeys = set()
for block in (root/'data/expeditions.txt').read_text().strip().split('\n\n'):
    head,start,*_ = block.splitlines()
    key,year,_,_,who,en,de,url = head.split('|')
    journeys.add(key)
    events.setdefault((int(year),who+' · '+en),[*map(float,start.split()[:2]),who+' · '+en,who+' · '+de,'','','',url])

groups,people,places,works,spots,ids = {},{},[],{},{},{}
meetings,passages = [],[]

def address(work,place):
    """Page of the passage where the edition has one for each book or chapter, otherwise the page of the edition."""
    link = work[-1]
    book,_,chapter = place.partition('.')
    if link.startswith('urn:'):
        # A range opens at its beginning.
        stop = '' if link.endswith('.') else ':'
        return 'https://scaife.perseus.org/reader/urn:cts:'+link[4:]+stop+re.match(r'[\d.]+',place)[0].rstrip('.')+'/'
    if '=' in link.split('://')[0]:
        link = [part.split('=',1)[1] for part in link.split() if int(part.split('=',1)[0])<=int(re.match(r'\d+',book)[0])][-1]
    number = lambda text:(re.match(r'\d+',text) or [''])[0]
    return link.replace('{1}',number(book)).replace('{2}',number(chapter))

for line in lines('historians.txt'):
    try:
        if line[0]=='@':
            key,ident,group,short,full,born,died,dates,datum,en,de,credit,url = [part.strip() for part in line[1:].split('|')]
            assert key not in people and re.fullmatch(r'Q\d+',ident) and url.startswith('https://') and int(born)<int(died)
            ids[key] = ident
            people[key] = [key,list(groups).index(group),*pair(short),*pair(full),int(born),int(died),en,de,[],
                dict(dates=[dates,datum],source=[credit,url],works=[],used=[])]
            if key in journeys:people[key][11]['journey'] = 1
            continue
        head,*rest = [part.strip() for part in line.split('|')]
        kind,key,*more = head.split(None,2)
        if kind=='place':
            x,y,name = more[0].split(' ',2)
            spots[key] = len(places)
            places.append([float(x),float(y),*pair(name)])
        elif kind=='group':groups[key] = rest
        elif kind=='home':
            homes = []
            for home in rest[0].split(';'):
                place,span = home.split()
                homes.append([spots[place.strip('~')],*years(span),int(place[0]=='~')])
            born,died = people[key][6:8]
            assert all(a<=b for _,a,b,_ in homes) and all(p[2]<=q[1] for p,q in zip(homes,homes[1:])),'years'
            assert born<=homes[0][1] and homes[-1][2]<=died,'outside the life'
            people[key][10] = homes
        elif kind=='covers':people[key][11]['covers'] = [*years(rest[0]),*rest[1:]]
        elif kind=='work':
            title,titel,about,ueber,link = rest
            people[more[0]][11]['works'].append([title,titel,about,ueber,'https://scaife.perseus.org/library/urn:cts:'+link[4:].split(':T')[0]+'/' if link.startswith('urn:') else address([link],'1.1') if link else ''])
            if key!='-':
                assert key not in works
                works[key] = [list(people).index(more[0]),title,titel,link]
        elif kind=='quote':
            ref,place = rest[0].split()
            people[key][11]['quote'] = [*rest[1:],*works[ref][1:3],place,address(works[ref],place)]
        elif kind=='native':people[key][11]['native'] = rest[0]
        elif kind=='books':
            work, = [w for w in people[key][11]['works'] if w[0]==rest[0]]
            left = [] if rest[2]=='-' else [years(part) for part in rest[2].split()]
            assert all(1<=a<=b<=int(rest[1]) for a,b in left)
            work.append([int(rest[1]),left])
        elif kind=='used':people[key][11]['used'] = rest[0].split()
        else:
            assert kind=='life'
            year = int(key)
            meetings.append([year,[list(people).index(k) for k in more[0].split()],*events[year,rest[0]]])
    except (AssertionError,ValueError,KeyError,IndexError) as error:
        raise SystemExit(f'historians.txt: {error!r}\n{line}')
order = list(people)
for person in people.values():person[11]['used'] = [order.index(k) for k in person[11]['used']]
assert meetings==sorted(meetings,key=lambda m:m[0]) and all(p[10] and p[11]['works'] and 'covers' in p[11] for p in people.values())
for line in lines('historians-passages.txt'):
    try:
        event,ref,en,de = [part.strip() for part in line.split('|')]
        year,title = event.split(' ',1)
        key,place = ref.split(' ',1)
        lon,lat,name,titel = events[int(year),title][:4]
        author,work,werk,_ = works[key]
        passages.append([int(year),name,titel,lon,lat,author,work,werk,place,en,de,address(works[key],place)])
    except (ValueError,KeyError) as error:
        raise SystemExit(f'historians-passages.txt: {error!r}\n{line}')
passages.sort(key=lambda p:p[0])

out = root/'public/historians'
out.mkdir(exist_ok=True)
file = out/'map.json'
pictures = json.loads(file.read_text())['pictures'] if file.exists() else {}

def portraits(folder):
    """Title on Commons, author, licence, its address and what the picture shows, for each person, and the pictures themselves."""
    from PIL import Image
    from genealogy import ask_all
    from portraits import FREE,PICTURES,commons,fetch,plain
    os.makedirs(folder,exist_ok=True)
    chosen,skip = {},set()
    for line in lines('art/portraits.txt'):
        kind,key,*name = line.split(None,2)
        if key not in people:continue
        if kind=='skip':skip.add(key)
        else:chosen[key] = name[0]
    names = {ident:key for key,ident in ids.items()}
    for row in sorted(ask_all(folder,sorted(names),PICTURES),key=lambda r:r['i']):
        if 'FilePath/' in row['i']:chosen.setdefault(names[row['p']],urllib.parse.unquote(row['i'].split('FilePath/')[1]))
    files = commons(folder,sorted(set(chosen.values())))
    target = root/'public/art/people'
    found = {}
    for key in people:
        info = None if key in skip else files.get(chosen.get(key))
        meta = {k:v['value'] for k,v in info['extmetadata'].items()} if info else {}
        licence = meta.get('LicenseShortName','')
        path = fetch(folder,info) if FREE.match(licence) else None
        if not path:
            print('no picture',key,chosen.get(key),licence)
            continue
        picture = Image.open(path).convert('RGB')
        if key in cuts:
            left,top,right,bottom = cuts[key]
            picture = picture.crop((int(left*picture.width),int(top*picture.height),int(right*picture.width),int(bottom*picture.height)))
        picture.thumbnail((320,420),1)
        picture.save(target/(key+'.webp'),quality=72,method=6)
        author = plain(meta.get('Artist',''))
        found[key] = [info['title'],'' if 'uploader' in author else author,licence,meta.get('LicenseUrl','')]
    return found

shows,cuts = {},{}
for line in lines('historians-portraits.txt'):
    key,en,de,*cut = line.split('|')
    shows[key] = [en,de]
    if cut:cuts[key] = [float(part) for part in cut[0].split()]
if len(sys.argv)>1:pictures = portraits(sys.argv[1])
assert set(pictures)<=set(shows),set(pictures)-set(shows)
pictures = {key:[*picture[:4],*shows[key]] for key,picture in pictures.items()}
data = dict(groups=list(groups.values()),people=list(people.values()),places=places,meetings=meetings,passages=passages,pictures=pictures)
text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
file.write_text(text)
print(len(people),'people,',len(places),'places,',len(meetings),'events of their lives,',len(passages),'passages,',len(pictures),'pictures,',len(text)//1024+1,'KB')

# A small map with the homes of each.
from shapely.geometry import shape
from lifemap import chart
ground = [shape(part).buffer(0) for part in json.loads((root/'public/land.json').read_text())['geometries']]
text = json.dumps({key:chart(ground,[places[home[0]][:2] for home in person[10]]) for key,person in people.items()},separators=(',',':'))+'\n'
(out/'lives.json').write_text(text)
print('maps of their lives,',len(text)//1024+1,'KB')

# The journeys on one drawing: the land, and the course and stops of each, in units of a tenth.
import shapely
from curves import land
west,south,east,north = -11,20,88,56
wide = .78
spot = lambda x,y:(round((x-west)*100*wide),round((north-y)*100))
def path(points,closed=False):
    found = []
    for point in (spot(*p[:2]) for p in points):
        if not found or point!=found[-1]:found.append(point)
    steps = [f'{b[0]-a[0]} {b[1]-a[1]}' for a,b in zip(found,found[1:])]
    return f'M{found[0][0]} {found[0][1]}l'+' '.join(steps)+'z'*closed if len(found)>(3 if closed else 1) else ''
shown = shapely.simplify(shapely.intersection(shapely.union_all(land),shapely.box(west,south,east,north)),.09)
ground = ''.join(path(ring.coords,True) for part in shapely.get_parts(shown) if part.area>.02 for ring in [part.exterior,*part.interiors])
about = json.loads((root/'public/expeditions/explorers.json').read_text())['journeys']
routes = {}
for file in (root/'public/expeditions').glob('routes-*.json'):routes.update({k:v for k,v in json.loads(file.read_text()).items() if k in people})
travels = {}
for block in (root/'data/expeditions.txt').read_text().strip().split('\n\n'):
    key,year,dates,_,who,en,de,_ = block.splitlines()[0].split('|')
    if key not in people:continue
    route = routes[key]
    courses = [shapely.simplify(shapely.LineString(part),.04).coords for part in route['path']]
    travels[key] = [int(year),dates,en,de,*about[key][1:3],''.join(map(path,courses)),[[*spot(*stop[:2]),stop[3],stop[4]] for stop in route['stops']]]
travels = dict(sorted(travels.items(),key=lambda item:item[1][0]))
text = json.dumps(dict(size=list(spot(east,south)),land=ground,travels=travels),ensure_ascii=False,separators=(',',':'))+'\n'
(out/'travels.json').write_text(text)
print(len(travels),'journeys,',len(text)//1024+1,'KB')
