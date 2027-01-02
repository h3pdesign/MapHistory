# Controls of the 3D places

Every place in 3D has one bar at the foot of its picture, where the thumb reaches it: castles, cities, walks, the Bismarck, the Moon, the airships and the 3D battles. The controls always stand in the same order (`order` in `src/dockOrder.js`): view, relief, light, sea, year, compare, places, walk, cut, names, craft, hand, route, clouds, fire, info, sound, photo, full screen. A place shows only those that it has.

- A control either does something at once or opens its tray above the bar. Only one tray is open at a time. Escape closes it.
- From 620 pixels on, closer, further away and the whole view stand in a column at the right. On narrower pictures they go behind "More", with whatever else has no room. `yielding` says what goes first.
- The camera for photos comes by itself once the place calls `photoStage()` (docs/photo-mode.md). The camera in the header then goes away.

## A new 3D place

```js
const dock=stageDock(host,{zoom:k=>stage?.zoom(k),home:()=>stage?.home()})
dock.set([
  {id:'light',icon:Sun,name:t('Light','Licht'),tray:lights.show('day')},
  {id:'names',icon:Tag,name:t('Names','Namen'),on:named,run(){named=!named;bar()}},
  fullItem(whole.on(),whole.toggle)])
```

`host` is the positioned box that holds the canvas. Call `set()` again whenever a state or the language has changed; the buttons stay, so the focus stays too. Until the place stands, `set([])` keeps the bar away. `dockChoice()` makes a row of choices, the class `dockList` a list of places and `dockWords` a text. `wholeScreen()` and `fullItem()` of `src/fullScreen.js` are the full screen.

The host gets `--dock`, the height of the bar with its tray. Whatever else lies at the foot of the picture stands at `bottom:calc(var(--dock) + 8px)`. On a phone the host has the class `dockOpen` while a tray is open, to hide what the tray would cover.

Words stand in the bar on purpose, so names are short: one word, or `short` for narrow pictures. Turning with the arrow keys and + and - belong to the canvas of the place, which needs `tabindex=0` and a name.

## Single models

`modelTools()` (src/modelTools.js) gives a model of the museum the same bar: sound, engine, what was found, inside, fire. Hand it the button of the full screen as `full`, then that stands last. The homes of everyday life and the spacecraft, which have no other control, keep the button in the upper right corner.

Keys: `turnKeys()` of `src/trackpad.js` lets the arrow keys turn a view and + and - bring it closer.
