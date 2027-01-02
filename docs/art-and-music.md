# Art and music

The tab Art holds 229 works by 136 artists and unknown masters, from the sixth century BCE to 1860, and 72 musicians with 87 works, from the Middle Ages to 1870. Every work and person has a picture or, where no free one was found, initials. The page of a person shows life, teachers and pupils, main works, recordings and people of the same time. `src/personPage.js` builds it for artists, musicians and inventors alike. The slide show leads through whatever the filters leave on the wall.

The same works are events of History of the World. The theme **Culture and art** shows them all. The other themes show them once "Art and music" is chosen among the topics of the page Events, which is off at first. A search that finds nothing else also finds them while the switch is off.

## The museum

The works hang in twenty halls, by period and school. `data/art/hang.txt` names the halls with the colour of their wall, their frame and introduction, and below each its works in the order in which they hang, with kind and size. `python3 scripts/art_hang.py` puts this into `public/art/art.json`. A new work needs a line there.

- `src/museums.js` lists the museums of the site. The section on the start page and the row at the top of each museum (`museumNav`) come from it. A new museum needs a line there and the row on its page.
- `src/museumWings.js` sorts them into the six wings of the museum building on `#start?museums`. A new museum also needs its place in one wing, a line in `tries` (the one thing to do there) and a line in `scripts/museumBuilding/rooms.js`, which furnishes its room. Then `node scripts/museum-building.mjs` draws the building again in 3D (about half an hour without a graphics card): `public/start/building-*.webp`, open for that page, upright for phones, each wing by itself, and under its roofs for the front of the start page. `src/museumBuilding.js` holds the measures of the building, and lays the names and the areas to tap over these pictures. `#start?museums&wing=science` opens a wing.
- `src/museum.js` and `src/museum.css` build halls, labels, plinths, glass cases and the plan of the halls for any section. `src/art.js` adds frames and sizes, `src/pictureZoom.js` the enlarging in the large view, `src/trueSize.js` the drawing beside a visitor or a hand.
- The slider beside the plan of the halls (`sizeSlider` in `src/museum.js`) makes everything on show in all museums, and in the gallery of ships, from 60 to 180 percent of the usual size. It sets `--show` on the page. A style sheet that gives a thing in a hall its size multiplies it with `--show`, and `--stand` follows a little for plinths and gaps. The size is kept for the next visit.
- On the wall a larger work is a larger picture, but evened out (`onTheWall` in `src/art.js`). The true proportion stands on the page of the work.
- The page of a work and the large view show it as in the hall, but large and without the room: in its frame, or free on a plinth or under glass, with its label. The works below it stand and hang the same way (`display` in `src/museum.js`, for any section).
- Statues, vessels and most altarpieces are freed from the background of their photograph by `scripts/art_cut.py`, small for the halls and up to 1200 pixels for their pages. Outlines drawn by hand help where the program fails, and doors taken at a slant are set straight. The credit says that the picture is cut out. Paintings with arches lose the blank corners of their photograph, and diptychs and triptychs get a frame for each panel (`PANELS`). The cut pictures stay under the licence of the photograph. What cannot be cut out cleanly stands there as a model: the Pergamon Altar, Trajan's Column, the pulpit in Pisa, the Angelic Salutation and the Altar of the Holy Blood.
- Frames are drawn for the period and are not those of the museums. Wall paintings sit in a moulding of plaster.
- Sizes are given as height by width. On 27 December 2026 they were compared with Wikidata: 166 agree within 3.5 percent. Where Wikidata has none or another one, the size is shown only if a museum or the easel texts below support it, or the picture shows that Wikidata means the frame, one panel, another version or has exchanged height and width. All others carry `~` and only decide how large the work hangs.

### Works in 3D

What cannot be freed from its photograph, or is too large for one, stands as a model that visitors turn by hand. The photograph is one tap away.

