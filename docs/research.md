# Research

## Research view

[Open the research view](https://orbiseum.com/#research) for a neutral thematic map of dated sites between 4000 and 1701 BCE. It has a coordinate frame, scale, 100-year slices, a site table and a 3D terrain. The rest of Orbiseum keeps its look. Export a figure as SVG or 300 dpi PNG with its legend, overview map, time chart, sources and settings, or the filtered sites as CSV.

It opens on Zealand. The seven study regions are Zealand, Altmark, Wessex, Orkney, Falbygden, the western German corridor and Rügen. **Map colours** recolours the elevation tints and is shared with the battles; the original colours, slightly darkened, are the default. The Danish register records for Aarhus and Bryrup remain available. The regions come from [regions.gpkg](../public/research/regions.gpkg), an OGC GeoPackage with linked tables for regions, sources, sites, contexts, radiocarbon dates and artefacts. Open it in QGIS or load it into PostGIS with `ogr2ogr`. [research.py](../scripts/research.py) rebuilds the database, the browser index and the terrain grids from ArchaeoScape region folders and leaves out restricted sources. With `--add` it adds a region to the existing files. [rugen_catalogue.py](../scripts/rugen_catalogue.py) prepares the Rügen folder from public sources.

Map and 3D terrain share one shaded relief, drawn for each screen pixel, so both stay sharp when you zoom in or export. The view opens with a small overview grid and then loads the detailed one, `public/research/<ID>-detail.tif`. Its cells measure 30 to 42 m, or 89 m for the western German corridor. [research_terrain.py](../scripts/research_terrain.py) builds these files from the public Copernicus tiles. Contour lines get closer as you zoom into the map. The vertical exaggeration starts at a value that suits the region and is printed below the terrain.

- Radiocarbon dates: [p3k14c](https://github.com/people3k/p3k14c), Bird et al. 2022, CC0, and [XRONOS](https://xronos.ch), Roe et al. 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Rügen: types and dates of the megalithic tombs from [Laabs and Wunderlich 2025](https://doi.org/10.5281/zenodo.11357874), CC BY 4.0. Seal bones are listed but not used for dating, because the marine reservoir effect makes them too old.
- Falbygden: monuments and stray finds of the Swedish National Heritage Board, prepared by [Bilotti 2024](https://zenodo.org/records/14178353), CC0.
- Wessex: [National Heritage List for England](https://historicengland.org.uk/listing/the-list/data-downloads/), © Historic England 2026. Contains Ordnance Survey data © Crown copyright and database right 2026. [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- Megalithic monuments: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [The Megalith Highway](https://github.com/Tristan-Hotham/megalith-highway). These records and databases derived from them are under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Terrain, lakes and rivers: Copernicus DEM GLO-30 and its water body mask, resampled. Overview map: Natural Earth.

Most monuments carry a typological frame set by hand, and many positions are approximate. Do not read densities as past settlement.

Add `?region=` and `ALT`, `SJA`, `WES`, `ORK`, `FAL`, `WDE`, `RUG`, `aarhus` or `bryrup` to `#research` to link to a region.

**Open data** reads files locally and uploads nothing:

- An [ArchaeoScape](../src/researchData.js) catalogue. Select `sources.csv` and `sites.csv` together, with `contexts.csv`, `c14.csv`, `relationships.csv` and a terrain GeoTIFF if available. Site coordinates may use EPSG 4326, 4258, 3857, 27700, 3006, WGS 84 UTM or ETRS89 UTM. The terrain must meet the requirements under [Bring your own data](regional-maps.md#bring-your-own-data).
- A finished ArchaeoScape atlas (`index.html`) with its networks, least-cost paths, water levels and test results.

For a catalogue, the outline of a symbol shows how the site is dated: black for radiocarbon, broken for a typological frame that is assumed and not measured. The chart separates both. A dotted ring marks locations known only to 5 km or worse. Records whose source has a restricted `access_class` stay hidden until you switch them on, and figures and file names then say so.

Files marked as synthetic are refused. A record counts if at least half of its dating interval lies in the period and the interval does not exceed the selected limit. The aoristic weight is the share of that interval within a slice. It assumes that every year is equally likely and is not a probability of use. Density also reflects survey intensity and preservation. Keep protected coordinates out of this repository, since the website is public.

## Heat map of Danish sites

[Open the heat map](https://orbiseum.com/#heritage) for every cultural record of the Danish national register of finds and monuments. From afar the colour shows how many different locations lie within 10 km. Closer up each record is a dot. Tap it for its finds and dates, its page in the register and its place on Google Maps. A tap on the map from afar gives the number around that point. **Period** and **Kind of site** filter both, and the scale follows. The address keeps the place and the filters, so a view can be shared.

- Source: [Fund og Fortidsminder](https://kulturarv.slks.dk/data), Slots- og Kulturstyrelsen, licence of its text and positions not yet confirmed (see the agency's [rights page](https://slks.dk/omraader/kulturarv/databaserne/rettigheder-til-data/)); h3p decided on 28 December 2026 to publish it with credit and a link to each record. Photographs and documents of the register have other terms and are not used. Positions are those that the agency publishes.
- [heritage.py](../scripts/heritage.py) turns the agency's GeoPackage into `public/heritage/denmark.json`. To update it, download and unpack the file and run `python3 scripts/heritage.py ff.gpkg`. It needs only Python. Administrative and non-cultural records are left out.
- [heritageData.js](../src/heritageData.js) reads, filters and counts, [heritageDots.js](../src/heritageDots.js) draws the dots on the graphics card, and [heritageTypes.js](../src/heritageTypes.js) holds the English and German names of the kinds of finds. Others keep their Danish name.
- The count adds up cells of 1 km, so it may differ slightly from an exact circle. Records at the same position count once.

Density also reflects where museums searched, where people built and where ploughing spared the monuments. Do not read it as past population.

## Research questions

[Open the research questions](https://orbiseum.com/#questions) for eleven tests on how social hierarchy became established in the Neolithic, in German and English. Each question shows its expectation, an alternative explanation, the figure, the finding and its limits. The folder [forschungsfragen](../forschungsfragen/README.md) holds the rules, data, scripts and results. Rebuild with `python3 forschungsfragen/auswerten.py` (NumPy, pandas, SciPy), then `node forschungsfragen/bericht.js`. Texts live in `forschungsfragen/fragen.json` and take their numbers from the results.
