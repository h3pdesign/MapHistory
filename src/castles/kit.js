import {ShapeUtils,Vector2} from 'three'

// Masonry for the castles in 3D. Everything is in metres: x to the east, z to the south, y up. Every wall, tower and vault is a
// closed body, a room is a body turned inside out within the wall. So a cut through the castle can be filled exactly, see
// view.js. Rooms and the pillars in them (core) stand in sheets of their own, drawn only where the castle is cut open. Courses, joints, tiles and boards are painted by the shader there, from the kind and from u and v in metres.
export const PLAIN=0,ASHLAR=1,RUBBLE=2,TILES=3,SLATE=4,WOOD=5,PLASTER=6,BRICK=7,PAVING=8,CLOTH=9,IRON=10,EARTH=11,TIMBER=12,DARK=13,LEAVES=14,GLASS=15,WATER=16,FACADE=17,ROCK=18,FIELD=19,COBBLE=20,THATCH=21,HAUSSMANN=22,WATTLE=23,DAUB=24,SOIL=25,GLYPH=26,CASING=27,TURF=28,BRONZE=29,PLATES=30
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
const inks=new Map()
const light=hex=>{
  if(!inks.has(hex))inks.set(hex,[1,3,5].map(i=>Math.round(255*Math.sqrt(linear(parseInt(hex.slice(i,i+2),16)/255)))))
  return inks.get(hex)
}
const tau=Math.PI*2
export const area=ring=>ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z},0)/2
export const middle=ring=>ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0])
// The ground of a castle asks for the same outlines, coasts and ditches many thousand times. After a few times a ring gets a frame
// that most points lie outside of, and a long one also strips by z, so that only the sides near the point are looked at.
// A ring must not change once it was asked.
const known=new WeakMap()
function sorted(ring){
  const n=ring.length,xs=Float64Array.from(ring,p=>p[0]),zs=Float64Array.from(ring,p=>p[1]),west=Math.min(...xs),east=Math.max(...xs),low=Math.min(...zs),high=Math.max(...zs)
  const m=n>16?Math.min(512,n):1,k=m/(high-low||1),rows=Array.from({length:m},()=>[]),row=z=>Math.min(m-1,Math.floor((z-low)*k))
  for(let i=0,j=n-1;i<n;j=i++)if(zs[i]!==zs[j])for(let r=row(Math.min(zs[i],zs[j]));r<=row(Math.max(zs[i],zs[j]));r++)rows[r].push(i)
  return (x,z)=>{
    if(!(z>=low&&z<high&&x>=west&&x<=east))return false
    let odd=false
    for(const i of rows[row(z)]){const j=i?i-1:n-1,az=zs[i],bz=zs[j];if(az>z!==bz>z&&x<(xs[j]-xs[i])*(z-az)/(bz-az)+xs[i])odd=!odd}
    return odd
  }
}
export const within=(ring,x,z)=>{
  const asked=known.get(ring)||0
  if(typeof asked==='function')return asked(x,z)
  known.set(ring,asked<8?asked+1:sorted(ring))
  let odd=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [ax,az]=ring[i],[bx,bz]=ring[j]
    if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd
  }
  return odd
}
const lines=new WeakMap()
const toSide=(x,z,a,b,c,d)=>{const e=c-a,f=d-b,t=Math.max(0,Math.min(1,((x-a)*e+(z-b)*f)/(e*e+f*f||1))),u=a+e*t-x,v=b+f*t-z;return u*u+v*v}
/** The sides in groups of eight. A group that lies further off than the nearest side so far is passed over. */
function grouped(line,closed){
  const p=closed&&line.length?[line.at(-1),...line]:line,xs=Float64Array.from(p,q=>q[0]),zs=Float64Array.from(p,q=>q[1]),groups=[]
  for(let i=0;i<p.length-1;i+=8){const x=xs.subarray(i,i+9),z=zs.subarray(i,i+9);groups.push([i+1,Math.min(p.length,i+9),Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)])}
  return (x,z)=>{
    let best=1e18
    for(const [from,to,west,north,east,south] of groups){
      const w=Math.max(west-x,0,x-east),h=Math.max(north-z,0,z-south)
      if(w*w+h*h<=best)for(let i=from;i<to;i++)best=Math.min(best,toSide(x,z,xs[i-1],zs[i-1],xs[i],zs[i]))
    }
    return Math.sqrt(best)
  }
}
/** Distance of a place from a line of points, or from a ring if closed. As with `within`, the line must not change once it was asked. */
export function apartFrom(line,x,z,closed=false){
  const asked=lines.get(line)||{closed,times:0}
  if(asked.closed===closed){
    if(asked.far)return asked.far(x,z)
    if(++asked.times>8)asked.far=grouped(line,closed)
    lines.set(line,asked)
  }
  let best=1e18
  for(let i=closed?0:1;i<line.length;i++){const [a,b]=line[(i||line.length)-1],[c,d]=line[i];best=Math.min(best,toSide(x,z,a,b,c,d))}
  return Math.sqrt(best)
}
/** Points on a circle. Angles in degrees as on a compass: 0 north, 90 east. */
export const arc=(x,z,r,from=0,to=360,n=Math.max(8,Math.round(Math.abs(to-from)/360*Math.min(48,16+r*3))))=>Array.from({length:Math.abs(to-from)>=360?n:n+1},(_,i)=>{const a=(from+(to-from)*i/n)*Math.PI/180;return [x+r*Math.sin(a),z-r*Math.cos(a)]})
/** A frame: middle and direction of the long side in degrees on a compass. Turns [along, to the right] into [x, z]. */
export const frame=(x,z,turn=0)=>{const a=turn*Math.PI/180,ux=Math.sin(a),uz=-Math.cos(a);return {x,z,ux,uz,turn}}
export const at=(f,a,b)=>[f.x+a*f.ux-b*f.uz,f.z+a*f.uz+b*f.ux]
export const rect=(f,l,w)=>[at(f,-l/2,-w/2),at(f,l/2,-w/2),at(f,l/2,w/2),at(f,-l/2,w/2)]
/** A ring moved outwards by d, corner by corner. */
export function grow(ring,d){
  const n=ring.length,s=area(ring)>0?1:-1,out=typeof d==='function'?d:()=>d
  return ring.map((p,i)=>{
    const a=ring[(i+n-1)%n],b=ring[(i+1)%n],e=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[1]-p[1])/l*s,-(q[0]-p[0])/l*s]}
    const [ax,az]=e(a,p),[bx,bz]=e(p,b),k=1+ax*bx+az*bz,w=out(i,p)/Math.max(.35,k)
    return [p[0]+(ax+bx)*w,p[1]+(az+bz)*w]
  })
}
/** The outline of an opening of a kind: half its width and points around it from below. wide and high in metres. */
export function outline(kind,w,h){
  const a=w/2
  if(kind==='slit')return [[-a,0],[a,0],[a,h],[-a,h]]
  if(kind==='rect')return [[-a,0],[a,0],[a,h],[-a,h]]
  // Doors, windows and niches of the Inca are narrower above.
  if(kind==='inca')return [[-a,0],[a,0],[a*.8,h],[-a*.8,h]]
  // A shallow arch over a straight opening.
  if(kind==='segment'){const r=w*.2,R=(a*a+r*r)/2/r,e=Math.asin(a/R);return [[-a,0],[a,0],...Array.from({length:7},(_,i)=>{const t=e*(1-i/3);return [R*Math.sin(t),h-R+R*Math.cos(t)]})]}
  // A round window that stands on y.
  if(kind==='ring')return Array.from({length:16},(_,i)=>{const t=i/16*2*Math.PI-Math.PI/2;return [a*Math.cos(t),h/2+h/2*Math.sin(t)]})
  const rise=kind==='round'?a:w*.86,n=5,right=[],spring=h-rise
  // A pointed arch: each side is a part of a circle around the other foot.
  for(let i=0;i<=n;i++){
    const t=i/n*(kind==='round'?Math.PI/2:Math.PI/3)
    right.push(kind==='round'?[a*Math.cos(t),spring+a*Math.sin(t)]:[-a+w*Math.cos(t),spring+w*Math.sin(t)*rise/(w*.866)])
  }
  return [[-a,0],[a,0],...right,...right.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
}
/**
 * A wall of any outline, ring [[u, y]...] against the clock as seen from outside, with openings [[u, y, kind, wide, high, deep, back]]; kind may be
 * a ring of its own around [u, y]. It is cut into strips and floors until each piece has one opening: many holes in one piece are not
 * always cut out. place(u, y) gives the point, inward the direction into the wall.
 */
export function cutWall(k,ring,openings,place,inward){
  const cuts=openings.map(([u,v,kind,w,h])=>(Array.isArray(kind)?kind:outline(kind,w,h)).map(([a,b])=>[a+u,b+v]))
  const clip=(ring,at,side,e)=>ring.flatMap((p,i)=>{const q=ring[(i+1)%ring.length],a=(p[e]-at)*side,b=(q[e]-at)*side,t=a/(a-b);return [...a>=0?[p]:[],...a*b<0?[p.map((v,j)=>j===e?at:v+(q[j]-v)*t)]:[]]})
  const fill=(ring,holes)=>{
    const points=[ring,...holes].flat(),v=r=>r.map(p=>new Vector2(...p))
    for(const t of ShapeUtils.triangulateShape(v(ring),holes.map(v))){let [a,b,c]=t.map(j=>points[j]);if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)[b,c]=[c,b];k.tri(place(...a),place(...b),place(...c),[a,b,c])}
  }
  const part=(ring,holes,e,stuck)=>{
    if(holes.length<2)return fill(ring,holes)
    const spans=holes.map(h=>[Math.min(...h.map(p=>p[e])),Math.max(...h.map(p=>p[e])),h]).sort((a,b)=>a[0]-b[0]),groups=[]
    for(const [from,to,h] of spans){const last=groups.at(-1);if(last&&from<last[1]+.02){last[1]=Math.max(last[1],to);last[2].push(h)}else groups.push([from,to,[h]])}
    if(groups.length<2)return stuck?fill(ring,holes):part(ring,holes,1-e,true)
    groups.forEach(([from,to,own],i)=>{let r=ring;if(i)r=clip(r,(groups[i-1][1]+from)/2,1,e);if(i<groups.length-1)r=clip(r,(to+groups[i+1][0])/2,-1,e);part(r,own,1-e,false)})
  }
  part(ring,cuts,0,false)
  openings.forEach((o,i)=>k.closed(place,inward,o,cuts[i]))
}

