"""Build the railways that every map of History of the World can show: python3 scripts/railways.py SOURCES

SOURCES holds
  planet.osm.pbf   https://planet.openhistoricalmap.org/planet/ (state of 2026-12-24), 1.5 GB. Tracks with the dates of
                   their use. OpenHistoricalMap is CC0 except where a way names another licence, mostly ODbL. Ways whose
                   licence asks for the same licence (CC BY-SA) or forbids commercial use are left out.
  *.tsv            stations and lines of Wikidata (CC0). "python3 scripts/railways.py SOURCES fetch" downloads them.
Needs numpy, scipy and osmium. Takes about five minutes and 6 GB of memory. The joined network is kept in
SOURCES/items.pkl for the next run, and the tracks in tracks.pkl; delete both after new downloads.

Where OpenHistoricalMap has no track, straight lines join neighbouring stations of Wikidata. Such a stretch appears once
stations on both sides of it were open, see opening().

public/railways/map.json          the world in steps of about 2 km with few bends, for views from afar
public/railways/mid/LON_LAT.json  ten by ten degrees in steps of about 2 km
public/railways/near/LON_LAT.json five by five degrees with the full courses
  unit    steps per degree
  names   names of lines, English and German or one text for both
  about   [name or -1, year opened, year closed or 0, notes, source]: notes 1 narrow gauge, 2 high-speed,
          4 straight line between stations, 8 year estimated from few stations, 16 industrial or military.
          32 main line, 64 second line, see rank(). Minor lines have neither.
          source is the number of a way in OpenHistoricalMap, "Q..." an item of Wikidata, or 0
  lines   [first year on the map, last year or 0, number in about, then the line]
map.json holds main and second lines and all those opened by 1870, and cells, the files of the other folders.
public/railways/stations/LON_LAT.json five by five degrees: [0 central or great junction, 1 junction, 2 other, first year,
          last or 0, longitude and latitude in 1/10000 degrees, name, German name if it differs]
public/railways/named.json        the lines of data/railways.txt, see great()
"""
import collections,csv,heapq,json,math,multiprocessing,pickle,re,subprocess,sys
from pathlib import Path
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
from realms import pack

root,source=Path(__file__).parent.parent,Path(sys.argv[1])
NARROW,FAST,STRAIGHT,ESTIMATE,WORKS,MAIN,SECOND=1,2,4,8,16,32,64
KM=111.195
FIRST,TODAY=1750,2026

def query(text):
    for _ in range(4):
        r=subprocess.run(['curl','-s','-m','90','-H','Accept: text/tab-separated-values','-A','MapHistory-build/1.0','--data-urlencode','query='+text,'https://query.wikidata.org/sparql'],capture_output=True,text=True).stdout
        if r.startswith('?') and 'Exception' not in r[-3000:]:return r
    raise SystemExit('Wikidata does not answer: '+text[:200])
def fetch():
    # Stations, stops, halts, former stations and junctions.
    kinds='VALUES ?k {%s} ?s wdt:P31 ?k. '
    groups={'':'wd:Q55488','2':'wd:Q55678 wd:Q4663385 wd:Q18543139 wd:Q1793804 wd:Q22808404 wd:Q1311670'}
    for end,kind in groups.items():
        for file,head,body in [('coord','?s ?c','?s wdt:P625 ?c'),('open','?s ?d','?s wdt:P1619 ?d'),('country','?s ?c','?s wdt:P17 ?c'),
                ('adj','?s ?a ?l','?s p:P197 ?st. ?st ps:P197 ?a. OPTIONAL{?st pq:P81 ?l}'),('line','?s ?l','?s wdt:P81 ?l'),('inception','?s ?d','?s wdt:P571 ?d')]:
            (source/f'{file}{end}.tsv').write_text(query('SELECT DISTINCT '+head+' WHERE {'+kinds%kind+body+'}'))
            print(file+end)
    lines=sorted({r[-1] for r in rows('line','line2','adj','adj2') if r[-1].startswith('Q')})
    dates=' '.join(f'(wdt:{p} {n})' for n,p in enumerate(['P1619','P571','P729','P3999','P576','P730'],1))
    for file,body in [('Ldate','SELECT ?l ?d ?k WHERE {VALUES ?l {%s} VALUES (?p ?k) {'+dates+'} ?l ?p ?d}'),
            ('Lkind','SELECT ?l ?t ?n WHERE {VALUES ?l {%s} ?l wdt:P31 ?t. OPTIONAL{?t rdfs:label ?n. FILTER(lang(?n)="en")}}'),
            ('Llabel','SELECT ?l ?n WHERE {VALUES ?l {%s} ?l rdfs:label ?n. FILTER(lang(?n) IN ("en","de","fr","it","es","pl","mul"))}')]:
        out=[]
        for i in range(0,len(lines),400):
            head,*rest=query(body.replace('%s',' '.join('wd:'+l for l in lines[i:i+400]))).splitlines()
            out+=rest if out else [head,*rest]
        (source/f'{file}.tsv').write_text('\n'.join(out)+'\n')
        print(file)
