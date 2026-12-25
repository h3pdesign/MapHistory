#!/usr/bin/env python3
"""Lay the borders of data/roman-borders.txt along rivers and crests: python3 scripts/romeborders.py SOURCES

SOURCES holds from Natural Earth (public domain) ne_10m_land.geojson, ne_10m_rivers_lake_centerlines.geojson and
ne_10m_rivers_europe.geojson, and terrain/7-X-Y.png, Terrain Tiles of zoom 7, which are downloaded if missing.
Writes SOURCES/rome-cells.json, the smallest areas that these borders enclose. Each has a name for the borders from
Augustus to 293 and one for the provinces of Diocletian. scripts/romephases.py puts the provinces together from them.

Between the exact places of the list a border takes the easiest way, where rivers and crests are easy and straight
lines across open country are not. So it looks natural but is approximate, not surveyed. TOWNS holds places whose
province is known, and the script says which of them lie on the wrong side.
Needs numpy, scipy, scikit-image, OpenCV, Pillow and shapely 2.1. Takes about a minute.
"""
import json,math,sys,urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import shapely
from PIL import Image
from scipy import ndimage
from shapely.geometry import LineString,Point,box,shape
from skimage.graph import MCP_Geometric

root=Path(__file__).resolve().parents[1]
WINDOW=box(-12,21.5,46,57)
ZOOM,COUNT=7,2**7
column=lambda lon:(np.asarray(lon,float)+180)/360*COUNT
row=lambda lat:(1-np.arcsinh(np.tan(np.radians(np.asarray(lat,float))))/math.pi)/2*COUNT
LEFT,RIGHT,TOP,BOTTOM=int(column(-12)),int(column(46)),int(row(57)),int(row(21.5))
HEIGHT,WIDTH=(BOTTOM-TOP+1)*256,(RIGHT-LEFT+1)*256

