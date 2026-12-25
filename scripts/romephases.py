#!/usr/bin/env python3
"""Build the territory of the Roman state from 91 BCE to 395 CE in public/rome. Needs shapely 2.1.

Usage: python3 scripts/romephases.py SOURCES AWMC_FOLDER
  SOURCES       the folder of scripts/romeborders.py with its rome-cells.json, the smallest areas between all borders
  AWMC_FOLDER   clone of https://github.com/AWMC/geodata (ODbL), only for the extent of Armenia in 117
Run scripts/rome.py, if roads or places change, and scripts/romeborders.py first. Writes phases.json and
phases-detail.json, and replaces the provinces and borders of 200 CE in the files of rome.py.
"""
import glob,json,sys
from collections import defaultdict
from pathlib import Path
import shapely
from shapely.geometry import Polygon,box,shape
from shapely.ops import linemerge,unary_union

root=Path(__file__).resolve().parents[1]
source,awmc=map(Path,sys.argv[1:3])
out=root/'public/rome'

# Groups of areas that often go together.
italia='Italia,Etruria,Umbria,Picenum,Samnium,Apulia,Lucania'
cisalpina='Aemilia,Liguria,Venetia,Transpadana'
pannonia='Pannonia Superior,Ager Brigetionis,Pannonia Inferior'
illyricum='Dalmatia,Ora Dalmatica'
dacia='Dacia Superior,Dacia Porolissensis,Dacia Inferior'
greece='Macedonia,Thessalia,Epirus,Achaia'
cappadocia='Cappadocia,Pontus Interior,Pontus Polemoniacus,Armenia Minor'
africa='Africa Vetus,Africa Nova'
gaul='Gallia Aquitania,Gallia Lugdunensis,Gallia Belgica,Germania Inferior,Rhenus'
spain='Citerior,Callaecia,Baetica,Lusitania'
britain='Britannia,Lindum,Trisantona,Dumnonia,Brigantia,Cambria'

