# Sounds of the vehicles

Every tank, car, train, aircraft, airship, ship, unit, torpedo, mine, bomb, missile and shell of the register has its own sound. Cannons are heard as they fire. The buttons **Engine** (motors, steam, jets), **Under way** (sails, oars, gliders), **March**, **Gallop**, **Run**, **Drop**, **Shot**, **Flight** and **Explosion** on the stage of a model start it, and a line beside them names what is heard. In a 3D sea battle the nearest aircraft and the nearest ship are heard while it plays. In the land battles tanks are heard while they roll, aircraft until their troops have landed, and ships off the coast, on the map and in 3D.

Most of what is heard are real, free recordings: guns, explosions, engines, tracks, screws, steam, hooves, steps, wind and sea, see [Recordings](#recordings). Orbiseum tunes each to the real machine: its pitch follows the firings a second, a gun the calibre and the speed of its shell. What has no free recording, or cannot be loaded, is worked out by the browser from the data of the machine. Some [cars](#recordings-of-cars) have a recording of their own.

The recordings were chosen by title, spectrum and measured loudness, not by ear, and few show the very machine of the model.

## How it works

| File | What it holds |
| --- | --- |
| [motors.js](../src/motors.js) | Engines, and which vehicle has which: number of engines, propeller, gear, track links, speed of the shell, rate of the machine guns. `shipDrive` finds the machinery of a ship |
| [recordings.js](../src/recordings.js), [recorded.js](../src/recorded.js) | The list of the recordings, and which of them is heard for what, at which pitch and strength |
| [recordingFiles.js](../src/recordingFiles.js) | Loads them, each once and only when it is needed |
| [motorSound.js](../src/motorSound.js) | Makes short loops from it and plays them |
| [soundTools.js](../src/soundTools.js) | Filters, knocks and tones that all of them share |
| [motorWorker.js](../src/motorWorker.js) | Makes the loops beside the picture, so that it does not falter |
| [modelTools.js](../src/modelTools.js) | The buttons on the stage |
| [battleSound.js](../src/battleSound.js), [seaView.js](../src/seaView.js) | What is nearest in a battle, how far off and on which side |

The recordings come first; the following says how a sound is worked out where there is none. Under the recording of a tank its own engine and links are still heard softly, so that tanks differ. Footsteps, oars and the beats of a locomotive are single recorded sounds, each laid at its moment.

- **Motors.** Each cylinder is a small blow. Their number, order, angles and the turns a minute give the beat, the litres its depth, and diesel, two-stroke or open exhausts its colour. A radial engine with five or nine cylinders on one crank therefore throbs, and a V12 purrs.
- **Cars** ([carSound.js](../src/carSound.js)) add the rasp of the exhaust and the breath, valves and fan above it. How strong these are in each octave was measured on the recordings below and carried over to the cars without one.
- **Aircraft** add the beat of the propeller tips.
- **Tanks** ([tankSound.js](../src/tankSound.js)) add a rasp at each firing, rough for a diesel, that a telephone gives back too, their fans and the whine of their gears. Tracks clatter in five ways: loud plates without springs up to 1921, fine German links, heavy Soviet links with loose pins, squealing British ones, humming rubber. Weight makes them deeper, and the speed on the page sets their pace. The Abrams whistles, for it has a turbine. A gun is worked out from calibre and speed of the shell: a fast one cracks, a howitzer thumps, then the breech opens and the case falls.
- **Steam.** Paddle wheels, engines with pistons, turbines, turbines with electric drive and a reactor differ in the beat of the pistons, the whine and the turns of the screws. Merchant ships and liners sound their horn as they start, lower for a longer ship. Ships with gas turbines whistle like a small jet.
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

## Recordings

[scripts/recordings.py](../scripts/recordings.py) cuts the originals and writes `src/recordings.js`: mono, 32 kHz, 64 kbit/s, about 4 MB in `public/sounds`. Old film has little above 8,000 Hz and flattens the first moment of a shot, so the upper part and the beginning were raised, tails shortened, mains hum taken out, and the crack of the musket mixed softly under the guns. Loops were cut where end and beginning are alike.

Still worked out: pipes and whistles of rowers and armour. The bursts of a pulse jet are cut into the roar of another jet, and the tone of its own motors stays softly under an electric train.

To add or replace one, put a line into `sources` and `plan` of the script, run it with the name, and name it in `recorded.js`. Only CC0, public domain and CC BY are allowed, for the apps are sold. The page names the sources beside a vehicle that is heard, and `TV/Collections.swift` in the settings of Apple TV.

| File | What is heard | Recorded or published by | Licence |
| --- | --- | --- | --- |
| `gun37` | 37 mm anti-tank gun | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `gun75` | 75 mm gun | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Guns_Artillery) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `gun105` | 105 mm howitzer | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Guns_Artillery) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `gun155` | 155 mm howitzer and 6-inch gun | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Guns_Artillery), [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `gun203` | 8-inch naval gun | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `cannon` | Muzzle-loading cannon | [National Park Service](https://www.nps.gov/subjects/sound/sounds-cannon.htm), [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | Public domain, [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `musket` | Musket and flintlocks | [National Park Service](https://www.nps.gov/subjects/sound/sounds-musket.htm), [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | Public domain, [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `rifle` | Rifle | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `mg` | Rifle, close | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `pistol` | Pistol | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `lock` | Hammer of a gun | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `bolt` | Bolt of a rifle | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_GUNS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `explosion` | Explosions | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Explosions), [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_EXPLOSIONS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `bomb-fall` | Falling bomb | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_EXPLOSIONS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `shell-by` | Shells that fly by | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Explosions) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `splash` | Water | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Water_2) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `sword` | Swords | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Weapons_Swords) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `arrow-hit` | Blows on wood | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Weapons_Swords) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `catapult` | Heavy blows of a wooden wagon | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_VEHICLES) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `thud` | Dull blow | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_EXPLOSIONS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `ratchet` | Ratchet | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_MACHINES) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `bow` | String of a bow | [stephan, PDSounds](https://commons.wikimedia.org/wiki/File:Deep_twang_of_loose_bow_string.ogg) | Public domain |
| `step` | Footsteps on gravel | [Gravity Sound](https://commons.wikimedia.org/wiki/File:Step_in_Gravel_(Gravity_Sound).mp3), [Gravity Sound](https://commons.wikimedia.org/wiki/File:Land_in_Gravel_(Gravity_Sound).mp3), [Gravity Sound](https://commons.wikimedia.org/wiki/File:Footstep_on_Gravel_(Gravity_Sound).mp3) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `chuff` | Narrow-gauge steam locomotive uphill | [David Lawrence (aradlaw), PDSounds](https://commons.wikimedia.org/wiki/File:Steam_engine.ogg) | Public domain |
| `whistle` | Whistle of the locomotive P 8 38 2267 | [Konrad Gutkowski and Julian Blaschke, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_SteamWhistle.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `ship-horn` | Horn of the ship Albatros | [Tvabutzku1234](https://commons.wikimedia.org/wiki/File:Cruise_ship_Albatros_ship_horn.ogg) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `bell` | Bell of the steamship Sołdek | [Monika Widzicka, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_ShipSodekshipsbell.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `oar` | Oars | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Water_2) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `radial` | Avenger torpedo bomber, 14 cylinders | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_04_Aircraft-WWII_Fighters) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `radial-idle` | Fighters of the Second World War, idling | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_04_Aircraft-WWII_Fighters) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `inline` | Piston aircraft at full speed | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Aircraft_Misc) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `inline-idle` | Fokker biplane, idling | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_01_02_Aircraft-Biplanes) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `tank-petrol` | M4 tank | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `tank-diesel` | Bulldozer at work | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `tank-idle` | Bulldozer, idling | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_VEHICLES) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `tracks` | M4 tank passing by, squeaking | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `ship-engine` | Large motor vessel | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_22_Boats) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `boat` | Motor boat | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_22_Boats) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `boat-idle` | Boat engine at medium speed | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_22_Boats) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `launch` | Motorboat Tähti of 1922, 24 hp at 1,200 turns | [Teemu Ahola, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_MSThti.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `hot-bulb` | Hot bulb engine of a boat, 10 hp | [Torsten Nilsson, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_Seffleboatengine.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `loco` | Low-pitched marine engine | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_22_Boats) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `loco-idle` | Diesel train at a halt | [stephan, PDSounds](https://commons.wikimedia.org/wiki/File:Droning_train_motor_on_halt.ogg) | Public domain |
| `car` | Old car at speed | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Cars_2) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `car-idle` | Old jeep, idling | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_15_Tanks_Bulldozers) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `twin` | Motorcycle | [National Park Service](https://www.nps.gov/subjects/sound/sounds-motorcycle.htm) | Public domain |
| `rotor` | Helicopter | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Aircraft_Misc) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `paddle` | Paddle-wheel boat | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_22_Boats) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `steamship` | Steam barge | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_22_Boats) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `steam-engine` | Engine room of the steam tug Rex of 1902, half speed | [Torsten Nilsson, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_Halfspeed.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `steam-engine-fast` | Engine of the steamship Nixe, three cylinders, built in 1939 | [Konrad Gutkowski, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_Steamengineandsignalbell.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `turbine` | Generator building | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_MACHINES) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `wake` | Water at the bow of a boat | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_BOATS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `sea` | Ocean waves | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Water_2) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `wind` | Wind | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_55_56_Weather-Wind) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `timber` | Large wooden ship | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Creaks) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `canvas` | Canvas | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Foley_Props_1) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `gallop` | Galloping horses | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Animals_Horses_3) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `simmer` | Prussian locomotive P 8 38 2267 at a halt | [Konrad Gutkowski and Julian Blaschke, Work With Sounds](https://commons.wikimedia.org/wiki/File:WWS_PrussianpassengersteamlocomotiveP-8.ogg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `rails` | Freight cart on rails | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Carts) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `drum` | Deep drum, from a drum cadence | [United States Navy Band](https://commons.wikimedia.org/wiki/File:Drum_-_Cadence_A.ogg) | public domain |
| `snare` | Military drums | [United States Navy Band](https://commons.wikimedia.org/wiki/File:Drum_-_Cadence_A.ogg) | public domain |
| `rocket-by` | Rockets that fly by | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Aircraft_Misc), [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_AIRCRAFT) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `torpedo-fire` | Torpedo leaving its tube | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_45_Submarine_Effects) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `air-horn` | Horn of a diesel locomotive | [USC Optical Sound Effects Library](https://archive.org/details/Red_Library_Bells_Horns_Whistles) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `horn` | Single horn of a diesel train | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_47_48_49_Trains) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `jet` | Jet engines | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_08_09_10_11_Aircraft-Jets) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `jet-idle` | Jet, idling | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_08_09_10_11_Aircraft-Jets) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `gas-turbine` | Small jet, taxiing | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_08_09_10_11_Aircraft-Jets) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `rocket` | Launch of an Atlas rocket | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_AIRCRAFT) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `electric` | Ride on an electric tram | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_47_48_49_Trains) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `electric-idle` | Electric motor | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_40_Motors) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `torpedo` | Torpedo under water | [USC Optical Sound Effects Library](https://archive.org/details/SSE_Library_BOATS) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `sub-motor` | Motor of a submarine, heard under water | [USC Optical Sound Effects Library](https://archive.org/details/GOLD_TAPE_45_Submarine_Effects) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |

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
| Citroën 2CV | [A 2CV6 Charleston of 1987](https://commons.wikimedia.org/wiki/File:WWS_CITROEN2CV6Charlestonengine.ogg) | Work With Sounds, Technical Museum of Slovenia | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Mini | [A Morris Mini Cooper of 1969](https://commons.wikimedia.org/wiki/File:Morris_Mini_-_engine_and_exhaust_sound_%28YouTube_K-j53v8lwzM%29.opus) | Luciano's Classics | [CC BY](https://creativecommons.org/licenses/by/3.0/) |
| Lamborghini Miura | [A Lamborghini Espada, V12 of the same family](https://commons.wikimedia.org/wiki/File:Lamborghini_Espada_-_engine_and_exhaust_sound_%28YouTube_3D3ryefwttM%29.opus) | NICKATION | [CC BY](https://creativecommons.org/licenses/by/3.0/) |
| Nissan Fairlady 240ZG | [A Datsun 240Z, the export version](https://commons.wikimedia.org/wiki/File:Datsun_240Z_-_engine_and_exhaust_sound_%28YouTube_onKs-1u-Aeo%29.opus) | Played N Faved | [CC BY](https://creativecommons.org/licenses/by/3.0/) |
| Nissan Skyline GT-R R32 | [A Skyline GT-R R34, the later sister, through its gears](https://commons.wikimedia.org/wiki/File:Nissan_Skyline_-_engine_and_exhaust_sound_%28YouTube_96H5NNx74rQ%29.opus) | D9 x | [CC BY](https://creativecommons.org/licenses/by/3.0/) |
| Porsche 911 | [A Porsche 911 R of 1967, the light racing version](https://commons.wikimedia.org/wiki/File:Porsche_911R_%281967%29.ogg) | Edvvc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

No free recording was found of the Benz, the Silver Ghost, the 300 SL, the DS 19 and the Trabant. Of one of a Cadillac Series 62 only wind and a voice can be measured, so the Eldorado keeps its worked out sound. Recordings that forbid commercial use or changes were left out.

## iPhone on silent

An iPhone on silent mutes sounds that a page makes itself. **Fire**, **Engine**, **Under way** and switching on the loudspeaker of a battle are heard all the same, because `ready(true)` in [gunSound.js](../src/gunSound.js) asks for the way of playing that videos have (`navigator.audioSession`). The sound that a battle brings along by itself keeps quiet on silent. WebKit has `audioSession` [from iOS 17 on](https://bugs.webkit.org/show_bug.cgi?id=237322); older ones follow the switch in every case. While such a sound plays, music from another app pauses.

## Adding a vehicle

A new tank, car, train, aircraft or airship needs one line under its id in `tanks`, `cars`, `trains`, `planes` or `airships` of `motors.js`, and its engine in `engines` if it is new. Nation, year, weight (`t`) and speed (`kmh`) of a tank are taken from its facts, so a new one gets tracks, gears and pace of its own without more work. A fan of unusual size is `fan` on its engine. A ship needs nothing: her machinery is read from her type, year and the text on her page. Kinds of motor boats and U-boats stand in `boats`, single boats that differ from their kind in `ownEngines`. The words and numbers on the page count: "Three petrol engines" are heard as three, "nuclear reactors" as a reactor, "Piston engines" as pistons. `oneOff` settles pages that name the engines of a whole class or leave them open.

A unit of a land battle that is no infantry, cavalry or artillery needs a line in `fielded` of `motors.js`, by battle and English name. `null` stands for one without an engine.

`src/motors.test.js` fails and names every vehicle or unit that is missing. On the page a missing one has no button **Engine**.

## Sources and limits

- Looked up: [Maybach tank engines](https://www.panzerworld.com/german-armor-engines), [turns of U-boat screws](http://www.uboatarchive.net/KTB/KTBNotesPropulsion.htm), [Daimler-Benz boat and airship diesels](https://oldmachinepress.com/), [Junkers engines and the G 38](https://www.all-aero.com/), [Somua S 35](https://www.historyofwar.org/), [Char B1 bis and Japanese tanks](https://tanks-encyclopedia.com/), [pitch of ships' horns](https://www.law.cornell.edu/cfr/text/33/86.01).
- The engines of the 33 tanks and armoured cars added on 27 December 2026 are named after [historyofwar.org](https://www.historyofwar.org/), except those of the T-54, T-62 and Ho-Ni I; their litres and turns are from general knowledge.
- The engines of the 27 early tanks and armoured cars are named after the source on the page of each; litres, turns and in part the maker (Mark II Medium, T-18, Tsar Tank, Fiat 2000) are from general knowledge.
- The engines of the 29 half-tracks and armoured cars are named after the source on the page of each; litres of the smaller ones and turns are from general knowledge.
- From general knowledge and not checked one by one: the other engines, sizes and gears of propellers, lengths of track links, speeds of shells, rates of fire, and turns at idle.
- The engines of the trains are named after the source on the page of each, those of the V 200 and the VT 11.5 (Maybach) stand for several that were used. Tones of whistles and horns, length of the rails, pace, litres and turns are from general knowledge.
- Where the engine of a boat is not certain, only its kind is named, such as "Diesel engine". S 2 to S 5 had petrol engines, as [navypedia.org](https://navypedia.org/ships/germany/ger_mb_s2.htm) says.
- Motor boats, looked up on navypedia.org: [British boats of MTB 31's type](https://www.navypedia.org/ships/uk/brit_c_f_mtb31.htm) (Isotta Fraschini, Hall-Scott as built, Packard), [Fairmile D](https://www.navypedia.org/ships/uk/brit_c_f_mtb601.htm), [40-foot coastal motor boats](https://www.navypedia.org/ships/uk/brit_c_f_cmb40.htm) (Thornycroft V-8 or V-12, heard as a V-12) and [American submarine chasers of 1917](https://www.navypedia.org/ships/usa/us_sc_sc1.htm); the MAS boats of the First World War on [naval-encyclopedia.com](https://naval-encyclopedia.com/ww1/italy/motoscafo-armato-silurante.php). From general knowledge: Napier Sea Lion of MTB 1 to 19, Isotta Fraschini of MTB 102, the later MAS and the MS boats, Hall-Scott of Fairmile C, Packard of the PT boats and later gun boats, Mikulin GAM-34 of the Soviet boats, MAN L 11 of S 14 to S 17, MB 502 of S 10 to S 13, and litres and turns of all.
- Diesels of American ships of 1934 to 1950 are heard as a two-stroke with 16 cylinders and 750 turns, which many of them had; others had engines of another make. Which merchant raiders, ammunition and landing ships had diesels, pistons or turbines, where one page covers the class, and the Sulzer diesels of captured French escorts beyond [SG 1](http://www.navypedia.org/ships/germany/ger_esc_sg1.htm) and [SG 14](http://navypedia.org/ships/germany/ger_esc_sg14.htm), are from general knowledge.
- A steamship's machinery follows from her type and year unless her page names it, so a single ship can differ. Where a page leaves it open, the line says that the engine is not known.
- Of the troop carriers of D-Day only the main type is heard: Dakotas for the American landings and the 3rd Parachute Brigade, Stirlings for the 5th Parachute and the 6th Airlanding Brigade. Halifaxes and Albemarles flew too. The tanks at Omaha are heard as Shermans with the radial engine, those of the 21st Panzer Division as Panzer IV. All this is from general knowledge.
- Steps a minute, the drum on the march, the piper, whistle and drum of the rowers, the first bells and boatswain's calls, the horses' irons, and how bombs and shells sound follow general knowledge and were not looked up one by one. The melodies are made up. A drum stands for the infantry of a whole period, though not every regiment drummed alike.
- The five kinds of tracks go by nation and year, not by the single tank. Teeth of gears, size of fans, charges of the guns and falling cases are estimates from general knowledge. Tanks with the same engine and weight, such as Panzer III and IV, still sound much alike.
- How loud the parts are against each other is an estimate.
- Apple TV has these sounds at the models, made by the same code from the same files, which `TV/MotorSound.swift` decodes (`src/tv/motors.js`), and in the battles, where `PassingSound` there plays the nearest aircraft, ship and tank. `scripts/tv-sea.mjs` and `scripts/tv-collections.mjs` pack what is heard of each.
