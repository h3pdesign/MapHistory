#!/usr/bin/env python3
"""Pictures of the museum of the Maya, Aztecs and Inca (src/countries/americas), from the open collection of the Metropolitan Museum of Art and from Wikimedia Commons.

python3 scripts/americas_cut.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Works like scripts/egypt_cut.py, whose tables and cutting it uses, with the list data/country-museum-americas.txt.
A number is an object of the Metropolitan Museum, anything else a file on Commons with its author and licence. Look at every result.
"""
import json,os,sys,time,urllib.parse
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
import egypt_cut as tools

NAME='americas'
OUT=os.path.join(tools.ROOT,'public/countries',NAME)
# Around what stands before a ground of its own colour, in parts of the width and height.
OUTLINE={'sunstone':[(.155,.513),(.152,.587),(.165,.707),(.185,.8),(.203,.869),(.225,.889),(.265,.885),(.46,.891),(.545,.897),(.64,.896),(.715,.88),(.745,.8),(.79,.693),(.815,.6),(.838,.493),(.825,.413),(.805,.32),(.79,.227),(.775,.147),(.765,.08),(.755,.056),(.735,.049),(.66,.06),(.56,.087),(.48,.113),(.4,.133),(.32,.157),(.285,.213),(.245,.273),(.228,.32),(.178,.333),(.165,.427)],
  'twelve':[(.208,.152),(.288,.152),(.29,.175),(.502,.178),(.517,.225),(.765,.243),(.772,.39),(.815,.394),(.84,.795),(.6,.825),(.26,.85),(.245,.842),(.166,.4),(.2,.395)],
  'waritunic':[(.055,.095),(.938,.099),(.926,.25),(.935,.42),(.923,.6),(.935,.755),(.932,.95),(.5,.925),(.048,.917),(.056,.755),(.059,.59),(.06,.42),(.064,.25)],
  'lintel':[(.059,.034),(.188,.032),(.375,.031),(.623,.034),(.644,.025),(.775,.028),(.954,.033),(.960,.112),(.970,.119),(.975,.223),(.973,.354),(.965,.438),(.968,.503),(.960,.596),(.955,.689),(.940,.773),(.935,.866),(.921,.965),(.800,.969),(.700,.978),(.500,.982),(.250,.978),(.075,.969),(.050,.963),(.040,.866),(.033,.745),(.030,.596),(.028,.447),(.030,.307),(.037,.186),(.048,.102)]}
AWAY={'checkerboard':[[(.48,.862),(.54,.862),(.54,1),(.48,1)]],'greenstone':[[(.36,.806),(.44,.806),(.472,.83),(.5,.9),(.5,1),(.36,1)]]}
KEEP={'quipu':4}
BYCOLOUR={'ruler':lambda r,g,b:np.maximum(r,g)>34}
# Feathers before a dark ground: what is green or bright belongs to them.
FEATHERS={'headdress'}
# Red cushions that hold a mask go by their colour.
CUSHIONS={'pakal'}
# A photograph in bluish light gets the colour of the stone back.
LIGHT={'sunstone':(1.13,1,.83)}

def rows():
    for line in open(os.path.join(tools.ROOT,f'data/country-museum-{NAME}.txt'),encoding='utf-8'):
        if line.strip() and line[0]!='#':yield [part.strip() for part in line.split('|')]

def commons(folder,name,file):
    """The picture, at most 1920 pixels wide. Commons refuses those who ask fast, so wait and run again."""
    path=os.path.join(folder,name+'.jpg')
    if not os.path.exists(path):
        ask=urllib.parse.urlencode({'action':'query','format':'json','formatversion':2,'titles':'File:'+file,'prop':'imageinfo','iiprop':'url','iiurlwidth':1920})
        about=json.loads(tools.curl('https://commons.wikimedia.org/w/api.php?'+ask))['query']['pages'][0]['imageinfo'][0]
        time.sleep(5);tools.curl(about.get('thumburl') or about['url'],'-o',path);time.sleep(5)
    return Image.open(path).convert('RGB')

def feathers(folder,name,picture):
    solid=np.asarray(Image.open(os.path.join(folder,'cut',name+'.png')).convert('RGBA').getchannel('A').resize(picture.size)).astype(float)
    r,g,b=np.asarray(picture).astype(float).transpose(2,0,1)
    green=ndimage.gaussian_filter(np.clip((g-r-3)*16,0,255),.7)
    near=ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(green>80,40),iterations=16)[40:-40,40:-40])
    parts,n=ndimage.label(near|(solid>70))
    best=1+np.argmax(ndimage.sum(near,parts,range(1,n+1)))
    mask=Image.fromarray(np.where(parts==best,np.where(near,255,solid),0).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))
    picture=picture.copy();picture.putalpha(mask)
    return picture.crop(mask.point(lambda v:255*(v>40)).getbbox())

def main(folder,chosen):
    for table,more in ((tools.OUTLINE,OUTLINE),(tools.AWAY,AWAY),(tools.KEEP,KEEP),(tools.BYCOLOUR,BYCOLOUR)):table.clear();table.update(more)
    os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(tools.ROOT,f'src/countries/{NAME}/pictures.json')
    os.makedirs(os.path.dirname(table),exist_ok=True)
    done=json.load(open(table,encoding='utf-8')) if os.path.exists(table) else {}
    for name,source,how,*credit in rows():
        if chosen and name not in chosen:continue
        if source.isdigit():(picture,file),credit=tools.photograph(folder,name,source,0),['The Metropolitan Museum of Art','CC0 1.0']
        else:picture,file=commons(folder,name,source),source
        if name in LIGHT:picture=Image.fromarray((np.asarray(picture)*np.array(LIGHT[name])).clip(0,255).astype('uint8'))
        how,*box=how.split()
        if how=='cut':picture=(feathers if name in FEATHERS else tools.cut)(folder,name,picture)
        elif box:
            l,t,r,b=map(float,box);w,h=picture.size
            picture=picture.crop((round(l*w),round(t*h),round(r*w),round(b*h)))
        if not picture:continue
        if name in CUSHIONS:
            r,g,b,a=np.asarray(picture).astype(int).transpose(2,0,1)
            red=ndimage.binary_dilation(ndimage.binary_opening((r>g*1.55)&(a>0),iterations=2),iterations=4)
            picture.putalpha(Image.fromarray(np.where(red,0,a).astype('uint8')).filter(ImageFilter.GaussianBlur(1)))
        for size,path,options in (((760,540),f'{name}.webp',{'quality':78,'method':6}),((1300,1100),f'large/{name}.avif',{'quality':56,'speed':5})):
            small=picture.copy();small.thumbnail(size,Image.LANCZOS);small.save(f'{OUT}/{path}',**options)
            if '/' not in path:done[name]=[*small.size,file,*credit,*(['cut'] if how!='frame' else [])]
        print(name,picture.size,file)
    with open(table,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
