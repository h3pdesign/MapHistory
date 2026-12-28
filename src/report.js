import {createElement,BookX,CircleQuestionMark,ExternalLink,Image as ImageIcon,Languages,Map as MapIcon,Wrench,X} from 'lucide'
import {language} from './i18n.js'
import {detailOpen} from './closeDetail.js'
import {faults,limits,placeText,reportLink,reportsPage} from './reportData.js'
import './request.css'
import './report.css'

// The dialog where visitors report an error. It lies over the view they are in and takes along where that is.
const symbols={fact:BookX,map:MapIcon,picture:ImageIcon,text:Languages,technical:Wrench,other:CircleQuestionMark}
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(Boolean))
  return el
}
const outside=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href,target:'_blank',rel:'noopener'})
const empty=()=>({kind:'fact',subject:'',wrong:'',right:'',sources:''})
// What was written stays when the dialog is closed before sending.
let el,draft=empty(),place

function frame(title,...parts){
  const close=Object.assign(make('button','icon',createElement(X)),{type:'button',onclick:()=>el.close()}),head=make('h2','',title)
  head.id='reportTitle'
  close.title=t('Close','Schließen')
  close.setAttribute('aria-label',close.title)
  el.replaceChildren(make('div','',close,head,...parts))
  el.scrollTop=0
}
function field(id,label,{area,required,hint=''}={}){
  const input=make(area?'textarea':'input')
  Object.assign(input,{name:id,value:draft[id],maxLength:limits[id],required:!!required,autocomplete:'off',placeholder:hint})
  if(area)input.rows=area
  else input.type='text'
  input.oninput=()=>{draft[id]=input.value;input.setCustomValidity('')}
  return [make('label','askField',make('span','',label,required?'':make('small','',t('optional','freiwillig'))),input),input]
}
function form(){
  const box=make('form'),picks=make('div','askKinds')
  const [subjectBox,subject]=field('subject',t('What is it about?','Worum geht es?'),{required:true,hint:t('Event, place, ship, picture …','Ereignis, Ort, Schiff, Bild …')}),[wrongBox,wrong]=field('wrong',t('What is wrong?','Was ist falsch?'),{area:3,required:true})
  const [rightBox]=field('right',t('What would be right?','Was wäre richtig?'),{area:2}),[sourcesBox]=field('sources',t('Where can it be checked?','Wo lässt es sich nachprüfen?'),{hint:t('Link or title of a book','Link oder Buchtitel')})
  const choose=()=>{
    wrong.placeholder=of(faults.find(f=>f.id===draft.kind).example)
    rightBox.hidden=sourcesBox.hidden=draft.kind==='technical'
    note.hidden=draft.kind!=='technical'
  }
  picks.setAttribute('role','radiogroup')
  picks.setAttribute('aria-label',t('Kind of error','Art des Fehlers'))
  picks.append(...faults.map(f=>{
    const input=Object.assign(make('input'),{type:'radio',name:'kind',value:f.id,checked:f.id===draft.kind,onchange:()=>{draft.kind=f.id;choose()}})
    return make('label','',input,createElement(symbols[f.id]),make('span','',of(f.name)))
  }))
  const note=make('p','reportNote',t('The name of your browser and the size of its window are added.','Der Name Ihres Browsers und die Größe des Fensters werden hinzugefügt.'))
  box.append(picks,subjectBox,wrongBox,rightBox,sourcesBox,make('p','reportNote',t('Page: ','Seite: '),place.title),note,
    make('div','askSend',make('button','primary',t('Continue on GitHub','Weiter auf GitHub'),createElement(ExternalLink)),
      make('p','',t('GitHub opens with your text filled in. You send it there with a free account. Reports are public, so leave out personal details.','GitHub öffnet sich mit Ihrem ausgefüllten Text. Dort senden Sie ihn mit einem kostenlosen Konto ab. Meldungen sind öffentlich, lassen Sie persönliche Angaben weg.'))))
  box.onsubmit=e=>{
    e.preventDefault()
    for(const input of [subject,wrong])if(!input.value.trim()){
      input.setCustomValidity(t('Please fill in this field.','Bitte füllen Sie dieses Feld aus.'))
      return input.reportValidity()
    }
    const technical=draft.kind==='technical'
    const address=reportLink({...draft,...technical?{right:'',sources:''}:{},page:placeText(place),browser:technical?`${navigator.userAgent.slice(0,200)} · ${innerWidth} × ${innerHeight}`:''})
    open(address,'_blank','noopener')
    draft=empty()
    thank(address)
  }
  choose()
  return box
}
function thank(address){
  frame(t('Thank you for your report','Vielen Dank für Ihre Meldung'),
    make('p','',t('It is complete once you have sent it on the GitHub page that has just opened. ','Sie ist vollständig, sobald Sie sie auf der eben geöffneten GitHub-Seite abgeschickt haben. '),outside('',address,t('Open that page again','Seite noch einmal öffnen'))),
    make('p','',t('Reports are read once a month and checked against sources with the help of Claude, an AI. GitHub sends you a message when the error is confirmed and when it is corrected.','Meldungen werden einmal im Monat gelesen und mit Hilfe der KI Claude anhand von Quellen geprüft. GitHub schickt Ihnen eine Nachricht, wenn der Fehler bestätigt und wenn er berichtigt ist.')),
    make('p','',outside('',reportsPage,t('See all reports','Alle Meldungen ansehen'))))
}
/** Opens the dialog over the present view. */
export function openReport(){
  if(!el){
    el=make('dialog')
    el.id='report'
    el.setAttribute('aria-labelledby','reportTitle')
    el.onclick=e=>{if(e.target===el)el.close()}
    // The way back leads to another view, which the dialog would cover.
    addEventListener('popstate',()=>el.close())
    document.body.append(el)
  }
  if(el.open)return
  place={title:document.title,hash:location.hash,detail:detailOpen()}
  frame(t('Report an error','Fehler melden'),make('p','',t('A wrong date, a border in the wrong place, a picture that shows something else, or a page that does not work: tell us what you found.','Ein falsches Datum, eine Grenze am falschen Ort, ein Bild, das etwas anderes zeigt, oder eine Seite, die nicht funktioniert: Schreiben Sie, was Ihnen aufgefallen ist.')),form())
  el.showModal()
}
