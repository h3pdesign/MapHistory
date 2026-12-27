import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {CLOTH,GLASS,IRON,LEAVES,outline,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/peterhof.js'

// Peterhof in its own axes: p along the palace to the east, q towards the sea, both in metres from the middle of the palace, turned by
// 14.9 degrees against north. Level 0 is the terrace, 19.4 m above the sea. The palace is the same on both sides of its axis but for the
// two wings at the ends. Outlines come from OpenStreetMap, heights, windows and the cascade were measured in photographs from the air.
const C=Math.cos(14.9/57.29578),S=Math.sin(14.9/57.29578),L=([p,q])=>[p*C+q*S,p*S-q*C],back=(x,z)=>[x*C+z*S,x*S-z*C]
const WALL='#e6b45f',WHITE='#f1ede2',ROOF='#b9c7c1',SEAM='#a3b3ad',GILT='#d6a232',STONE='#b3a596',GRANITE='#a08f80',TUFF='#8a7a60',MARBLE='#e2dac8',GREEN='#3f5f4c',LAWN='#688f41',HEDGE='#4c6a34',GRAVEL='#c4a893',SEA=-19.4,POOL=-14
const town=townOf(around),mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t)),line=(list,v)=>{const i=list.findIndex(e=>e[0]>=v);return i<0?list.at(-1)[1]:i?mix(list[i-1][1],list[i][1],(v-list[i-1][0])/(list[i][0]-list[i-1][0])):list[0][1]}
/** The slope to the Lower Park and on to the shore: [q, height]. */
const FALL=[[21,0],[30,-3.75],[31.6,-3.8],[41,-7.25],[42.6,-7.3],[52,-10.1],[55,-10.2],[56,-10.7],[90,-10.8],[108,-12],[300,-12.25],[372,-12.3],[500,-16.6],[676,-18.4]]
/** The middle of the Upper Garden leans a little to the west. */
const G=(p,q)=>[p+(q+30)*.0125,q]
const CX=.35,BASIN=[[21,62],[20.6,74],[18.4,84],[12.5,89.5],[6.9,91.5],[-5.4,91.5],[-11.6,89.5],[-17.6,84],[-20,74],[-20.4,62]]
const PONDS=[[[55.1,-50.6],[54.6,-96.8],[104.8,-96.8],[105.1,-50]],[[-107.6,-50.6],[-108.1,-96.7],[-54.4,-97],[-54.2,-50.8]],Array.from({length:32},(_,i)=>[-.8+Math.cos(i*.19635)*15.8,-112.4+Math.sin(i*.19635)*15.8]),[[-20.2,-209],[-20.4,-270.2],[-16.4,-270.2],[-14.3,-275],[-10.1,-279],[-3.4,-280.7],[3.2,-279],[7.4,-275],[9.4,-270.3],[13.6,-270.3],[13.9,-209.2],[9.9,-209.1],[7.4,-203],[1.4,-198.4],[-2.6,-197.6],[-9.3,-199.1],[-13.4,-202.5],[-16.3,-209]],Array.from({length:32},(_,i)=>[-4.1+Math.cos(i*.19635)*16,-352.7+Math.sin(i*.19635)*16])]
const inside=(r,p,q)=>within(r,p,q),off=(p,q)=>{let d=99;for(let i=0;i<9;i++)if(i!==4){const [a,b]=BASIN[i],[c,e]=BASIN[i+1],l=(c-a)**2+(e-b)**2,t=Math.max(0,Math.min(1,((p-a)*(c-a)+(q-b)*(e-b))/l));d=Math.min(d,Math.hypot(p-a-(c-a)*t,q-b-(e-b)*t))}return d}
function land(x,z,natural){
  const [p,q]=back(x,z),a=Math.abs(p),u=p-CX
  if(q>640&&!town.dry(x,z))return SEA-4
  const far=mix(0,1,(Math.max(a-520,-q-520))/400);let y=q<21?0:line(FALL,q);y=mix(y,natural,far)
  if(q<21&&!(q>16.5&&Math.abs(u)<19.5)){for(const r of PONDS)if(a<112&&inside(r,p,q))return -2.4;return y-.12}
  // Below the cascade the ground gives way to its walls, then to pool and canal; strips of lawn cover the edge.
  if(Math.abs(u)<19.5&&q<=54)return q<27?-4.9:-14.6
  if(Math.abs(u)<22&&q>54&&q<65)return POOL-2.4
  if(Math.abs(u)<26&&q>53.5&&q<=60)return -13
  if(q>=58&&q<97&&Math.abs(p)<26&&(inside(BASIN,p,q)||off(p,q)<3))return POOL-2.4
  if(q>=90&&q<379&&Math.abs(p-1.1)<8.4)return POOL-2.4
  if(q>=379&&q<690)return Math.abs(p-1.1-(q-379)*.024)<5.8?SEA-2.4:mix(SEA+.6,y,(Math.abs(p-1.1-(q-379)*.024)-5.8)/7)
  return y-.12
}

