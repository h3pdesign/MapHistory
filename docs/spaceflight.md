# Museum of spaceflight

`#spaceflight` tells in nine halls how people left the Earth, from Tsiolkovsky to Starship: 35 models in 3D and eight portraits. `?item=ID` opens an exhibit, `?hall=ID` leads to a hall, `?try=rocket`, `dock`, `row` or `heights` to one of the benches below the halls.

## Files

- `src/spaceflight/halls.js`: halls, exhibits and all texts. `sources.js`: the sources.
- `src/spaceflight/models/`: 17 models made for this museum (`capsules.js`, `stations.js`, `probes.js`, parts in `kit.js`). `borrowed.js` takes 18 more from the [Moon section](moon.md) and the museum of inventions, so a change there shows here too. `index.js` lists both.
- `src/spaceflight/benches.js`: the rocket to build (sums in `rocket.js`), the docking (`docking.js`), all rockets at one scale and the ladder of heights (`row.js`).
- `src/spaceflight.js` and `src/spaceflight.css`: the page. `scripts/tv-spaceflight.mjs` packs it for the Apple TV, without the benches.
- `scripts/spaceflight-pictures.mjs` draws `public/spaceflight`. Draw a picture again after changing its model (`node scripts/spaceflight-pictures.mjs mir`, or `row-starship` for the row), then the cover with `node scripts/museum-covers.mjs spaceflight`.

To add an exhibit, write its model and add it to `models/index.js`, write its entry in `halls.js`, put it in a hall and draw its picture. `src/spaceflight.test.js` names what is missing.

The hall of the V-2 (`quiet`) has no lamps, like all halls about the camps.

## The rocket to build

The rocket weighs 100 tonnes at the start, a tenth of each stage is metal (12 per cent with hydrogen, whose tanks are larger), and all stages share the work equally. Jets of 3.3 km/s (kerosene) and 4.4 km/s (hydrogen) go into Tsiolkovsky's equation. Needed from the ground, with what air and gravity take away: about 2 km/s for the edge of space, 9.4 for an orbit, 12.6 for the way to the Moon.

## The docking

Numbers are simplified: no orbit, no turning, pushes of 0.06 m/s sideways and 0.15 m/s ahead. It counts as docked below 0.35 m/s and within 25 cm of the middle. Time runs three times as fast as in reality.

## What changes with time

The state is that of 2 January 2027: Artemis II flew in April 2026, Starship reached orbit on 21 December 2026, Voyager 1 is one light-day away since 18 November 2026. Look at the last hall, at Tiangong and at the ladder when something new happens.

Small things on the hulls are simplified, and the models follow published dimensions and photographs.
