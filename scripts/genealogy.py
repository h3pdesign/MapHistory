#!/usr/bin/env python3
"""Family trees of the ruling houses of Europe.

python3 scripts/genealogy.py FOLDER

Reads the reigns in data/genealogy/thrones.txt, which are written by hand, and data/genealogy/corrections.txt.
Asks Wikidata (CC0) for names, dates, places, parents, marriages and children, and keeps the answers in
FOLDER, so that a second run needs no network. Writes public/genealogy/genealogy.json:

  thrones  id, name [en, de], area (region letter of the history globe), rulers [[person, first, last or null, name, house]]
           and tree [[person, parent in the tree or null, 1 for descent through the mother]], in order of drawing
  houses   [en, de] pairs, named by position in rulers
  people   by Wikidata id: n name, de German name if it differs, s sex (m or f), b and d birth and death as
           YYYY[-MM-DD] in the calendar of the time, ~ for about, f father, m mother, o marriages [[person, first, last]]
           or [person] alone for a couple without a known marriage, w 1 for a child born outside marriage, z 1 if the parentage
           is disputed, y further children of a ruler who are not in the data {partner, or '' if not known: number},
           c children, r key in the museum of rulers (#rulers), x [en, de] what historians dispute,
           l [language, name in it, further names], p and q index of the places of birth and death, e events [index in the list of events]
  places   [en, de, longitude, latitude]
  events   [year, English title, German title, regions] of the events in public/history that name a person

and the small public/genealogy/links.json for the event cards: "year title" of the event with [person, name, German name].

Run it again after scripts/history.py when many events are new.
"""
import collections,glob,hashlib,heapq,json,os,re,subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOLDER=re.compile(r'(\?|n|nn|unknown|unnamed|no name|wife|mother|father|daughter|son|concubine|mistress|first wife|second wife)\b.*|Q\d+',re.I)

UNNAMED=re.compile(r'.*(stillborn|miscarried|unnamed|unknown)|(child|son|daughter|infant)\b',re.I)

def ask(folder,query):
    path=os.path.join(folder,hashlib.md5(query.encode()).hexdigest())
    if os.path.exists(path):
        with open(path) as f:return json.load(f)
    for turn in range(9):
        done=subprocess.run(['curl','-s','-m','90','-A','data-build/1.0','-H','Accept: application/sparql-results+json','--data-urlencode','query='+query,
            'https://query.wikidata.org/sparql','-w','\n%{http_code}'],capture_output=True,text=True).stdout
        body,_,code=done.rpartition('\n')
        if code=='200':
            try:rows=json.loads(body)['results']['bindings']
            except ValueError:rows=None
            if rows is not None:
                rows=[{k:v['value'].replace('http://www.wikidata.org/entity/','') for k,v in r.items()} for r in rows]
                with open(path,'w') as f:json.dump(rows,f)
                return rows
        time.sleep(4*(turn+1))
    sys.exit('Wikidata does not answer: '+code)
def ask_all(folder,ids,query,size=180):
    ids=sorted(set(ids))
    parts=[ids[i:i+size] for i in range(0,len(ids),size)]
    with ThreadPoolExecutor(4) as pool:
        for rows in pool.map(lambda part:ask(folder,query.replace('IDS',' '.join('wd:'+i for i in part))),parts):yield from rows

