#!/usr/bin/env python3
"""Pictures of the rulers of Europe and of their husbands and wives.

python3 scripts/portraits.py FOLDER [new]    needs Pillow and OpenCV before version 5

Asks Wikidata for the picture of each person and Wikimedia Commons for its licence. Keeps only pictures in the
public domain or under CC0, CC BY and CC BY-SA. Answers and downloads stay in FOLDER, so a second run needs no
network. Writes public/genealogy/portraits/ID.webp, up to 240 by 320 pixels, ID-s.webp, a square around the
face, and public/genealogy/portraits.json:

  licences  [name, address] pairs
  people    by Wikidata id: [title of the file on Commons, author, position of the licence]

data/genealogy/portraits.txt holds choices made by hand, one in each line:
  skip ID            no picture, because it shows somebody or something else
  use ID File.jpg    another file on Commons
  face ID x y size   middle and width of the square, as parts of the width of the picture
With "new" the pictures that are there stay as they are, and only people without one are looked up.
Run it after scripts/genealogy.py.
"""
import collections,concurrent.futures,hashlib,html,json,os,re,subprocess,sys,time,urllib.parse
from genealogy import ROOT,ask_all

FREE=re.compile(r'(Public domain|CC0|No restrictions|CC BY(-SA)? [\d.]+( \w\w)?)$')
PICTURES='SELECT ?p ?i WHERE{VALUES ?p{IDS} ?p wdt:P18 ?i}'

def choices():
    skip,use,face=set(),{},{}
    for line in open(os.path.join(ROOT,'data/genealogy/portraits.txt')):
        line=line.split('#')[0].strip()
        if not line:continue
        kind,person,*rest=line.split(None,2)
        if kind=='skip':skip.add(person)
        elif kind=='use':use[person]=rest[0]
        else:face[person]=[float(x) for x in rest[0].split()]
    return skip,use,face

def commons(folder,names,width=330):
    """Licence, author and address of each file, by the name that was asked for. A folder holds one width."""
    found={}
    for k in range(0,len(names),50):
        part=names[k:k+50]
        path=os.path.join(folder,'c'+hashlib.md5('|'.join(part).encode()).hexdigest())
        if not os.path.exists(path):
            args=['curl','-s','-m','60','-A','data-build/1.0','https://commons.wikimedia.org/w/api.php']
            for a in('action=query','prop=imageinfo','iiprop=extmetadata|url|mime|size',f'iiurlwidth={width}','iiextmetadatalanguage=en',
                'iiextmetadatafilter=LicenseShortName|LicenseUrl|Artist','format=json','redirects=1','titles='+'|'.join('File:'+n for n in part)):
                args+=['--data-urlencode',a]
            for turn in range(6):
                try:answer=json.loads(subprocess.run(args,capture_output=True,text=True).stdout)['query'];break
                except (ValueError,KeyError):time.sleep(5*turn+3)
            with open(path,'w') as f:json.dump(answer,f)
        with open(path) as f:answer=json.load(f)
        steps={x['from']:x['to'] for x in answer.get('normalized',[])+answer.get('redirects',[])}
        pages={p['title']:p for p in answer['pages'].values() if 'imageinfo' in p}
        for name in part:
            title='File:'+name
            while title in steps:title=steps[title]
            if title in pages:found[name]=dict(pages[title]['imageinfo'][0],title=title[5:])
    return found

def plain(text):
    text=re.sub(r'<(style|script).*?</\1>|<div style="display: ?none.*?</div>','',text,flags=re.S)
    text=html.unescape(re.sub(r'<[^>]+>',' ',text))
    text=re.sub(r'\s+',' ',text).strip(' .;,')
    if re.match(r'(unknown|unidentified|anonym)',text,re.I):return ''
    return text if len(text)<=90 else text[:88].rsplit(' ',1)[0]+' …'

def fetch(folder,info,whole=False):
    path=os.path.join(folder,'i'+hashlib.md5(info['title'].encode()).hexdigest())
    if not os.path.exists(path):
        # Commons asks scripts to load scaled pictures. Small ones have none at 330 pixels, but at 250.
        address=info['thumburl'].split('?')[0]
        addresses=[address]
        if '/thumb/' not in address:
            def scaled(width):return address.replace('//upload.','//thumb.').replace('/commons/','/commons/thumb/')+'/%dpx-'%width+address.rsplit('/',1)[1]
            # whole takes the file itself instead, which is then a small one. Where Commons refuses it, one of its usual sizes.
            addresses=[address,scaled(960),scaled(500),scaled(330),scaled(250)] if whole else [scaled(250)]
        for address in addresses:
            for turn in range(3):
                done=subprocess.run(['curl','-s','-m','60','-A','data-build/1.0','-o',path+'.part','-w','%{http_code}',address],capture_output=True,text=True).stdout
                if done=='200':os.replace(path+'.part',path);return path
                if done in('400','404'):break
                time.sleep(4*turn+2)
        return None
    return path

