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
  const first=await read('ww1/stages')
  assert.equal(first.stages[stageOf(first,null)][0],'1916-12-31')
  assert.equal(first.stages[stageOf(first,[1914,1914])][0],'1914-12-31')
  assert.equal(first.stages[stageOf(first,[1918,1918])][0],'1918-11-11')
  assert.equal(dateText('1944-06-15',true),'15. Juni 1944')
})
async function complete(id){
  const {sides,shows,zones,stages}=await read(id+'/stages'),{states}=await read(id+'/map'),{campaigns}=await read('campaigns/'+id)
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
  return (day,name)=>stages[days.indexOf(day)][3][states.findIndex(s=>s[0]===name)]?.[1]
}
test('stages of the First World War are complete',async()=>{
  const side=await complete('ww1')
  assert.equal(side('1915-09-30','Serbia'),'E')
  assert.equal(side('1916-12-31','Serbia'),'C')
  assert.equal(side('1916-12-31','Montenegro'),'C')
})
test('stages of the Second World War are complete',async()=>{
  const side=await complete('ww2')
  assert.equal(side('1940-08-31','France'),'X')
  assert.equal(side('1945-05-08','France'),'W')
  assert.equal(side('1942-06-30','Philippines'),'J')
})
test('stages of the Wars of the Roses are complete',async()=>{
  const side=await complete('roses')
  assert.equal(side('1459-10-13','Yorkshire'),'L')
  assert.equal(side('1468-08-14','Merioneth'),'Y')
  assert.equal(side('1470-10-06','Middlesex'),'L')
  assert.equal(side('1485-10-30','Kent'),'L')
})
test('stages of the British civil wars are complete',async()=>{
  const side=await complete('stuart')
  assert.equal(side('1637-07-23','Scotland'),'K')
  assert.equal(side('1643-12-09','Ireland'),'I')
  assert.equal(side('1646-06-25','England and Wales'),'P')
  assert.equal(side('1660-05-29','England and Wales'),'K')
})
test('stages of the Vietnam War are complete',async()=>{
  const side=await complete('vietnam')
  assert.equal(side('1950-11-03','Vietnam'),'F')
  assert.equal(side('1964-12-31','Cambodia'),'-')
  assert.equal(side('1970-08-31','Cambodia'),'S')
  assert.equal(side('1975-04-30','Vietnam'),'V')
})
