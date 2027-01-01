import {box,column,drum,limb,lid,put,GOTHIC,TILES} from '../cityModel.js'
import {arc,at2,ball,dormer,four,mould,move,range,tau} from '../stonework.js'
import {CORNICE,STRING,around,bulge,compass,figure,look,pilaster,porch,railing,rib,root,scaled,spun,storey,vault} from '../berlinFronts.js'

// Parts of domed churches, in the language of the cities in 3D (src/berlinFronts.js); fromCity.js turns them into finer stone.
// f: the church looks to growing b (the second direction), a runs across it.
export * from '../berlinFronts.js'
export {arc,at2,four,move,mould,range,tau} from '../stonework.js'
export {box,column,drum,limb,put} from '../cityModel.js'
/** An oval as a line of walls that look outwards: ra half across, rb half along. */
export const ovalLine=(ra,rb,n=24,a=0,b=0)=>range(n+1,i=>{const t=i/n*tau+Math.PI;return [a+ra*Math.sin(t),b+rb*Math.cos(t)]})
/** A roof or a body over an oval: [[ra, rb, height, colour]…]. */
export function ovalRows(m,f,rows,y,ink,n=40){
  const p=([ra,rb,h],i)=>{const t=i/n*tau;return put(f,ra*Math.sin(t),rb*Math.cos(t),y+h)}
  for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++){const q=[p(rows[i-1],k),p(rows[i-1],k+1),p(rows[i],k+1),p(rows[i],k)];m.quad(...q,rows[i][3]||ink)}
}
/** Ribs of sheet metal on such a roof. */
export function ovalRibs(m,f,rows,y,ink,n,w=.28,out=.22){
  const p=([ra,rb,h],t,s)=>put(f,(ra+out)*Math.sin(t)+s*Math.cos(t),(rb+out)*Math.cos(t)-s*Math.sin(t),y+h+.08)
  for(let k=0;k<n;k++){const t=(k+.5)/n*tau;for(let i=1;i<rows.length;i++)(m.posts||m).quad(p(rows[i-1],t,-w),p(rows[i-1],t,w),p(rows[i],t,w),p(rows[i],t,-w),ink)}
}
/** The cross or a star on a ball that ends at the height top. */
export function cross(m,f,y,h,ink='gilt'){const t=h*.05,{x,z}=f;spun(m,x,z,y,[[.02,0],[h*.13,h*.06],[h*.16,h*.14],[h*.12,h*.23],[.02,h*.28]],ink,10);box(m,f,-t,t,-t,t,y+h*.2,y+h,ink);box(m,f,-h*.2,h*.2,-t,t,y+h*.68,y+h*.68+t*2,ink)}
/** An open lantern of arches between pilasters, under a cap of metal. Its cap ends at y+h. */
export function lantern(m,f,y,r,h,ink,cap='copper',{n=8,scrolls=true}={}){
  const {x,z}=f,w=r*Math.sin(Math.PI/n);spun(m,x,z,y,[[r*1.3,-.6],[r*1.3,.2],[r*1.05,.4],[r*1.05,h*.1]],ink,n*2);spun(m,x,z,y,[[r*.66,h*.08],[r*.66,h*.58]],[.2,.19,.17],n)
  compass(f,n,g=>{const q=look(g,r*.96);storey(m,q,w*2.02,y+h*.1,y+h*.58,ink,{w:w*.46,foot:y+h*.14,head:y+h*.5,arch:true,sill:false,frame:.1,deep:.35,pane:null})})
  compass(f,n,g=>{const q=look(g,r);pilaster(m,q,0,r*.1,y+h*.1,y+h*.58,ink,r*.16);if(scrolls)for(const [o,v,s] of [[.5,.1,.2],[.3,.24,.15]])box(m.posts||m,q,-r*.08,r*.08,0,r*o,y+h*v,y+h*(v+s),ink)},Math.PI/n)
  spun(m,x,z,y,[[r,h*.58],[r*1.12,h*.6],[r*1.32,h*.64],[r*1.32,h*.67],[r*1.02,h*.68]],ink,n*2)
  vault(m,x,z,y+h*.67,[[r*1.25,0],[r*1.2,h*.06],[r*1.02,h*.13],[r*.72,h*.18],[r*.42,h*.205],[r*.28,h*.24],[r*.24,h*.29],[.05,h*.33]],cap,n*2)
}
/** A column like Trajan's: a band of figures winds around it. */
export function spiral(m,x,z,r,y0,y1,turns,ink,dark){
  const p=m.posts||m,n=26,steps=turns*n,at=(i,o,d=0)=>{const t=i/n*tau,R=r*(1-.1*i/steps)+o;return [x+R*Math.cos(t),y0+(y1-y0)*(i/steps)+d,z-R*Math.sin(t)]},high=(y1-y0)/turns
  drum(m,x,z,r*.98,r*.9,y0,y1,dark,20)
  for(let i=0;i<steps;i++){
    m.quad(at(i,.14,-.14),at(i+1,.14,-.14),at(i+1,.14,.16),at(i,.14,.16),ink);m.quad(at(i,.14,.16),at(i+1,.14,.16),at(i+1,-.1,.2),at(i,-.1,.2),ink);m.quad(at(i,-.1,-.2),at(i+1,-.1,-.2),at(i+1,.14,-.14),at(i,.14,-.14),ink)
    if(i>=steps-n)continue
    // People, houses and trees of the story, in no real order.
    const k=(i*7+(i/n|0)*3)%11,h=high*(.5+.3*((i*5)%7)/7),a=at(i+.5,-.04,.18),b=at(i+.5,.1,.18+h)
    if(k<8){limb(p,a,b,r*.1,r*.07,ink,5);const c=at(i+.5,.1,.2+h+r*.09);drum(p,c[0],c[2],r*.07,r*.06,c[1]-r*.07,c[1]+r*.08,ink,5);if(k<3)limb(p,at(i+.5,.1,h*.8),at(i+1.2,.14,h*(.6+k*.15)),r*.04,r*.03,ink,4)}
    else if(k<10){const u=at(i+.1,.12,.18),v=at(i+1,.12,.18);m.quad(u,v,[v[0],v[1]+h*.8,v[2]],[u[0],u[1]+h*.8,u[2]],ink)}
  }
}
/** An eagle with raised wings on a corner. */
export function eagle(m,f,y,h,ink='gilt'){const p=m.posts||m,q=(a,b,v)=>put(f,a*h,b*h,y+v*h);limb(p,q(0,0,0),q(0,.05,.6),h*.16,h*.2,ink,7);limb(p,q(0,.05,.6),q(0,.2,.92),h*.14,h*.08,ink,6);limb(p,q(0,.2,.92),q(0,.38,.85),h*.06,h*.01,ink,5)
  for(const s of [-1,1]){const w=[q(s*.1,-.05,.62),q(s*.62,-.1,1.05),q(s*.7,-.14,.5),q(s*.2,-.08,.12)];m.quad(...w,ink);m.quad(...w.reverse(),ink)}}
