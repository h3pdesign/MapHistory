#!/usr/bin/env python3
"""Paintings and portraits of the Napoleon museum (src/napoleonMuseum.js).

python3 scripts/napoleon_museum.py FOLDER [NAME ...]     needs Pillow with AVIF

Reads data/napoleon-museum.txt, asks Wikimedia Commons for the licence of each file and keeps only pictures that are free
(see portraits.py). Downloads stay in FOLDER, so a second run needs no network. Writes public/napoleon/museum/NAME.webp for
the halls, public/napoleon/museum/large/NAME.avif of the paintings for their page, and src/napoleonMuseum/pictures.json:
by name [width, height, file on Commons, author, licence]. With names only their pictures are made again.

Things shown without their background stand below [cut], people whose picture ends below the chest below [bust] (their lower edge fades out).
The first run writes each of these photographs to FOLDER/cut/NAME-photo.png. Free it, for example with the npm package @imgly/background-removal-node,
look at it, and put it beside as NAME.png, transparent around the thing. The next run takes that; its entry ends with "cut".
Below [model] stands NAME | id of a model of this site, its transparent picture lies in FOLDER/cut as well.
Below [met] and [metcut] stands NAME | number of an object of the Metropolitan Museum of Art, whose picture must be in the public domain; those of [metcut] are freed.
"""
import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageChops
from portraits import FREE,ROOT,commons,fetch,plain,scan

OUT=os.path.join(ROOT,'public/napoleon/museum')
WIDTH={'work':1920,'person':960,'cut':1920,'bust':1920}

def rows(text):
    kind=None
    for line in open(os.path.join(ROOT,text),encoding='utf-8'):
        line=line.strip()
        if not line or line[0]=='#':continue
        if line[0]=='[':kind=line[1:-1];continue
        name,file,*crop=[part.strip() for part in line.split('|')]
        yield kind,name,file,[float(v) for v in crop[0].split()] if crop else None

def fit(picture,wide,high):
    k=min(1,wide/picture.width,high/picture.height)
    return picture.resize((round(picture.width*k),round(picture.height*k)),Image.LANCZOS) if k<1 else picture

def freed(path,bust):
    picture=Image.open(path).convert('RGBA')
    picture=picture.crop(picture.getchannel('A').point(lambda a:255*(a>24)).getbbox())
    if bust:
        alpha=picture.getchannel('A');deep=round(picture.height*.16)
        fade=Image.new('L',picture.size,255)
        fade.paste(Image.linear_gradient('L').rotate(180).resize((picture.width,deep)),(0,picture.height-deep))
        picture.putalpha(ImageChops.multiply(alpha,fade))
    return picture

def curl(address,to):
    if not os.path.exists(to):subprocess.run(['curl','-fsSL','--retry','3','-A','data-build/1.0',address,'-o',to],check=True)
    return to

def met(folder,number):
    os.makedirs(folder,exist_ok=True)
    about=json.load(open(curl('https://collectionapi.metmuseum.org/public/collection/v1/objects/'+number,os.path.join(folder,number+'.json')),encoding='utf-8'))
    if not about['isPublicDomain']:raise SystemExit(number+' is not in the public domain')
    return os.path.basename(about['primaryImage']),curl(about['primaryImage'],os.path.join(folder,number+'.jpg'))

def main(folder,chosen,text='data/napoleon-museum.txt',out=OUT,table='src/napoleonMuseum/pictures.json',large=(1680,1300,56),small=(900,640,78)):
    table=os.path.join(ROOT,table)
    done=json.load(open(table)) if os.path.exists(table) else {}
    os.makedirs(out+'/large',exist_ok=True)
    all_rows=list(rows(text));infos={}
    for kind,width in WIDTH.items():
        cache=os.path.join(folder,kind);os.makedirs(cache,exist_ok=True)
        infos.update({(kind,k):v for k,v in commons(cache,[r[2] for r in all_rows if r[0]==kind],width).items()})
    def save(name,kind,picture):
        hung=fit(picture,*small[:2]) if kind!='person' else fit(picture,460,560)
        hung.save(f'{out}/{name}.webp',quality=small[2],method=6)
        if kind!='person':fit(picture,*large[:2]).save(f'{out}/large/{name}.avif',quality=large[2],speed=5)
        return hung.size
    def one(row):
        kind,name,file,crop=row
        if kind=='model':
            picture=freed(os.path.join(folder,'cut',name+'.png'),False)
            return name,[*save(name,kind,picture),None,'','','cut'],f'{picture.size}'
        if kind in ('met','metcut'):
            title,path=met(os.path.join(folder,'met'),file);ready=os.path.join(folder,'cut',name+'.png');cut=kind=='metcut'
            picture=Image.open(path).convert('RGB')
            if crop:picture=picture.crop([round(v*(picture.width,picture.height)[i%2]) for i,v in enumerate(crop)])
            if cut and not os.path.exists(ready):
                os.makedirs(os.path.dirname(ready),exist_ok=True);picture.thumbnail((1920,1920));picture.save(ready[:-4]+'-photo.png')
                return name,None,'free it from its background: '+ready[:-4]+'-photo.png'
            return name,[*save(name,kind,freed(ready,False) if cut else picture),title,'The Metropolitan Museum of Art','CC0 1.0',*['cut']*cut],''
        info=infos.get((kind,file))
        if not info:return name,None,'not found on Commons'
        meta=info['extmetadata'];licence=plain(meta.get('LicenseShortName',{}).get('value',''))
        if not FREE.match(licence):return name,None,'licence '+licence
        cut=kind in ('cut','bust');ready=os.path.join(folder,'cut',name+'.png')
        if cut and os.path.exists(ready):picture=freed(ready,kind=='bust')
        else:
            path=fetch(os.path.join(folder,kind),info,True)
            if not path:return name,None,'no download'
            picture=scan(path,info)
            if crop:picture=picture.crop([round(v*(picture.width,picture.height)[i%2]) for i,v in enumerate(crop)])
            if cut:
                picture.save(ready[:-4]+'-photo.png')
                return name,None,'free it from its background: '+ready[:-4]+'-photo.png'
        return name,[*save(name,kind,picture),info['title'],plain(meta.get('Artist',{}).get('value','')),licence,*['cut']*cut],f'{picture.size}'
    with ThreadPoolExecutor(3) as pool:
        for name,entry,note in pool.map(one,[r for r in all_rows if (r[0] in ('model','met','metcut') or r[0] in WIDTH) and (not chosen or r[1] in chosen)]):
            if entry:done[name]=entry
            print(name,note,entry[2:] if entry else '!!!')
    names={r[1] for r in all_rows}
    with open(table,'w',encoding='utf-8') as f:
        f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done) if k in names)+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
