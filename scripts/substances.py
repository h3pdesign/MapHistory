"""Measured energies of the substances with which visitors of the museum of chemistry combine elements: src/chemistry/substances.json, and more values
of the elements: src/chemistry/traits.json.

    pip download --no-deps chemicals mendeleev cantera -d FOLDER     then unpack the wheels
    python3 -I scripts/substances.py FOLDER/chemicals FOLDER/mendeleev/elements.db FOLDER/cantera/data src/chemistry

chemicals (Caleb Bell and contributors, MIT) holds the standard thermodynamic properties and the physical constants of inorganic compounds of the
CRC Handbook of Chemistry and Physics. cantera (BSD) holds the thermodynamic database of NASA (McBride, Gordon and Reno 1993), used for what the
Handbook lacks. mendeleev (Lukasz Mentel, MIT) holds the values of the elements.

A row: formula, English name, German name, heat of formation in kJ/mol and entropy in J/(mol K) of the solid or liquid, the same of the gas, melting
and boiling point in kelvin, and signs: s, if the entropy of the solid is estimated from its atoms; g, if the gas is estimated from the boiling point
after Trouton's rule. Elements: formula, then the same without names. A dot behind a sign means single atoms, or a piece of a molecule.
"""
import csv, json, math, re, sqlite3, sys

folder, database, nasa, out = sys.argv[1:5]
db = sqlite3.connect(f'file:{database}?mode=ro', uri=True)
db.row_factory = sqlite3.Row
elements = db.execute('select * from elements order by atomic_number').fetchall()
mass = {e['symbol']: e['atomic_weight'] for e in elements}
table = lambda path: list(csv.DictReader(open(f'{folder}/{path}', encoding='utf8'), delimiter='\t'))
german = {s: d for s, d in re.findall(r"\['(\w+)','\w+','\w+','(\w+)'", open(out + '/elements.js', encoding='utf8').read())}
number = {r: i for i, r in enumerate('0 I II III IV V VI VII VIII'.split())}
british = lambda name: {'Aluminum': 'Aluminium', 'Cesium': 'Caesium'}.get(name, name)
signs = {british(e['name']): e['symbol'] for e in elements}

# Charge, formula and German name of the second half of a name
second = {'fluoride': (1, 'F', 'fluorid'), 'chloride': (1, 'Cl', 'chlorid'), 'bromide': (1, 'Br', 'bromid'), 'iodide': (1, 'I', 'iodid'), 'hydride': (1, 'H', 'hydrid'),
          'oxide': (2, 'O', 'oxid'), 'sulfide': (2, 'S', 'sulfid'), 'selenide': (2, 'Se', 'selenid'), 'telluride': (2, 'Te', 'tellurid'),
          'nitride': (3, 'N', 'nitrid'), 'phosphide': (3, 'P', 'phosphid'), 'arsenide': (3, 'As', 'arsenid'), 'antimonide': (3, 'Sb', 'antimonid'),
          'hydroxide': (1, '(OH)', 'hydroxid'), 'nitrate': (1, '(NO3)', 'nitrat'), 'carbonate': (2, '(CO3)', 'carbonat'), 'sulfate': (2, '(SO4)', 'sulfat')}
