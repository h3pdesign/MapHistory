"""Measured values of the elements for the museum of chemistry: src/chemistry/values.json.

    pip download --no-deps mendeleev -d FOLDER     then unpack the wheel
    python3 -I scripts/elements.py FOLDER/mendeleev/elements.db src/chemistry/values.json

mendeleev (Lukasz Mentel, MIT licence) collects published values. Those used here come from the CRC Handbook of Chemistry and Physics
(melting and boiling point, density, share of the Earth's crust), the standard atomic weights of IUPAC and NUBASE2020 (half-lives).
Left out: every value of the elements from 100 on that is only calculated, and the melting points of astatine and francium.
"""
import json, re, sqlite3, sys

year = 31556926
units = dict(ysec=1e-24, zsec=1e-21, asec=1e-18, psec=1e-12, nsec=1e-9, usec=1e-6, msec=1e-3, sec=1, minute=60, hour=3600, day=86400,
             year=year, kyear=1e3 * year, Myear=1e6 * year, Gyear=1e9 * year, Tyear=1e12 * year, Pyear=1e15 * year, Eyear=1e18 * year,
             Zyear=1e21 * year, Yyear=1e24 * year)
db = sqlite3.connect(f'file:{sys.argv[1]}?mode=ro', uri=True)
db.row_factory = sqlite3.Row
elements = db.execute('select * from elements order by atomic_number').fetchall()
configs = {e['symbol']: e['electronic_configuration'] for e in elements}


def shells(config):
    count = {}
    core = re.match(r'\[(\w+)\]', config)
    if core:
        count = dict(enumerate(shells(configs[core[1]]), 1))
    for n, many in re.findall(r'(\d)[spdf](\d*)', re.sub(r'\[\w+\]', '', config)):
        count[int(n)] = count.get(int(n), 0) + int(many or 1)
    return [count[n] for n in sorted(count)]


def short(value, digits=4):
    return None if value is None else float(f'{value:.{digits}g}')


out = []
for e in elements:
    n = e['atomic_number']
    # White phosphorus, white tin and graphite are the forms in the show cases.
    phases = db.execute('select * from phasetransitions where atomic_number=?', (n,)).fetchall()
    phase = next((p for p in phases if p['allotrope'] == 'white'), phases[0] if phases else None)
    isotopes = db.execute('select * from isotopes where atomic_number=?', (n,)).fetchall()
    stable = [i['mass_number'] for i in isotopes if i['abundance'] and not i['half_life']]
    row = {'mass': e['atomic_weight'], 'config': e['electronic_configuration'], 'shells': shells(e['electronic_configuration'])}
    assert sum(row['shells']) == n, (n, row)
    if n < 100:
        row['density'] = short(e['density'])
        if n not in (85, 87) and phase:
            row['melts'] = short(phase['melting_point'], 6)
            row['boils'] = short(phase['boiling_point'], 6)
        row['crust'] = short(e['abundance_crust'], 3)
    if stable:
        row['stable'] = len(stable)
    else:
        longest = max((i for i in isotopes if i['half_life']), key=lambda i: i['half_life'] * units[i['half_life_unit']])
        # Without a natural mixture there is no atomic weight, only the mass number of the longest-lived form.
        if n not in (83, 90, 91, 92):
            row['mass'] = longest['mass_number']
        row['half'] = [longest['mass_number'], short(longest['half_life'] * units[longest['half_life_unit']], 3)]
    out.append({k: v for k, v in row.items() if v is not None})
with open(sys.argv[2], 'w') as file:
    file.write('[\n' + ',\n'.join(json.dumps(row, separators=(',', ':')) for row in out) + '\n]\n')
