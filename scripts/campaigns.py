"""Rebuild the army routes in public/campaigns from data/campaigns/*.txt, and the names of their places
in public/stops, which load when someone opens a route.

Each file covers one war or period:

  side F | #1d4f9e | French | Franzosen
  = italy1796 | 1796-1797 | 10.4,45.2,18 | Italy 1796–97 | Italien 1796–97
  F a | Army of Italy | Italienarmee | Apr–May 1796 | April–Mai 1796 | Savona 8.48,44.31; Lodi 9.5,45.31

A campaign starts with its id, first and last year and the longitude, latitude and zoom of its view.
Each route below it gives side, kind, name and dates in English and German, and its places.
Kinds: a advance, r retreat, s by sea, l by air, j journey or trade, d deportation, f front line. Years after the kind limit a route
to a part of the campaign, as in "F a 1810-1811". Years before the common era are negative.
A line "+ sevenyears/russia" shares a campaign of another file, with its sides. The view of all maps draws it once.
Sides of the same English name become one. Others can be matched: "+ sevenyears/russia | P=G" turns its P into G here.
Part of a campaign is shared with the numbers of its routes, its years, view and name here:
"+ rome/trajan:4,5,6 | R=R | 114-117 | 44,35,7 | Trajan in the east | Trajan im Osten".
A line "again" below a campaign tells that another file has the same war in detail, so the view of all maps leaves it out.
A line "title | English | German" replaces the heading Campaigns above the buttons.
Routes by sea need only their stops. sealanes.py leads them around land and moves places inland
to their harbour. It needs NumPy and Shapely. data/waterways.txt lists the rivers and canals that ships may use.
Labels along the lines have at most three words, see scripts/shorten.py and data/short-names.txt.
A line "told | English | German" says that these routes come from stories. They get a line style and the words on their card.
A line "unit | 100000" keeps points to 1/100000 of a degree, for the ground plan of a siege. Otherwise it is 1/1000.
A place may end with a time, "Lodi 9.5,45.31 @1796-05-10T09:00". A campaign with times plays by day and hour, see
src/voyages.js. The ship moves evenly between two times, places without one lie on its way, and the same place twice
lets it wait. An x after the last time marks it as lost there. Lines below the campaign add its moments, with a view
of their own or without, and may name the clock:
! 1941-05-24T06:00 -31.8,63.3,45 | Hood blows up | Die Hood explodiert | A sentence. | Ein Satz.
clock | Ship's time | Bordzeit
A sixth field links a moment to its scene in 3D: | #bismarck-3d?phase=3
A line "squadrons" makes a campaign one of whole squadrons that plays by the day without the hour. Its lines show only when it is chosen,
otherwise src/squadrons.js draws each squadron where it lay longest. A line below a route lists its ships with their guns, and
before them the number of ships of the line if the sources name only some:
ships 23 | Namur 90, Royal William 84
"squadrons | played" draws them only when someone chooses or plays the campaign, not on the map at rest.
"squadrons | played | hours" shows the hour as well, for a campaign of a few days.
A ship whose guns do not tell her class, such as a galleon or one of steel, names her picture in src/shipSprites.js instead: Mikasa =mikasa
A ship of the same name and navy in the register, known there at most 25 years before, gets a link to its page.
A dash stands for the name of a ship that is not known: - =galleon
A star keeps the link away where the register only knows an earlier ship of that name: Alexandre *80
The times go to public/days, which loads when someone plays the campaign.
Longitudes beyond 180 continue a route across the date line. Lines with # are comments.
"""
import json
import re
from calendar import timegm
from collections import defaultdict
from pathlib import Path
from time import strptime
from shorten import short

from sealanes import leads

root = Path(__file__).resolve().parents[1]
out = root/'public/campaigns'
out.mkdir(exist_ok=True)
named = root/'public/stops'
named.mkdir(exist_ok=True)
timed = root/'public/days'
timed.mkdir(exist_ok=True)

spelled = {'IleAVache':'Île-à-Vache','CastelodeVide':'Castelo de Vide','BarLeDuc':'Bar-le-Duc','VitryLeFrancois':'Vitry-le-François'}
def spell(name):
    """Names written as one word, such as FortStDavid."""
    if name in spelled:return spelled[name]
    if ' ' in name or re.match('Mc|LaFayette|o[A-Z]',name):return name
    name = re.sub('(?<=[a-zà-ÿ])(?=[A-ZÀ-Þ])',' ',name)
    return re.sub('(?<= )(Of|De|Del|Di)(?= )',lambda m:m[0].lower(),name)

def years(text):
    first,last = re.fullmatch(r'(-?\d+)(?:-(-?\d+))?',text).groups()
    first,last = int(first),int(last or first)
    assert first and last and first<=last,text
    return [first,last]

minutes = lambda text:timegm(strptime(text,'%Y-%m-%dT%H:%M'))//60

def places_of(text):
    """The name, point and time of each place of a route."""
    for place in text.split(';'):
        place,_,when = place.partition('@')
        *name,at = place.split()
        x,y = map(float,at.split(','))
        yield spell(' '.join(name)),(x,y),when

