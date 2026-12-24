import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {dateText,stageOf} from './heldLand.js'

const read=async name=>JSON.parse(await readFile(new URL(`../public/${name}.json`,import.meta.url)))
test('the stage follows the visible years, a view of the whole war shows the usual one',async()=>{
  const data=await read('ww2/stages'),date=years=>data.stages[stageOf(data,years)][0]
  assert.equal(date(null),'1942-11-01')
  assert.equal(date([1900,1950]),'1942-11-01')
  assert.equal(date([1939,1939]),'1939-10-06')
  assert.equal(date([1944,1944]),'1944-12-15')
  assert.equal(date([1945,1945]),'1945-08-14')
  assert.equal(dateText('1944-06-15',true),'15. Juni 1944')
})
test('stages of the Second World War are complete',async()=>{
  const {sides,shows,zones,stages}=await read('ww2/stages'),{states}=await read('ww2/map'),{campaigns}=await read('campaigns/ww2')
  const days=stages.map(s=>s[0])
  assert.deepEqual(days,[...new Set(days)].sort())
  assert.ok(stages.every(([,en,de])=>en&&de))
  // Every campaign of the map has its stage.
  for(const [id,at] of Object.entries(shows))assert.ok(stages[at]&&campaigns.some(c=>JSON.stringify(c).includes(`"${id}"`)),id)
  assert.equal(Object.keys(shows).length,campaigns.length)
  for(const [date,,,held,fronts] of stages){
    for(const [i,[own,holder,...parts]] of Object.entries(held)){
      assert.ok(states[i]&&sides[own]&&sides[holder],date+' '+i)
      assert.ok(parts.every(([side,...n])=>sides[side]&&n.every(z=>zones[z])),date+' '+states[i][0])
    }
    assert.ok(fronts.every(([en,de,points])=>en&&de&&points.length>7),date)
  }
  const side=(day,name)=>stages[days.indexOf(day)][3][states.findIndex(s=>s[0]===name)]?.[1]
  assert.equal(side('1940-08-31','France'),'X')
  assert.equal(side('1945-05-08','France'),'W')
  assert.equal(side('1942-06-30','Philippines'),'J')
})
