# Tanks, guns and soldiers

The register [Ships, vehicles and armies](https://h3pdesign.github.io/MapHistory/#ships) holds, besides the [ships](ships.md), 30 tanks of the World Wars, 15 field guns of the Napoleonic Wars and 62 units of soldiers: the Greek world, Rome, and the armies from the Seven Years' War to the Second World War. Each has a model on a base, facts, a short text, links to battles and events, and its sources. The addresses are those of the ships: `#ships?ship=tiger1`, `#ships?type=tank`, `#ships?part=units`. The kinds are `tank`, `cannon`, `greek`, `roman`, `foot` and `horse`, the parts `ships`, `arms` and `units`.

## Files

| File in `src/land` | What it holds |
| --- | --- |
| `units.js`, `arms.js` | Facts and texts in both languages, keys of the sources, events and battles |
| `sources.js` | The sources with their addresses |
| `unitForms.js` | Dress, arms and formation of each unit, in the words of `soldiers.js` |
| `soldiers.js` | Draws figures, horses, headgear, weapons and shields |
| `tanks.js`, `tankKit.js` | Each tank from its own measures, and the parts that all have in common |
| `cannons.js` | Guns from calibre, length of barrel and height of wheels |
| `kit.js` | Shapes, materials and camouflage |
| `register.js` | Puts everything into the shape of the register |
| `eventNames.js` | German titles of the events that are linked |

`src/planeStage.js` shows the models, on a base with earth instead of the rod of the aircraft. To add one, write its facts and its form under the same id, add the German title of a new event, and run `node scripts/land-pictures.mjs`, which draws the missing pictures into `public/army/models`. `src/land/register.test.js` checks that nothing is missing.

## How sure the models are

- **Tanks** have the length, width and height of the sources. For the Tiger II, the IS-2, the Char B1 bis and the Type 97 no size was found in the sources used, and their pages give none. Plan of wheels, turret and gun follow what is generally known of the type. Fittings are simplified, and the paint is one that was in use.
- **Guns** follow calibre, length of barrel and height of wheels where a source gives them. The carriages show the common form of each army. The measures of the Prussian 6-pounder are those of the pattern of 1816.
- **Units** show the usual dress and arms. Shades, small details and part of the arms named come from general knowledge and were not checked one by one. The Don Cossacks had no uniform, and the yellow facings of the British redcoat stand for no certain regiment.
- **Strength** is given only where a source gives it. It is missing for the Thessalian cavalry, the cataphracts, the Prussian, French and British infantry of the Seven Years' War, the 95th Rifles, the Ottoman infantry of 1915 and some others.
- No Wikipedia article was used. German vehicles show the cross, but no swastika.
