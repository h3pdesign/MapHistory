#!/usr/bin/env python3
"""Build the vector map of Mesopotamia in public/mesopotamia. Needs shapely, NumPy, SciPy, Pillow, OpenCV, scikit-image and pyarrow.

Usage: python3 scripts/mesopotamia.py OVERTURE_FOLDER PLEIADES_ZIP CIGS_CSV AWMC_FOLDER TILES
  OVERTURE_FOLDER  water, infrastructure, land_use, land and building as .parquet for 36-50.5° E and
                   29-38.5° N from Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL). Buildings are
                   only needed inside the boxes of `ruins`.
  PLEIADES_ZIP     release 4.1 from https://doi.org/10.5281/zenodo.15540082 (CC BY 3.0)
  CIGS_CSV         Cuneiform Inscriptions Geographical Site Index 1.7 from
                   https://doi.org/10.5281/zenodo.14568765 (CC BY 4.0)
  AWMC_FOLDER      a clone of https://github.com/AWMC/geodata (ODbL)
  TILES            Terrain Tiles as ZOOM/X-Y.png, zoom 9, see scripts/earth.py
"""
import csv,io,json,math,re,sys,zipfile
from pathlib import Path
import cv2
import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq
import shapely
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import splev,splprep
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import unary_union
from skimage.graph import MCP_Geometric

csv.field_size_limit(10**9)
overture,pleiades,cigs,awmc,tiles=map(Path,sys.argv[1:6])
root=Path(__file__).parent.parent
W,S,E,N=37.4,29.9,50.2,38

