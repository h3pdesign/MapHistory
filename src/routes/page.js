import {createElement,ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Box,Castle,CircleCheckBig,Download,Heart,History,LocateFixed,Map as Chart,Navigation,Pickaxe,Plus,RotateCcw,Route,Search,Share2,Shuffle,Swords,X} from 'lucide'
import {language,onLanguage,languageButton} from '../i18n.js'
import {musicButton} from '../musicSwitch.js'
import {app} from '../app.js'
import {openMap} from '../appleMap.js'
import {button,make,of,t} from '../biology/parts.js'
import {stored} from '../collectionSync.js'
import {locate} from '../files.js'
import {FAVOURITES,favourite,nameOf,put,remove,setVisited,visitedCastles} from '../keep.js'
import {castles3d} from '../castles/index.js'
import {links} from '../links.js'
import {kilometres,placesNamed} from '../nearData.js'
import {loadPlaces} from '../places.js'
import {leaving} from '../trail.js'
import {canLocate,openSettings,whereabouts} from '../whereabouts.js'
import {routes} from './index.js'
import {colours,loadGround,routePicture} from './map.js'
import {alongside,castleId,findRoute,fit,gpx,lengthOf,mapsLinks,mostDays,mostStops,readDays,shortest,split,takeStart,tokens,ways,writeDays} from './plan.js'
import './routes.css'

// Travel routes: ready-made ones, and a planner for a route of one's own. index.js has the routes, plan.js does the reckoning.
const icon=shape=>createElement(shape)
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const outside=(name,href,...parts)=>Object.assign(link(name,href,...parts),{target:'_blank',rel:'noopener'})
const named=(el,text)=>{el.title=text;el.setAttribute('aria-label',text);return el}
const kinds=[['castle',Castle,['Castles and palaces','Burgen und Schlösser']],['site',Pickaxe,['Historic sites','Historische Stätten']],['battle',Swords,['Battlefields','Schlachtfelder']],['event',History,['Towns with much history','Geschichtsreiche Städte']]]
const mile=/-(US|GB)$/.test(globalThis.navigator?.language)
const long=km=>Math.round(mile?km/1.609344:km).toLocaleString(language)+(mile?' mi':' km')
const daysText=n=>n===1?t('1 day','1 Tag'):t(`${n} days`,`${n} Tage`)
const stopsText=n=>n===1?t('1 stop','1 Ziel'):t(`${n} stops`,`${n} Ziele`)
const castle=new Map(castles3d.map(c=>[c.id,c]))
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'
const own=row=>row.folder===FAVOURITES&&!row.deleted&&row.link.startsWith(links.routes+'?stops=')

