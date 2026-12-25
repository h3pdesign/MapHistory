#!/usr/bin/env python3
"""Build the vector map of Europe in 1494 in public/renaissance. Needs shapely and NumPy.

Usage: python3 scripts/renaissance.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson  Natural Earth (public domain)
  ne_10m_admin_1_states_provinces.geojson  Natural Earth (public domain)
Towns and their notes are in data/renaissance-towns.txt.
"""
import gzip,json,sys
from pathlib import Path
import shapely
from shapely.geometry import box,shape
from shapely.ops import unary_union
from realms import build,pack,rings

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
YEAR=1494
window=box(-25,33.8,60,71.4)

# Name in Cliopatria, English and German label, label position. Empty labels leave small areas unnamed.
realms='''
Kingdom of Portugal|Portugal|Portugal|-8,39.7
Crown of Castile|Castile|Kastilien|-4.3,39.9
Crown of Aragon|Aragon|Aragón|-0.7,41.4
County of Foix|Navarre and Béarn|Navarra und Béarn|-1.2,42.9
Principality of Andorra||
Principality of Orange||
Comtat Venaissin||
Kingdom of France|France|Frankreich|1.6,47.6
House of Bourbon|Bourbon|Bourbon|3.2,46.1
County of Armagnac|Armagnac|Armagnac|0.3,43.8
County of Nevers|Nevers|Nevers|3.4,47.3
County of Auvergne||
Duchy of Lorraine|Lorraine|Lothringen|6.1,48.6
Habsburg Monarchy|Burgundian Netherlands|Burgundische Niederlande|4.6,51.6
Kingdom of England|England|England|-1.3,52.6
Kingdom of Scotland|Scotland|Schottland|-4,56.8
Kalmar Union|Kalmar Union|Kalmarer Union|14.6,60.6
Teutonic Order|Teutonic Order|Deutscher Orden|21,54.2
Livonian Conference|Livonia|Livland|25.4,57.4
Holy Roman Empire Minor States|Imperial lands|Reichsgebiete|8.8,51.2
Kingdom of Bohemia|Bohemia|Böhmen|14.8,49.9
Electorate of Brandenburg|Brandenburg|Brandenburg|13.4,52.8
Electorate of Saxony|Saxony|Sachsen|12.9,51.1
Electorate of Trier||
Duchy of Bavaria|Bavaria|Bayern|12,48.5
House of Habsburg|Austria|Österreich|14.4,47.4
Duchy of Styria||
Swiss Confederation|Swiss Confederation|Eidgenossenschaft|8.1,46.9
Duchy of Savoy|Savoy|Savoyen|6.6,45.5
Duchy of Milan|Milan|Mailand|9.3,45.3
Republic of Venice|Venice|Venedig|11.9,45.7
Republic of Genoa|Genoa|Genua|8.9,44.5
Republic of Florence|Florence|Florenz|11.2,43.6
Papal States|Papal States|Kirchenstaat|12.6,42.8
Kingdom of Naples|Naples|Neapel|15.3,41
Kingdom of Hungary|Hungary|Ungarn|20.3,47.2
House of Jagiellon|Poland and Lithuania|Polen und Litauen|25,52.3
Ottoman Empire|Ottoman Empire|Osmanisches Reich|26.5,41.7
Republic of Ragusa||
Principality of Wallachia|Wallachia|Walachei|25.3,44.5
Principality of Moldavia|Moldavia|Moldau|27.3,47
Pskov Republic|Pskov|Pskow|28.6,57.4
Grand Principality of Moscow|Moscow|Moskau|39.5,59
Ryazan|Ryazan|Rjasan|39.6,54.4
Crimean Khanate|Crimean Khanate|Khanat der Krim|34.6,46.4
Golden Horde|Great Horde|Große Horde|42.6,50.6
Astrakhan Khanate|Astrakhan|Astrachan|46.3,46.3
Khanate of Kazan|Kazan|Kasan|50,55.4
Qasim Khanate|Qasim|Kassimow|41.4,54.9
Nogai Horde|Nogai Horde|Nogaier-Horde|52.2,48.6
Knights Hospitaller|Knights Hospitaller|Johanniterorden|28,36.25
Duchy of the Archipelago|Naxos|Naxos|25.5,37
Beylik of Dulkadir|Dulkadir|Dulkadir|37.4,38.1
Ramadanid Emirate|Ramadan|Ramadan|35.1,37
Mamluk Sultanate|Mamluks|Mamluken|37.4,35.6
Aq Qoyunlu|Aq Qoyunlu|Ak Koyunlu|42.6,38.6
Samtskhe-Saatabago|Samtskhe|Samzche|42.6,41.1
Kingdom of Kartli|Kartli|Kartlien|44.1,41.8
Kingdom of Kakheti|Kakheti|Kachetien|45.7,41.8
Kingdom of Imereti|Imereti|Imeretien|42.9,42.3
Principality of Mingrelia||
Principality of Abkhazia||
Principality of Guria||'''
# Italian states that the source counts to the Empire or the Papal States without a name of their own. Label, position,
# the states that hold them in the source, and the provinces of today that mark their extent.
italy='''
Siena|Siena|Siena|11.2,42.9|Holy Roman Empire Minor States|Siena,Grosseto
Lucca|||10.4,43.95|Holy Roman Empire Minor States|Lucca
Este|Ferrara|Ferrara|11.4,44.75|Holy Roman Empire Minor States,Papal States|Ferrara,Modena,Reggio Emilia
Gonzaga|Mantua|Mantua|10.75,45.15|Holy Roman Empire Minor States|Mantova
Montefeltro|Urbino|Urbino|12.6,43.65|Papal States|Pesaro e Urbino'''

