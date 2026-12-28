#!/usr/bin/env python3
"""Builds public/science/science.json for the science section (src/science.js).

python3 scripts/science.py [FOLDER [NAME ...]]     with FOLDER also the pictures, which needs Pillow; with names (as
                                                   public/science/NAME.webp) only these, the others stay

The entries stand in data/science.txt, their texts, sources, places and links in public/history. Run it after
scripts/history.py. With FOLDER it fetches the files named in data/science-pictures.txt from Wikimedia Commons, only
those in the public domain or under CC0, CC BY or CC BY-SA, and writes public/science/NAME.webp for the cards and
public/science/large/NAME.avif for the page of an entry, unless the file on Commons is hardly larger than the card. Their
authors and licences go into public/science/pictures.json, with a 1 behind those that have a large picture. Answers and
downloads stay in FOLDER.

Columns of a row: year, English title, field, culture, picture or 0, German title, 1 if the year is exact, longitude,
latitude, place in English and German, text in English and German, address and name of the source, people [English,
German], links to other events [year, English title, German title, reason in English and German, 1 for an entry of this
section], 1 for an invention, drawing or 0, marks of its themes, how its picture is shown (public/science/show.json, made by
scripts/science_cut.py) or 0.

Paths, from data/science-paths.txt: id, field, name and text in English and German, steps [year, English title, sentence in
English and German]. What followed from an entry, from data/science-followed.txt, goes into public/science/followed.json,
{year and title: [English, German]}, which the page loads when an entry is opened.

How it was found out, from data/science-measured.txt, goes into public/science/measured.json: {year and title: {ask, how,
found: [English, German], formula: [formula, its signs in English and German], value: [then in English and German, today in
English and German]}}, where formula and value may be missing.
"""
import json,re,sys,unicodedata
from pathlib import Path

root = Path(__file__).resolve().parents[1]
public = root/'public'
folder = public/'science'
lines = lambda name:[line.split('|') for line in (root/'data'/name).read_text().splitlines() if line and line[0]!='#']

def slug(title):
    plain = unicodedata.normalize('NFKD',title.replace('’','').replace("'",'')).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',plain).strip('-')[:48].strip('-')

def read(kind):
    files = sorted((public/'history').glob(kind+'-*.json'),key=lambda f:int(f.stem.split('-')[1]))
    return [row for file in files for row in json.loads(file.read_text())]

# Photographers whom Commons names only in the text of the page.
AUTHORS = {'Portrait Juba II Louvre Ma1886.jpg':'Marie-Lan Nguyen','Giant building blocks - Flickr - neerajnmenon.jpg':'Neeraj Menon'}
def pictures(cache,chosen,just):
    from concurrent.futures import ThreadPoolExecutor
    from portraits import FREE,commons,fetch,plain,scan
    wanted = {name:chosen[name] for name in just or chosen}
    found = commons(cache,list(dict.fromkeys(wanted.values())),1280)
    (folder/'large').mkdir(exist_ok=True)
    licences,shown = [],{}
    if just:
        before = json.loads((folder/'pictures.json').read_text())
        licences,shown = before['licences'],{name:one for name,one in before['pictures'].items() if name in chosen}
    def save(item):
        name,file = item
        info = found[file]
        meta = info['extmetadata']
        licence = meta['LicenseShortName']['value']
        assert FREE.match(licence),(file,licence)
        picture = scan(fetch(cache,info,True),info)
        # A card is 4 to 3 and crops the picture, so the picture has to cover 480 by 360 pixels.
        cover = max(480/picture.width,360/picture.height)
        card = picture.resize((round(picture.width*cover),round(picture.height*cover)),1) if cover<1 else picture
        card.save(folder/(name+'.webp'),quality=58,method=6)
        large = folder/'large'/(name+'.avif')
        picture.thumbnail((880,1120),1)
        sharper = picture.width>card.width*1.2
        if sharper:picture.save(large,quality=50)
        else:large.unlink(missing_ok=True)
        author = plain(re.sub(r'\(?\S+@\S+\)?','',meta.get('Artist',{}).get('value','Wellcome Collection' if 'Wellcome' in file else '')))
        author = re.sub(r'No machine-readable author provided\. (.+?) assumed.*',r'\1',author).replace(' ,',',') or AUTHORS.get(file,'')
        return name,info['title'],author,[licence,meta.get('LicenseUrl',{}).get('value','')],sharper
    with ThreadPoolExecutor(3) as pool:
        for name,title,author,licence,sharper in pool.map(save,wanted.items()):
            if licence not in licences:licences.append(licence)
            shown[name] = [title,author,licences.index(licence),*[1]*sharper]
    for file in [*folder.glob('*.webp'),*folder.glob('large/*')]:
        if file.stem not in chosen:file.unlink()
    write('pictures',{'licences':licences,'pictures':shown})

