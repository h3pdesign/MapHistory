# Event database and maps

Run `python3 scripts/history.py` to rebuild [the event database](../public/history/events.sqlite) and web pages. `data/history.txt` holds the first events and `data/chronology.txt` the larger set with sources. Both use `data/history-places.txt`. Regional files such as `data/chronology-china.txt` and `data/history-places-china.txt` are read as well. The category is one letter: `B` battles, `P` politics, treaties included, `N` nature, `I` inventions and science, `D` births only, `L` lives, deaths included, `C` culture. In `chronology.txt`, a lowercase category marks a smaller event, uppercase a notable one and `!` a highlight. Letters after the place add regions that the location does not give, such as `G` for Greece or `R` for Rome. The letter `n` marks a naval battle, which the web version then shows with its own sign. The letter `z` does the same for ancient shipwrecks and `ű` for archaeological sites. `Þ` marks what only a saga tells: such an event shows only in the regions named with it, and `data/saga-links.txt` connects it with the history behind it. A final `>id` links the event to a journey in `data/expeditions.txt`, whose own page is `#forster?route=id`. To add a drawn map or a region, create one file in `src/maps` as described in [maps.js](../src/maps.js). The menus, the start page and the zoom limits read it, and its code and data load only when it is chosen. All regions, Europe and every other region without its own map show all maps, routes and expeditions of the visible years together ([periodMap.js](../src/periodMap.js)). Give a new map its `span`, `box` and `routes` so that it appears there in the right years. A region that follows one land or subject through many periods gets `theme:'countries'` or `theme:'culture'`; the others stand under their period in the lists. List the maps that belong to it in `related`, for example the next war. The history panel then links the two in both directions. To show the campaigns of a war, describe the armies' routes in `data/campaigns/<id>.txt`, run `python3 scripts/campaigns.py`, which explains the format and leads routes by sea around the fine coast of close views ([sealanes.py](../scripts/sealanes.py), needs NumPy and Shapely), and use [campaignMap.js](../src/campaignMap.js) in the map file, alone or over another drawn map. While more than three campaigns share the map, `campaignMap.js` draws the longest advance of each first and holds the others back until there is room, retreats last. A chosen campaign always shows all its routes. Places with a time, such as `Scapa Flow -3.05,58.90 @1941-05-22T00:50`, and lines with moments make a campaign play by day and hour ([dayPlayer.js](../src/dayPlayer.js), [voyages.js](../src/voyages.js)). `scripts/campaigns.py` explains them and writes the times to `public/days`. A line `told | English | German` at the top of a file says that its routes are only a story; they are then dashed, and their cards say so. Ships stay on the water: `node scripts/ashore.mjs` lists every sea route of all maps that crosses land as it is drawn, and a test fails on it. Give a journey over land its own route, and add a river or canal that ships use to `data/waterways.txt`, whose courses come from Natural Earth. After a script has written trade lanes into a finished map, run `python3 scripts/sealanes.py`. Pass `--vision PATH_TO_HISTORY_SQLITE` to refresh the source snapshot from a local History Vision database in read-only mode.

