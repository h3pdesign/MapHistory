import {geoInterpolate} from 'd3-geo'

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
  return time=>{
    const i=Math.floor(time),from=indices[i],to=indices[i+1]??from
    // Allow time to read on arrival, then ease into and out of each leg.
    const u=Math.max(0,(time-i-.22)/.78)
    const travelled=distance[from]+(distance[to]-distance[from])*u*u*(3-2*u)
    let j=from
    while(j<to&&distance[j+1]<=travelled)j++
    const location=j===to?points[j]:arcs[j]((travelled-distance[j])/arcs[j].distance)
    return {location,km:Math.round(travelled*6371),trail:{type:'LineString',coordinates:[...points.slice(0,j+1),location]}}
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
