# Napoleonic Battles

[Open the nine battles](https://h3pdesign.github.io/MapHistory/#battles) or choose the **Battles** tab. The overview leads to Marengo (1800), Austerlitz (1805), Jena (1806), Eylau (1807), Wagram (1809), Salamanca (1812), Borodino (1812), Leipzig (1813) and Waterloo (1815). The list in the top bar switches between them. Each battle has its own link, such as [#austerlitz](https://h3pdesign.github.io/MapHistory/#austerlitz), and opens in 3D with [#austerlitz-3d](https://h3pdesign.github.io/MapHistory/#austerlitz-3d). **Map colours** sets the plans to their original colours, slightly darkened (the default), green, parchment, blue or grey in 2D, in 3D and on the overview. **Original map** still shows the untouched scan.

The eight plans added to Waterloo come from A. K. Johnston, *Atlas to Alison’s History of Europe* (Edinburgh 1852), in the [David Rumsey Map Collection](https://www.davidrumsey.com/). The maps are in the public domain. The scans are © Cartography Associates, so check the collection’s terms before reusing the files in `public/battles`. Each plate was straightened on its printed border and fitted to WGS 84 with villages and bridges:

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

To add a battle, create `src/battles/<id>.js` in the compact form of the existing files, list it in `src/battles/index.js` and `src/main.js`, and add `<id>.webp` (3,600 px wide), `<id>-thumb.webp` and `<id>.dem` to `public/battles`. `npm test` checks the data.

## Waterloo

[Open the battle of Waterloo](https://h3pdesign.github.io/MapHistory/#waterloo) or choose Waterloo in **Napoleonic Battles**. Select any of 18 phases, scrub the timeline or play the day at adjustable speed. Hover or tap a formation for command, activity and figures. Click to follow it and click the background to release it. Use the hand button to pan with the left mouse button in either view. The music button plays [The British Grenadiers](https://commons.wikimedia.org/wiki/File:British_Grenadiers.ogg), a 2007 US Army Strings performance (public domain in the US, transcoded to MP3). Music is off by default and stops on leaving Waterloo.

**Markers** switches between activity, command, campaign strength and final casualties. Figures come from the [campaign order of battle](https://en.wikipedia.org/wiki/Waterloo_campaign_order_of_battle) and [Prussian losses at Waterloo](https://recursos.march.es/culturales/documentos/conferencias/4_54644.pdf?v=459375812#page=99). A dash indicates missing data. **Forces and losses** gives army totals for 18 June only, so they differ from the campaign figures on the markers. Some symbols share a parent formation. Avoid adding counts or treating them as running totals. Command names refer to initial assignments or the operation shown. The [battlefield chronology](https://erenow.org/ww/waterloo-battlefield-guide/15.php) informs the approximate times. Morning and pursuit arrows show directions only. The original map switch hides the animation and labels.

The [1908 plan from J. W. Haweis](https://commons.wikimedia.org/wiki/File:Plan_of_the_Battle_Field_of_Waterloo.jpg) uses the original 5,172 × 3,024 JPEG. Select **1:1** to display one scan pixel per physical display pixel, or **Original map** to hide the overlays. The moving overlay adapts [Craan’s 1816 key](https://commons.wikimedia.org/wiki/File:PLAN_DU_CHAMP_DE_BATAILLE_DE_WATERLOO_(W.B._CRAAN,_1816).jpg) with a cavalry diagonal, defensive squares and the later plan’s three army colours. Formation positions and paths are illustrative. Intervals have equal playback duration, regardless of historical length. Approximate sequence and timing follow [Brown University](https://library.brown.edu/cds/askb/waterloo/battle.html) and the [National Army Museum](https://www.nam.ac.uk/explore/battle-waterloo). The enhanced preview strengthens faint printed lines. The original 2D view retains the unfiltered scan.

[Open Waterloo in 3D](https://h3pdesign.github.io/MapHistory/#waterloo-3d) or select **3D terrain**. The map and formations use the same affine transformation fitted to Hougoumont, La Haye Sainte, La Belle Alliance, Papelotte and Plancenoit. The residual at these five landmarks is about 39 m RMS. The terrain is a modern Copernicus GLO-30 surface from tile N50 E004, including later changes, with 4× default exaggeration and optional contours. No battlefield GIS export is provided. **Action** toggles the crossed swords and artillery directions, which illustrate sectors of combat.
