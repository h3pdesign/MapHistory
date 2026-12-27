import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {ashore,faults} from '../scripts/ashore.mjs'

test('the check finds land, open water, canals and the far side of the date line',()=>{
  const km=(...line)=>Math.round(ashore(line).reduce((sum,s)=>sum+s.km,0))
  // Across Røsnæs near Kalundborg, where the U-boats from Kiel once crossed land, and around it.
  assert.ok(km(10.9,55.6,10.95,55.85)>=1)
  assert.equal(km(10.8,55.6,10.8,55.85),0)
  // The Suez Canal and the desert beside it.
  assert.equal(km(32.34,30.72,32.31,31.1),0)
  assert.ok(km(33,30.2,33,31)>80)
  assert.ok(km(-184.5,-37.5,-184.5,-38.5)>50&&km(175.5,-37.5,175.5,-38.5)>50)
})
test('ships stay on the water on every map',()=>{
  const wrong=faults().map(({file,name,km,at:[[,lon,lat]]})=>`${file}, ${name}: ${km.toFixed(1)} km on land near ${lon},${lat}`)
  assert.deepEqual(wrong,[],'node scripts/ashore.mjs lists these routes. See scripts/sealanes.py for the remedy')
})
test('every river and canal for ships has a name and a course',async()=>{
  for(const line of (await readFile(new URL('../data/waterways.txt',import.meta.url),'utf8')).trim().split('\n'))
    if(line[0]!=='#')assert.match(line,/^[^|]+\|-?[\d.]+,-?[\d.]+( -?[\d.]+,-?[\d.]+)+$/)
})
