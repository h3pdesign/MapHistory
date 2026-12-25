import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import theme from './maps/eastindia.js'
import {periods} from './eastIndiaMap.js'
import {holder,during} from './colonialMap.js'
import {stageAt} from './realmsMap.js'
import {SEA,smooth} from './curve.js'
import {joinArcs} from './arcs.js'
import {shape} from './vectorMap.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const world=await json('eastindia/map'),{campaigns,unit=1000}=await json('campaigns/eastindia')
test('the periods of the East India Company follow each other through its whole time',()=>{
  assert.deepEqual([periods[0][0],periods.at(-1)[1]],theme.span)
  periods.slice(1).forEach(([first],i)=>assert.ok(first===periods[i][1]+1||first===1857))
})
test('posts have known owners, and those of the Company change hands',()=>{
  for(const [rank,lon,lat,en,de,kind,owners] of world.posts)
    assert.ok(rank<3&&Math.abs(lon)<180&&Math.abs(lat)<60&&en&&typeof de==='string'&&'cfpms'.includes(kind)&&owners.every(([o,first,last])=>world.powers[o]&&first<=last),en)
  const held=(name,year)=>holder(world.posts.find(p=>p[3].startsWith(name))[6],year)
  assert.equal(held('Bombay',1650),'P')
  assert.equal(held('Bombay',1700),'E')
  assert.ok(world.shapes.some(([power,...years])=>power==='E'&&during(1855,years)))
})
test('the Company holds land in India from Plassey on',async()=>{
  const {stages,usual}=await json('southasia/map')
  const land=async year=>{
    const {states,shapes}=await json('southasia/'+stageAt(stages,usual,[1600,year])[0])
    return shapes.filter(([state])=>states[state][4]===0).length
  }
  assert.ok(await land(1799)&&await land(1857))
  assert.equal(await land(1605),0)
})
test('sea routes and trade lanes keep off the lands of the map',()=>{
  const lands=world.shapes.flatMap(([,,,rings])=>rings.map(r=>shape(joinArcs(world.arcs,r),1000).points)).filter(p=>p.length>40)
  const inside=(x,y,p)=>{
    let odd=false
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])odd=!odd
    return odd
  }
  const lines=[...campaigns.flatMap(c=>c.routes.filter(r=>r[1]==='s').map(r=>[r[3],shape(r.at(-1),unit)])),...world.lanes.map(l=>[l[0],shape(l.at(-1),1000)])]
  assert.ok(lines.length>25)
  for(const [name,{points}] of lines){
    const flat=smooth(points,SEA)
    // Both ends lie in harbours and up rivers, such as that of Rangoon.
    const near=(i,k)=>Math.hypot(flat[i]-flat[k],flat[i+1]-flat[k+1])<.4
    for(let i=0;i<flat.length;i+=2)if(!near(i,0)&&!near(i,flat.length-2))assert.ok(!lands.some(p=>inside(flat[i],flat[i+1],p)),`${name} at ${flat[i]},${flat[i+1]}`)
  }
})
