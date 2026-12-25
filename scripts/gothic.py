"""Rebuild public/gothic/map.json, the Gothic cathedrals and great churches, from data/gothic.txt.

The file describes its own format. Run scripts/campaigns.py for the routes.
"""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root/'public/gothic'
out.mkdir(exist_ok=True)

def measures(vault,length,tower):
    """The sizes as a sentence in English and German."""
    parts = [(en,de,size) for en,de,size in (('vault','Gewölbe',vault),('length','Länge',length),('tallest tower','höchster Turm',tower)) if size]
    if not parts:return '',''
    en = ', '.join(f'{name} {size} m' for name,_,size in parts)
    return ' '+en[0].upper()+en[1:]+'.',' '+', '.join(f'{name} {size} m' for _,name,size in parts).replace('höchster','Höchster',not vault and not length)+'.'

churches,keys = [],set()
for number,line in enumerate((root/'data/gothic.txt').read_text().splitlines(),1):
    if not line.strip() or line.startswith('#'):continue
    try:
        head,at,names,sizes,en,de,source = [part.strip() for part in line.split('|')]
        key,rank,style,years = head.split()
        about,begun,done,late,lost = re.fullmatch(r'(~?)(\d+)-(\d+)(?:\+(\d+))?(?:!(\d+))?',years).groups()
        assert key not in keys and rank in '012' and style in 'EHFGBS' and en and de and source.startswith('https://')
        keys.add(key)
        dates = [int(begun),int(done),int(late or 0),int(lost or 0)]
        assert dates[0]<dates[1] and (not late or dates[1]<dates[2]) and (not lost or dates[1]<dates[3])
        name,_,german = names.partition('~')
        sizes = sizes.split(',')
        assert len(sizes)==3 and all(size=='' or size.isdigit() for size in sizes)
        english,deutsch = measures(*sizes)
        churches.append([style,int(rank),int(bool(about)),*dates,*(round(float(v),5) for v in at.split(',')),name,german or name,en+english,de+deutsch,source])
    except (AssertionError,ValueError,AttributeError) as error:
        raise SystemExit(f'gothic.txt:{number}: {error or "wrong format"}\n{line}')
churches.sort(key=lambda c:c[1])
text = json.dumps(churches,ensure_ascii=False,separators=(',',':'))+'\n'
(out/'map.json').write_text(text)
print(len(churches),'churches,',len(text)//1024+1,'KB')
