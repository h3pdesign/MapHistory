#!/usr/bin/env python3
"""Builds public/moon and the events of the history globe from data/moon.txt: missions.json, the Moon's picture, ground and heights of the landing sites.

  python3 scripts/moon.py                     missions.json and data/chronology-moon.txt, needs nothing else
  python3 scripts/moon.py pictures <folder>   also the pictures; needs rasterio, scipy, pillow, pyshp, and in the folder
                                              ldem.tif, a17o.tif, a17d.tif, a17x/ and wac8k.npy (docs/moon.md says from where)
  python3 scripts/moon.py sharp [ids]         sharp ground around the landers without people, loaded from the archive; needs rasterio, scipy, pillow
  python3 scripts/moon.py clouds              the clouds of the Earth from NOAA; needs rasterio, scipy and pillow
  python3 scripts/moon.py earth               the picture of the Earth from public/earth; needs numpy and pillow
  python3 scripts/moon.py starts [names]      the ground around the launch sites from Sentinel-2; needs rasterio and pillow
  python3 scripts/moon.py photos              the photographs from images.nasa.gov
"""
import json,math,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'public/moon'
R=1737400
HALF=20000  # metres from the middle of a site to its edge
GRID=129    # heights on each side of a site
WAC='/vsicurl/https://astrogeo-ard.s3.us-west-2.amazonaws.com/moon/basemaps/lroc_wac_mosaic/lroc_wac_mosaic_global_303ppd_v3/lroc_wac_mosaic_global_303ppd_v3.tif'

def read():
    pads,missions,names,m={},[],[],None
    pair=lambda s:[float(v) for v in s.split()]
    for number,line in enumerate((ROOT/'data/moon.txt').read_text().splitlines(),1):
        if not line.strip() or line[0]=='#': continue
        kind,rest=line[0],line[2:].split('|')
        try:
            if kind=='@':
                key,at,en,de,years,a,b=rest
                pads[key]={'at':pair(at),'n':[en,de],'y':years,'p':[a,b]}
            elif kind=='=':
                key,group,en,de,start,there,end,pad,rocket,craft,at,outcome,source,url=rest
                m={'id':key,'g':group,'n':[en,de],'a':start,'b':there,'pad':pad,'rocket':rocket,'craft':craft,'o':outcome,'src':[source,url]}
                if end: m['z']=end
                if at!='-': m['at']=pair(at)[::-1]
                assert pad in pads,pad
                missions.append(m)
            elif kind=='t': m['t']=rest
            elif kind=='p': m['p']=rest
            elif kind=='e': m['e']=[int(rest[0]),rest[1]]
            elif kind=='c': m['crew']=rest[0].split(';')
            elif kind=='f': m.setdefault('f',[]).append(rest)
            elif kind=='o': m['orbit']=[float(v) for v in rest]
            elif kind=='w': m['down']=pair(rest[0])
            elif kind=='s': m.setdefault('s',[]).append([*pair(rest[0]),*rest[1:]])
            elif kind=='r' and len(rest)==4: m.setdefault('rim',[]).append([*pair(rest[2]),float(rest[3]),*rest[:2]])
            elif kind=='r': m.setdefault('w',[]).append([rest[0],rest[1],rest[2]])
            elif kind=='n': m['pic']=rest[0]
            elif kind=='m': names.append([*pair(rest[0]),float(rest[1]),*rest[2:]])
            else: raise ValueError('unknown line')
            assert all(len(v)==2 for v in (m or {}).values() if v is (m or {}).get('t') or v is (m or {}).get('p'))
        except Exception as e: raise SystemExit(f'data/moon.txt, line {number}: {e!r}')
    return pads,missions,names

def ways(missions):
    """Turns the ways into lists of points. Those of Apollo 17 come from the survey, kept in data/moon-apollo17.json."""
    survey=json.loads((ROOT/'data/moon-apollo17.json').read_text())
    for m in missions:
        for w in m.get('w',[]):
            if w[2].startswith('a17:'):
                points=[]
                for part in w[2][4:].split(','):
                    line=survey[int(part.strip('-'))]
                    points+=line[::-1] if part[0]=='-' else line
                w[2]=[p for i,p in enumerate(points) if not i or p!=points[i-1]]
                w.append(1)
            else: w[2]=[[float(v) for v in p.split()] for p in w[2].split(',')]

