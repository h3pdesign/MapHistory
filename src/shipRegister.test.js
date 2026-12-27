import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {battles,loadBattle} from './battles/index.js'
import {gunBadge,gunBand,gunWords} from './shipGuns.js'
import {listed,shipsOf,vessels,flies} from './ships.js'
import {sectionOf} from './links.js'
import {voyageModel} from './voyageModels.js'
import {landModels} from './land/register.js'
import {planeModels} from './airRegister.js'
import {wonderGroups,wonders} from './wonderWeapons.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/ships/'+name,import.meta.url),'utf8'))
const index=read('index.json'),{ships,classes,battles:sources}=read('details.json'),models=read('models.json')
for(const d of Object.values(ships))Object.assign(d,classes[d.as])

test('the register holds every vessel of the journeys and every ship of the sea battles',async()=>{
  const ids=new Set(index.map(s=>s.id))
  assert.equal(ids.size,index.length)
  for(const id of listed)for(const {name} of shipsOf(id))if(name&&!flies(name))assert.ok(ids.has(name),`${id}: ${name} is missing. Run node scripts/ships.mjs`)
  const count={}
  for(const s of index)for(const b of ships[s.id].battles||[])count[b[0]]=(count[b[0]]||0)+(s.t?b[1]:1)
  for(const {id} of battles.filter(b=>b.sea)){
    const {sea}=await loadBattle(id)
    assert.equal(count[id],sea.ships.filter(s=>s.kind!=='fort').length,`${id}: run node scripts/ships.mjs`)
    assert.ok(sources[id].length,id)
  }
})
test('every ship has a model, a picture and texts in both languages',()=>{
  const files=new Set(readdirSync(new URL('../public/ships/models/',import.meta.url)))
  for(const s of index){
    const d=ships[s.id]
    assert.ok(models[s.p]&&files.has(s.p+'.webp'),`${s.id}: run node scripts/ship-pictures.mjs`)
    if(d.model.model==='voyage')assert.ok(vessels[d.model.name],s.id)
    for(const pair of [s.n,d.story,d.kind,d.rig,d.crew,d.fate,d.look])if(pair)assert.ok(pair.length===2&&pair.every(Boolean),`${s.id}: ${pair}`)
    assert.ok(d.story||d.kind||d.battles,s.id)
    if(d.link)assert.ok(ships[d.link],s.id)
  }
  assert.equal(files.size,Object.keys(models).length)
})
test('the model of the Victory has her guns and measures',()=>{
  const beside=globalThis.document,c=new Proxy({},{get:(o,k)=>o[k]||(()=>({width:100,addColorStop(){}})),set:(o,k,v)=>(o[k]=v,true)})
  globalThis.document={createElement:()=>({getContext:()=>c})}
  try{
    const {mesh,guns,length,beam}=voyageModel('victory1805'),d=ships['victory-1795'],p=mesh.getAttribute('position').array
    assert.deepEqual(d.model,{model:'fine',kind:'victory1805'})
    assert.equal(guns.length,104)
    assert.ok(Math.abs(length-d.size[0])<1&&Math.abs(beam-d.size[1])<.5)
    assert.ok(p.every(Number.isFinite))
  }finally{globalThis.document=beside}
})
test('the Skuldelev ships have their measures and tell what was found',()=>{
  const beside=globalThis.document,c=new Proxy({},{get:(o,k)=>o[k]||(()=>({addColorStop(){}})),set:(o,k,v)=>(o[k]=v,true)})
  globalThis.document={createElement:()=>({getContext:()=>c})}
  try{
    for(const [name,states] of [['skuldelev1',[0,.5]],['skuldelev2',[0,1]],['skuldelev3',[0,1]],['skuldelev5',[0,1]],['skuldelev6',[0,.5]]]){
      const {mesh,finds,water,length,beam}=voyageModel(name),p=mesh.getAttribute('position'),hull=new Set(mesh.index.array.slice(0,finds.end)),xs=[...hull].map(i=>p.getX(i))
      assert.ok(p.array.every(Number.isFinite),name)
      assert.ok(Math.abs(Math.max(...xs)-Math.min(...xs)-length)<.2,name)
      assert.equal(finds.parts.length,p.count)
      assert.deepEqual([...new Set([...hull].map(i=>finds.parts[i]))].sort(),states,name)
      assert.ok(water.every(Number.isFinite)&&Math.max(...water)*2<beam&&water[16]*2>beam*.6,name)
    }
  }finally{globalThis.document=beside}
})
test('the ships have a section of their own and a cover on the start page',()=>{
  assert.equal(sectionOf('#ships?ship=fram'),'ships')
  assert.ok(existsSync(new URL('../public/start/ships.webp',import.meta.url)))
})