NAMES='''SELECT ?p ?en ?mul ?de ?sex ?k WHERE { VALUES ?p {IDS} OPTIONAL{?p rdfs:label ?en FILTER(lang(?en)="en")} OPTIONAL{?p rdfs:label ?mul FILTER(lang(?mul)="mul")}
OPTIONAL{?p rdfs:label ?de FILTER(lang(?de)="de")} OPTIONAL{?p wdt:P21 ?sex} OPTIONAL{?p wikibase:sitelinks ?k} }'''
PARENTS='SELECT ?p ?f ?m WHERE { VALUES ?p {IDS} OPTIONAL{?p wdt:P22 ?f} OPTIONAL{?p wdt:P25 ?m} }'
CHILDREN='SELECT DISTINCT ?p ?c WHERE { VALUES ?p {IDS} {?p wdt:P40 ?c} UNION {?c wdt:P22 ?p} UNION {?c wdt:P25 ?p} }'
MARRIED='SELECT ?p ?o ?a ?z WHERE { VALUES ?p {IDS} ?p p:P26 ?s . ?s ps:P26 ?o . MINUS{?s wikibase:rank wikibase:DeprecatedRank} OPTIONAL{?s pq:P580 ?a} OPTIONAL{?s pq:P582 ?z} }'
DATES='''SELECT ?p ?t ?r ?c WHERE { hint:Query hint:optimizer "None" . VALUES ?p {IDS} ?p p:PROP ?s . ?s a wikibase:BestRank . ?s psv:PROP ?v .
?v wikibase:timeValue ?t . ?v wikibase:timePrecision ?r . ?v wikibase:timeCalendarModel ?c }'''
PLACES='''SELECT ?p ?w ?en ?mul ?de ?at WHERE { hint:Query hint:optimizer "None" . VALUES ?p {IDS} ?p wdt:PROP ?w . ?w wdt:P625 ?at .
OPTIONAL{?w rdfs:label ?en FILTER(lang(?en)="en")} OPTIONAL{?w rdfs:label ?mul FILTER(lang(?mul)="mul")} OPTIONAL{?w rdfs:label ?de FILTER(lang(?de)="de")} }'''

def julian(y,m,d):
    """The day in the Julian calendar for a Gregorian one, because the query service converts old dates."""
    a=(14-m)//12;yy=y+4800-a;mm=m+12*a-3
    c=d+(153*mm+2)//5+365*yy+yy//4-yy//100+yy//400-32045+32082
    dd=(4*c+3)//1461;e=c-1461*dd//4;mm=(5*e+2)//153
    return dd-4800+mm//10,mm+3-12*(mm//10),e-(153*mm+2)//5+1
def when(text,precision,calendar):
    m=re.match(r'(-?\d+)-(\d\d)-(\d\d)T',text)
    if not m or int(m[1])<1:return
    y,mo,d=int(m[1]),int(m[2]),int(m[3]);precision=int(precision)
    if precision==11:
        if calendar.endswith('Q1985786'):y,mo,d=julian(y,mo,d)
        return f'{y:04}-{mo:02}-{d:02}'
    if precision in(9,10):return f'{y:04}'
    if precision==8:return f'~{y:04}'
year=lambda text:int(text.lstrip('~')[:4])

def reigns():
    thrones,houses=[],[]
    for line in open(os.path.join(ROOT,'data/genealogy/thrones.txt')):
        line=line.strip()
        if not line or line[0]=='#':continue
        if line.startswith('=='):
            key,en,de,area=[p.strip() for p in line[2:].split('|')]
            thrones.append(dict(id=key,name=[en,de],area=area,rulers=[]))
        elif line[0]=='[':
            pair=line[1:-1].split('|')
            if pair not in houses:houses.append(pair)
            house=houses.index(pair)
        else:
            years,rest=line.split(' ',1)
            name,person=rest.rsplit(' ',1)
            first,last=years.split('-')
            thrones[-1]['rulers'].append([person,int(first),int(last) if last else None,name,house])
    return thrones,houses
def corrections():
    fixes,ignored={},set()
    for line in open(os.path.join(ROOT,'data/genealogy/corrections.txt')):
        line=line.split('#')[0].split()
        if line and line[0]=='skip':ignored.add(('skip',line[1],int(line[2])))
        elif line and line[0]=='apart':ignored|={('apart',line[1],line[2]),('apart',line[2],line[1])}
        elif line and line[0]=='wed':
            for a,b in((1,2),(2,1)):fixes['wed',line[a],line[b]]=[int(y) for y in line[3:]]+[None]*(5-len(line))
        elif line:fixes[line[0],line[1]]=None if line[2]=='-' else line[2]
    return fixes,ignored

def outside():
    found=collections.defaultdict(set)
    for line in open(os.path.join(ROOT,'data/genealogy/outside.txt')):
        kind,*ids=line.split('#')[0].split() or [None]
        if kind in('outside','disputed','stillborn'):found[kind]|=set(ids)
        elif kind:found[kind]|={tuple(ids),tuple(ids[::-1])}
    return found

