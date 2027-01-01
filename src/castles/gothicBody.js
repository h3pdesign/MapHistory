import * as W from './churchFronts.js'
import {PORTAL,ROSE} from '../cityModel.js'

// The body of a great Gothic church: bays with aisles, piers and half arches, an apse with its ring of chapels, doorways in steps, roses. The
// frame looks to growing b, the west front; a runs across. Chartres and Reims are drawn with it; each draws its own front and transept.
const {put}=W
export const plain=(m,g,a0,a1,y0,y1,ink)=>{if(y1>y0)m.quad(put(g,a0,0,y0),put(g,a1,0,y0),put(g,a1,0,y1),put(g,a0,0,y1),ink)}
/** A frame at the angle deg (0 to growing a, 90 to growing b) around the point (a,b), whose first direction looks outwards. */
export const radial=(f,a,b,deg)=>{const t=deg*Math.PI/180;return {...W.move(f,a,b),ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)}}
/** The line of a wall along b at the distance a, so that it looks outwards on the side s. */
export const along=(s,a,b0,b1)=>s<0?[[-a,b0],[-a,b1]]:[[a,b1],[a,b0]]
/** The same for a wall across, on the side e of b, from a0 to a1 away from the middle, on the side s of the church. */
export const across=(s,e,b,a0,a1)=>s*e>0?[[s*(s>0?a0:a1),b],[s*(s>0?a1:a0),b]].sort((p,q)=>e*(p[0]-q[0])):[[s*a0,b],[s*a1,b]].sort((p,q)=>e*(p[0]-q[0]))
/** A pointed line from the left foot to the right one: half its width, foot and tip. */
export const pointed=(r,y0,y1,n=7)=>{const h=Math.min(r*1.75,(y1-y0)*.8),s=y1-h,L=[[-r,y0]];for(let i=0;i<=n;i++){const t=i/n*Math.PI/3;L.push([-r+2*r*(1-Math.cos(t)),s+h*Math.sin(t)/.866])}return [...L,...L.slice(0,-1).reverse().map(([a,y])=>[-a,y])]}
/** A rose window in the middle of a wall from a0 to a1: the wheel, the wall around it and a thick ring. */
export function rose(m,g,a,y,r,ink,trim){
  const R=r*1.06,edge=i=>{const c=Math.cos(i/32*W.tau),d=Math.sin(i/32*W.tau),k=R/Math.max(Math.abs(c),Math.abs(d));return [[c*R*.985,d*R*.985],[c*k,d*k]]};for(let i=0;i<32;i++){const [u,U]=edge(i),[v,V]=edge(i+1),q=c=>put(g,a+c[0],0,y+c[1]);m.quad(q(u),q(U),q(V),q(v),ink)}m.quad(put(g,a-R,0,y-R),put(g,a+R,0,y-R),put(g,a+R,0,y+R),put(g,a-R,0,y+R),ink,ROSE,1,1);const p=m.posts||m,n=28,at=(i,q,o)=>put(g,a+q*Math.cos(i/n*W.tau),o,y+q*Math.sin(i/n*W.tau));for(let i=0;i<n;i++){p.quad(at(i,R,.4),at(i,R*1.07,.4),at(i+1,R*1.07,.4),at(i+1,R,.4),trim);p.quad(at(i,R*1.07,.4),at(i,R*1.07,0),at(i+1,R*1.07,0),at(i+1,R*1.07,.4),trim);p.quad(at(i+1,R,.4),at(i+1,R,0),at(i,R,0),at(i,R,.4),trim)}
}
/** A wall with one rose. */
export function roseWall(m,g,a0,a1,y0,y1,a,y,r,ink,trim){const R=r*1.06;plain(m,g,a0,a-R,y0,y1,ink);plain(m,g,a+R,a1,y0,y1,ink);plain(m,g,a-R,a+R,y0,y-R,ink);plain(m,g,a-R,a+R,y+R,y1,ink);rose(m,g,a,y,r,ink,trim)}
/** A doorway that narrows in n steps towards the wall g: half the door, its height, the height of the arch; side: half the block; top(x): its
 *  upper edge. Small figures stand on the steps, two rows of them before the field above the door. */
