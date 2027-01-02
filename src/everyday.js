import {createElement,ArrowLeft,ArrowRight,ExternalLink,Footprints,Hammer,HandCoins,House,MapPin,Rotate3d,Shirt,Soup} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {fullScreenButton,leaveFullScreen} from './fullScreen.js'
import {exhibit,hall,hallPlan,keyFacts,museumNav,unfold} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {byId,halls,homes,subjects} from './everyday/homes.js'
import {sources} from './everyday/sources.js'
import {wages,without} from './everyday/wages.js'
import {walks} from './walks/index.js'
import './everyday.css'

// The museum of everyday life: twelve homes cut open as models in 3D, each with what its people ate, wore, earned and built. docs/everyday-life.md tells how.
// The homes that one can also walk through, in #walks.
const open=new Set(walks.filter(w=>w.home).map(w=>w.id))
const icons={eat:Soup,wear:Shirt,earn:HandCoins,live:House}
const hallOf=new Map(halls.flatMap(h=>h.homes.map(id=>[id,h])))
const picture=(id,lazy=true)=>Object.assign(new Image(),{src:`./everyday/${id}.webp`,alt:'',loading:lazy?'lazy':'eager',decoding:'async'})
const number=n=>n.toLocaleString(t('en','de'))
const cited=ids=>ids.flatMap((id,i)=>{const {name,url}=sources.get(id);return [i?'; ':'',Object.assign(make('a','',name,createElement(ExternalLink)),{href:url,target:'_blank',rel:'noopener'})]})

/** What a day's work bought, as bars. visit(id) opens the home of a bar. */
function dayOfWork(visit){
  const most=Math.max(...wages.map(row=>row[2]))
  const bars=(kind,title,unit)=>make('div','edBars ed-'+kind,make('h3','',title),...wages.filter(row=>row[1]===kind).map(([id,,amount,what])=>{
    const h=byId.get(id),bar=make('i'),el=button('edBar',()=>visit(id),make('span','edWho',make('b','',of(h.short)),' ',of(h.when)),make('span','edTrack',bar,make('strong','',t('about ','etwa ')+number(amount)+' '+unit)),make('small','',of(what)))
    bar.style.setProperty('--part',(amount/most).toFixed(4))
    return el
  }))
  return make('section','edDay',make('h2','',t('What a day’s work bought','Was ein Arbeitstag wert war')),
    make('p','',t('One day’s pay, turned into the grain or bread it could buy. People had to pay rent, clothes and everything else from it too, and most fed a family.','Der Lohn eines Tages, umgerechnet in das Getreide oder Brot, das er kaufen konnte. Davon waren auch Miete, Kleidung und alles andere zu bezahlen, und meist lebte eine Familie davon.')),
    make('div','edPaper',bars('grain',t('In grain, litres a day','In Getreide, Liter am Tag'),t('litres','Liter')),bars('bread',t('In bread, kilograms a day','In Brot, Kilogramm am Tag'),'kg'),
      make('p','edRead',t('A litre of wheat weighs a little less than 800 grams and gives roughly a kilogram of bread, so both groups can be compared. The bars show single trades and years, not whole peoples. A skilled carpenter stands beside a day labourer.','Ein Liter Weizen wiegt knapp 800 Gramm und ergibt rund ein Kilogramm Brot, darum lassen sich beide Gruppen vergleichen. Die Balken zeigen einzelne Berufe und Jahre, nicht ganze Völker. Ein gelernter Zimmermann steht neben einem Tagelöhner.')),
      make('p','edRead',t('Without a bar: ','Ohne Balken: '),...without.flatMap(([id,why],i)=>[i?'; ':'',button('edInline',()=>visit(id),of(byId.get(id).short)),' (',of(why),')']),'.'),
      make('p','edRead',t('Sources: ','Quellen: '),...cited([...new Set(wages.map(row=>row[4]).concat('curtler','bread1843','prices1960','kikkoman','leixner'))]),'. ',t('Converted by us.','Umgerechnet von uns.'))))
}

