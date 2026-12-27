import {createElement,Atom,ArrowLeft,ArrowRight,Box,FlaskConical,Play} from 'lucide'
import {language} from './i18n.js'
import {links,openLink} from './links.js'
import {fields,halls,within} from './scienceData.js'
import {labs,labsIn} from './scienceLabs.js'
import {formula,raised} from './formula.js'
import {hall} from './museum.js'
import './astronomers.css'
import {benches} from './workshop/list.js'
import {exhibits,exhibitsIn} from './exhibits/list.js'

// The museum of the science section: a plan with a door for each field, the laboratory, and halls with a table for experiments
// and boards that tell how something was found out. src/science.js puts them on the page.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
export const numberOf=field=>halls.indexOf(field)+1
const tries=count=>count===1?t('1 experiment','1 Experiment'):t(`${count} experiments`,`${count} Experimente`)
const stillOf=({id})=>Object.assign(make('img'),{src:`./science/labs/${id}.webp`,alt:'',loading:'lazy',decoding:'async',width:720,height:405})

/** The plan: a door for each hall. */
export function doors(rows,paint,enter){
  return make('section','sciPlan',make('h2','',t('Ten halls','Zehn Säle')),make('p','',t('Each field has a hall with experiments, measurements and its whole collection. Atoms have a hall of their own.','Jedes Gebiet hat einen Saal mit Experimenten, Messungen und seiner ganzen Sammlung. Die Atome haben einen eigenen Saal.')),
    make('div','',halls.map(field=>paint(button('sciDoor',()=>enter(field.id),createElement(field.icon),make('span','sciNo',numberOf(field)),
      make('strong','',of(field.name)),make('small','',tries(labsIn(field.id).length)+' · '+t(`${rows.filter(row=>within(row,field.id)).length} entries`,`${rows.filter(row=>within(row,field.id)).length} Einträge`))),field))))
}
// Those whose portraits hang at the door of the hall of astronomers.
const eight=['hipparchus','ulughbeg','copernicus','tycho','galileo','cherschel','leavitt','hubble']
/** The way to the great astronomers (src/astronomers.js). */
export function starDoor(enter){
  return button('starDoor',enter,make('span','',make('strong','',t('The great astronomers','Die großen Astronomen')),make('small','',t('From Hipparchus to Vera Rubin: 39 lives with portraits, maps of their places, their discoveries and their instruments to use.','Von Hipparchos bis Vera Rubin: 39 Leben mit Porträts, Karten ihrer Orte, ihren Entdeckungen und ihren Instrumenten zum Benutzen.')),make('b','',t('Enter','Eintreten'),createElement(ArrowRight))),
    make('span','',eight.map(id=>Object.assign(make('img'),{src:`./science/people/${id}.webp`,alt:'',loading:'lazy',decoding:'async',width:384,height:480}))))
}
/** The way into the open lab: a card for each bench. */
export function workshop(paint,enter){
  return make('section','sciBenches',make('div','',make('h2','',t('The open lab','Das offene Labor')),make('p','',t('Set up experiments of your own: take instruments and materials from the shelf, change one thing after another, write down readings and draw a graph. Famous experiments are there to start from.','Bau eigene Versuche auf: Nimm Geräte und Materialien aus dem Regal, ändere eins nach dem anderen, schreib Messwerte auf und zeichne ein Diagramm. Berühmte Versuche stehen als Anfang bereit.'))),
    make('div','',benches.map(bench=>paint(button('sciBenchCard',()=>enter(bench.id),Object.assign(make('img'),{src:`./science/labs/bench-${bench.id}.webp`,alt:'',loading:'lazy',decoding:'async',width:720,height:450}),make('span','',make('strong','',of(bench.name)),make('small','',of(bench.text)))),fields.find(({id})=>id===bench.field)))))
}
/** Every experiment with a still of it. */
export function laboratory(paint,openLab){
  return make('section','sciLabs',make('h2','',t('The laboratory','Das Labor')),make('p','',t(`${labs.length} experiments to try for yourself, ${labs.filter(({space})=>space).length} of them in 3D.`,`${labs.length} Experimente zum Selbermachen, ${labs.filter(({space})=>space).length} davon in 3D.`)),
    make('div','',labs.toSorted((a,b)=>fields.findIndex(({id})=>id===a.field)-fields.findIndex(({id})=>id===b.field)).map(lab=>{
      const field=fields.find(({id})=>id===lab.field)
      return paint(button('sciTry',()=>openLab(lab),make('span','sciStill',stillOf(lab),lab.space?make('b','','3D'):null),make('strong','',of(lab.title)),make('small','',createElement(field.icon),of(field.name))),field)
    })))
}
/**
 * A table on which one experiment at a time runs. put(lab,run) lays one out: with run it starts, otherwise its still waits for a press.
 * rests() tells that something else covers the table.
 */
