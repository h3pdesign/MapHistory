import {createElement,ArrowRight,Coffee,HandHeart,Heart,Search,Wallet} from 'lucide'
import {language,onLanguage,languageButton,t as label} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {battles} from './battles/index.js'
import './battles/tones.js'
import {regions,studyRegions} from './regions.js'
import german from './research.de.json'
import {areaGroups} from './maps.js'
import {app,macApp,touchApp} from './app.js'
import {links,sectionOf} from './links.js'
import './start.css'
import {fetch} from './files.js'

const t=(en,de)=>language==='de'?de:en
const number=n=>n.toLocaleString(language==='de'?'de':'en')
// Everything the app offers. Each entry opens its view directly.
const sections=()=>[
  {id:'history',name:t('History of the World','Weltgeschichte'),
    text:t('Battles, politics, nature, inventions, people and culture on a globe with a timeline.','Schlachten, Politik, Natur, Erfindungen, Menschen und Kultur auf einem Globus mit Zeitleiste.'),
    groups:[
      ...areaGroups.map(({name,areas})=>[t(...name),areas.map(({id,name})=>[t(...name),'?area='+id])]),
      [t('Old maps of Europe','Alte Europakarten'),[['spruner500','c. 500','ca. 500'],['janvier1762','1762'],['europe1812','1812'],['sduk1844','1844'],['rand1912','1912']].map(([chart,en,de=en])=>[t(en,de),'?area=U&chart='+chart])]
    ]},
  {id:'expeditions',name:'Discovering the World',
    text:t('Voyages by sea, river, land and ice. Follow a journey stop by stop or compare several.','Reisen über See, Flüsse, Land und Eis. Folgen Sie einer Reise von Station zu Station oder vergleichen Sie mehrere.'),
    groups:[[t('Journeys','Reisen'),[[t('Cook and Forster','Cook und Forster'),''],[t('Viking voyages','Fahrten der Wikinger'),'?list&q=viking'],[t('Search all expeditions','Alle Expeditionen durchsuchen'),'?list']]],
      [t('By type','Nach Art'),[['sea','Sea','Seefahrt'],['river','River','Fluss'],['land','Land','Landweg'],['polar','Polar','Polarreise'],['air','Air','Luftfahrt']].map(([mode,en,de])=>[t(en,de),'?list='+mode])]]},
  {id:'battles',name:t('Battles','Schlachten'),
    text:t('The Thirty Years’ War, the Napoleonic Wars, the American Civil War, 1870 and Jutland on old plans and real terrain, animated phase by phase.','Dreißigjähriger Krieg, Napoleonische Kriege, Amerikanischer Bürgerkrieg, 1870 und Skagerrak auf alten Plänen und echtem Gelände, Phase für Phase animiert.'),
    groups:[['',battles.map(b=>[`<b>${b.year}</b> `+b.name[language==='de'?1:0],'#'+b.id])]]},
  {id:'maps',name:t('Regional maps in 3D','Regionale Karten in 3D'),
    text:t('Old map sheets on terrain, archaeological sites, measuring, import and export.','Alte Kartenblätter auf Gelände, archäologische Fundorte, Messen, Import und Export.'),
    groups:[['',regions.map(r=>[label(r.name),'?region='+r.id])]]},
  {id:'research',name:t('Social Spaces and Structures','Soziale Räume und Strukturen'),kicker:t('Research · PhD project','Forschung · Promotionsprojekt'),
    lead:t('How did social hierarchy become established in the Neolithic?','Wie etablierte sich soziale Hierarchie in der Jungsteinzeit?'),
    text:t('The dissertation follows social differences between 4000 and 1701 BCE. Dated sites and test questions examine it with open data.','Die Dissertation verfolgt soziale Unterschiede zwischen 4000 und 1701 v. Chr. Datierte Fundorte und Prüffragen untersuchen sie mit offenen Daten.'),
    groups:[
      [t('Results','Ergebnisse'),[[t('Questions and findings','Fragen und Befunde'),links.questions],[t('Map of dated sites','Karte datierter Fundorte'),'']]],
      [t('Study regions','Untersuchungsgebiete'),Object.entries(studyRegions).map(([id,name])=>[t(name,german[name]||name),'?region='+id])]
    ]},
  {id:'genealogy',name:t('Rulers and family trees','Herrscher und Stammbäume'),
    text:t('Who ruled Europe from 324 to today, with parents, marriages and children. Every ruler leads to events and maps of the time.','Wer Europa von 324 bis heute regierte, mit Eltern, Ehen und Kindern. Jeder Herrscher führt zu Ereignissen und Karten seiner Zeit.'),
    groups:[[t('Thrones','Throne'),[['england','England'],['scotland','Scotland','Schottland'],['france','France','Frankreich'],['empire','Holy Roman Empire and Germany','Reich und Deutschland'],['austria','Austria','Österreich'],['denmark','Denmark','Dänemark'],['sweden','Sweden','Schweden'],['spain','Spain','Spanien'],['russia','Russia','Russland'],['poland','Poland','Polen'],['hungary','Hungary','Ungarn'],['byzantium','Byzantium','Byzanz']].map(([id,en,de=en])=>[t(en,de),'?throne='+id])]]}
]

