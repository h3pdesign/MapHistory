import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {alpine,FAR,HALF,inSight,mountains,NEAR,range,RINGS,TURNS,wider} from './beyond.js'
import {castles3d} from './index.js'

const file=name=>new URL('../../public/castles/alps/'+name,import.meta.url),load=id=>castles3d.find(c=>c.id===id)?.load()
const land=async id=>{const b=readFileSync(file(id+'.dem')),{zero}=await load(id);return mountains(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),zero)}

test('every castle with mountains has their heights and colours',async()=>{
  for(const id of Object.keys(alpine)){
    assert.ok(await load(id),id)
    assert.equal(statSync(file(id+'.dem')).size,2*(2*NEAR*NEAR+RINGS*TURNS),`run python3 scripts/castle_alps.py ${id}`)
    assert.ok(statSync(file(id+'.webp')).size<350e3,id)
  }
})
test('castles in sight of each other have mountains and stand on the near land',async()=>{
  for(const pair of inSight){
    const [a,b]=await Promise.all(pair.map(([id])=>{assert.ok(alpine[id],id);return load(id)}))
    assert.ok(Math.abs(a.spot[0]-b.spot[0])*111320*Math.cos(a.spot[1]*Math.PI/180)<HALF-250&&Math.abs(a.spot[1]-b.spot[1])*111200<HALF-250,a.id)
  }
})
test('the Säuling stands south of Neuschwanstein, and both lands meet at the edge',async()=>{
  const {height}=await land('neuschwanstein')
  // 2,047 m high, 2.6 km away at 47.5346 N, 10.7556 E.
  let top=-1e9;for(let x=0;x<900;x+=30)for(let z=2100;z<3000;z+=30)top=Math.max(top,height(x,z)+965)
  assert.ok(Math.abs(top-2047)<60,String(top))
  for(const [x,z] of [[HALF,300],[-500,HALF],[-HALF,-HALF]])assert.ok(Math.abs(height(x,z)-height(x*1.0001,z*1.0001))<8,`${x} ${z}`)
})
test('the ground of a neighbour takes the place of the mountains around it, and nowhere else',()=>{
  const y=wider(()=>1,{land:{height:()=>2},from:260,others:[{x:900,z:0,y:50,ground:()=>3}]})
  assert.deepEqual([y(0,0),y(600,0),y(900,20)],[1,2,53])
})
test('the far mountains are whole and look upwards',()=>{
  const {at,normal,pieces}=range((x,z)=>Math.sin(x/900)*200+Math.cos(z/700)*150,4)
  assert.ok(at.every(Number.isFinite)&&normal.every(Number.isFinite)&&pieces.every(p=>p.length))
  assert.ok(Math.max(...at)<=FAR*1.001&&normal.every((v,i)=>i%3!==1||v>0))
})
