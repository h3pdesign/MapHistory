"""Rebuild public/castles/map.json, the castles and palaces of Europe, from data/castles.txt.

The file describes its own format. The points come from src/castlePlans.js, those of castles without a plan of their own
from data/castles-points.txt. A castle in 3D without a plan of its own has its id behind the plan.
"""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root/'public/castles'
out.mkdir(exist_ok=True)

at = {}
for line in (root/'data/castles-points.txt').read_text().splitlines():
    if line.startswith('#'):continue
    key,lon,lat,*plan = line.split()
    at[key] = [float(lon),float(lat),*plan]
number = r'(-?[\d.]+)'
for key,lon,lat in re.findall(rf"^  \['(\w+)','\w+','[^']+','[^']+',\d+,\d+,{number},{number},",(root/'src/castlePlans.js').read_text(),re.M):
    assert key not in at,key
    at[key] = [float(lon),float(lat),key]

models = {key for path in (root/'src/castles/lists').glob('*.js') for key in re.findall(r"^  \['\w+','(\w+)',",path.read_text(),re.M)}

castles,keys,compared = [],set(),{}
for count,line in enumerate((root/'data/castles.txt').read_text().splitlines(),1):
    if not line.strip() or line[0] in '#=':continue
    try:
        fields = [field.strip() for field in line.split('|')]
        if line[0]=='@':
            url,ids = fields
            assert url[2:].startswith('https://')
            for key in ids.split():compared.setdefault(key,url[2:])
            continue
        head,name,german,en,de = fields
        key,rank,*states = head.split()
        assert key not in keys and rank in '012' and states and all(fields)
        keys.add(key)
        dates = [(kind,int(year),int(bool(about))) for kind,year,about in (re.fullmatch(r'([BSFORTCX])(-?\d+)(~?)',state).groups() for state in states)]
        assert [year for _,year,_ in dates]==sorted(year for _,year,_ in dates)
        lon,lat,*plan = at[key]
        castles.append([int(rank),dates,lon,lat,name,german,en,de,compared.get(key,''),plan[0] if plan else '',*([key] if key in models and plan!=[key] else [])])
    except (AssertionError,ValueError,AttributeError,KeyError) as error:
        raise SystemExit(f'castles.txt:{count}: {error or "wrong format"}\n{line}')
assert set(compared)<=keys and set(at)==keys,set(compared)-keys|set(at)^keys
castles.sort(key=lambda c:c[0])
# A line for each castle, so that branches which add different ones merge without a conflict.
text = '[\n'+',\n'.join(json.dumps(c,ensure_ascii=False,separators=(',',':')) for c in castles)+'\n]\n'
(out/'map.json').write_text(text)
print(len(castles),'castles,',len(text)//1024+1,'KB')
