// The size of the texts. scripts/text-size.mjs gives every font size in the style sheets the factor that is set here.
import {touchApp} from './app.js'

export const sizes=[1,1.15,1.3,1.5]
const key='orbiseum.textSize'
/** The step nearest to what the device asks for, never below the plain size. */
export const nearest=wish=>sizes.reduce((best,size)=>Math.abs(size-wish)<Math.abs(best-wish)?size:best)
// Browsers tell it by their standard size, 16 px unless the person changed it. iPhone and iPad have a size for all apps, 17 px at first.
function asked(){
  const probe=document.createElement('p'),phone='standalone' in navigator||touchApp
  probe.style.cssText='position:absolute;visibility:hidden;font:medium serif'
  if(phone)probe.style.font='-apple-system-body'
  document.body.append(probe)
  const size=parseFloat(getComputedStyle(probe).fontSize)
  probe.remove()
  return nearest(size/(phone?17:16))
}
let chosen='auto'
/** 'auto' or one of sizes. */
export const textSize=()=>chosen
export function setTextSize(value,keep=true){
  chosen=sizes.includes(+value)?+value:'auto'
  const size=chosen==='auto'?asked():chosen,{style}=document.documentElement
  if(size===1)style.removeProperty('--text-size')
  else style.setProperty('--text-size',size)
  document.documentElement.classList.toggle('largeText',size>=1.3)
  if(keep)try{localStorage.setItem(key,chosen)}catch{}
  // What is laid out by measuring, such as the maps and the strips of a museum, measures again.
  if(keep)dispatchEvent(new Event('resize'))
}
if(typeof document!=='undefined'){
  let saved
  try{saved=localStorage.getItem(key)}catch{}
  setTextSize(saved,false)
  // The size of the device may change while the page is open, in the settings or the control centre.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&chosen==='auto')setTextSize('auto',false)})
}
