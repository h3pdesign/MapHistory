#!/usr/bin/env python3
"""Pictures of the museum of writing and books (src/countries/writing).

python3 scripts/writing_pictures.py FOLDER [NAME ...]     needs Pillow with AVIF, numpy and scipy

Reads data/country-museum-writing.txt and takes only free pictures: from Wikimedia Commons, and from the Metropolitan Museum of Art what it marks as
public domain. Downloads stay in FOLDER. A thing to cut needs FOLDER/cut/NAME.png, what the npm package @imgly/background-removal-node makes of
FOLDER/NAME.jpg, or an outline in OUTLINE (points as parts of width and height). Look at every result.
Writes public/countries/writing and src/countries/writing/pictures.json.
"""
import html,json,math,os,re,subprocess,sys,time,urllib.parse
from PIL import Image,ImageFilter
import egypt_cut
from egypt_cut import ROOT,cut,curl

NAME='writing'
OUT=os.path.join(ROOT,'public/countries',NAME)
OUTLINE={'ivory':[(.103,.113),(.47,.107),(.5,.104),(.888,.106),(.882,.2),(.897,.42),(.898,.94),(.5,.945),(.115,.94),(.12,.6),(.108,.45),(.11,.28),(.1,.2)],
  'phaistos':[(.524+.416*math.cos(a*math.pi/36),.49+.418*math.sin(a*math.pi/36)) for a in range(72)]}
AWAY={'bamboo':[[(.405,0),(.897,.374),(1,.2),(1,0)]],'ivory':[[(.48,0),(.504,0),(.506,.5),(.509,.75),(.512,1),(.488,1),(.487,.5)]],'bulla':[[(0,.724),(1,.724),(1,1),(0,1)]],
  'flood':[[(.908,.11),(.96,.11),(.96,.185),(.885,.185),(.888,.15)],[(.845,.865),(.91,.83),(.91,.885),(.85,.885)],[(.365,.872),(.41,.885),(.41,.92),(.365,.92)]]}
# The red stone before a dark wall.
egypt_cut.BYCOLOUR={'sphinx':lambda r,g,b:(r>62)&(r>1.22*b)&(r>1.1*g)}
# Dark things on a pale ground, freed by brightness.
PALE={'vindolanda':150}
# What Commons says at too great length or wrongly.
AUTHOR={'sequoyah':'Lehman and Duval, after Charles Bird King','encyclopedie':'','hunmin':'','bible42':'Johannes Gutenberg, scan by Jossi','relation':'Heidelberg University Library','lindisfarne':'Eadfrith of Lindisfarne'}
# Things of several pieces.
KEEP={'tokens':30,'letter':3,'ivory':2,'vindolanda':5,'lineara':4,'indus':2,'odyssey':4,'quipu':1}
WHOLE=['vindolanda','tokens','barley','letter','envelope','school','flood','rosetta','mesha','apprentice','oracle','phaistos','lineara','pylos','indus','rongorongo','penbox','writingbox','psalms','odyssey']
egypt_cut.OUTLINE,egypt_cut.AWAY,egypt_cut.KEEP,egypt_cut.WHOLE=OUTLINE,AWAY,KEEP,WHOLE

def rows():
    kind=''
    for line in open(os.path.join(ROOT,f'data/country-museum-{NAME}.txt'),encoding='utf-8'):
        line=line.strip()
        if not line or line[0]=='#':continue
        if line[0]=='[':kind=line[1:-1];continue
        name,source,*crop=[part.strip() for part in line.split('|')]
        yield kind,name,source,[float(v) for v in crop[0].split()] if crop else None

def commons(files):
    """Address, author and licence of up to fifty files in one question."""
    out={}
    for i in range(0,len(files),50):
        for t in range(6):
            found=json.loads(subprocess.run(['curl','-s','-A','data-build/1.0','https://commons.wikimedia.org/w/api.php','--data-urlencode','titles='+'|'.join('File:'+f for f in files[i:i+50]),
                '--data','action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1920&iiextmetadatafilter=LicenseShortName|Artist'],capture_output=True,text=True).stdout or '{}')
            if 'query' in found:break
            time.sleep(4*t+3)
        for page in found['query']['pages'].values():
            if 'imageinfo' not in page:sys.exit('Not on Commons: '+page['title'])
            info=page['imageinfo'][0];about=info['extmetadata']
            out[page['title'][5:]]=(info.get('thumburl') or info['url'],html.unescape(re.sub('<[^>]+>','',about.get('Artist',{}).get('value',''))).strip().split('\n')[0][:90],about['LicenseShortName']['value'])
    return out

