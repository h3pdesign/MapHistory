#!/usr/bin/env python3
"""Builds the hall of astronomers of the science section (src/astronomers.js) from data/astronomers.txt.

python3 scripts/astronomers.py [FOLDER]      needs shapely; with FOLDER also the portraits, which needs Pillow

Run it after scripts/science.py. Writes public/science/astronomers.json, {licences, people}, and
public/science/astronomers-maps.json, {id: [land as an SVG path, dots [x, y, true x, true y]]}, a small map 480 by 270 of
the places of each person. With FOLDER it fetches the portraits from Wikimedia Commons, only those in the public domain or
under CC0, CC BY or CC BY-SA, into public/science/people/ID.webp, 384 by 480 pixels. A file may be followed by
"#x,y,width", the middle of the top edge and the width of the part to show, as parts of the width of the picture.

A person: [id, name en, de, born, died, room, culture, in short en, de, life en, de, places [years, en, de, what en, de],
events [year, title en, de, 1 if the year is exact, 1 for an entry of the science section], experiments, others [id, en,
de], sources [name, address], portrait [title on Commons, author, licence, kind] or 0]. Years are [year, 1 if uncertain].
"""
import json,sys
from shapely.geometry import shape
from lifemap import chart,portraits,read,root,year

science = root/'public'/'science'
people,files,kinds,points = [],{},{},{}
titles = {(row[0],row[9]):(row[10],int(not row[1])) for row in read('index')}
entries = {}
for line in (root/'data'/'science.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    when,title,_,_,names = line.split('|')
    entries[int(when),title] = [name.split('~')[0] for name in names.split(';')]

for line in (root/'data'/'astronomers.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    if line[0]=='@':
        key,name,born,died,room,culture,file,kind = line[1:].split('|')
        english,german = name.split('~')[0],name.split('~')[-1]
        person = [key,english,german,year(born),year(died),int(room),culture,'','','','',[],[],[],[],[]]
        events = person[12]
        events += [when for when,names in entries.items() if english in names]
        people.append(person)
        points[key],kinds[key] = [],kind
        if file:files[key] = file
        continue
    mark,rest = line[0],line[2:].split('|')
    if mark=='s':person[7:9] = rest
    elif mark=='t':person[9:11] = rest
    elif mark=='p':
        spot,years,name,*what = rest
        assert len(what)==2,line
        points[key].append([float(v) for v in spot.split()])
        person[11].append([years,name.split('~')[0],name.split('~')[-1],*what])
    elif mark=='e':events.append((int(rest[0]),rest[1]))
    elif mark=='i':person[13] = rest[0].split()
    elif mark=='l':person[14].append(rest)
    elif mark=='q':person[15].append(rest)
    else:raise ValueError(line)

ids = {person[0] for person in people}
for person in people:
    assert all(person[1:3]) and all(person[7:11]) and person[11] and person[15],person[0]
    assert {other[0] for other in person[14]}<=ids-{person[0]} and all(len(other)==3 for other in person[14]),person[0]
    person[12] = [[*event,*titles[event],int(event in entries)] for event in sorted(set(person[12]))]

target = science/'astronomers.json'
if len(sys.argv)>1:licences,shown = portraits(sys.argv[1],files,science/'people')
else:
    old = json.loads(target.read_text())
    licences,shown = old['licences'],{person[0]:person[16][:3] for person in old['people'] if person[16]}
for person in people:person.append([*shown[person[0]],kinds[person[0]]] if person[0] in files else 0)

land = [shape(part).buffer(0) for part in json.loads((root/'public'/'land.json').read_text())['geometries']]
def write(file,data):file.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
write(target,{'licences':licences,'people':people})
write(science/'astronomers-maps.json',{key:chart(land,spots) for key,spots in points.items()})
print(len(people),'astronomers,',len(files),'portraits,',target.stat().st_size,'bytes')
