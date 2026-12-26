# Zeppelins and airships

The [zeppelin section](https://h3pdesign.github.io/MapHistory/#zeppelins) follows 18 flights between 1900 and 1939 in 3D over the relief of the Earth, shows 20 airships as models on a stand, and tells the lives of the ships and of six people.

Links: `#zeppelins?flight=orient1929` for one flight, `&fly` starts it, `?ship=lz129` and `?person=eckener` for the others, `?list=ships` or `?list=people` for a list.

In the history globe the region “Zeppelins and airships” (letter `ž`) shows 28 bases, losses and museums, the routes and the events of 1900 to 1940. Eight long flights are also journeys of [Discovering the World](expeditions.md).

## Adding a flight or an airship

1. Add it to [zeppelins.txt](../data/zeppelins.txt), whose first lines explain the format, and places of the history globe to [zeppelin-places.txt](../data/zeppelin-places.txt). An airship also needs its model in [airships.js](../src/airships.js) under the same id.
2. Run `python3 scripts/zeppelins.py`, then `python3 scripts/campaigns.py`. A new campaign of the history globe stands in `CAMPAIGNS` of zeppelins.py.
3. Events go to [chronology-zeppelins.txt](../data/chronology-zeppelins.txt). Then run `python3 scripts/history.py`.
4. `node scripts/airship-pictures.mjs` draws the pictures of the gallery. Each flight needs its tile in `public/start/flyovers` and its line in [startFlights.js](../src/startFlights.js).

The course and speed of a flight are made in [flight.js](../src/zeppelins/flight.js), the ground in [ground.js](../src/zeppelins/ground.js), the cameras in [scene.js](../src/zeppelins/scene.js). Heights and bearings are worked out and softened before a flight begins, with [steady.js](../src/steady.js), which the aircraft on the maps and in the sea battles use as well.

## Sources

- Harry Vissering, [Zeppelin. The Story of a Great Achievement](https://www.gutenberg.org/ebooks/32570), 1922, public domain: early ships, DELAG, L 59, and photographs.
- [Library of Congress](https://www.loc.gov/pictures/), collections Bain, National Photo Company, Harris & Ewing, Horydczak and Matson: photographs without known restrictions.
- [Airships.net](https://www.airships.net/): measures, dates and the flights of 1924 to 1939.
- Ian Castle, [Zeppelin raids](https://www.iancastlezeppelin.co.uk/): courses and times of the raids on Britain.
- Every ship, flight, person, place and event names its own source.

## Limits

- Places, days and times come from the sources. Between them the way is drawn by hand. Reports of the raids often contradict each other, and the crews did not always know where they were.
- Ships, their height and the mountains are drawn much larger than they were. Clouds and the finest grain of the ground are made up.
- Day and night follow the time of the place. On journeys of several weeks it stays day.
- The models follow published measures and photographs but are simple. The ships of 1936 to 1940 carried swastikas on their fins. The models leave them out, and the texts say so.
- What lit the gas of the Hindenburg is not proved.
