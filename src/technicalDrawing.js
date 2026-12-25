import {createElement,X,ZoomIn} from 'lucide'
import {language} from './i18n.js'
import './technicalDrawing.css'

const t=(en,de)=>language==='de'?de:en
const link=(text,href)=>Object.assign(document.createElement('a'),{textContent:text,href,target:'_blank',rel:'noopener'})
/** Shows a drawing over the whole window. A tap changes between the whole sheet and its full size. */
function enlarge(src,name){
  const el=document.createElement('dialog'),img=Object.assign(new Image(),{src,alt:name}),sheet=document.createElement('div'),close=document.createElement('button')
  el.className='drawingLarge'
  el.setAttribute('aria-label',name)
  close.type='button'
  close.setAttribute('aria-label',t('Close','Schließen'))
  close.append(createElement(X))
  close.onclick=()=>el.close()
  sheet.append(img)
  el.append(sheet,close)
  img.onclick=e=>{
    const box=img.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height
    if(el.classList.toggle('full'))sheet.scrollTo(x*img.offsetWidth-sheet.clientWidth/2,y*img.offsetHeight-sheet.clientHeight/2)
  }
  // The keys and the back button of a phone close only this view, not the page behind it.
  el.onkeydown=e=>{
    e.stopPropagation()
    if(e.key!=='Escape')return
    e.preventDefault()
    el.close()
  }
  el.addEventListener('cancel',e=>e.stopPropagation())
  el.addEventListener('close',e=>{e.stopPropagation();el.remove()})
  document.body.append(el)
  el.showModal()
}
/**
 * A technical drawing on white paper with its origin, and a large view on tap. Texts are pairs of English and German.
 * kind is 'original', 'print' for a later engraving in an old book, or 'redrawn'. parts explains the letters or numbers in the drawing: [mark, English, German].
 */
export function technicalDrawing({picture,title,kind,credit,licence,source,parts=[]}){
  const el=document.createElement('figure'),open=document.createElement('button'),words=document.createElement('figcaption'),label=document.createElement('strong'),name=t(...title)
  el.className='technicalDrawing'
  open.type='button'
  open.setAttribute('aria-label',t('Enlarge the drawing: ','Zeichnung vergrößern: ')+name)
  open.append(Object.assign(new Image(),{src:picture,alt:name,decoding:'async'}),createElement(ZoomIn))
  open.onclick=()=>enlarge(picture,name)
  label.textContent=kind==='original'?t('Original drawing','Originalzeichnung'):kind==='print'?t('Later engraving','Späterer Stich'):t('Redrawn','Neu gezeichnet')
  label.className=kind
  words.append(label,' ',name+'. ',credit?t(...[credit].flat().length>1?credit:[credit,credit])+' · ':'',licence==='Public domain'?t(licence,'gemeinfrei'):licence||'',source?' · ':'',source?link(t('Source','Quelle')+' ↗︎',source):'')
  el.append(open,words)
  if(parts.length){
    const list=document.createElement('dl')
    for(const [mark,...text] of parts){
      const row=document.createElement('div'),sign=document.createElement('dt'),about=document.createElement('dd')
      sign.textContent=mark
      about.textContent=t(...text)
      row.append(sign,about)
      list.append(row)
    }
    el.append(list)
  }
  return el
}
