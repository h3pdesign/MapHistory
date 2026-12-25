#!/usr/bin/env python3
"""Build public/swedishwars/map.json and detail.json: the provinces of the wars between Denmark and Sweden. Needs shapely.

Usage: python3 scripts/swedishwars.py, then python3 scripts/fronts.py - swedishwars

Denmark, Norway and Sweden are the units of public/denmark, see scripts/denmark.py. The Holy Roman Empire is that of 1648 to 1679 in
public/germany, see scripts/germany.py, so that its border lies on the line of src/empireBorder.js. The land beyond comes from the map
of 1700 in public/northern, see scripts/northern.py. Neighbours from two of these maps meet in the middle of the gap between them. The Swedish lands south and east of the Baltic changed hands as whole provinces, so
their borders of 1700 serve for the years from 1563 too. data/fronts/swedishwars.txt tells who held which land, src/worldWarMap.js
draws it.
"""
import json
from itertools import accumulate
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box
from shapely.ops import polygonize,unary_union

root = Path(__file__).resolve().parents[1]
# English and German name, longitude and latitude of the name.
STATES = [
    ('Jutland','Jütland',9.2,56.3),('Funen','Fünen',10.42,55.24),('Zealand','Seeland',11.85,55.5),('Lolland and Falster','Lolland und Falster',11.5,54.77),
    ('Schleswig','Schleswig',9.25,54.85),('Holstein','Holstein',9.9,54.05),('Bornholm','Bornholm',14.92,55.13),
    ('Scania','Schonen',13.6,55.85),('Blekinge','Blekinge',15.1,56.28),('Halland','Halland',12.75,56.95),('Bohuslän','Bohuslän',11.75,58.45),
    ('Gotland','Gotland',18.5,57.45),('Ösel','Ösel',22.5,58.4),('Trondheim','Drontheim',11.1,63.7),('Jämtland','Jämtland',14.4,63.3),
    ('Norway','Norwegen',9.2,61.2),('Sweden','Schweden',15.4,60.4),('Finland','Finnland',25.6,62.6),('Estonia','Estland',25.6,59.02),
    ('Livonia','Livland',25.6,57.5),('Ingria and Kexholm','Ingermanland und Kexholm',29.8,60.2),('Swedish Pomerania','Schwedisch-Pommern',13.2,54.02),
    ('Bremen-Verden','Bremen-Verden',9.1,53.35),('Holy Roman Empire','Heiliges Römisches Reich',10,51.7),
    ('Brandenburg-Prussia','Brandenburg-Preußen',14.6,52.75),('Poland–Lithuania','Polen-Litauen',22.4,52.6),('Russia','Russland',32.6,57.4),
    ('Dutch Republic','Niederlande',5.7,52.3)]
