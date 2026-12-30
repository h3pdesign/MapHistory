// Music and effects have separate levels. Carry forward the old shared setting on first use.
const read=key=>{try{return localStorage.getItem('maphistory.'+key)}catch{}}
const save=(key,value)=>{try{localStorage.setItem('maphistory.'+key,value)}catch{}}
const saved=Number(read('effectsVolume')??read('volume')??.5)
export const effects={on:read('gunSound')!=='off',volume:saved>=0&&saved<=1?saved:.5}
const listeners=new Set
export function onEffects(fn){
  listeners.add(fn)
  fn()
  return ()=>listeners.delete(fn)
}
export function setEffects(on){
  effects.on=!!on
  save('gunSound',on?'on':'off')
  for(const fn of listeners)fn()
}
export function setEffectsVolume(value){
  if(!Number.isFinite(value))return
  effects.volume=Math.max(0,Math.min(1,value))
  save('effectsVolume',effects.volume)
  for(const fn of listeners)fn()
}

export const channels={}
for(const [id,fallback] of Object.entries({machinery:1,ambience:0,narration:.85})){
  const value=Number(read(id)??fallback)
  channels[id]={on:true,volume:value>=0&&value<=1?value:fallback}
}
export function level(id,value){
  if(!channels[id]||!Number.isFinite(value))return
  channels[id].volume=Math.max(0,Math.min(1,value))
  save(id,channels[id].volume)
  for(const fn of listeners)fn()
}
