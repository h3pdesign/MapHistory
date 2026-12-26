import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {journeyGroups} from './startJourneys.js'
import {figures} from '../scripts/orders-figures.mjs'
import {startOrders} from './startOrders.js'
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
test('the orders of the start page have their year and the picture of today’s habit and colour',async()=>{
  const read=async name=>readFile(new URL('../public/'+name,import.meta.url),'utf8')
  const [{orders},ways]=(await Promise.all(['map','overview'].map(name=>read('orders/'+name+'.json')))).map(text=>JSON.parse(text))
  for(const [key,year] of startOrders)assert.equal(orders[ways.findIndex(way=>way[0]===key)][3],year,key)
  for(const [key,svg] of await figures())assert.equal(await read('start/orders/'+key+'.svg'),svg,key)
})
