import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import vm from 'node:vm'
import {engines as list} from '../engines/list.js'
import {packMaps,packRunner} from '../../scripts/tv-maps.mjs'
import {vessels} from '../ships.js'

const frame={chart:'rome200',lang:'en',globe:true,lon:15,lat:41,tilt:0,zoom:4,w:860,h:470,scale:860,dpr:1,alpha:.75,river:'#2f7480',years:[100,200],
  extent:[-3000,2000],heard:0,history:true,noRoutes:false,noRoads:false,boxes:[]}

// Runs the packed map code as the Apple TV app does, with a stand-in for the native side.
test('the Apple TV bundle lists the regions and draws a map with its buttons',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-')
  t.after(()=>rm(out,{recursive:true}))
  await packMaps(out)
  const {groups,maps,closeUps}=JSON.parse(await readFile(out+'/atlas.json'))
  assert.ok(groups.length>=4&&maps.length===3&&closeUps.every(box=>box.length===5))
  for(const area of groups.flatMap(g=>g.areas))assert.ok(area.name.length===2&&area.view.length===3,area.id)

  const jobs=[],posts=[],errors=[],asked=new Set()
  let data,count=0,closed=0,trimmed=0,kept=0
  const world=vm.createContext({native:{
    font(){},word(){},shape:()=>({}),measure:(font,spacing,text)=>text.length*6,photo:()=>[300,400],redraw(){},
    buffer:list=>{data=list},
    run:n=>{count+=n;assert.ok(!data.subarray(0,n).some(Number.isNaN),'a number is missing in the drawing')},
    close:(...numbers)=>{closed++;assert.ok(numbers.length===8&&numbers.every((n,i)=>i===5?n>=0:n>0),'the fine coast needs its canvases and two lengths')},
    keep:id=>{kept++;assert.ok(id>0)},
    trim:(id,far)=>{trimmed++;assert.ok(id>0&&far>0)},
    read:file=>asked.add(file)&&readFileSync(new URL('../../public/'+file,import.meta.url),'utf8'),
    after:id=>jobs.push(id),post:text=>posts.push(JSON.parse(text)),log:text=>errors.push(text)
  }})
  vm.runInContext(await readFile(out+'/maps.js','utf8'),world)
  const atlas=vm.runInContext('atlas',world)
  assert.equal(atlas.picture(frame).ready,false)
  for(let i=0;i<20;i++){
    await new Promise(done=>setImmediate(done))
    while(jobs.length)atlas.ring(jobs.shift())
  }
  assert.equal(atlas.picture(frame).ready,true)
  while(jobs.length)atlas.ring(jobs.shift())
  assert.ok(count>1000)
  assert.match(JSON.stringify(posts.at(-1).panel),/Trajan/)
  // Close up at Housesteads the Wall arrives with its two files.
  const near={...frame,lon:-2.3302,lat:55.0133,zoom:34000,scale:12e6,heard:1}
  atlas.picture(near)
  for(let i=0;i<20;i++){
    await new Promise(done=>setImmediate(done))
    while(jobs.length)atlas.ring(jobs.shift())
    atlas.picture(near)
  }
  assert.match(JSON.stringify(posts.at(-1).panel),/Hadrian's Wall/)
  // So close up the lands end at the fine coast.
  assert.ok(closed&&trimmed)
  assert.ok(asked.has('hadrian/map.json')&&asked.has('hadrian/detail.json'))
  // The railways come with their switch, close up with the finer files.
  const later={...frame,chart:'coldwar',lon:10,lat:51,zoom:14,scale:3000,years:[1945,1991],heard:1}
  for(const rails of [false,true]){
    for(let i=0;i<20;i++){
      atlas.picture({...later,rails})
      await new Promise(done=>setImmediate(done))
      while(jobs.length)atlas.ring(jobs.shift())
    }
    assert.equal(/OpenHistoricalMap/.test(JSON.stringify(posts.at(-1).panel)),rails)
    assert.equal([...asked].some(file=>file.startsWith('railways/mid/')),rails)
  }
  // The areas of the confessions show only in their time.
  const then={...frame,chart:'thirty',lon:10,lat:51,years:[1600,1640],heard:1}
  const churches=faiths=>{const before=count;atlas.picture({...then,faiths});return count-before}
  for(let i=0;i<20;i++){
    churches({protestant:true,catholic:true})
    await new Promise(done=>setImmediate(done))
    while(jobs.length)atlas.ring(jobs.shift())
  }
  assert.ok(churches({protestant:true,catholic:true})>churches({protestant:false,catholic:false}))
  // Without the small towns there is less to draw.
  const drawn=noSmall=>{const before=count;atlas.picture({...frame,noSmall});return count-before}
  assert.ok(drawn(true)<drawn(false))
  // The siege of Dybbøl has its buttons only while 1864 is among the visible years.
  for(const [years,shown] of [[[100,200],false],[[1800,1900],true],[[1900,2000],false]]){
    for(let i=0;i<20;i++){
      atlas.picture({...later,chart:'denmark',years})
      await new Promise(done=>setImmediate(done))
      while(jobs.length)atlas.ring(jobs.shift())
    }
    assert.equal(/Siege of Dybbøl/.test(JSON.stringify(posts.at(-1).panel)),shown,years.join())
  }
  // Every region opens its map without an error.
  for(const {id,map,view:[lon,lat,zoom],span} of groups.flatMap(g=>g.areas).filter(a=>a.map&&a.span)){
    const there={...frame,chart:map,area:id,lon,lat,zoom,scale:250*zoom,years:span,extent:span,heard:1,shipSize:60}
    for(let i=0;i<8;i++){
      atlas.picture(there)
      await new Promise(done=>setImmediate(done))
      while(jobs.length)atlas.ring(jobs.shift())
    }
    assert.deepEqual(errors,[],id+' '+map)
  }
  // With an inventor chosen the app hears which events to keep to.
  atlas.picture({...frame,chart:'inventors',area:'ŝ',lon:10,lat:50,years:[1871,1914],heard:1,shipSize:60})
  atlas.person('diesel','')
  while(jobs.length)atlas.ring(jobs.shift())
  assert.ok(posts.findLast(p=>p.only).only.length)
  // The ships of the expeditions, and those of a voyage that plays by day and hour.
  for(const name in vessels)for(const left of [false,true])for(const style of ['drawn','solid'])atlas.ship(name,256,left,style)
  assert.equal(kept,4*Object.keys(vessels).length)
  const hunt={...frame,chart:'ww2',lon:-20,lat:55,years:[1941,1941],extent:[1939,1945],heard:1,shipSize:60,shipStyle:'solid'}
  atlas.play('ww2','bismarck')
  let voyage
  for(let i=0;i<20;i++){
    voyage=posts.findLast(p=>p.voyage)?.voyage
    atlas.picture({...hunt,...voyage&&{voyage:voyage.count,clock:voyage.moments[3].at}})
    await new Promise(done=>setImmediate(done))
    while(jobs.length)atlas.ring(jobs.shift())
  }
  assert.ok(voyage)
  // Whole squadrons, playing and at rest.
  const before=voyage.count
  atlas.play('sevenyears','fleets')
  for(let i=0;i<20;i++){
    voyage=posts.findLast(p=>p.voyage)?.voyage
    atlas.picture({...hunt,chart:'sevenyears',years:[1755,1762],extent:[1753,1763],...voyage.count>before&&{voyage:voyage.count,clock:voyage.moments[17].at}})
    await new Promise(done=>setImmediate(done))
    while(jobs.length)atlas.ring(jobs.shift())
  }
  assert.ok(voyage.count>before)
  assert.deepEqual(errors,[])
  // The small maps of the World Wars, on a canvas with a size of its own: the first call loads, the next one draws.
  for(const war of ['ww1','ww2']){
    const order=JSON.stringify({war,at:8,frame:'europe',german:false,wide:757,high:443,dense:2.8}),before=count
    atlas.war(order)
    for(let i=0;i<5;i++)await new Promise(done=>setImmediate(done))
    assert.equal(atlas.war(order),true,war+' '+errors.join(' '));assert.ok(count>before)
  }
})

