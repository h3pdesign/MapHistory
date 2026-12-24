#!/usr/bin/env python3
"""Build the maps of the Maya, the Aztecs and the Inca in public/maya, public/aztec and public/inca.
Needs shapely, NumPy, SciPy, Pillow, OpenCV, scikit-image and pyarrow.

Usage: python3 scripts/americas.py OVERTURE CLIOPATRIA TILES SHORELINES [maya|aztec|inca ...]
  OVERTURE    building, infrastructure and segment as REGION-TYPE.parquet for the boxes in
              data/americas/REGION.txt from Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL), and
              trails.parquet, segments named after the Inca road between 81° W-64° W and 36° S-2° N
  CLIOPATRIA  cliopatria.geojson from https://github.com/Seshat-Global-History-Databank/cliopatria (CC BY 4.0)
  TILES       Terrain Tiles as ZOOM/X-Y.png, see scripts/earth.py. Missing ones are downloaded.
  SHORELINES  mpl_toolkits/basemap_data from basemap_data_hires on PyPI (GSHHG, LGPL)

data/americas/REGION.txt has these sections:
  sites    name | other name | longitude,latitude | kind | rank from 0 (always shown) to 3
  regions  name | other name | longitude,latitude | rank
  plans    box round a monument as longitude,latitude | half width in degrees | town, if modern houses
           stand there, so that only named or historic structures count
  roads and causeways  names, label, dates, what is known and how, points. See the comment there. The points of
           a road are joined by the easiest way over the terrain, those of a causeway by straight lines
  dikes    points joined by straight lines

With --roads before the names of the regions only the roads, causeways, sites and regions are renewed in the
existing files. That needs neither Overture nor Cliopatria.
"""
import json,math,re,sys,urllib.request
from pathlib import Path
import cv2
import numpy as np
import pyarrow.parquet as pq
import shapely
from PIL import Image
from scipy import ndimage as nd
from shapely.geometry import LineString,Polygon,box,shape
from shapely.ops import linemerge,unary_union
from skimage.graph import MCP_Geometric