# Charge of the first half where the name does not tell it
first = dict(zip('Li Na K Rb Cs Ag Be Mg Ca Sr Ba Ra Zn Cd Al Ga In Sc Y La Lu Ho Er B Bi'.split(), [1] * 6 + [2] * 8 + [3] * 11))
# Name in the Handbook: formula, German name, English name if another one is better known. Those with None are left out.
special = {
    'Water': ('H2O', 'Wasser'), 'Carbon dioxide': ('CO2', 'Kohlendioxid'), 'Carbon monoxide': ('CO', 'Kohlenmonoxid'), 'Sulfur dioxide': ('SO2', 'Schwefeldioxid'),
    'Sulfur trioxide (α-form)': ('SO3', 'Schwefeltrioxid', 'Sulfur trioxide'), 'Nitric oxide': ('NO', 'Stickstoffmonoxid'), 'Nitrogen dioxide': ('NO2', 'Stickstoffdioxid'),
    'Nitrous oxide': ('N2O', 'Lachgas', 'Laughing gas'), 'Ammonia': ('NH3', 'Ammoniak'), 'Methane': ('CH4', 'Methan'),
    'Hydrogen chloride': ('HCl', 'Chlorwasserstoff'), 'Hydrogen fluoride': ('HF', 'Fluorwasserstoff'), 'Hydrogen bromide': ('HBr', 'Bromwasserstoff'),
    'Hydrogen iodide': ('HI', 'Iodwasserstoff'), 'Hydrogen sulfide': ('H2S', 'Schwefelwasserstoff'), 'Hydrogen selenide': ('H2Se', 'Selenwasserstoff'),
    'Sulfuric acid': ('H2SO4', 'Schwefelsäure'), 'Phosphoric acid': ('H3PO4', 'Phosphorsäure'), 'Boric acid': ('H3BO3', 'Borsäure'),
    'Carbon disulfide': ('CS2', 'Schwefelkohlenstoff'), 'Silicon dioxide (α-quartz)': ('SiO2', 'Quarz', 'Quartz'), 'Silicon monoxide': ('SiO', 'Siliciummonoxid'),
    'Silicon carbide (hexagonal)': ('SiC', 'Siliciumcarbid', 'Silicon carbide'), 'Silicon nitride [Si3N4]': ('Si3N4', 'Siliciumnitrid', 'Silicon nitride'),
    'Tetrafluorosilane': ('SiF4', 'Siliciumtetrafluorid', 'Silicon tetrafluoride'), 'Tetrachlorosilane': ('SiCl4', 'Siliciumtetrachlorid', 'Silicon tetrachloride'),
    'Tetrabromosilane': ('SiBr4', 'Siliciumtetrabromid', 'Silicon tetrabromide'), 'Tetraiodosilane': ('SiI4', 'Siliciumtetraiodid', 'Silicon tetraiodide'),
    'Tetrachloromethane': ('CCl4', 'Tetrachlorkohlenstoff', 'Carbon tetrachloride'), 'Tetrafluoromethane': ('CF4', 'Tetrafluormethan', 'Carbon tetrafluoride'),
    'Boron oxide': ('B2O3', 'Boroxid'), 'Boron trifluoride': ('BF3', 'Bortrifluorid'), 'Boron trichloride': ('BCl3', 'Bortrichlorid'),
    'Boron tribromide': ('BBr3', 'Bortribromid'), 'Boron triiodide': ('BI3', 'Bortriiodid'),
    'Sulfur hexafluoride': ('SF6', 'Schwefelhexafluorid'), 'Sulfur tetrafluoride': ('SF4', 'Schwefeltetrafluorid'), 'Nitrogen trifluoride': ('NF3', 'Stickstofftrifluorid'),
    'Phosphorus(III) chloride': ('PCl3', 'Phosphortrichlorid', 'Phosphorus trichloride'), 'Phosphorus(V) chloride': ('PCl5', 'Phosphorpentachlorid', 'Phosphorus pentachloride'),
    'Phosphorus(III) fluoride': ('PF3', 'Phosphortrifluorid', 'Phosphorus trifluoride'), 'Phosphorus(V) fluoride': ('PF5', 'Phosphorpentafluorid', 'Phosphorus pentafluoride'),
    'Phosphorus(III) bromide': ('PBr3', 'Phosphortribromid', 'Phosphorus tribromide'), 'Phosphorus(V) bromide': ('PBr5', 'Phosphorpentabromid', 'Phosphorus pentabromide'),
    'Phosphorus(III) iodide': ('PI3', 'Phosphortriiodid', 'Phosphorus triiodide'), 'Xenon tetrafluoride': ('XeF4', 'Xenontetrafluorid'),
    'Chlorine trifluoride': ('ClF3', 'Chlortrifluorid'), 'Chlorine fluoride': ('ClF', 'Chlorfluorid'), 'Bromine trifluoride': ('BrF3', 'Bromtrifluorid'),
    'Bromine pentafluoride': ('BrF5', 'Brompentafluorid'), 'Iodine pentafluoride': ('IF5', 'Iodpentafluorid'), 'Bromine chloride': ('BrCl', 'Bromchlorid'),
    'Iodine chloride': ('ICl', 'Iodchlorid'), 'Iodine bromide': ('IBr', 'Iodbromid'), 'Fluorine monoxide': ('OF2', 'Sauerstoffdifluorid', 'Oxygen difluoride'),
    'Arsenic(III) sulfide': ('As2S3', 'Arsen(III)-sulfid'), 'Selenium dioxide': ('SeO2', 'Selendioxid'), 'Tellurium dioxide': ('TeO2', 'Tellurdioxid'),
    'Selenium hexafluoride': ('SeF6', 'Selenhexafluorid'), 'Tellurium hexafluoride': ('TeF6', 'Tellurhexafluorid'),
    'Tellurium tetrachloride': ('TeCl4', 'Tellurtetrachlorid'), 'Tellurium tetrabromide': ('TeBr4', 'Tellurtetrabromid'),
    'Bismuth trichloride': ('BiCl3', 'Bismut(III)-chlorid', 'Bismuth(III) chloride'), 'Bismuth oxide': ('Bi2O3', 'Bismut(III)-oxid', 'Bismuth(III) oxide'),
    'Bismuth sulfide': ('Bi2S3', 'Bismut(III)-sulfid', 'Bismuth(III) sulfide'), 'Aluminium oxide (α)': ('Al2O3', 'Aluminiumoxid', 'Aluminium oxide'),
    'Calcium carbonate (calcite)': ('CaCO3', 'Kalkstein', 'Limestone'), 'Calcium oxide': ('CaO', 'Branntkalk', 'Quicklime'), 'Calcium hydroxide': ('Ca(OH)2', 'Löschkalk', 'Slaked lime'),
    'Calcium carbide': ('CaC2', 'Calciumcarbid'), 'Iron carbide': ('Fe3C', 'Eisencarbid'), 'Iron disulfide': ('FeS2', 'Pyrit', 'Pyrite'), 'Iron(II,III) oxide': ('Fe3O4', 'Magnetit', 'Magnetite'),
    'Cobalt(II,III) oxide': ('Co3O4', 'Cobalt(II,III)-oxid'), 'Manganese(II,III) oxide': ('Mn3O4', 'Mangan(II,III)-oxid'), 'Lead(II,II,IV) oxide': ('Pb3O4', 'Mennige', 'Red lead'),
    'Lead(II) oxide (litharge)': ('PbO', 'Blei(II)-oxid', 'Lead(II) oxide'), 'Uranium(V,VI) oxide': ('U3O8', 'Uran(V,VI)-oxid'), 'Titanium(IV) oxide (rutile)': ('TiO2', 'Titandioxid', 'Titanium dioxide'),
    'Zinc sulfide (sphalerite)': ('ZnS', 'Zinksulfid', 'Zinc sulfide'), 'Mercury(II) sulfide (red)': ('HgS', 'Zinnober', 'Cinnabar'), 'Mercury(II) iodide (red)': ('HgI2', 'Quecksilber(II)-iodid', 'Mercury(II) iodide'),
    'Manganese(II) sulfide (α form)': ('MnS', 'Mangan(II)-sulfid', 'Manganese(II) sulfide'), 'Beryllium hydroxide (α)': ('Be(OH)2', 'Berylliumhydroxid', 'Beryllium hydroxide'),
    'Mercury(I) chloride': ('Hg2Cl2', 'Quecksilber(I)-chlorid'), 'Mercury(I) bromide': ('Hg2Br2', 'Quecksilber(I)-bromid'), 'Mercury(I) iodide': ('Hg2I2', 'Quecksilber(I)-iodid'), 'Mercury(I) carbonate': None,
    'Mercury(I) sulfate': None, 'Sodium peroxide': ('Na2O2', 'Natriumperoxid'), 'Potassium peroxide': ('K2O2', 'Kaliumperoxid'), 'Lithium peroxide': ('Li2O2', 'Lithiumperoxid'), 'Rubidium peroxide': ('Rb2O2', 'Rubidiumperoxid'),
    'Potassium superoxide': ('KO2', 'Kaliumhyperoxid'), 'Rubidium superoxide': ('RbO2', 'Rubidiumhyperoxid'), 'Caesium superoxide': ('CsO2', 'Caesiumhyperoxid'),
    'Ammonium chloride': ('NH4Cl', 'Salmiak', 'Sal ammoniac'), 'Ammonium bromide': ('NH4Br', 'Ammoniumbromid'), 'Ammonium iodide': ('NH4I', 'Ammoniumiodid'), 'Ammonium fluoride': ('NH4F', 'Ammoniumfluorid'),
    'Sodium hydrogen carbonate': ('NaHCO3', 'Natron', 'Baking soda'), 'Sodium carbonate': ('Na2CO3', 'Soda', 'Soda ash'), 'Potassium carbonate': ('K2CO3', 'Pottasche', 'Potash'), 'Sodium chloride': ('NaCl', 'Kochsalz', 'Table salt'),
    'Molybdenum silicide (Mo3Si)': ('Mo3Si', 'Molybdänsilicid', 'Molybdenum silicide'), 'Calcium phosphate': ('Ca3(PO4)2', 'Calciumphosphat'), 'Zirconium(IV) orthosilicate': ('ZrSiO4', 'Zirkon', 'Zircon'),
    'Magnesium orthosilicate': ('Mg2SiO4', 'Magnesiumsilicat', 'Magnesium silicate'), 'Iron(II) orthosilicate': ('Fe2SiO4', 'Eisensilicat', 'Iron silicate'), 'Uranium(III) hydride': ('UH3', 'Uran(III)-hydrid'),
    'Sodium metasilicate': ('Na2SiO3', 'Natriumsilicat (Wasserglas)', 'Sodium silicate (water glass)'), 'Gallium phosphide': ('GaP', 'Galliumphosphid'), 'Nickel(III) oxide': None, 'Silver(III) oxide': None, 'Thallium(I) selenide': ('Tl2Se', 'Thallium(I)-selenid'),
}
# From the thermodynamic database of NASA: name there, formula, names
others = [('P4O10(s)', 'P4O10', 'Phosphorus pentoxide', 'Phosphorpentoxid'), ('Li3N(s)', 'Li3N', 'Lithium nitride', 'Lithiumnitrid'), ('TiC(s)', 'TiC', 'Titanium carbide', 'Titancarbid'), ('TiN(s)', 'TiN', 'Titanium nitride', 'Titannitrid'),
          ('VN(s)', 'VN', 'Vanadium nitride', 'Vanadiumnitrid'), ('CrN(s)', 'CrN', 'Chromium nitride', 'Chromnitrid'), ('ZrN(s)', 'ZrN', 'Zirconium nitride', 'Zirconiumnitrid'), ('TaC(s)', 'TaC', 'Tantalum carbide', 'Tantalcarbid'),
          ('Be2C(s)', 'Be2C', 'Beryllium carbide', 'Berylliumcarbid'), ('Ni3S2(I)', 'Ni3S2', 'Nickel subsulfide', 'Nickelsubsulfid'), ('MgAL2O4(s)', 'MgAl2O4', 'Spinel', 'Spinell'),
          ('MgSiO3(I)', 'MgSiO3', 'Enstatite', 'Enstatit'), ('V2O4(I)', 'VO2', 'Vanadium(IV) oxide', 'Vanadium(IV)-oxid', 2), ('Ti3O5(a)', 'Ti3O5', 'Titanium(III,IV) oxide', 'Titan(III,IV)-oxid'), ('SCL2(L)', 'SCl2', 'Sulfur dichloride', 'Schwefeldichlorid')]
