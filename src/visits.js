import {sectionOf} from './links.js'
import {exhibits} from './collectionData.js'
import {language} from './i18n.js'

export let current=''
export function publicRoute(link){
  const section=sectionOf(link)
  if(!section||['start','report','request'].includes(section))return false
  for(const [key,value] of new URLSearchParams(link.split('?')[1]||'')){
    if(/^(q|search|collection|url|file|email|note)$/i.test(key)||/[<>\x00-\x1f"\\]|:\/\/|^(javascript|data):/i.test(value))return false
  }
  return true
}
// The names of the sections, filled in by src/main.js.
export const sections={}
// The headings that pages showed when they were open, by link: [language, heading].
const names=()=>{try{return JSON.parse(localStorage.getItem('orbiseum.names')||'{}')||{}}catch{return {}}}
export function label(link){
  const known=exhibits.get(link)?.[language==='de'?2:1]
  if(known)return known
  const params=new URLSearchParams(link.split('?')[1]||''),[tongue,name]=names()[link]||[]
  if(name&&tongue===language)return name
  // These say in words what they show. Other values are names of files and keys.
  const words=params.get('event')||params.get('inventions')
  const section=sections[sectionOf(link)]
  return words||section?.[language==='de'?1:0]||link.slice(1).split('?')[0].replace(/[-_]/g,' ')
}
// A page within a section is called what its largest heading says.
function learn(link){
  if(link!==current||!link.includes('?')||typeof document==='undefined')return
  const view=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('dialog.view,dialog.inventionGallery,dialog.ordersOverview')
  if(!view||view.id==='start')return
  let best,size=23
  for(const h of view?.querySelectorAll('h1,h2,h3')||[]){
    const box=h.getBoundingClientRect(),own=parseFloat(getComputedStyle(h).fontSize)
    if(own>size&&box.width&&box.bottom>0&&box.top<innerHeight&&h.checkVisibility?.()!==false){best=h.textContent.trim();size=own}
  }
  if(!best||best.length>70)return
  const {[link]:old,...rest}=names()
  try{localStorage.setItem('orbiseum.names',JSON.stringify(Object.fromEntries([...Object.entries(rest).slice(-99),[link,[language,best]]])))}catch{}
}
export function recent(){
  try{return JSON.parse(localStorage.getItem('orbiseum.recent')||'[]').filter(v=>typeof v==='string'&&publicRoute(v))}catch{return []}
}
export function visit(link){
  current=publicRoute(link)?link:''
  // Some pages load for a while.
  if(current)for(const wait of [1500,5000,12000])setTimeout(learn,wait,current)
  if(current)try{localStorage.setItem('orbiseum.recent',JSON.stringify([current,...recent().filter(v=>v!==current)].slice(0,8)))}catch{}
  dispatchEvent(new CustomEvent('exhibit-visit',{detail:current}))
}
