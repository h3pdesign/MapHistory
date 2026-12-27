import * as T from 'three'
import {airscrew,block,gaps,hoop,inline,lathe,pipe,plate,seam,sides,star,stay,wheel} from './earlyPlaneParts.js'
import {named} from './partMarks.js'
// The parts that a tap on a model can name
rotary=named('engine',rotary);six=named('engine',six);mg=named('mg',mg);ringGun=named('mg',ringGun);gear=named('gear',gear)
decal=named('badge',decal)

// What the aircraft of the First World War share: rotary engines under their hoods, machine guns, landing gear, crosses and roundels.
// src/warPlaneForms.js says in `war` what each one has. k holds the tools of src/earlyPlaneModel.js; x counts from the nose, y up, z to starboard, in metres.
const TAU=2*Math.PI,lerp=(a,b,u)=>a+(b-a)*u
const both=run=>sides(1,run)

/** A painted sheet: `shape` gives [along, across] for u and v from 0 to 1, `place` the point on the skin and `out` the way it faces. */
function decal(k,name,place,out,shape,nu=6,nv=4){
  const pos=[],index=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){pos.push(...k.at(place(...shape(i/nu,j/nv))).toArray());if(i&&j){const a=(i-1)*(nv+1)+j-1,b=a+nv+1;index.push(a,b,b+1,a,b+1,a+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
  const {array}=g.attributes.normal,c=3*Math.floor(array.length/6)
  if(array[c]*out[0]+array[c+1]*out[1]+array[c+2]*out[2]<0){for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]];g.setIndex(index);g.computeVertexNormals()}
  k.add(g,name)
}
const disc=(a,b)=>(u,v)=>{const q=u*TAU,r=lerp(a,b,v);return [Math.cos(q)*r,Math.sin(q)*r]}
const rect=(a,b,c,d)=>(u,v)=>[lerp(a,b,u),lerp(c,d,v)]
/** The four arms of a cross, from `inner` to `outer` along the arm with half its width there. */
const arms=(from,to,width)=>[0,1,2,3].map(i=>(u,v)=>{const l=lerp(from,to,u),w=width(l)*(v*2-1);return [[l,w],[w,l],[-l,w],[w,-l]][i]})
// kind: roundel of the British, iron cross until spring 1918, straight cross after it
const badges={
  roundel:(k,r,put)=>{put('white',disc(r*.98,r*1.05),0,40);put(k.navy??=k.plain('#26406f'),disc(r*.64,r),1,40);put('white',disc(r*.32,r*.68),2,32);put('red',disc(0,r*.36),3,24)},
  iron:(k,r,put)=>{const w=l=>r*(.13+.27*(l/r)**1.7);for(const a of arms(0,r*1.07,l=>w(l)+r*.075))put('white',a,0,10);for(const a of arms(0,r,w))put('dark',a,1,10)},
  bar:(k,r,put)=>{for(const a of arms(0,r,()=>r*.27))put('white',a,0,8);for(const a of arms(0,r,()=>r*.18))put('dark',a,1,8)}
}
const badge=(k,kind,r,place,out)=>badges[kind](k,r,(name,shape,layer,nu)=>decal(k,name,(a,b)=>place(a,b,.006+layer*.005),out,shape,nu,nu>12?3:5))
export function wingBadge(k,kind,wing,z,r,over=true,mid=.5){
  const row=k.onWing(wing,z,0),depth=k.onWing(wing,z,1)[0]-row[0],x=row[0]+depth*mid
  both(s=>badge(k,kind,r,(a,b,off)=>{const Z=z+b,front=k.onWing(wing,Z,0)[0],deep=k.onWing(wing,Z,1)[0]-front;return k.onWing(wing,Z,Math.max(.004,Math.min(.996,(x+a-front)/deep)),over,over?off:off+.008,s)},[0,over?1:-1,0]))
}
const bodyBadge=(k,kind,x,y,r,of=0)=>both(s=>badge(k,kind,r,(a,b,off)=>[x+a,y+b,s*(k.flank(of,x+a,y+b)+off)],[0,0,s]))
/** A point on fin number `i` at a height and a share of its depth, with the rounding of its top. */
function onFin(k,i,h,u,s,off){
  const {s:r,thick=.07,round=.4,z=0}=k.form.fins[i],j=Math.max(1,r.findIndex(q=>q[0]>=h)),a=r[j-1],b=r[j]||a,t=a===b?0:(h-a[0])/(b[0]-a[0]),front=lerp(a[1],b[1],t),deep=lerp(a[2],b[2],t),top=r.at(-1)[0],over=round&&h>top-round?(h-top+round)/round:0,kept=Math.sqrt(Math.max(.003,1-over*over))
  return [front+deep*(1-kept)*.42+deep*kept*u,h,z+s*(thick*deep/2*kept*Math.min(1,u<.3?.45+u*2:1.32-u*1.1)+off)]
}
/** The rudder in blue, white and red from the hinge on. */
export function stripes(k,fin,from=.02){
  const r=k.form.fins[fin].s,low=r[0][0],high=r.at(-1)[0]
  ;[k.navy??=k.plain('#26406f'),'white','red'].forEach((name,i)=>both(s=>decal(k,name,(u,v)=>onFin(k,fin,lerp(low,high,v),lerp(from,1,(i+u)/3),s,.004),[0,0,s],(u,v)=>[u,.005+v*.985],3,18)))
}
function finBadge(k,kind,fin,h,u,r){both(s=>badge(k,kind,r,(a,b,off)=>{const from=onFin(k,fin,h+b,0,s,0)[0],deep=onFin(k,fin,h+b,1,s,0)[0]-from,x=onFin(k,fin,h,u,s,0)[0]+a;return onFin(k,fin,h+b,Math.max(.01,Math.min(.99,(x-from)/deep)),s,off)},[0,0,s]))}

