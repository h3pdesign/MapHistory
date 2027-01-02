import {BLOCKS,SHINGLES,back,box,column,put,side,skirt} from './cityModel.js'
import {arched,at2,balusters,face,flat,four,mould,move,pull,range,reveal,square,sunk,tau,turned,urn} from './stonework.js'
import {figure,lathe,rect,ring} from './terraceHouses.js'

// The Epiphany Church, built from 1732 to 1739 by Pöppelmann and Bähr. Its tower stayed a stump until Hänel and Marx built the
// present one (1854 to 1857); the bent roof with its dormers is of 1859, the plain one before it is estimated. Outline, roof and
// the height of every stage follow the state survey's 3D model and surface (GeoSN, LoD2 and DOM1), openings and orders two
// photographs from the air, which were solved as cameras. The figures on the portals are only hinted at.
const PLASTER=[.87,.85,.78],PANE=[.25,.28,.29],BAR=[.74,.71,.64],COPPER=[.45,.55,.48],LEAD=[.47,.52,.5],ROOF=[.6,.33,.24],DOOR=[.27,.18,.12]
const LEDGE=[[0,-.5],[.2,-.4],[.25,-.1],[.55,.05],[.6,.3],[-.5,.45,true]],BAND=[[0,0],[.12,.05],[.12,.45],[.38,.7],[.42,.95],[-.1,1.02,true]],EAVE=[[0,-1.3],[.14,-1.25],[.14,-.7],[.3,-.6],[.35,-.3],[.9,0],[1,.35],[-.3,.45,true]]
const bow=(a,w,rise,n=8)=>range(n+1,i=>{const t=(i/n*2-1);return [a+t*w,rise*(1-t*t)]})
const open_=(a,w,y0,y1,rise=.4)=>arched(a,w,y0,y1,rise,8)

