import {language} from './i18n.js'
import './lifeMap.css'

const t=(en,de)=>language==='de'?de:en
const svg=(tag,attributes,...parts)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value)
  node.append(...parts)
  return node
}
const make=(tag,name,...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts)
  return el
}
/** A small map with the numbered places of a life, and their list. places: [years, name en, de, what happened en, de]. land and dots come from scripts/lifemap.py. */
export function lifeMap(places,[land,dots]){
  const picture=svg('svg',{viewBox:'0 0 480 270','aria-hidden':'true',class:'lifeMap'},svg('path',{d:land,class:'land'}),
    dots.length>1?svg('path',{d:'M'+dots.map(([x,y])=>`${x} ${y}`).join('L'),class:'way'}):'',
    ...dots.map(([x,y,X,Y],i)=>svg('g',{},svg('path',{d:`M${x} ${y}L${X} ${Y}`,class:'pin'}),svg('circle',{cx:x,cy:y,r:11}),svg('text',{x,y:y+4},String(i+1)))))
  return make('section','lifePlaces',make('h3','',t('Places of a life','Orte eines Lebens')),picture,
    make('ol','',...places.map(([years,en,de,what,was])=>make('li','',make('div','',make('strong','',t(en,de)),make('small','',years.replace(/~/g,t('c. ','um ')).replace(/(^|\s)-(\d+)/g,(_,gap,value)=>gap+value+t(' BCE',' v. Chr.')).replace(/^–/,t('until ','bis '))),make('span','',t(what,was)))))))
}
