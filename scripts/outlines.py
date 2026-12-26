"""Build the outlines of the great cities for views from afar: python3 scripts/outlines.py SOURCES

data/million-cities.txt holds the cities with a million people or more today, the main town of each area first:
  English | German | longitude | latitude | number of the parts, if a town on both banks of a wide water is one city | file of its plan in public/plans
SOURCES is an empty folder at first. The script fetches into it the built-up land (land cover, subtype urban, from ESA WorldCover,
CC BY 4.0) of Overture Maps release 2026-12-16.0 around each city, about 1.2 GB, and measures it on cells of 100 metres:
  built-up  at least a third of the ground within about 400 metres is built over, in the wooded suburbs of the USA and Canada 18 percent. Parks and rivers within count as town.
  one city  parts that only a strip less than 1.2 km wide joins are parted. Where a chain of towns reaches further than 60 km, wider
            strips are cut too, unless the city would lose most of its ground. Water parts a city only where the list does not say otherwise.
  shared    where two cities of the list have grown together, the ground belongs to the one that stands first in the list. A city
            whose centre lies within the outline of an earlier one is part of that one.
A measured outline is kept in SOURCES/measured.pkl. Delete it after a change of the rules or of the list.

The outlines of 1972 to 2010 are the part of today's outline that lies within the boundaries of that year in the global urban
settlement boundary vector (GUSV, Li and others, https://doi.org/10.5281/zenodo.14523232, CC BY 4.0), about 1.3 GB, kept in
SOURCES/past.pkl. A city never shrinks: each outline lies within the next. Two that hardly differ become one. Where the boundaries of
a year miss a city, or leave less than a tenth of the next outline, it has none for that year and those before, but from 1990 on every city has one.

Still older outlines come from the plans in public/plans: the ground (kind g) of each stage before 1950. Stages that the border of the
plan cuts off are left out. Where a plan holds the wide country around a city (`wide` in src/plans.js), villages and parks smaller than
a tenth of the city or more than 3 km away are left out. So run this again after a change of the ground in the plan of one of these cities.

public/outlines/map.json          all cities, in steps of about 350 metres, without the rings of 1972 to 2010
public/outlines/past.json         those rings, in steps of about 450 metres
public/outlines/LON_LAT.json      ten by ten degrees, in steps of about 60 metres
  unit    steps per degree
  cities  map.json: [English, German, longitude, latitude, file with the finer outline, stages], a stage being
          [first year, last year or 9999, year of the outline, square kilometres or 0 where it comes from a plan, rings]
          past.json: [number of the city in map.json, number of the stage, rings]
          LON_LAT.json: [number of the city in map.json, rings of each stage]
Needs numpy, scipy, scikit-image, rasterio, pyarrow, pyogrio and Shapely.
"""
import json,os,pickle,re,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool
from pathlib import Path
import numpy as np
import pyarrow as pa,pyarrow.compute as pc,pyarrow.fs as fs,pyarrow.parquet as pq
import pyogrio,shapely
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy import ndimage as nd
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
from skimage.measure import find_contours
from realms import pack

root=Path(__file__).resolve().parents[1]
RELEASE='overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=land_cover/'
HALF=.75            # degrees of latitude from a city to the edge of what is fetched
CELL=.1/111.195     # 100 metres
REACH=600           # cells
SEEN,END=2020,9999
PAST=(1972,1985,1990,2000,2010)  # GUSV has 1972, 1978 and every year from 1985 to 2021
LEAST=35            # square kilometres of the smallest city
FAR,OLD,NEAR=(1000,.0032),(1000,.004),(4000,.0006)

def listed():
    for line in (root/'data/million-cities.txt').read_text().splitlines():
        if not line.strip() or line[0]=='#':continue
        en,de,lon,lat,parts,plan=[p.strip() for p in (line+'|||||').split('|')[:6]]
        yield dict(en=en,de=de or en,lon=float(lon),lat=float(lat),parts=bool(parts),plans=plan.split())
cities=list(listed())
def box(c):
    wide=HALF/np.cos(np.radians(c['lat']))
    return c['lon']-wide,c['lat']-HALF,c['lon']+wide,c['lat']+HALF
bounds=('xmin','ymin','xmax','ymax')
def edges(table):
    b=table['bbox'].combine_chunks()
    return [b.field(k).to_numpy(zero_copy_only=False) for k in bounds]
