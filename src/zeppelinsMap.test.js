import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups,periods} from './zeppelinsMap.js'
import {airships} from './airships.js'
import {pose} from './zeppelins/fire.js'
import {plan} from './zeppelins/flight.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url),'utf8'))
const there=file=>stat(new URL('../public/'+file,import.meta.url))
test('every place of the zeppelins has a kind, both languages and sources',async()=>{
  const {kinds,sites}=await json('zeppelins/map')
  assert.ok(sites.length>=28)
  for(const [kind,level,first,last,,lon,lat,names,text,sources] of sites){
    assert.ok(groups[kinds[kind][0]]&&steps[level]&&first<=last&&Math.abs(lon)<=180&&Math.abs(lat)<=90,names[0])
    assert.ok([...names,...text].every(Boolean)&&sources.length&&sources.every(url=>url.startsWith('https://')),names[0])
  }
})
test('the periods of the zeppelins follow each other',()=>periods.forEach(([first,last],i)=>assert.ok(first<=last&&(!i||first===periods[i-1][1]+1))))
test('every airship has a model and a picture',async()=>{
  const {ships}=await json('zeppelins/zeppelins')
  for(const {id} of ships){assert.ok(airships[id],id);await there(`zeppelins/ships/${id}.webp`)}
})
test('every flight has a ship and runs forward from its first to its last place',async()=>{
  const {ships,flights}=await json('zeppelins/zeppelins')
  for(const f of flights){
    assert.ok(ships.some(s=>s.id===f.ship)&&f.n.every(Boolean)&&f.src[1].startsWith('https://'),f.id)
    const p=plan(f)
    assert.ok(p.long>0&&p.total>5000&&p.along(0)===0&&Math.abs(p.along(p.total)-p.long)<1,f.id)
    for(const b of p.berths){assert.ok(b.t.every(Boolean),f.id);if(b.from&&b.to<Infinity)assert.equal(p.along(b.from),p.along(b.to),f.id)}
    for(let i=1;i<p.captions.length;i++)assert.ok(p.captions[i].start>p.captions[i-1].start,f.id)
  }
})
test('the Hindenburg sinks from the air to the ground in 34 seconds, without a leap',()=>{
  let last=pose(0)
  assert.ok(last.high>60&&Math.abs(last.pitch)<.001)
  for(let s=.1;s<45;s+=.1){const now=pose(s);assert.ok(Math.abs(now.high-last.high)<2&&Math.abs(now.pitch-last.pitch)<.03&&now.high>0,String(s));last=now}
  assert.ok(pose(34).pitch<.01&&pose(34).high<airships.lz129.hull[1]/2)
})
test('the time of a flight never runs back, even where only the day of a place is known',async()=>{
  for(const f of (await json('zeppelins/zeppelins')).flights.filter(f=>f.way)){
    const clocks=plan(f).captions.map(c=>c.clock).filter(c=>c!==null)
    clocks.forEach((c,i)=>assert.ok(!i||c>=clocks[i-1],f.id))
  }
})