// A window of small panes: its opening for the wall, and frame, bars and hood.
function light(m,g,a,w,y0,y1,ink,{rows=10,cols=4,hood=.45,rise=.4}={}){
  const at=flat(g,0),p=m.posts||m,r=open_(a,w,y0,y1,rise),e=.3,bar=(u0,u1,v0,v1)=>p.quad(at(u0,v0,e-.05),at(u1,v0,e-.05),at(u1,v1,e-.05),at(u0,v1,e-.05),BAR)
  reveal(m,at,r,0,e,ink);m.quad(at(a-w,y0,e),at(a+w,y0,e),at(a+w,y1,e),at(a-w,y1,e),PANE)
  for(let i=0;i<=cols;i++){const u=a-w+2*w*i/cols,t=i*2===cols?.07:.035;bar(u-t,u+t,y0,y1)}for(let i=0;i<=rows;i++){const v=y0+(y1-y0)*i/rows;bar(a-w,a+w,v-.035,v+.035)}
  for(const s of [-1,1])box(p,g,Math.min(a+s*w,a+s*(w+.28)),Math.max(a+s*w,a+s*(w+.28)),0,.1,y0-.1,y1-rise,ink);box(p,g,a-w-.4,a+w+.4,0,.22,y0-.32,y0-.05,ink)
  pull(p,at,bow(a,w+.28,rise+.1),[[0,y1-rise-.05],[.12,y1-rise],[.12,y1-rise+.35],[0,y1-rise+.4]],ink,ink)
  if(hood)pull(p,at,bow(a,w+.5,rise+.25),[[0,y1-rise+hood],[.4,y1-rise+hood+.1],[.45,y1-rise+hood+.32],[0,y1-rise+hood+.45,true]],ink,LEAD)
  return r
}
const pilaster=(m,g,a,w,y0,y1,ink,out=.28)=>{box(m,g,a-w,a+w,-.1,out,y0,y1,ink);box(m,g,a-w-.12,a+w+.12,-.1,out+.1,y0,y0+.5,ink);box(m,g,a-w-.12,a+w+.12,-.1,out+.12,y1-.55,y1,ink)}
// One side of the church: a storey of dressed stone with small windows, above it plaster between pilasters.
function front(m,g,l,y,ink,{high=[],low=high,doors=[],posts=[]}){
  const at=flat(g,0),hole=([a,w,t])=>{const r=open_(a,w,y+.15,y+t,.35);reveal(m,at,r,0,.5,ink);m.quad(at(a-w,y+.15,.45),at(a+w,y+.15,.45),at(a+w,y+t,.45),at(a-w,y+t,.45),DOOR);box(m,g,a-w-.5,a+w+.5,-.1,.9,y-1,y+.14,ink);return r}
  face(m,at,[[-l/2,y],[l/2,y],[l/2,y+5.4],[-l/2,y+5.4]],[...low.map(a=>light(m,g,a,.95,y+1.35,y+4.05,ink,{rows:4,hood:0,rise:.3})),...doors.map(hole)],ink)
  face(m,at,[[-l/2,y+5.4],[l/2,y+5.4],[l/2,y+17.2],[-l/2,y+17.2]],high.map(a=>light(m,g,a,1.08,y+6.9,y+14.3,ink)),PLASTER,0)
  sunk(m,g,l,y,ink);for(const a of posts)pilaster(m,g,a,.62,y+6.1,y+16.1,ink)
}
// A square storey of the tower: piers at the corners, an opening between two columns on each side.
function stage(m,t,s,y0,y1,w,cols,r,ink,{head=.9,louvre,sill=0,deep=1.5}={}){
  for(const g of four(t)){
    const at=flat(g,s),b=turned(move(g,0,s-deep),Math.PI),h=square(0,w,y0+sill+.02,y1-head);face(m,at,[[-s,y0],[s,y0],[s,y1],[-s,y1]],[h],ink);reveal(m,at,h,0,deep,ink)
    if(louvre){m.quad(at(-w,y0+sill,.75),at(w,y0+sill,.75),at(w,y1-head,.75),at(-w,y1-head,.75),[.17,.16,.16]);for(let v=y0+sill+.2;v<y1-head-.3;v+=.42)m.quad(at(-w,v,.5),at(w,v,.5),at(w,v+.24,.72),at(-w,v+.24,.72),[.3,.28,.27])}
    else face(m,flat(b,0),[[-s+deep,y0],[s-deep,y0],[s-deep,y1],[-s+deep,y1]],[h],ink)
    for(const a of cols)for(const e of [-1,1]){column(m,...at2(g,e*a,s+r*.5),r,y0+sill+.5,y1,ink,10,true);box(m,g,e*a-r*1.4,e*a+r*1.4,s-.1,s+r*1.9,y0,y0+sill+.5,ink)}
  }
  m.quad(...rect(-s,s,-s,s).slice(0,4).map(([a,b])=>put(t,a,b,y0+.05)),ink);box(m,t,-s,s,-s,s,y1-.3,y1,ink)
}
const beam=(m,t,s,y0,y1,ink)=>{box(m,t,-s,s,-s,s,y0,y1,ink);mould(m,t,rect(-s,s,-s,s),y1-.35,LEDGE,ink)}
const obelisk=(m,t,a,b,y,r,h,ink)=>{const g=move(t,a,b),q=(u,v,k)=>put(g,u,v,y+k);box(m,g,-r*1.3,r*1.3,-r*1.3,r*1.3,y,y+h*.2,ink);for(const e of four(g)){const p=(u,v,k)=>put(e,u,v,y+k);m.quad(p(-r,r,h*.2),p(r,r,h*.2),p(r*.5,r*.5,h*.88),p(-r*.5,r*.5,h*.88),ink);m.tri(p(-r*.5,r*.5,h*.88),p(r*.5,r*.5,h*.88),q(0,0,h),ink)}}

