// The colour looks of the site. Their colours stand in looks.css; the choice is kept on the device.
import {language,onLanguage} from './i18n.js'
import {ink,onScheme} from './scheme.js'

export const looks=[
  ['orbiseum',['Orbiseum green','Orbiseum-Grün']],
  ['parchment',['Parchment','Pergament']],
  ['aegean',['Aegean blue','Ägäisblau']],
  ['porphyry',['Porphyry','Porphyr']],
  ['terracotta',['Terracotta','Terrakotta']],
  ['graphite',['Graphite','Graphit']]
]
const key='maphistory.look',t=(en,de)=>language==='de'?de:en
const current=()=>document.documentElement.dataset.look||looks[0][0]

// The first look is the site without the attribute. index.html sets it before the first paint.
function setLook(id){
  const {dataset}=document.documentElement
  if(id===looks[0][0]||!looks.some(([look])=>look===id))delete dataset.look
  else dataset.look=id
  try{
    if(dataset.look)localStorage.setItem(key,id)
    else localStorage.removeItem(key)
  }catch{}
  dispatchEvent(new Event('look'))
}

function choices(box){
  box.setAttribute('role','group')
  const buttons=looks.map(([id])=>{
    const button=document.createElement('button')
    button.type='button'
    button.innerHTML=`<i data-look="${id}"></i><span></span>`
    button.onclick=()=>setLook(id)
    box.append(button)
    return button
  })
  const mark=()=>buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(looks[i][0]===current())))
  mark()
  addEventListener('look',mark)
  onLanguage(()=>{
    box.setAttribute('aria-label',t('Colours of the site','Farben der Seite'))
    buttons.forEach((button,i)=>{button.title=button.lastChild.textContent=t(...looks[i][1])})
  })
  return box
}
/** A row of dots for the menu "More". */
export function lookDots(){
  const box=document.createElement('div')
  box.className='lookDots'
  return choices(box)
}
/** The named choice on the start page. */
export function lookCards(section){
  const text=document.createElement('div'),box=document.createElement('div')
  box.className='lookCards'
  section.append(text,choices(box))
  onLanguage(()=>{
    text.innerHTML=`<h2>${t('Colours of the site','Farben der Seite')}</h2><p>${t('Choose a look. Each has a light and a dark version, which follows your device. The maps keep their colours.','Wähle ein Farbschema. Jedes hat eine helle und eine dunkle Fassung, die deinem Gerät folgt. Die Karten behalten ihre Farben.')}</p>`
  })
}

// The bar of the browser takes the colour of the header.
if(typeof document!=='undefined'){
  if(document.documentElement.dataset.look&&!looks.some(([id])=>id===current()))setLook()
  const bar=()=>{for(const meta of document.querySelectorAll('meta[name=theme-color]'))meta.content=ink('--surface')}
  onScheme(bar)
  if(document.documentElement.dataset.look)bar()
}
