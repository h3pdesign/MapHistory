import {test} from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {geoDistance} from 'd3-geo'
import {voyageTrack,expeditionLeader} from './voyage.js'

const {features}=JSON.parse(await readFile(new URL('../public/forster.geojson',import.meta.url)))
for(const line of features.filter(f=>f.geometry.type==='MultiLineString')){
  const id=line.properties.journey_id
  test(id+' follows every visit in sequence, including repeated calls',()=>{
    const stops=features.filter(f=>f.geometry.type==='Point'&&f.properties.journey_id===id)
    const at=voyageTrack(line,stops)
    let previous=0
    stops.forEach((stop,i)=>{
      const {location,km}=at(i)
      assert.ok(geoDistance(location,stop.geometry.coordinates)<1e-8)
      for(let k=1;k<=20&&i>0;k++){
        const step=at(i-1+k/20)
        assert.ok(step.location.every(Number.isFinite)&&step.km>=previous)
        previous=step.km
      }
      assert.equal(previous,km)
    })
  })
}
test('third voyage continues under two successors',()=>{
  for(const [date,leader] of [['1779-01-17','James Cook'],['1779-04','Charles Clerke'],['1779-08-25','John Gore']]){
    assert.ok(expeditionLeader('discovery',date).endsWith(leader))
  }
})

import {byPeriod,localRoute,searchRoutes} from './catalogue.js'
const read=async name=>JSON.parse(await readFile(new URL('../public/expeditions/'+name+'.json',import.meta.url)))
const manifest=await read('manifest')
const rows=(await Promise.all(Array.from({length:manifest.pages},(_,i)=>read('index-'+i)))).flat()

test('archive routes have a source and bilingual information at each playable stop',async()=>{
  assert.equal(rows.length,manifest.count)
  const pages=new Map()
  for(const row of rows){
    if(row.page===null)continue
    if(!pages.has(row.page))pages.set(row.page,await read('routes-'+row.page))
    const record=pages.get(row.page)[row.id]
    const {points,line}=localRoute(row,record)
    const at=voyageTrack(line,points)
    assert.equal(points.length,row.count)
    points.forEach((f,i)=>{
      assert.ok(record.stops[i].slice(2).every(Boolean),row.id)
      assert.match(f.properties.source,/^https:/)
      assert.ok(geoDistance(f.geometry.coordinates,at(i).location)<1e-8,row.id)
      if(i)assert.ok(at(i-.4).location.every(Number.isFinite))
    })
  }
})
test('every journey has a summary and main points in both languages, and pictures name their source',async()=>{
  const {journeys,pictures,licences}=await read('explorers')
  for(const {id} of rows){
    assert.ok(journeys[id],id)
    const [key,en,de,...points]=journeys[id]
    assert.ok(en&&de&&points[0].length>=3&&points[0].length===points[1].length,id)
    if(key)assert.ok(pictures[key],id)
  }
  for(const [key,[file,,licence,en,de,large]] of Object.entries(pictures)){
    assert.ok(file&&en&&de&&licences[licence],key)
    for(const size of ['','-s'])await access(new URL('../public/expeditions/portraits/'+key+size+'.webp',import.meta.url))
    if(large)await access(new URL('../public/expeditions/large/'+key+'.avif',import.meta.url))
  }
})
test('expedition searches combine accent-insensitive terms with departure periods',async()=>{
  assert.deepEqual((await searchRoutes(rows,'terror erebus',1800,1900)).map(r=>r.id),['ross-antarctic','franklin'])
  assert.equal((await searchRoutes(rows,'terror',1492,1600)).length,0)
  assert.ok((await searchRoutes(rows,'bareT mauritius',1700,1800)).some(r=>r.id==='baret'))
  assert.ok((await searchRoutes(rows,'kolumbus',1492,1600)).some(r=>r.id==='columbus'))
  assert.equal((await searchRoutes(rows,'',-Infinity,Infinity)).length,rows.length)
})

test('regional playback includes whole journeys in departure order',async()=>{
  const area=manifest.regions.findIndex(([name])=>name==='Caribbean')
  assert.ok(area>=0)
  const voyages=await searchRoutes(rows,'columbus',1492,1600,()=>false,area,'sea')
  assert.deepEqual(voyages.map(r=>r.year),[1492,1493,1498,1502])
  assert.deepEqual((await searchRoutes(rows,'bounty',1700,1800)).map(r=>r.id),['bounty','bounty-launch','bounty-pitcairn'])
  assert.equal((await searchRoutes(rows,'vespucci',1492,1600)).length,2)
  assert.ok(rows.every((r,i)=>!i||r.year>=rows[i-1].year))
})

test('both atlases use continuous, mode-specific routes at Gibraltar',async()=>{
  const {courseSections}=await import('./voyage.js')
  const sections=async id=>{
    const row=rows.find(r=>r.id===id)
    const record=(await read('routes-'+row.page))[id]
    return courseSections(localRoute(row,record).line.geometry)
  }
  const pytheas=await sections('pytheas')
  assert.ok(pytheas.some(s=>s.mode==='sea'&&s.coordinates.some(([x,y])=>x<-5&&x>-6&&y>35.8&&y<36.1)))
  const mixed=await sections('jubayr')
  for(const mode of ['sea','land'])assert.ok(mixed.some(s=>s.mode===mode))
  mixed.slice(1).forEach((s,i)=>assert.deepEqual(s.coordinates[0],mixed[i].coordinates.at(-1)))
})

test('voyages bend at their corners',async()=>{
  const direction=([a,b],[c,d])=>{
    const rad=Math.PI/180,x=Math.sin((c-a)*rad)*Math.cos(d*rad),y=Math.cos(b*rad)*Math.sin(d*rad)-Math.sin(b*rad)*Math.cos(d*rad)*Math.cos((c-a)*rad)
    return Math.atan2(x,y)/rad
  }
  for(const id of ['columbus','magellan','polo-return']){
    const {path}=(await read('routes-'+rows.find(r=>r.id===id).page))[id]
    for(const part of path)for(let i=2;i<part.length;i++){
      const [a,b,c]=part.slice(i-2,i+1)
      // Corners between legs shorter than a degree are too small to see from afar.
      if(Math.min(geoDistance(a,b),geoDistance(b,c))<Math.PI/180)continue
      const turn=Math.abs(((direction(b,c)-direction(b,a)-180)%360+540)%360-180)
      assert.ok(turn<35,id+' turns '+turn+' at '+b)
    }
  }
})

test('The menu of journeys lists every journey once, by period',()=>{
  assert.deepEqual(byPeriod(rows).flatMap(p=>p.rows.map(r=>r.id)).sort(),rows.map(r=>r.id).sort())
  assert.deepEqual(byPeriod([{id:'cook',year:1772}]).map(p=>p.names[0]),['1700–1799'])
})
