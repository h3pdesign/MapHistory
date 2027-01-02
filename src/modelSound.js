import {createElement,Square,Volume2} from 'lucide'
import {gunSound} from './gunSound.js'
import {language} from './i18n.js'
import {modelFoley} from './modelFoley.js'
import {prepare} from './recordingFiles.js'
import {rate} from './soundTools.js'

let playing
/** A short, explicitly requested illustration. A new exhibit replaces the previous sound. */
export function modelSound(kind,id){
  const button=document.createElement('button'),key=()=>typeof id==='function'?id():id
  button.type='button';button.className='icon modelSound'
  function mark(on){
    const text=language==='de'?(on?'Geräusch stoppen':'Modellgeräusch abspielen'):(on?'Stop sound':'Play model sound')
    button.title=text;button.setAttribute('aria-label',text)
    // The word shows in the bar of a 3D place only, see stageDock.css.
    button.replaceChildren(createElement(on?Square:Volume2),Object.assign(document.createElement('span'),{textContent:language==='de'?'Geräusch':'Sound'}))
  }
  mark(false)
  button.onpointerenter=()=>prepare(['step','splash','sword'])
  button.onclick=()=>{
    if(playing?.button===button)return playing.stop()
    playing?.stop()
    if(!gunSound.on)gunSound.toggle()
    if(!gunSound.ready(true))return
    const {audio,to}=gunSound.out(),name=key(),data=modelFoley(kind,name)
    const source=audio.createBufferSource(),gain=audio.createGain()
    source.buffer=audio.createBuffer(1,data.length,rate);source.buffer.copyToChannel(data,0)
    source.connect(gain).connect(to)
    let frame
    const finish=()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',stop)
      if(playing?.stop===stop){playing=null;mark(false)}
    }
    const stop=()=>{
      finish()
      gain.gain.setTargetAtTime(0,audio.currentTime,.008)
      source.stop(audio.currentTime+.05)
    }
    const watch=()=>{
      if(!button.isConnected||button.closest('[hidden],dialog:not([open])')||name!==key())return stop()
      frame=requestAnimationFrame(watch)
    }
    source.onended=()=>{finish();gain.disconnect()}
    playing={button,stop}
    mark(true);source.start()
    document.addEventListener('visibilitychange',stop)
    frame=requestAnimationFrame(watch)
  }
  return button
}
