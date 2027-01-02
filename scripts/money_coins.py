#!/usr/bin/env python3
"""The coins of the museum of money and trade (src/countries/money), both sides freed from their background.

python3 scripts/money_coins.py FOLDER [NAME ...]     needs Pillow with AVIF and numpy

Reads data/money-coins.txt and asks Wikimedia Commons as scripts/country_museum.py does; downloads stay in FOLDER. Writes public/countries/money/NAME.webp and
large/NAME.avif (the front), back/NAME.avif, adds the coins to src/countries/money/pictures.json and writes src/countries/money/outlines.json: by name the
outline of the front and of the back as 90 radii, anticlockwise from the right, 100 is half the width of the picture. src/coinStage.js cuts the coin after them.
"""
import json,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from portraits import FREE,ROOT,commons,fetch,plain,scan

TURNS=360
OUT=os.path.join(ROOT,'public/countries/money')

def rows():
    for line in open(os.path.join(ROOT,'data/money-coins.txt'),encoding='utf-8'):
        line=line.split('#')[0].strip()
        if line:yield [part.strip() for part in line.split('|')]

def is_coin(a,ground):
    """Which pixels belong to the coin: all that the ground around it does not reach."""
    r,g,b=(a[...,i].astype(int) for i in range(3));light=(r+g+b)/3
    less=int(ground[5:]) if ground[:5]=='white' and ground[5:] else 236
    away={'white':light<less,'black':light>34,'dark':light>72,'blue':r>b*.78,'red':g>r*.72}[ground[:5]]
    mask=Image.fromarray((away*255).astype('uint8')).filter(ImageFilter.MedianFilter(5))
    full=Image.new('L',(mask.width+2,mask.height+2));full.paste(mask,(1,1))
    ImageDraw.floodfill(full,(0,0),128)
    return np.array(full)[1:-1,1:-1]!=128

def outline(mask):
    """Middle of the coin and its radius in each direction."""
    count=lambda v:np.flatnonzero(v>max(3,v.max()*.04))
    xs,ys=count(mask.sum(0)),count(mask.sum(1))
    cx,cy=(xs[0]+xs[-1])/2,(ys[0]+ys[-1])/2
    far=max(xs[-1]-xs[0],ys[-1]-ys[0])*.56
    steps=np.arange(0,far,.5);radii=[]
    for k in range(TURNS):
        w=2*np.pi*k/TURNS
        x=np.round(cx+steps*np.cos(w)).astype(int);y=np.round(cy-steps*np.sin(w)).astype(int)
        inside=(x>=0)&(x<mask.shape[1])&(y>=0)&(y<mask.shape[0]);x,y=x[inside],y[inside]
        hit=np.flatnonzero(mask[y,x]);radii.append(steps[hit[-1]] if len(hit) else 0)
    radii=np.array(radii)
    wide=np.stack([np.roll(radii,s) for s in range(-5,6)]);radii=np.median(wide,0)
    return cx,cy,np.mean([np.roll(radii,s) for s in range(-1,2)],0)-1.2

def side(picture,ground,hole):
    a=np.array(picture);mask=is_coin(a,ground)
    cx,cy,radii=outline(mask)
    half=radii.max();size=min(640,int(half*2));k=size/(half*2)
    w=2*np.pi*np.arange(TURNS)/TURNS
    fine=Image.new('L',(size*4,size*4))
    ImageDraw.Draw(fine).polygon([(size*2+r*k*4*np.cos(v),size*2-r*k*4*np.sin(v)) for r,v in zip(radii,w)],fill=255)
    if hole:
        for v in hole:
            if len(v)==3:ImageDraw.Draw(fine).ellipse([size*4*c for c in (v[0]-v[2],v[1]-v[2],v[0]+v[2],v[1]+v[2])],fill=0)
            else:ImageDraw.Draw(fine).polygon([(size*4*v[i],size*4*v[i+1]) for i in range(0,len(v),2)],fill=0)
    piece=picture.transform((size,size),Image.AFFINE,(1/k,0,cx-half,0,1/k,cy-half),Image.BICUBIC).convert('RGBA')
    piece.putalpha(fine.resize((size,size),Image.LANCZOS))
    return piece,[round(float(r)/half*100,1) for r in radii[::4]]

