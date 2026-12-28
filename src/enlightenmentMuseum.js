import {createElement,ArrowLeft,DoorOpen,Globe,Microscope,Route,Users} from 'lucide'
import {onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {links} from './links.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {button,make,of,plain,t} from './biology/parts.js'
import {halls,works} from './enlightenmentMuseum/halls.js'
import {framed,link,lived,oval,second,unseen} from './enlightenmentMuseum/parts.js'
import {journeyChip,journeyPage,personPage,workPage} from './enlightenmentMuseum/page.js'
import {load} from './enlightenmentMuseum/people.js'
import {circleRoom} from './enlightenmentMuseum/circle.js'
import {revolutionRoom} from './enlightenmentMuseum/revolution.js'
import {schillerRoom} from './enlightenmentMuseum/schiller.js'
import './enlightenmentMuseum.css'

// The museum of the Enlightenment: portraits and pictures in eleven halls, a page for each person, their journeys to travel along, and three rooms: Schiller's, that of the French Revolution and that of the circle of Weimar and Jena. docs/enlightenment-museum.md tells how.
export function createEnlightenmentMuseum(leave){
  const el=make('dialog');el.id='aufklaerung'
  const back=button('icon',()=>page()?home():leave(),createElement(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer'))
  back.dataset.back=''
  const find=Object.assign(make('input'),{type:'search'}),count=make('span'),wall=make('div','amWall')
  count.setAttribute('role','status')
  const plan=hallPlan(wall,()=>t('Halls','Säle')),tools=make('div','amTools',find,count)
  let nav=museumNav('enlightenment')
  el.append(header,nav,tools,plan.el,wall)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // state: person, work or journey (an id whose page is open), journeys (the overview), words (of the search), schiller (his room, with a play), revolution, circle (rooms)
  const none={person:'',work:'',journey:'',journeys:false,schiller:false,revolution:false,circle:false,play:'',words:''}
  // The rooms and the halls from which their doors lead.
  const doors={schiller:'weimar',circle:'weimar',revolution:'revolution'},inRoom=()=>Object.keys(doors).find(k=>state[k])
  let state={...none},live,rooms=[],door,data,house
  const page=()=>state.person||state.work||state.journey||state.journeys||inRoom()
  const address=()=>inRoom()?inRoom()+(state.play&&'&play='+state.play):state.journeys?'journeys':['person','work','journey'].filter(k=>state[k]).map(k=>k+'='+state[k]).join()
  const tell=()=>el.dispatchEvent(new CustomEvent('piecechange',{detail:address()}))
  function visit(next){leaving();enter({words:state.words,...next.person==='schiller'?{schiller:true}:next})}
  function home(){
    const {work,person}=state,own=works.get(work)
    // A picture of Schiller's room leads back there.
    if(own&&!own.hall){leaving();enter({schiller:true});return live.show('pictures')}
    const room=own?.hall.id||doors[inRoom()]||person&&data.people.get(person).hall.id
    leaving();enter({words:state.words})
    toHall(room)
  }
  function enter(next){
    state={...none,...next}
    draw()
    wall.scrollTop=0
    tell()
  }
  const toHall=id=>rooms.find(r=>r.id===id)?.el.scrollIntoView()
  function draw(){
    live?.dispose();live=null
    heading.textContent=t('Museum of the Enlightenment','Museum der Aufklärung')
    el.setAttribute('aria-label',heading.textContent)
    back.setAttribute('aria-label',t('Back','Zurück'))
    find.placeholder=t('Search people and pictures','Personen und Bilder suchen');find.setAttribute('aria-label',find.placeholder);find.value=state.words
    tools.hidden=plan.el.hidden=!!page()
    if(page()){
      live=state.schiller?schillerRoom(house,state,play=>{state.play=play;tell()}):state.revolution?revolutionRoom(house):state.circle?circleRoom(house):state.person?personPage(state.person,house):state.work?workPage(state.work,house):journeyPage(state.journey,house)
      return wall.replaceChildren(live.el)
    }
    rooms=halls.map((own,i)=>{
      const tiles=[],hung=(tile,words)=>{tiles.push({tile,words:plain(words)});return tile}
      const faces=own.people.split(' ').map(key=>{
        const p=data.people.get(key)
        return hung(exhibit({thing:unseen[key]?framed(unseen[key]):oval(p),label:[of(p.name),lived(p),unseen[key]&&t('No portrait survives','Kein Bildnis überliefert')],open:()=>visit({person:key})}),p.name.join(' ')+' '+p.text.join(' '))
      }),pictures=own.works.filter(id=>!Object.values(unseen).includes(id)).map(id=>{
        const w=works.get(id)
        return hung(exhibit({thing:framed(id),label:[second(w.name),second(w.by),second(w.year)],open:()=>visit({work:id})}),[...w.name,...w.by].join(' '))
      })
      const room=hall({number:i+1,title:of(own.title),dates:own.dates[0],text:of(own.text),wall:own.wall,hanging:[...pictures,...faces]}),trips=data.journeys.filter(j=>own.people.split(' ').includes(j.who[0]))
      const doors=make('div','amDoors',own.id==='weimar'&&button('amToRoom',()=>visit({schiller:true}),createElement(DoorOpen),t('Schiller’s room','Schillers Zimmer')),
        own.id==='weimar'&&button('amToRoom',()=>visit({circle:true}),createElement(Users),t('The whole circle, year by year','Der ganze Kreis, Jahr für Jahr')),
        own.id==='revolution'&&button('amToRoom',()=>visit({revolution:true}),createElement(DoorOpen),t('Promise, terror and Georg Forster','Versprechen, Terror und Georg Forster')),trips.map(j=>journeyChip(j,house)),
        own.id==='forerunners'&&link(links.science+'?culture=european',Microscope,t('What Europe’s scholars found out','Was Europas Gelehrte herausfanden')),
        own.id==='weimar'&&link(links.weimar,Globe,t('All 70 of the circle on the globe','Alle 70 des Kreises auf dem Globus')))
      if(doors.children.length)room.querySelector('.hallHead').after(doors)
      return {id:own.id,number:i+1,title:of(own.title),wall:own.wall,tiles,el:room}
    })
    const feature=(name,open,thing,small,strong,text)=>button('amFeature '+name,open,thing,make('span','',make('small','',small),make('strong','',strong),make('span','',text)))
    const schiller=framed('schiller-graff'),face=make('span','amMini',createElement(Route))
    schiller.querySelector('img').loading='eager'
    door=make('section','amDoor',make('div','amDoorIn',make('h2','',t('The Enlightenment','Die Aufklärung')),
      make('blockquote','',make('q','',t('Have the courage to use your own understanding!','Habe Mut, dich deines eigenen Verstandes zu bedienen!')),make('small','','Immanuel Kant, 1784')),
      make('p','',t('Eleven halls with those who took him at his word, from Newton to Weimar: what they wrote, whom they met, and where they went.','Elf Säle mit denen, die ihn beim Wort nahmen, von Newton bis Weimar: was sie schrieben, wen sie trafen und wohin sie reisten.'))),
      make('div','amFeatures',
        feature('toSchiller',()=>visit({schiller:true}),schiller,t('A room of his own','Ein eigenes Zimmer'),'Friedrich Schiller',t('His flight, his nine plays in a paper theatre, poems and two wrong skulls','Seine Flucht, seine neun Stücke im Papiertheater, Gedichte und zwei falsche Schädel')),
        feature('toUprising',()=>visit({revolution:true}),framed('rights'),t('A critical look','Ein kritischer Blick'),t('The French Revolution','Die Französische Revolution'),t('What it promised, whom it killed, and Georg Forster between Mainz and Paris','Was sie versprach, wen sie tötete, und Georg Forster zwischen Mainz und Paris')),
        feature('toCircle',()=>visit({circle:true}),make('span','amMini',createElement(Users)),'1772–1832',t('Weimar and Jena','Weimar und Jena'),t('The whole circle year by year: who lived there, who met whom, who quarrelled','Der ganze Kreis, Jahr für Jahr: wer da war, wer wen traf und wer sich zerstritt')),
        feature('toWays',()=>visit({journeys:true}),face,t(`${data.journeys.length} journeys`,`${data.journeys.length} Reisen`),t('Travel along','Mitreisen'),t('With Voltaire to Potsdam, Diderot to Petersburg, Goethe to Italy','Mit Voltaire nach Potsdam, Diderot nach Petersburg, Goethe nach Italien'))))
    wall.replaceChildren(door,...rooms.map(r=>r.el))
    plan.draw(rooms)
    filter()
  }
  function filter(){
    const words=plain(find.value.trim()).split(/\s+/).filter(Boolean)
    let n=0
    wall.querySelector('.amNone')?.remove()
    for(const room of rooms){
      let some=0
      for(const {tile,words:text} of room.tiles){tile.hidden=!words.every(w=>text.includes(w));some+=!tile.hidden}
      room.el.hidden=!some;n+=some
    }
    door.hidden=words.length>0
    if(!n)wall.prepend(make('p','amNone',t('Nothing found. Try another word.','Nichts gefunden. Versuchen Sie ein anderes Wort.')))
    plan.draw()
    count.textContent=words.length?t(`${n} found`,`${n} gefunden`):''
  }
  find.oninput=()=>{state.words=find.value;filter();wall.scrollTop=0}
  onLanguage(()=>{
    if(!el.open||!data)return
    const next=museumNav('enlightenment');nav.replaceWith(next);nav=next
    draw()
  })
  // A closed museum draws nothing.
  el.addEventListener('close',()=>{live?.dispose();live=null;wall.replaceChildren()})
  el.place=()=>{const was={...state};return ()=>data&&enter(was)}
  /** Opens #aufklaerung, with ?person=KEY, ?work=ID, ?journey=ID, ?journeys, ?schiller and &play=ID, ?revolution, ?circle, or ?hall=ID. */
  el.start=async link=>{
    const query=new URLSearchParams(link.split('?')[1]),ask=(key,has)=>has(query.get(key))?query.get(key):''
    if(!el.open)el.showModal()
    try{data=await load()}catch(error){
      console.error(error)
      return wall.replaceChildren(make('p','amNone',t('The museum could not be loaded. Please try again.','Das Museum konnte nicht geladen werden. Bitte versuchen Sie es noch einmal.')))
    }
    if(!el.open)return
    house={...data,visit,home}
    const person=ask('person',key=>data.people.has(key))
    enter({schiller:query.has('schiller')||person==='schiller',play:query.get('play')||'',person:person==='schiller'?'':person,work:ask('work',id=>works.has(id)),journey:ask('journey',id=>data.journeys.some(j=>j.id===id)),journeys:query.has('journeys'),revolution:query.has('revolution'),circle:query.has('circle')})
    toHall(query.get('hall'))
  }
  closeButton({name:'aufklaerung',view:el,watch:[wall],open:()=>state.person||state.work?'piece':state.journey?'journey':(state.journeys||inRoom())&&'room',close:home})
  return el
}
