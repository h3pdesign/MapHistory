import {sectionOf} from './links.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {battleOf,battles} from './battles/index.js'

for(const entry of battles){
  test(entry.id+' has consistent battle data',async()=>{
    const {default:b}=await import(`./battles/${entry.id}.js`)
    assert.equal(b.id,entry.id)
    assert.equal(sectionOf('#'+entry.id),'battles','direct link')
    assert.equal(sectionOf('#'+entry.id+'-3d'),'battles','direct 3D link')
    for(const file of [b.plan.image,`./battles/${b.id}-thumb.webp`])assert.ok(existsSync('public/'+file),file)
    for(const key of ['name','date','place','sides','outcome'])assert.ok(entry[key].length===2&&entry[key].every(Boolean),key)
    const inside=(x,y)=>x>=0&&x<=1200&&y>=0&&y<=b.plan.height
    const names=b.units.map(u=>u[2])
    assert.equal(new Set(names).size,names.length)
    if(b.grid){
      assert.equal(statSync('public/'+b.grid.file).size,2*b.grid.nx*b.grid.ny)
      for(const [en,de] of Object.entries(b.de))assert.ok(en&&de&&en!=='undefined',en)
      for(const [,,,path,,until] of b.units){
        path.forEach(([t,x,y],i)=>assert.ok(inside(x,y)&&t<b.phases.length&&(!i||t>path[i-1][0])))
        assert.ok(until<b.phases.length)
      }
    }
    for(const [from,to,x,y,sector] of b.clashes){
      assert.ok(from<to&&inside(x,y),sector)
      assert.ok(b.sectors[sector].every(name=>names.includes(name)),sector)
    }
    for(const [from,to,unit,target] of b.barrages){
      assert.ok(from<to&&inside(...target)&&unit[3][0][0]<=from&&to<=(unit[5]??13)+.001,unit[2])
    }
  })
}

test('links lead to their section',()=>{
  for(const [hash,id] of [['','start'],['#history?area=G','history'],['#forster-map','expeditions'],['#maps?region=rugen','maps'],['#research?region=aarhus','research'],['#unknown',null]])assert.equal(sectionOf(hash),id)
})

test('every battle is tied to its event in History of the World',()=>{
  const folder=new URL('../public/history/',import.meta.url),{pages}=JSON.parse(readFileSync(new URL('manifest.json',folder)))
  const rows=pages.flatMap((_,i)=>JSON.parse(readFileSync(new URL(`index-${i}.json`,folder))))
  const linked=new Set(rows.map(battleOf).filter(Boolean).map(b=>b.id))
  assert.deepEqual([...linked].sort(),battles.map(b=>b.id).sort())
})
