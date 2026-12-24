import assert from 'node:assert/strict'
import test from 'node:test'
import {curved,soften} from './planEdges.js'

const M=1/111195,at=points=>points.map(v=>v*M)
const pairs=points=>points.flatMap((v,i)=>i%2?[]:[`${(v/M).toFixed(2)},${(points[i+1]/M).toFixed(2)}`])
const circle=Array.from({length:13},(_,i)=>[500*Math.cos(i*Math.PI/6),500*Math.sin(i*Math.PI/6)]).flat()

test('a hand-drawn curve becomes round and keeps its points',()=>{
  const round=pairs(curved(at(circle),{closed:true})),given=pairs(at(circle)).slice(0,-1)
  assert.ok(round.length>30)
  assert.ok(given.every(point=>round.includes(point)))
  for(const point of round)assert.ok(Math.abs(Math.hypot(...point.split(',').map(Number))-500)<8,point)
})

test('the right angles of a wall stay corners',()=>{
  const square=at([0,0,400,0,400,300,0,300,0,0])
  assert.deepEqual(pairs(curved(square,{closed:true})),pairs(square).slice(0,-1))
})

test('the ground follows its curved wall exactly, and buildings stay as they are',()=>{
  const wall=at(circle),house=at([0,0,60,0,60,40,0,40,0,0])
  const [ground,line,building]=soften([
    {kind:'g',certainty:2,name:['','',''],areas:[[...wall]],lines:[]},
    {kind:'w',certainty:1,name:['','',''],areas:[],lines:[[...wall]]},
    {kind:'b',certainty:0,name:['','',''],areas:[house],lines:[]}
  ])
  assert.deepEqual(new Set(pairs(ground.areas[0])),new Set(pairs(line.lines[0])))
  assert.deepEqual(building.areas[0],house)
})

test('a wall around a place stays closed',()=>{
  for(const wall of [at(circle),at([0,0,400,0,400,300,0,300,0,0])]){
    const [{lines:[line]}]=soften([{kind:'w',certainty:1,name:['','',''],areas:[],lines:[wall]}])
    assert.deepEqual(line.slice(-2),line.slice(0,2))
  }
})
