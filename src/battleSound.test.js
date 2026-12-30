import test from 'node:test'
import assert from 'node:assert/strict'
import {calibreOf,distanceIn} from './battleSound.js'
import {gunsOf} from './battles/guns.js'
import {battles,loadBattle} from './battles/index.js'

test('every battery and ship that fires has a calibre that can be',async()=>{
  assert.ok(Math.abs(calibreOf('Artillery','fr-12',1815)-.121)<.002)
  assert.ok(calibreOf('Battleship',undefined,1916)>calibreOf('Cruiser',undefined,1916))
  for(const {id,year} of battles){
    const data=await loadBattle(id),models=new Map(data.sea?[]:gunsOf(data).map(([i,m])=>[data.units[i],m]))
    for(const [,,unit] of data.barrages){const cal=calibreOf(unit[1],models.get(unit),year);assert.ok(cal>=.05&&cal<.5,`${id}: ${unit[2]} ${cal}`)}
  }
})
test('a close view is louder than a wide one, and the middle louder than the edge',()=>{
  assert.ok(distanceIn(0,0,4)<distanceIn(0,0,1))
  assert.ok(distanceIn(0,0,1)<distanceIn(1,0,1))
})

test('field batteries use the register bore, never the number in the model name',async()=>{
  const {cannons,guns}=await import('./land/artillery.js')
  const {artilleryShot}=await import('./artillerySound.js')
  for(const [model,spec] of Object.entries({...cannons,...guns})){
    const many=['gatling','mitrailleuse'].includes(spec.profile)
    const cal=calibreOf('Artillery',model,1914)
    assert.equal(cal,many?.013:spec.calibre??spec.cal,model)
    const stand=artilleryShot({model,cal,black:!!cannons[model],speed:540})
    const battle=artilleryShot({model,cal,black:false})
    assert.deepEqual(battle,stand,model)
    assert.ok(stand.every(n=>Number.isFinite(n)&&Math.abs(n)<1),model)
    assert.ok(stand.some(n=>Math.abs(n)>.25)&&stand.at(-1)===0,model)
  }
})

test('bore and barrel type shape the report even without deep bass',async()=>{
  const {artilleryShot}=await import('./artillerySound.js')
  const {high,rate}=await import('./soundTools.js')
  function profile(model){
    let energy=0,weighted=0,edge=0
    for(let seed=1;seed<=3;seed++){
      const clip=high(artilleryShot({model},seed),280)
      for(let i=1;i<clip.length;i++){
        energy+=clip[i]**2
        weighted+=clip[i]**2*i/rate
        edge+=(clip[i]-clip[i-1])**2
      }
    }
    return {duration:weighted/energy,brightness:edge/energy}
  }
  const light=profile('fr-75'),heavy=profile('fr-155'),short=profile('fr-155c')
  assert.ok(heavy.duration>1.3*light.duration)
  assert.ok(short.duration>1.1*heavy.duration)
  assert.ok(short.brightness<heavy.brightness*.85)
})