# Rank, longitude, latitude, name with its German form, and kind as in src/warPlaces.js. t town, c castle, b battle, s siege, with
# its years. The events of data/chronology-swedishwars.txt mark their own places, so what they name is left out here.
PLACES = '''
0 18.0706 59.3252 Stockholm t
0 10.7461 59.908 Christiania t
1 10.203 56.157 Aarhus t
1 9.92 57.048 Aalborg t
1 8.76 55.328 Ribe t
1 9.402 56.453 Viborg t
1 9.488 55.254 Haderslev~Hadersleben t
1 9.436 54.785 Flensburg t
1 10.388 55.396 Odense t
1 13.193 55.704 Lund t
1 11.965 57.707 Gothenburg~Göteborg t
1 16.8 57.0 Öland t
1 14.162 57.782 Jönköping t
1 5.324 60.393 Bergen t
1 10.87 53.866 Lübeck t
1 9.9931 53.548 Hamburg t
1 13.09 54.313 Stralsund t
1 14.81 56.879 Växjö t
1 11.465 53.891 Wismar t
2 9.46 53.79 Glückstadt s 1643 1645
2 9.483 53.835 Krempe s 1657 1658
2 9.664 54.304 Rendsburg t
2 9.474 55.492 Kolding c
2 9.76 55.86 Horsens t
2 11.14 55.33 Korsør~Korsör t
2 11.79 55.443 Ringsted t
2 12.08 55.642 Roskilde t
2 11.353 55.403 Slagelse t
2 12.182 55.457 Køge~Köge t
2 12.29 55.25 Faxe t
2 11.873 54.769 Nykøbing~Nyköbing t
2 11.51 54.776 Maribo t
2 12.29 54.983 Stege t
2 10.61 55.06 Svendborg t
2 13.82 55.43 Ystad t
2 12.51 55.93 Hillerød~Hilleröd t
2 13.036 56.514 Laholm t
2 12.075 57.488 Kungsbacka t
2 14.862 56.171 Karlshamn t
2 14.59 56.05 Sölvesborg t
2 15.283 56.209 Ronneby t
2 15.586 56.161 Karlskrona t
2 11.94 58.349 Uddevalla t
2 12.323 58.381 Vänersborg t
2 13.44 58.386 Skara t
2 11.17 58.94 Strömstad t
2 11.99 57.87 Kungälv t
2 14.65 63.18 Frösö t
2 18.29 57.64 Visby t
3 11.76 55.23 Næstved t
3 12.05 55.123 Præstø~Prästö t
3 11.905 55.066 Lundby t
3 13.735 55.927 Hörby t
3 13.983 56.38 Osby t
3 13.59 56.46 Markaryd t
3 14.07 57.0 Värnamo t
3 13.76 56.16 Hässleholm t
'''
TORNE = '''20.623,69.036 20.911,68.981 20.934,68.949 20.888,68.927 20.906,68.895 21.072,68.869 21.217,68.817 21.305,68.756 21.406,68.749 21.464,68.687
21.717,68.619 21.737,68.588 21.919,68.568 22.072,68.477 22.303,68.476 22.662,68.427 22.749,68.385 22.808,68.395 22.904,68.337 23.067,68.290
23.155,68.217 23.166,68.122 23.307,68.146 23.383,68.051 23.662,67.950 23.636,67.913 23.481,67.865 23.485,67.737 23.554,67.587 23.473,67.555
23.485,67.543 23.431,67.486 23.477,67.444 23.595,67.454 23.765,67.420 23.751,67.346 23.786,67.338 23.735,67.290 23.603,67.260 23.591,67.225
23.615,67.214 23.574,67.173 23.581,67.153 23.667,67.098 23.720,67.017 23.933,66.889 24.004,66.805 23.939,66.791 23.892,66.751 23.882,66.564
23.652,66.459 23.642,66.436 23.677,66.364 23.663,66.317 23.724,66.207 23.889,66.161 24.020,66.049 24.055,65.948 24.163,65.823'''
def rings(flat,unit):
    return list(zip([x/unit for x in accumulate(flat[::2])],[y/unit for y in accumulate(flat[1::2])]))
def pack(ring,unit):
    points = [(round(x*unit),round(y*unit)) for x,y in ring]
    points = [p for i,p in enumerate(points) if not i or p!=points[i-1]]
    return [n for a,b in zip([(0,0),*points],points) for n in (b[0]-a[0],b[1]-a[1])]
def outlines(shape,unit,least):
    out = []
    for p in getattr(shape,'geoms',[shape]):
        if p.geom_type=='Polygon' and p.area>=least:
            out += [pack(r.coords,unit) for r in [p.exterior,*p.interiors] if len(r.coords)>3 and Polygon(r).area>=least]
    return [r for r in out if len(r)>=8]
def joined(flats,unit):
    """Rings of one land. One inside another is a hole, and one inside a hole an island, like Mors in the Limfjord."""
    shapes = [shapely.make_valid(Polygon(rings(r,unit))) for r in flats if len(r)>6]
    tree = shapely.STRtree(shapes)
    depth = [sum(shapes[j].area>p.area for j in tree.query(p.representative_point(),'within')) for p in shapes]
    land = Polygon()
    for level in range(max(depth)+1):
        part = unary_union([p for p,d in zip(shapes,depth) if d==level])
        land = land.difference(part) if level%2 else land.union(part)
    return land
