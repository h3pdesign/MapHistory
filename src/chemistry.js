import {createElement,ArrowLeft} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {cabinet} from './chemistry/cabinet.js'
import {elementPage,still} from './chemistry/elementPage.js'
import {elementOf,elements,halls} from './chemistry/elements.js'
import {labById} from './chemistry/labList.js'
import {labPage,labWing} from './chemistry/labWing.js'
import {mixLink,mixPage,readMix} from './chemistry/mix.js'
import stills from './chemistry/stills.json'
import {button,make,of,plain,t} from './biology/parts.js'
import './chemistry.css'

// The museum of chemistry: all elements in show cases, and a laboratory. docs/chemistry.md tells where everything comes from.
const wings=[{id:'elements',tab:['The elements','Die Elemente'],find:['Search an element','Element suchen']},{id:'lab',tab:['Laboratory','Labor'],find:['Search an experiment','Experiment suchen']},{id:'mix',tab:['Combine','Kombinieren'],find:['','']}]

export function createChemistry(leave){
  const el=make('dialog');el.id='chemistry'
  const back=button('icon',()=>state.element||state.lab?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const doors=make('div','chemWings'),find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','chemHalls')
  doors.setAttribute('role','group');count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle'))
  let nav=museumNav('chemistry')
  el.append(header,nav,make('div','chemTools',doors,find,count),plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: wing, element or lab (its page is open), mix (things on the table) and heat (°C at the start), words (of the search)
  let state={wing:'elements',words:''},live,rooms=[],door
  const rests=()=>!el.open||document.hidden
  const tell=()=>el.dispatchEvent(new CustomEvent('chemistrychange',{detail:state.element?'element='+state.element:state.lab?'lab='+state.lab:state.wing==='lab'?'part=lab':state.wing==='mix'?state.mix?.length?mixLink(state.mix):'part=mix':''}))
  const visit=element=>{leaving();enter({wing:'elements',element})},open=lab=>{leaving();enter({wing:'lab',lab})},mix=(ids,heat)=>{leaving();enter({wing:'mix',mix:ids,heat})}
  function home(){
    const {wing,element}=state,room=element&&elementOf(element).hall
    leaving();enter({wing})
    if(room)rooms.find(r=>r.id===room)?.el.scrollIntoView()
  }
  function enter(next){
    // Another thing on the table: the page stays where it is.
    const top=state.wing==='mix'&&next.wing==='mix'?wall.scrollTop:0
    live?.dispose();live=null
    state={words:'',...next}
    draw()
    wall.scrollTop=top
    tell()
  }
  function makeRooms(){
    rooms=halls.map((own,i)=>{
      const people=elements.filter(e=>e.hall===own.id).map(e=>{
        const thing=still(e),[w,h]=stills[e.sign]
        // Everything on show covers about the same area.
        thing.style.setProperty('--wide',Math.min(230,Math.sqrt(27000*w/h),225*w/h).toFixed()+'px')
        return {words:plain([e.sign,e.number,...e.name,...e.shown].join(' ')),sign:e.sign.toLowerCase(),tile:exhibit({thing,label:[`${e.sign}  ${of(e.name)}`,of(e.shown)],open:()=>visit(e.sign)})}
      })
      return {id:own.id,number:i+1,title:of(own.title),wall:own.wall,people,el:hall({number:i+1,title:of(own.title),text:of(own.text),wall:own.wall,standing:people.map(p=>p.tile)})}
    })
  }
  function draw(){
    heading.textContent=t('Museum of chemistry','Museum der Chemie')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    const wing=wings.find(w=>w.id===state.wing)
    find.placeholder=of(wing.find);find.setAttribute('aria-label',find.placeholder);find.value=state.words
    doors.setAttribute('aria-label',t('Wings','Flügel'))
    doors.replaceChildren(...wings.map(own=>{const b=button('',()=>{if(own.id!==state.wing||state.element||state.lab){leaving();enter({wing:own.id})}},of(own.tab));b.setAttribute('aria-pressed',String(own===wing));return b}))
    find.hidden=state.wing==='mix'
    plan.el.hidden=state.wing!=='elements'||!!state.element
    if(state.element){live=elementPage(state.element,{visit,home,lab:open,mix,rests});wall.replaceChildren(live.el)}
    else if(state.lab){live=labPage(state.lab,{visit:open,home,element:visit,mix,rests});wall.replaceChildren(live.el)}
    else if(state.wing==='mix'){live=mixPage(state.mix||[],{go:mix,element:visit,lab:open,rests},state.heat);wall.replaceChildren(live.el)}
    else if(state.wing==='lab'){live=labWing(open,()=>mix([]));wall.replaceChildren(...live.els)}
    else{
      makeRooms();door=cabinet(visit)
      wall.replaceChildren(door,...rooms.map(r=>r.el))
      plan.draw(rooms)
    }
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean),page=state.element||state.lab||state.wing==='mix'
    let n=0
    wall.querySelector('.chemNone')?.remove()
    if(page){count.textContent='';return}
    if(state.wing==='lab')n=live.filter(words)
    else{
      // One or two letters that are the sign of an element mean that element.
      const sign=words.length===1&&elements.some(e=>e.sign.toLowerCase()===words[0])&&words[0]
      for(const room of rooms){
        let some=0
        for(const {tile,words:text,sign:own} of room.people){const fits=sign?own===sign:words.every(w=>text.includes(w));tile.hidden=!fits;some+=fits}
        room.el.hidden=!some;n+=some
      }
      door.hidden=words.length>0
      plan.draw()
    }
    wall.classList.toggle('searched',words.length>0)
    if(!n)wall.prepend(make('p','chemNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{
    state.words=find.value
    // A search on a page goes back to the halls.
    if(state.element||state.lab){const words=find.value,{wing}=state;leaving();enter({wing,words});find.focus()}
    else filter()
    wall.scrollTop=0
  }
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('chemistry');nav.replaceWith(next);nav=next
    live?.dispose();live=null;draw()
  })
  // A closed museum draws nothing and holds no model.
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #chemistry, with ?element=Au, ?hall=ID, ?lab=ID, ?part=lab, ?mix=Na,Cl2 or ?part=mix. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),element=query.get('element'),lab=query.get('lab')
    if(!el.open)el.showModal()
    if(element&&elementOf(element))enter({wing:'elements',element})
    else if(labById(lab))enter({wing:'lab',lab})
    else if(query.get('mix'))enter({wing:'mix',mix:readMix(query.get('mix'))})
    else if(query.get('part')==='mix')enter({wing:'mix'})
    else if(query.get('part')==='lab')enter({wing:'lab'})
    else{
      enter({wing:'elements'})
      rooms.find(r=>r.id===query.get('hall'))?.el.scrollIntoView()
    }
  }
  closeButton({name:'chemistry',view:el,watch:[wall],open:()=>state.element?'element':state.lab&&'lab',close:home})
  return el
}
