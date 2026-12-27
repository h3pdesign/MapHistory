#!/usr/bin/env python3
"""Busts and coins without their background, for the museum of rulers and historians (src/rulers.js).

python3 scripts/lineage_cut.py FOLDER [WING/KEY ...]     needs Pillow, NumPy and OpenCV

Run it after scripts/lineages.py, consuls.py or historians.py got new pictures. Coins on a plain ground are cut out here; of
a photograph with both sides only the left one, the obverse, is kept. Everything else needs FOLDER/WING/KEY.png: the picture
of public/lineages or public/art/people with a transparent ground, made with the npm package
@imgly/background-removal-node (model medium). Names what is missing there. Look at every result.
Writes public/lineages/cut/WING/KEY.webp and public/lineages/cut/museum.json: by wing and key [bust, coin or panel, width,
height]. A panel is a painting, relief or print and hangs as the whole picture. With keys, only their pictures are made again.
The start page (src/startLineages.js) shows the same cut-outs, but two of its own in public/lineages/cut/start: the head of the
statue of Augustus, from FOLDER/start/augustus.png (rome/augustus-s.webp with a transparent ground), and Justinian with his
halo, out of the mosaic. python3 scripts/lineage_cut.py FOLDER start makes only these two.
"""
import json,re,sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
LINEAGES=ROOT/'public/lineages'
COIN=re.compile(r'\bcoin\b|medallion',re.I)
FLAT=re.compile(r'ivory|silver plate|mosaic|sarcophagus|column|inlaid',re.I)
# Statues and busts of the two other wings. All other pictures there are paintings and prints.
STATUES={'shoguns':'yoritsune yoshikazu yoshikatsu yoshitane yoshihide yoshiaki','historians':'herodotus thucydides xenophon ptolemy polybius posidonius caesar plutarch ammianus'}

# Photographs on a black ground, cut out by brightness: the share of the rows that stays, down to the block under the neck.
DARK={'rome/caesar':.94,'historians/caesar':.94}
# Justinian in rome/justinian.webp: middle and radius of the halo, then the brooch and shoulders, down to the last row.
HALO=(180,163),163
SHOULDERS=[(0,342),(14,333),(30,331),(30,284),(18,268),(24,260),(44,250),(56,250),(76,250),(90,254),(90,280),(180,300),(262,295),(285,304),(310,320),(332,337),(348,356),(361,378),(361,436),(0,436)]

def people():
    """wing, key, kind and file of everybody with a picture."""
    for file in 'rome','rome-consuls','shoguns':
        wing='shoguns' if file=='shoguns' else 'rome'
        for p in json.loads((LINEAGES/(file+'.json')).read_text())['people']:
            # Relatives of the emperors are here if they were consuls.
            if 'picture' not in p or p.get('group')=='-' and not(wing=='rome' and p['key'] in consuls()):continue
            words=p['picture']['caption'][0]
            kind=('bust' if p['key'] in STATUES['shoguns'].split() else 'panel') if wing=='shoguns' else 'coin' if COIN.search(words) else 'panel' if FLAT.search(words) else 'bust'
            yield wing,p['key'],kind,LINEAGES/file/(p['key']+'.webp')
    for key in json.loads((ROOT/'public/historians/map.json').read_text())['pictures']:
        yield 'historians',key,'bust' if key in STATUES['historians'].split() else 'panel',ROOT/f'public/art/people/{key}.webp'
def consuls(known=set()):
    if not known:known.update(k for _,first,*more in json.loads((LINEAGES/'rome-consuls.json').read_text())['years'] for k in first+(more[0] if more else []))
    return known

