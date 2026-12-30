import {TAU,rate,clamp,mix,dice,low,high,band,noise,add,each,level,knock,tone,wash as calculated,wander,crests} from './soundTools.js'
import {fit,has,lay,loopOf,strike} from './recorded.js'
import {recordings} from './recordings.js'

const wash=(length,fast,name)=>loopOf('wake',name+'sea',clamp(1.1-length/500+fast*.12,.85,1.3))||calculated(length,fast,name)

// What moves without an engine of src/motorSound.js: sails, oars, marching men, horses and torpedoes. A telephone has hardly any sound below 400 Hz,
// so each of them also has a part above it: spray, the singing of the ropes, slapping canvas, gravel, the click of a horseshoe.
// Nothing here may beat evenly some 10 to 60 times a second: that is heard as an engine, also where it is meant as wood or canvas.
/** Wood that works: the slip and stick of a joint, heard through a plank. The slips follow so fast that they join into a groan that glides. */
function creak(d,t,roll,big){
  const long=.16+roll()*.34,first=mix(150,95,big)*(.8+roll()*.5),glide=roll()<.6?.7:-.35,hz=mix(760,420,big)*(.8+roll()*.5);let s=0
  while(s<long){const u=s/long,q=Math.sin(Math.PI*u)**1.5*(.6+roll()*.6);knock(d,t+s,hz,.006,q);knock(d,t+s,hz*2.3,.004,q*.5);knock(d,t+s,hz*4.7,.002,q*.22);s+=(.8+roll()*.4)/(first*(1+glide*u))}
}
function timber(length,name,seconds=11){
  // A large hull groans lower. Its strength is that of the calculated timber.
  const real=loopOf('timber',name,mix(1.3,.88,clamp(length/70,0,1)))
  if(real)return level(real,.1)
  const roll=dice(name+'wood'),d=new Float32Array(rate*seconds),big=clamp(length/70,0,1),count=Math.round(3+big*3)
  for(let i=0;i<count;i++)creak(d,(i+roll()*.7)*seconds/count,roll,big)
  // Blocks knock against the masts.
  for(let i=0;i<5;i++){const t=roll()*seconds,hz=620+roll()*500;knock(d,t,hz,.012,.7);knock(d,t+.09+roll()*.08,hz*.96,.01,.4)}
  return level(d,.1)
}
/** Wind around the masts, which rises and brightens in a gust and nearly dies between two, and the ropes that whistle at its height. */
function rigging(length,name){
  const real=loopOf('wind',name,mix(1.2,.95,clamp(length/75,0,1)))
  if(real)return real
  const roll=dice(name+'wind'),n=rate*9,big=clamp(length/75,.1,1),turn=roll()*TAU,gust=p=>clamp(.5+.36*Math.sin(TAU*2*p+turn)+.22*Math.sin(TAU*5*p+1)+.12*Math.sin(TAU*11*p+turn*2),0,1)
  const d=each(level(band(noise(n,roll),mix(620,380,big),.7)),p=>.25+.6*gust(p))
  add(d,each(level(band(noise(n,roll),mix(1500,1000,big),.9)),p=>gust(p)**2),.75)
  for(let i=0;i<4;i++)add(d,each(level(band(noise(n,roll),mix(1150,680,big)*(1+i*.37)*(.92+roll()*.16),8)),p=>gust((p+i*.02)%1)**4),.2-i*.03)
  return level(add(d,each(level(high(noise(n,roll),2200)),gust),.09))
}
/** Canvas: single flaps along its edge, never in time, and now and then a sail that fills with a clap. */
function canvas(length,name,seconds=8){
  const real=loopOf('canvas',name,mix(1.2,.85,clamp(length/75,0,1)))
  if(real)return level(real,.13)
  const roll=dice(name+'sail'),d=new Float32Array(rate*seconds),big=clamp(length/75,.1,1),thud=mix(230,120,big)
  for(let i=0;i<4;i++){
    let t=roll()*seconds;const flaps=2+Math.floor(roll()*4)
    for(let k=0;k<flaps;k++){knock(d,t,thud*(1.6+roll()),.013+roll()*.014,.25+roll()*.5,{hiss:3,soft:.006,roll});t+=mix(.09,.16,big)*(.5+roll()**2*3)}
  }
  for(let i=0;i<2;i++){const t=roll()*seconds;knock(d,t,thud,.05,1.2,{hiss:1.3,soft:.004,roll,drop:.3});knock(d,t+.012,thud*4.5,.018,.7,{hiss:2,roll})}
  return level(low(d,4200),.13)
}
/** Oars: the catch, the pull through the water, the knock on the pins, and what keeps the rowers together. beat: 'pipe', 'whistle', 'drum' or nothing. */
function oars({length,beat},name){
  const roll=dice(name+'oars'),stroke=60/(length>25?27:31),strokes=4,seconds=stroke*strokes,n=Math.round(seconds*rate),d=new Float32Array(n),pull=high(low(noise(n,roll),2600),300),men=clamp(Math.round(length),4,34)
  if(has('oar'))for(let s=0;s<strokes;s++)for(let i=0;i<Math.min(9,men);i++)lay(d,'oar',s*stroke+.08+roll()*.14,.5+roll()*.5,{seed:roll()*99,tune:.85+roll()*.3,round:true})
  else for(let s=0;s<strokes;s++)for(let i=0;i<men;i++){
    const t=s*stroke+.15+roll()*.09*(1+length/40)
    knock(d,t,190+roll()*140,.02,.5+roll()*.4,{hiss:2.6,soft:.004,roll});knock(d,t+stroke*.36,420+roll()*330,.012,.5+roll()*.4)
    // Drops run off the blades as they swing back.
    if(i%3===0)knock(d,t+stroke*(.45+roll()*.35),1300+roll()*1500,.004,.18)
  }
  wander(pull,roll,5,.34)
  each(pull,p=>Math.max(0,Math.sin(TAU*((p*strokes)%1)-.6))**1.5)
  level(has('oar')?d:add(level(low(d,5200)),level(pull),.7))
  if(beat){
    const signal=new Float32Array(n)
    for(let s=0;s<strokes;s++){
      const t=s*stroke+.06
      if(beat==='drum'&&has('drum')){lay(signal,'drum',t,1,{seed:s,round:true});lay(signal,'drum',t+stroke*.5,.55,{seed:s+1,round:true})}
      else if(beat==='drum'){for(const [late,loud] of [[0,1],[stroke*.5,.55]]){knock(signal,t+late,118,.12,loud,{drop:.25,soft:.002});knock(signal,t+late,310,.03,loud*.5,{hiss:.8,roll})}}
      else if(beat==='whistle')blow(signal,t,.3,u=>2350+260*Math.sin(Math.PI*u),[1,.12],.5,34)
      else for(const [late,hz,long] of [[0,587,.34],[stroke*.42,440,.42]]){blow(signal,t+late,long,()=>hz,[1,.75,.8,.45,.4,.2],.35);blow(signal,t+late,long,()=>hz*1.006,[.7,.5,.5,.3,.2],.3)}
    }
    add(d,level(signal),beat==='drum'?.6:.42)
  }
  return level(d)
}
/** A tone from the lungs: hz(0 to 1) with overtones, trill: how often a pea or tongue interrupts it a second. */
function blow(d,t,long,hz,parts,loud,trill=0){
  const n=d.length,from=Math.floor(t*rate),count=Math.floor(long*rate);let p=0
  for(let i=0;i<count;i++){const u=i/count,e=Math.min(1,i/rate/.02,(count-i)/rate/.05)*loud*(trill?.65+.35*Math.sin(TAU*trill*i/rate):1);p+=TAU*hz(u)/rate;let v=0;parts.forEach((a,k)=>{v+=a*Math.sin(p*(k+1))});d[(from+i)%n]+=v*e}
}
/** Men who march in step, never quite together. sole: 'bare', 'leather', 'nails', 'rubber'. armour: metal that rings with each step. */
function march({pace,sole,armour,beat},name){
  const roll=dice(name+'march'),steps=16,step=60/pace,n=Math.round(steps*step*rate),d=new Float32Array(n),men=Array.from({length:14},()=>[(roll()-.5)*.075,.5+roll()*.6,roll()]),hard={bare:.25,leather:.6,nails:1,rubber:.45}[sole]
  for(let s=0;s<steps;s++)for(const [late,loud,own] of men){
    const t=s*step+.1+late+(roll()-.5)*.02
    if(has('step')){lay(d,'step',t,loud,{seed:own*99,tune:.85+own*.3,round:true});if(sole==='nails')knock(d,t,3300+own*1500,.004,loud*.12)}
    else{
      knock(d,t,88+own*40,.018,loud,{soft:.002,drop:.3})
      // Gravel gives way under the heel and once more under the ball of the foot.
      knock(d,t+.004,1500+own*900,.016,loud*.36*hard,{hiss:3,soft:.003,roll});knock(d,t+.11,1900+own*900,.02,loud*.2*hard,{hiss:3,soft:.008,roll})
      if(sole==='nails')knock(d,t,3300+own*1500,.004,loud*.32)
    }
    if(armour&&roll()<.7)for(let k=0;k<3;k++)knock(d,t+.03+roll()*.12,(armour==='plate'?1500:2600)+roll()*2600,armour==='plate'?.018:.007,loud*.2)
    else if(roll()<.3)knock(d,t+.05+roll()*.1,900+roll()*900,.008,loud*.22)
  }
  level(d)
  if(beat==='pipe'){const air=new Float32Array(n);[587,587,659,587,523,587,440,440].forEach((hz,i)=>{for(const off of [1,1.006])blow(air,(i*2)*step+.08,step*1.8,()=>hz*off,[1,.75,.8,.45,.4,.2],.3)});add(d,level(air),.4)}
  if(beat==='drum'){
    // A stroke on each step, with a roll that leads into every fourth.
    const drum=new Float32Array(n),hit=(t,loud)=>{if(lay(drum,'snare',t,loud,{seed:roll()*99,round:true}))return;knock(drum,t,185,.05,loud,{drop:.15});knock(drum,t,430,.02,loud*.5);knock(drum,t,2400,.035,loud*.3,{hiss:3.2,roll})}
    for(let s=0;s<steps;s++){hit(s*step+.09,s%4?.75:1);if(s%2)hit((s+.5)*step+.09,.5);if(s%4===3)for(let k=0;k<7;k++)hit((s+.3+k*.1)*step+.09,.25+k*.05)}
    add(d,level(drum),.75)
  }
  return level(d)
}
/** Horses at a gallop: four beats and a moment in the air. shod: with irons that click. */
function gallop({shod,armour},name){
  const real=loopOf('gallop',name,(shod?1:.92)*(.95+.1*dice(name)()))
  if(real)return real
  const roll=dice(name+'ride'),seconds=7.2,n=Math.round(seconds*rate),d=new Float32Array(n)
  for(let h=0;h<7;h++){
    const strides=15+h%3,stride=seconds/strides,from=roll()*stride,loud=.5+roll()*.6,deep=78+roll()*45
    for(let s=0;s<strides;s++){
      for(const [k,at] of [0,.2,.31,.5].entries()){
        const t=from+(s+at)*stride+(roll()-.5)*.012,v=loud*(k===3?1.2:.9)
        knock(d,t,deep*(1+k*.07),.026,v,{soft:.002,drop:.35,hiss:.5,roll});knock(d,t,480+roll()*220,.009,v*.5);knock(d,t+.008,1400,.02,v*.14,{hiss:3,roll})
        if(shod)knock(d,t,2100+roll()*1500,.007,v*.3)
      }
      for(let k=0;k<(armour?4:2);k++)knock(d,from+(s+.55+roll()*.3)*stride,3000+roll()*3200,.012,loud*.13)
    }
    if(h%3===0){const t=roll()*seconds,long=.35*rate;for(let i=0;i<long;i++)d[(Math.floor(t*rate)+i)%n]+=(roll()*2-1)*.5*Math.sin(Math.PI*i/long)*(.6+.4*Math.sin(TAU*26*i/rate))}
  }
  return level(d)
}
/** A torpedo as a hydrophone hears it: screws that turn against each other, and an engine of steam, cold air or electricity. */
function torpedo({knots,power},name){
  const real=loopOf('torpedo',name,clamp((700+knots*14)/1260,.8,1.25)*(power==='electric'?1.08:1))
  if(real)return power==='electric'&&has('sub-motor')?level(add(real,fit(loopOf('sub-motor',name,1.3),real.length),.6)):real
  const roll=dice(name+'run'),n=rate*4,turn=(700+knots*14)/60,d=level(high(low(noise(n,roll),3600),700)),beats=Math.round(turn*4*4)
  wander(d,roll,8,.3)
  each(d,p=>.45+.55*Math.max(0,Math.cos(TAU*beats*p))**2*(.8+.2*Math.cos(TAU*Math.round(beats/4)*p)))
  tone(d,turn*31,power==='electric'?.11:.05,[1,.4,.2]);tone(d,turn*31*1.013,power==='electric'?.08:.03)
  if(power!=='electric'){
    const gas=new Float32Array(n),blows=Math.round(turn*4*(power==='air'?3:4));for(let i=0;i<blows;i++)knock(gas,i*4/blows,210,.006,.7+roll()*.5,{hiss:1.4,roll})
    for(let i=0;i<170;i++)knock(gas,roll()*4,500+roll()*1300,.012,.5*roll(),{drop:-.4,soft:.002})
    add(d,level(gas),power==='air'?.9:.65)
  }
  return level(d)
}
/** A rocket as it leaves the ground: a roar that tears, for its jets are faster than sound. */
function launch(name){
  const real=loopOf('rocket',name)
  if(real)return real
  const roll=dice(name+'launch'),n=rate*6,d=level(low(noise(n,roll),420)),tears=new Float32Array(n);let lag=0
  wander(d,roll,4,.26)
  add(d,level(band(noise(n,roll),900,.5)),.5)
  for(let i=0;i<n;i++)d[i]*=.8+.35*(lag+=.0009*(roll()*2-1-lag*.4))
  for(let i=0;i<330;i++)knock(tears,roll()*6,260+roll()*900,.0035,(roll()**2)*1.4,{hiss:1.6,roll})
  return level(add(d,level(tears),.65))
}
/** Puts the loops of m into the list of motorLoops() in src/motorSound.js by put(make, idle, run, slow, fast). */
export function hullLoops(m,name,put,passing){
  const {drive,length=30}=m,small=clamp(length/60,.45,1)
  if(drive==='rig')return put(()=>rigging(length,name),.08,.2)
  if(drive==='glide')return put(()=>{
    const roll=dice(name+'glide'),n=rate*5,d=band(noise(n,roll),410,.7),edge=band(noise(n,roll),1450,.9)
    wander(d,roll,1.3,.3);wander(edge,roll,4,.48)
    return level(add(level(d),level(edge),.35))
  },.1,.7,.8,1.15)
  if(drive==='march')return put(()=>march(m,name),0,.8)
  if(drive==='ride')return put(()=>gallop(m,name),0,.9)
  if(drive==='launch')return put(()=>launch(name),0,1)
  if(drive==='torpedo')return put(()=>torpedo(m,name),0,.65,.6,1)
  if(m.deep){put(()=>wash(length,.3,name),.1,.25);return put(()=>loopOf('sub-motor',name)||level(tone(tone(new Float32Array(rate*3),96,1,[1,.5,.3]),377,.4,[1,.3])),.2,.55,.6,1)}
  if(drive==='oars')put(()=>oars(m,name),0,.95)
  // One loop has to do for what passes in a battle, where the sea is heard anyway.
  if(passing&&drive==='sail')return put(()=>{const d=rigging(length,name);return level(add(add(d,fit(canvas(length,name,9),d.length),1),fit(timber(length,name,9),d.length),1.1))},0,.8)
  // A steady rumble below the waves would be taken for an engine.
  put(()=>level(high(has('wake')?wash(length,.15,name):add(wash(length,.15,name),bow(length,name),.7),160),.23),.3,drive==='oars'?.35:.7)
  if(drive==='sail'||m.sails){put(()=>rigging(length,name),.25,drive==='sail'?.62:.2);put(()=>canvas(length,name),drive==='sail'?.5:.15,(drive==='sail'?1:.3)*small)}
  put(()=>timber(length,name),.7*small,1.1*small)
}
/** The bow that falls into a wave and throws it aside. */
function bow(length,name){
  const roll=dice(name+'bow'),n=rate*7,d=high(low(noise(n,roll),5200),600),wave=crests(n,length,name)
  wander(d,roll,16,.48)
  for(let i=0;i<n;i++)d[i]*=.09+wave[i]**2
  return level(d)
}

