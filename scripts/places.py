#!/usr/bin/env python3
"""Founding dates and today's names for the places on every drawn map, into public/places.

Run it again after a map has new towns or sites (one new map needs a few lines in inventory()):
  python3 -I scripts/places.py FOLDER

FOLDER holds these downloads, and the answers of Wikidata are kept there in cache/:
  pleiades.zip       Pleiades 4.1, CC BY 3.0, doi.org/10.5281/zenodo.15540082
  nodes.csv          Viabundus 2.1, CC BY 4.0, doi.org/10.5281/zenodo.25012263
  descriptions.csv   from the same place
  domesday.csv       Open Domesday places, doi.org/10.5281/zenodo.23674172
  countries.geojson  Natural Earth 1:10m admin 0 countries
data/places.txt has dates that were read in an encyclopedia, at a heritage office or in a databank. They win over the databases.
data/sites.txt has short texts on well-known sites. Some are those of an event, so run scripts/history.py first.
Needs shapely.

public/places/<x>_<y>.json, one file for each field of ten degrees, holds records of
  [longitude, latitude, name, dates, today, sort, text], the last two for sites only
  dates  [kind, year, precision, 1 if about, source] with a negative year for BCE.
         kind       f founded, h inhabited since, m first recorded, e founded or first recorded, d dates from, r a town since,
                    b known by this year while the first mention is not known here,
                    s known since the time from year to precision (then a year too), and in the same way
                    i inhabited, t heyday, k radiocarbon dates
         precision  9 year, 8 decade, 7 century, 6 millennium
         source     Q Wikidata, p Pleiades, v Viabundus, e Open Domesday, https a page, and one letter for
                    g our Phoenicia map, o our polar maps, d our lists in data/, c the radiocarbon databank of China, i Villuga's road book of 1546,
                    h the Gough Map, t the medieval population list
  sort   what the site is, a letter from the list in src/townCard.js
  text   [English, German, page] and for the text of an event also its year and titles
  today  [state, English name, German name or 0 if the same, country] with the states l lives on, r ruins at or
         near, a the site has this name today, n near, and none if only the country is known
"""
import collections,csv,hashlib,html,json,math,re,sys,time,unicodedata,urllib.parse,urllib.request,zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shapely
from shapely.geometry import Point,box,shape

ROOT=Path(__file__).resolve().parent.parent
WORK=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else sys.exit(__doc__)
(WORK/'cache').mkdir(exist_ok=True)

def norm(s):
    s=s.lower().replace('ß','ss').replace('æ','ae').replace('ø','o').replace('ł','l')
    return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode())
def km(a,b,c,d): return math.hypot((a-c)*math.cos(math.radians(b)),b-d)*111.2
def point(wkt): return [float(x) for x in wkt[6:-1].split()] if wkt.startswith('Point') else None
def ident(uri): return uri.rsplit('/',1)[1]

# Wikidata
def ask(query):
    kept=WORK/'cache'/hashlib.md5(query.encode()).hexdigest()
    if kept.exists(): return json.loads(kept.read_text())
    for attempt in range(6):
        try:
            request=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':query}).encode(),
                headers={'Accept':'application/sparql-results+json','User-Agent':'Mozilla/5.0 (compatible; data-build)'})
            rows=json.load(urllib.request.urlopen(request,timeout=70))['results']['bindings']
            rows=[{k:(v['value'],v['xml:lang']) if 'xml:lang' in v else v['value'] for k,v in row.items()} for row in rows]
            kept.write_text(json.dumps(rows)); return rows
        except Exception as error:
            print('again:',str(error)[:80]); time.sleep(5*(attempt+1))
    sys.exit('Wikidata does not answer. Run the script again, finished answers are kept.')
def ask_all(queries):
    with ThreadPoolExecutor(4) as pool: return [row for rows in pool.map(ask,queries) for row in rows]
def items_named(names,languages,size):
    names=sorted({n.replace('\\','').replace('"','') for n in names}-{''})
    rows=ask_all([f'SELECT ?n ?i ?c WHERE {{ VALUES ?n {{ {" ".join(chr(34)+n+chr(34)+"@"+l for n in names[i:i+size] for l in languages)} }} ?i {p} ?n; wdt:P625 ?c. }}'
        for i in range(0,len(names),size) for p in('rdfs:label','skos:altLabel')])
    found=collections.defaultdict(list)
    for r in rows:
        if point(r['c']): found[r['n'][0]].append((ident(r['i']),*point(r['c'])))
    return found

