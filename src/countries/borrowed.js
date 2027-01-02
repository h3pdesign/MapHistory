import {of,t} from '../biology/parts.js'
import {fetch} from '../files.js'
import {language} from '../i18n.js'
import {spanText} from '../lineageData.js'

// What a museum of a country shows of the other parts of the site, written KIND:ID in its halls. Each kind loads its list only when a hall asks for it.
// A kind gives for an id: name, lines of the label, the link, and thing(), its picture.
const image=(src,w,h)=>Object.assign(new Image(w,h),{src,alt:'',loading:'lazy',decoding:'async'})
export function framed(src,w,h){
  const el=document.createElement('span')
  el.className='cmFrame'+(w<=460&&h<=560?' cmPortrait':'')
  el.style.setProperty('--ratio',(w/h).toFixed(3))
  el.append(image(src,w,h))
  return el
}
const model=['Model in 3D','Modell in 3D']
// The names of the inventions that hang in these museums, without the large list of events.
export const inventionNames={'1450 Gutenberg’s printing workshop':['Gutenberg’s press','Gutenbergs Presse'],'1868 Sholes typewriter':['Typewriter of Christopher Sholes','Schreibmaschine von Christopher Sholes'],'1590 Compound microscope':['A microscope with two lenses','Ein Mikroskop mit zwei Linsen'],'1895 Röntgen discovers X-rays':['Röntgen’s apparatus','Röntgens Apparat']}
const find=(list,id,kind)=>{const own=list.find(one=>one.id===id);if(!own)throw Error(`No ${kind} ${id}`);return own}
export const kinds={
  // A picture of the museum of the World Wars, and one of the Napoleon museum.
  async ww(){
    const [{pieces},{default:pictures}]=await Promise.all([import('../worldWars/halls.js'),import('../worldWars/pictures.json')])
    return id=>{const p=pieces.get(id),[w,h]=pictures[id];return {name:p.name,lines:()=>[p.year.replace('c. ',t('c. ','um '))],go:'#worldwars?piece='+id,thing:()=>framed(`./worldwars/museum/${id}.webp`,w,h)}}
  },
  async napoleon(){
    const [{pieces},{default:pictures}]=await Promise.all([import('../napoleonMuseum/halls.js'),import('../napoleonMuseum/pictures.json')])
    return id=>{const p=pieces.get(id),[w,h]=pictures[id];return {name:p.name,lines:()=>p.kind==='person'?[p.years]:[of(p.painter),p.year.replace('c. ',t('c. ','um '))],go:'#napoleon?piece='+id,thing:()=>framed(`./napoleon/museum/${id}.webp`,w,h)}}
  },
  // A painting or statue of the museum of art. Statues stand there without their background.
  async art(){
    const {works,people}=await (await fetch('./art/art.json')).json()
    return id=>{const w=find(works,id,'work of art'),[wide,high]=w.cut||w.s;return {name:w.n,lines:()=>[of(people[w.by].n)],go:'#art?work='+id,thing:()=>w.cut?image(`./art/cut/${id}.webp`,wide,high):framed(`./art/works/${id}-s.webp`,wide,high)}}
  },
  async battle(){
    const [{battles},{still}]=await Promise.all([import('../battles/index.js'),import('../battleMuseum/page.js')])
    return id=>{const b=find(battles,id,'battle');return {name:b.name,lines:()=>[of(b.date),t('Table model','Tischmodell')],go:'#battlefields?battle='+id,thing:()=>still(b)}}
  },
  async unit(){
    const {landModels,landPicture}=await import('../land/register.js')
    return id=>({name:find(landModels,id,'unit').n,lines:()=>[of(model)],go:'#ships?ship='+id,thing:()=>image(landPicture(id),432,288)})
  },
  async plane(){
    const {planeModels}=await import('../airRegister.js')
    return id=>{const p=find(planeModels,'air-'+id,'aircraft');return {name:p.n,lines:()=>[of(model)],go:'#ships?ship=air-'+id,thing:()=>image(p.picture,432,288)}}
  },
  async castle(){
    const {castles3d}=await import('../castles/index.js')
    return id=>{const c=find(castles3d,id,'castle');return {name:c.name,lines:()=>[of(model)],go:c.link,thing:()=>image(c.table,640,480)}}
  },
  async city(){
    const [{startCities},{cityLink}]=await Promise.all([import('../startCities.js'),import('../links.js')])
    return id=>{const [go,picture,years,name]=find(startCities.map(row=>Object.assign([...row],{id:row[0]})),cityLink(id),'city');return {name,lines:()=>[spanText(...years.map(String),language),t('City in 3D','Stadt in 3D')],go,thing:()=>framed(`./start/${picture}.webp`,960,600)}}
  },
  // A bust of the museum of rulers: an emperor or statesman of Rome, and a historian.
  async ruler(){
    const [{rome:shapes},data,{held}]=await Promise.all([(await fetch('./lineages/cut/museum.json')).json(),(await import('../lineage.js')).load('rome'),import('../rulersRome.js')])
    return id=>{const p=data.people.get(id),[,w,h]=shapes[id];return {name:p.name,lines:()=>[held(data,p)],go:'#rulers?person='+id,thing:()=>image(`./lineages/cut/rome/${id}.webp`,w,h)}}
  },
  async historian(){
    const [{historians:shapes},{people}]=await Promise.all([(await fetch('./lineages/cut/museum.json')).json(),(await fetch('./historians/map.json')).json()])
    return id=>{const p=people.find(([key])=>key===id),[,w,h]=shapes[id];return {name:[p[4],p[5]],lines:()=>[of(p[11].dates)],go:'#rulers?wing=historians&person='+id,thing:()=>image(`./lineages/cut/historians/${id}.webp`,w,h)}}
  },
  // An exhibit of another museum of this kind, written country:egypt/isis.
  async country(){
    const {countries}=await import('./index.js'),{frame,yearOf}=await import('./page.js'),all=Object.fromEntries(await Promise.all(['egypt','denmark'].map(async id=>[id,(await countries[id].load()).default])))
    return id=>{const [museum,piece]=id.split('/'),p=find(all[museum].works,piece,'exhibit');return {name:p.name,lines:()=>[yearOf(p.year)],go:`#${museum}?piece=${piece}`,thing:()=>frame(all[museum],piece)}}
  },
  // A model of the museum of inventions, by year and title of its event.
  async invention(){
    const {exhibits}=await import('../exhibits.js')
    return id=>{const own=exhibits[id],name=inventionNames[id];if(!own||!name)throw Error('No invention '+id);return {name,lines:()=>[id.split(' ')[0],of(model)],go:'#history?inventions='+encodeURIComponent(id),thing:()=>image(own.picture,528,352)}}
  },
  async train(){
    const {trainModels}=await import('../trains/data.js')
    return id=>{const own=find(trainModels,'rail-'+id,'train');return {name:own.n,lines:()=>[of(model)],go:'#ships?ship=rail-'+id,thing:()=>image(own.picture,432,288)}}
  },
  // A home of the museum of everyday life, and a place to walk through.
  async home(){
    const {byId}=await import('../everyday/homes.js')
    return id=>{const h=byId.get(id);return {name:h.name,lines:()=>[of(h.when),t('Cut open in 3D','Aufgeschnitten in 3D')],go:'#everyday?home='+id,thing:()=>image(`./everyday/${id}.webp`,840,615)}}
  },
  async walk(){
    const {walks}=await import('../walks/index.js')
    return id=>{const w=find(walks,id,'walk');return {name:w.name,lines:()=>[of(w.when),t('Walk through it in 3D','Rundgang in 3D')],go:'#walks?place='+id,thing:()=>framed(`./walks/${id}.webp`,960,600)}}
  },
  // The ground plan of an ancient place in the museum of sites.
  async site(){
    const {sites}=await import('../siteMuseum/halls.js')
    return id=>{const s=sites.get(id);return {name:s.name,lines:()=>[t('Ground plan','Grundriss')],go:'#sites?site='+id,thing:()=>framed(s.picture,640,480)}}
  }
}
export const kindOf=id=>id.includes(':')?id.slice(0,id.indexOf(':')):''
/** Loads what the halls borrow and returns a Map from KIND:ID to it. A thing that is missing is left out with a message, so that the museum still opens. */
export async function borrow(ids){
  const wanted=[...new Set(ids.map(kindOf))].filter(kind=>kinds[kind]),ready=new Map(await Promise.all(wanted.map(async kind=>[kind,await kinds[kind]()]))),found=new Map
  for(const id of ids){
    const kind=kindOf(id)
    if(ready.has(kind))try{found.set(id,ready.get(kind)(id.slice(kind.length+1)))}catch(error){console.error(error)}
  }
  return found
}
