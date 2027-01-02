import {createElement,ArrowLeft,ArrowRight,ExternalLink,Gamepad2,MapPin,Rocket,Rotate3d,Ruler} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {exhibit,hall,hallPlan,keyFacts,museumNav,unfold} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {byId,halls,items} from './spaceflight/halls.js'
import {sources} from './spaceflight/sources.js'
import {dockingBench,ladder,rocketBench,rocketRow} from './spaceflight/benches.js'
import './spaceflight.css'

// The museum of spaceflight: nine halls from Tsiolkovsky to Starship with models in 3D and portraits, and four things to try out. docs/spaceflight.md tells how.
const order=halls.flatMap(h=>h.items.map(id=>byId.get(id))),hallOf=new Map(halls.flatMap(h=>h.items.map(id=>[id,h])))
const file=({id,person})=>id==='gagarin'?'./expeditions/cut/gagarin.webp':`./spaceflight/${person?'people/':''}${id}.webp`
const picture=(x,lazy=true)=>Object.assign(new Image(),{src:file(x),alt:'',loading:lazy?'lazy':'eager',decoding:'async',className:x.person?'spPerson':''})
const cited=ids=>ids.flatMap((id,i)=>{const {name,url}=sources.get(id);return [i?'; ':'',Object.assign(make('a','',name,createElement(ExternalLink)),{href:url,target:'_blank',rel:'noopener'})]})

