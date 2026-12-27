# Museum of chemistry

`#chemistry` has two wings. Code: `src/chemistry.js`, `src/chemistry/`, `src/chemistry.css`; test: `src/chemistry.test.js`.

| Address | Shows |
| --- | --- |
| `#chemistry` | The periodic table as a wall of show cases, and eleven halls |
| `#chemistry?hall=noble` | A hall |
| `#chemistry?element=Au` | An element |
| `#chemistry?part=lab` | The laboratory |
| `#chemistry?lab=flames` | An experiment |

## The elements

- `elements.js`: halls, names, what is on show, and the texts, written for this museum. `entry` leads to the discovery in the museum of science.
- `values.json`: mass, order of electrons, density, melting and boiling point, share of the crust, isotopes. Made by `python3 -I scripts/elements.py elements.db src/chemistry/values.json` from the database in the Python package [mendeleev](https://pypi.org/project/mendeleev/) (MIT), which holds values of the CRC Handbook of Chemistry and Physics, IUPAC and NUBASE2020. Values that were only calculated (from element 100 on, and the melting points of astatine and francium) are left out.
- Years of discovery come from the table in `src/labs/chemistry.js` (Royal Society of Chemistry).
- `lines.js`: the visible lines, after the NIST Handbook of Basic Atomic Spectroscopic Data.
- `specimens.js`: the 118 pieces, built by code after photographs and descriptions. Elements that nobody has seen, or only in traces, stand as an empty jar over a detector. The atom shows shells after Bohr, to count the electrons.
- After a change to a piece draw its pictures anew: `node scripts/element_stills.mjs Au`. All of them take about four minutes. The wall uses one sheet of small pictures, `public/chemistry/case.webp`.

## The laboratory

`labList.js` lists the experiments. Each is a function `lab(bench)` in `src/chemistry/labs/`, on the table of `src/labs/bench.js`. `glass.js` draws the glassware on a sheet 400 units high. The laws stand in `laws.js`, so that the test can check them.

| Experiment | Calculated from | Not to be taken literally |
| --- | --- | --- |
| Build a molecule | Free arms of the atoms, repulsion of electron pairs | Lengths of bonds are rounded |
| Colours in the flame | Lines of the free atoms (NIST) | Bands of molecules are missing |
| Metals that burn on water | Heats of formation (CRC Handbook) | The course is drawn after films |
| Take water apart | Faraday's law, 24.06 l per mole at 20 °C | Gas that dissolves is left out |
| Electricity from two metals | Standard potentials (CRC Handbook), Nernst's law | No resistance inside, magnesium gives less in water |
| Distil alcohol | Antoine's equations and van Laar's, the second constant set so that the azeotrope lies at 95.6 % by mass | Ideal plates |
| Grow crystals | Solubility tables | Number of crystals |
| A reaction in balance | ΔH 57.2 kJ, ΔS 175.8 J/K | Slowed a million times |
| Fast and slow reactions | Hard discs that react above an energy | Scale of energy |

The solubility of saltpetre and table salt and the standard potentials are textbook values that were not compared with a second source.

A new experiment needs a function, a line in `labList.js`, a line in `before` of `scripts/chemistry_lab_stills.mjs` and its picture: `node scripts/chemistry_lab_stills.mjs ID`.

The picture on the start page: `node scripts/museum-covers.mjs chemistry`.