# A place inside each area. Several places can share a name.
BASE='''
Britannia|-.3,51.6
Lindum|-.3,53.1
Trisantona|-1.2,53.1
Brigantia|-1.7,54.3
Cambria|-3.7,52.4
Dumnonia|-3.6,51;-2.2,52.7
Caledonia|-3.8,55.4
Citerior|-1.2,41.2;-1,38.5
Callaecia|-6,42.8;-4,41.2
Baetica|-5,37.6
Lusitania|-7.4,39.6
Gallia Aquitania|1.2,45.6
Gallia Lugdunensis|.6,48.3
Gallia Narbonensis|4.6,43.9;2,43.3
Gallia Belgica|4,49.6;6.4,49
Germania Inferior|5.6,51.1
Rhenus|7,47.4;8,49.4
Agri Decumates|8.9,49.2
Danuvius|8.6,47.85
Raetia|10.6,47.8
Iller|9.6,47.9
Limes Raeticus|10.6,48.9
Alpes Poeninae|7.4,46.2;6.7,45.55
Alpes Cottiae|6.8,45
Alpes Maritimae|6.8,44.1
Italia|12.7,41.7
Etruria|11.3,43
Umbria|12.7,43.3
Picenum|13.4,43.1
Samnium|13.7,42.1
Apulia|16,41
Lucania|16.1,39.6
Aemilia|11,44.6
Liguria|8.5,44.6
Venetia|11.8,45.6
Transpadana|8.5,45.5
Corsica|9.1,42.2
Sardinia|9.1,40.2
Sicilia|14.2,37.5
Noricum|14,47.4
Pannonia Superior|16.6,46.7
Ager Brigetionis|18,47.4
Pannonia Inferior|18.6,46.3
Dalmatia|17.8,44.3
Ora Dalmatica|16.45,43.6;14.8,45.2
Dacia Superior|23.3,45.9;22,45.4
Dacia Inferior|23.8,44.9;25.4,45.8
Dacia Porolissensis|23.6,46.9
Transalutana|24.65,44.6
Moesia Superior|21.4,43.6
Moesia Inferior|24.5,43.45;28.3,44.3
Haemus|25,43.05
Thracia|25.6,42.1
Macedonia|22,41
Thessalia|22.2,39.5
Epirus|20.6,39.5
Achaia|22.6,38.6;22.2,37.3
Asia|28.6,38.7
Citerior|3,39.6;4.1,39.95;1.4,39
Macedonia|24.7,40.7
Bithynia|30.5,40.6
Pontus|34,41.8
Galatia|32.6,39.3;34,40.8
Pontus Interior|35.9,40.5
Pontus Polemoniacus|37.8,40.5
Armenia Minor|38.4,39.8
Cappadocia|35.5,38.7
Lycaonia|32.8,37.35
Lycia|29.7,36.6
Pamphylia|31,37.1
Cilicia|35.4,37.2
Cilicia Aspera|33.3,36.6
Cyprus|33.1,35
Creta|24.9,35.2
Syria Coele|36.7,35.8
Commagene|37.8,37.5
Dura|39.8,35.2
Syria Phoenice|36.2,33.8
Palmyrene|38.6,34.6
Syria Palaestina|34.95,31.9
Arabia|36.2,31
Hejaz|37,28
Osroene|39,36.6
Mesopotamia|40.5,37.3
Nisibis|41.8,36.7
Aegyptus|30.8,28.4
Dodekaschoinos|33,23.4
Marmarica|24,32
Cyrenaica|21.4,32.2
Limes Tripolitanus|13,30.8
Africa Vetus|10,36
Africa Nova|8.8,35.8
Numidia|6.8,35.6
Dimmidi|4.2,34.6
Mauretania Caesariensis|2.5,36.3;5.2,36.2
Mauretania Severiana|.6,35.2
Mauretania Tingitana|-5.4,34.6;-5.5,35.3
'''
LATE='''
Maxima Caesariensis|-.3,51.6
Britannia Prima|-3.6,52.3
Flavia Caesariensis|-.8,52.9
Britannia Secunda|-1.7,54.3
Baetica|-5,37.6
Lusitania|-7.4,39.6
Gallaecia|-7,42.6
Carthaginiensis|-2.8,39.5;3,39.6;4.1,39.95;1.4,39
Tarraconensis|0,41.7
Aquitanica Prima|2.3,46
Aquitanica Secunda|-.2,46
Novempopulana|0,43.6
Lugdunensis Prima|4.4,47.2
Lugdunensis Secunda|.4,48.5
Belgica Prima|6.3,49.2
Belgica Secunda|3.5,49.8
Germania Secunda|5.6,51.1
Germania Prima|7.7,49
Sequania|6.8,47.3
Viennensis|4.95,44.9
Narbonensis Prima|3,43.4
Narbonensis Secunda|6.3,43.6
Alpes Poeninae|7.4,46.2;6.7,45.55
Alpes Cottiae|6.8,45
Alpes Maritimae|6.8,44.1
Raetia|10.6,47.8
Noricum Ripense|14,48
Noricum Mediterraneum|14.2,46.8
Pannonia Prima|16.7,47.2
Savia|16.5,45.5
Pannonia Secunda|18.9,45.1
Valeria|18.5,46.5
Dalmatia|17.6,43.9
Praevalitana|19.6,42.6
Moesia Prima|21.2,44.2
Dardania|21,42.6
Dacia Ripensis|23.6,43.5
Dacia Mediterranea|22.9,42.6
Moesia Secunda|26,43.4
Scythia|28.3,44.4
Thracia|24.9,42.2
Haemimontus|27,42.2
Rhodope|25.3,41.2
Europa|27.4,41.2
Macedonia|22.3,41;24.7,40.7
Epirus Nova|20.1,41
Epirus Vetus|20.6,39.5
Thessalia|22.2,39.5
Achaia|22.6,38.6;22.2,37.3
Creta|24.9,35.2
Hellespontus|27.5,39.9
Asia|27.3,38.7;27.4,37.95
Lydia|28.3,38.5
Caria|28.2,37.3
Phrygia|29.9,38.9
Pisidia|31.6,38
Lycia et Pamphylia|30.4,36.9
Isauria|32.9,37
Cilicia|35.4,37.2
Cyprus|33.1,35
Bithynia|30.8,40.6
Paphlagonia|33.6,41.1
Galatia|32.6,39.6
Helenopontus|35.6,41
Pontus Polemoniacus|37.6,40.6
Armenia Minor|38.4,39.8
Cappadocia|35.5,38.7
Syria Coele|36.6,35.8
Euphratensis|38.1,36
Phoenice|35.9,34.1
Augusta Libanensis|37.4,34.1
Palaestina|34.95,31.9;35,30.5
Arabia|36.4,32.1
Osroene|39,36.6
Mesopotamia|40.5,37.3
Nisibis|41.8,36.7
Aegyptus Iovia|30.4,30.8
Aegyptus Herculia|30.9,29
Thebais|32.5,26
Libya Inferior|26.5,30.5
Libya Superior|21.4,32.2
Tripolitania|13,32
Byzacena|9.6,35
Africa Proconsularis|9.6,36.6
Numidia|6.8,35.6
Mauretania Sitifensis|5.2,36.2
Mauretania Caesariensis|2,36
Mauretania Tingitana|-5.5,35.3
Tuscia et Umbria|11.5,42.8
Flaminia et Picenum|13.1,43.2
Campania|14.4,41.2
Apulia et Calabria|16,41
Lucania et Bruttii|16.1,39.6
Aemilia et Liguria|10,44.8
Venetia et Histria|12,45.8
Corsica|9.1,42.2
Sardinia|9.1,40.2
Sicilia|14.2,37.5
'''
# Towns that lie close to a border, and the area to which they belong.
TOWNS='''
Lugdunum 4.82 45.76 Gallia Lugdunensis
Forum Segusiavorum 4.23 45.74 Gallia Lugdunensis
Cenabum 1.9 47.9 Gallia Lugdunensis
Caesarodunum .68 47.39 Gallia Lugdunensis
Iuliomagus -.55 47.47 Gallia Lugdunensis
Noviodunum Haeduorum 3.16 46.99 Gallia Lugdunensis
Augustobona 4.08 48.3 Gallia Lugdunensis
Iatinum 2.88 48.96 Gallia Lugdunensis
Rotomagus 1.1 49.44 Gallia Lugdunensis
Cabillonum 4.85 46.78 Gallia Lugdunensis
Caesaromagus 2.08 49.43 Gallia Belgica
Augustomagus 2.58 49.21 Gallia Belgica
Durocatalaunum 4.36 48.96 Gallia Belgica
Tullum 5.89 48.68 Gallia Belgica
Bagacum 3.79 50.3 Gallia Belgica
Divodurum 6.18 49.12 Gallia Belgica
Augusta Treverorum 6.64 49.75 Gallia Belgica
Atuatuca 5.46 50.78 Germania Inferior
Bonna 7.1 50.74 Germania Inferior
Andematunnum 5.33 47.87 Rhenus
Tabernae 7.36 48.74 Rhenus
Bingium 7.9 49.97 Rhenus
Noviodunum 6.24 46.38 Rhenus
Vesontio 6.03 47.24 Rhenus
Confluentes 7.6 50.36 Rhenus
Turicum 8.54 47.37 Rhenus
Nida 8.63 50.16 Agri Decumates
Vienna 4.87 45.52 Gallia Narbonensis
Genava 6.15 46.2 Gallia Narbonensis
Tolosa 1.44 43.6 Gallia Narbonensis
Alba 4.6 44.55 Gallia Narbonensis
Luteva 3.32 43.73 Gallia Narbonensis
Antipolis 7.12 43.58 Gallia Narbonensis
Cularo 5.72 45.19 Gallia Narbonensis
Condatomagus 3.08 44.1 Gallia Aquitania
Ruessium 3.77 45.1 Gallia Aquitania
Anderitum 3.35 44.72 Gallia Aquitania
Albiga 2.15 43.93 Gallia Aquitania
Lugdunum Convenarum .57 43.03 Gallia Aquitania
Limonum .34 46.58 Gallia Aquitania
Avaricum 2.4 47.08 Gallia Aquitania
Octodurus 7.07 46.1 Alpes Poeninae
Axima 6.69 45.55 Alpes Poeninae
Acaunum 7 46.22 Alpes Poeninae
Segusio 7.05 45.14 Alpes Cottiae
Brigantio 6.64 44.9 Alpes Cottiae
Eburodunum 6.5 44.57 Alpes Cottiae
Cemenelum 7.27 43.73 Alpes Maritimae
Dinia 6.23 44.09 Alpes Maritimae
Vintium 7.11 43.72 Alpes Maritimae
Pedo 7.49 44.33 Alpes Maritimae
Augusta Praetoria 7.32 45.74 Transpadana
Comum 9.08 45.81 Transpadana
Bergomum 9.67 45.7 Transpadana
Brixia 10.22 45.54 Venetia
Tridentum 11.12 46.07 Venetia
Emona 14.5 46.05 Venetia
Iulium Carnicum 13.02 46.47 Venetia
Curia 9.53 46.85 Raetia
Brigantium 9.75 47.5 Raetia
Cambodunum 10.32 47.73 Raetia
Pons Aeni 12.1 47.89 Raetia
Castra Regina 12.1 49.02 Raetia
Boiodurum 13.46 48.57 Noricum
Aguntum 12.82 46.83 Noricum
Celeia 15.27 46.23 Noricum
Flavia Solva 15.57 46.77 Noricum
Aelium Cetium 15.63 48.2 Noricum
Poetovio 15.87 46.42 Pannonia Superior
Vindobona 16.37 48.21 Pannonia Superior
Savaria 16.62 47.23 Pannonia Superior
Siscia 16.37 45.48 Pannonia Superior
Neviodunum 15.45 45.92 Pannonia Superior
Arrabona 17.64 47.69 Pannonia Superior
Brigetio 18.19 47.73 Ager Brigetionis
Aquincum 19.05 47.56 Pannonia Inferior
Mursa 18.7 45.55 Pannonia Inferior
Sirmium 19.61 44.98 Pannonia Inferior
Singidunum 20.45 44.8 Moesia Superior
Domavia 19.35 44.15 Dalmatia
Tarsatica 14.44 45.33 Ora Dalmatica
Salona 16.48 43.54 Ora Dalmatica
Scodra 19.5 42.07 Ora Dalmatica
Ulpiana 21.17 42.6 Moesia Superior
Scupi 21.39 42.02 Moesia Superior
Naissus 21.9 43.32 Moesia Superior
Ratiaria 22.9 43.82 Moesia Superior
Montana 23.22 43.41 Moesia Inferior
Oescus 24.47 43.7 Moesia Inferior
Odessus 27.9 43.2 Moesia Inferior
Nicopolis ad Istrum 25.61 43.22 Haemus
Marcianopolis 27.58 43.22 Haemus
Serdica 23.32 42.7 Thracia
Pautalia 22.69 42.28 Thracia
Abdera 24.98 40.95 Thracia
Stobi 21.97 41.55 Macedonia
Philippi 24.28 41.01 Macedonia
Dyrrachium 19.45 41.31 Macedonia
Apollonia 19.47 40.72 Macedonia
Larisa 22.42 39.64 Thessalia
Hypata 22.24 38.87 Achaia
Nicopolis 20.73 39.01 Epirus
Porolissum 23.16 47.18 Dacia Porolissensis
Napoca 23.59 46.77 Dacia Porolissensis
Potaissa 23.78 46.57 Dacia Porolissensis
Apulum 23.57 46.07 Dacia Superior
Sarmizegetusa 22.79 45.52 Dacia Superior
Micia 22.82 45.9 Dacia Superior
Tibiscum 22.19 45.47 Dacia Superior
Romula 24.4 44.12 Dacia Inferior
Cumidava 25.47 45.6 Dacia Inferior
Prusa 29.06 40.18 Bithynia
Iuliopolis 31.6 40.08 Bithynia
Claudiopolis 31.6 40.73 Bithynia
Dorylaeum 30.52 39.77 Asia
Amorium 31.29 39.02 Asia
Philomelium 31.42 38.35 Asia
Apamea Cibotus 30.17 38.07 Asia
Cibyra 29.49 37.16 Asia
Pessinus 31.58 39.33 Galatia
Antiochia Pisidiae 31.19 38.3 Galatia
Iconium 32.49 37.87 Galatia
Apollonia Pisidiae 30.47 38.07 Galatia
Tavium 34.48 39.84 Galatia
Gangra 33.61 40.6 Galatia
Pompeiopolis 34.2 41.5 Galatia
Neoclaudiopolis 35.4 41.12 Galatia
Sinope 35.15 42.02 Pontus
Amisus 36.33 41.28 Pontus
Amasea 35.83 40.65 Pontus Interior
Neocaesarea 36.95 40.6 Pontus Polemoniacus
Sebastea 37.02 39.75 Cappadocia
Nicopolis Armeniae 38.1 40.15 Armenia Minor
Satala 39.6 40.03 Armenia Minor
Melitene 38.36 38.38 Cappadocia
Tyana 34.61 37.85 Cappadocia
Laranda 33.21 37.18 Lycaonia
Isaura 32.35 37.19 Lycaonia
Sagalassus 30.52 37.68 Pamphylia
Coracesium 31.99 36.54 Pamphylia
Oenoanda 29.55 36.81 Lycia
Tarsus 34.9 36.92 Cilicia
Seleucia ad Calycadnum 33.92 36.38 Cilicia Aspera
Alexandria ad Issum 36.17 36.59 Cilicia
Antiochia 36.16 36.2 Syria Coele
Samosata 38.48 37.55 Commagene
Epiphania 36.75 35.13 Syria Coele
Sura 38.78 35.9 Syria Coele
Emesa 36.72 34.73 Syria Phoenice
Raphaneae 36.35 34.94 Syria Phoenice
Aradus 35.86 34.86 Syria Phoenice
Palmyra 38.27 34.55 Palmyrene
Dura 40.73 34.75 Dura
Ptolemais 35.07 32.92 Syria Phoenice
Caesarea Philippi 35.69 33.25 Syria Phoenice
Scythopolis 35.5 32.5 Syria Palaestina
Gadara 35.68 32.65 Syria Palaestina
Pella 35.61 32.45 Syria Palaestina
Raphia 34.25 31.29 Syria Palaestina
Gerasa 35.89 32.28 Arabia
Bostra 36.48 32.52 Arabia
Adraa 36.1 32.62 Arabia
Petra 35.44 30.33 Arabia
Elusa 34.65 31.1 Arabia
Hegra 37.95 26.8 Hejaz
Nisibis 41.22 37.07 Nisibis
Singara 41.86 36.32 Nisibis
Rhesaina 40.07 36.85 Osroene
Edessa 38.79 37.16 Osroene
Amida 40.23 37.91 Mesopotamia
Circesium 40.43 35.16 Osroene
Rhinocolura 33.8 31.13 Aegyptus
Ammon 25.52 29.2 Aegyptus
Hibis 30.56 25.48 Aegyptus
Mothis 29 25.52 Aegyptus
Berenice 35.47 23.91 Aegyptus
Darnis 22.64 32.76 Marmarica
Utica 10.06 37.06 Africa Vetus
Thabraca 8.76 36.95 Africa Vetus
Thaenae 10.68 34.65 Africa Vetus
Thugga 9.22 36.42 Africa Nova
Hippo Regius 7.75 36.88 Africa Nova
Theveste 8.12 35.4 Africa Nova
Calama 7.43 36.47 Africa Nova
Cirta 6.61 36.37 Numidia
Cuicul 5.77 36.32 Numidia
Gemellae 5.53 34.64 Numidia
Sitifis 5.41 36.19 Mauretania Caesariensis
Auzia 3.69 36.15 Mauretania Caesariensis
Altava -1.02 34.86 Mauretania Severiana
Pomaria -1.32 34.88 Mauretania Severiana
Volubilis -5.55 34.07 Mauretania Tingitana
Deva -2.89 53.19 Dumnonia
Isca -2.96 51.61 Cambria
Lindum -.53 53.23 Lindum
Eburacum -1.08 53.96 Brigantia
Ravenna 12.2 44.42 Aemilia
Luna 10.02 44.06 Etruria
Roma 12.51 41.89 Italia
Ariminum 12.57 44.06 Aemilia
Beneventum 14.78 41.13 Apulia
Tarentum 17.23 40.47 Apulia
Metapontum 16.82 40.38 Lucania
Paestum 15 40.42 Lucania
Castulo -3.62 38.03 Citerior
Acci -3.13 37.3 Citerior
Iliberris -3.6 37.18 Baetica
Sisapo -4.5 38.65 Baetica
Salmantica -5.66 40.96 Lusitania
Caesarobriga -4.83 39.96 Lusitania
Emerita -6.34 38.92 Lusitania
Toletum -4.02 39.86 Citerior
'''
def parts(g,kind):return [p for p in shapely.get_parts(shapely.get_parts(g)) if p.geom_type==kind and not p.is_empty]
def seeds(text):
    return [(name,Point(*map(float,p.split(',')))) for name,at in (r.split('|') for r in text.strip().splitlines()) for p in at.split(';')]
