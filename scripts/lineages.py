#!/usr/bin/env python3
"""Rulers who succeeded each other in an office, with their families: the shoguns, the emperors of Rome.

python3 scripts/lineages.py FOLDER [NAME ...]          needs Pillow and OpenCV before version 5

Reads data/lineages/NAME.txt, all of them unless names are given, and checks keys, dates and the titles of events.
Asks Wikimedia Commons for author and licence of the pictures and stops at one that is not in the public domain or
under CC0, CC BY and CC BY-SA. Answers and downloads stay in FOLDER, so a second run needs no network. Writes
public/lineages/NAME.json, public/lineages/NAME/KEY.webp, up to 480 pixels, and KEY-s.webp, a square around the face.

A file starts with area, title, lead and office, then come groups and people. Texts are English | German:

  # a comment
  office: shogun | Shogun | Shogun
  == kamakura | Shogunate of Kamakura | Shōgunat von Kamakura | #2f5b9c
  text: ...                                        of the group. A group "-" holds relatives who never ruled
  [yoritomo] English name | German name | name in the own script
  term: shogun 1192-08-21 to 1199-02-09            as often as needed, like partner, fact, source and event
  born: ~1147-05-09 | place | Ort                  ~ is about, years before Christ have a minus
  father: KEY    mother: KEY    adopted: KEY    partner: KEY
  text: ...
  fact: label | Bezeichnung | value | Wert
  source: label | https://...
  picture: File on Commons.jpg | caption | Bildunterschrift
  credit: ...                                      author, where Commons doesn't name one
  face: x y size                                   middle and width of the square, as parts of the width
  nopicture: ...                                   what is known about missing pictures
  event: 1192 Exact English title
  wd: Q188463                                      Wikidata id, passed through
"""
import concurrent.futures,json,re,shutil,sys
from pathlib import Path
from portraits import FREE,commons,fetch,plain,square

ROOT=Path(__file__).resolve().parents[1]
DATA,OUT=ROOT/'data/lineages',ROOT/'public/lineages'
NOBODY=re.compile(r'^own work$|不明|不詳|creates a file|ファイル作成',re.I) # stands on Commons where an author should
DATE=re.compile(r'~?-?\d{1,4}(-\d\d){0,2}$')

def year(date):
    return int(re.match(r'-?\d+',date.lstrip('~'))[0])
def date(text):
    assert DATE.match(text),'no date: '+text
    return text
def pair(text,size=2):
    parts=[p.strip() for p in text.split('|')]
    assert len(parts)==size and all(parts),f'{size} parts expected: {text}'
    return parts

def read(path):
    data=dict(area='',title=[],lead=[],offices={},groups=[],people=[])
    part=data
    for number,line in enumerate(path.read_text().splitlines(),1):
        if not line.strip() or line[0]=='#':continue
        try:
            if line.startswith('== '):
                key,en,de,color=pair(line[3:],4)
                part=dict(id=key,name=[en,de],color=color)
                data['groups'].append(part)
            elif line[0]=='[':
                key,names=re.match(r'\[([a-z0-9]+)\] (.+)',line).groups()
                en,de,*native=[n.strip() for n in names.split('|')]
                part=dict(key=key,name=[en,de],group=data['groups'][-1]['id'])
                if native:part['native']=native[0]
                data['people'].append(part)
            else:
                kind,value=re.match(r'(\w+): (.+)',line).groups()
                value=value.strip()
                if part is data:
                    if kind=='area':data['area']=value
                    elif kind=='office':
                        key,*names=pair(value,3)
                        data['offices'][key]=names
                    else:
                        assert kind in('title','lead'),kind
                        data[kind]=pair(value)
                elif kind=='text':part['text']=pair(value)
                else:
                    assert 'key' in part,kind+' does not belong to a group'
                    if kind=='term':
                        office,first,last=re.match(r'(\w+) (\S+) to (\S+)$',value).groups()
                        assert office in data['offices'],office
                        assert year(first)<=year(last),value
                        part.setdefault('terms',[]).append([office,date(first),date(last)])
                    elif kind in('born','died'):
                        when,*place=[p.strip() for p in value.split('|')]
                        assert len(place) in(0,2),value
                        part[kind]=[date(when),*place]
                    elif kind in('father','mother','adopted','wd'):part[kind]=value
                    elif kind=='partner':part.setdefault('partners',[]).append(value)
                    elif kind=='fact':part.setdefault('facts',[]).append(pair(value,4))
                    elif kind=='source':part.setdefault('sources',[]).append(pair(value))
                    elif kind=='event':
                        when,title=value.split(' ',1)
                        part.setdefault('events',[]).append([int(when),title])
                    elif kind=='picture':
                        name,*caption=pair(value,3)
                        part['picture']=dict(file=name,caption=caption)
                    elif kind=='face':part['face']=[float(x) for x in value.split()]
                    elif kind=='credit':part['picture']['author']=value
                    elif kind=='nopicture':part['nopicture']=pair(value)
                    else:raise AssertionError('unknown line '+kind)
        except Exception as error:sys.exit(f'{path.name}:{number}: {error!r}')
    return data

