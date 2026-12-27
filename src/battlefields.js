import {createElement,ArrowLeft} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {battles} from './battles/index.js'
import {halls,hallOf} from './battleMuseum/halls.js'
import {fleetsPreview} from './fleetsPreview.js'
import {battlePage,still} from './battleMuseum/page.js'
import {button,make,of,plain,t} from './biology/parts.js'
import './fleetsPreview.css'
import './battlefields.css'

// The museum of battles: a table model of every battle in halls by period, and a page for each with its table to turn. docs/battles.md tells how.
const faces=['salamis','trafalgar','austerlitz','gettysburg'],kinds=[['',['All','Alle']],['land',['On land','An Land']],['sea',['At sea','Zur See']]]

export function createBattlefields(leave){
  const el=make('dialog');el.id='battlefields'
  const back=button('icon',()=>state.battle?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const choice=make('div','bfKinds'),find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','bfWall')
  choice.setAttribute('role','group');count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','bfTools',choice,find,count)
  let nav=museumNav('battlefields')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: battle (its page is open), kind (land or sea), words (of the search)
  let state={battle:'',kind:'',words:''},live,rooms=[],door
  function visit(battle){leaving();enter({...state,battle})}
  function home(){
    const room=hallOf(state.battle).id
    leaving();enter({...state,battle:''})
    rooms.find(r=>r.id===room)?.el.scrollIntoView()
  }
  function enter(next){
    live?.dispose();live=null
    state={battle:'',kind:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('battlechange',{detail:state.battle&&'battle='+state.battle}))
  }
  function draw(){
    heading.textContent=t('Museum of battles','Museum der Schlachten')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search a battle','Schlacht suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    choice.setAttribute('aria-label',t('Land or sea','Land oder See'))
    choice.replaceChildren(...kinds.map(([id,name])=>{const b=button('',()=>{state.kind=id;draw()},of(name));b.setAttribute('aria-pressed',String(state.kind===id));return b}))
    tools.hidden=plan.el.hidden=!!state.battle
    if(state.battle){
      live?.dispose();live=battlePage(state.battle,{visit,home})
      return wall.replaceChildren(live.el)
    }
    rooms=halls.map(own=>{
      const tiles=own.battles.map(b=>({b,words:plain([...b.name,...b.place,...b.sides,...b.date,b.year].join(' ')),tile:exhibit({thing:still(b),label:[of(b.name),of(b.date),of(b.sides)],open:()=>visit(b.id)})}))
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el:hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,standing:tiles.map(p=>p.tile)})}
    })
    door=make('section','bfDoor',make('div','',make('h2','',t('Battles on the table','Schlachten auf dem Tisch')),
      make('p','',t(`${battles.length} battles on land and at sea, from Salamis to Leyte, as models with measured hills, tin soldiers and ships. Each opens at the height of the fighting and tells what it cost.`,`${battles.length} Schlachten an Land und auf See, von Salamis bis Leyte, als Modelle mit gemessenen Hügeln, Zinnsoldaten und Schiffen. Jedes beginnt auf dem Höhepunkt der Kämpfe und nennt die Verluste.`))),
      make('div','bfRow',faces.map(id=>{const b=battles.find(b=>b.id===id);return button('',()=>visit(id),still(b,'eager'),make('span','',of(b.name)))})),
      // The way of the fleets to their battles, as a map that moves.
      make('div','bfFleets',make('h2','',t('How the fleets came there','Wie die Flotten dorthin kamen')),
        make('p','',t('The squadrons of the Seven Years’ War on their routes, day by day. Choose the hunt for the Bismarck and other voyages there too.','Die Geschwader des Siebenjährigen Krieges auf ihren Wegen, Tag für Tag. Dort finden Sie auch die Jagd auf die Bismarck und andere Fahrten.')),fleetsPreview(t,()=>language)))
    wall.replaceChildren(door,...rooms.map(r=>r.el))
    plan.draw(rooms)
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean),searched=words.length>0||!!state.kind
    let n=0
    wall.querySelector('.bfNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {b,tile,words:text} of room.tiles){const fits=words.every(w=>text.includes(w))&&(!state.kind||!!b.sea===(state.kind==='sea'));tile.hidden=!fits;some+=fits}
      room.el.hidden=!some;n+=some
    }
    door.hidden=searched
    if(!n)wall.prepend(make('p','bfNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=searched?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('battlefields');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing and holds no model.
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #battlefields, with ?battle=ID or ?hall=ID, or ?kind=sea or land. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),battle=query.get('battle'),kind=query.get('kind')
    if(!el.open)el.showModal()
    enter({battle:battles.some(b=>b.id===battle)?battle:'',kind:kinds.some(([id])=>id===kind)?kind:''})
    rooms.find(r=>r.id===query.get('hall'))?.el.scrollIntoView()
  }
  closeButton({name:'battlefields',view:el,watch:[wall],open:()=>state.battle&&'battle',close:home})
  return el
}