overture,cliopatria,tiles,shores=map(Path,sys.argv[1:5])
root=Path(__file__).parent.parent
# Realm shown for each region: names in Cliopatria and the year.
realms={'maya':[(0,'Mayan City-States',750)],'aztec':[(0,'Aztec Triple Alliance',1519),(1,'Michoacán',1519)],'inca':[(0,'Inca Empire',1530)]}
modern=re.compile(r'hotel|view|inn\b|lounge|caf[eé]|iglesia|capilla|parroquia|church|templo de (san|la|nuestra)|santuario de nuestra|catedral|convento|muse[ou]|pharmac|farmacia|ticket|taquilla|boleter|visitor|visitante|checkpoint|school|escuela|library|center|centre|centro|villa|camp|restaurant|tienda|shop|store\b|sanitario|servicios|toilet|baño|estaciona|parking|parqu|hospital|cl[ií]nic|office|oficina|hostal|hostel|lodge|mercado|market|banco|bank|calle|avenida|colegio|jard[ií]n|universidad|edificio (?!\d|[a-z]\b|de los|del?\b)|palacio (municipal|nacional|de (gobierno|justicia|bellas))|palace of just|entrance|entrada|guard|caseta|estadio|instituto|municip|terminal|taller|casa de (cultura|la cultura)|biblioteca|teatro|cine\b|gimnasio|plaza de toros|torre |residencial|condominio|cable|glamp|refugio|hacienda|rancho|kiosco|mirador|deposito|bodega|inah',re.I)
old=re.compile(r'pir[aá]mid|temple|templo|structure|estructura|tomb|tumba|palac|ball ?court|juego de pelota|acropolis|acr[oó]polis|altar|stela|estela|platform|plataforma|gro?up[oe]?\b|huaca|kallanka|ushnu|qolqa|colca|chullpa|castillo|observator|caracol|tzompantli|adoratorio|mound|mont[ií]culo|sun|sol\b|luna|moon|sacred|house of|casa (de|del|colorada|real)|nunnery|cuadr[aá]ngulo|quetzal|serpent|jaguar|tigre|edificio|building [a-z\d]|yacata|tlaloc|ehecatl|calendar|coyolxauh|etapa|venus|warriors|guerreros|columnas|kancha|qorik|inti|sector|muralla|kalasasaya|puma|akapana|kantat|putuni|semi|wall of|\b[0-9]+[a-z]-[0-9]+|\bchi?k an|\ban$',re.I)
busy={'hotel','church','cathedral','chapel','apartments','commercial','retail','school','roof','office','hospital','civic','residential','garage','garages','industrial','warehouse','toilets','kiosk','service','train_station','university','stadium','parking','shed','supermarket','monastery','government','public','greenhouse','static_caravan'}
# Modern buildings whose names sound old, and names that say nothing.
drop=re.compile(r"corporativo|chocolines|sedesol|issste|ayuntamiento|arzobispado|national palace|autonom[ií]a|leona vicario|apartado|(complejo|tem[aá]tico) quetzalcoatl|pabellon|quetzalcoatl parque|sala hist|septiembre|abril|imprenta|sombrero|cholula$|frida|miscelanea|espuma|virgen|inti killa|super sol|marisco|aviario|etapa ep|sunarp|embarcadero|gavilanes|shanel|sede social|temp.*trujillo|monte (oreb|carmelo)|castillo del sol|nazarenas|serpentario|rackchi templo|el conejo$|arqueol[oó]gica$|cahal pech$|luna de moche",re.I)
nameless=re.compile(r'(El )?(Templo|Tumba|Plataforma|Altar|Estructura|Muralla|Puma|Palacio|Palace|Observatory|Grupo [B\d]+|Grupo II?|Adoratorio)$',re.I)
better={'Cuadrángulo de las Monjas':'Nunnery Quadrangle','Casa de la Vieja':"House of the Old Woman",'Casa de las Tortugas':'House of the Turtles','Pirámide Magician':'Pyramid of the Magician','Gran Pirámide':'Great Pyramid','La Gran acrópolis':'Great Acropolis','La Gran Pirámide':'Great Pyramid','Grupo Norte':'North Group','Grupo del Sur':'South Group',
'Cuadrángulo de Yaxkán':'Yaxkán Quadrangle','Plaza A - Complejo de Piramides Gemelas':'Twin Pyramid Complex','Edificio de las Pilastras':'Building of the Pilasters','Pyramid of the Kinich Kakmó':"K'inich K'ak' Mo' Pyramid",'Pyramid of the Itzmatul':'Itzamatul Pyramid','Pyramid of the Kabul':"Kabul Pyramid",'Pyramid of the Habuk':"Habuk Pyramid",
'Pequeña Acrópolis':'Small Acropolis','Acrópolis-Conjunto Cobá':'Cobá Group','Gran Acrópolis / Estructura XX':'Great Acropolis','Acrópolis Chik Naab':'Chiik Naab Acropolis','Temple of the Sur':'South Temple','Cuadrángulo Sureste':'Southeast Quadrangle','Edificio de las Columnas':'Building of the Columns','Edificio de los Tucanes':'Building of the Toucans',
'Building 1: Templo del Buho':'Temple of the Owl','Building 2: Templo de los Cormoranes':'Temple of the Cormorants','Las Pirámides Gemelas':'Twin Pyramids','Palacio ovale':'Oval Palace','Grupo Macanxoc':'Macanxoc Group','Building 1 - Edificio de las Pinturas':'Temple of the Murals','Pirámide circular':'Round Pyramid','Platform de las Estelas':'Platform of the Stelae',
'Temple of the Guerreros (XVII)':'Temple XVII, of the Warriors','Building 14 (Juego de Pelota)':'Ball Court','Temple of the Linteles':'Temple of the Lintels','Casa de la Insignia Real (Estructura 2C4)':'House of the Royal Insignia','Segunda Casa (Estructura 2C2)':'Second House','Edificio de las Columnas (Estructura 1C1)':'Building of the Columns','El Palacio - Grupo 1':'Palace, Group 1',
'Piramide Oeste':'West Pyramid','Piramide Este':'East Pyramid','Pirámide Sur':'South Pyramid','Palace of the Estelas':'Palace of the Stelae','Casa del Sol':'House of the Sun','Edificio de los Cautivos':'Building of the Captives','Temple of the Dinteles - Edificio 6':'Temple of the Lintels','Palacio Sur':'South Palace','Palacio Norte':'North Palace',
'Casa de los Metates y Casa de las Mestizas':'House of the Metates','Casa de Chultún':'House of the Chultun','El Palacio':'Palace','El Laberinto - Edificio 19':'The Labyrinth','Casa del Pastel':'House of the Pastel','Altar of los Glifos':'Altar of the Glyphs','Casa Colorada':'Red House','Platform de los cuchillos':'Platform of the Knives','Platform de Venus':'Venus Platform',
'Altar Circular':'Round Altar','Conjunto de Palacios':'Palace Group','Temple of the began':'','Casa de los cuatro reyes':'House of the Four Kings','Grupo de los Murciélagos':'Group of the Bats','El Altar':'','Edificio23':'Building 23','Talud-Tablero Temple':'Talud-Tablero Temple','Palace of the Masks':'Palace of the Masks',
'Yacatas de Tzintzuntzan':'Yácatas','Las Yacatas':'Yácatas','Palacio Quemado':'Burnt Palace','Pirámide A':'Pyramid A','Pirámide B':'Pyramid B, Atlantean figures','Pyramid of the Cuicuilco':'Circular Pyramid','Pyramid of the Tenayuca':'Pyramid of Tenayuca','Temple Mayor':'Templo Mayor','Zona arqueológica del Templo Mayor':'','Palacio de Zacuala':'Zacuala Palace',"Yayahuala's Palace":'Yayahuala Palace','Conjunto Plaza Oeste':'West Plaza Compound',
'Temple of the Quetzalcoatl':'Feathered Serpent Pyramid','Pyramid of the Santa Cecilia Acatitlan':'Pyramid','Temple Mayor Tlatelolca':'Templo Mayor of Tlatelolco','Recinto de los Guerreros Águila':'House of the Eagles','Gran Pirámide Plaza':'Great Pyramid','Pyramid of the Nichos (Edificio 1)':'Pyramid of the Niches','Zona arqueológica de Mitla - Grupo del Sur':'South Group','Temple Ehécatl Quetzalcóatl':'Temple of Ehecatl-Quetzalcoatl',
'Altar Serpientes entrecruzadas':'Altar of the Entwined Serpents','Piramide gemela':'Twin Pyramid','Temple Calendárico Tlateloco':'Calendar Temple','Temple Tepoztecatl':'Temple of Tepoztecatl','Pirámide Fuego Nuevo':'New Fire Pyramid','Murallas de la Ciudadela':'Walls of the Citadel','Media Luna':'Half Moon','Monticulo J':'Mound J','Temple of the Agua':'Water Temple','Altar del Trono del cacique Chicomacatl':'Altar of Chicomacatl',
'Palace of the columnas':'Palace of the Columns','Temple Rojo Sur':'Red Temple, south','Temple Rojo Norte':'Red Temple, north','Tumba Tripel':'Triple Tomb','Altar del Fuego Nuevo':'New Fire Altar','Residence of Tomb 56':'Residence of Tomb 56',
'Laberinto - Fechech An':'Fechech An','Rivero - Chol An':'Chol An','Tello - Tsuts An':'Tsuts An','Palacio Amurallado Nik An':'Nik An','Bandelier - Ñaing-An':'Ñaing An','Huaca del Sol':'Huaca del Sol','Piramide La Cantera':'Quarry Pyramid','Piramide Central':'Central Pyramid','Piramide Mayor':'Great Pyramid','Piramide Menor':'Lesser Pyramid','Piramide La Galeria':'Gallery Pyramid',
'Plaza del Templo del Sol y la Luna':'Temple of the Sun and the Moon','Grupo de las Tres Portadas':'Group of the Three Doorways'}
translate=[(r'^Pir[aá]mide (de la|de los|de las|del|de) ',r'Pyramid of the '),(r'^Templo (de la|de los|de las|del) ','Temple of the '),(r'^Templo (de )?','Temple '),(r'^Palacio (de la|de los|de las|del) ','Palace of the '),(r'^Estructura ','Structure '),(r'^Edificio (?=[A-Z\d])','Building '),
    (r'^Juego de [Pp]elota( Sur| Norte)?.*','Ball Court'),(r'^Gran Plaza$','Great Plaza'),(r'^Acr[oó]polis (Norte|del Norte)$','North Acropolis'),(r'^Acr[oó]polis Central$','Central Acropolis'),(r'^Acr[oó]polis Sur$','South Acropolis'),(r'^(Gran|La Gran) Acr[oó]polis\.?$','Great Acropolis'),(r'^(La )?Acr[oó]polis$','Acropolis'),(r'^Tumba ','Tomb '),(r'^Plataforma ','Platform '),(r'^Altar de ','Altar of '),
    (r'(?<!Huaca del) (Sol)$',' Sun'),(r' (Luna)$',' Moon'),(r' (del )?Adivino$',' Magician'),(r' Tigre$',' Jaguar'),(r' Gobernador$',' Governor'),(r' (Las )?Inscripciones$',' Inscriptions'),(r' Guerreros$',' Warriors'),(r' Nichos$',' Niches'),(r' Máscaras$',' Masks'),(r' Mascarones$',' Masks'),(r' Jaguares$',' Jaguars'),(r' Columnas$',' Columns')]

