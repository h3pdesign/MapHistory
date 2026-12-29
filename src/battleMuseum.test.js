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

test('every formation has a selectable miniature even outside the table',async()=>{
  const {unitFigures}=await import('./battleMuseum/tin.js'),{flagFor}=await import('./battles/flags.js'),{sceneOf}=await import('./battles/scenes.js')
  const figures={Infantry:'man',Archers:'bow',Cavalry:'horse',Artillery:'gun',Armour:'tank',Airborne:'chute',Ships:'ship'}
  for(const {id,sea} of battles)if(!sea){
    const {units,commands,colours}=await loadBattle(id),{dress}=sceneOf(id)
    for(const u of units){
      const [a,type,name]=u,forms=unitFigures(u,dress[a]||dress[0],flagFor(id,u))
      assert.ok(commands[a]&&colours[a],id+' '+name)
      assert.ok(forms.includes(/gunboats|mortar boats/i.test(name)?'ship':figures[type]),id+' '+name)
    }
  }
})
