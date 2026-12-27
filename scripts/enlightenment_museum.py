#!/usr/bin/env python3
"""Paintings, prints and maps of the museum of the Enlightenment (src/enlightenmentMuseum.js).

python3 scripts/enlightenment_museum.py FOLDER [NAME ...]     needs Pillow with AVIF

Reads data/enlightenment-museum.txt and works like scripts/napoleon_museum.py: the pictures go to public/aufklaerung and
public/aufklaerung/large, their sizes, authors and licences to src/enlightenmentMuseum/pictures.json. Pictures under [nga]
come from the National Gallery of Art in Washington, which gives its scans away under CC0.
"""
import json,os,subprocess,sys
import napoleon_museum
from PIL import Image
from portraits import ROOT

TEXT='data/enlightenment-museum.txt'
OUT=os.path.join(ROOT,'public/aufklaerung')
TABLE='src/enlightenmentMuseum/pictures.json'

def gallery(folder,chosen):
    path=os.path.join(ROOT,TABLE)
    with open(path,encoding='utf-8') as f:table=json.load(f)
    for line in open(os.path.join(ROOT,TEXT),encoding='utf-8').read().split('[nga]')[1].splitlines():
        if not line.strip():continue
        name,page,scan,author,turn,crop=[part.strip() for part in line.split('|')]
        if chosen and name not in chosen:continue
        file=os.path.join(folder,scan+'.jpg')
        if not os.path.exists(file):
            subprocess.run(['curl','-sf','-m','120','-o',file+'.part',f'https://api.nga.gov/iiif/{scan}/full/max/0/default.jpg'],check=True)
            os.replace(file+'.part',file)
        picture=Image.open(file).convert('RGB').rotate(int(turn),expand=True)
        picture=picture.crop([round(float(v)*picture.size[i%2]) for i,v in enumerate(crop.split())])
        hung=napoleon_museum.fit(picture,900,640)
        hung.save(f'{OUT}/{name}.webp',quality=78,method=6)
        picture.save(f'{OUT}/large/{name}.avif',quality=56,speed=5)
        table[name]=[*hung.size,'https://www.nga.gov/artworks/'+page,author,'CC0']
        print(name,picture.size)
    with open(path,'w',encoding='utf-8') as f:
        f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(table[k],ensure_ascii=False)}' for k in sorted(table))+'\n}\n')

if __name__=='__main__':
    napoleon_museum.main(sys.argv[1],sys.argv[2:],TEXT,OUT,TABLE)
    gallery(sys.argv[1],sys.argv[2:])