export function portal(m,g,a,{w,door=5,arch,depth=2.4,n=4,side,top,ink,trim=ink,wood=[.30,.17,.12],figures=2.3,gable=false,step=.45,roof=trim}){
  const q=(x,o,y)=>put(g,a+x,o,y),L=i=>pointed(w+step*i,0,arch+step*i*.9),o=i=>.06+depth*i/n
  for(let i=0;i<n;i++){const u=L(i),v=L(i+1);for(let j=1;j<u.length;j++){m.quad(q(u[j-1][0],o(i),u[j-1][1]),q(v[j-1][0],o(i),v[j-1][1]),q(v[j][0],o(i),v[j][1]),q(u[j][0],o(i),u[j][1]),i%2?ink:trim);m.quad(q(v[j-1][0],o(i),v[j-1][1]),q(v[j-1][0],o(i+1),v[j-1][1]),q(v[j][0],o(i+1),v[j][1]),q(v[j][0],o(i),v[j][1]),ink)}
    if(figures)for(const s of [-1,1])W.figure(m,g,a+s*(w+step*(i+.45)),o(i)+depth/n*.3,1.5,figures,trim)}
  const e=L(n),d=o(n);for(let j=1;j<e.length;j++){const [x0,y0]=e[j-1],[x1,y1]=e[j];if(x1-x0>.001)m.quad(q(x0,d,y0),q(x1,d,y1),q(x1,d,top(x1)),q(x0,d,top(x0)),ink)}
  const r=w+step*n;for(const s of [-1,1]){const c=[q(s*r,d,0),q(s*side,d,0),q(s*side,d,top(side)),q(s*r,d,top(r))];m.quad(...(s>0?c:c.reverse()),ink);const z=[q(s*side,d,0),q(s*side,0,0),q(s*side,0,top(side)),q(s*side,d,top(side))];m.quad(...(s>0?z:z.reverse()),ink)}
  for(const s of [-1,1]){const z=[q(0,d+.15,top(0)),q(s*(side+.1),d+.15,top(side)),q(s*(side+.1),-.1,top(side)),q(0,-.1,top(0))];W.slope(m,z,roof,0);if(gable){W.buds(m,q(s*side,d,top(side)),q(0,d,top(0)),Math.round(Math.hypot(side,top(0)-top(side))/1.1),.17,trim);W.limb(m,q(s*side,d+.1,top(side)),q(0,d+.1,top(0)),.18,.18,trim,4)}}
  // The doors with the post between them and the field of carvings above.
  const c=L(0);for(let j=1;j<c.length;j++)m.tri(q(0,.05,door),q(c[j-1][0],.05,Math.max(door,c[j-1][1])),q(c[j][0],.05,Math.max(door,c[j][1])),trim);m.quad(q(-w,.04,0),q(w,.04,0),q(w,.04,door),q(-w,.04,door),wood);W.box(m,g,a-.28,a+.28,.02,.5,0,door,trim);W.box(m,g,a-w,a+w,.02,.3,door-.35,door,trim)
  if(figures){W.figure(m,g,a,.6,1.2,figures*1.05,trim);const k=Math.max(2,Math.round(w*1.5));for(let i=0;i<k;i++)W.figure(m,g,a-w+2*w*(i+.5)/k,.16,door+.05,Math.min(1.5,w*.55),trim);W.figure(m,g,a,.16,door+w*.62,Math.min(2,w*.75),trim)}
}
/** One side of bays. o: see body. */
function bays(m,f,o,{b0,b1,n,A=o.A,s,low=o.low,skip=[]}){
  const {ink,pale,roof,h,high}=o,P=(a,b,y)=>put(f,a,b,y),step=(b1-b0)/n
  W.around(f,along(s,A,b0,b1),(g,l)=>{W.root(m,g,l,0,ink);plain(m,g,-l/2,l/2,0,low[0],ink);W.lancets(m,g,-l/2,l/2,low[0],low[1],n,ink);plain(m,g,-l/2,l/2,low[1],low[2],ink);W.mould(m,g,[[-l/2,0],[l/2,0]],low[0]-.5,W.scaled(W.STRING,.4),pale);W.mould(m,g,[[-l/2,0],[l/2,0]],low[2]-1.3,W.scaled(W.CORNICE,.55),pale);W.railing(m,g,l,low[2],pale,{gap:step,high:1.3});if(low[3])for(let i=0;i<n;i++)ring(m,g,-l/2+l*(i+.5)/n,low[3],low[4],pale)})
  W.slope(m,[P(s*(A-.3),b0,low[2]),P(s*(A-.3),b1,low[2]),P(s*h,b1,high[0]),P(s*h,b0,high[0])],o.aisle||roof,0)
  W.around(f,along(s,h,b0,b1),(g,l)=>{plain(m,g,-l/2,l/2,low[2]-1,high[1],ink);W.lancets(m,g,-l/2,l/2,high[1],high[2],n,ink);plain(m,g,-l/2,l/2,high[2],high[3],ink);W.mould(m,g,[[-l/2,0],[l/2,0]],high[3]-1.2,W.scaled(W.CORNICE,.6),pale);o.crown?o.crown(m,g,l,high[3],n):W.railing(m,g,l,high[3],pale,{gap:step,high:1.3})
    if(o.double)for(let i=0;i<n;i++){const a=-l/2+l*(i+.5)/n;ring(m,g,a,high[2]+o.double*.9,o.double,pale)}})
  for(let i=0;i<=n;i++){if(skip.includes(i))continue;const b=b0+step*i;pier(m,f,o,s>0?0:180,s*h,b,A-h,low)}
}
const ring=(m,g,a,y,r,ink)=>W.oculus(m,W.move(g,0,0),a,y,r,r,ink,[.15,.16,.18],r*.2)
/** A pier outside the wall with its half arches: deg looks outwards from the high wall at (a,b), reach: how far off the low wall stands. */
export function pier(m,f,o,deg,a,b,reach,low=o.low,{out=o.pier.out,wide=o.pier.w,slim=false}={}){
  const r=radial(f,a,b,deg),g=W.look(r,reach),{ink,pale}=o,p=o.pier;W.support(m,g,0,wide,p.steps.map(([y,d])=>[y,d*out]),-5,ink);const y=p.steps.at(-1)[0],d=p.steps.at(-1)[1]*out
  W.box(m,g,-wide/2,wide/2,p.inner??-1.4,d,Math.min(y,low[2]-2),p.top,ink);W.mould(m,g,[[-wide/2,d],[wide/2,d]],p.top-.6,W.scaled(W.STRING,.5),pale)
  if(p.tip){W.pinnacle(m,g,0,(d+(p.inner??-1.4))/2,wide*.46,p.top,p.shoulder,p.tip,pale)}else{const c=(d+(p.inner??-1.4))/2,hw=(d-(p.inner??-1.4))/2;for(const s of [-1,1])W.slope(m,[put(g,s*wide*.6,c-hw-.1,p.top),put(g,s*wide*.6,c+hw+.15,p.top),put(g,0,c+hw+.15,p.top+1.3),put(g,0,c-hw-.1,p.top+1.3)],pale,0);m.tri(put(g,-wide/2,d,p.top),put(g,wide/2,d,p.top),put(g,0,d,p.top+1.2),ink)}
  if(p.figure)W.figure(m,g,0,d+.35,p.figure,2.3,pale)
  for(const [y0,y1,t=.9] of o.arches)W.flyer(m,r,[0,0,y0],[reach+(p.inner??-1.4),0,y1],wide*.55,ink,t);if(o.spokes){const [hi,lo]=o.arches,k=4;for(let i=1;i<k;i++){const t=i/k;W.limb(m,put(r,reach*t,0,lo[0]+(lo[1]-lo[0])*t),put(r,reach*t,0,hi[0]+(hi[1]-hi[0])*t-1),.16,.16,pale,6)}}
  W.box(m,W.look(r,0),-wide*.28,wide*.28,0,.5,low[2],o.high[3]-1,ink)
}
/** The round end: I the high wall, N the low one around it, chapels [angle, distance, radius, height, height of the roof, sides]. */
function apse(m,f,o){
  const {ink,pale,roof,h,high}=o,{b,R,n,low=o.low,chapels=[],ends=[0,-180]}=o.apse,P=(a,c,y)=>put(f,a,c,y),I=W.arc(0,b,h,0,-180,n),N=W.arc(0,b,R,...ends,n),hit=d=>chapels.some(c=>Math.abs(c[0]-d)<c[2]/c[1]*48)
  W.around(f,N,(g,l,i)=>{const d=-180*(i+.5)/n;W.root(m,g,l,0,ink);plain(m,g,-l/2,l/2,0,low[0],ink);hit(d)?plain(m,g,-l/2,l/2,low[0],low[1],ink):W.lancets(m,g,-l/2,l/2,low[0],low[1],1,ink);plain(m,g,-l/2,l/2,low[1],low[2],ink);W.mould(m,g,[[-l/2,0],[l/2,0]],low[2]-1.3,W.scaled(W.CORNICE,.55),pale);W.railing(m,g,l,low[2],pale,{gap:3,high:1.3});if(low[3]&&!hit(d))ring(m,g,0,low[3],low[4],pale)})
  for(let i=1;i<=n;i++){W.slope(m,[P(...N[i-1],low[2]),P(...N[i],low[2]),P(...I[i],high[0]),P(...I[i-1],high[0])],o.aisle||roof,0);W.slope(m,[P(I[i-1][0]*1.05,b+(I[i-1][1]-b)*1.05,high[3]),P(I[i][0]*1.05,b+(I[i][1]-b)*1.05,high[3]),P(0,b,o.ridge)],roof,o.kind??0)}
  W.around(f,I,(g,l)=>{plain(m,g,-l/2,l/2,low[2]-1,high[1],ink);W.lancets(m,g,-l/2,l/2,high[1],high[2],1,ink);plain(m,g,-l/2,l/2,high[2],high[3],ink);W.mould(m,g,[[-l/2,0],[l/2,0]],high[3]-1.2,W.scaled(W.CORNICE,.6),pale);o.crown?o.crown(m,g,l,high[3],1):W.railing(m,g,l,high[3],pale,{gap:3,high:1.3})})
  for(const d of o.apse.piers||W.range(n-1,i=>-180*(i+1)/n)){pier(m,f,o,d,h*Math.cos(d*Math.PI/180),b+h*Math.sin(d*Math.PI/180),(o.apse.pier??R)-h,low)}
  for(const [d,far,r,y,up,k=5,win=[low[0],y-2.4]] of chapels){const t=d*Math.PI/180,ca=far*Math.cos(t),cb=b+far*Math.sin(t),L=W.arc(ca,cb,r,d+112,d-112,k);W.around(f,L,(g,l)=>{W.root(m,g,l,0,ink);plain(m,g,-l/2,l/2,0,win[0],ink);W.lancets(m,g,-l/2,l/2,win[0],win[1],1,ink);plain(m,g,-l/2,l/2,win[1],y,ink);W.mould(m,g,[[-l/2,0],[l/2,0]],y-1.2,W.scaled(W.CORNICE,.5),pale);if(o.apse.crown)o.apse.crown(m,g,l,y)})
    L.forEach(([a,c],i)=>{if(i&&i<k){const g=W.look(radial(f,a,c,d+112-224*i/k),0);W.support(m,g,0,.9,[[y*.45,1.1],[y-1.5,.8]],-5,ink)}if(i)W.slope(m,[P(...L[i-1],y),P(a,c,y),P(ca,cb,y+up)],o.aisle||roof,0)});W.slope(m,[P(...L[0],y),P(...L.at(-1),y),P(ca,cb,y+up)],o.aisle||roof,0)}
}
/** o: ink, pale, roof, aisle: colours; h, A: half the high nave and half the church; low: [sill, tip, eaves, height and radius of round windows of a gallery] of the aisle; high: [where the roof
 *  of the aisle ends, sill, tip, eaves]; ridge; arches: [height at the wall, at the pier, thickness]; pier: {out, w, steps: [[height, part of out]…], top, shoulder, tip};
 *  runs: [{b0,b1,n,A,skip}] of both sides; apse: {b,R,n,chapels}; roofs: [[b0,b1]…]. */
export function body(m,f,o){for(const r of o.runs)for(const s of r.sides||[-1,1])bays(m,f,o,{...r,s});if(o.apse)apse(m,f,o);for(const [b0,b1] of o.roofs)W.ridged(m,f,o.h,b0,b1,o.high[3],o.ridge,o.roof,{kind:o.kind??0,wall:o.ink,over:.3})}
/** A wall with pointed doors that are only painted in steps, for small ones. */
export const doorway=(m,g,a,w,h,ink)=>m.quad(put(g,a-w*1.1,.03,0),put(g,a+w*1.1,.03,0),put(g,a+w*1.1,.03,h),put(g,a-w*1.1,.03,h),ink,PORTAL,1,1)
