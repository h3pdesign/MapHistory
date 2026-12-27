import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import vm from 'node:vm'
import {packMaps} from '../../scripts/tv-maps.mjs'
import {benches} from '../workshop/list.js'

// The nine benches of the open laboratory as the Apple TV app runs them: each known experiment is laid out, and everything on the page is used.
test('every bench of the open laboratory can be used in the Apple TV app',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-workshop-')
  t.after(()=>rm(out,{recursive:true}))
  await packMaps(out)
  let data,lost=false,errors=[],clock=0
  const world=vm.createContext({performance:{now:()=>clock},native:{
    font(){},word(){},shape:()=>({}),measure:(font,spacing,text)=>text.length*6,photo:()=>[300,400],pixels:(id,x,y,w,h)=>new Uint8Array(w*h*4),redraw(){},keep(){},close(){},trim(){},after(){},post(){},read(){},
    log:text=>errors.push(text),buffer:list=>{data=list},run:n=>{lost||=data.subarray(0,n).some(Number.isNaN)},mesh(){},paint(){}
  }})
  vm.runInContext(await readFile(out+'/maps.js','utf8'),world)
  const atlas=vm.runInContext('atlas',world),act=order=>atlas.tableAct(JSON.stringify(order))
  for(const {id} of benches){
    let desk,readings,pictures=new Set,shown=0,kept
    const look=(times=1)=>{for(let i=0;i<times;i++){clock+=40;const shot=atlas.tableFrame();if(shot.canvas)shown++;if(shot.desk)desk=JSON.parse(shot.desk);if(shot.readings)readings=JSON.parse(shot.readings);for(const one of shot.insets||[])pictures.add(one.name);kept??=shot.keep;assert.ok(!shot.lost,id+' '+errors)}}
    const open=async more=>{desk=null;atlas.openTable(JSON.stringify({kind:'bench',id,german:id.length%2===0,wide:660,high:412,dense:1.7,...more}));for(let i=0;i<200&&!desk;i++){await new Promise(done=>setTimeout(done,3));look()}assert.ok(desk,id+' '+errors)}
    await open({})
    assert.ok(shown&&desk.starts.length>2&&desk.shelf.length>1,id)
    assert.equal([...pictures].filter(name=>name.startsWith('icon ')).length,desk.shelf.length)
    const count=desk.starts.length
    for(let i=0;i<count;i++){
      act({key:desk.starts[i].key});look(8)
      assert.ok(desk.story.name&&readings,id+' '+i)
      // Each part is taken by the pointer or from the list, and all its settings are moved.
      for(let k=0;k<Math.min(4,desk.parts.length);k++){
        if(!desk.parts[k].on)act({key:desk.parts[k].key})
        look()
        for(const own of [...desk.settings,...desk.around])if(own.kind==='slider')for(const value of [own.low,own.high,own.value]){act({key:own.key,value});look()}else if(own.kind==='choice'){act({key:own.keys.at(-1).key});look()}
      }
    }
    act({key:desk.starts[0].key});look(4)
    const parts=desk.parts.length
    for(const {key} of desk.shelf){act({key});look(3)}
    assert.equal(desk.parts.length,parts+desk.shelf.length,id)
    assert.ok(desk.part)
    for(const order of [{act:'grab',x:.5,y:.5},{act:'drag',x:.55,y:.52},{act:'drag',x:.3,y:.6},{act:'release'}]){act(order);look()}
    // The remove button is the last of the settings.
    act({key:desk.parts.at(-1).key});look()
    if(!desk.part){act({key:desk.parts.at(-1).key});look()}
    act({key:desk.settings.at(-1).key});look()
    assert.equal(desk.parts.length,parts+desk.shelf.length-1,id)
    const undo=()=>desk.bar.find(own=>own.icon==='arrow.uturn.backward'),write=()=>desk.bar.at(-1)
    act({key:undo().key});look()
    assert.equal(desk.parts.length,parts+desk.shelf.length,id)
    // Measurements with their graph
    act({key:desk.starts[0].key});look(20)
    if(write().off){act({key:desk.parts[0].key});look()}
    if(!write().off){
      act({key:write().key});look(9);act({key:write().key});look(2)
      assert.equal(desk.notes.rows.length,2,id)
      assert.ok(pictures.has('graph'),id)
      act({key:desk.notes.keys.at(-1).keys[1].key});look(2)
    }
    // A longer pendulum swings with more energy at once, without a new start.
    if(id==='motion'){
      act({key:desk.starts[0].key});look()
      const energy=()=>readings.list.at(-1)[1],was=energy()
      act({key:desk.settings[0].key,value:200});look()
      assert.notEqual(energy(),was)
    }
    act({key:desk.save.key});look()
    await open({saved:kept,preset:desk.starts[0].key&&undefined})
    assert.equal(desk.starts.length,count+1,id)
    act({key:desk.starts.at(-1).key});look()
    assert.ok(desk.parts.length,id)
    assert.deepEqual(errors,[],id)
    assert.ok(!lost,'a number is missing in the drawing of '+id)
  }
  atlas.closeTable()
})
