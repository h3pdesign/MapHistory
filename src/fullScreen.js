import {createElement,Maximize,Minimize} from 'lucide'
import {language} from './i18n.js'
import {app} from './app.js'
import './fullScreen.css'

// Full screen for one picture or model of a page. The box is laid over the whole window by the class wholeScreen, and the browser gives the window the whole
// screen where it can. Safari on an iPhone cannot do that for a page, there the box still fills the window.
let active=null,left=-1e9

/** Ends the full screen, whatever shows it. Call it before a page is left that may have one. */
export const leaveFullScreen=()=>active?.(false)

// Keep the model itself above its modal dialog. Fullscreening the root can reveal the map behind it.
export function fillScreen(box,on,stillOpen){
  if(app)app.postMessage({fullscreen:on?'on':'off'})
  else if(on)box.requestFullscreen?.().then(()=>{if(!stillOpen()&&document.fullscreenElement===box)return document.exitFullscreen()}).catch(()=>{})
  else if(document.fullscreenElement===box)document.exitFullscreen().catch(()=>{})
}

/**
 * Gives a whole view the full screen, which has many parts beside each other and is itself a dialog. A dialog may not have the full screen, so the page gets it.
 * Safari then lays the page over the dialogs that were open before, and the regional maps hide the view. So the view is opened again above the page.
 */
export async function fillScreenWith(view){
  const page=document.documentElement
  if(!page.requestFullscreen)return
  await page.requestFullscreen()
  if(!view.open||view.contains(document.elementFromPoint(innerWidth/2,innerHeight/2)))return
  const focused=document.activeElement
  // Nobody must take this for the end of the view.
  const quiet=e=>{if(e.target===view)e.stopImmediatePropagation()}
  addEventListener('close',quiet,true)
  HTMLDialogElement.prototype.close.call(view)
  HTMLDialogElement.prototype.showModal.call(view)
  focused?.focus({preventScroll:true})
  setTimeout(()=>removeEventListener('close',quiet,true),200)
}

/** Gives box the full screen and takes it back: {on(), toggle()}. changed(on) is told. box must not lie in an element with a transform or a container query. */
export function wholeScreen(box,changed=()=>{}){
  let scrolled=[]
  function set(on){
    if(on===(active===set))return
    if(on){
      leaveFullScreen()
      // Without the box its page is shorter and would lose its place.
      scrolled=[]
      for(let e=box.parentElement;e;e=e.parentElement)if(e.scrollTop)scrolled.push([e,e.scrollTop])
    }
    active=on?set:null
    if(!on)left=performance.now()
    box.classList.toggle('wholeScreen',on)
    if(!on)for(const [e,top] of scrolled)e.scrollTop=top
    changed(on)
    fillScreen(box,on,()=>active===set)
  }
  return {on:()=>active===set,toggle:()=>set(active!==set)}
}
/** The full screen as a control for the bar of a 3D place, see stageDock.js. */
export const fullItem=(on,run)=>({id:'full',icon:on?Minimize:Maximize,name:on?(language==='de'?'Verkleinern':'Smaller'):language==='de'?'Vollbild':'Full screen',short:on||language==='de'?undefined:'Full',run})

/** A button for the upper right corner of a stage, which gives box the full screen and takes it back. */
export function fullScreenButton(box,changed=()=>{}){
  const button=Object.assign(document.createElement('button'),{type:'button',className:'fullScreen'}),whole=wholeScreen(box,on=>{label();changed(on)})
  const label=()=>{
    const on=whole.on()
    const word=Object.assign(document.createElement('span'),{textContent:fullItem(on).name})
    if(fullItem(on).short)word.dataset.short=fullItem(on).short
    button.replaceChildren(createElement(on?Minimize:Maximize),word)
    button.title=language==='de'?(on?'Verkleinern: Vollbild beenden':'Vollbild'):(on?'Smaller: exit full screen':'Full screen')
    button.setAttribute('aria-label',button.title)
  }
  button.onclick=whole.toggle
  label()
  return button
}
if(typeof document!=='undefined'){
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leaveFullScreen()})
  // Escape ends the full screen before it closes the view, and a view that closes takes its full screen along.
  // The same key may reach the page after the browser has ended the full screen by it.
  document.addEventListener('cancel',e=>{if((active||performance.now()-left<400)&&e.target.matches('dialog')){e.preventDefault();leaveFullScreen()}},true)
  document.addEventListener('close',e=>{if(e.target.querySelector?.('.wholeScreen'))leaveFullScreen()},true)
}
