# Apps for Apple devices

All apps use the data of the website and work offline.

`npm run build` packs the data files (JSON, GeoJSON, elevation grids and databases) with gzip under their usual names, because GitHub Pages allows 1 GB for a website. `public` keeps the plain files. `src/files.js` unpacks them in the website and in the Mac, iPhone, iPad and Vision Pro apps, so every module takes its `fetch` from there. Apple Watch reads the plain files.

## Mac app

The Mac app opens on the same start page as the website and has a house button for it in its toolbar. The Back button beside it (⌘[) returns to the view before.

`src/trail.js` keeps the way back for the website and these apps. A view calls `leaving()` before a choice changes what it shows, and its `place()` returns a function that brings the present state back. `goBack()` and the browser's own buttons follow the same steps.

Run `npm ci`, then open `MapHistory.xcodeproj` and run the MapHistory scheme on macOS 26 or newer. Xcode builds the same Vite viewer and bundles its data for offline use. The build script looks for npm on PATH and in the two standard Homebrew locations. Mac Debug builds use local ad hoc signing. Release builds use the App Sandbox and automatic signing. Both TestFlight targets share the bundle identifier `de.h3pdesign.MapHistory`. Regenerate the project with XcodeGen only after changing `project.yml`.

## iPhone, iPad and Apple Vision Pro

The schemes MapHistoryMobile (iOS 18 or later) and MapHistoryVision (visionOS 2 or later) share the sources in `iOS`. They show the bundled viewer like the Mac app, but keep the tabs and layouts of the website for phones and tablets. `src/app.js` tells the pages which app they run in: `app` is any app, `macApp` the Mac with its toolbar, `touchApp` these two. The start page leads to the Pro screen, exports go to Files, and the sign for full screen hides the status bar. In debug builds `-link "#history?area=c"` opens a view directly.

## Apple Watch

MapHistoryWatch (watchOS 11 or later) is part of the iPhone app and also runs without it. It suggests one event each day (not an anniversary), a timeline of the highlights that turns with the Digital Crown, and a card with a small map for each event. It reads `public/history/events.sqlite`, so new highlights appear by themselves. Give it the same version and build number as the iPhone app, because the App Store asks for that.

## Apple TV

Run `npm ci` before building the MapHistoryTV scheme for tvOS 18 or later. The build packages the battles, regional sheets, elevation grids, study regions and questions alongside the two SQLite archives. Everything runs offline in English and German. `scripts/tv-collections.mjs` packs what is not compressed yet, and `CollectionFiles.data` in `TV/Collections.swift` unpacks it, so read bundled files through it. The start page follows the website, with search, key figures, the same sections and their coloured groups of themes, journeys and wars.

- **History of the World** has all events with search, regions, related themes, coloured topics, naval battles, shipwrecks, inventions, timeline and playback, on the globe or the flat map. Each region opens with its introduction, whose chapters follow the timeline and lead to their events. All [drawn maps](historical-maps.md) of the website are here with their borders, campaigns, trade routes, roads, aqueducts and city plans. **Map** chooses one, switches routes and roads, those of Europe apart from the others, and holds the buttons and keys that belong to it. The switches stand in the groups of the website, and long lists begin short. In full screen, Select on a town or route opens its card, and once more shows the next route there. The hunt for the Bismarck and the voyage of the Titanic play by day and hour, from the cards of their events. The siege of Dybbøl plays step by step under **Map** in the region Denmark, as does the siege of Syracuse in the Peloponnesian War. The two World Wars play from date to date there. The switch *Railways* under *Map* is off at first, as on the website. Its years, player and great railways stand right below it. *Small towns* is on at first; without it only the more important places stay on the maps. *Protestant* and *Catholic* are off at first and appear for the years 1517 to 1700. *Ice* shows the [ice of both poles](historical-maps.md#ice-of-both-poles) with its key, where the website offers it, and also over the journeys of Discovering the World, there on the plain relief and the old maps too. Every invention shows its drawing, and cards lead to linked events and to the other regions of an invention. *Browse all inventions* opens the wall of drawings, with periods, subjects and search. It is also on the start page. *Rulers and family trees* opens the families of the time.
- **Rome and Athens in 3D** open from the start page. **Periods** goes to a time, Play goes through all of them, **Places** flies to a sight, and Select on a building in full screen opens its card. From one period to the next the city fills up as on the website: new monuments rise one after another, houses from the middle outwards, and what is gone fades.
- **Discovering the World** has all journeys with search, filters and stations, and Cook's life and voyages. Each shows the ship, airship or plane of its travellers. **Map** changes their size, and their look from the side or in 3D.
- **Battles** has the land battles on 3D terrain and the sea battles on the 3D sea of the website, with phases, units and animated movements. **Map** switches a sea battle to its flat map, chooses the camera, the ship names and the sounds, and has the **Map colours** choice for the others.
- **Maps and terrain** has the regional sheets with relief, contours, sites and tools for measuring and pins. Pins last until you change the region.
- **Research** has the study regions on the detailed 2D and 3D relief of the website, with dating filters and the chart of records over time, and the research questions.
- **Rulers and family trees** names who ruled Europe in a year and draws the trees of all thrones and families. The arrows of the remote walk from person to person, a press leads into the card with relatives, events and maps, and Back returns. The layout is the website's own `src/familyTree.js`. Each portrait stands there with its author and licence.
- **Art and music** has all works, artists and musicians of the website by period, with search, a page for each, the recordings and a slide show. Author and licence stand below every picture. The cards of events link to it. In the other themes the switch **Art and music** adds these events, and it is off at first, see [Art and music](art-and-music.md).
- **Inventions and inventors** has the drawings of all inventions, the German inventors with their life, works and links, the world's fairs, and the specials on steam engine, diesel engine and rockets with their technical drawings. Their pages lead to each other and to the map. `scripts/tv-collections.mjs` turns drawings in SVG into pictures with `sips`, because Apple TV reads no SVG.
- **Goethe, Schiller and their circle** opens the theme on the History map. **Map** has the people with portraits, meetings, stories and homes.

**Music.** The switch stands at the top of every page. It counts for the whole app and stays for the next visit. The [pieces](music.md) are those of the website and follow the region, the visible years, the open event, the journey or the battle. The button beside the switch goes to the next piece that fits.

**Siri Remote.** Play/Pause starts and stops playback. Choose the full screen button, then use the arrows to move the map and Select to pick what is under the crosshair. The timeline of the History globe stays below the map. **Map › Timeline in full screen** hides it. Back returns to the panel.

**Game controller.** In full screen the right stick moves the map, the left stick turns and tilts the terrain, and the triggers zoom. On the globe both sticks move the map. A selects, Y closes the full screen, and L1 and R1 go to the previous and next entry.

Opening your own files, least-cost paths, water levels and all exports remain in the Mac and web editions, because tvOS has no file access. Sources appear as text, because tvOS has no web browser.

**How the maps get there.** `scripts/tv-maps.mjs` packs `src/tv/maps.js` and the map modules of the website into one file, and lists the regions and maps for the menus. The app runs it in JavaScriptCore on a thread of its own (`TV/MapEngine.swift`). `src/tv/canvas.js` records what the maps draw as numbers, and `TV/MapCanvas.swift` draws them, so keep these two in step. A new file in `src/maps` needs nothing else to appear on Apple TV, as long as its data lie in a folder of `public` as JSON. The ships of the journeys are drawn by `src/ships.js` in the same way. `scripts/tv-collections.mjs` packs which journey has which ship.

**How the 3D scenes get there.** `scripts/tv-sea.mjs` packs the ships, coasts and courses of the sea battles and turns the shaders of `src/seaView.js` into `TV/Sea.metal`. The planes of Midway and Leyte Gulf fly in `TV/AirWing.swift`, a port of `src/airWing.js`, so keep these two in step. The steel ships of Skagerrak come from `src/steelShip.js`, one model for each class, and each phase of that battle is a scene with rows of its own in the course file. `scripts/tv-cities.mjs` lets the website build Rome and Athens for each period and packs the result. It writes `TV/City.metal` from `TV/City.metal.in` and the wall patterns of `src/cityView.js`. Both run with every build. A new sea battle appears by itself. A new 3D city needs its name in `inThree` there, in `CityPlan.all` and on the start page. If a change on the website no longer fits, the build stops and names the place.

## MapHistory Pro

One purchase unlocks battles in 3D, Rome and Athens in 3D and the development of cities in the apps, and import and export on Mac, iPhone, iPad and Vision Pro. A free trial of 7 days and a tip stand beside it. Everything else is free, and the website locks nothing.

`Pro/ProStore.swift` holds the store for all apps, and `Pro/MapHistory.storekit` the test products. The Mac, iPhone, iPad and Vision Pro apps tell their pages through `window.mapHistoryPro`, see `src/pro.js`. In debug builds `-pro YES` unlocks everything. `TVTests/ProTests.swift` and `MacTests/ProMacTests.swift` try the purchases without charge. To try the Mac screen by hand with prices, run `testByHand` with `TEST_RUNNER_HOLD=300`.
