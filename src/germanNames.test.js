import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cities,listName} from './plans.js'
import {placeLabel} from './placeLabel.js'
import {renamed} from './renamedEvents.js'

const file=name=>readFile(new URL('../'+name,import.meta.url),'utf8'),json=async name=>JSON.parse(await file('public/'+name+'.json'))
const towns=(await file('data/german-names.txt')).split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split('|')).map(([german,today,,at,,since])=>({german,today,at:at.split(',').map(Number),since}))
const near=(t,lon,lat)=>Math.hypot((lon-t.at[0])*.6,lat-t.at[1])<.1

test('German names lead on the maps of the time before 1945',async()=>{
  const {places}=await json('medieval/map')
  for(const t of towns)if(!t.since)assert.ok(!places.some(([,lon,lat,name])=>name===t.today&&near(t,lon,lat)),t.today+': run scripts/german_names.py')
  assert.ok(places.some(p=>p[3]==='Marienburg'))
  for(const map of ['denmark','germany'])for(const [,first,,lon,lat,name] of (await json(map+'/map')).towns)
    for(const t of towns)if(!t.since&&name===t.today&&near(t,lon,lat))assert.ok(first>=1945,map+' '+name)
})
test('the card of a town tells its name of today',async()=>{
  const records=[...await json('places/1_5'),...await json('places/2_5')]
  for(const [german,today] of [['Marienburg','Malbork'],['Danzig','Gdańsk'],['Königsberg','Kaliningrad'],['Allenstein','Olsztyn']])
    assert.ok(records.filter(r=>r[2]===german&&r[0]>18).every(r=>r[4][1]===today),german)
})
test('lists of plans show both names, also where a map ends before 1945',()=>{
  const plan=id=>cities.find(c=>c.id===id)
  assert.equal(listName(plan('gdansk'),2026,0),'Danzig (Gdańsk)')
  assert.equal(listName(plan('gdansk'),1669,0),'Danzig')
  assert.equal(listName(plan('poznan'),2026,0),'Poznań')
})
test('links to the older titles of events lead to an event',async()=>{
  const titles=new Set
  for(let i=0;i<8;i++)for(const r of await json('history/index-'+i))titles.add(r[0]+' '+r[9])
  for(const [old,now] of Object.entries(renamed)){assert.ok(titles.has(now),now);assert.ok(!titles.has(old),old)}
})
test('close up the marker of an event keeps the German name of the town',()=>{
  assert.equal(placeLabel('Marienburg · Malbork'),'Marienburg')
  assert.equal(placeLabel('Danzig · now Gdańsk'),'Danzig')
  assert.equal(placeLabel('Zittau · Town Hall'),'Town Hall')
  assert.equal(placeLabel('Zittau · Town Hall',false),'Zittau')
})