export function table(rests){
  const el=make('div','sciTable'),head=make('div','sciTableHead'),host=make('div','labBench')
  let bench,turn=0
  el.append(head,host)
  const clear=()=>{turn++;bench?.dispose();bench=null}
  async function start(lab,focus=false){
    clear()
    const own=turn
    host.replaceChildren(make('div','labScreen labWait',t('The experiment is being set up …','Das Experiment wird aufgebaut …')))
    try{
      const [run,{makeBench}]=await Promise.all([lab.load(),import('./labs/bench.js')])
      if(own!==turn)return
      bench=makeBench(host,of(lab.title),rests)
      run(bench)
      if(focus)host.querySelector('button,input')?.focus({preventScroll:true})
    }catch(error){
      console.error(error)
      if(own!==turn)return
      clear()
      host.replaceChildren(make('div','labScreen labWait',t('This experiment could not be opened. ','Dieses Experiment ließ sich nicht öffnen. '),button('labKey',()=>start(lab),t('Try again','Noch einmal'))))
    }
  }
  return {el,
    put(lab,run){
      clear()
      head.replaceChildren(make('h3','',of(lab.title)),make('p','',of(lab.ask)))
      if(run)return start(lab)
      host.replaceChildren(button('labStart',()=>start(lab,true),stillOf(lab),make('span','',createElement(lab.space?Box:Play),lab.space?t('Open in 3D','In 3D öffnen'):t('Start the experiment','Experiment starten'))))
    },
    clear
  }
}
/**
 * An exhibit that is used where it stands. Its code loads when it comes near the screen. about opens the page of its discovery.
 * Gives back the stand and the end of it.
 */
export function stand(own,{rests,about}){
  const host=make('div','stage'),told=make('p','sciStandTold',of(own.hint)),el=make('figure','sciStand',host,make('figcaption','',make('strong','',of(own.title)),told,about&&button('sciOwn',about,createElement(FlaskConical),t('About this discovery','Zu dieser Entdeckung'))))
  let live,ended=false
  told.setAttribute('role','status')
  const near=new IntersectionObserver(async([entry])=>{
    if(!entry.isIntersecting)return
    near.disconnect()
    try{
      const [{stage},code]=await Promise.all([import('./exhibits/stage.js'),own.load()])
      if(ended)return
      live=stage(host,{label:of(own.title)+'. '+of(own.hint),rests,tell:text=>{if(live?.touched&&told.textContent!==text)told.textContent=text}})
      code[own.id](live)
    }catch(error){
      console.error(error)
      if(!ended)told.textContent=t('This exhibit could not be opened.','Dieses Ausstellungsstück ließ sich nicht öffnen.')
    }
  },{rootMargin:'300px'})
  near.observe(host)
  return {el,dispose(){ended=true;near.disconnect();live?.dispose()}}
}
/** A row of exhibits. open(own) shows the discovery of one. */
function row(list,rests,open){
  const stands=list.map(own=>stand(own,{rests,about:()=>open(own)}))
  return {el:make('div','sciStands',stands.map(({el})=>el)),dispose:()=>stands.forEach(own=>own.dispose())}
}
/** Three of them stand at the entrance. */
export function welcome(rests,open){
  const some=row(['induction','goslings','cup'].map(id=>exhibits.find(own=>own.id===id)),rests,open)
  return {el:make('section','sciTouch',make('h2','',t('Please touch','Bitte anfassen')),make('p','',t(`${exhibits.length} exhibits in the halls can be used where they stand. Here are three of them.`,`${exhibits.length} Ausstellungsstücke in den Sälen lassen sich an Ort und Stelle benutzen. Hier sind drei davon.`)),some.el),dispose:some.dispose}
}
/** Then and now, as two numbers side by side. */
const compared=value=>value&&make('dl','sciThen',make('div','',make('dt','',value[2]?t('Then','Damals'):t('Measured','Gemessen')),make('dd','',raised(t(value[0],value[1])))),value[2]?make('div','',make('dt','',t('Today','Heute')),make('dd','',raised(t(value[2],value[3])))):null)
const written=entry=>entry.formula&&make('figure','sciFormula',formula(entry.formula[0],language==='de'),entry.formula[1]?make('figcaption','',t(entry.formula[1],entry.formula[2])):null)
/** Question, experiment and result of an entry. */
export const foundOut=entry=>make('div','sciFound',make('h3','',t('How it was found out','Wie es herausgefunden wurde')),
  make('dl','',make('dt','',t('Question','Frage')),make('dd','sciAsk',of(entry.ask)),make('dt','',t('Experiment','Versuch')),make('dd','',of(entry.how)),make('dt','',t('Result','Ergebnis')),make('dd','',of(entry.found))),
  written(entry),compared(entry.value))

