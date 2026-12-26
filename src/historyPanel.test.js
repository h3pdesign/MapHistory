import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {normalize} from './historyPanel.js'
import {cities} from './plans.js'

test('names are found without accents and capitals',()=>{
  assert.equal(normalize('Kraków, Große Straße'),'krakow, grosse strasse')
})
test('the lists offer a city in 3D for the years that its 3D view has',async()=>{
  for(const {id,relief} of cities.filter(c=>c.relief)){
    const source=await readFile(new URL(`./${id}3d.js`,import.meta.url),'utf8')
    assert.deepEqual(relief,source.match(/span:\[(-?\d+),(-?\d+)\]/).slice(1).map(Number),id)
  }
})
