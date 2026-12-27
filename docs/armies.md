# Tanks, guns and soldiers

The register [Ships, aircraft and armies](https://h3pdesign.github.io/MapHistory/#ships) holds, besides the [ships](ships.md), 85 tanks and armoured cars from 1916 to the Leopard 2, 144 guns and engines of war since antiquity, 67 torpedoes, bombs and shells and 86 units of soldiers: the Greek world, Rome, their enemies, warriors and soldiers from the Vikings to Charles XII, and the armies from the Seven Years' War to the Second World War. Each has a model on a base, facts, a short text, links to battles and events, and its sources. The addresses are those of the ships: `#ships?ship=tiger1`, `#ships?type=tank`, `#ships?part=units`. The kinds are `tank`, `cannon`, `greek`, `roman`, `ancient`, `medieval`, `foot` and `horse`, for the weapons `torpedo`, `mine`, `bomb`, `rocket` and `shell`, the parts `ships`, `arms`, `ordnance` and `units`.

## Files

| File in `src/land` | What it holds |
| --- | --- |
| `units.js`, `arms.js`, `moreTankFacts.js`, `moreGuns.js` | Facts and texts in both languages, keys of the sources, events and battles |
| `sources.js` | The sources with their addresses |
| `unitForms.js` | Dress, arms and formation of each unit, in the words of `soldiers.js` |
| `soldiers.js` | Draws the figures: poses, coats, armour and equipment |
| `garment.js` | The surface of a clothed body with its folds. Belts, buttons, pockets and seams are laid on it by height and angle |
| `bodyParts.js`, `headgear.js` | Faces, hands and feet; hats and helmets |
| `weapons.js`, `shields.js`, `horse.js` | Each firearm by its pattern, blades and spears; shields; horses with their tack |
| `tanks.js`, `moreTanks.js`, `newTanks.js`, `tankKit.js`, `tankFit.js` | Each tank from its own measures, the parts that all have in common, and the fittings of each one: tools, ropes, spare links, boxes, aerials |
| `cannons.js` | Guns on wooden carriages from calibre, length of barrel and height of wheels |
| `fineCannons.js` | The same guns as they are seen in the register: carriages of three kinds, barrels with their mouldings, tools |
| `guns.js` | Measures of the steel guns with recoil cylinders and shields, and their light form for the battlefields |
| `fineGuns.js`, `gunFit.js` | The same guns as they are seen in the register, and what only one of them has: form of the barrel, shield, trail, struts |
| `gunKit.js` | Parts that guns share when seen from near: wheels, breeches, muzzle brakes, rivets, sights, ammunition |
| `greatGuns.js` | Guns up to the American Civil War with a form of their own: first guns, bombards, ship guns, mortars; and the parts such guns share |
| `oldGuns.js` | Guns of 1435 to 1900 with a form of their own: great bombards, rockets, Korean and Japanese guns, Rodman, pom-pom |
| `heavyGuns.js` | Guns of the 20th century without two wheels and a trail: mortars, anti-aircraft guns, rocket launchers, railway guns |
| `engines.js` | Engines before the cannon: bolt-throwers, stone-throwers, trebuchets |
| `kit.js` | Shapes, materials and camouflage, and the weave of cloth, leather, fur, mail and scales, painted in the browser |
| `register.js` | Puts everything into the shape of the register |
| `eventNames.js` | German titles of the events that are linked |

`src/planeStage.js` shows the models, on a base with earth instead of the rod of the aircraft. To add one, write its facts and its form under the same id, add the German title of a new event, and run `node scripts/land-pictures.mjs`, which draws the missing pictures into `public/army/models`. `src/land/register.test.js` checks that nothing is missing.

The button **Fire** lets a model shoot. For this the form names each mouth with `muzzle(place, calibre, kind)` of `kit.js`, where kind is `gun`, `burst`, `mg` or `rocket`. The barrel is drawn within `slides(run, …)`, wheels that roll back within `wheels(…)`, rockets within `flies(…)`, and what keeps its place within `stays(…)`. A form without a muzzle gets no button. [firing.js](../src/firing.js) makes flash and smoke for the ships as well, and [gunSound.js](../src/gunSound.js) makes the sound in the browser, without a recording. Rate of fire and speed of the shell come from [motors.js](../src/motors.js), as does the engine of every tank, see [sounds.md](sounds.md). How far a gun runs back, how fast a salvo follows and how long the smoke hangs are estimates, chosen to look and sound right. `src/firing.test.js` fails when a tank or gun has no muzzle.

Soldiers fight with what they hold. Firearms shoot like the guns above. For the others `kit.js` has `swings(…)` for swords, axes and arms that throw, `thrusts(…)` for spears, lances and pikes, and `darts(…)` for what leaves the hand or the bow: arrow, stone, spear, hand grenade. They name a muzzle of calibre 0. A unit without any firearm shows **Attack** instead of **Fire**, and hears a blade or a bow string. `weapons.js` gives each weapon its movement, and the test fails when nobody in a unit can attack. The movements are simplified: the feet stand still, a bow stays drawn, and speed and flight are chosen to be seen, not measured.

## Torpedoes, bombs and shells

`src/land/ordnance.js` holds the 67 weapons with size, weight, texts and sources, `src/land/ordnanceForms.js` draws them. On its own page a weapon lies on a base with a rule of 1 m or 10 cm. To add one, write its line in `list`, its drawing in `ordnanceForms`, and run `node scripts/land-pictures.mjs`.

The field `on` says what carried it: ids of aircraft, tanks and guns, or for ships a rule by navy, years, kind and gun. The rule finds types that fit, not what lay on board on a given day, and the page of the ship says so. From it come the tiles on both pages and the weapons in front of the stand (`src/beside.js`), the three longest. They have the scale of the model, unless they would be too small to see. Then the line below the picture says how many times larger they are drawn.

Estimated are the outer form of the 80 cm shell and the Parrott shell, the size of chain shot and depth charge, and most paints and markings, which changed with year and factory.

## Guns on the battlefields

In the 3D view of a land battle each battery stands on the terrain as a small gun, on a plate with an edge in the colour of its army. It grows with the zoom, points where it fires, and a tap opens the report of its battery. `src/battles/guns.js` says which gun an army has in a battle, `src/battleGuns.js` draws them as rougher copies of the models of the register (`landKit(fine)`), and `src/battleTerrain.js` places them. A new battle with artillery needs an entry there, or `src/land/register.test.js` fails. The choice shows the usual gun of the army, not proven pieces of each battery. The entrenched guns at the Pyramids are shown as an old 24-pounder, and the heavier guns of Crisbecq as that of Longues.

## How sure the models are

- **Tanks and armoured cars** have the length, width and height of the sources. For the Tiger II, the IS-2, the Char B1 bis, the Type 97 and the FCM 36 no size was found in the sources used, and their pages give none. Plan of wheels, turret and gun follow what is generally known of the type. For the KV-2 one source gives a height of 3.94 m; the 3.25 m of another are used, which fit the drawings of the type. The vehicles of `moreTankFacts.js` rest on one source each; the places of their wheels, fittings and paint are estimated, and the tanks after 1945 show one version of many. The width of the T-26 also comes from a second source. Several tanks have equipment that crews usually carried; places of tools, spare links and boxes are typical, not those of a certain vehicle. Fittings are simplified, and the paint is one that was in use. The track links, weld seams, rivets, suspension arms and bolts are drawn by `tankKit.js` for all tanks alike: `joint` says whether plates are welded or riveted, `tread` which kind of link the track has. The number of links and rivets is not counted from the original.
- **Guns** follow calibre, length of barrel and height of wheels where a source gives them. The carriages show the common form of each army. The measures of the Prussian 6-pounder are those of the pattern of 1816.
- **Later guns.** The length of the Prussian C/64 and of the coastal gun C/36 is estimated, as are most wheels and carriages of the 17th and 19th century. So are the barrels of the Armstrong gun, the mitrailleuse, Big Bertha (one source gives the length of the older Gamma howitzer), the 13-inch mortar and the Type 92, and wheels, trails and shields of nearly all guns of the World Wars.
- **The first guns.** The pole and rests of the hand cannon, the block of the Loshult gun, the bed of the bombard and the beams below the Dardanelles gun are added after the usual form. The date of the hand cannon and its measures come from one handbook. The weight of Mons Meg and of the Swedish 3-pounder differs between sources.
- **Engines before gunpowder.** No large one survives whole. Lithobolos, scorpio and ballista follow the rules of Vitruvius (X 10 and 11) for a stone of 40 pounds, a bolt of three spans and a stone of 80 pounds: the hole for the cords gives the size of posts, arms, case and stand. The size of the gastraphetes, the polybolos, the carroballista, the onager, the trebuchets, the springald, the Chinese triple bow and the hwacha is estimated. The range of the trebuchet is that of a rebuilt one at Castelnaud, not of the Warwolf. For the springald the source is a blog that sums up a book of the Royal Armouries.
- **Guns from 1435 to 1900.** Carriages, beds, stands and wheels are estimated for nearly all of them, as are all measures of the leather gun and the Gatling gun, the calibre of the Osaka siege gun (from its ball), the length of the Rodman gun and the barrel of the Long Tom (that of the de Bange gun). The sources disagree on the weight of the Dulle Griet (12.5 or 16.4 tonnes) and of the Malik-i-Maidan (5.5 or 55 tonnes on the same page, so none is given). The reliefs of the Pocket Pistol are not shown.
- **Guns of the 20th century, second row** (`heavyGuns.js` and the later rows of `guns.js`). Calibre and barrel follow the sources; where a source gives the barrel only in calibres, its length is worked out from that. Wheels, trails, shields and mounts are estimated for all of them. So are the barrels of the 17 cm gun 18, the 6-pounder and the 3.7-inch mountain howitzer. Cranes, railings, ladders and bogies of the railway guns are drawn in their usual form, without plans.
- **Guns on wooden carriages seen from near** (`fineCannons.js`). Mouldings, handles, arms in relief, fittings and tools show the usual form of each army and time. They were drawn by eye, partly after photographs, and only the calibre, the length of the barrel and the wheels are measures. The leather gun, the Chinese gun and Shuvalov's howitzer stand on a common carriage of their time.
- **Steel guns seen from near** (`gunFit.js`). Forms of shield, breech, cylinders, wheels and trail were drawn by eye after photographs of guns in museums, not from plans, so places of rivets, handles, sights, tools and the ammunition beside them are typical, not measured. Barrel profiles are estimated between breech and muzzle. The measures in `guns.js` did not change.
- **Great, old and heavy guns seen from near** (`greatGuns.js`, `oldGuns.js`, `heavyGuns.js`). Hoops, ornaments, side of the ship, trucks, tracks, seats, sights and tools were drawn by eye, partly after photographs. Mons Meg stands on the four-wheeled carriage of Edinburgh Castle, and the Tsar Cannon on the ornamental one of 1835; ornaments are simplified.
- **Ship guns** stand on a piece of deck, cut open towards the viewer. Their figures come from the panels on HMS Victory, as copied by a visitor.
- **Units** show the usual dress and arms. Shades, small details and part of the arms named come from general knowledge and were not checked one by one. The Don Cossacks had no uniform, and the yellow facings of the British redcoat stand for no certain regiment. Each army carries its own pattern of firearm; its outline follows the type, small parts are simplified. The numbers and places of pouches, straps and buttons are typical ones. The 24 units added in December 2026 have their arms and numbers from the sources named on their pages; their colours, shields and small gear are typical. No source was read for the coat of the Danish infantryman of 1864, the armour of the samurai is that of the 13th century, the feathered hussars wear their wings on the back plate, the Libyans of Hannibal wear Roman mail as Polybius says, and the Templars wear the closed helmet of the 13th century. Faces are invented, the eagles on plates are simplified, and the tartan shows the colours of the regiment, not its exact sett.
- **Strength** is given only where a source gives it. It is missing for the Thessalian cavalry, the cataphracts, the Prussian, French and British infantry of the Seven Years' War, the 95th Rifles, the Ottoman infantry of 1915 and some others.
- No Wikipedia article was used. German vehicles show the cross, but no swastika.

## The armies compared

[`#armies`](https://h3pdesign.github.io/MapHistory/#armies) sets the armies of four wars side by side, like the [navies](ships.md#the-navies-compared): strength, soldiers and weapons from the register, 59 land battles, 87 generals and the dead. `?war=1`, `2`, `seven` or `napoleon` opens a war.

| File in `src` | What it holds |
| --- | --- |
| `armiesData.js` | Numbers of the armies, the battles and their sources, kept by hand |
| `armiesGenerals.js` | Generals of each army, their texts and battles, kept by hand |
| `armiesPortraits.js` | File, author and licence of each portrait, written by `scripts/generals.py` from `data/generals.txt` |
| `armies.js`, `armies.css` | The page. Its general look comes from `navies.css` |

- **Strength** does not mean the same in each war: men in the field at the start (Seven Years' War), field armies at different dates (Napoleonic Wars, no source counts all six in one year), all men called up (First World War), all armed forces with navy and air force at each year (Second World War). The page says so beside the numbers.
- **Battles** are a choice. Strength and losses come from the source named on each, most of them from the free data set CDB90 and from Bodart; ranges show where sources differ. Losses hold the dead, wounded, missing and captured. A battle of several days stands at the last day that the source counts, but Gorlice, the Brusilov offensive, Caporetto and the landing in Normandy at their first.
- **Missing numbers** are not filled with a guess. Without a full pair of numbers are, among others, the Marne, Gallipoli, Kut, Verdun, Poland, France 1940, Kyiv, Stalingrad, Kursk and Berlin. There is no reliable count for the army of China and no total for the French dead of 1939 to 1945. The Japanese number starts in 1942.
- **Weak sources.** All the dead of the Seven Years' War come from one witness, Frederick II. Those of the Napoleonic Wars are estimates taken from one modern overview.
- **Generals.** The choice is ours and no ranking. Years of life come from Wikidata, where the birth of Kutuzov and Rokossovsky is disputed. The short texts come from general knowledge and were not checked one by one.
- **Colours.** Armies that never stand in one war together share one. Not all can be told apart by colour-blind readers, so every mark also has the name of its army.
