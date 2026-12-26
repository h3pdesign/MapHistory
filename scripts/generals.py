#!/usr/bin/env python3
"""Portraits of the generals on the page that compares the armies.

python3 scripts/generals.py FOLDER          needs Pillow and OpenCV before version 5

Reads data/generals.txt and asks Wikimedia Commons for each file and its licence, with the functions of portraits.py. Only
pictures in the public domain or under CC0, CC BY and CC BY-SA pass. Answers and downloads stay in FOLDER. Writes
public/army/generals/ID.webp, 200 by 240 pixels, and src/armiesPortraits.js with file, author and licence of each.
"""
import json,os,sys
from genealogy import ROOT
from portraits import FREE,commons,fetch,plain

def cut(path,target,given,cascades):
    import cv2,numpy
    from PIL import Image
    picture=Image.open(path).convert('RGB')
    w,h=picture.size
    if given:x,y,size=[v*w for v in given]
    else:
        grey=cv2.equalizeHist(cv2.cvtColor(numpy.array(picture),cv2.COLOR_RGB2GRAY));found=[]
        for cascade in cascades:
            found=[f for f in cascade.detectMultiScale(grey,1.06,6,minSize=(w//12,w//12)) if f[1]+f[3]/2<h*.62]
            if len(found):break
        if len(found):
            a,b,s,_=max(found,key=lambda f:f[2]);x,y,size=a+s/2,b+s/2,s*2.3
        else:size=w*.9;x,y=w/2,size*.5
    size=min(size,w,h/1.2);high=size*1.2
    left=min(max(0,x-size/2),w-size);top=min(max(0,y-high*.42),h-high)
    picture.crop((left,top,left+size,top+high)).resize((200,240),1).save(target,quality=70,method=6)

def main(folder):
    import cv2
    cascades=[cv2.CascadeClassifier(cv2.data.haarcascades+n) for n in('haarcascade_frontalface_alt2.xml','haarcascade_profileface.xml')]
    with open(os.path.join(ROOT,'data/generals.txt')) as f:rows=[l.rstrip('\n').split('|') for l in f if l.strip() and l[0]!='#']
    known=commons(folder,sorted({r[2] for r in rows}),500)
    out=os.path.join(ROOT,'public/army/generals');os.makedirs(out,exist_ok=True)
    credits={}
    for name,_,file,given in rows:
        info=known.get(file)
        meta={k:v['value'] for k,v in info['extmetadata'].items()} if info else {}
        if not FREE.match(meta.get('LicenseShortName','')):print('not free',name,file,meta.get('LicenseShortName'));continue
        path=fetch(folder,info)
        if not path:print('no download',name,file);continue
        cut(path,os.path.join(out,name+'.webp'),[float(v) for v in given.split()],cascades)
        credits[name]=[info['title'],plain(meta.get('Artist','')),meta['LicenseShortName'],meta.get('LicenseUrl','')]
    with open(os.path.join(ROOT,'src/armiesPortraits.js'),'w') as f:
        f.write('// Written by scripts/generals.py. File on Wikimedia Commons, author, licence and its address for each portrait in public/army/generals.\nexport const portraits={\n')
        f.write(',\n'.join(f'  {k}:{json.dumps(v,ensure_ascii=False)}' for k,v in credits.items())+'\n}\n')
    print(len(credits),'of',len(rows))

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
