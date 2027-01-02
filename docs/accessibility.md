# Large text, keyboard and screen readers

## Text size

Settings offers 100, 115, 130 and 150 %. Without a choice, the page follows the standard text size of the browser, and on iPhone and iPad the text size of the device.

Style sheets keep plain pixels. `scripts/text-size.mjs`, a PostCSS plugin in `vite.config.js`, multiplies every `font-size` and `font` in pixels by `--text-size`, or from 20 px on by `--heading-size`, which grows half as much. `src/textSize.js` sets the factor, `src/textSize.css` holds the exceptions: the bars, drawings in SVG, signs on maps, and places that need another layout from 130 % on (`.largeText`).

For new pages:

- Avoid fixed heights around text. Use `min-height`, and let labels wrap.
- Set no font size in JavaScript, where the factor does not reach it.
- A side column grows with `calc(300px*var(--heading-size))`.
- Look at the page once at 150 %, also at 390 px of width.

## Keyboard

- “Skip to content” is the first stop of every view and leads to its first heading below the bars.
- When a card opens a page, its heading takes the focus. On the way back the same card has it again. `src/keepFocus.js` does both for every view, so a new page needs only a visible `h1`, `h2` or `h3`.
- Use real buttons and links. A canvas that can be turned has `tabindex="0"`, a name, arrow keys to turn and plus and minus to zoom.

## Screen readers

- A button that shows a word keeps that word in its `aria-label`.
- Numbers of results are `role="status"`. The card of an event is read when it opens.
- Canvases that only repeat what the page says elsewhere are `aria-hidden`.

## Checking

The pages were checked with axe-core, which is not part of the repository. It does not replace listening with VoiceOver or NVDA, which nobody has done yet.
