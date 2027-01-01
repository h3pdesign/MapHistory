# The museum of archaeological and historic sites

`#sites` shows excavated and historic places in thirteen halls: models in 3D on plinths, ground plans in frames, and old excavation plans and views. `src/siteMuseum.js` is the page, `src/siteMuseum/` holds the rest. Links: `#sites?hall=ID`, `#sites?site=ID`, `#sites?show=model`, `plan` or `old`.

- **Halls** and their texts stand in `src/siteMuseum/halls.js`. `lists` names the lists of `src/castles/lists` whose places stand in a hall, so a new temple or monastery in 3D finds its place by itself. `also` and `not` add or leave out single ones.
- **A new site** needs a ground plan in `src/plans.js` and a line in `src/siteMuseum/sites.js`: id of the plan, hall, land and a sentence or two in both languages. `at` (longitude, latitude, metres) chooses the piece that its picture shows where the whole plan is too large. `near` does so for the small picture alone. Then run `node scripts/site-plans.mjs ID` for `public/sites/ID.webp`, and change the number of sites in `src/museums.js`.
- **The drawing** of a plan is `src/siteMuseum/drawing.js`, for the pictures on the wall and for the page of a site, where the stages of `src/stages.js` change it. Events come from the chronicle by their distance from the site.
- **On the map**: `#history?area=ű&plan=ID` opens any plan of `src/plans.js` on the map of a theme.
- The cover on the start page: `node scripts/museum-covers.mjs sites`.

Texts of halls and sites are our own and carry no separate sources. Those of the plans stand in the documents on city plans. Whole cities that are still lived in belong elsewhere, castles to `#castles`. The Apple TV app has the museum too; `scripts/tv-sites.mjs` packs it.
