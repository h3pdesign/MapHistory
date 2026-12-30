import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,HemisphereLight,Fog} from 'three'
import {cityShadow,lightAt,lights,shine,sunAt} from './cityLight.js'

test('the light over a city follows the hour',()=>{
  const at=hour=>lightAt(hour,51,'#d3d8c8')
  // Highest in the south at noon, in the east in the morning, below the edge at night.
  assert.ok(sunAt(12,51).way[2]>0&&Math.abs(sunAt(12,51).way[0])<1e-9&&sunAt(8,51).way[0]>0&&sunAt(17,51).way[0]<0&&sunAt(23,51).height<-10)
  assert.ok(at(13).lit===0&&at(22).lit===1&&at(13).stars===0&&at(23).stars===1)
  assert.ok(at(19).sun.r/at(19).sun.b>at(13).sun.r/at(13).sun.b)
  // No jump between two quarters of an hour but where sun and moon change places, which both happens without light.
  for(let h=0;h<24;h+=.25){
    const a=at(h),b=at(h+.25)
    assert.ok(Math.abs(Math.hypot(...a.way)-1)<1e-9&&a.way[1]>0&&a.awake>=0&&a.awake<=1)
    if(a.moon===b.moon)assert.ok(Math.abs(a.power-b.power)<1.6&&Math.abs(a.fill-b.fill)<.4,String(h))
    else assert.ok(Math.min(a.power,b.power)<.3,String(h))
  }
})

test('daylight lifts shaded walls and the extra distance haze clears at night',()=>{
  const uniforms=lights(),sun=new DirectionalLight(),bounce=new DirectionalLight(),hemisphere=new HemisphereLight(),fog=new Fog()
  const set=hour=>shine(uniforms,{hour,latitude:51,air:'#d3d8c8',sun,bounce,hemisphere,fog,reach:[4500,26000]})
  set(12)
  assert.ok(uniforms.dayAir.value>0&&hemisphere.color.b>hemisphere.color.r)
  assert.ok(bounce.intensity>0&&bounce.intensity<sun.intensity)
  assert.ok(sun.color.r>sun.color.b&&sun.color.b>.7)
  set(23)
  assert.equal(uniforms.dayAir.value,0)
  assert.equal(uniforms.lit.value,1)
})

test('shadow offsets follow zoom and map resolution',()=>{
  const close=cityShadow(260,4096,12900),wide=cityShadow(520,4096,12900)
  assert.deepEqual(wide,cityShadow(260,2048,12900))
  assert.equal(wide.normalBias,2*close.normalBias)
  assert.ok(close.bias<0&&-close.bias*12900<.1)
})