def rows(*files):
    clean=lambda s:s.rsplit('/',1)[-1].strip('>') if s.startswith('<') else s
    for f in files:
        r=csv.reader(open(source/(f+'.tsv')),delimiter='\t',quoting=csv.QUOTE_NONE);n=len(next(r))
        for l in r:
            if len(l)==n:yield [clean(x) for x in l]
if sys.argv[2:]==['fetch']:
    fetch()
    raise SystemExit

def dist(a,b):
    x=(a[0]-b[0]+180)%360-180
    return KM*math.hypot(x*math.cos(math.radians((a[1]+b[1])/2)),a[1]-b[1])
def length(line):return sum(map(dist,line,line[1:]))
def sphere(points):
    a=np.radians(np.asarray(points,float))
    return np.column_stack([np.cos(a[:,1])*np.cos(a[:,0]),np.cos(a[:,1])*np.sin(a[:,0]),np.sin(a[:,1])])*6371
def every(line,step):
    """Points along a line, about step kilometres apart."""
    out=[line[0]]
    for a,b in zip(line,line[1:]):
        n=max(1,math.ceil(dist(a,b)/step))
        out+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(1,n+1)]
    return out
def thin(line,tolerance):
    """Douglas-Peucker in degrees, with longitudes shortened by the latitude."""
    P=np.asarray(line,float);Q=P*[math.cos(math.radians(P[len(P)//2,1])),1];keep=np.zeros(len(P),bool);keep[[0,-1]]=True;todo=[(0,len(P)-1)]
    while todo:
        i,j=todo.pop()
        if j-i<2:continue
        d=Q[j]-Q[i];n=math.hypot(*d);v=Q[i+1:j]-Q[i]
        off=np.abs(v[:,0]*d[1]-v[:,1]*d[0])/n if n>1e-9 else np.hypot(v[:,0],v[:,1])
        k=int(off.argmax())
        if off[k]>tolerance:keep[i+1+k]=True;todo+=[(i,i+1+k),(i+1+k,j)]
    return [line[i] for i in np.flatnonzero(keep)]

# Tracks -----------------------------------------------------------------------------------------
def tracks():
    import osmium
    file=str(source/'planet.osm.pbf');ways=[];need=set()
    for w in osmium.FileProcessor(file,osmium.osm.WAY).with_filter(osmium.filter.KeyFilter('railway')):
        t=dict(w.tags)
        if t['railway'] not in ('rail','narrow_gauge','abandoned','disused','razed') or t.get('service'):continue
        if re.search(r'\bSA\b|\bNC\b',t.get('license','')):continue
        start,end=(re.match(r'\d{4}',t.get(k,'')) for k in ('start_date','end_date'))
        if not start:continue
        start,end=int(start[0]),int(end[0]) if end else 9999
        if not FIRST<=start<=TODAY or end<=start:continue
        n=[x.ref for x in w.nodes];need.update(n)
        notes=NARROW*(t['railway']=='narrow_gauge')|FAST*(t.get('highspeed')=='yes')|WORKS*(t.get('usage') in ('industrial','military'))
        plain=t.get('name','');names=[t.get('name:en') or plain,t.get('name:de') or plain]
        ways.append([start,end,names,notes,w.id,n])
    place={}
    for n in osmium.FileProcessor(file,osmium.osm.NODE).with_filter(osmium.filter.IdFilter(need)):
        if n.location.valid():place[n.id]=(round(n.lon,5),round(n.lat,5))
    out=[]
    for *w,n in ways:
        line=[place[i] for i in n if i in place]
        if len(line)>1:out.append([*w,line])
    return out
def join_all():
    kept=source/'tracks.pkl'
    if not kept.exists():pickle.dump(tracks(),open(kept,'wb'))
    ways=pickle.load(open(kept,'rb'))
    print('tracks',len(ways))

    # A track that was renamed, sold or electrified starts again in the source. It gets the year of the track before it,
    # and that one is left out.
    points,owner=[],[]
    for i,w in enumerate(ways):
        p=every(w[5],.4) if length(w[5])>.4 else [w[5][0],w[5][len(w[5])//2],w[5][-1]]
        points+=p;owner+=[i]*len(p)
    X,owner=sphere(points),np.array(owner)
    start,end=np.array([w[0] for w in ways]),np.array([w[1] for w in ways])
    count=np.bincount(owner,minlength=len(ways));opened=start.copy()
    tree=cKDTree(X)
    pairs=tree.query_pairs(.06,output_type='ndarray')
    a,b=pairs.T;a,b=np.r_[a,b],np.r_[b,a]
    ok=(owner[a]!=owner[b])&(end[owner[a]]>=start[owner[b]]-1)&(end[owner[a]]<=start[owner[b]]+2)&(start[owner[a]]<start[owner[b]])
    a,b=a[ok],b[ok]
    print('meetings',len(a))
    before,after=collections.defaultdict(lambda:collections.defaultdict(set)),collections.defaultdict(lambda:collections.defaultdict(set))
    for i,j in zip(a.tolist(),b.tolist()):
        before[owner[j]][owner[i]].add(j);after[owner[i]][owner[j]].add(i)
    heirs=set()
    for i in sorted(before,key=lambda i:start[i]):
        if len(set().union(*before[i].values()))<.7*count[i]:continue
        years=collections.Counter()
        for j,s in before[i].items():years[int(opened[j])]+=len(s)
        opened[i]=years.most_common(1)[0][0];heirs.add(i)
    gone,followed=set(),set()
    for i in after:
        covered=set().union(*after[i].values());by=set().union(*(s for j,s in after[i].items() if j in heirs and opened[j]<=opened[i]+3),set())
        if len(by)>=.7*count[i]:gone.add(i)
        elif len(covered)>=.7*count[i]:followed.add(i)
    print('continued',len(heirs),'left out',len(gone))
    # One item for each stretch: opened, first and last year on the map, closed, names, notes, source, line
    items=[]
    for i,(s,e,names,notes,way,line) in enumerate(ways):
        if i in gone:continue
        items.append((int(opened[i]),e,0 if e==9999 or i in followed else e,names,notes,way,line))

    # Stations ---------------------------------------------------------------------------------------
    def year(text):
        m=re.search(r'"(\d+)-',text)
        return m and int(m[1])
    plain=lambda s:re.sub(r'^"|"@\w+$','',s)
    place,start={},{}
    for s,c in rows('coord','coord2'):
        if m:=re.search(r'Point\((\S+) (\S+)\)',c):place.setdefault(s,(float(m[1]),float(m[2])))
    for s,d,*_ in rows('open','open2','inception','inception2'):
        y=year(d)
        if y and 1803<=y<=TODAY:start[s]=min(y,start.get(s,9999))
    country={s:k for s,k in rows('country','country2')}
    kind,date,label=collections.defaultdict(list),collections.defaultdict(dict),collections.defaultdict(dict)
    for l,_,n in rows('Lkind'):kind[l].append(plain(n))
    for l,d,k in rows('Ldate'):
        y=year(d)
        if y:date[l][int(k)]=(min if int(k)<4 else max)(y,date[l].get(int(k),y))
    for l,n in rows('Llabel'):label[l][n.rsplit('@',1)[-1]]=plain(n)
    def named(l):
        k=label[l];other=next((k[x] for x in ('mul','fr','it','es','pl') if x in k),'')
        return [k.get('en') or k.get('de') or other,k.get('de') or k.get('en') or other]
    # Services, trams, undergrounds and companies are no lines of their own.
    no=re.compile(r'rapid transit|tram|service|light rail|commuter|monorail|funicular|proposed|company|business|subway|route|itinerary|network|metro|cable car|bus\b')
    yes=re.compile(r'railway line|main line|branch line|abandoned railway|section of railway|high-speed|narrow-gauge|heritage')
    bad={l for l,k in kind.items() if any(map(no.search,k)) and not any(map(yes.search,k))}
    on=collections.defaultdict(set)
    for s,l in rows('line','line2'):
        if s in place and l not in bad:on[s].add(l)
    # Russia, Australia, Canada, USA, China, Kazakhstan, Mongolia, Argentina, India, Saudi Arabia, Iran, South Africa, Brazil,
    # Algeria, Mexico, Chile, Uzbekistan and Turkmenistan have stations far apart.
    wide=set('Q159 Q408 Q16 Q30 Q148 Q232 Q711 Q414 Q668 Q851 Q794 Q258 Q155 Q262 Q96 Q298 Q265 Q874'.split())
    edges=collections.defaultdict(set)
    for s,o,l in rows('adj','adj2'):
        if s==o or s not in place or o not in place or l in bad or not .05<=dist(place[s],place[o])<=(150 if country.get(s) in wide else 50):continue
        edges[min(s,o),max(s,o)]|={l} if l.startswith('Q') else on[s]&on[o]
    # Stations of a line that the neighbours leave apart are joined by the shortest way.
    line,own=collections.defaultdict(set),collections.defaultdict(list)
    for s,ls in on.items():
        for l in ls:line[l].add(s)
    for e,ls in edges.items():
        for l in ls:own[l].append(e)
    for l,stops in line.items():
        if not 2<=len(stops)<=400:continue
        stops=sorted(stops);number={s:i for i,s in enumerate(stops)};up=list(range(len(stops)))
        def find(i):
            while up[i]!=i:up[i]=up[up[i]];i=up[i]
            return i
        for s,o in own[l]:
            if s in number and o in number:up[find(number[s])]=find(number[o])
        P=[place[s] for s in stops];gaps=sorted((dist(P[i],P[j]),i,j) for i in range(len(P)) for j in range(i))
        near=sorted(min(dist(P[i],P[j]) for j in range(len(P)) if j!=i) for i in range(len(P)))
        for d,i,j in gaps:
            if d>min(60,max(12,5*near[len(near)//2])):break
            if d>.05 and find(i)!=find(j):up[find(i)]=find(j);edges[min(stops[i],stops[j]),max(stops[i],stops[j])].add(l)
    beside=collections.defaultdict(set)
    for s,o in edges:beside[s].add(o);beside[o].add(s)
    # Fast trains pass stations. Their neighbours are left out where a way over the stations between is as short.
    for s,o in sorted(edges,key=lambda e:-dist(place[e[0]],place[e[1]])):
        limit=dist(place[s],place[o])*1.12+.3;best={s:0};heap=[(0,s)];found=False
        while heap and not found:
            d,u=heapq.heappop(heap)
            if u==o:found=True;break
            if d>best[u] or len(best)>300:continue
            for v in beside[u]:
                n=d+dist(place[u],place[v])
                if (u,v)!=(s,o) and n+dist(place[v],place[o])<=limit and n<best.get(v,1e9):best[v]=n;heapq.heappush(heap,(n,v))
        if found:del edges[s,o];beside[s].discard(o);beside[o].discard(s)
    def opening(u,v,lines):
        """Year of the oldest of the three nearest dated stations on the side of u, away from v, and whether only a junction
        has one. A later station on an old line so does not make the line younger."""
        heap,seen,single,cross=[(0,u)],{u,v},[],[]
        while heap and len(single)<3:
            d,s=heapq.heappop(heap);junction=len(beside[s])>2
            if s in start:(cross if junction else single).append(start[s])
            if d>60 or junction and (single or cross):continue
            for n in beside[s]:
                if n not in seen and (s==u or not lines or not junction or edges[min(s,n),max(s,n)]&lines):seen.add(n);heapq.heappush(heap,(d+dist(place[s],place[n]),n))
        return (min(single),False) if single else (min(cross),True) if cross else None
    joined=[]
    for (s,o),lines in list(edges.items()):
        A,B=opening(s,o,lines),opening(o,s,lines);notes=STRAIGHT
        own=min((y for l in lines if (y:=next((date[l][k] for k in (1,3,2) if k in date[l]),0)) and 1803<=y<=TODAY),default=0)
        if A and B:
            y=max(A[0],B[0])
            if A[1] and B[1]:y=max(y,own);notes|=ESTIMATE
        elif own:y=own;notes|=ESTIMATE
        elif (A or B) and not (A or B)[1]:y=(A or B)[0];notes|=ESTIMATE
        else:continue
        ends=[next((date[l][k] for k in (4,6,5) if k in date[l]),0) for l in lines]
        closed=max(ends) if ends and all(ends) and max(ends)>y else 0
        l=min(lines,key=lambda l:(len(line[l]),l),default='')
        joined.append([y,closed or 9999,closed,named(l) if l else ['',''],notes,l or 0,[place[s],place[o]]])
    print('between stations',len(joined),round(sum(length(j[6]) for j in joined)),'km')
    # Only where no track runs near. A track that comes later in the source replaces the straight line.
    P,Y=[],[]
    for y,*_,l in items:
        p=every(l,1);P+=p;Y+=[y]*len(p)
    order=np.argsort(Y);P,Y=sphere(P)[order],np.array(Y)[order]
    samples=[every(j[6],length(j[6])/4+.01) for j in joined]
    flat=sphere([p for s in samples for p in s]);which=np.repeat(np.arange(len(joined)),[len(s) for s in samples])
    reached=np.full(len(joined),9999)
    for limit in [*range(1840,TODAY,10),TODAY]:
        near=np.isfinite(cKDTree(P[:np.searchsorted(Y,limit,'right')]).query(flat,distance_upper_bound=2.5,workers=-1)[0])
        share=np.bincount(which,near)/np.bincount(which)
        reached[(share>=.6)&(reached==9999)]=limit
    added=0
    for j,r in zip(joined,reached):
        # Dates of stations and tracks often differ by a few years.
        if r<=j[0]+15:continue
        j[1]=min(j[1],int(r));items.append(tuple(j));added+=1
    print('added',added,round(sum(length(i[6]) for i in items[-added:])),'km')
    # Compare with the published length of the networks: Germany 1850 about 5,900 km, France 2,900, Britain 9,800.
    for Y in (1830,1840,1850,1870,1890,1913,1950,2020):print(Y,round(sum(length(i[6]) for i in items if i[0]<=Y<i[1])),'km')
    return items
kept=source/'items.pkl'
if not kept.exists():pickle.dump(join_all(),open(kept,'wb'))
items=pickle.load(open(kept,'rb'))

# Files ------------------------------------------------------------------------------------------
def chains(pieces):
    """Joins lines with the same data that meet end to end."""
    at=collections.defaultdict(list)
    for i,p in enumerate(pieces):at[p[0]].append(i);at[p[-1]].append(i)
    used=set();out=[]
    for i,p in enumerate(pieces):
        if i in used:continue
        used.add(i);p=list(p)
        for _ in range(2):
            while len(at[p[-1]])==2:
                j=next((j for j in at[p[-1]] if j not in used),None)
                if j is None:break
                used.add(j);q=pieces[j];p+=q[1:] if q[0]==p[-1] else q[-2::-1]
            p.reverse()
        out.append(p)
    return out
def write(file,groups,unit):
    names,about,lines=[],[],[]
    index,known={},{}
    for (first,last,closed,name,notes,by),pieces in sorted(groups.items(),key=lambda g:(g[0][:3],str(g[0][3:]))):
        if name not in index:
            index[name]=len(names) if any(name) else -1
            if any(name):names.append(name[0] if name[0]==name[1] else list(name))
        key=(index[name],first,closed,notes,by)
        if key not in known:known[key]=len(about);about.append(key)
        for p in pieces:
            row=pack(p,unit)
            if len(row)>=4:lines.append([first,0 if last==9999 else last,known[key],*row])
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(json.dumps({'unit':unit,'names':names,'about':about,'lines':lines},ensure_ascii=False,separators=(',',':')))
    return len(lines)
out=root/'public/railways'
for old in out.glob('**/*.json'):old.unlink()
# From afar the tracks become steps between the cells of a grid, each with its first opening and last closing. This joins
# parallel tracks and keeps every year.
def cell(p,step):
    y=round(p[1]/step)
    return round(p[0]*max(.2,math.cos(math.radians(y*step)))/step),y
def steps(step):
    cells,links={},{}
    for item in items:
        opened,last,closed,names,notes,by,l=item
        if notes&WORKS:continue
        previous=None
        for p in every(l,step*KM*.4):
            c=cell(p,step)
            if c==previous:continue
            # The first point in a cell stands for it.
            cells.setdefault(c,p)
            if previous:
                e=(min(c,previous),max(c,previous));f=links.get(e)
                if f is None:links[e]=[opened,last,closed,names,notes,by]
                else:
                    if opened<f[0]:f[0]=opened;f[3:]=[names,notes,by]
                    if last>f[1]:f[1:3]=[last,closed]
            previous=c
    return cells,links
def prune(links):
    # A step beside two others that lead the same way is not needed.
    near=collections.defaultdict(set)
    for s,o in links:near[s].add(o);near[o].add(s)
    for (s,o),f in list(links.items()):
        if any(links[min(s,m),max(s,m)][0]<=f[0] and links[min(o,m),max(o,m)][0]<=f[0] and links[min(s,m),max(s,m)][1]>=f[1] and links[min(o,m),max(o,m)][1]>=f[1] for m in near[s]&near[o]):
            del links[s,o];near[s].discard(o);near[o].discard(s)
def grid(cells,links):
    groups=collections.defaultdict(list)
    for (s,o),(opened,last,closed,names,notes,by) in links.items():groups[opened,last,closed,tuple(names),notes,by].append([cells[s],cells[o]])
    return groups
# How important a line is: main lines lie on the shortest ways between the great cities of data/million-cities.txt or belong
# to data/railways.txt, second lines on those between the junctions of a region. Asked for several years, because the
# shortest way changes as the network grows. A line keeps the best rank it ever had.
def ways(task):
    year,X,A,B,opened,last,far,cities=task
    use=(opened<=year)&(last>year);ids=np.flatnonzero(use);a,b,cost=A[use],B[use],far[use];count=len(X)
    degree=np.bincount(np.r_[a,b],minlength=count);active=np.flatnonzero(degree)
    tree=cKDTree(X[active]);found={}
    # Gaps of the data are crossed at a cost.
    ends=np.flatnonzero(degree==1);near=tree.query_ball_point(X[ends],6)
    gap=np.array([(e,active[k]) for e,ks in zip(ends,near) for k in ks if active[k]!=e]).reshape(-1,2)
    index={(min(i,j),max(i,j)):k for i,j,k in zip(a.tolist(),b.tolist(),ids.tolist())}
    i,j,w=np.r_[a,gap[:,0]],np.r_[b,gap[:,1]],np.r_[cost,3*np.linalg.norm(X[gap[:,0]]-X[gap[:,1]],axis=1)+.5]
    order=np.argsort(-w);pair=dict(zip(zip(np.minimum(i,j)[order].tolist(),np.maximum(i,j)[order].tolist()),w[order].tolist()))
    i,j=np.array(list(pair)).T;w=np.array(list(pair.values()))
    G=csr_matrix((np.r_[w,w],(np.r_[i,j],np.r_[j,i])),shape=(count,count))
    d,k=tree.query(cities,distance_upper_bound=12);great=np.unique(active[k[np.isfinite(d)]])
    # The busiest place of each region, about 40 km apart.
    busy=np.array([len(k) for k in tree.query_ball_point(X[active],6)])+3*degree[active];hubs=list(great);taken=np.zeros(len(active),bool)
    for h in great:taken[tree.query_ball_point(X[h],25)]=True
    for k in np.argsort(-busy,kind='stable'):
        if taken[k] or degree[active[k]]==2:continue
        hubs.append(active[k]);taken[tree.query_ball_point(X[active[k]],40)]=True
    for rank,places,reach,each in ((MAIN,great,2500,2),(SECOND,np.array(hubs,int),250,1)):
        for at in range(0,len(places),64):
            some=places[at:at+64];far_,before=dijkstra(G,indices=some,limit=reach,return_predecessors=True)
            for row,s in enumerate(some):
                others=places[np.isfinite(far_[row,places])&(places!=s)]
                if not len(others):continue
                v=X[others]-X[s];direct=np.linalg.norm(v,axis=1);up=X[s]/6371;east=np.cross([0,0,1],up);east/=np.linalg.norm(east);north=np.cross(up,east)
                side=((np.degrees(np.arctan2(v@north,v@east))+360)//45).astype(int)%8;got=collections.Counter()
                for k in np.argsort(direct):
                    if got[side[k]]>=each or far_[row,others[k]]>1.9*direct[k]+10:continue
                    got[side[k]]+=1;n=others[k]
                    while n!=s:
                        m=before[row,n];link=index.get((min(m,n),max(m,n)))
                        if link is not None and found.get(link)!=MAIN:found[link]=rank
                        n=m
    return year,found
def rank(cells,links,ours):
    main=list(cells);number={c:i for i,c in enumerate(main)};X=sphere([cells[c] for c in main]);keys=list(links)
    ends=np.array([sorted((number[s],number[o])) for s,o in keys]);A,B=ends.T
    opened,last,notes=(np.array([links[k][i] for k in keys]) for i in (0,1,4));far=np.linalg.norm(X[A]-X[B],axis=1)*np.where(notes&NARROW,1.6,1)*np.where(notes&STRAIGHT,1.1,1)
    cities=sphere([tuple(map(float,l.split('|')[2:4])) for l in (root/'data/million-cities.txt').read_text().splitlines() if l and l[0]!='#'])
    best={}
    with multiprocessing.Pool(4) as pool:
        for year,found in pool.imap_unordered(ways,[(y,X,A,B,opened,last,far,cities) for y in (2025,1990,1960,1935,1913,1890,1870,1855,1845,1835)]):
            print(' ',year,'main',round(sum(far[k] for k,r in found.items() if r==MAIN)),'second',round(sum(far[k] for k,r in found.items() if r==SECOND)),'km')
            for k,r in found.items():best[k]=min(r,best.get(k,r))
    for k,r in best.items():links[keys[k]][4]|=r
    for k in ours:
        if k in links:links[k][4]=links[k][4]&~SECOND|MAIN
def great(cells,links):
    """The lines of data/railways.txt along the finer steps, each part with the year in which it opened, and the steps they use."""
    used=set()
    beside=collections.defaultdict(dict)
    for (s,o),f in links.items():beside[s][o]=beside[o][s]=f[0]
    main=sorted(beside);X=sphere([cells[c] for c in main]);tree=cKDTree(X);out=[]
    # Short gaps in the data are bridged from the ends of lines, at four times the cost.
    gaps=collections.defaultdict(dict)
    for i in [i for i,c in enumerate(main) if len(beside[c])==1]:
        for d,j in zip(*tree.query(X[i],k=400)):
            c,o=main[i],main[j]
            if 0<d<60 and o not in beside[c] and (len(beside[o])==1 or d<15):gaps[c][o]=gaps[o][c]=TODAY
    text=(root/'data/railways.txt').read_text()
    for block in re.split(r'^= ',text,flags=re.M)[1:]:
        head,*rest=block.strip().splitlines();id,years,view,en,de=(x.strip() for x in head.split('|'));first,last=map(int,years.split('-'))
        said=collections.defaultdict(list)
        for l in rest:
            if l and l[0]!='#':k,v=l.split(' ',1);said[k].append(v.strip())
        parts,missing=collections.defaultdict(list),0
        for way in said['via']:
            stops=[tuple(map(float,s.rsplit(' ',1)[1].split(','))) for s in way.split(';')]
            for a,b in zip(stops,stops[1:]):
                reach=min(25,dist(a,b)*.2);near=lambda p:{main[i]:d*3 for d,i in zip(*tree.query(sphere([p])[0],k=80)) if d<reach}
                heap=[(d,c,None) for c,d in near(a).items()];heapq.heapify(heap);ends=near(b);came={};goal=None
                while heap:
                    d,c,before=heapq.heappop(heap)
                    if c in came:continue
                    if c=='end':goal=before;break
                    came[c]=before
                    if c in ends:heapq.heappush(heap,(d+ends[c],'end',c))
                    # A way much longer than that belongs to other lines, so the gap stays a straight line.
                    if d>3*dist(a,b)+100:break
                    for n,y in beside[c].items():
                        if n not in came:heapq.heappush(heap,(d+dist(cells[c],cells[n])*(1 if first-1<=y<=last+1 else 1.25 if y<first else 2),n,c))
                    for n in gaps[c]:
                        if n not in came:heapq.heappush(heap,(d+dist(cells[c],cells[n])*4,n,c))
                if goal is None:parts[last].append([a,b]);missing+=dist(a,b);continue
                while came[goal] is not None:
                    n=came[goal];y=beside[goal].get(n,TODAY);missing+=dist(cells[goal],cells[n])*(n not in beside[goal]);parts[y if first<=y<=last else last].append([cells[goal],cells[n]]);used.add((min(goal,n),max(goal,n)));goal=n
        lines=[[y,*pack(thin(c,.004),1000)] for y,p in sorted(parts.items()) for c in chains(p)]
        fact=[x.strip() for x in said['fact'][0].split('|')] if said['fact'] else ['','']
        link,who=(x.strip() for x in said['source'][0].split('|'))
        print(' ',en,len(lines),'parts',{y:round(sum(map(length,p))) for y,p in sorted(parts.items())},'without tracks',round(missing))
        out.append([id,first,last,[float(x) for x in view.split(',')],en,de,*fact,who,link,[[s.rsplit(' ',1)[0].strip() for s in way.split(';')] for way in said['via']],lines])
    return out,used
def tiles(groups,wide):
    found=collections.defaultdict(lambda:collections.defaultdict(list))
    for key,pieces in groups.items():
        for p in pieces:x,y=p[len(p)//2];found[math.floor(x/wide)*wide,math.floor(y/wide)*wide][key].append(p)
    return found
join=lambda groups,tolerance:{k:[thin(c,tolerance) for c in chains(p)] for k,p in groups.items()}
def loose(groups):
    """Without the number of the way, so that the parts of a line join."""
    first,joined={},collections.defaultdict(list)
    for (*key,by),pieces in groups.items():
        key=tuple(key)
        first.setdefault(key,by);joined[key]+=pieces
    return {(*key,first[key]):p for key,p in joined.items()}
cells,links=steps(.02)
named,ours=great(cells,links)
prune(links)
rank(cells,links,ours)
index={'mid':[],'near':[],'stations':[]}
# From afar only the main and second lines, and all those of the first decades, when a short line was an event.
far=collections.defaultdict(list)
for (s,o),(opened,last,closed,names,notes,by) in links.items():
    if notes&(MAIN|SECOND) or opened<=1870:far[opened,last,0,('',''),notes&(MAIN|SECOND),0].append([cells[s],cells[o]])
# Pieces shorter than a dot on the screen are left out, which keeps the file that every map loads small.
long=lambda key,p:length(p)>=(3 if key[4]&MAIN else 5)
print('far',write(out/'map.json',{k:[c for c in p if long(k,c)] for k,p in join(far,.035).items()},50))
for square,groups in tiles(join(loose(grid(cells,links)),.004),10).items():
    write(out/'mid'/f'{square[0]}_{square[1]}.json',groups,1000);index['mid'].append(square)
def level(line):
    """The rank that most of a line has in the network."""
    way=[cell(p,.02) for p in every(line,.02*KM*.4)];found=collections.Counter()
    for a,b in zip(way,way[1:]):
        if a!=b and (f:=links.get((min(a,b),max(a,b)))):found[f[4]&(MAIN|SECOND)]+=1
    total=sum(found.values())
    if not total:
        # A track shorter than a cell is as important as the busiest step that leaves the cell.
        return min((links[k][4]&(MAIN|SECOND) or 99 for k in beside[way[0]]),default=99)%99
    return MAIN if found[MAIN]>=.4*total else SECOND if found[MAIN]+found[SECOND]>=.4*total else 0
beside=collections.defaultdict(list)
for k in links:beside[k[0]].append(k);beside[k[1]].append(k)
full=collections.defaultdict(list);ranks=[]
for opened,last,closed,names,notes,by,l in items:
    ranks.append(0 if notes&WORKS else level(l));full[opened,last,closed,tuple(names),notes|ranks[-1],by].append(l)
for square,groups in tiles(join(loose(full),.0004),5).items():
    write(out/'near'/f'{square[0]}_{square[1]}.json',groups,10000);index['near'].append(square)

# Stations of Wikidata with a year, beside a track. They stand from their opening, but not before the first track there.
def stations():
    year=lambda text:(m:=re.search(r'"(\d+)-',text)) and int(m[1])
    place,start,end,name,degree={},{},{},collections.defaultdict(dict),collections.defaultdict(set)
    for s,c in rows('coord','coord2'):
        if m:=re.search(r'Point\((\S+) (\S+)\)',c):place.setdefault(s,(float(m[1]),float(m[2])))
    for s,d,*_ in rows('open','open2'):
        if (y:=year(d)) and 1803<=y<=TODAY:start[s]=min(y,start.get(s,9999))
    for s,d,*_ in rows('ends','close'):
        if y:=year(d):end[s]=max(y,end.get(s,0))
    for s,o,*_ in rows('adj','adj2'):degree[s].add(o);degree[o].add(s)
    plain=re.compile(r'\s*\([^)]*\)$|\s+(?:(?:rail|train)?\s?way)?\s*(?:train |rail |railroad )?(?:station|stop|halt|depot)$|^(?:Bahnhof|Haltepunkt|Haltestelle|Gare d[eu]s?|Estación de|Stazione di|Estação de)\s+|^Gare d[’\']',re.I)
    def short(t):
        for _ in range(3):t=plain.sub('',t).strip()
        return t
    for s,n in rows('name_mul','name2','name_en','name_de'):
        if m:=re.match(r'"(.*)"@(\w+)$',n):name[s][m[2]]=short(m[1].replace('\\"','"'))
    P,which=[],[]
    for i,item in enumerate(items):
        p=every(item[6],.6);P+=p;which+=[i]*len(p)
    tree=cKDTree(sphere(P));known=[s for s in start if s in place and (name[s].get('en') or name[s].get('de') or name[s].get('mul'))]
    found=collections.defaultdict(list);seen=set();count=0
    for s,near in zip(known,tree.query_ball_point(sphere([place[s] for s in known]),.8)):
        lines={which[i] for i in near}
        if not lines:continue
        n=name[s];en=n.get('en') or n.get('mul') or n.get('de');de=n.get('de') or en
        first=max(start[s],min(items[i][0] for i in lines));last=max(items[i][1] for i in lines);last=min(last,end.get(s) or 9999)
        x,y=place[s];key=(en,round(x,2),round(y,2))
        if last<=first or key in seen:continue
        seen.add(key);count+=1
        kind=0 if len(degree[s])>4 or re.search(r'Hauptbahnhof|\bHbf|\bCentral\b',en+' '+de) else 1 if len(degree[s])>2 else 2
        found[math.floor(x/5)*5,math.floor(y/5)*5].append([kind,first,0 if last==9999 else last,round(x*1e4),round(y*1e4),en,*([de] if de!=en else [])])
    print('stations',count,'of',len(known))
    (out/'stations').mkdir(exist_ok=True)
    for square,list_ in found.items():
        list_.sort(key=lambda r:(r[0],r[1],r[5]))
        (out/'stations'/f'{square[0]}_{square[1]}.json').write_text(json.dumps(list_,ensure_ascii=False,separators=(',',':')));index['stations'].append(square)
stations()
data=json.loads((out/'map.json').read_text());data['cells']={k:sorted(v) for k,v in index.items()}
(out/'map.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
(out/'named.json').write_text(json.dumps(named,ensure_ascii=False,separators=(',',':')))
