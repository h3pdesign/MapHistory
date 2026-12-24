import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cities,stands} from './plans.js'
import {stagesOf} from './stages.js'

const part=(kind,rank,from,to,name='')=>[kind,rank,from,to,0,name,name,0,0,1,[],[]]
test('stages follow the years of the parts',()=>{
  const items=[part('g',9,100,199),part('g',9,200,null),part('t',0,100,null,'Temple'),part('w',0,200,299,'Wall'),part('x',1,250,null,'Hall'),part('h',0,null,null,'River')]
  const stages=stagesOf({span:[100,400],items,old:[[200,'Before','Before']]})
  assert.deepEqual(stages.map(s=>[s.first,s.year,s.since]),[[100,100,null],[200,200,100],[250,250,200],[300,300,250]])
  assert.deepEqual(stages.map(s=>s.fresh.map(r=>r[5])),[['Temple','River'],['Wall'],['Hall'],[]])
  assert.deepEqual(stages.map(s=>s.gone.map(r=>r[5])),[[],[],[],['Wall']])
  assert.deepEqual(stages.map(s=>s.renamed),[false,true,false,false])
  assert.ok(stages[1].ground&&!stages[2].ground)
})
test('the development of every city is complete and in order',async()=>{
  for(const city of cities){
    const {items}=JSON.parse(await readFile(new URL('../public/plans/'+city.id+'.json',import.meta.url)))
    const stages=stagesOf({...city,items})
    assert.ok(stages.length<=16,city.id+' has '+stages.length)
    assert.equal(stages[0].year,city.span[0])
    for(const [i,{first,year,since}] of stages.entries()){
      assert.ok(year!==0&&first<=year&&year<=city.span[1],city.id)
      if(i)assert.ok(since===stages[i-1].year&&first>since,city.id)
    }
    const told=new Set(stages.flatMap(s=>s.fresh.map(r=>r[5])))
    for(const row of items){
      if(row[5]&&(row[2]??-Infinity)<=city.span[1])assert.ok(told.has(row[5]),city.id+' '+row[5])
      if(row[0]==='v'&&row[2]>=city.span[0])assert.ok(stages.some(s=>stands(row,s.year)),city.id+' '+row[5]+' never shows')
    }
  }
})
test('a city in 3D has stages only within its years there',async()=>{
  const {items}=JSON.parse(await readFile(new URL('../public/plans/rome.json',import.meta.url)))
  const {span}=(await import('./rome3d.js')).rome3d,stages=stagesOf({...cities.find(c=>c.id==='rome'),items,span})
  assert.ok(stages.length>5&&stages.every(s=>s.year>=span[0]&&s.year<=span[1]))
})
