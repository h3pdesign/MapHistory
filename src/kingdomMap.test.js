import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {division,territory} from './kingdomMap.js'

const {units,rows}=JSON.parse(readFileSync(new URL('../public/denmark/map.json',import.meta.url)))
const held=(from,to=from)=>{
  const {owner,lost}=territory(rows,[from,to]),names=keys=>[...keys].map(i=>units[i]).sort().join(' ')
  return {now:names(owner.keys()),lost:names(lost.keys())}
}
test('the Danish realm changes with the last visible year',()=>{
  assert.equal(held(900).now,'')
  assert.match(held(1500).now,/SE.*SK/)
  assert.doesNotMatch(held(1530).now,/SE/)
  assert.doesNotMatch(held(1658).now,/SK|BL|BO|TR/)
  assert.match(held(1660).now,/TR/)
  assert.equal(held(1645,1660).lost,'BL BO SK')
  assert.equal(held(1900).now,'AE BH DK FO GL IS SC SJ ST')
  assert.equal(held(1950).now,'AE BH DK FO GL NS')
})
test('no part of the realm belongs to two lands in one year',()=>{
  for(let year=965;year<2026;year++){
    const seen=rows.filter(r=>r[0]<=year&&year<=r[1]).flatMap(r=>r[3])
    assert.equal(new Set(seen).size,seen.length,String(year))
  }
})
test('borders run around the realm and between its lands',()=>{
  const {owner}=territory(rows,[1700,1700]),at=name=>units.indexOf(name)
  assert.equal(division(owner,at('DK'),at('NS')),1)
  assert.equal(division(owner,at('NO'),at('TR')),0)
  assert.equal(division(owner,at('NO'),at('SE')),2)
  assert.equal(division(owner,at('SK'),at('BL')),0)
  assert.equal(division(owner,-1,at('HO')),2)
})
test('no part of Korea belongs to two states in one year',()=>{
  const {rows}=JSON.parse(readFileSync(new URL('../public/korea/map.json',import.meta.url)))
  for(let year=-300;year<=2026;year++){
    const seen=rows.filter(r=>r[0]<=year&&year<=r[1]).flatMap(r=>r[3])
    assert.equal(new Set(seen).size,seen.length,String(year))
  }
})
test('the United States grow and no part belongs to two states in one year',()=>{
  const {units,rows}=JSON.parse(readFileSync(new URL('../public/usa/map.json',import.meta.url)))
  for(let year=1565;year<=2026;year++){
    const seen=rows.filter(r=>r[0]<=year&&year<=r[1]).flatMap(r=>r[3])
    assert.equal(new Set(seen).size,seen.length,String(year))
  }
  // Every part but the Philippines has an owner once Alaska and Hawaii are states.
  assert.equal(territory(rows,[1960,1960]).owner.size,units.length-1)
})
