import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {access,copyFile,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import {promisify} from 'node:util'
import vm from 'node:vm'
import {packBiology} from '../../scripts/tv-biology.mjs'
import {packMaps} from '../../scripts/tv-maps.mjs'

// Every animal, the body, the models of life and the touch exhibits are opened as the Apple TV app does it, and each button is pressed once.
test('everything in the museum of biology can be used in the Apple TV app',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-biology-'),run=promisify(execFile),read=async name=>JSON.parse(await readFile(`${out}/${name}.json`))
  t.after(()=>rm(out,{recursive:true}))
  await packBiology({out,save:(name,data)=>writeFile(`${out}/${name}.json`,JSON.stringify(data)),copy:(from,to=from)=>copyFile('public/'+from,`${out}/${to}`),known:{get:key=>key},run:async(tool,how)=>tool==='sips'||run(tool,how),sips:'sips'})
  await packMaps(out)
  const files={'biology/body.json':await readFile(out+'/biology/body.json','utf8'),'biology/life.json':await readFile(out+'/biology/life.json','utf8')},tables=await read('biology/tables'),museum=await read('museums/biology')
  let data,lost=false,errors=[],painted=0,live,rows=0
  const meshes=new Map,world=vm.createContext({performance,native:{
    font(){},word(){},shape:()=>({}),measure:(font,spacing,text)=>text.length*6,photo:()=>[300,400],pixels:(id,x,y,w,h)=>new Uint8Array(w*h*4).fill(120),redraw(){},keep(){},close(){},trim(){},after(){},post(){},read:file=>files[file],
    log:text=>errors.push(text),buffer:list=>{data=list},run:n=>{lost||=data.subarray(0,n).some(Number.isNaN)},paint(){},
    mesh(name,points){lost||=points.some(Number.isNaN);if(name==='live'){painted++;live=points.slice()}},
    // The app melts the chains itself. Here a skin is the two ends of each piece.
    skin:list=>{const all=[];for(let i=0;i<list.length;i+=18)for(const o of [0,5])all.push(...list.subarray(i+o,i+o+3),0,.5,.5,.5);lost||=all.some(Number.isNaN);return new Float32Array(all).buffer},
    dress(name,made,hard){lost||=made.some(Number.isNaN)||hard.some(Number.isNaN);assert.equal(hard.length%12,0);meshes.set(name,1)},
    meet(name,...from){assert.ok(from.every(n=>meshes.has(n)));meshes.set(name,1)},
    flesh(name,file,ways){meshes.set(name,file);for(let i=rows=0;i<ways.length;i+=3)rows+=ways[i]}
  }})
  vm.runInContext(await readFile(out+'/maps.js','utf8'),world)
  const atlas=vm.runInContext('atlas',world),rest=()=>new Promise(done=>setTimeout(done,3)),act=order=>atlas.tableAct(JSON.stringify(order))
  assert.equal(tables.length,museum.views[0].halls.flatMap(hall=>hall.standing).length+1+6+10)
  for(const {kind,id,name,ask,picture} of tables){
    assert.ok(name.length===2&&ask.length===2,id)
    await access(`${out}/${picture||'biology/body.webp'}`)
    lost=false;errors=[];painted=0;live=null
    let state,facts,aims=0
    const look=async()=>{
      await rest()
      const shot=atlas.tableFrame()
      if(shot.canvas)painted++
      if(shot.facts)facts=JSON.parse(shot.facts)
      if(shot.aim?.length)aims++
      if(shot.state)state=JSON.parse(shot.state)
    }
    atlas.openTable(JSON.stringify({kind,id,title:name[0],sub:'',german:id.length%2===0,wide:kind==='touch'?480:660,high:412,dense:1.7}))
    await look()
    assert.ok(painted&&state?.controls?.length,id+' is not drawn: '+errors)
    if(kind==='life'||kind==='body'){
      const file=meshes.get(kind==='life'?'skin':'man-bones'),head=await readFile(out+'/'+file)
      assert.ok(state.told,id)
      if(kind==='life')assert.equal(rows,head.readInt32LE(0),id+' has other corners than its mesh')
    }
    for(let i=0;i<state.controls.length;i++){
      const c=state.controls[i]
      if(c.kind==='slider')for(const value of [c.high,c.low]){act({key:c.key,act:'slide',value});await look()}
      else if(c.kind==='grip')for(const order of [{act:'take'},{act:'move',x:.06,y:.03},{act:'drop'}]){act({key:c.key,...order});await look()}
      else for(const {key} of c.kind==='choice'?c.keys:[c]){act({key,act:'press'});await look()}
    }
    if(kind!=='touch'){
      assert.ok(facts.box.every(Number.isFinite)&&facts.skin.length&&live.length%20===0,id)
      assert.ok(Math.max(...facts.skin.map(part=>part.row))<live.length/20,id)
    }
    if(kind==='body')assert.ok(aims,id+' never goes near a part')
    if(kind==='body'){
      const table=await read('biology/body'),press=async text=>{const key=state.controls.flatMap(c=>c.keys||[c]).find(c=>c.name===text||c.text===text)?.key;assert.ok(key,'no button '+text);act({key,act:'press'});await look()}
      assert.ok(table.woman.female&&!table.woman.male&&table.man.male&&!table.man.female)
      for(const form of ['woman','man'])for(const [layer,own] of Object.entries(table[form])){
        const head=await readFile(`${out}/biology/${form}-${layer}.mesh`)
        assert.equal(own.reduce((n,part)=>n+part.corners,0),head.readInt32LE(0),form+' '+layer)
      }
      const german=id.length%2===0
      for(const [name,form] of [[german?'Frau':'Woman','woman'],[german?'Mann':'Man','man']]){await press(name);assert.ok(facts.skin.length&&facts.skin.every(part=>part.mesh.startsWith(form+'-')),name)}
    }
    assert.deepEqual(errors,[],id)
    assert.ok(!lost,'a number is missing in '+id)
  }
  atlas.closeTable()
  for(const item of museum.views[0].halls.flatMap(hall=>hall.standing))assert.ok(tables.some(own=>own.kind==='animal'&&own.id===item.go[1]))
  assert.ok(museum.biology.sections.every(({parts})=>parts.every(({at})=>at.every(v=>v>0&&v<1))))
})
