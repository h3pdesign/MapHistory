"""Pack data/introductions.txt, the introductions to the regions of the history globe with their chapters.

Run after scripts/history.py: every event that a chapter names must be in the event database and in the region."""
import json
from pathlib import Path
root=Path(__file__).resolve().parent.parent
out=root/'public/history'
read=lambda name:json.loads((out/f'{name}.json').read_text())
regions={f'{r[0]} {r[9]}':r[2] for i in range(len(read('manifest')['pages'])) for r in read(f'index-{i}')}
areas={}
for n,line in enumerate((root/'data/introductions.txt').read_text().splitlines(),1):
    if not line or line[0]=='#':continue
    where=f'data/introductions.txt:{n}'
    first,*parts=line.split('|')
    if line[0]=='=':
        area=first[1:].strip()
        assert len(parts)==2 and all(parts) and area not in areas,where
        chapters=[]
        areas[area]=dict(text=parts,chapters=chapters)
        continue
    assert len(parts)==5 and all(parts[:4]),where
    start,end=map(int,first.split())
    assert start<=end and start and end and (not chapters or start>=chapters[-1]['years'][1]),where
    events=parts[4].split('; ') if parts[4] else []
    for event in events:
        assert event in regions,f'{where}: no event "{event}"'
        # The view of all regions holds every event, and inventions (9) lie over the other regions.
        assert area=='A' or {area,'9'}&set(regions[event]),f'{where}: "{event}" is not in region {area}'
        assert start<=int(event.split()[0])<=end,f'{where}: "{event}" is outside the chapter'
    chapters.append(dict(years=[start,end],name=parts[:2],text=parts[2:4],events=events))
(out/'introductions.json').write_text(json.dumps(areas,ensure_ascii=False,separators=(',',':')))
print(len(areas),'introductions,',sum(len(a['chapters']) for a in areas.values()),'chapters')
