#!/usr/bin/env python3
"""Pictures of the museum of myths and gods (src/countries/myths).

python3 scripts/myths_cut.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Reads data/country-museum-myths.txt and works as scripts/egypt_cut.py does, which it uses: objects of the Metropolitan Museum of Art come by their number,
all others from Wikimedia Commons, and only if they are free. Downloads stay in FOLDER, and FOLDER/cut holds what frees an object from its background.
Writes public/countries/myths and src/countries/myths/pictures.json.
"""
import html,json,os,re,sys,time,urllib.parse
from PIL import Image
import egypt_cut as shared

ROOT=shared.ROOT
OUT=os.path.join(ROOT,'public/countries/myths')
shared.OUTLINE={'ledberg':[tuple(map(float,p.split(','))) for p in '.47,.118 .485,.128 .525,.123 .545,.14 .56,.165 .575,.205 .595,.24 .62,.28 .638,.31 .648,.34 .662,.385 .668,.42 .668,.48 .664,.52 .65,.545 .645,.575 .65,.62 .65,.66 .655,.695 .67,.73 .69,.77 .705,.81 .71,.85 .725,.875 .735,.91 .73,.935 .66,.945 .55,.945 .45,.935 .37,.92 .32,.89 .325,.865 .345,.835 .35,.81 .355,.77 .365,.73 .37,.69 .378,.64 .38,.58 .378,.52 .383,.45 .384,.39 .38,.35 .37,.32 .36,.28 .352,.25 .347,.225 .35,.195 .375,.175 .41,.15 .44,.13'.split()]}
shared.BYCOLOUR={'amduat':lambda r,g,b:r-b>18}
shared.WHOLE=[]
shared.AWAY={'circe':[[(.25,.9),(.28,.91),(.35,.919),(.48,.922),(.62,.918),(.69,.91),(.72,.9),(.72,1),(.25,1)]],
  'apollo':[[(.19,.79),(.3,.79),(.33,.815),(.42,.828),(.52,.83),(.62,.822),(.695,.805),(.7,.79),(.8,.79),(.8,1),(.19,1)]],
  'osiris':[[(.3,.77),(.403,.77),(.404,.8003),(.593,.8003),(.593,.77),(.7,.77),(.7,1),(.3,1)]]}
shared.KEEP={'scarab':3}

def rows():
    for line in open(os.path.join(ROOT,'data/country-museum-myths.txt'),encoding='utf-8'):
        if line.strip() and line[0]!='#':yield [part.strip() for part in line.split('|')]

def commons(folder,files):
    """Address, author and licence of the files, asked for together and kept in FOLDER/commons.json."""
    kept=os.path.join(folder,'commons.json')
    known=json.load(open(kept,encoding='utf-8')) if os.path.exists(kept) else {}
    wanted=[f for f in files if f not in known]
    if wanted:
        ask='https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1920&iiextmetadatafilter=LicenseShortName|Artist&titles='
        pages=json.loads(shared.curl(ask+urllib.parse.quote('|'.join('File:'+f for f in wanted)),'-A','Orbiseum museum script'))['query']['pages'].values()
        for page in pages:
            about=page['imageinfo'][0];said=about['extmetadata']
            author=' '.join(html.unescape(re.sub('<[^>]+>',' ',said.get('Artist',{}).get('value',''))).split())
            known[page['title'][5:]]=[about.get('thumburl') or about['url'],author,said['LicenseShortName']['value']]
        json.dump(known,open(kept,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    return known

def photograph(folder,name,source,at,known):
    if source.isdigit():
        picture,file=shared.photograph(folder,name,source,at)
        return picture,[file,'The Metropolitan Museum of Art','CC0 1.0']
    address,author,licence=known[source]
    if not re.match(r'(Public domain|CC0|CC BY(-SA)? )',licence):sys.exit(f'{name}: {licence} is not free')
    file=os.path.join(folder,name+'.jpg')
    if not os.path.exists(file):
        shared.curl(address,'-A','Orbiseum museum script','-o',file+'.part')
        picture=Image.open(file+'.part').convert('RGB');picture.thumbnail((1920,1920),Image.LANCZOS);picture.save(file,quality=94);os.remove(file+'.part')
        time.sleep(2)
    return Image.open(file).convert('RGB'),[source,author,licence]

def main(folder,chosen):
    os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(ROOT,'src/countries/myths/pictures.json')
    done=json.load(open(table)) if os.path.exists(table) else {}
    lines=[row for row in rows() if not chosen or row[0] in chosen]
    known=commons(folder,[row[1] for row in lines if not row[1].isdigit()])
    for name,source,at,how in lines:
        picture,credit=photograph(folder,name,source,at,known)
        how,*box=how.split()
        if how=='cut':picture=shared.cut(folder,name,picture)
        else:
            l,t,r,b=map(float,box);w,h=picture.size
            picture=picture.crop((round(l*w),round(t*h),round(r*w),round(b*h)))
        if not picture:continue
        for size,path,options in (((760,540),f'{name}.webp',{'quality':76,'method':6}),((1300,1100),f'large/{name}.avif',{'quality':54,'speed':5})):
            small=picture.copy();small.thumbnail(size,Image.LANCZOS);small.save(f'{OUT}/{path}',**options)
            if '/' not in path:done[name]=[*small.size,*credit,*(['cut'] if how!='frame' else [])]
        print(name,picture.size)
    with open(table,'w',encoding='utf-8') as f:f.write('{\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(done[k],ensure_ascii=False)}' for k in sorted(done))+'\n}\n')

if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
