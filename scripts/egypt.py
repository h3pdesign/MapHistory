#!/usr/bin/env python3
"""Build the vector map of ancient Egypt in public/egypt. Needs shapely, NumPy, SciPy, Pillow, OpenCV and pyarrow.

Usage: python3 scripts/egypt.py OVERTURE_FOLDER PLEIADES_ZIP TILES SHORELINES
       python3 scripts/egypt.py OVERTURE_FOLDER water TILES SHORELINES   renews only the river, the flood plain and the lakes
  OVERTURE_FOLDER  water, infrastructure, land_use, land and building as .parquet for 24-37° E and
                   21.5-32° N from Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL). Buildings are
                   only needed around the sites with monuments.
  PLEIADES_ZIP     release 4.1 from https://doi.org/10.5281/zenodo.15540082 (CC BY 3.0)
  TILES            Terrain Tiles as ZOOM/X-Y.png, zoom 10, see scripts/earth.py
  SHORELINES       mpl_toolkits/basemap_data from basemap_data_hires on PyPI (GSHHG, LGPL)
"""
import csv,io,json,math,re,sys,zipfile
from pathlib import Path
import cv2
import numpy as np
import pyarrow.parquet as pq
import shapely
from PIL import Image
from scipy import ndimage as nd
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import unary_union

overture,pleiades,tiles,shores=map(Path,sys.argv[1:5])
root=Path(__file__).parent.parent
W,S,E,N=29.4,21.9,33.4,31.62

