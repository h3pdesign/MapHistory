// The museum of spaceflight (src/spaceflight) for the TV app: its halls, and the exhibits like those of the museums of countries. NapoleonTV.swift shows the pages.
import {copyFile,mkdir,open} from 'node:fs/promises'
import {halls,items,byId} from '../src/spaceflight/halls.js'
import {sources} from '../src/spaceflight/sources.js'
import {wayTo} from './tv-countries.mjs'

/** Width by height of a WebP file with transparent ground, read from its head. */
async function ratioOf(file){
  const handle=await open(file),head=Buffer.alloc(30)
  await handle.read(head,0,30,0);await handle.close()
  if(head.toString('latin1',12,16)!=='VP8X')throw Error('Not a cut picture: '+file)
  return +((head.readUIntLE(24,3)+1)/(head.readUIntLE(27,3)+1)).toFixed(3)
}
const both=make=>[0,1].map(make)
const file=({id,person})=>id==='gagarin'?'public/expeditions/cut/gagarin.webp':`public/spaceflight/${person?'people/':''}${id}.webp`
export async function packSpaceflight({out,save,known}){
  const folder='museums/spaceflight/',ratios=new Map()
  await mkdir(out+'/'+folder,{recursive:true})
  await Promise.all(items.map(async x=>{ratios.set(x.id,await ratioOf(file(x)));await copyFile(file(x),`${out}/${folder}${x.id}.webp`)}))
  const item=id=>{const x=byId.get(id);return {picture:`${folder}${id}.webp`,ratio:ratios.get(id),name:x.name,lines:[x.when,x.who],go:['piece','spaceflight',id]}}
  await save('museums/spaceflight',{title:['Museum of spaceflight','Museum der Raumfahrt'],scene:{area:'A',from:1919,to:2026},views:[{
    id:'halls',tab:['Halls','Säle'],title:['Off the Earth','Weg von der Erde'],
    text:['It took 66 years from the first motor flight to the Moon. Nine halls tell how that went, with its heroes and its victims.','Vom ersten Motorflug bis zum Mond vergingen 66 Jahre. Neun Säle erzählen, wie das ging, mit Helden und mit Opfern.'],
    halls:halls.map(h=>({id:h.id,title:h.title,dates:h.dates,wall:h.wall,text:h.text,links:[],hanging:[],standing:h.items.map(item)}))
  }]})
  await save('museums/spaceflight-pieces',halls.flatMap(hall=>hall.items.map(id=>{
    const x=byId.get(id)
    return {id,hall:[hall.number,hall.title],wall:hall.wall,name:x.name,picture:`${folder}${id}.webp`,ratio:ratios.get(id),cut:true,about:[x.when,x.who,both(n=>x.big[0][n]+': '+x.big[1][n])],
      text:both(n=>x.intro[n]+'\n\n'+x.text[n]),
      links:x.links.filter(([href])=>!href.includes('?try=')).map(([href,name])=>({name,go:wayTo(href,known,'A')})),
      credit:both(n=>['Sources: ','Quellen: '][n]+x.from.map(s=>sources.get(s).name).join('; ')+(x.person?'':'\n'+['Picture: model of this app','Bild: Modell dieser App'][n]))}
  })))
}
