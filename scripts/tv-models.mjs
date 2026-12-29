// Packs the overview of all models for Apple TV, from the list of src/modelList.js. The ships come from the packed register.
import {existsSync} from 'node:fs'
import {mkdir,readFile} from 'node:fs/promises'
import {castles3d} from '../src/castles/index.js'
import {engines} from '../src/engines/list.js'
import {modelList} from '../src/modelList.js'
import {landModels} from '../src/land/register.js'
import {carModels} from '../src/cars/data.js'
import {trainModels} from '../src/trains/data.js'
import {startCities} from '../src/startCities.js'
import {compareList,pairs} from '../src/compareData.js'

/** names: the kinds and countries of the ships register. known: the events by year and title. */
export async function packModels({out,save,copy,known,names}){
  const load=async file=>JSON.parse(await readFile('public/'+file+'.json')),source=await readFile('src/models.js','utf8')
  const tables=source.match(/^const groups=\{[\s\S]*?(?=^export function createModels)/m)
  if(!tables)throw Error('Groups of the models not found as expected')
  const {groups,orders}=Function(tables[0]+'return {groups,orders}')()
  const machines=await load('specials/specials'),events=new Map(machines.flatMap(s=>s[6].map(row=>[row[2],known.get(row[0]+row[1])])))
  const {list:all}=modelList({ships:[],airships:(await load('zeppelins/zeppelins')).ships,missions:(await load('moon/missions')).missions,machines,known:names,land:landModels,cars:carModels,trains:trainModels,castles:castles3d})
  // Tanks, guns and units come from the register, as the ships do. Each names its group there.
  const own=m=>m.link.startsWith('#ships?ship='),registered=all.filter(own),list=all.filter(m=>!own(m))
  // A city of the start page that the list does not have yet stands there with its picture from that page.
  for(const [link,picture,,name,about] of startCities)if(!list.some(m=>m.link===link))list.push({group:'cities',name,about,picture:`./start/${picture}.webp`,link})
  await mkdir(out+'/models',{recursive:true})
  // A picture that the app already has is used from there.
  const place=async picture=>{
    const file=picture.replace(/^\.\//,''),drawn=file.replace(/\.svg$/,'.png'),found=[file,drawn,file.replace(/^battles\//,'')].find(name=>existsSync(out+'/'+name))
    if(found)return found
    if(file.endsWith('.svg'))throw Error('No picture for the model '+file)
    // With its folder in the name, as each ship drawn in detail has a cover.webp.
    const to='models/'+file.replace(/^models\//,'').replaceAll('/','-')
    await copy(file,to)
    return to
  }
  const rows=[]
  for(const {group,name,year,picture,link,about,land,where} of list){
    const special=link.startsWith('#history?specials=')&&link.split('=')[1],machine=special?events.get(special):undefined
    // A running engine has a page of its own.
    if(special&&!machine&&!engines.some(e=>e.id===special))throw Error('No event for the model '+link)
    rows.push({group,name:[name[0],name[1]??name[0]],year:Number.isFinite(year)?year:undefined,picture:await place(picture),link,event:machine,about,land,where})
  }
  await save('models',{groups:Object.entries(groups).filter(([id])=>id==='ships'||rows.some(m=>m.group===id)||registered.some(m=>m.group===id)).map(([id,[name,,look]])=>({id,name,look})),orders:Object.entries(orders).map(([id,name])=>({id,name})),models:rows})
  console.log(`Models: ${rows.length} besides the ships`)
  // What the page needs that sets two models side by side. All but the rockets and spacecraft stand in the register, which knows the rest about them.
  const words=(await readFile('src/compare.js','utf8')).match(/^const groups=(\{.*\})$/m)
  if(!words)throw Error('Groups of the comparison not found as expected')
  const entries=compareList({ships:await load('ships/index'),details:await load('ships/details'),airships:await load('zeppelins/zeppelins')}),both=n=>[n[0],n[1]??n[0]],of=(id,e=entries.find(e=>e.id===id))=>{if(!e)throw Error('No model to compare '+id);return id}
  const sizes={},space=[]
  for(const e of entries){
    const {l,w,h}=e.size
    sizes[e.id]={g:e.group==='ships'?undefined:e.group,s:[l??null,w??null,h??null],n:e.rough?2:e.between?1:undefined}
    if(e.group==='space')space.push({id:e.id,name:both(e.n),kind:e.kind,type:both(e.type),picture:await place(e.picture),note:e.kind==='craft'&&e.basis[0]?both(e.basis[0]):undefined,source:e.kind==='craft'&&e.basis[1]?new URL(e.basis[1]).hostname.replace(/^www\./,''):undefined})
  }
  await save('compare',{groups:Object.entries(Function('return '+words[1])()).map(([id,name])=>({id,name})),pairs:pairs.map(p=>p.map(id=>of(id))),sizes,space})
  console.log(`Sizes to compare: ${entries.length}`)
}
