import {language} from '../i18n.js'

// What the wings of the museum of biology share.
export const t=(en,de)=>language==='de'?de:en
export const of=pair=>t(...pair)
export const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
export const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
export const plain=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
