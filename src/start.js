import {shortTours,welcome} from './welcome.js'
import {showcase} from './startShowcase.js'
import {storeControls} from './appSettings.js'
import {createElement,ArrowRight,ChevronLeft,Search} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {lookCards} from './looks.js'
import {musicButton} from './musicSwitch.js'
import {battles,yearText} from './battles/index.js'
import './battles/tones.js'
import {regions,studyRegions} from './regions.js'
import german from './research.de.json'
import {areaGroups} from './maps.js'
import {app,touchApp} from './app.js'
import {donations} from './donations.js'
import {links} from './links.js'
import {paintersAtWork,picture,turn} from './paintersAtWork.js'
import {faceOf,journeyGroups} from './startJourneys.js'
import {cards,shows,stage,stages} from './startStage.js'
import {startCities} from './startCities.js'
import {startNews} from './startNews.js'
import {pages as walkPages,walks} from './walks/index.js'
import {mixCastles} from './startCastles.js'
import {startRegister} from './startRegister.js'
import {startComputers} from './startComputers.js'
import {exhibits} from './exhibits.js'
import {benches} from './workshop/list.js'
import {museums,nextMuseum} from './museums.js'
import {mapFigure,mapModel} from './startMap.js'
import {stories} from './stories/index.js'
import {lessons} from './lessons/index.js'
import {castles3d,kindOfCastle} from './castles/index.js'
import {startOrders} from './startOrders.js'
import {startBusts,startHistorians} from './startHistorians.js'
import {startRaids} from './startRaids.js'
import {startWars} from './startWars.js'
import {startPeriods} from './startPeriods.js'
import {startScience} from './startScience.js'
import {startFlights} from './startFlights.js'
import {linerPicture,startLiners} from './startLiners.js'
import {startAviation} from './startAviation.js'
import {startFiring} from './startFiring.js'
import {startSeaBattles} from './startSeaBattles.js'
import {startShipDetails} from './startShipDetails.js'
import {ring} from './raidsScale.js'
import {startSearch} from './startSearch.js'
import {startFace,startLarge,startLineages} from './startLineages.js'
import {startToday} from './startToday.js'
import {startQuiz} from './startQuiz.js'
import {startDaily} from './startDaily.js'
import {openingScene} from './startScene.js'
import {tiles,ways} from './startRooms.js'
import {fleetsPreview} from './fleetsPreview.js'
import {seaWars} from './voyages.js'
import './fleetsPreview.css'
import {engines as machines} from './engines/list.js'
import {runEngines} from './startEngines.js'
import './start.css'
import {fetch,locate} from './files.js'
import {subtitle} from './name.js'

const t=(en,de)=>language==='de'?de:en
const number=n=>n.toLocaleString(language==='de'?'de':'en')
const bce=y=>(y<=-10000?number(-y):-y)+t(' BCE',' v. Chr.')
/** Years of a theme, such as "221 BCE – 220" or "1839 to today". */
export const spanText=([from,to])=>{
  const first=from<0?bce(from):String(from)
  if(to>=2020)return first+t(' to today',' bis heute')
  return from<0&&to<0?-from+'–'+bce(to):from<0?first+' – '+to:from===to?first:from+'–'+to
}
const inGerman=years=>language==='de'?years.replace('BCE','v. Chr.').replace('c. ','ca. '):years
const atlasSheets=[['spruner500','c. 500','Spruner'],['janvier1762','1762','Janvier'],['europe1812','1812','Andriveau-Goujon'],['sduk1844','1844','SDUK'],['rand1912','1912','Rand McNally']]
// The small and the large picture of a theme, made by scripts/start-previews.mjs.
const pictures=(folder,id,about)=>[`./start/${folder}/${id}-s.avif`,shows(`./start/${folder}/${id}.avif`,{about})]
const battleTabs=()=>startPeriods.map(({name,tone,first,fits})=>({name:t(...name),tone,first,rows:battles.filter(fits).sort((a,b)=>a.year-b.year)})).filter(tab=>tab.rows.length)
// What the random discovery may show at once, by kind. Of the battles since 1914 only those that have a picture on this page anyway.
const discoveries=()=>[
  battles.filter(b=>b.year<1914||startSeaBattles.includes(b.id)).map(b=>({kind:['Battle','Schlacht'],name:b.name,years:()=>yearText(b.year,language==='de'),to:'#'+b.id,image:`./battles/${b.id}-thumb.webp`})),
  castles3d.map(c=>({kind:kindOfCastle(c),name:c.name,years:()=>spanText(c.years),to:c.link,image:c.picture})),
  startCities.map(([to,image,years,name])=>({kind:['City in 3D','Stadt in 3D'],name,years:()=>spanText(years),to,image:`./start/${image}.webp`})),
  machines.map(({id,year,picture,kind})=>({kind:['Machine at work','Maschine in Bewegung'],name:kind,years:()=>year,to:links.history+'?specials='+id,image:picture})),
  startShipDetails.map(([id,name,year])=>({kind:['Ship in detail','Schiff im Detail'],name:[name,name],years:()=>year,to:links.ships+'?special='+id,image:`./ships/${id}/cover.webp`})),
  startFlights.map(([id,year,...name])=>({kind:['Zeppelin flight','Zeppelinfahrt'],name,years:()=>year,to:links.zeppelins+'?flight='+id,image:`./start/flyovers/${id}.webp`})),
  startScience.map(([key,image,years,...name])=>({kind:['Science','Wissenschaft'],name,years:()=>t(...years),to:links.science+'?entry='+encodeURIComponent(key),image:`./science/${image}.webp`})),
  journeyGroups.flatMap(g=>g.rows).map(([id,years,en,de=en])=>({kind:['Journey','Reise'],name:[en,de],years:()=>inGerman(years),to:links.expeditions+'?route='+id}))
]
// Everything the app offers. Each entry opens its view directly. A section with tabs has a row of its own. Each tab is
// {name,tone,rows} with rows of [name, years, address, small picture, what the large one shows], where tone colours it. The tab marked first is open at the start.
// more holds links beside the title. The others are small cards of equal height with at most four links, [name, address],
// and one short sentence. Cards of the same row stand side by side, at most four. What a museum holds has its place in src/museums.js.
// Their covers in public/start measure 1000 x 500 pixels.
const sections=()=>[
  {id:'history',name:t('History of the World','Weltgeschichte'),
    text:t('Battles, politics, nature, inventions, people and culture on a globe with a timeline.','Schlachten, Politik, Natur, Erfindungen, Menschen und Kultur auf einem Globus mit Zeitleiste.'),
    more:areaGroups[0].areas.map(({id,name})=>[t(...name),'?area='+id]),
    tabs:[
      ...areaGroups.slice(1).map(({name,tone,areas,spans,maps})=>({name:t(...name),tone,rows:areas.map(({id,name},i)=>[t(...name),spans[i]?spanText(spans[i]):'','?area='+id,...pictures('themes',maps[i],'theme/'+id)])})),
      {name:t('Europe on old maps','Europa auf alten Karten'),tone:'#5d6470',rows:atlasSheets.map(([chart,year,author])=>[t('Europe ','Europa ')+inGerman(year),author,'?area=U&chart='+chart,...pictures('themes',chart)])}
    ]},
  {id:'expeditions',name:'Discovering the World',
    text:t('Voyages by sea, river, land, ice and air. Follow a journey stop by stop or compare several.','Reisen über See, Flüsse, Land, Eis und durch die Luft. Folgen Sie einer Reise von Station zu Station oder vergleichen Sie mehrere.'),
    more:[[t('All expeditions','Alle Expeditionen'),'?list']],
    tabs:journeyGroups.map(({name,tone,first,rows})=>({name:t(...name),tone,first,rows:rows.map(([id,years,en,de=en])=>[t(en,de),inGerman(years),'?route='+id,faceOf(id),shows(`./start/journeys/${id}.avif`,{about:'journey/'+id})])}))},
  {id:'battles',name:t('Battles','Schlachten'),
    text:t(`${battles.length} battles as table models, each animated phase by phase on old plans, real terrain and the open sea.`,`${battles.length} Schlachten als Tischmodelle, jede Phase für Phase animiert auf alten Plänen, in echtem Gelände und auf offener See.`),
    more:[[t('Museum of battles','Museum der Schlachten'),links.battlefields],[t('All battles','Alle Schlachten'),'']],tabs:battleTabs()},
  {id:'genealogy',name:t('Rulers and family trees','Herrscher und Stammbäume'),
    text:t('Who ruled Europe from 324 to today, with parents, marriages and children.','Wer Europa von 324 bis heute regierte, mit Eltern, Ehen und Kindern.'),
    rows:[['england','England'],['france','France','Frankreich'],['empire','Empire and Germany','Reich und Deutschland'],['russia','Russia','Russland']].map(([id,en,de=en])=>[t(en,de),'?throne='+id])},
  {id:'enlightenment',name:t('The Enlightenment','Die Aufklärung'),
    text:t('Kant, Lessing, Voltaire and 76 others: where they lived, met and quarrelled.','Kant, Lessing, Voltaire und 76 andere: wo sie lebten, sich trafen und stritten.'),
    rows:[[t('Museum: eleven halls and 48 journeys','Museum: elf Säle und 48 Reisen'),links.aufklaerung],...[['1740-1758','Voltaire and the king','Voltaire und der König'],['1751-1772','Encyclopédie and salons','Encyclopédie und Salons'],['1770-1783','Reform and revolt','Reform und Aufstand'],['1784-1804','What is Enlightenment?','Was ist Aufklärung?']].map(([years,en,de])=>[t(en,de),links.enlightenment+'&years='+years])]},
  {id:'music',name:t('Music','Musik'),
    text:t('Composers and musicians with portraits, main works and music to hear.','Komponisten und Musiker mit Bildnissen, Hauptwerken und Hörproben.'),
    rows:[[t('All musicians','Alle Musiker'),''],['Johann Sebastian Bach','?person=bach'],['Wolfgang Amadeus Mozart','?person=mozart'],['Ludwig van Beethoven','?person=beethoven']]},
  {id:'weimar',name:t('Goethe, Schiller and their circle','Goethe, Schiller und ihr Kreis'),
    text:t('Who met whom, where and when: poets, thinkers and scholars, with their stories.','Wer wen wo und wann traf: Dichter, Denker und Gelehrte, mit ihren Geschichten.'),
    rows:[[t('Schiller’s room in the museum','Schillers Zimmer im Museum'),links.aufklaerung+'?schiller'],[t('The circle year by year','Der Kreis, Jahr für Jahr'),links.aufklaerung+'?circle'],...[['1775-1788','The court of the Muses','Der Musenhof'],['1789-1795','Goethe finds Schiller','Goethe findet Schiller'],['1796-1805','Romantics in Jena','Romantiker in Jena'],['1816-1832','Visitors for old Goethe','Besuch beim alten Goethe']].map(([years,en,de])=>[t(en,de),links.weimar+'&years='+years])]},
  {id:'research',name:t('Social Spaces and Structures','Soziale Räume und Strukturen'),kicker:t('Research · PhD project','Forschung · Promotionsprojekt'),
    lead:t('How did social hierarchy become established in the Neolithic?','Wie etablierte sich soziale Hierarchie in der Jungsteinzeit?'),
    text:t('The dissertation follows social differences between 4000 and 1701 BCE. Dated sites and test questions examine it with open data.','Die Dissertation verfolgt soziale Unterschiede zwischen 4000 und 1701 v. Chr. Datierte Fundorte und Prüffragen untersuchen sie mit offenen Daten.'),
    rows:[[t('Questions and findings','Fragen und Befunde'),links.questions],[t('Map of dated sites','Karte datierter Fundorte'),''],[t('Heat map of all known sites in Denmark','Dichtekarte aller bekannten Fundstellen in Dänemark'),links.heritage],
      ...['SJA','WES'].filter(id=>studyRegions[id]).map(id=>[t(studyRegions[id],german[studyRegions[id]]||studyRegions[id]),'?region='+id])]}
]
// The flights in the row on the Moon: picture public/start/NAME, flight, and what it shows. Below, those with a photograph.
const flights=[['moon','apollo11','Apollo 11',['on the way to the Moon','unterwegs zum Mond']],['moon-drive','apollo17','Apollo 17',['with the rover on the Moon','mit dem Mondauto unterwegs']],
  ['moon-artemis','artemis2','Artemis II',['around the Moon in 2026','2026 um den Mond']],['moon-mercury','friendship7','Friendship 7',['the first American in orbit','der erste Amerikaner in der Umlaufbahn']],['moon-launch','apollo11','Apollo 11',['lift-off on 16 July 1969','Start am 16. Juli 1969']]]
