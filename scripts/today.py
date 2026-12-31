"""Choose the events of "On this day" and of the random discovery: python3 scripts/today.py

Run after scripts/history.py and scripts/genealogy.py. An event counts only if its text gives one exact day for it, the same
one in both languages. Births of rulers come from the family trees. data/today.txt holds calendars, exceptions and the days of great events.
Writes iOS/Widget/today.json for the widget, which cannot load the website: month-day -> up to four events, each with short texts and its row of
  [year, title en, title de, place en, place de, topic, 1 for the Julian calendar, person of the family trees]
where the last two are left out if empty; public/today/any.json with great events of all ages, in rows of the first six;
and public/paper/1.json to 12.json for the museum newspaper (src/paper), day -> every event of that day, the weightiest first, in rows of
  [year, title en, title de, place en, place de, topic, 1 for the Julian calendar, text en, text de, longitude, latitude, weight, source address, source, person]
Then run node scripts/paper.mjs, which finds their pictures.
"""
import json,re,sqlite3
from collections import Counter,defaultdict
from pathlib import Path

root=Path(__file__).resolve().parent.parent
MONTHS='January February March April May June July August September October November December'.split()
MONATE='Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split()
date=re.compile(r'\b(\d{1,2})(?:(?:–| and | to )(\d{1,2}))? ('+'|'.join(MONTHS)+r')\b(?: (\d{1,4})\b)?')
OPENING=('','On ','In the night of ','On the night of ','The night of ','At dawn on ','On the morning of ','On the evening of ','In the evening of ')
LENGTH=[31,29,31,30,31,30,31,31,30,31,30,31]

# The file of each event, whose first lines name its calendar.
origin={}
for file in sorted((root/'data').glob('chronology*.txt')):
    for line in file.read_text().splitlines():
        if line and line[0]!='#':
            head,title=line.split('|')[:2]
            origin[int(head.split()[0].strip('~')),title]=file.stem.partition('-')[2]
