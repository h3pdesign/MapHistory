#!/usr/bin/env python3
"""Artists, works of art and musicians of the sections Art and Music.

python3 scripts/art.py FOLDER          needs Pillow and OpenCV before version 5

Reads the text files of data/art, see docs/art-and-music.md. Asks Wikidata for pictures, museums and the pages at
Google Arts & Culture, and Wikimedia Commons for author and licence. Keeps only pictures in the public domain or
under CC0, CC BY and CC BY-SA. Answers and downloads stay in FOLDER, so a second run needs no network. Writes
public/art/works/ID.webp, up to 1280 pixels, ID-s.webp, up to 800 by 480, public/art/artists/KEY.webp, up to 720,
KEY-s.webp, a square around the face, and public/art/art.json, with the halls of data/art/hang.txt. Works that stand on
plinths need scripts/art_cut.py first. Run scripts/history.py afterwards.
"""
import concurrent.futures,json,math,os,re,sys,unicodedata,urllib.parse
from pathlib import Path
from art_hang import hang
from genealogy import ask_all
from portraits import FREE,commons,fetch,plain,square

ROOT=Path(__file__).resolve().parents[1]
DATA,OUT=ROOT/'data/art',ROOT/'public/art'
KINDS='artist','musician'
PERIODS='antiquity','medieval','renaissance','baroque','enlightenment','romanticism','realism'

def lines(path):
    return [line for line in path.read_text().splitlines() if line and not line.startswith('# ')]
def pair(text):
    en,_,de=text.partition('~')
    return [en,de or en]
def slug(text):
    return re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',text).encode('ascii','ignore').decode().lower()).strip('-')
def moment(text):
    """~1503! is about 1503, and one of the works to see first."""
    return dict(y=int(text.strip('~!')),ca=int(text.startswith('~')),top=int(text.endswith('!')))

def read():
    museums={}
    for line in lines(DATA/'museums.txt'):
        key,item,en,de,town,ort=line.split('|')
        assert key not in museums,key
        museums[key]=dict(q=item,n=[en,de],c=[town,ort])
    people,works,pieces={},[],[]
    for path in sorted(DATA.glob('*.txt')):
        rows=lines(path)
        if path.name in('museums.txt','lives.txt') or rows[0].removeprefix('#kind ') not in KINDS:continue
        kind,period,person=rows[0].removeprefix('#kind '),None,None
        for line in rows[1:]:
            try:
                if line.startswith('#period '):period=line[8:];assert period in PERIODS
                elif line[0]=='@':
                    person,item,en,de,born,died,text,texts,*more=line[1:].split('|')
                    assert person not in people and text and texts
                    people[person]=dict(kind=kind,period=period,q=item,n=[en,de or en],b=pair(born),d=pair(died),t=[text,texts])
                    for option in more:
                        name,value=option.split(':',1)
                        people[person][name]=value.split(',') if name=='listen' else value
                elif line[0]=='*':
                    when,place,en,de,text,texts,*more=line[1:].split('|')
                    assert all([en,de,text,texts])
                    pieces.append(dict(moment(when),by=person,place=place,n=[en,de],t=[text,texts],**({'e':more[0][1:]} if more else {})))
                else:
                    item,when,place,museum,en,de,text,texts,*more=line.split('|')
                    assert all([en,de,text,texts]) and (museum=='street' or museum in museums),museum
                    work=dict(moment(when),id=slug(person.removeprefix('anon-')+' '+en),by=person,q=item,place=place,m=museum,n=[en,de],t=[text,texts])
                    for option in more:
                        if option[0]=='=':work['e']=option[1:]
                        else:name,value=option.split(':',1);work[name]=value
                    works.append(work)
            except (ValueError,AssertionError) as error:sys.exit(f'{path.name}: {line[:80]}: {error}')
    assert len({w['id'] for w in works})==len(works)
    for line in lines(DATA/'lives.txt'):
        key,born,died,teachers,source=line.split('|')
        for name,value in ('from',pair(born)),('to',pair(died)):
            if value[0]:people[key][name]=value
        if source:people[key]['src']=source
        if teachers:people[key]['by']=teachers.split(',')
        assert all(teacher in people for teacher in people[key].get('by',[])),line
    return museums,people,works,pieces

def lighter(picture):
    # Dark paintings can hardly be read as a small tile. Only the preview is lifted, the large picture stays as it is.
    from PIL import ImageStat
    grey=picture.convert('L')
    mean=max(ImageStat.Stat(grey).mean[0],1)
    counts,total,bright=grey.histogram(),0,0
    while total<.95*grey.width*grey.height:total+=counts[bright];bright+=1
    if mean>=80 or bright>205:return picture # light things on a black ground are bright enough
    gamma=max(.6,math.log(80/255)/math.log(mean/255))
    return picture.point([round(255*(v/255)**gamma) for v in range(256)]*3)

def shrink(job):
    from PIL import Image
    path,target,portrait=job
    Image.MAX_IMAGE_PIXELS=None
    picture=Image.open(path).convert('RGB')
    if portrait:
        import cv2
        cascades=[cv2.CascadeClassifier(cv2.data.haarcascades+n) for n in('haarcascade_frontalface_alt2.xml','haarcascade_profileface.xml')]
        square(picture,cascades,portrait if type(portrait) is list else None,288).save(target+'-s.webp',quality=70,method=6)
        picture.thumbnail((720,720),1)
        picture.save(target+'.webp',quality=74,method=6)
    else:
        picture.thumbnail((1280,1280),1)
        picture.save(target+'.webp',quality=74,method=6)
        size=picture.size
        picture.thumbnail((800,480),1)
        lighter(picture).save(target+'-s.webp',quality=66,method=6)
        return size

