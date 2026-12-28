import {area,castleKit,EARTH,FACADE,frame,at,LEAVES,PLAIN,SLATE,TILES,within} from './kit.js'
import {raise,natural} from './raise.js'
import {kindOf} from '../trees.js'
import {castle as potsdam} from './potsdam.js'
import {castle as sanssouci} from './sanssouci.js'
import {castle as orangerieschloss} from './orangerieschloss.js'
import {castle as neuespalais} from './neuespalais.js'
import {castle as charlottenhof} from './charlottenhof.js'
import {castle as marmorpalais} from './marmorpalais.js'
import {castle as cecilienhof} from './cecilienhof.js'
import {castle as babelsberg} from './babelsberg.js'
import {castle as glienicke} from './glienicke.js'
import {castle as potsdamtown} from './potsdamtown.js'
import {castle as hanstein} from './hanstein.js'
import {castle as ludwigstein} from './ludwigstein.js'
import {castle as berlin} from './berlin.js'
import {castle as charlottenburg} from './charlottenburg.js'
import {castle as charlottenburgPark} from './charlottenburgPark.js'
import {castle as reichstag} from './reichstag.js'
import {castle as bergpark} from './bergpark.js'
import {castle as herkules} from './herkules.js'
import {castle as wilhelmshoehe} from './wilhelmshoehe.js'
import {castle as grossergarten} from './grossergarten.js'
import {castle as herrenhausen} from './herrenhausen.js'
import {castle as woerlitz} from './woerlitz.js'
import {castle as coburghofgarten} from './coburghofgarten.js'
import {castle as coburg} from './coburg.js'
import {castle as ehrenburg} from './ehrenburg.js'
import {castle as schwerindom} from './schwerindom.js'
import {castle as schwerinschelf} from './schwerinschelf.js'
import {castle as schwerinpaul} from './schwerinpaul.js'
import {castle as schwerin} from './schwerin.js'
import {castle as schwerinGarden} from './schwerinGarden.js'

// Castles that share one landscape, each seen from the others where the land lets it. A castle belongs to a region by its `region`. The land
// comes from public/castles/<region>.region.dem, see scripts/castle_region.py; the castles are built from their own files. All of this
// is plain numbers, so that a worker can do it (regionWorker.js) while the castle can already be looked at. regionView.js draws it.
// What is drawn in the park of a palace may be a second member with the same id and `garden`.
export const members={potsdam:[potsdam,sanssouci,orangerieschloss,neuespalais,charlottenhof,marmorpalais,cecilienhof,babelsberg,glienicke,potsdamtown],berlin:[berlin,charlottenburg,charlottenburgPark,reichstag],bergpark:[bergpark,herkules,wilhelmshoehe],grossergarten:[grossergarten],herrenhausen:[herrenhausen],woerlitz:[woerlitz],coburghofgarten:[coburghofgarten,coburg,ehrenburg],werra:[hanstein,ludwigstein],schwerindom:[schwerindom,schwerinschelf,schwerinpaul,schwerin,schwerinGarden]}
/** Smaller regions with finer land that lie within a larger one, by the palace that their .region.dem is measured from. */
export const insets={berlin:['charlottenburg'],potsdam:['potsdamtown']}
/** Half the side of the square around a castle that its own survey covers, and the metres over which it passes into the land of the region. */
export const REACH=246,RIM=34
const rad=Math.PI/180

