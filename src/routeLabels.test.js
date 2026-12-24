import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {brief,fit,labelText,leader} from './routeLabels.js'

const view={w:400,h:300}
const straight=(x1,y1,x2,y2)=>Array.from({length:11},(_,i)=>[x1+(x2-x1)*i/10,y1+(y2-y1)*i/10])
test('a label lies above the middle of a straight line',()=>{
  const {x,y,angle,boxes}=fit(straight(100,150,300,150),80,10,view,[])
  assert.equal(x,200);assert.ok(y<150&&y>138);assert.equal(angle,0)
  assert.ok(boxes.every(b=>b[3]<150))
})
test('a label stays upright and keeps clear of used space',()=>{
  const {angle}=fit(straight(300,200,100,100),80,10,view,[])
  assert.ok(Math.abs(angle-Math.atan2(100,200))<1e-9)
  assert.ok(fit(straight(100,150,300,150),80,10,view,[[0,130,400,149]]).y>150)
  assert.equal(fit(straight(100,150,300,150),80,10,view,[[0,100,400,200]]),null)
})
test('a label follows an even bend',()=>{
  const arc=Array.from({length:41},(_,i)=>{const a=Math.PI*(1.25+i/80);return [200+120*Math.cos(a),250+120*Math.sin(a)]})
  const {angle,bulge,y}=fit(arc,100,10,view,[])
  assert.ok(Math.abs(angle)<.01&&bulge<-5&&y+bulge<130)
})
test('short, bent and hidden lines get no label',()=>{
  assert.equal(fit(straight(100,150,160,150),80,10,view,[]),null)
  assert.equal(fit(Array.from({length:41},(_,i)=>[200+30*Math.cos(i/10*Math.PI),150+30*Math.sin(i/10*Math.PI)]),60,10,view,[]),null)
  assert.equal(fit([[100,150],null,[300,150]],80,10,view,[]),null)
})
test('labels hold at most three words and a short date',()=>{
  const about={names:['Army of Italy','Italienarmee'],dates:['Apr–May 1796','x'],years:[1796,1797]}
  assert.equal(labelText(about),'Army of Italy · Apr–May 1796')
  assert.equal(labelText({...about,dates:['from October to November 1796','x']}),'Army of Italy · 1796')
  assert.equal(labelText(about,undefined,true),'Army of Italy · 1796')
  assert.equal(labelText({names:['Silver','x'],years:[1545,1800]},undefined,true),'Silver · 1545')
  assert.equal(labelText({...about,names:['Through the mountains to Rome','x']}),'')
  assert.equal(leader('Vasco Núñez de Balboa · Francisco Pizarro'),'de Balboa')
  assert.equal(leader('Ibn Jubayr'),'Ibn Jubayr')
})
test('every campaign route has words for its label',async()=>{
  const folder=new URL('../public/campaigns/',import.meta.url)
  for(const file of await readdir(folder)){
    const {campaigns,short={}}=JSON.parse(await readFile(new URL(file,folder)))
    for(const words of Object.values(short))assert.ok(words.length===2&&words.every(w=>w&&brief(w)),file+' '+words)
    // A file from an older build has no short names yet.
    if(Object.keys(short).length)for(const {routes} of campaigns)for(const [,,,en,de] of routes)for(const [i,name] of [en,de].entries())assert.ok(short[en]?.[i]||brief(name),file+' '+name)
  }
})
