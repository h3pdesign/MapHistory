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
