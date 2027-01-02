import {modelSound} from './modelSound.js'
import {createElement,ArrowLeft,ArrowUpRight,Building2,Focus,Globe,Landmark,LayoutGrid,Map as MapIcon,Maximize,Minimize,Minus,Moon,Plus,Route,Scissors,Sun,Sunrise,Sunset,Tag,X,Pause,Hammer,MapPin,BadgeCheck,CircleCheckBig,Footprints} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {sureMark} from './certainty.js'
import {musicButton} from './musicSwitch.js'
import {links,openLink} from './links.js'
import {routesWith} from './routes/index.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {growInto} from './grow.js'
import {photoStage} from './photoStage.js'
import {setVisited,visited,visitedCastles} from './keep.js'
import {fetch,locate} from './files.js'
import {fillScreen} from './fullScreen.js'
import {alpine,beyond} from './castles/beyond.js'
import {castles3d,planned} from './castles/index.js'
import {hallOf,halls,parts,placeOf} from './castles/halls.js'
import {exhibit,hall,hallPlan,museumNav} from './museum.js'
import {walks} from './walks/index.js'
import {spanText} from './routeCard.js'
import {century,grouped,tileWall} from './tileWall.js'
import {times as hours} from './daylight.js'
import './shipRegister.css'
import './castles.css'

const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const label=(b,text)=>{b.title=text;b.setAttribute('aria-label',text);return b}
const icon=createElement
const plain=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae')
const suns={morning:Sunrise,day:Sun,evening:Sunset,night:Moon}
const orders={hall:['In halls','In Sälen'],place:['By country','Nach Land'],year:['By year','Nach Jahr'],name:['By name','Nach Namen'],seen:['Visited by me','Von mir besucht']}

// The four that stand at the entrance.
const faces=['krak','neuschwanstein','alhambra','chambord']

