import {createElement,ArrowLeft} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {hallPlan,museumNav} from './museum.js'
import {animals} from './biology/animals.js'
import {animalPage,animalsWing} from './biology/animalsWing.js'
import {bodyWing} from './biology/bodyWing.js'
import {lifeWing} from './biology/lifeWing.js'
import {shown as parts} from './biology/anatomy.js'
import {button,make,of,plain,t} from './biology/parts.js'
import './biology.css'

// The museum of biology: wings for famous animals, the human body and the beginning of life. docs/biology.md tells where everything comes from.
const wings=[{id:'animals',tab:['Famous animals','Berühmte Tiere'],find:['Search an animal','Tier suchen']},{id:'body',tab:['Human body','Menschlicher Körper'],find:['Search a part of the body','Körperteil suchen']},{id:'life',tab:['Beginning of life','Beginn des Lebens']}]

export function createBiology(leave){
  const el=make('dialog');el.id='biology'
  const back=button('icon',()=>state.animal?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const doors=make('div','bioWings'),find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','bioWall')
  doors.setAttribute('role','group');count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle'))
  let nav=museumNav('biology')
  el.append(header,nav,make('div','bioTools',doors,find,count),plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: wing, animal (its page is open), chosen, shown and form (the part, the layers and the shape of the body), words (of the search)
  let state={wing:'animals',words:''},live,rooms=[],door
  const rests=()=>!el.open||document.hidden
  const tell=()=>el.dispatchEvent(new CustomEvent('biologychange',{detail:state.animal?'animal='+state.animal:state.wing==='body'?'part=body'+(state.form==='woman'?'&body=woman':'')+(state.chosen?'&organ='+state.chosen:''):state.wing==='life'?'part=life':''}))
  function visit(id){leaving();enter({wing:'animals',animal:id})}
  function home(){
    const {animal}=state,room=animals.find(a=>a.id===animal)?.hall
    leaving();enter({wing:'animals'})
    rooms.find(r=>r.id===room)?.el.scrollIntoView()
  }
  function enter(next){
    live?.dispose();live=null
    state={words:'',...next}
    draw()
    wall.scrollTop=0
    tell()
  }
  function draw(){
    heading.textContent=t('Museum of biology','Museum der Biologie')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    const wing=wings.find(w=>w.id===state.wing)
    find.hidden=!wing.find;find.placeholder=of(wing.find||['','']);find.setAttribute('aria-label',find.placeholder);find.value=state.words
    doors.setAttribute('aria-label',t('Wings','Flügel'))
    doors.replaceChildren(...wings.map(own=>{const b=button('',()=>{if(own.id!==state.wing||state.animal){leaving();enter({wing:own.id})}},of(own.tab));b.setAttribute('aria-pressed',String(own===wing));return b}))
    wall.dataset.wing=state.wing
    plan.el.hidden=state.wing!=='animals'||!!state.animal
    if(state.wing==='body'){
      live=bodyWing({chosen:state.chosen,shown:state.shown,form:state.form,rests,choose(chosen,shown,form){Object.assign(state,{chosen,shown,form});tell()}})
      wall.replaceChildren(...live.els)
    }else if(state.wing==='life'){
      live=lifeWing({rests,body(organ){leaving();enter({wing:'body',chosen:organ})}})
      wall.replaceChildren(...live.els)
    }else if(state.animal){
      live=animalPage(state.animal,{visit,home,rests})
      wall.replaceChildren(live.el)
    }else{
      ({rooms,door}=animalsWing(visit))
      wall.replaceChildren(door,...rooms.map(r=>r.el))
      plan.draw(rooms)
    }
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.bioNone')?.remove()
    if(state.wing==='body')n=live.filter(words)
    else if(state.wing==='animals'&&!state.animal){
      for(const room of rooms){
        let some=0
        for(const {tile,words:text} of room.people){const fits=words.every(w=>text.includes(w));tile.hidden=!fits;some+=fits}
        room.el.hidden=!some;n+=some
      }
      door.hidden=words.length>0
      wall.classList.toggle('searched',words.length>0)
      if(!n)wall.prepend(make('p','bioNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
      plan.draw()
    }
    count.textContent=words.length&&!state.animal?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{
    state.words=find.value
    // A search on the page of an animal goes back to the halls.
    if(state.animal){const words=find.value;leaving();enter({wing:'animals',words});find.focus()}
    else filter()
    if(state.wing!=='body')wall.scrollTop=0
  }
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('biology');nav.replaceWith(next);nav=next
    live?.dispose();live=null;draw()
  })
  // A closed museum draws nothing and holds no model.
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #biology, with ?animal=ID, ?hall=ID or ?part=body, there with &body=woman, &organ=ID and &layers=bones,blood, or ?part=life. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),animal=query.get('animal'),organ=query.get('organ')
    if(!el.open)el.showModal()
    if(animals.some(a=>a.id===animal))enter({wing:'animals',animal})
    else if(query.get('part')==='body'||parts.some(p=>p.id===organ))enter({wing:'body',chosen:organ||'',form:query.get('body')==='woman'?'woman':'man',shown:query.get('layers')?.split(',').filter(id=>['skin','muscles','bones','organs','blood','brain'].includes(id))||undefined})
    else if(query.get('part')==='life')enter({wing:'life'})
    else{
      enter({wing:'animals'})
      rooms.find(r=>r.id===query.get('hall'))?.el.scrollIntoView()
    }
  }
  closeButton({name:'biology',view:el,watch:[wall],open:()=>state.animal&&'animal',close:home})
  return el
}
