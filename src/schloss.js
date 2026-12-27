import {BLOCKS,OPEN,PLAIN,SHINGLES,back,box,column,drum,lid,put,side,skirt,statue} from './cityModel.js'
import {arched,at2,face,flat,glass,mould,move,oval,pieces,pull,range,reveal,square,sunk,tau,turn,turned} from './stonework.js'

// The Residence Palace of the Wettins. The wings, their outer gables and the ridges follow the state survey's 3D model (GeoSN,
// LoD2); eaves, storeys, gables and towers were measured in photographs of the Theaterplatz side of 1904 to 2012. The sides
// towards Schloßstraße and the courts repeat what those show. Before the rebuilding of 1889 to 1901 it stands without corner
// towers, scrolls and ornament.
const PLINTH=[[0,-.6],[.3,-.6],[.3,1.1],[.12,1.35],[0,1.4]],BELT=[[0,0],[.12,.05],[.12,.35],[.35,.55],[.35,.75],[0,.85]],CORNICE=[[0,-.9],[.12,-.85],[.12,-.3],[.35,-.15],[.75,.15],[.85,.45],[-.3,.5]]
const PAINT=[.74,.63,.45],TILE=[.52,.27,.19]
const EAVE=18.6,RIDGE=32.5,FLOORS=[[2.1,4.8],[7.7,11],[12.7,16.2]]
const shut=(m,at,x0,x1,y0,y1,deep,ink)=>m.quad(at(x0,y0,deep),at(x1,y0,deep),at(x1,y1,deep),at(x0,y1,deep),ink)

