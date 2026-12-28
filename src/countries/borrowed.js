import {of,t} from '../biology/parts.js'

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
    const {fetch}=await import('../files.js'),{works,people}=await (await fetch('./art/art.json')).json()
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
    return id=>{const [go,picture,years,name]=find(startCities.map(row=>Object.assign([...row],{id:row[0]})),cityLink(id),'city');return {name,lines:()=>[years.join('–'),t('City in 3D','Stadt in 3D')],go,thing:()=>framed(`./start/${picture}.webp`,960,600)}}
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
