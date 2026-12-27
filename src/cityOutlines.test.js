import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {LEAST,addPast,left,look,stageOf,turned,unpack,yearOf} from './cityOutlines.js'
import {arriving} from './plans.js'

const folder=new URL('../public/outlines/',import.meta.url),load=async name=>JSON.parse(await readFile(new URL(name+'.json',folder)))
const map=await load('map'),cities=unpack(map)
addPast(cities,await load('past'))
const city=name=>cities[map.cities.findIndex(c=>c[0]===name)]

test('every great city has stages in order and lies in its own outline',()=>{
  assert.ok(cities.length>400)
  for(const [i,{stages}] of cities.entries()){
    assert.ok(stages.length&&stages.every(({rings,wide})=>rings.length&&wide>0&&wide<2),map.cities[i][0])
    stages.forEach(({from,to},k)=>assert.ok(from<=to&&(!k||stages[k-1].to<from),map.cities[i][0]))
  }
})
test('an outline follows the year',()=>{
  const wide=(name,year)=>stageOf(city(name),year)?.wide||0
  assert.ok(wide('London',1700)>wide('London',1300)&&wide('London',2026)>wide('London',1700)*3)
  assert.ok(wide('Rome',320)>wide('Rome',1000))
  assert.ok(wide('Dubai',1980)>0&&wide('Dubai',2005)>wide('Dubai',1980)*2)
  for(const {stages} of cities)assert.ok(stageOf({stages},1990))
  assert.equal(wide('London',-500),0)
  assert.equal(wide('Tokyo',1600),0)
  assert.equal(yearOf([1200,1300]),1300)
  assert.equal(yearOf([1200,2026],{span:[843,1500]}),1500)
  assert.equal(yearOf(null,{year:117}),117)
})
test('the finer files hold the same stages',async()=>{
  const files=(await readdir(folder)).filter(f=>!['map.json','past.json'].includes(f))
  let count=0
  for(const file of files)for(const [number,stages] of (await load(file.slice(0,-5))).cities){
    assert.equal(map.cities[number][4]+'.json',file)
    assert.equal(stages.length,map.cities[number][5].length)
    count++
  }
  assert.equal(count,cities.length)
})
test('a city gets a paler ground and a clearer edge as it grows on the screen, then gives way to its plan',()=>{
  const small=look(LEAST+1),large=look(200)
  assert.ok(small.ground>large.ground&&small.edge<large.edge&&small.opacity<large.opacity)
  assert.ok(turned(200)===0&&turned(700)>0&&turned(700)<1&&turned(1400)===1)
  assert.equal(left(2600),1)
  assert.equal(left(12000),0)
  let before={ground:0,frame:0,detail:0}
  for(let near=.5;near<2;near+=.02){
    const now=arriving(near)
    // No part jumps, and the outline goes only when the ground of the plan is there.
    for(const part in now)assert.ok(now[part]>=before[part]&&now[part]-before[part]<.08,part)
    assert.ok(now.ground+left(1000,now.ground)>.95&&now.ground>=now.frame&&now.frame>=now.detail)
    before=now
  }
  assert.deepEqual(before,{ground:1,frame:1,detail:1})
})
