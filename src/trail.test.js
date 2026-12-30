import {readdir,readFile} from 'node:fs/promises'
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
    forward(){i++;trail.follow(entries[i])},
    go(by){i+=by;trail.follow(entries[i])}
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
// A place as src/main.js keeps it: the view, and the kind of detail page that is open in it.
const hall={id:'art',detail:''},work=n=>({id:'art',detail:'art:work',n}),castle={id:'castles',detail:'castles:castle'}
test('the X of a detail page leads past others of its kind to what the first was opened from',async()=>{
  const b=browser(),none=()=>assert.fail('there is a step to go back to')
  b.open(hall);await tick()
  b.open(work(1));await tick()
  b.open(work(2));await tick()
  b.open(castle);await tick()
  b.trail.closeDetail(none)
  assert.equal(b.view.n,2)
  b.trail.closeDetail(none)
  assert.equal(b.view,hall)
  assert.equal(b.trail.at,1)
})
test('a detail page opened by its address closes to its hall, which is no step',async()=>{
  let closed=0
  const d=browser({step:3})
  d.trail.closeDetail(()=>{closed++;d.open(hall)})
  assert.equal(closed,1)
  assert.equal(d.trail.at,3)
  assert.equal(d.entries.length,1)
})
test('every museum closes its detail pages with the shared X',async()=>{
  const src=new URL('./',import.meta.url)
  // Rulers show their people in the overviews, which have an X of their own. The museum of old maps has no such page, the astronomers belong to science, and the requests have no detail pages.
  for(const file of (await readdir(src)).filter(f=>f.endsWith('.js')&&!/test|^(museum|rulers|mapHalls|astronomers|request)\b/.test(f))){
    const text=await readFile(new URL(file,src),'utf8')
    if(/museumNav\('/.test(text))assert.match(text,/closeDetail\.js/,file)
  }
})
test('no view asks for the full screen of the page by itself, which hides it in Safari',async()=>{
  const files=(await readdir(new URL('.',import.meta.url))).filter(f=>f.endsWith('.js')&&!f.endsWith('.test.js')),asking=[]
  for(const f of files)if(/documentElement\.requestFullscreen/.test(await readFile(new URL(f,import.meta.url),'utf8')))asking.push(f)
  // The regional maps are the page itself.
  assert.deepEqual(asking.filter(f=>f!=='fullScreen.js'),['main.js'])
})
