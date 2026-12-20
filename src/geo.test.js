import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { readDEM, geoTIFF, dimensions, distance } from './geo.js'
import { features, asKML } from './export.js'
import { hitGrid, makeTerrain } from './terrain.js'

test('Aarhus Point grid and exported Area grid have identical bounds and values', async () => {
  const file=await readFile(new URL('../public/aarhus.tif', import.meta.url))
  const d=await readDEM(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength))
  assert.deepEqual(d.bounds,[10.015,56.082,10.343,56.221])
  assert.ok(d.width>20000 && d.width<21000 && d.depth>15000 && d.depth<16000)
  const exported=await readDEM(geoTIFF(d.values,d.nx,d.ny,d.bounds))
  assert.deepEqual(exported.values,d.values)
  assert.deepEqual(exported.bounds,d.bounds)
})

test('retain missing cells and reject invalid bounds', async () => {
  const data = Float32Array.of(0,NaN,40,-2)
  const d=await readDEM(geoTIFF(data,2,2,[10,56,11,57]))
  assert.deepEqual(d.values,data)
  assert.equal(d.min,-2)
  assert.throws(()=>dimensions([11,56,10,57]))
})

test('GIS exports use lon/lat and escape markup in KML', () => {
  const pins=[{coord:[10.2,56.15],z:5,name:'A & B <1>'}]
  const fc=features({name:'Test',bounds:[10,56,11,57]},pins,[{coord:[0,0]},{coord:[0,1]}])
  assert.equal(fc.features[2].properties.distance_m,distance([0,0],[0,1]))
  assert.equal(Math.round(fc.features[2].properties.distance_m),111195)
  assert.match(asKML(fc),/A &amp; B &lt;1&gt;/)
  assert.match(asKML(fc),/<Point><coordinates>10.2,56.15</)
})

test('terrain picking matches Three.js triangle intersections at multiple angles',()=>{
  const d={width:64,depth:40,nx:19,ny:20,min:-1,max:4,values:Float32Array.from({length:380},(_,i)=>Math.sin(i/11)+Math.cos(i/17)+1)}
  const t=makeTerrain(d)
  for(const flat of [false,true]){
    t.update({gain:3,flat,shade:true,opacity:.8})
    t.mesh.updateMatrixWorld()
    for(let i=0;i<80;i++){
      const origin=new T.Vector3(70*Math.cos(i),90,65*Math.sin(i))
      const target=new T.Vector3((i%13-6)*6,3,(i%11-5)*5)
      const ray=new T.Raycaster(origin,target.sub(origin).normalize())
      const reference=ray.intersectObject(t.mesh)[0]
      const result=hitGrid(t.mesh,d,ray.ray)
      assert.equal(!!result,!!reference)
      if(result) assert.ok(Math.hypot(result[0]-reference.uv.x,result[1]+reference.uv.y-1)<1e-5)
    }
  }
})

test('Cook and Forster journeys preserve station order, endpoints and date-line splits',async()=>{
  const {features}=JSON.parse(await readFile(new URL('../public/forster.geojson',import.meta.url)))
  assert.equal(new Set(features.map(f=>f.properties.id)).size,features.length)
  for(const id of ['endeavour','resolution','discovery','rhein','russland','leben']){
    const trip=features.filter(f=>f.properties.journey_id===id)
    const stops=trip.filter(f=>f.geometry.type==='Point')
    assert.ok(stops.length)
    stops.forEach(({properties,geometry},i)=>{
      assert.equal(properties.sequence,i+1)
      assert.ok(properties.description?.trim(),properties.name+' needs a station entry')
      assert.match(properties.date,/^\d{4}(-\d{2}){0,2}$/)
      const [x,y]=geometry.coordinates
      assert.ok(Math.abs(x)<=180 && Math.abs(y)<=90)
    })
    if(id==='leben')continue
    const parts=trip.find(f=>f.geometry.type==='MultiLineString').geometry.coordinates
    assert.deepEqual(parts[0][0],stops[0].geometry.coordinates)
    assert.deepEqual(parts.at(-1).at(-1),stops.at(-1).geometry.coordinates)
    const years={endeavour:['1768','1771'],resolution:['1772','1775'],discovery:['1776','1780']}[id]
    if(years){
      assert.ok(parts.length>1)
      assert.deepEqual([stops[0],stops.at(-1)].map(f=>f.properties.date.slice(0,4)),years)
      // A month-only date can follow a dated visit in the same month.
      stops.slice(1).forEach(({properties:{date}},i)=>{
        const prev=stops[i].properties.date
        const precision=Math.min(prev.length,date.length)
        assert.ok(date.slice(0,precision)>=prev.slice(0,precision))
      })
    }
    parts.forEach((part,index)=>{
      if(index){
        const [x,y]=parts[index-1].at(-1)
        assert.equal(Math.abs(x),180)
        assert.deepEqual(part[0],[-x,y])
      }
      for(let i=1;i<part.length;i++)assert.ok(Math.abs(part[i][0]-part[i-1][0])<=180)
    })
  }
})
