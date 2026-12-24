"""Rebuild the army routes in public/campaigns from data/campaigns/*.txt, and the names of their places
in public/stops, which load when someone opens a route.

Each file covers one war or period:

  side F | #1d4f9e | French | Franzosen
  = italy1796 | 1796-1797 | 10.4,45.2,18 | Italy 1796–97 | Italien 1796–97
  F a | Army of Italy | Italienarmee | Apr–May 1796 | April–Mai 1796 | Savona 8.48,44.31; Lodi 9.5,45.31

A campaign starts with its id, first and last year and the longitude, latitude and zoom of its view.
Each route below it gives side, kind, name and dates in English and German, and its places.
Kinds: a advance, r retreat, s by sea, l by air, j journey or trade, f front line. Years after the kind limit a route
to a part of the campaign, as in "F a 1810-1811". Years before the common era are negative.
A line "+ sevenyears/russia" shares a campaign of another file, with its sides. The view of all maps draws it once.
Sides of the same English name become one. Others can be matched: "+ sevenyears/russia | P=G" turns its P into G here.
Part of a campaign is shared with the numbers of its routes, its years, view and name here:
"+ rome/trajan:4,5,6 | R=R | 114-117 | 44,35,7 | Trajan in the east | Trajan im Osten".
A line "title | English | German" replaces the heading Campaigns above the buttons.
Routes by sea need only their stops. sealanes.py leads them around land. It needs NumPy and Shapely.
Labels along the lines have at most three words, see scripts/shorten.py and data/short-names.txt.
A line "unit | 100000" keeps points to 1/100000 of a degree, for the ground plan of a siege. Otherwise it is 1/1000.
Longitudes beyond 180 continue a route across the date line. Lines with # are comments.
"""
import json
import re
from collections import defaultdict
from pathlib import Path
from shorten import short

from sealanes import way

root = Path(__file__).resolve().parents[1]
out = root/'public/campaigns'
out.mkdir(exist_ok=True)
named = root/'public/stops'
named.mkdir(exist_ok=True)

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

files,stops = {},defaultdict(list)
for file in sorted((root/'data/campaigns').glob('*.txt')):
    sides,campaigns,title,unit = {},[],[],1000
    for number,line in enumerate(file.read_text().splitlines(),1):
        if not line.strip() or line.startswith('#'):continue
        try:
            head,*rest = [part.strip() for part in line.split('|')]
            assert all([head,*rest])
            if head=='unit':
                unit = int(rest[0])
                continue
            if head=='title':
                title = rest
                assert len(title)==2
            elif head.startswith('side '):
                colour,*name = rest
                assert re.fullmatch('#[0-9a-f]{6}',colour) and len(name)==2
                sides[head[5:]] = [colour,*name]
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
                assert side in sides and kind in 'arsljf' and len(text)==4 and campaign['years'][0]<=span[0]<=span[1]<=campaign['years'][1]
                course,names = [],[]
                for place in places.split(';'):
                    *name,at = place.split()
                    x,y = map(float,at.split(','))
                    name = spell(' '.join(name))
                    # A dash, a question mark or nothing marks a bend of the line.
                    if name and not re.search(r'^-|\?$|^(turning point|steppe)$',name) and name not in names[-1:]:names.append(name)
                    assert -90<=y<=90 and -360<=x<=360 and (not course or abs(x-course[-1][0])<180),place
                    if course and kind=='s':course += way(course[-1],(x,y))
                    course.append((x,y))
                points,last = [],(0,0)
                for x,y in course:
                    point = (round(x*unit),round(y*unit))
                    points += [point[0]-last[0],point[1]-last[1]]
                    last = point
                assert len(points)>=4
                campaign['routes'].append([side,kind,span,*text,points])
                stops[(file.stem,campaign['id'])].append(names)
        except (AssertionError,ValueError,AttributeError,IndexError) as error:
            raise SystemExit(f'{file.name}:{number}: {error or "wrong format"}\n{line}')
    files[file.stem] = dict(sides=sides,campaigns=campaigns,**(dict(title=title) if title else {}),**(dict(unit=unit) if unit!=1000 else {}))

# Which routes of the other campaign a shared one has, by its list of routes.
parts = {}
def share(name,match,sides,line,own):
    """A copy of a campaign of another file, or of some of its routes."""
    stem,_,ident = name.partition('/')
    found = [c for c in files.get(stem,{}).get('campaigns',[]) if c.get('id')==ident]
    if not found or not set(match.values())<=set(sides):raise SystemExit(f'{line}: no such campaign or side')
    routes = []
    for n,(side,*rest) in enumerate(found[0]['routes']):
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
        found = [{**found[0],'years':own['years'],'view':own['view'],'name':own['name']}]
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
