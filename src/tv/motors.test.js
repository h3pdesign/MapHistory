import test from 'node:test'
import assert from 'node:assert/strict'
import {motor,samples} from './motors.js'
import {motorOf,battleDrive} from '../motors.js'

test('what passes in a battle is one loop without a horn, which the TV app plays under way',()=>{
  for(const [name,drive] of [['air-spitfire',motorOf('air-spitfire')],['sherman',motorOf('sherman')],['line',battleDrive('74','Two-decker',{y:1805,steam:false,oars:false,length:52})]]){
    assert.ok(drive,name)
    const plan=JSON.parse(motor(JSON.stringify({drive,name,passing:true})))
    assert.equal(plan.loops.length,1,name);assert.equal(plan.horn,undefined,name)
    assert.ok(plan.loops[0].run>0&&plan.loops[0].idle===0,name)
    const heard=samples(0)
    assert.ok(heard.length>16000&&heard.every(Number.isFinite)&&heard.some(v=>Math.abs(v)>.05),name)
  }
})
