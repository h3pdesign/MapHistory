"""Build the roads of East Asia, public/roads/east.json, from data/roads-east.txt: python3 scripts/roads_east.py

The rows are those of "named" in public/roads/map.json, see scripts/roads.py. That script needs large downloads, this one none.
"""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
both=lambda text:[t.strip() for t in text.split('|')]
def pack(course,line):
    row=[course];last=[0,0]
    for p in line:
        now=[round(v*1000) for v in p];row+=[now[0]-last[0],now[1]-last[1]];last=now
    return row
named=[]
for block in re.split(r'^= ',(root/'data/roads-east.txt').read_text(),flags=re.M)[1:]:
    title,*rows=[l for l in block.splitlines() if l.strip() and not l.startswith('#')]
    has=dict(r.split(' ',1) for r in rows)
    period,first,last=has['period'].split()
    link,who=both(has['source'])
    stops=[]
    for s in has['via'].split(';'):
        name,at=s.strip().rsplit(' ',1);stops.append((name,tuple(map(float,at.split(',')))))
    # Course 2 is roughly known, 4 a ferry.
    lines=[(2,[stops[0][1]])]
    for (_,a),(name,b) in zip(stops,stops[1:]):
        assert abs(a[0]-b[0])+abs(a[1]-b[1])<.45,(title,name)
        if name.startswith('~'):lines+=[(4,[a,b]),(2,[b])]
        else:lines[-1][1].append(b)
    named.append([period,int(first),int(last),*both(title),[both(has[k]) for k in ('fact','surface','state') if k in has],who,link,
        [n.strip('~') for n,_ in stops if not n.startswith('(')],[pack(c,l) for c,l in lines if len(l)>1]])
(root/'public/roads/east.json').write_text(json.dumps(dict(sources=[],cells=[],named=named,marks=[],about=[],roads=[]),ensure_ascii=False,separators=(',',':'))+'\n')
print(len(named),'roads')
