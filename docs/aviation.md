# Early aviation

The region “Early aviation” (letter `ă`) of the [history globe](https://h3pdesign.github.io/MapHistory/#history?area=ă) tells how people learned to fly, who built the first working aircraft, and how the airlines spread until September 1939. It shows 71 places (flying fields, airports, harbours of flying boats, works), the flights of the pioneers and the lines of the airlines, with events and chapters.

Its overview has 36 aircraft as models to turn, 31 pages on pioneers and their record flights, and 35 makers and airlines.

Links: `#history?area=ă&aviation=aircraft`, `pioneers`, `airlines` or `makers` for a list, `&aviation=dc3`, `&aviation=lindbergh` or `&aviation=klm` for one page. The ids stand in [aviationData.js](../src/aviationData.js).

## Changing it

1. Texts and figures of aircraft, pioneers, makers and airlines: [aviationData.js](../src/aviationData.js). An aircraft also needs its shape in [earlyPlaneForms.js](../src/earlyPlaneForms.js) under the same id. What only it has, such as its engine, controls, tanks and seams, stands in [earlyPlaneDetails.js](../src/earlyPlaneDetails.js), built from the shared parts of [earlyPlaneParts.js](../src/earlyPlaneParts.js) (cylinders in line, in a V or in a star, airscrews, spoked wheels, cockpits, people, radiators, doors, panes, ailerons). `node scripts/early-plane-pictures.mjs id` draws its picture, with `cover` the one of the start page. The Spirit of St. Louis has its parts in [spiritParts.js](../src/spiritParts.js), such as its engine and lettering.
2. Places: [aviation-places.txt](../data/aviation-places.txt), then `python3 -I scripts/aviation.py`.
3. Flights and lines: [campaigns/aviation.txt](../data/campaigns/aviation.txt), then `python3 scripts/campaigns.py`.
4. Events: [chronology-aviation.txt](../data/chronology-aviation.txt) and [history-places-aviation.txt](../data/history-places-aviation.txt), then `python3 scripts/history.py` and `python3 scripts/introductions.py`. Events of other files, such as the first flight of the Wrights or the founding of KLM, carry the mark `ă` there.

The flights of Lindbergh, Alcock and Brown, Kingsford Smith, Amy Johnson, Elly Beinhorn and Amelia Earhart are journeys of [Discovering the World](expeditions.md) with all their stops. The pages of the pioneers lead there.

## Sources

Every place, event, aircraft, maker and airline names its own source. The main ones are:

- [Smithsonian National Air and Space Museum](https://airandspace.si.edu/), [RAF Museum](https://www.rafmuseum.org.uk/research/research-enquiries/history-of-aviation-timeline/) and the [Centennial of Flight](https://www.centennialofflight.net/) essays: first flights, days and the airlines of each country.
- [Lufthansa Group](https://www.lufthansagroup.com/en/chronicle), [Air France](https://corporate.airfrance.com/en/beginnings-1909-1932), [Boeing](https://www.boeing.com/resources/boeingdotcom/history/pdf/Boeing-Chronology.pdf), [Pan Am Historical Foundation](https://www.panam.org/about-pahf/paa-a-brief-history) and [Fokker History](https://www.fokker-history.com/en-gb/fokker-geografie): companies.
- [Wonders of World Aviation](https://www.wondersofworldaviation.com/imperial-airways.html) and the [New Zealand Stamp Society of Great Britain](https://www.nzsgb.org.uk/air-external-eastern-easternroute/): stops of Imperial Airways.
- [All-Aero](https://all-aero.com/), [This Day in Aviation](https://www.thisdayinaviation.com/) and museum pages: measures and engines.

## Limits

- Record flights over the poles by Byrd, Wilkins or Ellsworth stand in the maps of the Arctic and Antarctica. Many others, such as Corrigan’s “wrong way” to Ireland in 1938 or the first flight across the United States without a stop in 1923, are not told.
- Some facts about the lives of the pioneers, such as years of birth and death, are general knowledge and not in the linked sources.
- Lines join their stops. The way in between is approximate, and stops changed from year to year. The stops of Imperial Airways follow lists of its route. Those of other airlines are the usual ones of the time and were not all checked against a timetable.
- Dates of companies describe their own beginnings, which each company counts in its own way.
- The Westfalen, the ship in mid-ocean that lifted the mail aircraft of Luft Hansa, stands at an assumed place.
- The airliners from 1930 on have fine models in `src/planes`, see [Aircraft and airships](ships.md#aircraft-and-airships). The next two points are about the others.
- Engines, cockpits, fittings and the people in the 24 aircraft up to 1929, apart from the Spirit of St. Louis, follow general knowledge of each type, not drawings, and their places were set by eye. All parts of one material are one mesh and each airscrew is one more, so that a model needs 20 to 35 drawing steps and, apart from the Do X and the Spirit of St. Louis, fewer than 80,000 triangles.
- The shapes of the models are simplified. Length and span follow the sources. Where the page names none, as for the Dornier Wal, the Benoist and the 14-bis, they were estimated, as were all other measures, from drawings and photographs by eye. Registration letters show a typical aircraft and were not all checked.
- The Spirit of St. Louis is measured from a [drawing on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ryan_NYP.svg) and from photographs of 1927 and of the museum in Washington. It is shown as on the flight to Paris, without the flags painted on its cowling later. The place of the ailerons and small fittings are estimated by eye.
- The swastikas that German aircraft carried from 1935 are left out on purpose.
- Speeds of different aircraft cannot be compared exactly: some sources give top speed, others cruising speed.