/** An oval or round window in a stone frame that stands up on a dome: g looks outwards at its front. */
export const lucarne=(m,g,y,w,h,ink,hood='copper',back=-3)=>dormer(m,g,.2,back,{w,open:w*.62,y0:y,spring:y+h*.55,top:y+h,out:w*.18},ink,hood)
/** Walls along a line: a foot, storeys and pilasters. rows: [{y0,y1,…storey}], ends: pilasters at both ends, between: and between the bays. */
export function walls(m,f,points,y,ink,rows,{bay=6,least=3,order=[],w=.5,between=false,trim=ink}={}){
  around(f,points,(g,l)=>{
    const n=l<least?0:Math.max(1,Math.round(l/bay));if(y<1)root(m,g,l,y,ink)
    for(const {y0,y1,...r} of rows){const {foot,head,...o}=r;storey(m,g,l,y+y0,y+y1,ink,n&&foot!==undefined?{...o,n,foot:y+foot,head:y+head}:{kind:o.kind})}
    for(const [q0,q1] of order)if(l>w*2.4){const at=l<w*6?[0]:[-l/2+w*1.15,l/2-w*1.15];if(between&&n>1)for(let i=1;i<n;i++)at.push(-l/2+l*i/n);for(const a of at)pilaster(m,g,a,w,y+q0,y+q1,trim,w*.5)}
  })
}
/** Scrolls that lead from a wide storey to a narrow one: g the front, from a to a+s*w. */
export function scroll(m,g,a,s,w,y,h,ink,d=.8){
  const p=m.posts||m,n=9,pts=range(n+1,i=>{const t=i/n;return [a+s*w*(1-Math.sin(t*Math.PI/2)),y+h*(1-Math.cos(t*Math.PI/2))]})
  for(let i=0;i<n;i++){const [u,v]=[pts[i],pts[i+1]],q=(c,b)=>put(g,c[0],b,c[1]),foot=c=>put(g,a,0,c[1]),quad=(...c)=>m.quad(...(s>0?c:c.reverse()),ink)
    quad(put(g,a,0,u[1]),q(u,0),q(v,0),foot(v));quad(q(u,0),q(u,-d),q(v,-d),q(v,0));quad(q(u,-d),put(g,a,-d,u[1]),put(g,a,-d,v[1]),q(v,-d))}
  for(const [c,r] of [[pts[0],h*.16],[pts[n],h*.1]]){const e=[c[0]-s*r*.2*(c===pts[0]?1:-4),c[1]+(c===pts[0]?r:-r)];for(const k of [1,.6]){const ring=range(13,i=>[e[0]+r*k*Math.cos(i/12*tau),e[1]+r*k*Math.sin(i/12*tau)]),o=k<1?.24:.14;for(let i=0;i<12;i++){p.tri(put(g,...[e[0]],o,e[1]),put(g,ring[i][0],o,ring[i][1]),put(g,ring[i+1][0],o,ring[i+1][1]),ink);p.quad(put(g,ring[i][0],0,ring[i][1]),put(g,ring[i+1][0],0,ring[i+1][1]),put(g,ring[i+1][0],o,ring[i+1][1]),put(g,ring[i][0],o,ring[i][1]),ink)}}}
}
export const urnOn=(m,g,a,b,y,h,ink)=>ball(m.posts||m,g,a,b,y,h,ink)
export const cover=(m,f,points,y,ink)=>lid(m,{ring:points.slice(0,-1).map(([a,b])=>at2(f,a,b))},y,ink)
/** A round or oval window in a moulded ring before a wall. */
export function oculus(m,g,a,y,w,h,ink,pane=[.2,.24,.27],frame=.28){
  const p=m.posts||m,n=20,at=(i,k,o)=>{const t=i/n*tau;return put(g,a+(w+k)*Math.cos(t),o,y+(h+k)*Math.sin(t))}
  for(let i=0;i<n;i++){m.tri(put(g,a,.05,y),at(i,0,.05),at(i+1,0,.05),pane);p.quad(at(i,0,.18),at(i,frame,.18),at(i+1,frame,.18),at(i+1,0,.18),ink);p.quad(at(i,frame,.18),at(i,frame,0),at(i+1,frame,0),at(i+1,frame,.18),ink);p.quad(at(i+1,0,.18),at(i+1,0,.05),at(i,0,.05),at(i,0,.18),ink)}
  for(const k of [0,1])box(p,g,k?a-.04:a-w,k?a+.04:a+w,.05,.12,k?y-h:y-.04,k?y+h:y+.04,ink)
}
/** A flat gable of any outline with a thick edge. */
export function gableWall(m,g,line,ink,deep=.9,rim=.35,trim=ink){
  for(let i=1;i<line.length-1;i++){m.tri(put(g,line[0][0],0,line[0][1]),put(g,line[i][0],0,line[i][1]),put(g,line[i+1][0],0,line[i+1][1]),ink);m.tri(put(g,line[0][0],-deep,line[0][1]),put(g,line[i+1][0],-deep,line[i+1][1]),put(g,line[i][0],-deep,line[i][1]),ink)}
  for(let i=1;i<line.length;i++){const u=line[i],v=line[(i+1)%line.length],q=(c,o,d=0)=>put(g,c[0],o,c[1]+d);m.quad(q(u,rim),q(v,rim),q(v,-deep),q(u,-deep),trim);if(rim){m.quad(q(u,rim,-rim*1.1),q(v,rim,-rim*1.1),q(v,rim),q(u,rim),trim);m.quad(q(u,0,-rim*1.1),q(v,0,-rim*1.1),q(v,rim,-rim*1.1),q(u,rim,-rim*1.1),trim)}}
}
/** A clock with golden hands. */
export function clock(m,g,a,y,r,face=[.9,.88,.8],ink='gilt'){
  const p=m.posts||m,n=24,at=(t,k,o)=>put(g,a+r*k*Math.sin(t),o,y+r*k*Math.cos(t));for(let i=0;i<n;i++){const u=i/n*tau,v=(i+1)/n*tau;m.tri(put(g,a,.1,y),at(v,1,.1),at(u,1,.1),face);p.quad(at(u,1.1,.16),at(u,.95,.16),at(v,.95,.16),at(v,1.1,.16),ink);if(i%2===0)p.quad(at(u-.05,.9,.13),at(u-.05,.72,.13),at(u+.05,.72,.13),at(u+.05,.9,.13),ink)}
  for(const [t,l,w] of [[5.3,.55,.1],[1.05,.85,.06]])p.quad(at(t-1.57,w,.15),at(t,l,.15),at(t+1.57,w,.15),at(t+3.14,.12,.15),ink)
}
/** One storey with openings of several kinds side by side: [{a,…what storey() takes, figure: its height}], from left to right. */
export function mixed(m,g,l,y0,y1,ink,list){
  list=[...list].sort((p,q)=>p.a-q.a);const cut=[-l/2,...list.slice(1).map((p,i)=>{const q=list[i],u=q.a+(q.w||0),v=p.a-(p.w||0);return (u+v)/2}),l/2]
  list.forEach(({a,figure:high,tint,...o},i)=>{const c=(cut[i]+cut[i+1])/2;if(high)o={w:high*.33,head:o.foot+high*1.28,arch:true,deep:.9,pane:[.5,.3,.25],...o}
    storey(m,move(g,c,0),cut[i+1]-cut[i],y0,y1,ink,{...o,at:[a-c]});if(high)figure(m,g,a,-(o.deep||.9)*.35,o.foot+.02,high,tint||ink)})
}
/** A roof through three or four points that always looks up, covered with tiles or slates. */
export function slope(m,pts,ink,kind=TILES){
  const [a,b,c]=pts,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),q=up<0?[...pts].reverse():pts;if(q.length===3)m.quad(q[0],q[1],q[2],q[2],ink,kind,6,6);else m.quad(...q,ink,kind,Math.hypot(...[0,1,2].map(i=>q[1][i]-q[0][i]))/2,6)
}
/** A gable roof along b: half its width, from b0 to b1, eaves and ridge, with plain gables where ends says so. */
export function ridged(m,f,a,b0,b1,y0,y1,ink,{kind=TILES,wall,over=.6,a0=0}={}){
  const p=(x,b,y)=>put(f,a0+x,b,y),low=y0-over*(y1-y0)/a;for(const s of [-1,1])slope(m,[p(s*(a+over),b0,low),p(s*(a+over),b1,low),p(0,b1,y1),p(0,b0,y1)],ink,kind)
  if(wall){m.tri(p(a,b0,y0),p(-a,b0,y0),p(0,b0,y1),wall);m.tri(p(-a,b1,y0),p(a,b1,y0),p(0,b1,y1),wall)}
  box(m.posts||m,{...move(f,a0,0)},-.18,.18,b0,b1,y1-.1,y1+.2,ink)
}
/** A wall of pointed windows with tracery: n bays between two heights, from a0 to a1 on a wall g. */
export const lancets=(m,g,a0,a1,y0,y1,n,ink,slats=false)=>m.quad(put(g,a0,0,y0),put(g,a1,0,y0),put(g,a1,0,y1),put(g,a0,0,y1),ink,slats?GOTHIC:GOTHIC+.5,n,1)
/** Small buds of stone along an edge between two points in space. */
export function buds(m,a,b,n,s,ink){const p=m.posts||m;for(let i=0;i<n;i++){const t=(i+.5)/n,c=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t);drum(p,c[0],c[2],s,0,c[1]-s*.2,c[1]+s*1.1,ink,4)}}
/** A pinnacle: a square shaft with little gables and a pointed top with buds and a flower. */
export function pinnacle(m,f,a,b,w,y0,y1,tip,ink,fine=true){
  const c=move(f,a,b);box(m,c,-w,w,-w,w,y0,y1,ink);if(fine)for(const q of four(c)){const g=look(q,w);m.tri(put(g,-w*1.1,.06,y1-w*.5),put(g,w*1.1,.06,y1-w*.5),put(g,0,.06,y1+w*1.9),ink);m.tri(put(g,w*1.1,.06,y1-w*.5),put(g,-w*1.1,.06,y1-w*.5),put(g,0,-w*.8,y1+w*1.9),ink)}
  const e=[[-1,1],[1,1],[1,-1],[-1,-1]],at=(k,r,y)=>put(c,e[k][0]*r,e[k][1]*r,y);for(let k=0;k<4;k++){m.quad(at(k,w*.9,y1),at((k+1)%4,w*.9,y1),at((k+1)%4,.03,tip),at(k,.03,tip),ink);if(fine)buds(m,at(k,w*.9,y1+w),at(k,.05,tip),Math.max(2,Math.round((tip-y1)/(w*1.5))),w*.24,ink)}
  if(fine)spun(m.posts||m,c.x,c.z,tip,[[w*.1,-w*.5],[w*.42,-w*.15],[w*.15,w*.15],[w*.25,w*.35],[.01,w*.6]],ink,6)
}
/** A support before a wall that steps back upwards: steps [[height, depth]…]. */
export function support(m,g,a,w,steps,y0,ink,top){
  let y=y0;steps.forEach(([h,d],i)=>{box(m,g,a-w/2,a+w/2,-.1,d,y,h,ink);const e=steps[i+1]?steps[i+1][1]:0,q=(s,b,v)=>put(g,a+s*(w/2+.08),b,v);m.quad(q(-1,d+.12,h-.05),q(1,d+.12,h-.05),q(1,e,h+(d-e)*.9+.1),q(-1,e,h+(d-e)*.9+.1),ink);for(const s of [-1,1])m.tri(...(s>0?[q(s,d+.12,h-.05),q(s,e,h-.05),q(s,e,h+(d-e)*.9+.1)]:[q(s,e,h-.05),q(s,d+.12,h-.05),q(s,e,h+(d-e)*.9+.1)]),ink);y=h})
  if(top)pinnacle(m,g,a,top.b??steps.at(-1)[1]*.5,top.w||w*.45,top.y??y,top.y1,top.tip,ink)
}
/** A pointed roof with n sides: [[radius, height]…], with buds on its edges. */
export function spire(m,f,rows,ink,{n=8,kind=0,bud=0,step=2,from=Math.PI/8,trim=ink}={}){
  const p=([r,y],i)=>{const t=from+i/n*tau;return put(f,r*Math.cos(t),-r*Math.sin(t),y)};for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const [u,v]=[rows[j-1],rows[j]];m.quad(p(u,i),p(u,i+1),p(v,i+1),p(v,i),ink,kind,2,(v[1]-u[1])/3);if(bud)buds(m,p(u,i),p(v,i),Math.max(1,Math.round((v[1]-u[1])/step)),bud,trim)}
}
/** An open gable of stone over a window, with buds: half its width, foot and tip. */
export function wimperg(m,g,a,r,y0,y1,ink,{o=.3,t=.28,rose=true,bud=.16}={}){
  const q=(x,y,b)=>put(g,a+x,b,y),l=Math.hypot(r,y1-y0),d=t*l/(y1-y0);for(const s of [-1,1]){const c=(...p)=>m.quad(...(s<0?p:p.reverse()),ink);c(q(s*(r+d),y0,o),q(s*r,y0,o),q(0,y1-t*l/r,o),q(0,y1,o));c(q(s*(r+d),y0,0),q(s*(r+d),y0,o),q(0,y1,o),q(0,y1,0));c(q(s*r,y0,o),q(s*r,y0,0),q(0,y1-t*l/r,0),q(0,y1-t*l/r,o));if(bud)buds(m,q(s*(r+d),y0,o*.5),q(0,y1,o*.5),Math.max(2,Math.round(l/1.1)),bud,ink)}
  if(rose)oculus(m,g,a,y0+(y1-y0)*.3,r*.3,r*.3,ink,[.2,.19,.18],r*.09);const c=q(0,y1,o*.5);spun(m.posts||m,c[0],c[2],y1,[[.08,-.3],[.34,.1],[.1,.35],[.22,.6],[.01,.9]],ink,6)
}
/** A half arch from a high wall to a pier: both ends [across, along, height] in f. */
export function flyer(m,f,a,b,w,ink,thick=.9){
  const n=7,up=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],low=t=>{const p=up(t);return [p[0],p[1],p[2]-thick-(1-Math.cos((1-t)*1.35))*0-Math.sin(t*Math.PI/2)**2*Math.hypot(b[0]-a[0],b[1]-a[1])*.45]},L=Math.hypot(b[0]-a[0],b[1]-a[1]),s=[-(b[1]-a[1])/L*w/2,(b[0]-a[0])/L*w/2]
  const q=(p,k)=>put(f,p[0]+k*s[0],p[1]+k*s[1],p[2]),both=(...c)=>{m.quad(...c,ink);m.quad(...c.slice().reverse(),ink)}
  for(let i=0;i<n;i++){const [t,u]=[i/n,(i+1)/n];both(q(up(t),1),q(up(u),1),q(low(u),1),q(low(t),1));both(q(up(t),-1),q(up(u),-1),q(low(u),-1),q(low(t),-1));both(q(up(t),1),q(up(t),-1),q(up(u),-1),q(up(u),1));both(q(low(t),1),q(low(t),-1),q(low(u),-1),q(low(u),1))}
}
