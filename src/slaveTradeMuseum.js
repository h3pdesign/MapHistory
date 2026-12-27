import {createElement,ArrowLeft} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {openLink} from './links.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {halls,pieces} from './slaveTradeMuseum/halls.js'
import {linked,piecePage,quotation,shown} from './slaveTradeMuseum/page.js'
import {sources} from './slaveTradeMuseum/sources.js'
import './slaveTradeMuseum.css'

// The museum of the slave trade: the trades over the Atlantic and to the Islamic world by the same yardsticks, in charts, pictures and the words of the enslaved. docs/slave-trade-museum.md tells how.
const opening=[[['about 12.5 million','etwa 12,5 Millionen'],['people were shipped over the Atlantic in 366 years','Menschen wurden in 366 Jahren über den Atlantik verschifft'],'quarters'],[['about 10 to 17 million','etwa 10 bis 17 Millionen'],['by most estimates were taken to the Islamic world in 1,250 years','wurden nach den meisten Schätzungen in 1.250 Jahren in die islamische Welt verschleppt'],'estimates']]
const doors=[[['Compare both','Beide vergleichen'],'yardstick'],[['The routes on the globe','Die Wege auf dem Globus'],'flows'],[['Of a hundred people','Von hundert Menschen'],'hundred'],[['The long end','Das lange Ende'],'ends']]

export function createSlaveTradeMuseum(leave){
  const el=make('dialog');el.id='slavetrade'
  const back=button('icon',()=>state.piece?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','stWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','stTools',find,count)
  let nav=museumNav('slavetrade')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: piece (its page is open), words (of the search)
  let state={piece:'',words:''},live,rooms=[],door
  function visit(piece){leaving();enter({...state,piece})}
  function home(){
    const room=pieces.get(state.piece).hall.id
    leaving();enter({...state,piece:''})
    toHall(room)
  }
  function enter(next){
    state={piece:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.piece&&'piece='+state.piece}))
  }
  function draw(){
    live?.dispose();live=null
    heading.textContent=t('Museum of the slave trade','Museum des Sklavenhandels')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search people, pictures, numbers','Personen, Bilder, Zahlen suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.piece
    if(state.piece){
      live=piecePage(state.piece,{visit,home})
      return wall.replaceChildren(live.el)
    }
    rooms=halls.map(own=>{
      const tiles=[],hung=id=>{
        const {thing,name,lines,go}=shown(id),tile=exhibit({thing,label:[of(name),...lines],open:()=>go?openLink(go):visit(id)})
        tiles.push({tile,words:plain([...name,...lines].join(' '))})
        return tile
      }
      const room=hall({number:own.number,title:of(own.title),dates:own.dates,text:of(own.text),wall:own.wall,hanging:own.hang.map(hung),standing:own.stand.map(hung)}),head=room.querySelector('.hallHead')
      if(own.more)head.append(make('p','',of(own.more)))
      if(own.voice)head.append(quotation(own.voice[0],own.voice[1]))
      if(own.links.length)head.append(make('div','stLinks',...linked(own.links,visit)))
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el:room}
    })
    door=make('section','stDoor',make('div','',make('h2','',t('Sold across desert and sea','Verkauft über Wüste und Meer')),
      make('p','',t('For more than a thousand years people from Africa, and from Europe and Asia too, were hunted, sold and carried off. This museum shows the trade over the Atlantic and the trades to the Islamic world by the same measures: what is counted, what is estimated, and what those told who lived through it.','Mehr als tausend Jahre lang wurden Menschen aus Afrika, aber auch aus Europa und Asien gejagt, verkauft und verschleppt. Dieses Museum zeigt den Handel über den Atlantik und den in die islamische Welt nach denselben Maßstäben: was gezählt ist, was geschätzt ist, und was die erzählten, die es erlebten.')),
      make('div','stOpening',...opening.map(([big,words,to])=>button('',()=>visit(to),make('b','',of(big)),make('span','',of(words))))),
      make('div','stWaysIn',...doors.map(([name,to])=>button('',()=>visit(to),of(name)))),
      make('p','stNote',t('Pictures and quotations here show violence and use the words of their time.','Bilder und Zitate zeigen Gewalt und verwenden Worte ihrer Zeit.'))))
    const about=make('section','stAbout',make('h2','',t('Where the numbers come from','Woher die Zahlen stammen')),
      make('p','',t('Every chart names its sources on its page. The numbers of the Atlantic trade go back to the lists of SlaveVoyages, as published in tables and studies. For the other trades there are only estimates of single historians. No religion and no people is on trial here. Dealers, buyers and victims were found in many countries, and so were those who resisted.','Jedes Diagramm nennt auf seiner Seite seine Quellen. Die Zahlen zum Atlantikhandel gehen auf die Listen von SlaveVoyages zurück, wie sie in Tabellen und Studien veröffentlicht sind. Für die anderen Wege gibt es nur Schätzungen einzelner Historiker. Hier steht keine Religion und kein Volk vor Gericht. Händler, Käufer und Opfer gab es in vielen Ländern, und Menschen, die Widerstand leisteten, auch.')),
      make('details','',make('summary','',t('All sources','Alle Quellen')),make('ul','',...[...sources.values()].map(s=>make('li','',Object.assign(make('a','',s.name),{href:s.url,target:'_blank',rel:'noopener'}))))))
    wall.replaceChildren(door,...rooms.map(r=>r.el),about)
    plan.draw(rooms)
    filter()
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.stNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    door.hidden=words.length>0
    if(!n)wall.prepend(make('p','stNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('slavetrade');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing and gives the globe back.
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #slavetrade, with ?piece=ID or ?hall=ID. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),piece=query.get('piece')
    if(!el.open)el.showModal()
    enter({piece:pieces.has(piece)?piece:''})
    toHall(query.get('hall'))
  }
  closeButton({name:'slavetrade',view:el,watch:[wall],open:()=>state.piece&&'piece',close:home})
  return el
}
