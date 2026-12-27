#!/usr/bin/env python3
"""Rebuild public/inventions/plates: original technical drawings of inventions, and those drawn after them.

python3 scripts/plates.py [FOLDER]          with FOLDER also the pictures, needs Pillow and pdftoppm

Reads data/invention-plates.txt, which describes its own format, and checks that every event exists. plates.json maps
"year title of the event" to a list of drawings in the form that src/technicalDrawing.js takes. With FOLDER, scans that are
not yet there are fetched from the US patent office and Wikimedia Commons, cut and written as WebP. Without it the pictures stay.
It also cuts the pages of data/invention-patents.txt for the cards of the inventions, public/inventions/us<number>.webp.
Run it after scripts/history.py.
"""
import hashlib,json,re,shutil,sqlite3,subprocess,sys,urllib.parse
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root/'public/inventions/plates'
cache = Path(sys.argv[1]) if len(sys.argv)>1 else None
known = {f'{year} {title}' for year,title in sqlite3.connect(root/'public/history/events.sqlite').execute('SELECT year,title_en FROM events')}
WIDEST = 1400

def get(url,path):
    subprocess.run(['curl','-sLf','-m','60','--retry','3','--retry-delay','3','-A','data-build/1.0','-o',str(path),url],check=True)
def scan(name):
    """The page of a US patent, or a file on Wikimedia Commons."""
    patent = re.fullmatch(r'US(\d+) (\d+)',name)
    if patent:
        number,page = patent.groups()
        path,whole = cache/f'US{number}-{page}.png',cache/f'{number}.pdf'
        if not whole.exists():get(f'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/{int(number):07d}',whole)
        if not path.exists():
            subprocess.run(['pdftoppm','-scale-to-x','2320','-scale-to-y','-1','-gray','-f',page,'-l',page,'-singlefile','-png',whole,path.with_suffix('')],check=True)
        return path
    from portraits import commons,fetch,scan as opened
    info = commons(cache,[name],1280)[name]
    path = cache/(hashlib.md5(name.encode()).hexdigest()+'.png')
    if not path.exists():opened(fetch(cache,info,True),info).save(path)
    return path
def write(name,cut,path,widest=WIDEST):
    from PIL import Image,ImageChops,ImageDraw
    image = Image.open(scan(name))
    # Scans of patents are black on white. Colour stays only where a sheet is coloured or its paper has a tone.
    image = image.convert('L' if image.mode in ('1','L','I;16') else 'RGB')
    box,turn,*blank = cut.split(';') if cut else ('0,0,100,100','0')
    place = lambda text:[round(float(v)/100*side) for v,side in zip(text.split(','),image.size*2)]
    draw = ImageDraw.Draw(image)
    for part in blank:draw.rectangle(place(part),fill='white')
    image = image.crop(place(box))
    if name.startswith('US'):
        # Without the empty margin. Single specks of the scan do not count.
        dark = image.reduce(8).point(lambda v:255 if v<215 else 0)
        left,top,right,bottom = dark.getbbox()
        image = image.crop((max(0,left*8-24),max(0,top*8-24),min(image.width,right*8+24),min(image.height,bottom*8+24)))
    image = image.rotate(-int(turn),expand=True)
    image.thumbnail((widest,widest))
    image.save(path,quality=72,method=6)

plates,pictures = {},set()
for block in re.split(r'^= ',(root/'data/invention-plates.txt').read_text(),flags=re.M)[1:]:
    head,*rest = block.strip().splitlines()
    year,title,slug,kind = head.split('|')
    fields = dict(line.split(' ',1) for line in rest if line and line[0] not in '+#')
    event,name = f'{year} {title}',fields['file']
    assert event in known,event
    assert kind in 'or' and fields['licence'] in ('Public domain','CC0','CC BY 4.0','CC BY-SA 4.0'),head
    own = name.endswith('.svg')
    picture = slug+('.svg' if own else '.webp')
    patent = re.match(r'US(\d+)',name)
    credit = fields['by'].split('|')
    source = fields.get('from') or (f'https://patents.google.com/patent/US{patent[1]}A/en' if patent else 'https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(name.replace(' ','_')))
    plates.setdefault(event,[]).append(dict(picture=picture,title=[fields['en'],fields['de']],kind=dict(o='original',r='redrawn')[kind],
        credit=credit if len(credit)>1 else credit[0],licence=fields['licence'],source=source,
        parts=[line[2:].split('|') for line in rest if line.startswith('+')]))
    out.mkdir(parents=True,exist_ok=True)
    if own:shutil.copy(root/'data/plates'/name,out/picture)
    elif cache:write(name,fields.get('cut'),out/picture)
    assert (out/picture).exists(),picture
    pictures.add(picture)
if cache:
    for line in (root/'data/invention-patents.txt').read_text().splitlines():
        if line and line[0]!='#':
            number,_,page,cut = line.split('|')[2:]
            write(f'US{number} {page}',cut,out.parent/f'us{number}.webp',1000)
for path in out.iterdir():
    if path.suffix!='.json' and path.name not in pictures:path.unlink()
(out/'plates.json').write_text(json.dumps(plates,ensure_ascii=False,separators=(',',':')))
print(len(plates),'inventions,',sum(p.stat().st_size for p in out.iterdir())//1024,'KB')
