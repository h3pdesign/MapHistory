import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const read=async id=>JSON.parse(await readFile(new URL('../public/history/'+id+'.json',import.meta.url)))
test('every history marker has dated bilingual detail and a public reference',async()=>{
  const {pages,count,size}=await read('manifest')
  let last=-Infinity,total=0
  for(const [i,[start,end,areas]] of pages.entries()){
    const index=await read('index-'+i),notes=await read('notes-'+i)
    assert.equal(index.length,notes.length)
    assert.ok(index.length<=size)
    assert.equal(index[0][0],start)
    assert.equal(index.at(-1)[0],end)
    for(const [j,row] of index.entries()){
      const [year,,tags,,,x,y,...labels]=row
      assert.ok(year!==0&&year>=last)
      assert.ok([...tags].every(t=>areas.includes(t)))
      assert.ok(Math.abs(x)<=180&&Math.abs(y)<=90)
      assert.ok(labels.every(Boolean)&&notes[j][0]&&notes[j][1])
      assert.equal(new URL(notes[j][2]).protocol,'https:')
      last=year
      total++
    }
  }
  assert.equal(total,count)
})
