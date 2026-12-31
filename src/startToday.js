// The front page of the day's museum newspaper and the random discovery on the start page. scripts/today.py chooses the events.
import {createElement,ArrowRight,Shuffle} from 'lucide'
import {language} from './i18n.js'
import {links} from './links.js'
import {fetch,locate} from './files.js'

const t=(en,de)=>language==='de'?de:en
// The kinds of events with their colours, as in src/history.js.
const topics={b:['Battle','Schlacht','#bb3826'],w:['Naval battle','Seeschlacht','#1f3a73'],s:['Shipwreck','Schiffswrack','#0a7886'],p:['Politics','Politik','#6f4aaa'],n:['Nature','Natur','#18795c'],
  i:['Science','Wissen','#1166af'],d:['Birth','Geburt','#ba5074'],l:['Life','Lebensweg','#994c17'],c:['Culture','Kultur','#997216'],t:['Saga','Saga','#8e2a7e']}
/** Address of an event on the globe, or of a ruler in the family trees. */
export const addressOf=([year,title,,,,,,person])=>person?links.genealogy+'?person='+person:links.history+'?event='+encodeURIComponent(year+' '+title)
// The archive also files some treaties and deaths under births.
export const kindOf=([,title,,,,topic])=>topic==='d'&&!/\bbirth\b|\bborn\b/i.test(title)?['Event','Ereignis']:topics[topic]
const yearOf=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):y<1000?t(' CE',' n. Chr.'):'')
const any=list=>list[Math.floor(Math.random()*list.length)]

/** The section, which stays when the page is drawn again. groups holds lists of discoveries: {kind,name:[en,de],years(),to,image}. */
export function startToday(groups){
  const el=document.createElement('section')
  el.className='today'
  el.innerHTML=`<div class="days"><h2></h2><div class="fold"></div></div>
    <div class="surprise"><a aria-live="polite"></a><button type="button">${createElement(Shuffle).outerHTML}<span></span></button></div>`
  const q=s=>el.querySelector(s)
  let date,front,great,found=any(any(groups))
  async function load(){
    const now=new Date(),key=now.toDateString()
    if(date?.toDateString()===key)return
    date=now
    try{
      // The paper and its typefaces are a file of their own, so that the page does not wait for them.
      const next=await (await import('./paper/front.js')).loadFront(now)
      if(date===now)front=next
    }catch(error){
      // Without its files the discovery stands alone. The next look at the page tries again.
      console.error(error)
      if(date===now){front=null;date=undefined}
    }
    render()
  }
  function render(){
    const to=(href,...words)=>`<a href="${href}">${t(...words)}${createElement(ArrowRight).outerHTML}</a>`
    q('h2').innerHTML=`<span>${t('On this day','An diesem Tag')}</span> ${to(links.newspaper,'Read the newspaper','Zur Zeitung')}${to(links.newspaper+'?week','The week','Die Woche')}`
    q('.days').hidden=front===null
    // The empty sheet keeps the height until the paper is there.
    front?.(q('.fold'))
    discover()
  }
  function discover(){
    const {kind,name,years,to,image,tone}=found,link=q('.surprise a')
    link.href=to
    link.style.setProperty('--tone',tone??'var(--accent)')
    link.innerHTML=`${image?`<img src="${locate(image)}" alt="">`:''}<small>${t('Discover','Entdecken')} · ${t(...kind)}</small><strong>${t(...name)}</strong><span>${years()}</span>`
    const again=q('button')
    again.lastChild.textContent=t('Something else','Etwas anderes')
    // Phones show only the arrows.
    again.setAttribute('aria-label',again.lastChild.textContent)
  }
  q('button').onclick=async()=>{
    // Great events of all ages join in from the first press.
    great??=await fetch('./today/any.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>{})
    const last=found.to
    do{
      if(great&&Math.random()<.5){
        const row=any(great),[year,en,de,place,ort,topic]=row
        found={kind:kindOf(row),name:[en,de],years:()=>yearOf(year)+' · '+t(place,ort),to:addressOf(row),tone:topics[topic][2]}
      }else found=any(any(groups))
    }while(found.to===last)
    discover()
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
  load()
  return {el,render}
}
