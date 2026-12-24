#!/usr/bin/env python3
"""Build the territory of the Roman state from 91 BCE to 284 CE in public/rome. Needs shapely.

Usage: python3 scripts/romephases.py AWMC_FOLDER LAND_GEOJSON RIVERS_GEOJSON
  AWMC_FOLDER     clone of https://github.com/AWMC/geodata (ODbL)
  LAND_GEOJSON    ne_10m_land.geojson from Natural Earth (public domain)
  RIVERS_GEOJSON  ne_10m_rivers_lake_centerlines.geojson from Natural Earth (public domain)
Run scripts/rome.py first. Its provinces of 200 CE are cut here where an older border ran through them.
"""
import glob,json,sys
from pathlib import Path
import shapely
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
awmc,ne,rivers=map(Path,sys.argv[1:4])
out=root/'public/rome'

# First year, last year and status | name | label position | colour | areas.
# r = Roman, c = allied or client state, o = held for a few years only.
units='''
-91 -28 r|Italia|13.6,42.1|0|Italia
-91 -43 r|Gallia Cisalpina|10.4,45.2|3|Cisalpina
-42 284 r|Italia|11.5,43.9|0|Cisalpina
-27 284 r|Italia|13.6,42.1|0|Italia
-91 284 r|Sicilia|14.2,37.5|3|Sicilia
-91 284 r|Corsica et Sardinia|9.1,40.2|2|Corsica et Sardinia
-91 -28 r|Hispania Citerior|-1.6,40.6|2|Citerior
-91 -61 r|Hispania Ulterior|-5,37.7|1|Baetica
-60 -28 r|Hispania Ulterior|-6,38.2|1|Baetica,Lusitania
-27 284 r|Baetica|-5,37.6|0|Baetica
-27 284 r|Lusitania|-7.4,39.4|1|Lusitania
-27 -20 r|Hispania Tarraconensis|-2.5,41|2|Citerior
-19 284 r|Hispania Tarraconensis|-3,41.6|2|Citerior,Callaecia
-91 -28 r|Gallia Transalpina|4.6,43.9|1|Gallia Narbonensis
-27 284 r|Gallia Narbonensis|4.6,43.9|1|Gallia Narbonensis
-51 -28 r|Gallia Comata|2.2,47.4|3|Gallia Aquitania,Gallia Lugdunensis,Gallia Belgica,Germania Inferior,Rhenus
-27 284 r|Gallia Aquitania|1.2,45.6|0|Gallia Aquitania
-27 284 r|Gallia Lugdunensis|.6,48.1|3|Gallia Lugdunensis
-27 84 r|Gallia Belgica|4.6,49.3|2|Gallia Belgica,Germania Inferior,Rhenus
85 284 r|Gallia Belgica|4.3,49.5|2|Gallia Belgica
85 284 r|Germania Inferior|5.6,51.3|4|Germania Inferior
74 84 r|Agri Decumates|9,48.6|0|Agri Decumates
85 259 r|Germania Superior|7.6,48.4|0|Rhenus,Agri Decumates
260 284 r|Germania Superior|6.6,47.6|0|Rhenus
-9 9 o|Germania|9.6,51.9|4|Germania Magna
-15 89 r|Raetia|10.2,47.4|2|Raetia
90 259 r|Raetia|10.6,48|2|Raetia,Limes Raeticus
260 284 r|Raetia|10.2,47.4|2|Raetia
-15 284 r|Alpes Poeninae|7.4,46.2|3|Alpes Poeninae
-14 62 c|Regnum Cottii|6.8,45|2|Alpes Cottiae
63 284 r|Alpes Cottiae|6.8,45|2|Alpes Cottiae
-14 284 r|Alpes Maritimae|6.9,44.1|4|Alpes Maritimae
-16 284 r|Noricum|14,47.4|1|Noricum
-9 9 r|Illyricum|17.6,45.4|2|Pannonia Superior,Pannonia Inferior,Dalmatia,Ora Dalmatica
10 105 r|Pannonia|17.8,46.6|2|Pannonia Superior,Pannonia Inferior
106 284 r|Pannonia Superior|16.9,46.7|2|Pannonia Superior
106 284 r|Pannonia Inferior|18.6,46.3|3|Pannonia Inferior
-91 -34 r|Illyricum|16.4,43.6|1|Ora Dalmatica
-33 -10 r|Illyricum|17.6,43.9|1|Dalmatia,Ora Dalmatica
10 284 r|Dalmatia|17.6,43.9|1|Dalmatia,Ora Dalmatica
-28 85 r|Moesia|21.4,43.6|2|Moesia Superior
86 284 r|Moesia Superior|21.4,43.6|2|Moesia Superior
-28 45 c|Ripa Thraciae|26.4,43.4|3|Moesia Inferior
46 85 r|Moesia|26.4,43.4|2|Moesia Inferior
86 105 r|Moesia Inferior|26.4,43.4|3|Moesia Inferior
106 284 r|Moesia Inferior|26.6,43.7|3|Moesia Inferior
106 271 r|Dacia|23.8,45.8|0|Dacia
-20 45 c|Regnum Thraciae|25.6,42.1|1|Thracia
46 284 r|Thracia|25.6,42.1|1|Thracia
-91 -28 r|Macedonia|22,40.6|0|Macedonia,Epirus,Achaia
-27 284 r|Macedonia|22,41|0|Macedonia
-27 284 r|Epirus|20.6,39.6|3|Epirus
-27 284 r|Achaia|22.4,38.1|2|Achaia
-91 284 r|Asia|28.6,38.7|0|Asia
-74 -64 r|Bithynia|30.6,40.7|2|Bithynia
-63 284 r|Pontus et Bithynia|32,41.1|2|Bithynia,Pontus
-63 -40 r|Pontus|36,40.6|2|Pontus Interior
-39 -4 c|Regnum Ponti|36,40.6|4|Pontus Interior
-3 71 r|Pontus Galaticus|36,40.6|3|Pontus Interior
-63 63 c|Regnum Ponti|38,40.6|4|Pontus Polemoniacus
64 71 r|Pontus Polemoniacus|38,40.6|3|Pontus Polemoniacus
-63 71 c|Armenia Minor|38.2,39.8|1|Armenia Minor
-63 -26 c|Galatia|32.6,39.4|3|Galatia
-25 71 r|Galatia|32.6,39.1|3|Galatia
-63 16 c|Regnum Cappadociae|35.8,38.6|0|Cappadocia
17 71 r|Cappadocia|35.8,38.6|0|Cappadocia
72 113 r|Galatia et Cappadocia|34.6,39.1|3|Galatia,Cappadocia,Pontus Interior,Pontus Polemoniacus,Armenia Minor
114 284 r|Galatia|32.6,39.1|3|Galatia
114 284 r|Cappadocia|36.6,39.2|4|Cappadocia,Pontus Interior,Pontus Polemoniacus,Armenia Minor
-91 42 c|Lycia|29.7,36.6|4|Lycia
-80 -37 r|Pamphylia|31,37|1|Pamphylia
-36 -26 c|Regnum Amyntae|31,37|1|Pamphylia
-25 42 r|Pamphylia|31,37|1|Pamphylia
43 284 r|Lycia et Pamphylia|30.4,36.9|1|Lycia,Pamphylia
-64 284 r|Cilicia|34,36.8|0|Cilicia
-58 -48 r|Cyprus|33.1,35|2|Cyprus
-47 -31 c|Cyprus|33.1,35|2|Cyprus
-30 284 r|Cyprus|33.1,35|2|Cyprus
-64 193 r|Syria|36.9,35.4|2|Syria Coele,Syria Phoenice
194 284 r|Syria Coele|38,35.7|2|Syria Coele,Commagene,Palmyrene
194 284 r|Syria Phoenice|36.7,34|3|Syria Phoenice,Desertum Phoenices
-64 16 c|Commagene|37.9,37.4|3|Commagene
17 37 r|Syria|37.9,37.4|2|Commagene
38 71 c|Commagene|37.9,37.4|3|Commagene
72 193 r|Syria|37.9,37.4|2|Commagene
-64 18 c|Palmyra|38.4,34.6|4|Palmyrene,Desertum Phoenices
19 193 r|Syria|38.4,34.6|2|Palmyrene,Desertum Phoenices
-63 5 c|Iudaea|34.95,31.9|0|Syria Palaestina
6 40 r|Iudaea|34.95,31.9|0|Syria Palaestina
41 43 c|Iudaea|34.95,31.9|0|Syria Palaestina
44 134 r|Iudaea|34.95,31.9|0|Syria Palaestina
135 284 r|Syria Palaestina|34.95,31.9|0|Syria Palaestina
-62 105 c|Nabataei|36.2,31|1|Arabia
106 284 r|Arabia|36.2,31|1|Arabia
114 117 o|Armenia|41.6,39.6|1|Armenia
116 117 o|Mesopotamia|42.6,34.8|3|Assyria
115 117 o|Mesopotamia|40.6,36.6|3|Osroene,Mesopotamia
165 194 c|Osroene|39.2,36.8|3|Osroene
195 284 r|Osroene|39.2,36.8|3|Osroene
195 284 r|Mesopotamia|41.4,36.5|0|Mesopotamia
-55 -31 c|Aegyptus|30.2,28.4|2|Aegyptus
-30 284 r|Aegyptus|30.2,28.4|2|Aegyptus
-74 -68 r|Cyrene|21.6,31.6|0|Cyrenaica
-67 284 r|Creta et Cyrenaica|21.6,31.6|0|Creta,Cyrenaica
-91 -47 r|Africa|9.7,35.6|1|Africa Vetus
-91 -47 c|Regnum Numidiae|7,35.2|3|Numidia,Africa Nova
-46 -28 r|Africa Vetus|9.9,35.9|1|Africa Vetus
-46 -28 r|Africa Nova|7.6,35|3|Numidia,Africa Nova
-27 197 r|Africa Proconsularis|9.4,34.4|1|Africa Vetus,Africa Nova,Numidia
198 284 r|Africa Proconsularis|10,34.3|1|Africa Vetus,Africa Nova
198 284 r|Numidia|7,35.2|3|Numidia
-91 41 c|Regnum Mauretaniae|-1,34.9|0|Mauretania Caesariensis,Mauretania Tingitana
42 284 r|Mauretania Caesariensis|2.5,35.6|0|Mauretania Caesariensis
42 284 r|Mauretania Tingitana|-5.3,34.7|1|Mauretania Tingitana
43 77 r|Britannia|-.9,51.6|0|Britannia
43 70 c|Brigantes|-1.8,54.3|1|Brigantia
71 77 r|Britannia|-1.8,54.3|0|Brigantia
78 79 r|Britannia|-1.6,52.9|0|Britannia,Brigantia,Cambria
80 105 r|Britannia|-1.6,52.9|0|Britannia,Brigantia,Cambria,Caledonia
106 141 r|Britannia|-1.6,52.9|0|Britannia,Brigantia,Cambria
142 162 r|Britannia|-1.6,52.9|0|Britannia,Brigantia,Cambria,Caledonia
163 284 r|Britannia|-1.6,52.9|0|Britannia,Brigantia,Cambria'''
# Rival rulers: first and last year | English | German | colour | areas. A * stands for the rest of the state.
west='Gallia Transalpina,Gallia Comata'
gaul='Gallia Aquitania,Gallia Lugdunensis,Gallia Belgica,Germania Inferior,Rhenus'
spain='Citerior,Callaecia,Baetica,Lusitania'
north=f'{gaul},Gallia Narbonensis,{spain},Ora Dalmatica,Dalmatia,Italia,Cisalpina'
rulers=f'''
-80 -72|Sertorius|Sertorius|3|Citerior,Lusitania
-80 -72|The Senate in Rome|Der Senat in Rom|0|*
-49 -49|Caesar|Caesar|0|{gaul},Gallia Narbonensis,Cisalpina,Ora Dalmatica
-49 -49|Pompey and the Senate|Pompeius und der Senat|2|*
-48 -46|Caesar|Caesar|0|*
-48 -46|Followers of Pompey|Anhänger des Pompeius|2|Africa Vetus,Africa Nova,Numidia
-42 -42|Octavian, Antony and Lepidus|Octavian, Antonius und Lepidus|0|*
-42 -42|Brutus and Cassius|Brutus und Cassius|2|Macedonia,Epirus,Achaia,Asia,Bithynia,Pontus,Pontus Interior,Pontus Polemoniacus,Armenia Minor,Galatia,Cappadocia,Lycia,Pamphylia,Cilicia,Commagene,Syria Coele,Syria Phoenice,Syria Palaestina
-42 -42|Sextus Pompey|Sextus Pompeius|3|Sicilia
-40 -36|Octavian|Octavian|0|{north}
-40 -36|Lepidus|Lepidus|4|Africa Vetus,Africa Nova,Numidia
-40 -36|Sextus Pompey|Sextus Pompeius|3|Sicilia,Corsica et Sardinia
-40 -36|Antony|Antonius|2|*
-35 -31|Octavian|Octavian|0|{north},Sicilia,Corsica et Sardinia,Africa Vetus,Africa Nova,Numidia,Mauretania Caesariensis,Mauretania Tingitana
-35 -31|Antony and Cleopatra|Antonius und Kleopatra|2|*
260 268|Gallic Empire|Gallisches Sonderreich|3|{gaul},Gallia Narbonensis,{spain},Britannia,Brigantia,Cambria
260 268|Emperor in Rome|Kaiser in Rom|0|*
269 269|Gallic Empire|Gallisches Sonderreich|3|{gaul},Britannia,Brigantia,Cambria
269 269|Emperor in Rome|Kaiser in Rom|0|*
270 272|Gallic Empire|Gallisches Sonderreich|3|{gaul},Britannia,Brigantia,Cambria
270 272|Zenobia of Palmyra|Zenobia von Palmyra|2|Cilicia,Cappadocia,Galatia,Commagene,Palmyrene,Desertum Phoenices,Syria Coele,Syria Phoenice,Syria Palaestina,Arabia,Osroene,Mesopotamia,Aegyptus
270 272|Emperor in Rome|Kaiser in Rom|0|*
273 274|Gallic Empire|Gallisches Sonderreich|3|{gaul},Britannia,Brigantia,Cambria
273 274|Emperor in Rome|Kaiser in Rom|0|*'''

