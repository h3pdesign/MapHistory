// Early aviation for the TV app: the aircraft, pioneers, makers and airlines of src/aviationData.js as src/aviationOverview.js puts them together
// for the website. TV/AviationTV.swift shows them, src/tv/stand.js builds the models.
import {mkdir,readFile} from 'node:fs/promises'
import {craft,craftBy,craftOf,craftPicture,firms,people} from '../src/aviationData.js'
import {startAviation} from '../src/startAviation.js'

const both=run=>[run(false),run(true)]
export async function packAviation({save,copy,out,known}){
  const page=await readFile('src/aviationOverview.js','utf8'),table=page.match(/^const groups=(\[.*\])$/m)
  if(!table)throw Error('Groups of the aircraft not found as expected')
  const {kinds,sites}=JSON.parse(await readFile('public/aviation/map.json','utf8'))
  await mkdir(out+'/aviation/planes',{recursive:true})
  const {pictures,licences}=JSON.parse(await readFile('public/expeditions/explorers.json','utf8'))
  // As credit() of src/explorers.js writes it.
  const credit=([,author,licence,en,de])=>both(german=>(german?'Bild: ':'Picture: ')+(german?de:en).replace(/\.$/,'')+'. '+(author?author+' · ':'')+(german&&{'Public domain':'Gemeinfrei','No restrictions':'Ohne Einschränkung'}[licences[licence][0]]||licences[licence][0])+' · Wikimedia Commons')
  for(const p of craft)await copy(craftPicture(p.id).slice(2))
  const event=(what,id)=>{
    if(!what)return undefined
    const year=what.split(' ')[0],found=known.get(year+what.slice(year.length+1))
    if(!found)throw Error('Unknown event of '+id+': '+what)
    return {event:found,year:+year}
  }
  const name=x=>[x.name,x.german||x.name],sources=x=>x.links.map(([text])=>text),number=(n,de)=>n.toLocaleString(de?'de':'en')
  const fact=(en,de,value)=>value&&{name:[en,de],text:value},metres=n=>n&&both(de=>number(n,de)+' m')
  // As home() of src/aviationMap.js finds it: the first place whose card names it, works before airports.
  const home=f=>{
    const all=sites.filter(s=>s[10]?.includes(f.id)),wanted=f.kind==='M'?'W':'PS'
    return all.find(s=>wanted.includes(kinds[s[0]][0]))||all[0]
  }
  const span=f=>{const [from,until]=f.years.match(/\d{4}/g).map(Number);return [Math.min(from,1939),Math.min(1939,until||(f.years.startsWith('from')?1939:from))]}
  await save('aviation/index',{
    groups:Function('return '+table[1])().map(([id,...name])=>({id,name})),
    start:startAviation.map(([id,en,de,year])=>({id,name:[en,de],year})),
    craft:craft.toSorted((a,b)=>a.year-b.year).map(p=>({id:p.id,group:p.group,name:name(p),year:p.year,role:p.role,text:p.text,event:event(p.event,p.id),trip:p.trip,firms:p.firms,sources:sources(p),span:metres(p.span),
      facts:[fact('Passengers','Fahrgäste',p.seats&&both(de=>(p.seats>1?de?'bis ':'up to ':'')+p.seats)),fact('Wing span','Spannweite',metres(p.span)),fact('Length','Länge',metres(p.length)),fact('Engines','Motoren',p.engine),
        fact('Speed','Tempo',p.speed&&both(de=>(de?'etwa ':'about ')+number(p.speed,de)+' km/h')),fact('Range','Reichweite',Number(p.range)>0&&both(de=>(de?'etwa ':'about ')+number(p.range,de)+' km')),fact('Built','Gebaut',p.built)].filter(Boolean)})),
    firms:firms.map(f=>{
      const place=home(f)
      return {id:f.id,kind:f.kind,name:name(f),years:[f.years,f.jahre||f.years],land:f.land,home:f.home,text:f.text,event:event(f.event,f.id),craft:craftBy(f.id).map(p=>p.id),sources:sources(f),place:place&&[place[5],place[6]],span:span(f)}
    }),
    // The pioneers stand in the order of their great flights. Their picture is that of their journey.
    people:people.map(p=>{
      for(const id of p.craft)if(!craftOf(id))throw Error('Unknown aircraft of '+p.id+': '+id)
      return {id:p.id,kind:p.kind,name:name(p),years:[p.year+'',p.year+''],lives:p.lives,land:p.land,text:p.text,event:event(p.event,p.id),trip:p.trip||undefined,picture:p.trip&&'portraits/'+p.trip+'.webp',credit:p.trip&&credit(pictures[p.trip]),craft:p.craft,sources:sources(p),span:[p.year,p.year]}
    })
  })
  for(const [id] of startAviation)if(!craftOf(id))throw Error('Unknown aircraft on the start page: '+id)
  console.log(`Early aviation: ${craft.length} aircraft, ${people.length} pioneers, ${firms.length} makers and airlines`)
}