# Name | ancient Egyptian name | longitude,latitude | kind | rank from 0 (always shown) to 3
# Kinds: c city, t temple, n cemetery, p pyramids, f fortress, q quarry or mine, o oasis, h harbour
sites='''Memphis|Men-nefer|31.255,29.849|c|0
Thebes|Waset|32.649,25.706|c|0
Alexandria|Ra-kedet|29.906,31.196|c|0
Akhetaten|Amarna|30.897,27.645|c|0
Elephantine|Abu|32.886,24.085|c|0
Heliopolis|Iunu|31.307,30.130|c|0
Giza|Akhet-Khufu|31.134,29.976|p|0
Abu Simbel|Meha|31.626,22.337|t|0
Abydos|Abdju|31.919,26.185|t|0
Avaris|Hut-waret|31.822,30.787|c|0
Saqqara||31.216,29.871|p|1
Dahshur||31.209,29.800|p|1
Abusir||31.203,29.897|p|1
Abu Rawash||31.075,30.032|p|2
Zawyet el-Aryan||31.153,29.940|p|3
Lisht|Itj-tawy nearby|31.225,29.568|p|1
Meidum|Mer-Tem|31.157,29.388|p|1
Hawara||30.899,29.274|p|2
Lahun|Hut-Senusret|30.970,29.236|p|2
Pi-Ramesses|Per-Ramessu|31.836,30.800|c|1
Tanis|Djanet|31.880,30.977|c|0
Bubastis|Per-Bastet|31.514,30.571|c|1
Sais|Zau|30.768,30.970|c|1
Buto|Per-Wadjet|30.745,31.196|c|1
Mendes|Per-Banebdjedet|31.516,30.958|c|1
Thmuis|Ta-maut|31.517,30.940|c|3
Sebennytos|Tjebnutjer|31.243,30.961|c|1
Behbeit el-Hagar|Per-Hebyt|31.289,31.028|t|3
Xois|Khasu|30.949,31.088|c|2
Busiris|Djedu|31.239,30.913|c|2
Athribis|Hut-heryib|31.186,30.468|c|1
Leontopolis|Taremu|31.355,30.682|c|2
Naukratis|Pi-emroye|30.591,30.901|h|1
Terenuthis|Mefkat|30.816,30.432|c|3
Letopolis|Khem|31.134,30.123|c|2
Pelusium|Sena|32.545,31.043|f|1
Tjaru|Sile|32.367,30.935|f|1
Per-Atum|Tell el-Maskhuta|32.099,30.552|c|2
Per-Sopdu|Saft el-Hinna|31.612,30.553|c|3
Merimde||30.848,30.323|c|3
Maadi||31.283,29.963|c|3
Helwan||31.290,29.875|n|3
Tura|Ra-au|31.300,29.935|q|2
Canopus|Pe-gwati|30.084,31.305|c|2
Thonis-Heracleion|Tjonis|30.133,31.313|h|2
Shedet|Crocodilopolis|30.834,29.323|c|1
Karanis||30.903,29.518|c|3
Dja|Medinet Madi|30.643,29.194|t|3
Dionysias|Qasr Qarun|30.418,29.407|t|3
Qasr el-Sagha||30.678,29.595|t|3
Tebtunis|Tepten|30.757,29.108|c|3
Heracleopolis|Hut-nen-nesut|30.934,29.085|c|1
Sedment||30.905,29.133|n|3
Gurob|Mer-wer|30.952,29.202|c|3
Ankyronpolis|Teudjoi, el-Hiba|30.922,28.784|f|3
Oxyrhynchus|Per-Medjed|30.657,28.536|c|1
Cynopolis|Saka|30.782,28.489|c|3
Tehna|Akoris|30.776,28.184|t|3
Zawyet el-Amwat|Hebenu|30.826,28.052|p|3
Beni Hasan|Menat-Khufu nearby|30.872,27.930|n|1
Speos Artemidos|Per-Pakhet|30.870,27.905|t|3
Antinoopolis||30.875,27.808|c|3
Hermopolis|Khemenu|30.804,27.781|c|1
Tuna el-Gebel||30.739,27.737|n|2
Deir el-Bersha||30.900,27.750|n|2
Hatnub|Hut-nebu|31.005,27.553|q|2
Meir||30.720,27.456|n|3
Cusae|Qis|30.819,27.440|c|2
Asyut|Zauty|31.173,27.174|c|1
Badari||31.424,26.965|n|2
Qau el-Kebir|Tjebu|31.516,26.900|n|3
Hut-Repit|Athribis (Wannina)|31.665,26.510|t|3
Akhmim|Ipu|31.746,26.565|c|1
Thinis|Tjenu|31.900,26.330|c|2
Beit Khallaf||31.790,26.320|n|3
Diospolis Parva|Hut-sekhem|32.283,26.025|c|3
Dendera|Iunet|32.670,26.142|t|1
Coptos|Gebtu|32.816,25.996|c|1
Naqada|Nubt|32.728,25.950|n|1
Qus|Gesa|32.764,25.915|c|3
Medamud|Madu|32.710,25.734|t|2
Hermonthis|Iuny|32.545,25.622|t|1
Tod|Djerty|32.533,25.583|t|2
Gebelein|Per-Hathor|32.483,25.483|n|2
Mo'alla|Hefat|32.514,25.470|n|3
Esna|Iunyt|32.556,25.293|t|1
Nekheb|El Kab|32.798,25.119|c|1
Nekhen|Hierakonpolis|32.779,25.097|c|1
Edfu|Behdet|32.873,24.978|t|1
Gebel el-Silsila|Kheny|32.934,24.640|q|1
Kom Ombo|Nubt|32.928,24.452|t|1
Aswan|Swenett|32.897,24.088|q|1
Philae|Pilak|32.884,24.025|t|1
Bigeh|Senmet|32.881,24.021|t|3
Kalabsha|Talmis|32.867,23.554|t|2
Beit el-Wali||32.865,23.553|t|3
Dendur|Tutzis|32.931,23.383|t|3
Gerf Hussein|Per-Ptah|32.900,23.283|t|3
Dakka|Pselkis|32.750,23.183|t|3
Kubban|Baki|32.767,23.183|f|2
Wadi es-Sebua|Per-Amun|32.533,22.767|t|2
Amada||32.250,22.717|t|2
Derr||32.200,22.733|t|3
Aniba|Miam|32.017,22.667|c|2
Qasr Ibrim|Pedeme|31.992,22.650|f|2
Toshka||31.883,22.483|n|3
Faras||31.483,22.200|t|3
Buhen||31.283,21.917|f|1
Wadi Hammamat|Ra-hennu|33.567,25.967|q|1
Bir Umm Fawakhir||33.600,26.012|q|3
Wadi el-Hudi||33.133,23.783|q|2
Berenice||35.476,23.910|h|1
Quseir el-Qadim|Myos Hormos|34.243,26.157|h|2
Mersa Gawasis|Saww|34.033,26.558|h|1
Wadi el-Jarf||32.656,28.889|h|1
Ain Sukhna||32.333,29.600|h|2
Serabit el-Khadim|Mefkat|33.459,29.037|q|1
Wadi Maghara|Khetiu Mefkat|33.367,28.900|q|2
Mons Porphyrites||33.300,27.250|q|2
Mons Claudianus||33.487,26.809|q|2
Siwa|Sekhet-imau|25.519,29.203|o|0
Bahariya|Djesdjes|28.867,28.350|o|1
Farafra|Ta-ihu|27.970,27.060|o|1
Dakhla|Wehat|29.000,25.550|o|1
Balat|Ayn Asil|29.292,25.560|c|3
Mut|Sebet|28.978,25.484|c|3
Deir el-Hagar|Set-wah|28.813,25.665|t|3
Kharga||30.550,25.450|o|1
Hibis|Hebet|30.556,25.477|t|3
Dush|Kysis|30.717,24.580|t|3
Zawyet Umm el-Rakham||27.033,31.400|f|1
Marsa Matruh|Paraetonium|27.245,31.360|h|2'''
regions='''Lower Egypt|Ta-Mehu|31.05,30.80|0
Upper Egypt|Ta-Shemau|32.0,26.75|0
Faiyum|Mer-wer|30.55,29.36|1
Wawat|Lower Nubia|32.35,23.35|0
Western Desert||27.8,29.3|0
Eastern Desert||33.0,27.75|0
Sinai|Biau|33.75,29.75|0
Wadi Natrun|Sekhet-hemat|30.3,30.42|2
Valley of the Kings||32.6015,25.7405|4
Valley of the Queens||32.5925,25.7277|4
Deir el-Medina||32.6015,25.7288|4
West Valley||32.5945,25.7425|5
Deir el-Bahari||32.6065,25.7390|4
Karnak|Ipet-sut|32.6582,25.7197|3
Luxor Temple|Ipet-resyt|32.6390,25.6995|3
Medinet Habu||32.6007,25.7197|4
Ramesseum||32.6105,25.7281|4
Malqata||32.5930,25.7130|4
Temple of Seti I||31.9192,26.1849|4
Osireion||31.9184,26.1842|5
Umm el-Qa'ab||31.9087,26.1750|4
Shunet el-Zebib||31.9075,26.1895|4
Great Temple of the Aten||30.8957,27.6512|4
Royal Wadi||30.985,27.625|4
Workmen's Village||30.9135,27.6355|5
Serapeum||31.2115,29.8747|4'''
# Boxes with buildings that OpenStreetMap maps as part of an ancient site, even without a name.
ancient=[(31.1255,29.971,31.1387,29.9812),(31.209,29.8655,31.2225,29.879),(32.6550,25.7155,32.6612,25.7215),
         (32.6055,25.7365,32.6085,25.7396),(32.6088,25.7268,32.6122,25.7296),(32.5990,25.7182,32.6030,25.7215),
         (32.6380,25.6983,32.6397,25.7004),(30.895,27.640,30.905,27.654),(30.900,27.662,30.908,27.673),
         (32.882,24.0225,32.8866,24.0275),(31.905,26.165,31.922,26.192),(32.667,26.139,32.672,26.144),
         (31.2040,29.8290,31.2260,29.8345),(31.876,30.9735,31.884,30.9815)]