def main(folder):
    os.makedirs(folder,exist_ok=True)
    thrones,houses=reigns()
    fixes,ignored=corrections()
    rulers={r[0] for t in thrones for r in t['rulers']}
    until=collections.defaultdict(int)
    for t in thrones:
        for r in t['rulers']:until[r[0]]=max(until[r[0]],r[2] or 0)
    names,parents={},{}
    def learn(ids):
        for r in ask_all(folder,[i for i in ids if i not in names],NAMES):
            if r['p'] in names:continue
            name=r.get('en') or r.get('mul') or r.get('de') or ''
            names[r['p']]=dict(n=name,de=r.get('de') or r.get('mul') or name,s={'Q6581097':'m','Q6581072':'f'}.get(r.get('sex')),k=int(r.get('k',0)))
    real=lambda i:i in names and names[i]['n'] and not HOLDER.fullmatch(names[i]['n'])
    def family(ids):
        found=collections.defaultdict(lambda:{'f':[],'m':[]})
        ids=[i for i in ids if i not in parents]
        for r in ask_all(folder,ids,PARENTS):
            for k in'fm':
                if r.get(k,'')[:1]=='Q' and r[k] not in found[r['p']][k]:found[r['p']][k].append(r[k])
        learn({i for p in found.values() for k in'fm' for i in p[k]})
        for i in ids:
            parents[i]={}
            for k,word in(('f','father'),('m','mother')):
                known=[p for p in found[i][k] if real(p)] if i in found else []
                choice=fixes[word,i] if (word,i) in fixes else known[0] if known else None
                if choice:parents[i][k]=choice
        learn([p for i in ids for p in parents[i].values()])
        return {p for i in ids for p in parents[i].values()}
    learn(rulers)
    # Twelve generations back, so that a new house can be led back to the old one.
    level,seen,back=set(rulers),set(),[set(rulers)]
    for _ in range(12):
        seen|=level
        level=family(level)-seen
        back.append(level)
    keep=set(rulers)
    # A tree for each throne: every ruler hangs from the nearest earlier ruler among his or her ancestors.
    # A step through the mother counts four times, because claims went through the father first.
    for t in thrones:
        order=list(dict.fromkeys(r[0] for r in t['rulers']))
        rank={p:i for i,p in enumerate(order)}
        up={}
        for p in order:
            best={p:0};way={};queue=[(0,p)];goal=None
            while queue:
                cost,i=heapq.heappop(queue)
                if cost>best[i]:continue
                if i!=p and rank.get(i,1e9)<rank[p]:goal=i;break
                if cost>=16:continue
                for k,by in(('f',1),('m',4)):
                    q=parents.get(i,{}).get(k)
                    if q and cost+by<best.get(q,1e9):
                        best[q]=cost+by;way[q]=(i,k);heapq.heappush(queue,(cost+by,q))
            i=goal
            while i and i!=p:
                child,k=way[i]
                if child in up:break
                up[child]=(i,int(k=='m'))
                i=child
        nodes=list(dict.fromkeys(order+[x for c,(q,_) in up.items() for x in(c,q)]))
        kids=collections.defaultdict(list)
        for c in nodes:
            if c in up:kids[up[c][0]].append(c)
        first={}
        def age(i,trail=()):
            if i not in first:first[i]=min([rank.get(i,1e9)]+[age(c,trail+(i,)) for c in kids[i] if c not in trail])
            return first[i]
        tree=[]
        def walk(i):
            tree.append([i,*(up[i] if i in up else (None,0))])
            for c in sorted(kids[i],key=age):walk(c)
        for root in sorted([i for i in nodes if i not in up],key=age):walk(root)
        assert len(tree)==len(nodes),t['id']
        t['tree']=tree
        keep|=set(nodes)
    for level in back[1:4]:keep|=level
    married=collections.defaultdict(dict)
    def wed(ids):
        for r in ask_all(folder,ids,MARRIED):
            if r['o'][:1]!='Q' or ('apart',r['p'],r['o']) in ignored:continue
            y=lambda k:int(r[k][:4]) if re.match(r'\d{4}-',r.get(k,'')) else None
            old=married[r['p']].get(r['o'],[None,None])
            married[r['p']][r['o']]=[old[0] or y('a'),old[1] or y('z')]
    children=collections.defaultdict(set)
    for r in ask_all(folder,rulers,CHILDREN):
        if r['c'][:1]=='Q':children[r['p']].add(r['c'])
    wed(rulers)
    partners={o for p in rulers for o in married[p]}
    offspring={c for p in rulers for c in children[p]}
    learn(partners|offspring)
    offspring={c for c in offspring if real(c)}
    partners={o for o in partners if real(o)}
    keep|=partners|{c for c in offspring if names[c]['k']>0}
    # Both parents of the children, and the parents of the husbands and wives.
    keep|=family(partners)
    family(offspring)
    keep|={p for c in offspring if c in keep for p in parents[c].values()}
    family(keep)
    wed(keep)
    for what,*pair in [k for k in fixes if k[0]=='wed']:married[pair[0]][pair[1]]=fixes[what,*pair]
    keep={i for i in keep if real(i)}
    dates=collections.defaultdict(lambda:{'b':set(),'d':set()})
    for k,prop in(('b','P569'),('d','P570')):
        for r in ask_all(folder,keep,DATES.replace('PROP',prop)):
            text=when(r['t'],r['r'],r['c'])
            if text:dates[r['p']][k].add(text)
    where,places=collections.defaultdict(dict),{}
    for k,prop in(('p','P19'),('q','P20')):
        for r in ask_all(folder,keep,PLACES.replace('PROP',prop)):
            at=re.match(r'Point\((\S+) (\S+)\)',r['at'])
            name=r.get('en') or r.get('mul') or r.get('de')
            if not at or not name:continue
            places.setdefault(r['w'],[name,r.get('de') or r.get('mul') or name,round(float(at[1]),3),round(float(at[2]),3)])
            where[r['p']].setdefault(k,r['w'])
    people,used={},{}
    for i in sorted(keep,key=lambda i:int(i[1:])):
        p=people[i]={'n':names[i]['n']}
        if names[i]['de']!=p['n']:p['de']=names[i]['de']
        if names[i]['s']:p['s']=names[i]['s']
        for k,word in(('b','born'),('d','died')):
            options=sorted(dates[i][k],key=lambda t:(year(t),-len(t),t))
            if (word,i) in fixes:options=[fixes[word,i]] if fixes[word,i] else []
            if not options:continue
            # Of several death years, the one nearest to the end of the reign.
            text=min(options,key=lambda t:(abs(year(t)-until[i]),-len(t))) if k=='d' and until[i] else options[0]
            if len({year(t) for t in options})>1:text='~'+text.lstrip('~')[:4]
            p[k]=text
        for k in'fm':
            q=parents[i].get(k)
            if q in keep:p[k]=q
        for k in'pq':
            if k in where[i] and ({'p':'birthplace','q':'deathplace'}[k],i) not in fixes:p[k]=used.setdefault(where[i][k],len(used))
    # Years that cannot be true together. A child far too old, or born after the death of a parent, loses that
    # parent. Otherwise the years are guesses, and the one that is not known to the day is left out.
    doubts=[]
    for i,p in people.items():
        for k in'fm':
            q=people.get(p.get(k))
            if not q or 'b' not in p:continue
            born,text=year(p['b']),(p['n'],k,q['n'],p['b'],q.get('b'),q.get('d'))
            exact='~' not in p['b']+q.get('b','')+q.get('d','')
            if 'd' in q and born-year(q['d'])>(2 if exact else 15):
                doubts.append(('no parent',*text));del p[k]
                continue
            if 'b' not in q:continue
            age=born-year(q['b'])
            if (12 if exact else 5)<=age<=(80 if k=='f' else 56 if exact else 65):continue
            if age<-5:del p[k];doubts.append(('no parent',*text))
            elif len(q['b'])<6:del q['b'];doubts.append(('no year for parent',*text))
            elif len(p['b'])<6:del p['b'];doubts.append(('no year',*text))
            else:doubts.append(('UNSOLVED',*text))
    kids=collections.defaultdict(list)
    for i,p in people.items():
        for k in'fm':
            if k in p:kids[p[k]].append(i)
    for i,p in people.items():
        if kids[i]:p['c']=sorted(kids[i],key=lambda c:year(people[c]['b']) if 'b' in people[c] else 9999)
    for i,p in people.items():
        pairs=dict(married[i])
        for c in kids[i]:
            o=people[c].get('m' if people[c].get('f')==i else 'f')
            if o:pairs.setdefault(o,None)
        rows=[[o,*(v or [])] for o,v in pairs.items() if o in people and o!=i]
        def begin(row):
            shared=[year(people[c]['b']) for c in kids[i] if row[0] in(people[c].get('f'),people[c].get('m')) and 'b' in people[c]]
            return (row[1] if len(row)>1 and row[1] else min(shared) if shared else 9999)
        if rows:p['o']=sorted(rows,key=begin)
    # Marriages count from both sides.
    for i,p in people.items():
        for row in p.get('o',[]):
            back=people[row[0]].setdefault('o',[])
            other=next((r for r in back if r[0]==i),None)
            if other is None:back.append([i,*row[1:]])
            elif len(other)<len(row):other[1:]=row[1:]
    # Which couples were married, and which children were born outside marriage. See data/genealogy/outside.txt.
    couples=outside()
    for kind in('outside','disputed'):
        lost=[c for c in couples[kind] if c not in people]
        if lost:print(kind,'not in the data:',*lost)
    for i,p in people.items():
        for row in p.get('o',[]):
            if (i,row[0]) in couples['lover']:del row[1:]
            elif len(row)==1 and (i,row[0]) in couples['married']:row+=[None,None]
            if len(row)>1 or not {i,row[0]}&rulers or (i,row[0]) in couples['unknown']:continue
            for c in kids[i]:
                if row[0] in(people[c].get('f'),people[c].get('m')):people[c]['w']=1
    for c in couples['outside']&people.keys():people[c]['w']=1
    for c in couples['disputed']&people.keys():people[c]['z']=1
    # Children without an article, mostly dead in their first years, are only counted. Entries without a year or a name are
    # left out, as are those born in the same year as a brother or sister, because many are the same child twice.
    hidden={c for p in rulers for c in children[p] if c not in people and c in offspring-couples['stillborn'] and not UNNAMED.match(names[c]['n'])}
    born={r['p']:when(r['t'],r['r'],r['c']) for r in ask_all(folder,hidden,DATES.replace('PROP','P569'))}
    taken=collections.defaultdict(set)
    for i,p in people.items():
        for c in kids[i]:
            if 'b' in people[c]:taken[i].add(year(people[c]['b']))
    for c in sorted(hidden,key=lambda c:int(c[1:])):
        pair=[q for q in parents[c].values() if q in people]
        if not born.get(c) or not pair or any(year(born[c]) in taken[q] for q in pair):continue
        if any('b' in people[q] and year(born[c])-year(people[q]['b'])<12 or 'd' in people[q] and year(born[c])>year(people[q]['d'])+1 for q in pair):continue
        for q in pair:
            if q not in rulers and len(pair)==1:continue
            taken[q].add(year(born[c]))
            other=next((o for o in pair if o!=q),'')
            if other and not any(row[0]==other for row in people[q].get('o',[])):other=''
            more=people[q].setdefault('y',{})
            more[other]=more.get(other,0)+1
    for line in open(os.path.join(ROOT,'data/genealogy/notes.txt')):
        if line[0]!='#':
            person,*note=[x.strip() for x in line.split('|')]
            people[person]['x']=note
    for line in open(os.path.join(ROOT,'data/genealogy/own-names.txt')):
        person,*own=[x.strip() for x in line.split('#')[0].split('|')]
        if person in people:people[person]['l']=own
    with open(os.path.join(ROOT,'public/lineages/rome.json')) as f:
        for p in json.load(f)['people']:
            if p.get('wd') in people:people[p['wd']]['r']=p['key']
    result=dict(thrones=thrones,houses=houses,people=people,places=[places[w] for w in used],events=[])
    link(result,ignored)
    out=os.path.join(ROOT,'public/genealogy')
    os.makedirs(out,exist_ok=True)
    with open(os.path.join(out,'genealogy.json'),'w') as f:json.dump(result,f,ensure_ascii=False,separators=(',',':'))
    links={}
    for person,p in people.items():
        for e in p.get('e',[]):links.setdefault('%d %s'%tuple(result['events'][e][:2]),[]).append([person,p['n'],p.get('de',p['n']),*p.get('l',[])[1:2]])
    with open(os.path.join(out,'links.json'),'w') as f:json.dump(links,f,ensure_ascii=False,separators=(',',':'))
    with open(os.path.join(folder,'doubts.json'),'w') as f:json.dump(doubts,f,ensure_ascii=False)
    print(len(people),'people,',len(rulers),'rulers,',len(used),'places,',len(result['events']),'events,',len(doubts),'doubts')