# The routes at sea around land, by their stops.
sailed = {tuple(at for _,at,_ in places_of(parts[5])) for file in (root/'data/campaigns').glob('*.txt') for parts in (line.split('|') for line in file.read_text().splitlines() if re.match(r'[^#=!+ ]\S* s[ |]',line))}
sailed = leads(sorted(sailed))

# The ships of the register, by name and country, as their year, guns and id.
register = defaultdict(list)
for s in json.loads((root/'public/ships/index.json').read_text()):register[s['n'][0],s['c']].append((s['y'],s.get('g'),s['id'],s.get('z')))
navies = {'Britain and allies':'britain','British and allies':'britain','British, Dutch and their allies':'britain','British, Portuguese and Spanish':'britain','Entente and Allies':'britain','England, Parliament and government':'england',
    'France':'france','French':'france','French Republic':'france','French and allies':'france','Spain':'spain','Spanish':'spain','Spanish fleet':'spain','Spanish Armada':'spain',
    'Russia':'russia','Japan and China':'japan','Japan':'japan','Central Powers':'germany','Western Allies':'usa','U-boats':'germany','Their opponents':'britain'}
def page_of(name,navy,guns,span):
    """The id of a ship in the register, the one nearest in time of those with this name."""
    fit = [(abs(y-span[0]),ident) for y,its,ident,end in register[name,navy] if span[0]-25<=y<=span[1] and not (end and end<span[0]) and not (guns and its and abs(guns-its)>10)]
    return min(fit)[1] if fit else None

files,stops = {},defaultdict(list)
for file in sorted((root/'data/campaigns').glob('*.txt')):
    sides,campaigns,title,told,unit,days = {},[],[],[],1000,defaultdict(lambda:dict(routes={},moments=[]))
    for number,line in enumerate(file.read_text().splitlines(),1):
        if not line.strip() or line.startswith('#'):continue
        try:
            head,*rest = [part.strip() for part in line.split('|')]
            assert all([head,*rest])
            if head=='again':
                campaigns[-1]['again'] = True
                continue
            if head=='unit':
                unit = int(rest[0])
                continue
            if head=='told':
                told = rest
                assert len(told)==2
            elif head=='title':
                title = rest
                assert len(title)==2
            elif head.startswith('side '):
                colour,*name = rest
                assert re.fullmatch('#[0-9a-f]{6}',colour) and len(name)==2
                sides[head[5:]] = [colour,*name]
            elif head=='squadrons':
                assert rest in ([],['played'],['played','hours'])
                campaigns[-1]['squadrons'] = rest[0] if rest else True
                days[campaigns[-1]['id']].update(**({} if 'hours' in rest else {'byDay':True}),ships={})
            elif re.fullmatch(r'ships( \d+)?',head):
                campaign,crew = campaigns[-1],[]
                navy = navies.get(sides[campaign['routes'][-1][0]][1])
                for ship in rest[0].split(', ') if rest else []:
                    name,sign,guns = re.fullmatch(r'(.+) ([=*]?)(\w+)',ship).groups()
                    guns = guns if sign=='=' else int(guns)
                    known = page_of(name,navy,None if sign=='=' else guns,campaign['years']) if sign!='*' else None
                    crew.append(['' if name=='-' else name,guns,*([known] if known else [])])
                days[campaign['id']]['ships'][len(campaign['routes'])-1] = [int(head[6:] or 0),crew]
            elif head=='clock':
                days[campaigns[-1]['id']]['clock'] = rest
                assert len(rest)==2
            elif head.startswith('! '):
                when,*view = head[2:].split()
                view = [float(v) for v in view[0].split(',')] if view else None
                moments = days[campaigns[-1]['id']]['moments']
                scene = [rest.pop()] if len(rest)==5 and rest[4].startswith('#') else []
                assert len(rest)==4 and (not view or len(view)==3) and (not moments or moments[-1][0]<=minutes(when))
                moments.append([minutes(when),*rest,view,*scene])
            elif head.startswith('+ '):
                name,_,part = head[2:].partition(':')
                own = None
                if part:
                    *rest,when,view,english,german = rest
                    own = dict(part=[int(n)-1 for n in part.split(',')],years=years(when),view=[float(v) for v in view.split(',')],name=[english,german])
                match = dict(pair.split('=') for pair in ' '.join(rest).split())
                campaigns.append(dict(shared=name,match=match,own=own,line=f'{file.name}:{number}'))
            elif head.startswith('= '):
                when,view,*name = rest
                view = [float(v) for v in view.split(',')]
                assert len(name)==2 and len(view)==3 and head[2:] not in [c.get('id') for c in campaigns]
                campaigns.append(dict(id=head[2:],years=years(when),view=view,name=name,routes=[]))
            else:
                side,kind,*limit = head.split()
                *text,places = rest
                campaign = campaigns[-1]
                span = years(limit[0]) if limit else campaign['years']
                assert side in sides and kind in 'arsljdf' and len(text)==4 and campaign['years'][0]<=span[0]<=span[1]<=campaign['years'][1]
                course,names,times,lost = [],[],[],False
                for name,(x,y),when in places_of(places):
                    # A dash, a question mark or nothing marks a bend of the line.
                    if name and not re.search(r'^-|\?$|^(turning point|steppe)$',name) and name not in names[-1:]:names.append(name)
                    assert -90<=y<=90 and -360<=x<=360 and (not course or abs(x-course[-1][0])<180),name
                    course.append((x,y))
                    if when:
                        assert not lost and (not times or times[-1][1]<=minutes(when.strip('x '))),name
                        lost = when.strip().endswith('x')
                        times.append([len(course)-1,minutes(when.strip('x '))])
                if kind=='s':
                    course,spots = sailed[tuple(course)]
                    times = [[spots[n],when] for n,when in times]
                points,last = [],(0,0)
                for x,y in course:
                    point = (round(x*unit),round(y*unit))
                    points += [point[0]-last[0],point[1]-last[1]]
                    last = point
                assert len(points)>=4
                campaign['routes'].append([side,kind,span,*text,points])
                stops[(file.stem,campaign['id'])].append(names)
                if times:
                    assert len(times)>1 and times[0][0]==0 and times[-1][0]==len(course)-1
                    days[campaign['id']]['routes'][len(campaign['routes'])-1] = [times,lost]
        except (AssertionError,ValueError,AttributeError,IndexError) as error:
            raise SystemExit(f'{file.name}:{number}: {error or "wrong format"}\n{line}')
    if days:
        for ident,entry in days.items():
            assert entry['routes'] and entry['moments'],f'{file.name}: {ident} needs times and moments'
            # Where to find the times. Shared campaigns keep this address.
            next(c for c in campaigns if c.get('id')==ident)['days'] = [file.stem,ident]
        (timed/(file.stem+'.json')).write_text(json.dumps(days,ensure_ascii=False,separators=(',',':'))+'\n')
    files[file.stem] = dict(sides=sides,campaigns=campaigns,**(dict(title=title) if title else {}),**(dict(told=told) if told else {}),**(dict(unit=unit) if unit!=1000 else {}))

