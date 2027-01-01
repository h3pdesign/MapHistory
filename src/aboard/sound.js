import {gunSound} from '../gunSound.js'
import {onEffects} from '../effects.js'
import {lay,loopOf} from '../recorded.js'
import {prepare} from '../recordingFiles.js'
import {knock,level,rate,wash} from '../soundTools.js'

/** What one hears on deck: the water along the hull, the wind in the rigging, steps on wood and steel, and the guns. */
export function deckSound(){
  const loops={},steps=new Map();let on=false,live=false,want=[0,0,0],height=6
  // The way to the loudspeaker is laid at the first press.
  const heard=()=>live?gunSound.out():{}
  const buffer=(audio,d)=>{const b=audio.createBuffer(1,d.length,rate);b.getChannelData(0).set(d);return b}
  function start(){
    const {audio,to}=heard();if(!audio||loops.sea)return
    for(const [name,data,tune] of [['sea',loopOf('wake','bismarck-deck',.92)||wash(251,.8,'bismarck-deck'),1],['wind',loopOf('wind','bismarck-deck',.95),1]]){
      if(!data)continue
      const source=audio.createBufferSource(),gain=audio.createGain(),tone=audio.createBiquadFilter();source.buffer=buffer(audio,data);source.loop=true;source.playbackRate.value=tune;gain.gain.value=0;tone.type='lowpass';tone.frequency.value=9000
      source.connect(tone).connect(gain).connect(to);source.start();loops[name]={source,gain,tone}
    }
    mix()
  }
  function mix(){
    const {audio}=heard();if(!audio)return
    const now=audio.currentTime,[sea,wind]=want,up=Math.min(1,Math.max(0,(height-6)/24))
    loops.sea?.gain.gain.setTargetAtTime(on?sea*(1-.72*up):0,now,.5);loops.sea?.tone.frequency.setTargetAtTime(7000-4800*up,now,.5);loops.wind?.gain.gain.setTargetAtTime(on?wind*(.45+.55*up):0,now,.5)
  }
  const forget=onEffects(()=>{if(!gunSound.on)on=false;mix()})
  return {
    get on(){return on&&gunSound.on},
    /** Has to follow a press. */
    async set(value){
      on=value;if(!on){mix();gunSound.hush();return}
      if(!gunSound.on)gunSound.toggle();live=gunSound.ready(true)||live
      await prepare(['wake','wind','step']);if(on)start();mix()
    },
    weather(sea,wind){want=[sea,wind];mix()},
    /** How high above the water one stands. */
    at(y){if(Math.abs(y-height)>1.5){height=y;mix()}},
    step(fast,wood){
      const {audio,to}=heard();if(!on||!audio)return
      const key=(wood?'w':'s')+Math.floor(Math.random()*4);let b=steps.get(key)
      if(!b){const d=new Float32Array(rate*.45);if(!lay(d,'step',.01,1,{seed:steps.size*13+5,tune:wood?.9:1.12}))knock(d,.01,wood?95:140,.03,1,{soft:.002,drop:.3});if(!wood){knock(d,.012,610,.05,.16);knock(d,.014,1430,.03,.1)}level(d,.16);steps.set(key,b=buffer(audio,d))}
      const source=audio.createBufferSource(),gain=audio.createGain();source.buffer=b;source.playbackRate.value=.94+Math.random()*.12;gain.gain.value=fast?.34:.22;source.connect(gain).connect(to);source.start()
    },
    shot({cal,delay,far,pan}){if(on)gunSound.play({cal,naval:true,delay,far,pan})},
    dispose(){on=false;forget();for(const l of Object.values(loops)){try{l.source.stop()}catch{}l.gain.disconnect()}gunSound.hush()}
  }
}
