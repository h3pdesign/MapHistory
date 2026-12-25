import test from 'node:test'
import assert from 'node:assert/strict'
import {readdir} from 'node:fs/promises'
import {relatedTo} from './related.js'
const files=await readdir(new URL('maps',import.meta.url))
const maps=await Promise.all(files.map(async file=>(await import('./maps/'+file)).default))
// Named before their file exists.
const planned=['gallia','louis','france','britain','denmark','prussia','russia','hundred','germany','usa','canada','natives','reformation','normandy','roses']
test('related maps exist and are not named twice',()=>{
  for(const m of maps){
    const ids=m.related||[]
    assert.equal(new Set(ids).size,ids.length,m.id)
    for(const id of ids)assert.ok(id!==m.id&&(planned.includes(id)||maps.some(o=>o.id===id)),m.id+' '+id)
  }
})
test('links work in both directions and know their order',()=>{
  const link=(from,to)=>relatedTo(maps,from).find(r=>r.area.id===to)
  assert.equal(link('7','W').side,1)
  assert.equal(link('W','7').side,-1)
  assert.equal(link('B','V').side,0)
  for(const {area} of maps.filter(m=>m.area))for(const r of relatedTo(maps,area.id))assert.ok(link(r.area.id,area.id))
  assert.deepEqual(relatedTo(maps,'A'),[])
  const next=[{id:'a',year:1,area:{id:'a'},related:['later']}]
  assert.deepEqual(relatedTo(next,'a'),[])
})
