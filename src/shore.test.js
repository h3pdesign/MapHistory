import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {ashore} from './shore.js'

const folder=new URL('../public/shore/',import.meta.url),open=async name=>JSON.parse(await readFile(new URL(name+'.json',folder)))
test('the index of the fine coast names every tile, and rings stay within their tile',async()=>{
  const index=await open('index')
  assert.equal((await readdir(folder)).length,index.length+1)
  for(const [column,row] of index)for(const ring of await open(column+'-'+row)){
    assert.ok(ring.length%2===0&&ring.length>=8)
    let x=0,y=0
    for(let i=0;i<ring.length;i+=2){
      x+=ring[i];y+=ring[i+1]
      const lon=x/10000+180-column*10,lat=y/10000+90-row*10
      assert.ok(lon>=0-1e-6&&lon<=10+1e-6&&lat>=0-1e-6&&lat<=10+1e-6,column+'-'+row)
    }
  }
})
test('rings beyond the tiles keep the coast of their own map',()=>{
  const known=new Set(['10-12'])
  assert.ok(ashore({centre:[-76,37]},known))
  assert.ok(!ashore({centre:[-86,37]},known))
  assert.ok(!ashore({centre:[-76,37]},undefined))
})
