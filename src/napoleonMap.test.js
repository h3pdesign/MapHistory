import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {joinArcs} from './arcs.js'
import {area} from './cover.js'
import {stageAt} from './realmsMap.js'
import {shape} from './vectorMap.js'

const read=name=>JSON.parse(readFileSync(new URL(`../public/napoleon/${name}.json`,import.meta.url)))
const map=read('map'),detail=read('detail')
const owner=(year,points)=>{
  const {states}=map.sheets[map.stages.indexOf(stageAt(map.stages,map.usual,[year,year]))]
  return states.filter(s=>area(s[5].map(r=>shape(joinArcs(map.arcs,r),1000))).has({points})).map(s=>s[1])
}
test('the stages follow each other from 1800 to 1815',()=>{
  assert.equal(map.stages[0][1],1800)
  assert.equal(map.stages.at(-1)[2],1815)
  map.stages.slice(1).forEach((s,i)=>assert.equal(s[1],map.stages[i][2]+1))
  assert.equal(stageAt(map.stages,map.usual,[1700,1900])[0],1812)
})
test('overview and close view hold the same states, and every ring is closed',()=>{
  assert.equal(map.sheets.length,map.stages.length)
  map.sheets.forEach(({states},n)=>assert.equal(states.length,detail.sheets[n].states.length))
  for(const [arcs,sheets] of [[map.arcs,map.sheets.map(s=>s.states.map(r=>r[5]))],[detail.arcs,detail.sheets.map(s=>s.states)]])
    for(const ring of sheets.flat(2)){
      let x=0,y=0
      const steps=joinArcs(arcs,ring),[a,b]=steps
      for(let i=0;i<steps.length;i+=2){x+=steps[i];y+=steps[i+1]}
      assert.deepEqual([x,y],[a,b])
    }
})
test('lands change hands with the treaties',()=>{
  const berlin=[13.4,52.5],hanover=[9.73,52.3],warsaw=[21,52.2],turku=[22.5,60.6],innsbruck=[11.4,47.2],venice=[12.2,45.7],rome=[12.6,41.9]
  for(const {1:year} of map.stages)assert.deepEqual(owner(year,berlin),['Prussia'])
  assert.deepEqual([1801,1806].map(y=>owner(y,hanover)[0]),['Hanover','Prussia'])
  assert.deepEqual([1806,1808,1815].map(y=>owner(y,warsaw)[0]),['Prussia','Duchy of Warsaw','Kingdom of Poland'])
  assert.deepEqual([1808,1810].map(y=>owner(y,turku)[0]),['Sweden','Finland'])
  assert.deepEqual([1803,1806,1814].map(y=>owner(y,innsbruck)[0]),['Habsburg lands','Bavaria','Austrian Empire'])
  assert.deepEqual([1803,1806,1814].map(y=>owner(y,venice)[0]),['Habsburg lands','Kingdom of Italy','Austrian Empire'])
  assert.deepEqual([1808,1810,1815].map(y=>owner(y,rome)[0]),['Papal States','French Empire','Papal States'])
})