/** Metres east and south from one [lon, lat] to another. */
export function apart([a,b],[c,d]){
  const m=(b+d)/2*rad,s=1-.00669438*Math.sin(m)**2
  return [(c-a)*rad*6378137/Math.sqrt(s)*Math.cos(m),(b-d)*rad*6378137*(1-.00669438)/s**1.5]
}
/** Reads a .region.dem. Places are metres from the spot of the first castle of the region. */
export function parse(buffer){
  const all=new Int16Array(buffer),[step,cols,rows,x0,z0]=all,h=new Float32Array(cols*rows)
  let i=5,sum=0
  for(let k=0;k<h.length;k++)h[k]=(sum+=all[i++])/10
  const many=()=>all[i++]*1000+all[i++],list=read=>Array.from({length:many()},read),ring=()=>Array.from({length:all[i++]},()=>[all[i++]/2,all[i++]/2])
  const land={step,cols,rows,x0,z0,h,ways:list(()=>[all[i++]/10,ring()]),waters:list(ring),islands:list(ring),woods:list(ring),
    trees:list(()=>[all[i++]/2,all[i++]/2,all[i++]/10]),houses:list(()=>[all[i++]/2,all[i++]/2,all[i++]/10,all[i++]/10,all[i++],all[i++]/10,all[i++]/10])}
  // A formal garden, where the region has one.
  if(i<all.length){
    const fine=()=>Array.from({length:all[i++]},()=>[all[i++]/10,all[i++]/10]),rings=()=>Array.from({length:all[i++]},fine)
    land.garden={courts:list(fine),lawns:list(rings),lines:list(()=>[all[i++]/10,all[i++]/10,fine()]),areas:list(()=>[all[i++]/10,rings()]),beds:list(()=>[all[i++],rings()])}
  }
  return land
}
const between=(h,cols,rows,u,v)=>{u=Math.max(0,Math.min(cols-1.001,u));v=Math.max(0,Math.min(rows-1.001,v));const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*cols+i;return (h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+cols]*(1-a)+h[k+cols+1]*a)*b}
/** Heights of a grid that pass into those of the land around it over `rim` metres. */
const laid=({step,cols,rows,x0,z0,h},rim,far)=>{
  const x1=x0+(cols-1)*step,z1=z0+(rows-1)*step
  return (x,z)=>{
    const inside=Math.min(x-x0,x1-x,z-z0,z1-z)
    if(inside<=0)return far(x,z)
    const y=between(h,cols,rows,(x-x0)/step,(z-z0)/step),t=inside/rim
    return t>=1?y:y*t+far(x,z)*(1-t)
  }
}
/** The height of the shared land at a place in the frame of the castle shown. far(x, z): its own wide landscape beyond the region. */
export function landOf({grid,insets=[],patches},far){
  const wide=insets.reduce((land,o)=>laid(o.grid,40,land),laid(grid,260,far))
  const ground=(x,z)=>{
    for(const p of patches)if(Math.abs(x-p.x)<REACH&&Math.abs(z-p.z)<REACH)return between(p.h,p.n,p.n,(x-p.x+REACH)/p.step,(z-p.z+REACH)/p.step)
    return wide(x,z)
  }
  return Object.assign(ground,{wide})
}

/** Triangles of a castle in one list, the largest first, so that a far one can leave out the small ones. most: how many at all. year: only what stands then. */
export function model(sheets,[dx,dy,dz],most=1e9,year){
  const own=sheets.filter(s=>s.part!=='room'&&s.n&&!(year<s.span?.[0]||year>s.span?.[1])),total=own.reduce((n,s)=>n+s.n/3,0),size=new Uint8Array(total),counts=new Uint32Array(64),items=[]
  let t=0
  // Sizes in steps of 1.41, step 63 for the largest.
  for(const {at:a,n} of own)for(let i=0;i<n*3;i+=9){
    const ux=a[i+3]-a[i],uy=a[i+4]-a[i+1],uz=a[i+5]-a[i+2],vx=a[i+6]-a[i],vy=a[i+7]-a[i+1],vz=a[i+8]-a[i+2]
    counts[size[t++]=Math.max(0,Math.min(63,Math.round(Math.log2(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2+1e-9)*2)+42))]++
  }
  const first=new Uint32Array(64);let sum=0
  for(let k=63;k>=0;k--){first[k]=sum;sum+=counts[k]}
  const kept=Math.min(total,most),at_=new Float32Array(kept*9),normal=new Int8Array(kept*12),wall=new Float32Array(kept*6),ink=new Uint8Array(kept*12),owner=new Uint8Array(kept)
  // steps[k]: how many triangles are at least of size k.
  const next=first.slice(),steps=Array.from({length:64},(_,k)=>Math.min(kept,first[k]+counts[k]))
  t=0
  for(const s of own){
    const of=new Uint8Array(s.n/3)
    for(const [a,b,item] of [...s.marks].sort((p,q)=>q[1]-q[0]-p[1]+p[0])){let k=items.indexOf(item);if(k<0)k=items.push(item)-1;of.fill(k+1,a,b)}
    for(let i=0;i<s.n;i+=3,t++){
      const to=next[size[t]]++;if(to>=kept)continue
      for(let k=0;k<9;k+=3){at_[to*9+k]=s.at[i*3+k]+dx;at_[to*9+k+1]=s.at[i*3+k+1]+dy;at_[to*9+k+2]=s.at[i*3+k+2]+dz}
      for(let k=0;k<12;k++){normal[to*12+k]=s.normal[i*4+k];ink[to*12+k]=s.colour[i*4+k]}
      for(let k=0;k<6;k++)wall[to*6+k]=s.uv[i*2+k]
      owner[to]=of[i/3]
    }
  }
  return {at:at_,normal,wall,ink,owner,items,steps}
}
/** The smallest size that is still seen: a triangle of so many square metres. */
export const sizeOf=square=>Math.max(0,Math.min(63,Math.round(Math.log2(square+1e-9)*2)+42))

