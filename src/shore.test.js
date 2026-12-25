import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {ashore,banks} from './shore.js'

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
test('land lies in the fine coast once, as twice would count as sea',async()=>{
  for(const [name,lon,lat] of [['Ellesmere Island',-70,82],['Baffin Island',-71,69],['Iceland',-19,65],['Greenland',-40,72]]){
    let inside=false
    for(const ring of await open(Math.floor((lon+180)/10)+'-'+Math.floor((lat+90)/10))){
      const points=[]
      for(let i=0,x=0,y=0;i<ring.length;i+=2)points.push([(x+=ring[i])/10000,(y+=ring[i+1])/10000])
      points.forEach(([x,y],i)=>{
        const [u,v]=points.at(i-1)
        if(y>lat!==v>lat&&lon<x+(lat-y)*(u-x)/(v-y))inside=!inside
      })
    }
    assert.ok(inside,name)
  }
})

test('the cuts along the edges of a tile are not part of the coast',()=>{
  // A bay in the corner of a tile: two sides are cuts, one is shore.
  assert.deepEqual(banks([10,50,12,50,11,51,10,52,10,50]),[[12,50,11,51,10,52]])
})
