import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {geoOrthographic} from 'd3-geo'
import {begin,course,shape} from './vectorMap.js'
import {instead} from './islands.js'

const coast=async id=>JSON.parse(await readFile(new URL(`../public/islands/${id}.json`,import.meta.url))).map(r=>shape(r,10000))
test('Rough outlines of Iceland give way to its coast, parts of it do not',async()=>{
  const rings=await coast('iceland'),[main]=rings
  const thin=(item,step)=>course(Array.from({length:Math.floor(item.points.length/2/step)},(_,i)=>[item.points[i*step*2],item.points[i*step*2+1]]))
  assert.equal(instead(thin(main,40),rings),rings)
  const west=course([[-24.5,63.4],[-19,63.4],[-19,66.5],[-24.5,66.5]]),belt=course([[-24.5,63.4],[-13.5,63.4],[-13.5,66.5],[-24.5,66.5],[-24.5,66.3],[-14,66.3],[-14,63.6],[-24.5,63.6]])
  assert.equal(instead(west,rings),null)
  assert.equal(instead(belt,rings),null)
  assert.deepEqual(instead(thin(rings[1],3),rings),[])
})
test('Parts of a long outline beyond the view are left out without changing the picture',async()=>{
  const [main]=await coast('greenland'),view={projection:geoOrthographic().scale(9000).translate([500,300]).rotate([51,-64]),globe:true,lon:-51,lat:64,w:1000,h:600}
  const parts=[],step=96
  for(let i=0;i<main.points.length;i+=step*2)parts.push(course(Array.from({length:Math.min(step,(main.points.length-i)/2)},(_,k)=>[main.points[i+k*2],main.points[i+k*2+1]])))
  const drawn=item=>{
    const points=[],ctx={moveTo:(x,y)=>points.push([x,y]),lineTo:(x,y)=>points.push([x,y])}
    begin(ctx,view).ring(item)
    return points.filter(([x,y])=>x>0&&x<1000&&y>0&&y<600).map(p=>p.map(Math.round).join())
  }
  const whole=drawn(main)
  assert.ok(whole.length>500)
  assert.deepEqual(drawn({...main,parts,step}),whole)
})
