"""Rebuild public/peasants/map.json, the areas and places of the Peasants' War, from data/peasants.txt.

The file describes its own format. Run scripts/campaigns.py for the routes.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root/'public/peasants'
out.mkdir(exist_ok=True)

point = lambda text:[float(v) for v in text.split(',')]
sources,areas,places = {},[],[]
for number,line in enumerate((root/'data/peasants.txt').read_text().splitlines(),1):
    if not line.strip() or line.startswith('#'):continue
    try:
        head,*rest = [part.strip() for part in line.split('|')]
        assert all([head,*rest])
        kind,*more = head.split()
        if kind=='source':
            [sources[more[0]]] = rest
        elif kind=='area':
            at,*names,outline = rest
            assert len(names)==4
            ring = [round(v*1000) for pair in outline.split() for v in point(pair)]
            # The first point, then the step to each following one.
            steps = ring[:2]+[b-a for a,b in zip(ring,ring[2:])]
            areas.append([int(more[0]),*point(at),*names,steps])
        else:
            rank,years,at = more
            first,_,last = years.partition('-')
            names,english,german,used = rest
            en,_,de = names.partition('~')
            assert kind in 'jsdxa' and rank in '012' and 1524<=int(first)<=int(last or first)<=1526
            places.append([kind,int(rank),int(first),int(last or first),*point(at),en,de or en,english,german,[sources[key] for key in used.split()]])
    except (AssertionError,ValueError,KeyError) as error:
        raise SystemExit(f'peasants.txt:{number}: {error or "wrong format"}\n{line}')
places.sort(key=lambda p:p[1])
text = json.dumps(dict(areas=areas,places=places),ensure_ascii=False,separators=(',',':'))+'\n'
(out/'map.json').write_text(text)
print(len(areas),'areas,',len(places),'places,',len(text)//1024+1,'KB')