The database uses [FTS5](https://sqlite.org/fts5.html) for text and [R*Tree](https://sqlite.org/rtree.html) for geographic and temporal bounds. The web viewer loads the compact index once (about 100 KB compressed), filters and groups it in memory, and requests descriptions in pages of 64. Grouping is tested with 50,000 events. This needs no server and works offline in the Mac app. Far beyond that size, query the SQLite file in a worker instead.

## On this day

`python3 scripts/today.py` chooses the events for the widget *On this day*, the random discovery on the start page and the museum newspaper. Run it after `scripts/history.py` or `scripts/genealogy.py` when an event or a birthday has changed; a test tells when one of the chosen events is gone. An event counts only if its English and German texts give the same exact day. `data/today.txt` adds the days of great events, whose texts often leave them out, and says which files count by the Julian calendar. Days before 15 October 1582 are Julian, later ones Gregorian unless that file says otherwise. The newspaper marks Julian days and does not convert them.

## Museum newspaper

[`#newspaper`](https://orbiseum.com/#newspaper) prints the events of a day or a week as a newspaper. `#newspaper?day=2026-12-02` opens a day, `#newspaper?week=2026-12-02` the week around it.

- **Contents.** All dated events of the archive and the births of rulers. `python3 scripts/today.py` writes them to `public/paper`, one file a month. Run `node scripts/paper.mjs` afterwards for the pictures. It takes only pictures that a museum already joins with the event, never a similar one.
- **Looks.** The age with most reports decides how the paper looks: eight manners from a Roman inscription to a daily of our time. Where two ages are level, the weight of their events decides, then the later age. Bounds, names and the choice of the lead stand in `src/paper/edition.js`, colours and typefaces in `src/paper/paper.css`. The looks imitate a time; they are no copies of a newspaper.
- **Days.** An event stands on the day of the calendar used at its time. Julian days are marked and not converted.
- **Typefaces.** Files from the Fontsource packages in `src/paper/fonts`, all under the SIL Open Font License, texts in `public/paper/OFL.txt`.
- **Start page.** `src/paper/front.js` prints the upper part of today’s front page there, with the same lead, look and picture. It loads after the page itself.
- **PDF.** The button makes an A3 page of the edition on the screen, without a server. `src/paper/typeset.js` lets the browser lay out a copy and notes where each word, rule and picture stands, `src/paper/pdf.js` writes the file. A day gets one page if it fits, a week several. Its typefaces in `src/paper/pdf` come from `python3 scripts/paper-fonts.py`; run it again if a look gets a new one.
- **RSS.** [newspaper.xml](https://orbiseum.com/newspaper.xml) and, in German, [zeitung.xml](https://orbiseum.com/zeitung.xml) hold the daily editions of the last two weeks. `scripts/feed.mjs` writes them when the website is built, and the workflow *Publish Orbiseum* runs each night at 00:07 UTC for the new day. The apps show the address but carry no feed.
- **Not there yet.** Apple TV has no newspaper.

## History quiz

[`#quiz`](https://orbiseum.com/#quiz) has a challenge of seven questions each day and practice by subject. `#quiz?today` opens the challenge, `#quiz?day=2027-01-01` that of an earlier day, `#quiz?practise=castle` the practice with one of the kinds in `src/quiz/questions.js`.

- **Questions.** They come from what the site has anyway: castles, battles, 3D cities, machines, ships in detail, paintings and portraits. New ones join by themselves. A test goes through 400 days and looks for pictures that are missing and answers that occur twice.
- **Events.** `data/quiz.txt` lists the well-known ones. After a change there, or when an event has been renamed, run `python3 scripts/quiz.py`. Genocide, massacres and similar crimes are left out on purpose.
- **The same for everyone.** The date alone chooses the questions, without a server. Something new in the museum can change the questions of some days, also of the present one.
- **Results** stay on the device (`maphistory.quiz` in its storage). Days in a row count only when the challenge was finished on its own day.
- **Not there yet.** Apple TV has no quiz.

## Guide for first visitors

[`#guide`](https://orbiseum.com/#guide) asks for interests, time and age and makes a tour from the answers, which stand in the address: `#guide?likes=art,nature&time=30&for=kids`.

- **Stops** are the rows of `src/guide/stops.js`. The best of each interest come first. A new one needs an address that opens without a click, a picture, its minutes, whom it suits and, for children, something to find there that the page really shows.
- **The tour** takes one stop from each interest in turn until the time is full, see `src/guide/plan.js`. `&mix=1` gives another one. `-3d` pages are left out where they belong to Pro.
- **The bar** of `src/guide/bar.js` moves into the view on top, as that of a guided story does, and makes room for a story while it runs.
- **Not there yet.** Apple TV has no guide.

## Museum passport

[`#passport`](https://orbiseum.com/#passport) shows a stamp for each castle marked as visited, each guided story followed to its last step and each finished challenge of the quiz.

- **Where the stamps come from.** Castles and stories are rows in My collections, on the shelves `VISITED` and `FINISHED` of `src/keep.js`, and follow through iCloud with them. Quiz days stay on the device. A stamp bears the day on which it was entered, not that of the visit.
- **Badges** are the rules in `src/passport/badges.js`. They are worked out anew each time and never stored, so a mark taken back takes its badge along. A new one needs a line there and a picture in `src/passport/seal.js`. Choose a fixed number, not "all stories", or a badge is lost when a story is added.
- **New castles and stories** get their stamps by themselves. The castle on a stamp is its small picture of the map, `public/castles/<id>.webp`, printed in one ink.
- **Not there yet.** Apple TV has no passport.