def read(region):
    parts,name={},None
    for row in (root/f'data/americas/{region}.txt').read_text().splitlines():
        if row.startswith('['):name=row.strip('[]');parts[name]=[]
        elif row and not row.startswith('#'):parts[name].append(row)
    return parts
def spot(text):return tuple(map(float,text.split(',')))
def pack(points,unit):
    out,last=[],(0,0)
    for x,y in points:
        p=(round(x*unit),round(y*unit))
        if out and p==last:continue
        out+=[p[0]-last[0],p[1]-last[1]];last=p
    return out
def polygons(g):return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in polygons(q)]
def lines(g):return [g] if g.geom_type=='LineString' else [p for q in getattr(g,'geoms',[]) for p in lines(q)]
def rings(g,tolerance,unit,least=0):
    return [pack(r.coords,unit) for p in polygons(g.simplify(tolerance)) if p.area>least for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>least]]]
def features(name):
    for row in pq.read_table(overture/f'{name}.parquet').to_pylist():
        row['shape']=shapely.from_wkb(row['geometry'])
        if not row['shape'].is_valid:row['shape']=shapely.make_valid(row['shape'])
        names=row['names'] or {}
        row['name']=dict(names.get('common') or {}).get('en') or names.get('primary') or ''
        row['tags']=dict(row.get('source_tags') or [])
        yield row

