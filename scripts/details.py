#!/usr/bin/env python3
"""Rebuild the fuller texts about inventors, musicians and inventions: public/inventors/lives.json, public/art/musicians.json
and public/inventions/details.json.

Reads data/details-inventors.txt, data/details-musicians.txt and data/details-inventions.txt, which describe their own
formats. Every inventor, musician and invention needs a text; major inventions also have a line on what followed.
Needs no network. Run it after scripts/history.py.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def lines(name):
    for line in (root/'data'/name).read_text().splitlines():
        if line.strip() and not line.startswith('#'): yield line
def keys(name):
    return [line[1:].split('|')[0] for line in lines(name) if line.startswith('@')]
def write(path,data):
    (root/'public'/path).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
def split(line,count):
    parts = line.split('|')
    assert len(parts)==count and all(parts),line
    return parts
def pair(words):
    en,_,de = words.partition('~')
    return [en,de or en]

lives = {}
for line in lines('details-inventors.txt'):
    key,en,de = split(line,3)
    assert key not in lives,key
    lives[key] = [en,de]
known = keys('art/inventors.txt')
assert set(lives)==set(known),set(lives)^set(known)
write('inventors/lives.json',lives)

def date(words):
    """"c. 1160" becomes 1160 and a mark, the same as y and ca in public/art/art.json."""
    return {'y':int(words.removeprefix('c. ')),**({'ca':1} if words.startswith('c. ') else {})}
musicians = {}
for line in lines('details-musicians.txt'):
    if line[0]=='@':
        key,en,de = split(line[1:],3)
        assert key not in musicians,key
        person = musicians[key] = {'t':[en,de],'stations':[],'works':[]}
    elif line.startswith('s '):
        for station in line[2:].split(';'):
            words = station.split()
            count = 2 if words[0]=='c.' else 1
            person['stations'].append({**date(' '.join(words[:count])),'n':pair(' '.join(words[count:]))})
    else:
        assert line[0]=='+',line
        when,title,en,de = split(line[1:],4)
        person['works'].append({**date(when),'n':pair(title),'t':[en,de]})
known = keys('art/musicians.txt')
assert set(musicians)==set(known),set(musicians)^set(known)
write('art/musicians.json',musicians)

general,own,later = {},{},{}
for line in lines('details-inventions.txt'):
    if line[0] in '=>':
        year,title,en,de = split(line[1:],4)
        texts,key = own if line[0]=='=' else later,f'{int(year)} {title}'
    else:
        key,en,de = split(line,3)
        texts = general
    assert key not in texts,line
    texts[key] = [en,de]
# The drawing on the card, as scripts/history.py chose it: a name in data/drawings, or "us" and the number of a patent.
drawn = {f'{year} {title}':file.removesuffix('.webp') for year,title,file,*_ in json.loads((root/'public/inventions/browse.json').read_text())['inventions']}
missing = [name for name in drawn if name not in own and drawn[name] not in general]
assert not missing,f'without a text: {missing}'
strange = (set(own)|set(later))-set(drawn)|set(general)-set(drawn.values())
assert not strange,f'no such invention or drawing: {strange}'
# Many inventions share a text, so it stands once: [text, what followed] as numbers.
texts,numbers = [],{}
def number(text):
    if text[0] not in numbers:
        numbers[text[0]] = len(texts)
        texts.append(text)
    return numbers[text[0]]
write('inventions/details.json',{'texts':texts,'inventions':{name:[number(t) for t in (own.get(name) or general[drawn[name]],later.get(name)) if t] for name in drawn}})
print(len(lives),'inventors,',len(musicians),'musicians,',len(drawn),'inventions,',len(texts),'texts,',len(later),'with what followed')
