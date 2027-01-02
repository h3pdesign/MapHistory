import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {faceOf,faceless,journeyGroups} from './startJourneys.js'
import {figures} from '../scripts/orders-figures.mjs'
import {startFlights} from './startFlights.js'
import {linerPicture,startLiners} from './startLiners.js'
import {startAviation} from './startAviation.js'
import {craftOf} from './aviationData.js'
import {startShipDetails} from './startShipDetails.js'
import {specials} from './shipSpecials.js'
import {startFiring} from './startFiring.js'
import {startSeaBattles} from './startSeaBattles.js'
import {landModels} from './land/register.js'
import {counts} from '../scripts/counts.mjs'
import {ordnance} from './land/ordnance.js'
import {airships} from './airships.js'
import {startCities} from './startCities.js'
import {startNews} from './startNews.js'
import {pages as walkPages,walks} from './walks/index.js'
import {cityOf,sectionOf} from './links.js'
import {startTexts} from '../scripts/start-texts.mjs'
import {stories} from './stories/index.js'
import {startLarge,startLineages} from './startLineages.js'
import {startOrders} from './startOrders.js'
import {startHistorians} from './startHistorians.js'
import {museums,nextMuseum} from './museums.js'
import {grid} from './startMapGrid.js'
import {mixCastles} from './startCastles.js'
import {castles3d} from './castles/index.js'
import {startComputers} from './startComputers.js'
import {exhibits} from './exhibits.js'
import {benches} from './workshop/list.js'
import {battles,wars} from './battles/index.js'
import {startPeriods} from './startPeriods.js'
import {sceneOf,scenes} from './startScene.js'
import {tiles,ways} from './startRooms.js'

