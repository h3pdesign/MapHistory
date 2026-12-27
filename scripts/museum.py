#!/usr/bin/env python3
"""Rebuild public/inventions/museum.json: the photographs and original drawings that hang in the museum of inventions.

python3 scripts/museum.py        needs Pillow

Run it after scripts/plates.py and scripts/science.py. It joins the inventions of public/inventions/browse.json with the
original drawings of public/inventions/plates and the pictures of public/science, and copies no file. pictures maps
"year title of the event" to [file, width, height], and for a picture of the science section also its credit:
[file on Wikimedia Commons, author, number of the licence, 1 if public/science/large has it too].
"""
import json,re
from pathlib import Path
from PIL import Image

public = Path(__file__).resolve().parents[1]/'public'
load = lambda name:json.loads((public/name).read_text())
plates,rows,credits = load('inventions/plates/plates.json'),load('science/science.json')['rows'],load('science/pictures.json')
science = {f'{row[0]} {row[1]}':row[4] for row in rows if str(row[4]).startswith('science/')}
pictures = {}
for year,title,*_ in load('inventions/browse.json')['inventions']:
    key = f'{year} {title}'
    if key in plates:file,credit = 'inventions/plates/'+plates[key][0]['picture'],[]
    elif key in science:file,credit = science[key],credits['pictures'][science[key][8:-5]]
    else:continue
    if file.endswith('.svg'):size = [round(float(n)) for n in re.search(r'viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"',(public/file).read_text()).groups()]
    else:
        with Image.open(public/file) as image:size = image.size
    pictures[key] = [file,*size,*credit]
(public/'inventions/museum.json').write_text(json.dumps(dict(licences=credits['licences'],pictures=pictures),ensure_ascii=False,separators=(',',':'))+'\n')
print(len(pictures),'pictures')