# First year, last year and status | name | label position | colour | areas. Without a position the label stands in
# the middle. Several rows can describe parts of one province, and the first gives the place of its name.
# r = Roman, c = allied or client state, o = held for a few years only.
# The names of the areas are those of BASE in romeborders.py, plus the lands of outside() below.
units=f'''
-91 -28 r|Italia|13.6,42.1|0|{italia}
-91 -43 r|Gallia Cisalpina|10.4,45.2|4|{cisalpina}
-42 296 r|Italia|11.5,43.9|0|{cisalpina}
-27 296 r|Italia|13.6,42.1|0|{italia}
-91 296 r|Sicilia|14.2,37.5|3|Sicilia
-91 296 r|Corsica et Sardinia|9.1,40.2|2|Corsica,Sardinia
-91 -28 r|Hispania Citerior|-1.6,40.6|2|Citerior
-91 -61 r|Hispania Ulterior|-5,37.7|1|Baetica
-60 -28 r|Hispania Ulterior|-6,38.2|1|Baetica,Lusitania
-27 296 r|Baetica|-5,37.6|0|Baetica
-27 296 r|Lusitania|-7.4,39.4|1|Lusitania
-27 -20 r|Hispania Tarraconensis|-2.5,41|2|Citerior
-19 296 r|Hispania Tarraconensis|-3,41.6|2|Citerior,Callaecia
-91 -28 r|Gallia Transalpina|4.6,43.9|1|Gallia Narbonensis
-27 296 r|Gallia Narbonensis|4.6,43.9|1|Gallia Narbonensis
-51 -28 r|Gallia Comata|2.2,47.4|3|{gaul}
-27 296 r|Gallia Aquitania|1.2,45.6|0|Gallia Aquitania
-27 296 r|Gallia Lugdunensis|.6,48.1|3|Gallia Lugdunensis
-27 84 r|Gallia Belgica|4.6,49.3|2|Gallia Belgica,Germania Inferior,Rhenus
85 296 r|Gallia Belgica|4.3,49.5|2|Gallia Belgica
85 296 r|Germania Inferior|5.6,51.1|4|Germania Inferior
74 84 r|Agri Decumates|9,48.6|0|Agri Decumates
85 259 r|Germania Superior|7.6,48.4|0|Rhenus,Agri Decumates,Danuvius
260 296 r|Germania Superior|6.6,47.6|0|Rhenus
-9 9 o|Germania|9.6,51.9|4|Germania Magna
-15 296 r|Raetia|10.4,47.8|2|Raetia
-15 259 r|Raetia|10.4,47.8|2|Iller
-15 84 r|Raetia|10.4,47.8|2|Danuvius
90 259 r|Raetia|10.4,47.8|2|Limes Raeticus
-15 296 r|Alpes Poeninae|7.4,46.2|3|Alpes Poeninae
-14 62 c|Regnum Cottii|6.8,45|2|Alpes Cottiae
63 296 r|Alpes Cottiae|6.8,45|2|Alpes Cottiae
-14 296 r|Alpes Maritimae|6.9,44.1|4|Alpes Maritimae
-16 296 r|Noricum|14,47.4|1|Noricum
-91 -34 r|Illyricum|16.4,43.6|1|Ora Dalmatica
-33 -10 r|Illyricum|17.6,43.9|1|{illyricum}
-9 9 r|Illyricum|17.6,45.4|2|{pannonia},{illyricum}
10 296 r|Dalmatia|17.6,43.9|1|{illyricum}
10 105 r|Pannonia|17.8,46.6|2|{pannonia}
106 213 r|Pannonia Superior|16.9,46.7|2|Pannonia Superior,Ager Brigetionis
214 296 r|Pannonia Superior|16.4,46.4|2|Pannonia Superior
106 296 r|Pannonia Inferior|18.6,46.3|3|Pannonia Inferior
214 296 r|Pannonia Inferior|18.6,46.3|3|Ager Brigetionis
-28 85 r|Moesia|21.4,43.6|4|Moesia Superior
86 296 r|Moesia Superior|21.4,43.6|4|Moesia Superior
-28 45 c|Ripa Thraciae|26.4,43.4|3|Moesia Inferior
46 85 r|Moesia|26.4,43.4|4|Moesia Inferior
86 296 r|Moesia Inferior|26.6,43.7|3|Moesia Inferior
106 117 r|Moesia Inferior|26.6,43.7|3|Transalutana
193 296 r|Moesia Inferior|26.6,43.7|3|Haemus
106 118 r|Dacia|23.6,45.8|0|{dacia}
119 167 r|Dacia Superior|23,45.9|0|Dacia Superior
119 123 r|Dacia Superior|23,45.9|0|Dacia Porolissensis
119 167 r|Dacia Inferior|23.8,44.8|1|Dacia Inferior
124 271 r|Dacia Porolissensis|23.7,47|4|Dacia Porolissensis
168 271 r|Dacia Apulensis|23,45.9|0|Dacia Superior
168 271 r|Dacia Malvensis|23.8,44.8|1|Dacia Inferior
200 244 r|Dacia Malvensis|23.8,44.8|1|Transalutana
-20 45 c|Regnum Thraciae|25.6,42.1|1|Thracia,Haemus
46 296 r|Thracia|25.6,42.1|1|Thracia
46 192 r|Thracia|25.6,42.1|1|Haemus
-91 -28 r|Macedonia|22,40.6|0|{greece}
-27 296 r|Macedonia|22,41|0|Macedonia
150 296 r|Macedonia|22,41|0|Thessalia
-27 296 r|Achaia|22.4,38.1|2|Achaia
-27 149 r|Achaia|22.4,38.1|2|Thessalia
-27 102 r|Achaia|22.4,38.1|2|Epirus
103 296 r|Epirus|20.6,39.6|3|Epirus
-91 296 r|Asia|28.6,38.7|0|Asia
-74 -64 r|Bithynia|30.6,40.7|2|Bithynia
-63 296 r|Pontus et Bithynia|32,41.1|2|Bithynia,Pontus
-63 -40 r|Pontus|36,40.6|1|Pontus Interior
-39 -4 c|Regnum Ponti|36,40.6|4|Pontus Interior
-3 71 r|Pontus Galaticus|36,40.6|1|Pontus Interior
-63 63 c|Regnum Ponti|38,40.6|4|Pontus Polemoniacus
64 71 r|Pontus Polemoniacus|38,40.6|4|Pontus Polemoniacus
-63 71 c|Armenia Minor|38.4,39.8|2|Armenia Minor
-63 -26 c|Galatia|32.6,39.4|3|Galatia,Lycaonia
-25 71 r|Galatia|32.6,39.1|3|Galatia,Lycaonia
-63 16 c|Regnum Cappadociae|35.8,38.6|0|Cappadocia
17 71 r|Cappadocia|35.8,38.6|0|Cappadocia
72 113 r|Galatia et Cappadocia|34.6,39.1|3|Galatia,Lycaonia,{cappadocia}
114 296 r|Galatia|32.6,39.1|3|Galatia
114 144 r|Galatia|32.6,39.1|3|Lycaonia
162 201 r|Galatia|32.6,39.1|3|Lycaonia
114 296 r|Cappadocia|36.6,39.2|4|{cappadocia}
-91 42 c|Lycia|29.7,36.6|4|Lycia
-80 -37 r|Pamphylia|31,37|1|Pamphylia
-36 -26 c|Regnum Amyntae|31,37|1|Pamphylia
-25 42 r|Pamphylia|31,37|1|Pamphylia
43 296 r|Lycia et Pamphylia|30.4,36.9|1|Lycia,Pamphylia
-64 -45 r|Cilicia|35.2,37.1|1|Cilicia
-64 71 c|Cilicia Aspera|33.3,36.6|4|Cilicia Aspera
72 296 r|Cilicia|34.2,36.9|0|Cilicia,Cilicia Aspera
145 161 r|Cilicia|34.2,36.9|0|Lycaonia
202 296 r|Cilicia|34.2,36.9|0|Lycaonia
-58 -48 r|Cyprus|33.1,35|2|Cyprus
-47 -31 c|Cyprus|33.1,35|2|Cyprus
-30 296 r|Cyprus|33.1,35|2|Cyprus
-64 193 r|Syria|36.9,35.4|2|Syria Coele,Syria Phoenice
-44 71 r|Syria|36.9,35.4|2|Cilicia
194 296 r|Syria Coele|37.4,35.9|2|Syria Coele,Commagene
165 193 r|Syria|36.9,35.4|2|Dura
194 296 r|Syria Coele|37.4,35.9|2|Dura
194 296 r|Syria Phoenice|37,34.2|3|Syria Phoenice,Palmyrene
-64 16 c|Commagene|37.8,37.5|3|Commagene
17 37 r|Syria|37.8,37.5|2|Commagene
38 71 c|Commagene|37.8,37.5|3|Commagene
72 193 r|Syria|37.8,37.5|2|Commagene
-64 18 c|Palmyra|38.4,34.6|4|Palmyrene
19 193 r|Syria|38.4,34.6|2|Palmyrene
-63 5 c|Iudaea|34.95,31.9|0|Syria Palaestina
6 40 r|Iudaea|34.95,31.9|0|Syria Palaestina
41 43 c|Iudaea|34.95,31.9|0|Syria Palaestina
44 134 r|Iudaea|34.95,31.9|0|Syria Palaestina
135 296 r|Syria Palaestina|34.95,31.9|0|Syria Palaestina
-62 105 c|Nabataei|36,30.8|1|Arabia,Hejaz
106 296 r|Arabia|36,30.8|1|Arabia
106 250 r|Arabia|36,30.8|1|Hejaz
114 117 o|Armenia|41.6,39.6|1|Armenia
116 117 o|Mesopotamia|42.6,34.8|3|Assyria,Dura
115 117 o|Mesopotamia|40.6,36.6|3|Osroene,Mesopotamia,Nisibis
165 194 c|Osroene|39.2,36.8|3|Osroene
195 296 r|Osroene|39.2,36.8|3|Osroene
195 296 r|Mesopotamia|41,36.9|0|Mesopotamia,Nisibis
-55 -31 c|Aegyptus|30.2,28.4|2|Aegyptus
-30 296 r|Aegyptus|30.2,28.4|2|Aegyptus
-21 296 r|Aegyptus|30.2,28.4|2|Dodekaschoinos
150 296 r|Aegyptus|30.2,28.4|2|Marmarica
-74 -68 r|Cyrene|21.6,31.8|0|Cyrenaica,Marmarica
-67 296 r|Creta et Cyrenaica|21.6,31.8|0|Creta,Cyrenaica
-67 149 r|Creta et Cyrenaica|21.6,31.8|0|Marmarica
-91 -47 r|Africa|9.9,35.9|1|Africa Vetus
-91 -47 c|Regnum Numidiae|7,35.4|3|Numidia,Africa Nova
-46 -28 r|Africa Vetus|9.9,35.9|1|Africa Vetus
-46 -28 r|Africa Nova|7.6,35.2|3|Numidia,Africa Nova
-27 197 r|Africa Proconsularis|9,34.8|1|{africa},Numidia
198 296 r|Africa Proconsularis|9.9,34.6|1|{africa}
200 262 r|Africa Proconsularis|9.9,34.6|1|Limes Tripolitanus
198 296 r|Numidia|6.6,35.5|3|Numidia
198 237 r|Numidia|6.6,35.5|3|Dimmidi
-91 41 c|Regnum Mauretaniae|-1,34.9|0|Mauretania Caesariensis,Mauretania Severiana,Mauretania Tingitana
42 296 r|Mauretania Caesariensis|2.5,35.9|0|Mauretania Caesariensis
198 296 r|Mauretania Caesariensis|2.5,35.9|0|Mauretania Severiana
42 296 r|Mauretania Tingitana|-5.3,34.5|1|Mauretania Tingitana
78 215 r|Britannia|-1.6,52.9|0|Cambria
43 215 r|Britannia|-.7,51.9|0|Britannia,Lindum
51 215 r|Britannia|-1.6,52.4|0|Dumnonia,Trisantona
71 215 r|Britannia|-1.6,52.9|0|Brigantia
80 105 r|Britannia|-1.6,52.9|0|Caledonia
142 162 r|Britannia|-1.6,52.9|0|Caledonia
43 70 c|Brigantes|-1.8,54.3|1|Brigantia
216 296 r|Britannia Superior|-1.6,51.8|0|Britannia,Dumnonia,Cambria
216 296 r|Britannia Inferior|-1.4,54.2|1|Brigantia,Lindum,Trisantona'''
# The provinces of Diocletian and Constantine: first and last year | colour of the diocese | provinces, which are
# those of LATE in romeborders.py. A province with = goes by the name behind it and may join several areas.
late='''
297 395|0|Maxima Caesariensis,Flavia Caesariensis,Britannia Prima,Britannia Secunda
297 395|3|Lugdunensis Prima,Lugdunensis Secunda,Belgica Prima,Belgica Secunda,Germania Prima,Germania Secunda,Sequania,Alpes Poeninae
297 395|1|Aquitanica Prima,Aquitanica Secunda,Novempopulana,Narbonensis Prima,Narbonensis Secunda,Viennensis,Alpes Maritimae
297 395|2|Baetica,Lusitania,Gallaecia,Carthaginiensis,Tarraconensis,Mauretania Tingitana
297 395|3|Africa Proconsularis,Byzacena,Tripolitania,Numidia,Mauretania Sitifensis,Mauretania Caesariensis
297 395|0|Tuscia et Umbria,Flaminia et Picenum,Campania,Apulia et Calabria,Lucania et Bruttii,Aemilia et Liguria,Venetia et Histria,Corsica,Sardinia,Sicilia,Alpes Cottiae,Raetia
297 395|1|Noricum Ripense,Noricum Mediterraneum,Pannonia Prima,Savia,Pannonia Secunda,Valeria,Dalmatia
297 395|2|Praevalitana,Moesia Prima,Dardania,Dacia Ripensis,Dacia Mediterranea,Macedonia,Epirus Nova,Epirus Vetus,Thessalia,Achaia,Creta
297 395|0|Moesia Secunda,Scythia,Thracia,Haemimontus,Rhodope,Europa
297 395|1|Hellespontus,Asia,Lydia,Caria,Phrygia,Pisidia,Lycia et Pamphylia,Insulae
297 395|4|Bithynia,Paphlagonia,Galatia,Helenopontus,Pontus Polemoniacus,Armenia Minor,Cappadocia
297 395|2|Isauria,Cilicia,Cyprus,Palaestina,Arabia,Osroene,Thebais,Libya Inferior,Libya Superior
297 313|2|Syria Coele=Syria Coele,Syria Coele=Euphratensis
314 395|2|Syria Coele,Euphratensis
297 324|2|Phoenice,Augusta Libanensis
325 395|2|Phoenice=Phoenice,Phoenice=Augusta Libanensis
297 395|2|Mesopotamia=Mesopotamia
297 362|2|Mesopotamia=Nisibis
297 313|2|Aegyptus=Aegyptus Iovia,Aegyptus=Aegyptus Herculia
314 324|2|Aegyptus Iovia,Aegyptus Herculia
325 395|2|Aegyptus=Aegyptus Iovia
325 340|2|Aegyptus=Aegyptus Herculia
341 395|2|Augustamnica=Aegyptus Herculia'''
# Rival rulers: first and last year | English | German | colour | areas. A * stands for the rest of the state.
north=f'{gaul},Gallia Narbonensis,{spain},{illyricum},{italia},{cisalpina}'
rulers=f'''
-80 -72|Sertorius|Sertorius|3|Citerior,Lusitania
-80 -72|The Senate in Rome|Der Senat in Rom|0|*
-49 -49|Caesar|Caesar|0|{gaul},Gallia Narbonensis,{cisalpina},Ora Dalmatica
-49 -49|Pompey and the Senate|Pompeius und der Senat|2|*
-48 -46|Caesar|Caesar|0|*
-48 -46|Followers of Pompey|Anhänger des Pompeius|2|{africa},Numidia
-42 -42|Octavian, Antony and Lepidus|Octavian, Antonius und Lepidus|0|*
-42 -42|Brutus and Cassius|Brutus und Cassius|2|{greece},Asia,Bithynia,Pontus,{cappadocia},Galatia,Lycaonia,Lycia,Pamphylia,Cilicia,Cilicia Aspera,Commagene,Syria Coele,Syria Phoenice,Syria Palaestina
-42 -42|Sextus Pompey|Sextus Pompeius|3|Sicilia
-40 -36|Octavian|Octavian|0|{north}
-40 -36|Lepidus|Lepidus|4|{africa},Numidia
-40 -36|Sextus Pompey|Sextus Pompeius|3|Sicilia,Corsica,Sardinia
-40 -36|Antony|Antonius|2|*
-35 -31|Octavian|Octavian|0|{north},Sicilia,Corsica,Sardinia,{africa},Numidia,Mauretania Caesariensis,Mauretania Severiana,Mauretania Tingitana
-35 -31|Antony and Cleopatra|Antonius und Kleopatra|2|*
260 268|Gallic Empire|Gallisches Sonderreich|3|{gaul},Gallia Narbonensis,{spain},{britain}
260 268|Emperor in Rome|Kaiser in Rom|0|*
269 269|Gallic Empire|Gallisches Sonderreich|3|{gaul},{britain}
269 269|Emperor in Rome|Kaiser in Rom|0|*
270 272|Gallic Empire|Gallisches Sonderreich|3|{gaul},{britain}
270 272|Zenobia of Palmyra|Zenobia von Palmyra|2|Cilicia,Cilicia Aspera,Lycaonia,Galatia,{cappadocia},Commagene,Palmyrene,Dura,Syria Coele,Syria Phoenice,Syria Palaestina,Arabia,Osroene,Mesopotamia,Nisibis,Aegyptus,Marmarica,Dodekaschoinos
270 272|Emperor in Rome|Kaiser in Rom|0|*
273 274|Gallic Empire|Gallisches Sonderreich|3|{gaul},{britain}
273 274|Emperor in Rome|Kaiser in Rom|0|*
286 296|Carausius and Allectus|Carausius und Allectus|3|{britain}
286 296|Diocletian and his fellow emperors|Diokletian und seine Mitkaiser|0|*'''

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

