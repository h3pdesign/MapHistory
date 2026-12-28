// "On this day" and the random discovery on the start page. scripts/today.py chooses the events, one small file a month.
import {createElement,Shuffle} from 'lucide'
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
  el.innerHTML=`<div class="days"><h2></h2><ul></ul></div>
    <div class="surprise"><a aria-live="polite"></a><button type="button">${createElement(Shuffle).outerHTML}<span></span></button></div>`
  const q=s=>el.querySelector(s)
  let date,rows,great,found=any(any(groups))
  async function load(){
    const now=new Date(),key=now.toDateString()
    if(date?.toDateString()===key)return
    date=now;rows=undefined
    render()
    try{
      const month=await (await fetch(`./today/${now.getMonth()+1}.json`,{cache:'no-cache'})).json()
      if(date===now)rows=month[now.getDate()]
    }catch{
      // Without the file the discovery stands alone. The next look at the page tries again.
      if(date===now){rows=[];date=undefined}
    }
    render()
  }
  function render(){
    const day=(date??new Date()).toLocaleDateString(language==='de'?'de':'en-GB',{day:'numeric',month:'long'})
    q('h2').innerHTML=`${t('On this day','An diesem Tag')} <small>${day}</small>`
    q('.days').hidden=rows?.length===0
    // Empty places keep the height until the file is there.
    q('ul').innerHTML=(rows??Array(4).fill(null)).map(row=>{
      if(!row)return '<li></li>'
      const [year,en,de,place,ort,topic,julian]=row
      return `<li><a href="${addressOf(row)}" style="--tone:${topics[topic][2]}"><small${julian?` title="${t('Date in the Julian calendar, which was in use then','Datum im damals gebräuchlichen julianischen Kalender')}"`:''}>${yearOf(year)}${julian?` · ${t('Julian calendar','julianisch')}`:''}</small><strong>${t(en,de)}</strong><span>${t(place,ort)}</span></a></li>`
    }).join('')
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
