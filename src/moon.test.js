import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,access} from 'node:fs/promises'
import {Box3,Vector3} from 'three'
import {flight,kindOf,moonPlace,onMoon} from './moon/flight.js'
import {groundTrack} from './moon/track.js'
import {launchPad,release} from './moon/pads.js'
import {between,surroundings} from './moon/base.js'
import {layers} from './moon/scene.js'
import {sunPlace} from './moon/sunlight.js'
import {metresOf,models,rocketHeight,rover,standing} from './moon/craft.js'
import {flightsOf,onDisc} from './skyMoon.js'
const file=name=>new URL('../public/moon/'+name,import.meta.url),{missions,pads}=JSON.parse(await readFile(file('missions.json')))

test('every flight has its texts, launch site, models and pictures',async()=>{
  assert.equal(new Set(missions.map(m=>m.id)).size,missions.length)
  for(const m of missions){
    assert.ok([m.n,m.t,m.p].every(pair=>pair.length===2&&pair.every(Boolean))&&pads[m.pad]&&m.src[1].startsWith('https://'),m.id)
    assert.ok(models.rockets.includes(m.rocket)&&models.craft.includes(m.craft),m.id)
    if(m.at)await Promise.all(layers(m).flatMap(([name])=>['.webp','.bin'].map(end=>access(file('sites/'+name+end)))))
    if(m.pic)await access(file('photos/'+m.id+'.webp'))
  }
})
test('every landing place has a craft that stands on the ground, and every launch site its pad and pictures',async()=>{
  for(const m of missions.filter(m=>m.at)){
    const box=new Box3().setFromObject(standing(m)),size=box.getSize(new Vector3())
    assert.ok(box.min.y>-.2&&box.min.y<.08&&size.y>.1&&metresOf(m.craft)>=1.5,m.id+' '+box.min.y)
  }
  const starts=new Set(await readdir(file('starts')))
  for(const id of Object.keys(pads)){
    const cape=/^s?lc/.test(id),region=cape?'cape':id==='proton'?'tyuratam':id
    for(const name of [id,...['wide','mid','far'].map(k=>region+'-'+k),...cape?[id+'-close']:[]])for(const end of ['.webp','-kind.webp'])assert.ok(starts.has(name+end),name+end)
    if(['xichang','tanegashima'].includes(id))for(const name of [id,id+'-wide'])assert.equal((await readFile(file('starts/'+name+'.bin'))).length,129*129*2)
  }
  for(const [name,site] of new Map(missions.map(m=>[m.rocket+m.pad,[m.rocket,m.pad]])).values()){
    const pad=launchPad(name,site),{deep,top,hole}=pad.userData,parts=pad.children.length
    // Above the ground, or over a pit in it
    assert.ok((hole?deep<0&&hole.half>20:deep>0&&top>0)&&top<=deep&&rocketHeight(name)>15&&parts>2,name)
    release(pad,1)
  }
  assert.ok(rover('apollorover'))
})
test('the surroundings of every launch pad are light and leave the pad itself free',async()=>{
  for(const [id,{at}] of Object.entries(pads)){
    const region=/^s?lc/.test(id)?'cape':id==='proton'?'tyuratam':id,around=surroundings(JSON.parse(await readFile(file('starts/'+region+'.json'))),at),count=around.children.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0)
    assert.ok(around.children.length===2&&count>300&&count<90000,id+' '+count)
    const p=around.children[0].geometry.attributes.position;let near=1e9
    for(let i=0;i<p.count;i++)near=Math.min(near,Math.hypot(p.getX(i),p.getZ(i)))
    assert.ok(near>20&&near<4000,id+' '+near)
  }
  const [x,y]=between([10,50],[10,50.01])(0,0)
  assert.ok(Math.abs(x)<1e-6&&Math.abs(y+1111.95)<1)
})
test('the Sun stands where it did at the start of a flight',()=>{
  const height=m=>{const [a,b]=sunPlace(m.a).map(v=>v*Math.PI/180),[c,d]=pads[m.pad].at.map(v=>v*Math.PI/180);return Math.asin(Math.sin(b)*Math.sin(d)+Math.cos(b)*Math.cos(d)*Math.cos(a-c))*180/Math.PI},of=id=>height(missions.find(m=>m.id===id))
  // Longest day at noon: above the tropic, near Greenwich
  const [lon,lat]=sunPlace('2024-06-20 12:00');assert.ok(Math.abs(lat-23.44)<.02&&Math.abs(lon)<1)
  // Apollo 11 left in the morning, Apollo 17 after midnight
  assert.ok(Math.abs(of('apollo11')-36)<1.5&&of('apollo17')<-60&&of('vostok1')>40)
  assert.ok(missions.every(m=>m.a.length===16))
})
test('the fine squares of the Moon cover the globe and every landing place',async()=>{
  const [whole,near]=JSON.parse(await readFile(file('tiles/index.json'))),there=new Set(await readdir(file('tiles')))
  for(let x=0;x<whole.across;x++)for(let y=0;y<whole.across/2;y++)assert.ok(there.has(`a-${x}-${y}.webp`))
  for(const id of near.tiles)assert.ok(there.has(`b-${id}.webp`))
  for(const m of missions.filter(m=>m.at)){const step=360/near.across;assert.ok(near.tiles.includes(`${Math.floor((m.at[0]+180)/step)}-${Math.floor((90-m.at[1])/step)}`),m.id)}
})
test('every flight has its event in the history globe',async()=>{
  const folder=new URL('../data/',import.meta.url),files=(await readdir(folder)).filter(f=>/^chronology.*\.txt$/.test(f))
  const events=new Set((await Promise.all(files.map(f=>readFile(new URL(f,folder),'utf8')))).join('\n').split('\n').filter(l=>l.split('|')[0].includes('ŏ')).map(l=>parseInt(l)+'|'+l.split('|')[1]))
  for(const m of missions)assert.ok(events.has(m.e.join('|')),m.id)
})
test('a flight is complete from start to end and lands where it should',()=>{
  for(const m of missions){
    for(const tall of [0,rocketHeight(m.rocket)/1737400])for(let f=flight(m,pads,()=>1,tall),i=0;i<=60;i++){const n=f.at(f.total*i/60);assert.ok([n.rocket,n.craft].every(o=>!o||Number.isFinite(o.p.x+o.ahead.x))&&f.total<120,m.id)}
    const f=flight(m,pads),land=f.phases.find(p=>p.id==='surface')
    assert.ok(f.total>5&&f.total<120,m.id)
    for(let i=0;i<=40;i++){
      const {camera}=f.at(f.total*i/40)
      assert.ok([camera.F,camera.up,camera.dir].every(v=>[v.x,v.y,v.z].every(Number.isFinite))&&camera.d>0,m.id+' '+i)
    }
    if(kindOf(m)==='land')assert.ok(land,m.id)
  }
  const [lon,lat]=moonPlace(onMoon(23.5,.7))
  assert.ok(Math.abs(lon-23.5)<1e-6&&Math.abs(lat-.7)<1e-6)
})
test('the ground below Friendship 7 ends at its landing place',()=>{
  const m=missions.find(m=>m.id==='friendship7'),lines=groundTrack(m,pads[m.pad].at)
  assert.equal(lines.length,4)
  const [lon,lat]=lines[3].at(-2)
  assert.ok(Math.hypot(lon-m.down[0],lat-m.down[1])<5)
  assert.ok(lines.flat().every(([,b])=>Math.abs(b)<33))
})
test('the disc beside the globe shows the near side',()=>{
  assert.ok(onDisc([0,0])[2]>.99&&onDisc([90,0])[0]>.99&&onDisc([0,90])[1]<-.99&&onDisc([180,0])[2]<0)
  assert.deepEqual(flightsOf(missions,[1969,1969]).map(m=>m.id),['apollo10','apollo11','apollo12'])
})

test('the camera never jumps on any flight',()=>{
  const step=1/60
  for(const m of missions){
    const f=flight(m,pads,m.at?()=>1:undefined),cameras=[]
    for(let t=0;t<f.total;t+=step){const c=f.at(t).camera;cameras.push([c.dir.clone().normalize(),c.up.clone().normalize(),c.d])}
    for(let i=2;i<cameras.length;i++){
      const [a,b,c]=cameras.slice(i-2,i+1),change=j=>c[j].clone().sub(b[j]).sub(b[j].clone().sub(a[j])).length()/step
      const jump=Math.max(change(0),change(1),Math.abs(Math.log(c[2]*a[2]/b[2]**2))/step)
      assert.ok(jump<1.5,`${m.id} at ${(i*step).toFixed(1)} s: ${jump}`)
    }
  }
})