// A window of two lights with a post between them, its frame, sill and, on the great floor, a small pediment.
function light(m,g,a,foot,head,ink,w=1.2,{rich=true,crown=0}={}){
  const at=flat(g,0),p=m.posts||m,r=square(a,w,foot,head),b=(x0,x1,o,y0,y1)=>box(p,g,x0,x1,0,o,y0,y1,ink)
  reveal(m,at,r,0,.4,ink);for(const s of [-1,1])glass(m,at,a+s*w/2,w/2-.06,foot,head,.32);box(m,g,a-.12,a+.12,-.36,-.05,foot,head,ink)
  b(a-w-.35,a+w+.35,.24,foot-.28,foot);b(a-w-.28,a+w+.28,.16,head,head+.32)
  if(!rich)return r
  b(a-w-.24,a-w,.12,foot,head);b(a+w,a+w+.24,.12,foot,head)
  if(crown)pull(m,at,[[a-w-.45,0],[a,crown],[a+w+.45,0]],[[0,head+.4],[.4,head+.45],[.4,head+.68],[0,head+.7]],ink,ink)
  return r
}
// Along a line of the ground plan: three floors, or as many as fit under the eave.
function front(m,f,p0,p1,y,eave,wall,ink,rich,{step=4.4,floors=FLOORS,skip=()=>false}={}){
  const [{g,l}]=pieces(f,[p0,p1]),n=Math.max(1,Math.round(l/step)),d=l/n,holes=[]
  if(l>3)for(const [k,[foot,head]] of floors.entries())for(let i=0;i<n;i++){const a=-l/2+d*(i+.5);if(head<eave-.8&&!skip(a,k))holes.push(light(m,g,a,y+foot,y+head,ink,Math.min(1.2,d*.29),{rich,crown:k===1&&i%3===1?.8:0}))}
  sunk(m,g,l,y,ink);face(m,flat(g,0),[[-l/2,y],[l/2,y],[l/2,y+eave],[-l/2,y+eave]],holes,wall,PLAIN);return {g,l}
}
// The walls of a wing with their mouldings; the points go round so that the walls look outwards.
function walls(m,f,points,y,eave,wall,ink,rich,o){
  for(let i=1;i<points.length;i++)front(m,f,points[i-1],points[i],y,eave,wall,ink,rich,o)
  mould(m,f,points,y,PLINTH,ink);mould(m,f,points,y+6.1,BELT,ink);mould(m,f,points,y+eave-.45,CORNICE,ink)
}
// A steep roof between two ends of its ridge line, with chimneys; half is half its width. hip: how far the ridge stays back.
function roof(m,f,p0,p1,half,y,rise,ink,{hip=[half*.5,half*.5],stacks=0,wall='plaster'}={}){
  const [{g,l}]=pieces(f,[p0,p1]),a0=-l/2+hip[0],a1=l/2-hip[1],h=half+.7,s=Math.hypot(h,rise),q=(a,b,v)=>put(g,a,b,y+v),e=l/2
  m.quad(q(-e,h,0),q(e,h,0),q(a1,0,rise),q(a0,0,rise),ink,SHINGLES,l/1,s);m.quad(q(e,-h,0),q(-e,-h,0),q(a0,0,rise),q(a1,0,rise),ink,SHINGLES,l/1,s)
  m.tri(q(e,h,0),q(e,-h,0),q(a1,0,rise),ink,SHINGLES+.1,[0,0],[h*2,0],[h,s]);m.tri(q(-e,-h,0),q(-e,h,0),q(a0,0,rise),ink,SHINGLES+.1,[0,0],[h*2,0],[h,s])
  box(m.posts||m,g,a0,a1,-.16,.16,y+rise-.12,y+rise+.16,ink)
  for(let i=0;i<stacks;i++){const a=a0+(a1-a0)*(i+.5)/stacks,b=i%2?half*.3:-half*.3;box(m,g,a-1.1,a+1.1,b-.45,b+.45,y+rise*.55,y+rise+1.5,wall);box(m,g,a-1.25,a+1.25,b-.6,b+.6,y+rise+1.2,y+rise+1.5,wall)}
}
const spike=(m,g,a,b,y,h,ink)=>{const p=m.posts||m,x=at2(g,a,b);turn(p,...x,y,[[.32,0],[.32,h*.2],[.16,h*.26],[.22,h*.34],[.05,h*.92],[0,h]],ink,6)}
// A house on the roof with a gable of scrolls: tiers of [half its width, height], then a small pediment.
function gable(m,g,a,y,tiers,ink,wall,deep,tile,{rich=true,lights=[],cap=2.6}={}){
  const f=move(g,a,0),at=flat(f,.02),right=[],holes=[];let v=y,p=m.posts||m
  const cornice=(w,h)=>{pull(m,at,[[-w-.1,0],[w+.1,0]],[[0,h-.35],[.2,h-.25],[.45,h],[.45,h+.2],[0,h+.25]],ink,ink)}
  tiers.forEach(([w,h],i)=>{
    const n=lights[i]??Math.max(1,Math.round(w*2/4.6)),d=w*2/n
    for(let k=0;k<n;k++)holes.push(light(m,f,-w+d*(k+.5),v+1,v+Math.min(h-.9,3.7),ink,Math.min(1.05,d*.27),{rich}))
    const next=tiers[i+1]?.[0]??w*.66,o=w-next
    right.push([w,v],[w,v+h]);v+=h
    // The scroll: out of the cornice and up in a hollow curve to the narrower tier.
    if(rich)for(let k=0;k<=6;k++){const t=k/6*Math.PI/2;right.push([w-.15-(o-.15)*Math.sin(t),v+.35+Math.min(tiers[i+1]?.[1]??cap,o*1.5)*.72*(1-Math.cos(t))])}
    if(rich){cornice(w,v);for(const s of [-1,1]){spike(m,f,s*(w-.25),-.2,v+.2,i?2:2.6,ink);const c=at(s*(next+o*.36),v+.95,-.12),r=Math.min(.6,o*.3);range(8,q=>{const t=q/8*tau,u=(q+1)/8*tau,j=(e,k,z)=>put(f,s*(next+o*.36)+k*Math.cos(e),.02+z,v+.85+k*Math.sin(e));p.quad(j(t,r*.5,.2),j(t,r,.2),j(u,r,.2),j(u,r*.5,.2),ink);p.quad(j(t,r,.2),j(t,r,0),j(u,r,0),j(u,r,.2),ink)})}}
  })
  const last=tiers.at(-1)[0]*(rich?.66:1),top=v+(rich?cap:last*.95)
  if(rich)right.push([last,v+cap*.8]);else right.push([last,v])
  const outline=[...right.map(([x,h])=>[x,h]),[0,top+(rich?cap*.42:0)],...[...right].reverse().map(([x,h])=>[-x,h])].filter((q,i,l)=>!i||Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>.03)
  if(rich)holes.push((()=>{const r=oval(0,v+cap*.42,.42,.5,10);reveal(m,at,r,0,.3,ink);shut(m,at,-.42,.42,v+cap*.42-.5,v+cap*.42+.5,.28,'shade');return r})())
  face(m,at,outline,holes,wall,PLAIN)
  // Its thickness, its back, the pediment and the point on top.
  outline.forEach(([x,h],i)=>{const [u,w]=outline[(i+1)%outline.length];if(Math.abs(h-y)<.01&&Math.abs(w-y)<.01)return;m.quad(at(x,h,0),at(x,h,.55),at(u,w,.55),at(u,w,0),ink)})
  if(rich){pull(m,at,[[-last-.35,0],[0,cap*.55],[last+.35,0]],[[0,v+cap*.8],[.5,v+cap*.8+.05],[.5,v+cap*.8+.32],[0,v+cap*.8+.38]],ink,ink);box(m,f,-last-.35,last+.35,-.5,.4,v+cap*.68,v+cap*.8,ink);spike(m,f,0,-.2,top+cap*.42,2.4,ink)}
  // The body behind: its side walls and a roof of its own that runs back into the great one.
  const [w0,h0]=tiers[0],ridge=rich?Math.min(top-.6,y+h0+w0*1.5):top-.1,k=w0-.1,q=(x,b,h)=>put(f,x,-b,h),s=Math.hypot(k,ridge-y-h0)
  m.quad(q(w0,0,y),q(w0,deep,y),q(w0,deep,y+h0),q(w0,0,y+h0),wall);m.quad(q(-w0,deep,y),q(-w0,0,y),q(-w0,0,y+h0),q(-w0,deep,y+h0),wall)
  m.quad(q(w0+.1,.4,y+h0),q(w0+.1,deep,y+h0),q(0,deep,ridge),q(0,.4,ridge),tile,SHINGLES,deep,s);m.quad(q(-w0-.1,deep,y+h0),q(-w0-.1,.4,y+h0),q(0,.4,ridge),q(0,deep,ridge),tile,SHINGLES,deep,s)
}
const dormer=(m,g,a,y,ink,wall,tile,rich)=>gable(m,g,a,y,[[1.55,3.1]],ink,wall,5,tile,{rich,lights:[1],cap:1.3})

