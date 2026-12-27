import {createElement,ArrowLeft} from 'lucide'
import {language,onLanguage} from './i18n.js'

/**
 * The way back through the views. Each step is an entry in the history of the browser, so its own back and forward work too.
 * capture() returns the present view, restore(place,address) shows one again, where place is undefined after a reload.
 * busy() tells that a view is opening. first() opens the start page when there is no step to go back.
 */
export function createTrail({history,location,capture,restore,busy,first,changed=()=>{}}){
  let places=[],at=history.state?.step||0,fresh=false
  history.replaceState({step:at},'')
  const keep=()=>{const place=capture();if(place)places[at]=place}
  return {
    get at(){return at},
    // Several calls at once, as from a list that also changes the theme, are one step.
    // Another view, unlike a change within one, counts even while the last is still opening.
    leaving(view=false){
      const opening=busy()
      if(fresh||opening&&!view)return
      fresh=true
      setTimeout(()=>{fresh=false})
      if(!opening)keep()
      places.length=++at
      // An address typed by the person has its entry already.
      if(history.state?.step===undefined)history.replaceState({step:at},'')
      else history.pushState({step:at},'')
      changed()
    },
    back(){at?history.back():first()},
    /** Follows the back and forward buttons of the browser. */
    follow(state){
      if(state?.step===undefined||state.step===at)return
      if(!busy())keep()
      at=state.step
      changed()
      restore(places[at],location.hash)
    }
  }
}

/** A view that was still loading when another one was chosen must not come up over it: it opens only when wanted() agrees. */
export function onlyWhen(dialog,wanted){
  const show=dialog.showModal
  dialog.showModal=()=>{if(wanted())show.call(dialog)}
}

let trail
export const startTrail=options=>trail=createTrail(options)
/** Call it before the person's choice changes what a view shows, so that the back button can return there. */
export const leaving=()=>trail?.leaving()
export const goBack=()=>trail?.back()
export function backButton(){
  const button=document.createElement('button')
  button.type='button'
  button.className='goBack icon'
  button.append(createElement(ArrowLeft))
  button.onclick=goBack
  onLanguage(()=>{
    button.title=language==='de'?'Zurück':'Back'
    button.setAttribute('aria-label',button.title)
  })
  return button
}
