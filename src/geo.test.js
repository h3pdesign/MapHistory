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