export function createSpaceflightMuseum(leave){
  const el=make('dialog');el.id='spaceflight'
  const back=button('icon',()=>state.item?front():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','spWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','spTools',find,count)
  let nav=museumNav('spaceflight')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  let state={item:'',words:''},stage,dock,turn=0,rooms=[],others=[]
  const visit=item=>{leaving();enter({words:state.words,item})}
  function front(){
    const room=state.item&&hallOf.get(state.item).id
    leaving();enter({words:state.words})
    toHall(room)
  }
  function enter(next){
    state={item:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.item&&'item='+state.item}))
  }
  function quiet(){turn++;leaveFullScreen();stage?.dispose();stage=null;dock?.quiet();dock=null}

  function itemPage(x){
    const room=hallOf.get(x.id),at=order.indexOf(x),own=turn,host=make('div','spStage'+(x.person?' spPortrait':''),Object.assign(picture(x,false),{alt:x.person?of(x.name):t(`Model: ${x.name[0]}`,`Modell: ${x.name[1]}`)})),hint=make('p','spHint',createElement(Rotate3d),t('Drag to turn, scroll or pinch to come closer.','Ziehen zum Drehen, scrollen oder zwei Finger zum Heranholen.'))
    hint.hidden=true
    if(!x.person)Promise.all([import('./planeStage.js'),Promise.all([import('./spaceflight/models/index.js'),growInto(host,'contain')]).then(([m])=>m.buildCraft(x.id))]).then(([{planeStage},model])=>{
      if(own!==turn||!host.isConnected)return model.dispose()
      stage=planeStage(host,model,{title:of(x.name),sub:of(x.when),label:t(`Model: ${x.name[0]}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell: ${x.name[1]}. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen, mit Umschalt und Pfeiltasten verschieben.`)})
      stage.settle();stage.view(...model.look)
      host.append(fullScreenButton(host));host.classList.add('ready');hint.hidden=false
    }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
    const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to.id),createElement(icon)),{title:of(to.name),ariaLabel:of(to.name)})
    const told=make('div','spTold',
      make('div','spWays',button('spHome',front,make('i','',String(room.number)),of(room.title)),make('span','spacer'),step(order[at-1],ArrowLeft),step(order[at+1],ArrowRight)),
      make('h2','',of(x.name)),keyFacts([t('When','Wann'),of(x.when)],[t('Who','Wer'),of(x.who)],[of(x.big[0]),of(x.big[1])]),make('p','spIntro',of(x.intro)),make('p','',of(x.text)),
      x.links.length?make('div','spLinks',...x.links.map(([href,name])=>Object.assign(make('a','spLink',createElement(href.includes('?try=')?Gamepad2:href.startsWith('#moon')?Rocket:MapPin),of(name)),{href}))):'',
      unfold(t('Sources','Quellen'),make('p','spSource',...cited(x.from))))
    const page=make('article','spPage',make('div','spShow',host,hint),told)
    page.style.setProperty('--wall',room.wall)
    return page
  }
  const toBench=id=>wall.querySelector(`[data-bench="${id}"]`)?.scrollIntoView()
  function draw(){
    quiet()
    heading.textContent=t('Museum of spaceflight','Museum der Raumfahrt')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search rockets, people, stations','Raketen, Menschen, Stationen suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!state.item
    if(state.item)return wall.replaceChildren(itemPage(byId.get(state.item)))
    rooms=halls.map(own=>{
      const tiles=own.items.map(id=>{
        const x=byId.get(id)
        return {tile:exhibit({thing:picture(x),label:[of(x.name),of(x.when),of(x.who)],open:()=>visit(id)}),words:plain([x.name,x.when,x.who,x.intro,x.text,own.title].map(of).join(' '))}
      })
      const room=hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,standing:tiles.map(x=>x.tile)})
      room.classList.toggle('spQuiet',!!own.quiet)
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el:room}
    })
    const door=make('section','spDoor',make('div','',make('h2','',t('Off the Earth','Weg von der Erde')),
      make('p','',t('For thousands of years people looked at the stars. It took 66 years from the first motor flight to the Moon. Nine halls tell how that went, with its heroes and its victims, in models you can turn.','Jahrtausende lang schauten Menschen zu den Sternen. Vom ersten Motorflug bis zum Mond brauchten sie 66 Jahre. Neun Säle erzählen, wie das ging, mit Helden und mit Opfern, in Modellen, die Sie drehen können.')),
      make('div','spTries',...[['rocket',Rocket,t('Build a rocket','Eine Rakete bauen')],['dock',Gamepad2,t('Dock with the station','An der Station ankoppeln')],['row',Ruler,t('All rockets at one scale','Alle Raketen in einem Maßstab')]].map(([id,icon,name])=>button('',()=>toBench(id),createElement(icon),name)),Object.assign(make('a','',createElement(MapPin),t('Fly to the Moon','Zum Mond fliegen')),{href:'#moon'}))))
    dock=dockingBench()
    const about=make('section','spAbout',make('h2','',t('About the models','Über die Modelle')),
      make('p','',t('All models are drawn by us after published dimensions and photographs. Small things on the hulls are simplified. Rockets, capsules and rovers of the Moon flights and some early rockets also stand in other rooms of Orbiseum.','Alle Modelle haben wir nach veröffentlichten Maßen und Fotos gezeichnet. Kleinteile auf den Hüllen sind vereinfacht. Raketen, Kapseln und Fahrzeuge der Mondflüge und einige frühe Raketen stehen auch in anderen Räumen von Orbiseum.')),
      make('p','',t('Portraits, background removed: NASA (Armstrong, Jemison, Johnson, Koch, Ride), Draper Laboratory 1969 (Hamilton), RIA Novosti archive, image 612748, CC BY-SA 3.0 (Tereshkova), photograph in Finland 1961 (Gagarin).','Porträts, freigestellt: NASA (Armstrong, Jemison, Johnson, Koch, Ride), Draper Laboratory 1969 (Hamilton), RIA-Nowosti-Archiv, Bild 612748, CC BY-SA 3.0 (Tereschkowa), Foto in Finnland 1961 (Gagarin).')),
      make('details','',make('summary','',t('All sources','Alle Quellen')),make('ul','',...[...sources.values()].map(s=>make('li','',Object.assign(make('a','',s.name),{href:s.url,target:'_blank',rel:'noopener'}))))))
    others=[door,rocketBench(),dock.el,rocketRow(visit),ladder(visit),about]
    wall.replaceChildren(door,...rooms.map(r=>r.el),...others.slice(1))
    plan.draw(rooms)
    filter()
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.spNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    for(const part of others)part.hidden=words.length>0
    if(!n)wall.prepend(make('p','spNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('spaceflight');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing and gives the graphics memory back.
  el.addEventListener('close',()=>{quiet();wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #spaceflight, with ?item=ID, ?hall=ID, or ?try=rocket, dock, row or heights. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),item=query.get('item')
    if(!el.open)el.showModal()
    enter({item:byId.has(item)?item:''})
    toHall(query.get('hall'))
    if(/^[a-z]+$/.test(query.get('try')))toBench(query.get('try'))
  }
  closeButton({name:'spaceflight',view:el,watch:[wall],open:()=>state.item&&'item',close:front})
  return el
}
