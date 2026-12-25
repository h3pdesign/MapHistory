"""Build public/specials/specials.json, the steam engine, diesel engine and rockets under Inventions, from data/specials.txt."""
import json
from pathlib import Path

root=Path(__file__).resolve().parents[1]
out=root/'public/specials'
people={line[2:].split()[0] for line in (root/'data/inventors.txt').read_text().splitlines() if line.startswith('p ')}
specials,used=[],set()
for line in (root/'data/specials.txt').read_text().splitlines():
    if not line or line[0] in '#+':continue
    if line.startswith('= '):
        ident,mark,*text=line[2:].split('|')
        assert len(text)==4 and all(text),line
        specials.append([ident,mark,*text,[]])
        continue
    if line.startswith('- '):
        sign,*text=line[2:].split('|')
        assert len(text)==2 and all(text),line
        machines[-1][-1].append([sign,*text])
        continue
    machines=specials[-1][-1]
    year,event,file,kind,*rest=line.split('|')
    if len(rest)==8:rest.append('')
    assert len(rest)==9 and all(rest[:7]) and kind in ('original','print','redrawn') and (kind=='redrawn' if not rest[7] else rest[7].startswith('https://')),line
    assert file not in used and (out/file).exists() and (not rest[8] or rest[8] in people),line
    used.add(file)
    machines.append([int(year),event,file,kind,*rest,[]])
unused={f.name for f in out.iterdir()}-used-{'specials.json'}
assert not unused,unused
(out/'specials.json').write_text(json.dumps(specials,ensure_ascii=False,separators=(',',':'))+'\n')
print(sum(len(s[-1]) for s in specials),'machines')