modern=re.compile(r'hotel|view|inn\b|lounge|house\b(?<!birth house)|caf|mosque|church|museum|pharmac|ticket|visitor|maquette|checkpoint|school|library|center|centre|villa|camp|laduree|stable|hammam|restaurant|monaster|deir (apa|tadrus)|shade|offices?$|entrance|horus$|armed',re.I)
old=re.compile(r'pyramid|temple|tomb|mastaba|pylon|chapel|sphinx|kiosk|shrine|sanctuary|hypost|peristyle|colonnade|court\b|birth house|boat pits|\bNRT|\bKV ?\d|\bQV ?\d|\bTT ?\d|portal|gate(way)? of|festival|offering|northern palace|nilometer|storerooms|sokarian|botanical|wadjet|vestibule|hall of|terrasse|portico|amarna$|sanatorium',re.I)
busy={'hotel','mosque','church','cathedral','apartments','residential','house','commercial','retail','school','hut','roof','office'}
better={'Mastabat al-Fir’aun':"Mastabat el-Fara'un",'Southern South Saqqara pyramid':'South Saqqara Pyramid','Pyramid Senusret I':'Pyramid of Senusret I','Maidun Pyramid':'Meidum Pyramid',
'Sesostris II Pyramid':'Pyramid of Senusret II','Nebenpyramide':'Satellite Pyramid','Pyramid of Neferefe':'Pyramid of Neferefre','Unfinished Pyramid of Neferefe':'Pyramid of Neferefre','Tempel im Snofrutal':'Valley Temple of Sneferu',
'Temple of Sethos II':'Temple of Seti II','Temple of Ramses II':'Temple of Ramesses II','Alabaster Chapel of Hachepsut':'Alabaster Chapel of Hatshepsut','Tempel':'','obere Terrasse':'Upper Terrace','2nd pylon':'2nd Pylon',
'White Chapel of Senusret (Sesostris) I':'White Chapel of Senusret I','Great Temple':'Great Temple of Ramesses II',"Nefertari's Temple of Hathor":'Temple of Hathor and Nefertari','Northern palace القصر الشمالى':'North Palace',
'Amarna':'Great Palace','Temple':'','Pyramid of Khentkawes 1':'Tomb of Khentkawes I','Peristyle Hall of Thutmosis IV':'Peristyle Hall of Thutmose IV','Alabaster Chapel of Thutmosis III':'Alabaster Chapel of Thutmose III',
'Alabaster Chapel of Thutmosis IV':'Alabaster Chapel of Thutmose IV','Pyramid of Henutsen princess':'Pyramid of Henutsen','Temple of Kalabsha':'Kalabsha Temple (moved)'}

