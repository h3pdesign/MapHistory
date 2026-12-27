import {button,make,of,t} from '../biology/parts.js'

// What the rooms beside the halls share: Schiller's, that of the French Revolution and that of the circle of Weimar and Jena.
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
/** A row of buttons of which one is pressed. items are [id, words]; choose(id) hears of a new one. */
export const tabs=(name,items,now,choose)=>{
  const el=make('div','amTabs',items.map(([id,words])=>{const b=button('',()=>set(id),words);b.dataset.id=id;return b}))
  el.setAttribute('role','group');el.setAttribute('aria-label',name)
  const mark=id=>{for(const b of el.children)b.setAttribute('aria-pressed',String(b.dataset.id===id))}
  function set(id){mark(id);choose(id)}
  mark(now)
  return el
}
export const part=(id,title,lead,...rest)=>{const el=make('section','amRoomPart am-'+id,make('h3','',title),lead&&make('p','amLead',lead),...rest);el.dataset.part=id;return el}
/** The room itself: the way back to its hall, a picture with title and text, a list of its parts, [id, words, ...sections], and the links at the end. */
export function room(house,{hall,number,picture,small,name,text,parts,links}){
  const el=make('article','amRoom',
    make('div','amRoomHero',make('div','amWays',button('amHome',house.home,make('i','',String(number)),of(hall.title))),
      make('div','amRoomIn',picture,make('div','',make('small','',small),make('h2','',name),make('p','',text),
        make('nav','',parts.map(([id,words])=>button('',()=>el.querySelector(`[data-part=${id}]`).scrollIntoView({behavior:calm()?'auto':'smooth'}),words)))))),
    ...parts.flatMap(([,,...sections])=>sections),
    make('div','amRoomPart amLinks',links))
  return {el,show:id=>el.querySelector(`[data-part=${id}]`)?.scrollIntoView()}
}
