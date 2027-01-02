#!/usr/bin/env python3
"""Pictures of the museum of the Islamic world (src/countries/islam), from the Metropolitan Museum of Art and Wikimedia Commons.

python3 scripts/islam_cut.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Reads data/country-museum-islam.txt and works like scripts/egypt_cut.py, whose tools it uses: downloads stay in FOLDER, an object to cut needs
FOLDER/cut/NAME.png from @imgly/background-removal-node or an outline in OUTLINE. --load only fetches. Look at every result.
Writes public/countries/islam and src/countries/islam/pictures.json.
"""
import json,os,re,subprocess,sys,time,urllib.parse
import egypt_cut as tools
import numpy as np
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None

ROOT=tools.ROOT
OUT=os.path.join(ROOT,'public/countries/islam')
# The tools are told of this museum's objects: outlines drawn by hand, what is taken off, separate pieces, grounds known by their colour, things without openings.
tools.OUTLINE={'minbar':[(.183,.046),(.814,.041),(.821,.94),(.188,.942)],'jali':[(.03,.04),(.98,.042),(.99,.952),(.036,.95)],
  'startile':[(.492,.038),(.625,.172),(.8,.172),(.806,.335),(.94,.512),(.812,.64),(.816,.836),(.628,.846),(.49,.98),(.368,.844),(.178,.844),(.173,.654),(.048,.512),(.175,.366),(.18,.178),(.368,.172)],
  'mihrab':[(.0135,.008),(.987,.015),(.989,.989),(.839,.99),(.722,.979),(.667,.957),(.578,.9475),(.5,.944),(.411,.9475),(.344,.957),(.283,.979),(.161,.99),(.011,.9925)],
  'prayerrug':[(.123,.022),(.53,.029),(.872,.037),(.877,.08),(.957,.108),(.962,.262),(.943,.27),(.97,.71),(.99,.962),(.036,.964),(.03,.71),(.072,.445),(.24,.428),(.24,.305),(.1,.3),(.115,.17),(.107,.11)]}
tools.AWAY={'tajmahal':[[(.7286,.5843),(.7471,.5843),(.7457,.8845),(.7286,.8845)],
    [(.7829,.5843),(.8286,.5843),(.8286,.8845),(.7829,.8845)],
    [(.0000,.9469),(1.0000,.9469),(1.0000,1.0000),(.0000,1.0000)]],
  'djenne':[[(0,.79),(.55,.752),(.565,.7),(1,.69),(1,1),(0,1)]]}
tools.KEEP={'hammam':2,'chess':30}
tools.BYCOLOUR={'emperor':lambda r,g,b:np.minimum(np.minimum(r,g),b)<205,'djenne':lambda r,g,b:r-b>-4}
tools.WHOLE=['kaaba','shirt']
# ALSO belongs to an object though the cutter lost it; through the openings of THROUGH one sees the wall.
ALSO={'domerock':[[(0,.588),(1,.588),(1,1),(0,1)]],
  'tajmahal':[[(.2800,.5710),(.7236,.5710),(.7257,.8871),(.2786,.8871)],
    [(.7514,.5246),(.7750,.5246),(.7764,.5710),(.7786,.6906),(.7807,.8035),(.7800,.8871),(.7479,.8871),(.7486,.8035),(.7486,.6906),(.7514,.5710)],
    [(.0414,.8951),(.9700,.8951),(.9714,.9482),(.0407,.9482)]]}
THROUGH=['jali']

def cut(folder,name,picture):
    if name in ALSO:
        file=os.path.join(folder,'cut',name+'.png');alpha=Image.open(file).convert('RGBA').getchannel('A').resize(picture.size)
        
        for points in ALSO[name]:alpha.paste(255,mask=tools.polygon(picture.size,points))
        for points in tools.AWAY.get(name,[]):alpha.paste(0,mask=tools.polygon(picture.size,points))
        done=picture.copy();done.putalpha(alpha.point(lambda v:max(0,min(255,(v-40)*1.35))))
        return done.crop(alpha.point(lambda v:255*(v>70)).getbbox())
    done=tools.cut(folder,name,picture)
    if name in THROUGH:
        light=np.asarray(done.convert('L').filter(ImageFilter.GaussianBlur(1))).astype(float)
        done.putalpha(Image.fromarray(np.minimum(np.asarray(done.getchannel('A')),np.clip((light-46)*7,0,255)).astype('uint8')))
    return done
AGENT=['-A','museum-script/1.0']

def rows():
    for line in open(os.path.join(ROOT,'data/country-museum-islam.txt'),encoding='utf-8'):
        if line.strip() and line[0]!='#':yield [part.strip() for part in line.split('|')]

def commons(folder,name,title,box):
    record=os.path.join(folder,name+'.json')
    if not os.path.exists(record):
        open(record,'wb').write(tools.curl('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(format='json',action='query',titles='File:'+title,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=3840)),*AGENT))
    about=next(iter(json.load(open(record,encoding='utf-8'))['query']['pages'].values()))['imageinfo'][0]
    said={k:re.sub('<.*?>','',v['value']).strip() for k,v in about['extmetadata'].items() if k in('Artist','LicenseShortName')}
    file=os.path.join(folder,name+'.jpg')
    if not os.path.exists(file):
        tools.curl(about['thumburl'],*AGENT,'-o',file+'.part')
        picture=Image.open(file+'.part').convert('RGB')
        # Only the part with the building is kept, as large as the photograph has it.
        if box:picture=picture.crop([round(v*picture.size[i%2]) for i,v in enumerate(box)])
        picture.thumbnail((1920,1920),Image.LANCZOS);picture.save(file,quality=94);os.remove(file+'.part')
    return Image.open(file).convert('RGB'),title,said['Artist'],said['LicenseShortName']

def main(folder,chosen):
    only='--load' in chosen;chosen=[c for c in chosen if c!='--load']
    os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(ROOT,'src/countries/islam/pictures.json')
    done=json.load(open(table)) if os.path.exists(table) else {}
    for name,number,at,how in rows():
        if chosen and name not in chosen:continue
        if number.startswith('commons:'):picture,*credit=commons(folder,name,number[8:],list(map(float,how.split()[1:])) if how[:3]=='cut' else [])
        else:
            picture,file=tools.photograph(folder,name,number,at);credit=[file,'The Metropolitan Museum of Art','CC0 1.0']
        if only:continue
        how,*box=how.split()
        if how=='cut':picture=cut(folder,name,picture)
        else:
            l,t,r,b=map(float,box);w,h=picture.size
            picture=picture.crop((round(l*w),round(t*h),round(r*w),round(b*h)))
        if not picture:continue
        for size,path,options in (((760,540),f'{name}.webp',{'quality':78,'method':6}),((1300,1100),f'large/{name}.avif',{'quality':56,'speed':5})):
            small=picture.copy();small.thumbnail(size,Image.LANCZOS);small.save(f'{OUT}/{path}',**options)
            if '/' not in path:done[name]=[*small.size,*credit,*(['cut'] if how!='frame' else [])]
        print(name,picture.size,*credit)
    os.makedirs(os.path.dirname(table),exist_ok=True)
    if not only:
        # Another run may have added to it.
        if os.path.exists(table):done={**json.load(open(table)),**{n:done[n] for n in done if not chosen or n in chosen}}
        with open(table,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
