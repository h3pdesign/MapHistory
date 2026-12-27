import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import * as T from 'three'
import {compareList,craftScale,measuresOf,pairs} from './compareData.js'
import {models,rover,spacecraft} from './moon/craft.js'

const read=name=>JSON.parse(readFileSync(new URL(`../public/${name}.json`,import.meta.url),'utf8'))
const list=compareList({ships:read('ships/index'),details:read('ships/details'),airships:read('zeppelins/zeppelins')}),byId=new Map(list.map(e=>[e.id,e]))

test('every model of the registers can be compared, each under an address of its own',()=>{
  assert.equal(byId.size,list.length)
  for(const group of ['ships','planes','airships','cars','trains','arms','ordnance','units','space'])assert.ok(list.some(e=>e.group===group),group)
  for(const e of list){
    assert.ok(e.n[0]&&e.link.startsWith('#')&&Object.keys(e.model).length===1,e.id)
    for(const v of Object.values(e.size))assert.ok(v===undefined||v>.05&&v<650,`${e.id}: ${v} m`)
  }
  for(const e of list.filter(e=>e.group!=='ships'))assert.ok(existsSync(new URL('../public/'+e.picture.slice(2),import.meta.url)),e.picture)
  for(const id of pairs.flat())assert.ok(byId.has(id),id)
})
test('measures say whether they were published and where the model differs',()=>{
  const box={l:270,w:33,h:45}
  assert.deepEqual(measuresOf(byId.get('iowa'),box),{l:{m:byId.get('iowa').size.l,sure:true},w:{m:33,sure:true},h:{m:45,sure:false}})
  assert.equal(measuresOf({group:'arms',kind:'tank',size:{l:8}},{l:10,w:3,h:2}).l.model,10)
  assert.deepEqual(Object.keys(measuresOf(byId.get('hoplite-sparta'),box)),['h'])
})
test('spacecraft have a scale, and it fits the published size',()=>{
  const names=list.filter(e=>e.kind==='craft').map(e=>e.id.slice(6))
  assert.deepEqual(names.filter(n=>!craftScale[n]),[])
  for(const [name,[scale,basis,source]] of Object.entries(craftScale)){
    assert.ok(name.startsWith('rover-')||models.craft.includes(name),name)
    assert.equal(!!basis,!!source,name)
    if(basis)assert.match(source,/^https:\/\//)
    for(const m of [scale].flat())assert.ok(m>.1&&m<20,name)
  }
  const size=(name,parts)=>{
    const box=new T.Box3(),made=name.startsWith('rover-')?{group:rover(name.slice(6)),parts:{}}:spacecraft(name),[m]=craftScale[name]
    if(parts)for(const id of parts)box.expandByObject(made.parts[id])
    else box.setFromObject(made.group)
    return box.getSize(new T.Vector3()).multiply(new T.Vector3(...[m].flat().length===3?m:[m,m,m])).toArray()
  }
  const near=(name,axis,metres,parts)=>{const v=size(name,parts)[axis];assert.ok(Math.abs(v/metres-1)<.06,`${name}: ${v.toFixed(2)} m, published ${metres} m`)}
  near('ranger',0,4.6);near('zond',0,9);near('sputnik2',1,4);near('surveyor',1,3.05);near('blueghost',1,2);near('luna9',1,2.7);near('slim',0,2.4)
  near('apollo',0,9.45,['descent','ascent']);near('apollo',1,6.99,['descent','ascent']);near('rover-vikram',0,.917);near('rover-apollorover',0,3.1);near('csm',1,11)
})
