// The colour looks of the site. Their colours stand in looks.css; the choice is kept on the device.
import {language,onLanguage} from './i18n.js'
import {ink,onScheme} from './scheme.js'

export const looks=[
  ['terracotta',['Terracotta','Terrakotta']],
  ['orbiseum',['Orbiseum green','Orbiseum-Grün']],
  ['parchment',['Parchment','Pergament']],
  ['aegean',['Aegean blue','Ägäisblau']],
  ['porphyry',['Porphyry','Porphyr']],
  ['graphite',['Graphite','Graphit']],
  ['lapis',['Lapis lazuli','Lapislazuli']],
  ['baltic',['Baltic amber','Ostseebernstein']],
  ['olive',['Olive grove','Olivenhain']],
  ['aurora',['Aurora','Polarlicht']],
  ['kyoto',['Kyoto','Kyoto']],
  ['eclipse',['Eclipse','Finsternis']],
  ['admiralty',['Admiralty','Admiralität']],
  ['florence',['Florence','Florenz']],
  ['nordic',['Nordic Archive','Nordisches Archiv']],
  ['obsidian',['Obsidian','Obsidian']],
  ['vienna',['Vienna','Wien']],
  ['blueprint',['Blueprint','Blaupause']]
]
const key='maphistory.look',t=(en,de)=>language==='de'?de:en
const current=()=>document.documentElement.dataset.look

// The first look is the default. index.html sets the look before the first paint and names the default too.
function setLook(id){
  document.documentElement.dataset.look=id
  try{localStorage.setItem(key,id)}catch{}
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
    box.setAttribute('aria-label',t('Colour themes','Farbthemen'))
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
    text.innerHTML=`<h2>${t('Colour themes','Farbthemen')}</h2><p>${t('Each theme follows your device’s light or dark setting. Map colours stay the same.','Jedes Farbthema folgt dem hellen oder dunklen Modus deines Geräts. Die Kartenfarben bleiben gleich.')}</p>`
  })
}

// The bar of the browser takes the colour of the header.
if(typeof document!=='undefined'){
  if(!looks.some(([id])=>id===current()))document.documentElement.dataset.look=looks[0][0]
  const bar=()=>{for(const meta of document.querySelectorAll('meta[name=theme-color]'))meta.content=ink('--surface')}
  onScheme(bar)
  bar()
}
