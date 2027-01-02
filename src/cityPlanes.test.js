import test from 'node:test'
import assert from 'node:assert/strict'
import {LIFT,layered,together} from './cityPlanes.js'
import {Mesh} from './cityModel.js'

const RED=[190,40,40],GREEN=[40,160,60]
// A level rectangle from x0 to x1, 10 m deep.
const plate=(m,x0,x1,y,ink)=>m.quad([x0,y,0],[x0,y,10],[x1,y,10],[x1,y,0],ink)
const heights=(m,from=0)=>[...new Set(Array.from({length:m.count-from},(_,i)=>m.at[(from+i)*3+1]))]
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-3,`${a} is not ${b}`)

test('two colours in one plane are set apart, both halves of the rectangle alike',()=>{
  const m=new Mesh();plate(m,0,10,5,RED);const first=m.count;plate(m,5,15,5,GREEN)
  assert.equal(layered(m),2)
  assert.deepEqual(heights(m).length,2)
  const [lifted]=heights(m,first);assert.equal(heights(m,first).length,1);near(lifted,5+LIFT)
})
test('surfaces that look alike, only touch or have their own height stay',()=>{
  for(const [x,y,ink] of [[5,5,RED],[10,5,GREEN],[5,5.03,GREEN]]){
    const m=new Mesh();plate(m,0,10,5,RED);plate(m,x,x+10,y,ink)
    assert.equal(layered(m),0)
  }
})
test('surfaces of two meshes are set apart as well',()=>{
  const a=new Mesh(),b=new Mesh();plate(a,0,10,5,RED);plate(b,5,15,5,GREEN)
  assert.equal(together([a,b]),2)
  near(heights(a)[0],5);near(heights(b)[0],5+LIFT)
})
