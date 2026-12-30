import {artilleryShot,modelBore} from './artillerySound.js'
import {rate} from './soundTools.js'
import {bowSound,bowSounds} from './bowSound.js'
import {lockTime,rattleOf,shotOf,smallArms,workOf} from './smallArms.js'
import {siegeSound} from './siegeSound.js'
import {shotRate,tankShot} from './tankSound.js'
import {cannonRate,cannonShot,fuse,loudness} from './shipCannon.js'
import {effects,onEffects,setEffects} from './effects.js'
import {gunNeeds,has,lasts,lay,rocketShot,strike,version} from './recorded.js'
import {prepare} from './recordingFiles.js'

// The noise of guns: real recordings (src/recorded.js), placed near or far, left or right, with their echo over open land. Until a recording is there,
// or where there is none, the shot is worked out in the browser.
let quiet=true
function mixEffects(){
  if(!audio)return
  const p=master.gain,now=audio.currentTime
  p.cancelScheduledValues(now)
  p.setTargetAtTime(quiet||!effects.on?0:.68*effects.volume,now,.018)
}
let audio,master,white,brown,made=new Map(),wanted=false
onEffects(mixEffects)
const wake=()=>{if(audio&&audio.state!=='running'&&!document.hidden)audio.resume().catch(()=>{})}
export const gunSound={
  get on(){return effects.on},
  toggle(){wanted=!effects.on;setEffects(wanted);return wanted},
  /**
   * Has to be called from the press of a button, or the browser stays silent. asked: the button was pressed for its sound, which an iPhone on silent
   * then plays as it does a video. A battle that brings its sound along keeps quiet there, until its loudspeaker is switched on.
   */
  ready(asked=false){
    if(!this.on)return false
    try{if(navigator.audioSession)navigator.audioSession.type=asked||wanted?'playback':'auto'}catch{}
    if(!audio){const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return false;audio=new Audio();wake();wire(audio)
      // Battles stand still while the page is hidden, so the sea and the last shots stop with them.
      document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.suspend();else wake()})
      // An iPhone can stop the sound after a call or a change of app, and lets it go on only with a touch.
      for(const kind of ['pointerup','click'])addEventListener(kind,wake,true)
    }
    wake()
    prepareGuns()
    if(quiet){quiet=false;mixEffects()}
    return true
  },
  play(sound){if(audio&&this.on)noise(audio,audio.currentTime+.02+sound.delay,sound)},
  /** Muskets or rifles of a year from one side of a field, for src/battleSound.js. */
  rattle(sound){if(audio&&this.on)muskets(audio,audio.currentTime+.02,sound)},
  /** What the sea in src/battleSound.js and the engines of src/motorSound.js are led to, once ready() was called. */
  out:()=>({audio,master,to:wire.to[0]}),rumble:()=>brown,
  hush(){quiet=true;mixEffects()}
}
/** The way from the guns to the ear. Given apart, so that a script can listen to it without a loudspeaker. */
export function wire(context){
  const rate=context.sampleRate,buffer=(seconds,fill)=>{const b=context.createBuffer(1,rate*seconds,rate);fill(b.getChannelData(0));return b}
  white=buffer(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1})
  brown=buffer(4,d=>{let low=0;for(let i=0;i<d.length;i++){low=(low+.03*(Math.random()*2-1))/1.03;d[i]=low*5}})
  made=new Map()
  master=context.createGain()
  const press=context.createDynamicsCompressor(),far=context.createConvolver(),wet=context.createGain()
  // Keep the leading edge of each hit, then settle quickly enough for the next one.
  press.threshold.value=-16;press.knee.value=12;press.ratio.value=5;press.attack.value=.004;press.release.value=.19
  // Different reflections at each ear. Leave the direct sound clear before the first bounce.
  const room=context.createBuffer(2,Math.floor(rate*2.7),rate)
  for(let channel=0;channel<2;channel++){
    const d=room.getChannelData(channel)
    let low=0
    for(let i=0;i<d.length;i++){
      const t=i/rate-.032-channel*.006
      if(t<0)continue
      low+=(.035+.23*Math.exp(-t*4))*(Math.random()*2-1-low)
      d[i]=low*Math.exp(-t*2.4)*Math.min(1,t/.045)
    }
    for(const [delay,gain] of [[.052,.85],[.097,-.61],[.161,.45],[.29,-.32]]){
      const offset=Math.round((delay+channel*.009)*rate)
      for(let i=0;i<rate*.009;i++)d[offset+i]+=gain*(Math.random()-.5)*Math.exp(-i/(rate*.002))
    }
  }
  far.buffer=room
  wet.gain.value=.32
  if(context===audio)master.gain.value=0
  press.connect(master);far.connect(wet).connect(press);master.connect(context.destination)
  wire.to=[press,far]
}
let asked=0
/** Loads the recordings of guns, bows and engines. Called as soon as a model that can shoot is shown, so that the first shot is a real one. */
export const prepareGuns=()=>{if(performance.now()-asked>20000||!asked){asked=performance.now()||1;return prepare(gunNeeds)}}
// Distance makes a shot softer, duller and a little later. It is less late than in nature, so that sound and flash still belong together.
const lag=far=>Math.min(1.1,far/900)
function place(context,loud,far,pan,wet=1){
  const out=context.createGain(),distance=Math.max(0,far),haze=distance/(distance+450)
  out.gain.value=loud/(1+distance/420)
  let end=out
  if(distance){
    const dull=context.createBiquadFilter()
    dull.frequency.value=Math.min(context.sampleRate*.45,Math.max(300,12000/(1+distance/115)))
    dull.Q.value=-3;end=end.connect(dull)
  }
  // Direct sound stays with the object. Send a softer, broader return into
  // the shared echo. The distant field contains proportionally more reflections.
  const spread=(node,where)=>{
    if(!where||!context.createStereoPanner)return node
    const side=context.createStereoPanner();side.pan.value=Math.max(-.9,Math.min(.9,where))
    return node.connect(side)
  }
  spread(end,pan).connect(wire.to[0])
  const send=context.createGain();send.gain.value=wet*(.66+.6*haze)
  end.connect(send).connect(wire.to[1])
  // One early reflection reaches the opposite side before the diffuse tail.
  if(pan&&context.createStereoPanner&&context.createDelay){
    const bounce=context.createDelay(.1),gain=context.createGain()
    bounce.delayTime.value=.023+.046*haze+Math.random()*.011
    gain.gain.value=.09+.055*haze
    spread(end.connect(bounce).connect(gain),-pan*.65).connect(wire.to[0])
  }
  return out
}
/** A sound that was worked out sample by sample, kept for the next time. */
function kept(context,name,draw,rate=context.sampleRate){
  name+=' '+version
  if(!made.has(name)){
    const data=draw(rate),b=context.createBuffer(1,data.length,rate)
    b.copyToChannel(data,0)
    // Different barrels and shot weights can otherwise retain hundreds of long tails.
    if(made.size>=96)made.delete(made.keys().next().value)
    made.set(name,b)
  }
  return made.get(name)
}
function run(context,at,buffer,to,last=true,tune=1){
  const s=context.createBufferSource();s.buffer=buffer;s.playbackRate.value=tune*(.96+Math.random()*.08)
  s.connect(to);s.start(at);if(last)s.onended=()=>to.disconnect()
}
// The recording for a sound of src/bowSound.js or src/siegeSound.js: name, tune, seconds, strength
const handled={arrow:['bow',1,.8,.12],bolt:['bow',.8,.7,.16],hit:['arrow-hit',1,.4,.1],clash:['sword',1,1.2,.13],click:['ratchet',1.1,.12,.06],latch:['ratchet',1.2,.14,.06],snap:['catapult',1,2.2,.3],thud:['thud',.8,1.4,.3]}
function played(context,t,out,kind,{wood,big}){
  const h=handled[kind]
  if(!h||!has(h[0]))return false
  const [file,tune,long,want]=h,n=any(),pitch=tune*(wood?1.15-.4*big:1)
  run(context,t,kept(context,`${kind} ${n} ${pitch.toFixed(2)}`,()=>{const d=new Float32Array(Math.ceil(Math.min(long,lasts(file,n,pitch))*rate));lay(d,file,0,1,{seed:n,tune:pitch,long});return strike(d,want)},rate),out)
  return true
}
// Of each sound there are three, so that no shot is quite like the one before.
const any=()=>1+Math.floor(Math.random()*3)
function muskets(context,at,{year=1800,far=0,pan=0,loud=1}){
  const n=any();run(context,at+lag(far),kept(context,`${year} ${n}`,rate=>rattleOf(year,rate,n)),place(context,loud,far*.6,pan,.35))
}
function smallArm(context,at,name,{loud,far,pan}){
  const {kind,work}=smallArms[name],t=Math.max(context.currentTime,at-(lockTime[kind]||0))+lag(far),n=any(),out=place(context,loud,far,pan,.22)
  run(context,t,kept(context,kind+n,rate=>shotOf(kind,rate,n).data),out,!work)
  if(work)run(context,t+(work==='action'?.03:.55),kept(context,work+n,rate=>workOf(work,rate,n)),out)
}
function shipGun(context,at,gun,{loud,far,pan,tune}){
  const t=Math.max(context.currentTime,at-fuse[gun.lock])+lag(far),n=1+Math.floor(Math.random()*2)
  run(context,t,kept(context,`${gun.pounds} ${gun.make} ${gun.lock} ${n}`,()=>cannonShot(gun,n),cannonRate),place(context,loud*loudness(gun),far,pan,.3),true,tune)
}
function tankGun(context,at,cal,speed,{loud,far,pan,tune}){
  const mm=Math.round(cal*1000),n=1+Math.floor(Math.random()*2)
  run(context,Math.max(context.currentTime,at)+lag(far),kept(context,`tank ${mm} ${speed} ${n}`,()=>tankShot({mm,speed},n),shotRate),place(context,loud*1.5*Math.min(1.15,Math.max(.6,(mm/88)**.3)),far,pan,.45),true,tune)
}
/** One shot. tank: the gun of a tank, by cal and speed. gun: a gun of a ship under sail as src/shipCannon.js names it, with loud, far, pan and tune, how much higher than usual. arm: a musket, rifle or automatic arm of src/smallArms.js, which needs no more than loud, far and pan; its bang comes at the given time, the lock is heard before. cal: calibre in metres, black: old powder, which pushes more than it cracks, loud: 0 to 1, rocket: a howl in place of a bang, cold: a weapon without powder, which only swishes, or a sound of src/bowSound.js, wood: a sound of src/siegeSound.js, with big, the size of the engine from 0 to 1, and lasting in seconds, speed: that of the shell in m/s, a fast one cracks sharper, far: distance in metres, pan: -1 left to 1 right. */
export function noise(context,at,{arm,gun,tank,tune=1,cal,model,naval=false,black=false,loud=1,rocket=false,cold,speed=0,far=0,pan=0,wood,big=.3,lasting=1}){
  if(gun)return shipGun(context,at,gun,{loud,far,pan,tune})
  if(tank)return tankGun(context,at,cal,speed||700,{loud,far,pan,tune})
  if(arm)return smallArm(context,at,arm,{loud,far,pan})
  if((cal>=.02||modelBore(model))&&!wood&&!cold&&!rocket){
    const n=any(),bore=modelBore(model)??Math.round(cal*10000)/10000
    const key=['field',model,bore,black,naval,speed,n].join(':')
    const sample=kept(context,key,()=>artilleryShot({model,cal:bore,black,naval,speed},n),rate)
    return run(context,Math.max(context.currentTime,at)+lag(far),sample,place(context,loud,far,pan))
  }
  const t=Math.max(context.currentTime,at)+lag(far),size=Math.min(1,Math.sqrt(cal/.4)),out=place(context,loud,far,pan)
  const burst=(buffer,type,from,to,long,level,attack=.002,q=.7,delay=0)=>{
    const start=t+delay
    const s=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
    s.buffer=buffer;s.loop=true;f.type=type;f.Q.value=q
    f.frequency.setValueAtTime(from,start);f.frequency.exponentialRampToValueAtTime(to,start+long)
    g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+attack);g.gain.exponentialRampToValueAtTime(.0006,start+long)
    s.connect(f).connect(g).connect(out);s.start(start,Math.random()*1.5);s.stop(start+long+.02);return s
  }
  if(played(context,t,out,wood||cold,{wood,big}))return
  if(wood)return siegeSound(context,t,out,{white,brown},wood,{big,long:lasting})
  if(bowSounds.includes(cold))return bowSound(context,t,out,white,cold)
  if(cold){
    // A blade or shaft through the air
    const [from,to,long]=cold==='thrust'?[380,1300,.24]:[500,1900,.3]
    burst(white,'bandpass',from,to,long,.5,long*.35,1.6).onended=()=>out.disconnect();return
  }
  if(rocket&&has('rocket-by')){const n=any();return run(context,t,kept(context,'rocket:'+n,()=>rocketShot(n),rate),out)}
  if(rocket){burst(white,'bandpass',420,1500,1.5,.5,.12,2.2);burst(brown,'lowpass',900,140,1.9,.9,.05).onended=()=>out.disconnect();return}
  // 1 for about 700 m/s, and for guns whose shell has no speed given
  const snap=speed?Math.min(1.5,Math.max(.35,speed/700)):1
  const grain=.92+Math.random()*.16
  burst(white,'highpass',(black?1100:1900)*snap*grain,530,.038+size*.065,(black?.27:.52)*snap,.001)
  burst(white,'lowpass',(black?2450:4300)*snap*grain,135,.18+size*.58,.78,.004,.7,.002)
  burst(brown,'lowpass',(420-size*230)*grain,45,.5+size*2.6,1.25+size*.66,.011,.7,.007).onended=()=>out.disconnect()
}
