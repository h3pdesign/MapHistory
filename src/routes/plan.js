import {kilometres} from '../nearData.js'

// Travel routes without a page: how a stop is written in an address, how long a way takes, and how a route is found.
// The way on the road is estimated from the straight line. Rivers, mountains and ferries are not known here, the maps app finds the real way.
const ROAD=1.3,SPEED=55,VISIT=1.25
/** Hours on the road and with visits that a day may have. */
export const DAY=8
export const mostDays=7,mostStops=30
export const roadKm=(a,b)=>kilometres(a,b)*ROAD
const drive=(a,b)=>roadKm(a,b)/SPEED
export const castleId=p=>p.to?.match(/^#castles\?castle=([\w-]+)$/)?.[1]
const letters={castle:'c',battle:'b',site:'s',event:'e'}
const nameless=p=>castleId(p)||p.to?.match(/^#sites\?site=([\w-]+)$/)?.[1].replace(/^/,'site-')||p.to?.match(/^#([\w-]+-3d)$/)?.[1]
const spotted=/^([cbse])(-?\d+\.\d+),(-?\d+\.\d+)(?:x\d+)?$/

/** The word of each place in an address, both ways: word(place) and place(word). */
export function tokens(places){
  const byWord=new Map,words=new Map,count=new Map
  for(const p of places){
    let word=nameless(p)
    if(!word||byWord.has(word)){
      const at=letters[p.kind]+p.at.map(v=>v.toFixed(3)).join(),n=(count.get(at)||0)+1
      count.set(at,n)
      word=n>1?at+'x'+n:at
    }
    byWord.set(word,p);words.set(p,word)
  }
  return {word:p=>words.get(p),place(word){
    if(byWord.has(word))return byWord.get(word)
    // A place whose position was corrected since.
    const [,letter,lon,lat]=word.match(spotted)||[]
    if(!letter)return
    let best,least=1
    for(const p of places)if(letters[p.kind]===letter&&Math.abs(p.at[1]-lat)<.02){const far=kilometres(p.at,[+lon,+lat]);if(far<least){least=far;best=p}}
    return best
  }}
}
export const writeDays=(days,word)=>days.map(day=>day.map(word).join('~')).join('/')
/** {days,lost}: the days with their places, and how many stops are not known. */
export function readDays(text,place){
  let lost=0
  const seen=new Set
  const days=text.split('/').slice(0,mostDays).map(day=>day.split('~').filter(Boolean).flatMap(word=>{
    const p=place(word)
    if(!p){lost++;return []}
    if(seen.has(p)||seen.size>=mostStops)return []
    seen.add(p)
    return [p]
  })).filter(day=>day.length)
  return {days,lost}
}
/** The ways of each day, as [from, to] places. A day goes on where the last one ended. */
export function ways(days,from,to){
  let last=from
  return days.map((day,i)=>{
    const all=[last,...day,i===days.length-1&&to].filter(Boolean)
    last=day.at(-1)
    return all.slice(1).map((p,k)=>[all[k],p])
  })
}
export const lengthOf=legs=>legs.reduce((sum,[a,b])=>sum+roadKm(a.at,b.at),0)
const total=(stops,from,to)=>lengthOf(ways([stops],from,to)[0]||[])
/** Shortens a route by turning parts of it round. The first and last stop stay, where no start or end is given. */
export function shortest(stops,from,to){
  let list=[...stops],best=total(list,from,to)
  const low=from?0:1,high=list.length-(to?1:2)
  for(let again=true;again;){
    again=false
    for(let i=low;i<high;i++)for(let k=i+1;k<=high;k++){
      const next=[...list.slice(0,i),...list.slice(i,k+1).reverse(),...list.slice(k+1)],length=total(next,from,to)
      if(length<best-.01){list=next;best=length;again=true}
    }
  }
  return list
}
/** Splits stops into days so that the longest day is as short as it can be. */
export function split(stops,count,from,to){
  const n=stops.length,days=Math.min(count,n)
  if(!n)return []
  const legs=stops.map((p,i)=>{const before=i?stops[i-1]:from;return before?drive(before.at,p.at):0}),home=to?drive(stops.at(-1).at,to.at):0
  const hours=(a,b)=>{let sum=(b-a)*VISIT+(b===n?home:0);for(let i=a;i<b;i++)sum+=legs[i];return sum}
  // best[d][b]: [longest day, where the last day begins] for the first b stops in d days.
  const best=[[...Array(n+1)].map((_,b)=>[b?Infinity:0,0])]
  for(let d=1;d<=days;d++)best.push([...Array(n+1)].map((_,b)=>{
    let found=[Infinity,0]
    for(let a=d-1;a<b;a++){const longest=Math.max(best[d-1][a][0],hours(a,b));if(longest<found[0])found=[longest,a]}
    return found
  }))
  const out=[]
  for(let d=days,b=n;d;d--){const a=best[d][b][1];out.unshift(stops.slice(a,b));b=a}
  return out
}
/** Where a place fits best into a route: [position, kilometres that it adds]. */
export function fit(stops,p,from,to){
  const line=[from,...stops,to].filter(Boolean),shift=from?1:0
  let place=0,least=Infinity
  for(let i=from?1:0;i<=line.length-(to?1:0);i++){
    const a=line[i-1],b=line[i],more=(a?roadKm(a.at,p.at):0)+(b?roadKm(p.at,b.at):0)-(a&&b?roadKm(a.at,b.at):0)
    if(more<least){least=more;place=i-shift}
  }
  return [place,least]
}
/** What a place is worth a visit, from what the museum can show of it. Megaliths without a story, and what is gone, are left out. */
export function worth(p){
  if(p.note?.[0].includes('no longer there')||p.note?.[0].startsWith('City in 3D'))return 0
  if(p.kind==='castle')return p.three?3:2
  if(p.kind==='site')return p.three||p.picture?3:p.text?1.5:0
  return p.kind==='battle'?p.three?3:.8:p.events.length>4?2:0
}
/**
 * Finds a route from one place to another, or round one, in so many days. kinds: the kinds of places it may have, skip(place): which to leave out.
 * Returns {days,hours}: no days when nothing lies there or the time is too short, and then the hours that the drive alone takes.
 */
export function findRoute(places,{from,to,days,kinds,skip=()=>false}){
  const budget=days*DAY,straight=drive(from.at,to.at),most=Math.min(mostStops,days*5)
  const left=new Map
  for(const p of places){
    if(!kinds.includes(p.kind)||p===from||p===to)continue
    const value=worth(p)
    if(value&&!skip(p)&&drive(from.at,p.at)+drive(p.at,to.at)+VISIT<=budget)left.set(p,value)
  }
  let stops=[],hours=straight
  while(stops.length<most){
    let found,top=0,cost=0,at=0
    for(const [p,value] of left){
      const [place,km]=fit(stops,p,from,to),more=km/SPEED+VISIT
      if(hours+more>budget){continue}
      if(value/more>top){top=value/more;found=p;cost=more;at=place}
    }
    if(!found)break
    stops.splice(at,0,found)
    left.delete(found)
    hours+=cost
    // Of many places close together some are enough, so that the route goes on.
    for(const [p,value] of left){
      const far=kilometres(p.at,found.at)
      if(far<.3)left.delete(p)
      else if(far<4)left.set(p,value*.6)
    }
  }
  stops=shortest(stops,from,to)
  return {days:split(stops,days,from,to),hours:straight}
}
/** Places close to a route that are not on it, the best first: {place, at, km}. */
export function alongside(places,days,from,to,most=6){
  const stops=days.flat(),on=new Set(stops)
  const near=places.filter(p=>!on.has(p)&&p!==from&&p!==to&&worth(p)>=2&&p.kind!=='event'&&stops.some(s=>Math.abs(s.at[1]-p.at[1])<.3&&kilometres(s.at,p.at)<30)&&!stops.some(s=>kilometres(s.at,p.at)<.3))
  return near.map(place=>{const [at,km]=fit(stops,place,from,to);return {place,at,km}}).filter(s=>s.km<25).sort((a,b)=>worth(b.place)/(b.km+6)-worth(a.place)/(a.km+6)).slice(0,most)
}
const spot=p=>p.at[1].toFixed(5)+','+p.at[0].toFixed(5)
/** The way of one day in a maps app. The person's own position (here) is left out, so no address holds it: without a start the app begins where they are, and a round trip ends at its last stop. */
export function mapsLinks(stops){
  const known=stops.filter(p=>!p.here),start=stops[0].here||known.length<2?null:known[0],end=known.at(-1),between=known.slice(start?1:0,-1)
  return {
    // https://developer.apple.com/documentation/mapkit/unified-map-urls
    apple:'https://maps.apple.com/directions?'+[start&&'source='+spot(start),...between.map(p=>'waypoint='+spot(p)),'destination='+spot(end),'mode=driving'].filter(Boolean).join('&'),
    // https://developers.google.com/maps/documentation/urls/get-started, at most nine stops between start and end
    google:between.length>9?'':'https://www.google.com/maps/dir/?'+['api=1',start&&'origin='+spot(start),'destination='+spot(end),between.length&&'waypoints='+between.map(spot).join('%7C'),'travelmode=driving'].filter(Boolean).join('&')
  }
}
const xml=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`)
/** A file for navigation devices and hiking apps, with a route for each day. i: 0 English, 1 German. */
export function gpx(name,days,i){
  const point=(tag,p)=>`<${tag} lat="${p.at[1].toFixed(5)}" lon="${p.at[0].toFixed(5)}"><name>${xml(p.name[i])}</name></${tag}>`
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Orbiseum" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${xml(name)}</name></metadata>${days.flat().map(p=>point('wpt',p)).join('')}${days.map((day,n)=>`<rte><name>${xml(name)} ${n+1}</name>${day.map(p=>point('rtept',p)).join('')}</rte>`).join('')}</gpx>\n`
}
// A start that another page hands over. It may be where the person is, so it never stands in an address.
let handed
export const planFrom=spot=>{handed=spot}
export const takeStart=()=>{const spot=handed;handed=undefined;return spot}
