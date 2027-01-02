# Photo mode

The camera in the bar at the foot of the picture (docs/3d-controls.md), or in the header where a view has no such bar, takes a photo of the place in 3D that is open: a castle, a city, a walk, a ship, a battle, the Moon or an airship. In the Mac app it is in the toolbar.

- The place shows alone, without buttons and names. It can still be turned and moved, and one can still walk.
- The frame is the whole picture, 1:1, 4:5, 9:16 or 16:9. The photo is drawn afresh, larger than the screen shows it, with about 2,400 pixels on its longer side.
- The name of the place, its date and orbiseum.com stand at the foot. A switch leaves them out.
- The photo is made on the device and sent nowhere. Only the person shares or saves it.
- Its link opens the same view: the address of the place with `eye=`, a list of numbers.

## Adding a place

Castles, cities, walks and battles that are added to their lists have the photo mode at once. A new kind of 3D view calls `photoStage()` once its first picture stands, and the function that it returns before it is disposed of. `src/photoStage.js` says what belongs in it. The camera then shows by itself in the header.

- `draw()` has to draw at once, not with the next frame. The picture is copied in the same step, because the graphics card forgets it afterwards.
- `eye()` holds only what the link does not say. Numbers may be added at any time, but links from before then open the usual view of the place, because the count no longer fits.
- Whatever lies over the picture with `position:absolute` or `fixed` is hidden while the photo mode is open.

The single models of the galleries and the regional maps have no photo mode yet.
