#!/usr/bin/env python3
"""Photographs and statues of the overview of expedition leaders (src/expeditionLeaders.js) without their background.

python3 scripts/leaders_cut.py in FOLDER     writes FOLDER/in/KEY.png from public/expeditions/large or portraits
  then turn each into FOLDER/out/KEY.png with the npm package @imgly/background-removal-node, installed outside the repository
python3 scripts/leaders_cut.py out FOLDER    writes public/expeditions/cut/KEY.webp and src/expeditionLeaders/pictures.js

Needs Pillow with AVIF, numpy and scipy. Pictures that are in neither list below are paintings, prints, maps and manuscripts: they hang in a frame.
Look at every result, best on a coloured ground.
"""
import json,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME=os.path.join(ROOT,'public/expeditions')
CUT='''milescu balmis burton speke stuart baker tinne vambery rohlfs nachtigal stanley brazza serpapinto blunt przhevalsky marsden eberhardt
mannerheim bell karlin fawcett stinnes zeppelin johnson beinhorn maillart harrer thesiger bombard murphy knoxjohnston breitling
herodotus thucydides xenophon posidonius ammianus polybius roman-caesar meroehead juba tiberius germanicus amber nero agricola andun jianzhen evliya eyre powell kinthup slocum stein pekingparis bingham hassanein mallory lindbergh southerncross thomas earhart trieste gagarin
chichester tabei masudi eanes pinzon solis janszoon raposo manjiro mouhot giles doughty younghusband kawaguchi kozlov stefansson
rosssmith worldflight andrews colaeus necho pytheas abdrahman karlsefni zheng nikitin cao dias covilha alvares belalcazar robledo
hartog dezhnev bering darwin wilkes pfeiffer livingstone wallace weyprecht nares bird nordenskiold greely nansen bly peary hedin kingsley andree
gerlache sverdrup borchgrevink cagni toll scott drygalski nordenskjold wsbruce amundsen charcot shackleton david henson shirase filchner mawson
bartlett mackintosh vilkitsky rasmussen davidneel nobile wilkins byrd wegener ellsworth papanin larsen heyerdahl tenzing fuchs nautilus hokulea
arnesen ousland polarstern lindisfarne caspian ottar bjarni'''.split()
# Landscapes, crowds and faded photographs that cannot be freed. The line of the journey is drawn instead.
DRAWN='''alcock leahy malama rondon ra2 marchand chojnowska marib garama highatlas muziris tashkurgan chelyuskin biscoe arcticice'''.split()
# Round coins and oval photographs: centre and radii in parts of width and height.
OVAL={'giles':(.515,.405,.33,.38),'nares':(.545,.51,.42,.38),'mouhot':(.5,.555,.1,.115),'kawaguchi':(.44,.4,.27,.3),'hartog':(.243,.5,.21,.475)}
# What is left of the height, where a signature or a stand follows below.
CROP={'przhevalsky':.8}
# Pictures are kept at most this high, twice the size they are usually seen at.
HIGH=560

def source(key):
    large=os.path.join(HOME,'large',key+'.avif')
    return Image.open(large if os.path.exists(large) else os.path.join(HOME,'portraits',key+'.webp')).convert('RGB')

def free(key,folder):
    picture=source(key)
    if key in OVAL:
        x,y,a,b=OVAL[key];w,h=picture.size;mask=Image.new('L',(w*2,h*2))
        ImageDraw.Draw(mask).ellipse([(x-a)*w*2,(y-b)*h*2,(x+a)*w*2,(y+b)*h*2],fill=255)
        mask=mask.resize((w,h),Image.LANCZOS)
    else:
        soft=np.array(Image.open(os.path.join(folder,'out',key+'.png')).convert('RGBA').getchannel('A').resize(picture.size)).astype(float)/255
        if key in CROP:soft[int(CROP[key]*len(soft)):]=0
        # Dark clothes often come out half transparent. What is seen at all becomes solid, holes are filled, crumbs go.
        solid=ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(soft>.3,12),iterations=5))[12:-12,12:-12]
        parts,n=ndimage.label(solid)
        sizes=ndimage.sum(solid,parts,range(1,n+1))
        if not n:sys.exit(key+': nothing left')
        solid=np.isin(parts,1+np.flatnonzero(sizes>=sizes.max()*.12))
        inner=ndimage.binary_erosion(np.pad(solid,3,mode='edge'),iterations=3)[3:-3,3:-3]
        alpha=np.where(inner,1,np.where(solid,np.clip((soft-.15)/.55,0,1),0))
        mask=Image.fromarray((alpha*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))
    picture.putalpha(mask)
    picture=picture.crop(mask.point(lambda v:255*(v>60)).getbbox())
    if picture.height>HIGH:picture=picture.resize((round(picture.width*HIGH/picture.height),HIGH),Image.LANCZOS)
    return picture

def main(step,folder):
    if step=='in':
        os.makedirs(os.path.join(folder,'in'),exist_ok=True)
        for key in CUT:source(key).save(os.path.join(folder,'in',key+'.png'))
        return
    os.makedirs(os.path.join(HOME,'cut'),exist_ok=True)
    for key in CUT:free(key,folder).save(os.path.join(HOME,'cut',key+'.webp'),quality=82,alpha_quality=90,method=4)
    with open(os.path.join(ROOT,'src/expeditionLeaders/pictures.js'),'w',encoding='utf-8') as f:
        f.write('// Written by scripts/leaders_cut.py. cut: photographs and statues without their background in public/expeditions/cut. drawn: pictures that give way to the line of the journey.\n')
        f.write("export const cut=new Set('%s'.split(' '))\nexport const drawn=new Set('%s'.split(' '))\n"%(' '.join(sorted(CUT)),' '.join(sorted(DRAWN))))

if __name__=='__main__':main(*sys.argv[1:])
