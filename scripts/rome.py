#!/usr/bin/env python3
"""Build the vector map of the Roman Empire in public/rome. Needs shapely.

Usage: python3 scripts/rome.py ROADS_GPKG PLEIADES_ZIP AWMC_FOLDER LAND_GEOJSON
  ROADS_GPKG     itinere_roads.gpkg from https://doi.org/10.5281/zenodo.17122148 (CC BY 4.0)
  PLEIADES_ZIP   release 4.1 from https://doi.org/10.5281/zenodo.15540082 (CC BY 3.0)
  AWMC_FOLDER    clone of https://github.com/AWMC/geodata (ODbL)
  LAND_GEOJSON   ne_10m_land.geojson from Natural Earth (public domain)
"""
import collections,csv,io,json,math,sqlite3,struct,sys,zipfile
from pathlib import Path
import shapely
from shapely.geometry import LineString,Point,box,shape
from shapely.ops import linemerge,polygonize,unary_union
from shapely.strtree import STRtree
from realms import coarse

root=Path(__file__).resolve().parents[1]
gpkg,pleiades,awmc,ne=map(Path,sys.argv[1:5])

# Latin name, label position, colour group. Neighbours never share a group.
provinces='''
Britannia|-1.6,52.9|0
Lusitania|-7,39.4|1
Hispania Tarraconensis|-3,41.3|2
Baetica|-5,37.6|0
Gallia Aquitania|1.2,45.6|0
Gallia Lugdunensis|0.6,48.1|3
Gallia Narbonensis|4.6,43.9|1
Gallia Belgica|4.3,49.5|2
Germania Inferior|5.6,51.3|4
Germania Superior|7.2,48.2|0
Raetia|10.6,48|2
Alpes Poeninae|7.4,46.2|3
Alpes Cottiae|6.8,45|2
Alpes Maritimae|6.9,44.1|4
Italia|12.6,43.1|0
Corsica et Sardinia|9.1,40.2|2
Sicilia|14.2,37.5|3
Noricum|14,47.4|1
Pannonia Superior|16.9,46.7|2
Pannonia Inferior|18.6,46.3|3
Dalmatia|17.6,43.9|1
Dacia|23.8,45.8|0
Moesia Superior|21.4,43.6|2
Moesia Inferior|26.6,43.7|3
Thracia|25.6,42.1|1
Macedonia|22,41|0
Epirus|20.6,39.6|3
Achaia|22.4,38.1|2
Asia|28.6,38.7|0
Pontus et Bithynia|32,41.1|2
Galatia et Cappadocia|33,39.1|3
Lycia et Pamphylia|30.4,36.9|1
Cilicia|34,36.8|0
Cyprus|33.1,35|2
Syria Coele|38,35.7|2
Syria Phoenice|36.7,34|3
Syria Palaestina|34.95,31.9|0
Arabia|36.2,31|1
Osroene|39.2,36.8|3
Mesopotamia|41.4,36.5|0
Aegyptus|30.2,28.4|2
Creta et Cyrenaica|21.6,31.6|0
Africa Proconsularis|10,34.3|1
Numidia|7,35.2|3
Mauretania Caesariensis|2.5,35.6|0
Mauretania Tingitana|-5.3,34.7|1'''
# Extra points for provinces that the source divides or splits by water.
also={'Italia':[(8,45.5),(8.6,44.6),(10.6,44.7),(12.6,45.9),(11.2,43),(13.3,43.2),(13.6,41.6),(16.2,41),(16.3,39.4),(14.2,42.1),(16,40)],
 'Creta et Cyrenaica':[(24.9,35.2)],'Corsica et Sardinia':[(9.1,42.2)],'Hispania Tarraconensis':[(2.9,39.6)],'Arabia':[(34.5,30)],
 'Asia':[(28.2,36.3)],'Pontus et Bithynia':[(30.5,40.6)]}
