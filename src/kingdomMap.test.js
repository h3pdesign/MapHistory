import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {area} from './cover.js'
import {division,territory} from './kingdomMap.js'
import {crowded,shape} from './vectorMap.js'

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
  assert.equal(held(1900).now,'AE BH DK FO GL IS KO SC SJ ST')
  assert.equal(held(1950).now,'AE BH DK FO GL KO NS RE')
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
const german=JSON.parse(readFileSync(new URL('../public/germany/map.json',import.meta.url)))
test('the map of German history leads over the Empire from 962 to 1805',()=>{
  const {covers}=german
  assert.equal(covers[0][0],962)
  assert.equal(covers.at(-1)[1],1805)
  covers.slice(1).forEach((c,i)=>assert.equal(c[0],covers[i][1]+1))
  for(const [first,,rings] of covers){
    const {has}=area(rings.map(r=>shape(r,1000)))
    for(const points of [[11.6,48.1],[8.7,50.1],[11.6,52.1]])assert.ok(has({points}),first+' '+points)
    for(const points of [[2.3,48.9],[22.6,51.2],[12.6,55.7]])assert.ok(!has({points}),first+' '+points)
  }
})
test('up close the Empire has a finer border over the same years',()=>{
  const {covers}=JSON.parse(readFileSync(new URL('../public/germany/detail.json',import.meta.url))),sheets=german.sheets.map(s=>s[0])
  for(const [first] of german.covers){
    const rings=sheets.includes(first)?JSON.parse(readFileSync(new URL(`../public/germany/${first}-detail.json`,import.meta.url))).cover:covers.find(c=>c[0]===first)[2]
    const {has}=area(rings.map(r=>shape(r,10000)))
    // Munich and from 1157 Kiel belong to it, Schleswig and Reims do not.
    assert.ok(has({points:[11.6,48.1]}),String(first))
    if(first>=1157)assert.ok(has({points:[10.1,54.28]}),String(first))
    for(const points of [[9.55,54.52],[4.03,49.25]])assert.ok(!has({points}),first+' '+points)
  }
})
test('towns of other maps wait within a leading map until one zooms in',()=>{
  const cover={has:()=>true},great={rank:0},small={rank:1}
  assert.ok(crowded({cover},{rank:3},100)&&!crowded({cover},{rank:3},130))
  assert.ok(crowded({cover},great,30)&&crowded({cover},small,60))
  assert.ok(!crowded({cover},great,60)&&!crowded({cover},small,90))
  assert.ok(!crowded({cover:{has:()=>false}},small,10)&&!crowded({},small,10))
})
test('each land of the Empire has one name, and the Imperial Circles wait until 1512',()=>{
  for(let year=962;year<=1805;year++){
    const names=german.rows.filter(r=>r[0]<=year&&year<=r[1]&&r[5]).map(r=>r[5])
    assert.equal(new Set(names).size,names.length,String(year))
    assert.equal(names.some(n=>/Kreis/.test(n)),year>=1512,String(year))
    if(year>=1157&&year<1701)assert.ok(names.includes('Brandenburg'),String(year))
  }
})
test('the border of the Swiss Confederation leaves out the lands around it',()=>{
  const {units,rows,thin}=JSON.parse(readFileSync(new URL('../public/switzerland/map.json',import.meta.url)))
  const {owner}=territory(rows,[1400,1400]),around=[...owner.keys()].filter(i=>thin.includes(owner.get(i)[2])),inside=[...owner.keys()].filter(i=>!around.includes(i))
  assert.ok(around.length&&inside.length&&units.length)
  assert.equal(division(owner,inside[0],around[0],thin),2)
  assert.equal(division(owner,-1,around[0],thin),1)
  assert.equal(division(owner,-1,inside[0],thin),2)
})
