#!/usr/bin/env python3
"""Rebuild public/THEME/map.json, the people of a theme, their homes, their meetings and stories about them.

python3 scripts/weimar.py THEME [FOLDER]    with FOLDER also the portraits, needs Pillow

THEME is weimar, the circle of Goethe and Schiller, or enlightenment, which comes second because it takes the portraits of
shared people from the first. Reads data/THEME.txt and data/THEME-stories.txt, which describe their own formats,
data/art/writers.txt and the chronologies. With FOLDER it asks
Wikidata for the picture of each person and Wikimedia Commons for its licence, keeps only pictures in the public domain
or under CC0, CC BY and CC BY-SA, and writes public/art/people/KEY.webp. Answers and downloads stay in FOLDER.
data/art/portraits.txt holds choices made by hand: "use KEY File.jpg" or "skip KEY".
Run scripts/campaigns.py for the journeys.
"""
import json,os,re,sys,urllib.parse
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
lines = lambda name:[line for line in (root/'data'/name).read_text().splitlines() if line.strip() and not line.startswith('#')]

theme,folder = sys.argv[1],sys.argv[2] if len(sys.argv)>2 else None
known = {}
def person(line):
    key,ident,en,de,born,died,english,german = line[1:].split('|')
    assert key not in known and re.fullmatch(r'Q\d+',ident) and english and german,line
    known[key] = dict(id=ident,name=[en,de or en],born=born,died=died,text=[english,german])
text = lines(theme+'.txt')
# The circle of Goethe holds all writers, another theme only those with a home there.
living = {line.split()[1] for line in text if line.startswith('live ')}
for line in lines('art/writers.txt'):
    if theme=='weimar' or line[1:].split('|')[0] in living:person(line)

spots = {}
for line in lines(f'history-places-{theme}.txt'):
    key,x,y,name = line.split(' ',3)
    spots[key[3:]] = [float(x),float(y),name.split('~')[0],name.split('~')[-1]]
# Events by year and English title. The first record of a title is the one that the globe shows.
where = {}
for file in sorted((root/'data').glob('history-places*.txt')):
    for line in file.read_text().splitlines():
        key,x,y,name = line.split(' ',3)
        where[key] = [float(x),float(y)]
events = {}
for file in sorted((root/'data').glob('chronology*.txt')):
    for line in file.read_text().splitlines():
        if not line or line.startswith('#'):continue
        head,en,de,english,german,credit,url = line.split('|')
        year,_,place = head.split()[:3]
        events.setdefault((year.strip('~'),en),[*where[place],en,de,english,german,credit,url])

groups,people,places,order,meetings = {},[],[],{},[]
def spot(key):
    if key not in order:
        order[key] = len(places)
        places.append(spots[key])
    return order[key]
position = {}
for line in text:
    try:
        if line[0]=='@':person(line);continue
        head,*rest = [part.strip() for part in line.split('|')]
        kind,key,*more = head.split(None,2)
        if kind=='group':
            colour,en,de = rest
            groups[key] = [colour,en,de]
        elif kind=='live':
            group,label = more[0].split(' ',1)
            homes = []
            for home in rest[0].split(';'):
                place,years = home.split()
                first,_,last = years.partition('-')
                homes.append([spot(place),int(first),int(last or first)])
            assert all(a<=b for _,a,b in homes) and all(p[2]<=q[1] for p,q in zip(homes,homes[1:])),'years'
            p = known[key]
            born,died = (int(re.search(r'\d{4}',p[k])[0]) for k in('born','died'))
            assert born-1<=homes[0][1] and homes[-1][2]<=died,'outside the life'
            en,_,de = label.partition('~')
            position[key] = len(people)
            people.append([key,list(groups).index(group),en,de or en,*p['name'],born,died,*p['text'],homes])
        else:
            assert kind=='meet'
            meetings.append([int(key),[position[k] for k in rest[0].split()],*events[key,more[0]]])
    except (AssertionError,ValueError,KeyError,TypeError) as error:
        raise SystemExit(f'{theme}.txt: {error!r}\n{line}')
assert len(people)==len(known),set(known)-set(position)
sources,stories = {},[]
for line in lines(theme+'-stories.txt'):
    head,*rest = [part.strip() for part in line.split('|')]
    if head.startswith('source '):sources[head[7:]] = rest
    else:
        when,keys,source = head.split()
        assert len(rest)==4 and all(rest),line
        # 1 about this year, 2 only told, 3 both
        stories.append([int(when.strip('~?')),[position[k] for k in keys.split(',')],('~' in when)+2*('?' in when),*rest,*sources[source]])
assert stories==sorted(stories,key=lambda story:story[0]),'the stories are not in order of their years'

out = root/'public'/theme
out.mkdir(exist_ok=True)
file = out/'map.json'
drawn = lambda file:json.loads(file.read_text())['pictures'] if file.exists() else {}
pictures = drawn(file)
shared = {} if theme=='weimar' else {k:v for k,v in drawn(root/'public/weimar/map.json').items() if k in known}

def portraits(folder):
    """Title on Commons, author, licence and its address for each person, and the pictures themselves."""
    from PIL import Image
    from genealogy import ask_all
    from portraits import FREE,PICTURES,commons,fetch,plain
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
    files = commons(folder,sorted(set(chosen.values())))
    target = root/'public/art/people'
    target.mkdir(parents=True,exist_ok=True)
    found = {}
    for key in known:
        if key in shared:continue
        info = None if key in skip else files.get(chosen.get(key))
        meta = {k:v['value'] for k,v in info['extmetadata'].items()} if info else {}
        licence = meta.get('LicenseShortName','')
        path = fetch(folder,info) if FREE.match(licence) else None
        if not path:
            print('no picture',key,chosen.get(key),licence)
            continue
        picture = Image.open(path).convert('RGB')
        picture.thumbnail((320,420),1)
        picture.save(target/(key+'.webp'),quality=72,method=6)
        author = plain(meta.get('Artist',''))
        found[key] = [info['title'],'' if 'uploader' in author else author,licence,meta.get('LicenseUrl','')]
    return found

if folder:pictures = portraits(folder)
pictures = {**pictures,**shared}
data = dict(groups=list(groups.values()),people=people,places=places,meetings=meetings,stories=stories,pictures=pictures)
text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
file.write_text(text)
print(len(people),'people,',len(places),'places,',len(meetings),'meetings,',len(stories),'stories,',len(pictures),'pictures,',len(text)//1024+1,'KB')
