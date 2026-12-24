# Mac and Apple TV apps

Both apps use the data of the website and work offline.

## Mac app

The Mac app opens on the same start page as the website and has a house button for it in its toolbar.

Run `npm ci`, then open `MapHistory.xcodeproj` and run the MapHistory scheme on macOS 26 or newer. Xcode builds the same Vite viewer and bundles its data for offline use. The build script looks for npm on PATH and in the two standard Homebrew locations. Mac Debug builds use local ad hoc signing. Release builds use the App Sandbox and automatic signing. Both TestFlight targets share the bundle identifier `de.h3pdesign.MapHistory`. Regenerate the project with XcodeGen only after changing `project.yml`.

## Apple TV

Run `npm ci` before building the MapHistoryTV scheme for tvOS 18 or later. The build packages the battles, regional sheets, elevation grids, study regions and questions alongside the two SQLite archives. Everything runs offline in English and German. The start page follows the website, with search, key figures and the same five sections.

- **History of the World** has all events with search, regions, coloured topics, timeline and playback, on the globe or the flat map. The relief tiles, rivers, closest zoom, groups, place names and **Map colours** match the website. Egypt and the Roman world open with the maps of [Ancient Egypt](historical-maps.md#ancient-egypt) and the [Roman Empire](historical-maps.md#roman-empire).
- **Discovering the World** has all journeys with search, filters, stations and music, and Cook's life and voyages.
- **Napoleonic Battles** has the nine land battles on 3D terrain (the sea battles are on the website only), with phases, units, animated movements and the **Map colours** choice.
- **Maps and terrain** has the regional sheets with relief, contours, sites and tools for measuring and pins. Pins last until you change the region.
- **Research** has the study regions on the detailed 2D and 3D relief of the website, with dating filters and the chart of records over time, and the research questions.

**Siri Remote.** Play/Pause starts and stops playback. Choose the full screen button, then use the arrows to move the map and Select to pick what is under the crosshair. Back returns to the panel.

**Game controller.** In full screen the right stick moves the map, the left stick turns and tilts the terrain, and the triggers zoom. On the globe both sticks move the map. A selects, Y closes the full screen, and L1 and R1 go to the previous and next entry.

Opening your own files, least-cost paths, water levels and all exports remain in the Mac and web editions, because tvOS has no file access. Sources appear as text, because tvOS has no web browser.
