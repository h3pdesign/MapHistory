import {createElement,ArrowLeft} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {fetch} from './files.js'
import {leaving} from './trail.js'
import {hallPlan,museumNav} from './museum.js'
import {rome} from './rulersRome.js'
import {shoguns} from './rulersShoguns.js'
import {historians} from './rulersHistorians.js'
import {button,make,of,plain,t,thing} from './rulersParts.js'
import './rulers.css'

// The museum of rulers and historians, with a wing for Rome, one for the shoguns and one for the ancient historians.
// A wing gives its words, the people at its entrance and build(visit) for its halls: {id,number,title,wall,el,people,parts}.
// people are on show and have a tile, words and terms for the search. parts stand on the wall behind: {el,unit,update(asked)},
// where update shows what fits and tells how much that is. scripts/lineage_cut.py frees busts and coins from their photographs.
const wings=[rome,shoguns,historians]

export function createRulers(leave){
  const el=make('dialog')
  el.id='rulers'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const doors=make('div','rulerWings'),show=make('select'),find=Object.assign(make('input'),{type:'search'}),count=make('span'),ways=make('div','rulerWays'),wall=make('div','rulerWall')
  doors.setAttribute('role','group')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle'))
  let nav=museumNav('rulers')
  el.append(header,nav,make('div','rulerTools',doors,show,find,count,ways),plan.el,wall)
  document.body.append(el)
  musicButton(header)
  languageButton(header)

  // Halls that were built once stay, until the language changes.
  let shapes,wing=rome,rooms=[],door,spoken=''
  const loaded=new Map(),built=new Map()
  const visit=key=>{leaving();wing.open(el,key).catch(console.error)}
  const person=()=>el.querySelector('.ordersOverview[open]')

  function entrance(){
    const names=new Map(rooms.flatMap(room=>room.people).map(one=>[one.key,one]))
    return make('section','rulerEntrance',make('div','rulerWelcome',make('p','rulerLetters',wing.letters),make('h2','',of(wing.title)),make('p','',of(wing.text))),
      make('div','rulerRow',wing.entrance.map(key=>{
        const one=names.get(key),b=button('',one.open,thing(one),make('span','',one.short||one.name))
        b.querySelector('img').loading='eager'
        return b
      })))
  }
  function labels(){
    if(spoken!==language){
      spoken=language
      built.clear()
      const next=museumNav('rulers')
      nav.replaceWith(next)
      nav=next
      heading.textContent=t('Rulers and historians','Herrscher und Historiker')
      el.setAttribute('aria-label',heading.textContent)
      back.setAttribute('aria-label',t('Back','Zurück'))
      find.placeholder=t('Name or year','Name oder Jahr')
      find.setAttribute('aria-label',t('Search a name or year','Name oder Jahr suchen'))
      show.setAttribute('aria-label',t('Show','Zeigen'))
      doors.setAttribute('aria-label',t('Wings','Flügel'))
      doors.replaceChildren(...wings.map(own=>Object.assign(button('',()=>{if(own!==wing){leaving();enter(own).catch(console.error)}},of(own.tab)),{value:own.id})))
    }
    for(const b of doors.children)b.setAttribute('aria-pressed',String(b.value===wing.id))
    const mode=show.value
    show.hidden=!wing.modes
    show.replaceChildren(...(wing.modes||[['',['','']]]).map(([id,words])=>new Option(of(words),id)))
    show.value=mode
    if(show.selectedIndex<0)show.selectedIndex=0
    ways.replaceChildren(...wing.ways.map(([view,icon,words])=>{
      const b=button('',()=>visit(view),createElement(icon),make('span','',of(words)))
      b.title=of(words)
      return b
    }))
  }
  function draw(){
    labels()
    if(!built.has(wing.id)){
      rooms=loaded.get(wing.id).build(visit)
      for(const {el:room,parts} of rooms)if(parts.length)room.append(make('div','hallBack',parts.map(part=>part.el)))
      built.set(wing.id,[rooms,entrance(),make('p','rulerNote',of(wing.note))])
    }
    const [halls,start,note]=built.get(wing.id)
    rooms=halls;door=start
    wall.dataset.wing=wing.id
    wall.replaceChildren(door,...rooms.map(room=>room.el),note)
    plan.draw(rooms)
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean),year=words.find(w=>/^\d+$/.test(w)),names=words.filter(w=>w!==year),number=+year||0,mode=show.value
    // A year finds everybody who ruled or lived in it, before or after Christ.
    const then=({terms})=>!number||terms.some(([a,b])=>[number,-number].some(y=>a<=y&&y<=b))
    let people=0
    const more=new Map()
    for(const room of rooms){
      let shown=0
      for(const one of room.people){
        const on=(mode!=='emperors'||one.emperor)&&(mode!=='consuls'||!one.emperor)&&then(one)&&names.every(w=>one.words.includes(w))
        one.tile.hidden=!on
        shown+=on
      }
      let behind=0
      for(const part of room.parts){
        const n=Number(part.update({names,number,mode}))
        part.el.hidden=!n
        behind+=n
        if(part.unit&&n)more.set(of(part.unit),(more.get(of(part.unit))||0)+n)
      }
      room.el.classList.toggle('bare',!behind)
      room.el.hidden=!shown&&!behind
      people+=shown
    }
    wall.classList.toggle('searched',words.length>0)
    door.hidden=!!(words.length||mode)
    wall.querySelector('.rulerNone')?.remove()
    if(!people&&!more.size)wall.prepend(make('p','rulerNone',t('Nobody found. Try another name or year.','Niemand gefunden. Versuchen Sie einen anderen Namen oder ein anderes Jahr.')))
    count.textContent=words.length?[people&&t(`${people} on show`,`${people} ausgestellt`),...[...more].map(([unit,n])=>n+' '+unit)].filter(Boolean).join(' · '):''
    plan.draw()
  }
  /** Goes into a wing. state keeps what a place on the way back had chosen. */
  async function enter(own,state={}){
    if(!loaded.has(own.id)){
      shapes??=await fetch('./lineages/cut/museum.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('museum');return r.json()})
      const data=await own.load(shapes[own.id])
      loaded.set(own.id,data)
    }
    person()?.close()
    wing=own
    labels()
    find.value=state.words||''
    show.value=state.mode||''
    if(show.selectedIndex<0)show.selectedIndex=0
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('wingchange',{detail:own.id}))
  }
  find.oninput=show.onchange=()=>{filter();wall.scrollTop=0}
  onLanguage(()=>{if(loaded.has(wing.id))draw()})
  el.place=()=>{
    const was={wing,words:find.value,mode:show.value},open=person()?.place()
    return async()=>{
      await enter(was.wing,was)
      await open?.()
    }
  }
  /** Opens #rulers, with ?wing=rome, shoguns or historians, ?hall=ID at a hall, ?show=emperors or consuls, and ?person=KEY at a page. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),asked=query.get('person')
    if(!el.open)el.showModal()
    await enter(wings.find(own=>own.id===query.get('wing'))||rome,{mode:query.get('show')})
    rooms.find(room=>room.id===query.get('hall'))?.el.scrollIntoView()
    if(asked&&loaded.get(wing.id).has(asked))await wing.open(el,asked)
  }
  return el
}
