import test from 'node:test'
import assert from 'node:assert/strict'
import {modelFoley} from './modelFoley.js'
import {rate} from './soundTools.js'

test('model effects are finite, bounded and fade to silence for every family',()=>{
  const examples={castle:'krak',city:'dresden',wood:'stoss',stone:'david',body:'heart',life:'egg',animal:'surus',swim:'whale',fly:'eagle',battle:'waterloo',naval:'trafalgar',rocket:'saturnv',craft:'rover',machine:'telescope',element:'Au'}
  for(const [kind,id] of [...Object.entries(examples),['element','Hg'],['element','O'],['machine','bicycle'],['machine','leo-weather']]){
    const data=modelFoley(kind,id)
    assert.ok(data instanceof Float32Array)
    assert.equal(data.length,rate*2.2)
    assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1),id)
    assert.ok(data.some(v=>Math.abs(v)>.04),id)
    assert.ok(data[0]===0&&data.at(-1)===0,id)
  }
})

test('the same model repeats exactly while nearby exhibits sound different',()=>{
  const clip=(kind,id)=>Buffer.from(modelFoley(kind,id).buffer)
  const first=clip('rocket','saturnv')
  assert.ok(first.equals(clip('rocket','saturnv')))
  assert.ok(!first.equals(clip('rocket','saturnib')))
  assert.ok(!first.equals(clip('craft','saturnv')))
})