/** A rotary engine under its round hood, open in front. x is the front of the hood, long its length. */
export function rotary(k,{x,y=0,r,long=.62,open=.62,skin='hood',cut=0,d=1,bare,n=9}){
  star(k,{x:x-(bare?.05:.1)*d,y,r:r*.93,n,d,out:false,fins:10,deep:.3,jacket:'steel',case:'steel'})
  if(!bare)lathe(k,[x,y,0],[[.07,r*open],[.015,r*(open+.03)],[0,r*(open+.1)],[.02,r*.9],[.09,r*.985],[.18,r],[long,r],[long,r*.97],[.18,r*.965],[.07,r*open]],skin,48)
  if(cut)k.add(new T.CylinderGeometry(r*.75,r*.75,.012,40,1,false,0,Math.PI*1).rotateZ(-Math.PI/2).rotateX(Math.PI).translate(...k.at([x+long*.8,y,0]).toArray()),'dark')
}
/** A machine gun with its muzzle at p, pointing forward, tilted by `up`. kinds: spandau and vickers with cooling jackets, lewis with its drum. */
export function mg(k,[x,y,z=0],kind='vickers',l=1.05,up=0,back=1,side=0){
  const p=(a,b=0,c=0)=>[x+back*(a*Math.cos(side)-c*Math.sin(side)),y+b-a*Math.sin(up),z+a*Math.sin(side)+c*Math.cos(side)],drum=kind==='lewis'||kind==='parabellum'
  k.bar(p(0),p(l*.12),.013,'dark',8);k.bar(p(l*.1),p(l*.62),kind==='lewis'?.043:kind==='parabellum'?.034:.036,kind==='vickers'?'steel':'dark',12);if(kind!=='lewis')for(let i=0;i<7;i++)k.bar(p(l*(.14+i*.07)),p(l*(.165+i*.07)),kind==='parabellum'?.037:.039,'engine',12)
  k.bar(p(l*.62),p(l*.98),.036,'engine',4);k.bar(p(l*.6,.045),p(l*.95,.045),.018,'engine',4);k.bar(p(l*.2,.03),p(l*.2,.085),.006,'steel',5);k.bar(p(l*.85,.04),p(l*.85,.12),.007,'steel',5)
  if(kind==='lewis'){k.add(new T.CylinderGeometry(.1,.1,.06,24).translate(...k.at(p(l*.68,.1)).toArray()),'dark');for(let i=0;i<8;i++){const q=i/8*TAU;k.bar(p(l*.68+Math.cos(q)*.03,.132,Math.sin(q)*.03),p(l*.68+Math.cos(q)*.095,.132,Math.sin(q)*.095),.005,'steel',4)}}
  if(kind==='parabellum')k.add(new T.CylinderGeometry(.11,.11,.07,24).rotateX(Math.PI/2).translate(...k.at(p(l*.68,-.03,.08)).toArray()),'dark')
  const [a,b]=[p(0),p(.2)].map(k.at);k.muzzles.push({at:a.toArray(),way:a.clone().sub(b).normalize().toArray(),cal:.0079,kind:drum?'mg':'burst'})
  if(drum){k.bar(p(l*.98),p(l*1.18,-.06),.02,'wood',7);k.bar(p(l*.9,-.02),p(l*.92,-.13),.016,'wood',7)}
}
/** A gun on a ring that turns around the cockpit of the gunner, pointing back and up. */
export function ringGun(k,{of=0,x,y,r=.42,kind='lewis',ahead,twin}){
  const top=y??k.crown(of,x,0)+.05;hoop(k,[x,top,0],r,.022,'steel','y',40);hoop(k,[x,top+.045,0],r*.97,.016,kind==='lewis'?'steel':'wood','y',40);for(let i=0;i<12;i++){const q=i/12*TAU;k.bar([x+Math.cos(q)*r,top-.05,Math.sin(q)*r],[x+Math.cos(q)*r,top+.04,Math.sin(q)*r],.012,'steel',5)}
  const d=ahead?-1:1,g=[x+d*r*.95,top+.3,.05];both(s=>k.bar([x+d*r*.9,top+.04,s*.2],[g[0],g[1]-.03,0],.014,'steel',7));for(const z of twin?[-.02,.14]:[.05])mg(k,[g[0]+d*.72,g[1]+.16,z],kind,1.05,.17,-d)
}
/** Two V-shaped legs, the axle with its rubber cords and the covered wheels. */
export function gear(k,{x,y,z,r=.36,wide=.085,to,top,out,name='wood',disc,wing,dual}){
  both(s=>{for(const [i,a] of to.entries()){k.bar([x+(i?.03:-.03),y+.02,s*(z-.14)],[a,top,s*out],.028,name,10,1.7);stay(k,[x+(i?.05:-.05),y+.05,s*(z-.16)],[a,top,-s*out])}
    for(let i=0;i<5;i++)hoop(k,[x,y+.005,s*(z-.17+i*.018)],.055,.0105,'rubber','z',14);wheel(k,[x,y,s*z,r,wide,disc].map((v,i)=>i===2?Math.abs(v):v).slice(0,6))})
  k.bar([x,y,-z],[x,y,z],.024,'steel',10)
  if(wing){const g=new T.CylinderGeometry(1,1,2*(z-.2),20).rotateX(Math.PI/2).scale(wing/2,.055,1);k.add(g.translate(...k.at([x+.05,y+.02,0]).toArray()),name)}else for(const e of [-.09,.09])k.bar([x+e,y+.03,-(z-.16)],[x+e,y+.03,z-.16],.014,name,6)
}
/** Six cylinders of a Mercedes or Benz that stand out of the hood. top: height of their heads. */
export function six(k,{x,top,z=0,n=6,pitch=.205,r=.072,h=.3,d=1,horn=true,side=1}){
  inline(k,{x,y:top-h-.1,z,n,pitch,r,h,base:.125,jacket:'steel',cap:'brass',out:'rust',pipes:false,feed:'copper',d})
  sides(z,s=>{if(!horn)return;const y=top-.09,Z=s*z+side*(r+.09),e=x+d*(pitch*n);for(let i=0;i<n;i++)k.bar([x+d*(.1+pitch*(i+.5)),y+.03,s*z+side*(r+.04)],[x+d*(.14+pitch*(i+.5)),y-.02,Z],.026,'rust',8);pipe(k,[[x+d*.12,y-.02,Z],[lerp(x,e,.5),y-.03,Z+side*.02],[e,y-.04,Z+side*.03],[e+d*.3,y+.02,Z+side*.1]],.045,'rust',6,12)})
}
/** Two booms on each side that carry the tail of an aircraft with its engine behind: from [x, y low, y high, z] to the same at the tail. */
export function booms(k,from,to,{n=3,r=.024,name='wood'}={}){
  both(s=>{const p=(u,h)=>[lerp(from[0],to[0],u),lerp(from[h?2:1],to[h?2:1],u),s*lerp(from[3],to[3],u)]
    for(const h of [0,1])k.bar(p(0,h),p(1,h),r,name,8,1.3)
    for(let i=1;i<=n;i++)k.bar(p(i/n,0),p(i/n,1),r*.8,name,7,1.4);for(let i=0;i<n;i++){stay(k,p(i/n,0),p((i+1)/n,1));stay(k,p(i/n,1),p((i+1)/n,0))}
    for(let i=1;i<=n;i++)for(const h of [0,1])if(s>0)stay(k,p(i/n,h),p((i-1)/n,h).map((v,j)=>j===2?-v:v))})
}
/** Struts in the shape of a V or an N between two wings: lower and upper number of the wing, z below and above, shares of the depth. */
const braces=(k,[low,up,z,Z,below,above,name='wood',r=.032])=>both(s=>above.forEach((u,i)=>k.bar(k.onWing(low,z,below[Math.min(i,below.length-1)],true,-.01,s),k.onWing(up,Z,u,false,-.01,s),r,name,10,1.8)))

