import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import theme from './maps/southasia.js'
import {stageAt} from './realmsMap.js'
const read=async name=>JSON.parse(await readFile(new URL(`../public/southasia/${name}.json`,import.meta.url)))
test('the states of South Asia have borders for every year, with disputed land marked',async()=>{
  const {stages,usual,own}=await read('map')
  // The stages before the span belong to the theme of the East India Company. The map of India leads there.
  assert.deepEqual([stages[0][1],stages.at(-1)[2]],[1600,theme.span[1]])
  assert.ok(stages.some(s=>s[1]===theme.span[0]))
  stages.slice(1).forEach((s,i)=>assert.equal(s[1],stages[i][2]+1))
  for(const [year] of stages){
    const {states,shapes}=await read(year),detail=await read(year+'-detail')
    assert.equal(detail.shapes.length,shapes.length)
    assert.ok(shapes.every(([state,,rings])=>states[state]&&rings.length),String(year))
    const pale=shapes.filter(s=>s[1]).map(([state])=>states[state][0])
    if(year>1948)assert.deepEqual([...new Set(pale)].sort(),['India','Pakistan'],String(year))
  }
  // British India is left to the map of the British expansion.
  const raj=await read(stageAt(stages,usual,[1900,1910])[0])
  assert.deepEqual(raj.states.filter(s=>s[4]<own).map(s=>s[0]).sort(),['Afghanistan','Bhutan','Nepal'])
})