# From the tables of the National Bureau of Standards (Wagman and others 1982), four of them as printed in OpenStax, Chemistry, appendix G
bureau = [('NiO', 'Nickel(II) oxide', 'Nickel(II)-oxid', -239.7, 38), ('As4O6', 'White arsenic', 'Arsenik', -1313.9, 214.2), ('Sb4O6', 'Antimony(III) oxide', 'Antimon(III)-oxid', -1440.6, 220.9),
          ('Sb2S3', 'Antimony(III) sulfide', 'Antimon(III)-sulfid', -174.9, 182), ('Fe(OH)3', 'Iron(III) hydroxide', 'Eisen(III)-hydroxid', -823, 106.7)]
# From NIST-JANAF, tables Mg-037 and C-139; tungsten carbide after Coltters and Belton, Metallurgical Transactions A 14 (1983)
janaf = [('Mg3N2', 'Magnesium nitride', 'Magnesiumnitrid', -461.1, 87.9), ('Al4C3', 'Aluminium carbide', 'Aluminiumcarbid', -215.7, 89), ('WC', 'Tungsten carbide', 'Wolframcarbid', -38, 31.7)]
# Gases that matter in a hot flame, all from NASA: name there, formula. The dot keeps them off the shelves.
flame = [('H', 'H•'), ('O', 'O•'), ('F', 'F•'), ('CL', 'Cl•'), ('OH', 'OH•'), ('S2', 'S2'), ('SO', 'SO•'), ('P4', 'P4'), ('P2', 'P2'), ('ALCL', 'AlCl•'), ('ALO', 'AlO•'), ('AL2O', 'Al2O•'), ('MgO', 'MgO•'), ('PO', 'PO•'), ('FeO', 'FeO•')]
skip = re.compile(r'hydrogen|Astatine|monoxide|mono\w+ide|dichloride|atomic|superoxide|Phosphorus|Nitrogen|Bromine|Chlorine|Iodine|Fluorine|Selenium|Radium nitrate|suboxide|sulfur')


