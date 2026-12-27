import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import vm from 'node:vm'
import {packMaps} from '../../scripts/tv-maps.mjs'
import {labs} from '../scienceLabs.js'
import {exhibits} from '../exhibits/list.js'

// The Apple TV app runs the experiments without a browser. Here each is opened there, and every control is used once.
test('every flat experiment and every exhibit can be used in the Apple TV app',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-')
  t.after(()=>rm(out,{recursive:true}))
  await packMaps(out)
  let data,lost=false,errors=[]
  const world=vm.createContext({performance,native:{
    font(){},word(){},shape:()=>({}),measure:(font,spacing,text)=>text.length*6,photo:()=>[300,400],redraw(){},keep(){},close(){},trim(){},after(){},post(){},read(){},
    log:text=>errors.push(text),buffer:list=>{data=list},run:n=>{lost||=data.subarray(0,n).some(Number.isNaN)},mesh(){},paint(){}
  }})
  vm.runInContext(await readFile(out+'/maps.js','utf8'),world)
  const atlas=vm.runInContext('atlas',world),rest=()=>new Promise(done=>setTimeout(done,6)),act=order=>atlas.tableAct(JSON.stringify(order))
  for(const [kind,list] of [['lab',labs.filter(({space})=>!space)],['exhibit',exhibits]])for(const {id} of list){
    lost=false;errors=[]
    let state,painted=0
    const look=async()=>{
      await rest()
      const shot=atlas.tableFrame()
      if(shot.canvas)painted++
      if(shot.state)state=JSON.parse(shot.state)
    }
    atlas.openTable(JSON.stringify({kind,id,german:id.length%2===0,wide:kind==='lab'?660:480,high:412,dense:1.7}))
    await look()
    assert.ok(state?.controls?.length,id+' has no controls')
    assert.ok(state.told,id+' says nothing')
    assert.ok(painted,id+' is not drawn')
    for(let i=0;i<state.controls.length;i++){
      const c=state.controls[i]
      if(c.kind==='slider')for(const value of [c.low,c.high,(c.low+c.high)/2]){act({key:c.key,act:'slide',value});await look()}
      else if(c.kind==='grip')for(const order of [{act:'take'},{act:'move',x:.06,y:.03},{act:'move',x:-.2,y:.1},{act:'drop'}]){act({key:c.key,...order});await look()}
      else if(c.kind==='choice'){act({key:c.keys.at(-1).key,act:'press'});await look()}
      else if(c.kind==='button'){act({key:c.key,act:'press'});await look()}
      else assert.fail(id+' has a control that the app does not know: '+c.kind)
    }
    if(state.point){act({act:'point',x:.4,y:.5});await look()}
    assert.deepEqual(errors,[],id)
    assert.ok(!lost,'a number is missing in the drawing of '+id)
  }
  atlas.closeTable()
})