/** Heights and normals on the lines xs and zs; skip(x, z): a cell that is left out. The rim hangs down, so that no gap opens to the next piece. */
export function piece(xs,zs,height,{skip,hang=4,drop=0}={}){
  const n=xs.length,m=zs.length,X=[2*xs[0]-xs[1],...xs,2*xs[n-1]-xs[n-2]],Z=[2*zs[0]-zs[1],...zs,2*zs[m-1]-zs[m-2]],h=new Float32Array((n+2)*(m+2))
  for(let j=0;j<m+2;j++)for(let i=0;i<n+2;i++)h[j*(n+2)+i]=height(X[i],Z[j])
  const rim=2*(n+m)-4,at_=new Float32Array((n*m+rim)*3),normal=new Int8Array((n*m+rim)*4),index=[]
  const put=(k,x,y,z,nx,ny,nz)=>{at_.set([x,y,z],k*3);normal.set([nx*127,ny*127,nz*127],k*4)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const k=(j+1)*(n+2)+i+1,gx=(h[k+1]-h[k-1])/(X[i+2]-X[i]),gz=(h[k+n+2]-h[k-n-2])/(Z[j+2]-Z[j]),l=Math.hypot(gx,1,gz)
    put(j*n+i,xs[i],h[k],zs[j],-gx/l,1/l,-gz/l)
    if(i<n-1&&j<m-1&&!skip?.((xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2)){
      const p=j*n+i,q=p+1,r=p+n,s=r+1,e=o=>at_[o*3+1]
      const a=h[k],b=h[k+1],c=h[k+n+2],d=h[k+n+3];void e
      Math.abs(a-d)<Math.abs(b-c)?index.push(p,r,s,p,s,q):index.push(p,r,q,q,r,s)
    }
  }
  const edge=[...Array(n).keys(),...Array.from({length:m-1},(_,j)=>(j+1)*n+n-1),...Array.from({length:n-1},(_,i)=>(m-1)*n+n-2-i),...Array.from({length:m-2},(_,j)=>(m-2-j)*n)]
  edge.forEach((o,i)=>{put(n*m+i,at_[o*3],at_[o*3+1]-hang,at_[o*3+2],0,1,0);normal.set(normal.subarray(o*4,o*4+4),(n*m+i)*4);const b=(i+1)%edge.length;index.push(o,edge[b],n*m+i,edge[b],n*m+b,n*m+i)})
  if(!drop)return {at:at_,normal,index:new Uint32Array(index)}
  // The edge of the hole hangs down too, seen from both sides: its corners stand wider apart than those of the land inside.
  const at=[...at_],up=[...normal],gone=(i,j)=>i>=0&&j>=0&&i<n-1&&j<m-1&&skip((xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2)
  const curtain=(p,q)=>{const k=at.length/3;for(const o of [p,q]){at.push(at_[o*3],at_[o*3+1]-drop,at_[o*3+2]);up.push(...normal.subarray(o*4,o*4+4))}index.push(p,q,k,q,k+1,k,q,p,k,q,k,k+1)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(i<n-1&&gone(i,j)!==gone(i,j-1))curtain(j*n+i,j*n+i+1);if(j<m-1&&gone(i,j)!==gone(i-1,j))curtain(j*n+i,(j+1)*n+i)}
  return {at:new Float32Array(at),normal:new Int8Array(up),index:new Uint32Array(index)}
}
/** Steps from a to b of about `step` metres that meet every place in `marks`. */
export function linesOf(a,b,step,marks=[]){
  const stops=[...new Set([a,...marks.filter(v=>v>a&&v<b),b])].sort((p,q)=>p-q),out=[a]
  for(let i=1;i<stops.length;i++){const from=stops[i-1],n=Math.max(1,Math.round((stops[i]-from)/step));for(let k=1;k<=n;k++)out.push(k===n?stops[i]:from+(stops[i]-from)*k/n)}
  return out
}

const WALLS=['#d9cba8','#e0d5bb','#cdb98f','#d8c2a0','#c9c2b2','#e3dccb','#c7a98a'],ROOFS=['#8a4f3a','#7d4a38','#96583f','#6f4a3c','#84523f'],GREY=['#6a6e72','#77797a','#5d6266']
/** The houses of the town, as plain boxes with their measured height and roof, windows painted. */
function town(houses,ground){
  const cells=new Map(),luck=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)}
  for(const house of houses){
    const [x,z,l,w,turn,eaves,top]=house,key=Math.floor(x/900)+','+Math.floor(z/900);if(!cells.has(key))cells.set(key,castleKit(3))
    const k=cells.get(key),f=frame(x,z,turn),a=l/2,b=w/2,y=ground(x,z),low=Math.min(y,...[[a,b],[a,-b],[-a,b],[-a,-b]].map(q=>ground(...at(f,...q))))-.6,flat=w>=22,pick=list=>list[Math.floor(luck(x,z)*list.length)]
    const p=(u,v,h)=>{const [c,d]=at(f,u,v);return [c,h,d]},e=y+eaves,r=y+top,floors=Math.max(1,Math.round(eaves/3.3)),foot=(low-y)/3.3
    k.using({part:'town',ink:pick(WALLS),kind:FACADE},()=>{
      for(const [[u,v],[s,t],long] of [[[-a,b],[a,b],l],[[a,b],[a,-b],w],[[a,-b],[-a,-b],l],[[-a,-b],[-a,b],w]]){const n=Math.max(1,Math.round(long/3));k.quad(p(u,v,low),p(s,t,low),p(s,t,e),p(u,v,e),[[0,foot],[n,foot],[n,floors],[0,floors]])}
      if(!flat)for(const s of [1,-1])k.tri(p(s*a,s*b,e),p(s*a,-s*b,e),p(s*a,0,r),[[0,-1],[1,-1],[.5,-.5]])
    })
    k.using({part:'town',ink:flat?pick(GREY):luck(z,x)<.68?pick(ROOFS):pick(GREY),kind:flat||luck(z,x)>=.68?SLATE:TILES},()=>{
      if(flat)k.quad(p(-a,b,e),p(a,b,e),p(a,-b,e),p(-a,-b,e))
      else{const o=.4,d=o*(r-e)/b;k.quad(p(-a-o,b+o,e-d),p(a+o,b+o,e-d),p(a+o,0,r),p(-a-o,0,r));k.quad(p(a+o,-b-o,e-d),p(-a-o,-b-o,e-d),p(-a-o,0,r),p(a+o,0,r))}
    })
  }
  return [...cells.values()].map(k=>model([...k.sheets.values()].map(s=>({...s,part:'solid'})),[0,0,0]))
}
/** Lawns, beds, hedges and box of a formal garden: what is wider than a few metres lies on the ground, what is clipped stands on it. */
function garden({lawns,lines,areas,beds},ground,small){
  const k=castleKit(5),GREEN=['#50693b','#496236','#557040','#4c6639'],BLOOM=['#b9657a','#d8b24a','#c9d0c0','#a5597f','#d6865a','#6f86b5'],up=h=>(x,z)=>ground(x,z)+h,lay=(o,rings,h)=>k.using({part:'town',...o},()=>k.lid(rings[0],up(h),rings.slice(1)))
  const wide=ring=>Math.max(...ring.map(p=>p[0]))-Math.min(...ring.map(p=>p[0]))
  for(const rings of lawns)if(wide(rings[0])<110)lay({ink:'#697f49',kind:EARTH},rings,.1)
  for(const [kind,rings] of beds){
    lay(kind?{ink:'#e9e6dd',kind:PLAIN}:{ink:'#5b5238',kind:EARTH},rings,kind?.05:.13)
    if(kind||small)continue
    // Flowers in clumps, set over the bed by chance.
    const [ring]=rings,[a,b,c,d]=[0,1].flatMap(e=>[Math.min(...ring.map(p=>p[e])),Math.max(...ring.map(p=>p[e]))]),n=Math.min(260,Math.round(Math.abs(rings.reduce((s,r,i)=>s+(i?-1:1)*Math.abs(area(r)),0))*1.1)),inside=(x,z)=>rings.reduce((o,r)=>o!==within(r,x,z),false)
    for(let i=0,t=0;i<n&&t<9000;t++){const x=a+k.roll()*(b-a),z=c+k.roll()*(d-c);if(!inside(x,z))continue;i++;const y=ground(x,z),r=.16+k.roll()*.14;k.using({part:'town',ink:BLOOM[Math.floor(k.roll()*BLOOM.length)],kind:LEAVES},()=>k.cone(x,z,r,r*.4,y+.14,y+.42+k.roll()*.25,5,{under:false}))}
  }
  const P=([x,z],h)=>[x,ground(x,z)+h,z],wall=(p,q,h)=>k.quad(P(p,-.1),P(q,-.1),P(q,h),P(p,h))
  lines.forEach(([w,h,line],i)=>{
    const closed=line.length>3&&Math.hypot(line[0][0]-line.at(-1)[0],line[0][1]-line.at(-1)[1])<.05,q=closed?line.slice(0,-1):line,n=q.length,side=q.map((p,j)=>{
      const a=q[(j+n-1)%n],b=q[(j+1)%n],e=(s,t)=>{const l=Math.hypot(t[0]-s[0],t[1]-s[1])||1;return [(t[0]-s[0])/l,(t[1]-s[1])/l]},u=j||closed?e(a,p):e(p,b),v=j<n-1||closed?e(p,b):e(a,p),d=[-(u[1]+v[1]),u[0]+v[0]],m=Math.max(.5,1+u[0]*v[0]+u[1]*v[1])
      return [1,-1].map(s=>[p[0]+d[0]/m*w/2*s,p[1]+d[1]/m*w/2*s])
    })
    k.using({part:'town',ink:GREEN[i%4],kind:LEAVES},()=>{
      for(let j=0;j<n-(closed?0:1);j++){const [a,b]=side[j],[c,d]=side[(j+1)%n];wall(a,c,h);wall(d,b,h);k.quad(P(b,h),P(a,h),P(c,h),P(d,h))}
      if(!closed&&w>.4){wall(side[0][1],side[0][0],h);wall(side[n-1][0],side[n-1][1],h)}
    })
  })
  areas.forEach(([h,rings],i)=>k.using({part:'town',ink:GREEN[i%4],kind:LEAVES},()=>{
    k.lid(rings[0],up(h),rings.slice(1))
    if(!small||h>1)rings.forEach((r,e)=>{const s=area(r)>0===!e;r.forEach((p,j)=>{const q=r[(j+1)%r.length];s?wall(q,p,h):wall(p,q,h)})})
  }))
  return [...k.sheets.values()].map(s=>model([{...s,part:'solid'}],[0,0,0]))
}