def spot(points):
    p=np.asarray(points,float)
    return np.stack([(column(p[:,0])-LEFT)*256,(row(p[:,1])-TOP)*256],1)
def place(pixels):
    p=np.asarray(pixels,float)
    return np.stack([(p[:,0]/256+LEFT)/COUNT*360-180,np.degrees(np.arctan(np.sinh(math.pi*(1-2*(p[:,1]/256+TOP)/COUNT))))],1)

def heights(folder):
    folder.mkdir(exist_ok=True)
    def tile(at):
        file=folder/f'{ZOOM}-{at[0]}-{at[1]}.png'
        if not file.exists():file.write_bytes(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{ZOOM}/{at[0]}/{at[1]}.png',timeout=60).read())
        rgb=np.asarray(Image.open(file).convert('RGB')).astype(np.float32)
        return at,rgb[...,0]*256+rgb[...,1]+rgb[...,2]/256-32768
    whole=np.zeros((HEIGHT,WIDTH),np.float32)
    with ThreadPoolExecutor(16) as pool:
        for (x,y),t in pool.map(tile,[(x,y) for x in range(LEFT,RIGHT+1) for y in range(TOP,BOTTOM+1)]):whole[(y-TOP)*256:(y-TOP+1)*256,(x-LEFT)*256:(x-LEFT+1)*256]=t
    return np.maximum(whole,0)
def features(path):return [(f['properties'],shape(f['geometry'])) for f in json.load(open(path))['features'] if f['geometry']]

def terrain(source,land,rivers):
    """What a border costs to follow each cell, about 1 km wide."""
    high=heights(source/'terrain')
    even=ndimage.gaussian_filter(high,1.6)
    dy,dx=np.gradient(even)
    yy,_=np.gradient(dy);xy,xx=np.gradient(dx)
    # Curvature across the crest, where the ground falls away on both sides.
    crest=np.maximum(np.hypot((xx-yy)/2,xy)-(xx+yy)/2,0)
    local=crest/(ndimage.gaussian_filter(crest,8)+2)
    above=np.clip((ndimage.gaussian_filter(high,1)-ndimage.gaussian_filter(high,14))/500,0,1)
    cost=1/(1+1.2*np.clip(local,0,2.5)+2.5*above)
    for wide,value,rank in ((1,.35,99),(1,.16,6)):
        mask=np.zeros(cost.shape,np.uint8)
        for scale,line in rivers:
            if scale<=rank:cv2.polylines(mask,[np.rint(spot(line.coords)).astype(np.int32)],False,1,wide)
        cost[mask>0]=np.minimum(cost[mask>0],value)
    ground=np.zeros(cost.shape,np.uint8)
    for p in land:cv2.fillPoly(ground,[np.rint(spot(p.exterior.coords)).astype(np.int32)],1)
    cost[ground==0]=6
    return cost

class Net:
    def __init__(self,cost,land):
        self.cost=cost.copy();self.used=np.zeros(cost.shape,bool);self.edges=defaultdict(set)
    def near(self,x,y,reach):
        """The closest cell that already has a border."""
        x,y=int(round(x)),int(round(y));a,b=max(0,x-reach),max(0,y-reach)
        found=np.argwhere(self.used[b:y+reach+1,a:x+reach+1])
        if not len(found):return None
        k=np.argmin(((found-[y-b,x-a])**2).sum(1))
        return found[k][1]+a,found[k][0]+b
    def ready(self,course,reach):
        return all(self.near(*spot([list(map(float,t.strip('!@').split(',')))])[0],reach) for t in course.split() if '@' in t)
    def way(self,start,end):
        (x0,y0),(x1,y1)=start,end
        if (x0,y0)==(x1,y1):return [start]
        length=math.hypot(x1-x0,y1-y0);reach=int(min(30,6+length*.35))
        a,b=max(0,min(x0,x1)-reach),max(0,min(y0,y1)-reach);c,d=max(x0,x1)+reach+1,max(y0,y1)+reach+1
        yy,xx=np.mgrid[b:min(d,HEIGHT),a:min(c,WIDTH)]
        t=np.clip(((xx-x0)*(x1-x0)+(yy-y0)*(y1-y0))/length**2,0,1)
        off=np.hypot(xx-x0-t*(x1-x0),yy-y0-t*(y1-y0))
        cost=self.cost[b:d,a:c]*(1+(off/(reach*.6))**2)
        finder=MCP_Geometric(cost);finder.find_costs([(y0-b,x0-a)],[(y1-b,x1-a)])
        return [(x+a,y+b) for y,x in finder.traceback((y1-b,x1-a))]
    def add(self,maps,mode,course,note):
        path,tokens=[],course.split()
        for i,token in enumerate(tokens):
            exact,join='!' in token,'@' in token
            (x,y),=spot([list(map(float,token.strip('!@~').split(',')))])
            if join:
                at=self.near(x,y,45)
                assert at,f'{note}: no border near {token}'
                if math.hypot(at[0]-x,at[1]-y)>25:print('far join',note,token)
            else:
                at=int(round(x)),int(round(y))
                # A course follows the river or crest beside it. An end can meet a border close by.
                if not exact and mode=='r' and '~' not in token:
                    a,b=at[0]-7,at[1]-7;yy,xx=np.mgrid[0:15,0:15]
                    rate=self.cost[b:b+15,a:a+15]*(1+(np.hypot(xx-7,yy-7)/5)**2)
                    k=np.unravel_index(np.argmin(rate),rate.shape);at=int(k[1]+a),int(k[0]+b)
                if i in (0,len(tokens)-1) and '~' not in token and (close:=self.near(*at,5)):at=close
            at=int(at[0]),int(at[1])
            if path:path+=(self.way(path[-1],at) if mode=='r' and '~' not in token and '~' not in tokens[i-1] else straight(path[-1],at))[1:]
            else:path=[at]
        for p,q in zip(path,path[1:]):
            if p!=q:self.edges[min(p,q),max(p,q)].add((maps,note))
        for x,y in path:
            self.used[y,x]=True
            # A later border beside this one joins it.
            self.cost[y,x]=min(self.cost[y,x],.07)
def straight(p,q):
    n=max(abs(q[0]-p[0]),abs(q[1]-p[1]),1)
    return [(round(p[0]+(q[0]-p[0])*i/n),round(p[1]+(q[1]-p[1])*i/n)) for i in range(n+1)]

def smooth(line,guides,tree):
    """Round the steps of the cells, and where a river runs along take its course."""
    points=np.array(line.coords)
    if len(points)<4:return LineString(place(points+.0))
    closed=(points[0]==points[-1]).all();n=len(points)
    even=ndimage.gaussian_filter1d(points,2.6,axis=0,mode='wrap' if closed else 'nearest')
    if not closed:
        pull=np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/6,0,1)[:,None]
        even=points*(1-pull)+even*pull
    # Steps of a third of a cell, so that the bends of rivers stay.
    fine=shapely.segmentize(LineString(even),.34);p=shapely.points(shapely.get_coordinates(fine))
    index,distance=tree.query_nearest(p,max_distance=2.2,return_distance=True,all_matches=False)
    out=shapely.get_coordinates(fine).copy();share=np.zeros(len(p));target=out.copy()
    for k,g in zip(*index):
        q=guides[g].interpolate(guides[g].project(p[k]));target[k]=q.x,q.y;share[k]=1
    # Only longer stretches along a river, and gently in and out.
    share=ndimage.binary_opening(share>0,np.ones(25)).astype(float)
    share=ndimage.gaussian_filter1d(share,4)
    share=np.clip(share*2-1,0,1)
    if not closed:share*=np.clip(np.minimum(np.arange(len(p)),np.arange(len(p))[::-1])/9,0,1)
    return LineString(place(out*(1-share[:,None])+target*share[:,None]))