- `src/artModels.js` lists these works by their id and holds the view of a page: `ID:async()=>(await import('./sculptures/NAME.js')).build()`. In `data/art/hang.txt` such a work is a statue (`o`).
- `build()` gives `{group,box,look:[angle,height,zoom],level,note,sources,stops,ready,dispose}`: metres, y up, standing on y=0, with materials of its own. `level` is one of `src/certainty.js`. `note` (English, German) says what is measured, reconstructed and simplified, `sources` are pairs of text and address.
- `stops` are the details that "Look around" goes through: `{name,text,eye,at}`, or `path(t)` that gives `{eye,at}` for t from 0 to 1 and `long` in milliseconds.
- A work with many parts can also give, all optional: `chapter` for its stops (then "All parts" lists them and the text stands below the picture), `more` (what research says or doubts), `place` (link and its text), `count`, `state`; and for the model `pick(ray)` (which stop a tap opens), `focus(index)` and `states:{list,now,show(id)}`.
- `src/artStage.js` shows a model. It draws only when something moves and the shadows once. A model with textures that arrive later calls what it was given in `ready(redraw)`. Where a state of the work needs another space, `model.room` gives it (bounds, light, lens, first view). With `model.walk` one can walk through the work at eye level (`src/artWalk.js`): `height(x,z)` gives the ground, or null where nobody can stand.
- `scripts/art-model-pictures.mjs` draws the pictures for the halls and lists from the model. Run `scripts/art_hang.py` afterwards.
- `src/sculptures/kit.js` has what models share: marble, mouldings, Ionic columns, walls in relief, statues. Figures are carved by `scripts/sculpt`: `figure.py` builds bodies, clothes, horses, wings and snakes from distances, `poses.py` puts them into poses, and one file per work (`pergamon.py`) places them and writes `public/art/models`. A relief is two pictures, the directions of its surface and its heights.
- Pergamon Altar: measures after Hoepfner (1996) and the museums, listed on its page. The figures follow the types and the order on the friezes, they are no copies of the slabs. `python3 scripts/sculpt/pergamon.py` carves both friezes and the roof figures in about four minutes, `--fast` is for a look, `--only ROW` for one side, `--roof` for the roof figures only.
  - `pergamonFigures.js` holds the texts in both languages: 80 groups of the great frieze, 25 scenes of the frieze in the court, the parts of the building and the places. The metres at the beginning of a line are those of `pergamon.py`. Move a figure there, and its line moves too. Names not agreed on say so in their third text. Written on the cornice is only what has a Greek name in its line.
  - `pergamon.js` shows four states: the altar alone, on the castle hill, in the hall in Berlin (measures from the press papers of the museum, walls and ceiling simplified) and the remains today. In Berlin the three other sides hang on the walls of the hall in their old order.
  - `pergamonHill.js` loads only for the hill and the remains. `scripts/sculpt/pergamon_hill.py` writes its heights (Terrain Tiles on AWS, SRTM) and ruined walls (OpenStreetMap). The great buildings stand on their ruins, their look is reconstructed; houses, trees and the line of the castle wall are free. Trajan's temple is missing, as it is 300 years younger than the altar.
