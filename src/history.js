import {historyLens} from './historyLens.js'
import {enlargeable} from './enlarge.js'
import {areaGroups,areas,closest,covering,maps,overviewOf,related,themeFor} from './maps.js'
import {placeLabel} from './placeLabel.js'
import {renamed} from './renamedEvents.js'
import {placeCard} from './placeCard.js'
import {inventionGallery} from './inventionGallery.js'
import {platesOf} from './plates.js'
import {detailsOf} from './details.js'
import {routeCard,spanText} from './routeCard.js'
import {withParts,yearShown} from './plans.js'
import {cityStages} from './cityStages.js'
import {dayPlayer} from './dayPlayer.js'
import {onShipSize,shipChoice,shipControls} from './shipSize.js'
import {seaWars,voyageOf} from './voyages.js'
import {stagesOf} from './stages.js'
import {townCard,townLine,townRecord,townUnder} from './townCard.js'
import {createElement,Swords,Anchor,Amphora,Shovel,Landmark,Leaf,Lightbulb,Star,UserRound,Palette,Brush,Compass,Crown,Cog,DraftingCompass,Route,ArrowRight,Play,Pause,Rotate3d,ChevronLeft,ChevronRight,TrainTrack,ScrollText,Rocket,FlaskConical,Moon as MoonIcon,Eye,X} from 'lucide'
import {language,onLanguage} from './i18n.js'
import {begin,vectors,screenPoint,tappable} from './vectorMap.js'
import {landGlow} from './battles/tones.js'
import {tints as faithTones,keys as faithNames,yearOf as faithYear} from './confessions.js'
import {iceSwitch,polar} from './ice.js'
import {skyMoon} from './skyMoon.js'
import {download} from './export.js'
import {battleOf,phaseOf} from './battles/index.js'
import {openLink} from './links.js'
import {leaving} from './trail.js'
import {byRank,cluster,mix,spread,surroundings,firstFrom,pickLabels,periods,ticks,timeScale,zoomStep,chapterAt} from './historyIndex.js'
import {setScene} from './music.js'
import {readingTime} from './readingTime.js'
import './history.css'
import {withPro} from './pro.js'
import {introduction} from './introduction.js'
import {moodAt,moodOf,wear} from './moods.js'
import {fold,gatherLinks,layerRow,normalize,shorten,tabs,themeChooser} from './historyPanel.js'
import {fetch} from './files.js'
import {read,records} from './records.js'
import {ink,onScheme,readable,shade} from './scheme.js'
import {creditOf,loadArt} from './artData.js'
import {engines} from './engines/list.js'

