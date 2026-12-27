# Museum of the World Wars

[`#worldwars`](https://h3pdesign.github.io/MapHistory/#worldwars) tells both World Wars in 22 halls: the road to war, the fronts, the sea and the air, life at home, the genocide of the Armenians, the years between, the bombing war, occupation and crimes, the Holocaust, resistance, the end, the dead and the memorials. It grew out of the overview of the World Wars, and every theme of the site that belongs to them has a card in one of the halls.

Links: `?hall=ID` and `?piece=ID` of `src/worldWars/halls.js`. The older ones still work: `?war=1` and `?war=2` lead to the map of a war, `?part=dead` to the numbers of the dead.

## Where things are

| What | Where |
| --- | --- |
| Page, entrance, search | `src/worldWars.js`, `src/worldWars.css` |
| Halls, their texts and what is in them | `src/worldWars/halls.js` |
| Pictures: year, name, text, event on the map | `src/worldWars/works.js` |
| Map of each war with its chapters | `src/worldWars/course.js`, `public/worldwars/overview.json` (`scripts/worldwars_overview.py`) |
| Numbers of the dead | `src/worldWars/toll.js`, the points for both wars in `src/worldWarsData.js` |
| Cards of the themes, also used by the Apple TV app | `src/worldWarsData.js` |
| Files on Wikimedia Commons | `data/worldwars-museum.txt` |

**To add a picture**, write a line in `data/worldwars-museum.txt` and run `python3 scripts/worldwars_museum.py FOLDER NAME`. It keeps only free pictures and writes author and licence into `src/worldWars/pictures.json`. Then give it a text in `works.js` and a place in `hang` of a hall.

**To add a theme**, add its card to `src/worldWarsData.js` and its address to `doors` of one hall. `npm test` tells when a card has no hall.

The picture on the start page comes from `node scripts/museum-covers.mjs worldwars-museum`.

## Rules for this museum

- Victims are shown with names and faces where they are known, not as heaps of the dead. No weapons stand in the halls of the Armenians, the crimes, the Holocaust, the dead and the memorials. A test checks that.
- Pictures taken by perpetrators or for propaganda are named as such in their text.
- Swastikas appear only on historical photographs that explain the time, never as an ornament.
- Numbers of victims are given with their range where historians differ.

## Sources

- Losses of soldiers 1914 to 1918: Antoine Prost, [War Losses](https://encyclopedia.1914-1918-online.net/article/war-losses/), 1914-1918-online. The bars run from the lowest to the highest of the four counts in his table.
- Dead of the Second World War by country: [National WWII Museum](https://www.nationalww2museum.org/students-teachers/student-resources/research-starters/research-starters-worldwide-deaths-world-war). The higher number for the Soviet Union, 26.6 million, is the official Russian one.
- Victims of Nazi persecution: [US Holocaust Memorial Museum](https://encyclopedia.ushmm.org/content/en/article/documenting-numbers-of-victims-of-the-holocaust-and-nazi-persecution).
- Bombing: Rotterdam from [NIOD](https://niod.nl/en/frequently-asked-questions/german-and-allied-bombing-raids-netherlands-numbers), Belgrade from the [Historical Archives of Belgrade](https://www.stalnapostavka.arhiv-beograda.org/en/chapters/20th-century-century-of-mass-suffering/world-war-ii.html), Chongqing from [Cambridge University Press](https://www.cambridge.org/core/product/706A875D63192F82219A10673EF8DFE0/core-reader). Coventry, Hamburg, Dresden and Tokyo follow the events of the history map with their sources in `data/chronology-worldwars.txt`.
- Forced labour: [Bundeszentrale für politische Bildung](https://www.bpb.de/themen/nationalsozialismus-zweiter-weltkrieg/ns-zwangsarbeit/222627/ueberblick-die-nationalsozialistische-zwangsarbeit/).
- Photographs, paintings and posters: Wikimedia Commons, with author and licence on the page of each picture.

What the 123 pictures show, with place, date and names, was compared on 27 December 2026 with the descriptions kept with the files (Bundesarchiv, Imperial War Museums, USHMM, Library of Congress and others). Eighteen texts were corrected or made more exact. The column of deportees at Harput is known only from the book “Ravished Armenia” of 1918, and its text says so. A picture whose origin has been studied, the men of Harput led away under guard, seen from the American consulate at Mezreh (Krikorian and Taylor, groong.org), would be a better one if a free file is found. The picture `asperg` shows the prison of Hohenasperg, not the street.

Not compared with a source one by one: the further history told under many pictures, among it that of Simone Segouin, Witold Pilecki and the survivors of the Zaandam, and the totals for bombing victims in Germany, Italy, France and Britain. They follow the common state of research. No free photograph of Belgrade in 1941 or of Chongqing was found, so both stand in the text only.