def pack(points,unit):
    out,last=[],(0,0)
    for x,y in points:
        p=(round(x*unit),round(y*unit))
        if out and p==last:continue
        out+=[p[0]-last[0],p[1]-last[1]];last=p
    return out
def polygons(shape):
    return [shape] if shape.geom_type=='Polygon' else [p for g in getattr(shape,'geoms',[]) for p in polygons(g)]
def rings(shape,tolerance,unit,least=0):
    return [pack(r.coords,unit) for p in polygons(shape.simplify(tolerance)) if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>least]]]

def features(name):
    for row in pq.read_table(overture/f'{name}.parquet').to_pylist():
        row['shape']=shapely.make_valid(shapely.from_wkb(row['geometry']))
        names=row['names'] or {}
        row['name']=dict(names.get('common') or {}).get('en') or names.get('primary') or ''
        row['tags']=dict(row.get('source_tags') or [])
        yield row

# The river and the lakes. The lakes at Toshka and Wadi el-Rayan are modern.
def smooth(points):
    """Rounds the corners of a line in degrees."""
    for _ in range(2):points=[points[0],*[q for a,b in zip(points,points[1:]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))],points[-1]]
    return points
frame=box(W,S,E,N)
water=[r for r in features('water') if r['shape'].geom_type.endswith('Polygon') and r['shape'].intersects(frame)]
nile=[r['shape'] for r in water if r['class']=='river']
# The pool between the two dams at Aswan is part of the river.
nile+=[r['shape'] for r in water if r['subtype']=='reservoir' and r['shape'].within(box(32.85,23.96,32.91,24.05)) and r['shape'].area>1e-4]
nile=unary_union([p.buffer(3e-5) for r in nile for p in polygons(r) if p.area>1e-7])
# Without quays, the mouths of canals and other modern spikes up to about 35 m wide.
nile=unary_union([p.buffer(-1.6e-4).buffer(1.9e-4) for p in polygons(nile) if p.area>4e-6]).intersection(nile)
# Barrages and bridges do not part it, and islands stay.
isles=unary_union([Polygon(i) for p in polygons(nile) for i in p.interiors])
for x,y in((32.557,25.317),(32.879,24.034)):nile=nile.union(nile.intersection(Point(x,y).buffer(.012)).buffer(.0022).buffer(-.0022).difference(isles))
nile=unary_union([p for p in polygons(nile) if p.area>3e-3])
nile=unary_union([Polygon(p.exterior,[i for i in p.interiors if Polygon(i).area>4e-7]) for p in polygons(nile)])
# Below Lake Nasser the old bed follows the line of OpenStreetMap. Its breadth of 600 m is an estimate.
bed=[l for r in features('water') if r['class']=='river' and r['shape'].geom_type=='LineString' and r['shape'].length>3 and 31<r['shape'].bounds[0]<31.3 for l in [r['shape']]]
if len(bed)!=1:sys.exit('the bed below Lake Nasser was not found')
# Where it would run through a site known on its west (-1) or east bank (1) it gives way.
course=np.array(LineString(smooth(list(bed[0].simplify(.002).coords))).segmentize(.002).coords)
for x,y,bank in((31.483,22.2,-1),(31.5667,22.2667,-1),(31.3533,21.9739,-1),(32.767,23.183,1),(32.5797,22.791,0),(32.0909,22.7201,0)):
    away=course-(x,y);far=np.hypot(*away.T);k=far.argmin();side=away[k]/far[k]
    if bank*side[0]>0:side=-side;need=.0045+far[k]
    else:need=.0045-far[k]
    if need>0:course=course+side*need*np.exp(-(np.hypot(*(course-course[k]).T)/.02)**2)[:,None]
