// Counts the models of the register, the castles of the map, the ground plans and the people of the genealogy for the start page. vite.config.js puts the numbers into the page as __COUNTS__, so nobody edits them by hand and the page loads nothing more.
import {readFileSync} from 'node:fs'
import {landModels} from '../src/land/register.js'
import {planeModels} from '../src/airRegister.js'
import {airships} from '../src/airships.js'
import {carModels} from '../src/cars/data.js'
import {trainModels} from '../src/trains/data.js'
import {ordnance} from '../src/land/ordnance.js'
import {cities} from '../src/plans.js'

export function counts(){
  const ships=JSON.parse(readFileSync(new URL('../public/ships/index.json',import.meta.url))),of=kind=>landModels.filter(s=>s.k===kind).length
  const n={castles:JSON.parse(readFileSync(new URL('../public/castles/map.json',import.meta.url))).length,planes:planeModels.length,airships:Object.keys(airships).length,cars:carModels.length,trains:trainModels.length,tanks:of('tank'),cannons:of('cannon'),ordnance:ordnance.length,liners:ships.filter(s=>s.k==='liner').length}
  n.plans=cities.length
  n.relatives=Object.keys(JSON.parse(readFileSync(new URL('../public/genealogy/genealogy.json',import.meta.url))).people).length
  n.units=landModels.length-n.tanks-n.cannons-n.ordnance
  // Rounded down to full hundreds, so the page never promises too much.
  n.registered=Math.floor((ships.length+landModels.length+n.planes+n.airships+n.cars+n.trains)/100)*100
  return n
}
