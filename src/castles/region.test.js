import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {insets,landOf,layOut,members,REACH} from './region.js'
import {inRegion,settle} from './regionView.js'
import {natural,raise} from './raise.js'
import {land,layOf} from './view.js'

const dem=name=>{const b=readFileSync(new URL(`../../public/castles/${name}.dem`,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
const buffers=name=>Object.fromEntries([['region',dem(name+'.region')],['insets',Object.fromEntries((insets[name]||[]).map(id=>[id,dem(id+'.region')]))],...members[name].map(c=>[c.id,dem(c.id)])])

test('the picture of a region asks for the castles that the worker sets into it',()=>{
  assert.deepEqual(Object.keys(inRegion),Object.keys(members));assert.ok(settle)
  for(const name in members){
    // A palace may stand twice in a region: itself and its park. The Reichstag's own page keeps to the city that it draws in five years.
    assert.deepEqual(inRegion[name],[...new Set(members[name].map(c=>c.id))])
    for(const c of members[name])if(!c.garden&&c.id!=='reichstag')assert.equal(c.region??c.id,name)
    const [whole,...palaces]=members[name]
    if(whole.since)assert.deepEqual(Object.keys(whole.since).sort(),palaces.map(c=>c.id).sort())
    for(const s of whole.sights)if(s[7]&&s[7]!=='park')assert.ok(inRegion[name].includes(s[7]),s[0][0])
  }
  // regionView.js puts its own words in the place of these.
  for(const words of ['float d=length(vAt.xz);','vec4 lies=max(abs(vAt.x),abs(vAt.z))<uAround*.5?texture2D(uPlan,vAt.xz/uAround*vec2(1.,-1.)+.5):vec4(0.);'])assert.ok(land.includes(words),words)
})

for(const [name,...ids] of [['potsdam','potsdam','cecilienhof','potsdamtown'],['bergpark','bergpark','herkules'],['coburghofgarten','coburghofgarten','coburg'],['werra','hanstein','ludwigstein'],['schwerindom','schwerindom','schwerin']])test(`from every castle of ${name} the others stand at their places, on land without steps`,()=>{
  for(const id of ids){
    const here=members[name].find(c=>c.id===id),laid=layOut(name,id,buffers(name),{small:true}),far=natural(dem(id),here.zero),ground=landOf(laid,far)
    assert.deepEqual(laid.models.map(m=>m.id).sort(),members[name].filter(c=>c.id!==id||c.garden).map(c=>c.id).sort())
    for(const m of laid.models){
      assert.ok(m.at.length/9<=90000&&m.at.every(Number.isFinite),m.id)
      const castle=members[name].find(c=>c.id===m.id),k=Math.cos((castle.spot[1]+here.spot[1])/2*Math.PI/180)
      // Good to a metre in a hundred: the shape of the earth is left out here.
      assert.ok(Math.abs(m.x-(castle.spot[0]-here.spot[0])*111320*k)<Math.abs(m.x)*.01+1&&Math.abs(m.z+(castle.spot[1]-here.spot[1])*111260)<Math.abs(m.z)*.01+1,m.id)
      if(castle.survey){const own=raise(castle,dem(m.id)).ground(0,0);assert.ok(Math.abs(ground(m.x,m.z)-own-m.y)<.6,`${m.id}: ${ground(m.x,m.z)} ${own+m.y}`)}
    }
    // Along the rim of each palace the fine land meets the wide one.
    for(const p of laid.patches)for(let a=-REACH;a<=REACH;a+=8.2)for(const [x,z,dx,dz] of [[a,REACH,0,1],[a,-REACH,0,-1],[REACH,a,1,0],[-REACH,a,-1,0]]){
      const step=Math.abs(ground(p.x+x-dx*.1,p.z+z-dz*.1)-ground(p.x+x+dx*.1,p.z+z+dz*.1));assert.ok(step<.5,`${p.id}: a step of ${step.toFixed(2)} m`)
    }
    for(const t of laid.trees)assert.ok(Number.isFinite(t.y)&&t.h>0&&t.h<45)
  }
})

test('the park of Charlottenburg lies around its own palace, which keeps its land',()=>{
  const [city,palace,park]=members.berlin,own={region:dem('berlin.region'),insets:{charlottenburg:dem('charlottenburg.region')},...Object.fromEntries(inRegion.berlin.map(id=>[id,dem(id)]))}
  assert.deepEqual(inRegion.berlin,[...new Set(members.berlin.map(c=>c.id))]);assert.deepEqual([city.region,palace.region],['berlin','berlin']);for(const s of city.sights)if(s[7])assert.ok(inRegion.berlin.includes(s[7]),s[0][0])
  assert.equal(park.id,palace.id);assert.deepEqual([park.spot,park.zero],[palace.spot,palace.zero])
  const laid=layOut('berlin','charlottenburg',own,{small:true}),model=laid.models.find(m=>m.garden),names=model.items.map(i=>i.name[0]),ground=landOf(laid,natural(own.charlottenburg,palace.zero))
  assert.deepEqual(laid.patches.map(p=>p.id),['charlottenburg','reichstag']);assert.deepEqual(laid.models.map(m=>m.id),['berlin','charlottenburg','reichstag'])
  // The finer land of the park meets the city without a step, and the houses of both stand there once.
  const [{grid:g}]=laid.insets,[a,b,c,d]=[g.x0,g.z0,g.x0+(g.cols-1)*g.step,g.z0+(g.rows-1)*g.step];assert.ok(a<0&&b<0&&c>0&&d>0)
  for(let t=.01;t<1;t+=.01)for(const [x,z,u,v] of [[a+(c-a)*t,b,0,1],[a+(c-a)*t,d,0,1],[a,b+(d-b)*t,1,0],[c,b+(d-b)*t,1,0]]){const step=Math.abs(ground(x-u*.1,z-v*.1)-ground(x+u*.1,z+v*.1));assert.ok(step<.5,`${x} ${z}: a step of ${step.toFixed(2)} m`)}
  for(const name of ['Belvedere','Mausoleum','High Bridge','Minerva and the hedge rooms','Ildefonso group'])assert.ok(names.includes(name),name)
  assert.ok(model.at.length/9<=90000&&model.at.every(Number.isFinite))
  // The buildings stand on the measured land, and the bridge over water.
  for(const [x,z,y] of [[-22.7,-645,-.4],[-262,-262,-.6],[-60,-536,-1.9]])assert.ok(Math.abs(ground(x,z)-y)<.5,`${x} ${z}: ${ground(x,z)}`)
  for(const [x,z,r] of palace.lawns)assert.ok(!laid.trees.some(t=>t.kind==='crown'&&Math.hypot(t.x-x,t.z-z)<r-1),`a tree on the lawn at ${x} ${z}`)
})

test('the palace of the Great Garden stands alone in its park, on land that meets the wide one',()=>{
  const [castle]=members.grossergarten,laid=layOut(castle.id,castle.id,buffers(castle.id),{small:true}),ground=landOf(laid,natural(dem(castle.id),castle.zero))
  assert.equal(laid.models.length,0);assert.deepEqual(laid.patches.map(p=>p.id),[castle.id]);assert.ok(Math.abs(ground(0,0))<.6)
  for(let a=-REACH;a<=REACH;a+=8.2)for(const [x,z,dx,dz] of [[a,REACH,0,1],[a,-REACH,0,-1],[REACH,a,1,0],[-REACH,a,-1,0]])assert.ok(Math.abs(ground(x-dx*.1,z-dz*.1)-ground(x+dx*.1,z+dz*.1))<.5)
  assert.ok(laid.trees.length>5000&&laid.trees.every(t=>Number.isFinite(t.y)&&castle.lawns.every(([x,z,r])=>Math.hypot(t.x-x,t.z-z)>=r)))
})

test('paving runs along the longest walls, whichever side they face',()=>{
  const turn=.5,wall=(a,long)=>{const x=Math.cos(a),z=Math.sin(a);return {part:'solid',n:3,at:[0,0,0,long*-z,0,long*x,0,5,0],normal:[x*127,0,z*127,0]}}
  const normal=w=>({...w,normal:[...w.normal,...w.normal,...w.normal]}),[c,s]=layOf([wall(turn,40),wall(turn+Math.PI/2,30),wall(1.2,8)].map(normal))
  assert.ok(Math.abs(Math.atan2(s,c)-turn)<.02)
})
