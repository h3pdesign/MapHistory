// The museum of music (src/instruments) for the TV app: its halls, and the instruments as exhibits like those of the museums of countries. A television has no keys to play them, so it shows and tells.
import {copyFile,mkdir} from 'node:fs/promises'
import {halls,instruments,byId,subjects} from '../src/instruments/list.js'
import {sources} from '../src/instruments/sources.js'
import {wayTo} from './tv-countries.mjs'
import {ratioOf} from './tv-everyday.mjs'

const both=make=>[0,1].map(make)
export async function packInstruments({out,save,known}){
  const folder='museums/instruments/',ratios=new Map()
  await mkdir(out+'/'+folder,{recursive:true})
  await Promise.all(instruments.map(async({id})=>{const file=`public/instruments/${id}.webp`;ratios.set(id,await ratioOf(file));await copyFile(file,`${out}/${folder}${id}.webp`)}))
  const item=id=>{const x=byId.get(id);return {picture:`${folder}${id}.webp`,ratio:ratios.get(id),name:x.name,lines:[x.when,x.where],go:['piece','instruments',id]}}
  await save('museums/instruments',{title:['Museum of music','Museum der Musik'],scene:{area:'A',from:1700,to:1800},views:[{
    id:'halls',tab:['Halls','Säle'],title:['From the bone flute to the synthesiser','Von der Knochenflöte zum Synthesizer'],
    text:['Twenty-seven instruments from forty thousand years: how each one makes its tone, and who played it. On a phone, a tablet or a computer they can also be played.','Siebenundzwanzig Instrumente aus vierzigtausend Jahren: wie jedes seinen Ton erzeugt und wer es spielte. Auf Telefon, Tablet oder Computer kann man sie auch spielen.'],
    halls:halls.map(h=>({id:h.id,title:h.title,dates:h.dates,wall:h.wall,text:h.text,links:[],hanging:[],standing:h.pieces.map(item)}))
  }]})
  await save('museums/instruments-pieces',halls.flatMap((hall,i)=>hall.pieces.map(id=>{
    const x=byId.get(id)
    return {id,hall:[i+1,hall.title],wall:hall.wall,name:x.name,picture:`${folder}${id}.webp`,ratio:ratios.get(id),cut:true,about:[x.when,x.where,x.kind],
      text:both(n=>[x.intro[n],...subjects.map(([key,title])=>title[n]+': '+x[key][n])].join('\n\n')),
      links:x.links.map(([href,name])=>({name,go:wayTo(href,known,'A')})),
      credit:both(n=>['Sources: ','Quellen: '][n]+x.from.map(s=>sources.get(s).name).join('; ')+'\n'+['Picture: model of this app','Bild: Modell dieser App'][n])}
  })))
}