# CIGS id or longitude,latitude | name | ancient or modern name | kind | rank from 0 (always shown) to 3
# Kinds are those of src/siteMap.js. The ancient names follow CIGS.
sites='''URU|Uruk|Unug|c|0
URI|Ur|Urim|c|0
BAB|Babylon|Bab-ili|c|0
NNV|Nineveh|Ninua|c|0
ASS|Assur|Baltil|c|0
MAR|Mari|Tell Hariri|c|0
SUS|Susa|Shushan|c|0
NIP|Nippur|Nibru|t|0
ERI|Eridu|Eridug|t|0
NIM|Kalhu|Nimrud|c|1
SAR|Dur-Sharrukin|Khorsabad|b|1
SAP|Sippar|Zimbir|c|1
KSH|Kish|Kish|c|1
LAG|Lagash|Tell al-Hiba|c|1
GIR|Girsu|Tello|c|1
JOK|Umma|Tell Jokha|c|1
BOR|Borsippa|Birs Nimrud|t|2
ESH|Eshnunna|Tell Asmar|c|1
EBA|Ebla|Tell Mardikh|c|0
HAR|Harran|Harranu|c|1
BRK|Nagar|Tell Brak|c|1
SZE|Shubat-Enlil|Tell Leilan|c|1
KRK|Carchemish|Karkamish|c|1
COZ|Dur-Untash|Chogha Zanbil|z|1
AQA|Dur-Kurigalzu|Aqar Quf|z|2
HLF|Guzana|Tell Halaf|c|1
EMR|Emar|Tell Meskene|c|1
ARR|Arrapha|Kirkuk|c|1
44.009,36.191|Arbela|Arba-ilu, Erbil|c|1
44.581,33.094|Ctesiphon|Tisfun|c|1
SEL|Seleucia|Tell Umar|c|2
42.718,35.588|Hatra|Hatra|c|1
40.73,34.747|Dura-Europos|Salihiya|f|1
38.922,37.223|Göbekli Tepe||t|1
43.880,34.206|Samarra||c|1
48.516,34.798|Ecbatana|Hagmatana|c|1
47.436,34.390|Behistun|Bagastana|q|2
38.268,34.551|Palmyra|Tadmor|o|1
LAR|Larsa|Tell es-Senkereh|c|1
ISN|Isin|Ishan al-Bahriyat|c|2
SUR|Shuruppak|Tell Fara|c|1
ADB|Adab|Bismaya|c|2
ZAB|Zabalam|Tell Ibzeikh|c|3
BTB|Bad-tibira|Tell al-Madain|c|2
NGN|Nigin|Tell Zurghul|c|3
UBD|Tell al-Ubaid||t|2
KSR|Kisurra|Abu Hatab|c|3
MRD|Marad|Tell as-Sadum|c|3
DLB|Dilbat|Tell ed-Duleim|c|2
GUD|Kutha|Tell Ibrahim|c|2
MSK|Mashkan-shapir|Tell Abu Duwari|c|2
DRE|Puzrish-Dagan|Drehem|x|3
ASK|Abu Salabikh||c|3
GRS|Garshana|Tell Baridiyah|c|3
IRS|Irisagrig||c|3
LRK|Larak|Tell al-Wilayah|c|3
UPI|Upi|Opis|c|2
SIP|Sippar-Amnanum|Tell ed-Der|c|3
SDP|Shaduppum|Tell Harmal|c|2
NRB|Nerebtum|Ishchali|t|3
TTB|Tutub|Khafajah|t|2
AGR|Tell Agrab||t|3
UQA|Tell Uqair||t|3
NSR|Jemdet Nasr||c|2
HDD|Me-Turan|Tell Haddad|c|3
DER|Der|Tell Aqar|c|2
KTN|Kar-Tukulti-Ninurta|Tulul al-Aqr|b|2
NUZ|Nuzi|Yorghan Tepe|c|2
QAT|Qattara|Tell al-Rimah|c|2
SKH|Tarbisu|Sharif Khan|b|3
BLW|Imgur-Enlil|Balawat|b|3
SHI|Shibaniba|Tell Billa|c|3
QSH|Kilizu|Qasr Shemamok|c|3
JRW|Jerwan|Aqueduct of Sennacherib|q|3
BVI|Khinis|Hanusa|q|3
SZU|Shushara|Tell Shemshara|c|3
QLD|Dinka|Qalat-i Dinka|c|3
IDU|Idu|Satu Qala|c|3
BAS|Mardaman|Bassetki|c|3
QUA|Apqu|Tell Abu Marya|c|3
THW|Tell al-Hawa||c|3
TTA|Tell Taya||c|3
41.215,37.070|Nasibina|Nusaybin|c|2
URK|Urkesh|Tell Mozan|c|2
CHU|Tell Chuera|Harbe|c|2
ASZ|Ashnakkum|Chagar Bazar|c|3
NAB|Nabada|Tell Beydar|c|3
KHT|Kahat|Tell Barri|c|3
FKR|Washukanni?|Tell Fekheriye|c|2
DKA|Dur-Katlimmu|Tell Sheikh Hamad|c|2
TRQ|Terqa|Tell Ashara|c|2
HRD|Haradum|Khirbet ed-Diniye|f|3
TUT|Tuttul|Tell Bi'a|c|2
SBY|Tell Sabi Abyad||c|2
TBP|Til Barsip|Kar-Shalmaneser|c|2
ART|Hadatu|Arslan Tash|c|3
HAD|Azu|Tell Hadidi|c|3
EKA|Ekalte|Tell Munbaqa|c|3
HBK|Habuba Kabira||c|3
JRD|Jebel Aruda||t|3
BAZ|Tell Bazi||f|3
HUZ|Huzirina|Sultantepe|c|3
ZTP|Tushhan|Ziyaret Tepe|c|3
37.163,36.199|Halab|Aleppo|c|1
QTN|Qatna|Tell Mishrifeh|c|2
KBN|Kabnak|Haft Tepe|c|3
GOT|Godin Tepe||c|2
CPE|Chogha Mish||c|3
TAB|Tabetu|Tell Taban|c|3
AMD|Tell Amuda|Kulishinash|c|3
JDG|Mount Judi|Nipur|x|3
42.83,33.64|Hit|Tuttul of the south|q|2
41.98,34.47|Ana|Hanat|f|3
44.93,35.55|Jarmo||c|2
44.243,36.801|Shanidar Cave||x|2
43.260,36.496|Tepe Gawra||t|2
43.91,34.12|Tell es-Sawwan||c|3
42.368,36.320|Yarim Tepe||c|3
46.688,36.274|Ziwiye||f|3
45.464,37.003|Hasanlu||c|2
47.563,30.809|Charax Spasinou|Alexandria on the Tigris|h|2
48.288,29.440|Failaka|Ikaros|h|2'''
regions='''Sumer|Kiengir|45.98,31.95|0
Akkad|Agade|44.72,32.98|0
Assyria|Mat Ashur|43.55,35.85|0
Elam|Haltamti|48.55,31.65|0
Upper Mesopotamia|Mittani, Hanigalbat|40.3,36.4|0
Middle Euphrates|Suhum|42.1,33.95|1
Sealand|Mat Tamti|46.75,31.02|1
Lower Sea|Tamtu shaplitu|48.75,29.75|0
Zagros||46.6,34.9|0
Lullubum||45.6,35.75|2
Gutium||46.0,34.35|2
Syrian Desert|Amurru|40.6,33.0|0
Kuyunjik|Palaces of Nineveh|43.1525,36.3600|3
Nebi Yunus|Arsenal of Esarhaddon|43.1600,36.3485|3
Eanna|Precinct of Inanna|45.6412,31.3228|4
Kullaba|Precinct of Anu|45.6372,31.3262|4
Royal Citadel|Palace of Sargon II|43.2285,36.5100|3
Acropole||48.2445,32.1895|4
Apadana||48.2492,32.1924|4
Esagila|Temple of Marduk|44.4222,32.5338|4'''
# Old courses of the rivers, drawn through the cities that lay on them. The Euphrates and the eastern
# branch, which he takes for the Tigris, follow P. Steinkeller, Zeitschrift für Assyriologie 91 (2001);
# the canal of Girsu, Lagash and Nigin and the Arahtum through Babylon run from city to city.
courses=[[(43.95,33.33),(44.255,33.075),(44.45,32.86),(44.62,32.70),(44.61,32.555),(44.83,32.40),(45.054,32.253),(45.234,32.127),(45.41,32.0),(45.50,31.785),(45.56,31.55),(45.632,31.335),(45.72,31.24),(45.90,31.10),(46.09,30.965),(46.30,30.90),(46.55,30.86)],
    [(44.52,33.09),(44.70,33.17),(44.93,32.80),(45.213,32.41),(45.37,32.16),(45.615,31.955),(45.70,31.82),(45.868,31.75),(45.96,31.71),(46.12,31.60)],
    [(45.70,31.82),(45.76,31.65),(45.75,31.45),(45.78,31.30),(45.72,31.24)],
    [(46.12,31.60),(46.185,31.565),(46.30,31.48),(46.41,31.43),(46.495,31.385),(46.62,31.30)],
    [(45.868,31.75),(45.893,31.66),(45.99,31.50),(46.0,31.39),(45.87,31.285),(45.72,31.24)],
    [(44.255,33.075),(44.35,32.80),(44.419,32.54),(44.42,32.42),(44.47,32.30),(44.62,32.18),(44.785,32.10),(45.0,31.95)],
    [(46.09,30.965),(46.03,30.90),(45.995,30.825)]]