hit=lambda q,b:(q[0]<b[2])&(q[2]>b[0])&(q[1]<b[3])&(q[3]>b[1])

def fetch(folder):
    pa.set_io_thread_count(48)
    s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY'))
    boxes=np.array([box(c) for c in cities]).T
    def groups(path):
        meta=pq.ParquetFile(path,filesystem=s3).metadata
        column={meta.schema.column(i).path:i for i in range(meta.num_columns)}
        for g in range(meta.num_row_groups):
            stat=[getattr(meta.row_group(g).column(column['bbox.'+k]).statistics,'min' if i<2 else 'max') for i,k in enumerate(bounds)]
            near=hit(stat,boxes)
            if near.any():yield path,g,meta,boxes[:,near]
    files=[f.path for f in s3.get_file_info(fs.FileSelector(RELEASE)) if f.size]
    with ThreadPoolExecutor(32) as pool:jobs=[j for found in pool.map(lambda p:list(groups(p)),files) for j in found]
    print(len(jobs),'parts to fetch',flush=True)
    def get(job):
        path,g,meta,near=job
        out=folder/f'{path[-46:-14]}_{g}.parquet'
        if out.exists():return
        for tries in range(4):
            try:
                t=pq.ParquetFile(path,filesystem=s3,metadata=meta,pre_buffer=True).read_row_group(g,columns=['subtype','cartography','geometry','bbox'])
                break
            except OSError:
                if tries==3:raise
                time.sleep(2)
        t=t.filter(pc.and_(pc.equal(t['subtype'],'urban'),pc.equal(pc.struct_field(t['cartography'],'min_zoom'),8)))
        q,keep=edges(t),np.zeros(t.num_rows,bool)
        for b in near.T:keep|=hit(q,b)
        part=out.with_suffix('.part')
        pq.write_table(t.filter(pa.array(keep)).select(['geometry','bbox']),part)
        part.rename(out)
    with ThreadPoolExecutor(24) as pool:list(pool.map(get,jobs))

grow=lambda mask,r:nd.distance_transform_edt(~mask)<=r
def measure(job):
    """The outline of one city as rings of longitudes and latitudes, with its square kilometres, or None."""
    c,files=job
    w,s,e,n=around=box(c)
    shapes=[]
    for path in files:
        t=pq.read_table(path)
        shapes+=t.filter(pa.array(hit(edges(t),around)))['geometry'].to_pylist()
    if not shapes:return None
    size=int(2*HALF/CELL);mid=size//2;dx,dy=(e-w)/size,(n-s)/size
    built=rasterize(shapely.from_wkb(shapes),out_shape=(size,size),transform=from_origin(w,n,dx,dy),dtype='uint8')
    # Trees hide many houses of the wide suburbs of North America from above.
    town=nd.gaussian_filter(built.astype('f4'),4)>(.18 if c['lon']<-52 and c['lat']>25 else .33)
    town=nd.distance_transform_edt(grow(town,4))>4
    y,x=np.mgrid[:size,:size];far=np.hypot(x-mid,y-mid);deep=nd.distance_transform_edt(town)
    found=whole=None
    for r in (6,9,12,16,20,25,30):
        label,count=nd.label(deep>r)
        if not count:break
        cells=np.bincount(label.ravel());cells[0]=0
        near=nd.minimum(far,label,np.arange(count+1));near[0]=1e9
        if near.min()>30+r:break
        main=int(np.argmax(np.where(near<=30+r,cells/(1+near/10),0)));parts=[main]
        if c['parts']:
            gap=nd.minimum(nd.distance_transform_edt(label!=main),label,np.arange(count+1))
            parts+=[q for q in range(1,count+1) if q!=main and gap[q]<30+2*r and cells[q]>.04*cells[main]]
        area=town&grow(np.isin(label,parts),r+2)
        label,_=nd.label(area);cells=np.bincount(label.ravel());cells[0]=0
        found=np.isin(label,np.flatnonzero(cells>.04*cells.max())) if len(parts)>1 else label==cells.argmax()
        if whole is None:whole=found&(far<REACH)
        # A city that would lose most of its ground is only cut at 60 km.
        if found.sum()<.4*whole.sum():
            found=whole
            break
        if far[found].max()<REACH or c['parts']:break
    if found is None:return None
    found&=far<REACH
    # Open ground and water within count as town unless they cover ten square kilometres.
    hole,_=nd.label(~found);found|=np.isin(hole,np.flatnonzero(np.bincount(hole.ravel())<1000))
    soft=nd.gaussian_filter(np.pad(found,1).astype('f4'),2.2)
    return [np.c_[w+(ring[:,1]-.5)*dx,n-(ring[:,0]-.5)*dy] for ring in find_contours(soft,.5) if len(ring)>30]

