import {createElement,ArrowLeft} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {openLink} from './links.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {event,halls,pieces} from './napoleonMuseum/halls.js'
import {piecePage,shown} from './napoleonMuseum/page.js'
import {rankingList} from './napoleonMuseum/rating.js'
import './napoleonMuseum.css'

// The Napoleon museum: paintings, portraits, objects in 3D and tables of the battles in halls from Corsica to St Helena, the wars of liberation among them, and a page for each piece. docs/napoleon-museum.md tells how.
const ledge=['eagle','hat','star','chappe'],ways=[[['The march on Moscow','Der Marsch nach Moskau'],'march'],[['The 26 marshals','Die 26 Marschälle'],'#napoleon?hall=marshals'],[['The wars of liberation','Die Befreiungskriege'],'#napoleon?hall=rising'],[['His life as a guided story','Sein Leben als geführte Geschichte'],'#story?id=napoleon'],[['Europe under Napoleon on the map','Europa unter Napoleon auf der Karte'],'#history?area=N']]

export function createNapoleonMuseum(leave){
  const el=make('dialog');el.id='napoleon'
  const back=button('icon',()=>state.piece?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','nmWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','nmTools',find,count)
  let nav=museumNav('napoleon')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: piece (its page is open), words (of the search)
  let state={piece:'',words:''},live,rooms=[],door
  function visit(piece){leaving();enter({...state,piece,step:0})}
  function home(){
    const room=pieces.get(state.piece).hall.id
    leaving();enter({...state,piece:''})
    rooms.find(r=>r.id===room)?.el.scrollIntoView()
  }
  function enter(next){
    state={piece:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.piece&&'piece='+state.piece}))
  }
  function draw(){
    live?.dispose();live=null
    heading.textContent=t('Napoleon museum','Napoleon-Museum')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search people and things','Personen und Dinge suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.piece
    if(state.piece){
      live=piecePage(state.piece,{visit,home,from:state.step})
      return wall.replaceChildren(live.el)
    }
    rooms=halls.map(own=>{
      const tiles=[],hung=(id,standing)=>{
        const {thing,name,lines,go}=shown(id),tile=exhibit({thing,label:[of(name),...lines],open:()=>go?openLink(go):visit(id)})
        tiles.push({tile,words:plain([...name,...lines].join(' '))})
        return tile
      }
      const el=hall({number:own.number,title:of(own.title),dates:own.dates,text:of(own.text),wall:own.wall,hanging:own.hang.map(id=>hung(id)),standing:own.stand.map(id=>hung(id))})
      if(own.battles.length)el.querySelector('.hallHead').after(course(own.battles))
      if(own.id==='marshals')el.querySelector('.hallHead').after(rankingList(visit))
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el}
    })
    door=make('section','nmDoor',make('div','',make('h2','',t('Napoleon and his time','Napoleon und seine Zeit')),
      make('p','',t('From a house in Ajaccio to an island in the South Atlantic: paintings and portraits, his hat and his camp bed, the soldiers and the battles on the table, and those who paid for it all.','Von einem Haus in Ajaccio zu einer Insel im Südatlantik: Gemälde und Porträts, sein Hut und sein Feldbett, die Soldaten und die Schlachten auf dem Tisch, und die, die für alles bezahlten.')),
      make('div','nmWaysIn',ways.map(([name,to])=>button('',()=>to[0]!=='#'?visit(to):to.startsWith('#napoleon')?toHall(to.split('=')[1]):openLink(to),of(name))))),
      make('div','nmLedge',ledge.map(id=>{const {thing,name}=shown(id);thing.loading='eager';return button('',()=>visit(id),thing,make('span','',of(name)))})))
    wall.replaceChildren(door,...rooms.map(r=>r.el))
    plan.draw(rooms)
    filter()
  }
  /** The battles of a war in their order, each a link to its place on the map or its table. */
  function course(battles){
    const day=on=>{const [n,month]=on.split(' ');return t(on,`${n}. ${{Mar:'März',May:'Mai',Oct:'Okt.'}[month]||month+'.'}`)}
    return make('div','nmCourse',make('ol','',battles.map(([on,key,name,his])=>make('li',his?'his':'',Object.assign(make('a','',make('small','',day(on)),name),{href:key.startsWith('battle:')?'#battlefields?battle='+key.slice(7):event(key,9),title:his?t('Victory of Napoleon','Sieg Napoleons'):t('Victory of the Allies','Sieg der Verbündeten')})))),
      make('p','',make('span','his',t('Napoleon wins','Napoleon siegt')),make('span','',t('The Allies win','Die Verbündeten siegen')),t('Each name leads to the battle.','Jeder Name führt zur Schlacht.')))
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.nmNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    door.hidden=words.length>0
    wall.querySelector('.nmRank').hidden=words.length>0
    if(!n)wall.prepend(make('p','nmNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('napoleon');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing and holds no model.
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #napoleon, with ?piece=ID or ?hall=ID. &step=8 opens the march at its eighth step. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),piece=query.get('piece')
    if(!el.open)el.showModal()
    enter({piece:pieces.has(piece)?piece:'',step:query.get('step')-1})
    toHall(query.get('hall'))
  }
  closeButton({name:'napoleon',view:el,watch:[wall],open:()=>state.piece&&'piece',close:home})
  return el
}
