import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {booksLeft,length,marks,ownTime} from './historianYears.js'
import {kinship} from './lineageData.js'

const read=async name=>JSON.parse(await readFile(new URL(`../public/${name}.json`,import.meta.url),'utf8'))

test('years leave out the year zero, and the share of a lifetime keeps to 0 to 1',()=>{
  assert.equal(length(-1,1),1)
  assert.equal(length(-680,-479),201)
  assert.equal(ownTime([-58,-48],-100,-44),1)
  assert.equal(ownTime([-3100,-343],-300,-240),0)
  assert.equal(booksLeft([[1,10],[21,45]]),35)
  assert.deepEqual(marks(-250,120),[-200,-100,1,100])
})

test('every historian has a name of the time, a map of the homes and as many books as there are',async()=>{
  const {people}=await read('historians/map'),lives=await read('historians/lives')
  for(const [key,,,,,,,,,,homes,{native,works}] of people){
    assert.ok(native,key)
    assert.equal(lives[key]?.[1].length,homes.length,key+': run python3 scripts/historians.py')
    for(const [title,,,,,books] of works)if(books)assert.ok(booksLeft(books[1])<=books[0],key+' '+title)
  }
})

test('kinship of the shoguns to those before and after them',async()=>{
  const people=new Map((await read('lineages/shoguns')).people.map(p=>[p.key,p])),kin=(p,q)=>kinship(people,people.get(p),people.get(q))?.[0]
  assert.equal(kin('ieyasu','hidetada'),'son')
  assert.equal(kin('hidetada','ieyasu'),'father')
  assert.equal(kin('yoriie','sanetomo'),'brother')
  assert.equal(kin('ietsuna','tsunayoshi'),'brother, whom he adopted')
  assert.equal(kin('yoshitane','yoshihisa'),'cousin')
  assert.equal(kin('iemochi','iesada'),'adoptive father')
  assert.equal(kin('ieyasu','yoshiaki'),undefined)
})