# Name to print, approximate position to find it in Pleiades, words in its Pleiades title.
capitals='''
Roma 12.5 41.9 Roma
Alexandria 29.9 31.2 Alexandria
Antiochia 36.2 36.2 Antioch
Carthago 10.3 36.85 Carthago
Ephesus 27.35 37.95 Ephes
Athenae 23.72 37.97 Athenae
Corinthus 22.88 37.9 Corinth
Thessalonica 22.95 40.64 Thessalonica
Byzantium 28.98 41 Constantinopolis
Londinium -.09 51.51 Londinium
Lugdunum 4.82 45.76 Lugdunum
Burdigala -.57 44.84 Burdigala
Narbo 3 43.18 Narbo
Durocortorum 4.03 49.25 Durocortorum
Colonia Agrippina 6.96 50.94 Agrippin
Mogontiacum 8.27 50 Mogontiacum
Augusta Vindelicum 10.9 48.37 Vindelic
Virunum 14.36 46.7 Virunum
Carnuntum 16.86 48.11 Carnuntum
Aquincum 19.05 47.56 Aquincum
Salona 16.48 43.54 Salon
Sarmizegetusa 22.79 45.52 Sarmi
Viminacium 21.22 44.74 Viminacium
Tomis 28.66 44.17 Tomis
Perinthus 27.95 40.97 Perinthus
Nicomedia 29.92 40.77 Nicomedia
Ancyra 32.86 39.94 Ancyra
Caesarea Mazaca 35.48 38.72 Mazaka
Tarsus 34.9 36.92 Tars
Paphus 32.41 34.76 Paph
Caesarea Maritima 34.89 32.5 Caesarea
Bostra 36.48 32.52 Bostra
Tyrus 35.2 33.27 Tyr
Edessa 38.79 37.16 Edessa
Nisibis 41.22 37.07 Nisibis
Gortyn 24.95 35.06 Gortyn
Syracusae 15.29 37.06 Syracus
Caralis 9.11 39.22 Caralis
Corduba -4.78 37.88 Corduba
Emerita Augusta -6.34 38.92 Emerita
Tarraco 1.25 41.12 Tarraco
Lambaesis 6.26 35.49 Lambaesis
Caesarea 2.19 36.61 Iol
Tingi -5.8 35.79 Tingi
Mediolanum 9.19 45.46 Mediolan
Aquileia 13.37 45.77 Aquileia'''
cities='''
Ostia 12.29 41.75 Ostia
Neapolis 14.26 40.85 Neapolis
Capua 14.25 41.08 Capua
Brundisium 17.94 40.64 Brundisium
Tarentum 17.23 40.47 Tarent
Rhegium 15.65 38.11 Regium
Beneventum 14.78 41.13 Beneventum
Ravenna 12.2 44.42 Ravenna
Ariminum 12.57 44.06 Ariminum
Ancona 13.51 43.62 Ancon
Bononia 11.34 44.49 Bononia
Genua 8.93 44.41 Genua
Verona 10.99 45.44 Verona
Patavium 11.88 45.41 Patavium
Augusta Taurinorum 7.68 45.07 Taurinorum
Pisae 10.4 43.72 Pisae
Panormus 13.36 38.12 Pan(h)orm
Messana 15.55 38.19 Messana
Massilia 5.37 43.3 Massalia
Arelate 4.63 43.68 Arelate
Nemausus 4.36 43.84 Nemausus
Tolosa 1.44 43.6 Tolosa
Vienna 4.87 45.52 Vienna
Augustodunum 4.3 46.95 Augustodunum
Lutetia 2.35 48.85 Lutetia
Rotomagus 1.1 49.44 Rotomagus
Augusta Treverorum 6.64 49.75 Treverorum
Gesoriacum 1.61 50.73 Gesoriacum
Vesontio 6.03 47.24 Vesontio
Genava 6.15 46.2 Genava
Augusta Raurica 7.72 47.53 Raurica
Camulodunum .9 51.89 Camulodunum
Aquae Sulis -2.36 51.38 Sulis
Lindum -.54 53.23 Lindum
Dubris 1.31 51.13 Dubris
Gades -6.29 36.53 Gad
Hispalis -5.99 37.39 Hispalis
Carthago Nova -.98 37.6 Nova
Valentia -.38 39.48 Valentia
Saguntum -.28 39.68 Sagunt
Barcino 2.18 41.38 Barcino
Caesaraugusta -.88 41.66 Caesar
Toletum -4.02 39.86 Toletum
Olisipo -9.13 38.71 Olisipo
Bracara Augusta -8.43 41.55 Bracara
Asturica Augusta -6.05 42.46 Asturica
Lucus Augusti -7.56 43.01 Lucus
Emona 14.5 46.05 Emona
Siscia 16.37 45.48 Siscia
Sirmium 19.61 44.98 Sirmium
Savaria 16.62 47.23 Savaria
Naissus 21.9 43.32 Naissus
Serdica 23.32 42.7 Serdica
Philippopolis 24.75 42.15 Philippopolis
Hadrianopolis 26.56 41.68 Hadrianoup
Dyrrachium 19.45 41.31 Dyrr(h)
Philippi 24.28 41.01 Philippi
Nicopolis 20.73 39.01 Nicopolis
Patrae 21.73 38.25 Patra
Sparta 22.42 37.08 Spart
Pergamum 27.18 39.13 Pergam
Smyrna 27.14 38.42 Smyrna
Sardis 28.04 38.49 Sard
Miletus 27.28 37.53 Milet
Rhodus 28.22 36.44 Rhodos
Nicaea 29.72 40.43 Nicaea
Sinope 35.15 42.02 Sinope
Trapezus 39.72 41 Trapez
Iconium 32.49 37.87 Iconium
Attalea 30.7 36.88 Attale
Perge 30.85 36.96 Perg
Salamis 33.9 35.18 Salamis
Seleucia Pieria 35.93 36.12 Seleukeia
Laodicea 35.78 35.52 Laodic
Beroea 37.16 36.2 Bero
Apamea 36.4 35.42 Apame
Emesa 36.72 34.73 Emesa
Palmyra 38.27 34.55 Palmyra
Damascus 36.3 33.51 Damascus
Berytus 35.5 33.9 Beirut
Dura-Europos 40.73 34.75 Europos
Aelia Capitolina 35.23 31.78 Hierosolyma
Gaza 34.46 31.5 Gaza
Petra 35.44 30.33 Petra
Pelusium 32.57 31.04 Pelusium
Memphis 31.25 29.85 Memphis
Ptolemais 31.8 26.48 Ptolemais
Thebae 32.64 25.7 Theba
Syene 32.9 24.09 Syene
Berenice 35.47 23.91 Berenic
Cyrene 21.86 32.82 Cyrene
Leptis Magna 14.29 32.64 Lepcis
Oea 13.19 32.9 Oea
Hadrumetum 10.64 35.83 Hadrumet
Thysdrus 10.71 35.3 Thysdrus
Utica 10.06 37.06 Utica
Hippo Regius 7.75 36.88 Hippo Regius
Cirta 6.61 36.37 Cirta
Thamugadi 6.47 35.48 Thamugadi
Theveste 8.12 35.4 Theveste
Sitifis 5.41 36.19 Sitifis
Volubilis -5.55 34.07 Volubilis'''
# Bases of the legions around 200 CE.
legions='''
Eburacum -1.08 53.96 Eburacum VI Victrix
Deva -2.89 53.19 Deva XX Valeria Victrix
Isca -2.96 51.61 Isca II Augusta
Vetera 6.47 51.64 Vetera XXX Ulpia Victrix
Bonna 7.1 50.74 Bonna I Minervia
Mogontiacum 8.27 50 Mogontiacum XXII Primigenia
Argentorate 7.75 48.58 Argentorat VIII Augusta
Castra Regina 12.1 49.02 Regin III Italica
Lauriacum 14.47 48.22 Lauriacum II Italica
Vindobona 16.37 48.21 Vindobona X Gemina
Carnuntum 16.86 48.11 Carnuntum XIV Gemina
Brigetio 18.19 47.73 Brigetio I Adiutrix
Aquincum 19.05 47.56 Aquincum II Adiutrix
Singidunum 20.45 44.82 Singidunum IV Flavia
Viminacium 21.22 44.74 Viminacium VII Claudia
Novae 25.39 43.61 Novae I Italica
Durostorum 27.26 44.12 Durostorum XI Claudia
Potaissa 23.77 46.57 Potaissa V Macedonica
Apulum 23.57 46.07 Apulum XIII Gemina
Satala 39.6 40.03 Satala XV Apollinaris
Melitene 38.36 38.38 Melitene XII Fulminata
Samosata 38.48 37.55 Samosata XVI Flavia
Zeugma 37.87 37.06 Zeugma IV Scythica
Raphaneae 36.35 34.94 Raphan III Gallica
Legio 35.17 32.57 Legio VI Ferrata
Lambaesis 6.26 35.49 Lambaesis III Augusta
Legio -5.57 42.6 Legio VII Gemina
Singara 41.86 36.32 Singara I Parthica
Castra Albana 12.66 41.73 Albana II Parthica'''