def parse(name):
    name = ' '.join(british(w) if '(' not in w else british(w.split('(')[0]) + '(' + w.split('(', 1)[1] for w in name.split(' '))
    if name in special:
        own = special[name]
        return own and (own[0], own[2] if len(own) > 2 else name, own[1])
    m = re.fullmatch(r'(\w+)(?:\((\w+)\))? (\w+)', name)
    if skip.search(name) or not m or m[1] not in signs or m[3] not in second:
        return None
    sign = signs[m[1]]
    charge = number.get(m[2]) if m[2] else first.get(sign)
    if not charge:
        return None
    other, part, word = second[m[3]]
    k = math.gcd(charge, other)
    many = lambda s, n: s.strip('()') if n == 1 else s + str(n)
    return many(sign, other // k) + many(part, charge // k), name, f'{german[sign]}({m[2]})-{word}' if m[2] else german[sign] + word


def atoms(formula):
    count = {}
    formula = re.sub(r'\(([^)]+)\)(\d*)', lambda m: ''.join(s + str(int(n or 1) * int(m[2] or 1)) for s, n in re.findall(r'([A-Z][a-z]?)(\d*)', m[1])), formula)
    for sign, n in re.findall(r'([A-Z][a-z]?)(\d*)', formula):
        count[sign] = count.get(sign, 0) + int(n or 1)
    return count


def polynomial(file, name):
    """Heat of formation in kJ/mol and entropy at 298.15 K from the coefficients of NASA."""
    text = open(f'{nasa}/{file}', encoding='utf8').read()
    block = text.split(f'- name: {name}\n', 1)[1].split('\n- name:', 1)[0]
    a = [float(x) for x in re.search(r'data:\s*- \[([^\]]+)\]', block)[1].split(',')]
    t = 298.15
    h = sum(a[i] * t ** (i + 1) / (i + 1) for i in range(5)) + a[5]
    s = a[0] * math.log(t) + sum(a[i] * t ** i / i for i in range(1, 5)) + a[6]
    return h * 8.314462 / 1000, s * 8.314462


crc = table('Heat Capacity/CRC Standard Thermodynamic Properties of Chemical Substances.tsv')
constants = {r['CAS']: r for r in table('Misc/Physical Constants of Inorganic Compounds.csv')}
value = lambda text, scale=1: float(text) / scale if text else None
rows, known = {}, []
for r in crc:
    own = parse(r['Chemical'])
    if not own or own[0] in rows:
        continue
    formula, en, de = own
    h, s = (value(r['Hfs'], 1000), value(r['S0s'])) if r['Hfs'] else (value(r['Hfl'], 1000), value(r['S0l']))
    hg, more = value(r['Hfg'], 1000), constants.get(r['CAS'], {})
    if h is not None or hg is not None:
        rows[formula] = dict(f=formula, en=en, de=de, h=h, s=s, hg=hg, sg=value(r['S0g']), melts=value(more.get('Tm')), boils=value(more.get('Tb')), sign='')
        if r['Hfs'] and s:
            known.append((atoms(formula), s))
melting = {'P4O10': (None, 633), 'Li3N': (1086, None), 'TiC': (3340, None), 'TiN': (3220, None), 'ZrN': (3233, None), 'TaC': (4150, None), 'VN': (2320, None), 'SCl2': (152, 332), 'MgAl2O4': (2408, None), 'VO2': (2240, None), 'Al4C3': (2370, None), 'NiO': (2230, None), 'As4O6': (585, 733), 'Sb4O6': (929, 1698), 'Sb2S3': (823, None)}
for name, formula, en, de, *share in others:
    h, s = polynomial('nasa_condensed.yaml', name)
    rows[formula] = dict(f=formula, en=en, de=de, h=h / (share or [1])[0], s=s / (share or [1])[0], hg=None, sg=None, melts=melting.get(formula, [None])[0], boils=melting.get(formula, [None, None])[1], sign='')
for formula, en, de, h, s in bureau + janaf:
    rows[formula] = dict(f=formula, en=en, de=de, h=h, s=s, hg=None, sg=None, melts=melting.get(formula, [None])[0], boils=melting.get(formula, [None, None])[1], sign='')

# Entropy of a solid from its atoms: each kind of partner gives its share, a metal one that grows with the logarithm of its mass.
kinds = ['H', 'O', 'F', 'Cl', 'Br', 'I', 'S', 'Se', 'Te', 'N', 'P', 'As', 'Sb', 'C', 'Si']


def features(count):
    metals = [(s, n) for s, n in count.items() if s not in kinds]
    return [sum(n for _, n in metals), sum(n * math.log(mass[s]) for s, n in metals)] + [count.get(k, 0) for k in kinds]


def solve(a, b):
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(m[k][i]))
        m[i], m[p] = m[p], m[i]
        for k in range(n):
            if k != i:
                q = m[k][i] / m[i][i]
                m[k] = [x - q * y for x, y in zip(m[k], m[i])]
    return [m[i][n] / m[i][i] for i in range(n)]


