// What lies around a point of the Earth: castles, battles, sites and the other events of the archive. Without a page, so that scripts/near.mjs packs
// the same places for the Apple Watch.
import {battleOf} from './battles/index.js'
import {castles3d,kindOfCastle,planned} from './castles/index.js'
import {normalize} from './historyPanel.js'
import {cityLink,links} from './links.js'
import {site as megalith,unpack} from './megalithMap.js'
import {cities} from './plans.js'
import {sites as museumSites} from './siteMuseum/halls.js'
import {startCities} from './startCities.js'

const rad=Math.PI/180
/** Kilometres between two places [longitude, latitude], on a sphere. */
export function kilometres([a,b],[c,d]){
  const h=Math.sin((d-b)*rad/2)**2+Math.cos(b*rad)*Math.cos(d*rad)*Math.sin((c-a)*rad/2)**2
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)))
}
/** The direction from the first place to the second, in degrees from north to the east. */
export function bearing([a,b],[c,d]){
  const turn=(c-a)*rad
  return (Math.atan2(Math.sin(turn)*Math.cos(d*rad),Math.cos(b*rad)*Math.sin(d*rad)-Math.sin(b*rad)*Math.cos(d*rad)*Math.cos(turn))/rad+360)%360
}
const both=(a,b)=>[0,1].map(i=>a[i]+' · '+b[i])
const since=(year,about)=>[['c. ',' BCE',''],['ca. ',' v. Chr.','']].map(([c,before])=>(about?c:'')+Math.abs(year)+(year<0?before:''))
const states={B:['Castle','Burg'],S:['Palace','Schloss'],F:['Fortress','Festung'],O:['Castle of an order or the crusaders','Ordens- oder Kreuzfahrerburg'],T:['Tower or monument','Turm oder Denkmal'],C:['Church','Kirche']}
const ends={R:['ruin','Ruine'],X:['no longer there','nicht mehr vorhanden']}
const from=([year])=>since(year).map((text,i)=>(i?'ab ':'from ')+text)