def joined(rings):
    """One area from rings, of which those within others are holes."""
    area=Polygon()
    for p in sorted(map(Polygon,rings),key=lambda p:-p.area):
        p=p if p.is_valid else p.buffer(0)
        area=area.difference(p) if area.contains(p.representative_point()) else area.union(p)
    return area
parts=lambda area:[p for p in getattr(area,'geoms',[area]) if p.geom_type=='Polygon' and not p.is_empty]
def bygone(job):
    """The boundaries of a year within the outline of each city."""
    folder,year,areas=job
    path=folder/f'GUSV{year}.zip'
    if not path.exists():
        part=path.with_suffix('.part')
        urllib.request.urlretrieve(f'https://zenodo.org/api/records/14523232/files/GUSV{year}.zip/content',part)
        part.rename(path)
    shapes=shapely.from_wkb(pyogrio.raw.read(f'/vsizip/{path}/GUSV{year}.shp',columns=[])[2]);tree=shapely.STRtree(shapes)
    return {name:unary_union([shapely.make_valid(shapes[i]).intersection(area) for i in tree.query(area.envelope)]).simplify(.0006).buffer(0) for name,area in areas.items()}
def older(c,area,past):
    """The stages of 1972 to 2010 within the outline of today as [first year, year of the outline, area], the latest first."""
    k=np.cos(np.radians(c['lat']))*111.195**2;at=Point(c['lon'],c['lat'])
    found=[[SEEN,SEEN,area]]
    for year in reversed(PAST):
        later=found[-1][2]
        now=past[year][c['en']].buffer(.003,2).buffer(-.003,2).intersection(later)
        whole=max((p.area for p in parts(now)),default=0)
        now=unary_union([Polygon(p.exterior,[h for h in p.interiors if Polygon(h).area*k>10]) for p in parts(now) if p.area>.08*whole]).intersection(later)
        if now.area*k<5 or now.area<.1*later.area or now.distance(at)>.06:break
        if now.area>.93*later.area:found[-1][0]=year
        else:found.append([year,year,now])
    found[-1][0]=min(found[-1][0],1990)
    return found
def ground(id,since):
    """The stages of a plan before 1950 as [first year, last year, area]. A year in which its border cuts the ground has none."""
    data=json.load(open(root/f'public/plans/{id}.json'));unit=data.get('unit',1e6)
    row=re.search(r"\{id:'"+id+r"'.*?\bbox:\[(.*?)\],span:\[.*?,(.*?)\]",(root/'src/plans.js').read_text())
    wide='wide:true' in row[0]
    (w,s,e,n),end=map(float,row[1].split(',')),int(row[2])
    pieces=[]
    for kind,rank,first,last,*_,areas,lines in [r[:12] for r in data['items']]:
        if kind!='g' or rank==8 or not areas:continue
        rings=[np.cumsum(np.array(a).reshape(-1,2),axis=0)/unit for a in areas]
        cut=sum(int((np.abs(r-[w,s]).min(1)<3e-6).sum()+(np.abs(r-[e,n]).min(1)<3e-6).sum()) for r in rings)
        pieces.append((first if first is not None else -9999,last if last is not None else END,joined([r for r in rings if len(r)>2]),cut>3))
    years=sorted({p[0] for p in pieces if p[0]>-9999}|{p[1]+1 or 1 for p in pieces if p[1]<END})
    found=[]
    for first,after in zip(years,years[1:]+[END+1]):
        now=[p for p in pieces if p[0]<=first<=p[1]]
        if not now or first>=1950 or any(p[3] for p in now):continue
        # One stage often ends in the year in which the next begins.
        if after-first==1 and any(p[0]==after or p[1]==first for p in pieces):
            begun=[p for p in now if p[1]>first]
            if begun:now=begun
        found.append([first,min(after-1 or -1,1949,end),unary_union([p[2].buffer(0) for p in now])])
    for before,stage in zip(found,found[1:]):
        if before[1]-before[0]<1 and stage[0]-before[1]<=2:stage[0]=before[0];before[2]=None
    # The last outline stays until the measured one follows, unless the plan ends earlier.
    if found and end>=1950:found[-1][1]=since-1
    def town(area):
        parts=getattr(area,'geoms',[area]);main=max(parts,key=lambda p:p.area);least=main.area/10
        return unary_union([Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>=least]) for p in parts if p.area>=least and p.distance(main)<.03])
    return [[first,last,town(area) if wide else area] for first,last,area in found if area is not None]