const FIRST=6
/**
 * The hall of a field. rows are its entries, measured what is known of how they were found, board(row) gives [picture,year,title].
 * Gives back the hall and the end of its experiment.
 */
export function hallOf(field,{rows,measured,view,open,enter,rests,openLab,openExhibit,enterSky}){
  const at=halls.indexOf(field),own=labsIn(field.id),bench=table(rests),entries=rows.filter(row=>measured[row[0]+' '+row[1]])
  const el=hall({number:at+1,title:of(field.name),dates:tries(own.length)+' · '+t(`${rows.length} entries`,`${rows.length} Einträge`),text:of(field.text),light:false})
  el.classList.add('sciHall')
  // Its wall comes from the colour of the field, as on the plan.
  el.style.removeProperty('--wall')
  if(field.id==='astronomy')el.append(starDoor(enterSky))
  if(field.id==='chemistry')el.append(make('div','sciWallHead',button('sciOwn',()=>openLink(links.chemistry),createElement(Atom),t('All elements and a laboratory: the museum of chemistry','Alle Elemente und ein Labor: das Museum der Chemie'))))
  const more=button('sciOwn',()=>openLab(chosen),createElement(FlaskConical),t('About this discovery','Zu dieser Entdeckung'))
  let chosen
  const chips=own.map(lab=>button('',()=>pick(lab,true),lab.space?make('small','','3D'):null,of(lab.title)))
  const pick=(lab,run)=>{
    chosen=lab
    chips.forEach((chip,i)=>chip.setAttribute('aria-pressed',String(own[i]===lab)))
    bench.put(lab,run)
    bench.el.firstChild.append(more)
  }
  // An experiment on paper starts by itself, one in space waits: it loads much more.
  const first=own.find(({space})=>!space)||own[0]
  pick(first,!first.space)
  const chooser=make('div','sciChoose',chips)
  chooser.setAttribute('role','group')
  chooser.setAttribute('aria-label',t('Experiments of this hall','Experimente dieses Saals'))
  el.append(make('div','sciDesk',own.length>1?chooser:null,bench.el))
  const touch=row(exhibitsIn(field.id),rests,openExhibit)
  el.append(make('div','sciWallHead',make('h3','',t('Please touch','Bitte anfassen'))),touch.el)
  if(entries.length){
    // The boards with a formula and a number come first, then all stand in order of time.
    const weight=row=>{const {formula,value}=measured[row[0]+' '+row[1]];return !formula+!value}
    const best=new Set(entries.toSorted((a,b)=>weight(a)-weight(b)).slice(0,FIRST))
    const board=row=>{
      const entry=measured[row[0]+' '+row[1]],[picture,year,title]=view(row)
      return button('sciBoard',()=>open(row),picture,make('span','sciBoardText',make('small','',year),make('strong','',title),make('span','sciAsk',of(entry.ask)),entry.formula?formula(entry.formula[0],language==='de'):null,compared(entry.value)))
    }
    const wall=make('div','sciBoards',entries.filter(row=>best.has(row)).map(board))
    const wallHead=make('div','sciWallHead',make('h3','',t('How it was found out','Wie es herausgefunden wurde')))
    el.append(wallHead,wall)
    if(entries.length>best.size)el.append(button('sciAllBoards',event=>{
      wall.replaceChildren(...entries.map(board))
      event.currentTarget.remove()
      wall.querySelector('button').focus({preventScroll:true})
    },t(`Show all ${entries.length} boards`,`Alle ${entries.length} Tafeln zeigen`)))
  }
  const door=(next,name,icon,before)=>next&&button(name,()=>enter(next.id),before?createElement(icon):null,make('span','',make('small','',t('Hall ','Saal ')+numberOf(next)),of(next.name)),before?null:createElement(icon))
  const ways=make('nav','sciNext',door(halls[at-1],'before',ArrowLeft,true),door(halls[at+1],'after',ArrowRight))
  ways.setAttribute('aria-label',t('Next halls','Nächste Säle'))
  return {el,ways,dispose(){bench.clear();touch.dispose()}}
}
