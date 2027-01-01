import {ground,load} from '../castleWhere.js'
import {apart} from '../paper/map.js'

// The small map of a route: coast, rivers and towns of src/castleWhere.js, and the stops with their numbers in the colour of their day.
export const colours=['#116654','#a3402f','#2a6099','#8f5b10','#64509c','#1a6c80','#9a3f78']
const S=360,rim=34,north=lat=>Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI,n=v=>v.toFixed(1)
/** Places the points on a square so that all are seen, no closer than a town needs. */
export function frameOf(points){
  const xs=points.map(p=>p[0]),ys=points.map(p=>north(p[1])),mid=all=>(Math.min(...all)+Math.max(...all))/2,wide=all=>Math.max(...all)-Math.min(...all)
  const k=Math.min(900,(S-2*rim)/Math.max(wide(xs),wide(ys),1e-6)),x=mid(xs),y=mid(ys)
  return (lon,lat)=>[S/2+(lon-x)*k,S/2-(north(lat)-y)*k]
}
/** The map is only drawn around castles. Elsewhere neither land nor sea is known, and that is shown, in squares of one degree. */
function unknown(data,at){
  const inside=(lon,lat)=>data.reach.some(([w,s,e,t])=>lon>=w&&lon<e&&lat>=s&&lat<t)
  let d=''
  for(let lat=-85;lat<85;lat++){
    const top=at(0,lat+1)[1],low=at(0,lat)[1]
    if(low<0||top>S)continue
    for(let lon=-180,from=null;lon<=180;lon++){
      const open=lon<180&&at(lon+1,0)[0]>0&&at(lon,0)[0]<S&&!inside(lon,lat)
      if(open)from??=lon
      else if(from!==null){d+=`M${n(at(from,0)[0])} ${n(top-.3)}H${n(at(lon,0)[0])}V${n(low+.3)}H${n(at(from,0)[0])}Z`;from=null}
    }
  }
  return d&&`<path class="void" d="${d}"/>`
}
/** days: lists of places; from and to: start and end, if there are any. */
export function routePicture(data,days,from,to,german){
  const ends=[from,to].filter(Boolean),at=frameOf([...days.flat(),...ends].map(p=>p.at)),radius=8
  const marks=days.flatMap((day,d)=>day.map(p=>({d,at:at(...p.at)}))).map((m,i)=>({...m,x:m.at[0],y:m.at[1],label:i+1}))
  apart(marks,radius,S,S)
  const known=data&&[...days.flat(),...ends].some(({at:[x,y]})=>data.reach.some(([w,s,e,t])=>x>=w&&x<=e&&y>=s&&y<=t))
  const taken=[...marks.map(m=>[m.x-radius-1,m.y-radius-1,m.x+radius+1,m.y+radius+1]),...ends.map(p=>at(...p.at)).map(([x,y])=>[x-7,y-7,x+7,y+7])]
  let last=from&&at(...from.at),line=''
  for(const m of marks){if(last)line+=`<path class="leg" stroke="${colours[m.d]}" d="M${last.map(n).join(' ')}L${m.at.map(n).join(' ')}"/>`;last=m.at}
  if(to&&last)line+=`<path class="leg" stroke="${colours[days.length-1]}" d="M${last.map(n).join(' ')}L${at(...to.at).map(n).join(' ')}"/>`
  return `<svg viewBox="0 0 ${S} ${S}" aria-hidden="true">${known?ground(data,at,german,S,S,taken)+unknown(data,at):`<rect class="land" width="${S}" height="${S}"/>`}${line}
    ${ends.map(p=>at(...p.at)).map(([x,y])=>`<circle class="end" cx="${n(x)}" cy="${n(y)}" r="5"/>`).join('')}
    ${marks.map(m=>Math.hypot(m.x-m.at[0],m.y-m.at[1])>3?`<path class="lead" stroke="${colours[m.d]}" d="M${m.at.map(n).join(' ')}L${n(m.x)} ${n(m.y)}"/><circle cx="${n(m.at[0])}" cy="${n(m.at[1])}" r="2.2" fill="${colours[m.d]}"/>`:'').join('')}
    ${marks.map(m=>`<g data-stop="${m.label}"><circle class="stop" cx="${n(m.x)}" cy="${n(m.y)}" r="${radius}" fill="${colours[m.d]}"/><text class="number" x="${n(m.x)}" y="${n(m.y+3.3)}">${m.label}</text></g>`).join('')}</svg>`
}
export const loadGround=()=>load().catch(error=>{console.warn(error);return null})
