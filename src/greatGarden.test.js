import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from './cityModel.js'
import {dresden3d} from './dresden3d.js'

test('Dresden shows the palace of the castle museum with the parts of the garden that stood in a year',()=>{
  const [kind,height,,more]=dresden3d.models['Garden Palace'],draw=year=>{const m=new Mesh();dresden3d.shapes[kind](m,[],height,10,{...more,ground:()=>10,centre:[500,-300],year});return m}
  const old=draw(1800),late=draw(1930),names=m=>m.parts.map(p=>p[2].name[0])
  assert.ok(old.size>50000&&late.size>old.size&&late.size<160000)
  assert.ok(!names(old).includes('Mosaic fountain')&&names(late).includes('Mosaic fountain'));assert.ok(!names(late).some(n=>/theatre|railway/.test(n)))
  let top=0;for(let i=0;i<late.count;i++){assert.ok(Math.hypot(late.at[i*3]-500,late.at[i*3+2]+300)<1100);top=Math.max(top,late.at[i*3+1])}
  assert.ok(top>30&&top<42)
})
