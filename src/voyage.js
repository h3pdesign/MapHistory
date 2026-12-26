import {geoInterpolate} from 'd3-geo'
import {course} from './vectorMap.js'
import {pass} from './steady.js'

// Match in order so a return to the same harbour gets its own timeline position.
// Keep the intermediate course changes and both sides of each date-line crossing.
export function voyageTrack(line,stops){
  const points=line.geometry.coordinates.flat()
  const distance=[0]
  const arcs=points.slice(1).map((p,i)=>{
    const arc=geoInterpolate(points[i],p)
    distance.push(distance[i]+arc.distance)
    return arc
  })
  let cursor=0
  const indices=stops.map(stop=>{
    const [lon,lat]=stop.geometry.coordinates
    while(cursor<points.length&&(points[cursor][0]!==lon||points[cursor][1]!==lat))cursor++
    if(cursor===points.length)throw Error('Station fehlt auf der Route: '+stop.properties.name)
    return cursor++
  })
  // In the air there is no halt at each stop: the legs of one flight follow each other in one movement.
  const modeAt=j=>line.geometry.modes?.findLast(m=>m.start<=j)?.mode||'sea'
  const flown=indices.map((from,i)=>i<indices.length-1&&indices[i+1]>from&&modeAt(from)==='air'&&modeAt(indices[i+1]-1)==='air'),flights=[]
  flown.forEach((air,i)=>{
    if(!air)return
    let first=i,last=i+1
    while(flown[first-1])first--
    while(flown[last])last++
    flights[i]=flights[first]||pass(indices.slice(first,last+1).map((j,k)=>[first+k+(k?0:.22),distance[j]]))
  })
  return time=>{
    const i=Math.floor(time),from=indices[i],to=indices[i+1]??from
    // Allow time to read on arrival, then ease into and out of each leg.
    const u=Math.max(0,(time-i-.22)/.78)
    const travelled=flights[i]?Math.max(distance[from],Math.min(distance[to],flights[i](time))):distance[from]+(distance[to]-distance[from])*u*u*(3-2*u)
    let j=from
    while(j<to&&distance[j+1]<=travelled)j++
    const location=j===to?points[j]:arcs[j]((travelled-distance[j])/arcs[j].distance)
    const modes=line.geometry.modes,mode=modeAt(j)
    // A place somewhat ahead on this leg, for the bow. None at a stop where the journey ends.
    const reach=travelled+Math.max(.004,(distance[to]-distance[from])*.12)
    let ahead=j
    while(ahead<to&&distance[ahead]<reach)ahead++
    const next=ahead>j?points[ahead]:null
    return {location,mode,next,km:Math.round(travelled*6371),trail:{modes,type:'LineString',coordinates:[...points.slice(0,j+1),location]}}
  }
}

export function expeditionLeader(id,date){
  if(id==='rhein')return 'Georg Forster & Alexander von Humboldt'
  if(id==='russland')return 'Georg & Johann Reinhold Forster'
  if(id==='resolution')return 'HMS Resolution · James Cook · Georg Forster'
  if(id==='endeavour')return 'HMS Endeavour · James Cook'
  const leader=date>='1779-08-22'?'John Gore':date>='1779-02-14'?'Charles Clerke':'James Cook'
  return 'HMS Resolution · '+leader
}

// Offsets refer to flattened vertices, including both sides of the date line.
const sections=new WeakMap()
export function courseSections(geometry){
  if(sections.has(geometry))return sections.get(geometry)
  const points=geometry.type==='LineString'?geometry.coordinates:geometry.coordinates.flat()
  const modes=geometry.modes||[{start:0,mode:'sea'}]
  const parts=[]
  for(const [i,{start,mode}] of modes.entries()){
    if(start>=points.length-1)break
    const end=modes[i+1]?.start??points.length-1
    parts.push({mode,type:'LineString',coordinates:points.slice(start,end+1)})
  }
  sections.set(geometry,parts)
  return parts
}

// Pieces of up to REACH degrees with their mode of travel, so that only those in view are drawn and a
// voyage across the date line does not tear. Dashes start again with each piece.
const REACH=30,cut=new WeakMap()
export function pieces(geometry){
  if(cut.has(geometry))return cut.get(geometry)
  const found=courseSections(geometry).flatMap(({mode,coordinates})=>{
    const out=[]
    let line=[coordinates[0]],long=0
    const close=()=>out.push(Object.assign(course(line),{mode}))
    coordinates.slice(1).forEach((end,i)=>{
      const arc=geoInterpolate(coordinates[i],end),degrees=arc.distance*180/Math.PI,steps=Math.ceil(degrees/2)
      for(let k=1;k<=steps;k++){
        const [lon,lat]=arc(k/steps),before=line.at(-1)[0]
        line.push([lon+360*Math.round((before-lon)/360),lat])
        long+=degrees/steps
        if(long>REACH){close();line=[line.at(-1)];long=0}
      }
    })
    if(line.length>1)close()
    return out
  })
  cut.set(geometry,found)
  return found
}
