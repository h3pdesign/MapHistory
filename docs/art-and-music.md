# Art and music

The tab Art holds 227 works by 136 artists and unknown masters, from the sixth century BCE to 1860, and 72 musicians with 87 works, from the Middle Ages to 1870. Every work and person has a picture or, where no free one was found, initials. The slide show leads through whatever the filters leave on the wall.

The same works are events of History of the World. The theme **Culture and art** shows them all. The other themes show them once "Art and music" is ticked on the page Events, which is off at first. A search that finds nothing else also finds them while the switch is off.

## Sources

- Which works and people appear, and every text, was chosen and written for this atlas. The texts come from general knowledge and were not checked line by line against outside sources.
- Museums, their places and websites, pages about single works and the addresses at [Google Arts & Culture](https://artsandculture.google.com) come from [Wikidata](https://www.wikidata.org) (CC0). Where Wikidata knows no address there, the link opens a search and says so.
- Pictures come from [Wikimedia Commons](https://commons.wikimedia.org), only those in the public domain or under CC0, CC BY or CC BY-SA. The author, the licence and a link to the file stand below each picture.
- The recordings on the pages of musicians are those of the background music, see [Music](music.md).

## Limits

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

Further fields can follow: `file:Name.jpg` for another picture on Commons or `file:none`, `face:x y size` for the round portrait, `listen:id` for recordings in `src/pieces.json`, and `=year event title` when History of the World has the event already. `events.txt` lists more events that belong to the theme.

`python3 scripts/art.py FOLDER` writes `public/art`, then `python3 scripts/history.py` and `python3 scripts/introductions.py` renew the events. `src/art.js` is the section, `src/artData.js` joins it with the events.
