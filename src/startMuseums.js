// The page of museums behind the start page: one museum large with the newest beside it, the building to tap, and the museums of the wing that is open.
import {createElement,ArrowRight,ChevronLeft,Map as Plan} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {locate} from './files.js'
import {museums,nextMuseum} from './museums.js'
import {wings,wingOf,tries} from './museumWings.js'
import {openLayer,closedLayer,wingLayer,nameSpot,measures,wingBox} from './museumBuilding.js'
import {mapFigure} from './startMap.js'
import {startNews} from './startNews.js'
import './startMuseums.css'

const t=(en,de)=>language==='de'?de:en
const museum=id=>museums.find(m=>m.id===id)
const icon=of=>createElement(of).outerHTML
/** A picture of the building (scripts/museum-building.mjs) below the layer that answers to the pointer. */
const view=(name,layer,width,height)=>`<img src="${locate(`./start/building-${name}.webp`)}" width="${Math.round(width)}" height="${Math.round(height)}" alt="" decoding="async">${layer}`
const inWings=()=>t(`${museums.length} museums in six wings. Tap one to open it.`,`${museums.length} Museen in sechs Flügeln. Tippen Sie auf einen, um ihn zu öffnen.`)
/** The newest museums by src/startNews.js, without the one shown large. */
const newest=but=>[...new Set(startNews.map(([,to])=>museums.find(m=>m.to===to)).filter(m=>m&&m.id!==but))].slice(0,3)
/** The building under its roofs, for the start page. Each wing opens the page of museums at that wing. */
export const houseFront=()=>{
  const at=name=>locate(`./start/building-${name}.webp`),{width,height}=measures('front')
  return `<div class="head"><h2><a href="${links.start}?museums">${t('Museums','Museen')}</a></h2><p>${inWings()}</p></div>
    <div class="house"><picture><source media="(max-width:700px)" srcset="${at('upright')}"><img src="${at('front')}" width="${width}" height="${Math.round(height)}" alt="" loading="lazy" decoding="async"></picture>${['front','upright'].map(view=>closedLayer({wings,view})).join('')}${wings.map(w=>{
      const [x,y]=nameSpot(w,'front'),[u,v]=nameSpot(w,'upright')
      return `<a href="${links.start}?museums&wing=${w.id}" style="--tone:${w.tone};--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%">${t(...w.name)}</a>`}).join('')}</div>`
}

