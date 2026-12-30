import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,statSync} from 'node:fs'
import {recordings} from './recordings.js'
import {armShot,cannonOf,fit,gunShot,has,heavy,loopOf,put} from './recorded.js'
import {motorOf} from './motors.js'
import {motorLoops} from './motorSound.js'
import {dice,rate} from './soundTools.js'

test('every recording is there, small, and free for the website and the apps',()=>{
  assert.deepEqual(readdirSync(new URL('../public/sounds/',import.meta.url)).sort(),Object.keys(recordings).map(n=>n+'.mp3').sort())
  for(const [name,r] of Object.entries(recordings)){
    const size=statSync(new URL(`../public/sounds/${name}.mp3`,import.meta.url)).size
    assert.ok(size<200000,name);assert.ok(r.what&&r.from.length,name)
    for(const f of r.from){assert.match(f.licence,/^(CC0|CC BY \d\.\d|public domain)$/,name);assert.ok(f.by&&/^https:/.test(f.url),name)}
    // 64 kbit/s are 8,000 bytes a second. A loop needs a rest after its end.
    assert.ok(r.loop?r.loop+.36<size/8000:r.takes.every(([a,b])=>a<b&&b<=size/8000),name)
  }
  assert.ok(heavy.every(n=>recordings[n].mm))
})
// Noise in place of the files, which node cannot decode: a loop hums, a single sound dies away.
function fill(name){
  const r=recordings[name],roll=dice(name),d=new Float32Array(Math.ceil((r.loop?r.loop+.5:r.takes.at(-1)[1]+.1)*rate))
  if(r.loop)for(let i=0;i<d.length;i++)d[i]=.2*Math.sin(i*.05)+.1*(roll()*2-1)
  else for(const [a,b] of r.takes)for(let i=Math.ceil(a*rate);i<b*rate;i++)d[i]=(roll()*2-1)*Math.exp(-(i/rate-a)*3)
  put(name,d)
}
test('recorded sounds join, stay within bounds and follow the calibre',()=>{
  assert.equal(gunShot(105,1),undefined);assert.equal(loopOf('tracks','x'),undefined)
  Object.keys(recordings).forEach(fill)
  for(const [name,r] of Object.entries(recordings))if(r.loop){
    const d=loopOf(name,'x',1.1);assert.ok(Math.abs(d.length-r.loop*rate/1.1)<2&&d.every(Number.isFinite),name)
    assert.ok(Math.abs(d[0]-d.at(-1))<.9,name)
  }
  assert.equal(fit(loopOf('timber','x'),12345).length,12345)
  const over=d=>{let sum=0,part=0,i=0;for(const v of d)sum+=v*v;while(part<sum*.9)part+=d[i++]**2;return i/rate}
  const [small,large]=[37,155].map(mm=>gunShot(mm,1)),long=cannonOf(32,1),short=cannonOf(32,1,{short:true})
  for(const d of [small,large,long,short,armShot('flint',rate,1,.05)])assert.ok(d.every(v=>Math.abs(v)<=.951)&&d.some(v=>Math.abs(v)>.2))
  assert.ok(over(large)>over(small)*1.4&&over(long)>over(short)*1.4)
  for(const id of ['sherman','air-p51','rail-bigboy'])for(const {data} of motorLoops(motorOf(id),id))assert.ok(data.every(Number.isFinite),id)
  assert.ok(has('bell'))
})
