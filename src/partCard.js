import {createElement,X} from 'lucide'
import {language} from './i18n.js'
import {partFacts} from './partFacts.js'
import {bodyOf,partWords} from './partWords.js'
import './partCard.css'

// The card of a part and the row of buttons that names all parts, for src/compare.js and the pages of single models in src/shipRegister.js.
const t=(en,de)=>language==='de'?de:en,of=([en,de=en])=>t(en,de)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const number=v=>v.toLocaleString(language==='de'?'de':'en',{maximumFractionDigits:2})
/** The mark with the nearest calibre, without cm the heaviest. */
export const heavy=(marks,cm)=>marks.reduce((a,b)=>cm?Math.abs(Math.log((b.cm||.1)/cm))<Math.abs(Math.log((a.cm||.1)/cm))?b:a:(b.cm||0)>(a.cm||0)?b:a,marks[0])
/** Fills box with a line of words and a button for each kind of part among the marks. */
export function kindButtons(box,marks,words,choose){
  const buttons=[]
  for(const [kind,wordsForKind] of Object.entries(partWords)){
    const parts=marks.filter(m=>m.kind===kind)
    if(!parts.length)continue
    // A single "Gun" button used to select only the largest gun.
    const bores=[...new Set(parts.map(m=>m.bore))].sort((a,b)=>b-a)
    for(const bore of bores){
      const label=of(wordsForKind.n)+(bore?' · '+number(bore)+' mm':'')
      const b=button('',()=>choose(b.getAttribute('aria-pressed')==='true'?null:{kind,bore}),label)
      b.dataset.kind=kind
      if(bore)b.dataset.bore=bore
      buttons.push(b)
    }
  }
  box.replaceChildren(...buttons.length?[make('span','',words),make('div','',...buttons)]:[])
}
export const pressKind=(box,kind,bore)=>{
  for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.kind===kind&&Number(b.dataset.bore||0)===(bore||0)))
}
/** What is known about a part of entry, as lines. */
export function factLines(entry,mark){
  const {rows,links}=mark?partFacts(entry,mark,t,number):{rows:[],links:[]}
  return [...rows.map(([a,b])=>make('p','',a&&make('span','',a+': '),b)),
    !rows.length&&make('p','none',mark?t('No figures for it here yet.','Dazu gibt es hier noch keine Angaben.'):t('Nothing like it on this model.','An diesem Modell gibt es nichts Vergleichbares.')),
    links.length&&make('p','',...links.flatMap(([n,href],i)=>[i?', ':'',Object.assign(make('a','',of(n)),{href})]))]
}
/** Fills the card of a kind of part. columns are what is known about it on each model. */
export function fillCard(box,kind,columns,close){
  const x=button('icon',close,createElement(X)),{n,text}=partWords[kind]
  x.title=t('Close','Schließen');x.setAttribute('aria-label',x.title)
  box.replaceChildren(x,make('h3','',of(n)),make('p','',of(text)),make('div','',...columns))
  box.scrollTop=0
}
/** Lets the parts of the one model on a stage be tapped. entry is {id,kind,model,ship or land,size} as in src/compareData.js, figure holds the stage and takes the card and the buttons. */
export function modelParts(stage,entry,figure){
  const card=make('div','partCard'),list=make('div','partKinds')
  let part=null
  card.hidden=true;card.setAttribute('aria-live','polite');list.setAttribute('role','group')
  let marks=stage.parts.open(bodyOf(entry),hit=>choose(hit))
  function choose(next){
    part=next
    card.hidden=!part
    const {mark}=part||{},kind=mark?.kind||part?.kind
    const bore=mark?.bore||part?.bore
    pressKind(list,kind,bore)
    if(!part)return stage.parts.light()
    fillCard(card,kind,[make('div','',...factLines(entry,mark||heavy(marks.filter(m=>m.kind===kind&&m.bore===bore))))],()=>{choose(null);stage.canvas.focus({preventScroll:true})})
    // On a phone the card stands below the picture.
    card.scrollIntoView({block:'nearest'})
    stage.parts.light(m=>mark?m===mark?partWords[kind].family==='body'?.4:.62:0:m.kind===kind&&m.bore===bore?.55:0)
  }
  const offer=()=>{kindButtons(list,marks,t('Tap a part of the model, or choose one:','Tippen Sie auf ein Teil des Modells oder wählen Sie eines:'),choose);pressKind(list)}
  offer()
  stage.parts.changed=now=>{choose(null);marks=now;offer()}
  figure.firstElementChild.after(card);figure.append(list)
  figure.addEventListener('keydown',e=>{if(e.key==='Escape'&&part){e.preventDefault();e.stopPropagation();choose(null)}})
}