- Pulpit in Pisa (`pisa.py`): 4.65 m high, reliefs of 85 by 113 cm, the rest read off photographs. Angelic Salutation (`stoss.py`): painted wood. `paint()` gives each part of a figure a number, and `PALETTE` in `stoss.js` its colour.
- Altar of the Holy Blood (`riemenschneider.py`): about 9 m high, limewood without paint. `crumple()` breaks the robes into sharp folds and gives the wood seven shades, dark in the depths.
- Trajan's Column: `src/sculptures/trajan.js` builds it, `trajanScenes.js` holds the texts of 155 scenes and 13 parts in both languages, `trajanBand.json` where scenes and ledges lie, `public/art/trajan` the pictures. The scripts are not in the repository, they lie in the project files (`tools/trajans-column`).
  - Measures: base 6.155 m, shaft 26.5 m, 35.07 m to the platform, drums, 185 steps and windows after Martines and Coulston in *Columna Traiani* (2017) and the University of St Andrews. The windows of the stair served as a check of the winding: they fall within a few centimetres of their place.
  - Relief: the photographs of Conrad Cichorius (1896 to 1900) after plaster casts, in the public domain, from the reprint scanned as [TrajansColumn](https://archive.org/details/TrajansColumn). Only his photographs are used, no text or other picture of that book. They are joined into one band. The depth is worked out from the light, so it is an estimate. From afar one picture serves all, near by 93 sharper ones load as needed, at most 22 at a time, 10 on phones.
  - Base and capital: engravings by Piranesi (Image courtesy of the University of Tokyo General Library, cut out and changed) and, for three sides, by Pietro Santi Bartoli (1672, Getty Research Institute). Which of his pictures belongs to which side is a guess.
  - Estimated: eagles, both statues, the inner core of the stair, Trajan's height.
  - Scenes are numbered as Cichorius did. Texts are our own, after his commentary, Pollen (1874), Coulston and Cassius Dio.

## At the easel

Under "At the easel" an artist paints one of the works, layer by layer, while the story, the pigments and a map stand beside it. `src/ateliers/index.js` lists these works by their id, and a file each holds chapters, layers and the studio. `src/atelier.js` shows the scene and `src/painting.js` paints: it works out how each layer looks from the finished picture and uncovers it with computed brush strokes. The link is `#art?paint=ID`. `src/paintersAtWork.js` is the row that shows the painters on the start page and above the works and artists of this section, where Vermeer comes first. In lists and on the page of an artist a brush marks the paintings that have a studio, and there a tap on the picture opens it.

- The studio comes from historical pictures and is changed for the scene, which the first chapter says.
- **Vermeer, Girl with a Pearl Earring.** The studio is that of his Art of Painting. Order of work, layers and pigments follow Vandivere, Wadum and Leonhardt, [The Girl in the Spotlight](https://doi.org/10.1186/s40494-020-0359-6), Heritage Science 8 (2020). Life and history of the picture: [Mauritshuis](https://www.mauritshuis.nl/en/our-collection/artworks/670-girl-with-a-pearl-earring), [Essential Vermeer](https://www.essentialvermeer.com/chronology.html), Encyclopedia.com. The look of the green curtain is a guess.
- The pictures are made by `scripts/ateliers/*.py`, the maps by `scripts/atelier_maps.py`.

### Add a painting

1. Choose a picture of the painter at work in the public domain, best a self-portrait. No photographs of real people. If there is none, use the portrait of the Art section: `left` or `right` in `studios.json` adds a wall beside it, `stand` a wooden easel, `fade` blends the edge into the wall, `oval` and `arch` fill the corners of an oval or arched portrait, and `dots` blurs those of an engraving, which also makes the file smaller.
2. Describe the cutout, the arm and the canvas in `data/art/ateliers/studios.json` and the layers in `regions.json`, then run `scripts/ateliers/studio.py` and `parts.py`. They write `public/art/atelier/ID`, `src/ateliers/rooms.json` and `src/ateliers/outlines`.
3. Write the chapters in `src/ateliers/NAME.js` with `story()`, with `detail` or `details` for the note "Good to know" below a chapter: size, technique and place of the picture in the first, then only knowledge that the chapter does not give. Add the work to `src/ateliers/index.js`, also to `easels` for the start page. Then make its two covers there with `scripts/ateliers/covers.mjs` and look at them, some studios need a view of their own.
4. `node --test src/atelier.test.js` finds missing layers, pictures and texts. Look at every chapter, above all at the arm.

### Studios and sources of the other paintings

The studio pictures come from Wikimedia Commons and are changed. All are in the public domain or CC0, except the photographs of the portraits of Watteau and Constable (CC BY-SA 4.0). All paintings but the Vermeer have eight chapters.

| Painter | Studio picture | Sources of the text, besides Encyclopedia.com |
| --- | --- | --- |
| Leonardo | Cesare Maccari, Leonardo paints the Mona Lisa, 1863 | Louvre (Focus), Physics World on the C2RMF study |
| Raphael | Ingres, Raphael and the Fornarina, 1814 | Vatican Museums, ColourLex |
| Titian | Joseph Nicolas Robert-Fleury, Titian painting his last work | El arte del poder (Acción Cultural Española), German History in Documents, Artble |
| Anguissola | Self-Portrait at the Easel, Łańcut | World History Encyclopedia, EBSCO, Smarthistory |
| Artemisia Gentileschi | The painting itself | Royal Collection Trust |
| Rembrandt | The Artist in his Studio, 1628, panel turned | Rijksmuseum (Operation Night Watch), University of Amsterdam |
| Leyster | The painting itself | National Gallery of Art |
| Zurbarán | Saint Luke before the Crucified | Museo del Prado |
| Poussin | Self-portrait, 1650 | Smarthistory, Fitzwilliam Museum, Utpictura18 |
| Velázquez | The painting itself | ColourLex |
| Hogarth | Self-portrait at the easel | National Gallery |
| Carriera | Self-portrait with the portrait of her sister | Dictionary of Pastellists, National Museum of Women in the Arts |
| Vigée Le Brun | Self-portrait, 1790, Uffizi | Fashion History Timeline (FIT), Metropolitan Museum |
| Ingres | Ingres as a Young Man | Fondation Napoléon |
| Goya | Self-portrait in the Studio | Museo del Prado |
| Friedrich, Wanderer | Kersting, Friedrich in his Studio, 1811 | National Gallery, Staatliche Museen zu Berlin, Hamburger Kunsthalle |
| Friedrich, Monk by the Sea | Self-portrait in chalk, 1800, Statens Museum for Kunst | Staatliche Museen zu Berlin (restoration 2013 to 2016, room texts 2024) |
| Friedrich, Chalk Cliffs | Kersting, Friedrich in his Studio, 1811 | Kunst Museum Winterthur, German History in Documents, The History of Art, The Eclectic Light Company |
| Courbet | The Painter's Studio, cropped | Fondation Napoléon |
| Bonheur | Georges Achille-Fould, Rosa Bonheur in her studio, 1893 | Metropolitan Museum, National Gallery, Royal Collection Trust |
| Ivanov | The Studio of Alexander Ivanov in Rome, 1830s | UCL Discovery (Davidson), Arthive, The Moscow Times |
| van Eyck | Portrait of a Man, 1433, probably a self-portrait | National Gallery |
| Botticelli | Himself in the Adoration of the Magi, c. 1475 | Finestre sull'Arte |
| Dürer | Self-portrait, 1500 | Web Gallery of Art, Lutheran Reformation |
| Holbein, Ambassadors | Self-portrait, drawing | National Gallery |
| Holbein, Hermann von Wedigh | Self-portrait, drawing | Metropolitan Museum, Margolis, [The Book Half Open](https://press.ici-berlin.org/doi/10.37050/ci-23/margolis_the-book-half-open.html) (2022) |
| Holbein, Edward VI | Self-portrait, drawing | National Gallery of Art, Web Gallery of Art |
| Bruegel | The Painter and the Buyer, c. 1566, without the buyer | Kunsthistorisches Museum (bruegel2018.at) |
| El Greco | Portrait of an Old Man, perhaps himself | The History of Art, Bangalore Review |
| Caravaggio | Portrait drawing by Ottavio Leoni | National Gallery |
| Rubens | Self-portrait, 1623 | Smarthistory |
| Hals | Copy after a self-portrait | The History of Art, Studio International |
| Ruysch | Portrait by Godfried Schalcken | National Museum of Women in the Arts, The Art Story |
| Watteau | Pastel by Rosalba Carriera, 1721, Musei Civici Treviso, photograph CC BY-SA 4.0 | Metropolitan Museum, Rodama |
| Stubbs | Self-portrait | National Gallery |
| Wright of Derby | Self-portrait, c. 1765 | National Gallery |
| David | Self-portrait, 1794 | Fondation Napoléon, University of Utah Pressbooks |
| Turner | Self-portrait, c. 1799 | National Gallery |
| Constable | Portrait by Daniel Gardner, 1796, photograph by Stephencdickson, CC BY-SA 4.0 | National Gallery |
| Bellini | Portrait of the Art section, `public/art/artists` | National Gallery |
| Giorgione | Portrait of the Art section, `public/art/artists` | Finestre sull'Arte |
| Michelangelo | Portrait of the Art section, `public/art/artists` | National Geographic, Colalucci (University of Bologna) |
| Cranach | Portrait of the Art section, `public/art/artists` | Cranach Digital Archive (DE_KSVC_M417) |
| Tintoretto | Portrait of the Art section, `public/art/artists` | Save Venice |
| Veronese | Portrait of the Art section, `public/art/artists` | The Art Post Blog |
| Arcimboldo | Portrait of the Art section, `public/art/artists` | Skokloster Castle |
| Fontana | Portrait of the Art section, `public/art/artists` | Antiques Trade Gazette (second portrait, 2023) |
| Carracci | Portrait of the Art section, `public/art/artists` | Apollo Magazine |
| van Dyck | Portrait of the Art section, `public/art/artists` | The History of Art, after Ducos, Louvre 2023 |
| Steen | Portrait of the Art section, `public/art/artists` | Smarthistory |
| Murillo | Portrait of the Art section, `public/art/artists` | DailyArt Magazine |
| Claude | Portrait of the Art section, `public/art/artists` | National Gallery |
| Chardin | Portrait of the Art section, `public/art/artists` | National Gallery |
| Fragonard | Portrait of the Art section, `public/art/artists` | Wallace Collection, Artnet |
| Liotard | Portrait of the Art section, `public/art/artists` | Apollo Magazine, Meer |
| Gainsborough | Portrait of the Art section, `public/art/artists` | National Gallery (Egerton 2000) |
| Kauffmann | Portrait of the Art section, `public/art/artists` | The Art Story, Bavarian State Painting Collections |
| Menzel | Portrait of the Art section, `public/art/artists` | Staatliche Museen zu Berlin, Art at Berlin |
| Bryullov | Portrait of the Art section, `public/art/artists` | Russian Museum, Russian Life |

**Good to know.** Sizes, materials and most facts of the notes come from the museums: National Gallery (catalogues by Campbell 1998, Egerton 2000 and Foister 2024 for van Eyck, Hogarth, Stubbs, Wright, Constable, Turner and Holbein), Uffizi, Louvre (Focus on the Mona Lisa, restoration of Liberty), Metropolitan Museum, National Gallery of Art, Prado, Rijksmuseum (Operation Night Watch), Mauritshuis, Kunsthistorisches Museum, Bavarian State Painting Collections, Wallace Collection, Malmaison, Musée de l'Armée, Staatliche Museen zu Berlin, Kunst Museum Winterthur, Tate, Tretyakov Gallery Magazine and C2RMF (press file on the Burial at Ornans). Besides these: Finestre sull'Arte (plants of the Primavera, after Moggi), Smarthistory, DailyArt Magazine, The Eclectic Light Company, Dictionary of Pastellists, The History of Art and The Moscow Times. Well-known events, such as thefts, loans and later copies, are from general knowledge and were not checked one by one.
| Géricault | Portrait by Horace Vernet, c. 1822 | Paris Atlas |
| Delacroix | Self-portrait, c. 1837 | The History of Art, Smithsonian Magazine |
| Spitzweg | Self-portrait, c. 1842 | Bavarian State Painting Collections, Berliner Zeitung |
| Millais | Self-portrait | Tate |

- The order of work is a reconstruction. Pigments not proven for a painting are those usual at the time. The last chapter says so.
- Some well-known details, such as quotations, come from general knowledge without a page that was read for them.

## Into the depth

Under "Into the depth" six paintings can be entered. Each is a lesson in short steps about one means by which a flat picture looks deep: perspective (Leonardo), a second spot (Holbein), size and height in the picture (Bruegel), one candle (La Tour), light and shade (Vermeer), haze (Friedrich). The idea comes from [How paintings look deep](https://iamtechartist.com/how-paintings-look-deep/), which h3p named; texts, scenes and code are our own. `src/depths/index.js` lists the works, a file each holds the steps, `src/depth.js` shows the page and `src/depthStage.js` the scene.

- The painter's eye stands at the origin and one unit is the width of the picture. For each point a layer stores its nearness, 1 on the canvas and 0 infinitely far away. On any flat surface nearness changes evenly across the picture, so floors, walls and tables are given by three points. From the eye the scene always looks like the painting, however deep it is.
- `scripts/depth/*.py` makes the layers from outlines drawn by hand, `relief.py` holds the shared parts. It needs Python with numpy, opencv, scipy and Pillow. The scripts for the Milkmaid and the Wanderer also need a cut-out of the figure (see the statues above). They write `public/art/depth/ID`.
- **The depth is our reconstruction.** Only the room of the Last Supper follows from its lines. In landscapes the distances are compressed. Backs and everything hidden are filled in with the surrounding colours. The page says so.
- A new light multiplies the painted colours by the ratio of new to old light and, the further it moves, turns to colours without the painted shade.
- A new lesson: write the script, add a file in `src/depths` with `scene` and `steps`, add the work to the index. `node --test src/depths.test.js` finds missing pictures and texts. Look at each step, also at the ends of the sliders and the limits of the view.

Sources: Last Supper: [webexhibits.org](https://www.webexhibits.org/arrowintheeye/window4.html) (vanishing point, nail hole, height of the eye). Milkmaid: press release of the Rijksmuseum of 8 September 2022, [essentialvermeer.com](https://www.essentialvermeer.com). Hunters: [Kunsthistorisches Museum](https://www.khm.at/en/object/327). Ambassadors: [National Gallery](https://www.nationalgallery.org.uk/paintings/hans-holbein-the-younger-the-ambassadors).

## Sources

- Which works and people appear was chosen for this atlas, and every text was written for it. On 25 December 2026 the dates, places, museums and statements were compared with the sources below, not with Wikipedia:
  - The lives and works of 190 of the 208 named people with their articles at [Encyclopedia.com](https://www.encyclopedia.com), which holds several printed encyclopedias. The others with pages of museums, archives and journals. Each person's page links its source, and `data/art/lives.txt` lists them all.
  - Years, makers, museums, birth and death of all works and people with the records of Wikidata.
  - The sixteen works in the [National Gallery](https://www.nationalgallery.org.uk) with its own pages, and doubtful works with the pages of the Louvre, the Kunsthistorisches Museum, the Bavarian State Painting Collections, the British Museum, the National Gallery of Art, the Cranach Digital Archive, Thorvaldsens Museum and others.
  - Many ancient and medieval works without a named artist with [Smarthistory](https://smarthistory.org) and Encyclopedia.com.
- Where people were born and died and who taught whom comes from Wikidata, corrected by hand. Places and teachers that are only guessed are left out.
- Museums, their places and websites, pages about single works and the addresses at [Google Arts & Culture](https://artsandculture.google.com) come from [Wikidata](https://www.wikidata.org) (CC0). Where Wikidata knows none, `g:` in the data line names the page by the path after the domain (`g:asset/NAME/CODE`, `g:entity/m0…`), found by hand. Some of these pages show an old photograph of the work. Without either the link opens a search and says so.
- Pictures of works are at most 1280 pixels, their previews 800 by 480, portraits 720 and their faces 288. The previews of dark paintings are lifted (`lighter` in `scripts/art.py`), the large pictures stay as they are.
- Pictures come from [Wikimedia Commons](https://commons.wikimedia.org), only those in the public domain or under CC0, CC BY or CC BY-SA. The author, the licence and a link to the file stand below each picture. Hermann von Wedigh and Edward VI by Holbein come from the open collections of the Metropolitan Museum and the National Gallery of Art.
- The fuller lives, stations and further works of the 72 musicians were written with the page each of them links. Some well-known dates that these pages leave out come from general knowledge. Further works are not events of the globe.
- The recordings on the pages of musicians are those of the background music, see [Music](music.md).

## Limits

- Not every sentence has a source. What a picture shows was described from the picture, and details that an encyclopedia does not mention, such as anecdotes about a single work, may still come from general knowledge.
- Encyclopedias differ on many early dates. The atlas then keeps the date of the museum.
- A work is placed where it was made or first stood, not where it is today. For many ancient works only the place where they were found is known.
- Years with "c." are estimates, and scholars often differ by decades.
- Many ancient portraits, and some later ones, were made long after the person's life.
- The choice follows European art and is short by nature. Architecture appears only with a few monuments.

## Format

The text files are in `data/art`. Lines beginning with `# ` are remarks.

| Line | Meaning |
| --- | --- |
| `#kind artist` | What follows: `artist` or `musician`. `writers.txt` belongs to the theme of Goethe and Schiller and is read by `scripts/weimar.py`. |
| `#period baroque` | One of antiquity, medieval, renaissance, baroque, enlightenment, romanticism, realism |
| `@key\|Wikidata id\|name\|German name\|born\|died\|text\|German text` | A person. The works that follow are theirs. `c. 1240~um 1240` gives both languages. |
| `id\|year\|place\|museum\|name\|German name\|text\|German text` | A work of art. `~` before the year means about, `!` after it marks the works to see first. The place is a key of `data/history-places*.txt`, the museum one of `museums.txt` or `street`. |
| `*year\|place\|name\|German name\|text\|German text` | A piece of music |

`lives.txt` adds `key|born in|died in|teachers|source` for each person. `data/details-musicians.txt` holds the second part of the life, the stations and further works of every musician and describes its own format. `python3 scripts/details.py` builds `public/art/musicians.json` from it.

Further fields can follow: `file:Name.jpg` for another picture on Commons or `file:none`, `own:` with the address of a museum page for a picture downloaded by hand from its open collection (CC0), which `art.py` then leaves alone, `face:x y size` for the round portrait, `listen:id` for recordings in `src/pieces.json`, and `=year event title` when History of the World has the event already. `events.txt` lists more events that belong to the theme.

`python3 scripts/art.py FOLDER` writes `public/art`, then `python3 scripts/history.py` and `python3 scripts/introductions.py` renew the events. `src/art.js` is the section, `src/artData.js` joins it with the events.