clean = lambda g:unary_union([p for p in getattr(g,'geoms',[g]) if p.geom_type in ('Polygon','MultiPolygon')])
read = lambda name:json.loads((root/'public'/name).read_text())
units = read('denmark/map.json')['units']
denmark = {u:joined(a,10000) for u,a in zip(units,read('denmark/detail.json')['areas'])}
names = [s[0] for s in read('northern/map.json')['states']]
northern = {}
for state,lost,flats in read('northern/detail.json')['shapes']:
    if names[state] in ('Sweden','Denmark–Norway','Brandenburg-Prussia','Poland–Lithuania','Russia','Dutch Republic'):northern[names[state],lost] = joined(flats,10000)
# The lands of the Empire by name. ~n runs line n backwards.
courses,fields = (read('germany/1648-detail.json')[k] for k in ('lines','areas'))
courses = [rings(line[2:],10000) for line in courses]
empire = {}
for row in read('germany/map.json')['rows']:
    if (row[0],row[1])!=(1648,1679) or row[2]=='o':continue
    area = Polygon()
    for ring in fields[row[3][0]]:
        area = area.symmetric_difference(shapely.make_valid(Polygon([p for n in ring for p in (courses[n] if n>=0 else courses[~n][::-1])])))
    empire[row[4]] = empire.get(row[4],Polygon()).union(area)
# The islands of the kingdom by the place of their middle.
islands = dict.fromkeys(('Jutland','Funen','Zealand','Lolland and Falster'),Polygon())
for p in getattr(denmark['DK'],'geoms',[denmark['DK']]):
    x,y = p.representative_point().coords[0]
    home = 'Jutland' if x<9.7 and p.area>.5 or y>56.1 or x<10.75 and y>55.72 or x<9.6 else \
        'Lolland and Falster' if y<54.97 and 10.98<x<12.2 else 'Funen' if x<11.0 else 'Zealand'
    islands[home] = islands[home].union(p)
# The outline of today joins Falster to Zealand by the Storstrøm Bridge, which opened in 1937. Without it the strait parts them.
falster = Polygon([(11.6,54.975),(11.9,54.9725),(11.985,54.939),(12.07,54.899),(12.105,54.895),(12.126,54.8905),(12.135,54.8777),(12.3,54.86),(12.3,54.5),(11.6,54.5)])
islands['Zealand'] = islands['Zealand'].difference(box(11.869,54.956,11.91,54.984))
islands['Lolland and Falster'] = clean(islands['Lolland and Falster'].union(islands['Zealand'].intersection(falster)))
islands['Zealand'] = clean(islands['Zealand'].difference(falster))
of = lambda *keys:unary_union([denmark[k] for k in keys])
# The circle has the county of Pinneberg, which fell to Denmark in 1640.
lands = {**islands,'Schleswig':of('NS','SS','AE','KO'),'Holstein':empire['Holstein'].union(empire['Lower Saxon Circle'].intersection(of('HO','DI'))),'Bornholm':of('BH'),'Scania':of('SK'),'Blekinge':of('BL'),'Halland':of('HA'),
    'Bohuslän':of('BO'),'Gotland':of('GO'),'Ösel':of('OS'),'Trondheim':of('TR'),'Jämtland':of('JA'),'Norway':of('NO'),'Sweden':of('SE')}
