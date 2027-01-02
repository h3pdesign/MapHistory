import {createElement,ArrowLeft,ArrowRight,ExternalLink,Frame,Map as MapIcon,RotateCw,Shield,Swords,UserRound} from 'lucide'
import {battles} from '../battles/index.js'
import {still} from '../battleMuseum/page.js'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts} from '../museum.js'
import {landModels,landPicture} from '../land/register.js'
import {maps,pieces} from './halls.js'
import {marshals} from './marshals.js'
import {board,summary} from './rating.js'
import {marchPage,sheet} from './march.js'
import pictures from './pictures.json'

const image=(src,w,h,loading='lazy')=>Object.assign(new Image(w,h),{src,alt:'',loading,decoding:'async'})
const size=(value,de)=>value.toFixed(2).replace('.',de?',':'.')
/** What hangs or stands in a hall, with the lines of its label. */
export function shown(id){
  const [kind,own]=id.includes(':')?id.split(':'):['piece',id]
  if(kind==='battle'){const b=battles.find(b=>b.id===own);return {thing:still(b),name:b.name,lines:[of(b.date),t('Table model','Tischmodell')],go:'#battlefields?battle='+own}}
  if(kind==='unit'){const m=landModels.find(m=>m.id===own);return {thing:image(landPicture(own),432,288),name:m.n,lines:[t('Model in 3D','Modell in 3D')],go:'#ships?ship='+own}}
  const p=pieces.get(own)
  if(p.kind==='march')return {thing:sheet(),name:p.name,lines:[of(p.what)]}
  if(p.kind==='object')return {thing:image(`./napoleon/museum/objects/${own}.webp`,...p.size),name:p.name,lines:[t('Object in 3D','Objekt in 3D')]}
  const [w,h]=pictures[own],thing=make('span','nmFrame'+(p.kind==='person'?' nmPortrait':''),image(`./napoleon/museum/${own}.webp`,w,h))
  thing.style.setProperty('--ratio',(w/h).toFixed(3))
  return {thing,name:p.name,lines:p.kind==='person'?[p.years,of(p.role)]:[of(p.painter),ofYear(p.year)]}
}
const ofYear=year=>year==='19th century'?t(year,'19. Jahrhundert'):year.replace('1840s',t('1840s','1840er Jahre')).replace('c. ',t('c. ','um '))
/** The page of a piece. visit(id) opens another one, home() goes back to its hall. */
export function piecePage(id,{visit,home,from}){
  const own=pieces.get(id),{hall,kind}=own,row=[...pieces.values()].filter(p=>p.hall===hall),at=row.findIndex(p=>p.id===id)
  const show=make('div','nmShow'),told=make('div','nmTold')
  // A marshal has his battles and marks below the portrait, and their result in short beside it.
  const line=()=>summary(id,()=>rated.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))
  let sum
  const rated=marshals.has(id)&&board(id,visit,()=>{const next=line();sum.replaceWith(next);sum=next})
  let live,ended=false
  function link(ref){
    const [what,to]=ref.split(':')
    if(what==='piece'){const p=pieces.get(to);return button('nmLink',()=>visit(to),createElement(p.kind==='person'?UserRound:Frame),of(p.name))}
    const [href,icon,words]=what==='battle'?['#battlefields?battle='+to,Swords,of(battles.find(b=>b.id===to).name)]:what==='unit'?['#ships?ship='+to,Shield,of(landModels.find(m=>m.id===to).n)]:['#art?work='+to,Frame,t('In the museum of art','Im Museum der Kunst')]
    return Object.assign(make('a','nmLink',createElement(icon),words),{href})
  }
  const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to.id),createElement(icon)),{title:of(to.name),ariaLabel:of(to.name)})
  const head=make('div','nmWays',button('nmHome',home,make('i','',String(hall.number)),of(hall.title)),make('span','spacer'),step(row[at-1],ArrowLeft),step(row[at+1],ArrowRight))
  told.append(head,make('h2','',of(own.name)))
  const links=[...own.links||[]].map(link),map=maps[id]
  if(map)links.push(Object.assign(make('a','nmLink',createElement(MapIcon),t('On the map','Auf der Karte')),{href:map}))
  if(kind==='march'){
    live=marchPage({link,button,from,arrows:[()=>createElement(ArrowLeft),()=>createElement(ArrowRight)]})
    show.append(live.show)
    told.append(make('p','nmWhat',of(own.what)),...live.told,make('div','nmLinks',...links),make('p','nmSource',t('The band is as wide as the army is large, light on the way there and dark on the way back. Numbers and temperatures are those of Minard, converted from degrees Réaumur. Historians now put the army at over 600,000 with all reserves. ','Das Band ist so breit, wie die Armee groß ist, hell auf dem Hinweg und dunkel auf dem Rückweg. Zahlen und Temperaturen sind die von Minard, umgerechnet aus Grad Réaumur. Heute rechnen Historiker mit über 600.000 Mann samt allen Reserven. ')))
  }else if(kind==='object'){
    const host=make('div','nmStage'),wait=make('div','nmWait',image(`./napoleon/museum/objects/${id}.webp`,...own.size,'eager'));host.append(wait);show.append(host)
    told.append(make('p','nmWhat',of(own.what)),make('p','',of(own.text)),make('div','nmLinks',...links),make('p','nmSource',of(own.note)))
    setTimeout(async()=>{
      try{
        const [{planeStage},{buildObject}]=await Promise.all([import('../planeStage.js'),import('./models.js')]),model=await buildObject(id)
        if(ended)return model.dispose()
        const stage=planeStage(host,model,{title:of(own.name),sub:of(own.what),label:of(own.name)+'. '+t('Model to turn','Modell zum Drehen')})
        stage.view(...model.look);wait.remove();live={dispose(){stage.dispose();model.dispose()}}
        if(model.send){
          const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,part=(i,words)=>button('',()=>{model.send(i,1);if(calm){model.run(9);stage.view(...model.look)}},createElement(RotateCw),words)
          show.append(make('div','nmKeys nmArms',part(1,t('One arm','Ein Arm')),part(0,t('Beam','Balken')),part(2,t('Other arm','Anderer Arm'))))
        }
      }catch(error){console.error(error)}
    },30)
  }else{
    const [w,h,file,author,licence]=pictures[id],large=kind==='work',thing=make('span','nmFrame large',image(large?`./napoleon/museum/large/${id}.avif`:`./napoleon/museum/${id}.webp`,w,h,'eager'))
    thing.style.setProperty('--ratio',(w/h).toFixed(3));show.append(thing)
    if(kind==='person')told.append(keyFacts([t('Lived','Lebte'),own.years],[t('Who','Wer'),of(own.role)]))
    else{const [high,wide]=own.size||[],de=t('','de');told.append(keyFacts([t('Painted by','Gemalt von'),of(own.painter)+', '+ofYear(own.year)],[t('Size','Größe'),own.size&&t(`${size(high)} × ${size(wide)} m`,`${size(high,de)} × ${size(wide,de)} m`)],[t('Today','Heute'),own.where&&of(own.where)]))}
    const from=Object.assign(make('a','',t('Wikimedia Commons','Wikimedia Commons'),createElement(ExternalLink)),{href:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),target:'_blank',rel:'noopener'})
    if(rated)told.append(sum=line())
    told.append(make('p','',of(own.text)),make('div','nmLinks',...links),make('p','nmSource',t('Picture: ','Bild: '),author?author+', ':'',licence==='Public domain'?t('public domain','gemeinfrei'):licence,', ',from))
  }
  const piece=make('article','nmPiece nm-'+kind,show,told),el=rated?make('div','nmRated',piece,rated):piece
  el.style.setProperty('--wall',hall.wall)
  return {el,dispose(){ended=true;live?.dispose()}}
}
