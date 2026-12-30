import {fetch,locate} from '../files.js'
import {gunSound} from '../gunSound.js'
import {music,setMusic} from '../music.js'

// The sounds of the machines in the museum of inventions. They are made in the browser, at the effects level. Only records are loaded.
let hiss=null,awake=false
const out=()=>{const all=awake&&gunSound.on&&gunSound.out();return all?.audio?{audio:all.audio,to:all.to}:null}
const noise=audio=>{
  if(hiss?.sampleRate!==audio.sampleRate){hiss=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  return hiss
}
const loudness=(audio,loud,at,long)=>{const g=audio.createGain();g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(loud,at+Math.min(.002,long*.15));g.gain.exponentialRampToValueAtTime(.0004,at+long);return g}
/** Has to be called from the press of a button, or the browser stays silent. */
export const wake=()=>{awake=gunSound.ready(true)||awake}
/** A knock of wood or metal: f tells how bright it is, long how many seconds it lasts. */
export function knock({f=1600,long=.05,loud=.6,q=1.6,delay=0}={}){
  const s=out();if(!s)return
  const {audio,to}=s,at=audio.currentTime+.005+delay,source=audio.createBufferSource(),band=audio.createBiquadFilter()
  source.buffer=noise(audio);band.type='bandpass';band.frequency.value=f;band.Q.value=q
  const tap=source.connect(band)
  tap.connect(loudness(audio,loud*.86,at,long)).connect(to)
  // The case resonates below the sharp contact noise.
  const body=audio.createBiquadFilter()
  body.type='bandpass';body.frequency.value=Math.max(90,f*.32);body.Q.value=q+2
  source.connect(body).connect(loudness(audio,loud*.55,at,long*1.65)).connect(to)
  source.start(at,Math.random());source.stop(at+long*1.65+.02)
}
/** A tone that dies away, such as a bell. */
export function ring({f=2000,long=.8,loud=.25,delay=0,type='sine'}={}){
  const s=out();if(!s)return
  const {audio,to}=s,at=audio.currentTime+.005+delay,source=audio.createOscillator()
  source.type=type;source.frequency.value=f
  source.connect(loudness(audio,loud,at,long)).connect(to);source.start(at);source.stop(at+long+.02)
}
/** The crackle of a spark or a hum that goes on. set(loud,rate) changes it, 0 is silence. */
export function steady({f=900,q=.8,tone=0}={}){
  let parts=null
  return {
    set(loud,rate=1){
      const s=out()
      if(!parts){
        if(!s||!loud)return
        const {audio,to}=s,source=tone?audio.createOscillator():audio.createBufferSource(),band=audio.createBiquadFilter(),level=audio.createGain()
        if(tone){source.type='sawtooth';source.frequency.value=tone}else{source.buffer=noise(audio);source.loop=true}
        band.type='bandpass';band.frequency.value=f;band.Q.value=q;level.gain.value=0
        source.connect(band).connect(level).connect(to);source.start();parts={audio,source,level}
      }
      parts.level.gain.setTargetAtTime(gunSound.on?loud:0,parts.audio.currentTime,.05)
      if(tone)parts.source.frequency.setTargetAtTime(tone*rate,parts.audio.currentTime,.08);else parts.source.playbackRate.setTargetAtTime(Math.max(.05,rate),parts.audio.currentTime,.08)
    },
    stop(){
      if(!parts)return
      const {audio,level,source}=parts
      level.gain.setTargetAtTime(0,audio.currentTime,.009)
      source.stop(audio.currentTime+.06)
      parts=null
    }
  }
}
/** A record heard through a horn: only the middle of the tones gets through. speed(1) is as it was recorded, at 0 it stands still. */
export async function record(name){
  const s=out();if(!s)return null
  const answer=await fetch(locate('./music/'+name+'.mp3'));if(!answer.ok)throw Error('Music unavailable')
  const {audio,to}=s,sound=await audio.decodeAudioData(await answer.arrayBuffer()),source=audio.createBufferSource(),low=audio.createBiquadFilter(),high=audio.createBiquadFilter(),level=audio.createGain()
  if(music.on)setMusic(false)
  low.type='highpass';low.frequency.value=260;high.type='lowpass';high.frequency.value=3400;level.gain.value=0
  source.buffer=sound;source.loop=true;source.playbackRate.value=.05;source.connect(low).connect(high).connect(level).connect(to);source.start()
  return {
    speed(v){const now=audio.currentTime;source.playbackRate.setTargetAtTime(Math.max(.05,v),now,.04);level.gain.setTargetAtTime(gunSound.on&&v>.06?Math.min(1.5,v*1.5):0,now,.05)},
    stop(){source.stop();source.disconnect()}
  }
}
