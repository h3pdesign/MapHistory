import {createElement,Heart,Stamp} from 'lucide'
import {language} from './i18n.js'
import {recent} from './visits.js'
import {stored} from './collectionSync.js'
import {FINISHED} from './keep.js'
import {tours} from './collectionData.js'
import {links as sections,openLink} from './links.js'
import {showcase} from './startShowcase.js'

export function welcome(el){
  const host=el.querySelector('.featured'),shelf=el.querySelector('.journeyShelf')
  const tell=showcase(el,host)
  const t=(en,de)=>language==='de'?de:en
  // Where the person was before, each page with its picture, and the way to what they have saved.
  async function resume(){
    const row=shelf.querySelector('.resume'),links=recent().slice(0,6),{pageTile,openLibrary}=await import('./library.js'),saved=stored().filter(r=>!r.deleted&&r.folder!==FINISHED).length
    if(!row?.isConnected)return
    const own=Object.assign(document.createElement('button'),{type:'button',className:'toLibrary',onclick:()=>openLibrary()})
    own.append(createElement(Heart),t('My collections','Meine Sammlungen')+(saved?' · '+saved:''))
    const pass=Object.assign(document.createElement('button'),{type:'button',className:'toLibrary',onclick:()=>openLink(sections.passport)}),ways=document.createElement('div')
    pass.append(createElement(Stamp),t('My passport','Mein Pass'))
    ways.className='resumeWays'
    ways.append(pass,own)
    row.replaceChildren(ways)
    row.classList.toggle('been',!!links.length)
    if(!links.length)return
    const head=document.createElement('div'),tiles=document.createElement('div')
    head.className='resumeHead';tiles.className='resumeTiles'
    head.append(Object.assign(document.createElement('h2'),{textContent:t('Carry on where you stopped','Weitermachen, wo Sie waren')}),ways)
    tiles.append(...links.map(link=>pageTile(link,()=>openLink(link))))
    row.append(head,tiles)
  }
  let waiting
  const again=()=>{clearTimeout(waiting);if(el.open||!shelf.children.length)waiting=setTimeout(resume,60)}
  addEventListener('collection-change',again)
  addEventListener('exhibit-visit',e=>{if(!e.detail)again()})
  return ()=>{
    const i=language==='de'?1:0
    el.querySelector('.hero summary').textContent=t('Inside the archive','Das Archiv in Zahlen')
    tell()
    shelf.innerHTML='<div class="resume"></div><div class="journeys"></div>'
    function add(name,action,image){
      const b=document.createElement('button')
      b.textContent=name;b.onclick=action
      if(image){const img=new Image();img.src='./'+image+'.webp';img.alt='';b.prepend(img)}
      shelf.children[1].append(b)
    }
    resume()
    for(const tour of tours)add(tour.name[i],()=>import('./library.js').then(m=>m.present(tour)),tour.steps[0][3])
    add(t('New · Compare French battleships','Neu · Schlachtschiffe vergleichen'),()=>openLink(tours[2].steps[2][0]),tours[2].steps[1][3])
  }
}
