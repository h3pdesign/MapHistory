import {read} from './vectorMap.js'
import {castleOnMap} from './castleNear.js'

// The small map beside a castle in 3D: the country around it with coast, rivers, borders and towns of today, and the castle in the middle.
// scripts/castle_around.py builds public/castles/around.json and describes it. The colours stand in castles.css, so the map follows the look and the dark setting.
export const W=330,H=210,DEG=55
const UNIT=200,ROOM=12,size=[W,H]
let around
export const load=()=>around??=read('castles/around').catch(error=>{around=null;throw error})
const north=lat=>Math.asinh(Math.tan(lat*Math.PI/180))*180/Math.PI
/** Turns longitude and latitude into the units of the picture, in Mercator's projection, 55 to the degree of latitude at the castle. */
export function frame([lon,lat]){
  const k=DEG*Math.cos(lat*Math.PI/180),middle=north(lat)
  return (x,y)=>[W/2+(x-lon)*k,H/2-(north(y)-middle)*k]
}
/** The points of a line of steps on the picture, or nothing if it lies beside it. */
function course(steps,at,W,H){
  const points=[]
  let x=0,y=0,w=Infinity,n=Infinity,e=-Infinity,s=-Infinity
  for(let i=0;i<steps.length;i+=2){
    x+=steps[i];y+=steps[i+1]
    const p=at(x/UNIT,y/UNIT)
    points.push(p);w=Math.min(w,p[0]);e=Math.max(e,p[0]);n=Math.min(n,p[1]);s=Math.max(s,p[1])
  }
  return e<0||w>W||s<0||n>H?null:points
}
/** Cuts a ring a little outside the picture, so that the coast of a continent does not go into it whole. */
function trimmed(ring,W,H){
  for(const [axis,limit,sign] of [[0,-ROOM,1],[0,W+ROOM,-1],[1,-ROOM,1],[1,H+ROOM,-1]]){
    const out=[],inside=p=>(p[axis]-limit)*sign>=0
    ring.forEach((b,i)=>{
      const a=ring.at(i-1)
      if(inside(a)!==inside(b)){const t=(limit-a[axis])/(b[axis]-a[axis]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
      if(inside(b))out.push(b)
    })
    ring=out
    if(!ring.length)break
  }
  return ring
}
const path=(points,end='')=>points.length?'M'+points.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+end:''
const area=(rings,at,w,h)=>rings.map(r=>course(r,at,w,h)).filter(Boolean).map(r=>path(trimmed(r,w,h),'Z')).join('')
const way=(lines,at,w,h)=>lines.map(l=>course(l,at,w,h)).filter(Boolean).map(l=>path(l)).join('')
/** The names that find room, the larger towns first: [text, x, y, anchor, class], and the dots of their towns. */
export function names({countries,towns},at,german,[W,H]=size,taken=[[W/2-13,H/2-13,W/2+13,H/2+13]]){
  const labels=[],dots=[]
  const free=b=>b[0]>3&&b[1]>3&&b[2]<W-3&&b[3]<H-3&&!taken.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1])
  const town=([rank,lon,lat,en,de=en])=>{
    // Close to the upper and lower edge the name stands a little beside its dot, or Aswan would be missing above Abu Simbel.
    const [x,y]=at(lon,lat),text=german?de:en,wide=text.length*5.9+3,line=Math.min(Math.max(y,10.1),H-10.1)
    if(x<4||y<4||x>W-4||y>H-4||taken.some(t=>x>t[0]&&x<t[2]&&y>t[1]&&y<t[3]))return
    for(const [box,...place] of [[[x+4,line-7,x+6+wide,line+7],x+6,line+3.8,'start'],[[x-6-wide,line-7,x-4,line+7],x-6,line+3.8,'end']])if(free(box)){
      taken.push(box,[x-4,y-4,x+4,y+4]);dots.push([x,y]);labels.push([text,...place,rank<3?'big':'town']);return
    }
  }
  const large=towns.filter(t=>t[0]<3),small=towns.filter(t=>t[0]>=3)
  large.forEach(town)
  for(const [en,de,places] of countries){
    const text=(german?de:en).toUpperCase(),wide=text.length*7.4,spots=[]
    for(let i=0;i<places.length;i+=2){const [x,y]=at(places[i],places[i+1]);if(x>0&&x<W&&y>0&&y<H)spots.push([x,y])}
    if(!spots.length)continue
    // As near as possible to the middle of what is seen of the country.
    const middle=[0,1].map(k=>spots.reduce((sum,p)=>sum+p[k],0)/spots.length),far=p=>Math.hypot(p[0]-middle[0],p[1]-middle[1])
    const box=p=>[p[0]-wide/2,p[1]-7,p[0]+wide/2,p[1]+7],spot=spots.sort((a,b)=>far(a)-far(b)).find(p=>free(box(p)))
    if(spot){taken.push(box(spot));labels.push([text,spot[0],spot[1]+3.5,'middle','country'])}
  }
  small.forEach(town)
  return {labels,dots}
}
const escaped=s=>s.replace(/[&<>]/g,c=>`&#${c.charCodeAt()};`)
/** Land, water, borders and towns as the text of an SVG of the given size. at turns a place into a point on it, taken are boxes that stay free of names. */
export function ground(data,at,german,w,h,taken){
  const {labels,dots}=names(data,at,german,[w,h],taken),pick=(rows,test)=>rows.filter(r=>test(r[0])).map(r=>r[1])
  return `<path class="land" d="${area(data.land,at,w,h)}"/>
    <path class="river" d="${way(pick(data.rivers,r=>r>5),at,w,h)}"/><path class="river wide" d="${way(pick(data.rivers,r=>r<=5),at,w,h)}"/><path class="lake" d="${area(data.lakes,at,w,h)}"/>
    <path class="border" d="${way(pick(data.borders,b=>!b),at,w,h)}"/><path class="border open" d="${way(pick(data.borders,b=>b),at,w,h)}"/>
    ${dots.map(([x,y])=>`<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9"/>`).join('')}
    ${labels.map(([text,x,y,anchor,kind])=>`<text class="${kind}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${escaped(text)}</text>`).join('')}`
}
/** The map as the text of an SVG. */
export function picture(data,spot,german){
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${ground(data,frame(spot),german,W,H)}
    <circle class="halo" cx="${W/2}" cy="${H/2}" r="11"/><circle class="here" cx="${W/2}" cy="${H/2}" r="5.5"/></svg>`
}
/** Draws the country around a castle into an element. */
export async function drawWhere(el,id,german){
  const [data,spot]=await Promise.all([load(),castleOnMap(id)])
  if(!spot)throw Error('No place on the map for '+id)
  el.innerHTML=picture(data,spot.points,german)
}