def coin(picture):
    """The coin on its plain ground, or None where the ground is not plain."""
    p=np.array(picture)
    if p.shape[1]>1.55*p.shape[0]:p=p[:,:p.shape[1]//2+4]
    h,w=p.shape[:2]
    ground=np.median([p[2,2],p[2,w-3],p[h-3,2],p[h-3,w-3]],0)
    p=cv2.copyMakeBorder(p,8,8,8,8,cv2.BORDER_CONSTANT,value=[int(v) for v in ground])
    lab=cv2.cvtColor(p,cv2.COLOR_RGB2LAB).astype(int)
    mask=(np.abs(lab-lab[2,2]).sum(2)>14).astype(np.uint8)
    lines,_=cv2.findContours(cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((5,5))),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    edge=max(lines,key=cv2.contourArea)
    x,y,wide,high=cv2.boundingRect(edge)
    area=cv2.contourArea(edge)
    # A coin is round, so it fills its hull but not its square.
    if area<.95*cv2.contourArea(cv2.convexHull(edge)) or not .78<wide/high<1.28 or area>.86*wide*high:return None
    alpha=np.zeros(p.shape[:2],np.uint8)
    cv2.drawContours(alpha,[edge],-1,255,-1)
    return np.dstack([p,cv2.GaussianBlur(cv2.erode(alpha,np.ones((3,3))),(3,3),0)])
def dark(picture,rows):
    p=np.array(picture)
    p=p[:round(len(p)*rows)]
    # Four times as large, for a smooth edge.
    light=cv2.resize(cv2.medianBlur(p.max(2),5),None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)
    mask=cv2.morphologyEx((light>37).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
    lines,_=cv2.findContours(cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((41,41))),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    alpha=np.zeros(mask.shape,np.uint8)
    cv2.drawContours(alpha,[max(lines,key=cv2.contourArea)],-1,255,-1)
    alpha=cv2.GaussianBlur(cv2.erode(alpha,np.ones((5,5))),(9,9),0)
    return np.dstack([p,cv2.resize(alpha,p.shape[1::-1],interpolation=cv2.INTER_AREA)])
def soft(path):
    p=np.array(Image.open(path).convert('RGBA'))
    a=np.clip((p[...,3].astype(np.float32)/255-.42)/.46,0,1)
    # Specks and pieces of the room are smaller than the bust.
    n,labels,stats,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8))
    kept=np.isin(labels,[k for k in range(1,n) if stats[k,4]>stats[1:,4].max()*.03])
    p[...,3]=(a*cv2.dilate(kept.astype(np.uint8),np.ones((5,5)))*255).round()
    return p
def start(folder):
    p=np.array(Image.open(LINEAGES/'rome/justinian.webp').convert('RGB'))
    # Drawn four times as large, for a smooth edge.
    alpha=np.zeros((p.shape[0]*4,p.shape[1]*4),np.uint8)
    cv2.circle(alpha,tuple(4*v for v in HALO[0]),4*HALO[1],255,-1)
    cv2.fillPoly(alpha,[np.array(SHOULDERS)*4],255)
    alpha=cv2.resize(cv2.GaussianBlur(alpha,(9,9),0),p.shape[1::-1],interpolation=cv2.INTER_AREA)
    for key,cut in ('justinian',np.dstack([p,alpha])),('augustus',soft(folder/'start/augustus.png')):
        picture=Image.fromarray(cut)
        picture=picture.crop(picture.getchannel('A').point(lambda v:255*(v>40)).getbbox())
        picture.thumbnail((264,264),1)
        target=LINEAGES/f'cut/start/{key}.webp'
        target.parent.mkdir(parents=True,exist_ok=True)
        picture.save(target,quality=78,alpha_quality=80,method=6)

def main(folder,chosen):
    if chosen==['start']:return start(folder)
    sizes,missing,names={},[],set()
    for wing,key,kind,file in people():
        if kind=='panel':
            with Image.open(file) as picture:sizes.setdefault(wing,{})[key]=[kind,*picture.size]
            continue
        target=LINEAGES/'cut'/wing/(key+'.webp')
        names.add(target)
        if not target.exists() or not chosen or f'{wing}/{key}' in chosen:
            source=folder/wing/(key+'.png')
            cut=coin(Image.open(file).convert('RGB')) if kind=='coin' else dark(Image.open(file).convert('RGB'),DARK[f'{wing}/{key}']) if f'{wing}/{key}' in DARK else None
            if cut is None:
                if not source.exists():missing.append(f'{wing}/{key} {file.relative_to(ROOT)}');continue
                cut=soft(source)
            picture=Image.fromarray(cut)
            picture=picture.crop(picture.getchannel('A').point(lambda v:255*(v>40)).getbbox())
            picture.thumbnail((250,250) if kind=='coin' else (460,480),1)
            target.parent.mkdir(parents=True,exist_ok=True)
            picture.save(target,quality=78,alpha_quality=80,method=6)
        with Image.open(target) as picture:sizes.setdefault(wing,{})[key]=[kind,*picture.size]
    if missing:sys.exit('no picture with a transparent ground in FOLDER:\n'+'\n'.join(missing))
    for old in (LINEAGES/'cut').rglob('*.webp'):
        if old not in names and old.parent.name!='start':old.unlink()
    (LINEAGES/'cut/museum.json').write_text(json.dumps(sizes,separators=(',',':')))
    print(len(names),'pictures,',sum(f.stat().st_size for f in names)//1000,'KB')

if __name__=='__main__':
    if len(sys.argv)<2:sys.exit(__doc__)
    main(Path(sys.argv[1]),sys.argv[2:])