test('every ship names her type in both languages, and guns can be read',()=>{
  const {arms}=read('details.json')
  for(const [id,d] of Object.entries(ships)){
    assert.ok(d.type?.length===2&&d.type.every(Boolean),`${id} has no type`)
    if(d.arms!=null)assert.ok(arms[d.arms],id)
  }
  for(const {w} of arms)for(const text of w)assert.match(text,/^(ram|~?\d+ (planes|mines)|(\d+|\?)x[\d./]+(in|cm|mm|pdr|livre|libra)( (c|s|aa|tt|lower|middle|upper|spar|main|ends|\d+t[1-4](\+\d+t[1-4])*))?)$/)
  assert.deepEqual(ships['victory-1795'].type,['First-rate ship of the line, 100 guns','Linienschiff ersten Ranges, 100 Kanonen'])
  assert.equal(ships.bismarck.type[0],'Bismarck-class battleship')
})

test('the dated history is in order, in both languages and names its sources',()=>{
  const {ships:past,sources:books}=read('history.json')
  for(const [id,rows] of Object.entries(past)){
    assert.ok(ships[id]&&rows.length,id)
    for(const [date,en,de,book] of rows){
      assert.match(date,/^\d{4}(-\d\d){0,2}(\.\.\d{4}(-\d\d){0,2})?$/,id)
      assert.ok(en&&de&&/^https:/.test(books[book]?.[1]),`${id} ${date}`)
    }
    assert.deepEqual(rows.map(r=>r[0].slice(0,4)),rows.map(r=>r[0].slice(0,4)).sort(),id)
  }
  assert.ok(past['victory-1795'].some(r=>r[0]==='1805-10-21'))
})

test('measured ships carry their own length, beam and source into the model',()=>{
  const measured=Object.entries(ships).filter(([,d])=>d.model.own)
  assert.ok(measured.length>=60)
  for(const [id,d] of measured){
    const [length,beam,ports]=d.model.own
    assert.ok(length>20&&length<65&&length/beam>3&&length/beam<5&&ports>=0&&ports<18,`${id} ${d.model.own}`)
    assert.deepEqual(d.size,[length,beam])
    // Ships from data/navies/sailing-ships.txt name the source of their measures among their other sources.
    assert.match((d.measured||d.see[0])[1],/^https:/,id)
  }
})