/**
 * All that castle `id` sees of its region. buffers: {region, [id]: the .dem of each member}; small: less of everything, for phones.
 * Gives the grid of heights, a patch for each palace with its own survey, land, models, town, trees and what the ways are painted from.
 */
export function layOut(name,id,buffers,{small=false}={}){
  const all=members[name],here=all.find(c=>c.id===id),middle=all[0],far=natural(buffers[id],here.zero)
  /** A .region.dem in the frame of the castle shown. */
  const set=(buffer,from)=>{
    const raw=parse(buffer),[ox,oz]=apart(here.spot,from.spot),move=ring=>ring.map(([x,z])=>[x+ox,z+oz])
    const g=raw.garden,garden=g&&{lawns:g.lawns.map(r=>r.map(move)),beds:g.beds.map(([a,r])=>[a,r.map(move)]),lines:g.lines.map(([w,h,r])=>[w,h,move(r)]),areas:g.areas.map(([h,r])=>[h,r.map(move)])}
    return {ox,oz,raw,garden,grid:{...raw,x0:raw.x0+ox,z0:raw.z0+oz,h:raw.h.map(v=>v-here.zero)},paint:{...raw.garden&&{courts:raw.garden.courts.map(move),lawns:raw.garden.lawns.map(r=>r.map(move))},ways:raw.ways.map(([w,r])=>[w,move(r)]),waters:raw.waters.map(move),islands:raw.islands.map(move),woods:raw.woods.map(move)}}
  }
  const whole=set(buffers.region,middle),finer=(insets[name]||[]).map(k=>set(buffers.insets[k],all.find(c=>c.id===k))),parts=[whole,...finer],{grid}=whole,inner=finer.map(({grid,paint})=>({grid,paint}))
  const boxes=inner.map(({grid:g})=>[g.x0,g.z0,g.x0+(g.cols-1)*g.step,g.z0+(g.rows-1)*g.step])
  const others=all.map(c=>{const [x,z]=c===here?[0,0]:apart(here.spot,c.spot);return {castle:c,x,z,up:c.zero-here.zero}}),wide=landOf({grid,insets:inner,patches:[]},far)
  const lawns=others.flatMap(o=>(o.castle.lawns||[]).map(([a,b,r])=>[a+o.x,b+o.z,r]))
  const patches=[],models=[],trees=[],lawn=(x,z)=>lawns.some(([a,b,r])=>Math.hypot(x-a,z-b)<r),outside=(x,z)=>!patches.some(p=>Math.abs(x-p.x)<REACH&&Math.abs(z-p.z)<REACH)
  for(const {castle,x,z,up} of others){
    const made=castle===here?null:raise(castle,buffers[castle.id],{forest:true,widen:(castle.garden||castle.town)&&(()=>{const all=landOf({grid,insets:inner,patches},far);return (a,b)=>all(a+x,b+z)-up})}),heights=made?null:natural(buffers[id],here.zero),own=made?made.ground:(a,b)=>castle.land?castle.land(a,b,heights(a,b),castle.usual):heights(a,b)
    // The park itself has no survey of its own.
    if(castle.survey){
      // Where two palaces stand so close that their squares overlap, the first keeps its own and the second passes into the wide land before it.
      const over=patches.filter(p=>Math.abs(p.x-x)<REACH*2&&Math.abs(p.z-z)<REACH*2),before=(a,b)=>Math.min(...over.map(p=>Math.max(Math.abs(a+x-p.x),Math.abs(b+z-p.z))-REACH))
      const step=castle===here?small?4:2.4:small?8.2:4.1,n=Math.round(REACH*2/step)+1,s=REACH*2/(n-1),h=new Float32Array(n*n)
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const a=-REACH+i*s,b=-REACH+j*s,t=Math.min(1,(REACH-Math.max(Math.abs(a),Math.abs(b)))/RIM,before(a,b)/RIM);h[j*n+i]=t<=0?wide(x+a,z+b):(own(a,b)+up)*t+wide(x+a,z+b)*(1-t)
      }
      patches.push({id:castle.id,x,z,n,step:s,h,around:made?.around})
    }
    if(made){
      models.push({id:castle.id,name:castle.name,garden:!!castle.garden,x,z,y:up,...model(made.sheets,[x,up,z],small?name===id||castle.garden||castle.town?90000:42000:1e9,castle.usual)})
      for(const t of made.trees)if(!(castle.usual<t.span?.[0]||castle.usual>t.span?.[1])&&(castle.garden||Math.max(Math.abs(t.x),Math.abs(t.z))<REACH&&!lawn(t.x+x,t.z+z)))trees.push({...t,x:t.x+x,y:t.y+up,z:t.z+z,span:[-1e4,1e4]})
    }
  }
  const ground=landOf({grid,insets:inner,patches},far),chance=(x,z)=>{const s=Math.sin(x*3.17+z*7.31)*9871.13;return s-Math.floor(s)}
  const LEAVES=['#4d6635','#5c7340','#435b2f','#677c46'],FIRS=['#2f4a2c','#385434']
  for(const {raw,ox,oz} of parts)for(const [a,b,h] of raw.trees){
    const x=a+ox,z=b+oz,l=chance(a,b);if(!outside(x,z)||lawn(x,z)||small&&l>.5)continue
    const yew=h<3.4,fir=yew||chance(b,a)<(middle.firs??.1),kind=fir?'spruce':'crown';trees.push({x,y:ground(x,z)-.2,z,h,kind:kindOf(kind,x,z,h),ink:yew?'#2f4a2c':(fir?FIRS:LEAVES)[Math.floor(l*(small?2:1)*(fir?2:4))%4]||LEAVES[0],span:[-1e4,1e4]})
  }
  // The land in tiles, so that only those in sight are drawn; none where a palace has its patch.
  const x1=grid.x0+(grid.cols-1)*grid.step,z1=grid.z0+(grid.rows-1)*grid.step,tiles=[],T=small?48:64,edges=(k,from,to,more)=>[...patches.flatMap(p=>[p[k]-REACH,p[k]+REACH]),...more].filter(v=>v>from&&v<to)
  // inset: the finer land that a tile belongs to, or none.
  const spread=([a,b,c,d],step,holes,inset)=>{
    const xs=linesOf(a,c,step,edges('x',a,c,holes.flatMap(h=>[h[0],h[2]]))),zs=linesOf(b,d,step,edges('z',b,d,holes.flatMap(h=>[h[1],h[3]]))),skip=(x,z)=>!outside(x,z)||holes.some(h=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3])
    for(let j=0;j<zs.length-1;j+=T)for(let i=0;i<xs.length-1;i+=T){const p=piece(xs.slice(i,i+T+1),zs.slice(j,j+T+1),ground,{skip,hang:30});if(p.index.length>12*(xs.slice(i,i+T+1).length+zs.slice(j,j+T+1).length-2))tiles.push({...p,inset})}
  }
  spread([grid.x0,grid.z0,x1,z1],grid.step*(small?2.5:1.5),boxes)
  boxes.forEach((b,i)=>spread(b,inner[i].grid.step*(small?2.5:1.5),[],i))
  const out=(a,b)=>{const l=[];for(let v=b,s=60;v<12760;v+=s,s*=1.16)l.push(v);const r=[];for(let v=a,s=60;v>-12760;v-=s,s*=1.16)r.unshift(v);return [-12760,...r,...linesOf(a,b,80).slice(1,-1),...l,12760]}
  tiles.push(piece(out(grid.x0,x1),out(grid.z0,z1),ground,{skip:(x,z)=>x>grid.x0&&x<x1&&z>grid.z0&&z<z1,hang:300,drop:60}))
  const plots=patches.map(p=>({id:p.id,...piece(linesOf(p.x-REACH,p.x+REACH,p.step),linesOf(p.z-REACH,p.z+REACH,p.step),ground,{hang:2.5})}))
  const houses=parts.flatMap(({raw,ox,oz})=>raw.houses.filter(([x,z,l,w])=>!small||l*w>220||chance(x,z)<.3).map(([x,z,...o])=>[x+ox,z+oz,...o]))
  return {name,id,marks:others.flatMap(({castle:c,x,z,up})=>c!==here&&c.marks?.map(([name,[a,h,b]])=>[name,[a+x,h+up,b+z]])||[]),lawns,grid,insets:inner,patches,tiles,plots,models,trees,town:[...town(houses,ground),...parts.flatMap(p=>p.garden?garden(p.garden,ground,small):[])],paint:whole.paint}
}
/** The buffers of a result of layOut, to hand them over instead of copying. */
export const parcels=o=>[...new Set((function find(v,deep){return ArrayBuffer.isView(v)?[v.buffer]:deep&&v&&typeof v==='object'?Object.values(v).flatMap(w=>find(w,deep-1)):[]})(o,4))]