# Roads as least-cost paths between attested stations: the King's Road and the lower Royal Road,
# the Euphrates route, the way from Assur to the west and the road to Ecbatana.
stations=[[(43.16,36.36),(42.597,36.43),(41.215,37.07),(40.04,36.827),(39.031,36.863),(38.408,36.848),(38.121,36.674),(37.163,36.199),(36.80,35.80)],
    [(43.16,36.36),(43.338,36.10),(43.261,35.456)],
    [(43.16,36.36),(44.009,36.191),(44.396,35.47),(45.056,34.193),(45.93,33.124),(48.257,32.19)],
    [(44.42,32.54),(44.255,33.06),(42.83,33.64),(41.587,34.461),(40.889,34.55),(40.568,34.923),(39.047,35.958),(38.113,35.988),(37.163,36.199)],
    [(43.261,35.456),(42.45,36.257),(41.507,36.958),(41.215,37.07)],
    [(44.255,33.06),(44.70,33.18),(44.728,33.484),(45.056,34.193),(45.869,34.463),(47.436,34.39),(48.516,34.798)]]
# Ruins whose buildings and walls OpenStreetMap maps: box and kind.
ruins=[((46.1010,30.9585,46.1093,30.9645),'x'),((44.1998,33.3512,44.2050,33.3550),'x'),((44.4665,33.3090,44.4682,33.3105),'x'),((45.6365,31.3235,45.6410,31.3265),'x'),
    ((43.3260,36.0940,43.3330,36.1030),'x'),((43.2540,35.4540,43.2660,35.4625),'x'),((48.2470,32.1905,48.2520,32.1938),'x'),((48.5160,32.0030,48.5305,32.0135),'x'),
    ((42.7060,35.5780,42.7300,35.5980),'x'),((40.7240,34.7430,40.7360,34.7530),'x'),((44.4185,32.5385,44.4262,32.5460),'x'),((44.4275,32.5400,44.4312,32.5425),'x'),
    ((38.9195,37.2225,38.9240,37.2250),'x'),((44.3405,32.3905,44.3465,32.3945),'x'),((43.1350,36.3350,43.1800,36.3800),'w'),((39.0200,36.8560,39.0420,36.8720),'w'),
    ((43.8700,34.2000,43.8860,34.2130),'m'),((43.7950,34.3500,43.8080,34.3660),'m'),((44.5795,33.0925,44.5815,33.0945),'m')]
