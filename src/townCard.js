import {language} from './i18n.js'
import {read} from './vectorMap.js'
import {openLink} from './links.js'
import {planOf,siteOf} from './plans.js'

// What a click or tap on a town or site of a drawn map opens. While a map draws, it adds a mark for each
// place to view.towns through town() in vectorMap.js. The dates and the names of today come from
// public/places, one file for each field of ten degrees. scripts/places.py describes its records.
const t=(en,de)=>language==='de'?de:en
const cells=new Map()
function pair(p){
  const [en,de]=p.names||(Array.isArray(p.name)?p.name:[p.name||p.en,p.de])
  return [en,de||en]
}

// What a site is. A place of the drawn towns has no sort.
const sorts={
  s:['Prehistoric site','Vorgeschichtliche Stätte'],d:['Archaeological site','Archäologische Fundstätte'],b:['Broch, a round tower of the Iron Age','Broch, ein Rundturm der Eisenzeit'],
  H:['Hillfort','Wallburg'],c:['Castle or palace','Burg oder Schloss'],a:['Church or abbey','Kirche oder Kloster'],B:['Cathedral or great church','Dom oder große Kirche'],
  f:['Roman fort or town','Römisches Lager oder römische Stadt'],i:['Mine, works or engineering','Bergwerk, Fabrik oder Ingenieurbau'],k:['Royal or Pictish site','Königssitz oder Stätte der Pikten'],
  g:['Early centre of power or trade','Frühes Zentrum von Macht oder Handel'],r:['Viking ring fortress','Ringburg der Wikinger'],t:['Temple or sacred building','Tempel oder heiliger Bau'],n:['Tomb or cemetery','Grab oder Friedhof'],
  y:['Pyramid','Pyramide'],z:['Ziggurat','Zikkurat'],p:['Palace or residence','Palast oder Residenz'],F:['Fortress','Festung'],q:['Quarry or mine','Steinbruch oder Bergwerk'],h:['Harbour','Hafen'],o:['Oasis','Oase'],
  x:['Ruins','Ruinen'],e:['Edict of Ashoka','Edikt des Ashoka'],w:['Holy place','Heiliger Ort'],R:['Research station','Forschungsstation'],W:['Whaling or hunting station, or hut','Walfang- oder Jagdstation oder Hütte'],
  D:['Drifting ice station','Treibende Eisstation'],K:['Concentration camp','Konzentrationslager'],C:['Site of the Cold War','Ort des Kalten Krieges'],M:['Monument','Denkmal'],S:['Salt works','Salzgewinnung'],G:['Gold field','Goldfeld'],N:['Historic site','Historischer Ort'],P:['Trading post overseas','Handelsposten in Übersee'],A:['Confucian academy or shrine','Konfuzianische Akademie oder Schrein'],J:['Battlefield','Schlachtfeld']
}
const sort=record=>{const known=record?.[5];return known?t(...(Array.isArray(known)?known:sorts[known])):''}

const found=mark=>mark&&{mark,about:{names:pair(mark.place),dates:['',''],colour:'#994c17',place:mark.place},theme:mark.theme}
// The town under a point on the screen, or none: its name counts as well as its dot.
export function townAt(towns,x,y,reach){
  let best,least=reach
  for(const mark of towns){
    if(!mark.drawn)continue
    const {box}=mark,on=box&&x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3]
    const far=on?0:Math.max(0,Math.hypot(x-mark.x,y-mark.y)-mark.r)
    // Where one ground plan lies in another, the smaller one counts.
    if(far<least||far===0&&(!best||least===0&&!on&&mark.r<best.r)){best=mark;least=far}
  }
  return found(best)
}
// The nearest of the small marks from spots() in vectorMap.js.
export function spotAt(groups,x,y,reach){
  let best,least=Infinity
  for(const {list,r,pick,theme} of groups)for(let i=0;i<list.length;i+=4){
    const far=Math.hypot(x-list[i],y-list[i+1])
    if(far<=r+reach&&far<least){least=far;best={x:list[i],y:list[i+1],r,theme,ids:[list[i+2],list[i+3]],pick}}
  }
  return found(best&&{place:best.pick(...best.ids),x:best.x,y:best.y,r:best.r,theme:best.theme})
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
  if(place.record)return Promise.resolve(place.record)
  const [east,lat]=place.points,lon=((east+180)%360+360)%360-180,id=Math.floor(lon/10)+'_'+Math.floor(lat/10)
  if(!cells.has(id))cells.set(id,read('places/'+id).catch(()=>{cells.delete(id);return []}))
  return cells.get(id).then(records=>match(records,[lon,lat],pair(place)))
}

