import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {battles,loadBattle} from './battles/index.js'
import {along} from './battles/path.js'
import {airAt,hourOf,sceneOf,scenes,skyOf,sunAt} from './battles/scenes.js'

const land=battles.filter(b=>!b.sea)

test('every land battle has its landscape and weather',async()=>{
  assert.deepEqual(land.map(b=>b.id).filter(id=>!scenes[id]),[])
  let size=0
  for(const entry of land){
    const battle=await loadBattle(entry.id),scene=sceneOf(entry.id),last=battle.phases.length-1+(battle.start||0)
    const file=readFileSync(`public/battles/${entry.id}-land.webp`),bits=file.readUInt32LE(21)
    size+=file.length
    assert.equal(file.toString('latin1',12,16),'VP8L',entry.id+' is kept without loss')
    assert.equal((bits&0x3fff)+1,400,entry.id)
    assert.ok(Math.abs((bits>>>14&0x3fff)+1-battle.plan.height/3)<2,entry.id+' has the shape of the plan')
    assert.ok(scene.weather.every((r,i)=>r[0]<=last&&(!i||r[0]>scene.weather[i-1][0])),entry.id+' weather')
    for(const [from,to,x,y] of scene.fires)assert.ok(from<to&&x>0&&x<1200&&y>0&&y<battle.plan.height,entry.id+' fire')
    assert.ok(skyOf(battle,entry,scene).flat().every(Number.isFinite),entry.id+' sky')
    assert.ok(scene.dress.length>=Object.keys(battle.armies).length,entry.id+' dress')
  }
  assert.ok(size<400000,'the landscapes stay small')
})

test('units pass their known places without a jolt',()=>{
  const path=[[0,0,0],[2,10,0],[3,10,40],[5,90,40]]
  for(const [t,...at] of path)along(path,t).forEach((v,i)=>assert.ok(Math.abs(v-at[i])<1e-9))
  assert.equal(along(path,-1),null)
  for(let t=0;t<5;t+=.01){
    const [a,b]=along(path,t),[c,d]=along(path,t+.01)
    assert.ok(c>=a-1e-9&&d>=b-1e-9&&c-a<2,'never back and never past the goal')
  }
})

test('the sun stands where the hour puts it',()=>{
  assert.equal(hourOf('8 Feb 10:30'),10.5)
  const [height,bearing]=sunAt(50.68,169,12)
  assert.ok(Math.abs(height-62.7)<.5&&Math.abs(bearing-180)<1)
  assert.ok(sunAt(49.13,336,9)[0]<15&&sunAt(49.13,336,2)[0]<0)
  assert.deepEqual(airAt([[0,0,0],[2,1,1]],1),[.5,.5,0,0,0])
})