function tower(m,t,y,h,ink){
  const x=at2(t,0,0),L=LEAD
  // The base, with two rows of blind panels, rises out of the flat roof of the front.
  box(m,t,-6.3,6.3,-6.3,6.3,y+16.5,y+25.8,ink,L,BLOCKS,1.5,.62);mould(m,t,rect(-6.3,6.3,-6.3,6.3),y+25.7,LEDGE,ink)
  for(const g of four(t)){for(const a of [-3.9,0,3.9]){const e=flat(g,6.38);for(const [v0,v1,w] of [[20.9,24,.8]]){m.quad(e(a-w,y+v0,0),e(a+w,y+v0,0),e(a+w,y+v1,0),e(a-w,y+v1,0),[.2,.19,.19]);box(m.posts||m,g,a-w-.3,a+w+.3,6.3,6.55,y+v1,y+v1+.35,ink);box(m.posts||m,g,a-w-.3,a+w+.3,6.3,6.55,y+v0-.3,y+v0,ink)}}for(const a of [-5.6,5.6])box(m,g,a-.65,a+.65,6.2,6.5,y+17,y+25.2,ink)}
  // Bells behind louvres; the four Evangelists stand before its corners.
  stage(m,t,5.25,y+26.1,y+37.1,1.6,[2.15],.42,ink,{louvre:true,sill:2,head:1.1})
  for(const g of four(t)){for(const s of [-1,1]){box(m,g,Math.min(s*3.3,s*5.35),Math.max(s*3.3,s*5.35),5.2,5.55,y+26.1,y+37.1,ink);balusters(m,g,s>0?2.7:-4.9,s>0?4.9:-2.7,6.25,y+26.2,1.6,ink,.3,.5)}balusters(m,g,-1.7,1.7,6.25,y+26.2,1.6,ink,.3,.5);box(m,g,-2.7,-1.7,5.7,6.3,y+26.1,y+28,ink);box(m,g,1.7,2.7,5.7,6.3,y+26.1,y+28,ink)}
  for(const [i,g] of four(turned(t,Math.PI/4)).entries()){box(m,g,-.75,.75,7.1,8.5,y+26.1,y+28.1,ink);figure(m,g,0,7.8,y+28.1,3.3+i%2*.1,ink)}
  beam(m,t,5.6,y+37.1,y+39.1,ink)
  // The clocks, each below a cornice that bends over it.
  box(m,t,-5.35,5.35,-5.35,5.35,y+39,y+44.4,ink,L,BLOCKS,1.5,.62);mould(m,t,rect(-5.35,5.35,-5.35,5.35),y+44.2,LEDGE,ink)
  for(const g of four(t)){
    const e=flat(g,5.8),v=y+41.8,k=28,p=(r,j,o=0)=>e(r*Math.cos(j/k*tau),v+r*Math.sin(j/k*tau),-o),rect_=(w0,w1,a0,a1)=>{const c=Math.cos(a0),s=Math.sin(a0);m.quad(...[[w0,-w1],[a1,-w1],[a1,w1],[w0,w1]].map(([q,o])=>e(q*c-o*s,v+q*s+o*c,-.07)),[.08,.08,.08])}
    box(m,g,-2.6,2.6,5.2,5.7,y+39.1,y+44.2,ink);for(const a of [-4.4,4.4])box(m,g,a-.75,a+.75,5.2,5.75,y+39.1,y+43.7,ink)
    for(let i=0;i<k;i++){m.tri(e(0,v,0),p(1.72,i),p(1.72,i+1),[.9,.89,.84]);m.quad(p(1.72,i,.16),p(1.95,i,.16),p(1.95,i+1,.16),p(1.72,i+1,.16),ink)}
    for(let i=0;i<12;i++)rect_(1.3,.055,i/12*tau,1.62);rect_(-.3,.05,Math.PI*.5,1.45);rect_(-.2,.07,Math.PI*.32,1)
    face(m,flat(g,5.6),[[-2.7,y+44],[2.7,y+44],...bow(0,2.7,1.5).reverse().map(([a,r])=>[a,y+44.2+r])],[],ink);pull(m,flat(g,5.35),bow(0,2.9,1.6),[[0,y+44],[.5,y+44.2],[.7,y+44.4],[.7,y+44.75],[-.6,y+44.85,true]],ink,L)
  }
  // The attic with a railing and obelisks at its corners.
  box(m,t,-4.95,4.95,-4.95,4.95,y+44.4,y+48.9,ink,L,BLOCKS,1.5,.62);mould(m,t,rect(-4.95,4.95,-4.95,4.95),y+48.6,LEDGE,ink)
  for(const g of four(t)){for(const s of [-1,1])obelisk(m,g,s*4.9,4.9,y+44.6,.42,3.6,ink);const e=flat(g,5.03);m.quad(e(-.9,y+46.2,0),e(.9,y+46.2,0),e(.9,y+48,0),e(-.9,y+48,0),[.2,.19,.19]);balusters(m,g,-3.9,3.9,5.1,y+49,1.3,ink,.3,.5);for(const s of [-1,1]){box(m,g,s*4.55-.65,s*4.55+.65,4.5,5.2,y+49,y+50.4,ink);urn(m,g,s*4.7,4.7,y+50.4,1.7,ink)}}
  // The open upper storey, four gables, and the dome of stone with its four sides.
  stage(m,t,4,y+49.1,y+58.2,1.35,[1.85,3.4],.36,ink,{sill:1,head:.9,deep:1.1});beam(m,t,4.35,y+58.2,y+59.9,ink)
  for(const g of four(t)){const e=flat(g,4.4),v=y+59.9;face(m,e,[[-3.1,v],[3.1,v],[0,v+1.9]],[],ink);pull(m,e,[[-3.4,0],[0,2.1],[3.4,0]],[[0,v],[.5,v+.1],[.5,v+.4],[-1.6,v+.5,true]],ink,L);for(const s of [-1,1])obelisk(m,g,s*4,4,v+.1,.36,4.6,ink)}
  box(m,t,-3.7,3.7,-3.7,3.7,y+59.9,y+61.6,ink);mould(m,t,rect(-3.7,3.7,-3.7,3.7),y+61.4,LEDGE,ink)
  const rise=range(8,i=>{const v=i/7*1.18;return [1.5+2.2*Math.cos(v)-.84*i/7*.4,y+61.7+4.9*Math.sin(v)/Math.sin(1.18)]})
  for(const g of four(t))for(let i=1;i<rise.length;i++){const [r0,v0]=rise[i-1],[r1,v1]=rise[i];m.quad(put(g,-r0,r0,v0),put(g,r0,r0,v0),put(g,r1,r1,v1),put(g,-r1,r1,v1),ink,BLOCKS,Math.max(1,Math.round(r0*2)),1);for(const s of [-1,1])box(m.posts||m,g,s*r1-.16,s*r1+.16,r1-.2,r1+.16,v0,v1,ink)}
  // Lantern, obelisk, ball and cross.
  beam(m,t,2,y+66.5,y+67,ink);stage(m,t,1.3,y+66.9,y+69.3,.6,[1],.17,ink,{head:.3,deep:.35});beam(m,t,1.6,y+69.2,y+69.9,ink);for(const g of four(t)){urn(m,g,1.75,1.75,y+69.9,1.5,ink);const q=(r,v)=>[put(g,-r,r,y+v),put(g,r,r,y+v)];m.quad(...q(1.1,71.1),...q(.5,81.9).reverse(),ink);box(m,g,-1.3,1.3,0,1.3,y+69.9,y+71.1,ink)}
  lathe(m,...x,[[.5,y+81.9],[.7,y+82.1,ink],[.3,y+82.5,'gilt'],...range(7,i=>{const v=i/6*Math.PI;return [Math.max(.1,.86*Math.sin(v)),y+83.4-.82*Math.cos(v),'gilt']}),[.1,y+h-.1,'gilt']],12);box(m,t,-.09,.09,-.09,.09,y+84,y+h,'gilt');box(m,t,-.09,.09,-.85,.85,y+h-1.3,y+h-1.1,'gilt')
}
// A portal: two columns or piers set askew, a door below an arch, scrolls of a broken gable and a cartouche.
function portal(m,g,y,ink,king){
  const at=flat(g,.1),w=1.45,r=arched(0,w,y+.3,y+4.9,w,10);for(let i=1;i<r.length-1;i++)m.tri(at(...r[0],0),at(...r[i],0),at(...r[i+1],0),DOOR);m.quad(at(-.04,y+.3,.0-.03),at(.04,y+.3,-.03),at(.04,y+4.8,-.03),at(-.04,y+4.8,-.03),'shade')
  pull(m,at,range(11,i=>{const v=i/10*Math.PI;return [-w*1.12*Math.cos(v),w*1.12*Math.sin(v)]}),[[0,y+3.3],[.35,y+3.35],[.35,y+3.6],[0,y+3.65]],ink,ink)
  for(const s of [-1,1]){const c=turned(move(g,s*2.5,.75),-s*Math.PI/5);box(m,c,-.62,.62,-.8,.5,y-1,y+1.3,ink);box(m,c,-.45,.45,-.8,.32,y+1.3,y+5,ink);box(m,c,-.62,.62,-.8,.6,y+5,y+5.9,ink);box(m,c,-.78,.78,-.8,.82,y+5.9,y+6.2,ink)
    pull(m,flat(g,.3),range(7,i=>{const v=i/6;return [s*(3.4-2.2*v),1.5*Math.sin(v*Math.PI/2)]}).sort((a,b)=>a[0]-b[0]),[[0,y+6.1],[1.1,y+6.2],[1.2,y+6.5],[0,y+6.65,true]],ink,LEAD)}
  lathe(m.posts||m,...at2(g,0,.5),[[.2,y+5.1],[.8,y+5.7,ink],[.95,y+6.5,ink],[.6,y+7.3,ink],[.15,y+7.7,ink]],10);box(m,g,-3.4,3.4,0,2.2,y-1,y+.15,ink);box(m,g,-3,3,0,1.7,y-1,y+.3,ink)
  if(king)for(const [a,v,k] of [[-2.1,7.2,2.3],[0,7.9,2.7],[2.1,7.2,2.3]])figure(m,g,a,.9,y+v-.3,k,ink)
}
// A house on the slope of the roof, with a bent hood of copper.
function dormer(m,g,a,b,v,w,tall,deep,ink){
  const e=move(g,a,b),at=flat(e,0),p=(u,d,q)=>at(u,q,d),arch=range(7,i=>{const t=i/6*Math.PI;return [w*1.25*Math.cos(t),v+tall+w*.55*Math.sin(t)]})
  face(m,at,[[-w,v],[w,v],[w,v+tall],...arch.slice(1,-1).map(([u,q])=>[u/1.25,q]),[-w,v+tall]],[],PLASTER,0);m.quad(at(-w*.62,v+.25,-.03),at(w*.62,v+.25,-.03),at(w*.62,v+tall,-.03),at(-w*.62,v+tall,-.03),PANE)
  for(const s of [-1,1])m.quad(...(s>0?[p(w,0,v),p(w,deep,v),p(w,deep,v+tall),p(w,0,v+tall)]:[p(-w,deep,v),p(-w,0,v),p(-w,0,v+tall),p(-w,deep,v+tall)]),ROOF)
  for(let i=1;i<arch.length;i++){const [a0,q0]=arch[i-1],[a1,q1]=arch[i];m.quad(at(a0,q0,-.25),at(a0,q0,deep),at(a1,q1,deep),at(a1,q1,-.25),COPPER);m.quad(at(a0,q0-.16,-.25),at(a0,q0,-.25),at(a1,q1,-.25),at(a1,q1-.16,-.25),COPPER)}
}

