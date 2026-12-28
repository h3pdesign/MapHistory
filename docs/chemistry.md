# Museum of chemistry

`#chemistry` has three wings: the elements, the laboratory, and a table on which visitors combine elements and substances. Code: `src/chemistry.js`, `src/chemistry/`, `src/chemistry.css`; test: `src/chemistry.test.js`.

| Address | Shows |
| --- | --- |
| `#chemistry` | The periodic table as a wall of show cases, and eleven halls |
| `#chemistry?hall=noble` | A hall |
| `#chemistry?element=Au` | An element |
| `#chemistry?part=lab` | The laboratory |
| `#chemistry?lab=flames` | An experiment |
| `#chemistry?part=mix` | The empty table |
| `#chemistry?mix=Na,Cl` | The table with up to three things: signs of elements, formulas, or solutions such as `HCl(aq)` |

## The elements

- `elements.js`: halls, names, what is on show, and the texts, written for this museum. `entry` leads to the discovery in the museum of science.
- `values.json`: mass, order of electrons, density, melting and boiling point, share of the crust, isotopes. Made by `python3 -I scripts/elements.py elements.db src/chemistry/values.json` from the database in the Python package [mendeleev](https://pypi.org/project/mendeleev/) (MIT), which holds values of the CRC Handbook of Chemistry and Physics, IUPAC and NUBASE2020. Values that were only calculated (from element 100 on, and the melting points of astatine and francium) are left out.
- `uses.js`: what an element is good for and where it is dangerous, written for this museum from general knowledge. `traits.json`: electronegativity, ionisation energy, charges, radius, crystal, conduction of heat, from the same database.
- `deeds.js`: the reactions on the page of an element. They are worked out by the rules of the table when the page opens.
- Years of discovery come from the table in `src/labs/chemistry.js` (Royal Society of Chemistry).
- `lines.js`: the visible lines, after the NIST Handbook of Basic Atomic Spectroscopic Data.
- `specimens.js`: the 118 pieces, built by code after photographs and descriptions. Elements that nobody has seen, or only in traces, stand as an empty jar over a detector. The atom shows shells after Bohr, to count the electrons.
- After a change to a piece draw its pictures anew: `node scripts/element_stills.mjs Au`. All of them take about four minutes. The wall uses one sheet of small pictures, `public/chemistry/case.webp`.

## The laboratory

`labList.js` lists the experiments. Each is a function `lab(bench)` in `src/chemistry/labs/`, on the table of `src/labs/bench.js`. `glass.js` draws the glassware on a sheet 400 units high. The laws stand in `laws.js`, so that the test can check them.

| Experiment | Calculated from | Not to be taken literally |
| --- | --- | --- |
| Build a molecule | Free arms of the atoms, repulsion of electron pairs | Lengths of bonds are rounded |
| Colours in the flame | Lines of the free atoms (NIST), bands of molecules (`bands` in `lines.js` names the sources), colours after [webmineral](https://webmineral.com/help/FlameTest.shtml) and [CAMEO](https://cameo.mfa.org/wiki/Flame_test) | Strengths of the bands of boron and phosphorus are estimates; the glow of Mn, Mo, Zn, Sb, Te, Pb, As and Se (`haze` in `fire.js`) is drawn after the colour |
| Metals that burn on water | Heats of formation (CRC Handbook) | The course is drawn after films |
| Mercury on the move | Surface tension .4865 N/m, density 13.53 g/cm³, angle of 140° on glass; height of a wide pool 2·√(σ/ρg)·sin(θ/2) | Particles after Clavet, Beaudoin and Poulin (2005) with a force that makes drops round, speed adjusted to the eye |
| Iron that floats | Archimedes; densities of `values.json` | Waves and drag |
| The beating heart of mercury | Rhythm of a flat drop with n tips, √(n(n²-1)σ/ρr³) after Rayleigh and Lamb, σ = .42 N/m under acid | How fast the skin forms and vanishes, width of the swing |
| Take water apart | Faraday's law, 24.06 l per mole at 20 °C | Gas that dissolves is left out |
| Electricity from two metals | Standard potentials (CRC Handbook), Nernst's law | No resistance inside, wear of the metals sped up, concentrations stand in for activities, magnesium gives less in water. Liquids: sulphates, but nitrates for lead and silver; salt bridge of potassium nitrate, since chloride would precipitate lead and silver |
| Distil alcohol | Antoine's equations and van Laar's, the second constant set so that the azeotrope lies at 95.6 % by mass | Ideal plates |
| Grow crystals | Solubility tables | Number of crystals |
| A reaction in balance | ΔH 57.2 kJ, ΔS 175.8 J/K | Slowed a million times |
| Fast and slow reactions | Hard discs that react above an energy | Scale of energy: a hit has 12 kJ/mol on average, in reality 2.5 |
| The iodine clock | Time = 0.005 / (iodate × hydrogen sulphite) at 23 °C, 29 kJ/mol, measured by a [school class in Salamanca](https://revistas.usal.es/cinco/index.php/2445-1355/article/download/34301/31158/131646); never blue with three times as much sulphite | Course of the sulphite curve. Their runs with thin iodate took up to 1.8 times as long |
| Waves in a dish | Oregonator with two variables (ε 0.05, f 1.4, q 0.002); speed 24 mm/min × √(acid × bromate) after Field and Noyes, as given in a [report of UC San Diego](https://neurophysics.ucsd.edu/courses/physics_173_273/bz_paper.PDF) | Distance between waves; the store never runs out |
| A garden of salts | Height, speed and width of the tubes after [Physics Today](https://physicstoday.aip.org/features/the-fertile-physics-of-chemical-gardens), growth without weight after [American Scientist](https://www.americanscientist.org/article/gardening-in-space) | Path of each tube is chance; a third of the speed without weight is an estimate |
| The silver tree | Standard potentials, charges of the ions, particles that wander until they touch metal | Time |

The solubility of saltpetre and table salt are textbook values that were not compared with a second source. The standard potentials were compared with the [table of LibreTexts](https://chem.libretexts.org/Ancillary_Materials/Reference/Reference_Tables/Electrochemistry_Tables/P1:_Standard_Reduction_Potentials_by_Element): the same within 0.01 V, magnesium within 0.02 V.

The angles at which mercury (140°) and water on clean glass (20°) meet the glass are common textbook values, and so are the two surface tensions; they were not compared with a second source. `drops.js` holds the particles, `mirror.js` draws the dish and mirrors a room in the liquid (WebGL 2). Where that is missing, as on the Apple TV, plain shapes take its place.

A new experiment needs a function, a line in `labList.js`, a line in `before` of `scripts/chemistry_lab_stills.mjs` and its picture: `node scripts/chemistry_lab_stills.mjs ID`.

## The table: what happens if …

`mix.js` is the page, `vessel.js` draws the vessel, `words.js` says what came out, `try.js` decides what happens. The answer comes from one of these, and the page names which:

| Case | Rule |
| --- | --- |
| Elements and substances | The atoms take the arrangement with the lowest Gibbs energy (`react.js`, simplex method with ideal gas mixtures), as soon as it is warm enough to begin. Heat and entropy of formation count as constant. |
| The beginning | Known temperatures in `known.js`; for other pairs an estimate, for solids half of the melting point in kelvins (Tammann). The page says when it is an estimate. |
| The flame | The temperature at which the products hold all the heat. It comes out about ten per cent too high at the hottest flames, because heat capacities rise with temperature: 3055 °C for hydrogen in oxygen, measured about 2800. |
| Two metals | Heat of mixing after Miedema's model. |
| Solutions | Standard potentials and solubility products at 25 °C (`wet.js`). |
| Pairs of elements without data | Formula from the usual charges, heat from a line through the measured compounds of the same partner; half of those lie within 7 to 20 per cent. The page calls it an estimate. |

Ammonia, methane, sulphur trioxide and nitrogen oxides form or fall apart only with a catalyst or great heat, because the energies alone would say otherwise (`react.js`). Explosions, speeds and side reactions in water are not calculated. For dangerous mixtures the page says what happens and why it is dangerous; it gives no recipe, and the amounts are the moles of the equation.

`substances.json` holds 565 compounds and the forms of 104 elements. It is made, with `traits.json`, by `python3 -I scripts/substances.py`; the head of the script names the folders it needs. Sources: the Python package [chemicals](https://pypi.org/project/chemicals/) (MIT) with values of the CRC Handbook, the NASA database in [cantera](https://pypi.org/project/cantera/) (BSD), and single values from the NIST-JANAF tables, typed into the script with their source. Where no entropy was found it is estimated (mark `s`): half of these lie within 10 per cent, nine of ten within 32. Not compared with a second source: nickel oxide, the xenon fluorides, the beginnings in `known.js`.

A new substance: a line in the script, its colour in `looks`, its place in `shelves` of `mix.js`. A new story for a pair: `stories` in `known.js`.

The picture on the start page: `node scripts/museum-covers.mjs chemistry`.
