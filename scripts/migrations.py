#!/usr/bin/env python3
"""Build the kingdoms of the migration period in public/migrations. Needs shapely and NumPy.

Usage: python3 scripts/migrations.py SOURCES
SOURCES holds
  cliopatria.geojson   https://doi.org/10.5281/zenodo.24518977 (CC BY 4.0)
  ne_10m_land.geojson  Natural Earth (public domain)
Routes come from data/campaigns/migrations.txt through scripts/campaigns.py.
"""
import gzip,json,sys
from pathlib import Path
import numpy as np
import shapely
from realms import ZONE
from shapely.geometry import LineString,Point,box,shape
from shapely.ops import linemerge,polygonize,unary_union

root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1])
YEARS=[395,420,450,460,480,500,526,555,568]
window=box(-25,24,55,66)

# Name in Cliopatria, colour in src/migrationsMap.js, English and German label. Rows with the same label become one area.
realms='''
Western Roman Empire|west|Western Roman Empire|Weströmisches Reich
Eastern Roman Empire|east|Eastern Roman Empire|Oströmisches Reich
Kingdom of Soissons|west|Syagrius|Syagrius
Hunnic Empire|H|Huns|Hunnen
Visigoths|V|Visigoths|Westgoten
Visigothic Kingdom|V|Visigoths|Westgoten
Ostrogoths|O|Ostrogoths|Ostgoten
Ostrogothic Kingdom|O|Ostrogoths|Ostgoten
Vandals|N|Vandals|Vandalen
Vandal Kingdom|N|Vandals|Vandalen
Alans|N|Alans|Alanen
Kingdom of the Suebi|S|Suebi|Sueben
Burgundian Kingdom|B|Burgundians|Burgunden
Salian Franks|F|Franks|Franken
Ripuarian Franks|F|Franks|Franken
Kingdom of the Franks|F|Franks|Franken
Anglo-Saxon England|A|Anglo-Saxons|Angelsachsen
Kingdom of Kent|A|Anglo-Saxons|Angelsachsen
Kingdom of Sussex|A|Anglo-Saxons|Angelsachsen
Kingdom of Wessex|A|Anglo-Saxons|Angelsachsen
Kingdom of Essex|A|Anglo-Saxons|Angelsachsen
Kingdom of Mercia|A|Anglo-Saxons|Angelsachsen
Kingdom of East Anglia|A|Anglo-Saxons|Angelsachsen
Kingdom of Lindsey|A|Anglo-Saxons|Angelsachsen
Kingdom of Bernicia|A|Anglo-Saxons|Angelsachsen
Kingdom of Deira|A|Anglo-Saxons|Angelsachsen
Wihtgar|A|Anglo-Saxons|Angelsachsen
Lombards|L|Lombards|Langobarden
Avar Khaganate|W|Avars|Awaren
Brythons|other1|Britons|Briten
Kingdom of Gwent|other1|Britons|Briten
Kingdom of Brycheiniog|other1|Britons|Briten
Kingdom of Gwynedd|other1|Britons|Briten
Kingdom of Powys|other1|Britons|Briten
Kingdom of Morgannwg|other1|Britons|Briten
Dál Riata|other2|Dál Riata|Dál Riata
Kingdom of Alamannia|other2|Alamanni|Alamannen
Kingdom of Thuringia|other3|Thuringians|Thüringer
Duchy of Thuringia|other3|Thuringians|Thüringer
Bavarians|other1|Bavarians|Bajuwaren
Rugiland|other3|Rugians|Rugier
Kingdom of the Gepids|other2|Gepids|Gepiden
Sasanian Empire|other3|Sasanian Empire|Sassanidenreich
Kingdom of Armenia|other1|Armenia|Armenien
Lazica|other2|Lazica|Lasika
Caucasian Iberia|other1|Iberia|Iberien
Georgia|other1|Iberia|Iberien
Caucasian Albania|other2|Albania|Albania
Lakhmid Kingdom|other1|Lakhmids|Lachmiden
Ghassanids|other2|Ghassanids|Ghassaniden'''
wanted={row.split('|')[0]:row.split('|')[1:] for row in realms.strip().splitlines()}
# Areas of the source that written accounts contradict: by 480 the Ostrogoths had left Pannonia for Moesia
# (Jordanes 283-288), and the Lombards came from the Elbe, not from Scania.
wrong={('Ostrogoths',480),('Lombards',480)}
# Label positions where the middle of the area does not suit.
labels={('Western Roman Empire',395):(3,46),('Western Roman Empire',420):(5,47),('Western Roman Empire',450):(3.5,47.2),('Western Roman Empire',460):(12.5,43.2),
        ('Odoacer',480):(12,43.4),('Ostrogoths',500):(13.5,45.4),('Ostrogoths',526):(13.5,45.4)}

def parts(g,kind):
    return [p for p in getattr(g,'geoms',[g]) if p.geom_type==kind and not p.is_empty]