# Towns and bases on the map that did not exist, or lay in ruins, at the start, with the year from which they appear.
founded={name:int(year) for name,year in (row.rsplit(' ',1) for row in '''
Londinium 47
Lugdunum -43
Colonia Agrippina 50
Mogontiacum -13
Augusta Vindelicum 6
Virunum 45
Carnuntum 6
Aquincum 41
Sarmizegetusa 106
Viminacium 46
Caesarea Maritima -10
Emerita Augusta -25
Lambaesis 81
Caesarea -25
Corinthus -44
Carthago -44
Augusta Taurinorum -28
Augustodunum -15
Augusta Treverorum -17
Augusta Raurica -44
Aquae Sulis 60
Lindum 60
Dubris 43
Caesaraugusta -14
Bracara Augusta -16
Asturica Augusta -14
Lucus Augusti -25
Emona 14
Savaria 43
Hadrianopolis 124
Nicopolis -29
Aelia Capitolina 130
Thamugadi 100
Sitifis 97
Eburacum 71
Deva 74
Isca 74
Vetera -12
Bonna -11
Argentorate -12
Castra Regina 179
Lauriacum 191
Vindobona 90
Brigetio 100
Novae 45
Durostorum 106
Potaissa 168
Apulum 106
Satala 72
Melitene 70
Legio 74
Rotomagus -15
Castra Albana 202'''.strip().splitlines())}

