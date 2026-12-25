import {createElement,House,History,Compass,Swords,Mountain,Microscope,Network,Palette} from 'lucide'
import {language,onLanguage} from './i18n.js'
import './sections.css'

const t=(en,de)=>language==='de'?de:en
const tabs=[
  ['start',House,['Start','Start'],['Start page','Startseite']],
  ['history',History,['History','Geschichte'],['History of the World','Weltgeschichte']],
  ['expeditions',Compass,['Expeditions','Expeditionen'],['Discovering the World','Discovering the World']],
  ['battles',Swords,['Battles','Schlachten'],['Battles, phase by phase','Schlachten, Phase für Phase']],
  ['maps',Mountain,['Maps','Karten'],['Regional maps in 3D','Regionale Karten in 3D']],
  ['research',Microscope,['Research','Forschung'],['Site map and research questions','Fundkarte und Forschungsfragen']],
  ['genealogy',Network,['Genealogy','Genealogie'],['Rulers and family trees','Herrscher und Stammbäume']],
  ['art',Palette,['Art','Kunst'],['Art and music','Kunst und Musik']]
]
const studies=[['research',['Site map','Fundkarte']],['questions',['Questions','Fragen']]]
let current
const buttons=[]
export function markSection(id){
  current=id
  for(const [button,target,group] of buttons){
    const on=target===id||group&&(target==='research'&&id==='questions'||target==='art'&&id==='music')
    if(on)button.setAttribute('aria-current','page')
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
  const labels=tabs.map(([id,icon,name,title])=>{
    const button=tab(id,true,go),span=document.createElement('span')
    button.append(createElement(icon),span)
    nav.append(button)
    return ()=>{span.textContent=t(...name);button.title=t(...title)}
  })
  onLanguage(()=>{
    nav.setAttribute('aria-label',t('Sections','Bereiche'))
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
