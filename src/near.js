import {createElement,ArrowLeft,Box,Castle,History,LocateFixed,Map as Chart,Navigation,Pickaxe,Search,Swords} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {app} from './app.js'
import {mapPicture,openMap} from './appleMap.js'
import {around,castlePlaces,eventPlaces,onMap,placesNamed,reachFor,reaches,sitePlaces} from './nearData.js'
import {onScheme,shade} from './scheme.js'
import {records} from './records.js'
import {read} from './vectorMap.js'
import {canLocate,openSettings,whereabouts} from './whereabouts.js'
import {locate} from './files.js'
import './near.css'

// History around the person, or around a place they type: a dial with north above, and the list with the nearest first.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const kinds={castle:[Castle,['Castles','Burgen']],battle:[Swords,['Battles','Schlachten']],site:[Pickaxe,['Sites','Stätten']],event:[History,['Other events','Weitere Ereignisse']]}
const winds=[['N','N'],['NE','NO'],['E','O'],['SE','SO'],['S','S'],['SW','SW'],['W','W'],['NW','NW']]
const mile=/-(US|GB)$/.test(globalThis.navigator?.language)?1.609344:0,unit=mile?'mi':'km',circles=mile?[3,6,15,30,60].map(n=>n*mile):reaches
const long=km=>{const n=mile?km/mile:km;return n.toLocaleString(language,{maximumFractionDigits:n<10?1:0})+' '+unit}
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
let places
const load=()=>places??=Promise.all([read('castles/map'),read('megaliths/map'),read('megaliths/sites'),records()])
  .then(([castles,best,list,events])=>[...castlePlaces(castles),...sitePlaces(best,list),...eventPlaces(events)]).catch(error=>{places=null;throw error})