def read(path):return [shape(f['geometry']) for f in json.load(open(path))['features']]
def border(name):return read(glob.glob(str(awmc/'Cultural-Data/political_shading'/name/'*.geojson'))[0])
def parts(g,kind):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def unpack(numbers,unit):
    points,x,y=[],0,0
    for a,b in zip(numbers[::2],numbers[1::2]):
        x+=a;y+=b;points.append((x/unit,y/unit))
    return points
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    result,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if result and (a,b)==(x,y):continue
        result+=[a-x,b-y];x,y=a,b
    return result

areas={}
for name,rings in zip([p[0] for p in json.load(open(out/'map.json'))['provinces']],json.load(open(out/'detail.json'))['provinces']):
    area=Polygon()
    for ring in rings:area=area.symmetric_difference(Polygon(unpack(ring,10000)).buffer(0))
    areas[name]=area
land=unary_union([p.buffer(0).intersection(box(-12,24,50,60)) for p in read(ne)])

def river(name,bounds):
    """The course inside a window, from its western end."""
    whole=unary_union([shape(f['geometry']).intersection(box(*bounds)) for f in json.load(open(rivers))['features'] if f['properties']['name']==name])
    course=max(parts(linemerge(whole) if whole.geom_type=='MultiLineString' else whole,'LineString'),key=lambda l:l.length)
    points=list(course.coords)
    return points if points[0][0]<=points[-1][0] else points[::-1]
