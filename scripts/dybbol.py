"""Build the siege of the Dybbøl redoubts of 1864: python3 scripts/dybbol.py

Reads data/dybbol.txt, whose first lines explain it, and writes public/dybbol/siege.json for src/dybbol.js.
The ground below it is a plan like those of the cities: data/plans/dybbol.txt and scripts/plans.py.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
KINDS = 'tubcadfoxwsqv'


def pack(text):
    """Longitude and latitude in steps of a millionth of a degree."""
    out, x, y = [], 0, 0
    for point in text.split():
        a, b = (round(float(v) * 1e6) for v in point.split(','))
        out += [a - x, b - y]
        x, y = a, b
    return out


def main():
    items = []
    for number, line in enumerate((root / 'data/dybbol.txt').read_text().splitlines(), 1):
        if not line or line[0] == '#':
            continue
        kind, first, last, *names, lines, english, german, source = ([f.strip() for f in line.split('|')] + [''] * 3)[:9]
        if kind not in KINDS or int(first) > int(last) or bool(english) != bool(german):
            raise SystemExit(f'line {number}: {line[:60]}')
        items.append([kind, int(first), int(last), *names, [pack(p) for p in lines.split('+')], english, german, source])
    out = root / 'public/dybbol'
    out.mkdir(exist_ok=True)
    (out / 'siege.json').write_text(json.dumps(items, ensure_ascii=False, separators=(',', ':')))
    print(len(items), 'parts')


if __name__ == '__main__':
    main()
