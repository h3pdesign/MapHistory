// The museum of everyday life (src/everyday) for the TV app: its halls, and the homes as exhibits like those of the museums of countries. NapoleonTV.swift shows the pages.
import {copyFile,mkdir,open} from 'node:fs/promises'
import {halls,homes,byId,subjects} from '../src/everyday/homes.js'
import {sources} from '../src/everyday/sources.js'
import {wages} from '../src/everyday/wages.js'
import {wayTo} from './tv-countries.mjs'

/** Width by height of a WebP file with transparent ground, read from its head. */
export async function ratioOf(file){
  const handle=await open(file),head=Buffer.alloc(30)
  await handle.read(head,0,30,0);await handle.close()
  if(head.toString('latin1',12,16)!=='VP8X')throw Error('Not a cut picture: '+file)
  return +((head.readUIntLE(24,3)+1)/(head.readUIntLE(27,3)+1)).toFixed(3)
}
const both=make=>[0,1].map(make)
export async function packEveryday({out,save,known}){
  const folder='museums/everyday/',ratios=new Map()
  await mkdir(out+'/'+folder,{recursive:true})
  await Promise.all(homes.map(async({id})=>{const file=`public/everyday/${id}.webp`;ratios.set(id,await ratioOf(file));await copyFile(file,`${out}/${folder}${id}.webp`)}))
  const item=id=>{const h=byId.get(id);return {picture:`${folder}${id}.webp`,ratio:ratios.get(id),name:h.name,lines:[h.when,h.who],go:['piece','everyday',id]}}
  const bought=([id,kind,amount])=>both(i=>`${byId.get(id).short[i]} (${byId.get(id).when[i]}): ${amount.toLocaleString(['en','de'][i])} ${kind==='grain'?['litres of grain','Liter Getreide'][i]:['kg of bread','kg Brot'][i]}`)
  await save('museums/everyday',{title:['Museum of everyday life','Museum des Alltags'],scene:{area:'D',from:1100,to:1500},views:[{
    id:'halls',tab:['Halls','Säle'],title:['At home in twelve ages','Zu Hause in zwölf Zeiten'],
    text:['What was on the table, what did people wear, what did a day’s work bring, and how was the house built? Twelve homes stand open here. They belong to farmers, craftsmen and workers, not to kings.','Was stand auf dem Tisch, was trugen die Menschen, was brachte ein Arbeitstag, und wie war das Haus gebaut? Zwölf Häuser stehen hier offen. Sie gehören Bauern, Handwerkern und Arbeitern, nicht Königen.'],
    note:both(i=>['About what a day’s work bought. ','Was ein Arbeitstag ungefähr wert war. '][i]+wages.map(row=>bought(row)[i]).join('; ')+'.'),
    halls:halls.map(h=>({id:h.id,title:h.title,dates:h.dates,wall:h.wall,text:h.text,links:[],hanging:[],standing:h.homes.map(item)}))
  }]})
  await save('museums/everyday-pieces',halls.flatMap((hall,i)=>hall.homes.map(id=>{
    const h=byId.get(id)
    return {id,hall:[i+1,hall.title],wall:hall.wall,name:h.name,picture:`${folder}${id}.webp`,ratio:ratios.get(id),cut:true,about:[h.when,h.where,h.who],
      text:both(n=>[h.intro[n],...subjects.map(([key,title])=>title[n]+': '+h[key][n])].join('\n\n')),unsure:h.made,
      links:h.links.map(([href,name])=>({name,go:wayTo(href,known,'A')})),
      credit:both(n=>['Sources: ','Quellen: '][n]+h.from.map(s=>sources.get(s).name).join('; ')+'\n'+['Picture: model of this app','Bild: Modell dieser App'][n])}
  })))
}