rows=[(r+'|').split('|') for r in realms.strip().splitlines()]
extra=[r.split('|') for r in italy.strip().splitlines()]
provinces={}
for f in json.load(open(source/'ne_10m_admin_1_states_provinces.geojson'))['features']:
    if f['properties']['adm0_a3']=='ITA':provinces[f['properties']['name']]=shapely.make_valid(shape(f['geometry']))
def correct(shapes):
    for name,_,_,_,holders,parts in extra:
        extent=unary_union([provinces[p] for p in parts.split(',')]).buffer(.01).buffer(-.01)
        shapes[name]=unary_union([shapes[h].intersection(extent) for h in holders.split(',')])
        for h in holders.split(','):shapes[h]=shapes[h].difference(extent)
areas,tint,borders,limit=build(source,YEAR,rows+[e[:4] for e in extra],window,correct)

towns=[]
for line in (root/'data/renaissance-towns.txt').read_text().splitlines():
    if not line or line.startswith('#'):continue
    rank,x,y,names,notes=(line+'|').split('|')[:5]
    en,_,de=names.partition('~')
    towns.append([int(rank),float(x),float(y),en,de,notes.strip()])
towns.sort(key=lambda t:t[0])
# Named lines bend softly through their stops.
def soften(points):
    for _ in range(3):
        points=points[:1]+[(a[0]*s+b[0]*(1-s),a[1]*s+b[1]*(1-s)) for a,b in zip(points,points[1:]) for s in (.8,.2)]+points[-1:]
    return points
routes=[]
for line in (root/'data/renaissance-routes.txt').read_text().splitlines():
    if not line or line.startswith('#'):continue
    en,de,stops=line.split('|')
    routes.append((en,de,soften([tuple(map(float,s.split()[-1].split(','))) for s in stops.split(';')])))

out=root/'public/renaissance'
out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
def at(text):return tuple(map(float,text.split(','))) if text else (0,0)
save('map.json',{
    'realms':[[r[1],r[2],*at(r[3]),tint[i],rings(a,.02,1000,.003)] for i,(r,a) in enumerate(areas)],
    'borders':[[k]+pack(l.simplify(.004).coords,1000) for k,l in borders+limit],
    'routes':[[en,de,pack(line,1000)] for en,de,line in routes],
    'places':towns})
save('detail.json',{'realms':[rings(a,.003,10000,.0002) for _,a in areas]})
print(len(towns),'towns')
