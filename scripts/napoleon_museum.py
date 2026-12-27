#!/usr/bin/env python3
"""Paintings and portraits of the Napoleon museum (src/napoleonMuseum.js).

python3 scripts/napoleon_museum.py FOLDER [NAME ...]     needs Pillow with AVIF

Reads data/napoleon-museum.txt, asks Wikimedia Commons for the licence of each file and keeps only pictures that are free
(see portraits.py). Downloads stay in FOLDER, so a second run needs no network. Writes public/napoleon/museum/NAME.webp for
the halls, public/napoleon/museum/large/NAME.avif of the paintings for their page, and src/napoleonMuseum/pictures.json:
by name [width, height, file on Commons, author, licence]. With names only their pictures are made again.
"""
import json,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from portraits import FREE,ROOT,commons,fetch,plain,scan

OUT=os.path.join(ROOT,'public/napoleon/museum')
WIDTH={'work':1920,'person':960}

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

def main(folder,chosen,text='data/napoleon-museum.txt',out=OUT,table='src/napoleonMuseum/pictures.json',large=(1680,1300,56),small=(900,640,78)):
    table=os.path.join(ROOT,table)
    done=json.load(open(table)) if os.path.exists(table) else {}
    os.makedirs(out+'/large',exist_ok=True)
    all_rows=list(rows(text));infos={}
    for kind,width in WIDTH.items():
        cache=os.path.join(folder,kind);os.makedirs(cache,exist_ok=True)
        infos.update({(kind,k):v for k,v in commons(cache,[r[2] for r in all_rows if r[0]==kind],width).items()})
    def one(row):
        kind,name,file,crop=row;info=infos.get((kind,file))
        if not info:return name,None,'not found on Commons'
        meta=info['extmetadata'];licence=plain(meta.get('LicenseShortName',{}).get('value',''))
        if not FREE.match(licence):return name,None,'licence '+licence
        path=fetch(os.path.join(folder,kind),info,True)
        if not path:return name,None,'no download'
        picture=scan(path,info)
        if crop:picture=picture.crop([round(v*(picture.width,picture.height)[i%2]) for i,v in enumerate(crop)])
        hung=fit(picture,*small[:2]) if kind=='work' else fit(picture,460,560)
        hung.save(f'{out}/{name}.webp',quality=small[2],method=6)
        if kind=='work':fit(picture,*large[:2]).save(f'{out}/large/{name}.avif',quality=large[2],speed=5)
        return name,[*hung.size,info['title'],plain(meta.get('Artist',{}).get('value','')),licence],f'{picture.size}'
    with ThreadPoolExecutor(3) as pool:
        for name,entry,note in pool.map(one,[r for r in all_rows if r[0] in WIDTH and (not chosen or r[1] in chosen)]):
            if entry:done[name]=entry
            print(name,note,entry[2:] if entry else '!!!')
    names={r[1] for r in all_rows}
    with open(table,'w',encoding='utf-8') as f:
        f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done) if k in names)+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