def parts(g,kind):return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    result,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if result and (a,b)==(x,y):continue
        result+=[a-x,b-y];x,y=a,b
    return result

# The smallest areas, each with its name before and after Diocletian. The last one is the land outside.
cells=[(base,after,shapely.from_wkt(g)) for base,after,g in json.loads((source/'rome-cells.json').read_text())]
cells.sort(key=lambda c:not(c[0] or c[1]))
shapes=[c[2] for c in cells];world=len(cells)-1
known=defaultdict(list),defaultdict(list)
for i,c in enumerate(cells[:-1]):
    for k in 0,1:
        if c[k]:known[k][c[k]].append(i)
assert shapely.coverage_is_valid(shapes)
# The same borders for all, coarser from afar. The viewer needs no points closer than a pixel.
fine,middle,coarse=(shapely.coverage_simplify(shapes,t) for t in (.0015,.003,.012))
state=unary_union(shapes[:-1])
land=unary_union(shapes)

# Lands held for a few years only.
outer=[]
def outside(name,area):
    known[0][name]=[len(cells)-1+len(outer)]
    outer.append(unary_union([p for p in parts(area.difference(state.buffer(.0005)),'Polygon') if p.area>.001]))
elbe=[l for f in json.load(open(source/'ne_10m_rivers_lake_centerlines.geojson'))['features'] if f['properties']['name']=='Elbe' for l in parts(shape(f['geometry']),'LineString') if len(l.coords)>9]
# From the mouth to the mountains. The pieces of the river run upstream or downstream.
bank=[p for l in sorted(elbe,key=lambda l:l.centroid.x) for p in (l.coords if l.coords[0][0]<l.coords[-1][0] else l.coords[::-1]) if p[0]<14.2]
outside('Germania Magna',Polygon([(8.6,54),(9.3,53.88)]+bank+[(13.4,50.45),(12.3,50.2),(11.6,49.6),(11.8,49.05),(9.5,48.9),(8,50),(6.5,51),(4.5,52),(4,53),(6.5,54)]).buffer(0)&land)
extent=unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(glob.glob(str(awmc/'Cultural-Data/political_shading/roman_empire_ce_117_extent/*.geojson'))[0]))['features']])
outside('Armenia',extent&box(36,36.5,46,43)&land)
outside('Assyria',Polygon([(40.8,34.85),(41.1,34.3),(42.6,33.5),(43.6,32.7),(44.3,32.2),(45,32.4),(45.1,33.2),(44.4,34.1),(43.8,35.3),(43.2,36.2),(42.6,36.6),(41.9,36.4)])&land)
total=world+len(outer)