def events(pads,missions):
    """The flights as events of the history globe, at their launch sites. Those that other files tell of are only marked."""
    head='# Written by scripts/moon.py from data/moon.txt. Change the texts there.\n'
    (ROOT/'data/history-places-moon.txt').write_text(''.join(f"Mn{key} {p['at'][0]} {p['at'][1]} {p['n'][0]}~{p['n'][1]}\n" for key,p in pads.items()))
    themes={'lc':'ä','slc':'ä','xichang':'ø','wenchang':'ø','tanegashima':'j','tyuratam':'ç','proton':'ç'}
    lines=[]
    for m in missions:
        if 'e' in m: continue
        year=int((m['b'] if m['g'] in ('walk','lander','rover') else m['a'])[:4]); marks=next((v for k,v in themes.items() if m['pad'].startswith(k)),'')
        if m['pad'] in ('lc39a','slc40') and m['id'] in ('beresheet','hakuto1','resilience'): marks=''
        kind='I!' if m['id'] in ('artemis2','apollo17') else 'I' if m['g'] in ('walk','round','mercury') or m['id'] in ('luna2','luna3','luna9','change3','chandrayaan3','im1') else 'i'
        title=[f'{n}: {t}' for n,t in zip(m['n'],m['t'])]
        m['e']=[year,title[0]]
        lines.append((year,m['a'],'|'.join([' '.join([str(year),kind,'Mn'+m['pad'],'ŏ']+([marks] if marks else [])),*title,*m['p'],*m['src']])))
    (ROOT/'data/chronology-moon.txt').write_text(head+''.join(l[2]+'\n' for l in sorted(lines)))

def survey(folder):
    import shapefile
    shape=next((folder/'a17x').glob('*TRAVERSE_2018.SHP'))
    lines=[]
    for s in shapefile.Reader(str(shape)).shapes():
        lines.append([[round(v,5) for v in unproject(x-500000,y)] for x,y in s.points])
    (ROOT/'data/moon-apollo17.json').write_text('[\n'+',\n'.join(json.dumps(l,separators=(',',':')) for l in lines)+'\n]\n')

def unproject(x,y,middle=30.7):
    d,t=y/R,x/R
    return middle+math.degrees(math.atan2(math.sinh(t),math.cos(d))),math.degrees(math.asin(math.sin(d)/math.cosh(t)))

# The sharp camera's heights, pictures and the mosaic around them, how much their contrast grows, and the square that the walks and drives need
SHARP={
    'apollo11':('NAC_DTM_APOLLO11.TIF',['NAC_DTM_APOLLO11_M150361817_50CM.IMG'],'A11_60x60km.eq',1.8),
    'apollo12':('NAC_DTM_APOLLO12.TIF',['NAC_DTM_APOLLO12_M120005333_50CM.IMG'],'A12_60x60km.0_3.eq',2),
    'apollo14':('NAC_DTM_APOLLO14.TIF',['NAC_DTM_APOLLO14_M150633128_50CM.IMG'],'A14_60x60km.0_3.eq',1.6),
    'apollo15':('NAC_DTM_APOLLO15.TIF',['NAC_DTM_APOLLO15_M111571816_50CM.IMG','NAC_DTM_APOLLO15_M111578606_50CM.IMG'],'A15_60x60km.0_2.eq',2.6),
    'apollo16':('NAC_DTM_APOLLO16.TIF',['NAC_DTM_APOLLO16_MOSAIC_50CM.IMG'],'A16_60x60km.eq',1.8),
    'apollo17':('a17d.tif',['a17o.tif'],'A17_60x60km.eq',1.7)}
VALLEY={'apollo11':([23.47314,.67416],2400),'apollo12':([-23.4219,-3.0128],2400),'apollo14':([-17.46,-3.64],2400),'apollo15':([3.6283,26.0598],3500),'apollo16':([15.4838,-8.9602],5000),'apollo17':([30.70528,20.17075],5800)}
FINE=257