export function createRoutes(leave){
  const el=make('dialog')
  el.id='routes'
  const back=button('icon',()=>leave(),icon(ArrowLeft)),heading=make('h1'),header=make('header','',back,heading,make('div','spacer')),page=make('div','roPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header);languageButton(header)

  // What is shown: nothing for the overview, {id,days,from,to} for a route, where id is missing once it is the person's own.
  let shown=null,all=[],word,place,ground=null,turn=0,lost=0,told=''
  // The form of the planner. from and to are places, {here:true,at,name} where the person is, or nothing.
  const wish={from:null,to:null,days:2,kinds:['castle'],unseen:false}
  let trouble='',busy=false,street,onStreet=false
  const here=at=>({here:true,at,get name(){return ['Your location','Ihr Standort']}})
  const ready=async()=>{
    if(all.length)return
    const places=await loadPlaces();
    ({word,place}=tokens(places));all=places
  }
  // Where the person is never stands in an address.
  const address=()=>{
    if(!shown)return ''
    if(shown.id)return 'id='+shown.id
    return 'stops='+writeDays(shown.days,word)+['from','to'].map(k=>shown[k]&&!shown[k].here?`&${k}=${word(shown[k])}`:'').join('')
  }
  const tell=()=>el.dispatchEvent(new CustomEvent('routechange',{detail:address()}))
  const nameOfRoute=()=>{
    const ready=routes.find(r=>r.id===shown.id)
    if(ready)return ready.name
    const kept=favourite(links.routes+'?'+address())?.name
    if(kept?.length===2)return kept
    const stops=shown.days.flat(),a=shown.from&&!shown.from.here?shown.from:stops[0],b=shown.to?shown.to.here?a:shown.to:stops.at(-1)
    return [0,1].map(i=>a===b?(i?'Rund um ':'Around ')+a.name[i]:a.name[i]+' – '+b.name[i])
  }
  function open(next){
    shown=next
    told=''
    onStreet=false
    render()
    page.scrollTo(0,0)
    page.querySelector('h2')?.focus({preventScroll:true})
    tell()
  }
  const visit=next=>{leaving();open(next)}
  /** A change by hand makes a ready-made route the person's own. */
  function change(days,more={}){
    if(shown.id)leaving()
    const top=page.scrollTop
    shown={from:shown.from,to:shown.to,...more,days:days.filter(day=>day.length)}
    if(!shown.days.length)return open(null)
    render();tell()
    page.scrollTop=top
  }

  // A field that finds a place by its name.
  function finder(label,placeholder,value,chosen){
    const field=Object.assign(make('input'),{type:'search',autocomplete:'off',enterKeyHint:'search',placeholder,value}),picks=make('ul','roPicks'),box=make('form','roFind',icon(Search),field,picks)
    field.setAttribute('aria-label',label)
    field.oninput=async()=>{
      try{await ready()}catch{return failed()}
      const found=placesNamed(all,field.value)
      picks.replaceChildren(...found.map(p=>make('li','',button('',()=>{picks.replaceChildren();field.value=of(p.name);chosen(p)},make('strong','',of(p.name)),make('small','',p.events?p.events.length===1?t('1 event','1 Ereignis'):t(`${p.events.length} events`,`${p.events.length} Ereignisse`):of(p.note))))))
      if(!found.length&&field.value.trim().length>1)picks.append(make('li','none',t('No place of this name here. Try a larger town nearby.','Kein Ort dieses Namens. Versuchen Sie eine größere Stadt in der Nähe.')))
      if(!field.value.trim())chosen(null)
    }
    box.onsubmit=e=>{e.preventDefault();picks.querySelector('button')?.click()}
    return box
  }
  function failed(){trouble=t('The places could not be loaded. Try again.','Die Orte konnten nicht geladen werden. Versuchen Sie es noch einmal.');notice()}
  const notice=()=>{const say=page.querySelector('.roSay');if(say){say.textContent=trouble;say.hidden=!trouble}}

  async function locateMe(b){
    b.disabled=true
    trouble=''
    try{wish.from=here(await whereabouts())}
    catch(error){trouble=error.reason==='denied'?t('Orbiseum may not see your location. Allow it in the settings, or type a place.','Orbiseum darf Ihren Standort nicht sehen. Erlauben Sie es in den Einstellungen oder geben Sie einen Ort ein.'):t('Your location could not be found. Type a place instead.','Ihr Standort wurde nicht gefunden. Geben Sie stattdessen einen Ort ein.')}
    if(!shown)render()
    if(trouble&&openSettings)page.querySelector('.roSay')?.append(' ',button('roText',()=>openSettings(),t('Open the settings','Einstellungen öffnen')))
  }
  async function plan(){
    const own=++turn
    trouble=''
    if(!wish.from){trouble=t('Choose where the route starts.','Wählen Sie, wo die Route beginnt.');notice();page.querySelector('.roPlan input')?.focus();return}
    if(!wish.kinds.length){trouble=t('Choose at least one kind of place.','Wählen Sie mindestens eine Art von Orten.');notice();return}
    busy=true
    try{
      await ready()
      if(own!==turn)return
      const been=visitedCastles(),{from}=wish,to=wish.to||from
      const found=findRoute(all,{from,to,days:wish.days,kinds:wish.kinds,skip:p=>wish.unseen&&been.has(castleId(p))})
      if(found.days.length)return visit({days:found.days,from,to})
      trouble=found.hours>wish.days*8?t(`The drive alone takes about ${Math.round(found.hours)} hours. Choose more days or a nearer place.`,`Allein die Fahrt dauert etwa ${Math.round(found.hours)} Stunden. Wählen Sie mehr Tage oder ein näheres Ziel.`):t('Nothing suitable lies on this way. Choose more days or more kinds of places.','Auf diesem Weg liegt nichts Passendes. Wählen Sie mehr Tage oder mehr Arten von Orten.')
      notice()
    }catch(error){console.error(error);failed()}finally{busy=false}
  }

  function planner(){
    const box=make('section','roPlan',make('h3','',t('Plan your own route','Eigene Route planen')))
    const start=finder(t('Start','Start'),t('Start: type a place','Start: einen Ort eingeben'),wish.from?of(wish.from.name):'',p=>{wish.from=p})
    const end=finder(t('Destination','Ziel'),t('Destination, or empty for a round trip','Ziel, oder leer für eine Rundreise'),wish.to?of(wish.to.name):'',p=>{wish.to=p})
    const mine=canLocate&&named(button('roHere',e=>locateMe(e.currentTarget),icon(LocateFixed)),t('Start at my location','An meinem Standort beginnen'))
    const days=make('select')
    days.append(...Array.from({length:mostDays},(_,i)=>new Option(daysText(i+1),i+1,false,i+1===wish.days)))
    days.setAttribute('aria-label',t('Length','Dauer'))
    days.onchange=()=>{wish.days=+days.value}
    const choose=make('div','roKinds',kinds.map(([id,shape,name])=>{
      const b=button(id,()=>{
        wish.kinds=wish.kinds.includes(id)?wish.kinds.filter(k=>k!==id):[...wish.kinds,id]
        b.setAttribute('aria-pressed',wish.kinds.includes(id))
      },icon(shape),of(name))
      b.setAttribute('aria-pressed',wish.kinds.includes(id))
      return b
    }))
    choose.setAttribute('role','group')
    choose.setAttribute('aria-label',t('What to see','Was Sie sehen möchten'))
    const unseen=Object.assign(make('input'),{type:'checkbox',checked:wish.unseen,onchange:()=>{wish.unseen=unseen.checked}})
    const say=make('p','roSay',trouble)
    say.setAttribute('role','status')
    say.hidden=!trouble
    box.append(make('div','roFields',make('div','roStart',start,mine),end,days),choose,
      make('div','roGo',visitedCastles().size>0&&make('label','',unseen,t('Leave out castles I have visited','Besuchte Burgen auslassen')),button('primary',plan,icon(Route),t('Find a route','Route finden'))),say)
    return box
  }
  function overview(){
    const been=visitedCastles(),saved=stored().filter(own).reverse()
    const card=r=>{
      const ids=r.days.flat(),mine=ids.filter(id=>been.has(id)).length,picture=Object.assign(new Image(),{src:locate('./'+r.picture),alt:'',loading:'lazy',decoding:'async'})
      return make('li','',link('',links.routes+'?id='+r.id,picture,make('strong','',of(r.name)),make('small','',daysText(r.days.length)+' · '+stopsText(ids.length)+(mine?' · '+t(`${mine} visited`,`${mine} besucht`):'')),make('span','',of(r.text))))
    }
    const group=(title,list)=>make('section','',make('h3','',title),make('ul','roCards',list.map(card)))
    const hero=make('div','roHero',make('div','',make('h2','',t('Travel routes','Reiserouten')),make('p','',t('Journeys to castles and historic places, ready to follow or planned around the days you have.','Reisen zu Burgen und historischen Orten, fertig zum Nachfahren oder geplant für die Tage, die Sie haben.')),planner()))
    page.replaceChildren(hero,make('div','roAll',
      saved.length>0&&make('section','',make('h3','',t('Your routes','Ihre Routen')),make('ul','roSaved',saved.map(row=>make('li','',link('',row.link,icon(Route),make('strong','',nameOf(row,language==='de'?1:0))),named(button('icon',()=>{remove(row);overview()},icon(X)),t('Remove ','Entfernen: ')+nameOf(row,language==='de'?1:0)))))),
      group(t('Castles and palaces','Burgen und Schlösser'),routes.filter(r=>r.kind==='castles')),group(t('On the trail of history','Auf den Spuren der Geschichte'),routes.filter(r=>r.kind==='history'))))
  }

  const dayOf=at=>{let n=0;for(const [d,day] of shown.days.entries()){if(at<=n+day.length)return [d,at-n];n+=day.length}return [shown.days.length-1,shown.days.at(-1).length]}
  function add(p){
    const stops=shown.days.flat()
    if(stops.includes(p))return say(t('This place is on the route already.','Dieser Ort liegt schon auf der Route.'))
    if(stops.length>=mostStops)return say(t(`A route holds up to ${mostStops} stops.`,`Eine Route fasst bis zu ${mostStops} Ziele.`))
    const [d,i]=dayOf(fit(stops,p,shown.from,shown.to)[0])
    told=t(`${p.name[0]} added to day ${d+1}.`,`${p.name[1]} zu Tag ${d+1} hinzugefügt.`)
    change(shown.days.map((day,n)=>n===d?[...day.slice(0,i),p,...day.slice(i)]:day))
  }
  function say(text){told=text;page.querySelector('.roTold').textContent=text}
  /** Moves a stop one place up or down. Past the edge of its day it goes into the next one. */
  function move(d,i,by){
    const days=shown.days.map(day=>[...day]),[p]=days[d].splice(i,1)
    if(i+by>=0&&i+by<=days[d].length)days[d].splice(i+by,0,p)
    else if(by<0)days[d-1].push(p)
    else days[d+1].unshift(p)
    change(days)
    page.querySelector(`[data-word="${CSS.escape(word(p))}"] .roMove button:${by<0?'first-child':'nth-child(2)'}`)?.focus({preventScroll:true})
  }
  function stop(p,number,d,i,leg){
    const three=castle.get(castleId(p)),name=of(p.name),been=three&&visitedCastles().has(three.id),first=!d&&!i,last=d===shown.days.length-1&&i===shown.days[d].length-1
    const to=p.to||p.events[0].to,shape=kinds.find(k=>k[0]===p.kind)[1]
    const face=p.picture?Object.assign(new Image(),{src:locate(p.picture),alt:'',loading:'lazy',decoding:'async'}):icon(shape)
    const row=make('li','',leg&&make('p','roLeg',t(`about ${long(lengthOf([leg]))}`,`etwa ${long(lengthOf([leg]))}`)),make('div','roStop',
      Object.assign(make('b','',number),{style:'background:'+colours[d]}),
      link('roLine',to,make('span','face '+p.kind,face),make('span','what',make('strong','',name),make('small','',p.three&&icon(Box),p.events?t(`${p.events.length} events`,`${p.events.length} Ereignisse`):of(p.note)),p.text&&make('span','roAbout',of(p.text))))))
    const tools=make('div','roTools')
    if(three){
      const b=button('roBeen',()=>{
        try{setVisited(three,!been)}catch{return say(t('Could not save. Check available storage.','Speichern fehlgeschlagen. Speicherplatz prüfen.'))}
        const top=page.scrollTop;render();page.scrollTop=top
        page.querySelector(`[data-word="${CSS.escape(word(p))}"] .roBeen`)?.focus({preventScroll:true})
      },icon(CircleCheckBig),been?t('Visited','Besucht'):t('Been here','War ich schon'))
      b.setAttribute('aria-pressed',String(been))
      tools.append(b)
    }
    tools.append(make('span','roMove',
      Object.assign(named(button('icon',()=>move(d,i,-1),icon(ArrowUp)),t('Earlier: ','Früher: ')+name),{disabled:first}),
      Object.assign(named(button('icon',()=>move(d,i,1),icon(ArrowDown)),t('Later: ','Später: ')+name),{disabled:last}),
      named(button('icon',()=>{told=t(`${name} removed.`,`${name} entfernt.`);change(shown.days.map((day,n)=>n===d?day.filter(q=>q!==p):day))},icon(X)),t('Remove ','Entfernen: ')+name)))
    row.append(tools)
    row.dataset.word=word(p)
    return row
  }
  function day(stops,d,legs,number){
    const start=d?shown.days[d-1].at(-1):shown.from,end=d===shown.days.length-1&&shown.to,maps=mapsLinks([start,...stops,end].filter(Boolean)),before=start?1:0
    return make('section','roDay',make('div','roHead',Object.assign(make('h3','',t('Day ','Tag ')+(d+1)),{style:'--day:'+colours[d]}),legs.length>0&&make('small','',t(`about ${long(lengthOf(legs))} by road`,`etwa ${long(lengthOf(legs))} Fahrt`))),
      make('ol','',stops.map((p,i)=>stop(p,number+i,d,i,legs[i-1+before]))),
      end&&make('p','roLeg end',t(`about ${long(lengthOf([legs.at(-1)]))} to: `,`etwa ${long(lengthOf([legs.at(-1)]))} bis: `)+of(end.name)),
      make('div','roMaps',outside('',maps.apple,icon(Navigation),'Apple '+t('Maps','Karten')),maps.google&&outside('',maps.google,icon(Navigation),'Google Maps')))
  }
  function map(){
    const box=make('div','roMap'),now=shown
    const draw=()=>{box.innerHTML=routePicture(ground,now.days,now.from,now.to,language==='de')}
    if(onStreet&&street)return street.el
    draw()
    if(!ground)loadGround().then(data=>{if(data){ground=data;if(shown===now)draw()}})
    box.onclick=e=>{
      const n=e.target.closest('[data-stop]')?.dataset.stop
      if(n)page.querySelectorAll('.roDay ol>li')[n-1].scrollIntoView({block:'center',behavior:calm()})
    }
    return box
  }
  function large(){
    const stops=shown.days.flat(),lon=stops.map(p=>p.at[0]),lat=stops.map(p=>p.at[1]),middle=[lon,lat].map(v=>(Math.min(...v)+Math.max(...v))/2)
    let id=0
    openMap({title:of(nameOfRoute()),here:!!shown.from?.here,lon:middle[0],lat:middle[1],kilometres:Math.max(2,...stops.map(p=>kilometres(middle,p.at)))*1.1,note:'',
      places:shown.days.flatMap((day,d)=>day.map(p=>({id:id++,kind:p.kind,name:id+' '+of(p.name),note:p.events?'':of(p.note),far:t('Day ','Tag ')+(d+1),lon:p.at[0],lat:p.at[1],links:[{name:of(p.name),note:'',to:p.to||p.events[0].to}]})))})
  }
  async function toStreet(){
    onStreet=!onStreet
    if(onStreet&&!street)try{street=(await import('../streetMap.js')).createStreetMap()}catch(error){console.error(error);onStreet=false;say(t('The map could not be loaded. Try again.','Die Karte konnte nicht geladen werden. Versuchen Sie es noch einmal.'));return}
    if(shown)render()
    page.querySelector('.roStreet')?.focus({preventScroll:true})
  }
  const shareLink=()=>'https://orbiseum.com/'+links.routes+'?'+address()
  async function share(){
    try{
      if(navigator.share)return await navigator.share({title:of(nameOfRoute()),url:shareLink()})
      await navigator.clipboard.writeText(shareLink())
      say(t('Link copied.','Link kopiert.'))
    }catch(error){if(error.name!=='AbortError')say(shareLink())}
  }
  function keep(){
    const to=links.routes+'?'+address(),row=favourite(to)
    try{
      if(row)remove(row)
      else put(FAVOURITES,to,{name:nameOfRoute(),...pictureOf()&&{picture:pictureOf()}})
      told=row?t('Removed from your routes.','Aus Ihren Routen entfernt.'):t('Saved in My collections.','In Meine Sammlungen gespeichert.')
    }catch{told=t('Could not save. Check available storage.','Speichern fehlgeschlagen. Speicherplatz prüfen.')}
    const top=page.scrollTop;render();page.scrollTop=top
    page.querySelector('.roKeep').focus({preventScroll:true})
  }
  const pictureOf=()=>routes.find(r=>r.id===shown.id)?.picture||shown.days.flat().find(p=>p.picture)?.picture.replace('./','')||''
  function detail(){
    const about=routes.find(r=>r.id===shown.id),{days,from,to}=shown,legs=ways(days,from,to),stops=days.flat(),been=visitedCastles(),mine=stops.filter(p=>been.has(castleId(p))).length
    const saved=!!favourite(links.routes+'?'+address()),count=make('select')
    count.append(...Array.from({length:Math.min(mostDays,stops.length)},(_,i)=>new Option(daysText(i+1),i+1,false,i+1===days.length)))
    count.setAttribute('aria-label',t('Spread over','Verteilen auf'))
    count.onchange=()=>{change(split(stops,+count.value,from,to));page.querySelector('.roTune select')?.focus({preventScroll:true})}
    const keeper=button('roKeep',keep,icon(Heart),saved?t('Saved','Gespeichert'):t('Save','Speichern'))
    keeper.setAttribute('aria-pressed',String(saved))
    const title=make('h2','',of(nameOfRoute())),status=make('p','roTold',told),extra=alongside(all,days,from,to)
    title.tabIndex=-1
    status.setAttribute('role','status')
    let number=1
    page.replaceChildren(make('div','roHero small',make('div','',link('roBack',links.routes,icon(ArrowLeft),t('All routes','Alle Routen')),title,about&&make('p','',of(about.text)),
        make('p','roFacts',daysText(days.length)+' · '+stopsText(stops.length)+' · '+t(`about ${long(lengthOf(legs.flat()))} by road`,`etwa ${long(lengthOf(legs.flat()))} Fahrt`)+(mine?' · '+t(`${mine} visited`,`${mine} besucht`):'')),
        make('div','roActions',keeper,button('',share,icon(Share2),t('Share','Teilen')),button('',()=>import('../export.js').then(m=>m.download(gpx(of(nameOfRoute()),days,language==='de'?1:0),'Orbiseum-Route.gpx','application/gpx+xml')),icon(Download),t('GPX file','GPX-Datei'))),
        lost>0&&make('p','',t(`${stopsText(lost)} of this link could not be found.`,`${stopsText(lost)} aus diesem Link wurden nicht gefunden.`)),status)),
      make('div','roBody',make('div','roSide',map(),
          openMap?button('roStreet',large,icon(Chart),t('Open the map','Karte öffnen')):!app&&button('roStreet',toStreet,icon(Chart),onStreet?t('Hide the map','Karte ausblenden'):t('Show on OpenStreetMap','Auf OpenStreetMap zeigen')),
          !app&&!onStreet&&make('p','roNote',t('The map comes from the servers of OpenStreetMap, which then learn your internet address and the area.','Die Karte kommt von den Servern von OpenStreetMap. Sie erfahren dabei Ihre Internetadresse und die Gegend.')),
          make('div','roTune',count,stops.length>3&&button('',()=>{told=t('Put in the shortest order.','In die kürzeste Reihenfolge gebracht.');change(split(shortest(stops,from,to),days.length,from,to))},icon(Shuffle),t('Shortest order','Kürzeste Reihenfolge')),
            stops.length>1&&button('',()=>change(days.toReversed().map(d=>d.toReversed()),{from:to,to:from}),icon(RotateCcw),t('Other way round','Andersherum')))),
        make('div','roMain',days.map((d,i)=>{const part=day(d,i,legs[i],number);number+=d.length;return part}),
          make('section','roMore',make('h3','',t('Add a stop','Ziel hinzufügen')),finder(t('Add a place','Ort hinzufügen'),t('Type a place','Einen Ort eingeben'),'',p=>p&&add(p)),
            extra.length>0&&make('h4','',t('Close to your way','Nah an Ihrem Weg')),extra.length>0&&make('ul','',extra.map(({place:p,km})=>make('li','',named(button('',()=>add(p),icon(Plus),make('strong','',of(p.name)),make('small','',km<1?t('on the way','am Weg'):t('detour about ','Umweg etwa ')+long(km))),t('Add ','Hinzufügen: ')+of(p.name)))))),
          make('p','roNote',t('Distances are estimated from the straight line, without rivers, ferries and mountains. The maps app finds the real way; it receives the stops of the day when you open it. Look up opening hours before you go: some castles are homes and can only be seen from outside.','Entfernungen sind aus der Luftlinie geschätzt, ohne Flüsse, Fähren und Berge. Den wirklichen Weg findet die Karten-App; sie erhält die Ziele des Tages, wenn Sie sie öffnen. Sehen Sie vor der Fahrt nach den Öffnungszeiten: Manche Burgen sind bewohnt und nur von außen zu sehen.')))))
    if(onStreet&&street)street.trip(days,[from,to].filter(Boolean),colours,p=>make('div','nearCard',make('strong','',of(p.name)),link('',p.to||p.events[0].to,t('Open','Öffnen'))))
  }
  function render(){
    heading.textContent=t('Travel routes','Reiserouten')
    el.setAttribute('aria-label',heading.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    shown?detail():overview()
  }
  onLanguage(()=>{if(!busy)render()})
  // The heart in the header saves the same route.
  addEventListener('collection-change',()=>{
    const keeper=page.querySelector('.roKeep'),on=keeper&&!!favourite(links.routes+'?'+address())
    if(!keeper)return
    keeper.setAttribute('aria-pressed',String(on))
    keeper.lastChild.textContent=on?t('Saved','Gespeichert'):t('Save','Speichern')
  })
  return Object.assign(el,{
    async start(address){
      const asked=new URLSearchParams(address.split('?')[1]||''),mine=++turn,start=takeStart()
      el.showModal()
      lost=0
      trouble=''
      if(start){
        wish.from=here(start.at)
        // A typed place is one of the list. Only the person's own position stays out of every address.
        if(start.label)wish.from=all.find(p=>p.at===start.at)||{at:start.at,name:start.label,kind:'event'}
      }
      const about=routes.find(r=>r.id===asked.get('id'))
      if(!about&&!asked.get('stops')){open(null);if(start)page.querySelector('.roPlan').scrollIntoView({block:'center'});return}
      page.setAttribute('aria-busy','true')
      if(!all.length)page.replaceChildren(make('p','roWait',t('Loading the route …','Route wird geladen …')))
      try{
        await ready()
        if(mine!==turn)return
        const read=readDays(about?writeDays(about.days,w=>w):asked.get('stops'),place)
        lost=read.lost
        open(read.days.length?{id:about?.id,days:read.days,from:asked.get('from')&&place(asked.get('from')),to:asked.get('to')&&place(asked.get('to'))}:null)
      }catch(error){
        if(mine!==turn)return
        console.error(error)
        page.replaceChildren(make('div','roWait',make('p','',t('The route could not be loaded.','Die Route konnte nicht geladen werden.')),button('primary',()=>el.start(address),t('Try again','Noch einmal versuchen'))))
      }finally{if(mine===turn)page.removeAttribute('aria-busy')}
    },
    place(){
      const was={shown,top:page.scrollTop,lost}
      return ()=>{
        turn++
        ;({shown,lost}=was)
        told=''
        el.showModal()
        render();tell()
        page.scrollTop=was.top
      }
    }
  })
}
