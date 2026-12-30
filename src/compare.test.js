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
test('every part that the models name has its words, and the guns find their line in the armament',async()=>{
  const {readdirSync}=await import('node:fs'),{partWords}=await import('./partWords.js'),{armsOf,partFacts,twinOf}=await import('./partFacts.js')
  const files=readdirSync(new URL('.',import.meta.url),{recursive:true}).filter(f=>f.endsWith('.js')&&!f.endsWith('.test.js')).map(f=>readFileSync(new URL(f.replaceAll('\\','/'),import.meta.url),'utf8')).filter(s=>/from '[./]+partMarks\.js'/.test(s)),named=new Set()
  for(const s of files){
    for(const [,kind] of s.matchAll(/\b(?:start|named|part2?)\('(\w+)'/g))named.add(kind)
    for(const [,names] of s.matchAll(/namedAll\(\{([^}]*)\}/g))for(const [,kind] of names.matchAll(/(\w+):'/g))named.add(kind)
  }
  assert.ok(named.size>90)
  assert.deepEqual([...named].filter(k=>!partWords[k]),[])
  for(const [kind,{n,text}] of Object.entries(partWords))assert.ok(n.length===2&&text.length===2&&[...n,...text].every(Boolean),kind)
  const {w}=byId.get('bismarck').ship.arms
  assert.deepEqual(armsOf(w,'turret',{cm:24.1,barrels:2}),['8x38cm 4t2'])
  assert.deepEqual(armsOf(w,'gun',{cm:9.5,barrels:2}),['16x10.5cm aa'])
  assert.deepEqual(armsOf(w,'gun',{cm:1}),[])
  const t=en=>en,number=String
  const {shipMount}=await import('./shipMount.js'),{usGuns}=await import('./iowa.js'),{marksIn}=await import('./partPick.js')
  const mounts=['u40','u20','u40'].map(type=>({kind:'gun',...shipMount(type,usGuns[type])}))
  const geometry=new T.BoxGeometry(3,2,1).toNonIndexed()
  geometry.userData.marks=mounts.map((m,i)=>[i*12,m])
  const marks=marksIn(new T.Mesh(geometry),'hull')
  assert.deepEqual(marks.map(m=>m.mounts),[2,1,2])
  assert.equal(marks[0].extent.l,3)
  for(const [index,name] of ['Bofors · 4 × 40 mm','Oerlikon · 1 × 20 mm'].entries()){
    const facts=partFacts(byId.get('iowa'),marks[index],t,number)
    assert.equal(facts.rows[0][1],name)
  }
  assert.match(partFacts(byId.get('iowa'),{kind:'turret',cm:36.5,barrels:3},t,number).rows[0][1],/^9 × 16-inch gun/)
  assert.match(partFacts(byId.get('tiger1'),{kind:'tankturret'},t,number).rows[0][1],/88 mm/)
  assert.equal(twinOf('turret',['gun','track'],'armour'),'gun')
  assert.equal(twinOf('anchor',['gun'],'armour'),undefined)
})
test('joined geometries keep the marks of their parts',async()=>{
  const {merged,named,stamped}=await import('./partMarks.js'),box=()=>stamped(new T.BoxGeometry(1,1,1)),list=[box(),named('funnel',box)(),named('hull',()=>named('gun',box,()=>({cm:15}))())()]
  assert.deepEqual(merged(list).userData.marks.map(([at,m])=>[at,m?.kind,m?.cm]),[[0,undefined,undefined],[24,'funnel',undefined],[48,'gun',15]])
})
