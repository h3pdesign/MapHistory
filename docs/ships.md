# Ships register

The [ships register](https://h3pdesign.github.io/MapHistory/#ships) shows every ship of the expeditions, the sea battles, the hunt for the Bismarck and the voyage of the Titanic as a coloured model on a stand. A page per ship gives its facts, its story, its voyages and battles, its sources and a note on how sure the look is. Links: `#ships?ship=victory-1795` for one ship, `#ships?period=discovery&type=sail&country=spain&stories&q=columbus` for a filtered wall, `#ships?special=<id>` for a special.

## Contents and limits

- 1,800 entries. 107 of them are types: ships whose name is not known, or that go by their captain or city in the battles, share one page for each type and navy.
- A ship that fought in several battles has one page. Same name, same navy and a similar number of guns within 30 years count as the same ship, unless she was lost before. Known exceptions stand in [ships.txt](../data/ships.txt) in the lines with `!`. Other mistakes of this kind are possible, above all in the 17th century.
- About 150 ships have a story written for the register. The others show what the battle says about them and a text on their type.
- Launch year, yard and some sizes of 302 ships of the battles come from [Wikidata](https://www.wikidata.org/) (CC0) in [ship-facts.txt](../data/ship-facts.txt). Only ships with one entry that fits name, navy and time were taken. Each page links its entry. The other facts of a battle come from the sources of [that battle](battles.md).
- Models of sailing and rowed warships show the type of the time and not the single ship. Steel ships follow their class. Ships of the expeditions follow the [drawings on the map](expeditions.md#ships), with the same doubts about colours. Sizes marked as estimated were chosen to fit the type.

## Models

[shipStage.js](../src/shipStage.js) puts a model on its stand and lets people turn it. Ships of the battles are the models of the 3D battles. Ships of the expeditions are built in [voyageModels.js](../src/voyageModels.js) from the same description that draws them on the map in [ships.js](../src/ships.js). The twelve ships of 1941 are in [atlanticClasses.js](../src/atlanticClasses.js). WebGL is needed on a ship's page only. The wall shows pictures, and they also stand in where there is no WebGL.

## Adding a ship

1. A journey: add the vessel to `vessels` and `lists` in ships.js. The model follows from the drawing. Give its length and beam in `sizes` of voyageModels.js.
2. A sea battle: nothing to do. New battles bring their ships. A new kind of wooden ship needs a line in [ship-types.txt](../data/ship-types.txt).
3. Facts and a story: add an entry to ships.txt, whose first lines explain the format. `node scripts/ships.mjs --list --all` prints the ids of the ships of the battles.
4. Run `node scripts/ships.mjs`, then `node scripts/ship-pictures.mjs`, which draws the pictures that are missing.

A special with drawings of its own for one ship is added in [shipSpecials.js](../src/shipSpecials.js).