# The atlas data starts the Rhine north of Alsace.
rhine=[(12.5,47),(10.5,47.3),(9.6,47.45),(9.2,47.66),(8.6,47.7),(8.2,47.61),(7.58,47.56),(7.53,47.9),(7.6,48.2),(7.8,48.55),(8.1,48.85)]+sorted(river('Rhine',(6.9,48.97,8.6,50.9)),key=lambda p:p[1])+[(7,53)]
def cut(name,edge,pieces):
    """Divide an area along closed shapes or lines. Each piece is named by a point inside it."""
    area=areas.pop(name)
    cells=[p.intersection(area) for p in polygonize(unary_union([area.envelope.buffer(1).exterior,edge]))]
    for new,point in pieces.items():
        areas[new]=unary_union([c for c in cells if c.distance(Point(point))<1e-6])
        assert not areas[new].is_empty,new
    assert len({areas[n].wkb for n in pieces})==len(pieces),name+' is not divided'
    rest=[c for c in cells if not c.is_empty and not any(c.within(areas[n].buffer(1e-6)) for n in pieces)]
    for c in rest:
        for p in parts(c,'Polygon'):
            near=min(pieces,key=lambda n:areas[n].distance(p))
            areas[near]=areas[near].union(p)

trajan=unary_union([p.buffer(0) for p in border('roman_empire_ce_117_extent')])
state=unary_union(list(areas.values()))
cut('Italia',LineString([(21,44.9),(13.5,44.4),(12.5,44.18),(12,43.85),(11.3,44.1),(10.6,44.2),(10.15,44.3),(9.95,44.03),(9.3,43.5),(5,43.4)]),{'Italia':(12.6,43.1),'Cisalpina':(10,45.2)})
# After the extent of 60 BCE in the AWMC data, like the African border below.
cut('Hispania Tarraconensis',LineString([(-1.5,45),(-.9,43.1),(-1.7,42.65),(-2.6,41.7),(-3,40.9),(-4.1,39.7),(-5.2,38.95),(-6.5,37.4),(-6.5,35)]),{'Citerior':(-1.5,41),'Callaecia':(-6,42.8)})
# The Rhine and the Danube before the Upper German and Raetian limes.
cut('Germania Superior',LineString(rhine),{'Rhenus':(7,48),'Agri Decumates':(8.9,48.7)})
cut('Raetia',LineString([(6,47.5)]+river('Donau',(8.3,47,14,49.5))+[(17,48.5)]),{'Raetia':(10.6,47.6),'Limes Raeticus':(10.6,48.95)})
coastal=land.boundary.intersection(box(13,41.5,20.5,45.6)).buffer(.35)
cut('Dalmatia',coastal.boundary,{'Dalmatia':(17.8,44.3),'Ora Dalmatica':(16.45,43.56)})
cut('Pontus et Bithynia',LineString([(31.6,44),(32.2,37)]),{'Bithynia':(30.5,40.6),'Pontus':(34,41.5)})
cut('Galatia et Cappadocia',unary_union([LineString(l) for l in (
    [(33.6,35),(33.7,37.6),(33.6,38.5),(34.5,39.2),(34.8,40),(34.9,40.4),(34.7,44)],
    [(34.8,40),(35.8,39.9),(37.05,39.85),(37.3,39.3),(38.2,38.9),(44,38.4)],
    [(36.9,44),(37,40.9),(37.05,40.25),(37.05,39.85)],
    [(37.05,40.25),(38.5,40.25),(44,40.3)])]),
    {'Galatia':(32.6,39.3),'Cappadocia':(35.5,38.7),'Armenia Minor':(38.3,39.7),'Pontus Polemoniacus':(37.6,40.6),'Pontus Interior':(35.8,40.6)})