def inventory():
    """Every town and site of the drawn maps"""
    out=[]
    def add(m,lon,lat,names,since=None,kind='',**more):
        names=[n for i,n in enumerate(names) if n and n not in names[:i]]
        if names: out.append(dict(map=m,lon=lon,lat=lat,names=names,since=since,kind=kind,**more))
    data=lambda m:json.loads((ROOT/'public'/m/'map.json').read_text())
    year=dict(aztec=1519,inca=1530,maya=750,civilwar=1861,revolution=1775,louis=1643,northern=1700,sevenyears=1753,thirty=1618,medieval=1300,renaissance=1494)
    for m in 'aztec inca maya mesopotamia egypt china'.split():
        for r in data(m)['places']: add(m,r[1],r[2],[r[3]],year.get(m),r[5],other=r[4])
    for r in data('rome')['places']: add('rome',r[1],r[2],[r[3]],200,'fort' if r[4]=='fort' else 'c',pid=r[5])
    for r in data('africa')['places']: add('africa',r[1],r[2],[r[3],r[4]],r[6],r[5])
    for m in('antarctica','arctic'):
        for r in data(m)['places']: add(m,r[2],r[3],r[6:8],r[4] or None,'P'+r[0])
    for m in 'louis bolivar pirates northern sevenyears thirty prussia siam canada habsburg'.split():
        for r in data(m)['places']: add(m,r[1],r[2],r[3:5],{'bolivar':1776,'pirates':r[6] if len(r)>6 else 1523}.get(m,year.get(m) or (r[6] if m in('prussia','siam','canada','habsburg') else None)),r[5])
    for r in data('britain')['places']: add('britain',r[2],r[3],r[4:6],r[6],r[0])
    for m in 'byzantium ottoman hundred gallia russia'.split():
        for r in data(m)['places']: add(m,r[1],r[2],r[3:5],None if m!='hundred' else 1337,r[7],other=r[5])
    for r in data('crusades')['places']: add('crusades',r[1],r[2],r[3:5],r[8] if len(r)>8 else 1095,r[7],other=r[5])
    for r in data('hittites')['places']: add('hittites',r[1],r[2],r[3:5],None,'M' if r[3] in('Karabel','Sirkeli','Fraktin','İvriz','Kızıldağ','Gavurkale') else 't' if r[3] in('Yazılıkaya','Eflatun Pınar','Yalburt') else '')
    for r in data('roses')['places']: add('roses',r[1],r[2],r[3:5],1455,r[5])
    for r in data('peloponnesian')['places']: add('peloponnesian',r[1],r[2],r[3:5],-404)
    for r in data('caliphates')['places']: add('caliphates',r[1],r[2],r[3:5],r[5] or 700)
    for m in('civilwar','revolution'):
        for r in data(m)['places']: add(m,r[1],r[2],[r[3]],year[m],r[4])
    for m in('denmark','germany','korea','japan','usa','netherlands','switzerland','australia'): # the shoguns share the places of Japan
        d=data(m)
        for r in d['towns']: add(m,r[3],r[4],r[5:7],r[1],'t')
        for r in d['sites']: add(m,r[4],r[5],r[6:8],r[2],'S'+r[0])
        for r in d['posts']: add(m,r[2],r[3],r[4:6],r[0],'post')
        for r in d['rings']: add(m,r[0],r[1],[r[2]],975,'ring')
    for m in('empire','expansion'):
        for r in data(m)['posts']: add(m,r[1],r[2],r[3:5],r[6][0][1],r[5])
    for r in data('france')['places']: add('france',r[1],r[2],r[3:5],1789)
    for r in data('india')['places']: add('india',r[1],r[2],[r[3]],None,r[4])
    for m in('medieval','renaissance'):
        for r in data(m)['places']: add(m,r[1],r[2],r[3:5],year[m],r[5] if m=='renaissance' else '')
    for r in data('mongols')['places']: add('mongols',r[1],r[2],r[3:5],1206,r[5])
    for r in data('napoleon')['towns']: add('napoleon',r[2],r[3],r[4:6],1812,r[1])
    for r in data('persia')['towns']: add('persia',r[3],r[4],r[1:3],r[5])
    for r in data('phoenicia')['places']: add('phoenicia',r[2],r[3],r[7:9],r[4] or None,r[0],year=r[4],about=r[5])
    for line in re.search(r'const towns=`(.*?)`',(ROOT/'src/migrationsMap.js').read_text(),re.S)[1].strip().split('\n'):
        w=line.split(' '); add('migrations',float(w[1]),float(w[2]),[x.replace('_',' ') for x in w[3:5]],400)
    # Most towns of Persia and the Seleucids stand on other maps too, and one record is enough.
    for m in('iran','seleucids'):
        for r in data(m)['places']:
            if not any(r[3] in p['names'] and km(r[1],r[2],p['lon'],p['lat'])<8 for p in out): add(m,r[1],r[2],r[3:5],r[8] if r[8]>-3000 else None,r[7],other=r[5])
    # Single buildings on the ground plans, which show up close.
    for m in 'aztec inca maya mesopotamia egypt china'.split():
        for r in json.loads((ROOT/'public'/m/'detail.json').read_text())['labels']: add(m,r[1],r[2],[r[3]],year.get(m),r[4],part=True)
    return out
PLACES=inventory()
# What a site is, by the kind on its map. Towns, also those with walls, have no sort.
GROUND=dict(t='t',n='n',p='y',z='z',b='p',f='F',q='q',h='h',o='o',x='x')
SORTS=dict(hittites=dict(M='M',t='t'),britain=dict(m='s',b='b',c='c',a='a',f='f',i='i',p='k'),denmark=dict(Sf='d',Sg='g',Sc='c',Sm='a',Sb='B',ring='r',post='P'),germany=dict(Sf='d',Sg='f',Sc='c',Sm='a',Sb='B'),netherlands=dict(Sf='d',Sg='g',Sc='c',Sm='a',Sb='B',Sx='J'),switzerland=dict(Sf='d',Sc='c',Sm='a',Sb='B',Sx='J'),korea=dict(Sf='d',Sg='n',Sc='c',Sp='t',Sa='A'),japan=dict(Sf='d',Sg='n',Sc='c',Ss='t',Sp='t',Sm='a',Sx='J'),usa=dict(Sc='F',Sm='a',Ss='N'),australia=dict(Sf='d',Sc='F',Sm='a',Sx='J',Ss='N'),
    crusades=dict(f='c'),roses=dict(b='J',s='c',c='c',a='a'),india=dict(h='w',f='F',e='e'),africa=dict(r='t',n='n',x='x',s='S',g='G'),arctic=dict(Pr='R',Pw='W',Pd='D',Pm='i'),antarctica=dict(Pr='R',Pw='W',Pd='D'),**{m:GROUND for m in 'aztec inca maya mesopotamia egypt china'.split()})
