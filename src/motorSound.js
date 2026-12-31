import {channels} from './effects.js'
let sailingSpeed=1
globalThis.addEventListener?.('orbiseum-speed',({detail})=>{
  sailingSpeed=Number.isFinite(detail)?Math.max(.1,Math.min(4,detail)):1
})
// The sound of engines, screws, tracks and sails, from the data in src/motors.js: real recordings (src/recorded.js), tuned to the machine, and where there is none, worked out in the browser.
// Every sound is a few seconds that join without a seam: each firing of each cylinder at its moment, then the pipe it goes through, the valves,
// the blades of the propeller, the links of the tracks. Everything up to motorLoops() is plain arithmetic, so src/motors.test.js can measure it.
import {TAU,rate,clamp,mix,dice,low,high,band,pipe,noise,add,each,level,knock,tone,wander,vehicleVoice,wash} from './soundTools.js'
import {hullLoops,introOf} from './otherSounds.js'
import {engineLoop,has,lay,loopOf,needs,steamLoop,strike} from './recorded.js'
import {prepare,rawOf} from './recordingFiles.js'
import {recordings} from './recordings.js'
import {cryOf,railLoops} from './trains/sound.js'
import {carVoice,road} from './carSound.js'
import {rasps,rollingLoops,tankVoice,turbine} from './tankSound.js'