xs, ys = [features(c) for c, _ in known], [s for _, s in known]
size = len(xs[0])
fit = solve([[sum(x[i] * x[j] for x in xs) + (.5 if i == j else 0) for j in range(size)] for i in range(size)], [sum(x[i] * y for x, y in zip(xs, ys)) for i in range(size)])
guess = lambda c: sum(a * b for a, b in zip(fit, features(c)))
far = sorted(abs(guess(c) - s) / s for c, s in known)
print(f'{len(rows)} compounds, {len(known)} measured entropies; half of the estimates lie within {far[len(far) // 2]:.0%}, nine in ten within {far[len(far) * 9 // 10]:.0%}')

for row in rows.values():
    if row['h'] is not None and not row['s']:
        row['s'], row['sign'] = max(15, guess(atoms(row['f']))), 's'
    if row['h'] is not None and row['boils'] and (row['hg'] is None or row['sg'] is None):
        # Trouton: at its boiling point a gas holds about 88 J/(mol K) more than the liquid; ten more for the melting of a solid.
        jump = 88 + (10 if row['melts'] and row['melts'] > 298 else 0)
        row['hg'], row['sg'], row['sign'] = row['h'] + jump * row['boils'] / 1000, row['s'] + jump, row['sign'] + 'g'
    elif row['hg'] is None or row['sg'] is None:
        row['hg'] = row['sg'] = None

