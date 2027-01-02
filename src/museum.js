import './museum.css'
import {createElement,Landmark,MessageSquarePlus,ZoomIn,ZoomOut} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {museums} from './museums.js'
import {wings,wingOf} from './museumWings.js'
import {app} from './app.js'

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
// How large everything on show is, in percent, the same in all museums and kept for the next visit. The style sheets multiply with --show.
const usual=100,least=60,most=180
let size=usual
try{size=Math.min(most,Math.max(least,+localStorage.getItem('maphistory.museumSize')||usual))}catch{}
/** The size of things on show, 1 is the usual one. The window gets the event museumsize when a new one is chosen. */
export const showSize=()=>size/100
function resize(){
  if(typeof document==='undefined')return
  document.documentElement.style.setProperty('--show',showSize())
  for(const input of document.querySelectorAll('.sizeSlider input'))tell(input)
}
function tell(input){
  input.value=size
  input.style.setProperty('--pct',(size-least)/(most-least)*100+'%')
  input.setAttribute('aria-valuetext',size+' %')
  input.title=input.ariaLabel=language==='de'?'Größe der Ausstellungsstücke':'Size of the exhibits'
}
resize()

// A shared preference for the stone below exhibits. Wooden model stands belong to the images.
const pedestalKey='orbiseum.museumPedestals'
function setPedestals(visible){
  document.documentElement.classList.toggle('museumPedestals',visible)
  for(const toggle of document.querySelectorAll('[data-pedestals]'))toggle.checked=visible
  try{localStorage.setItem(pedestalKey,visible?'yes':'no')}catch{}
}
try{if(localStorage.getItem(pedestalKey)==='yes')document.documentElement.classList.add('museumPedestals')}catch{}
export function pedestalToggle(){
  const input=Object.assign(document.createElement('input'),{type:'checkbox',checked:document.documentElement.classList.contains('museumPedestals')})
  input.dataset.pedestals=''
  input.onchange=()=>setPedestals(input.checked)
  return input
}
/** The slider that makes everything on show in scroller larger or smaller. items finds the things on show. What is in the middle of the screen stays there. */
export function sizeSlider(scroller,items='.exhibit'){
  const input=Object.assign(document.createElement('input'),{type:'range',min:least,max:most,step:1})
  const middle=el=>{const {top,height}=el.getBoundingClientRect();return top+height/2}
  let held,at,free,waiting
  function hold(){
    clearTimeout(free)
    free=setTimeout(()=>{held=undefined;scroller.style.overflowAnchor=''},500)
    if(held!==undefined)return
    held=null
    // At the top the page begins with its title, whatever the size.
    if(scroller.scrollTop<40)return
    scroller.style.overflowAnchor='none'
    const line=middle(scroller)
    let nearest=Infinity
    for(const el of scroller.querySelectorAll(items)){
      if(!el.offsetParent)continue
      const y=middle(el),far=Math.abs(y-line)
      if(far<nearest){nearest=far;held=el;at=y}
    }
  }
  input.oninput=()=>{
    waiting??=requestAnimationFrame(()=>{
      waiting=null
      hold()
      size=Math.abs(input.value-usual)<4&&Math.abs(input.value-size)>1?usual:+input.value
      resize()
      if(held)scroller.scrollTop+=middle(held)-at
    })
  }
  input.onchange=()=>requestAnimationFrame(()=>{
    try{localStorage.setItem('maphistory.museumSize',size)}catch{}
    dispatchEvent(new Event('museumsize'))
  })
  tell(input)
  return make('div','sizeSlider',createElement(ZoomOut),input,createElement(ZoomIn))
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
/** The facts below the title of an object, [name, value] each. Those without a value are left out, and the first three stay. */
export function keyFacts(...facts){
  const rows=facts.filter(row=>row&&row[1]).slice(0,3)
  return rows.length?make('dl','keyFacts',...rows.map(([name,value])=>{
    const dd=make('dd','',value)
    dd.classList.toggle('long',dd.textContent.length>34)
    return make('div','',make('dt','',name),dd)
  })):''
}
/** A part of the page of an object that opens on a tap. */
export const unfold=(title,...parts)=>parts.some(Boolean)?make('details','unfold',make('summary','',title),make('div','',...parts)):''
/** The row above the halls: their plan, which marks the one in view, and the slider for the size. draw takes [{el,number,title,wall}] and may be called again, hidden halls lose their button. */
export function hallPlan(scroller,label){
  const nav=make('nav',''),slider=sizeSlider(scroller)
  const name=make('span',''),toggle=make('label','pedestalChoice',pedestalToggle(),name)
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
  return {el:make('div','hallPlan',nav,toggle,slider),draw(list){
    if(list)nav.replaceChildren(...(halls=list.map(h=>{
      const button=make('button',pale(h.wall)?'light':'',make('i','',String(h.number)),h.title)
      button.type='button'
      button.style.setProperty('--wall',h.wall)
      button.onclick=()=>h.el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
      return {...h,button}
    })).map(h=>h.button))
    nav.setAttribute('aria-label',label())
    name.textContent=language==='de'?'Sockel':'Pedestals'
    toggle.title=language==='de'?'Weiße Sockel in allen Museen anzeigen':'Show white pedestals in all museums'
    tell(slider.children[1])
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
  // The way back to the plan of the building, then the museums of the same wing. A page outside the museums shows the six wings.
  const wing=wingOf(current),plan=links.start+'?museums'
  nav.innerHTML=`<a href="${plan}${wing?'&wing='+wing.id:''}">${createElement(Landmark).outerHTML}${t('All museums','Alle Museen')}</a>`
    +(wing?`<span style="--tone:${wing.tone}">${t(...wing.name)}</span>`+wing.museums.map(id=>museums.find(m=>m.id===id)).map(({id,to,short})=>`<a href="${to}"${id===current?' aria-current="page"':''}>${t(...short)}</a>`).join('')
      :wings.map(({id,name})=>`<a href="${plan}&wing=${id}">${t(...name)}</a>`).join(''))
    +(app?'':`<a href="${links.request}${museums.some(m=>m.id===current)?'?museum='+current:''}"${current==='request'?' aria-current="page"':''}>${createElement(MessageSquarePlus).outerHTML}${t('Request an exhibit','Exponat wünschen')}</a>`)
  // On a phone the row is wider than the screen. The open museum stays in view.
  requestAnimationFrame(()=>{
    const own=nav.querySelector('[aria-current]')
    if(own)nav.scrollLeft=own.offsetLeft-nav.offsetLeft-(nav.clientWidth-own.offsetWidth)/2
  })
  return nav
}