def write(name,data):
    (folder/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')

folder.mkdir(exist_ok=True)
index = read('index')
notes = read('notes')
place = {(row[0],row[9]):i for i,row in enumerate(index)}
entries = {(int(year),title):rest for year,title,*rest in lines('science.txt')}
chosen = {(int(year),title):file for year,title,file in lines('science-pictures.txt')}
assert set(chosen)<=set(entries),set(chosen)-set(entries)
names = {key:slug(key[1]) for key in chosen}
assert len(set(names.values()))==len(names),'two pictures with the same name'
if len(sys.argv)>1:pictures(sys.argv[1],{names[key]:file for key,file in chosen.items()},sys.argv[2:])
rows = []
for (year,title),(field,culture,people) in entries.items():
    i = place[year,title]
    _,approximate,marks,_,_,lon,lat,english,german,_,titel = index[i][:11]
    text,deutsch,url,source,_,drawing,ties = (notes[i]+[0]*7)[:7]
    key = (year,title)
    rows.append([year,title,field,culture,f'science/{names[key]}.webp' if key in names else 0,titel,0 if approximate else 1,
        lon,lat,english,german,text,deutsch,url,source or '',[[name.split('~')[0],name.split('~')[-1]] for name in people.split(';') if name],
        [[index[j][0],index[j][9],index[j][10],*why,int((index[j][0],index[j][9]) in entries)] for j,*why in sorted(ties or [])],
        int('9' in marks),f'inventions/{drawing}.svg' if type(drawing) is str else 0,marks.replace('ś','')])
rows.sort(key=lambda row:row[0])
show = json.loads((folder/'show.json').read_text())
for row in rows:row.append(show.get(slug(row[1]),0))
def known(year,title,name):
    assert (int(year),title) in entries,(name,year,title)
paths = []
for first,*rest in lines('science-paths.txt'):
    if first[0]=='=':paths.append([first[1:].strip(),*rest,[]])
    else:
        known(first,rest[0],'science-paths.txt')
        paths[-1][-1].append([int(first),*rest])
followed = {}
for year,title,english,german in lines('science-followed.txt'):
    known(year,title,'science-followed.txt')
    followed[f'{year} {title}'] = [english,german]
measured,entry,kinds = {},None,{'?':('ask',2),'~':('how',2),'!':('found',2),'f':('formula',3),'m':('value',4)}
for line in (root/'data'/'science-measured.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    mark,rest = line[0],line[2:]
    if mark=='=':
        year,title = rest.split('|')
        known(year,title,'science-measured.txt')
        assert f'{year} {title}' not in measured,title
        entry = measured[f'{year} {title}'] = {}
        continue
    name,count = kinds[mark]
    # P(A|B) has a line of its own in it.
    parts = [part.replace('\0','|') for part in re.sub(r'(?<=[(]\w)\|(?=\w[)])','\0',rest).split('|')]
    assert len(parts)==count,(line,len(parts))
    entry[name] = parts
for key,entry in measured.items():assert {'ask','how','found'}<=set(entry),key
write('science',{'rows':rows,'paths':paths})
write('followed',followed)
write('measured',measured)
print(len(rows),'entries,',len(chosen),'pictures,',(folder/'science.json').stat().st_size,'bytes')
