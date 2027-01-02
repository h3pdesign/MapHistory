// For people who use the keyboard or a screen reader: the way past the bar of a view, and a focus that never falls out of the page.
import {language,onLanguage} from './i18n.js'

const top=()=>[...document.querySelectorAll('dialog[open]')].at(-1)||document.body
const shown=e=>!!e?.isConnected&&e.checkVisibility({visibilityProperty:true})
const bars='header,.atlasBar,.battleTop,.sections,.museumNav,.storyBar,.siteMenu'
const reach='a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,[tabindex="0"]'
/** Where the content of a view begins: its first heading below the bars, or the first thing there that can be used. */
export function beginning(view=top()){
  const first=what=>[...view.querySelectorAll(what)].find(e=>e.closest('dialog')===(view===document.body?null:view)&&!e.closest(bars)&&shown(e))
  return first('h1,h2,h3')||first(reach)
}
export function focusOn(e,options){
  if(!e)return
  if(!e.matches(reach)&&!e.hasAttribute('tabindex'))e.tabIndex=-1
  e.focus(options)
}
/** The first stop of a view: jumps over the bar. Seen only while it has the focus. */
export function skipButton(){
  const button=Object.assign(document.createElement('button'),{type:'button',className:'skip',onclick:()=>focusOn(beginning())})
  onLanguage(()=>{button.textContent=language==='de'?'Zum Inhalt':'Skip to content'})
  return button
}

const same=(a,b)=>a.tagName===b.tag&&a.textContent===b.text&&a.getAttribute('href')===b.href&&a.getAttribute('aria-label')===b.label
/** Notes what has the focus, so that again() finds it also after its list was drawn anew. */
export function focused(e=document.activeElement){
  // A text field would open the keyboard of a phone.
  if(!e||e===document.body||e.matches('dialog,input,textarea'))return null
  return {e,tag:e.tagName,text:e.textContent,href:e.getAttribute('href'),label:e.getAttribute('aria-label')}
}
export const again=place=>!place?null:shown(place.e)?place.e:[...top().querySelectorAll(place.tag)].find(e=>same(e,place)&&shown(e))
let watch
/** Tries for three seconds, as lists and pages need a moment: step() tells when it is done. */
function soon(step){
  clearInterval(watch)
  let left=20
  watch=setInterval(()=>{if(step()||!--left)clearInterval(watch)},150)
}
const lost=()=>{const e=document.activeElement;return !e||e===document.body}
/** Brings the focus back to its place when a view is shown again. */
export function refocus(place){
  if(place)soon(()=>{
    if(!lost()&&!document.activeElement.matches('dialog'))return true
    const e=again(place)
    e?.focus({preventScroll:true})
    return !!e
  })
}

// What was pressed often goes away with the list it stood in. The focus would then fall to the page behind, and a screen
// reader would say nothing. It goes to the same entry in the new list, or to the heading of what has opened.
if(typeof document!=='undefined')document.addEventListener('click',()=>{
  const place=focused()
  if(place)soon(()=>{
    if(lost()&&!shown(place.e))focusOn(again(place)||beginning(),{preventScroll:true})
  })
},true)