export function createNear(leave){
  const el=make('dialog')
  // The globe has a button with the id near.
  el.id='nearYou'
  const back=button('icon',()=>leave(),createElement(ArrowLeft)),title=make('h1'),header=make('header','',back,title,make('div','spacer')),page=make('div','nearPage')
  back.dataset.back=''
  page.tabIndex=-1
  el.append(header,page)
  document.body.append(el)
  musicButton(header)
  languageButton(header)
  // spot: the middle, with its name if it was typed.
  let all=[],found=[],spot=null,reach=0,only='',shown=40,state='',turn=0
  // The picture of Apple Maps behind the dial, and for which circle it was drawn.
  let chart='',charted=''
  // OpenStreetMap in place of the dial, on the website: the map once it is loaded, and whether it shows.
  let street,onStreet=false,streetFailed=false

  const typed=Object.assign(make('input'),{type:'search',autocomplete:'off',enterKeyHint:'search'}),picks=make('ul','nearPicks'),say=make('p','nearSay'),result=make('div','nearResult')
  say.setAttribute('role','status')
  const finder=make('form','nearFind',createElement(Search),typed)
  const ask=button('primary nearAsk',()=>here())
  const lead=make('p'),name=make('h2'),settings=button('nearSettings',()=>openSettings())
  page.append(make('div','nearHero',make('div','',name,lead,make('div','nearTools',canLocate&&ask,make('div','nearBox',finder,picks)),say,settings)),result)

  function choose(at,label){
    spot={at,label}
    found=around(all,at,circles.at(-1))
    reach=reachFor(found,circles)
    only='';shown=40;state=''
    render()
    // On a phone the button and the field fill most of the page.
    if(innerWidth<=820)result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
  }
  async function ready(){
    if(all.length)return
    all=await load()
  }
  async function here(){
    const now=++turn
    state='wait'
    words()
    try{
      const [at]=await Promise.all([whereabouts(),ready()])
      if(now===turn)choose(at)
    }catch(error){
      if(now!==turn)return
      if(!error.reason)console.error(error)
      state=error.reason||'files'
      words()
    }
  }
  function suggest(){
    picks.replaceChildren(...placesNamed(all,typed.value).map(p=>make('li','',button('',()=>{
      turn++
      typed.value=of(p.name)
      picks.replaceChildren()
      choose(p.at,p.name)
    },make('strong','',of(p.name)),make('small','',p.events?count(p.events.length):of(p.note))))))
    if(typed.value.trim().length>1&&all.length&&!picks.childElementCount)picks.append(make('li','none',t('No place of this name here. Try a larger town nearby.','Kein Ort dieses Namens. Versuchen Sie eine größere Stadt in der Nähe.')))
  }
  const count=n=>n===1?t('1 event','1 Ereignis'):t(n+' events',n+' Ereignisse')
  typed.oninput=()=>ready().then(suggest,error=>{console.error(error);state='files';words()})
  finder.onsubmit=e=>{e.preventDefault();picks.querySelector('button')?.click();typed.blur()}

  function words(){
    title.textContent=name.textContent=t('History near you','Geschichte in Ihrer Nähe')
    el.setAttribute('aria-label',title.textContent)
    back.title=t('Back','Zurück')
    back.setAttribute('aria-label',back.title)
    lead.textContent=t('Castles, battlefields, old stones and everything else that happened around the place where you stand.','Burgen, Schlachtfelder, alte Steine und was sonst dort geschah, wo Sie gerade stehen.')
    ask.disabled=state==='wait'
    ask.replaceChildren(createElement(LocateFixed),state==='wait'?t('Finding you …','Standort wird gesucht …'):spot&&!spot.label?t('Update my location','Standort aktualisieren'):t('Use my location','Meinen Standort verwenden'))
    typed.placeholder=canLocate?t('or type a place','oder einen Ort eingeben'):t('Type a place','Einen Ort eingeben')
    typed.setAttribute('aria-label',t('Place','Ort'))
    say.textContent={denied:t('Orbiseum may not see your location. Allow it in the settings, or type a place.','Orbiseum darf Ihren Standort nicht sehen. Erlauben Sie es in den Einstellungen oder geben Sie einen Ort ein.'),
      missing:t('Your location could not be found. Try again outdoors, or type a place.','Ihr Standort wurde nicht gefunden. Versuchen Sie es im Freien noch einmal oder geben Sie einen Ort ein.'),
      files:t('The places could not be loaded. Try again.','Die Orte konnten nicht geladen werden. Versuchen Sie es noch einmal.')}[state]
      ||(mapPicture?t('Your location is not stored. Apple Maps draws the map of the area.','Ihr Standort wird nicht gespeichert. Apple Karten zeichnet die Karte der Gegend.'):onStreet&&spot&&!spot.label?t('Your location is not stored. OpenStreetMap learns the area of the map.','Ihr Standort wird nicht gespeichert. OpenStreetMap erfährt, welche Gegend die Karte zeigt.'):canLocate?t('Your location stays on this device.','Ihr Standort bleibt auf diesem Gerät.'):'')
    say.classList.toggle('wrong',!!state&&state!=='wait')
    settings.hidden=!openSettings||state!=='denied'
    settings.textContent=t('Open the settings','Einstellungen öffnen')
  }
  // The dial reaches a little beyond its circle, and so does the map.
  const rim=1.12
  async function draw(){
    const dark=shade(false,true),key=[spot.at,reach,dark].join()
    if(key===charted)return
    charted=key
    chart=''
    const picture=await mapPicture(spot.at,reach*rim,dark)
    if(key!==charted)return
    // Asked again next time, when there may be a connection.
    if(!picture){charted='';return}
    chart=picture
    result.querySelector('.nearDial')?.replaceWith(dial(shownPlaces()))
  }
  const shownPlaces=()=>found.filter(p=>p.far<=reach&&(!only||p.kind===only))
  const most=300
  function enlarge(list){
    openMap({title:spot.label?of(spot.label):t('Around you','Rund um Sie'),here:!spot.label,lon:spot.at[0],lat:spot.at[1],kilometres:reach,
      note:list.length>most?t(`The nearest ${most} of ${list.length.toLocaleString(language)} places`,`Die nächsten ${most} von ${list.length.toLocaleString(language)} Orten`):'',
      places:list.slice(0,most).map((p,id)=>({id,kind:p.kind,name:of(p.name),note:noteOf(p),far:long(p.far)+' · '+of(winds[Math.round(p.turn/45)%8]),lon:p.at[0],lat:p.at[1],
        links:p.events?p.events.map(e=>({name:of(e.name),note:of(e.when),to:e.to})):[{name:of(p.name),note:'',to:p.to}]}))})
  }
  async function toStreet(){
    onStreet=!onStreet
    streetFailed=false
    if(onStreet&&!street)try{street=(await import('./streetMap.js')).createStreetMap()}catch(error){console.error(error);onStreet=false;streetFailed=true}
    render()
    result.querySelector('.nearChart')?.focus({preventScroll:true})
  }
  // The card of a place on the map.
  const card=p=>make('div','nearCard',make('strong','',of(p.name)),make('small','',long(p.far)+' · '+noteOf(p)),
    p.events&&p.events.length>1?make('ul','',p.events.map(e=>make('li','',Object.assign(make('a','',of(e.when)+' · '+of(e.name)),{href:e.to})))):Object.assign(make('a','',t('Open','Öffnen')),{href:p.to||p.events[0].to}))
  const noteOf=p=>p.events?p.events.length===1?of(p.events[0].when)+' · '+of(p.events[0].name):count(p.events.length):of(p.note)
  // North is above. Every place within the circle is a dot, and a tap leads to its line in the list.
  function dial(list){
    const ring=r=>`<circle r="${r}"/>`,dots=list.map((p,i)=>{
      const r=p.far/reach*100,a=p.turn*Math.PI/180
      const [x,y]=chart?onMap(spot.at,p.at).map(n=>n/reach*100):[r*Math.sin(a),-r*Math.cos(a)]
      return {x,y,p,i}
    })
    const box=make('div',chart?'nearDial charted':'nearDial')
    box.innerHTML=`<svg viewBox="-112 -112 224 224" aria-hidden="true">${chart&&`<image x="-112" y="-112" width="224" height="224" href="${chart}"/>`}<g class="rings">${ring(100)+ring(50)}<path d="M0-100V100M-100 0H100"/></g>
      ${dots.toReversed().map(({x,y,p})=>`<circle class="${p.kind}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.three?3.4:2.3}"/>`).join('')}
      <circle class="you" r="4"/><g class="marks"><text y="-103">N</text><text x="3" y="-52" class="far">${long(reach/2)}</text><text x="3" y="-91" class="far">${long(reach)}</text></g></svg>`
    box.onclick=e=>{
      const svg=box.firstChild,{x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
      const near=dots.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a,{x:1e3,y:1e3})
      if(Math.hypot(near.x-x,near.y-y)>12){if(chart)enlarge(list);return}
      if(near.i>=shown){shown=near.i+10;render()}
      const row=result.querySelectorAll('.nearList>li')[near.i]
      row.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
      row.classList.remove('found')
      void row.offsetWidth
      row.classList.add('found')
    }
    return box
  }
  function row(p){
    const wind=of(winds[Math.round(p.turn/45)%8]),label=of(p.name)
    const face=p.picture?Object.assign(new Image(),{src:locate(p.picture),alt:'',loading:'lazy'}):createElement(kinds[p.kind][0])
    const note=make('small','',p.three&&createElement(Box),noteOf(p))
    const body=[make('span','face '+p.kind,face),make('span','what',make('strong','',label),note,p.kind==='castle'&&make('span','about',of(p.text))),make('span','far',long(p.far),make('small','',wind))]
    const way=Object.assign(make('a','way',createElement(Navigation)),{href:`https://maps.apple.com/?daddr=${p.at[1]},${p.at[0]}&q=${encodeURIComponent(label)}`,target:'_blank',rel:'noopener',title:t('Directions','Route')})
    way.setAttribute('aria-label',t('Directions to ','Route nach ')+label)
    if(!p.events||p.events.length===1)return make('li','',Object.assign(make('a','line',...body),{href:p.to||p.events[0].to}),way)
    const more=make('details','',make('summary','line',...body),make('ul','',p.events.map(e=>make('li','',Object.assign(make('a','',make('small','',of(e.when)),of(e.name)),{href:e.to})))))
    return make('li','',more,way)
  }
  function render(){
    words()
    result.hidden=!spot
    if(!spot)return
    if(mapPicture)draw()
    const inside=found.filter(p=>p.far<=reach),list=shownPlaces()
    const pick=(id,label,n)=>{
      const b=button('',()=>{only=id;shown=40;render();result.querySelector(`.nearKinds [data-id="${id}"]`).focus()},label,make('span','',n.toLocaleString(language)))
      b.dataset.id=id
      b.setAttribute('aria-pressed',only===id)
      if(id)b.classList.add(id)
      return b
    }
    const wide=make('select')
    wide.append(...circles.map(r=>new Option(t('Within ','Im Umkreis von ')+long(r),r,false,r===reach)))
    wide.setAttribute('aria-label',t('Distance','Entfernung'))
    wide.onchange=()=>{reach=+wide.value;shown=40;render();result.querySelector('select').focus()}
    const filters=make('div','nearKinds',pick('',t('All','Alle'),inside.length),Object.entries(kinds).map(([id,[,label]])=>pick(id,of(label),inside.filter(p=>p.kind===id).length)))
    filters.setAttribute('role','group')
    filters.setAttribute('aria-label',t('Kinds of places','Arten von Orten'))
    result.replaceChildren(make('div','nearSide',make('h3','',spot.label?t('Around ','Rund um ')+of(spot.label):t('Around you','Rund um Sie')),onStreet&&street?street.el:dial(list),
      openMap?button('nearChart',()=>enlarge(list),createElement(Chart),t('Open the map','Karte öffnen')):!app&&button('nearChart',toStreet,createElement(Chart),onStreet?t('Hide the map','Karte ausblenden'):t('Show on OpenStreetMap','Auf OpenStreetMap zeigen')),
      !app&&!onStreet&&make('p','nearSource',streetFailed?t('The map could not be loaded. Try again.','Die Karte konnte nicht geladen werden. Versuchen Sie es noch einmal.'):t('The map comes from the servers of OpenStreetMap, which then learn your internet address and the area.','Die Karte kommt von den Servern von OpenStreetMap. Sie erfahren dabei Ihre Internetadresse und die Gegend.')),wide),
      make('div','nearMain',filters,list.length?make('ul','nearList',list.slice(0,shown).map(row)):make('p','nearNone',t('Nothing in this circle yet. Choose a wider one or another kind.','In diesem Umkreis ist noch nichts verzeichnet. Wählen Sie einen größeren oder eine andere Art.')),
        list.length>shown&&button('nearMore',()=>{shown+=60;render()},t('Show more','Mehr anzeigen')),
        make('p','nearNote',t('Distances run in a straight line. Events often stand in the middle of their town. Megaliths: © OpenStreetMap contributors, Wikidata, National Monuments Service, Historic England.','Entfernungen gelten für die Luftlinie. Ereignisse stehen oft in der Mitte ihres Ortes. Megalithen: © OpenStreetMap-Mitwirkende, Wikidata, National Monuments Service, Historic England.'))))
    result.classList.toggle('street',!!(onStreet&&street))
    if(onStreet&&street){
      const style=getComputedStyle(el)
      street.show(spot.at,reach,list,p=>style.getPropertyValue('--dot-'+p.kind),card)
    }
  }
  onLanguage(render)
  if(mapPicture)onScheme(()=>spot&&el.open&&draw())
  return Object.assign(el,{
    start(){
      el.showModal()
      ready().catch(error=>{console.error(error);state='files';words()})
    },
    // The way back from a castle or battle leads to the same line of the list.
    place(){
      const was={spot,reach,only,shown,top:page.scrollTop}
      return ()=>{
        ({spot,reach,only,shown}=was)
        if(spot)found=around(all,spot.at,circles.at(-1))
        el.showModal()
        render()
        page.scrollTop=was.top
      }
    }
  })
}