def archive():
    folder=ROOT/'public/history'
    pages=json.loads((folder/'manifest.json').read_text())['pages']
    return {(row[0],row[9]):row[10] for i in range(len(pages)) for row in json.loads((folder/f'index-{i}.json').read_text())}

def problems(data,events):
    people={p['key']:p for p in data['people']}
    if len(people)<len(data['people']):yield 'a key stands twice'
    for key,p in people.items():
        for who in [p.get(k) for k in('father','mother','adopted')]+p.get('partners',[]):
            if who and who not in people:yield f'{key}: nobody has the key {who}'
        born,died=[year(p[k][0]) if k in p else None for k in('born','died')]
        if born is not None and died is not None and not 0<=died-born<=110:yield f'{key}: life {born} to {died}'
        for office,first,last in p.get('terms',[]):
            if born is not None and year(first)<born or died is not None and year(last)>died:yield f'{key}: term {first} to {last} outside the life'
        for kind,youngest in('father',12),('mother',11):
            parent=people.get(p.get(kind))
            if born is None or not parent:continue
            if 'born' in parent and not youngest<=born-year(parent['born'][0])<=75:yield f'{key}: age of the {kind}'
            if 'died' in parent and born>year(parent['died'][0])+(kind=='father'):yield f'{key}: born after the death of the {kind}'
        for event in p.get('events',[]):
            if tuple(event) not in events:yield f'{key}: no event {event[0]} {event[1]}'
        if p['group']!='-' and not('text' in p and ('sources' in p or 'wd' in p) and ('picture' in p or 'nopicture' in p)):yield f'{key}: text, source or picture is missing'
        seen,line=set(),[key]
        while line:
            who=line.pop()
            if who in seen or who not in people:continue
            seen.add(who)
            above=[people[who][k] for k in('father','mother') if k in people[who]]
            if key in above:yield f'{key}: descends from itself'
            line+=above

def save(job):
    import cv2
    from PIL import Image
    path,target,face=job
    cascades=[cv2.CascadeClassifier(cv2.data.haarcascades+n) for n in('haarcascade_frontalface_alt2.xml','haarcascade_profileface.xml')]
    with Image.open(path) as picture:
        picture=picture.convert('RGBA')
        ground=Image.new('RGBA',picture.size,'white')
        picture=Image.alpha_composite(ground,picture).convert('RGB')
    square(picture,cascades,face,220).save(target+'-s.webp',quality=70,method=6)
    picture.thumbnail((480,480),1)
    picture.save(target+'.webp',quality=70,method=6)

def pictures(folder,wanted,out):
    """wanted is {key: (file on Commons, face or None)}. Writes the pictures and gives {key: author, licence, address}."""
    known=commons(str(folder),sorted({name for name,_ in wanted.values()}),960)
    found,bad={},[]
    for key,(name,_) in wanted.items():
        info=known.get(name)
        meta={k:v['value'] for k,v in info['extmetadata'].items()} if info else {}
        if not FREE.match(meta.get('LicenseShortName','')):bad.append(f"{key}: {name}: {meta.get('LicenseShortName','not found')}")
        else:
            author=plain(meta.get('Artist',''))
            found[key]=dict(author='' if NOBODY.search(author) else author,licence=meta['LicenseShortName'],url=info['descriptionurl'])
    if bad:sys.exit('\n'.join(bad))
    with concurrent.futures.ThreadPoolExecutor(4) as pool:paths=dict(zip(wanted,pool.map(lambda w:fetch(str(folder),known[w[0]],True),wanted.values())))
    if None in paths.values():sys.exit('no download: '+', '.join(k for k,p in paths.items() if not p))
    shutil.rmtree(out,ignore_errors=True)
    out.mkdir(parents=True)
    with concurrent.futures.ProcessPoolExecutor() as pool:list(pool.map(save,[(paths[k],str(out/k),face) for k,(_,face) in wanted.items()]))
    return found

def main(folder,names):
    folder=Path(folder)
    folder.mkdir(parents=True,exist_ok=True)
    events=archive()
    for name in names or sorted(p.stem for p in DATA.glob('*.txt')):
        data=read(DATA/(name+'.txt'))
        wrong=list(problems(data,events))
        if wrong:sys.exit(name+':\n'+'\n'.join(wrong))
        people={p['key']:p for p in data['people']}
        for p in data['people']:
            for event in p.get('events',[]):event.append(events[tuple(event)])
        for p in data['people']: # a marriage may stand with one of the two
            for who in p.get('partners',[]):
                other=people[who].setdefault('partners',[])
                if p['key'] not in other:other.append(p['key'])
        found=pictures(folder,{p['key']:(p['picture'].pop('file'),p.pop('face',None)) for p in data['people'] if 'picture' in p},OUT/name)
        for key,credit in found.items():people[key]['picture']=dict(credit,**people[key]['picture'])
        nameless=[key for key in found if people[key]['picture']['licence'].startswith('CC BY') and not people[key]['picture']['author']]
        if nameless:sys.exit('the licence asks for the author, add a line credit: '+', '.join(nameless))
        (OUT/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
        print(name,len(people),'people,',len(found),'pictures,',sum(f.stat().st_size for f in (OUT/name).iterdir())//1000,'KB')

if __name__=='__main__':
    if len(sys.argv)<2:sys.exit(__doc__)
    main(sys.argv[1],sys.argv[2:])