const water=(length,fast,name)=>loopOf('wake',name+'sea',clamp(1.15-length/600+fast*.12,.85,1.3))||wash(length,fast,name)
/** Engines with cylinders at a speed: exhaust, valves or diesel knock, blower and propeller. rpm is that of the crankshaft. load: 0 idling to 1. */
function cylinders(e,rpm,load,name,m={},plain){
  const real=!plain&&engineLoop(m,e,rpm,load,name)
  if(real)return real
  const {prop,tank,car}=m,air=m.at==='air'||prop,fires=[]
  const roll=dice(name+e.id+rpm),own=dice(name+e.id),cycle=(e.two?60:120)/rpm,rounds=Math.max(3,Math.round((e.big&&rpm<200?4:2.6)/cycle)),n=Math.round(rounds*cycle*rate),d=new Float32Array(n),clicks=new Float32Array(n)
  const count=e.cylinders,size=e.litres/count,open=e.out==='stub'?1:e.out==='open'?.7:e.out==='pipe'?.4:.15
  // Large cylinders give a deep, long beat, small ones a short high one.
  const hz=clamp(118*size**-.3*(1+open*.6),46,300),fade=clamp(.0052*size**.28*(1.25-open*.5),.0025,.05),soft=mix(.0022,.0002,open)*Math.min(1.6,size**.3)
  const parts=Array.from({length:count},(_,c)=>({at:e.angles?e.angles[c]:c/count,loud:(1+(own()-.5)*.24)*((e.banks?+e.banks[c]:/[VH]/.test(e.form)?c%2:0)?.74:1),hz:hz*(1+(own()-.5)*.1),tick:(e.air?2300:1700)*(1+(own()-.5)*.5)}))
  // A slow change in manifold pressure affects consecutive cylinders together.
  const pressure=wander(new Float32Array(rounds).fill(1),dice(name+e.id+'pressure'),2,load?.07:.14,1/cycle)
  const uneven=mix(e.diesel?.16:.3,.09,load),valves=e.sleeve?.012:e.air?.11:.05
  for(let r=0;r<rounds;r++)for(const c of parts){
    const t=((r+c.at)*cycle+(roll()-.5)*cycle*.012*(2-load)+cycle)%(rounds*cycle),loud=c.loud*pressure[r]*(1+(roll()-.5)*2*uneven)
    if(tank||air||car)fires.push([t,loud,parts.indexOf(c)])
    knock(d,t,c.hz,fade,loud,{soft,hiss:(.22+.5*open)*(.5+load*.5),roll})
    if(open===1&&roll()<.06)knock(d,t,c.hz*2.1,fade*.5,loud*.8,{hiss:1,roll})
    if(e.diesel){const k=e.big?.6:1;knock(clicks,t,(e.big?620:1350)*(c.tick/1700),.0016/k,.34*loud*(1.2-.4*load),{hiss:.5,roll});knock(clicks,t,(e.big?1500:2900)*(c.tick/1700),.0009/k,.2*loud,{hiss:.4,roll})}
    if(!e.two)for(const late of [.36,.72])knock(clicks,(t+late*cycle)%(rounds*cycle),c.tick,.0011,valves*(.7+roll()*.6))
  }
  pipe(d,(e.out==='stub'?.35:e.out==='open'?1.1:e.big?5:2.6)*(1+(own()-.5)*.2),e.out==='quiet'?.6:.45)
  low(d,(e.out==='stub'?6500:e.out==='open'?4200:e.out==='pipe'?1900:850)*(e.big?.6:1)*(.6+.4*load))
  level(d,.2);add(d,clicks,.2*(1.15-.35*load)*(e.big?.8:1))
  const turn=rpm/60
  if(tank){high(d,38);return tankVoice(d,fires,e,m,load,name)}
  if(car){high(d,38);return carVoice(d,fires,e,load,name)}
  if(e.blower)tone(d,turn*(e.two?26:77),e.blower*load*.6,[1,.3])
  if(air)level(rasps(d,fires,e,m,load,name))
  high(d,38)
  if(prop){
    // Each blade pushes the air as it passes. Near the speed of sound at its tip this turns from a hum into a rip.
    const pass=turn*prop.gear*prop.blades,beats=Math.max(1,Math.round(pass*n/rate)),tip=Math.PI*prop.wide*turn*prop.gear/340,wide=clamp(.42/(Math.PI*prop.wide*turn*prop.gear),.0006,.02)*rate,air=new Float32Array(n),swish=band(noise(n,roll),520,.6)
    for(let b=0;b<beats;b++){const mid=b*n/beats,loud=1+(b%prop.blades?0:.12);for(let i=-Math.ceil(wide*4);i<wide*4;i++){const x=i/wide;air[(Math.round(mid)+i+n)%n]-=loud*x*Math.exp(-x*x)}}
    wander(beat(swish,beats),roll,4,.28)
    add(d,level(air,.2),clamp(tip-.18,.05,.95)*(.55+.45*load));add(d,level(swish,.2),.12+.4*clamp(tip-.3,0,.6))
  }
  return level(d)
}
/** Lets a sound swell with each of so many beats. */
const beat=(d,beats)=>each(d,p=>.35+.65*Math.max(0,Math.cos(TAU*beats*p))**2)
/** Steam engines with pistons, turbines, and what the screws or paddle wheels do. */
function steam(m,load,name){
  const real=steamLoop(m,m.rpm*(load?1:.7),load,name)
  if(real)return real
  const roll=dice(name+m.plant+load),rpm=m.rpm*(.94+dice(name)()*.12)*mix(.35,1,load),turn=60/rpm,{plant,length}=m,big=clamp(length/200,.15,1.3)
  if(/side|simple|triple|mixed|unknown/.test(plant)){
    const count=plant==='side'?2:plant==='simple'?2:length>170?4:3,rounds=Math.max(2,Math.round(6/turn)),n=Math.round(rounds*turn*rate),d=new Float32Array(n),hiss=new Float32Array(n),seconds=n/rate,fast=clamp(rpm/300,0,1)
    const own=Array.from({length:count},()=>[.7+roll()*.5,roll()])
    for(let r=0;r<rounds;r++)for(let c=0;c<count;c++)for(const half of [0,.5]){
      // Pistons are pushed from both ends: two beats a turn for each.
      const t=((r+c/count/(count===2?2:1)+half+(roll()-.5)*.01)*turn+seconds)%seconds,loud=own[c][0]*(half?.8:1)*(.9+.2*roll())
      knock(d,t,mix(92,60,Math.min(1,big)),.05*(1-fast*.6),loud,{soft:.006,drop:.3});knock(d,(t+turn*.03)%seconds,240+own[c][1]*180,.02,loud*.42,{soft:.001});knock(d,t,900+own[c][1]*700,.006,loud*.26)
      const from=Math.floor(t*rate),long=Math.floor(turn*.36*rate)
      for(let i=0;i<long;i++)hiss[(from+i)%n]+=(roll()*2-1)*loud*Math.sin(Math.PI*i/long)**2
    }
    level(d);add(d,level(band(hiss,plant==='side'?900:1500,.7)),plant==='side'?.45:.36)
    if(plant==='side'){const floats=Math.round(16+length/12)*rounds,slap=new Float32Array(n);for(let i=0;i<floats;i++)knock(slap,i*seconds/floats,120,.03,.7+roll()*.5,{hiss:2.4,soft:.012,roll});add(d,level(low(slap,1300)),.6)}
    else blades(d,rounds*4,roll,.3)
    if(plant==='mixed')tone(d,430,.012,[1,.4])
    return level(high(d,38))
  }
  const rounds=Math.max(4,Math.round(4/turn)),n=Math.round(rounds*turn*rate),d=low(noise(n,roll),mix(260,140,Math.min(1,big))),fan=band(noise(n,roll),m.light?620:mix(430,240,Math.min(1,big)),.8),jet=high(low(noise(n,roll),3800),1300)
  // Fans that press air into the boilers, the hum of the casing and the teeth of the gears
  level(d);add(d,level(fan),plant==='nuclear'?.15:.35+.4*load*(m.light?1.2:.8));add(d,level(jet),(m.light?.16:.07)*load)
  blades(d,rounds*(length>200?4:3),roll,.32)
  const gear=(length>200?250:190)/turn*(1+(roll()-.5)*.12)
  if(m.geared||plant==='nuclear')tone(d,gear,.018*(.4+load),[1,.35,.12])
  if(plant==='electric'){tone(d,100*mix(.45,1,load),.05,[1,.45,.3,.12]);tone(d,1210*mix(.45,1,load),.007)}
  if(!m.geared&&plant==='turbine')tone(d,rpm/60*31,.02,[1,.4])
  return level(d)
}
/** The blades of a screw as they pass the hull. */
function blades(d,beats,roll,loud){
  const n=d.length,wash=low(noise(n,roll),190),bubbles=band(noise(n,roll),740+roll()*310,.65)
  each(wash,p=>(.5+.5*Math.cos(TAU*beats*p))**3)
  wander(bubbles,roll,7,.58)
  each(bubbles,p=>.28+.72*(.5+.5*Math.cos(TAU*beats*p-.85))**2)
  add(d,level(wash),loud)
  return add(d,level(bubbles),loud*.42)
}
/** A pulse jet has no recording of its own: its bursts, hz a second, cut up the roar of another jet. */
function beaten(d,hz){
  if(!d)return
  const turns=Math.round(hz*d.length/rate)
  each(d,p=>.15+Math.max(0,Math.sin(TAU*((p*turns)%1)))**2)
  return level(d)
}
function jet(load,name,burn,passes){
  const real=burn==='rocket'&&load?loopOf('rocket',name):burn==='pulse'?beaten(loopOf('jet',name+load),45):(passes&&passes<40?loopOf('rotor',name+load,clamp(passes/recordings.rotor?.hz,.75,1.35)):!passes&&loopOf(load?'jet':'jet-idle',name+load,.94+.12*dice(name)()))
  if(real)return real
  const roll=dice(name+'jet'+load),n=rate*4,rpm=mix(3000,8700,load),d=low(noise(n,roll),mix(500,2400,load)),deep=band(noise(n,roll),mix(120,210,load),.7),tear=high(low(noise(n,roll),5200),1100)
  wander(deep,roll,2,.22);wander(tear,roll,12,.54);wander(d,roll,4,.16)
  level(d);add(d,level(deep),.9);add(d,level(tear),.3*load)
  tone(d,rpm/60*27,.05,[1,.2]);tone(d,rpm/60,.03,[1,.3])
  // A pulse jet fires about 45 times a second.
  if(burn==='pulse')each(d,p=>.15+Math.max(0,Math.sin(TAU*((p*180)%1)))**2)
  // The blades of a rotor beat, those of a fast airscrew hum.
  if(passes){const turns=Math.max(1,Math.round(passes*4));if(passes<40)each(d,p=>.45+Math.max(0,Math.sin(TAU*((p*turns)%1)))**3);else tone(d,passes,.16,[1,.6,.4,.2])}
  return level(d)
}
/**
 * The sound of one vehicle: loops {data, copies, idle, run, slow, fast}. idle and run are how loud it is standing and under way, slow and fast how quickly it is
 * played then. drive comes from src/motors.js, name keeps two vehicles of one type a little apart.
 */