# Which routes of the other campaign a shared one has, by its list of routes.
parts = {}
def rescaled(points,scale):
    out,x,y,last = [],0,0,(0,0)
    for i in range(0,len(points),2):
        x,y = x+points[i],y+points[i+1]
        point = (round(x*scale),round(y*scale))
        out += [point[0]-last[0],point[1]-last[1]]
        last = point
    return out
def share(name,match,sides,line,own):
    """A copy of a campaign of another file, or of some of its routes."""
    stem,_,ident = name.partition('/')
    found = [c for c in files.get(stem,{}).get('campaigns',[]) if c.get('id')==ident]
    if not found or not set(match.values())<=set(sides):raise SystemExit(f'{line}: no such campaign or side')
    routes = []
    # Files with finer points than this one: the points are rounded to its unit.
    scale = files[line.split('.')[0]].get('unit',1000)/files[stem].get('unit',1000)
    for n,(side,*rest) in enumerate(found[0]['routes']):
        if scale!=1:rest[-1] = rescaled(rest[-1],scale)
        if own and n not in own['part']:continue
        colour,*names = files[stem]['sides'][side]
        same = match.get(side) or next((key for key,(_,english,_) in sides.items() if english==names[0]),None)
        if not same:sides[same := f'{stem}-{side}'] = [colour,*names]
        if own:
            # The years of a route stay within those of its campaign.
            first,last = rest[1]
            rest[1] = [max(first,own['years'][0]),min(last,own['years'][1])]
            if rest[1][0]>rest[1][1]:raise SystemExit(f'{line}: route {n+1} lies outside these years')
        routes.append([same,*rest])
    if own:
        if len(routes)!=len(own['part']):raise SystemExit(f'{line}: no such route')
        parts[id(routes)] = own['part']
        found = [{**{k:v for k,v in found[0].items() if k!='days'},'years':own['years'],'view':own['view'],'name':own['name']}]
    return {**found[0],'id':f'{stem}-{ident}','shared':True,'routes':routes}

for stem,data in files.items():
    if any('line' in c for c in data['campaigns']):
        data['campaigns'] = sorted([share(c['shared'],c['match'],data['sides'],c['line'],c['own']) if 'line' in c else c for c in data['campaigns']],key=lambda c:c['years'][0])
    campaigns = data['campaigns']
    # Names of routes that are too long for a label along the line.
    labels = {r[3]:short(r[3],r[4]) for c in campaigns for r in c['routes']}
    data['short'] = {name:words for name,words in sorted(labels.items()) if words!=[name,name]}
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/(stem+'.json')).write_text(text)
    origin = lambda c:tuple(c['id'].split('-',1)) if c.get('shared') else (stem,c['id'])
    def names_of(c):
        found = stops[origin(c)]
        return [found[n] for n in parts[id(c['routes'])]] if id(c['routes']) in parts else found
    (named/(stem+'.json')).write_text(json.dumps({c['id']:names_of(c) for c in campaigns},ensure_ascii=False,separators=(',',':'))+'\n')
    print(stem,len(campaigns),'campaigns,',sum(len(c['routes']) for c in campaigns),'routes,',len(text)//1024+1,'KB')
