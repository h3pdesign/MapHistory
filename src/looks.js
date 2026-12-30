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
  ['blueprint',['Blueprint','Blaupause']],
  ['attic',['Attic vase','Attische Vase']],
  ['celadon',['Celadon','Seladon']]
]
/** The looks with a header picture of their own, and what is said about them. */
export const special={
  eclipse:['Brass on violet, with a star chart of 1705','Messing auf Violett, mit einer Sternkarte von 1705'],
  kyoto:['Vermilion and ink, with Hokusai’s Great Wave','Zinnober und Tusche, mit Hokusais Großer Welle'],
  admiralty:['Navy and brass, with a portolan chart','Marineblau und Messing, mit einer Portolankarte'],
  attic:['Black glaze and fired clay, with an amphora by Exekias','Schwarzer Glanzton und gebrannter Ton, mit einer Amphora des Exekias'],
  celadon:['Pale jade glaze, with a Chinese coastal chart of 1787','Blasse Jadeglasur, mit einer chinesischen Küstenkarte von 1787']
}
const key='maphistory.look',t=(en,de)=>language==='de'?de:en
const current=()=>document.documentElement.dataset.look

// The first look is the default. index.html sets the look before the first paint and names the default too.
function setLook(id){
  document.documentElement.dataset.look=id
  try{localStorage.setItem(key,id)}catch{}
  dispatchEvent(new Event('look'))
}

function choices(box,ids=looks.map(([id])=>id)){
  const shown=looks.filter(([id])=>ids.includes(id))
  box.setAttribute('role','group')
  const buttons=shown.map(([id])=>{
    const button=document.createElement('button')
    button.type='button'
    button.innerHTML=`<i data-look="${id}"></i><span></span>`
    button.onclick=()=>setLook(id)
    box.append(button)
    return button
  })
  const mark=()=>buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(shown[i][0]===current())))
  mark()
  addEventListener('look',mark)
  onLanguage(()=>{
    box.setAttribute('aria-label',t('Colour themes','Farbthemen'))
    buttons.forEach((button,i)=>{button.title=button.querySelector('span').textContent=t(...shown[i][1])})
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
  const own=document.createElement('div'),title=document.createElement('h3'),pictures=document.createElement('div')
  own.className='specialLooks'
  pictures.className='lookCards'
  own.append(title,choices(pictures,Object.keys(special)))
  const notes=[...pictures.children].map(button=>{
    const {look}=button.querySelector('i').dataset
    button.insertAdjacentHTML('afterbegin',`<img src="./start/look-${look}-s.webp" alt="" width="400" height="212" loading="lazy">`)
    button.append(document.createElement('small'))
    return [button.lastChild,special[look]]
  })
  section.append(text,choices(box,looks.map(([id])=>id).filter(id=>!special[id])),own)
  onLanguage(()=>{
    title.textContent=t('With pictures of their own','Mit eigenen Bildern')
    for(const [note,words] of notes)note.textContent=t(...words)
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