const t=(a,b)=>language==='de'?b:a
// The mark of works of art and music. An event with this mark alone shows in other themes only when the switch is on.
const ART='œ'
// The theme of the Norse sagas. Their events and routes can be hidden in all others.
const SAGAS='þ'
const categories={
  b:['Battles','Schlachten','#bb3826',Swords],w:['Naval battles','Seeschlachten','#1f3a73',Anchor],s:['Shipwrecks','Schiffswracks','#0a7886',Amphora],
  e:['Archaeological sites','Archäologische Stätten','#7a5230',Shovel],p:['Politics','Politik','#6f4aaa',Landmark],
  n:['Nature','Natur','#18795c',Leaf],i:['Inventions & science','Erfindungen & Wissen','#1166af',Lightbulb],
  d:['Births','Geburten','#ba5074',Star],l:['Lives','Lebenswege','#994c17',UserRound],c:['Culture','Kultur','#997216',Palette],
  t:['Sagas','Sagas','#8e2a7e',ScrollText],x:['Expeditions','Expeditionen','#3b5d78',Compass]
}
const fmt=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):t(' CE',' n. Chr.'))
const date=r=>(r[1]?t('c. ','ca. '):'')+fmt(r[0])
const title=r=>t(r[9],r[10]),place=r=>t(r[7],r[8])
const make=(tag,label='')=>Object.assign(document.createElement(tag),{textContent:label})
export function historyLayer(el,camera,draw,journeys,clear,routes){
  const panel=make('section'),dock=make('section'),map=el.querySelector('.atlasMap')
  panel.className='historyPanel'
  dock.className='historyDock'
  panel.innerHTML=`
    <div class="atlasHeading"></div>
    <select id="historyArea" hidden></select>
    <div class="historyTabs"></div>
    <div data-pane="theme">
      <details class="introduction" hidden></details>
      <div class="moreLinks"><div class="atlasHeading"></div><a class="overviewLink" hidden></a><div id="mapLinks"></div><button id="familyTrees" hidden></button><button id="allInventions"></button></div>
      <div class="mapControls" hidden></div>
      <details class="relatedThemes" hidden></details>
    </div>
    <div data-pane="layers">
      <p id="noLayers"></p>
      <div class="atlasHeading"></div>
      <label><input id="allRoutes" type="checkbox" checked><span></span></label>
      <label><input id="europeRoads" type="checkbox"><span></span></label><div class="layerBody" id="roadBody" hidden></div>
      <label><input id="allRoads" type="checkbox" checked><span></span></label>
      <label><input id="allRails" type="checkbox"><span></span></label><div class="layerBody" id="railBody" hidden></div>
      <div class="linkTrips"><button id="historyRoutes"></button><button id="clearRoutes" hidden></button></div>
      <div class="atlasHeading"></div>
      <label><input id="smallTowns" type="checkbox" checked><span></span></label>
      <div id="mapLayers"></div>
      <div id="faithSwitches" hidden><div class="atlasHeading"></div><label><input id="protestantAreas" type="checkbox"><span></span></label><label><input id="catholicAreas" type="checkbox"><span></span></label><div id="faithKey" class="campaignKey" hidden></div></div>
    </div>
    <div data-pane="places"><div id="cityPlans" class="mapControls"></div><p id="noPlans"></p></div>
    <div data-pane="events">
      <input type="search" id="historySearch">
      <div class="topics" role="group"></div>
      <label><input id="majorEvents" type="checkbox"><span></span></label>
      <div id="historyCount" role="status"></div><div id="historyResults"></div>
      <button id="historyDB"></button><small></small>
    </div>`
  dock.innerHTML=`
    <div class="eraRow"><strong></strong><button id="eraReset" disabled></button><button id="eraRails" hidden></button><div id="eraChapter" class="spacer"></div>
    <button id="eraPrev"></button><button id="eraPlay"></button><button id="eraNext"></button></div>
    <input id="eventScrub" type="range" min="0" step="1" value="0">
    <canvas id="eraLanes" aria-hidden="true"></canvas><canvas id="eraOverview" tabindex="0" role="group"></canvas>`
  el.querySelector('#switchAtlas').after(panel)
  el.append(dock)
  const markers=make('div'),card=make('article')
  markers.className='historyMarkers'
  card.className='eventCard'
  card.setAttribute('aria-live','polite')
  const tip=make('div')
  tip.className='eventTip'
  tip.hidden=true
  card.hidden=true
  card.innerHTML='<button id="hideEvent"></button><div class="placePicker"></div><div class="placeBody"></div><button class="aboutTown" hidden></button>'
  map.append(markers,tip,card)
  const q=id=>el.querySelector('#'+id)
  const area=q('historyArea'),topics=panel.querySelector('.topics'),search=q('historySearch'),major=q('majorEvents'),allRoutes=q('allRoutes'),europeRoads=q('europeRoads'),allRoads=q('allRoads'),allRails=q('allRails'),smallTowns=q('smallTowns'),protestants=q('protestantAreas'),catholics=q('catholicAreas')
  const scrub=q('eventScrub'),play=q('eraPlay'),results=q('historyResults'),count=q('historyCount')
  for(const [id,icon] of [['eraPrev',ChevronLeft],['eraNext',ChevronRight],['clearRoutes',X],['hideEvent',X]])q(id).append(createElement(icon))
  const lanes=q('eraLanes'),overview=q('eraOverview')
  const frost=iceSwitch(()=>draw())
  const moon=skyMoon(map)
  moon.onchange(()=>draw())
  q('mapLayers').after(moon.label,moon.note,frost.label,frost.key)
  const ships=make('details'),shipHead=make('summary'),nameShips=()=>{shipHead.textContent=t('Ships on the routes','Schiffe auf den Routen')+' · '+shipChoice()}
  ships.className='layerFold'
  ships.append(shipHead,shipControls())
  onShipSize(nameShips)
  panel.querySelector('.linkTrips').after(ships)
  const frieze=make('div')
  frieze.className='frieze'
  area.after(frieze)
  const themes=themeChooser(area,()=>areaGroups,{t,spanText})
  const pages=tabs(panel,()=>t('Contents of the panel','Inhalt der Leiste'),()=>[['theme',t('Theme','Thema')],['layers',t('Layers','Ebenen')],['places',t('Places','Orte')],['events',t('Events','Ereignisse')]])
  const lens=historyLens({host:panel.querySelector('[data-pane="layers"]'),markers,draw,t,fmt,
    change(year,fade){
      sift(false)
      setYears(year,year,true)
      routes.enableLens()
      if(fade)routes.transition()
    },
    async go(id,year){
      const [{cities}]=await Promise.all([import('./plans.js'),openYears('A',year,year)])
      const plan=cities.find(c=>c.id===id)
      if(visible&&plan){await routes.enableLens();openPlan(plan)}
    }
  })
  let range=null,preset=false,scope=[],rows=[],ranked=[],labelled=[],placeCount=0,selected=null,listed=null,version=0,playing,visible=false,routeCount=0,group=[],page=0,trail=null,chosen=new Set(['']),routed=null,tags=[]
  // The development of a city takes the place of the timeline. Its years also choose the events and the map around it.
  let kept
  const stages=cityStages(dock,{
    show(plan,{year,since,moment}){
      const from=since===null?year:since+1||1
      kept??={range,preset}
      range=[from,year]
      preset=false
      if(routes.stage({plan,year,since,moment}))fadeMarkers()
      slice()
      const [lon,lat]=plan.view,[w,s,e,n]=plan.box||[lon-.03,lat-.03,lon+.03,lat+.03]
      return ranked.filter(r=>r[4]&&r[5]>w&&r[5]<e&&r[6]>s&&r[6]<n).slice(0,3).sort((a,b)=>a[0]-b[0])
    },
    open:part=>{camera(...part.points,Math.min(closest(...part.points),Math.max(zoom,9000)));openRoutes([part])},
    event:row=>choose(row,[row],false),
    leave(){
      routes.stage(null)
      ;({range,preset}=kept)
      kept=null
      if(visible)slice()
    }
  })
  // The events of the years before fade out while the new ones fade in.
  function fadeMarkers(){
    if(markers.childElementCount){
      const ghost=markers.cloneNode(true)
      ghost.inert=true
      ghost.style.pointerEvents='none'
      ghost.setAttribute('aria-hidden','true')
      markers.before(ghost)
      ghost.animate({opacity:[1,0]},{duration:700,easing:'ease-in-out'}).finished.catch(()=>{}).then(()=>ghost.remove())
    }
    markers.animate({opacity:[0,1]},{duration:900,easing:'ease-in-out'})
  }
  // So does a campaign that plays by day and hour. A map tells which it has once its buttons are there.
  const days=dayPlayer(dock,{camera,wars:seaWars,choose:war=>playVoyage(war)})
  const playable=new Map()
  let awaited=null
  function offerDays(file,run){
    playable.set(file,run)
    if(awaited?.file!==file||awaited.area!==area.value)return
    const {id}=awaited
    awaited=null
    run(id)
  }
  async function playVoyage(voyage){
    if(area.value!==voyage.area)leaving()
    await routes.toMap(true,voyage.area)
    stop()
    closeCard()
    if(voyage.now)days.return({file:voyage.file,id:voyage.id,now:voyage.now})
    if(area.value===voyage.area&&playable.has(voyage.file))return playable.get(voyage.file)(voyage.id)
    awaited=voyage
    area.value=voyage.area
    area.dispatchEvent(new Event('change',{bubbles:true}))
  }
  // Whether a plan has more than one stage. Its parts are read once.
  const divided=new Map()
  function develops(plan){
    if(!divided.has(plan.id))divided.set(plan.id,withParts(plan).then(p=>stagesOf(p).length>1).catch(error=>{divided.delete(plan.id);throw error}))
    return divided.get(plan.id)
  }
  const develop=plan=>withPro(()=>showStages(plan))
  async function showStages(plan,stage){
    const parts=await withParts(plan)
    if(!visible)return
    stop()
    closeCard()
    days.close()
    camera(...plan.view)
    stages.open(parts,stage)
  }
  // The button on the map for the plan in view.
  const offer=make('button')
  offer.className='developCity proSign'
  offer.hidden=true
  map.append(offer)
  let offered
  function offerStages(plan){
    const id=plan&&plan.id!==stages.plan?.id?plan.id+language:''
    if(id===offered)return
    offered=id
    offer.hidden=true
    if(id)develops(plan).then(some=>{
      if(!some||offered!==id)return
      offer.replaceChildren(createElement(Play),t('Development of ','Entwicklung: ')+t(...plan.name))
      offer.onclick=()=>develop(plan)
      offer.hidden=false
    }).catch(()=>{offered=null})
  }
  // After a search the globe shows only what was found, without maps and routes. An event that was chosen from it stands
  // there with its surroundings, which `focus` lists. The button brings everything back, also while the words stay.
  let sifted=false,focus=null,every=[]
  const whole=make('button')
  whole.className='developCity showWhole'
  whole.hidden=true
  whole.onclick=()=>sift(false)
  map.append(whole)
  const sifting=()=>sifted&&!stages.plan&&!days.on()
  function sift(on,rows=null){
    sifted=on
    focus=on?rows:null
    levels.clear()
    whole.hidden=!on
    draw()
  }
  // Moves the map to all that a search found.
  function toFound(){
    if(!sifted||!ranked.length)return
    const {point,angle}=spread(ranked)
    camera(...point,Math.max(1,Math.min(6,.8/angle)))
  }
  // The topics whose events are shown, '' for all. Works of art and music would cover the map, so they are not part
  // of all and join by their own button.
  const noSagas=()=>!chosen.has('')&&!chosen.has('t')&&area.value!==SAGAS
  function markTopics(){
    for(const b of topics.children){
      b.setAttribute('aria-pressed',chosen.has(b.dataset.topic))
      if(b.dataset.topic===ART)b.hidden=area.value===ART
    }
  }
  function allTopics(art=chosen.has(ART)){
    chosen=new Set(art?['',ART]:[''])
    markTopics()
  }
  function toggleTopic(id){
    const had=chosen.has(id)
    if(!id&&!had)return allTopics()
    if(had)chosen.delete(id)
    else{
      if(id!==ART)chosen.delete('')
      chosen.add(id)
    }
    if(!chosen.size||area.value===ART&&chosen.size===1&&chosen.has(ART))chosen.add('')
    markTopics()
  }
  const region=()=>areas.find(a=>a.id===area.value)
  const tune=()=>{if(visible)setScene({area:area.value,years:selected?[selected[0],selected[0]]:span()})}
  function home(){
    camera(...region().view)
  }
  function stop(keepLens=false){
    if(keepLens!==true)lens.stop()
    clearTimeout(playing?.timer)
    playing=null
    card.classList.remove('playing')
    stages.pause()
    days.pause()
    play.replaceChildren(createElement(Play),t('Play','Start'))
  }
  function seek(index){
    scrub.value=index
    paintLanes()
  }
  function routeLabel(n){
    routeCount=n
    q('historyRoutes').textContent=t('Expedition routes','Expeditionsrouten')+(n?' · '+n:' +')
    q('clearRoutes').hidden=!n
  }
  // What happens in this theme, and in the chapter that the timeline shows.
  const intro=introduction(panel.querySelector('.introduction'),{t,fmt,find:key=>records().then(all=>all.find(r=>r[0]+' '+r[9]===key)),line,
    choose:setYears,
    async event(row){
      stop()
      if(!scope.includes(row)){
        search.value=''
        allTopics(chosen.has(ART)||row[2]===ART)
        major.checked=false
        await filter()
      }
      visit(row)
    }})
  let introductions
  // The panel and the timeline wear the mood of the theme and the visible years.
  function dress(){
    const mood=scope.length?moodOf(area.value,span(),(stages.plan||region()).view):''
    wear(panel,mood)
    wear(dock,mood)
  }
  function introduce(){
    dress()
    introductions??=Promise.all([read('introductions'),import('./introductionTexts.js')]).then(([all])=>all).catch(error=>{introductions=null;throw error})
    introductions.then(all=>{
      const theme=all[area.value],chapter=theme&&scope.length&&!stages.plan?chapterAt(theme.chapters,span()):null
      intro.show(theme,chapter)
      const label=q('eraChapter')
      label.textContent=label.title=chapter?t(...chapter.name):''
    }).catch(console.error)
  }
  // Buttons to the themes before, beside and after this one.
  function relatives(){
    themes.sync()
    area.style.setProperty('--tone',areaGroups.find(g=>g.areas.some(({id})=>id===area.value))?.tone||'transparent')
    const more=panel.querySelector('.overviewLink'),page=overviewOf(area.value)
    more.hidden=!page
    if(page)Object.assign(more,{href:page[0],textContent:t(...page.slice(1))})
    const box=panel.querySelector('.relatedThemes'),found=related(area.value),list=make('div')
    box.hidden=!found.length
    list.className='campaigns'
    list.append(...found.map(({area:{id,name},side})=>{
      const b=make('button',t(...name))
      if(side<0)b.prepend(createElement(ChevronLeft))
      if(side>0)b.append(createElement(ChevronRight))
      b.onclick=()=>{
        area.value=id
        area.dispatchEvent(new Event('change',{bubbles:true}))
        themes.focus()
      }
      return b
    }))
    box.replaceChildren(make('summary',t('Related themes','Verwandte Themen')+' · '+found.length),list)
  }
  function labels(){
    lens.labels()
    const a=area.value||'A'
    area.replaceChildren(...areaGroups.map(({name,areas})=>{
      const group=make('optgroup')
      group.label=t(...name)
      group.append(...areas.map(({id,name})=>new Option(t(...name),id)))
      return group
    }))
    area.value=a
    relatives()
    topics.setAttribute('aria-label',t('Topics','Themen'))
    topics.replaceChildren(...[['',['All','Alle']],...Object.entries(categories).flatMap(kind=>kind[0]==='c'?[kind,[ART,['Art and music','Kunst und Musik',kind[1][2],Brush]]]:[kind])].map(([id,[en,de,tone,icon]])=>{
      const button=make('button',t(en,de))
      button.dataset.topic=id
      if(icon){button.style.setProperty('--tone',tone);button.prepend(createElement(icon))}
      return button
    }))
    markTopics()
    nameShips()
    panel.querySelector('.moreLinks>.atlasHeading').textContent=t('More on this theme','Mehr zu diesem Thema')
    const headings=[...panel.querySelectorAll(':scope>.atlasHeading,[data-pane=layers]>.atlasHeading,#faithSwitches>.atlasHeading')]
    ;[t('Civilisation & region','Kulturraum & Region'),t('Routes and roads','Routen und Straßen'),t('Places and monuments','Orte und Bauwerke'),t('Confessions','Konfessionen')].forEach((text,i)=>{headings[i].textContent=text})
    pages.label()
    q('noLayers').textContent=t('Routes, roads, railways and towns need a drawn map. This view shows the plain relief or an old map.','Routen, Straßen, Eisenbahnen und Orte brauchen eine gezeichnete Karte. Diese Ansicht zeigt nur das Relief oder eine alte Karte.')
    q('noPlans').textContent=t('There are no city plans for this theme.','Zu diesem Thema gibt es keine Stadtpläne.')
    search.placeholder=t('Event, person or place','Ereignis, Person oder Ort')
    major.nextElementSibling.textContent=t('Highlights only','Nur Höhepunkte')
    allRoutes.nextElementSibling.textContent=t('Routes','Routen')
    europeRoads.nextElementSibling.textContent=t('Roads in Europe','Straßen in Europa')
    allRoads.nextElementSibling.textContent=t('Roads elsewhere','Straßen anderswo')
    allRails.nextElementSibling.textContent=t('Railways','Eisenbahnen')
    smallTowns.nextElementSibling.textContent=t('Small towns','Kleine Orte')
    protestants.nextElementSibling.textContent=t('Protestant','Protestantisch')
    catholics.nextElementSibling.textContent=t('Catholic','Katholisch')
    offerFaiths();offerIce();offerMoon()
    q('allInventions').textContent=t('Inventions, inventors, specials','Erfindungen, Erfinder, Specials')
    panel.querySelector('[data-pane=events]>small').textContent=t('Selected events · approximate locations. Drag the timeline to move through the years. The lower strip chooses how many are visible.','Auswahl · ungefähre Orte. Ziehen Sie die Zeitleiste, um durch die Jahre zu gehen. Der untere Streifen bestimmt, wie viele sichtbar sind.')
    q('historyDB').textContent=t('Download SQLite','SQLite laden')
    q('familyTrees').textContent=t('Rulers and family trees','Herrscher und Stammbäume')
    routeLabel(routeCount)
    for(const [id,label] of Object.entries({historyArea:panel.querySelector('.atlasHeading').textContent,historySearch:search.placeholder,eraPrev:t('Previous event','Vorheriges Ereignis'),eraNext:t('Next event','Nächstes Ereignis'),eventScrub:t('Timeline','Zeitleiste'),eraOverview:t('Visible years: arrow keys move, plus and minus zoom','Sichtbare Jahre: Pfeiltasten verschieben, Plus und Minus zoomen'),hideEvent:t('Close','Schließen'),clearRoutes:t('Remove routes','Routen entfernen')})){
      q(id).setAttribute('aria-label',label)
    }
    q('eraReset').textContent=t('All years','Alle Jahre')
    whole.replaceChildren(createElement(Eye),t('Show all','Alles zeigen'))
    q('eraRails').replaceChildren(createElement(TrainTrack),make('span',t('Railways','Eisenbahnen')))
    stop()
  }
  function dropTrail(){
    if(trail)clear()
    trail=null
  }
  // Without words in the search, the globe then shows everything again. keep leaves the event that was found in view.
  // Tells the heart in the header that something else is shown, once the map has come to rest.
  let telling
  const moved=()=>{clearTimeout(telling);telling=setTimeout(()=>dispatchEvent(new Event('exhibit-move')),250)}
  function closeCard(keep){
    moved()
    card.hidden=true
    selected=listed=routed=null
    if(sifted&&keep===true)return paintLanes(),draw()
    if(sifted)sift(!!search.value.trim())
    dropTrail()
    paintLanes()
    routes.again()
  }
  function line(b,row){
    const c=categories[row[3]],badge=make('span'),text=make('span',title(row))
    b.className='historyRow'
    b.style.setProperty('--tone',c[2])
    badge.className='historyBadge'
    badge.append(createElement(c[3]))
    text.append(make('small',date(row)+' · '+place(row)))
    b.append(badge,text)
  }
  // Filters that can keep an event out of the list.
  const filtered=()=>area.value!=='A'||major.checked||!chosen.has('')
  function nothing(){
    if(!search.value.trim()&&!major.checked&&chosen.has(''))return
    const words=search.value.trim(),box=make('div')
    box.className='noResults'
    box.append(make('p',words?t(`Nothing found for “${words}”.`,`Nichts gefunden zu „${words}“.`):t('No events with these filters.','Keine Ereignisse mit diesen Filtern.')))
    if(filtered()){
      const b=make('button',words?t('Search all regions and events','In allen Regionen und Ereignissen suchen'):t('Show all events','Alle Ereignisse zeigen'))
      b.onclick=()=>{leaving();everything();area.value='A';area.dispatchEvent(new Event('change',{bubbles:true}))}
      box.append(b)
    }
    results.append(box)
  }
  function everything(){
    allTopics()
    major.checked=false
  }
  function list(){
    results.replaceChildren()
    if(!rows.length)return nothing()
    const slice=rows.slice(page*24,page*24+24)
    for(const row of slice){
      const b=make('button')
      line(b,row)
      b.setAttribute('aria-current',String(row===selected))
      b.onclick=()=>{stop();choose(row)}
      results.append(b)
    }
    if(rows.length>24){
      const nav=make('div')
      nav.className='historyPager'
      for(const delta of [-1,1]){
        const b=make('button',delta<0?t('Previous','Zurück'):t('Next','Weiter'))
        b.disabled=delta<0?!page:(page+1)*24>=rows.length
        b.onclick=()=>{page+=delta;list();pages.reveal(results.firstChild)}
        nav.append(b)
      }
      results.append(nav)
    }
  }
  // While the years pass quickly, the list follows a few times a second.
  let relisting=0,listedAt=0
  function relist(){
    clearTimeout(relisting)
    const wait=listedAt+150-performance.now()
    if(wait>0)relisting=setTimeout(relist,wait)
    else{listedAt=performance.now();list()}
  }
  async function choose(row,near=null,centre=true){
    if(!row)return
    moved()
    if(sifted&&!focus?.includes(row)){
      const [found,...near]=surroundings(every.filter(r=>r[2]!==ART),row)
      // The event itself comes first, so that a group around it goes by its name.
      sift(true,[found,...near.sort(byRank)])
    }
    selected=row
    listed=routed=null
    group=near||rows.filter(r=>r[5]===row[5]&&r[6]===row[6])
    page=Math.floor(row.index/24)
    list()
    tune()
    const current=results.querySelector('[aria-current=true]')
    if(current)pages.reveal(current)
    seek(row.index)
    scrub.setAttribute('aria-valuetext',date(row)+' · '+title(row))
    q('eraPrev').disabled=row.index===0
    q('eraNext').disabled=row.index===rows.length-1
    const journey=row[3]==='x'
    if(!journey)dropTrail()
    const c=categories[row[3]]
    card.style.setProperty('--tone',c[2])
    showCard(group,row)
    if(centre)camera(row[5],row[6],journey?1.7:focus?Math.max(4,Math.min(40,.6/spread(focus).angle)):Math.max(4,region().view[2]),journey?undefined:besideCard())
    routes.again()
  }
  // Where the card covers the middle of a small map, the place stands in what stays free, beside the card or below it.
  // Its text comes later, so below counts with the greatest height.
  function besideCard(){
    const {offsetLeft:left,offsetWidth:wide}=card,half=map.clientWidth/2
    return left>=half||left+wide<=half?undefined:left>100?[left/2-half,0]:[0,map.clientHeight*.35]
  }
  // The surroundings of an event that was found can lie outside the theme, the years or the words of the search.
  const pick=(row,near)=>focus&&!rows.includes(row)?visit(row):choose(row,near,false)
  function showCard(group,row){
    card.hidden=false
    q('hideEvent').setAttribute('aria-label',t('Close','Schließen'))
    card.onpointerdown=stop
    placeCard(card,group,row,item=>date(item)+' · '+title(item),item=>{
      stop()
      pick(item,group)
    },note,line,items=>periods(items)?.map(part=>[spanText([part[0][0],part.at(-1)[0]]),part]))
    aboutTown()
  }
  function openPlan(plan){
    stages.close()
    closeCard()
    sift(false)
    if(yearShown(plan,span())===null)setYears(...plan.span)
    camera(...plan.view)
  }
  // Routes of the map near a tap: one opens at once, several as a list. No route closes the card of the last.
  function openRoutes(found,current=found.length===1?found[0]:null){
    if(!found.length){
      if(routed)closeCard()
      return
    }
    stop()
    if(routed)routed={found,current}
    else{closeCard();routed={found,current}}
    card.hidden=false
    card.onpointerdown=stop
    card.style.setProperty('--tone',(current||found[0]).about.colour)
    const name=({about})=>t(...about.names),when=({about:{dates,years}})=>dates?t(...dates):years?spanText(years):''
    placeCard(card,found,current,item=>when(item)+' · '+name(item),item=>openRoutes(found,item),(section,{about,theme})=>about.place?townCard(section,{about},openPlan,{develops,develop,relief:routes.relief,ship:id=>openLink('#ships?ship='+id)}):routeCard(section,{about,theme},{
      events:records,row:line,details:routes.details,
      choose:row=>{stop();choose(row,[row],false)},
      follow:id=>{stop();routes.play(id)},open:id=>{stop();routes.open(id)},
      region:theme?.area&&theme.area.id!==area.value?id=>{area.value=id;area.dispatchEvent(new Event('change',{bubbles:true}))}:null
    }),(b,item)=>{
      const badge=make('span'),text=make('span',name(item))
      b.className='historyRow'
      b.style.setProperty('--tone',item.about.colour)
      badge.className='historyBadge'
      badge.append(createElement(Route))
      text.append(make('small',when(item)))
      b.append(badge,text)
    })
    routes.again()
  }
  // The marker of an event covers the town below it. The card and the name beside the marker lead there.
  const below=({x,y,half,r})=>townUnder(routes.towns(),{x,y,half,names:[r[7],r[8]].map(name=>name.split(' · ')[0])})
  function townAt(x,y){
    const tag=tags.find(({box:[a,b,c,d]})=>x>=a&&x<=c&&y>=b&&y<=d),town=tag&&below(tag)
    return town&&town.about.names.some(name=>name===tag.r[7].split(' · ')[0]||name===tag.r[8].split(' · ')[0])?town:undefined
  }
  function aboutTown(){
    const more=card.querySelector('.aboutTown'),top=selected||listed?.[0]
    const spot=!card.hidden&&top&&pool.find(b=>!b.hidden&&b.group.includes(top)),town=spot?below({...spot.spot,half:spot.half,r:top}):null
    if(more.town===town?.about.place&&more.language===language)return
    Object.assign(more,{town:town?.about.place,language,hidden:!town})
    if(!town)return
    more.replaceChildren(t('About ','Über ')+t(...town.about.names),createElement(ArrowRight))
    more.onclick=()=>openRoutes([town])
  }
  // Leads from the card of an event to another one, or to the same one on the map of another theme.
  // found: it comes from a search, so only its surroundings are shown with it.
  async function visit(row,id=area.value,years,found=false){
    const around=id===area.value?focus:null
    if(routes.alone())return openLink('#history?event='+encodeURIComponent(row[0]+' '+row[9])+(id===area.value?'':'&area='+encodeURIComponent(id)))
    leaving()
    stop()
    gallery?.close()
    if(id!==area.value){
      area.value=id
      await enter()
    }
    if(!scope.includes(row)){
      search.value=''
      allTopics(chosen.has(ART)||row[2]===ART)
      major.checked=false
      await enter()
    }
    if(!scope.includes(row)){
      area.value='A'
      await enter()
    }
    const [lo,hi]=span(),half=Math.max(25,(hi-lo)/2)
    if(years)setRange(...years)
    else if(row[0]<lo||row[0]>hi)setRange(row[0]-half,row[0]+half)
    if(!rows.includes(row))only(null)
    if(found||around)sift(true,around?.includes(row)?around:null)
    choose(row)
  }
  function drawing(name,row){
    const patent=Array.isArray(name),figure=make('figure'),img=Object.assign(new Image(),{alt:t('Drawing: ','Zeichnung: ')+title(row),src:'./inventions/'+(patent?'us'+name[0]+'.webp':name+'.svg')})
    figure.className='inventionDrawing'
    figure.append(enlargeable(img),make('figcaption',patent?t('Patent drawing, US ','Patentzeichnung, US ')+name[0].toLocaleString(language)+' ('+name[1]+')':t('Simplified drawing','Vereinfachte Zeichnung')))
    return figure
  }
  // The pictures of a work or a musician, each leading to its page in the section Art and music.
  async function artworks(section,row){
    const data=await loadArt().catch(()=>null),items=data?.events.get(row[0]+' '+row[9])
    if(!items||!section.isConnected)return
    const [first]=items,p=section.querySelector('p'),shown=first.id?first:first.person.p?first.person:null
    if(shown){
      const figure=make('figure'),b=make('button'),img=Object.assign(new Image(),{alt:t(...shown.n),src:'./art/'+(first.id?'works/'+first.id:'artists/'+first.by)+'.webp'})
      figure.className='inventionDrawing artwork'
      b.append(img)
      b.onclick=()=>openArt(first)
      figure.append(b,creditOf(shown.p,data.licences))
      p.before(figure)
    }
    const box=make('div'),list=make('div')
    box.className='connected'
    list.className='campaigns'
    list.append(...[...new Set(items.map(i=>i.id&&(items.length>1||!i.known)?i:i.known?i.person:null))].filter(Boolean).map(x=>{
      const b=make('button',t(...x.n))
      b.prepend(createElement(Palette))
      b.onclick=()=>openArt(x)
      return b
    }))
    box.append(make('strong',t('In Art and music','In Kunst und Musik')),list)
    section.querySelector(':scope>a[target]').before(box)
    function openArt(x){
      stop()
      openLink(x.id?'#art?work='+x.id:(x.kind||x.person.kind)==='musician'?'#music?person='+keyOf(x):'#art?person='+keyOf(x))
    }
    function keyOf(x){return x.by||Object.keys(data.people).find(key=>data.people[key]===x)}
  }
  // The inventors of an event with their portraits, each leading to their life on the map.
  async function inventors(section,row){
    const {people,meetings,pictures,groups}=await read('../inventors/map'),who=meetings.find(m=>m[0]===row[0]&&m[4]===row[9])?.[1]
    if(!who||!section.isConnected)return
    const box=make('div'),faces=make('div')
    box.className='connected'
    faces.className='lifeFaces'
    faces.append(...who.map(i=>{
      const [key,group,,,en,de]=people[i],b=make('button')
      b.className='lifeFace small'+(pictures[key]?'':' plain')
      b.style.setProperty('--tone',groups[group][0])
      if(pictures[key])b.append(Object.assign(new Image(),{alt:'',src:'./art/people/'+key+'.webp'}))
      b.append(make('span',t(en,de)))
      b.onclick=()=>showPerson(key)
      return b
    }))
    box.append(make('strong',t('People','Personen')),faces)
    section.querySelector(':scope>a[target]').before(box)
  }
  // What the Greek and Roman historians tell of an event, with the passage. Each name leads to the page of that person.
  async function told(section,row){
    const {passages,people,meetings,pictures,groups}=await read('../historians/map'),same=r=>r[0]===row[0]
    const found=passages.filter(p=>same(p)&&p[1]===row[9]),lives=meetings.filter(m=>same(m)&&m[4]===row[9]).flatMap(m=>m[1]),traveller=row[15]&&people.findIndex(p=>p[0]===row[15]&&p[11].journey)
    if(traveller>=0)lives.push(traveller)
    if(!found.length&&!lives.length||!section.isConnected)return
    const box=make('div')
    box.className='connected toldBy'
    const face=i=>{
      const [key,group,,,en,de]=people[i],b=make('button')
      b.className='lifeFace small'+(pictures[key]?'':' plain')
      b.style.setProperty('--tone',groups[group][0])
      if(pictures[key])b.append(Object.assign(new Image(),{alt:'',src:'./art/people/'+key+'.webp'}))
      b.append(make('span',t(en,de)))
      b.onclick=()=>openHistorians(key)
      return b
    }
    if(found.length)box.append(make('strong',t('Told by','Erzählt von')),...found.map(([,,,,,i,work,titel,place,en,de,url])=>{
      const part=make('div'),text=make('p',t(en,de)+' '),source=Object.assign(make('a',t(people[i][2],people[i][3])+', '+t(work,titel)+' '+place+' ↗︎'),{href:url,target:'_blank',rel:'noopener'})
      text.append(source)
      part.append(face(i),text)
      return part
    }))
    const others=[...new Set(lives)].filter(i=>!found.some(p=>p[5]===i))
    if(others.length){
      const faces=make('div')
      faces.className='lifeFaces'
      faces.append(...others.map(face))
      box.append(make('strong',t('Historian','Historiker')),faces)
    }
    section.querySelector(':scope>a[target]').before(box)
  }
  // All Greek and Roman historians over the map. start is a view, a key, or what the overview kept for the way back.
  async function openHistorians(start){
    stop()
    await (await import('./historians.js')).openHistorians(el,{
      play:id=>routes.play(id),
      visit:async key=>{const row=(await records()).find(r=>r[0]+' '+r[9]===key);if(row)await visit(row,'ģ')},
      async show(key){
        await routes.toMap(true,'ģ')
        closeCard()
        if(area.value!=='ģ'){
          area.value='ģ'
          area.dispatchEvent(new Event('change',{bubbles:true}))
          await enter()
        }
        ;(await import('./historiansMap.js')).showHistorian(key)
      }
    },start)
  }
  // The life of an inventor, or one of the works, on the map of the inventors.
  async function showPerson(key,work){
    leaving()
    await routes.toMap(true,'ŝ')
    stop()
    closeCard()
    gallery?.close()
    if(area.value!=='ŝ'){
      area.value='ŝ'
      area.dispatchEvent(new Event('change',{bubbles:true}))
      await enter()
    }
    ;(await import('./inventorsMap.js')).showInventor(key,work)
  }
  // Events before and after an invention, and the themes to which it belongs.
  async function connections(section,row,ties,follow){
    const [all,ships,models]=await Promise.all([records(),read('event-ships').catch(()=>({})),read('event-models').catch(()=>({}))]),box=make('div')
    if(!section.isConnected||section.querySelector('h2')?.textContent!==title(row))return
    box.className='connected'
    if(ties){
      box.append(make('strong',t('Connected with','Verbunden mit')))
      for(const [i,en,de] of [...ties].sort((a,b)=>a[0]-b[0])){
        const b=make('button'),other=all[i]
        line(b,other)
        b.lastChild.lastChild.textContent=date(other)+' · '+t(en,de)
        b.onclick=()=>follow(other)
        box.append(b)
      }
    }
    for(const [heading,found] of [[t('Ships in the register','Schiffe im Register'),ships],[t('Models in 3D','Modelle in 3D'),models]]){
      const those=found[row[0]+' '+row[9]]
      if(!those?.length)continue
      const list=make('div'),more=make('details')
      list.className='campaigns'
      more.append(make('summary',heading+' · '+those.length),list)
      more.open=those.length<=5
      more.ontoggle=()=>{
        if(!more.open||list.childElementCount)return
        for(const [id,en,de,picture] of those){
          const b=make('button',t(en,de))
          if(picture){
            b.className='modelLink'
            b.prepend(Object.assign(new Image(64,43),{src:picture,alt:'',loading:'lazy'}))
          }
          b.onclick=()=>openLink('#ships?ship='+encodeURIComponent(id))
          list.append(b)
        }
      }
      box.append(more)
    }
    // A shared place or date does not imply a causal connection.
    const skip=new Set([row,...(ties||[]).map(([i])=>all[i])])
    const same=all.filter(r=>!skip.has(r)&&r[7]===row[7]&&Math.abs(r[5]-row[5])<.2&&Math.abs(r[6]-row[6])<.2)
      .sort((a,b)=>Math.abs(a[0]-row[0])-Math.abs(b[0]-row[0])||byRank(a,b)).slice(0,3)
    const year=all.slice(firstFrom(all,row[0]),firstFrom(all,row[0]+1))
      .filter(r=>!skip.has(r)&&r[7]!==row[7]&&r[3]!==row[3]).sort(byRank).slice(0,2)
    for(const [heading,others] of [[t('At the same place','Am selben Ort'),same],[t('Elsewhere that year','Im selben Jahr an anderen Orten'),year]]){
      if(!others.length)continue
      const group=make('details')
      group.append(make('summary',heading))
      for(const other of others){
        const b=make('button')
        line(b,other)
        b.onclick=()=>visit(other,other[2]===ART?ART:'A')
        group.append(b)
      }
      box.append(group)
    }
    const themes=areas.filter(({id})=>row[2].includes(id)&&!'AUM'.includes(id)&&id!==area.value)
    if(themes.length){
      const list=make('div')
      list.className='campaigns'
      list.append(...themes.map(({id,name})=>{
        const b=make('button',t(...name))
        b.onclick=()=>visit(row,id)
        return b
      }))
      box.append(make('strong',t('Part of these themes','Teil dieser Themen')),list)
    }
    if(box.childElementCount)section.querySelector(':scope>a[target]').before(box)
  }
  // Leads from an event to its page in the gallery of specials: the technical drawing of a machine, or the engine that runs.
  function special(p,key,Icon,...words){
    const links=Object.assign(make('div'),{className:'battleLinks'}),open=make('button',t(...words))
    open.prepend(createElement(Icon))
    open.onclick=()=>openGallery('specials',key)
    links.append(open)
    p.before(links)
  }
  // The castles in 3D at which an event happened.
  async function castles(section,p,row){
    const {castlesOf}=await import('./castleNear.js'),found=await castlesOf(row)
    if(!found.length||!section.isConnected||section.querySelector('h2')?.textContent!==title(row))return
    const links=Object.assign(make('div'),{className:'battleLinks'})
    for(const c of found){
      const a=Object.assign(make('a'),{href:c.link})
      a.append(createElement(Rotate3d),found.length>1?t(...c.name):t('See the place in 3D','Den Ort in 3D ansehen'))
      links.append(a)
    }
    p.before(links)
  }
  // The machines among the events on steam engine, diesel engine and rockets.
  async function original(section,p,row){
    const machines=(await (await fetch('./specials/specials.json',{cache:'no-cache'})).json()).flatMap(s=>s.at(-1))
    if(!section.isConnected||!machines.some(m=>m[0]===row[0]&&m[1]===row[9]))return
    special(p,row,DraftingCompass,'Technical drawing','Technische Zeichnung')
  }
  // The flight of a Moon mission, satellite or Mercury capsule in 3D.
  async function moonFlight(section,p,row){
    const {missions}=await (await fetch('./moon/missions.json')).json(),m=missions.find(m=>m.e[0]===row[0]&&m.e[1]===row[9])
    if(!m||!section.isConnected)return
    const links=Object.assign(make('div'),{className:'battleLinks'})
    for(const [icon,text,end] of [[Rocket,t('Watch the flight','Flug ansehen'),'&fly'],...m.at?[[MoonIcon,t('Landing site','Landeplatz'),'']]:[]]){
      const a=Object.assign(make('a'),{href:'#moon?mission='+m.id+end})
      a.append(createElement(icon),text)
      links.append(a)
    }
    p.before(links)
  }
  // follow opens an event that belongs to this one.
  async function note(section,row,follow=visit){
    section.innerHTML='<small></small><h2></h2><p></p><div class="tripLinks" hidden><button class="followRoute" hidden></button><a class="openRoute" hidden></a></div><a target="_blank" rel="noopener" hidden></a>'
    const c=categories[row[3]]
    section.style.setProperty('--tone',c[2])
    wear(section,moodAt(row[0],row[5],row[6]))
    section.querySelector('small').textContent=date(row)+' · '+place(row)+' · '+t(...c)
    section.querySelector('h2').textContent=title(row)
    const p=section.querySelector('p'),a=section.querySelector('a[target]')
    p.textContent='…'
    if(row[3]==='t')p.before(Object.assign(make('p',t('A saga tells this. It is not proven to have happened.','Das erzählt eine Saga. Dass es so geschah, ist nicht belegt.')),{className:'sagaNote'}))
    const battle=battleOf(row)
    if(battle){
      const links=Object.assign(make('div'),{className:'battleLinks'}),from=phaseOf(battle,row),phase=from?'?phase='+from:''
      const button=(icon,text,href,className='')=>{
        const a=Object.assign(make('a'),{href,className})
        a.append(createElement(icon),text)
        links.append(a)
      }
      button(battle.sea?Anchor:Swords,t('View the battle','Schlacht ansehen'),'#'+battle.id+phase)
      button(Rotate3d,'3D','#'+battle.id+'-3d'+phase,'proSign')
      // Above the text, where a small phone card shows it without scrolling.
      p.before(links)
    }
    const voyage=voyageOf(row)
    if(voyage){
      const links=Object.assign(make('div'),{className:'battleLinks'}),follow=make('button',t(...voyage.label))
      follow.prepend(createElement(Play))
      follow.onclick=()=>playVoyage(voyage)
      links.append(follow)
      p.before(links)
    }
    try{
      const data=await read('notes-'+row.note[0])
      if(!section.isConnected)return
      const [en,de,url,source,route,picture,ties]=data[row.note[1]]
      p.textContent=t(en,de)
      a.hidden=false
      a.href=url
      a.textContent=(source?source+' · ':'')+new URL(url).hostname.replace(/^www\./,'')+' ↗︎'
      const [plates,details]=picture?await Promise.all([platesOf(row[0],row[9]),detailsOf(row[0],row[9])]):[[],[]]
      if(!section.isConnected)return
      // The original says more than the simplified drawing. It stands below the text, as it needs an explanation.
      if(plates.length)p.after(...plates)
      else if(picture)p.before(drawing(picture,row))
      a.before(...details.map((text,i)=>{
        const box=make('div')
        box.className='inventionMore'
        box.append(make('strong',i?t('What followed','Was daraus wurde'):t('How it works','So funktioniert es')),make('p',t(...text)))
        return box
      }))
      if(row[2].includes(ART))artworks(section,row)
      const engine=engines.find(({event})=>event===row[0]+row[9])
      if(engine&&!section.closest('.specialPage'))special(p,engine.id,Cog,'See it at work','Maschine in Bewegung')
      if(/[ŧđř]/.test(row[2])&&!section.closest('.specialPage'))original(section,p,row)
      if(row[2].includes('ŏ'))moonFlight(section,p,row)
      if(/[ãúïYVE6I]/.test(row[2]))castles(section,p,row).catch(console.warn)
      if(row[2].includes('ś')){
        const links=Object.assign(make('div'),{className:'battleLinks'}),a=Object.assign(make('a'),{href:'#science?entry='+encodeURIComponent(row[0]+' '+row[9])})
        a.append(createElement(FlaskConical),t('In the science section','Im Bereich Wissenschaft'))
        links.append(a)
        section.querySelector(':scope>a[target]').before(links)
      }
      if(row[2].includes('ŝ'))inventors(section,row)
      if(row[2].includes('ģ'))told(section,row)
      connections(section,row,ties,follow)
      families(section,row)
      if(!route)return
      const links=section.querySelector('.tripLinks'),page=links.querySelector('.openRoute')
      const journey=section.querySelector('.followRoute')
      journey.hidden=false
      journey.replaceChildren(createElement(Play),t('Follow the journey','Reise verfolgen'))
      journey.onclick=()=>{stop();routes.play(route)}
      // The same expedition with all its stops in Discovering the World.
      page.append(row[3]==='x'?t('All stops','Alle Stationen'):'')
      const where=make('small','Discovering the World')
      where.append(createElement(ArrowRight))
      page.append(where)
      page.href='#forster?route='+route
      page.hidden=links.hidden=false
      page.onclick=e=>{e.preventDefault();stop();routes.open(route)}
      if(row[3]!=='x')routes.title(route).then(name=>{page.prepend(name)})
      if(row===selected&&trail!==route){trail=route;routes.show(route)}
    }catch{p.textContent=t('Entry unavailable','Eintrag nicht verfügbar')}
  }
  // The lower strip shows every matching event with the visible years marked.
  // The lanes above it show those years, one lane for each category.
  const extent=()=>[scope[0]?.[0]??-1,scope.at(-1)?.[0]??1]
  const span=()=>range||extent()
  function surface(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2)
    if(!w||!h)return
    canvas.width=Math.round(w*dpr)
    canvas.height=Math.round(h*dpr)
    const ctx=canvas.getContext('2d')
    ctx.scale(dpr,dpr)
    ctx.font='10px "Inter Variable",sans-serif'
    ctx.textBaseline='middle'
    return {ctx,w,h}
  }
  function clip(ctx,label,width){
    if(ctx.measureText(label).width<=width)return label
    while(label&&ctx.measureText(label+'…').width>width)label=label.slice(0,-1)
    return label.trimEnd()+'…'
  }
  let laneView
  function paintLanes(){
    const view=surface(lanes)
    if(!view)return
    const {ctx,w,h}=view,wide=w>560&&h>100,left=wide?112:0,top=wide?18:0,foot=14
    // The lane of the sagas is there only when the visible years have one.
    const kinds=Object.entries(categories).filter(([id])=>id!=='t'||ranked.some(r=>r[3]==='t')),lane=(h-top-foot)/kinds.length
    const [lo,hi]=span(),x=timeScale(lo,hi,w-left-8),at=y=>left+4+x(y)
    laneView={x,left:left+4,top,lane,kinds}
    ctx.fillStyle=ink('--muted')
    ctx.textAlign='center'
    for(const y of rows.length?ticks(lo,hi,x):[]){
      const label=fmt(y),half=ctx.measureText(label).width/2
      ctx.fillText(label,Math.max(left+half,Math.min(w-half,at(y))),h-6)
      ctx.fillRect(at(y),top,.5,h-top-foot)
    }
    ctx.textAlign='left'
    const stripes=[ink('--stripe'),ink('--stripe2')]
    kinds.forEach(([,c],i)=>{
      const y=top+i*lane
      ctx.fillStyle=stripes[i%2]
      ctx.globalAlpha=.75
      ctx.fillRect(left,y,w-left,lane)
      ctx.globalAlpha=1
      ctx.fillStyle=readable(c[2])
      if(wide)ctx.fillText(clip(ctx,t(...c),left-10),0,y+lane/2+.5)
    })
    const seen=new Set(),order=kinds.map(([id])=>id)
    for(const row of ranked){
      const i=order.indexOf(row[3]),px=Math.round(at(row[0]))
      if(seen.has(i*1e5+px))continue
      seen.add(i*1e5+px)
      const size=lane*[.45,.65,.95][row[4]]
      ctx.fillStyle=readable(kinds[i][1][2])
      ctx.globalAlpha=row[4]===2?1:.6
      ctx.fillRect(px-1,top+i*lane+(lane-size)/2,2,size)
    }
    ctx.globalAlpha=1
    if(wide)for(const label of labelled=pickLabels(ranked,x,w-left-8)){
      const text=clip(ctx,title(label.row),128)
      ctx.fillStyle=readable(categories[label.row[3]][2])
      ctx.fillText(text,Math.max(left,Math.min(w-ctx.measureText(text).width,label.left+left+4+68-ctx.measureText(text).width/2)),7)
      ctx.fillRect(at(label.row[0])-.5,14,1,4)
    }
    if(selected){
      ctx.fillStyle=shade('#b77500','#f0b840')
      ctx.fillRect(at(selected[0])-1,top-3,2,h-top-foot+6)
    }
  }
  function paintOverview(){
    const view=surface(overview)
    if(!view||!scope.length)return
    const {ctx,w,h}=view,x=timeScale(...extent(),w),bins=new Map()
    for(const row of scope){
      const i=Math.min(Math.floor(x(row[0])/5),Math.ceil(w/5)-1),bin=bins.get(i)||[0,0]
      bin[0]++
      if(row[4]===2)bin[1]++
      bins.set(i,bin)
    }
    const max=Math.max(...[...bins.values()].map(b=>b[0])),accent=ink('--accent'),pale=ink('--pale')
    for(const [i,counts] of bins)counts.forEach((n,j)=>{
      const tall=n?2+(h-4)*Math.sqrt(n/max):0
      ctx.fillStyle=j?accent:pale
      ctx.fillRect(i*5,h-tall,4,tall)
    })
    const [a,b]=span().map(x)
    ctx.fillStyle=ink('--veil')
    ctx.fillRect(0,0,a,h)
    ctx.fillRect(b,0,w-b,h)
    ctx.strokeStyle=accent
    ctx.lineWidth=1.5
    ctx.strokeRect(Math.max(1,a),1,Math.min(w-1,b)-Math.max(1,a),h-2)
    ctx.fillStyle=accent
    for(const edge of [Math.max(2,a),Math.min(w-2,b)])ctx.fillRect(edge-2,h/2-7,4,14)
  }
  // The family trees cover Europe since 324.
  function rulingYear(){
    const [lo,hi]=span(),[lon,lat]=region().view
    return hi<324||lon<-25||lon>45||lat<34?null:Math.round((Math.max(324,lo)+Math.min(hi,new Date().getFullYear()))/2)
  }
  // Leads from an event to the family trees of the rulers that it names.
  let rulers
  async function families(section,row){
    rulers??=fetch('./genealogy/links.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('genealogy');return r.json()}).catch(()=>{rulers=null;return {}})
    const found=(await rulers)[row[0]+' '+row[9]]
    if(!found||!section.isConnected)return
    const box=make('div'),list=make('div')
    box.className='connected'
    list.className='campaigns'
    list.append(...found.map(([id,en,de,own])=>{
      const b=make('button',t(en,de)+(own&&own!==t(en,de)?' · '+own:''))
      b.prepend(createElement(Crown))
      b.onclick=()=>{stop();openLink('#genealogy?person='+id)}
      return b
    }))
    box.append(make('strong',t('Family trees','Stammbäume')),list)
    section.querySelector(':scope>a[target]').before(box)
  }
  function heading(){
    lens.sync(span(),extent())
    q('familyTrees').hidden=!rulingYear()
    q('eraReset').disabled=!range
    offerRails();offerFaiths();offerIce();offerMoon();offerLayers()
    introduce()
    dock.querySelector('strong').textContent=scope.length?[...new Set(span())].map(fmt).join(' – '):'—'
    count.textContent=rows.length+t(' events · ',' Ereignisse · ')+placeCount+t(' places',' Orte')
  }
  // Apply the visible years. Everything is in memory, so this follows a drag.
  // A map can keep to some events of its region, such as those of one person, given as year and English title.
  let own=null
  function only(events){
    own=events&&{area:area.value,events:new Set(events)}
    slice()
  }
  function slice(){
    moved()
    const [lo,hi]=span()
    rows=range?scope.slice(firstFrom(scope,lo),firstFrom(scope,hi+1)):scope
    if(own?.area===area.value)rows=rows.filter(r=>own.events.has(r[0]+' '+r[9]))
    rows.forEach((row,i)=>{row.index=i})
    ranked=[...rows].sort(byRank)
    placeCount=new Set(rows.map(r=>r[5]+','+r[6])).size
    levels.clear()
    if(listed||routed||focus&&!selected||selected&&rows[selected.index]!==selected)closeCard()
    page=selected?Math.floor(selected.index/24):0
    heading()
    relist()
    play.disabled=scrub.disabled=!rows.length
    q('eraPrev').disabled=!selected?.index
    q('eraNext').disabled=!rows.length||selected===rows.at(-1)
    scrub.max=Math.max(0,rows.length-1)
    if(!selected)scrub.removeAttribute('aria-valuetext')
    seek(selected?.index||0)
    tune()
    paintOverview()
    draw()
  }
  function setRange(lo,hi){
    preset=false
    const [first,last]=extent()
    lo=Math.max(first,Math.round(lo))||1
    hi=Math.min(last,Math.round(hi))||-1
    range=lo<=first&&hi>=last||hi<lo?null:[lo,hi]
    slice()
  }
  async function filter(){
    stop()
    closeCard()
    const token=++version,terms=normalize(search.value.trim()).split(/\s+/)
    count.textContent='…'
    try{
      const all=await records()
      if(token!==version)return
      every=all
      const covered=covering(area.value)
      const wanted=(r,art)=>r[2]===ART&&(art||chosen.has(ART))||(r[2]!==ART||area.value===ART)&&(chosen.has('')||chosen.has(r[3])||chosen.has('b')&&r[3]==='w')
      markTopics()
      const matching=art=>all.filter(r=>(area.value==='A'||r[2].includes(area.value)||(r[2].includes('9')||r[2]===ART)&&covered(r))&&wanted(r,art)&&(!major.checked||r[4]===2)&&terms.every(w=>r.text.includes(w)))
      scope=matching(false)
      // A search for a painter or composer finds the works even while their button is off.
      if(!scope.length&&terms[0])scope=matching(true)
      if(range&&!stages.plan&&(!scope.length||range[1]<extent()[0]||range[0]>extent()[1]))range=null
      slice()
      // On a phone the list lies below the map, so the first results come into view.
      if(sought){pages.reveal(results.children[2]||results.lastElementChild);toFound()}
      sought=false
    }catch(e){count.textContent=t('Could not load timeline','Zeitleiste nicht verfügbar');console.error(e)}
  }
  // Moves the visible years as a whole, up to the first or last event.
  function shift([lo,hi],by){
    const [first,last]=extent(),wide=hi-lo,from=Math.max(first,Math.min(last-wide,Math.round(lo+by)))
    setRange(from,from+wide)
  }
  // The whole timeline has nowhere to move, so it first narrows to a century around this year.
  function century(year){
    const [first,last]=extent(),from=Math.max(first,Math.min(last-100,Math.round(year)-50))
    if(last-first>100)setRange(from,from+100)
  }
  function scale([lo,hi],year,by){
    const wide=Math.max(4,(hi-lo)*by),part=(year-lo)/(hi-lo||1)
    setRange(year-part*wide,year+(1-part)*wide)
  }
  // The lanes scroll like a page: a finger, the mouse or the trackpad moves the years, two fingers zoom.
  const touches=new Map()
  let grab=null,gliding=0,dragged=false,queued=0
  function halt(){
    cancelAnimationFrame(gliding)
    cancelAnimationFrame(queued)
    gliding=queued=0
  }
  function hold(){
    const [a,b]=[...touches.values()],[lo,hi]=span(),year=laneView.x.invert((b?(a+b)/2:a)-laneView.left)
    grab={at:b?(a+b)/2:a,apart:b?Math.abs(a-b)||1:0,years:[lo,hi],year,trace:[]}
  }
  function follow(){
    queued=0
    const [a,b]=[...touches.values()],width=lanes.clientWidth-laneView.left
    if(!grab||!scope.length)return
    if(b)return scale(grab.years,grab.year,grab.apart/Math.max(12,Math.abs(a-b)))
    if(!range){
      century(grab.year)
      grab.years=span();grab.at=a
      return
    }
    shift(grab.years,(grab.at-a)/width*(grab.years[1]-grab.years[0]))
  }
  lanes.addEventListener('pointerdown',e=>{
    if(!laneView||e.button)return
    halt()
    if(!touches.size)dragged=false
    touches.set(e.pointerId,pointer(e,lanes))
    hold()
  })
  lanes.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId))return
    const x=pointer(e,lanes)
    if(!dragged){
      if(touches.size<2&&Math.abs(x-grab.at)<6)return
      dragged=true
      stop()
      for(const id of touches.keys())lanes.setPointerCapture(id)
    }
    touches.set(e.pointerId,x)
    grab.trace=[...grab.trace.filter(([time])=>e.timeStamp-time<90),[e.timeStamp,x]]
    queued||=requestAnimationFrame(follow)
  })
  function letGo(e){
    if(!touches.delete(e.pointerId))return
    if(touches.size)return hold()
    if(queued){cancelAnimationFrame(queued);queued=0}
    const [first,last]=[grab.trace[0],grab.trace.at(-1)],time=last?last[0]-first[0]:0
    let speed=time>15&&e.type==='pointerup'&&e.timeStamp-last[0]<60?(last[1]-first[1])/time:0
    if(!dragged||!range||Math.abs(speed)<.15||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    // The years glide on after a quick swipe.
    const years=span(),width=lanes.clientWidth-laneView.left
    let moved=0,before=performance.now()
    const glide=now=>{
      const gap=Math.min(50,now-before)
      before=now
      moved-=speed*gap
      speed*=Math.exp(-gap/325)
      shift(years,moved/width*(years[1]-years[0]))
      gliding=visible&&Math.abs(speed)>.03?requestAnimationFrame(glide):0
    }
    gliding=requestAnimationFrame(glide)
  }
  lanes.addEventListener('pointerup',letGo)
  lanes.addEventListener('pointercancel',letGo)
  // Whole years would swallow small wheel steps, so these add up until they reach the next one.
  let rolled=0
  dock.addEventListener('wheel',e=>{
    if(!scope.length||!laneView)return
    e.preventDefault()
    stop();halt()
    const unit=e.deltaMode?e.deltaMode===1?16:100:1,delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*unit
    const year=laneView.x.invert(pointer(e,lanes)-laneView.left)
    if(e.ctrlKey||e.metaKey)return scale(span(),year,Math.exp(Math.max(-150,Math.min(150,delta))*.01))
    if(!range)return century(year)
    const years=span()
    rolled+=delta/lanes.clientWidth*(years[1]-years[0])*.6
    const by=Math.trunc(rolled)
    if(by){rolled-=by;shift(years,by)}
  },{passive:false})
  function pointer(event,canvas){
    return event.clientX-canvas.getBoundingClientRect().left
  }
  function nearest(event){
    const {x,left,top,lane,kinds}=laneView
    const px=pointer(event,lanes)-left,y=event.clientY-lanes.getBoundingClientRect().top
    if(y<top){
      const label=labelled.find(l=>px>=l.left&&px<=l.left+136)
      if(label)return label.row
    }
    const id=kinds[Math.max(0,Math.min(kinds.length-1,Math.floor((y-top)/lane)))][0]
    let best,near=9
    for(const row of ranked){
      const gap=Math.abs(x(row[0])-px)+(row[3]===id?0:6)
      if(gap<near){near=gap;best=row}
    }
    return best
  }
  lanes.onpointermove=e=>{
    if(touches.size)return
    const row=rows.length&&nearest(e)
    lanes.title=row?date(row)+' · '+title(row):''
    lanes.style.cursor=row?'pointer':''
  }
  lanes.onclick=e=>{
    stop()
    if(dragged){dragged=false;return}
    if(rows.length)choose(nearest(e))
  }
  overview.onpointerdown=e=>{
    if(!scope.length)return
    stop()
    const x=timeScale(...extent(),overview.clientWidth),start=pointer(e,overview)
    let [a,b]=span().map(x)
    const grip=!range?'new':Math.abs(start-a)<9?'from':Math.abs(start-b)<9?'to':start>a&&start<b?'move':'new'
    let frame,to=start
    const apply=()=>{
      frame=0
      if(grip==='from')setRange(x.invert(Math.min(to,b-4)),x.invert(b))
      else if(grip==='to')setRange(x.invert(a),x.invert(Math.max(to,a+4)))
      else if(grip==='move'){
        const by=Math.max(-a,Math.min(overview.clientWidth-b,to-start))
        setRange(x.invert(a+by),x.invert(b+by))
      }else if(Math.abs(to-start)>4)setRange(x.invert(Math.min(start,to)),x.invert(Math.max(start,to)))
    }
    overview.setPointerCapture(e.pointerId)
    overview.onpointermove=move=>{
      to=Math.max(0,Math.min(overview.clientWidth,pointer(move,overview)))
      frame||=requestAnimationFrame(apply)
    }
    overview.onpointerup=overview.onpointercancel=()=>{
      overview.onpointermove=null
      cancelAnimationFrame(frame)
      if(Math.abs(to-start)>4)apply()
      else if(grip==='new'){
        // A tap moves the visible years there.
        const year=x.invert(start),[lo,hi]=span()
        if(range)shift([lo,hi],year-(lo+hi)/2)
        else century(year)
      }
    }
  }
  overview.onkeydown=e=>{
    const move={ArrowLeft:-1,ArrowRight:1}[e.key],zoom={'+':.7,'=':.7,'-':1.4}[e.key]
    if(!move&&!zoom||!scope.length)return
    e.preventDefault()
    const x=timeScale(...extent(),1000),[a,b]=span().map(x),wide=b-a
    const size=Math.min(1000,Math.max(8,wide*(zoom||1)))
    const from=Math.max(0,Math.min(1000-size,(a+b-size)/2+(move||0)*wide/5))
    setRange(x.invert(from),x.invert(from+size))
  }
  const repaint=()=>{if(visible){paintLanes();paintOverview()}}
  new ResizeObserver(repaint).observe(dock)
  onScheme(repaint)
  const pool=[],levels=new Map()
  let zoom=1
  // A group opens as a list. The map also moves closer where that separates a large one.
  function open(button){
    stop()
    tip.hidden=true
    const items=button.group,{point,angle}=spread(items)
    const closer=Math.min(closest(...point)*2/3,zoom*Math.max(1.8,Math.min(6,.34*Math.min(map.clientWidth,map.clientHeight)/(angle*button.scale))))
    if(items.length===1)return pick(items[0],focus?items:null)
    const ordered=[...items].sort(focus?(a,b)=>a[0]-b[0]:(a,b)=>a.index-b.index)
    if(items.includes(selected))return choose(selected,ordered,false)
    closeCard(true)
    listed=ordered
    card.style.removeProperty('--tone')
    showCard(ordered)
    if(items.length>12&&angle*button.scale*closer/zoom>60)camera(...point,closer)
  }
  function showTip({x,y}){
    tip.hidden=false
    const w=tip.offsetWidth,h=tip.offsetHeight
    tip.style.left=Math.max(8,Math.min(map.clientWidth-w-8,x-w/2))+'px'
    tip.style.top=(y>h+28?y-h-22:y+22)+'px'
  }
  // Short information on the town under the mouse. The same town again changes nothing.
  let peeked
  function peek(town){
    if(peeked?.about.place===town?.about.place&&!(town&&tip.hidden))return
    peeked=town
    tip.hidden=true
    if(town)townRecord(town.about.place).then(record=>{
      if(peeked!==town)return
      tip.replaceChildren(make('strong',t(...town.about.names)),make('small',townLine(record,t(...town.about.names))))
      tip.style.setProperty('--tone',town.about.colour)
      showTip(town.mark)
    })
  }
  function hint(button){
    const r=button.row,n=button.group.length
    tip.replaceChildren(make('small',date(r)+' · '+place(r)),make('strong',title(r)))
    if(n>1)tip.append(make('small',t('and '+(n-1)+' more nearby · click for the list','und '+(n-1)+' weitere in der Nähe · Klick öffnet die Liste')))
    tip.style.setProperty('--tone',categories[r[3]][2])
    showTip(button.spot)
  }
  function marker(){
    const button=make('button')
    button.onclick=()=>open(button)
    button.onpointerenter=e=>{if(e.pointerType==='mouse')hint(button)}
    button.onfocus=()=>{if(button.matches(':focus-visible'))hint(button)}
    button.onpointerleave=button.onblur=()=>{tip.hidden=true}
    markers.append(button)
    pool.push(button)
    return button
  }
  function compareBattles(ctx,view){
    const y=view.years[1]
    ctx.save()
    for(const row of scope.slice(firstFrom(scope,y),firstFrom(scope,y+1))){
      if(!['b','w'].includes(row[3]))continue
      const [x,p,z]=screenPoint([row[5],row[6]],view)
      if(z<=0||x<0||x>view.w||p<0||p>view.h)continue
      ctx.fillStyle=categories[row[3]][2];ctx.strokeStyle='#fff';ctx.lineWidth=1.5
      ctx.beginPath();ctx.arc(x,p,5,0,Math.PI*2);ctx.fill();ctx.stroke()
      tappable(view,{names:row.slice(9,11),years:[y,y],event:y+' '+row[9]},{box:[x-8,p-8,x+8,p+8]})
    }
    ctx.restore()
  }
  function render(view,n,k,ctx){
    const {w,h,globe,projection}=view,{place:locate}=begin(ctx,view),at=[0,0,0]
    if(routeCount!==n)routeLabel(n)
    if(k!==zoom)tip.hidden=true
    zoom=k
    const scale=projection.scale(),size=zoomStep(scale,44)
    if(!levels.has(size))levels.set(size,cluster(focus||ranked,size))
    const shown=[]
    // Where the towns of the map tell the events themselves, only the chosen one lies over them.
    const [west,south,east,north]=region().clear||[]
    let i=0
    // The ships of a campaign that plays stay free of events.
    for(const group of days.on()?[]:levels.get(size)){
      const {point,items}=group
      const chosen=!!selected&&items.includes(selected)
      if(!chosen&&point[0]>west&&point[0]<east&&point[1]>south&&point[1]<north)continue
      const spot=chosen?{points:[selected[5],selected[6]]}:group
      group.points??=point
      locate(vectors(spot,globe),0,at)
      const [x,y,front]=at
      if(front<0||x<0||x>w||y<0||y>h)continue
      const b=pool[i++]||marker(),r=chosen?selected:items[0],c=categories[r[3]],many=items.length>1&&!chosen
      const wide=many?Math.round(20+1.5*Math.log2(items.length)):chosen?26:[13,20,24][r[4]]
      b.hidden=false
      b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)'
      b.spot={x,y}
      b.half=wide/2
      b.scale=scale
      shown.push({x,y,r,chosen,alone:items.length===1,half:wide/2,weight:chosen?1e9:r[4]*1e4+items.length})
      if(b.group===items&&b.row===r&&b.chosen===chosen&&b.language===language)continue
      Object.assign(b,{group:items,row:r,chosen,language})
      b.setAttribute('aria-label',date(r)+' · '+title(r)+' · '+place(r)+(items.length>1?' (+'+(items.length-1)+')':''))
      b.style.setProperty('--size',wide+'px')
      b.className=(many?'many':chosen?'chosen':'')+(!many&&r[3]==='t'?' saga':'')
      if(many){
        // The ring shows how the group divides into topics.
        group.ring??=mix(items).map(([id,from,to])=>`${categories[id][2]} ${from}turn ${to}turn`).join()
        b.style.background=`conic-gradient(${group.ring})`
        b.replaceChildren(make('span',items.length>999?'999+':String(items.length)))
      }else{
        b.style.background=c[2]
        b.replaceChildren(...(r[4]||chosen?[createElement(c[3])]:[]))
        if(chosen&&items.length>1)b.append(make('b',String(items.length)))
      }
    }
    for(;i<pool.length;i++)pool[i].hidden=true
    return names(ctx,shown,w,h)
  }
  // Name the places of the most important markers wherever the text fits.
  // Close up the site counts, further out the town: “Paris · Temple”.
  // Returns the areas in use so that a map below can keep its names clear of them.
  function names(ctx,shown,w,h){
    const boxes=shown.map(({x,y,half})=>[x-half-2,y-half-2,x+half+2,y+half+2])
    tags=[]
    boxes.push([0,0,90,100],[w-70,h-250,w,h],[0,h-36,250,h])
    ctx.textBaseline='middle'
    ctx.lineJoin='round'
    // Among the castles the names stay as quiet as those of castlesMap.js.
    const castles=area.value==='ã'
    for(const {x,y,r,chosen,alone,half} of shown.sort((a,b)=>b.weight-a.weight)){
      if(!r[4]&&zoom<9&&!chosen)continue
      ctx.font=(chosen||r[4]===2?'650':'550')+' '+(castles?10.5:11.5)+'px "Inter Variable",sans-serif'
      // Among the inventors a single invention goes by its own name.
      const named=area.value==='ŝ'&&r[2].includes('9')&&(chosen||alone)
      const label=clip(ctx,named?title(r):placeLabel(place(r),zoom>400),named?170:130),wide=ctx.measureText(label).width
      for(const [left,mid] of [[x+half+5,y],[x-half-5-wide,y],[x-wide/2,y+half+10],[x-wide/2,y-half-10]]){
        const box=[left-3,mid-8,left+wide+3,mid+8]
        if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>h-2)continue
        if(boxes.some(([a,b,c,d])=>box[0]<c&&box[2]>a&&box[1]<d&&box[3]>b))continue
        box.text=label
        boxes.push(box)
        tags.push({x,y,half,r,box})
        ctx.strokeStyle=castles?landGlow(.75):'#f7fbf4d9';ctx.lineWidth=castles?3:3.2;ctx.strokeText(label,left,mid)
        ctx.fillStyle='#16302a';ctx.fillText(label,left,mid)
        break
      }
    }
    ctx.textBaseline='alphabetic'
    return boxes
  }
  let quiet=false,routesBefore=true,entered='A'
  function enter(){
    entered=area.value
    if(search.value.trim())pages.open('events')
    stages.close()
    days.close()
    relatives()
    // Years that the person chose stay when they turn to the whole world.
    const kept=area.value==='A'&&!preset&&range
    preset=!kept&&!search.value.trim()&&!!region().years
    range=search.value.trim()?null:kept||region().years||null
    // The routes of every army and ship would lie over the works, so this theme begins without them.
    if((area.value===ART)!==quiet){
      quiet=!quiet
      if(quiet)routesBefore=allRoutes.checked
      allRoutes.checked=!quiet&&(routesBefore||allRoutes.checked)
    }
    home()
    return filter()
  }
  area.onchange=()=>{leaving();return enter()}
  topics.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    toggleTopic(button.dataset.topic)
    filter()
  }
  major.onchange=filter
  // A second switch beside the years, only there once they reach the first railways.
  function offerRails(){
    const button=q('eraRails')
    button.hidden=!scope.length||span()[1]<1825
    button.setAttribute('aria-pressed',allRails.checked)
    button.ariaLabel=t('Railways','Eisenbahnen')
    button.title=allRails.checked?t('Hide the railways','Eisenbahnen ausblenden'):t('Show the railways as they were built','Eisenbahnen nach Baujahr zeigen')
  }
  q('eraRails').onclick=()=>allRails.click()
  // The confessions of Europe, for the years from the Reformation to 1700.
  function offerFaiths(){
    const there=scope.length&&faithYear(span()),chosen={protestant:protestants.checked,catholic:catholics.checked}
    q('faithSwitches').hidden=!there
    const kinds=there?Object.keys(faithNames).map(Number).filter(k=>k===1?chosen.catholic:k===5?chosen.protestant||chosen.catholic:chosen.protestant):[],key=q('faithKey')
    key.hidden=!kinds.length
    key.replaceChildren(...kinds.map(k=>{
      const s=make('span',t(...faithNames[k]))
      s.style.setProperty('--tone',faithTones[k]||'repeating-linear-gradient(90deg,'+[chosen.protestant&&faithTones[2],chosen.catholic&&faithTones[1]].map((c,i)=>`${c||'transparent'} ${i*4}px ${i*4+4}px`).join()+')')
      return s
    }))
  }
  // The ice of the poles, for the themes that reach so far north or south.
  const offerMoon=()=>moon.show(scope.length?span():null,area.value==='ŏ')
  const offerIce=()=>frost.show(scope.length&&(area.value==='A'||polar(maps.find(m=>m.area?.id===area.value)))?span():null)
  // The rows of the layers. A key stands there only while its layer is on and has something to show in the visible years.
  let layers=null
  function offerLayers(){
    const years=scope.length?span():null
    panel.classList.toggle('noRoutes',!allRoutes.checked)
    europeRoads.parentElement.hidden=Boolean(layers&&!layers.roads.childElementCount)
    allRails.parentElement.hidden=Boolean(layers&&!layers.rails.childElementCount)
    q('roadBody').hidden=!layers||!europeRoads.checked||europeRoads.parentElement.hidden
    q('railBody').hidden=!layers||!allRails.checked||allRails.parentElement.hidden
    q('roadBody').classList.toggle('unseen',Boolean(years)&&!layers?.roadsShow(years))
    q('railBody').classList.toggle('unseen',Boolean(years)&&!layers?.railsShow(years))
    for(const row of layers?.rows||[])row.follow(years)
  }
  // Sorts the buttons and keys of the map in use into the pages of the panel, or takes them away.
  function setMap(parts){
    layers=parts&&{...parts,rows:parts.monuments.filter(([part])=>part.childElementCount).map(([part,shows])=>layerRow(part,shows,t))}
    q('roadBody').replaceChildren(...layers?[layers.roads]:[])
    q('railBody').replaceChildren(...layers?[layers.rails]:[])
    q('mapLayers').replaceChildren(...layers?.rows.map(row=>row.element)||[])
    q('cityPlans').replaceChildren(...layers?[...layers.plans.childNodes]:[])
    q('noLayers').hidden=Boolean(layers)
    q('noPlans').hidden=q('cityPlans').childElementCount>0
    const siege=q('cityPlans').querySelector(':scope>.siege'),box=panel.querySelector('.mapControls')
    if(siege)fold(siege)
    box.replaceChildren(...[siege,layers?.theme].filter(Boolean))
    box.hidden=!box.childElementCount
    q('mapLinks').replaceChildren()
    if(layers){
      shorten(layers.theme,t)
      gatherLinks(layers.theme,q('mapLinks'))
    }
    offerLayers()
  }
  protestants.onchange=catholics.onchange=()=>{offerFaiths();draw()}
  allRoutes.onchange=europeRoads.onchange=allRoads.onchange=allRails.onchange=e=>{
    if(e.target.checked)sift(false)
    offerRails();offerLayers()
    // The card of a hidden route or road closes, that of a town stays.
    if(!e.target.checked&&routed?.found.some(({about})=>!about.place))closeCard()
    else draw()
  }
  smallTowns.onchange=()=>draw()
  // Someone who chooses a campaign or an expedition wants to see it.
  function showRoutes(){
    sift(false)
    allRoutes.checked=true
    offerLayers()
    draw()
  }
  function showRoads(){
    sift(false)
    europeRoads.checked=true
    offerLayers()
    draw()
  }
  // A search looks through all years unless the person chose some.
  let settling
  search.oninput=()=>{
    if(preset){range=null;preset=false}
    sift(!!search.value.trim())
    const done=filter()
    clearTimeout(settling)
    settling=setTimeout(()=>done.then(()=>{if(visible&&!selected)toFound()}),500)
  }
  // Enter opens the best match, first one whose title has the words.
  search.onkeydown=e=>{
    if(e.key!=='Enter'||!search.value.trim())return
    e.preventDefault()
    clearTimeout(settling)
    const words=normalize(search.value.trim()).split(/\s+/)
    choose(ranked.find(r=>words.every(w=>normalize(r[9]+' '+r[10]).includes(w)))||ranked[0])
  }
  q('eraReset').onclick=()=>{stop();halt();range=null;preset=false;slice()}
  q('eraPrev').onclick=()=>{stop();choose(rows[(selected?.index??0)-1])}
  q('eraNext').onclick=()=>{stop();choose(rows[(selected?.index??-1)+1])}
  q('hideEvent').onclick=()=>{stop();closeCard(true);list();q('eraPrev').disabled=true;q('eraNext').disabled=!rows.length}
  scrub.oninput=()=>{stop();choose(rows[+scrub.value])}
  play.onclick=()=>{
    if(playing)return stop()
    const turn=playing={}
    card.classList.add('playing')
    const step=async()=>{
      const row=rows[((selected?.index??-1)+1)%rows.length]
      choose(row)
      if(!row||row===rows.at(-1))return stop()
      // The time to read begins once the text is there.
      const text=await read('notes-'+row.note[0]).then(notes=>t(...notes[row.note[1]]),()=>'')
      if(playing===turn)turn.timer=setTimeout(step,readingTime(title(row)+text,4500))
    }
    play.replaceChildren(createElement(Pause),'Pause')
    step()
  }
  q('familyTrees').onclick=()=>{stop();openLink('#genealogy?year='+rulingYear()+'&area='+encodeURIComponent(area.value))}
  const closeOrders=()=>el.querySelector('.ordersOverview[open]')?.close()
  let gallery
  // Wall of inventions, inventors, fairs or specials. key opens the page of one inventor or machine, or names a special.
  async function openGallery(id,key){
    stop()
    gallery??=inventionGallery(el,{records,t,make,title,date,place,line,normalize,note,show:row=>visit(row),
      person:showPerson})
    try{await gallery.open(language,id,key)}catch(e){count.textContent=t('Could not load inventions','Erfindungen nicht verfügbar');console.error(e)}
  }
  q('allInventions').onclick=()=>{leaving();openGallery()}
  q('historyRoutes').onclick=()=>{stop();journeys()}
  q('clearRoutes').onclick=clear
  q('historyDB').onclick=async()=>{
    try{
      const res=await fetch('./history/events.sqlite')
      if(!res.ok)throw Error()
      download(await res.blob(),'Orbiseum-events.sqlite','application/vnd.sqlite3')
    }catch{count.textContent=t('Download failed','Download fehlgeschlagen')}
  }
  onLanguage(()=>{
    labels()
    if(visible){list();heading();paintLanes();if(selected)choose(selected,group,false);else{if(listed)showCard(listed);if(routed)openRoutes(routed.found,routed.current);draw()}}
  })
  // Limits the timeline to these years, or shows all of them. Returns the visible years.
  function setYears(lo,hi,keepLens=false){
    stop(keepLens)
    stages.close()
    days.close()
    preset=false
    // A link can ask for years before the events are loaded. filter() then checks them.
    range=lo&&!every.length?[lo,hi]:lo&&scope.length?[Math.max(lo,Math.min(hi,extent()[0])),Math.min(hi,Math.max(lo,extent()[1]))]:null
    slice()
    return span()
  }
  // The years of a region on the map. `at` is a longitude and latitude, with a zoom if wanted, or another region to look at.
  async function openYears(id,lo,hi,at){
    if(!areas.some(a=>a.id===id))return
    search.value=''
    allTopics()
    major.checked=false
    area.value=id
    await enter()
    if(lo!==undefined)setRange(lo,Math.max(lo,hi??lo))
    const other=areas.find(a=>a.id===at),place=at?.split(',').map(Number)
    if(other)camera(...other.view)
    else if((place?.length===2||place?.length===3)&&place.every(Number.isFinite))camera(place[0],place[1],place[2]||40)
  }
  // The ground plan of a castle in 3D, or its surroundings if it has none.
  async function openCastle(id,theme='ã'){
    const [place]=await Promise.all([import('./castleNear.js').then(m=>m.castleOnMap(id)),openYears(theme)])
    if(!visible||!place)return
    // One that was built after the years of the theme.
    if(place.from>span()[1])setRange(span()[0],place.from)
    if(place.plan)openPlan(place.plan)
    else camera(...place.points,400)
  }
  // One of the ground plans of src/plans.js, on the map of the theme.
  async function openCityPlan(id,theme){
    const [{cities}]=await Promise.all([import('./plans.js'),openYears(theme)]),plan=cities.find(c=>c.id===id)
    if(visible&&plan)openPlan(plan)
  }
  // A campaign that plays by day and hour, from its start or at one of its moments. From an earlier moment its ships sail there.
  async function openDays(id,file,voyage,moment){
    if(moment!==undefined&&days.place()?.id===voyage&&area.value===id)return days.sail(moment)
    if(area.value!==id||search.value){
      search.value=''
      area.value=id
      await enter()
    }
    stop()
    closeCard()
    if(moment!==undefined)days.return({file,id:voyage,moment})
    if(playable.has(file))playable.get(file)(voyage)
    else awaited={file,id:voyage,area:id}
  }
  // A theme with one of its campaigns or people chosen in the panel. kind is what the map registers with api.playable.
  async function openPart(id,kind,key){
    if(!areas.some(a=>a.id===id))return
    search.value=''
    playable.delete(kind)
    awaited={file:kind,id:key,area:id}
    area.value=id
    await enter()
    if(awaited?.file===kind&&playable.has(kind)){awaited=null;playable.get(kind)(key)}
  }
  // New words from outside, for which the filters of an earlier search no longer hold.
  let sought=false
  function find(words){
    search.value=words
    sought=!!words
    sift(sought)
    if(words)everything()
  }
  // An event with its card, on the map of its own theme if the link names no other.
  // years limits the timeline around it, zoom brings the map closer.
  async function openEvent(key,id,years,zoom,found){
    key=renamed[key]||key
    const row=(await records().catch(()=>null))?.find(r=>r[0]+' '+r[9]===key)
    if(row)await visit(row,areas.some(a=>a.id===id)?id:row[2]===ART?ART:themeFor(row),years,found)
    else if(!scope.length)await enter()
    if(row&&zoom)camera(row[5],row[6],zoom)
  }
  const wallPlace=()=>gallery?.place()||el.querySelector('.ordersOverview[open]')?.place(),closePages=()=>{gallery?.close();closeOrders()}
  // The theme, years, search and open card for the way back. The map itself is up to src/atlas.js.
  function bookmark(){
    const highlights=major.checked,words=search.value,own=new Set(chosen),years=kept||{range,preset},card={selected,group,listed,routed},seen=[sifted,focus]
    const id=entered,plan=stages.plan,stage=stages.stage,voyage=days.place(),wall=wallPlace()
    return async()=>{
      gallery?.close()
      closeOrders()
      area.value=id
      search.value=words
      chosen=new Set(own)
      major.checked=highlights
      await enter()
      if(!visible||entered!==id)return
      ;({range,preset}=years)
      slice()
      if(plan)await showStages(plan,stage)
      if(voyage){
        days.return(voyage)
        if(playable.has(voyage.file))playable.get(voyage.file)(voyage.id)
        else awaited={...voyage,area:id}
      }
      sift(...seen)
      if(rows.includes(card.selected))choose(card.selected,card.group,false)
      else if(card.listed){listed=card.listed;showCard(listed)}
      else if(card.routed)openRoutes(card.routed.found,card.routed.current)
      await wall?.()
    }
  }
  // The link to what is shown, for favourites and the way back on another day: an event, a campaign, the plan of a city, or a theme and its years.
  function address(){
    const theme='#history?area='+entered,voyage=days.place()
    if(selected)return '#history?event='+encodeURIComponent(selected[0]+' '+selected[9])+(entered==='A'?'':'&area='+entered)
    if(voyage)return theme+'&days='+voyage.file+':'+voyage.id
    if(stages.plan)return theme+'&plan='+stages.plan.id
    return theme+'&years='+span().join('-')
  }
  return {render,lens,compareBattles,bookmark,address,stop,sifting,foundRoute:()=>!!trail,wallPlace,closePages,find,openYears,openCastle,openCityPlan,openDays,openPart,openEvent,openGallery,openHistorians,offerDays,setMap,playDays:days.open,
    // The buttons of another map follow, and what this one played ends.
    renewDays(){playable.clear();days.close()},offerStages,limitStages:stages.limit,home,years:span,showRoutes,showRoads,noRoutes:()=>!allRoutes.checked,noRoads:()=>!allRoads.checked,europeRoads:()=>europeRoads.checked,rails:()=>allRails.checked,ice:frost.years,moon,faiths:()=>({protestant:protestants.checked,catholic:catholics.checked}),noSmall:()=>!smallTowns.checked,noSagas,openRoutes,peek,townAt,aboutTown,route:()=>routed?.current?.about,
    setYears,only,closeCard,open(...event){visible=true;if(event[0])return openEvent(...event);if(scope.length){home();filter()}else enter()},close(){stop();halt();gallery?.close();closeOrders();visible=false;awaited=null;stages.close();days.close();offerStages(null);version++;closeCard()}}
}
