import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {readDEM,readDetail} from './geo.js'
import {pyramid,fromGrid} from './relief.js'
import {studyRegions} from './regions.js'

const load=async name=>{
  const file=await readFile(new URL('../public/research/'+name+'.tif',import.meta.url))
  return file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)
}

for(const id of Object.keys(studyRegions))test(`the detailed terrain of ${id} matches its overview grid`,async()=>{
  const [small,fine]=await Promise.all([load(id).then(readDEM),load(id+'-detail').then(readDetail)])
  assert.ok(fine.nx>1.6*small.nx&&Math.max(fine.nx,fine.ny)<=4096)
  assert.ok(Math.abs(fine.nx/fine.ny/(small.width/small.depth)-1)<.01)
  assert.ok(fine.water.some(v=>v===255))
  let sum=0,n=0
  for(let j=5;j<small.ny-5;j+=9)for(let i=5;i<small.nx-5;i+=9){
    const x=Math.floor((i+.5)/small.nx*fine.nx),y=Math.floor((j+.5)/small.ny*fine.ny)
    sum+=Math.abs(fine.values[y*fine.nx+x]*fine.unit-small.values[j*small.nx+i]);n++
  }
  assert.ok(sum/n<(small.max-small.min)*.03,`mean difference ${sum/n} m`)
})

test('coarser levels average the known cells and keep gaps',()=>{
  const {values,unit,water}=fromGrid({values:Float32Array.from({length:256},(_,i)=>i%16<4?NaN:i%16<8?0:32),nx:16,ny:16,min:0,max:32},true)
  const {levels}=pyramid({values,nx:16,ny:16,unit})
  assert.deepEqual(levels.map(l=>l.width),[16,8])
  assert.deepEqual([...levels[1].data.slice(0,8)].map(v=>v===-32768?null:Math.round(v*unit)),[null,null,0,0,32,32,32,32])
  assert.deepEqual([...water.slice(0,16)],[0,0,0,0,255,255,255,255,0,0,0,0,0,0,0,0])
})
