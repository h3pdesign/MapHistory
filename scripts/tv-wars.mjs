// The World Wars for the TV app: the overview of src/worldWars.js and the comparison of the navies of src/navies.js.
// The armies are in scripts/tv-armies.mjs.
// TV/WarsTV.swift and TV/NaviesTV.swift show them. The app draws the maps of the overview with src/tv/wars.js.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {sources as warSources,themes,toll} from '../src/worldWarsData.js'
import {between,lost,names,sources,wars} from '../src/naviesData.js'
import {startWars} from '../src/startWars.js'
import {packArmies} from './tv-armies.mjs'
import {inBoth} from './tv-slavetrade.mjs'
import {battles as fought} from '../src/battles/index.js'
import {planeModels} from '../src/airRegister.js'
import {landModels} from '../src/land/register.js'
import {halls,pieces} from '../src/worldWars/halls.js'
import {range,tables} from '../src/worldWars/toll.js'

const load=async file=>JSON.parse(await readFile('public/'+file,'utf8'))
/** Where an address of the website leads in the app: a kind, an id and the number of an event. */
function goal(href,known,area='A'){
  const [name,query]=href.slice(1).split('?'),asked=new URLSearchParams(query)
  if(name==='navies'||name==='armies')return {kind:name,id:asked.get('war')||undefined}
  if(name==='zeppelins')return {kind:'zeppelins',id:asked.get('flight')||asked.get('ship')||undefined}
  if(name!=='history')return {kind:'battle',id:name}
  if(asked.get('raids'))return {kind:'raids',id:asked.get('raids')}
  if(asked.get('area'))return {kind:'area',id:asked.get('area')}
  const title=asked.get('event'),cut=title.indexOf(' '),event=known.get(title.slice(0,cut)+title.slice(cut+1))
  if(!event)throw Error('The World Wars lead to an event that is not there: '+title)
  return {kind:'event',id:area,event}
}
const both=text=>Array.isArray(text)?text:[text,text]
// The years of the pictures, as yearOf() in src/worldWars/page.js writes them.
export const yearOf=year=>[year,year.replace('c. ','um ').replace('before ','vor ').replace(/^(\d+)s$/,'$1er Jahre')]
/** The halls of the museum with their pictures. TV/WarsTV.swift shows them with the maps of the wars and the numbers of the dead. */
export async function packWarHalls({out,save,known,texts}){
  const pictures=JSON.parse(await readFile('src/worldWars/pictures.json','utf8')),stills=JSON.parse(await readFile('src/battleMuseum/stills.json','utf8')),folder='museums/worldwars/'
  const cards=new Map(themes.flatMap(row=>row.cards).map(card=>[card[0],card])),ratio=([w,h])=>+(w/h).toFixed(3),hung=[...pieces.values()]
  const small=({id})=>pictures[id][0]<=460&&pictures[id][1]<=560
  await mkdir(out+'/'+folder+'large',{recursive:true})
  await Promise.all(hung.flatMap(p=>[copyFile(`public/worldwars/museum/${p.id}.webp`,`${out}/${folder}${p.id}.webp`),...small(p)?[]:[copyFile(`public/worldwars/museum/large/${p.id}.avif`,`${out}/${folder}large/${p.id}.avif`)]]))
  const model=['Model in 3D','Modell in 3D'],item=ref=>{
    const [kind,id]=ref.includes(':')?ref.split(':'):['piece',ref]
    if(kind==='battle'){const b=fought.find(b=>b.id===id);return {picture:`museums/battles/${id}.webp`,ratio:ratio(stills[id]),name:both(b.name),lines:[both(b.date),['Table model','Tischmodell']],go:['battle',id]}}
    if(kind==='unit')return {picture:`ships/land-${id}.webp`,ratio:1.5,name:both(landModels.find(m=>m.id===id).n),lines:[model],go:['unit',id]}
    if(kind==='plane'){const p=planeModels.find(p=>p.id==='air-'+id);return {picture:`ships/land-air-${id}.webp`,ratio:1.5,name:both(p.n),lines:[both(p.type),model],go:['unit','air-'+id]}}
    const p=pieces.get(id)
    return {picture:`${folder}${id}.webp`,ratio:ratio(pictures[id]),frame:'dark',name:both(p.name),lines:[yearOf(p.year)],go:['warpiece',id]}
  }
  const door=given=>{
    const [href,,,years,name]=typeof given==='string'?cards.get(given):given
    if(href.startsWith('#writers'))return {name,go:['museum','writers']}
    if(!href.startsWith('#history'))return {name,go:['link',href]}
    const to=goal(href,known)
    return {name:to.kind==='area'?name.map(n=>n+', '+years):name,go:to.kind==='event'?['event','A',String(to.event)]:[to.kind,to.id]}
  }
  await save('museums/worldwars',{title:['Museum of the World Wars','Museum der Weltkriege'],views:[{id:'halls',tab:['Halls','Säle'],
    text:['Two wars within one lifetime cost more than seventy million people their lives. This museum tells how they came about, how they were fought and what was done to people: in photographs, on maps and in the themes of this app.','Zwei Kriege innerhalb eines Menschenlebens kosteten mehr als siebzig Millionen Menschen das Leben. Dieses Museum erzählt, wie es dazu kam, wie sie geführt wurden und was Menschen angetan wurde: in Fotografien, auf Karten und in den Themen dieser App.'],
    halls:halls.map(h=>({title:h.title,dates:both(h.dates),wall:h.wall,text:h.course===undefined?h.text:texts[h.course].text,hanging:h.hang.map(item),standing:h.stand.map(item),
      links:[...h.course===undefined?[]:[{name:['The war on the map, day by day','Der Krieg auf der Karte, Tag für Tag'],go:['wars',String(h.course+1)]}],...h.toll?[{name:['The dead in numbers','Die Toten in Zahlen'],go:['wars','dead']}]:[],...h.doors.map(door)]}))}]})
  await save('museums/worldwars-pieces',hung.map(p=>{
    const [,,,author,licence]=pictures[p.id],free=licence==='Public domain'?['public domain','gemeinfrei']:[licence,licence],cut=p.event?.indexOf(' '),event=p.event&&known.get(p.event.slice(0,cut)+p.event.slice(cut+1))
    if(p.event&&!event)throw Error('Unknown event of the museum of the World Wars: '+p.event)
    return {id:p.id,hall:[p.hall.number,p.hall.title],wall:p.hall.wall,name:p.name,picture:small(p)?`${folder}${p.id}.webp`:`${folder}large/${p.id}.avif`,ratio:ratio(pictures[p.id]),work:!small(p)||undefined,
      about:[yearOf(p.year)],text:p.text,links:event?[{name:['On the map','Auf der Karte'],go:['event','A',String(event)]}]:[],credit:['Picture: ','Bild: '].map((word,i)=>word+(author?author+', ':'')+free[i]+', Wikimedia Commons')}
  }))
}
export async function packWars({out,save,known}){
  const texts=await load('worldwars/overview.json'),maps=await Promise.all(['ww1','ww2'].map(id=>load(id+'/stages.json')))
  await mkdir(out+'/worldwars',{recursive:true})
  const cards=[]
  // The parts of the register have no address in the app.
  for(const {id,name,cards:row} of themes)cards.push({id,name,cards:(await Promise.all(row.filter(([href])=>!href.startsWith('#ships')).map(async ([href,image,belongs,years,title,text])=>{
    const to=goal(href,known)
    const picture=image&&'worldwars/'+image.replaceAll('/','-')
    if(image)await copyFile('public/'+image,out+'/'+picture)
    return {goal:to,picture:picture||undefined,wars:belongs,years,name:title,text}
  })))})
  await save('worldwars/index',{
    wars:maps.map(({sides,stages},i)=>({area:String(i+1),years:['1914–1918','1937–1945'][i],name:[['First World War','Erster Weltkrieg'],['Second World War','Zweiter Weltkrieg']][i],text:texts[i].text,
      sides:Object.entries(sides).filter(([side])=>side!=='-').map(([id,[tone,...name]])=>({id,tone,name})),
      stages:stages.map(([date,en,de,held])=>({date,name:[en,de],sides:Object.keys(sides).filter(side=>side!=='-'&&Object.values(held).some(([,holder,...parts])=>holder===side||parts.some(([part])=>part===side)))})),
      chapters:texts[i].chapters.map(({events,...chapter})=>({...chapter,events:events.map(([title,...name])=>({event:goal('#history?event='+title,known).event,name}))}))})),
    toll,tables:tables.map(({war,name,note,source,rows})=>{
      const most=Math.max(...rows.map(r=>r[2]))
      return {war,name,note,source:source[1],rows:rows.map(([who,low,high])=>({who,low:low/most,high:high/most,number:inBoth(()=>range(low,high))}))}
    }),themes:cards,sources:warSources.map(([name])=>name),
    start:startWars.map(([href,,years,...name])=>({goal:goal(href,known),years,name}))
  })
  await packWarHalls({out,save,known,texts})
  const page=await readFile('src/navies.js','utf8'),css=await readFile('src/navies.css','utf8')
  // The outlines of the ships, also those that the page builds for the age of sail.
  const hulls=Function(page.match(/^const hulls=\{[\s\S]*?(?=^const shipShape)/m)[0]+';return hulls')()
  const codes=Function('return '+page.match(/^  const codes=(\{.*\})$/m)[1])()
  const tone=id=>css.match(new RegExp(`--${id==='-'?'none':id}:light-dark\\((#\\w{6})`))[1]
  // An outline is a list of rings of points. Curves become short lines.
  const outline=([wide,d,high=19])=>{
    const rings=[],round=n=>+n.toFixed(2);let at=[0,0],ring,bend
    const curve=(a,b,x,y)=>{const from=at;for(const t of [.25,.5,.75,1])go([(1-t)**2*from[0]+2*t*(1-t)*a+t*t*x,(1-t)**2*from[1]+2*t*(1-t)*b+t*t*y]);bend=[2*x-a,2*y-b]}
    const go=to=>ring.push((at=to).map(round))
    for(const [,letter,rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)){
      const n=(rest.match(/-?\d*\.?\d+/g)||[]).map(Number)
      if(letter==='M'){rings.push(ring=[]);go([n[0],n[1]]);for(let i=2;i<n.length;i+=2)go([n[i],n[i+1]])}
      else if(letter==='L')for(let i=0;i<n.length;i+=2)go([n[i],n[i+1]])
      else if(letter==='H')for(const x of n)go([x,at[1]])
      else if(letter==='V')for(const y of n)go([at[0],y])
      else if(letter==='h')for(const x of n)go([at[0]+x,at[1]])
      else if(letter==='v')for(const y of n)go([at[0],at[1]+y])
      else if(letter==='Q')curve(...n)
      else if(letter==='T')curve(...bend,...n)
      else if(letter!=='Z')throw Error('Unknown outline of a ship: '+letter)
    }
    return {wide,high,rings}
  }
  await packArmies({out,save,outline,goal:(href,area)=>goal(href,known,area)})
  const cite=ids=>ids.map(id=>sources[id][0]).join(' · ')
  const order=wars.map((w,i)=>i).sort((a,b)=>wars[a].years.localeCompare(wars[b].years))
  await save('worldwars/navies',{wars:order.map(i=>{
    // Under sail most ships were taken and not sunk. The two World Wars have the places 0 and 1.
    const w=wars[i],sail=i>1,others=lost[i].some(s=>s.navy==='ot'||s.by==='ot')?['ot']:[],hull=kind=>outline(hulls[sail?kind+'Sail':kind]),second=i===1?1:0
    const pick=list=>Array.isArray(list[0])?list[second]:list
    // The rows of the table add up to the ships of the list.
    if([...w.navies,...others].flatMap(a=>[...w.navies,...others,'-'].map(b=>between(i,a,b).length)).reduce((a,b)=>a+b)!==lost[i].length)throw Error('A ship of the navies is missing')
    return {id:w.id,sail,map:w.map,years:w.years,name:w.name,text:w.hero,
      navies:[...w.navies,...others,'-'].map(id=>({id,tone:tone(id),code:id==='-'&&sail?['Sea','See']:pick(codes[id]),name:id==='-'&&sail?['Storm, wreck or fire','Sturm, Strandung, Feuer']:pick(names[id])})),
      kinds:Object.entries(w.kinds).map(([id,name])=>({id,name,...hull(id)})),causes:Object.entries(w.causes).map(([id,name])=>({id,name})),
      classes:w.classes.map(([,name,,shape])=>({name,...hull(shape)})),groups:w.groups.map(([kinds,one,many])=>({kinds,name:[one,many]})),
      fleetNote:w.fleetNote,counts:w.counts,source:cite(w.from),unknown:w.unknown,
      fleets:w.fleets.map(f=>({navy:f.navy,strength:f.strength,lost:f.lost,source:cite(f.from)})),
      ships:lost[i],
      battles:w.battles.map(([date,name,winner,losers,text,target,other])=>({date,name,winner,losers:losers.split(' '),text,goal:target?goal('#'+target,known):undefined,other:other||undefined})),
      more:w.more.map(([navy,name,ships,tons,text,source])=>({navy:navy||'-',name,ships,tons:tons||undefined,text,source:cite([source])})),
      uboats:w.uboats?.map(([navy,count])=>({navy,count})),
      dead:w.dead.map(([navy,count,missing,part,text,from,label])=>({navy,count,missing,part,text,source:cite(from),label}))}
  })})
}
