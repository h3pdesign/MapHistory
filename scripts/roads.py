"""Build the roads of Europe that every map draws: python3 scripts/roads.py SOURCES

SOURCES holds
  itinere.gpkg        itinere_roads.gpkg of https://doi.org/10.5281/zenodo.17122148 (CC BY 4.0), Roman roads
  viabundus/          edges.csv, edges_descriptions.csv as ed.csv and its translations as edl.csv of
                      https://doi.org/10.5281/zenodo.25012263 (CC BY 4.0), roads of 1350-1650
  gough.geojson       data/roads.geojson of https://doi.org/10.5281/zenodo.24043678 (CC BY 4.0), Britain about 1360
  villuga.*           shapefile of https://doi.org/10.5281/zenodo.8239461 (CC BY 4.0), Spain in 1543
  post.gpkg           https://doi.org/10.5281/zenodo.11196161 (ODbL), French post roads 1632-1833
  flanders.*          MapInfo table of https://doi.org/10.5281/zenodo.5778458 (CC BY 4.0), excavated Roman roads
  aim.json, nhle.json roads, trackways and hollow ways of Historic England's Aerial Investigation and Mapping data and
                      of the National Heritage List (Open Government Licence)
  ie.json             class "Road" of the Sites and Monuments Record of Ireland (CC BY 4.0)
  sweden.gpkg         lämningar_sverige.gpkg of https://pub.raa.se/nedladdning/datauttag/lamningar_v1/, the register of
                      ancient remains of the Swedish National Heritage Board (public domain)
The registers of England and Ireland are lists of features with attributes and geometry, as their ArcGIS services return them.
Other roads are in data/roads.txt, which explains its form. Needs shapely, numpy, scipy, pyproj, pyshp and fiona.

public/roads/map.json      all of Europe in 1/1000 degree, with the roads of data/roads.txt
public/roads/LON_LAT.json  the full courses of ten by ten degrees in 1/10000 degree, for closer views
  about  what the cards say, see card()
  roads  period, rank (0 main road to 3), course (1 certain, 2 roughly known, 3 presumed, 4 ferry), first year,
         last year, number in about, then the line
public/roads/remains.json  the registers: kinds, and rows for src/roads.js
public/roads/sweden.json   the same for Sweden, whose register also says how damaged a road is
"""
import base64,collections,csv,gzip,html,json,re,sqlite3,sys,uuid
from pathlib import Path
import fiona,numpy as np,pyproj,shapefile,shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from shapely.geometry import LineString,Point,box,shape
from shapely.ops import linemerge,unary_union
from realms import pack,parts

root,source=Path(__file__).parent.parent,Path(sys.argv[1])
SOURCES=[['Itiner-e','https://doi.org/10.5281/zenodo.17122148'],['Viabundus','https://www.viabundus.eu'],
    ['Oksanen/Brookes: Gough Map','https://doi.org/10.5281/zenodo.24043678'],['Villuga 1543','https://doi.org/10.5281/zenodo.8239461'],
    ['Postes de France','https://doi.org/10.5281/zenodo.11196161'],['Roman roads in Flanders','https://doi.org/10.5281/zenodo.5778458']]
roads=[]
def card(name='',text='',by=0,dates=''):
    """Name, further words, source and dates. Name, words and dates are one text or [English,German]."""
    return json.dumps([name,text,by,dates],ensure_ascii=False)
def road(period,rank,course,first,last,about,line):
    roads.extend((period,rank,course,first,last,about,l) for l in parts(line,'LineString') if l.length)

# Later roads come first, because Roman roads near them end with them.
notes={r['id']:html.unescape(r['description']) for r in csv.DictReader(open(source/'viabundus/ed.csv'))}
german={r['descriptionid']:html.unescape(r['description']) for r in csv.DictReader(open(source/'viabundus/edl.csv')) if r['language']=='deu'}
def short(text,most=420):
    text=' '.join(re.sub(r'<[^>]+>','',text).split())
    if len(text)<=most:return text
    return text[:text.rfind('. ',0,most)+1] or text[:most].rsplit(' ',1)[0]+' …'