def rings(area,unit,least):
    return [pack(r.coords,unit) for p in parts(area,'Polygon') if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>.01]]]
def label(area,at):
    """Position of a name and the room for it, measured like shape() in src/vectorMap.js."""
    main=max(parts(area,'Polygon'),key=lambda p:p.area)
    if not at:at=[round(c,2) for c in shapely.maximum_inscribed_circle(main,.02).coords[0]]
    west,south,east,north=main.bounds
    return at,round(((east-west)**2+(north-south)**2)**.5*.8,2)
def index(names,k=0):return [i for n in names for i in known[k][n]]
everything=[*shapes[:-1],*outer]
table=[]
def add(first,last,status,name,at,tint,found):
    assert found,name
    at,reach=label(unary_union([everything[i] for i in found]),at)
    table.append([first,last,status,name,*at,tint,found,reach])
for row in units.strip().splitlines():
    when,name,at,tint,names=row.split('|')
    first,last,status=when.split();names=names.split(',')
    assert all(n in known[0] for n in names),[n for n in names if n not in known[0]]
    add(int(first),int(last),status,name,[float(c) for c in at.split(',')] if at else None,int(tint),index(names))
for row in late.strip().splitlines():
    when,tint,names=row.split('|')
    joined=defaultdict(list)
    for n in names.split(','):name,_,area=n.partition('=');joined[name].append(area or name)
    for name,own in joined.items():
        assert all(n in known[1] for n in own),own
        add(*map(int,when.split()),'r',name,None,int(tint),index(own,1))
