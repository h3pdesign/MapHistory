import test from 'node:test'
import assert from 'node:assert/strict'

globalThis.document??={documentElement:{},querySelector:()=>null,querySelectorAll:()=>[]}
globalThis.localStorage??={getItem:()=>'en',setItem(){}}
const {periodAt}=await import('./empireMap.js')

test('an age shows the borders of its own year, other years those of the last one',()=>{
  const periods=[{year:200,first:100,last:223},{year:570,first:224,last:600},{year:645,first:601,last:700}],eras=[[224,650,'Sasanians','Sasaniden',570],[651,700,'Caliphate','Kalifat']]
  const year=years=>periodAt(periods,200,years,eras).year
  assert.equal(year([224,650]),570)
  assert.equal(year([230,650]),645)
  assert.equal(year([651,700]),645)
  assert.equal(year([100,700]),200)
})
