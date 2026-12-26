"""Builds public/worldwars/overview.json for the overview of both World Wars (src/worldWars.js).

It takes the texts and chapters of both themes from public/history, so run it after scripts/history.py has changed
them. src/worldWars.test.js tells when it is out of date.
"""
import json
from pathlib import Path

public = Path(__file__).resolve().parent.parent / 'public'
introductions = json.loads((public / 'history/introductions.json').read_text())
titles = {}
for index in sorted((public / 'history').glob('index-*.json')):
    for row in json.loads(index.read_text()):
        titles[f'{row[0]} {row[9]}'] = [row[9], row[10]]
wars = []
for area in '12':
    theme = introductions[area]
    chapters = [{**chapter, 'events': [[key, *titles[key]] for key in chapter['events']]} for chapter in theme['chapters']]
    wars.append({'text': theme['text'], 'chapters': chapters})
target = public / 'worldwars/overview.json'
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps(wars, ensure_ascii=False, separators=(',', ':')) + '\n')
print(target, target.stat().st_size, 'bytes')