export function motorLoops(m,name=m.soundId||'',passing=false){
  // What comes by in a battle is under way already and far off, so one loop does.
  const list=[],put=(make,idle,run,slow=1,fast=1,copies=1)=>{if(!passing||!list.length&&run)return list[list.push({data:make(),idle:passing?0:idle,run,slow,fast,copies})-1]}
  const roll=()=>m.tank&&rollingLoops(m,name,put)
  if(m.drive==='motor'){
    const all=m.engines.reduce((sum,e)=>sum+e.count,0),sea=m.at==='sea',cruise=sea?.92:m.at==='air'?.88:.82
    for(const e of m.engines){
      const run=e.rpm*cruise,loud=clamp((e.litres*e.count)**.13*.62,.45,1)*Math.sqrt(e.count/all),copies=Math.min(e.count,4)
      put(()=>cylinders(e,e.idle,0,name,m),loud*.62,0,1,1.9,copies);put(()=>cylinders(e,run,1,name,m),0,loud,.5,1,copies)
    }
    // Few tanks were recorded. Under the recording each keeps the beat of its own engine.
    if(m.tank&&!passing&&has(m.engines[0].diesel?'tank-diesel':'tank-petrol'))for(const e of m.engines)put(()=>cylinders(e,e.rpm*cruise,1,name,m,true),0,.38,.5,1)
    roll()
    if(m.car)put(()=>road(name),0,.18,.28,1)
    if(sea)put(()=>water(m.length,.8,name),.12,.5)
    if(m.at==='rail')railLoops(m,name,put)
  }else if(m.drive==='steam'){
    const loud=clamp(.55+m.length/500,.55,.95)
    put(()=>steam(m,0,name),loud*.6,0,1,1.8);put(()=>steam(m,1,name),0,loud,.5,1);put(()=>water(m.length,m.light?1:.6,name),.14,.5)
    if(m.sails)hullLoops({drive:'rig',length:m.length},name,put,passing)
  }else if(m.drive==='jet'&&m.geared){put(()=>turbine(0,name),.5,0,1,1.6);put(()=>turbine(1,name),0,.85,.55,1);roll();if(m.at==='sea')put(()=>water(m.length,1,name),.12,.5)}
  else if(m.drive==='jet'){put(()=>jet(0,name,m.burn,m.beat),.5,0,1,1.7,m.count);put(()=>jet(1,name,m.burn,m.beat),0,1,.55,1,m.count)}
  else if(m.drive==='rail')railLoops(m,name,put)
  else if(m.drive==='glide'){hullLoops(m,name,put,passing)}
  else hullLoops(m,name,put,passing)
  // Shape the primary voice at rest and in motion. Wheels, tracks and wash
  // keep their own acoustic layers, including the timing of the locomotive.
  if(name&&!/^(march|ride|event)$/.test(m.drive)){
    const voice=vehicleVoice(name)
    for(const {data} of list.slice(0,2)){
      let energy=0
      for(const v of data)energy+=v*v
      for(const {hz,q,db} of voice)add(data,band(data.slice(),hz,q),10**(db/20)-1)
      level(data,Math.sqrt(energy/data.length))
    }
  }
  return list
}
export const loopRate=rate
/** Tones of a steam whistle or horn. Ships of 200 m and more sound between 70 and 200 Hz, small ones higher, as the rules for whistles ask (33 CFR 86.01). */
export const hornOf=(length,name)=>{const k=dice(name+'horn'),low=length>=200?mix(125,78,clamp((length-200)/120,0,1)):length>=75?mix(280,140,(length-75)/125):mix(520,300,clamp(length/75,0,1)),f=low*(.95+k()*.1);return k()<.45?[f,f*1.26,f*1.5]:k()<.6?[f,f*1.19]:[f]}

