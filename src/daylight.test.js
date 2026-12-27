import {test} from 'node:test'
import assert from 'node:assert/strict'
import {daylight,sunAt,times} from './daylight.js'

test('the sun stands in the east in the morning, in the west in the evening, and shines across the picture',()=>{
  for(const from of [0,90,180,270]){
    const [morning]=sunAt('morning',from),[evening]=sunAt('evening',from)
    assert.ok(morning>45&&morning<135);assert.ok(evening>225&&evening<315)
  }
  assert.deepEqual(sunAt('day',180,[200,40]),[200,40])
})
test('a low sun rises over the hills around',()=>assert.ok(sunAt('evening',180,[200,40],()=>25)[1]>25))
test('every time of day has all its light',()=>{
  for(const id of Object.keys(times)){
    const now=daylight(id,{from:180});assert.ok(Math.abs(Math.hypot(...now.way)-1)<1e-9)
    for(const [key,value] of Object.entries(now))assert.notEqual(value,undefined,id+' '+key)
  }
  assert.equal(daylight('day').lit,0);assert.equal(daylight('night').lit,1)
})
