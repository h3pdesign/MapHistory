import {box,column,extrude,lid,put,statue} from './cityModel.js'
import {arc,arched,at2,ball,face,flat,glass,move,mould,niche,oval,pieces,pull,rail,range,reveal,square,sunk,tau,turn,turned,urn} from './stonework.js'

// Gaetano Chiaveri's Catholic Court Church of 1739 to 1755. The outline and the heights of aisles, nave and roof follow the state
// survey's 3D model (GeoSN, LoD2). The tower, the orders and the openings were read in photographs of 1904 to 2013.
const PLINTH=[[0,-.6],[.45,-.6],[.45,1.5],[.25,1.75],[0,1.85]],FRIEZE=[[0,0],[.16,.05],[.16,.75],[.06,.8],[.06,1.75],[.35,1.95],[.95,2.3],[1.1,2.6],[1.1,2.85],[-.3,2.9]],SMALL=[[0,0],[.12,.05],[.12,.5],[.05,.55],[.05,1.3],[.3,1.45],[.75,1.75],[.85,2.1],[-.3,2.2]]
// A curved moulding above an opening, and the frame round it.
const hood=(m,g,a,w,y,ink)=>pull(m,flat(g,0),[[a-w,0],[a-w*.62,.12],[a-w*.3,.5],[a,.62],[a+w*.3,.5],[a+w*.62,.12],[a+w,0]],[[0,y],[.15,y],[.42,y+.22],[.42,y+.36],[0,y+.4]],ink,ink)
const framed=(m,g,a,w,foot,head,ink)=>{for(const s of [-1,1])box(m,g,Math.min(a+s*w,a+s*(w+.3)),Math.max(a+s*w,a+s*(w+.3)),0,.16,foot-.2,head-w*.6,ink);box(m,g,a-w-.45,a+w+.45,0,.3,foot-.55,foot-.2,ink)}
function opening(m,g,a,w,foot,head,ink){const at=flat(g,0),r=arched(a,w,foot,head);reveal(m,at,r,0,.55,ink);glass(m,at,a,w,foot,head,.45);framed(m.posts||m,g,a,w,foot,head,ink);return r}
function eye(m,g,a,y,w,h,ink){
  const at=flat(g,0),r=oval(a,y,w,h),o=oval(a,y,w+.28,h+.28),p=m.posts||m;reveal(m,at,r,0,.5,ink);glass(m,at,a,w,y-h,y+h,.42)
  r.forEach((q,i)=>{const j=(i+1)%r.length;p.quad(at(...q,-.14),at(...o[i],-.14),at(...o[j],-.14),at(...r[j],-.14),ink);p.quad(at(...o[i],-.14),at(...o[i],0),at(...o[j],0),at(...o[j],-.14),ink)});return r
}
const wall=(m,g,l,y0,y1,holes,ink)=>face(m,flat(g,0),[[-l/2,y0],[l/2,y0],[l/2,y1],[-l/2,y1]],holes,ink)
const looking=g=>Math.atan2(g.ux,g.uz)+Math.PI/2
const figure=(m,g,a,b,y,h,ink)=>statue(m.posts||m,...at2(g,a,b),y,h,ink,{fine:true,turn:looking(g)})
const pilaster=(m,g,a,w,y0,y1,ink,out=.3)=>{const p=m.posts||m;box(m,g,a-w,a+w,-.1,out,y0,y1-1.1,ink);box(p,g,a-w-.12,a+w+.12,-.1,out+.16,y1-1.1,y1,ink);box(p,g,a-w-.1,a+w+.1,-.1,out+.12,y0,y0+.35,ink)}