for e in csv.DictReader(open(source/'viabundus/edges.csv')):
    if e['type'] not in ('land','ferry','winter'):continue
    note=notes.get(e['descriptionid'],'')
    words=[short(note),short(german.get(e['descriptionid'],note))] if note else ''
    if e['type']=='winter':
        words=[' · '.join(filter(None,[w,g])) for w,g in zip(['Winter road over frozen ground or ice','Winterweg über gefrorenen Boden oder Eis'],words or ['',''])]
    first,last=int(e['fromyear'] or 900),int(e['toyear'] or 1850)
    road('m',int(e['zoomlevel'])-1,4 if e['type']=='ferry' else int(e['certainty']),first,last,card('',words,1),shapely.from_wkt(e['geometry']))
utm=pyproj.Transformer.from_crs(25830,4326,always_xy=True)
for s in shapefile.Reader(str(source/'villuga')).shapes():
    ends=[*s.parts,len(s.points)]
    for a,b in zip(ends,ends[1:]):road('m',0,2,900,1800,card('',['On the list of roads by Pedro Juan Villuga, 1546','Im Straßenverzeichnis des Pedro Juan Villuga, 1546'],3),LineString(zip(*utm.transform(*zip(*s.points[a:b])))))
for f in json.load(open(source/'gough.geojson'))['features']:road('m',0,2,1200,1600,card('',['On the Gough Map, drawn about 1360 to 1430','Auf der Gough-Karte, um 1360 bis 1430 gezeichnet'],2),shape(f['geometry']))
later=unary_union([r[6].simplify(.1).buffer(.45,quad_segs=1) for r in roads if r[1]==0])
shapely.prepare(later)

# Roman roads. The itineraries that name a section are sources, the rest of the list are names.
def degrees(points,a=6378137,e=.0818191908426):
    x,y=np.asarray(points)[:,:2].T
    t=np.exp(-y/a);phi=np.pi/2-2*np.arctan(t)
    for _ in range(5):
        s=e*np.sin(phi);phi=np.pi/2-2*np.arctan(t*((1-s)/(1+s))**(e/2))
    return np.column_stack([np.degrees(x/a),np.degrees(phi)])
def named(text):
    found=[n.strip() for n in (text or '').split(',')]
    return next((n for n in found if re.match(r'(Via|Limesweg|Chauss[ée]e|Strata|Stane|Dere|Stanegate|Fosse|Icknield|Portway|Peddars) ?|.* (Street|Way|Road|Causeway)$',n) and len(n)<40),'')
def year(text):
    """First year of "Manius Aquilius (129-126 BCE)"."""
    m=re.search(r'\((\d+)(?: ?(BCE?|CE|AD))?(?: ?[-–] ?\d+)? ?(BCE?|CE|AD)?',text or '')
    return m and int(m[1])*(-1 if (m[2] or m[3] or '').startswith('B') else 1)
surfaces=[(r'gravel',['Gravel','Kies']),(r'basalt',['Basalt paving','Basaltpflaster']),(r'\b(paved|pavement|paving|cobbl)',['Paved','Gepflastert'])]
gaul,britain=box(-5,42.3,8,51),unary_union([box(-8,49.8,2,61)]).difference(box(-2.5,49,2,50.6)).difference(box(1.45,49,3,51.05))
for blob,name,kind,low,high,note,books,built,route,course in sqlite3.connect(source/'itinere.gpkg').execute('select geom,Name,Type,Lower_Date,Upper_Date,Descriptio,Bibliograp,Cons_per_e,Itinerary,Segment_s from itinere_roads_simplify'):
    head=8+[0,32,48,48,64][blob[3]>>1&7]
    line=shapely.force_2d(shapely.from_wkb(blob[head:]))
    first=year(built) or (int(low) if low not in (None,9999) else None)
    words=[[],[]]
    def say(*pair):
        for w,p in zip(words,pair):w.append(p)
    if name:say(*[re.sub(r' ?- ?','–',name.strip())]*2)
    if built and len(built)<70:say('Built or repaired by: '+built,'Gebaut oder erneuert von: '+built.replace('BCE','v. Chr.').replace('BC','v. Chr.').replace(' CE',' n. Chr.'))
    for find,pair in surfaces:
        if re.search(find,note or '',re.I) and not re.search(r'not paved|unpaved',note,re.I):say(*pair);break
    if books and len(books)<60:say('After '+books,'Nach '+books)
    for l in parts(line,'LineString'):
        l=LineString(degrees(l.coords))
        # The source describes the second century. Most sections have no date of their own, and later dates are
        # mostly those of repairs.
        start=43 if britain.contains(l.centroid) else -20 if gaul.contains(l.centroid) else 98
        dated=first is not None and first<=start
        if dated:start=first
        about=card(['Ptolemaic road','Ptolemäische Straße'] if 'Ptolemaic' in (built or '') else named(route),[' · '.join(w) for w in words] if words[0] else '',0,first if dated else '')
        main=kind=='Main Road'
        end=int(high) if high not in (None,9999) and high>=start+20 else 500
        # Nothing shows how long most were in use. Main roads stay until later data begin.
        if main and end>=400:end=900 if later.contains(l) else 1500
        road('r',int(not main),{'Certain':1,'Conjectured':2}.get(course,3),start,end,about,l)
