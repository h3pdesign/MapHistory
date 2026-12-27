# Ships in the register

The register [Ships, vehicles and armies](https://h3pdesign.github.io/MapHistory/#ships) also holds [aircraft and airships](#aircraft-and-airships), [famous cars](cars.md) and [tanks, guns and soldiers](armies.md). It shows every ship of the expeditions, the sea battles, the hunt for the Bismarck, and the famous ocean liners, as a coloured model on a stand. A page per ship gives its facts, its story, its voyages and battles, its sources and a note on how sure the look is. Links: `#ships?ship=victory-1795` for one ship, `#ships?period=discovery&type=sail&country=spain&stories&q=columbus` for a filtered wall, `#ships?special=<id>` for a special.

The wall shows the ships in groups with one row of the best known ones each. `order` in the link chooses the order: `kind` (the usual one), `country`, `period`, `year`, `name` or `length`. Without a filter for one type or country, the first three show groups. Ships without a known length stand last in the order by length.

## All models

[The overview](https://h3pdesign.github.io/MapHistory/#models) shows everything the atlas has as a model: the ships, the ships in full detail, aircraft, airships, rockets, spacecraft and rovers, the machines of the steam, diesel and rocket pages, the cities and the battles in 3D. Each tile leads to the place where the model is at home. Links: `#models?kind=airships`, `#models?order=year` or `name`, `#models?q=midway`.

- [modelList.js](../src/modelList.js) reads the data of the galleries, so a new ship, airship, mission, machine or battle appears by itself. Rockets, spacecraft, aircraft of the sea battles and cities have their names in [modelsData.js](../src/modelsData.js). `src/models.test.js` fails when one is missing.
- `node scripts/model-pictures.mjs` draws the pictures no other gallery has, into `public/models`.
- The year of an aircraft of the sea battles is that of its battle, the year of a rocket or spacecraft that of its first flight in this atlas.
- The machines are drawings, not models in 3D. Three landers without a model of their own share one, and its tile says so.

## Aircraft and airships

`#ships?part=planes` shows 160 aircraft, `#ships?part=airships` 20 airships. [airRegister.js](../src/airRegister.js) gathers them, so a new one of these themes appears by itself. Only its country may be missing there; `src/land/register.test.js` says so. The address of one is `#ships?ship=air-` and its id, such as `#ships?ship=air-spirit`.

- Texts, figures and sources are those of [early aviation](aviation.md), the [bombing of Germany](historical-maps.md#bombing-of-germany) and the [Zeppelins](zeppelins.md).
- The 16 aircraft of the sea battles have theirs in [navalPlaneData.js](../src/navalPlaneData.js), mostly after History of War. Figures of the Avenger's speed and range were not found there and are left out, as are some of the early Zero. Her size stands on the poster below.
- Naval aircraft have two models. The battles in 3D fly the small ones of [aircraft.js](../src/aircraft.js), because many are in the air at once. The register, the overview and the Apple TV show the fine ones of [navalPlaneForms.js](../src/navalPlaneForms.js), with engine, glazing, crew, dive brakes, guns, bombs and lettering from [navalPlaneParts.js](../src/navalPlaneParts.js).
- The fine ones are measured on recognition posters of the U.S. Navy from the war (public domain, archive.org): [Dauntless](https://archive.org/details/ARP-028), [Avenger](https://archive.org/details/ARP-024) [Helldiver](https://archive.org/details/ARP-023), [Wildcat](https://archive.org/details/ARP-021), [Hellcat](https://archive.org/details/ARP-018), [Zero](https://archive.org/details/ARP-101), [Marauder](https://archive.org/details/ARP-006), [Aichi D3A](https://archive.org/details/ARP-107), [Nakajima B5N](https://archive.org/details/ARP-105), [Kingfisher](https://archive.org/details/ARP-037), [Arado 196](https://archive.org/details/ARP-091) and [Swordfish](https://archive.org/details/ARP-050). The Yokosuka D4Y and the Aichi E13A follow drawings in the [TAIC manual](https://archive.org/details/japanese-aircraft-performance-characteristics-taic-manual) of 1945 (pages 206B-4 and 205A-4). The posters give the D3A and B5N about 40 cm more length than the books of today. `drawings` in navalPlaneData.js names the one of each type. No drawing from all sides was found for the Devastator and the Seafox, so their outlines follow their known size and general knowledge. The poster of the Marauder shows the later version with longer wings, that of the Zero the early one; `otherVersion` lists both, and the page says so. Cockpit, engine and small fittings of all are general knowledge and simplified; paint and numbers show a typical aircraft.
- The 20 German and British aircraft of the First World War have their texts and figures in [warPlaneData.js](../src/warPlaneData.js), their measures in [warPlaneForms.js](../src/warPlaneForms.js) and rotary engines, guns, landing gear, crosses and roundels in [warPlaneParts.js](../src/warPlaneParts.js). They are built by [earlyPlaneModel.js](../src/earlyPlaneModel.js). Only length and span are taken from the sources; all other measures, paint and most numbers follow general knowledge. Pictures: `node scripts/early-plane-pictures.mjs <id>`. Speeds of the Albatros, the D.VII and the D.H.4 are left out, because the pages used give none or one that does not fit the engine. Dunning's landing, the folding wings of the O/400 and the crew's work in the F.E.2b are general knowledge.
- A new fine model: its form in navalPlaneForms.js, its drawing in `drawings`. `second` holds the lines of the lower wing of a biplane, which is drawn in `extra`. Then `node scripts/model-pictures.mjs plane-<id>`.
- The 28 aircraft from 1930 on, those of the bombing of Germany and the airliners from the H.P.42 to the Boeing 314, have fine models too, in [src/planes](../src/planes), with the same parts. Seventeen are measured on posters of the same series, named in [drawings.js](../src/planes/drawings.js); ten of these show an earlier or a military version. No free drawing from all sides was found for the B-17, Me 262, H.P.42, Dragon Rapide, Electra, Boeing 247, Dewoitine 338, S-42, China Clipper, Empire and Boeing 314: outline after length, span and general knowledge. The Ju 88 is the night fighter G, the numbers on the fins of the P-51 and P-47 are invented. Draw their pictures with `node scripts/plane-pictures.mjs <id>` or `node scripts/early-plane-pictures.mjs`.
- The 35 German and British aircraft from 1930 on that came with the special and experimental types are in [src/planes/more](../src/planes/more): six files of forms, each with a file of facts and sources beside it (`britishWar.js` and `britishWarData.js` and so on). One row there is all a new one needs for the register, the overview and its engine; [data.js](../src/planes/more/data.js) explains the row. Eighteen are measured on posters of the same series ([ARP-039](https://archive.org/details/ARP-039) Spitfire, 046 Hurricane, 047 Typhoon, 055 Beaufighter, 057 Hampden, 058 Blenheim, 048 Sunderland, 087 Ju 87, 096 Fi 156, 085 Do 217, 076 Fw 189, 095 Hs 129, 090 Me 410, 100 BV 141, 099 Me 323, 084 He 111, 097 BV 222, 093 He 177). No free drawing from all sides was found for the others: outline after length, span and general knowledge. Codes and numbers on the fuselages are often only typical ones. The BV 222 is the early version, its speed and range are those of the C; the figures of the Me 264 are those of its design. The Ho 229, Natter and P.1101 have no speed, because theirs was only calculated. The P.1101 is shown finished, which it never was. Size and speed of their engines in [motors.js](../src/motors.js) are general knowledge. Pictures: `node scripts/model-pictures.mjs plane-<id>`.
- The 30 Soviet and Russian aircraft stand in the same folder in the five files `soviet….js`: fighters, bombers, giants, jets and large jets with helicopters. Eight are measured on posters of the same series: [059](https://archive.org/details/ARP-059) Il-2, 060 Pe-2, 061 I-16, 062 Il-4, 064 Pe-8, 065 Yak-1, 068 MiG-3, 070 SB. All others, and every one after 1945, follow length, span and general knowledge; paint and numbers are only typical. For the four modern MiG and Sukhoi with a probe on the nose the sources do not say if the length includes it; the model fits all into the given length. Blades and speed of rotors, gears and rates of fire in [motors.js](../src/motors.js) are general knowledge. The An-225 stands under Ukraine, where it was built.
- Six German aircraft that were planned or begun and never flew are drawn in the same way, see [German Wunderwaffen](armies.md#german-wunderwaffen).
- To keep the models light, `joined` puts all parts with a similar shine into one mesh with the colours in its points. Aim for at most 30 meshes, 65,000 triangles for a fighter and 110,000 for a large aircraft.
- The first years of the Bf 109 G, Ju 88 and He 111 and that of the A6M5 are general knowledge.
- Well-known aircraft without a model yet: French aircraft of the First World War and American jets.

## Two models side by side

`#compare?a=ID&b=ID` shows any two models at their true size: ships, aircraft, airships, cars, trains, tanks, guns, torpedoes, bombs and shells, soldiers, rockets and spacecraft. The page of each model in the register has a button for it. [compareData.js](../src/compareData.js) makes the list from the registers, so a new model appears by itself, [compareStage.js](../src/compareStage.js) draws and [compare.js](../src/compare.js) is the page.

- All models are in metres. Land models are enlarged on their stands, which is taken back. A ship whose published size is more than 1 % off its model, because it borrows that of a sister or of its type, is drawn out to the published length and, over 3 %, beam. Submarines keep the beam of the model, lengths between the perpendiculars and estimated sizes change nothing.
- The camera has no perspective, so the ruler holds everywhere in the picture. One square of the grid is 1, 10 or 100 m. The orange figures are 1.75 m tall.
- The table gives published measures first and marks all others as estimated. Where the model differs by more than 5 %, its own measure stands beside it: tanks with their gun and aerials, airships with their fins. Heights of ships are always those of the model, from the water up. Tiger II, IS-2, Char B1 bis, Type 97 and FCM 36 have no published size.
- Models of spacecraft are about one unit in size. `craftScale` holds the metres of a unit, the published measure behind it and the source. Without a source yet, and marked so: Luna 2, 3, 10, 16 and 17, Mercury, Chang’e 3 to 6, Vikram, Nova-C, the small lander, Lunokhod and Yutu. The catalogue of NASA (nssdc.gsfc.nasa.gov) no longer shows its pages on the Soviet, Chinese and other foreign ones. A new craft needs a row there.
- Nothing moves by itself. A picture is drawn only when something changes, the shadows once for each model, and phones get the lighter aircraft.

## Contents and limits

- 4,315 entries. 109 of them are types: ships whose name is not known, or that go by their captain or city in the battles, share one page for each type and navy.
- A ship that fought in several battles has one page. Same name, same navy and a similar number of guns within 30 years count as the same ship, unless she was lost before. Known exceptions stand in [ships.txt](../data/ships.txt) in the lines with `!`. Other mistakes of this kind are possible, above all in the 17th century.
- About 150 ships have a story written for the register. The others show what the battle says about them and a text on their type.
- Launch year, yard and some sizes of 302 ships of the battles come from [Wikidata](https://www.wikidata.org/) (CC0) in [ship-facts.txt](../data/ship-facts.txt). Only ships with one entry that fits name, navy and time were taken. Each page links its entry. The other facts of a battle come from the sources of [that battle](battles.md).
- The exact type and the guns stand in [ship-guns.txt](../data/ship-guns.txt), whose first lines explain the format. Steel ships go by their class. British ships under sail get their rate from the number of guns, all others are called after deck and guns. [shipGuns.js](../src/shipGuns.js) gives each ship its colour, one scale from grey (light) to red (heavy): under sail by the number of guns, steel ships by the heaviest gun, and each line on a page by its own calibre. The buttons above the register filter by it. For 98 numbers of guns no source is known yet, above all Dutch, Swedish and French ships of the 17th century. Guns under sail are the usual establishment for that number of guns and marked so. Classes without a source in the file were written from general knowledge, and the page says so. For the ironclads and gunboats of 1849 to 1866 and most ships of the journeys the calibres are still missing.
- The dated history of a ship (launch, voyages, stations, refits, end) stands in [ship-history.txt](../data/ship-history.txt), each line with its source. The build reads it into `public/ships/history.json`. So far 308 ships have one: ships of the voyages, British ships from Lecky’s *The King’s Ships* (letters A to J only), American ships from the *Dictionary of American Naval Fighting Ships*, Japanese losses from JANAC. Pages of other ships say that the history is missing.
- Stories were compared with sources in December 2026. A story that no source confirms yet is marked with `unsure` in ships.txt, and the page says so.
- Every page says under Status whether the thing was built, begun but never finished, or only planned. The last two carry a mark on their tile and beside their type, and the list "Built or not" filters by it (`#ships?build=0`, `1` or `2`). The number stands as `b` in an entry of any part of the register: 1 begun, 2 planned, nothing for what was built, prototypes too. In ships.txt and liners.txt it is `state begun` or `state planned`, in kriegsmarine.txt the word `unfinished`, in the data of aircraft, tanks and guns `b` itself.
- Models of sailing and rowed warships show the type of the time and not the single ship. A hundred and fifteen of them have the ship’s own length and beam from [ship-measures.txt](../data/ship-measures.txt), and as many ports on the lowest gun deck as the usual armament for her guns gives. Hull form, heights, stern, rig and paint stay those of the type; the pictures on the wall also do.
- Warships under sail from 1600 to 1850 have a hull by navy and time, eighteen forms in [sailHulls.js](../src/sailHulls.js): Dutch, English, French, Danish and Swedish of the 17th century, Danish and Swedish of about 1710, British and French of about 1750, and British, French, Spanish, Dutch and Danish of about 1800, with the round stern after 1827. Each has its own sheer, tumblehome, stern, galleries, head and carvings, and own sizes for three-deckers, two-deckers and small ships. The battles in 3D use the same hulls. What tells the navies apart comes from [Holmes](https://www.gutenberg.org/ebooks/33098), [van Konijnenburg](https://www.gutenberg.org/ebooks/74360) and [Chatterton](https://archive.org/details/sailingshipsstor00chatuoft); the measures are estimates that fit old pictures and typical sizes, not plans. Navies without a form of their own borrow that of a related navy. Frigates from 1740 to 1840 still share one hull.
- Steel ships follow their class. Ships of the expeditions follow the [drawings on the map](expeditions.md#ships), with the same doubts about colours. Sizes marked as estimated were chosen to fit the type.

## Kriegsmarine

2,040 ships of the Kriegsmarine stand in [kriegsmarine.txt](../data/kriegsmarine.txt) by class: all 1,153 commissioned U-boats, the battleships, armoured ships, cruisers, the Graf Zeppelin, destroyers Z 1 to Z 45, torpedo boats, fleet escorts, minesweepers of 1935, 1940 and 1943, motor torpedo boats, nine auxiliary cruisers, 188 motor minesweepers (R-boats), minelayers, tenders, supply and training ships, and the captured ships that received a German name or number. Bismarck, Prinz Eugen and Admiral Graf Spee have their entry in ships.txt or come from a battle. `#ships?q=Kriegsmarine` shows them all.

- What became of the U-boats stands in [kriegsmarine-uboats-lost.txt](../data/kriegsmarine-uboats-lost.txt). Date, cause and dead follow uboat.net. Attackers, positions and commanders come from the list of the US Navy of 1963 and are used only where cause and date agree, because later research corrected many losses.
- `scripts/ships.mjs` writes launch, commissioning and end into the history. Deployments of the big ships stand in ship-history.txt. Most small ships and boats have no patrols or deployments yet.
- The models show the class. Differences between sisters, rebuildings and camouflage are not shown. The auxiliary cruisers share one freighter.
- Captured ships carry their former name in brackets. `took` is the day they were seized. Data come from german-navy.de, those of the R-boats from navypedia.org. Where one page gives two dates for the same thing, only the month or year is used. The models show the type in the size of the class.
- Missing: S 1, S 6, S 159 to S 166 and other boats never finished or with unclear dates, the R-boats R 1, R 8, R 25 to R 40, R 151 to R 217, R 271 to R 287 and those from R 291 on (their page could not be read), U-boats of foreign navies (UA, UB, UC, UD, UF, UIT), TA 3 to TA 6, ZF 7, the target ship Zähringen, seized Italian and Dutch cruisers that never got a German number, merchant ships used as minelayers apart from those listed, flak ships, barrage breakers, patrol boats, landing craft and midget submarines.
- The models, their pictures and the Battle of the River Plate show the war ensign with the swastika, because the navy flew it: decreed on 5 October 1935 and introduced on 7 November 1935, changed slightly in 1938, in use until 1945 ([Flags of the World](https://www.fotw.info/flags/de1935~w.html), [an ensign in Greenwich](https://rmg.co.uk/collections/objects/rmgc-object-479)). The form is that of 1938; its measures were set by eye, not from the regulation. Older German ships keep the flag of the Empire. Five ships that never came into service (Graf Zeppelin, Seydlitz, Lützow, Z 44, Z 45) carry no flag. Fleet supply ships may have flown another state flag while they had civilian crews; this was not checked. The ensign belongs to the historical record only: keep it off the start page, covers and store pictures. Aircraft, tanks and airships are still shown without the swastika.
- Flags of all models stream aft along the ship, as when she is under way. In the 3D battles ships under steam do the same, bent by the wind; flags of ships under sail follow the wind that fills the sails.
- Small ships fly their ensign on the staff at the stern, larger German ships at the gaff, others at the after mast, submarines at the conning tower or the stern. The size follows the length of the ship.
- `classes` in details.json holds what the ships of a class share. `as` of a ship is the number of its class.

## Ocean liners

82 famous liners from the Sirius and the Great Western of 1838 to the Queen Mary 2 stand in the register, `#ships?type=liner` shows them. The Titanic and the Carpathia came with their voyage; the other 80 are in [liners.txt](../data/liners.txt), each with facts, a story, dated history and sources.

- Every model is built from the length, beam, funnels, masts and houses of her own ship by [linerModels.js](../src/linerModels.js). Places and heights were set by hand after descriptions and photographs, so they are approximate. A ship shows one state of her career only.
- The fittings (boats and davits, ventilators, winches, hatches, skylights, anchors, people) are in [linerParts.js](../src/linerParts.js) and follow the year of the ship: davits, plates, wireless aerials, glass in front of the promenades. Plates, rivets, portholes and doors are painted typically, not counted on a plan.
- Olympic, Titanic and Britannic follow the special number of [The Shipbuilder, 1911](https://archive.org/details/the_shipbuilder_special_numbers_images_201909): forecastle 39 m, poop 32 m, bridge deck 168 m, funnels 7.5 m long, mast heads 62.5 m above the water. The places of the funnels and the number of the Britannic’s great davits are estimates.
- The steamers of the journeys (Titanic, Carpathia, Taimyr, Benjamin Bowring, Polarstern and the types) use the same words in [steamerModels.js](../src/steamerModels.js). A model has between 15,000 and 65,000 triangles.
- The word `form` in liners.txt describes the ship. Places along the ship count from 0 at the stern to 100 at the bow, sizes are metres. Several values are separated by commas, parts of a value by colons.

| Word | Meaning |
| --- | --- |
| `bow`, `stern` | `straight`, `clipper`, `raked` or `sharp`; `counter` or `cruiser` |
| `free`, `sheer` | height of the hull over the water, rise of its ends |
| `hull`, `foot`, `white`, `line`, `belt`, `ribbon` | colour of hull and waterline, height of a white upper strake, coloured lines |
| `fore`, `poop`, `rise`, `ends` | where forecastle and poop begin and end, their height and colour |
| `tiers` | houses as from-to : storeys : width in parts of the beam : roundness in front |
| `kinds` | what each storey of a house is, a letter for each, houses separated by commas: `p` plated side, `h` house with windows, `o` open promenade, `m` promenade half behind glass, `g` behind glass, `b` balconies, `r` recess for the boats, `a` armour without windows; without it the year decides |
| `year`, `name`, `port` | year of the look, usually that of the first voyage; name on the bows; home port under the name on the stern, only where it is known; `_` stands for a space |
| `front`, `house`, `bridge` | usual roundness, colour of the houses, place of the bridge or `none` |
| `funnels`, `tall`, `thick`, `rake`, `oval`, `aside`, `cap` | place : height : length, usual size, slope, shape, twin funnels side by side, `fins` or `lattice` |
| `livery` | company colours of the funnels, listed in `funnelsOf` |
| `masts` | place with rig (`p` pole, `y` furled yards, `q` square sails, `f` fore-and-aft sail) : height; `mast` and `spars` for usual height and colour, `derricks=0` for none |
| `boats`, `boat` | number on each side : house they stand on : from : to; their colour |
| `davits`, `gantries`, `cranes` | `radial`, `welin`, `gravity` or `slung`, usually by the year; girder davits as place : house; places of cranes in pairs |
| `wheels`, `box` | paddle wheels as place : radius, colour of their boxes or `none` for open wheels |
| `cowls`, `ports`, `pools`, `flag` | ventilators, rows of portholes, pools, ensign from `ensigns` in linerParts.js |

To add a liner, add an entry to liners.txt (other steamers go into steamships.txt), run the two commands under [Adding a ship](#adding-a-ship), and look at her page. Her places on the map are in [liner-places.txt](../data/liner-places.txt), see [Famous ocean liners](historical-maps.md#famous-ocean-liners).

## Ironclads and steam warships

The steam warships of 1864 to 1905 in the register (Heligoland, Lissa and the old cruisers of Tsushima) are drawn on their stand by the same builder as the liners, from the forms in [warshipModels.js](../src/warshipModels.js). Guns, turrets and rams are in [warshipParts.js](../src/warshipParts.js). In the battles these ships stay light models from [steelShip.js](../src/steelShip.js), for speed. The Monitor, the Virginia and the wooden steamers of Hampton Roads are in [ironclads.js](../src/ironclads.js), with bolts, life lines and men only on the stand.

The words of the liners apply, and these come in addition. Places count from 0 at the stern to 100 at the bow, bearings in degrees from the bow, sizes in metres.

| Word | Meaning |
| --- | --- |
| `guns` | a row of ports: from-to : guns on each side : height over the water : bore |
| `pivots` | single guns on deck: place : bore : bearing : distance from the middle |
| `turrets` | place : radius : height : bore : bearing : guns : distance from the middle : height of the foot |
| `towers`, `catwalks`, `flying`, `hammocks` | conning towers, bridges across, a flying deck along the ship, hammock nettings |
| `casemate` | armoured box with sloping sides, from-to : height : slope : guns ahead : guns astern |
| `ram`, `sprit`, `gallery` | length of the ram, bowsprit, stern gallery |
| `tripod` | `1` for masts that stand on three legs |
| `band`, `armour` | painted strakes as low : high : colour; plates of the armour as from-to : height |

Famous ironclads and steamers that no battle or journey brings along, from Fulton’s North River Steamboat of 1807 to the Exodus 1947, are in [steamships.txt](../data/steamships.txt), in the same form as liners.txt, each with sources. HMS Warrior, Gloire, Captain, Devastation, Inflexible, Duilio, Huáscar, Dingyuan and Alabama are among them.

Length, beam and number of guns are those of the ship; the places of masts, funnels and ports follow pictures and are approximate.

## Models

[shipStage.js](../src/shipStage.js) puts a model on its stand and lets people turn it. Steel ships of the battles are the models of the 3D battles. Warships under sail are built in [warshipModel.js](../src/warshipModel.js) and rowed and older ones in [oaredModel.js](../src/oaredModel.js), from the same measures as the light models of the 3D battles but with open ports, deck gear, carving, full rigging and crew. They serve the register only. [shipParts.js](../src/shipParts.js) holds the details they share, [sailModels.js](../src/sailModels.js) those of the expeditions' ships. Carving, deck layout, crew and sails set are estimates for the type. A model has up to about 180,000 triangles. Ships of the expeditions are built in [voyageModels.js](../src/voyageModels.js) from the same description that draws them on the map in [ships.js](../src/ships.js). The twelve ships of 1941 are in [atlanticClasses.js](../src/atlanticClasses.js). WebGL is needed on a ship's page only. The wall shows pictures, and they also stand in where there is no WebGL.

The button **Fire** fires the guns of the side that is seen. Ships under sail fire a broadside from the bow aft. Steel ships train their turrets first, then the heavy guns fire before the lighter ones. The guns come from the drawing itself: `yard.guns` in [shipModel.js](../src/shipModel.js), `steelGuns` in [steelShip.js](../src/steelShip.js), `guns` in [voyageModels.js](../src/voyageModels.js) and [uboats.js](../src/uboats.js). A ship without guns in her drawing has no button. Flash, smoke and sound are shared with the tanks and cannons, see [armies.md](armies.md). Calibres are read from the drawn barrels, so they are rough. The button **Engine** or **Under way** lets the ship be heard, see [sounds.md](sounds.md).

The start page shows some of the firing models. They are listed in [startFiring.js](../src/startFiring.js), and `node scripts/firing-pictures.mjs` draws their pictures into `public/start/firing`. No picture there shows the ensign of the Kriegsmarine. `node scripts/register-cover.mjs` draws the picture of the register, `public/start/register.webp`, from six models.

## Adding a ship

A ship without a journey or battle, such as a find or a replica: add its measures and look to [shipFinds.js](../src/shipFinds.js), its text to `ships.txt` under `= find:<name>` and its type to `ship-guns.txt`. The Viking ships of Oseberg, Gokstad, Ladby, Hedeby, Skuldelev and Roskilde, the named ancient biremes and triremes and famous ships such as the Bremen cog, Mayflower, Cutty Sark and Preussen are made this way. No measures were found yet for Hedeby 2, Hedeby 4 and the boat-chamber grave of Hedeby.

Famous sailing ships from the Peter von Danzig to the Gorch Fock of 1958, among them a Dutch fluyt, tea clippers and sail training ships, stand in [navies/sailing.js](../src/navies/sailing.js), their texts in [sailing-ships.txt](../data/navies/sailing-ships.txt) and their guns in [sailing-guns.txt](../data/navies/sailing-guns.txt). A warship under sail without a battle in the atlas needs no drawing of its own: `= war:<name>` in the same file names the hull, paint and flag (`model`), length and beam (`size`) and the number of guns. These models show the hull form of their navy and time, scaled to the size of the ship.

**What is estimated.** Hulls and rigs of the merchant and training ships are types scaled to length and beam. Sails set, small deck details and most colours before 1800 are estimates. Little is known of the shape of the Great Michael, the Mars and the Madre de Deus. Texts with `unsure part` say more than their sources confirm.

**The Sovereign of the Seas** of 1637 has a hull and carvings of her own, `english1637` in [sailHulls.js](../src/sailHulls.js) and [shipCarving.js](../src/shipCarving.js). No plans survive. The model follows the engraving by John Payne and the painting of her stern with Peter Pett. Small figures and the side that neither picture shows are drawn freely. The Royal Sovereign of 1690 is the same ship, rebuilt, and has an entry of her own that links to her.

1. A journey: add the vessel to `vessels` and `lists` in ships.js. The model follows from the drawing. Give its length and beam in `sizes` of voyageModels.js.
2. A sea battle: nothing to do. New battles bring their ships. A new kind of wooden ship needs a line in [ship-types.txt](../data/ship-types.txt).
3. Facts and a story: add an entry to ships.txt, whose first lines explain the format. `node scripts/ships.mjs --list --all` prints the ids of the ships of the battles.
4. Run `node scripts/ships.mjs`, then `node scripts/ship-pictures.mjs`, which draws the pictures that are missing.

A special with drawings of its own for one ship is added in [shipSpecials.js](../src/shipSpecials.js).

## The five Skuldelev ships

[skuldelevModel.js](../src/skuldelevModel.js) builds each ship plank by plank after the published wrecks and the museum's reconstructions. `ships` there holds the measures, `state` which parts the wreck kept. The hulls of 2 and 5 in [skuldelevLines.js](../src/skuldelevLines.js) were measured on the drawings 1:80 of the publication, read to about 2 cm; the other three are curves through the main measures. The drawings are under copyright and not in the repository. The button **What was found** shows the bare hull: dark for what was found, ochre for what was found in part or without a place in the texts used, pale for what is rebuilt. The Apple TV has no such button.

| Ship | From sources | Estimated |
| --- | --- | --- |
| Skuldelev 1 | [Ottar](https://www.vikingeskibsmuseet.dk/en/professions/the-boat-collection/ottar): length, beam, draught, sail, 4 oars, crew, ochre on the sail, tar. [Museum](https://www.vikingeskibsmuseet.dk/en/visit-the-museum/exhibitions/the-five-viking-ships/skuldelev-1): pine planks, decks fore and aft, open hold, 60% kept | 12 strakes, 13 floor timbers, depth, keel, stems, height of the mast |
| Skuldelev 2 | [Publication](https://www.vikingeskibsmuseet.dk/frontend/Dokumenter/Skuldelev2_b.pdf): length, beam, depth, frames 0.70 m apart, 21 aft and 16 forward of the mast, keelson; fig. 42: every strake, keel, both stems, place of the mast 1.2 m forward of the middle; fig. 43: which strakes and frames were found. [Sea Stallion](https://www.vikingeskibsmuseet.dk/en/professions/the-boat-collection/sea-stallion-from-glendalough): 60 oars, sail, yard, mast, painted strakes | heads of the stems (rebuilt in the publication too) |
| Skuldelev 3 | [Roar Ege](https://exarc.net/issue-2020-2/ea/roar-ege-lifecycle-reconstructed-viking-ship) and its [page](https://www.vikingeskibsmuseet.dk/en/professions/education/boats-storage/roar-ege): length, beam, draught, keel, 8 strakes, 5 oar ports, sail, 75% kept, stern lost | widths and slope of the strakes, frames, depth, where the oar ports sit, where the find ends |
| Skuldelev 5 | Publication, [part 1](https://www.vikingeskibsmuseet.dk/frontend/Dokumenter/Skuldelev_5a.pdf) and [part 2](https://www.vikingeskibsmuseet.dk/frontend/Dokumenter/Skuldelev_5b.pdf): length, beam, depth, draught, frames 8A to 7F 0.90 m apart, stringers, oar ports, shields of 80 to 85 cm, carving to port; fig. 31: every strake, keel, both stems; fig. 30: which parts were found. [Helge Ask](https://www.vikingeskibsmuseet.dk/en/professions/the-boat-collection/helge-ask): sail, paint | heads of the stems, height of the mast |
| Skuldelev 6 | [Kraka Fyr](https://www.vikingeskibsmuseet.dk/en/professions/the-boat-collection/kraka-fyr): draught, sail, six strakes and a seventh added later, stems not found. [Museum](https://www.vikingeskibsmuseet.dk/en/visit-the-museum/exhibitions/the-five-viking-ships/skuldelev-6): length, beam, 14 oars at first, 70% kept | widths and slope of the strakes, frames, depth, the four oars left |

Clench nails, deck planks, ropes, cargo, crew and where one plank meets the next are usual for the time and not taken from the wrecks.

## Cook's Resolution

[The special](https://h3pdesign.github.io/MapHistory/#ships?special=resolution) shows side view, lengthwise section, a cross-section that moves along the ship, five decks, stern, lines and bow, and a sheet with enlarged fittings, in two states: spring 1772 with the works built for Joseph Banks, and July 1772 as she sailed.

- The numbers in [plan.js](../src/resolution/plan.js) were measured on pictures of four Admiralty plans in Royal Museums Greenwich: [ZAZ6559](https://www.rmg.co.uk/collections/objects/rmgc-object-86350), [ZAZ6560](https://www.rmg.co.uk/collections/objects/rmgc-object-86351), [ZAZ6561](https://www.rmg.co.uk/collections/objects/rmgc-object-86352) and [ZAZ6562](https://www.rmg.co.uk/collections/objects/rmgc-object-86353). The pictures are under copyright and are not in the repository.
- [draw.js](../src/resolution/draw.js) makes every sheet from these numbers. [A test](../src/resolution/resolution.test.js) compares them with the dimensions written on the plans.
- [detail.js](../src/resolution/detail.js) adds the small work (nails, joints, knees, blocks, tackles, furniture) and [fittings.js](../src/resolution/fittings.js) the enlarged pieces. Most of it is usual for the time and marked so.
- `ink` in [pen.js](../src/resolution/pen.js) turns any sheet into a black and white line drawing. The page has a switch for it, off at first.
- The start page shows `public/ships/resolution/feature.webp`. After a change of the side view, take it anew: left half in colour, right half as line drawing.
- [texts.js](../src/resolution/texts.js) explains each part, says whether it is on the plan, named in the records, worked out or only usual for the time, and gives the source.
- Not certain: some digits in the table of masts and yards, the exact look after the alterations at Sheerness, the gun deck (no plan known), which ports had no gun, and all colours and contents.

## Other ships in full detail

The page itself is [shipDrawing.js](../src/shipDrawing.js) and the same for every ship. All ships but the Resolution are drawn by the tools in [src/shipyard](../src/shipyard).

A ship has a folder there with four files:

1. `plan.js` holds every measured number: deck lines, outlines, waterlines or frames, ports, masts, and the figures written on the plans. `check()` measures the finished drawing. The unit is a foot, x runs from the after end of the gun deck forward, z from the top of the keel upward.
2. `ship.js` puts rooms, hatches, guns and fittings in place and draws what only this ship has, such as stern and figurehead. `shipyard(spec)` from [draw.js](../src/shipyard/draw.js) makes all sheets from it. `o.alt` is a second state of the ship. `enlarged` is the sheet with the fittings.
3. `texts.js` has the sources, how sure each part is, and what is known of this ship only. General words for common parts are in [words.js](../src/shipyard/words.js).
4. `page.js` has the head of the page and the table that compares the drawing with the plans.

[rig.js](../src/shipyard/rig.js) draws masts, yards, ropes and sails and knows the rules printed by David Steel in 1794 for ships without a list of their own. [ornament.js](../src/shipyard/ornament.js) has windows, balusters, carvings and flags. Then add the ship to [shipSpecials.js](../src/shipSpecials.js) with a cover, and to [the test](../src/shipyard/shipyard.test.js). Pictures of plans under copyright are only measured and linked, never added to the repository.

### HMS Victory

- Measured on seven plans in Royal Museums Greenwich, ZAZ0120 to ZAZ0126, at 1:48. They are linked on the page.
- Two states: Trafalgar 1805, and 1765 as built. Hull, decks and ports are the same for both.
- Masts and yards follow Steel's rules, because no list of this ship was found.
- Not certain: the use of single rooms on the orlop, the carvings of 1765, the shades of 1805, furniture and contents.
- The turning model, [victoryModel.js](../src/victoryModel.js), shows her at Trafalgar and takes hull, decks, ports, masts and yards from the same [plan.js](../src/shipyard/victory/plan.js). It carries 104 guns; those of the side that fires run in. One port of the middle deck is shut, because no source found says which one had no gun. Stern, figurehead and boats follow descriptions and what was usual. `model` in data/ships.txt puts it on her page, `fine` in [voyageModels.js](../src/voyageModels.js) names its builder. The battles keep their light model.

### Dannebroge

- Measured on five drawings of Rigsarkivet of 1770 to 1772, shown at [Trap Danmark](https://trap.lex.dk/Dannebroge_(1772)): lines, section with lower deck, hold with orlop, sails with the table of spars, ornaments. Their use is restricted, so they are only linked.
- Unit is the Danish foot of 0.31385 m. The five sheets are tied to each other at the three masts.
- Two states: fitted out in 1774 and stripped as a blockship in 1801. `stripped` in ship.js holds what changes.
- Not certain: single words of the room names, calibres, colours, and how far she was cut down for 1801.

### HMS Endeavour

- Measured on four draughts at Greenwich: ZAZ7844 (profile with decks), ZAZ6588 (frames and waterlines), ZAZ6593 (decks of July 1768) and ZAZ6594 (decks and table of spars of October 1771).
- Rooms carry `when`: false for 1768, true for 1771.
- She has open rails. `over` draws them, `open` on a battery draws a gun without a port.
- Not on any draught: the stern from behind, places of the ten carriage guns, colours.

### HMS Bounty

- Measured on ZAZ6665 (profile, body plan, waterlines), ZAZ6668 (decks as fitted, November 1787) and ZAZ6666 (racks for the pots, 1790). ZAZ6667 shows a first plan of June 1787 that was changed.
- The garden is a fixture with its own `long`, `cross` and `plan` drawings, once with plants (April 1789) and once with empty pots.
- Breadth is 24 ft 10 in on the draught and 24 ft 3 in in Bligh's book. The lines give the smaller figure.
- Not on the draughts used: the stern from behind, places of the four guns, colours. Most spars follow Steel's rules.

### USS Constitution

- Measured on the draught of 1794 (tracing No. 14925) and on plans of the Boston Navy Yard of 1927 to 1931: inboard profile 27772, spar deck 24422, gun deck 24423, orlop 22673, spars and rigging 21227. The [USS Constitution Museum](https://ussconstitutionmuseum.org/discover-learn/modeler-resources/) publishes them. They are linked, not copied.
- Deck heights follow the figures written on the draught, not the plan of 1931, where the decks lie about a foot higher.
- Two states: the war of 1812 and the first cruise of 1798 with Hercules, yellow streak and netting.
- Not certain: rooms as they were in 1812 (the plans are of 1931, none was found for the berth deck), carvings, which spar deck ports had guns.

### Fram

- Measured on the three plates in Colin Archer's paper of 1900, [The Norwegian North Polar Expedition, vol. 1](https://archive.org/details/norwegiannorthpo01framuoft): lines, sections with deck plan, sails. The copy of Cornell University (cu31924012205765) shows plate II whole. Texts from there and from Nansen's [Farthest North](https://www.gutenberg.org/ebooks/30197).
- Two states: under sail in 1893, and frozen in the ice in 1894 with the funnel lowered, the rudder hoisted and the windmill set up.
- `sink` gives the depth of a keel that lies deeper aft, `ownRig` replaces single ropes, `deadwood` and `rudder.own` replace those parts, `flat` marks a band that is only paint.
- Not certain: top of the fore mast (in the fold of the book), colours (from black and white photographs), form of the windmill, places of the small boats, contents of the rooms, flag with or without the mark of the union.

### Vasa

- Measured on the survey drawings of the raised ship printed in a [thesis of 2014](https://www.diva-portal.org/smash/get/diva2:757931/FULLTEXT01.pdf) (pages 62 to 67): lengthwise section, plan of the hold, main section of 1962, twelve sections of the hold. Rig after [Sam Svensson](https://digitaltmuseum.se/011024643967/ritning). They are linked, not copied.
- Unit is the Swedish foot of 0.2969 m, x runs from the sternpost. The scan is stretched in height by about 4.6 percent, so both directions have a scale of their own.
- Two states: ready for sea in August 1628, and the brown ship of the museum with lower masts only.
- [carving.js](../src/shipyard/vasa/carving.js) draws lions, warriors, galleries and the stern, after photographs of the painted model. `round` on a battery gives round ports, `metal` guns of bronze, `tones` the colours of the body plan.
- She sailed no journey and fought no battle of the atlas, so her entry in ships.txt names the year 1628 itself.
- Not certain: shape above the hold away from the main section, ports in the middle of the ship, upper masts, shades, use of the rooms in hold and orlop, gratings, flags.

### HMS Beagle

- No plan of the Beagle herself is known. Measured on plans of her class at Royal Museums Greenwich: ZAZ5135 (inboard profile and decks), ZAZ5138 (sheer, waterlines, stern), ZAZ5140 (body), with the room names of ZAZ4855, used at Woolwich in 1817. The poop cabin follows its own plan with Darwin's notes in Cambridge University Library. Spars from [Edye, 1832, page 111](https://archive.org/details/calculationsrel00edyegoog/page/111/mode/1up). They are linked, not copied.
- Two states: a bark on the voyage of 1831 to 1836, after [FitzRoy's Narrative](https://archive.org/details/b33288136_0002) and P. G. King's section, and the brig as built in 1820 with a flush deck.
- `stripped.dressed` keeps sails and yards in the second state and gives it a rig of its own, `gaff.on` names the mast with the gaff, `gaff.boom` draws a boom, `metal` can differ from battery to battery, `waist` and `boats` can be functions of the state.
- Not certain: size of mizzen mast and spanker, height of poop and forecastle, lower deck on the voyage, place of galley and chronometers, figurehead, colours. King drew from memory, so only the order of his rooms is used.

### Fregatten Jylland

- Measured on plans of the class in Rigsarkivet, [Orlogsværftets tegninger, group G](https://arkivalieronline.rigsarkivet.dk/da/billedviser?epid=17149179#190444,31922330): sheer plan (G 1859), midship section of the three sisters (G 1862), section, decks and hold of the Niels Juel (G 1863 to G 1875). Stern, figurehead, the 18 hits and the sail plan are in [Steensen's book](https://www.marinehist.dk/orlogsbib/s/Steensen-FregJylland.pdf). They are linked, not copied. The archive stops answering after many sheets, so open only a few at a time.
- All measures are Danish feet, x from the rudder post. Two states: under sail with the screw lifted and the funnel lowered, and the battle of 1864 under steam with the hits marked.
- Not compared yet: the later plans of the Jylland herself (G 1876 to G 1896). Not certain: side of the cylinders, place of the bridge, places of the rifled guns of 1864, use of small rooms, colours inside.

## The Bismarck

[The special](https://h3pdesign.github.io/MapHistory/#ships?special=bismarck) shows side view (grey or with the Baltic stripes), lengthwise section, a cross-section at any frame, the superstructure deck by deck, the deck from above, the armour and turret Anton with shells, plane, propeller and rudder.

- Measured on the general plans of the yard, [Blohm & Voss ship 509, 1:200, 16 sheets](https://archive.org/details/yn509bogp193x) from the Bundesarchiv (RM 25). They are linked, not copied. They are stamped "Vorläufige Zeichnung" and "Unberichtigt", so the finished ship may differ in details.
- [plan.js](../src/shipyard/bismarck/plan.js) holds the hull (twelve cross-sections, deck edge, stem, stern, limits of the 22 sections), [yard.js](../src/shipyard/bismarck/yard.js) the superstructure, guns, rooms and the plans of its decks. Metres: x is the frame, counted from the after end of the waterline, z the height above the keel. [A test](../src/shipyard/bismarck/bismarck.test.js) compares the hull with the figures of José M. Rico's pages at [kbismarck.com](https://www.kbismarck.com/), which also give the armour. The area of the waterline comes out 2.4 percent smaller than published.
- Not on the plans: radar, the two mounts with four 2 cm barrels, boats, paint. In the special the places of the boats are assumed. Windows, doors, furniture and machines are placed freely, and marked so.
- [page.js](../src/shipyard/bismarck/page.js) sets `foot: 1`, so that [shipDrawing.js](../src/shipDrawing.js) gives metres only.

## Steel ships in detail

Further large warships use one shared drawing, [src/shipyard/steel](../src/shipyard/steel/): [hull.js](../src/shipyard/steel/hull.js) builds the hull from measured half-breadths, [fit.js](../src/shipyard/steel/fit.js) and [parts.js](../src/shipyard/steel/parts.js) hold guns, planes, screws and the contents of rooms, [draw.js](../src/shipyard/steel/draw.js) makes the seven sheets, [words.js](../src/shipyard/steel/words.js) the words every ship shares. The view from above and the outlines of the cross-section take what stands above the deck from the model of the ship in the register.

The side view and the lengthwise section do not: the models are too simple for that. Every ship has a `profile.js`, traced on the longitudinal section or outboard profile of her yard. [profile.js](../src/shipyard/steel/profile.js) is the pen for it: places are pixels of the plan, and four numbers (place aboard, pixels per metre, row of the keel, skew of the sheet) turn them into metres. Check these four on turrets, perpendiculars and waterline before tracing. [german.js](../src/shipyard/steel/german.js) has the turrets, guns, directors and boats that the German ships share. What is later than the plan or missing on it is named at the top of the file.

- A new ship needs a folder with `ship.js` (measures), `texts.js` (words, sources, history, doubts) and `page.js`, a line in [shipSpecials.js](../src/shipSpecials.js) and [startShipDetails.js](../src/startShipDetails.js), a cover and a line in [steel.test.js](../src/shipyard/steel/steel.test.js), which compares the hull with the published figures and asks for words and sources for every part.
- Iowa: measured on the [Booklet of General Plans of the Missouri, 1944](https://archive.org/details/bb63bogp1944). The plans are linked, not copied. There are no cross-sections in them, so the hull below the water follows its outlines on five decks. Sheet 5 was not seen. Side view after sheets 3 and 4.
- Admiral Graf Spee: measured on the [plans of the naval yard at Wilhelmshaven, 1934](https://archive.org/details/yn124bogp1934), with 21 cross-sections, five decks and the longitudinal section. Rooms keep their German names. `base` is the waterline of the plan, `water` the one drawn, `asPlanned` keeps a room on its own side. Sources differ on the armour, see the page. Catapult, aeroplane, boats and the 10.5 cm guns are not on the longitudinal section (sheet 14).
- Tirpitz: measured on the [plans of the naval yard at Wilhelmshaven, 1939](https://archive.org/details/yn128bogp1939), with all decks, the longitudinal section and the side view. Her 28 cross-sections lie within about 5 cm of the hull of the Bismarck, so that form is used at the frames of her own plan. The plan is older than the finished ship: it has the cranes one deck lower and no funnel cap, which is drawn after photographs.
- Scharnhorst: measured on the [plans of the naval yard at Wilhelmshaven, 1936](https://archive.org/details/yn125bogp1936), with 27 cross-sections, nine decks and the longitudinal section. Rooms keep their German names. The plan shows her before the refit of 1939; bow, funnel cap and mainmast are drawn as after it.
- Prinz Eugen: measured on the [plans of the Germaniawerft in Kiel, 1937](https://archive.org/details/yn564ga1937), with 25 cross-sections, eleven decks and the longitudinal section. Rooms keep their German names. The belt stands inside the bulge, so its plates use insets, and the slopes of the armoured deck end at its foot (third value of the slope). The raking bow and the funnel cap follow her later look.
- Mauretania, the first liner: measured on the [general arrangement of Swan Hunter, 1907](https://archive.org/details/yn735wga1907), a small print with a profile and eight decks but no cross-sections. The form below the lower deck is assumed. Rooms stand in `rooms.js` as groups of equal cabins. What liners share (furniture, coal-fired boilers, davits, cowls, the last sheet) is in [liner.js](../src/shipyard/steel/liner.js). A ship with `details` has no sheet on armour.
- Titanic: measured on plates III to VI of [The Shipbuilder, June 1911](https://archive.org/details/the_shipbuilder_special_numbers_images_201909), a profile, a side elevation and ten decks drawn for both sisters, without cross-sections. The hull below the tank top is assumed and about 4 % too heavy. What only the Titanic had follows descriptions: the screen on deck A, cabins and windows of deck B (`windows` in `profile.js` derives them from the rooms), the Café Parisien. `tall` keeps the empty space above the cross-section small.

## Models after plans and photographs

- Admiral Graf Spee, Deutschland and Admiral Scheer: [panzerschiffe.js](../src/panzerschiffe.js), measured on the general plans 1:200 of [ship 124, Wilhelmshaven](https://archive.org/details/yn124bogp1934) and [ship 219, Deutsche Werke Kiel](https://archive.org/details/yn219bogp193x). No plan of the Scheer was found.
- Bismarck and Tirpitz: [atlanticClasses.js](../src/atlanticClasses.js) takes hull and superstructure from the files of the special above. Boats, and the cranes of the Tirpitz, follow [the plans of the Tirpitz](https://archive.org/details/yn128bogp1939).
- Iowa and New Jersey: [iowa.js](../src/iowa.js), measured on US Navy plans in the public domain: the [Booklet of General Plans of the Missouri, 1944](https://archive.org/details/bb63bogp1944) and the [docking plan of BB 61 to 64](https://archive.org/details/bb61classgad194x). Frames are four feet apart. State of 1944: open bridge round the conning tower and no 40 mm mount on turret 2, after [photographs](https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-usn/usnsh-i/bb61.htm) and the [New Jersey State Library](https://dspace.njstatelib.org/items/9923a2df-06d0-4987-a3ca-3dcbdf3a5767). The waterline forward and aft is partly estimated, places of the light guns are the Missouri’s, and the camouflage (Measure 32, Design 1B) is not drawn.
- Yamato and Musashi: [yamato.js](../src/yamato.js), measured on photographs of the US Navy (trials 1941, fitting out, Musashi 1944, view from the air), since no free plan was found. Breadths and light guns are estimated. State of 1944, guns after [combinedfleet.com](http://www.combinedfleet.com/yamato.htm).
- Scharnhorst and Gneisenau: [scharnhorst.js](../src/scharnhorst.js), measured on the [general plans of 1936](https://archive.org/details/yn125bogp1936) and [lines of 1935](https://archive.org/details/yn125td1935). Bow, funnel cap and the later mainmast of the Scharnhorst follow [photographs](https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-fornv/germany/gersh-s/scharn2.htm).
- Admiral Hipper class: [hipper.js](../src/hipper.js). Blücher (and Admiral Hipper) after [plans of 1939](https://archive.org/details/yn246ga1939); Prinz Eugen after [plans of 1937](https://archive.org/details/yn564ga1937) and [lines of 1940](https://archive.org/details/yn564td1940), with tower and masts of the Blücher, since the plans of 1937 show an earlier mast. The place of the two aircraft follows the plan of 1937. Seydlitz and Lützow were never finished; they follow the Prinz Eugen.
- U-boats: [uboats.js](../src/uboats.js). [uboatModel.js](../src/uboatModel.js) draws them with the fittings of [craftFittings.js](../src/craftFittings.js) and is loaded only with the turning model. Hatches, rails, seams of the plates, rust, life buoys, periscopes and the men on watch are usual for the time and not taken from a plan. The type VII C is measured on the [plan of U 570](https://www.uboatarchive.net/U-570/U-570GeneralPlan.htm), the type IX on [plates 7 and 8 of the sketch book of the IX C/40](https://www.uboatarchive.net/Manual/IXCSkizzenbuch.htm), the type X B on [the silhouette and the horizontal section of the Germaniawerft](https://www.uboatarchive.net/Manual/ManualXB.htm), the type XXI on [photographs of U 3008](https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/sh-usn/usnsh-u/u3008.htm) with beam (6.6 m; the 8 m often given are the fins at the stern as designed, which the study did not find on the boats it saw), draught and height from the [design study of the US Navy](https://www.uboatarchive.net/Design/DesignStudiesTypeXXI.htm). The tank plan of the X B is not to scale. No drawing of the type XIV was found: it has the lines of the type IX with the sizes and guns in the reports on [U 464](https://www.uboatarchive.net/Int/U-464INT.htm) and [U 459](https://www.uboatarchive.net/Int/U-459INT.htm). The other types have their published size and follow [recognition drawings of the US Navy](https://www.historyofwar.org/Pictures/pictures_plan_uboats.html), so they are less exact. Types I, II, XVII and XXIII are the least certain.
- Destroyers, torpedo boats, minesweepers, S-boats, R-boats and PT boats: [smallCraft.js](../src/smallCraft.js) draws them from the deck plans in [smallCraftPlans.js](../src/smallCraftPlans.js) and is loaded only with the turning model. The Fletcher class is measured on the [Booklet of General Plans of the Sigsbee, 1944](https://archive.org/details/dd502bogp1944). The other types follow published descriptions and photographs, so places of small things are estimated. Plans of the [Sims](https://archive.org/details/dd412bogp1939), [Benham](https://archive.org/details/dd404bogp1944) and [John C. Butler](https://archive.org/details/dejohncbutlerbogp1944v1) exist, but have not been read yet. `trim()` in [steelClasses2.js](../src/steelClasses2.js) gives the simpler models the same line of the deck.
- Famous submarines from the Turtle to the Kursk, and famous destroyers and boats that fought in none of the battles: [famousCraft.js](../src/famousCraft.js). [submarineModel.js](../src/submarineModel.js) draws the submarines from a list of hull, tower, sails, guns, hatches and fins. They follow published sizes, descriptions and photographs, not plans, so small things are estimated; the inside is not drawn. The Ward and the Campbeltown follow the deck plan of the Wickes class. `banner` in [craftFittings.js](../src/craftFittings.js) gives a ship a flag of her own that the battles do not have, `ashore` puts a model on a dry stand and `ahead` makes the stand longer at the bow.
- Detail 2.5 is a medium version of these small craft (3,000 to 14,000 triangles instead of up to 62,000) without crew, seams and small fittings. It needs smallCraft.js; other ships give their level 2 instead.
- A class in [steelShip.js](../src/steelShip.js) can carry outlines from a plan: `lines` (half breadth at the deck and at the water), `forms` (houses; `glass`, `slab`, `open`), `drums` (upright round parts), `struts`, `finders`, `craft` (boats), `plane` or `aircraft`, `tubes4`, `sheer` (line of the deck). Turret outlines come from `germanTurrets` and `japaneseTurrets`. Places count from the bow as a share of the length.
- [russianClasses.js](../src/russianClasses.js) does the same for Russian and Soviet warships; `cage` draws lattice masts. Popov's round Novgorod is drawn in [submarineModel.js](../src/submarineModel.js), the Rurik of 1895 and the Pyotr Veliky in [warshipModels.js](../src/warshipModels.js).
- [capitalClasses.js](../src/capitalClasses.js) holds large warships that fight in none of the battles, from the Majestic to the Taiho. [steelTowers.js](../src/steelTowers.js) gives the classes since about 1920 their leaning stems, rising decks and bridge towers with platforms, windows and directors. It also moves the guns of the carriers onto platforms beside the flight deck (`tubs`), opens the hangar doors of those with `open`, and names the ornaments on the bow (`crest`). Both are estimated from published measures and photographs, not from plans.
- `= steel:Name` in [data/ships.txt](../data/ships.txt) makes a page for a ship that is in no battle; `model` names its class and flag.
- Soviet and later Russian warships that fought in no battle: [sovietClasses.js](../src/sovietClasses.js), destroyers and small craft also in smallCraftPlans.js. `flies` names a flag that craftFittings.js paints into the model, because the sheet of flags does not have it
- Warships since 1945 with missiles, their submarines and the great Russian icebreakers: [coldWarClasses.js](../src/coldWarClasses.js) lists what stands on every deck, [missileShip.js](../src/missileShip.js) draws hull, houses, masts, radars, missile tubes, launchers, turrets and helicopters. The two carriers take hull and flight deck from unbuiltModel.js. They follow published sizes and photographs, not plans: heights, masts, radars and colours are estimated. A ship of another navy can be built from the same lists.
- Warships of both World Wars added navy by navy: texts, guns and histories in `data/navies/<navy>-ships.txt`, `-guns.txt` and `-history.txt`, classes in `src/navies/<navy>.js`. The formats are those of ships.txt, ship-guns.txt and ship-history.txt. Sisters that share type, size, crew and guns go by class into `<navy>-classes.txt`, one line a ship, in the format of kriegsmarine.txt.
- Japan: classes in [japanese.js](../src/navies/japanese.js), drawn in metres from the bow on the board of [japaneseKit.js](../src/navies/japaneseKit.js): stepped bridges with windows, funnels with joined uptakes, tripod masts, catapults, floatplanes, tubes and tubs of light guns. Lengths, beams, guns and dates follow Navypedia, and its slips were corrected (the Yura sank in 1942, the Kawachi blew up in Tokuyama Bay). Places of houses, heights, masts and light guns are estimates from photographs. The cruisers of the 3D battles stand here as the same finer classes, by the lines with `>` in japanese-classes.txt; the battles keep their light ones. The Hiei has the tower of the Kirishima, launch and commission of the Sendai class are given by year only, her fates follow the American assessment of 1947.
- Germany before 1919 (`data/navies/central-classes.txt`): the ships that fought in no 3D battle, from the Bayern to the coastal torpedo boats. Dates follow Navypedia and uboat.net. [centralBoats.js](../src/navies/centralBoats.js) makes the class and the deck plan of a torpedo boat from one short list. Missing: torpedo boats built before 1899 and S 102 to S 137, G 169 to G 197 and their sisters, S 131 to S 139, H 145 to H 147, most submarines, auxiliary ships.
- Merchant ships since 1886: [merchantClasses.js](../src/merchantClasses.js) lists them, [merchantShip.js](../src/merchantShip.js) draws containers, hatches, derricks, pipes, cranes and letters on the hull and leaves the rest to missileShip.js. `boxship`, `tanker` and `bulk` build a modern ship from length, beam, height of the deck and the places of houses and stacks. They follow published sizes and photographs, not plans. Merchant flags are in `banner` of craftFittings.js.
- Ships that were begun and never finished, or only planned (`state begun` or `state planned`), are at the end of ships.txt, two liners at the end of liners.txt. Their models are in [unbuiltClasses.js](../src/unbuiltClasses.js); [unbuiltModel.js](../src/unbuiltModel.js) draws the four carriers with an angled or very wide deck. They carry no flag. Length, beam and turrets are published ones; superstructure, masts and small guns are estimated, and `look` says what. Bridges, lifts and aircraft of the four carriers are the least certain, H 44, Habakkuk, Incomparable, Malta and A-150 rest on very few measurements. Unsure too: the length of the Amagi (books give 250 to 279 metres) and the year of the CVA-01.
- Not in the register: the cruisers, destroyers and submarines other navies left unfinished, and Norman Bel Geddes’ streamlined liner of 1932, whose measurements differ from page to page.
- On the stand (detail 3) [steelFittings.js](../src/steelFittings.js) adds what is too small for a battle: ladders, gratings and pipes of the funnels, sights and hatches of the turrets, open shields with breech, bridge fittings, boats with thwarts and davits, anchors, cables, rails, vents, crew, nets and arrester wires. They are the usual ones of the time, placed where the deck is free. `flight.wing` names the aircraft ranged on a carrier. Battles use details 0 to 2 and do not load this file.
- What the look of a model rests on stands in `measuredModels` in [shipRegister.js](../src/shipRegister.js).
- When a model changes, delete its picture in public/ships/models and run `node scripts/ship-pictures.mjs`.

## The navies compared

[The comparison](https://h3pdesign.github.io/MapHistory/#navies) sets the German, British, French, Russian or Soviet, American and Japanese navies side by side, for 1914–1918 (`#navies?war=1`) and 1939–1945 (`#navies?war=2`). Two older wars have their own navies: the Seven Years' War (`#navies?war=seven`) and the Napoleonic Wars (`#navies?war=napoleon`), see below. [naviesList.js](../src/naviesList.js) and [naviesSail.js](../src/naviesSail.js) name every large warship lost, [naviesData.js](../src/naviesData.js) holds all other figures with their sources, [navies.js](../src/navies.js) draws the page. Totals of large ships and the table of who sank whom are counted from the list, so a corrected line changes them everywhere.

**What the list holds.** Battleships, battlecruisers, German armoured ships, aircraft and seaplane carriers, escort carriers and cruisers that were finished and in service. Britain includes the Dominions.

- A ship that its crew scuttled after enemy damage counts for the enemy (Graf Spee, Lützow, Dresden, Slava, San Giorgio). The French fleet scuttled at Toulon counts as lost by its own crew.
- Ships that sank in shallow water and never served again count (Oklahoma, Conte di Cavour, Marat, the Japanese ships at Kure). Krivosheev leaves out the Marat.
- Left out: the armoured cruiser Cochrane and the cruiser Cassandra, lost after the Armistice; the American Memphis and Milwaukee, lost before the country entered the war; the unfinished Seydlitz, Graf Zeppelin, Petropavlovsk and Ulpio Traiano; fast minelayers. Krivosheev lists the Russian Ryurik as lost, but she was only damaged.
- Dates are those of the sinking. Sources differ by a day where a ship sank after midnight.
- Other navies: Italy, Austria-Hungary and Turkey in the First World War, Italy until the armistice of 1943 and the Netherlands in the Second. Losses to partisans, at anchor under German control and of other countries are not listed.
- Attackers and places that the lists of losses do not give follow common knowledge. Checked against a second source: the French large ships of 1914–1918, one by one, and the numbers of British capital ships and cruisers of 1939–1945 sunk by each enemy (both naval-history.net). The others were not checked one by one.

**First World War.** Losses follow Brassey's Naval Annual 1919, the pages of naval-history.net and Krivosheev's table 54. Strength in August 1914 comes from one article of 1914-1918-online for all six navies; its Russian numbers are lower than others. British destroyers lost are the 62 destroyers and 3 leaders named in the Naval Annual, submarines the 54 named there, seven of them blown up at Helsingfors. German destroyers lost are 69 destroyers and 53 torpedo boats.

**Second World War.** Losses follow Roskill (Britain, Germany, Italy), JANAC (Japan), Admiral King (United States), Krivosheev's table 191 (Soviet Union). naval-history.net counts 278 British ships; its 10 carriers include the Nabob and the Thane, damaged beyond repair, and its 34 cruisers two fast minelayers more than the list. German destroyers and torpedo boats are counted from the ship register up to 8 May 1945, with two captured destroyers. Japanese destroyers include 16 old ones. French destroyers and submarines add the ships scuttled at Toulon (NavWeaps) to those lost on other days (uboat.net), with the Free French Léopard, La Combattante and Narval, and are a minimum: ships captured by the enemy are missing.

**Who sank the U-boats.** Roskill's appendix Y, table IV: ships, aircraft, submarines and bombing raids, British and American counted apart. Boats sunk together, by mines, in accidents or for unknown reasons stand in the last group.

**The dead.** The dead are kept apart from the missing and captured wherever a source does so. Each number says what it counts, and they are not all counted alike.

- France 1914–1918: the navy ministry's count in Huber, Journal de la Société statistique de Paris 1920, in its corrected form of 10,515, of which 5,521 dead and 4,994 missing.
- Germany 1939–1945: 65,029 dead and 105,256 missing or captured up to 30 April 1945, after Hartmut Nöldeke (Schiff und Zeit 43), as quoted by the Forum Marinearchiv; the months from January 1945 are estimates. Fritz Hahn gives 60,029 dead and 100,256 missing up to the end of 1944. The article itself was not seen.
- Japan, December 1941 to 1945: 319,077 from the navy's history. The government's statistics have 414,879 for 1942–1948, with the missing and civilian employees.
- France 1939–1945 is a minimum of three parts that do not overlap: Mers el-Kébir (1,297; other counts 1,247 to 1,300), the Free French navy up to August 1943 (567) and ten ships off Casablanca and Oran in November 1942 (323: Jean Bart 22, Sibylle 41, Sidi Ferruch 69, Conquérant 56, Tonnant 8, Psyché 10, Oréade 5, Amphitrite 3, Argonaute 43, Actéon 66). The source of the last part warns that such counts contradict each other. Dunkirk, Dakar, Syria, the other ships of 1942 and the years after 1943 are missing.
- Japan 1914–1918 is a minimum: Tsingtao (295), the Mediterranean (78), the Tsukuba (305) and the Kawachi (500). No total for the navy was found, also not in the Japanese government's statistics.

**Battles.** A choice, not a count of all victories. Who won Jutland and the Coral Sea is open, so both have no winner.

### The Seven Years' War and the Napoleonic Wars

[naviesSail.js](../src/naviesSail.js) holds both wars: every ship of 50 guns and more that was lost, and all other figures. Losses follow the appendices of Clowes, The Royal Navy, vols. 3 and 5, for Britain, France, Spain and the Netherlands, and Anderson, Naval Wars in the Baltic, for Russia, Sweden and Denmark.

**What counts.** A ship of the line has 60 guns or more, a three-decker 90 or more; ships of 50 to 58 guns stand apart. A ship that its own side sank or burnt because of the enemy counts for the enemy, and so does a ship damaged in battle and wrecked soon after. The British Resolution and Essex ran aground undamaged at Quiberon Bay and count as wrecks.

**1755–1763.**

- Left out: the Oriflamme on 28 February 1758, which Clowes has driven ashore, because she reached Cartagena (Lacour-Gayet) and was taken in 1761; the Robuste "en flûte" of December 1758, because the warship of that name still served in 1759; two Spanish ships taken unfinished at Havana.
- Clowes gives no day for the Léopard, the Dragon and the Aigle. The year of the Aigle, 1758, is from general knowledge and was not checked.
- One Russian ship of 54 guns has no name in Anderson.
- Strength in 1756: Mahan for Britain, France and Spain, Anderson for Russia (18 in the Baltic, 2 at Archangel) and Sweden.
- The dead: Clowes gives 1,512 British sailors killed and 133,708 dead of disease or missing, deserters included; nobody has separated them. For France only the dead of Quiberon Bay are counted. The 64,373 prisoners are after Renaud Morieux.

**1803–1815.**

- William James (vol. 6) counts 13 British ships of the line lost, 36 French, 11 Spanish, 4 Dutch and 18 Danish. The list agrees for Britain and the Netherlands. It has four more French ones (Jean Bart, wrecked, and three taken at Venice, both from Troude), one more Spanish and one more Danish.
- The Russian ships at Lisbon were handed over to Britain until the peace; two came back in 1813. Four in the Adriatic went to Austria and in 1809 to France. Anderson tells of both.
- The Turkish ships burnt after Athos follow the sources of the battle in this app. One name is uncertain.
- Strength is not of one year: James for Britain (83 fit for sea of 105) and France (40 to 45, the higher number is shown) in January 1805, for the Netherlands in 1803 (not more than seven) and for Spain the 25 to 29 ships promised in the treaty of January 1805. Anderson for Denmark in 1807 and for the 26 Russian ships commissioned in the Baltic in 1803.
- The dead: Hodge (1855) covers 1793–1815, and his 72,102 dead of disease and accidents are an estimate. For the other navies there are only parts: Trafalgar for France and Spain, the prisoners for Denmark and Norway (about 5 in 100 of 7,000).

**Frigates** are counted from Clowes for Britain and, for 1755–1763, for France and Spain (24 guns and more, for Britain after 1803 28 and more), from James for the other navies after 1803 and from Anderson for Russia.

**Trade.** Mahan, partly after Martin and Norman. The French captures of 1756–1761 miss the second half of 1760.

## Themes, events and journeys

`data/ship-atlas.txt` says in which events of History of the World a ship takes part: year and English title of the event, then the ids of the ships. A line with `*` gives themes to all ships of a kind, country and time. `scripts/ships.mjs` adds the events of the sea battles and of the journeys by itself, and for the submarines Black May, Regenbogen and Operation Deadlight by the dates of their history. A ship belongs to the themes of all her events. Europe, the Mediterranean, the sagas and the inventions are left out. The build stops when an event or a ship does not exist, for example after an event got a new title. The page of a ship and the specials link to all of these, and `#ships?theme=2` or `#ships?order=theme` shows the register by theme.
