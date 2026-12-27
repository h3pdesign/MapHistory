import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {funnelsOf,trainPlume} from './plume.js'
import {loopRate,motorLoops} from './motorSound.js'
import {motorOf,driveOf} from './motors.js'
import {seaLight} from './seaLight.js'
import {trainModels} from './trains/data.js'
import {buildTrain} from './trains/build.js'
import {linerModel} from './linerModels.js'

const nothing=new Proxy(()=>nothing,{get:(_,key)=>key==='data'?new Uint8ClampedArray(4):nothing,set:()=>true})
globalThis.document={createElement:()=>({getContext:()=>nothing})}
/** The puffs that rise from a train in so many seconds, at the turns of its wheels at each moment. */
function puffs(model,m,seconds,turns){
  const scene=new T.Scene(),light=seaLight({wind:250,swell:250,sky:[[0,36,142,.1,.2,0]]}),plume=trainPlume(scene,light,model,m),born=scene.children[0].geometry.attributes.iFrom
  for(let t=0;t<seconds;t+=1/60)plume.step(t,turns(t),1/60)
  const list=[];for(let i=0;i<born.count;i++)if(born.getW(i)>-1)list.push([born.getX(i),born.getY(i),born.getZ(i),born.getW(i)])
  plume.dispose();light.dispose()
  return list
}
test('steam locomotives blow at each beat that is heard, and only they',()=>{
  for(const {id,k} of trainModels){
    const model=buildTrain(id),m=motorOf(id)
    assert.equal(!!model.steam,k==='steamtrain',id)
    if(!model.steam)continue
    const {chimneys,valve,driver}=model.steam,{turns,beats}=m,loop=motorLoops(m,id).find(l=>l.turns),rolls=loop.data.length/loopRate*turns
    assert.ok(chimneys.length&&valve&&driver>.3,`${id}: k.steam in src/trains/steam.js lacks something`)
    assert.ok(chimneys.every(([x,top])=>x>model.box.min.x&&x<model.box.max.x&&top<=model.box.max.y+.1),`${id}: chimney beside the model`)
    assert.ok(Math.abs(rolls-Math.round(rolls))<.001,`${id}: the loop does not end after a whole turn`)
    // The wheels go as far as the beats say.
    model.turn(3.25);assert.ok(Math.abs(model.turns()-3.25)<1e-9)
    assert.equal(puffs(model,m,2,()=>null).length,0,`${id} smokes without its engine`)
    // Under way, after the first turns with open cocks: two puffs a beat from each chimney
    const from=puffs(model,m,8/turns,t=>t*turns).filter(([x,y])=>chimneys.some(([a,top])=>Math.hypot(a-x,top-y)<.01)),late=from.filter(p=>p[3]>4/turns&&p[3]<=7/turns),want=3*beats*(m.twin?1+13/12:1)*2*chimneys.length
    assert.ok(late.length>=want*.85&&late.length<=want*1.2,`${id}: ${late.length} puffs, not ${want}`)
  }
})
test('funnels are found in the drawn ship, and turbine liners do not go under sail',()=>{
  const ship=linerModel([200,24],{year:1910,funnels:'66:20:6,50:20:6,34:20:6'}),found=funnelsOf([new T.Mesh(ship.mesh)])
  assert.equal(found.length,3)
  found.forEach(([x,y,z,r],i)=>{assert.ok(Math.abs(z)<.5&&y>20&&r>2&&r<5);if(i)assert.ok(x<found[i-1][0]-20)})
  assert.equal(driveOf({id:'x',k:'liner',y:1907},{model:{},rig:['Steam turbines and four screws'],size:[240,27]}).drive,'steam')
  assert.equal(driveOf({id:'y',k:'line',y:1805},{model:{},rig:['Three masts'],size:[57,15]}).drive,'sail')
})
