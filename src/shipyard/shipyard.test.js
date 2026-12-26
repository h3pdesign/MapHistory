import test from 'node:test'
import assert from 'node:assert/strict'
import {ink} from '../resolution/pen.js'
import {drawnIn,everySheet} from './words.js'

/** Allowed difference in percent between the drawing and the figures written on the plans. */
const ships={victory:{deck:[186,.5],breadth:[50.5,1],plan:[50.5,1.5],hold:[21.5,2]},
  dannebroge:{deck:[158,.3],breadth:[42,1],plan:[42,1.5],mast:[100,1.5]},
  endeavour:{deck:[97.67,.6],later:[97.67,.6],breadth:[29.17,.5],plan:[29.17,1]},
  fram:{length:[128,.5],water:[119,1],breadth:[36,1],nest:[100,1]},
  bounty:{deck:[84.5,.5],breadth:[24.25,1],plan:[24.25,2],hold:[11.33,2.5]},constitution:{deck:[174.875,.5],breadth:[43.5,1],mast:[172,1.5]},
  vasa:{length:[47.7,1],breadth:[11.7,1],stern:[19.3,2],mast:[52.4,.5]},
  beagle:{deck:[90,.6],breadth:[24,.5],hold:[11,2]},
  jylland:{deck:[204.33,.5],breadth:[42,3.5],truck:[172.06,1],over:[302.7,1]}}
for(const [id,sizes] of Object.entries(ships)){
  const {ship,enlarged}=await import(`./${id}/ship.js`),plan=await import(`./${id}/plan.js`),texts=await import(`./${id}/texts.js`),every=everySheet(ship,enlarged)
  test(`${id}: the drawings have the dimensions written on the plans`,()=>{
    const got=plan.check()
    for(const [k,[wanted,percent]] of Object.entries(sizes))assert.ok(Math.abs(got[k]-wanted)<=wanted*percent/100,`${k}: ${got[k]} instead of ${wanted}`)
  })
  test(`${id}: every part of every sheet can be explained, in two languages and with its source`,()=>{
    for(const svg of every)assert.doesNotMatch(svg,/NaN|undefined/)
    const drawn=drawnIn(every),parts=texts.partsOf(drawn,ship.cuts({}))
    assert.deepEqual(drawn.filter(k=>!parts[k]),[],'parts without words')
    for(const [k,{proof,name,text,from}] of Object.entries(parts)){
      assert.ok(texts.proofs[proof],k)
      assert.ok([...name,...text].every(Boolean)&&name.length===2&&text.length===2,k)
      assert.ok(from.every(s=>texts.sources[s]),k)
      if(proof!=='typical')assert.ok(from.length,k+' needs a source')
    }
    assert.deepEqual(Object.keys(texts.notes),Object.keys(texts.sheets))
    assert.deepEqual(texts.unused?.(drawn)??[],[],'words without a part')
  })
  test(`${id}: the line drawing holds every part and no colour`,()=>{
    for(const svg of [ship.side({}),ship.long({alt:true}),ship.cross(68,{}),ship.ends({}),enlarged()]){
      const pen=ink(svg),count=s=>[...s.matchAll(/data-part=/g)].length
      assert.equal(count(pen),count(svg))
      assert.deepEqual([...new Set([...pen.matchAll(/(?:fill|stroke)="(#\w+)"/g)].map(m=>m[1]))].filter(c=>!['#111','#fff'].includes(c)),[])
    }
  })
}
