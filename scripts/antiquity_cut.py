#!/usr/bin/env python3
"""Inscribed stones of the Roman and Greek museum (src/countries/antiquity), cut out of their photographs.

python3 scripts/antiquity_cut.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Reads data/country-museum-antiquity.txt and keeps only free pictures from Wikimedia Commons (see portraits.py). Downloads stay in FOLDER.
A stone in FACE is seen straight: its four corners become a rectangle. One in OUTLINE is cut along points drawn by hand. All others need
FOLDER/cut/NAME.png, what the npm package @imgly/background-removal-node makes of the picture; holes in the stone are filled again.
ALSO adds what was lost, AWAY takes off what belongs to the wall or the stand. All points are parts of the width and height. Look at every result.
Writes public/countries/antiquity and src/countries/antiquity/pictures.json.
"""
import json,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage
from portraits import FREE,ROOT,commons,fetch,plain,scan

OUT=os.path.join(ROOT,'public/countries/antiquity')
MAINZ=['mainz.jpg','Generaldirektion Kulturelles Erbe Rheinland-Pfalz, Direktion Landesarchäologie','CC BY-SA 4.0']
# Left top, left bottom, right bottom, right top, and the height by the width.
FACE={'metella':((.18,.352),(.151,.66),(.869,.672),(.842,.35),.36),'titus':((0,0),(0,.985),(1,.985),(1,0),.24),
  'trajan':((.103,.247),(.1,.862),(.878,.875),(.872,.258),.44),'bridgeness':((.068,.155),(.07,.945),(.945,.945),(.93,.16),.62)}
OUTLINE={'facilis':[(.217,.018),(.4,.014),(.782,.013),(.784,.5),(.784,.982),(.5,.985),(.213,.987),(.214,.5)],
  'pantheon':[(0,.062),(.548,.008),(.996,.6),(.962,.655),(.955,.8),(0,.572)],
  'dexileos':[(.032,.095),(.095,.137),(.12,.127),(.405,.088),(.43,.06),(.443,.02),(.475,.006),(.52,.007),(.545,.03),(.555,.065),(.585,.085),(.87,.14),(.915,.105),(.957,.092),(.955,.19),(.942,.2),(.95,.79),(.972,.82),(.967,.989),(.75,.977),(.5,.97),(.25,.975),(.048,.984),(.053,.8),(.072,.79),(.052,.77),(.052,.2),(.032,.19)],
  'depulsor':[(.052,.11),(.062,.082),(.1,.071),(.155,.078),(.19,.097),(.3,.097),(.42,.075),(.5,.071),(.6,.078),(.75,.098),(.83,.083),(.87,.071),(.918,.074),(.942,.1),(.942,.2),(.927,.24),(.905,.29),(.88,.32),(.857,.34),(.857,.5),(.853,.7),(.858,.9),(.848,.925),(.7,.932),(.6,.937),(.4,.935),(.3,.912),(.25,.93),(.18,.92),(.148,.895),(.143,.75),(.133,.5),(.123,.32),(.092,.3),(.077,.25),(.052,.21)],
  'scipio':[(.157,.47),(.157,.41),(.17,.388),(.195,.388),(.215,.408),(.23,.418),(.3,.433),(.7,.433),(.77,.418),(.8,.393),(.825,.388),(.838,.41),(.838,.47),(.83,.497),(.85,.497),(.848,.53),(.835,.55),(.82,.585),(.82,.73),(.808,.74),(.808,.86),(.838,.885),(.86,.925),(.86,.963),(.13,.963),(.13,.925),(.155,.888),(.19,.86),(.19,.73),(.178,.72),(.178,.585),(.165,.55),(.15,.53),(.15,.497),(.165,.497)]}