class Terrain:
    """Heights of Terrain Tiles at one zoom for a box."""
    def __init__(self,z,west,south,east,north):
        self.size=256*2**z
        self.x0,self.x1=int(self.column(west)),int(self.column(east))+1
        self.y0,self.y1=int(self.line(north)),int(self.line(south))+1
        self.z=np.zeros((self.y1-self.y0,self.x1-self.x0),np.float32)
        for ty in range(self.y0//256,(self.y1-1)//256+1):
            for tx in range(self.x0//256,(self.x1-1)//256+1):
                file=tiles/f'{z}/{tx}-{ty}.png'
                if not file.exists():
                    file.parent.mkdir(parents=True,exist_ok=True)
                    file.write_bytes(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{tx}/{ty}.png',timeout=60).read())
                a=np.asarray(Image.open(file).convert('RGB'),np.float32)
                a=a[...,0]*256+a[...,1]+a[...,2]/256-32768
                ax,ay=tx*256-self.x0,ty*256-self.y0
                cx,cy=max(0,ax),max(0,ay);dx,dy=min(self.z.shape[1],ax+256),min(self.z.shape[0],ay+256)
                self.z[cy:dy,cx:dx]=a[cy-ay:dy-ay,cx-ax:dx-ax]
    def column(self,lon):return (lon+180)/360*self.size
    def line(self,lat):return (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*self.size
    def cell(self,p):return int(self.line(p[1])-self.y0),int(self.column(p[0])-self.x0)
    def place(self,row,col):return ((col+self.x0)/self.size*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*(row+self.y0)/self.size)))))
    def raster(self,g):
        canvas=np.zeros(self.z.shape,np.uint8)
        for p in polygons(g):
            for ring,fill in [(p.exterior,1)]+[(i,0) for i in p.interiors]:
                q=np.array([(self.column(x)-self.x0,self.line(y)-self.y0) for x,y in ring.coords])
                cv2.fillPoly(canvas,[(q*16).round().astype(np.int32)],fill,shift=4)
        return canvas>0