cut('Lycia et Pamphylia',LineString([(30.35,35),(30.45,36.8),(29.9,37.2),(29.2,37.4),(27,37.4)]),{'Lycia':(29.7,36.5),'Pamphylia':(30.9,37.1)})
cut('Syria Coele',unary_union([LineString([(34,37.4),(36.9,37.03),(37.9,37),(38.4,37.1),(43,37.2)]),LineString([(43,36.4),(39.5,36.02),(38.2,35.6),(37.2,34.6),(37,31)])]),{'Syria Coele':(37,36.3),'Commagene':(37.9,37.4),'Palmyrene':(39,35.2)})
cut('Syria Phoenice',LineString([(38,37),(37.1,34.7),(36.75,34),(36.6,33.2),(36.6,30)]),{'Syria Phoenice':(36.1,33.8),'Desertum Phoenices':(38,34)})
cut('Creta et Cyrenaica',LineString([(15,34),(30,34)]),{'Creta':(24.9,35.2),'Cyrenaica':(21.6,31.8)})
cut('Africa Proconsularis',LineString([(8.2,39),(8.3,36.5),(8.6,35.5),(9.3,34.5),(10.1,33.9),(20,33.9)]),{'Africa Vetus':(9.7,36.2),'Africa Nova':(10,33)})
# Britain: the Fosse Way, the Brigantes and Wales.
cut('Britannia',unary_union([LineString(l) for l in (
    [(-3.5,47),(-3.5,50.72),(-2.36,51.38),(-1.95,51.72),(-1.3,52.55),(-.54,53.23),(-.4,53.7),(5,53.7)],
    [(-.4,53.7),(-1.3,53.4),(-2.9,53.33),(-3.3,53.45),(-10,53.9)],
    [(-2.9,53.33),(-2.9,53.1),(-2.75,52.4),(-2.6,51.6),(-2.65,51.53),(-3.2,51.35),(-6,51.3),(-10,51.3)])]),
    {'Britannia':(-.5,51.8),'Brigantia':(-1.7,54.2),'Cambria':(-3.6,52.4),'Mediterranea':(-2,52.7)})
