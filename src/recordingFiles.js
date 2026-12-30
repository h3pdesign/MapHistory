import {fetch} from './files.js'
import {has,put} from './recorded.js'
import {rate} from './soundTools.js'

// Loads the recordings of src/recordings.js for the website, each once and only when something is to be heard.
const coming=new Map(),raw=new Map()
async function load(name){
  const answer=await fetch(`./sounds/${name}.mp3`)
  if(!answer.ok)throw Error(answer.status)
  // Decodes at 32 kHz without a loudspeaker, so it needs no press of a button.
  const sound=await new OfflineAudioContext(1,1,rate).decodeAudioData(await answer.arrayBuffer()),data=sound.getChannelData(0)
  raw.set(name,data);put(name,data)
}
/** Comes back when all are there, or cannot be had. The calculated sounds then take their place. Asked again, it tries again. */
export function prepare(names){
  if(typeof OfflineAudioContext==='undefined')return Promise.resolve()
  return Promise.all(names.map(name=>{
    if(has(name))return
    if(!coming.has(name))coming.set(name,load(name).catch(()=>{}).finally(()=>coming.delete(name)))
    return coming.get(name)
  }))
}
/** The decoded files as they came, for the worker of src/motorSound.js, which cannot decode them. */
export const rawOf=name=>raw.get(name)
