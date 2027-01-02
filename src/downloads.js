// The downloads of the apps: parts of the atlas that they load when a page needs them, or keep whole for use offline. The app does
// the work (Pro/PartStore.swift) and tells how far it is. The website has no such page.
import {app} from './app.js'
import {language,onLanguage} from './i18n.js'
import {parts,situation} from './parts.js'
import './downloads.css'

const t=(en,de)=>language==='de'?de:en
const size=bytes=>{const mb=Math.max(1,Math.round(bytes/1e6));return mb+' MB'}
const send=(action,part)=>app.postMessage(part?{parts:action,part}:{parts:action})

let box,last
export function downloads(){
  box=document.createElement('section')
  box.className='downloads'
  box.hidden=true
  window.mapParts=state=>{last=state;show()}
  onLanguage(show)
  send('list')
  return box
}
function show(){
  // An app that carries everything has nothing to load.
  box.hidden=!last?.parts.length
  if(box.hidden)return
  const rows=last.parts.map(part=>({...part,...parts.find(p=>p.id===part.id),...situation(part,last.loading)}))
  const away=rows.filter(row=>row.action==='get'),rest=away.reduce((sum,row)=>sum+row.size-row.here,0)
  const focused=box.contains(document.activeElement)&&document.activeElement.dataset.part
  const word={here:t('On this device','Auf diesem Gerät'),waiting:t('In the queue','In der Warteschlange'),stopped:t('Incomplete','Unvollständig')}
  const problems={
    offline:t('The download waits for Wi-Fi or a connection. Tap Continue to try again.','Der Download wartet auf WLAN oder eine Verbindung. Mit „Fortsetzen“ erneut versuchen.'),
    space:t('There is not enough free space on this device.','Auf diesem Gerät ist nicht genug Platz frei.'),
    failed:t('The download failed. Please try again later.','Der Download ist fehlgeschlagen. Bitte später erneut versuchen.')
  }
  const line=row=>{
    const item=document.createElement('li'),text=document.createElement('div'),name=document.createElement('strong'),about=document.createElement('small'),button=document.createElement('button')
    name.textContent=t(...row.name)
    about.textContent=row.state==='loading'?t(`${size(row.here)} of ${size(row.size)} loaded`,`${size(row.here)} von ${size(row.size)} geladen`):[word[row.state]??t(...row.about),size(row.size)].join(' · ')
    text.append(name,about)
    if(row.state==='loading')text.append(Object.assign(document.createElement('progress'),{max:row.size,value:row.here,ariaLabel:name.textContent}))
    button.type='button'
    button.dataset.part=row.id
    button.textContent=row.action==='get'?row.state==='stopped'?t('Continue','Fortsetzen'):t('Download','Laden'):row.state==='here'?t('Remove','Entfernen'):t('Cancel','Abbrechen')
    button.setAttribute('aria-label',name.textContent+': '+button.textContent)
    button.onclick=()=>send(row.action,row.id)
    item.append(text,button)
    return item
  }
  const title=Object.assign(document.createElement('h2'),{textContent:t('Downloads for offline use','Downloads für unterwegs')})
  const words=Object.assign(document.createElement('p'),{textContent:t('With a connection everything opens by itself. Download what you also want to see without one. Downloads continue while Orbiseum is open.','Mit Internetverbindung öffnet sich alles von selbst. Laden Sie, was Sie auch ohne sehen möchten. Downloads laufen weiter, solange Orbiseum geöffnet ist.')})
  const list=document.createElement('ul')
  list.append(...rows.map(line))
  box.replaceChildren(title,words)
  if(last.problem)box.append(Object.assign(document.createElement('p'),{className:'problem',role:'status',textContent:problems[last.problem]??problems.failed}))
  if(away.length>1){
    const all=Object.assign(document.createElement('button'),{type:'button',textContent:t(`Download all (${size(rest)})`,`Alles laden (${size(rest)})`),onclick:()=>{for(const row of away)send('get',row.id)}})
    all.dataset.part='all'
    box.append(all)
  }
  box.append(list)
  if(focused)box.querySelector(`[data-part="${focused}"]`)?.focus({preventScroll:true})
}

// A page asked for a file that is neither here nor to be had: say so once for each part, above the page that is open.
const told=new Set()
let note,leaves
function missing(id){
  const part=parts.find(p=>p.id===id),host=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body
  if(!part)return
  if(told.has(id)){
    // A view that has opened since would cover the note, as a battle covers the list of battles.
    if(note?.matches(':popover-open')&&note.parentElement!==host){host.append(note);note.showPopover()}
    return
  }
  told.add(id)
  note??=Object.assign(document.createElement('p'),{className:'partMissing',popover:'manual',role:'status'})
  if(note.parentElement!==host)host.append(note)
  const name=t(...part.name)
  note.textContent=t(`Parts of “${name}” could not be loaded. Connect to the internet, or download them under Settings for offline use.`,`Teile von „${name}“ konnten nicht geladen werden. Stellen Sie eine Internetverbindung her oder laden Sie sie in den Einstellungen für unterwegs.`)
  if(!note.matches(':popover-open'))note.showPopover()
  clearTimeout(leaves)
  leaves=setTimeout(()=>note.hidePopover(),9000)
}
if(app){
  window.mapPartMissing=missing
  addEventListener('online',()=>told.clear())
}
