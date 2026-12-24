import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
const root=new URL('../',import.meta.url)
const maps=await Promise.all((await readdir(new URL('src/maps',root))).map(async file=>[file,(await import('./maps/'+file)).default]))
test('drawn maps are complete and do not clash',async()=>{
  assert.ok(maps.length>=2)
  for(const [file,m] of maps){
    assert.equal(file,m.id+'.js')
    assert.ok(Number.isFinite(m.year)&&(m.area||m.load),file)
    if(m.load){
      assert.ok(['ancient','medieval','modern'].includes(m.group),file)
      assert.ok(m.label.length===2&&m.label.every(Boolean)&&m.author&&m.credit,file)
      assert.equal(new URL(m.source).protocol,'https:')
      assert.equal(typeof m.load,'function')
      assert.ok((await stat(new URL('public/'+m.id+'.webp',root))).size<4e5,file+' preview')
    }
    if(m.area)assert.ok(/^[A-Za-z0-9à-öø-ÿ]$/.test(m.area.id)&&m.area.name.length===2&&m.area.view.length===3,file)
    for(const box of m.closeUps||[])assert.ok(box.length===5&&box[0]<box[2]&&box[1]<box[3],file)
  }
  const areas=maps.flatMap(([,m])=>m.area?[m.area.id]:[]).concat('M','U','A')
  assert.equal(new Set(areas).size,areas.length)
})
test('data of drawn maps stays small enough to load on demand',async()=>{
  for(const folder of await readdir(new URL('public',root),{withFileTypes:true})){
    if(!folder.isDirectory())continue
    const place=new URL('public/'+folder.name+'/',root),files=await readdir(place)
    if(!files.includes('map.json'))continue
    for(const file of files.filter(f=>f.endsWith('.json'))){
      const size=gzipSync(await readFile(new URL(file,place))).length/1024
      assert.ok(size<(file==='map.json'?250:900),folder.name+'/'+file+' '+Math.round(size)+' KB')
    }
  }
})
