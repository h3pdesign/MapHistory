#!/usr/bin/env python3
"""Coats of arms of the ruling houses of Europe.

python3 scripts/arms.py FOLDER          needs Pillow

Loads the files named in data/genealogy/arms.txt from Wikimedia Commons, if they are free as in scripts/portraits.py.
Downloads stay in FOLDER. Writes public/genealogy/arms/NAME.webp, at most 112 pixels, and public/genealogy/arms.json:

  licences  [name, address] pairs
  houses    by English name: [NAME, title of the file on Commons, author, position of the licence, 1 for arms given by later heralds]
"""
import json,os,re,sys,unicodedata
from PIL import Image
from genealogy import ROOT
from portraits import FREE,commons,fetch,plain

def main(folder):
    os.makedirs(folder,exist_ok=True)
    rows=[line.strip().split('|') for line in open(os.path.join(ROOT,'data/genealogy/arms.txt')) if line.strip() and line[0]!='#']
    with open(os.path.join(ROOT,'data/genealogy/thrones.txt')) as f:known={name for name in re.findall(r'^\[(.+?)\|',f.read(),re.M)}
    files=commons(folder,sorted({row[1] for row in rows}),250)
    out=os.path.join(ROOT,'public/genealogy/arms')
    os.makedirs(out,exist_ok=True)
    for old in os.listdir(out):os.remove(os.path.join(out,old))
    licences,houses={},{}
    for house,title,*later in rows:
        if house not in known:sys.exit('No such house: '+house)
        info=files.get(title)
        meta={k:v['value'] for k,v in info['extmetadata'].items()} if info else {}
        path=FREE.match(meta.get('LicenseShortName','')) and fetch(folder,info,True)
        if not path:print('not free or not found',house,title);continue
        picture=Image.open(path).convert('RGBA')
        # A white ground around the shield, as in some old files, becomes clear.
        if picture.getpixel((0,0))==(255,255,255,255):
            from PIL import ImageDraw
            for corner in((0,0),(picture.width-1,0),(0,picture.height-1),(picture.width-1,picture.height-1)):
                if picture.getpixel(corner)[3]:ImageDraw.floodfill(picture,corner,(255,255,255,0),40)
        picture=picture.crop(picture.getchannel('A').getbbox())
        picture.thumbnail((112,112),1)
        name=re.sub(r'[^a-z]+','-',unicodedata.normalize('NFD',house.replace('đ','d').replace('ł','l')).encode('ascii','ignore').decode().lower()).strip('-')
        picture.save(os.path.join(out,name+'.webp'),quality=72,alpha_quality=80,method=6)
        houses[house]=[name,info['title'],plain(meta.get('Artist','')),licences.setdefault((meta['LicenseShortName'],meta.get('LicenseUrl','')),len(licences)),*([1] if later else [])]
    assert len({row[0] for row in houses.values()})==len(houses)
    with open(os.path.join(ROOT,'public/genealogy/arms.json'),'w') as f:
        json.dump(dict(licences=[list(x) for x in licences],houses=houses),f,ensure_ascii=False,separators=(',',':'))
    print(len(houses),'houses')

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
