import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=file=>JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url)))
const {units,rulers,areas,lines}=read('rome/phases.json')
const {campaigns}=read('campaigns/rome.json')

test('no area belongs to two provinces or two rulers in the same year',()=>{
  for(let year=-91;year<=284;year++){
    if(!year)continue
    for(const rows of [units,rulers]){
      const used=rows.filter(([from,to])=>from<=year&&year<=to).flatMap(row=>rows===units?row[7]:row[5])
      assert.equal(new Set(used).size,used.length,String(year))
      assert.ok(used.every(a=>areas[a]))
    }
  }
  assert.ok(lines.every(([a,b])=>areas[a]&&(areas[b]||b===-2)))
})
test('the phases follow each other without a gap',()=>{
  assert.equal(campaigns[0].years[0],-91)
  assert.equal(campaigns.at(-1).years[1],284)
  campaigns.slice(1).forEach((c,i)=>assert.ok(c.years[0]-campaigns[i].years[1]<=1,c.id))
})
