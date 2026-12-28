# Adding a castle in 3D

Every castle has a file of its own, `src/castles/<id>.js`, and one line in the list of its region in `src/castles/lists/`. Nothing else in the code names a castle, so several can be built at the same time.

## What a castle should look like

True to the original: each front drawn after photographs, window by window, with its gables, towers, roofs and figures, and the outline to scale. Windows set by rule and plain roofs are not enough. What is estimated is said in `about`. Good examples: `neuschwanstein.js` (towers and turrets), `mespelbrunn.js` (small moated castle), `linderhof.js` and `herrenchiemsee.js` (palaces with gardens). `krak.js`, `bodiam.js` and `conwy.js` have building stages and cuts through their rooms.

## Steps

1. **Plan and heights.** Best is an open survey with measured roofs (LoD2), ground (1 m) and surface. `scripts/castle_survey.py` reads those of eight German states. Elsewhere take the outline from OpenStreetMap or a measured plan that is free to use, and heights from an open surface model or from photographs. Coordinates are metres: x to the east, z to the south, y above `zero`, which is a height above the sea.
2. **The file.** `id`, `name`, `place`, `spot` [longitude, latitude], `zero`, `stages`, `home` and `sights` (views: [point], bearing, height angle, distance), `story`, `sources`, `about`; all texts in English and German. With a survey: `surveyed({survey: reach in metres, office, look, more})`, where `parts:[[x,z,{skip:true}]]` in `look` leaves out the measured building at that point (`without`: a ring, all that begin in it) and `more(k,ground)` draws it by hand. Without: `build(k,ground)`, as in `bodiam.js`. Several `stages` give the page its row of years and the button Rebuild. With a survey each measured part gets its years as `span:[from,to]` in `parts` (`heidelberg.js`), and what is lost is drawn beside it (`heidelbergPhases.js`). Say in the text of each stage what is measured, reconstructed or guessed.
3. **The land.** `python3 scripts/castle_land.py <id>`, then with a survey `python3 scripts/castle_survey.py <id>`. Both write `public/castles/<id>.dem`.
   Castles in Scotland, Wales and England: `python3 scripts/castle_lidar.py <id>` instead, with `survey`, `office:'sco'`, `'wal'` or `'eng'` and a line `scan:{…}` in the file. It reads an open laser scan for the ground, rock, trees and the town around; the castle itself is drawn in `more`. `edinburghcastle.js` is the example; `isles.js` holds what these castles share: walls on slopes, houses with stepped gables, chimneys, guns, and round towers and curtain walls with walks.
   Puerto Rico: the same script with `office:'us'` reads the points of the scan of 2018 from NOAA (needs laspy and lazrs); name the files in `POINTS`. The scan takes flat forts for ground: `masses` in the `scan` line cuts them out. `sanjuan.js` is the example.
   Castles in Switzerland: `office:'ch'` reads ground, trees, ways and the houses around from swisstopo. The castle itself is drawn by hand in `more`; its measured roofs are in swissBUILDINGS3D 3.0, a geodatabase to download by map sheet. `chillon.js` is the example.
   Castles in Czechia: `office:'cz'` reads the same from ČÚZK. Its surface model of half a metre shows every roof and wall, so the castle is drawn after it by hand; `karlstejn.js` is the example.
   Castles in Austria: `office:'at'` reads ground, trees and surface from the laser scan of BEV (one metre, whole country); roofs and walls are drawn by hand after its surface model. `hochosterwitz.js` is the example.
   Castles in Berlin: `office:'be'` reads ground, surface, official 3D models and the aerial picture of Berlin. It is flown before the leaves come out, so trees are mostly missing and are set by hand; `charlottenburg.js` is the example, also for a palace with axes of its own (`L`, `W`).
   Castles in Hesse: `office:'he'` reads houses, ground, surface and the aerial picture from the archive of the municipality, which needs a line in `HESSE` of the script.
   Castles in South Tyrol: `office:'bz'` reads ground, trees and surface from the province's laser survey of half a metre (CC0); `tyrol.js` is the example.
   Castles in Thuringia: the state's height files cannot be fetched, only its maps. `scripts/liebenstein_land.py` traces the height lines of the topographic map and fits a ground to them and to the shaded relief, about half a metre off; houses, trees and ways come from the same maps. `badliebenstein.js` is the example (`office:'th'`, CC BY 4.0). For another castle there, copy its numbers: zero, `SPOTS` near the walls, `WAYS`.
