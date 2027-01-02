import {createElement,ArrowLeft,ArrowRight} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {openLink} from './links.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {borders,mapLink,mapPicture,yearText} from './countries/borders.js'
import {borrow,kindOf} from './countries/borrowed.js'
import {countries} from './countries/index.js'
import {eventList} from './countries/events.js'
import {frame,link,piecePage,yearOf} from './countries/page.js'
import './countryMuseum.css'
import './stones/stones.css'
import './countries/egypt/bench.css'
import './countries/money/money.css'
import './countries/myths/atlas.css'
import './countries/myths/charts.css'
import './countries/medicine/medicine.css'
import './countries/americas/bench.css'
import './countries/islam/benches.css'
import './countries/chinajapan/benches.css'

// The museum of a country's history: halls in the order of time with pictures, a map of the borders in each, and what the other parts of the site have on it.
// The countries stand in src/countries. docs/country-museums.md tells how to add one and how its files are written.
export function createCountryMuseum(id,leave){
  const {title,load}=countries[id],el=make('dialog','countryMuseum');el.id=id
  const back=button('icon',()=>state.piece?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','cmWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','cmTools',find,count)
  let nav=museumNav(id)
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: piece (its page is open), words (of the search). chart: the map of the borders that is open.
  let state={piece:'',words:''},rooms=[],door,country,pieces,borrowed,page
  const chart={at:0}
  function visit(piece){leaving();enter({...state,piece})}
  function home(){
    const room=pieces.get(state.piece).hall.id
    leaving();enter({...state,piece:''})
    toHall(room)
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function enter(next){
    state={piece:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.piece&&'piece='+state.piece}))
  }
  function room(own){
    const tiles=[],put=(tile,...words)=>{tiles.push({tile,words:plain(words.flat().join(' '))});return tile}
    const hung=id=>{
      if(!kindOf(id)){
        const p=pieces.get(id)
        return put(exhibit({thing:frame(country,id),label:[of(p.name),yearOf(p.year)],open:()=>visit(id)}),p.name,p.year,p.text)
      }
      const p=borrowed.get(id)
      return p&&put(exhibit({thing:p.thing(),label:[of(p.name),...p.lines()],open:()=>openLink(p.go)}),p.name,p.lines())
    }
    const hanging=own.hang.map(hung).filter(Boolean)
    if(own.map!==undefined){
      const name=t(`The borders in ${yearText(own.map)}`,`Die Grenzen ${yearText(own.map)}`)
      hanging.unshift(put(exhibit({thing:mapPicture(country,own.map,name),label:[name,t('Open the map','Karte öffnen')],open:()=>openLink(mapLink(country,own))}),name,'map karte borders grenzen'))
    }
    const box=hall({number:own.number,title:of(own.title),dates:typeof own.dates==='string'?own.dates:of(own.dates),text:of(own.text),wall:own.wall,hanging,standing:own.stand.map(hung).filter(Boolean)})
    box.classList.toggle('cmQuiet',!!own.quiet)
    if(own.facts)box.querySelector('.hallHead').after(make('ul','cmFacts',own.facts.map(([figure,words])=>make('li','',make('strong','',typeof figure==='string'?figure:of(figure)),make('span','',of(words))))))
    // What else a hall has of its own, such as the guide to inscriptions.
    if(own.extra)box.querySelector('.hallHead').after(put(own.extra(pieces,visit),own.title,own.text))
    if(own.doors){
      const doors=make('ul','cmDoors',own.doors.map(([href,words,note])=>put(make('li','',link('',href,make('strong','',of(words),createElement(ArrowRight)),make('span','',of(note)))),words,note)))
      doors.setAttribute('aria-label',t('Go on from here','Von hier aus weiter'))
      const floor=box.querySelector('.hallFloor')
      floor?floor.before(doors):box.append(doors)
    }
    if(own.span){
      const happened=eventList(own.events||country.area,own.span),floor=box.querySelector('.hallFloor')
      floor?floor.before(happened):box.append(happened)
    }
    return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,words:plain(own.title.join(' ')),el:box}
  }
  const quiet=()=>{page?.stop?.();page=null}
  function draw(){
    quiet()
    heading.textContent=of(title)
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search the museum','Im Museum suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.piece
    if(state.piece){
      const own=pieces.get(state.piece)
      page=piecePage(country,own,{row:[...own.hall.hang,...own.hall.stand].filter(id=>!kindOf(id)),pieces,visit,home})
      return wall.replaceChildren(page)
    }
    rooms=country.halls.map(room)
    door=make('section','cmDoor',make('div','cmSay',make('h2','',of(country.heading)),make('p','',of(country.intro)),
      make('div','cmWaysIn',country.ways.map(([to,name])=>button('',()=>to[0]==='#'?openLink(to):toHall(to),of(name))))),country.entrance?country.entrance(visit):country.halls.some(h=>h.map!==undefined)?borders(country,chart,toHall):'')
    wall.replaceChildren(door,...rooms.map(r=>r.el))
    plan.draw(rooms)
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.cmNone')?.remove()
    for(const room of rooms){
      // A word in the name of a hall shows all that is in it.
      const whole=words.every(w=>room.words.includes(w))
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!whole&&!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!whole&&!some;n+=some
      const facts=room.el.querySelector('.cmFacts')
      if(facts)facts.hidden=!whole
    }
    door.hidden=words.length>0
    if(!n)wall.prepend(make('p','cmNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open||!country)return
    const next=museumNav(id);nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing and gives the graphics memory back.
  el.addEventListener('close',()=>{quiet();wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens the museum, with ?piece=ID or ?hall=ID. */
  el.start=async address=>{
    if(!country){
      country=(await load()).default
      country.halls.forEach((own,i)=>{own.number=i+1})
      const at=new Map(country.halls.flatMap(own=>[...own.hang,...own.stand].map(id=>[id,own])))
      pieces=new Map(country.works.map(p=>[p.id,{...p,hall:at.get(p.id)}]))
      borrowed=await borrow([...at.keys()])
    }
    const query=new URLSearchParams(address.split('?')[1]),piece=query.get('piece')
    if(!el.open)el.showModal()
    enter({piece:pieces.has(piece)?piece:''})
    toHall(query.get('hall'))
  }
  closeButton({name:id,view:el,watch:[wall],open:()=>state.piece&&'piece',close:home})
  return el
}