NAMED={'Heuneburg':'H','Oppidum of Manching':'d','Walhalla':'M','Hermann Monument':'M','Helmstedt–Marienborn crossing':'C','Point Alpha':'C','Glienicke Bridge':'C','Stasi prison Hohenschönhausen':'C','Kanhave Canal':'d','Dolaucothi':'q','Uppåkra':'g','Onyeo Mountain (Jolbon)':'g','Sanggyeong, capital of Balhae':'g','Junggyeong of Balhae':'g','Dolmens of Gochang':'n','Dolmens of Hwasun':'n','Dolmens of Ganghwa':'n',
    'Iwami silver mine':'q','Sado gold mine':'q','Hashima coal mine':'q','Ashio copper mine':'q','Tomioka silk mill':'i','Fukushima Daiichi nuclear plant':'i','Kansai airport':'i','Dejima':'P','Choryang Waegwan, Japanese house in Busan':'P','Goryōkaku fort':'F','Ōno fort':'F',
    'Fort Taga':'F','Fort Akita':'F','Fort Isawa':'F','Fort Shiwa':'F','Shōka Sonjuku school in Hagi':'M','Ōyu stone circles':'s','Ōdai Yamamoto':'s','Sannai-Maruyama':'s','Yoshinogari':'s',
    **dict.fromkeys(['Legionary fortress of Nijmegen','Ulpia Noviomagus','Forum Hadriani','Flevum','Carvium','Praetorium Agrippinae','Albaniana','Laurium','Traiectum','Nigrum Pullum','Mosa Trajectum','Coriovallum'],'f'),
    **dict.fromkeys(['Temple of Nehalennia, Domburg','Temple of Nehalennia, Colijnsplaat','Temple of Elst'],'t'),
    **dict.fromkeys(['Bourtange fortress','Nieuweschans','Coevorden fortress','Naarden fortress','Heusden fortress','Willemstad fortress','Sluis fortress','Geertruidenberg','Den Helder naval base','New Dutch Waterline','Pampus, Amsterdam defence line','Peel-Raam line','Kornwerderzand'],'F'),
    **dict.fromkeys(['Beemster polder','Kinderdijk windmills','Cruquius pumping station','Wouda pumping station, Lemmer','Slochteren gas field','Eastern Scheldt barrier','Maeslant barrier','Oostvaardersplassen'],'i'),
    **dict.fromkeys(['Borger: largest megalithic tomb (D27)','Rolde megalithic tombs','Emmen megalithic tombs','Margraten war cemetery'],'n'),
    **dict.fromkeys(['Frederiksoord: colony for the poor','Veenhuizen: colony for beggars','Peace Palace','Westerbork transit camp','Amersfoort camp'],'N'),'Rijckholt flint mines':'q'}
for p in PLACES: p['sort']='K' if 'concentration camp' in p['names'][0] else NAMED.get(p['names'][0]) or SORTS.get(p['map'],{}).get(p['kind'])
ANCIENT={'hittites','rome','egypt','mesopotamia','persia','seleucids','phoenicia','migrations','peloponnesian'}
SITES=ANCIENT|{'aztec','inca','maya','china','india','gallia','byzantium','africa','iran'}
# A later refounding does not date a town that the map shows earlier.
BOUND=dict(rome=200,hittites=-700,egypt=600,mesopotamia=600,maya=1500,china=1500,india=1700,ottoman=1650,persia=-30,seleucids=-64,iran=1920,phoenicia=-146,byzantium=1450,migrations=500,gallia=1800,paris=1700,caliphates=1250,crusades=1500,africa=1880)
for p in PLACES:
    # Names in brackets, after a dot or a comma count as names of their own.
    p['also']=[x.strip() for n in p['names'] for x in re.split(r'[()·,/]| or | and ',n) if len(x.strip())>2 and x.strip()[0].isupper() and x.strip()!=n and 'abbey' not in x.lower()]
    p['own']={norm(n) for n in p['names']+p['also']}-{''}

# Pleiades
def pleiades():
    out={}
    with zipfile.ZipFile(WORK/'pleiades.zip') as z:
        for name in z.namelist():
            if '/data/json/' not in name or not name.endswith('.json'): continue
            d=json.load(z.open(name))
            spans=[[a['timePeriod'] for a in x.get('attestations',[])] for x in d['names']+d['locations']]
            words={norm(w.replace('Col.','')) for t in [d['title']]+[x for n in d['names'] for x in(n.get('attested'),n.get('romanized'))] for w in re.split(r'[/,(]| or ',t or '')}-{''}
            out[int(name.rsplit('/',1)[1][:-5])]=dict(at=d.get('reprPoint'),types=set(d.get('placeTypes') or ()),words=words,
                names=[(n.get('attested'),n.get('romanized'),n.get('start'),n.get('end')) for n in d['names']],
                spans=[(x.get('start'),x.get('end'),s,x.get('archaeologicalRemains')) for x,s in zip(d['names']+d['locations'],spans)],
                items={m for r in d.get('references',[]) for m in re.findall(r'wikidata.*?(Q\d+)',str(r.get('accessURI')))},notes=d.get('details','')[:600])
    return out