export function dreikoenigskirche(m,f,y,h,year){
  const ink=year<1850?'sandstone':[.7,.64,.53],dark=year<1875?'sandstone':year<1900?'sooty':[.34,.32,.3],A0=-36.8,A1=28.8,B=15.35,outline=rect(A0,A1,-B,B)
  const long=[0,7.8,15.6,23.3,29.5],both=[...long.slice(1).map(a=>-a).reverse(),...long],S=move(f,-4,B),N=move(back(f),4,B),W=move(side(f),0,-A0),E=move(back(side(f)),0,A1)
  const posts=[-31.9,-20.2,-3.4,3.4,20.2,31.9]
  front(m,S,65.6,y,ink,{high:both,posts});front(m,N,65.6,y,ink,{high:both,low:both.filter(a=>a),doors:[[0,1,4.2]],posts})
  const ends={high:[-11.4,-7.95,7.95,11.4],low:[-11.2,11.2],doors:[[-7.7,.8,3.6],[7.7,.8,3.6]],posts:[-14.5,-5.3,5.3,14.5]}
  front(m,W,2*B,y,ink,ends);front(m,E,2*B,y,ink,{...ends,high:[-11.4,-7.95,0,7.95,11.4]})
  mould(m,f,outline,y,[[0,-.6],[.35,-.6],[.35,.9],[0,1.05]],ink);mould(m,f,outline,y+5.1,BAND,ink);mould(m,f,outline,y+17.9,EAVE,ink);box(m,f,A0,A1,-B,B,y+16.3,y+18.3,ink,LEAD)
  // The middle of the front, below the tower, and the gables at both ends.
  const bay=move(W,0,1.7),end=move(E,0,.5)
  for(const [g,w] of [[bay,6.5],[end,5.8]]){
    const e=flat(g,0),deep=g===bay?1.7:.5;face(m,e,[[-w,y+.02],[w,y+.02],[w,y+17],[-w,y+17]],[light(m,g,0,1.1,g===bay?y+10.2:y+8.6,y+14.1,ink,{rows:6})],ink,g===bay?undefined:0);for(const s of [-1,1])box(m,g,Math.min(s*w,s*(w-.05)),Math.max(s*w,s*(w-.05)),-deep,0,y-skirt,y+17,ink);sunk(m,g,2*w,y,ink)
    for(const s of [-1,1])for(const a of [w-.8,w-2.3])pilaster(m,g,s*a,.62,y+6.1,y+16.1,ink);mould(m,g,rect(-w,w,-deep,0).slice(0,4),y+5.1,BAND,ink)
    box(m,g,-w,w,-deep-.2,.1,y+16.1,y+17.6,ink);const v=y+17.6;mould(m,g,rect(-w,w,-deep,.1),v,EAVE,ink);face(m,flat(g,.1),[[-w,v],[w,v],[0,v+2.9]],[],ink);pull(m,flat(g,.1),[[-w-.9,0],[0,3.2],[w+.9,0]],[[0,v],[.7,v+.1],[.75,v+.45],[g===bay?-2:-9,v+.55,true]],ink,COPPER)
  }
  portal(m,bay,y,ink,year>=1857);portal(m,end,y,ink);figure(m,end,-3,.3,y+19.6,2.1,ink);figure(m,end,3,.3,y+19.6,2.1,ink);lathe(m.posts||m,...at2(end,0,.2),[[.1,y+20.6],[.5,y+21,'gilt'],[.1,y+21.5,'gilt']],10)
  // A railing round the flat roof beside the tower.
  for(const g of [S,N]){const s=g===S?1:-1;for(const c of [-30.6,-26.4,-22.4])balusters(m,g,s*c-1.8,s*c+1.8,.1,y+18.3,1.6,ink);for(const c of [-32.5,-28.5,-24.4,-20.4])box(m,g,s*c-.35,s*c+.35,-.5,.2,y+18.3,y+20.05,ink)}
  for(const s of [-1,1]){balusters(m,W,Math.min(s*7,s*14.9),Math.max(s*7,s*14.9),.1,y+18.3,1.6,ink);box(m,W,Math.min(s*14.9,s*15.5),Math.max(s*14.9,s*15.5),-.5,.2,y+18.3,y+20.05,ink)}
  // The great roof.
  const q=(a,b,v)=>put(f,a,b,y+v),foot=18.3,a1=A1+.5,b1=B+.5
  if(year<1859){
    // A plain gable roof, hipped over the altar.
    const a0=-25,top=33;for(const s of [1,-1])m.quad(q(s>0?a0:a1,s*b1,foot),q(s>0?a1:a0,s*b1,foot),q(s>0?a1-9:a0,0,top),q(s>0?a0:a1-9,0,top),ROOF,SHINGLES,54,21);m.tri(q(a1,b1,foot),q(a1,-b1,foot),q(a1-9,0,top),ROOF,SHINGLES+.1,[0,0],[31,0],[15,17]);m.tri(q(a0,-b1,foot),q(a0,b1,foot),q(a0,0,top),PLASTER)
  }else{
    const low=[[-a1+.3,b1],[a1,b1],[a1,-b1],[-a1+.3,-b1]],mid=[[-20.5,7.6],[20.5,7.6],[20.5,-7.6],[-20.5,-7.6]]
    low.forEach(([a,b],i)=>{const j=(i+1)%4,[c,d]=low[j],[e,g]=mid[j],[k,l]=mid[i];m.quad(q(a,b,foot),q(c,d,foot),q(e,g,31.4),q(k,l,31.4),ROOF,SHINGLES,Math.hypot(c-a,d-b),15.5)})
    for(const s of [1,-1])m.quad(q(-s*20.7,s*7.8,31.3),q(s*20.7,s*7.8,31.3),q(s*15.3,0,36.3),q(-s*15.3,0,36.3),ROOF,SHINGLES,40,9);for(const s of [1,-1])m.tri(q(s*20.7,s*7.8,31.3),q(s*20.7,-s*7.8,31.3),q(s*15.3,0,36.3),ROOF,SHINGLES+.1,[0,0],[15,0],[7.5,7])
    // The bent hoods of its windows, in two rows.
    for(const g of [f,back(f)]){const s=g===f?1:-1;for(const a of [-18.2,-11.6,-3.8,4,11.7,18.3])dormer(m,g,s*a,13.9,y+21.2,.95,1.7,2.4,ink);for(const a of [-15.3,-8.2,-.4,7.2,14.3])dormer(m,g,s*a,11.1,y+26,.75,1.15,1.8,ink)}
    const e=back(side(f));for(const a of [-7,7])dormer(m,e,a,27.3,y+21.2,.95,1.7,2.2,ink);for(const a of [-4.5,0,4.5])dormer(m,e,a,24.5,y+26,.75,1.15,1.8,ink)
    for(const [a,b] of [[-13,3.4],[12,-3.6]])box(m,f,a-.6,a+.6,b-.9,b+.9,y+32,y+36.9,[.55,.33,.26])
  }
  const t=move(f,-31.75,0)
  if(year<1857){box(m,t,-6.3,6.3,-6.3,6.3,y+16.5,y+18.7,ink,'slate',BLOCKS,1.5,.62);for(const g of four(t))m.tri(put(g,-6.6,6.6,y+18.7),put(g,6.6,6.6,y+18.7),put(g,0,0,y+21),'slate',SHINGLES+.1,[0,0],[13,0],[6.5,7])}
  else tower(m,t,y,h,dark)
}