lands['Jutland'] = lands['Jutland'].union(of('RE','RS'))
around = unary_union(list(lands.values()))
swedish = unary_union([northern['Sweden',0],northern['Sweden',1]])
baltic = lambda area:clean(swedish.intersection(area).difference(around))
# The Torne and Muonio part Sweden from Finland, as on today's border in Natural Earth (public domain). The units of Denmark count
# Lapland west of them to Finland.
finland = Polygon([tuple(map(float,p.split(','))) for p in TORNE.split()]+[(24.16,65.5),(22,63.9),(20.6,63.3),(19.1,60.7),(19.1,59.4),(33,59.4),(33,71),(20.623,71)])
lapland = clean(baltic(box(10,63,25,70)).difference(finland))
lands['Finland'] = clean(baltic(finland).difference(northern['Sweden',1]))
lands['Sweden'] = lands['Sweden'].union(lapland)
east = clean(northern['Sweden',1].intersection(box(20,56,34,64)).difference(of('OS').buffer(.02)))
# The border of Estonia with Livonia as on the map of Denmark, which held the north until 1346.
north = of('ES').buffer(.03)
lands['Ingria and Kexholm'] = clean(east.intersection(Polygon([(27.95,58.9),(28.2,59.5),(27,60.3),(27,64),(34,64),(34,58)])))
rest = clean(east.difference(lands['Ingria and Kexholm']))
lands['Estonia'] = clean(rest.intersection(unary_union([north,box(22,58.8,24.3,59.6),box(26.9,58.98,28.3,60.3)])))
lands['Livonia'] = clean(rest.difference(lands['Estonia']))
lands['Swedish Pomerania'] = unary_union([empire['Swedish Pomerania'],empire['Swedish Wismar']])
lands['Bremen-Verden'] = unary_union([empire['Bremen-Verden'],empire['Verden']])
frame = box(3,49.5,37,72)
inside = unary_union([g for name,g in empire.items() if name!='Duchy of Prussia'])
lands['Brandenburg-Prussia'] = unary_union([empire['Brandenburg'],empire['Duchy of Prussia']])
lands['Holy Roman Empire'] = inside
for name in ('Poland–Lithuania','Russia','Dutch Republic'):lands[name] = unary_union([g for (n,_),g in northern.items() if n==name])
mask = unary_union([*northern.values(),*denmark.values(),*empire.values()])
# Every place belongs to the first land that has it. What is left between two lands goes to the nearer one, but never the sea.
done = Polygon()
for name,land in lands.items():
    lands[name] = unary_union([p for p in getattr(clean(land.intersection(frame).difference(done)),'geoms',[]) or [clean(land.intersection(frame).difference(done))] if p.area>.0004 or name in list(lands)[:16]])
    done = done.union(lands[name])
won = {name:[] for name in lands}
cut = lambda g,x,y,far=0,high=.5:clean(shapely.make_valid(shapely.clip_by_rect(g,x-far,y-far,x+.5+far,y+high+far)))
for x in range(6,74):
    column = {name:part for name,land in lands.items() if not (part:=cut(land,x/2,49,.2,24)).is_empty}
    whole = cut(mask,x/2,49,0,24)
    for y in range(99,144):
        land = cut(whole,x/2,y/2)
        near = {name:part for name,g in column.items() if not (part:=cut(g,x/2,y/2,.12)).is_empty}
        if land.is_empty or len(near)<2:continue
        full = unary_union(list(near.values()))
        left = clean(full.buffer(.05,quad_segs=2).buffer(-.05,quad_segs=2).difference(full).intersection(land))
        for reach in range(1,11):
            for name,part in near.items():
                if left.is_empty:break
                grown = clean(part.buffer(.006*reach,quad_segs=2).intersection(left))
                if not grown.is_empty:
                    won[name].append(grown)
                    left = clean(left.difference(grown))
lands = {name:unary_union([land,*won[name]]) for name,land in lands.items()}
# Cut into fields along all borders, neighbours have the same points, and simpler lines still meet.
lines = shapely.union_all([g.boundary for g in lands.values()],grid_size=1e-4)
order,shapes = list(lands),list(lands.values())
tree = shapely.STRtree(shapes)
fields = {name:[] for name in order}
for field in polygonize(lines):
    home = tree.query(field.representative_point(),'within')
    if len(home):fields[order[home[0]]].append(field)
exact = [unary_union(fields[s[0]]) for s in STATES]
states,detail = [],[]
for (en,de,lon,lat),wide,near in zip(STATES,shapely.coverage_simplify(exact,.012),shapely.coverage_simplify(exact,.0018)):
    states.append([en,de,lon,lat,'-',0,outlines(wide,1000,.0012)])
    detail.append(outlines(near,10000,.00004))
    print(f'{en:22}',[round(v,1) for v in near.bounds],round(near.area,2),len(states[-1][-1]),len(detail[-1]))
places = []
for row in PLACES.strip().splitlines():
    rank,lon,lat,*rest = row.split()
    years = [int(n) for n in rest if n.isdigit()]
    en,_,de = ' '.join(rest[:len(rest)-len(years)-1]).partition('~')
    places.append([int(rank),float(lon),float(lat),en,de or en,rest[len(rest)-len(years)-1],*years])
out = root/'public/swedishwars'
out.mkdir(exist_ok=True)
for name,data in (('map',dict(alone=True,states=states,places=places)),('detail',detail)):
    text = json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/f'{name}.json').write_text(text)
    print(name,len(text)//1024,'KB')