def pictures(folder):
    import numpy as np,rasterio
    from concurrent.futures import ThreadPoolExecutor
    from PIL import Image
    from rasterio.windows import Window
    from scipy.ndimage import map_coordinates,gaussian_filter
    ldem=rasterio.open(folder/'ldem.tif')
    (OUT/'sites').mkdir(parents=True,exist_ok=True)

    def sheet(source,lon,lat,middle,level=1):
        """Samples a map of the whole Moon, whose middle is the given longitude, at the given places."""
        H,W=source.height//level,source.width//level
        x=((lon-middle)/360+.5)*W-.5; y=(.5-lat/180)*H-.5
        # Bring all columns to one side of the map's edge.
        x=np.where(x-np.median(x)>W/2,x-W,np.where(x-np.median(x)<-W/2,x+W,x))
        x0,x1,y0,y1=int(x.min())-3,int(x.max())+4,max(0,int(y.min())-3),min(H,int(y.max())+4)
        parts=[]
        a=x0
        while a<x1:
            b=min(x1,(a//W+1)*W); s=a%W
            parts.append(source.read(1,window=Window(s*level,y0*level,(b-a)*level,(y1-y0)*level),out_shape=(y1-y0,b-a),resampling=rasterio.enums.Resampling.average)); a=b
        return map_coordinates(np.hstack(parts).astype('float32'),[y-y0,x-x0],order=1,mode='nearest')
    def shade(height,step):
        gy,gx=np.gradient(height,step); light=np.array([-.62,.35,.7]); light/=np.linalg.norm(light)
        n=np.sqrt(gx*gx+gy*gy+1)
        return np.clip((-gx*light[0]+gy*light[1]+light[2])/n/light[2],0,2)**1.7
    # The Moon is as dark as asphalt. The pictures are brighter, so that the plains keep their detail.
    tone=lambda v:Image.fromarray((255*np.clip(v/195,0,1)**.75).astype('uint8'))
    wac=np.roll(np.load(folder/'wac8k.npy'),4096,axis=1).reshape(2048,2,4096,2).mean((1,3))
    # Near the poles the camera saw mostly long shadows. There the heights are shaded, as bright as the wider surroundings.
    broad=np.clip(gaussian_filter(wac,45,mode=('nearest','wrap')),62,105)
    soft=lambda lat:np.clip((np.abs(lat)-60)/8,0,1)
    def globe():
        W,H=4096,2048
        h=ldem.read(1,out_shape=(H,W),resampling=rasterio.enums.Resampling.average)*.5
        lat=(90-(np.arange(H)+.5)*180/H)[:,None]
        # Slope from west to east grows as the lines of longitude come together.
        gy,gx=np.gradient(h,math.pi*R/H); gx=gx/np.maximum(np.cos(np.radians(lat)),.05)
        light=(-gx*-.62+gy*.35+.7)/np.sqrt(gx*gx+gy*gy+1)/.7
        ground=np.clip(light,0,2)**1.7*broad; k=soft(lat)
        picture=wac*(1-k)+ground*k
        tone(picture).save(OUT/'moon.webp',quality=62,method=6)
        tone(picture).resize((1024,512),Image.LANCZOS).save(OUT/'moon-small.webp',quality=70,method=6)

    def tile(name,across,x,y):
        """A square of the globe, with the given number of squares around the equator, for a closer look."""
        n,edge=1024,8; span=360/across
        lo=-180+(x+(np.arange(-edge,n+edge)+.5)/n)*span; la=np.clip(90-(y+(np.arange(-edge,n+edge)+.5)/n)*span,-90,90)
        lo,la=np.meshgrid(lo,la); k=soft(la)
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'),rasterio.open(WAC,**({'overview_level':1} if across<32 else {})) as sharp,rasterio.open(folder/'ldem.tif') as dem:
            picture=sheet(sharp,lo,la,180) if k.min()<1 else 0
            if k.max()>0:
                h=gaussian_filter(sheet(dem,lo,la,0,max(1,round(dem.width/across/n)))*.5,.6); gy,gx=np.gradient(h,math.pi*2*R/across/n)
                light=(-gx/np.maximum(np.cos(np.radians(la)),.05)*-.62+gy*.35+.7); light/=np.sqrt(gx*gx+gy*gy+1)*.7
                b=map_coordinates(broad,[(.5-la/180)*2048-.5,(lo+180)/360*4096-.5],order=1,mode='nearest')
                picture=picture*(1-k)+np.clip(light,0,2)**1.7*b*k
        # A little more edge, which the reduction took away
        picture=picture+.25*(picture-gaussian_filter(picture,1.1))
        tone(picture).crop((edge,edge,n+edge,n+edge)).save(OUT/f'tiles/{name}-{x}-{y}.webp',quality=42,method=6)
    def tiles(missions):
        """The whole Moon four times as fine as moon.webp, and sixteen times around the landing places."""
        (OUT/'tiles').mkdir(exist_ok=True)
        near=set()
        for lon,lat in (m['at'] for m in missions if 'at' in m):
            wide=1.7/max(.2,math.cos(math.radians(lat)))
            near|={(int((lon+dx+180)%360//5.625),int((90-lat-dy)//5.625)) for dx in (-wide,0,wide) for dy in (-1.7,0,1.7)}
        jobs=[('a',16,x,y) for x in range(16) for y in range(8)]+[('b',64,*t) for t in sorted(near)]
        with ThreadPoolExecutor(4) as pool: list(pool.map(lambda j:tile(*j),jobs))
        (OUT/'tiles/index.json').write_text(json.dumps([{'name':'a','across':16},{'name':'b','across':64,'tiles':[f'{x}-{y}' for x,y in sorted(near)]}],separators=(',',':')))

    def places(lon,lat,half,size):
        """Longitude and latitude of a square of ground, north up, true distances from its middle."""
        d=(np.arange(size)/(size-1)*2-1)*half
        x,y=np.meshgrid(d,-d); r=np.hypot(x,y); c=r/R; p=math.radians(lat)
        with np.errstate(invalid='ignore'): k=np.where(r>0,np.sin(c)/r,1/R)
        la=np.arcsin(np.clip(np.cos(c)*math.sin(p)+y*k*math.cos(p),-1,1))
        lo=np.arctan2(x*k,math.cos(p)*np.cos(c)-y*k*math.sin(p))
        return lon+np.degrees(lo),np.degrees(la)
    def heights(name,h,middle=None):
        middle=h[GRID//2,GRID//2] if middle is None else middle
        (OUT/f'sites/{name}.bin').write_bytes(np.round(h-middle).clip(-32000,32000).astype('<i2').tobytes())
    def site(m):
        lon,lat=m['at']; size=2048 if m['id'] in SHARP else 720
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'),rasterio.open(WAC) as sharp,rasterio.open(folder/'ldem.tif') as dem:
            lo,la=places(lon,lat,HALF,size)
            k=soft(la); picture=sheet(sharp,lo,la,180,1 if abs(lat)<60 else 4) if k.min()<1 else 0
            if k.max()>0: picture=picture*(1-k)+shade(gaussian_filter(sheet(dem,lo,la,0)*.5,1.5),2*HALF/(size-1))*broad[int((.5-lat/180)*2048),int(((lon+180)%360)/360*4096)]*k
            if m['id'] in SHARP:
                # Light and dark from the wide picture, the detail from the sharp mosaic
                v=around(SHARP[m['id']][2],lo,la,11); there=(v>0).astype('float32'); low=gaussian_filter(v,40)/np.maximum(gaussian_filter(there,40),.01)
                v=np.where(there>0,v/np.maximum(low,1)-1,0); broader=gaussian_filter(picture,40)
                picture=broader*(1+np.clip(v*1.3,-.8,1.2))+(picture-broader)*.5
            lo,la=places(lon,lat,HALF,GRID); heights(m['id'],sheet(dem,lo,la,0)*.5)
        tone(picture).save(OUT/f"sites/{m['id']}.webp",quality=80,method=6)
        return m['id']
    def take(path,lo,la,blank):
        """Samples a sharp picture or map of heights, reduced to about the distance of the given places. Gives the values and where there are any."""
        with rasterio.open(path) as f:
            d=f.crs.to_dict() if f.crs else {}
            if d.get('proj')=='eqc': x=R*np.radians((lo-d['lon_0']+180)%360-180)*math.cos(math.radians(d.get('lat_ts',0))); y=R*np.radians(la)
            else:
                # The maps of Apollo 17 have a projection of their own.
                a,b=np.radians(lo-30.7),np.radians(la); q=np.cos(b)*np.sin(a); x=R*np.arctanh(q); y=R*np.arctan2(np.sin(b),np.cos(b)*np.cos(a))
            t=f.transform; level=max(1,int((x.max()-x.min())/x.shape[1]/f.res[0]))
            c=(x-t.c)/t.a/level-.5; r=(y-t.f)/t.e/level-.5
            c0,r0=int(c.min())-2,int(r.min())-2; w,h=int(c.max())+3-c0,int(r.max())+3-r0
            data=f.read(1,window=Window(c0*level,r0*level,w*level,h*level),boundless=True,fill_value=blank).astype('float32')
        there=(np.isfinite(data)&(data>-3e4)&(data!=blank)).astype('float32'); data=np.where(there>0,data,0)
        there,data=(v.reshape(h,level,w,level).mean((1,3)) for v in (there,data))
        data=np.where(there>0,data/np.maximum(there,1e-6),0); there=(there>.99).astype('float32')
        return map_coordinates(data,[r-r0,c-c0],order=1,mode='nearest'),map_coordinates(there,[r-r0,c-c0],order=1,mode='nearest')>.99
    def around(label,lo,la,z):
        """The mosaic of 60 by 60 km around a landing site from NASA's Moon Trek, where the pair of sharp pictures ends."""
        import io,urllib.request
        span=180/2**z; x=(lo+180)/span*256-.5; y=(90-la)/span*256-.5
        x0,x1,y0,y1=int(x.min())//256,int(x.max()+1)//256,int(y.min())//256,int(y.max()+1)//256
        def one(t):
            with urllib.request.urlopen(f'https://trek.nasa.gov/tiles/Moon/EQ/{label}/1.0.0/default/default028mm/{z}/{t[1]}/{t[0]}.png',timeout=60) as f: return t,np.asarray(Image.open(io.BytesIO(f.read())).convert('L'),'float32')
        whole=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'float32')
        with ThreadPoolExecutor(8) as pool:
            for (i,j),v in pool.map(one,[(i,j) for i in range(x0,x1+1) for j in range(y0,y1+1)]): whole[(j-y0)*256:(j-y0+1)*256,(i-x0)*256:(i-x0+1)*256]=v
        return map_coordinates(whole,[y-y0*256,x-x0*256],order=1,mode='nearest')
    def blend(there,wide):
        from scipy.ndimage import distance_transform_edt
        return np.clip(distance_transform_edt(np.pad(there,1,mode='edge'))[1:-1,1:-1]/wide,0,1) if not there.all() else np.ones(there.shape)
    def near(m,name,at,half,size,quality):
        """The surroundings of a landing site from pictures and heights of the orbiter's sharp camera."""
        dem,photos,label,contrast=SHARP[m['id']]
        lo,la=places(*at,half,size); picture,there=0,True
        for f in photos:
            v,k=take(folder/f,lo,la,0); picture=picture+v/len(photos); there=there&k
        middle,spread=np.median(picture[there]),picture[there].std()
        if label and not there.all():
            v=around(label,lo,la,13); both=v[there]
            v=(v-np.median(both))/both.std()*spread+middle; k=blend(there,60); picture=v*(1-k)+picture*k
        # The real craft and its shadow are on the picture. Our model stands there, so plain ground from beside it covers them.
        if name.endswith('-camp'):
            east,north=np.meshgrid(np.linspace(-half,half,size),np.linspace(half,-half,size)); step=round(45/(2*half/size))
            for (lon,lat,*_),(a,b,shift) in [(p,(17,12,6)) for p in m['s'][:1]]+[(p,(6,5,1)) for p in m['s'] if 'Rover' in p[2] or 'Surveyor' in p[2]]:
                e=east-(lon-m['at'][0])*math.pi/180*R*math.cos(math.radians(lat))-shift; n=north-(lat-m['at'][1])*math.pi/180*R
                k=np.clip((1.25-np.hypot(e/a,n/b))/.25,0,1); outside=(k==0).astype('float32')
                base=gaussian_filter(picture*outside,step/3)/np.maximum(gaussian_filter(outside,step/3),1e-3)
                texture=np.roll(picture-gaussian_filter(picture,step/6),(-step,0),(0,1))
                picture=picture*(1-k)+(base+texture)*k
        # As bright as the same ground on the picture of the whole Moon
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'),rasterio.open(WAC) as f: bright=sheet(f,lo[::8,::8],la[::8,::8],180)
        if name.endswith('-camp'): bright=bright.mean()
        else:
            # Light and dark over half a kilometre follow the wide picture, so that no edge shows.
            wide=500/(2*half/size); low=gaussian_filter(picture[::8,::8],wide/8); bright=gaussian_filter(bright,wide/8)/low*middle
            bright=map_coordinates(bright,np.meshgrid(np.arange(size)/8,np.arange(size)/8,indexing='ij'),order=1,mode='nearest')
        soft=gaussian_filter(picture,75*size/half); picture=soft+(picture-soft)*contrast
        tone(picture/middle*bright).save(OUT/f'sites/{name}.webp',quality=quality,method=6)
        lo,la=places(*at,half,FINE); h,there=take(folder/dem,lo,la,-3.4028226550889045e+38)
        with rasterio.open(folder/'ldem.tif') as f:
            coarse=sheet(f,lo,la,0)*.5; ground=sheet(f,*(np.full((1,1),v) for v in m['at']),0)[0,0]*.5
        base=take(folder/dem,*(np.array([[v-1e-5,v+1e-5]]*2) for v in m['at']),-3.4028226550889045e+38)[0].mean()
        # Both kinds of heights count from the ground at the lunar module.
        k=blend(there,8); h=(h-base)*k+(coarse-ground)*(1-k)
        if name.endswith('-camp'):
            # The heights contain the lunar module itself. In its place lies an even slope, fitted to the ground around it.
            east,north=np.meshgrid(np.linspace(-half,half,FINE),np.linspace(half,-half,FINE)); r=np.hypot(east,north); ring=(r>14)&(r<34)
            plane=np.linalg.lstsq(np.c_[east[ring],north[ring],np.ones(ring.sum())],h[ring],rcond=None)[0]
            k=np.clip((36-r)/16,0,1); k=k*k*(3-2*k); h=h*(1-k)+(plane[0]*east+plane[1]*north+plane[2])*k
        print(name,'sharp picture',round(float(there.mean()),2),'heights',h.min().round(),h.max().round(),flush=True)
        (OUT/f'sites/{name}.bin').write_bytes(np.round(h*10).clip(-32000,32000).astype('<i2').tobytes())
    survey(folder); _,missions,_=read()
    only=sys.argv[3:]
    if not only or 'globe' in only: globe()
    if not only or 'tiles' in only: tiles(missions)
    if not only or 'near' in only:
        jobs=[(m,*job) for m in missions if m['id'] in SHARP for job in ((m['id']+'-valley',*VALLEY[m['id']],2048,68),(m['id']+'-camp',m['at'],450,1536 if m['id']!='apollo17' else 1024,72))]
        with ThreadPoolExecutor(3) as pool: list(pool.map(lambda j:near(*j),jobs))
    grounds=[m for m in missions if 'at' in m and (not only or m['id'] in only)]
    with ThreadPoolExecutor(6) as pool: print(*pool.map(site,grounds))

# Landing places without people: heights and picture of the sharp camera, NAC_DTM_<name>.TIF and NAC_DTM_<name>_<picture>.IMG
ARCHIVE='/vsicurl/https://pds.mcp.nasa.gov/data/store/img/lunar_reconnaissance_orbiter/pds4/lroc/lro-l-lroc-5-rdr/LROLRC_2001/DATA/SDP/NAC_DTM/'
ALONE={
    'surveyor7':('SURVEYOR7','M155314525_50CM'),'luna16':('LUNA16','M159589596_50CM'),'luna20':('LUNA20','MOSAIC_60CM'),'luna21':('LUNOKHOD2','MOSAIC_150CM'),
    'luna24':('LUNA24','M144219225_50CM'),'change3':('CHANGE3','M1144922100_160CM'),'change4':('CHANGE4','M1303619844_140CM'),'change5':('CHANGE501','M1374407232LE_100CM'),
    'change6':('CHANGE6','M1487691414_110CM'),'beresheet':('BERESHEET1','M1312874937_100CM'),'vikram1':('SIMPELIUS01','M1195313832_50CM'),'hakuto1':('ATLASVENT2','M185591762_110CM'),
    'chandrayaan3':('VIKRAMSITE1','M1442997156_100CM'),'slim':('THEOPHILUS3','M1236429945_90CM'),'blueghost':('CRISHORSE01','M1356089436_110CM'),
    'resilience':('NFRIGORIS01','M1488965987_90CM')}
WIDE=1000 # metres from the lander to the edge of its sharp ground
def sharp(missions,only):
    """One picture of 1.6 m a pixel and heights every 16 m around each lander, much smaller than the views of the Apollo sites."""
    import numpy as np,rasterio
    from concurrent.futures import ThreadPoolExecutor
    from PIL import Image
    from rasterio.warp import transform
    from rasterio.windows import Window
    from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
    def places(at,size):
        """Longitude and latitude of a square of ground, north up."""
        d=(np.arange(size)/(size-1)*2-1)*WIDE; x,y=np.meshgrid(d,-d); r=np.hypot(x,y); c=r/R; p=math.radians(at[1]); k=np.where(r>0,np.sin(c)/np.maximum(r,1e-9),1/R)
        return at[0]+np.degrees(np.arctan2(x*k,math.cos(p)*np.cos(c)-y*k*math.sin(p))),np.degrees(np.arcsin(np.clip(np.cos(c)*math.sin(p)+y*k*math.cos(p),-1,1)))
    def take(file,at,size):
        lo,la=places(at,size)
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY=8,GDAL_HTTP_RETRY_DELAY=15),rasterio.open(ARCHIVE+file) as f:
            x,y=(np.array(v).reshape(lo.shape) for v in transform('+proj=longlat +R=1737400 +no_defs',f.crs,lo.ravel(),la.ravel()))
            t=f.transform; c=(x-t.c)/t.a-.5; r=(y-t.f)/t.e-.5; c0,r0=int(c.min())-4,int(r.min())-4; w,h=int(c.max())+5-c0,int(r.max())+5-r0
            v=f.read(1,window=Window(c0,r0,w,h),boundless=True,fill_value=f.nodata).astype('float32'); there=((v!=f.nodata)&(v>-3e4)).astype('float32')
        # Where the camera saw nothing, the nearest ground goes on, evened out on a picture.
        if not there.all():
            v=v[tuple(distance_transform_edt(there==0,return_distances=False,return_indices=True))]
            if size>GRID: v=np.where(there>0,v,gaussian_filter(v,60))
        soft=max(.01,.42*2*WIDE/(size-1)/abs(t.a)-.4)
        v=gaussian_filter(v,soft)
        return map_coordinates(v,[r-r0,c-c0],order=1,mode='nearest'),map_coordinates(there,[r-r0,c-c0],order=1,mode='nearest')
    def into(picture,wide):
        """Toward its uneven edge the sharp picture turns into the wide one, so that no square shows."""
        size=len(picture); d=np.linspace(-1,1,size); x,y=np.meshgrid(d,-d); mid=(len(wide)-1)/2; k=WIDE/HALF*len(wide)/2
        far=map_coordinates(wide,[mid-y*k,mid+x*k],order=3,mode='nearest'); rng=np.random.default_rng(5); rough=sum(map_coordinates(rng.random((n+1,n+1)),[(y+1)/2*n,(x+1)/2*n],order=3,mode='nearest')*s for n,s in ((9,.24),(31,.1)))
        w=np.clip(((np.abs(x)**5+np.abs(y)**5)**.2+rough-.17-.60)/.30,0,1); w=w*w*(3-2*w)
        return np.clip(picture*(1-w)+far*w,0,255).astype('uint8')
    def one(m):
        name,photo=ALONE[m['id']]; size=1280; folder=f'{name}/NAC_DTM_{name}'
        h,there=take(folder+'.TIF',m['at'],GRID); picture,seen=take(f'{folder}_{photo}.IMG',m['at'],size)
        if min(there.mean(),seen.mean())<.97: print(m['id'],'only partly covered',there.mean().round(2),seen.mean().round(2),flush=True)
        h-=h[GRID//2-1:GRID//2+2,GRID//2-1:GRID//2+2].mean()
        # The craft may stand on the picture. Our model stands there, so plain ground from beside it covers it.
        e,n=np.meshgrid(np.linspace(-WIDE,WIDE,size),np.linspace(WIDE,-WIDE,size)); k=np.clip((1.3-np.hypot(e-3,n)/13)/.3,0,1); out=(k==0).astype('float32')
        base=gaussian_filter(picture*out,9)/np.maximum(gaussian_filter(out,9),1e-3); picture=picture*(1-k)+(base+np.roll(picture-gaussian_filter(picture,5),(-34,0),(0,1)))*k
        # As bright as the wide picture in the same place
        wide=np.asarray(Image.open(OUT/f"sites/{m['id']}.webp").convert('L'),'float32'); mid=wide.shape[0]//2; near=round(WIDE/HALF*mid); goal=wide[mid-near:mid+near,mid-near:mid+near].mean()
        low=gaussian_filter(picture,size/9); detail=picture/np.maximum(low,1e-3)-1; detail/=max(detail.std(),1e-3)
        # Craters are deeper in contrast than plains, but no picture gets harsh.
        v=goal*(1+np.tanh(detail*.13*1.1)*.95); picture=255*np.clip(v/255,0,1)
        to=OUT/f"sites/{m['id']}-near.webp"; Image.fromarray(into(picture,wide)).save(to,quality=58,method=6)
        (OUT/f"sites/{m['id']}-near.bin").write_bytes(np.round(h*10).clip(-32000,32000).astype('<i2').tobytes())
        return f"{m['id']} {h.min():.0f} to {h.max():.0f} m, {to.stat().st_size//1024} KB"
    # The archive turns away more than a few readers at once.
    with ThreadPoolExecutor(2) as pool:
        for line in pool.map(one,[m for m in missions if m['id'] in ALONE and (not only or m['id'] in only)]): print(line,flush=True)

# Clear views of the launch sites: Sentinel-2 pictures of one day each, 10 m a pixel
SCENES={
    'cape':['S2B_17RNM_20240414_0_L2A'],
    'sriharikota':['S2B_44PMA_20230306_0_L2A','S2B_44PMV_20230306_0_L2A','S2B_44PLA_20230306_0_L2A','S2B_44PLV_20230306_0_L2A'],
    'tanegashima':['S2B_52RFU_20240316_0_L2A','S2B_52RGU_20240316_0_L2A'],
    'tyuratam':['S2A_41TNL_20230927_0_L2A','S2A_41TNM_20230927_0_L2A','S2A_41TML_20230927_0_L2A','S2A_41TMM_20230927_0_L2A'],
    'vostochny':['S2A_52UDC_20240820_0_L2A'],
    'wenchang':['S2A_49QDB_20240401_1_L2A','S2A_49QEB_20240401_0_L2A'],
    'xichang':['S2B_48RTS_20240218_0_L2A','S2B_48RTR_20240218_0_L2A','S2B_47RQM_20240218_0_L2A','S2B_47RQL_20240218_0_L2A'],
}
def starts(pads):
    """The ground around the launch sites: 60 km across once for each region, and 8 km around each pad."""
    import numpy as np,rasterio
    from concurrent.futures import ThreadPoolExecutor
    from PIL import Image
    from rasterio.vrt import WarpedVRT
    from rasterio.transform import from_bounds
    from scipy.ndimage import distance_transform_edt
    from scipy.ndimage import distance_transform_edt
    from scipy.ndimage import distance_transform_edt
    (OUT/'starts').mkdir(exist_ok=True)
    def ground(job):
        name,scenes,(lon,lat),half,size=job; whole=np.zeros((3,size,size),'uint8')
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
            for scene in SCENES[scenes]:
                _,square,day,*_=scene.split('_')
                with rasterio.open(f'/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{int(square[:-3])}/{square[-3]}/{square[-2:]}/{day[:4]}/{int(day[4:6])}/{scene}/TCI.tif') as f, \
                     WarpedVRT(f,crs=f'+proj=aeqd +lat_0={lat} +lon_0={lon} +R=6371000 +units=m',transform=from_bounds(-half,-half,half,half,size,size),width=size,height=size,resampling=rasterio.enums.Resampling.average if half>9000 else rasterio.enums.Resampling.cubic,nodata=0) as v:
                    part=v.read(); empty=whole.max(0)<3; whole[:,empty]=part[:,empty]
        p=whole.astype('float32'); seen=p.max(0)>2
        print(name,'without picture',round(float((~seen).mean()),3))
        grey=p.mean(0); gain=min(1.3,175/np.percentile(grey,97)); p=255*np.clip(p*gain/255,0,1)**.92
        picture=Image.fromarray(p.astype('uint8').transpose(1,2,0))
        # Where the satellite saw nothing, the picture fades into the map below.
        if not seen.all(): picture.putalpha(Image.fromarray((255*np.clip(distance_transform_edt(seen)/70,0,1)).astype('uint8')))
        picture.save(OUT/f'starts/{name}.webp',quality=66 if half<9000 else 60,method=6)
    region=lambda id:id if id in SCENES else 'tyuratam' if id=='proton' else 'cape'
    jobs=[(k+'-wide',k,[-80.575,28.53] if k=='cape' else pads[k]['at'],30000,1024) for k in SCENES]+[(k,region(k),p['at'],4000,900) for k,p in pads.items()]
    jobs=[j for j in jobs if not sys.argv[2:] or j[0] in sys.argv[2:]]
    jobs=[j for j in jobs if not sys.argv[2:] or j[0] in sys.argv[2:]]
    jobs=[j for j in jobs if not sys.argv[2:] or j[0] in sys.argv[2:]]
    with ThreadPoolExecutor(4) as pool: list(pool.map(ground,jobs))

def earth():
    """A small picture of the Earth from the globe of the other sections."""
    import numpy as np
    from PIL import Image
    size=(2048,1024); take=lambda n,mode='L':np.asarray(Image.open(ROOT/f'public/earth/{n}.webp').convert(mode).resize(size,Image.LANCZOS),'float32')/255
    cover,shade,shore,sea=take('cover','RGB'),take('shade')[...,None],take('shore')[...,None],take('sea')[...,None]
    relief=np.clip(1+(shade/.55-1)*.9,.45,1.45)
    land=np.clip((shore-.42)/.16,0,1); ice=np.clip((cover.min(-1,keepdims=True)-.9)/.08,0,1)
    ground=(cover**1.9*np.array([.86,.86,.74])*(1-ice)+ice*np.array([.93,.96,1]))*relief
    water=(np.array([.05,.17,.34])+sea*np.array([.1,.24,.27]))*(1+(relief-1)*.5)
    Image.fromarray((255*np.clip(ground*land+water*(1-land),0,1)).astype('uint8')).save(OUT/'earth.webp',quality=70,method=6)

def clouds():
    """The clouds of one hour from the weather satellites, for the Earth in the flights. Cold tops are bright in the infrared picture."""
    import numpy as np,rasterio,tempfile,urllib.request
    from PIL import Image
    from scipy.ndimage import gaussian_filter,minimum_filter,zoom
    with tempfile.TemporaryDirectory() as folder:
        file=Path(folder)/'clouds.nc'; urllib.request.urlretrieve('https://noaa-gmgsi-pds.s3.amazonaws.com/GMGSI_LW/2024/07/16/14/GLOBCOMPLIR_nc.2024071614',file)
        with rasterio.open(f'netcdf:{file}:data') as f: v=f.read(1).astype('float32')[::-1]
    W,H=2048,1024; lat=90-(np.arange(H)+.5)*180/H; v=np.clip(np.nan_to_num(v),0,255)
    # The rows are as far apart as on Mercator's map, up to 72.7 degrees.
    m=lambda a:np.arcsinh(np.tan(np.radians(a))); high=v.shape[0]; row=(1-m(lat)/m(72.72))/2*(high-1)
    v=zoom(v,(1,W/v.shape[1]),order=1); j=np.clip(row,0,high-1.001); i=j.astype(int); v=v[i]*(1-(j-i))[:,None]+v[i+1]*(j-i)[:,None]
    # What is brighter than the clear ground around it
    small=v[::8,::8]; clear=gaussian_filter(minimum_filter(small,(9,25),mode=('nearest','wrap')),(6,14),mode=('nearest','wrap'))
    v=np.clip((v-zoom(clear,8,order=1)-34)/88,0,1); v=v*v*(3-2*v)*np.clip((66-np.abs(lat))/9,0,1)[:,None]
    # The seam lies in the middle of the Pacific.
    edge=np.minimum(np.arange(W),W-1-np.arange(W)); k=np.clip(edge/60,0,1); v=v*k
    Image.fromarray((255*v).astype('uint8')).save(OUT/'clouds.webp',quality=52,method=6)

def photos(missions):
    import io,urllib.parse,urllib.request
    from PIL import Image,ImageOps
    (OUT/'photos').mkdir(parents=True,exist_ok=True)
    get=lambda u:urllib.request.urlopen(u.replace('http://','https://'),timeout=60).read()
    for m in missions:
        to=OUT/f"photos/{m['id']}.webp"
        if 'pic' not in m or to.exists(): continue
        files=json.loads(get('https://images-assets.nasa.gov/image/'+urllib.parse.quote(m['pic'])+'/collection.json'))
        files=[f for f in files if f.lower().endswith(('.jpg','.png'))]
        best=next((f for size in ('~large','~medium','~orig','~small') for f in files if size in f),files[0])
        im=ImageOps.exif_transpose(Image.open(io.BytesIO(get(urllib.parse.quote(best,safe=':/~%'))))).convert('RGB')
        im.thumbnail((760,620)); im.save(to,quality=60,method=6); print(m['id'],im.size,to.stat().st_size)

if __name__=='__main__':
    OUT.mkdir(exist_ok=True); step=sys.argv[1] if len(sys.argv)>1 else ''
    if step=='pictures': pictures(Path(sys.argv[2]))
    pads,missions,names=read()
    if step=='sharp': sharp(missions,sys.argv[2:])
    if step=='earth': earth()
    if step=='clouds': clouds()
    if step=='starts': starts(pads)
    if step=='photos': photos(missions)
    events(pads,missions); ways(missions)
    for m in missions:
        if m.pop('pic',None) and (OUT/f"photos/{m['id']}.webp").exists():
            m['pic']=1
    data={'pads':pads,'missions':missions,'names':names}
    (OUT/'missions.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
    print(len(missions),'missions,',len(pads),'launch sites')
