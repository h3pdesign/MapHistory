import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {battles,loadBattle} from './battles/index.js'
import {halls,moments} from './battleMuseum/halls.js'

const at=path=>new URL(path,import.meta.url)

test('every battle stands in one hall of the museum and has its picture',()=>{
  const hung=halls.flatMap(h=>h.battles.map(b=>b.id)),stills=JSON.parse(readFileSync(at('./battleMuseum/stills.json'),'utf8'))
  assert.deepEqual([...hung].sort(),battles.map(b=>b.id).sort())
  for(const {id,title,dates,text} of halls)for(const pair of [title,dates,text])assert.ok(pair.length===2&&pair.every(s=>s.length>1),id)
  for(const id of hung){
    assert.equal(stills[id]?.length,2,id+' has no size: node scripts/battle_stills.mjs '+id)
    assert.ok(existsSync(at(`../public/battles/tables/${id}.webp`)),id+' has no picture')
  }
})

test('the turning point of a battle is one of its phases',async()=>{
  for(const [id,phase] of Object.entries(moments))assert.ok((await loadBattle(id)).phases[phase],id)
})

test('the heights of Waterloo fit its grid',()=>assert.equal(statSync(at('../public/battles/waterloo.dem')).size,200*117*2))
