import {effects,onEffects} from './effects.js'
import {lay} from './recorded.js'
import {prepare} from './recordingFiles.js'
import {knock,level,rate} from './soundTools.js'

/** One footfall on steel, wood or stone: the recording of a step, tuned, with the ring of the floor below it. n: which of several. */
export function footfall(floor,n){
  const d=new Float32Array(rate*.45),[tune,low,loud,fade]={wood:[.9,95,1,.03],steel:[1.12,140,1,.03],stone:[1.22,165,.55,.018]}[floor]
  if(!lay(d,'step',.01,1,{seed:n*13+5,tune}))knock(d,.01,low,fade,loud,{soft:.002,drop:.3})
  if(floor==='steel'){knock(d,.012,610,.05,.16);knock(d,.014,1430,.03,.1)}
  if(floor==='stone'){knock(d,.011,1150,.012,.2);knock(d,.016,2300,.007,.1)}
  return level(d,.16)
}

/** The steps of who walks through a building, with its echo. echo: seconds until it has died away. They follow the switch for effects. */
export function stepSound({floor='stone',echo=.4}={}){
  let made=new Map(),audio,out
  const forget=onEffects(()=>out?.gain.setTargetAtTime(effects.on?.68*effects.volume:0,audio.currentTime,.02))
  // Steps worked out before the recording was there are made again with it.
  Promise.resolve(prepare(['step'])).then(()=>{made=new Map()},()=>{})
  function open(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return
    audio=new Audio();out=audio.createGain();out.gain.value=.68*effects.volume;out.connect(audio.destination)
    const room=audio.createConvolver(),wet=audio.createGain(),answer=audio.createBuffer(2,Math.ceil(audio.sampleRate*echo),audio.sampleRate)
    for(let c=0;c<2;c++){const d=answer.getChannelData(c);let low=0;for(let i=0;i<d.length;i++){const k=i/d.length;low+=(.55-.4*k)*(Math.random()*2-1-low);d[i]=low*(1-k)**3*Math.min(1,i/audio.sampleRate/.012)}}
    room.buffer=answer;wet.gain.value=.55;out.room=room;room.connect(wet).connect(out)
  }
  // An iPhone lets a page sound only from within a touch or a key, and a foot falls later than that.
  const wake=()=>{if(!effects.on)return;if(!audio)open();if(audio&&audio.state!=='running')audio.resume().catch(()=>{})},touches=['pointerup','touchend','keydown']
  for(const name of touches)document.addEventListener(name,wake,{capture:true,passive:true})
  return {
    step(fast){
      if(!effects.on)return
      wake();if(!audio)return
      const n=Math.floor(Math.random()*4);let b=made.get(n)
      if(!b){const d=footfall(floor,n);b=audio.createBuffer(1,d.length,rate);b.getChannelData(0).set(d);made.set(n,b)}
      const source=audio.createBufferSource(),gain=audio.createGain();source.buffer=b;source.playbackRate.value=.93+Math.random()*.14;gain.gain.value=fast?.5:.3
      source.connect(gain);gain.connect(out);gain.connect(out.room);source.start()
    },
    dispose(){forget();for(const name of touches)document.removeEventListener(name,wake,{capture:true});audio?.close().catch(()=>{});audio=null}
  }
}
