// The website has everything. In the Mac app, 3D battles, cities in 3D, the development of cities, import and export are part of Pro.
// The app sets mapHistoryPro before the page loads and calls setMapPro when Pro is unlocked, runs out or its screen closes.
const native=typeof window==='undefined'?null:window.webkit?.messageHandlers?.mapHistory
let waiting=null
export const hasPro=()=>!native||window.mapHistoryPro!==false
/** Runs the action, or opens the app's purchase screen and runs it once Pro is unlocked. */
export function withPro(action){
  if(hasPro())return action()
  waiting=action
  native.postMessage({pro:'show'})
}
if(native){
  // Elements with the class proSign show that they need Pro.
  const sign=()=>document.documentElement.classList.toggle('needsPro',!hasPro())
  window.setMapPro=on=>{
    window.mapHistoryPro=on
    sign()
    const action=waiting
    waiting=null
    if(on)action?.()
  }
  sign()
}
