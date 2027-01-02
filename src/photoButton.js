import {createElement,Camera} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {photoNow} from './photoStage.js'
import './photo.css'

/** Opens the photo mode for the place in view. Tells whether there is one. */
export function takePhoto(){
  const stage=photoNow()
  if(stage)import('./photo.js').then(m=>m.openPhoto(stage)).catch(console.warn)
  return !!stage
}
/** The camera in the header of a view, beside the heart. It shows while the view has a place in 3D whose picture has no bar with a camera, see stageDock.js. */
export function photoButton(host){
  const button=Object.assign(document.createElement('button'),{type:'button',className:'photoChoice',hidden:true,onclick:takePhoto})
  button.append(createElement(Camera))
  host.querySelector(':scope>.favouriteChoice').before(button)
  const view=host.closest('dialog')
  addEventListener('photostage',()=>{const stage=photoNow();button.hidden=!stage||stage.canvas.closest('dialog')!==view||[...view.querySelectorAll('.stageDock')].some(dock=>dock.parentElement.contains(stage.canvas))})
  onLanguage(()=>{button.title=language==='de'?'Foto aufnehmen und teilen':'Take and share a photo';button.setAttribute('aria-label',button.title)})
  return button
}
