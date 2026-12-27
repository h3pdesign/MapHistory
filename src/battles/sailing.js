import {seaBattle} from './build.js'

// Ways of steamships by the clock, and the frame that the battles with scenes share (src/seaScenes.js).
// Kilometres east and south of a point near the battle; minutes after midnight of the first day, so 34:30 is half past ten on the next.
const rad=Math.PI/180
export const clock=text=>{const [h,m]=text.split(':').map(Number);return h*60+m}
const smooth=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*k*(k*(6*k-15)+10)}

/** A curve through values at given times that never overshoots. */
export function through(times,values){
  const n=times.length,d=[],m=[]
  for(let i=0;i<n-1;i++)d.push((values[i+1]-values[i])/(times[i+1]-times[i]))
  m[0]=d[0];m[n-1]=d[n-2]
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i])
  return t=>{
    if(t<=times[0])return values[0]+m[0]*(t-times[0])
    if(t>=times[n-1])return values[n-1]+m[n-1]*(t-times[n-1])
    let i=1;while(times[i]<t)i++
    const h=times[i]-times[i-1],k=(t-times[i-1])/h,k2=k*k,k3=k2*k
    return values[i-1]*(2*k3-3*k2+1)+m[i-1]*h*(k3-2*k2+k)+values[i]*(3*k2-2*k3)+m[i]*h*(k3-k2)
  }
}
/** Heading in degrees from the way a ship makes. A ship that has stopped keeps her last one. */
export function headingOf(way,t){
  let slow
  for(let back=0;back<60;back+=1){
    const a=way(t-back-.4),b=way(t-back+.4),d=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(d>.06)return Math.atan2(b[0]-a[0],a[1]-b[1])/rad
    if(d>.008)slow??=[a,b]
  }
  return slow?Math.atan2(slow[1][0]-slow[0][0],slow[0][1]-slow[1][1])/rad:0
}
// Many ships keep their place beside the same one and ask for its heading at the same times, so it is remembered.
const headings=new WeakMap()
function leading(way,t){
  if(!headings.has(way))headings.set(way,new Map())
  const known=headings.get(way)
  let h=known.get(t)
  if(h===undefined){
    if(known.size>40000)known.clear()
    known.set(t,h=headingOf(way,t))
  }
  return h
}

