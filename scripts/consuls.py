#!/usr/bin/env python3
"""The consuls of Rome year by year, beside the emperors of data/lineages/rome.txt.

python3 scripts/consuls.py FOLDER          needs Pillow and OpenCV before version 5

Reads four files in data/consuls: people.txt (names, families, dates, fathers), years.txt (who held the office), texts.txt
and pictures.txt (both by hand). Checks them and writes public/lineages/rome-consuls.json and the pictures beside it, in the
way of scripts/lineages.py, which must have run before: people of rome.txt keep their key and are not repeated here.
FOLDER keeps the answers and pictures of Wikimedia Commons.
"""
import json,re,sys
from pathlib import Path
from lineages import DATA,OUT,date,pair,pictures,read,year

SOURCE=DATA.parent/'consuls'

def rows(name):
    for number,line in enumerate((SOURCE/name).read_text().splitlines(),1):
        if line.strip() and line[0]!='#':yield f'{name}:{number}: {line[:60]}',line

def main(folder):
    rome={p['key']:p for p in read(DATA/'rome.txt')['people']}
    people,wrong={},[]
    for where,line in rows('people.txt'):
        if line[0]=='[':
            key,names=re.match(r'\[([a-z0-9]+)\] (.+)',line).groups()
            if key in people or key in rome:wrong.append(where+' stands twice')
            p=people[key]=dict(key=key,name=pair(names))
            continue
        kind,value=line.split(': ',1)
        if kind in('wd','father'):p[kind]=value
        elif kind=='gens':p[kind]=value.split(', ')
        elif kind in('born','died'):
            when,*place=[x.strip() for x in value.split('|')]
            p[kind]=[date(when),*place]
        else:wrong.append(where)
    everybody={**rome,**people}
    byId={p['wd']:key for key,p in people.items() if 'wd' in p}
    for where,line in rows('texts.txt'):
        name,text=re.match(r'\[(\w+)\] (.+)',line).groups()
        if name not in byId:wrong.append(where+' nobody')
        else:people[byId[name]]['text']=pair(text)
    wanted={}
    for where,line in rows('pictures.txt'):
        name,file,en,de,*rest=[x.strip() for x in line.split('|')]
        key=byId.get(name,name)
        if key not in people:wrong.append(where+' nobody');continue
        people[key]['picture']=dict(caption=[en,de])
        face=next(([float(x) for x in r.split()] for r in rest if re.match(r'[\d. ]+$',r)),None)
        credit=next((r[8:] for r in rest if r.startswith('credit: ')),None)
        if credit:people[key]['picture']['author']=credit
        wanted[key]=(file,face)
    years,notes=[],[]
    for where,line in rows('years.txt'):
        when,rest=line.split(':',1)
        who,*note=[x.strip() for x in rest.split('|')]
        first,_,second=who.partition('/')
        entry=[int(when),first.split(),second.split()]
        for key in entry[1]+entry[2]:
            if key not in everybody:wrong.append(where+' nobody has the key '+key);continue
            p=everybody[key]
            if 'born' in p and entry[0]<year(p['born'][0]) or 'died' in p and entry[0]>year(p['died'][0]):wrong.append(f'{where} {key} was not alive')
        if note:
            if note not in notes:notes.append(note)
            entry.append(notes.index(note))
        elif len(entry[1])!=2:wrong.append(where+' needs two consuls or a note')
        elif not entry[2]:entry.pop()
        years.append(entry)
    if [y for y,*_ in years]!=[y for y in range(-509,542) if y]:wrong.append('a year is missing or out of order')
    for key,p in people.items():
        father=everybody.get(p.get('father'))
        if 'father' in p and not father:wrong.append(f'{key}: nobody has the key {p["father"]}')
        seen=set()
        while father and father['key'] not in seen:
            seen.add(father['key'])
            father=everybody.get(father.get('father'))
        if key in seen:wrong.append(key+' descends from himself')
    if wrong:sys.exit('\n'.join(wrong))
    Path(folder).mkdir(parents=True,exist_ok=True)
    found=pictures(Path(folder),wanted,OUT/'rome-consuls')
    for key,credit in found.items():people[key]['picture']=dict(credit,**people[key]['picture'])
    nameless=[key for key in found if people[key]['picture']['licence'].startswith('CC BY') and not people[key]['picture']['author']]
    if nameless:sys.exit('the licence asks for the author, add | credit: ... to '+', '.join(nameless))
    (OUT/'rome-consuls.json').write_text(json.dumps(dict(people=list(people.values()),years=years,notes=notes),ensure_ascii=False,separators=(',',':')))
    print(len(people),'people,',len(years),'years,',len(found),'pictures')

if __name__=='__main__':
    if len(sys.argv)!=2:sys.exit(__doc__)
    main(sys.argv[1])
