import './mapHalls.css'
import {language,t} from './i18n.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {rooms,shapes} from './regionStories.js'
import {byAge,regions,smallFile} from './regions.js'

const colours=['#7a3f4b','#35606b','#6d6a45','#5a4a63','#8f5236','#4b5563']
const kinds=[['','All landscapes'],['mountain','Mountains'],['city','Cities'],['coast','Coasts and islands'],['country','Countryside']]
const orders=[['place','By landscape'],['old','By age, oldest first'],['new','By age, newest first'],['maker','By maker']]
let kind='',order='place'

/** The halls of the old maps in host, sorted into rooms by landscape, age or maker. */
export function mapHalls(host,{current,open}){
  host.innerHTML='<div class="mapFilters"><select></select><select></select><span role="status"></span></div><div class="mapHalls" tabindex="0"></div>'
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
      const makers=Map.groupBy(list,x=>x.m.maker),single=of(x=>makers.get(x.m.maker).length===1)
      return [...[...makers].filter(([,own])=>own.length>1).sort((a,b)=>b[1].length-a[1].length).map(([name,own])=>({title:t(name),list:own})),{title:t('Other makers'),list:single}]
    }
    const ages=[['Before 1800',0,1800],['19th century',1800,1900],['20th century',1900,2000]].map(([name,from,to])=>({title:t(name),list:of(x=>x.m.made>=from&&x.m.made<to)}))
    return order==='old'?ages:ages.reverse().map(g=>({...g,list:g.list.reverse()}))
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
    // The halls stand in a window above the map, which would stay in front of the next view.
    others.onclick=e=>{if(e.target.closest('a'))host.closest('dialog').close()}
    halls.replaceChildren(others,...drawn.map(h=>h.el))
    halls.scrollTop=0
    plan.draw(drawn)
  }
  byKind.onchange=byOrder.onchange=draw
  draw()
}
