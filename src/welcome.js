import {language} from './i18n.js'
import {recent} from './visits.js'
import {tours} from './collectionData.js'
import {openLink} from './links.js'

const t=(en,de)=>language==='de'?de:en
export function welcome(el){
  const shelf=el.querySelector('.journeyShelf')
  // Where the person was before, each page with its picture, and the way to what they have saved.
  async function resume(){
    const links=recent().slice(0,6),{pageTile}=links.length?await import('./library.js'):{}
    shelf.hidden=!links.length
    if(!links.length)return
    const head=Object.assign(document.createElement('h2'),{textContent:t('Carry on where you stopped','Weitermachen, wo Sie waren')}),tiles=document.createElement('div')
    tiles.className='resumeTiles'
    tiles.append(...links.map(link=>pageTile(link,()=>openLink(link))))
    shelf.replaceChildren(head,tiles)
  }
  let waiting
  const again=()=>{clearTimeout(waiting);if(el.open||!shelf.children.length)waiting=setTimeout(resume,60)}
  addEventListener('collection-change',again)
  addEventListener('exhibit-visit',e=>{if(!e.detail)again()})
  return resume
}
/** Buttons for the short tours through models, in a row of their own. */
export function shortTours(host){
  const i=language==='de'?1:0
  function add(name,action,image){
    const b=document.createElement('button')
    b.textContent=name;b.onclick=action
    if(image){const img=new Image();img.src='./'+image+'.webp';img.alt='';b.prepend(img)}
    host.append(b)
  }
  for(const tour of tours)add(tour.name[i],()=>import('./library.js').then(m=>m.present(tour)),tour.steps[0][3])
  add(t('New · Compare French battleships','Neu · Schlachtschiffe vergleichen'),()=>openLink(tours[2].steps[2][0]),tours[2].steps[1][3])
}