def polygons(path):
    return [shape(f['geometry']) for f in json.load(open(path))['features']]
def parts(g,kind):
    return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y]
        x,y=a,b
    return out

folder=awmc/'Cultural-Data/political_shading'
window=box(-26,20,58,60)
empire=unary_union([p.buffer(0) for p in polygons(folder/'roman_empire_ce_200_extent/roman_empire_ce_200_extent.geojson')])
# The source keeps southern Scotland, which Rome had left in the 160s. The frontier was Hadrian's Wall again.
empire=empire.difference(shapely.Polygon([(-10,54.4),(-5.6,54.45),(-4.4,54.6),(-3.7,54.78),(-3.2,54.93),(-2.9,54.98),(-1.4,54.99),(5,55),(5,58),(-10,58)]))
near=empire.simplify(.05).buffer(.4,quad_segs=2)
land=unary_union([p.simplify(.0015).buffer(0).intersection(window) for p in polygons(ne)]).intersection(near)
land=unary_union([p for p in parts(land,'Polygon') if p.area>.0003])
coast=unary_union([l for l in parts(land.boundary,'LineString')]).difference(near.boundary.buffer(.01,quad_segs=1))
lines=[l for l in polygons(folder/'roman_empire_ce_200_provinces/roman_empire_ce_200_provinces.geojson') if l.length]
lines=parts(linemerge(unary_union(lines)),'LineString')
# The source leaves the straits and the Gulf of Issus open.
straits=[LineString(l) for l in ([(25.9,39.95),(26.2,40.05),(26.45,40.2),(26.75,40.45),(27.5,40.7),(28.6,40.8),(28.95,40.98),(29.08,41.1),(29.2,41.4)],[(28.83,40.37),(28.6,40.85)],[(36.35,36.77),(36.25,36.67),(35.5,36.4)],[(33,30.12),(32.65,29.83),(32.5,29.4)],[(34,31.15),(34.1,31.25),(34.2,31.5)])]
def longer(line,by=.35):
    c=[p[:2] for p in line.coords]
    def beyond(a,b):
        d=math.dist(a,b) or 1
        return b[0]+(b[0]-a[0])/d*by,b[1]+(b[1]-a[1])/d*by
    return LineString([beyond(c[1],c[0])]+c+[beyond(c[-2],c[-1])])