const copper=[.27,.38,.33],lathe=(m,x,z,rows,n)=>{for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink,bays]=rows[i];drum(m,x,z,r0,r1,y0,y1,ink,n,bays?BLOCKS:0,bays||n,y1/.62,y0/.62)}}
// Eight frames round a point, one for each side of a tower, and the openings of one storey.
const around=(f,a,b,r,n=8,t0=0)=>range(n,i=>{const t=t0+i/n*tau;return turned(move(f,a+r*Math.sin(t)*-1,b+r*Math.cos(t)),t)})
function storey(m,sides,l,y0,y1,ink,hole,deep=.5,filled=true,open=()=>true){
  sides.forEach((g,i)=>{
    const at=flat(g,0),r=hole&&open(i)?hole(g):null;face(m,at,[[-l/2,y0],[l/2,y0],[l/2,y1],[-l/2,y1]],r?[r]:[],ink)
    if(!r)return
    reveal(m,at,r,0,deep,ink);const x=Math.max(...r.map(q=>q[0])),v=r.map(q=>q[1]);if(filled)glass(m,at,0,x,Math.min(...v),Math.max(...v),deep*.8)
  })
}
const ringed=(m,f,a,b,r,y,rows,ink,n=8)=>{const e=range(n+1,i=>{const t=(i-.5)/n*tau;return [a-r/Math.cos(Math.PI/n)*Math.sin(t),b+r/Math.cos(Math.PI/n)*Math.cos(t)]});mould(m,f,[...e].reverse(),y,rows,ink)}
// A round tower at a corner of the front, with a balcony at the height of the eaves, an open storey, a dome and a lantern.
function corner(m,f,a,b,y,ink){
  const [x,z]=at2(f,a,b),p=m.posts||m,n=12,r=3.5,w=l=>2*l*Math.tan(Math.PI/n),up=around(f,a,b,r,n)
  box(m,f,a-4.2,a+4.2,b-4.2,b+4.2,y-skirt,y+6.4,ink,ink,BLOCKS,1.5,.62);mould(m,f,[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[a+u*4.2,b+v*4.2]),y+6.1,BELT,ink)
  for(const g of around(f,a,b,4.22,4)){const at=flat(g,0),q=arched(0,1.05,y+1.6,y+5);shut(m,at,-1.05,1.05,y+1.6,y+4,-.02,[.2,.2,.2]);p.quad(...[[-1.35,y+5.1],[1.35,y+5.1],[1.35,y+5.5],[-1.35,y+5.5]].map(([u,v])=>at(u,v,-.15)),ink)}
  storey(m,up,w(r),y+6.4,y+12,ink,()=>square(0,.62,y+7.7,y+11),.4,true,i=>i%2===0);storey(m,up,w(r),y+12,y+EAVE,ink,()=>arched(0,.62,y+12.9,y+17),.4,true,i=>i%2===0)
  // Blocks that stand out and in, one course after the other.
  for(let v=y+6.9,k=0;v<y+EAVE-1;v+=1.24,k++)for(const i of [1,3,5,7,9,11]){box(p,up[i],-.7,.7,-.1,.16,v,v+.6,ink)}
  const g0=y+EAVE-.2;lathe(m,x,z,[[r,g0-1.4],[r+1.15,g0-.1,ink],[r+1.25,g0+.2,ink],[r-.2,g0+.25,ink]],24)
  drum(p,x,z,r+1.05,r+1.05,g0+.2,g0+1.05,ink,24,OPEN,52,1);lathe(m,x,z,[[r+.9,g0+1.05],[r+1.2,g0+1.05,ink],[r+1.2,g0+1.25,ink],[r+.9,g0+1.27,ink]],24)
  storey(m,up,w(r),g0,y+22.6,ink,()=>square(0,.55,y+19.6,y+21.7),.4,true,i=>i%2===0);ringed(m,f,a,b,r,y+22.4,BELT,ink,n)
  storey(m,up,w(r),y+22.6,y+28.4,ink,()=>arched(0,.6,y+23.9,y+27.3),.9,true,i=>i%2===0);for(const i of [1,3,5,7,9,11])for(const e of [-.55,.55])column(m,...at2(up[i],e,.22),.17,y+23.3,y+28,ink,7,true)
  ringed(m,f,a,b,r,y+28.4,CORNICE,ink,n);const t=y+28.8
  lathe(m,x,z,[[r+.6,t-.3],[r+.35,t+.4,copper],[r+.1,t+1.6,copper],[r*.86,t+2.8,copper],[r*.62,t+3.9,copper],[r*.4,t+4.5,copper],[1.35,t+5,copper],[1.35,t+5.5,copper]],24)
  for(const g of around(f,a,b,r+.15,4,Math.PI/4)){const c=range(10,i=>i/10*tau);c.forEach((e,i)=>{const u=c[(i+1)%10]+(i===9?tau:0),q=(o,k,d)=>put(g,k*Math.cos(o),d,t+1.7+k*Math.sin(o));p.quad(q(e,.42,.35),q(e,.68,.35),q(u,.68,.35),q(u,.42,.35),ink);p.quad(q(e,.68,.35),q(e,.68,-.8),q(u,.68,-.8),q(u,.68,.35),copper)});p.quad(...[[-.42,-.42],[.42,-.42],[.42,.42],[-.42,.42]].map(([u,v])=>put(g,u,.3,t+1.7+v)),'shade')}
  spirelet(m,x,z,t+5.5,1.1,ink)
}
// Lantern of small columns, onion and point: 13 metres for the size of 1.1.
function spirelet(m,x,z,y,s,ink){
  const k=s/1.1,v=h=>y+h*k,c=copper
  for(let i=0;i<8;i++){const t=(i+.5)/8*tau;turn(m,x+1.05*k*Math.cos(t),z+1.05*k*Math.sin(t),y,[[.14*k,0],[.1*k,2.5*k]],ink,5)}drum(m,x,z,.45*k,.45*k,y,v(2.5),'shade',8)
  lathe(m,x,z,[[1.2*k,v(2.4)],[1.5*k,v(2.6),c],[1.5*k,v(2.8),c],[1.25*k,v(3.3),c],[1.2*k,v(4),c],[.75*k,v(4.8),c],[.3*k,v(5.5),c],[.22*k,v(6.4),c],[.42*k,v(6.7),c],[.42*k,v(7),c],[.13*k,v(7.4),c],[.05*k,v(12),c]],14);drum(m,x,z,.24*k,.24*k,v(10),v(10.4),'gilt',8)
}
// A tower of the great court with its winding stairs, whose openings climb with the steps.
function stairs(m,f,a,b,y,ink,rich){
  const r=3.4,n=8,l=2*r*Math.tan(Math.PI/n),sides=around(f,a,b,r,n),[x,z]=at2(f,a,b)
  for(let k=0;k<4;k++){const y0=y+k*5.6-(k?0:.1),y1=y+(k+1)*5.6;storey(m,sides,l,y0,y1,ink,rich?g=>{const d=.35;return [[-.8,y0+1.6-d],[.8,y0+1.6+d],[.8,y0+3.9+d],[-.8,y0+3.9-d]]}:()=>square(0,.7,y0+1.6,y0+3.8),.5,true,i=>(i+k)%2===0);if(rich){for(const g of sides)column(m,...at2(g,-l/2,.02),.2,y0+.4,y1-.2,ink,7,true);ringed(m,f,a,b,r,y1-.4,BELT,ink,n)}}
  const t=y+22.4,o=ink;storey(m,sides,l,t,t+3.6,o,()=>square(0,.6,t+.9,t+2.7));ringed(m,f,a,b,r,t+3.6,CORNICE,o,n)
  for(const g of sides)sunk(m,g,l,y,o)
  lathe(m,x,z,[[r+.7,t+3.7],[r+.2,t+4.6,copper],[r*.8,t+6,copper],[r*.45,t+7,copper],[1,t+7.5,copper]],16);spirelet(m,x,z,t+7.4,.75,o)
}
// The Hausmannsturm: a square foot, eight sides from the roofs on, a gallery, and Wolf Caspar von Klengel's helmet of 1676.
function high(m,f,a,b,y,h,ink){
  const [x,z]=at2(f,a,b),p=m.posts||m,H=7.5,C=4.4,k=Math.SQRT2-1,n=8
  const plan=(e,c)=>[[-c,e],[c,e],[e,c],[e,-c],[c,-e],[-c,-e],[-e,-c],[-e,c],[-c,e]].map(([u,v])=>[a+u,b+v]),out=(o)=>plan(H+o,C+o*k)
  box(m,f,a-H,a+H,b-H,b+H,y-skirt,y+24,ink,null,BLOCKS,1.5,.62)
  // Where the square becomes eight-sided its corners slope away.
  for(const [i,{g,l}] of pieces(f,plan(H,C)).entries()){
    const at=flat(g,0),great=i%2===0,clock=great,lower=[]
    if(great){m.quad(at(l/2,y+24,0),at(H,y+24,0),at(l/2,y+28.5,0),at(l/2,y+28.5,0),ink);m.quad(at(-H,y+24,0),at(-l/2,y+24,0),at(-l/2,y+28.5,0),at(-l/2,y+28.5,0),ink)}
    else{const e=H-C;m.tri(put(g,-l/2,0,y+28.5),put(g,0,e*Math.SQRT1_2,y+24),put(g,l/2,0,y+28.5),ink);m.tri(put(g,-l/2,0,y+24),put(g,0,e*Math.SQRT1_2,y+24),put(g,-l/2,0,y+28.5),ink);m.tri(put(g,0,e*Math.SQRT1_2,y+24),put(g,l/2,0,y+24),put(g,l/2,0,y+28.5),ink)}
    for(const [v,w] of [[y+26,y+27.8],[y+31.5,y+33.2]])if(!clock||v<y+30){const r=square(0,.6,v,w);lower.push(r);reveal(m,at,r,0,.5,ink);shut(m,at,-.6,.6,v,w,.45,'shade')}
    face(m,at,[[-l/2,y+24],[l/2,y+24],[l/2,y+39],[-l/2,y+39]],lower,ink)
    if(clock){const q=(t,r,o)=>at(r*Math.cos(t),y+35+r*Math.sin(t),-o),N=24;for(let j=0;j<N;j++){const t=j/N*tau,u=(j+1)/N*tau;m.tri(at(0,y+35,-.12),q(t,1.05,.12),q(u,1.05,.12),[.16,.27,.42]);m.quad(q(t,1.05,.13),q(t,1.75,.13),q(u,1.75,.13),q(u,1.05,.13),j%2?[.5,.13,.09]:[.55,.17,.1]);m.quad(q(t,1.75,.13),q(t,1.75,0),q(u,1.75,0),q(u,1.75,.13),ink)}
      for(let j=0;j<12;j++){const t=j/12*tau;p.quad(q(t-.05,1.2,.16),q(t-.05,1.62,.16),q(t+.05,1.62,.16),q(t+.05,1.2,.16),'gilt')}for(const [t,r] of [[2.1,1.3],[.35,.9]])m.quad(q(t+1.57,.07,.17),q(t-1.57,.07,.17),q(t-.05,r,.17),q(t+.05,r,.17),'gilt')}
    // Consoles under the gallery and its openwork railing.
    const wide=Math.round(l/.95);for(let j=0;j<wide;j++){const u=-l/2+l*(j+.5)/wide;box(p,g,u-.2,u+.2,0,.6,y+38.7,y+39.5,ink);box(p,g,u-.2,u+.2,0,1.05,y+39.5,y+40,ink)}
    const G=move(g,0,1.1),L=l+2.2*k;box(m,G,-L/2,L/2,-1.3,.1,y+40,y+40.35,ink);m.quad(put(G,-L/2,0,y+40.35),put(G,L/2,0,y+40.35),put(G,L/2,0,y+41.35),put(G,-L/2,0,y+41.35),ink,OPEN,Math.round(L/.45),1);box(m,G,-L/2,L/2,-.16,.1,y+41.3,y+41.55,ink);box(m,G,-L/2-.18,-L/2+.18,-.22,.18,y+40.2,y+41.85,ink)
    // The storey of the bells: a window, and above it a round-headed opening in a rich frame.
    const low=square(0,1,y+42.6,y+46.2),up=arched(0,1.25,y+48,y+52.4);reveal(m,at,low,0,.6,ink);glass(m,at,0,1,y+42.6,y+46.2,.5);reveal(m,at,up,0,.7,ink);shut(m,at,-1.25,1.25,y+48,y+52.4,.65,'shade')
    face(m,at,[[-l/2,y+40],[l/2,y+40],[l/2,y+55],[-l/2,y+55]],[low,up],ink)
    for(let j=0;j<6;j++)p.quad(at(-1.2,y+48.2+j*.62,.55),at(1.2,y+48.2+j*.62,.55),at(1.2,y+48.65+j*.62,.3),at(-1.2,y+48.65+j*.62,.3),'timber')
    for(const e of [-1,1]){box(p,g,e*(l/2-.55)-.45,e*(l/2-.55)+.45,-.1,.3,y+41.6,y+54,ink);box(p,g,e*1.2-.18,e*1.2+.18,0,.2,y+42.4,y+46.6,ink)}
    for(let j=0;j<7;j++){const t=j/7*Math.PI,u=(j+.8)/7*Math.PI,c=(e,r)=>at(r*Math.cos(e),y+51.15+r*Math.sin(e),-.28),o=j%2?2:1.75;m.quad(c(t,1.25),c(t,o),c(u,o),c(u,1.25),ink);p.quad(c(t,o),at(o*Math.cos(t),y+51.15+o*Math.sin(t),0),at(o*Math.cos(u),y+51.15+o*Math.sin(u),0),c(u,o),ink)}
    for(let j=0;j<5;j++){const u=(j-2)*l/5.2;box(p,g,u-.22,u+.22,0,.55,y+53.3,y+54.5,ink)}
    // Round windows in the dome.
    const T=Math.PI/14;range(14,j=>{const t=j*2*T,u=t+2*T,c=(e,r,o)=>put(g,r*Math.cos(e),o,y+58.4+r*Math.sin(e));m.quad(c(t,.7,.95),c(t,1.15,.95),c(u,1.15,.95),c(u,.7,.95),'gilt');m.quad(c(t,1.15,.95),c(t,1.15,-1),c(u,1.15,-1),c(u,1.15,.95),copper);m.tri(put(g,0,.9,y+58.4),c(t,.7,.9),c(u,.7,.9),'shade')})
  }
  mould(m,f,plan(H,C),y+24,[[0,-.3],[.2,-.2],[.2,.1],[0,.2]],ink);mould(m,f,plan(H,C),y+46.7,BELT,ink);mould(m,f,plan(H,C),y+55,[[0,-1.6],[.15,-1.5],[.15,-.5],[.6,-.2],[1.2,.2],[1.3,.6],[-.3,.7]],ink)
  // The dome with its eight ribs, the open lantern, the bulb and the needle.
  const helm=[[.95,55.6],[.75,56.6],[.35,58.6],[-.5,60.4],[-1.9,62],[-3.3,63],[-4,63.3]].map(([o,v])=>[out(o),y+v])
  for(let i=1;i<helm.length;i++)for(let j=0;j<8;j++){const [A,v]=helm[i-1],[B,w]=helm[i],q=(c,e)=>put(f,...c,e);m.quad(q(A[j],v),q(A[j+1],v),q(B[j+1],w),q(B[j],w),copper)}
  const R=3.1,L=2*R*Math.tan(Math.PI/n),S=around(f,a,b,R,n);storey(m,S,L,y+63,y+65.6,ink);ringed(m,f,a,b,R,y+65.2,BELT,ink);storey(m,S,L,y+65.6,y+72,ink,()=>arched(0,.72,y+66.4,y+71),.5,false);for(const g of S){column(m,...at2(g,-L/2,.15),.24,y+66,y+71.5,ink,7,true);turn(m,...at2(g,L/2,.35),y+71.9,[[0,0],[.42,.4],[0,.85]],'gilt',7)}
  ringed(m,f,a,b,R,y+72.2,[[0,-.6],[.2,-.5],[.7,0],[.8,.4],[-.3,.5]],ink);lid(m,{ring:range(8,i=>{const t=i/8*tau;return [x+R*Math.cos(t),z+R*Math.sin(t)]})},y+65.7,'shade')
  lathe(m,x,z,[[R+1,y+72.6],[2.6,y+73.6,copper],[1.6,y+75,copper],[1.2,y+75.8,copper],[1.5,y+76.2,copper],[2.35,y+77.2,copper],[2.5,y+78.4,copper],[2.2,y+79.6,copper],[1.3,y+80.4,copper],[.9,y+81.4,copper],[.55,y+85,copper],[.12,y+h-3.6,copper],[.05,y+h,'gilt']],8)
  for(const g of around(f,a,b,2.35,n))p.quad(...[[-.42,77.4],[.42,77.4],[.42,79],[-.42,79]].map(([u,v])=>put(g,u,.12,y+v)),'shade')
  drum(m,x,z,.35,.35,y+h-3.8,y+h-3.2,'gilt',8);box(m,f,a-.9,a+1.1,b-.05,b+.05,y+h-2.2,y+h-1.6,'gilt')
}