julian,until1700,rule,great=set(),set(),{},{}
for line in (root/'data/today.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    word,rest=line.split(' ',1)
    if word[0].isdigit():
        year,month,day=map(int,word.split('-'))
        great[year,rest.removeprefix('| ')]=(month,day)
        continue
    if '|' in rest:
        year,title=rest.split(' | ')
        rule[int(year),title]=word
    elif rest.startswith('1700 '):until1700|=set(rest.split()[1:])
    else:julian|=set(rest.split())

def day_of(year,text,german):
    """(month, day, 1 if the text opens with it) of an event, or None."""
    found=list(date.finditer(text))
    if not found:return
    first=found[0];before,after=text[:first.start()],text[first.end():]
    if first[4] and int(first[4])!=year or re.match(r'(?: to |–| until | or )\d',after):return
    opens=before in OPENING
    # Elsewhere only a day in the first sentence counts, and only when the text names no other.
    if not opens and (len(found)>1 or not before.endswith((' on ',' the night of ')) or re.search(r'[.;:!?] ',before)):return
    month,day=MONTHS.index(first[3]),int(first[1])
    same=rf'\b{day}\.(?: ?(?:–|und|bis|auf den|zum) ?\d+\.)? ?{MONATE[month]}'
    # "On the night of 24 July" is "in der Nacht zum 25. Juli".
    later,then=(day+1,month) if day<LENGTH[month] else (1,(month+1)%12)
    night='night of ' in before and rf'Nacht (?:zum|auf den) {later}\. {MONATE[then]}'
    return (month+1,day,int(opens)) if re.search(same,german) or night and re.search(night,german) else None

def calendar(year,title):
    if year<1582:return 1
    if year>1752:return 0
    file,own=origin.get((year,title)),rule.get((year,title))
    return int(own=='julian' or own!='gregorian' and (file in julian or file in until1700 and year<1700))

db=sqlite3.connect((root/'public/history/events.sqlite').as_uri()+'?mode=ro',uri=True)
events=db.execute('SELECT year,approximate,category,importance,title_en,title_de,place_en,place_de,description_en,description_de,longitude,latitude,source_url,source FROM events ORDER BY id').fetchall()
known={(e[0],e[4]) for e in events}
days=defaultdict(list)
for year,about,topic,weight,en,de,place,ort,text,german,lon,lat,address,source in events:
    # Older Roman days belong to a calendar that had drifted by months.
    # Topic x holds journeys, whose titles are long.
    if about or topic=='x' or year<-45 or rule.get((year,en))=='skip':continue
    first=great.get((year,en))
    if found:=(*first,0) if first else day_of(year,text,german):
        month,day,opens=found
        days[month,day].append(dict(row=[year,en,de,place,ort,topic,calendar(year,en)],text=[text,german],weight=weight*4+opens*3+20*bool(first),more=[lon,lat,address or '',source or '']))

# Births of rulers. Wikidata does not tell its calendar here, so between 1582 and 1752 only thrones count that had the Gregorian one.
trees=json.loads((root/'public/genealogy/genealogy.json').read_text())
early={'france','spain','portugal','empire','austria','poland','bavaria','savoy','naples','tuscany','monaco'}
reigns=defaultdict(list)
for throne in trees['thrones']:
    for person,start,end,*_ in throne['rulers']:reigns[person].append((throne,start,end))
born=defaultdict(list)
for key,person in trees['people'].items():
    full=re.fullmatch(r'(\d{4})-(\d\d)-(\d\d)',person.get('b') or '')
    if not full or key not in reigns or 'p' not in person or len(person.get('e',[]))<2:continue
    year,month,day=map(int,full.groups())
    thrones={t['id'] for t,*_ in reigns[key]}
    if thrones&{'russia','greece','bulgaria','serbia','montenegro','romania'} and year<1924 and year>1581:continue
    if 1582<=year<=1752 and not thrones&early and not ('prussia' in thrones and year>1700):continue
    place=trees['places'][person['p']]
    name,german=person['n'],person.get('de') or person['n']
    known.add((year,f'Birth of {name}'))
    if rule.get((year,f'Birth of {name}'))=='skip':continue
    throne,start,end=max(reigns[key],key=lambda r:(r[2] or 2026)-r[1])
    span=f"{start}–{end or ''}"
    born[month,day].append((len(person['e']),dict(row=[year,f'Birth of {name}',f'Geburt von {german}',place[0],place[1],'l',int(year<1582),key],
        text=[f"Throne: {throne['name'][0]}, {span}",f"Thron: {throne['name'][1]}, {span}"],more=[*place[2:4],'https://www.wikidata.org/wiki/'+key,'Wikidata'])))

assert not (missing:=[e for e in {**rule,**great} if e not in known]),('data/today.txt names events that are gone',missing)

def choose(rows,count):
    """The weightiest rows, with different years, topics and ages where the day has them."""
    rows,out=list(rows),[]
    while rows and len(out)<count:
        topics,ages=Counter(r['row'][5] for r in out),Counter(r['row'][0]//100 for r in out)
        best=max(rows,key=lambda r:(r['weight']-3*topics[r['row'][5]]-5*ages[r['row'][0]//100],-r['row'][0]))
        out.append(best)
        rows=[r for r in rows if r['row'][0]!=best['row'][0]]
    return out

def write(file,value):
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n')
def short(text,limit=230):
    """Whole sentences up to about the limit."""
    out=''
    for part in re.split(r'(?<=[a-zà-ž)\d]{2}[.!?]) (?=[A-ZÀ-Ž])',text):
        if out and len(out)+len(part)>limit:break
        out+=(' ' if out else '')+part
    return out
def plain(row):
    row=list(row)
    if len(row)==7 and not row[6]:row.pop()
    return row

widget={}
for month in range(1,13):
    for day in range(1,LENGTH[month-1]+1):
        births=sorted(born[month,day],key=lambda b:-b[0])[:1]
        kept=choose(days[month,day],3 if births else 4)
        births=[b for _,b in births if all(b['row'][0]!=r['row'][0] for r in kept)]
        # The weightiest event stays in front, as small widgets show only that one.
        rows=kept+births
        assert rows,(month,day)
        widget[f'{month}-{day}']=[[plain(r['row']),*map(short,r['text'])] for r in rows]
write(root/'iOS/Widget/today.json',widget)

# The museum newspaper prints every event of the day and all births of rulers that the archive does not hold itself.
def report(entry,weight):
    year,en,de,place,ort,topic,old,*person=entry['row']
    lon,lat,address,source=entry['more']
    return [year,en,de,place,ort,topic,old,*entry['text'],lon and round(lon,2),lat and round(lat,2),weight,address,source,*person]
for month in range(1,13):
    page={}
    for day in range(1,LENGTH[month-1]+1):
        rows=[report(e,e['weight']) for e in sorted(days[month,day],key=lambda e:(-e['weight'],-e['row'][0]))]
        births={r[0] for r in rows if r[1].startswith('Birth of ')}
        page[day]=rows+[report(e,2) for _,e in sorted(born[month,day],key=lambda b:-b[0]) if e['row'][0] not in births]
    write(root/f'public/paper/{month}.json',page)

# Great events for the random discovery: the same number from each age, in turn from every topic.
best=[e for e in events if e[3]==2 and e[2]!='x']
ages=[(-99999,-1001),(-1000,-1),(1,999),(1000,1499),(1500,1699),(1700,1799),(1800,1899),(1900,2100)]
anything=[]
for first,last in ages:
    topics=defaultdict(list)
    for e in best:
        if first<=e[0]<=last:topics[e[2]].append(e)
    share=[]
    for topic in sorted(topics):
        rows,count=topics[topic],max(1,50//len(topics))
        share+=rows[::max(1,len(rows)//count)][:count]
    anything+=sorted(share)
write(root/'public/today/any.json',[[e[0],*e[4:8],e[2]] for e in anything])
print(sum(map(len,widget.values())),'rows on',len(widget),'days,',len(anything),'for the random discovery')