/** drawn: called after the cards were written. */
export function startMuseums(drawn){
  const el=document.createElement('div'),narrow=matchMedia('(max-width:700px)'),calm=matchMedia('(prefers-reduced-motion: reduce)')
  el.className='wingsPage'
  let opener=nextMuseum(),wing=wingOf(opener.id)
  const q=s=>el.querySelector(s)
  const picture=({image,cover=image},more='')=>`<img src="${locate('./'+cover)}" width="1600" height="1000" alt="" decoding="async"${more}>`
  function card(id,i){
    const m=museum(id),{to,name,text,more}=m,[words,address]=tries[id],img=picture(m,' loading="lazy"')
    // Three in a row, and two in the first rows where the number asks for it.
    const pairs=[0,4,2][wing.museums.length%3],wide=i<pairs?6:4
    return `<li data-museum="${id}" style="--wide:${wide}"><a class="house" href="${to}">${id==='maps'?mapFigure(img):img}<strong>${t(...name)}</strong><span>${t(...text)}</span></a><a class="try" href="${address}">${t(...words)}${icon(ArrowRight)}</a>
      <nav aria-label="${t(...name)}">${more.filter(([,to])=>to!==address).map(([name,to])=>`<a href="${to}">${t(...name)}</a>`).join('')}</nav></li>`
  }
  function showWing(){
    for(const g of el.querySelectorAll('.building .wing'))g.classList.toggle('open',g.dataset.wing===wing.id)
    q('.wingTabs').innerHTML=wings.map(w=>`<button type="button" role="tab" id="wing-${w.id}" aria-controls="wingHall" aria-selected="${w===wing}" tabindex="${w===wing?0:-1}" style="--tone:${w.tone}">${t(...w.name)}</button>`).join('')
    const hall=q('.wingHall')
    hall.style.setProperty('--tone',wing.tone)
    hall.setAttribute('aria-labelledby','wing-'+wing.id)
    hall.innerHTML=`<div class="head"><h2>${t(...wing.name)}</h2><p>${t(...wing.text)}</p></div><div class="wingView">${view(wing.id,wingLayer({wing,names:id=>t(...museum(id).short)}),...wingBox(wing,measures('wide')).slice(2))}</div><ul>${wing.museums.map(card).join('')}</ul>`
    const bar=q('.wingTabs'),tab=bar.querySelector('[aria-selected=true]')
    bar.scrollLeft=tab.offsetLeft-bar.offsetLeft-(bar.clientWidth-tab.offsetWidth)/2
    drawn?.()
  }
  function showBuilding(){
    const shape=narrow.matches?'tall':'wide',{width,height}=measures(shape)
    q('.building').innerHTML=view(shape,openLayer({wings,names:w=>t(...w.name),view:shape}),width,height)
    for(const hall of el.querySelectorAll('.building .hall'))hall.insertAdjacentHTML('afterbegin',`<title>${t(...museum(hall.dataset.museum).name)}</title>`)
  }
  function render(){
    const {to,name,text}=opener,[words,address]=tries[opener.id],others=newest(opener.id)
    el.innerHTML=`<section class="foyer"><div class="wrap"><a class="up" href="${links.start}">${icon(ChevronLeft)}Start</a>
        <h1 tabindex="-1">${t('Museums','Museen')}</h1>
        <div class="front"><div class="chosen"><a class="large" href="${to}">${picture(opener)}<span><strong>${t(...name)}</strong><small>${t(...text)}</small></span></a><a class="try" href="${address}">${t(...words)}${icon(ArrowRight)}</a></div>
          ${others.length?`<div class="newest"><h2>${t('Newly opened','Neu eröffnet')}</h2><ul>${others.map(m=>`<li><a href="${m.to}">${picture(m,' loading="lazy"')}<span><strong>${t(...m.short)}</strong><small>${t(...tries[m.id][0])}</small></span></a></li>`).join('')}</ul></div>`:''}</div></div></section>
      <section class="grounds"><div class="wrap"><div class="head"><h2>${t('Choose a wing','Wählen Sie einen Flügel')}</h2><p>${inWings()}</p></div>
        <div class="building" data-way="museums"></div></div></section>
      <section class="wingRooms"><div class="wrap"><div class="wingBar"><button type="button" class="toPlan">${icon(Plan)}<span>${t('Plan','Plan')}</span></button><div class="wingTabs" role="tablist" aria-label="${t('Wings','Flügel')}"></div></div>
        <div class="wingHall" id="wingHall" role="tabpanel"></div></div></section>`
    showBuilding()
    showWing()
  }
  const glide=(to,smooth=true)=>to.scrollIntoView({behavior:smooth&&!calm.matches?'smooth':'auto',block:'start'})
  /** Opens a wing by its id. of: a museum whose room and card are marked. smooth: whether the page glides there. */
  function open(id,{go=true,of,smooth}={}){
    const next=wings.find(w=>w.id===id)
    if(!next)return
    wing=next
    showWing()
    if(!go)return
    const at=of&&q(`.wingHall li[data-museum=${of}]`)
    glide(q('.wingRooms'),smooth)
    if(!at)return
    at.classList.add('found')
    q(`.wingView [data-museum=${of}]`).classList.add('found')
    if(narrow.matches)at.parentElement.scrollLeft=at.offsetLeft-16
  }
  el.addEventListener('click',e=>{
    const tab=e.target.closest('[role=tab]'),hall=e.target.closest('.building .wing'),room=e.target.closest('.wingView .hall')
    // On a phone the rooms are too small to aim at, there a tap opens the wing.
    if(hall)open(hall.dataset.wing,{of:narrow.matches?'':e.target.closest('.hall')?.dataset.museum})
    else if(room)q(`.wingHall li[data-museum=${room.dataset.museum}] .house`).click()
    else if(tab){
      e.stopPropagation()
      open(tab.id.slice(5),{go:false})
      q('.wingTabs [aria-selected=true]').focus({preventScroll:true})
    }
    else if(e.target.closest('.toPlan'))glide(q('.grounds'))
  })
  el.addEventListener('keydown',e=>{
    if(!e.target.closest('[role=tab]'))return
    const at=wings.indexOf(wing),to={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:wings.length-1}[e.key]
    if(to===undefined)return
    e.preventDefault()
    // The page listens for the keys of its other tabs too.
    e.stopPropagation()
    open(wings.at(to%wings.length).id,{go:false})
    q('.wingTabs [aria-selected=true]').focus({preventScroll:true})
  })
  narrow.addEventListener('change',()=>{if(q('.building')){showBuilding();showWing()}})
  return {el,render,open,
    /** Another museum stands large on the next visit. */
    change(next){opener=next;wing=wingOf(next.id);if(el.firstChild)render()},
    get opener(){return opener}}
}
