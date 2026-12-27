import {createElement,ArrowLeft} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {openLink,sectionOf} from './links.js'
import {areas} from './maps.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {halls,pieces} from './worldWars/halls.js'
import {link,warCourses,wars} from './worldWars/course.js'
import {piecePage,shown} from './worldWars/page.js'
import {tollBox} from './worldWars/toll.js'
import {themes} from './worldWarsData.js'
import './worldWars.css'

// The museum of the World Wars: photographs in halls from the causes to the memorials, the map of each war, the numbers of the dead, and a card for every
// theme of the wars in the hall where it belongs. docs/world-wars-museum.md tells how.
const cards=new Map(themes.flatMap(row=>row.cards).map(card=>[card[0],card]))
const ways=[['bombing',['The bombing war','Der Bombenkrieg']],['holocaust',['The Holocaust','Der Holocaust']],['armenians',['The genocide of the Armenians','Der Völkermord an den Armeniern']],['resistance',['Resistance and rescue','Widerstand und Rettung']],['dead',['The dead','Die Toten']]]
/** Whether the app has what a card leads to. */
const known=href=>{
  const area=new URLSearchParams(href.split('?')[1]).get('area')
  return Boolean(sectionOf(href))&&(!area||areas.some(a=>a.id===area))
}

export function createWorldWars(leave){
  const el=make('dialog');el.id='worldwars'
  const back=button('icon',()=>state.piece?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','wwWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','wwTools',find,count)
  let nav=museumNav('worldwars')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: piece (its page is open), words (of the search)
  let state={piece:'',words:''},rooms=[],door,unwatch
  const courses=warCourses(el)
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
  function theme([href,image,belongs,years,title,text]){
    const cover=image?Object.assign(make('img'),{src:'./'+image,alt:'',loading:'lazy'}):make('b','',years)
    const marks=make('span','warMarks',belongs.map(war=>{const mark=make('i','war'+war);mark.title=of(wars[war-1].name);return mark}))
    return make('li','',link('',encodeURI(href),make('span','warCover',cover),make('small','',marks,years),make('strong','',of(title)),make('span','',of(text))))
  }
  function room(own){
    const tiles=[],hung=id=>{
      const {thing,name,lines,go}=shown(id),tile=exhibit({thing,label:[of(name),...lines],open:()=>go?openLink(go):visit(id)})
      tiles.push({tile,words:plain([...name,...lines].join(' '))})
      return tile
    }
    const text=own.course===undefined?own.text:courses.text(own.course),dates=Array.isArray(own.dates)?of(own.dates):own.dates
    const box=hall({number:own.number,title:of(own.title),dates,text:of(text),wall:own.wall,hanging:own.hang.map(hung),standing:own.stand.map(hung)})
    box.classList.toggle('wwQuiet',own.id==='holocaust')
    if(own.course!==undefined)box.append(courses.box(own.course))
    if(own.toll)box.append(tollBox())
    const doors=own.doors.map(d=>typeof d==='string'?cards.get(d):d).filter(([href])=>known(href)).map(card=>{
      const tile=theme(card)
      tiles.push({tile,words:plain([...card[4],...card[5]].join(' '))})
      return tile
    })
    if(doors.length){
      const list=make('ul','warDoors',doors)
      list.setAttribute('aria-label',t('Themes','Themen'))
      const floor=box.querySelector('.hallFloor')
      floor?floor.before(list):box.append(list)
    }
    return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,words:plain([...own.title].join(' ')),el:box}
  }
  function draw(){
    unwatch?.();unwatch=null;courses.clear()
    heading.textContent=t('Museum of the World Wars','Museum der Weltkriege')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search pictures and themes','Bilder und Themen suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.piece
    if(state.piece)return wall.replaceChildren(piecePage(state.piece,{visit,home}))
    rooms=halls.map(room)
    const war=(id,picture,years,name)=>button('',()=>toHall(id),Object.assign(new Image(1400,1100),{src:`./worldwars/museum/large/${picture}.avif`,alt:''}),make('span','',make('small','',years),of(name)))
    door=make('section','wwDoor',make('div','wwSay',make('h2','',t('The World Wars','Die Weltkriege')),
      make('p','',t('Two wars within one lifetime cost more than seventy million people their lives. This museum tells how they came about, how they were fought and what was done to people: in photographs, on maps and in the themes of this site, from the trenches to the bombing war, the camps and the memorials.','Zwei Kriege innerhalb eines Menschenlebens kosteten mehr als siebzig Millionen Menschen das Leben. Dieses Museum erzählt, wie es dazu kam, wie sie geführt wurden und was Menschen angetan wurde: in Fotografien, auf Karten und in den Themen dieser Seite, vom Schützengraben bis zum Bombenkrieg, zu den Lagern und den Denkmälern.'))),
      make('div','wwTwo',war('causes','chateauwood','1914–1918',wars[0].name),war('between','cologne','1937–1945',wars[1].name)),
      make('div','wwWaysIn',ways.map(([id,name])=>button('',()=>toHall(id),of(name)))))
    wall.replaceChildren(door,...rooms.map(r=>r.el))
    unwatch=courses.near(wall)
    plan.draw(rooms)
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.wwNone')?.remove()
    for(const room of rooms){
      // A word in the name of a hall shows all that is in it.
      const whole=words.every(w=>room.words.includes(w))
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!whole&&!words.every(w=>text.includes(w));some+=!tile.hidden}
      for(const box of room.el.querySelectorAll('.war,.warToll'))box.hidden=!whole
      room.el.hidden=!whole&&!some;n+=some
    }
    door.hidden=words.length>0
    if(rooms.every(r=>r.el.hidden))wall.prepend(make('p','wwNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('worldwars');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing.
  el.addEventListener('close',()=>{unwatch?.();unwatch=null;courses.clear();wall.replaceChildren()})
  el.place=()=>{const was={...state},maps=courses.place();return ()=>{maps();enter(was)}}
  /** Opens #worldwars, with ?piece=ID, ?hall=ID, or as before the museum ?war=1, ?war=2, ?part=dead and ?part=themes. */
  el.start=async address=>{
    await courses.read()
    const query=new URLSearchParams(address.split('?')[1]),piece=query.get('piece')
    if(!el.open)el.showModal()
    enter({piece:pieces.has(piece)?piece:''})
    toHall(query.get('hall')||{1:'war1',2:'war2'}[query.get('war')]||{dead:'dead'}[query.get('part')])
  }
  closeButton({name:'worldwars',view:el,watch:[wall],open:()=>state.piece&&'piece',close:home})
  return el
}