cells=[c for c in polygonize(unary_union([longer(l) for l in lines]+straits+[empire.boundary])) if empire.contains(c.representative_point())]
names={}
seeds=[]
for row in provinces.strip().splitlines():
    name,at,group=row.split('|')
    at=tuple(map(float,at.split(',')))
    names[name]=[at,int(group)]
    seeds+=[(name,Point(p)) for p in [at]+also.get(name,[])]
owned=collections.defaultdict(list)
rest=[]
for cell in cells:
    found={name for name,p in seeds if cell.contains(p)}
    if len(found)>1:print('undivided:',found)
    if found:owned[found.pop()].append(cell)
    else:rest.append(cell)
for name in names:
    if name not in owned:print('no area for',name)
blocks={name:unary_union(g) for name,g in owned.items()}
for cell in rest:
    if cell.area>.15:print('unnamed cell',round(cell.area,2),cell.representative_point())
    name=min(blocks,key=lambda n:blocks[n].distance(cell))
    owned[name].append(cell)
blocks={name:unary_union(g) for name,g in owned.items()}
# The source coast is general. Carry each province to the finer Natural Earth coast.
rough=coast.simplify(.02)
shore=rough.buffer(.14,quad_segs=2)
missing=land.intersection(empire.buffer(.13,quad_segs=2)).difference(empire).intersection(shore)
areas={}
for name,area in blocks.items():
    gap=missing.intersection(area.buffer(.13,quad_segs=2))
    missing=missing.difference(gap)
    areas[name]=area.intersection(land).union(gap).buffer(.002,quad_segs=1).buffer(-.002,quad_segs=1)