with fiona.open(source/'flanders.TAB') as table:
    turn=pyproj.Transformer.from_crs(table.crs or 31370,4326,always_xy=True)
    for f in table:
        for l in parts(shape(f['geometry']),'LineString'):
            road('r',2,1,-20,500,card('',['Found by archaeologists','Archäologisch nachgewiesen'],5),LineString(zip(*turn.transform(*zip(*l.coords)))))

# Post roads as listed in seven years: straight lines between the post houses.
base=sqlite3.connect(source/'post.gpkg')
YEARS=[1632,1708,1733,1758,1783,1810,1833]
stretches=collections.defaultdict(list)
lambert=pyproj.Transformer.from_crs(2154,4326,always_xy=True)
for i,y in enumerate(YEARS):
    column=[r[1] for r in base.execute(f'pragma table_info(roads_{y})')]
    where=next(c for c in column if c.lower() in ('geom','geometry'))
    for (blob,) in base.execute(f'select {where} from roads_{y}'):
        if not blob:continue
        line=shapely.force_2d(shapely.from_wkb(blob[8+[0,32,48,48,64][blob[3]>>1&7]:]))
        for l in parts(line,'LineString'):
            ends=[tuple(np.round(lambert.transform(*p),3)) for p in (l.coords[0],l.coords[-1])]
            if ends[0]!=ends[1]:stretches[tuple(sorted(ends))].append(i)
for ends,listed in stretches.items():
    listed=sorted(set(listed))
    while listed:
        k=1
        while k<len(listed) and listed[k]==listed[0]+k:k+=1
        a,b=listed[0],listed[k-1]
        road('c',1,3,YEARS[a],YEARS[b+1]-1 if b+1<len(YEARS) else 1860,card(['Post road','Poststraße'],['Straight line between two post houses','Gerade Linie zwischen zwei Poststationen'],4),LineString(ends))
        listed=listed[k:]

# The roads written up by hand. Between stops the line follows the network where that leads there.
def network(period):
    lines=[r[6] for r in roads if r[0]==period and r[2]<4 and r[1]<3]
    ends=np.round([p for l in lines for p in (l.coords[0],l.coords[-1])],4)
    nodes,index=np.unique(ends,axis=0,return_inverse=True)
    index=index.reshape(-1,2)
    long=np.array([metres(np.array(l.coords)) for l in lines])
    # Between two nodes the shortest line counts.
    order=np.lexsort((long,index.max(1),index.min(1)));pair=np.sort(index,1)[order]
    keep=order[np.r_[True,(np.diff(pair,axis=0)!=0).any(1)]]
    a,b=index[keep].T
    graph=coo_matrix((np.r_[long[keep],long[keep]]+1,(np.r_[a,b],np.r_[b,a])),shape=(len(nodes),)*2).tocsr()
    return nodes,graph,{tuple(sorted(index[k])):lines[k] for k in keep}
def metres(c):return np.hypot((c[1:,0]-c[:-1,0])*np.cos(np.radians(c[1:,1])),c[1:,1]-c[:-1,1]).sum()*111195
nets={}
def follow(period,a,b):
    nodes,graph,lines=nets.setdefault(period,None) or nets.__setitem__(period,network(period)) or nets[period]
    away=lambda p:np.hypot((nodes[:,0]-p[0])*np.cos(np.radians(p[1])),nodes[:,1]-p[1])
    i,j=(int(away(p).argmin()) for p in (a,b))
    if i==j or away(a)[i]>.12 or away(b)[j]>.12:return None
    far,back=dijkstra(graph,indices=i,return_predecessors=True)
    if far[j]>1.45*metres(np.array([a,b])):return None
    way=[]
    while j!=i:way.append(lines[tuple(sorted((back[j],j)))]);j=back[j]
    return way