def shorelines(west,south,east,north):
    """Land and lakes inside a box."""
    raw=np.memmap(shores/'gshhs_f.dat','<f4','r').reshape(-1,2)
    frame,land,lakes=box(west,south,east,north),[],[]
    for row in open(shores/'gshhsmeta_f.dat'):
        level,area,count,low,high,start,*_=row.split()
        if level not in '12' or float(area)<(3 if level=='1' else 40) or float(low)>north or float(high)<south:continue
        p=np.array(raw[int(start)//8:int(start)//8+int(count)],float)
        if p[:,0].min()>180:p[:,0]-=360
        elif p[:,0].max()>180:p[:,0]-=360
        if p[:,0].max()<west or p[:,0].min()>east:continue
        (land if level=='1' else lakes).append(shapely.make_valid(Polygon(p)).intersection(frame))
    return unary_union(land),unary_union(lakes)

def road(points,lakes):
    """The quickest way on foot between points, after Tobler. Lakes and the sea are closed."""
    out=[]
    for a,b in zip(points,points[1:]):
        gap=max(.12,.3*math.hypot(a[0]-b[0],a[1]-b[1]))
        frame=(min(a[0],b[0])-gap,min(a[1],b[1])-gap,max(a[0],b[0])+gap,max(a[1],b[1])+gap)
        land=Terrain(9 if gap<.6 else 8,*frame)
        cell=40075017/land.size*math.cos(math.radians(a[1]))
        dy,dx=np.gradient(nd.gaussian_filter(land.z,1),cell)
        slope=np.hypot(dx,dy)
        cost=np.exp(3.5*np.abs(slope*.7+.05))
        cost[land.raster(lakes)|(land.z<=0)]=60
        start,end=land.cell(a),land.cell(b)
        search=MCP_Geometric(cost);search.find_costs([start],[end])
        way=[land.place(r+.5,c+.5) for r,c in search.traceback(end)]
        way[0],way[-1]=a,b
        # Grid steps become a smooth course.
        way=np.array(way)
        if len(way)>5:way[1:-1]=np.stack([nd.gaussian_filter1d(way[:,i],1.5,mode='nearest') for i in(0,1)],1)[1:-1]
        out+=[tuple(p) for p in way[1 if out else 0:]]
    return LineString(out)

def places_of(data):
    places=[]
    for row in data['sites']:
        name,other,at,k,rank=row.split('|');places.append([int(rank),*spot(at),name,other,k])
    places.sort(key=lambda p:p[0])
    areas=[]
    for row in data['regions']:
        name,other,at,rank=row.split('|');areas.append([int(rank),*spot(at),name,other])
    return places,sorted(areas),(min(p[1] for p in places)-3,min(p[2] for p in places)-3,max(p[1] for p in places)+3,max(p[2] for p in places)+3)

def old_lakes(data):
    """The lakes of the Basin of Mexico around 1519: ground below the old shore, with the islands left out."""
    if 'shore' not in data:return Polygon()
    old_shore,islands=[unary_union([Polygon([spot(p) for p in row.split()]) for row in data[part]]) for part in('shore','islands')]
    return old_shore.buffer(.006).buffer(-.012).buffer(.006).difference(islands.buffer(.002).buffer(-.004).buffer(.002))

def network(data,lakes):
    """What is known of each road and causeway, and their lines as (number of the road, line)."""
    ways,layers=[],{'roads':[],'causeways':[]}
    used=None
    for layer in layers:
        for row in data.get(layer,[]):
            en,de,short,kurz,when,wann,fact,wissen,known,points=map(str.strip,row.split('|'))
            points=[spot(p) for p in points.split()]
            line=road(points,lakes) if known=='m' else LineString(points)
            ways.append([en,de,short,kurz,when,wann,fact,wissen,known])
            parts=[line]
            if known=='m':
                # A shared stretch is drawn once.
                rest=line if used is None else line.difference(used)
                parts=[p for p in lines(linemerge(rest) if rest.geom_type!='LineString' else rest) if p.length>.01]
                used=line.buffer(.004) if used is None else used.union(line.buffer(.004))
                # What the drawn line measures, since the course of the real road is not known.
                xy=np.array(line.coords);step=np.diff(xy,axis=0)
                ways[-1].append(round(float(np.hypot(step[:,0]*np.cos(np.radians(xy[1:,1])),step[:,1]).sum()*111.2)))
            layers[layer]+=[(len(ways)-1,p) for p in parts]
    return ways,layers
def level_of(layers,fine):
    """Lines of the roads for one level, each after the number of its road."""
    return {name:[[i,*pack(l.simplify(.0025/fine).coords,2000*fine)] for i,l in rows if fine>1 or l.length>.004] for name,rows in layers.items()}

def renew(region):
    data=read(region);places,areas,bounds=places_of(data)
    ways,layers=network(data,unary_union([shorelines(*bounds)[1],old_lakes(data)]))
    for name,fine in(('map',1),('detail',10)):
        file=root/f'public/{region}/{name}.json';content=json.loads(file.read_text())
        content.update({k:v for k,v in level_of(layers,fine).items() if v})
        if fine==1:content.update(places=places,regions=areas,ways=ways)
        file.write_text(json.dumps(content,ensure_ascii=False,separators=(',',':')))
    for way in ways:print(region,way[2],way[9:])

def build(region):
    data=read(region)
    places,areas,bounds=places_of(data)
    land,lakes=shorelines(*bounds)
    # The realm. Its coarse outline is extended to the shore and cut there.
    entries=json.loads(cliopatria.read_text())['features'];realm=[]
    for kind,name,year in realms[region]:
        g=unary_union([shapely.make_valid(shape(f['geometry'])) for f in entries if f['properties']['Name']==name and f['properties']['FromYear']<=year<=f['properties']['ToYear']])
        strip=land.simplify(.02).boundary.intersection(box(*bounds).buffer(-.2)).buffer(.45).intersection(g.buffer(.4))
        g=g.buffer(.25).buffer(-.25).union(strip).buffer(.15).buffer(-.3).buffer(.15).intersection(land.simplify(.002))
        if kind:g=g.difference(realm[0][1])
        realm.append((kind,unary_union([p for p in polygons(g) if p.area>.01])))
    water=old_lakes(data)
    ways,named=network(data,unary_union([lakes,water]))
    layers={'lakes':water,'ramparts':[LineString([spot(p) for p in row.split()]) for row in data.get('dikes',[])]}
    if region=='inca':
        trails=[l for r in features('trails') if re.search(r'qhapaq|capac ?ñan|kapac|camino (del )?inca\b|inca trail',r['name'],re.I) and not re.search('avenida|calle|jir[oó]n|carretera',r['name'],re.I) and r['class'] in('path','footway','track','steps','bridleway','unclassified','pedestrian') for l in lines(r['shape'])]
        layers['trails']=[l for l in lines(linemerge(trails))]

    # Ground plans.
    marks,labels,walls,seen=[],[],[],set()
    boxes=[]
    for row in data['plans']:
        at,half,town=(row+'|').split('|')[:3];x,y=spot(at);half=float(half);boxes.append((box(x-half,y-half,x+half,y+half),bool(town)))
    everywhere=unary_union([b for b,_ in boxes]);quiet=unary_union([b for b,town in boxes if not town])
    tree=shapely.STRtree([b for b,_ in boxes])
    def kind(name):
        n=name.lower()
        return 'p' if re.search('pir[aá]mid|pyramid|^huaca (del|de la|cao)|^castillo$|el castillo|yacata',n) else 'n' if re.search(r'tomb|tumba|chullpa',n) else 'b' if re.search('palac|house|casa|nunnery',n) else 't'
    def label(name,g,rank=None):
        if nameless.fullmatch(name):return
        plain=name=better.get(name,name)
        for a,b in translate:name=re.sub(a,b,name)
        name=better.get(name,name) if name!=plain else name
        name=name.replace(' the the ',' the ').strip(' .')
        if not 2<len(name)<48 or re.fullmatch(r'[\d\W]+',name):return
        at=g.representative_point();key=(name,round(at.x,3),round(at.y,3))
        if key in seen:return
        seen.add(key);area=g.area*1.15e10;k=kind(name)
        if rank is None:rank=0 if area>1800 and not re.match('Structure|Building|Platform',name) else 1 if area>700 else 2 if area>150 else 3
        labels.append([rank,round(at.x,6),round(at.y,6),name,k,round((g.bounds[2]-g.bounds[0])*.45,6)])
    shapes=[]
    for source in('building','infrastructure','land_use','land'):
        for r in features(f'{region}-{source}'):
            g,name,tags,klass=r['shape'],r['name'],r['tags'],r['class']
            if not everywhere.contains(shapely.centroid(g)):continue
            if drop.search(name):continue
            named=bool(old.search(name)) and not modern.search(name)
            historic=tags.get('historic') not in(None,'no','monument','memorial','church','building')
            ways=lines(g)
            if ways:
                if source=='infrastructure' and klass in('wall','retaining_wall','city_wall') and (historic or quiet.contains(shapely.centroid(g))):walls.extend(ways)
                continue
            parts=polygons(g)
            if not parts:continue
            g=unary_union(parts);area=g.area*1.15e10
            if source=='building':
                if not any(s['dataset']=='OpenStreetMap' for s in r['sources']):continue
                if modern.search(name) or klass in busy and not named:continue
                if not named and not quiet.contains(shapely.centroid(g)):continue
                if klass in('house','hut','cabin','bungalow','detached') and not named and region!='inca':continue
            elif source=='infrastructure':
                if not(historic or named) or klass in('parking','bridge') or modern.search(name):continue
            elif not(named and historic) and not(named and re.search('pir[aá]mid|pyramid|juego de pelota|acr[oó]polis|gran plaza|akropolis|yacata|templo|huaca',name,re.I) and area<60000):continue
            if area>(250000 if named else 40000):continue
            if source in('land_use','land') or re.search('plaza',name,re.I):
                if name:label(name,g,0 if area>5000 else 1)
                continue
            if name and kind(name)=='p' and g.area>.8*(square:=g.minimum_rotated_rectangle).area:g=square
            shapes.append((area,kind(name) if named else 'x',g))
            if named:label(name,g)
    # Terraces of one pyramid lie inside each other, so the largest comes first.
    shapes.sort(key=lambda s:-s[0]);marks=[[k,g] for _,k,g in shapes]
    print(region,len(places),'sites',len(marks),'footprints',len(walls),'walls',len(labels),'names',len(ways),'roads')

    out=root/f'public/{region}';out.mkdir(exist_ok=True)
    def save(name,content):
        text=json.dumps({k:v for k,v in content.items() if v or k in('marks','walls','labels')},ensure_ascii=False,separators=(',',':'))
        (out/f'{name}.json').write_text(text);print(' ',name,len(text)//1024,'KB')
    def level(k,fine):
        t=.0025/fine
        return {'realm':[[kind,*r] for kind,g in realm for r in rings(g,.012 if fine==1 else .002,1000*fine,.02 if fine==1 else .002)],'lakes':rings(layers['lakes'],.0012/fine,1000*fine,1e-5),
            **{name:[pack(l.simplify(t).coords,2000*fine) for l in layers.get(name,[]) if fine>1 or l.length>.004] for name in('trails','ramparts')},**level_of(named,fine)}
    save('map',{**level(1,1),'places':places,'regions':areas,'ways':ways})
    save('detail',{**level(1,10),'marks':[[k,rings(g,1e-6,1e6)] for k,g in marks],'walls':[pack(l.simplify(1e-6).coords,1e6) for l in walls],'labels':sorted(labels)})

only='--roads' in sys.argv
for region in [a for a in sys.argv[5:] if a!='--roads'] or realms:(renew if only else build)(region)
