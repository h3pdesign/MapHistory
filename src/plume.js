import * as T from 'three'
import {seaSmoke,puff} from './seaSmoke.js'

// Smoke and steam of the models whose engine runs: the chimneys, cylinders, safety valves and whistles of locomotives, and the funnels of steamships.
// src/planeStage.js and src/shipStage.js load this with the first press of Engine. Without an engine nothing is drawn at all.
const TAU=Math.PI*2,flip=[1,-1],between=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k
/** How dark the smoke is that a fire gives, 0 for pure steam to 1. Railways burned coke at first, as they were not to make smoke. */
const soot={coke:.12,wood:.34,oil:.5,coal:.8}

function plume(scene,light,most){
  const smoke=seaSmoke(scene,light,most,true)
  let until=0
  smoke.clear()
  return {
    /** at: the opening. way: metres a second, of which the upward part is soon used up. dark: 0 steam to 1 soot. */
    puff(at,way,when,life,small,big,dark=0){smoke.puff(puff.steam+dark*.45,at,way,when,life,small,big);until=Math.max(until,when+life)},
    flush:smoke.flush,dispose:smoke.dispose,busy:now=>now<until
  }
}
/**
 * A steam locomotive. steam is what src/trains/parts.js notes while it draws: {chimneys:[[x,top,r]], cocks:[[x,y,z,length]], valve, whistle, driver}, in metres of the group.
 * m is its line in src/motors.js. step(now,turns,past) lets it blow: turns are those of the driving wheels as they are heard, or null when the engine is off.
 */
export function trainPlume(scene,light,{group,steam,length},m){
  const cloud=plume(scene,light,420),{chimneys,cocks,valve,whistle,driver}=steam,dark=soot[m.fuel||'coal'],low=clamp(length/18,.45,1),small=m.big<.3
  const place=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(group.matrixWorld).toArray()
  // The second engine of an articulated one makes a turn more in as many as src/trains/sound.js counts, so its beats come and go between those of the first.
  const rounds=m.twin?Math.max(12,Math.round(4*m.turns)):0,rates=m.twin?[m.beats,m.beats*(rounds+1)/rounds]:[m.beats]
  let before=null,started=0,first=0,wisp=0,hiss=0,cry=0,speed=0
  /** One beat of used steam, thrown up the chimney with the smoke of the fire. */
  function beat(now){
    // At the start each beat is slow, strong and dark. At speed they run into one long cloud.
    const fast=clamp(speed/m.turns,0,1),back=-speed*TAU*driver*.42,strong=mix(1.25,.85,fast)*(small?.8:1)/Math.sqrt(chimneys.length)
    for(const [x,top,r] of chimneys){
      const at=place(x,top,0),wide=r*mix(8.5,7,fast)*strong*mix(.95,1.45,m.big)*mix(.7,1,low),up=mix(4.2,6.4,m.big)*strong*low
      cloud.puff(at,[back+between(-.25,.25),up,between(-.3,.3)],now,mix(3.1,2.5,fast)*between(.85,1.15),r*.85,wide,dark*mix(.9,.6,fast)*between(.8,1.1))
      cloud.puff(at,[back*.9+between(-.2,.2),up*.72,between(-.2,.2)],now+.03,mix(1.7,1.2,fast),r*.8,wide*.62,0)
    }
  }
  /** A thin jet that soon turns to nothing: from a valve, a whistle or the cocks of a cylinder. */
  const jet=(at,way,now,life,small,big)=>cloud.puff(at,way,now,life*between(.8,1.2),small,big*between(.85,1.15))
  return {
    step(now,turns,past){
      if(turns===null)before=null
      else{
        if(before===null){before=first=turns;started=now;wisp=hiss=cry=now;speed=0}
        const run=turns-before;speed+=((past>0?run/past:0)-speed)*Math.min(1,past*8)
        // More than a few beats in one picture come only after a pause of the whole page.
        if(run>0&&run<1)for(const n of rates)for(let i=Math.floor(before*n);i<Math.floor(turns*n);i++)beat(now)
        const rolled=turns-first,age=now-started
        // Water that gathered in the cold cylinders is blown out below, at each stroke of the first turns.
        if(run>0&&run<1&&rolled<2.6)for(let i=Math.floor(before*4);i<Math.floor(turns*4);i++)for(const [x,y,z,l] of cocks){
          const s=Math.sign(z),end=(i+(s>0?0:1))%2?1:-1,at=place(x+end*l*.5,y,z)
          for(let j=0;j<3;j++)jet(at,[end*between(.4,1.3)+.5,between(-.5,.3),s*between(1.2,2.6)],now+j*.05,.95,.1,.95)
        }
        // At rest the fire goes on: a little smoke, and what steam is too much lifts the safety valve.
        if(speed<.12&&now>=wisp){wisp=now+between(.28,.42);for(const [x,top,r] of chimneys)cloud.puff(place(x,top,0),[between(-.35,-.1),1.1,between(-.12,.12)],now,2.6,r*.7,r*3.2,dark*.7)}
        if(valve&&speed<.35&&age>1.2&&now>=hiss){hiss=now+.07;jet(place(...valve),[between(-.3,.1),5*low,between(-.18,.18)],now,.75,.05,small?.4:.62)}
        if(whistle&&m.cry&&age>.1&&age<1.2&&now>=cry){cry=now+.045;jet(place(...whistle),[between(-.5,0),4.2,between(-.2,.2)],now,.6,.04,.42)}
        before=turns
      }
      cloud.flush()
    },
    busy:cloud.busy,dispose:cloud.dispose
  }
}
/** The mouths of the funnels of a drawn ship, from the bow aft, as startFunnel() of src/partMarks.js noted them: [x, y, z, half length]. */
export function funnelsOf(meshes){
  const found=new Set()
  for(const mesh of meshes)mesh.traverse(o=>{for(const [,mark] of o.geometry?.userData.marks||[])if(mark?.mouth)found.add(mark)})
  return [...new Map([...found].map(({mouth})=>[mouth.slice(0,3).join(),mouth])).values()].sort((a,b)=>b[0]-a[0])
}
/** The smoke of a steamship. Her used steam goes back to water in the condenser, so only smoke rises, without beats. step(now,run,past): run from 0, engine off, to 1. */
export function shipPlume(scene,light,{mouths,length,year,horn,blow}){
  const cloud=plume(scene,light,480),dark=year<1920?.8:.42,drift=length*.045,due=mouths.map(()=>0),[fore]=mouths
  let since=0
  return {
    step(now,run,past){
      since=run>0?since+past:0
      if(run>.04)mouths.forEach(([x,y,z,r],i)=>{
        if(now<due[i])return
        due[i]=now+clamp(r*1.2/drift,.07,.25)*between(.8,1.2)/mix(.6,1,run)
        const life=between(3.6,5)*mix(.7,1,run),wide=Math.min(length*.045,r*mix(2.2,3.6,run))
        cloud.puff([x,y,z],[-drift*between(.85,1.1)*mix(.45,1,run),r*mix(1,2.4,run),-drift*between(.05,.2)],now,life,r*.72,wide,dark*between(.8,1.1)*mix(.75,1,run))
      })
      // The whistle stands on the fore side of the first funnel.
      if(horn&&fore&&since>.05&&since<blow){const [x,y,z,r]=fore;cloud.puff([x+r*1.1,y*.97,z],[between(-.2,.1)*r,r*3,between(-.2,.2)*r],now,.8,r*.1,r*.9)}
      cloud.flush()
    },
    busy:cloud.busy,dispose:cloud.dispose
  }
}
