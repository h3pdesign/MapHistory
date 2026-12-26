import test from 'node:test'
import assert from 'node:assert/strict'
import {check,recorded,spars,railAt,ports,portSize,portFoot} from './plan.js'
import {side,long,cross,crossReach,deckUpper,deckGun,deckLower,deckHold,ends,fittings,ink} from './draw.js'
import {proofs,sources,sheets,notes,parts,nameYards} from './texts.js'

nameYards(spars)
const near=(value,wanted,percent,name)=>assert.ok(Math.abs(value-wanted)<=wanted*percent/100,`${name}: ${value} instead of ${wanted}`)

test('The drawings of the Resolution have the dimensions written on the Admiralty plans',()=>{
  const got=check()
  near(got.deck,recorded.deck,.5,'lower deck')
  near(got.deckPlan,recorded.deck,1.5,'lower deck on its plan')
  near(got.breadth,recorded.breadth,.5,'breadth')
  near(got.planBreadth,recorded.breadth,1,'breadth on the deck plan')
  near(got.hold,recorded.hold,1.5,'depth in hold')
  near(got.tons,recorded.tons,.5,'tonnage')
  for(const x of ports)assert.ok(railAt(x+portSize/2,false)>=portFoot(x),'a port lies in the side')
})

test('Every part of every sheet can be explained, in two languages and with its source',()=>{
  const drawn=new Set(),every=[true,false].flatMap(banks=>[side({banks}),side({banks,sail:false}),long({banks}),deckUpper({banks}),ends({banks}),...Array.from({length:crossReach[1]-crossReach[0]+1},(_,i)=>cross(crossReach[0]+i,{banks}))]).concat(deckGun(),deckLower(),deckHold(),fittings())
  for(const svg of every){
    assert.doesNotMatch(svg,/NaN|undefined/)
    for(const [,id] of svg.matchAll(/data-part="(\w+)"/g))drawn.add(id)
  }
  assert.deepEqual([...drawn].filter(id=>!parts[id]),[],'parts without words')
  assert.deepEqual(Object.keys(parts).filter(id=>!drawn.has(id)),[],'words without a part')
  for(const [id,{proof,name,text,from}] of Object.entries(parts)){
    assert.ok(proofs[proof],id)
    assert.ok([...name,...text].every(Boolean)&&name.length===2&&text.length===2,id)
    assert.ok(from.every(k=>sources[k]),id)
    if(proof!=='typical')assert.ok(from.length,id+' needs a source')
  }
  assert.deepEqual(Object.keys(notes),Object.keys(sheets))
})

test('The line drawing holds every part and no colour',()=>{
  for(const svg of [side(),long({banks:true}),cross(68),deckUpper(),deckLower(),ends(),fittings()]){
    const pen=ink(svg),count=s=>[...s.matchAll(/data-part=/g)].length
    assert.equal(count(pen),count(svg))
    assert.doesNotMatch(pen,/NaN|undefined/)
    assert.deepEqual([...new Set([...pen.matchAll(/(?:fill|stroke)="(#\w+)"/g)].map(m=>m[1]))].filter(c=>!['#111','#fff'].includes(c)),[])
  }
})
