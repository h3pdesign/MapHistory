#!/usr/bin/env python3
"""Pictures of the Egyptian museum (src/countries/egypt) from the open collection of the Metropolitan Museum of Art.

python3 scripts/egypt_cut.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Reads data/country-museum-egypt.txt, asks the museum's API for each object and takes only pictures it marks as public domain. Downloads stay in FOLDER.
An object to cut needs FOLDER/cut/NAME.png, what the npm package @imgly/background-removal-node makes of FOLDER/NAME.jpg, or an outline in OUTLINE.
KEEP says how many separate pieces an object has, AWAY takes off mounts. All points are parts of the width and height. Look at every result.
Writes public/countries/egypt and src/countries/egypt/pictures.json.
"""
import json,os,subprocess,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'public/countries/egypt')
# The front of the tomb with its two wings, without the ceiling and the floor of the gallery.
OUTLINE={'perneb':[(.062,.05),(.205,.252),(.84,.252),(1,.06),(1,.945),(.888,.868),(.183,.868),(.12,.885),(.075,.93)]}
AWAY={'imhotep':[[(.395,.83),(.395,.765),(.415,.748),(.5,.742),(.62,.745),(.62,.83)]],
  'isis':[[(.25,.8),(.41,.8),(.425,.812),(.58,.812),(.59,.8),(.75,.8),(.75,.97),(.25,.97)],[(.36,.6),(.418,.63),(.434,.72),(.442,.8),(.434,.82),(.36,.82)],[(.568,.6),(.64,.6),(.64,.82),(.568,.81),(.562,.72)]],
  'seti':[[(.2,.9),(.262,.9),(.268,.927),(.72,.927),(.725,.9),(.85,.9),(.85,1),(.2,1)]],
  'shabti':[[(.36,.785),(.405,.785),(.41,.815),(.49,.824),(.565,.815),(.572,.785),(.63,.785),(.63,.9),(.36,.9)]],
  'haremhab':[[(0,.9),(.13,.9),(.155,.935),(.3,.95),(.55,.956),(.905,.947),(.925,.9),(1,.9),(1,1),(0,1)]],
  'cattle':[[(0,.69),(.09,.7),(.12,.713),(.55,.718),(.93,.718),(.955,.7),(1,.69),(1,1),(0,1)]]}
KEEP={}
# Red granite before a grey wall is found by its colour, a painted board before a black one by its light. WHOLE things have no openings to look through.
BYCOLOUR={'sphinx':lambda r,g,b:r-b>9,'eutyches':lambda r,g,b:np.maximum(r,g)>30}
WHOLE=['dendur','lamp']

def rows():
    for line in open(os.path.join(ROOT,'data/country-museum-egypt.txt'),encoding='utf-8'):
        if line.strip() and line[0]!='#':yield [part.strip() for part in line.split('|')]

def curl(address,*to):return subprocess.run(['curl','-fsSL','--retry','4',address,*to],check=True,capture_output=True).stdout

def photograph(folder,name,number,at):
    record=os.path.join(folder,number+'.json')
    if not os.path.exists(record):open(record,'wb').write(curl('https://collectionapi.metmuseum.org/public/collection/v1/objects/'+number))
    about=json.load(open(record,encoding='utf-8'))
    if not about['isPublicDomain']:sys.exit(f'{name}: {number} is not free')
    address=[about['primaryImage'],*about['additionalImages']][int(at)]
    file=os.path.join(folder,name+'.jpg')
    if not os.path.exists(file):
        curl(address,'-o',file+'.part')
        picture=Image.open(file+'.part').convert('RGB');picture.thumbnail((1920,1920),Image.LANCZOS);picture.save(file,quality=94);os.remove(file+'.part')
    return Image.open(file).convert('RGB'),address.rsplit('/',1)[1]

def polygon(size,points):
    mask=Image.new('L',(size[0]*2,size[1]*2))
    ImageDraw.Draw(mask).polygon([(x*size[0]*2,y*size[1]*2) for x,y in points],fill=255)
    return mask.resize(size,Image.LANCZOS)

def cut(folder,name,picture):
    if name in OUTLINE:mask=polygon(picture.size,OUTLINE[name])
    elif name in BYCOLOUR:
        r,g,b=np.asarray(picture.filter(ImageFilter.GaussianBlur(3))).astype(int).transpose(2,0,1)
        seen=ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(BYCOLOUR[name](r,g,b),30),iterations=9)[30:-30,30:-30])
        parts,n=ndimage.label(ndimage.binary_opening(seen,iterations=3))
        solid=parts==1+np.argmax(ndimage.sum(seen,parts,range(1,n+1)))
        mask=Image.fromarray((ndimage.binary_erosion(solid,iterations=2)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    else:
        file=os.path.join(folder,'cut',name+'.png')
        if not os.path.exists(file):print(name,'needs',file);return
        alpha=np.asarray(Image.open(file).convert('RGBA').getchannel('A').resize(picture.size)).astype(float)
        parts,n=ndimage.label(alpha>70)
        order=1+np.argsort(-ndimage.sum(alpha>70,parts,range(1,n+1)))
        # Soft edges stay soft, one pixel with light of the background goes.
        near=ndimage.binary_dilation(np.isin(parts,order[:KEEP.get(name,1)]),iterations=2)
        alpha=ndimage.grey_erosion(np.where(near,alpha,0),size=(3,3))
        if name in WHOLE:alpha=np.where(ndimage.binary_erosion(ndimage.binary_fill_holes(alpha>70),iterations=2),255,alpha)
        mask=Image.fromarray(np.clip((alpha-40)*1.35,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))
    for points in AWAY.get(name,[]):mask.paste(0,mask=polygon(picture.size,points))
    picture=picture.copy();picture.putalpha(mask)
    return picture.crop(mask.point(lambda v:255*(v>40)).getbbox())

def main(folder,chosen):
    os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(ROOT,'src/countries/egypt/pictures.json')
    done=json.load(open(table)) if os.path.exists(table) else {}
    for name,number,at,how in rows():
        if chosen and name not in chosen:continue
        picture,file=photograph(folder,name,number,at)
        how,*box=how.split()
        if how=='cut':picture=cut(folder,name,picture)
        else:
            l,t,r,b=map(float,box);w,h=picture.size
            picture=picture.crop((round(l*w),round(t*h),round(r*w),round(b*h)))
        if not picture:continue
        for size,path,options in (((760,540),f'{name}.webp',{'quality':78,'method':6}),((1300,1100),f'large/{name}.avif',{'quality':56,'speed':5})):
            small=picture.copy();small.thumbnail(size,Image.LANCZOS);small.save(f'{OUT}/{path}',**options)
            if '/' not in path:done[name]=[*small.size,file,'The Metropolitan Museum of Art','CC0 1.0',*(['cut'] if how!='frame' else [])]
        print(name,picture.size,file)
    with open(table,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
