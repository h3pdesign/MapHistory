#!/usr/bin/env python3
"""Writes public/moon/starts/<region>.json: buildings, tanks, masts and roads around the launch pads, for src/moon/base.js.

  python3 scripts/launchsites.py <folder>     needs pyarrow and shapely; keeps what it loads in the folder

From Overture Maps (OpenStreetMap contributors, ODbL, and others), so it shows today's state, like the satellite pictures.
Lengths are half metres from the middle of the region, x to the east and y to the north, each point counted from the one before.
"""
import json,math,os,sys,time
from pathlib import Path
import numpy as np,pyarrow as pa,pyarrow.fs as fs,pyarrow.parquet as pq,shapely
from concurrent.futures import ThreadPoolExecutor
ROOT=Path(__file__).resolve().parent.parent
RELEASE='overturemaps-us-west-2/release/2026-12-16.0'
R=6371000
FAR=6000 # metres around a pad
PADS=json.loads((ROOT/'public/moon/missions.json').read_text())['pads']
region=lambda k:'cape' if k.startswith(('lc','slc')) else 'tyuratam' if k=='proton' else k
MIDDLE={'cape':[-80.575,28.53]}
# Kept free for our own model of the pad, in metres
FREE={'lc39a':125,'lc39b':105,'lc36':110,'tyuratam':115,'wenchang':80,'sriharikota':90}
# Built long after the flights that are shown, and pieces of the museum at Cape Canaveral
NOT=['Integration Tower','Methane','Kiosk','Locomotive','Booster Core','SUBROC','White Room','Gazebo','Titan I','radome','Navaho','BOMARC','Redstone Launch Platform','Electronics Van','deluge cannons','Launch Tower']
HIGH={'Vehicle Assembly Building':160,'大型ロケット組立棟（VAB）':81,'SpaceX Horizontal Integration Facility':20,'New Glenn Integration Facility':25,'MZK fueling for Energia/Buran':62}
WIDTH={'motorway':12,'trunk':11,'primary':10,'secondary':9,'tertiary':8,'unclassified':7,'residential':6,'service':5,'track':4}

def load(folder,theme,kind,columns):
    """All things of a kind in the boxes around the pads, from the open archive."""
    to=folder/f'{kind}.parquet'
    if to.exists(): return pq.read_table(to).to_pylist()
    boxes=[]
    for p in PADS.values():
        a=(FAR+500)/111200; b=a/math.cos(math.radians(p['at'][1])); boxes.append((p['at'][0]-b,p['at'][1]-a,p['at'][0]+b,p['at'][1]+a))
    pa.set_io_thread_count(32); s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY'))
    files=[f.path for f in s3.get_file_info(fs.FileSelector(f'{RELEASE}/theme={theme}/type={kind}/')) if f.size]
    def groups(path):
        m=pq.ParquetFile(path,filesystem=s3).metadata; c={m.schema.column(i).path:i for i in range(m.num_columns)}; found=[]
        for g in range(m.num_row_groups):
            s=lambda f:m.row_group(g).column(c['bbox.'+f]).statistics
            if any(s('xmin').min<e and s('xmax').max>w and s('ymin').min<n and s('ymax').max>so for w,so,e,n in boxes): found.append((path,g,m))
        return found
    def read(job):
        path,g,m=job
        for wait in (1,3,9):
            try: t=pq.ParquetFile(path,filesystem=s3,metadata=m,pre_buffer=True).read_row_group(g,columns=['id',*columns,'geometry','bbox']); break
            except OSError: time.sleep(wait)
        b=t['bbox'].combine_chunks(); x0,y0,x1,y1=(b.field(c).to_numpy(zero_copy_only=False) for c in ('xmin','ymin','xmax','ymax')); k=np.zeros(len(t),bool)
        for w,s,e,n in boxes: k|=(x0<e)&(x1>w)&(y0<n)&(y1>s)
        return t.filter(pa.array(k)).drop_columns(['bbox'])
    with ThreadPoolExecutor(32) as pool: jobs=[j for found in pool.map(groups,files) for j in found]
    with ThreadPoolExecutor(12) as pool: table=pa.concat_tables(list(pool.map(read,jobs)),promote_options='permissive')
    pq.write_table(table,to); return table.to_pylist()

def flat(at):
    """Metres to the east and north of a place, true in distance from it."""
    lon0,lat0=map(math.radians,at)
    def turn(points):
        lon,lat=np.radians(points).T; c=np.arccos(np.clip(np.sin(lat0)*np.sin(lat)+np.cos(lat0)*np.cos(lat)*np.cos(lon-lon0),-1,1)); k=np.where(c>1e-9,c/np.maximum(np.sin(c),1e-12),1)*R
        return np.stack([k*np.cos(lat)*np.sin(lon-lon0),k*(np.cos(lat0)*np.sin(lat)-np.sin(lat0)*np.cos(lat)*np.cos(lon-lon0))],1)
    return turn

