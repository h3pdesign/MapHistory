import {ARCADE,BLOCKS,FLUTES,PLAIN,box,column,drum,horse,lid,put,side,skirt,statue} from './cityModel.js'
import {arched,at2,face,flat,glass,mould,move,pieces,pull,range,reveal,square,tau} from './stonework.js'

// Fronts of stone with real openings, for the great buildings of Berlin. A wall g is a frame as in src/stonework.js: it runs along the
// first direction and looks to the right. m.posts takes the small parts that a distant view leaves out.
const small=m=>m.posts||m
// The wall that looks along the first direction of f, `a` metres before it and `b` to its right.
export const look=(f,a,b=0)=>{const g=move(f,a,b);return {...g,ux:f.uz,uz:-f.ux}}
export const seen=g=>Math.atan2(g.ux,g.uz)+Math.PI/2
export const figure=(m,g,a,b,y,h,ink)=>statue(small(m),...at2(g,a,b),y,h,ink,{fine:true,turn:seen(g)})
export const PLINTH=[[0,-.6],[.4,-.6],[.4,1],[.2,1.25],[0,1.3]],STRING=[[0,0],[.14,.05],[.14,.4],[.42,.6],[.42,.82],[0,.9]],CORNICE=[[0,0],[.12,.05],[.12,.55],[.05,.6],[.05,1.2],[.35,1.35],[.85,1.65],[.95,1.9],[.95,2.1],[-.4,2.2]]
export const scaled=(rows,high,out=high)=>rows.map(([o,v,k])=>[o*(o<0?1:out),v*high,k])

