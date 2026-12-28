import test from 'node:test'
import assert from 'node:assert/strict'
import {stat} from 'node:fs/promises'
import {cities,hallOf,halls,tableOf} from './cities/halls.js'
import {periodsOf} from './cities/years.js'

const there=path=>stat(new URL('../public/'+path.slice(2),import.meta.url)).catch(()=>assert.fail(`${path} is missing: node scripts/city-pictures.mjs`))
test('every city in 3D stands in one hall of the museum and has a table for each of its periods',async()=>{
  for(const city of cities){
    assert.equal(halls.filter(h=>h.cities?.includes(city)).length,1,city.id)
    assert.ok(hallOf(city))
    await there(city.table)
    const whole=(await import(city.id==='paris'?'./parisAges.js':`./${city.id}3d.js`))[city.id+'3d'],tables=periodsOf(whole)
    assert.deepEqual(tables.flatMap(a=>a.years),whole.periods.map(p=>p[0]),city.id)
    assert.ok(tables.at(-1).years.includes(tables.at(-1).face),city.id)
    for(const year of tables.flatMap(a=>a.years))await there(tableOf(city,year))
  }
})
test('the old towns of the museum are among the castles in 3D',async()=>{
  for(const {towns=[]} of halls)for(const town of towns){assert.ok(town);await there(town.table)}
})
