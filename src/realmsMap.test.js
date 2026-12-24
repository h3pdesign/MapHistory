import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {stageAt} from './realmsMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/prussia/'+file+'.json',import.meta.url)))
test('the borders of Prussia follow the last visible year',async()=>{
  const {stages,usual}=await read('map'),year=(a,b)=>stageAt(stages,usual,[a,b])[0]
  assert.equal(year(-3000,2026),usual)
  assert.equal(year(1700,1750),1766)
  assert.equal(year(1740,1771),1766)
  assert.equal(year(1000,1100),1290)
  assert.equal(year(1950,1990),1930)
  stages.slice(1).forEach((s,i)=>assert.equal(s[1],stages[i][2]+1))
  for(const [name] of stages)for(const file of [name,name+'-detail'])assert.ok((await read(file)).shapes.length)
})