# Every area that has a late name belongs to the empire of 300, and each to one province a year.
for year in range(-91,396):
    now=[i for u in table if u[0]<=year<=u[1] for i in u[7]]
    assert len(now)==len(set(now)),(year,{cells[i][:2] for i in now if now.count(i)>1})
    if year==300:assert set(now)=={i for i,c in enumerate(cells[:-1]) if c[1]},[cells[i][:2] for i,c in enumerate(cells[:-1]) if c[1] and i not in now]
powers=[]
for row in rulers.strip().splitlines():
    when,en,de,tint,names=row.split('|')
    powers.append([*map(int,when.split()),en,de,int(tint),[] if names=='*' else index(names.split(','))])

# Lines between two areas, and along the frontier (-2). The coast is no border.
sides=defaultdict(list)
for i,g in enumerate(middle):
    for p in parts(g,'Polygon'):
        for r in p.exterior,*p.interiors:
            c=[(round(x,7),round(y,7)) for x,y in r.coords]
            for a,b in zip(c,c[1:]):sides[min(a,b),max(a,b)].append(i)
shared=defaultdict(list)
for edge,(a,*b) in sides.items():
    if b and b[0]!=a:shared[min(a,b[0]),max(a,b[0])].append(edge)
lines=[(a,-2 if b==world else b,l) for (a,b),edges in sorted(shared.items()) for l in parts(linemerge(edges) if len(edges)>1 else shapely.LineString(edges[0]),'LineString') if l.length>.01]

