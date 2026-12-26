import test from 'node:test'
import assert from 'node:assert/strict'
import {ink} from '../../resolution/pen.js'
import {check,given} from './plan.js'
import {draw} from './draw.js'
import * as texts from './texts.js'

const cuts=[1,7,12,16,24,32,46,64,78,84,90,96,101,111,112.3,116.5,123,131.4,137,140,146,150,152,160,174,192,215,216,228,240],every=[...['side','long','decks','above','armour','enlarged'].flatMap(k=>[draw[k]({}),draw[k]({banks:true,sail:false})]),...cuts.map(at=>draw.cross({at}))]
test('the hull of the Bismarck has the figures on record',()=>{
  const got=check()
  for(const [k,percent] of Object.entries({length:.1,waterline:.1,beam:.5,plane:2.5,block:2.5,midship:1}))assert.ok(Math.abs(got[k]-given[k])<=given[k]*percent/100,`${k}: ${got[k]} instead of ${given[k]}`)
})
test('every part of the Bismarck is explained in two languages and with its source',()=>{
  for(const svg of every)assert.doesNotMatch(svg,/NaN|undefined/)
  const drawn=new Set(every.flatMap(svg=>[...svg.matchAll(/data-part="(\w+)"/g)].map(m=>m[1])))
  assert.deepEqual([...drawn].filter(k=>!texts.parts[k]),[],'parts without words')
  assert.deepEqual(Object.keys(texts.parts).filter(k=>!drawn.has(k)),[],'words without a part')
  for(const [k,{proof,name,text,from,cut}] of Object.entries(texts.parts)){
    assert.ok(texts.proofs[proof]&&[...name,...text].every(Boolean)&&from.every(s=>texts.sources[s]),k)
    if(proof!=='typical')assert.ok(from.length,k+' needs a source')
    if(cut!=null)assert.ok(draw.cross({at:cut}).includes(`data-part="${k}"`),`${k} is not in the cut at ${cut}`)
  }
  assert.deepEqual(Object.keys(texts.notes),Object.keys(texts.sheets))
  for(const svg of every)assert.deepEqual([...new Set([...ink(svg).matchAll(/(?:fill|stroke)="(#\w+)"/g)].map(m=>m[1]))].filter(c=>!['#111','#fff'].includes(c)),[])
})