def build(source):
    window=WINDOW.buffer(1)
    land=[p for _,g in features(source/'ne_10m_land.geojson') if g.intersects(window) for p in parts(shapely.make_valid(g)&window,'Polygon')]
    rivers=[(p.get('scalerank',9),l) for name in ('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe') for p,g in features(source/f'{name}.geojson') if g.intersects(window) for l in parts(g&window,'LineString')]
    net=Net(terrain(source,land,rivers),land)
    print('terrain ready',flush=True)
    waiting=[text.split('|') for text in (root/'data/roman-borders.txt').read_text().splitlines() if text and text[0]!='#']
    # A border that begins on another one waits until that one is there.
    reach=10
    while waiting:
        ready=[w for w in waiting if net.ready(w[2],reach)][:1]
        if ready:net.add(*ready[0]);waiting.remove(ready[0])
        else:reach+=10;assert reach<60,waiting
    guides=[LineString(spot(l.coords)) for _,l in rivers];tree=shapely.STRtree(guides)
    # Chains between the places where borders meet or where the maps change to which they belong.
    kinds={e:''.join(sorted({c for m,_ in v for c in m})) for e,v in net.edges.items()}
    around=defaultdict(list)
    for e in kinds:
        for p in e:around[p].append(e)
    nodes={p for p,es in around.items() if len(es)!=2 or kinds[es[0]]!=kinds[es[1]]}
    left=set(kinds);chains=[]
    def walk(p,e):
        path=[p];kind=kinds[e]
        while e in left:
            left.discard(e);p=e[0] if e[1]==path[-1] else e[1];path.append(p)
            if p in nodes:break
            e=next((n for n in around[p] if n in left),e)
        chains.append((kind,smooth(LineString(path),guides,tree)))
    for p in nodes:
        for e in around[p]:
            if e in left:walk(p,e)
    while left:walk((e:=next(iter(left)))[0],e)
    land=shapely.union_all([p.simplify(.0012).buffer(0) for p in land],grid_size=1e-6)&WINDOW
    shores=[l for p in parts(land,'Polygon') for l in [p.exterior,*p.interiors]]
    def faces(kind):
        lines=shapely.union_all([l for k,l in chains if kind is None or kind in k]+shores,grid_size=1e-6)
        found=[f for f in shapely.get_parts(shapely.polygonize([lines])) if f.area>0]
        inside=shapely.point_on_surface(found);shapely.prepare(land)
        return [f for f,p in zip(found,inside) if land.contains(p)]
    # Every area of the two maps, then the smallest areas of both.
    named={}
    for kind,text in (('b',BASE),('l',LATE)):
        all_=faces(kind);index=shapely.STRtree(all_);names={}
        for name,p in seeds(text):
            hit=index.query(p,'within')
            if not len(hit):print('no land for',kind,name,p);continue
            if names.get(hit[0],name)!=name:print('undivided',kind,name,names[hit[0]])
            names[hit[0]]=name
        named[kind]=(all_,index,names)
    return chains,cells(faces(None),named)

