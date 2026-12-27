import {readingTime} from '../readingTime.js'
import {ease,pass} from '../steady.js'

// The way of a flight over the globe and what is told when. Places are unit vectors: y points to the North Pole,
// x to 0° of longitude at the equator, z to 90° west. Lengths are kilometres.
export const R=6371
const rad=Math.PI/180
export const unit=(lon,lat)=>[Math.cos(lat*rad)*Math.cos(lon*rad),Math.sin(lat*rad),-Math.cos(lat*rad)*Math.sin(lon*rad)]
export const place=([x,y,z])=>[Math.atan2(-z,x)/rad,Math.asin(Math.max(-1,Math.min(1,y)))/rad]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)}
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
export const apart=(a,b)=>2*Math.asin(Math.min(1,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2))*R
/** Minutes since 1900 of a date such as 1917-11-21 08:30. Without a time it is noon. */
export function minutes(text){
  if(!text)return null
  const [day,time]=text.split(' '),[y,m=1,d=1]=day.split('-').map(Number),[h,min]=(time||'12:00').split(':').map(Number)
  return (Date.UTC(y,m-1,d)-Date.UTC(1900,0,1))/6e4+h*60+min
}

/** Bends the way softly through all its points. A straight line of two points becomes the shortest way over the globe. */
function bend(points){
  const out=[],marks=[0],n=points.length
  for(let i=0;i<n-1;i++){
    const p1=points[i],p2=points[i+1],p0=points[i-1]||mix(p2,p1,2),p3=points[i+2]||mix(p1,p2,2)
    const root=(a,b)=>Math.sqrt(Math.max(1e-7,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))),t1=root(p0,p1),t2=t1+root(p1,p2),t3=t2+root(p2,p3)
    const steps=Math.max(6,Math.min(90,Math.ceil(apart(p1,p2)/12)))
    for(let k=i?1:0;k<=steps;k++){
      const t=t1+(t2-t1)*k/steps,a1=mix(p0,p1,t/t1),a2=mix(p1,p2,(t-t1)/(t2-t1)),a3=mix(p2,p3,(t-t2)/(t3-t2)),b1=mix(a1,a2,t/t2),b2=mix(a2,a3,(t-t1)/(t3-t1))
      out.push(norm(mix(b1,b2,(t-t1)/(t2-t1))))
    }
    marks.push(out.length-1)
  }
  return {out,marks}
}