def link(result,ignored):
    """Finds the people in the texts of the events. A name counts only in the years of the reign or life."""
    rows=[]
    base=os.path.join(ROOT,'public/history')
    with open(os.path.join(base,'manifest.json')) as f:manifest=json.load(f)
    for i in range(len(manifest['pages'])):
        with open(os.path.join(base,f'index-{i}.json')) as f:rows+=json.load(f)
    notes=[]
    for i in range((len(rows)-1)//manifest['notes']+1):
        with open(os.path.join(base,f'notes-{i}.json')) as f:notes+=json.load(f)
    assert len(rows)==len(notes)
    people=result['people']
    names=collections.defaultdict(list)
    home=collections.defaultdict(set)
    land=collections.defaultdict(str)
    spans=collections.defaultdict(list)
    thrones={}
    for t in result['thrones']:
        for person,first,last,name,_ in t['rulers']:
            home[person].add(t['area'])
            land[person]+=' '+t['name'][0]
            thrones[t['id'],name]=person
            spans[person].append((first-1,(last or 9999)+1))
            if re.search(r' [IVX]+$',name):names[name].append((person,first-1,(last or 9999)+1))
    alive=lambda p:(year(p['b']) if 'b' in p else year(p['d'])-80 if 'd' in p else None,year(p['d'])+1 if 'd' in p else year(p['b'])+100 if 'b' in p else None)
    for person,p in people.items():
        a,z=alive(p)
        if a and len(re.findall(r'\b[^\W\d_a-z]\w+',p['n']))>1:names[p['n']].append((person,a,z))
    for line in open(os.path.join(ROOT,'data/genealogy/names.txt')):
        if line[0]=='#' or not line.strip():continue
        name,throne,others=[x.strip() for x in line.split('|')]
        person=thrones[throne,name]
        a,z=alive(people[person])
        for other in others.split(','):names[other.strip()].append((person,a or spans[person][0][0],z or spans[person][-1][1]))
    find=re.compile(r"(?<![\w-])(Pope |Patriarch |Bishop |Archbishop |Sultan |Shah )?("+'|'.join(re.escape(n) for n in sorted(names,key=len,reverse=True))+r")(?![\w-])(?! (?:[IVX]+|the Younger|the Elder)\b)(?: of ((?:the )?[A-Z][\w-]+))?")
    events={}
    for row,note in zip(rows,notes):
        if row[0]<300 or row[3]=='x':continue
        for m in find.finditer(row[9]+'. '+note[0]):
            if m[1]:continue
            found={person for person,a,z in names[m[2]] if a<=row[0]<=z}
            if m[3]:
                word=m[3].replace('the ','')
                named={i for i in found if word in people[i]['n']+land[i]}
                if named or re.search(r' [IVX]+$',m[2]):found=named
            if len(found)>1:
                ruling={i for i in found if any(a<=row[0]<=z for a,z in spans[i])}
                found=ruling or found
            if len(found)>1:found={i for i in found if home[i]&set(row[2])-set('UMAn9')}
            # A single name such as Frederick must not be part of a longer one.
            if ' ' not in m[2] and re.match(r' [A-Z]',(row[9]+'. '+note[0])[m.end():]):continue
            found={i for i in found if ('skip',i,row[0]) not in ignored}
            if len(found)!=1:continue
            events.setdefault((row[0],row[9],row[10],row[2]),set()).update(found)
    result['events']=[list(k) for k in events]
    for i,ids in enumerate(events.values()):
        for person in ids:people[person].setdefault('e',[]).append(i)

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