modern=re.compile(r'saddam|sadam|manager|panorama|shop|ticket|museum$|hotel|hall$|school|mosque|جامع|مدرسة|بناية',re.I)
better={"Ennigaldi-Nanna's museum":'Museum of Ennigaldi-Nanna','Ea-nāṣir\'s House':'House of Ea-nasir','Egipar':'Giparu','Ziggurat of Uruk':'Ziggurat of Eanna','Ashurnasirpal II Palace':'',
    'Susa/Seleucia ad Eulaeum':'Palace of Darius','House K5-A':'','Block N8':'','Babylonian theatre':'Greek Theatre','Eniggidrukalamasuma':'Temple of Nabu','Ishtar Gate':'Ishtar Gate',"Arch of Al-Mada'in":'Taq Kasra','Gobeklitepe Archaeological Site':'Enclosures A to D','Shush Castle':'','Southern Palace':'Southern Palace of Nebuchadnezzar',
    'Badnigalbilukurašušu':'City Wall of Nineveh','Badnigerimhuluha':'','Citadel Wall of Nineveh':'','Eurmeiminanki':'Ziggurat of Borsippa','Ezida':'Ezida, Temple of Nabu','Ezida (Kalhu)':'Ezida, Temple of Nabu',
    'Ekunankuga':'Ziggurat of Shamash','Baduldua':'','Elugalgalgasisa':'','Emah':'','Enunmah':'','Imgur-Enlil':'City Wall of Babylon','Nēmed-Enlil':'','Ištar Gate':'','Etemenanki':'Etemenanki, Tower of Babel',
    'Ay-ibūr-šabû':'Processional Way','Royal Palace of Māri':'Palace of Zimri-Lim','Ishtar Temple at Mari':'Temple of Ishtar','Shara Temple at Umma':'Temple of Shara','Sebetti temple (Khorsabad) ':'Temple of the Sebetti',
    'Northwest Palace at Kalhu':'Northwest Palace of Ashurnasirpal II','Ziggurat at Nippur':'Ziggurat of Enlil','Emašdari':'Temple of Ishtar of Akkad','Ehilikalamma':'Temple of Ashratum','Dur-(Kuri)galzu':'Ziggurat of Dur-Kurigalzu',
    'Ninurta-mukīn-temmēn-ālišu-ana-labār-ūmē-rūqūti':'City Wall of Dur-Sharrukin','Aššur-mušalbir-palê-šarri-ēpišīšu-nāṣir-ummānīšu':'','Eastern Outer Wall of Babylon':'Outer Wall of Babylon',
    'Ebabbar':'Ebabbar, Temple of Shamash','Tchogha Zanbil':'','Fort Shalmaneser':'Fort Shalmaneser','Palace G at Ebla':'Palace G','Palace of Tupkish':'Palace of Tupkish','Ekišnugal':'Ekishnugal, Precinct of Nanna'}
# Outlines from Pleiades that repeat a better one of OpenStreetMap, or mark a whole mound.
skip={'Ennigaldi','Egipar','Emah','Enunmah','Elugalgalgasisa','Eniggidrukalamasuma','Badnigerimhuluha','Aššur-mušalbir-palê-šarri-ēpišīšu-nāṣir-ummānīšu','Palace of Nebuchadnezzar II','Ištar Gate','Dur-(Kuri)galzu'}

def pack(points,unit):
    out,last=[],(0,0)
    for x,y,*_ in points:
        p=(round(x*unit),round(y*unit))
        if out and p==last:continue
        out+=[p[0]-last[0],p[1]-last[1]];last=p
    return out
