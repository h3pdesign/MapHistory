import {BLOCKS,OPEN,box,column,hip,horse,lid,pediment,put,side,back,skirt,statue} from './cityModel.js'
import {tau,move,turned,range,arched,square,face,reveal,glass,flat,pull,turn,balusters,pieces,arc} from './stonework.js'

// Gottfried Semper's two great buildings beside the Zwinger: the gallery of 1847 to 1855 and the second opera house of 1871 to
// 1878. Plans and heights of the bodies follow the state survey's 3D model (GeoSN, LoD2); storeys, bays and ornaments were read
// in postcards of 1906 to 1911 and photographs of 2023.
const raised=(rows,y)=>rows.map(([o,v,own])=>[o,v+y,own])
const at2=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
// Mouldings: a plinth, a string between two storeys, a great cornice. The numbers are metres out and up from their foot.
const PLINTH=[[0,-.6],[.35,-.6],[.35,.7],[.2,.9],[0,.95]],STRING=[[0,0],[.12,.05],[.12,.45],[.45,.65],[.45,.9],[0,1]],ATTIC=[[0,0],[.15,.1],[.15,.5],[.5,.8],[.55,1.1],[-.2,1.15]],CORNICE=[[0,0],[.1,.05],[.1,.5],[.05,.55],[.05,1.1],[.3,1.2],[.75,1.5],[.85,1.75],[.85,1.95],[-.3,2]]
const PATINA=[.25,.29,.25],DOOR=[.4,.21,.13]
// What stands between two windows: rough piers, pilasters, or half columns in pairs.
function between(m,g,a,y0,y1,ink,kind,w=.4){
  const p=m.posts||m
  if(kind==='rough'){box(m,g,a-w-.15,a+w+.15,-.1,.22,y0,y1,ink,null,BLOCKS,1.5,.62);return}
  for(const s of kind==='twin'?[-1,1]:[0]){
    const c=a+s*(w+.12)
    if(kind==='pilaster'){box(m,g,c-w,c+w,-.1,.25,y0,y1-.6,ink,null);box(p,g,c-w*1.25,c+w*1.25,-.1,.38,y1-.6,y1,ink)}
    else column(m,...at2(g,c,.3),w*.8,y0,y1,ink,8,true)
  }
}
// One storey of a wall, n bays of windows or doors with what stands between them.
function storey(m,g,l,y0,y1,ink,n,{foot,head,w,kind='pilaster',flatHead=false,rail=false,door=false,ends=true,order=.4,ornament=true,open=false}){
  const at=flat(g,0),p=m.posts||m,d=l/n,holes=[]
  for(let i=0;i<n;i++){
    const a=-l/2+d*(i+.5),r=flatHead?square(a,w,foot,head):arched(a,w,foot,head);holes.push(r);reveal(m,at,r,0,.5,ink)
    if(door){const q=head-w-.35;m.quad(at(a-w,foot,.42),at(a+w,foot,.42),at(a+w,q,.42),at(a-w,q,.42),DOOR);box(m,g,a-w,a+w,-.45,-.1,q,q+.35,ink);glass(m,at,a,w,q+.3,head,.4)}
    else if(!open)glass(m,at,a,w,foot,head,.42)
    // Rough storeys have an arch of single stones round each opening.
    if(kind==='rough'){const k=9,q=(t,o,v)=>at(a+o*Math.cos(t/k*Math.PI),head-w+o*Math.sin(t/k*Math.PI),v);for(let j=0;j<k;j++){const t0=j+.05,t1=j+.95,o=w+(j%2?.6:.85),z=-.2;m.quad(q(t0,w,z),q(t0,o,z),q(t1,o,z),q(t1,w,z),ink);p.quad(q(t0,o,z),q(t0,o,0),q(t1,o,0),q(t1,o,z),ink);p.quad(q(t1,w,z),q(t1,w,0),q(t0,w,0),q(t0,w,z),ink);p.quad(q(t0,w,z),q(t0,w,0),q(t0,o,0),q(t0,o,z),ink);p.quad(q(t1,o,z),q(t1,o,0),q(t1,w,0),q(t1,w,z),ink)}continue}
    if(!ornament)continue
    if(flatHead)for(const [x0,x1,v0,v1,o] of [[a-w-.25,a-w,foot,head,.14],[a+w,a+w+.25,foot,head,.14],[a-w-.35,a+w+.35,head,head+.35,.24]])box(p,g,x0,x1,0,o,v0,v1,ink)
    else{
      const out=arched(a,w+.28,head-w,head+.28).slice(1),in_=r.slice(1).map(([x,v],k)=>k?[x,v]:[x,head-w]);for(let k=1;k<out.length;k++)p.quad(at(...out[k-1],-.12),at(...out[k],-.12),at(...in_[k],-.12),at(...in_[k-1],-.12),ink)
      box(p,g,a-.2,a+.2,0,.34,head-.1,head+.5,ink)
    }
    if(rail){box(m,g,a-w,a+w,-.1,.3,foot-1.05,foot-.85,ink);m.quad(at(a-w,foot-.85,-.2),at(a+w,foot-.85,-.2),at(a+w,foot-.05,-.2),at(a-w,foot-.05,-.2),ink,OPEN,Math.round(w*4.4),1);box(m,g,a-w,a+w,-.1,.35,foot-.05,foot+.12,ink)}
  }
  face(m,at,[[-l/2,y0],[l/2,y0],[l/2,y1],[-l/2,y1]],holes,ink)
  if(kind)for(let i=ends?0:1;i<=(ends?n:n-1);i++)between(m,g,-l/2+d*i,y0,y1,ink,kind,order)
}
// A railing of balusters on the edge of a roof, with posts.
function rail(m,g,l,y,ink,gap=5){
  const at=flat(g,0),n=Math.max(1,Math.round(l/gap));box(m,g,-l/2,l/2,-.4,.05,y,y+.25,ink)
  m.quad(at(-l/2,y+.25,.05),at(l/2,y+.25,.05),at(l/2,y+1,.05),at(-l/2,y+1,.05),ink,OPEN,Math.round(l/.42),1);m.quad(at(l/2,y+.25,.3),at(-l/2,y+.25,.3),at(-l/2,y+1,.3),at(l/2,y+1,.3),ink,OPEN,Math.round(l/.42),1)
  box(m,g,-l/2,l/2,-.45,.12,y+1,y+1.2,ink);for(let i=0;i<=n;i++){const a=-l/2+l*i/n;box(m,g,Math.max(-l/2,a-.35),Math.min(l/2,a+.35),-.46,.14,y,y+1.25,ink)}
}
// A moulding along a line of walls, mitred where it turns. The wall looks to the right of its line.
function mould(m,f,points,y,rows,ink){
  const n=points.length,shut=Math.hypot(points[0][0]-points[n-1][0],points[0][1]-points[n-1][1])<.01
  const look=points.slice(1).map(([a,b],i)=>{const [c,d]=points[i],l=Math.hypot(a-c,b-d);return [(d-b)/l,(a-c)/l]})
  const out=points.map((_,i)=>{const p=look[i-1]||(shut?look[n-2]:look[0]),q=look[i]||(shut?look[0]:p),k=1+p[0]*q[0]+p[1]*q[1];return [(p[0]+q[0])/k,(p[1]+q[1])/k]})
  pull(m,(i,v,deep)=>put(f,points[i][0]-out[i][0]*deep,points[i][1]-out[i][1]*deep,v),points.map((_,i)=>[i,0]),raised(rows,y),ink,ink)
}
const sunk=(m,g,l,y,ink)=>m.quad(put(g,-l/2,.05,y-skirt),put(g,l/2,.05,y-skirt),put(g,l/2,.05,y),put(g,-l/2,.05,y),ink,BLOCKS,l/1.5,skirt/.62)
// A niche with a figure, on a storey without windows.
function niche(m,g,a,foot,head,w,ink){
  const at=flat(g,0),r=arched(a,w,foot,head),deep=.75;reveal(m,at,r,0,deep,ink);m.quad(at(a-w,foot,deep),at(a+w,foot,deep),at(a+w,head,deep),at(a-w,head,deep),ink)
  const [x,z]=at2(g,a,-.25);statue(m.posts||m,x,z,foot,(head-foot)*.8,ink,{fine:true,turn:Math.atan2(g.ux,g.uz)+Math.PI/2});return r
}
export function semperoper(m,f0,y,h,ink){
  const f=move(f0,0,.5),p=m.posts||m,C=10,R=31,deg=180/Math.PI,ground={foot:.35,head:6.7,w:1.1,door:true,kind:'rough'},upper={foot:10.6,head:15.1,w:1.15,kind:'twin',rail:true,order:.38}
  const low=[y,y+8.6],up=[y+9.5,y+15.6],top=y+17.5
  const wall=(g,l,n,{a={},b={},plain=false}={})=>{
    sunk(m,g,l,y,ink);const v=o=>({...o,foot:y+o.foot,head:y+o.head})
    if(plain){for(const [q,foot,head] of [[low,2,6.6],[up,10.9,15]]){const r=niche(m,g,0,y+foot,y+head,.95,ink);face(m,flat(g,0),[[-l/2,q[0]],[l/2,q[0]],[l/2,q[1]],[-l/2,q[1]]],[r],ink)};for(const e of [-1,1])for(const k of [0,1])between(m,g,e*(l/2-.6-k*1.15),y+9.6,y+15.6,ink,'pilaster',.4)}
    else{storey(m,g,l,...low,ink,n,v({...ground,...a}));storey(m,g,l,...up,ink,n,v({...upper,...b}))}
    rail(m,g,l,top,ink)
  }
  // The bent front between the exedra and the corners, five windows on either hand.
  const half=42.6,out=10.4,bow=(r,a0,a1,n)=>arc(C,0,r,a0,a1,n)
  const front=[...bow(R,half,out,5),...bow(R,-out,-half,5)]
  for(const [i,{g,l}] of pieces(f,front).entries())if(i!==5)wall(g,l,1)
  // Corners with niches, the long sides with a row of columns above the drive, and the body behind.
  const corner=[[29.7,32.6],[29.7,23.8],[32.8,21]],rest=[[-34.1,32.3],[1.3,32.3]]
  for(const s of [1,-1]){
    const go=q=>{const r=q.map(([a,b])=>[a,b*s]);return s>0?r:r.reverse()}
    const [c0]=pieces(f,go(corner.slice(0,2)));wall(c0.g,c0.l,1,{plain:true});const [c1]=pieces(f,go(corner.slice(1)));sunk(m,c1.g,c1.l,y,ink);face(m,flat(c1.g,0),[[-c1.l/2,y],[c1.l/2,y],[c1.l/2,top],[-c1.l/2,top]],[],ink)
    const round=go([[-34.1,15.8],[-34.1,32.3],[29.7,32.6],[29.7,23.8],[32.8,21],...bow(R,half,out,5)]);mould(m,f,round,y+8.55,STRING,ink);mould(m,f,round,y+15.55,CORNICE,ink);mould(m,f,go([[-34.1,15.8],[-34.1,32.3],[1.3,32.3]]),y,PLINTH,ink);mould(m,f,go([[29.7,32.6],[29.7,23.8],[32.8,21]]),y,PLINTH,ink)
    const [b]=pieces(f,go([[1.3,32.6],[29.7,32.6]]));wall(b.g,b.l,7,{b:{kind:null,rail:false}})
    const [r]=pieces(f,go(rest));wall(r.g,r.l,9,{a:{door:false,foot:2.4},b:{kind:'pilaster'}})
    const [q]=pieces(f,go([[-34.1,15.8],[-34.1,32.3]]));wall(q.g,q.l,4,{a:{door:false,foot:2.4},b:{kind:'pilaster'}})
    // The drive: rough arches, a terrace, and eight columns that carry figures.
    const e=s>0?f:back(f),a0=s>0?1.3:-27,a1=s>0?27:-1.3,mid=(a0+a1)/2,d=move(e,mid,42.7),n=5
    storey(m,d,a1-a0,y,y+7.6,ink,n,{foot:y+.02,head:y+6.4,w:1.75,kind:'rough',open:true});mould(m,e,[[a0,33],[a0,42.7],[a1,42.7],[a1,33]],y+7.4,STRING,ink);rail(m,d,a1-a0,y+8.4,ink)
    for(const u of [-1,1]){const w=turned(move(e,mid+u*(a1-a0)/2,37.9),-u*Math.PI/2);storey(m,w,9.6,y,y+7.6,ink,1,{foot:y+.02,head:y+6.5,w:2.1,kind:'rough',open:true});rail(m,w,9.6,y+8.4,ink)}
    box(m,e,a0+.5,a1-.5,32.4,42.2,y+7.6,y+8.4,ink,'terrace');box(m,e,a0+.4,a1-.4,32,42.5,y-skirt,y+.1,ink)
    for(let i=0;i<8;i++){const a=a0+1.2+(a1-a0-2.4)*i/7;column(m,...at2(e,a,34.6),.5,y+8.4,y+15.4,ink,10,true);statue(p,...at2(e,a,34.5),y+18.6,2.6,ink,{fine:true,turn:Math.atan2(e.ux,e.uz)+Math.PI/2})}
    box(m,e,a0,a1,32.4,35.4,y+15.4,y+17.6,ink);mould(m,e,[[a0,33],[a0,35.4],[a1,35.4],[a1,33]],y+15.55,CORNICE,ink);box(m,e,a0,a1,32.4,35.3,y+17.5,y+18.6,ink)
  }
  // The flat roof behind the railing.
  const ring=[...bow(R-.3,half,-half,16),[29.4,-23.6],[29.4,-32.3],[-33.8,-32.3],[-33.8,32.3],[29.4,32.3],[29.4,23.6]].map(([a,b])=>at2(f,a,b));lid(m,{ring},top-.05,'copper')
  // The house of the audience: a second wall, further in, with square windows between pilasters.
  const r2=23.6,q2=[[-20,r2],...bow(r2,90,-90,18).map(([a,b])=>[a,b]),[-20,-r2]],y2=y+25.6
  for(const {g,l} of pieces(f,q2)){
    const n=Math.max(1,Math.round(l/4.1)),at=flat(g,0),holes=[],d=l/n
    for(let i=0;i<n;i++){const a=-l/2+d*(i+.5),r=square(a,.75,y+22.2,y+23.9);holes.push(r);reveal(m,at,r,0,.4,ink);glass(m,at,a,.75,y+22.2,y+23.9,.34);box(p,g,a-1.05,a+1.05,0,.1,y+18.7,y+20.6,ink)}
    face(m,at,[[-l/2,y+17.3],[l/2,y+17.3],[l/2,y2],[-l/2,y2]],holes,ink);for(let i=0;i<=n;i++)between(m,g,-l/2+d*i,y+18.4,y+24.7,ink,'pilaster',.32)
    for(let i=0;i<n;i++){const [x,z]=at2(g,-l/2+d*i,.1);turn(p,x,z,y2+.1,[[.3,0],[.22,.3],[.34,.6],[0,1.1]],ink,6)}
  }
  mould(m,f,q2,y+21,[[0,0],[.18,.1],[.18,.35],[0,.45]],ink);mould(m,f,q2,y+24.6,[[0,0],[.12,.1],[.12,.5],[.5,.8],[.6,1.1],[-.3,1.15]],ink)
  {const n=24,edge=range(n+1,i=>{const t=(90-180*i/n)/deg;return put(f,C+r2*Math.cos(t),r2*Math.sin(t),y2)}),apex=put(f,4.6,0,y+31);for(let i=0;i<n;i++)m.tri(edge[i],edge[i+1],apex,'copper');for(const s of [-1,1]){const a=put(f,-20,s*r2,y2),b=put(f,C,s*r2,y2),c=apex,d=put(f,-20,0,y+31);s>0?m.quad(a,b,c,d,'copper'):m.quad(b,a,d,c,'copper')}}
  // The house of the stage with its great gables, griffins on the corners and lyres on the tops.
  const S=16.6,eave=y+h-6.6
  for(const [g,l,n] of [[turned(move(f,4.6,0),-Math.PI/2),S*2,7],[move(f,-9.2,S),27.6,6],[turned(move(f,-23,0),Math.PI/2),S*2,7],[back(move(f,-9.2,-S)),27.6,6]]){
    storey(m,g,l,y+17,eave,ink,n,{foot:eave-4.4,head:eave-2.2,w:1.15,flatHead:true,kind:'pilaster',ornament:false,order:.45})
  }
  const house=[[4.6,S],[4.6,-S],[-23,-S],[-23,S],[4.6,S]];mould(m,f,house,eave-1.2,[[0,0],[.12,.1],[.12,.6],[.6,1],[.8,1.25],[-.3,1.3]],ink);mould(m,f,house,eave-5.4,STRING,ink)
  pediment(m,f,-24,5.6,-S-1,S+1,eave,5.6,'copper',ink,ink,.9)
  for(const a of [-23.4,5]){turn(p,...at2(f,a,0),eave+5.5,[[.9,0],[.6,.6],[.3,.8]],ink,8);for(const s of [-1,1])m.tri(put(f,a,s*.15,eave+6.2),put(f,a,s*.95,eave+7.7),put(f,a,s*.3,eave+8),PATINA),m.tri(put(f,a,s*.95,eave+7.7),put(f,a,s*.15,eave+6.2),put(f,a,s*.3,eave+8),PATINA);for(const s of [-1,1])horse(p,{...side(f),...(([x,z])=>({x,z}))(at2(f,a-.4,s*S))},eave+.4,1.5,PATINA)}
  // The rooms behind the stage.
  for(const [a,b,n] of [[[-42.6,-15.8],[-42.6,15.8],7],[[-23,-15.7],[-42.6,-15.7],4],[[-42.6,15.7],[-23,15.7],4]]){const [{g,l}]=pieces(f,[a,b]);sunk(m,g,l,y,ink);storey(m,g,l,...low,ink,n,{...ground,door:false,foot:y+2.4,head:y+6.7});storey(m,g,l,...up,ink,n,{...upper,foot:y+10.6,head:y+15.1,kind:'pilaster'});storey(m,g,l,y+16.5,y+24.6,ink,n,{foot:y+19,head:y+22.4,w:1,flatHead:true,kind:'pilaster'});}
  for(const [v,rows] of [[0,PLINTH],[8.55,STRING],[15.55,STRING],[24,CORNICE]])mould(m,f,[[-23,-15.8],[-42.6,-15.8],[-42.6,15.8],[-23,15.8]],y+v,rows,ink)
  hip(m,f,-42.6,-23,-15.8,15.8,y+26,3,'copper')
  // The exedra: two storeys of columns around a gate and a great niche, and Dionysus with four panthers on top.
  const E=6,g=turned(move(f,43.6,0),-Math.PI/2),at=flat(g,0),gate=arched(0,2.2,y+.1,y+6.9),bow_=arched(0,3.1,y+10,y+19.4)
  sunk(m,g,E*2,y,ink);face(m,at,[[-E,y],[E,y],[E,y+8.6],[-E,y+8.6]],[gate],ink);reveal(m,at,gate,0,3,ink);m.quad(at(-2.4,y,3),at(2.4,y,3),at(2.4,y+7,3),at(-2.4,y+7,3),DOOR)
  face(m,at,[[-E,y+8.6],[E,y+8.6],[E,y+20.4],[-E,y+20.4]],[bow_],ink)
  // The niche is a half dome with a door in its foot.
  {const n=10,ringAt=(r,v,k)=>{const t=k/n*Math.PI;return at(-r*Math.cos(t),v,.0+r*Math.sin(t)*.85)};for(let k=0;k<n;k++)m.quad(ringAt(3.1,y+10,k),ringAt(3.1,y+10,k+1),ringAt(3.1,y+16.3,k+1),ringAt(3.1,y+16.3,k),ink);const s=5;for(let j=0;j<s;j++)for(let k=0;k<n;k++){const v=q=>q/s*Math.PI/2,r=q=>3.1*Math.cos(v(q)),w=q=>y+16.3+3.1*Math.sin(v(q));m.quad(ringAt(r(j),w(j),k),ringAt(r(j),w(j),k+1),ringAt(r(j+1),w(j+1),k+1),ringAt(r(j+1),w(j+1),k),(k+j)%2?[.45,.2,.15]:[.6,.53,.42])}
    m.quad(at(-3.1,y+10,0),at(3.1,y+10,0),at(3.1,y+10,2.7),at(-3.1,y+10,2.7),ink);box(p,g,-.9,.9,-2.5,-2.2,y+10,y+13.6,DOOR);box(p,g,-1.3,1.3,-2.5,-2,y+13.6,y+14.1,ink)}
  for(const s of [-1,1]){
    const w=turned(move(f,38.9,s*E),s>0?0:Math.PI),v=flat(w,0);sunk(m,w,9.4,y,ink);const n1=niche(m,w,0,y+2,y+6.6,.9,ink),n2=niche(m,w,0,y+11,y+15.2,.9,ink);face(m,v,[[-4.7,y],[4.7,y],[4.7,y+20.4],[-4.7,y+20.4]],[n1,n2],ink);for(const a of [-3.4,-2.2,2.2,3.4])for(const [y0,y1] of [[1,8.5],[9.6,15.6]])between(m,w,a,y+y0,y+y1,ink,'column',.42)
    for(const a of [3.6,5.1])for(const [y0,y1] of [[1.9,8.5],[10.9,16.6]]){column(m,...at2(g,s*a,.62),.42,y+y0,y+y1,ink,10,true)}
    box(m,g,Math.min(s*2.9,s*5.8),Math.max(s*2.9,s*5.8),0,1.25,y-1,y+1.9,ink);box(m,g,Math.min(s*2.9,s*5.8),Math.max(s*2.9,s*5.8),0,1.25,y+8.5,y+9.9,ink);box(m,g,Math.min(s*3.1,s*5.7),Math.max(s*3.1,s*5.7),0,1.2,y+16.6,y+17.6,ink)
    const [x,z]=at2(g,s*2.9,1.9);box(m,g,s*2.9-.7,s*2.9+.7,1.25,2.7,y-1,y+1.5,ink);statue(p,x,z,y+1.5,2.7,'limestone',{turn:Math.atan2(g.ux,g.uz)+Math.PI/2});statue(p,...at2(g,s*4.4,.7),y+17.6,2.9,ink,{turn:Math.atan2(g.ux,g.uz)+Math.PI/2})
    for(const b of [-.6,-8]){const [u,t]=at2(g,s*5.4,b);box(m,g,s*5.4-.55,s*5.4+.55,b-.55,b+.55,y+22.1,y+23.5,ink);turn(p,u,t,y+23.5,[[.5,0],[.3,.7],[.42,.9],[.2,1.8],[0,2.2]],ink,6)}
  }
  box(m,g,-2.9,2.9,0,1.3,y+8.5,y+8.9,ink);balusters(m,g,-2.9,2.9,1.2,y+8.9,1.1,ink)
  const porch=[[34.2,E],[43.6,E],[43.6,-E],[34.2,-E]];mould(m,f,porch,y+8.55,STRING,ink);mould(m,f,porch,y+20.2,CORNICE,ink);rail(m,g,10,y+22.1,ink);box(m,g,-E,E,-9.4,0,y+21.6,y+22.15,ink,'terrace')
  turn(m,...at2(g,0,-3.4),y+22.1,[[3.3,0],[3.3,.3],[2.9,.5],[2.7,2.2],[3,2.4],[0,2.45]],ink,16)
  const T=y+24.5;for(const a of [-2,-.67,.67,2])horse(m,{...g,...(([x,z])=>({x,z}))(at2(g,a,-1.7+Math.abs(a)*-.2))},T,2.5,PATINA,Math.abs(a)>1?.5:1)
  box(m,g,-1.15,1.15,-5.3,-3.5,T+.5,T+2.2,PATINA);for(const s of [-1,1]){for(let i=0;i<10;i++){const t=q=>q/10*tau,v=q=>put(g,s*1.35,-4.5+.95*Math.cos(t(q)),T+.95+.95*Math.sin(t(q))),o=put(g,s*1.35,-4.5,T+.95);m.tri(o,v(i),v(i+1),PATINA);m.tri(o,v(i+1),v(i),PATINA)}}
  for(const a of [-.45,.5])statue(m,...at2(g,a,-4.3),T+1.4,4,PATINA,{turn:Math.atan2(g.ux,g.uz)+Math.PI/2})
}
// The picture gallery: two storeys of round-headed windows, a gate with three arches in its middle, and a low dome.
export function sempergalerie(m,f,y,ink){
  const p=m.posts||m,low=[y,y+9.6],up=[y+10.5,y+17.4]
  const wall=(g,l,n,{kind='pilaster'}={})=>{
    sunk(m,g,l,y,ink);storey(m,g,l,...low,ink,n,{foot:y+3.4,head:y+8.4,w:1.4,kind:'rough'});storey(m,g,l,...up,ink,n,{foot:y+11.6,head:y+16.6,w:1.45,kind,order:.42,rail:true})
    rail(m,g,l,y+19.3,ink,5.6)
  }
  const yard=(a0,a1,b)=>{const [{g,l}]=pieces(f,[[a0,b],[a1,b]]);return [g,l]},square_=(a0,a1,b)=>{const [{g,l}]=pieces(f,[[a1,b],[a0,b]]);return [g,l]}
  // Which way a line runs decides to which side its wall looks: +b is the yard of the Zwinger, -b the square of the theatre.
  for(const s of [-1,1]){
    const span=(q0,q1)=>s>0?[q0,q1]:[-q1,-q0]
    wall(...yard(...span(7.2,52.9),12.6),8);wall(...square_(...span(8.6,52.9),-10.2),8)
    // The pavilions at the ends stand out on the side of the theatre.
    wall(...square_(...span(52.9,63.4),-11.4),2,{kind:'twin'});wall(...yard(...span(52.9,63.4),12.6),2)
    const [e]=pieces(f,s>0?[[63.4,12.6],[63.4,-11.4]]:[[-63.4,-11.4],[-63.4,12.6]]);wall(e.g,e.l,4)
    // The upper hall with light from above rises behind the railing.
    for(const [g,l] of [yard(...span(7,52.9),6.6),square_(...span(8.6,63),-9.2),yard(...span(52.9,63),7.6)]){const n=Math.round(l/5.7);storey(m,g,l,y+19.2,y+23.2,ink,n,{foot:y+20.7,head:y+22,w:1.5,flatHead:true,ornament:false,kind:'pilaster',order:.35});rail(m,g,l,y+23.7,ink,5.7)}
    {const [q]=pieces(f,s>0?[[63,7.6],[63,-9.2]]:[[-63,-9.2],[-63,7.6]]);storey(m,q.g,q.l,y+19.2,y+23.2,ink,3,{foot:y+20.7,head:y+22,w:1.5,flatHead:true,ornament:false,kind:'pilaster',order:.35});rail(m,q.g,q.l,y+23.7,ink,5.7)}
    const go=r=>s>0?r:r.map(([a,b])=>[-a,b]).reverse(),wing=go([[7.2,12.6],[63.4,12.6],[63.4,-11.4],[52.9,-11.4],[52.9,-10.2],[8.6,-10.2]]);for(const [v,rows] of [[0,PLINTH],[9.55,STRING],[17.35,CORNICE]])mould(m,f,wing,y+v,rows,ink)
    mould(m,f,go([[7,6.6],[52.9,6.6],[52.9,7.6],[63,7.6],[63,-9.2],[8.6,-9.2]]),y+22.6,ATTIC,ink)
    const [r0,r1]=span(6.5,63.4);box(m,f,r0,r1,-11,12.3,y+18.9,y+19.3,ink,'lead');hip(m,f,r0,r1,-9.2,7.2,y+23.6,1.6,'lead');const [t0,t1]=span(12,58);box(m,f,t0,t1,-4.2,2.6,y+23.8,y+26.4,'lead','lead');hip(m,f,t0-.3,t1+.3,-4.5,2.9,y+26.4,1.4,'glass')
  }
  // The middle: a gate like an arch of triumph on both sides.
  for(const [g,l,out] of [[...yard(-7.2,7.2,15.6)],[...square_(-8.6,8.6,-13)]].map(([g,l],i)=>[g,l,i])){
    const at=flat(g,0),great=arched(0,2.3,y+.1,y+8.4),sides=[-1,1].map(s=>arched(s*(l/2-1.95),1,y+.1,y+5.2)),win=arched(0,1.7,y+11.4,y+17);sunk(m,g,l,y,ink)
    face(m,at,[[-l/2,y],[l/2,y],[l/2,y+9.6],[-l/2,y+9.6]],[great,...sides],ink);for(const r of [great,...sides])reveal(m,at,r,0,1.6,ink)
    const nn=[-1,1].map(s=>niche(m,g,s*(l/2-1.95),y+11.8,y+15.6,.85,ink));face(m,at,[[-l/2,y+9.6],[l/2,y+9.6],[l/2,y+23.4],[-l/2,y+23.4]],[win,...nn],ink);reveal(m,at,win,0,.6,ink);glass(m,at,0,1.7,y+11.4,y+17,.5)
    for(const s of [-1,1])for(const a of [2.95,l/2-.45]){for(const [y0,y1] of [[1.6,9.5],[11.2,18.4]])column(m,...at2(g,s*a,.55),.42,y+y0,y+y1,ink,10,true);box(m,g,s*a-.6,s*a+.6,0,1.15,y-1,y+1.6,ink);box(m,g,s*a-.6,s*a+.6,0,1.15,y+9.5,y+11.2,ink);box(m,g,s*a-.6,s*a+.6,0,1.1,y+18.4,y+20.3,ink);statue(p,...at2(g,s*a,.6),y+20.3,2.7,ink,{turn:Math.atan2(g.ux,g.uz)+Math.PI/2})}
    box(p,g,-3.2,3.2,.02,.14,y+20.6,y+22.4,ink);rail(m,g,l,y+23.7,ink);const porch=out?[[8.6,-10.2],[8.6,-13],[-8.6,-13],[-8.6,-10.2]]:[[-7.2,12.6],[-7.2,15.6],[7.2,15.6],[7.2,12.6]];for(const [v,rows] of [[9.55,STRING],[18.35,CORNICE],[22.6,ATTIC]])mould(m,f,porch,y+v,rows,ink);for(const s of [-1,1])m.quad(at(s*(l/2-1.95)-1,y,1.6),at(s*(l/2-1.95)+1,y,1.6),at(s*(l/2-1.95)+1,y+5.2,1.6),at(s*(l/2-1.95)-1,y+5.2,1.6),'shade')
    for(const s of [-1,1]){const w=turned(move(g,s*l/2,-1.7),s>0?-Math.PI/2:Math.PI/2);sunk(m,w,3.4,y,ink);face(m,flat(w,0),[[-1.7,y],[1.7,y],[1.7,y+23.4],[-1.7,y+23.4]],[],ink)}
    // The passage through the house.
    if(!out)for(const s of [-1,1]){const w=turned(move(f,s*2.3,1.3),s>0?Math.PI/2:-Math.PI/2);m.quad(put(w,-13,0,y),put(w,13,0,y),put(w,13,0,y+7),put(w,-13,0,y+7),ink,BLOCKS,17,11)}
  }
  m.quad(put(f,-2.3,-12,y+7),put(f,2.3,-12,y+7),put(f,2.3,14.5,y+7),put(f,-2.3,14.5,y+7),ink);box(m,f,-8.4,8.4,-12.8,15.4,y+23.2,y+23.7,ink,'lead')
  // The dome over eight sides.
  const o=move(f,-.2,1.3),eight=(r)=>range(8,i=>{const t=(i+.5)/8*tau;return [r*1.0824*Math.cos(t),r*1.0824*Math.sin(t)]}).reverse()
  for(const {g,l} of pieces(o,[...eight(6.8),eight(6.8)[0]])){storey(m,g,l,y+23.6,y+28.6,ink,2,{foot:y+25.4,head:y+27.3,w:.75,flatHead:true,ornament:false,kind:'pilaster',order:.35})}
  mould(m,o,[...eight(6.8),eight(6.8)[0]],y+28,ATTIC,ink)
  turn(m,o.x,o.z,y,[[6.9,29.1],[6.7,30],[6,31.4],[4.9,32.6],[3.6,33.4]],'copper',24);turn(m,o.x,o.z,y,[[3.6,33.4],[3.5,33.9],[1.8,34.2],[0,34.4]],'glass',16)
}
// Schinkel's guard house of 1833: a hall with six columns towards the palace, and a lower wing on either hand.
export function guardhouse(m,f,y,ink){
  const walls=(points,top,open)=>{for(const [i,{g,l}] of pieces(f,points).entries()){const n=open[i];sunk(m,g,l,y,ink);if(n)storey(m,g,l,y,y+top,ink,n,{foot:y+1.2,head:y+top-1.4,w:.9,flatHead:true,kind:l>13?null:'pilaster',order:.3,ends:false});else if(n===0)face(m,flat(g,0),[[-l/2,y],[l/2,y],[l/2,y+top],[-l/2,y+top]],[],ink)}}
  const ring=[[4.6,7],[4.6,-7],[-8,-7],[-8,7],[4.6,7]];walls(ring,9.6,[3,0,3,0]);mould(m,f,ring,y,PLINTH,ink);mould(m,f,ring,y+7.5,[[0,0],[.12,.05],[.12,.3],[0,.35]],ink)
  for(let i=0;i<6;i++)column(m,...at2(f,7.4,-6.3+2.52*i),.46,y+.9,y+7.6,ink,14,true)
  box(m,f,4.6,8,-7,7,y+7.6,y+9.6,ink);for(let i=0;i<4;i++)box(m,f,4.6,8+i*.38,-7-i*.1,7+i*.1,y-(i===3?1:0),y+.9-i*.22,ink)
  pediment(m,f,-8.5,8.5,-7.5,7.5,y+9.6,2.7,'lead',ink,ink,.7);for(const a of [-8.2,8.2])for(const [b,h] of [[0,12.2],[-7,9.9],[7,9.9]])turn(m.posts||m,...at2(f,a,b),y+h,[[.45,0],[.55,.5],[0,1.1]],ink,6)
  for(const s of [1,-1]){
    const low=[[5,7],[5,18.5],[-6.4,18.5],[-6.4,7]],w=s>0?low.map(([a,b])=>[a,b]).reverse():low.map(([a,b])=>[a,-b]);walls(w,7,[4,3,4]);mould(m,f,w,y,PLINTH,ink);mould(m,f,w,y+6.2,[[0,0],[.12,.05],[.12,.3],[.45,.6],[.45,.8],[0,.82]],ink)
    pediment(m,s>0?side(f):back(side(f)),6.9,18.9,...(s>0?[-5.4,6.8]:[-6.8,5.4]),y+7,1.5,'lead',ink,ink,.4)
  }
}
