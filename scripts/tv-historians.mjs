// The Greek and Roman historians for the TV app, with the figures and words of src/historians.js. TV/HistoriansTV.swift shows them.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {startHistorians} from '../src/startHistorians.js'

const load=async name=>JSON.parse(await readFile('public/historians/'+name+'.json','utf8'))
/** The points of a path of M, l and z, each line as x, y, x, y and so on. */
function lines(d){
  if(/[^Mlz\d\s.-]/.test(d))throw Error('Unknown path of a journey')
  return d.split('M').slice(1).map(part=>{
    const [first,rest='']=part.replace('z','').split('l'),points=first.trim().split(/\s+/).map(Number),moves=rest.trim().split(/\s+/).filter(Boolean).map(Number)
    let [x,y]=points
    for(let n=0;n<moves.length;n+=2)points.push(x+=moves[n],y+=moves[n+1])
    return points
  })
}
export async function packHistorians({out,save,known}){
  const {groups,people,places,meetings,passages,pictures}=await load('map'),{size,land,travels}=await load('travels')
  const event=(year,title)=>{
    const found=known.get(year+title)
    if(!found)throw Error('No event for the historians: '+year+' '+title)
    return found
  }
  await mkdir(out+'/historians',{recursive:true})
  for(const key of Object.keys(pictures))await copyFile(`public/art/people/${key}.webp`,`${out}/historians/${key}.webp`)
  const events=new Map()
  for(const [year,en,de,,,by,work,werk,at,text,wort] of passages){
    const id=event(year,en)
    if(!events.has(id))events.set(id,{event:id,year,name:[en,de],passages:[]})
    events.get(id).passages.push({by,text:[text,wort],from:[work+' '+at,werk+' '+at]})
  }
  await save('historians/index',{
    groups:groups.map(([tone,...name])=>({tone,name})),
    people:people.map(([id,group,en,de,name,voll,born,died,text,wort,homes,{dates,covers:[a,b,...tells],works,used,quote,journey,source}])=>{
      const image=pictures[id],licence=image?.[2]
      return {id,group,short:[en,de],name:[name,voll],life:[born,died],text:[text,wort],dates,covers:[a,b],tells,used,journey:Boolean(journey),source:source[0],
        homes:homes.map(([place,c,d,guess])=>({name:places[place].slice(2),years:[c,d],guess:Boolean(guess)})),
        works:works.map(([title,titel,about,kurz])=>({title:[title,titel],text:[about,kurz]})),
        quote:quote&&{text:quote.slice(0,2),from:[quote[2]+' '+quote[4],quote[3]+' '+quote[4]]},
        picture:image&&{shows:image.slice(4),credit:[licence,licence==='Public domain'?'Gemeinfrei':licence].map(l=>[image[1],l,'Wikimedia Commons'].filter(Boolean).join(' · '))}}
    }),
    events:[...events.values()],
    lives:meetings.map(([year,who,,,en,de,text,wort])=>({event:event(year,en),who,year,name:[en,de],text:[text,wort]})),
    map:{size,land:lines(land)},
    trips:Object.entries(travels).map(([id,[,dates,en,de,about,kurz,way,stops]])=>({id,dates:[dates,dates.replace('BCE','v. Chr.').replace('c. ','um ')],name:[en,de],text:[about,kurz],lines:lines(way),
      stops:stops.map(([x,y,...name])=>({at:[x,y],name:name.slice(0,2)}))})),
    start:startHistorians.map(([id])=>id)
  })
}