/** The recorded horn of a ship, lower for a longer one, or nothing. */
export function hornSound(m,name){
  if(!has('ship-horn'))return
  const tune=clamp(hornOf(m.length,name)[0]/recordings['ship-horn'].hz,.6,1.6),d=new Float32Array(Math.ceil(rate*5/Math.max(1,tune)))
  lay(d,'ship-horn',0,1,{seed:dice(name)()*9,tune});return strike(d,.2)
}
// A worker works the loops out, so that the picture does not falter, or this page itself where there is none.
const kept=new Map(),waiting=new Map()
let worker,asked=0
const told=new Set()
async function work(m,name,passing){
  const names=needs(m)
  await prepare(names)
  return new Promise(done=>{
    const here=()=>done(motorLoops(m,name,passing))
    try{
      if(worker===undefined){
        worker=new Worker(new URL('./motorWorker.js',import.meta.url),{type:'module'})
        told.clear()
        worker.onmessage=({data:[id,loops]})=>{waiting.get(id)?.done(loops);waiting.delete(id)}
        worker.onerror=()=>{worker=null;for(const {here} of waiting.values())here();waiting.clear()}
      }
      if(!worker)return here()
      waiting.set(++asked,{done,here})
      // The worker cannot decode the recordings, so it is given each of them once.
      const files=names.filter(n=>rawOf(n)&&!told.has(n)).map(n=>[n,rawOf(n)]);files.forEach(([n])=>told.add(n))
      worker.postMessage([asked,m,name,passing,files])
    }catch{worker=null;here()}
  })
}
/** All loops of a vehicle, for motor(). */
export const allLoops=(m,name=m.soundId)=>work(m,name,false)
/** The loops of a vehicle that comes by, or nothing as long as they are being made. Ask again a moment later. */
export function passingLoops(m,name=m.soundId){
  const loops=kept.get(name)
  if(!kept.has(name)){kept.set(name,null);if(kept.size>12)kept.delete(kept.keys().next().value);work(m,name,true).then(loops=>kept.set(name,loops));return}
  if(loops){kept.delete(name);kept.set(name,loops)}
  return loops
}
/** Plays it. out: {audio, to}, where to is the place it is led to. Has to be made after the press of a button. */
export function motor(m,{audio,to},name=m.soundId||'',{loops,passing,alive,turned=0}={}){
  const out=audio.createGain(),dull=audio.createBiquadFilter(),side=audio.createStereoPanner?.(),nodes=[]
  dull.frequency.value=16000;out.gain.value=0
  const from=(passing||loops||motorLoops(m,name)).map(l=>{
    const gain=audio.createGain(),buffer=audio.createBuffer(1,l.data.length,rate);buffer.copyToChannel(l.data,0);gain.gain.value=0;gain.connect(dull)
    const roll=dice(name+nodes.length),sources=Array.from({length:l.copies},(_,i)=>{const s=audio.createBufferSource(),off=l.copies>1?1+(roll()-.5)*.016:1,from=l.turns?turned/l.turns%buffer.duration:roll()*buffer.duration;s.buffer=buffer;s.loop=true;s.connect(gain);s.start(0,from);nodes.push(s);return {s,off}})
    // Different layer envelopes keep the same loud event from recurring on every lap.
    const phase=roll()*TAU,pace=.68+roll()*.72,depth=l.turns?0:l.idle&&l.run?.15:.07
    return {...l,gain,sources,phase,pace,depth}
  })
  dull.connect(out);(side?out.connect(side):out).connect(to)
  const slow=m.engines?.[0].big||/steam|rail/.test(m.drive)?1.8:m.drive==='jet'?2.4:1,tank=!!m.tracks,wait=/motor|steam|jet|rail/.test(m.drive)?1.1+slow*.9:0
  // The loop with the beats of a steam locomotive stands still with the wheels. wheel follows it: turns so far, the speed it has and the one it is going to, since when.
  const beats=from.find(l=>l.turns),wheel={turns:turned,from:0,to:0,at:performance.now()},ease=.05
  function rolled(){const s=(performance.now()-wheel.at)/1000,left=(wheel.from-wheel.to)*Math.exp(-s/ease);return [wheel.turns+(wheel.to*s+((wheel.from-wheel.to)-left)*ease)*beats.turns,wheel.to+left]}
  // speed: 0 stopped, 1 idling, 2 under way. The sound follows it step by step.
  let speed=0,want=0,timer=0,since=0,drift=0,pitch=1,still=0,before=audio.currentTime
  function step(first){
    if(alive&&!alive())return stop()
    // On a busy device the steps come late, and then have to be larger.
    const now=audio.currentTime,dt=first?.06:clamp(now-before,.02,.4)
    before=now
    since+=dt
    if(want===2&&speed>=1&&since<wait);else speed+=clamp(want-speed,-dt/(slow*(speed>1?.9:.7)),dt/(speed<1?slow*.8:slow*1.5))
    drift+=(Math.sin(since*.7)*.5+Math.sin(since*1.9+1)*.5-drift)*.05
    const go=clamp(speed-1,0,1)*(tank?1-.16*(drift+1)*.5:1-.012*drift),k=clamp((go-.12)/.4,0,1),turn=Math.min(1,speed)
    for(const l of from){
      const crank=l.idle&&speed<1&&!l.run?Math.max(.25,turn):1,fade=l.idle&&l.run?mix(l.idle,l.run,go):l.idle?l.idle*Math.cos(k*Math.PI/2):l.run*(l.slow<.4?Math.sqrt(go):Math.sin(k*Math.PI/2))
      const time=since*l.pace,pressure=1+l.depth*(.6*Math.sin(time+l.phase)+.4*Math.sin(time*2.39-l.phase))
      l.gain.gain.setTargetAtTime(channels.machinery.volume*fade*pressure*Math.min(1,turn*1.4),now,.05)
      const play=(l.idle&&l.run?mix(l.slow,l.fast,go):l.idle?mix(l.slow,l.fast,go)*crank:mix(l.slow,l.fast,go)*(l.turns?Math.min(1,go/.1):1))*pitch*(passing||!m.length?1:Math.sqrt(sailingSpeed))
      if(l===beats){const [turns,rate]=rolled();Object.assign(wheel,{turns,from:rate,to:play,at:performance.now()})}
      for(const {s,off} of l.sources)s.playbackRate.setTargetAtTime(play*off,now,first?.001:.05)
    }
    if(!want&&speed<=0){if(still++>4)stop()}else still=0
  }
  function stop(){clearInterval(timer);timer=0;for(const s of nodes)try{s.stop()}catch{}(side||out).disconnect();made.on=false;made.ended=true}
  function horn(){
    const real=hornSound(m,name)
    if(real)return say(real)
    const at=audio.currentTime+.05,tones=hornOf(m.length,name),long=m.length>150?2.1:1.3
    for(const f of tones)for(const [part,loud] of [[1,.5],[2,.34],[3,.2],[4,.1],[5,.05]]){
      const o=audio.createOscillator(),g=audio.createGain();o.frequency.setValueAtTime(f*part*.94,at);o.frequency.exponentialRampToValueAtTime(f*part,at+.18)
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(loud*.3/tones.length,at+.16);g.gain.setValueAtTime(loud*.3/tones.length,at+long);g.gain.exponentialRampToValueAtTime(.0005,at+long+.5)
      o.connect(g).connect(out);o.start(at);o.stop(at+long+.6);nodes.push(o);o.onended=()=>g.disconnect()
    }
  }
  /** What is heard once at the start: the pipe and the bell of a ship, a torpedo that leaves its tube. */
  function intro(){
    const d=cryOf(m,name)||introOf(m,name);if(d)say(d)
  }
  function say(d){
    const s=audio.createBufferSource(),buffer=audio.createBuffer(1,d.length,rate);buffer.copyToChannel(d,0);s.buffer=buffer;s.connect(out);s.start(audio.currentTime+.1);nodes.push(s)
  }
  const made={
    on:true,ended:false,
    /** Turns of the driving wheels of a steam locomotive, as far as they are heard now. */
    turns:beats&&(()=>{if(made.ended)return wheel.turns;const [turns,rate]=rolled();return turns-rate*beats.turns*(audio.outputLatency||0)}),
    /** Starts, idles for a moment and gets under way. What passes in a battle is under way at once. */
    start(){want=2;since=0;if(passing)speed=2;else{out.gain.setTargetAtTime(1,audio.currentTime,.02);if(m.horn)horn();else intro()}step(true);timer||=setInterval(step,60)},
    /** Runs down. at once: is cut off within a moment. */
    stop(quick){want=0;made.on=false;if(quick){out.gain.setTargetAtTime(0,audio.currentTime,.05);clearInterval(timer);setTimeout(stop,250)}},
    /** Where it is heard: far in metres, pan from -1 to 1, tune above 1 while it comes closer. */
    place(far,pan=0,tune=1){const now=audio.currentTime;pitch=tune;out.gain.setTargetAtTime(1/(1+(far/130)**1.25),now,.12);dull.frequency.setTargetAtTime(Math.max(300,16000/(1+far/220)),now,.12);side?.pan.setTargetAtTime(clamp(pan,-.8,.8),now,.12)}
  }
  return made
}