test('the journeys of the start page exist with the same years',async()=>{
  const read=async name=>JSON.parse(await readFile(new URL('../public/expeditions/'+name+'.json',import.meta.url)))
  const {pages}=await read('manifest')
  const years=new Map((await Promise.all(Array.from({length:pages},(_,i)=>read('index-'+i)))).flat().map(row=>[row.id,row.years]))
  const rows=journeyGroups.flatMap(g=>g.rows)
  for(const [id,when] of rows)assert.equal(years.get(id),when,id)
  assert.equal(new Set(rows.map(([id])=>id)).size,rows.length)
})
test('every battle belongs to exactly one war',()=>{
  for(const b of battles)assert.equal(wars.filter(({fits})=>fits(b)).length,1,b.id)
})
test('the start page opens on one group of battles',()=>{
  const open=startPeriods.filter(({first})=>first)
  assert.equal(open.length,1)
  assert.ok(battles.some(open[0].fits))
})
test('every battle stands in exactly one period of the start page',()=>{
  for(const b of battles)assert.equal(startPeriods.filter(({fits})=>fits(b)).length,1,b.id)
})
test('the orders of the start page have their year and the picture of today’s habit and colour',async()=>{
  const read=async name=>readFile(new URL('../public/'+name,import.meta.url),'utf8')
  const [{orders},ways]=(await Promise.all(['map','overview'].map(name=>read('orders/'+name+'.json')))).map(text=>JSON.parse(text))
  for(const [key,year] of startOrders)assert.equal(orders[ways.findIndex(way=>way[0]===key)][3],year,key)
  for(const [key,svg] of await figures())assert.equal(await read('start/orders/'+key+'.svg'),svg,key)
})
test('the flights on the start page exist',async()=>{
  const source=await readFile(new URL('./start.js',import.meta.url),'utf8'),{missions}=JSON.parse(await readFile(new URL('../public/moon/missions.json',import.meta.url)))
  const rows=[...source.match(/const missions=\[([^]*?)\n(?:const|\/\/)/)[1].matchAll(/\['(\w+)','([^']+)',(\d+)\]/g)]
  assert.ok(rows.length>9)
  for(const [,id,name,year] of rows){
    const m=missions.find(m=>m.id===id)
    assert.ok(m?.pic&&m.n[0]===name&&m.a.startsWith(year),id)
  }
})
test('the flyovers on the start page are all flights of the zeppelins, with a picture',async()=>{
  const {flights}=JSON.parse(await readFile(new URL('../public/zeppelins/zeppelins.json',import.meta.url),'utf8'))
  assert.deepEqual(startFlights.map(f=>f[0]).sort(),flights.map(f=>f.id).sort())
  for(const [id,year] of startFlights){
    assert.equal(year,Number(flights.find(f=>f.id===id).y),id)
    await stat(new URL('../public/start/flyovers/'+id+'.webp',import.meta.url))
  }
})
test('the liners on the start page are in the ships register, with a picture',async()=>{
  const ships=new Map(JSON.parse(await readFile(new URL('../public/ships/index.json',import.meta.url))).map(s=>[s.id,s]))
  for(const [id,name,year] of startLiners){
    assert.ok(ships.get(id)?.k==='liner'&&ships.get(id).n[0].startsWith(name)&&ships.get(id).y===year,id)
    await stat(new URL('../public/'+linerPicture(id),import.meta.url))
  }
})

test('the aircraft on the start page are in the overview, with a picture',async()=>{
  for(const [id,en,de,year] of startAviation){
    assert.ok(craftOf(id)?.year===year&&en&&de,id)
    await stat(new URL('../public/aviation/planes/'+id+'.webp',import.meta.url))
  }
})
test('the start page shows every ship drawn in full detail',async()=>{
  assert.deepEqual(startShipDetails.map(s=>s[0]).sort(),Object.keys(specials).sort())
  for(const [id] of startShipDetails)await stat(new URL('../public/ships/'+id+'/cover.webp',import.meta.url))
})

test('the historians of the start page have a portrait and the dates of their page',async()=>{
  const {people,pictures}=JSON.parse(await readFile(new URL('../public/historians/map.json',import.meta.url),'utf8'))
  assert.equal(people.length,49)
  for(const [key,en,de,...dates] of startHistorians){
    const person=people.find(p=>p[0]===key)
    assert.deepEqual([...person.slice(2,4),...person[11].dates],[en,de,...dates])
    assert(pictures[key],key)
  }
})
test('the 3D cities on the start page open with the years of their view and have a picture',async()=>{
  for(const [to,image,years,name] of startCities){
    const id=cityOf(to),city=(await import(id==='paris'?'./parisAges.js':`./${id}3d.js`))[id+'3d']
    assert.deepEqual([years,name],[city.span,city.name],id)
    await stat(new URL('../public/start/'+image+'.webp',import.meta.url))
  }
})
test('the firing models on the start page are in the register, with their year and a picture',async()=>{
  const models=new Map([...JSON.parse(await readFile(new URL('../public/ships/index.json',import.meta.url))),...landModels].map(s=>[s.id,s]))
  for(const [id,,year] of startFiring){
    assert.equal(models.get(id)?.y,year,id)
    await stat(new URL('../public/start/firing/'+id+'.webp',import.meta.url))
  }
})
test('the sea battles on the start page exist, with a picture',async()=>{
  for(const id of startSeaBattles){
    assert.ok(battles.find(b=>b.id===id)?.sea,id)
    await stat(new URL('../public/battles/'+id+'-thumb.webp',import.meta.url))
  }
})
test('the start page opens on one group of journeys',()=>assert.equal(journeyGroups.filter(({first})=>first).length,1))
test('the numbers on the start page are counted, not written by hand',async()=>{
  const source=await readFile(new URL('./start.js',import.meta.url),'utf8'),n=counts(),ships=JSON.parse(await readFile(new URL('../public/ships/index.json',import.meta.url)))
  const used=[...source.matchAll(/counted\.(\w+)/g)].map(([,key])=>key)
  assert.ok(used.length)
  for(const key of used)assert.ok(key in n,key)
  for(const [key,value] of Object.entries(n))assert.ok(Number.isInteger(value)&&value>0,key)
  assert.equal(n.tanks+n.cannons+n.units+n.ordnance,landModels.length)
  const all=ships.length+landModels.length+n.planes+n.airships+n.cars+n.trains
  assert.ok(n.registered<=all&&n.registered>all-100,`${n.registered} of ${all}`)
})
test('every museum has a picture, both languages and links into the site',async()=>{
  for(const {id,to,image,cover,short,name,text,more} of museums){
    for(const pair of [short,name,text,...more.map(([words])=>words)])assert.ok(pair.length===2&&pair.every(Boolean),id)
    for(const link of [to,...more.map(([,link])=>link)])assert.ok(sectionOf(link),link)
    await stat(new URL('../public/'+image,import.meta.url))
    if(cover)await stat(new URL('../public/'+cover,import.meta.url))
  }
})
test('what is new stands newest first, in both languages, with a picture and a link into the site',async()=>{
  const days=startNews.map(([day])=>day)
  assert.deepEqual(days,[...days].sort().reverse())
  for(const [day,to,image,name,text] of startNews){
    assert.equal(new Date(day).toISOString().slice(0,10),day)
    assert.ok(sectionOf(to),to)
    for(const pair of [name,text])assert.ok(pair.length===2&&pair.every(Boolean),to)
    await stat(new URL('../public/'+image,import.meta.url))
  }
})
test('the map model on the start page has a height for every point of its grid',async()=>{
  const {size}=await stat(new URL('../public/start/map-model.dem',import.meta.url))
  assert.equal(size,grid.nx*grid.ny*2)
})
test('every museum takes its turn as the large one, never twice in a row',()=>{
  const seen=new Set()
  for(let last,i=0;i<museums.length;i++){
    const next=nextMuseum(last,()=>i/museums.length)
    assert.notEqual(next.id,last)
    seen.add((last=next.id))
  }
  assert.ok(seen.size>1)
  // The middle of each share, because 15/22*22 is a little less than 15.
  for(const {id} of museums)assert.ok(museums.some((m,i)=>nextMuseum(undefined,()=>(i+.5)/museums.length).id===id),id)
})
test('the castles, computers and benches on the start page exist, with a picture',async()=>{
  const pictures=[...castles3d.map(c=>c.picture),...startComputers.map(([event])=>exhibits[event]?.picture),...benches.map(({id})=>`./science/labs/bench-${id}.webp`)]
  for(const picture of pictures){
    assert.ok(picture)
    await stat(new URL('../public/'+picture,import.meta.url))
  }
})
test('the castles on the start page come from many lands, each once, and change from visit to visit',()=>{
  const lands=new Set(castles3d.map(c=>c.place[0])),mixes=Array.from({length:20},()=>mixCastles(castles3d))
  for(const mix of mixes){
    assert.equal(new Set(mix).size,14)
    assert.equal(new Set(mix.map(c=>c.place[0])).size,Math.min(14,lands.size))
  }
  assert.ok(new Set(mixes.map(mix=>mix.map(c=>c.id).join())).size>15)
})
test('every card below a large picture has that picture, a small one and a sentence',async()=>{
  const there=async(files,what)=>{for(const file of files)await stat(new URL('../public/'+file.replace('./',''),import.meta.url)).catch(()=>assert.fail(`${file} is missing. ${what} draws it`))}
  const texts=startTexts(),told=key=>assert.ok(texts[key]?.[0]&&texts[key][1],key+' has no sentence')
  const read=async name=>readFile(new URL(name,import.meta.url),'utf8')
  // maps.js needs Vite, so the test reads the files themselves.
  for(const file of (await readdir(new URL('./maps/',import.meta.url))).filter(file=>file.endsWith('.js'))){
    const source=await read('./maps/'+file),area=source.match(/\barea:\{id:'([^']+)'/)?.[1],id=source.match(/\bid:'([^']+)'/)[1]
    if(!area)continue
    await there(['','-s'].map(size=>`start/themes/${id}${size}.avif`),'scripts/start-previews.mjs '+id)
    told('theme/'+area)
  }
  for(const chart of ['spruner500','janvier1762','europe1812','sduk1844','rand1912'])await there(['','-s'].map(size=>`start/themes/${chart}${size}.avif`),'scripts/start-previews.mjs')
  const {journeys}=JSON.parse(await read('../public/expeditions/explorers.json'))
  for(const [id] of journeyGroups.flatMap(g=>g.rows)){
    await there([`start/journeys/${id}.avif`,faceOf(id)],'scripts/start-previews.mjs '+id)
    if(!faceless.includes(id))assert.ok(faceOf(id).endsWith(`/${journeys[id][0]}-s.webp`),id+' has another portrait')
    told('journey/'+id)
  }
  await there(battles.map(b=>`battles/tables/large/${b.id}.webp`),'scripts/battle_stills.mjs')
  await there(startCities.map(([,image])=>`start/${image}-large.avif`),'scripts/start-previews.mjs')
  await there([...walks.flatMap(w=>[`walks/${w.id}.webp`,`walks/${w.id}-large.avif`]),...walkPages.map(w=>w.picture)],'scripts/start-previews.mjs')
  await there(stories.map(s=>s.large||s.image),'scripts/start-previews.mjs')
  for(const lineage of startLineages)for(const [key] of lineage.people){await there([startLarge(lineage,key)],'scripts/lineages.py');told(lineage.file+'/'+key)}
  for(const [key] of startHistorians)told('historian/'+key)
  for(const [key] of startOrders)told('order/'+key)
})
test('each day opens with the next scene, which has its picture, its film and a link into the site',async()=>{
  for(const {to,name,when,picture,film,eye} of scenes){
    assert.ok(sectionOf(to),to)
    for(const pair of [name,when])assert.ok(pair.length===2&&pair.every(Boolean),to)
    assert.equal(eye.length,2)
    for(const file of [picture,film])if(file)await stat(new URL('../public/'+file,import.meta.url))
  }
  const week=Array.from({length:scenes.length},(_,i)=>sceneOf(new Date(2027,2,26+i,i%2?0:23)))
  assert.equal(new Set(week).size,scenes.length)
})
test('the ways in and the tiles behind them have both languages, a picture and a link into the site',async()=>{
  const open=Object.values(tiles).flat()
  for(const pair of [...ways.flatMap(w=>[w.name,w.note,w.text]),...open.map(g=>g.name),...open.flatMap(g=>g.tiles).flatMap(([name,note])=>[name,note])])assert.ok(pair.length===2&&pair.every(Boolean),pair[0])
  for(const [,,to] of open.flatMap(g=>g.tiles))assert.ok(sectionOf(to),to)
  for(const image of [...ways.map(w=>w.image),...open.flatMap(g=>g.tiles).map(([,,,image])=>image)])await stat(new URL('../public/'+image,import.meta.url))
})