# Neighbours of one year should differ in colour. The later provinces share the colour of their diocese.
seen=set()
for year in range(-91,297):
    owner={i:u for u in table if u[0]<=year<=u[1] for i in u[7]}
    for a,b,_ in lines:
        x,y=owner.get(a),owner.get(b)
        if x and y and x[3]!=y[3] and x[6]==y[6] and (x[3],y[3]) not in seen:seen.add((x[3],y[3]));print('same colour in',year,x[3],y[3])

def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB')
save('phases.json',{'units':table,'rulers':powers,'founded':founded,
    'areas':[rings(g,1000,.0008) for g in [*coarse[:-1],*[g.simplify(.012) for g in outer]]],
    'lines':[[a,b]+pack(l.coords,1000) for a,b,l in lines]})
save('phases-detail.json',{'areas':[rings(g,10000,.0001) for g in [*fine[:-1],*[g.simplify(.0015) for g in outer]]]})

# The map of 200 CE: provinces, borders between them, regions of Italy, frontier and the walls from rome.py.
provinces={}
for u in table:
    if u[0]<=200<=u[1]:provinces.setdefault(u[3],[*u[3:7],[]])[4].extend(u[7])
owner={i:p[0] for p in provinces.values() for i in p[4]}
def borders(tolerance):
    found=[]
    for a,b,l in lines:
        x,y=owner.get(a),owner.get(b)
        kind=0 if x and y and x!=y else 2 if x!=y else 1 if x=='Italia' and cells[a][0]!=cells[b][0] else None
        if kind is not None:found.append([kind]+pack(l.simplify(tolerance).coords,1000))
    return found
def joined(kind,p):return unary_union([kind[i] for i in p[4]])
# map.json and detail.json for the Apple TV app hold the roads as well, so their outlines must be shorter.
rough,plain=(shapely.coverage_simplify(shapes,t) for t in (.02,.008))
for name,kind,tolerance in ('map',rough,.006),('land',coarse,0),('detail',plain,None),('land-detail',fine,None):
    data=json.loads((out/f'{name}.json').read_text())
    if tolerance is None:data['provinces']=[rings(joined(kind,p),10000,.0002) for p in provinces.values()]
    else:
        data['provinces']=[[*p[:4],rings(joined(kind,p),1000,.0008)] for p in provinces.values()]
        data['borders']=borders(tolerance)+[b for b in data['borders'] if b[0]==3]
    save(f'{name}.json',data)
