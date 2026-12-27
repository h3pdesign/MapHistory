# Zeppelins and airships

The [zeppelin section](https://h3pdesign.github.io/MapHistory/#zeppelins) follows 20 flights between 1900 and 1939 in 3D over the relief of the Earth, shows 46 airships as models on a stand, and tells the lives of the ships and of six people.

Links: `#zeppelins?flight=orient1929` for one flight, `&fly` starts it, `?ship=lz129` and `?person=eckener` for the others, `?list=ships` or `?list=people` for a list.

In the history globe the region “Zeppelins and airships” (letter `ž`) shows 57 bases, losses, museums and mooring masts, the routes and the events of 1900 to 1940. Eight long flights are also journeys of [Discovering the World](expeditions.md).

## Adding a flight or an airship

1. Add it to [zeppelins.txt](../data/zeppelins.txt), whose first lines explain the format, and places of the history globe to [zeppelin-places.txt](../data/zeppelin-places.txt). An airship also needs its model in [airships.js](../src/airships.js) under the same id.
2. Run `python3 scripts/zeppelins.py`, then `python3 scripts/campaigns.py`. A new campaign of the history globe stands in `CAMPAIGNS` of zeppelins.py.
3. Events go to [chronology-zeppelins.txt](../data/chronology-zeppelins.txt). Then run `python3 scripts/history.py`.
4. [zeppelin-fleet.txt](../data/zeppelin-fleet.txt) lists all 119 Zeppelins that flew, by the number and type of the works. The page of a ship shows the others of its type, and a search for one without a model finds a sister.
5. `node scripts/airship-pictures.mjs` draws the pictures of the gallery. Each flight needs its tile in `public/start/flyovers` and its line in [startFlights.js](../src/startFlights.js).

The course and speed of a flight are made in [flight.js](../src/zeppelins/flight.js), the ground in [ground.js](../src/zeppelins/ground.js), the cameras in [scene.js](../src/zeppelins/scene.js). Heights and bearings are worked out and softened before a flight begins, with [steady.js](../src/steady.js), which the aircraft on the maps and in the sea battles use as well.

## Masts, sheds and the fire at Lakehurst

A line `m` below a stop in zeppelins.txt says how the ship was held there. [berths.js](../src/zeppelins/berths.js) builds the mast, the shed or the ground crew. Zeppelins mostly used sheds and ground crews, and masts only on the long journeys from 1928 on. Where that is so, no mast is shown, and the page of the flight says it.

[fire.js](../src/zeppelins/fire.js) tells the fire of 6 May 1937 by the seconds since the first flame, after the [report of the Commerce Department](https://www.airships.net/hindenburg/disaster/): stern first, bow up, on the ground after about 34 seconds.

The models: [airships.js](../src/airships.js) holds the measures of each ship, its hull and the covering, [airshipParts.js](../src/airshipParts.js) the gondolas, engine cars, fins and fittings, which take engines, crews and propellers from [earlyPlaneParts.js](../src/earlyPlaneParts.js). Apart from the hull and the propellers a ship is one mesh each for matt things, metal and glass, with colours in its corners. So it needs 7 to 12 drawing steps and 45,000 to 75,000 triangles, or a third of that for phones (`fine` false). A button opens the inside: [airshipFrame.js](../src/airshipFrame.js) then builds rings, girders, keel walk, gas cells and passenger decks and makes the hull see-through. Nothing of it is loaded before. The names of the Hindenburg and the second Graf Zeppelin are outlines from the font UnifrakturCook (SIL Open Font License 1.1) in [lettering.js](../src/zeppelins/lettering.js). Only the hull may have a picture as `map`, because Apple TV finds the hull by it.

## Sources

- Heights and years of the masts: [Panethos](https://panethos.wordpress.com/2023/08/17/mooring-mast-locations-from-the-golden-age-of-airships/), [Airship Heritage Trust](https://www.airshipsonline.com/sheds/mast-technical-information/) and [Airships.net](https://www.airships.net/blog/zeppelin-mast-recife-brazil-pernambuco/).
- Harry Vissering, [Zeppelin. The Story of a Great Achievement](https://www.gutenberg.org/ebooks/32570), 1922, public domain: early ships, DELAG, L 59, and photographs.
- [Library of Congress](https://www.loc.gov/pictures/), collections Bain, National Photo Company, Harris & Ewing, Horydczak and Matson: photographs without known restrictions.
- [Airships.net](https://www.airships.net/): measures, dates and the flights of 1924 to 1939.
- Ian Castle, [Zeppelin raids](https://www.iancastlezeppelin.co.uk/): courses and times of the raids on Britain.
- Lists of all Zeppelins: [Puget Airship Society](https://www.pugetairship.org/zeppelins/list_1.html), [GlobalSecurity](https://www.globalsecurity.org/military/world/europe/de-luftschiff-lz-list.htm) and [Luftschiff.de](https://www.luftschiff.de/), which differ by days for some ships. For the types k, l, s and t no model stands here.
- Every ship, flight, person, place and event names its own source, a ship also several (lines `s` in zeppelins.txt).

## Limits

- Places, days and times come from the sources. Between them the way is drawn by hand. Reports of the raids often contradict each other, and the crews did not always know where they were.
- Ships, their height and the mountains are drawn much larger than they were. Clouds, fields, woods and the finest grain of the ground are made up. On the flight of the Norge snow and pack ice are drawn too; the floes are made up and the edge of the ice is a rough curve.
- Day and night follow the time of the place. On journeys of several weeks it stays day.
- The models follow published measures and photographs. Fittings such as struts, windows, engines, ladders and guns are placed by general knowledge and not after plans of the single ship. The same goes for the inside: number and place of rings, cells, tanks, cabins and furniture are estimated from the type. The ships of 1936 to 1940 carried swastikas on their fins. The models leave them out, and the texts say so.
- The heights of the masts in Seville and Akron and of the low mast at Lakehurst in 1928 are estimated. For Staaken, Leningrad, Tempelhof, Rio in 1933 and Chicago no source says how the ship was held, so only a ground crew is shown. The shape of every mast and shed is simple.
- The flames and the smoke at Lakehurst are made up. No people are shown in the fire.
- What lit the gas of the Hindenburg is not proved.
