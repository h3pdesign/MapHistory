import {bowSound,bowSounds} from './bowSound.js'
import {lockTime,rattleOf,shotOf,smallArms,workOf} from './smallArms.js'
import {siegeSound} from './siegeSound.js'
import {shotRate,tankShot} from './tankSound.js'
import {cannonRate,cannonShot,fuse,loudness} from './shipCannon.js'
import {music} from './music.js'

// The noise of guns, made in the browser: the crack of the shot, the push of air, the rumble and its echo over open land. Nothing is loaded.
const key='maphistory.gunSound'
let audio,master,white,brown,made=new Map(),wanted=false
const wake=()=>{if(audio&&audio.state!=='running'&&!document.hidden)audio.resume().catch(()=>{})}
export const gunSound={
  get on(){try{return localStorage.getItem(key)!=='off'}catch{return true}},
  toggle(){const on=!this.on;try{localStorage.setItem(key,on?'on':'off')}catch{}wanted=on;if(!on)this.hush();return on},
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
    // As loud as the music is set, for the page has one volume.
    master.gain.cancelScheduledValues(audio.currentTime);master.gain.setValueAtTime(Math.sqrt(music.volume)*.55,audio.currentTime)
    return true
  },
  play(sound){if(audio&&this.on)noise(audio,audio.currentTime+.02+sound.delay,sound)},
  /** Muskets or rifles of a year from one side of a field, for src/battleSound.js. */
  rattle(sound){if(audio&&this.on)muskets(audio,audio.currentTime+.02,sound)},
  /** What the sea in src/battleSound.js and the engines of src/motorSound.js are led to, once ready() was called. */
  out:()=>({audio,master,to:wire.to[0]}),rumble:()=>brown,
  hush(){if(audio){const now=audio.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.08)}}
}
/** The way from the guns to the ear. Given apart, so that a script can listen to it without a loudspeaker. */
export function wire(context){
  const rate=context.sampleRate,buffer=(seconds,fill)=>{const b=context.createBuffer(1,rate*seconds,rate);fill(b.getChannelData(0));return b}
  white=buffer(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1})
  brown=buffer(4,d=>{let low=0;for(let i=0;i<d.length;i++){low=(low+.03*(Math.random()*2-1))/1.03;d[i]=low*5}})
  made=new Map()
  master=context.createGain()
  const press=context.createDynamicsCompressor(),far=context.createConvolver(),wet=context.createGain()
  press.threshold.value=-14;press.ratio.value=6;press.attack.value=.002;press.release.value=.3
  // The echo comes back dull, from several sides and later than the shot.
  far.buffer=buffer(3.6,d=>{let low=0;for(let i=0;i<d.length;i++){const s=i/rate,k=.02+.16*Math.exp(-s*2.4);low+=k*(Math.random()*2-1-low);d[i]=low*Math.exp(-s*1.5)*Math.min(1,s/.05)*(1+.9*Math.exp(-(((s-.42)/.05)**2))+.7*Math.exp(-(((s-.95)/.09)**2)))}})
  wet.gain.value=.55
  press.connect(master);far.connect(wet).connect(press);master.connect(context.destination)
  wire.to=[press,far]
}
// Distance makes a shot softer, duller and a little later. It is less late than in nature, so that sound and flash still belong together.
const lag=far=>Math.min(1.1,far/900)
function place(context,loud,far,pan,wet=1){
  const out=context.createGain();out.gain.value=loud/(1+far/420)
  let end=out
  if(far){const dull=context.createBiquadFilter();dull.frequency.value=Math.max(260,9000/(1+far/110));end=end.connect(dull)}
  if(pan&&context.createStereoPanner){const side=context.createStereoPanner();side.pan.value=Math.max(-.8,Math.min(.8,pan));end=end.connect(side)}
  end.connect(wire.to[0])
  if(wet===1)end.connect(wire.to[1])
  else{const less=context.createGain();less.gain.value=wet;end.connect(less).connect(wire.to[1])}
  return out
}
/** A sound that was worked out sample by sample, kept for the next time. */
function kept(context,name,draw,rate=context.sampleRate){
  if(!made.has(name)){const data=draw(rate),b=context.createBuffer(1,data.length,rate);b.copyToChannel(data,0);made.set(name,b)}
  return made.get(name)
}
function run(context,at,buffer,to,last=true,tune=1){
  const s=context.createBufferSource();s.buffer=buffer;s.playbackRate.value=tune*(.96+Math.random()*.08)
  s.connect(to);s.start(at);if(last)s.onended=()=>to.disconnect()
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
export function noise(context,at,{arm,gun,tank,tune=1,cal,black=false,loud=1,rocket=false,cold,speed=0,far=0,pan=0,wood,big=.3,lasting=1}){
  if(gun)return shipGun(context,at,gun,{loud,far,pan,tune})
  if(tank)return tankGun(context,at,cal,speed||700,{loud,far,pan,tune})
  if(arm)return smallArm(context,at,arm,{loud,far,pan})
  const t=Math.max(context.currentTime,at)+lag(far),size=Math.min(1,Math.sqrt(cal/.4)),out=place(context,loud,far,pan)
  const burst=(buffer,type,from,to,long,level,attack=.002,q=.7)=>{
    const s=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
    s.buffer=buffer;s.loop=true;f.type=type;f.Q.value=q
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+long)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack);g.gain.exponentialRampToValueAtTime(.0006,t+long)
    s.connect(f).connect(g).connect(out);s.start(t,Math.random()*1.5);s.stop(t+long+.02);return s
  }
  if(wood)return siegeSound(context,t,out,{white,brown},wood,{big,long:lasting})
  if(bowSounds.includes(cold))return bowSound(context,t,out,white,cold)
  if(cold){
    // A blade or shaft through the air
    const [from,to,long]=cold==='thrust'?[380,1300,.24]:[500,1900,.3]
    burst(white,'bandpass',from,to,long,.5,long*.35,1.6).onended=()=>out.disconnect();return
  }
  if(rocket){burst(white,'bandpass',420,1500,1.5,.5,.12,2.2);burst(brown,'lowpass',900,140,1.9,.9,.05).onended=()=>out.disconnect();return}
  // 1 for about 700 m/s, and for guns whose shell has no speed given
  const snap=speed?Math.min(1.5,Math.max(.35,speed/700)):1
  burst(white,'highpass',(black?900:1500)*snap,500,.05+size*.09,(black?.35:.6)*snap)
  burst(white,'lowpass',(black?2600:4200)*snap,110,.16+size*.6,.75)
  burst(brown,'lowpass',420-size*230,45,.5+size*2.6,1.3+size*.7,.008).onended=()=>out.disconnect()
  if(cal<.02)return
  const push=context.createOscillator(),g=context.createGain(),long=.22+size*.7
  push.frequency.setValueAtTime(150-size*70,t);push.frequency.exponentialRampToValueAtTime(30,t+long)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5+size*.5,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+long)
  push.connect(g).connect(out);push.start(t);push.stop(t+long+.02)
}
