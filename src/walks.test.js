import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {walks} from './walks/index.js'
import {columns,floors,walkable} from './walkGround.js'
import {light} from './walks/light.js'
import {plots} from './walks/wonderPlots.js'
import {take} from './walks/wonders.js'
import {raise} from './castles/raise.js'

// The Forum stands in the model of the city, which needs a browser. Here it gets flat land instead.
const flat={forum:[[-253,-41],[-136,17],[-117,-33],[-218,-88]],road:[[89,131],[-132,-33]],solid:new Float32Array(),land:{x0:-300,z0:-130,step:2,nx:207,heights:new Float32Array(207*151).fill(14)}}
// A wonder is walked in its model, as src/walks/wonderView.js raises it.
async function wonder(plot){
  const {castle}=await import(`./castles/${plot.castle}.js`),{buffer,byteOffset,length}=readFileSync(`public/castles/${castle.dem}.dem`),folk=[]
  return take(castle,raise(castle,buffer.slice(byteOffset,byteOffset+length),{forest:true,folk}),folk,plot)
}
// Stops that one reaches through a fade only, because nobody could walk from one to the other.
const apart={titanic:[9,10]}

test('each place has a picture, both languages and a mark of how sure it is',async()=>{
  assert.equal(new Set(walks.map(w=>w.id)).size,walks.length)
  for(const w of walks){
    assert.ok(existsSync(`public/walks/${w.id}.webp`),w.id)
    assert.ok(['measured','reconstructed','estimated'].includes(w.level),w.id)
    const {stops}=await w.tour()
    for(const s of [w.name,w.when,w.text,w.why,...stops.flatMap(s=>[s.title,s.text])])assert.ok(s.length===2&&s.every(Boolean),w.id+' '+s[0])
    for(const s of stops)assert.ok([...s.at,...s.look].length===6&&[...s.at,...s.look].every(Number.isFinite),w.id)
  }
})
for(const {id,tour,given} of walks)test(`${id}: whole shapes, and a way from stop to stop`,async()=>{
  const {build,about}=await import(`./walks/${id}.js`),place=build(plots[id]?await wonder(plots[id]):given?await (await given()).buildHome(id,true):flat),{stops}=await tour(),zones=new Set(place.zones.map(z=>z.id))
  for(const m of place.meshes){assert.ok(zones.has(m.zone));assert.ok(m.position.every(Number.isFinite)&&m.normal.every(Number.isFinite),m.zone+' '+m.surface);assert.ok(m.index.every(i=>i<m.position.length/3))}
  for(const z of place.zones)for(const other of z.sees||[])assert.ok(zones.has(other),`${z.id} sees ${other}`)
  const {figure,cell=.12,box,low:deep,high:tall}=about.walk||{},low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9],parts=[...place.meshes.filter(m=>!m.ghost),...place.solid||[]]
  for(const {position:p} of parts)for(let i=0;i<p.length;i++){low[i%3]=Math.min(low[i%3],p[i]);high[i%3]=Math.max(high[i%3],p[i])}
  const g=walkable(floors(columns({parts,box:box||[low[0],high[0],low[2],high[2]],low:deep??low[1]-.1,high:tall??high[1]+.1,cell}),figure||{tall:1.66,step:.42,body:.2}),place.links)
  if(id==='rome')return
  const at=stops.map(s=>g.nearest(...s.at,4,2));assert.ok(at.every(Boolean))
  assert.deepEqual(at.slice(1).flatMap((p,i)=>g.way(at[i],p)?[]:[i+1]),apart[id]||[])
})
test('light reaches a lit floor and not the far side of a wall',async()=>{
  const {kit}=await import('./walks/kit.js'),k=kit();k.zone('a',{ambient:[0,0,0]});k.use('stone',()=>{k.box(-3,3,-.2,0,-2,2);k.box(-.1,.1,0,3,-2,2)});k.lamp(1.5,1.5,0,[2,2,2])
  const place=k.done();light(place);const [m]=place.meshes,near=s=>{let best=0;for(let i=0;i<m.position.length;i+=3)if(m.normal[i+1]>.9&&Math.abs(m.position[i]-s*1.5)<.6&&Math.abs(m.position[i+2])<.6)best=Math.max(best,m.lit[i]);return best}
  assert.ok(near(1)>.2);assert.ok(near(-1)<near(1)/4)
})
test('the sea to choose grows from calm to storm, and a boat never leans further than it says',async()=>{
  const {seas,rolling}=await import('./seaState.js'),list=Object.values(seas)
  assert.deepEqual(Object.keys(seas),['calm','moderate','rough','storm'])
  for(const s of list){assert.ok(s.name.length===2&&s.name[0]!==s.name[1]);for(let t=0;t<200;t+=.7){const l=rolling(s,t);assert.ok(Math.abs(l.roll)<=s.roll*Math.PI/180+1e-9&&Math.abs(l.pitch)<=s.pitch*Math.PI/180+1e-9)}}
  for(const key of ['wave','roll','pitch'])for(let i=1;i<list.length;i++)assert.ok(list[i][key]>list[i-1][key],key)
})