def scan(path,info):
    """The picture of fetch in colour. Commons also enlarges small files, which would only add bytes."""
    from PIL import Image
    Image.MAX_IMAGE_PIXELS=None
    picture=Image.open(path).convert('RGBA')
    picture=Image.alpha_composite(Image.new('RGBA',picture.size,'white'),picture).convert('RGB')
    if info['mime']!='image/svg+xml' and picture.width>info['width']:picture=picture.resize((info['width'],info['height']),1)
    return picture

def square(picture,cascades,given,side=80):
    """The square around the largest upright face, otherwise the upper middle."""
    import cv2,numpy
    w,h=picture.size
    if given:x,y,size=[v*w for v in given]
    else:
        grey=cv2.equalizeHist(cv2.cvtColor(numpy.array(picture),cv2.COLOR_RGB2GRAY))
        found=[]
        for cascade in cascades:
            found=[f for f in cascade.detectMultiScale(grey,1.06,6,minSize=(w//12,w//12)) if f[1]+f[3]/2<h*.62]
            if len(found):break
        if len(found):
            a,b,s,_=max(found,key=lambda f:f[2])
            x,y,size=a+s/2,b+s*.52,s*1.75
        else:size=min(w,h)*.8;x,y=w/2,min(h/2,size/2+h*.04)
    size=min(size,w,h)
    left=min(max(0,x-size/2),w-size);top=min(max(0,y-size/2),h-size)
    return picture.crop((left,top,left+size,top+size)).resize((side,side),1)

def save(job):
    import cv2
    from PIL import Image
    path,target,given=job
    cascades=[cv2.CascadeClassifier(cv2.data.haarcascades+n) for n in('haarcascade_frontalface_alt2.xml','haarcascade_profileface.xml')]
    picture=Image.open(path).convert('RGB')
    square(picture,cascades,given).save(target+'-s.webp',quality=60,method=6)
    picture.thumbnail((240,320),1)
    picture.save(target+'.webp',quality=55,method=6)

def main(folder,only_new=False):
    skip,use,face=choices()
    with open(os.path.join(ROOT,'public/genealogy/genealogy.json')) as f:data=json.load(f)
    people=data['people']
    rulers={r[0] for t in data['thrones'] for r in t['rulers']}
    wanted=rulers|{o[0] for r in rulers for o in people[r].get('o',[]) if len(o)>1}
    old={'licences':[],'people':{}}
    if only_new:
        with open(os.path.join(ROOT,'public/genealogy/portraits.json')) as f:old=json.load(f)
        old['people']={i:v for i,v in old['people'].items() if i in wanted and i not in skip}
        wanted-=set(old['people'])
    found=collections.defaultdict(list)
    for r in ask_all(folder,sorted(wanted),PICTURES):
        if 'FilePath/' in r['i']:found[r['p']].append(urllib.parse.unquote(r['i'].split('FilePath/')[1]))
    for person,name in use.items():
        if person in wanted or not only_new:found[person]=[name]
    known=commons(folder,sorted({n for names in found.values() for n in names}))
    chosen={}
    for person in sorted(found,key=lambda i:int(i[1:])):
        if person in skip:continue
        # Of several pictures the first in the public domain, otherwise the first with a free licence.
        free=[known[n] for n in sorted(found[person]) if n in known and known[n]['mime'] in('image/jpeg','image/png','image/tiff','image/webp')
            and FREE.match(known[n]['extmetadata'].get('LicenseShortName',{}).get('value',''))]
        if free:chosen[person]=min(free,key=lambda i:i['extmetadata']['LicenseShortName']['value'] not in('Public domain','CC0','No restrictions'))
    with concurrent.futures.ThreadPoolExecutor(6) as pool:paths=dict(zip(chosen,pool.map(lambda i:fetch(folder,i),chosen.values())))
    out=os.path.join(ROOT,'public/genealogy/portraits')
    os.makedirs(out,exist_ok=True)
    for name in os.listdir(out):
        if re.sub(r'(-s)?\.webp$','',name) not in old['people']:os.remove(os.path.join(out,name))
    with concurrent.futures.ProcessPoolExecutor() as pool:list(pool.map(save,[(paths[p],os.path.join(out,p),face.get(p)) for p in chosen if paths[p]],chunksize=20))
    licences={tuple(x):i for i,x in enumerate(old['licences'])}
    result=dict(old['people'])
    for person,info in chosen.items():
        if not paths[person]:print('no download',person,info['title']);continue
        meta={k:v['value'] for k,v in info['extmetadata'].items()}
        licence=(meta['LicenseShortName'],meta.get('LicenseUrl',''))
        result[person]=[info['title'],plain(meta.get('Artist','')),licences.setdefault(licence,len(licences))]
    with open(os.path.join(ROOT,'public/genealogy/portraits.json'),'w') as f:
        json.dump(dict(licences=[list(x) for x in licences],people={i:result[i] for i in sorted(result,key=lambda i:int(i[1:]))}),f,ensure_ascii=False,separators=(',',':'))
    print(len(wanted),'wanted,',len(found),'with a picture,',len(result),'kept,',collections.Counter(licences and list(licences)[r[2]][0] for r in result.values()))

if __name__=='__main__':
    if len(sys.argv)<2 or sys.argv[2:] not in([],['new']):sys.exit(__doc__)
    main(sys.argv[1],len(sys.argv)>2)