def halves(picture,ground):
    """Cuts a photograph of both sides where least of them is."""
    mask=is_coin(np.array(picture),ground).sum(0);w=len(mask)
    at=w//3+int(np.argmin(mask[w//3:w*2//3]))
    empty=np.flatnonzero(mask[w//3:w*2//3]==mask[at])+w//3
    at=int(np.median(empty))
    return picture.crop((0,0,at,picture.height)),picture.crop((at,0,w,picture.height))

def tint(piece,like):
    """Gives a side photographed in other light the colour of the other one."""
    a,b=np.array(piece).astype(float),np.array(like).astype(float)
    for c in range(3):
        x,y=a[...,c][a[...,3]>200],b[...,c][b[...,3]>200]
        a[...,c]=np.clip((a[...,c]-x.mean())*y.std()/x.std()+y.mean(),0,255)
    return Image.fromarray(a.astype('uint8'))

def main(folder,chosen):
    table=os.path.join(ROOT,'src/countries/money/pictures.json');shapes=os.path.join(ROOT,'src/countries/money/outlines.json')
    done=json.load(open(table)) if os.path.exists(table) else {};lines=json.load(open(shapes)) if os.path.exists(shapes) else {}
    for d in ('large','back'):os.makedirs(os.path.join(OUT,d),exist_ok=True)
    os.makedirs(folder,exist_ok=True)
    every=list(rows());infos=commons(folder,sorted({f for r in every for f in r[2].split(' + ')}),1280)
    for name,ground,files,*more in every:
        if chosen and name not in chosen:continue
        words=dict(w.split('=',1) for w in (more[0].split(', ') if more and more[0] else []))
        infos_=[infos[f] for f in files.split(' + ')]
        for info in infos_:assert FREE.match(plain(info['extmetadata']['LicenseShortName']['value'])),name
        pictures=[scan(fetch(folder,info,True),info) for info in infos_]
        if 'crop' in words:
            l,t,r,b=map(float,words['crop'].split());p=pictures[0];pictures=[p.crop((int(l*p.width),int(t*p.height),int(r*p.width),int(b*p.height)))]
        grounds=ground.split()
        if 'single' not in words and len(pictures)==1:pictures=halves(pictures[0],grounds[0])
        if 'swap' in words:pictures=pictures[::-1]
        holes=[[[float(v) for v in h.split()] for h in words[k].split(';')] if k in words else None for k in ('hole','hole2')]
        sides=[side(p,grounds[min(i,len(grounds)-1)],holes[i]) for i,p in enumerate(pictures)]
        if 'tint' in words:
            i=int(words['tint']);sides[i]=(tint(sides[i][0],sides[1-i][0]),sides[i][1])
        front=sides[0][0];small=front.copy();small.thumbnail((400,400),Image.LANCZOS)
        small.save(f'{OUT}/{name}.webp',quality=80,method=6);front.save(f'{OUT}/large/{name}.avif',quality=66,speed=5)
        if len(sides)>1:sides[1][0].save(f'{OUT}/back/{name}.avif',quality=66,speed=5);lines[name]=[s[1] for s in sides]
        meta=infos_[0]['extmetadata']
        done[name]=[*small.size,infos_[0]['title'],words.get('by') or plain(meta.get('Artist',{}).get('value','')),plain(meta['LicenseShortName']['value']),'cut']
        print(name,[s[0].size for s in sides],done[name][3:5],flush=True)
    for path,all_ in ((table,done),(shapes,lines)):
        with open(path,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(all_[k],ensure_ascii=False,separators=(",",":"))}' for k in sorted(all_))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