test('the Apple TV bundle of the engines draws and moves every machine of the website',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-')
  t.after(()=>rm(out,{recursive:true}))
  await packRunner(out)
  const world=vm.createContext({})
  vm.runInContext(await readFile(out+'/engines.js','utf8'),world)
  const engines=vm.runInContext('engines',world)
  await engines.ready
  // What TV/EngineDrawing.swift can draw.
  const missing=new Set(),swift=readFileSync(new URL('../../TV/EngineDrawing.swift',import.meta.url),'utf8')
  for(const {id,load} of list){
    const {machine}=await load(),rows=JSON.parse(engines.engine(JSON.stringify({id,german:true})))
    assert.ok(rows.length>90,id)
    for(const [,tag,attributes] of rows){
      if(tag!=='stop'&&!swift.includes('"'+tag+'"'))missing.add(id+' '+tag)
      for(const name of Object.keys(attributes))if(!/^(data-(?!part)|xmlns|viewBox|pointer-events|patternUnits|role|font-family|aria-)/.test(name))if(!swift.includes('"'+name+'"'))missing.add(id+' '+name)
    }
    for(let step=0;step<machine.tour.length;step++){
      const moved=engines.engineFrame(JSON.stringify({by:.1,speed:machine.speed,step}))
      const {changes,signs}=JSON.parse(moved)
      assert.ok(changes&&changes.split('|').every(change=>/^\d+ [\w-]+ ./.test(change)),id+' '+step)
      assert.ok(signs.length===machine.parts.length&&signs.every(at=>at.length===2),id)
      assert.ok(!/NaN|undefined/.test(moved),id)
    }
    assert.ok(JSON.parse(engines.engine(JSON.stringify({id,german:false,cover:true}))).length<=rows.length,id)
  }
  assert.deepEqual([...missing],[])
})
