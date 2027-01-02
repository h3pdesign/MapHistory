# Museum of music

`#instruments` shows 27 instruments as models in 3D that can be played with fingers, mouse or the keyboard of a computer. `?instrument=ID` opens one, `?hall=ID` leads to a hall. `#music` is a different page, the composers of the art gallery.

## Files

- `src/instruments/list.js`: halls, instruments and all texts. `sources.js`: the sources.
- `voices.js`: for each instrument its notes, its sound, its ways to play (`choices`), and with `shared` the note on which the common tune begins. Without `shared` it cannot play that tune.
- `sound.js`: works out one tone as numbers. Four kinds: `string` (plucked or struck), `modal` (bells, bars, drums), `tone` (wind, bow, organ) and `drum` (the circuits of the TR-808). The Minimoog runs live, so that its filter can be moved.
- `player.js`: plays the tones, each calculated once when it is first needed. `perform.js`: plays a tune in time. `tunes.js`: the tunes in a short notation, explained at its top.
- `bench.js`: what lies below the model, and the fingers on the model.
- `models/`: the models. `parts.js` has the keyboard, the wing of a piano and `playing`, which tells which part moves and where a note is pressed.
- `src/instrumentMuseum.js`, `.css`: the page. `scripts/tv-instruments.mjs` packs it for the Apple TV, where the instruments cannot be played.
- `scripts/instrument-pictures.mjs` draws `public/instruments`. Draw a picture again after changing its model (`node scripts/instrument-pictures.mjs violin`), then the cover with `node scripts/museum-covers.mjs instruments`.

To add an instrument, write its model (`models/index.js` lists them), its voice, a tune and its entry in `list.js`, put it into a hall and draw its picture. `src/instrumentMuseum.test.js` names what is missing.

## Rules

- No recordings. All sounds are calculated on the device, so they cost no download. Tunes are old enough to be free, or written for this museum (`ours`).
- The switch for sound effects (`src/effects.js`) silences the instruments; they can still be seen playing. The music of the site rests while the museum is open.
- A finger on a string, key or bell plays, beside it the finger turns the model. Several fingers play chords. `find` of a model says what a finger meets.
- iPhones only let sound begin inside a touch, so `player.wake()` is called from there.

## What is uncertain

- The page of each instrument says what of it is found and what is filled in. Nobody knows how the bone flute, the lyres, the lur or the water organ were tuned, and their tunes are ours.
- All are tuned to a at 440 hertz in equal steps, except natural tones of lur and trumpet, quarter tones of the oud and the scale of the gamelan.
- The sounds follow the physics in a simple form. They were checked by measuring pitch and overtones, not against recordings of the originals.
- Instruments stand in one hall by the time of the model shown; several are older or younger in other forms.
