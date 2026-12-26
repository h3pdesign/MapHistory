// Rounds the outlines of a city plan. Many were drawn by hand with few corners, and close up a curved wall or shore
// would look like a polygon. The curve still passes through every given point. What was really angular stays so:
// right angles of walls, grids, docks and buildings, and all that was surveyed point by point.
const rad=Math.PI/180,METRES=111195
// Bends up to this angle belong to a curve, sharper ones are corners.
// Areas without a known border are rounder still.
const CURVE=52*rad,KNOWN=30*rad,GENTLE=20*rad,STRAIGHT=8*rad
// Legs shorter than this in metres need no points between their ends, and a curve gets one about every so many degrees,
// but none that would move it by less than FINE metres.
const SHORT=9,STEP=7*rad,FINE=.25
// Outlines with more points than HAND have steps rather than right angles, and those with more than HOUSES follow real
// houses. The others are drawn by hand: bends smaller than a part of their size, at most so many metres, are left out.
const HAND=14,HOUSES=150,PART=.008,LEAST=60

const spot=(x,y)=>Math.round(x*2e5)+','+Math.round(y*2e5)
const turnOf=(a,b)=>Math.atan2(a.x*b.y-a.y*b.x,a.x*b.x+a.y*b.y)

// A ring without its small bends. Points on a wall or shore stay.
function plainer(places,wide,shared){
  const n=places.length,xs=places.map(p=>p[0]),ys=places.map(p=>p[1])
  const by=Math.min(LEAST/METRES,PART*Math.hypot((Math.max(...xs)-Math.min(...xs))*wide,Math.max(...ys)-Math.min(...ys)))
  const fixed=places.map((p,i)=>shared?.has(spot(...p))?i:-1).filter(i=>i>=0)
  if(!fixed.length){
    // Two points far from each other: one from the first point, the other from that one.
    const far=i=>places.reduce((best,p,k)=>{const d=Math.hypot((p[0]-places[i][0])*wide,p[1]-places[i][1]);return d>best[0]?[d,k]:best},[0,i])[1]
    const a=far(0);fixed.push(...[a,far(a)].sort((x,y)=>x-y))
  }
  const out=[]
  function between(from,to){
    const a=places[from%n],b=places[to%n],dx=(b[0]-a[0])*wide,dy=b[1]-a[1],long=dx*dx+dy*dy
    let most=by,at=0
    for(let k=from+1;k<to;k++){
      const x=(places[k%n][0]-a[0])*wide,y=places[k%n][1]-a[1],t=long?Math.max(0,Math.min(1,(x*dx+y*dy)/long)):0,d=Math.hypot(x-t*dx,y-t*dy)
      if(d>most){most=d;at=k}
    }
    if(at){between(from,at);between(at,to)}
    else out.push(a)
  }
  fixed.forEach((from,i)=>between(from,i+1<fixed.length?fixed[i+1]:fixed[0]+n))
  return out.length>3?out:places
}

