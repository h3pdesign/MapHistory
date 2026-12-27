# Museum of biology

`#biology` has a wing for famous animals and one for the human body. `src/biology.js` is the page, `src/biology/` holds the rest.

## Famous animals

- `src/biology/animals.js`: 53 animals in seven halls, one row each, with story, size, source and the event on the map. The main facts were compared with the linked source on 27 December 2026. Sizes of living species are the usual ranges.
- `src/biology/creature.js` builds an animal from a few points: chains of round bodies melt into one skin that bends with bones inside. `beasts.js` and `wild.js` hold the plans, `models.js` says which animal uses which. Nothing is downloaded for a model.
- A new animal needs a row in `animals.js`, a line in `models.js` and its picture: `node scripts/biology_stills.mjs ID`.
- What is approximate: coat, colour and build of each single animal, all colours of dinosaurs except the black feathers of Archaeopteryx, and faces. The models are not scans.

## Human body

- Shapes: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan (https://doi.org/10.18908/lsdba.nbdc00837-000). They were measured from MRI scans of an adult man. The files in `public/biology/body` are simplified from them and stay under the same licence. The page names it.
- `scripts/anatomy.mjs` sorts the shapes into the 100 parts of `src/biology/anatomy.js`, simplifies and packs them (1.1 MB in six layers, each loaded when it is shown). `scripts/anatomy_skin.py` closes the skin to a plain surface, like that of a mannequin.
- Not in the model: the sexual organs, hair, small vessels, nerves of the limbs and lymph nodes.
- Heartbeat (70 a minute) and breath (14 a minute) are shown a little larger than life.
