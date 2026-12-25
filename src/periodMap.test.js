import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {active,pieces,spanOf,yearsOf} from './periodMap.js'
const root=new URL('../',import.meta.url)
const maps=(await Promise.all((await readdir(new URL('src/maps',root))).map(async file=>(await import('./maps/'+file)).default))).filter(m=>m.load)
const at=(from,to)=>Object.fromEntries(active(maps,[from,to]).map(a=>[a.map.id,a]))
test('a period shows every map that describes it',()=>{
  const found=at(100,200)
  for(const id of ['rome200','china','india','africa'])assert.ok(found[id]?.whole,id)
  assert.ok(!found.napoleon&&!found.alexander)
  assert.deepEqual(found.rome200.years,[100,200])
  assert.deepEqual(at(300,420).migrations.years,[375,420])
  // Only the last 200 years of a long view count.
  assert.ok(!at(900,1914).rome200&&at(900,1914).ww1)
  assert.deepEqual(at(-3000,1914),{})
})
test('a later map of the same area leaves only the routes of the earlier one',()=>{
  const found=at(1900,1945)
  assert.ok(found.ww2.whole)
  assert.equal(found.ww1.whole,false)
  // The world of the Cold War follows that of the Second World War.
  assert.ok(at(1900,1950).coldwar.whole)
  assert.equal(at(1900,1950).ww2.whole,false)
  assert.ok(at(1763,1783).revolution.whole)
  assert.equal(at(1770,1812).revolution.whole,false)
  assert.equal(at(1750,1815).sevenyears.whole,false)
  // A country with a longer history leaves the maps of the continent in place.
  const country={id:'country',year:0,span:[0,2025],box:[-9,49,2,61]}
  assert.ok(active([country,...maps],[1900,1945]).find(a=>a.map.id==='ww2').whole)
})
test('a polar map lies over the others and replaces none',()=>{
  const found=at(1930,2020)
  assert.ok(found.arctic.whole&&found.antarctica.whole)
  assert.ok(at(1900,1945).ww2.whole&&at(1900,1945).arctic.whole)
})
test('the great cathedrals stay on the map to the present and replace nothing',()=>{
  assert.deepEqual(at(1900,1945).gothic.years,[1900,1945])
  assert.ok(at(1900,1945).ww2.whole&&at(1950,2026).gothic.whole&&!at(1000,1100).gothic)
})
test('a map without a span or box still appears',()=>{
  const map={id:'new',year:1600}
  assert.deepEqual(spanOf(map),[1600,1699])
  assert.deepEqual(active([map,...maps],[1590,1650]).find(a=>a.map===map).years,[1600,1650])
})
test('spans, boxes and routes of the maps are valid',async()=>{
  for(const m of maps){
    const [from,to]=spanOf(m)
    assert.ok(from<=to,m.id)
    if(m.box)assert.ok(m.box.length===4&&m.box[0]<m.box[2]&&m.box[1]<m.box[3],m.id)
    if(m.routes)await stat(new URL('public/campaigns/'+m.routes+'.json',root))
  }
})
test('expeditions have years and lines without jumps',async()=>{
  assert.deepEqual(yearsOf('325–324 BCE'),[-325,-324])
  assert.deepEqual(yearsOf('c. 865–878'),[865,878])
  assert.deepEqual(yearsOf('844'),[844,844])
  const read=async file=>JSON.parse(await readFile(new URL('public/expeditions/'+file+'.json',root)))
  for(const row of await read('index-0')){
    const [from,to]=yearsOf(row.years)
    assert.ok(Math.abs(from-row.year)<=100&&to>=from,row.id)
    if(row.page===null)continue
    const {path,modes}=(await read('routes-'+row.page))[row.id]
    for(const {points} of pieces({type:'MultiLineString',coordinates:path,modes}))for(let i=2;i<points.length;i+=2)
      assert.ok(Math.abs(points[i]-points[i-2])<=180.001,row.id)
  }
})
