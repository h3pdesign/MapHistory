import {stored} from './collectionSync.js'
import {FINISHED,VISITED} from './keep.js'
import {current,visit,sections} from './visits.js'
import {favouriteButton} from './favourite.js'
import {photoButton,takePhoto} from './photoButton.js'
import {expectEye,eyeOpened,partEye} from './photoStage.js'
import {settings as appSettings} from './appSettings.js'
import {countries} from './countries/index.js'
import {regions,sheetFile,smallFile,terrainFile,todayFile} from './regions.js'
import {language,t,onLanguage,languageButton,translateTemplate,setLanguage,withTexts} from './i18n.js'
import texts from 'virtual:texts'
import {name as siteName,subtitle} from './name.js'
import {musicButton} from './musicSwitch.js'
import {resumeMusic,setScene} from './music.js'
import './style.css'
import './enlarge.css'
import './looks.js'
import './grow.js'
import './textSize.js'
import './textSize.css'
import { archaeology } from './sites.js'
import {Landmark, ChevronRight, Database, createElement, Layers, Map, MapPin, MapPinned, ChevronDown, PanelLeftClose, Upload, Download, CircleHelp, Eye, EyeOff, MountainSnow, Mountain, Sun, ChartNoAxesGantt, Box, Plus, Minus, Info, Orbit, Hand, Ruler, Maximize, RotateCcw, Crosshair, X, Trash2, Settings2, FileImage, Globe, Check, LocateFixed, FlaskConical, Columns2, Play, Images} from 'lucide'
import { readDEM, dimensions } from './geo.js'
import { viewer,readModel } from './viewer.js'
import { save, demCredit } from './export.js'
import { BookOpenText } from 'lucide'
import {markSection,sectionTabs,studyTabs} from './sections.js'
import {cityOf,links,sectionOf} from './links.js'
import {seaWars} from './voyages.js'
import {overviewFirst} from './expeditionLeaders/first.js'
import {detailOpen} from './closeDetail.js'
import {focused,refocus,skipButton} from './keepFocus.js'
import {backButton,goBack,leaving,onlyWhen,startTrail} from './trail.js'
import {app,macApp as native,touchApp} from './app.js'
import {withPro} from './pro.js'
import {fetch} from './files.js'

