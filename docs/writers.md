# Museum of writers

[The museum of writers](https://h3pdesign.github.io/MapHistory/#writers) shows 68 writers in ten halls, from the minnesingers to Herta Müller, with portraits and a shelf of their books. Theodor Fontane has a room of his own. "Writers in German" include those of Austria, Switzerland, Prague and Czernowitz. In the last hall hang three guests from England: Shakespeare, Austen and Dickens.

`#writers?writer=goethe` opens a writer, `?hall=6` a hall, `?writer=fontane&poem=tay` one of Fontane's ballads.

| File | Contents |
| --- | --- |
| `data/writers.txt` | The writers: lives, works, places, friends, sources. The head of the file explains the format |
| `data/fontane.txt` | Fontane's stations of life, novels, places of the walks, and three ballads with an English version |
| `data/chronology-writers.txt` | Events of literature on the globe, with places in `data/history-places-writers.txt` |
| `src/writers.js`, `src/fontaneRoom.js` | Halls, pages of the writers, Fontane's room |
| `public/writers` | What `scripts/writers.py` builds from them |

## Adding a writer

1. Write a block in `data/writers.txt`. The number of the hall stands in its first line, the halls themselves in `src/writers.js`.
2. Run `python3 scripts/history.py` if there are new events, then `python3 scripts/writers.py FOLDER`. The folder keeps the pictures loaded from Wikimedia Commons. Without a folder only the texts are built again.
3. Look at the portrait. `#x,y,width` behind the name of the file chooses the part to show.

An event is linked by its year and English title, so a renamed event must be renamed here too. A test finds it.

## Sources

- Lives and dates: Deutsche Biographie (the pages of the writers in German link to their entries), museums and societies of the writers, compared with Wikidata.
- Portraits: Wikimedia Commons, only public domain, CC0, CC BY and CC BY-SA. Name and licence stand below each picture.
- Sentences by the writers come only from those who died before 1956 and were compared with editions of their works, or with books that quote them, in Project Gutenberg and the Internet Archive. Hans Sachs, Droste-Hülshoff and Ebner-Eschenbach stand in the wording of those editions.
- Fontane's ballads follow the Gedichte in the edition of 1908. The English lines were made for this museum and do not rhyme.
- Map of the walks: relief and waters of today, as on the globe.

## What is unsure

- The choice of writers is ours.
- Portraits of the Middle Ages were painted long after the poets died. The page says so.
- Kurt Tucholsky and Michael Ende have no portrait: we found none that is free to use.
- Many years of the Middle Ages, and the births of Sebastian Brant and Sophie von La Roche, are uncertain and marked "c.".
- The bindings are invented. Only their style follows the year: leather until 1839, cloth stamped in gold until 1919, then plain linen (`binding` in `src/writers.js`). Medieval works were written by hand and had no such books.
- The books on the picture of the start page are drawn by `scripts/museumCovers/books.js`.