def polygons(s):return [s] if s.geom_type=='Polygon' else [p for g in getattr(s,'geoms',[]) for p in polygons(g)]
def lines(s):return [s] if s.geom_type in('LineString','LinearRing') else [p for g in getattr(s,'geoms',[]) for p in lines(g)]
def rings(s,tolerance,unit,least=0):
    return [pack(r.coords,unit) for p in polygons(s.simplify(tolerance)) if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>least]]]
def features(name,keep):
    """Rows of one Overture file. `keep` selects them before their shapes are read."""
    file=pq.ParquetFile(overture/f'{name}.parquet')
    columns=[c for c in('geometry','names','class','sources','source_tags') if c in file.schema_arrow.names]
    whole=file.read(columns=[*columns,'bbox'])
    for row in whole.filter(keep(whole)).select(columns).to_pylist():
        s=shapely.from_wkb(row['geometry'])
        if s.geom_type=='Point':continue
        row['shape']=shapely.make_valid(s)
        names=row['names'] or {}
        row['name']=dict(names.get('common') or {}).get('en') or names.get('primary') or ''
        row['tags']=dict(row.get('source_tags') or [])
        yield row
def within(boxes):
    def keep(rows):
        side=[np.asarray(pc.struct_field(rows['bbox'].combine_chunks(),k)) for k in('xmin','ymin','xmax','ymax')]
        x,y=(side[0]+side[2])/2,(side[1]+side[3])/2
        return pa.array(np.any([(x>w)&(x<e)&(y>so)&(y<n) for w,so,e,n in boxes],0))
    return keep

# Rivers and lakes. Reservoirs are modern, so the river runs through them on its mapped line.
frame=box(W,S,E,N)
main=re.compile(r'^(Euphrates|Tig[er]+[is]s?( River)?|Shatt al-Arab)$')
side={'Khabur River':.0004,'Balikh':.0003,'Little Zab River':.0005,'Great Zab River':.0007,'Diyala River':.0006,'Karkheh River':.0007,'Karun River':.0012,'Karun':.0008,'Dez':.0006,'Al Uzaym River':.0004,'Nahr Jaghjagh':.0002,'Khazir River':.0003,'Seymare':.0005,'نهر الغراف':.0004}
river,lakes,sea=[],[],[]
for r in features('water',lambda rows:pc.is_in(rows['class'],pa.array(['river','lake','ocean']))):
    s,name=r['shape'],r['name']
    if not s.intersects(frame):continue
    if s.geom_type.endswith('Polygon'):
        if r['class']=='river':river.append(s)
        elif r['class']=='ocean':sea.append(s)
        elif re.search(r'Urmia|Lake Van|Hammar|Umm an Niaj|Jabb',name):lakes.append(s)
    elif r['class']=='river':
        wide=.0012 if main.match(name) else next((v for k,v in side.items() if name.startswith(k)),0)
        if wide:river.append(s.buffer(wide,quad_segs=2))
river=unary_union([p for p in polygons(unary_union(river).buffer(3e-5)) if p.area>1.5e-5]).intersection(frame)
lakes=unary_union(lakes).intersection(frame) if lakes else Polygon()

# Heights in the projection of the tiles.
Z=9;size=256*2**Z
def column(lon):return (lon+180)/360*size
def line(lat):return (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*size
x0,x1,y0,y1=int(column(W-.7)),int(column(E)),int(line(N)),int(line(S))
height=np.zeros((y1-y0,x1-x0),np.float32)
for ty in range(y0//256,(y1-1)//256+1):
    for tx in range(x0//256,(x1-1)//256+1):
        a=np.asarray(Image.open(tiles/f'{Z}/{tx}-{ty}.png').convert('RGB'),np.float32)
        a=a[...,0]*256+a[...,1]+a[...,2]/256-32768
        ax,ay=tx*256-x0,ty*256-y0
        cx,cy=max(0,ax),max(0,ay);dx,dy=min(x1-x0,ax+256),min(y1-y0,ay+256)
        height[cy:dy,cx:dx]=a[cy-ay:dy-ay,cx-ax:dx-ax]
def cell(x,y):return line(y)-y0,column(x)-x0
def lat(row):return math.degrees(math.atan(math.sinh(math.pi*(1-2*(row+y0)/size))))
def lon(col):return (col+x0)/size*360-180
wet=np.zeros(height.shape,np.uint8)
for p in polygons(river):
    xy=shapely.get_coordinates(p.exterior)
    q=np.stack([(xy[:,0]+180)/360*size-x0,(1-np.arcsinh(np.tan(np.radians(xy[:,1])))/math.pi)/2*size-y0],1)
    cv2.polylines(wet,[(q*16).round().astype(np.int32)],True,1,1,shift=4)
wet=wet>0
rows,cols=np.mgrid[:height.shape[0],:height.shape[1]]
latitude=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(rows+y0+.5)/size))));longitude=(cols+x0+.5)/size*360-180