const icons={Columns2,Play,Images,FlaskConical,Landmark,ChevronRight,Globe,Layers, Map, MapPin, ChevronDown, PanelLeftClose, Upload, Download, CircleHelp, MountainSnow, Mountain, Sun, ChartNoAxesGantt, Box, Plus, Minus, Info, Orbit, Hand, Ruler, Maximize, RotateCcw, Crosshair, X}
const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
document.documentElement.lang=language
const renderLabels=translateTemplate(document.body)
musicButton(document.querySelector('header'))
languageButton(document.querySelector('header'))
window.setMapLanguage=setLanguage
const mobile=matchMedia('(max-width:760px)')
const panel=show=>document.querySelector('main').classList.toggle('collapsed',!show)
panel(!mobile.matches)
mobile.onchange=()=>panel(!mobile.matches)
document.querySelectorAll('[data-icon]').forEach(i=>i.replaceWith(createElement(icons[i.dataset.icon])))
$('closePanel').onclick=()=>panel(false)
$('openPanel').onclick=()=>panel(true)
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{ if(e.target===dialog) {
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close()
}}
let timer
function notice(text,timeout=4000) {
  clearTimeout(timer)
  $('message').textContent=t(text)
  $('message').hidden=!text
  // Views are modal dialogs. A popover keeps the message above them.
  if($('message').matches(':popover-open'))$('message').hidePopover()
  if(text)$('message').showPopover()
  if(timeout) timer=setTimeout(()=>notice('',0),timeout)
}
let busy=false,idle,queued=0
function run(action) {
  if(busy) return
  busy=true
  return idle=(async()=>{
    try { await action() }
    catch(e) { console.error(e); notice(e.message || 'This file could not be opened.',7000) }
    finally { busy=false }
  })()
}
// Waits for what is still loading, where run() would drop the action. Only the last one asked for is carried out.
async function runNext(action){
  const own=++queued
  while(busy)await idle
  if(own===queued)return run(action)
}
function modal(title,html='') {
  dialog.classList.remove('oldMaps','choosing')
  $('dialogTitle').textContent=t(title)
  $('contents').innerHTML=html
  translateTemplate($('contents'))
  if(!dialog.open) dialog.showModal()
}
function choice(icon,title,detail,action) {
  const b=document.createElement('button')
  b.className='choice'
  const text=document.createElement('span')
  text.textContent=t(title)
  const sub=document.createElement('small')
  sub.textContent=t(detail)
  text.append(sub)
  b.append(createElement(icon),text)
  b.onclick=()=>{dialog.close(); run(action)}
  $('contents').append(b)
}
function button(icon,title,action){
  const b=document.createElement('button')
  b.className='icon'
  b.title=t(title)
  b.setAttribute('aria-label',t(title))
  b.append(createElement(icon))
  b.onclick=action
  return b
}
function form(title,fields,submit,label='Apply') {
  modal(title,'<form>'+fields+'<button class="primary">'+label+'</button></form>')
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const data=new FormData(e.target)
    dialog.close()
    run(()=>submit(data))
  }
}
function editPin(p) {
  form('Map pin','<label>Name<input name="name" type="text" required maxlength="45"></label>',data=>{
    p.name=p.el.textContent=data.get('name').trim()||t('Pin')
  })
  dialog.querySelector('input').value=p.name
  choice(Trash2,'Delete pin','Remove this point from exports',()=>{
    p.el.remove()
    view.pins.splice(view.pins.indexOf(p),1)
  })
}
let start,atlas,battle,research,questions,heritage,genealogy,art,ships,models,moon,zeppelins,aboard,worldwars,navies,armies,civilisations,science,castles,cities,compare,walks,rulers,writers,biology,chemistry,battlefields,napoleon,aufklaerung,slavetrade,everyday,instrumentMuseum,spaceflight,siteMuseum,wishes,leaders,paper,near,lessons,quiz,routes,passport,guide
// The museums of a country's history, and what holds for each of them.
const lands={},each=of=>Object.fromEntries(Object.entries(countries).map(([id,c])=>[id,of(c,id)]))
const query=link=>new URLSearchParams(link.split('?')[1])
// Years before Christ have a minus, as in -44--31.
const yearSpan=/^(-?\d+)-(-?\d+)$/
// Loaded behind the first view, so that a tap on Start shows the start page at once.
const loadStart=async()=>{
  const {createStart}=await import('./start.js')
  start??=adopt(createStart(go),'header')
}
const openers={
  async start(link,back){
    if(!start)await loadStart()
    const asked=query(link)
    start.onScreen=start.open
    if(!back&&!start.open)start.visit()
    // On the way back the place itself opens its page.
    if(!back)await start.enter(start.roomOf(asked),start.open,asked.get('wing'))
    start.showModal()
    if(asked.has('collection'))import('./library.js').then(m=>m.openLibrary(asked.get('collection')))
    if(asked.has('library'))import('./library.js').then(m=>m.openLibrary())
    if(asked.has('wing'))start.showWing(asked.get('wing'))
    if(asked.has('search'))start.querySelector('[type=search]').select()
    if(asked.has('today'))start.querySelector('.daily').scrollIntoView()
    if(asked.has('author'))start.querySelector('.author').scrollIntoView({block:'center'})
  },
  maps(link,back){
    // On the way back the place itself opens its map or the museum.
    if(back)return
    const asked=query(link)
    return startMaps(asked.get('region'),{map:asked.get('map'),compare:asked.get('compare'),play:asked.has('play'),all:asked.has('all')})
  },
  async battles(link){
    if(!battle){
      battle=(await import('./napoleon.js')).createNapoleon(notice,el=>adopt(el,'.battleTop'))
      adopt(document.querySelector('#battles'),'.battleTop')
    }
    const [id,relief]=link.slice(1).split('?')[0].split('-'),phase=query(link).get('phase')
    if(id&&id!=='battles')return battle.show(id,!!relief,phase===null?undefined:+phase,query(link).has('play'))
    document.querySelector('#battle[open]')?.close()
    battle.overview()
  },
  async history(link){
    if(query(link).has('event')){
      const [event,area,years,zoom]=['event','area','years','zoom'].map(k=>query(link).get(k))
      return openAtlas(true,false,[event,area,years?.match(yearSpan)?.slice(1).map(Number),+zoom,query(link).has('found')])
    }
    if(isPage(link))return openPage(query(link))
    await openAtlas(true)
    const city=cityOf(link)
    if(city){
      const at=query(link).get('at')?.split(',').map(Number)
      return atlas.openRelief({id:city,year:+query(link).get('year')||undefined,at:at?.every(Number.isFinite)&&at.length===2?at:undefined})
    }
    const moment=query(link).has('moment')?+query(link).get('moment'):undefined
    if(query(link).has('days')){
      const [file,id]=query(link).get('days').split(':')
      return atlas.openDays(query(link).get('area'),file,id,moment??0)
    }
    // The map of ships in motion, with the war or voyage of src/voyages.js.
    if(link.startsWith(links.fleets)){
      const war=seaWars.find(w=>w.id===query(link).get('war'))||seaWars[0]
      return atlas.openDays(war.area,war.file,war.id,moment)
    }
    if(query(link).has('castle'))return atlas.openCastle(query(link).get('castle'),query(link).get('area')||undefined)
    if(query(link).has('plan'))return atlas.openCityPlan(query(link).get('plan'),query(link).get('area'))
    const area=query(link).get('area'),chart=query(link).get('chart'),words=query(link).get('q')
    if(query(link).has('home')){
      pick('historyArea','ģ')
      return (await import('./historiansMap.js')).showHistorian(query(link).get('home'))
    }
    if(query(link).has('years'))return atlas.openYears(area,...query(link).get('years').match(yearSpan)?.slice(1).map(Number)||[],query(link).get('at'))
    const part=['journey','person'].find(k=>query(link).has(k))
    if(area&&part)return atlas.openPart(area,part,query(link).get(part))
    if(area){
      atlas.find(words||'')
      pick('historyArea',area)
    }
    if(chart){
      $('oldSheet').checked=true
      pick('chartChoice',chart)
    }
  },
  async expeditions(link,back){
    await openAtlas(false,!back&&!query(link).has('route'))
    if(query(link).has('route'))await atlas.openExpedition(query(link).get('route'),query(link).has('stop')?+query(link).get('stop'):undefined,query(link).has('play'))
    if(query(link).has('list')){
      $('expeditions').querySelector('input[type=search]').value=query(link).get('q')||''
      $('chooseRoutes').click()
      pick('modeFilter',query(link).get('list'))
    }
  },
  async research(link){
    // The research view reads its region from the address, which the Mac app otherwise leaves alone.
    if(native)history.replaceState(history.state,'',link)
    research??=adopt((await import('./research.js')).createResearch(),'header')
    await research.start()
  },
  async questions(){
    questions??=adopt((await import('./questions.js')).createQuestions(),'header')
    questions.start()
  },
  async heritage(link){
    if(!heritage){
      heritage=adopt((await import('./heritage.js')).createHeritage(),'header')
      heritage.addEventListener('viewchange',({detail})=>{if(heritage.open&&section==='heritage')setLink(links.heritage+detail)})
    }
    await heritage.start(link)
  },
  async genealogy(link){
    genealogy??=adopt((await import('./genealogy.js')).createGenealogy(()=>go('history')),'header')
    await genealogy.start(link)
  },
  async ships(link){
    if(!ships){
      ships=adopt((await import('./shipRegister.js')).createShips(()=>go('start')),'header')
      // A ship keeps its own address, so that it can be shared.
      ships.addEventListener('shipchange',({detail})=>{if(ships.open&&section==='ships')setLink(links.ships+(detail?'?ship='+detail:''))})
    }
    await ships.start(link)
  },
  async models(link){
    models??=adopt((await import('./models.js')).createModels(()=>go('start')),'header')
    await models.start(link)
  },
  async moon(link){
    if(!moon){
      moon=adopt((await import('./moon.js')).createMoon(()=>go('start')),'header')
      moon.addEventListener('moonchange',({detail})=>{if(moon.open&&section==='moon')setLink(links.moon+(detail?'?mission='+detail:''))})
    }
    await moon.start(link)
  },
  async worldwars(link){
    if(!worldwars){
      worldwars=adopt((await import('./worldWars.js')).createWorldWars(()=>go('start')),'header')
      worldwars.addEventListener('piecechange',({detail})=>{if(worldwars.open&&section==='worldwars')setLink(links.worldwars+(detail&&'?'+detail))})
    }
    await worldwars.start(link)
  },
  async science(link){
    if(!science){
      science=adopt((await import('./science.js')).createScience(()=>go('start')),'header')
      science.addEventListener('sciencechange',({detail})=>{if(science.open&&section==='science')setLink(links.science+(detail?'?'+detail:''))})
    }
    await science.start(link)
  },
  async civilisations(link){
    civilisations??=adopt((await import('./civilisations.js')).createCivilisations(()=>go('start')),'header')
    await civilisations.start(link)
  },
  async cities(link){
    if(!cities){
      cities=adopt((await import('./cityMuseum.js')).createCityMuseum(()=>go('start')),'header')
      cities.addEventListener('citychange',({detail})=>{if(cities.open&&section==='cities')setLink(links.cities+(detail&&'?'+detail))})
    }
    await cities.start(link)
  },
  async castles(link){
    if(!castles){
      castles=adopt((await import('./castles.js')).createCastles(()=>go('start')),'header')
      castles.addEventListener('castlechange',({detail})=>{if(castles.open&&section==='castles')setLink(links.castles+(detail&&'?'+detail))})
    }
    await castles.start(link)
  },
  async compare(link){
    if(!compare){
      compare=adopt((await import('./compare.js')).createCompare(()=>go('ships')),'header')
      compare.addEventListener('comparechange',({detail})=>{if(compare.open&&section==='compare')setLink(links.compare+'?'+detail)})
    }
    await compare.start(link)
  },
  async walks(link){
    if(!walks){
      walks=adopt((await import('./walks.js')).createWalks(()=>go('start')),'header')
      walks.addEventListener('walkchange',({detail})=>{if(walks.open&&section==='walks')setLink(links.walks+(detail&&'?'+detail))})
    }
    await walks.start(link)
  },
  async rulers(link){
    if(!rulers){
      rulers=adopt((await import('./rulers.js')).createRulers(()=>go('start')),'header')
      rulers.addEventListener('wingchange',({detail})=>{if(rulers.open&&section==='rulers')setLink(links.rulers+(detail==='rome'?'':'?wing='+detail))})
    }
    await rulers.start(link)
  },
  async biology(link){
    if(!biology){
      biology=adopt((await import('./biology.js')).createBiology(()=>go('start')),'header')
      biology.addEventListener('biologychange',({detail})=>{if(biology.open&&section==='biology')setLink(links.biology+(detail&&'?'+detail))})
    }
    await biology.start(link)
  },
  async chemistry(link){
    if(!chemistry){
      chemistry=adopt((await import('./chemistry.js')).createChemistry(()=>go('start')),'header')
      chemistry.addEventListener('chemistrychange',({detail})=>{if(chemistry.open&&section==='chemistry')setLink(links.chemistry+(detail&&'?'+detail))})
    }
    await chemistry.start(link)
  },
  async napoleon(link){
    if(!napoleon){
      napoleon=adopt((await import('./napoleonMuseum.js')).createNapoleonMuseum(()=>go('start')),'header')
      napoleon.addEventListener('piecechange',({detail})=>{if(napoleon.open&&section==='napoleon')setLink(links.napoleon+(detail&&'?'+detail))})
    }
    await napoleon.start(link)
  },
  async slavetrade(link){
    if(!slavetrade){
      slavetrade=adopt((await import('./slaveTradeMuseum.js')).createSlaveTradeMuseum(()=>go('start')),'header')
      slavetrade.addEventListener('piecechange',({detail})=>{if(slavetrade.open&&section==='slavetrade')setLink(links.slavetrade+(detail&&'?'+detail))})
    }
    await slavetrade.start(link)
  },
  async instruments(link){
    if(!instrumentMuseum){
      instrumentMuseum=adopt((await import('./instrumentMuseum.js')).createInstrumentMuseum(()=>go('start')),'header')
      instrumentMuseum.addEventListener('piecechange',({detail})=>{if(instrumentMuseum.open&&section==='instruments')setLink(links.instruments+(detail&&'?'+detail))})
    }
    await instrumentMuseum.start(link)
  },
  async everyday(link){
    if(!everyday){
      everyday=adopt((await import('./everyday.js')).createEverydayMuseum(()=>go('start')),'header')
      everyday.addEventListener('piecechange',({detail})=>{if(everyday.open&&section==='everyday')setLink(links.everyday+(detail&&'?'+detail))})
    }
    await everyday.start(link)
  },
  async spaceflight(link){
    if(!spaceflight){
      spaceflight=adopt((await import('./spaceflight.js')).createSpaceflightMuseum(()=>go('start')),'header')
      spaceflight.addEventListener('piecechange',({detail})=>{if(spaceflight.open&&section==='spaceflight')setLink(links.spaceflight+(detail&&'?'+detail))})
    }
    await spaceflight.start(link)
  },
  async leaders(link){
    if(!leaders){
      leaders=adopt((await import('./expeditionLeaders.js')).createExpeditionLeaders(()=>go('start')),'header')
      leaders.addEventListener('piecechange',({detail})=>{if(leaders.open&&section==='leaders')setLink(links.leaders+(detail&&'?'+detail))})
    }
    await leaders.start(link)
  },
  async sites(link){
    if(!siteMuseum){
      siteMuseum=adopt((await import('./siteMuseum.js')).createSiteMuseum(()=>go('start')),'header')
      siteMuseum.addEventListener('sitechange',({detail})=>{if(siteMuseum.open&&section==='sites')setLink(links.sites+(detail&&'?'+detail))})
    }
    await siteMuseum.start(link)
  },
  // The museums of a country's history, one opener for each.
  ...Object.fromEntries(Object.keys(countries).map(id=>[id,async link=>{
    if(!lands[id]){
      const own=lands[id]=adopt((await import('./countryMuseum.js')).createCountryMuseum(id,()=>go('start')),'header')
      own.addEventListener('piecechange',({detail})=>{if(own.open&&section===id)setLink(links[id]+(detail&&'?'+detail))})
    }
    await lands[id].start(link)
  }])),
  async battlefields(link){
    if(!battlefields){
      battlefields=adopt((await import('./battlefields.js')).createBattlefields(()=>go('start')),'header')
      battlefields.addEventListener('battlechange',({detail})=>{if(battlefields.open&&section==='battlefields')setLink(links.battlefields+(detail&&'?'+detail))})
    }
    await battlefields.start(link)
  },
  async aufklaerung(link){
    if(!aufklaerung){
      aufklaerung=adopt((await import('./enlightenmentMuseum.js')).createEnlightenmentMuseum(()=>go('start')),'header')
      aufklaerung.addEventListener('piecechange',({detail})=>{if(aufklaerung.open&&section==='aufklaerung')setLink(links.aufklaerung+(detail&&'?'+detail))})
    }
    await aufklaerung.start(link)
  },
  async request(link){
    wishes??=adopt((await import('./request.js')).createRequest(()=>go('start')),'header')
    await wishes.start(link)
  },
  async lessons(link){
    if(!lessons){
      lessons=adopt((await import('./lessons/page.js')).createLessons(()=>go('start')),'header')
      lessons.addEventListener('lessonchange',({detail})=>{if(lessons.open&&section==='lessons')setLink(links.lessons+(detail&&'?'+detail))})
    }
    await lessons.start(link)
  },
  async newspaper(link){
    if(!paper){
      paper=adopt((await import('./paper/page.js')).createPaper(()=>go('start')),'header')
      paper.addEventListener('paperchange',({detail})=>{if(paper.open&&section==='newspaper')setLink(links.newspaper+(detail&&'?'+detail))})
    }
    await paper.start(link)
  },
  async near(){
    near??=adopt((await import('./near.js')).createNear(()=>go('start')),'header')
    near.start()
  },
  async routes(link){
    if(!routes){
      routes=adopt((await import('./routes/page.js')).createRoutes(()=>go('start')),'header')
      routes.addEventListener('routechange',({detail})=>{if(routes.open&&section==='routes')setLink(links.routes+(detail&&'?'+detail))})
    }
    await routes.start(link)
  },
  async passport(){
    passport??=adopt((await import('./passport/page.js')).createPassport(()=>go('start')),'header')
    passport.start()
  },
  async guide(link){
    if(!guide){
      guide=adopt((await import('./guide/page.js')).createGuide(()=>go('start')),'header')
      guide.addEventListener('guidechange',({detail})=>{if(guide.open&&section==='guide')setLink(links.guide+(detail&&'?'+detail))})
    }
    guide.start(link)
  },
  async quiz(link){
    if(!quiz){
      quiz=adopt((await import('./quiz/page.js')).createQuiz(()=>go('start')),'header')
      quiz.addEventListener('quizchange',({detail})=>{if(quiz.open&&section==='quiz')setLink(links.quiz+(detail&&'?'+detail))})
    }
    await quiz.start(link)
  },
  async writers(link){
    if(!writers){
      writers=adopt((await import('./writers.js')).createWriters(()=>go('start')),'header')
      writers.addEventListener('writerchange',({detail})=>{if(writers.open&&section==='writers')setLink(links.writers+(detail&&'?'+detail))})
    }
    await writers.start(link)
  },
  async zeppelins(link){
    if(!zeppelins){
      zeppelins=adopt((await import('./zeppelins.js')).createZeppelins(()=>go('start')),'header')
      zeppelins.addEventListener('zepchange',({detail})=>{if(zeppelins.open&&section==='zeppelins')setLink(links.zeppelins+(detail?'?'+detail:''))})
    }
    await zeppelins.start(link)
  },
  async aboard(link){
    if(!aboard){
      aboard=adopt((await import('./aboardView.js')).createAboard(()=>goBack()),'header')
      aboard.addEventListener('placechange',({detail})=>{if(aboard.open&&section==='aboard')setLink(links.aboard+(detail?'?stop='+detail:''))})
    }
    await aboard.start(link)
  },
  async navies(link){
    if(!navies){
      navies=adopt((await import('./navies.js')).createNavies(sail=>go(sail?'history':'worldwars')),'header')
      navies.addEventListener('warchange',({detail})=>{if(navies.open&&section==='navies')setLink(links.navies+'?war='+detail)})
    }
    await navies.start(link)
  },
  async armies(link){
    if(!armies){
      armies=adopt((await import('./armies.js')).createArmies(old=>go(old?'history':'worldwars')),'header')
      armies.addEventListener('warchange',({detail})=>{if(armies.open&&section==='armies')setLink(links.armies+'?war='+detail)})
    }
    await armies.start(link)
  },
  art:openArt,
  music:openArt
}
async function openArt(link){
  if(!art){
    art=adopt((await import('./art.js')).createArt(()=>go('history')),'header')
    // The buttons in the view lead from the artworks to the musicians and back.
    art.addEventListener('sectionchange',({detail})=>{
      if(section===detail||!dialogs[section]?.includes('art'))return
      enter(detail)
      setLink(links[detail])
    })
  }
  await art.start(link)
}
// The museum of inventions and the overviews lie in the view of the globe, but need no map. They open without it.
const pages=['inventions','inventors','fairs','specials','orders','historians','raids','aviation','lineage','page']
const pageTitles={inventions:['Museum of inventions','Museum der Erfindungen'],inventors:['Inventors','Erfinder'],fairs:['World’s fairs','Weltausstellungen'],specials:['Machines at work','Maschinen in Bewegung'],orders:['Museum of monks and nuns','Museum der Mönche und Nonnen'],historians:['Historians','Historiker'],raids:['Bombing of Germany','Bombenkrieg'],aviation:['Early aviation','Frühe Luftfahrt'],lineage:['Family trees','Stammbäume']}
// The page that stands without the globe. It belongs to the menu, not to the tab of History.
let alone=''
function nameAlone(id){
  alone=id
  markSection(id||section)
  nameTab()
}
const isPage=link=>link.startsWith(links.history+'?')&&!query(link).has('event')&&pages.some(id=>query(link).has(id))
async function openPage(asked){
  await needAtlas()
  const id=pages.find(id=>asked.has(id)),key=asked.get(id)||undefined,root=$('atlas')
  if(pageTitles[id])nameAlone(id)
  // An overview leads to a place on the map of its theme.
  const toMap=(area,...years)=>async()=>{
    await openAtlas(true)
    await atlas.openYears(area,...years)
  }
  // page alone waits for what trail.js brings back.
  await atlas.openPage({
    orders:async()=>(await import('./ordersMap.js')).openOverview(root,key,toMap('ú',300,2026)),
    historians:()=>atlas.openHistorians(key||'cards'),
    raids:async()=>(await import('./raidsMap.js')).openRaids(root,key,toMap('ĉ',1940,1945)),
    aviation:async()=>(await import('./aviationMap.js')).openAviation(root,key,toMap('ă',1783,1939)),
    lineage:async()=>(await import('./lineage.js')).openLineage(root,asked.get('area'),key)
  }[id]??(id==='page'?undefined:()=>atlas.openGallery(id,key)))
}
async function openAtlas(historyMode,surprise,event){
  if(alone)nameAlone('')
  await needAtlas()
  await atlas.open(historyMode,surprise,event)
}
async function needAtlas(){
  if(!atlas){
    atlas=(await import('./atlas.js')).createAtlas()
    adopt(document.querySelector('#atlas'),'.atlasBar')
  }
}
const views=()=>[...document.querySelectorAll('dialog.view')]
const pick=(id,value)=>{
  $(id).value=value
  $(id).dispatchEvent(new Event('change',{bubbles:true}))
}
const setLink=(hash,remember=true)=>{
  // The views that a story leads through belong to the story.
  if(remember&&(!telling()||hash.startsWith(links.story+'?')))visit(hash)
  if(!native)history.replaceState(history.state,'',hash===links.start?location.pathname+location.search:hash)
}
let section
// History, expeditions and each battle choose their music themselves.
const scenes={start:['A',1919,2026],maps:['A',1919,2026],battles:['w',1800,1815],research:['m',-4000,-1700],questions:['m',-4000,-1700],heritage:['m',-4000,-1700],genealogy:['D',1100,1500],art:['5',1480,1600],music:['A',1700,1800],ships:['P',1700,1800],models:['P',1700,1800],moon:['A',1919,2026],zeppelins:['A',1900,1940],aboard:['2',1939,1945],worldwars:['1',1914,1918],navies:['1',1914,1918],armies:['1',1914,1918],civilisations:['m',-4000,-1700],science:['A',1700,1800],cities:['5',1700,1800],castles:['D',1100,1500],compare:['P',1700,1800],walks:['A',1919,2026],rulers:['R',-100,300],biology:['A',1700,1800],napoleon:['N',1800,1815],chemistry:['A',1700,1800],battlefields:['w',1800,1815],writers:['A',1800,1900],aufklaerung:['A',1750,1800],slavetrade:['A',1700,1800],everyday:['D',1100,1500],instruments:['A',1700,1800],spaceflight:['A',1919,2026],sites:['E',-1500,-1200],leaders:['A',1700,1800],request:['A',1919,2026],newspaper:['A',1700,1900],lessons:['A',1700,1900],near:['D',1100,1500],routes:['D',1100,1500],quiz:['A',1700,1800],passport:['D',1100,1500],guide:['A',1919,2026],...each(c=>c.scene)}
// What the browser tab and its history say for each section.
const titles={history:['History of the World','Weltgeschichte'],expeditions:['Expeditions','Expeditionen'],leaders:['Expeditions and their leaders','Expeditionen und ihre Leiter'],battles:['Battles','Schlachten'],maps:['Regional maps in 3D','Regionale Karten in 3D'],research:['Research','Forschung'],questions:['Research questions','Forschungsfragen'],heritage:['Heat map of Danish sites','Dichtekarte dänischer Fundstellen'],
  genealogy:['Rulers and family trees','Herrscher und Stammbäume'],art:['Art','Kunst'],music:['Music','Musik'],ships:['Ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen'],models:['All models','Alle Modelle'],moon:['Fly to the Moon','Zum Mond fliegen'],zeppelins:['Zeppelin flyovers','Zeppelinflüge'],aboard:['Aboard the Bismarck','An Bord der Bismarck'],
  worldwars:['Museum of the World Wars','Museum der Weltkriege'],navies:['Navies compared','Flotten im Vergleich'],armies:['Armies compared','Armeen im Vergleich'],civilisations:['Civilisations and their technology','Kulturen und ihre Technik'],science:['Science and discoveries','Wissenschaft und Entdeckungen'],cities:['Museum of cities in 3D','Museum der Städte in 3D'],castles:['Museum of castles and palaces','Museum der Burgen und Schlösser'],compare:['Compare sizes','Größen vergleichen'],walks:['Walking tours in 3D','Rundgänge in 3D'],rulers:['Rulers and historians','Herrscher und Historiker'],biology:['Museum of biology','Museum der Biologie'],napoleon:['Napoleon museum','Napoleon-Museum'],chemistry:['Museum of chemistry','Museum der Chemie'],battlefields:['Museum of battles','Museum der Schlachten'],writers:['Museum of writers','Museum der Schriftsteller'],aufklaerung:['Museum of the Enlightenment','Museum der Aufklärung'],slavetrade:['Museum of the slave trade','Museum des Sklavenhandels'],everyday:['Museum of everyday life','Museum des Alltags'],instruments:['Museum of music','Museum der Musik'],spaceflight:['Museum of spaceflight','Museum der Raumfahrt'],sites:['Museum of archaeological and historic sites','Museum der archäologischen und historischen Stätten'],request:['Request an exhibit','Exponat wünschen'],newspaper:['Museum newspaper','Museumszeitung'],lessons:['Lessons for schools','Unterricht für Schulen'],near:['History near you','Geschichte in Ihrer Nähe'],routes:['Travel routes','Reiserouten'],quiz:['History quiz','Geschichtsquiz'],passport:['Museum passport','Museumspass'],guide:['Guide for your first visit','Wegweiser für den ersten Besuch'],...each(c=>c.title)}