export function createEverydayMuseum(leave){
  const el=make('dialog');el.id='everyday'
  const back=button('icon',()=>state.home||state.by?front():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','edWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','edTools',find,count)
  let nav=museumNav('everyday')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: home (its page is open), by (one subject of all homes), words (of the search)
  let state={home:'',by:'',words:''},stage,turn=0,rooms=[],others=[]
  const visit=home=>{leaving();enter({words:state.words,home})}
  const compare=by=>{leaving();enter({words:state.words,by})}
  function front(){
    const room=state.home&&hallOf.get(state.home).id
    leaving();enter({words:state.words})
    toHall(room)
  }
  function enter(next){
    state={home:'',by:'',words:'',...next}
    draw()
    wall.scrollTop=0
    el.dispatchEvent(new CustomEvent('piecechange',{detail:state.home?'home='+state.home:state.by&&'by='+state.by}))
  }
  function quiet(){turn++;leaveFullScreen();stage?.dispose();stage=null}
  const subjectRow=()=>make('div','edSubjects',...subjects.map(([id,title])=>{
    const b=button('',()=>state.by===id||compare(id),createElement(icons[id]),of(title))
    if(state.by===id)b.setAttribute('aria-current','page')
    return b
  }))

  function homePage(h){
    const room=hallOf.get(h.id),at=homes.indexOf(h),own=turn,host=make('div','edStage',Object.assign(picture(h.id,false),{alt:t(`Model: ${h.name[0]}`,`Modell: ${h.name[1]}`)})),hint=make('p','edHint',createElement(Rotate3d),t('Drag to turn, scroll or pinch to come closer.','Ziehen zum Drehen, scrollen oder zwei Finger zum Heranholen.'))
    hint.hidden=true
    Promise.all([import('./planeStage.js'),Promise.all([import('./everyday/models/index.js'),growInto(host,'contain')]).then(([m])=>m.buildHome(h.id))]).then(([{planeStage},model])=>{
      if(own!==turn||!host.isConnected)return model.dispose()
      stage=planeStage(host,model,{title:of(h.name),sub:of(h.when),label:t(`Model: ${h.name[0]}. Turn it with the arrow keys, plus and minus bring it closer, Shift and the arrow keys move it.`,`Modell: ${h.name[1]}. Mit den Pfeiltasten drehen, mit Plus und Minus heranholen, mit Umschalt und Pfeiltasten verschieben.`)})
      stage.settle();stage.view(...model.look)
      host.append(fullScreenButton(host));host.classList.add('ready');hint.hidden=false
    }).catch(error=>console.warn('The picture stays, the model cannot be shown.',error))
    const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to.id),createElement(icon)),{title:of(to.name),ariaLabel:of(to.name)})
    const told=make('div','edTold',
      make('div','edWays',button('edHome',front,make('i','',String(room.number)),of(room.title)),make('span','spacer'),step(homes[at-1],ArrowLeft),step(homes[at+1],ArrowRight)),
      make('h2','',of(h.name)),keyFacts([t('When','Wann'),of(h.when)],[t('Where','Wo'),of(h.where)],[t('Who','Wer'),of(h.who)]),make('p','edIntro',of(h.intro)),
      open.has(h.id)?Object.assign(make('a','edInside',createElement(Footprints),t('Step inside','Hineingehen')),{href:'#walks?place='+h.id}):'',
      ...subjects.map(([id,title])=>unfold(make('span','edSubject',createElement(icons[id]),of(title)),make('p','',of(h[id])),
        button('edInline',()=>compare(id),t('Compare with the other homes','Mit den anderen Häusern vergleichen')))),
      make('p','edMade',createElement(Hammer),make('span','',make('b','',t('The model. ','Das Modell. ')),of(h.made),' ',t('The people in it are imagined.','Die Menschen darin sind erfunden.'))),
      make('div','edLinks',...h.links.map(([href,name])=>Object.assign(make('a','edLink',createElement(MapPin),of(name)),{href}))),
      unfold(t('Sources','Quellen'),make('p','edSource',...cited(h.from))))
    const page=make('article','edPage',make('div','edShow',host,hint),told)
    page.style.setProperty('--wall',room.wall)
    return page
  }
  function comparePage(by){
    const [,title]=subjects.find(([id])=>id===by)
    return make('article','edCompare',subjectRow(),make('h2','',of(title)),...by==='earn'?[dayOfWork(visit)]:[],
      make('div','edRows',...homes.map(h=>make('section','',button('edPicture',()=>visit(h.id),picture(h.id)),make('div','',make('h3','',button('edInline',()=>visit(h.id),of(h.name))),make('p','edWhen',of(h.when),' · ',of(h.where)),make('p','',of(h[by])))))))
  }
  function draw(){
    quiet()
    heading.textContent=t('Museum of everyday life','Museum des Alltags')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search homes, food, clothes, pay','Häuser, Essen, Kleidung, Lohn suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!(state.home||state.by)
    if(state.home||state.by)return wall.replaceChildren(state.home?homePage(byId.get(state.home)):comparePage(state.by))
    rooms=halls.map(own=>{
      const tiles=own.homes.map(id=>{
        const h=byId.get(id)
        return {tile:exhibit({thing:picture(id),label:[of(h.name),of(h.when),of(h.who)],open:()=>visit(id)}),words:plain([h.name,h.when,h.where,h.who,h.intro,...subjects.map(([s])=>h[s])].map(of).join(' '))}
      })
      return {id:own.id,number:own.number,title:of(own.title),wall:own.wall,tiles,el:hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,standing:tiles.map(x=>x.tile)})}
    })
    const door=make('section','edDoor',make('div','',make('h2','',t('At home in twelve ages','Zu Hause in zwölf Zeiten')),
      make('p','',t('What was on the table, what did people wear, what did a day’s work bring, and how was the house built? Twelve homes stand open here, from a house of the Stone Age to a new flat of 1960. They belong to farmers, craftsmen and workers, not to kings.','Was stand auf dem Tisch, was trugen die Menschen, was brachte ein Arbeitstag, und wie war das Haus gebaut? Zwölf Häuser stehen hier offen, vom Haus der Steinzeit bis zur Neubauwohnung von 1960. Sie gehören Bauern, Handwerkern und Arbeitern, nicht Königen.')),
      subjectRow(),
      make('p','edOpen',make('b','',t('Step inside: ','Hineingehen: ')),...[...open].flatMap((id,i)=>[i?', ':'',Object.assign(make('a','',of(byId.get(id).short)),{href:'#walks?place='+id})]),'.')))
    const about=make('section','edAbout',make('h2','',t('What is known and what is filled in','Was bekannt ist und was ergänzt ist')),
      make('p','',t('Each page names its sources and says what of the model was found and what we have filled in. A single home cannot stand for a whole people: the rich lived differently everywhere, and so did those who were enslaved or had no home at all.','Jede Seite nennt ihre Quellen und sagt, was am Modell gefunden und was von uns ergänzt ist. Ein einzelnes Haus steht nicht für ein ganzes Volk: Reiche lebten überall anders, und ebenso Versklavte und Menschen ohne Wohnung.')),
      make('details','',make('summary','',t('All sources','Alle Quellen')),make('ul','',...[...sources.values()].map(s=>make('li','',Object.assign(make('a','',s.name),{href:s.url,target:'_blank',rel:'noopener'}))))))
    others=[door,dayOfWork(visit),about]
    wall.replaceChildren(door,...rooms.map(r=>r.el),others[1],about)
    plan.draw(rooms)
    filter()
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.edNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    for(const part of others)part.hidden=words.length>0
    if(!n)wall.prepend(make('p','edNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open)return
    const next=museumNav('everyday');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing and gives the graphics memory back.
  el.addEventListener('close',()=>{quiet();wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>enter(was)}
  /** Opens #everyday, with ?home=ID, ?by=eat, wear, earn or live, or ?hall=ID. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),home=query.get('home'),by=query.get('by')
    if(!el.open)el.showModal()
    enter({home:byId.has(home)?home:'',by:!byId.has(home)&&subjects.some(([id])=>id===by)?by:''})
    toHall(query.get('hall'))
  }
  closeButton({name:'everyday',view:el,watch:[wall],open:()=>state.home?'home':state.by&&'compare',close:front})
  return el
}
