import {TAU,rate,clamp,mix,dice,low,high,band,noise,add,each,level,knock,tone} from '../soundTools.js'
import {has,hornFile,lay,loopOf,strike} from '../recorded.js'
import {recordings} from '../recordings.js'

// The sound of trains, worked out from the data in src/motors.js like that of all other engines: the beats of the steam in the chimney, the clank of the rods,
// the hum of electric motors, wheels on rails with or without joints, and the whistle or horn before the start. Diesel engines come from src/motorSound.js.
const swells=(d,beats,sharp)=>each(d,p=>.25+.75*Math.max(0,Math.cos(TAU*beats*p))**sharp)
/** Exhaust beats at turns a second: beats to a turn, big from 0 to 1, twin for two engines under one boiler that fall in and out of step. */
function chuffs({turns,beats,big=.5,twin},name){
  const roll=dice(name+'chuff'),own=Array.from({length:beats},()=>.78+roll()*.44),rounds=Math.max(twin?12:4,Math.round(4*turns)),n=Math.round(rounds/turns*rate),seconds=n/rate,d=new Float32Array(n),puff=new Float32Array(n),long=clamp(.62/turns/beats,.045,.2)
  const real=has('chuff')
  // The second engine makes one turn more or less in the loop, so the beats drift apart and meet again.
  for(const [engine,count] of twin?[[0,rounds],[1,rounds+1]]:[[0,rounds]])for(let r=0;r<count;r++)for(let b=0;b<beats;b++){
    const t=((r+(b+(roll()-.5)*.05)/beats)/count*seconds+seconds)%seconds,loud=own[b]*(engine?.85:1)*(.92+roll()*.16),from=Math.floor(t*rate),end=Math.floor(long*4*rate)
    // Single beats of a real locomotive, each at its moment, so that wheels and smoke stay in step with them.
    if(real){lay(d,'chuff',t,loud,{seed:roll()*99,tune:mix(1.25,.8,big)*(.97+roll()*.06),long:Math.min(1.4/turns/beats,.9),round:true});continue}
    knock(d,t,mix(128,68,big),long*.5,loud,{soft:.004,hiss:.35,roll,drop:.25})
    for(let i=0;i<end;i++){const s=i/rate;puff[(from+i)%n]+=(roll()*2-1)*loud*Math.min(1,s/.006)*Math.exp(-s/long)}
  }
  if(real)return level(d)
  const bark=band(puff.slice(),mix(760,430,big),.8),air=high(low(puff,3600),900)
  level(d);add(d,level(bark),1);add(d,level(air),.42)
  // Rods and crossheads knock at the ends of their stroke.
  const rods=new Float32Array(n)
  for(let r=0;r<rounds;r++)for(const half of [0,.26,.5,.76]){const t=((r+half)/rounds*seconds)%seconds;knock(rods,t,1050+roll()*300,.006,.5+roll()*.5,{hiss:.3,roll});knock(rods,t,310,.014,.6)}
  add(d,level(rods),.17)
  return level(high(d,36))
}
/** The engine at rest: water that boils, leaking steam and, from the 1880s on, the pump that makes the air for the brakes. */
function simmer({pump,big=.5},name){
  const real=loopOf('simmer',name,mix(1.15,.9,big))
  if(real)return real
  const roll=dice(name+'simmer'),n=rate*6,d=low(noise(n,roll),mix(420,260,big)),steam=high(low(noise(n,roll),5200),1500)
  each(d,p=>1+.3*Math.sin(TAU*2*p)+.2*Math.sin(TAU*5*p+1));each(steam,p=>.6+.4*Math.sin(TAU*3*p+2))
  level(d);add(d,level(steam),.5)
  if(pump){const beats=new Float32Array(n);for(let i=0;i<8;i++){knock(beats,i*.75+.05,170,.03,1,{hiss:.6,roll});knock(beats,i*.75+.4,240,.022,.7,{hiss:1.4,roll})}add(d,level(beats),.6)}
  return level(d)
}
/** Wheels on rails at pace metres a second. joints: rails of so many metres that are bolted together, or none where they are welded. */
export function wheels({pace,joints},name){
  // Welded rails have no knocks, so only bolted ones are heard as they were recorded.
  const real=joints&&loopOf('rails',name,clamp((pace/14)**.35,.75,1.35))
  if(real)return real
  const roll=dice(name+'rail'),fast=clamp(pace/70,.1,1),lengths=joints?Math.max(3,Math.round(pace*5/joints)):0,n=joints?Math.round(lengths*joints/pace*rate):rate*5,seconds=n/rate,d=low(noise(n,roll),mix(190,420,fast)),sing=band(noise(n,roll),mix(560,1150,fast),1.1),wind=high(low(noise(n,roll),2600),500)
  level(d);swells(sing,3,1);add(d,level(sing),.3);add(d,level(wind),fast*.7)
  if(joints){
    const hits=new Float32Array(n)
    // Each bogie gives two knocks, the next one follows a carriage behind.
    for(let i=0;i<lengths;i++)for(const [back,loud] of [[0,1],[2.6,.85],[joints*.46,.6],[joints*.46+2.6,.5]]){const t=((i*joints+back)/pace)%seconds,l=loud*(.85+roll()*.3);knock(hits,t,105,.03,l,{hiss:.5,roll});knock(hits,t,640,.009,l*.5);knock(hits,t,1900,.004,l*.25)}
    add(d,level(hits),.85)
  }
  return level(d)
}
/** Electric motors: hz is that of the wire, 0 for direct current, whine the tone of motors and gears at speed. */
function motors({hz,whine,rods},run,name){
  const real=run?loopOf('electric',name,clamp((whine/420)**.4,.8,1.25)):loopOf('electric-idle',name)
  if(real){
    // The tone of its own motors and the beat of its rods stay, softly.
    if(run){tone(real,whine,.03,[1,.4,.2]);if(rods){const n=real.length,knocks=new Float32Array(n),beats=Math.round(n/rate*5),roll=dice(name+'rods');for(let i=0;i<beats;i++)knock(knocks,i*n/rate/beats+roll()*.004,760+(i%2)*260,.008,.7+roll()*.4,{hiss:.4,roll});add(real,level(knocks),.25)}}
    return level(real)
  }
  const roll=dice(name+'hum'),n=rate*4,d=low(noise(n,roll),run?700:420),fan=band(noise(n,roll),run?520:380,.7)
  level(d,.1);add(d,level(fan),run?.4:.55)
  if(hz)tone(d,hz*2,.1,[1,.9,.55,.4,.25,.2,.1,.1])
  if(run){tone(d,whine,.075,[1,.4,.2]);tone(d,whine*1.5,.045,[1,.3]);tone(d,whine*2.76,.02)
    if(rods){const knocks=new Float32Array(n);for(let i=0;i<20;i++)knock(knocks,i/5+roll()*.004,760+(i%2)*260,.008,.7+roll()*.4,{hiss:.4,roll});add(d,level(knocks),.35)}}
  return level(d)
}
/** Puts the loops of a train with put() of src/motorSound.js. A train with a diesel engine has here its wheels, and the electric motors that turn them. */
export function railLoops(m,name,put){
  if(m.power==='steam'){put(()=>simmer(m,name),.42,.12);const beats=put(()=>chuffs(m,name),0,.95,.14,1);if(beats)beats.turns=m.turns}
  else if(m.power==='electric'){put(()=>motors(m,false,name),.4,.12);put(()=>motors(m,true,name),0,.8,.16,1)}
  else if(m.electric)put(()=>motors({hz:0,whine:330},true,name),0,.28,.16,1)
  put(()=>wheels(m,name),0,m.power==='steam'?.3:.5,.16,1)
}
/** Whistle or horn before the start. cry is a list of tones in hertz that sound together; a list in the list sounds after the one before. */
export function cryOf(m,name){
  if(!m.cry)return
  const file=m.power==='steam'?'whistle':hornFile(m.cry),first=[m.cry].flat(2)[0]
  if(has(file)&&file==='horn'){
    const d=new Float32Array(rate*2.2|0);let t=0
    m.cry.forEach(([hz],i)=>{const long=i?.95:.6;lay(d,file,t,1,{seed:i,tune:hz/recordings[file].hz,long});t+=long-.05});return strike(d,.16)
  }
  if(has(file)){
    const tune=clamp(first/recordings[file].hz,.7,1.45),d=new Float32Array(Math.ceil(rate*4.5/Math.max(1,tune)))
    lay(d,file,0,1,{seed:dice(name)()*9,tune});return strike(d,.16)
  }
  const roll=dice(name+'cry'),steam=m.power==='steam',calls=Array.isArray(m.cry[0])?m.cry:[m.cry],long=calls.length>1?.55:steam?1.15:.9,d=new Float32Array(Math.ceil((calls.length*long+.7)*rate))
  calls.forEach((tones,c)=>{
    const from=Math.floor(c*long*rate),n=Math.floor((long+.12)*rate),breath=steam?band(noise(n,roll),Math.min(5000,tones[0]*2.4),.5):null
    for(const hz of tones){
      const parts=steam?[1,.22,.12]:[1,.7,.5,.32,.2,.12],off=1+(roll()-.5)*.006;let p=0
      for(let i=0;i<n;i++){
        const s=i/rate,rise=Math.min(1,s/(steam?.07:.04)),fall=Math.min(1,(n-i)/rate/.14)
        // The tone climbs to its height as the pressure builds up.
        p+=TAU*hz*off*(1-.09*Math.exp(-s/.06))/rate
        let v=0;for(let k=0;k<parts.length;k++)v+=parts[k]*Math.sin(p*(k+1))
        d[from+i]+=v*rise*fall/tones.length*(1+(steam?.05:0)*Math.sin(TAU*6*s))
      }
    }
    if(breath)for(let i=0;i<n;i++)d[from+i]+=breath[i]*.6*Math.min(1,i/rate/.03)*Math.min(1,(n-i)/rate/.3)
  })
  // The hills throw it back.
  for(let i=d.length-1,late=Math.floor(.31*rate);i>=late;i--)d[i]+=d[i-late]*.16
  return level(d,.13)
}