// The tower: eight sides, four broad ones with openings and four across the corners, and columns in pairs where they meet.
const sides=(h,c)=>[[-c,h],[c,h],[h,c],[h,-c],[c,-h],[-c,-h],[-h,-c],[-h,c],[-c,h]]
// Its mouldings step forward above the columns.
const stepped=(h,c,out,wide)=>{
  const v=sides(h,c),k=Math.SQRT2-1,big=(o)=>sides(h+o,c+o*k),b=big(out),s=big(.2),to=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],r=[]
  for(let i=0;i<8;i++){const l=Math.hypot(v[i+1][0]-v[i][0],v[i+1][1]-v[i][1]),t=Math.min(.42,wide/l);r.push(b[i],to(b[i],b[i+1],t),to(s[i],s[i+1],t),to(s[i],s[i+1],1-t),to(b[i],b[i+1],1-t))}
  return [...r,r[0]]
}
function crown(m,f,h,c,out,wide,y0,y1,rows,ink){
  const r=stepped(h,c,out,wide);extrude(m,{ring:r.slice(0,-1).map(([a,b])=>at2(f,a,b)),holes:[]},y0,y1,ink,ink);mould(m,f,r,y0,rows,ink)
}
const eight=(f,h,c)=>({ring:sides(h,c).slice(0,-1).map(([a,b])=>at2(f,a,b)),holes:[]})
function orders(m,f,h,c,r,y0,y1,ink,twin=true){
  for(const [i,{g,l}] of pieces(f,sides(h,c)).entries())for(const e of [-1,1]){
    if(!twin&&i%2)continue
    column(m,...at2(g,e*(l/2-r*.9),r+.12),r,y0+.5,y1,ink,12,true);box(m,g,e*(l/2-r*.9)-r*1.35,e*(l/2-r*.9)+r*1.35,-.1,r*2.4+.12,y0-.1,y0+.5,ink)
  }
}
function belfry(m,f,h,c,y0,y1,w,r,ink){
  for(const [i,{g,l}] of pieces(f,sides(h,c)).entries()){
    const at=flat(g,0),deep=1.5
    if(i%2){box(m,g,-l/2,l/2,-deep,0,y0,y1,ink);pilaster(m,g,0,l*.2,y0+.4,y1,ink,.12);continue}
    const hole=arched(0,w,y0,y1-1.1);wall(m,g,l,y0,y1,[hole],ink);reveal(m,at,hole,0,deep,ink)
    const b=turned(move(g,0,-deep),Math.PI);wall(m,b,l,y0,y1,[hole],ink);hood(m,g,0,w+.35,y1-.95,ink)
  }
  extrude(m,eight(f,h-.2,c),y1-.3,y1,ink,ink,0,1,1);orders(m,f,h,c,r,y0,y1,ink)
}
function tower(m,f,y,h,ink){
  const p=m.posts||m,H=7.4,C=3.3
  // Ground floor and main floor, with the portal towards the bridge and saints in the corners.
  for(const [i,{g,l}] of pieces(f,sides(H,C)).entries()){
    sunk(m,g,l,y,ink)
    if(i%2){const a=niche(m,g,0,y+3,y+8,1,ink),b=niche(m,g,0,y+22.3,y+27.6,1,ink);wall(m,g,l,y,y+14.3,[a],ink);wall(m,g,l,y+17,y+31.2,[b],ink);for(const [v,w] of [[y+3,y+8],[y+22.3,y+27.6]]){framed(p,g,0,1,v,w,ink);hood(m,g,0,1.6,w+.35,ink)}box(p,g,-.9,.9,0,.2,y+10,y+12.8,ink);continue}
    const front=i===2,door=square(0,1.6,y+1.8,y+8.2),great=arched(0,1.95,y+20.9,y+30);wall(m,g,l,y,y+14.3,front?[door]:[],ink);wall(m,g,l,y+17,y+31.2,[great],ink)
    const at=flat(g,0);reveal(m,at,great,0,.9,ink);for(let k=0;k<13;k++){const v=y+21+k*.68,q=Math.min(1.95,Math.sqrt(Math.max(.05,1.95**2-Math.max(0,v+.5-y-28.05)**2)));p.quad(at(-q,v,.75),at(q,v,.75),at(q,v+.55,.45),at(-q,v+.55,.45),[.34,.25,.19])}m.quad(at(-1.95,y+20.9,.85),at(1.95,y+20.9,.85),at(1.95,y+30,.85),at(-1.95,y+30,.85),'shade')
    if(!front)continue
    reveal(m,at,door,0,.9,ink);m.quad(at(-1.6,y+1.8,.8),at(1.6,y+1.8,.8),at(1.6,y+8.2,.8),at(-1.6,y+8.2,.8),[.3,.17,.11]);for(const e of [-1,1])box(m,g,e*1.95-.35,e*1.95+.35,0,.55,y+1.8,y+8.4,ink);box(m,g,-2.6,2.6,0,.8,y+8.4,y+9.2,ink);hood(m,g,0,2.5,y+9.3,ink);box(p,g,-.7,.7,0,.35,y+9.6,y+11.6,ink)
    for(let k=0;k<7;k++)box(m,g,-3.4-k*.5,3.4+k*.5,0,1.7+k*.55,y-(k===6?1:0),y+1.8-k*.26,ink)
    // The arms of the king above the door, between resting figures.
    const v=at2(g,0,1.2);turn(m,...v,y+17.2,[[.6,0],[1.35,.8],[1.5,2.2],[.9,3.4],[.5,3.6],[.75,4.2],[0,4.8]],ink,10);for(const e of [-1,1]){figure(m,g,e*2.3,1.3,y+17.2,2.7,ink);figure(m,g,e*1.1,1.2,y+19.5,1.9,ink)}
  }
  const ring=sides(H,C);mould(m,f,ring,y,PLINTH,ink)
  orders(m,f,H,C,.62,y+1.4,y+14.3,ink);crown(m,f,H,C,1.35,2.3,y+14.3,y+17,FRIEZE,ink)
  orders(m,f,H,C,.55,y+20.2,y+31.2,ink);extrude(m,{ring:stepped(H,C,1.3,2.2).slice(0,-1).map(([a,b])=>at2(f,a,b)),holes:[]},y+17,y+20.2,ink,ink);crown(m,f,H,C,1.25,2.2,y+31.2,y+34,FRIEZE,ink)
  // The lower open storey stands behind a balustrade.
  const guard=(h,c,v,w,ink)=>{for(const [i,{g,l}] of pieces(f,sides(h,c)).entries()){rail(m,g,l,v,ink,l);if(i%2)for(const e of [-1,1])box(m,g,e*l*.32-.5,e*l*.32+.5,-.7,.35,v-.4,v+w,ink)}}
  extrude(m,eight(f,6.9,2.9),y+34,y+36.4,ink,ink);guard(6.9,2.9,y+36.4,1.6,ink)
  extrude(m,eight(f,6.1,2.6),y+36.4,y+37.6,ink,ink);belfry(m,f,5.6,2.6,y+37.6,y+46.5,1.75,.46,ink);crown(m,f,5.6,2.6,1.1,1.7,y+46.5,y+48.6,SMALL,ink)
  for(const [i,{g,l}] of pieces(f,sides(6.5,2.8)).entries())if(i%2)for(const e of [-1,1])figure(m,g,e*l*.3,-.2,y+34.8+3.2,2.7,ink)
  // Wavy upper wall with the inscription, then the upper open storey.
  extrude(m,eight(f,5.7,2.6),y+48.6,y+51.2,ink,ink);for(const [i,{g,l}] of pieces(f,sides(5.7,2.6)).entries()){if(i%2){for(const e of [-1,1])figure(m,g,e*l*.32,-.5,y+51.2,2.7,ink)}else hood(m,g,0,l*.42,y+51,ink)}
  extrude(m,eight(f,4.7,2.1),y+51.2,y+56.2,ink,ink);mould(m,f,sides(4.7,2.1),y+55.6,[[0,0],[.3,.15],[.3,.6],[-.3,.65]],ink);for(const [i,{g}] of pieces(f,sides(4.7,2.1)).entries())if(!(i%2))box(p,g,-1.5,1.5,0,.12,y+52.4,y+55.2,ink)
  belfry(m,f,3.95,1.9,y+56.2,y+63,1.3,.34,ink);crown(m,f,3.95,1.9,.85,1.2,y+63,y+65,SMALL.map(([o,v,k])=>[o*.8,v*.92,k]),ink)
  for(const [i,{g}] of pieces(f,sides(4.4,2)).entries())if(i%2){box(m,g,-.55,.55,-.75,.35,y+65,y+67.2,ink);urn(p,g,0,-.2,y+67.2,3.4,ink)}
  const [x,z]=[f.x,f.z];turn(m,x,z,y,[[3.7,65],[3.7,66],[3.3,66.4],[2.9,67.8],[2.15,68.8],[2.1,70.6],[2.5,70.8],[2.45,71.2]],ink,16);for(let i=0;i<8;i++){const g=turned(f,i/8*tau);box(p,g,-.28,.28,2.2,3.3,y+66.2,y+68.6,ink)}
  turn(m,x,z,y,[[1.7,71.2],[2.5,71.7],[2.95,72.7],[2.95,73.7],[2.5,74.8],[1.6,75.7],[1,76.5],[.75,78.4],[.7,80.6],[1.2,80.9],[1.2,81.2],[.8,81.7],[.3,82.4]],'copper',16);ball(m,f,0,0,y+82.2,1.6,'gilt')
  const top=y+h;box(m,f,-.07,.07,-.07,.07,y+83.6,top,'gilt');box(m,f,-.07,.07,-.6,.6,top-.95,top-.8,'gilt')
}
export function hofkirche(m,f,y,h,ink){
  const p=m.posts||m,U=y+14.3,half=[[-46.8,1.8],[-45.1,5.2],[-42,7.6],[-39.9,10.3],[-39.9,14.4],[-41.2,17],[-34.6,23.6],[-27.3,23.6],[-27.3,26.4],[27.3,26.4],[27.3,23.6],[34.6,23.6],[41.2,17],[39.9,14.4],[39.9,7.9]]
  const kinds=['window','window','','window','','niche','window','','long','','window','niche','','window']
  // The low body: aisles, four corner chapels and the round chapel behind the altar.
  for(const s of [1,-1]){
    const ring=s>0?half:half.map(([a,b])=>[a,-b]).reverse(),what=s>0?kinds:[...kinds].reverse()
    for(const [i,{g,l}] of pieces(f,ring).entries()){
      const kind=what[i],holes=[];sunk(m,g,l,y,ink)
      if(kind==='window'){const w=l>5?1.15:.85;holes.push(opening(m,g,0,w,y+3.2,y+8.4,ink),eye(m,g,0,y+11.4,w,.75,ink));hood(m,g,0,w+.6,y+8.8,ink);if(l>5)for(const e of [-1,1])pilaster(m,g,e*(l/2-.7),.55,y+1.8,U,ink)}
      if(kind==='niche'){holes.push(niche(m,g,0,y+3,y+8.2,1.15,ink),eye(m,g,0,y+11.4,1.2,.8,ink));framed(p,g,0,1.15,y+3,y+8.2,ink);hood(m,g,0,1.8,y+8.6,ink)
        for(const e of [-1,1]){for(const a of [l/2-.75,l/2-2.3]){column(m,...at2(g,e*a,.4),.62,y+1.7,U,ink,12,true);box(m,g,e*a-.8,e*a+.8,-.1,1.15,y-1,y+1.7,ink)}const a0=e>0?l/2-3.1:-l/2,a1=e>0?l/2:3.1-l/2;box(m,g,a0,a1,0,1.05,U,y+16.4,ink);box(m,g,a0-.2,a1+.2,0,1.9,y+16.4,y+17.15,ink);box(m,g,a0,a1,-1,1,y+17.1,y+19.4,ink);for(const a of [l/2-.75,l/2-2.3])figure(m,g,e*a,.1,y+19.4,3.3,ink)}}
      if(kind==='long'){
        const n=5,d=l/n,at=flat(g,0)
        for(let k=0;k<n;k++)for(const e of [-1,1]){
          const a=-l/2+d*(k+.5)+e*2.05,low=square(a,.85,y+3.4,y+7.9),up=square(a,.75,y+10.3,y+12.9);holes.push(low,up);for(const [r,w,v0,v1] of [[low,.85,y+3.4,y+7.9],[up,.75,y+10.3,y+12.9]]){reveal(m,at,r,0,.5,ink);glass(m,at,a,w,v0,v1,.42);for(const [b0,b1] of [[a-w-.25,a-w],[a+w,a+w+.25]])box(p,g,b0,b1,0,.14,v0,v1,ink);box(p,g,a-w-.35,a+w+.35,0,.26,v0-.35,v0,ink)}
          hood(m,g,a,1.3,y+8.2,ink);box(p,g,a-1,a+1,0,.24,y+13.1,y+13.4,ink)
        }
        for(let k=0;k<=n;k++)for(const e of k===0?[1]:k===n?[-1]:[-1,1]){const a=-l/2+d*k+e*.95;pilaster(m,g,a,.6,y+1.8,U,ink,.4);figure(m,g,-l/2+d*k+(k===0?1:k===n?-1:0),-.4,y+19.3,3.3,ink)}
        for(let k=0;k<=n;k++){const a=Math.max(-l/2+1,Math.min(l/2-1,-l/2+d*k));box(m,g,a-1,a+1,-.9,.3,y+17.1,y+19.3,ink)}
      }
      wall(m,g,l,y,U,holes,ink);if(l>2)rail(m,g,l,y+17.8,ink,kind==='long'?5.4:l)
      box(m,g,-l/2,l/2,-.8,0,y+17,y+17.8,ink)
    }
    mould(m,f,ring,y,PLINTH,ink);mould(m,f,ring,U,FRIEZE,ink)
    // A curved wall leads from the tower down to the corner.
    const g=move(f,39,0),q=[[7.5,17],[15.5,17],[15.5,19],[13.6,19.4],[11.6,20.7],[10,22.7],[9,25.2],[8.4,28],[7.5,28]],at=(o,v,b)=>put(g,b,s*o,v+y),n=q.length
    for(const e of [-.5,.5]){const v=q.map(([o,w])=>at(o,w,e));for(let k=1;k<n-1;k++){e*s>0?m.tri(v[0],v[k],v[k+1],ink):m.tri(v[0],v[k+1],v[k],ink)}}
    for(let k=2;k<n-1;k++){const a=at(...q[k],-.7),b=at(...q[k],.7),c=at(...q[k+1],.7),d=at(...q[k+1],-.7);s>0?m.quad(a,b,c,d,ink):m.quad(b,a,d,c,ink)}
  }
  {const g=turned(move(f,-46.8,0),Math.PI/2),l=3.6;sunk(m,g,l,y,ink);const r=opening(m,g,0,1.1,y+3.2,y+8.4,ink),o=eye(m,g,0,y+11.4,1.1,.75,ink);wall(m,g,l,y,U,[r,o],ink);hood(m,g,0,1.6,y+8.8,ink);box(m,g,-l/2,l/2,-.5,0,U,y+17.8,ink);mould(m,f,[[-46.8,-1.8],[-46.8,1.8]],U,FRIEZE,ink);rail(m,g,l,y+17.8,ink,l);for(const e of [-1,1]){box(m,g,e*2.2-.5,e*2.2+.5,-.8,.3,y+17,y+19.3,ink);figure(m,g,e*2.2,-.3,y+19.3,3.3,ink)}}
  const all=[...half,...half.map(([a,b])=>[a,-b]).reverse()].map(([a,b])=>at2(f,a*.985,b*.97));lid(m,{ring:all},y+17.6,'copper')
  // The nave: straight sides, round ends, a window and an oval in each bay.
  const R=9.8,L=18,oval_=(r,n=5)=>[...arc(-L,0,r,270,90,n),...range(5,i=>[-L+(i+1)*L/3,r]),...arc(L,0,r,90,-90,n),...range(5,i=>[L-(i+1)*L/3,-r])],nave=oval_(R),wide=oval_(R+8.6),n=nave.length
  const V=(r,i,v)=>put(f,...r[i%n],v);for(let i=0;i<n;i++)m.quad(V(wide,i,y+17.7),V(wide,i+1,y+17.7),V(nave,i+1,y+22.4),V(nave,i,y+22.4),'copper')
  const shut=[...nave,nave[0]]
  for(const {g,l} of pieces(f,shut)){
    const holes=[opening(m,g,0,1.1,y+24.4,y+29.6,ink),eye(m,g,0,y+32.9,.9,.9,ink)];wall(m,g,l,y+17,y+35.2,holes,ink);hood(m,g,0,2,y+30,ink)
    for(const e of [-1,1]){column(p,...at2(g,e*1.7,.2),.2,y+24.2,y+28.2,ink,7);box(p,g,e*1.7-.35,e*1.7+.35,0,.5,y+28.2,y+30,ink);for(const a of [.35,1.02])pilaster(m,g,e*(l/2-a),.27,y+23,y+35.2,ink,.28)}
    rail(m,g,l,y+38.3,ink,l);box(m,g,-l/2,l/2,-.7,0,y+35.2,y+38.3,ink);box(m,g,-l/2-.6,-l/2+.6,-.9,.25,y+38,y+39.7,ink);figure(m,g,-l/2,-.3,y+39.7,3.3,ink)
  }
  mould(m,f,shut,y+22.3,[[0,0],[.35,.1],[.35,.6],[0,.8]],ink);mould(m,f,shut,y+35.2,SMALL.map(([o,v,k])=>[o,v*1.25,k]),ink)
  const eave=oval_(R-1.1),at=([a,b],v)=>put(f,a,b,v)
  for(let i=0;i<n;i++){const a=eave[i],b=eave[(i+1)%n],c=Math.max(-16.5,Math.min(16.5,b[0])),d=Math.max(-16.5,Math.min(16.5,a[0]));m.quad(at(a,y+38.2),at(b,y+38.2),at([c,0],y+44.1),at([d,0],y+44.1),'copper')}
  tower(m,move(f,39.3,0),y,h,ink)
}