export function schloss(m,f,y,h,ink,{rich=true}={}){
  const wall=rich?PAINT:'plaster',tile=TILE,stone=rich?ink:'sandstone'
  const wing=(p,o={})=>walls(m,f,p,y,o.eave||EAVE,wall,stone,rich,o)
  // Along the line from p to q: gables and dormers, at metres from its middle.
  const over=(p,q,list,eave=EAVE,deep=6)=>{const [{g}]=pieces(f,[p,q]);for(const [a,kind] of list)kind?gable(m,g,a,y+eave,kind,stone,wall,deep,tile,{rich}):dormer(m,g,a,y+eave,stone,wall,tile,rich)}
  const LARGE=[[9,4.7],[5.2,4.6]],END=[[5.5,7.4],[3.1,4.6]],MID=[[4.9,4.4],[2.7,4.2]],SMALL=[[3.6,4],[2,3.4]]
  // West wing towards Theaterplatz and the wing beside the great tower.
  const W=[[50.6,-56.4],[-17,-55.2]],N=[[52,-8.4],[50.6,-56.4]]
  wing([[52,-8.4],[50.6,-56.4],[-17,-55.2],[-17,-34.9],[-28.6,-34.6],[-28.6,-13.4]]);over(...W,[[-28.4,END],[28.2,MID],[0,LARGE],[-17.6,0],[-12.4,0],[12.6,0],[17.6,0]]);over(...N,[[18.5,END],[-9.5,MID],[-18.5,0],[-.5,0],[5,0]])
  over([-17,-55.2],[-17,-34.9],[[4,END]]);over([-28.6,-34.6],[-28.6,-13.4],[[4.5,SMALL],[-5,SMALL]])
  roof(m,f,[-17,-45],[50.7,-45.4],10.6,y+EAVE,RIDGE-EAVE,tile,{stacks:5,wall});roof(m,f,[44.7,-56],[44.7,-6],6.9,y+EAVE,RIDGE-EAVE,tile,{hip:[6,0],stacks:2,wall});roof(m,f,[-16.5,-34.5],[-16.5,-6],12,y+EAVE,RIDGE-EAVE,tile,{hip:[0,6],stacks:2,wall})
  // The great tower, the wing beyond it and the one along Schloßstraße.
  high(m,f,46.2,.1,y,h,stone)
  wing([[-3.5,45.2],[41,52.6]]);wing([[53.8,52.2],[52.6,8.2]]);wing([[-33,42.3],[-3.5,43.3],[-3.5,45.2]]);over([53.8,52.2],[52.6,8.2],[[-11.2,MID],[9.2,MID],[-1,0],[17.4,0]]);over([-3.5,45.2],[41,52.6],[[-16.5,MID],[16.8,MID],[-7,0],[0,0],[7,0]])
  roof(m,f,[46.2,7],[47,52.5],6.8,y+EAVE,RIDGE-EAVE,tile,{hip:[0,5],stacks:3,wall});roof(m,f,[-6,37.4],[46,45.6],7.4,y+EAVE,RIDGE-EAVE,tile,{hip:[4,5],stacks:3,wall})
  // The great court: its walls, a gallery, gables, and stairs in the corners.
  const court=[[38,-34],[-4,-33.4],[-3.4,29],[38.6,35.8],[39,8],[37.9,8],[37.9,-8.4],[38,-34]].reverse();wing(court);over([-3.4,29],[-4,-33.4],[[14.8,MID],[-1.6,MID],[-18,MID]].map(([a,k])=>[-a,k]),EAVE,3);over([-4,-33.4],[38,-34],[[0,LARGE],[-15,0],[15,0]]);over([38,-34],[37.9,-8.4],[[0,MID]]);over([39,8],[38.6,35.8],[[0,MID]]);over([38.6,35.8],[-3.4,29],[[2,MID],[-8,0],[12,0]])
  roof(m,f,[-9.2,-34],[-8.8,38],5.4,y+EAVE,7,tile,{hip:[0,0],wall})
  for(const [a,b] of [[-2.6,-31],[35.2,-31.2],[36.2,31.2],[-.4,26.7]])stairs(m,f,a,b,y,stone,rich)
  // The southern part: older houses round two small courts, with two round towers.
  const S=21.1,o={eave:S,floors:[[2,4.6],[7.6,10.6],[12,15],[16.6,19.2]]}
  wing([[-28.6,-13.4],[-43,-13.4],[-43,-14.4],[-54,-14.8]],o);wing([[-61,-7],[-65.4,37]],o);wing([[-61,44.2],[-33,42.3]],o);wing([[-14.6,-5],[-33,-5],[-33,33],[-14.6,33],[-14.6,-5]].reverse(),o);wing([[-43,4.4],[-48,4.4],[-51,28.4],[-43,29],[-43,4.4]].reverse(),o)
  roof(m,f,[-56.6,-6],[-58.6,36],6.6,y+S,8.4,tile,{stacks:3,wall});roof(m,f,[-56,36.6],[-3,38.4],5.8,y+S,8.2,tile,{hip:[3,3],stacks:3,wall});roof(m,f,[-38,-13],[-38,38],5,y+S,7,tile,{hip:[3,3],stacks:2,wall});roof(m,f,[-55,-9.4],[-9,-9.4],4.6,y+S,7,tile,{hip:[3,3],stacks:2,wall})
  over([-61,-7],[-65.4,37],[[-12,SMALL],[0,SMALL],[12,SMALL]],S);over([-61,44.2],[-33,42.3],[[-2,SMALL],[8,SMALL]],S)
  for(const [a,b] of [[-56.4,-10.6],[-62.1,40]]){const [x,z]=at2(f,a,b),up=around(f,a,b,4.6,12),l=2*4.6*Math.tan(Math.PI/12);for(const [v0,v1,q] of [[0,6.4,[2,4.6]],[6.4,12,[7.6,10.6]],[12,18.4,[12.9,16]]])storey(m,up,l,y+v0,y+v1,stone,()=>square(0,.7,y+q[0],y+q[1]),.4,true,i=>i%2===0);for(const g of up)sunk(m,g,l,y,stone);for(const v of [6,12,18])ringed(m,f,a,b,4.6,y+v,BELT,stone,12);lathe(m,x,z,[[5.3,y+18.6],[5,y+19.8,copper],[4.2,y+21.8,copper],[2.8,y+23.4,copper],[1.2,y+24.4,copper]],24);spirelet(m,x,z,y+24.4,.9,stone)}
  if(rich){corner(m,f,51,-56.6,y,stone);corner(m,f,-17.8,-55.7,y,stone)}
}
// The Georgenbau with the gate from the bridge into the town, rebuilt from 1899 to 1901.
export function georgenbau(m,f,y,ink,{rich=true}={}){
  const e=move(f,5.7,0),wall=rich?PAINT:'plaster',tile=TILE,stone=rich?ink:'sandstone',G=22.6,q=[[-21.2,11.6],[9.8,11.6],[9.8,-11.6],[-21.2,-11.6]],gate=(a,k)=>k<2&&Math.abs(a)<4.6,floor=[[1.9,4.7],[8,11.2],[13,16.2],[18,20.8]]
  walls(m,e,[q[0],q[1]],y,G,wall,stone,rich,{floors:floor});walls(m,e,[q[2],q[3]],y,G,wall,stone,rich,{floors:floor})
  for(const [p0,p1] of [[q[1],q[2]],[q[3],q[0]]]){
    const [{g,l}]=pieces(e,[p0,p1]),at=flat(g,0),arch=arched(0,2.9,y+.02,y+7),holes=[arch],n=5,d=l/n;reveal(m,at,arch,0,4,stone);shut(m,at,-2.9,2.9,y,y+7,4,'shade')
    for(const [k,[v,w]] of floor.entries())for(let i=0;i<n;i++){const a=-l/2+d*(i+.5);if(!gate(a,k))holes.push(light(m,g,a,y+v,y+w,stone,1.2,{rich,crown:k===2?.8:0}))}
    face(m,at,[[-l/2,y],[l/2,y],[l/2,y+G],[-l/2,y+G]],holes,wall,PLAIN);sunk(m,g,l,y,stone);mould(m,e,[p0,p1],y+G-.45,CORNICE,stone);mould(m,e,[p0,p1],y+12,BELT,stone)
    for(const s of [-1,1]){for(const u of [3.7,4.9])column(m,...at2(g,s*u,.5),.36,y+1.2,y+7.6,stone,10,true);box(m,g,s*4.3-1.1,s*4.3+1.1,0,1.1,y-skirt,y+1.2,stone);if(rich)statue(m.posts||m,...at2(g,s*4.3,.6),y+8.5,2.4,stone,{fine:true,turn:Math.atan2(g.ux,g.uz)+Math.PI/2})}
    box(m,g,-5.6,5.6,0,1.15,y+7.6,y+8.5,stone);gable(m,g,0,y+G,rich?[[10.2,5],[6,4.6],[3.2,3.6]]:[[6,4]],stone,wall,6,tile,{rich,cap:3})
  }
  roof(m,e,[-20.8,0],[9.4,0],11.4,y+G,34.7-G,tile,{hip:[0,0],stacks:2,wall})
  if(rich){const [x,z]=at2(e,.6,0);storey(m,around(e,.6,0,2.4,8),2*2.4*Math.tan(Math.PI/8),y+33.5,y+38,copper,()=>arched(0,.55,y+35,y+37.4));lathe(m,x,z,[[3,y+38],[2.6,y+39,copper],[1.5,y+40.4,copper],[1.1,y+40.9,copper]],8);spirelet(m,x,z,y+40.8,.8,copper);corner(m,e,10.2,-11.8,y,stone)}
}