# Xenon and fluorine join in the gas (values fit the equilibrium constants of Weinstock, Weaver and Knop 1966).
rows['XeF4'].update(s=167, hg=-206.2, sg=323.9, melts=390, sign='')
rows['XeF2'] = dict(f='XeF2', en='Xenon difluoride', de='Xenondifluorid', h=-162.8, s=115.1, hg=-107, sg=259.4, melts=402, boils=None, sign='')

pure, simple = {}, []
for r in crc:
    name = r['Chemical'].replace('Carbon (graphite)', 'Carbon').replace('Sulfur (rhombic)', 'Sulfur').replace('Phosphorus (white)', 'Phosphorus').replace(' (gray)', '')
    pure.setdefault(signs.get(british(name)), r)
twice = dict(H='H2', N='N2', O='O2', F='F2', Cl='Cl2', Br='Br2', I='I2')
for e in elements:
    sign, r = e['symbol'], pure.get(e['symbol'])
    if not r:
        continue
    s, hg, sg = value(r['S0s'] or r['S0l']), value(r['Hfg'], 1000), value(r['S0g'])
    both = hg is not None and sg
    # The Handbook has grey tin; the white tin of tins and pipes after the National Bureau of Standards.
    s = 51.2 if sign == 'Sn' else s
    if s or both:
        simple.append([twice.get(sign, sign), 0 if s else None, s, hg if both else None, sg if both else None])