inland=rough.buffer(.1,quad_segs=2)
def inside(line):return linemerge(l) if (l:=line.difference(inland)).geom_type=='MultiLineString' else l
frontier=inside(empire.boundary)
border=[]
edge=empire.boundary.buffer(.05)
italy=blocks['Italia'].buffer(-.05)
for line in lines:
    line=line.intersection(land.buffer(.02)).difference(edge)
    border+=[(0 if part.intersection(italy).length<part.length/2 else 1,part) for part in parts(line,'LineString') if part.length>.03]
# The source mixes periods. Keep the barriers in use around 200: Hadrian's Wall, the Upper German
# and Raetian limes, the African fossatum and the limes on the lower Olt.
barriers=unary_union([box(-3.8,54.6,-1.2,55.2),box(7,48.6,12.2,50.7),box(4.5,34,9,36.2),box(24.3,43.5,26,46)])
walls=[p for g in polygons(awmc/'Cultural-Data/walls/walls.geojson') for p in parts(g,'LineString') if p.within(barriers)]

# Roads. The source uses the World Mercator projection on the WGS 84 ellipsoid.
def degrees(x,y,a=6378137,e=.0818191908426):
    t=math.exp(-y/a);phi=math.pi/2-2*math.atan(t)
    for _ in range(5):
        s=e*math.sin(phi);phi=math.pi/2-2*math.atan(t*((1-s)/(1+s))**(e/2))
    return math.degrees(x/a),math.degrees(phi)
roads=[]
rows=sqlite3.connect(gpkg).execute('select geom,Type,Segment_s from itinere_roads_simplify')
for blob,kind,certainty in rows:
    head=8+[0,32,48,48,64][blob[3]>>1&7]
    geometry=shapely.force_2d(shapely.from_wkb(blob[head:]))
    style=2 if certainty=='Hypothetical' else 0 if kind=='Main Road' else 1
    for part in parts(geometry,'LineString'):
        roads.append((style,LineString([degrees(*p) for p in part.coords])))
print(len(roads),'road sections')
overview=[]
for style in 0,1:
    merged=linemerge([l for s,l in roads if s==style])
    overview+=[[style]+pack(l.simplify(.02).coords,1000) for l in parts(merged,'LineString') if l.length>(.1 if style else 0)]

# Places
archive=zipfile.ZipFile(pleiades)
def table(name):
    member=next(n for n in archive.namelist() if n.endswith('/data/gis/'+name+'.csv'))
    return csv.DictReader(io.TextIOWrapper(archive.open(member),'utf-8-sig'))
kinds=collections.defaultdict(set)
for r in table('places_place_types'):kinds[r['place_id']].add(r['place_type'])
links=collections.Counter(r['connects_to'].rsplit('/',1)[-1] for r in table('connections'))
roman=set()
for name in 'names','location_points':
    for r in table(name):
        try:
            if float(r['year_after_which'])<=250 and float(r['year_before_which'])>=150:roman.add(r['place_id'])
        except ValueError:pass
