# Museum of the Enlightenment

`#aufklaerung` leads through ten halls from Newton to Weimar, along 31 journeys, and into a room for Friedrich Schiller. `src/enlightenmentMuseum.js` is the page, `src/enlightenmentMuseum/` holds the rest. Links: `#aufklaerung?hall=ID`, `?person=KEY`, `?work=ID`, `?journeys`, `?journey=ID`, `?schiller` and `?schiller&play=ID`.

- People are not kept twice. `people.js` joins the lives, homes, meetings and stories of the two themes [The Enlightenment](historical-maps.md) and [Goethe, Schiller and their circle](historical-maps.md#goethe-schiller-and-their-circle) (`public/enlightenment/map.json`, `public/weimar/map.json`). A person added there needs only a key in a hall of `halls.js`. Whoever has no hall still has a page.
- `halls.js`: the halls, and the texts of paintings, prints and books. `data/enlightenment-museum.txt` names their files on Wikimedia Commons. `python3 scripts/enlightenment_museum.py FOLDER [NAME ...]` checks the licence, makes the pictures in `public/aufklaerung` and writes `pictures.json`.
- `journeys.js`: the text of each journey. Its way is the campaign of the same id in `data/campaigns/enlightenment.txt` or `weimar.txt`. Meetings of the travellers in that place and in those years are told at the stop.
- `travelMap.js` is the map on which a portrait travels, `ground.js` paints its ground from the relief tiles of the globe. Straight lines between two stops are not the exact road.
- `schiller.js` is Schiller's room, `schillerTexts.js` its texts, `scenes.js` the backdrops of the paper theatre, drawn for this site. The figures are engravings of the Schiller-Galerie by Friedrich Pecht and Arthur von Ramberg, 1859.
- `#history?area=ą&journey=ID` and `&person=KEY` open a journey or a person on the globe, with `area=ŵ` for the circle of Goethe and Schiller.
- The cover on the start page: `node scripts/museum-covers.mjs aufklaerung`.

## Sources

- Lives, meetings and stories: the sources of the two themes, named with each of them.
- Schiller's life, flight and later journeys: Calvin Thomas, [The Life and Works of Friedrich Schiller](https://www.gutenberg.org/ebooks/9403) (1901).
- Lines from the plays and poems: the texts of Schiller at [Project Gutenberg](https://www.gutenberg.org/ebooks/author/289). The two lines from *Don Karlos* and *Maria Stuart* and most of *Der Handschuh* and *Nänie* were written from memory and not compared word by word. The English versions are our own and plain on purpose.
- Pictures: Wikimedia Commons, with maker and licence at each picture.

The other texts, among them what is said about the paintings and about what really happened behind the plays, were written from general knowledge and not compared with a source one by one.