ANTIQUE=pleiades()
TYPES=set('''settlement urban fort fort-2 port station settlement-modern villa temple temple-2 sanctuary bath tell archaeological-site pyramid cemetery mine monastery
unknown unlocated acropolis palace palace-complex townhouse nome village city-center polis quarry production findspot church tumulus tomb necropolis island estate colony
oppidum amphitheatre ruin settlement-group'''.split())
def match_pleiades():
    grid=collections.defaultdict(list)
    for k,d in ANTIQUE.items():
        if d['at'] and d['types']&TYPES: grid[int(d['at'][0]//.1),int(d['at'][1]//.1)].append(k)
    for p in PLACES:
        if 'pid' in p or p['map'] not in ANCIENT|{'gallia','byzantium','caliphates','africa','ottoman'}: continue
        best=None; words=p['own']|({norm(p.get('other') or '')}-{''})
        for a in(-1,0,1):
            for b in(-1,0,1):
                for k in grid[int(p['lon']//.1)+a,int(p['lat']//.1)+b]:
                    d=ANTIQUE[k]; far=km(p['lon'],p['lat'],*d['at']); same=bool(words&d['words'])
                    if same and far<9 or far<.35 and p['map'] in('egypt','mesopotamia') and 'part' not in p:
                        score=far+(0 if same else 20)-(2 if d['types']&{'urban','settlement'} else 0)
                        if best is None or score<best[0]: best=(score,k)
        if best: p['pid']=best[1]
match_pleiades()
def barrington(notes):
    """Modern names in the note of the Barrington Atlas, each with True where it is only near or doubtful"""
    found=re.search(r'Barrington Atlas (?:Directory )?notes?:\s*(.*?)(?:</p>|\r|\n|$)',notes,re.S)
    if not found: return []
    text=re.sub(r'\([^)]*\)','',re.sub(r'\b(?:[A-Z]{3})\b\.?','',html.unescape(re.sub('<.*?>','',found[1])).strip())); out=[]
    for w in re.split(r'[/,;]|\bformerly\b|\bor\b|\bson\b(?=\s*$)',text):
        w=w.strip(' .\'"‘’')
        m=re.match(r'(?:(?:\d+\s*(?:km|miles?|m)\s+)?(?:N|S|E|W|NE|NW|SE|SW|NNE|NNW|SSE|SSW|ENE|ESE|WNW|WSW)\s+(?:of\s+)?|near\s+|at\s+(?=[A-Z])|between\s+|above\s+|below\s+|opposite\s+|c\.\s*\d.*?\s(?:of\s+)?)(.*)',w)
        far=bool(m)
        if m: w=m[1].strip()
        far=far or w.endswith('?'); w=w.strip('? ')
        if 2<len(w)<32 and w[0].isupper(): out.append((w,far))
    return out
for p in PLACES:
    d=ANTIQUE.get(p.get('pid'))
    p['atlas']=barrington(d['notes']) if d else []
    p['modern']=[x for n in d['names'] if (n[2] or 0)>=1500 for x in(n[0],n[1] and n[1].split(',')[0]) if x] if d else []

# Wikidata items near each place that share one of its names
def match_items():
    linked=collections.defaultdict(set)
    for r in ask('SELECT ?i ?p WHERE { ?i wdt:P1584 ?p }'): linked[r['p']].add(ident(r['i']))
    first=items_named({n for p in PLACES if p['map'] not in('rome','egypt','mesopotamia') for n in p['names']+p['also']},('en','de','mul'),150)
    second=items_named({n for p in PLACES if 'pid' in p for n in [a for a,_ in p['atlas']]+p['modern']+p['names'][:1]+p['also']},('en','de','mul','fr','it','tr','es'),90)
    for p in PLACES:
        p['link']=set(linked[str(p['pid'])])|ANTIQUE.get(p['pid'],{'items':set()})['items'] if 'pid' in p else set()
        near={i for n in p['names']+p['also']+p['modern']+[a for a,_ in p['atlas']] for table in(first,second) for i,x,y in table.get(n.replace('\\','').replace('"',''),()) if km(x,y,p['lon'],p['lat'])<13}
        p['items']=near|p['link']
match_items()
FACTS={}
# Items named after the lost city that give no name of today, or an awkward one
NOW={'Q4120832':('Kaliningrad','Kaliningrad'),'Q31915930':('Cádiz','Cádiz'),'Q13695':('Mexico City','Mexiko-Stadt'),'Q16869':('Istanbul','Istanbul')}
def facts(ids):
    ids=sorted(set(ids)-set(FACTS)); parts=[ids[i:i+300] for i in range(0,len(ids),300)]
    v=lambda part:'VALUES ?i {'+' '.join('wd:'+x for x in part)+'} '
    for i in ids: FACTS[i]=dict(dates=[],P31=[],P17=[],pop=0,at=None,en='',de='')
    for r in ask_all([f'SELECT ?i ?p ?t ?pr ?r ?circ WHERE {{ {v(b)} VALUES (?p ?ps ?psv) {{ (p:P571 ps:P571 psv:P571) (p:P1249 ps:P1249 psv:P1249) }} ?i ?p ?s. ?s ?psv [wikibase:timeValue ?t; wikibase:timePrecision ?pr]; wikibase:rank ?r. OPTIONAL {{?s pq:P1480 ?circ}} }}' for b in parts]):
        FACTS[ident(r['i'])]['dates'].append((ident(r['p']),r['t'],min(9,int(r['pr'])),r['r'].split('#')[1][:-4],'circ' in r))
    for r in ask_all([f'SELECT ?i ?k ?x WHERE {{ {v(b)} VALUES (?k) {{(wdt:P31) (wdt:P17) (wdt:P1082)}} ?i ?k ?x }}' for b in parts]):
        f,k=FACTS[ident(r['i'])],ident(r['k'])
        if k=='P1082' and r['x'][0].isdigit(): f['pop']=max(f['pop'],float(r['x']))
        elif '/entity/' in r['x']: f[k].append(ident(r['x']))
    for r in ask_all([f'SELECT ?i ?en ?de ?mul ?c WHERE {{ {v(b)} ?i wdt:P625 ?c. OPTIONAL{{?i rdfs:label ?en FILTER(lang(?en)="en")}} OPTIONAL{{?i rdfs:label ?de FILTER(lang(?de)="de")}} OPTIONAL{{?i rdfs:label ?mul FILTER(lang(?mul)="mul")}} }}' for b in parts]):
        f=FACTS[ident(r['i'])]; m=r.get('mul',[''])[0]
        f['at']=point(r['c']) or f['at']; f['en']=r['en'][0] if 'en' in r else m; f['de']=r['de'][0] if 'de' in r else m or f['en']
    for i in ids:
        f=FACTS[i]; f['en'],f['de']=NOW.get(i,(re.sub(r' (city|Municipal Unit)$','',f['en']),f['de']))
facts(i for p in PLACES for i in p['items'])
# Villages around the places without a name of today
def around():
    points=sorted({(round(p['lon'],3),round(p['lat'],3)) for p in PLACES if p['map'] in SITES and not p['atlas'] and 'part' not in p})
    rows=ask_all(['SELECT ?p ?i ?d WHERE { VALUES ?p { '+' '.join(f'"Point({x} {y})"^^geo:wktLiteral' for x,y in points[i:i+25])+' } SERVICE wikibase:around { ?i wdt:P625 ?c. bd:serviceParam wikibase:center ?p; wikibase:radius "6"; wikibase:distance ?d. } ?i wdt:P1082 ?pop. FILTER(?pop>0) }' for i in range(0,len(points),25)])
    out=collections.defaultdict(list)
    for r in rows: out[tuple(round(c,3) for c in point(r['p']))].append((float(r['d']),ident(r['i'])))
    facts(i for v in out.values() for _,i in v)
    return out
AROUND=around()
def kinds():
    """What each item is: l a place that lives on, g an ancient or lost one, s a building, a a region, x or o neither"""
    up={}; todo=start={q for f in FACTS.values() for q in f['P31']}
    while todo:
        part=sorted(todo); up.update((c,set()) for c in part)
        for r in ask_all([f'SELECT ?c ?p WHERE {{ VALUES ?c {{ {" ".join("wd:"+c for c in part[i:i+400])} }} ?c wdt:P279 ?p }}' for i in range(0,len(part),400)]):
            up[ident(r['c'])].add(ident(r['p']))
        todo={p for c in part for p in up[c] if re.fullmatch(r'Q\d+',p)}-set(up)
    def above(c):
        seen=set(); todo=[c]
        while todo:
            x=todo.pop()
            if x not in seen: seen.add(x); todo+=up.get(x,())
        return seen
    top=dict(lives={'Q486972','Q15284'},lost={'Q839954','Q15661340','Q74047','Q109607'},built={'Q57821','Q41176'},rail={'Q55488'},region={'Q56061'},body={'Q43229'})
    of={k:{c for c in start if above(c)&v} for k,v in top.items()}
    for f in FACTS.values():
        t=set(f['P31'])
        f['kind']='x' if t&of['rail'] else 'l' if t&(of['lives']-of['lost']) else 'g' if t&of['lost'] else 'x' if t&of['body'] and not t&(of['built']|of['region']) else 's' if t&of['built'] else 'a' if t&of['region'] else 'o'
kinds()

# Towns of the Hanseatic world
def viabundus():
    said={}
    for r in csv.DictReader(open(WORK/'descriptions.csv',encoding='utf-8-sig')): said.setdefault(r.get('nodesid') or r.get('node') or r.get('id'),[]).append(' '.join(str(v) for v in r.values()))
    out=collections.defaultdict(list)
    for n in csv.DictReader(open(WORK/'nodes.csv',encoding='utf-8-sig')):
        if n['Is_Settlement']!='y' and n['Is_Town']!='y' or not(n['Settlement_From'] or n['Town_From']): continue
        n['x'],n['y'],n['items'],n['text']=float(n['longitude']),float(n['latitude']),re.findall(r'wd:(Q\d+)',n['links']),' '.join(said.get(n['id'],()))
        n['words']={norm(x) for x in re.split(r'[,(/]',n['name']+','+n['alternativename'])}-{''}
        out[int(n['x']//.1),int(n['y']//.1)].append(n)
    return out
HANSE=viabundus()
def hanse(p):
    best=None
    for a in(-1,0,1):
        for b in(-1,0,1):
            for n in HANSE[int(p['lon']//.1)+a,int(p['lat']//.1)+b]:
                far=km(p['lon'],p['lat'],n['x'],n['y'])
                if far<5 and (n['words']&p['own'] or p['best'] and p['best'][0] in n['items']) or far<.15 and p['map'] in('medieval','germany','denmark'):
                    if best is None or far<best[0]: best=(far,n)
    return best and best[1]

# The place of today
labels=lambda f:{norm(f['en']),norm(f['de'])}-{''}
for p in PLACES:
    near=[(i,FACTS[i],km(p['lon'],p['lat'],*FACTS[i]['at'])) for i in sorted(p['items']) if FACTS[i]['at']]
    p['lost']=[i for i,f,far in near if f['kind']=='g' and 'Samian Ware' not in f['en'] and (i in p['link'] or labels(f)&p['own']) and far<8]
    close={norm(n) for n,far in p['atlas'] if not far}; modern={norm(n) for n in p['modern']}-{''}; best=None
    for i,f,far in near:
        if f['kind']!='l' or not f['en']: continue
        l=labels(f); score=0
        if i in p['link'] and far<8: score=50
        if l&close: score=max(score,45-far*3)
        if l&modern: score=max(score,42-far*3)
        if l&p['own']: score=max(score,40-far*3)
        # Another name, such as Londinium for London, brought the item here.
        if not score and far<4: score=22-far*3
        if score: score+=min(8,math.log10(f['pop']+1)*1.6)+(3 if {'Q515','Q1549591'}&set(f['P31']) else 0)
        if score and (best is None or score>best[0]): best=(score,i,f,far)
    if 'part' in p: best=None
    p['best']=best and best[1:]
    p['sure']=False
    if best:
        _,i,f,far=best; l=labels(f)
        # An item for the ancient place itself, without inhabitants, is no town of today.
        if p['map'] in SITES and f['pop']==0 and l&p['own'] and not l&(close|modern) and (p['lost'] or i in p['link']): p['lost'].append(i); p['best']=None
        else: p['sure']=(i in p['link'] or bool(l&p['own'])) and far<6 or f['pop']>=5000 and far<2.5 or f['pop']>=100000 and far<5
RUIN=re.compile(r'^(Hen?chir|Hr|H\b|Tell?\b|Tall\b|Kh\b|Khirbe|Kom\b|Kôm|Ksar|Kasr|Qasr|Tepe\b|Ruin)|(kale|kalesi|kaleköy|höyük|hüyük|tepe|tepesi|ören|örenyeri|viran|harabe\w*|asar)$',re.I)
def today(p):
    if 'part' in p: return ['',0,0]
    f=p['best'] and p['best'][1]; names=lambda f:[f['en'],f['de'] if f['de']!=f['en'] else 0]
    if f:
        i,_,far=p['best']; l=labels(f)
        if p['sure'] and not(p['lost'] and p['map'] in SITES and not l&p['own'] and f['pop']<20000 and i not in p['link']): return ['l',*names(f)]
        if p['lost']: return ['r',*names(f)]
        if l&({norm(n) for n,_ in p['atlas']}|{norm(n) for n in p['modern']}) and far<4: return ['a',*names(f)]
        if p['map'] not in SITES and far<2: return ['l',*names(f)]
    for name,far in sorted(p['atlas'],key=lambda a:a[1]): return ['r' if p['lost'] or not far and RUIN.search(name) else 'n' if far else 'a',name,0]
    if p['map'] not in SITES or 'part' in p: return ['',0,0]
    close=[(far-min(2,math.log10(FACTS[i]['pop']+1)*.4),i) for far,i in AROUND.get((round(p['lon'],3),round(p['lat'],3)),()) if FACTS[i]['kind']=='l' and FACTS[i]['en'] and not re.match(r'Q\d',FACTS[i]['en'])]
    if close: return ['r' if p['lost'] else 'n',*names(FACTS[min(close)[1]])]
    return ['r' if p['lost'] else '',0,0]
WORLD=[(f['properties'],shape(f['geometry'])) for f in json.loads((WORK/'countries.geojson').read_text())['features']]
TREE=shapely.STRtree([g for _,g in WORLD])
FIX={'N. Cyprus':'CY','Somaliland':'SO','Dhekelia':'CY','Akrotiri':'CY','USNB Guantanamo Bay':'CU','Baikonur':'KZ','Cyprus U.N. Buffer Zone':'CY'}
CRIMEA=box(32.4,44.3,36.65,46.12)
def country(lon,lat):
    at=Point(lon,lat)
    if CRIMEA.contains(at): return 'UA'
    found=TREE.query_nearest(at,max_distance=.6)
    if not len(found): return ''
    q=WORLD[found[0]][0]; code=FIX.get(q['NAME']) or q['ISO_A2_EH']
    return code if len(code)==2 and code!='-9' else ''

# One group for each place that is on several maps
parent=list(range(len(PLACES)))
def root(a):
    while parent[a]!=a: parent[a]=parent[parent[a]]; a=parent[a]
    return a
first={}
for k,p in enumerate(PLACES):
    if p['kind'].startswith('P'): continue
    for q in ([p['best'][0]] if p['sure'] else [])+([p['pid']] if 'pid' in p else []):
        if q in first: parent[root(k)]=root(first[q])
        first.setdefault(q,k)
GROUPS=collections.defaultdict(list)
for k,p in enumerate(PLACES): p['k']=k; GROUPS[root(k)].append(p)

SPAN=collections.defaultdict(collections.Counter)
for d in ANTIQUE.values():
    for a,b,periods,_ in d['spans']:
        if len(periods)==1 and a is not None: SPAN[periods[0]][a,b]+=1
SPAN={k:v.most_common(1)[0][0] for k,v in SPAN.items()}
def settled(pid):
    """The first period that Pleiades gives for a place"""
    # The overview of 1200 BCE only names modern towns for orientation.
    found=[SPAN[t] for *_,periods,remains in ANTIQUE[pid]['spans'] for t in periods if t in SPAN and t!='1200-bc-middle-east']
    found=[x for x in found if -12000<=x[0]<1000 and x[1] is not None]
    return min(found) if found else None
DOMESDAY=collections.defaultdict(list)
for r in csv.DictReader(open(WORK/'domesday.csv')):
    if r['lat']:
        for n in {norm(r['modernPlaceName'] or r['name']),norm(r['name'])}: DOMESDAY[n].append((float(r['lng']),float(r['lat']),r['openDomesdayPath']))
def known(p):
    """A year by which the place existed"""
    if p['map'] in ANCIENT or re.match('S|ring|post|P',p['kind']): return None
    # The villages of Domesday are older than the castles and battles beside them.
    if p['map']=='roses' and p['kind']!='t': return None
    for n in p['names']+([p['best'][1]['en']] if p['best'] else []):
        for x,y,path in DOMESDAY.get(norm(n),[]):
            if km(p['lon'],p['lat'],x,y)<3: return ['b',1086,9,0,'e'+path]
    if p['map']=='medieval':
        x,y=p['lon'],p['lat']
        if -10<x<4.4 and 36<y<43.5 and not(x>-1.8 and y>42.9): return ['b',1546,9,0,'i']
        if -6<x<2 and 50<y<56: return ['b',1370,9,0,'h']
        return ['b',1300,9,0,'t']
READ=collections.defaultdict(list)
for line in (ROOT/'data/places.txt').read_text().splitlines():
    if line and line[0]!='#':
        name,lon,lat,kind,year,precision,page=line.split('|')
        first,_,last=year.partition(' to ')
        READ[norm(name)].append((float(lon),float(lat),[kind,int(first),int(last or precision[0]),int(precision.endswith('c')),page]))
# Texts on well-known sites
TEXTS={}
def texts():
    folder=ROOT/'public/history'; many=json.loads((folder/'manifest.json').read_text()); rows=[r for i in range(len(many['pages'])) for r in json.loads((folder/f'index-{i}.json').read_text())]
    notes=[n for i in range(math.ceil(len(rows)/many['notes'])) for n in json.loads((folder/f'notes-{i}.json').read_text())]
    events=collections.defaultdict(list)
    for r,n in zip(rows,notes): events[r[9]].append((r,n))
    for line in (ROOT/'data/sites.txt').read_text().splitlines():
        if not line or line[0]=='#': continue
        m,name,first,*rest=line.split('|')
        if first[0]=='=':
            if len(events[first[1:]])!=1: sys.exit('No single event '+first)
            r,n=events[first[1:]][0]; TEXTS[m,name]=([n[0],n[1],n[2],r[0],r[9],r[10]],None)
        else:
            kind,year,precision=first.split() if first!='-' else 3*[None]
            TEXTS[m,name]=([rest[1],rest[2],rest[0]],kind and [kind,int(year),int(precision[0]),int(precision.endswith('c')),rest[0]])
    missing=set(TEXTS)-{(p['map'],p['names'][0]) for p in PLACES}
    if missing: sys.exit(f'No such sites: {missing}')
texts()
def statements(items):
    out=[]
    for i,f in items:
        by=collections.defaultdict(list)
        for k,t,precision,rank,about in f['dates']:
            if rank=='Deprecated' or precision<6: continue
            # Only exact years are counted with a year 0 there.
            y=int(re.match(r'-?\d+',t)[0]); y=y-1 if y<=0 and precision>=9 else y
            by[k].append((rank!='Preferred',y,precision,int(about)))
        for k,s in by.items():
            s=[x for x in sorted(s) if x[0]==min(s)[0]]
            kind='m' if k=='P1249' else 'h' if s[0][2]==6 or s[0][1]<-2000 and f['kind']=='l' else 'f'
            _,y,precision,about=s[0]
            # No founding year before 800 BCE is known exactly.
            out.append([kind,y,precision,int(about or precision==9 and y<=-800),i])
    return out
def dates(p):
    text,read=TEXTS.get((p['map'],p['names'][0]),(None,None))
    if read: return [read]
    # Our own years for sites of the Netherlands and Switzerland. The databases give those of the town or village around them.
    if p['map'] in('netherlands','switzerland') and p['kind']!='t': return [['e' if p['kind'] in('Sc','Sm','Sb') else 'd',p['since'],9,int(p['since']<600 or p['since']<1450 and p['since']%10==0),'d']]
    # Our own years for Australia too. The databases often have the year of a council there.
    if p['map']=='australia': return [['f' if p['kind']=='t' else 'e' if p['kind'] in('Sc','Sm') else 'd',p['since'],9,int(p['since']<1600),'d']]
    # A town of the same name is not a prehistoric site.
    if p['kind']=='Sf' or p['map']=='britain' and p['kind'] in('m','b'): return [['d',p['since'],9,1,'d']] if p['since']>-9000 or p['kind']=='Sf' else [['d',text[3],9,1,text[2]]] if text and len(text)>3 else []
    group=[p]+[q for q in GROUPS[root(p['k'])] if q is not p]; old=p['map'] in ANCIENT
    limit=min([q['since'] or BOUND.get(q['map'],2030) for q in group if (q['map'] in ANCIENT)==old]+([600] if old else []))
    items={}
    for q in group:
        if q['best'] and (q['sure'] or q['best'][2]<3): items[q['best'][0]]=q['best'][1]
        for i in q['items']:
            f=FACTS[i]
            if f['at'] and f['kind'] in 'gs':
                far=km(q['lon'],q['lat'],*f['at'])
                if i in q['link'] and far<8 or labels(f)&q['own'] and far<(1 if f['kind']=='s' else 5): items[i]=f
    # The communes of France were set up in the Revolution.
    found=[d for d in statements(sorted(items.items())) if d[1]<=limit+5 and not(1788<=d[1]<=1802 and FACTS[d[4]]['P17']==['Q142'])]
    town=next((n for n in map(hanse,group) if n),None)
    if town:
        a,b=town['Settlement_From'] and int(town['Settlement_From']),town['Town_From'] and int(town['Town_From']); source='v'+town['id']
        # A round year that the description does not name is an estimate.
        about=lambda y:int(y%50==0 and str(y) not in town['text'])
        if a:
            found=[d for d in found if not(d[0]=='m' and d[1]>=a) and not(d[0]=='f' and d[1]>a>0)]
            found.append(['m' if a>100 else 'e',a,9,about(a),source])
        if b and b!=a: found.append(['r',b,9,about(b),source])
    for q in group:
        if q['map']=='phoenicia' and q.get('year'): found=[d for d in found if d[0]!='f']+[['f',q['year'],9,int(bool(q['about'])),'g']]
        if q['map'] in('arctic','antarctica') and q['since']: found=[d for d in found if d[0]!='f']+[['f',q['since'],9,0,'o']]
        # Japan's years for towns are those from which the map shows them. The rounded ones of its sites say no more either.
        if q['map']=='japan' and q['kind']=='t' and not found: found.append(['b',q['since'],9,0,'d'])
        if q['map']=='japan' and q['kind'] in('Sg','Sc','Ss','Sp','Sm') and q['since']%100 and not found: found.append(['d',q['since'],9,int(q['kind']=='Sg'),'d'])
        # Our dates of Korea and the USA were compared. Wikidata has openings of ports and legends there, or the year of a city charter here.
        if q['map'] in('korea','usa'): found=[d for d in found if d[1]==q['since']]
        if q['map']=='korea' and q['kind']=='t' and not found: found.append(['b',q['since'],9,int(q['since']<200),'d'])
        if q['map']=='usa' and q['kind']=='t' and not found: found.append(['f',q['since'],9,0,'d'])
        if q['map'] in('germany','denmark','britain','korea','usa') and q['since'] and q['since']>-9000 and q['kind']!='t' and not found: found.append(['d' if q['kind'] in('Sf','Ss','b') else 'e',q['since'],9,int(q['since']<0 or q['kind'] in('b','p') or q['map']=='korea' and q['kind'] in('Sp','Sg')),'d'])
    # The place's own date comes last and wins.
    for q in reversed(group):
        for n in q['own']:
            for lon,lat,d in READ.get(n,()):
                if km(q['lon'],q['lat'],lon,lat)<12 and (not old or d[1]<=limit): found=[x for x in found if x[0]!=d[0] and not(d[0]=='f' and x[0] in 'mhe' and x[1]>=d[1]) and not(x[0]=='f' and (d[0] in 'bmh' or d[1:3]==x[1:3]))]+[d]
    best={}
    for d in found:
        if d[0] not in best or (d[1],-d[2])<(best[d[0]][1],-best[d[0]][2]): best[d[0]]=d
    if 'f' in best and 'm' in best and best['m'][1]==best['f'][1]: del best['m']
    spans=[(*settled(q['pid']),q['pid']) for q in group if 'pid' in q and settled(q['pid'])]
    if spans:
        a,b,pid=min(spans); f=best.get('f')
        # Such a founding is a later charter or a conquest, unless an encyclopedia has it.
        if f and f[4][0]=='Q' and f[1]>max(200,b+100): del best['f']
        if not any(k in best and best[k][1]<=b for k in 'fmh') and not('b' in best and best['b'][1]<a) and not('f' in best and best['f'][4].startswith('https')): best['s']=['s',a,b,0,f'p{pid}']
    if not any(k in best for k in 'fmehdik'):
        for q in group:
            d=known(q)
            if d and not old and ('b' not in best or d[1]<best['b'][1]): best['b']=d
        if 'r' in best and 'b' in best and best['r'][1]<=best['b'][1]: del best['b']
    elif 'b' in best and any(best[k][1]<=best['b'][1] for k in 'fmeh' if k in best): del best['b']
    # A first record after an earlier year is only that of the later town.
    if 'm' in best and any(best[k][1]<best['m'][1] for k in 'cb' if k in best): del best['m']
    if 'b' in best and 'c' in best and best['c'][1]<best['b'][1]: del best['b']
    # A year after the period says less than the period.
    order='fhimedktcrsb' if 'b' in best and 's' in best and best['b'][1]>best['s'][2] else 'fhimedktcrbs'
    return [best[k] for k in order if k in best]

cells=collections.defaultdict(dict); count=collections.Counter(); total=collections.Counter()
for p in PLACES:
    lon=round((p['lon']+180)%360-180,3); lat=round(p['lat'],3)
    record=[lon,lat,p['names'][0],dates(p),today(p)+[country(lon,lat)]]
    if p['sort']: record+=[p['sort']]+[t for t,_ in [TEXTS.get((p['map'],p['names'][0]),(0,0))] if t]
    cells[f'{math.floor(lon/10)}_{math.floor(lat/10)}'].setdefault(json.dumps([round(lon,2),round(lat,2),*record[2:]]),record)
    total[p['map']]+=1; count[p['map']]+=bool(record[3])
out=ROOT/'public/places'; out.mkdir(exist_ok=True)
for old in out.glob('*.json'): old.unlink()
for name,records in cells.items():
    (out/f'{name}.json').write_text(json.dumps(sorted(records.values(),key=lambda r:r[:3]),ensure_ascii=False,separators=(',',':')))
print(sum(map(len,cells.values())),'records in',len(cells),'files')
for m in total: print(f'{m}: {count[m]} of {total[m]} with a date')
