import {createElement,ExternalLink} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {years} from '../people.js'
import pictures from './pictures.json'

// What the pages of the museum share.
export const image=(src,w,h,loading='lazy')=>Object.assign(new Image(w,h),{src,alt:'',loading,decoding:'async'})
export const second=pair=>t(pair[0],pair[1]||pair[0])
// Small etchings: they hang as a sheet of paper in a mount, not in gold.
const prints=new Set(['minerva','sunrise'])
/** A framed picture of the museum. large is the fine one for its own page. */
export function framed(id,large){
  const [w,h]=pictures[id],el=make('span','amFrame'+(prints.has(id)?' amPrint':'')+(large?' large':''),image(large?`./aufklaerung/large/${id}.avif`:`./aufklaerung/${id}.webp`,w,h,large?'eager':'lazy'))
  el.style.setProperty('--ratio',(w/h).toFixed(3))
  return el
}
export const faceOf=p=>p.picture&&`./art/people/${p.id}.webp`
// Nobody drew them, as far as we know. A page with their name stands for them.
export const unseen={amo:'amo-title'}
/** A portrait in an oval, or the initials where no free portrait exists. */
export function oval(p,loading){
  const el=make('span','amOval',faceOf(p)?image(faceOf(p),240,320,loading):unseen[p.id]?image(`./aufklaerung/${unseen[p.id]}.webp`,...pictures[unseen[p.id]],loading):make('b','',of(p.name).split(/[\s-]+/).filter(w=>/^\p{Lu}/u.test(w)).map(w=>w[0]).join('').slice(0,3)))
  el.style.setProperty('--tone',p.colour)
  return el
}
export const lived=p=>p.dates?of(p.dates):years(p.born,p.died)
export const away=(href,words)=>Object.assign(make('a','',words,createElement(ExternalLink)),{href,target:'_blank',rel:'noopener'})
export const commons=file=>away('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),'Wikimedia Commons')
export const licensed=licence=>licence==='Public domain'?t('public domain','gemeinfrei'):licence
/** The line that names the maker, licence and file of a picture of the museum. */
export function credit(id){
  const [,,file,author,licence]=pictures[id]
  return make('p','amSource',t('Picture: ','Bild: '),author?author+', ':'',licensed(licence),', ',file.startsWith('https:')?away(file,'National Gallery of Art, Washington'):commons(file))
}
export const link=(href,icon,words)=>Object.assign(make('a','amLink',icon&&createElement(icon),words),{href})
export const eventLink=(year,name)=>'#history?event='+encodeURIComponent(year+' '+name)
/** A small portrait with a name that leads to the page of a person. */
export const chip=(p,open,note)=>button('amChip',open,oval(p),make('span','',of(p.name),note&&make('small','',note)))
/** Something told, folded up: year, title, text, source, and the way to the globe. */
export function tale({year,name,text,credit,url,sure=0},href){
  const about=make('p','',of(text),sure&2?t(' (Told later, not certain.)',' (Später erzählt, nicht gesichert.)'):'')
  const from=make('small','',away(url,credit));if(href)from.prepend(Object.assign(make('a','',t('On the globe','Auf dem Globus')),{href}),' · ')
  return make('details','amTale',make('summary','',make('b','',(sure&1?t('c. ','um '):'')+years(year)),make('span','',of(name))),about,from)
}