/** Puts together what `war` in src/warPlaneForms.js names. */
export function warFittings(k){
  const {war:w,cockpits=[],wings}=k.form
  for(const p of w.screws||[])airscrew(k,p)
  if(w.rotary)rotary(k,w.rotary)
  if(w.gear)gear(k,w.gear)
  for(const g of w.guns||[])mg(k,...g)
  for(const g of w.rings||[])ringGun(k,g)
  for(const b of w.braces||[])braces(k,b)
  const kind=w.kind
  for(const [wing,z,r,over,mid] of w.wings||[])wingBadge(k,kind,wing,z,r,over,mid)
  if(w.side)bodyBadge(k,kind,...w.side)
  if(w.tail)finBadge(k,kind,...w.tail)
  for(const f of w.rudder??[])stripes(k,...[f].flat())
  for(const [wing,rows,horns=true] of w.gaps||[])gaps(k,wing,rows,{horns})
  for(const x of w.seams||[])seam(k,0,x,'dark',.004)
  if(w.skid){const [x,y,l]=w.skid;k.bar([x,y,0],[x+l,y-l*.55,0],.022,'wood',8,1.6);block(k,[x+l,y-l*.56,0],[.1,.015,.05],'steel');for(let i=0;i<4;i++)hoop(k,[x+l*.35+i*.02,y-l*.2,0],.035,.009,'rubber','x',12)}
  // Cables to elevator and rudder, step, and the wires that brace the tail
  if(w.cables){const [x,y,X,Y,Z]=w.cables;both(s=>{stay(k,[x,y,s*(k.flank(0,x,y)+.01)],[X,Y,s*.12]);if(Z){stay(k,[X-.1,Y+.55,s*.02],[X-.1,Y+.02,s*Z]);stay(k,[X-.1,Y-.25,s*.04],[X-.1,Y-.02,s*Z])}})}
  if(w.step)k.bar([w.step[0],w.step[1],-k.flank(0,w.step[0],w.step[1])],[w.step[0],w.step[1]-.04,-k.flank(0,w.step[0],w.step[1])-.14],.012,'steel',7)
  // Edges of the ribs in the slipstream: eyes for the wires at the roots
  if(w.lace)both(s=>{const [x,X,y]=w.lace;for(let i=0;i<=24;i++){const a=lerp(x,X,i/24),z=k.flank(0,a,y);k.ball([a,y,s*(z+.002)],.007,'brass',[1,1,.5],5)}})
  w.more?.(k,{both,lathe,pipe,plate,block,hoop,stay,six,mg,booms,airscrew,star,inline,gear,cockpits,wings})
}