// How long a ship rests at a mast between two legs, how long she needs for the last kilometres to it and the first away from it, and
// how long the fire of Lakehurst takes: 34 seconds at the usual pace of the player, see scene.js.
const REST=5200,NEAR=6500,SHORT=85
export const CALM=.75,FIRE=34
/** Everything the player needs of a flight: line, lengths, times, captions, and the berths where the ship is held. */
export function plan(f){
  // Several texts can belong to one place.
  const kept=[],spot=f.way.map((s,i)=>{const w=f.way[i-1];if(!w||w[0]!==s[0]||w[1]!==s[1])kept.push(s);return kept.length-1})
  const points=kept.map(s=>unit(s[0],s[1])),{out:line,marks}=bend(points),far=[0]
  for(let i=1;i<line.length;i++)far.push(far[i-1]+apart(line[i-1],line[i]))
  const long=far.at(-1),told=f.way.map((s,i)=>({i:spot[i],s,at:far[marks[spot[i]]],held:s[7]&&s[7].k!=='fire'?s[7]:null})).filter(x=>x.s.length>4),knots=[],berths=[]
  if(told[0].at>0)told[0].at=0
  let t=told[0].held?2600:1500,fire=null
  const captions=told.map((x,k)=>{
    const next=told[k+1],text=x.s[5].length>x.s[6].length?x.s[5]:x.s[6],way=next?next.at-x.at:0
    // Where the way turns back sharply the ship comes to a halt first.
    const a=points[x.i-1],b=points[x.i],c=points[x.i+1],back=!!a&&!!c&&dot(norm(b.map((v,i)=>v-a[i])),norm(c.map((v,i)=>v-b[i])))<-.3
    knots.push([t,x.at,back||!!x.held,!!x.held])
    const start=t,go=x.held&&k&&way?REST:0
    t+=readingTime(text,5000)+(next?1500*Math.sqrt(way/100):0)
    if(x.held){
      berths.push({...x.held,s:x.at,from:k?start:0,to:way?start+go:Infinity})
      if(go){knots.push([start+go,x.at,true,true]);t+=go}
      if(way>SHORT*3){knots.push([start+go+NEAR,x.at+SHORT]);t+=NEAR}
    }
    if(way>SHORT*3&&next.held){t+=NEAR;knots.push([t-NEAR,next.at-SHORT])}
    if(x.s[7]?.k==='fire'){fire=start+1500;t=fire+FIRE*1000*CALM+2500}
    return {name:x.s.slice(2,4),when:x.s[4],text:x.s.slice(5,7),start:k?start-500:0,at:x.at,clock:minutes(x.s[4])}
  })
  // Noon stands for a time that is not known. Where the ship left later on that day, her time lies between those of the places around it.
  captions.forEach((c,i)=>{
    const a=captions[i-1],b=captions.slice(i+1).find(n=>n.clock>a?.clock)
    if(a&&a.clock!==null&&c.clock!==null&&c.clock<a.clock)c.clock=b?a.clock+(b.clock-a.clock)*(c.at-a.at)/Math.max(1e-6,b.at-a.at):a.clock
  })
  if(fire!==null)t+=9000
  // After the last stop the ship finishes what is left of the way.
  if(told.at(-1).at<long-1){t+=1500*Math.sqrt((long-told.at(-1).at)/100);knots.push([t,long])}
  const total=t
  captions.forEach((c,i)=>c.end=(captions[i+1]?.start)??total)
  // The speed changes without a jerk and the ship never turns back.
  const slope=knots.slice(1).map((k,i)=>(k[1]-knots[i][1])/(k[0]-knots[i][0])),along=pass(knots)
  /** Index into the line, with a fraction, for a length in kilometres. */
  function index(s){
    let lo=0,hi=far.length-1
    if(s<=0)return 0
    if(s>=long)return hi
    while(hi-lo>1){const mid=lo+hi>>1;if(far[mid]<=s)lo=mid;else hi=mid}
    return lo+(s-far[lo])/Math.max(1e-9,far[hi]-far[lo])
  }
  // A curve through the points of the line, so that a ship close up does not turn at each of them.
  const tangent=k=>{const a=Math.max(0,k-1),b=Math.min(line.length-1,k+1),l=Math.max(1e-9,far[b]-far[a]);return line[b].map((v,i)=>(v-line[a][i])/l)}
  function at(s){
    const i=index(s),k=Math.min(line.length-2,Math.floor(i)),u=i-k,u2=u*u,u3=u2*u,h=far[k+1]-far[k],a=line[k],b=line[k+1],m=tangent(k),n=tangent(k+1)
    return norm(a.map((v,j)=>v*(2*u3-3*u2+1)+b[j]*(3*u2-2*u3)+h*(m[j]*(u3-2*u2+u)+n[j]*(u3-u2))))
  }
  /** Direction of flight, as a unit vector along the ground, seen over a stretch of the way. */
  function ahead(s,reach){
    const a=at(Math.max(0,s-reach)),b=at(Math.min(long,s+reach)),p=at(s),d=b.map((v,i)=>v-a[i]),up=dot(d,p),flat=d.map((v,i)=>v-up*p[i]),l=Math.hypot(...flat)
    return l>1e-9?flat.map(v=>v/l):null
  }
  // How far the eye stays away: farther where the ship covers more ground in a second, close where she is held.
  const least=Math.min(60,Math.max(17,long*.7)),near=Math.min(least*1.1,24),low=i=>knots[i]?.[3]||knots[i+1]?.[3]?near:least,legs=slope.map((v,i)=>Math.min(620,Math.max(low(i),v*1000*1.7)))
  const edge=i=>knots[i][3]?near:Math.sqrt((legs[i-1]??least*1.1)*(legs[i]??least*1.1))
  function reach(time){
    const i=knots.findIndex((k,j)=>j&&time<=k[0])
    // After the last stop the eye comes closer.
    if(i<0){const to=knots.at(-1)[3]?near:least*1.1,end=edge(knots.length-1);return end*(to/end)**ease((time-knots.at(-1)[0])/Math.max(1,total-knots.at(-1)[0]))}
    const [t0]=knots[i-1],[t1]=knots[i],u=Math.max(0,(time-t0)/(t1-t0)),start=edge(i-1),end=edge(i)
    return u<.5?start*(legs[i-1]/start)**ease(u*2):legs[i-1]*(end/legs[i-1])**ease(u*2-1)
  }
  const clocks=captions.filter(c=>c.clock!==null),days=clocks.length>1?(clocks.at(-1).clock-clocks[0].clock)/1440:0
  // Day and night follow the clock only where a day takes long enough to be seen.
  const bright=days>1&&total/days<16000
  function clock(time){
    if(bright||!clocks.length)return null
    const s=along(time),i=clocks.findIndex(c=>c.at>s)
    if(i<0)return clocks.at(-1).clock
    if(!i)return clocks[0].clock
    const a=clocks[i-1],b=clocks[i]
    return a.clock+(b.clock-a.clock)*(s-a.at)/Math.max(1e-6,b.at-a.at)
  }
  return {f,line,far,long,total,captions,berths,fire,along,index,at,ahead,reach,clock,least}
}
/** The height of the sun above the horizon and its bearing from north, both in radians, from the time of the place. */
export function sunAt(clock,lat){
  const day=((clock/1440)%365.25+365.25)%365.25,hour=(clock/60%24+24)%24,d=-23.44*rad*Math.cos((day+10)/365.25*2*Math.PI),h=(hour-12)*15*rad,p=lat*rad
  const high=Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(h))
  return [high,Math.atan2(-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(p)-Math.cos(d)*Math.sin(p)*Math.cos(h))]
}