def stop(text):
    name,at=text.strip().rsplit(' ',1);x,y=at.split(',')
    return name,(-float(x[:-1]) if x.endswith('W') else float(x),float(y))
both=lambda text:[t.strip() for t in text.split('|')] if '|' in text else [text]*2
named_roads,marks,drawn=[],[],collections.Counter()
for block in re.split(r'^= ',(root/'data/roads.txt').read_text(),flags=re.M)[1:]:
    title,*rows=[l for l in block.splitlines() if l.strip() and not l.startswith('#')]
    has=dict(r.split(' ',1) for r in rows)
    period,first,last=has['period'].split()
    link,who=both(has['source'])
    words=[has[k] and both(has[k]) for k in ('fact','surface','state') if k in has]
    if 'at' in has:
        name,(x,y)=stop(has['at']);marks.append([period,int(first),int(last),*both(title),words,who,link,round(x*1000),round(y*1000)]);continue
    stops=[stop(s) for s in has['via'].split(';')]
    lines=[]
    for (_,a),(_,b) in zip(stops,stops[1:]):
        way='along' in has and follow(has['along'],a,b)
        if way:lines+=[(2,l) for l in way];drawn['along']+=1
        else:lines.append((3,LineString([a,b])));drawn['straight']+=1
    out=[]
    for course in 2,3:
        one=linemerge([l for c,l in lines if c==course]) if any(c==course for c,_ in lines) else None
        if one:out+=[[course]+pack(l.simplify(.004).coords,1000) for l in parts(one,'LineString')]
    named_roads.append([period,int(first),int(last),*both(title),words,who,link,[s for s,_ in stops],out])
print(len(named_roads),'named roads,',len(marks),'places,',dict(drawn))

out=root/'public/roads'
out.mkdir(exist_ok=True)
# scripts/roads_east.py writes east.json.
for old in out.glob('*.json'):
    if old.name!='east.json':old.unlink()
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
def table(rows):
    """Each text once, in the order of first use."""
    number={}
    for r in rows:number.setdefault(r[5],len(number))
    return [json.loads(a) for a in number],number
def merged(rows,tolerance,unit,least=0):
    groups=collections.defaultdict(list)
    for r in rows:groups[r[:6]].append(r[6])
    lines=[(k,l) for k,g in groups.items() for l in parts(linemerge(g) if len(g)>1 else g[0],'LineString') if l.length>=least]
    # The main roads last, so that they lie on top.
    lines.sort(key=lambda r:(-r[0][1],-r[0][2],r[0][0],r[0][3]))
    about,number=table([k for k,_ in lines])
    return {'about':about,'roads':[[*k[:5],number[k[5]],*pack(l.simplify(tolerance).coords,unit)] for k,l in lines]}
def plain(r):
    """From afar a road keeps only its name and source, and one line for a period."""
    name,_,by,_=json.loads(r[5])
    return (*r[:5],card(name,'',by),r[6])