// Pictures of the history card, which change slowly. Each has a cut for phones and a -wide one for large screens.
const covers=['history','history-persia','history-caliphates','history-renaissance','history-roman','history-napoleon']
const picture=(name,wide)=>`<picture>${wide?`<source media="(min-width:701px)" srcset="./start/${name}-wide.webp">`:''}<img src="./start/${name}.webp" alt=""></picture>`

// Donations are for the website only. Apple allows no outside payments in the apps, which have their own tip.
const donations=app?[]:[
  ['Buy Me a Coffee',Coffee,'https://buymeacoffee.com/h3pdesign'],
  ['PayPal',Wallet,'https://paypal.me/h3pdesign'],
  ['GitHub Sponsors',Heart,'https://github.com/sponsors/h3pdesign'],
  ['Patreon',HandHeart,'https://www.patreon.com/h3p']
]

export function createStart(go){
  const el=document.createElement('dialog')
  el.id='start'
  el.innerHTML=`<header><div class="spacer"></div></header><div class="page">
    <div class="hero"><div class="wrap">
      <h1></h1><p></p>
      <form role="search">${createElement(Search).outerHTML}<input type="search" name="q" autocomplete="off" required><button></button></form>
      <dl></dl>
    </div></div>
    <div class="wrap sectionCards"></div>
    ${donations.length||touchApp?'<section class="wrap support"></section>':''}
    <footer class="wrap"></footer></div>`
  document.body.append(el)
  musicButton(el.querySelector('header'))
  languageButton(el.querySelector('header'))
  const q=s=>el.querySelector(s),input=q('input')
  const year=y=>number(Math.abs(y)).replace(/[.,]/g,'')+(y<0?t(' BCE',' v. Chr.'):t(' CE',' n. Chr.'))
  let archive,cover=0
  function render(){
    el.setAttribute('aria-label',t('Start page','Startseite'))
    q('h1').textContent=t('The history of the world, on maps','Die Geschichte der Welt auf Karten')
    q('.hero p').textContent=t('Follow events, expeditions and battles across globes, historical maps and real terrain.','Verfolgen Sie Ereignisse, Expeditionen und Schlachten auf Globen, historischen Karten und echtem Gelände.')
    input.placeholder=t('Event, person or place','Ereignis, Person oder Ort')
    input.setAttribute('aria-label',t('Search the history of the world','Weltgeschichte durchsuchen'))
    q('form button').textContent=t('Search','Suchen')
    const sheets=regions.reduce((n,r)=>n+r.maps.length,0)
    q('dl').innerHTML=[
      ...archive?[[number(archive.count),t('events and journeys','Ereignisse und Reisen')],[archive.pages.map(p=>p.map(year)).reduce((a,b)=>[a[0],b[1]]).join(' – '),t('on one timeline','auf einer Zeitleiste')]]:[],
      [battles.length,t('animated battles','animierte Schlachten')],[sheets,t('regional map sheets','regionale Kartenblätter')]
    ].map(([value,name])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')
    q('.sectionCards').innerHTML=sections().map(({id,name,kicker,lead,text,groups})=>`<section class="${id}">
      <a class="cover" href="${links[id]}" tabindex="-1" aria-hidden="true">${id==='history'?picture(covers[cover],true):picture(id)}</a>
      <div class="about">${kicker?`<div class="kicker">${kicker}</div>`:''}<h2><a href="${links[id]}">${name}${createElement(ArrowRight).outerHTML}</a></h2>${lead?`<p class="question">${lead}</p>`:''}<p>${text}</p>
      ${groups.map(([title,rows])=>`${title?`<h3>${title}</h3>`:''}<ul>${rows.map(([text,to])=>`<li><a href="${to.startsWith('#')?to:links[id]+to}">${text}</a></li>`).join('')}</ul>`).join('')}</div></section>`).join('')
    if(donations.length)q('.support').innerHTML=`<div><h2>${t('Support MapHistory','MapHistory unterstützen')}</h2>
      <p>${t('The website is free and has no ads. If you enjoy it, you can help pay for further work on it.','Die Website ist kostenlos und werbefrei. Wenn sie Ihnen gefällt, können Sie die weitere Arbeit daran unterstützen.')}</p></div>
      <ul>${donations.map(([name,icon,href])=>`<li><a href="${href}" target="_blank" rel="noopener">${createElement(icon).outerHTML}${name}</a></li>`).join('')}</ul>`
    // The Mac app has its Pro screen in the app menu.
    if(touchApp){
      q('.support').innerHTML=`<div><h2>MapHistory Pro</h2>
        <p>${t('Battles and cities in 3D, the development of cities, import and export. Everything else is free.','Schlachten und Städte in 3D, die Entwicklung der Städte, Import und Export. Alles andere ist kostenlos.')}</p></div>
        <button class="primary">${t('About Pro','Über Pro')}</button>`
      q('.support button').onclick=()=>touchApp.postMessage({pro:'show'})
    }
    // The apps leave out the beta link, because Apple allows no betas in the App Store.
    q('footer').innerHTML=`<p><strong>© 2026 Hilthart Pedersen</strong> · ${t('Site design, texts and code. Maps, data and pictures from others keep the rights and licences of their','Gestaltung, Texte und Code. Für Karten, Daten und Bilder Dritter gelten die Rechte und Lizenzen ihrer')} <a href="https://github.com/h3pdesign/MapHistory#sources-and-licences" target="_blank" rel="noopener">${t('sources','Quellen')}</a>.</p>
      <span>${t('Header: Europe in 1812, Andriveau-Goujon, David Rumsey Map Collection. Research: Stonehenge, c. 1890–1900, Library of Congress. Genealogy: portraits in the public domain, Wikimedia Commons','Titelbild: Europa 1812, Andriveau-Goujon, David Rumsey Map Collection. Forschung: Stonehenge, um 1890–1900, Library of Congress. Genealogie: gemeinfreie Bildnisse, Wikimedia Commons')}</span>
      ${app?'':`<a href="https://testflight.apple.com/join/uv3X4rk4" target="_blank" rel="noopener">${t('Mac and Apple TV beta','Beta für Mac und Apple TV')}</a>`}
      <a href="https://h3pdesign.github.io/MapHistory/privacy.html" target="_blank" rel="noopener">${t('Privacy','Datenschutz')}</a>`
  }
  onLanguage(render)
  fetch('./history/manifest.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{archive=data;render()}).catch(()=>{})
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  // The next picture loads only when its turn comes, and fades in once it is ready.
  setInterval(async()=>{
    if(!el.open||document.hidden||still.matches)return
    const next=(cover+1)%covers.length,box=q('.history .cover'),old=box.lastElementChild
    if(box.childElementCount>1)return
    box.insertAdjacentHTML('beforeend',picture(covers[next],true))
    const added=box.lastElementChild
    try{await added.lastElementChild.decode()}catch{return added.remove()}
    // A change of language draws the cards again.
    if(!added.isConnected)return
    cover=next
    await added.animate({opacity:[0,1]},{duration:2500,easing:'ease-in-out'}).finished.catch(()=>{})
    old.remove()
  },9000)
  q('form').onsubmit=e=>{
    e.preventDefault()
    go('history','#history?area=A&q='+encodeURIComponent(input.value.trim()))
  }
  // The Mac app keeps no address, so its links open the view themselves.
  el.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]')
    if(!link||!macApp)return
    e.preventDefault()
    const hash=link.getAttribute('href')
    go(sectionOf(hash),hash)
  })
  // There is nothing behind the start page to return to.
  el.addEventListener('cancel',e=>e.preventDefault())
  return el
}
