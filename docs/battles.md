# Battles

[Open the 110 battles](https://h3pdesign.github.io/MapHistory/#battles) or choose the **Battles** tab. The overview leads to Marathon (490 BC), Salamis (480 BC), Cape Ecnomus (256 BC), Cannae (216 BC), Actium (31 BC), Hastings (1066), Agincourt (1415), Lepanto (1571), the Spanish Armada (1588), Myeongnyang (1597), Lützen (1632), Nördlingen (1634), Kolberger Heide and Fehmarn (1644), the Sound (1658), the Four Days’ Battle (1666), Öland (1676), Køge Bay (1677 and 1710), Beachy Head (1690), Dynekilen (1716), Quiberon Bay (1759), Chesapeake (1781), the First of June (1794), Genoa, Cornwallis’s Retreat, Groix and the Hyères Islands (1795), Lodi (1796), the Droits de l’Homme (1797), Rivoli (1797), Cape St Vincent (1797), Camperdown (1797), the Pyramids (1798), the Nile (1798), Tory Island (1798), Constellation against L’Insurgente (1799), the Malta convoy (1800), Guillaume Tell (1800), Marengo (1800), Copenhagen (1801), Algeciras (1801), the night battle in the Strait of Gibraltar (1801), Pulo Aura (1804), the burning of the Philadelphia (1804), Cape Finisterre (1805), Trafalgar (1805), Cape Ortegal (1805), Austerlitz (1805), San Domingo (1806), Jena (1806), Eylau (1807), the Dardanelles (1807), Friedland (1807), Athos (1807), Zealand Point (1808), the loss of the Vsevolod (1808), the Basque Roads (1809), Aspern-Essling (1809), Wagram (1809), Grand Port (1810), Lissa (1811), Tamatave (1811), Pirano (1812), Lyngør (1812), Salamanca (1812), Constitution against Guerriere (1812), Borodino (1812), United States against Macedonian (1812), Constitution against Java (1812), Shannon against Chesapeake (1813), Lake Erie (1813), Vitoria (1813), Dresden (1813), Leipzig (1813), Valparaíso (1814), Buceo (1814), Plattsburgh (1814), Lake Borgne (1814), Hornet against Penguin (1815), Ligny (1815), Waterloo (1815), Navarino (1827), Eckernförde (1849), Bull Run (1861), Hampton Roads (1862), Shiloh, Antietam and Fredericksburg (1862), Chancellorsville, Vicksburg, Gettysburg, Chickamauga and Chattanooga (1863), the Wilderness (1864), Petersburg (1864–1865), Heligoland (1864), Lissa (1866), Gravelotte (1870), Sedan (1870), Tsushima (1905), Coronel and the Falkland Islands (1914), Jutland (1916), the River Plate (1939), Midway (1942), D-Day, Omaha Beach and Leyte Gulf (1944). The overview groups the naval battles of antiquity, the galleys and galleons of 1500 to 1600, the Thirty Years’ War, the Danish naval battles of 1644 to 1849, the naval battles of 1666 to 1781, the Napoleonic battles at sea, the other naval battles of 1799 to 1815, the Napoleonic battles on land, the American Civil War, the naval battles of 1827 to 1905, the Franco-Prussian War, the First World War and the Second World War; **3D view** on a card opens the battle straight in 3D. In History of the World the card of such a battle has the buttons **View the battle** and **3D**. The list in the top bar switches between them. Each battle has its own link, such as [#austerlitz](https://h3pdesign.github.io/MapHistory/#austerlitz), and opens in 3D with [#austerlitz-3d](https://h3pdesign.github.io/MapHistory/#austerlitz-3d). **Map colours** sets the plans to their original colours, slightly darkened (the default), green, parchment, blue or grey in 2D, in 3D and on the overview. **Original map** still shows the untouched scan.

The plans of the Napoleonic battles, except Waterloo, the seven on [maps of their own](#rivoli-to-ligny) and the sea battles with a drawn chart (see below), come from A. K. Johnston, *Atlas to Alison’s History of Europe* (Edinburgh 1852), in the [David Rumsey Map Collection](https://www.davidrumsey.com/). The maps are in the public domain. The scans are © Cartography Associates, so check the collection’s terms before reusing the files in `public/battles`. Each plate was straightened on its printed border and, except for the battles at sea, fitted to WGS 84 with villages and bridges:

| Battle | Landmarks | Average error (RMS) |
| --- | --- | --- |
| Marengo | 7 | 243 m |
| Austerlitz | 19 | 230 m |
| Jena | 23 | 303 m |
| Eylau | 8 | 292 m |
| Wagram | 22 | 354 m |
| Salamanca | 11 | 190 m |
| Borodino | 12 | 315 m |
| Leipzig | 20 | 207 m |

The `.dem` files hold modern [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) heights on the grid of the plan, as little-endian 16-bit decimetres from the top left. Formation paths are schematic. They follow the accounts linked under **Sources and interpretation** and the printed positions, and are not measured. A dash marks a strength or loss that the sources do not give. Times are approximate.

To add a battle, create `src/battles/<id>.js` in the compact form of the existing files, list it in `src/battles/index.js` and `src/main.js`, and add `<id>.webp` (3,600 px wide), `<id>-thumb.webp` and `<id>.dem` to `public/battles`. `npm test` checks the data. A map other than the atlas of 1852 names itself with `plan:{height,source:[[English,German],address],alt:[English,German]}`, and `scan` when it is not 3,600 px wide; add `troops:true` when it prints the troops. The overview groups the battles by war (`wars` in `src/napoleon.js` and `TV/BattleTV.swift`) and leaves out a war without a battle.

## Marathon, Cannae, Hastings and Agincourt

No survey map shows these fields without modern towns, so their maps are drawn. `python3 scripts/battle-fields.py <folder> [id]` paints relief and contours from Copernicus GLO-30 and lays shore, rivers, woods, roads and villages over it, from the lists in `scripts/battle-land.py`. The relief is that of today, everything else is drawn by hand and simplified. Run `battle-land.py` afterwards.

| Battle | Follows | Uncertain |
| --- | --- | --- |
| Marathon | [Herodotus 6.102–117](https://scaife.perseus.org/reader/urn:cts:greekLit:tlg0016.tlg001.perseus-eng2:6.111/); the centre and its leaders after Plutarch, the marsh after Pausanias | Where and how the lines stood (here across the mound of the Athenians), the Persian cavalry, all hours, the size of the Persian army |
| Cannae | [Polybius 3.110–117](https://scaife.perseus.org/reader/urn:cts:greekLit:tlg0543.tlg001.perseus-eng2:3.113/); the old river after [Mahaney and others](https://journals.pan.pl//Content/130738/PDF/04_Mahaney-1.pdf) | Which bank of the river, the places of the camps, all hours |
| Hastings | [Historic England](https://historicengland.org.uk/content/docs/listing/battlefields/hastings/) and the [Battlefields Trust](https://www.battlefieldstrust.com/resource-centre/viking/battleview.asp?BattleFieldId=17) | How the English were divided, how Harold died, the hours between nine and dusk, the Malfosse |
| Agincourt | [The National Archives](https://www.nationalarchives.gov.uk/agincourt/campaign-and-battle/), [Anne Curry’s numbers](https://www.southampton.ac.uk/news/2016/05/the-truth-about-agincourt.page), [Monstrelet](http://www.deremilitari.org/RESOURCES/SOURCES/agincourt.htm) | The numbers, the exact field, where the archers stood, the woods of 1415 |

Battles before gunpowder carry `old:true` in `scenes.js`: men fight with spear, sword and shield, and there is neither flash nor powder smoke. Units of the type `Archers` stand in loose order, and their `barrages` let arrows fly (`src/battleArrows.js`). `bow` in the dress of an army says how its archers differ. Apple TV draws these battles without the arrows and without their sound.

## Lützen and Nördlingen

[Lützen](https://h3pdesign.github.io/MapHistory/#lutzen) (16 November 1632) plays in twelve phases, [Nördlingen](https://h3pdesign.github.io/MapHistory/#nordlingen) (5 and 6 September 1634) in eleven. Both open from the map of the Thirty Years’ War in History of the World. The dates are Gregorian. Printed plans of the time are constructions, so both battles stand on a survey map without troops. All sources below allow commercial use or were read for facts only.

| Battle | Map | Crop in UTM | Size |
| --- | --- | --- | --- |
| Lützen | [Saxon Meilenblätter](https://kosm.geoinformation.htw-dresden.de/), Berlin copy, surveyed 1780–1806 (originals: Staatsbibliothek zu Berlin). WMS of the HTW Dresden, layer `meilenblatt`, fees and access constraints “none” | zone 33, 299500–304300 E, 5681000–5685000 N | 4 m per unit |
| Nördlingen | Topographische Karte 1:50,000, sheets [L7128](https://geodaten.bayern.de/odd/m/3/daten/historischekarten/tk50/daten/05_L7128_S_1962.pdf) and L7328 of 1962. Bayerische Vermessungsverwaltung, CC BY 4.0. Placed by the corners of the sheets, then joined | zone 32, 604000–612400 E, 5405080–5412430 N | 7 m per unit |

Lützen follows A. Schürger, [The Archaeology of the Battle of Lützen](https://theses.gla.ac.uk/6508/) (Glasgow 2015), which joins bullets found on the field with letters of officers. His positions were moved to the map of about 1800 by the windmills, the bend of the old road, the town gate and four bridges, with an error of up to 17 units (70 m). He calls many of them speculative. Smaller regiments are drawn together or left out, and the march before 10:30 is schematic.

Nördlingen follows the eyewitness [Aedo y Gallart](https://archive.org/details/viajedelinfantec00aedo) (1635), the names of the hills in [Struck](https://archive.org/details/IA41535707_0008) (1893) and the modern accounts linked in the view. Units stand where these name a hill, wood or village; everything between is reconstructed. Numbers of men, losses and times differ widely between the accounts, so the view gives ranges.

## Rivoli to Ligny

Seven more Napoleonic battles stand on maps without printed troops, so nothing here depends on the Rumsey scans. Each plays in twelve phases. `python3 scripts/battle-maps.py <folder> <id>` draws the map and cuts the heights; its introduction names the downloads.

| Battle | Map | Crop (west, south, east, north) | Size |
| --- | --- | --- | --- |
| [Rivoli](https://h3pdesign.github.io/MapHistory/#rivoli), 14 January 1797 | drawn | 10.73, 45.548, 10.885, 45.638 | 10.1 m per unit |
| [Pyramids](https://h3pdesign.github.io/MapHistory/#pyramids), 21 July 1798 | drawn | 31.08, 29.965, 31.29, 30.125 | 16.9 m per unit |
| [Friedland](https://h3pdesign.github.io/MapHistory/#friedland), 14 June 1807 | drawn | 20.885, 54.405, 21.075, 54.49 | 10.2 m per unit |
| [Aspern-Essling](https://h3pdesign.github.io/MapHistory/#aspern), 21–22 May 1809 | drawn | 16.40, 48.15, 16.60, 48.262 | 12.4 m per unit |
| [Vitoria](https://h3pdesign.github.io/MapHistory/#vitoria), 21 June 1813 | drawn | −2.86, 42.755, −2.61, 42.905 | 17.0 m per unit |
| [Dresden](https://h3pdesign.github.io/MapHistory/#dresden), 26–27 August 1813 | [Saxon Meilenblätter](https://kosm.geoinformation.htw-dresden.de/), as for Lützen | 13.64, 51.0, 13.82, 51.075 | 10.5 m per unit |
| [Ligny](https://h3pdesign.github.io/MapHistory/#ligny), 16 June 1815 | drawn | 4.505, 50.465, 4.655, 50.545 | 8.8 m per unit |

The drawn maps join Copernicus GLO-30 heights with rivers, woods, villages and roads of [Overture Maps](https://overturemaps.org/) (© OpenStreetMap contributors, ODbL). Motorways, railways, reservoirs, canals and modern quarters are left out. What has changed since was drawn by hand from the descriptions of the battles and is approximate: the arms of the Danube and the two bridges at Aspern, the Alle, Sortlack and its wood at Friedland, the outline of Cairo. The Nile keeps the banks of today.

Movements, times and strengths follow Clausewitz and Sargent (Rivoli), Berthier and Jomini (Pyramids), Petre (Friedland and Dresden), Hoen (Aspern), Oman (Vitoria), and Siborne, Gardner and O’Connor Morris (Ligny), all linked in the views, with J. Rickard’s History of War as a check. Units stand where these name a village, hill or bridge; the paths between are reconstructed. Strengths of single units are missing for Dresden and mostly for Friedland. Those of Vitoria are returns of late May 1813. Where several divisions show the same number, it is that of their corps.

## Lodi

[Lodi](https://h3pdesign.github.io/MapHistory/#lodi), 10 May 1796, plays in twelve phases on a map drawn in the same way (`python3 scripts/battle-maps.py <folder> lodi`, crop 9.48565, 45.3077, 9.5394, 45.3369, 3.5 m per unit). It shows only 4.2 km, so that the bridge can be seen. The Adda has its banks of today. The town wall, the roads and the hamlet at the far end of the bridge are drawn by hand and approximate. The old bridge stood about 50 m above the present one and was destroyed in 1859.

The course follows Clausewitz, with Sargent, J. Rickard’s History of War, the World History Encyclopedia and Napoleon & Empire, all linked in the view. They differ on the hour of the assault (17:00 to 19:00), the Austrian strength (9,500 or 12,600), the guns at the bridge (12 to 20), French losses (350 to 1,000) and on whether Beaumont’s cavalry came in time. The view takes 18:00 and 14 guns and names the doubts. Clausewitz already complained that hardly any detail is known, so the places of the Austrian battalions are estimates.

`works:{bridge:[x,y,x,y]}` in `src/battles/scenes.js` builds a wooden bridge in 3D and on the table of the museum, and troops on it march three abreast. It has its true length but is drawn far too broad, like the figures. `men` makes the figures smaller on such a small field, `table` names the part of the plan that the museum shows.

## American Civil War

Eleven battles open from the map of the [American Civil War](historical-maps.md#american-civil-war) in History of the World, from [Bull Run](https://h3pdesign.github.io/MapHistory/#bullrun) (1861) to [Petersburg](https://h3pdesign.github.io/MapHistory/#petersburg) (1864–1865). Each plays in 12 or 13 phases on the survey that army engineers made of the ground, most of them within a few years of the battle. The scans come from the Library of Congress, which knows of no restrictions on them. They are works of the United States government, in the public domain, and may be used commercially.

| Battles | Map |
| --- | --- |
| Bull Run, Vicksburg, Gettysburg, Chattanooga | [Military maps, 1879](https://www.loc.gov/item/2009581123/) |
| Shiloh, Antietam, Fredericksburg, Chancellorsville, Wilderness, Petersburg | [Military maps of the United States, 1883](https://www.loc.gov/item/2009581117/) |
| Chickamauga | [Atlas of the battlefield of Chickamauga, 1892](https://www.loc.gov/item/99447314/) |

The sheets were turned and warped to north-up longitude and latitude by matching many small patches with today’s roads and streams. The patches agree to 18 to 29 m (RMS), which says nothing about places without a patch. Bull Run did not match by itself. It was stretched over 13 landmarks, and Bull Run stream is still up to 500 m off between Ball’s Ford and Cub Run. Chancellorsville joins two sheets, with a pale seam in the west. The images are 2,700 px wide.

Movements, times, commanders and losses follow [Battles and Leaders of the Civil War](https://archive.org/details/battlesleadersof01johnuoft) (1887–1888), with the summaries of the National Park Service as a check for totals. Troops and works printed on the maps were used where they exist. Paths between known places are approximate, above all in the woods of Shiloh, Chickamauga and the Wilderness. Confederate losses are often incomplete, and a dash marks what is missing. `src/battles/civilWar.js` holds what the eleven share: sides, colours, map credits and short forms for the troops.

## Gravelotte and Sedan

[Gravelotte](https://h3pdesign.github.io/MapHistory/#gravelotte) (18 August 1870) and [Sedan](https://h3pdesign.github.io/MapHistory/#sedan) (1 September 1870) play in twelve phases each. No reusable plan with the troops was found, so they use the ground as the French army surveyed it: the [Carte de l’état-major 1:40,000](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_SCAN-EM-40K) (1820–1866), published by the IGN under the Licence Ouverte 2.0, which allows commercial use. The layer is `GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40` of `data.geopf.fr`, zoom 15, already georeferenced, so there is no fit and no error figure. The crops are 5.905–6.160° E, 49.087–49.224° N for Gravelotte and 4.835–5.065° E, 49.645–49.770° N for Sedan, whose two sheets were brightened to match. The sheet of Gravelotte has no names, so the view adds them. `plan:{height,survey:true}` marks such a map.

Movements, times and losses follow Moltke, Hooper (1887) and Borbstaedt (1872), linked in each view. Paths between the places named there are reconstructed. German losses are per corps and repeat for each of its divisions. For the French no losses per corps were found.

## Trafalgar and other sea battles

![Victory and Temeraire on either side of Redoutable in the 3D sea view](images/trafalgar.webp)

[Open Trafalgar](https://h3pdesign.github.io/MapHistory/#trafalgar) or go straight to the [3D sea view](https://h3pdesign.github.io/MapHistory/#trafalgar-3d). The map plays 14 phases from daybreak on 21 October 1805 to the storm of the following days, with all 60 ships of the line and 13 smaller ships. A pale symbol has struck its flag. **Markers** switches between ship names, commanders, guns and losses.

In 3D the camera follows the battle. **View** goes to the whole battle or to one of six ships, and dragging takes over the camera. Tap a ship for its report, double-click it to go there. While a battle plays, its guns are heard, on the map as well as in 3D, for the land battles too. The loudspeaker beside the player turns them off for all models and battles. [battleSound.js](../src/battleSound.js) decides what sounds, [gunSound.js](../src/gunSound.js) makes it in the browser: by calibre and powder, softer and a little later from afar, and never more than about 14 shots at once. The calibres are rough, taken from the kind of gun or ship. In land battles a shot sounds as its dot leaves the battery, and muskets rattle where units fight. The sea battles before gunpowder have no guns, only wind and water in 3D. In 3D at sea the nearest aircraft and the nearest ship are heard as well, in the land battles of 1944 also tanks, aircraft and ships, see [sounds.md](sounds.md). With reduced motion turned on in the system settings, the sea stands still.

What is documented and what is not:

- The positions at noon come from the [plan of 1852](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~317653~90086503), plate 1. It is not to scale. One unit of the plan counts as 8 m, which puts neighbours in the line about a cable (185 m) apart. The British approach is shortened, because at daybreak the fleets lay about 11 miles apart.
- Who fought whom, which masts fell and when flags came down follow [Clowes](https://archive.org/details/royalnavyhistory05clowuoft), [Desbrière](https://archive.org/details/la-campagne-maritime-de-1805) with the reports of the French captains, [Fraser](https://archive.org/details/india.history.resource.106392) and [Newbolt](https://archive.org/details/india.history.resource.106141). Their times differ by up to an hour. Courses between these meetings are reconstructed, and the scattering in the storm is only suggested.
- British losses add up to the official 449 killed and 1,214 wounded, plus 27 wounded reported later on Victory. French losses per ship are rough and partly missing.
- The ships are typical of their rate, not surveyed models. British sides, the red and white bands of Santísima Trinidad and the mixture of colours in the combined fleet were described by eyewitnesses. Which other French or Spanish ship had which colours is assumed.

### Cape St Vincent, Camperdown, the Nile and Copenhagen

| Battle | Plan | Scale used | Top of the plan |
| --- | --- | --- | --- |
| [Cape St Vincent](https://h3pdesign.github.io/MapHistory/#stvincent-3d), 14 February 1797 | [317637](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~317637~90086487) | 6 m per unit | west |
| [Camperdown](https://h3pdesign.github.io/MapHistory/#camperdown-3d), 11 October 1797 | [317638](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~317638~90086489) | 4 m per unit | east |
| [Nile](https://h3pdesign.github.io/MapHistory/#nile-3d), 1 to 3 August 1798 | [317640](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~317640~90086491) | 4.75 m per unit, from the length of the French line | north-north-east |
| [Copenhagen](https://h3pdesign.github.io/MapHistory/#copenhagen-3d), 2 April 1801 | [317651](https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~317651~90086504) | 6 m per unit | west |

All four follow [Clowes, vol. 4](https://archive.org/details/royalnavyhistory04clowuoft) for the fleets, losses, times and who fought whom. The Spanish commanders come from [Fernández Duro](https://armada.defensa.gob.es/html/historiaarmada/tomo8/tomo_08_04.pdf). The plans set opponents far apart so that every ship can be read; the moving ships lie as close as the accounts say. Reconstructed are all courses, most places in the larger Spanish group at Cape St Vincent, the hour at which many masts fell and ships struck, and the escape at the Nile. The notes of each battle say so. The light follows the sun of the day; at the Nile the moon rises at about a quarter to ten. The houses of Copenhagen are invented and fill the walled town of the plan, while its citadel and church towers stand where the plan has them. Which Danish ships at Copenhagen had masts follows the list in Clowes, vol. 4, p. 431: in the table of ships the look `hulk` stands for a hull without masts, `bare` for lower masts only and `wreck` for a cleared wreck, and `rigs` adds the reason to the card of a ship.

### The First of June, San Domingo and Lissa

The atlas of 1852 has no plans of these three, so [scripts/sea-chart.py](../scripts/sea-chart.py) draws a chart in its place. Coast and hills are those of today from [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/), cut to the area as described at the top of the script. The same run writes the hills of the 3D view to `src/battles/<id>-ground.js`. Woods and rocks on them are invented.

| Battle | Scale used | What is fixed by the accounts |
| --- | --- | --- |
| [First of June](https://h3pdesign.github.io/MapHistory/#june-3d), 1 June 1794 | 6.5 m per unit | order of both lines and who fought whom |
| [San Domingo](https://h3pdesign.github.io/MapHistory/#sandomingo-3d), 6 February 1806 | 12.5 m per unit | the French line formed near Punta Palenque; two wrecks between Punta Nizao and Punta Catalina |
| [Lissa](https://h3pdesign.github.io/MapHistory/#lissa-3d), 13 March 1811 | 10 m per unit | the British line within half a mile of the northern coast |

They follow Clowes, [vol. 4](https://archive.org/details/royalnavyhistory04clowuoft) and [vol. 5](https://archive.org/details/royalnavyhistory05clowuoft). All courses are reconstructed, and distances sailed are shortened. Losses per ship at the First of June include the fights of 28 and 29 May; Audacious, which had left the fleet, is missing from the ships.

### Algeciras, the Strait of Gibraltar, Finisterre, Cape Ortegal and Grand Port

These have charts from the same script. For Algeciras it takes away the modern port, puts back Isla Verde and draws the old shore roughly; the forts stand at the coordinates Wikidata gives for them. The reefs of Grand Port are drawn from the written account, because no chart of the time was found.

| Battle | Scale used | What is fixed by the accounts |
| --- | --- | --- |
| [Algeciras](https://h3pdesign.github.io/MapHistory/#algeciras-3d), 6 July 1801 | 5 m per unit | order of both lines, who anchored beside whom, where ships ran aground |
| [Strait of Gibraltar](https://h3pdesign.github.io/MapHistory/#gibraltar-3d), 12 and 13 July 1801 | 12 m per unit | times and places of Superb and her three opponents; the fight of the morning is moved to the edge of the chart |
| [Cape Finisterre](https://h3pdesign.github.io/MapHistory/#finisterre-3d), 22 July 1805 | 10 m per unit | order of both lines, the turn of Hero, the Spanish ships that drifted away |
| [Cape Ortegal](https://h3pdesign.github.io/MapHistory/#ortegal-3d), 4 November 1805 | 8 m per unit | order, turns and who fought whom |
| [Grand Port](https://h3pdesign.github.io/MapHistory/#grandport-3d), 20 to 28 August 1810 | 7 m per unit | order of both lines, times, which ship ran aground when |

They follow Clowes, [vol. 4](https://archive.org/details/royalnavyhistory04clowuoft) and [vol. 5](https://archive.org/details/royalnavyhistory05clowuoft); the French losses at Grand Port come from Wikipedia. All courses are reconstructed. The nights off Gibraltar and at Grand Port have no moon, as the calendar says, and are shown lighter than they were. The fog of Finisterre is thinner than it was.

### Groix, the Droits de l’Homme, Tory Island, Athos and the Basque Roads

All five have charts from `scripts/sea-chart.py`. Its option `lines` draws the boom of the Basque Roads.

| Battle | Scale | What the sources give |
| --- | --- | --- |
| [Groix](https://h3pdesign.github.io/MapHistory/#groix-3d), 23 June 1795 | 10 m per unit | times, order of the leading ships, who fought whom |
| [Droits de l’Homme](https://h3pdesign.github.io/MapHistory/#audierne-3d), 13 and 14 January 1797 | 10 m per unit | times, side on which each frigate lay, places of both wrecks |
| [Tory Island](https://h3pdesign.github.io/MapHistory/#toryisland-3d), 12 October 1798 | 10 m per unit | bearings at dawn, order of the French line, times of the surrenders |
| [Athos](https://h3pdesign.github.io/MapHistory/#athos-3d), 1 July 1807 | 10 m per unit | plan of attack, pairs of ships, times; not the order of the Ottoman line |
| [Basque Roads](https://h3pdesign.github.io/MapHistory/#basqueroads-3d), 11 to 13 April 1809 | 10 m per unit | both lines at anchor, the boom, places of the stranded ships, times |

Groix, the Droits de l’Homme, Tory Island and the Basque Roads follow Clowes, with captains and losses per ship from Wikipedia. Athos rests on Russian accounts ([RusNavy](https://rusnavy.com/history/b-senjavin.htm) and others); no Ottoman account was at hand, the third flagship is an assumption and the spelling of the Ottoman names is uncertain. All courses are reconstructed. The shoals of the Basque Roads are drawn roughly from the written account. The moon over the Bay of Audierne was calculated: it was almost full. The flag sheet of the 3D view now has a Russian and an Ottoman flag.

### Eight small actions, 1800 to 1812

All eight have charts from `scripts/sea-chart.py`.

| Battle | Scale | What the sources give |
| --- | --- | --- |
| [Malta convoy](https://h3pdesign.github.io/MapHistory/#maltaconvoy-3d), 18 February 1800 | 14 m per unit | times, who fought whom |
| [Guillaume Tell](https://h3pdesign.github.io/MapHistory/#guillaumetell-3d), 30 and 31 March 1800 | 10 m per unit | times, side of each attack, order in which the masts fell |
| [Pulo Aura](https://h3pdesign.github.io/MapHistory/#puloaura-3d), 14 and 15 February 1804 | 9.5 m per unit | names and order of the leading merchant ships, signals, times |
| [Zealand Point](https://h3pdesign.github.io/MapHistory/#zealandpoint-3d), 22 March 1808 | 8 m per unit | times, place of the wreck |
| [Loss of the Vsevolod](https://h3pdesign.github.io/MapHistory/#vsevolod-3d), 26 August 1808 | 14 m per unit | times, course of both fights |
| [Tamatave](https://h3pdesign.github.io/MapHistory/#tamatave-3d), 20 May 1811 | 8 m per unit | times, who lay behind whom |
| [Pirano](https://h3pdesign.github.io/MapHistory/#pirano-3d), 22 February 1812 | 12 m per unit | times, distances, losses |
| [Lyngør](https://h3pdesign.github.io/MapHistory/#lyngor-3d), 6 July 1812 | 6 m per unit | channels, times, places of the main fight |

They follow Clowes, for the Baltic also Anderson; the pages name further sources. All courses are reconstructed. The first fight of the Vsevolod took place miles further out and is moved towards the harbour. The places of the other Russian ships and most of the merchant ships at Pulo Aura are assumed. The sound of Lyngør is only 50 to 120 m wide and the coast comes from 30 m data, so ships nearly touch the rocks at the narrowest place. The moon was calculated for each night; nights without a moon are shown lighter than they were.

### Genoa, Hyères, Cornwallis’s Retreat and the Dardanelles

| Battle | Scale | What the sources give |
| --- | --- | --- |
| [Genoa](https://h3pdesign.github.io/MapHistory/#genoa-3d), 13 and 14 March 1795 | 11 m per unit | times, who fought whom, the wind of the second day, a few places in the French line |
| [Hyères Islands](https://h3pdesign.github.io/MapHistory/#hyeres-3d), 13 July 1795 | 12 m per unit | times, wind, leading British and last French ships |
| [Cornwallis’s Retreat](https://h3pdesign.github.io/MapHistory/#cornwallis-3d), 17 June 1795 | 11 m per unit | times, British order, size of the three French groups; not which French ships attacked |
| [Dardanelles](https://h3pdesign.github.io/MapHistory/#dardanelles-3d), 19 February and 3 March 1807 | 12 m per unit | order of the squadron, times on the way up, number and size of the Turkish ships |

They follow Clowes, with the French fleets from Wikipedia. All courses are reconstructed and the long chases are shortened. The Turkish ships have no names in the sources used. The losses per ship in the Dardanelles are those of the way back. Where the wind goes round during a battle, `winds:[[phase, bearing], …]` in `sea` turns the sails with it; waves and smoke keep the bearing of `wind`. Apple TV does not read `winds` yet.

### Other naval battles, 1799 to 1815

These twelve belong to other wars of the same years: the Quasi-War of the United States with France, their war with Tripoli, the War of 1812 and the war of independence on the Río de la Plata. `apart:true` in `index.js` puts them into a group of their own. All have charts from `scripts/sea-chart.py`; its option `level` takes the height of a lake off the ground, `marsh` joins scattered reeds to land.

| Battle | Scale | What the sources give |
| --- | --- | --- |
| [Constellation](https://h3pdesign.github.io/MapHistory/#constellation-3d), 9 February 1799 | 5 m per unit | times, side of each attack, losses |
| [Philadelphia](https://h3pdesign.github.io/MapHistory/#philadelphia-3d), 16 February 1804 | 5 m per unit | course of the night, mooring place; not the batteries |
| [Guerriere](https://h3pdesign.github.io/MapHistory/#guerriere-3d), 19 August 1812 | 5 m per unit | times, wind, order in which the masts fell |
| [Macedonian](https://h3pdesign.github.io/MapHistory/#macedonian-3d), 25 October 1812 | 6 m per unit | times, wind, masts |
| [Java](https://h3pdesign.github.io/MapHistory/#java-3d), 29 December 1812 | 5 m per unit | times, turns, masts |
| [Chesapeake](https://h3pdesign.github.io/MapHistory/#chesapeake-3d), 1 June 1813 | 5 m per unit | every minute of the fight; not the wind |
| [Lake Erie](https://h3pdesign.github.io/MapHistory/#erie-3d), 10 September 1813 | 6 m per unit | order of both lines, times, American losses per ship |
| [Valparaíso](https://h3pdesign.github.io/MapHistory/#essex-3d), 28 March 1814 | 8 m per unit | times from 16:00, side of each attack |
| [Buceo](https://h3pdesign.github.io/MapHistory/#buceo-3d), 14 to 17 May 1814 | 17 m per unit | ships, winds, who struck to whom |
| [Plattsburgh](https://h3pdesign.github.io/MapHistory/#plattsburgh-3d), 11 September 1814 | 6 m per unit | order of the line, course of the battle, losses per ship |
| [Lake Borgne](https://h3pdesign.github.io/MapHistory/#borgne-3d), 14 December 1814 | 8 m per unit | number of boats, order in which the gunboats fell |
| [Penguin](https://h3pdesign.github.io/MapHistory/#penguin-3d), 23 March 1815 | 10 m per unit | times, wind, side of the attack |

The two early ones follow [Maclay](https://archive.org/details/histusnavy01maclrich), those of the War of 1812 Roosevelt, [part 1](https://archive.org/details/navalwarof1812or01roosiala) and [part 2](https://archive.org/details/navalwarof1812or02roosrich), Buceo the report of Brown and the account in [Carranza, vol. 2](https://archive.org/details/campaasnavales02carr). All courses are reconstructed. The wind of Shannon and Chesapeake and the flags of Tripoli and Buenos Aires are assumed. Roosevelt’s north-east wind on Lake Erie does not fit his own description of the approach, so the battle shows a south-east wind. The marsh islands of Lake Borgne are drawn roughly.

Small vessels have kinds of their own: `corvette` (a small full-rigged ship), `gunboat` and `boat` (a rowing boat with oars and no mast). They may lie closer together than ships. One-masted sloops and oared galleys are shown as schooners.

### Salamis, Ecnomus, Actium, Lepanto, the Armada and Myeongnyang

Open [Salamis](https://h3pdesign.github.io/MapHistory/#salamis) (93 ships), [Cape Ecnomus](https://h3pdesign.github.io/MapHistory/#ecnomus) (138), [Actium](https://h3pdesign.github.io/MapHistory/#actium) (115), [Lepanto](https://h3pdesign.github.io/MapHistory/#lepanto) (131), the [Spanish Armada](https://h3pdesign.github.io/MapHistory/#armada) (89) or [Myeongnyang](https://h3pdesign.github.io/MapHistory/#myeongnyang) (63), each with `-3d` for the 3D view. In the large fleets one ship stands for several; the notes of each battle say for how many.

- **Sources.** Salamis: Herodotus, Aeschylus and Diodorus. Ecnomus: Polybius 1.25–28. Actium: Plutarch and Cassius Dio. Lepanto: [Stirling-Maxwell](https://archive.org/details/donjohnofaustria01stiruoft) and [Molmenti](https://archive.org/details/molmenti-sebastiano-veniero-e-la-battaglia-di-lepanto). Armada: [Corbett](https://archive.org/details/draketudornavywi02corbuoft), [Clowes](https://archive.org/details/royalnavyhistory01clowuoft) and the charts of 1588 in [Pine](https://www.gutenberg.org/ebooks/56927). Myeongnyang: [Encyclopedia of Korean Culture](https://encykorea.aks.ac.kr/Article/E0018250) after the diary of Yi Sun-sin, and a [study of the tides](https://koreascience.or.kr/article/JAKO201521839156458.page?&lang=en) of that day.
- **Charts.** `scripts/sea-chart.py` draws all six. Harbours of today are removed, and the old shore there is approximate.
- **Ships.** `src/oaredShip.js` builds triremes, great galleys with the boarding bridge, galleys, galleasses, galleons and Korean and Japanese ships. `oaredLooks` has the colours of the fleets. Oars move with the speed of a ship. Arrows, javelins, fire pots and arquebuses come from `src/seaArrows.js`.
- **Lines.** `src/battles/lines.js` moves whole squadrons: `squadron` gives a line its way, `ram` leads one ship into the side of another (with `past` she sails by), `exchange` lets two lines shoot at each other.
- **More settings in `sea`.** `men:true` counts men on board instead of guns, `ensigns:[null,null]` leaves out flags, `banners` gives single ships another flag, `sailing` says when ships of oars set sails, `fireArrows:true` lights the arrows. A year before Christ is negative in `src/battles/index.js`.
- **Weak points.** Ways of single ships are reconstructed, colours of the ancient, Korean and Japanese ships assumed, and most ships of one kind share a model. The numbers of the ancient writers are given as they stand. The Apple TV app shows oars and sails, but no arrows; that part was not compiled yet.

### Four Days’ Battle, Beachy Head, Quiberon Bay, Chesapeake and Navarino

Open the [Four Days’ Battle](https://h3pdesign.github.io/MapHistory/#fourdays) (56 ships), [Beachy Head](https://h3pdesign.github.io/MapHistory/#beachyhead) (124), [Quiberon Bay](https://h3pdesign.github.io/MapHistory/#quiberon) (46), [Chesapeake](https://h3pdesign.github.io/MapHistory/#capes) (43) or [Navarino](https://h3pdesign.github.io/MapHistory/#navarino) (76), each with `-3d` for the 3D view.

- **Sources.** Clowes, *The Royal Navy*, [vol. 2](https://archive.org/details/royalnavyhistory02clowuoft), [vol. 3](https://archive.org/details/royalnavyhistory03clowuoft) and [vol. 6](https://archive.org/details/royalnavyhistory06clowuoft), gives the course of the battles, the British lines and the losses. The Dutch of 1666 follow Brandt’s [life of De Ruyter](https://archive.org/details/ned-kbn-all-00001665-001) (1687), the English captains [Charnock](https://archive.org/details/biographianaval05chargoog), and which ships sailed with Rupert the database [Three Decks](https://threedecks.org/index.php?display_type=show_battle&id=40), checked against the Calendar of State Papers. Both lines of 1690 are those of Clowes, the Dutch losses also follow [De Jonge](https://archive.org/details/geschiedenisvan03jonggoog) and a [study of the ships’ logs](https://jddavies.com/2014/05/19/dutch-ships-at-the-battle-of-beachy-head-as-related-to-the-normans-bay-wreck/). The French of 1759 and 1781 follow Troude, vols. [1](https://archive.org/details/bub_gb_cZnHADbZqnUC) and [2](https://archive.org/details/bub_gb_TwZv6FX-RpsC), and Lacour-Gayet, [Louis XV](https://archive.org/details/lamarinemilitair00lacouoft) and [Louis XVI](https://archive.org/details/lamarinemilitai00lacouoft). The Ottoman names at Navarino come from the order of battle in the Russian magazine “Battles” (no. 135) and from Troude, vol. [4](https://archive.org/details/bub_gb_3cRCAAAAYAAJ); ships without a source for their name are numbered.
- **Charts.** `scripts/sea-chart.py` draws all five. One unit of the plan is 6 m in the Four Days’ Battle, 8 m at Beachy Head, 32 m in Quiberon Bay, 24 m off the Chesapeake and 6 m at Navarino. The two battles in open water are drawn closer together than they were. Shoals and rocks are drawn roughly.
- **Ships before 1700** (`old:true` in the file of a battle) use the models `oldThree`, `oldTwo` and `oldSmall` of `src/shipModel.js`: high stern, beak, spritsail topmast, lateen mizzen and bare oak with gilded upper works (`oak`, `oakGreen`, `oakBlue`).
- **Weak points.** 56 of about 140 ships of the Four Days’ Battle are shown, fireships are left out, and the places of ships within their squadrons are assumed. Courses between known moments are reconstructed in all five. The paint of single ships is assumed. The 2nd day of Quiberon Bay and the four days of 1666 are shortened to their main moments.

### Danish naval battles, 1644 to 1849

Open [Kolberger Heide](https://h3pdesign.github.io/MapHistory/#kolbergerheide) (40 ships), [Fehmarn](https://h3pdesign.github.io/MapHistory/#fehmarn) (49), [the Sound](https://h3pdesign.github.io/MapHistory/#oresund) (51), [Öland](https://h3pdesign.github.io/MapHistory/#oland) (48), Køge Bay in [1677](https://h3pdesign.github.io/MapHistory/#kogebay) (53) and [1710](https://h3pdesign.github.io/MapHistory/#kogebay1710) (53), [Dynekilen](https://h3pdesign.github.io/MapHistory/#dynekilen) (21) or [Eckernförde](https://h3pdesign.github.io/MapHistory/#eckernforde) (7), each with `-3d` for the 3D view. Entries with `danish:true` in `src/battles/index.js` form their own group. Copenhagen (1801), Zealand Point, Lyngør and Heligoland (1864) stay in the groups of their wars.

- **Sources.** R. C. Anderson, [*Naval Wars in the Baltic*](https://archive.org/details/navalwarsinbalti00andeuoft) (1910), gives the course, the lines and the losses of nearly all of them. The page of each battle links the other sources, among them those for the wrecks of the Delmenhorst and the Dannebroge. Dates are Gregorian.
- **Charts.** `scripts/sea-chart.py` draws all eight, from 3.5 m per unit (Eckernförde) to 24 m (Køge Bay 1677). In 3D the ships of Køge Bay 1677 are a third closer together than on the map. Shoals are rough, and low land drained since then looks like water on some coasts.
- **Squadrons.** `src/battles/squadrons.js` works out the ways of whole lines from a few points: ships follow in the wake of the first or turn together, and single ships can leave the line.
- **Weak points.** Courses between known moments and the places of many ships within their lines are assumed, small vessels are left out. The three prams at Dynekilen look like frigates and the batteries of Eckernförde like stone forts, because there are no models of them. Paint is assumed.

### Hampton Roads, 8 and 9 March 1862

[Open the map](https://h3pdesign.github.io/MapHistory/#hamptonroads) or the [3D view](https://h3pdesign.github.io/MapHistory/#hamptonroads-3d). 18 phases show the first day, when the CSS Virginia (Merrimack) destroys the Cumberland and the Congress, and the fight with the USS Monitor on the second. It stands in the group of the American Civil War.

- **Sources.** Reports of both sides in the [Official Records of the Navies, series I, volume 7](https://archive.org/details/officialrecordso0007unse) and the accounts of Wood, Jones, Colston, Worden, Greene and others in [Battles and Leaders, volume 1](https://archive.org/details/battlesleadersof01johnuoft). Their clocks differ by up to an hour.
- **Map.** Chart from `scripts/sea-chart.py`, 13.5 m per unit, with the coast of Copernicus GLO-30. Harbours, piers and tunnel islands of today are removed; the old shore there is approximate. Shoals, the Minnesota and the place of the duel follow a [Union map of 1862](https://www.loc.gov/item/2003630497/).
- **Ways.** Reconstructed between known positions, above all the circling on 9 March. Sources differ on the wind. Several tugs, transports and small gunboats are left out.
- **Ships.** `src/ironclads.js` builds the Monitor and the Virginia from published measures, and the wooden steamers as typical forms. The frigates are the models of `src/shipModel.js`, enlarged, two of them with a funnel.

`since` in the file of a battle is the phase in which a ship arrives. A fifth number in `sinking` is the depth in metres. A 1 at the end of a camera shot marks a cut, for battles spread over miles.

### Jutland (Skagerrak), 31 May and 1 June 1916

[Open the map](https://h3pdesign.github.io/MapHistory/#jutland) or the [3D view](https://h3pdesign.github.io/MapHistory/#jutland-3d). 17 phases show 126 of about 250 ships: all battleships, battlecruisers, armoured cruisers and light cruisers that fought in the main actions, and a selection of destroyers and torpedo boats.

- **Ways.** `src/battles/jutland-tracks.js` holds positions by time (GMT) for the leading ships; the others follow in their wake, turn together or stop. Positions, times and British losses follow the [record of Captain Harper](https://archive.org/details/reprorecordbatjutland) and the Admiralty's [Narrative](https://archive.org/details/narrativebattlejutland), German commanders and losses also [NavWeaps](https://navweaps.com/index_oob/OOB_WWI/OOB_WWI_Jutland.php). What lies between the known positions, the ways of the light forces and most of the night are reconstructed. The wrecks lie about six kilometres on average from Harper's positions.
- **Map.** Chart from `scripts/sea-chart.py` with the coast of Natural Earth (option `outline`), 245 m per unit. `sea.frames` moves the map to the ships until the reader moves it; choosing a phase turns this on again.
- **3D view.** A battle over 200 km cannot run at a readable speed, so `sea.scenes` cuts it into one scene of two to three minutes for each phase (`src/seaScenes.js`). Speeds and spacing within a fleet are true. The enemy fleet is moved closer as a whole; it was ten to eighteen kilometres away. A few small ships are left out of a scene where this would run them into others.
- **Ships.** `src/steelClasses.js` describes 48 classes by published length, beam, freeboard, turrets, secondary guns, funnels, masts, bridges and torpedo nets, `src/steelShip.js` builds them. Turrets train on the target and only those that bear fire. Dimensions were compared with the Naval Annual of 1914 and naval-encyclopedia.com. Small fittings are typical forms, not surveys; similar cruisers share a model.
- **Apple TV** shows the battle on its map only.

### Tsushima, 27 and 28 May 1905

[Open the map](https://h3pdesign.github.io/MapHistory/#tsushima) or the [3D view](https://h3pdesign.github.io/MapHistory/#tsushima-3d). 14 phases show 47 of about 130 ships, from Tōgō's turn to the last fight of the Dmitri Donskoi.

- **Sources.** Times, turns and places of the sinkings follow the [reports of Admiral Tōgō](https://archive.org/details/navalbattlesofru00togorich), the view from the Russian flagship [Semenov](https://archive.org/details/battleoftsushima027406mbp). The two clocks differ by about eighteen minutes, and the times of the sinkings by up to twenty.
- **Weak points.** The ways in the afternoon mist and at night are reconstructed. Losses are given only where a source names them for the ship. Similar cruisers and destroyers share a model; the smaller Russian cruisers and the transports follow general descriptions.

### Heligoland 1864 and Lissa 1866

[Heligoland](https://h3pdesign.github.io/MapHistory/#heligoland1864) shows all eight ships of 9 May 1864 in 7 phases, [Lissa](https://h3pdesign.github.io/MapHistory/#lissa1866) 38 ships of 20 July 1866 in 9 phases. Distances in 3D are true.

- **Sources.** H. W. Wilson, [Ironclads in Action](https://archive.org/details/ironcladsinactio0001wils), for both. For Heligoland also [Danish Naval History](http://www.navalhistory.dk/English/History/1848_1864/Heligoland1864.htm) and a [study of Roskilde University](https://ojs.ruc.dk/index.php/cnk/article/view/50/49) with the losses of each ship.
- **Weak points.** Courses between the known moments are reconstructed, at Lissa above all the melee from 11:00 to 11:30. Assumed are the order inside the second and third Austrian wedge and which ironclad had which funnel colour. Guns of most ships at Lissa are left out for want of a source.

### Coronel and the Falkland Islands 1914, River Plate 1939

[Coronel](https://h3pdesign.github.io/MapHistory/#coronel) shows all nine ships in 8 phases, [the Falkland Islands](https://h3pdesign.github.io/MapHistory/#falklands) eleven ships in 11, the [River Plate](https://h3pdesign.github.io/MapHistory/#riverplate) all four ships of 13 December in 9 phases, to the scuttling on the 17th.

- **Sources.** Corbett, [Naval Operations](https://archive.org/details/navaloperations01corb), vol. 1, for 1914. Harwood's [despatch](https://www.ibiblio.org/hyperwar/UN/UK/LondonGazette/37989.pdf), [NZHistory](https://nzhistory.govt.nz/war/battle-of-river-plate/the-battle) and [NavWeaps](https://www.navweaps.com/index_oob/OOB_WWII_Atlantic/OOB_WWII_River-Plate.php) for 1939.
- **Weak points.** Positions are worked out from courses, speeds and ranges. Corbett calls the order of the ships off the Falklands uncertain from 15:30 to 16:17. The way of the Admiral Graf Spee is reconstructed from bearings and ranges, the British patrol off the river mouth is a sketch. Bristol, Macedonia, Canopus and Cumberland are not shown.

### Hunt for the Bismarck 1941

[Hunt for the Bismarck](https://h3pdesign.github.io/MapHistory/#bismarck) shows 16 ships in 15 phases from 24 to 27 May 1941: the Denmark Strait, the Swordfish of the Victorious and the Ark Royal, the destroyers in the night and the last battle. The player of the hunt on the map of the Second World War and the events of these days open the scene that belongs to them, with an address such as `#bismarck-3d?phase=8`. In `src/battles/index.js` a place in `near` can name the phase of its event as a third number, in `data/campaigns/ww2.txt` a moment names its scene in a sixth field.

- **Sources.** Tovey's [despatch](https://www.hmshood.org.uk/reference/official/adm234/adm234-509tovey.htm), Somerville's [despatch](https://www.kbismarck.com/somerville-dispatch.html), [KBismarck.com](https://www.kbismarck.com/bismarck-last-battle.html), the [H.M.S. Hood Association](https://www.hmshood.org.uk/history/denmarkstrait/ranges.htm) for ranges and courses in the Denmark Strait, [NavWeaps](https://www.navweaps.com/index_inro/INRO_Bismarck.php) for hits and the end.
- **Added for it.** `sea.stars` hangs star shells behind a ship at night, `sea.founder` gives the two halves of a ship that blew up more time to sink, `along` says where on the hull a torpedo hits, `since` takes a clock. The `swordfish` of `src/aircraft.js` carries its torpedo in sight until it is dropped.
- **Weak points.** The chart is an ocean on one scale (true at 56° north), so ways near Iceland look longer from west to east than they were. The turns of the Bismarck under attack, the ways of the destroyers and all planes are reconstructed. The attack of 26 May is shortened from half an hour to three minutes. Not shown are Sheffield, the other light cruisers, the Piorun and the submarines. The striped camouflage of the German ships is left out.

The start page shows ten sea battles in 3D, with the hunt on the cover. They are listed in [startSeaBattles.js](../src/startSeaBattles.js).

### Midway 1942

[Midway](https://h3pdesign.github.io/MapHistory/#midway) shows 41 ships in 13 phases from 4 to 7 June 1942, with the attacks of the carrier planes in 3D.

- **Sources.** Bates, [The Battle of Midway](https://archive.org/details/battleofmidwayin00bate) (U.S. Naval War College, 1948), for times, courses, positions, escort rings and hits. [NHHC](https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-006/h-006-1.html) for losses, [Kido Butai](https://lkn-law.com/world-war-ii/special-units/kido-butai-first-air-fleet-midway-record/) for the dead of each Japanese carrier (after Parshall and Tully).
- **Planes.** `src/aircraft.js` builds them (drawn 1.4 times their size), `src/airWing.js` flies them. `sea.planes` in the file of a battle lists the flights: `[from, to, 'kind*number', act, home, target, {…}]` with the acts dive, torpedo, crash, patrol, chase, over, launch and parked, explained at the top of `airWing.js`. Every place depends on the time alone, so a scene can run backwards. `sea.oil` gives ships that burn oil thin smoke. Apple TV shows the ships without the planes.
- **Carriers and ships of the Pacific war** stand in `src/pacificClasses.js`; `flight` is the flight deck, `island` its distance from the middle line.
- **Weak points.** Reported positions differ by up to 40 km. Places of the Japanese escorts, the ways between known positions and every path of a plane are reconstructed. Which carrier the planes from Midway and Torpedo Squadron 8 aimed at is the most likely reading. Paint is plain grey or blue without camouflage.

### Leyte Gulf 1944

[Leyte Gulf](https://h3pdesign.github.io/MapHistory/#leyte) shows 85 ships in 17 phases on 24 and 25 October 1944: the Princeton and the Musashi, the night in the Surigao Strait, the escort carriers off Samar, the first kamikaze attack and the end of the Zuikaku off Cape Engaño. The events of the Surigao Strait and of Samar open it too.

- **Sources.** Royal Navy, [Battle Summary No. 40](https://archive.org/details/battlesummaryno40royalnavy) for times, positions, formations and American losses. Bates, [The Battle for Leyte Gulf, vol. V](https://archive.org/details/battleforleytegu05bate) (U.S. Naval War College) for the Surigao Strait. Combined Fleet for the [Musashi](https://www.combinedfleet.com/musashi.htm) and the [Chōkai](https://www.combinedfleet.com/chokai_t.htm), [DANFS](https://ibiblio.org/hyperwar/USN/ships/dafs/DD/dd533.html) for the Hoel.
- **Where sources disagree.** The Royal Navy summary leaves open which battleship fell out in the strait. The view follows Bates: the Fusō was torpedoed at 03:08, the Yamashiro fought on alone. Bates has the Fusō break in two. The wreck found in 2017 lies in one piece, so the text calls her end disputed.
- **Weak points.** One map of 1,200 km holds four battles, so ships look close together on it. Tracks at Samar are reconstructed from a few bearings, and the enemy there is moved closer in 3D. Which plane hit which ship is reconstructed. The Ōyodo, the Mississippi and older Japanese destroyers use models of similar classes. Japanese losses in men are rough for all ships but the Musashi.

### Other battles of steamships

`src/battles/sailing.js` sets up a battle by the clock. `sailing(lat, lon, last)` keeps the ways of all ships: `line` for a column in the wake of its leader, `form` for a new column from a time on, `all` for ships that turn together, `near` and `beside` for ships that keep their place by another one. A ship's log reads `13:00 23 11; 14:08 @34.6,130.2`: time, then course and knots, or the place she reaches by the next entry. `steamBattle()` takes these ways, the plan of the scenes and gunfire by the clock, and hands them to `seaBattle()`. `sinking` as `[from, to, list, trim]` lets a ship capsize or go down by the bow.

New classes stand in `src/steelClasses2.js`, with colours in `paint`. Funnels may stand side by side, and mast kind `r` carries yards and furled sails.

`paths` in the file of a battle replaces the courses in the table of ships, `types` names the kinds of steel ships on the map, `gone` is the phase in which a ship has sunk, `stands` lists ships whose halves stay upright, `sea.beams` the searchlights.

To add a sea battle, write `src/battles/<id>.js` with `seaBattle()` from `build.js` and give its entry in `index.js` `sea:true`. The table of ships holds one line per ship with kind, name (`English~German` where they differ), commander, guns, losses, fallen masts, the phase in which the flag came down and the paint, followed by its course as `phase x y heading`. `grapples` lists ships lying alongside one another and `guns` who fires at whom. `sea` holds the scale, the wind and the swell, light and weather by phase (`sky`) and the camera (`shots`, `views`). `keep` lists the parts of the printed plan that stay visible as [x, y, width, height] (title, inset charts), `printed` is the phase the plan shows. At every other moment clean paper covers the printed ships, so they do not stand beside the moving ones; **Original map** shows the whole sheet. The plan is 4200 px wide, the full resolution of the scan, with the paper levelled and the ink deepened. The thumbnail is a picture of the 3D view. A `.dem` is not needed. A battle without a printed plan gets a chart: an entry in `CHARTS` of `scripts/sea-chart.py`, `plan:{height,drawn:true}` (with `coast:true` if there is land), `printed:0`, one `keep` rectangle over the whole chart and, for hills, `ground`. `sea`, `isles` and `shoals` correct a coast that has changed and draw reefs. `up` is the compass bearing of the top of the plan, so that wind and sun can be given as true bearings. `course(path, …)` in the file of a battle completes the way of a ship, such as a fleet that follows one track. Ships at anchor need `anchored:true`, a night battle `moon` (or `moon:false` when there was none). `shoals`, `land` and `towns` are outlines on the plan that `src/seaLand.js` builds; a fort is a ship of the kind `fort`, a hull without masts has the look `hulk`. `src/fleet.js` moves the ships for map and 3D alike, `src/shipModel.js` builds them, `src/seaView.js` draws the scene. The tests check that ships do not run through one another.

### Water, light and the detail of the ships

All 3D sea battles share one engine, `src/seaView.js`. `seaLight.js` holds the light and the shadows of the clouds, `seaSmoke.js` smoke, fire and splashes, `seaLand.js` the coast, `seaWake.js` the wakes, `seaLife.js` gulls and floating wreckage. Gulls, wreckage, clouds and stars are decoration and follow no source.

The length of a ship on the screen, in points, decides how fine her model is, so zooming counts as well as distance. The limits stand in `draw()`:

| Length | Model |
| --- | --- |
| under 45 | light (level 0) |
| 45 to 150 | simple (1) |
| over 150, at most seven ships, three on a phone | good (2) |
| over 260, destroyers and smaller craft, at most three | medium from `smallCraft.js` (2.5) |
| over 520 or 70% of the width, one steel ship | the model of the ships register (3) |

- A ship keeps her finer model until she is 15% smaller than the limit, so that models do not flicker.
- Levels 2.5 and 3 are built by a worker (`src/fineShipWorker.js`) and come in over half a second. Until then, and without a worker, level 2 stays. Only the last few are kept.
- Ships of wood stop at level 2.
- Calm water mirrors ships and coast on computers, not on phones. A slow device first loses the reflections and the finer models, then gets a smaller picture.
- The Apple TV has the water, sky, light and smoke, but no reflections, long wakes, gulls, wreckage or finer models.

## D-Day and Omaha Beach

Two views show 6 June 1944. [D-Day](https://h3pdesign.github.io/MapHistory/#dday) covers the coast from the Cotentin to the Dives with 47 formations in 13 phases, from the gliders at Pegasus Bridge at 00:16 to midnight. [Omaha Beach](https://h3pdesign.github.io/MapHistory/#omaha) shows one beach with 30 formations, mostly companies, in 12 phases. Both open from their events in the map of the Second World War. The events of the other beaches, the Pointe du Hoc, Sainte-Mère-Église and Pegasus Bridge open the D-Day view (`near` in `src/battles/index.js`).

| Battle | Map | Crop | Size |
| --- | --- | --- | --- |
| D-Day | Drawn by [scripts/dday.py](../scripts/dday.py) from Copernicus heights and [Overture Maps](https://overturemaps.org/) data of December 2026 (OpenStreetMap contributors, ODbL) | 1.50–0.10 W, 49.04–49.585 N | 85 m per unit |
| Omaha Beach | [Carte de France 1:50,000 of about 1950](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_SCAN-50-HISTO), IGN, Licence Ouverte, layer `GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950` | 0.932–0.812 W, 49.337–49.3895 N | 7.3 m per unit |

`held` in a battle file shows the ground an army has taken. Each outline has the same number of points in every stage, so one grows into the next. The types `Airborne`, `Armour` and `Ships` have their own signs, and `foldKey` starts with the legend closed.

- **Sources.** The US Army histories [Omaha Beachhead](https://archive.org/details/OmahaBeachhead), [Utah Beach to Cherbourg](https://archive.org/details/UtahBeachToCherbourg) and [Cross-Channel Attack](https://archive.org/details/CMHPub741CrossChannelAttack), Stacey’s [Victory Campaign](https://ibiblio.org/hyperwar/UN/Canada/CA/Victory/Victory-5.html) for the Canadians, the [Naval Historical Branch](https://britishfriendsofnormandy.org.uk/wp-content/uploads/2019/11/NHB-Neptune-D-Day-bklt-O.pdf) for the fleets, [The D-Day Story](https://theddaystory.com/discover/what-is-d-day/) for the totals and [HistoryOfWar.org](https://www.historyofwar.org/articles/battles_sword_beach.html) for the British beaches.
- **Losses.** Sources differ. The V Corps reported about 2,000 at Omaha, later counts exceed 3,000. German losses are estimates.
- **Weak points.** Positions between known points, the edges of the ground held and the paratroopers’ positions are approximate. The flooded land is derived from low ground in the valleys. Roads, woods and railways of the D-Day map are those of today, without motorways and trunk roads.

## Waterloo

[Open the battle of Waterloo](https://h3pdesign.github.io/MapHistory/#waterloo) or choose Waterloo in **Battles**. Select any of 18 phases, scrub the timeline or play the day at adjustable speed. Hover or tap a formation for command, activity and figures. Click to follow it and click the background to release it. Use the hand button to pan with the left mouse button in either view. The [music](music.md) starts with [The British Grenadiers](https://commons.wikimedia.org/wiki/File:British_Grenadiers.ogg), a 2007 US Army Strings performance (public domain in the US, transcoded to MP3).

The signs of units, place names and ship names grow gently as you zoom in, on the map and in 3D. Where units crowd together, some shrink to plain marks, and place names wait until there is room. In the 3D sea view the names of near ships are larger than those far away.

**Markers** switches between activity, command, campaign strength and final casualties. Figures come from the [campaign order of battle](https://en.wikipedia.org/wiki/Waterloo_campaign_order_of_battle) and [Prussian losses at Waterloo](https://recursos.march.es/culturales/documentos/conferencias/4_54644.pdf?v=459375812#page=99). A dash indicates missing data. **Forces and losses** gives army totals for 18 June only, so they differ from the campaign figures on the markers. Some symbols share a parent formation. Avoid adding counts or treating them as running totals. Command names refer to initial assignments or the operation shown. The [battlefield chronology](https://erenow.org/ww/waterloo-battlefield-guide/15.php) informs the approximate times. Morning and pursuit arrows show directions only. The original map switch hides the animation and labels.

The [1908 plan from J. W. Haweis](https://commons.wikimedia.org/wiki/File:Plan_of_the_Battle_Field_of_Waterloo.jpg) uses the original 5,172 × 3,024 JPEG. Select **1:1** to display one scan pixel per physical display pixel, or **Original map** to hide the overlays. The moving overlay adapts [Craan’s 1816 key](https://commons.wikimedia.org/wiki/File:PLAN_DU_CHAMP_DE_BATAILLE_DE_WATERLOO_(W.B._CRAAN,_1816).jpg) with a cavalry diagonal, defensive squares and the later plan’s three army colours. Formation positions and paths are illustrative. Intervals have equal playback duration, regardless of historical length. Approximate sequence and timing follow [Brown University](https://library.brown.edu/cds/askb/waterloo/battle.html) and the [National Army Museum](https://www.nam.ac.uk/explore/battle-waterloo). The enhanced preview strengthens faint printed lines. The original 2D view retains the unfiltered scan.

[Open Waterloo in 3D](https://h3pdesign.github.io/MapHistory/#waterloo-3d) or select **3D terrain**. The map and formations use the same affine transformation fitted to Hougoumont, La Haye Sainte, La Belle Alliance, Papelotte and Plancenoit. The residual at these five landmarks is about 39 m RMS. The terrain is a modern Copernicus GLO-30 surface from tile N50 E004, including later changes, with 4× default exaggeration and optional contours. No battlefield GIS export is provided. **Action** toggles the crossed swords and artillery directions, which illustrate sectors of combat.

## Land battles in 3D

**3D terrain** lays the historical map over the relief, with troops that march, load and fire. Under **View**, **Landscape** shows woods, villages, rivers and fields under the sky of the hour instead, with mist, rain or snow. **Models** hides troops, guns, obstacles and their fire, so that only the labels stay. Both choices are kept for the next battle. The code: `battleTerrain.js` (view, marching, fire), `battleLand.js` (ground, air, shadows), `battleGrowth.js` (trees and houses), `battleTroops.js` (figures), `battleGuns.js` (guns), `battleWorks.js` (beach obstacles and bunkers), `battles/ranks.js` (formations), `battles/path.js` (movement), `battles/scenes.js` (weather, season, dress and fires of each battle). Light and smoke are shared with the sea battles (`seaLight.js`, `seaSmoke.js`).

**Apple TV** has the same landscape as a third view beside the 3D terrain and the 2D map, and remembers the choice. `scripts/tv-fields.mjs` turns the shaders of `src/battleLand.js`, `battleGrowth.js`, `battleTroops.js` and `seaSmoke.js` into `TV/Field.metal`. `src/tv/fields.js` builds woods, villages, obstacles and figures in the app with the code of the website, and `TV/FieldScene.swift` is the port of `src/battleTerrain.js`. Change a formation or the fire in both places. A slow device goes down the same steps as on the website, except for the one joined picture of map and land. The guns have one level of detail.

- **Woods, villages and water** come from `public/battles/<id>-land.webp`, about 200 KB for all 37. [scripts/battle-land.py](../scripts/battle-land.py) reads them from the map of the battle by colour or by its tree signs, or traces them by hand where the map is an engraving. A new land battle needs a line there and one in `scenes.js`. Streams that begin or end in the open grow thin there. Small woods, streams and hamlets are left out, edges are up to about 100 m off.
- **Light** follows date, place and hour of each phase. Nights are lighter than they were, so that the map can be read.
- **Weather** follows the accounts of the battle where they tell of it: fog at Austerlitz, Jena, Fredericksburg, Chattanooga and Sedan, snow at Eylau and Rivoli, rain at Dresden, the storm over Ligny. Leipzig follows the [reconstruction of the weather of October 1813](http://www.winterplanet.de/1813/Napoleon-1813.html), Gettysburg the [readings of Michael Jacobs](https://celebrategettysburg.com/curb-appeal-copy/), Vitoria's drizzle [warhistory.org](https://warhistory.org/article/battle-of-vitoria-21-june-1813). Elsewhere it is the usual weather of the season, and all amounts of cloud and mist are estimates.
- **Invented:** single trees and houses, fields, the land beyond the edge of the map, the number and exact dress of the figures. One figure stands for hundreds of men, and troops are drawn far larger than they were. Coats have the colour of the army on the map.
- **Omaha Beach** has finer land. [scripts/omaha-land.py](../scripts/omaha-land.py) fetches heights measured by laser and an air photo of 1950 to 1965 from IGN (Licence Ouverte), writes `omaha.dem` with a point every 18 m and colours the grey photo for `omaha-ground.webp`. Run it after `battle-land.py` and `dday.py`. Bushes stand where the photo shows hedgerows. The American cemetery, the airstrip of June 1944 and wrecks are painted over. The sea stays at low tide, 300 yards out. Distances of the obstacles follow Omaha Beachhead, the rest of them is estimated.
- **Speed.** Figures, guns, trees and the ground have finer and lighter forms, chosen by what can be seen. The ground is painted once into a picture. What is out of sight is not drawn, shadows use the lightest form, and the picture rests when nobody touches it. While something moves, the view measures how long its pictures take. A slow device first gets fewer pixels, then no shadows and only light forms, then fewer trees, and at last the historical map (`steps` in `battleTerrain.js`).

## Museum of battles

[The museum of battles](https://h3pdesign.github.io/MapHistory/#battlefields) shows every battle as a model on a table, in 14 halls by period. Turn the table, go through the phases, or lay the old map over the ground. `#battlefields?battle=austerlitz` opens one battle, `?hall=emperor` a hall, `?kind=sea` the sea battles.

The tables are built from the files of the battles, nothing is drawn by hand. `src/battleMuseum/land.js` makes the ground, woods, villages and tin soldiers, `sea.js` the water, coast and ships, `tin.js` the forms, `table.js` what both share. The code is loaded when a battle is opened. The halls show pictures of the tables, `public/battles/tables`. The more ships or formations a battle has, the smaller they are on its table. On the open sea the lines may lie further apart than they did, so that both can be told from each other.

### Flags of the land battles

`src/battles/flags.js` draws the flags for the tables and for the 3D battles, where `src/battleBanners.js` lets them stream with the wind, and says which side carried which (`carried`). They show the pattern of the time, simplified, not the flag of each regiment. Ships fly the ensigns of the sea battles (`flagSheet` in `src/seaView.js`).

| Side | Flag | After |
| --- | --- | --- |
| Marathon, Carthage | none, no flags are known | |
| Rome at Cannae | a boar on a staff, one of the five standards before Marius | Pliny, Natural History 10.16 |
| Hastings | dragon standard; gonfanon with a cross | [Flags in the Bayeux Tapestry](https://penelope.uchicago.edu/~grout/encyclopaedia_romana/britannia/anglo-saxon/flowers/gonfanon.html). The colours are assumed |
| Agincourt | royal arms and Saint George; lilies and the [oriflamme](https://www.luminarium.org/encyclopedia/oriflamme.htm) | the oriflamme had several forms |
| Sweden 1632 and 1634 | crown and GARS on a plain field | [Gush, Swedish army](https://warfare.ueuo.com/Renaissance/21_Swedish.htm). The field follows the names of the brigades, elsewhere it is assumed |
| Emperor, Spain, Bavaria | eagle on yellow, ragged cross of Burgundy, lozenges | [Gush, Imperialists](https://www.warfarewest.x10host.com/Renaissance/17_Imperialist.htm). Who carried which is assumed |
| France | 1794 (second battalions), 1804, 1812, 1815 and 1854 patterns | [1794](https://www.warflag.com/napflags/flaghtml/fran1794.htm), [1804 to 1815](https://tmg110.tripod.com/frarmy3.htm). Vitoria keeps the pattern of 1804, which is assumed |
| Austria | yellow with the double eagle and a border of flames | [Austrian flags](http://uniform-evolution.0catch.com/austria30.html) |
| Russia | cross, corners and orange disc of 1797 to 1803; the colours changed with the regiment | [The trophies of Austerlitz](https://www.napoleon-series.org/military-info/Despeche/Issue1/c_TrophiesofAusterlitz.html) |
| Prussia, Poland, Westphalia, Nassau, Portugal, Mamluks | general forms | general knowledge, no source read |
| Union | 34 stars, from July 1863 on 35 | dates of the flag acts |
| Confederacy | Stars and Bars, Army of Northern Virginia, Hardee, Polk, Bragg and Van Dorn patterns | [Chickamauga blog](https://chickamaugablog.wordpress.com/2016/04/23/flags-flags-and-more-flags-a-confederate-odyssey/) for Shiloh and Chickamauga. For Vicksburg and Chattanooga the split among the divisions is partly assumed |
| 1944 | flags of the United States and Britain, the cross on German vehicles | Troops carried no colours in battle, so the 3D view shows none |

The mound of the Lion at Waterloo, raised after the battle, is taken off the table. The 3D view still has it. Apple TV keeps plain flags in the colour of the army.

- **A new battle** needs a place in `src/battleMuseum/halls.js`: the hall takes it by its war or year, and `moments` names the phase that decided it (counted from 0). Without it the phase with the most fighting is shown. Then run `node scripts/battle_stills.mjs <id>` for its picture. A test tells what is missing.
- **Waterloo** has heights of its own for the table, `public/battles/waterloo.dem`, cut from its terrain by `node scripts/waterloo-grid.mjs`.
- **Not to scale.** Heights are raised, a few figures stand for each formation, ships stand closer together than they did, and at most 24 of them fit on a table. The page says so.
- **The turning points** are our choice from the accounts of each battle.