Object.assign(sections,titles)
const nameTab=()=>{const name=pageTitles[alone]||titles[section];document.title=name?name[language==='de'?1:0]+' · '+siteName:siteName+' · '+subtitle[language==='de'?1:0]}
resumeMusic()
function enter(id){
  if(scenes[id]){
    const [area,...years]=scenes[id]
    setScene({area,years})
  }
  section=id
  if(touchApp)touchApp.postMessage({startPage:id==='start'?'open':'closed'})
  alone=''
  markSection(id)
  nameTab()
  showBack()
}
// Adds the back button and the shared tabs to a view. One that closes on its own leads back too.
function adopt(el,bar){
  el.classList.add('view')
  onlyWhen(el,()=>!dialogs[section]||dialogs[section].includes(el.id))
  el.addEventListener('close',()=>{
    if(opening||section==='maps'||views().some(v=>v.open))return
    goBack()
  })
  // Escape and the back button of a phone, unless they close something inside the view.
  el.addEventListener('cancel',e=>{
    if(e.target!==el||e.defaultPrevented)return
    e.preventDefault()
    goBack()
  })
  el.addEventListener('modechange',()=>{
    if(alone&&el.open&&!el.classList.contains('pageOnly'))nameAlone('')
    const id=el.classList.contains('historical')?'history':'expeditions'
    if(!el.open||section===id||!dialogs[section]?.includes(el.id))return
    enter(id)
    setLink(links[id])
  })
  if(native)return el
  if(el.id!=='start'){
    favouriteButton(el.querySelector(bar),here)
    photoButton(el.querySelector(bar))
  }
  el.classList.add('tabbed')
  // Two views have no name but their heading.
  const name=!el.ariaLabel&&!el.hasAttribute('aria-labelledby')&&el.querySelector('h1')
  if(name)el.setAttribute('aria-labelledby',name.id||=el.id+'Name')
  // Opening a view would otherwise put the focus ring on its first tab.
  el.tabIndex=-1
  const open=el.showModal
  el.showModal=()=>{
    if(el.open)return
    open.call(el)
    el.focus()
  }
  el.querySelector(bar).prepend(skipButton(),backButton(),document.querySelector('header .brand').cloneNode(true),...el.querySelectorAll('.by'),sectionTabs(go))
  if(el.id==='atlas'){
    const title=el.querySelector('#atlasTitle')
    title.className='panelTitle'
    el.querySelector('.atlasPanel').prepend(title)
  }
  if(el.id==='research')el.querySelector('.controls').prepend(studyTabs(go))
  if(el.id==='heritage')el.querySelector('.controls').prepend(studyTabs(go))
  if(el.id==='questions')el.querySelector('header').after(studyTabs(go))
  return el
}
// A guided story leads through the views below its own bar, see src/storyPlayer.js. steered: the story itself opens the next view.
let teller,steered=false
// A castle visited or a story finished may earn a badge of the passport.
addEventListener('collection-change',()=>{if(stored().some(r=>r.folder===VISITED||r.folder===FINISHED))import('./passport/toast.js').then(m=>m.tellBadges())})
// A tour of the guide goes on after a reload. A worksheet reads pages in a frame without it, see src/lessons/read.js.
try{if(sessionStorage.getItem('orbiseum.tour')&&globalThis.name!=='sheetReader')import('./guide/bar.js').then(m=>m.resumeTour())}catch{}
const telling=()=>{const at=steered||teller?.place();return at&&!at.away}
async function tell(link,fresh){
  const [{storyPlayer},{stories}]=await Promise.all([import('./storyPlayer.js'),import('./stories/index.js')])
  const story=stories.find(s=>s.id===query(link).get('id'))
  if(!story)return go('start',links.start+'?stories')
  if(fresh)trail.leaving(true)
  teller??=storyPlayer(async(to,address)=>{
    steered=true
    const opened=go(sectionOf(to),to,()=>{})
    steered=false
    await opened
    setLink(address)
  })
  await teller.open(story,Number(query(link).get('step'))||1)
}
let request=0,opening=0
const dialogs={start:['start'],history:['atlas'],expeditions:['atlas'],battles:['battles','battle'],research:['research'],questions:['questions'],heritage:['heritage'],genealogy:['genealogy'],art:['art'],music:['art'],ships:['ships'],models:['models'],moon:['moon'],zeppelins:['zeppelins'],aboard:['aboard'],worldwars:['worldwars'],navies:['navies'],armies:['armies'],civilisations:['civilisations'],science:['science'],cities:['cities'],castles:['castles'],compare:['compare'],walks:['walks'],rulers:['rulers'],biology:['biology'],napoleon:['napoleon'],chemistry:['chemistry'],battlefields:['battlefields'],writers:['writers'],aufklaerung:['aufklaerung'],slavetrade:['slavetrade'],everyday:['everyday'],instruments:['instruments'],spaceflight:['spaceflight'],sites:['siteMuseum'],leaders:['leaders'],request:['request'],newspaper:['newspaper'],lessons:['lessons'],near:['nearYou'],routes:['routes'],quiz:['quiz'],passport:['passport'],guide:['guide'],...each((c,id)=>[id]),maps:[]}
// Views where the tab that is open already changes nothing.
const steady=['start','history','expeditions','maps','research','questions','heritage','genealogy']
// then() completes a view on the way back, which is no new step. back: it brings an earlier state of the view.
async function go(id,link=links[id],then,back=false){
  // Expeditions opens with the overview of their leaders, unless the person chose the globe. #forster?globe always shows the globe.
  if(id==='expeditions'&&link===links.expeditions&&!back&&overviewFirst())return go('leaders',links.leaders,then)
  if(id==='story')return tell(link,!then).catch(e=>notice(e.message,7000))
  if(!then&&!(id===section&&link===links[id]&&steady.includes(id)&&!(id==='start'&&start?.room)))trail.leaving(true)
  if(!back)remember()
  closeHall()
  const turn=++request,previous=section,[place,eye]=partEye(link)
  link=place
  // The view that a photo was taken from, see src/photoStage.js.
  expectEye(eye)
  if(!steered)teller?.wander(id==='start'||id==='guide')
  enter(id)
  setLink(link)
  opening++
  // Until the start page is there, nothing is shown in its place: not the globe, nor a view that closes.
  document.documentElement.classList.toggle('toStart',id==='start')
  try{
    await openers[id]?.(link,back)
    if(turn===request){
      eyeOpened()
      await then?.()
    }
  }
  catch(e){
    notice(e.message,7000)
    if(turn===request)cover(false)
    if(turn===request&&previous&&views().some(v=>v.open)){enter(previous);setLink(links[previous])}
    return
  }finally{
    opening--
    if(turn===request)document.documentElement.classList.remove('toStart')
  }
  if(turn!==request)return
  if(newer)setTimeout(offerUpdate)
  // The options in a link describe how a view opened, not what it shows later. The museum of inventions and the overviews keep their address.
  if(!link.startsWith('#models?space=')&&link!==links.maps+'?all'&&(!isPage(link)||query(link).has('page'))&&/^#(history|fleets|forster|maps|art|music|models|civilisations|request)\?/.test(link))setLink(links[id],false)
  if(id==='start')setLink(links.start+(start.room&&'?'+start.room),false)
  for(const v of views())if(v.open&&!dialogs[id].includes(v.id)){
    // A gallery inside would count as open and keep the tabs of the phone away.
    for(const inner of v.querySelectorAll('dialog.inventionGallery[open],dialog.ordersOverview[open]'))inner.close()
    v.close()
  }
}
// The link to what is on the screen. The globe changes what it shows without an address of its own.
const here=exact=>{
  const told=teller?.place()
  if(told&&!told.away)return `${links.story}?id=${told.story.id}&step=${told.at+1}`
  return !alone&&['history','expeditions'].includes(section)&&atlas?.visible&&atlas.address(exact)||current
}
function remember(){
  if(opening||!['history','expeditions'].includes(section))return
  const link=here(true)
  if(link!==current)visit(link)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
// What brings the present view back as it is: its own state and how far each part is scrolled.
function capture(){
  if(!section)return
  const id=section,page=alone,{region,sheet}=coming||{region:d?.id,sheet:d?.id&&{map:map?.id,compare:mapTimes?.place()}}
  const top=hallShown&&mapTimes?.hallTop()
  const back={start:()=>start?.place(),art:()=>art?.place(),music:()=>art?.place(),ships:()=>ships?.place(),models:()=>models?.place(),moon:()=>moon?.place(),zeppelins:()=>zeppelins?.place(),aboard:()=>aboard?.place(),worldwars:()=>worldwars?.place(),navies:()=>navies?.place(),armies:()=>armies?.place(),civilisations:()=>civilisations?.place(),science:()=>science?.place(),cities:()=>cities?.place(),castles:()=>castles?.place(),compare:()=>compare?.place(),walks:()=>walks?.place(),rulers:()=>rulers?.place(),biology:()=>biology?.place(),napoleon:()=>napoleon?.place(),chemistry:()=>chemistry?.place(),battlefields:()=>battlefields?.place(),writers:()=>writers?.place(),aufklaerung:()=>aufklaerung?.place(),slavetrade:()=>slavetrade?.place(),everyday:()=>everyday?.place(),instruments:()=>instrumentMuseum?.place(),spaceflight:()=>spaceflight?.place(),sites:()=>siteMuseum?.place(),leaders:()=>leaders?.place(),request:()=>wishes?.place(),newspaper:()=>paper?.place(),near:()=>near?.place(),routes:()=>routes?.place(),lessons:()=>lessons?.place(),quiz:()=>quiz?.place(),passport:()=>passport?.place(),guide:()=>guide?.place(),...each((c,id)=>()=>lands[id]?.place()),genealogy:()=>genealogy?.place(),research:()=>research?.place(),heritage:()=>heritage?.place(),
    battles:()=>battle?.place(),history:()=>atlas?.place(),expeditions:()=>atlas?.place(),maps:()=>hallShown?()=>showHall(top):()=>startMaps(region,sheet)}[id]?.()
  const scrolled=views().filter(v=>v.open).flatMap(v=>[v,...v.querySelectorAll('*')]).filter(e=>e.scrollTop||e.scrollLeft).map(e=>[e,e.scrollLeft,e.scrollTop])
  const place=focused()
  return {id,detail:detailOpen(),page:back?.page,story:teller?.place(),async restore(){
    await back?.()
    if(page&&section===id)nameAlone(page)
    for(const [e,left,top] of scrolled)e.scrollTo({left,top,behavior:'instant'})
    refocus(place)
  }}
}
async function restore(place,address){
  const id=place?.id||sectionOf(address)||'start'
  if(!place)return go(id,address||links.start,()=>{})
  const turn=request+1
  await go(id,links[id]+(place.page?'?page':''),place.restore,true)
  if(turn===request){
    setLink(address||links.start)
    teller?.resume(place.story)
  }
}
const showBack=()=>document.documentElement.classList.toggle('atStart',!trail.at&&section==='start')
const trail=startTrail({history,location,capture,restore,busy:()=>opening>0,first:()=>go('start',links.start,()=>{}),changed:()=>showBack()})
addEventListener('popstate',e=>trail.follow(e.state))
const openLink=hash=>{
  const id=sectionOf(hash)
  // Lies over the present view and is no view itself.
  if(id==='report'){
    if(location.hash===hash)setLink(links[section]||links.start)
    import('./report.js').then(r=>r.openReport()).catch(e=>notice(e.message,7000))
    return id
  }
  if(id)go(id,hash)
  return id
}
// Whether the website has been published again since this page was opened.
async function outdated(){
  const own=document.querySelector('script[type=module][src]')?.src.split('/').pop()
  const page=await fetch(location.pathname,{cache:'no-store'}).then(r=>r.ok?r.text():'').catch(()=>'')
  return !!own&&page.includes('type="module"')&&!page.includes(own)
}
// A page that was left open says so when someone returns to it. In a view the note belongs to that view, or it could not be pressed.
let looked=Date.now(),newer
function offerUpdate(){
  newer??=Object.assign(document.createElement('button'),{type:'button',className:'newer',onclick:()=>location.reload()})
  newer.replaceChildren(createElement(RotateCcw),t('A new version is ready. Load it'))
  const place=[...document.querySelectorAll('dialog:modal')].at(-1)||document.body
  if(newer.parentNode!==place)place.append(newer)
}
async function lookForUpdate(){
  if(document.hidden||Date.now()-looked<120000)return
  looked=Date.now()
  if(newer||await outdated())offerUpdate()
}
if(!app&&import.meta.env.PROD){
  document.addEventListener('visibilitychange',lookForUpdate)
  setInterval(lookForUpdate,600000)
}
// Each update of the website replaces its files. A page that was open before cannot load further parts and starts again,
// at the address that was asked for: go() has put the one before back by then.
addEventListener('vite:preloadError',async()=>{
  const asked=location.href,turn=request
  if(await outdated()){
    if(turn===request)history.replaceState(history.state,'',asked)
    location.reload()
  }
})
addEventListener('openlink',e=>openLink(e.detail))
// An address typed by the person. Back and forward arrive as popstate.
addEventListener('hashchange',()=>{if(history.state?.step===undefined)openLink(location.hash)})
document.addEventListener('click',e=>{
  const link=e.target.closest?.('a[href^="#"]')
  if(link&&!e.defaultPrevented&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&openLink(link.getAttribute('href')))e.preventDefault()
})
if(!native){
  document.body.classList.add('sectioned')
  document.querySelector('header').prepend(skipButton(),backButton())
  favouriteButton(document.querySelector('header'),here)
  document.querySelector('header .brand').after(sectionTabs(go))
}
let mapsReady=false,wanted,options={},mapTimes
// The museum of old maps fills the dialog over the regional maps and is a step of its own on the way back. coming: the landscape that is loading.
let hallShown=false,coming
// Hides the terrain while another landscape loads and behind the museum.
const cover=on=>document.documentElement.classList.toggle('mapWait',on)
async function showHall(top){
  hallShown=true
  cover(true)
  try{
    await loadTimes()
    await mapTimes.gallery(()=>hallShown,top)
  }catch(e){
    hallShown=false
    cover(false)
    notice(e.message,7000)
  }
}
function closeHall(){
  if(!hallShown)return
  hallShown=false
  if(!dialog.classList.contains('oldMaps'))return
  dialog.classList.remove('oldMaps')
  dialog.close()
}
// Its X, Escape and a click beside it lead back to where it was opened from.
dialog.addEventListener('close',()=>{if(hallShown&&!dialog.open&&dialog.classList.contains('oldMaps'))goBack()})
// options: map is the sheet, compare the picture beside it ('today' or a sheet), play runs through the years, all opens the museum of old maps.
function startMaps(id,asked){
  wanted=id||wanted
  if(asked)options=asked
  if(!mapsReady)return
  const region=regions.find(r=>r.id===wanted)
  const how=options
  wanted=null
  options={}
  if(how.all)return showHall()
  cover(!!coming)
  runNext(()=>{
    if(!d||region&&region.id!==d.id)return changeRegion(()=>openRegion(region||regions[0],how))
    nameMap()
    if(how.map||how.compare||how.play)return arrive(how)
  })
}
async function openRegion(region,how){
  coming={region:region.id,sheet:{map:how.map,compare:how.compare}}
  cover(true)
  try{await preset(region,how)}
  finally{
    coming=null
    cover(hallShown)
  }
}
// The Mac app loads the regional maps behind the start page, because its toolbar names the region.
const reporting=sectionOf(location.hash)==='report',first=!reporting&&sectionOf(location.hash)||'start'
withTexts(texts).then(()=>go(first,!reporting&&location.hash||links[first],()=>{})).finally(()=>{
  document.documentElement.classList.add('ready')
  if(reporting)openLink(links.report)
  if(!start)setTimeout(()=>loadStart().catch(()=>{}),300)
  // The app uncovers the page once the view is drawn, two frames later.
  if(touchApp)requestAnimationFrame(()=>requestAnimationFrame(()=>touchApp.postMessage({ready:'yes'})))
})
let view
try { view=viewer(editPin,cluster=>sites.browse(cluster)) }
catch(e) { notice('Enable WebGL 2 and hardware acceleration to view terrain.',0); throw e }
const sites=archaeology(view,modal,choice,notice,panel)
const {settings}=view
if(native){
  document.body.classList.add('native')
  window.mapAction=id=>{
    if(id==='library')return import('./library.js').then(m=>m.openLibrary(null,here()))
    if(id==='settings')return appSettings().showModal()
    if(id==='photo'){
      if(!takePhoto())notice(language==='de'?'Öffnen Sie zuerst einen Ort in 3D.':'Open a place in 3D first.')
      return
    }
    document.querySelector('#appSettings[open]')?.close()
    if(id==='back')return goBack()
    const target={start:'start',historyWorld:'history',forster:'expeditions',waterloo:'battles',researchView:'research',questionsView:'questions',genealogyView:'genealogy',artView:'art'}[id]
    document.querySelector('.scanDialog[open]')?.close()
    const again=target&&target!=='start'&&dialogs[target][0]!=='atlas'&&views().some(v=>v.open&&dialogs[target].includes(v.id))
    const covered=views().some(v=>v.open)
    if(target||covered||hallShown)leaving()
    if(!target||again)enter('maps')
    if(!['history','expeditions'].includes(target)||!atlas?.visible)for(const v of views())if(v.open)v.close()
    closeHall()
    if(dialog.open)dialog.close()
    if(!target)startMaps()
    if(again)return go('start')
    if(target)go(target)
    else if(id==='layers')panel(covered||document.querySelector('main').classList.contains('collapsed'))
    else $(id)?.click()
  }
}

let d,map,visible=true
function update() {
  settings.blend=$('modern').checked && d?.second==='today' ? +$('blend').value/100 : 0
  $('modernOptions').hidden=!$('modern').checked
  $('modernAlpha').textContent=$('blend').value+'%'
  const today=d?.second==='today'&&(settings.blend||settings.divide!=null||settings.fade)
  $('osmCredit').hidden=!today||!!d.sky
  $('skyCredit').hidden=!today||!d.sky
  $('ofmCredit').hidden=!d?.id
  $('wmsCredit').hidden=!!d?.id
  settings.shade=$('shade').checked
  settings.contours=$('contours').checked
  settings.gain=+$('gain').value
  settings.opacity=visible && map ? +$('opacity').value/100 : 0
  $('factor').textContent=settings.gain.toLocaleString(language,{minimumFractionDigits:1})+'×'
  $('alpha').textContent=Math.round(settings.opacity*100)+'%'
  for (const id of ['opacity','gain','blend']) {
    const input=$(id)
    input.style.setProperty('--pct',(input.value-input.min)/(input.max-input.min)*100+'%')
  }
  $('eye').replaceChildren(createElement(visible && map?Eye:EyeOff))
  $('eye').setAttribute('aria-pressed',!!(map && visible))
  $('preview').style.opacity=visible?'1':'.35'
  mapTimes?.mark()
  view.update()
}
for(const id of ['opacity','gain','blend','shade','contours']) $(id).oninput=()=>{
  if (id==='opacity') visible=true
  update()
}
$('eye').onclick=()=>{visible=!visible;update()}
async function load(url) {
  const response=await fetch(url)
  if(!response.ok) throw Error(t('Could not load')+' '+url)
  return response
}
async function imageLayer(meta,blob,bounds,region) {
  const img=await createImageBitmap(blob)
  const canvas=document.createElement('canvas')
  const {width,depth}=dimensions(region)
  const scale=Math.min(1,(meta.modern?4096:3072)/Math.max(img.width,img.height))
  canvas.width=Math.max(1,Math.round(img.width*scale))
  canvas.height=Math.max(1,Math.round(img.height*scale))
  if(meta.file){
    // Use square ground pixels so rotated and partial scans retain their proportions in detail view.
    const density=Math.min(4096/Math.max(width,depth),Math.max(img.width/width,img.height/depth))
    canvas.width=Math.max(1,Math.round(width*density))
    canvas.height=Math.max(1,Math.round(depth*density))
  }
  const [w,s,e,n]=region
  const [a,b,c,f]=bounds
  const x=canvas.width/(e-w),y=canvas.height/(n-s)
  const context=canvas.getContext('2d')
  context.translate(((a+c)/2-w)*x,(n-(b+f)/2)*y)
  // Rotate in local ground metres, accounting for unequal pixel spacing.
  context.imageSmoothingQuality='high'
  context.scale(canvas.width/width,canvas.height/depth)
  context.rotate((meta.rotation||0)*Math.PI/180)
  let sw=(c-a)*width/(e-w),sh=(f-b)*depth/(n-s)
  if(meta.fit){
    const radians=meta.rotation*Math.PI/180
    const cos=Math.abs(Math.cos(radians)),sin=Math.abs(Math.sin(radians))
    const ratio=Math.min(sw/(cos*img.width+sin*img.height),sh/(sin*img.width+cos*img.height))
    sw=img.width*ratio
    sh=img.height*ratio
  }
  context.drawImage(img,-sw/2,-sh/2,sw,sh)
  img.close()
  return {...meta,canvas}
}
const sheetURL=meta=>'./'+sheetFile(meta)
async function presetMap(meta,bounds) {
  return imageLayer(meta,await (await load(sheetURL(meta))).blob(),bounds,bounds)
}
function thumbnail(canvas){
  const small=document.createElement('canvas')
  const scale=Math.min(1,640/Math.max(canvas.width,canvas.height))
  small.width=Math.max(1,Math.round(canvas.width*scale))
  small.height=Math.max(1,Math.round(canvas.height*scale))
  small.getContext('2d').drawImage(canvas,0,0,small.width,small.height)
  return small.toDataURL('image/png')
}
function mapLabels(){
  $('title').textContent=map?.file?map.name:t(map?.name||'Import historic map')
  $('year').textContent=[map?.year,map?.maker].filter(Boolean).map(t).join(' · ')||(map?.file?t('Imported overlay'):'')
  $('placeName').textContent=d.id?t(d.name):d.name
  $('placeNote').textContent=[d.country&&t(d.country),d.maps.length+' '+t(d.maps.length===1?'map':'maps')].filter(Boolean).join(' · ')
}
// The address names the map on show, so that a reload opens it again. A guided story keeps its own.
function nameMap(){
  if(section!=='maps'||hallShown||teller?.place())return
  setLink(links.maps+(d.id?'?'+new URLSearchParams({region:d.id,...map?.id&&{map:map.id}}):''))
}
function showMap(layer) {
  map=layer
  visible=true
  view.setImage(map?.canvas)
  mapLabels()
  $('preview').classList.toggle('imported',!!map?.file)
  $('preview').hidden=!map
  mapTimes?.sheet()
  $('preview').src=map ? (map.id?'./'+smallFile(map):map.thumb??=thumbnail(map.canvas)) : './mark.svg'
  $('inspect').disabled=!map
  $('opacity').disabled=$('eye').disabled=!map
  if (+$('opacity').value===0) $('opacity').value=75
  update()
  nameMap()
}
function showRegion(data,layer) {
  $('gain').value=data.gain
  settings.gain=+$('gain').value
  data.interval=view.setDEM(data)
  d=data
  sites.region(data)
  $('modern').checked=false
  $('modern').disabled=false
  $('browse').parentElement.hidden=!!d.sky
  regionLabels()
  $('demName').textContent=d.id?'Copernicus DEM · 30 m':d.nx+' × '+d.ny+' · GeoTIFF'

  refreshModels()
  showMap(layer)
  notice('',0)
}
function regionLabels(){
  const name=d.id?t(d.name):d.name
  native?.postMessage(name)
  document.querySelector('#region span').textContent=name
  $('modernName').textContent=t(d.sky?'Satellite picture':'Modern map')
  $('contours').title=d.interval+' '+t('m interval')
}
onLanguage(()=>{
  renderLabels()
  nameTab()
  app?.postMessage({language})
  if(d){regionLabels();mapLabels();refreshModels();update()}
})
async function preset(r,how={}) {
  notice(t('Loading')+' '+t(r.name)+'…',0)
  loadTimes()
  const data=await readDEM(await (await load('./'+terrainFile(r))).arrayBuffer())
  // The new landscapes have steep valleys, which more smoothing would fill.
  // The list is copied, because imported maps are added to it.
  showRegion({...r,...data,maps:[...r.maps],coastal:!r.inland,smoothing:r.sky?1:undefined},await presetMap(sheetOf(r,how.map)||r.maps[0],data.bounds))
  if(how.compare||how.play)await arrive({...how,map:null})
}
const sheetOf=(r,id)=>id?r.maps.find(m=>m.id===id||m.id===r.id+'/'+id):null
// Comparing, the journey through the years and the list of old maps load behind the first view.
let timesReady
const loadTimes=()=>timesReady??=import('./mapTimes.js').then(({createMapTimes})=>{
  mapTimes=createMapTimes({view,update,showMap,second,dialog,modal,mobile,panel,run,notice,
    region:()=>d,map:()=>map,thumbnail,away:()=>section!=='maps',
    layer:m=>m.id?presetMap(m,d.bounds):m,
    open:(r,m)=>go('maps',links.maps+'?'+new URLSearchParams({region:r.id,map:m.id}))})
}).catch(e=>console.error(e))
async function arrive({map:id,compare,play}){
  await loadTimes()
  if(!mapTimes)return
  const sheet=sheetOf(d,id)
  if(sheet&&sheet.id!==map?.id)showMap(await presetMap(sheet,d.bounds))
  if(play)mapTimes.play()
  else if(compare)await mapTimes.compare(compare==='today'?compare:sheetOf(d,compare)?.id||'today')
}
// The second picture on the terrain: 'today' or another sheet of the region. False when something newer was asked for.
async function second(id){
  const target=d
  target.asked=id
  if(target.second===id)return true
  const {width,depth,bounds}=target
  let layer
  if(id==='today'){
    const scale=1700/Math.max(width,depth)
    const url=target.id?'./'+todayFile(target):'https://ows.terrestris.de/osm/service?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=OSM-WMS&STYLES=&SRS=EPSG:4326&BBOX='+bounds.join(',')+'&WIDTH='+Math.max(1,Math.round(scale*width))+'&HEIGHT='+Math.max(1,Math.round(scale*depth))+'&FORMAT=image/jpeg'
    layer=await imageLayer({modern:true},await (await load(url)).blob(),bounds,bounds)
  }else layer=await presetMap(target.maps.find(m=>m.id===id),bounds)
  if(d!==target||target.asked!==id)return false
  view.setImage(layer.canvas,'modern')
  target.second=id
  return true
}
async function modernMap(){
  const target=d
  if(!target)return
  if(!target.id&&target.second!=='today'){
    modal('Modern map','<p>For imported terrain, the modern map service at terrestris receives the region bounds. Your terrain and map files stay on this device.</p>')
    $('modern').checked=false
    choice(Globe,'Request modern map','Send only this region’s bounding box and image dimensions',()=>{
      if(d!==target)return
      $('modern').checked=true
      return requestModern(target)
    })
    return
  }
  return requestModern(target)
}
async function requestModern(target){
  mapTimes?.stop()
  if(!$('modern').checked)return update()
  $('modern').disabled=true
  try { await second('today') }
  catch {
    if(d===target){$('modern').checked=false;notice('Modern map unavailable for this extent.')}
  } finally {
    if(d===target){$('modern').disabled=false;update()}
  }
}
$('modern').onchange=modernMap
function changeRegion(action) {
  if(!view.models.length&&!view.pins.length&&!view.measure.length&&!d?.maps.some(m=>!m.id)&&(!d||d.id)) return action()
  modal('Replace the current region?','<p>Switching regions clears imported data, pins and measurements from this session.</p>')
  choice(Check,'Replace region','Open the new terrain',action)
}
// Landscape and map are chosen in one list, from the header and from the panel.
async function choose(){
  const {mapPicker}=await import('./mapPicker.js')
  modal('Choose an old map')
  dialog.classList.add('choosing')
  mapPicker($('contents'),{region:d,current:map,
    open:(r,m)=>{dialog.close();run(()=>r===d||r.id&&r.id===d.id?(m.id?presetMap(m,d.bounds):Promise.resolve(m)).then(showMap):changeRegion(()=>preset(r,{map:m.id})))},
    actions:[
      [Images,'Museum of old maps',()=>go('maps',links.maps+'?all')],
      [Plus,'Import historic map',()=>file('map')],
      [Mountain,'Import region',()=>file('dem')],
      map?.file&&[Settings2,'Adjust alignment',()=>align(map.file,map)],
      d?.id==='aarhus'&&[Globe,'Find regional sheets',regionalSheets],
      native&&[BookOpenText,'Research questions',()=>go('questions')]
    ].filter(Boolean).map(([icon,name,action])=>[icon,name,()=>{dialog.close();run(action)}])})
}
$('region').onclick=$('mapSelect').onclick=()=>d&&run(choose)
async function inspect(){
  const {inspectMap}=await import('./mapDetail.js')
  inspectMap(map)
}
$('inspect').onclick=()=>run(inspect)
const regionalSheets=()=>modal('Regional surveys of Aarhus',`
    <p><a href="https://historiskekort.dataforsyningen.dk/kort?geometri=POINT(10.179%2056.1515)" target="_blank" rel="noopener">Search Historiske Kort around Aarhus ↗︎</a></p>
    <p><b><a href="https://datafordeler.dk/dataoversigt/historiske-kort-og-data/lave-maalebordsblade-wms/" target="_blank" rel="noopener">Lave målebordsblade</a> · 1:20,000</b><br>1901–1971. Look for streams, field boundaries and roads before urban expansion.</p>
    <p><b><a href="https://datafordeler.dk/dataoversigt/historiske-kort-og-data/danmarks-topografiske-kortvaerk-historisk-wms/" target="_blank" rel="noopener">4 cm maps</a> · 1:25,000</b><br>1953–1976 and 1980–2001. Compare suburban growth and changes around the harbour.</p>
    <p>These are series dates. Local editions vary. To use a downloaded scan, crop the margins and choose Import historic map. Enter the sheet bounds to align it with the terrain.</p>`)
function align(file,previous) {
  const edges=previous?.bounds||d.bounds
  const fields=['West','South','East','North'].map((l,i)=>'<label>'+l+'<input type="number" step="any" name="'+i+'" required value="'+edges[i]+'"></label>').join('')
  form('Align historic map','<p>Fit the scan inside the region without stretching. For a georeferenced sheet, turn this off and enter its WGS 84 edges in decimal degrees.</p><label>Keep image proportions<input name="fit" type="checkbox" '+(previous&&!previous.fit?'':'checked')+'></label>'+fields+'<label>Rotation (°)<input type="number" step="any" name="rotation" value="'+(previous?.rotation||0)+'"></label>',async data=>{
    const b=[0,1,2,3].map(i=>+data.get(i))
    dimensions(b)
    if(b[2]<=d.bounds[0]||b[0]>=d.bounds[2]||b[3]<=d.bounds[1]||b[1]>=d.bounds[3]) throw Error('This image is outside the terrain.')
    const m=await imageLayer({name:file.name,file,fit:data.has('fit'),bounds:b,rotation:+data.get('rotation')},file,b,d.bounds)
    if(previous) d.maps.splice(d.maps.indexOf(previous),1,m)
    else d.maps.push(m)
    $('modern').checked=false
    $('opacity').value=100
    showMap(m)
  },'Apply overlay')
  const fit=dialog.querySelector('[name=fit]')
  for(const input of dialog.querySelectorAll('input[type=number]:not([name=rotation])')){
    input.oninput=()=>{fit.checked=false}
  }
}
function file(kind) {
  const input=$('file')
  input.value=''
  input.accept={dem:'.tif,.tiff',map:'.jpg,.jpeg,.png,.webp',model:'.glb,.gltf,.stl,.obj,.ply'}[kind]
  input.onchange=()=>run(async()=>{
    const f=input.files[0]
    input.value=''
    if(!f) return
    if(f.size>150*1024*1024) throw Error('Select a file under 150 MB.')
    if(kind==='map') return align(f)
    if(kind==='dem') return changeRegion(async()=>{
      notice('Reading elevations…',0)
      const data=await readDEM(await f.arrayBuffer())
      showRegion({...data,gain:1,name:f.name.replace(/\.tiff?$/i,''),maps:[]},null)
    })
    if(!d) throw Error('Open a terrain region first.')
    const model=await readModel(f)
    view.addModel(model)
    refreshModels()
    notice('Model centred and scaled to the view. Adjust its size and location in Layers.')
  })
  input.click()
}
$('import').onclick=()=>withPro(chooseImport)
function chooseImport(){
  modal('Import','<p>Files stay in this browser session. Up to 150 MB per file.</p>')
  choice(Mountain,'Terrain DEM','North-up GeoTIFF in metres · WGS 84, ETRS89, UTM or Web Mercator',()=>file('dem'))
  if(!d)return
  choice(Map,'Historic map','JPG, PNG or WebP · bounds and rotation',()=>file('map'))
  choice(Box,'3D model','GLB, embedded glTF, OBJ, STL or PLY',()=>file('model'))
}
$('addModel').onclick=()=>withPro(()=>file('model'))
function editModel(m) {
  form('Model settings',`<label>Longest side (m)<input type="number" required min=".001" step="any" name="size" value="${m.size}"></label>
    <label>Rotation (°)<input type="number" required step="any" name="angle" value="${m.angle}"></label>
    <label>Model up axis<select name="axis"><option>Y</option><option ${m.zUp?'selected':''}>Z</option></select></label>`,data=>{
      m.size=+data.get('size')
      m.angle=+data.get('angle')
      m.zUp=data.get('axis')==='Z'
      view.arrange(m)
    })
  choice(LocateFixed,'Place on terrain','Click a position on the map',()=>{
    settings.selected=m
    view.tool('place')
    if(mobile.matches) panel(false)
  })
  choice(Trash2,'Remove model','Remove from the scene',()=>{view.removeModel(m);refreshModels()})
}
function refreshModels(){
  $('count').textContent=view.models.length
  if(view.models.length)$('modelPart').open=true
  $('importedModels').replaceChildren()
  for(const m of view.models){
    const row=document.createElement('div')
    row.className='model'
    const title=document.createElement('span')
    title.textContent=m.name
    row.append(title,button(m.hidden?EyeOff:Eye,'Toggle model',()=>{m.hidden=!m.hidden;view.update();refreshModels()}),
      button(Settings2,'Model settings',()=>editModel(m)))
    $('importedModels').append(row)
  }
}
$('export').onclick=()=>withPro(chooseExport)
function chooseExport(){
  if(!d)return
  modal('Export','<p>Export the working grid or geographic features. Camera settings, visual exaggeration and 3D objects are excluded.</p>')
  const option=(icon,title,description,kind)=>choice(icon,title,description,()=>save(kind,d,map,view))
  choice(Database,'Archaeology · GeoPackage','All regions · sites, finds and events',sites.database)
  option(Mountain,'Elevation GeoTIFF',d.nx+' × '+d.ny+' · '+t('metres')+' · WGS 84','dem')
  if(map) option(FileImage,'Historic map GeoTIFF','Aligned RGB image for GIS · white outside map','raster')
  option(MapPinned,'GeoJSON','Region boundary, pins and completed measurement','geojson')
  option(MapPin,'Google My Maps · KML','Import the boundary, pins and measurement into My Maps','kml')
  if(map) option(Globe,'Google Earth · KMZ','Historic image draped on Google Earth terrain','kmz')
}
$('sources').onclick=$('demInfo').onclick=()=>{
  modal('Data sources',`<p><a href="https://orbiseum.com/privacy.html" target="_blank" rel="noopener">Privacy policy</a></p>
  <p><b>Current terrain</b><br>${d?d.nx+' × '+d.ny+ ' '+t('cells')+' · '+d.min.toFixed(1)+ ' '+t('to')+' '+d.max.toFixed(1)+' m<br>'+d.interval+' '+t('m contour interval')+' · WGS 84':'Loading'}</p>
  <p><b>Bundled elevation</b><br><a href="https://registry.opendata.aws/copernicus-dem/" target="_blank">Copernicus GLO-30</a> is a modern surface model, including vegetation and buildings. Display relief is smoothed and sea-level areas are tinted blue. Elevation data ${demCredit}</p>
  <p><b>Archaeology</b><br><a href="https://kulturarv.slks.dk/data" target="_blank">Fund og Fortidsminder</a> · Slots- og Kulturstyrelsen. Rügen uses public <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a> (ODbL) and Wikidata (CC0). Snapshot 20 December 2026. Locations may be approximate or grouped. Records do not grant access to land.</p>
  <p><b>Modern map</b><br>Bundled regions use <a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a>, © OpenMapTiles and © OpenStreetMap contributors. Imported terrain uses © OpenStreetMap contributors, © Natural Earth Data, © GEBCO Bathymetric Compilation Group 2019, © <a href="https://terrestris.de/produkte/free-osm-wms/" target="_blank">terrestris</a>. Bundled images are snapshots.</p>
  <p><b>Historic sheets</b><br><a href="https://commons.wikimedia.org/wiki/File:Aarhus_Amt.jpg" target="_blank">Frems Amtskort over Danmark</a>, c. 1900, public domain. County alignment uses 15 landmarks with about 122 m RMS error.</p>
  <p><a href="https://aarhuswiki.dk/wiki/Fil:Generalstabens_Kaart_over_Danmark_Aarhus_og_Omegn_1875_1922_wiki.jpg" target="_blank">Aarhus Vandværk</a> · O. Jørgensen, 1922. Water mains and pressure zones on an 1875 survey. Cropped and georeferenced from AarhusWiki under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>. Nine landmarks, about 91 m RMS residual.</p>
  <p><a href="https://aarhuswiki.dk/wiki/Fil:Aarhus_bykort_1915.jpg" target="_blank">Aarhus By og Skove</a> · Aarhus nye Turistforening, 1915, via AarhusWiki. City centre detail.</p>
  <p>Public domain · P.H. Resen’s <a href="https://commons.wikimedia.org/wiki/File:Aarhus,_1670.jpg" target="_blank">1670 illustration</a> and the <a href="https://commons.wikimedia.org/wiki/File:Aarhus,_1796.jpg" target="_blank">1796 plan</a>. City sheets use two church landmarks. All alignments are approximate.</p>
  <p>Klimadatastyrelsen · Trap <a href="https://commons.wikimedia.org/wiki/File:Århus_Bygrunde_(1858-1870).jpg" target="_blank">1858, A. Hecht</a>. Cropped and georeferenced under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>.</p>
  <p><a href="https://commons.wikimedia.org/wiki/File:Århus_1873.JPG" target="_blank">Århus 1873</a>, scan by Sten Porse, cropped and georeferenced under <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank">CC BY-SA 3.0</a>.</p>
  <p><b>Landscapes in America and France</b><br><a href="https://www.usgs.gov/programs/national-geospatial-program/historical-topographic-maps-preserving-past" target="_blank" rel="noopener">US Geological Survey</a>, public domain. US Coast Survey 1859 and Montresor’s plan of New York from the <a href="https://www.loc.gov/maps/" target="_blank" rel="noopener">Library of Congress, Geography and Map Division</a>. French sheets: <a href="https://geoservices.ign.fr/" target="_blank" rel="noopener">IGN</a>, Licence Ouverte 2.0. Cassini’s map: Archives nationales and IGN. Satellite pictures contain modified Copernicus Sentinel data 2023–2025. <a href="https://github.com/h3pdesign/Orbiseum/blob/main/docs/regional-maps.md#landscapes-in-america-and-france" target="_blank" rel="noopener">Sources of each sheet</a></p>
  <p><b>Landscapes in Egypt and Germany, Humboldt’s places and excavations</b><br>Survey of Egypt, from the <a href="https://www.loc.gov/maps/" target="_blank" rel="noopener">Library of Congress, Geography and Map Division</a>. <a href="https://gdi.berlin.de/" target="_blank" rel="noopener">Geoportal Berlin</a>, dl-de/zero-2-0. South of Leipzig: <a href="https://www.landesvermessung.sachsen.de/" target="_blank" rel="noopener">GeoSN</a>, dl-de/by-2-0. Humboldt’s drawings: Biblioteka Jagiellońska. Maps from old books: <a href="https://archive.org/" target="_blank" rel="noopener">Internet Archive</a>. <a href="https://github.com/h3pdesign/Orbiseum/blob/main/docs/regional-maps.md#landscapes-in-egypt-and-germany-humboldts-places-and-excavations" target="_blank" rel="noopener">Sources of each sheet</a></p>
  <p>Bryrup uses <a href="https://commons.wikimedia.org/wiki/File:Skanderborg_Amt.jpg" target="_blank">Skanderborg Amt</a>. Additional Danish sheets from the <a href="https://maps.lib.utexas.edu/maps/ams/northern_europe/" target="_blank">US Army Map Service</a> were printed in 1958 and 1962. Rügen uses the 1829 Hagenow and c. 1900 Müller sheets. Inset drawings over water are separate maps.</p>`)
}
$('help').onclick=()=>modal('Guide to the maps',`<p><b>Explore</b><br>Scroll to zoom. Hold Shift and scroll to rotate the 3D terrain or globe. Drag to move the map. Right-drag or choose Orbit to turn and tilt it. On a trackpad, swipe sideways to turn or pinch to zoom. Safari also supports twisting to rotate. On touchscreens, pinch or turn with two fingers. The compass faces north when clicked. Use 2D for a flat overhead view.</p>
<p><b>Compare maps</b><br>Choose a landscape at the top of the panel, then tap a year below it. The last picture in the row is today. Choose Inspect current map to see the sheet on its own. Scroll or pinch to zoom, drag to move and double-click or double-tap to toggle detail. Areas outside a partial sheet show the terrain. Use 1× for natural elevation.</p>
<p><b>Archaeology</b><br>Turn on the layer and use Site legend on the map to select categories. Choose None first to isolate a category. Click Archaeology in Layers to search and filter by period.</p>
<p><b>Compare with today</b><br>Choose Compare and drag the line between an old map and today, or between two old maps. Through the years plays the sheets from the oldest to today. Or switch on Modern map and adjust its opacity. Open Archaeology to search, filter and download the database. Numbered circles group sites near each other on screen. Select a record to centre it.</p>
<p><b>Measure and mark</b><br>Select two points for horizontal distance. Click A or B to clear. Select Pin and click the terrain to add a marker. Click its name to edit or delete it. Press Escape to return to navigation.</p>
<p><b>Import and export</b><br>Load terrain first, then a map or model. The model settings control scale, orientation and placement. Export before reloading or replacing the region. All files are local to this session.</p>${app?'':`<p><b>Mac and Apple TV beta</b><br><a href="https://testflight.apple.com/join/uv3X4rk4" target="_blank" rel="noopener">Join on TestFlight</a></p>`}`)
$('expand').onclick=async()=>{
  if(document.fullscreenElement) return document.exitFullscreen()
  try { await document.documentElement.requestFullscreen() }
  catch { panel(document.querySelector('main').classList.contains('collapsed')) }
}
window.onkeydown=e=>{
  if(atlas?.visible)return
  if(!dialog.open && e.key==='Escape'){
    mapTimes?.stop()
    view.tool('pan')
  }
}
mapsReady=true
if(native||section==='maps')startMaps()

addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.shiftKey&&e.code==='KeyL'){
    e.preventDefault()
    import('./library.js').then(m=>m.openLibrary(null,here()))
  }
})