/** forest: gather standard trees in a list for src/trees.js, instead of triangles. folk: a list that takes the people, for a walk that draws them finer. */
export function castleKit(seed=7,{forest=false,folk}={}){
  const sheets=new Map()
  let s=seed,sheet,ink='#d2bd94',kind=ASHLAR,tone=1,span='',item=null,loose=false,part='solid'
  const roll=()=>(s=(s*16807)%2147483647)/2147483647
  function open(){
    const key=[span,part,loose].join('|')
    if(!sheets.has(key))sheets.set(key,{span:span?span.split(',').map(Number):[-1e4,1e4],part,loose,n:0,room:0,at:new Float32Array(0),normal:new Int8Array(0),uv:new Float32Array(0),colour:new Uint8Array(0),marks:[]})
    sheet=sheets.get(key)
  }
  open()
  function room(n){
    if(sheet.n+n<=sheet.room)return
    const size=Math.ceil(Math.max(6000,(sheet.n+n)*1.6))
    for(const [name,Kind,width] of [['at',Float32Array,3],['normal',Int8Array,4],['uv',Float32Array,2],['colour',Uint8Array,4]]){const next=new Kind(size*width);next.set(sheet[name].subarray(0,sheet.n*width));sheet[name]=next}
    sheet.room=size
  }
  // own: a colour of this corner alone, the third entry behind u and v.
  function corner(p,n,u,v,own=ink){
    const i=sheet.n++,[r,g,b]=light(own),k=tone
    sheet.at.set(p,i*3);sheet.normal[i*4]=n[0]*127;sheet.normal[i*4+1]=n[1]*127;sheet.normal[i*4+2]=n[2]*127
    sheet.uv[i*2]=u;sheet.uv[i*2+1]=v
    sheet.colour[i*4]=Math.min(255,r*k);sheet.colour[i*4+1]=Math.min(255,g*k);sheet.colour[i*4+2]=Math.min(255,b*k);sheet.colour[i*4+3]=kind
  }
  const normalOf=(a,b,c)=>{
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)
    return l<1e-7?null:[x/l,y/l,z/l]
  }
  // Two faces of different colour in one plane would flicker, as the depth of both is the same. So the later one is moved SPLIT metres
  // before the other. But masonry stays behind trimmings, windows, paving and roofs, and on an upright face a roof stays behind all.
  // The faces are kept by plane and place, in squares of PLACE metres.
  const planes=new Map(),SPLIT=.015,PLACE=24,rank=(kind,up)=>kind===ASHLAR||kind===RUBBLE||kind===FIELD||kind===PLASTER||kind===BRICK?1:!up&&(kind===TILES||kind===SLATE)?0:2
  const apartIn=(s,t)=>{const [a,b]=s.split(','),[c,d]=t.split(',');return +b<=+c||+d<=+a}
  function apart(a,b,c){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.sqrt(x*x+y*y+z*z)
    if(l<.16)return 0
    x/=l;y/=l;z/=l
    const i=Math.abs(x)>.6?0:Math.abs(y)>.6?1:2,e=(i+1)%3,f=(i+2)%3,d=a[0]*x+a[1]*y+a[2]*z,ni=i===0?x:i===1?y:z,ne=e===0?x:e===1?y:z,nf=f===0?x:f===1?y:z,turn=ni<0?-1:1,up=Math.abs(y)>.3,low=rank(kind,up)
    const e0=Math.min(a[e],b[e],c[e]),e1=Math.max(a[e],b[e],c[e]),f0=Math.min(a[f],b[f],c[f]),f1=Math.max(a[f],b[f],c[f]),i0=Math.floor(e0/PLACE),i1=Math.floor(e1/PLACE),j0=Math.floor(f0/PLACE),j1=Math.floor(f1/PLACE)
    if((i1-i0+1)*(j1-j0+1)>400)return 0
    const face=i*2+(turn>0?1:0),mine={a,b,c,e,f,e0,e1,f0,f1,x,y,z,ink,kind,span,low,move:0},spots=[]
    const mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3,mz=(a[2]+b[2]+c[2])/3
    let to=0,under=0,near
    for(let p=i0;p<=i1;p++)for(let q=j0;q<=j1;q++){
      // The place of the plane in the middle of the square, so that nearly parallel faces are found as well.
      const wise=(d-ne*(p+.5)*PLACE-nf*(q+.5)*PLACE)/ni*2,cell=Math.round(wise),next=wise>cell?cell+1:cell-1,spot=Math.imul(Math.imul(p,73856093)^Math.imul(q,19349663)^face,83492791)
      for(let t=0;t<2;t++){
        const list=planes.get(spot+(t?next:cell)|0);if(!list)continue
        for(const o of list){
          if(o.ink===ink&&o.kind===kind||e0>=o.e1-.05||e1<=o.e0+.05||f0>=o.f1-.05||f1<=o.f0+.05)continue
          // How far the other lies before this one.
          let by=(o.a[0]-mx)*o.x+(o.a[1]-my)*o.y+(o.a[2]-mz)*o.z
          const lean=Math.abs(o.x-x)+Math.abs(o.y-y)+Math.abs(o.z-z)
          if(lean>.001){
            // Two that cross at a flat angle: what counts is where the other lies furthest out.
            if(lean>.05||by<-1||by>1)continue
            let lo=1,hi=-1
            for(let t=0;t<4;t++){
              const pe=t&1?Math.min(e1,o.e1):Math.max(e0,o.e0),pf=t&2?Math.min(f1,o.f1):Math.max(f0,o.f0),w=[0,0,0];w[e]=pe;w[f]=pf;w[i]=(d-ne*pe-nf*pf)/ni
              const h=(o.a[0]-w[0])*o.x+(o.a[1]-w[1])*o.y+(o.a[2]-w[2])*o.z;lo=Math.min(lo,h);hi=Math.max(hi,h)
            }
            if(lo>.008||hi<-.008||hi-lo>(kind===FACADE||kind===HAUSSMANN?1:.3))continue
            by=low<o.low?lo:hi
          }
          if(by<-.1||by>(kind===FACADE||kind===HAUSSMANN?1:.3)||o.span!==span&&o.span&&span&&apartIn(o.span,span)||!meet(mine,o,turn)||!meet(o,mine,turn))continue
          // Within reach are also faces that this one would come upon where it is moved to.
          near??=[];near.push(by+o.move)
          if(lean<=.001&&(by>.008||by<-Math.max(0,o.move)-.008))continue
          if(low<o.low)under=Math.min(under,by+Math.min(0,o.move)-SPLIT);else to=Math.max(to,by+o.move+SPLIT)
        }
      }
      spots.push(spot+cell|0)
    }
    if(under<0||to>0){
      const way=under<0?-1:1;let go=way<0?under:to
      for(let t=0;t<8;t++){const met=near.find(o=>Math.abs(o-go)<.008);if(met===undefined)break;go=met+way*SPLIT}
      mine.move=go
    }
    for(const spot of spots){const list=planes.get(spot);if(list)list.push(mine);else planes.set(spot,[mine])}
    return mine.move?mine:0
  }
  // Whether no side of the first triangle parts it from the second, but for a rim.
  function meet(p,q,turn){
    const {e,f}=p,r=[p.a,p.b,p.c],o=[q.a,q.b,q.c]
    for(let i=0;i<3;i++){
      const u=r[i][e],v=r[i][f],s=r[(i+1)%3][e]-u,t=r[(i+1)%3][f]-v,l=Math.hypot(s,t)*.03
      let parted=true
      for(const w of o)if((s*(w[f]-v)-t*(w[e]-u))*turn>=l){parted=false;break}
      if(parted)return false
    }
    return true
  }
  /** Corners counter-clockwise as seen from outside. t: u and v of each, m: a normal for each, else flat. */
  function tri(a,b,c,t,m){
    const n=m?null:normalOf(a,b,c)
    if(!m&&!n)return
    const o=part==='solid'?apart(a,b,c):0
    if(o)[a,b,c]=[a,b,c].map(p=>[p[0]+o.x*o.move,p[1]+o.y*o.move,p[2]+o.z*o.move])
    room(3)
    corner(a,m?m[0]:n,...t[0]);corner(b,m?m[1]:n,...t[1]);corner(c,m?m[2]:n,...t[2])
  }
  function quad(a,b,c,d,t,m){
    t??=flat([a,b,c,d])
    tri(a,b,c,[t[0],t[1],t[2]],m&&[m[0],m[1],m[2]]);tri(a,c,d,[t[0],t[2],t[3]],m&&[m[0],m[2],m[3]])
  }
  // u and v of a face without an own direction: level faces by the map, upright ones along the wall.
  function flat(points){
    const n=normalOf(points[0],points[1],points[2])||normalOf(points[0],points[2],points[3]||points[1])||[0,1,0]
    if(Math.abs(n[1])>.8)return points.map(p=>[p[0],p[2]])
    const l=Math.hypot(n[0],n[2]),ux=n[2]/l,uz=-n[0]/l,up=l
    return points.map(p=>[p[0]*ux+p[2]*uz,p[1]/up])
  }
  function polygon(points){for(let i=1;i<points.length-1;i++){const t=flat(points);tri(points[0],points[i],points[i+1],[t[0],t[i],t[i+1]])}}
  const holding=(next,draw)=>{
    const old=[ink,kind,tone,span,item,loose,part,sheet]
    if(next.ink)ink=next.ink
    if(next.kind!==undefined)kind=next.kind
    if(next.tone)tone=next.tone
    if(next.span)span=next.span.join()
    if(next.loose!==undefined)loose=next.loose
    if(next.part)part=next.part
    if(next.item)item=next.item
    open()
    const mine=sheet,from=sheet.n
    draw()
    if(next.item&&mine.n>from)mine.marks.push([from/3,mine.n/3,next.item])
    ;[ink,kind,tone,span,item,loose,part,sheet]=old
  }
  /** Level face over a ring with holes. down: seen from below. */
  function lid(ring,y,holes=[],down=false){
    const v=r=>r.map(([x,z])=>new Vector2(x,z)),all=[ring,...holes].flat(),height=typeof y==='function'?y:()=>y
    for(const face of ShapeUtils.triangulateShape(v(ring),holes.map(v))){
      const p=face.map(i=>[all[i][0],height(...all[i]),all[i][1]]),up=(p[1][2]-p[0][2])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][2]-p[0][2])>0,[a,b,c]=up!==down?p:[p[0],p[2],p[1]]
      tri(a,b,c,[a,b,c].map(q=>[q[0],q[2]]))
    }
  }
  /** The sides and the back of an opening; cut: its outline on the wall. */
  function closed(place,inward,[u,,k,w,h,d=.7,back='dark'],cut){
    const n=cut.length,deep=(p,d)=>{const q=place(...p);return [q[0]+inward[0]*d,q[1],q[2]+inward[1]*d]}
    const sides=()=>{for(let j=0;j<n;j++){const p=cut[j],q=cut[(j+1)%n];quad(place(...p),place(...q),deep(q,d),deep(p,d))}}
    if(k==='slit')holding({ink:'#2a221b',kind:DARK},sides);else sides()
    const paint=()=>{const pts=cut.map(p=>deep(p,d)),mid=deep([u,cut[0][1]+h/2],d);for(let j=0;j<n;j++){const p=pts[j],q=pts[(j+1)%n];tri(p,q,mid,[p,q,mid].map((_,e)=>e===2?[u,cut[0][1]+h/2]:cut[(j+e)%n]))}}
    if(back==='door')holding({ink:'#7a5a3a',kind:WOOD},paint)
    else if(back==='glass')holding({ink:'#5d6666',kind:GLASS},paint)
    else if(back==='pane')holding({ink:'#363e45',kind:GLASS},paint)
    else if(back==='stone'||back==='wall')paint()
    else if(back==='open')return
    else holding({ink:'#2a221b',kind:DARK},paint)
  }
  /**
   * One face of a wall with openings. place(u,v) gives the point on the wall for metres along and up, inward the direction into
   * it. Each opening: [middle u, foot v, kind, wide, high, deep, back], where back 'dark', 'door', 'glass' or 'pane' (darker glass) is what closes it.
   */
  function pierced(place,wide,low,high,inward,openings,m){
    const cuts=openings.map(([u,v,k,w,h])=>outline(k,w,h).map(([a,b])=>[a+u,b+v])),v=r=>r.map(p=>new Vector2(...p))
    const slope=m&&((u)=>{const k=u/wide,x=m[0][0]*(1-k)+m[1][0]*k,y=m[0][1]*(1-k)+m[1][1]*k,z=m[0][2]*(1-k)+m[1][2]*k,l=Math.hypot(x,y,z);return [x/l,y/l,z/l]})
    // The face in upright panels, each with the openings that stand above each other. Many holes in one row are not always cut out.
    const panels=[]
    for(const cut of cuts.map(r=>[Math.min(...r.map(p=>p[0])),Math.max(...r.map(p=>p[0])),r]).sort((p,q)=>p[0]-q[0])){const last=panels.at(-1);if(last&&cut[0]<last[1]+.02){last[1]=Math.max(last[1],cut[1]);last[2].push(cut[2])}else panels.push([cut[0],cut[1],[cut[2]]])}
    panels.forEach(([,to,holes],i)=>{
      const from=i?(panels[i-1][1]+panels[i][0])/2:0,till=i<panels.length-1?(to+panels[i+1][0])/2:+wide,edge=[[from,low],[till,low],[till,high],[from,high]],all=[edge,...holes].flat()
      for(const face of ShapeUtils.triangulateShape(v(edge),holes.map(v))){
        let [a,b,c]=face.map(i=>all[i])
        if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)[b,c]=[c,b]
        tri(place(...a),place(...b),place(...c),[a,b,c].map(p=>[p[0]+wide.from,p[1]]),slope&&[slope(a[0]),slope(b[0]),slope(c[0])])
      }
    })
    openings.forEach((o,i)=>closed(place,inward,o,cuts[i]))
  }
  // Where a point at the distance s along a path lies, with the direction to its left hand side outwards.
  function track(path,closed){
    const n=path.length,m=closed?n:n-1,length=[0]
    for(let i=0;i<m;i++)length.push(length[i]+Math.hypot(path[(i+1)%n][0]-path[i][0],path[(i+1)%n][1]-path[i][1]))
    return {length,total:length[m],m}
  }
  /**
   * A body over a ring. out: metres by which its foot stands out, a sloping foot up to the height `foot`. openings: [[bearing or
   * [x, z], height, kind, wide, high, deep, back]], bearing in degrees from its middle or a place close by; yard: those of the first
   * hole. top and floor: ink and kind of its lid. over and under: whether it is closed there.
   */
  function solid(ring,y0,y1,{out=0,holes=[],openings=[],top,under=true,over=true,inside=false,centre,yard=[]}={}){
    if(area(ring)<0)ring=[...ring].reverse()
    holes=holes.map(h=>area(h)>0?[...h].reverse():h)
    const base=out?grow(ring,out):ring,mid=centre||middle(ring)
    const wall=(r,low,given)=>{
      const n=r.length,{length}=track(r,true),side=r.map((p,i)=>{const q=r[(i+1)%n],l=length[i+1]-length[i]||1;return [(q[1]-p[1])/l,-(q[0]-p[0])/l]})
      const joint=i=>{const a=side[(i+n-1)%n],b=side[i],k=a[0]*b[0]+a[1]*b[1];return k>.8&&k<.99995?[a[0]+b[0],a[1]+b[1]]:null}
      const wanted=r.map(()=>[])
      for(const [where,v,k,w,h,...more] of given){
        let edge,t=.5
        if(Array.isArray(where)){
          // The face nearest to a place of the plan.
          let near=Infinity
          r.forEach((p,i)=>{const q=r[(i+1)%n],ex=q[0]-p[0],ez=q[1]-p[1],e=ex*ex+ez*ez||1,k=Math.max(0,Math.min(1,((where[0]-p[0])*ex+(where[1]-p[1])*ez)/e)),d=Math.hypot(p[0]+ex*k-where[0],p[1]+ez*k-where[1]);if(d<near-1e-6&&e>w*w){near=d;edge=i;t=k}})
        }
        else{
          const a=where*Math.PI/180,dx=Math.sin(a),dz=-Math.cos(a)
          let far=-1
          r.forEach((p,i)=>{
            const q=r[(i+1)%n],ex=q[0]-p[0],ez=q[1]-p[1],d=dx*ez-dz*ex
            if(Math.abs(d)<1e-6)return
            const px=p[0]-mid[0],pz=p[1]-mid[1],k=(px*ez-pz*ex)/d,s=(px*dz-pz*dx)/d
            if(k>0&&s>=0&&s<=1&&k>far){far=k;edge=i;t=s}
          })
        }
        if(edge===undefined)continue
        const l=length[edge+1]-length[edge],room=w/2+.08
        if(l<w+.2)continue
        wanted[edge].push([Math.max(room,Math.min(l-room,t*l)),v,k,w,h,...more])
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n,p=r[i],q=r[j],a=low[i],b=low[j],l=length[i+1]-length[i]
        if(l<.01)continue
        const up=y1-y0,lean=Math.hypot(b[0]-q[0],b[1]-q[1])>.01?Math.hypot((a[0]+b[0]-p[0]-q[0])/2,(a[1]+b[1]-p[1]-q[1])/2):0,flat_=[side[i][0]*up,lean,side[i][1]*up],unit=(x,y,z)=>{const e=Math.hypot(x,y,z);return [x/e,y/e,z/e]}
        const ji=joint(i),jj=joint(j),m=ji||jj?[ji,jj].map(k=>{if(!k)return unit(...flat_);const e=Math.hypot(...k);return unit(k[0]/e*up,lean,k[1]/e*up)}):null
        const place=(u,v)=>{const s=u/l,k=(v-y0)/up,x0=a[0]+(b[0]-a[0])*s,z0=a[1]+(b[1]-a[1])*s,x1=p[0]+(q[0]-p[0])*s,z1=p[1]+(q[1]-p[1])*s;return [x0+(x1-x0)*k,v,z0+(z1-z0)*k]}
        // An opening that would run into another one is left out.
        const holes_=wanted[i].filter(o=>o[1]>y0+.05&&o[1]+o[4]<y1-.05).filter((o,e,all)=>!all.slice(0,e).some(q=>Math.abs(q[0]-o[0])<(q[3]+o[3])/2+.02&&o[1]<q[1]+q[4]+.02&&q[1]<o[1]+o[4]+.02))
        // The wall runs against the clock on the map, so u counts from q back to p.
        const turned=(u,v)=>place(l-u,v)
        if(holes_.length){const wide=new Number(l);wide.from=-length[i+1];pierced(turned,wide,y0,y1,[-side[i][0],-side[i][1]],holes_.map(([u,...o])=>[l-u,...o]),m&&[m[1],m[0]])}
        else quad(turned(0,y0),turned(l,y0),turned(l,y1),turned(0,y1),[[-length[i+1],y0],[-length[i],y0],[-length[i],y1],[-length[i+1],y1]],m&&[m[1],m[0],m[0],m[1]])
      }
    }
    if(inside){
      // A room: the same body turned inside out.
      holding({part:'room'},()=>{const from=sheet.n;wall(ring,base,openings);lid(ring,y1,[]);lid(base,y0,[],true);flip(from)})
      return
    }
    wall(ring,base,openings)
    holes.forEach((h,i)=>wall(h,h,i?[]:yard))
    if(over)holding(top?{ink:top[0],kind:top[1]??PAVING}:{},()=>lid(ring,y1,holes))
    if(under)lid(base,y0,holes,true)
  }
  function flip(from){
    for(let i=from;i<sheet.n;i+=3){
      for(const [name,width] of [['at',3],['normal',4],['uv',2],['colour',4]])for(let k=0;k<width;k++){const l=sheet[name],a=(i+1)*width+k,b=(i+2)*width+k;[l[a],l[b]]=[l[b],l[a]]}
      for(let k=i*4;k<i*4+12;k++)if(k%4<3)sheet.normal[k]*=-1
    }
  }
  /** A strip along a path between the distances s0 and s1, from o0 to o1 metres outside it. */
  function band(path,s0,s1,o0,o1,y0,y1,{closed=true,top,taper=0}={}){
    const n=path.length,{length,m}=track(path,closed),s=closed&&area(path)<0||!closed&&path.left?-1:1
    const side=[]
    for(let i=0;i<m;i++){const p=path[i],q=path[(i+1)%n],l=length[i+1]-length[i]||1;side.push([(q[1]-p[1])/l*s,-(q[0]-p[0])/l*s])}
    const across=(i,soft)=>{const a=side[soft==='end'?i:closed?(i+m-1)%m:Math.max(0,i-1)],b=side[Math.min(i,m-1)]??side[0],k=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/k,(a[1]+b[1])/k]}
    const spots=[],point=(i,t)=>{const p=path[i],q=path[(i+1)%n];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]}
    for(let i=0;i<m;i++){
      if(length[i+1]<=s0+1e-4||length[i]>=s1-1e-4)continue
      const l=length[i+1]-length[i],t0=Math.max(0,(s0-length[i])/l),t1=Math.min(1,(s1-length[i])/l)
      if(!spots.length)spots.push([point(i,t0),t0>1e-4||!closed&&i===0?side[i]:across(i),Math.max(s0,length[i])])
      spots.push([point(i,t1),t1<1-1e-4||!closed&&i===m-1?side[i]:across((i+1)%n===0?0:i+1),Math.min(s1,length[i+1])])
    }
    const whole=closed&&s1-s0>=length[m]-1e-3,a=spots.map(([p,d,u])=>({i0:[p[0]+d[0]*(o0+taper),p[1]+d[1]*(o0+taper)],i1:[p[0]+d[0]*o0,p[1]+d[1]*o0],e:[p[0]+d[0]*o1,p[1]+d[1]*o1],e0:[p[0]+d[0]*(o1-taper),p[1]+d[1]*(o1-taper)],d,u}))
    const v3=([x,z],y)=>[x,y,z],facing=s>0
    for(let i=0;i<a.length-1;i++){
      const p=a[i],q=a[i+1],go=(A,B,C,D,t,k)=>facing?quad(A,B,C,D,t,k):quad(B,A,D,C,t&&[t[1],t[0],t[3],t[2]],k&&[k[1],k[0],k[3],k[2]])
      const unit=([x,z],w=1)=>{const l=Math.hypot(x,z);return [x/l*w,0,z/l*w]},same=(p.d[0]*q.d[0]+p.d[1]*q.d[1])<.9999&&Math.hypot(...p.d)<1.05&&Math.hypot(...q.d)<1.05,no=same?[unit(q.d),unit(p.d),unit(p.d),unit(q.d)]:null,ni=same?[unit(p.d,-1),unit(q.d,-1),unit(q.d,-1),unit(p.d,-1)]:null
      go(v3(q.e0,y0),v3(p.e0,y0),v3(p.e,y1),v3(q.e,y1),[[-q.u,y0],[-p.u,y0],[-p.u,y1],[-q.u,y1]],taper?null:no)
      go(v3(p.i1,y0),v3(q.i1,y0),v3(q.i1,y1),v3(p.i1,y1),[[p.u,y0],[q.u,y0],[q.u,y1],[p.u,y1]],ni)
      const cap=()=>go(v3(p.i1,y1),v3(q.i1,y1),v3(q.e,y1),v3(p.e,y1))
      if(top)holding({ink:top[0],kind:top[1]??PLAIN},cap);else cap()
      go(v3(q.i1,y0),v3(p.i1,y0),v3(p.e0,y0),v3(q.e0,y0))
    }
    if(!whole&&a.length>1){
      const p=a[0],q=a.at(-1),go=(A,B,C,D)=>facing?quad(A,B,C,D):quad(B,A,D,C)
      go(v3(p.e0,y0),v3(p.i1,y0),v3(p.i1,y1),v3(p.e,y1));go(v3(q.i1,y0),v3(q.e0,y0),v3(q.e,y1),v3(q.i1,y1))
    }
  }
  const lengthOf=(path,closed=true)=>track(path,closed).total
  /**
   * A breastwork with merlons on the path. y is the level of the wall walk. gaps: [[from, to]] in metres along the path that stay
   * open, for doors and where a tower stands. loops: a slit in every merlon. cope: ink of its capping stones.
   */
  function parapet(path,y,{closed=true,thick=.55,breast=1,high=.95,merlon=1.5,gap=.75,out=0,loops=true,cope,gaps=[],from=0,to}={}){
    const total=to??lengthOf(path,closed),pieces=[]
    let s=from
    for(const [a,b] of [...gaps].sort((p,q)=>p[0]-q[0])){if(a>s)pieces.push([s,a]);s=Math.max(s,b)}
    if(s<total)pieces.push([s,total])
    for(const [a,b] of pieces){
      if(b-a<.4)continue
      const o=[out-thick,out],n=Math.max(1,Math.round((b-a+gap)/(merlon+gap))),step=(b-a+gap)/n,wide=step-gap,opt={closed}
      band(path,a,b,...o,y-.02,y+breast,opt)
      for(let i=0;i<n;i++){
        const u=a+i*step,v=u+wide,mid=(u+v)/2,t=y+breast+high
        if(loops&&wide>1){
          band(path,u,mid-.06,...o,y+breast-.02,t-.22,opt);band(path,mid+.06,v,...o,y+breast-.02,t-.22,opt);band(path,u,v,...o,t-.24,t,opt)
        }else band(path,u,v,...o,y+breast-.02,t,opt)
        const cap=()=>band(path,u-.05,v+.05,out-thick-.06,out+.06,t-.01,t+.13,opt)
        cope?holding({ink:cope},cap):cap()
      }
    }
  }
  /** Corbels along a path, each of two or three rounded steps, that carry something standing out. */
  function corbels(path,y,{closed=true,out=.6,high=.75,wide=.32,every=1.1,from=0,to}={}){
    const total=to??lengthOf(path,closed),n=Math.max(1,Math.round((total-from)/every)),step=(total-from)/n
    for(let i=0;i<n;i++){const m=from+(i+.5)*step;for(let k=0;k<3;k++)band(path,m-wide/2,m+wide/2,-.05,out*(k+1)/3,y+high*k/3,y+high*(k+1)/3+.01,{closed})}
  }
  /** Boxes on corbels before the breastwork, open below, as on the outer wall of Krak. */
  function boxes(path,y,{closed=true,wide=1.5,every=4.2,deep=.75,high=1.9,from=0,to,hold=2}={}){
    const total=to??lengthOf(path,closed),n=Math.max(1,Math.round((total-from)/every)),step=(total-from)/n
    for(let i=0;i<n;i++){
      const m=from+(i+.5)*step,a=m-wide/2,b=m+wide/2,o={closed}
      for(let k=0;k<hold;k++){const c=a+.14+(wide-.28)*k/(hold-1);for(let j=0;j<3;j++)band(path,c-.14,c+.14,-.05,deep*(j+1)/3,y-.7+j*.24,y-.7+(j+1)*.24+.01,o)}
      band(path,a,b,deep-.22,deep,y,y+high,o);band(path,a,a+.2,-.05,deep-.2,y,y+high,o);band(path,b-.2,b,-.05,deep-.2,y,y+high,o)
      band(path,a-.06,b+.06,-.05,deep+.08,y+high,y+high+.16,o)
      holding({ink:'#2a221b',kind:DARK},()=>band(path,m-.05,m+.05,deep-.02,deep+.006,y+.55,y+1.35,o))
    }
  }
  /**
   * A vaulted room in the wall: f its frame, l long, w wide, floor, spring of the vault and crown. ribs: number of bays with
   * arches between them. groin: every bay has ribs crossing each other. Its floor and walls face into the room.
   */
  function vault(...given){holding({part:'room'},()=>vaulted(...given))}
  function vaulted(f,l,w,y,spring,crown,{ribs=0,groin=false,round=false,floor=['#b9a57f',PAVING],inkRib,columns=false}={}){
    const n=8,side=[]
    for(let i=0;i<=n;i++){
      if(round){const a=i/n*Math.PI;side.push([w/2*Math.cos(a),spring+(crown-spring)*Math.sin(a)]);continue}
      // Two parts of a circle that meet in a point.
      const h=i/n<=.5?i/n*2:2-i/n*2,x=1-h**1.65,e=Math.sin(Math.min(1,h)*Math.PI/2)**.92
      side.push([(i/n<=.5?1:-1)*w/2*x,spring+(crown-spring)*e])
    }
    const shape=[[w/2,y],...side,[-w/2,y]],p=(a,[b,h])=>{const [x,z]=at(f,a,b);return [x,h,z]}
    for(let i=0;i<shape.length;i++){
      const a=shape[i],b=shape[(i+1)%shape.length],ground=i===shape.length-1,run=()=>quad(p(-l/2,a),p(l/2,a),p(l/2,b),p(-l/2,b),ground?undefined:[[0,a[1]],[l,a[1]],[l,b[1]+(i>0?.4:0)],[0,b[1]+(i>0?.4:0)]])
      ground&&floor?holding({ink:floor[0],kind:floor[1]},run):run()
    }
    for(const [a,turn] of [[l/2,1],[-l/2,-1]]){
      const pts=shape.map(q=>p(a,q)),c=p(a,[0,(y+spring)/2])
      for(let i=0;i<pts.length;i++){const q=pts[i],r=pts[(i+1)%pts.length],t=turn>0?[c,r,q]:[c,q,r];tri(...t,flat(t))}
    }
    const thick=.34,deep=.3,rib=(from,to)=>{
      // An arch between two points of the plan, following the vault.
      const [x0,z0]=from,[x1,z1]=to,long=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/long,uz=(z1-z0)/long,m=16
      const row=i=>{const t=i/m,h=t<=.5?t*2:2-t*2,e=spring+(crown-spring)*Math.sin(h*Math.PI/2)**.92;return [x0+(x1-x0)*t,e,z0+(z1-z0)*t]}
      for(let i=0;i<m;i++){
        const a=row(i),b=row(i+1),o=(q,k,d)=>[q[0]-uz*k*thick/2,q[1]-d,q[2]+ux*k*thick/2]
        quad(o(a,-1,deep),o(a,1,deep),o(b,1,deep),o(b,-1,deep));quad(o(a,1,deep),o(a,1,-.1),o(b,1,-.1),o(b,1,deep));quad(o(a,-1,-.1),o(a,-1,deep),o(b,-1,deep),o(b,-1,-.1))
      }
    }
    if(ribs)holding({ink:inkRib||ink,kind:PLAIN,loose:true},()=>{
      for(let i=0;i<=ribs;i++){
        const a=-l/2+l*i/ribs,e=Math.max(-l/2+.2,Math.min(l/2-.2,a))
        rib(at(f,e,w/2-.05),at(f,e,-w/2+.05))
        if(groin&&i<ribs){rib(at(f,a,w/2-.1),at(f,a+l/ribs,-w/2+.1));rib(at(f,a,-w/2+.1),at(f,a+l/ribs,w/2-.1))}
        for(const s of [1,-1]){
          const g=frame(...at(f,e,s*(w/2-.16)),f.turn)
          if(columns)column(...at(g,0,0),.16,y,spring);else solid(rect(g,.6,.36),spring-.35,spring+.05)
        }
      }
    })
  }
  /** A shaft with base and capital. */
  function column(x,z,r,y0,y1,{n=12}={}){
    const tall=y1-y0,cap=Math.min(.45,tall*.16),turn=(a,b,p,q)=>cone(x,z,a,b,p,q,n)
    solid(rect(frame(x,z),r*2.8,r*2.8),y0,y0+cap*.45);turn(r*1.35,r*1.05,y0+cap*.45,y0+cap*.8)
    turn(r,r*.94,y0+cap*.8,y1-cap);turn(r*.98,r*1.5,y1-cap,y1-cap*.3);solid(rect(frame(x,z),r*3.1,r*3.1),y1-cap*.32,y1)
  }
  /** A round body from the radius r0 below to r1 above, 0 for a point. */
  function cone(x,z,r0,r1,y0,y1,n=24,{under=true,over=true,lift=0}={}){
    const slope=Math.hypot(r0-r1,y1-y0),e=(y1-y0)/slope,h=(r0-r1)/slope,p=(i,r,y)=>[x+r*Math.sin(i/n*tau),y,z-r*Math.cos(i/n*tau)],m=i=>[Math.sin(i/n*tau)*e,h,-Math.cos(i/n*tau)*e],wide=Math.max(r0,r1)*tau/n
    for(let i=0;i<n;i++){
      const a=i,b=i+1
      if(r1>.001)quad(p(b,r0,y0),p(a,r0,y0),p(a,r1,y1),p(b,r1,y1),[[-b*wide,0],[-a*wide,0],[-a*wide,slope],[-b*wide,slope]],[m(b),m(a),m(a),m(b)])
      else tri(p(b,r0,y0),p(a,r0,y0),[x,y1+lift,z],[[-b*wide,0],[-a*wide,0],[-(a+.5)*wide,slope]],[m(b),m(a),m(a+.5)])
      if(under)tri([x,y0,z],p(a,r0,y0),p(b,r0,y0),flat([[x,y0,z],p(a,r0,y0),p(b,r0,y0)]))
      if(over&&r1>.001)tri([x,y1,z],p(b,r1,y1),p(a,r1,y1),flat([[x,y1,z],p(b,r1,y1),p(a,r1,y1)]))
    }
  }
  /** A saddle roof on a rectangle: ridge along the frame, over the walls by `over`, gables of stone. hip: slopes at both ends too. */
  function roof(f,l,w,y,rise,{over=.35,hip=0,gable,ends=[1,1]}={}){
    const a=l/2+(hip?over:0),b=w/2+over,drop=over*rise/(w/2),p=(u,v,h)=>{const [x,z]=at(f,u,v);return [x,h,z]},t=.22,slope=Math.hypot(b,rise+drop)
    const e=hip?a-hip:a,shell=(up,sign)=>{
      const g=(...q)=>sign>0?quad(...q):quad(...q.reverse()),y0=y-drop+up,y1=y+rise+up,uv=[[0,0],[2*a,0],[a+e,slope],[a-e,slope]]
      g(p(-a,b,y0),p(a,b,y0),p(e,0,y1),p(-e,0,y1),...sign>0?[uv]:[]);g(p(a,-b,y0),p(-a,-b,y0),p(-e,0,y1),p(e,0,y1),...sign>0?[uv]:[])
      if(hip)for(const s of [1,-1]){const v=[p(s*a,s*b,y0),p(s*a,-s*b,y0),p(s*e,0,y1)],k=[[0,0],[2*b,0],[b,slope]];sign>0?tri(...v,k):tri(v[0],v[2],v[1],[k[0],k[2],k[1]])}
    }
    shell(t,1);shell(0,-1)
    for(const s of [1,-1]){
      quad(...(s>0?[p(-a,b,y-drop),p(a,b,y-drop),p(a,b,y-drop+t),p(-a,b,y-drop+t)]:[p(a,-b,y-drop),p(-a,-b,y-drop),p(-a,-b,y-drop+t),p(a,-b,y-drop+t)]))
      if(hip)quad(p(s*a,s*b,y-drop),p(s*a,-s*b,y-drop),p(s*a,-s*b,y-drop+t),p(s*a,s*b,y-drop+t))
      else for(const k of [1,-1]){const v=[p(s*a,k*b,y-drop),p(s*a,0,y+rise),p(s*a,0,y+rise+t),p(s*a,k*b,y-drop+t)];s*k>0?quad(...v):quad(...v.reverse())}
    }
    if(gable&&!hip)holding(gable,()=>{for(const s of [1,-1])if(ends[s>0?0:1]){
      const o=s*(l/2-.02),i=s*(l/2-.5),A=[p(o,w/2,y),p(o,-w/2,y),p(o,0,y+rise)],B=[p(i,w/2,y),p(i,-w/2,y),p(i,0,y+rise)]
      if(s<0){A.reverse();B.reverse()}
      polygon(A);polygon([...B].reverse());for(let k=0;k<3;k++)quad(A[(k+1)%3],A[k],B[k],B[(k+1)%3])
    }})
  }
  /** An upright plate with real openings: edge and holes are rings of [along, up] against the clock, thick metres across the frame. */
  function plate(f,edge,holes,thick){
    const v=r=>r.map(p=>new Vector2(...p)),all=[edge,...holes].flat(),p=([u,y],b)=>{const [x,z]=at(f,u,b);return [x,y,z]},t=thick/2
    for(const face of ShapeUtils.triangulateShape(v(edge),holes.map(v))){
      let [a,b,c]=face.map(i=>all[i])
      if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)[b,c]=[c,b]
      tri(p(a,t),p(b,t),p(c,t),[a,b,c]);tri(p(a,-t),p(c,-t),p(b,-t),[a,c,b])
    }
    for(const [ring,out] of [[edge,1],...holes.map(h=>[h,area(h)>0?-1:1])])ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length];out>0?quad(p(a,-t),p(b,-t),p(b,t),p(a,t)):quad(p(b,-t),p(a,-t),p(a,t),p(b,t))})
  }
  /** A body through a row of cross sections, each a ring of points [x, y, z] in the same order. */
  function sweep(rows){
    const n=rows[0].length,[a,b]=rows,mid=a.reduce((m,p)=>m.map((v,i)=>v+p[i]/n),[0,0,0]),go=b[0].map((v,i)=>v-a[0][i]);let s=[0,0,0]
    for(let i=0;i<n;i++){const p=a[i].map((v,j)=>v-mid[j]),q=a[(i+1)%n].map((v,j)=>v-mid[j]);s=[s[0]+p[1]*q[2]-p[2]*q[1],s[1]+p[2]*q[0]-p[0]*q[2],s[2]+p[0]*q[1]-p[1]*q[0]]}
    if(s[0]*go[0]+s[1]*go[1]+s[2]*go[2]<0)rows=rows.map(r=>[...r].reverse())
    let far=0
    for(let j=0;j<rows.length-1;j++){
      const p=rows[j],q=rows[j+1],l=Math.hypot(...p[0].map((v,i)=>v-q[0][i]))
      for(let i=0;i<n;i++){const k=(i+1)%n,w=Math.hypot(...p[i].map((v,e)=>v-p[k][e])),up=p[k][1]>p[i][1],lo=up?0:w,hi=up?w:0;quad(p[i],p[k],q[k],q[i],[[far,lo],[far,hi],[far+l,hi],[far+l,lo]])}
      far+=l
    }
    // The ends, as fans around their middle.
    for(const [r,turn] of [[rows[0],true],[rows.at(-1),false]]){const c=r.reduce((m,p)=>m.map((v,i)=>v+p[i]/n),[0,0,0]);for(let i=0;i<n;i++){const t=turn?[c,r[(i+1)%n],r[i]]:[c,r[i],r[(i+1)%n]];tri(...t,flat(t))}}
  }
  const water=(ring,y)=>holding({ink:'#5b6156',kind:WATER,loose:true},()=>lid(ring,y))
  /** Steps between two places of the plan, [x, z, y]. */
  function stairs([x0,z0,y0],[x1,z1,y1],w,{solidTo,tread=.42}={}){
    const l=Math.hypot(x1-x0,z1-z0),turn=Math.atan2(x1-x0,-(z1-z0))*180/Math.PI,n=Math.max(2,Math.round(l/tread)),f=frame(x0,z0,turn)
    for(let i=0;i<n;i++){const g=frame(...at(f,(i+.5)*l/n,0),turn),y=y0+(y1-y0)*(i+1)/n;solid(rect(g,l/n+.01,w),solidTo??y-.45,y)}
  }
  const box=(f,l,w,y0,y1,o)=>solid(rect(f,l,w),y0,y1,o)
  /** A beam between two points in space. */
  function beam(a,b,w=.2,h=w){
    const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d),u=d.map(v=>v/l),flatly=Math.hypot(u[0],u[2]),s=flatly>.05?[-u[2]/flatly,0,u[0]/flatly]:[1,0,0],t=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]]
    const p=(q,i,j)=>q.map((v,k)=>v+s[k]*w/2*i+t[k]*h/2*j),c=[[-1,-1],[1,-1],[1,1],[-1,1]]
    for(let i=0;i<4;i++){const e=c[i],g=c[(i+1)%4];quad(p(a,...g),p(a,...e),p(b,...e),p(b,...g),[[0,0],[0,w],[l,w],[l,0]])}
    quad(...c.map(e=>p(a,...e)));quad(...[...c].reverse().map(e=>p(b,...e)))
  }
  const trees=forest?[]:null
  /** Adds a tree {x, y, z, h, kind, ink} to the list. False: there is none, draw it. used: how many random numbers its drawing takes, so that all that follows stays as it is. */
  const plant=(tree,used=0)=>{if(!trees)return false;for(let i=0;i<used;i++)roll();trees.push({...tree,span:sheet.span});return true}
  return {trees,folk,get span(){return sheet.span},plant,solid,closed,lid,band,parapet,corbels,boxes,vault,column,cone,roof,stairs,box,beam,plate,water,sweep,tri,quad,polygon,flip,using:holding,roll,lengthOf,sheets,count:()=>[...sheets.values()].reduce((n,q)=>n+q.n/3,0)}
}