// points: longitude and latitude in turn. closed: a ring. limit: the largest bend that is a curve. free: whether
// sharper corners are cut as well. shared: legs of walls and shores already drawn, which outlines along them take
// over. keep: where to note the legs of this line for that.
export function curved(points,{closed=false,limit=CURVE,free=false,shared,keep}={}){
  const wide=Math.cos(points[1]*rad)
  let places=[]
  for(let i=0;i<points.length;i+=2){
    const last=places.at(-1)
    if(!last||Math.hypot((points[i]-last[0])*wide,points[i+1]-last[1])*METRES>.3)places.push([points[i],points[i+1]])
  }
  if(closed&&places.length>1&&spot(...places[0])===spot(...places.at(-1)))places.pop()
  if(closed&&free&&places.length<=HOUSES)places=plainer(places,wide,shared)
  const n=places.length
  if(n<3)return points
  const count=closed?n:n-1,legs=[]
  for(let i=0;i<count;i++){
    const a=places[i],b=places[(i+1)%n],dx=(b[0]-a[0])*wide,dy=b[1]-a[1],long=Math.hypot(dx,dy)
    legs.push({x:dx/long,y:dy/long,long,made:shared?.get(spot(...a)+' '+spot(...b))})
  }
  // How the line passes each point: in one direction, with a cut corner, or with a corner.
  const nodes=places.map((p,i)=>{
    const before=closed?legs[(i+n-1)%n]:legs[i-1],after=closed||i<n-1?legs[i]:undefined
    if(!before||!after||before.made||after.made)return {p}
    const turn=Math.abs(turnOf(before,after))
    if(turn<.5*rad)return {p}
    const fixed=!free||shared?.has(spot(...p))
    if(turn<=(fixed||n>HOUSES?limit:Math.min(limit,GENTLE))){
      // The longer leg stays straighter.
      const x=before.x*before.long+after.x*after.long,y=before.y*before.long+after.y*after.long,long=Math.hypot(x,y)
      return {p,way:{x:x/long,y:y/long}}
    }
    if(fixed)return {p}
    const least=Math.min(before.long,after.long),square=n<=HAND&&Math.abs(turn-90*rad)<15*rad
    return {p,cut:square?Math.min(least*.2,60/METRES):least*.46,before,after}
  })
  const out=[],add=(x,y)=>out.push(x,y)
  const at=(p,leg,far)=>[p[0]+leg.x*far/wide,p[1]+leg.y*far]
  function bend(node){
    if(!node.cut)return add(...node.p)
    const a=at(node.p,node.before,-node.cut),b=at(node.p,node.after,node.cut),parts=node.cut*METRES<SHORT/2?2:Math.max(2,Math.ceil(Math.abs(turnOf(node.before,node.after))/STEP))
    for(let k=0;k<=parts;k++){
      const t=k/parts,s=1-t
      add(...[0,1].map(c=>s*s*a[c]+2*s*t*node.p[c]+t*t*b[c]))
    }
  }
  legs.forEach((leg,i)=>{
    const from=nodes[i],to=nodes[(i+1)%n]
    bend(from)
    if(leg.made)return out.push(...leg.made)
    if(!from.way&&!to.way||leg.long*METRES<SHORT)return leg.made=[]
    const a=from.cut?at(from.p,leg,from.cut):from.p,b=to.cut?at(to.p,leg,-to.cut):to.p
    const u=from.way||leg,v=to.way||leg,reach=(leg.long-(from.cut||0)-(to.cut||0))/3
    const turns=Math.abs(turnOf(u,leg))+Math.abs(turnOf(leg,v)),off=reach*METRES*turns*3/8
    const p=at(a,u,reach),q=at(b,v,-reach),parts=Math.min(12,Math.ceil(turns*1.5/STEP),Math.ceil(Math.sqrt(off/FINE)))
    const made=[]
    for(let k=1;k<parts;k++){
      const t=k/parts,s=1-t
      made.push(...[0,1].map(c=>s*s*s*a[c]+3*s*s*t*p[c]+3*s*t*t*q[c]+t*t*t*b[c]))
    }
    out.push(...leg.made=made)
  })
  if(!closed)add(...places.at(-1))
  if(keep)legs.forEach(({made},i)=>{
    const a=spot(...places[i]),b=spot(...places[(i+1)%n]),back=[]
    for(let k=made.length-2;k>=0;k-=2)back.push(made[k],made[k+1])
    keep.set(a,true).set(b,true).set(a+' '+b,made).set(b+' '+a,back)
  })
  return out
}

// The same for all lines and areas of a plan at once: items with a kind, a certainty, areas and lines, each a flat list
// of points. straight: the walls run straight from corner to corner. Streets known from surveys, buildings and squares
// stay as they are. plain: so do grounds in many parts, which are measured and thin out at their edges anyway.
export function soften(items,straight=false,plain=false){
  const shared=new Map(),uses=new Map()
  const each=(kinds,part,how)=>{
    for(const item of items)if(kinds.includes(item.kind)&&!(plain&&item.kind==='g'&&item.areas.length>4))item[part]=item[part].map(points=>{
      const choice=how(item,points),out=curved(points,choice)
      // A line around a place ends where it starts.
      return part==='lines'&&choice.closed&&out!==points?[...out,out[0],out[1]]:out
    })
  }
  const ring=points=>points.length>6&&spot(points[0],points[1])===spot(...points.slice(-2))
  const line=({certainty},points)=>({closed:ring(points),limit:straight?STRAIGHT:certainty?CURVE:KNOWN,keep:shared})
  each('w','lines',line)
  each('hq','lines',line)
  each('kd','lines',(item,points)=>({closed:ring(points)}))
  each('kd','areas',()=>({closed:true}))
  each('r','lines',({certainty},points)=>({closed:ring(points),limit:certainty?KNOWN:0}))
  // Corners where quarters meet stay in place, or gaps would open between them.
  for(const {kind,name,areas} of items)if(kind==='j')for(const points of areas)for(let i=0;i<points.length;i+=2){
    const key=spot(points[i],points[i+1])
    if(!uses.has(key))uses.set(key,name[0])
    else if(uses.get(key)!==name[0])shared.set(key,true)
  }
  each('h','areas',({certainty})=>({closed:true,free:certainty===2,shared,keep:shared}))
  each('j','areas',()=>({closed:true,free:true,shared,keep:shared}))
  each('givo','areas',({kind,certainty})=>({closed:true,free:kind!=='o'||certainty===2,limit:kind==='o'&&!certainty?0:CURVE,shared}))
  return items
}
