import './museum.css'
import {createElement,Landmark} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {museums} from './museums.js'

const make=(tag,name,...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
// White or dark lettering, whichever is easier to read on a wall of this colour.
export const pale=wall=>{
  const [r,g,b]=[1,3,5].map(i=>(parseInt(wall.slice(i,i+2),16)/255)**2.2)
  return .21*r+.72*g+.07*b>.27
}
/** Something on show, as a button. thing is a picture, drawing or canvas, label a list of lines, the first of them the title. cased puts it under glass, plinth on a stone outside a hall. */
export function exhibit({thing,label:[title,...lines],open,cased,plinth}){
  thing.classList.add('exhibitThing')
  const el=make('button','exhibit'+(plinth?' onPlinth':''),cased?make('span','exhibitCase',thing):thing,make('span','exhibitLabel',make('strong','',title),...lines.filter(Boolean).map(line=>make('small','',line))))
  el.type='button'
  el.onclick=open
  return el
}
/** Exhibits without a room, on whatever ground the page has. large gives one of them all the place. */
export const display=(exhibits,large)=>make('div','display'+(large?' large':''),...exhibits)
/** A room. hanging and standing are exhibits for the wall and for plinths. wall is a colour like #41616f, and light for dark lettering follows from it. */
export function hall({number,title,dates,text,wall='#5b6b66',light=pale(wall),hanging=[],standing=[]}){
  const el=make('section','hall'+(light?' light':''),
    make('div','hallHead',number&&make('span','hallNo',String(number)),make('h2','',title),dates&&make('small','',dates),text&&make('p','',text)),
    hanging.length&&make('div','hallWall',...hanging),standing.length&&make('div','hallFloor',...standing))
  el.style.setProperty('--wall',wall)
  return el
}
/** The plan of the halls, which marks the one in view. draw takes [{el,number,title,wall}] and may be called again, hidden halls lose their button. */
export function hallPlan(scroller,label){
  const nav=make('nav','hallPlan')
  let halls=[],now
  function mark(){
    const line=scroller.getBoundingClientRect().top+scroller.clientHeight*.4
    const next=halls.findLast(h=>!h.el.hidden&&h.el.getBoundingClientRect().top<line)
    if(next===now)return
    now?.button.removeAttribute('aria-current')
    now=next
    if(!now)return
    now.button.setAttribute('aria-current','true')
    nav.scrollTo({left:now.button.offsetLeft-nav.offsetLeft-(nav.clientWidth-now.button.offsetWidth)/2,behavior:'smooth'})
  }
  let waiting
  scroller.addEventListener('scroll',()=>{waiting??=requestAnimationFrame(()=>{waiting=null;mark()})},{passive:true})
  return {el:nav,draw(list){
    if(list)nav.replaceChildren(...(halls=list.map(h=>{
      const button=make('button',pale(h.wall)?'light':'',make('i','',String(h.number)),h.title)
      button.type='button'
      button.style.setProperty('--wall',h.wall)
      button.onclick=()=>h.el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
      return {...h,button}
    })).map(h=>h.button))
    nav.setAttribute('aria-label',label())
    for(const h of halls)h.button.hidden=h.el.hidden
    now=null
    mark()
  }}
}
/** The row at the top of a museum that leads to the others. Call it again when the language changes. */
export function museumNav(current){
  const nav=document.createElement('nav')
  nav.className='museumNav'
  const t=(en,de)=>language==='de'?de:en
  nav.setAttribute('aria-label',t('Museums','Museen'))
  nav.innerHTML=`<a href="${links.start}?museums">${createElement(Landmark).outerHTML}${t('Museums','Museen')}</a>`
    +museums.map(({id,to,short})=>`<a href="${to}"${id===current?' aria-current="page"':''}>${t(...short)}</a>`).join('')
  // On a phone the row is wider than the screen. The open museum stays in view.
  requestAnimationFrame(()=>{
    const own=nav.querySelector('[aria-current]')
    if(own)nav.scrollLeft=own.offsetLeft-nav.offsetLeft-(nav.clientWidth-own.offsetWidth)/2
  })
  return nav
}
