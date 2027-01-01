# Trains in the register

The register [Ships, vehicles and armies](https://orbiseum.com/#ships?part=trains) holds 85 famous trains, from Puffing Billy of 1813 to the Fuxing of today: 35 steam locomotives, 14 with diesel or petrol engines and 36 electric ones. Each is a model on a piece of track, with facts, a short story and sources in English and German. **Engine** starts it: the whistle blows, wheels and rods turn, and the engine is heard. Stephenson's Rocket has [a page of its own](https://orbiseum.com/#history?specials=rocket-engine), and railway guns stand among the guns. [The comparison](ships.md#two-models-side-by-side) shows them without the rails, and only the leading car of whole trains.

## Files

| File | What it holds |
| --- | --- |
| [data.js](../src/trains/data.js) | Facts, texts, events, sources, and the rows of the table |
| [parts.js](../src/trains/parts.js) | What trains share: spoked wheels, coupled engines with rods, boilers, bogies, track, pantographs, and the skin of smooth bodies |
| [steam.js](../src/trains/steam.js), [motors.js](../src/trains/motors.js) | Each train from its own measures |
| [build.js](../src/trains/build.js) | Makes the model for the stage and moves its wheels |
| [plume.js](../src/plume.js) | Smoke and steam while the engine runs, also of steamships |
| [sound.js](../src/trains/sound.js), `trains` in [motors.js](../src/motors.js) | The sound, see [Sounds of the vehicles](sounds.md) |

The models are drawn in the browser, so there is nothing to load but a small picture for the tile. They have 7,000 to 87,000 triangles, and their code is only fetched when one is opened.

## Smoke and steam

A steam locomotive boils water in its own boiler, and the used steam leaves through the chimney with the smoke of the fire. So with **Engine** on:

- **Chimney.** One puff for each beat that is heard: the wheels follow the sound (`turns()` in [motorSound.js](../src/motorSound.js)), and the puffs follow the wheels. Slow and dark at the start, one long cloud at speed, a little smoke at rest. Both chimneys of the Big Boy puff, and the second engine of the Big Boy and the Garratt falls in and out of step as in the sound.
- **Cylinders.** In the first turns the drain cocks blow out the water that gathered there.
- **Safety valve and whistle.** The valve blows at rest, the whistle as it is heard.
- **Colour.** Coal is dark, wood lighter, coke almost white. `fuel` in `trains` of `src/motors.js` names what is not coal.

A press of Stop lets the last cloud drift away. Diesel and electric trains give none, and neither does a device set to less motion. The places are noted in `k.steam` as `chimney()` and `engine()` draw; a chimney drawn by hand is noted in `steam.js` with `Object.assign(k.steam, …)`. All puffs are one mesh of 420 and are loaded with the first press of the button.

## Adding a train

1. Draw it in `steam.js` or `motors.js`, x forwards, in metres, with the top of the rail at y = 0.
2. Add its line to `list` in `data.js`, say in `taken` there what of it is measured, and one to `trains` in `src/motors.js`.
3. `node scripts/train-pictures.mjs` makes the picture for the tile.
4. Name an event of History of the World for it in `data/model-atlas.txt`, see [Themes, events and journeys](ships.md#themes-events-and-journeys).

`src/trains/trains.test.js` and `src/motors.test.js` name what is missing.

## Sources and limits

- Most figures come from [loco-info.com](https://www.loco-info.com/). Where a museum or railway gives its own, that one stands beside it: Science Museum Group, Deutsches Museum, DB Museum, National Park Service, Union Pacific, LNER Encyclopedia, American-Rails.com. The page of each train names its own.
- Smoke and steam: that Adler and Crampton burned coke, how dark each smoke is, and places of valves and whistles are general knowledge. No source says which engine of the Big Boy blows through which chimney, so both blow at every beat. The Apple TV shows no smoke.
- **Measured.** All trains are built to published length, width, height, wheels and distances between axles, as far as a source gives them. The page of each says which of these were found and what is still estimated (`taken` in `data.js`). The Soviet П36 is read off [a drawing with dimensions](https://commons.wikimedia.org/wiki/File:Parovoz_P36_razmeri.jpg) and the nose of the Shinkansen 500 off a photograph with a scale; both are marked as measured (`drawn`), all others as estimated. The Talgo 350, the N700, the Rapi:t and the Fuxing are read off side views that the line camera of [dllu](https://commons.wikimedia.org/wiki/Category:Line_scan_photos_by_dllu) took of passing trains: they show a whole car without perspective and are the best source for modern ones. The E 18 is read off [a drawing with dimensions](https://commons.wikimedia.org/wiki/File:Schnittzeichnung-BRE18.png). How the noses round across the track is estimated, so these stay marked as estimated. Front and colours of the InterCity 125, the Eurostar, the Red Arrow and the Daylight, the tender of Puffing Billy and the sides of the Settebello follow photographs, by eye.
- **Estimated.** The curves of most noses, small parts and exact shades.
- No published height or width was found for most of the older steam engines (their pages say so), the Flying Hamburger, the Crocodile, the GG1, the E 94, the Saxonia, the General, the Metropolitan, Rigi No. 7, Merddin Emrys, the Red Arrow, the Hudson, the CC 7107, the Uerdingen railbus, the 18 201, the class 103, the Rhaetian Crocodile, the Berlin S-Bahn, the 241 P, the Ae 6/6, the VT 18.16 and the IC3; no height for the Shinkansen E5, Doctor Yellow, TGV Duplex, ICE 4, Acela, X 2000, AGV, Taurus and class 101.
- The Pioneer Zephyr is measured on the drawing of Railway Age (1934). Colours and fittings of the Adler follow a photograph of the replica in Nuremberg, bands, windows and lamps of the TGV, ICE 1, ICE 3, and the first Shinkansen photographs of the trains. So do fronts, lamps, windows and paint of the Re 460, Ae 6/6, Frecciarossa 1000, E5, IC3 and of the twelve trains added on 1 January 2027; each page names the train in the photograph.
- The Big Boy is No. 4000 as delivered in 1941. Its length, wheelbases, wheels and boiler diameter are published figures ([Old Machine Press](https://oldmachinepress.com/2016/12/20/union-pacific-4-8-8-4-big-boy-locomotive/), [Union Pacific](https://www.up.com/about-us/history/steam/big-boy-4014), [steamlocomotive.com](https://www.steamlocomotive.com/locobase.php?country=USA&wheel=4-8-8-4&railroad=up)). The places of domes, pipes, pumps, coolers and rails were read off [one photograph of 1941](https://commons.wikimedia.org/wiki/File:Union_Pacific_Big_Boy_4000_1941.JPG), so they are estimated, as are the spaces between the carrying axles and the lower part of the tender.
- Power of steam locomotives is in part an estimate of the source, not a measurement. The table therefore says "about".
- No source with a figure was found for the length of Locomotion No. 1, the Crampton, the Jupiter, the Darjeeling engine and the Norfolk and Western class J, and for the top speed of the Jupiter, the Darjeeling engine and the Big Boy. Their pages leave these rows out.
- Long trains are shown by their leading car. The Flying Hamburger has both of its cars, the Siemens railway one of its three carriages.
- Parts of the texts follow general knowledge: the Rheingold, the run of the Zephyr from Denver, the first days of the Shinkansen, TGV and ICE, the accident at Eschede, the points at Crewe, the melted current collectors of 1955, the kingfisher and the reason for the length of the Eurostar.
- Apple TV shows the same models and facts. `rolling()` in `src/tv/stand.js` works out 40 places of each wheel and rod on one round, and the app moves between them.
