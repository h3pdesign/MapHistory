import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {geoNaturalEarth1,geoOrthographic} from 'd3-geo'
import {eventsAlong,kilometres,nearby,yearsIn} from './routeCard.js'
import {course,screenPoint} from './vectorMap.js'

const about=(name,extra)=>({names:[name,name],dates:['1800','1800'],...extra})
const flat={projection:geoNaturalEarth1().scale(1000).translate([400,300]).rotate([-10,0]).center([0,50]),globe:false,lon:10,lat:50,w:800,h:600}
const globe={projection:geoOrthographic().scale(1000).translate([400,300]).rotate([-10,-50]),globe:true,lon:10,lat:50,w:800,h:600}
test('a tap finds the routes near it, nearest first',()=>{
  const line=course([[5,50],[15,50]]),other=course([[5,50.8],[15,50.8]]),road=course([[10,45],[10,55]])
  for(const view of [flat,globe]){
    const marks=[{about:about('a'),lines:[line]},{about:about('b'),lines:[other]},{about:about('road'),lines:[road],quiet:true}]
    const [x,y]=screenPoint([10,50],view),names=(dy,reach)=>nearby(marks,view,x,y+dy,reach).map(f=>f.about.names[0])
    assert.deepEqual(names(2,20),['a'])
    assert.deepEqual(names(-5,20),['a','b'])
    // The road only counts where no named route is near.
    assert.deepEqual(names(60,20),['road'])
    assert.deepEqual(nearby(marks,view,x+60,y+60,20),[])
  }
  const twice=[1,2].map(()=>({about:about('same'),trace:[[0,0],[10,0]]}))
  assert.equal(nearby(twice,flat,5,3,9).length,1)
  assert.equal(nearby([{about:about('name'),box:[0,0,50,10]}],flat,40,5,9).length,1)
})
test('a route behind the globe is not found',()=>{
  assert.deepEqual(nearby([{about:about('far'),lines:[course([[185,-50],[195,-50]])]}],globe,400,300,20),[])
})
test('years are read from the dates of a route',()=>{
  assert.deepEqual(yearsIn('April–June 1796',[1796,1797]),[1796,1796])
  assert.deepEqual(yearsIn('6–14 July 1520',[1519,1521]),[1520,1520])
  assert.deepEqual(yearsIn('1805–06',[1805,1807]),[1805,1806])
  assert.deepEqual(yearsIn('87 BCE',[-91,-78]),[-87,-87])
  assert.deepEqual(yearsIn('218–217 BCE',[-218,-201]),[-218,-217])
  assert.deepEqual(yearsIn('from the 1st century',[1,30]),[1,30])
})
test('events beside a route come in order of time',()=>{
  const row=(year,weight,lon,lat,kind='b',area='N')=>[year,0,area,kind,weight,lon,lat]
  const near=row(1805,1,16.7,49.2),later=row(1806,2,12,50),rows=[later,near,row(1805,2,2,40),row(1700,2,12,50),row(1805,2,12,50,'d'),row(1805,2,12,50,'i','9')]
  assert.deepEqual(eventsAlong(rows,[8,50,12,50,17,49.2],[1805,1806]),[near,later])
  assert.deepEqual(eventsAlong(rows,[8,50,17,49.2],[1500,1900]),[])
  assert.equal(eventsAlong([row(1805,2,-179,50)],[170,50,185,50],[1805,1805]).length,1)
  assert.ok(Math.abs(kilometres([0,0,1,0])-111)<1)
})
test('the places of the campaign routes are named',async()=>{
  const folder=new URL('../public/campaigns/',import.meta.url)
  for(const file of await readdir(folder)){
    const {campaigns}=JSON.parse(await readFile(new URL(file,folder)))
    // A new file without its places still works, only without them on its cards.
    const stops=await readFile(new URL('../stops/'+file,folder)).then(JSON.parse,()=>null)
    if(!stops)continue
    for(const {id,routes} of campaigns){
      assert.equal(stops[id]?.length,routes.length,file+' '+id)
      assert.ok(stops[id].flat().every(name=>name&&name!=='-'))
    }
  }
})
