# Museum of biology

`#biology` has wings for famous animals, the human body and the beginning of life. `src/biology.js` is the page, `src/biology/` holds the rest.

## Famous animals

- `src/biology/animals.js`: 63 animals in seven halls, one row each, with story, size, source and the event on the map. The main facts were compared with the linked source on 27 December 2026. Sizes of living species are the usual ranges.
- `src/biology/creature.js` builds an animal from a few points: chains of round bodies melt into one skin that bends with bones inside. `beasts.js` and `wild.js` hold the plans, `models.js` says which animal uses which. `beast` adds muscles, joints, toes, brow, cheek, mouth and nostrils from the same points; `cuts` take away what they touch. The head has a finer net than the body. Nothing is downloaded for a model.
- Shapes of the animals: `beast` takes the outline of an animal seen from the side. `body` lists [x, top, bottom, half width] from rump to chest, `foreLeg` and `hindLeg` list [y, back edge, front edge, z, half width] from top to bottom; `trunk` and `limb` in `beasts.js` turn them into chains. Horse, elephant, ox, lioness, tiger, cat, deer and bear were measured on the photographs in Eadweard Muybridge, Animals in Motion, 1902 (public domain, https://archive.org/details/animalsmotion00muyb); their relatives and the extinct animals follow them by eye and general knowledge of the skeletons. The radius of the last cut of a leg must not be greater than its height, or the foot sinks into the ground.
- Mouth: `features` cuts a slit through the head, `plan.mouth` tells `creature.js` where it runs, so that skin above goes with the head and skin below with the jaw. The Apple TV app has the slit, but not this sharp division.
- `src/biology/pelt.js` lays the coat on the skin: hairs, wool or feathers as thin leaves in one draw call, fewer on phones. `coat.kind` chooses fur, shaggy, wool or feather; hide, scale and wet have none.
- Movement: `move(pose,time,way,act)` of a plan says how bones stand, `way` being 0 at rest, 1 walking and up to 2 running. `creature.turn` lets bones follow a little later, so that one movement passes smoothly into the next, and closes the eyelids. `animalStage.js` holds the day of an animal (rest, walk, run, its special act), which ends when a visitor presses a button, and the pebbles or specks that pass by. `pace` of a plan is its speed in metres a second, so that feet do not slide. Visitors who ask for less motion see it at rest.
- A new animal needs a row in `animals.js`, a line in `models.js` and its picture: `node scripts/biology_stills.mjs ID`.
- What is approximate: coat, colour and build of each single animal, all colours of dinosaurs except the black feathers of Archaeopteryx, and faces. The models are not scans.

## Human body

- Shapes: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan (https://doi.org/10.18908/lsdba.nbdc00837-000). They were measured from MRI scans of an adult man. The files in `public/biology/body` are simplified from them and stay under the same licence. The page names it.
- `scripts/anatomy.mjs` sorts the shapes into the 113 parts of `src/biology/anatomy.js`, simplifies and packs them (2.7 MB in eight layers, each loaded when it is shown). `src/biology/tissue.js` adds fibres, vessels and grain in the shader, so they need no download. `scripts/anatomy_skin.py` closes the skin to a plain surface, like that of a mannequin, opens a gap between the thighs, which lay pressed together in the scan, and wraps head, hands and feet at half the step, so that the measured face, fingers and toes stay. Lips, nipples, knees and fingertips get their redder colour in `src/biology/tissue.js` (`blush`). The eyes are drawn there too. The nails lie where the last bones of fingers and toes end (`nails` in `index.json`). A third name after `anatomy.mjs FOLDER SKIN.stl`, such as `skin`, builds one layer only. Hips and groin of the woman stay plain on purpose. `python3 scripts/anatomy_skin.py BODYPARTS3D/stl/FMA7163.stl skin.stl` comes before `anatomy.mjs` (40 seconds and 2 minutes).
- Layers "Female organs" and "Male organs": only one of the two is shown at a time. The male inner organs were measured like the rest. The scanned person was a man, so `scripts/anatomy_female.mjs` shapes womb, tubes, ovaries, vagina and clitoris by hand and places them in the same pelvis, and the penis as a dissection without skin. They show the arrangement, not a measured person. Rule: plain anatomy of single organs, never of intercourse. The skin of the woman stays a mannequin.
- Woman and man: `src/biology/woman.js` moves every point of the measured man by one rule for all layers, so that no second set of files is loaded. `#biology?part=body&body=woman` opens it. Pelvis: [OpenStax 8.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-3-the-pelvic-girdle-and-pelvis). Skull and jaw: [Smithsonian](https://www.naturalhistory.si.edu/sites/default/files/media/file/wibskeletonmaleorfemalefinal.pdf). Shoulders, chest, limbs and height (5.5 per cent less) are from general knowledge. It is a drawing of averages, not a scan of a woman. The Apple TV app shows only the measured shape.
- Hair: the short hair and the eyebrows of the man were measured (`scalp` in `scripts/anatomy.mjs` closes the gaps between the strands); the long hair of the woman is shaped by hand in `scripts/anatomy_female.mjs`. Hair and outer organs are seen only on the closed skin of the right body (`closed` in `src/biology/anatomy.js`), and Apple TV leaves them out. The breasts of the woman are part of the rule in `src/biology/woman.js`. On the skin the same rule smooths belly, thighs and arms and makes nose, jaw and neck finer. In the layer of the muscles she has a part of her own, `breasts` (glands and fat, shaped by hand, `only` in `src/biology/anatomy.js`). They are drawn like glass, so that the chest muscle shows, until they are chosen. Her muscles are slimmer and flatter than the rest of the body, because more of her outline is fat.
- Not in the model: labia (they are in the labelled sections of the third wing), body hair, small vessels, nerves of the limbs and lymph nodes.
- “Full body” shows the figure with closed skin and nothing else, the man with his outer organs at rest, like a statue (part `outer`, not on Apple TV). A second press brings the layers back.
- `src/biology/filling.js` explains an erection beside the part “Penis”, as a labelled section of the spongy tissue at rest and filled with blood, after [OpenStax 27.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-testicular-reproductive-system). The body itself is shown at rest.
- Heartbeat (70 a minute) and breath (14 a minute) are shown a little larger than life.

## Exhibits to touch

`src/biology/touchList.js` lists them, `touch.js` draws the eight of the body and `beginning.js` the two on the beginning of life, on the stage that the museum of science uses (`src/exhibits/stage.js`). A new one needs a line in the list and a function of the same name.

They explain and do not measure. Numbers come from:

- Heart: 70 ml and 75 beats at rest, 130 ml and 150 beats in exercise ([Human Physiology, Indiana University](https://iu.pressbooks.pub/humanphys/chapter/cardiac-output/)).
- Ear: low tones at the tip, high ones at the entrance ([the same book](https://iu.pressbooks.pub/humanphys/chapter/hearing/)). The place of each tone follows Greenwood's formula.
- Kidney: about 150 quarts filtered and 1 to 2 quarts of urine a day ([NIDDK](https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work)). The least and the greatest amount on the knob are general knowledge.
- Digestion: hours in the small and large intestine from [measurements with a capsule](https://pmc.ncbi.nlm.nih.gov/articles/PMC3270312).
- From general knowledge, not compared with a source: litres of air in the lungs, width of the pupil, time of the knee jerk.

## Beginning of life

`src/biology/lifeWing.js`. Written like a biology book for schools. Rule: sexual intercourse is explained in words only, with no picture, model or animation of it. The organs are shown one by one, numbered, as models and as sections of the pelvis.

- Models: `lifeModels.js` builds six of them (womb and ovaries, testicle and ducts, egg, sperm cell, first days, child in the womb), `lifeTexts.js` names their parts, `lifeViewer.js` shows them. `carve.js` turns a formula for a body into a mesh with clean cut edges, so nothing is downloaded. They are simplified and not scans.

- Organs, cycle, sperm, fertilisation and birth: OpenStax, Anatomy and Physiology 2e, [27.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-testicular-reproductive-system), [27.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system), [28.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-1-fertilization), [28.4](https://openstax.org/books/anatomy-and-physiology-2e/pages/28-4-changes-during-pregnancy-labor-and-birth).
- Lengths, weights and steps by week: [Cleveland Clinic](https://my.clevelandclinic.org/health/articles/fetal-development-stages-of-growth), turned from inches and pounds and rounded. Weeks count from the last period.
- Contraception: [NHS](https://www.nhs.uk/contraception/choosing-contraception/how-well-it-works-at-preventing-pregnancy/), typical and perfect use.
- From general knowledge: the days of the first divisions, the curves of the hormones (their order and shape only), sex chromosomes.
