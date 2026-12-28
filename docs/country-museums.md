# Museums of a country’s history

A museum of this kind tells the history of one country hall by hall: pictures with a page of their own, a map of the borders in each hall, and what the rest of the site has on the time, such as castles, cities, battles and paintings. One page, `src/countryMuseum.js`, builds them all.

[`#germany`](https://orbiseum.com/#germany) is the museum of German history. Its 24 halls lead from the Nebra sky disc to the present. `#germany?hall=reformation` opens a hall, `#germany?piece=goethe` an exhibit.

| What | Where |
| --- | --- |
| Page of the museum, search, plan of the halls | `src/countryMuseum.js`, `src/countryMuseum.css` |
| Page of an exhibit | `src/countries/page.js` |
| Slider of the borders at the entrance | `src/countries/borders.js` |
| What comes from other parts of the site | `src/countries/borrowed.js` |
| List of the museums | `src/countries/index.js` |
| One country: halls, exhibits, pictures | `src/countries/ID/index.js`, `halls.js`, `works.js`, `pictures.json` |
| Files on Wikimedia Commons | `data/country-museum-ID.txt` |
| Pictures and maps | `public/countries/ID` |
| Tests, for every country | `src/countryMuseum.test.js` |

## Halls and exhibits

A **hall** has `id`, `wall` (colour), `title`, `dates`, `text`, and if you like:

- `map`: the year of its map of the borders.
- `hang` on the wall and `stand` on the floor: the id of an exhibit from `works.js`, or `KIND:ID` for something from another part of the site. The kinds are `ww` (World Wars), `napoleon`, `art`, `battle`, `unit`, `plane`, `castle` and `city`.
- `facts`: `[number, words]`, shown large. Name the source of each below.
- `doors`: `[link, title, line]` to a theme or another museum.
- `quiet: true`: a sober hall. The tests let no soldiers, aircraft or battles stand there.

An **exhibit** has `id`, `year`, `name`, `text`, and if you like `unsure` (what is uncertain), `event` (`YEAR English title` of an event on the map), `links` and `source`. Texts are pairs, English first.

**To add a picture**, write a line in `data/country-museum-ID.txt`, run `python3 scripts/country_museum.py ID FOLDER NAME`, add it to `works.js` and hang it in one hall. Only free pictures are taken; author and licence go into `pictures.json`. Only paintings, prints and documents hang in frames (`[work]`). Things, buildings and people are shown without the background of their photograph: `[cut]`, or `[bust]` for people cut off below the chest. The script puts the photograph into `FOLDER/cut`, you free it there and run the script again. If the background can't be removed, take another picture or a model of the site. A model stands below `[model]` as `NAME | id of the model`, its transparent picture lies in `FOLDER/cut` too, and the exhibit links to it (`#ships?ship=`). Photographs of a whole scene, with nothing to free, keep their frame.

**To draw the maps**, run `node scripts/country-maps.mjs ID`. It photographs the map of History for each year that has no map yet. With years it draws those again.

**To add a country**, make its folder in `src/countries`, then add a line in `src/countries/index.js`, `src/links.js`, `src/museums.js`, the icons of `src/siteMenu.js`, `pages` of `src/searchIndex.js` and the table in the README. The picture for the start page comes from `node scripts/museum-covers.mjs ID`.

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

## Limits

- **General knowledge.** Exhibits without a source on their page, details beyond the source in others, and the texts of the halls outside their numbers were written from general knowledge and not compared line by line. The oldest halls and the 1950s to 1980s rest on it most.
- **Not opened.** The pages of the Austrian Academy of Sciences, the University of Frankfurt and the Germanisches Nationalmuseum named at the Nebra disc and Behaim’s globe were found by search, but could not be read here.
- **Later pictures.** Many scenes were painted long after the event. The label then gives both years, and the text says what is invented where that is known.
- **Maps.** They show the borders of the map of [Germany](historical-maps.md) in that year with its simplifications. Before 843 there is none.
- **Austria, Switzerland and Bohemia** belonged to the Empire for centuries. They appear only where German history needs them.
