# Sounds of the vehicles

Every tank, aircraft, airship and ship of the register has its own sound. The buttons **Engine** (motors, steam, jets) and **Under way** (sails, oars, gliders) on the stage of a model start it, and a line beside them names what is heard. In a 3D sea battle the nearest aircraft and the nearest ship are heard while it plays.

No sound is a recording. The browser works all of them out from the data of the real machine when they are wanted, so there is no file to load. Nobody has compared them by ear with a running original, and they cannot be as rich as one.

## How it works

| File | What it holds |
| --- | --- |
| [motors.js](../src/motors.js) | Engines, and which vehicle has which: number of engines, propeller, gear, track links, speed of the shell, rate of the machine guns. `shipDrive` finds the machinery of a ship |
| [motorSound.js](../src/motorSound.js) | Makes short loops from it and plays them |
| [motorWorker.js](../src/motorWorker.js) | Makes the loops of a battle beside the picture, so that it does not falter |
| [modelTools.js](../src/modelTools.js) | The buttons on the stage |
| [battleSound.js](../src/battleSound.js), [seaView.js](../src/seaView.js) | What is nearest in a battle, how far off and on which side |

- **Motors.** Each cylinder is a small blow. Their number, order, angles and the turns a minute give the beat, the litres its depth, and diesel, two-stroke or open exhausts its colour. A radial engine with five or nine cylinders on one crank therefore throbs, and a V12 purrs.
- **Aircraft** add the beat of the propeller tips, and tanks the links of their tracks, softer on rubber.
- **Steam.** Paddle wheels, engines with pistons, turbines, turbines with electric drive and a reactor differ in the beat of the pistons, the whine and the turns of the screws. Merchant ships and liners sound their horn as they start, lower for a longer ship.
- **Sails and oars.** Water along the hull, wind in the rigging and creaking timber, by the length of the ship.
- **Guns** sound by calibre, powder and speed of the shell. Fixed and flexible machine guns of aircraft and tanks fire at the rate of their own type.

## Adding a vehicle

A new tank, aircraft or airship needs one line under its id in `tanks`, `planes` or `airships` of `motors.js`, and its engine in `engines` if it is new. A ship needs nothing: her machinery is read from her type, year and the text on her page. Kinds of motor boats and U-boats stand in `boats`. `src/motors.test.js` fails when a vehicle has no engine.

## Sources and limits

- Looked up: [Maybach tank engines](https://www.panzerworld.com/german-armor-engines), [turns of U-boat screws](http://www.uboatarchive.net/KTB/KTBNotesPropulsion.htm), [Daimler-Benz boat and airship diesels](https://oldmachinepress.com/), [Junkers engines and the G 38](https://www.all-aero.com/), [Somua S 35](https://www.historyofwar.org/), [Char B1 bis and Japanese tanks](https://tanks-encyclopedia.com/), [pitch of ships' horns](https://www.law.cornell.edu/cfr/text/33/86.01).
- From general knowledge and not checked one by one: the other engines, sizes and gears of propellers, lengths of track links, speeds of shells, rates of fire, and turns at idle.
- Where the engine of a boat is not certain, only its kind is named, such as "Diesel engine". The register calls S 2 to S 5 diesel boats; early German motor torpedo boats partly ran on petrol, and this is open.
- A steamship's machinery follows from her type and year unless her page names it, so a single ship can differ. Where a page leaves it open, the line says that the engine is not known.
- How loud the parts are against each other is an estimate.
- Apple TV has none of these sounds yet.
