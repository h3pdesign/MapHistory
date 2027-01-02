# Museums of a country’s history

A museum of this kind tells the history of one country hall by hall: pictures with a page of their own, a map of the borders in each hall, and what the rest of the site has on the time, such as castles, cities, battles and paintings. One page, `src/countryMuseum.js`, builds them all.

[`#germany`](https://orbiseum.com/#germany) is the museum of German history. Its 24 halls lead from the Nebra sky disc to the present. `#germany?hall=reformation` opens a hall, `#germany?piece=goethe` an exhibit.

[`#antiquity`](https://orbiseum.com/#antiquity) is the Roman and Greek museum. It covers two civilisations instead of a country: 16 halls that gather what the site has on them, 20 inscribed stones and a guide to reading them, `#antiquity?hall=reading`.

[`#egypt`](https://orbiseum.com/#egypt) is the Egyptian museum: 16 halls from the first farmers to today, 55 objects of the Metropolitan Museum of Art, and what the site has on Egypt. `#egypt?hall=mastaba` tells how the pyramid came out of the mastaba, with a drawing at one scale (`src/countries/egypt/bench.js`) and the place itself in 3D, `#castles?castle=saqqara`.

[`#medicine`](https://orbiseum.com/#medicine) is the museum of medicine: a subject instead of a country, so it has no maps of borders. 15 halls, 47 exhibits, 12 of them models to turn, the cholera map of 1854 to try out (`#medicine?hall=germs`) and the operating theatre of 1846 to walk into (`#walks?place=ether`).

| What | Where |
| --- | --- |
| Page of the museum, search, plan of the halls | `src/countryMuseum.js`, `src/countryMuseum.css` |
| Page of an exhibit | `src/countries/page.js` |
| Slider of the borders at the entrance | `src/countries/borders.js` |
| What comes from other parts of the site | `src/countries/borrowed.js` |
| List of the museums | `src/countries/index.js` |
| One country: halls, exhibits, pictures | `src/countries/ID/index.js`, `halls.js`, `works.js`, `pictures.json` |
| Files on Wikimedia Commons | `data/country-museum-ID.txt` |
| Every event of a hall’s years | `src/countries/events.js` |
| Stage of a model on the page of an exhibit | `src/countries/turn.js` |
| Inscriptions: letters, carved stone, reading page, guide | `src/stones` |
| Pictures and maps | `public/countries/ID` |
| Tests, for every country | `src/countryMuseum.test.js` |

## Halls and exhibits

A **hall** has `id`, `wall` (colour), `title`, `dates`, `text`, and if you like:

- `map`: the year of its map of the borders.
- `hang` on the wall and `stand` on the floor: the id of an exhibit from `works.js`, or `KIND:ID` for something from another part of the site. The kinds are `ww` (World Wars), `napoleon`, `art`, `battle`, `unit`, `plane`, `castle`, `city`, `ruler` and `historian` (busts of the museum of rulers) `site` (ground plans), `invention` (`YEAR Title` of its event; its short name stands in `inventionNames` of `borrowed.js`) and `walk` (a place of `#walks`; the TV app leaves it out).
- `facts`: `[number, words]`, shown large. Name the source of each below.
- `doors`: `[link, title, line]` to a theme or another museum.
- `area` and `frame`: the theme of History that its map shows, and the part of the world, `[west, south, east, north]`, where they differ from the museum’s own.
- `span`: the first and the last year; the hall then lists every event of these years in the museum’s theme, with links to the map. The halls of one museum should follow each other without a gap.
- `extra`: a name; the function `extra` of the museum builds what stands there, such as the guide to inscriptions.
- `quiet: true`: a sober hall. The tests let no soldiers, aircraft or battles stand there.

An **exhibit** has `id`, `year`, `name`, `text`, and if you like `unsure` (what is uncertain), `event` (`YEAR English title` of an event on the map), `links`, `source`, `what` (what it is, such as `Oil on canvas · Anton Graff`) with `today` (the museum that keeps it) or `where` (the place it stands at or shows), or both in one line as `place`, `shot` (`[name, address]` of a picture that is not from Wikimedia Commons) and `stone` (its inscription, see below). Texts are pairs, English first.

**To add a picture**, write a line in `data/country-museum-ID.txt`, run `python3 scripts/country_museum.py ID FOLDER NAME`, add it to `works.js` and hang it in one hall. Only free pictures are taken; author and licence go into `pictures.json`. Only paintings, prints and documents hang in frames (`[work]`). Things, buildings and people are shown without the background of their photograph: `[cut]`, or `[bust]` for people cut off below the chest. The script puts the photograph into `FOLDER/cut`, you free it there and run the script again. If the background can't be removed, take another picture or a model of the site. A model stands below `[model]` as `NAME | id of the model`, its transparent picture lies in `FOLDER/cut` too, and the exhibit links to it (`#ships?ship=`). Photographs of a whole scene, with nothing to free, keep their frame.

**To draw the maps**, run `node scripts/country-maps.mjs ID`. It photographs the map of History for each year that has no map yet. With years it draws those again.

**To add a country**, make its folder in `src/countries`, then add a line in `src/countries/index.js`, `src/links.js`, `src/museums.js`, the icons of `src/siteMenu.js`, `pages` of `src/searchIndex.js` and the table in the README. The picture for the start page comes from `node scripts/museum-covers.mjs ID`.

## Inscriptions

`scripts/antiquity_cut.py` frees the pictures of this museum from their background; it holds the outlines drawn by hand.

`stone` in `works.js` holds an inscription word by word: `[letters, full form, English, German, how Greek sounds]`, and `'/'` where a line ends. The page draws the letters from this, so nothing is typed twice. In the letters:

| Written | Means |
| --- | --- |
| `(NT)` | letters cut as one; the shape stands in `joined` of `src/stones/letters.js` |
| `[AB]` | lost, added by scholars, drawn dashed. Close and open the brackets of a gap in the words where they stand, and put words that lie wholly within it in brackets of their own |
| dot below (U+0323) | damaged |
| line above (U+0305) | a number |
| `/` | the line ends within the word |
| `·` `❦` `—` `>` `Ɔ` | signs on the stone |

`set` places each line: `f` over the full width, `l`, `c` or `r`. `high` is the height of each line, `ground` the kind of stone, `broken` its broken edges, `traces` that ancient paint was found. Compare the letters with a photograph as well as an edition: editions rarely note joined or small letters.

## Greece and Rome: sources and limits

- Each stone names its edition on its page: Roman Inscriptions of Britain, the dataset LIST (Latin Inscriptions in Space and Time, CC BY 4.0), Attic Inscriptions Online and others. Letters and line ends were compared with the photographs.
- The altar from Mainz follows Ulrike Ehmig, [Acta Classica Mediterranea 9 (2026)](https://actaclassicamediterranea.com/2026/12/11/aclassmed-ix/), who also gives the picture its credit. Translations are our own.
- The letters are drawn with one set of strokes for all stones. They show which letters stand where, joined, small, damaged or lost, and not the hand of each stonecutter. The surface and the broken edges are invented.
- The red paint is a reconstruction and says so. Only where `traces` is set was paint found.
- The song of Seikilos stands without its musical notes.
- The texts of the halls were written from general knowledge.

## Egypt: sources and limits

- The objects and what is said of them follow their pages at the Metropolitan Museum of Art, whose pictures are in the public domain (CC0). `data/country-museum-egypt.txt` lists them by number, `python3 scripts/egypt_cut.py FOLDER NAME` loads them and takes away the background; outlines drawn by hand stand in the script.
- The drawing in the hall of the mastaba: tomb 3505 at Saqqara after [Emery’s sizes](https://purl.stanford.edu/gm831kt7951), Perneb after [Lythgoe and Ransom, 1916](https://archive.org/details/tombofpernebwith00metr), Djoser after [Madain Project](https://madainproject.com/pyramid_of_djoser) and [Smarthistory](https://smarthistory.org/step-pyramid-complex-saqqara/), Khufu after Petrie. The height of tomb 3505, the heights of the single steps and the place of the older stages inside are estimates.
- Years before 700 BCE differ by some decades from book to book. The museum uses those of the events on the map.
- Maps stand only in halls whose borders another theme draws. Before 1300 BCE the map has no borders for Egypt.

## German history: sources

Each exhibit names its sources on its page. Most are LeMO, the Living Museum Online of the Deutsches Historisches Museum, German History in Documents and Images of the German Historical Institute Washington, the World Heritage List of UNESCO and Deutsche Biographie. The events come from the [chronology](historical-maps.md) with sources of their own.

The numbers in the halls:

- Emigration, Berlin on 18 March 1848: LeMO, [Auswanderung](https://www.dhm.de/lemo/kapitel/reaktionszeit/alltagsleben/auswanderung.html) and [Revolution 1848](https://www.dhm.de/lemo/kapitel/vormaerz-und-revolution/revolution-1848.html).
- Denmark’s loss in 1864: [1864.dk](https://1864.dk). Votes of 1920: [Lex](https://lex.dk).
- Towns and people 1871 to 1910: LeMO, [Urbanisierung](https://www.dhm.de/lemo/kapitel/kaiserreich/alltagsleben/urbanisierung-im-deutschen-reich.html). Insurance: LeMO, [Sozialgesetze](https://www.dhm.de/lemo/kapitel/kaiserreich/innenpolitik/sozialgesetze.html).
- Herero: LeMO, [Herero-Krieg](https://www.dhm.de/lemo/kapitel/kaiserreich/aussenpolitik/herero-krieg-1904.html). East Africa: LeMO, [Maji-Maji-Krieg](https://www.dhm.de/lemo/kapitel/kaiserreich/aussenpolitik/maji-maji-krieg.html).
- First World War: LeMO, [Tod und Verwundung](https://www.dhm.de/lemo/kapitel/erster-weltkrieg/kriegsverlauf/tod-und-verwundung.html) and [Kohlrübenwinter](https://www.dhm.de/lemo/kapitel/erster-weltkrieg/alltagsleben/kohlruebenwinter-191617.html).
- Inflation and unemployment: LeMO, [Inflation](https://www.dhm.de/lemo/kapitel/weimarer-republik/innenpolitik/inflation.html) and [Weltwirtschaftskrise](https://www.dhm.de/lemo/kapitel/weimarer-republik/industrie-und-wirtschaft/weltwirtschaftskrise.html).
- Election of March 1933: LeMO, [1933](https://www.dhm.de/lemo/jahreschronik/1933). November 1938: LeMO, [Novemberpogrom](https://www.dhm.de/lemo/kapitel/ns-regime/ausgrenzung-und-verfolgung/novemberpogrom-1938.html).
- Murdered Jews, homes destroyed, refugees, people who left the GDR: German History in Documents, [Introduction 1945–1961](https://germanhistorydocs.org/en/occupation-and-the-emergence-of-two-states-1945-1961/introduction).
- Murder of the sick, Soviet prisoners, forced labour: LeMO, [Euthanasie](https://www.dhm.de/lemo/kapitel/der-zweite-weltkrieg/voelkermord/euthanasie.html), [Kriegsgefangenschaft](https://www.dhm.de/lemo/kapitel/der-zweite-weltkrieg/kriegsverlauf/kriegsgefangenschaft.html) and [Zwangsarbeit](https://www.dhm.de/lemo/kapitel/der-zweite-weltkrieg/industrie-und-wirtschaft/zwangsarbeit.html).

## Medicine: sources and limits

- The source of each fact stands on the page of its exhibit: museums, universities, the US National Library of Medicine, the CDC, the Nobel Prize. The pictures come from Wikimedia Commons and the Metropolitan Museum of Art; `data/country-museum-medicine.txt` lists them.
- **Models** (`src/countries/medicine/models`): an exhibit with `model: true` is built by `build(id)` of the museum; `node scripts/medicine-pictures.mjs FOLDER` draws the pictures. The instruments of the surgeon follow finds from Pompeii and Rimini, the theatre in Padua the widths given by the university, the stethoscope, the inhaler, the penicillin vessel and the pacemaker single objects in collections. Pharmacy, amputation set, iron lung and MRI scanner are put together from several. Photographs were only looked at.
- **The cholera of 1854** (`cholera.js`, `cholera.json`): deaths, pumps and streets of Snow's map from the R package HistData, digitised by Rusty Dodson and Waldo Tobler. 578 of 616 deaths; a few points are doubled or missing, as the package says itself. A death counts to the pump that is nearest in a straight line, whereas Snow went by the way on foot. Brewery and workhouse are not marked, because the data do not give their place.
- **The theatre of 1846**: see [walking tours](walks.md). The room under the dome of the Bulfinch Building follows [the National Library of Medicine](https://pmc.ncbi.nlm.nih.gov/articles/PMC10431558/), the [Russell Museum](https://www.russellmuseum.org/the-ether-dome/) and the [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/ether-dome/), the mummy [Harvard Magazine](https://www.harvardmagazine.com/2014/01/from-egypt-to-the-ether-dome).
- Uncertain: the date of the poster against smallpox, whether the miniature from Tournai shows the plague, and how often the dress with the beak was worn. The well-known picture of a hall full of iron lungs was arranged for a film; its page says so.
- Missing so far: mental illness, childbirth and midwives, teeth, nursing after 1900, medicine in Africa and America before 1500.

## Apple TV

The app has the same halls. `scripts/tv-countries.mjs` packs every museum of `src/countries`, so a new one comes along by itself; only its entry in the list of the start page and its link in `TV/Collections.swift` are added by hand. `TV/CountryTV.swift` shows the maps of the borders, the tombs of Egypt and the inscriptions.

## Limits

- **General knowledge.** Exhibits without a source on their page, details beyond the source in others, and the texts of the halls outside their numbers were written from general knowledge and not compared line by line. The oldest halls and the 1950s to 1980s rest on it most.
- **Not opened.** The pages of the Austrian Academy of Sciences, the University of Frankfurt and the Germanisches Nationalmuseum named at the Nebra disc and Behaim’s globe were found by search, but could not be read here.
- **What and where.** What an exhibit of the German and Danish museums is and where it is kept follows the description of its picture on Wikimedia Commons and Wikidata, not each museum’s own catalogue. For photographs and scenes the place is the one they show.
- **Later pictures.** Many scenes were painted long after the event. The label then gives both years, and the text says what is invented where that is known.
- **Maps.** They show the borders of the map of [Germany](historical-maps.md) in that year with its simplifications. Before 843 there is none.
- **Austria, Switzerland and Bohemia** belonged to the Empire for centuries. They appear only where German history needs them.