ALSO={'phrasikleiabase':[(.15,.735),(.1,.762),(.088,.803),(.096,.897),(.888,.899),(.902,.793),(.868,.75),(.82,.738)]}
AWAY={'amias':[[(0,.49),(.056,.5),(.07,.54),(.06,.59),(0,.62)],[(1,.49),(.945,.5),(.935,.54),(.94,.6),(.95,.65),(1,.65)],[(0,.885),(.055,.9),(.1,.935),(.2,.952),(.45,.963),(.58,.958),(.6,1),(0,1)],[(.575,1),(.585,.945),(.63,.925),(.675,.945),(.68,1)]],
  'blussus':[[(.65,.1),(.68,.124),(.797,.131),(.799,.32),(.795,.5),(.783,.7),(.775,.9),(.765,.95),(1,1),(1,.1)]],
  'flavinus':[[(0,0),(1,0),(1,.13),(.72,.112),(.42,.108),(.3,.13),(.25,.15),(0,.15)]],
  'phrasikleiabase':[[(0,.76),(.1,.762),(.088,.803),(.096,.897),(.888,.899),(.902,.793),(.868,.75),(1,.75),(1,1),(0,1)]]}

def rows():
    for line in open(os.path.join(ROOT,'data/country-museum-antiquity.txt'),encoding='utf-8'):
        if line.strip() and line[0]!='#':yield [part.strip() for part in line.split('|')]

def polygon(size,points):
    mask=Image.new('L',(size[0]*2,size[1]*2))
    ImageDraw.Draw(mask).polygon([(x*size[0]*2,y*size[1]*2) for x,y in points],fill=255)
    return mask.resize(size,Image.LANCZOS)

def stone(name,picture,folder):
    w,h=picture.size
    if name in FACE:
        *corners,high=FACE[name]
        wide=round(np.hypot((corners[3][0]-corners[0][0])*w,(corners[3][1]-corners[0][1])*h))
        return picture.transform((wide,round(wide*high)),Image.QUAD,[v for x,y in corners for v in (x*w,y*h)],Image.BICUBIC)
    if name in OUTLINE:mask=polygon(picture.size,OUTLINE[name])
    else:
        seen=np.asarray(Image.open(os.path.join(folder,'cut',name+'.png')).convert('RGBA').getchannel('A').resize(picture.size))>96
        solid=ndimage.binary_closing(np.pad(seen,30),iterations=14)[30:-30,30:-30]
        solid=ndimage.binary_opening(ndimage.binary_fill_holes(solid),iterations=5)
        parts,n=ndimage.label(solid)
        solid=parts==1+np.argmax(ndimage.sum(solid,parts,range(1,n+1)))
        # The outermost pixels carry light of the background.
        mask=Image.fromarray((ndimage.binary_erosion(solid,iterations=3)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    if name in ALSO:mask.paste(255,mask=polygon(picture.size,ALSO[name]))
    for points in AWAY.get(name,[]):mask.paste(0,mask=polygon(picture.size,points))
    if name=='scipio':
        # The red wall behind it.
        r,g,b=np.asarray(picture.convert('RGB')).astype(int).transpose(2,0,1);mask=Image.fromarray(np.where(r-g>34,0,np.asarray(mask)).astype('uint8'))
    picture=picture.convert('RGB');picture.putalpha(mask)
    return picture.crop(mask.point(lambda v:255*(v>40)).getbbox())

def main(folder,chosen):
    os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(ROOT,'src/countries/antiquity/pictures.json')
    done=json.load(open(table)) if os.path.exists(table) else {}
    listed=list(rows());infos=commons(folder,[file for _,file in listed],1920)
    for name,file in [*listed,['mainz',None]]:
        if chosen and name not in chosen:continue
        if file:
            info=infos[file];meta=info['extmetadata'];licence=plain(meta['LicenseShortName']['value'])
            if not FREE.match(licence):print(name,'!!!',licence);continue
            picture=scan(fetch(folder,info,True),info);source=[info['title'],plain(meta.get('Artist',{}).get('value','')),licence]
        else:picture=Image.open(os.path.join(folder,'mainz.jpg')).convert('RGB');source=MAINZ
        cut=stone(name,picture,folder)
        for size,path,options in (((760,540),f'{name}.webp',{'quality':76,'method':6}),((1300,1100),f'large/{name}.avif',{'quality':56,'speed':5})):
            small=cut.copy();small.thumbnail(size,Image.LANCZOS);small.save(f'{OUT}/{path}',**options)
            if path[0]!='l':done[name]=[*small.size,*source,'cut']
        print(name,cut.size,source[1:])
    with open(table,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
