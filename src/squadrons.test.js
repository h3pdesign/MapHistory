import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {formation,restOf,shown} from './squadrons.js'
import {headingOf,navyOf,singleShip,sprites,warship} from './shipSprites.js'
import {seaWars,trackOf} from './voyages.js'
import {voyages as fought} from './battleMuseum/halls.js'
import {VIEW} from './fleetsPreview.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url),'utf8'))
const played=await Promise.all(seaWars.map(async war=>({war,campaign:(await read('campaigns/'+war.file)).campaigns.find(c=>c.id===war.id),day:(await read('days/'+war.file))[war.id]})))

test('every picture of a ship on the map exists and shows a model of the register',async()=>{
  const models=await read('ships/models')
  for(const [key,model] of Object.entries(sprites)){
    assert.ok(Object.hasOwn(models,model),model)
    await stat(new URL(`../public/ships/sprites/${key}.webp`,import.meta.url))
  }
  await stat(new URL('../public/start/fleets.avif',import.meta.url))
  assert.equal(VIEW.size[0]/VIEW.size[1],1000/450)
})
test('every war of the map of ships has its days, its ships and moments with a view',()=>{
  for(const {war,campaign,day} of played){
    assert.ok(campaign&&day,war.id)
    assert.ok(day.moments.length>2,war.id)
    if(campaign.squadrons){
      assert.equal(Object.keys(day.ships).length,Object.keys(day.routes).length,war.id)
      assert.equal(campaign.squadrons,war.id==='fleets'||'played')
    }
    else assert.ok(campaign.routes.some(r=>singleShip(r[3])),war.id)
  }
})
test('the ships of the squadrons have guns, and those with a link stand in the register',async()=>{
  const known=new Set((await read('ships/index')).map(s=>s.id))
  for(const {campaign,day,war} of played)for(const [n,[count,ships]] of Object.entries(day.ships||{})){
    assert.ok(Math.max(count,ships.length)>=1,war.id+' '+n)
    for(const [name,guns,id] of ships){
      assert.ok(typeof guns==='string'||name&&(guns>=8&&guns<=136),war.id+' '+n+' '+name)
      assert.ok(!id||known.has(id),id)
      for(const side of ['Britain','France','Spain'])assert.ok(Object.hasOwn(sprites,warship(guns,navyOf(side,campaign.years[0])).key),name)
    }
  }
})
test('a battle of the museum leads to its moment on the map',()=>{
  const words={lepanto:/Lepanto/,jutland:/Across Scheer/,armada:/Gravelines/,quiberon:/Quiberon/,nile:/Nile/,finisterre:/Finisterre/,trafalgar:/Trafalgar/,tsushima:/Battle of Tsushima/,coronel:/Coronel/,falklands:/Falkland/,midway:/Battle of Midway/}
  for(const [battle,link] of Object.entries(fought)){
    const query=new URLSearchParams(link.split('?')[1]),{day}=played.find(p=>p.war.id===query.get('war'))
    if(query.has('moment'))assert.match(day.moments[query.get('moment')][1],words[battle])
  }
})
test('more ships of a squadron show close up, and none stand on another',()=>{
  assert.equal(shown(4,20),1)
  assert.ok(shown(60,20)>shown(20,20))
  assert.equal(shown(200,20),20)
  for(const n of [1,5,12,24]){
    const places=formation(n)
    assert.equal(places.length,n)
    assert.equal(new Set(places.map(String)).size,n)
  }
})
test('a ship points where she sails, and a squadron rests where it waited longest',()=>{
  assert.deepEqual(headingOf(0,-1),[0,false])
  assert.deepEqual(headingOf(1,0),[4,false])
  assert.deepEqual(headingOf(-1,0),[4,true])
  assert.deepEqual(headingOf(0,1),[8,false])
  const line=[0,0,10,0,20,0]
  assert.equal(restOf(trackOf(line,line,[[0,0],[1,100],[1,900],[2,1000]])),500)
})
