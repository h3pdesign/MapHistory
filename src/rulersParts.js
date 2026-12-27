import {language} from './i18n.js'
import {exhibit} from './museum.js'

// What the three wings of the museum of rulers and historians share. src/rulers.js is the page.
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
/**
 * The thing on show for a person. shape is [kind,width,height] of public/lineages/cut/museum.json: bust and coin are cut out and
 * lie in public/lineages/cut/WING, a panel is the whole picture. Without a picture the first letter stands for the person.
 */
export function thing({wing,key,picture,shape,name,mount='rulerPanel'}){
  if(!shape)return make('span','noBust',make('span','',name.replace(/^\P{L}+/u,'')[0]))
  const [kind,width,height]=shape,ratio=width/height
  const img=Object.assign(new Image(width,height),{alt:'',decoding:'async',loading:'lazy',src:kind==='panel'?picture:`./lineages/cut/${wing}/${key}.webp`})
  // A whole statue is taller than a bust. Pictures on the wall all cover about the same area.
  const tall=kind==='bust'?ratio<.5?286:Math.min(236,190/ratio**.5):kind==='panel'?Math.min(290,200/ratio**.5):0
  if(tall)img.style.setProperty('--tall',tall.toFixed()+'px')
  return kind==='panel'?make('span',mount,img):img
}
/** Puts a person on show. one has shape, name and what thing() needs, lines for the label, words and terms for the search, and open. */
export function onShow(one){
  one.tile=exhibit({thing:thing(one),label:[one.name,...one.lines],open:one.open})
  return one.tile
}
export const standing=people=>people.filter(({shape})=>!shape||shape[0]==='bust').map(onShow)
export const hanging=people=>people.filter(({shape})=>shape?.[0]==='panel').map(onShow)
