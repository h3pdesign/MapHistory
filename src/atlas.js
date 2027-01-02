import {placeCard} from './placeCard.js'
import {highlight,nearby,routeCard} from './routeCard.js'
import {spotAt,townAt,townCard} from './townCard.js'
import {byPeriod,catalogue,dates,expeditions,findExpedition,journey,loadExpedition,localRoute} from './catalogue.js'
import {language,onLanguage,translateTemplate,languageButton,say} from './i18n.js'
import {explorer} from './explorers.js'
import english from './atlas.en.json'
import labels from './atlas-ui.en.json'
const tr=text=>language!=='de'&&Object.hasOwn(labels,text)?say(labels[text]):text
import {geoNaturalEarth1,geoNaturalEarth1Raw,geoProjection,geoOrthographic,geoPath,geoDistance} from 'd3-geo'
import {courseSections,pieces,voyageTrack,expeditionLeader} from './voyage.js'
import {music,onMusic,setMusic,setScene} from './music.js'
import {musicButton} from './musicSwitch.js'
import {createElement,Eye,EyeOff,Maximize,Minimize,PanelBottomClose,PanelBottomOpen,Play,Pause,Music,LocateFixed,Anchor,Sailboat,Bike,Car,Plane,Globe,Map as MapIcon,X,Scan,Minus,Plus,RotateCcw,ArrowLeft,ArrowRight,ChevronUp,Layers,ChevronLeft,ChevronRight,Download} from 'lucide'
import {download} from './export.js'
import {createSurface} from './atlasSurface.js'
import {islands} from './islands.js'
import {closest,groups,maps} from './maps.js'
import {cities,plans} from './plans.js'
import {flow,still} from './flow.js'
import {flight} from './flight.js'
import {readingTime} from './readingTime.js'
import {passage} from './stages.js'
import {aqueducts,visible as aqueductsIn} from './aqueducts.js'
import {hadriansWall,yearOf as wallIn} from './hadriansWall.js'
import {greatWall,visible as greatWallIn} from './greatWall.js'
import {confessions} from './confessions.js'
import {roads,visible as roadsIn} from './roads.js'
import {railways,yearOf as railsIn} from './railways.js'
import {cityOutlines} from './cityOutlines.js'
import {ice,iceSwitch} from './ice.js'
import {hasEmpire,withEmpire} from './empireBorder.js'
import {trail,writeAlong} from './routeLabels.js'
import {begin,centreFor,course,graticule,pointAt,screenPoint,slim,tappable,upright} from './vectorMap.js'
import {turningPicture} from './turning.js'
import {trackpad} from './trackpad.js'
import {tone,onTone,tonePicker} from './battles/tones.js'
import {onShipSize,shipControls,shipSize,shipStyle,stopSize} from './shipSize.js'
import {SHIP,drawShip,keel,moorings,shipPicture,flies,onFoot,vesselFor,vesselName} from './ships.js'
import './atlas.css'
import {app,macApp} from './app.js'
import {fillScreenWith} from './fullScreen.js'
import {withPro} from './pro.js'
import {leaving} from './trail.js'
import {detailOpen} from './closeDetail.js'
import {cityLink,links,openLink} from './links.js'
import {fetch,onTheWay} from './files.js'
import {travellers} from './travellers.js'
import {sheetCard} from './planSheets.js'
import {planSure,sureMark,weakest} from './certainty.js'

const journeys={
  endeavour:['1. Reise · Endeavour','1768–1771','#0063cd',165,-18,1],
  resolution:['2. Reise · Resolution','1772–1775 · mit Forster','#d54a08',135,-25,1],
  discovery:['3. Reise · Resolution','1776–1780','#b20a71',-170,30,1],
  rhein:['Mit Humboldt','1790','#008256',3,50.9,19],
  russland:['Russlandreise','1765–1766','#7941bf',23,54,5.6],
  leben:['Lebensstationen','1768–1794','#536375',11,50,9]
}
const cook={
  endeavour:{ships:'HMS Endeavour'},
  resolution:{ships:'Resolution & Adventure'},
  discovery:{ships:'Resolution & Discovery'}
}
// Scanned sheets. Regional ones list west, south, east and north in degrees. The drawn maps come from src/maps.
const commons='https://commons.wikimedia.org/wiki/File:'
const roberts={author:'Henry Roberts',credit:'Roberts 1784',file:'A_general_chart_exhibiting_the_discoveries_made_by_captain_James_Cook_in_this_and_his_two_preceedings_voyages.jpg'}
const charts={
  roberts1784:roberts,
  'roberts-detail':roberts,
  sharpe1847:{author:'Lowry & Sharpe',credit:'Lowry & Sharpe 1847',file:'World_on_Mercator%27s_projection,_1847.jpg'},
  spruner500:{author:'Karl von Spruner',credit:'Spruner · 500',file:'K.v._Spruner%27s_histor._Atlas_N%C2%BA_3_-_Europa_im_Anfange_des_VI._Jahrhunderts.jpg',bounds:[-24,25,66,72],detail:true},
  janvier1762:{author:'Jean Janvier',credit:'Janvier 1762',source:'https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~327995~90096530',bounds:[-34,28,76,74],detail:true},
  europe1812:{author:'Andriveau-Goujon',credit:'Andriveau-Goujon · 1812',source:'https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~202831~3001102',bounds:[-24,28,56,66],detail:true},
  sduk1844:{author:'SDUK',credit:'SDUK 1844',file:'1844_SDUK_Map_EUROPE_From_The_Society_for_the_Diffusion_of_Useful_Knowledge_London.jpg',bounds:[-34,28,72,74],detail:true},
  rand1912:{author:'Rand McNally',credit:'Rand McNally 1912',source:'https://www.loc.gov/item/2007627462/',bounds:[-34,28,74,74],detail:true}
}
for(const map of maps)charts[map.id]={...map,vector:true}
// Everything of the visible years together, for regions without a map of their own.
const period='period'
charts[period]={vector:true,label:['All maps of the visible years','Alle Karten der sichtbaren Jahre'],author:'Orbiseum',credit:'Orbiseum',source:'https://github.com/h3pdesign/Orbiseum/blob/main/docs/event-database.md#event-database-and-maps',load:()=>import('./periodMap.js').then(m=>m.periodMap)}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
function formatDate(date){
  if(!/^\d{4}(-\d{2}){0,2}$/.test(date))return dates(date)
  const [year,month,day]=date.split('-')
  if(language==='de'||!month)return date.split('-').reverse().join('.')
  return new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{year:'numeric',month:'short',day:day?'numeric':undefined,timeZone:'UTC'}).format(new Date(Date.UTC(+year,month-1,day||1)))
}
const coord=(v,digits)=>Math.abs(v).toLocaleString(language,{minimumFractionDigits:digits,maximumFractionDigits:digits})
const east=()=>language==='de'?'O':'E'
const point=f=>f.geometry.coordinates