def rings(area,unit,tolerance):
    """The outlines in steps of 1/unit degree. The width of a degree of longitude does not matter at this scale."""
    out=[]
    for p in parts(area.simplify(tolerance)):
        for k,r in enumerate([p.exterior,*p.interiors]):
            if Polygon(r).area>(tolerance*(4 if k else 1.5))**2:out.append(pack(list(r.coords)[:-1],unit))
    return [r for r in out if len(r)>=6]

if __name__=='__main__':
    folder=Path(sys.argv[1]);store=folder/'measured.pkl'
    if store.exists():measured=pickle.load(open(store,'rb'))
    else:
        fetch(folder)
        files=[]
        for path in sorted(folder.glob('*.parquet')):
            t=pq.read_table(path,columns=['bbox'])
            if t.num_rows:
                q=edges(t);files.append((path,q[0].min(),q[1].min(),q[2].max(),q[3].max()))
        near=lambda c:[f[0] for f in files if hit(f[1:],box(c))]
        with Pool() as pool:measured=dict(zip([c['en'] for c in cities],pool.imap(measure,[(c,near(c)) for c in cities])))
        pickle.dump(measured,open(store,'wb'))
    store=folder/'past.pkl'
    if store.exists():past=pickle.load(open(store,'rb'))
    else:
        areas={name:joined(rings).simplify(NEAR[1]/2).buffer(0) for name,rings in measured.items() if rings}
        with Pool(min(4,os.cpu_count())) as pool:past=dict(zip(PAST,pool.map(bygone,[(folder,year,areas) for year in PAST],1)))
        pickle.dump(past,open(store,'wb'))
    taken,overview,bygones,cells=[],[],[],{}
    for c in cities:
        # Within the plan of an earlier city, or no larger town: left out, with a word.
        at=Point(c['lon'],c['lat']);k=np.cos(np.radians(c['lat']))*111.195**2
        if any(t.distance(at)<.002 for t in taken):continue
        area=joined(measured[c['en']] or []).simplify(NEAR[1]/2).buffer(0)
        for t in taken:
            if t.intersects(area):area=area.difference(t.buffer(.004))
        # What a cut leaves behind beyond the neighbour does not belong to the city.
        whole=max((p.area for p in parts(area)),default=0)
        area=unary_union([p for p in parts(area) if p.area>.04*whole and (c['parts'] or p.area==whole)])
        if area.area*k<LEAST:print('too small:',c['en'],round(area.area*k));continue
        taken.append(area)
        measures=older(c,area,past)[::-1];since=measures[0][0]
        stages=sorted([s for id in c['plans'] for s in ground(id,since)],key=lambda s:s[0])
        rows=[[first,last,first,0,g] for first,last,g in stages]
        rows+=[[first,after-1 if after<END else END,seen,round(g.area*k),g] for (first,seen,g),after in zip(measures,[m[0] for m in measures[1:]]+[END])]
        name=f"{int(c['lon']//10*10)}_{int(c['lat']//10*10)}"
        cells.setdefault(name,[]).append([len(overview),[rings(r[4],*NEAR) for r in rows]])
        # An old town is small, so its outline needs smaller steps.
        between=lambda r:r[3] and r[2]<SEEN
        bygones+=[[len(overview),i,rings(r[4],*OLD)] for i,r in enumerate(rows) if between(r)]
        overview.append([c['en'],c['de'],round(c['lon'],3),round(c['lat'],3),name,[[*r[:4],[] if between(r) else rings(r[4],FAR[0],min(FAR[1],max(.0008,r[4].area**.5/40)))] for r in rows]])
    out=root/'public/outlines';out.mkdir(exist_ok=True)
    for old in out.glob('*.json'):old.unlink()
    save=lambda name,data:(out/f'{name}.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    save('map',dict(unit=FAR[0],cities=overview))
    save('past',dict(unit=OLD[0],cities=bygones))
    for name,found in cells.items():save(name,dict(unit=NEAR[0],cities=found))
    print(len(overview),'cities',sum(f.stat().st_size for f in out.glob('*.json'))//1024,'KB')
