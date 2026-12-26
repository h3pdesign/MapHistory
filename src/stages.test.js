import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {cities,stands} from './plans.js'
import {passage,stagesOf} from './stages.js'
import {progress} from './flow.js'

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
    assert.ok(stages.length<=(city.steps?20:16),city.id+' has '+stages.length)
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

test('a city fills up in order between two dates',()=>{
  const at=(row,lon)=>{row[7]=lon;row[9]=.1;return row}
  const old=at(part('g',9,100,199),0),ground=at(part('g',9,200,null),0),edge=at(part('x',1,200,null,'Edge'),.3),hall=at(part('x',1,200,null,'Hall'),.1),street=at(part('r',1,200,null,'Street'),.4),wall=at(part('w',0,100,149,'Wall'),0),tower=at(part('x',1,150,null,'Tower'),.5)
  const steps=passage([old,ground,edge,hall,street,wall,tower],120,250,[0,0],6)
  assert.equal(steps.length,6)
  assert.deepEqual(steps.at(-1),{year:250})
  const seen=steps.slice(0,-1).flatMap(s=>[...s.rows]),order=[...new Set(seen)].map(r=>r[5]).filter(Boolean)
  assert.deepEqual(order,['Wall','Tower','Street','Hall'])
  assert.ok(steps.slice(0,-1).every(s=>s.rows.has(old)&&s.rows.has(ground)))
  assert.ok(steps.slice(0,-1).every((s,i)=>s.year<=250&&(!i||s.year>=steps[i-1].year&&s.growth.reach>steps[i-1].growth.reach)))
  assert.deepEqual(passage([wall],160,170,[0,0]),[{year:170}])
})
test('every city passes smoothly through all its stages',async()=>{
  for(const city of cities){
    const {items}=JSON.parse(await readFile(new URL('../public/plans/'+city.id+'.json',import.meta.url))),stages=stagesOf({...city,items})
    for(const {year,since} of stages.slice(1)){
      const steps=passage(items,since,year,city.view)
      assert.ok(steps.length<=8&&steps.at(-1).year===year,city.id)
      let last=since
      for(const step of steps){assert.ok(step.year&&step.year>=last&&step.year<=year,city.id+' '+year);last=step.year}
    }
  }
})
test('a change runs once from the old picture to the new one',()=>{
  assert.deepEqual(progress(0,1000,4),[0,0])
  assert.deepEqual(progress(1500,1000,4),[3,1])
  let last=0
  for(let t=0;t<=1000;t+=16){const [i,part]=progress(t,1000,4);assert.ok(i+part>=last&&part<=1);last=i+part}
})