# The plain: flat land a few metres above the nearest river. It is wide in the south and a strip upstream.
low=nd.percentile_filter(np.where(wet,height,9999),20,size=7)
distance,at=nd.distance_transform_edt(~wet,return_indices=True)
level=nd.gaussian_filter(np.where(low[tuple(at)]>9000,height[tuple(at)],low[tuple(at)]),8)
smooth=nd.median_filter(height,5)
south=np.clip((34.15-latitude)/.5,0,1)
plain=(smooth<level+7+4*south)&(distance<18+320*south)&(height>-20)
steep=nd.gaussian_gradient_magnitude(smooth,2)
plain&=steep<np.where(south>.5,1.0,2.2)
plain&=~((latitude<34)&(longitude<43.3)&(distance>30))
plain=nd.binary_closing(nd.binary_opening(plain,iterations=2),iterations=5)|wet
part,count=nd.label(plain)
sizes=np.bincount(part.ravel());sizes[0]=0
plain=nd.binary_fill_holes((part>0)&(sizes[part]>1500))
canvas=cv2.resize(cv2.GaussianBlur(plain.astype(np.float32),(0,0),1.8),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)>.5
found,tree=cv2.findContours(canvas.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
shell=[]
for c,(_,_,_,up) in zip(found,tree[0]):
    if len(c)<40:continue
    p=Polygon([(lon(x/2+.25),lat(y/2+.25)) for x,y in c[:,0]]).buffer(0)
    if p.area>1.2e-3:shell.append((up<0,p))
flood=unary_union([p for outer,p in shell if outer]).difference(unary_union([p for outer,p in shell if not outer and p.area>4e-3])).intersection(frame)
flood=flood.difference(unary_union(sea).buffer(.004))
print('plain',round(flood.area,2),shapely.count_coordinates(flood))

# Old courses and canals.
def curve(points):
    p=np.array(points);d,_=splprep(p.T,s=0,k=min(3,len(p)-1))
    return LineString(np.stack(splev(np.linspace(0,1,40*len(p)),d),1))
channels=[curve(c) for c in courses]
canals=[]
for f in json.load(open(awmc/'Cultural-Data/canals/canals.geojson'))['features']:
    s=shape(f['geometry'])
    if s.intersects(frame):canals+=lines(shapely.line_merge(s))
# Canal of Sennacherib from the Khinis gorge over the aqueduct at Jerwan to the river Khosr.
canals.append(curve([(43.414,36.757),(43.40,36.70),(43.394,36.670),(43.36,36.62),(43.31,36.56)]))

# Roads.
k=3
ground=cv2.resize(height,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA)
metres=40075016/size*k*np.cos(np.radians(33.5))
slope=np.hypot(*np.gradient(ground,metres))
damp=cv2.resize(wet.astype(np.float32),(ground.shape[1],ground.shape[0]),interpolation=cv2.INTER_AREA)>0
cost=1+(slope/.045)**2+damp*6
roads,done=[],set()
for stops in stations:
    for a,b in zip(stops,stops[1:]):
        if (a,b) in done:continue
        done.add((a,b))
        (r0,c0),(r1,c1)=[tuple(int(v/k) for v in cell(*p)) for p in(a,b)]
        pad=80;t,l=max(0,min(r0,r1)-pad),max(0,min(c0,c1)-pad)
        part=cost[t:max(r0,r1)+pad,l:max(c0,c1)+pad]
        search=MCP_Geometric(part);search.find_costs([(r0-t,c0-l)],[(r1-t,c1-l)])
        way=np.array(search.traceback((r1-t,c1-l)),float)
        way=nd.gaussian_filter1d(way,2.5,axis=0,mode='nearest')
        roads.append(LineString([a,*[(lon((c+l+.5)*k),lat((r+t+.5)*k)) for r,c in way[3:-3]],b]))

# Ground plans.
marks,labels,walls=[],[],[]
seen=set()
def kind(name,types=()):
    if re.search('ziggurat|etemenanki|eurmeiminanki|ekunankuga|elugal',name,re.I):return 'z'
    if name.startswith('Temple'):return 't'
    if 'palace' in name.lower() or any('palace' in t for t in types):return 'b'
    if re.search('cemetery|tomb',name,re.I):return 'n'
    if re.search('temple|^e[a-zāīū]+ ?|giparu|precinct|festival|mosque|malwi',name,re.I) or any('temple' in t for t in types):return 't'
    return 'x'
def label(name,s,k):
    name=better.get(name,name)
    name=re.sub(r' at (Assur|Ur)$','',name).replace('Aššur','Ashur').replace('Sîn and Šamaš','Sin and Shamash').replace('Nabû of the ḫarû','Nabu sha Hare')
    if not name or re.search(r'[؀-ۿ]',name):return
    at=s.representative_point();key=(name,round(at.x,1),round(at.y,1))
    if key in seen:return
    seen.add(key)
    area=s.area*1.05e10
    labels.append([0 if area>4000 or k=='z' else 1 if area>1500 else 2 if area>250 else 3,round(at.x,6),round(at.y,6),name,k,round((s.bounds[2]-s.bounds[0])*.45,6)])
z=zipfile.ZipFile(pleiades)
def table(name):return csv.DictReader(io.TextIOWrapper(z.open(next(n for n in z.namelist() if n.endswith(f'/data/gis/{name}.csv'))),'utf-8-sig'))
known={r['id']:r for r in table('places') if r['representative_longitude'] and W-.7<float(r['representative_longitude'])<E and S-.6<float(r['representative_latitude'])<N}
types={}
for r in table('places_place_types'):
    if r['place_id'] in known:types.setdefault(r['place_id'],set()).add(r['place_type'])
for r in table('location_linestrings'):
    kinds=types.get(r['place_id'],set())
    if r['place_id'] not in known or not kinds&{'temple-2','ziggurat','palace','palace-complex','architecturalcomplex','city-wall','road','aqueduct','fort','theatre','agora'}:continue
    s=shapely.from_wkt(r['geometry_wkt'] if 'geometry_wkt' in r else r['geometry']);name=known[r['place_id']]['title']
    if name in skip or 40.72<s.centroid.x<40.74 and 34.74<s.centroid.y<34.755:continue
    old=any(name.startswith(v) for v in('Veh ','Ziwiye','Tell ','Tall ','Chogh','Mar ','Isin','Sippar'))
    if old:continue
    shape_=unary_union(polygons(shapely.make_valid(Polygon(s)))) if s.geom_type=='LineString' and s.is_ring else s
    if 'city-wall' in kinds and shape_.area>4e-6 or shape_.geom_type.endswith('LineString') or name=='Ekišnugal' or name=='Ebabbar':
        walls+=lines(s);label(name,shape_ if shape_.area else s.buffer(1e-5),'t' if name[0]=='E' and 'Wall' not in name and name[1].islower() else 'x');continue
    if not polygons(shape_):continue
    k='z' if name.startswith('Temple of Anu') and s.length<.0016 else kind(name,kinds)
    marks.append([k,shape_]);label(name,shape_,k)
for source in('building','infrastructure','land_use','land'):
    for r in features(source,within([b for b,_ in ruins])):
        s,name,c=r['shape'],r['name'],r['shape'].centroid
        zone=next((z for (w,so,e,n),z in ruins if w<c.x<e and so<c.y<n),None)
        if not zone or modern.search(name) or r['class'] in('parking','hotel','school','mosque','toilets','roof','fence','barrier','bridge','residential','meadow','pitch','park','garden','grass','path','boardwalk','sand','cliff','scrub','tree_row','grassland','orchard','nature_reserve','bare_rock','wetland','information','pedestrian','theme_park','recreation_ground'):continue
        if source=='building' and not any(o['dataset']=='OpenStreetMap' for o in r['sources']):continue
        wall=r['class'] in('wall','city_wall') or r['tags'].get('historic')=='citywalls'
        if zone=='w' and not(r['class']=='city_wall' or r['tags'].get('historic')=='citywalls'):continue
        if s.geom_type.endswith('LineString'):
            if wall:walls+=lines(s)
        elif source=='building' or zone=='m':
            s=unary_union(polygons(s))
            if s.area*1.05e10>1.8e5:continue
            title='Great Mosque of Samarra' if c.x<43.89 and 34.2<c.y<34.21 and s.area>1e-6 else name
            k='t' if zone=='m' and c.x<44 else kind(title)
            if zone=='m' and not name and s.area<2e-8:continue
            marks.append([k,s]);label(title,s,k)
marks.sort(key=lambda m:-m[1].area)
print(len(marks),'footprints',len(walls),'walls',len(labels),'names')

# Places: those above, then the other sites with cuneiform texts, then Pleiades.
index={r['site_id']:r for r in csv.DictReader(open(cigs))}
places=[]
for row in sites.splitlines():
    at,name,other,k,rank=row.split('|')
    x,y=map(float,at.split(',')) if ',' in at else (float(index[at]['lon_wgs1984']),float(index[at]['lat_wgs1984']))
    places.append([int(rank),round(x,4),round(y,4),name,'' if other==name else other,k])
def taken(x,y,near=.012):return any(abs(a[1]-x)<near and abs(a[2]-y)<near for a in places)
plain_text=str.maketrans('ʻʼ‘’ʿʾāīūēḤḥṬṭṢṣḌḍẒẓḪḫĀĪŪŠš',"''''''aiueHhTtSsDdZzHhAIUSs")
extra=[0,0]
for i,r in index.items():
    if not r['lon_wgs1984'] or int(r['accuracy'])<2:continue
    x,y=float(r['lon_wgs1984']),float(r['lat_wgs1984'])
    if not(W<x<E and S-.6<y<N) or taken(x,y):continue
    name,other=r['anc_name'].replace('š','sh').replace('Š','Sh').replace('ḫ','h').replace('Ḫ','H').translate(plain_text),r['transc_name'].translate(plain_text).replace("'",'').strip()
    places.append([4,round(x,4),round(y,4),name or other,other if name else '','c']);extra[0]+=1
start={}
for name in('location_points','names'):
    for r in table(name):
        v=r.get('year_after_which')
        if v and r['place_id'] in known:start[r['place_id']]=min(start.get(r['place_id'],9999),int(float(v)))
sort=[('z',{'ziggurat'}),('t',{'temple-2','sanctuary'}),('f',{'fort','fort-2'}),('n',{'cemetery'}),('c',{'settlement','tell','archaeological-site','urban'})]
for i,r in known.items():
    k=next((k for k,w in sort if types.get(i,set())&w),None)
    x,y=float(r['representative_longitude']),float(r['representative_latitude'])
    if not k or r['location_precision']!='precise' or start.get(i,9999)>-300 or x<W or taken(x,y,.02) or any(abs(a[1]-x)<.006 and abs(a[2]-y)<.006 for a in labels):continue
    name=re.sub(r'\s*\((settlement|temple|fort)\)','',r['title'].split('/')[0]).translate({40:None,41:None,91:None,93:None}).strip('*?‘’ ')
    if not name or len(name)>28 or re.search(r'[\d…*?]|ntitled|nnamed| at |Temple|Palace|Wall|Gate',name) or not name[0].isupper():continue
    places.append([4,round(x,4),round(y,4),name.translate(plain_text),'',k]);extra[1]+=1
places.sort(key=lambda p:p[0])
print(extra,'further places from CIGS and Pleiades')
areas=[]
for row in regions.splitlines():
    name,other,at,rank=row.split('|');areas.append([int(rank),*map(float,at.split(',')),name,other])
out=root/'public/mesopotamia';out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/f'{name}.json').write_text(text);print(name,len(text)//1024,'KB')
def layers(coarse):
    k=1 if coarse else 10
    return {'flood':rings(flood,.006 if coarse else .0009,1000*k,2e-3 if coarse else 4e-4),'river':rings(river,.0015 if coarse else .00012,2000*k,2e-5 if coarse else 2e-6),'lakes':rings(lakes,.004 if coarse else .0006,1000*k,1e-3 if coarse else 1e-4),
        **{name:[pack(l.simplify(.002 if coarse else .0002).coords,2000*k) for l in found] for name,found in(('canals',canals),('channels',channels),('roads',roads))}}
save('map',{**layers(True),'places':places,'regions':sorted(areas)})
save('detail',{**layers(False),'marks':[[k,rings(s,1e-6,1e6)] for k,s in marks],'walls':[pack(l.coords,1e6) for l in walls],'labels':sorted(labels)})