const missions=[['apollo11','Apollo 11',1969],['artemis2','Artemis II',2026],['apollo17','Apollo 17',1972],['apollo8','Apollo 8',1968],['apollo13','Apollo 13',1970],['apollo12','Apollo 12',1969],['apollo14','Apollo 14',1971],['apollo15','Apollo 15',1971],['apollo16','Apollo 16',1972],
  ['explorer1','Explorer 1',1958],['freedom7','Freedom 7',1961],['friendship7','Friendship 7',1962],['surveyor1','Surveyor 1',1966],['blueghost','Blue Ghost 1',2025]]
// Numbers of the models, counted by scripts/counts.mjs when the page is built. registered is the whole register in full hundreds.
const counted=__COUNTS__

// The yellow button, in the header and larger at the foot of the page.
function coffeeLink(){
  const [name,icon,href]=donations[0],a=document.createElement('a'),span=document.createElement('span')
  a.className='coffee'
  a.href=href
  a.target='_blank'
  a.rel='noopener'
  a.title=name
  a.setAttribute('aria-label',name)
  span.textContent=name
  a.append(createElement(icon),span)
  return a
}

export function createStart(go){
  const el=document.createElement('dialog')
  el.id='start'
  const signaturePicture='<img src="./start/h3p.webp" alt="" width="264" height="264">'
  el.innerHTML=`<header><a class="by" href="#start?author">${signaturePicture}by h3p</a><div class="spacer"></div></header><div class="page">
    <div class="home">
      <div class="first"><section class="scene"><div class="film"></div>
        <div class="wrap"><div class="intro"><h1></h1>
          <form role="search">${createElement(Search).outerHTML}<input type="search" name="q" autocomplete="off" required><button></button></form>
          ${links.guide?`<a class="newHere" href="${links.guide}"></a>`:''}</div>
          <div class="here"><a class="place"></a><button type="button" class="pause"></button></div></div></section>
        <nav class="ways"></nav></div>
      <section class="wrap daily"></section>
      <div class="wrap journeyShelf"></div>
      <div class="sums"><div class="wrap"><dl></dl></div></div>
      <div class="foot"><div class="wrap end">
        ${donations.length||touchApp?'<section class="support"></section>':''}
        <section class="author"></section>
        <ul class="more"></ul></div>
        <details class="wrap looks"><summary></summary></details>
        <footer class="wrap"></footer></div></div>
    ${[...ways.map(w=>w.id),'news'].map(id=>`<div class="room" data-room="${id}" hidden></div>`).join('')}</div>`
  document.body.append(el)
  musicButton(el.querySelector('header'))
  languageButton(el.querySelector('header'))
  if(!app||touchApp)el.querySelector('header').append(storeControls())
  if(donations.length)el.querySelector('header').append(coffeeLink())
  lookCards(el.querySelector('.looks'))
  const q=s=>el.querySelector(s),input=q('input')
  // The page shown, '' for the start page itself. Each way in is drawn when it is opened for the first time.
  let room=''
  const shown=new Set(),part=id=>q(id?`[data-room=${id}]`:'.home')
  const year=y=>number(Math.abs(y)).replace(/[.,]/g,'')+(y<0?t(' BCE',' v. Chr.'):t(' CE',' n. Chr.'))
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  // Chosen once, so that they stay when the language changes or the page is drawn again.
  const shownCastles=mixCastles(castles3d)
  // One museum opens the section with a large picture, another one on each visit.
  let opener=nextMuseum()
  // Below it the others fill every row: four and three abreast, or three and two on a tablet. In twelfths of the width.
  const rest=museums.length-1,share=(k,many)=>12/(k>rest-(many-1)*((many-rest%many)%many)?many-1:many)
  let painters,today,quiz,tellModels
  const featured=document.createElement('div')
  featured.className='featured'
  let archive,flight=0,draw
  // The open tab of each section, which stays when the language changes.
  const opened={}
  // On phones the bars of tabs scroll sideways. The open tab stays in view.
  const reveal=tab=>{
    const bar=tab.parentElement
    bar.scrollLeft=tab.offsetLeft-bar.offsetLeft-(bar.clientWidth-tab.offsetWidth)/2
  }
  // The picture of the Moon says which flight it shows and starts it.
  function signFlight(){
    const [,id,name,text]=flights[flight],cover=q('.moon .cover')
    cover.href=links.moon+'?mission='+id+'&fly'
    cover.querySelector('span').innerHTML=`<strong>${name}</strong> ${t(...text)}`
  }
  const setStages=stages(q('.page'))
  const houseList=()=>[opener,...museums.filter(m=>m!==opener)].map(({id,to,image,cover=image,name,text,more},k)=>{
    const img=`<img src="${locate('./'+cover)}" width="1600" height="1000" alt="" loading="lazy" decoding="async">`
    return `<li style="--wide:${share(k,4)};--narrow:${share(k,3)}"><a class="house" href="${to}">${id==='maps'?mapFigure(img):img}<strong>${t(...name)}</strong><span>${t(...text)}</span></a>
        <nav aria-label="${t(...name)}">${more.map(([name,to])=>`<a href="${to}">${t(...name)}</a>`).join('')}</nav></li>`}).join('')
  const refreshWelcome=welcome(el),refreshMap=mapModel(el),refreshScene=openingScene(el,q('.scene')),refreshDaily=startDaily(q('.daily'))
  function tellSums(){
    q('.sums dl').innerHTML=[
      ...archive?[[number(archive.count),t('events and journeys','Ereignisse und Reisen')],[archive.pages.map(p=>p.map(year)).reduce((a,b)=>[a[0],b[1]]).join(' – '),t('on one timeline','auf einer Zeitleiste')]]:[],
      [battles.length,t('animated battles','animierte Schlachten')],[number(counted.registered),t('ships, vehicles and armies','Schiffe, Fahrzeuge und Armeen')],
      [museums.length,t('museums','Museen')],[castles3d.length,t('castles and palaces in 3D','Burgen und Schlösser in 3D')],
      [number(counted.plans),t('plans of cities and buildings','Pläne von Städten und Bauten')],[number(counted.relatives),t('people in family trees','Menschen in Stammbäumen')]
    ].map(([value,name])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')
  }
  function render(){
    refreshWelcome()
    refreshScene()
    refreshDaily()
    el.setAttribute('aria-label',t('Start page','Startseite'))
    q('h1').textContent=t(...subtitle)
    q('.scene').setAttribute('aria-label',t('Scene of the day','Szene des Tages'))
    if(links.guide)q('.newHere').textContent=t('New here? Three questions to begin','Zum ersten Mal hier? Drei Fragen zum Anfang')
    q('.ways').setAttribute('aria-label',t('Ways in','Eingänge'))
    q('.ways').innerHTML=ways.map(({id,name,note,image})=>`<a href="${links.start}?${id}"><span class="pic" data-way="${id}"><img src="${locate('./'+image)}" alt="" decoding="async"></span><span class="words"><strong>${t(...name)}</strong><small>${t(...note)}</small></span></a>`).join('')
    tellSums()
    input.placeholder=t('Event, person or place','Ereignis, Person oder Ort')
    input.setAttribute('aria-label',t('Search the history of the world','Weltgeschichte durchsuchen'))
    q('form button').textContent=t('Search','Suchen')
    const all=sections(),address=(id,to)=>to.startsWith('#')?to:links[id]+to
    const title=({id,name,to=links[id]})=>`<h2><a href="${to}">${name.replace(/\S+$/,word=>`<span>${word}${createElement(ArrowRight).outerHTML}</span>`)}</a></h2>`
    const cover=id=>`<a class="cover" href="${links[id]}" tabindex="-1" aria-hidden="true">${picture(id)}</a>`
    const themed=(id,rows)=>cards(rows.map(([name,years,to,...pictures])=>[address(id,to),name,years,...pictures]))
    const tables=(id,rows)=>rows.map(b=>`<li><a href="#${b.id}"${shows(`./battles/tables/large/${b.id}.webp`,{text:t(...b.outcome)})}><img src="${locate(`./battles/tables/${b.id}.webp`)}" alt="" loading="lazy"><strong>${t(...b.name)}</strong> <small>${yearText(b.year,language==='de')}</small></a></li>`).join('')
    const wide=section=>{
      const {id,name,text,more,tabs}=section,battle=id==='battles',open=Math.min(opened[id]??=Math.max(0,tabs.findIndex(tab=>tab.first)),tabs.length-1)
      return `<section class="wide ${id}${battle?' cities3d row':''}" data-stage="${id}">
        <div class="head"><div>${title(section)}<p>${text}</p></div><nav aria-label="${name}">${more.map(([text,to])=>`<a href="${address(id,to)}">${text}</a>`).join('')}</nav></div>
        ${stage(battle?'tables':'')}
        <div class="groupTabs" role="tablist" aria-label="${name}" data-section="${id}">${tabs.map(({name,tone,rows},i)=>`<button type="button" role="tab" id="${id}Tab${i}" aria-controls="${id}Group${i}" aria-selected="${i===open}" tabindex="${i===open?0:-1}" style="--tone:${tone}">${name}<span>${rows.length}</span></button>`).join('')}</div>
        ${tabs.map(({tone,rows},i)=>`<div role="tabpanel" id="${id}Group${i}" aria-labelledby="${id}Tab${i}"${i===open?'':' hidden'}><ul class="${battle?rows.length<6?'few':'':'shelf rows'+(rows.length<6?1:rows.length<11?2:3)}" style="--tone:${tone}">${(battle?tables:themed)(id,rows)}</ul></div>`).join('')}</section>`
    }
    const card=section=>{
      const {id,kicker,lead,text,rows}=section
      return `<section class="${id}">${cover(id)}
        <div class="about">${kicker?`<div class="kicker">${kicker}</div>`:''}${title(section)}${lead?`<p class="question">${lead}</p>`:''}<p>${text}</p>
        <ul>${rows.map(([text,to])=>`<li><a href="${address(id,to)}">${text}</a></li>`).join('')}</ul></div></section>`
    }
    const moon=`<section class="feature moon"><a class="cover" href="${links.moon}">${picture(flights[flight][0])}<span></span></a>
      <div class="about">${title({name:t('Fly to the Moon','Zum Mond fliegen'),to:links.moon})}
        <p>${t('The places where people and machines landed on the Moon, and the flights there in 3D. With the first satellites and the Mercury programme.','Die Orte, an denen Menschen und Maschinen auf dem Mond landeten, und die Flüge dorthin in 3D. Mit den ersten Satelliten und dem Mercury-Programm.')}</p>
        <a class="all" href="${links.moon}">${t('Open the Moon','Den Mond öffnen')}</a><nav aria-label="${t('More on the Moon','Mehr zum Mond')}"><a href="${links.moon}?view=journey">${t('All journeys','Alle Reisen')}</a><a href="${links.moon}?view=earth&list=early">${t('First satellites and Mercury','Erste Satelliten und Mercury')}</a></nav></div>
      <ul aria-label="${t('Flights','Flüge')}">${missions.map(([id,name,year])=>`<li><a href="${links.moon}?mission=${id}"><img src="${locate(`./moon/photos/${id}.webp`)}" alt="" loading="lazy"><strong>${name}</strong><small>${year}</small></a></li>`).join('')}</ul></section>`
    const flyovers=`<section class="feature zeppelins"><a class="cover" href="${links.zeppelins}">${picture('zeppelins')}<span>${t('The Graf Zeppelin over the Dead Sea, 1929','Der Graf Zeppelin über dem Toten Meer, 1929')}</span></a>
      <div class="about">${title({name:t('Zeppelin flyovers','Zeppelinflüge'),to:links.zeppelins})}
        <p>${t(`Fly along on ${startFlights.length} great journeys over mountains, seas and cities, by day and night. With ${counted.airships} airships as models to turn and to look into and the lives of the people behind them.`,`Fliegen Sie mit auf ${startFlights.length} großen Fahrten über Berge, Meere und Städte, bei Tag und Nacht. Mit ${counted.airships} Luftschiffen als Modelle zum Drehen und Hineinschauen und dem Leben der Menschen dahinter.`)}</p>
        <a class="all" href="${links.zeppelins}">${t('All flights','Alle Fahrten')}</a><nav aria-label="${t('More on the Zeppelins','Mehr zu den Zeppelinen')}"><a href="${links.zeppelins}?list=ships">${t('Airships','Luftschiffe')}</a><a href="${links.zeppelins}?list=people">${t('People','Menschen')}</a><a href="${links.history}?area=ž">${t('Map and events','Karte und Ereignisse')}</a></nav></div>
      <ul aria-label="${t('Flights','Fahrten')}">${startFlights.map(([id,year,...name])=>`<li><a href="${links.zeppelins}?flight=${id}"><img src="./start/flyovers/${id}.webp" alt="" loading="lazy"><strong>${t(...name)}</strong><small>${year}</small></a></li>`).join('')}</ul></section>`
    const fleet=links.ships+'?type=liner'
    const liners=`<section class="feature liners"><a class="cover" href="${fleet}">${picture('liners')}<span>${t('To one scale, from 1838 to 2004','In einem Maßstab, von 1838 bis 2004')}</span></a>
      <div class="about">${title({name:t('Famous ocean liners','Berühmte Ozeanliner'),to:links.liners})}
        <p>${t(`From the first steamers of 1838 to the Queen Mary 2: their lines, ports and wrecks on the map, and ${counted.liners} ships as models to turn.`,`Von den ersten Dampfern von 1838 bis zur Queen Mary 2: ihre Linien, Häfen und Wracks auf der Karte und ${counted.liners} Schiffe als Modelle zum Drehen.`)}</p>
        <a class="all" href="${links.liners}">${t('Open the map','Karte öffnen')}</a><nav aria-label="${t('More on the liners','Mehr zu den Linern')}"><a href="${fleet}">${t('All models','Alle Modelle')}</a>${[['1912 Sinking of the Titanic','Titanic'],['1915 Sinking of the Lusitania','Lusitania'],['1956 The Andrea Doria and the Stockholm collide','Andrea Doria']].map(([event,name])=>`<a href="${links.history}?event=${encodeURIComponent(event)}">${name}</a>`).join('')}</nav></div>
      <ul aria-label="${t('Liners','Liner')}">${startLiners.map(([id,name,year])=>`<li><a href="${links.ships}?ship=${id}"><img src="./${linerPicture(id)}" alt="" loading="lazy"><strong>${name}</strong><small>${year}</small></a></li>`).join('')}</ul></section>`
    const plane=id=>links.aviation+'&aviation='+id
    const aviation=`<section class="feature aviation"><a class="cover" href="${plane('aircraft')}">${picture('aviation')}<span>${t('To one scale, from Lilienthal’s glider to the clippers','In einem Maßstab, von Lilienthals Gleiter bis zu den Clippern')}</span></a>
      <div class="about">${title({name:t('Early aviation','Frühe Luftfahrt'),to:links.aviation})}
        <p>${t('From the first gliding flights to armchairs over the ocean in 1939: 36 aircraft as models to turn, pioneers such as Lindbergh and Amelia Earhart, 35 makers and airlines, and their flights on the map.','Von den ersten Gleitflügen bis zum Lehnsessel über dem Ozean 1939: 36 Flugzeuge als Modelle zum Drehen, Pioniere wie Lindbergh und Amelia Earhart, 35 Hersteller und Fluglinien und ihre Flüge auf der Karte.')}</p>
        <a class="all" href="${links.aviation}">${t('Open the map','Karte öffnen')}</a><nav aria-label="${t('More on early aviation','Mehr zur frühen Luftfahrt')}"><a href="${plane('aircraft')}">${t('All aircraft','Alle Flugzeuge')}</a><a href="${plane('pioneers')}">${t('Pioneers','Pioniere')}</a><a href="${plane('lindbergh')}">Lindbergh</a><a href="${plane('airlines')}">${t('Airlines','Fluglinien')}</a><a href="${plane('makers')}">${t('Makers','Hersteller')}</a><a href="${links.history}?event=${encodeURIComponent('1914 The first airline with aeroplanes')}">${t('The first airline','Die erste Fluglinie')}</a></nav></div>
      <ul aria-label="${t('Aircraft','Flugzeuge')}">${startAviation.map(([id,en,de,year])=>`<li><a href="${plane(id)}"><img src="./aviation/planes/${id}.webp" alt="" loading="lazy"><strong>${t(en,de)}</strong><small>${year}</small></a></li>`).join('')}</ul></section>`
    const gun=id=>links.ships+'?ship='+id
    const firing=`<section class="feature firing"><a class="cover" href="${gun(startFiring[0][0])}"><img src="./start/firing/cover.webp" alt="" loading="lazy"><span>${t('A broadside of the Victory','Eine Breitseite der Victory')}</span></a>
      <div class="about">${title({name:t('Fire the guns','Feuer frei'),to:gun(startFiring[0][0])})}
        <p>${t('Turn a model and press Fire: a broadside rolls from bow to stern, turrets swing round, barrels run back and rockets leave their rails, with flash, smoke and thunder.','Drehen Sie ein Modell und drücken Sie auf Feuern: Eine Breitseite rollt vom Bug zum Heck, Türme schwenken, Rohre laufen zurück und Raketen verlassen ihre Schienen, mit Blitz, Rauch und Donner.')}</p>
        <a class="all" href="${gun(startFiring[0][0])}">${t('Fire a broadside','Eine Breitseite feuern')}</a><nav aria-label="${t('More guns','Mehr Geschütze')}">${[['?type=cannon','All cannons','Alle Kanonen'],['?type=tank','All tanks','Alle Panzer']].map(([to,en,de])=>`<a href="${links.ships}${to}">${t(en,de)}</a>`).join('')}<a href="${links.compare}">${t('Compare sizes','Größen vergleichen')}</a></nav></div>
      <ul aria-label="${t('Models that fire','Modelle, die feuern')}">${startFiring.map(([id,name,when])=>`<li><a href="${gun(id)}"><img src="./start/firing/${id}.webp" alt="" loading="lazy"><strong>${t(name[0],name[1]||name[0])}</strong><small>${when}</small></a></li>`).join('')}</ul></section>`
    const seaBattles=`<section class="feature seaBattles"><a class="cover" href="#bismarck-3d"><img src="./start/seabattles.webp" alt="" loading="lazy"><span>${t('The Bismarck fires at the Hood, 24 May 1941','Die Bismarck feuert auf die Hood, 24. Mai 1941')}</span></a>
      <div class="about">${title({name:t('Sea battles in 3D','Seeschlachten in 3D'),to:'#bismarck-3d'})}
        <p>${t('The hunt for the Bismarck, from the Denmark Strait and the Swordfish in the gale to the last battle. Sail along in the greatest battles at sea since Salamis, with the thunder of the guns.','Die Jagd auf die Bismarck, von der Dänemarkstraße über die Swordfish im Sturm bis zum letzten Gefecht. Fahren Sie mit in den größten Seeschlachten seit Salamis, mit dem Donner der Geschütze.')}</p>
        <a class="all" href="#bismarck-3d">${t('Follow the hunt in 3D','Die Jagd in 3D verfolgen')}</a><nav aria-label="${t('More sea battles','Mehr Seeschlachten')}"><a href="${links.battles}">${t('All battles','Alle Schlachten')}</a><a href="${links.navies}">${t('The navies compared','Die Flotten im Vergleich')}</a></nav></div>
      <ul aria-label="${t('Sea battles','Seeschlachten')}">${startSeaBattles.map(id=>battles.find(b=>b.id===id)).map(b=>`<li><a href="#${b.id}-3d"><img src="${locate(`./battles/${b.id}-thumb.webp`)}" alt="" loading="lazy"><strong>${t(...b.name)}</strong><small>${yearText(b.year,language==='de')}</small></a></li>`).join('')}</ul></section>`
    const onDeck=`<section class="feature aboard"><a class="cover" href="${links.aboard}"><img src="./start/aboard/cover.webp" alt="" loading="lazy"><span>${t('On the forecastle of the Bismarck, in front of turret Anton','Auf der Back der Bismarck, vor Turm Anton')}</span></a>
      <div class="about">${title({name:t('Aboard the Bismarck','An Bord der Bismarck'),to:links.aboard})}
        <p>${t('Walk the battleship at sea, from the anchors to the foretop 39 m above the keel. At dawn, by moonlight or in a storm, with a guided tour of 14 stops or wherever you like.','Gehen Sie auf See über das Schlachtschiff, von den Ankern bis zum Vormars 39 m über dem Kiel. Im Morgenlicht, bei Mondschein oder im Sturm, mit einem Rundgang zu 14 Orten oder wohin Sie möchten.')}</p>
        <a class="all" href="${links.aboard}?tour">${t('Start the tour','Rundgang beginnen')}</a></div>
      <ul aria-label="${t('Places aboard','Orte an Bord')}">${[['catapult','Catapult and aircraft','Katapult und Flugzeuge'],['bridge','The open bridge','Die offene Brücke'],['foretop','The foretop','Der Vormars'],['bow','At the bow','Am Bug']].map(([id,en,de])=>`<li><a href="${links.aboard}?stop=${id}"><img src="./start/aboard/${id}.webp" alt="" loading="lazy"><strong>${t(en,de)}</strong></a></li>`).join('')}</ul></section>`
    const drawn=id=>links.ships+'?special='+id
    const shipDetails=`<section class="feature shipDetails"><a class="cover" href="${drawn('arizona')}"><img src="./ships/arizona/feature.webp" alt="" loading="lazy"><span>${t('USS Arizona, half a year before Pearl Harbor, measured on her own plans','USS Arizona, ein halbes Jahr vor Pearl Harbor, gemessen an ihren eigenen Plänen')}</span></a>
      <div class="about">${title({name:t('Famous ships in full detail','Berühmte Schiffe in allen Einzelheiten'),to:links.ships})}
        <p>${t(`${startShipDetails.length} ships cut open, from the Vasa to the Yorktown: rigging, every deck, cabins and guns, redrawn from original plans. Tap a part to learn what it was for and how sure it is.`,`${startShipDetails.length} Schiffe aufgeschnitten, von der Vasa bis zur Yorktown: Takelage, jedes Deck, Kammern und Geschütze, neu gezeichnet nach Originalplänen. Tippen Sie auf ein Teil und erfahren Sie, wozu es diente und wie sicher es belegt ist.`)}</p>
        <a class="all" href="${drawn('arizona')}">${t('Open the Arizona','Die Arizona öffnen')}</a></div>
      <ul aria-label="${t('Ships','Schiffe')}">${startShipDetails.map(([id,name,year])=>`<li><a href="${drawn(id)}"><img src="./ships/${id}/cover.webp" alt="" loading="lazy"><strong>${name}</strong><small>${year}</small></a></li>`).join('')}</ul></section>`
    const order=id=>links.orders+'&orders='+id
    const monks=`<section class="wide monks" data-stage="orders"><div class="head"><div>${title({name:t('Monks, nuns and knights','Mönche, Nonnen und Ritter'),to:order('cards')})}
        <p>${t('99 Christian orders with their habits, rules and ways of life, each in its own colour and with its houses on the map.','99 christliche Orden mit Ordenskleid, Regel und Lebensweise, jeder in eigener Farbe und mit seinen Häusern auf der Karte.')}</p></div>
        <nav aria-label="${t('Orders','Orden')}">${[['tree','Family tree','Stammbaum'],['ways','Differences','Unterschiede']].map(([id,en,de])=>`<a href="${order(id)}">${t(en,de)}</a>`).join('')}<a href="${links.orders}">${t('On the map','Auf der Karte')}</a></nav></div>
      ${stage('figures')}
      <ol>${startOrders.map(([id,year,en,de])=>`<li><a href="${order(id)}"${shows(`./start/orders/${id}.svg`,{about:'order/'+id})}><img src="./start/orders/${id}.svg" alt="" loading="lazy"><strong>${t(en,de)}</strong><small>${year<500?t('c. ','um '):''}${year}</small></a></li>`).join('')}</ol></section>`
    const cities3d=`<section class="wide" data-stage="cities"><div class="head"><div>${title({name:t('Cities in 3D','Städte in 3D'),to:links.cities})}
        <p>${t('Fly over great cities as they once stood, down to the single house, and watch them grow through the years.','Fliegen Sie über große Städte, wie sie einst standen, bis hinab zum einzelnen Haus, und sehen Sie zu, wie sie über die Jahre wachsen.')}</p></div>
        <nav aria-label="${t('More on the cities','Mehr zu den Städten')}"><a href="${links.cities}">${t('Museum of cities in 3D','Museum der Städte in 3D')}</a></nav></div>
      ${stage()}
      <ul class="shelf rows1 few">${cards(startCities.map(([to,image,years,name,text])=>[to,t(...name),spanText(years),`./start/${image}.webp`,shows(`./start/${image}-large.avif`,{text:t(...text)})]))}</ul></section>`
    const day=new Intl.DateTimeFormat(language==='de'?'de':'en-GB',{day:'numeric',month:'long',timeZone:'UTC'})
    const news=`<section class="wide cities3d news"><ol>${startNews.map(([date,to,image,name,text])=>`<li><a href="${to}"><img src="${locate('./'+image)}" alt="" loading="lazy"><strong>${t(...name)}</strong><small><time datetime="${date}">${day.format(new Date(date))}</time></small><span>${t(...text)}</span></a></li>`).join('')}</ol></section>`
    const walkCards=[...walks.map(w=>({...w,href:links.walks+'?place='+w.id,picture:`walks/${w.id}.webp`,large:`walks/${w.id}-large.avif`})),...walkPages]
    const walking=`<section class="wide walking" data-stage="walks"><div class="head"><div>${title({name:t('Walking tours in 3D','Rundgänge in 3D'),to:links.walks})}
        <p>${t('Step inside at eye level. Look around, go where you like, or follow the guided tour from stop to stop.','Treten Sie ein und sehen Sie alles auf Augenhöhe. Sehen Sie sich um, gehen Sie, wohin Sie möchten, oder folgen Sie der Führung von Station zu Station.')}</p></div></div>
      ${stage()}
      <ul class="shelf rows1 few roomy">${cards(walkCards.map(({href,picture,large=picture,name,when,text})=>[href,t(...name),t(...when),'./'+picture,shows(locate('./'+large),{text:t(...text)})]))}</ul></section>`
    const told=`<section class="wide" data-stage="stories" data-first><div class="head"><div>${title({name:t('Guided stories','Geführte Geschichten'),to:links.story+'?id='+stories[0].id})}
        <p>${t('Sit back and be led through maps, battles, ships and cities. Stop wherever you like, look around and go on.','Lehnen Sie sich zurück und lassen Sie sich durch Karten, Schlachten, Schiffe und Städte führen. Halten Sie an, wo Sie möchten, sehen Sie sich um und gehen Sie weiter.')}</p></div></div>
      ${stage()}
      <ul class="shelf rows1 few roomy">${cards(stories.map(({id,image,large=image,minutes,steps,name,text})=>[`${links.story}?id=${id}`,t(...name),t(`${minutes} minutes · ${steps} steps`,`${minutes} Minuten · ${steps} Schritte`),`./${image}`,shows('./'+large,{text:t(...text)})]))}</ul></section>`
    const taught=`<section class="wide" data-stage="lessons"><div class="head"><div>${title({name:t('Lessons for schools','Unterricht für Schulen'),to:links.lessons})}
        <p>${t('Ready lessons from the Nile to the Berlin Wall, each with a plan, places to look at and a sheet with tasks to print.','Fertige Stunden vom Nil bis zur Berliner Mauer, jede mit Ablauf, Stationen und einem Arbeitsblatt zum Drucken.')}</p></div></div>
      ${stage()}
      <ul class="shelf rows1 few roomy">${cards(lessons.map(({id,image,years,name,ask})=>[`${links.lessons}?id=${id}`,t(...name),spanText(years),`./${image}`,shows('./'+image,{text:t(...ask)})]))}</ul></section>`
    const houses=`<section class="museums"><div class="head"><h2>${t('The museums','Die Museen')}</h2>
        <p>${t('Walk through them, from hall to hall.','Gehen Sie hindurch, von Saal zu Saal.')}</p></div>
      <ul>${houseList()}</ul></section>`
    const gallery=(to='')=>links.ships+'?view=gallery'+to
    const models=`<section class="wide cities3d row gallery"><div class="head"><div>${title({name:t('Gallery of ships and vehicles','Galerie der Schiffe und Fahrzeuge'),to:gallery()})}
        <p>${t(`All models at a glance, to search, sort and filter: thousands of ships, ${counted.planes} aircraft, ${counted.cars} cars, ${counted.trains} trains and ${counted.tanks} tanks.`,`Alle Modelle auf einen Blick, zum Suchen, Sortieren und Filtern: Tausende Schiffe, ${counted.planes} Flugzeuge, ${counted.cars} Autos, ${counted.trains} Züge und ${counted.tanks} Panzer.`)}</p></div>
        <nav aria-label="${t('Parts of the gallery','Teile der Galerie')}">${[['&part=ships','Ships','Schiffe'],['&part=planes','Aircraft','Flugzeuge'],['&part=airships','Airships','Luftschiffe'],['&part=cars','Cars','Autos'],['&part=trains','Trains','Züge'],['&type=tank','Tanks','Panzer'],['&type=cannon','Cannons','Kanonen'],['&part=units','Soldiers','Soldaten']].map(([to,en,de])=>`<a href="${gallery(to)}">${t(en,de)}</a>`).join('')}</nav></div>
      <div class="featured"></div>
      <ol>${startRegister.map(([id,image,name,years])=>`<li><a href="${links.ships}?ship=${id}"><img class="model" src="./${image}.webp" alt="" loading="lazy"><strong>${t(name[0],name[1]||name[0])}</strong><small>${years[1]?spanText(years):years[0]<0?year(years[0]):years[0]}</small></a></li>`).join('')}</ol></section>`
    const [face,...row]=shownCastles,hall=id=>`${links.castles}?hall=${id}`
    // So near that the small models show, on a phone too.
    const castleMap=links.history+'?area=ã&years=1000-1900&at=9,49,12'
    const castles=`<section class="feature castles3d"><a class="cover" href="${face.link}"><img src="${face.picture}" alt="" loading="lazy"><span><strong>${t(...face.name)}</strong> ${t(...face.place)}, ${spanText(face.years)}</span></a>
      <div class="about">${title({name:t('Museum of castles and palaces','Museum der Burgen und Schlösser'),to:links.castles})}
        <p>${t(`${castles3d.length} castles and palaces rebuilt in 3D from surveys and plans, each a model on its table in the museum. Learn what gatehouse, moat and shield wall were for, and cut some of them open.`,`${castles3d.length} Burgen und Schlösser, in 3D nachgebaut nach Vermessungen und Plänen, jede ein Modell auf dem Tisch im Museum. Erfahren Sie, wozu Torhaus, Graben und Schildmauer dienten, und schneiden Sie einige auf.`)}</p>
        <a class="all" href="${links.castles}">${t('Enter the museum','Das Museum betreten')}</a><nav aria-label="${t('More on castles','Mehr zu Burgen')}"><a href="${hall('parts')}">${t('Parts of a castle','Teile einer Burg')}</a><a href="${hall('rhine')}">${t('On the Rhine','Am Rhein')}</a><a href="${hall('loire')}">${t('Châteaux of France','Schlösser Frankreichs')}</a></nav></div>
      <a class="map" href="${castleMap}"><img src="./start/themes/castles.avif" alt="" loading="lazy"><span><strong>${t('The map of castles','Die Karte der Burgen')}</strong> ${t(`${counted.castles} castles and palaces from the Atlantic to the Holy Land, many as small models`,`${counted.castles} Burgen und Schlösser vom Atlantik bis ins Heilige Land, viele als kleine Modelle`)}</span></a>
      <ul aria-label="${t('Castles','Burgen')}">${row.map(c=>`<li><a href="${c.link}"><img src="${c.picture}" alt="" loading="lazy"><strong>${t(...c.name)}</strong><small>${spanText(c.years)}</small></a></li>`).join('')}</ul></section>`
    const fleets=`<section class="feature fleets"><div class="sailing"></div>
      <div class="about">${title({name:t('Fleets in motion','Flotten in Bewegung'),to:links.fleets})}
        <p>${t('The great squadrons of the Seven Years’ War, at anchor or at sea, day by day, with the names and guns of their ships. Play the war, or choose another voyage.','Die großen Geschwader des Siebenjährigen Krieges, vor Anker oder auf See, Tag für Tag, mit Namen und Kanonen ihrer Schiffe. Spielen Sie den Krieg ab, oder wählen Sie eine andere Fahrt.')}</p></div>
      <div class="about"><a class="all" href="${links.fleets}">${t('Open the map of ships','Karte der Schiffe öffnen')}</a><nav aria-label="${t('Wars and voyages','Kriege und Fahrten')}">${seaWars.slice(1).map(({id,name})=>`<a href="${links.fleets}?war=${id}">${t(...name)}</a>`).join('')}</nav></div></section>`
    const invention=event=>links.history+'?inventions='+encodeURIComponent(event)
    const engine=id=>links.history+'?specials='+id
    const engines=`<section class="wide cities3d row engines"><div class="head"><div>${title({name:t('Machines at work','Maschinen in Bewegung'),to:engine('running')})}
        <p>${t('Engines, tools and works that changed the world, cut open and running. Play with each, or take a tour.','Motoren, Werkzeuge und Technik, die die Welt veränderten, aufgeschnitten und in Bewegung. Zum Ausprobieren oder mit Rundgang.')}</p></div></div>
      <ol>${machines.map(({id,year,picture,kind})=>`<li><a href="${engine(id)}"><img src="${picture}" alt="" loading="lazy" data-engine="${id}"><strong>${t(...kind)}</strong><small>${year}</small></a></li>`).join('')}</ol></section>`
    const computers=`<section class="wide cities3d row"><div class="head"><div>${title({name:t('Early computers','Frühe Computer'),to:invention(startComputers[0][0])})}
        <p>${t('From the calculating machine of Pascal to the Apple I, each a model to turn, with what it could do and what followed.','Von der Rechenmaschine Pascals bis zum Apple I, alle als Modelle zum Drehen, mit dem, was sie konnten und was daraus wurde.')}</p></div>
        <nav aria-label="${t('Try them','Zum Ausprobieren')}"><a href="${links.science}?lab=enigma">${t('Encipher with the Enigma','Mit der Enigma verschlüsseln')}</a><a href="${links.science}?lab=pascaline">${t('Calculate with the Pascaline','Mit der Pascaline rechnen')}</a></nav></div>
      <ol>${startComputers.map(([event,en,de=en])=>`<li><a href="${invention(event)}"><img class="model" src="${exhibits[event].picture}" alt="" loading="lazy"><strong>${t(en,de)}</strong><small>${event.slice(0,4)}</small></a></li>`).join('')}</ol></section>`
    const openLab=`<section class="wide cities3d row"><div class="head"><div>${title({name:t('Open lab','Offenes Labor'),to:links.science+'?bench=light'})}
        <p>${t('Build your own experiments and measure them, or start from a famous one.','Bauen und messen Sie eigene Experimente, oder beginnen Sie mit einem berühmten.')}</p></div>
        <nav aria-label="${t('More experiments','Mehr Experimente')}"><a href="${links.science}?field=atoms">${t('Experiments with atoms','Experimente mit Atomen')}</a></nav></div>
      <ol>${benches.map(({id,name,text})=>`<li><a href="${links.science}?bench=${id}"><img src="./science/labs/bench-${id}.webp" alt="" loading="lazy"><strong>${t(...name)}</strong><span>${t(...text)}</span></a></li>`).join('')}</ol></section>`
    const historian=id=>links.historians+'&historians='+id
    const historians=`<section class="wide monks historians" data-stage="historians"><div class="head"><div>${title({name:t('Greek and Roman historians','Griechische und römische Historiker'),to:links.rulers+'?wing=historians'})}
        <p>${t('49 writers from Hecataeus to Procopius: their lives and works, the journeys they made, and what they say about the events on the map.','49 Autoren von Hekataios bis Prokop: ihr Leben und ihre Werke, ihre Reisen und was sie über die Ereignisse auf der Karte sagen.')}</p></div>
        <nav aria-label="${t('Historians','Historiker')}">${[['journeys','Journeys','Reisen'],['references','Passages','Textstellen'],['time','Timeline','Zeitleiste']].map(([id,en,de])=>`<a href="${historian(id)}">${t(en,de)}</a>`).join('')}<a href="${links.historians}">${t('On the map','Auf der Karte')}</a></nav></div>
      ${stage('figures')}
      <ol>${startHistorians.map(([id,en,de,years,jahre])=>{
        const bust=startBusts.includes(id),file=bust?`./lineages/cut/historians/${id}.webp`:`./art/people/${id}.webp`
        return `<li><a href="${historian(id)}"${shows(file,{about:'historian/'+id})}><img${bust?' class="cutOut"':''} src="${locate(file)}" alt="" loading="lazy"><strong>${t(en,de)}</strong><small>${t(years,jahre)}</small></a></li>`
      }).join('')}</ol></section>`
    const warCard=([to,image,years,...name])=>`<li><a href="${to}"><img src="${locate(image)}" alt="" loading="lazy"><strong>${t(...name)}</strong><small>${years}</small></a></li>`
    const worldwars=`<section class="feature worldwars"><a class="cover" href="${links.worldwars}">${picture('worldwars')}<span>${t('Europe in September 1916 and November 1942','Europa im September 1916 und im November 1942')}</span></a>
      <div class="about">${title({name:t('Museum of the World Wars','Museum der Weltkriege'),to:links.worldwars})}
        <p>${t('Halls from the road to war to the memorials: photographs, how the fronts moved, the bombing war, the crimes, resistance and the dead.','Säle vom Weg in den Krieg bis zu den Denkmälern: Fotografien, die Verschiebung der Fronten, der Bombenkrieg, die Verbrechen, Widerstand und die Toten.')}</p>
        <a class="all" href="${links.worldwars}">${t('Enter the museum','Museum betreten')}</a><nav aria-label="${t('More on the World Wars','Mehr zu den Weltkriegen')}"><a href="${links.worldwars}?war=1">${t('First World War','Erster Weltkrieg')}</a><a href="${links.worldwars}?war=2">${t('Second World War','Zweiter Weltkrieg')}</a><a href="${links.worldwars}?hall=bombing">${t('Bombing war','Bombenkrieg')}</a></nav></div>
      <ul aria-label="${t('Themes','Themen')}">${startWars.map(warCard).join('')}</ul></section>`
    const civilisations=`<section class="feature civilisations"><a class="cover" href="${links.civilisations}">${picture('civilisations')}<span>${t('The ways of writing, from its first homes','Die Wege der Schrift von ihren ersten Orten aus')}</span></a>
      <div class="about">${title({name:t('Civilisations and their technology','Kulturen und ihre Technik'),to:links.civilisations})}
        <p>${t('Who could write, sail or cast iron, and since when? 21 civilisations side by side: what arose on the spot and what came from elsewhere.','Wer konnte schreiben, segeln oder Eisen gießen, und seit wann? 21 Kulturen nebeneinander: was vor Ort entstand und was von anderswo kam.')}</p>
        <a class="all" href="${links.civilisations}">${t('Open the comparison','Vergleich öffnen')}</a><nav aria-label="${t('Technologies','Technologien')}">${[['writing','Writing','Schrift'],['numbers','Numbers','Zahlen'],['wheel','Wheel','Rad'],['iron','Iron','Eisen'],['paper','Paper','Papier']].map(([id,en,de])=>`<a href="${links.civilisations}?tech=${id}">${t(en,de)}</a>`).join('')}</nav></div></section>`
    const raid=id=>links.raids+'&raids='+encodeURIComponent(id)
    const raids=`<section class="feature raids"><a class="cover" href="${links.raids}">${picture('raids')}<span>${t('Share of the dwellings destroyed in each city by 1945','Anteil der zerstörten Wohnungen je Stadt bis 1945')}</span></a>
      <div class="about">${title({name:t('Germany’s cities in the bombing war','Deutschlands Städte im Bombenkrieg'),to:links.raids})}
        <p>${t('The great raids of 1940 to 1945 on the map, and how much of each city lay in ruins at the end.','Die großen Angriffe von 1940 bis 1945 auf der Karte, und wie viel von jeder Stadt am Ende in Trümmern lag.')}</p>
        <a class="all" href="${links.raids}">${t('Open the map','Karte öffnen')}</a><nav aria-label="${t('More on the bombing war','Mehr zum Bombenkrieg')}"><a href="${raid('cities')}">${t('All cities','Alle Städte')}</a><a href="${raid('months')}">${t('Month by month','Monat für Monat')}</a><a href="${raid('raids')}">${t('Great raids','Große Angriffe')}</a><a href="${raid('aircraft')}">${t('Aircraft in 3D','Flugzeuge in 3D')}</a></nav></div>
      <ul aria-label="${t('Cities','Städte')}">${startRaids.map(([en,de,share,exact])=>`<li><a href="${raid(de)}">${ring(share,exact)}<strong>${t(en,de)}</strong></a></li>`).join('')}</ul></section>`
    const ruled=startLineages.map(lineage=>{
      const {area,name,text,views,people}=lineage
      const to=id=>`${links.history}?area=${area}&lineage=${id}`
      const face=key=>{const [file,cut]=startFace(lineage,key);return `<img${cut?' class="cutOut"':''} src="./lineages/${file}.webp" alt="" loading="lazy">`}
      return `<section class="wide monks rulers" data-stage="${lineage.file}"><div class="head"><div>${title({name:t(...name),to:links.rulers+(area==='R'?'':'?wing=shoguns')})}
        <p>${t(...text)}</p></div>
        <nav aria-label="${t(...name)}">${views.map(([id,en,de])=>`<a href="${to(id)}">${t(en,de)}</a>`).join('')}<a href="${links.history}?area=${area}">${t('On the map','Auf der Karte')}</a></nav></div>
      ${stage('figures')}
      <ol>${people.map(([key,en,de,when,wann])=>`<li><a href="${to(key)}"${shows(startLarge(lineage,key),{about:lineage.file+'/'+key})}>${face(key)}<strong>${t(en,de||en)}</strong><small>${t(when,wann||when)}</small></a></li>`).join('')}</ol></section>`
    })
    // Sections of one subject share a place, each under a tab of its own: [name, colour, section]. Pictures behind a closed tab are not loaded.
    const tabbed=(id,name,all)=>{
      const open=Math.min(opened[id]??=0,all.length-1)
      return `<div class="bundle"><div class="groupTabs" role="tablist" aria-label="${name}" data-section="${id}">${all.map(([name,tone],i)=>`<button type="button" role="tab" id="${id}Tab${i}" aria-controls="${id}Group${i}" aria-selected="${i===open}" tabindex="${i===open?0:-1}" style="--tone:${tone}">${name}</button>`).join('')}</div>
        ${all.map(([,,section],i)=>`<div role="tabpanel" id="${id}Group${i}" aria-labelledby="${id}Tab${i}"${i===open?'':' hidden'}>${section}</div>`).join('')}</div>`
    }
    const [world,journeys,fought]=all.filter(s=>s.tabs).map(wide)
    const side=(...ids)=>{const some=ids.map(id=>all.find(s=>s.id===id));return `<div class="cards${some.length<3?' flat':''}">${some.map(card).join('')}</div>`}
    const tile=([name,note,to,image])=>`<li><a href="${to}"><span class="pic"><img src="${locate('./'+image)}" alt="" loading="lazy" decoding="async"></span><strong>${t(...name)}</strong><small>${t(...note)}</small></a></li>`
    const groups=id=>tiles[id].map(({name,large,tiles})=>`<section class="group"><h2>${t(...name)}</h2><ul class="tiles${large?' large':''}">${tiles.map(tile).join('')}</ul></section>`).join('')
    const heading=(en,de)=>`<h2 class="closer">${t(en,de)}</h2>`,closer=heading('A closer look','Genauer hinsehen')
    const inside={
      explore:()=>groups('explore')+closer+world+journeys+fought+fleets+side('genealogy','research')
        +tabbed('travel',t('Flights, civilisations and the bombing war','Flüge, Kulturen und Bombenkrieg'),[[t('To the Moon','Zum Mond'),'#2c5f8a',moon],['Zeppelin'+t('s','e'),'#64509c',flyovers],[t('Civilisations','Kulturen'),'#116654',civilisations],[t('Bombing war','Bombenkrieg'),'#5d6470',raids]]),
      museums:()=>houses+'<section class="studio"></section>'+heading('Art, music and poets','Kunst, Musik und Dichter')+side('music','weimar','enlightenment')
        +heading('Models to turn','Modelle zum Drehen')+models
        +tabbed('models',t('Famous ships and aircraft','Berühmte Schiffe und Flugzeuge'),[
          [t('Ships in detail','Schiffe im Detail'),'#1a6c80',shipDetails],[t('Fire the guns','Feuer frei'),'#a3402f',firing],
          [t('Ocean liners','Ozeanliner'),'#2a6099',liners],[t('Early aviation','Frühe Luftfahrt'),'#8f5b10',aviation]])
        +heading('Try it yourself','Zum Ausprobieren')
        +tabbed('sights',t('Machines and experiments','Maschinen und Experimente'),[[t('Machines at work','Maschinen in Bewegung'),'#1a6c80',engines],[t('Open lab','Offenes Labor'),'#64509c',openLab],[t('Early computers','Frühe Computer'),'#8f5b10',computers]])
        +heading('People and wars','Menschen und Kriege')
        +tabbed('people',t('Rulers, writers and wars','Herrscher, Autoren und Kriege'),[
          [t('Emperors of Rome','Kaiser Roms'),'#9a3f78',ruled[0]],[t('Shōguns','Shōgune'),'#a3402f',ruled[1]],[t('Historians','Historiker'),'#8f5b10',historians],[t('Orders','Orden'),'#2a6099',monks],[t('World Wars','Weltkriege'),'#5d6470',worldwars]]),
      places:()=>groups('places')+closer+walking+cities3d+castles
        +tabbed('wars',t('At sea','Auf See'),[[t('Aboard the Bismarck','An Bord der Bismarck'),'#2c5f8a',onDeck],[t('Sea battles in 3D','Seeschlachten in 3D'),'#1a6c80',seaBattles]]),
      stories:()=>told+groups('stories')+closer+`<section class="dayQuiz"></section><section class="today"></section>`+taught
        +`<section class="group"><h2>${t('Short tours','Kurze Rundgänge')}</h2><div class="journeys"></div></section>`,
      news:()=>news
    }
    // What lives on when a page is drawn again takes its place in it.
    const put=(of,className,make)=>{of.querySelector('.'+className).replaceWith(make.el);make.render()}
    const after={
      explore(of){of.querySelector('.sailing').replaceWith(fleetsPreview(t,()=>language));signFlight()},
      museums(of){
        put(of,'studio',painters??=paintersAtWork())
        of.querySelector('.featured').replaceWith(featured)
        tellModels??=showcase(el,featured)
        tellModels()
        runEngines(of.querySelector('.engines'))
        refreshMap()
      },
      stories(of){
        put(of,'dayQuiz',quiz??=startQuiz())
        put(of,'today',today??=startToday(discoveries()))
        shortTours(of.querySelector('.journeys'))
      }
    }
    const heads=[...ways,{id:'news',name:['What’s new','Neu auf Orbiseum'],text:['The newest parts of Orbiseum, the latest first.','Die neuesten Teile von Orbiseum, das Neueste zuerst.'],image:startNews[0][2]}]
    draw=id=>{
      const of=part(id),{name,text,image}=heads.find(w=>w.id===id)
      of.innerHTML=`<section class="roomHead"><span class="pic" data-way="${id}"><img src="${locate('./'+image)}" alt=""></span><div class="wrap"><a class="up" href="${links.start}">${createElement(ChevronLeft).outerHTML}Start</a><h1 tabindex="-1">${t(...name)}</h1><p>${t(...text)}</p></div></section>
        <div class="wrap sectionCards">${inside[id]()}<nav class="others" aria-label="${t('Other ways in','Weitere Eingänge')}">${ways.filter(w=>w.id!==id).map(w=>`<a href="${links.start}?${w.id}">${t(...w.name)}</a>`).join('')}</nav></div>`
      after[id]?.(of)
      setStages()
      shown.add(id)
    }
    shown.forEach(id=>draw(id))
    el.querySelectorAll('.groupTabs [aria-selected=true]').forEach(reveal)
    if(donations.length)q('.support').innerHTML=`<div><h2>${t('Support Orbiseum','Orbiseum unterstützen')}</h2>
      <p>${t('The website is free and has no ads. If you enjoy it, you can help pay for further work on it.','Die Website ist kostenlos und werbefrei. Wenn sie Ihnen gefällt, können Sie die weitere Arbeit daran unterstützen.')}</p></div>
      <div class="gifts">${coffeeLink().outerHTML}<ul>${donations.slice(1).map(([name,icon,href])=>`<li><a href="${href}" target="_blank" rel="noopener">${createElement(icon).outerHTML}${name}</a></li>`).join('')}</ul></div>`
    // The Mac app has its Pro screen in the app menu.
    if(touchApp){
      q('.support').innerHTML=`<div><h2>Orbiseum Pro</h2>
        <p>${t('Battles and cities in 3D, the development of cities, import and export. Everything else is free.','Schlachten und Städte in 3D, die Entwicklung der Städte, Import und Export. Alles andere ist kostenlos.')}</p></div>
        <button class="primary">${t('About Pro','Über Pro')}</button>`
      q('.support button').onclick=()=>touchApp.postMessage({pro:'show'})
    }
    q('.more').innerHTML=[...app?[]:[[links.request,t('Request an exhibit','Exponat wünschen')],[links.report,t('Report an error','Fehler melden')]],
      [links.passport,t('My passport','Mein Pass')],[links.start+'?library',t('My collections','Meine Sammlungen')],[links.newspaper,t('Museum newspaper','Museumszeitung')]].map(([to,name])=>`<li><a href="${to}">${name}</a></li>`).join('')
    q('.looks summary').textContent=t('Colour themes','Farbthemen')
    q('.author').innerHTML=`${signaturePicture}<div><h2>${t('About','Über mich')}</h2>
      <p>${t('I am Hilthart Pedersen, h3p for short: data analyst, photographer and app developer in Germany, with a love of archaeology, history and technology. In a book, two events are two entries in a list. On one map, in one year, they become one moment. That is what I am after with Orbiseum.','Ich bin Hilthart Pedersen, kurz h3p: Datenanalyst, Fotograf und App-Entwickler in Deutschland, mit einer Leidenschaft für Archäologie, Geschichte und Technik. Im Buch sind zwei Ereignisse zwei Einträge in einer Liste. Auf einer Karte, im selben Jahr, werden sie zu einem Augenblick. Darum geht es mir bei Orbiseum.')}</p>
      ${app?'':`<ul>${[['about.me','https://about.me/hilthartpedersen'],['h3p.me','https://h3p.me'],[t('My other apps','Meine anderen Apps'),'https://apps-h3p.com'],['GitHub','https://github.com/h3pdesign']].map(([name,href])=>`<li><a href="${href}" target="_blank" rel="noopener">${name}</a></li>`).join('')}</ul>`}</div>`
    // The apps leave out the beta link, because Apple allows no betas in the App Store.
    q('footer').innerHTML=`<p><strong>© 2026 Hilthart Pedersen</strong> · ${t('Site design, texts and code. Maps, data and pictures from others keep the rights and licences of their','Gestaltung, Texte und Code. Für Karten, Daten und Bilder Dritter gelten die Rechte und Lizenzen ihrer')} <a href="https://github.com/h3pdesign/Orbiseum#sources-and-licences" target="_blank" rel="noopener">${t('sources','Quellen')}</a>.<br>${t('Created with the help of Claude Code (Claude Opus 5.6). Checked against the named sources as far as possible; provided as is, errors may remain.','Erstellt mit Hilfe von Claude Code (Claude Opus 5.6). So weit wie möglich anhand der genannten Quellen geprüft; ohne Gewähr, Fehler sind möglich.')}</p>
      <span>${t('Behind the figures: Europe in 1812, Andriveau-Goujon, David Rumsey Map Collection. Headers of the colour themes, cut or recoloured: star chart by La Hire and de Fer 1705, portolan chart, chart of the Chinese coast 1787, Hokusai, The Great Wave (Library of Congress); amphora by Exekias (photograph: Sailko, CC BY-SA 3.0). Research: Stonehenge, c. 1890–1900, Library of Congress. Genealogy: portraits in the public domain. Art: Raphael, The School of Athens. Painters at work: portraits and studio pictures of their time, changed, credits in each story; photographs for Watteau (Museo Santa Caterina, Treviso) and Constable (Stephencdickson) CC BY-SA 4.0. Historians: portraits, credits on each page. Science: rafflesia (Maizal Chaniago) CC BY-SA 4.0, Antikythera mechanism (Marsyas) CC BY 2.5, water lily (Bilby) CC BY 3.0, black hole (Event Horizon Telescope) CC BY 4.0, Crab Nebula (NASA, ESA), more credits with each entry. Music: portraits of Vivaldi, Bach, Mozart and Beethoven. Inventions: Galerie des Machines, Paris 1889 (CC BY 2.0). All Wikimedia Commons. Sounds: USC Optical Sound Effects Library, National Park Service, United States Navy Band, Work With Sounds (CC BY 4.0), Gravity Sound (CC BY 4.0), PDSounds and others, shortened and changed. The Moon: NASA, LROC','Hinter den Zahlen: Europa 1812, Andriveau-Goujon, David Rumsey Map Collection. Titelbilder der Farbthemen, zugeschnitten oder umgefärbt: Sternkarte von La Hire und de Fer 1705, Portolankarte, Karte der chinesischen Küste 1787, Hokusai, Die große Welle (Library of Congress); Amphora des Exekias (Foto: Sailko, CC BY-SA 3.0). Forschung: Stonehenge, um 1890–1900, Library of Congress. Genealogie: gemeinfreie Bildnisse. Kunst: Raffael, Die Schule von Athen. Maler bei der Arbeit: historische Bildnisse und Atelierbilder, verändert, Nachweise in jeder Geschichte; Aufnahmen zu Watteau (Museo Santa Caterina, Treviso) und Constable (Stephencdickson) CC BY-SA 4.0. Historiker: Bildnisse, Nachweise auf jeder Seite. Wissenschaft: Rafflesie (Maizal Chaniago) CC BY-SA 4.0, Mechanismus von Antikythera (Marsyas) CC BY 2.5, Seerose (Bilby) CC BY 3.0, Schwarzes Loch (Event Horizon Telescope) CC BY 4.0, Krebsnebel (NASA, ESA), weitere Nachweise bei jedem Eintrag. Musik: Bildnisse von Vivaldi, Bach, Mozart und Beethoven. Erfindungen: Galerie des Machines, Paris 1889 (CC BY 2.0). Alle Wikimedia Commons. Geräusche: USC Optical Sound Effects Library, National Park Service, United States Navy Band, Work With Sounds (CC BY 4.0), Gravity Sound (CC BY 4.0), PDSounds und andere, gekürzt und verändert. Der Mond: NASA, LROC')}</span>
      ${app?'':`<a href="https://testflight.apple.com/join/uv3X4rk4" target="_blank" rel="noopener">${t('Mac and Apple TV beta','Beta für Mac und Apple TV')}</a>`}
      <a href="https://orbiseum.com/privacy.html" target="_blank" rel="noopener">${t('Privacy','Datenschutz')}</a>`
  }
  onLanguage(render)
  fetch('./history/manifest.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{archive=data;tellSums()}).catch(()=>{})
  const resting=()=>!el.open||document.hidden||still.matches
  setInterval(async()=>{
    const next=(flight+1)%flights.length
    if(!resting()&&q('.moon .cover')?.offsetParent&&await turn(q('.moon .cover'),flights[next][0],false,1800)){flight=next;signFlight()}
  },6500)
  function choose(tab){
    const bar=tab.parentElement
    opened[bar.dataset.section]=[...bar.children].indexOf(tab)
    for(const button of bar.children){
      button.setAttribute('aria-selected',String(button===tab))
      button.tabIndex=button===tab?0:-1
      document.getElementById(button.getAttribute('aria-controls')).hidden=button!==tab
    }
    reveal(tab)
    setStages()
  }
  el.addEventListener('click',e=>{
    const tab=e.target.closest('[role=tab]')
    if(tab)choose(tab)
  })
  el.addEventListener('keydown',e=>{
    const tab=e.target.closest('[role=tab]')
    if(!tab)return
    const all=[...tab.parentElement.children],at=all.indexOf(tab),to={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:all.length-1}[e.key]
    if(to===undefined)return
    e.preventDefault()
    const next=all.at(to%all.length)
    choose(next)
    next.focus()
  })
  // Called while the page is still hidden, and not on the way back to it, so that nothing changes before the person's eyes.
  el.visit=()=>{
    refreshWelcome()
    const key='maphistory.museum'
    let last=opener.id
    try{last=localStorage.getItem(key)||last}catch{}
    opener=nextMuseum(last)
    try{localStorage.setItem(key,opener.id)}catch{}
    const list=q('.museums ul')
    if(!list)return
    list.innerHTML=houseList()
    list.scrollLeft=0
    refreshMap()
  }
  // The picture of a way in grows into the head of its page, and back again.
  const grow=way=>{
    for(const pic of el.querySelectorAll('[data-way]'))pic.style.viewTransitionName=''
    part(room).querySelector(`[data-way=${way}]`)?.style.setProperty('view-transition-name','way')
  }
  /** The page behind a link such as #start?museums, '' without one. */
  el.roomOf=asked=>[...ways.map(w=>w.id),'news'].find(id=>asked.has(id))||''
  Object.defineProperty(el,'room',{get:()=>room})
  /** Shows the start page itself or the page of a way in. soft: with a transition, when the start page is on the screen already. */
  el.enter=async(to,soft)=>{
    if(to===room)return
    const way=to||room,change=()=>{
      const from=room
      if(to&&!shown.has(to))draw(to)
      part(room).hidden=true
      room=to
      part(room).hidden=false
      q('.page').scrollTop=0
      if(!soft)return
      // The keyboard goes on from the new page, or from the way in that was taken.
      const next=to?part(to).querySelector('h1'):q(`.ways [href$="?${from}"]`)||q('.daily h2 a')
      next?.focus({preventScroll:true})
      if(!to)q('.page').scrollTop=0
    }
    if(!soft||!document.startViewTransition||still.matches)return change()
    grow(way)
    const turn=document.startViewTransition(()=>{change();grow(way)})
    for(const end of [turn.ready,turn.finished])end.catch(()=>{})
    await turn.updateCallbackDone
  }
  // onScreen: whether the start page was open before, see src/main.js.
  el.place=()=>{
    const was=room
    return ()=>el.enter(was,el.onScreen)
  }
  startSearch(q('form'),go)
  // There is nothing behind the start page to return to, but the pages of the ways in lead back to it.
  el.addEventListener('cancel',e=>{if(!room)e.preventDefault()})
  return el
}