4. **The fronts.** `mason(k,…)` in `src/castles/facade.js` has windows, arches, gables, turrets, spires, balustrades, figures and roofs. A `face(left,right)` runs from left to right as seen from outside. Read places and heights off a photograph by the scale between ground and eaves. `parts(k,m)` in `src/castles/palace.js` adds what palaces need: pilasters, columns, groups of figures, masks, railings and long beams. Plastered palaces of the 18th century (framed windows under a shallow arch, strips, mansard roofs with dormers, scrolled railings, arms) share `src/castles/electors.js`; `src/castles/engers.js` is the example.
5. **Compare** views from every side with photographs, and correct.
6. **Pictures.** `node scripts/castle-pictures.mjs <id>` draws the view, the small castle on the map and the castle on its table in the museum; then the line in the list; then `node --test src/castles.test.js`.

## The museum

The Museum of castles and palaces (Museum der Burgen und Schlösser), `#castles`, shows them in halls (`src/castles/halls.js`). A new one finds its hall by itself: by its list (Rhine, Britain, crusaders), otherwise by the first of its years, the first year of building and not of the state shown. Name it in `also` of a hall if it belongs elsewhere.

- On its plinth stands a square piece of its land, sawn off and framed (`scripts/castleTable/table.js`, `node scripts/castle-pictures.mjs --tables <id>`). The piece follows from `home` and `mini`. If it cuts through the castle or shows too much land, add `table:[x,z,half the width in metres,bearing]` to the file of the castle. A castle without this picture hangs there as a framed view.
- Hall 1 explains the parts of a castle. Each is a sight or cut of one castle, found by its English name, so a renamed sight needs the new name in `parts`. `--parts` draws the pictures: the part cut out in colour with its shadow, the rest of the castle dimmed and in lines that fade out. What belongs to a part is an outline in metres in `scripts/castleTable/part.js` (`ring`, with `low` and `high` if it is cut in height); a new part needs one there.
- Addresses: `#castles?castle=ID`, `?hall=ID`, `?part=ID`.
- The small map beside each castle (`src/castleWhere.js`) finds its place by itself. It shows coast, rivers, borders and towns of today from [Natural Earth](https://www.naturalearthdata.com) (public domain), written to `public/castles/around.json` by `scripts/castle_around.py`. Only a castle far from all others needs that script again; the tests say so.

## France

The mapping agency IGN gives heights of the ground and of every surface by laser, every 50 cm, but no model of roofs. So the castle is drawn by hand on those heights, and only the houses around come from a script.

- In the file: `surveyed({office:'fr',survey:170,…})` with `more`, a line `const BARE=[[[x,z],…]]` around the castle, whose houses are left out, and `clear:clearOf(BARE)` against trees there.
- `python3 scripts/castle_land.py <id>`, then `python3 scripts/castle_france.py <id>` instead of `castle_survey.py`.
- `src/castles/valois.js` has what these castles share: `turned` for a plan that stands askew, windows with a cross of stone, dormers, chimneys inlaid with slate, steep and bell-shaped roofs, lanterns, stair towers. `chambord.js` is the pattern.
- `arc` and `rect` of `kit.js` run with the clock; for faces that look outwards use `round` or turn the ring around.
- The laser misses thin points and what was behind scaffolding.
- Where the laser has not flown yet (Josselin), `castle_france.py` takes heights measured in aerial pictures. They are blurred, so eaves and tips come from photographs.
- Rock: `blend` and `shade` in `valois.js` let the colour run from corner to corner, so that a cliff does not look like masonry. `beynac.js`, `queribus.js` and `peyrepertuse.js` show cliffs, `montsegur.js` a whole mountain.

## Monasteries

`src/castles/lists/monasteries.js` holds the monasteries. They work like castles, but their plan stands in `src/plans.js` (region `monasteries`) instead of `public/castles/map.json`. The hall "Monasteries", the museum of monks and nuns, the card of the house and the picture beside its plan on the map find them by that plan. `src/castles/abbey.js` has what churches need: houses by their corners, windows with tracery, buttresses, flyers, needles and dormers. The village of Mont-Saint-Michel follows the open laser surface: each house is a roof fitted to it, so its houses are written out in `montsaintmichel.js`. `wienhausen.js` is the start for northern brick: `stepped` for gables in steps, `teeth` and `blind` for blind arches with dark and pale bricks by turns, and `oak` for a whole timbered house from its corners.

## Towers and monuments

`src/castles/lists/towers.js` holds towers that are no castles, such as lighthouses. They work like castles and have a hall of their own. In `data/castles.txt` their letter is T. `lyngvig.js` is the example: a round brick tower with real windows, an iron stair inside for the cut, a lantern with its lens, dunes made finer than the height model, and the holiday houses of a village as plain houses at their measured places. `reichstag.js` is the example for a great building of the 19th century that changes by year: `when(from,to)` gives the years of a part, `reichstagDomes.js` holds its old and its new dome.

## Good to know

- An opening must lie wholly inside its wall, both in height and between the corners. Otherwise it is left out, though its frame is drawn. On a round wall use `drum` and `side`.
- The outline of a wall runs against the clock on the map.
- Draw thin parts, gardens and people with `loose`: they need not be closed bodies, and the small picture on the map leaves them out. A dome or roof that is no closed body gets `loose:'roof'`, so that the small picture keeps it.
- Colours come out stronger than written, so choose pale ones.
- Lasers miss thin points: spires are higher than the survey says.
- A model stays under 420,000 triangles; most need 100,000 to 300,000. It loads only when it is opened.
- Two faces in the same plane would flicker. `kit.js` finds them while drawing and moves one 1.5 cm: what is drawn later lies in front, masonry stays behind roofs, paving and trimmings. Planes that cross at a flat angle (up to about 2 degrees) are moved apart as a whole, by at most 30 cm, fronts of town houses by at most 1 m.
- Castles on a slope: `wards(k,ground,mason,inks)` in `src/castles/wards.js` has walls with merlons that climb, square towers with a pointed roof, chimneys and iron points. `gap` and `edge` measure the distance to a wall and to a ring, for terraces and trees. `karlstejn.js`, `hochosterwitz.js`, `hohensalzburg.js` and `praguecastle.js` use it. The cathedral of Prague Castle has its own file, `src/castles/vitus.js`. `fronts(k,m,cap,inks)` in `src/castles/fronts.js` has windows placed by position on a wall, hipped roofs, chimneys and cornices, and `town` for the houses around, by their measured outlines; `praguecastle.js`, `krumlov.js` and `schoenbrunn.js` use it.
- A castle without a survey, measured in photographs: `malbork.js` is drawn in its own turned axes. Three photographs were solved together with the plan, then every wall was turned upright with a grid in metres and its windows read off. `flared` there draws steep roofs that flatten towards the eaves, `peak` Gothic gables, `rampart` walls under a tiled roof. `wawel.js` was measured the same way from five photographs. Its `land` lays three smooth surfaces through single heights (outer court, ground within the walls, foot of the hill) and changes from one to the next along the line of the walls; `arcade` draws a court with galleries, `helmet` a green helmet, `curtain` a wall with merlons, `pave` paving on uneven ground. `bojnice.js` has tools for a romantic castle of the 19th century: `arches` and `crown` carry an upper storey on brackets around any ring, `over` lays a roof over any ring with one ridge, `stack` draws twisted chimneys. `budacastle.js` is a large palace with right angles: all its places are [p, q] along its own axis, `sides` gives the four fronts of a block, and `low` and `win` set whole rows of windows; `COURTS` levels the yards; a chain bridge, a river (`sea`) and both banks stand around it. `hunedoara.js` is a medieval castle above a ravine: `tall` lays steep roofs with a flared foot over any ring and `stream` cuts a brook into the land. Keep the ends of a ridge well inside the wall: on a nearly upright hip the eaves hang down for metres. `peles.js` has tools for half-timbering with many roofs: `gable` lays a roof with a small hip and bent slopes behind a gable wall and draws that wall, `timbers` sets sills, posts and struts around the windows of a storey, `gableTimbers` does it up to the slopes, `posts` draws an open wooden gallery, `pyramid` a flared tower roof with a ridge.
- Walls from a survey with windows by hand: `openings:(k,ground,data)=>[…]` in `look` of `surveyed` cuts them into the measured walls. An opening must lie on the wall (0.2 m) and wholly within one face and one colour of it. `bands:(x,y,z)=>[[top,ink,kind],…]` of a part lays stone, brick and plaster above each other. `carpenter(k)` in `src/castles/timber.js` adds windows with frames and shutters, half-timbering (`beams`, `truss` for gables) and rows of dormers to `mason`; `nuernbergburg.js` and `coburg.js` show how. `front(k, f, ring, openings)` there draws a whole wall of any outline with real openings, where the survey is too rough: hide the measured walls with `bands` that gives `[]` and pieces of the measured roof with `paintRoof` that gives `false`, or leave the building out with `skip`. `rail` is a sloping balustrade.
- A castle in a cliff: `predjama.js`. 45 photographs were solved together, and the rock is a grid of depths behind an upright plane (`rocks/predjama.js`), so caves and overhangs are possible. Each corner has its own colour, the third entry behind u and v in `k.tri`.
- A hill with long walls: `bellinzona.js`. All places are written in the metres of the Swiss grid, as read from relief and aerial picture, and turned once by `L`. `rampart` draws walls with plain or swallow-tail merlons, `rock` lays folded rock over a slope, and ways and lawns are set by hand in `data.around.paved`, where shadows had been taken for paths.
- A fortress on a rock without a survey: `kamianets.js`. Heights from ten photographs. `wall` follows sloping, broken and mitred walls, `pointed` draws brick crowns under steep shingle roofs, the ground is laid through single heights with different sets inside and outside the walls, and a layered cliff keeps in front of the ground by itself.
- A fortress of round and square towers with patterns set into its walls: `khotyn.js`. `line` lays strips along a bent row of faces, `flared` draws steep roofs with a flatter foot and closed eaves, `merlons` follow a path with sloping or pointed tops.
- South Tyrol (`office:'bz'`) has an open laser survey of half a metre, land and surface. `tyrol.js` takes roofs and walls from it; the corners of those roofs gave the cameras of ten photographs, in which the windows were read. A roof whose gable stands upright needs `bare` in `cap`, or its eaves hang down before the wall.
- `peterhof.js` was solved from two photographs from the air with nothing but the plan of OpenStreetMap, since the palace is the same on both sides of its axis. It has its own axes, and `tube` and `body` in it draw gilded statues, scrolls and an eagle as round bodies through given places.
- `hluboka.js` shows how to draw a castle in the style of Windsor: `crenel` sets battlements on small arches along any wall, `octagon` a corner tower with its rows of windows, `balcony`, `tracery` and `pinnacle` the carved parts. Its roofs come from the Czech survey, its windows from four photographs from the air.
- `tsarskoye.js` (Catherine Palace) shows how to keep a front 300 metres long with ornaments on every window under the limit: `relief` cuts gilded crests, masks and arms from an outline, `limbs` draws the atlantes, `ribbon` flat scrolls for gates and railings (4 triangles a piece, a beam takes 12), `slat` boards without their hidden ends. `gate` and `pillar` can be used again for baroque gates.
- Forts with bastions: `bastions(k,ground,{…})` in `src/castles/bastions.js` has sloping walls with stains of rain, thick breastworks with gun openings that widen outwards (`breast`, `every` for each side), courts, terraces (`tilted`), retaining walls of a moat (`retain`), bridges on arches, guns and flags. `sancristobal.js` is the example. `flat` and `town` in `look` give a town flat roofs and coloured walls.
- Ruins: `ruins(k,ground)` in `src/castles/ruin.js` has walls with broken tops and windows one sees the sky through, breastworks and rocks. `spis.js` shows how. Its heights were measured without a survey, in air photographs over the plan of OpenStreetMap.
- Crusader castles: `crusader(k,ground,inks)` in `src/castles/crusader.js` adds to the ruins rock faces, vaulted halls, broken blocks, ditches, people and trees. `saone.js` and `kerak.js` show how.
- The castle also needs a plan in `data/castles.txt`, which holds over 500 already. `scripts/castles.py` builds `public/castles/map.json` from it. One that is only part of a town's plan gets its point and that plan in `data/castles-points.txt`.
- Photographs are only looked at. Free licences count for plans and data, not for looking. Wikipedia is not a source.
- Castles in a town: `drawTown(k,data,{…})` in `src/castles/town.js` draws the streets, quays, parks, trees and houses around the castle. `python3 scripts/castle_town.py ID FOLDER` writes the data to `src/castles/towns/ID.js` from Overture extracts of OpenStreetMap, about 90 KB packed for 1,600 houses; it loads with the castle and not before. `--skip "x,z,r …"` leaves out what the castle draws by hand, `clear(x,z)` keeps the town off the castle's own ground. On hills `y` is the castle's `ground`, then streets and houses follow the slope (`koldinghus.js`); on a flat plain it is a number, and `open` is the ring of a park with ground of its own (`rosenborg.js`). The windows are painted by the shader (kind `FACADE` in `kit.js`), so a house costs only its walls and roof. `amalienborg.js` and `christiansborg.js` show how.
- A city that changes by year: `src/castles/berlinTown.js` draws Berlin around the Reichstag for each of its years. `python3 scripts/berlin_town.py EXTRACTS TILES` reads the houses of about 1910 by colour from Straube's plan of the city, those of today from the official 3D survey, and keeps beside the Wall only houses of today that stand on the old plan. Lists at its top name what the plan gets wrong.
- Castles on a hill in a valley: `inValley(town,{river:HEIGHT},{…})` in `src/castles/valley.js` instead of `surveyed({…})` adds the river, the town below, woods and vineyards. The data come from `python3 scripts/castle_town.py ID FOLDER --valley --floors 2.6 --reach 1000`. All castles of the Rhine use it.
- `fade:[from,to]` in a castle dissolves town and ground into the haze between these distances in metres, so that no edge shows. Castles without it look as before. The Apple TV app does not have it yet.

## Light and air

`src/daylight.js` holds the light of morning, day, evening and night for every castle: sun, sky, haze and mist, clouds and stars. `src/castles/view.js` paints with it, so a castle needs nothing for it.

- `sun`, `air` and `haze` of a castle count by day, and the sun of a sight does too. In the morning and in the evening the sun takes, of the bearings it has in the course of the year, the one that falls most across the view `home`, and it stands above the hills around.
- Glass (`GLASS`, `FACADE`) mirrors the sky and shines at dusk and at night. So draw windows with these kinds, not with dark paint. Dark openings (`DARK`) stay dark. Cliffs drawn as a mesh use `ROCK`: its beds, clefts and grain follow the place in space, so nothing is stretched on a steep wall (example: `predjama.js`).
- At night lamps light the walls inside `field` from the ground up.
- Water (`WATER`, `sea`) mirrors the castle: the largest level surface of it is drawn a second time from below. Phones only mirror the sky.
- Everything added to the paint after the light (`shine`, `glowing`) is not on Apple TV yet. There `glaze` mixes in a fixed colour.

## Mountains and castles in the distance

`src/castles/beyond.js` holds what lies beyond the land of a castle. It loads with the castles named there and with no other, about 0.5 MB each.

- **Mountains.** `alpine` names the castles with the real Alps around them out to 70 km. To add one, write its id there (`own:true` if it draws woods and town itself, as those with `inValley` do), then run `python3 scripts/castle_alps.py ID`, about a minute. It works anywhere, not only in the Alps. Heights come from Copernicus GLO-30, sunk with the curve of the Earth. Woods, meadows, rock, snow and water come from ESA WorldCover and its Sentinel-2 pictures of 2021. The castle keeps its own land up to 260 m (`from`), then the measured one takes over. Trees stand where the pictures show woods, up to 1.4 km; how they stand there is made up.
- **Castles in sight.** `inSight` pairs castles, each with the first year it stood as drawn. Both need mountains and may lie at most 1.1 km apart to the north and to the east. The other castle is built from its own file and its own survey, without rooms and small trimmings, and stands on its own ground. It has a name, tells about itself when tapped, and opens from there.
- Further away than that, a castle needs finer land around it than the far mountains have. Pairs that would profit, with their distance in metres: Pfalzgrafenstein and Gutenfels 512, Drachenfels and Drachenburg 489, Mouse Tower and Ehrenfels 381, Lahneck and Martinsburg 1098, Pena and the Castle of the Moors 558, Pena and Sintra 1115, Stolzenfels and Martinsburg 1142, Rheinfels and Katz 1372, Stolzenfels and Lahneck 1476, Beynac and Castelnaud 2711, and the palaces of Potsdam.
- The Apple TV app shows neither yet.

## Trees

`tree(x,z,{h,kind,ink})` in `props.js` and `pine` in `southern.js` plant the standard trees. Use them and don't build trees from cones. `kind` is `round` or `crown` (oak, linden, beech, or a fruit tree below 5 m, chosen by the place), `bush`, `cypress`, `fir`, `spruce`; `src/trees.js` holds the models and draws them.

- Trees higher than about 110 pixels are copies of a model with trunk, limbs and painted leaves, at most 150 at once (60 on phones). All others are flat pictures of the same model, two triangles each, that turn to the eye. The pictures are taken when the castle opens; no file is loaded.
- The trees are not in the triangles that `raise` counts for the website; for the tests and for Apple TV `raise` still builds the simple forms. If their drawing uses more or fewer random numbers, change the number given to `plant` too, or everything drawn after them moves. `src/trees.test.js` checks this.
- The 3D cities plant the same trees through `src/cityTrees.js`, in the light of `src/cityLight.js`. Only trees inside a model, such as those of a courtyard or on a mausoleum, and those of Apple TV still come from `tree` in `src/cityModel.js`.

## Apple TV

The Apple TV app builds the castles with this same code (`src/tv/castles.js`), so a new castle comes along by itself. Its Metal shader is made from the paint in `src/castles/view.js` by `scripts/tv-castles.mjs`; the build stops if it meets shader code it does not know. Light, sky, sea and cuts are written by hand in `TV/Castle.metal.in` and `TV/CastleView.swift` and must follow changes to them in `view.js`.

## Several palaces in one landscape

Potsdam is one landscape with nine entries: `potsdam` shows all palaces and the whole Park Sanssouci, the eight palaces have their own pages and see the others around them. A castle belongs to it by `region:'potsdam'`.

- `scripts/castle_region.py potsdam` writes `public/castles/potsdam.region.dem`: heights every 8 m, waters, ways, woods, trees and houses of 6.8 x 3.9 km. It reads the state's height models and Overture extracts, see its head. Houses within the circles `drawn` are left out, because they are drawn by hand.
- `src/castles/region.js` lays that land around the castle shown and sets the other palaces into it, each from its own file and `.dem`. Nothing is baked, so a change to a palace shows everywhere. It runs in a worker, `regionWorker.js`, about 2 seconds after the castle itself is on the screen.
- `src/castles/regionView.js` makes the meshes. Triangles are sorted by size, and a far palace leaves out those smaller than a pixel. Phones get at most 90,000 triangles for each palace of the whole, 42,000 for each neighbour, half of the trees and coarser land.
- `src/castles/potsdamPark.js` holds the garden buildings. `lawns` in `potsdam.js` are circles without trees, where the survey took a building for one. `since` tells from which year each palace stands there. A sight with an id as its last value shows a palace and leads to its page.
- To add a palace: `region` in its file, its id in `members` of region.js, `inRegion` of regionView.js, `since` of potsdam.js and `castles` of the script. A test compares them.
- Apple TV shows the eight palaces one by one, without this landscape.

The Bergpark Wilhelmshöhe in Kassel is the second such landscape, with three entries: `bergpark`, `herkules` and `wilhelmshoehe`. `src/castles/bergparkPark.js` draws the Aqueduct, the Devil's Bridge, the Great Fountain, the Löwenburg and the temples; Ballhaus, greenhouse and Hall of Socrates stand so close to the palace that `wilhelmshoehe.js` draws them. Its land comes from Hesse's survey: `office` in REGIONS names the state as in `scripts/castle_survey.py`, without it the script reads Brandenburg. A further landscape needs its own line in REGIONS, `members` and `inRegion`.

Charlottenburg is one palace with its whole park. It bears the name of its region itself, so it shows at once and the park joins it from the worker.

- `members.charlottenburg` in region.js holds the palace and `charlottenburgPark.js`, a second member with the same id and `garden`: Belvedere, Mausoleum, High Bridge, statues and hedge rooms stand on the region's land and answer to a tap with their own text. `marks` are their names in the picture.
- Sights with `'park'` as their last value need the region; Apple TV leaves them out.
- Berlin's surface model was flown before the leaves came out. `castle_survey.py` and `castle_region.py` take the trees from the city's map of vegetation heights (`crowns`, `planted`), licence dl-de/zero-2-0. `woods` with a small second number keeps firs rare, `firs` does the same in the region.

## Places of the Vikings

`src/castles/lists/vikings.js` holds towns and burial grounds of the Viking Age. As with the monasteries their plan stands in `src/plans.js`, of any region there, and not in `data/castles.txt`. The hall "The Viking Age" takes the whole list.

- `src/castles/viking.js`, `town(k,G)`: `house` (reed roof with gable, hip or down to the ground, walls of clay, staves or boards), `fence`, `lane`, `yard`, `jetty`, `ship`, `beast`, `stall`, `mound`. `THATCH` in kit.js is reed; u runs along the eaves, v up the slope.
- Haithabu: `haithabuTown.js` sets houses along the lanes of `data/plans/hedeby.txt` by rule. The rampart in `haithabu.js` is a cross-section led along its crest (`strip`), and `land` lies lower beneath the ditch. The ground is a grid of 40 m in the file, with trees and rampart taken off the heights from space.

## Credits

The office of the state stands in `sources` by itself: Hesse free of charge and licence, named all the same; Bavaria CC BY 4.0, Mecklenburg-Vorpommern CC BY 4.0, Baden-Württemberg, Brandenburg, Rhineland-Palatinate and Saxony Datenlizenz Deutschland Namensnennung 2.0. Switzerland: name swisstopo. Czechia (ČÚZK) and Austria (BEV): CC BY 4.0. ESA WorldCover 2021 (contains modified Copernicus Sentinel data): CC BY 4.0. Scottish Public Sector LiDAR: Open Government Licence v3.0, except the point clouds of phase 2, which are non-commercial and not used. Welsh Government LiDAR 2020-2023: Open Government Licence v3.0. France: IGN, LiDAR HD, BD TOPO and BD ORTHO, Licence Ouverte 2.0.

## A town below a castle

Heidelberg shows its old town. `scripts/heidelberg_town.py EXTRACTS TILES` writes `src/castles/towns/heidelberg.js`: a ground grid of 20 m and the roofs of the state's 3D survey (LoD2), the houses before the fire of 1693, which are invented along the old lanes, plain houses beyond the old town, the river, and the walls from the plan `data/plans/heidelbergcity.txt`. `src/castles/heidelbergTown.js` wraps the castle in `aboveTown({...})` and draws them by year, with bridges, gates and churches by hand. All bodies are `loose`. The town and the castle together must stay below the limit of 420,000 triangles in `src/castles.test.js`.