def steps(points):
    p=np.round(np.asarray(points)*2).astype(int); p=np.vstack([p[:1],np.diff(p,axis=0)]); p=np.vstack([p[:1],p[1:][np.any(p[1:]!=0,1)]])
    return p.ravel().tolist()

def main(folder):
    folder.mkdir(parents=True,exist_ok=True)
    houses=load(folder,'buildings','building',['names','class','height','num_floors']); works=load(folder,'base','infrastructure',['names','class','height']); ways=load(folder,'transportation','segment',['class','subtype'])
    for name in sorted({region(k) for k in PADS}):
        middle=MIDDLE.get(name) or PADS[name]['at']; turn=flat(middle)
        pads={k:turn(np.array([p['at']]))[0] for k,p in PADS.items() if region(k)==name}
        def near(g):
            """The pad that is nearest to a shape: metres to its middle, and how much of its own ground the pad keeps free."""
            return min((math.dist(p,g.centroid.coords[0]),FREE.get(k,62)) for k,p in pads.items())
        shape=lambda x:shapely.transform(shapely.from_wkb(x['geometry']),turn)
        title=lambda x:(x.get('names') or {}).get('primary') or ''
        out={'at':middle,'b':[],'t':[],'m':[],'r':[]}
        solid=[]
        for x in houses+works:
            b=shapely.box(*shapely.from_wkb(x['geometry']).bounds).centroid
            if abs(b.x-middle[0])>.4 or abs(b.y-middle[1])>.4: continue
            g=shape(x); d,free=near(g); word=title(x); kind=x['class']
            if d<free or d>FAR or any(n in word for n in NOT): continue
            if g.geom_type=='MultiPolygon': g=max(g.geoms,key=lambda p:p.area)
            area=g.area
            c=[round(v*2) for v in g.centroid.coords[0]]; round_=area>0 and 4*math.pi*area/g.length**2>.93
            if kind in ('lightning_protection','communication_tower','water_tower') and d<3500:
                h=x['height'] or {'water_tower':45,'lightning_protection':90}.get(kind,40)
                if h>5: solid.append((c,round(h),'wlc'['wlc'.index(kind[0])]))
            elif g.geom_type!='Polygon' or area<8: continue
            elif round_ and (kind=='storage_tank' or 'Liquid' in word or 'tank' in word) and d<3500:
                r=math.sqrt(area/math.pi); out['t'].append([*c,round(r*2),round(2*(x['height'] or min(12,r*1.6))),1 if r>8 and 'Liquid' in word else 0])
            elif 'num_floors' in x or kind in ('storage_tank','silo'):
                if area<(16 if d<700 else 60 if d<1500 else 220 if d<3000 else 500) and not (x['height'] or 0)>25: continue
                h=x['height'] or HIGH.get(word) or (x.get('num_floors') or 0)*3.3 or (3.2 if area<70 else 4.5 if area<400 else 7 if area<1600 else 11 if area<9000 else 16)
                # High and narrow: a mast that was drawn as a house
                x0,y0,x1,y1=g.bounds
                if h>50 and max(x1-x0,y1-y0)<h/2: solid.append(([round(x0+x1),round(y0+y1)],round(h),'l')); continue
                g=g.simplify(.5 if d<1500 else 1.2); out['b'].append([round(h*2),*steps(shapely.orient_polygons(g).exterior.coords[:-1])])
        # The same mast stands in the data up to four times.
        for c,h,k in sorted(solid,key=lambda s:-s[1]):
            if all(math.dist(c,m[:2])>16 for m in out['m']): out['m'].append([*c,h*2,k])
        for x in ways:
            wide=2.5 if x['subtype']=='rail' else WIDTH.get(x['class'])
            if not wide: continue
            line=shapely.from_wkb(x['geometry'])
            if abs(line.coords[0][0]-middle[0])>.4 or abs(line.coords[0][1]-middle[1])>.4: continue
            line=shape(x); reach=shapely.union_all([shapely.Point(p).buffer(2600) for p in pads.values()]).difference(shapely.union_all([shapely.Point(p).buffer(min(70,FREE.get(k,62))) for k,p in pads.items()]))
            line=line.intersection(reach).simplify(.6)
            for part in getattr(line,'geoms',[line]):
                if part.geom_type=='LineString' and part.length>12: out['r'].append([round(wide*2)*(-1 if x['subtype']=='rail' else 1),*steps(part.coords)])
        to=ROOT/f'public/moon/starts/{name}.json'; to.write_text(json.dumps(out,separators=(',',':')))
        print(name,{k:len(out[k]) for k in 'btmr'},to.stat().st_size//1024,'KB',flush=True)

if __name__=='__main__': main(Path(sys.argv[1]))
