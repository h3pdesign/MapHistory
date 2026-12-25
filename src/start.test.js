import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {journeyGroups} from './startJourneys.js'
import {battles,wars} from './battles/index.js'

test('the journeys of the start page exist with the same years',async()=>{
  const read=async name=>JSON.parse(await readFile(new URL('../public/expeditions/'+name+'.json',import.meta.url)))
  const {pages}=await read('manifest')
  const years=new Map((await Promise.all(Array.from({length:pages},(_,i)=>read('index-'+i)))).flat().map(row=>[row.id,row.years]))
  const rows=journeyGroups.flatMap(g=>g.rows)
  for(const [id,when] of rows)assert.equal(years.get(id),when,id)
  assert.equal(new Set(rows.map(([id])=>id)).size,rows.length)
})
test('every battle belongs to exactly one war',()=>{
  for(const b of battles)assert.equal(wars.filter(({fits})=>fits(b)).length,1,b.id)
})
test('the start page opens on one group of battles',()=>{
  const open=wars.filter(({first})=>first)
  assert.equal(open.length,1)
  assert.ok(battles.some(open[0].fits))
})
