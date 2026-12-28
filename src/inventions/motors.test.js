import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

// The models load style sheets, which only the browser reads.
registerHooks({load:(url,context,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)})
globalThis.matchMedia??=()=>({matches:false})
const tesla=await import('./tesla.js'),jacobi=await import('./jacobi.js')
const induction=more=>({turn:0,rotor:0,speed:0,load:.3,flip:false,cut:false,...more}),direct=more=>({turn:Math.PI/8,speed:0,cells:4,load:1,fixed:false,...more})

test('Tesla’s rotor follows the field and stays a little behind it',()=>{
  const s=induction({load:1});for(let f=10;f<=60;f++)tesla.drive(s,f,.5)
  tesla.drive(s,60,6)
  assert.ok(s.speed>56&&s.speed<59.5,s.speed)
  const light=induction({load:.1});tesla.drive(light,60,12);assert.ok(light.speed>s.speed)
})
test('swapped wires turn Tesla’s motor round, one current alone does not start it',()=>{
  const s=induction();tesla.drive(s,60,12);s.flip=true;tesla.drive(s,60,20);assert.ok(s.speed<-55,s.speed)
  const one=induction({cut:true,load:0});tesla.drive(one,60,10);assert.equal(one.speed,0)
  const runs=induction({load:.1});tesla.drive(runs,60,12);runs.cut=true;tesla.drive(runs,60,12);assert.ok(runs.speed>50,runs.speed)
})
test('Jacobi’s motor gives about 15 watts, and needs its commutator',()=>{
  const s=direct();jacobi.drive(s,10);jacobi.drive(s,5)
  assert.ok(s.watts>12&&s.watts<18,s.watts);assert.ok(s.speed*30/Math.PI>60&&s.speed*30/Math.PI<130,s.speed)
  const stuck=direct({fixed:true,load:.1});jacobi.drive(stuck,20);assert.equal(stuck.speed,0)
})