known={r['id']:(r['title'],float(r['representative_longitude']),float(r['representative_latitude'])) for r in table('places') if r['representative_longitude']}
places,used=[],set()
def add(rank,line,note=False):
    words=line.split()
    i=next(i for i,w in enumerate(words) if w.lstrip('-').replace('.','').isdigit())
    name,x,y=' '.join(words[:i]),float(words[i]),float(words[i+1])
    if note:key,extra=words[i+2],' '.join(words[i+3:])
    else:key,extra=' '.join(words[i+2:]),''
    near=[k for k,(t,a,b) in known.items() if key.lower() in t.lower() and math.hypot(a-x,b-y)<.35 and kinds[k]&{'settlement','fort','fort-2','urban','port','station','bath'}]
    if not near:print('not in Pleiades:',name);return
    best=min(near,key=lambda k:(-links[k]*.02+math.hypot(known[k][1]-x,known[k][2]-y)))
    _,a,b=known[best]
    old=next((p for p in places if p[0]==best),None)
    if old:old[5]=extra or old[5];return
    used.add(best);places.append([best,rank,a,b,name,extra])
for row in capitals.strip().splitlines():add(0,row)
for row in cities.strip().splitlines():add(1,row)
for row in legions.strip().splitlines():add(1,row,True)
reach=empire.buffer(.1)
shapely.prepare(reach)
network=STRtree([l for _,l in roads])
main=STRtree([l for s,l in roads if s==0])
taken=[(p[2],p[3]) for p in places]
# Pleiades puts the older Greek, Etruscan or Italic name first here.
latin={'Akragas':'Agrigentum','Dikaiarcheia':'Puteoli','Poseidonia':'Paestum','Katane':'Catina','Tarchna':'Tarquinii',
'Velzna':'Volsinii Veteres','Abrotonum':'Sabratha','Fufluna':'Populonium','Hydata Hypsitana':'Forum Traiani',
'Nequinum':'Narnia','Sybaris':'Copia','Aurinia':'Saturnia'}
def clean(title):
    title=title.split('/')[0].replace('Col. ','').replace(' (settlement)','')
    name=title.split(' (')[0].strip('*?‘’ ').translate({40:None,41:None,91:None,93:None})
    name=name[:1]+name[1:2].lower()+name[2:]
    return latin.get(name,name)
for k,(title,x,y) in sorted(known.items(),key=lambda p:-links[p[0]]):
    fort=bool(kinds[k]&{'fort','fort-2'})
    if k in used or k not in roman or not(fort or kinds[k]&{'settlement','urban','station','port'}):continue
    name=clean(title)
    if not name or len(name)>26 or not name[0].isupper() or any(c in name for c in '[]?*.…0123456789') or 'nnamed' in name or 'ettlement' in name or name=='Untitled':continue
    p=Point(x,y)
    if not reach.contains(p) or not len(network.query(p,'dwithin',.03)):continue
    if any(abs(a-x)<.02 and abs(b-y)<.02 for a,b in taken):continue
    taken.append((x,y))
    rank=2 if links[k]>1 else 3 if len(main.query(p,'dwithin',.03)) else 4
    places.append([k,rank,x,y,name,'fort' if fort else ''])
places.sort(key=lambda p:p[1])

def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*p.interiors]]
out=root/'public/rome'
out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB')
save('map.json',{
    'provinces':[[name,*names[name][0],names[name][1],rings(area,.02,1000,.002)] for name,area in areas.items()],
    'borders':[[kind]+pack(l.simplify(.003).coords,1000) for kind,l in border]+[[2]+pack(l.simplify(.003).coords,1000) for l in parts(frontier,'LineString') if l.length>.05]+[[3]+pack(l.simplify(.001).coords,1000) for l in walls],
    'roads':overview,
    'places':[[p[1],round(p[2],4),round(p[3],4),p[4],p[5],int(p[0])] for p in places]})
save('detail.json',{
    'provinces':[rings(area,.002,10000,.0001) for area in areas.values()],
    # On a grid of about 20 m, which keeps the file well under its limit of 900 KB gzipped.
    'roads':[[style]+coarse(pack(l.simplify(.0008).coords,10000),2) for style,l in roads]})
# The Apple TV app reads the files above. On the web roads.py gives the roads, so its files have none.
for name,short in ('map','land'),('detail','land-detail'):
    data=json.loads((out/f'{name}.json').read_text());del data['roads']
    save(short+'.json',data)
print(collections.Counter(p[1] for p in places))
