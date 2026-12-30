# Famous cars

`#ships?part=cars` shows twenty-eight famous cars as models to turn, with facts, sources and the sound of the engine: Benz Patent-Motorwagen, Rolls-Royce Silver Ghost, Ford Model T, Bugatti Type 35, Volkswagen Beetle, Mercedes-Benz 300 SL, Citroën DS 19, Cadillac Eldorado Biarritz, Mini, Jaguar E-Type, Porsche 911, Citroën 2CV, VW Bus Samba, Ferrari 250 GTO, Ford Mustang, Trabant 601, Mercedes-Benz SSK, Citroën Traction Avant 11 BL, BMW Isetta, Fiat 500, Lamborghini Miura, Volkswagen Golf I, Datsun Pickup 220, Datsun Bluebird W510, Nissan Patrol 60, Nissan Fairlady 240ZG, Nissan Skyline GT-R R32 and Nissan Figaro. The address of one is `#ships?ship=car-` and its id, such as `#ships?ship=car-etype`.

| File | What it holds |
| --- | --- |
| [data.js](../src/cars/data.js) | Names, facts, texts and sources |
| [models](../src/cars/models) | One file for each car. Only the one that is opened is loaded |
| [japan.js](../src/cars/japan.js) | Body and cabin sections for the six Datsun and Nissan models. Each model supplies the profile, glazing, chassis dimensions and fittings |
| [bodywork.js](../src/cars/bodywork.js), [shell.js](../src/cars/shell.js) | A body from lines along the car, with openings, arches, seams, trims and glass |
| [parts.js](../src/cars/parts.js) | Wheels, lamps, seats, steering, bumpers. The wheels of a car share one form |
| [motors.js](../src/motors.js) | The engine, see [sounds](sounds.md) |

## Adding a car

1. Its form in `src/cars/models/ID.js` with `build()`, and a line in [build.js](../src/cars/build.js).
2. A row in data.js, with a mark of a map in `a`.
3. A line in `cars` of motors.js.
4. `node scripts/car-pictures.mjs` draws the picture in `public/cars`.

`src/cars/cars.test.js` compares length and width with the sources and fails above 200,000 triangles. The number of cars also stands on the start page and in the README.

## How sure the models are

- For the six Japanese models the linked Nissan Heritage Collection entries give the overall dimensions, wheelbase, track, cylinder layout, displacement and speed at peak power. The coachwork, fittings, idle speeds and engine sounds are illustrative. The year identifies the vehicle in the collection.

- Wheelbase, track and wheels follow published figures. The lines of the body were read by eye from photographs from the side, front and rear, so single measures can be off by about three per cent. The Eldorado is 14 cm too long.
- The Benz has a length of 2.70 m in its source, which does not fit the wheelbase and wheels given there. The model is 2.42 m long, as the photographs show.
- Mirrors stand out beyond the width of the body. Underside and small parts inside are simplified, colours are examples.
- The length and width of the Silver Ghost are read from photographs; the sources give only its wheelbase.
- The designers of the 2CV and the turns at full power of the six cars added second are general knowledge.
- The SSK is drawn after photographs of several cars, which differ in wings, exhaust and spare wheels. No photograph straight from the side was used for the SSK, Miura and Isetta. The size of the Fiat 500 and Traction Avant is that of the first or short version, the model shows a later car.
- The turns at full power of the Fiat 500 and Golf are general knowledge.
- Turns of the engines at idle are general knowledge, as are the colours of racing cars and the output of 34 hp for the Beetle in the early 1960s with the top speed of the 30 hp car.
- Names of makers only say which car is meant. Badges are no larger than on the car.
- Apple TV shows the same models and facts. Its panes are drawn last, half clear, with a shader of their own. It plays the sound that is worked out, not the recordings.
