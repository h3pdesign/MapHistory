import './scienceHalls.css'
import {ArrowLeft,ArrowRight,createElement} from 'lucide'
import {language} from './i18n.js'
import {hall} from './museum.js'
import {links} from './links.js'
import {museums} from './museums.js'
import {wings} from './scienceWings.js'
import {yearName} from './civilisationYears.js'
import {cultures,fields,leads,periods} from './scienceData.js'

// The halls in which the collection of the science section stands: a wing with a gate for each culture, and rooms by period. Things stand on
// plinths without their ground, paintings hang in gilt frames, prints and pages in dark ones. scripts/science_cut.py prepares the pictures.
const t=(en,de)=>language==='de'?de:en,of=pair=>t(...pair)
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  el.append(...parts.flat().filter(x=>x||x===0))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const link=(name,href,...parts)=>Object.assign(make('a',name,...parts),{href})
export const wingOf=id=>wings[id]
const frieze=id=>{
  const [wide,drawing]=wings[id].frieze,el=make('span','sciFrieze')
  el.style.setProperty('--tile',`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="24" fill="none" stroke="#000" stroke-width="1.8">${drawing}</svg>`)}")`)
  el.setAttribute('aria-hidden','true')
  return el
}
// #rrggbb with a share of another colour.
export const mix=(a,b,share)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-share)+parseInt(b.slice(i,i+2),16)*share).toString(16).padStart(2,'0')).join('')
// The walls of the whole collection, one for each period.
const rooms=['#8a6b3c','#33638c','#93432f','#2c6a5c','#7a5a2c','#4d5b86','#6b3f52','#41535f','#3c5a4a']
export const wallFor=(row,shown={})=>shown.culture?wings[shown.culture].wall:row?wings[row[3]].wall:'#53655c'

