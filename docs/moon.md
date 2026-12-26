# The Moon and early space flight

The [section on the Moon](https://h3pdesign.github.io/MapHistory/#moon) shows 54 flights between 1957 and 2026: every landing with people and every soft landing of a machine, some failed ones, the first satellites, Vostok 1 and the Mercury flights. It has a globe of the Moon, the landing sites from close up, all journeys at once, and each flight in 3D.

Links: `#moon?mission=apollo11` for one flight, `&fly` starts it, `#moon?view=earth` or `view=journey` for the other globes, `&list=people`, `early`, `now` or `all` for a part of the list.

In the history globe the region “Moon missions and first satellites” (letter `ŏ`) shows the launch sites, the ground below the first flights around the Earth and the landings on the Earth. The switch “Moon with flights” under Layers puts the Moon beside the globe for any years from 1959. In this region it is on from the start.

## Adding a mission

1. Add it to [moon.txt](../data/moon.txt), whose first lines explain the format. Rockets and spacecraft are modelled in [craft.js](../src/moon/craft.js), the way of a flight is made in [flight.js](../src/moon/flight.js).
2. Run `python3 scripts/moon.py`. It writes `public/moon/missions.json`, and [chronology-moon.txt](../data/chronology-moon.txt) and [history-places-moon.txt](../data/history-places-moon.txt) with the events. Then run `python3 scripts/history.py`.
3. A landing needs its ground: `python3 scripts/moon.py pictures <folder> <id>`. A photograph comes with `python3 scripts/moon.py photos`.

## Sources

All pictures and heights are in the public domain.

- Picture of the Moon and of the landing sites: Lunar Reconnaissance Orbiter, wide angle camera mosaic, 100 m a pixel, NASA / GSFC / Arizona State University, from [USGS Astrogeology](https://astrogeology.usgs.gov/search/map/moon_lro_lroc_wac_global_morphology_mosaic_100m). `wac8k.npy` is the same picture, reduced to 16,384 by 4,096 points or less. Near the poles the brightness comes from the heights instead.
- Heights: [LOLA global elevation model, 118 m](https://astrogeology.usgs.gov/search/map/moon_lro_lola_dem_118m), NASA / GSFC, `ldem.tif`.
- Valley of Apollo 17: picture (`a17o.tif`), heights (`a17d.tif`) and surveyed drives (`a17x/`) by Haase and others, [Mapping the Apollo 17 Astronauts’ Positions Based on LROC Data and Apollo Surface Photography](https://doi.org/10.1029/2018EA000408), 2019, from the archive of the Planetary Data System.
- Landing sites: coordinates measured on pictures of the Lunar Reconnaissance Orbiter, see the source of each flight.
- Photographs: [NASA Image and Video Library](https://images.nasa.gov/).
- Each flight names its source, mostly NASA.

## Limits

- Both globes have their true sizes in the flights. The way between them is about seven times too short, and rockets, craft and heights are enlarged. Courses are simplified drawings.
- The drives of Apollo 17 follow the survey. The ways of Apollo 11 to 16 join the known stations and are drawn by hand in between, so they are dashed.
- Outside the valley of Apollo 17 the ground is not sharper than 100 m a pixel. The finest grain close up is made up, as are the clouds of the Earth.
- Luna 9, Luna 13 and some crash sites are known to a few kilometres only.
- The models of rockets and craft follow published sizes and photographs, but are simple. Soviet and Chinese ones are less certain in their details.
- The ground below a flight around the Earth is worked out in [track.js](../src/moon/track.js) from height and tilt of the orbit. Long flights show their first three turns.
- The short texts were written from general knowledge and point to a source for further reading. Times are in UTC.
