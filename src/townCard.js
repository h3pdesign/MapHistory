import {language} from './i18n.js'
import {read} from './vectorMap.js'

// What a click or tap on a town or site of a drawn map opens. While a map draws, it adds a mark for each
// place to view.towns through town() in vectorMap.js. The dates and the names of today come from
// public/places, one file for each field of ten degrees. scripts/places.py describes its records.
const t=(en,de)=>language==='de'?de:en
const cells=new Map()
function pair(p){
  const [en,de]=p.names||(Array.isArray(p.name)?p.name:[p.name||p.en,p.de])
  return [en,de||en]
}

const found=mark=>mark&&{mark,about:{names:pair(mark.place),dates:['',''],colour:'#994c17',place:mark.place},theme:mark.theme}
// The town under a point on the screen, or none: its name counts as well as its dot.
export function townAt(towns,x,y,reach){
  let best,least=reach
  for(const mark of towns){
    if(!mark.drawn)continue
    const {box}=mark,on=box&&x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3]
    const far=on?0:Math.max(0,Math.hypot(x-mark.x,y-mark.y)-mark.r)
    if(far<least||far===0&&!best){best=mark;least=far}
  }
  return found(best)
}
// The town that the marker of an event covers: the one with the name of the event's place, or else the nearest.
export function townUnder(towns,{x,y,half,names}){
  let best,least=half+4
  for(const mark of towns){
    const far=Math.hypot(x-mark.x,y-mark.y)
    if(far>half+4)continue
    const score=pair(mark.place).some(name=>names.includes(name))?far-1e3:far
    if(score<least){best=mark;least=score}
  }
  return found(best)
}
// The record of a place: the nearest one of the same name, or the nearest at the same spot.
export function match(records,[lon,lat],names){
  let same,here,wide
  const flat=Math.cos(lat*Math.PI/180)
  for(const record of records){
    const far=Math.hypot((record[0]-lon)*flat,record[1]-lat)
    if(far>.15)continue
    if(names.includes(record[2])){
      if(far<.02&&far<(same?.far??1))same={far,record}
      if(far<(wide?.far??1))wide={far,record}
    }else if(far<.01&&far<(here?.far??1))here={far,record}
  }
  return (same||here||wide)?.record
}
export function townRecord(place){
  const [east,lat]=place.points,lon=((east+180)%360+360)%360-180,id=Math.floor(lon/10)+'_'+Math.floor(lat/10)
  if(!cells.has(id))cells.set(id,read('places/'+id).catch(()=>{cells.delete(id);return []}))
  return cells.get(id).then(records=>match(records,[lon,lat],pair(place)))
}

const order=n=>t(n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),n+'.')
const era=y=>y<0?t(' BCE',' v. Chr.'):''
function when([kind,year,precision,about]){
  // A decade before our era reads better as a round year.
  if(precision===8&&year<0)return when([kind,year,9,1])
  const y=Math.abs(year)
  if(kind==='s')return year<0&&precision>0?y+era(year)+t(' to ',' bis ')+precision+t(' CE',' n. Chr.'):y+'–'+Math.abs(precision)+era(precision)
  const text=precision===6?order(Math.ceil(y/1000))+t(' millennium',' Jahrtausend'):precision===7?order(Math.ceil(y/100))+t(' century',' Jahrhundert'):precision===8?Math.floor(y/10)*10+t('s','er Jahre'):String(y)
  return (about?t('about ','etwa '):'')+text+era(year)
}
const kinds={
  f:['Founded','Gegründet'],h:['Inhabited since','Besiedelt seit'],m:['First recorded','Erste Erwähnung'],
  d:['Dates from','Stammt von'],e:['Founded or first recorded','Gegründet oder erstmals erwähnt'],r:['Town rights','Stadtrecht'],
  s:['Known from the period','Bekannt aus der Zeit'],b:['Existed by','Bestand spätestens']
}
const lands={}
const country=code=>{
  if(!code)return ''
  lands[language]??=new Intl.DisplayNames([language],{type:'region'})
  return lands[language].of(code)
}
function now([state,en,de,code]){
  const name=t(en,de||en),land=country(code),at=[name,land].filter(Boolean).join(', ')
  if(state==='l')return at
  if(state==='a')return t('The site is called ','Der Ort heißt heute ')+at
  if(state==='n')return t('Near ','Nahe ')+at
  if(state==='r')return t('No longer exists. ','Besteht nicht mehr. ')+(name?t('Ruins at or near ','Ruinen bei ')+at:land&&t('Ruins in ','Ruinen in ')+land)
  return land
}
// One line for the hint under the mouse.
export function townLine(record){
  const first=record?.[3][0]
  return first?t(...kinds[first[0]])+' '+when(first):t('Founding date not known','Gründungsdatum nicht bekannt')
}
const books={
  g:['Phoenicians, Greek colonies and Carthage','Phönizier, griechische Kolonien und Karthago','phoenicians-greek-colonies-and-carthage'],
  o:['Arctic and Antarctica','Arktis und Antarktis','arctic-and-antarctica'],d:['MapHistory','MapHistory','history-of-the-world'],
  i:['Road book of Villuga, 1546','Straßenbuch von Villuga, 1546'],h:['Gough Map, about 1370','Gough-Karte, um 1370'],t:['List of medieval towns, about 1300','Liste mittelalterlicher Städte, um 1300']
}
function source(code){
  if(code.startsWith('https'))return [new URL(code).hostname.replace(/^www\./,''),code]
  const id=code.slice(1)
  return {Q:['Wikidata','https://www.wikidata.org/wiki/'+code],p:['Pleiades','https://pleiades.stoa.org/places/'+id],v:['Viabundus','https://doi.org/10.5281/zenodo.25012263'],e:['Open Domesday','https://opendomesday.org/place/'+id+'/']}[code[0]]||[t(...books[code]),books[code][2]&&'https://github.com/h3pdesign/MapHistory#'+books[code][2]]
}
export async function townCard(section,{about}){
  const make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
  const facts=make('dl','','townFacts'),foot=make('div','','townSources')
  section.style.setProperty('--tone',about.colour)
  section.append(make('h2',t(...about.names)),facts,foot)
  facts.textContent='…'
  const record=await townRecord(about.place)
  if(!section.isConnected)return
  const dates=record?.[3]||[],row=(name,text)=>facts.append(make('dt',name),make('dd',text))
  facts.textContent=''
  if(!dates.some(([kind])=>'fhmed'.includes(kind)))row(t('Founded','Gegründet'),t('Not known','Nicht bekannt'))
  for(const date of dates)row(t(...kinds[date[0]]),when(date))
  const today=record?now(record[4]):''
  if(today)row(t('Today','Heute'),today)
  const seen=new Set()
  for(const [,,,,code] of dates){
    const [name,link]=source(code)
    if(seen.has(name+link))continue
    seen.add(name+link)
    const entry=make(link?'a':'span',name+(link?' ↗':''))
    if(link){entry.href=link;entry.target='_blank';entry.rel='noopener'}
    foot.append(seen.size>1?' · ':t('Source: ','Quelle: '),entry)
  }
}