test('the Kriegsmarine is complete by the lists of data/kriegsmarine.txt',()=>{
  const {ships:past}=read('history.json'),list=index.filter(s=>s.c==='germany'&&s.y>1919&&ships[s.id].as!=null)
  assert.equal(list.filter(s=>s.k==='submarine').length,1153)
  for(const s of list)assert.ok(past[s.id]?.length,s.id)
  assert.ok(ships['u-47'].fate[0].includes('1941')&&ships.bismarck&&ships.tirpitz&&ships['scharnhorst-1936'])
})
test('the war ensign of 1935 stands only on ships of the Kriegsmarine that came into service',()=>{
  const {classes}=read('details.json'),flagOf=s=>({...ships[s.id],...classes[ships[s.id].as]}).model.flag
  for(const s of index)if(flagOf(s)==='german1938')assert.ok(s.c==='germany'&&(s.z||1945)>1935,s.id)
  assert.equal(flagOf(index.find(s=>s.n[0]==='Seydlitz'&&s.y>1919)),undefined)
  assert.equal(flagOf(index.find(s=>s.n[0]==='Seydlitz'&&s.y<1919)),'germanWar')
})
test('events and themes of the ships exist in the history',()=>{
  const history=name=>JSON.parse(readFileSync(new URL(`../public/history/${name}.json`,import.meta.url),'utf8'))
  const keys=new Set(history('manifest').pages.flatMap((_,i)=>history('index-'+i)).map(r=>r[0]+' '+r[9])),{events,onMap}=read('details.json')
  for(const [year,title] of [...events,...Object.values(onMap)])assert.ok(keys.has(year+' '+title),`${year} ${title}: correct data/ship-atlas.txt and run node scripts/ships.mjs`)
  for(const s of index)for(const i of ships[s.id].events||[])assert.ok(events[i],s.id)
  const marks=new Set(readdirSync(new URL('./maps/',import.meta.url)).map(f=>/area:\{id:'(.+?)'/.exec(readFileSync(new URL('./maps/'+f,import.meta.url),'utf8'))?.[1]))
  for(const s of index)for(const mark of s.a||'')assert.ok(marks.has(mark),`${s.id}: ${mark}`)
})

test('guns have one scale of colours',()=>{
  assert.deepEqual(['30x36livre lower','28x18pdr upper','18x9pdr ends','2x6pdr ends'].map(w=>gunBand(w).level),[6,4,2,1])
  assert.deepEqual(['8x38cm 4t2','8x8in 4t2','105x2cm aa'].map(w=>gunBand(w).level),[6,4,1])
  assert.equal(gunBand('8x53.3cm tt'),undefined)
  assert.deepEqual([120,98,74,50,32,18].map(n=>gunBadge(n).level),[6,5,4,3,2,1])
  assert.equal(gunBadge(0,['12x15cm 6t2','8x38cm 4t2']).words[0],'8 × 38 cm')
})

test('no two groups of steel ships use the same name for a class',async()=>{
  const seen=new Map()
  for(const [file,name] of [['steelClasses','steel'],['ironclads','ironclads'],['pacificClasses','pacific'],['atlanticClasses','atlantic'],['kriegsmarineClasses','kriegsmarine']])for(const key of Object.keys((await import('./'+file+'.js'))[name])){
    assert.ok(!seen.has(key),`${key} stands in ${seen.get(key)} and ${file}`)
    seen.set(key,file)
  }
})
test('every steel ship has a place and a height for her flag',async()=>{
  const {isSteel,steelPoints}=await import('./steelShip.js')
  for(const kind of new Set(Object.values(ships).map(s=>s.model?.kind).filter(k=>k&&isSteel(k)))){
    const {flag,ensign}=steelPoints(kind)
    assert.ok(flag>0&&ensign.every(Number.isFinite),kind)
  }
})

test('ships that were never finished or only planned are marked',()=>{
  const marked=index.filter(s=>s.b!==undefined)
  for(const s of marked)assert.ok([1,2,3,4].includes(s.b),s.id)
  for(const id of ['graf-zeppelin','seydlitz-1939','lutzow-1939'])assert.equal(index.find(s=>s.id===id).b,1,id)
  for(const [id,b] of [['john-f-kennedy-cvn-79',3],['george-w-bush',4]])assert.equal(index.find(s=>s.id===id).b,b,id)
  for(const id of ['bismarck','titanic','iowa','gerald-r-ford'])assert.equal(index.find(s=>s.id===id).b,undefined,id)
})

test('the Wunderwaffen stand in the group that their mark names',()=>{
  const all=new Map([...index,...landModels,...planeModels].map(s=>[s.id,s]))
  wonderGroups.forEach(([,ids],i)=>{for(const id of ids)assert.equal(all.get(id)?.b||0,Math.max(0,i-1),id)})
  assert.ok([...wonders].every(id=>all.has(id)))
  assert.equal(wonders.size,wonderGroups.flatMap(g=>g[1]).length)
})
test('the packing for the Apple TV can read the parts of the register',()=>{
  const line=readFileSync(new URL('./shipRegister.js',import.meta.url),'utf8').match(/^const parts=(\{ships:.*\})$/m)
  assert.ok(Function('kinds','return '+line[1])({tank:[]}).units,'scripts/tv-collections.mjs knows only kinds in this line')
})
test('every armament can be put into words in both languages',()=>{
  const {arms}=JSON.parse(readFileSync('public/ships/details.json','utf8'))
  for(const [id,{w}] of Object.entries(arms))for(const text of w)for(const l of [0,1]){
    let words
    assert.doesNotThrow(()=>{words=gunWords(text,(...both)=>both[l],n=>n.toLocaleString(['en','de'][l]))},`${id}: ${text}`)
    assert.ok(!/undefined|NaN/.test(words.join(' ')),`${id}: ${text}: ${words}`)
  }
})

// A ship whose name is taken gets the year in its address. When a new one takes the plain name instead, old links open the wrong ship: put ~ before the new name in its classes file.
// Addresses that were changed on purpose stand here, at best only until the change is published.
const moved=new Set('somali somali-1917 verdun verdun-1928 acheron acheron-1929 venus venus-1935 garland garland-1935 duncan duncan-1901 scott scott-1917'.split(' '))
/** Addresses of the published register that are gone or lead to a ship of another country or time */
const takenOver=(before,now)=>{
  const byId=new Map(now.map(s=>[s.id,s])),say=s=>s?`${s.n[0]}, ${s.c}, ${s.y}`:'no ship'
  return before.filter(s=>{const t=byId.get(s.id);return !t||t.c!==s.c||Math.abs(t.y-s.y)>5}).map(s=>[s.id,`${s.id}: was ${say(s)}, now ${say(byId.get(s.id))}`])
}
test('an address keeps leading to the same ship',async t=>{
  const ship=(id,c,y)=>({id,n:[id],c,y})
  assert.deepEqual(takenOver([ship('duncan','britain',1903),ship('hood','britain',1920),ship('gone','usa',1942)],[ship('duncan','usa',1942),ship('hood','britain',1918)]).map(([id])=>id),['duncan','gone'])
  let live
  try{
    const r=await fetch('https://h3pdesign.github.io/MapHistory/ships/index.json',{signal:AbortSignal.timeout(15000)})
    if(!r.ok)throw Error(r.status)
    const data=Buffer.from(await r.arrayBuffer())
    live=JSON.parse(data[0]===0x1f?gunzipSync(data):data)
  }catch(e){return t.skip('the published register cannot be read: '+e.message)}
  assert.deepEqual(takenOver(live,index).filter(([id])=>!moved.has(id)).map(([,text])=>text),[])
})