def cells(small,named):
    """Name the smallest areas on both maps and join those that agree. Without a name an area lies outside."""
    inside=shapely.point_on_surface(small);names=np.empty((len(small),2),object)
    for k,(areas,index,known) in enumerate(named.values()):
        for i,j in zip(*index.query(inside,'within')):names[i,k]=known.get(j)
    tree=shapely.STRtree(small);sizes=shapely.area(small)
    beside=[[j for j in tree.query(f) if j!=i and f.boundary.intersection(small[j].boundary).length>1e-5] if sizes[i]<.03 else None for i,f in enumerate(small)]
    # Scraps between two lines, smallest first, go to the neighbour with the longest common border.
    for i in np.argsort(sizes):
        if sizes[i]>=.03:break
        if beside[i] and (sizes[i]<.008 or not all(names[i])):
            j=max((j for j in beside[i] if sizes[j]>sizes[i]),key=lambda j:small[i].boundary.intersection(small[j].boundary).length,default=None)
            if j is not None:names[i]=names[j]
    # Small islands go with the nearest land.
    big=[i for i in range(len(small)) if sizes[i]>=.03 and (any(names[i]) or beside[i] or sizes[i]>1)]
    near=shapely.STRtree([small[i] for i in big])
    for i,f in enumerate(small):
        if any(names[i]) or beside[i] or sizes[i]>1:continue
        j=near.query_nearest(f,all_matches=False)
        if len(j) and small[big[j[0]]].distance(f)<1.4 and inside[i].y<53.5:names[i]=names[big[j[0]]]
    for i,p in enumerate(inside):
        if names[i][0] and not beside[i] and sizes[i]<1 and 24.1<p.x<28.4 and 35.4<p.y<39.6 and names[i][1]!='Creta' and p.distance(Point(24.4,38.6))>.5:names[i][1]='Insulae'
    groups=defaultdict(list)
    for i,f in enumerate(small):groups[tuple(names[i])].append(f)
    for pair,g in groups.items():
        if sum(map(shapely.area,g))<.03:print('tiny area',pair,round(sum(map(shapely.area,g)),4),g[0].centroid)
    found={pair:shapely.union_all(g) for pair,g in groups.items()}
    for row in TOWNS.strip().splitlines():
        *town,x,y,area=(w:=row.split())[:(i:=next(i for i,t in enumerate(w) if t.lstrip('-').replace('.','').isdigit()))]+[float(w[i]),float(w[i+1]),' '.join(w[i+2:])]
        p=Point(x,y);own=shapely.union_all([g for (base,_),g in found.items() if base==area])
        # Many towns lie on the river that is the border.
        if own.is_empty or (off:=own.distance(p)*100)>2:print('wrong side:',*town,area,'' if own.is_empty else round(off,1),'km')
    return found
def main(source):
    chains,found=build(source)
    (source/'rome-cells.json').write_text(json.dumps([[*pair,shapely.to_wkt(g,rounding_precision=6)] for pair,g in found.items()]))
    print(len(chains),'lines',len(found),'areas')

if __name__=='__main__':main(Path(sys.argv[1]))
