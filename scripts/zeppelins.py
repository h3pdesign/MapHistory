#!/usr/bin/env python3
"""Builds from data/zeppelins.txt: public/zeppelins/zeppelins.json for the section #zeppelins and the routes of the history
globe in data/campaigns/zeppelins.txt. Builds public/zeppelins/map.json from data/zeppelin-places.txt. Afterwards run campaigns.py and
history.py. The list of every Zeppelin comes from data/zeppelin-fleet.txt. The pictures in public/zeppelins/photos are cut by hand from the sources that docs/zeppelins.md names."""
import json
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
FROM='data/zeppelins.txt'

def read():
    ships,flights,people,item=[],[],[],None
    for number,line in enumerate((ROOT/FROM).read_text().splitlines(),1):
        if not line.strip() or line[0]=='#': continue
        kind,rest=line[0],line[2:].split('|')
        try:
            picture=lambda s:{} if s=='-' else {'pic':[s.split(' ',1)[0],s.split(' ',1)[1]]}
            if kind=='=':
                key,no,group,en,de,first,end,length,wide,gas,engines,motoren,speed,crew,leute,pic,source,url=rest
                group,*land=group.split()
                item={'id':key,'no':no,'g':group,**({'c':land[0]} if land else {}),'n':[en,de],'a':first,'z':end,'size':[float(length),float(wide),int(gas)],'engines':[engines,motoren],'v':int(speed),'people':[crew,leute],**picture(pic),'src':[source,url],'life':[]}
                ships.append(item)
            elif kind=='>':
                key,ship,en,de,years,km,pic,source,url=rest
                key,*more=key.split()
                assert any(s['id']==ship for s in ships),ship
                item={'id':key,'ship':ship,'n':[en,de],'y':years,'km':int(km),**picture(pic),'src':[source,url],'way':[]}
                for m in more: item[m]=1
                flights.append(item)
            elif kind=='@':
                key,en,de,years,jahre,pic,source,url=rest
                item={'id':key,'n':[en,de],'y':[years,jahre],**picture(pic),'src':[source,url],'life':[]}
                people.append(item)
            elif kind=='s': assert len(rest)==2; item.setdefault('more',[]).append(rest)
            elif kind in 'tp': assert len(rest)==2; item[kind]=rest
            elif kind=='e': assert len(rest)==3; item['life'].append(rest)
            elif kind=='.':
                lon,lat,name=re.fullmatch(r'(-?[\d.]+) (-?[\d.]+)(?: (.+))?',rest[0]).groups()
                stop=[float(lon),float(lat)]
                if name: stop+=[name.split('~')[0],name.split('~')[-1]]
                if len(rest)>1:
                    assert len(rest)==4 and re.fullmatch(r'\d{4}(-\d\d(-\d\d( \d\d:\d\d)?)?)?',rest[1]),rest[1]
                    stop+=rest[1:]
                item['way'].append(stop)
            elif kind=='m':
                how,*notes=rest; form,*more=how.split(); stop=item['way'][-1]
                assert form in ('hangar','lake','low','guyed','short','crew','water','fire') and len(stop)==7 and len(notes)==(0 if form=='fire' else 2)
                stop.append({'k':form,**({'high':1} if more==['high'] else {'h':float(more[0])} if more else {}),**({'t':notes} if notes else {})})
            else: raise ValueError('unknown line')
        except Exception as error: raise SystemExit(f'{FROM}, line {number}: {error!r}')
    return ships,flights,people

def fleet():
    rows=[]
    for number,line in enumerate((ROOT/'data/zeppelin-fleet.txt').read_text().splitlines(),1):
        if not line or line[0]=='#': continue
        row=line.split('|'); assert len(row)==7 and all(row[i] for i in (0,1,2,3,5,6)) and row[2][:4]<=row[3][:4],f'data/zeppelin-fleet.txt, line {number}'
        rows.append([int(row[0]),*row[1:]])
    return rows

