import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {boiler,bottom,condenser,createEngine,falling,joints,size,top,topTurn,valves} from './steamEngine/motion.js'
import {engineDrawing} from './steamEngine/drawing.js'
import {parts,tour} from './steamEngine/texts.js'

const turns=Array.from({length:720},(_,i)=>i*Math.PI/360),apart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

test('no bar of the linkage changes its length and the piston rod goes straight',()=>{
  for(const turn of turns){
    const j=joints(turn)
    for(const [a,b,length] of [[j.left,j.planet,size.rod],[[0,0],j.end,size.arm],[[0,0],j.left,size.arm],[j.end,j.head,size.link],[j.half,j.corner,size.link],[j.corner,j.head,size.arm/2],[j.anchor,j.corner,size.arm/2],[size.sun,j.planet,size.throw]])assert.ok(Math.abs(apart(a,b)-length)<1e-6)
    assert.ok(Math.abs(j.head[0]-size.arm)<.3)
  }
  assert.ok(Math.abs(bottom-top-122)<.5)
})
test('the sun wheel turns twice while the planet goes round once, and their teeth mesh',()=>{
  const step=2*Math.PI/size.teeth
  assert.ok(Math.abs(joints(2*Math.PI).wheel-joints(0).wheel-4*Math.PI)<1e-9)
  for(const turn of turns){
    const j=joints(turn),sun=(turn-j.wheel)/step,planet=(turn+Math.PI-j.lean)/step
    // Where the wheels touch, a tooth of one meets a gap of the other.
    assert.ok(Math.abs(((sun+planet)%1+1)%1-.5)<1e-6)
  }
})
test('the pairs of valves are never open together and steam drives each stroke',()=>{
  for(const turn of turns){
    const {down,up}=valves(turn)
    assert.ok(!down||!up)
  }
  const middle=topTurn+Math.PI/2
  assert.ok(falling(middle)&&valves(middle).down===1&&valves(middle+Math.PI).up===1)
})
test('the governor holds the speed when the load changes',()=>{
  const engine=createEngine(),s=engine.state,strokes=[]
  for(const machines of [43,20,0]){
    s.machines=machines
    for(let i=0;i<400;i++)engine.run(.1)
    let turned=0
    for(let i=0;i<100;i++){const before=s.turn;engine.run(.1);turned+=((s.turn-before)/(2*Math.PI)+1)%1}
    strokes.push(turned*6)
    assert.ok(s.above>condenser*.8&&s.above<boiler*1.3)
  }
  assert.ok(strokes[0]>22&&strokes[0]<strokes[1]&&strokes[1]<strokes[2]&&strokes[2]<29,strokes.join())
})
test('every part of the texts is in the drawing, and the tour names only such parts',()=>{
  const drawn=new Set([...engineDrawing('').matchAll(/data-part="(\w+)"/g)].map(m=>m[1])),named=new Set(parts.map(p=>p[0]))
  for(const id of named)assert.ok(drawn.has(id),id)
  for(const id of drawn)assert.ok(named.has(id)||id==='column',id)
  for(const [,ids] of tour)for(const id of ids)assert.ok(named.has(id),id)
  for(const row of parts)assert.ok(row.length===6&&row.slice(2).every(Boolean),row[0])
  assert.ok(existsSync(new URL('../public/models/machine-watt-engine.webp',import.meta.url)))
})
