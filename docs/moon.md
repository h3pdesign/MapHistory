# The Moon and early space flight

The [section on the Moon](https://h3pdesign.github.io/MapHistory/#moon) shows 54 flights between 1957 and 2026: every landing with people and every soft landing of a machine, some failed ones, the first satellites, Vostok 1 and the Mercury flights. It has a globe of the Moon, the landing sites from close up, all journeys at once, and each flight in 3D.

Links: `#moon?mission=apollo11` for one flight, `&fly` starts it, `#moon?view=earth` or `view=journey` for the other globes, `&list=people`, `early`, `now` or `all` for a part of the list.

In the history globe the region “Moon missions and first satellites” (letter `ŏ`) shows the launch sites, the ground below the first flights around the Earth and the landings on the Earth. The switch “Moon with flights” under Layers puts the Moon beside the globe for any years from 1959. In this region it is on from the start.

## Close up

- `public/moon/tiles` holds the Moon in squares: `a`, four times as fine as `moon.webp`, for the whole globe, and `b`, sixteen times as fine, around the landing places. [squares.js](../src/moon/squares.js) loads what the view needs.
- The Earth is drawn with the relief, land cover and coasts of the history globe ([earthLook.js](../src/moon/earthLook.js)). While a launch site is looked at from near, everything on the Earth that does not belong to it is hidden.
- The rockets stand in [rocketForms.js](../src/moon/rocketForms.js), spacecraft, landers, rovers, the astronaut and what was left behind in [craftForms.js](../src/moon/craftForms.js), both made from the solids in [shapes.js](../src/moon/shapes.js) with a colour at every corner, so one named part is one mesh with one material. What stands inside `fine(() => …)` is left out of the light models for the globe with all flights at once (`spacecraft(id, false)`). Each shape is built once and shared. After a change run `node scripts/model-pictures.mjs rocket-<id>` or `craft-<id>`.
- `standing()` in [craft.js](../src/moon/craft.js) builds what stands at a landing place, `launchPad()` in [pads.js](../src/moon/pads.js) the pad of a rocket. [base.js](../src/moon/base.js) puts the buildings, tanks, towers and roads around it, from `public/moon/starts/<region>.json`, and the smoke of the start. Enlarged from afar, all have their true size from near. How much is enlarged follows the zoom: `small` in `gather()` for the globe, `fit()` for landing places and flights.
- `steady()` in [flight.js](../src/moon/flight.js) rounds off the way of the camera and craft over the borders of the parts of a flight.
- The Apple TV app uses the same scene with `fine: false`: it draws the globes itself and takes the detailed Earth from its history globe (`TV/Moon.metal`, `world` in `TV/Zeppelin.metal`).

- [startGround.js](../src/moon/startGround.js) draws the ground around a launch pad from pictures that lie in each other, each about five times as sharp as the one around it: `public/moon/starts/<region>-far` 1,600 km across, `-mid` 320 km, `-wide` 60 km, `<pad>` 8 km and, in Florida, `<pad>-close` 1.4 km with 1 m a pixel. Each fades into the next at its edge. Beside each lies `<name>-kind` (red built-up land, green water, blue trees and shrubs), from which come waves, lights and plants. The `.bin` files hold the heights at Xichang and Tanegashima. A flight loads the pictures of its own pad only, and at most two launch sites stay in memory.
- The Sun stands where it stood at the time of the launch ([sunlight.js](../src/moon/sunlight.js)), so some flights start at night, with lit towers, lamps along the roads and the lights of the towns. Tower and rocket throw shadows at the start. In standing views and the overview it is always day (`truth` in [scene.js](../src/moon/scene.js)).
- In flights and near the ground the Earth has the colours of a photograph, air and clouds; in the overview it stays a map. `sight` in [scene.js](../src/moon/scene.js) sets this, the shaders are in earthLook.js. The air is worked out in one step for each pixel, without a loop.

## Adding a mission

1. Add it to [moon.txt](../data/moon.txt), whose first lines explain the format. Rockets are modelled in [rocketForms.js](../src/moon/rocketForms.js), spacecraft in [craftForms.js](../src/moon/craftForms.js), the way of a flight is made in [flight.js](../src/moon/flight.js).
2. Run `python3 scripts/moon.py`. It writes `public/moon/missions.json`, and [chronology-moon.txt](../data/chronology-moon.txt) and [history-places-moon.txt](../data/history-places-moon.txt) with the events. Then run `python3 scripts/history.py`.
3. A landing needs its ground: `python3 scripts/moon.py pictures <folder> <id>`. For the squares around it run the same with `tiles` in place of the id. A new launch pad needs `python3 scripts/launchground.py <folder> <pad>` for its ground (first lines of the script say what it needs; without names it makes all pictures), `python3 scripts/launchsites.py` for the buildings around it, and a new rocket its pad in `pads.js`. A photograph comes with `python3 scripts/moon.py photos`.

## Sources

The pictures and heights of the Moon are in the public domain.

- Picture of the Moon and of the landing sites: Lunar Reconnaissance Orbiter, wide angle camera mosaic, 100 m a pixel, NASA / GSFC / Arizona State University, from [USGS Astrogeology](https://astrogeology.usgs.gov/search/map/moon_lro_lroc_wac_global_morphology_mosaic_100m). `wac8k.npy` is the same picture, reduced to 16,384 by 4,096 points or less. Near the poles the brightness comes from the heights instead.
- Heights: [LOLA global elevation model, 118 m](https://astrogeology.usgs.gov/search/map/moon_lro_lola_dem_118m), NASA / GSFC, `ldem.tif`.
- Valley of Apollo 17: picture (`a17o.tif`), heights (`a17d.tif`) and surveyed drives (`a17x/`) by Haase and others, [Mapping the Apollo 17 Astronauts’ Positions Based on LROC Data and Apollo Surface Photography](https://doi.org/10.1029/2018EA000408), 2019, from the archive of the Planetary Data System.
- Landing sites of Apollo 11 to 16: heights every 2 m (`NAC_DTM_APOLLO11.TIF` and so on) and pictures of 50 cm a pixel (`…_50CM.IMG`, listed in `SHARP` in [moon.py](../scripts/moon.py)) from the orbiter's narrow angle camera, NASA / GSFC / Arizona State University, from the [Planetary Data System](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11). Around them the 60 km mosaics of [NASA's Moon Trek](https://trek.nasa.gov/moon/), which the script loads itself. `python3 scripts/moon.py pictures <folder> near` makes the close views, `… apollo11` the wide one.
- Landing sites of machines: `python3 scripts/moon.py sharp <id>` makes a picture of 1.6 m a pixel and heights every 16 m from the elevation models of the same camera (`ALONE` in moon.py names the files), about 1.4 km across. Toward its edge it turns into the wide picture.
- The real craft, its shadow and the parked rovers are taken out of the close pictures and heights, because the 3D models stand there. Contrast is raised.
- Ground around the launch sites: cloudless picture of 2021 and land cover, 10 m a pixel, © [ESA WorldCover](https://registry.opendata.aws/esa-worldcover-vito/) project, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium, CC BY 4.0. Colours are changed.
- Fine ground around the pads in Florida: [NOAA Emergency Response Imagery](https://registry.opendata.aws/noaa-eri/) of 2019, 2022 and 2024, public. The photographs are changed: they carry the colours of the satellite. NOAA does not endorse this use.
- Heights at Xichang and Tanegashima: [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/), © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under Copernicus by the European Union and ESA, all rights reserved.
- Lights of towns seen from high up: brightness measured by the VIIRS instruments in 2022, Annual VNL V2.2 of the [Earth Observation Group](https://eogdata.mines.edu/products/vnl/), Payne Institute for Public Policy, Colorado School of Mines (Elvidge and others 2021), from the [series by T. Hengl](https://doi.org/10.5281/zenodo.17294744), CC BY 4.0, reduced and with a changed scale. `python3 scripts/moon.py lights <file>` makes `lights.webp`. Close to a launch pad the lights follow the built-up land of ESA WorldCover.
- Buildings, tanks, towers, roads and railways at the launch sites: [Overture Maps](https://overturemaps.org/), release 2026-12-16, with data of [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, Open Database License. [launchsites.py](../scripts/launchsites.py) loads and reduces them.
- Clouds: [NOAA GMGSI](https://registry.opendata.aws/noaa-gmgsi/), infrared picture of all weather satellites, 16 July 2024, 14 UTC, public domain. `python3 scripts/moon.py clouds` makes `clouds.webp`.
- Landing sites: coordinates measured on pictures of the Lunar Reconnaissance Orbiter, see the source of each flight.
- Photographs: [NASA Image and Video Library](https://images.nasa.gov/).
- Each flight names its source, mostly NASA.

## Limits

- Both globes have their true sizes in the flights. The way between them is about seven times too short, and rockets, craft and heights are enlarged, except close to the ground. Courses are simplified drawings.
- The drives of Apollo 17 follow the survey. The walks of Apollo 12 and 14 follow the footpaths on the pictures where these show. The other ways of Apollo 11 to 16 join the known stations and are drawn by hand in between. All ways but those of Apollo 17 are dashed.
- At the landing sites of Apollo 11 to 17 the ground is as sharp as 60 cm to 1 m a pixel around the craft, 2 to 6 m along the ways and 20 m farther out. At 16 landing sites of machines it is 1.6 m close to the craft. At the others, among them Luna 9, 13 and 17 and Surveyor 1, 5 and 6, and the two landers of Intuitive Machines, it is 100 m. Finer grain and small craters close up are made up.
- Luna 9, Luna 13 and some crash sites are known to a few kilometres only.
- The models of rockets and craft follow published sizes and photographs. Fittings such as tunnels, hatches, tanks, thrusters and lettering are placed by general knowledge, not after drawings, and Soviet and Chinese ones are less certain. Creases of the foil are made up.
- At places of impact the crater and the pieces are made up; only the place is known. Flag and astronaut beside the lunar modules stand roughly where the photographs show them. Landers all face south, so that they catch the light.
- Launch pads are simple forms after photographs. Buildings and roads around them are today's, many heights are estimated from the ground plan, and what was torn down is missing. The pictures show the ground of 2019 to 2024, not that of the launch year. It is flat except at Xichang and Tanegashima. Outside Florida it is 10 m a pixel; finer grain, waves, single plants and lamps are made up. Shadows inside the photographs do not follow the hour of the launch.
- The clouds are those of one hour in 2024, for every flight, and always the same. The air is a simplified calculation, and the clouds above a launch pad are made up. Lights of towns are those of 2022, and close to a launch pad they follow built-up land, so early flights show too many. Where the hour of a flight is not known, the Sun stands as in the late morning.
- The ground below a flight around the Earth is worked out in [track.js](../src/moon/track.js) from height and tilt of the orbit. Long flights show their first three turns.
- The short texts were written from general knowledge and point to a source for further reading. Times are in UTC.
