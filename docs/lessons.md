# Lessons for schools

[`#lessons`](https://orbiseum.com/#lessons) shows ready history lessons by period. `#lessons?id=rome` opens one, `#lessons?id=rome&answers` with the answers. Each lesson has

- a plan for the teacher: goals, stations in Orbiseum, the course of 45 minutes and a last question with hints,
- a worksheet of two A4 pages for the class: text, picture, four or five tasks and a QR code that leads back to the lesson.

*Print* prints the worksheet alone. With the answers switched on it prints the plan as well. The apps show everything but cannot print. Apple TV has no lessons yet.

## Files

| File | Contents |
| --- | --- |
| `src/lessons/index.js` | The list of lessons, the periods and the course of a lesson |
| `src/lessons/ancient.js`, `middle.js`, `early.js`, `revolutions.js`, `modern.js` | The lessons of a period, loaded when one is opened |
| `src/lessons/page.js`, `sheet.js`, `lessons.css` | The page, the sheet and how it is printed |
| `src/lessons/codes.json` | The QR codes, made by `scripts/lesson-codes.py` |

## Adding a lesson

1. Add a line to `lessons` in `index.js`. `image` is the picture of the card.
2. Add the lesson under its `id` to the file of its period. All texts are pairs, English first.
   - `goals`, `story`: three each. `words`: terms with their meanings, which the task `match` uses.
   - `look`: stations with a question. `flat` is another address for apps without Pro, needed for cities in 3D.
   - `picture`: file, size, caption and credit. Look at it before writing a task about it.
   - `note`: advice for the teacher, where a subject needs care.
3. Run `python3 scripts/lesson-codes.py` (needs `segno`) and `node --test src/lessons/lessons.test.js`.
4. Print it in both languages. It should fit on two pages.

Tasks are written in their right order. The sheet shuffles them, in the same way on every copy.

| `kind` | Task |
| --- | --- |
| `order` | Rows to number: text, then the key of an event, a year or nothing, then a more exact date |
| `map` | Numbered places to assign to names: name, longitude, latitude |
| `match` | The `words` and their meanings |
| `truth` | Statements to tick with a reason. `say` changes the two words *true* and *false* |
| `answers` | One sentence for each row |
| `open` | A question with writing lines, with a `quote` if needed |
| `draw` | An empty box |

## Sources and limits

The lessons repeat what the events, museums and maps of Orbiseum say, whose sources stand there and in the other documents of this folder. The quotations are from Columbus's log in the version of Las Casas, the sermon of Montesinos in his *History of the Indies*, Thucydides 2.37 (in paraphrase) and the minutes of the Reichstag of 23 March 1933. English and German wordings of the first three are our own.

The texts do not follow the curriculum of a certain country or state. The ages are a suggestion.
