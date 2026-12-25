import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {decadeOf,first,last,noteOf,polar,unpack} from './ice.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file,import.meta.url)))
test('the sea ice of both poles has every decade in March and September',async()=>{
  for(const [pole,sign] of [['north',1],['south',-1]]){
    const {land,decades}=unpack(await read('ice/'+pole+'.json'))
    assert.ok(land.length>5)
    for(let year=first;year<=last;year+=10)for(const month of [3,9]){
      const {fill,edge}=decades[year][month]
      assert.ok(fill.length&&edge.length,pole+year)
      for(const {points} of [...fill,...edge])for(let i=0;i<points.length;i+=2)assert.ok(points[i+1]*sign>40&&Math.abs(points[i+1])<=90&&Math.abs(points[i])<=180)
    }
  }
})
test('the ice follows the last visible year, and older years borrow the first decade',()=>{
  assert.equal(decadeOf([1600,1845]),1870)
  assert.equal(decadeOf([1885,1896]),1890)
  assert.equal(decadeOf([1550,2026]),2020)
  assert.match(noteOf([1845,1848]),/before 1870/)
  assert.match(noteOf([1910,1912]),/In the south it is an estimate/)
  assert.doesNotMatch(noteOf([2000,2026]),/estimate for|In the south/)
})
test('themes that reach far north or south have the switch',async()=>{
  const found=[]
  for(const file of await readdir(new URL('./maps/',import.meta.url))){
    const map=(await import('./maps/'+file)).default
    if(polar(map))found.push(map.id)
  }
  for(const id of ['arctic','antarctica','canada','natives','empire','colonies','russia','coldwar','ww2'])assert.ok(found.includes(id),id)
  assert.ok(!found.includes('greece')&&!found.includes('medieval'))
})
