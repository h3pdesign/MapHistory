# Sounds of the vehicles

Every tank, car, train, aircraft, airship, ship, unit, torpedo, mine, bomb, missile and shell of the register has its own sound. Cannons are heard as they fire. The buttons **Engine** (motors, steam, jets), **Under way** (sails, oars, gliders), **March**, **Gallop**, **Run**, **Drop**, **Shot**, **Flight** and **Explosion** on the stage of a model start it, and a line beside them names what is heard. In a 3D sea battle the nearest aircraft and the nearest ship are heard while it plays. In the land battles tanks are heard while they roll, aircraft until their troops have landed, and ships off the coast, on the map and in 3D.

Some cars are heard as they really are, in free [recordings](#recordings-of-cars). Every other sound is worked out by the browser from the data of the real machine when it is wanted, so there is no file to load. Nobody has compared these by ear with a running original, and they cannot be as rich as one.

## How it works

| File | What it holds |
| --- | --- |
| [motors.js](../src/motors.js) | Engines, and which vehicle has which: number of engines, propeller, gear, track links, speed of the shell, rate of the machine guns. `shipDrive` finds the machinery of a ship |
| [motorSound.js](../src/motorSound.js) | Makes short loops from it and plays them |
| [soundTools.js](../src/soundTools.js) | Filters, knocks and tones that all of them share |
| [motorWorker.js](../src/motorWorker.js) | Makes the loops beside the picture, so that it does not falter |
| [modelTools.js](../src/modelTools.js) | The buttons on the stage |
| [battleSound.js](../src/battleSound.js), [seaView.js](../src/seaView.js) | What is nearest in a battle, how far off and on which side |

- **Motors.** Each cylinder is a small blow. Their number, order, angles and the turns a minute give the beat, the litres its depth, and diesel, two-stroke or open exhausts its colour. A radial engine with five or nine cylinders on one crank therefore throbs, and a V12 purrs.
- **Cars** ([carSound.js](../src/carSound.js)) add the rasp of the exhaust and the breath, valves and fan above it. How strong these are in each octave was measured on the recordings below and carried over to the cars without one.
- **Aircraft** add the beat of the propeller tips.
- **Tanks** ([tankSound.js](../src/tankSound.js)) add a rasp at each firing, rough for a diesel, that a telephone gives back too, their fans and the whine of their gears. Tracks clatter in five ways: loud plates without springs up to 1921, fine German links, heavy Soviet links with loose pins, squealing British ones, humming rubber. Weight makes them deeper, and the speed on the page sets their pace. The Abrams whistles, for it has a turbine. A gun is worked out from calibre and speed of the shell: a fast one cracks, a howitzer thumps, then the breech opens and the case falls.
- **Steam.** Paddle wheels, engines with pistons, turbines, turbines with electric drive and a reactor differ in the beat of the pistons, the whine and the turns of the screws. Merchant ships and liners sound their horn as they start, lower for a longer ship.
- **Trains** ([trains/sound.js](../src/trains/sound.js)). A steam locomotive puffs four times to a turn of its driving wheels, with three cylinders six times, and the two engines of the Big Boy or the Garratt fall in and out of step. Its wheels and the puffs of its chimney follow the sound, see [Smoke and steam](trains.md#smoke-and-steam). Fast ones are shown and heard at 9 metres a second, as the spokes would seem to turn backwards. At rest water simmers and the air pump knocks. Diesel trains have the cylinders of their engines, electric ones the hum of the wire's current and the whine of the motors. Below run the wheels, with the knock of the joints where rails were bolted. Whistle or horn come first; the first locomotives had none.
- **Sails.** The bow in the waves, the wind around the masts, ropes that each sing their own tone, canvas that flutters and claps, blocks and creaking timber, by the length of the ship. Nothing in it may beat evenly some 10 to 60 times a second or rumble steadily, for either is heard as an engine; `src/motors.test.js` measures the beat. As she gets under way a ship from 1480 on rings her bell, and a warship from 1600 on first pipes with the boatswain's call.
- **Oars** strike the water together. A piper gives the beat on ancient warships, a whistle on later galleys, a drum on Korean and Japanese ships. Longships have none, for nothing is known of one.
- **Units** ([otherSounds.js](../src/otherSounds.js)) march or gallop: gravel under bare feet, leather, nailed boots or rubber, ringing armour, a drum for infantry of the 16th to 19th century, a pipe for Sparta. Horses before about 900 and those of the Mongols go without irons.
- **Torpedoes** are heard as by a hydrophone, with an engine of cold air, heated gas or electricity.
- **Bombs, shells, missiles and mines** ([eventSound.js](../src/eventSound.js)) are heard once, by someone beside the goal. The tone of a bomb follows its speed and drops as it passes. Shells crack and the largest roll like a train, armour rings, a V1 falls silent before its dive, and a V2 strikes before it is heard coming.
- **Rocket launches** of the Moon page roar until the rocket has left the air ([launchSound.js](../src/moon/launchSound.js)). In space nothing is heard.
- **Small loudspeakers.** A telephone gives back little below 450 Hz, so each of these sounds has a part above it, which the tests measure.
- **Muskets, rifles and automatic arms** are worked out sample by sample in [smallArms.js](../src/smallArms.js), each firearm of the soldiers by its lock and cartridge: the match fizzes, the flintlock clicks and its pan flashes before the dull bang, the percussion lock snaps, a rifle with smokeless powder cracks like a whip, then its bolt is worked; submachine guns pop, and automatic arms fire at the rate of their type. A blast of one or two thousandths of a second keeps them apart from cannons, also on the small loudspeaker of a phone. In the battles the year chooses them, in ragged volleys up to 1865, later scattered, with bursts from 1915 on.
- **Bows and crossbows** have the falling tone of the string and its slap, the air along the arrow, the strike far off, then the quiver, the nock on the string and the wood as it bends; the crossbow also clicks as the nut takes the string.
- **Engines before the cannon** ([siegeSound.js](../src/siegeSound.js)) are heard in step with their parts: the click of catch and ratchet, the blow of the arms with the hum of the cord, the sling through the air, creaking timber and rope while they are wound, and the shot as it strikes far off. A large engine sounds deeper.
- **Guns of ships under sail** are worked out shot by shot in [shipCannon.js](../src/shipCannon.js), after the armament in [ship-guns.txt](../data/ship-guns.txt), the heaviest guns on the lowest deck. A 32-pounder is dark and rolls on, a 3-pounder barks. Long guns crack, carronades are short and hollow, bronze rings, forged guns of about 1500 burn slowly. The match fizzes until about 1780, then the flintlock clicks; trucks and breeching follow. Every gun of the broadside is heard from its place on the side, and older crews fire more slowly. Sea battles up to 1861 use the same guns.
  - Without a source for her guns a ship has those usual for her number of guns and her year. That, the charges (a third of the ball for a long gun, about a twelfth for a carronade), bronze up to 1640 and the speed of the crews are general knowledge. Each ship is also tuned a little higher or lower by her name, which is invented so that sisters differ.
- **Guns** sound by calibre, powder and speed of the shell. Fixed and flexible machine guns of aircraft and tanks fire at the rate of their own type.

## Recordings of cars

[recordings.js](../src/cars/recordings.js) names them, [recordingSound.js](../src/cars/recordingSound.js) loads and plays one when **Engine** is pressed. Without a connection the calculated sound takes its place. The page of the car says which car is heard, for some are sisters with the same or nearly the same engine. An engine that was recorded standing runs on until it is stopped, one that drives off is heard once.

[scripts/car-sounds.py](../scripts/car-sounds.py) cuts the originals: mono, 64 kbit/s, 80 to 200 KB, the soft parts raised a little. The versions made from CC BY-SA recordings are under the same licence.

| Page | What is heard | Recorded by | Licence |
| --- | --- | --- | --- |
| Ford Model T | [A Ford Model T, cranked by hand](https://archive.org/details/Red_Library_Cars_3) | USC Optical Sound Effects Library | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| Volkswagen Beetle | [A Beetle 1300 of 1972](https://commons.wikimedia.org/wiki/File:Volkswagen_Beetle_1300_%281972%29_-_engine_and_exhaust_sound_%28YouTube_6eRGDPTtxYI%29.opus) | LUNI Classic Cars | [CC BY](https://creativecommons.org/licenses/by/3.0/) |
| VW Bus “Samba” | [A Beetle with a larger engine of the same kind, 1.6 litres](https://commons.wikimedia.org/wiki/File:WWS_VolkswagenBeetle8211engine.ogg) | Work With Sounds / Technical Museum of Slovenia | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Bugatti Type 35 | [A Bugatti Type 51 of 1931, the later sister with compressor](https://commons.wikimedia.org/wiki/File:Bugatti_Type_51_%281931%29.ogg) | Edvvc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Jaguar E-Type | [A Jaguar D-Type of 1956, a racing car with the same kind of engine](https://commons.wikimedia.org/wiki/File:Jaguar_D-Type_Long_Nose_%281956%29.ogg) | Edvvc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Ferrari 250 GTO | [A Ferrari 250 GT SWB “Breadvan” of 1961, with the same kind of engine](https://commons.wikimedia.org/wiki/File:Ferrari_250_GT_SWB_Breadvan_%281961%29.ogg) | Edvvc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Ford Mustang | [An AC Cobra of 1964, with a Ford V8 of the same family](https://commons.wikimedia.org/wiki/File:AC_Cobra_%281964%29.ogg) | Edvvc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Porsche 911 | [A Porsche 911 R of 1967, the light racing version](https://commons.wikimedia.org/wiki/File:Porsche_911R_%281967%29.ogg) | Edvvc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

No free recording was found of the Benz, the Silver Ghost, the 300 SL, the DS 19 and the Trabant. Recordings that forbid commercial use or changes were left out.

## iPhone on silent

An iPhone on silent mutes sounds that a page makes itself. **Fire**, **Engine**, **Under way** and switching on the loudspeaker of a battle are heard all the same, because `ready(true)` in [gunSound.js](../src/gunSound.js) asks for the way of playing that videos have (`navigator.audioSession`). The sound that a battle brings along by itself keeps quiet on silent. WebKit has `audioSession` [from iOS 17 on](https://bugs.webkit.org/show_bug.cgi?id=237322); older ones follow the switch in every case. While such a sound plays, music from another app pauses.

## Adding a vehicle

A new tank, car, train, aircraft or airship needs one line under its id in `tanks`, `cars`, `trains`, `planes` or `airships` of `motors.js`, and its engine in `engines` if it is new. Nation, year, weight (`t`) and speed (`kmh`) of a tank are taken from its facts, so a new one gets tracks, gears and pace of its own without more work. A fan of unusual size is `fan` on its engine. A ship needs nothing: her machinery is read from her type, year and the text on her page. Kinds of motor boats and U-boats stand in `boats`.

A unit of a land battle that is no infantry, cavalry or artillery needs a line in `fielded` of `motors.js`, by battle and English name. `null` stands for one without an engine.

`src/motors.test.js` fails and names every vehicle or unit that is missing. On the page a missing one has no button **Engine**.

## Sources and limits

- Looked up: [Maybach tank engines](https://www.panzerworld.com/german-armor-engines), [turns of U-boat screws](http://www.uboatarchive.net/KTB/KTBNotesPropulsion.htm), [Daimler-Benz boat and airship diesels](https://oldmachinepress.com/), [Junkers engines and the G 38](https://www.all-aero.com/), [Somua S 35](https://www.historyofwar.org/), [Char B1 bis and Japanese tanks](https://tanks-encyclopedia.com/), [pitch of ships' horns](https://www.law.cornell.edu/cfr/text/33/86.01).
- The engines of the 33 tanks and armoured cars added on 27 December 2026 are named after [historyofwar.org](https://www.historyofwar.org/), except those of the T-54, T-62 and Ho-Ni I; their litres and turns are from general knowledge.
- The engines of the 27 early tanks and armoured cars are named after the source on the page of each; litres, turns and in part the maker (Mark II Medium, T-18, Tsar Tank, Fiat 2000) are from general knowledge.
- The engines of the 29 half-tracks and armoured cars are named after the source on the page of each; litres of the smaller ones and turns are from general knowledge.
- From general knowledge and not checked one by one: the other engines, sizes and gears of propellers, lengths of track links, speeds of shells, rates of fire, and turns at idle.
- The engines of the trains are named after the source on the page of each, those of the V 200 and the VT 11.5 (Maybach) stand for several that were used. Tones of whistles and horns, length of the rails, pace, litres and turns are from general knowledge.
- Where the engine of a boat is not certain, only its kind is named, such as "Diesel engine". The register calls S 2 to S 5 diesel boats; early German motor torpedo boats partly ran on petrol, and this is open.
- A steamship's machinery follows from her type and year unless her page names it, so a single ship can differ. Where a page leaves it open, the line says that the engine is not known.
- Of the troop carriers of D-Day only the main type is heard: Dakotas for the American landings and the 3rd Parachute Brigade, Stirlings for the 5th Parachute and the 6th Airlanding Brigade. Halifaxes and Albemarles flew too. The tanks at Omaha are heard as Shermans with the radial engine, those of the 21st Panzer Division as Panzer IV. All this is from general knowledge.
- Steps a minute, the drum on the march, the piper, whistle and drum of the rowers, the first bells and boatswain's calls, the horses' irons, and how bombs and shells sound follow general knowledge and were not looked up one by one. The melodies are made up. A drum stands for the infantry of a whole period, though not every regiment drummed alike.
- The five kinds of tracks go by nation and year, not by the single tank. Teeth of gears, size of fans, charges of the guns and falling cases are estimates from general knowledge. Tanks with the same engine and weight, such as Panzer III and IV, still sound much alike.
- How loud the parts are against each other is an estimate.
- Apple TV has these sounds at the models, worked out by the same code (`src/tv/motors.js`, `TV/MotorSound.swift`), and in the battles, where `PassingSound` there plays the nearest aircraft, ship and tank. `scripts/tv-sea.mjs` and `scripts/tv-collections.mjs` pack what is heard of each.
