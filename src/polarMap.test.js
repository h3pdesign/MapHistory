import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {groups} from './polarMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/'+file,import.meta.url)))
test('the groups of polar expeditions name journeys of the archive in their years',async()=>{
  const {pages}=await read('expeditions/manifest.json')
  const rows=new Map((await Promise.all(Array.from({length:pages},(_,i)=>read(`expeditions/index-${i}.json`)))).flat().map(row=>[row.id,row]))
  for(const [en,,first,last,ids] of Object.values(groups).flat())for(const id of ids.split(' ')){
    assert.ok(rows.has(id),en+' '+id)
    assert.ok(rows.get(id).year>=first&&rows.get(id).year<=last,id)
  }
})
test('sea ice stays inside its hemisphere',async()=>{
  for(const [file,north] of [['arctic',true],['antarctica',false]]){
    const {ice,unit=100}=await read(file+'/map.json')
    for(const [fill] of Object.values(ice))for(const ring of fill){
      let lat=0
      for(let i=1;i<ring.length;i+=2){lat+=ring[i];assert.ok(north?lat>=40*unit&&lat<=90*unit:lat<=-40*unit&&lat>=-90*unit)}
    }
  }
})