/** What an entry shows: {kind, src, large, ratio}. Kinds stand in scripts/science_cut.py, d is a drawing. */
export function pictureOf(row){
  const shown=row[20],name=(row[4]||'').slice(8,-5)
  if(shown){
    const [kind,wide,high,path,large]=shown,ratio=wide/high
    if(kind==='m')return {kind:path.endsWith('.svg')?'d':'m',src:'./'+path,ratio}
    if(kind==='f'||kind==='s')return {kind,src:'./'+row[4],ratio,photo:true,name}
    return {kind,src:`./science/cut/${name}.webp`,large:large&&`./science/cut/large/${name}.avif`,ratio,photo:true,name}
  }
  return row[18]?{kind:'d',src:'./'+row[18],ratio:4/3}:null
}
export const frames=year=>year<1600?' old':year<1720?' dark':year>1789?' late':''
/** The picture of an entry as it stands or hangs in a museum, with --ratio for its size. */
export function thingOf(row,loading='lazy'){
  const own=pictureOf(row)
  if(!own)return make('span','sciThing none',createElement(fields.find(({id})=>id===row[2]).icon))
  const image=Object.assign(make('img'),{src:own.src,alt:'',loading,decoding:'async'})
  const el=make('span',`sciThing kind-${own.kind}${own.kind==='f'?frames(row[0]):''}`,image)
  el.style.setProperty('--ratio',own.ratio.toFixed(3))
  return el
}
const stands=own=>!own||'cmd'.includes(own.kind)
const badge=({icon,colour,name})=>{
  const el=make('i','sciSign',createElement(icon))
  el.style.background=colour.match(/#\w+/)[0]
  el.title=of(name)
  return el
}
/** One entry on show, with its label. */
function piece(row,open,grand){
  const de=language==='de',field=fields.find(({id})=>id===row[2]),onFloor=stands(pictureOf(row))
  const label=make('span','exhibitLabel',make('small','sciDate',badge(field),yearName(row[0],row[6],de)),make('strong','',t(row[1],row[5])),row[15].length?make('small','',row[15].map(of).join(', ')):null)
  const thing=thingOf(row)
  thing.classList.add('exhibitThing')
  return {onFloor,el:button('exhibit'+(grand?' sciGrand':''),()=>open(row),thing,label)}
}
export const elsewhere=new Set(['egyptian','mesopotamian','persian','indian','chinese','islamic','maya'])
/** The rooms of these entries: [period, entries]. In the halls of a culture a period with few of them joins its neighbour. */
export function roomsOf(rows,culture){
  const list=periods.map(([from,to],i)=>[i,rows.filter(([year])=>year>=from&&year<=to)]).filter(([,own])=>own.length)
  if(!culture)return list
  const joined=[]
  for(const [i,own] of list){
    const last=joined.at(-1)
    if(last&&(own.length<4||last[1].length<4)){
      if(own.length>last[2])Object.assign(last,[i,,own.length])
      last[1]=[...last[1],...own]
    }else joined.push([i,own,own.length])
  }
  return joined
}
/** The room of one period. rows are its entries, all of them or the first; more leads to the rest, years are those of its first and last entry. */
export function periodHall(i,rows,{open,shown,count,number,more,lead,years}){
  const de=language==='de',[from,to,name,text]=periods[i],field=fields.find(({id})=>id===shown.field)
  const wall=shown.culture?mix(wings[shown.culture].wall,number%2?'#ffffff':'#101820',number%2?.05:.12):field?mix(field.colour.match(/#\w+/)[0],'#26312f',number%2?.42:.52):rooms[i]
  const parts=rows.map(row=>piece(row,open,lead&&row[1]===leads[i]))
  const span=(years||[from,i<periods.length-1&&to]).map(year=>year===false?t('today','heute'):yearName(year,true,de)).filter((x,j,all)=>!j||x!==all[0]).join(' – ')
  const total=count===1?t('1 entry','1 Eintrag'):t(`${count} entries`,`${count} Einträge`)
  // The periods are named after Greece, Rome and Europe. The halls of the older cultures elsewhere are headed by their years,
  // and so is a room that reaches far beyond the period it is named after.
  const own=elsewhere.has(shown.culture)||years&&(years[0]<from-200||years[1]>to+100)
  const el=hall({number,title:own?span:of(name),dates:own?total:`${span} · ${total}`,text:own?'':of(text),wall,light:false,
    hanging:parts.filter(own=>!own.onFloor).map(own=>own.el),standing:parts.filter(own=>own.onFloor).map(own=>own.el)})
  el.classList.add('sciGallery')
  if(shown.culture)el.prepend(frieze(shown.culture))
  if(more)el.querySelector('.hallHead').append(button('sciMoreOf',more,t(`Show all ${count}`,`Alle ${count} zeigen`)))
  return el
}

export const chosen=(rows,id)=>{
  const want=wings[id].piece,own=rows.filter(row=>row[3]===id)
  if(typeof want==='string'&&want.endsWith('.webp'))return {src:'./'+want}
  return own.find(row=>typeof want==='string'?row[1]===want:want.test(row[1])&&stands(pictureOf(row)))||own.find(row=>stands(pictureOf(row)))||own[0]
}
function niche(rows,id,loading){
  const own=chosen(rows,id),thing=own.src?make('span','sciThing kind-m',Object.assign(make('img'),{src:own.src,alt:'',loading,decoding:'async'})):thingOf(own,loading)
  return make('span','sciNiche of-'+id,thing)
}
/** The gates of all cultures. enter(id) goes through one. */
export function gates(rows,enter,current){
  const box=make('div','',cultures.map(({id,name})=>{
    const count=rows.filter(row=>row[3]===id).length
    const el=button('sciGate',()=>enter(id),frieze(id),niche(rows,id,'lazy'),make('strong','',of(name)),make('small','',count===1?t('1 entry','1 Eintrag'):t(`${count} entries`,`${count} Einträge`)))
    el.style.setProperty('--wall',wings[id].wall)
    if(id===current)el.setAttribute('aria-current','true')
    return el
  }))
  return make('section','sciGates',make('h2','',t('Halls of the cultures','Säle der Kulturen')),make('p','',t('Thirteen halls, each in the colours of its culture. They hold the same discoveries as the halls of the fields, sorted by those who made them.','Dreizehn Säle, jeder in den Farben seiner Kultur. Sie zeigen dieselben Entdeckungen wie die Säle der Gebiete, geordnet nach denen, die sie machten.')),box)
}
/** The entrance of the wing, or of one culture. */
export function front(rows,id){
  const de=language==='de'
  if(!id){
    const three=['chinese','egyptian','greek','roman','african'].map(own=>niche(rows,own,'eager'))
    const el=make('div','sciFront all',make('div','',make('div','sciFrontText',make('small','',t('Museum of science','Museum der Wissenschaft')),make('h2','',t('Knowledge of the cultures','Wissen der Kulturen')),
      make('p','',t('Nobody invented science alone. Babylon counted the nights, India gave us zero, Alexandria measured the Earth, Baghdad translated and tested, and each built on the others. Every culture has a hall of its own here.','Niemand hat die Wissenschaft allein erfunden. Babylon zählte die Nächte, Indien gab uns die Null, Alexandria maß die Erde, Bagdad übersetzte und prüfte, und jeder baute auf den anderen auf. Hier hat jede Kultur ihren eigenen Saal.')),
      make('p','sciMore',link('',links.civilisations,t('Their technology compared','Ihre Technik im Vergleich')),link('',links.history+'?area=ś',t('On the map','Auf der Karte')))),make('div','sciRow',three)))
    return el
  }
  const culture=cultures.find(own=>own.id===id),own=rows.filter(row=>row[3]===id),first=chosen(rows,id)
  // Two more pieces stand beside the first one, from the beginning and the end of the hall.
  const others=own.filter(row=>row!==first&&['c','m'].includes(pictureOf(row)?.kind)),beside=[others[0],others.at(-1)].filter((row,i,all)=>row&&all.indexOf(row)===i)
  const years=[own[0][0],own.at(-1)[0]].map(year=>yearName(year,true,de))
  const el=make('div','sciFront',frieze(id),make('div','',make('div','sciFrontText',make('small','',`${years.join(' – ')} · ${t(`${own.length} entries`,`${own.length} Einträge`)}`),make('h2','',of(culture.name)),make('p','',of(culture.text)),
    make('p','sciMore',(culture.links||[]).map(([href,...name])=>link('',href,of(name))),culture.civ?link('','#civilisations?civ='+culture.civ,t('Their technology compared with others','Ihre Technik im Vergleich mit anderen')):null)),
    make('div','sciRow',beside[0]?thingOf(beside[0],'eager'):null,niche(rows,id,'eager'),beside[1]?thingOf(beside[1],'eager'):null)))
  el.style.setProperty('--wall',wings[id].wall)
  return el
}
/** Behind the last room: ways into the other museums, and the halls before and after. */
export function onward(id,enter){
  const at=cultures.findIndex(own=>own.id===id),step=(to,icon)=>button('sciNextHall',()=>enter(to.id),icon===ArrowLeft?createElement(icon):null,of(to.name),icon===ArrowRight?createElement(icon):null)
  return make('section','sciOnward',make('h2','',t('On into other museums','Weiter in andere Museen')),
    make('div','sciWaysOut',wings[id].ways.map(([museum,href,...name])=>{
      const own=museums.find(one=>one.id===museum)||{image:`start/${museum}.webp`,name:['Orbiseum','Orbiseum']}
      return link('',href,Object.assign(make('img'),{src:'./'+own.image,alt:'',loading:'lazy',decoding:'async',width:320,height:200}),make('span','',make('strong','',of(name)),make('small','',of(own.name))))
    })),
    make('div','sciSteps2',step(cultures.at(at-1),ArrowLeft),step(cultures[(at+1)%cultures.length],ArrowRight)))
}
