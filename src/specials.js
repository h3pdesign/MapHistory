import {createElement,ChevronRight} from 'lucide'
import {technicalDrawing} from './technicalDrawing.js'
import {engines} from './engines/list.js'
import './specials.css'

/** The machines of public/specials/specials.json with their events: steam engine, diesel engine and rockets. The engines that run come first. */
export function specialItems(specials,known,normalize,date){
  const running=engines.flatMap(engine=>{
    const row=known.get(engine.event)
    return row?[{row,engine,subject:'running',special:{file:engine.id},names:engine.names,src:engine.picture,about:()=>date(row),words:normalize([...engine.names,...engine.kind,engine.words,row[7],row[8]].join(' '))}]:[]
  })
  return [...running,...specials.flatMap(([id,,en,de,,,machines])=>machines.flatMap(([year,event,file,kind,...rest])=>{
    const row=known.get(year+event)
    return row?[{row,subject:id,special:{file,kind,rest},names:rest.slice(0,2),src:'./specials/'+file,about:()=>date(row),
      words:normalize([en,de,...rest.slice(0,4),row[7],row[8],row[9],row[10]].join(' '))}]:[]
  }))]
}
export const running=['running','','Machines at work','Maschinen in Bewegung','Seven machines that changed the world, cut open and running: steam engine, locomotive, steel converter, dynamo, turbine, petrol and diesel engine. Slow them down, turn them by hand, follow a tour or tap a part.','Sieben Maschinen, die die Welt veränderten, aufgeschnitten und in Bewegung: Dampfmaschine, Lokomotive, Stahlkonverter, Dynamo, Turbine, Benzin- und Dieselmotor. Machen Sie sie langsamer, drehen Sie sie von Hand, folgen Sie dem Rundgang oder tippen Sie auf ein Teil.']
/** Name and introduction above the machines of each special on the wall. */
export const specialHeads=(specials,{t,make})=>[running,...specials].map(([id,,en,de,english,german])=>{
  const el=make('div')
  el.className='specialHead'
  el.dataset.subject=id
  el.append(make('h3',t(en,de)),make('p',t(english,german)))
  return el
})
/** The page of a machine: its drawing, how it works, and its event with the source and where it leads. */
export function specialPage(section,item,{t,make,date,place,note,person,event,engine}){
  const {file,kind,rest:[en,de,english,german,credit,herkunft,licence,source,key,parts]}=item.special,{row}=item
  const action=(words,act)=>{
    const b=make('button',words)
    b.append(createElement(ChevronRight))
    b.onclick=act
    return b
  }
  const links=make('div'),what=make('section')
  section.className='specialPage'
  what.className='specialEvent'
  links.className='specialLinks'
  if(engines.some(e=>e.drawing===file))links.append(action(t('See it at work','In Bewegung sehen'),engine))
  if(row[2].includes('9'))links.append(action(t('About the invention','Zur Erfindung'),event))
  if(key)links.append(action(t('About the person','Zur Person'),()=>person(key)))
  section.append(make('small',date(row)+' · '+place(row)),make('h2',t(en,de)),make('p',t(english,german)),
    technicalDrawing({picture:'./specials/'+file,title:[en,de],kind,credit:[credit,herkunft],licence,source,parts}),links,what)
  note(what,row)
}
/** The page of a running engine. */
export async function enginePage(section,item,{t,make,drawing}){
  const page=await import('./engines/page.js')
  if(section.isConnected)await page.enginePage(section,item.engine.id,{t,make,drawing,name:t(...item.names)})
}
