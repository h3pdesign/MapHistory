import {arc,area,PAVING,PLAIN,TILES} from './kit.js'
import {face} from './facade.js'

// Parts of the castles of England, Wales, Scotland and Ireland that are drawn wall by wall over a laser scan: bodies whose windows are
// given side by side, eight-sided turrets, roofs between any two rings, mullioned windows. k: the kit; m: mason() of facade.js.
export function keeps(k,m,{trim,lead='#9aa1a4',tile='#8f5f48',crest={breast:.75,high:.8,merlon:1.3,gap:.75,thick:.45,cope:trim}}){
  const {loose,rows,ledge}=m,u=k.using,top=[lead,PLAIN]
  /** The sides of a ring as written, each a face seen from outside. */
  const sidesOf=ring=>{const s=area(ring)>0;return ring.map((p,i)=>{const q=ring[(i+1)%ring.length];return s?face(q,p):face(p,q)})}
  /** Openings on one side: [[sill, [shares of its length from the left], window]]; a share may be [share, options]. */
  const on=(f,list)=>rows(f,list.map(([y,at,win])=>[y,at.map(a=>Array.isArray(a)?[a[0]*f.long,a[1]]:a*f.long),win]))
  /** Windows with n lights between stone posts, `up` rows of them above each other. */
  const mull=(n,w,h,up=1,o={})=>({n,w,h,gap:.13,kind:'rect',back:'glass',deep:.28,over:false,sill:false,frame:[trim,.15],hood:'flat',bars:[1,up,trim],...o})
  const lancet=(n=1,h=1.7,w=.55,o={})=>({n,w,h,gap:.14,kind:'pointed',back:'glass',deep:.35,over:false,sill:false,frame:[trim,.14],...o})
  const loop=(h=1.3,o={})=>({n:1,w:.2,h,kind:'slit',back:'dark',deep:.5,over:false,sill:false,...o})
  const door=(w,h,o={})=>({n:1,w,h,kind:'pointed',back:'door',deep:.6,over:true,sill:false,...o})
  /**
   * A body over a ring. wins: {number of the side: list as for `on`}. rim: battlements all around, a list of sides, or false.
   * courses: heights of mouldings. Gives its sides.
   */
  function body(ring,y0,y1,wins={},{out=0,rim=true,c={},courses=[],lid=top,holes=[],yard=[],more=[],proud=.12}={}){
    const f=sidesOf(ring)
    k.solid(ring,y0,y1,{out,top:lid,holes,yard,openings:[...more,...Object.entries(wins).flatMap(([i,list])=>on(f[i],list))]})
    const o={...crest,loops:false,...c}
    if(rim===true)k.parapet(area(ring)<0?[...ring].reverse():ring,y1,o)
    else if(rim)for(const i of rim)k.parapet([f[i].at(f[i].long),f[i].at(0)],y1,{...o,closed:false})
    if(courses.length)loose(trim,PLAIN,()=>{for(const y of courses)for(const e of f)if(e.long>.9)ledge(e,0,e.long,y,.2,proud)})
    return f
  }
  /** A turret with n sides: courses and slits at given heights. */
  function turret(x,z,r,y0,y1,{n=8,turn=22.5,courses=[],slits=[],to=[],win=loop(),out=.25,c={},rim=true}={}){
    const t=arc(x,z,r,turn,turn+360,n)
    k.solid(t,y0,y1,{out,top,openings:slits.flatMap((y,i)=>to.filter((_,j)=>to.length<2||(i+j)%2===0).map(a=>[a,y,win.kind,win.w,win.h,win.deep,win.back]))})
    if(courses.length)loose(trim,PLAIN,()=>{for(const y of courses)k.band(t,0,k.lengthOf(t,true),-.05,.14,y,y+.2,{closed:true})})
    if(rim)k.parapet(t,y1,{...crest,loops:false,breast:.55,high:.7,merlon:r*.52,gap:r*.3,thick:.3,...c})
    return t
  }
  /** A sloping roof from one ring to another with as many corners, the first at yA, the second at yB (numbers, or [x, z] => number). */
  function skirt(A,yA,B,yB,{ink=tile,kind=TILES,open=false,as='roof'}={}){
    const h=(y,p)=>typeof y==='function'?y(...p):y
    u({ink,kind,loose:as},()=>{for(let i=0;i<A.length-(open?1:0);i++){
      const j=(i+1)%A.length,a=[A[i][0],h(yA,A[i]),A[i][1]],b=[A[j][0],h(yA,A[j]),A[j][1]],c=[B[j][0],h(yB,B[j]),B[j][1]],d=[B[i][0],h(yB,B[i]),B[i][1]]
      for(const t of [[a,b,c],[a,c,d]]){
        const [p,q,r]=t,n=[(q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]),(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]),(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])],l=Math.hypot(...n);if(l<1e-6)continue
        const e=face(A[i],A[j]),uv=t.map(s=>{const du=(s[0]-a[0])*e.d[0]+(s[2]-a[2])*e.d[1],dv=(s[0]-a[0])*e.n[0]+(s[2]-a[2])*e.n[1];return [du,Math.hypot(dv,s[1]-a[1])]})
        n[1]>0?k.tri(p,q,r,uv):k.tri(p,r,q,[uv[0],uv[2],uv[1]])
      }
    }})
  }
  /** Fits a ring inside another with the same number of corners: every corner goes to the nearest place on `inner`. */
  const onto=(ring,inner)=>ring.map(([x,z])=>{let d=Infinity,to;inner.forEach((a,i)=>{const b=inner[(i+1)%inner.length],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1))),p=[a[0]+ex*t,a[1]+ez*t],l=Math.hypot(p[0]-x,p[1]-z);if(l<d){d=l;to=p}});return to})
  /** A pointed roof over a ring. */
  const tent=(ring,y,[x,z],peak,o)=>skirt(ring,y,ring.map(()=>[x,z]),peak,o)
  /** A way right through a body between two places of its sides: the openings of both sides, each half as deep. */
  const passage=(a,b,y,kind,w,h)=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1])/2+.02;return [[a,y,kind,w,h,d,'open'],[b,y,kind,w,h,d,'open']]}
  const paved=(ring,y0,y1,ink='#a89d89')=>k.solid(ring,y0,y1,{top:[ink,PAVING]})
  return {sidesOf,on,mull,lancet,loop,door,body,turret,skirt,onto,tent,passage,paved,crest,top}
}