// A bell of bronze: its partials against the tone that is heard, how loud and how long each rings.
const bronze=[[.5,.5,1.6],[1,1,1],[1.2,.55,.8],[1.5,.35,.6],[2,.6,.7],[2.66,.3,.35],[4.1,.18,.2]]
/** What is heard once as m starts, or nothing: the boatswain's pipe on a warship, the bell of a ship, the air that pushes a torpedo out. */
export function introOf(m,name){
  const roll=dice(name+'intro')
  if(m.drive==='torpedo'){const real=new Float32Array(rate*2.4|0);if(lay(real,'torpedo-fire',0,1,{seed:roll()*99}))return strike(real,.2);const d=low(noise(rate*1.4|0,roll),1800);each(d,p=>Math.min(1,p*30)*Math.exp(-p*7));return level(d,.12)}
  if(!m.bell&&!m.piped)return
  const d=new Float32Array(rate*7);let t=.05
  // Low, high, low: the call to attention
  if(m.piped){blow(d,t,1.9,u=>u<.22?2150:u<.3?mix(2150,2900,(u-.22)/.08):u<.78?2900:u<.86?mix(2900,2150,(u-.78)/.08):2150,[1,.07],.13);t+=2.1}
  const hz=mix(1180,640,clamp(m.length/80,0,1))*(.93+roll()*.14)
  if(m.bell&&has('bell'))for(const late of [0,.42,1.35,1.77])lay(d,'bell',t+late,.35,{tune:clamp(hz/recordings.bell.hz,.7,1.5),long:3})
  else if(m.bell)for(const late of [0,.42,1.35,1.77])for(const [part,loud,long] of bronze)knock(d,t+late,hz*part,long*.42,loud*.1,{soft:.0006})
  const end=rate*.4;for(let i=0;i<end;i++)d[d.length-1-i]*=i/end
  return d
}
