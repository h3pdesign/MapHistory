import {createElement,ArrowLeft,ArrowRight,ChartNoAxesColumn,ExternalLink,Frame,Map as MapIcon,Ship,UserRound} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {keyFacts,unfold} from '../museum.js'
import {chart,comparison,drawable,legend,numbers,tiles} from './charts.js'
import {pieces,ways} from './halls.js'
import pictures from './pictures.json'
import {sources} from './sources.js'

const image=(src,w,h,loading='lazy')=>Object.assign(new Image(w,h),{src,alt:'',loading,decoding:'async'})
const shipNames={fredensborg:'Fredensborg',whydah:'Whydah'}
const frame=(id,large,person)=>{
  const [w,h]=pictures[id],thing=make('span','stFrame'+(person?' stPortrait':'')+(large?' large':''),image(large&&!person?`./slavetrade/large/${id}.avif`:`./slavetrade/${id}.webp`,w,h,large?'eager':'lazy'))
  thing.style.setProperty('--ratio',(w/h).toFixed(3))
  return thing
}
/** The sheet of a figure for the wall: small, with its title. */
function sheet({figure}){
  const {id,kind}=figure,body=drawable(figure)?make('div'):null
  if(body)body.innerHTML=chart(figure,540).replaceAll('tabindex="0" ','')
  const el=make('span','stSheet st-'+kind,body||(kind==='table'?comparison(figure,5):kind==='tiles'?tiles({tiles:figure.tiles.slice(0,4)}):image(`./slavetrade/${id}.webp`,1200,900)))
  el.setAttribute('aria-hidden','true')
  return el
}
/** What hangs or stands in a hall, with the lines of its label. */
export function shown(id){
  if(id.startsWith('ship:')){const ship=id.slice(5);return {thing:image(`./ships/models/${ship}.webp`,432,288),name:[shipNames[ship],shipNames[ship]],lines:[t('Slave ship, model in 3D','Sklavenschiff, Modell in 3D')],go:'#ships?ship='+ship}}
  const p=pieces.get(id)
  if(p.kind==='figure')return {thing:sheet(p),name:p.name,lines:[of(p.what)]}
  return {thing:frame(id,false,p.kind==='person'),name:p.name,lines:p.kind==='person'?[of(p.years),of(p.role)]:[of(p.painter),of(p.year)]}
}
/** The words of an enslaved person or a witness: [words, who], as a quotation. */
export const quotation=(words,who)=>make('blockquote','stVoice',make('p','',t('“','„')+of(words)+t('”','“')),make('cite','',t(who[0],who[1]||who[0])))
/** A row of links, as they are written in halls.js. visit(id) opens a piece of this museum. */
export const linked=(refs,visit)=>refs.map(ref=>{
  const [what,to]=ref.split(':')
  if(what==='piece'){const p=pieces.get(to);return button('stLink',()=>visit(to),createElement({person:UserRound,work:Frame,figure:ChartNoAxesColumn}[p.kind]),of(p.name))}
  const [href,words]=what==='ship'?['#ships?ship='+to,[shipNames[to],shipNames[to]]]:ways[to],[path,event]=href.split('event=')
  return Object.assign(make('a','stLink',createElement(what==='ship'?Ship:href.startsWith('#napoleon')?UserRound:MapIcon),of(words)),{href:event?path+'event='+encodeURIComponent(event):href})
})
/** The words of a mark below the pointer or in the keyboard's focus. */
function tips(host){
  const tip=make('div','stTip');tip.hidden=true;host.append(tip)
  const at=(target,x,y)=>{
    const words=target?.closest?.('[data-tip]')?.dataset.tip
    tip.hidden=!words
    if(!words)return
    tip.textContent=words
    const box=host.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
    tip.style.left=Math.max(4,Math.min(box.width-w-4,x-box.left-w/2))+'px'
    tip.style.top=(y-box.top-h-14<0?y-box.top+20:y-box.top-h-14)+'px'
  }
  host.addEventListener('pointermove',e=>at(e.target,e.clientX,e.clientY))
  host.addEventListener('pointerdown',e=>at(e.target,e.clientX,e.clientY))
  host.addEventListener('pointerleave',()=>tip.hidden=true)
  host.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;const b=e.target.getBoundingClientRect();at(e.target,b.left+b.width/2,b.top)})
  host.addEventListener('focusout',()=>tip.hidden=true)
}
const cited=ids=>ids.flatMap((id,i)=>{const {name,url}=sources.get(id);return [i?'; ':'',Object.assign(make('a','',name,createElement(ExternalLink)),{href:url,target:'_blank',rel:'noopener'})]})
/** The page of a piece. visit(id) opens another one, home() goes back to its hall. */
export function piecePage(id,{visit,home}){
  const own=pieces.get(id),{hall,kind,figure}=own,row=[...pieces.values()].filter(p=>p.hall===hall),at=row.findIndex(p=>p.id===id)
  const show=make('div','stShow'),told=make('div','stTold')
  let live
  const step=(to,icon)=>to&&Object.assign(button('icon',()=>visit(to.id),createElement(icon)),{title:of(to.name),ariaLabel:of(to.name)})
  told.append(make('div','stWays',button('stHome',home,make('i','',String(hall.number)),of(hall.title)),make('span','spacer'),step(row[at-1],ArrowLeft),step(row[at+1],ArrowRight)),make('h2','',of(own.name)))
  const links=make('div','stLinks',...linked(own.links,visit))
  if(kind==='figure'){
    const paper=make('div','stPaper');show.append(paper)
    told.append(make('p','stWhat',of(own.what)))
    if(figure.kind==='map'){
      import('./flows.js').then(({flowMap})=>{if(!live){live=flowMap();paper.classList.add('stWide');paper.append(live.el);tips(paper)}}).catch(error=>console.error(error))
    }else if(drawable(figure)){
      const plate=make('div','stPlate'),key=legend(figure);paper.append(...[key,plate].filter(Boolean));tips(paper)
      let last=0
      const watch=new ResizeObserver(()=>{const w=Math.floor(plate.clientWidth);if(w&&w!==last){last=w;plate.innerHTML=chart(figure,w)}})
      watch.observe(plate);live={dispose(){watch.disconnect()}}
    }else paper.append(figure.kind==='table'?make('div','stSlide',comparison(figure)):tiles(figure))
    told.append(make('p','',of(own.text)))
    const table=numbers(figure)
    if(table)told.append(Object.assign(unfold(figure.kind==='lanes'?t('All laws as a list','Alle Gesetze als Liste'):t('All numbers as a table','Alle Zahlen als Tabelle'),make('div','stSlide',table)),{open:figure.kind==='lanes'}))
    told.append(links,unfold(t('Sources','Quellen'),make('p','stSource',...cited(own.from))))
  }else{
    const [,,file,author,licence]=pictures[id],by=own.author||author
    show.append(frame(id,true,kind==='person'))
    told.append(kind==='person'?keyFacts([t('Lived','Lebte'),of(own.years)],[t('Who','Wer'),of(own.role)]):keyFacts([t('Made by','Geschaffen von'),of(own.painter)],[t('When','Wann'),of(own.year)],[t('Today','Heute'),own.where&&of(own.where)]),make('p','',of(own.text)))
    if(own.quote)told.append(quotation(own.quote,[own.name[0],own.name[1]]))
    const from=Object.assign(make('a','','Wikimedia Commons',createElement(ExternalLink)),{href:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),target:'_blank',rel:'noopener'})
    told.append(links,make('p','stSource',t('Picture: ','Bild: '),by?by+', ':'',/^(Public domain|No restrictions)$/.test(licence)?t('public domain','gemeinfrei'):licence,', ',from,own.from.length?[make('br'),t('Sources: ','Quellen: '),...cited(own.from)]:''))
  }
  const el=make('article','stPiece st-'+kind,show,told)
  el.style.setProperty('--wall',hall.wall)
  return {el,dispose(){live?live.dispose():live={dispose(){}}}}
}
