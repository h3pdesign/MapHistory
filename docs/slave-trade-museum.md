# Museum of the slave trade

`#slavetrade` shows the trade over the Atlantic and the trades to the Islamic world by the same measures: twelve halls with 21 figures, 17 pictures, 18 lives, two ship models and quotations. `src/slaveTradeMuseum.js` is the page, `src/slaveTradeMuseum/` holds the rest. Links: `#slavetrade?hall=ID`, `#slavetrade?piece=ID`.

- `figures.js`: every number, with a text on what it shows and what is disputed, and the ids of its sources. `sources.js` lists those.
- `charts.js` draws the figures at the width there is. **Solid** is counted from lists, registers and censuses, **hatched** is an estimate, **pale** the span between a low and a high one. Keep to this in new charts. Blue is the Atlantic trade, orange the trades to the Islamic world, green the Mediterranean and the Black Sea. The three colours were checked for colour blindness on the light paper of the charts, which stays the same in all colour themes.
- `flows.js` draws the bands on the globe of the site. Their ways are drawn by hand. After a change draw the picture for the wall again: `node scripts/slave-trade-map.mjs`.
- `works.js`, `people.js`, `halls.js`: pictures, lives, halls, quotations and links. A new person needs a row in `people.js`, a place in `halls.js` and a line in `data/slave-trade-museum.txt`. Then `python3 scripts/slave_trade_museum.py FOLDER [NAME ...]` checks the licence on Wikimedia Commons and makes the pictures.
- The cover on the start page: `node scripts/museum-covers.mjs slavetrade`.
- `src/slaveTradeMuseum.test.js` checks that the tables add up to the same totals.

## Sources of the numbers

- **Atlantic trade.** All figures go back to the lists and estimates of SlaveVoyages. Its dataset is licensed for non-commercial use only and is **not** part of this site. Only totals printed in other works are used: [tables of Boston University](https://www.bu.edu/africa/files/2023/11/Slave-Trade-Tables.docx.pdf) (every 25 years), [IZA Journal of Migration 2016](https://izajom.springeropen.com/articles/10.1186/s40176-016-0072-0/tables/1) (coasts by century) and [Klas Rönnbäck 2020](https://www.aehnetwork.org/wp-content/uploads/2020/05/Ronnback_Slave_Trades_out_of_Africa.pdf) (flags by century). 7,878,500 of the 12.5 million people are documented voyage by voyage. Arrivals are rounded. In Rönnbäck's table the Spanish number for the 19th century had two digits swapped in the text at hand: 784,639 makes both the row and the column add up.
- **Sahara, Red Sea, East Africa.** Paul Lovejoy (2012) and Richard Allen in the same tables. The chart by year adds the Red Sea and East Africa to the Sahara, spread evenly over each period. The other estimates are named after the summary linked in `sources.js`, not read in the books themselves.
- **Mediterranean and Black Sea.** Robert Davis for the Barbary Coast, disputed by other historians, Salvatore Bono for Italy, [Charnysh and Lall 2026](https://www.cambridge.org/core/product/E6074298B3135E3B858CF9E64BE45F99/core-reader) for the Crimean raids: 3.64 million recorded, up to 6.27 million estimated.
- **Deaths in the desert.** No reliable rate was found, so none is shown.
- **Dhows by sex.** Matthew Hopper, three years with 45 to 169 people each. They are samples, not totals.

## Quotations

Equiano, Mary Prince, Harriet Jacobs, Frederick Douglass and Dixon Denham were compared with the editions at Project Gutenberg, Emily Ruete with the edition of 1888. The bull of 1455 follows the translation of Davenport (1917). The letter of Afonso of Kongo was compared only with reprints. The German versions were made for this museum.

## Limits

- The main dates and events of the lives were each compared with one account on 27 December 2026, named below the life (`lives` in people.js); Douglass only with his own book. Compared elsewhere: Diallo's letter (enslaved.org), Bakhita's razor (freerepublic.com, a reprint), Clarkson's chest (the-past.com), Tubman as a scout (army.mil), Tippu Tip's gifts to Livingstone (his Last Journals, 1867, Project Gutenberg). Sources differ on the birth of Machbuba (1823 or 1825) and Tippu Tip (1832 or 1837), the death of Omar ibn Said (1863 or 1864) and the ransom of Cervantes, so no sum is given.
- Thirteen of the seventeen texts on pictures were compared with a museum, archive or study on 27 December 2026, named below the picture (`described` in works.js). The ransom print was compared with its own caption. The other three (caravan, Elmina, the medallion) had only the notes at Wikimedia Commons to compare with. Still general knowledge: where the people freed by the Royal Navy were taken, the losses of the army in Haiti, the share of women in the field gangs.
- Numbers count those who set out on the last stage. People killed in raids and on the way to the coast are missing everywhere.
- Slavery within Africa, in Asia east of India and of Native Americans is only touched on.
- The Apple TV app shows the museum too (`scripts/tv-slavetrade.mjs`, `TV/SlaveTradeTV.swift`). It takes the charts from `charts.js` as they are, so a new kind of shape or colour there needs a line in `looks` of that script. Search and the list of all sources are missing there.
