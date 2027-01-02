import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {smooth} from './curve.js'
import {reached,trackOf,voyageOf} from './voyages.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const placesOf=numbers=>{let x=0,y=0;return numbers.map((n,i)=>(i%2?y+=n:x+=n)/1000)}
test('a ship waits, passes places without a time and stops at its last place',()=>{
  const raw=[0,0,2,0,2,0,4,0,6,0],track=trackOf(raw,[0,0,1,0,2,0,3,0,4,0,5,0,6,0],[[0,0],[1,10],[2,30],[4,50]])
  assert.equal(reached(track,-1),null)
  assert.deepEqual([0,5,10,20,30,40,45,50,99].map(m=>reached(track,m)),[0,1,2,2,2,4,5,6,6])
})
test('every played campaign has moments in order and ships that sail at a possible speed',async()=>{
  for(const file of await readdir(new URL('../public/days/',import.meta.url))){
    const stem=file.replace('.json',''),{campaigns}=await read('campaigns/'+stem)
    for(const [id,{routes,moments}] of Object.entries(await read('days/'+stem))){
      const campaign=campaigns.find(c=>c.id===id)
      assert.deepEqual(campaign.days,[stem,id])
      moments.forEach((m,i)=>assert.ok(m.slice(1,5).every(Boolean)&&(!i||m[0]>=moments[i-1][0]),id))
      for(const [n,[times]] of Object.entries(routes)){
        const [,kind,,name]=campaign.routes[n],raw=placesOf(campaign.routes[n].at(-1)),{keys}=trackOf(raw,smooth(raw),times)
        keys.slice(1).forEach(([m,way],i)=>{
          const [before,from]=keys[i],hours=(m-before)/60,miles=(way-from)*60
          assert.ok(miles<=(kind==='l'?400:33)*hours+1,`${name}: ${miles.toFixed()} nautical miles in ${hours.toFixed(1)} hours`)
        })
      }
    }
  }
})
test('events of the Bismarck, the Titanic and the march across the Belts offer to play their voyages',async()=>{
  const {pages}=await read('history/manifest'),rows=(await Promise.all(pages.map((_,i)=>read('history/index-'+i)))).flat()
  const found=rows.filter(voyageOf)
  for(const [id,count] of [['bismarck',8],['titanic',4],['ice1658',2],['armadafleet',1],['fleets1778',10],['nilefleet',2],['trafalgarfleets',3],['tsushimafleets',1],['speefleets',6],['lepantofleets',2],['jutlandfleets',1],['convoys1940',6],['carriers1941',5]]){
    const own=found.filter(row=>voyageOf(row).id===id)
    assert.equal(own.length,count)
    assert.ok(own.every(row=>row[2].includes(voyageOf(row).area)))
  }
})
