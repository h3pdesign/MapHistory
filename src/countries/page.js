import {createElement,ArrowDown,ArrowLeft,ArrowRight,ExternalLink,Map as MapIcon} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts,unfold} from '../museum.js'
import {turnable} from './turn.js'

// The page of one exhibit in a museum of a country: its picture, text, facts, where to go on, what is uncertain and the sources.
export const yearOf=year=>typeof year==='string'?year.replace('c. ',t('c. ','um ')).replace(' BCE',t(' BCE',' v. Chr.')):of(year)
const licenceOf=licence=>licence==='Public domain'?t('public domain','gemeinfrei'):licence
export const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
const outside=(href,...words)=>Object.assign(link('',href,...words,createElement(ExternalLink)),{target:'_blank',rel:'noopener'})
export const isSmall=([w,h])=>w<=460&&h<=560
/** The picture of an exhibit in its frame. Things cut out of their photograph have none. */
export function frame(country,id,large){
  const [w,h,,,,cut]=country.pictures[id]
  if(cut&&country.boxed?.(id))return country.boxed(id)
  if(cut)return Object.assign(new Image(w,h),{className:'cmCut'+(large?' large':''),src:`./countries/${country.id}/${large?`large/${id}.avif`:id+'.webp'}`,alt:'',loading:large?'eager':'lazy',decoding:'async'})
  const little=isSmall([w,h]),el=make('span','cmFrame'+(little?' cmPortrait':'')+(large?' large':''))
  el.append(Object.assign(new Image(w,h),{src:`./countries/${country.id}/${large&&!little?`large/${id}.avif`:id+'.webp'}`,alt:'',loading:large?'eager':'lazy',decoding:'async'}))
  el.style.setProperty('--ratio',(w/h).toFixed(3))
  return el
}
/** own: the exhibit with its hall. row: the ids of the exhibits of that hall that have a page. visit(id) opens another one, home() goes back to the hall.
 *  The page of a thing in 3D has stop(), which ends its stage. */
export function piecePage(country,own,{row,pieces,visit,home}){
  const {hall,id}=own,at=row.indexOf(id),[,,file,author,licence,cut]=country.pictures[id]
  const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to),createElement(icon)),{title:of(pieces.get(to).name),ariaLabel:of(pieces.get(to).name)})
  // A museum may show a thing in its own way, such as a coin that turns.
  const picture=country.show?.(own)||frame(country,id,true),image=picture.querySelector('img')||picture
  if(image.tagName==='IMG')image.alt=of(own.name)
  if(image.width>image.height*1.8)image.classList.add('cmSlab')
  const turn=own.model&&turnable(country,own,picture)
  const links=(own.links||[]).map(([words,href])=>link('cmLink',href,of(words),createElement(ArrowRight)))
  if(own.event)links.unshift(link('cmLink','#history?event='+encodeURIComponent(own.event),createElement(MapIcon),t('On the map','Auf der Karte')))
  const text=own.stone&&country.reading(own)
  const el=make('article','cmPiece',make('div','cmShow',turn?turn.el:picture),make('div','cmTold',
    make('div','cmWays',button('cmHome',home,make('i','',String(hall.number)),of(hall.title)),make('span','spacer'),step(row[at-1],ArrowLeft),step(row[at+1],ArrowRight)),
    make('h2','',of(own.name)),keyFacts([t('When','Wann'),yearOf(own.year)],[t('What','Was'),own.what&&of(own.what)],[own.what?t('Origin and size','Herkunft und Maße'):t('What and where','Was und wo'),own.place&&of(own.place)],own.today?[t('Today','Heute'),of(own.today)]:[t('Where','Wo'),own.where&&of(own.where)]),make('p','',of(own.text)),
    own.stone&&button('cmLink cmToText',()=>text.scrollIntoView({behavior:'smooth'}),t('Read the inscription','Die Inschrift lesen'),createElement(ArrowDown)),
    links.length>0&&make('div','cmLinks',links),
    own.unsure&&unfold(t('What is uncertain','Was unsicher ist'),make('p','',of(own.unsure))),
    own.source&&unfold(t('Sources','Quellen'),make('p','cmSource',...own.source.flatMap(([name,href],i)=>[i?', ':'',outside(href,name)]))),
    make('p','cmSource',t('Picture: ','Bild: '),file?[author?author+', ':'',licenceOf(licence),', ',own.shot?outside(own.shot[1],own.shot[0]):outside('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),'Wikimedia Commons'),cut&&t('. Background removed.','. Hintergrund entfernt.')]:t('model of this site','Modell dieser Seite'))))
  el.style.setProperty('--wall',hall.wall)
  el.stop=turn?.stop
  if(!text)return el
  const both=make('div','cmWithText',el,text)
  both.style.setProperty('--wall',hall.wall)
  return both
}
