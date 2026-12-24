import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {empireYear,hasEmpire} from './empireBorder.js'
const root=new URL('../',import.meta.url)
const maps=(await Promise.all((await readdir(new URL('src/maps',root))).map(async file=>(await import('./maps/'+file)).default))).filter(m=>m.load)
test('the Empire lies on every map of its time that shows Central Europe',()=>{
  const found=maps.filter(hasEmpire).map(m=>m.id)
  for(const id of ['germany','medieval','renaissance','thirty','louis','northern','sevenyears','napoleon','denmark','france','prussia','habsburg'])assert.ok(found.includes(id),id)
  for(const id of ['ww1','rome200','india','revolution','migrations'])assert.ok(!found.includes(id),id)
})
test('its border follows the last visible year within the years of the map',()=>{
  assert.equal(empireYear([1300,1469],[1000,2026]),1469)
  assert.equal(empireYear([1300,1469],[1000,1350]),1350)
  assert.equal(empireYear([1800,1815]),1815)
})
test('its borders cover 962 to 1805 without a gap',async()=>{
  const stages=JSON.parse(await readFile(new URL('public/germany/empire.json',root)))
  assert.equal(stages[0][0],962)
  assert.equal(stages.at(-1)[1],1805)
  stages.slice(1).forEach((s,i)=>assert.equal(s[0],stages[i][1]+1))
  assert.ok(stages.every(s=>s[2].length))
})
