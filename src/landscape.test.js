import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import test from 'node:test'
import {around,fading,openEdges,openEnds} from './landscape.js'
import {cities} from './plans.js'
import {measured} from './vectorMap.js'

const M=1/111195,at=points=>points.map(v=>v*M)
const street=line=>({kind:'r',certainty:0,areas:[],lines:[at(line)]})
const area=(kind,points)=>({kind,areas:[measured(at(points),1e7)],lines:[]})
const long=edges=>edges.reduce((sum,[,lines])=>sum+lines.reduce((s,{points:p})=>{for(let i=2;i<p.length;i+=2)s+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])/M;return s},0),0)
const square=(x,y,by=200)=>[x,y,x+by,y,x+by,y+by,x,y+by]

test('a street fades where it ends in the open, not where it meets another',()=>{
  const [first,second]=openEnds([street([0,0,400,0]),street([200,0,200,300])],1e7)
  assert.equal(first.tails[0].length,2)
  assert.equal(second.tails[0].length,1)
  const body=second.body[0].points
  assert.ok(Math.abs(body[1])<1e-9&&body.at(-1)/M<300&&body.at(-1)/M>200)
  const [crossed]=openEnds([street([0,0,400,0]),street([0,-50,0,50]),street([400,-50,400,50])],1e7)
  assert.equal(crossed.tails,undefined)
})

test('the steps of a fading end add up to a line that fades evenly',()=>{
  for(const metre of [.1,.7,1.5,4]){
    const steps=fading(metre)
    let through=1
    for(const [,strong] of steps){assert.ok(strong>0&&strong<=1);through*=1-strong}
    assert.ok(1-through>.95)
  }
})

test('ground thins out in the open, and ends firmly at walls and other ground',()=>{
  const ground=area('g',square(0,0)),wall={kind:'w',areas:[],lines:[measured(at([0,0,200,0,200,200]),1e7)]}
  assert.ok(Math.abs(long(openEdges([ground],[ground]))-800)<5)
  assert.ok(Math.abs(long(openEdges([ground],[ground,wall]))-400)<5)
  const thick={...area('f',square(196,-10,220)),certainty:0}
  assert.ok(Math.abs(long(openEdges([ground],[ground,thick]))-600)<20)
  const next=area('g',square(200,0)),inner=area('g',square(50,50,50))
  assert.ok(Math.abs(long(openEdges([ground,next,inner],[ground,next,inner]))-1200)<30)
})

test('every castle and monastery that stands by itself has the land around it',async()=>{
  const alone=cities.filter(c=>(/^(castles|loire|monasteries)/.test(c.region)||c.id==='krak')&&!c.inside)
  assert.ok(alone.length>390)
  const file=id=>new URL('../public/plans/around/'+id+'.json',import.meta.url)
  for(const {id} of alone)await access(file(id))
  const {id,box:[w,s,e,n]}=alone.find(c=>c.id==='chambord'),land=around(JSON.parse(await readFile(file(id))))
  assert.ok(land.w.length&&land.h.length&&land.r.length)
  for(const {centre:[x,y]} of Object.values(land).flat())assert.ok(x>w-(e-w)&&x<e+(e-w)&&y>s-(n-s)&&y<n+(n-s))
})
