"""The events the quiz asks about: python3 scripts/quiz.py, after scripts/history.py.

Reads data/quiz.txt and public/history/events.sqlite and writes public/quiz/events.json with rows of
year, title en and de, place en and de, longitude, latitude, text en and de, and 1 if the year is only approximate.
"""
import json,re,sqlite3
from pathlib import Path

root=Path(__file__).resolve().parent.parent
db=sqlite3.connect((root/'public/history/events.sqlite').as_uri()+'?mode=ro',uri=True)
rows=[]
for line in (root/'data/quiz.txt').read_text().splitlines():
    if not line or line[0]=='#':continue
    year,title=line.split(' ',1)
    found=db.execute('SELECT title_en,title_de,place_en,place_de,round(longitude,2),round(latitude,2),description_en,description_de,approximate FROM events WHERE year=? AND title_en=? LIMIT 1',(int(year),title)).fetchone()
    assert found,('data/quiz.txt names an event that is gone',line)
    assert not re.search(r'\d{3}',found[0]+found[1]),('The title tells the year',line)
    *row,about=found
    rows.append([int(year),*row,*([1] if about else [])])
assert len({(r[0],r[1]) for r in rows})==len(rows),'data/quiz.txt names an event twice'
file=root/'public/quiz/events.json'
file.parent.mkdir(exist_ok=True)
file.write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
print(len(rows),'events for the quiz')
