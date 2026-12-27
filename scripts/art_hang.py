#!/usr/bin/env python3
"""Hangs the works of the Art section: puts the halls of data/art/hang.txt into public/art/art.json.

python3 scripts/art_hang.py            scripts/art.py does the same at its end
"""
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
# p painting, n altarpiece that is its own frame, m round picture, f fresco or mosaic, t tapestry, s sheet of paper, b book,
# r relief, v photograph of something that stays in its place, o statue on a plinth, c small thing in a case
KINDS='pnmftsbrvoc'
FRAMES='stone','gothic','cassetta','gilt','baroque','ebony','rococo','empire'

def read():
    halls=[]
    for line in (ROOT/'data/art/hang.txt').read_text().splitlines():
        if not line or line.startswith('# '):continue
        cells=line.split('|')
        if line[0]=='=':
            colour,frame,*texts=cells
            assert frame in FRAMES and len(texts)==6 and all(texts),line
            halls.append(dict(c=colour[1:],f=frame,n=texts[:2],d=texts[2:4],t=texts[4:],w=[]))
        else:
            work,kind,*size=cells
            assert kind in KINDS and 1<=len(size)<=2,line
            halls[-1]['w'].append(dict(id=work,k=kind,cm=[float(v.strip('~')) if '.' in v else int(v.strip('~')) for v in size],about=size[0][0]=='~'))
    return halls

def hang(data):
    halls,works=read(),{w['id']:w for w in data['works']}
    hung=[x['id'] for hall in halls for x in hall['w']]
    assert sorted(hung)==sorted(works),('hang.txt',set(works)^set(hung),{i for i in hung if hung.count(i)>1})
    for hall in halls:
        for x in hall['w']:
            work=works[x['id']]
            work.update(k=x['k'],cm=x['cm'])
            work.pop('about',None)
            if x['about']:work['about']=1
            cut=ROOT/f'public/art/cut/{x["id"]}.webp'
            if x['k'] in 'ocn' or cut.exists():
                from PIL import Image
                with Image.open(cut) as picture:work['cut']=list(picture.size)
            else:work.pop('cut',None)
        hall['w']=[x['id'] for x in hall['w']]
    data['halls']=halls
    return data

if __name__=='__main__':
    path=ROOT/'public/art/art.json'
    path.write_text(json.dumps(hang(json.loads(path.read_text())),ensure_ascii=False,separators=(',',':'))+'\n')
