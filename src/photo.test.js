import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
globalThis.dispatchEvent??=()=>true
const {photoStage,photoNow,withEye,partEye,expectEye,eyeOpened}=await import('./photoStage.js')

const place=(link,stood,more={})=>({canvas:{isConnected:true,clientWidth:9,clientHeight:9},link:()=>link,eye:()=>[0,0,0],stand:eye=>stood.push(eye),...more})

test('a link keeps the eye of a photo apart from its place',()=>{
  const eye=[1,-2.5,1234.56789,.00001234]
  for(const link of ['#moon','#castles?castle=eltz&year=1700']){
    const [back,numbers]=partEye(withEye(link,eye))
    assert.equal(back,link)
    numbers.forEach((n,i)=>assert.ok(Math.abs(n-eye[i])<=Math.abs(eye[i])*1e-7))
  }
  assert.deepEqual(partEye('#castles?castle=eltz'),['#castles?castle=eltz',null])
  for(const bad of ['','1_x','1__2','1_Infinity','1_1e99',Array(80).fill(1).join('_')])assert.deepEqual(partEye('#moon?eye='+bad),['#moon',null],bad)
})

test('the view of a link waits for its own place',()=>{
  const old=[],own=[],late=[],leave=photoStage(place('#a',old))
  expectEye([1,2,3])
  leave()
  const end=photoStage(place('#b',own))
  assert.deepEqual(own,[],'not before the view is open')
  eyeOpened()
  assert.deepEqual([old,own],[[],[[1,2,3]]])
  end()
  // A place that is built after its view is open
  expectEye([4,5,6]);eyeOpened()
  const last=photoStage(place('#c',late))
  assert.deepEqual(late,[[4,5,6]])
  // Numbers of an older or broken link
  expectEye([1,2]);eyeOpened()
  assert.equal(late.length,1)
  last()
  assert.equal(photoNow(),undefined)
})

test('a covered place cannot be photographed',()=>{
  const end=photoStage(place('#a',[],{shown:()=>false}))
  assert.equal(photoNow(),undefined)
  end()
})

test('every 3D place is known to the photo mode',()=>{
  for(const file of ['castles','cityView','walks','aboardView','waterloo','moon','zeppelins'])assert.match(readFileSync(new URL(`./${file}.js`,import.meta.url),'utf8'),/photoStage\(\{/,file)
})
