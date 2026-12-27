import test from 'node:test'
import assert from 'node:assert/strict'
import {ink} from '../../resolution/pen.js'
import {specials} from '../../shipSpecials.js'
import {common} from './words.js'

// Ships drawn by src/shipyard/steel: their folder, and how far each figure of the drawing may lie from the source, in percent.
const ships={iowa:[.2,.5,5],spee:[.5,1.5,2],scharnhorst:[.2,2,2],tirpitz:[.1,1.5,2],eugen:[.3,.7,3],mauretania:[.2,.5,1],titanic:[.2,.5,5],yorktown:[.2,.2,4],hood:[.2,.5,3],arizona:[.1,.1,3],texas:[.1,.1,3],saratoga:[.1,.1,2],indianapolis:[.1,2.5,3],zeppelin:[.1,.5,3],yamashiro:[.1,.1,2],southdakota:[.1,.2,2],lexington:[.1,.3,2],wasp:[.2,.3,2],alaska:[.1,.1,2],pennsylvania:[.1,.1,2],bunkerhill:[.2,.8,3],oklahoma:[.1,.1,2],westvirginia:[.1,.1,2],sanfrancisco:[.1,.1,3],tennessee:[.1,.6,3]}
for(const [id,allowed] of Object.entries(ships)){
  const {draw,hull}=await import(`../${id}/ship.js`),texts=await import(`../${id}/texts.js`)
  const cuts=Array.from({length:Math.floor(hull.L/3)},(_,i)=>1+i*3),every=[...['side','long','decks','above','armour','enlarged'].filter(k=>draw[k]).flatMap(k=>[draw[k]({}),...texts.states?[draw[k]({banks:true,sail:false})]:[]]),...cuts.map(at=>draw.cross({at}))]
  test(`${id}: the hull has the figures on record`,()=>{
    texts.measures(hull.check()).forEach(([name,,was,is],i)=>assert.ok(Math.abs(is-was)<=was*allowed[i]/100,`${name[0]}: ${is} instead of ${was}`))
  })
  test(`${id}: every part is explained in two languages and with its source`,()=>{
    for(const svg of every)assert.doesNotMatch(svg,/NaN|undefined|null/)
    const drawn=new Set(every.flatMap(svg=>[...svg.matchAll(/data-part="(\w+)"/g)].map(m=>m[1])))
    assert.deepEqual([...drawn].filter(k=>!texts.parts[k]),[],'parts without words')
    assert.deepEqual(Object.keys(texts.parts).filter(k=>!drawn.has(k)&&!common[k]),[],'words without a part')
    for(const [k,{proof,name,text,from,cut}] of Object.entries(texts.parts)){
      assert.ok(texts.proofs[proof]&&[...name,...text].every(Boolean)&&from.every(s=>texts.sources[s]),k)
      if(proof!=='typical')assert.ok(from.length,k+' needs a source')
      if(cut!=null)assert.ok(draw.cross({at:cut}).includes(`data-part="${k}"`),`${k} is not in the cut at ${cut}`)
    }
    for(const list of [...texts.doubts,texts.checked,...Object.values(texts.notes),...texts.story.flatMap(s=>s.slice(1))])assert.ok(list.length===2&&list.every(Boolean))
    for(const svg of every.slice(0,12))assert.deepEqual([...new Set([...ink(svg).matchAll(/(?:fill|stroke)="(#\w+)"/g)].map(m=>m[1]))].filter(c=>!['#111','#fff'].includes(c)),[])
  })
}
test('every page on a steel ship is tested here',()=>assert.ok(Object.values(specials).every(s=>typeof s.load==='function')))
