# Napoleon museum

`#napoleon` leads through nineteen halls from Corsica to St Helena: 54 paintings, 83 portraits with all 26 marshals, eight objects in 3D, the march on Moscow in nine steps, and the table models of the battles and the soldiers and guns of the site. `src/napoleonMuseum.js` is the page, `src/napoleonMuseum/` holds the rest. Links: `#napoleon?hall=ID`, `#napoleon?piece=ID`.

- `halls.js`: the halls and what hangs and stands in each. Battles (`battle:ID`) come from the museum of battles and soldiers and guns (`unit:ID`) from the register, so nothing is kept twice. `battles` of a hall is the line of battles under its text, each leading to its event on the map or its table.
- The wars of liberation have the halls `rising`, `volunteers`, `liberation` and `after`, and `fall` tells 1814.
- `works.js`, `people.js`, `objects.js`: the texts. A new person or painting needs a row there, a place in `halls.js` and a line in `data/napoleon-museum.txt`.
- `data/napoleon-museum.txt` names the file on Wikimedia Commons of every picture. `python3 scripts/napoleon_museum.py FOLDER [NAME ...]` checks the licence, makes the pictures in `public/napoleon/museum` and writes `pictures.json` with painter and licence. All pictures are in the public domain.
- `models.js` draws the objects with the tools of `src/land/kit.js`. After a change draw their pictures again with `node scripts/napoleon-pictures.mjs ID`. The cover on the start page: `node scripts/museum-covers.mjs napoleon`.
- `battles.js`, `marshals.js`, `rating.js`: how capable the marshals were, see below.
- `march.js` draws the chart from the numbers in `minard.js`.

## How capable were the marshals?

Each marshal's page has a board with his battles, marks, result and a comparison, and hall 6 lists all 26 (`rating.js`). The look comes from `src/rulerProfile.css`, which the pages of rulers share.

- `battles.js`: 239 battles and sieges with day, result for the French side, place on the site and source.
- `marshals.js`: for each marshal five marks (command of an army, skill on the battlefield, organisation, courage, judgement), one line for and one against him, and his battles in three lists: `led` himself, `under` Napoleon, `with` another general. `<` means outnumbered, `>` clearly more men, `=won` a result of his own where he fought on the other side (Bernadotte in 1813).
- The calculation: won 1 point, undecided ½, lost 0, and ¼ more or less for the odds. Battles in command count in full, the others a quarter. Four undecided battles are added for everybody. The mean is the record. Record and mean of the marks make the result, half and half unless the reader chooses otherwise.
- The marks are our own judgement. The list holds the best known battles, not all. Where the works named differ on the winner, or none of them names one, a battle is undecided.
- Sources: mainly the campaign pages and biographies of [HistoryOfWar.org](https://www.historyofwar.org/), then Dunn-Pattison's *Napoleon's Marshals*, Oman's *History of the Peninsular War* and Foord's *Napoleon's Russian Campaign of 1812* at Project Gutenberg. Each battle links its own. Those with `-` in `battles.js` come from general knowledge.
- The Apple TV app shows the numbers in one line under the name (`scripts/tv-museums.mjs`).

## Sources

- March on Moscow: numbers and temperatures of Charles-Joseph Minard's chart of 1869, as [Minard's map as data](https://datahub.io/commons/napoleon-march) lists them. Temperatures are converted from degrees Réaumur. The day on which the army reached a point is known for the main stations and estimated in between. Minard joined some troops for clarity, and historians today count more men.
- Painter, year, collection and size of the paintings, and years of birth and death: Wikidata.
- Camp bed: [a bed signed by Desouches](https://www.sothebys.com/en/buy/auction/2025/napoleon-une-collection-historique-pf2591/lit-de-campagne-pliant-dit-petit-modele-en-fer). Hat: [a hat of beaver felt](https://www.sothebys.com/en/buy/auction/2025/napoleon-une-collection-historique-pf2591/bicorne-de-lempereur-napoleon-ier-en-feutre-taupe), 50 cm wide. Eagle: [an eagle of 1804](https://bertrand-malvaux.fr/en/p/15786/a-napoleonic-eagle-of-the-first-empire-aigle-premier-empire-modele-1804.html).
- Telegraph: [Napoleon Guide](https://napoleonguide.com/semaphore.htm) and [The First Data Networks](https://people.eecs.berkeley.edu/~randy/Courses/CS39C.S97/optical/optical.html).
- Civil Code: [Assemblée nationale](https://www.assemblee-nationale.fr/evenements/code-civil/journal-2.pdf). Legion of Honour: [Encyclopædia Universalis](https://www.universalis.fr/encyclopedie/legion-d-honneur/).
- Redoutable: [the report of Captain Lucas](https://www.wtj.com/archives/lucas_01.htm). Somosierra: [Warfare History Network](https://warfarehistorynetwork.com/chevau-legers-polonais-napoleons-polish-cavalry-charge-at-somosierra-pass/). Saragossa: [warhistory.org](https://warhistory.org/de/article/second-siege-of-saragossa).
- Wars of liberation: Prochaska: [epoche-napoleon.net](https://www.epoche-napoleon.net/bio/p/prochaska.html). Kersting's two pictures: [Staatliche Museen zu Berlin](https://search.smb.museum/object/obj-959915). Iron Cross, with its number of about 17,000: [Tallinn Museum](https://tallinnmuseum.com/2023/03/10/iron-cross-1813/). Lützow and Körner: [Goethezeitportal](http://www.goethezeitportal.de/wissen/postkarten/historische-und-politische-bildpostkarten/koerner-motive-auf-postkarten/koerner-und-die-luetzower-jaeger.html). Tauroggen: [ostpreussen.net](https://ostpreussen.net/2021/03/21/ludwig-graf-yorck-und-die-konvention-von-tauroggen/). Johanna Stegen and the doubts: [Lüneburg](https://www.quadratlueneburg.de/kriegswirren-johanna-stegen.html). Kaub: [regionalgeschichte.net](https://www.regionalgeschichte.net/mittelrhein/kaub/kulturdenkmaeler/bluecher-denkmal.html). Wartburg: [Demokratiegeschichten](https://www.demokratiegeschichten.de/das-wartburgfest-eine-protestkundgebung-mit-bitterem-beigeschmack/). The years of the pictures by Knötel and Kaempffer are estimated. The paintings by Herterich and Knötel are shown after black and white photographs.

The other texts, among them those on the marshals, were written from general knowledge and not compared with a source one by one. Words that are only reported, such as those at the pyramids, are marked as such.