def overview(cells):save('map.json',{'sources':SOURCES,'cells':cells,'named':named_roads,'marks':marks,**merged([plain(r) for r in roads if r[1]<2],.02,1000,.05)})
cells=collections.defaultdict(list)
for r in roads:
    west,south,east,north=r[6].bounds
    for x in range(int(west//10)*10,int(east//10)*10+1,10):
        for y in range(int(south//10)*10,int(north//10)*10+1,10):
            inside=west>=x and east<=x+10 and south>=y and north<=y+10
            for l in [r[6]] if inside else parts(r[6].intersection(box(x,y,x+10,y+10)),'LineString'):
                if l.length:cells[x,y].append((*r[:6],l))
overview(sorted(cells))
for (x,y),rows in sorted(cells.items()):save(f'{x}_{y}.json',merged(rows,.0007,10000))

# What is left of roads and trackways, from the registers of England and Ireland.
ROADS={'ROAD','TRACKWAY','HOLLOW WAY','MILITARY ROAD','DROVE ROAD','PACKHORSE ROAD','TOLL ROAD','CAUSEWAY','RIDGEWAY'}
BESIDE=ROADS|{'DITCH','BANK (EARTHWORK)','ROAD TRANSPORT SITE','ROADSIDE DITCH'}
SPANS={'NEOLITHIC':(-4000,-2200),'BRONZE AGE':(-2200,-800),'IRON AGE':(-800,43),'PREHISTORIC':(-4000,43),'LATER PREHISTORIC':(-1500,43),'EARLY PREHISTORIC':(-4000,-1500),
    'ROMAN':(43,410),'EARLY MEDIEVAL':(410,1066),'MEDIEVAL':(1066,1540),'POST MEDIEVAL':(1540,1900)}
kinds,rows=[],[]
def kind(*names):
    if list(names) not in kinds:kinds.append(list(names))
    return kinds.index(list(names))
TYPES={'HOLLOW WAY':('Hollow way','Hohlweg'),'TRACKWAY':('Trackway','Wegspur'),'ROAD':('Road','Straße'),'MILITARY ROAD':('Military road','Militärstraße'),
    'DROVE ROAD':('Drove road','Triftweg'),'PACKHORSE ROAD':('Packhorse road','Saumweg'),'TOLL ROAD':('Toll road','Mautstraße'),'CAUSEWAY':('Causeway','Damm'),'RIDGEWAY':('Ridgeway','Höhenweg')}
def rings(g):return unary_union([shapely.make_valid(shapely.Polygon(r)) for r in g.get('rings',[]) if len(r)>3])
def axis(area):
    """The long way through a narrow area, or its middle."""
    frame=area.minimum_rotated_rectangle
    if frame.geom_type=='Polygon':
        c=np.array(frame.exterior.coords);k=np.cos(np.radians(c[0,1]));side=[np.hypot((c[i+1,0]-c[i,0])*k,c[i+1,1]-c[i,1]) for i in (0,1)]
        i=int(side[1]>side[0])
        if side[i]>4*side[1-i] and side[i]*111195>40:
            a,b=(c[i]+c[(i+3)%4])/2,(c[i+1]+c[i+2])/2
            return [*a,*b]
    return [*area.representative_point().coords[0]]
def remain(which,state,first,last,where,name,link):
    n=[round(v*1e5) for v in where]
    rows.append([which,state,first,last,name,link,n[0],n[1],*(n[i]-n[i-2] for i in range(2,len(n)))])
features=lambda name:[(f['attributes'],f['geometry']) for f in (lambda d:d if isinstance(d,list) else d['features'])(json.load(open(source/name))) if f.get('geometry')]
seen=set()
for a,g in features('aim.json'):
    types=[t.strip() for t in re.split(r'[\\/]',a['MONUMENT_TYPE'] or '')]
    spans=[SPANS[p.strip()] for p in re.split(r'[\\/]',a['PERIOD'] or '') if p.strip() in SPANS]
    unsure='UNCERTAIN' in (a['PERIOD'] or '') or not a['PERIOD']
    if not set(types)<=BESIDE or not set(types)&ROADS or not spans and not unsure:continue
    marks_=a['EVIDENCE_1'] or ''
    state=0 if re.search(r'(?<!LEVELLED )EARTHWORK|STRUCTURE',marks_) and 'DEMOLISHED' not in marks_ else 1
    area=rings(g)
    if area.is_empty:continue
    where=axis(area);key=(a['HE_UID'],*[round(v,3) for v in where[:2]])
    if key in seen:continue
    seen.add(key)
    main=next(t for t in ('HOLLOW WAY','MILITARY ROAD','DROVE ROAD','PACKHORSE ROAD','TOLL ROAD','CAUSEWAY','RIDGEWAY','ROAD','TRACKWAY') if t in types)
    remain(kind(*TYPES[main],'h'),state,min(s[0] for s in spans) if spans else 0,max(s[1] for s in spans) if spans else 0,where,'',int(re.sub(r'\D','',a['HE_UID'] or '') or 0))
wanted=re.compile(r'roman road|hollow ?way|trackway|drove ?road|packhorse (road|track|way)|causeway|stane street|stanegate|dere street|ermine street|watling street|fosse way|akeman street|military road|maiden way',re.I)
for a,g in features('nhle.json'):
    if not wanted.search(a['Name']) or re.search(r'causewayed|bridge',a['Name'],re.I):continue
    name=a['Name'];span=(43,410) if re.search(r'roman|street|stanegate|fosse|maiden way',name,re.I) else (1066,1900) if re.search('medieval',name,re.I) else (0,0)
    remain(kind('Scheduled monument with a road','Geschütztes Denkmal mit Straße','l'),2,*span,axis(rings(g)),name,a['ListEntry'])
IRISH={'road/trackway':('Road or trackway','Straße oder Weg'),'hollow-way':('Hollow way','Hohlweg')}
for a,g in features('ie.json'):
    what=a['MONUMENT_CLASS'].split(' - ')[-1];name=IRISH.get(what) or (('Togher, wooden trackway in a bog','Bohlenweg im Moor') if 'togher' in what and 'gravel' not in what else ('Gravel or stone road in a bog','Kies- oder Steinweg im Moor') if 'gravel' in what or 'stone' in what else ('Road','Straße'))
    note=a.get('WEB_NOTES') or ''
    # Many entries only say that the text is still to come.
    note='' if note.startswith('The Archaeological Survey of Ireland') else short(re.split(r'\n|Compiled by',note)[0],200)
    remain(kind(*name,'i'),2,0,0,[g['x'],g['y']],note,a['SMRS'])
rows.sort(key=lambda r:(r[6]//50000,r[7]//50000))
save('remains.json',{'kinds':kinds,'rows':rows})
print(collections.Counter((kinds[r[0]][0],r[1]) for r in rows))

# Sweden: old roads and systems of roads, without railways and entries that were withdrawn.
kinds,rows=[],[]
DAMAGE={'Ej skadad':3,'Ringa åverkan':4,'Åverkan':5,'Grov skada':6,'Förstörd':7}
SWEDISH={'Hålväg':('Hollow way','Hohlweg'),'Kavelbro':('Road of logs over wet ground','Knüppeldamm'),'Fägata':('Cattle path','Viehtrift'),'Kyrkväg/-stig':('Church path','Kirchweg'),
    'Landsväg':('Old highway','Alte Landstraße'),'Vägbank':('Road on a bank','Straßendamm')}
register=sqlite3.connect(source/'sweden.gpkg');metric=pyproj.Transformer.from_crs(3006,4326,always_xy=True)
wanted={u:(kind,name,damage) for u,kind,name,damage in register.execute("select uuid,lamningstyp,lamningsnamn,skadestatus from lamning where lamningstyp in ('Färdväg','Färdvägssystem') and aktualitetstatus not like 'Utgår%'")}
says=collections.defaultdict(set)
for u,value in register.execute("select lamning_uuid,varde from egenskap where typ in ('Typ','Användning')"):
    if u in wanted:says[u].add(value)
for table in ('linestring','polygon','point'):
    for u,blob in register.execute(f'select lamning_uuid,geometri from {table}'):
        if u not in wanted or 'Järnväg/banvall' in says[u]:continue
        g=shapely.from_wkb(blob[8+(0,32,48,48,64)[blob[3]>>1&7]:]);kind_,name,damage=wanted[u]
        names=next((SWEDISH[v] for v in SWEDISH if v in says[u]),('Several old roads side by side','Mehrere alte Wege nebeneinander') if kind_=='Färdvägssystem' else ('Old road','Alter Weg'))
        for l in parts(g,'LineString') if table=='linestring' else [g]:
            if table=='linestring':xy=np.array(l.simplify(8).coords)[:,:2]
            else:xy=np.array([l.representative_point().coords[0][:2]])
            where=np.column_stack(metric.transform(xy[:,0],xy[:,1])).ravel()
            remain(kind(*names,'s'),DAMAGE.get(damage,8),0,0,[*where],name or '',base64.b64encode(uuid.UUID(u).bytes,b'-_').decode()[:22])
rows.sort(key=lambda r:(r[6]//50000,r[7]//50000))
save('sweden.json',{'kinds':kinds,'rows':rows})
print(collections.Counter((kinds[r[0]][0],r[1]) for r in rows))
print(collections.Counter((r[0],r[1],r[2]) for r in roads),round(sum(metres(np.array(r[6].coords)) for r in roads if r[2]<4)/1000),'km')
