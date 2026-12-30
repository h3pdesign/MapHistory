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
export function label(link){
  const [section,params]=link.slice(1).split('?')
  return exhibits.get(link)?.[language==='de'?2:1]||([...new URLSearchParams(params).values()].filter(Boolean).join(' · ')||section).replace(/[-_]/g,' ')
}
export function recent(){
  try{return JSON.parse(localStorage.getItem('orbiseum.recent')||'[]').filter(v=>typeof v==='string'&&publicRoute(v))}catch{return []}
}
export function visit(link){
  current=publicRoute(link)?link:''
  if(current)try{localStorage.setItem('orbiseum.recent',JSON.stringify([current,...recent().filter(v=>v!==current)].slice(0,8)))}catch{}
  dispatchEvent(new CustomEvent('exhibit-visit',{detail:current}))
}
