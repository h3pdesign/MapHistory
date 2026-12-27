import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile,readdir,access} from 'node:fs/promises'
import {halls} from './rulersHalls.js'
import {museums} from './museums.js'

const root=new URL('../public/',import.meta.url),load=async name=>JSON.parse(await readFile(new URL('lineages/'+name+'.json',root),'utf8'))

test('every emperor and every year of the consuls has a hall in the museum',async()=>{
  const {groups}=await load('rome'),shown=halls.flatMap(hall=>hall.groups||[])
  assert.deepEqual([...shown].sort(),groups.map(group=>group.id).filter(id=>id!=='-').sort()) // '-' holds relatives who never ruled
  const spans=halls.flatMap(hall=>hall.years?[hall.years]:[])
  assert.equal(spans[0][0],-509)
  assert.equal(spans.at(-1)[1],541)
  for(const [i,[from]] of spans.entries())if(i)assert.equal(from,spans[i-1][1]+1||1)
})

test('the museum has a picture for every bust and coin it lists, and none too many',async()=>{
  const wings=await load('cut/museum')
  for(const [wing,people] of Object.entries(wings))
    assert.deepEqual((await readdir(new URL(`lineages/cut/${wing}/`,root))).sort(),Object.entries(people).filter(([,[kind]])=>kind!=='panel').map(([key])=>key+'.webp').sort(),wing)
})

test('every museum has its picture on the start page',async()=>{
  for(const {image} of museums)await access(new URL(image,root))
})
