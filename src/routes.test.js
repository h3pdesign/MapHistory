import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import test from 'node:test'
import {castlePlaces,eventPlaces,kilometres,sitePlaces} from './nearData.js'
import {castles3d} from './castles/index.js'
import {routes} from './routes/index.js'
import {alongside,findRoute,fit,gpx,lengthOf,mapsLinks,mostDays,readDays,shortest,split,tokens,ways,writeDays} from './routes/plan.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/'+name+'.json',import.meta.url)))
const events=read('history/manifest').pages.flatMap((_,i)=>read('history/index-'+i))
const all=[...castlePlaces(read('castles/map')),...sitePlaces(read('megaliths/map'),read('megaliths/sites')),...eventPlaces(events)],{word,place}=tokens(all)
const at=(name,kind='event')=>all.find(p=>p.kind===kind&&p.name.includes(name))

test('every ready-made route leads to places that exist',()=>{
  assert.equal(new Set(routes.map(r=>r.id)).size,routes.length)
  for(const r of routes){
    assert.ok(r.name.length===2&&r.text.length===2&&[...r.name,...r.text].every(Boolean),r.id)
    assert.ok(existsSync(new URL('../public/'+r.picture,import.meta.url)),r.picture)
    assert.ok(r.days.length<=mostDays)
    for(const w of r.days.flat())assert.ok(place(w),r.id+': '+w)
    assert.equal(new Set(r.days.flat()).size,r.days.flat().length,r.id)
  }
})
test('a route is written in an address and read again',()=>{
  for(const r of routes){
    const {days,lost}=readDays(writeDays(r.days,w=>w),place),text=writeDays(days,word)
    assert.equal(lost,0,r.id)
    assert.deepEqual(readDays(text,place).days,days,r.id)
    assert.ok(!/[<>"\\]|:\/\//.test(text))
  }
  const {days,lost}=readDays('marksburg~nothing~c999,99/',place)
  assert.deepEqual([days.length,days[0].length,lost],[1,1,2])
})
test('stops are put in a short order and split into days',()=>{
  const stops=routes[0].days.flat().map(place),mixed=stops.toSorted((a,b)=>a.name[0]<b.name[0]?-1:1),length=list=>lengthOf(ways([list]).flat())
  assert.ok(length(shortest(mixed))<=length(mixed))
  assert.deepEqual(new Set(shortest(mixed)),new Set(stops))
  for(const n of [1,2,3]){
    const days=split(stops,n)
    assert.equal(days.length,n)
    assert.deepEqual(days.flat(),stops)
  }
  const [i,km]=fit([stops[0],stops[2]],stops[1])
  assert.ok(i>=0&&i<=2&&km>=0)
})
test('the planner finds castles on the way within the days there are',()=>{
  const from=at('Mainz'),to=at('Cologne'),seen='marksburg'
  const trip=findRoute(all,{from,to,days:2,kinds:['castle'],skip:()=>false})
  assert.ok(trip.days.length===2&&trip.days.flat().length>=4)
  assert.ok(trip.days.flat().every(p=>p.kind==='castle'&&kilometres(p.at,from.at)<250))
  const marks=castles3d.find(c=>c.id===seen),without=findRoute(all,{from,to,days:2,kinds:['castle'],skip:p=>p===place(seen)})
  assert.ok(marks&&!without.days.flat().includes(place(seen)))
  const far=findRoute(all,{from:at('Hamburg'),to:at('Rome'),days:1,kinds:['castle'],skip:()=>false})
  assert.ok(!far.days.length&&far.hours>8)
  const near=alongside(all,trip.days,from,to)
  assert.ok(near.length&&near.every(({place:p})=>!trip.days.flat().includes(p)))
})
test('the person’s own position never stands in a link to a maps app',()=>{
  const stops=routes[0].days[0].map(place),here={here:true,at:[8.12345,50.54321],name:['You','Sie']}
  const {apple,google}=mapsLinks([here,...stops,here])
  for(const link of [apple,google])assert.ok(link.startsWith('https://')&&!/8\.12|50\.54/.test(link),link)
  assert.ok(google.length<2048)
  assert.ok(mapsLinks(stops).apple.includes('source='))
})
test('the file for navigation devices holds every stop and no loose signs',()=>{
  const days=routes[0].days.map(d=>d.map(place)),text=gpx('Rhine & <b>',days,0)
  assert.equal(text.match(/<wpt /g).length,days.flat().length)
  assert.equal(text.match(/<rte>/g).length,days.length)
  assert.ok(!text.includes('<b>')&&!/&(?!#\d+;)/.test(text))
})