export function createAtlas(){
  const el=document.createElement('dialog')
  el.id='atlas'
  el.lang='de'
  el.setAttribute('aria-labelledby','atlasTitle')
  el.innerHTML=`
    <div class="atlasBar">
      <button id="leave" aria-label="Zurück zum Gelände" title="Zurück zum Gelände"></button>
      <h1 id="atlasTitle">Discovering the World</h1><small>Reiseatlas</small>
      <div class="spacer"></div>
      <div class="projections">
        <button id="world" aria-label="Weltkarte"><span>Weltkarte</span></button>
        <button id="globe" aria-label="Globus"><span>3D-Globus</span></button>
      </div>
    </div>
    <div class="atlasMap">
      <div id="atlasLoading" role="status">Reiseatlas wird geladen …</div>
      <canvas class="routeCanvas" tabindex="0" aria-label="Reisekarte. Mit Pfeiltasten bewegen und mit Plus oder Minus zoomen."></canvas>
      <button class="archiveOpen" id="archiveOpen">Expeditionen</button>
      <button id="tripStart">Reise abspielen</button>
      <div id="routeKey" hidden></div>
      <button id="tripPin" hidden></button>
      <button class="windRose" id="northUp" aria-label="Nach Norden ausrichten" title="Nach Norden ausrichten" disabled>
        <svg viewBox="-35 -44 70 80" aria-hidden="true">
          <circle r="26"/><circle r="20" stroke-dasharray="1 3"/>
          <path d="M-17 -17L17 17M-17 17L17 -17"/>
          <path d="M0 -30L5 -5L29 0L5 5L0 30L-5 5L-29 0L-5 -5Z"/>
          <path fill="currentColor" d="M0 -30L5 -5L0 0ZM0 0L29 0L5 5ZM0 0L0 30L-5 5ZM0 0L-29 0L-5 -5Z"/>
          <text y="-34" text-anchor="middle" fill="currentColor" stroke="none">N</text>
        </svg>
      </button>
      <article id="entry" hidden>
        <button id="dismiss" aria-label="Eintrag schließen"></button>
        <div class="placePicker"></div><div class="placeBody"></div>
      </article>
      <div class="atlasZoom card"><div id="cityRelief" role="group" hidden><button data-flat>2D</button><button data-solid class="proSign">3D</button></div><button id="expandAtlas"></button>
        <button id="timeSwitch"></button>
        <button id="near" aria-label="Vergrößern"></button>
        <button id="far" aria-label="Verkleinern"></button>
        <button id="home" aria-label="Gesamtansicht"></button>
        <button id="clearGlobe"></button>
      </div>
      <div class="mapBase"><div id="oldSheets" hidden></div><a id="castleNear" hidden></a><span id="sure"></span><details class="mapFoot"><summary>Quellen <a id="osmCredit" hidden href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></summary><p><span id="credit"></span> · Natural Earth · Routen schematisch</p></details></div>
    </div>
    <div class="atlasPanel"><button id="switchAtlas"></button>
      <div class="tripList"><div id="tripExplorer"></div>
        <div class="atlasHeading">Reiseverlauf</div>
        <div class="tripKey"><span>Zurückgelegt</span><span>Weitere Route</span></div>
        <div id="tripChapters"></div>
        <p>Die Etappen dauern in der Animation gleich lang. Positionen und Entfernungen folgen der schematischen Route. Die Daten gelten für die Stationen.</p>
      </div>
      <div class="atlasLayers"><div class="voyageActions"><button id="chooseRoutes"></button><button id="showEveryRoute"></button></div><a class="voyageOverview" href="${links.leaders}"></a>
      <div id="comparison" hidden></div><div id="baseJourneys"><div class="cookHeading"><div class="atlasHeading">Cooks Weltreisen</div><button id="allCook">Alle drei</button></div>
      <div class="voyageList" id="cookList"></div>
      <div class="atlasHeading">Weitere Reisen Forsters</div>
      <div class="voyageList" id="forsterList"></div>
      </div><div class="stopCard">
        <div class="stopHeading"><strong>Stationen</strong><small id="stopCount"></small></div>
        <div class="stepper">
          <button id="previous" aria-label="Vorige Station"></button>
          <select aria-label="Station wählen"></select>
          <button id="next" aria-label="Nächste Station"></button>
        </div>
        <div id="stopInfo" aria-live="polite"></div>
      </div>
      </div>
      <details>
        <summary>Quellen und Genauigkeit</summary>
        <p><a href="https://commons.wikimedia.org/wiki/File:A_general_chart_exhibiting_the_discoveries_made_by_captain_James_Cook_in_this_and_his_two_preceedings_voyages.jpg" target="_blank" rel="noopener">Henry Roberts, A General Chart, 1784</a>. Stich von William Palmer, Bibliothèque nationale de France, gemeinfrei. Das Gradnetz wurde entzerrt. Auf dem Stich bleiben die gedruckten Kurse auch bei ausgeschalteten Farblinien sichtbar. Jenseits von 72° Breite bleibt das heutige Relief sichtbar.</p>
        <p><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:World_on_Mercator%27s_projection,_1847.jpg">J. W. Lowry &amp; J. Sharpe, 1847 · David Rumsey 2175.003</a>. <span>Die Seekarten zeigen ihre jeweilige Zeit. Grenzen und Küsten passen nicht zu jeder Reise.</span></p>
        <p>Heutige Landhöhen aus <a target="_blank" rel="noopener" href="https://www.generic-mapping-tools.org/remote-datasets/earth-relief.html">IGPP Earth Relief · SRTM15+ V2.7</a> (Tozer et al., 2019). Bei 0× bleibt nur die Kartengrafik sichtbar.</p>
        <p>Georg Forster nahm nur an der zweiten Reise teil. Die Routen folgen dem jeweiligen Führungsschiff. Nach Cooks Tod am 14. Februar 1779 setzten Charles Clerke und später John Gore die dritte Reise fort.</p>
        <p>Die Musik dient der Begleitung. Ein Bezug zu den Schiffen ist nicht belegt. Titel und Quelle zeigt die Musiktaste.</p>
        <p>Die Linien verbinden ausgewählte Stationen. Der Verlauf dazwischen ist geschätzt. Die Punkte markieren auch Sichtungen und Positionen auf See. Die historischen Küsten können vom heutigen Verlauf abweichen.</p>
        <p>Andrea Wulf, <i>Der Reisende</i> (2026), Kap. 1–22. Ergänzt durch die Chronologien der Captain Cook Society (<a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-first-voyage">1. Reise</a>, <a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-second-voyage">2. Reise</a>, <a target="_blank" rel="noopener" href="https://www.captaincooksociety.com/cooks-life/overview/the-third-voyage">3. Reise</a>) und die <a target="_blank" rel="noopener" href="https://help.nla.gov.au/sites/default/files/blogs/m_722_captain_james_cook.pdf">Beschreibung des Schiffsjournals</a>.</p>
        <p><a target="_blank" rel="noopener" href="https://www.naturalearthdata.com/">Natural Earth</a> · Relief und Landflächen 1:50 Mio.</p>
      </details>
      <button id="saveRoute">GeoJSON exportieren</button>
      <details class="baseMap"><summary><span>Kartengrundlage</span><small id="baseName"></small></summary>
      <div class="sheetControl">
        <label><img loading="lazy" src="./roberts1784.webp" alt=""><span>Historische Karte<small id="chartCredit">Henry Roberts</small></span><input type="checkbox" role="switch" id="oldSheet" checked aria-label="Historische Karte"></label>
        <select id="chartChoice" aria-label="Historische Karte">
          <optgroup label="Welt">
            <option value="roberts1784">1784 · Roberts</option>
            <option value="roberts-detail">1784 · Roberts · 8K</option>
            <option value="sharpe1847">1847 · Lowry &amp; Sharpe</option>
          </optgroup>
          <optgroup label="Europa">
            <option value="spruner500">500 · Spruner</option>
            <option value="janvier1762">1762 · Janvier</option>
            <option value="europe1812">1812 · Andriveau-Goujon</option>
            <option value="sduk1844">1844 · SDUK</option>
            <option value="rand1912">1912 · Rand McNally</option>
          </optgroup>
        </select>
        <small><a id="chartSource" target="_blank" rel="noopener">Quelle ↗︎</a></small>
        <label for="oldAlpha">Deckkraft <output id="oldValue"></output></label>
        <input id="oldAlpha" type="range" min="0" max="100" value="60">
        <label for="atlasHeight">Geländeüberhöhung <output id="atlasGain"></output></label>
        <input id="atlasHeight" type="range" min="0" max="8" step="1" value="3">
        <div id="mapTilt">
          <label for="tiltAngle">Neigung <output id="tiltValue"></output></label>
          <input id="tiltAngle" type="range" min="0" max="55" step="5" value="0">
        </div>
        <small hidden id="sheetError">Nur die Vektorkarte ist verfügbar.</small>
      </div></details>
    </div>
    <section class="voyagePlayer" hidden aria-label="Reise abspielen">
      <div class="voyageTools">
        <select id="tripChoice" aria-label="Reise auswählen"></select>
        <button id="tripPrev" aria-label="Zur vorigen Station"></button>
        <button id="tripPlay"></button>
        <button id="tripNext" aria-label="Zur nächsten Station"></button>
        <input id="tripTime" aria-label="Reiseverlauf" type="range" min="0" step=".001" value="0">
        <select id="tripSpeed" aria-label="Geschwindigkeit"><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select>
        <button id="tripFollow" aria-label="Position folgen" title="Position folgen" aria-pressed="true"></button>
        <button id="tripMusic"></button>
        <button id="tripExit" title="Zurück zum Atlas" aria-label="Zurück zum Atlas"></button>
      </div>
      <div class="tripStory">
        <div class="tripFacts"><div id="queuePosition" hidden></div><div id="tripExpedition"></div><div id="tripLeader"></div><div id="tripLocation"></div><div id="tripTarget"></div></div>
        <div><h2 id="tripTitle"></h2><p id="tripText"></p><span id="tripReference"></span> <a id="tripSource" target="_blank" rel="noopener"></a> <a id="tripShip"></a></div>
      </div>
    </section>
    `
  document.body.append(el)
  const get=id=>el.querySelector('#'+id)
  for(const [id,icon] of Object.entries({tripStart:Play,tripPrev:ChevronLeft,tripNext:ChevronRight,tripMusic:Music,tripFollow:LocateFixed,tripExit:X,dismiss:X,leave:ArrowLeft,globe:Globe,world:MapIcon,near:Plus,far:Minus,home:RotateCcw,previous:ChevronLeft,next:ChevronRight,saveRoute:Download})){
    get(id).prepend(createElement(icon))
  }
  const translateStatic=translateTemplate(el,tr)
  el.querySelector('.baseMap>summary').prepend(createElement(Layers))
  el.querySelector('.baseMap>summary').append(createElement(ChevronUp))
  musicButton(el.querySelector('.atlasBar'))
  languageButton(el.querySelector('.atlasBar'))
  const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d')
  const select=el.querySelector('.stepper select')
  const host=el.querySelector('.atlasMap')
  const popup=get('entry')
  const gain=get('atlasHeight'),angle=get('tiltAngle')
  const alpha=get('oldAlpha'),old=get('oldSheet')
  el.querySelector('.sheetControl').prepend(tonePicker().label)
  onTone(()=>draw())
  let keyWidth=0,paint,preview,pinned=false,blend=0
  function sheet(){
    get('tiltValue').textContent=angle.value+'°'
    angle.style.setProperty('--pct',Number(angle.value)/55*100+'%')
    get('atlasGain').textContent=gain.value+'×'
    gain.style.setProperty('--pct',Number(gain.value)/8*100+'%')
    alpha.disabled=!old.checked
    blend=old.checked?Number(alpha.value)/100:0
    get('oldValue').textContent=Math.round(blend*100)+'%'
    const chart=charts[get('chartChoice').value]
    setCredit(blend?chart.credit:'Relief')
    get('baseName').textContent=blend?chart.label?.[language==='de'?1:0]||chart.credit:'Relief'
    get('chartSource').href=chart.source||commons+chart.file
    alpha.style.setProperty('--pct',alpha.value+'%')
    mapControls()
    draw()
  }
  // The map in use can add its own controls to the history panel, see src/maps.js.
  let controlled=''
  function mapControls(){
    const layer=historical&&blend&&drawn[selectedChart],key=layer?selectedChart+language:''
    if(key===controlled)return
    controlled=key
    chronicle?.renewDays()
    if(!key)return chronicle?.setMap(null)
    const api={setYears:chronicle.setYears,only:chronicle.only,years:chronicle.years,camera:historyCamera,home:chronicle.home,showRoutes:chronicle.showRoutes,showRoads:chronicle.showRoads,playDays:chronicle.playDays,playable:chronicle.offerDays,openRelief,openHistorians:chronicle.openHistorians}
    const chart=charts[selectedChart],part=(source,...more)=>{
      const box=Object.assign(document.createElement('div'),{className:'mapControls'})
      if(source)source.controls?.(box,api,...more)
      return box
    }
    const theme=part(layer)
    // The people who ruled here stand on pages of their own.
    if(chart.lineage){
      const button=Object.assign(document.createElement('button'),{type:'button',className:'ordersOpen',textContent:chart.lineage[language==='de'?2:1]})
      button.onclick=()=>{leaving();import('./lineage.js').then(m=>m.openLineage(el,chart.area.id)).catch(console.error)}
      theme.prepend(button)
    }
    for(const [href,...name] of [chart.navies,chart.armies,chart.overview].filter(Boolean)){
      theme.prepend(Object.assign(document.createElement('a'),{href,className:'overviewLink',textContent:name[language==='de'?1:0]}))
    }
    chronicle.setMap({theme,plans:part(ground,chart),roads:part(ways,chart),rails:part(tracks,chart),
      roadsShow:years=>roadsIn(years,chart),railsShow:years=>railsIn(years,chart)!==null,
      monuments:[[part(chart.aqueducts!==false&&waters,chart),aqueductsIn],[part(wall,chart),years=>wallIn(years)!==null],[part(greatwall,chart),greatWallIn]]})
  }
  // The plan in view can change to 3D and back.
  let solid=null,reliefAsked=0
  const reliefSwitch=get('cityRelief'),[flatCity,solidCity]=reliefSwitch.children
  function offerRelief(city){
    reliefSwitch.hidden=!city&&!solid
    if(reliefSwitch.hidden)return
    reliefSwitch.setAttribute('aria-label',language==='de'?'Ansicht der Stadt':'View of the city')
    flatCity.title=language==='de'?'Stadtplan von oben':'City plan from above'
    solidCity.title=language==='de'?'Stadt in 3D zeigen':'Show the city in 3D'
    flatCity.setAttribute('aria-pressed',String(!solid))
    solidCity.setAttribute('aria-pressed',String(Boolean(solid)))
    flatCity.onclick=()=>{leaving();closeRelief()}
    if(city)solidCity.onclick=()=>openRelief(city,true)
  }
  // From 1400 pixels per degree on, where plans open, a castle in sight can be seen in 3D.
  function offerCastle(view){
    const near=get('castleNear')
    near.view=historical&&!solid&&scale>=1400*180/Math.PI?view:null
    if(near.view)import('./castleNear.js').then(m=>m.castleNear(near,view)).catch(console.error)
    else near.hidden=true
  }
  const offerSheets=sheetCard(get('oldSheets'),()=>draw())
  // The address leads back to the city in 3D; the Mac app keeps its own.
  const link=hash=>{if(!macApp)history.replaceState(history.state,'',hash)}
  // Pixels per metre at the centre of the map.
  function mapScale(){
    render()
    const [a,b]=[scene.projection([lon,lat]),scene.projection([lon,lat+.001])]
    return Math.hypot(a[0]-b[0],a[1]-b[1])/111.195
  }
  // here is true if the view starts where the map is, or the centre, scale and direction of another. Otherwise it shows the whole city.
  const openRelief=(city,here)=>withPro(()=>showRelief(city,here))
  // year and at, a longitude and latitude, come from a link.
  async function showRelief({id,year:asked,at},here=false){
    if(asked)chronicle.closeCard()
    const goTo=([from,to])=>{if(asked)chronicle.setYears(Math.max(from,asked-25)||1,Math.min(to,asked))}
    if(solid?.id===id){
      goTo(solid.span)
      return at?solid.look(...at):here?undefined:solid.home()
    }
    leaving()
    closeRelief(true)
    const turn=reliefAsked,plan=cities.find(c=>c.id===id),{cityFile,openCity}=await import('./cityView.js'),city=await cityFile(id)
    if(turn!==reliefAsked||!historical)return
    cancelFlight()
    cancelAnimationFrame(righting)
    hideEntry()
    // The map flies there while the city loads, which appears once it has arrived.
    let landed
    if(!here){turnTo(0);landed=fly(...plan.view)}
    // The timeline goes to a time that the city has in 3D.
    chronicle.limitStages(city.span)
    goTo(city.span)
    const year=ground.yearOf(plan,chronicle.years())
    const outside=year===null||year<city.span[0]||year>city.span[1]
    // Some cities have a usual year of their own in 3D.
    if(!asked&&city.usual!==plan.usual&&(outside||ground.yearOf({...plan,usual:city.usual},chronicle.years())===city.usual))chronicle.setYears(city.usual-25,city.usual)
    else if(outside)chronicle.setYears(...city.span)
    const from=at?{lon:at[0],lat:at[1],scale:.8,turned:0}:here===true?{lon,lat,scale:mapScale(),turned}:here||null
    solid=openCity({host,id,city,year:ground.yearOf(plan,chronicle.years())??plan.usual,from,
      setYear:year=>chronicle.setYears(Math.max(city.span[0],year-25)||1,year),turned:showTurn,ready:draw,photos:true,landed,full:{on:()=>el.classList.contains('immersive'),toggle:()=>fullscreen(!el.classList.contains('immersive'))}})
    solid.plan=plan
    solid.span=city.span
    host.classList.add('solid')
    link(cityLink(id))
    draw()
  }
  // The flat plan comes back where the 3D view was, or at once where the map moves elsewhere.
  function closeRelief(now=false){
    reliefAsked++
    if(!solid)return
    const view=solid
    function leave(){
      solid=null
      host.classList.remove('solid')
      if(location.hash===cityLink(view.id))link('#history')
      chronicle.limitStages(null)
      draw()
    }
    if(now||!view.ready){leave();view.remove();turnTo(turned);return}
    view.flatten(eye=>{
      if(solid!==view)return
      leave()
      ;({lon,lat}=eye)
      turnTo(eye.turned)
      zoom=clamp(zoom*eye.scale/mapScale(),1,closest(lon,lat))
      draw()
      view.remove(true)
    })
  }
  // While a city stands in 3D over the map, the timeline still chooses its year.
  function followRelief(){
    offerCastle()
    offerSheets()
    offerRelief(solid.plan)
    chronicle.offerStages(solid.plan)
    const year=ground.yearOf(solid.plan,chronicle.years())
    // Outside its years the city would show buildings that did not stand then. The flat plan knows these years.
    if(year===null||year<solid.span[0]||year>solid.span[1])closeRelief()
    else solid.sync(year)
  }
  const chartChoice=get('chartChoice')
  // Code and data of a drawn map arrive with its first use.
  const drawn={},arriving={},ground=plans(()=>draw()),waters=aqueducts(()=>draw()),wall=hadriansWall(()=>draw()),greatwall=greatWall(()=>draw()),ways=roads(()=>draw()),tracks=railways(()=>draw()),frost=ice(()=>draw()),faiths=confessions(()=>draw()),outlines=cityOutlines(()=>draw())
  // The ice of the last year among the journeys shown. The history panel has the same switch for its own years.
  const tripIce=iceSwitch(()=>draw())
  tripIce.label.className='iceSwitch'
  // How the map is drawn stands folded below what it tells.
  const tripLook=document.createElement('details'),lookName=document.createElement('summary')
  tripLook.append(lookName,shipControls(),tripIce.label,tripIce.key)
  el.querySelector('.stopCard').after(tripLook)
  onLanguage(()=>{lookName.textContent=language==='de'?'Schiffe und Eis':'Ships and ice'})
  el.querySelector('.tripList').prepend(shipControls())
  let look=shipStyle()
  onShipSize(()=>{
    if(look!==shipStyle()){look=shipStyle();journeyRows()}
    if(tour&&sign)dress()
    draw()
  })
  let frosted
  function followIce(){
    if(frosted===lines)return
    frosted=lines
    const years=lines.flatMap(f=>currentJourney(f.properties.journey_id)[1].match(/\d+/g).map(Number))
    tripIce.show(years.length?[Math.min(...years),Math.max(...years)]:[2026,2026])
  }
  // One road network for every map. A map with armies draws it below them, for the rest it comes after their base.
  function withRoads(view){
    let done=false
    view.roads=(ctx,armies)=>{if(!done){done=true;faiths.base(ctx,view);ways.base(ctx,view,armies);tracks.base(ctx,view)}}
  }
  function prepareMap(id){
    return arriving[id]??=charts[id].load().then(async create=>{
      const map=create(arrived,{maps,prepare:prepareMap,release})
      await map.load()
      return drawn[id]=hasEmpire(charts[id])?withEmpire(map,arrived,charts[id]):map
    }).catch(error=>{delete arriving[id];throw error})
  }
  function release(id){
    if(id===selectedChart)return
    delete arriving[id];delete drawn[id]
  }
  function chartOptions(){
    const german=Number(language==='de'),name=chartChoice.value
    chartChoice.querySelectorAll('[data-drawn]').forEach(group=>group.remove())
    const every=new Option(charts[period].label[german],period)
    every.dataset.drawn=''
    every.disabled=!historical
    chartChoice.firstElementChild.after(every,...Object.entries(groups).flatMap(([id,label])=>{
      const found=maps.filter(m=>m.group===id)
      if(!found.length)return []
      const group=document.createElement('optgroup')
      group.label=label[german]
      group.dataset.drawn=''
      group.append(...found.map(m=>new Option(m.label[german],m.id)))
      return [group]
    }))
    chartChoice.value=name
  }
  // Drawn maps lie over the relief, so the last scanned sheet stays loaded.
  let selectedChart=chartChoice.value,scan=selectedChart,automatic=false
  function selectChart(name){
    chartChoice.value=selectedChart=name
    if(!charts[name].vector)scan=name
    get('chartCredit').textContent=charts[name].author
    el.querySelector('.sheetControl img').src='./'+(name==='roberts-detail'?'roberts1784':name)+'.webp'
  }
  // Regions with a drawn map open with it unless another sheet is already on.
  async function regionChart(){
    const wanted=()=>{
      const area=get('historyArea').value
      // Inventions, world's fairs, naval battles, shipwrecks and archaeological sites stand on the plain relief, where the routes of centuries would hide them.
      return historical&&!'9ŷnz'.includes(area)&&(maps.find(m=>m.area?.id===area)?.id||period)
    },name=wanted()
    if(!name){
      if(!automatic)return
      automatic=old.checked=false
      selectChart(scan)
      sheet()
    }else if(automatic||!old.checked){
      try{await prepareMap(name)}catch{return}
      if(wanted()!==name||!automatic&&old.checked||chartChoice.disabled)return
      selectChart(name)
      automatic=old.checked=true
      sheet()
    }
  }
  el.addEventListener('change',e=>{if(e.target.id==='historyArea')regionChart()})
  chartChoice.onchange=async()=>{
    chartChoice.disabled=true
    try{
      const name=chartChoice.value
      await (charts[name].vector?prepareMap(name):paint.setChart(name,charts[name]))
      automatic=false
      selectChart(name)
      old.checked=true
      if(+alpha.value===0)alpha.value=75
      get('sheetError').hidden=true
      sheet()
    }catch{
      chartChoice.value=selectedChart
      get('sheetError').textContent=tr('Karte konnte nicht geladen werden.')
      get('sheetError').hidden=false
    }finally{chartChoice.disabled=false}
  }
  angle.oninput=gain.oninput=alpha.oninput=old.onchange=sheet
  const sphere={type:'Sphere'},grid=graticule()
  const enabled=new Set(Object.keys(journeys))
  // The view of the last frame. Its marks tell which routes are where on the screen.
  let scene={marks:[],towns:[],spots:[]}
  let earth,data,original,stops=[],lines=[],hits=[],active,globe=false,lon,lat,zoom,scale,frame,middle,turned=0
  let comparison,chronicle,historical=false,chartBefore
  const expand=get('expandAtlas'),timeSwitch=get('timeSwitch')
  function screenLabel(){
    const full=el.classList.contains('immersive')
    expand.replaceChildren(createElement(full?Minimize:Maximize))
    expand.title=language==='de'?(full?'Vollbild beenden':'Vollbild'):(full?'Exit full screen':'Full screen')
    expand.setAttribute('aria-label',expand.title)
    expand.setAttribute('aria-pressed',String(full))
    solid?.bar()
    timeLabel()
  }
  // In full screen the timeline of the history view can be put away.
  function timeLabel(){
    const off=el.classList.contains('timeHidden')
    timeSwitch.replaceChildren(createElement(off?PanelBottomOpen:PanelBottomClose))
    timeSwitch.title=language==='de'?(off?'Zeitleiste einblenden':'Zeitleiste ausblenden'):(off?'Show timeline':'Hide timeline')
    timeSwitch.setAttribute('aria-label',timeSwitch.title)
  }
  timeSwitch.onclick=()=>{el.classList.toggle('timeHidden');timeLabel()}
  function fullscreen(full){
    el.classList.toggle('immersive',full)
    screenLabel()
    if(app)app.postMessage({fullscreen:full?'on':'off'})
    else if(full)fillScreenWith(el).catch(()=>{})
    else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  }
  expand.onclick=()=>fullscreen(!el.classList.contains('immersive'))
  document.addEventListener('fullscreenchange',()=>{
    if(!document.fullscreenElement){el.classList.remove('immersive');screenLabel()}
  })
  // Only the bare globe, without maps, markers, routes, names and panels. All of it stays as it is and comes back unchanged.
  let bare=false
  const clearGlobe=get('clearGlobe')
  function bareLabel(){
    clearGlobe.replaceChildren(createElement(bare?Eye:EyeOff))
    clearGlobe.title=language==='de'?(bare?'Wieder alles zeigen':'Alles ausblenden'):(bare?'Show everything again':'Hide everything')
    clearGlobe.setAttribute('aria-label',clearGlobe.title)
    clearGlobe.setAttribute('aria-pressed',String(bare))
  }
  function setBare(on){
    if(on===bare)return
    bare=on
    if(on)chronicle?.stop()
    el.classList.toggle('bareGlobe',on)
    bareLabel()
    draw()
  }
  clearGlobe.onclick=()=>setBare(!bare)
  function modeLabels(){
    bareLabel()
    screenLabel()
    keyWidth=0
    get('routeKey').textContent=language==='de'?'━━ See   ┅┅ Land / Eis   ··· Hafen / Luft   ┅· Fluss':'━━ Sea   ┅┅ Land / ice   ··· Port / air   ┅· River'
    get('atlasTitle').textContent=historical?(language==='de'?'Weltgeschichte':'History of the World'):'Discovering the World'
    get('switchAtlas').replaceChildren(historical?'Discovering the World':language==='de'?'Weltgeschichte':'History of the World',createElement(ArrowRight))
  }
  // How sure the plan or the borders in view are, see certainty.js. The mark changes only with what it says.
  let surely='',borderSure,asking
  function markSure(view,layer){
    const year=view?.years?.[1],city=view?.city,plan=city&&planSure(ground.certain(city))
    let mark=null,key=''
    if(plan){mark=['plan',plan.level,plan.why];key=city.id+plan.why[0]}
    else if(view&&!city&&view.years){
      // Its texts follow after the first picture of the map.
      if(!borderSure){asking??=import('./borderSure.js').then(m=>{borderSure=m.borderSure;draw()}).catch(()=>{asking=null});return}
      // Of all maps together those count whose lands lie at one of these points of the view.
      const spots=layer.drawn?[.5,.1,.3,.7,.9].flatMap(y=>[.5,.1,.3,.7,.9].map(x=>view.projection.invert([x*view.w,y*view.h]))).filter(Boolean):[]
      const inSight=({land,box})=>!box||spots.some(([x,y])=>{const [w,s,e,n]=land||box;return x>=w&&x<=e&&y>=s&&y<=n})
      const found=(layer.drawn?.().filter(inSight)||[charts[selectedChart]]).map(map=>({map,...borderSure(map.id,Math.min(year,map.span?.[1]??year),!!layer.drawn)})).filter(b=>b.level)
      if(found.length===1)mark=['borders',found[0].level,found[0].why]
      else if(found.length){
        // Maps with the same words stand together.
        const parts=[]
        for(const {map,level,why} of found){
          const name=map.area?.name||map.label,same=parts.find(p=>p.level===level&&String(p.why)===String(why))
          if(same)same.names.push(name);else parts.push({names:[name],level,why})
        }
        mark=['borders',weakest(found.map(b=>b.level)),parts.length===1?parts[0].why:null,parts.length>1&&parts]
      }
      key=found.map(b=>b.map.id+b.level+b.why).join()
    }
    key+=language
    if(key===surely)return
    surely=key
    get('sure').replaceChildren(...mark?[sureMark(...mark)]:[])
  }
  // Keep the map attribution visible even when the source list is closed.
  const foot=el.querySelector('.mapFoot')
  function setCredit(text){
    if(get('credit').textContent===text)return
    get('credit').textContent=text
    get('osmCredit').hidden=!text.includes('OpenStreetMap')
  }
  for(const event of ['pointerdown','wheel'])el.querySelector('.atlasMap').addEventListener(event,e=>{if(foot.open&&!foot.contains(e.target))foot.open=false},{capture:true,passive:true})
  let flying,landing
  function cancelFlight(){cancelAnimationFrame(flying);landing?.();landing=null}
  for(const event of ['pointerdown','wheel','keydown'])el.addEventListener(event,cancelFlight,true)
  // Centred on a pole, half of the flat map would be empty.
  const flatLat=(y,k)=>globe||k>=5?y:clamp(y,-58,58)
  // aside is how far from the middle of the map the place shall stand, in pixels to the right and down.
  function historyCamera(x,y,k,aside){
    // A place in the city that stands in 3D is shown there.
    if(solid?.ready&&solid.has(x,y)&&k>=solid.plan.view[2]*.5)return k>solid.plan.view[2]*1.5?solid.look(x,y):solid.home()
    closeRelief(true)
    cancelFlight()
    if(aside&&middle)[x,y]=centreFor({...camera(),lat:y,scale:middle.fit*k},[x,y],...aside)
    y=flatLat(y,k)
    fly(x,y,k)
  }
  /** Moves the map there. The promise is kept when it has arrived, or when something else moves it. */
  function fly(x,y,k){
    if(!Number.isFinite(lon)||!historical||document.hidden||still()){
      lon=x;lat=y;zoom=k;draw();return
    }
    const way=flight([lon,lat,zoom],[x,y,k])
    let last,spent=0
    function move(now){
      // A picture that took long to draw counts only half, so that the flight does not leap. A slow device still arrives soon.
      const past=now-(last??now)
      spent+=past>50?Math.max(50,past/2):past
      last=now
      const t=clamp(spent/way.length,0,1)
      ;[lon,lat,zoom]=way.at(t*t*(3-2*t))
      draw()
      if(t<1)flying=requestAnimationFrame(move)
      else cancelFlight()
    }
    flying=requestAnimationFrame(move)
    return new Promise(done=>{landing=done})
  }
  // Turns the map clockwise. The compass shows it and sets north up again.
  const northUp=get('northUp')
  let righting
  function turnTo(degrees){
    turned=((degrees+180)%360+360)%360-180
    showTurn(turned)
    draw()
  }
  function showTurn(degrees){
    northUp.disabled=Math.abs(degrees)<.5
    northUp.style.setProperty('--turned',degrees+'deg')
  }
  function turnBy(degrees){
    cancelAnimationFrame(righting)
    if(!pinned)hideEntry()
    turnTo(turned+degrees)
  }
  northUp.onclick=()=>{
    if(solid)return solid.north()
    cancelAnimationFrame(righting)
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return turnTo(0)
    const start=performance.now(),from=turned
    function step(now){
      const t=clamp((now-start)/300,0,1)
      turnTo(from*(1-t*t*(3-2*t)))
      if(t<1)righting=requestAnimationFrame(step)
    }
    righting=requestAnimationFrame(step)
  }
  let requested=false
  async function needChronicle(){
    const {historyLayer}=await import('./history.js')
    chronicle??=historyLayer(el,historyCamera,draw,()=>browse(),()=>{++request;comparison=null;update();draw()},{
      async show(id){const row=await findExpedition(id);if(row&&historical)showRoutes([row])},
      async title(id){return (await findExpedition(id))?.[language]||''},
      details:expeditionStops,
      async enableLens(){
        if(!historical||old.checked&&blend&&charts[selectedChart].vector)return
        try{await prepareMap(period)}catch{return}
        if(!historical||chartChoice.disabled)return
        selectChart(period)
        automatic=old.checked=true
        if(!+alpha.value)alpha.value=75
        sheet()
      },
      transition(){
        if(!solid&&!developed&&historical&&!document.hidden&&!still())changing.begin([()=>{}],460)
      },
      towns:()=>scene.towns,
      stage:develop,
      again,
      async play(id){const row=await findExpedition(id);if(row){leaving();await toMap();playArchive([row])}},
      async open(id){leaving();await toMap(false);return openExpedition(id)},
      relief:openRelief,
      alone,toMap
    })
  }
  async function setMode(next,event){
    requested=next
    setBare(false)
    if(next===historical)return
    if(next&&!chronicle){
      await needChronicle()
      if(requested!==next)return
    }
    closeRelief(true)
    endTrip()
    hideEntry()
    active=null
    cancelFlight()
    cancelAnimationFrame(righting)
    turnTo(0)
    historical=next
    chartChoice.querySelector(`[value=${period}]`).disabled=!next
    el.classList.toggle('historical',next)
    modeLabels()
    el.dispatchEvent(new Event('modechange'))
    if(next){
      chartBefore=old.checked
      old.checked=false
      // An event opens at once in its own theme, without the maps of all themes before.
      if(event)chronicle.open(...event).then(regionChart)
      else{chronicle.open();regionChart()}
    }else{
      chronicle.close()
      regionChart()
      old.checked=chartBefore
      overview()
    }
    sheet()
    panel.scrollTop=0
  }
  get('switchAtlas').onclick=async()=>{leaving();await setMode(!historical);if(!historical)offerJourney()}
  const currentJourney=id=>journeys[id]||comparison?.legend.get(id)||[tour.row[language],tour.row.years,tour.ink]
  const color=f=>currentJourney(f.properties.journey_id)[2]
  // What the card of a route says about a journey drawn here.
  const abouts=new Map()
  function aboutJourney(id){
    if(!abouts.has(id)){
      const row=comparison?.rows.find(r=>r.id===id)
      const [name,years,colour]=currentJourney(id)
      abouts.set(id,row?journey(row,colour):{names:[Object.hasOwn(labels,name)?labels[name]:name,name],dates:[years,years].map((text,i)=>i||!Object.hasOwn(labels,text)?text:labels[text]),kind:'x',people:cook[id]?.ships,colour,expedition:id})
    }
    return abouts.get(id)
  }
  // The stops of an expedition for that card. A tap on one goes there where the map shows them.
  async function expeditionStops(id){
    const own=!historical&&stops.filter(f=>f.properties.journey_id===id)
    let points=own
    if(!own?.length){
      const row=await findExpedition(id)
      if(!row)return null
      points=row.page===null?data.features.filter(f=>f.properties.journey_id===id&&f.geometry.type==='Point'):localRoute(row,await loadExpedition(row)).points
    }
    const {source,reference}=points[0]?.properties||{}
    return {source,credit:reference,stops:points.map(f=>({name:f.properties.name,date:formatDate(f.properties.date),choose:own?.length?()=>focus(f):null}))}
  }
  function render(){
    frame=0
    if(!changing.step(picture))picture()
  }
  // The left date has its own layer state, so loading its maps never cancels
  // a pending request, or changes the active campaign, on the right.
  let alternate
  function comparisonMap(id){
    if(alternate?.id!==id){
      const state=alternate={id,layers:new Map(),ground:plans(draw)}
      const refresh=()=>{if(alternate===state)draw()}
      const prepare=key=>{
        if(!state.layers.has(key))state.layers.set(key,charts[key].load().then(async create=>{
          const layer=create(refresh,{maps,prepare,release:name=>state.layers.delete(name)})
          await layer.load()
          return hasEmpire(charts[key])?withEmpire(layer,refresh,charts[key]):layer
        }))
        return state.layers.get(key)
      }
      prepare(id).then(layer=>{state.layer=layer;refresh()}).catch(()=>{state.failed=true;refresh()})
    }
    return alternate
  }
  function picture(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||!data)return
    if(solid?.ready)return followRelief()
    const dpr=Math.min(devicePixelRatio,2)
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    }
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.clearRect(0,0,w,h)
    const tilt=globe?0:Number(angle.value)*Math.PI/180
    // Use the same orthographic foreshortening for the vector overlays.
    const projection=globe?geoOrthographic():!tilt?geoNaturalEarth1():geoProjection((lambda,phi)=>{
      const [x,y]=geoNaturalEarth1Raw(lambda,phi)
      return [x,y*Math.cos(tilt)]
    })
    const pad=Math.min(45,w*.045,h*.065)
    projection.fitExtent([[pad,pad],[w-pad,h-pad-12]],sphere)
    scale=projection.scale()*zoom
    projection.scale(scale).clipExtent([[0,0],[w,h]])
    middle={at:projection.translate(),fit:scale/zoom}
    if(globe)projection.rotate([-lon,-lat])
    else projection.rotate([-lon,0]).center([0,lat])
    if(turned)projection.angle(-turned)
    if(!historical)followIce()
    // After a search the found events stand on the plain relief, or on an old sheet that the person chose.
    const layer=!bare&&!(historical&&chronicle.sifting())&&blend&&drawn[selectedChart]
    let view={projection,globe,lon,lat,tilt,turned,w,h,surface:Boolean(paint),alpha:blend,years:historical?chronicle.years():null,noRoutes:historical&&chronicle.noRoutes(),noRoads:historical&&chronicle.noRoads(),europeRoads:Boolean(chronicle?.europeRoads()),rails:historical&&chronicle.rails(),ice:historical?chronicle.ice():tripIce.years(),faiths:historical&&chronicle.faiths(),noSmall:historical&&chronicle.noSmall(),noSagas:historical&&chronicle.noSagas(),opened:historical&&chronicle.route()?.place,theme:layer?charts[selectedChart]:null,marks:[],towns:[],spots:[],over:[]}
    const lens=historical&&!bare&&!chronicle.sifting()&&chronicle.lens,split=lens&&lens.split
    if(!split)alternate=null
    if(lens)view.lensRoutes=lens.routes
    if(lens.ships)view.ship=(row,mode,x,y)=>{
      const name=vesselFor(row.id,mode,0,row.span[0])
      if(name)drawShip(ctx,name,x,y,32,false,dpr,view.moving)
    }
    if(layer&&lat>50)view.islands=islands(view,draw)
    // Close to a city its own plan stands for rivers and roads of the wider maps.
    if(historical&&layer){view.city=ground.here(view);view.plan=ground.lead(view);view.covers=ground.covers(view)}
    offerRelief(view.city?.relief?view.city:null)
    offerCastle(view)
    offerSheets(view.city?.id)
    if(historical)chronicle.offerStages(layer?ground.nearest(view):null)
    // Maps may draw more simply while the globe moves. Once it rests, a last picture shows everything.
    const camera=[lon,lat,scale,turned,tilt,globe,w,h].join()
    view.moving=camera!==stood
    stood=camera
    const period=String(view.years),passing=period!==passed
    passed=period
    // Slow views turn as a picture, also while the years pass, until the plans of cities begin (see scene() in plans.js).
    const afar=globe&&paint&&historical&&layer&&!lens.ships&&!view.lensRoutes?.length&&!split&&!comparison&&scale*Math.PI/180<460,turning=afar&&slow&&(view.moving||passing||!!(rest&&turner.shown()))
    // Something that arrives during a drag, such as another map, does not count as rest.
    if(view.moving||turning&&passing)pause()
    else if(!turning){clearTimeout(rest);rest=0}
    const resting=afar&&slow&&!view.moving&&!turning
    // When only an event or its card changed, the lands and borders beneath stay as they are.
    const content=historical&&layer&&[selectedChart,view.years,view.lensRoutes,view.noRoutes,view.noRoads,view.europeRoads,view.rails,view.ice,view.noSagas,...Object.values(view.faiths),view.noSmall&&[true,view.opened?.points],w,h,dpr,language,tone.id].join()
    const beneath=[content,camera,blend].join('|'),reused=!stale&&!view.moving&&!turning&&!developed&&!comparison&&kept===beneath
    if(!turning&&!resting)turner.drop()
    scene=view
    if(historical&&!view.city&&!bare)chronicle.moon.follow(view)
    else chronicle?.moon.leave()
    // On the way to the other section its sheet is not known yet.
    const relief=picture=>paint?.({w,h,dpr,globe,lon,lat,turned,projection,blend:layer||bare||charts[selectedChart].vector||requested!==historical?0:blend,tilt,gain:Number(gain.value),tone:historical?tone.globe:null,dim:historical&&tone.dim||1,picture})
    if(!turning)relief()
    const path=geoPath(projection,ctx)
    function stroke(shape,ink,width,fill){
      ctx.beginPath();path(shape)
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()
    }
    if(!paint){
      stroke(sphere,'#7caead',1,'#609da0')
      stroke(earth,'#8e9e84',.7,'#dfd4b8')
    }else{
      stroke(sphere,'#ffe7b077',1)
    }
    // Rivers and the net of lines lie below the maps.
    function below(ctx,view){
      if(paint&&zoom>1.8&&(layer||blend<.3)){
        ctx.save()
        if(layer&&charts[selectedChart].rivers)outside(ctx,charts[selectedChart].rivers,view)
        if(view.plan?.detail===1)outside(ctx,view.plan.city.box,view)
        streams(ctx,view)
        ctx.restore()
      }
      if(!bare&&(layer||blend<.8)){
        const {seen,line}=begin(ctx,view)
        ctx.beginPath()
        for(const piece of grid)if(seen(piece))line(piece,true)
        ctx.lineWidth=.6;ctx.strokeStyle='#233c3c35';ctx.stroke()
      }
      ctx.lineJoin=ctx.lineCap='round'
    }
    let spent=performance.now()
    if(reused){
      ctx.save()
      ctx.setTransform(1,0,0,1,0,0)
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(copy,0,0)
      ctx.restore()
      ctx.lineJoin=ctx.lineCap='round'
    }
    if(!turning){
      // Beneath a reused picture the maps draw on a single dot. They only note where their routes and towns lie, for the names
      // and for taps, which costs the graphics card nothing.
      const on=reused?dot:ctx
      if(reused)dot.setTransform(dpr,0,0,dpr,0,0)
      below(on,view)
      // The expeditions show the ice on the bare globe too.
      if(layer)frost.base(on,view)
      else if(!historical&&!bare)frost.base(on,{...view,alpha:1})
      if(layer){withRoads(view);layer.base(on,view);view.roads(on)}
      if(historical&&layer){outlines.base(on,view);waters.base(on,view);wall.base(on,view);greatwall.base(on,view);ground.base(on,view)
        // What crosses a city goes on over its plan.
        if(view.over.length){on.save();view.over.forEach(paint=>paint(on));on.restore()}
      }
      stale=false
      if(!reused)kept=null
      if(!reused&&historical&&layer&&!view.moving&&!developed&&!comparison&&performance.now()-spent>4)keep(beneath)
    }
    spent-=performance.now()
    if(!view.moving)markSure(historical&&layer?view:null,layer)
    if(layer?.credit)setCredit(layer.credit())
    const key=get('routeKey')
    key.hidden=historical?!comparison||view.noRoutes:!lines.length
    function route(geometry,ink,wide){
      const less=slim(scale*Math.PI/180,wide),width=wide*less
      const dash={land:[11,6],polar:[11,6],port:[1,4],river:[6,3,1,3],air:[2,6]}
      function finish(mode){
        ctx.setLineDash((dash[mode]||[]).map(d=>d*less))
        ctx.lineWidth=width+1.7*less;ctx.strokeStyle='#ffffe9ce';ctx.stroke()
        ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()
      }
      // The way of a journey in progress changes with every frame, so it is not worth keeping its pieces.
      if(tour)for(const part of courseSections(geometry)){ctx.beginPath();path(part);finish(part.mode)}
      else{
        const {seen,line}=begin(ctx,view)
        let mode=null
        for(const piece of pieces(geometry))if(seen(piece)){
          if(piece.mode!==mode){
            if(mode)finish(mode)
            ctx.beginPath()
            mode=piece.mode
          }
          // D3 cuts a piece that crosses the edge of the flat map.
          const {centre:[x],reach,points}=piece,aside=Math.abs(((x-lon+180)%360+360)%360-180)
          if(!globe&&aside+reach>180)path({type:'LineString',coordinates:Array.from({length:points.length/2},(_,i)=>[points[i*2],points[i*2+1]])})
          else line(piece,!dash[mode])
        }
        if(mode)finish(mode)
      }
      ctx.setLineDash([])
    }
    // Leader and dates along each journey, where its line has room. More than 30 would hide the map.
    const named=taken=>{
      let count=0
      const {place,seen,size}=begin(ctx,view)
      for(const f of lines){
        const parts=pieces(f.geometry)
        if(count<30&&parts.some(seen)&&writeAlong(ctx,view,taken,trail(parts,place,globe,size),aboutJourney(f.properties.journey_id),{colour:'#fffdf3',halo:'#122e36e6'}))count++
      }
    }
    // The ship of each journey on its route, where it covers no stop and no other ship. It keeps its place while it can.
    function fleet(ctx,taken){
      const {place,size}=begin(ctx,view),wide=Math.max(18/dpr,(lines.length>12?34:w<600?42:52)*shipSize(scale)),tall=wide*SHIP[1]/SHIP[0],drawn=[]
      // A new size is drawn for a few ships at a time, so that zooming stays smooth.
      let room=10,late=false
      const spot=([lon,lat])=>{const [x,y,front]=screenPoint([lon,lat],view);return front>0&&[x,y]}
      for(const f of lines){
        const id=f.properties.journey_id
        if(!berths.has(f.geometry)){
          const own=stops.filter(s=>s.properties.journey_id===id),row=comparison?.rows.find(r=>r.id===id)
          berths.set(f.geometry,{all:moorings(f.geometry,own.map(point),id,row?.year??1770),last:null})
        }
        const berth=berths.get(f.geometry)
        for(const m of berth.last?[berth.last,...berth.all]:berth.all){
          const at=spot(m.at)
          if(!at)continue
          const [x,y]=at,[,v]=keel(m.name),box=[x-wide*.47,y-tall*v,x+wide*.47,y+tall*(1-v)]
          const hit=o=>box[0]<o[2]&&box[2]>o[0]&&box[1]<o[3]&&box[3]>o[1]
          if(box[0]<4||box[1]<4||box[2]>w-4||box[3]>h-24||drawn.some(hit)||taken.some(hit))continue
          const ahead=spot(m.next)
          const made=drawShip(ctx,m.name,x,y,wide,!!ahead&&ahead[0]<x,dpr,view.moving||room<1)
          if(made>0)room--
          else if(made<0)late=true
          drawn.push(box)
          berth.last=m
          break
        }
      }
      if(late&&!view.moving)requestAnimationFrame(draw)
      return drawn
    }
    if(bare){hits=[];return}
    if(historical){
      hits=[]
      // The route of an expedition that a search found belongs to it, others do not.
      const trips=comparison&&(chronicle.sifting()?chronicle.foundRoute():!view.noRoutes)
      if(trips)for(const f of lines){
        tappable(view,aboutJourney(f.properties.journey_id),{lines:pieces(f.geometry)})
        route(f.geometry,color(f),1.8)
      }
      const marked=chronicle.route()&&!chronicle.route().place&&chronicle.route()
      if(marked)highlight(ctx,view,view.marks,marked)
      const boxes=chronicle.render(view,comparison?lines.length:0,zoom,ctx)
      const shows=content,free=[...boxes]
      const parts=(ctx,view,boxes)=>{
        withRoads(view)
        const {base,places}=layer.parts?.(ctx,view,boxes)||{base:[()=>layer.base(ctx,view)],places:[()=>layer.places(ctx,view,boxes)]}
        return [()=>below(ctx,view),()=>frost.base(ctx,view),...base,()=>view.roads(ctx),()=>{outlines.base(ctx,view);waters.base(ctx,view);wall.base(ctx,view);greatwall.base(ctx,view);if(marked)highlight(ctx,view,view.marks,marked)},()=>frost.places(ctx,view,boxes),...places,()=>{tracks.places(ctx,view,boxes);ways.places(ctx,view,boxes);wall.places(ctx,view,boxes);greatwall.places(ctx,view,boxes);waters.places(ctx,view,boxes)}]
      }
      if(turning){
        if(turner.update(view,dpr,shows,boxes,parts))again()
        relief(turner.shown())
        return
      }
      spent+=performance.now()
      if(layer&&!view.city)frost.places(ctx,view,boxes)
      if(layer&&(!ground.places(ctx,view,boxes)||layer.ownNames))layer.places(ctx,view,boxes)
      if(layer){tracks.places(ctx,view,boxes);ways.places(ctx,view,boxes);wall.places(ctx,view,boxes);greatwall.places(ctx,view,boxes);waters.places(ctx,view,boxes)}
      // A reused picture says nothing about how long the maps take.
      if(!reused){
        cost=performance.now()-spent
        settled=performance.now()
        slow=cost>4
      }
      // The picture for the next movement only changes with them, or with the route that stands out.
      if(afar&&slow&&!view.moving&&!(reused&&marked===stressed))turner.prepare(view,dpr,shows,free,parts)
      stressed=marked
      chronicle.aboutTown()
      if(trips){boxes.push(...fleet(ctx,boxes));named(boxes)}
      if(lens)lens.drawLayers(ctx,view,boxes)
      if(split){
        const cut=w*split.ratio,other={...view,years:[split.year,split.year],marks:[],towns:[],spots:[],over:[],roads:null,opened:null}
        const second=layer&&comparisonMap(selectedChart),left=second?.layer,space=[]
        view.left={cut,other}
        ctx.save()
        ctx.beginPath();ctx.rect(0,0,cut,h);ctx.clip();ctx.clearRect(0,0,cut,h)
        if(!paint){stroke(sphere,'#7caead',1,'#609da0');stroke(earth,'#8e9e84',.7,'#dfd4b8')}
        if(left){
          const plans=second.ground
          other.city=plans.here(other);other.plan=plans.lead(other);other.covers=plans.covers(other)
          below(ctx,other)
          frost.base(ctx,other)
          withRoads(other);left.base(ctx,other);other.roads(ctx)
          for(const extra of [outlines,waters,wall,greatwall,plans])extra.base(ctx,other)
          ctx.save();other.over.forEach(paint=>paint(ctx));ctx.restore()
          if(!other.city)frost.places(ctx,other,space)
          if(!plans.places(ctx,other,space)||left.ownNames)left.places(ctx,other,space)
          for(const extra of [tracks,ways,wall,greatwall,waters])extra.places(ctx,other,space)
        }
        chronicle.compareBattles(ctx,other)
        lens.drawLayers(ctx,other,space)
        ctx.restore()
        ctx.save()
        ctx.fillStyle='#fffc';ctx.fillRect(cut-1,0,2,h)
        ctx.font='600 12px system-ui';ctx.textBaseline='middle'
        split.labels.forEach((text,i)=>{
          const label=!i&&second&&!left?(second.failed?'—':'…'):text
          ctx.textAlign=i?'left':'right';ctx.strokeStyle='#122934';ctx.lineWidth=4
          const size=ctx.measureText(label).width+14,x=cut+(i?9:-9),y=23
          ctx.fillStyle='#122934dc';ctx.beginPath()
          ctx.roundRect(i?x-7:x-size+7,y-11,size,22,6);ctx.fill()
          ctx.fillStyle='#fff';ctx.fillText(label,x,y)
        })
        ctx.restore()
      }
      return
    }
    frost.places(ctx,{...view,alpha:1})
    if(layer)layer.places(ctx,view)
    if(tour){
      const less=slim(scale*Math.PI/180,1.8)
      ctx.setLineDash([4*less,6*less])
      stroke(lines[0],'#19373dbf',3.3*less)
      stroke(lines[0],'#fff9de',1.8*less)
      ctx.setLineDash([])
      route(tour.sample.trail,color(active),3)
      const location=tour.sample.location
      const [x,y]=projection(location)
      if(sign){const grown=fit()*sharpness()/pin.firstChild.width;if(grown>1.2||grown<.75)dress()}
      pin.hidden=(globe&&geoDistance(location,[lon,lat])>Math.PI/2)||x<0||x>w||y<0||y>h
      pin.style.transform='translate('+(x-spotOf[0])+'px,'+(y-spotOf[1])+'px)'
      heading(x,y)
    }else for(const f of lines){
      tappable(view,aboutJourney(f.properties.journey_id),{lines:pieces(f.geometry)})
      route(f.geometry,color(f),comparison?1.85:2.2)
    }
    if(preview?.about&&!preview.about.place)highlight(ctx,view,view.marks,preview.about)
    ctx.setLineDash([])
    hits=[]
    for(const f of stops){
      if(globe&&geoDistance(point(f),[lon,lat])>Math.PI/2)continue
      const [x,y]=projection(point(f))
      if(x<0||x>w||y<0||y>h)continue
      hits.push({x,y,f})
    }
    hits.sort((a,b)=>Number(b.f===active)-Number(a.f===active))
    // Stops are small beads in the colour of their journey, so that the ships stand out. A stop ahead is hollow, the
    // open one has a ring.
    const few=comparison&&!tour&&zoom<2
    for(const {x,y,f} of [...hits].reverse()){
      const now=f===active,ahead=tour&&f.properties.sequence>active.properties.sequence,r=(few?2:now?4.2:3.4)*stopSize(scale)
      const bead=(r,ink)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=ink;ctx.fill()}
      if(now){bead(r+5,'#122e36b3');bead(r+4,'#fffdf4');bead(r+2.2,color(f));bead(r+.4,'#fffdf4')}
      else {bead(r+(few?1.4:2.4),'#122e3699');bead(r+(few?.9:1.6),'#fffdf4')}
      bead(r-(now?1.2:0),color(f))
      if(ahead)bead(r-1.6,'#fffdf4')
    }
    const moored=tour?[]:fleet(ctx,hits.map(({x,y})=>[x-4,y-4,x+4,y+4]))
    // Reserve room for controls and fit each label around earlier place names.
    const boxes=[[w-66,h-220,w,h],[0,h-31,w,h],...moored]
    boxes.push([0,0,83,98])
    if(!key.hidden)boxes.push([0,h-76,keyWidth||=key.offsetWidth+16,h])
    let beside=[]
    if(!tour)boxes.push([w-340,0,w,100])
    else if(!pin.hidden){
      const [x,y]=projection(tour.sample.location)
      const right=(parseFloat(pin.style.width)||36)-spotOf[0]
      boxes.push([x-spotOf[0],y-spotOf[1],x+right,y+8])
      // Where the ship stands in the way, the name goes just beyond it.
      beside=[right+3,spotOf[0]+3]
    }
    const labelled=new Set()
    for(const {x,y,f} of hits){
      if(comparison&&!tour&&zoom<2&&f!==active)continue
      ctx.font=(f===active?'bold 13px':'600 11px')+' system-ui'
      const name=f.properties.name.split(' · ')[0],width=ctx.measureText(name).width
      if(labelled.has(name))continue
      for(const [left,top] of [[x+10,y-9],...beside.length?[[x+beside[0],y-9],[x-width-beside[1],y-9]]:[],[x-width-10,y-9],[x-width/2,y-29],[x-width/2,y+10]]){
        if(left<3||left+width>w-3||top<2||top+18>h)continue
        if(boxes.some(([a,b,c,d])=>left<c&&left+width>a&&top<d&&top+18>b))continue
        if(f!==active&&hits.some(p=>p.x>left-4&&p.x<left+width+4&&p.y>top-3&&p.y<top+21))continue
        boxes.push([left-6,top-3,left+width+6,top+21])
        labelled.add(name)
        ctx.strokeStyle='#122e36e6';ctx.lineWidth=3;ctx.strokeText(name,left,top+13)
        ctx.fillStyle=f===active?'#ffe89a':'#fffdf3';ctx.fillText(name,left,top+13)
        break
      }
    }
    if(!tour)named(boxes.concat(hits.map(({x,y})=>[x-5,y-5,x+5,y+5])))
    placeEntry()
  }
  // Rivers appear by rank while zooming in. Germany and its neighbours have finer ones for a closer look.
  let rivers,finer
  const FINER=[3.6,46.1,16,55.1]
  // Leave out the common rivers where a drawn map has its own.
  // A fifth number is the size in pixels per degree from which that counts.
  function outside(ctx,[west,south,east,north,from=0],{projection,w,h}){
    if(projection.scale()*Math.PI/180<from)return
    if(globe&&geoDistance([(west+east)/2,(south+north)/2],[lon,lat])>1.4)return
    const corners=[[west,south],[east,south],[east,north],[west,north]].map(p=>projection(p))
    ctx.beginPath()
    ctx.rect(0,0,w,h)
    corners.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p))
    ctx.closePath()
    ctx.clip('evenodd')
  }
  function streams(ctx,view){
    // Each rank is one stroke. Ranks arrive in order.
    const ranked=found=>{
      const ranks=new Map()
      for(const [rank,lines] of found){
        if(!ranks.has(rank))ranks.set(rank,[])
        for(const points of lines)ranks.get(rank).push(course(points))
      }
      return [...ranks]
    }
    if(!rivers){
      rivers=[]
      load('./earth/rivers.json').then(found=>{rivers=ranked(found);draw()}).catch(()=>{})
    }
    const [west,south,east,north]=FINER,close=view.projection.scale()*Math.PI/180>120&&lon>west-3&&lon<east+3&&lat>south-2&&lat<north+2
    if(close&&!finer){
      finer=[]
      Promise.all(['./earth/rivers.json','./earth/rivers-centre.json'].map(file=>load(file))).then(([common,fine])=>{
        const within=([x,y])=>x>west&&x<east&&y>south&&y<north
        finer=ranked([...common.map(([rank,lines])=>[rank,lines.filter(points=>!points.some(within))]),...fine].sort((a,b)=>a[0]-b[0]))
        draw()
      }).catch(()=>{})
    }
    const most=2+2.6*Math.log2(zoom),{seen,line}=begin(ctx,view)
    ctx.lineJoin=ctx.lineCap='round'
    ctx.strokeStyle=historical&&tone.globe?`rgb(${tone.globe[3].map(c=>Math.round(c*205))})`:'#2f7480'
    for(const [rank,courses] of close&&finer.length?finer:rivers){
      if(rank>most)break
      ctx.beginPath()
      for(const course of courses)if(seen(course))line(course,true)
      ctx.globalAlpha=.85*Math.min(1,most-rank+.25)
      ctx.lineWidth=Math.min(2.2,.55+.16*(most-rank))
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  // slow tells whether drawing the maps last took more than 4 ms.
  let stood='',passed='',rest,slow=false,cost=0,settled=0,arrival=0
  const turner=turningPicture()
  function again(){if(!frame)frame=requestAnimationFrame(render)}
  function draw(){stale=true;clearTimeout(arrival);arrival=0;changing.touch();again()}
  // A copy of the lands and borders at rest, for when only the events above them change. draw() makes it out of date.
  let stale=true,kept=null,stressed
  const copy=document.createElement('canvas'),dot=Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d')
  function keep(key){
    if(copy.width!==canvas.width||copy.height!==canvas.height)Object.assign(copy,{width:canvas.width,height:canvas.height})
    const on=copy.getContext('2d')
    on.globalCompositeOperation='copy'
    on.drawImage(canvas,0,0)
    kept=key
  }
  // Many maps arrive one after another. When drawing all of them takes long, those that arrive meanwhile share a picture.
  function arrived(){
    if(arrival)return
    const wait=rest||cost<20||!onTheWay()?0:settled+Math.min(500,cost)-performance.now()
    if(wait>0)arrival=setTimeout(draw,wait)
    else draw()
  }
  // The full picture follows when the map rests. The time counts from the end of the last picture. A finger or mouse button that
  // holds the map often stops for a moment, and the graphics card may be behind, so the full picture then waits longer.
  function pause(){
    clearTimeout(rest)
    rest=setTimeout(()=>{rest=setTimeout(()=>{rest=0;draw()},pinch||drag?1000:120)})
  }
  // The date of a city whose development is open. It fills up on the way to a later one. True: the map flows into it.
  let developed=null
  const changing=flow(canvas,()=>[lon,lat,zoom,turned,globe,angle.value,canvas.clientWidth,canvas.clientHeight,historical,Boolean(solid)].join(),again)
  function develop(stage){
    const before=developed
    developed=stage
    if(!stage||!before||solid||!historical||document.hidden||still()||before.plan.id!==stage.plan.id||before.year===stage.year){
      changing.stop()
      ground.setStage(stage)
      return false
    }
    const steps=stage.year>before.year?passage(stage.plan.items,before.year,stage.year,stage.plan.view):[{}]
    changing.begin(steps.map((step,i)=>()=>ground.setStage({...stage,...step,moment:i===steps.length-1?stage.moment:undefined})))
    return true
  }
  new ResizeObserver(draw).observe(canvas)
  function hideEntry(){
    popup.hidden=true
    pinned=false
    preview=null
    canvas.style.cursor=''
  }
  function placeEntry(){
    if(!preview)return
    const [px,py,front]=preview.place?screenPoint(preview.place,scene):[]
    const spot=preview.place?front>0&&{x:px,y:py}:tour&&preview===active&&!pin.hidden?{x:pin.offsetLeft+new DOMMatrix(pin.style.transform).e+spotOf[0],y:pin.offsetTop+new DOMMatrix(pin.style.transform).f+spotOf[1]}:hits.find(p=>p.f===preview)
    if(!spot){hideEntry();return}
    const {x,y}=spot
    const w=popup.offsetWidth,h=popup.offsetHeight
    const maxX=host.clientWidth-w-8,maxY=host.clientHeight-h-8
    let left=x+16,top=y-h/2
    if(left>maxX)left=x-w-16
    if(left<8){left=x-w/2;top=y>h+20?y-h-14:y+14}
    popup.style.left=clamp(left,8,maxX)+'px'
    popup.style.top=clamp(top,8,maxY)+'px'
  }
  new ResizeObserver(()=>{if(pinned)placeEntry()}).observe(popup)
  function entry(f,lock){
    if(f===preview&&lock===pinned)return
    preview=f;pinned=lock
    popup.classList.toggle('pinned',lock)
    popup.style.setProperty('--ink',color(f))
    const visits=lock?stops.filter(s=>geoDistance(point(s),point(f))<.00015):[f]
    placeCard(popup,visits,f,s=>formatDate(s.properties.date)+' · '+tr(currentJourney(s.properties.journey_id)[0]),focus,(section,item)=>{
      const p=item.properties
      section.innerHTML='<div class="entryMeta"></div><h3></h3><p></p><div class="entrySource"></div>'
      section.querySelector('.entryMeta').textContent=tr(currentJourney(p.journey_id)[0])+' · '+formatDate(p.date)
      section.querySelector('h3').textContent=p.name
      section.querySelector('p').textContent=p.description
      const source=section.querySelector('.entrySource')
      source.textContent=lock?p.reference:tr('Zum Öffnen auf den Punkt klicken')
      if(lock&&p.source){
        const link=document.createElement('a')
        link.href=p.source;link.target='_blank';link.rel='noopener'
        link.textContent=tr('Quelle ↗︎')
        source.append(' · ',link)
      }
    })
    get('dismiss').hidden=!lock
    popup.hidden=false
    if(!lock)placeEntry()
  }
  // Journeys near a tap. Several open as a list.
  function openRoutes(found,place,current=found.length===1?found[0]:null){
    preview={place,about:current?.about};pinned=true
    popup.classList.add('pinned')
    popup.style.setProperty('--ink',(current||found[0]).about.colour)
    const german=Number(language==='de')
    placeCard(popup,found,current,({about})=>about.dates[german]+' · '+about.names[german],item=>openRoutes(found,place,item),(section,{about})=>about.place?townCard(section,{about}):routeCard(section,{about},{
      details:expeditionStops,
      follow:comparison?id=>playArchive([comparison.rows.find(r=>r.id===id)]):tourNames[about.expedition]&&(id=>startTrip(id))
    }))
    get('dismiss').hidden=popup.hidden=false
    draw()
  }
  get('dismiss').onclick=()=>{hideEntry();canvas.focus();draw()}
  el.addEventListener('cancel',e=>{
    if(el.classList.contains('immersive')){e.preventDefault();fullscreen(false)}
    else if(bare){e.preventDefault();setBare(false)}
    else if(pinned){e.preventDefault();hideEntry()}
  })
  function overview(id){
    hideEntry()
    if(comparison&&!tour){
      const [,,west,south,east,north]=comparison.area||['','',-180,-90,180,90]
      const width=east-west+(west>east?360:0)
      lon=((west+width/2+540)%360)-180
      lat=(south+north)/2
      zoom=clamp((globe?85:150)/Math.max(width,north-south),1,4)
    }else if(id){
      const trip=journeys[id]
      lon=trip[3];lat=trip[4];zoom=trip[5]
      if(globe&&zoom>1)zoom*=.45
    }else{lon=globe?155:135;lat=globe?-24:0;zoom=1}
    if(!globe&&zoom===1)lat=0
    active=null
    describe()
  }
  function describe(){
    const i=stops.indexOf(active)
    select.value=String(i)
    select.disabled=!stops.length
    get('previous').disabled=i<=0
    get('next').disabled=i>=stops.length-1
    get('stopCount').textContent=(active?(i+1)+' / ':'')+stops.length
    const box=get('stopInfo')
    box.replaceChildren()
    if(active){
      const p=active.properties
      const title=document.createElement('strong')
      title.style.color=color(active)
      title.textContent=p.name+' · '+formatDate(p.date)
      const [x,y]=point(active)
      box.append(title,document.createElement('br'),tr(currentJourney(p.journey_id)[0])+' · '+coord(y,2)+'° '+(y<0?'S':'N')+' · '+coord(x,2)+'° '+(x<0?'W':east()))
    }else box.textContent=tr(stops.length?matchMedia('(pointer:coarse)').matches?'Wähle eine Station auf der Karte oder in der Liste. Zieh die Karte zum Zoomen auf oder zu und dreh sie mit derselben Geste.':'Wähle eine Station auf der Karte oder in der Liste. Scrollen zum Zoomen, Umschalt + Scrollen zum Drehen des Globus, Umschalt + Ziehen oder zwei Finger zum Drehen der Karte.':'Schalte eine Reise ein, um ihre Stationen zu sehen.')
    draw()
  }
  function focus(f){
    if(!f)return
    if(tour){
      seek(stops.indexOf(f))
      entry(f,true)
      return
    }
    active=f
    lon=point(f)[0]
    lat=point(f)[1]
    zoom=Math.max(zoom,globe?1.5:2.5)
    describe()
    entry(f,true)
  }
  function update(){
    abouts.clear()
    hideEntry()
    const visible=[]
    select.replaceChildren(new Option(tr('Station wählen'),'-1'))
    let index=0
    const comparing=comparison&&!tour
    get('baseJourneys').hidden=!!comparing
    get('comparison').hidden=!comparing
    get('tripStart').disabled=false
    const groups=comparing?comparisonGroups():Object.entries(journeys)
    for(const [id,[name]] of groups){
      const checked=comparing?!comparison.excluded.has(id):enabled.has(id)
      if(!comparing)get('layer-'+id).checked=checked
      if(!checked)continue
      const group=document.createElement('optgroup')
      group.label=tr(name)
      for(const f of (comparing?comparison.features.get(id):data.features)){
        const p=f.properties
        if(p.journey_id!==id)continue
        visible.push(f)
        if(f.geometry.type==='Point')group.append(new Option(p.name+' · '+formatDate(p.date),String(index++)))
      }
      select.append(group)
    }
    stops=visible.filter(f=>f.geometry.type==='Point')
    lines=visible.filter(f=>f.geometry.type==='MultiLineString')
    // Keep a consistent stacking order on shared passages.
    lines.sort((a,b)=>Number(b.properties.journey_id==='resolution')-Number(a.properties.journey_id==='resolution'))
    if(!stops.includes(active))active=null
    get('saveRoute').disabled=!visible.length
    get('saveRoute').onclick=()=>download(JSON.stringify({type:'FeatureCollection',features:visible}),comparing?'Expeditions.geojson':'Cook-Forster.geojson','application/geo+json')
    describe()
  }
  function isolate(ids){
    enabled.clear()
    ids.forEach(id=>enabled.add(id))
    update()
    overview(ids.length===1?ids[0]:null)
  }
  get('allCook').onclick=()=>isolate(Object.keys(cook))
  function journeyRows(){
    get('cookList').replaceChildren()
    get('forsterList').replaceChildren()
    for(const [id,[name,dates,ink]] of Object.entries(journeys)){
      const row=document.createElement('div')
      const label=document.createElement('label')
      const check=document.createElement('input')
      check.id='layer-'+id
      check.type='checkbox';check.checked=true;check.style.accentColor=ink
      check.onchange=()=>{
        if(check.checked)enabled.add(id)
        else enabled.delete(id)
        update()
        if(enabled.size===1)overview([...enabled][0])
      }
      const voyage=cook[id]
      label.append(check)
      if(voyage){
        const sample=document.createElement('span'),ship=copyOf(vesselFor(id,'sea',1),46)
        sample.className='shipSample'
        sample.style.borderBottom='3px solid '+ink
        sample.append(ship)
        label.append(sample)
        label.title=tr(name)+' · '+voyage.ships
      }
      label.append(tr(voyage?name.split(' · ')[0]:name))
      const date=document.createElement('small');date.textContent=tr(dates)
      label.append(date)
      if(voyage){
        const ships=document.createElement('small')
        ships.textContent=voyage.ships
        label.append(ships)
      }
      const btn=document.createElement('button')
      btn.append(createElement(Scan))
      btn.title=language==='de'?name+' zentrieren':`Centre ${tr(name)}`
      btn.setAttribute('aria-label',btn.title)
      btn.onclick=()=>{check.checked=true;enabled.add(id);update();overview(id)}
      row.append(label)
      if(voyage){
        const only=document.createElement('button')
        only.textContent=tr('Nur')
        only.title=language==='de'?'Nur '+name+' anzeigen':`Show only ${tr(name)}`
        only.setAttribute('aria-label',only.title)
        only.onclick=()=>isolate([id])
        row.append(only)
      }
      row.append(btn)
      get(voyage?'cookList':'forsterList').append(row)
    }
  }
  // The place on the course within the sign that travels, from its upper left corner.
  let spotOf=[18,18],vessel=null,sign=null,left=false
  const berths=new WeakMap()
  const sharpness=()=>Math.min(3,Math.max(2,devicePixelRatio||1))
  // A picture of its own of a vessel, for the page.
  function copyOf(name,wide,left=false){
    const sharp=sharpness(),from=shipPicture(name,Math.round(wide*sharp),left),copy=document.createElement('canvas')
    copy.width=from.width;copy.height=from.height
    copy.getContext('2d').drawImage(from,0,0)
    copy.style.width=wide+'px';copy.style.height=wide*SHIP[1]/SHIP[0]+'px'
    copy.setAttribute('aria-hidden','true')
    return copy
  }
  const byWheel={pekingparis:Car,stinnes:Car,croisiere:Car,'hedin-1933':Car,stevens:Bike,murphy:Bike}
  // Sizes the ship or the walker that travels for the zoom, without drawing it anew.
  function fit(){
    const wide=(host.clientWidth<600?88:100)*shipSize(scale),tall=wide*SHIP[1]/SHIP[0],[u,v]=keel(sign)
    spotOf=[wide*u,tall*v]
    pin.style.width=wide+'px';pin.style.height=tall+'px'
    return wide
  }
  function dress(){
    const wheels=tour.mode==='land'&&Object.hasOwn(byWheel,tour.id)?byWheel[tour.id]:null
    sign=vessel||(wheels?null:onFoot(tour.mode))
    pin.classList.toggle('ship',!!sign)
    pin.classList.toggle('foot',!!sign&&!vessel)
    if(sign){
      pin.replaceChildren(copyOf(sign,fit(),left))
    }else{
      pin.style.width=pin.style.height=''
      spotOf=[18,18]
      pin.replaceChildren(createElement(tour.mode==='port'?Anchor:tour.mode==='air'?Plane:wheels||Sailboat))
    }
  }
  // The bow, or the walker, points where the journey goes on the screen. On a course straight up or down it stays as it was.
  function heading(x,y){
    if(!sign||!tour.sample.next)return
    const [a,b,front]=screenPoint(tour.sample.next,scene)
    if(!(front>0)||Math.abs(a-x)<=Math.abs(b-y)*.35||Math.abs(a-x)<.01||a<x===left)return
    left=a<x
    dress()
  }
  const player=el.querySelector('.voyagePlayer'),panel=el.querySelector('.atlasPanel')
  const choice=get('tripChoice'),progress=get('tripTime'),play=get('tripPlay'),follow=get('tripFollow')
  const pin=get('tripPin'),chapters=get('tripChapters')
  // The switch beside the journey, because full screen on a phone leaves little room above.
  const tripMusic=get('tripMusic')
  tripMusic.onclick=()=>setMusic(!music.on)
  function musicLabel(){
    tripMusic.setAttribute('aria-pressed',String(music.on))
    tripMusic.title=music.on?tr('Musik ausschalten'):tr('Musik einschalten')
    tripMusic.setAttribute('aria-label',tripMusic.title)
  }
  onMusic(musicLabel)
  onLanguage(musicLabel)
  const tourNames={
    resolution:'2. Reise · Cook & Forster',endeavour:'1. Reise · Cook',discovery:'3. Reise · Cook',
    russland:'Forster · Russland',rhein:'Forster & Humboldt'
  }

  let tour,restore,animation=0,lastTick,queue=[],queueIndex=0,advanceTimer,request=0
  const queueInfo=get('queuePosition')
  function queueLabel(){
    queueInfo.hidden=queue.length<2
    queueInfo.textContent=tr('Expedition')+' '+(queueIndex+1)+' / '+queue.length
  }
  function showArchiveRoute(){
    const {row,record}=tour
    const {points,line}=localRoute(row,record)
    stops=points
    lines=[line]
    active=null
    get('saveRoute').disabled=false
    get('saveRoute').onclick=()=>download(JSON.stringify({type:'FeatureCollection',features:[line,...points]}),row.id+'.geojson','application/geo+json')
  }
  async function playArchive(selection,index=0){
    if(historical)await setMode(false)
    const token=++request,row=selection[index]
    pauseTrip()
    try{
      const record=row.page===null?null:await loadExpedition(row)
      if(token!==request||!el.open)return
      queue=selection
      queueIndex=index
      startTrip(row.id,null,row,record)
    }catch(error){
      console.error(error)
      get('atlasLoading').hidden=false
      get('atlasLoading').textContent=tr('Reisekarte konnte nicht geladen werden.')
    }
  }
  async function showRoutes(rows,area){
    endTrip()
    const token=++request,batches=new Map()
    get('atlasLoading').hidden=false
    try{
      const records=new Map(await Promise.all(rows.filter(r=>r.page!==null).map(async r=>[r.id,await loadExpedition(r,batches)])))
      if(token!==request||!el.open)return
      comparison={rows,area,records,legend:new Map(),features:new Map(),excluded:new Set()}
      active=null
      update()
      if(historical){get('atlasLoading').hidden=true;draw();return}
      journeyMusic()
      overview()
      if(!area&&rows.length<12){
        ;[lon,lat]=point(stops[0])
        if(rows.length===1)zoom=tripZoom(rows[0].id)
        draw()
      }
      panel.scrollTop=0
    }catch(error){
      console.error(error)
      get('atlasLoading').textContent=tr('Reisekarte konnte nicht geladen werden.')
      return
    }
    get('atlasLoading').hidden=true
  }
  function comparisonGroups(){
    const {rows,records,features,legend,excluded,area}=comparison
    const box=get('comparison'),reset=document.createElement('button')
    reset.textContent=language==='de'?'Zu Cook und Forster':'To Cook and Forster'
    reset.onclick=()=>{leaving();comparison=null;active=null;journeyMusic();update();overview()}
    const heading=document.createElement('strong')
    heading.textContent=(area?area[language==='de'?1:0]+' · ':'')+(rows.length-excluded.size)+' / '+rows.length
    const list=document.createElement('div')
    list.className='compareList'
    list.scrollTop=0
    const previous=box.querySelector('.compareList')?.scrollTop||0
    // One journey needs no list to choose from: its name and story stand at the top.
    if(rows.length===1){
      const [row]=rows,years=document.createElement('small')
      years.textContent=[dates(row.years),travellers(row,language)].filter(Boolean).join(' · ')
      heading.textContent=row[language]
      heading.append(years)
      box.replaceChildren(heading,explorer(row.id),reset)
    }else box.replaceChildren(reset,heading,list)
    for(const [i,row] of rows.entries()){
      const {id}=row,record=records.get(id)
      const title=dates(row.years)+' · '+row[language]
      const ink=journeys[id]?.[2]||'hsl('+Math.round(i*137.508%360)+' 75% 34%)'
      legend.set(id,[title,row.years,ink])
      if(record){
        const {points,line}=localRoute(row,record)
        features.set(id,[line,...points])
      }else features.set(id,data.features.filter(f=>f.properties.journey_id===id))
      const label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span')
      check.type='checkbox'
      check.checked=!excluded.has(id)
      check.style.accentColor=ink
      name.style.borderLeft="3px solid "+ink
      name.style.paddingLeft="7px"
      check.onchange=()=>{
        if(check.checked)excluded.delete(id)
        else excluded.add(id)
        active=null
        update()
        get('comparison').querySelectorAll('input')[i].focus({preventScroll:true})
      }
      name.textContent=title+' · '+travellers(row,language)
      label.append(check,name)
      list.append(label)
    }
    list.scrollTop=previous
    get('tripStart').disabled=rows.length===excluded.size
    return legend
  }
  // One expedition with all its stops, as in a link such as #forster?route=vinland.
  // stop: the traveller stands at this stop, counted from 0. play: and goes on to the next one.
  async function openExpedition(id,stop,play){
    const row=await findExpedition(id)
    if(!row)return
    if(historical)await setMode(false)
    await showRoutes([row])
    const record=comparison?.rows[0]===row&&comparison.records.get(id)
    if(!record||!(stop>=0))return
    queue=[row]
    queueIndex=0
    startTrip(id,null,row,record)
    seek(stop)
    if(!play||tour.time===stops.length-1)return
    tour.until=tour.time+1
    resumeTrip()
  }
  // All journeys, for the menu of the player and the one that opens at first.
  let archive,archiveLoading
  function loadArchive(){
    archiveLoading??=expeditions().then(rows=>{
      archive=rows
      if(tour){journeyChoices();choice.value=tour.id}
      return rows
    }).catch(error=>{archiveLoading=null;throw error})
    return archiveLoading
  }
  // The view opens with any one journey. Journeys that the person chose stay.
  let offered
  async function offerJourney(){
    if(comparison&&(comparison.rows.length>1||comparison.rows[0].id!==offered))return
    const token=request
    try{
      const rows=(await loadArchive()).filter(r=>r.id!==offered)
      if(token!==request||!el.open)return
      const row=rows[Math.floor(Math.random()*rows.length)]
      offered=row.id
      await showRoutes([row])
    }catch(error){console.error(error)}
  }
  const browse=catalogue(rows=>{leaving();return playArchive(rows)},(rows,area)=>{
    leaving()
    if(historical)chronicle.showRoutes()
    return showRoutes(rows,area)
  })
  get('chooseRoutes').onclick=get('archiveOpen').onclick=()=>{pauseTrip();browse()}
  get('showEveryRoute').onclick=()=>browse(true)
  onLanguage(()=>{
    get('chooseRoutes').textContent=language==='de'?'Expeditionen wählen':'Choose expeditions'
    el.querySelector('.voyageOverview').textContent=language==='de'?'Übersicht der Expeditionsleiter':'Overview of the leaders'
    get('showEveryRoute').textContent=language==='de'?'Alle zeigen':'Show all'
  })

  function transport(){
    const end=tour.time===stops.length-1
    play.replaceChildren(createElement(animation?Pause:end?RotateCcw:Play))
    play.title=tr(animation?'Pause':end?'Wiederholen':'Abspielen')
    play.setAttribute('aria-label',play.title)
    pin.classList.toggle('under',!!animation)
  }
  function pauseTrip(){
    clearTimeout(advanceTimer)
    cancelAnimationFrame(animation)
    animation=0
    if(tour)transport()
  }
  function centreTrip(){
    if(follow.getAttribute('aria-pressed')==='true'){
      ;[lon,lat]=tour.sample.location
    }
    draw()
  }
  function setTime(time){
    const end=stops.length-1
    tour.time=clamp(time,0,end)
    const i=Math.floor(tour.time)
    tour.sample=tour.at(tour.time)
    const next=vesselFor(tour.id,tour.sample.mode,i+1,tour.row?.year??1770),changed=next!==vessel
    if(tour.mode!==tour.sample.mode||changed){
      tour.mode=tour.sample.mode
      vessel=next
      dress()
    }
    progress.value=tour.time
    progress.style.setProperty('--pct',tour.time/end*100+'%')
    get('tripPrev').disabled=tour.time===0
    get('tripNext').disabled=tour.time===end
    const [x,y]=tour.sample.location
    if(!animation||!tour.lastReadout||performance.now()-tour.lastReadout>=100||tour.time===end){
      tour.lastReadout=performance.now()
      get('tripLocation').textContent=coord(y,1)+'° '+(y<0?'S':'N')+' · '+coord(x,1)+'° '+(x<0?'W':east())+' · ≈ '+tour.sample.km.toLocaleString(language)+' km'
    }
    if(active!==stops[i]||changed){
      active=stops[i]
      const p=active.properties
      const title=formatDate(p.date)+' · '+p.name
      get('tripTitle').textContent=title
      get('tripExpedition').textContent=tour.row?dates(tour.row.years)+' · '+tour.row[language]:''
      const leader=tour.record?travellers(tour.row,language):expeditionLeader(tour.id,p.date),ship=vessel&&vesselName(vessel,language)
      get('tripLeader').textContent=ship&&!leader.includes(ship)?ship+' · '+leader:leader
      get('tripText').textContent=p.description
      const shipLink=get('tripShip')
      shipLink.hidden=!vessel||flies(vessel)
      shipLink.textContent=language==='de'?'Zum Schiff':'About the ship'
      shipLink.href='#ships?ship='+vessel
      const source=get('tripSource')
      get('tripReference').textContent=p.reference
      source.textContent=p.source?tr('Quelle ↗︎'):''
      if(p.source)source.href=p.source
      else source.removeAttribute('href')
      const target=i===end?tr('Ziel erreicht'):tr('Weiter nach')+' '+stops[i+1].properties.name
      get('tripTarget').textContent=(i+1)+' / '+stops.length+' · '+target
      pin.title=title+' · '+tr('Eintrag öffnen')
      pin.setAttribute('aria-label',pin.title)
      progress.setAttribute('aria-valuetext',title)
      chapters.querySelector('[aria-current]')?.removeAttribute('aria-current')
      const row=chapters.children[i]
      row.setAttribute('aria-current','step')
      const bounds=panel.getBoundingClientRect(),r=row.getBoundingClientRect()
      if(r.bottom>bounds.bottom||r.top<bounds.top)panel.scrollTop+=r.top-bounds.top-40
      describe()
    }
    centreTrip()
  }
  const tripReading=least=>readingTime(get('tripTitle').textContent+get('tripText').textContent,least)
  function tick(now){
    const dt=clamp(now-lastTick,0,80)
    lastTick=now
    setTime(Math.min(tour.until??Infinity,tour.time+dt*Number(get('tripSpeed').value)/tripReading(6500)))
    if(tour.time===tour.until){
      delete tour.until
      pauseTrip()
    }else if(tour.time===stops.length-1){
      pauseTrip()
      if(queueIndex+1<queue.length)advanceTimer=setTimeout(()=>playArchive(queue,queueIndex+1),tripReading(3500)/Number(get('tripSpeed').value))
    }
    else animation=requestAnimationFrame(tick)
  }
  function resumeTrip(){
    clearTimeout(advanceTimer)
    hideEntry()
    if(tour.time===stops.length-1)setTime(0)
    lastTick=performance.now()
    animation=requestAnimationFrame(tick)
    transport()
  }
  function seek(time){
    pauseTrip()
    hideEntry()
    follow.setAttribute('aria-pressed','true')
    setTime(time)
    transport()
  }
  function journeyChoices(){
    const option=row=>new Option(dates(row.years)+' · '+row[language],row.id)
    const part=(label,rows)=>{
      const group=document.createElement('optgroup')
      group.label=label
      group.append(...rows.map(option))
      return group
    }
    choice.replaceChildren()
    if(queue.length>1)choice.append(part(language==='de'?'Auswahl':'Selection',queue))
    if(archive){
      const chosen=new Set(queue.length>1?queue.map(row=>row.id):[])
      for(const {names,rows} of byPeriod(archive.filter(row=>!chosen.has(row.id))))choice.append(part(names[language==='de'?1:0],rows))
      return
    }
    // Until the archive is there.
    if(queue.length>1)return
    for(const [id,title] of Object.entries(tourNames))choice.add(new Option(tr(title),id))
    if(tour?.row&&!tourNames[tour.id])choice.add(option(tour.row))
  }
  // The music of the journey that plays, or of those on the map. The first ones of the atlas are those of James Cook and Georg Forster.
  function journeyMusic(){
    const rows=tour?[tour.row].filter(Boolean):comparison?.rows
    if(!rows?.length)return setScene({area:'x',years:[1768,1790],first:'grenadiers'})
    const years=rows.map(row=>row.year)
    setScene({area:rows.every(row=>row.kind==='polar')?'a':'x',years:[Math.min(...years),Math.max(...years)],places:rows.flatMap(row=>row.terms.split(/[^\p{L}]+/u))})
  }
  function startTrip(id,initial,row=null,record=null){
    request++
    get('atlasLoading').hidden=true
    if(!row){queue=[];queueIndex=0}
    queueLabel()
    pauseTrip()
    if(!tour)restore={enabled:[...enabled],active,lon,lat,zoom,globe,scroll:panel.scrollTop}
    hideEntry()
    vessel=null
    tour={id,row,record,ink:['polar','air'].includes(row?.kind)?'#006094':row?.kind==='land'?'#8f3c7c':'#bd480e'}
    journeyChoices()
    if(!archive)loadArchive().catch(error=>console.error(error))
    journeyMusic()
    if(record)showArchiveRoute()
    else isolate([id])
    tour.at=voyageTrack(lines[0],stops)
    el.classList.add('touring')
    player.hidden=false
    get('tripStart').hidden=true
    choice.value=id
    progress.max=stops.length-1
    follow.setAttribute('aria-pressed','true')
    el.style.setProperty('--tripInk',color(stops[0]))
    buildChapters()
    panel.scrollTop=0
    zoom=tripZoom(id)
    setTime(Math.max(0,stops.indexOf(initial)))
    if(tour.time===stops.length-1)transport()
    else resumeTrip()
  }
  function buildChapters(){
    get('tripExplorer').replaceChildren(explorer(tour.id))
    chapters.replaceChildren(...stops.map((f,i)=>{
      const row=document.createElement('button'),date=document.createElement('time')
      date.textContent=formatDate(f.properties.date)
      row.append(date,f.properties.name)
      row.onclick=()=>seek(i)
      return row
    }))
  }
  function tripZoom(id){
    if(!journeys[id]){
      const extent=Math.max(...stops.map(f=>geoDistance(point(f),point(stops[0]))))
      return clamp(1.2/Math.max(.02,extent),1.1,50)*(globe?1:1.55)
    }
    return cook[id]?(globe?1.15:2.1):journeys[id][5]*(globe ? .45 : 1)
  }
  function endTrip(){
    request++
    queue=[]
    if(!tour)return
    pauseTrip()
    tour=null
    if(!historical)journeyMusic()
    el.classList.remove('touring')
    player.hidden=pin.hidden=true
    get('tripStart').hidden=false
    chapters.replaceChildren()
    enabled.clear()
    restore.enabled.forEach(id=>enabled.add(id))
    update()
    if(comparison)overview()
    else if(restore.globe===globe){
      ;({lon,lat,zoom,active}=restore)
      describe()
    }else overview()
    panel.scrollTop=restore.scroll
  }
  get('tripStart').onclick=()=>{
    const current=active?.properties.journey_id
    if(comparison){
      const rows=comparison.rows.filter(r=>!comparison.excluded.has(r.id))
      return playArchive(rows,Math.max(0,rows.findIndex(r=>r.id===current)))
    }
    const id=tourNames[current]?current:Object.keys(tourNames).find(k=>enabled.has(k))||'resolution'
    startTrip(id,active)
  }
  choice.onchange=()=>{
    const id=choice.value,place=queue.findIndex(row=>row.id===id)
    if(queue.length>1&&place>=0)playArchive(queue,place)
    else if(tourNames[id])startTrip(id)
    else playArchive([archive.find(row=>row.id===id)])
  }
  get('tripExit').onclick=()=>{
    const id=tour.id
    endTrip()
    // Another journey than the single one on the map was chosen in the player. It stays on the map.
    const row=comparison?.rows.length===1&&comparison.rows[0].id!==id&&archive?.find(r=>r.id===id)
    if(row)showRoutes([row])
  }
  get('tripPrev').onclick=()=>seek(Math.ceil(tour.time)-1)
  get('tripNext').onclick=()=>seek(Math.floor(tour.time)+1)
  progress.oninput=()=>seek(+progress.value)
  play.onclick=()=>animation?pauseTrip():resumeTrip()
  follow.onclick=()=>{
    follow.setAttribute('aria-pressed',follow.getAttribute('aria-pressed')!=='true')
    centreTrip()
  }
  pin.onclick=()=>{
    pauseTrip()
    entry(active,true)
    draw()
  }
  function changeProjection(isGlobe){
    closeRelief(true)
    const changed=isGlobe!==globe
    globe=isGlobe
    get('mapTilt').hidden=globe
    host.classList.toggle("isGlobe",globe)
    get('world').setAttribute('aria-pressed',!globe)
    get('globe').setAttribute('aria-pressed',globe)
    if(historical){lat=flatLat(lat,zoom);draw();return}
    if(tour){
      if(changed)zoom=clamp(zoom*(globe ? .5 : 2),1,historical?closest(lon,lat):80)
      centreTrip()
    }else if(active){zoom=1;focus(active)}
    else overview(enabled.size===1?[...enabled][0]:null)
  }
  get('globe').onclick=()=>changeProjection(true)
  get('world').onclick=()=>changeProjection(false)
  get('home').onclick=()=>{
    if(solid)return solid.home()
    northUp.click()
    if(historical)return chronicle.home()
    if(!tour)return overview()
    zoom=tripZoom(tour.id)
    follow.setAttribute('aria-pressed','true')
    centreTrip()
  }
  select.onchange=()=>select.value==='-1'?overview():focus(stops[+select.value])
  get('next').onclick=()=>focus(stops[stops.indexOf(active)+1])
  get('previous').onclick=()=>focus(stops[stops.indexOf(active)-1])
  function magnify(k){if(solid)return solid.zoom(k);if(!pinned)hideEntry();zoom=clamp(zoom*k,1,historical?closest(lon,lat):80);draw()}
  get('near').onclick=()=>magnify(1.5)
  get('far').onclick=()=>magnify(1/1.5)
  trackpad(canvas,{
    swipe:(dx,dy)=>move(dx,dy),
    // Fingers on the map are followed below. Safari reports them here as well.
    rotate(degrees,twist){
      if(fingers.size)return
      if(twist){
        // A pinch on a trackpad always twists a little.
        const before=loose(twisted)
        twisted+=degrees
        turnBy(loose(twisted)-before)
      }else if(globe)spin(-degrees*scale/57.3,0)
    },
    zoom:k=>{if(!fingers.size)magnify(k)}
  })
  let twisted=0
  const loose=angle=>Math.sign(angle)*Math.max(0,Math.abs(angle)-10)
  canvas.addEventListener('gesturestart',()=>{twisted=0})
  canvas.addEventListener('gestureend',settle)
  // Close to north the map comes to rest there.
  function settle(){if(turned&&Math.abs(turned)<6)northUp.click()}
  const move=(dx,dy)=>spin(...upright(dx,dy,turned))
  function spin(dx,dy){
    if(tour)follow.setAttribute('aria-pressed','false')
    hideEntry()
    lon=(lon-dx*57.3/scale+540)%360-180
    const verticalScale=globe?scale:scale*Math.cos(Number(angle.value)*Math.PI/180)
    lat=clamp(lat+dy*57.3/verticalScale,-90,90)
    draw()
  }
  canvas.onkeydown=e=>{
    const dir={ArrowUp:[0,28],ArrowDown:[0,-28],ArrowLeft:[28,0],ArrowRight:[-28,0]}[e.key]
    if(dir){e.preventDefault();e.shiftKey&&dir[0]?turnBy(-dir[0]/28*15):move(...dir)}
    if(e.key==='+'||e.key==='=')magnify(1.4)
    if(e.key==='-')magnify(1/1.4)
  }
  function hit(e){
    const dist=p=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY)
    return hits.filter(p=>dist(p)<(e.pointerType==='touch'?18:11)).sort((a,b)=>dist(a)-dist(b))[0]?.f
  }
  const fingers=new Map()
  let drag,pinch,dragged=-Infinity
  // A finger never rests quite still.
  const slack=e=>e.pointerType==='touch'?8:4
  // Markers lie above the canvas, so a finger may also start on one of them.
  const onMap=e=>e.target===canvas||e.pointerType==='touch'&&!!e.target.closest('.historyMarkers,#tripPin')
  // The place between two fingers stays between them while they spread and move.
  function hold(){
    const [a,b]=[...fingers.values()],box=canvas.getBoundingClientRect()
    return {x:(a.x+b.x)/2-box.left-middle.at[0],y:(a.y+b.y)/2-box.top-middle.at[1],
      distance:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),angle:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}
  }
  const camera=()=>({globe,lon,lat,scale:middle.fit*zoom,turned,tilt:globe?0:Number(angle.value)*Math.PI/180})
  function startPinch(){
    drag=null
    for(const id of fingers.keys())canvas.setPointerCapture(id)
    pinch={...hold(),twist:0,turning:false}
    pinch.first=pinch.distance
    pinch.point=pointAt(camera(),pinch.x,pinch.y)
  }
  function movePinch(){
    const last=pinch
    pinch={...last,...hold()}
    magnify(pinch.distance/last.distance)
    const step=((pinch.angle-last.angle+540)%360+360)%360-180
    pinch.twist+=step
    if(pinch.turning)turnBy(step)
    else{
      // Fingers that pinch always twist a little. The map turns once they clearly go around each other.
      const around=Math.abs(pinch.twist)*Math.PI/360*pinch.distance
      pinch.turning=Math.abs(pinch.twist)>12&&around>14&&around>.7*Math.abs(pinch.distance-pinch.first)/2
    }
    if(tour&&follow.getAttribute('aria-pressed')==='true')return
    // Close to a pole a small step sideways would spin the globe.
    if(globe&&Math.abs(pinch.point[1])>70)move(pinch.x-last.x,pinch.y-last.y)
    else [lon,lat]=centreFor(camera(),pinch.point,pinch.x,pinch.y)
  }
  host.addEventListener('pointerdown',e=>{
    if(!onMap(e))return
    chronicle?.peek()
    if(e.pointerType==='touch'){
      if(e.isPrimary)fingers.clear()
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(fingers.size===2&&middle)startPinch()
      if(fingers.size>1)return
    }else if(!e.isPrimary)return
    pinch=null
    if(e.target===canvas)canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0}
  })
  host.addEventListener('pointermove',e=>{
    if(!drag&&e.target===canvas&&e.pointerType!=='touch'&&!pinned){
      const f=hit(e)
      if(f){canvas.style.cursor='pointer';entry(f,false)}
      else{
        hideEntry()
        const town=tour||e.buttons?null:townOf(e,5)
        chronicle?.peek(town)
        // Networks of thousands of roads can be opened too, but are not worth a search with every movement.
        if(town)canvas.style.cursor='pointer'
        else if(!tour&&!e.buttons&&nearby(atPixel(e.offsetX).marks.filter(m=>!m.quiet),atPixel(e.offsetX),e.offsetX,e.offsetY,9).length)canvas.style.cursor='pointer'
      }
    }
    const finger=fingers.get(e.pointerId)
    if(finger){finger.x=e.clientX;finger.y=e.clientY}
    if(pinch&&finger)return movePinch()
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.distance+=Math.hypot(dx,dy)
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.distance>slack(e)){
      if(!canvas.hasPointerCapture(e.pointerId))canvas.setPointerCapture(e.pointerId)
      if(e.shiftKey&&e.pointerType==='mouse')turnBy(dx/2)
      else move(dx,dy)
    }
  })
  canvas.onpointerleave=()=>{chronicle?.peek();if(!pinned)hideEntry()}
  const atPixel=x=>scene.left&&x<scene.left.cut?scene.left.other:scene
  const townOf=({offsetX:x,offsetY:y},reach)=>{
    const side=atPixel(x)
    return townAt(side.towns,x,y,reach)||spotAt(side.spots,x,y,reach)||(historical&&side===scene?chronicle.townAt(x,y):null)
  }
  function lift(e){
    const pinched=pinch&&fingers.has(e.pointerId)
    fingers.delete(e.pointerId)
    if(pinched){
      dragged=e.timeStamp
      pinch=null
      settle()
      if(fingers.size>1)startPinch()
      // The finger that stays goes on moving the map and never counts as a tap.
      else for(const [id,{x,y}] of fingers)drag={id,x,y,distance:Infinity}
      if(rest)pause()
      return
    }
    if(drag?.id!==e.pointerId)return
    if(drag.distance>slack(e)){dragged=e.timeStamp;settle()}
    else if(e.type==='pointerup'&&e.target===canvas&&!bare){
      // A town lies on the routes that meet there, so it comes before them.
      const f=atPixel(e.offsetX)===scene&&hit(e),touch=e.pointerType==='touch',town=!f&&!tour&&townOf(e,touch?14:5)
      const found=town?[town]:f||tour?[]:nearby(atPixel(e.offsetX).marks,atPixel(e.offsetX),e.offsetX,e.offsetY,touch?20:9)
      chronicle?.peek()
      if(historical&&found[0]?.about.event)chronicle.openEvent(found[0].about.event)
      else if(historical)chronicle.openRoutes(found)
      else if(f)focus(f)
      else if(found.length)openRoutes(found,pointAt(camera(),e.offsetX-middle.at[0],e.offsetY-middle.at[1]))
      else{hideEntry();draw()}
    }
    drag=null
    if(rest)pause()
  }
  host.addEventListener('pointerup',lift)
  host.addEventListener('pointercancel',lift)
  // A drag or pinch that began on a marker does not open it.
  host.addEventListener('click',e=>{if(e.timeStamp-dragged<400&&e.target.closest('.historyMarkers,#tripPin'))e.stopPropagation()},true)
  // Safari would otherwise enlarge the whole page.
  host.addEventListener('gesturestart',e=>{if(fingers.size)e.preventDefault()})
  get('leave').onclick=()=>el.close()
  el.onclose=()=>{
    setBare(false)
    if(el.classList.contains('immersive'))fullscreen(false)
    if(historical)setMode(false)
    if(location.hash==='#history')history.replaceState(history.state,'',location.pathname+location.search)
    document.querySelector('#expeditions[open]')?.close();endTrip();hideEntry();if(location.hash.startsWith('#forster')&&!macApp)history.replaceState(history.state,'',location.pathname+location.search)}
  async function load(url){
    const res=await fetch(url)
    if(!res.ok)throw Error(tr('Reisekarte konnte nicht geladen werden.'))
    return res.json()
  }
  async function prepare(){
    const surface=createSurface(host,()=>draw()).catch(()=>{
      old.checked=false
      old.disabled=gain.disabled=true
      get('sheetError').hidden=false
    })
    const [land,features,renderSurface,core]=await Promise.all([load('./land.json'),load('./forster.geojson'),surface,load('./atlas-core.json')])
    for(const f of features.features){
      if(f.geometry.type==='MultiLineString'&&core[f.properties.journey_id])f.geometry=core[f.properties.journey_id]
    }
    earth=land
    data=features
    original=data.features.map(f=>f.properties)
    localizeData()
    paint=renderSurface
    chartChoice.disabled=!paint
    chartChoice.options[1].disabled=!paint||paint.maxSize<8192
    sheet()
    update()
    changeProjection(location.hash!=='#forster-map')
  }
  function localizeData(){
    data.features.forEach((f,i)=>{
      const p=original[i]
      f.properties=language==='de'?p:{...p,name:tr(p.name),...english[p.id],
        reference:p.reference.replace('Kap.','ch.').replace('1. Reise','First voyage').replace('3. Reise','Third voyage')}
    })
  }
  onLanguage(()=>{
    el.lang=language
    translateStatic()
    chartOptions()
    mapControls()
    modeLabels()
    journeyRows()
    journeyChoices()
    if(!data)return
    const saved=stops.indexOf(preview),locked=pinned
    localizeData()
    update()
    if(tour){
      if(tour.record)showArchiveRoute()
      queueLabel()
      choice.value=tour.id
      buildChapters()
      active=null
      setTime(tour.time)
      transport()
    }
    if(locked&&stops[saved])entry(stops[saved],true)
  })
  // The museum of inventions and the overviews of people, cities and aircraft need no map. They stand alone, and the globe
  // loads once one of them leads to a place on it.
  const alone=()=>el.classList.contains('pageOnly'),toMap=async(historyMode=true,area)=>{
    if(!alone())return
    await open(historyMode)
    if(area){await chronicle.openYears(area);await regionChart()}
  }
  async function openPage(show){
    if(data){endTrip();hideEntry()}
    el.classList.add('pageOnly')
    el.showModal()
    await needChronicle()
    if(el.open)await show?.()
  }
  el.addEventListener('click',e=>{
    if(!alone()||detailOpen()||!e.target.closest('.inventionGallery [data-close],.overviewHead>.icon:not(.goBack)'))return
    e.stopPropagation()
    openLink('#start')
  },true)
  // What the map shows, for the way back: its place, sheet, city in 3D, theme and journeys.
  function place(){
    if(alone()){
      const page=chronicle?.wallPlace()
      return page&&Object.assign(()=>page(),{page:true})
    }
    if(!data)return
    const view={lon,lat,zoom},was={turned,globe,old:old.checked,chart:selectedChart,automatic,city:solid?.plan,eye:solid?.eye(),chosen:[...enabled],active}
    const theme=historical?chronicle.bookmark():null,routes=comparison&&{...comparison,excluded:new Set(comparison.excluded)}
    const trip=tour&&{...tour,queue,queueIndex,before:restore}
    return async()=>{
      closeRelief(true)
      if(was.globe!==globe)changeProjection(was.globe)
      await theme?.()
      if(theme)await restoreChart(was)
      if(routes){
        await showRoutes(routes.rows,routes.area)
        if(comparison?.rows===routes.rows){comparison.excluded=routes.excluded;update()}
      }else if(comparison){endTrip();comparison=null;journeyMusic();update()}
      if(!historical){
        endTrip()
        if(!routes){
          enabled.clear()
          was.chosen.forEach(id=>enabled.add(id))
          update()
        }
        if(trip){
          ;({lon,lat,zoom}=trip.before)
          ;({queue,queueIndex}=trip)
          startTrip(trip.id,null,trip.row,trip.record)
          seek(trip.time)
        }else if(stops.includes(was.active)){active=was.active;describe()}
      }
      cancelFlight()
      ;({lon,lat,zoom}=view)
      turnTo(was.turned)
      if(was.city)await openRelief(was.city,was.eye)
    }
  }
  async function restoreChart(was){
    if(was.automatic){automatic=true;return regionChart()}
    try{await (charts[was.chart].vector?prepareMap(was.chart):was.old&&paint?.setChart(was.chart,charts[was.chart]))}catch{return}
    automatic=false
    selectChart(was.chart)
    old.checked=was.old
    sheet()
  }
  let loading
  // surprise: begin with a journey at random, unless the view is already open.
  async function open(historyMode=false,surprise=false,event){
    surprise&&=!el.open||historical
    if(surprise)loadArchive().catch(()=>{})
    requested=historyMode
    setBare(false)
    if(alone()){
      el.classList.remove('pageOnly')
      chronicle?.closePages()
      if(location.hash.startsWith('#history?'))history.replaceState(history.state,'','#history')
    }
    el.showModal()
    if(!data){
      el.setAttribute('aria-busy','true')
      const controls=el.querySelectorAll('.atlasMap,.atlasPanel,.projections')
      controls.forEach(control=>control.inert=true)
      try{
        loading??=prepare()
        await loading
        get('atlasLoading').hidden=true
      }catch(error){
        loading=null
        el.close()
        throw error
      }finally{
        controls.forEach(control=>control.inert=false)
        el.removeAttribute('aria-busy')
      }
    }
    // Another view was chosen while the map was loading.
    if(!el.open)return
    if(!globe&&location.hash!=='#forster-map')changeProjection(true)
    modeLabels()
    foot.open=false
    if(event&&historical){await chronicle.openEvent(...event);regionChart()}
    else await setMode(historyMode,event)
    draw()
    if(surprise)await offerJourney()
    if(!historical)journeyMusic()
  }
  /** The link to what the map shows. exact: with the place on the map, to go on there another day. */
  function address(exact){
    if(!data||alone()||chronicle?.wallPlace())return
    if(!historical){
      const id=tour?.id??(comparison?.rows.length===1?comparison.rows[0].id:'')
      return id?'#forster?route='+id:undefined
    }
    if(solid)return cityLink(solid.id)
    const link=chronicle.address()
    return exact&&link.includes('&years=')?link+'&at='+[lon.toFixed(2),lat.toFixed(2),zoom.toFixed(2)]:link
  }
  return {
    place,address,
    get visible(){return el.open},
    close:()=>el.close(),
    openExpedition,openRelief,async openYears(...args){await chronicle.openYears(...args);return regionChart()},async openCastle(...args){await chronicle.openCastle(...args);return regionChart()},async openCityPlan(...args){await chronicle.openCityPlan(...args);return regionChart()},async openDays(...args){await chronicle.openDays(...args);return regionChart()},async openPart(...args){await chronicle.openPart(...args);return regionChart()},find:words=>chronicle.find(words),openGallery:(...args)=>chronicle.openGallery(...args),openHistorians:start=>chronicle.openHistorians(start),
    open,openPage
  }
}
