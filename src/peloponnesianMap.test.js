import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './peloponnesianMap.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))

test('every step of the siege of Syracuse has its routes and its text in both languages',async()=>{
  const {campaigns}=await read('campaigns/syracuse')
  assert.deepEqual(steps.map(s=>s[0]),campaigns.map(c=>c.id))
  for(const step of steps)assert.ok(step.length===6&&step.every(Boolean),step[0])
  assert.ok(campaigns.every((c,i)=>!i||c.years[0]>=campaigns[i-1].years[0]))
})
test('the alliances change within the war and use colours of the key',async()=>{
  const {periods,states,tints,usual,key}=await read('peloponnesian/map')
  assert.ok(periods.some(p=>p[0]<=usual))
  for(const state of states)assert.ok(tints[state[4]]&&key.some(k=>k[0]===state[4]),state[0]||state[4])
})
