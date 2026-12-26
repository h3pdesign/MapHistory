import {music} from './music.js'

// The noise of guns, made in the browser: the crack of the shot, the push of air, the rumble and its echo over open land. Nothing is loaded.
const key='maphistory.gunSound'
let audio,master,white,brown
export const gunSound={
  get on(){try{return localStorage.getItem(key)!=='off'}catch{return true}},
  toggle(){const on=!this.on;try{localStorage.setItem(key,on?'on':'off')}catch{}if(!on)this.hush();return on},
  /** Has to be called from the press of a button, or the browser stays silent. */
  ready(){
    if(!this.on)return false
    if(!audio){const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return false;audio=new Audio();wire(audio)}
    if(audio.state!=='running')audio.resume()
    // As loud as the music is set, for the page has one volume.
    master.gain.cancelScheduledValues(audio.currentTime);master.gain.setValueAtTime(Math.sqrt(music.volume)*.55,audio.currentTime)
    return true
  },
  play(sound){if(audio&&this.on)noise(audio,audio.currentTime+.02+sound.delay,sound)},
  hush(){if(audio){const now=audio.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.08)}}
}
/** The way from the guns to the ear. Given apart, so that a script can listen to it without a loudspeaker. */
export function wire(context){
  const rate=context.sampleRate,buffer=(seconds,fill)=>{const b=context.createBuffer(1,rate*seconds,rate);fill(b.getChannelData(0));return b}
  white=buffer(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1})
  brown=buffer(4,d=>{let low=0;for(let i=0;i<d.length;i++){low=(low+.03*(Math.random()*2-1))/1.03;d[i]=low*5}})
  master=context.createGain()
  const press=context.createDynamicsCompressor(),far=context.createConvolver(),wet=context.createGain()
  press.threshold.value=-14;press.ratio.value=6;press.attack.value=.002;press.release.value=.3
  // The echo comes back dull, from several sides and later than the shot.
  far.buffer=buffer(3.6,d=>{let low=0;for(let i=0;i<d.length;i++){const s=i/rate,k=.02+.16*Math.exp(-s*2.4);low+=k*(Math.random()*2-1-low);d[i]=low*Math.exp(-s*1.5)*Math.min(1,s/.05)*(1+.9*Math.exp(-(((s-.42)/.05)**2))+.7*Math.exp(-(((s-.95)/.09)**2)))}})
  wet.gain.value=.55
  press.connect(master);far.connect(wet).connect(press);master.connect(context.destination)
  wire.to=[press,far]
}
/** One shot. cal: calibre in metres, black: old powder, which pushes more than it cracks, loud: 0 to 1, rocket: a howl in place of a bang. */
export function noise(context,at,{cal,black=false,loud=1,rocket=false}){
  const t=Math.max(context.currentTime,at),size=Math.min(1,Math.sqrt(cal/.4)),out=context.createGain()
  out.gain.value=loud;for(const to of wire.to)out.connect(to)
  const burst=(buffer,type,from,to,long,level,attack=.002,q=.7)=>{
    const s=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
    s.buffer=buffer;s.loop=true;f.type=type;f.Q.value=q
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+long)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack);g.gain.exponentialRampToValueAtTime(.0006,t+long)
    s.connect(f).connect(g).connect(out);s.start(t,Math.random()*1.5);s.stop(t+long+.02);return s
  }
  if(rocket){burst(white,'bandpass',420,1500,1.5,.5,.12,2.2);burst(brown,'lowpass',900,140,1.9,.9,.05).onended=()=>out.disconnect();return}
  burst(white,'highpass',black?900:1500,500,.05+size*.09,black?.35:.6)
  burst(white,'lowpass',black?2600:4200,110,.16+size*.6,.75)
  burst(brown,'lowpass',420-size*230,45,.5+size*2.6,1.3+size*.7,.008).onended=()=>out.disconnect()
  if(cal<.02)return
  const push=context.createOscillator(),g=context.createGain(),long=.22+size*.7
  push.frequency.setValueAtTime(150-size*70,t);push.frequency.exponentialRampToValueAtTime(30,t+long)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5+size*.5,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+long)
  push.connect(g).connect(out);push.start(t);push.stop(t+long+.02)
}
