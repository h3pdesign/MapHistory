import {vehicleVoice} from '../soundTools.js'
import {fetch} from '../files.js'

// Plays the recording of a car (src/cars/recordings.js). Loaded only once its engine is started.
const kept=new Map()
/** The recording, or nothing where it does not come, so that the calculated sound can take its place. */
export async function recordingOf({audio},{id}){
  if(!kept.has(id))kept.set(id,(async()=>{const answer=await fetch(`./carsounds/${id}.mp3`);if(!answer.ok)throw Error(answer.status);return audio.decodeAudioData(await answer.arrayBuffer())})())
  try{return await kept.get(id)}catch{kept.delete(id)}
}
/** Plays it: once, or with a part that repeats until stop(). alive() giving false stops it, done() is called at the end. */
export function playRecording(buffer,{loop,id},{audio,to},{voiceId,alive,done}){
  const s=audio.createBufferSource(),gain=audio.createGain()
  s.buffer=buffer
  if(loop)[s.loop,s.loopStart,s.loopEnd]=[true,...loop]
  const watch=setInterval(()=>{if(!alive())s.stop()},200)
  s.onended=()=>{clearInterval(watch);gain.disconnect();done()}
  // Keep the original file, speed and loop points. Apply a lighter version of
  // this vehicle's body resonance at playback, including for a sister car.
  let previous=s
  for(const {hz,q,db} of vehicleVoice(voiceId||'car-'+id)){
    const body=audio.createBiquadFilter()
    body.type='peaking';body.frequency.value=hz;body.Q.value=q;body.gain.value=db*.45
    previous.connect(body);previous=body
  }
  previous.connect(gain).connect(to);s.start(audio.currentTime+.03)
  // Switched off, an engine still turns for a moment and runs slower.
  return {start(){},stop(){const now=audio.currentTime;gain.gain.setTargetAtTime(0,now+.1,.16);s.playbackRate.setTargetAtTime(.45,now,.35);s.stop(now+1)}}
}