# The campaigns of the history globe: id, view, names, flights. Those marked "again" are shown in the view of all maps by the First
# World War or by the expedition of the same flight.
CAMPAIGNS=[
    ('pioneers','11,48.5,14','First long flights 1908–1913','Erste große Fahrten 1908–1913',['echterdingen1908','vienna1913'],False),
    ('raids','4,52.6,14','Raids on Britain 1915–1918','Angriffe auf Großbritannien 1915–1918',['yarmouth1915','london1915','mathy1915','strasser1918'],True),
    ('africa','27,30,5','To Africa 1917','Nach Afrika 1917',['africa1917'],True),
    ('berlin','11,50,14','Friedrichshafen to Berlin 1919','Friedrichshafen–Berlin 1919',['berlin1919'],False),
    ('r34','-38,50,3','R 34 to America 1919','R 34 nach Amerika 1919',['atlantic1919'],False),
    ('ocean','-35,40,2.4','Across the Atlantic 1924–1937','Über den Atlantik 1924–1937',['america1924','america1928','hindenburg1937'],True),
    ('graf','20,40,1.4','Voyages of the Graf Zeppelin','Reisen des Graf Zeppelin',['orient1929','world1929','brazil1930','arctic1931'],True),
    ('pole','-170,80,3','Over the North Pole 1926','Über den Nordpol 1926',['pole1926'],True),
    ('chicago','-40,20,1.6','To Chicago 1933','Nach Chicago 1933',['chicago1933'],False),
    ('radar','3,54.5,9','The last voyage 1939','Die letzte Reise 1939',['radar1939'],False),
]
MONTHS=['Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(),'Jan. Feb. März April Mai Juni Juli Aug. Sept. Okt. Nov. Dez.'.split()]
def dates(way):
    """The first and last day of a flight in both languages, such as 21–25 Nov 1917."""
    days=[s[4][:10].split('-') for s in way if len(s)>4 and len(s[4])>=10]
    (y,m,a),(_,n,b)=days[0],days[-1]
    en,de=MONTHS; m,n,a,b=int(m)-1,int(n)-1,int(a),int(b)
    if (m,a)==(n,b): return f'{a} {en[m]} {y}',f'{a}. {de[m]} {y}'
    if m==n: return f'{a}–{b} {en[m]} {y}',f'{a}.–{b}. {de[m]} {y}'
    return f'{a} {en[m]} – {b} {en[n]} {y}',f'{a}. {de[m]} – {b}. {de[n]} {y}'

def routes(flights):
    byid={f['id']:f for f in flights}
    out=[f'# Written by scripts/zeppelins.py from {FROM}. Change the flights there.','side Z | #1c5a9e | Airships | Luftschiffe','side W | #a8322d | Raids and war flights | Angriffe und Kriegsfahrten','title | Flights | Fahrten','']
    for key,view,en,de,members,again in CAMPAIGNS:
        chosen=[byid[m] for m in members]; years=[int(f['y']) for f in chosen]
        out.append(f"= zeppelins-{key} | {min(years)}-{max(years)} | {view} | {en} | {de}")
        if again: out.append('again')
        for f in chosen:
            points,last=[],None
            for s in f['way']:
                lon,lat=s[:2]
                if points and s[:2]==before: continue
                before=s[:2]
                # Beyond the date line the longitudes go on.
                while last is not None and lon-last>180: lon-=360
                while last is not None and lon-last<-180: lon+=360
                last=lon
                points.append((s[2]+' ' if len(s)>2 else '',lon,lat))
            # campaigns.py takes longitudes up to 360.
            back=360 if any(lon>360 for _,lon,_ in points) else 0
            places=[f"{name}{round(lon-back,3):g},{lat:g}" for name,lon,lat in points]
            side='W' if f.get('war') or f['id']=='africa1917' else 'Z'
            out.append(' | '.join([f"{side} l {f['y']}",*f['n'],*dates(f['way']),'; '.join(places)]))
        out.append('')
    (ROOT/'data/campaigns/zeppelins.txt').write_text('\n'.join(out))

KINDS={'S':('Airship base','Luftschiffhafen'),'W':('Place where an airship was lost','Ort, an dem ein Luftschiff verloren ging'),'M':('Museum or flights today','Museum oder Fahrten heute'),'T':('Mooring mast for airships','Ankermast für Luftschiffe')}
def places():
    """The places in the form of src/islandMap.js."""
    sites=[]
    for number,line in enumerate((ROOT/'data/zeppelin-places.txt').read_text().splitlines(),1):
        if not line or line[0]=='#': continue
        try:
            head,en,de,text,german,sources=line.split('|'); what,first,last,at=head.split(' ')
            since,until=int(first),2100 if last=='-' else int(last); lon,lat=map(float,at.lstrip('~').split(','))
            if at[0]=='~': text+=' The place is approximate.'; german+=' Der Ort ist ungefähr.'
            dates=[['d',since,9,0,'']] if what[0]=='W' else [['o',since,until,0,'']] if last!='-' else []
            sites.append([list(KINDS).index(what[0]),int(what[1]),since,until,dates,lon,lat,[en,de],[text,german],sources.split(' ')])
        except Exception as error: raise SystemExit(f'data/zeppelin-places.txt, line {number}: {error!r}')
    sites.sort(key=lambda s:s[1])
    (ROOT/'public/zeppelins/map.json').write_text(json.dumps({'kinds':[[k,*n] for k,n in KINDS.items()],'coast':[],'sites':sites},ensure_ascii=False,separators=(',',':'))+'\n')
    return len(sites)

if __name__=='__main__':
    ships,flights,people=read()
    folder=ROOT/'public/zeppelins'; folder.mkdir(exist_ok=True)
    for item in [*ships,*flights,*people]:
        if 'pic' in item: assert (folder/'photos'/(item['pic'][0]+'.webp')).exists(),item['pic'][0]
    (folder/'zeppelins.json').write_text(json.dumps({'ships':ships,'fleet':fleet(),'flights':flights,'people':people},ensure_ascii=False,separators=(',',':')))
    routes(flights)
    print(len(ships),'airships,',len(flights),'flights,',len(people),'people,',places(),'places')
