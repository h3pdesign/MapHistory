import {readFile} from 'node:fs/promises'
import {createTrail,onlyWhen} from './trail.js'
import test from 'node:test'
import assert from 'node:assert/strict'

// The entries of a browser, whose back and forward arrive as popstate.
function browser(state=null){
  const entries=[state]
  let i=0,trail
  const history={
    get state(){return entries[i]},
    pushState(s){entries.length=++i;entries.push(s)},
    replaceState(s){entries[i]=s},
    back(){i--;trail.follow(entries[i])},
    forward(){i++;trail.follow(entries[i])}
  }
  let view='start',opening=false
  const shown=[]
  trail=createTrail({history,location:{hash:'#art'},capture:()=>view,busy:()=>opening,first(){view='start'},
    restore(place,address){shown.push(place??address);view=place??address}})
  return {history,trail,shown,entries,open(next){trail.leaving();view=next},set opening(on){opening=on},get view(){return view}}
}
const tick=()=>new Promise(r=>setTimeout(r))

test('back returns through the views, forward goes on again',async()=>{
  const b=browser()
  b.open('history');await tick()
  b.open('ship');await tick()
  assert.equal(b.trail.at,2)
  b.trail.back()
  assert.equal(b.view,'history')
  b.trail.back()
  assert.equal(b.view,'start')
  b.history.forward();b.history.forward()
  assert.equal(b.view,'ship')
})
test('a new step drops the views that lay ahead',async()=>{
  const b=browser()
  b.open('history');await tick()
  b.open('ship');await tick()
  b.trail.back()
  b.open('battle');await tick()
  assert.equal(b.entries.length,3)
  b.trail.back()
  assert.equal(b.view,'history')
})
test('several changes at once and those of an opening view are one step',async()=>{
  const b=browser()
  b.open('history');b.open('theme');await tick()
  b.opening=true
  b.open('city')
  assert.equal(b.trail.at,1)
  await tick()
  b.trail.leaving(true)
  assert.equal(b.trail.at,2)
})
test('without a step the way back is the start page',()=>{
  const b=browser()
  b.trail.back()
  assert.equal(b.view,'start')
  assert.deepEqual(b.shown,[])
})
test('after a reload the address stands in for the lost view',()=>{
  const b=browser({step:3})
  assert.equal(b.trail.at,3)
  b.trail.follow({step:2})
  assert.deepEqual(b.shown,['#art'])
})

test('a globe that was still loading does not come up over the start page',async()=>{
  let section='history'
  const globe={open:false,showModal(){this.open=true}}
  onlyWhen(globe,()=>section==='history')
  section='start'
  globe.showModal()
  assert.equal(globe.open,false)
  section='history'
  globe.showModal()
  assert.equal(globe.open,true)
  // The start page is loaded ahead, and what lies below it is hidden from the tap on.
  const [main,style]=await Promise.all(['main.js','style.css'].map(f=>readFile(new URL(f,import.meta.url),'utf8')))
  assert.match(main,/if\(!start\)setTimeout\(\(\)=>loadStart\(\)/)
  assert.match(main,/classList\.toggle\('toStart',id==='start'\)/)
  assert.match(style,/\.toStart :is\(main,dialog\.view:not\(#start\)\)\{visibility:hidden\}/)
})
test('the regional maps in index.html stay hidden until the first view is there',async()=>{
  const [main,style]=await Promise.all(['main.js','style.css'].map(f=>readFile(new URL(f,import.meta.url),'utf8')))
  assert.match(main,/finally\(\(\)=>\{\s*document\.documentElement\.classList\.add\('ready'\)/)
  assert.match(style,/:root:not\(\.ready\)\) :is\(main,/)
})