const dated=year=>year<0?-year+t(' BCE',' v. Chr.'):String(year)
/** The museum of castles: halls with a table model of each, the same as a gallery by country, year or name, and one castle on the stage, its building stages, sights and cuts, and its story beside it. */
export function createCastles(leave){
  const el=make('dialog')
  el.id='castles'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="shipTools"><input type="search"><select></select><span role="status"></span><div class="shipPeriods" role="group"></div></div>
    <div class="shipWall" tabindex="-1"><div class="castleHalls"></div><p class="shipLead"></p><div class="shipTiles"></div><button class="shipMore"></button></div>
    <section class="castleStage"><div class="castleView"></div><div class="castleNames"></div><p class="castleWait" role="status"></p>
      <div class="castleSwitches" role="group"></div><div class="castleZoom"></div><div class="castleLight" role="group" hidden></div>
      <div class="castleCuts" hidden></div><div class="castleTold" hidden></div><div class="castleTimes" role="group"></div></section>
    <article class="castlePage" tabindex="-1"></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),view=q('.castleView'),names=q('.castleNames'),wait=q('.castleWait'),lights=q('.castleLight'),switches=q('.castleSwitches'),cuts=q('.castleCuts'),told=q('.castleTold'),times=q('.castleTimes'),page=q('.castlePage')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  q('[data-back]').onclick=()=>leave()
  let nav=museumNav('castles')
  const wallEl=q('.shipWall'),rooms=q('.castleHalls'),plan=hallPlan(wallEl,()=>t('Halls','Säle'))
  header.after(nav);q('.shipTools').after(plan.el)
  const search=q('[type=search]'),order=q('select'),chips=q('.shipPeriods'),lands=grouped(castles3d,c=>c.place[0]).sort((a,b)=>b[1].length-a[1].length).map(([,all])=>all[0].place)
  const wall=tileWall({host:q('.shipTiles'),root:q('.shipWall'),more:q('.shipMore'),tile:c=>tick(button('shipTile',()=>{leaving();show(c)},Object.assign(new Image(480,320),{src:c.picture,alt:'',decoding:'async',loading:'lazy'}),make('strong','',of(c.name)),make('small','',[of(c.place),spanText(c.years)].join(' · ')),make('small','',of(c.about))),c)})
  let land=''
  let onMap,past=[],entry=null,castle=null,stage=null,year=0,cut=null,named=false,asked=0,labels=[],light='day'

  const whole=()=>el.classList.contains('immersive')
  function fullscreen(on){
    if(on===whole())return
    el.classList.toggle('immersive',on)
    drawSwitches()
    fillScreen(q('.castleStage'),on,whole)
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&whole()){el.classList.remove('immersive');drawSwitches()}})
  el.addEventListener('cancel',e=>{if(whole()){e.preventDefault();fullscreen(false)}})

  /** A castle on its table. One whose table is not drawn yet hangs its view there instead. */
  const table=(c,loading='lazy')=>{const img=Object.assign(new Image(640,600),{alt:'',decoding:'async',loading});img.onerror=()=>{img.onerror=null;img.className+=' flat';img.src=c.picture};img.src=c.table;return img}
  // Castles the person has been to carry a tick, wherever they stand.
  let been=visitedCastles()
  const tick=(el,c)=>{if(been.has(c.id))el.append(label(make('span','castleBeen',icon(BadgeCheck)),t('Visited','Besucht')));return el}
  /** The halls with the castles found. The entrance and the hall of the parts stand there only as long as nothing is searched. */
  function drawHalls(found,all){
    const shown=halls.map(own=>({own,items:own.castles.filter(c=>found.includes(c))})).filter(h=>h.items.length).map(({own,items})=>({id:own.id,number:own.number,title:of(own.title),wall:own.wall,
      el:hall({number:own.number,title:of(own.title),dates:of(own.dates),text:of(own.text),wall:own.wall,standing:items.map(c=>tick(exhibit({thing:table(c),label:[of(c.name),[of(c.place),spanText(c.years)].join(' · ')],open:()=>{leaving();show(c)}}),c))})}))
    if(all){
      const title=t('The parts of a castle','Die Teile einer Burg'),wall='#75664b'
      shown.unshift({id:'parts',number:1,title,wall,el:hall({number:1,title,text:t('What each wall, tower and ditch was for. Choose a part to stand before it in the model of its castle.','Wozu jede Mauer, jeder Turm und jeder Graben diente. Wählen Sie ein Teil aus, um im Modell der Burg davor zu stehen.'),wall,
        hanging:parts.map(p=>exhibit({thing:Object.assign(new Image(900,760),{src:p.picture,alt:'',decoding:'async',loading:'lazy'}),label:[of(p.name),of(p.text),of(p.castle.name)],open:()=>{leaving();visitPart(p)}}))})})
    }
    const door=all&&make('section','castleDoor',make('div','',make('h2','',t('Museum of castles and palaces','Museum der Burgen und Schlösser')),
      make('p','',t(`${castles3d.length} castles and palaces as models on the table, rebuilt from surveys and measured plans, with walls, roofs, gardens and the land around them. Each opens in 3D.`,`${castles3d.length} Burgen und Schlösser als Modelle auf dem Tisch, nachgebaut nach Vermessungen und Plänen, mit Mauern, Dächern, Gärten und dem Land ringsum. Jedes öffnet sich in 3D.`))),
      make('div','castleRow',faces.map(id=>castles3d.find(c=>c.id===id)).map(c=>button('',()=>{leaving();show(c)},table(c,'eager'),make('span','',of(c.name))))))
    for(const h of shown)h.el.dataset.hall=h.id
    rooms.replaceChildren(...[door,...shown.map(h=>h.el)].filter(Boolean))
    plan.draw(shown)
  }
  /** The place in a castle that shows one of its parts, with what it was for. */
  async function visitPart(part){
    await show(part.castle)
    if(entry!==part.castle||!stage)return
    const place=placeOf(castle,part)
    if(place.cut){shown();setCut(place.cut)}else visit(place)
    tellPart(part)
  }
  /** The museum: all castles in halls, or as tiles by country, year or name. */
  function filter(){
    // The halls stand in for the countries.
    const inHalls=order.value==='hall',mine=order.value==='seen'
    been=visitedCastles()
    chips.hidden=inHalls||mine
    if(inHalls||mine)land=''
    const terms=plain(search.value.trim()).split(/\s+/),found=castles3d.filter(c=>(order.value!=='seen'||been.has(c.id))&&(!land||c.place[0]===land)&&terms.every(w=>plain([...c.name,...c.place,...c.about,...c.years].join(' ')).includes(w)))
    wallEl.classList.toggle('inHalls',inHalls)
    plan.el.hidden=!inHalls
    if(inHalls){wall.list([]);drawHalls(found,!search.value.trim())}
    else{rooms.replaceChildren();if(order.value==='place'||mine)wall.groups(grouped(found,c=>c.place[0],lands.map(l=>l[0])).map(([,items])=>({title:of(items[0].place),items})))
    else wall.list(order.value==='name'?found.toSorted((a,b)=>of(a.name).localeCompare(of(b.name),language)):found.toSorted((a,b)=>a.years[0]-b.years[0]),order.value==='year'?c=>century(c.years[0]):null)}
    if(!found.length)(inHalls?rooms:q('.shipTiles')).append(make('p','nothing',mine&&!been.size?t('No castle marked yet. Open one and choose “I have been here”.','Noch keine Burg markiert. Öffnen Sie eine und wählen Sie „Hier war ich schon“.'):t('No castle matches. Try another word.','Keine Burg passt dazu. Versuchen Sie es mit einem anderen Wort.')))
    q('[role=status]').textContent=mine?t(`${found.length} of ${castles3d.length} visited`,`${found.length} von ${castles3d.length} besucht`):found.length===1?t('1 castle','1 Burg'):t(`${found.length} castles`,`${found.length} Burgen`)
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.land===land))
  }
  function drawWall(){
    search.placeholder=t('Castle or country','Burg oder Land');search.setAttribute('aria-label',t('Search the castles','Burgen durchsuchen'))
    const chosen=order.value||'hall'
    order.setAttribute('aria-label',t('Order','Sortierung'));order.replaceChildren(...Object.entries(orders).map(([id,name])=>new Option(of(name),id)));order.value=chosen
    chips.setAttribute('aria-label',t('Country','Land'))
    chips.replaceChildren(...[['','All','Alle'],...lands.map(l=>[l[0],...l])].map(([id,...name])=>{const b=button('',()=>{land=id;filter()},of(name));b.dataset.land=id;return b}))
    q('.shipLead').textContent=t('Castles and palaces, rebuilt from official surveys and measured plans, with walls, roofs, gardens and the land around them. Choose one to walk around it. Heidelberg, Krak, Bodiam and Conwy can also be seen in their building stages, the last three cut open too.','Burgen und Schlösser, nachgebaut nach amtlichen Vermessungen und Plänen, mit Mauern, Dächern, Gärten und dem Land ringsum. Wählen Sie eines, um es zu umrunden. Heidelberg, Krak, Bodiam und Conwy lassen sich auch in ihren Bauphasen ansehen, die letzten drei auch aufgeschnitten.')
    q('.shipMore').textContent=t('Show more castles','Weitere Burgen zeigen')
    filter()
  }
  search.oninput=order.onchange=filter
  function gallery(at){
    asked++;clear();entry=castle=cut=null;el.classList.remove('one')
    if(at){search.value=land='';order.value='hall'}
    drawWall();el.dispatchEvent(new CustomEvent('castlechange',{detail:''}))
    if(at)rooms.querySelector(`[data-hall="${at}"]`)?.scrollIntoView()
  }

  const tell=()=>el.dispatchEvent(new CustomEvent('castlechange',{detail:`castle=${entry.id}${castle&&year!==castle.usual?'&year='+year:''}`}))
  const stageNow=()=>castle.stages.find(s=>s[0]===year)||castle.stages[0]
  function drawSwitches(){
    const one=(sign,name,on,run)=>{const b=label(button('',run,icon(sign),make('span','',name)),name);if(on!==null)b.setAttribute('aria-pressed',String(on));return b}
    switches.replaceChildren(
      ...castle.cuts.length?[one(Scissors,t('Cut open','Aufschneiden'),!!cut,()=>setCut(cut?null:castle.cuts[0]))]:[],
      one(Tag,t('Names','Namen'),named,()=>{named=!named;drawSwitches();drawNames()}),
      one(whole()?Minimize:Maximize,whole()?t('Exit full screen','Vollbild beenden'):t('Full screen','Vollbild'),null,()=>fullscreen(!whole())))
    switches.lastChild.classList.add('castleFull')
  }
  /** Morning, day, evening or night. It stays from castle to castle. */
  function setLight(id){light=id;stage?.setTime(id);drawLights()}
  function drawLights(){
    names.classList.toggle('daylight',light==='day'||light==='morning')
    lights.hidden=!stage
    lights.setAttribute('aria-label',t('Time of day','Tageszeit'))
    lights.replaceChildren(...Object.entries(suns).map(([id,sign])=>{const b=label(button('',()=>setLight(id),icon(sign)),of(hours[id].name));b.setAttribute('aria-pressed',String(id===light));return b}))
  }
  function setCut(next,move=true){
    // A cut may belong to a year of its own.
    if(move&&next?.[4]!==undefined&&next[4]!==year){halt();setYear(next[4])}
    cut=next
    stage?.setCut(cut&&[cut[1],cut[2]]);stage?.select(null);told.hidden=true
    if(move&&stage)stage.look(cut?cut[3]:castle.home)
    drawSwitches();drawCuts()
    if(castle.rooms)drawNames()
  }
  function drawCuts(){
    cuts.hidden=!cut
    if(!cut)return
    const reach=castle.reach||150,range=Object.assign(make('input'),{type:'range',min:-reach*.8,max:reach*.8,step:.5,value:cut[2]})
    range.setAttribute('aria-label',t('Place of the cut','Lage des Schnitts'))
    range.oninput=()=>{cut=[...cut.slice(0,2),+range.value,...cut.slice(3)];stage?.setCut([cut[1],cut[2]])}
    cuts.replaceChildren(...castle.cuts.map(c=>{const b=button('',()=>setCut(c),of(c[0]));b.setAttribute('aria-pressed',String(c[0]===cut[0]));return b}),range)
  }
  /** Lets the castle rise stage by stage, from the first one again if the last is shown. */
  let rising=0
  const halt=()=>{clearTimeout(rising);rising=0}
  function rebuild(){
    if(rising){halt();drawTimes();return}
    const all=castle.stages.map(s=>s[0]),next=()=>{const i=all.indexOf(year)+1;rising=0;if(i<all.length-1)rising=setTimeout(next,4000);setYear(all[i])}
    if(year!==all.at(-1)){next();return}
    leaving();rising=setTimeout(next,4000);setYear(all[0])
  }
  function drawTimes(){
    times.hidden=castle.stages.length<2
    times.setAttribute('aria-label',t('Building stages','Bauphasen'))
    const held=times.contains(document.activeElement)&&document.activeElement.matches('.castleRise'),rise=button('castleRise',rebuild,icon(rising?Pause:Hammer),make('span','',rising?t('Pause','Anhalten'):t('Rebuild','Aufbauen')))
    rise.title=rising?t('Pause','Anhalten'):t('Show how the castle was built, stage by stage','Zeigen, wie die Burg entstand, Phase für Phase')
    times.replaceChildren(rise,...castle.stages.map(([y,name,,when])=>{const b=button('',()=>{halt();leaving();setYear(y)},make('b','',when?of(when):dated(y)),make('span','',of(name)));b.setAttribute('aria-pressed',String(y===year));return b}))
    if(held)rise.focus({preventScroll:true})
    const on=times.querySelector('[aria-pressed=true]')
    if(on&&times.scrollWidth>times.clientWidth)times.scrollLeft=on.offsetLeft-(times.clientWidth-on.offsetWidth)/2
  }
  function setYear(y){
    year=y
    stage?.setYear(y);told.hidden=true
    const now=page.querySelector('.castleNow')
    if(now)now.replaceWith(phase())
    drawTimes();drawNames();tell()
  }
  /** Names over the parts of the castle. The nearest win where two would touch. */
  function drawNames(){
    labels=(named||cut&&castle.rooms)&&stage?stage.names().map(({item,at})=>({at,b:button('',()=>{stage.select(item);tellPart(item)},of(item.name))})):[]
    names.replaceChildren(...labels.map(l=>l.b))
    for(const l of labels){l.w=l.b.offsetWidth;l.h=l.b.offsetHeight}
    placeNames()
  }
  function placeNames(){
    if(!labels.length)return
    const w=view.clientWidth,h=view.clientHeight,taken=[]
    for(const l of labels){l.spot=stage.place(l.at)}
    for(const l of [...labels].sort((a,b)=>(a.spot?.[2]??1e9)-(b.spot?.[2]??1e9))){
      const s=l.spot,box=s&&[s[0]-l.w/2-3,s[1]-l.h-2,s[0]+l.w/2+3,s[1]+2],fits=box&&box[0]>0&&box[2]<w&&box[1]>52&&box[3]<h-70&&!taken.some(q=>box[0]<q[2]&&box[2]>q[0]&&box[1]<q[3]&&box[3]>q[1])
      l.b.style.visibility=fits?'':'hidden'
      if(fits){taken.push(box);l.b.style.transform=`translate(${s[0]-l.w/2}px,${s[1]-l.h}px)`}
    }
  }
  function tellPart(item){
    told.hidden=!item
    if(!item)return
    const other=castles3d.find(c=>c!==entry&&(c===item.castle||c.id===item.castle))
    told.replaceChildren(label(button('castleShut',()=>{stage.select(null);told.hidden=true},icon(X)),t('Close','Schließen')),make('strong','',of(item.name)),item.text&&make('p','',of(item.text)),...other?[make('div','castleActions',button('',()=>{leaving();show(other)},t(`Open ${other.name[0]}`,`${other.name[1]} öffnen`)))]:[])
  }

  const outward=([text,href])=>Object.assign(make('a','',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
  /** Marks the castle as one the person has been to. */
  function beenHere(){
    const on=visited(entry.id),b=button('castleVisited',()=>{
      try{setVisited(entry,!visited(entry.id))}catch{b.lastChild.textContent=t('Could not save. Check available storage.','Speichern fehlgeschlagen. Speicherplatz prüfen.');return}
      const next=beenHere();b.parentElement.replaceWith(next);next.firstChild.focus({preventScroll:true})
    },icon(CircleCheckBig),make('span','',on?t('Visited','Besucht'):t('I have been here','Hier war ich schon')))
    b.setAttribute('aria-pressed',String(on))
    return make('div','castleWas',b,on&&Object.assign(make('a','',t('Stamp in my passport','Stempel in meinem Pass')),{href:links.passport}))
  }
  function phase(){
    const [y,name,text,when]=stageNow()
    return make('div','castleNow',make('small','',when?of(when):dated(y)),make('strong','',of(name)),make('p','',of(text)))
  }
  // A church may have a line among the castles, then the map of castles shows it.
  const toMap=()=>openLink(`#history?area=${!onMap.from&&planned[entry.list]?.map||'ã'}&castle=${entry.id}`)
  /** The small map of the country around. It stays while the rest of the page is written again. */
  let where
  function whereabouts(){
    if(where?.entry===entry&&where.language===language)return where.el
    const el=label(button('castleWhere',toMap),`${of(entry.name)}, ${of(entry.place)}: `+t('show on the map','auf der Karte zeigen')),mine=where={entry,language,el}
    import('./castleWhere.js').then(m=>m.drawWhere(el,entry.id,language==='de')).catch(error=>{console.warn(error);el.remove();if(where===mine)where=null})
    return el
  }
  function story(){
    const walk=walks.find(w=>w.more?.[2]==='#castles?castle='+entry.id),room=hallOf(entry),here=room.castles.indexOf(entry),others=[...room.castles.slice(here+1),...room.castles.slice(0,here)].slice(0,4)
    page.replaceChildren(...[make('p','castleKicker',of(entry.place)),make('h2','',of(entry.name)),castle&&make('p','',sureMark('model','reconstructed',castle.about)),make('p','castleLead',of(entry.about)),beenHere(),whereabouts(),castle&&phase(),
      castle&&make('h3','',t('Look around','Umsehen')),
      castle&&make('div','castleSights',button('',()=>visit(null),icon(Focus),t(...['towers','wonders'].includes(entry.list)?['Whole view','Ganze Ansicht']:planned[entry.list]?.whole||['Whole castle','Ganze Burg'])),onMap&&button('',toMap,icon(MapIcon),onMap.plan?t('Ground plan','Grundriss'):t('Show on the map','Auf der Karte zeigen')),walk&&button('',()=>openLink('#walks?place='+walk.id),icon(Footprints),t('Walk through it','Hindurchgehen')),...castle.sights.map(s=>button('',()=>visit(s),of(s[0])))),
      castle?.cuts.length&&make('h3','',t('Cut open','Aufgeschnitten')),
      castle?.cuts.length&&make('div','castleSights',...castle.cuts.map(c=>button('',()=>{shown();setCut(c)},icon(Scissors),of(c[0])))),
      castle?.story&&make('div','castleStory',...castle.story.map(p=>make('p','',of(p)))),
      past.length&&make('h3','',t('On the timeline','Auf der Zeitleiste')),
      past.length&&make('div','castleSights',...past.map(([y,about,...title])=>button('',()=>openLink('#history?event='+encodeURIComponent(y+' '+title[0])),icon(MapPin),(about?t('c. ','um '):'')+dated(y)+' · '+of(title)))),
      make('div','castleActions',button('',()=>openLink('#history?area=ã'),icon(Globe),t('Castles on the map','Burgen auf der Karte')),...routesWith(entry.id).map(r=>button('',()=>openLink(links.routes+'?id='+r.id),icon(Route),t('Route: ','Route: ')+of(r.name))),...castle?.city?[button('',()=>openLink(castle.city[0]),icon(Building2),of(castle.city[1]))]:[],...(castle?.themes||[]).map(([area,name])=>button('',()=>openLink('#history?area='+area),icon(MapIcon),of(name)))),
      castle&&make('details','',make('summary','',t('How exact is this?','Wie genau ist das?')),make('p','',of(castle.about)),make('p','',alpine[entry.id]?t('Mountains, valleys and lakes out to 70 km have their measured heights, from the Copernicus elevation model. Woods, meadows, rock, snow and water lie where satellite pictures of 2021 show them; single trees and the fine drawing of the rock are made up.','Berge, Täler und Seen bis in 70 km Entfernung haben ihre gemessenen Höhen, aus dem Höhenmodell Copernicus. Wald, Wiesen, Fels, Schnee und Wasser liegen dort, wo Satellitenbilder von 2021 sie zeigen; einzelne Bäume und die feine Zeichnung der Felsen sind erfunden.'):castle.region==='schwerindom'?t('From beyond the Pfaffenteich to the castle garden, 2.9 by 2.5 km, land, lakes, streets, trees and houses come from the survey of the state and OpenStreetMap. The houses far from the churches are plain boxes with their measured size. Beyond, the land follows the Copernicus elevation model, and its fields and trees are made up.','Von jenseits des Pfaffenteichs bis zum Schlossgarten, auf 2,9 mal 2,5 km, stammen Gelände, Seen, Straßen, Bäume und Häuser aus der Vermessung des Landes und von OpenStreetMap. Die Häuser fern der Kirchen sind einfache Quader in ihrer gemessenen Größe. Jenseits davon folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden.'):castle.region==='coburghofgarten'?t('From the old town to beyond the fortress, 2.7 by 2.1 km, land, waters, ways, trees and houses come from the survey of the state and OpenStreetMap. Beyond, the land follows the Copernicus elevation model, and its fields and trees are made up.','Von der Altstadt bis hinter die Veste, auf 2,7 mal 2,1 km, stammen Gelände, Gewässer, Wege, Bäume und Häuser aus der Vermessung des Landes und von OpenStreetMap. Jenseits davon folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden.'):castle.region==='berlin'?t('From the palace park of Charlottenburg to the Reichstag, 7.8 by 3.4 km, land, waters, streets, trees and houses come from the survey of Berlin and OpenStreetMap. The houses are plain boxes with their measured size, and bridges and railways are missing. Beyond, the land follows the Copernicus elevation model, and its fields and trees are made up: there the real city goes on.','Vom Schlosspark Charlottenburg bis zum Reichstag, auf 7,8 mal 3,4 km, stammen Gelände, Gewässer, Straßen, Bäume und Häuser aus der Vermessung von Berlin und von OpenStreetMap. Die Häuser sind einfache Körper in ihrer gemessenen Größe, Brücken und Eisenbahnen fehlen. Jenseits davon folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden: Dort geht in Wirklichkeit die Stadt weiter.'):castle.region==='potsdam'?t('From the New Palace to Glienicke, 7 by 4 km, land, waters, ways, trees and houses come from the survey of the state and OpenStreetMap. Beyond, the land follows the Copernicus elevation model, and its fields and trees are made up.','Vom Neuen Palais bis Glienicke, auf 7 mal 4 km, stammen Gelände, Gewässer, Wege, Bäume und Häuser aus der Vermessung des Landes und von OpenStreetMap. Jenseits davon folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden.'):castle.region?t('The land around, with its waters, ways, trees and houses, is drawn after the sources named below. Beyond, the land follows the Copernicus elevation model, and its fields and trees are made up.','Das Land ringsum mit Gewässern, Wegen, Bäumen und Häusern ist nach den unten genannten Quellen gezeichnet. Jenseits davon folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden.'):castle.survey?t('Beyond the garden the land follows the Copernicus elevation model; its fields and trees are made up.','Jenseits des Gartens folgt das Land dem Höhenmodell Copernicus, Felder und Bäume darauf sind erfunden.'):t('The land around follows the Copernicus elevation model. Its fields, trees and rocks are made up, and so are colours, people and tents.','Das Land ringsum folgt dem Höhenmodell Copernicus. Felder, Bäume und Felsen darauf sind erfunden, ebenso Farben, Menschen und Zelte.')),make('p','',t('The sun stands where it can stand at that hour in the course of the year. The lamps at the walls and the lit windows are made up.','Die Sonne steht dort, wo sie zu dieser Stunde im Lauf des Jahres stehen kann. Die Lampen an den Mauern und die hellen Fenster sind erfunden.')),make('p','castleSources',t('Sources: ','Quellen: '),...[...castle.sources,...alpine[entry.id]?[['ESA WorldCover 2021, contains modified Copernicus Sentinel data, CC BY 4.0','https://esa-worldcover.org/'],['Copernicus DEM GLO-30, DLR e.V. and Airbus Defence and Space','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']]:[]].flatMap((s,i)=>[i?', ':'',outward(s)]))),
      others.length&&make('h3','',t('Next in this hall','Als Nächstes in diesem Saal')),
      others.length&&make('div','castleTiles',...others.map(c=>button('',()=>{leaving();show(c)},Object.assign(new Image(),{src:c.picture,alt:'',loading:'lazy'}),make('strong','',of(c.name)),make('small','',of(c.place))))),
      make('div','castleActions',button('',()=>{leaving();gallery(room.id)},icon(Landmark),t(`Hall ${room.number}: `,`Saal ${room.number}: `)+of(room.title)),button('',()=>{leaving();gallery()},icon(LayoutGrid),t('All castles','Alle Burgen')))].filter(Boolean))
  }
  const shown=()=>{if(innerWidth<=900)q('.castleStage').scrollIntoView({block:'start'})}
  function visit(sight){
    shown()
    if(cut)setCut(null,false)
    if(sight?.[5]&&sight[5]!==year){halt();setYear(sight[5])}
    stage?.setSun(sight?.[6])
    stage?.look(sight?sight.slice(1,5):castle.home)
    // A palace in the park of all of them tells what it is and opens its own page.
    const there=castles3d.find(c=>c.id===sight?.[7])
    tellPart(there&&{name:there.name,text:there.about,castle:there.id})
  }
  /** Makes the castle known to the photo mode. Its eye: light, own sun of a sight, cut and its place, camera. */
  let noPhoto
  function forPhotos(){
    const mine=stage,own=castle,lit=Object.keys(suns)
    return photoStage({canvas:mine.canvas,renderer:mine.renderer,draw:mine.paint,
      link:()=>`#castles?castle=${entry.id}${year!==own.usual?'&year='+year:''}`,
      name:()=>[of(entry.name),[of(entry.place),own.stages.length>1&&dated(year)].filter(Boolean).join(' · ')],
      eye:()=>[lit.indexOf(light),...mine.sun||[0,0],cut?own.cuts.findIndex(c=>c[0]===cut[0]):-1,cut?.[2]||0,...mine.state().flat()],
      stand([hour,from,high,nth,at,...seen]){
        setLight(lit[hour]||'day');mine.setSun(from||high?[from,high]:null)
        const open=own.cuts[nth]
        setCut(open?[...open.slice(0,2),at,...open.slice(3)]:null,false)
        mine.restore([seen.slice(0,3),seen.slice(3)])
      }})
  }
  function clear(){noPhoto?.();noPhoto=null;halt();stage?.dispose();stage=null;labels=[];lights.hidden=true;names.replaceChildren();told.hidden=true}
  /** Sets the castles that share their land with this one around it. Without them it stands alone, as others do. */
  async function withRegion(mine,buffer){
    try{
      const {loadRegion,settle}=await import('./castles/regionView.js'),data=await loadRegion(castle,buffer,{small:innerWidth<=900})
      if(mine!==asked||!stage)return
      stage.join(data,settle);drawNames()
    }catch(e){console.warn(e)}
  }
  async function show(next,at){
    const mine=++asked
    if(entry!==next){clear();castle=null;cut=null;past=[]}
    entry=next;el.classList.add('one')
    if(!castle){
      wait.hidden=false;wait.textContent=t('The castle is being built…','Die Burg wird gebaut…')
      view.style.backgroundImage=`url(${locate(entry.picture)})`
      const grown=growInto(view)
      switches.replaceChildren();times.replaceChildren();cuts.hidden=true
      story();page.scrollTop=0
      const [made,buffer,{castleStage},spot,events]=await Promise.all([entry.load(),fetch(`./castles/${entry.id}.dem`).then(r=>{if(!r.ok)throw Error(t('The land could not be loaded.','Das Gelände konnte nicht geladen werden.'));return r.arrayBuffer()}),import('./castles/view.js'),import('./castleNear.js').then(m=>m.castleOnMap(next.id)).catch(console.warn),import('./castleNear.js').then(m=>m.eventsAt(next)).catch(()=>[]),grown])
      if(mine!==asked||!el.open)return
      // Without what lies beyond, the castle still stands on its own land.
      const far=await beyond(made).catch(console.warn)
      if(mine!==asked||!el.open)return
      castle=made;onMap=spot;past=events;year=castle.stages.some(s=>s[0]===at)?at:castle.usual
      story();drawTimes();tell()
      await new Promise(done=>setTimeout(done,30))
      if(mine!==asked||!el.open)return
      try{
        stage=castleStage(view,castle,buffer,{small:innerWidth<=900,onPick:tellPart,onMove:placeNames,beyond:far})
        stage.canvas.setAttribute('aria-label',t(`Model of ${castle.name[0]}. Drag to turn, two fingers or the wheel to come closer.`,`Modell von ${castle.name[1]}. Ziehen zum Drehen, zwei Finger oder Mausrad für nah und fern.`))
        stage.setYear(year);stage.setTime(light)
        // The whole region waits for its palaces. A single palace shows at once, and the others follow.
        const others=castle.region&&withRegion(mine,buffer)
        if(others&&!castle.survey){
          wait.textContent=castle.id==='berlin'||castle.town?t('The city is being built…','Die Stadt wird gebaut…'):t('The palaces and the park are being built…','Die Schlösser und der Park werden gebaut…')
          await others;if(mine!==asked||!stage)return
        }
        wait.hidden=true
        drawSwitches();drawLights();drawNames()
        noPhoto=forPhotos()
      }catch(e){
        console.warn(e)
        wait.textContent=t('This device cannot draw the castle in 3D.','Dieses Gerät kann die Burg nicht in 3D zeichnen.')
      }
    }else if(at&&at!==year)setYear(at)
  }
  function render(){
    q('h1').textContent=t('Museum of castles and palaces','Museum der Burgen und Schlösser')
    el.setAttribute('aria-label',q('h1').textContent)
    const row=museumNav('castles');nav.replaceWith(row);nav=row
    label(q('[data-back]'),t('Back','Zurück'))
    q('.castleZoom').replaceChildren(...[[Plus,.72,['Closer','Näher heran']],[Minus,1/.72,['Farther','Weiter weg']],[Focus,0,['Whole castle','Ganze Burg']]].map(([sign,by,name])=>label(button('icon',()=>by?stage?.zoom(by):castle&&stage?.look(cut?cut[3]:castle.home),icon(sign)),of(name))))
    q('.castleZoom').append(modelSound('castle',()=>entry?.id))
    if(!entry)return drawWall()
    story()
    if(!castle)return
    drawTimes()
    if(stage){drawSwitches();drawLights();drawCuts();drawNames();tellPart(stage.chosen)}
  }
  onLanguage(render)
  el.addEventListener('close',()=>{asked++;fullscreen(false);clear();castle=null})
  document.addEventListener('visibilitychange',()=>stage?.show(!document.hidden))
  el.place=()=>{
    const was=entry,at=year,c=cut,n=named,sky=light,eye=stage?.state(),chosen=[search.value,order.value,land],top=q('.shipWall').scrollTop
    return async()=>{
      if(!was){[search.value,order.value,land]=chosen;gallery();q('.shipWall').scrollTop=top;return}
      named=n;light=sky;await show(was,at);if(c)setCut(c,false);if(eye)stage?.restore(eye)
    }
  }
  /** Opens #castles, with ?castle=ID and &year, ?hall=ID, or ?part=ID for one of the parts of a castle. */
  el.start=async address=>{
    if(!el.open)el.showModal()
    const query=new URLSearchParams(address.split('?')[1])
    named=false
    const one=castles3d.find(c=>c.id===query.get('castle'))
    const part=parts.find(p=>p.id===query.get('part')),room=query.get('hall')
    if(one)await show(one,+query.get('year')||undefined)
    else if(part)await visitPart(part)
    else{
      if(query.has('visited'))order.value='seen'
      gallery(halls.some(h=>h.id===room)||room==='parts'?room:'')
    }
  }
  el.stage=()=>stage
  closeButton({name:'castles',view:el,watch:[page],area:()=>innerWidth>900?page:q('.castleStage'),open:()=>entry&&'castle',close:()=>gallery()})
  return el
}
