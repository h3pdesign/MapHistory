# Museum of everyday life

`#everyday` shows twelve homes of common people, cut open as models in 3D. Each tells what its people ate, wore and earned, and how they built. `?home=ID` opens a home, `?by=eat`, `wear`, `earn` or `live` shows one subject for all homes, `?hall=ancient`, `middle` or `modern` leads to a hall.

## Files

- `src/everyday/homes.js`: halls, homes and all texts. `src/everyday/sources.js`: the sources. `src/everyday/wages.js`: the chart.
- `src/everyday/models/`: one file for each home. `parts.js` has walls with holes, furniture, vessels and `person`, which uses `figure` of `src/land/soldiers.js`.
- Six homes can also be [walked through](walks.md): Çatalhöyük, Deir el-Medina, Haithabu, Edo, Berlin and the flat of 1960. The walk uses the same model (`buildHome(id,true)`), so look at both after changing one: furniture that moves may stand in the visitor's way, which `node --test src/walks.test.js` notices.
- `src/everyday.js` and `src/everyday.css`: the page. `scripts/tv-everyday.mjs` packs it for the Apple TV.
- `scripts/everyday-pictures.mjs` draws `public/everyday`. Draw a picture again after changing its model (`node scripts/everyday-pictures.mjs rome`), then the cover with `node scripts/museum-covers.mjs everyday`.

To add a home, write its model and its entry in `homes.js`, add it to `models/index.js` and to a hall, draw its picture, and give it a bar or a reason in `wages.js`. `src/everyday.test.js` names what is missing.

## What a day's work bought

One day's pay, turned into grain or bread. A litre of wheat weighs just under 800 g and gives roughly a kilogram of bread.

| Home | Calculation |
| --- | --- |
| Deir el-Medina | 4 khar emmer and 1.5 khar barley a month, 77 l each, over 30 days: 14.1 l. A ration for the whole household. |
| Athens | 1 drachma, 8.7 l of wheat in the late 5th century BCE (Scheidel 2010). |
| Ostia | 25 denarii against 100 for an army modius of wheat, edict of 301: 4.7 l as given by Scheidel, food on top. These are legal maximums, not wages that were paid. |
| Kaifeng | 100 coins a day, rice at up to 1,000 a shi: a tenth of a shi, or ten sheng. We take a sheng as 0.67 l, so 6.7 l. At lower prices it was up to twice as much. |
| England | 4.276 d a day (Munro, 1396 to 1400), wheat at 5s 11¾d a quarter on average (Curtler, 1401 to 1540), 290.9 l to the quarter: about 17 l. |
| Birmingham | 24 s a week for skilled men in 1840, six days, bread at 1.8 d a pound in 1843: about 12 kg. |
| West Germany | 2.684 DM an hour in 1960, eight hours, mixed bread at 0.85 DM a kilogram: about 25 kg. |

Çatalhöyük, Haithabu and Tenochtitlan have no bar, as no wages are known. For Edo the source gives rice in money for the year: 35,400 mon over 365 days is 97 a day, so 540 mon pay five and a half days. For Berlin in 1890 we found no price of bread by weight.

## What is uncertain

Each page says what of its model is found and what is filled in. The people are imagined. The cut of the clothes in Çatalhöyük, the place of furniture everywhere and the craft of the family in Haithabu are our choice. Peasants' houses of the Aztec capital lie below Mexico City, so the model uses houses excavated in the provinces.