bed=LineString(course).buffer(.0029).intersection(box(W,S,E,24.0)).difference(isles)
nile=unary_union([nile,bed.difference(nile.buffer(.001)),bed]).buffer(.0002).buffer(-.0002)
lakes=unary_union([r['shape'] for r in water if r['class'] in('lake','lagoon') and r['shape'].area>1.5e-3 and not re.search('Toshka|Ra[iy]',r['name'])])

# The flood plain: flat land at most a few metres above the river nearby.
Z=10;size=256*2**Z
def column(lon):return (lon+180)/360*size
def line(lat):return (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*size
x0,x1,y0,y1=int(column(W)),int(column(E)),int(line(N)),int(line(S))
height=np.zeros((y1-y0,x1-x0),np.float32)
for ty in range(y0//256,(y1-1)//256+1):
    for tx in range(x0//256,(x1-1)//256+1):
        a=np.asarray(Image.open(tiles/f'{Z}/{tx}-{ty}.png').convert('RGB'),np.float32)
        a=a[...,0]*256+a[...,1]+a[...,2]/256-32768
        ax,ay=tx*256-x0,ty*256-y0
        cx,cy=max(0,ax),max(0,ay);dx,dy=min(x1-x0,ax+256),min(y1-y0,ay+256)
        height[cy:dy,cx:dx]=a[cy-ay:dy-ay,cx-ax:dx-ax]
def raster(shape):
    canvas=np.zeros(height.shape,np.uint8)
    for p in polygons(shape):
        for ring,fill in [(p.exterior,1)]+[(i,0) for i in p.interiors]:
            xy=shapely.get_coordinates(ring)
            q=np.stack([(xy[:,0]+180)/360*size-x0,(1-np.arcsinh(np.tan(np.radians(xy[:,1])))/math.pi)/2*size-y0],1)
            cv2.fillPoly(canvas,[(q*16).round().astype(np.int32)],fill,shift=4)
    return canvas>0
def lat(row):return math.degrees(math.atan(math.sinh(math.pi*(1-2*(row+y0)/size))))
def lon(col):return (col+x0)/size*360-180
rows,cols=np.mgrid[:height.shape[0],:height.shape[1]]
latitude=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(rows+y0+.5)/size))));longitude=(cols+x0+.5)/size*360-180
river=raster(nile)&(latitude>23.98)
# River level at the nearest bank, taken as a low percentile so that bridges and trees do not count.
low=nd.percentile_filter(np.where(river,height,999),20,size=9)
at=nd.distance_transform_edt(~river,return_distances=False,return_indices=True)
level=nd.gaussian_filter(height[tuple(at)],6)
# One low spot of the elevation model must not cut the plain, so the level counts at least the mean of some 10 km of river.
near=nd.gaussian_filter(river.astype(np.float32),40,truncate=3)
mean=nd.gaussian_filter(np.where(river,np.clip(low,-5,200),0).astype(np.float32),40,truncate=3)/np.maximum(near,1e-6)
level=np.where((near>1e-4)&(latitude<30),np.maximum(level,mean[tuple(at)]),level)
distance=nd.distance_transform_edt(~river)
smooth=nd.median_filter(height,5)
plain=(smooth<level+np.where(latitude>30.1,5.5,9))&(latitude>24)&(distance<np.where(latitude>30.05,900,190))
# The Delta slopes gently to the sea, desert lies above the plane between its apex and the coast.
delta=latitude>30.05
plain&=~delta|(smooth<np.clip((31.45-latitude)*14.5+2.5,2.5,24))
plain&=~(delta&(longitude<30.95-(latitude-30.05)*1.12))&~(delta&(longitude>31.3+(latitude-30.05)*1.35))
# The line in the south-west keeps out the depression of Wadi el-Rayan.
faiyum=(longitude+.875*latitude>56.14)&(longitude>30.36)&(longitude<31.02)&(latitude>29.05)&(latitude<29.56)&(smooth<25)&(smooth>-44)
# The fields end at Lake Qarun, north of it lies desert.
shore=max((p for p in polygons(lakes) if p.bounds[0]>30.3 and p.bounds[2]<30.9 and 29.3<p.bounds[1]<29.5),key=lambda p:p.area)
top={round(x,2):y for x,y in sorted((round(x,2),y) for x,y in shapely.get_coordinates(shore.segmentize(.002)))}
faiyum&=latitude<np.interp(longitude,[30.36,*top,30.87,31.02],[next(iter(top.values())),*top.values(),29.545,29.56])
plain=nd.binary_opening(plain,iterations=2)|faiyum|river
plain=nd.binary_closing(plain,iterations=4)&(height>-60)
part,count=nd.label(plain)
sizes=np.bincount(part.ravel());sizes[0]=0
plain=nd.binary_fill_holes(part==sizes.argmax())|((part>0)&(sizes[part]>4000))
canvas=cv2.resize(cv2.GaussianBlur(plain.astype(np.float32),(0,0),1.6),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)>.5
found,tree=cv2.findContours(canvas.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
shell=[]
for c,(_,_,_,up) in zip(found,tree[0]):
    if len(c)<40:continue
    p=Polygon([(lon(x/2+.25),lat(y/2+.25)) for x,y in c[:,0]]).buffer(0)
    if p.area>2e-4:shell.append((up<0,p))
flood=unary_union([p for outer,p in shell if outer]).difference(unary_union([p for outer,p in shell if not outer and p.area>1.5e-3]))
flood=max(polygons(flood),key=lambda p:p.area)
raw=np.memmap(shores/'gshhs_f.dat','<f4','r').reshape(-1,2)
coast=[]
for row in open(shores/'gshhsmeta_f.dat'):
    level,area,count,south,north,start,*_=row.split()
    if level!='1' or float(area)<5 or float(south)>32 or float(north)<30:continue
    points=np.array(raw[int(start)//8:int(start)//8+int(count)])
    if points[:,0].max()>29 and points[:,0].min()<34:coast.append(shapely.make_valid(Polygon(points)).intersection(box(29,21,34.5,32)))
# Closing the gap of the Suez Canal, which is not ancient.
flood=flood.intersection(unary_union(coast)).buffer(.003).buffer(-.003)
near=flood.buffer(.01)
nile=unary_union([p for p in polygons(nile) if near.intersects(p)]).intersection(box(W,S,E,N))
print('flood plain',round(flood.area,2),shapely.count_coordinates(flood))

out=root/'public/egypt';out.mkdir(exist_ok=True)
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/f'{name}.json').write_text(text);print(name,len(text)//1024,'KB')
land={'map':{'flood':rings(flood,.0035,1000,3e-4),'river':rings(nile,.0012,2000,1.2e-5),'lakes':rings(lakes,.002,1000,1e-4)},
      'detail':{'flood':rings(flood,.0002,10000,1e-4),'river':rings(nile,.00006,20000,4e-7),'lakes':rings(lakes,.0003,10000,2e-5)}}
if str(pleiades)=='water':
    for name,data in land.items():save(name,json.loads((out/f'{name}.json').read_text())|data)
    sys.exit()

# Monuments.
marks,labels,walls=[],[],[]
boxes=unary_union([box(*b) for b in ancient])
def kind(name):
    return 'p' if re.search('pyramid',name,re.I) and 'temple' not in name.lower() else 'n' if re.search(r'tomb|mastab|\bTT|\bKV|\bQV|NRT',name,re.I) else 't'
seen=set()
def label(name,shape,rank=None):
    name=better.get(name,name).strip(' .').replace('The Tomb Of','Tomb of').replace('(TT1','(TT 1').replace('(TT2','(TT 2')
    if not name or re.search(r'[؀-ۿ]',name):return
    at=shape.representative_point()
    key=(name,round(at.x,3),round(at.y,3))
    if key in seen:return
    seen.add(key)
    area=shape.area*1.1e10
    k=kind(name)
    labels.append([rank if rank is not None else 0 if area>9000 and k!='n' or name=='The Great Sphinx' else 1 if area>1500 else 2 if area>250 else 3,round(at.x,6),round(at.y,6),name,k,round((shape.bounds[2]-shape.bounds[0])*.45,6)])
for r in features('building'):
    shape,name=r['shape'],r['name']
    if not polygons(shape) or not any(s['dataset']=='OpenStreetMap' for s in r['sources']):continue
    named=bool(old.search(name)) and not modern.search(name) and r['class'] not in busy
    if not named and (r['class'] in busy or modern.search(name) or not shape.representative_point().within(boxes)):continue
    shape=unary_union(polygons(shape))
    # Four corners let the viewer draw the edges of a pyramid.
    if kind(name)=='p' and shape.area>.8*(square:=shape.minimum_rotated_rectangle).area:shape=square
    marks.append([kind(name) if name else 'x',shape])
    if named:label(name,shape)
for source in('infrastructure','land_use','land'):
    for r in features(source):
        tags,shape=r['tags'],r['shape']
        if not(31<shape.centroid.x<33.1 or 30.8<shape.centroid.x<31):continue
        name=r['name']
        tomb=tags.get('historic')=='tomb' and (re.search(r'\b(KV|QV|TT|WV)',name+tags.get('ref','')) or 32.58<shape.centroid.x<32.63 and 25.70<shape.centroid.y<25.76)
        if tomb:
            for p in polygons(shape):marks.append(['n',p])
            title=name if re.search('tomb|KV|QV|WV',name,re.I) else 'Tomb of '+name if name else tags.get('ref','')
            if title and len(title)<60:label(title,shape,2 if 'KV' in title else 3)
        elif shape.geom_type.endswith('LineString') and (r['class']=='wall' or tags.get('historic') in('wall','citywalls')) and shape.within(boxes.buffer(.0008)) and not modern.search(name):
            walls+=[l for l in getattr(shape,'geoms',[shape])]
print(len(marks),'footprints',len(walls),'walls',len(labels),'names')

# Places. Pleiades fills the gaps between the sites listed above.
places=[]
for row in sites.splitlines():
    name,other,at,k,rank=row.split('|');x,y=map(float,at.split(','))
    places.append([int(rank),x,y,name,other,k])
z=zipfile.ZipFile(pleiades)
def table(name):return list(csv.DictReader(io.TextIOWrapper(z.open(next(n for n in z.namelist() if n.endswith(f'/data/gis/{name}.csv') or n.endswith(f'/{name}.csv'))),'utf-8-sig')))
known={r['id']:r for r in table('places') if r['representative_longitude'] and 24.5<float(r['representative_longitude'])<36 and 21.8<float(r['representative_latitude'])<31.7}
types={}
for r in table('places_place_types'):types.setdefault(r['place_id'],set()).add(r['place_type'])
start={}
for r in table('location_points')+table('location_polygons')+table('names'):
    v=r.get('year_after_which')
    if v and r['place_id'] in known:start[r['place_id']]=min(start.get(r['place_id'],9999),int(float(v)))
sort=[('p',{'pyramid'}),('t',{'temple','temple-2','sanctuary'}),('n',{'cemetery','tomb'}),('f',{'fort','fort-2'}),('q',{'quarry','mine','mine-2'}),('h',{'port'}),('c',{'settlement','tell','archaeological-site','urban'})]
extra=0
for i,r in known.items():
    k=next((k for k,w in sort if types.get(i,set())&w),None)
    x,y=float(r['representative_longitude']),float(r['representative_latitude'])
    if not k or r['location_precision']!='precise' or start.get(i,9999)>-30 or x>34.2 and y>29.3:continue
    name=re.sub(r'\s*\((settlement|temple|fort)\)','',r['title'].split('/')[0]).translate({40:None,41:None,91:None,93:None}).strip('*?‘’ ')
    if not name or len(name)>30 or re.search(r'[\d…*?]|ntitled|nnamed|, Temple|Theban Tomb',name) or not name[0].isupper():continue
    if any(abs(a[1]-x)<.02 and abs(a[2]-y)<.02 for a in places) or any(abs(a[1]-x)<.004 and abs(a[2]-y)<.004 for a in labels):continue
    places.append([4,round(x,4),round(y,4),name,'',k]);extra+=1
places.sort(key=lambda p:p[0])
print(extra,'places from Pleiades')
for p in places:
    if p[0]<4:
        near=sorted((math.hypot(float(r['representative_longitude'])-p[1],float(r['representative_latitude'])-p[2])*111,r['title']) for r in known.values())[:1]
        if near and near[0][0]>1.5:print('  check',p[3],p[4],near)

areas=[]
for row in regions.splitlines():
    name,other,at,rank=row.split('|');areas.append([int(rank),*map(float,at.split(',')),name,other])
save('map',land['map']|{'places':places,'regions':sorted(areas)})
save('detail',land['detail']|{'marks':[[k,rings(s,1e-6,1e6)] for k,s in marks],'walls':[pack(l.coords,1e6) for l in walls],'labels':sorted(labels)})
