import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import vm from 'node:vm'
import {packMaps} from '../../scripts/tv-maps.mjs'
import {labs} from '../scienceLabs.js'
import {exhibits} from '../exhibits/list.js'
import {modelled} from '../napoleonMuseum/models.js'
import {elements} from '../chemistry/elements.js'
import {experiments} from '../chemistry/labList.js'
import {looks} from '../inventions/index.js'
import {drawingId,engineId,technicalId} from '../inventions/catalogue.js'
import {engines} from '../engines/list.js'

// The Apple TV app runs the experiments without a browser. Here each is opened there, and every control is used once.
test('every experiment, every exhibit, every invention, every element and every chemical experiment can be used in the Apple TV app',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-')
  t.after(()=>rm(out,{recursive:true}))
  await packMaps(out)
  let data,lost=false,errors=[],painted=0
  const world=vm.createContext({performance,native:{
    font(){},word(){},shape:()=>({}),measure:(font,spacing,text)=>text.length*6,photo:()=>[300,400],pixels:(id,x,y,w,h)=>new Uint8Array(w*h*4).fill(120),redraw(){},keep(){},close(){},trim(){},after(){},post(){},read(){},
    log:text=>errors.push(text),buffer:list=>{data=list},run:n=>{lost||=data.subarray(0,n).some(Number.isNaN)},mesh(name,points){lost||=points.some(Number.isNaN);if(name==='live')painted++},paint(){},
    solid(id,points){lost||=points.some(Number.isNaN)},forget(){},print(){},unprint(){},scene(list,size){lost||=list.subarray(0,size).some(Number.isNaN);painted++}
  }})
  vm.runInContext(await readFile(out+'/maps.js','utf8'),world)
  const atlas=vm.runInContext('atlas',world),rest=()=>new Promise(done=>setTimeout(done,6)),act=order=>atlas.tableAct(JSON.stringify(order))
  const browse=JSON.parse(await readFile('public/inventions/browse.json','utf8')),specials=JSON.parse(await readFile('public/specials/specials.json','utf8'))
  const models=new Set(Object.keys(looks))
  for(const [year,name,file] of browse.inventions){
    const id=drawingId(year,name,file)
    if(id)models.add(id) // Vehicles have separate viewers.
  }
  for(const {id} of engines)models.add(engineId(id))
  for(const group of specials)for(const row of group[6])models.add(technicalId(row[2]))
  for(const [kind,list] of [['lab',labs],['exhibit',exhibits],['invention',[...models].map(id=>({id}))],['object',modelled.map(id=>({id}))],['mix',['H,O','CuO,C@950','CaCO3','Cu,AgNO3(aq)','Na,Cl@105','Xe,F@300','Og,O','Cu,Sn@1050'].map(id=>({id}))],['element',elements.map(({sign})=>({id:sign}))],['chemistry',experiments]])for(const {id} of list){
    lost=false;errors=[]
    let state,facts
    painted=0
    const look=async()=>{
      await rest()
      const shot=atlas.tableFrame()
      if(shot.canvas)painted++
      if(shot.facts)facts=JSON.parse(shot.facts)
      if(shot.state)state=JSON.parse(shot.state)
    }
    atlas.openTable(JSON.stringify({kind,id,title:id,sub:'1900',german:id.length%2===0,wide:kind==='lab'?660:480,high:412,dense:1.7}))
    await look()
    assert.ok(state,id+' did not open: '+errors.join(' '))
    // Static studies and most objects of the Napoleon museum are only turned.
    if(kind==='invention'?looks[id]:kind!=='object'||id==='chappe')assert.ok(state?.controls?.length,id+' has no controls')
    if(!['object','element','mix'].includes(kind))assert.ok(state.told,id+' says nothing')
    assert.ok(painted,id+' is not drawn')
    if(kind==='mix')assert.ok(state.mix.title&&state.mix.text,id+' has no outcome')
    if(['invention','object','element'].includes(kind))assert.ok(facts.items.length&&facts.box.every(Number.isFinite),id+' has no model')
    for(let i=0;i<(state?.controls?.length||0);i++){
      const c=state.controls[i]
      if(c.kind==='slider')for(const value of [c.low,c.high,(c.low+c.high)/2]){act({key:c.key,act:'slide',value});await look()}
      else if(c.kind==='grip')for(const order of [{act:'take'},{act:'move',x:.06,y:.03},{act:'move',x:-.2,y:.1},{act:'drop'}]){act({key:c.key,...order});await look()}
      else if(c.kind==='choice'){act({key:c.keys.at(-1).key,act:'press'});await look()}
      else if(c.hold)for(const how of ['down','up']){act({key:c.key,act:how});await look()}
      else if(c.kind==='field'){act({key:c.key,act:'write',value:'AB'});await look()}
      else if(c.kind==='button'){act({key:c.key,act:'press'});await look()}
      else assert.fail(id+' has a control that the app does not know: '+c.kind)
    }
    if(state.point){act({act:'point',x:.4,y:.5});await look()}
    assert.deepEqual(errors,[],id)
    assert.ok(!lost,'a number is missing in the drawing of '+id)
  }
  atlas.closeTable()
})