areas['Cambria']=areas['Cambria'].union(areas.pop('Mediterranea'))
def outside(name,points):areas[name]=Polygon(points).buffer(0).intersection(land).difference(state)
elbe=[(8.6,54),(9.3,53.88),(9.9,53.53),(10.6,53.36),(11.3,53.05),(12,52.85),(11.9,52.4),(11.65,52.1),(12.2,51.87),(12.9,51.7),(13.3,51.3),(13.8,51),(14.3,50.6),(13.4,50.45),(12.3,50.2),(11.6,49.6),(11.8,49.05)]
# From Hadrian's Wall to the Forth and Clyde.
outside('Caledonia',[(-5.6,54.4),(-4.4,54.5),(-3.7,54.7),(-3.2,54.9),(-2.9,54.9),(-1,54.9),(-1.4,56.2),(-3.1,56.01),(-3.6,56.02),(-3.9,55.98),(-4.5,55.94),(-5.2,55.7)])
outside('Germania Magna',elbe+[(9.5,48.9),(8,50),(6.5,51),(4.5,52),(4,53)]+[(6.5,54)])
new=trajan.buffer(0).difference(state.buffer(.02))
areas['Armenia']=max(parts(new.intersection(box(36,36.5,46,43)),'Polygon'),key=lambda p:p.area).intersection(land)
outside('Assyria',[(40.8,34.85),(41.1,34.3),(42.6,33.5),(43.6,32.7),(44.3,32.2),(45,32.4),(45.1,33.2),(44.4,34.1),(43.8,35.3),(43.2,36.2),(42.6,36.6),(41.9,36.4)])
print(len(areas),'areas')
order=list(areas)
used={n for row in units.strip().splitlines() for n in row.rsplit('|',1)[1].split(',')}
for n in order:print(n,[round(t,1) for t in areas[n].bounds],end='; ')
print('unused:',set(order)-used,'unknown:',used-set(order))
def index(text):
    return [order.index(n) for n in text.split(',')]
