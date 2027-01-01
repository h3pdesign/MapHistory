# Draws the QR codes of the worksheets: python3 scripts/lesson-codes.py, after a new lesson in src/lessons/index.js.
# Needs segno (pip install segno). Each code is a square of 0 and 1, kept as [side, base64].
import base64, json, re
from pathlib import Path
import segno

folder = Path(__file__).parent.parent / 'src/lessons'
codes = {}
for name in re.findall(r"\{id:'([a-z0-9]+)',period", (folder / 'index.js').read_text()):
    rows = [list(row) for row in segno.make(f'https://orbiseum.com/#lessons?id={name}', micro=False, error='m', boost_error=False).matrix]
    bits = ''.join(str(bit) for row in rows for bit in row)
    bits += '0' * (-len(bits) % 8)
    codes[name] = [len(rows), base64.b64encode(int(bits, 2).to_bytes(len(bits) // 8, 'big')).decode()]
(folder / 'codes.json').write_text('{\n' + ',\n'.join(f'  {json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in codes.items()) + '\n}\n')
