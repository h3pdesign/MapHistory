import {enlargeable} from './enlarge.js'
import {createElement,ArrowLeft,ArrowUpRight,Box,Globe,Minus,Moon,Orbit,Pause,Play,Plus,Rocket,RotateCcw,Route,Tag,Search,Volume2,VolumeX} from 'lucide'
import {sureMark} from './certainty.js'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {openLink} from './links.js'
import {leaving} from './trail.js'
import {closeButton} from './closeDetail.js'
import {fetch} from './files.js'
import {holding} from './holding.js'
import {gunSound} from './gunSound.js'
import {hearLaunch} from './moon/launchSound.js'
import {rocketNames} from './modelsData.js'
import {photoStage} from './photoStage.js'
import './moon.css'

const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const icon=createElement
const groups=[
  ['walk',['People on the Moon','Menschen auf dem Mond']],['round',['People around the Moon','Menschen um den Mond']],['rover',['Rovers','Fahrzeuge']],['sample',['Soil brought to the Earth','Boden zur Erde gebracht']],
  ['lander',['Landers','Landesonden']],['probe',['Fly-bys, orbiters, first hits','Vorbeiflüge, Umlaufbahnen, erste Treffer']],['crash',['Landings that failed','Gescheiterte Landungen']],
  ['satellite',['First satellites','Erste Satelliten']],['vostok',['First human in space','Erster Mensch im All']],['mercury',['Mercury programme','Mercury-Programm']]
]
const sets={
  moon:[['Moon','Mond'],m=>!!m.at||['round','probe'].includes(m.g)],
  people:[['People','Menschen'],m=>['walk','round','mercury','vostok'].includes(m.g)],
  early:[['1957–1963','1957–1963'],m=>+m.a.slice(0,4)<1964],
  now:[['Since 2013','Seit 2013'],m=>+m.a.slice(0,4)>2012],
  all:[['All','Alle'],()=>true]
}
const both=n=>Array.isArray(n)?of(n):n
const year=m=>m.a.slice(0,4)
const moment=s=>{
  const [day,time]=s.split(' '),d=new Date(day+'T'+(time||'12:00')+'Z'),text=d.toLocaleDateString(language==='de'?'de':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  return time?t(`${text}, ${time} UTC`,`${text}, ${time} Uhr UTC`):text
}
const degrees=([lon,lat])=>{
  const n=(v,a,b)=>Math.abs(v).toLocaleString(language==='de'?'de':'en',{maximumFractionDigits:3})+'° '+(v<0?b:a)
  return `${n(lat,'N','S')}, ${n(lon,t('E','O'),'W')}`
}

/** The section on the Moon: a list of flights, both globes, the landing sites from close up and the flights in 3D. */
export function createMoon(leave){
  const el=make('dialog')
  el.id='moon'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="moonList"><label class="moonSearch"><input type="search"></label><div class="moonSets" role="group"></div><nav></nav></div>
    <section class="moonStage"><div class="moonView"></div><div class="moonModes" role="group"></div><div class="moonSwitches" role="group"></div><div class="moonZoom"></div><p class="moonNote"></p>
      <div class="moonPlayer" hidden></div></section>
    <article class="moonPage" tabindex="-1"></article>`
  document.body.append(el)
  const q=s=>el.querySelector(s),header=q('header'),nav=q('.moonList nav'),chips=q('.moonSets'),search=q('[type=search]'),page=q('.moonPage'),stage=q('.moonView'),modes=q('.moonModes'),switches=q('.moonSwitches'),player=q('.moonPlayer'),note=q('.moonNote')
  musicButton(header)
  languageButton(header)
  q('[data-back]').append(icon(ArrowLeft))
  q('.moonSearch').prepend(icon(Search))
  let data=null,byId=new Map,scene=null,current=null,mode='moon',set='moon',asked=0,phase=null
  const kept={craft:true,names:true,routes:true}

  const matches=m=>{
    const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if(words.length)return words.every(w=>m.words.includes(w))
    return sets[set][1](m)
  }
  const found=()=>data.missions.filter(matches)
  function list(){
    const all=found()
    for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.set===set&&!search.value.trim()))
    nav.replaceChildren(...groups.map(([id,name])=>[id,name,all.filter(m=>m.g===id)]).filter(g=>g[2].length).map(([id,name,missions])=>{
      const box=make('div','moonGroup '+id,make('h2','',make('i'),of(name)),make('ul','',...missions.map(m=>{
        const b=button('',()=>show(m),make('strong','',of(m.n)),make('small','',year(m)))
        b.dataset.mission=m.id
        if(m===current)b.setAttribute('aria-current','true')
        if(m.o==='lost'&&m.g!=='crash')b.append(make('em','',t('not reached','nicht erreicht')))
        return make('li','',b)
      })))
      return box
    }))
    if(!all.length)nav.append(make('p','moonNothing',t('No flight matches.','Kein Flug passt dazu.')))
    scene?.setShown(current&&!all.includes(current)?[...all,current]:all)
  }
  // Leaves out the parts that do not apply.
  const fill=(...parts)=>page.replaceChildren(...parts.filter(Boolean))
  const outward=(text,href)=>Object.assign(make('a','',text,icon(ArrowUpRight)),{href,target:'_blank',rel:'noopener'})
  const facts=rows=>make('dl','',...rows.filter(r=>r[1]).flatMap(([a,b])=>[make('dt','',a),make('dd','',b)]))
  function welcome(){
    const count=data.missions.filter(m=>m.at&&m.g!=='crash').length
    fill(
      make('p','moonKicker',t('Space flight 1957 to 2026','Raumfahrt 1957 bis 2026')),make('h2','',t('To the Moon','Zum Mond')),
      make('p','',t(`Twelve people walked on the Moon between 1969 and 1972. This globe shows where they were, and ${count} places where people or machines came down. In April 2026 Artemis II carried people around the Moon again.`,`Zwölf Menschen gingen zwischen 1969 und 1972 über den Mond. Dieser Globus zeigt, wo sie waren, und ${count} Orte, an denen Menschen oder Maschinen ankamen. Im April 2026 flogen mit Artemis II wieder Menschen um den Mond.`)),
      make('div','moonTiles',...['apollo11','apollo17','artemis2','apollo8','friendship7','explorer1'].map(id=>byId.get(id)).map(m=>button('',()=>show(m),m.pic&&Object.assign(new Image(),{src:`./moon/photos/${m.id}.webp`,alt:'',loading:'lazy'}),make('strong','',of(m.n)),make('small','',of(m.t))))),
      make('details','',make('summary','',t('How exact is this?','Wie genau ist das?')),
        make('p','',t('The landing sites come from pictures of the Lunar Reconnaissance Orbiter, on which most landers can be seen. Exceptions are Luna 9, Luna 13 and some crash sites, known to a few kilometres. The drives of Apollo 17 follow a survey of 2019. The walks of Apollo 12 and 14 follow the footpaths where the pictures show them. The other ways join measured stations and are drawn by hand in between. All of these are dashed.','Die Landeplätze stammen aus Aufnahmen des Lunar Reconnaissance Orbiter, auf denen die meisten Lander zu sehen sind. Ausnahmen sind Luna 9, Luna 13 und einige Absturzstellen, die nur auf wenige Kilometer genau bekannt sind. Die Fahrten von Apollo 17 folgen einer Vermessung von 2019. Die Wege von Apollo 12 und 14 folgen den Fußspuren, wo die Aufnahmen sie zeigen. Die übrigen Wege verbinden gemessene Stationen und sind dazwischen von Hand gezeichnet. Sie alle sind gestrichelt.')),
        make('p','',t('In the flights both globes have their true sizes, but the way between them is about seven times too short, and rockets, craft and heights are enlarged. Only close to the ground do craft, rockets and launch pads have their true size. The course is a simplified drawing, not a calculation. The finest grain and the small craters of the ground up close are made up, as is the way in which the pieces lie at the places of impact. Craft and pads are simplified models. Where they stand on the sharp pictures of Apollo 11 to 17, the real craft and its shadow have been painted over.','In den Flügen haben beide Kugeln ihre wahre Größe, doch der Weg dazwischen ist etwa siebenmal zu kurz, und Raketen, Raumschiffe und Höhen sind vergrößert. Nur ganz nah am Boden haben Raumschiffe, Raketen und Startrampen ihre wahre Größe. Die Bahn ist eine vereinfachte Zeichnung, keine Berechnung. Die feinste Körnung und die kleinen Krater des Bodens ganz nah sind erfunden, ebenso die Lage der Trümmer an den Aufschlagstellen. Raumschiffe und Rampen sind vereinfachte Modelle. Wo sie auf den scharfen Aufnahmen von Apollo 11 bis 17 stehen, sind das echte Raumschiff und sein Schatten übermalt.')),
        make('p','',t('Pictures of the Moon: NASA, GSFC, Arizona State University, USGS. Heights: LOLA and LROC, NASA. Valley of Apollo 17: Haase and others 2019. Ground around the launch sites: © ESA WorldCover project, contains modified Copernicus Sentinel data 2021 (CC BY 4.0), changed; in Florida with aerial photographs of NOAA, changed; heights: Copernicus DEM. Buildings and roads there: © OpenStreetMap contributors, Overture Maps Foundation, as they stand today. Many heights of buildings are estimated. Clouds: NOAA, 16 July 2024. Lights by night: Earth Observation Group, Payne Institute, and T. Hengl, 2022 (CC BY 4.0), changed. Photographs: NASA.','Bilder des Mondes: NASA, GSFC, Arizona State University, USGS. Höhen: LOLA und LROC, NASA. Tal von Apollo 17: Haase und andere 2019. Boden um die Startplätze: © ESA-WorldCover-Projekt, enthält veränderte Copernicus-Sentinel-Daten 2021 (CC BY 4.0), bearbeitet; in Florida mit Luftbildern der NOAA, bearbeitet; Höhen: Copernicus DEM. Gebäude und Straßen dort: © OpenStreetMap-Mitwirkende, Overture Maps Foundation, im heutigen Zustand. Viele Höhen der Gebäude sind geschätzt. Wolken: NOAA, 16. Juli 2024. Lichter bei Nacht: Earth Observation Group, Payne Institute, und T. Hengl, 2022 (CC BY 4.0), bearbeitet. Fotos: NASA.'))))
  }
  function story(m){
    const pad=data.pads[m.pad]
    const rows=[
      [t('Launch','Start'),moment(m.a)],[pad&&t('From','Von'),of(pad.n)],[t('Rocket','Rakete'),both(rocketNames[m.rocket])],
      [m.at?m.g==='crash'||m.id==='luna2'||m.id==='ranger7'?t('Impact','Aufschlag'):t('Landing','Landung'):['round','probe'].includes(m.g)?t('At the Moon','Am Mond'):'',!m.at&&!['round','probe'].includes(m.g)?'':moment(m.b)],
      [t('Place on the Moon','Ort auf dem Mond'),m.at&&degrees(m.at)],
      [m.down?t('Back on the Earth','Zurück auf der Erde'):t('End','Ende'),m.z&&moment(m.z)],
      [t('Orbit','Umlaufbahn'),m.orbit&&(m.orbit[3]?t(`${m.orbit[0]} to ${m.orbit[1].toLocaleString('en')} km high`,`${m.orbit[0]} bis ${m.orbit[1].toLocaleString('de')} km hoch`):t(`up to ${m.orbit[1]} km high`,`bis ${m.orbit[1]} km hoch`))],
      ...(m.f||[]).map(f=>[t(f[0],f[1]),t(f[2],f[3])])
    ]
    const stations=(m.s||[]).length>1&&make('div','moonStations',make('h3','',t('At the landing site','Am Landeplatz')),make('ul','',...m.s.map(s=>make('li','',button('',()=>{lookAt(m,s)},t(s[2],s[3]))))))
    const list=found(),i=list.indexOf(m),step=by=>{const n=list[i+by];return n&&button('moonStep',()=>show(n,false),by<0?icon(ArrowLeft):'',of(n.n),by>0?make('span','',icon(ArrowUpRight)):'')}
    fill(
      button('moonAll',()=>back(),icon(ArrowLeft),t('All flights','Alle Flüge')),
      make('p','moonKicker '+m.g,of(groups.find(g=>g[0]===m.g)[1])),make('h2','',of(m.n)),make('p','',sureMark('model','estimated',['Craft, rockets and launch pads are simplified models. The fine ground up close is made up.','Raumschiffe, Raketen und Startrampen sind vereinfachte Modelle. Der feine Boden aus der Nähe ist erfunden.'])),make('p','moonLead',of(m.t)),
      make('div','moonActions',button('main',()=>fly(m),icon(Rocket),t('Watch the flight','Flug ansehen')),m.at&&button('',()=>go('site',m),icon(Moon),t('Landing site','Landeplatz')),m.at&&button('',()=>near('site',m),icon(Box),m.g==='crash'||m.id==='luna2'||m.id==='ranger7'?t('The wreck close up','Das Wrack ganz nah'):t('The craft close up','Das Raumschiff ganz nah'))),
      m.pic&&make('figure','',enlargeable(Object.assign(new Image(),{src:`./moon/photos/${m.id}.webp`,alt:t(`Photograph of ${m.n[0]}`,`Foto zu ${m.n[1]}`)})),make('figcaption','','NASA')),
      make('p','',of(m.p)),
      m.crew&&make('p','moonCrew',make('b','',m.crew.length>1?t('Crew: ','Besatzung: '):t('On board: ','An Bord: ')),m.crew.join(', ')),
      facts(rows),stations,
      pad&&make('div','moonPad',make('h3','',t('Launch site','Startplatz')),make('p','',of(pad.p)),button('',()=>go('earth',m),icon(Globe),t('Show on the Earth','Auf der Erde zeigen')),button('',()=>near('earth',m),icon(Rocket),t('The launch pad close up','Die Startrampe ganz nah'))),
      make('p','moonSource',t('Source: ','Quelle: '),outward(m.src[0],m.src[1])),
      make('div','moonSteps',i>0&&step(-1),i>=0&&step(1)))
  }
  function mark(){
    for(const b of nav.querySelectorAll('[data-mission]'))b.toggleAttribute('aria-current',b.dataset.mission===current?.id)
    const active=nav.querySelector('[aria-current]')
    if(active&&nav.scrollHeight>nav.clientHeight){const a=active.getBoundingClientRect(),n=nav.getBoundingClientRect();if(a.top<n.top||a.bottom>n.bottom)nav.scrollTop+=a.top-n.top-n.height/2}
    for(const b of modes.children){b.setAttribute('aria-pressed',String(b.dataset.mode===mode));if(b.dataset.mode==='site')b.hidden=!current?.at}
    for(const b of switches.children)b.setAttribute('aria-pressed',String(kept[b.dataset.show]))
    note.textContent={moon:t('Drag to turn, pinch or scroll to come closer. Tap a point to read about it.','Ziehen zum Drehen, zwei Finger oder Mausrad für nah und fern. Punkte antippen, um mehr zu lesen.'),earth:t('Triangles are launch sites, dots are landings on the Earth.','Dreiecke sind Startplätze, Punkte sind Landungen auf der Erde.'),journey:t('All flights to the Moon. The distance is shortened, courses are simplified.','Alle Flüge zum Mond. Der Abstand ist verkürzt, die Bahnen sind vereinfacht.'),site:t('Drag to turn, two fingers or the right mouse button to move, scroll to come closer.','Ziehen zum Drehen, zwei Finger oder rechte Maustaste zum Verschieben, Mausrad für nah und fern.'),flight:''}[mode]
    note.hidden=mode==='flight'
    player.hidden=mode!=='flight'
    el.dataset.mode=mode
  }
  /** Turns the stage to a globe, to all journeys or to a landing site. */
  async function go(next,m=current,step=true){
    if(step&&(next!==mode||m!==current))leaving()
    mode=next
    if(next==='journey'&&m&&m.orbit){m=current=null;welcome();list()}
    mark()
    const mine=++asked
    try{await scene?.view(next,m)}catch(e){if(mine===asked){console.warn(e);scene?.view('moon',m);mode='moon';mark()}}
  }
  /** Goes to where the craft or the rocket stands in its true size. */
  async function near(where,m,pad){
    if(mode!==where||current!==m)await go(where,m)
    if(mode!==where||!scene)return
    scene.near(pad)
    note.textContent=where==='earth'?t('Rocket and pad in their true size. Drag to move, scroll to go farther away.','Rakete und Rampe in wahrer Größe. Ziehen verschiebt, das Mausrad führt weiter weg.'):t('In true size. Drag to turn, scroll to go farther away.','In wahrer Größe. Ziehen zum Drehen, das Mausrad führt weiter weg.')
    if(innerWidth<=900)q('.moonStage').scrollIntoView({block:'start'})
  }
  async function lookAt(m,s){
    if(mode!=='site')await go('site',m)
    if(!scene)return
    scene.state.look=s.slice(0,2);scene.state.siteD=m.id==='apollo17'?.0022:.0028
    scene.home()
  }
  /** at: seconds from the start, or the name of a part such as descent. */
  async function fly(m,at=0,going=true){
    if(!scene)return
    // Within the press, or the browser stays silent.
    if(going)gunSound.ready()
    if(mode!=='flight')leaving()
    mode='flight';phase=null
    mark()
    controls(m)
    if(innerWidth<=900)q('.moonStage').scrollIntoView({block:'start'})
    const mine=++asked
    const part=typeof at==='string'&&at
    try{
      await scene.play(m,part?0:at,going)
      if(part&&mine===asked)scene.seek(scene.playing.flight.phases.find(p=>p.id===part)?.from||0)
    }catch(e){console.warn(e);if(mine===asked)go(m.orbit?'earth':'moon',m,false)}
  }
  function controls(m){
    const range=Object.assign(make('input'),{type:'range',min:0,max:1000,value:0}),play=button('moonPlay',()=>scene.pause()),name=make('strong'),when=make('small'),pace=button('moonPace',()=>{fast=fast===1?2:fast===2?.5:1;scene.pace(fast);pace.textContent=fast.toLocaleString(language)+'×'})
    const held=holding(range),sound=button('moonAgain',()=>{if(gunSound.toggle())gunSound.ready(true);loudness()}),loudness=()=>{sound.replaceChildren(icon(gunSound.on?Volume2:VolumeX));sound.title=t('Sound of the launch','Ton des Starts');sound.setAttribute('aria-label',sound.title);sound.setAttribute('aria-pressed',gunSound.on)}
    loudness()
    let fast=1
    pace.textContent='1×'
    pace.title=t('Speed','Tempo')
    range.setAttribute('aria-label',t('Moment of the flight','Zeitpunkt des Flugs'))
    range.oninput=()=>{scene.pause(true);scene.seek(range.value/1000*scene.playing.flight.total)}
    player.replaceChildren(play,make('div','moonPhase',name,when),range,make('div','moonMarks'),pace,button('moonAgain',()=>{scene.seek(0);scene.pause(false)},icon(RotateCcw)),sound,button('moonEnd',()=>go(m.orbit||!m.at?m.orbit?'earth':'moon':'site',m),t('End','Beenden')))
    player.querySelector('.moonAgain').title=t('From the beginning','Von vorn')
    player.update=p=>{
      hearLaunch(p,()=>el.open&&mode==='flight')
      if(!play.matches(`[data-going="${p.going}"]`)){play.dataset.going=p.going;play.replaceChildren(icon(p.going?Pause:Play));play.title=p.going?t('Pause','Anhalten'):t('Play','Abspielen');play.setAttribute('aria-label',play.title)}
      if(!held())range.value=p.t/p.flight.total*1000
      range.style.setProperty('--pct',p.t/p.flight.total*100+'%')
      if(phase===p.now.phase)return
      phase=p.now.phase
      const way=phase.way
      name.textContent=way?t(way[0],way[1]):of(phase.name)
      when.textContent=phase.id==='launch'||phase.id==='arc'?moment(m.a):['descent','crash','surface','loop'].includes(phase.id)?moment(m.b):phase.id==='down'&&m.z?moment(m.z):of(m.n)
    }
  }
  /** Opens a mission. Leafing to the next one is no step of its own. */
  async function show(m,step=true){
    if(step)leaving()
    const flying=mode==='flight'
    current=m
    story(m)
    page.scrollTop=0
    if(!found().includes(m)){search.value='';set='all'}
    list()
    el.dispatchEvent(new CustomEvent('moonchange',{detail:m.id}))
    if(innerWidth<=900)q('.moonStage').scrollIntoView({block:'start'})
    if(flying)return fly(m)
    if(m.at)await go('site',m,false)
    else if(m.orbit)await go('earth',m,false)
    else await go('journey',m,false)
  }
  function back(){
    if(!current&&mode!=='flight')return false
    leaving()
    current=null
    welcome()
    page.scrollTop=0
    list()
    el.dispatchEvent(new CustomEvent('moonchange',{detail:null}))
    go(mode==='earth'?'earth':mode==='journey'?'journey':'moon',null,false)
    // On a phone the list lies below the globe.
    if(innerWidth<=900)q('.moonList').scrollIntoView({block:'start'})
    return true
  }
  function render(){
    el.setAttribute('aria-label',t('The Moon and early space flight','Der Mond und die frühe Raumfahrt'))
    q('h1').textContent=t('The Moon','Der Mond')
    q('[data-back]').title=t('Back','Zurück')
    q('[data-back]').setAttribute('aria-label',t('Back','Zurück'))
    search.placeholder=t('Mission, crew or rocket','Mission oder Person')
    search.setAttribute('aria-label',t('Search the flights','Flüge durchsuchen'))
    chips.setAttribute('aria-label',t('Selection','Auswahl'))
    chips.replaceChildren(...Object.entries(sets).map(([id,[name]])=>{const b=button('',()=>{leaving();set=id;search.value='';list();if(!current&&mode!=='flight')go(id==='early'&&mode==='moon'?'earth':id==='moon'&&mode==='earth'?'moon':mode,null,false)},of(name));b.dataset.set=id;return b}))
    modes.setAttribute('aria-label',t('What the picture shows','Was das Bild zeigt'))
    modes.replaceChildren(...[['moon',Moon,['Moon','Mond']],['earth',Globe,['Earth','Erde']],['journey',Route,['Journeys','Reisen']],['site',Orbit,['Landing site','Landeplatz']]].map(([id,sign,name])=>{const b=button('',()=>go(id),icon(sign),make('span','',of(name)));b.dataset.mode=id;return b}))
    switches.setAttribute('aria-label',t('Layers','Ebenen'))
    switches.replaceChildren(...[['craft',Box,['3D spacecraft','Raumschiffe in 3D']],['routes',Route,['Routes','Bahnen']],['names',Tag,['Names','Namen']]].map(([id,sign,name])=>{const b=button('',()=>{kept[id]=!kept[id];scene?.setShow(kept);mark()},icon(sign),make('span','',of(name)));b.dataset.show=id;b.title=of(name);b.setAttribute('aria-label',of(name));return b}))
    q('.moonZoom').replaceChildren(...[[Plus,1.5,['Closer','Näher heran']],[Minus,1/1.5,['Farther','Weiter weg']]].map(([sign,by,name])=>{const b=button('icon',()=>scene?.zoom(by),icon(sign));b.title=of(name);b.setAttribute('aria-label',of(name));return b}))
    if(scene)scene.canvas.setAttribute('aria-label',t('Globes of the Moon and the Earth. Arrow keys turn them, plus and minus bring them closer.','Globen von Mond und Erde. Die Pfeiltasten drehen, Plus und Minus holen sie näher heran.'))
    if(current)story(current)
    else welcome()
    list()
    mark()
    if(mode==='flight'&&scene?.playing){phase=null;controls(current);player.update(scene.playing)}
    scene?.redraw()
  }
  let loading
  const load=()=>loading??=fetch('./moon/missions.json').then(r=>{if(!r.ok)throw Error(t('The flights could not be loaded.','Die Flüge konnten nicht geladen werden.'));return r.json()}).then(d=>{
    data=d
    for(const m of d.missions){
      byId.set(m.id,m)
      m.words=[...m.n,...m.t,...m.crew||[],...groups.find(g=>g[0]===m.g)[1],rocketNames[m.rocket],d.pads[m.pad].n,year(m)].flat().join(' ').toLowerCase()
    }
    onLanguage(render)
  }).catch(e=>{loading=null;throw e})
  let making
  const stand=()=>making??=import('./moon/scene.js').then(async ({createScene})=>{
    scene=await createScene(stage,{language:()=>language,changed:p=>player.update?.(p),left:()=>{leaving();mode='moon';asked++;mark()},pick:hit=>{
      if(hit.m)return show(hit.m)
      // A launch site shows everything that started there.
      leaving();current=null;search.value=data.pads[hit.pad].n[language==='de'?1:0].toLowerCase();list();padPage(hit.pad)
    }})
    scene.setData(data)
    scene.setShow(kept)
    // The eye of a photo: what is shown, the second of the flight, and the numbers of the scene.
    const ways=['moon','earth','journey','site','flight']
    photoStage({canvas:scene.canvas,renderer:scene.renderer,draw:scene.picture,link:()=>current?'#moon?mission='+current.id:'#moon?view='+mode,
      name:()=>current?[of(current.n),year(current)]:[mode==='earth'?t('The Earth','Die Erde'):mode==='journey'?t('Flights to the Moon','Flüge zum Mond'):t('The Moon','Der Mond')],
      eye:()=>[ways.indexOf(mode),mode==='flight'?scene.playing?.t||0:-1,...scene.eye()],
      async stand([way,at,...seen]){
        const next=ways[way]
        if(!next||!current&&/site|flight/.test(next))return
        await(next==='flight'?fly(current,at,false):go(next,current,false))
        scene.face(seen)
      }})
    render()
  }).catch(e=>{console.warn(e);el.classList.add('flat');stage.replaceChildren(make('p','moonNothing',t('This device cannot draw the globes. The flights can still be read.','Dieses Gerät kann die Globen nicht zeichnen. Die Flüge lassen sich trotzdem lesen.')))})
  function padPage(id){
    const pad=data.pads[id]
    fill(button('moonAll',()=>{search.value='';back()||(welcome(),list())},icon(ArrowLeft),t('All flights','Alle Flüge')),make('p','moonKicker',t('Launch site','Startplatz')),make('h2','',of(pad.n)),make('p','moonLead',pad.y.replace('today',t('today','heute'))),make('p','',of(pad.p)),facts([[t('Place','Ort'),degrees(pad.at)]]),
      make('ul','moonStarts',...data.missions.filter(m=>m.pad===id).map(m=>make('li','',button('',()=>show(m),make('span','',year(m)),of(m.n))))),
      make('div','moonActions',button('',()=>near('earth',null,id),icon(Rocket),t('The launch pad close up','Die Startrampe ganz nah')),button('',()=>openLink('#history?area=ŏ'),icon(Globe),t('In the history globe','Im Geschichtsglobus'))))
    page.scrollTop=0
  }
  search.oninput=list
  q('[data-back]').onclick=()=>back()||leave()
  el.addEventListener('close',()=>{scene?.pause(true);scene?.sleep()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)scene?.pause(true)})
  el.place=()=>{
    const m=current,was=mode,chosen=set,words=search.value,spot=scene?.place()
    return async()=>{
      set=chosen;search.value=words;current=m
      if(m)story(m);else welcome()
      list()
      if(was==='flight'&&m)return fly(m,spot?.t||0,false)
      if(scene&&spot)Object.assign(scene.state,spot.state)
      await go(was,m,false)
    }
  }
  el.start=async link=>{
    await load()
    if(!el.open)el.showModal()
    const query=new URLSearchParams(link.split('?')[1]),m=byId.get(query.get('mission')),view=query.get('view')
    await stand()
    if(!el.open)return
    if(m){
      // &fly=descent begins with that part of the flight, &spot=1 looks at a place of the landing site, &near=site or earth stands beside craft or rocket.
      const part=query.get('fly'),spot=m.s?.[query.get('spot')??-1]
      if(mode==='flight')mode='moon'
      await show(m,false)
      if(part!==null)return fly(m,part||0)
      if(spot)return lookAt(m,spot)
      return query.has('near')?near(query.get('near'),m):undefined
    }
    current=null
    if(Object.hasOwn(sets,query.get('list')||''))set=query.get('list')
    search.value=''
    welcome();list()
    return go(['moon','earth','journey'].includes(view)?view:'moon',null,false)
  }
  el.scene=()=>scene
  closeButton({name:'moon',view:el,watch:[page],area:()=>innerWidth>900?page:q('.moonStage'),open:()=>(current||mode==='flight')&&'flight',close:back})
  return el
}
