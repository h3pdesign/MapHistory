import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,access} from 'node:fs/promises'
import {flight,kindOf,moonPlace,onMoon} from './moon/flight.js'
import {groundTrack} from './moon/track.js'
import {models} from './moon/craft.js'
import {flightsOf,onDisc} from './skyMoon.js'
const file=name=>new URL('../public/moon/'+name,import.meta.url),{missions,pads}=JSON.parse(await readFile(file('missions.json')))

test('every flight has its texts, launch site, models and pictures',async()=>{
  assert.equal(new Set(missions.map(m=>m.id)).size,missions.length)
  for(const m of missions){
    assert.ok([m.n,m.t,m.p].every(pair=>pair.length===2&&pair.every(Boolean))&&pads[m.pad]&&m.src[1].startsWith('https://'),m.id)
    assert.ok(models.rockets.includes(m.rocket)&&models.craft.includes(m.craft),m.id)
    if(m.at)await Promise.all(['.webp','.bin'].map(end=>access(file('sites/'+m.id+end))))
    if(m.pic)await access(file('photos/'+m.id+'.webp'))
  }
})
test('every flight has its event in the history globe',async()=>{
  const folder=new URL('../data/',import.meta.url),files=(await readdir(folder)).filter(f=>/^chronology.*\.txt$/.test(f))
  const events=new Set((await Promise.all(files.map(f=>readFile(new URL(f,folder),'utf8')))).join('\n').split('\n').filter(l=>l.split('|')[0].includes('ŏ')).map(l=>parseInt(l)+'|'+l.split('|')[1]))
  for(const m of missions)assert.ok(events.has(m.e.join('|')),m.id)
})
test('a flight is complete from start to end and lands where it should',()=>{
  for(const m of missions){
    const f=flight(m,pads),land=f.phases.find(p=>p.id==='surface')
    assert.ok(f.total>5&&f.total<120,m.id)
    for(let i=0;i<=40;i++){
      const {camera}=f.at(f.total*i/40)
      assert.ok([camera.F,camera.up,camera.dir].every(v=>[v.x,v.y,v.z].every(Number.isFinite))&&camera.d>0,m.id+' '+i)
    }
    if(kindOf(m)==='land')assert.ok(land,m.id)
  }
  const [lon,lat]=moonPlace(onMoon(23.5,.7))
  assert.ok(Math.abs(lon-23.5)<1e-6&&Math.abs(lat-.7)<1e-6)
})
test('the ground below Friendship 7 ends at its landing place',()=>{
  const m=missions.find(m=>m.id==='friendship7'),lines=groundTrack(m,pads[m.pad].at)
  assert.equal(lines.length,4)
  const [lon,lat]=lines[3].at(-2)
  assert.ok(Math.hypot(lon-m.down[0],lat-m.down[1])<5)
  assert.ok(lines.flat().every(([,b])=>Math.abs(b)<33))
})
test('the disc beside the globe shows the near side',()=>{
  assert.ok(onDisc([0,0])[2]>.99&&onDisc([90,0])[0]>.99&&onDisc([0,90])[1]<-.99&&onDisc([180,0])[2]<0)
  assert.deepEqual(flightsOf(missions,[1969,1969]).map(m=>m.id),['apollo10','apollo11','apollo12'])
})
