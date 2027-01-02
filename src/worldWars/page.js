import {createElement,ArrowLeft,ArrowRight,ExternalLink,Map as MapIcon} from 'lucide'
import {battles} from '../battles/index.js'
import {still} from '../battleMuseum/page.js'
import {planeModels} from '../airRegister.js'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts} from '../museum.js'
import {landModels,landPicture} from '../land/register.js'
import {pieces} from './halls.js'
import pictures from './pictures.json'

const image=(src,w,h,loading='lazy')=>Object.assign(new Image(w,h),{src,alt:'',loading,decoding:'async'})
// Years as they stand in works.js, with the English words in front of some of them.
export const yearOf=year=>year.replace('c. ',t('c. ','um ')).replace('before ',t('before ','vor ')).replace(/^(\d+)s$/,(all,y)=>t(all,y+'er Jahre'))
const licenceOf=licence=>licence==='Public domain'?t('public domain','gemeinfrei'):licence
/** Whether a picture is small, with no large file. */
export const small=id=>pictures[id][0]<=460&&pictures[id][1]<=560
function frame(id,large){
  const [w,h]=pictures[id],little=small(id),el=make('span','wwFrame'+(little?' wwPortrait':'')+(large?' large':''),image(large&&!little?`./worldwars/museum/large/${id}.avif`:`./worldwars/museum/${id}.webp`,w,h,large?'eager':'lazy'))
  el.style.setProperty('--ratio',(w/h).toFixed(3))
  return el
}
/** What hangs or stands in a hall, with the lines of its label. */
export function shown(id){
  const [kind,own]=id.includes(':')?id.split(':'):['piece',id]
  if(kind==='battle'){const b=battles.find(b=>b.id===own);return {thing:still(b),name:b.name,lines:[of(b.date),t('Table model','Tischmodell')],go:'#battlefields?battle='+own}}
  if(kind==='unit'){const m=landModels.find(m=>m.id===own);return {thing:image(landPicture(own),432,288),name:m.n,lines:[t('Model in 3D','Modell in 3D')],go:'#ships?ship='+own}}
  if(kind==='plane'){const p=planeModels.find(p=>p.id==='air-'+own);return {thing:image(p.picture,432,288),name:p.n,lines:[of(p.type),t('Model in 3D','Modell in 3D')],go:'#ships?ship=air-'+own}}
  const p=pieces.get(own)
  return {thing:frame(own),name:p.name,lines:[yearOf(p.year)]}
}
/** The page of a picture. visit(id) opens another one, home() goes back to its hall. */
export function piecePage(id,{visit,home}){
  const own=pieces.get(id),{hall}=own,at=hall.hang.indexOf(id),[,,file,author,licence]=pictures[id]
  const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to),createElement(icon)),{title:of(pieces.get(to).name),ariaLabel:of(pieces.get(to).name)})
  const from=Object.assign(make('a','','Wikimedia Commons',createElement(ExternalLink)),{href:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),target:'_blank',rel:'noopener'})
  const picture=frame(id,true)
  picture.firstChild.alt=of(own.name)
  const el=make('article','wwPiece',make('div','wwShow',picture),make('div','wwTold',
    make('div','wwWays',button('wwHome',home,make('i','',String(hall.number)),of(hall.title)),make('span','spacer'),step(hall.hang[at-1],ArrowLeft),step(hall.hang[at+1],ArrowRight)),
    make('h2','',of(own.name)),author?keyFacts([t('When','Wann'),yearOf(own.year)],[t('Picture by','Bild von'),author]):make('p','wwWhat',yearOf(own.year)),make('p','',of(own.text)),
    own.event&&Object.assign(make('a','wwLink',createElement(MapIcon),t('On the map','Auf der Karte')),{href:'#history?event='+encodeURIComponent(own.event)}),
    make('p','wwSource',t('Picture: ','Bild: '),author?author+', ':'',licenceOf(licence),', ',from)))
  el.style.setProperty('--wall',hall.wall)
  return el
}