const blend=(a,b,from,to)=>t=>{const k=smooth(from,to,t);if(!k)return a(t);if(k===1)return b(t);const p=a(t),q=b(t);return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]}
/** The ways of all ships of a battle. lat and lon: the point in the middle; last: clock at which everything ends. */
export function sailing(lat,lon,last){
  const east=111.32*Math.cos(lat*rad),end=clock(last)+30,step=.1,ways={}
  const place=(la,lo)=>[(lo-lon)*east,(lat-la)*111.2],spot=at=>typeof at==='string'?place(...at.split(' ').map(Number)):at
  /**
   * A ship's log: "13:00 23 11; 14:08 @34.6,130.2; 15:00 90 0" is the time, then course and knots, or the place she reaches at the time of the next entry (@1.2:-3 in kilometres).
   * She is at `at` ("lat lon" or kilometres) when the log begins, or at the time `when`. Turns take about two minutes.
   */
  function log(text,at,when){
    const rows=text.trim().split(/;\s*/).map(r=>r.trim().split(/\s+/)),first=clock(rows[0][0]),n=Math.ceil((end-first)/step)+1
    const go=[new Float64Array(n),new Float64Array(n)];let here=when?[0,0]:spot(at).slice()
    let was=0
    rows.forEach(([t,course,knots],k)=>{
      const from=Math.round((clock(t)-first)/step),to=k+1<rows.length?Math.round((clock(rows[k+1][0])-first)/step):n
      let h=+course,v=+knots*1.852/60
      if(course[0]==='@'){const [x,y]=course.includes(':')?course.slice(1).split(':').map(Number):place(...course.slice(1).split(',').map(Number)),dx=x-here[0],dy=y-here[1];h=Math.atan2(dx,-dy)/rad;v=Math.hypot(dx,dy)/((to-from)*step)}
      // The shorter way round, unless the log says how: L or R after the course.
      let turn=((h-was)%360+540)%360-180
      if(/L$/.test(course)){h=parseFloat(course);turn=((h-was)%360-360)%360}
      if(/R$/.test(course)){h=parseFloat(course);turn=((h-was)%360+360)%360}
      was=k?was+turn:h
      for(let i=from;i<to;i++){go[0][i]=was;go[1][i]=v}
      here=[here[0]+Math.sin(was*rad)*v*(to-from)*step,here[1]-Math.cos(was*rad)*v*(to-from)*step]
    })
    // Even out course and speed.
    for(const [a,wide] of [[go[0],8],[go[1],10]])for(let round=0;round<3;round++){
      const from=a.slice();let sum=0
      for(let i=-wide;i<=wide;i++)sum+=from[Math.max(0,Math.min(n-1,i))]
      for(let i=0;i<n;i++){a[i]=sum/(2*wide+1);sum+=from[Math.min(n-1,i+wide+1)]-from[Math.max(0,i-wide)]}
    }
    const xs=new Float64Array(n),ys=new Float64Array(n)
    for(let i=1;i<n;i++){const h=(go[0][i]+go[0][i-1])/2*rad,v=(go[1][i]+go[1][i-1])/2*step;xs[i]=xs[i-1]+Math.sin(h)*v;ys[i]=ys[i-1]-Math.cos(h)*v}
    const raw=t=>{const s=(t-first)/step,i=Math.max(0,Math.min(n-2,Math.floor(s))),k=s-i;return [xs[i]+(xs[i+1]-xs[i])*k,ys[i]+(ys[i+1]-ys[i])*k]}
    const fix=raw(when?clock(when):first),base=spot(at)
    return t=>{const p=raw(t);return [p[0]-fix[0]+base[0],p[1]-fix[1]+base[1]]}
  }
  /** Ships in the wake of a leader, from a time on. Before it they lie in a straight line behind her. */
  function wake(lead,from){
    const n=Math.ceil((end-from)/step)+1,p=Array.from({length:n},(_,i)=>lead(from+i*step)),sum=[0]
    for(let i=1;i<n;i++)sum.push(sum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
    const h=headingOf(lead,from+.4)*rad
    const at=s=>{
      if(s<=0)return [p[0][0]+Math.sin(h)*s,p[0][1]-Math.cos(h)*s]
      let lo=0,hi=n-1;while(hi-lo>1){const mid=lo+hi>>1;sum[mid]<=s?lo=mid:hi=mid}
      const k=Math.min(1,(s-sum[lo])/(sum[hi]-sum[lo]||1));return [p[lo][0]+(p[hi][0]-p[lo][0])*k,p[lo][1]+(p[hi][1]-p[lo][1])*k]
    }
    const speed=Math.hypot(...[0,1].map(c=>lead(from)[c]-lead(from-1)[c]))
    return back=>t=>{if(t<from)return at((t-from)*speed-back);const s=(t-from)/step,i=Math.max(0,Math.min(n-2,Math.floor(s)));return at(sum[i]+(sum[i+1]-sum[i])*(s-i)-back)}
  }
  const list=codes=>codes.trim().split(/\s+/)
  const change=(code,way,t,mix)=>{ways[code]=ways[code]?blend(ways[code],way,t,t+mix):way}
  return {ways,place,log,
    /** A line of ships with so many kilometres between them. */
    line(codes,gap,text,at,when){const w=wake(log(text,at,when),clock(text.trim().split(' ')[0]));list(codes).forEach((c,i)=>{ways[c]=w(i*gap)})},
    /** From the first time of the log on, the ships form a line behind the first of them. She starts from where she is, or is at `at` at the time `when`. */
    form(codes,gap,text,mix=6,at,when){const [lead]=list(codes),t=text.trim().split(' ')[0],m=clock(t),w=wake(at?log(text,at,when):log(text,ways[lead](m)),m);list(codes).forEach((c,i)=>change(c,w(i*gap),m,i||at?mix:1))},
    /** All ships do the same at the same time, each from where she is. */
    all(codes,text,mix=1){const t=text.trim().split(' ')[0],m=clock(t),w=log(text,[0,0]);for(const c of list(codes)){const [x,y]=ways[c](m);change(c,q=>{const p=w(q);return [p[0]+x,p[1]+y]},m,mix)}},
    /** Ships that keep their place beside another one: kilometres ahead and to starboard. */
    beside(code,other,ahead,right,from,mix=20){
      const lead=ways[other],way=t=>{const [x,y]=lead(t),h=leading(lead,t)*rad;return [x+Math.sin(h)*ahead+Math.cos(h)*right,y-Math.cos(h)*ahead+Math.sin(h)*right]}
      change(code,way,from?clock(from):0,mix)
    },
    /** She keeps a bearing and distance from another, whatever that one steers. */
    near(code,other,bearing,far,from,mix=20){const lead=ways[other];change(code,t=>{const [x,y]=lead(t);return [x+Math.sin(bearing*rad)*far,y-Math.cos(bearing*rad)*far]},from?clock(from):0,mix)}}
}

/**
 * A battle that plays in scenes. plan: rows of [start of the phase, moment of the scene, its place in the phase, minutes shown, ship in the middle, nearest enemy, metres to her, ships left out, ships the map shows].
 * chart: {metres, height, west, north} of the drawn chart. fire: [from, to, "AAA-BBB CCC-DDD"] by the clock; gone, since, burning, blast and sinking take clocks too, or phases as numbers: a sinking takes minutes, the best part of a scene.
 */
export function steamBattle({plan,chart,sail,fire,gone={},blast={},burning={},sinking={},since={},fights,types={},sea,...rest}){
  const min=clock,knots=plan.flatMap(([from,moment,part],k)=>part?[[k,min(from)],[k+part,min(moment)]]:[[k,min(from)]]),minute=through(knots.map(k=>k[0]),knots.map(k=>k[1])),end=plan.length-1
  // A clock, or a phase as it is
  const at=text=>{if(typeof text==='number')return text;const want=min(text);let a=0,b=end;for(let i=0;i<40;i++){const m=(a+b)/2;minute(m)<want?a=m:b=m}return Math.round(b*1e4)/1e4}
  const {metres,height,west,north}=chart,{ways,place}=sail,corner=place(north,west),onChart=([x,y])=>[(x-corner[0])*1000/metres,(y-corner[1])*1000/metres]
  const paths=Object.fromEntries(Object.entries(ways).map(([code,way])=>[code,Array.from({length:end*25+1},(_,i)=>{const t=i/25,m=minute(t),[x,y]=onChart(way(m));return [t,x,y,headingOf(way,m)].map(v=>Math.round(v*1e3)/1e3)})]))
  const frames=plan.flatMap((row,k)=>(k===end?[k]:[k+.1,k+.6]).map(t=>{
    const near=(row[8]||row[4]+' '+row[5]).trim().split(' ').map(code=>onChart(ways[code](minute(t)))),[xs,ys]=[0,1].map(c=>near.map(p=>p[c])),mid=a=>(Math.min(...a)+Math.max(...a))/2,wide=a=>Math.max(...a)-Math.min(...a)
    return [t,mid(xs),mid(ys),Math.max(chart.near||90,wide(xs)*1.4+(chart.near||90)*.35,wide(ys)*1.8+(chart.near||90)*.4)]
  }))
  const times=all=>Object.fromEntries(Object.entries(all).map(([code,v])=>[code,Array.isArray(v)?[at(v[0]),at(v[1]),...v.slice(2)]:at(v)]))
  const beams=sea.beams?.flatMap(([from,to,pairs])=>pairs.split(' ').map(p=>[at(from),at(to),...p.split('-')]))
  return seaBattle({...rest,paths,gone:times(gone),since:times(since),blast:times(blast),fire:times(burning),sinking:times(sinking),types:Object.fromEntries(Object.entries(types).flatMap(([type,kinds])=>kinds.split(' ').map(k=>[k,type]))),
    plan:{height,drawn:true,chart:true,...rest.plan},grapples:[],
    guns:fire.flatMap(([from,to,pairs])=>pairs.split(' ').map(p=>[at(from),at(to),...p.split('-')].join(' '))).join(';'),
    fights:fights.map(([from,to,spot,...more])=>[at(from),at(to),...onChart(place(...spot)),...more]),
    sea:{printed:-99,keep:[[0,0,1200,height]],metres,anchored:true,moon:false,ink:.55,pace:30000,...sea,beams,planes:sea.planes?.map(([from,to,...more])=>[at(from),at(to),...more]),
      scenes:plan.map(([,moment,part,span,middle,enemy='',range='',out=''])=>[min(moment),part,span,middle,enemy,range,out]),ways,heading:headingOf,frames}})
}
