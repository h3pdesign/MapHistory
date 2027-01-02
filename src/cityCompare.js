import {createElement,X} from 'lucide'
import {language} from './i18n.js'

// Then and now in a 3D city. The city of the timeline is the past. Over it lies the same city in a later year, seen by
// the same eye, and a slider blends one into the other. The later city is a scene of its own, gone when the panel closes.
const t=(en,de)=>language==='de'?de:en
const today=2026

/** The later year a city is compared with at first: today, or the last period it has in 3D. */
export const latest=periods=>periods.at(-1)[0]
/** The past for a year: the year itself, or the first period if too little changed since to be worth comparing. */
export const earlier=(periods,year)=>year<=latest(periods)-100?year:periods[0][0]

/**
 * host: the element with the picture of the city. foot: where the panel stands. periods: [year, [en, de]] of the city.
 * dated(year) writes a year, year() is that of the timeline, choose(year) moves it. build(year, host, names, hidden)
 * draws the city of a year into an element and promises its scene; hidden() says whether nobody sees it.
 * end is the last year in 3D. changed(on) is told when the comparison opens or closes, redraw() draws both pictures again.
 */
export function thenAndNow({host,foot,periods,end,dated,year,choose,build,changed,redraw}){
  const button=document.createElement('button'),panel=document.createElement('section'),over=document.createElement('div'),names=document.createElement('canvas')
  let world=null,now=latest(periods),part=.5,on=false,turn=0
  button.setAttribute('aria-pressed','false')
  panel.className='cityCompare';panel.hidden=true
  panel.innerHTML='<div><select></select><select></select><button class="icon"></button></div><input type="range" min="0" max="100" step="1"><p></p>'
  const [then_,now_]=panel.querySelectorAll('select'),close_=panel.querySelector('button'),slider=panel.querySelector('input'),note=panel.querySelector('p')
  close_.append(createElement(X))
  over.className='cityNow';over.inert=true;names.className='cityNames'
  foot.querySelector('.cityLine').before(panel)
  const label=(el,text)=>{el.title=text;el.setAttribute('aria-label',text)}
  function options(select,chosen){
    const list=periods.some(([y])=>y===chosen)?periods:[...periods,[chosen]].sort((a,b)=>a[0]-b[0])
    select.replaceChildren(...list.map(([y,name])=>new Option(name?dated(y)+' · '+t(...name):dated(y),y,false,y===chosen)))
  }
  function labels(){
    button.textContent=latest(periods)===today?t('Then and now','Damals und heute'):t('Compare two years','Zwei Jahre vergleichen')
    panel.setAttribute('aria-label',button.textContent)
    label(then_,t('Earlier year','Früheres Jahr'));label(now_,t('Later year','Späteres Jahr'))
    label(close_,t('End the comparison','Vergleich beenden'));slider.setAttribute('aria-label',t('Blend the two years','Die beiden Jahre überblenden'))
    note.hidden=end===today
    note.textContent=end===today?'':t(`In 3D this city ends in ${dated(end)}. Today is not shown.`,`In 3D endet diese Stadt ${dated(end)}. Das Heute fehlt.`)
    years()
  }
  function years(){options(then_,year());options(now_,now);blend()}
  function blend(){
    slider.value=Math.round(part*100);slider.style.setProperty('--pct',part*100+'%')
    slider.setAttribute('aria-valuetext',part===0?dated(year()):part===1?dated(now):`${Math.round(part*100)} % ${dated(now)}`)
    over.style.opacity=world?part:0
    // The names of both years would cover each other, so only those of the year that is seen better show.
    host.classList.toggle('later',leads())
  }
  const leads=()=>Boolean(world)&&part>.5
  async function raise(){
    const mine=++turn
    world?.dispose();world=null
    over.replaceChildren()
    blend();panel.classList.add('waiting')
    try{
      const made=await build(now,over,names,()=>part===0)
      if(mine!==turn)return made?.dispose()
      world=made
    }catch(error){console.error(error);if(mine===turn)close();return}
    panel.classList.remove('waiting')
    blend()
  }
  function open(){
    if(on)return
    on=true;part=.5
    host.querySelector(':scope>.cityNames').after(over,names)
    panel.hidden=false;button.setAttribute('aria-pressed','true')
    const from=earlier(periods,year())
    if(from!==year())choose(from)
    years();changed(true)
    raise()
  }
  function close(){
    if(!on)return
    on=false;turn++
    world?.dispose();world=null
    over.replaceChildren();over.remove();names.remove();blend()
    panel.hidden=true;panel.classList.remove('waiting');button.setAttribute('aria-pressed','false')
    changed(false)
  }
  button.onclick=()=>on?close():open()
  close_.onclick=()=>{close();button.focus()}
  then_.onchange=()=>choose(Number(then_.value))
  now_.onchange=()=>{now=Number(now_.value);blend();raise()}
  slider.oninput=()=>{
    const was=part
    part=slider.value/100;blend()
    // Whoever was out of sight missed the last movements.
    if(was===0||was===1)redraw()
  }
  return {button,labels,years,close,
    /** The scene of the later year, or null. */
    get world(){return world},
    /** Whether the later year covers the earlier one whole, and whether it is the one that is seen better. */
    covers:()=>Boolean(world)&&part===1,leads}
}