def areal(g):
    return unary_union(parts(shapely.make_valid(g),'Polygon'))
def pack(points,unit):
    """Longitude and latitude as whole steps from the previous point."""
    out,x,y=[],0,0
    for a,b in points:
        a,b=round(a*unit),round(b*unit)
        if out and (a,b)==(x,y):continue
        out+=[a-x,b-y]
        x,y=a,b
    return out
def smooth(line):
    # Lines with close points are fine already, see europe.py.
    if line.length<.05*len(line.coords) or ZONE.contains(line):return line
    points=np.array(line.simplify(.07).coords)
    for _ in range(3):
        if len(points)<3:break
        a,b=points[:-1],points[1:]
        points=np.vstack([points[:1],np.stack([a*.75+b*.25,a*.25+b*.75],1).reshape(-1,2)[1:-1],points[-1:]])
    return LineString(points)

land=areal(unary_union([shape(f['geometry']).simplify(.004).buffer(0).intersection(window) for f in json.load(open(source/'ne_10m_land.geojson'))['features']]))
land=unary_union([p for p in parts(land,'Polygon') if p.area>.003])
coast=land.boundary.simplify(.03).buffer(.2,quad_segs=1)
shore=land.boundary.simplify(.01).buffer(.03,quad_segs=1)
shapely.prepare(shore)
rows=[f for f in json.load(open(source/'cliopatria.geojson'))['features'] if f['properties']['Type']=='POLITY' and f['properties']['Name'] in wanted]
def source_area(name,year):
    return unary_union([areal(shape(f['geometry'])) for f in rows if f['properties']['Name']==name and f['properties']['FromYear']<=year<=f['properties']['ToYear']]).intersection(window)

def rings(area,tolerance,unit,least):
    return [pack(r.coords,unit) for p in parts(area.simplify(tolerance),'Polygon') if p.area>least for r in [p.exterior,*p.interiors]]
out=root/'public/migrations'
out.mkdir(exist_ok=True)
steps=[]
for year in YEARS:
    shapes={}
    for name,(colour,en,de) in wanted.items():
        if (en,year) in wrong:continue
        area=source_area(name,year)
        if not area.is_empty:shapes[en]=(colour,de,unary_union([shapes[en][2],area]) if en in shapes else area)
    # The source counts Italy to nobody between 476 and 489.
    if year==480:shapes['Odoacer']=('west','Odoaker',source_area('Western Roman Empire',475).intersection(box(6.5,36,17,47.3)))
    total=unary_union([s[2] for s in shapes.values()])
    # Carry each area to the finer coast.
    missing=land.intersection(total.buffer(.2,quad_segs=2)).difference(total).intersection(coast)
    areas,used=[],shapely.Polygon()
    for en,(colour,de,area) in sorted(shapes.items(),key=lambda s:(s[0]=='Odoacer',s[1][2].area)):
        area=area.difference(used)
        used=unary_union([used,area])
        gap=missing.intersection(area.buffer(.2,quad_segs=2))
        missing=missing.difference(gap)
        area=areal(area.intersection(land).union(gap).buffer(.002,quad_segs=1).buffer(-.002,quad_segs=1))
        if not area.is_empty:areas.append((en,de,colour,area))
    # The source draws borders as steps of its grid. Round the lines between two realms and keep the coast.
    net=unary_union([a[3].boundary for a in areas])
    arcs=[l if shore.intersects(l) and shore.intersection(l).length>l.length*.5 else smooth(l) for l in parts(linemerge(net),'LineString')]
    owners=[a[3] for a in areas]
    shapely.prepare(owners)
    cells=[[] for _ in areas]
    for cell in polygonize(unary_union(arcs)):
        inside=cell.representative_point()
        owner=next((i for i,a in enumerate(owners) if a.contains(inside)),None)
        if owner is not None and cell.area>.002:cells[owner].append(cell)
    found=[]
    for (en,de,colour,_),c in zip(areas,cells):
        if not c:continue
        area=unary_union(c)
        spot=labels.get((en,year)) or max(parts(area.intersection(box(-12,28,50,62)),'Polygon') or [area],key=lambda p:p.area)
        if not isinstance(spot,tuple):spot=shapely.maximum_inscribed_circle(spot,.1).coords[0]
        found.append((en,de,colour,[round(v,2) for v in spot],area))
    steps.append((year,found))
    print(year,', '.join(sorted(f[0] for f in found)))
def save(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/name).write_text(text)
    print(name,len(text)//1024,'KB,',len(gzip.compress(text.encode()))//1024,'KB compressed')
save('map.json',{'steps':[[year,[[en,de,colour,*spot,rings(area,.025,1000,.01)] for en,de,colour,spot,area in found]] for year,found in steps]})
save('detail.json',{'steps':[[rings(area,.005,10000,.002) for *_,area in found] for _,found in steps]})