function build(k,ground){
  const m=mason(k,{stone:WHITE,trim:WHITE,roof:ROOF,metal:GILT}),{block,loose,balustrade,figure,vase,cupola,arch}=m,{P,ccw,plate,glass,flue}=fronts(k,m,null,{rim:WHITE,flue:WHITE,roof:ROOF}),t=props(k,ground),{roll}=k
  const F=(a,b)=>face(L(a),L(b)),ring=r=>ccw(r.map(L)),V=(p,q,y)=>{const [x,z]=L([p,q]);return [x,y,z]},paint=(ink,kind,draw)=>k.using({ink,kind},draw),item=(name,text,draw)=>k.using({item:{name,text}},draw),sheet=(ink,r,y,kind=CLOTH)=>k.using({ink,kind,loose:true},()=>k.lid(ring(r),y))
  const box=(p0,q0,p1,q1)=>ring([[p0,q0],[p1,q0],[p1,q1],[p0,q1]]),cone=(p,q,...r)=>{const [x,z]=L([p,q]);k.cone(x,z,...r)},rod=(ink,pts,w,h=w)=>loose(ink,PLAIN,()=>{for(let i=0;i<pts.length-1;i++)k.beam(V(...pts[i]),V(...pts[i+1]),w,h)})
  /** Where a place lies along a face. */
  const along=(f,p,q)=>{const [x,z]=L([p,q]),[a,b]=f.at(0);return (x-a)*f.d[0]+(z-b)*f.d[1]}
  /** The wall from p0 to p1 at q, seen from the sea (north) or from the Upper Garden, with the places on it by p. */
  const long=(q,p0,p1,north)=>{const f=north?F([Math.max(p0,p1),q],[Math.min(p0,p1),q]):F([Math.min(p0,p1),q],[Math.max(p0,p1),q]);f.p=p=>along(f,p,q);return f}
  /** The same across the palace, seen from the east or the west, with places by q. */
  const cross=(p,q0,q1,east)=>{const f=east?F([p,Math.min(q0,q1)],[p,Math.max(q0,q1)]):F([p,Math.max(q0,q1)],[p,Math.min(q0,q1)]);f.p=q=>along(f,p,q);return f}

  /** A round body along places [p, q, y, radius]: limbs, scrolls, jets. */
  const tube=(pts,n=6,closed)=>{
    const c=pts.map(([p,q,y])=>V(p,q,y)),m=c.length,rings=c.map((o,i)=>{const a=c[closed?(i+m-1)%m:Math.max(0,i-1)],b=c[closed?(i+1)%m:Math.min(m-1,i+1)],d=b.map((v,j)=>v-a[j]),l=Math.hypot(...d)||1,u=d.map(v=>v/l),f=Math.hypot(u[0],u[2]),s=f>.05?[-u[2]/f,0,u[0]/f]:[1,0,0],t=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]];return Array.from({length:n},(_,k)=>{const e=k*6.2832/n,v=s.map((g,j)=>g*Math.cos(e)+t[j]*Math.sin(e));return [o.map((g,j)=>g+v[j]*pts[i][3]),v]})})
    for(let i=0;i<(closed?m:m-1);i++)for(let j=0;j<n;j++){const A=rings[i],B=rings[(i+1)%m],e=(j+1)%n;k.quad(A[e][0],A[j][0],B[j][0],B[e][0],[[0,0],[0,.1],[.1,.1],[.1,0]],[A[e][1],A[j][1],B[j][1],B[e][1]])}
    if(!closed){if(pts[0][3]>.03)k.polygon(rings[0].map(v=>v[0]));if(pts[m-1][3]>.03)k.polygon(rings[m-1].map(v=>v[0]).reverse())}
  }
  /** Bodies given in their own directions (right, forward, up), set down at [p, q, y], turned and scaled. */
  const body=(p,q,y,turn,h,parts,n=6)=>{const c=Math.cos(turn/57.3)*h,s=Math.sin(turn/57.3)*h;for(const l of parts)tube(l.map(([a,b,v,r])=>[p+a*c+b*s,q+b*c-a*s,y+v*h,r*h]),n)}

  /* ---- Windows ---- */
  const wave=(f,u,y,w,rise,h=.2,o=.2)=>{const e=w/2,l=[[-e,0],[-e*.62,rise*.25],[-e*.3,rise],[e*.3,rise],[e*.62,rise*.25],[e,0]];for(let i=0;i<5;i++){const a=l[i],b=l[i+1],A=P(f,u+a[0],y+a[1],o),B=P(f,u+b[0],y+b[1],o),D=P(f,u+b[0],y+b[1]+h,o),E=P(f,u+a[0],y+a[1]+h,o);k.quad(A,B,D,E);k.quad(E,D,P(f,u+b[0],y+b[1]+h,-.02),P(f,u+a[0],y+a[1]+h,-.02));k.quad(P(f,u+a[0],y+a[1],-.02),P(f,u+b[0],y+b[1],-.02),B,A)}}
  const shell=(f,u,y,r)=>{for(const [a,b,h] of [[-1,-.5,.55],[-.5,.5,1],[.5,1,.55]])block(f,u+a*r,u+b*r,y,y+r*h*1.25,.2,-.02,.1)}
  const bars=(f,u,y,w,h,nx,ny,round,deep=.24)=>{const o=.05-deep,top=round?y+h-w/2:y+h;for(let i=1;i<nx;i++){const c=u-w/2+w*i/nx;plate(f,c-.045,c+.045,y,round?y+h-Math.abs(i/nx-.5)*w*.6-.06:top,o)}for(let i=1;i<ny;i++)plate(f,u-w/2,u+w/2,y+h*i/ny-.04,y+h*i/ny+.04,o+.01)}
  /** A window with its sill at y. kind: round or rect; head: wave, shell or none; foot: the apron below. */
  function win(f,u,y,w,h,{kind='rect',head='wave',foot=true,nx=3,ny=4,e=.24,door=false}={}){
    const a=w/2,spring=kind==='round'?y+h-a:y+h
    loose(WHITE,PLAIN,()=>{
      block(f,u-a-e,u-a,y-.05,spring,.1);block(f,u+a,u+a+e,y-.05,spring,.1)
      if(kind==='round')arch(f,u,spring,spring,a,e,.1,8);else block(f,u-a-e,u+a+e,spring,spring+e*.8,.1)
      if(!door)block(f,u-a-e-.06,u+a+e+.06,y-.2,y-.05,.17)
      if(foot){block(f,u-a*.95,u+a*.95,y-.42,y-.2,.08);block(f,u-a*.45,u+a*.45,y-.56,y-.42,.08)}
      if(head==='wave'){for(const s of [-1,1])block(f,u+s*(a+e)-.12,u+s*(a+e)+.12,spring-h*.16,spring+.1,.16);wave(f,u,y+h+e*.6,w+e*2+.5,.34)}
      if(head==='shell')shell(f,u,y+h+e*.7,.42)
      bars(f,u,y,w,h,nx,ny,kind==='round')
    })
    return [f.at(u),y,kind,w,h,.24,'pane']
  }
  const LOW=1.95,MID=5.6,TOP=9.7,EAVE=12
  /** Three storeys on yellow plaster, and the same between the white pilasters of the grander parts. */
  const plain=(f,u,o={})=>[win(f,u,LOW,1.12,1.95),win(f,u,MID,1.12,2.25,o),win(f,u,TOP,1.05,1.4,{kind:'round',ny:3})]
  const grand=(f,u,{door,low=true}={})=>[...low?[door?win(f,u,.95,1.45,2.95,{head:'none',foot:false,nx:4,ny:6,door:true}):win(f,u,LOW,1.45,1.95,{head:'none',nx:4,foot:false})]:[],win(f,u,MID,1.4,2.55,{kind:'round',head:'shell',nx:4,ny:5}),win(f,u,9.85,1.4,1.25,{ny:2,nx:4,head:'wave',foot:true})]
  const pair=(f,u)=>[win(f,u,LOW,1.1,1.85),win(f,u,5.5,1.1,2.15)]
  /* Pilasters from the ledge of the ground floor to the frieze, with leafy capitals. */
  const giant=(f,u,w=.95,y0=4.55,y1=11.15)=>loose(WHITE,PLAIN,()=>{block(f,u-w*.6,u+w*.6,y0,y0+.5,.24);block(f,u-w/2,u+w/2,y0+.5,y1-.75,.16);block(f,u-w*.55,u+w*.55,y1-.75,y1-.45,.24);block(f,u-w*.72,u+w*.72,y1-.45,y1,.34,-.05,.22)})
  /** White bands of rustic blocks from u0 to u1 with a thin joint. */
  const rustic=(f,u0,u1,y0=.95,y1=4.3,gap=.07)=>loose(WHITE,PLAIN,()=>{const n=Math.round((y1-y0)/.48),e=(y1-y0)/n;for(let i=0;i<n;i++)block(f,u0,u1,y0+i*e,y0+(i+1)*e-gap,.09)})
  const quoin=(f,end,y1,w=1.05)=>rustic(f,end?f.long-w:0,end?f.long:w,.95,y1)
  /** The ground floor of the grander parts is white between its windows. */
  const banded=(f,us,a=0,b=f.long,w=1.95)=>{let c=a;for(const u of [...us].sort((x,y)=>x-y)){if(u-w/2-c>.2)rustic(f,c,u-w/2);c=u+w/2}if(b-c>.2)rustic(f,c,b);loose(WHITE,PLAIN,()=>block(f,a,b,4.3,4.6,.2,-.05,.12))}
  const cornice=(f,y=EAVE,{a=0,b=f.long,frieze=false}={})=>loose(WHITE,PLAIN,()=>{if(frieze)block(f,a,b,y-.85,y-.68,.16);block(f,a-.1,b+.1,y-.42,y-.2,.22,-.05,.08);block(f,a-.25,b+.25,y-.2,y,.5,-.1,.3)}),plinth=f=>loose(GRANITE,PLAIN,()=>block(f,-.06,f.long+.06,-.4,.92,.09))
  const PIPE='#b9c9c2',pipe=(f,u,y=EAVE)=>loose(PIPE,PLAIN,()=>{const [x,z]=f.at(u,.22);k.cone(x,z,.08,.08,.1,y-.4,6)})

  /* ---- Roofs of sheet metal ---- */
  const seams=(quads)=>loose(SEAM,PLAIN,()=>{for(const [a,b,c,d] of quads){const n=Math.floor(Math.hypot(b[0]-a[0],b[2]-a[2])/1.25);const w=.035/Math.hypot(b[0]-a[0],b[2]-a[2]),q=(e,g,s)=>e.map((v,j)=>v+(g[j]-v)*s+(j===1?.05:0));for(let i=1;i<n;i++){const s=i/n;k.quad(q(a,b,s-w),q(a,b,s+w),q(d,c,s+w),q(d,c,s-w))}}})
  const tin=quads=>{paint(ROOF,PLAIN,()=>quads.forEach(q=>k.polygon(q)));seams(quads.map(q=>q.length===3?[q[0],q[1],q[2],q[2]]:q))}
  /** A hipped roof over [p0, q0, p1, q1] from y to the ridge at top, its ends drawn in by hip0 and hip1; rows along p or q. */
  function hip([p0,q0,p1,q1],y,top,hip0,hip1,{over=.5,axis='p'}={}){
    const a=V(p0-over,q0-over,y),b=V(p1+over,q0-over,y),c=V(p1+over,q1+over,y),d=V(p0-over,q1+over,y),m=axis==='p'?(q0+q1)/2:(p0+p1)/2,r=axis==='p'?V(p0+hip0,m,top):V(m,q0+hip0,top),s=axis==='p'?V(p1-hip1,m,top):V(m,q1-hip1,top)
    tin(axis==='p'?[[a,b,s,r],[c,d,r,s],[b,c,s],[d,a,r]]:[[b,c,s,r],[d,a,r,s],[c,d,s],[a,b,r]])
    if(over)loose('#8fa09a',PLAIN,()=>{for(const [e,g] of [[a,b],[b,c],[c,d],[d,a]])k.beam(e,g,.16,.14)});return [r,s]
  }
  /** A steep foot up to a small ledge at mid, then a hipped roof. */
  function mansard([p0,q0,p1,q1],y,mid,top,inset,hip0,hip1,o={}){
    const e=.5,l=[[p0-e,q0-e],[p1+e,q0-e],[p1+e,q1+e],[p0-e,q1+e]],i=[[p0+inset,q0+inset],[p1-inset,q0+inset],[p1-inset,q1-inset],[p0+inset,q1-inset]]
    // The foot flares out towards the eaves.
    const j=l.map((v,n)=>[v[0]+(i[n][0]-v[0])*.55,v[1]+(i[n][1]-v[1])*.55]),yj=y+(mid-y)*.42;for(const [u,yu,w,yw] of [[l,y,j,yj],[j,yj,i,mid]])tin([0,1,2,3].map(n=>{const g=(n+1)%4;return [V(...u[n],yu),V(...u[g],yu),V(...w[g],yw),V(...w[n],yw)]}))
    loose('#8fa09a',PLAIN,()=>{for(let n=0;n<4;n++){k.beam(V(...l[n],y),V(...l[(n+1)%4],y),.16,.14);k.beam(V(...i[n],mid),V(...i[(n+1)%4],mid),.34,.24)}})
    return hip([p0+inset,q0+inset,p1-inset,q1-inset],mid+.05,top,hip0,hip1,{over:.12,...o})
  }
  const stack=(p,q,y,top,w=1.1,d=1.7)=>{const [x,z]=L([p,q]),turn=104.9;k.using({ink:WHITE,kind:PLASTER,loose:true},()=>k.box({x,z,turn,ux:C,uz:S},w,d,y,top));loose(WHITE,PLAIN,()=>k.box({x,z,turn,ux:C,uz:S},w+.35,d+.35,top-.3,top-.05));loose(SEAM,PLAIN,()=>k.box({x,z,turn,ux:C,uz:S},w+.5,d+.5,top-.05,top+.1))}
  const eye=(p,q,y,s)=>loose(SEAM,PLAIN,()=>{const f=s>0?long(q,p-.6,p+.6,true):long(q,p-.6,p+.6,false);arch(f,.6,y,y+.1,.3,.12,.5,6);k.polygon(outline('round',.6,.55).map(([a,b])=>P(f,.6+a,y+b,.05)))})
  /** A triangular gable before a roof, with a relief. */
  const pediment=(f,y,top,ink,relief=1)=>{const l=f.long,a=P(f,-.45,y,.1),b=P(f,l+.45,y,.1),c=P(f,l/2,top,.1);paint(ink,PLASTER,()=>{k.polygon([a,b,c])});const A=P(f,-.45,y,-4.6),B=P(f,l+.45,y,-4.6),D=P(f,l/2,top,-4.6);tin([[b,B,D,c],[A,a,c,D]]);loose(WHITE,PLAIN,()=>{k.beam(P(f,-.6,y+.05,.25),P(f,l/2,top+.12,.25),.55,.32);k.beam(P(f,l+.6,y+.05,.25),P(f,l/2,top+.12,.25),.55,.32);if(relief){const r=(top-y)*relief,[x,z]=f.at(l/2,.16);k.cone(x,z,r*.12,r*.24,y+.3,y+r*.4,8);k.cone(x,z,r*.24,r*.07,y+r*.4,y+r*.62,8);for(const s of [-1,1])for(let i=0;i<7;i++){const u=l/2+s*(r*.3+i*r*.24),h=(top-y)*(1-(Math.abs(u-l/2))/(l/2))*.62;k.beam(P(f,u-s*.2,y+.35,.16),P(f,u+s*.22,y+.3+h*(.6+(i%2)*.35),.16),.24,.16);k.beam(P(f,u,y+.35,.16),P(f,u+s*.5,y+.4+h*.35,.16),.16,.14)}}})}
  /** A round gable of mouldings over the middle of a front. */
  const bow=(f,u,y,r,rise,ink)=>{const n=10,w=r+.9,at=(s,o,e=0)=>{const c=Math.max(0,1-(s*s)),h=Math.abs(s)>.86?.0:rise*Math.sqrt(1-(s/.86)**2);void c;return P(f,u+s*w,y+h+e,o)};paint(ink,PLASTER,()=>k.polygon([at(-.86,.12,-.5),at(.86,.12,-.5),...Array.from({length:n+1},(_,i)=>at(.86-1.72*i/n,.12))]));loose(WHITE,PLAIN,()=>{for(let i=0;i<n;i++){const a=-.86+1.72*i/n,b=-.86+1.72*(i+1)/n;k.quad(at(a,.55),at(b,.55),at(b,.55,.3),at(a,.55,.3));k.quad(at(a,.05),at(b,.05),at(b,.55),at(a,.55));k.quad(at(a,.12,-.42),at(b,.12,-.42),at(b,.2,-.16),at(a,.2,-.16))}for(const s of [-1,1])block(f,u+s*w*.93-w*.1,u+s*w*.93+w*.1,y,y+.3,.55)});tin(Array.from({length:n},(_,i)=>{const a=-.86+1.72*i/n,b=-.86+1.72*(i+1)/n,A=at(a,.62,.32),B=at(b,.62,.32);return [A,B,P(f,u+b*w,B[1],-3.4),P(f,u+a*w,A[1],-3.4)]}))}

  /* ---- The palace ---- */
  const right=[[4.9,10.4],[4.9,8.9],[10.1,8.9],[10.1,12.2],[26.1,12.2],[26.1,8.5],[32.3,8.5],[32.3,8.9],[58.6,8.9],[58.6,8.5],[69.2,8.5],[69.2,-5.3],[73.4,-5.3],[73.4,-20.6],[79.6,-20.6],[79.6,-31],[56.8,-31],[56.8,-8.3],[32.3,-8.3],[32.3,-7.9],[23.4,-7.9],[23.4,-11.8],[10.3,-11.8],[10.3,-7.3]],OPEN=[]
  const both=draw=>{for(const s of [1,-1])draw(s)}
  item(['Great Palace','Großer Palast'],['Bartolomeo Francesco Rastrelli enlarged the small house of Peter the Great between 1745 and 1755 for Empress Elizabeth. It lies along the edge of the terrace for almost 300 metres.','Bartolomeo Francesco Rastrelli vergrößerte zwischen 1745 und 1755 für Kaiserin Elisabeth das kleine Haus Peters des Großen. Es zieht sich fast 300 Meter an der Kante der Terrasse entlang.'],()=>{
    // Towards the sea.
    {const f=long(10.4,4.9,-4.9,true),us=[3.05,0,-3.05].map(f.p);OPEN.push(...us.flatMap(u=>grand(f,u,{door:true})));for(const p of [4.35,1.55,-1.55,-4.35])giant(f,f.p(p),.85);banded(f,us);plinth(f);cornice(f,EAVE+.2,{frieze:true});pediment(f,EAVE+.2,14.3,WALL,.75)
      // Balcony with a railing of wrought iron.
      loose('#8b5a44',PLAIN,()=>block(f,-.2,f.long+.2,4.35,4.62,1.35));rail(f,-.1,f.long+.1,4.62,1.25,1.05)}
    both(s=>{
      {const f=long(8.9,4.9*s,10.1*s,true),us=[6.15,9.05].map(p=>f.p(p*s));OPEN.push(...us.flatMap(u=>grand(f,u)));giant(f,f.p(7.6*s),.8);banded(f,us);plinth(f);cornice(f)}
      {const f=long(12.2,10.1*s,26.1*s,true),us=[12.3,15.6,18.05,20.5,23.8].map(p=>f.p(p*s));OPEN.push(...us.flatMap(u=>grand(f,u)));for(const p of [10.7,13.95,22.15,25.5])giant(f,f.p(p*s));banded(f,us);plinth(f);cornice(f,EAVE,{frieze:true,b:f.p((s>0?20.9:15.3)*s)});cornice(f,EAVE,{frieze:true,a:f.p((s>0?15.3:20.9)*s)});bow(f,f.p(18.05*s),EAVE-.3,2,1.7,WALL)}
      for(const [p,e] of [[10.1,-s],[26.1,s]]){const f=cross(p*s,p<20?8.9:8.5,12.2,e>0);rustic(f,0,f.long,.95,EAVE-.6);plinth(f);cornice(f)}
      {const f=long(8.5,26.1*s,32.3*s,true);OPEN.push(...[27.25,30.6].flatMap(p=>plain(f,f.p(p*s))));plinth(f);cornice(f)}
      {const f=long(8.9,32.3*s,58.6*s,true),at=[34.9,38.45,41.9,45.35,48.8,52.2,55.7],us=at.map(p=>f.p(p*s));OPEN.push(...at.flatMap((p,i)=>grand(f,us[i],{door:i>1&&i<5})));for(const p of [32.9,36.7,40.2,43.6,47.1,50.5,53.95,57.9])giant(f,f.p(p*s));giant(f,f.p(56.95*s),.6);banded(f,us);plinth(f);const [a,b]=[f.p(42.4*s),f.p(48.3*s)].sort((x,y)=>x-y);cornice(f,EAVE,{frieze:true,b:a});cornice(f,EAVE,{frieze:true,a:b});bow(f,f.p(45.35*s),EAVE-.3,2.1,1.6,WALL)
        loose('#8b5a44',PLAIN,()=>block(f,f.p(45.35*s)-1.9,f.p(45.35*s)+1.9,4.35,4.62,1.25));rail(f,f.p(45.35*s)-1.85,f.p(45.35*s)+1.85,4.62,1.15,1.05)
        steps(45.35*s,8.9,5.2,.95)}
      {const f=long(8.5,58.6*s,69.2*s,true);OPEN.push(...[60.1,63.4,66.75].flatMap(p=>plain(f,f.p(p*s))));plinth(f);cornice(f);quoin(f,s<0,EAVE-.6);pipe(f,f.p(58.9*s))}
      {const f=cross(69.2*s,-5.3,8.5,s>0);rustic(f,s>0?f.long-1:0,s>0?f.long:1,.95,EAVE-.6);cornice(f)}
      // Towards the Upper Garden.
      {const f=long(-11.8,10.3*s,23.4*s,false);OPEN.push(...[13,16.4,20.2].slice(0,3).flatMap(p=>[win(f,f.p(p*s),1.5,1.12,2.1),win(f,f.p(p*s),5.4,1.15,2.3,{kind:'round',ny:5}),win(f,f.p(p*s),TOP-.1,1.05,1.5,{kind:'round',ny:3})]));plinth(f);cornice(f);quoin(f,0,EAVE-.6);quoin(f,1,EAVE-.6)}
      for(const [p,e,n] of [[10.3,-s,-7.3],[23.4,s,-7.9]]){const f=cross(p*s,-11.8,n,e>0);if(p<20)OPEN.push(...[-10.5,-8.7].flatMap(q=>[win(f,f.p(q),5.4,.85,2.2,{kind:'round',nx:2}),win(f,f.p(q),TOP-.1,.85,1.4,{kind:'round',nx:2,ny:3})]));else rustic(f,0,f.long,.95,EAVE-.6);plinth(f);cornice(f)}
      {const f=long(-7.9,23.4*s,32.3*s,false);OPEN.push(...[26.9,30.35].flatMap(p=>plain(f,f.p(p*s))));plinth(f);cornice(f);pipe(f,f.p(25*s))}
      {const f=long(-8.3,32.3*s,56.8*s,false),at=[34.6,38.1,41.5,45.05,48.5,51.9,55.3],us=at.map(p=>f.p(p*s));OPEN.push(...us.flatMap(u=>grand(f,u)));for(const p of [32.9,36.35,39.8,43.3,46.8,50.2,53.6,56.3])giant(f,f.p(p*s));banded(f,us);plinth(f);const [a,b]=[f.p(42.1*s),f.p(48*s)].sort((x,y)=>x-y);cornice(f,EAVE,{frieze:true,b:a});cornice(f,EAVE,{frieze:true,a:b});bow(f,f.p(45.05*s),EAVE-.3,2.1,1.2,WALL)}
      // The wings beside the Upper Garden.
      {const f=long(-31,56.8*s,79.6*s,false);OPEN.push(...[60.1,63.3,66.6,70.1,73.4,76.7].flatMap(p=>plain(f,f.p(p*s),{head:'wave'})));plinth(f);cornice(f);quoin(f,0,EAVE-.6,1.2);quoin(f,1,EAVE-.6,1.2);for(const p of [61.6,75.1])pipe(f,f.p(p*s))}
      {const f=cross(56.8*s,-31,-8.3,s<0);OPEN.push(...[-28.6,-25.3,-22,-18.7,-15.4,-12,-9.6].slice(0,6).flatMap(q=>plain(f,f.p(q))));plinth(f);cornice(f);quoin(f,s>0,EAVE-.6,1.2)}
      {const f=cross(79.6*s,-31,-20.6,s>0);OPEN.push(...[-28.6,-25.8,-23].flatMap(q=>plain(f,f.p(q))));plinth(f);cornice(f);quoin(f,0,EAVE-.6,1.2);quoin(f,1,EAVE-.6,1.2)}
      {const f=cross(73.4*s,-20.6,-5.3,s>0);OPEN.push(...[-18.4,-15.2,-11.9,-8.6].flatMap(q=>plain(f,f.p(q))));plinth(f);cornice(f)}
      {const f=long(-20.6,73.4*s,79.6*s,true);cornice(f);plinth(f);OPEN.push(...plain(f,f.p(76.5*s)))}
    })
    // The middle towards the garden: the ground floor stands before the wall and carries a long balcony.
    {const at=[-9.1,-6.3,-3.05,0,3.05,6.3,9.1].map(p=>p*.985),f=long(-7.3,-10.3,10.3,false),us=at.map(f.p);OPEN.push(...us.flatMap(u=>grand(f,u,{low:false})));for(const p of [-10,-7.75,-4.7,-1.55,1.55,4.7,7.75,10])giant(f,f.p(p),Math.abs(p)===4.7?1.05:.7,4.6);cornice(f,EAVE+.2,{frieze:true});const g=long(-7.3,-4.95,4.95,false);pediment(g,EAVE+.2,14.4,WALL,.8)
      const h=long(-8.9,-10.3,10.3,false),us2=at.map(h.p),low=us2.map(u=>win(h,u,.35,1.5,3.1,{head:'none',foot:false,nx:4,ny:6,door:true}));paint(WALL,PLASTER,()=>k.solid(box(-10.3,-8.9,10.3,-6.9),-.6,4.5,{openings:low,under:false}));banded(h,us2);sheet('#cfc8ba',[[-10.3,-8.9],[10.3,-8.9],[10.3,-7.3],[-10.3,-7.3]],4.62,PLAIN);balustrade(h,.05,h.long-.05,4.6,{h:1.15,every:2.95,step:.3,out:-.15,pier:1.5,ink:WHITE})}
    const all=[...right,...[...right].reverse().map(([p,q])=>[-p,q])]
    paint(WALL,PLASTER,()=>k.solid(ring(all),-.6,EAVE,{openings:OPEN,under:false}))
    paint(WALL,PLASTER,()=>k.solid(box(-4.9,8,4.9,10.35),EAVE-.1,EAVE+.2));paint(WALL,PLASTER,()=>k.solid(box(-10.1,-7.25,10.1,8.85),EAVE-.1,EAVE+.2))

    /* Roofs: a long low one, steep ones over the parts that step forward. */
    both(s=>{
      const o=([a,b,c,d])=>s>0?[a,b,c,d]:[-c,b,-a,d],h=(a,b)=>s>0?[a,b]:[b,a]
      hip(o([20,-7.9,73.4,8.5]),EAVE,16.2,...h(0,8.2));mansard(o([32.3,-8.3,58.6,8.9]),EAVE,14.2,17.1,1.5,...h(6.4,6.4));mansard(o([10.1,-11.8,26.1,12.2]),EAVE,14.7,17.9,1.7,4.6,4.6,{axis:'q'})
      hip(o([56.8,-31,73.4,8.5]),EAVE,16.2,8.2,8.2,{axis:'q'});hip(o([65,-31,79.6,-20.6]),EAVE,14.8,...h(0,5.2))
      for(const [p,q,b,t] of [[27.7,-3,14.4,18.6],[36,3.2,15,18.8],[50.6,5,15,18.6],[62,3.6,14.6,18.4],[66.5,-1,15,18.2],[76.6,-25.8,14,17.2],[72.4,-19.4,13,16.4],[63.5,-12,15,18],[24.2,3,15,19.2],[13,-5,15.6,19.4]])stack(p*s,q,b,t)
      for(const [p,q,y,d] of [[42,5.2,15.2,1],[48.6,5.2,15.2,1],[29.4,5.6,13.4,1],[63.8,5.4,13.6,1],[18,8.6,15.6,1],[41.4,-4.8,15.2,-1],[48.4,-4.8,15.2,-1],[29,-5.4,13.2,-1],[24.6,-5.4,13.2,-1],[66,-27.8,13.4,-1]])eye(p*s,q,y,d)
    })
    mansard([-10.1,-7.3,10.1,8.9],EAVE+.2,14.9,17.5,1.5,.2,.2)
    for(const p of [-8.4,8.4,-5.2,5.2])stack(p,.8,14.5,19.6,1,1.4);for(const p of [-7.6,7.6]){eye(p,5.4,15.6,1);eye(p,-3.9,15.6,-1)}
    // The swelling roof above the balconies and the gilded vase.
    {const w=4.4,prof=[[6.9,14.9],[6.5,15.6],[5.4,16.5],[3.8,17.3],[2,17.8],[.7,18]],quads=[];for(let i=0;i<prof.length-1;i++)for(const s of [1,-1]){const [a,y]=prof[i],[b,h]=prof[i+1],A=[V(-w,.8+a*s,y),V(w,.8+a*s,y),V(w,.8+b*s,h),V(-w,.8+b*s,h)];quads.push(s<0?A:[A[1],A[0],A[3],A[2]])}tin(quads);paint(ROOF,PLAIN,()=>{for(const s of [1,-1]){const r=[...prof.map(([a,y])=>V(w*s,.8+a,y)),...[...prof].reverse().map(([a,y])=>V(w*s,.8-a,y))];k.polygon(s>0?r:r.reverse())}k.quad(V(-w,.1,18),V(w,.1,18),V(w,1.5,18),V(-w,1.5,18))})}
    loose(GILT,PLAIN,()=>{const [x,z]=L([0,.8]);for(const [a,b,c,d] of [[1,1,18,18.4],[.8,.8,18.4,18.8],[.35,.3,18.8,19.1],[.3,.85,19.1,19.8],[.85,.95,19.8,20.4],[.95,.55,20.4,20.6],[.5,.6,20.6,20.9],[.6,.4,20.9,21.1],[.3,.4,21.1,21.5],[.4,.1,21.5,21.8]])k.cone(x,z,a,b,c,d,12);for(const s of [-1,1]){k.beam(V(s*.9,.8,20.4),V(s*1.25,.8,20),.2);k.beam(V(s*1.25,.8,20),V(s*1,.8,19.3),.2);k.beam(V(s*.3,.8,21),V(s*.75,.8,20.6),.2)}})
    steps(0,10.4,4.8,.95)
  })
  /** Granite steps before a door, towards the sea. */
  function steps(p,q,w,y){loose('#a89a90',PLAIN,()=>{const n=Math.round(y/.16);for(let i=0;i<n;i++){const o=1.5+i*.42;k.solid(box(p-w-o*.8,q-.1,p+w+o*.8,q+o),-.4,y-i*.16-.02,{under:false})}})}
  /** A railing of black iron with gilded flowers. */
  function rail(f,u0,u1,y,o,h){loose('#2f3432',IRON,()=>{const p=(u,v)=>P(f,u,v,o),n=Math.round((u1-u0)/.36),e=(u1-u0)/n;for(const v of [y+.08,y+h])k.beam(p(u0,v),p(u1,v),.07);for(let i=0;i<n;i++){const a=u0+i*e;k.beam(p(a,y+.1),p(a+e,y+h),.035);k.beam(p(a+e,y+.1),p(a,y+h),.035)}for(const u of [u0,u1]){if(!o)break;k.beam(P(f,u,y+h,0),P(f,u,y+h,o),.06);k.beam(P(f,u,y+.1,0),P(f,u,y+h,o),.04)}});loose(GILT,PLAIN,()=>{const n=Math.max(2,Math.round((u1-u0)/1.2));for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;block(f,u-.09,u+.09,y+h*.42,y+h*.66,o+.05,o-.05)}})}

  /* ---- Low blocks and galleries towards the wings ---- */
  item(['Galleries','Galerien'],['Galleries of one storey with terraces on their roofs lead from the palace to the church and to the wing of the coat of arms.','Eingeschossige Galerien mit Terrassen auf dem Dach führen vom Palast zur Kirche und zum Wappenkorpus.'],()=>both(s=>{
    const open=[],n=long(5.2,69.2*s,77.6*s,true),e=cross(77.6*s,-5.3,5.2,s>0),b=long(-5.3,73.4*s,77.6*s,false);open.push(...[69.9,72.4,74.95].slice(1).flatMap(p=>pair(n,n.p(p*s))),...pair(b,b.p(75.6*s)));loose(WHITE,PLAIN,()=>0);open.push(win(e,e.p(0),6.9-.7,1.5,2,{kind:'round',nx:4,head:'none',foot:false}))
    paint(WALL,PLASTER,()=>k.solid(box(...(s>0?[69,-5.3,77.6,5.2]:[-77.6,-5.3,-69,5.2])),-.6,9,{openings:open,under:false}));for(const f of [n,e,b]){plinth(f);cornice(f,9)}quoin(n,s<0,8.4);quoin(b,s>0,8.4);for(const u of [0,e.long-1])rustic(e,u,u+1,.95,8.4)
    mansard(s>0?[66,-5.3,77.6,5.2]:[-77.6,-5.3,-66,5.2],9,11.3,13,1.2,...(s>0?[0,3.6]:[3.6,0]))
    const arches=Array.from({length:10},(_,i)=>78.95+i*3.44);for(const north of [true,false]){
      const f=long(north?3.1:-3.1,77.6*s,110.7*s,north),us=arches.map(p=>f.p(p*s)),o=us.map((u,i)=>{const door=north&&i>3&&i<7;loose(WHITE,PLAIN,()=>{arch(f,u,door?1:1.85,3.4,.75,.36,.14,10);block(f,u-.2,u+.2,4.1,4.75,.26);for(const e of [-1,1])block(f,u+e*.94-.2,u+e*.94+.2,.95,3.4,.09);if(!door)block(f,u-.75,u+.75,.95,1.8,.05);bars(f,u,door?1:1.85,1.5,door?3.15:2.3,4,door?6:5,true)});return [f.at(u),door?1:1.85,'round',1.5,door?3.15:2.3,.24,'pane']})
      paint(WALL,PLASTER,()=>k.solid(box(77.6*s,north?0:-3.1,110.7*s,north?3.1:0),-.6,5.1,{openings:o,under:false}));plinth(f);let c=0;for(const u of [...us].sort((x,y)=>x-y)){rustic(f,c,u-1.13,.95,4.9,.045);c=u+1.13}rustic(f,c,f.long,.95,4.9,.045);cornice(f,5.3)
      loose(WHITE,PLAIN,()=>{block(f,0,f.long,5.3,5.75,.1,-.35);block(f,0,f.long,6.75,6.98,.2,-.35);for(let i=0;i<=10;i++){const u=f.long*i/10;block(f,Math.max(0,u-.62),Math.min(f.long,u+.62),5.75,6.75,.06,-.28)}for(let i=0;i<10;i++){const a=f.long*i/10+.62,w=f.long/10-1.24;for(let j=0;j<6;j++){const [x,z]=f.at(a+w*(j+.5)/6,-.11);k.cone(x,z,.07,.14,5.75,6.15,5,{under:false,over:false});k.cone(x,z,.14,.06,6.15,6.75,5,{under:false,over:false})}}})
      if(north)steps(94.4*s,3.1,4.6,.95)
    }
    sheet('#c9c4b8',[[77.6*s,-3],[110.7*s,-3],[110.7*s,3],[77.6*s,3]],5.4,PAVING)
  }))

  /* ---- Church wing and wing of the coat of arms ---- */
  /** A body of two storeys with a taller middle, c its middle on p; the same shape for both. */
  function wing(c){
    const s=Math.sign(c),r=[[-14.6,-5.4],[-14.6,5.2],[-6.7,5.2],[-6.7,6.6],[6.7,6.6],[6.7,5.2],[15.6,5.2],[15.6,-5.4],[6.7,-5.4],[6.7,-6.8],[-6.7,-6.8],[-6.7,-5.4]],X=u=>c+u*s,open=[]
    for(const north of [true,false]){
      const mid=long(north?6.6:-6.8,X(-6.7),X(6.7),north),us=[-3.1,0,3.1].map(u=>mid.p(X(u)));open.push(...us.flatMap(u=>[win(mid,u,1.6,1.45,2.3,{head:'none',foot:false,nx:4,ny:5}),win(mid,u,5.5,1.4,2.55,{kind:'round',head:'shell',nx:4,ny:5}),win(mid,u,9.75,1.35,1.15,{nx:4,ny:2,head:'wave',foot:false})]));for(const u of [-6.1,-4.75,-1.55,1.55,4.75,6.1])giant(mid,mid.p(X(u)),.85);banded(mid,us);plinth(mid);cornice(mid,EAVE,{frieze:true})
      if(north)steps(c,6.6,4.6,.95);loose('#8b5a44',PLAIN,()=>block(mid,us[1]-1.1,us[1]+1.1,4.5,4.72,.7));rail(mid,us[1]-1.05,us[1]+1.05,4.7,.62,1)
      for(const [a,b,at] of [[-14.6,-6.7,[-13,-10.6,-8.2]],[6.7,15.6,[8.3,10.9,13.4]]]){const f=long(north?5.2:-5.4,X(a),X(b),north);open.push(...at.flatMap(u=>pair(f,f.p(X(u)))));plinth(f);cornice(f,9);const out=f.p(X(a<0?a:b));quoin(f,out>1,8.4,.8)}
      // Short returns of the taller middle.
      for(const u of [-6.7,6.7]){const f=cross(X(u),north?5.2:-5.4,north?6.6:-6.8,Math.sign(u*s)>0);rustic(f,0,f.long,.95,4.3);cornice(f);giant(f,f.long/2,.85)}
    }
    for(const u of [-14.6,15.6]){const f=cross(X(u),-5.4,5.2,Math.sign(u*s)>0),gable=u<0;if(gable)open.push(win(f,f.p(0),6,1.7,2.1,{kind:'round',nx:4,head:'shell',foot:false}));else open.push(...[-3.2,0,3.2].flatMap(q=>pair(f,f.p(q))));plinth(f);cornice(f,9);for(const e of [0,f.long-2.6])rustic(f,e,e+(gable?2.6:.8),.95,8.4);if(gable){const g=cross(X(u),-3.4,3.4,Math.sign(u*s)>0);pediment(g,9,10.9,WALL,0)}}
    paint(WALL,PLASTER,()=>k.solid(ring(r.map(([u,q])=>[X(u),q])),-.6,9,{openings:open.filter(o=>o[1]<9),under:false}));paint(WALL,PLASTER,()=>k.solid(box(Math.min(X(-6.7),X(6.7)),-6.8,Math.max(X(-6.7),X(6.7)),6.6),8.9,EAVE,{openings:open.filter(o=>o[1]>9)}))
    for(const [a,b] of [[-14.6,-5],[5,15.6]]){const q=[X(a),X(b)].sort((x,y)=>x-y),o=(a<0)===(s>0);mansard([q[0],-5.4,q[1],5.2],9,11.3,13.1,1.2,...(o?[3.2,0]:[0,3.2]))}
    return X
  }
  /** A four-sided dome on a square: [half its width, height] from below. */
  const vault4=(c,list)=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,h]=list[i+1],A=[[-a,-a],[a,-a],[a,a],[-a,a]],B=[[-b,-b],[b,-b],[b,b],[-b,b]];tin([0,1,2,3].map(n=>{const g=(n+1)%4;return [V(c+A[n][0],A[n][1]-.1,y),V(c+A[g][0],A[g][1]-.1,y),V(c+B[g][0],B[g][1]-.1,h),V(c+B[n][0],B[n][1]-.1,h)]}))}}
  const DOME=[[7.2,12],[6.6,12.5],[6.35,13.2],[6,14.4],[5.35,15.7],[4.3,17],[3,18],[1.75,18.6]]
  /** Gilded onion: x, z, the foot, its size. */
  const onion=(p,q,y,r,neck=1,n=8)=>{
    const [x,z]=L([p,q]),f=v=>y+r*(v>1.32?1.32+(v-1.32)*neck:v);cupola(x,z,[[.5,-.02],[.74,.12],[.8,.25],[.87,.42],[1,.68],[1.02,.85],[.93,1.03],[.66,1.2],[.4,1.32],[.29,1.52],[.21,1.86],[.15,2.03]].map(([a,b])=>[a*r,f(b)]),{n,ink:GILT,kind:PLAIN})
    loose(GILT,PLAIN,()=>{const b=f(2.03);for(const [a,c,d,e] of [[.27,.27,-.06,.01],[.1,.2,.02,.12],[.2,.21,.12,.22],[.21,.13,.22,.36],[.13,.03,.36,.42]])k.cone(x,z,a*r,c*r,b+d*r,b+e*r,10)
      for(const v of [1.5,1.72])k.cone(x,z,.34*r,.28*r,f(v),f(v)+.07*r,8)
      // Scrolls up each edge.
      for(let i=0;i<n;i++){const a=i*.7854+.3927+.26,at=(d,v,w)=>[p+Math.cos(a)*d*r,q+Math.sin(a)*d*r,f(v),w*r];tube([at(.78,.05,.06),at(.98,.3,.1),at(1.02,.62,.07),at(1.12,.84,.11),at(.98,1.06,.07),at(.72,1.2,.09)],4);tube([at(.42,1.3,.07),at(.34,1.5,.05)],4)}});return f(2.03)+.4*r}
  const crossOn=(p,q,y,h)=>{rod(GILT,[[p,q,y],[p,q,y+h]],h*.05);rod(GILT,[[p-h*.27,q,y+h*.66],[p+h*.27,q,y+h*.66]],h*.05);loose(GILT,PLAIN,()=>tube([[-.15,.3],[-.09,.2],[0,.16],[.09,.2],[.15,.3]].map(([a,b])=>[p+a*h,q,y+b*h,h*.022]),4));for(const [a,b] of [[0,1],[-.27,.66],[.27,.66]])loose(GILT,PLAIN,()=>cone(p+a*h,q,h*.06,h*.06,y+b*h-h*.05,y+b*h+h*.05,6))}
  /** An eight-sided lantern with windows, gilded ledges and garlands. */
  const lantern=(p,q,r,y0,y1)=>{const [x,z]=L([p,q]);paint(WHITE,PLASTER,()=>k.cone(x,z,r,r*.96,y0,y1,8));loose(GILT,PLAIN,()=>{k.cone(x,z,r*1.12,r*1.12,y0,y0+.18,8);k.cone(x,z,r*1.08,r*1.25,y1-.4,y1-.1,8);k.cone(x,z,r*1.25,r*1.1,y1-.1,y1+.12,8)});for(let i=0;i<8;i++){const a=(i+.5)*.7854,f=face([x+Math.sin(a)*r*.93+Math.cos(a)*r*.38,z-Math.cos(a)*r*.93+Math.sin(a)*r*.38],[x+Math.sin(a)*r*.93-Math.cos(a)*r*.38,z-Math.cos(a)*r*.93-Math.sin(a)*r*.38]),u=f.long/2,h=y1-y0;if(i%2){loose(GILT,PLAIN,()=>{block(f,u-.12*r,u+.12*r,y0+h*.35,y0+h*.8,.12);block(f,u-.2*r,u+.2*r,y0+h*.7,y0+h*.84,.16)})}else{loose('#39454d',GLASS,()=>k.polygon(outline('round',r*.44,h*.5).map(([a,b])=>P(f,u+a,y0+h*.24+b,.03))));loose(GILT,PLAIN,()=>arch(f,u,y0+h*.24,y0+h*.74-r*.22,r*.22,r*.09,.09,6));loose(WHITE,PLAIN,()=>plate(f,u-.03,u+.03,y0+h*.24,y0+h*.72,.05))}}}
  /** A round window in a gilded frame on each side of a dome. */
  const bullseye=(c,r,lean,y,s=1)=>{for(let i=0;i<4;i++){const [a,b]=[[0,1],[1,0],[0,-1],[-1,0]][i],q=(u,v,o=0)=>{const d=r-v*lean+o;return V(c+a*d+b*u,b*d-a*u-.1,y+v)};loose('#4a5a66',GLASS,()=>{const g=Array.from({length:14},(_,j)=>q(Math.cos(j*.4488)*.62*s,Math.sin(j*.4488)*.62*s,.12));k.polygon(g);k.polygon([...g].reverse())});loose(GILT,PLAIN,()=>{const e=(u,v,w)=>[c+a*(r-v*s*lean+.16)+b*u*s,b*(r-v*s*lean+.16)-a*u*s-.1,y+v*s,w*s];tube(Array.from({length:16},(_,j)=>e(Math.cos(j*.3927)*.76,Math.sin(j*.3927)*.76,j%2?.13:.17)),5,true);tube([e(-.34,.86,.1),e(-.05,1.12,.2),e(.12,1.4,.12),e(-.05,1.65,.05)],5);for(const g of [-1,1])tube([e(g*.86,-.22,.08),e(g*1.12,.04,.15),e(g*.96,.34,.06)],5);tube([e(-.6,-.8,.07),e(0,-1.06,.16),e(.6,-.8,.07)],5)});loose(WHITE,PLAIN,()=>{for(let j=0;j<4;j++)k.beam(q(Math.cos(j*.785)*.6*s,Math.sin(j*.785)*.6*s,.16),q(-Math.cos(j*.785)*.6*s,-Math.sin(j*.785)*.6*s,.16),.05)})}}
  const crest=(c,q,s,arms)=>{const o=q+s*.35,e=(u,y,w,d=0)=>[c+u,o+s*d,y,w];pediment(long(q,c-2.6,c+2.6,s>0),EAVE,13.4,ROOF,0);loose(GILT,PLAIN,()=>{
    if(arms){const m=13.5;tube([e(0,m-1.25,.1),e(0,m-.8,.5),e(0,m-.1,.66),e(0,m+.6,.55),e(0,m+1.05,.2)],8);tube(Array.from({length:12},(_,j)=>e(Math.cos(j*.5236)*.72,m-.1+Math.sin(j*.5236)*1.05,j%2?.14:.22,.3)),5,true);tube([e(-.55,m+1.05,.16,.2),e(0,m+1.25,.24,.2),e(.55,m+1.05,.16,.2)],5);tube([e(0,m+1.2,.45),e(0,m+1.55,.5),e(0,m+1.85,.1)],7)}
    else{const m=12.95;tube(Array.from({length:12},(_,j)=>e(Math.cos(j*.5236)*.5,m+Math.sin(j*.5236)*.5,j%2?.14:.2,.2)),5,true);tube([e(0,m,.36),e(0,m+.05,.36,.45)],8);for(const g of [-1,1]){tube([e(g*.6,m+.25,.2),e(g*1.1,m+.35,.24),e(g*1.6,m-.05,.2),e(g*2,m-.4,.12),e(g*2.25,m-.6,.04)],5);tube([e(g*.55,m-.25,.16),e(g*1,m-.35,.18),e(g*1.4,m-.6,.05)],5)}tube([e(-.3,m-.7,.12,.1),e(0,m-.95,.22,.1),e(.3,m-.7,.12,.1)],5)}
  })}

  item(['Wing of the coat of arms','Wappenkorpus'],['A gilded double-headed eagle stands on the dome of the western wing. Garlands of gilded copper run down its edges.','Auf der Kuppel des westlichen Flügels steht ein vergoldeter Doppeladler. Vergoldete Girlanden laufen ihre Kanten hinab.'],()=>{
    const c=-125;wing(c);vault4(c,DOME);paint(WHITE,PLASTER,()=>k.solid(box(c-1.7,-1.8,c+1.7,1.6),17,18.65))
    // Garlands on both sides of every edge, joined in a bow above the eaves.
    const wide=y=>{const i=DOME.findIndex(d=>d[1]>=y);return mix(DOME[i-1][0],DOME[i][0],(y-DOME[i-1][1])/(DOME[i][1]-DOME[i-1][1]))},bow2=[[18.4,.1],[17.7,.5],[16.9,1],[15.9,1.35],[14.9,1.4],[14.2,1.2],[13.8,.7],[13.65,0]]
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])for(const g of [-1,1]){const at=(y,o,up=.12)=>{const w=wide(y),u=g*(w-o);return [c+a*(w+up)+b*u,b*(w+up)-a*u-.1,y]};loose(GILT,PLAIN,()=>{tube(bow2.map(([y,o])=>[...at(y,o),.13]),5);for(let i=0;i<7;i++)for(const t of [.15,.45,.75]){const y=mix(bow2[i][0],bow2[i+1][0],t),o=mix(bow2[i][1],bow2[i+1][1],t),dy=(bow2[i+1][0]-bow2[i][0])*.4,d=(bow2[i+1][1]-bow2[i][1])*.4;for(const e of [-1,1])tube([[...at(y,o),.13],[...at(Math.max(13.3,y+dy-e*d*.3),Math.max(0,o+d+e*.42),.26),.04]],4)}})}
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])rod(GILT,DOME.slice(1).map(([d,y])=>[c+a*(d+.03),b*(d+.03)-.1,y+.05]),.2,.16)
    bullseye(c,5.55,.5,15.1);for(const s of [1,-1])crest(c,s>0?6.6:-6.8,s,true)
    lantern(c,-.1,1.6,18.6,22);const y=onion(c,-.1,22.1,2.75,.84)
    // The eagle.
    loose(GILT,PLAIN,()=>{const e=(u,v,w,d=0)=>[c+u,-.1+d,y+v-.1,w];tube([e(0,.2,.16),e(0,.6,.3),e(0,1.1,.4,.06),e(0,1.55,.34),e(0,1.85,.16)],8);tube([e(0,2.35,.2),e(0,2.55,.3),e(0,2.75,.24),e(0,2.95,.05)],7)
      for(const g of [-1,1]){tube([e(g*.1,1.7,.18),e(g*.32,2,.12),e(g*.34,2.25,.14),e(g*.5,2.3,.1),e(g*.72,2.2,.03)],6);tube([e(g*.34,2.35,.12),e(g*.34,2.55,.1)],6);tube([e(g*.2,1.55,.18),e(g*.75,1.75,.16),e(g*1.15,2.15,.1),e(g*1.3,2.6,.04)],5);for(const [u,v,U,W] of [[.35,1.55,.6,.75],[.55,1.62,.92,.9],[.75,1.72,1.18,1.1],[.92,1.88,1.36,1.4],[1.05,2.05,1.45,1.75],[1.15,2.2,1.48,2.15]])k.beam(V(...e(g*u,v,0)),V(...e(g*U,W,0)),.1,.27);tube([e(g*.18,.6,.13),e(g*.45,.3,.09),e(g*.6,.35,.05)],5);k.beam(V(...e(g*.05,.45,0)),V(...e(g*.25,-.05,0)),.1,.2)}
      k.beam(V(...e(-.65,0,0)),V(...e(-.75,1,0)),.07);tube([e(.62,.2,.05),e(.65,.36,.17),e(.65,.55,.05)],7)})
    for(const [p,q,b,t] of [[-113.4,-1.6,12,15],[-134.6,-1.4,12,14.6]])stack(p,q,b,t,1,1.4)
  })
  item(['Palace church','Schlosskirche'],['The church of St Peter and St Paul closes the palace in the east. It has five gilded domes, one in the middle and four on small towers at the corners.','Die Kirche St. Peter und Paul schließt den Palast im Osten ab. Sie hat fünf vergoldete Kuppeln, eine in der Mitte und vier auf kleinen Türmen an den Ecken.'],()=>{
    const c=125.3;wing(c);vault4(c,DOME);paint(WHITE,PLASTER,()=>k.solid(box(c-1.8,-1.9,c+1.8,1.7),17,18.75))
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
      const p=c+a*5.15,q=b*5.05-.1,o=1.5,r=box(p-o,q-o,p+o,q+o);paint(WHITE,PLASTER,()=>k.solid(r,12,17.6));for(const f of facesOf(r)){loose('#39454d',GLASS,()=>k.polygon(outline('round',.7,1.75).map(([u,v])=>P(f,o+u,14.9+v,.03))));loose(WHITE,PLAIN,()=>{for(const u of [.28,2.72])block(f,u-.2,u+.2,14,17,.1);plate(f,o-.03,o+.03,14.9,16.6,.05);for(const y of [15.4,15.9])plate(f,o-.35,o+.35,y-.03,y+.03,.05)})
        loose(GILT,PLAIN,()=>{arch(f,o,14.9,16.3,.35,.16,.12,6);block(f,o-.55,o+.55,14.62,14.88,.18);block(f,o-.25,o+.25,16.8,17.1,.16);block(f,-.1,3.1,17.2,17.42,.22,-.05,.1);block(f,-.2,3.2,17.42,17.62,.36);for(const u of [.28,2.72])block(f,u-.26,u+.26,16.7,17,.18);for(const u of [.25,.8,1.5,2.2,2.75])block(f,u-.16,u+.16,12.9+(u*4%2)*.25,13.85,.14,-.05,.22)})}
      const [x,z]=L([p,q]);loose(ROOF,PLAIN,()=>k.cone(x,z,1.9,.8,17.6,18.05,8));const y=onion(p,q,18,1.32,1.75);crossOn(p,q,y-.1,1.9);rod(GILT,[[c+a*3.5,b*3.4-.1,17.75],[c+a*2.6,b*2.6-.1,18.35],[c+a*1.8,b*1.8-.1,18.7]],.45,.35)
    }
    bullseye(c,5.5,.45,15.2,.92);for(const s of [1,-1])crest(c,s>0?6.6:-6.8,s,false)
    lantern(c,-.1,1.65,18.7,22.6);const y=onion(c,-.1,22.7,2.75,.84);crossOn(c,-.1,y-.1,3.7);loose(GILT,PLAIN,()=>{const p=c+10.6;cone(p,-.1,.3,.5,13,13.5,8);cone(p,-.1,.5,.06,13.5,14.3,8)});crossOn(c+10.6,-.1,14.3,1)
    const [x,z]=L([128,18.5]);loose('#2f5a3e',PLAIN,()=>k.cone(x,z,.14,.07,0,19,6))
  })

  /* ---- Terrace and Grand Cascade ---- */
  const X=u=>CX+u,water=(r,y)=>k.water(ring(r),y),jet=(p,q,y,h,r=.1,dp=0,dq=0)=>k.using({ink:'#eef4f5',kind:PLAIN,loose:true},()=>{if(dp||dq)tube([0,.17,.34,.5,.66,.83,1].map(s=>[p+dp*s,q+dq*s,y+h*4*s*(1-s)-(1-s<.01?.15:0),r*(.45+s*.9)]),4);else{const n=h>9?12:5;tube(Array.from({length:n+1},(_,i)=>{const s=i/n,w=i&&i<n?r*(.5+s*1.6-(s>.8?(s-.8)*5.5:0))*(.8+roll()*.4):i?.01:r*.5;return [p+(roll()-.5)*r*s,q+(roll()-.5)*r*s,y+h*s,w]}),5)}})
  const LEGS=[[[-.05,0,.5,.056],[-.075,.03,.27,.044],[-.08,0,.02,.026]],[[.05,0,.5,.056],[.1,.07,.27,.044],[.11,-.03,.02,.026]],[[0,0,.46,.08],[0,0,.57,.07],[0,.01,.7,.092],[0,0,.79,.09],[0,0,.84,.034]],[[0,.005,.83,.032],[0,.02,.9,.058],[0,.01,.985,.025]]],UP=g=>[[g*.09,0,.79,.036],[g*.21,.03,.86,.028],[g*.19,.06,1.05,.018]],DOWN=g=>[[g*.09,0,.79,.036],[g*.18,-.02,.64,.028],[g*.13,.09,.52,.018]],OUT=g=>[[g*.09,0,.79,.036],[g*.2,.08,.7,.028],[g*.3,.16,.8,.018]],ROBE=[[-.02,-.04,.6,.07],[-.05,-.07,.35,.09],[-.03,-.05,.02,.1]]
  /** A gilded statue, h high. */
  const hero=(p,q,y,h,arm)=>{const g=roll()<.5?1:-1;loose(GILT,PLAIN,()=>body(p,q,y,roll()*70-35,h,[...LEGS,arm?UP(g):OUT(g),DOWN(-g),...roll()<.55?[ROBE]:[]],5))}
  /** A river god or triton leaning on his urn. */
  const GOD=[[[0,0,0,.5],[0,0,.5,.42],[0,.06,1,.5],[0,.08,1.3,.34],[0,.12,1.42,.15]],[[0,.12,1.38,.15],[0,.2,1.65,.25],[0,.14,1.95,.1]],[[0,.25,1.55,.17],[0,.32,1.25,.05]],[[.1,.1,.2,.36],[.85,.45,.35,.27],[1.35,.75,.05,.15]],[[-.1,.1,.2,.36],[.45,.85,.45,.26],[.6,1.15,0,.15]],[[.42,.05,1.18,.17],[.85,.2,.85,.13],[.7,.6,.75,.09]],[[-.42,.05,1.18,.17],[-.85,.1,.75,.14],[-1.05,.45,.6,.1]],[[-1.1,.05,.45,.26],[-1.15,.45,.42,.34],[-1.2,.85,.36,.18]]]
  const run=(pts,y,o={})=>{for(let i=0;i<pts.length-1;i++){const f=F(pts[i],pts[i+1]);balustrade(f,0,f.long,y,{h:.95,every:2.6,step:.36,ink:WHITE,...o})}}
  /** Panels of green with gilded reliefs in the front of a step, [middle, half the width]. */
  const relief=(g,list,y)=>{for(const [c,w] of list){loose(GREEN,PLAIN,()=>block(g,c-w,c+w,y-.86,y-.28,.15));loose(GILT,PLAIN,()=>{const n=Math.round(w*4);for(let i=0;i<n;i++){const u=c-w*.8+w*1.6*(i+.5)/n,h=.13+roll()*.13;block(g,u-w*.62/n,u+w*.62/n,y-.57-h,y-.57+h,.22+roll()*.06)}})}}
  item(['Grand Cascade','Große Kaskade'],['Two flights of seven steps run down from the terrace to the pool, with gilded statues, reliefs, vases and fountains around the grotto. Peter the Great opened the fountains in August 1723.','Zwei Treppen mit je sieben Stufen führen von der Terrasse zum Becken hinab, mit vergoldeten Statuen, Reliefs, Vasen und Fontänen rund um die Grotte. Peter der Große eröffnete die Wasserspiele im August 1723.'],()=>{
    // Upper wall with doors, niches and gilded masks.
    const f=long(22,X(21.3),X(-21.3),true),u=p=>f.p(X(p)),holes=[-3.25,0,3.25].map(p=>[f.at(u(p)),-3.7,'round',1.35,2.2,1.4,'dark']);for(const p of [-10,-6.7,6.7,10])holes.push([f.at(u(p)),-3.2,'round',1.1,1.9,.5,'dark'])
    paint(WHITE,PLASTER,()=>k.solid(box(X(-21.3),15,X(21.3),22),-5,-.1,{openings:holes,under:false}));loose(WALL,PLASTER,()=>{for(const p of [-11.7,-8.35,-5,-1.62,1.62,5,8.35,11.7])plate(f,u(p)-.36,u(p)+.36,-3.4,-1,.03);for(const s of [-1,1])for(const p of [13.7,19.3]){const a=u(p*s);for(const [b,c,d,e] of [[-1.7,1.7,-3.4,-3.3],[-1.7,1.7,-1.1,-1],[-1.7,-1.6,-3.4,-1],[1.6,1.7,-3.4,-1]])plate(f,a+b*.95,a+c*.95,d,e,.03)}})
    loose(WHITE,PLAIN,()=>{block(f,-.1,f.long+.1,-.5,-.25,.25);block(f,-.2,f.long+.2,-.25,0,.45)});loose(GILT,PLAIN,()=>{for(const s of [-1,1]){const a=u(16.5*s);block(f,a-.75,a+.75,-3.3,-1.4,.35,-.05,.2);block(f,a-.5,a+.5,-2.9,-1.9,.6);for(const e of [-1,1])k.beam(P(f,a+e*.7,-1.4,.3),P(f,a+e*.3,-.9,.3),.35,.25)}});for(const p of [-10,-6.7,6.7,10]){const [x,z]=f.at(u(p),-.15);loose('#cfa15a',PLAIN,()=>{k.cone(x,z,.18,.3,-3.2,-2.4,7);k.cone(x,z,.16,.2,-2.35,-1.9,7)})}
    run([[X(21.3),21.7],[X(-21.3),21.7]],0);for(const s of [1,-1])run(s>0?[[29,20.9],[X(21.3),21.2]]:[[X(-21.3),21.2],[-29,20.9]],0);for(let i=0;i<=12;i++){const p=X(-20.6+i*3.43),[x,z]=L([p,21.7]);vase(x,1,z,1.05,{ink:i>2&&i<10?GILT:'#a5674f'})}
    // Terrace above the grotto, paved in black and white, and the grotto with five arches.
    const front=[[X(12.1),30.2],[X(9.6),29.7],[X(7),30.6],[X(5.5),32.1],[X(-5.5),32.1],[X(-7),30.6],[X(-9.6),29.7],[X(-12.1),30.2]];const G1=[];for(let i=0;i<7;i++){const g=F(front[i],front[i+1]);g.i=i;G1.push(g)}
    const doors=[];for(const [i,c,y,w,h] of [[0,1.27,-10.2,1.7,3.5],[3,2.25,-10.6,1.75,3.9],[3,5.5,-10.6,1.75,3.9],[3,8.75,-10.6,1.75,3.9],[6,1.27,-10.2,1.7,3.5]]){const g=G1[i];doors.push([g.at(c),y,'round',w,h,1.8,'dark']);loose('#9c8a6c',PLAIN,()=>{arch(g,c,y,y+h-w/2,w/2,.35,.18,8);if(i===3)for(const e of [-1.45,1.45])block(g,c+e-.3,c+e+.3,-10.6,-4.4,.28)});loose(GILT,PLAIN,()=>block(g,c-.25,c+.25,y+h+.1,y+h+.75,.36))}
    paint(TUFF,RUBBLE,()=>k.solid(ring([...front,[X(-12.1),24],[X(12.1),24]]),-11,-3.95,{openings:doors,under:false}));for(const g of G1){loose('#b5a78c',PLAIN,()=>{block(g,-.05,g.long+.05,-4.3,-3.95,.4);block(g,0,g.long,-7.2+1.2,-5.8,.16)});if(g.i!==3)balustrade(g,0,g.long,-3.8,{h:.95,every:2.6,step:.36,out:.1,ink:WHITE})}for(const [a,b] of [[0,4.1],[6.9,11]])balustrade(G1[3],a,b,-3.8,{h:.95,every:2,step:.36,out:.1,ink:WHITE})
    checker(X(-20.8),22,X(20.8),30,-3.86);
    {const [x,z]=G1[3].at(5.5,-.1);loose(GILT,PLAIN,()=>{k.cone(x,z,1.1,.7,-3.9,-3.2,8);for(const s of [-1,1]){const [a,b]=G1[3].at(5.5+s*.75,-.1);k.cone(a,b,.4,.3,-3.4,-2.5,7);k.cone(a,b,.17,.12,-2.45,-2.05,7);k.beam([a,-2.6,b],P(G1[3],5.5+s*.1,-2.2,.2),.18);k.beam([a,-3.3,b],P(G1[3],5.5+s*1.5,-3.6,.1),.3)}})}
    // The two flights: seven basins, green marble and gilded reliefs between them, statues at both sides.
    for(const s of [1,-1]){const a=12.35,b=20.75,top=-3.95,W=(p,q)=>[X(p*s),q];for(let i=0;i<7;i++){
      const q0=30+i*3.1,q1=q0+3.1,y=top-i*.98,r=[W(a,29),W(b,29),W(b,q1),W(a,q1)];paint('#8f8168',PLASTER,()=>k.solid(ring(r),-11.4,y-.18,{under:false}));loose(MARBLE,PLAIN,()=>{k.solid(ring([W(a-.05,q0-.4),W(b+.05,q0-.4),W(b+.05,q1+.22),...[.75,.5,.25].map((t,j)=>W(a+(b-a)*t,q1+(j===1?.5:.4))),W(a-.05,q1+.22)]),y-.18,y)});sheet('#bcc6c0',[W(a+.4,q0+.1),W(b-.4,q0+.1),W(b-.4,q1-.5),W(a+.4,q1-.5)],y+.03,PLAIN)
      const g=long(q1,X(a*s),X(b*s),true),l=g.long;loose(MARBLE,PLAIN,()=>block(g,.1,l-.1,y-.98,y-.18,.1));relief(g,[[1.15,.75],[2.9,.62],[l/2,1.05],[l-2.9,.62],[l-1.15,.75]],y)
      for(const e of [a-.35,b+.4]){paint(GRANITE,PLAIN,()=>k.solid(ring([W(e-.42,q0-.2),W(e+.42,q0-.2),W(e+.42,q1),W(e-.42,q1)]),-11.4,y+.25,{under:false}));if(i<6)hero(X(e*s),q0+1.2,y+.25,1.9,(i+(e>15))%3===0);else{const [x,z]=L(W(e,q0+1.2));vase(x,y+.25,z,1.3,{ink:GILT})}}
      for(const p of [a+2,b-2])jet(X(p*s),q0+1.4,y,1.6+(i%2)*.4,.07)
    }}
    // The floor before the grotto, the raised basin with its ring of flowers, and three broad steps to the pool.
    paint(STONE,PLAIN,()=>k.solid(box(X(-12),29,X(12),52.4),-14.5,-10.6,{under:false}));sheet('#aaa7a1',[[X(-11.6),32.3],[X(11.6),32.3],[X(11.6),52.2],[X(-11.6),52.2]],-10.56,PAVING);const plateau=w=>[[X(-w),50],[X(-w),39.6],[X(-w+.5),38.2],[X(-w+2.2),37.3],[X(w-2.2),37.3],[X(w-.5),38.2],[X(w),39.6],[X(w),50]];paint(MARBLE,PLAIN,()=>k.solid(ring(plateau(6.8)),-12,-9.95));water(plateau(6.4),-9.88)
    loose('#7a6a3c',LEAVES,()=>{for(const [r,w] of [[4.2,.5],[1.6,.45]])for(let i=0;i<24;i++){const a=i*.2618,b=a+.2618;k.beam(V(X(Math.cos(a)*r),43.4+Math.sin(a)*r*.9,-9.75),V(X(Math.cos(b)*r),43.4+Math.sin(b)*r*.9,-9.75),w,.4)}});for(let i=0;i<14;i++){const a=i*.4488;jet(X(Math.cos(a)*4.2),43.4+Math.sin(a)*3.8,-9.6,1.7,.06,-Math.cos(a)*2.4,-Math.sin(a)*2.2)}jet(X(0),43.4,-9.7,3.4,.1)
    for(let i=0;i<3;i++){const y=-10.1-i*.95,q=50+i*3;paint('#8f8168',PLASTER,()=>k.solid(box(X(-7),49,X(7),q+2.6),-15,y-.16,{under:false}));loose(MARBLE,PLAIN,()=>k.solid(box(X(-7.15),q-.4,X(7.15),q+2.9),y-.16,y));sheet('#bcc6c0',[[X(-6.7),q],[X(6.7),q],[X(6.7),q+2.5],[X(-6.7),q+2.5]],y+.03,PLAIN);const g=long(q+2.6,X(7),X(-7),true);loose(MARBLE,PLAIN,()=>block(g,.1,13.9,y-.95,y-.16,.1));relief(g,[[1.4,1],[4.2,1.2],[7,1],[9.8,1.2],[12.6,1]],y)}
    paint('#b59a8a',PLAIN,()=>k.solid(box(X(-7.4),58.4,X(7.4),62.2),-16.5,-13.7,{under:false}))
    // Lower terrace and the walls of the pool with their niches, urns and river gods.
    for(const s of [1,-1]){const W=(p,q)=>[X(p*s),q],r=[W(7.2,51.6),W(28.6,51.6),W(28.6,60.4),W(21,62.2),W(12.6,62),W(10.2,61),W(8.2,59.4),W(7.2,57.2)];paint(TUFF,RUBBLE,()=>k.solid(ring(r),-16.5,-10.85,{under:false}));sheet('#b9b0a6',r,-10.8,PAVING);const edge=[W(21,62.2),W(12.6,62),W(10.2,61),W(8.2,59.4),W(7.2,57.2)];const e=s>0?edge:[...edge].reverse();for(let i=0;i<4;i++){const g=F(e[i],e[i+1]);loose('#b5a78c',PLAIN,()=>block(g,-.05,g.long+.05,-11.1,-10.8,.2));relief(g,[[g.long/2,Math.min(1.3,g.long*.3)]],-11.6)}
      for(const p of [10.6,12.4,14.4,19.4,21.6]){const [x,z]=L(W(p,62.7));loose('#dfe3d2',PLAIN,()=>{for(let i=0;i<4;i++)k.cone(x,z,.34-i*.03,.3-i*.03,-14.2+i*.68,-13.7+i*.68,7)});loose(GREEN,PLAIN,()=>k.cone(x,z,.24,.24,-14.2,-11.7,6))}
      const [x,z]=L(W(16.8,64.4));paint(TUFF,RUBBLE,()=>k.cone(x,z,1.9,1.5,-16.5,-12.3,9));loose(GILT,PLAIN,()=>body(X(16.8*s),64.5,-12.4,s*8,1.05,GOD));jet(X(16.8*s),65,-11.4,2.4,.08,-3*s,6)}
    for(const [p,q,y] of [[7.6,51.4,-10.1],[-7.6,51.4,-10.1],[7.6,57,-11],[-7.6,57,-11]])hero(X(p),q,y,1.8,true)
    const mild=[...BASIN];void mild
    for(const [p,q] of [[5.4,35],[-5.4,35],[9.4,36],[-9.4,36]]){const [x,z]=L([X(p),q]);vase(x,-10.55,z,1.2,{ink:WHITE})}
    for(const s of [1,-1])for(let i=0;i<6;i++)jet(X(s*8.2),39+i*2,-10.5,2.2,.06,-s*2.4,0)
  })
  /** Slabs of black and white. */
  function checker(p0,q0,p1,q1,y,step=1.05){sheet('#d8d4c8',[[p0,q0],[p1,q0],[p1,q1],[p0,q1]],y,PLAIN);loose('#77746f',PLAIN,()=>{const n=Math.round((p1-p0)/step),e=(p1-p0)/n,c=Math.round((q1-q0)/step),g=(q1-q0)/c;for(let i=0;i<n;i++)for(let j=i%2;j<c;j+=2)k.quad(V(p0+i*e,q0+j*g,y+.02),V(p0+(i+1)*e,q0+j*g,y+.02),V(p0+(i+1)*e,q0+(j+1)*g,y+.02),V(p0+i*e,q0+(j+1)*g,y+.02))})}

  item(['Samson Fountain','Samsonbrunnen'],['Samson tears open the jaws of the lion: Russia’s victory over Sweden at Poltava in 1709. The jet from the lion’s mouth is the tallest of the park.','Samson reißt dem Löwen den Rachen auf: Russlands Sieg über Schweden bei Poltawa 1709. Der Strahl aus dem Löwenmaul ist der höchste des Parks.'],()=>{
    const p=.7,q=76.6,dark=['#4c463b','#565045','#413e35'];for(let i=0;i<46;i++){const a=i*2.4,r=i<20?3.6+roll()*.5:i<34?2.5+roll()*.4:1.2*roll(),y=i<20?-14.6:i<34?-13.8:-13,w=1.05+roll()*.5;paint(dark[i%3],PLAIN,()=>cone(p+Math.cos(a)*r,q+Math.sin(a)*r,w,w*(.45+roll()*.2),y,y+.95+roll()*.45,5+i%2))}paint(dark[0],PLAIN,()=>{cone(p,q,3.9,3.3,-16.6,-13.7,12);cone(p,q,3.3,1.7,-13.7,-12.1,10);cone(p,q,1.7,1.2,-12.1,-11.75,9)})
    loose(GILT,PLAIN,()=>{
      for(let i=0;i<8;i++){const a=i*.7854+.39,low=i%2;body(p+Math.cos(a)*(low?4:2.6),q+Math.sin(a)*(low?4:2.6),low?-13.5:-12.7,90-a*57.3,1,[[[0,-.5,.3,.08],[0,-.2,.05,.22],[0,.3,.05,.28],[0,.6,.2,.2],[0,.85,.2,.08]],[[0,-.45,.3,.05],[.2,-.7,.6,.14],[0,-.9,.75,.04]]])}
      // Samson and the lion.
      body(p,q,-11.8,0,1,[
        [[-.3,0,1.75,.28],[-.5,.25,.95,.22],[-.55,-.05,.12,.13],[-.56,.3,.05,.09]],[[.2,-.1,1.75,.28],[.36,.15,1,.22],[.3,-.35,.12,.13],[.32,0,.05,.09]],
        [[-.05,-.05,1.5,.4],[-.05,-.03,1.75,.36],[-.05,0,1.98,.31],[0,.12,2.4,.41],[.05,.22,2.8,.42],[.1,.28,3,.17]],[[.1,.28,2.95,.16],[.12,.34,3.12,.17],[.14,.4,3.33,.23],[.13,.34,3.6,.1]],[[.13,.5,3.2,.12],[.13,.62,3,.04]],
        [[-.36,.2,2.82,.18],[-.78,.5,2.38,.14],[-.25,.95,2.12,.1]],[[.5,.25,2.82,.18],[.98,.55,2.42,.14],[.45,1.05,2.28,.1]],[[-.3,-.3,2.7,.12],[-.7,-.75,2.1,.2],[-.6,-.8,1.2,.24],[-.8,-.95,.5,.08]],
        [[-.95,.2,.35,.32],[-.6,.5,.8,.42],[-.15,.7,1.3,.44],[.1,.85,1.65,.42]],[[.05,.8,1.45,.4],[.1,.92,1.78,.52],[.12,1.02,2.08,.42],[.12,1.02,2.3,.16]],[[.12,1.2,2.12,.24],[.12,1.52,2.38,.12]],[[.12,1.2,1.9,.2],[.12,1.5,1.82,.1]],
        [[-.85,.35,.55,.28],[-1.15,.85,.4,.17],[-1,.75,.05,.12],[-1,1,.03,.1]],[[-.6,.6,.6,.28],[-.5,1.15,.5,.17],[-.45,1,.05,.12],[-.45,1.25,.03,.1]],[[.4,.85,1.55,.18],[.8,1.05,1.25,.12],[.72,.8,.9,.1]],[[-.2,.95,1.5,.18],[-.45,1.35,1.3,.12],[-.4,1.25,.95,.1]],
        [[-1.05,.1,.4,.08],[-1.55,-.2,.55,.06],[-1.5,-.35,1.15,.06],[-1.3,-.3,1.4,.12],[-1.2,-.3,1.6,.03]]],7)
    });jet(p+.12,q+1.25,-9.55,19.5,.13);for(let i=0;i<8;i++){const a=i*.7854+.39,low=i%2;jet(p+Math.cos(a)*(low?4.8:3.4),q+Math.sin(a)*(low?4.8:3.4),low?-13.3:-12.4,low?.7:2.6,.04,Math.cos(a)*(low?5.5:7),Math.sin(a)*(low?5.5:7))}
    // Tritons at the mouth of the canal.
    for(const s of [1,-1]){const c=X(s*6.7)+.4;loose(GILT,PLAIN,()=>body(c,92,-13,s>0?-50:50,.95,GOD));jet(c-s*.9,91.2,-11.2,2.4,.07,-s*3,-9)}
  })
  const ccw3=r=>{const [a,b,c]=r;return (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0?r:[...r].reverse()}
  // Edge of the pool and of the canal, bowls with fountains along it.
  item(['Sea Canal','Meereskanal'],['Guests once came from the sea by boat up this canal to the foot of the cascade.','Gäste kamen einst vom Meer mit dem Boot diesen Kanal herauf bis zum Fuß der Kaskade.'],()=>{
    water(BASIN,POOL);water([[7,91],[7,378],[-4.9,378],[-5.1,91]],POOL)
    // The edge of granite with a strip of lawn behind it.
    for(const l of [[[7,378],[7,230],...BASIN.slice(0,5).reverse()],[...BASIN.slice(5).reverse(),[-5.1,230],[-5.1,378]]]){
      const n=l.slice(1).map((b,i)=>{const a=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(a[1]-b[1])/d,(b[0]-a[0])/d]}),at=(i,o)=>{const a=n[Math.max(0,i-1)],b=n[Math.min(n.length-1,i)],c=1+a[0]*b[0]+a[1]*b[1];return [l[i][0]+(a[0]+b[0])/c*o,l[i][1]+(a[1]+b[1])/c*o]}
      for(let i=0;i<n.length;i++){paint('#bda898',PLAIN,()=>k.solid(ring([at(i,0),at(i+1,0),at(i+1,.95),at(i,.95)]),-16.5,-12.2,{under:false}))
        const m=Math.max(1,Math.round(Math.hypot(l[i][0]-l[i+1][0],l[i][1]-l[i+1][1])/8)),e=(t,o)=>{const a=at(i,o),b=at(i+1,o),q=a[1]+(b[1]-a[1])*t;return V(a[0]+(b[0]-a[0])*t,q,o<1?-12.3:line(FALL,q)+.02)}
        k.using({ink:LAWN,kind:CLOTH,loose:true},()=>{for(let j=0;j<m;j++)for(const [a,b] of [[.9,2.9],[2.9,7]])k.quad(...ccw3([e(j/m,a),e((j+1)/m,a),e((j+1)/m,b),e(j/m,b)]))})}
    }
    paint(STONE,PLAIN,()=>k.solid(box(-6,377.6,8,379.2),-20.5,-13.95,{under:false}));for(const q of [262,376]){paint('#cfcac0',PLAIN,()=>k.solid(box(-9,q-2.2,11,q+2.2),-12.2,-11.75));for(const e of [-2.1,2.1]){const f=long(q+e,-9,11,e>0);rail(f,0,f.long,-11.75,0,1.1)}}
    for(let i=0;i<13;i++){const q=107.8+i*19.45;if(Math.abs(q-262)<5)continue;for(const p of [9.7,-7.75]){const [x,z]=L([p,q]),y=ground(x,z);loose('#d9d2c2',PLAIN,()=>{k.cone(x,z,1.3,1.75,y-.3,y+.45,16);k.cone(x,z,1.75,1.45,y+.45,y+.5,16,{over:false})});k.using({ink:'#5b6156',kind:16,loose:true},()=>k.lid(ccw(Array.from({length:14},(_,j)=>[x+Math.cos(j*.4488)*1.45,z+Math.sin(j*.4488)*1.45])),y+.44));loose(GILT,PLAIN,()=>k.cone(x,z,.16,.08,y+.3,y+.8,6));jet(p,q,y+.7,3.6,.07);if(i<9)jet(p>0?7:-5.1,q,-12.5,.8,.05,p>0?-3.4:3.4,0)}}
    for(let i=0;i<34;i++)for(const p of [16.3,-14.2]){const q=101+i*4.6,[x,z]=L([p,q]);t.tree(x,z,{h:4.6+roll(),kind:'cypress',ink:'#3f5a3a'})}
  })

  /* ---- Slope, stairs and the Lower Park ---- */
  const flat=(ink,r,up=.06,kind=CLOTH,e=6)=>{const ps=r.map(a=>a[0]),qs=r.map(a=>a[1]);k.using({ink,kind,loose:true},()=>{const p0=Math.min(...ps),p1=Math.max(...ps),q0=Math.min(...qs),q1=Math.max(...qs),n=Math.max(1,Math.round((p1-p0)/e)),c=Math.max(1,Math.round((q1-q0)/e)),y=(p,q)=>ground(...L([p,q]))+up;for(let i=0;i<n;i++)for(let j=0;j<c;j++){const a=p0+(p1-p0)*i/n,b=p0+(p1-p0)*(i+1)/n,d=q0+(q1-q0)*j/c,g=q0+(q1-q0)*(j+1)/c;k.quad(V(a,d,y(a,d)),V(b,d,y(b,d)),V(b,g,y(b,g)),V(a,g,y(a,g)))}})},area=(ink,p0,q0,p1,q1,up,kind,e)=>flat(ink,[[p0,q0],[p1,q1]],up,kind,e)
  sheet(GRAVEL,[[-150,-33],[150,-33],[150,21],[-150,21]],-.06,PLAIN);for(const s of [1,-1]){area(GRAVEL,s>0?28.4:-126,56.2,s>0?126:-28.4,61.6,.12,PLAIN,3);area(GRAVEL,s>0?26:-35,61.6,s>0?35:-26,97,.12,PLAIN,3);area(GRAVEL,s>0?15:-20,97,s>0?21:-14,370,.12,PLAIN,5)}
  item(['Terrace stairs','Terrassentreppen'],['Long flights of granite lead from the terrace down to the Lower Park.','Lange Granittreppen führen von der Terrasse in den Unteren Park.'],()=>{
    for(const c of [31,-31,134.5,-135.5]){const w=Math.abs(c)<40?3.7:3,y=[[20.8,0],[30,-3.6],[31.6,-3.6],[41,-7.1],[42.6,-7.1],[52,-10]];paint('#a5958a',PLAIN,()=>{for(let i=0;i<5;i++){const [a,h]=y[i],[b,g]=y[i+1];if(h===g)k.solid(box(c-w/2,a,c+w/2,b),h-1.5,h);else{const A=L([c,b]),B=L([c,a]);k.stairs([...A,g],[...B,h],w,{solidTo:g-1.6})}}for(let i=0;i<5;i++)k.solid(box(c-w/2-i*.35,51.6,c+w/2+i*.35,53+i*.5),-12,-10-i*.17,{under:false})});for(const e of [-1,1]){loose('#968a7e',PLAIN,()=>{for(let i=0;i<5;i++)k.beam(V(c+e*(w/2+.2),y[i][0],y[i][1]+.05),V(c+e*(w/2+.2),y[i+1][0],y[i+1][1]+.05),.4,.5)});if(Math.abs(c)<40)hero(c+e*(w/2+.9),52.8,-9.3,2.2,e>0)}}
    for(const s of [1,-1]){run(s>0?[[132.5,21.2],[33.2,21.2]]:[[-33.2,21.2],[-133.5,21.2]],0,{every:7.4,step:.5,pier:.5});paint('#a5958a',PLAIN,()=>k.solid(box(s>0?33:-131,55.2,s>0?131:-33,56),-12,-9.75,{under:false}));loose('#d9d2c2',PLAIN,()=>k.solid(box(s>0?35:-130,53.4,s>0?130:-35,54.3),-11,-9.45,{under:false}))}
    // Small cascades of the terrace fountains.
    for(const c of [43.2,61.5,80,98.5,116.5,-42.4,-61,-79.5,-97.6,-115.6]){const [x,z]=L([c,42]),y=ground(x,z);loose('#d9d2c2',PLAIN,()=>{k.cone(x,z,1.05,1.3,y-.4,y+.35,14);for(let i=0;i<5;i++){k.solid(box(c-.75,45+i*1.7,c+.75,46.7+i*1.7),-12,-7.45-i*.42,{under:false});for(const e of [-1,1])k.solid(box(c+e*.9-.18,45+i*1.7,c+e*.9+.18,46.7+i*1.7),-12,-7.15-i*.42,{under:false})}});jet(c,42,y+.2,3.2,.07)}
  })
  // Parterres with scrolls of flowers and hedges.
  const scroll=(p,q,r,ink,s=1,m=1)=>loose(ink,CLOTH,()=>{let a=null;for(let i=0;i<=16;i++){const h=i/16*5.2,w=r*(1-i/22),b=V(p+s*Math.cos(h)*w,q+m*Math.sin(h)*w,ground(...L([p,q]))+.12);if(a)k.beam(a,b,.75*(1-i/28),.1);a=b}})
  for(const s of [1,-1]){area(LAWN,s>0?37:-124,63,s>0?124:-37,79,.07,CLOTH,8);for(const c of [40,121])for(let i=0;i<4;i++){const [x,z]=L([c*s+(i%2)*.4,64.5+i*4.4]);t.tree(x,z,{h:2.8,kind:'cypress',ink:'#38533a'})}for(const c of [48,114])for(const [d,e,r,ink] of [[-3,0,3,'#e6e0d2'],[4.4,3.2,2.2,'#c07a5c'],[4.4,-3,2,'#e6e0d2'],[-3.6,1,4.2,'#c07a5c']])scroll(c*s+d*s*(c<80?1:-1),71+e,r,ink,s*(c<80?1:-1),e<0?-1:1)
    loose(HEDGE,LEAVES,()=>{for(const q of [63.2,78.8]){const a=V(s*38,q,-10.5),b=V(s*123,q,-10.5);k.beam(a,b,.5,.7)}})
    // Round basins of the Italian and the French fountain.
    const c=s*36+(s<0?-1:0),[x,z]=L([s*81,86]);loose('#d9d2c2',PLAIN,()=>k.cone(x,z,8.4,8.4,-11.5,-10.4,36,{over:false}));k.using({ink:'#5b6156',kind:16,loose:true},()=>k.lid(ccw(Array.from({length:36},(_,i)=>[x+Math.cos(i*.17453)*8,z+Math.sin(i*.17453)*8])),-10.45));jet(s*81,86,-10.4,6,.12);void c}
  item(['Voronikhin colonnades','Woronichin-Kolonnaden'],['Two colonnades of granite and marble with gilded domes frame the pool. Andrey Voronikhin designed them at the beginning of the 19th century.','Zwei Kolonnaden aus Granit und Marmor mit vergoldeten Kuppeln fassen das Becken ein. Andrei Woronichin entwarf sie zu Beginn des 19. Jahrhunderts.'],()=>{
    for(const s of [1,-1]){const o=s>0?0:.9,a=22*s,b=(43+o)*s,y=-12.2,wall=[Math.min(a,b),s>0?101.4:102.2,Math.max(a,b),s>0?106.4:107.2],[p0,q0,p1,q1]=wall;paint(MARBLE,PLAIN,()=>{k.solid(box(p0,q0,p1,q1),-13,y+.5,{under:false});k.solid(box(p0,q0,p1,q1),y+3.9,y+4.6)});for(const q of [q0+.5,q1-.5])for(let i=0;i<=8;i++){const [x,z]=L([p0+.6+(p1-p0-1.2)*i/8,q]);loose('#b9aca2',PLAIN,()=>{k.cone(x,z,.3,.26,y+.5,y+3.6,9);k.cone(x,z,.27,.42,y+3.6,y+3.9,8)})}for(const q of [q0,q1]){const f=long(q,p0,p1,q===q1);balustrade(f,0,f.long,y+4.6,{h:.9,every:3,step:.8,out:-.2,ink:MARBLE})}
      // The pavilion at the outer end with its dome.
      const c=(46.8+o)*s,q=104.4+(s>0?0:.6),r=box(c-4,q-5,c+4,q+5),open=facesOf(r).map(f=>[f.at(f.long/2),y+.6,'round',2,3.6,.8,'dark']);paint(MARBLE,PLAIN,()=>k.solid(r,-13,y+5.4,{openings:open,under:false}));for(const f of facesOf(r)){loose(WHITE,PLAIN,()=>{block(f,-.1,f.long+.1,y+5,y+5.4,.3);arch(f,f.long/2,y+.6,y+3.2,1,.25,.12,8)});balustrade(f,0,f.long,y+5.4,{h:.8,every:3,step:.8,out:-.2,ink:MARBLE})}const [x,z]=L([c,q]);paint(GILT,PLAIN,()=>{for(const [d,e,h,g] of [[3.3,3.3,5.4,5.9],[3.2,2.9,5.9,6.7],[2.9,2.1,6.7,7.4],[2.1,1,7.4,7.9],[1,.05,7.9,8.1]])k.cone(x,z,d,e,y+h,y+g,20)})}
  })

  /* ---- Upper Garden ---- */
  const hedge=(p0,q0,p1,q1,y0,y1,w=1.8,ink=HEDGE,trunks=0)=>{const [a,b]=[G(p0,q0),G(p1,q1)];k.using({ink,kind:LEAVES,loose:true},()=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/9));for(let i=0;i<n;i++){const s=(e)=>[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e],[c,d]=s(i/n),[e,g]=s((i+1)/n),h=y1+(roll()-.5)*.25;k.beam(V(c,d,(y0+h)/2),V(e,g,(y0+h)/2),w,h-y0)}});if(trunks)loose('#5d4a35',WOOD,()=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/trunks);for(let i=0;i<=n;i++){const e=i/n,[x,z]=L([a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]);k.cone(x,z,.14,.1,-.1,y0+.4,5,{under:false,over:false})}})}
  /** A clipped ball and a clipped cone of yew. */
  const ball=(p,q,h=1.7)=>{const [x,z]=L(G(p,q));k.using({ink:'#4d6b34',kind:LEAVES,loose:true},()=>{for(const [a,b,c,d] of [[.36,.56,0,.3],[.56,.5,.3,.68],[.5,.06,.68,1]])k.cone(x,z,a*h,b*h,c*h-.02,d*h,8,{under:false,over:false})})},yew=(p,q,h)=>{const [x,z]=L(G(p,q));k.using({ink:'#35502f',kind:LEAVES,loose:true},()=>{k.cone(x,z,h*.19,h*.2,.1,h*.18,9,{under:false,over:false});k.cone(x,z,h*.2,h*.03,h*.18,h,9,{under:false})})}
  const bed=(p0,q0,p1,q1,ink=LAWN,up=.05)=>sheet(ink,[G(p0,q0),G(p1,q0),G(p1,q1),G(p0,q1)],up)
  item(['Upper Garden','Oberer Garten'],['The garden behind the palace has five basins. Neptune in the largest was cast in Nuremberg and came to Peterhof in 1799.','Der Garten hinter dem Palast hat fünf Becken. Der Neptun im größten wurde in Nürnberg gegossen und kam 1799 nach Peterhof.'],()=>{
    k.using({ink:GRAVEL,kind:PLAIN,loose:true},()=>k.lid(ring([G(-9,-462),G(9,-462),G(9,-408),G(127,-408),G(127,-33),G(-127,-33),G(-127,-408),G(-9,-408)]),-.02,PONDS.map(ring)));PONDS.forEach((r,i)=>{water(r,-.45);const n=r.length;loose('#d8d2c4',PLAIN,()=>{for(let j=0;j<n;j++)k.beam(V(...r[j],.05),V(...r[(j+1)%n],.05),.8,.5)});loose('#8d7a6a',PLAIN,()=>{for(let j=0;j<n;j++)k.beam(V(...r[j],-.6),V(...r[(j+1)%n],-.6),.3,1.2)});void i})
    for(const s of [1,-1]){
      // Lawns and yews along the axis.
      for(const [a,b,c,d] of [[2.6,-59,16,-34],[2.6,-92,16,-64.5],[3,-150,16,-133],[3,-181,16,-158],[18.6,-98,22.6,-34],[18.6,-154,22.6,-120],[18.6,-183,22.6,-157.5]])bed(Math.min(a*s,c*s),b,Math.max(a*s,c*s),d);for(const [p,q,h] of [[5,-37,5],[16.4,-37,5.6],[5,-57,5.4],[16.4,-57,5.6],[4.6,-66.5,5],[16.4,-68,5.4],[4.4,-87,5],[16.4,-94,5.4],[16.4,-120,4.8],[4.2,-134,3],[16.4,-134,3],[3.8,-146,2.4],[16.2,-146,2.4],[3.8,-160,2.4],[16.2,-160,2.6],[4,-172,2.4],[16.4,-178,4.6],[10,-134,2],[10,-148,2],[10,-160,2],[16,-25,5],[5,-25,4.8]])yew(p*s,q,h)
      for(const q of [-48,-72])ball(10*s,q,2)
      // Four rows of clipped limes on each side, two outside, blocks beside the palace.
      for(const p of [27.4,34.2,41,47.4]){for(const [a,b] of [[-34,-97],[-103,-178],[-183,-283]])hedge(p*s,a,p*s,b,.9,5.4,1.7,p>40?HEDGE:'#5c7a39',7);bed(p*s-.7*s-.9,-283,p*s-.7*s+.9,-34,'#7d8f55',.01)}for(const p of [115.5,124.5])hedge(p*s,-26,p*s,-300,.9,6.2,2.2,'#55733a',8);hedge(133*s,-26,133*s,-300,.9,6.6,2.4,'#55733a',9)
      hedge(25.5*s,-15.6,51*s,-15.6,1.5,4.4,2.6,HEDGE,5);hedge(81*s,-26,111*s,-26,2.2,5.6,2.4,HEDGE,5);hedge(81*s,-29.4,111*s,-29.4,2.2,5.6,2.4,HEDGE,5)
      // Groves within hedges.
      const w=q=>[53.4,111.6];for(const q of [-101.6,-106.4,-112])hedge(w()[0]*s,q,w()[1]*s,q,1.2,5.2,2,HEDGE,6);for(const [a,b] of [[-117.6,-180.6],[-186,-282]]){bed(Math.min(53*s,112*s),b,Math.max(53*s,112*s),a,'#5f8a3e',.03);for(const [p,q,u,v] of [[53.6,a,53.6,b],[111.4,a,111.4,b],[53.6,b,79,b],[85,b,111.4,b],[53.6,a,79,a],[85,a,111.4,a]])hedge(p*s,q,u*s,v,0,1.9,1.1);hedge(57*s,b+4,78*s,b+4,0,2.4,1);hedge(86*s,b+4,108*s,b+4,0,2.4,1)
        area(GRAVEL,...G(82*s-1.6,b),...G(82*s+1.6,a),.09,PLAIN,20);for(let p=59;p<108;p+=6.4)for(let q=b+8;q<a-5;q+=6.4){if(Math.abs(p-82)<3.6||Math.hypot(p-82,q-(a+b)/2)<8)continue;const [x,z]=L(G((p+roll()*2.4)*s,q+roll()*2.4));t.tree(x,z,{h:6.5+roll()*3,kind:'crown',ink:['#5f7d3c','#6f8c45','#547038','#7a9348'][Math.floor(roll()*4)]})}}
      // The outer beds, arbours and the wood before the street.
      for(const [a,b] of [[-296,-302],[-308,-318]])bed(Math.min(48*s,122*s),b,Math.max(48*s,122*s),a);
      // Hedges in three squares around a grove with a round arbour.
      for(const [o,y,w] of [[0,1,1],[4.5,2.8,1.6],[10,2.4,1.3]]){const [a,b,c,d]=[36+o,123-o,-386+o*.4,-302-o];hedge(a*s,c,a*s,d,0,y,w);hedge(b*s,c,b*s,d,0,y,w);for(const q of [c,d]){hedge(a*s,q,77.5*s,q,0,y,w);hedge(82.5*s,q,b*s,q,0,y,w)}}
      bed(Math.min(36*s,78.6*s),-386,Math.max(36*s,78.6*s),-302,LAWN,.04);bed(Math.min(81.4*s,123*s),-386,Math.max(81.4*s,123*s),-302,LAWN,.04)
      for(let i=0;i<14;i++){if(i===3||i===10)continue;const a=i*.4488+.22,b=a+.4488;hedge((80+Math.cos(a)*11)*s,-343+Math.sin(a)*11,(80+Math.cos(b)*11)*s,-343+Math.sin(b)*11,0,3,1.8,'#86a03c')}
      for(let i=0;i<44;i++){const a=roll()*6.28,d=14+roll()*12;if(Math.abs(Math.cos(a)*d)<3)continue;const [x,z]=L(G((80+Math.cos(a)*d)*s,-343+Math.sin(a)*d));t.tree(x,z,{h:5+roll()*3,kind:'crown',ink:['#6f8c45','#7a9348','#5f7d3c'][i%3]})}
      // Lawns with clipped balls around the round basin, tall hedges and trellis arbours beside them.
      for(const [q0,q1] of [[-333,-302],[-405,-372]])bed(Math.min(3.4*s,17*s),q0,Math.max(3.4*s,17*s),q1);bed(Math.min(21*s,25.4*s),-396,Math.max(21*s,25.4*s),-301)
      for(const q of [-303,-310,-317,-324,-331,-374,-381,-388,-395,-403])for(const p of [4,16.4])ball(p*s,q)
      hedge(31.5*s,-376,31.5*s,-294,.9,5.6,3.4,'#6f8c3e',8)
      {const [x,z]=L(G(32*s,-384));loose('#e9efe9',PLAIN,()=>{k.cone(x,z,2.7,2.6,0,4,8);k.cone(x,z,3,2.6,4,4.5,8);k.cone(x,z,2.6,1.5,4.5,6,8);k.cone(x,z,1.5,.3,6,7.4,8);k.cone(x,z,.3,.05,7.4,9,6)})}
      for(const q of [-391,-398])hedge(29*s,q,135*s,q,.9,6,3,'#4f6d38',9)
      for(let i=0;i<30;i++){const [x,z]=L(G((40+i*3.2+roll()*2)*s,-403-roll()*12));t.tree(x,z,{h:15+roll()*4,kind:'spruce',ink:['#2f4a30','#38543a'][i%2]})}
      for(let i=0;i<11;i++)for(let j=0;j<5;j++){const [x,z]=L(G((14+i*12+roll()*8)*s,-452+j*8.5+roll()*6));if(j>2&&i<1)continue;t.tree(x,z,{h:12+roll()*5,kind:'crown',ink:['#4f6b35','#46633a','#5f7d3c'][(i+j)%3]})}
    }
    // Lawn around Neptune.
    k.using({ink:LAWN,kind:CLOTH,loose:true},()=>k.lid(ring(PONDS[3].map(([p,q])=>[-3.4+(p+3.4)*1.3,-239+(q+239)*1.13])),.03,[ring(PONDS[3])]))
    // Fountains: vase in the oak basin, Apollo in the square ones, Neptune.
    const splash=(p,q,h)=>{jet(p,q,.6,h,.1);const [x,z]=L([p,q]);loose('#7d705e',RUBBLE,()=>k.cone(x,z,2,1.1,-1.4,.2,9));loose('#8d8a55',PLAIN,()=>{k.cone(x,z,.4,.3,.2,1,8);for(let i=0;i<6;i++)k.beam([x,.2,z],[x+Math.cos(i*1.047)*2.5,-.1,z+Math.sin(i*1.047)*2.5],.4,.4)})};splash(-.8,-112.4,4);splash(-4.1,-352.7,4);loose(GILT,PLAIN,()=>{for(const [a,b] of [[-5.5,-5.5],[5.5,-5.5],[-5.5,5.5],[5.5,5.5]])body(-4.1+a,-352.7+b,-.5,Math.atan2(a,b)*57.3,1.2,[[[0,-.8,.9,.06],[0,-.6,.4,.18],[0,-.1,.15,.34],[0,.5,.3,.26],[0,.75,.75,.14],[0,1,.85,.05]],[[.2,-.1,.3,.12],[.5,-.4,.8,.05]],[[-.2,-.1,.3,.12],[-.5,-.4,.8,.05]]])});for(const p of [80.6,-81.6]){splash(p,-73,6);const [x,z]=L([p,-73]);vase(x,.6,z,1.8,{ink:WHITE})}
    {const [p,q]=[-3.5,-239.4],[x,z]=L([p,q]),D='#4b5148';paint('#8d7f70',RUBBLE,()=>{k.solid(box(p-4.4,q-3.6,p+4.4,q+3.6),-1.6,.5);k.solid(box(p-2.6,q-2.2,p+2.6,q+2.2),.5,1.8)});paint('#b8aea0',PLAIN,()=>{k.solid(box(p-1.1,q-1.1,p+1.1,q+1.1),1.8,5);k.solid(box(p-1.5,q-1.5,p+1.5,q+1.5),1.8,2.4);k.solid(box(p-1.4,q-1.4,p+1.4,q+1.4),4.7,5.1)});figure(x,5.1,z,3.1,{ink:D,turn:195,arm:true});rod(D,[[p-1.1,q-.2,5.2],[p-1,q-.2,9]],.12);for(const s of [-1,1]){for(const e of [-1,1]){const [a,b]=L([p+s*3.2,q+e*2.4]);figure(a,.5,b,1.9,{ink:D,turn:s*60+100,arm:e>0})}t.horse(...L([p+s*5.8,q+3.4]),s>0?60:300,{y:-.7,ink:D})}for(const [a,b] of [[-10,-10],[10,-10],[-11.5,0],[11.5,0],[-10,11],[10,11]]){const [c,d]=L([p+a,q+b]);loose(GILT,PLAIN,()=>{k.cone(c,d,.5,.3,-.5,.2,7);k.cone(c,d,.3,.1,.2,.8,7)});jet(p+a,q+b,.6,1.6,.06,-a*.35,-b*.35)}for(let i=0;i<6;i++)jet(p+Math.cos(i*1.047)*3.6,q+Math.sin(i*1.047)*3,.7,1.8,.06,Math.cos(i*1.047)*3,Math.sin(i*1.047)*3)}
    for(const [p,q] of [[2.9,-31],[-4.9,-31],[-6,-139.3],[4.5,-135.6],[.4,-139.8],[-9.6,-135.6],[-1,-198],[-3.6,-284]]){const [x,z]=L([p,q]);paint('#d6d0c4',PLAIN,()=>k.solid(box(p-.4,q-.4,p+.4,q+.4),-.2,1.2));figure(x,1.2,z,1.7,{ink:'#dedacf',turn:195+roll()*20,arm:roll()<.4})}
  })
  // Fence and gate towards the street.
  item(['Garden fence','Gartengitter'],['Pillars with an iron fence close the garden towards the street. Two pairs of columns mark the main gate.','Pfeiler mit einem Eisengitter schließen den Garten zur Straße ab. Zwei Säulenpaare markieren das Haupttor.'],()=>{const q=-464,n=26;for(let i=0;i<=n;i++){const p=-160+i*12;if(Math.abs(p+4)<11)continue;paint(WHITE,PLASTER,()=>k.solid(box(p-.8,q-.8,p+.8,q+.8),-.5,3.8));loose(WHITE,PLAIN,()=>k.solid(box(p-1,q-1,p+1,q+1),3.8,4.1));if(i<n&&Math.abs(p+10)>16)loose('#40584c',IRON,()=>{for(const y of [.5,3])k.beam(V(p+.8,q,y),V(p+11.2,q,y),.09);for(let j=1;j<13;j++)k.beam(V(p+.8+j*.8,q,.2),V(p+.8+j*.8,q,3.3),.06)})}for(const s of [-1,1]){const c=-5+s*6.4;paint(WHITE,PLASTER,()=>{k.solid(box(c-2,q-1.6,c+2,q+1.6),-.5,2.4);k.solid(box(c-1.6,q-1.2,c+1.6,q+1.2),2.4,8.6);k.solid(box(c-2.1,q-1.7,c+2.1,q+1.7),8.6,9.7)});for(const [a,b] of [[-1.5,-1.3],[1.5,-1.3],[-1.5,1.3],[1.5,1.3]]){const [x,z]=L([c+a,q+b]);loose(WHITE,PLAIN,()=>k.cone(x,z,.42,.36,2.4,8.6,10))}const [x,z]=L([c,q]);vase(x,9.7,z,2,{ink:WHITE})}})

  /* ---- Woods of the Lower Park and the town ---- */
  const leaves=['#53703a','#4a6636','#5f7d3f','#6b8745','#44603a'],free=(p,q)=>q>58&&!(Math.abs(p-1)<(q<100?37:23))&&!(Math.abs(p)<127&&q<96)&&!(Math.abs(p)<68&&q<124)&&!(p>20&&p<80&&q<160)
  // Dark ground under the trees.
  k.using({ink:'#4a6334',kind:LEAVES,loose:true},()=>{for(let i=0;i<46;i++)for(let j=0;j<27;j++){const p=-564+i*24,q=62+j*24,c=[[p,q],[p+24,q],[p+24,q+24],[p,q+24]];if(c.every(([a,b])=>free(a,b)&&town.dry(...L([a,b])))&&!c.some(([a,b])=>Math.abs(Math.abs(a)-81)<11&&b<105))k.quad(...c.map(([a,b])=>V(a,b,ground(...L([a,b]))+.7)))}})
  for(let i=0;i<62;i++)for(let j=0;j<43;j++){const p=-300+i*10.6+roll()*7.5,q=62+j*10.6+roll()*7.5;if(!free(p,q)||(Math.abs(Math.abs(p)-81)<5&&q<330)||Math.abs(q-248)<4)continue;const [x,z]=L([p,q]);if(town.dry(x,z))t.tree(x,z,{h:17+roll()*7,kind:roll()<.12?'spruce':'crown',ink:leaves[Math.floor(roll()*5)]})}
  for(let i=0;i<62;i++)for(let j=0;j<34;j++){const p=-560+i*18+roll()*13,q=62+j*18+roll()*13;if(Math.abs(p)<306&&q<488||!free(p,q))continue;const [x,z]=L([p,q]);if(town.dry(x,z))t.tree(x,z,{h:19+roll()*8,kind:'crown',ink:leaves[Math.floor(roll()*5)]})}
  for(let i=0;i<190;i++){const s=i%2?1:-1,q=-40-roll()*400,p=s*(s>0?141+roll()*16:q<-190?142+roll()*48:176+roll()*24),[x,z]=L([p,q]);if(s>0&&q<-70&&q>-205)continue;t.tree(x,z,{h:12+roll()*7,kind:'crown',ink:leaves[i%5]})}
  const mine=(x,z)=>{const [p,q]=back(x,z);return Math.abs(p)<141&&q>-466&&q<58||q>=58&&Math.abs(p)<560&&q<700}
  item(['Around the park','Rund um den Park'],['The kitchen buildings of the palace and the houses of the town. Outlines follow the map, heights and windows a rule.','Die Küchengebäude des Schlosses und die Häuser der Stadt. Die Umrisse folgen der Karte, Höhen und Fenster einer Regel.'],()=>drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,walls:['#e6c27c','#e3cf9e','#ddd6c6','#d9b77a','#cfc6b4'],roofs:[[ROOF,SLATE],['#9faea8',SLATE]],flat:[[ROOF,SLATE],['#a9b5b0',SLATE]],clear:mine,tree:(x,z,o)=>t.tree(x,z,{...o,ink:leaves[Math.floor(roll()*5)]})}))
  for(const [p,q] of [[4,16],[-6,17],[12,18],[20,17],[-16,16.4],[40,17],[-44,16],[70,15],[94,12],[-92,13],[-60,18],[2,27],[-7,26],[14,28],[28,58],[30,70],[-28,66],[-30,82],[17,130],[19,170],[-17,150],[-17,210],[0,-22],[3,-40],[-2,-80],[2,-150],[-6,-186],[30,-60],[-38,-120],[60,-40],[-70,-42],[24,-195],[-30,-240],[0,-300]]){const [x,z]=L([p,q]);t.person(x,z,roll()*360,{y:q>22&&q<30&&Math.abs(p)<20?-3.82:ground(x,z)+.1,coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#b9a06a'][Math.floor(roll()*6)]})}
}

const spot=(p,q,y)=>{const [x,z]=L([p,q]);return [x,y,z]}
export const castle={
  id:'peterhof',name:['Peterhof Palace','Schloss Peterhof'],place:['Saint Petersburg, Russia','Sankt Petersburg, Russland'],spot:[29.90883,59.88456],zero:19.4,dem:'peterhof',usual:2025,seed:71,reach:320,farthest:2600,sea:{y:SEA,ink:'#6b8088'},
  field:[...L([0,20]),420,420],shade:[...L([0,10]),260],soil:{uGrass:'#6d9244',uDry:'#76964a',uSoil:'#8f9a5c',uRock:'#a39b88',uTree:'#4c6b35'},sun:[30,40],air:['#7ea9d3','#e3e8e6'],
  stages:[[2025,['Today','Heute'],['The palace as Rastrelli left it for Empress Elizabeth, rebuilt after the Second World War.','Das Schloss, wie Rastrelli es für Kaiserin Elisabeth hinterließ, nach dem Zweiten Weltkrieg wiederaufgebaut.']]],
  home:[spot(0,30,-2),20,15,165],mini:{view:[spot(0,20,2),15,30,360],foot:-13},
  sights:[
    [['Grand Cascade','Große Kaskade'],spot(0,40,-6),15,12,72],[['Samson Fountain','Samsonbrunnen'],spot(0,70,-9),0,8,34],[['Palace church','Schlosskirche'],spot(125,0,13),350,8,56],[['Wing of the coat of arms','Wappenkorpus'],spot(-125,0,13),48,8,56],
    [['Middle towards the sea','Mitte zum Meer'],spot(0,8,8),15,8,58],[['Garden front','Gartenfront'],spot(0,-12,6),195,8,80,undefined,[215,42]],[['Upper Garden','Oberer Garten'],spot(0,-140,0),195,24,330,undefined,[215,42]],[['Along the canal','Am Kanal'],spot(0,70,-6),15,4,150],[['From above','Von oben'],spot(0,20,0),15,52,430]],
  cuts:[],
  story:[
    ['Peter the Great chose this terrace above the Gulf of Finland for a summer palace that was to match Versailles. The first house was built from 1714 on after his own idea, by Johann Friedrich Braunstein, Jean-Baptiste Le Blond and Niccolò Michetti. It was small, with two storeys. The cascade below it was opened in August 1723.','Peter der Große wählte diese Terrasse über dem Finnischen Meerbusen für eine Sommerresidenz, die es mit Versailles aufnehmen sollte. Das erste Haus entstand ab 1714 nach seiner eigenen Idee, gebaut von Johann Friedrich Braunstein, Jean-Baptiste Le Blond und Niccolò Michetti. Es war klein und hatte zwei Geschosse. Die Kaskade darunter wurde im August 1723 eröffnet.'],
    ['From 1745 to 1755 Bartolomeo Francesco Rastrelli enlarged the palace for Peter’s daughter Elizabeth. He added a storey and longer wings, and one-storey galleries that lead to the church and to the wing with the coat of arms. The front became almost 300 metres long.','Von 1745 bis 1755 vergrößerte Bartolomeo Francesco Rastrelli das Schloss für Peters Tochter Elisabeth. Er fügte ein Geschoss und längere Flügel hinzu, dazu eingeschossige Galerien zur Kirche und zum Wappenkorpus. Die Front wurde fast 300 Meter lang.'],
    ['Catherine II had halls redone in the classical style by Yury Velten. In 1846 Andrei Stackenschneider raised the eastern wing for the wedding of Olga, a daughter of Nicholas I, to Charles of Württemberg.','Katharina II. ließ Säle von Juri Velten klassizistisch umgestalten. 1846 stockte Andrei Stackenschneider den Ostflügel auf, für die Hochzeit von Olga, einer Tochter Nikolaus’ I., mit Karl von Württemberg.'],
    ['During the Second World War the palace burned and was blown up. The first restored halls opened again in May 1964. What stands today is largely a reconstruction.','Im Zweiten Weltkrieg brannte das Schloss und wurde gesprengt. Im Mai 1964 öffneten die ersten wiederhergestellten Säle. Was heute steht, ist großenteils eine Rekonstruktion.']
  ],
  themes:[],
  about:['Outlines come from OpenStreetMap. Heights, windows, roofs and the cascade were measured in two photographs from the air and compared with others from the ground, to within about half a metre at the palace and one metre in the gardens. Statues, reliefs and vases are simplified, and the trees of both parks are drawn freely.','Die Umrisse stammen aus OpenStreetMap. Höhen, Fenster, Dächer und die Kaskade wurden in zwei Luftbildern gemessen und mit Bildern vom Boden verglichen, am Schloss auf etwa einen halben, in den Gärten auf einen Meter genau. Statuen, Reliefs und Vasen sind vereinfacht, die Bäume beider Parks frei gezeichnet.'],
  sources:[['Peterhof Museum: Grand Palace','https://en.peterhofmuseum.ru/objects/peterhof/bolshoy_petergofskiy_dvorets'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
