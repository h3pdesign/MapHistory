import {createElement,House,History,Compass,Swords,Boxes,Mountain,Microscope,Network,Palette,LayoutGrid} from 'lucide'
import {language,onLanguage} from './i18n.js'
import './sections.css'

const t=(en,de)=>language==='de'?de:en
// Tabs with a fifth entry give way to the menu where the header has no room.
const tabs=[
  ['start',House,['Start','Start'],['Start page','Startseite']],
  ['history',History,['History','Geschichte'],['History of the World','Weltgeschichte']],
  ['expeditions',Compass,['Expeditions','Expeditionen'],['Discovering the World','Discovering the World']],
  ['battles',Swords,['Battles','Schlachten'],['Battles, phase by phase','Schlachten, Phase für Phase']],
  ['models',Boxes,['Models','Modelle'],['Ships, aircraft, armies, castles and cities in 3D','Schiffe, Flugzeuge, Armeen, Burgen und Städte in 3D']],
  ['maps',Mountain,['Maps','Karten'],['Regional maps in 3D','Regionale Karten in 3D'],true],
  ['research',Microscope,['Research','Forschung'],['Site map and research questions','Fundkarte und Forschungsfragen'],true],
  ['genealogy',Network,['Genealogy','Genealogie'],['Rulers and family trees','Herrscher und Stammbäume'],true],
  ['art',Palette,['Art','Kunst'],['Art and music','Kunst und Musik'],true]
]
const studies=[['research',['Site map','Fundkarte']],['heritage',['Denmark','Dänemark']],['questions',['Questions','Fragen']]]
// Views that belong to a tab without being its own.
const belongs={leaders:'expeditions',battlefields:'battles',writers:'art',aufklaerung:'art',questions:'research',heritage:'research',music:'art',aboard:'models',ships:'models',castles:'models',cities:'models',sites:'models',denmark:'history',near:'history',routes:'history',germany:'history',compare:'models',walks:'models'}
let current
const buttons=[],menus=[]
export function markSection(id){
  current=id
  for(const [button,target,group] of buttons){
    const on=target===id||group&&target===belongs[id]
    if(on)button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
  // The menu is marked for what has no tab, and through the class also where the tab has given way.
  const own=tabs.find(([tab])=>tab===(belongs[id]||id))
  for(const button of menus){
    button.classList.toggle('holds',!own||!!own[4])
    if(id&&!own)button.setAttribute('aria-current','true')
    else button.removeAttribute('aria-current')
  }
}
function tab(id,group,go){
  const button=document.createElement('button')
  button.type='button'
  button.onclick=()=>go(id)
  buttons.push([button,id,group])
  return button
}

/** Every view is a modal dialog, so each header holds its own copy of the tabs. */
export function sectionTabs(go){
  const nav=document.createElement('div')
  nav.className='sections'
  nav.setAttribute('role','navigation')
  const labels=tabs.map(([id,icon,name,title,yields])=>{
    const button=tab(id,true,go),span=document.createElement('span')
    button.classList.toggle('yields',!!yields)
    button.append(createElement(icon),span)
    nav.append(button)
    return ()=>{span.textContent=t(...name);button.title=t(...title)}
  })
  const more=document.createElement('button'),word=document.createElement('span')
  more.type='button'
  more.className='more'
  more.append(createElement(LayoutGrid),word)
  more.setAttribute('aria-haspopup','true')
  more.setAttribute('aria-expanded','false')
  menus.push(more)
  nav.append(more)
  let menu,openBefore=false
  // A tap on the button closes an open menu by itself, before the click arrives.
  more.onpointerdown=()=>{openBefore=!!menu?.box.matches(':popover-open')}
  more.onclick=async()=>{
    if(openBefore)return openBefore=false
    if(!menu){
      menu=(await import('./siteMenu.js')).siteMenu(nav)
      menu.box.addEventListener('toggle',e=>more.setAttribute('aria-expanded',String(e.newState==='open')))
    }
    if(!menu.box.matches(':popover-open'))menu.open(more,current)
  }
  onLanguage(()=>{
    nav.setAttribute('aria-label',t('Sections','Bereiche'))
    word.textContent=t('More','Mehr')
    more.title=t('All sections','Alle Bereiche')
    labels.forEach(label=>label())
  })
  markSection(current)
  return nav
}
export function studyTabs(go){
  const box=document.createElement('div'),title=document.createElement('p'),nav=document.createElement('div')
  box.className='studyHead'
  nav.className='studies'
  box.append(title,nav)
  nav.setAttribute('role','group')
  const rows=studies.map(([id,name])=>[nav.appendChild(tab(id,false,go)),name])
  onLanguage(()=>{
    nav.setAttribute('aria-label',t('Research','Forschung'))
    title.textContent=t('PhD project · Social Spaces and Structures','Promotionsprojekt · Soziale Räume und Strukturen')
    for(const [button,name] of rows)button.textContent=t(...name)
  })
  markSection(current)
  return box
}