const order=n=>t(n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),n+'.')
const era=y=>y<0?t(' BCE',' v. Chr.'):''
function when([kind,year,precision,about],lon){
  // A decade before our era reads better as a round year.
  if(precision===8&&year<0)return when([kind,year,9,1])
  if(kind==='s'){
    const name=age([kind,year,precision],lon),span=when(['i',year,precision])
    return name?t(...name)+' ('+span+')':t('the time ','der Zeit ')+span
  }
  const y=Math.abs(year)
  // The usual time of a kind of monument, with an open end where there is none.
  if(kind==='u')return precision?y+(year<0&&precision>0?era(year):'')+t(' to ',' bis ')+Math.abs(precision)+(precision<0?era(precision):year<0?t(' CE',' n. Chr.'):''):t('from about ','ab etwa ')+y+era(year)
  if(kind&&'itko'.includes(kind)&&year!==precision)return (about?t('about ','etwa '):'')+(year<0&&precision>0?y+era(year)+t(' to ',' bis ')+precision+t(' CE',' n. Chr.'):y+'–'+Math.abs(precision)+era(precision))
  const text=precision===year?String(y):precision===6?order(Math.ceil(y/1000))+t(' millennium',' Jahrtausend'):precision===7?order(Math.ceil(y/100))+t(' century',' Jahrhundert'):precision===8?Math.floor(y/10)*10+t('s','er Jahre'):String(y)
  return (about?t('about ','etwa '):'')+text+era(year)
}
const kinds={
  f:['Founded','Gegründet'],h:['Inhabited since','Besiedelt seit'],m:['First recorded','Erste Erwähnung'],
  d:['Dates from','Stammt von'],e:['Founded or first recorded','Gegründet oder erstmals erwähnt'],r:['Town since','Stadt seit'],
  i:['Inhabited','Bewohnt'],t:['Heyday','Blütezeit'],k:['Radiocarbon dates','Radiokohlenstoffdaten'],
  g:['Begun','Begonnen'],v:['Completed','Vollendet'],y:['Last late works','Letzte späte Bauten'],w:['Given up or destroyed','Aufgegeben oder zerstört'],
  x:['Closed','Aufgehoben'],c:['Roman colony since','Römische Kolonie seit'],s:['Known since','Bekannt seit'],o:['In use','In Gebrauch'],u:['Usual time of this kind','Übliche Zeit dieser Art'],b:['Existed by','Bestand spätestens'],
  B:['Castle from','Burg ab'],S:['Palace from','Schloss ab'],F:['Fortress from','Festung ab'],O:['Castle of crusaders or orders from','Burg der Kreuzfahrer oder Orden ab'],R:['Ruin from','Ruine ab'],X:['Gone from','Verschwunden ab']
}
// The periods of Pleiades in words, so that their years do not read as a founding date.
const ages={
  '-30,300':['Roman imperial times','der römischen Kaiserzeit'],'-330,-30':['Hellenistic times','hellenistischer Zeit'],'-550,-330':['Classical times','klassischer Zeit'],
  '-750,-550':['Archaic times','archaischer Zeit'],'43,410':['Roman Britain','der römischen Zeit Britanniens'],'300,640':['late antiquity','der Spätantike'],
  '-540,-330':['the Persian Empire','der Zeit des Perserreichs'],'-720,-540':['the empires of Assyria and Babylon','der Zeit der Reiche Assyriens und Babyloniens'],
  '-1000,-720':['the early Iron Age','der frühen Eisenzeit'],'-1200,-700':['the early Iron Age','der frühen Eisenzeit'],'-1750,-1450':['the Middle Bronze Age','der mittleren Bronzezeit'],
  '-3300,-2000':['the Early Bronze Age','der frühen Bronzezeit'],'-10000,-3300':['the Neolithic','der Jungsteinzeit'],'-2670,-2168':['the Old Kingdom of Egypt','dem Alten Reich Ägyptens'],
  '-2010,-1640':['the Middle Kingdom of Egypt','dem Mittleren Reich Ägyptens'],'-1548,-1086':['the New Kingdom of Egypt','dem Neuen Reich Ägyptens'],
  '-2335,-2000':['the empires of Akkad and Ur','der Zeit der Reiche von Akkad und Ur']
}
// West of Greece the time from 330 to 30 BCE is that of the Republic.
const age=([,from,to],lon)=>to===-30&&from===-330&&lon<19?['the later Roman Republic','der späteren Römischen Republik']:ages[from+','+to]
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
export function townLine(record,name){
  const first=record?.[3][0],kind=sort(record),unknown=t('founding date not known','Gründungsdatum nicht bekannt')
  if(kind)return (kind===name?'':kind)+(first?(kind===name?'':' · ')+(first[0]==='u'?'':t(...kinds[first[0]])+' ')+when(first,record[0]):'')
  return first?t(...kinds[first[0]])+' '+when(first,record[0])+(first[0]==='s'?'; '+unknown:''):unknown[0].toUpperCase()+unknown.slice(1)
}
const books={
  a:['Atlas of Hillforts','Atlas of Hillforts','https://doi.org/10.5281/zenodo.23649936'],Q:['Wikidata','Wikidata','https://www.wikidata.org'],
  c:['Radiocarbon databank for Chinese archaeology','Datenbank der Radiokohlenstoffdaten zur Archäologie Chinas','https://doi.org/10.5281/zenodo.17107786'],
  m:['Usual dates of megaliths','Übliche Zeiten von Megalithen','historical-maps.md#megalithic-sites'],
  g:['Phoenicians, Greek colonies and Carthage','Phönizier, griechische Kolonien und Karthago','historical-maps.md#phoenicians-greek-colonies-and-carthage'],
  n:['Minoan world','Minoische Welt','historical-maps.md#minoan-world'],
  o:['Arctic and Antarctica','Arktis und Antarktis','historical-maps.md#arctic-and-antarctica'],d:['Orbiseum','Orbiseum','historical-maps.md'],
  i:['Road book of Villuga, 1546','Straßenbuch von Villuga, 1546'],h:['Gough Map, about 1370','Gough-Karte, um 1370'],t:['List of medieval towns, about 1300','Liste mittelalterlicher Städte, um 1300']
}
const hosts={'treccani.it':'Enciclopedia Treccani','hansischergeschichtsverein.de':'Hanse-Lexikon','openstreetmap.org':'OpenStreetMap','wikidata.org':'Wikidata','historicengland.org.uk':'Historic England'}
function source(code){
  if(code.startsWith('https')){
    const host=new URL(code).hostname.replace(/^www\./,''),volume=code.match(/\/hgbll(\d{4})/)
    if(volume)return ['Hansische Geschichtsblätter '+volume[1],code]
    return [hosts[host]||(code.endsWith('zenodo.25284765')?'National Monuments Service':host),code]
  }
  const id=code.slice(1),book=!id&&books[code]
  if(book)return [t(...book),book[2]&&(book[2].startsWith('https')?'':'https://github.com/h3pdesign/Orbiseum/blob/main/docs/')+book[2]]
  return {Q:['Wikidata','https://www.wikidata.org/wiki/'+code],p:['Pleiades','https://pleiades.stoa.org/places/'+id],v:['Viabundus','https://doi.org/10.5281/zenodo.25012263'],e:['Open Domesday','https://opendomesday.org/place/'+id+'/']}[code[0]]
}
// open(plan) shows the ground plan of the place, where there is one, develop(plan) its stages if develops(plan), relief(plan) its view in 3D,
// ship(id) a page of the ships register, for a place with `ships` as pairs of name and id.
export async function townCard(section,{about},open,{develops,develop,relief,ship}={}){
  const make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
  const facts=make('dl','','townFacts'),foot=make('div','','townSources')
  section.style.setProperty('--tone',about.colour)
  section.append(make('h2',t(...about.names)),facts,foot)
  const offer=async(plan,text)=>{
    const links=make('div','','tripLinks'),show=make('button',text,'followRoute')
    show.onclick=()=>open(plan)
    links.append(show)
    if(plan.relief&&relief)links.append(Object.assign(make('button',t('Show the city in 3D','Stadt in 3D zeigen'),'followRoute proSign'),{onclick:()=>relief(plan)}))
    foot.before(links)
    if(develops&&await develops(plan).catch(()=>false))links.append(Object.assign(make('button',t('Show its development','Entwicklung zeigen'),'followRoute proSign'),{onclick:()=>develop(plan)}))
  }
  const plan=open&&planOf(about.place,about.names)
  // Some maps add a figure of their own to the card.
  about.place.show?.(section)
  if(plan)offer(plan,t('Show the ground plan','Grundriss zeigen'))
  const {ships=[],pages=[]}=about.place
  // The cards of castles bring their link along.
  if(['monasteries','cathedrals'].includes(plan?.region)&&!pages.length)import('./castles/index.js').then(m=>{
    const three=m.castleOf(plan.id)
    if(!three)return
    const links=make('div','','tripLinks')
    links.append(Object.assign(make('button',plan.region==='monasteries'?t('Show the monastery in 3D','Kloster in 3D zeigen'):t('Show the church in 3D','Kirche in 3D zeigen'),'followRoute'),{onclick:()=>openLink(three.link)}))
    foot.before(links)
  }).catch(console.error)
  if(pages.length){
    const links=make('div','','tripLinks')
    links.append(...pages.map(([name,to])=>Object.assign(make('button',name,'followRoute'),{onclick:()=>openLink(to)})))
    foot.before(links)
  }
  if(ship&&ships.length){
    const links=make('div','','tripLinks')
    if(ships.length>1)links.append(make('span',t('In the register:','Im Register:')))
    links.append(...ships.map(([name,id])=>Object.assign(make('button',ships.length>1?name:t('Show the ship as a model','Schiff als Modell zeigen'),'followRoute'),{onclick:()=>ship(id)})))
    foot.before(links)
  }
  facts.textContent='…'
  const [record,site]=await Promise.all([townRecord(about.place),open&&!plan&&siteOf(about.place).catch(()=>{})])
  if(!section.isConnected)return
  if(site)offer(site,t('Show what stood here','Zeigen, was hier stand'))
  const dates=record?.[3]||[],row=(name,text)=>facts.append(make('dt',name),make('dd',text))
  facts.textContent=''
  const nature=sort(record),text=record?.[6]
  if(nature)row(t('What it is','Was es ist'),nature)
  if(about.place.part)row(t('Belongs to','Gehört zu'),about.place.part)
  if(text){
    const [en,de,,year,...title]=text,story=make('div','','siteText')
    // The text of an event also says when it happened.
    if(title.length)story.append(make('strong',when(['',year,9])+' · '+t(...title)))
    story.append(make('p',t(en,de)))
    facts.before(story)
  }
  if(!dates.some(([kind])=>'fhimedku'.includes(kind))&&!(nature&&(dates.length||text)))row(nature?t('Date','Datierung'):t('Founded','Gegründet'),t('Not known','Nicht bekannt'))
  for(const date of dates)row(t(...kinds[date[0]]),when(date,record[0]))
  const today=record?now(record[4]):''
  if(today)row(t('Today','Heute'),today)
  const seen=new Set()
  for(const code of [text?.[2],...dates.map(date=>date[4]),...(record?.[7]||[])].filter(Boolean)){
    const [name,link]=source(code)
    if(seen.has(name+link))continue
    seen.add(name+link)
    const entry=make(link?'a':'span',name+(link?' ↗︎':''))
    if(link){entry.href=link;entry.target='_blank';entry.rel='noopener'}
    foot.append(seen.size>1?' · ':t('Source: ','Quelle: '),entry)
  }
}