def load(address,path):
    """Commons lets scripts load only a few full pictures a minute. Its scaled ones come from another host without delay."""
    places=[address]
    if 'upload.wikimedia.org' in address:
        whole=address.split('?')[0].replace('/thumb/','/')
        if '/thumb/' in address:whole=whole.rsplit('/',1)[0]
        name=whole.rsplit('/',1)[1]
        places=[whole.replace('//upload.','//thumb.').replace('/commons/','/commons/thumb/')+f'/{w}px-{name}' for w in(1920,1280,960,500)]+[whole]
    for t in range(3):
        for place in places:
            code=subprocess.run(['curl','-sL','-m','60','-A','data-build/1.0','-o',path,'-w','%{http_code}',place],capture_output=True,text=True).stdout
            if code=='200':return
        time.sleep(8)
    sys.exit(f'{address}: {code}')

def main(folder,chosen):
    os.makedirs(folder+'/cut',exist_ok=True);os.makedirs(OUT+'/large',exist_ok=True)
    table=os.path.join(ROOT,f'src/countries/{NAME}/pictures.json')
    done=json.load(open(table)) if os.path.exists(table) else {}
    every=list(rows());wanted=[r for r in every if not chosen or r[1] in chosen]
    asked=os.path.join(folder,'commons.json')
    known=json.load(open(asked)) if os.path.exists(asked) else {}
    missing=[r[2] for r in wanted if not r[2].startswith('met:') and r[2] not in known]
    if missing:known.update(commons(missing));json.dump(known,open(asked,'w'))
    for kind,name,source,crop in wanted:
        if source.startswith('met:'):
            number,_,at=source[4:].partition('/')
            record=os.path.join(folder,number+'.json')
            if not os.path.exists(record):open(record,'wb').write(curl('https://collectionapi.metmuseum.org/public/collection/v1/objects/'+number))
            about=json.load(open(record,encoding='utf-8'))
            if not about['isPublicDomain']:sys.exit(f'{name}: {number} is not free')
            address=[about['primaryImage'],*about['additionalImages']][int(at or 1)-1]
            file,author,licence=address.rsplit('/',1)[1],'The Metropolitan Museum of Art','CC0 1.0'
        else:
            address,author,licence=known[source];file=source
            if not re.match(r'(Public domain|CC0|CC BY(-SA)? [\d.]+|CC BY(-SA)?)',licence) or 'NC' in licence:sys.exit(f'{name}: {licence}')
            author=AUTHOR.get(name,'' if re.match('unknown',author,re.I) else author)
        kept=os.path.join(folder,name+('.png' if kind=='clear' else '.jpg'))
        if not os.path.exists(kept):
            load(address,kept+'.part')
            picture=Image.open(kept+'.part').convert('RGBA' if kind=='clear' else 'RGB');picture.thumbnail((1920,1920),Image.LANCZOS)
            if crop:w,h=picture.size;picture=picture.crop((round(crop[0]*w),round(crop[1]*h),round(crop[2]*w),round(crop[3]*h)))
            picture.save(kept,quality=94);os.remove(kept+'.part')
        picture=Image.open(kept)
        if name in PALE:
            free=picture.copy();free.putalpha(picture.convert('L').filter(ImageFilter.MedianFilter(7)).point(lambda v:255*(v<PALE[name])));free.save(f'{folder}/cut/{name}.png')
        if kind=='cut':
            picture=cut(folder,name,picture.convert('RGB'))
            if not picture:continue
        elif kind=='clear':picture=picture.crop(picture.getchannel('A').point(lambda v:255*(v>40)).getbbox())
        small,large=picture.copy(),picture.copy()
        small.thumbnail((760,540) if kind=='work' else (560,520),Image.LANCZOS);large.thumbnail((1400,1100),Image.LANCZOS)
        small.save(f'{OUT}/{name}.webp',quality=76,method=6)
        # A small picture needs no large one, see isSmall in src/countries/page.js. Things without background always have one.
        if kind!='work' or small.width>460 or small.height>560:large.save(f'{OUT}/large/{name}.avif',quality=54)
        done[name]=[*small.size,file,author,licence]+(['cut'] if kind!='work' else [])
        print(name,small.size,licence,author)
    os.makedirs(os.path.dirname(table),exist_ok=True)
    with open(table,'w',encoding='utf-8') as out:
        out.write('{\n'+',\n'.join(f'  {json.dumps(name)}: {json.dumps(done[name],ensure_ascii=False)}' for _,name,_,_ in every if name in done)+'\n}\n')
if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
