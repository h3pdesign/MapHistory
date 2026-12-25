#!/usr/bin/env python3
"""Portraits, summaries and main points of the journeys in Discovering the World.

python3 scripts/explorers.py FOLDER          needs Pillow and OpenCV before version 5

Reads two kinds of files. Several files of each kind can stand side by side.

data/explorers*.txt, one block for each journey, with an empty line between blocks:
  ID of the journey|KEY of the picture, or nothing
  Summary in English|Summary in German
  - Point in English|Point in German

data/explorer-portraits*.txt, one line for each picture. One picture can serve several journeys:
  KEY|File name on Wikimedia Commons|What it shows, in English|in German|x y size
The last part is optional. It is the middle and the width of the square around the face, as parts of the width.

Asks Wikimedia Commons for author and licence and keeps only pictures in the public domain or under CC0, CC BY
and CC BY-SA. Answers and downloads stay in FOLDER. Writes public/expeditions/portraits/KEY.webp, up to 240 by 320
pixels, KEY-s.webp, the square, and public/expeditions/explorers.json:
  licences  [name, address] pairs
  pictures  by key: [title of the file on Commons, author, position of the licence, English, German]
  journeys  by ID: [key, summary in English, in German, points in English, in German]
scripts/expeditions.py adds the texts to the SQLite archive, so run it afterwards.
"""
import concurrent.futures,json,os,sys
from pathlib import Path
from portraits import FREE,commons,fetch,plain,save

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/expeditions'

def lines(pattern):
    for path in sorted((ROOT/'data').glob(pattern)):
        for line in path.read_text().splitlines():
            if not line.startswith('#'):yield line.strip()
        yield ''

def journeys():
    found={}
    for block in '\n'.join(lines('explorers*.txt')).split('\n\n'):
        rows=block.strip().splitlines()
        if not rows:continue
        key,picture=rows[0].split('|')
        summary=rows[1].split('|')
        points=[row.removeprefix('- ').split('|') for row in rows[2:]]
        assert key not in found,key+' stands twice'
        assert all(row.startswith('- ') for row in rows[2:]) and 3<=len(points)<=5,key
        assert all(len(pair)==2 and all(pair) for pair in [summary,*points]),key
        found[key]=[picture,*summary,*map(list,zip(*points))]
    return found

def pictures():
    found={}
    for line in lines('explorer-portraits*.txt'):
        if not line:continue
        key,name,en,de,*face=line.split('|')
        assert key not in found,key+' stands twice'
        found[key]=(name,en,de,[float(x) for x in face[0].split()] if face else None)
    return found

def main(folder):
    folder=os.path.abspath(folder)
    os.makedirs(folder,exist_ok=True)
    texts,wanted=journeys(),pictures()
    assert not (missing:={t[0] for t in texts.values() if t[0]}-set(wanted)),missing
    known=commons(folder,sorted({p[0] for p in wanted.values()}))
    kept={}
    for key,(name,*_) in wanted.items():
        info=known.get(name)
        licence=info and info['extmetadata'].get('LicenseShortName',{}).get('value','')
        if info and FREE.match(licence):kept[key]=info
        else:print('left out',key,name,licence or 'not found')
    with concurrent.futures.ThreadPoolExecutor(4) as pool:paths=dict(zip(kept,pool.map(lambda i:fetch(folder,i),kept.values())))
    target=OUT/'portraits'
    target.mkdir(exist_ok=True)
    for key in [k for k in kept if not paths[k]]:print('no download',key);del kept[key]
    for old in target.iterdir():
        if old.stem.removesuffix('-s') not in kept:old.unlink()
    with concurrent.futures.ProcessPoolExecutor() as pool:list(pool.map(save,[(paths[k],str(target/k),wanted[k][3]) for k in kept],chunksize=10))
    licences,result={},{}
    for key,info in kept.items():
        meta={k:v['value'] for k,v in info['extmetadata'].items()}
        licence=(meta['LicenseShortName'],meta.get('LicenseUrl',''))
        result[key]=[info['title'],plain(meta.get('Artist','')),licences.setdefault(licence,len(licences)),*wanted[key][1:3]]
    for text in texts.values():
        if text[0] not in result:text[0]=''
    (OUT/'explorers.json').write_text(json.dumps(dict(licences=[list(x) for x in licences],pictures=result,journeys=texts),ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(texts),'journeys,',len(result),'pictures')

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