/** The castles of public/castles/map.json. */
export const castlePlaces=rows=>rows.map(([,dates,lon,lat,en,de,text,german,,plan,id=plan])=>{
  const three=castles3d.find(c=>c.plan===id&&!(c.list in planned)),[,year,about]=dates[0],last=dates.at(-1)[0]
  const kind=states[dates.findLast(([state])=>states[state])?.[0]]||states.B,end=ends[last]
  return {kind:'castle',at:[lon,lat],name:[en,de],note:both(end?both(kind,end):kind,since(year,about)),text:[text,german],three:!!three,picture:three?.picture,
    to:three?three.link:`${links.history}?area=ã&years=1000-${Math.max(1900,year)}&at=${lon},${lat},400`}
})
// Two lists may hold the same place, such as Stonehenge. The first one stays.
function once(places){
  const kept=new Map
  return places.filter(p=>{
    const names=[...new Set(p.name.map(normalize))]
    if(names.some(n=>kept.get(n)?.some(at=>kilometres(at,p.at)<2)))return false
    for(const n of names)kept.set(n,[...kept.get(n)||[],p.at])
    return true
  })
}
/** Churches, temples, old towns and digs that the museums show, then the megaliths of public/megaliths. */
export function sitePlaces({total,kinds,best},list){
  const shown=castles3d.filter(c=>c.list in planned).flatMap(c=>{
    const view=cities.find(p=>p.id===c.plan)?.view
    return view?[{kind:'site',at:view.slice(0,2),name:c.name,note:both(kindOfCastle(c),from(c.years)),text:c.about,three:true,picture:c.picture,to:c.link}]:[]
  })
  const towns=startCities.flatMap(([to,picture,,name,text])=>{
    const view=cities.find(c=>cityLink(c.id)===to)?.view
    return view?[{kind:'site',at:view.slice(0,2),name,note:['City in 3D','Stadt in 3D'],text,three:true,picture:`./start/${picture}.webp`,to}]:[]
  })
  const dug=[...museumSites.values()].filter(s=>s.plan?.view).map(s=>({kind:'site',at:s.plan.view.slice(0,2),name:s.name,note:both(['Ground plan','Grundriss'],s.land),text:s.about,picture:s.picture,to:links.sites+'?site='+s.id}))
  const stone=(at,name,note,text)=>({kind:'site',at,name,note,text,to:`${links.history}?area=m&years=-9600-1700&at=${at},2500`})
  const known=best.map(([,en,de,,,lon,lat,name,german,text])=>stone([lon,lat],[name,german],[en,de],text?.slice(0,2)))
  const map={kinds,list,chunks:unpack(list)},others=map.chunks.flatMap((chunk,id)=>Array.from({length:chunk.points.length/2},(_,i)=>{
    const {names,points,record}=megalith(map,id,i),kind=record[5],named=names[0]!==kind[0]
    return stone(points.map(v=>+v.toFixed(4)),named?names:kind,named?kind:['Megalithic site','Megalithische Stätte'])
  }))
  // Sites without a name of their own are never the same.
  const named=p=>p.note[0]!=='Megalithic site'
  return [...once([...shown,...towns,...dug,...known,...others.filter(named)]),...others.filter(p=>!named(p))]
}
const uncertain=/unknown|uncertain|\?/
/** Whether an event belongs to its place: no work of art, stop of a journey, tale of a saga or place that nobody knows. Watch/NearMe.swift has the same rule. */
export const settled=([,,marks,topic,,,,place])=>topic!=='x'&&!/[œÞ]/.test(marks)&&!uncertain.test(place)
/** The events of src/records.js: each battle, wreck and dig for itself, all others of a place together. */
export function eventPlaces(rows){
  const towns=new Map,out=[]
  for(const r of rows){
    if(!settled(r))continue
    const [year,about,,topic,,lon,lat,en,de,title,german]=r,event={name:[title,german],when:eventYear(year,about),to:`${links.history}?event=${encodeURIComponent(year+' '+title)}&found`}
    if('bwse'.includes(topic)){
      const battle=battleOf(r)
      out.push({kind:topic==='b'||topic==='w'?'battle':'site',at:[lon,lat],name:event.name,note:both(event.when,[en,de]),three:!!battle,picture:battle&&`./battles/tables/${battle.id}.webp`,to:battle?'#'+battle.id:event.to})
      continue
    }
    // The points of a town lie a little apart from event to event.
    const same=towns.get(en)||[],town=same.find(p=>kilometres(p.at,[lon,lat])<3)
    if(town)town.events.push(event)
    else towns.set(en,[...same,{kind:'event',at:[lon,lat],name:[en,de],events:[event]}])
  }
  return [...out,...[...towns.values()].flat()]
}
export const eventYear=(year,about)=>since(year,about).map((text,i)=>text+(year>0&&year<1000?[' CE',' n. Chr.'][i]:''))

/** The places within so many kilometres, nearest first. */
export function around(places,here,reach){
  const tall=reach/111.1+.01
  return places.filter(p=>Math.abs(p.at[1]-here[1])<tall).map(p=>({...p,far:kilometres(here,p.at),turn:bearing(here,p.at)})).filter(p=>p.far<=reach).sort((a,b)=>a.far-b.far)
}
/** Kilometres to the east and south of a place on a map in Mercator's projection, as Apple Maps draws it (NearPicture in iOS/NearMap.swift). */
export function onMap([a,b],[c,d]){
  const scale=6371*Math.cos(b*rad),tall=lat=>Math.asinh(Math.tan(lat*rad))
  return [(((c-a)%360+540)%360-180)*rad*scale,(tall(b)-tall(d))*scale]
}
export const reaches=[5,10,25,50,100]
/** The smallest circle with enough to see, or the widest. */
export const reachFor=(found,circles=reaches)=>circles.find(r=>found.filter(p=>p.far<=r).length>=12)||circles.at(-1)
/** Places with a name in which a word begins like this. Names that start with it come first, short ones and towns with many events before others. */
export function placesNamed(places,words,most=6){
  const term=normalize(words.trim()),seen=new Set
  if(term.length<2)return []
  const rank=p=>Math.min(p.events?.length||0,40)-p.name[0].length+(p.name.some(n=>normalize(n)===term)?1e4:0)+(p.name.some(n=>normalize(n).startsWith(term))?1e3:0)
  return places.filter(p=>p.kind!=='battle'&&p.name.some(n=>(' '+normalize(n)).includes(' '+term))).sort((a,b)=>rank(b)-rank(a)).filter(p=>{
    const key=p.name[0]+Math.round(p.at[0])+' '+Math.round(p.at[1])
    return !seen.has(key)&&seen.add(key)
  }).slice(0,most)
}
