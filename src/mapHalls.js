import './mapHalls.css'
import {language,t} from './i18n.js'
import {guideButton} from './audioGuide.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {rooms,shapes} from './regionStories.js'
import {ages,byAge,kinds,makerOf,regions,smallFile} from './regions.js'

export const colours=['#7a3f4b','#35606b','#6d6a45','#5a4a63','#8f5236','#4b5563']
const orders=[['place','By landscape'],['old','By age, oldest first'],['new','By age, newest first'],['maker','By maker']]
let kind='',order='place'

/** The halls of the old maps in host, sorted into rooms by landscape, age or maker. */
export function mapHalls(host,{current,open}){
  host.innerHTML='<div class="mapFilters"><select></select><select></select><span role="status"></span></div><div class="mapHalls" tabindex="0"></div>'
  host.closest('dialog')?.addEventListener('close',guideButton(host.querySelector('.mapFilters')),{once:true})
  const [byKind,byOrder]=host.querySelectorAll('select'),halls=host.querySelector('.mapHalls')
  byKind.setAttribute('aria-label',t('Landscapes'))
  byOrder.setAttribute('aria-label',t('Order'))
  byKind.append(...kinds.map(([id,name])=>new Option(t(name),id,false,id===kind)))
  byOrder.append(...orders.map(([id,name])=>new Option(t(name),id,false,id===order)))
  const plan=hallPlan(halls,()=>t('Halls'))
  halls.before(plan.el)

  const all=regions.flatMap(r=>r.maps.map(m=>({r,m}))).sort((a,b)=>byAge(a.m,b.m))
  function framed({r,m}){
    const img=document.createElement('img'),frame=document.createElement('span'),shape=shapes[m.id]||shapes[r.id]
    img.src='./'+smallFile(m)
    img.alt=''
    img.loading='lazy'
    img.decoding='async'
    frame.className='mapFrame '+(m.made<1800?'gilt':m.made<1900?'walnut':'black')
    // Pictures of any shape take about the same area.
    frame.style.setProperty('--w',Math.round(262*Math.sqrt(shape)))
    img.style.aspectRatio=shape
    frame.append(img)
    const el=exhibit({thing:frame,label:[t(m.name),t(m.year)+(order==='place'?'':' · '+t(r.name)),t(m.maker),m.id===current&&t('On show now')],open:()=>open(r,m)})
    if(m.id===current)el.setAttribute('aria-current','true')
    return el
  }
  function groups(list){
    const of=test=>list.filter(test),de=language==='de'?2:1
    if(order==='place')return regions.map(r=>({title:t(r.name),wall:rooms[r.id][0],text:rooms[r.id][de],place:t(r.country),list:of(x=>x.r===r)}))
    if(order==='maker'){
      const makers=Map.groupBy(list,x=>makerOf(x.m)),single=of(x=>makers.get(makerOf(x.m)).length===1)
      return [...[...makers].filter(([,own])=>own.length>1).sort((a,b)=>b[1].length-a[1].length).map(([name,own])=>({title:t(name),list:own})),{title:t('Other makers'),list:single}]
    }
    const periods=ages.map(([name,from,to])=>({title:t(name),list:of(x=>x.m.made>=from&&x.m.made<to)}))
    return order==='old'?periods:periods.reverse().map(g=>({...g,list:g.list.reverse()}))
  }
  function draw(){
    kind=byKind.value
    order=byOrder.value
    const list=all.filter(({r})=>!kind||r.kind===kind)
    host.querySelector('.mapFilters span').textContent=list.length+' '+t('maps')
    const drawn=groups(list).filter(g=>g.list.length).map((g,i)=>{
      const wall=g.wall||colours[i%colours.length]
      const dates=[g.place,g.list.length>1&&g.list.length+' '+t('maps')].filter(Boolean).join(' · ')
      return {number:i+1,title:g.title,wall,el:hall({number:i+1,title:g.title,dates,text:g.text,wall,light:false,hanging:g.list.map(framed)})}
    })
    const others=museumNav('maps')
    others.onclick=e=>{if(e.target.closest('[aria-current]'))e.preventDefault()}
    host.querySelector('.museumNav')?.remove()
    host.prepend(others)
    halls.replaceChildren(...drawn.map(h=>h.el))
    halls.scrollTop=0
    plan.draw(drawn)
  }
  byKind.onchange=byOrder.onchange=draw
  draw()
}