// Hoods above a window: a small gable, a bow, or a straight shelf.
export function hood(m,g,a,w,y,kind,ink){
  const p=small(m)
  box(m,g,a-w,a+w,0,.42,y,y+.26,ink);if(kind==='flat')return
  if(kind==='bow'){const n=6,at=flat(g,0),q=i=>[a-w+2*w*i/n,Math.sin(i/n*Math.PI)*w*.42];pull(p,at,range(n+1,q),[[.05,y+.26],[.42,y+.3],[.42,y+.5],[0,y+.55]],ink,ink);return}
  const r=w*.46,at=flat(g,0);p.tri(at(a-w,y+.26,-.1),at(a+w,y+.26,-.1),at(a,y+.26+r,-.1),ink)
  for(const s of [-1,1]){const e=[a+s*w,y+.26],t=[a,y+.26+r],u=[a,y+.52+r],v=[a+s*w,y+.5],o=-.42,q=(...c)=>p.quad(...(s>0?c:c.reverse()),ink);q(at(...e,o),at(...v,o),at(...u,o),at(...t,o));q(at(...v,o),at(...v,0),at(...u,0),at(...u,o))}
}
// One storey: openings at `n` equal bays or at the places `at`. w is half their width; foot and head are heights above the ground of m.
export function storey(m,g,l,y0,y1,ink,{n=1,at:places,w=1,foot,head,arch=false,hoods,frame=.26,sill=true,key=false,deep=.5,pane='glass',rough=false,kind=rough?BLOCKS+.1:PLAIN}={}){
  const at=flat(g,0),p=small(m),holes=[],list=foot===undefined?[]:places||range(n,i=>-l/2+l*(i+.5)/n)
  list.forEach((a,i)=>{
    const r=arch?arched(a,w,foot,head,w,8):square(a,w,foot,head);holes.push(r);reveal(m,at,r,0,deep,ink)
    if(pane==='glass'){if(arch)glass(m,at,a,w,foot,head,deep-.06);else m.quad(at(a-w,foot,deep-.06),at(a+w,foot,deep-.06),at(a+w,head,deep-.06),at(a-w,head,deep-.06),WINDOW);if(!arch){box(p,g,a-.06,a+.06,-deep,.1-deep,foot,head,BAR);const v=foot+(head-foot)*.62;box(p,g,a-w,a+w,-deep,.1-deep,v-.06,v+.06,BAR)}}
    else if(pane)m.quad(at(a-w,foot,deep),at(a+w,foot,deep),at(a+w,head,deep),at(a-w,head,deep),pane)
    if(frame&&!rough){for(const s of [-1,1])box(p,g,Math.min(a+s*w,a+s*(w+frame)),Math.max(a+s*w,a+s*(w+frame)),0,.13,foot,arch?head-w:head,ink);if(arch){const o=arched(a,w+frame,foot,head+frame,w+frame,8).slice(2),q=r.slice(2);for(let k=1;k<q.length;k++)p.quad(at(...q[k-1],-.13),at(...o[k-1],-.13),at(...o[k],-.13),at(...q[k],-.13),ink)}else box(p,g,a-w-frame,a+w+frame,0,.13,head,head+frame,ink)}
    if(sill)box(p,g,a-w-.35,a+w+.35,0,.28,foot-.3,foot,ink)
    if(key||rough&&arch)box(p,g,a-.24,a+.24,0,.3,head-.15,head+.75,ink)
    const h=Array.isArray(hoods)?hoods[i%hoods.length]:hoods;if(h)hood(m,g,a,w+.75,head+frame+.45,h,ink)
  })
  face(m,at,[[-l/2,y0],[l/2,y0],[l/2,y1],[-l/2,y1]],holes,ink,kind)
}
const WINDOW=[.23,.26,.28],BAR=[.62,.6,.55]
// Flat and round supports in front of a wall, with foot and head.
export const pilaster=(m,g,a,w,y0,y1,ink,out=.3)=>{const p=small(m);box(m,g,a-w,a+w,-.05,out,y0,y1-w*1.7,ink);box(p,g,a-w*1.22,a+w*1.22,-.05,out+w*.3,y1-w*1.7,y1,ink);box(p,g,a-w*1.15,a+w*1.15,-.05,out+.12,y0,y0+w*.7,ink)}
export const post=(m,g,a,b,r,y0,y1,ink,n=10)=>column(m,...at2(g,a,b),r,y0,y1,ink,n)
// A Doric column: no foot, a round cushion and a square slab.
export const doric=(m,g,a,b,r,y0,y1,ink,n=16)=>{const p=small(m),[x,z]=at2(g,a,b);drum(p,x,z,r,r*.8,y0,y1-r*.8,ink,n,FLUTES,n);drum(p,x,z,r*.8,r*1.25,y1-r*.8,y1-r*.4,ink,n);box(p,move(g,a,b),-r*1.3,r*1.3,-r*1.3,r*1.3,y1-r*.4,y1,ink)}
// A railing on the edge of a roof: a pierced wall between posts, with figures on every post.
export function railing(m,g,l,y,ink,{gap=5,tall=0,every=1,high=1.15}={}){
  const n=Math.max(1,Math.round(l/gap)),p=small(m),at=flat(g,0);box(m,g,-l/2,l/2,-.45,.05,y,y+.22,ink)
  m.quad(at(-l/2,y+.22,.05),at(l/2,y+.22,.05),at(l/2,y+high-.2,.05),at(-l/2,y+high-.2,.05),ink,ARCADE,Math.max(1,Math.round(l/.7)),1);m.quad(at(l/2,y,.42),at(-l/2,y,.42),at(-l/2,y+high-.2,.42),at(l/2,y+high-.2,.42),ink);box(m,g,-l/2,l/2,-.5,.12,y+high-.2,y+high,ink)
  for(let i=0;i<=n;i++){const a=Math.max(-l/2+.4,Math.min(l/2-.4,-l/2+l*i/n));box(p,g,a-.4,a+.4,-.55,.16,y,y+high+.12,ink);if(tall&&i%every===0)figure(m,g,a,-.2,y+high+.12,tall,ink)}
}
// The wall below the ground, for a slope.
export const root=(m,g,l,y,ink)=>m.quad(put(g,-l/2,0,y-skirt),put(g,l/2,0,y-skirt),put(g,l/2,0,y),put(g,-l/2,0,y),ink)
// Columns, beam and gable before a wall g: l wide and `deep` metres out.
export function porch(m,g,l,y0,y1,n,ink,{draw=post,r=.6,deep=3.4,beam=1.8,rise=l*.17,roof='lead',relief=true,sides=0,figures=0,back=0}={}){
  const list=typeof n==='number'?range(n,i=>-l/2+r*1.4+(l-r*2.8)*i/(n-1)):n
  for(const a of list)draw(m,g,a,deep-r*1.5,r,y0,y1,ink,12)
  for(let k=1;k<=sides;k++)for(const s of [-1,1])draw(m,g,s*(l/2-r*1.4),deep-r*1.5-k*(deep-r)/(sides+.4),r,y0,y1,ink,10)
  const ring=[[-l/2,-back],[-l/2,deep],[l/2,deep],[l/2,-back]];box(m,g,-l/2,l/2,-back,deep,y1,y1+beam,ink);mould(m,g,ring,y1,scaled(CORNICE,beam/2.2,beam/2.2),ink)
  if(rise)gabled(m,g,l,y1+beam,rise,deep,back,ink,{roof,relief})
  if(figures)for(const a of figures===1?[0]:[-l/2+.6,0,l/2-.6])figure(m,g,a,deep-.7,y1+beam+(rise?(a?0:rise)+.35:0),r*4.4,ink)
}
// A gable that looks along with the wall g, from `back` metres behind the wall to `deep` before it.
export function gabled(m,g,l,y,rise,deep,back,ink,{roof='lead',relief=true,over=.55}={}){
  const at=(a,b,v)=>put(g,a,b,v),h=l/2+over,t=Math.min(.75,rise*.2),x=deep+over,p=small(m)
  m.quad(at(h,x,y+t),at(h,-back,y+t),at(0,-back,y+rise+t),at(0,x,y+rise+t),roof);m.quad(at(-h,-back,y+t),at(-h,x,y+t),at(0,x,y+rise+t),at(0,-back,y+rise+t),roof)
  m.tri(at(-h+t,deep-.35,y),at(h-t,deep-.35,y),at(0,deep-.35,y+rise),ink);m.tri(at(h,-back,y),at(-h,-back,y),at(0,-back,y+rise+t),ink)
  for(const s of [-1,1]){const q=(...c)=>m.quad(...(s>0?c:c.reverse()),ink);q(at(s*h,x,y),at(s*h,x,y+t),at(0,x,y+rise+t),at(0,x,y+rise));q(at(0,deep-.35,y+rise),at(0,x,y+rise),at(s*h,x,y),at(s*h,deep-.35,y))}
  // Reliefs: figures that stand in the middle and lie at the ends.
  if(relief&&rise>1.6){const n=Math.max(3,Math.round(l/3.2)|1);for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*l*.72,v=(1-Math.abs(a)/(l/2))*rise*.8;statue(p,...at2(g,a,deep-.2),y,Math.max(.9,v),ink,{fine:false,turn:seen(g)})}}
}
// The same for each piece of a line of points; the wall looks to the right of the way.
export const around=(f,points,draw)=>pieces(f,points).forEach(({g,l},i)=>draw(g,l,i))
export const mirrored=half=>[...half.map(([a,b])=>[-a,b]).reverse(),...half]
// Turned bodies whose colours follow from below to above: [radius, height, colour].
export const spun=(m,x,z,y,rows,ink,n=16)=>{for(let i=1;i<rows.length;i++)if(rows[i][1]!==rows[i-1][1]||rows[i][0]!==rows[i-1][0])drum(m,x,z,rows[i-1][0],rows[i][0],y+rows[i-1][1],y+rows[i][1],rows[i][2]||ink,n)}
export const compass=(f,n,draw,from=0)=>{for(let i=0;i<n;i++){const t=from+i/n*tau;draw({...f,ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)},i)}}
// A dome from a list of points [radius, height], its light smooth, with ribs of the width t at the angles `turns`.
export function vault(m,x,z,y,rows,ink,n=32){
  const first=m.count;for(let i=1;i<rows.length;i++)drum(m,x,z,rows[i-1][0],rows[i][0],y+rows[i-1][1],y+rows[i][1],ink,n)
  for(let i=first;i<m.count;i++){const v=m.at[i*3+1]-y;let k=1;while(k<rows.length-1&&rows[k][1]<v-.001)k++;const slope=j=>{const a=rows[Math.max(0,j-1)],b=rows[Math.min(rows.length-1,j+1)],l=Math.hypot(a[0]-b[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,(a[0]-b[0])/l]};const near=Math.abs(rows[k][1]-v)<.01?k:k-1,[r,u]=slope(near),dx=m.at[i*3]-x,dz=m.at[i*3+2]-z,d=Math.hypot(dx,dz);if(d>.01){m.normal[i*4]=Math.round(dx/d*r*127);m.normal[i*4+1]=Math.round(u*127);m.normal[i*4+2]=Math.round(dz/d*r*127)}else{m.normal[i*4]=m.normal[i*4+2]=0;m.normal[i*4+1]=127}}
}
export function rib(m,f,y,rows,t,ink,out=.25){const q=(b,[r,v],o)=>put(f,r+o,b,y+v);for(let i=1;i<rows.length;i++){const p=rows[i-1],r=rows[i];m.quad(q(t,p,out),q(-t,p,out),q(-t,r,out),q(t,r,out),ink);m.quad(q(t,p,0),q(t,p,out),q(t,r,out),q(t,r,0),ink);m.quad(q(-t,p,out),q(-t,p,0),q(-t,r,0),q(-t,r,out),ink)}}
export const bulge=(r0,rise,n=8,top=0,power=1)=>range(n+1,i=>{const t=i/n*Math.PI/2;return [top+(r0-top)*Math.cos(t)**power,rise*Math.sin(t)]})
export {side}
// Whole fronts along a line of points: rows of windows from the ground up, with a moulding on top of each row. `bay` is the usual
// distance between two windows; pieces shorter than `least` stay without any. A row: {y0,y1,mould,high,...} and what storey() takes.
export function fronts(m,f,points,y,ink,rows,{bay=5,least=bay*.8,order,skip,foot=true}={}){
  around(f,points,(g,l,i)=>{
    if(skip?.(g,l,i))return
    const n=l<least?0:Math.max(1,Math.round(l/bay));if(foot)root(m,g,l,y+rows[0].y0,ink)
    for(const {y0,y1,foot:a,head:b,ink:own=ink,...r} of rows)storey(m,g,l,y+y0,y+y1,own,n&&a!==undefined?{...r,n,foot:y+a,head:y+b}:{rough:r.rough})
    if(order){const [y0,y1,w,out=.3,twin]=order;for(let k=0;k<=n;k++)for(const s of twin&&k&&k<n?[-1,1]:[0]){const a=Math.max(-l/2+w,Math.min(l/2-w,-l/2+l*k/Math.max(1,n)+s*w*1.35));if(l>w*3)pilaster(m,g,a,w,y+y0,y+y1,ink,out)}}
  })
  for(const r of rows)if(r.mould)mould(m,f,points,y+r.y1-(r.sink||0),scaled(r.mould,r.high||1,r.out||r.high||1),r.ink2||ink)
}
export const rails=(m,f,points,y,ink,o={})=>around(f,points,(g,l)=>{if(l>2.2)railing(m,g,l,y,ink,o)})
// Rectangle as a closed line, its walls looking outwards.
export const block=(a0,a1,b0,b1)=>[[a0,b1],[a1,b1],[a1,b0],[a0,b0],[a0,b1]]
export const cover=(m,f,points,y,ink='lead')=>lid(m,{ring:points.slice(0,-1).map(([a,b])=>at2(f,a,b))},y,ink)
// Wide stairs before a wall, with cheeks.
export const stairs=(m,g,l,y,h,deep,n,ink,cheeks=0)=>{for(let i=0;i<n;i++)box(m,g,-l/2,l/2,0,deep*(n-i)/n,i?y+h*i/n:y-1,y+h*(i+1)/n,ink);if(cheeks)for(const s of [-1,1])box(m,g,s*(l/2+cheeks/2)-cheeks/2,s*(l/2+cheeks/2)+cheeks/2,0,deep,y-1,y+h,ink)}
// The walls of a frame f that look to its four sides, at the point (a,b).
const flipped=f=>({...f,ux:-f.ux,uz:-f.uz})
export const south=(f,b,a=0)=>move(f,a,b),north=(f,b,a=0)=>move(flipped(f),-a,-b),east=look,west=(f,a,b=0)=>look(flipped(f),-a,-b)
// The way round a rectangle with a gap of the half width s in the middle of the sides named in `open` (0: b+, 1: a+, 2: b-, 3: a-).
export const gapped=(a0,a1,b0,b1,s,open)=>{const p=block(a0,a1,b0,b1),out=[];for(let i=0;i<4;i++){const [u,v]=[p[i],p[i+1]];if(!open.includes(i)){out.push([u,v]);continue}const l=Math.hypot(v[0]-u[0],v[1]-u[1]),at=t=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t];out.push([u,at(.5-s/l)],[at(.5+s/l),v])}return out}
// A horse led by a youth.
export const tamer=(m,g,a,b,y,h,ink='bronze',lift=1)=>{const p=move(g,a,b);horse(m,{...p,ux:g.ux,uz:g.uz},y,h,ink,lift);statue(m,...at2(p,h*.45,h*.2),y,h*.75,ink,{fine:false,turn:seen(g)})}
// Three figures close together, with shields and arms.
export const trophy=(m,g,a,b,y,h,ink)=>{box(m.posts||m,g,a-h*.45,a+h*.45,b-.7,b+.7,y,y+h*.22,ink);figure(m,g,a,b,y+h*.22,h*.85,ink);for(const s of [-1,1])figure(m,g,a+s*h*.36,b+.1,y+h*.15,h*.55,ink)}
