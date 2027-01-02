# Walking tours in 3D

Places that one can walk through at eye level, freely or on a guided tour: `#walks`, one of them `#walks?place=titanic`, one stop `&stop=3`, on the U-boat a sea `&sea=storm`.

| Place | What is known | What is reconstructed |
| --- | --- | --- |
| U-boat type VII C | Hull, rooms, bunks and engines, measured on the general plan of U 570 | Pipes, paint, stiffeners and small fittings |
| Titanic | Rooms, stairs, boats and boilers, from the deck plans of The Shipbuilder (June 1911) | Panelling, furniture and lamps, from photographs, most of them of the Olympic |
| Neuschwanstein | Rooms, walls, doors and columns of the third and fourth floor, from the floor plan; rooms and dates from the [Bavarian Palace Administration](https://www.neuschwanstein.de) | Heights, ceilings, furniture; the wall paintings are drawn new and simpler |
| Forum Romanum, around 320 | The city model (see [cities in 3D](history-of-the-world.md)); measures of the Basilica of Maxentius from [Ancient Rome Live](https://ancientromelive.org/basilica-constantini/) and [Platner & Ashby](https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Basilica_Constantini.html), of the Senate House from the [Parco archeologico del Colosseo](https://colosseo.it/en/monumenti/curia-iulia/) | Marble on the walls, statues and furniture of both halls; people, stalls, shops, most houses and the painted walls of the house of the Vestals are invented. The colossus is known from its head, hands and feet |
| Hagia Sophia, 563 | Piers, columns, galleries and heights, from the survey of Salzenberg in Lethaby & Swainson, [The Church of Sancta Sophia](https://www.gutenberg.org/ebooks/66302) (1894); pulpit, screen and lamps from the poem of Paul the Silentiary printed there | The order of marble slabs, patterns of the mosaics, form of the silver; no mosaic with figures, as none of 563 is known |
| Chartres, 1260 | Plan and heights from [Chartres Tourism](https://www.chartres-tourisme.com/en/the-cathedral/history-of-chartres-cathedral/dimensions) and Viollet-le-Duc, [Dictionnaire, vol. 2](https://www.gutenberg.org/ebooks/30782); windows and choir screen from Headlam, [The Story of Chartres](https://www.gutenberg.org/ebooks/46662); the path of the labyrinth | The glass is drawn new and simpler; the choir screen of the 13th century is known only from pieces; painted joints everywhere alike |
| St Peter's, 1750 | Plan of Carlo Fontana (1694) in Moore, [Character of Renaissance Architecture](https://www.gutenberg.org/ebooks/69619); measures from the [Catholic Encyclopedia](https://www.newadvent.org/cathen/13369b.htm); works of art from Sladen, [How to see the Vatican](https://www.gutenberg.org/ebooks/79854) | Statues, altarpieces and mosaics are simplified; tombs are missing; the corners behind the piers are alike; people |
| Giza, around 2470 BCE | Pyramids, temples, Sphinx; Grand Gallery and King's Chamber after [Petrie, The Pyramids and Temples of Gizeh (1883)](https://www.rombergintegrali.org/gizapiramitleri/Pyramids_and_Temples_of_Gizeh/) | Lamps, boards and people; nobody entered the closed pyramid in that year |
| Temple of Zeus at Olympia, around 430 BCE | Plan and columns of the temple, the order of throne, basin and paintings after Pausanias | Statue, face, colours, galleries' stair, places of the shields |
| Pharos, around 280 BCE | Three storeys, ramp and terrace after Arab travellers, blocks of the door from the sea | Widths, vaults, narrow stair, lantern, asses and wood |
| Colossus of Rhodes, around 280 BCE | Height, bronze, iron and stone after Pliny and Philo | Place, pose, face, stalls |
| Temple of Artemis at Ephesus, around 300 BCE | Size and columns after Pliny and the excavation | The whole hall inside; the goddess follows Roman copies, larger |
| Mausoleum of Halicarnassus, around 340 BCE | Plan, tomb chamber and steps from the excavations | Gifts in the tomb except the jar of Xerxes, places of the statues |
| Hanging Gardens of Babylon, around 570 BCE | Nothing was found; terraces, galleries and ceilings after Diodorus and Strabo | Everything else |
| Çatalhöyük, about 6500 BCE | Room with oven, platforms, ladder, wall paintings and bull heads, after the finds | Neighbouring roofs, clothes and people |
| Deir el-Medina, about 1200 BCE | Order of the rooms, shrine, column, oven and roof, after the excavated houses | Stairs, place of the furniture, neighbours, cliffs and people |
| Haithabu, about 890 | Size, sloping posts, three rooms, hearth and oven, after an excavated house | Furnishing, neighbours, fences and people |
| Row house in Edo, about 1840 | Width and depth of the rooms, earthen entrance, stove, raised floor | Choice of furniture and tools, the lane, the well and people |
| Tenement in Berlin, about 1890 | Furniture, after an account of a caster's family of that time | Wallpaper, stairwell, courtyard and people |
| New flat in West Germany, about 1960 | Furniture and colours, after pieces of the time | Plan of the flat, the view and people |

The sources of the six homes are in `src/everyday/sources.js`; the [museum of everyday life](everyday-life.md) names them on the page of each home.

Photographs were only looked at. None is part of the website.

## How it works

- `src/walks.js` is the page, `src/walks/index.js` the list of places. `src/walk.js` and `src/walkGround.js` move the visitor; the walk aboard the Bismarck uses the same.
- Walking feels like a game seen through one's own eyes: a click gives the mouse to the picture until Escape, one gathers speed and comes to rest softly, the head moves with the steps, Shift runs, Space hops, C crouches. The apps do not give the mouse away, so there, as on touch screens, one drags to look around and a click or tap goes to the floor. With reduced motion asked for, the head stays still.
- `src/stepSound.js` makes the steps on steel, wood or stone with the echo of the place; `steps` in `src/walks/index.js` names both.
- `src/walks/kit.js` builds rooms from walls, mouldings, turned bodies and sheets, in metres. It needs no three.js, so it runs in a worker. `fittings.js`, `decor.js`, `halls.js` and `romans.js` hold furniture, painted halls and people; `signs.js` and `murals.js` draw signs and pictures; `surfaces.js` draws wood, steel, cloth and marble. Nothing has to be downloaded. The pictures of the surfaces are painted while the workers light the rooms, and everything is given back when one leaves the place (`dropSurfaces`, `el.walking=null`): an iPhone ends a page that keeps too much.
- `src/walks/light.js` works out how much light of lamps, sky and sun reaches each corner. Up to four workers share the rooms. A ray leaps over empty blocks of cubes (`emptiness`). Only rooms in sight are drawn. A wall between two rooms needs each side in the zone of the room that sees it, or it stays dark (`sided` in `uboat.js`).
- `src/walks/naves.js` holds what a church needs: walls along any line or circle with arched openings (`pierced`), ribbed and round vaults, domes from inside, windows that shine (`pane`) and the light one sees in the air with its patch on the floor (`beam`). `src/walks/glass.js` draws stained glass, the labyrinth, mosaics and altarpieces.
- Flames move: `k.flame` draws one, `k.candle` that of a candle or lamp, `k.fire` a hearth or beacon out of several. They share one shader (`flames` in `surfaces.js`). While nothing else moves, the page draws about twenty pictures a second, and none with reduced motion asked for. Light the room with `k.lamp` as before. `furnish` puts such flames where the model of a home shows still ones.
- `people.js` puts the figures of the museum of everyday life into a walk, in the dress of 1912 or of a U-boat's crew and with fewer corners (`lighter`). All these people are invented. On the Titanic the clocks show ten past eleven at night, so only few are about.
- Small parts must touch what carries them: dials and valves have a pipe behind them (`back`), lamps a stem, pictures a frame on the wall (`hung` in `homes.js`).
- Surfaces named `flame`, `ray`, `glow`, `glass` and `clear` let the light pass. A curved `sheet` must not jump between two columns of corners, or a dark curtain hangs in the room.
- The Forum stands in the city model of `src/cityView.js`. `romeCity.js` opens it, `rome.js` adds paving, people and stalls. The two halls lie below the city; one enters them through their doors.
- A finer Forum than the city draws from afar: while `close.take` of `src/cityModel.js` is set, statues, capitals, reliefs and doors near the walk are handed to `romeCity.js` instead of being drawn, and `rome.js` carves them anew. `walls` in `rome.js` finds the walls of the city with level rays, so that paintings and shops hang on them.
- The Seven Wonders are walked in their models of [castles in 3D](castles-3d.md). `wonderView.js` opens the model on the main thread, `take` in `wonders.js` hands its triangles near the walk to the worker, as what stands in the way, and its people, which the walk draws anew and finer (`folk`; while `k.folk` is set, a model leaves out what the walk draws better, such as flames). `wonderPlots.js` holds for each wonder its castle, the box one may walk in, and the room inside the model that becomes a hall with light of its own, 400 m below (`hall`, `DEEP`). Gates with a fade lead there, because the real passages are too low or not known. `kit.shape` takes triangles of a model into a room.
- The homes of the [museum of everyday life](everyday-life.md) are walked in their cut-open models. `given` in `src/walks/index.js` names the models; `buildHome(id,true)` returns bare triangles without textures, and the worker gets them as `around`. `furnish` in `homes.js` turns their finishes into surfaces of a walk, leaves out what stands in the way (`drop`) and moves the rest (`move`). The file of each home adds the missing walls, roof, doors, light and surroundings. `given` must stay a plain `()=>import('…')`, or the Apple TV bundle cannot leave it out.
- The legends on the walls of Neuschwanstein are in `legends.js`, the measured Alps outside its windows in `land.js`. The world map in the gymnasium of the Titanic is drawn from the coasts of [Natural Earth](https://www.naturalearthdata.com) (public domain).
- `src/seaState.js` holds the sea to choose, from calm to storm, for the U-boat and the Bismarck. A place offers it if its `sky.sea` has a `hull`, the part that no water may fill. The boat stays where it is; sea, sky and the head of the visitor lean. With reduced motion asked for, only the sea moves.

## Adding a place

1. `src/walks/ID.js` exports `about` (eye height, pace, cell and figure of the floor) and `build()`, which returns `kit().done()` with a `start`. Give each room a `zone` with its light, and name in `sees` which rooms can be seen from it.
2. `src/walks/IDTour.js` exports `stops`, each with a place on the floor, a point to look at, a title and a text in both languages.
3. Add a line to `src/walks/index.js`, with how sure the model is, and one to `src/walks/worker.js`.
4. Add a picture of 960 × 600 pixels, `public/walks/ID.webp`, and a large one for the start page with `node scripts/start-previews.mjs ID`.
5. A model of `src/castles` that one walks in also needs a line in `src/walks/wonderPlots.js`, and `around` in `src/walks/index.js`.
6. Another home of the museum of everyday life needs `home:true` and `given` in `src/walks/index.js`, and the same id as in the museum. Its link "Step inside" then appears there by itself. Six homes are still without a walk: Athens, Ostia, Kaifeng, England, Tenochtitlan, Birmingham.
7. `node --test src/walks.test.js` checks the shapes, both languages, and that there is a way on foot from stop to stop.
