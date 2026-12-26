import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {choosePieces} from './music.js'
import {battles} from './battles/index.js'
import pieces from './pieces.json' with {type:'json'}

const root=new URL('../',import.meta.url)
const first=(area,...years)=>choosePieces({area,years})[0].id

test('every piece has a sound file, both languages and valid years',async()=>{
  const files=new Set(await readdir(new URL('public/music/',root)))
  for(const {id,file,name,about,span} of pieces){
    if(file)await stat(new URL('public/'+file,root))
    else assert.ok(files.delete(id+'.mp3'),id)
    assert.ok(name.length===2&&about.length===2&&[...name,...about].every(Boolean),id)
    assert.ok(span[0]<span[1],id)
  }
  assert.deepEqual([...files],[],'files without an entry')
})
test('regions outside Europe always have music of their own',async()=>{
  const names=await readdir(new URL('src/maps/',root))
  const found=new Map()
  for(const name of names){
    const text=await readFile(new URL('src/maps/'+name,root),'utf8')
    const id=text.match(/area:\{id:'(.)'/)?.[1],span=text.match(/span:\[(-?\d+),(-?\d+)\]/)
    if(id&&span)found.set(id,span.slice(1).map(Number))
  }
  for(const id of 'ECSYZIJFKL3as'){
    const [from,to]=found.get(id)
    for(let i=0;i<=10;i++){
      const year=Math.round(from+(to-from)*i/10)
      assert.ok(choosePieces({area:id,years:[year,year]}).every(p=>p.areas.includes(id)),id+' '+year)
    }
  }
})
test('the music follows the period',()=>{
  assert.equal(first('R',-91,374),'rome')
  assert.equal(first('E',-3000,-30),'egypt')
  assert.equal(first('A',-440,-430),'greece')
  assert.equal(first('A',1916,1916),'ww1')
  assert.equal(first('2',1939,1945),'ww2')
  assert.equal(first('X',1861,1865),'civilwar')
  assert.equal(first('V',793,1066),'vikings')
  assert.equal(first('x',1768,1790),'grenadiers')
  assert.equal(choosePieces({area:'w',years:[1815,1815],first:'grenadiers'})[0].id,'grenadiers')
  assert.equal(first('m',-4000,-1700),'stone')
  for(let year=-12000;year<=2026;year+=50)assert.ok(choosePieces({area:'A',years:[year,year]}).length,year)
})
test('every sea battle has music of its time and of those who fight',()=>{
  const play=id=>{
    const {year,sides}=battles.find(b=>b.id===id)
    return choosePieces({area:'n',years:[year,year],sides:sides[0]}).map(p=>p.id)
  }
  for(const {id,sea} of battles)if(sea)assert.ok(play(id).length>1,id)
  assert.ok(play('salamis').includes('triremes'))
  assert.deepEqual(play('myeongnyang').sort(),['strait','turtleships'])
  assert.ok(play('kogebay').includes('kongchristian')&&!play('kogebay').includes('heartofoak'))
  assert.ok(play('quiberon').includes('heartofoak'))
  assert.equal(play('tsushima')[0],'japanesenavy')
  assert.ok(!play('midway').includes('japanesenavy'))
  // Every name must occur among the battles, or its pieces would never play there.
  for(const {id,nations} of pieces)for(const name of nations||[])assert.ok(battles.some(b=>b.sea&&b.sides[0].includes(name)),id+' '+name)
})
