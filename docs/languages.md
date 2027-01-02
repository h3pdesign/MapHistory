# Languages

Orbiseum is written in English and German. French, Spanish and Danish are added on top, from `src/languages/*.txt`.

## New texts

Write them in English and German as always. Nothing else is needed: a text without a translation shows in English to French, Spanish and Danish visitors, and nothing breaks. If you change an English text that is translated already, its line in `src/languages` no longer fits and the new English text shows until someone translates it.

## How it works

Each line of `src/languages/*.txt` holds `English|French|Spanish|Danish`. The English text is the key. A template such as `` `${n} castles` `` has the key `{} castles`; a translation that needs another order numbers the values, `{2}` before `{1}`, and may then leave one out, such as the English ending of “4th”. A word with two meanings gets a second line with the German one behind it, `Mercury@Merkur`. `#` begins a remark, `\n` stands for a new line.

`scripts/languages.mjs` is a plugin of the build. It finds each choice between the two languages in `src`, such as `language==='de'?de:en`, `names[german]` or `row[language]`, and leads the result through `say()` in `src/i18n.js`, which looks it up. So no page has to know the other languages. In English and German `say()` returns at once.

The plugin recognises `language`, `lang`, `german` and constants made from them. A comparison with `'en'` would give other languages the German text, so always ask for `'de'`.

A visitor who has not chosen a language gets that of a French, Spanish or Danish browser. The iPhone, iPad and Vision Pro app follows the language of the device in the same way; the Mac app starts in English or German. The browser loads only the texts of the language in use. Apple TV, workers and tests know English and German only. Stories and museums are still read aloud in English.

Long texts that only one page shows go into `src/languages/pages/` under the name of its module or folder: `pages/science.txt` for `src/science.js`, `pages/lessons.txt` for `src/lessons/`. They are fetched when that page is opened. Texts of data belong to the data: `pages/campaigns/rome.txt` comes along when `read()` of `src/vectorMap.js` fetches `public/campaigns/rome.json`. Dates such as “14 October 1066” or “from spring 414 BCE” need no line.

## Finding what is missing

Start the site with `COLLECT_TEXTS=1 npm run dev` and define `globalThis.collectText=(text,parts)=>{…;return text}` before the page loads. It is called with every text shown without a translation, and with the fixed parts of a template.
