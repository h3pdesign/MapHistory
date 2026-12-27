import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import vm from 'node:vm'
import {packMaps} from '../../scripts/tv-maps.mjs'
import {planeModels} from '../airRegister.js'
import {airships} from '../airships.js'
import {landModels} from '../land/register.js'
import {trainModels} from '../trains/data.js'
import {carModels} from '../cars/data.js'
import {sizes} from '../voyageModels.js'

// A stand whose drawing fails leaves only the still picture on the page, without a word to anybody.
test('the Apple TV app can build every tank, gun, unit, aircraft, train, car and vessel on her stand',async t=>{
  const out=await mkdtemp(tmpdir()+'/tv-')
  t.after(()=>rm(out,{recursive:true}))
  await packMaps(out)
  let corners=0,meshes=new Set(),paints=new Set(),lost=false,data
  const world=vm.createContext({native:{
    font(){},word(){},shape:()=>({}),measure:(font,spacing,text)=>text.length*6,photo:()=>[300,400],redraw(){},keep(){},close(){},trim(){},after(){},post(){},read(){},log(){},
    buffer:list=>{data=list},run:n=>{lost||=data.subarray(0,n).some(Number.isNaN)},
    mesh:(name,rows)=>{assert.ok(rows.length,name);meshes.add(name);if(name==='ship')corners=rows.length/12},paint:(name,id)=>{assert.ok(id>0);paints.add(name)}
  }})
  vm.runInContext(await readFile(out+'/maps.js','utf8'),world)
  const atlas=vm.runInContext('atlas',world),failed=[],slow=[]
  // All of them take two minutes, so the build tries every sixth on land. ALL=1 node --test src/tv/stand.test.js takes them all.
  const all=process.env.ALL,orders=[...landModels.filter((m,i)=>all||i%6===0).map(m=>({land:m.id})),...planeModels.map(m=>({land:m.id})),...Object.keys(airships).map(id=>({land:'air-'+id})),...[...trainModels,...carModels].map(m=>({land:m.id})),...Object.keys(sizes).map(name=>({name}))]
  assert.ok(orders.length>250)
  for(const order of orders){
    meshes=new Set();paints=new Set();lost=false
    const from=performance.now(),what=order.land||order.name
    try{
      const {length}=JSON.parse(atlas.stand(JSON.stringify({title:'Name',sub:'Year',...order})))
      assert.ok(!lost,'a number is missing in the drawing')
      assert.ok(length>0&&meshes.has('ship')&&meshes.has('stand')&&paints.has('side')&&paints.has('plate'))
    }catch(error){failed.push(what+': '+error.message.slice(0,90))}
    slow.push([performance.now()-from,what])
  }
  // An opened airship shows her frame, and her covering comes last as glass.
  for(const id of Object.keys(airships).filter((_,i)=>all||i%8===0)){
    lost=false
    const from=performance.now(),shut=JSON.parse(atlas.stand(JSON.stringify({title:'Name',sub:'Year',airship:id}))),few=corners,open=JSON.parse(atlas.stand(JSON.stringify({title:'Name',sub:'Year',airship:id,inside:true})))
    slow.push([performance.now()-from,id+' opened, '+corners+' corners instead of '+few])
    assert.ok(!lost&&open.glass.count>0&&open.fixed.length&&Math.abs(open.length-shut.length)<.01*shut.length,id)
    assert.equal(open.props?.length,shut.props?.length,id)
  }
  if(all)console.log(slow.sort((a,b)=>b[0]-a[0]).slice(0,12).map(([ms,what])=>Math.round(ms)+' ms '+what).join('\n'))
  assert.deepEqual(failed,[])
})