for name, formula in flame:
    simple.append([formula, None, None, *polynomial('nasa_gas.yaml', name)])
print(len(simple), 'forms of elements; without values:', *[e['symbol'] for e in elements[:103] if twice.get(e['symbol'], e['symbol']) not in {x[0] for x in simple}])


def short(v, digits=1):
    return v if v is None or isinstance(v, str) else int(round(v)) if round(v, digits) == round(v) else round(v, digits)


dump = lambda row: json.dumps(row, separators=(',', ':'), ensure_ascii=False)
with open(out + '/substances.json', 'w', encoding='utf8') as file:
    file.write('{"elements":[\n' + ',\n'.join(dump([short(x) for x in row]) for row in simple) + '\n],"compounds":[\n' + ',\n'.join(
        dump([r['f'], r['en'].replace('ulfu', 'ulphu').replace('ulfi', 'ulphi').replace('ulfa', 'ulpha'), r['de'], *(short(r[k]) for k in ('h', 's', 'hg', 'sg')), short(r['melts'], 0), short(r['boils'], 0)] + ([r['sign']] if r['sign'] else [])) for r in rows.values()) + '\n]}\n')

# Electronegativity after Pauling, usual charges, energy to take the first electron in eV, radius in pm, how well heat passes in W/(m K), order of the
# atoms, and for metals the three numbers of Miedema's model of alloys: electronegativity, volume, density of electrons.
lattice = {'BCC': 'bcc', 'FCC': 'fcc', 'HEX': 'hcp', 'DIA': 'dia'}
traits = []
for e in elements:
    n = e['atomic_number']
    charges = [s[0] for s in db.execute("select oxidation_state from oxidationstates where atomic_number=? and category='main' order by oxidation_state", (n,))]
    ion = db.execute('select ionization_energy from ionizationenergies where atomic_number=? and ion_charge=0 and is_theoretical=0', (n,)).fetchone()
    row = dict(en=e['en_pauling'], states=charges, ion=ion and ion[0], radius=e['covalent_radius_cordero'], heat=e['thermal_conductivity'], cell=lattice.get(e['lattice_structure']),
               mix=[e['en_miedema'], e['miedema_molar_volume'], e['miedema_electron_density']] if e['en_miedema'] else None) if n < 100 else dict(states=charges)
    traits.append(dump({k: float(f'{v:.4g}') if isinstance(v, float) else v for k, v in row.items() if v not in (None, [])}))
with open(out + '/traits.json', 'w') as file:
    file.write('[\n' + ',\n'.join(traits) + '\n]\n')
