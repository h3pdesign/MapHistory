import {sectionOf} from './links.js'
import {exhibits,remembered,subject} from './collectionData.js'
import {language} from './i18n.js'

export let current=''
export function publicRoute(link){
  const section=sectionOf(link)
  if(!section||['start','report','request','passport','guide'].includes(section))return false
  for(const [key,value] of new URLSearchParams(link.split('?')[1]||'')){
    if(/^(q|search|collection|url|file|email|note)$/i.test(key)||/[<>\x00-\x1f"\\]|:\/\/|^(javascript|data):/i.test(value))return false
  }
  return true
}
// The names of the sections, filled in by src/main.js.
export const sections={}
// What is known of pages that were open, by the subject of their link: [language, heading, English name, German name, picture]. The heading is read from
// the page, the rest comes from src/keepInfo.js.
const names=()=>{try{return JSON.parse(localStorage.getItem('orbiseum.names')||'{}')||{}}catch{return {}}}
function note(page,change){
  const link=subject(page),{[link]:old=[],...rest}=names()
  try{localStorage.setItem('orbiseum.names',JSON.stringify(Object.fromEntries([...Object.entries(rest).slice(-99),[link,Object.assign([...old],change)]])))}catch{}
}
/** The names in both languages and the picture of a link, as far as they are known already. */
export function facts(link){
  const [,,en,de,picture]=names()[subject(link)]||[]
  return {name:en?[en,de||en]:null,picture:picture||''}
}
export function label(link){
  const known=exhibits.get(link)?.[language==='de'?2:1]
  if(known)return known
  const params=new URLSearchParams(link.split('?')[1]||''),[tongue,name,...both]=names()[subject(link)]||[]
  if(both[0])return both[language==='de'?1:0]||both[0]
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
  note(link,{0:language,1:best})
}
/** Looks up the names and the picture of a link and keeps them, so that lists can show them at once. */
export async function inform(link){
  const own=facts(link)
  if(own.name&&own.picture)return own
  try{
    const {name,picture}=await (await import('./keepInfo.js')).describe(link)
    note(link,{...name&&{2:name[0],3:name[1]},...picture&&{4:picture}})
  }catch(error){console.warn(error)}
  return facts(link)
}
export function recent(){
  try{return JSON.parse(localStorage.getItem('orbiseum.recent')||'[]').filter(v=>typeof v==='string'&&publicRoute(v))}catch{return []}
}
export function forget(){
  try{localStorage.removeItem('orbiseum.recent')}catch{}
  dispatchEvent(new CustomEvent('exhibit-visit',{detail:current}))
}
// A worksheet reads pages in a frame, see src/lessons/read.js. That is no visit.
const unseen=globalThis.name==='sheetReader'
export function visit(link){
  current=publicRoute(link)?link:''
  if(unseen)return
  // Some pages load for a while.
  if(current)for(const wait of [1500,5000,12000])setTimeout(learn,wait,current)
  if(current){
    // What the page loads itself comes first.
    setTimeout(link=>{if(link===current)inform(link)},3500,current)
    try{localStorage.setItem('orbiseum.recent',JSON.stringify(remembered(recent(),current)))}catch{}
  }
  dispatchEvent(new CustomEvent('exhibit-visit',{detail:current}))
}
