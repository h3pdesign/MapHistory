import {createElement,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {closeDetail} from './trail.js'
import './closeDetail.css'

// The page of one thing inside a museum or a view: a work, a ship, a castle. Its X and Escape lead to what it was opened from, see closeDetail() of trail.js.
const views=new Map()
/**
 * Makes the detail pages of a view known. view: its dialog. open(): a word for the kind of page that is open, or nothing.
 * close(): what the X does when the page was opened by its address, usually to show the hall. Returns shut(), which closes an open page and tells whether there was one.
 */
export function detailPage({name,view,open,close}){
  const now=()=>view.open&&open()||''
  views.set(name,now)
  return ()=>{
    if(!now())return false
    closeDetail(close)
    return true
  }
}
/** The kind of detail page that is open, or an empty word. */
export const detailOpen=()=>[...views].map(([name,now])=>now()&&name+':'+now()).find(Boolean)||''

/** Escape, or the back button of a phone, runs run() first, which tells whether it had something to close. Menus, a full screen and words in a search field come before it. */
export function onEscape(view,run){
  const act=e=>{if(!e.defaultPrevented&&run())e.preventDefault()}
  view.addEventListener('cancel',e=>{if(e.target===view)act(e)})
  // A browser closes a dialog without asking when nothing was clicked since it opened. The key itself comes earlier.
  view.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.target.closest('dialog')!==view||e.target.type==='search'&&e.target.value)return
    if(!view.matches('.immersive')&&!view.querySelector('.wholeScreen,:popover-open:not(.storyBar)'))act(e)
  })
}
/** The X in the upper right corner of area(), the part of the view that shows the page. The page goes into one of the parts in watch, or shows it. Called at the end of a view, so that its own use of Escape comes first. */
export function closeButton({name,view,watch,area=()=>watch[0],open,close}){
  const shut=detailPage({name,view,open,close}),button=Object.assign(document.createElement('button'),{type:'button',className:'closeDetail',hidden:true,onclick:shut})
  button.append(createElement(X))
  onLanguage(()=>{
    button.title=language==='de'?'Schließen':'Close'
    button.setAttribute('aria-label',button.title)
  })
  view.append(button)
  let watched
  const place=()=>{
    button.hidden=!view.open||!open()
    if(button.hidden)return
    const part=area(),box=part.getBoundingClientRect(),head=view.querySelector('header').getBoundingClientRect()
    if(watched!==part){
      if(watched)sizes.unobserve(watched)
      sizes.observe(watched=part)
    }
    // Some parts begin with the row of the museums.
    const row=part.querySelector(':scope>.museumNav')?.offsetHeight||0
    button.style.top=Math.max(box.top,head.bottom)+row+'px'
    button.style.right=innerWidth-box.left-part.clientLeft-part.clientWidth+'px'
  }
  const sizes=new ResizeObserver(place)
  sizes.observe(view)
  const changes=new MutationObserver(place)
  for(const part of [view,...watch])changes.observe(part,{attributes:true,attributeFilter:['class','open','hidden'],childList:true})
  onEscape(view,shut)
}
