import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cultureYear,periods} from './minoanMap.js'
test('tints follow the visible years',()=>{
  assert.equal(cultureYear([-3000,-1100]),-1600)
  assert.deepEqual(periods.map(cultureYear),[-1950,-1700,-1600,-1449])
})
test('periods meet, and places and cultures are complete',async()=>{
  periods.slice(1).forEach(([first],i)=>assert.equal(first,periods[i][1]+1))
  const {places,shapes,labels}=JSON.parse(await readFile(new URL('../public/minoans/map.json',import.meta.url)))
  for(const [kind,rank,,,first,last,en,de] of places)assert.ok('ptvsnfo'.includes(kind)&&rank<4&&first<last&&last<0&&en&&de,en)
  for(const [,en,de,,,first,last] of labels)assert.ok(en&&de&&first<last)
  // Crete always has one tint.
  for(const [first] of periods)assert.equal(shapes.filter(([,from,to])=>from<=first&&first<=to).length>1,true)
})
