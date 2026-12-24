import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {choose} from './indiaMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
test('the visible years choose the period of the map of India',async()=>{
  const {periods}=await read('india/map'),{campaigns}=await read('campaigns/india')
  assert.deepEqual(periods.map(p=>p.id),campaigns.map(c=>c.id))
  const list=periods.map((p,i)=>({...p,years:campaigns[i].years})),pick=years=>list[choose(list,years)].id
  for(const {id,year,years} of list){
    assert.ok(year>=years[0]&&year<=years[1],id)
    assert.equal(pick(years),id)
    assert.equal(pick([year,year]),id)
  }
  assert.equal(pick([-6500,1707]),'maurya')
  assert.equal(pick(undefined),'maurya')
  assert.equal(pick([1700,1800]),'aurangzeb')
  assert.equal(choose(list,[1756,1763]),-1)
})
