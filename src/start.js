import {createElement,ArrowRight} from 'lucide'
import {language,onLanguage,languageButton,t as label} from './i18n.js'
import {battles} from './battles/index.js'
import {regions} from './regions.js'
import {links} from './links.js'
import './start.css'

const t=(en,de)=>language==='de'?de:en
const number=n=>n.toLocaleString(language==='de'?'de':'en')
// Everything the app offers. Each entry opens its view directly.
const sections=events=>[
  {id:'history',name:t('History of the World','Weltgeschichte'),
    text:(events?number(events)+t(' entries',' Einträge')+' · ':'')+t('Battles, politics, nature, inventions, people and culture on a globe with a timeline.','Schlachten, Politik, Natur, Erfindungen, Menschen und Kultur auf einem Globus mit Zeitleiste.'),
    groups:[
      [t('Regions','Regionen'),[['E','Egypt','Ägypten'],['G','Greek world','Griechische Welt'],['R','Roman world','Römische Welt'],['M','Mediterranean','Mittelmeer'],['U','Europe','Europa'],['A','All regions','Alle Regionen']].map(([area,en,de])=>[t(en,de),'?area='+area])],
      [t('Old maps of Europe','Alte Europakarten'),[['spruner500','c. 500','ca. 500'],['janvier1762','1762'],['europe1812','1812'],['sduk1844','1844'],['rand1912','1912']].map(([chart,en,de=en])=>[t(en,de),'?area=U&chart='+chart])]
    ]},
  {id:'expeditions',name:'Discovering the World',
    text:t('Voyages by sea, river, land and ice. Follow a journey stop by stop or compare several.','Reisen über See, Flüsse, Land und Eis. Folgen Sie einer Reise von Station zu Station oder vergleichen Sie mehrere.'),
    groups:[[t('Journeys','Reisen'),[[t('Cook and Forster','Cook und Forster'),''],[t('Search all expeditions','Alle Expeditionen durchsuchen'),'?list']]],
      [t('By type','Nach Art'),[['sea','Sea','Seefahrt'],['river','River','Fluss'],['land','Land','Landweg'],['polar','Polar','Polarreise']].map(([mode,en,de])=>[t(en,de),'?list='+mode])]]},
  {id:'battles',name:t('Napoleonic Battles','Napoleonische Schlachten'),
    text:t('Printed plans and real terrain, animated phase by phase.','Gedruckte Pläne und echtes Gelände, Phase für Phase animiert.'),
    groups:[['',battles.map(b=>[b.year+' '+b.name[language==='de'?1:0],'#'+b.id])]]},
  {id:'maps',name:t('Regional maps in 3D','Regionale Karten in 3D'),
    text:t('Old map sheets on terrain, archaeological sites, measuring, import and export.','Alte Kartenblätter auf Gelände, archäologische Fundorte, Messen, Import und Export.'),
    groups:[['',regions.map(r=>[label(r.name),'?region='+r.id])]]},
  {id:'research',name:t('Research','Forschung'),
    text:t('Dated sites from 4000 to 1701 BCE and tests on social hierarchy in the Neolithic.','Datierte Fundorte von 4000 bis 1701 v. Chr. und Tests zur sozialen Hierarchie in der Jungsteinzeit.'),
    groups:[['',[[t('Site map','Fundkarte'),''],[t('Research questions','Forschungsfragen'),links.questions]]]]}
]

export function createStart(){
  const el=document.createElement('dialog')
  el.id='start'
  el.innerHTML='<header><div class="spacer"></div></header><div class="page"><h1></h1><p class="lead"></p><div class="sectionCards"></div></div>'
  document.body.append(el)
  languageButton(el.querySelector('header'))
  const cards=el.querySelector('.sectionCards')
  let events
  function render(){
    el.setAttribute('aria-label',t('Start page','Startseite'))
    el.querySelector('h1').textContent=t('Explore history on maps','Geschichte auf Karten entdecken')
    el.querySelector('.lead').textContent=t('Everything in MapHistory at a glance. Open a section or go straight to an entry.','Alles in MapHistory auf einen Blick. Öffnen Sie einen Bereich oder gehen Sie direkt zu einem Eintrag.')
    cards.innerHTML=sections(events).map(({id,name,text,groups})=>`<section class="${id}">
      <a class="cover" href="${links[id]}" tabindex="-1" aria-hidden="true"><img src="./start/${id}.webp" alt=""></a>
      <div class="about"><h2><a href="${links[id]}">${name}${createElement(ArrowRight).outerHTML}</a></h2><p>${text}</p>
      ${groups.map(([title,rows])=>`${title?`<h3>${title}</h3>`:''}<div class="entries">${rows.map(([text,to])=>`<a href="${to.startsWith('#')?to:links[id]+to}">${text}</a>`).join('')}</div>`).join('')}</div></section>`).join('')
  }
  onLanguage(render)
  fetch('./history/manifest.json').then(r=>r.json()).then(({count})=>{events=count;render()}).catch(()=>{})
  // There is nothing behind the start page to return to.
  el.addEventListener('cancel',e=>e.preventDefault())
  return el
}
