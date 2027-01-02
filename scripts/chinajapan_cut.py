#!/usr/bin/env python3
"""Pictures of the museum of China and Japan (src/countries/chinajapan), cut free with the code of scripts/egypt_cut.py.

python3 scripts/chinajapan_cut.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Reads data/country-museum-chinajapan.txt: objects of the Metropolitan Museum of Art (only what it marks as public domain) and a few pictures by address.
Writes public/countries/chinajapan and src/countries/chinajapan/pictures.json. Look at every result.
"""
import json,os,sys
import numpy as np
from PIL import Image
import egypt_cut as free

OUT=os.path.join(free.ROOT,'public/countries/chinajapan')
# What the program left out of an object, and the mounts it kept. All points are parts of the width and height.
ADD={'horse':[(0.210,0.754),(0.302,0.740),(0.824,0.767),(0.847,0.860),(0.742,0.865),(0.731,0.833),(0.409,0.844),(0.399,0.887),(0.289,0.890),(0.194,0.835)],
  'hare':[(.258,.49),(.5,.62),(.765,.49),(.7,.57),(.615,.712),(.572,.74),(.566,.772),(.51,.785),(.455,.772),(.447,.742),(.4,.712),(.3,.57)]}
free.AWAY={'dogu':[[(.4,.905),(.6,.905),(.6,1),(.4,1)]],'haniwa':[[(.42,.805),(.56,.805),(.56,1),(.42,1)]],'guanyin':[[(.855,.8),(1,.8),(1,1),(.855,1)]],'warrior':[[(.95,.6),(1,.6),(1,1),(.915,1),(.92,.8)]]}
free.BYCOLOUR={'streamliner':lambda r,g,b:np.minimum(np.minimum(r,g),b)<243}
free.OUTLINE={};free.WHOLE=[]
free.KEEP={'altar':20}

def rows():
    for line in open(os.path.join(free.ROOT,'data/country-museum-chinajapan.txt'),encoding='utf-8'):
        if line.strip() and line[0]!='#':yield [part.strip() for part in line.split('|')]

def picture(folder,name,where,note):
    if where.isdigit():return (*free.photograph(folder,name,where,note),'The Metropolitan Museum of Art','CC0 1.0')
    file=os.path.join(folder,name+'.jpg')
    if not os.path.exists(file):
        free.curl(where,'-o',file+'.part')
        found=Image.open(file+'.part').convert('RGB');found.thumbnail((1920,1920),Image.LANCZOS);found.save(file,quality=94);os.remove(file+'.part')
    by,licence,title=[part.strip() for part in note.split(';')]
    return Image.open(file).convert('RGB'),title,by,licence

def main(folder,chosen):
    os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(free.ROOT,'src/countries/chinajapan/pictures.json');os.makedirs(os.path.dirname(table),exist_ok=True)
    done=json.load(open(table,encoding='utf-8')) if os.path.exists(table) else {}
    for name,where,note,how in rows():
        if chosen and name not in chosen:continue
        image,title,by,licence=picture(folder,name,where,note)
        how,*box=how.split()
        if how=='cut':
            if name in ADD:
                from PIL import ImageChops
                file=os.path.join(folder,'cut',name+'.png');whole=Image.open(file).convert('RGBA').resize(image.size)
                whole.putalpha(ImageChops.lighter(whole.getchannel('A'),free.polygon(image.size,ADD[name])));os.makedirs(folder+'/more/cut',exist_ok=True);whole.save(folder+'/more/cut/'+name+'.png')
                image=free.cut(folder+'/more',name,image)
            else:image=free.cut(folder,name,image)
        else:
            l,t,r,b=map(float,box);w,h=image.size
            image=image.crop((round(l*w),round(t*h),round(r*w),round(b*h)))
        if not image:continue
        for size,path,options in (((760,540),f'{name}.webp',{'quality':78,'method':6}),((1300,1100),f'large/{name}.avif',{'quality':56,'speed':5})):
            small=image.copy();small.thumbnail(size,Image.LANCZOS);small.save(f'{OUT}/{path}',**options)
            if '/' not in path:done[name]=[*small.size,title,by,licence,*(['cut'] if how=='cut' else [])]
    with open(table,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
