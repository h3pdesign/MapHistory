import {createElement,Heart,Library,NotebookPen} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {favourite,put,remove,FAVOURITES} from './keep.js'
import {subject} from './collectionData.js'
import './favourite.css'

const t=(en,de)=>language==='de'?de:en
let panel,leaves
function told(button,text,link){
  panel??=Object.assign(document.createElement('div'),{className:'favouriteTold',popover:'auto'})
  const act=(icon,name,edit)=>{
    const b=Object.assign(document.createElement('button'),{type:'button',onclick:()=>{panel.hidePopover();import('./library.js').then(m=>m.openLibrary(null,link,edit))}})
    b.append(createElement(icon),name)
    return b
  }
  const words=document.createElement('p')
  words.setAttribute('role','status')
  // Beside its button, so that it belongs to the open view.
  button.after(panel)
  panel.replaceChildren(words,...favourite(link)?[act(NotebookPen,t('Add a note','Notiz hinzufügen'),true)]:[],act(Library,t('My collections','Meine Sammlungen')))
  panel.showPopover()
  words.textContent=text
  const {right,bottom}=button.getBoundingClientRect(),wide=panel.offsetWidth
  panel.style.left=Math.max(8,Math.min(innerWidth-wide-8,right-wide))+'px'
  panel.style.top=bottom+8+'px'
  clearTimeout(leaves)
  const leave=()=>{if(panel.matches(':hover,:focus-within'))leaves=setTimeout(leave,1500);else if(panel.matches(':popover-open'))panel.hidePopover()}
  leaves=setTimeout(leave,5000)
}
/** The heart in the header of a view. here() gives the link to what the view shows. */
export function favouriteButton(host,here){
  const button=document.createElement('button')
  button.type='button'
  button.className='favouriteChoice'
  button.append(createElement(Heart))
  const music=host.querySelector(':scope>.musicChoice')
  music?music.before(button):host.append(button)
  const render=()=>{
    const link=here(),on=!!link&&!!favourite(link)
    button.disabled=!link
    button.setAttribute('aria-pressed',String(on))
    button.title=on?t('Remove from favourites','Aus den Favoriten entfernen'):t('Add to favourites','Zu den Favoriten')
    button.setAttribute('aria-label',button.title)
  }
  button.onclick=()=>{
    const link=here()
    if(!link)return
    const row=favourite(link)
    // A note or a sketch is never thrown away by one tap.
    if(row&&(row.note||row.paths.length))return import('./library.js').then(m=>m.openLibrary(null,link,true))
    try{
      if(row)remove(row)
      else put(FAVOURITES,subject(link))
      told(button,row?t('Removed from your favourites','Aus Ihren Favoriten entfernt'):t('Saved to your favourites','In Ihren Favoriten gespeichert'),link)
    }catch{told(button,t('Could not save. Check available storage.','Speichern fehlgeschlagen. Speicherplatz prüfen.'),link)}
  }
  for(const event of ['exhibit-visit','exhibit-move','collection-change'])addEventListener(event,render)
  // The journeys on the globe tell nobody what is shown, so the heart looks again when a hand or the keyboard comes near.
  for(const event of ['pointerenter','focus'])button.addEventListener(event,render)
  onLanguage(render)
  return button
}