def main(folder):
    folder=os.path.abspath(folder)
    for part in 'works-1280','faces-960':os.makedirs(os.path.join(folder,part),exist_ok=True)
    museums,people,works,pieces=read()
    items=sorted({x['q'] for group in(museums.values(),people.values(),works) for x in group if x['q'] not in('','-')})
    known={}
    for prop in 'P18','P4701','P10297','P973','P856','P625':
        for r in ask_all(folder,items,'SELECT ?p ?i WHERE{VALUES ?p{IDS} ?p wdt:'+prop+' ?i}'):known.setdefault((r['p'],prop),[]).append(r['i'])
    def first(item,prop):return sorted(known.get((item,prop),[]))[:1]
    from PIL import Image
    licences,jobs,own={},[],set()
    for name,group,width,size in ('works',works,1280,'works-1280'),('artists',people.values(),960,'faces-960'):
        keys=dict(zip(map(id,group),people if name=='artists' else [w['id'] for w in works]))
        def files(x):return [x['file']] if 'file' in x else sorted(urllib.parse.unquote(i.split('FilePath/')[1]) for i in known.get((x['q'],'P18'),[]))
        for x in group:x['files']=[] if 'own' in x else files(x)
        found=commons(os.path.join(folder,size),sorted({f for x in group for f in x['files']}),width)
        for x in group:
            if 'own' in x:
                # Downloaded by hand from the open collection of a museum, whose page is named. The pictures in public/art stay.
                with Image.open(OUT/name/(keys[id(x)]+'.webp')) as picture:x['s']=picture.size
                x['url']=x.pop('own');x['p']=[x['url'],people[x['by']]['n'][0],licences.setdefault(('CC0','http://creativecommons.org/publicdomain/zero/1.0/deed.en'),len(licences))]
                own.add(str(OUT/name/keys[id(x)]))
                x.pop('files');continue
            free=[found[f] for f in x.pop('files') if f in found and FREE.match(found[f]['extmetadata'].get('LicenseShortName',{}).get('value',''))]
            if not free:
                if x['q'] and x.get('file')!='none':print('no picture',name,keys[id(x)],x['n'][0])
                continue
            info=min(free,key=lambda i:i['extmetadata']['LicenseShortName']['value'] not in('Public domain','CC0','No restrictions'))
            jobs.append((x,info,os.path.join(folder,size),str(OUT/name/keys[id(x)]),name=='artists' and ([float(v) for v in x['face'].split()] if 'face' in x else True)))
        (OUT/name).mkdir(parents=True,exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(4) as pool:paths=list(pool.map(lambda j:fetch(j[2],j[1],True),jobs))
    ready=[(j,p) for j,p in zip(jobs,paths) if p or print('no download',j[1]['title'])]
    with concurrent.futures.ProcessPoolExecutor() as pool:sizes=list(pool.map(shrink,[(p,j[3],j[4]) for j,p in ready],chunksize=8))
    for ((x,info,*_),_),size in zip(ready,sizes):
        meta={k:v['value'] for k,v in info['extmetadata'].items()}
        licence=(meta['LicenseShortName'],meta.get('LicenseUrl',''))
        x['p']=[info['title'],plain(meta.get('Artist','')),licences.setdefault(licence,len(licences))]
        if size:x['s']=size
    kept={j[3] for j,_ in ready}|own
    for old in [*(OUT/'works').iterdir(),*(OUT/'artists').iterdir()]:
        if str(old.with_suffix('')).removesuffix('-s') not in kept:old.unlink()
    def google(x,prop,kind):
        # An address found by hand comes first.
        if 'g' in x:x['g']='https://artsandculture.google.com/'+x['g']
        elif found:=first(x['q'],prop):x['g']=f'https://artsandculture.google.com/{kind}/'+found[0]
    for x in works:
        google(x,'P4701','asset/wd')
        # The page of the museum about the work itself, without the pages of encyclopedias.
        own=urllib.parse.urlparse(first(museums[x['m']]['q'],'P856')[0]).netloc.removeprefix('www.') if x['m']!='street' and first(museums[x['m']]['q'],'P856') else '-'
        pages=[u for u in sorted(known.get((x['q'],'P973'),[])) if u.startswith('http') and '.'.join(own.split('.')[-2:]) in u]
        if pages:x.setdefault('url',pages[0])
    for x in people.values():google(x,'P10297','entity')
    for x in museums.values():
        if site:=first(x['q'],'P856'):x['url']=site[0]
        if point:=first(x['q'],'P625'):x['at']=[round(float(v),4) for v in point[0][6:-1].split()]
    for x in [*museums.values(),*people.values(),*works]:
        for name in 'q','file','face':x.pop(name,None)
    for x in [*works,*pieces]:
        for name in 'ca','top':
            if not x[name]:del x[name]
    (OUT/'art.json').write_text(json.dumps(hang(dict(licences=[list(x) for x in licences],museums=museums,people=people,works=works,pieces=pieces)),ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(people),'people,',len(works),'works,',len(pieces),'pieces of music,',len(ready),'pictures,',sum(f.stat().st_size for f in OUT.rglob('*.webp'))//1000000,'MB')

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
