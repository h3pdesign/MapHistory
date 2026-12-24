# MapHistory

[Open MapHistory](https://h3pdesign.github.io/MapHistory/#maps) to explore Aarhus, Bryrup and Rügen in 3D. Open **Maps**, choose a region from the toolbar, select a historic sheet in Layers, and fade in the modern map.

[Join the public TestFlight beta](https://testflight.apple.com/join/uv3X4rk4) for Mac (macOS 26 or later) and Apple TV (tvOS 18 or later). For Apple TV, open the link on an iPhone or iPad signed in to the same App Store account, then install MapHistory from TestFlight on the Apple TV.

## Sections

The start page searches the history of the world and lists every region, battle, map and study. The **Start** tab or the MapHistory logo returns to it. Five more tabs lead to the sections: **History** (History of the World), **Expeditions** (Discovering the World), **Battles** (the Napoleonic battles), **Maps** (regional terrain, import and export) and **Research** (site map and questions). Add `#history`, `#forster`, `#battles`, `#maps`, `#research` or `#questions` to the address for a direct link. The Mac app opens on the same start page and has a house button for it in its toolbar.

## Run locally

The viewer requires WebGL 2. Run `npm ci` on a fresh checkout, then `npm run dev` and open the localhost URL. Use `npm test` for the data and picking tests, `npm run build` for a static build and `npm run preview` to serve it. Serve the contents of `dist` over HTTP. The Pages workflow builds and deploys main. The app has no API keys or upload service. Imports and annotations live in the current tab until a reload or region change.

## Mac app

Run `npm ci`, then open `MapHistory.xcodeproj` and run the MapHistory scheme on macOS 26 or newer. Xcode builds the same Vite viewer and bundles its data for offline use. The build script looks for npm on PATH and in the two standard Homebrew locations. Mac Debug builds use local ad hoc signing. Release builds use the App Sandbox and automatic signing. Both TestFlight targets share the bundle identifier `de.h3pdesign.MapHistory`. Regenerate the project with XcodeGen only after changing `project.yml`.

## History of the World

[Open the historical globe](https://h3pdesign.github.io/MapHistory/#history). It starts in Egypt. Choose a civilisation or region, search in English or German, filter by topic or highlights, and select a marker. A numbered marker groups nearby events. Its ring shows how they divide into topics, and its label names the place of the most important one. Click a group for the list of its events. A large one also moves the map closer. The list stays one click away while you read an entry. Small dots are minor events. **Map colours** under **Base map** recolours the globe in green, parchment, blue or grey, or keeps its original colours, slightly darkened. The choice is shared with the battles and Research. The same list appears for repeated visits in Discovering the World. The timeline has one lane for each category. Drag on the strip below it to choose years, move the window or pull its edges. Arrow, plus and minus keys do the same. **All years** restores the full time range. Start playback to follow events chronologically. The expeditions of Discovering the World appear as events too: select one to see its route on the globe, or **Follow the journey** to play it. The card also links to the full journey in Discovering the World, and so do related events such as a battle fought on the way. The **Viking Age** has its own events and voyages, from the first raids to 1066 and the end of Norse Greenland. Routes added with **Expedition routes** stay visible across years. Both projections have a full-screen button above the zoom controls. Click or tap a route, or its name, for its dates, side, places, length and the events beside it. Expeditions list their stops there. Several routes close together open as a list. Where a line has room, a small label along it gives up to three words and the date, on the world view as well as close up. Click or tap a town, or its name, to see when it was founded and what it is called today. Resting the mouse on it shows the short form. Where an event marker covers the town, its card has a button **About** the town.

The database holds 7,839 events and 191 expeditions, with overlapping Egyptian, Mesopotamian, Phoenician, African, Islamic, Persian, Greek, Roman, Mediterranean, European, Chinese, Maya, Aztec, Inca, Renaissance, Danish, British, French, Russian, Prussian, Caribbean pirate, Arctic and Antarctic groups. The dates follow historical numbering without a year zero. Some points represent sites of evidence or representative locations. Entries identify known uncertainties and name their source: museums, universities, journals, UNESCO and reference works. Only 52 of the first entries still link to Wikipedia. About 1,000 Greek and Roman entries link to ancient texts and chronologies at Attalus, LacusCurtius and Livius. The link supports the event and its date. Traditional or debated dates are marked as approximate. For the approximate reigns of Egyptian kings, the linked chronology supports the dates rather than every detail of the summary. Many European and prehistoric records come from the History Vision chronology, with German texts, categories and approximate places added here.

Under **Base map**, choose [ancient Egypt](#ancient-egypt), [Mesopotamia](#mesopotamia), the [African kingdoms](#african-kingdoms), the [Caliphates](#the-caliphates), the [Byzantine or Ottoman Empire](#byzantium-and-the-ottoman-empire), the [Roman Empire](#roman-empire), the [migration period](#migration-period), [medieval Europe](#medieval-europe), [Danish history](#denmark), [British and Scottish history](#britain-and-scotland), [French history](#french-history), the [British expansion overseas](#british-expansion-overseas), the [Spanish, Portuguese and Dutch expansion](#spanish-portuguese-and-dutch-expansion), [Renaissance Europe](#renaissance-europe), [the Maya](#the-maya), the [Aztec Empire](#aztec-empire), the [Inca Empire](#inca-empire), [ancient China](#ancient-china), [France under Louis XIV](#louis-xiv), the [Russian Empire](#russian-empire), the [Great Northern War](#great-northern-war), the [Hundred Years’ War](#hundred-years-war), the [Thirty Years’ War](#thirty-years-war), the [pirates of the Caribbean](#pirates-of-the-caribbean), the [South American wars of independence](#south-american-wars-of-independence), the [Seven Years’ War](#seven-years-war), [Prussia](#prussia), the [French Revolution](#french-revolution), [Napoleonic Europe](#napoleonic-europe), the [World Wars](#world-wars) or one of five public domain sheets of Europe to lay over the globe or flat map. Each sheet was aligned to modern coordinates with control points on coasts and cities, then clipped at its printed edge. Older coastlines can still differ from modern positions, especially in eastern Europe. Zooming in replaces a sheet with its 8K version where the graphics hardware supports it.

| Shows | Sheet |
| --- | --- |
| c. 500 | [Karl von Spruner, historical atlas no. 3](https://commons.wikimedia.org/wiki/File:K.v._Spruner%27s_histor._Atlas_N%C2%BA_3_-_Europa_im_Anfange_des_VI._Jahrhunderts.jpg), a 19th-century reconstruction |
| 1762 | [Jean Janvier, L’Europe divisée en ses principaux États](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~327995~90096530), David Rumsey 13420.007 |
| 1812 | [Andriveau-Goujon, Europe en 1812](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~202831~3001102), printed around 1838, David Rumsey |
| 1844 | [Society for the Diffusion of Useful Knowledge, Europe](https://commons.wikimedia.org/wiki/File:1844_SDUK_Map_EUROPE_From_The_Society_for_the_Diffusion_of_Useful_Knowledge_London.jpg) |
| 1912 | [Rand McNally, New Library Atlas Map of Europe](https://www.loc.gov/item/2007627462/), Library of Congress |

### Ancient Egypt

**Ancient Egypt** is drawn from open data like the Roman map and appears by itself when you choose **Egypt**. It shows the flood plain, the Nile, about 140 main sites with their ancient names and 400 smaller ones. Zoom in until each pixel covers about a metre to see the ground plans of some 1,460 pyramids, temples, tombs and other structures, among them Giza, Saqqara, Dahshur, Karnak, Luxor and the Theban west bank. The relief along the Nile has cells of about 60 m, and 30 m at the main sites.

- Monuments, river and lakes: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), through [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The adapted files in `public/egypt` are available under the same licence.
- Smaller sites: [Pleiades datasets 4.1](https://doi.org/10.5281/zenodo.15540082), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The main sites and their ancient names were listed by hand and most positions checked against Pleiades.
- Flood plain: derived from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) as flat land a few metres above the river. Coast: GSHHG.

The river and the lakes follow their modern course, and the lost branches of the Delta are not drawn. Sites from all periods of ancient Egypt appear together. Temples that were moved for the Aswan High Dam have their ground plans at their present place. Event markers are approximate and can lie some hundred metres from a monument. `scripts/egypt.py` rebuilds the files and `scripts/earth.py` the relief.

### Mesopotamia

**Mesopotamia** is drawn like the map of ancient Egypt and appears by itself when you choose **Mesopotamia**. It shows the river plain, the Tigris and Euphrates with their side rivers, lost river courses and canals (dashed blue), main roads (dashed brown), about 120 main sites with their ancient names and 320 smaller ones. Zoom in until each pixel covers about a metre to see the ground plans of temples, palaces, ziggurats and city walls, among them Babylon, Ur, Uruk, Assur, Nineveh, Kalhu, Dur-Sharrukin, Mari, Susa and Hatra. The region has 82 new events from the first villages to the excavations of the 19th and 20th centuries, each with its source.

- Monuments, rivers and lakes: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), through [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The adapted files in `public/mesopotamia` are available under the same licence.
- Sites with cuneiform texts and their ancient names: [Cuneiform Inscriptions Geographical Site Index 1.7](https://doi.org/10.5281/zenodo.14568765), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Further sites and ground plans: [Pleiades datasets 4.1](https://doi.org/10.5281/zenodo.15540082), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- Canals: [Ancient World Mapping Center](https://github.com/AWMC/geodata), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- River plain: derived from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) as flat land a few metres above the rivers. Coast: GSHHG.
- Events: mainly the Metropolitan Museum of Art, the Louvre, the British Museum, Oracc and the Babylonian chronicles on [Livius](https://www.livius.org).

Rivers, marshes and the coast follow their modern course. The lost courses follow [Steinkeller 2001](https://ancientportsantiques.com/wp-content/uploads/Documents/PLACES/IndOc-Gulf/TigrisEuphrates-Steinkeller2001.pdf) in outline and are drawn from city to city. Roads are not surveyed either: they join towns known from the Assyrian King’s Road and the Persian Royal Road along the easiest ground. Modern reservoirs are left out, except in the most distant view. Sites and buildings of all periods appear together, many mounds have no mapped ground plan, and dates before about 1400 BC follow the middle chronology. `scripts/mesopotamia.py` rebuilds the files and describes its inputs, and `scripts/earth.py` rebuilds the relief.

### African kingdoms

**800 BCE–1900 · African kingdoms** appears by itself when you choose that region. It follows Kush, Aksum, Christian Nubia, Ghana, Mali, Songhai, Great Zimbabwe, the Swahili Coast, Ethiopia, Kongo, Benin, Asante and others through 30 realms, 98 places and 11 trade roads. It continues [ancient Egypt](#ancient-egypt) up the Nile. Realms, towns and roads appear in the years in which they existed. While more than 450 years are visible, short phases such as Kushite rule over Egypt stay hidden. The buttons under **Chapters** lead through eight periods with 29 routes, from Piye’s march to the Delta to the war between Ethiopia and Adal. The region adds 107 events in English and German. Events that belong to a journey, such as those of Ibn Battuta, James Bruce, Mungo Park and David Livingstone, link to it in [Discovering the World](#discovering-the-world).

- Realms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0. Its outlines were missing or did not fit the known sites for the Garamantes, Makuria, Alwa, Kanem, Songhai, Zagwe, Ife, Benin, Asante, Mapungubwe, Great Zimbabwe, Mutapa and Torwa. Those are hand-drawn heartlands.
- Coasts: [Natural Earth](https://www.naturalearthdata.com/), public domain.
- Places and trade roads were listed by hand in `scripts/africa.py`, routes in `data/campaigns/africa.txt` and events in `data/chronology-africa.txt`. Most positions were compared with Wikidata.

Few of these kingdoms had surveyed borders, so all outlines are approximate and drawn with soft dashes. The site of Njimi is unknown and that of Niani is debated. The positions of Kirina, Tondibi, Wayna Daga, Eltekeh and Kukiya are approximate. Routes join known stops; the course across the Sahara and at sea is schematic. `scripts/africa.py` rebuilds the map.

### Ancient China

**Ancient China** appears by itself when you choose **China**. It shows the Han Empire around the year 2 CE, when a census counted 57.5 million people: the capital Chang'an, the provinces and the seats of the commanderies, main roads, passes, rivers and mountains, the neighbouring peoples, the oasis states of the Western Regions and the remains of the Qin and Han walls. About 190 main places were chosen by hand, among them earlier capitals, Neolithic towns and royal tombs. Some 1,400 further archaeological sites follow as you zoom in. Close up you see the outlines of the Weiyang Palace and other sites, the burial mounds of the emperors, the pits of the Terracotta Army, and the ground plans of the Forbidden City, the Temple of Heaven and the temple of Confucius in Qufu. Events run from the walled city of Liangzhu to modern times and link to the journeys of Zhang Qian, Faxian, Xuanzang, Marco Polo, Zheng He and Jorge Álvares.

- Walls, pits, palaces, temples, large rivers and lakes: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), through [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The adapted files in `public/china` are available under the same licence.
- Further sites: [Wikidata](https://www.wikidata.org), CC0, in `data/china-sites.txt`. Sites whose names point to the time after about 930 were left out, but their dates are mostly not recorded, so some are later than the Han.
- Other rivers: [Natural Earth](https://www.naturalearthdata.com/). Relief, and the height of the burial mounds: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/).
- Commandery seats and other main places were listed by hand and most positions compared with Wikidata. Seats are often known only to the nearest town.

The roads were calculated over the terrain between known stations and are not surveyed. Borders are not drawn, because no free data was available, and names of provinces and peoples stand roughly in the middle of their area. The pale line shows the much later walls of the Jin (12th century) and the Ming. The Yellow River follows an approximate course from before 11 CE, other rivers their modern one. The sizes of the burial mounds are rounded. `scripts/china.py` rebuilds the files and `scripts/earth.py` the relief.

### Roman Empire

**200 · Roman Empire** is not a scan. It is drawn from open research data at screen resolution, so it stays sharp at every zoom. It appears by itself when you choose **Roman world**, unless another sheet is on. It shows the provinces around 200 CE with their Latin names, the frontier and its walls, 14,769 road sections (thick for main roads, thin for secondary roads, dashed for conjectured ones), and about 6,500 places. Red dots are provincial capitals and other leading cities, red squares are legionary bases and outlined squares are forts. More places appear as you zoom in.

- Roads: [Itiner-e](https://doi.org/10.5281/zenodo.17122148), de Soto, Pažout, Brughmans et al. 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Converted to degrees and simplified.
- Places: [Pleiades datasets 4.1](https://doi.org/10.5281/zenodo.15540082), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Selected near roads, some names shortened.
- Provinces, frontier and walls: [Ancient World Mapping Center](https://github.com/AWMC/geodata), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The adapted files in `public/rome` are available under the same licence.
- Coast: [Natural Earth](https://www.naturalearthdata.com), public domain.

Province borders are reconstructions, and those in deserts and mountains are the least certain. The source has no border between Galatia and Cappadocia, so they share one area on the map of 200. It also keeps southern Scotland, which was cut off at Hadrian’s Wall. Places come from every century of Roman rule and are not all attested in 200. Capitals and legions were listed by hand. `scripts/rome.py` rebuilds the files and describes its inputs.

**Phases.** Buttons in the panel lead through 13 phases from the Social War in 91 BCE to the crisis of the third century, with the armies' routes, the events and the territory of the time. The timeline works as well: when the visible years end between 91 BCE and 284 CE, the map shows the provinces of that year. Orange marks land gained in the visible years, pale areas are allied or client states, and dashed areas were held only for a time. In the civil wars, colours show who controlled which provinces. Roads appear from 98 CE, because the road data describe the second century.

The areas are the provinces of 200, divided where older borders ran through them. The borders of 60 BCE follow the Ancient World Mapping Center, and the Rhine, Danube and Elbe follow Natural Earth. The other dividing lines, the extent of client states and all campaign routes are generalised by hand from standard accounts and ancient authors, so read them as an overview. Years of annexation are often debated. `scripts/romephases.py` holds the table of provinces and rulers, and `data/campaigns/rome.txt` the routes.

### Persia and Alexander

**550–30 BCE · Persia, Alexander and his successors** appears by itself when you choose **Persia and Alexander**. It shows the realms between Greece and India in 21 stages, from the kingdoms before Cyrus to the last Ptolemies. The borders follow the last visible year, so the timeline and playback move them too. With all years visible, the map shows Alexander's march and his empire in 323 BCE. Eleven phases in the panel show 57 routes of armies and fleets, among them Cyrus, Xerxes, the Ten Thousand, Alexander as far as the Hyphasis, Seleucus, Antiochus III and the Parthians. A dashed line marks the Royal Road from Sardis to Susa. Towns appear from the time of their foundation.

- Realms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed here: some areas were assigned to other rulers or years, among them Babylonia after 539, Egypt from 404 to 343 and Alexander's conquests. Persis, the Indus lands and the eastern edge of Media were set by hand. Borders were rounded and coasts fitted to [Natural Earth](https://www.naturalearthdata.com), public domain.
- Routes: `data/campaigns/alexander.txt`. They join places named by ancient authors. The course between them is approximate, and several places, such as the Persian Gate, the Hyphasis crossing and Phraaspa, are not located for certain.
- Events: `data/chronology-alexander.txt`, which link to Herodotus, Polybius, Strabo and Plutarch in the Perseus Digital Library, to Livius and to UNESCO. They appear with the Greek and Roman events of the same years.

Borders of ancient empires were zones rather than lines. Those in deserts, in Central Asia and in the Indus lands are the least certain, and how far the Medes ruled to the east is disputed. `scripts/persia.py` rebuilds the map and holds the table of realms.

### Migration period

**375–568 · Migrations** appears by itself when you choose **Migration period**. It shows the movements of peoples from the Hun advance to the Lombard entry into Italy: 78 routes in 11 groups, from the Huns and the Danube to the Lombards and Avars. A button for each group sets its years and moves the map there. The kingdoms below the routes follow the last visible year in nine steps (395, 420, 450, 460, 480, 500, 526, 555 and 568). The whole period shows them around 480. Squares mark royal and imperial seats. Italic names mark peoples without a mapped kingdom.

- Kingdoms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0, with coasts fitted to [Natural Earth](https://www.naturalearthdata.com). Its borders are estimates. Three areas were changed for 480: Italy, which the source leaves empty from 476 to 489, is given to Odoacer with the extent of the Western Empire of 475. The Ostrogoths in Pannonia and the Lombards in Scania are left out, because written accounts place them elsewhere by then.
- Routes: `data/campaigns/migrations.txt`. They join places named by ancient writers such as Ammianus Marcellinus, Jordanes, Procopius and Paul the Deacon, and by J. B. Bury’s [History of the Later Roman Empire](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/secondary/BURLAT/home.html). The course between two places is approximate. A line stands for the main group, not for a whole people on the move.
- Events: `data/chronology-migrations.txt`. Each links to an ancient text, a university, a journal or a reference work. The Anglo-Saxon landings before 550 follow later tradition.

`scripts/migrations.py` rebuilds the kingdoms and describes its inputs.

### The Caliphates

**622–1258 · The Caliphates** appears by itself when you choose **Islam and the Caliphates**. Over long spans it shows the conquests in three steps, to 633, 655 and 740. Buttons in the panel, or the timeline, lead through nine periods from the Hijra to the fall of Baghdad with the realms of each time. 16 campaigns with 80 routes follow the armies from Arabia to Spain, Central Asia and Sind, the fall of the Umayyads, the Fatimids, the Almohads and Saladin. **Trade routes** replaces them with 16 roads and sea routes, such as the Khurasan Road, the pilgrim road Darb Zubayda and the voyages from Basra to Guangzhou. Towns appear from the time of their foundation. The region has 185 events and links Ibn Fadlan to his journey in Discovering the World.

- Realms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed here: each period shows the borders of one year within it, borders were rounded and coasts fitted to [Natural Earth](https://www.naturalearthdata.com), public domain.
- Towns and trade routes were listed by hand in `scripts/caliphates.py`, the armies in `data/campaigns/caliphates.txt`. Roads and sea routes join known stations and are approximate in between.
- Events: `data/chronology-caliphates.txt`, with links to Encyclopaedia Iranica, the Metropolitan Museum, UNESCO, the Stanford Encyclopedia of Philosophy, MacTutor and others.

Early Arabic accounts were written down generations later and often disagree by a year or more, as for Qadisiyya, Nahavand and Damascus. The sites of Yamama, Ajnadayn, Qadisiyya, Siffin, the Zab, Talas and Montgisard are approximate. Uqba's ride to the Atlantic is tradition. Borders in the Sahara and in Arabia were zones of influence. `python3 scripts/caliphates.py <folder>` rebuilds the map.

### Medieval Europe

**1400 · Medieval Europe** appears by itself when you choose **Medieval Europe**. It is drawn from open research data like the Roman map. The year 1400 was chosen because roads and borders are best recorded for it. It shows the realms around 1400, the outline of the Holy Roman Empire (violet), 17 named routes such as the Via Francigena, the Way of St James and the Via Regia (blue), and about 2,900 towns and passes. Red lines are roads from late medieval and early modern sources, dashed where their course is uncertain. Grey-brown lines are Roman main roads. They fill the regions without an open medieval source, above all France, Italy, Hungary and the Balkans, and do not prove use in 1400. Squares mark towns and offices of the Hanse, violet dots archbishoprics. Close up, towns also show their university, fair or see.

- Roads and towns between Flanders, Denmark and Novgorod: [Viabundus 2.1](https://doi.org/10.5281/zenodo.25012263), Holterman et al. 2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Roads recorded only after 1400 are left out.
- England and Wales: roads of the Gough Map, [Oksanen and Brookes 2024](https://doi.org/10.5284/1124312), through [Hotham 2026](https://doi.org/10.5281/zenodo.24043678), CC BY 4.0.
- Spain and Portugal: the road book of Juan Villuga from the 1540s, [Ferreira-Lopes](https://doi.org/10.5281/zenodo.8239461), CC BY 4.0.
- Roman roads: [Itiner-e](https://doi.org/10.5281/zenodo.17122148), CC BY 4.0.
- Realms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0. Borders were rounded, small enclaves merged and coasts fitted to [Natural Earth](https://www.naturalearthdata.com).
- Further towns in the south and west: names and positions from [Stadestér 1.0](https://doi.org/10.5281/zenodo.17180328), MIT. They carry their modern names.

Borders are general and small lordships are missing. The named routes follow the shortest way along these roads between stops set by hand, with straight lines across gaps such as the Gotthard. Main towns, their notes and the passes were listed by hand. `scripts/medieval.py` rebuilds the files and describes its inputs.

### Renaissance Europe

**1494 · Renaissance Europe** appears by itself when you choose **Renaissance**. It shows the realms at the start of the Italian Wars and 181 towns. Dots mark centres of art (red), universities (violet) and trading and banking towns (brown), squares mark towns with a press by 1500. Four named lines show the Taxis post of 1490 and the voyages of the Venetian galleys. Fifteen buttons follow the Greek scholars who came to Italy, the first printers, Leonardo, Dürer, Raphael, Erasmus, Copernicus and El Greco, and the Italian Wars from 1494 to 1527. About 160 events cover art, building, learning and politics.

- Realms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0, smoothed and fitted to [Natural Earth](https://www.naturalearthdata.com). The source leaves out Siena, Lucca, Ferrara, Mantua and Urbino. They were added with the provinces of today, so their borders are approximate.
- First presses and universities: checked against the [Atlas of Early Printing](https://github.com/jebowe3/atlas-of-early-printing), University of Iowa, and Wikidata. A press may be older than its first dated book.
- Journeys, wars and trade routes were set by hand. The wars follow [History of War](https://www.historyofwar.org/articles/wars_italian_wars.html). Lines between stops are schematic.
- Every event links to its source, mostly encyclopedias, museums and university pages.

`scripts/renaissance.py` rebuilds the files and describes its inputs.

### Denmark

**Danish history** appears by itself when you choose **Denmark**. It runs from the hunters of the Ice Age to the present. From 965 the map shows the realm in the last visible year: the kingdom with Scania, Halland and Blekinge until 1658, Schleswig and Holstein, the Kalmar Union with Norway and Sweden, Estonia, Iceland, Greenland and the West Indies. Dashed areas were lost in the visible years. Thirteen buttons lead through the periods, and twelve more show wars with 49 routes, from the crusade against Arkona in 1168 to Dybbøl and Als in 1864.

Zoom in for more detail: 211 towns from the time of their first record, old roads and ferries, rivers and lakes, finds, castles and monasteries, the walls of the Danevirke, the Viking ring fortresses in their true size, and some 25,000 barrows, dolmens, runestones, ship settings, castle mounds and manors. The relief has cells of about 60 m, and 30 m at the main sites. The region adds 201 events, each with its source.

- Borders: put together from the districts of today in [geoBoundaries](https://www.geoboundaries.org/) (CC BY 4.0) and [Natural Earth](https://www.naturalearthdata.com/) (public domain), with the shore of GSHHG. The years are in the table `TERRITORY` in `scripts/denmark.py`.
- Towns, roads and ferries: [Viabundus](https://doi.org/10.5281/zenodo.25012263) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Rivers and lakes: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), through [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). `public/denmark` is available under the ODbL too.
- Monuments: [Wikidata](https://www.wikidata.org/) (CC0), which took protected sites from the Danish register of ancient monuments.
- Events: [Aarhus University](https://cas.au.dk/en/danish-history), the [National Museum of Denmark](https://en.natmus.dk/), the encyclopedia [Lex.dk](https://lex.dk/) and others, in `data/chronology-denmark.txt`. Finds, castles and monasteries were listed by hand in `data/denmark-places.txt` and most positions compared with Wikidata.

Borders follow the municipalities of today and can be some kilometres off. The royal enclaves in western Schleswig, the shares of the dukes of Gottorp, the parishes exchanged in 1864 and the land lost to the Wadden Sea are not drawn, nor the years 1332 to 1340 without a king, when the kingdom was pawned. The Danevirke was drawn by hand and is accurate to a few hundred metres. Barrows of all periods appear together. Thousands more are not in Wikidata, and Scania and Schleswig have no monuments here. The course of army routes between their stops is approximate. The Danish phases of the Thirty Years’ War and the Great Northern War are on [their](#thirty-years-war) [maps](#great-northern-war).

Danish events of the other themes appear here as well, such as the Viking voyages, the Kalmar Union, Lutter, Tordenskiold and Nelson at Copenhagen. Buttons under the region lead to the Viking Age, medieval and Renaissance Europe, the Thirty Years’ War, the Great Northern War, Napoleonic Europe and the World Wars, and back.

To rebuild, run `python3 scripts/denmark.py FOLDER`, whose header lists the files it needs. [kingdomMap.js](src/kingdomMap.js) draws the map and can show another country from files of the same form.

### German history

**843 to today · Germany and the Holy Roman Empire** appears by itself when you choose **Germany and the Holy Roman Empire**. Its borders change with the last visible year in 33 stages: East Francia, the duchies of the Ottonians and Hohenstaufen, the electors, the Imperial Circles, the Confederation of the Rhine, the German Confederation, the Empire of 1871, the Weimar Republic, the occupation zones, the two states and the states of today. Buttons in the panel lead through the periods. Paler areas belonged to Prussia outside the Empire or the Confederation. Lands occupied from 1939 to 1945 are on the map of the World Wars. Close views show old roads, towns by the year of their foundation, and castles, palaces and monasteries.

The region adds 175 events, each with its source, and ten campaigns and journeys from Otto the Great’s march to Rome to the Berlin Airlift. Five wars of 1849 to 1871 come from the map of Prussia. Events of the other themes that took place in Germany or in the Empire north of the Alps appear here as well.

From 962 to 1805 the maps of the other themes that show Central Europe draw the border of the Empire in gold, for the last visible year. `src/empireBorder.js` adds it by `span` and `box`, so a new map needs nothing.

- Borders until 1805 and of 1919 to 1938: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0. They follow a coarse grid and were rounded, so they can be off by 10 to 20 km. Hundreds of small territories are not shown one by one. The loose claims of the Empire in Italy after 1459 are left out.
- Imperial Circles from 1512 to 1792 and the states from 1815 to 1918: [HistoGIS](https://github.com/acdh-oeaw/histogis-data), Austrian Academy of Sciences, CC BY 4.0. The circles of 1512 also stand for the years from 1459.
- The duchies from 925 to 1180, the kingdoms of Burgundy and Italy, the zones within Baden-Württemberg and the border through Berlin are drawn by hand and approximate.
- Borders of 1812: the map of [Napoleonic Europe](#napoleonic-europe).
- Coasts, today’s states and neighbours: [Natural Earth](https://www.naturalearthdata.com), public domain.
- Roads and northern towns: [Viabundus 2.1](https://zenodo.org/records/25012263), CC BY 4.0. South of about 50° north it has few entries, so towns there come from `data/germany-places.txt`.
- Castles, palaces and monasteries: [Wikidata](https://www.wikidata.org), CC0. Most have no year of foundation, so they appear together from a typical year of their kind.
- Events: `data/chronology-germany.txt`, with links to [German History in Documents and Images](https://germanhistorydocs.org), the [Deutsche Biographie](https://www.deutsche-biographie.de), the [German Historical Museum](https://www.dhm.de/lemo) and encyclopedias.
- Rebuild the borders with `python3 scripts/germany.py FOLDER`. The script lists its inputs.

### Britain and Scotland

**British and Scottish history** appears by itself when you choose **Britain and Scotland**. It covers Britain and Ireland from the last Ice Age to the present. Thirteen buttons lead through the periods, each with its own borders: Roman Britain, the early kingdoms with Picts, Dál Riata and Northumbria, the Danelaw, the Kingdom of the Isles, the Wars of Independence, the Union and the Irish border of today. Fifteen more show 56 routes, from Claudius and Agricola to Wallace and Bruce, Glyndŵr, the Armada, Montrose, Cromwell, Culloden and Ireland in 1798.

Zoom in for more detail: 324 towns, castles, abbeys, brochs, Roman forts, Pictish sites and early works, the names of tribes, regions and Highland clans, 4,147 hillforts before the Romans, Roman roads, the roads of the late medieval Gough Map, the Highland military roads, the walls of Hadrian and Antoninus, Offa’s Dyke and the registered battlefields of England. The relief has cells of about 230 m, 120 m in the Highlands, Snowdonia and Wiltshire, and 60 m around Edinburgh, Stonehenge, Glencoe and Skara Brae. The region adds 201 events and shows 610 in all, including British events and expeditions of the other themes.

- Shores: GSHHG (LGPL). Borders of today: [Natural Earth](https://www.naturalearthdata.com/) (public domain). Older borders were drawn by hand and are listed in `scripts/britain.py`.
- Roman roads: [Itiner-e](https://doi.org/10.5281/zenodo.23673516) (CC BY 4.0). Medieval roads: [Gough Map study](https://doi.org/10.5281/zenodo.24043678) (CC BY 4.0).
- Hillforts: [dataset after the Atlas of Hillforts](https://doi.org/10.5281/zenodo.23649936) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The points in `public/britain/detail.json` stay under this licence.
- Battlefields: © Historic England, contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Events: UNESCO, Historic Environment Scotland, National Records of Scotland, the Oxford Companion to British History at encyclopedia.com and others, in `data/chronology-britain.txt`. Places are in `data/britain-places.txt`. Positions were compared with Wikidata.

Borders before about 1100 are only approximate, and those of the Highland lordships and Irish kingdoms later too. Each period shows one state of affairs, so changes within it, such as Berwick or the growing English rule in Ireland, are only in the events. Names of tribes and clans mark the middle of their lands. The sites of Mons Graupius, Degsastan, Winwæd and Mynydd Carn are uncertain. Register battlefields cover England only. Routes between their stops are approximate.

To rebuild, run `python3 scripts/britain.py FOLDER`, whose header lists the files it needs. [britainMap.js](src/britainMap.js) draws the map.

### British expansion overseas

**1497–today · British expansion overseas** appears by itself when you choose that region. It follows the English, Scottish and British possessions from Cabot's voyage to the overseas territories of today. The map shows the state of the last visible year and opens with 1921, close to the greatest extent. Buttons show or hide the colonies with British India, the dominions, and the protectorates, mandates and occupied lands. There are 155 forts, ports and towns with their owner of the time, 17 trade and steamship routes, and the names of peoples and states that kept their own land. Dotted lines mark the transport of enslaved people. With 120 visible years or fewer it also draws 19 expeditions of [Discovering the World](#discovering-the-world), among them Cook, Mungo Park and Livingstone.

Eighteen buttons show 51 routes of voyages and wars, from Roanoke, the Mayflower and the First Fleet to the Opium War, the Indian Rebellion, the Zulu and Boer wars, the Empire Windrush and the Falklands. The region adds 118 events and shows 279 in all, including British events of the other themes such as the Seven Years’ War and the American War of Independence.

- Possessions: [Cliopatria](https://zenodo.org/records/24518977) (CC BY 4.0) for North America, India, Burma, Australia and southern Africa. Elsewhere the borders of today’s countries from [Natural Earth](https://www.naturalearthdata.com/) (public domain) stand for the colonies that became them, with the years in `scripts/empire.py`.
- Posts, routes and names: listed by hand in `data/empire-posts.txt`, `data/empire-lanes.txt` and `data/empire-names.txt`, voyages and wars in `data/campaigns/empire.txt`. Positions were compared with Wikidata.
- Events: `data/chronology-empire.txt`, from the Oxford Companion to British History and other works at encyclopedia.com and from UNESCO. Each entry links its source.

Inland borders were often claims rather than rule on the ground, and princely states count as part of British India. Courses at sea are approximate.

To rebuild, run `python3 scripts/empire.py FOLDER`, whose header lists the files it needs. [colonialMap.js](src/colonialMap.js) draws the map.

### Spanish, Portuguese and Dutch expansion

**1415–1800 · Spanish, Portuguese and Dutch expansion** appears by itself when you choose that region. It covers the whole world, from the capture of Ceuta to the end of the Dutch East India Company. Buttons show or hide Spain, Portugal and the Netherlands. The map shows the state of the last visible year: possessions in 23 stages, 171 forts, ports, towns, missions and mines with their owner of the time, 27 sea and trade routes, and the names of peoples and states that kept their own land. Dotted lines mark the transport of enslaved people. With 120 visible years or fewer it also draws the voyages from [Discovering the World](#discovering-the-world), 16 of them new, from Cadamosto to Malaspina.

Seventeen groups of conquests and wars with 92 routes follow, from Morocco and the Antilles to Jenkins’ Ear and the Cape Colony. The region adds 126 events, among them resistance by the Mapuche, Pueblo, Khoikhoi and others, epidemics, and the slave trade. About 100 more are shared with the maps of the Maya, Aztecs, Inca, Africa, India, the Renaissance and the Seven Years’ War.

- Possessions: [Cliopatria](https://zenodo.org/records/24518977) (CC BY 4.0), cut at coasts from [Natural Earth](https://www.naturalearthdata.com/) (public domain) and corrected by hand in `scripts/expansion.py`.
- Forts, routes and names: listed by hand in `scripts/expansion.py`, conquests in `data/campaigns/expansion.txt`. Most positions were compared with Wikidata.
- Events: `data/chronology-expansion.txt`, mostly reference works on Encyclopedia.com, with museums, universities and archives. Each entry links its source.

Inland limits are rough. Large areas shown as Spanish or Portuguese were claimed rather than ruled, and Indigenous peoples held them. Sea and trade routes are schematic. `scripts/colonial.py` and `src/colonialMap.js` can draw other overseas empires from the same kind of list.

### Byzantium and the Ottoman Empire

**330–1453 · Byzantine Empire** and **1299–1699 · Ottoman Empire** each have a map that follows the timeline. Buttons choose one of 26 dates between 390 and 1699. The map then shows the borders of that time, the neighbours, the successor and crusader states after 1204 and the lands that paid tribute to the sultan. Towns carry their Greek and Turkish names. Arrows show 65 routes in 22 campaigns, from Belisarius in Africa in 533 to the relief of Vienna in 1683.

The [plan of Constantinople](#city-plans) shows the city itself. About 195 new events cover the founding, the sieges, the Fourth Crusade, the fall in 1453 and the Ottoman advance to Vienna.

Sources: borders from [Cliopatria](https://zenodo.org/records/24518977) (CC BY 4.0), coasts from [Natural Earth](https://www.naturalearthdata.com/) (public domain), the shoreline around Istanbul from [Overture Maps](https://overturemaps.org/) with data © OpenStreetMap contributors ([ODbL](https://opendatacommons.org/licenses/odbl/)). The events name their own sources: World History Encyclopedia, UNESCO, the Vienna city archive's history wiki, Treccani, Larousse, and the reference works at Encyclopedia.com.

Borders are approximate and stand for a longer time than the year on the button. The source gives the Ottomans eastern Anatolia too early, so their land before 1395 is cut off there. The shore is the modern one, except for the new land at Yenikapı. Courses between the named places of a campaign are approximate, and the site of Myriokephalon is uncertain. Run `python3 scripts/empires.py SOURCES` to rebuild both maps. The Apple TV app does not draw them yet.

### Russian Empire

**1462–1917 · Russian Empire** appears by itself when you choose that region. Its borders follow the timeline in 18 steps, from the Grand Principality of Moscow through the conquest of Siberia to Alaska, Central Asia and the eve of the First World War. Towns appear once they were founded. **Campaigns and the way east** holds 42 chapters, from Novgorod and the Ugra through Yermak, Bering, Russian America, Suvorov, the Caucasus and the Crimean War to the Trans-Siberian Railway and the Baltic Fleet’s voyage to Tsushima.

The region joins what other themes already tell about Russia: 145 events of its own stand beside about 195 shared ones, from Kievan Rus and the Mongols through the Great Northern War, the Seven Years’ War and Napoleon to the Soviet Union. Their campaigns are shared too: a line such as `+ napoleon/russia1812` in `data/campaigns/russia.txt` copies one of another file, and the view of all maps draws it once. The journeys of Nikitin, Dezhnev, Bering and Forster link to Discovering the World.

- Borders: [Cliopatria](https://doi.org/10.5281/zenodo.24518977), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Coast: [Natural Earth](https://www.naturalearthdata.com), public domain.
- Events: mainly the *Encyclopedia of Russian History* and the *Encyclopedia of the Age of Industry and Empire*, linked at each entry.

Cliopatria leaves out Chukotka beyond 180 degrees; it is coloured with the land west of it. Borders in Siberia and the steppe mark claims rather than firm control, and one step stands for the years around it. Routes join documented stops, and their course in between is approximate. Dates are Gregorian from 1700, before that Julian as in the sources. `scripts/russia.py` rebuilds the map from the files named at its top.

### Mongol Empire and Silk Road

**1206–1368 · Mongol Empire and Silk Road** appears by itself when you choose **Mongol Empire & Silk Road**. It shows the empire, its khanates and their neighbours in 16 stages, the main land and sea routes of the Silk Road and about 95 towns with notes. The borders follow the last visible year. With the whole period visible they show the four khanates of 1294. Sixteen campaign buttons lead from China to Hungary, to Japan, Java and Syria, along Marco Polo's journey and along the Black Death. While the visible years end between 1347 and 1353, dots mark 195 towns that plague had reached. Red dots are new in the last visible year.

The journeys of Changchun, John of Plano Carpini, William of Rubruck, Marco Polo, Rabban Bar Sauma and Ibn Battuta open in Discovering the World.

- Borders: [Cliopatria](https://doi.org/10.5281/zenodo.24518977) (CC BY 4.0), smoothed and fitted to the coast of [Natural Earth](https://www.naturalearthdata.com/) (public domain).
- Silk Road: [digitised routes by Kovács](https://doi.org/10.5281/zenodo.22734751) (CC BY 4.0). They combine many centuries, not only the Mongol period.
- Plague towns: [plague outbreaks after Biraben, prepared by Hotham](https://doi.org/10.5281/zenodo.24136717) (CC BY 4.0). The list covers mainly western and central Europe, so gaps elsewhere do not mean that a place was spared. It names 1348 for Marseille and Alexandria, while the events follow newer studies with 1347.
- Towns, notes, campaigns and routes were set by hand from the sources named with each event. Routes are simplified, and the sites of some battles and moving camps are approximate.

Steppe borders were never lines on the ground. `scripts/mongols.py` rebuilds the files and describes its inputs.

### Greek world

The **Greek world** region joins the maps of its time. It opens with the colonies and Carthage, continues from 359 BCE with Persia, Alexander and his successors, and from 30 BCE with the Roman provinces. Its buttons lead from the colonies on the Black Sea to the Wars of the Successors. The **Roman world** does the same for its early years: before 91 BCE it shows Carthage and Rome, with buttons for the three Punic Wars, the Barcids in Spain and Hannibal’s march. [greekMap.js](src/greekMap.js) and [romanMap.js](src/romanMap.js) choose the map from the visible years.

### Phoenicians, Greek colonies and Carthage

**1100–146 BCE · Phoenicians, Greeks and Carthage** appears by itself when you choose that region. It shows about 145 towns: squares for Phoenician and Punic ones, dots for Greek ones and rings for others. Each appears with its foundation, so the timeline shows both peoples spread along the coasts. Close up, a town also names its mother city and year. Shaded areas are the lands of Carthage and Rome at the start of the visible years. A longer view shows 264 BCE, before the Punic Wars.

Nine groups of routes follow the Phoenician sea trade, the Greek colonists, the wars over Sicily, the three Punic Wars and Hannibal’s march from New Carthage to Cannae, Rome and Zama. Choose one to see it alone. While all years are visible the routes stay hidden to keep the map clear. The voyages of Colaeus, Hanno and Pytheas and the reported voyage around Africa link to Discovering the World.

- Coast: [Natural Earth](https://www.naturalearthdata.com), public domain.
- Events: mainly Livius, Attalus, LacusCurtius, UNESCO, *Antiquity* and museums. Eight foundations and Lilybaion follow the chronology of the World History Encyclopedia.
- Towns, areas and routes were listed by hand in `scripts/phoenicia.py` and `data/campaigns/phoenicia.txt`. They are reconstructions, not surveys.

Many foundation years are traditional or estimated from finds, and those given as round centuries only show the rough order. The tint along a coast is a belt around each town, not a border. Courses at sea were drawn as plausible lines between known stops. The pass Hannibal took over the Alps is disputed: the map follows the Col de Montgenèvre, one of six proposals. `scripts/phoenicia.py` rebuilds the map and describes its input.

### Hundred Years' War

**1337–1453 · Hundred Years’ War** appears by itself when you choose that region. It shows the lands of England, France, Burgundy and Brittany at eleven dates between 1337 and 1453, their neighbours and the main towns and fortresses. The borders follow the last visible year, and a button for each date sets the years. The region has 103 events of its own from Edward III’s homage in 1329 to the rehabilitation of Joan of Arc in 1456, each with its source, and takes in other events of the time in France, Britain and the Low Countries.

Arrows show the marches, voyages and raids of the English and Gascons, French, Burgundians, Castilians, Scots and Free Companies in 16 campaigns, from the raid on Cadzand to the fall of Bordeaux. Choose one to see its 4 to 11 routes alone, with their dates and the events of those years.

- Borders in France: put together from today’s arrondissements ([IGN Admin Express](https://github.com/gregoiredavid/france-geojson), Licence Ouverte). `scripts/hundred.py` lists by hand who held each district’s chief towns at each date. Real control was a patchwork of castles, so the lines are approximate. Single strongholds such as Mont-Saint-Michel or English-held Brest and Cherbourg are not shown as territory.
- Borders elsewhere: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0. They are estimates. Coasts come from [Natural Earth](https://www.naturalearthdata.com), public domain.
- Events and routes: mainly Guizot’s [Popular History of France](https://www.gutenberg.org/files/11952/11952-h/11952-h.htm), Anatole France’s [Life of Joan of Arc](https://www.gutenberg.org/files/19488/19488-h/19488-h.htm), [History of War](https://www.historyofwar.org), [Larousse](https://www.larousse.fr/encyclopedie) and the Columbia Encyclopedia. The first two are old works, and army sizes and losses are estimates.
- Routes: `data/campaigns/hundred.txt`. They join places named in accounts of the war. The course between two places, above all at sea, is approximate.

Dates follow the Julian calendar. `scripts/hundred.py` rebuilds the map and describes its inputs.

### Thirty Years' War

**1618–1648 · Thirty Years’ War** appears by itself when you choose that region. It shows the Imperial Circles of the Holy Roman Empire, the states around them and the main towns and fortresses. The region has 95 events from the Defenestration of Prague to the withdrawal of the armies in 1650, each with its source.

Arrows show the advances and retreats of the Emperor and the Catholic League, Spain, the Bohemians and German Protestants, Transylvania, Denmark, Sweden and France in 12 campaigns. With all campaigns visible, fine lines show the main route of each and any others with room beside them. More routes appear as you zoom in. Choose one to see its 4 to 10 routes alone, with their dates and the events of those years.

- Imperial Circles: [HistoGIS](https://github.com/acdh-oeaw/histogis-data), Austrian Academy of Sciences, CC BY 4.0, for 1555 to 1648. Bohemia, Moravia, Silesia and Lusatia belonged to no circle. The map shows circles because the several hundred territories inside them have no open borders for this time.
- States outside them: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0, around 1618. Its borders are estimates. Coasts and lakes come from [Natural Earth](https://www.naturalearthdata.com), public domain.
- Events and routes: S. R. Gardiner’s [The Thirty Years’ War](https://www.gutenberg.org/files/40082/40082-h/40082-h.htm), Schiller’s [history of the war](https://www.gutenberg.org/ebooks/6775), the [Cambridge Modern History IV](https://mateo.uni-mannheim.de/camenaref/cmh/cmh401.html) and the U.S. Army’s [CDB90 Database of Battles](https://zenodo.org/records/23931975), CC0. The first three are old works, and army sizes and losses are estimates.
- Routes: `data/campaigns/thirty.txt`. They join places named in these accounts. The course between two places is approximate.

Dates follow the Gregorian calendar, which Protestant states did not yet use. `scripts/thirty.py` rebuilds the map and describes its inputs.

### Prussia

**1226–1947 · Prussia** appears by itself when you choose **Prussia**. It follows the Teutonic Order, Brandenburg and the kingdom to the end of the state in 1947. The borders change with the last visible year in 16 stages, from the conquest of the Order to the Free State. Buttons in the panel lead through them. Land gained since the stage before is yellow. The region adds 118 events, each with its source.

Arrows show 12 wars and journeys of its own, from the crusade of 1231 to Paris in 1871, with the Huguenots, the exiles from Salzburg and the voyage to Groß Friedrichsburg. Another 14 come from the maps of the Great Northern War, the Seven Years’ War, Napoleonic Europe, Denmark and the World Wars.

Events of the other themes that took place on Prussian soil or name Prussia appear here as well. Buttons under the region lead to those themes and back.

- Borders before 1807: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0. They follow a coarse grid and were rounded, so they can be off by 10 to 20 km, and small exclaves are missing.
- Borders of 1812: the map of [Napoleonic Europe](#napoleonic-europe).
- Borders from 1815: [HistoGIS](https://github.com/acdh-oeaw/histogis-data), Austrian Academy of Sciences, CC BY 4.0. The Free State of 1930 is the Prussia of 1914 without the land lost from 1919 to 1922.
- Coasts and lakes: [Natural Earth](https://www.naturalearthdata.com), public domain.
- Events: `data/chronology-prussia.txt`, with links to the Deutsche Biographie, the [German Historical Museum](https://www.dhm.de/lemo), the [Prussian Palaces and Gardens Foundation](https://www.spsg.de/en), [German History in Documents and Images](https://germanhistorydocs.org) and others.
- Routes: `data/campaigns/prussia.txt`, after Reddaway’s [Frederick the Great](https://www.gutenberg.org/ebooks/56387), Moltke’s [Franco-German War](https://www.gutenberg.org/ebooks/36209) and others. The course between two places is approximate.

Each stage shows one year, given in `scripts/prussia.py`, and stands for the years around it. The stage from 1919 also covers the Nazi period and leaves out its conquests, which the [World Wars](#world-wars) show. `scripts/prussia.py` rebuilds the borders and describes its inputs.

### American War of Independence

**1775–1783 · American War of Independence** appears by itself when you choose that region. It shows the thirteen colonies, the British provinces around them, the main towns and forts, and the Line of 1763, beyond which colonists were not to settle. Land the colonies claimed west of it is paler. The region has 89 events from the Boston Massacre to the British departure from New York, each with its source.

Arrows show the advances, retreats and voyages of the Americans, British, French and Spanish in 11 campaigns. Choose one to see its routes and dates alone, with the events of those years. Routes along the same road are drawn side by side.

- Borders: put together from modern state lines of [Natural Earth](https://www.naturalearthdata.com), public domain, which mostly follow the colonial ones. The Line of 1763 and the edges of the Floridas were set by hand and are approximate.
- Events: mainly the American Battlefield Trust, the U.S. National Park Service and the U.S. National Archives. Losses are estimates and sources differ.
- Routes: `data/campaigns/revolution.txt`. They join documented stops from the same sources. The course between two stops, above all at sea, is approximate.

Names of Native nations mark their approximate homelands, which had no fixed borders on a map like this. Vermont was claimed by New Hampshire and New York. `scripts/revolution.py` rebuilds the map and `scripts/earth.py` the relief.

### American Civil War

**1861–1865 · American Civil War** appears by itself when you choose that region. It shows the free states of the Union, the slave states that stayed in it, the Confederate states and the territories, with the main towns and forts. The region has 117 events from the Dred Scott decision to Juneteenth, each with its source. Arrows show the advances, retreats and voyages of both sides in 19 campaigns.

- Borders: modern state lines of [Natural Earth](https://www.naturalearthdata.com), public domain, cut to the territories of late 1864. West Virginia left Virginia in June 1863. The western part of Dakota Territory is simplified.
- Events: battles after the battle summaries of the [U.S. National Park Service](https://www.nps.gov/civilwar/index.htm), other events after the [Library of Congress](https://www.loc.gov/exhibits/civil-war-in-america/timeline.html). Dates, outcomes and losses were compared with the summaries in [J. B. Arnold’s open dataset](https://github.com/jrnold/acw_battle_data) (ODC-BY 1.0). Losses are estimates and sources differ.
- Routes: `data/campaigns/civilwar.txt`. They join documented stops. The course between two stops, above all at sea, is approximate.

`scripts/civilwar.py` rebuilds the map and `scripts/earth.py` the relief.

### French history

**French history · France through the ages** appears by itself when you choose **French history**. It follows the country from the Gallic peoples to today. The borders change with the last visible year in 25 stages: Gaul before Caesar, Rome, the Merovingian and Carolingian part kingdoms, the great fiefs, the lands of the English and Burgundian rulers, the kingdom of 1789, and the borders of 1812, 1871, 1919, 1942 and 1950. Colours show French, vassal, English, Burgundian, German and Roman rule. Roman roads appear until the fifth century, the post roads of the king from 1632 to 1860.

The region adds 208 events, each with its source, and brings together almost 1,000 more from the other themes that took place in today’s France or name it. Seventeen journeys and campaigns run from Pepin the Short to the Free French of 1940 to 1944. Buttons under the region lead to every theme in which France plays a part. [Louis XIV](#louis-xiv), the [French Revolution](#french-revolution) and [Napoleonic Europe](#napoleonic-europe) tell their years in more detail.

- French lands: bailiwicks, dioceses and provinces of 1789 from the [Atlas Ancien Régime](https://github.com/t-fressin/atlas-ancien-regime), CC BY 4.0 and [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). `public/gallia/map.json` is therefore under CC BY-SA 4.0 as well.
- States outside them: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, CC BY 4.0. Coasts and today’s departments: [Natural Earth](https://www.naturalearthdata.com), public domain.
- Post roads: Verdier and others, [post relays and roads from 1632 to 1833](https://doi.org/10.5281/zenodo.11196161), [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). They join neighbouring relays by straight lines. Roman roads come from the [Roman map](#roman-empire).
- Events: `data/chronology-gallia.txt`, mainly after the [Larousse encyclopedia](https://www.larousse.fr/encyclopedie).
- Routes: `data/campaigns/gallia.txt`. The course between two stops is approximate.

Gallic peoples and medieval fiefs are put together from the districts of 1789, which often kept older limits, so their borders are approximate. The division of 843 and the demarcation line of 1940 were drawn by hand. Neighbours are shown from Scotland and Portugal to about 17° east, where the colours fade out. Other maps whose data end in a straight line fade out in the same way, see `src/softEdge.js`. `scripts/gallia.py` rebuilds the map and describes its inputs.

### Louis XIV

**1643–1715 · Louis XIV** appears by itself when you choose **France under Louis XIV**. It follows the visible years through ten sets of borders, from the accession of the king to the Peace of Utrecht. The darker violet marks the lands that France won: Artois and Roussillon in 1659, Lille in 1668, the Franche-Comté in 1678 and Strasbourg in 1681. A paler violet marks land that it held in war or without full title, such as Lorraine. **Borders** in the panel leads to each treaty.

Arrows show the routes of France, its rebels and its opponents in 22 campaigns, from the Fronde to the fall of Barcelona in 1714. The region has 169 events: wars and treaties, the court and Versailles, theatre, music, science, religion and the colonies. The panel links to the Thirty Years’ War, the Great Northern War and the Seven Years’ War.

- France and its gains: bailiwicks of 1789 from the [Atlas Ancien Régime](https://github.com/t-fressin/atlas-ancien-regime) (CC BY 4.0), after Armand Brette and after Gay, Gobbi and Goñi. Former French lands in Belgium and Luxembourg follow modern districts from [geoBoundaries](https://www.geoboundaries.org) (CC0) and [Natural Earth](https://www.naturalearthdata.com), so their borders are approximate.
- Other states: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its borders follow a coarse grid and were rounded.
- Events: mainly the Larousse encyclopedia, Encyclopedia.com and [CDB90](https://zenodo.org/records/23931975). Strengths and losses are estimates.
- Routes: `data/campaigns/louis.txt`. They join documented stops. The course between two stops, above all at sea, is approximate.

`scripts/louis.py` rebuilds the map. The borders of Lorraine and the Empire were far more broken up than the map can show.

### Great Northern War

**1700–1721 · Great Northern War** appears by itself when you choose that region. It shows the states around 1700, the lands that Sweden lost in 1719 to 1721 in a paler blue, the main towns and forts, and 86 routes of the armies and fleets in 16 campaigns, from the Swedish landing on Zealand to the Russian raids on the Swedish coast. Choose a campaign to see its routes and dates alone. The region has 96 events, each with its source.

- States: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Borders were rounded and coasts fitted to [Natural Earth](https://www.naturalearthdata.com). Saxony shares the colour of Poland, because one ruler held both.
- Events: mainly Tacitus.nu, History of War, Store norske leksikon, Lex.dk, Populär Historia, town museums and archives. Strengths and losses are estimates and sources differ.
- Routes: `data/campaigns/northern.txt`. They join documented stops. The course between two stops, above all at sea, is approximate.

All dates follow the Gregorian calendar. Sweden and Russia then used calendars that were 10 or 11 days behind, so older books date Poltava to 27 or 28 June 1709 instead of 8 July. `scripts/northern.py` rebuilds the map. [realmsMap.js](src/realmsMap.js) draws it and can show the states of any other year.

### The Maya

**The Maya** appears by itself when you choose **Maya**. It shows 141 sites with their ancient names where these are known, raised causeways, and ground plans of some 2,190 buildings at places such as Tikal, Palenque, Copán, Calakmul, Uxmal and Chichén Itzá. The outline marks the Maya city-states around 750. Sites from about 1000 BCE to 1697 appear together.

### Aztec Empire

**1519 · Aztec Empire** opens with **Aztecs**. It shows the provinces of the Triple Alliance, the independent Tarascan state, the Basin of Mexico with its lakes, and ground plans at Teotihuacan, Tula, Monte Albán and other places, including much older ones. The lakes, the islands, the causeways and the dike of Nezahualcoyotl were drawn by hand and are approximate. The lakes have since been drained and Mexico City covers most of Tenochtitlan.

### Inca Empire

**1530 · Inca Empire** opens with **Inca**. It shows the four quarters of the empire, 118 sites, ground plans at Machu Picchu, Ollantaytambo, Pisac, Huánuco Pampa and other places, and the road network from Ecuador to Chile and Argentina. Solid lines are surviving sections of the Inca road that are mapped in OpenStreetMap. **Dashed lines are a model, not a survey:** the easiest walking route over the terrain between known Inca places. The real road can run elsewhere.

All three maps share these sources:

- Monuments, causeways and surviving roads: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), through [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The adapted files in `public/maya`, `public/aztec` and `public/inca` are available under the same licence.
- Extent of the states: [Cliopatria](https://doi.org/10.1038/s41597-025-04516-9), Bennett, Mutch, Chalstrey et al., [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). These borders are reconstructions.
- Sites were listed by hand in `data/americas`. Positions were checked against Wikidata and, along the Inca road, the component list of [UNESCO World Heritage site 1459](https://whc.unesco.org/en/list/1459/).
- Terrain: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Coast: GSHHG.

Coverage of ground plans depends on what volunteers have mapped, so well-known places have more detail. In towns that are still lived in, only structures marked as historic are shown. `scripts/americas.py` rebuilds the files and `scripts/earth.py` the relief.

### Pirates of the Caribbean

**1523–1830 · Pirates of the Caribbean** appears by itself when you choose that region. It opens with the golden age of piracy, 1690 to 1730. **All years** shows the whole time from the first French corsairs to the US squadron and Roberto Cofresí. The colours show who held each island and coast, and they follow the last visible year. Paler land was only claimed. **Borders** leads to ten moments, among them the pirate years of Nassau from 1706 to 1717. Black diamonds are havens of pirates and buccaneers, squares are forts and crosses are wrecks. They appear only for the years in which they mattered.

Arrows show 79 routes in 24 voyages, raids and hunts: the Spanish treasure fleets, Drake, Piet Heyn, Morgan, L’Olonnais, Kidd, Blackbeard, Rackham with Anne Bonny and Mary Read, Roberts and others. The region has 134 events of its own on people, raids, sea battles, wrecks and trials. Those on Drake link to his expedition in **Discovering the World**. Pirates elsewhere appear only where they belong to the same story, such as Every off Surat. The panel links to related themes such as the Aztecs, the Seven Years’ War and Denmark, which held St Thomas.

- Islands and coasts: [Natural Earth](https://www.naturalearthdata.com), public domain. Lands follow modern provinces, so inland borders are approximate. Short occupations, such as Britain’s in Cuba in 1762, are left out.
- Events and routes: mainly old printed sources and early histories from [Project Gutenberg](https://www.gutenberg.org), above all C. H. Haring’s [Buccaneers in the West Indies](https://www.gutenberg.org/ebooks/19139) and the [General History of the Pyrates](https://www.gutenberg.org/ebooks/40580) of 1724, which mixes facts with legend, with museums, archives and the World History Encyclopedia. Strengths and loot are estimates. English dates before 1752 follow the Julian calendar.
- Routes: `data/campaigns/pirates.txt`. Ports and landings are documented. The course of the ships between them is approximate.
- Most positions were compared with Wikidata.

`scripts/pirates.py` rebuilds the map.

### South American wars of independence

**1776–1830 · South American independence** appears by itself when you choose that region. It follows Simón Bolívar, José de San Martín, Antonio José de Sucre, Bernardo O’Higgins, José Artigas and others, from the risings in the Andes to the end of Greater Colombia. It opens with 1810 to 1830. The colours show who held each land at the end of the last visible year. Pale land was contested or only claimed. **Borders** leads to twelve moments. There are 35 campaigns and journeys, among them Bolívar’s from his first voyage in 1799 to his last journey in 1830.

- Events: `data/chronology-bolivar.txt`, mostly from the *Encyclopedia of Latin American History and Culture* on encyclopedia.com, with Bartolomé Mitre, *The Emancipation of South America*, and Guillermo Sherwell, *Simón Bolívar*, both on Project Gutenberg. Each date was compared with its source, and points with Wikidata.
- Lands: `scripts/bolivar.py` puts them together from modern provinces of [Natural Earth](https://www.naturalearthdata.com/). Provincial borders of the time ran differently in places, and the limits of Indigenous lands are schematic.
- Routes: `data/campaigns/bolivar.txt`. Towns, passes and battlefields are documented. The lines between them, and all courses at sea, are approximate.

`scripts/bolivar.py` rebuilds the map and `scripts/earth.py` the relief.

### Seven Years’ War

**1753–1763 · Seven Years’ War** appears by itself when you choose that region. It shows the powers at the start of 1756 in Europe, North America, the Caribbean, South America, India and the Philippines, with 158 towns and fortresses and the lands of Native nations in North America. Pale land was claimed by both Britain and France.

Arrows show the advances, retreats and voyages of 14 campaigns, from the French forts on the Ohio in 1753 to Havana, Manila and Portugal in 1762. Choose one to see its routes and dates alone, with the events of those years. The region adds 128 battles, sieges and treaties. Those in India also appear in the region India.

- Borders: put together from modern provinces of [Natural Earth](https://www.naturalearthdata.com), public domain. Where a border of 1756 crossed a province, it was drawn by hand. The Indian states follow [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), CC BY 4.0, with rounded outlines.
- Events: J. Rickard's [HistoryOfWar.org](https://www.historyofwar.org), the battle database [CDB90](https://zenodo.org/records/23931975), the [National Army Museum](https://www.nam.ac.uk/explore/seven-years-war), [The Canadian Encyclopedia](https://www.thecanadianencyclopedia.ca/en/article/seven-years-war), the [Royal Collection Trust](https://militarymaps.rct.uk/the-seven-years-war-1756-63), Miniatures.de, the Tennessee Encyclopedia, and the older histories of Parkman, Mahan, Fortescue, Carlyle and Malleson. These older books are detailed on dates and places, but dated in their judgement, above all of Native and Indian people. Losses are estimates and sources differ.
- Routes: `data/campaigns/sevenyears.txt`. They join towns, forts and battlefields named in the same sources. The course between two stops, above all at sea, is approximate.

The borders are those of 1756 only and stay the same for every campaign. In Germany they can be 10 to 30 km off, and the smaller Imperial states are merged. In North America the claims had no fixed limits, and most of the land was held by Native nations. The outlines in India are rough. `scripts/sevenyears.py` rebuilds the map and `data/sevenyears-towns.txt` lists the towns.

### French Revolution

**1789–1799 · French Revolution** appears by itself when you choose that region. It shows France and its neighbours at ten dates from early 1789 to March 1799 and follows the visible years: the provinces of the old kingdom, from 1791 the departments, then the lands France took, occupied or turned into sister republics. **Great Fear 1789** colours 497 places by the days on which the panic of that summer reached them. **Plan of Paris** opens the city inside the Wall of the Farmers-General, with the Bastille, the Temple, the Tuileries and the Manège, which are gone today.

Arrows show 17 campaigns, from the women’s march to Versailles and the flight to Varennes to Suvorov in Switzerland. The four from 1796 on in Italy, Germany, Egypt and the Alps are the same as on the map of [Napoleonic Europe](#napoleonic-europe), with the same events. Lines with `+` in `data/campaigns/napoleon.txt` take them over there. In the view of all regions the Napoleonic map takes over in 1800. The region adds 135 events, among them Saint-Domingue, Kościuszko’s rising and the French landings in Ireland.

- Borders and provinces of 1789: [Atlas de l’Ancien Régime](https://github.com/t-fressin/atlas-ancien-regime), CC BY-SA 4.0. The derived `public/france` files are under the same licence. Everything else is put together from provinces and departments of [Natural Earth](https://www.naturalearthdata.com), public domain, and cut by hand where an old border crossed them.
- Great Fear: [dataset on Zenodo](https://doi.org/10.5281/zenodo.21797226), CC BY 4.0.
- Paris: buildings, streets, parks and the Seine from [OpenStreetMap](https://www.openstreetmap.org/copyright) through Overture Maps, ODbL. The derived `public/paris` files are under the same licence. Vanished buildings and the wall are drawn by hand.
- Events: mainly the [Encyclopédie Larousse](https://www.larousse.fr/encyclopedie/divers/R%C3%A9volution_fran%C3%A7aise_1789-1799/140733), J. Rickard’s [HistoryOfWar.org](https://www.historyofwar.org) and reference works on Encyclopedia.com. Mignet’s History of the French Revolution and the Encyclopaedia Britannica of 1911 fill gaps. Strengths of armies are estimates, some from the [CDB90 database](https://zenodo.org/records/23931975).
- Routes: `data/campaigns/france.txt`. They join towns and battlefields named in the same sources. The course between two stops is schematic.

Hand-drawn borders can be 10 to 20 km off. The Holy Roman Empire is shown without its hundreds of small states, except a few larger ones. Borders change only at the ten dates, so a conquest can appear some months late. Streets of Paris are those of today that already existed, and vanished buildings are accurate to 20 to 50 m. The Bastille and the Tuileries stay on the plan for all years. `scripts/france.py` and `scripts/paris.py` rebuild both, `data/france-towns.txt` lists the towns.

### Napoleonic Europe

**1812 · Napoleonic Europe** appears by itself when you choose that region. It shows the states of 1812 as sharp lines: the French Empire, its vassals, the states of the Confederation of the Rhine, and the powers around them. Red dots are capitals and squares are fortresses among 176 towns with their names of the time.

Arrows show the advances, retreats and voyages of 17 campaigns from Italy in 1796 to Waterloo in 1815. Choose one to see its routes and dates alone, with the events of those years. The region adds 162 battles, sieges and treaties. The nine battles of the [Napoleonic Battles](#napoleonic-battles) link from their event to their own page with plan and terrain.

- Borders: put together from modern provinces of [Natural Earth](https://www.naturalearthdata.com), public domain. Where a border of 1812 crossed a province, it was drawn by hand, along the Rhine, Elbe, Vistula and Sava where these divided states.
- Events: mainly J. Rickard's [HistoryOfWar.org](https://www.historyofwar.org), with the [National Army Museum](https://www.nam.ac.uk/explore/peninsular-war), [McGill University Library](https://digital.library.mcgill.ca/napoleon/english/timeline-full.htm), napoleon-empire.org, the World History Encyclopedia and the Historical Dictionary of Switzerland. Losses are estimates and sources differ.
- Routes: `data/campaigns/napoleon.txt`. They join towns and battlefields named in the same sources. The course between two stops, above all at sea, is approximate.

The borders are those of 1812 only and stay the same for every campaign. Hand-drawn stretches, mostly inside Germany, can be 10 to 20 km off. The smallest German states are merged or go without a name. Catalonia, annexed by France in 1812, is shown with Spain, which was at war throughout. Drained land such as Flevoland appears as land. `scripts/napoleon.py` rebuilds the map and `data/napoleon-towns.txt` lists the towns.

### India

**2600 BCE–1707 · India** appears by itself when you choose that region. It follows the visible years through eleven periods: the Indus cities, the time of the Buddha, the Mauryas, the Kushans and Satavahanas, the Guptas, Harsha and his southern rivals, the Cholas, the Sultanate of Delhi, Vijayanagara, and the Mughals before and after 1605. Choose a period to see its realms, places and routes alone. With all years visible the map shows the empire of Ashoka. Red dots are seats of rule, violet triangles holy sites and temples, teal squares places with an edict of Ashoka, blue dots ports. Its events run from the first farmers of Mehrgarh to the death of Aurangzeb, each with its source.

- Realms: [Cliopatria 0.2.2](https://doi.org/10.5281/zenodo.24518977), Seshat, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), for one year in each period. The panel names that year. Borders were rounded and coasts fitted to [Natural Earth](https://www.naturalearthdata.com). Some states are missing in the source, such as Gujarat, Malwa and Mewar around 1500.
- Places: listed by hand and compared with Wikidata. Edict sites follow the [UNESCO tentative list](https://whc.unesco.org/en/tentativelists/6803/).
- Events: mainly the open textbook on Indian history of the [INFLIBNET Centre](https://ebooks.inflibnet.ac.in/icp01/), UNESCO, the Metropolitan Museum of Art and digitised books of the Library of Congress.
- Routes: `data/campaigns/india.txt`. They join documented stops. The course between two stops is approximate, and the journeys of the Buddha follow tradition.

Dates before about 320 BCE are debated, above all those of the Buddha. Coasts and rivers are modern, so the Ghaggar and the old mouths of the Indus are not shown as they were. `scripts/india.py` rebuilds the map and `scripts/earth.py` the relief.

### Arctic and Antarctica

**1550–today · The Arctic** and **1772–today · Antarctica** appear by themselves when you choose these regions. The globe turns to look straight down on the pole. The flat map stretches the poles, so the globe is the better view here. The maps show the sea ice in late winter and late summer, the names of seas and lands from the year they were charted, the peoples of the Arctic from the Saqqaq culture to today, 87 stations, towns and huts in the years in which they stood, the territorial claims in Antarctica, and the drift of the magnetic poles since 1900. Buttons lead through nine groups of expeditions, from the Northwest Passage to flights and crossings. Each journey links to its page in [Discovering the World](#discovering-the-world), which gained 57 polar journeys with 329 stops for this map. The two regions add 85 events in English and German.

- Sea ice: median edge from 1981 to 2010, where at least half of the years had 15 percent ice or more, from the [NOAA/NSIDC Climate Data Record](https://nsidc.org/data/g02202) (public domain). Older ice reached farther. No map of the ice in the time of the early expeditions exists for whole years.
- Magnetic poles: the points where the field stands vertical, calculated from the [International Geomagnetic Reference Field](https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field).
- Coasts: [Natural Earth](https://www.naturalearthdata.com/) (public domain). Names, stations and claims are listed by hand in [polar.txt](data/polar.txt). Names of peoples stand near the middle of their homelands and mark no borders. Claims follow the first official act. The Antarctic Treaty has suspended them all since 1961.
- Routes: stops come from the accounts named with each journey. The way between them is schematic. Sea routes were traced around land by a program and adjusted by hand, so the true course through the ice can differ. Some sites, such as Alfred Wegener’s grave, are approximate.
- `scripts/polar.py` builds the two maps and names its downloads. Events are in `data/chronology-polar.txt`.

### World Wars

**Inventions** in the history panel shows or hides 1,064 inventions on any map. A region with its own map shows those of its area and years. It is on at the start. Choose **Inventions** as the region to see them alone. They run from the wheel to the cloned sheep Dolly, and 768 of them are European from 1700 to 1950. [chronology-inventions.txt](data/chronology-inventions.txt) holds 969 of them. The other 95 were already in the database and carry the mark `9` as well. Each one names its source, mostly biographies at [Encyclopedia.com](https://www.encyclopedia.com/) (including the Dictionary of Scientific Biography), the [Deutsche Biographie](https://www.deutsche-biographie.de/), the [National Inventors Hall of Fame](https://www.invent.org/), [Treccani](https://www.treccani.it/) and the [Austrian Biographical Lexicon](https://www.biographien.ac.at/). Points mark the town of the invention, first demonstration or workshop, not the building. Many inventions had several fathers. The year is that of the patent, first working example or first use, as the text says.

**1914 · First World War** and **1939 · Second World War** show the states of July 1914 and August 1939, drawn at screen resolution. They open when you choose the war as a region. A state takes the colour of its side from the year in which it entered the war, so the map changes as you move the timeline. Colonies follow their mother country. The first war also lists Shackleton’s Endurance expedition, which sailed as it began, with its route in [Discovering the World](#discovering-the-world). The buttons under **Campaigns** show 12 campaigns of the first war and 16 of the second with about 300 advances, retreats, landings, air raids and front lines. The [event list](data/chronology-worldwars.txt) adds 202 battles and turning points in English and German. **All years** also shows what the bombing left behind, from the bomb that killed three experts in Göttingen in 2010 to finds in 2026.

- Borders: [worldwars.py](scripts/worldwars.py) joins today's provinces and districts into the states of the time, so a border follows the present administrative line nearest to the old one and can be some kilometres off. Sources are [Natural Earth](https://www.naturalearthdata.com/) (public domain) and [geoBoundaries](https://www.geoboundaries.org/) (CC BY 4.0). Its districts for Poland, Lithuania, Russia and Slovakia come from OpenStreetMap under the [ODbL](https://opendatacommons.org/licenses/odbl/). The borders do not change during a war. The front lines show who held the land.
- Campaigns: the routes in [ww1.txt](data/campaigns/ww1.txt) and [ww2.txt](data/campaigns/ww2.txt) join towns named in the accounts. The lines between them are schematic. Main sources are [1914-1918-online](https://encyclopedia.1914-1918-online.net/), the [Imperial War Museums](https://www.iwm.org.uk/), the [National Army Museum](https://www.nam.ac.uk/), the [Naval History and Heritage Command](https://www.history.navy.mil/) and Earl F. Ziemke's [Stalingrad to Berlin](https://ibiblio.org/hyperwar/USA/USA-EF-Defeat/).
- Casualty figures are estimates and differ between sources. Each event links to the one it uses. Recent bomb finds rest partly on press reports.

### City plans

The History globe zooms in to about a metre per pixel across the Roman, Greek and Byzantine world. Close up, every historical map shows ground plans there: ancient **Rome**, **Alexandria**, **Babylon**, and **Byzantium**, later **Constantinople**. Buttons under *City plans* open them. A plan shows the state of the last visible year, so walls, forums, baths and churches appear and vanish with the timeline. For a long period it shows a usual year, which stands at the top of the map: 320 for Rome, 200 for Alexandria, 565 for Constantinople, 540 BCE for Babylon. A click on a name tells its years and how certain it is.

- Solid colour: the outline is known. Paler: the position is known and the shape simplified. Pale with a dashed line: position or shape is uncertain.
- The remains of about 200 more sites, from Pompeii, Ostia, Athens, Delphi and Ephesus to Timgad, Palmyra and Vindolanda, appear without dates.

Sources: outlines of what still stands, excavated walls and streets from [Overture Maps](https://overturemaps.org/) 2026-12-16.0 with data © OpenStreetMap contributors ([ODbL](https://opendatacommons.org/licenses/odbl/)). `public/plans` is available under the ODbL too. Positions were compared with the [Pleiades](https://pleiades.stoa.org/) gazetteer ([release 4.1](https://zenodo.org/records/15540082), CC BY 3.0). Alexandria's street grid follows the survey of Mahmoud el-Falaki as measured by [Ferro and Magli](https://arxiv.org/abs/1103.0939), its harbours the underwater surveys described at [Ancient Ports](https://www.ancientportsantiques.com/). The older city of Byzantium follows [Livius](https://www.livius.org/articles/place/constantinople-istanbul/). Babylon follows [Koldewey's excavation report](https://www.gutenberg.org/ebooks/71398), Olof Pedersén's [Babylon: The Great City](https://www.zaphon.de/WebRoot/Store28/Shops/83179382/MediaGallery/Pedersen-Babylon-Zaphon-2021-100dpi.pdf) and [Oracc](https://oracc.museum.upenn.edu/btmao/babylon/).

Limits: what has vanished was placed by hand after standard accounts, usually within some 20 to 100 metres in Rome and Constantinople. In Alexandria most of the ancient city lies under the modern one or the sea. The places of the Museum with its library, the tomb of Alexander, the palaces, the theatre and the lake shore are not known and are marked as uncertain. In Babylon the walls between the excavated gates, the western city and the old course of the Euphrates are approximate; the western city lies under fields and the modern river. Many first and last years are rounded. The remains of the other sites are as complete as OpenStreetMap, and include some walls of later times.

`data/plans` holds the cities and the list of sites. Run `python3 scripts/plans.py SOURCES` to rebuild; the script explains the format. The Apple TV app does not draw the plans yet.

### Dates and names of the towns

Every town and site on the drawn maps opens a card. It says which kind of date is known: founded, first recorded, a town since, inhabited since, or only the period from which a place is known. Where no founding year is known, the card says so. Places of the ancient world also show their name of today, or that they no longer exist and which town their ruins are near.

`scripts/places.py` compares about 17,000 places with the sources below and writes `public/places`, one file for each field of ten degrees, loaded when a town there is first asked for. Matches are made by name and distance, not by hand, so a few can be wrong. Many dates in Wikidata have no source of their own. Dates that were read in an encyclopedia are in `data/places.txt` and win over the databases. The archaeological sites of China, the Maya, the Aztecs and the Inca mostly have no date yet.

- [Pleiades 4.1](https://doi.org/10.5281/zenodo.15540082), CC BY 3.0, for periods and, from the notes of the Barrington Atlas, names of today
- [Viabundus 2.1](https://doi.org/10.5281/zenodo.25012263), CC BY 4.0, for first records and the years from which places were towns in northern Europe. Round years there are often estimates and appear as "about"
- [Wikidata](https://www.wikidata.org), CC0, for founding dates, first records and names of today
- [Open Domesday places](https://doi.org/10.5281/zenodo.23674172), for English towns that existed by 1086
- [Natural Earth](https://www.naturalearthdata.com), for the countries of today
- encyclopedia.com and the Enciclopedia Italiana, for about 100 towns, linked on their cards

### Event database and maps

Run `python3 scripts/history.py` to rebuild [the event database](public/history/events.sqlite) and web pages. `data/history.txt` holds the first events and `data/chronology.txt` the larger set with sources. Both use `data/history-places.txt`. Regional files such as `data/chronology-china.txt` and `data/history-places-china.txt` are read as well. In `chronology.txt`, a lowercase category marks a smaller event, uppercase a notable one and `!` a highlight. Letters after the place add regions that the location does not give, such as `G` for Greece or `R` for Rome. A final `>id` links the event to a journey in `data/expeditions.txt`, whose own page is `#forster?route=id`. To add a drawn map or a region, create one file in `src/maps` as described in [maps.js](src/maps.js). The menus, the start page and the zoom limits read it, and its code and data load only when it is chosen. All regions, Europe and every other region without its own map show all maps, routes and expeditions of the visible years together ([periodMap.js](src/periodMap.js)). Give a new map its `span`, `box` and `routes` so that it appears there in the right years. List the maps that belong to it in `related`, for example the next war. The history panel then links the two in both directions. To show the campaigns of a war, describe the armies' routes in `data/campaigns/<id>.txt`, run `python3 scripts/campaigns.py`, which explains the format and leads routes by sea around land ([sealanes.py](scripts/sealanes.py), needs NumPy and Shapely), and use [campaignMap.js](src/campaignMap.js) in the map file, alone or over another drawn map. While more than three campaigns share the map, `campaignMap.js` draws the longest advance of each first and holds the others back until there is room, retreats last. A chosen campaign always shows all its routes. Pass `--vision PATH_TO_HISTORY_SQLITE` to refresh the source snapshot from a local History Vision database in read-only mode.

The database uses [FTS5](https://sqlite.org/fts5.html) for text and [R*Tree](https://sqlite.org/rtree.html) for geographic and temporal bounds. The web viewer loads the compact index once (about 100 KB compressed), filters and groups it in memory, and requests descriptions in pages of 64. Grouping is tested with 50,000 events. This needs no server and works offline in the Mac app. Far beyond that size, query the SQLite file in a worker instead.

## Research view

[Open the research view](https://h3pdesign.github.io/MapHistory/#research) for a neutral thematic map of dated sites between 4000 and 1701 BCE. It has a coordinate frame, scale, 100-year slices, a site table and a 3D terrain. The rest of MapHistory keeps its look. Export a figure as SVG or 300 dpi PNG with its legend, overview map, time chart, sources and settings, or the filtered sites as CSV.

It opens on Zealand. The seven study regions are Zealand, Altmark, Wessex, Orkney, Falbygden, the western German corridor and Rügen. **Map colours** recolours the elevation tints and is shared with the battles; the original colours, slightly darkened, are the default. The Danish register records for Aarhus and Bryrup remain available. The regions come from [regions.gpkg](public/research/regions.gpkg), an OGC GeoPackage with linked tables for regions, sources, sites, contexts, radiocarbon dates and artefacts. Open it in QGIS or load it into PostGIS with `ogr2ogr`. [research.py](scripts/research.py) rebuilds the database, the browser index and the terrain grids from ArchaeoScape region folders and leaves out restricted sources. With `--add` it adds a region to the existing files. [rugen_catalogue.py](scripts/rugen_catalogue.py) prepares the Rügen folder from public sources.

Map and 3D terrain share one shaded relief, drawn for each screen pixel, so both stay sharp when you zoom in or export. The view opens with a small overview grid and then loads the detailed one, `public/research/<ID>-detail.tif`. Its cells measure 30 to 42 m, or 89 m for the western German corridor. [research_terrain.py](scripts/research_terrain.py) builds these files from the public Copernicus tiles. Contour lines get closer as you zoom into the map. The vertical exaggeration starts at a value that suits the region and is printed below the terrain.

- Radiocarbon dates: [p3k14c](https://github.com/people3k/p3k14c), Bird et al. 2022, CC0, and [XRONOS](https://xronos.ch), Roe et al. 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Rügen: types and dates of the megalithic tombs from [Laabs and Wunderlich 2025](https://doi.org/10.5281/zenodo.11357874), CC BY 4.0. Seal bones are listed but not used for dating, because the marine reservoir effect makes them too old.
- Falbygden: monuments and stray finds of the Swedish National Heritage Board, prepared by [Bilotti 2024](https://zenodo.org/records/14178353), CC0.
- Wessex: [National Heritage List for England](https://historicengland.org.uk/listing/the-list/data-downloads/), © Historic England 2026. Contains Ordnance Survey data © Crown copyright and database right 2026. [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Megalithic monuments: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [The Megalith Highway](https://github.com/Tristan-Hotham/megalith-highway). These records and databases derived from them are under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Terrain, lakes and rivers: Copernicus DEM GLO-30 and its water body mask, resampled. Overview map: Natural Earth.

Most monuments carry a typological frame set by hand, and many positions are approximate. Do not read densities as past settlement.

Add `?region=` and `ALT`, `SJA`, `WES`, `ORK`, `FAL`, `WDE`, `RUG`, `aarhus` or `bryrup` to `#research` to link to a region.

**Open data** reads files locally and uploads nothing:

- An [ArchaeoScape](src/researchData.js) catalogue. Select `sources.csv` and `sites.csv` together, with `contexts.csv`, `c14.csv`, `relationships.csv` and a terrain GeoTIFF if available. Site coordinates may use EPSG 4326, 4258, 3857, 27700, 3006, WGS 84 UTM or ETRS89 UTM. The terrain must meet the requirements under [Bring your own data](#bring-your-own-data).
- A finished ArchaeoScape atlas (`index.html`) with its networks, least-cost paths, water levels and test results.

For a catalogue, the outline of a symbol shows how the site is dated: black for radiocarbon, broken for a typological frame that is assumed and not measured. The chart separates both. A dotted ring marks locations known only to 5 km or worse. Records whose source has a restricted `access_class` stay hidden until you switch them on, and figures and file names then say so.

Files marked as synthetic are refused. A record counts if at least half of its dating interval lies in the period and the interval does not exceed the selected limit. The aoristic weight is the share of that interval within a slice. It assumes that every year is equally likely and is not a probability of use. Density also reflects survey intensity and preservation. Keep protected coordinates out of this repository, since the website is public.

## Research questions

[Open the research questions](https://h3pdesign.github.io/MapHistory/#questions) for eleven tests on how social hierarchy became established in the Neolithic, in German and English. Each question shows its expectation, an alternative explanation, the figure, the finding and its limits. The folder [forschungsfragen](forschungsfragen/README.md) holds the rules, data, scripts and results. Rebuild with `python3 forschungsfragen/auswerten.py` (NumPy, pandas, SciPy), then `node forschungsfragen/bericht.js`. Texts live in `forschungsfragen/fragen.json` and take their numbers from the results.

## Apple TV

Run `npm ci` before building the MapHistoryTV scheme for tvOS 18 or later. The build packages the battles, regional sheets, elevation grids, study regions and questions alongside the two SQLite archives. Everything runs offline in English and German. The start page follows the website, with search, key figures and the same five sections.

- **History of the World** has all events with search, regions, coloured topics, timeline and playback, on the globe or the flat map. The relief tiles, rivers, closest zoom, groups, place names and **Map colours** match the website. Egypt and the Roman world open with the maps of [Ancient Egypt](#ancient-egypt) and the [Roman Empire](#roman-empire).
- **Discovering the World** has all journeys with search, filters, stations and music, and Cook's life and voyages.
- **Napoleonic Battles** has all nine battles on 3D terrain, with phases, units, animated movements and the **Map colours** choice.
- **Maps and terrain** has the regional sheets with relief, contours, sites and tools for measuring and pins. Pins last until you change the region.
- **Research** has the study regions on the detailed 2D and 3D relief of the website, with dating filters and the chart of records over time, and the research questions.

**Siri Remote.** Play/Pause starts and stops playback. Choose the full screen button, then use the arrows to move the map and Select to pick what is under the crosshair. Back returns to the panel.

**Game controller.** In full screen the right stick moves the map, the left stick turns and tilts the terrain, and the triggers zoom. On the globe both sticks move the map. A selects, Y closes the full screen, and L1 and R1 go to the previous and next entry.

Opening your own files, least-cost paths, water levels and all exports remain in the Mac and web editions, because tvOS has no file access. Sources appear as text, because tvOS has no web browser.

## Discovering the World

[Open the globe](https://h3pdesign.github.io/MapHistory/#forster) and choose **Expeditions**. Search by name, ship, place or year. Combine a departure period, region and type, then choose **Show on map** to compare the matching journeys or **Play** to follow them chronologically. Tick specific journeys across searches to override the filters. **Clear selection** returns to the current results. **Show all on map** ignores both filters and picks. With empty filters these actions cover the whole archive. A region includes journeys with a recorded stop in its approximate geographic window. Windows overlap and routes remain intact. Use the player menu to skip journeys, the timeline to scrub and the station list to inspect individual stops. Timing is illustrative. Optional music uses the Waterloo recording as a soundtrack.

The [SQLite archive](public/expeditions/expeditions.sqlite) contains 175 selected journeys and 1,092 bilingual stops. It includes all four Columbus voyages, two Vespucci voyages and separate tracks for [Bounty, the launch and the mutineers](https://en.wikipedia.org/wiki/Mutiny_on_the_Bounty). Some tracks cover only part of an expedition. Uncertain positions, schematic lines and estimated distances should not be used for navigation. Each journey links to further reading. The catalogue is selective and includes secondary sources.

Solid lines show sea passages. Long dashes mark land or ice, dots mark port connections and flights, and alternating dashes and dots mark waterways. Routes are schematic reconstructions. The modern shoreline and the engraved chart can disagree. [Course adjustments](data/courses.json) are keyed by expedition and zero-based departure vertex in the original path. Each replacement lists travel mode and arrival coordinates in order. Review these indices when editing waypoints. [curves.py](scripts/curves.py) then rounds the corners. Every waypoint stays on the line, and a bend flattens where it would take a ship over land. It needs NumPy and Shapely. The other routes are rounded by [curve.js](src/curve.js) when they load.

Edit [the bilingual records](data/expeditions.txt) and run `python3 scripts/expeditions.py` with SQLite FTS5 support. This rebuilds the database and static viewer files, including five journeys from the Forster GeoJSON. Search uses a compact index. Details load in batches of eight when needed. The SQLite download includes full-text search across notes, names, places and titles.

Use **EN / DE** to switch languages in the viewer or Mac app. Original records retain source names. Imported images preserve proportions by default. Supply geographic bounds and adjust rotation for scans without georeferencing.

### Cook and Forster

The [flat map](https://h3pdesign.github.io/MapHistory/#forster-map) is also available. Drag to move, use the wheel or zoom buttons and select the framing icon beside a journey to centre it. Hover over a point for its entry. Click or tap to keep the entry open, follow a source link or switch between visits to the same location. The station list also works with the keyboard. GeoJSON export includes the descriptions for enabled layers.

Both projections use modern elevation from [IGPP Earth Relief](https://www.generic-mapping-tools.org/remote-datasets/earth-relief.html), SRTM15+ v2.7 (Tozer et al., 2019). It raises the surface of the globe. The five-arc-minute pixel-registered grid is resampled to 0.1°, with 32 m per level and the sea surface at zero. **Geländeüberhöhung** adjusts the relief from 0× to 8× (default 3×). **Neigung** tilts the world map up to 55°. To keep routes aligned, projected height offsets are capped at one CSS pixel. Shading still uses the selected exaggeration.

The visible relief comes from [earth.py](scripts/earth.py). It shades [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (among others SRTM, GMTED2010, ETOPO1 and EU-DEM) with the light of the Research relief, and stores the distance to the nearest shore, so coastlines stay sharp at every zoom. The world has 30 cells per degree, Europe with North Africa and the Near East 240, and the Mediterranean between 29° and 47° N 480, about 230 m. Only the tiles in view are loaded. Shorelines and lakes are from [GSHHG](https://www.soest.hawaii.edu/pwessel/gshhg/) (Wessel and Smith, LGPL), without Lake Nasser. Rivers and land cover are from Natural Earth 1:10m. Coasts and river courses are modern.

Select the standard or 8K Roberts chart or [Lowry and Sharpe’s 1847 world map](https://commons.wikimedia.org/wiki/File:World_on_Mercator%27s_projection,_1847.jpg). Alternate charts load on demand. On the web and Mac, zooming in loads up to four nearby detail tiles of the 10,240 × 4,096 Roberts chart. Toggle the historical chart or move **Deckkraft** to blend the historic chart with [Natural Earth II shaded relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/). Henry Roberts’s [A General Chart](https://commons.wikimedia.org/wiki/File:A_general_chart_exhibiting_the_discoveries_made_by_captain_James_Cook_in_this_and_his_two_preceedings_voyages.jpg), engraved by William Palmer in 1784, comes from the Bibliothèque nationale de France via Wikimedia Commons. Both basemaps are public domain. The chart was rectified to its printed graticule with 45 control points and reprojected to a longitude/latitude texture centred at 150° E. It fades into modern relief near 72° north and south. Historic coastlines are approximate. The engraved tracks stay visible beneath the interactive routes. Switch off the chart to see just the selected overlays.

Choose **Nur** to isolate one voyage or **Alle drei** to compare all three. Checkboxes let you combine individual layers.

| Voyage | Ships | Line and marker |
| --- | --- | --- |
| [1768–1771](https://www.captaincooksociety.com/cooks-life/overview/the-first-voyage) | Endeavour | Blue dashes and diamonds |
| [1772–1775](https://www.captaincooksociety.com/cooks-life/overview/the-second-voyage) | Resolution with Adventure | Solid orange and circles |
| [1776–1780](https://www.captaincooksociety.com/cooks-life/overview/the-third-voyage) | Resolution with Discovery | Magenta dots and triangles |

The tracks follow the lead ship. Forster travelled on the second voyage. After [Cook’s death](https://www.nps.gov/places/cook-landing-site.htm) in February 1779, Charles Clerke and then John Gore commanded the third expedition.

The [WGS 84 dataset](public/forster.geojson) includes 94 Forster entries and 51 additional visits and observations on the first and third expeditions. It preserves repeated calls at the same place. Routes for Cook’s expeditions, Russia and the Rhine journey are schematic, split at the antimeridian. Grey biographical places are individual points. Month-only and year-only dates indicate limited precision. Coordinates represent approximate locations and the lines between them are illustrative.

Sources include Andrea Wulf, *Der Reisende* (2026), chapters 1–22, the [Captain Cook Society chronology](https://www.captaincooksociety.com/cooks-life/overview/the-second-voyage) and the [National Library of Australia journal catalogue](https://help.nla.gov.au/sites/default/files/blogs/m_722_captain_james_cook.pdf). The Spithead arrival is dated 30 July 1775. The Rhine journey begins on 25 March 1790 and reaches Paris on 1 July. Modern coastlines use [Natural Earth 1:50m land](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/), rendered with D3 Geo.

## Napoleonic Battles

[Open the nine battles](https://h3pdesign.github.io/MapHistory/#battles) or choose the **Battles** tab. The overview leads to Marengo (1800), Austerlitz (1805), Jena (1806), Eylau (1807), Wagram (1809), Salamanca (1812), Borodino (1812), Leipzig (1813) and Waterloo (1815). The list in the top bar switches between them. Each battle has its own link, such as [#austerlitz](https://h3pdesign.github.io/MapHistory/#austerlitz), and opens in 3D with [#austerlitz-3d](https://h3pdesign.github.io/MapHistory/#austerlitz-3d). **Map colours** sets the plans to their original colours, slightly darkened (the default), green, parchment, blue or grey in 2D, in 3D and on the overview. **Original map** still shows the untouched scan.

The eight plans added to Waterloo come from A. K. Johnston, *Atlas to Alison’s History of Europe* (Edinburgh 1852), in the [David Rumsey Map Collection](https://www.davidrumsey.com/). The maps are in the public domain. The scans are © Cartography Associates, so check the collection’s terms before reusing the files in `public/battles`. Each plate was straightened on its printed border and fitted to WGS 84 with villages and bridges:

| Battle | Landmarks | Average error (RMS) |
| --- | --- | --- |
| Marengo | 7 | 243 m |
| Austerlitz | 19 | 230 m |
| Jena | 23 | 303 m |
| Eylau | 8 | 292 m |
| Wagram | 22 | 354 m |
| Salamanca | 11 | 190 m |
| Borodino | 12 | 315 m |
| Leipzig | 20 | 207 m |

The `.dem` files hold modern [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) heights on the grid of the plan, as little-endian 16-bit decimetres from the top left. Formation paths are schematic. They follow the accounts linked under **Sources and interpretation** and the printed positions, and are not measured. A dash marks a strength or loss that the sources do not give. Times are approximate.

To add a battle, create `src/battles/<id>.js` in the compact form of the existing files, list it in `src/battles/index.js` and `src/main.js`, and add `<id>.webp` (3,600 px wide), `<id>-thumb.webp` and `<id>.dem` to `public/battles`. `npm test` checks the data.

## Waterloo

[Open the battle of Waterloo](https://h3pdesign.github.io/MapHistory/#waterloo) or choose Waterloo in **Napoleonic Battles**. Select any of 18 phases, scrub the timeline or play the day at adjustable speed. Hover or tap a formation for command, activity and figures. Click to follow it and click the background to release it. Use the hand button to pan with the left mouse button in either view. The music button plays [The British Grenadiers](https://commons.wikimedia.org/wiki/File:British_Grenadiers.ogg), a 2007 US Army Strings performance (public domain in the US, transcoded to MP3). Music is off by default and stops on leaving Waterloo.

**Markers** switches between activity, command, campaign strength and final casualties. Figures come from the [campaign order of battle](https://en.wikipedia.org/wiki/Waterloo_campaign_order_of_battle) and [Prussian losses at Waterloo](https://recursos.march.es/culturales/documentos/conferencias/4_54644.pdf?v=459375812#page=99). A dash indicates missing data. **Forces and losses** gives army totals for 18 June only, so they differ from the campaign figures on the markers. Some symbols share a parent formation. Avoid adding counts or treating them as running totals. Command names refer to initial assignments or the operation shown. The [battlefield chronology](https://erenow.org/ww/waterloo-battlefield-guide/15.php) informs the approximate times. Morning and pursuit arrows show directions only. The original map switch hides the animation and labels.

The [1908 plan from J. W. Haweis](https://commons.wikimedia.org/wiki/File:Plan_of_the_Battle_Field_of_Waterloo.jpg) uses the original 5,172 × 3,024 JPEG. Select **1:1** to display one scan pixel per physical display pixel, or **Original map** to hide the overlays. The moving overlay adapts [Craan’s 1816 key](https://commons.wikimedia.org/wiki/File:PLAN_DU_CHAMP_DE_BATAILLE_DE_WATERLOO_(W.B._CRAAN,_1816).jpg) with a cavalry diagonal, defensive squares and the later plan’s three army colours. Formation positions and paths are illustrative. Intervals have equal playback duration, regardless of historical length. Approximate sequence and timing follow [Brown University](https://library.brown.edu/cds/askb/waterloo/battle.html) and the [National Army Museum](https://www.nam.ac.uk/explore/battle-waterloo). The enhanced preview strengthens faint printed lines. The original 2D view retains the unfiltered scan.

[Open Waterloo in 3D](https://h3pdesign.github.io/MapHistory/#waterloo-3d) or select **3D terrain**. The map and formations use the same affine transformation fitted to Hougoumont, La Haye Sainte, La Belle Alliance, Papelotte and Plancenoit. The residual at these five landmarks is about 39 m RMS. The terrain is a modern Copernicus GLO-30 surface from tile N50 E004, including later changes, with 4× default exaggeration and optional contours. No battlefield GIS export is provided. **Action** toggles the crossed swords and artillery directions, which illustrate sectors of combat.

## Explore the maps

1. Scroll up or down to zoom. Hold **Shift** and scroll to rotate the 3D terrain or globe. Drag to move any map or terrain. In 3D, right-drag or choose **Orbit** to turn and tilt. On a trackpad, swipe sideways to turn or pinch to zoom. Safari also supports twisting to rotate. On touchscreens, pinch or turn with two fingers. The compass faces north when clicked. **2D** flattens the mesh and keeps the shading controls available.
2. Use **Layers** to fade the map, show hillshading or contours and set vertical exaggeration. The regional default is 12× to make low relief visible. Select 1× for natural proportions. The scale bar refers to a horizontal screen line. Coordinates and elevation follow the pointer, defaulting to the centre of the dataset.
3. Click the **Historic map** thumbnail to switch sheets. Aarhus Region covers circa 1900, 1922 and 1962. Use **Inspect current map** to view the sheet separately. Scroll or pinch to zoom, drag to pan, double-click or double-tap to toggle detail, and use **Fit map** to reset. **Find regional sheets** opens references for the Danish [1:20,000 surveys](https://datafordeler.dk/dataoversigt/historiske-kort-og-data/lave-maalebordsblade-wms/) and [1:25,000 editions](https://datafordeler.dk/dataoversigt/historiske-kort-og-data/danmarks-topografiske-kortvaerk-historisk-wms/). These external series are available for research and are not bundled. Aarhus City Centre covers 1670, 1796, 1858, 1873, circa 1900 and 1915. Outside a partial sheet the terrain remains visible.
4. Choose **Measure** and click two points for horizontal great-circle distance. Click A or B to clear. Choose **Pin** and click a point, then click the label to rename or delete it.

## Archaeological records

Turn on **Archaeology** to display sites. Use **Site legend** on the map to toggle categories, or select **None** and check only the categories you want. Click **Archaeology** to browse records, search by name or number, and filter by period. Zoom in to separate clusters. Symbol and fill identify the first matching category. The outer ring identifies the period across all finds at the site. A dark numbered circle groups multiple categories. Record details list all distinct feature and date combinations.

The [GeoPackage](public/archaeology.gpkg) contains 4,194 location records, 5,635 associated entries and 11,467 event records in the 20 December 2026 snapshot. Open it in QGIS, or use SQLite and join `sites.key` to `finds.site_key` and `events.site_key`. The app uses a compact index generated from the same records. Source identifiers refer to records, so several records can describe one site or a group of monuments.

| Map extent | Records | Default view |
| --- | ---: | ---: |
| Aarhus region including city | 2,284 | 2,117 |
| Bryrup | 1,781 | 1,728 |
| Rügen and adjacent coasts | 129 | 129 |

Denmark uses the public [Fund og Fortidsminder GeoPackage](https://kulturarv.slks.dk/data) from Slots- og Kulturstyrelsen ([CC0 for register text](https://slks.dk/omraader/kulturarv/databaserne/rettigheder-til-data/)). Inclusion is based on the register point inside the map extent. Lines and polygons share locality records. The 321 city-centre records form a subset of Aarhus. The default omits 220 administrative or non-cultural records across Denmark's two extents. No personal notes, images or private records are included.

The [SLKS dating scheme](https://slks.dk/fileadmin/user_upload/0_SLKS/Fotos/Fortidsminder_Diger/Arkaeologi_land/Fund_og_Fortidsminder/Datering.pdf) supplies the Danish periods. Date filters match a recorded find contained within a period. Broad or multiple dates retain their own ring. A site with several finds may match more than one filter. Date ranges include the register's original broad limits.

Rügen is a partial inventory of public [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and [Wikidata](https://www.wikidata.org/) records. OpenStreetMap data and its derived database are provided under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Wikidata under CC0. Shared Wikidata IDs and selected named matches suppress duplicate Wikidata entries. Distinct mapped features and groups retain their IDs. German periods are supplied only for selected named sites from the [Rügen heritage guide](https://lpv-ruegen.de/Konzept/Themenwege/Tafeln/Tafel_Heilige_Staetten_deutsch.pdf). Other records are undated. Locations are approximate and inclusion gives no permission to enter or disturb a site.

### Rebuild the database

With Python and GDAL bindings installed, run `python3 scripts/sites.py INPUT_DIR YYYY-MM-DD` using the Wikidata retrieval date. The input folder must contain the agency's unpacked `ff.gpkg`, the JSON result of [the Wikidata query](scripts/rugen.rq) as `wd.json` and an OSM Overpass JSON response named `rugen.json` from [the regional query](scripts/rugen.overpass). Data snapshots change. Check the counts and sources before republishing.

## Bring your own data

- **Terrain** accepts a north-up single-band elevation GeoTIFF in metres with horizontal EPSG 4326, 4258, 3857, WGS 84 UTM or ETRS89 UTM. The loader assumes metre heights with no scale or offset. Extract a local region in GIS software first. Files are limited to 150 MB and DEMs to 32 million input cells. The working grid has at most 1,200 samples on its longer axis. Projected data uses nearest-neighbour sampling into a WGS 84 rectangle. NoData stays missing. The display smooths the grid and approximates horizontal distances at the middle latitude. Avoid global extents, poles and antimeridian crossings.
- **Historic map** accepts JPG, PNG or WebP. Enter its west, south, east and north edges in WGS 84 and optionally rotate clockwise about its centre. Reopen the map picker to adjust alignment. Images are clipped to the working region and scaled to a maximum side of 3,072 pixels. For distorted scans use [QGIS Georeferencer](https://docs.qgis.org/latest/en/docs/user_manual/working_with_raster/georeferencer.html) or [Allmaps](https://github.com/allmaps/allmaps) to warp against distributed ground control points before importing. Validate against independent landmarks.
- **3D model** accepts self-contained GLB or glTF, OBJ geometry, STL and triangular PLY meshes. Use uncompressed assets with embedded textures. External sidecars, point clouds and geospatial model metadata are unsupported. The initial longest side is 15% of the region span. Set the actual size in metres, Y or Z up and rotation under model settings. Choose **Place on terrain** and click to anchor the base. Terrain exaggeration moves the base but preserves model proportions. Models are hidden in 2D.

## Export and interoperability

| Output | Contents |
| --- | --- |
| Elevation GeoTIFF | WGS 84 Float32 working grid in metres before display smoothing or exaggeration |
| Historic map GeoTIFF | WGS 84 RGB of the fitted overlay, with transparency flattened onto white |
| GeoJSON | WGS 84 region boundary, named pins with elevation and completed measurement with distance |
| KML | Simple geometry for [Google My Maps import](https://support.google.com/mymaps/answer/3024836?hl=en). Create a map and use **Add layer → Import** |
| KMZ | Historic image with transparency and a [KML ground overlay](https://developers.google.com/kml/documentation/kmzarchives) for Google Earth. Earth supplies the terrain |

My Maps [does not support raster ground overlays](https://support.google.com/maps/thread/149039593/kml-file-working-perfectly-in-googl-earth-but-google-maps-my-maps-can-t-load-it?hl=en). These outputs exclude the 3D models and camera state.

## Implementation and research

- [Three-Geo](https://github.com/w3reality/three-geo) and [DEM-3D](https://github.com/MarcoJ03rgensen/DEM-3D) demonstrate textured terrain and local DEM viewing. A regular Three.js grid makes it possible to use the same UVs for the scan, picking and export. OrbitControls, a fixed orthographic scale, [on-demand rendering](https://threejs.org/manual/en/rendering-on-demand.html) and lazy loading of model parsers suit a local scene. Pointer rays traverse grid cells and test the same triangles that are drawn.
- [MapLibre's terrain example](https://github.com/maplibre/maplibre-gl-js/blob/main/test/examples/3d-terrain.html) is a useful reference for continuous tiled coverage. [MARTINI](https://github.com/mapbox/martini) offers adaptive triangulation for larger height fields. At this scale a bounded grid avoids tile infrastructure and simplifies alignment. For much larger areas use tiled levels of detail, overviews and worker decoding.
- [GeoTIFF.js](https://geotiffjs.github.io/geotiff.js/) handles raster I/O and Proj4js handles supported projected coordinates. [GDAL geotransforms](https://gdal.org/en/stable/tutorials/geotransforms_tut.html) define the pixel-edge convention. Input point samples receive a half-cell correction. Exports use pixel areas.

## Data and limitations

- [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/), N56 E010, cropped and bilinearly resampled. This is a modern digital surface model including structures and trees. Sea-level cells receive a blue tint in the bundled views. Local height errors, modern harbour works and shoreline changes can all affect comparisons. The [Copernicus credit](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) for the adapted grids follows.

  produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

- [Aarhus Amt](https://commons.wikimedia.org/wiki/File:Aarhus_Amt.jpg), Frems Amtskort over Danmark, Generalstabens Topografiske Afdeling, circa 1900, public domain. The regional sheet uses an affine least-squares fit to 15 church locations from Danish Wikipedia. The roughly 122 m RMS residual describes the fit at those points. Independent positional accuracy is unknown. The inset provides the second city plan.
- [Aarhus Vandværk, 1922](https://aarhuswiki.dk/wiki/Fil:Generalstabens_Kaart_over_Danmark_Aarhus_og_Omegn_1875_1922_wiki.jpg), O. Jørgensen, *Aarhus Vandværk 1872–1922*. Mains and pressure zones superimposed on the 1875 General Staff survey. Cropped and georeferenced from AarhusWiki under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The affine fit to nine church locations has about 91 m RMS residual. The sheet covers 79% of the terrain.
- [Kort over Aarhus By og Skove, 1915](https://aarhuswiki.dk/wiki/Fil:Aarhus_bykort_1915.jpg), Aarhus nye Turistforening, via AarhusWiki. Rotated and cropped to the city centre using the two churches below.
- [Århus 1873](https://commons.wikimedia.org/wiki/File:Århus_1873.JPG), scan by Sten Porse from J. P. Trap, 1879. The cropped and georeferenced adaptation in `public/town.jpg` is distributed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Keep the credit and licence with derivative images.
- City sheets use a two-landmark similarity transform based on [Aarhus Cathedral](https://da.wikipedia.org/wiki/Aarhus_Domkirke) and [Vor Frue Kirke](https://da.wikipedia.org/wiki/Vor_Frue_Kirke_(Aarhus)). All city alignments are approximate. P.H. Resen’s [1670 illustrated view](https://commons.wikimedia.org/wiki/File:Aarhus,_1670.jpg) from *Atlas Danicus* is especially schematic. It and the [1796 plan](https://commons.wikimedia.org/wiki/File:Aarhus,_1796.jpg) reproduced in 1905 are public domain.
- Klimadatastyrelsen via historiskekort.dk, cropped and georeferenced under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Århus Bygrunde, 1858](https://commons.wikimedia.org/wiki/File:Århus_Bygrunde_%281858-1870%29.jpg) was surveyed by A. Hecht for Trap. This sheet covers part of the city view.

- Additional [US Army Map Service sheets](https://maps.lib.utexas.edu/maps/ams/northern_europe/) cover Aarhus (NO 32-12, printed 1962) and Bryrup (NO 32-11 and NN 32-2, printed 1958), aligned by the printed European Datum UTM grid. Bryrup also includes [Skanderborg Amt](https://commons.wikimedia.org/wiki/File:Skanderborg_Amt.jpg), circa 1900, fitted to eight church locations with roughly 320 m RMS residual.
- Rügen includes [Friedrich von Hagenow, 1829](https://commons.wikimedia.org/wiki/File:Special_Charte_der_Insel_Rügen_-_1829.png) and [Gustav Müller, 1890s–1900s](https://commons.wikimedia.org/wiki/File:Grosse_Karte_der_Insel_Rügen_-_bearbeitet_von_Gust._Müller..._-_btv1b532428551.jpg). These public-domain sheets were warped against coastal landmarks. Decorative elements and inset maps over water are separate from the main geography. Rügen elevation was resampled to roughly 50 m for interactive viewing. Additional Copernicus source tiles are N54 E013, N55 E009 and N56 E009.
- Modern overlays are 4,000-pixel lossless WebP maps rendered with MapLibre and [OpenFreeMap](https://openfreemap.org/), [© OpenMapTiles](https://openmaptiles.org/), data from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). They are snapshots, and exported historical rasters exclude them. For imported DEMs, an optional [terrestris WMS](https://terrestris.de/produkte/free-osm-wms/) request sends the bounds and image dimensions after confirmation. © OpenStreetMap contributors, © Natural Earth Data, © GEBCO Bathymetric Compilation Group 2019, © terrestris.

## Copyright

© 2026 Hilthart Pedersen for the design, texts and code of MapHistory. Maps, data and pictures from others keep the rights and licences of their sources, as listed above and in the views.
