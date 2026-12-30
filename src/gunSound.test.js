import test from 'node:test'
import assert from 'node:assert/strict'

// A stand-in for the sound of a browser, which only notes what is asked of it.
const calls=[],param=()=>({value:0,setValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){this.value=v}})
const node=()=>new Proxy({},{get:(o,k)=>o[k]??=k==='connect'?to=>to:param()})
class Context{
  state='suspended';sampleRate=8000;currentTime=0;destination=node()
  constructor(){calls.push('made')}
  createBuffer(n,length){const d=new Float32Array(length);return {getChannelData:()=>d}}
  createGain(){return node()}createDynamicsCompressor(){return node()}createConvolver(){return node()}
  async resume(){calls.push('resume');this.state='running'}
  async suspend(){this.state='suspended'}
}
test('a pressed button is heard on a silent iPhone, a battle only once its loudspeaker is switched on',async()=>{
  const kept={},heard={},session={type:'auto'}
  Object.defineProperty(globalThis,'navigator',{value:{audioSession:session},configurable:true})
  Object.assign(globalThis,{AudioContext:Context,localStorage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},document:{hidden:false,addEventListener:(k,f)=>{heard[k]=f}},addEventListener:(k,f)=>{heard[k]=f}})
  const {gunSound}=await import('./gunSound.js')
  assert.ok(gunSound.ready(true))
  assert.equal(session.type,'playback')
  // It starts within the press itself, before anything else is waited for.
  assert.deepEqual(calls,['made','resume'])
  gunSound.ready();assert.equal(session.type,'auto')
  gunSound.toggle();assert.equal(gunSound.ready(true),false)
  gunSound.toggle();gunSound.ready();assert.equal(session.type,'playback')
  gunSound.out().audio.state='interrupted';heard.pointerup()
  assert.equal(gunSound.out().audio.state,'running')
  const {setEffectsVolume,setEffects}=await import('./effects.js')
  const {master}=gunSound.out()
  setEffectsVolume(.25)
  assert.equal(master.gain.value,.68*.25)
  assert.equal(kept['maphistory.volume'],undefined)
  setEffects(false)
  assert.equal(master.gain.value,0)
  gunSound.hush()
  setEffects(true)
  setEffectsVolume(.5)
  assert.equal(master.gain.value,0)
  gunSound.ready()
  assert.equal(master.gain.value,.68*.5)
})