table=[]
for row in units.strip().splitlines():
    when,name,at,tint,cells=row.split('|')
    first,last,status=when.split()
    table.append([int(first),int(last),status,name,*map(float,at.split(',')),int(tint),index(cells)])
for year in range(-91,285):
    owned=[c for u in table if u[0]<=year<=u[1] for c in u[-1]]
    if len(owned)!=len(set(owned)):print('double in',year,{order[c] for c in owned if owned.count(c)>1});break
powers=[]
for row in rulers.strip().splitlines():
    when,en,de,tint,cells=row.split('|')
    powers.append([*map(int,when.split()),en,de,int(tint),[] if cells=='*' else index(cells)])

# Lines between two areas, along the coast (-1) and along the outer frontier (-2).
def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>.01]]]
shore=land.boundary.buffer(.012,quad_segs=1)
wide=[areas[n].buffer(.012,quad_segs=1) for n in order]
lines=[]
def keep(a,b,line,least=.04):
    pieces=parts(line,'LineString')
    if len(pieces)>1:pieces=parts(linemerge(pieces),'LineString')
    lines.extend((a,b,l) for l in pieces if l.length>least)
for a,n in enumerate(order):
    rest=unary_union(parts(areas[n].boundary,'LineString') or [areas[n].boundary])
    for b in range(len(order)):
        if a==b or not wide[b].intersects(rest):continue
        if a<b:keep(a,b,rest.intersection(wide[b]))
        rest=rest.difference(wide[b])
    keep(a,-2,rest.difference(shore))
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB')
save('phases.json',{'units':table,'rulers':powers,'founded':founded,
    'areas':[rings(areas[n],.02,1000,.003) for n in order],
    'lines':[[a,b]+pack(l.simplify(.003).coords,1000) for a,b,l in lines]})
save('phases-detail.json',{'areas':[rings(areas[n],.002,10000,.0002) for n in order]})
