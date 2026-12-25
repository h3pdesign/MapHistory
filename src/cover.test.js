import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {area,share} from './cover.js'
import {shape} from './vectorMap.js'
const root=new URL('../',import.meta.url)
const maps=(await Promise.all((await readdir(new URL('src/maps',root))).map(async file=>(await import('./maps/'+file)).default))).filter(m=>m.load)
const theme=id=>maps.find(m=>m.id===id),square=(w,s,e,n)=>area([shape([w,s,e-w,0,0,n-s,w-e,0],1)])
const layer=(id,cover,more={})=>[{cover:()=>cover,...more},{years:[1360,1374],theme:theme(id)}]
const at=(lon,lat)=>({points:[lon,lat]})
test('of two maps that lead in a place, the smaller or shorter one draws it',()=>{
  const list=[layer('medieval'),layer('gallia',square(0,44,6,50)),layer('hundred',square(0,46,4,50))]
  share(list,1374,20)
  const [medieval,gallia,hundred]=list.map(([,view])=>view.cover)
  assert.ok(medieval.has(at(2,45))&&medieval.has(at(2,48))&&!medieval.has(at(20,60)))
  assert.ok(gallia.has(at(2,48))&&!gallia.has(at(2,45)))
  assert.ok(!hundred.has(at(2,48)))
})
test('German history leads within the Empire',()=>{
  const list=[layer('germany',square(5,46,18,55)),layer('hundred',square(0,46,6,50))]
  share(list,1374,20)
  assert.ok(list[1][1].cover.has(at(5.5,49))&&!list[0][1].cover.has(at(5.5,49)))
})
test('neighbours are drawn by the map of the continent, others keep only what it leaves out',()=>{
  const own={...square(26,40,30,42),plain:true},list=[layer('medieval'),layer('byzantium',own,{neighbours:true}),layer('mongols',square(30,45,90,55),{neighbours:true})]
  share(list,1374,20)
  const [medieval,byzantium,mongols]=list.map(([,view])=>view.cover)
  // Hungary belongs to the medieval map, the Levant to that of Byzantium, India to that of the Mongols.
  assert.ok(byzantium.hides(at(20,47))&&mongols.hides(at(20,47))&&!medieval.has(at(20,47)))
  assert.ok(!byzantium.hides(at(36,31))&&mongols.hides(at(36,31)))
  assert.ok(!mongols.hides(at(78,25)))
  // Where a map leads with its neighbours too, they stay.
  assert.ok(!byzantium.hides(at(28,41))&&medieval.has(at(28,41)))
})
test('the Roman map leads in its lands, but not after its time',()=>{
  const list=()=>[layer('rome200',square(-10,30,40,52)),layer('gallia',square(0,44,6,50)),layer('britain',square(-8,50,2,60))]
  const roman=list()
  share(roman,120,20)
  assert.ok(roman[1][1].cover.has(at(2,48))&&!roman[0][1].cover.has(at(2,48)))
  assert.ok(roman[2][1].cover.has(at(0,51))&&!roman[2][1].cover.has(at(-3,57)))
  const later=list()
  share(later,500,20)
  assert.ok(later[0][1].cover.has(at(2,48))&&!later[1][1].cover.has(at(2,48)))
})
test('a map whose time is over leads after the others',()=>{
  const list=[layer('hundred',square(0,46,4,50)),layer('gallia',square(0,44,6,50))]
  share(list,1465,20)
  assert.ok(list[0][1].cover.has(at(2,48))&&!list[1][1].cover.has(at(2,48)))
})
test('the medieval and Renaissance maps have borders for each of their stages',async()=>{
  const read=async file=>JSON.parse(await readFile(new URL('public/'+file+'.json',root)))
  for(const [folder,own] of [['medieval',1400],['renaissance',1494]]){
    const {stages}=await read(folder+'/map')
    assert.ok(stages.includes(own))
    for(const year of stages.filter(y=>y!==own)){
      const [map,detail]=[await read(folder+'/'+year),await read(folder+'/'+year+'-detail')]
      assert.ok(map.realms.length>40&&map.borders.length>40,folder+year)
      assert.equal(map.realms.length,detail.realms.length)
    }
  }
})
