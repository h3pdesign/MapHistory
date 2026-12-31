# Regional maps

**Contents:** [Explore the maps](#explore-the-maps) · [Archaeological records](#archaeological-records) · [Rebuild the database](#rebuild-the-database) · [Bring your own data](#bring-your-own-data) · [Export and interoperability](#export-and-interoperability) · [Implementation and research](#implementation-and-research) · [Data and limitations](#data-and-limitations) · [Landscapes in America and France](#landscapes-in-america-and-france) · [Landscapes in Egypt and Germany, Humboldt's places and excavations](#landscapes-in-egypt-and-germany-humboldts-places-and-excavations)

## Explore the maps

1. Scroll up or down to zoom. Hold **Shift** and scroll to rotate the 3D terrain or globe. Drag to move any map or terrain. In 3D, right-drag or choose **Orbit** to turn and tilt. On a trackpad, swipe sideways to turn or pinch to zoom. Safari also supports twisting to rotate. On touchscreens, pinch or turn with two fingers. The compass faces north when clicked. **2D** flattens the mesh and keeps the shading controls available.
2. Use **Layers** to fade the map, show hillshading or contours and set vertical exaggeration. The regional default is 12× to make low relief visible. Select 1× for natural proportions. The scale bar refers to a horizontal screen line. Coordinates and elevation follow the pointer, defaulting to the centre of the dataset.
3. The panel begins with the landscape. Click it, or its name in the header, to choose from all landscapes and maps, with search and filters by kind of landscape, period and maker. The row of small maps below switches between the sheets of the landscape, from the oldest to today. Aarhus Region covers circa 1900, 1922 and 1962. Use **Inspect current map** to view the sheet separately. Scroll or pinch to zoom, drag to pan, double-click or double-tap to toggle detail, and use **Fit map** to reset. **Find regional sheets** opens references for the Danish [1:20,000 surveys](https://datafordeler.dk/dataoversigt/historiske-kort-og-data/lave-maalebordsblade-wms/) and [1:25,000 editions](https://datafordeler.dk/dataoversigt/historiske-kort-og-data/danmarks-topografiske-kortvaerk-historisk-wms/). These external series are available for research and are not bundled. Aarhus City Centre covers 1670, 1796, 1858, 1873, circa 1900 and 1915. Outside a partial sheet the terrain remains visible.
4. **Compare** lays a line over the view, with the chosen sheet on its left and today or another sheet on its right. Drag it, or use the arrow keys. **Through the years** fades from the oldest sheet to today. **Museum of old maps**, at the foot of the list of maps, hangs every sheet in the halls of a museum, one hall for each landscape, century or maker. The panel tells a little about each sheet and has buttons that fly to sights. **Terrain** and **3D models** unfold at the bottom.
5. Choose **Measure** and click two points for horizontal great-circle distance. Click A or B to clear. Choose **Pin** and click a point, then click the label to rename or delete it.

On the start page the card of the museum shows the Grand Canyon sheet of 1886 as a turning model, with heights enlarged 1.7 times ([startMapModel.js](../src/startMapModel.js)). `node scripts/start-map-model.mjs` writes its heights and its picture again.

Links can open all of this: `#maps?region=helens&map=1958&compare=today`, `#maps?region=canyon&play` and `#maps?all`. `compare` also takes the name of a sheet, such as `1983`.

## Archaeological records

Turn on **Archaeology** to display sites. Use **Site legend** on the map to toggle categories, or select **None** and check only the categories you want. Click **Archaeology** to browse records, search by name or number, and filter by period. Zoom in to separate clusters. Symbol and fill identify the first matching category. The outer ring identifies the period across all finds at the site. A dark numbered circle groups multiple categories. Record details list all distinct feature and date combinations.

The [GeoPackage](../public/archaeology.gpkg) contains 4,194 location records, 5,635 associated entries and 11,467 event records in the 20 December 2026 snapshot. Open it in QGIS, or use SQLite and join `sites.key` to `finds.site_key` and `events.site_key`. The app uses a compact index generated from the same records. Source identifiers refer to records, so several records can describe one site or a group of monuments.

| Map extent | Records | Default view |
| --- | ---: | ---: |
| Aarhus region including city | 2,284 | 2,117 |
| Bryrup | 1,781 | 1,728 |
| Rügen and adjacent coasts | 129 | 129 |

Denmark uses the public [Fund og Fortidsminder GeoPackage](https://kulturarv.slks.dk/data) from Slots- og Kulturstyrelsen (the agency's [rights page](https://slks.dk/omraader/kulturarv/databaserne/rettigheder-til-data/) names no licence for the register data itself; shown with credit and links to the records). Inclusion is based on the register point inside the map extent. Lines and polygons share locality records. The 321 city-centre records form a subset of Aarhus. The default omits 220 administrative or non-cultural records across Denmark's two extents. No personal notes, images or private records are included.

The [SLKS dating scheme](https://slks.dk/fileadmin/user_upload/0_SLKS/Fotos/Fortidsminder_Diger/Arkaeologi_land/Fund_og_Fortidsminder/Datering.pdf) supplies the Danish periods. Date filters match a recorded find contained within a period. Broad or multiple dates retain their own ring. A site with several finds may match more than one filter. Date ranges include the register's original broad limits.

Rügen is a partial inventory of public [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and [Wikidata](https://www.wikidata.org/) records. OpenStreetMap data and its derived database are provided under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), Wikidata under CC0. Shared Wikidata IDs and selected named matches suppress duplicate Wikidata entries. Distinct mapped features and groups retain their IDs. German periods are supplied only for selected named sites from the [Rügen heritage guide](https://lpv-ruegen.de/Konzept/Themenwege/Tafeln/Tafel_Heilige_Staetten_deutsch.pdf). Other records are undated. Locations are approximate and inclusion gives no permission to enter or disturb a site.

### Rebuild the database

With Python and GDAL bindings installed, run `python3 scripts/sites.py INPUT_DIR YYYY-MM-DD` using the Wikidata retrieval date. The input folder must contain the agency's unpacked `ff.gpkg`, the JSON result of [the Wikidata query](../scripts/rugen.rq) as `wd.json` and an OSM Overpass JSON response named `rugen.json` from [the regional query](../scripts/rugen.overpass). Data snapshots change. Check the counts and sources before republishing.

## Bring your own data

- **Terrain** accepts a north-up single-band elevation GeoTIFF in metres with horizontal EPSG 4326, 4258, 3857, WGS 84 UTM or ETRS89 UTM. The loader assumes metre heights with no scale or offset. Extract a local region in GIS software first. Files are limited to 150 MB and DEMs to 32 million input cells. The working grid has at most 1,200 samples on its longer axis. Projected data uses nearest-neighbour sampling into a WGS 84 rectangle. NoData stays missing. The display smooths the grid and approximates horizontal distances at the middle latitude. Avoid global extents, poles and antimeridian crossings.
- **Historic map** accepts JPG, PNG or WebP. Enter its west, south, east and north edges in WGS 84 and optionally rotate clockwise about its centre. Reopen the map picker to adjust alignment. Images are clipped to the working region and scaled to a maximum side of 3,072 pixels. For distorted scans use [QGIS Georeferencer](https://docs.qgis.org/latest/en/docs/user_manual/working_with_raster/georeferencer.html) or [Allmaps](https://github.com/allmaps/allmaps) to warp against distributed ground control points before importing. Validate against independent landmarks.
- **3D model** accepts self-contained GLB or glTF, OBJ geometry, STL and triangular PLY meshes. Use uncompressed assets with embedded textures. External sidecars, point clouds and geospatial model metadata are unsupported. The initial longest side is 15% of the region span. Set the actual size in metres, Y or Z up and rotation under model settings. Choose **Place on terrain** and click to anchor the base. Terrain exaggeration moves the base but preserves model proportions. Models are hidden in 2D.

## Export and interoperability

| Output | Contents |
| --- | --- |
| Elevation GeoTIFF | WGS 84 Float32 working grid in metres before display smoothing or exaggeration |
| Historic map GeoTIFF | WGS 84 RGB of the fitted overlay, with transparency flattened onto white |
| GeoJSON | WGS 84 region boundary, named pins with elevation and completed measurement with distance |
| KML | Simple geometry for [Google My Maps import](https://support.google.com/mymaps/answer/3024836?hl=en). Create a map and use **Add layer → Import** |
| KMZ | Historic image with transparency and a [KML ground overlay](https://developers.google.com/kml/documentation/kmzarchives) for Google Earth. Earth supplies the terrain |

My Maps [does not support raster ground overlays](https://support.google.com/maps/thread/149039593/kml-file-working-perfectly-in-googl-earth-but-google-maps-my-maps-can-t-load-it?hl=en). These outputs exclude the 3D models and camera state.

## Implementation and research

- [Three-Geo](https://github.com/w3reality/three-geo) and [DEM-3D](https://github.com/MarcoJ03rgensen/DEM-3D) demonstrate textured terrain and local DEM viewing. A regular Three.js grid makes it possible to use the same UVs for the scan, picking and export. OrbitControls, a fixed orthographic scale, [on-demand rendering](https://threejs.org/manual/en/rendering-on-demand.html) and lazy loading of model parsers suit a local scene. Pointer rays traverse grid cells and test the same triangles that are drawn.
- [MapLibre's terrain example](https://github.com/maplibre/maplibre-gl-js/blob/main/test/examples/3d-terrain.html) is a useful reference for continuous tiled coverage. [MARTINI](https://github.com/mapbox/martini) offers adaptive triangulation for larger height fields. At this scale a bounded grid avoids tile infrastructure and simplifies alignment. For much larger areas use tiled levels of detail, overviews and worker decoding.
- [GeoTIFF.js](https://geotiffjs.github.io/geotiff.js/) handles raster I/O and Proj4js handles supported projected coordinates. [GDAL geotransforms](https://gdal.org/en/stable/tutorials/geotransforms_tut.html) define the pixel-edge convention. Input point samples receive a half-cell correction. Exports use pixel areas.

## Data and limitations

- [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/), N56 E010, cropped and bilinearly resampled. This is a modern digital surface model including structures and trees. Sea-level cells receive a blue tint in the bundled views. Local height errors, modern harbour works and shoreline changes can all affect comparisons. The [Copernicus credit](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) for the adapted grids follows.

  produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

- [Aarhus Amt](https://commons.wikimedia.org/wiki/File:Aarhus_Amt.jpg), Frems Amtskort over Danmark, Generalstabens Topografiske Afdeling, circa 1900, public domain. The regional sheet uses an affine least-squares fit to 15 church locations from Danish Wikipedia. The roughly 122 m RMS residual describes the fit at those points. Independent positional accuracy is unknown. The inset provides the second city plan.
- [Aarhus Vandværk, 1922](https://aarhuswiki.dk/wiki/Fil:Generalstabens_Kaart_over_Danmark_Aarhus_og_Omegn_1875_1922_wiki.jpg), O. Jørgensen, *Aarhus Vandværk 1872–1922*. Mains and pressure zones superimposed on the 1875 General Staff survey. Cropped and georeferenced from AarhusWiki under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The affine fit to nine church locations has about 91 m RMS residual. The sheet covers 79% of the terrain.
- [Kort over Aarhus By og Skove, 1915](https://aarhuswiki.dk/wiki/Fil:Aarhus_bykort_1915.jpg), Aarhus nye Turistforening, via AarhusWiki. Rotated and cropped to the city centre using the two churches below.
- [Århus 1873](https://commons.wikimedia.org/wiki/File:Århus_1873.JPG), scan by Sten Porse from J. P. Trap, 1879. The cropped and georeferenced adaptation in `public/town.jpg` is distributed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Keep the credit and licence with derivative images.
- City sheets use a two-landmark similarity transform based on [Aarhus Cathedral](https://da.wikipedia.org/wiki/Aarhus_Domkirke) and [Vor Frue Kirke](https://da.wikipedia.org/wiki/Vor_Frue_Kirke_(Aarhus)). All city alignments are approximate. P.H. Resen’s [1670 illustrated view](https://commons.wikimedia.org/wiki/File:Aarhus,_1670.jpg) from *Atlas Danicus* is especially schematic. It and the [1796 plan](https://commons.wikimedia.org/wiki/File:Aarhus,_1796.jpg) reproduced in 1905 are public domain.
- Klimadatastyrelsen via historiskekort.dk, cropped and georeferenced under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Århus Bygrunde, 1858](https://commons.wikimedia.org/wiki/File:Århus_Bygrunde_%281858-1870%29.jpg) was surveyed by A. Hecht for Trap. This sheet covers part of the city view.

- Additional [US Army Map Service sheets](https://maps.lib.utexas.edu/maps/ams/northern_europe/) cover Aarhus (NO 32-12, printed 1962) and Bryrup (NO 32-11 and NN 32-2, printed 1958), aligned by the printed European Datum UTM grid. Bryrup also includes [Skanderborg Amt](https://commons.wikimedia.org/wiki/File:Skanderborg_Amt.jpg), circa 1900, fitted to eight church locations with roughly 320 m RMS residual.
- Rügen includes [Friedrich von Hagenow, 1829](https://commons.wikimedia.org/wiki/File:Special_Charte_der_Insel_Rügen_-_1829.png) and [Gustav Müller, 1890s–1900s](https://commons.wikimedia.org/wiki/File:Grosse_Karte_der_Insel_Rügen_-_bearbeitet_von_Gust._Müller..._-_btv1b532428551.jpg). These public-domain sheets were warped against coastal landmarks. Decorative elements and inset maps over water are separate from the main geography. Rügen elevation was resampled to roughly 50 m for interactive viewing. Additional Copernicus source tiles are N54 E013, N55 E009 and N56 E009.
- Modern overlays are 4,000-pixel lossless WebP maps rendered with MapLibre and [OpenFreeMap](https://openfreemap.org/), [© OpenMapTiles](https://openmaptiles.org/), data from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). They are snapshots, and exported historical rasters exclude them. For imported DEMs, an optional [terrestris WMS](https://terrestris.de/produkte/free-osm-wms/) request sends the bounds and image dimensions after confirmation. © OpenStreetMap contributors, © Natural Earth Data, © GEBCO Bathymetric Compilation Group 2019, © terrestris.

## Landscapes in America and France

Seven landscapes with 20 sheets, in `public/regional`, about 15 MB. `python3 scripts/regional_maps.py CACHE [REGION ...] [--only SHEET]` rebuilds them and names each source file. Names and years stand in `src/regions.js`, the texts in `src/regionStories.js`. Sheets load only when chosen.

| Landscape | Sheets |
| --- | --- |
| Grand Canyon | Kaibab 1886 (1:250,000), Bright Angel 1903 (1:48,000, a later printing) and 1962 (1:62,500) |
| Mount St. Helens | Mt St Helens 1919 (1:125,000), Mt St Helens 1958 with Spirit Lake 1957 (1:62,500), four sheets of 1983 and 1984 (1:24,000) |
| San Francisco | US Coast Survey 1859, San Francisco 1895 and 1915 (1:62,500) |
| New York | Montresor's plan, printed by Le Rouge in Paris in 1777; Brooklyn 1897 (1:62,500, only east of 74° W); Jersey City 1955 with Brooklyn 1956 (1:24,000) |
| Mont Blanc | État-major map (1:40,000), Carte de France of about 1950 (1:50,000) |
| Mont-Saint-Michel | Cassini, état-major map (1:40,000), Carte de France of about 1950 |
| Paris | Cassini in a state after 1790, état-major map of 1818–1824 (1:10,000), Carte de France of about 1950 |

- **US Geological Survey**, [Historical Topographic Map Collection](https://www.usgs.gov/programs/national-geospatial-program/historical-topographic-maps-preserving-past), public domain. Placed by the frame printed on each sheet.
- **Library of Congress, Geography and Map Division**: [Entrance to San Francisco Bay](https://www.loc.gov/item/2006635241/) and [Plan de New-York](https://www.loc.gov/item/gm71000988/). The chart is tied to Fort Point light and its printed net, because the longitudes of the time are off. The plan was warped to 13 churches, forts and crossroads. Leaving one out at a time, the others miss it by 35 to 464 m, most at Corlears Hook. Take it as a picture of the town and not as a measurement.
- **IGN**, [Géoplateforme](https://geoservices.ign.fr/), [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/): état-major maps and SCAN 50 Historique 1950. The service gives a span of years for the état-major map and no date for a single sheet.
- **Cassini**: the coloured copy of the Archives nationales, served by IGN. The Archives allow reuse with credit. The wording of the licence for this layer in IGN's catalogue could not be opened, so check it before using the sheets elsewhere.
- **Today**: Sentinel-2 pictures from the [open archive on AWS](https://registry.opendata.aws/sentinel-2-l2a-cogs/), at 10 m. Contains modified Copernicus Sentinel data 2023–2025. Taken on 24 September 2023 (canyon), 10 July 2024 (Mount St. Helens), 2 July 2024 (San Francisco), 22 August 2025 (New York), 26 September 2023 (Mont Blanc), 15 September 2023 (Mont-Saint-Michel) and 7 September 2023 (Paris).
- **Terrain** is Copernicus GLO-30 as above, so every old map lies on the ground of today. The summit drawn in 1919 on Mount St. Helens therefore hangs over the crater, and Manhattan has its skyscrapers in the relief.
- Dates of the 1902 survey of the canyon follow the [National Park Service](https://www.nps.gov/grca/). The history of Montresor's plan follows the description of a copy sold by Barry Lawrence Ruderman.

## Landscapes in Egypt and Germany, Humboldt's places and excavations

Thirteen landscapes with 18 sheets, built and stored like the ones above. The fit is the distance by which a known point misses its place when it is left out of the calculation.

| Landscape | Sheets | Placed by |
| --- | --- | --- |
| Giza to Saqqara | Giza Pyramids and Abu Sir, 1:50,000, printed 1927 | Printed kilometre grid |
| Cairo | General map 1920 (1:15,000), Cairo sheet 1928 (1:50,000) | 1928 by its grid, 1920 by bridges and mosques of 1928 |
| Alexandria | Baedeker 1908 (1:18,000) | 8 street corners and harbour points, 96 to 287 m |
| Valley of the Kings | Baedeker 1908 (1:19,000), two pages | 20 tombs, temples and paths, 37 to 337 m |
| Aswan | 1:100,000, 1940 | Printed kilometre grid |
| Río Caura | Humboldt's draft and the fair copy of 1813 | River mouth, Nichare, Pará falls and Erebato. The space between can be off by 30 km |
| Valley of Mexico | Plate of 1807 in Humboldt's *Political Essay*, London 1811 | 22 towns, 0.5 to 20 km, half of them within 4.4 km |
| Quito | J. B. Menten 1875, in Whymper 1892 | 11 churches and streets, 3 to 68 m |
| Vesuvius | Baedeker 1912 (1:100,000), eastern page | 10 points, 42 to 534 m |
| Berlin | Hobrecht plan 1862, Straube 1910 (1:4,000), aerial photographs 1928 | Served in place |
| South of Leipzig | 1:25,000 of 1921, 1936, 1939 and 1940, and of 1983 and 1985 | Served in place |
| Plain of Troy | Graves and Spratt 1840 with Burnouf 1879, in Schliemann's *Ilios* | 19 capes, villages and mounds, 22 m to 1.2 km |
| Athens | Baedeker 1909 (1:10,000) | 17 monuments and corners, 10 to 47 m |

- **Library of Congress, Geography and Map Division**: [Egypt 1:50,000](https://www.loc.gov/item/2008624907/), [General map of Cairo](https://www.loc.gov/item/2009580102/) and [Egypt 1:100,000](https://www.loc.gov/item/2009580316/). The Library calls the maps free to use and reuse.
- **Internet Archive**, books in the public domain: Baedeker's [Egypt and the Sûdân 1908](https://archive.org/details/egyptsudanhandbo00karl), [Greece 1909](https://archive.org/details/greecehandbookfo00karl) and [Southern Italy and Sicily 1912](https://archive.org/details/southernitalysi00karl), Schliemann's [Ilios](https://archive.org/details/gri_33125007049196), Whymper's [Travels amongst the Great Andes](https://archive.org/details/travelsamongstgr00whym_0) and the [plates to Humboldt's Political Essay](https://archive.org/details/cihm_18548). The excavation plans in `public/plans/sheets` come from the same books.
- **Biblioteka Jagiellońska**, Kraków, public domain: Humboldt's [draft](https://archive.org/details/jbc.bj.uj.edu.pl.NDIGORP017104_063_02987714) and [fair copy](https://archive.org/details/jbc.bj.uj.edu.pl.NDIGORP017104_064_02987722) of the Carte du Rio Caura. The draft has no date.
- **Geoportal Berlin**, [Datenlizenz Deutschland Zero 2.0](https://www.govdata.de/dl-de/zero-2-0).
- **GeoSN Saxony**, service [Historische Karten](https://geodienste.sachsen.de/wms_geosn_hist/guest?SERVICE=WMS&REQUEST=GetCapabilities), free of charge. GeoSN publishes its open data under [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0). The page with its terms could not be opened, so check there that they cover the historical maps before using the sheets elsewhere.
- **Today**: Sentinel-2 as above, 15 August 2024 (Giza and Cairo), 23 September 2023 (Alexandria), 3 June 2024 (Thebes), 4 February 2024 (Aswan), several days of 2022 to 2024 (Caura), 20 February 2024 (Mexico), 8 September 2023 (Quito and Berlin), 30 July 2024 (Vesuvius), 10 September 2023 (Leipzig), 14 August 2024 (Troy) and 13 July 2024 (Athens).
- The terrain is today's here too: the lakes south of Leipzig lie in the pits of the old mines, and the reservoir of Aswan is part of the relief.
