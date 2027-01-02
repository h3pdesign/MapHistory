// The cathedral of Chartres in 1260, the year of its dedication. The middle of the crossing is 0, x runs to the south, z to the west, in metres. Bays, piers
// and heights follow the plan and section of Viollet-le-Duc and the measures that the town gives.
import {kit,luck} from './kit.js'
import {beam,daylight,field,ledge,line,moulding,pane,pierced,profile,ring,shining,vault} from './naves.js'
import {roman} from './romans.js'

const {sin,cos,PI,max,min,abs,round}=Math
const mix=(a,b,t)=>a+(b-a)*t
export const about={id:'chartres',eye:1.62,pace:2.2,exposure:1.22,walk:{cell:.24,figure:{tall:1.7,step:.4,body:.24},box:[-33,33,-66,70],low:-.3,high:6.5,cost:.3}}
const X=8.2,Z=7,A1=16.4,A2=23.6,CAP=8.6,TRI=14.6,HIGH=20.2,SPRING=24.7,CROWN=37,APSE=-36.4,W=7.6,WZ=6.4,END=68.5,Q=.81
const NAVE=[7,14.6,21.58,28.56,35.54,42.52,49.5,56.5],CHOIR=[-7,-14.4,-21.7,-29,-36.4],ARM=[X,A1,A2,32]
const STONE='#e9dfc6',RIB='#e4d2a6',SUN=[-.6,-.72,-.22]

export function build(){
  const k=kit({grid:1.3}),next=luck(1260),all=['nave','arms','choir','south','north','round']
  for(const [id,near] of [['nave',['south','north','arms']],['arms',['nave','choir','south','north']],['choir',['round','arms']],['south',['nave','arms','round']],['north',['nave','arms','round']],['round',['choir','south','north']]])k.zone(id,{ambient:[.125,.118,.115],sees:all,near,bounce:.7})
  const paving=(x0,x1,z0,z1,ink)=>k.use('stone',ink,()=>k.quad([x0,0,z1],[x1,0,z1],[x1,0,z0],[x0,0,z0],{cut:1.15,uv:[x0*.42,-z1*.42,x1*.42,-z0*.42]}))
  const f=profile(Q),wall=draw=>k.use('ashlar',draw),trim=(ink,draw)=>k.use('limestone',ink||STONE,draw),day=(n,c=[.8,.88,1.16])=>c.map(v=>v*n*.36)
  // The glass: each picture is used for several windows
  const tales=Array.from({length:8},(_,n)=>shining(k,'medallions',2.5,8.2,{n,tale:['work','ship','horse','','work','','horse','work'][n],sharp:2.6})),saints=Array.from({length:9},(_,n)=>shining(k,'saint',2.1,9.2,{n,who:n%4===3?'king':'',sharp:2})),tall=Array.from({length:3},(_,n)=>shining(k,'saint',2,13.4,{n:n+20,sharp:2})),virgin=shining(k,'virgin',2.6,7.4,{sharp:3}),roses=[0,1,2].map(n=>shining(k,'rose',10,10,{n,sharp:2})),small=shining(k,'rose',5,5,{n:1})
  let tale=0,saint=0
  const glow=[1.75,1.75,1.9],blue=[1.6,1.75,2.2]
  const COLOURS=[[.25,.4,1.1],[.2,.34,1],[1,.16,.12],[.9,.66,.2],[.3,.5,1.15],[.22,.7,.36],[.75,.75,.7]],spots=(()=>{const r=luck(7),m=new Map();return n=>(u,v)=>{const key=`${round(u*10)},${round(v*18)}`;if(!m.has(key))m.set(key,COLOURS[r()*7|0].map(c=>c*(.6+.8*r())));return m.get(key).map(c=>c*n)}})()
  const STRING=[[0,0],[.1,.03],[.2,.12],[.2,.2],[0,.3]],string=(P,a,b,y,ink)=>trim(ink,()=>ledge(k,P,a,b,y,STRING))
  /** A capital with two rows of curled leaves on a shaft of radius r, h high. */
  const leaves=(x,z,y,r,h,n=12)=>{trim('#efe4c4',()=>k.lathe(x,z,[[r*1.02,y],[r*1.2,y+.03],[r*1.02,y+.07],[r*1.06,y+h*.35],[r*1.42,y+h*.8],[r*1.3,y+h*.82]],n));trim('#f2e8cc',()=>{k.lathe(x,z,[[r*1.3,y+h*.8],[r*1.6,y+h*.84],[r*1.6,y+h],[0,y+h]],8,{from:22.5});if(r>.2)for(const [q,t,o] of [[.42,1.3,0],[.74,1.52,.5]])for(let i=0;i<8;i++){const a=(i+o)*PI/4;k.ball(x+r*t*cos(a),y+h*q,z+r*t*sin(a),r*.19,6,r*.24)}})}
  /** A great pier: a round core with eight-sided shafts, and next to it the other way round. */
  const pier=(x,z,odd,{h=CAP,r=.92,y=0}={})=>{
    trim('#d8c8a0',()=>{k.lathe(x,z,[[r+.52,y],[r+.52,y+.3],[r+.42,y+.34]],8,{from:22.5});k.lathe(x,z,[[r+.34,y+.34],[r+.4,y+.46],[r+.12,y+.56],[r+.18,y+.7],[r,y+.78]],odd?8:20,{from:odd?22.5:0})});trim('#e3cf9c',()=>k.lathe(x,z,[[r,y+.7],[r,h-.9]],odd?8:20,{from:odd?22.5:0}));leaves(x,z,h-.9,r,.9,20)
    for(let i=0;i<4;i++){const a=i*PI/2,q=r+.06,sx=x+q*cos(a),sz=z+q*sin(a);trim('#f0e7d0',()=>k.lathe(sx,sz,[[.3,y+.34],[.34,y+.5],[.24,y+.74],[.24,h-.9]],odd?12:8,{from:22.5}));leaves(sx,sz,h-.9,.24,.9,10)}
  }
  /** Shafts that rise from the capital of a pier to the ribs of the high vault, on a wall that looks along n. */
  const shafts=(x,z,[nx,nz],y0=CAP,y1=SPRING)=>{for(const [s,q,r] of [[0,.1,.2],[-.36,-.06,.14],[.36,-.06,.14],[-.64,-.2,.1],[.64,-.2,.1]]){const px=x+nx*q-nz*s,pz=z+nz*q+nx*s;trim('#eee4cb',()=>{k.lathe(px,pz,[[r,y0],[r,y1-.7]],8);for(const y of [TRI,HIGH])k.lathe(px,pz,[[r,y-.06],[r*1.5,y],[r*1.5,y+.1],[r,y+.16]],8)});leaves(px,pz,y1-.7,r,.7,8)}}
  /** The stone that holds a round window: petals around an eye. */
  const petals=(P,c,y,r,n,d,rows)=>trim('#cfc4aa',()=>{moulding(k,P,{c,y,r},.11,{d,n:14,off:.02});for(const [q,s,w,m] of rows)for(let i=0;i<m;i++){const a=(i+.5)/m*2*PI;if(s)k.pipe(Array.from({length:11},(_,j)=>{const b=j/10*2*PI;return P(c+(q*sin(a)+s*sin(b))*r,y+(q*cos(a)+s*cos(b))*r,d)}),()=>w,4,{caps:false});else k.pipe([P(c+n*sin(a)*r,y+n*cos(a)*r,d),P(c+q*sin(a)*r,y+q*cos(a)*r,d)],()=>w,4,{caps:false})}})
  const bars=(P,h,d,n)=>k.use('dark',()=>{for(let i=1;i<n;i++){const y=mix(h.sill,h.spring,i/n);k.sheet(1,1,(s,t)=>P(mix(h.a,h.b,s),y-.03+.06*t,d))}})
  const top=L=>u=>SPRING+(CROWN-SPRING)*f((u-L/2)/(L/2))

  /** One bay of the high walls, from the floor to the vault, seen from inside with [x,z] on the left and the other on the right. */
  const bay=(a,b,{arcade=true,windows=true,tri=4,lit=0,sun=false,close=false}={})=>{
    const P=line(a,b),L=P.long,c=L/2,hole={a:.92,b:L-.92,sill:0,spring:CAP+.3,q:1};hole.q=(4.9/(L-1.84))**2+.25
    wall(()=>pierced(k,P,{u0:0,u1:L,y0:0,y1:TRI,holes:arcade?[hole]:[],deep:1.3,stand:arcade?CAP:undefined,n:16}))
    if(arcade){trim(RIB,()=>{moulding(k,P,hole,.17,{off:.05,d:.02,n:16,sides:6});moulding(k,P,hole,.12,{off:.42,d:-.02,n:16});moulding(k,P,hole,.15,{off:-.12,d:.65,n:16})})}
    string(P,0,L,TRI-.28)
    // The narrow passage behind small columns
    const e=.75,w=(L-2*e)/tri,small_=Array.from({length:tri},(_,i)=>({a:e+i*w+.09,b:e+(i+1)*w-.09,sill:15.3,spring:17.9,q:.75}));wall(()=>{field(k,P,0,L,TRI,15.3,0);pierced(k,P,{u0:0,u1:L,y0:15.3,y1:HIGH,holes:small_,deep:.5,stand:17.9,n:8});for(const [p,q] of [[0,e],[L-e,L]])field(k,P,p,q,15.3,17.9,0)});k.use('ashlar','#b9a98c',()=>{field(k,P,0,L,TRI,HIGH,1.3);k.sheet(4,1,(s,t)=>P(mix(0,L,s),15.3,1.3*t))})
    for(let i=0;i<=tri;i++){const [x,,z]=P(e+i*w,0,.16);trim('#efe5cd',()=>{k.box(x-.17,x+.17,15.3,15.42,z-.17,z+.17);k.lathe(x,z,[[.15,15.42],[.1,15.55],[.1,17.5]],8)});leaves(x,z,17.5,.1,.4,8)}
    for(const h of small_)trim(RIB,()=>moulding(k,P,h,.05,{off:.05,d:-.01,n:8,sides:4}));string(P,0,L,HIGH-.28)
    // Two lancets and a round window above them
    const r=min(2.5,L*.35),lw=min(2.15,L*.3),holes=windows?[{a:c-.22-lw,b:c-.22,sill:20.9,spring:27.4,q:.95},{a:c+.22,b:c+.22+lw,sill:20.9,spring:27.4,q:.95},{c,y:31.9,r}]:[]
    wall(()=>pierced(k,P,{u0:0,u1:L,y0:HIGH,y1:CROWN,holes,deep:.55,top:top(L),n:10}))
    if(windows){for(const h of holes.slice(0,2)){pane(k,P,h,saints[saint++%9],.5,glow);bars(P,h,.44,7);trim(RIB,()=>moulding(k,P,h,.07,{off:.06,d:-.01,n:10,legs:true}))}pane(k,P,holes[2],small,.5,glow);petals(P,c,31.9,r,.3,.3,[[.68,.27,.07,8],[0,.28,.09,1]]);trim(RIB,()=>moulding(k,P,holes[2],.09,{off:.1,d:-.02,n:12}))
      if(lit){const [x,,z]=P(c,0,-2.2);daylight(k,x,27.5,z,day(lit),{size:3.6,reach:36})}
      if(sun)for(const h of holes)beam(k,P(h.r?c:(h.a+h.b)/2,h.r?31.9:24.6,-.2),[b[0]-a[0],0,b[1]-a[1]].map(v=>v/L),h.r?4:2,h.r?4:7,SUN,.02,[.02,.026,.042],{sheets:2,patch:1,spots:spots(.75)})}
  }
  const cover=(pts,s,c,o={})=>k.use('ashlar','#f2e9d6',()=>vault(k,pts,s,c,{q:Q,rib:.17,ribs:['limestone',RIB],n:12,m:6,boss:.42,...o}))
  /** A window in a lower wall of a bay that is L wide. */
  const low=(P,L,picture,{sill=4.7,spring=10.4,w=2.5,lit=16,power=glow,sun=false,top:roof=14.15,y0=0}={})=>{
    const c=L/2,h={a:c-w/2,b:c+w/2,sill,spring,q:.9};wall(()=>pierced(k,P,{u0:0,u1:L,y0,y1:roof,holes:[h],deep:.6,n:12}));pane(k,P,h,picture??tales[tale++%8],.5,power);bars(P,h,.44,7);trim(RIB,()=>moulding(k,P,h,.08,{off:.08,d:-.02,n:12,legs:true}));trim(STONE,()=>ledge(k,P,0,L,1,[[.24,-1],[.24,-.52],[.36,-.5],[.36,-.4],[.1,-.38],[0,0]]));string(P,0,L,sill-.55)
    const [x,,z]=P(c,0,-1.6);if(lit)daylight(k,x,spring-2,z,day(lit),{size:2.4,reach:20})
    if(sun)beam(k,P(c,(sill+spring)/2+.7,-.3),[P(1,0)[0]-P(0,0)[0],0,P(1,0)[2]-P(0,0)[2]],w*.9,7,SUN,.02,[.022,.028,.046],{sheets:2,patch:1,spots:spots(.95)})
  }
  const respond=(x,z,nx,nz,h=CAP)=>{for(const [s,r] of [[0,.24],[-.34,.13],[.34,.13]]){const px=x-nz*s,pz=z+nx*s;trim('#eee4cb',()=>k.lathe(px,pz,[[r*1.5,.0],[r*1.5,.4],[r,.6],[r,h-.7]],8));leaves(px,pz,h-.7,r,.7,8)}}
  const arch=(x0,z0,x1,z1,s=CAP,c=14.1)=>trim(RIB,()=>k.pipe(Array.from({length:15},(_,i)=>{const t=i/7-1;return [mix(x0,x1,i/14),s+(c-s)*f(t)-.15,mix(z0,z1,i/14)]}),()=>.3,6,{caps:false}))

  // ---- Floor: old slabs, sloping a little in truth, and the labyrinth
  k.zone('nave');paving(-W-1.4,W+1.4,7,END,'#cfc3a8');const maze=k.signs.push({text:'',w:12.9,h:12.9,kind:'labyrinth',border:false,sharp:2})-1;k.ghost(()=>k.use('sign:'+maze,()=>k.quad([-6.45,.012,45.5],[6.45,.012,45.5],[6.45,.012,32.6],[-6.45,.012,32.6],{uv:[0,0,1,1],cut:.9})))
  // ---- The nave: seven bays, and two between the towers
  for(let i=0;i<7;i++){const z0=NAVE[i],z1=NAVE[i+1];bay([W,z0],[W,z1],{lit:i%2?130:0,sun:i===1||i===3||i===5});bay([-W,z1],[-W,z0],{lit:i%2?0:80});cover([[-X,z0],[X,z0],[X,z1],[-X,z1]],SPRING,CROWN,{arch:[2]})}
  for(let i=1;i<7;i++)for(const s of [-1,1]){pier(s*X,NAVE[i],(i+(s>0))%2);shafts(s*(W-.1),NAVE[i],[-s,0])}
  for(const s of [-1,1]){for(const [z0,z1] of [[56.5,62.5],[62.5,END]]){const P=s>0?line([W,z0],[W,z1]):line([-W,z1],[-W,z0]),L=P.long;wall(()=>{pierced(k,P,{u0:0,u1:L,y0:0,y1:HIGH,holes:[{a:1.6,b:L-1.6,sill:0,spring:5.4,q:.8,deep:.6}],deep:.6,n:12});pierced(k,P,{u0:0,u1:L,y0:HIGH,y1:CROWN,top:top(L)});field(k,P,1.4,L-1.4,0,9,.58)});if(z0<57)pier(s*X,56.5,1);string(P,0,L,TRI-.28);string(P,0,L,HIGH-.28);trim(RIB,()=>moulding(k,P,{a:1.6,b:L-1.6,sill:0,spring:5.4,q:.8},.12,{off:.06,d:-.02,legs:true}))}shafts(s*(W-.1),56.5,[-s,0],0);shafts(s*(W-.1),62.5,[-s,0],0)}
  for(const [z0,z1] of [[56.5,62.5],[62.5,END]])cover([[-X,z0],[X,z0],[X,z1],[-X,z1]],SPRING,CROWN,{arch:[2]})
  // The west wall: three windows of about 1150 that outlived the fire, and the round one above them
  {const P=line([X,END],[-X,END]),c=X,holes=[{a:c-1.95,b:c+1.95,sill:9.6,spring:18.6,q:.56},{a:c-6.1,b:c-3.2,sill:9.6,spring:16.6,q:.56},{a:c+3.2,b:c+6.1,sill:9.6,spring:16.6,q:.56},{c,y:28,r:6.05,n:24}],doors=[{a:c-1.5,b:c+1.5,sill:0,spring:5.4,q:.7},{a:c-5.6,b:c-3.3,sill:0,spring:4.4,q:.7},{a:c+3.3,b:c+5.6,sill:0,spring:4.4,q:.7}]
    wall(()=>pierced(k,P,{u0:0,u1:2*X,y0:0,y1:CROWN,holes:[...doors,...holes],deep:1,top:top(2*X),n:14}));holes.slice(0,3).forEach((h,i)=>{pane(k,P,h,shining(k,'medallions',h.b-h.a,i?8.4:10.9,{n:[9,8,16][i],sharp:3}),.7,blue);bars(P,h,.6,8);trim(RIB,()=>moulding(k,P,h,.13,{off:.12,d:-.02,n:14,legs:true}))});pane(k,P,holes[3],roses[2],.7,glow)
    petals(P,c,28,6.05,.24,.45,[[.82,.14,.13,12],[.55,.15,.12,12],[.7,0,.1,12],[0,.24,.16,1],[0,.36,.1,1]]);trim(RIB,()=>{moulding(k,P,holes[3],.22,{off:.2,d:-.04,n:24});for(const h of doors)moulding(k,P,h,.12,{off:.1,d:-.02,n:10,legs:true})});for(const h of doors)k.use('oak','#8a6a48',()=>{field(k,P,h.a,h.b,0,h.spring+2.6,.5);k.use('dark',()=>{for(const y of [1,2.4,3.8])field(k,P,h.a+.1,h.b-.1,y,y+.09,.47)})});string(P,0,2*X,8.3);string(P,0,2*X,21.2)
    daylight(k,0,14.5,65.5,day(95,[.7,.85,1.35]),{size:4,reach:46});daylight(k,0,28,65,day(150),{size:5,reach:52})}

  // ---- Aisles of the nave
  for(const s of [1,-1]){const id=s>0?'south':'north';k.zone(id);const fl=(x0,x1,z0,z1)=>paving(min(s*x0,s*x1),max(s*x0,s*x1),z0,z1,'#c8bca2');fl(W+.6,A1+.6,7,56.5);fl(W+.6,33,7,14.9);fl(W+.6,33,-14.9,-7);fl(W+.6,A2+.6,APSE,-14.4)
    const back=(z0,z1,h=14.15)=>{const P=s>0?line([X+.68,z1],[X+.68,z0]):line([-X-.68,z0],[-X-.68,z1]),L=P.long,o={a:.92,b:L-.92,sill:0,spring:CAP+.3,q:(4.9/(L-1.84))**2+.25};wall(()=>pierced(k,P,{u0:0,u1:L,y0:0,y1:h,holes:[o],stand:CAP,n:16}))}
    for(let i=0;i<7;i++){const z0=NAVE[i],z1=NAVE[i+1];back(z0,z1);cover([[s*X,z0],[s*A1,z0],[s*A1,z1],[s*X,z1]],CAP,14.1,{rib:.14});arch(s*X,z1,s*A1,z1)
      if(i){const P=s>0?line([A1-.05,z0],[A1-.05,z1]):line([-A1+.05,z1],[-A1+.05,z0]);low(P,P.long,undefined,{lit:s>0?46:28,sun:s>0&&i%2===1});if(i<6)respond(s*A1,z1,-s,0)}}
    {const P=s>0?line([A1+.2,56.5],[X,56.5]):line([-X,56.5],[-A1-.2,56.5]);wall(()=>pierced(k,P,{u0:0,u1:P.long,y0:0,y1:14.15}))}
    // Arms of the transept: their aisles, and the outer aisles beside the choir
    for(const zs of [1,-1])for(let i=1;i<3;i++){const x0=ARM[i],x1=ARM[i+1],zo=zs>0?14.6:-14.4,zi=zs*7;cover([[s*x0,zi],[s*x1,zi],[s*x1,zo],[s*x0,zo]],CAP,14.1,{rib:.14});arch(s*x0,zi,s*x0,zo)
      const PB=(p,q)=>{const P=line(p,q),o={a:.92,b:P.long-.92,sill:0,spring:CAP+.3,q:(4.9/(P.long-1.84))**2+.25};wall(()=>pierced(k,P,{u0:0,u1:P.long,y0:0,y1:14.15,holes:[o],stand:CAP,n:16}))},lo=min(s*x0,s*x1),hi=max(s*x0,s*x1);zs>0?PB([lo,Z+.68],[hi,Z+.68]):PB([hi,-Z-.68],[lo,-Z-.68])
      if(zs>0||i===2){const P=zs>0?line([hi,14.55],[lo,14.55]):line([lo,-14.35],[hi,-14.35]);low(P,P.long,undefined,{lit:30})}
      if(i===2){const P=s>0?line([31.95,min(zi,zo)],[31.95,max(zi,zo)]):line([-31.95,max(zi,zo)],[-31.95,min(zi,zo)]);low(P,P.long,undefined,{lit:30})}}
    for(const zs of [14.6,-14.4]){pier(s*A1,zs,1,{r:.8});pier(s*A2,zs,0,{r:.7})}
    for(let i=0;i<4;i++){const z0=CHOIR[i+1],z1=CHOIR[i];back(z0,z1);cover([[s*X,z0],[s*A1,z0],[s*A1,z1],[s*X,z1]],CAP,14.1,{rib:.14});arch(s*X,z0,s*A1,z0)
      if(i){cover([[s*A1,z0],[s*A2,z0],[s*A2,z1],[s*A1,z1]],CAP,14.1,{rib:.14});arch(s*A1,z0,s*A2,z0);arch(s*A1,z0,s*A1,z1);pier(s*A1,z0,i%2,{r:.62});const P=s>0?line([A2-.05,z0],[A2-.05,z1]):line([-A2+.05,z1],[-A2+.05,z0]);low(P,P.long,s>0&&i===1?virgin:undefined,{lit:s>0?46:30,w:s>0&&i===1?2.7:2.5,sill:s>0&&i===1?3.6:4.7,spring:s>0&&i===1?9.4:10.4,power:s>0&&i===1?[1.7,1.85,2.2]:glow,sun:s>0&&i===3});respond(s*A2,z0,-s,0)}}
  }

  // ---- The arms of the transept with their round windows
  k.zone('arms');paving(-33,33,-7,7,'#cfc3a8')
  cover([[-X,-Z],[X,-Z],[X,Z],[-X,Z]],SPRING,CROWN,{arch:true,rib:.22,boss:.6})
  for(const s of [1,-1]){for(let i=0;i<3;i++){const lo=min(s*ARM[i],s*ARM[i+1]),hi=max(s*ARM[i],s*ARM[i+1]);bay([hi,WZ],[lo,WZ],{lit:i===1?60:0});bay([lo,-WZ],[hi,-WZ],{lit:i===1?60:0,sun:false});cover([[lo,-Z],[hi,-Z],[hi,Z],[lo,Z]],SPRING,CROWN,{arch:[s>0?1:3]});if(i)for(const z of [1,-1]){pier(s*ARM[i],z*Z,i%2);shafts(s*ARM[i],z*(WZ-.1),[0,-z])}}
    const P=s>0?line([32,-Z],[32,Z]):line([-32,Z],[-32,-Z]),c=Z,five=Array.from({length:5},(_,i)=>({a:c+(i-2)*2.45-.85,b:c+(i-2)*2.45+.85,sill:13.4,spring:19.8-abs(i-2)*.25,q:.9})),rose={c,y:28.3,r:5.2,n:24},doors=[{a:c-1.4,b:c+1.4,sill:0,spring:5.2,q:.8}]
    wall(()=>pierced(k,P,{u0:0,u1:2*Z,y0:0,y1:CROWN,holes:[...doors,...five,rose],deep:.9,top:top(2*Z),n:12}));five.forEach((h,i)=>{pane(k,P,h,i===2&&s<0?tall[1]:tall[i%3],.6,glow,[0,.08,1,1]);trim(RIB,()=>moulding(k,P,h,.09,{off:.08,d:-.02,n:10,legs:true}))});pane(k,P,rose,roses[s>0?1:0],.6,s>0?[1.9,1.8,1.85]:[1.7,1.75,2]);petals(P,c,28.3,5.2,.24,.4,[[.84,.14,.12,12],[.58,.14,.11,12],[.72,0,.09,12],[0,.23,.14,1],[0,.38,.08,1]]);trim(RIB,()=>{moulding(k,P,rose,.2,{off:.18,d:-.03,n:24});moulding(k,P,doors[0],.12,{off:.1,d:-.02,n:10,legs:true})});k.use('oak','#8a6a48',()=>field(k,P,c-1.4,c+1.4,0,7.8,.5));string(P,0,2*Z,12.4);string(P,0,2*Z,22.2)
    daylight(k,s*29,28,0,day(150,s>0?[1.05,.95,.9]:[.8,.86,1.2]),{size:4.6,reach:50});daylight(k,s*29.5,17,0,day(60),{size:3,reach:34});for(const z of [1,-1])shafts(s*31.9,z*(WZ-.1),[0,-z],0)
    if(s>0)beam(k,P(c,28.3,-.3),[0,0,1],9,9,[-.66,-.72,-.06],.02,[.022,.022,.03],{sheets:3,patch:1,spots:spots(.4)})}
  for(const x of [1,-1])for(const z of [1,-1]){pier(x*X,z*Z,0,{r:1.25,h:CAP});shafts(x*(X-1),z*(Z-1),[-x*.707,-z*.707],0)}

  // ---- Choir: four bays and the round end
  k.zone('choir');k.use('tiles','#c3a684',()=>k.quad([-W-.6,0,-7],[W+.6,0,-7],[W+.6,0,-45],[-W-.6,0,-45],{cut:1.2}))
  for(let i=0;i<4;i++){const z1=CHOIR[i],z0=CHOIR[i+1];bay([W,z0],[W,z1],{tri:5,lit:i%2?90:0,sun:i===2});bay([-W,z1],[-W,z0],{tri:5,lit:i%2?0:70});cover([[-X,z0],[X,z0],[X,z1],[-X,z1]],SPRING,CROWN,{arch:[0]});for(const s of [-1,1]){pier(s*X,z0,i%2,{r:.86});shafts(s*(W-.1),z0,[-s,0])}}
  {const R=ring(0,APSE,W),da=180/7,bw=da*PI/180*W
    for(let i=0;i<7;i++){const a0=-90+i*da,u=R.at(a0),P=(x,y,d=0)=>R(u+x,y,d),L=bw,c=L/2,hole={a:.62,b:L-.62,sill:0,spring:CAP+2.1,q:1.1};wall(()=>pierced(k,P,{u0:0,u1:L,y0:0,y1:TRI,holes:[hole],deep:1.2,stand:CAP,n:12,cut:1}));trim(RIB,()=>{moulding(k,P,hole,.1,{off:.04,d:.02,n:12,legs:false});moulding(k,P,hole,.08,{off:.25,d:-.01,n:12})});string(P,0,L,TRI-.28);string(P,0,L,HIGH-.28)
      const two=[0,1].map(j=>({a:.35+j*(L-.7)/2+.08,b:.35+(j+1)*(L-.7)/2-.08,sill:15.3,spring:17.9,q:.75}));wall(()=>{field(k,P,0,L,TRI,15.3,0);pierced(k,P,{u0:0,u1:L,y0:15.3,y1:HIGH,holes:two,deep:.5,stand:17.9,n:8})});k.use('ashlar','#b9a98c',()=>field(k,P,0,L,TRI,HIGH,1.2));for(const q of [.35,c,L-.35]){const [x,,z]=P(q,0,.16);trim('#efe5cd',()=>k.lathe(x,z,[[.15,15.3],[.1,15.5],[.1,17.5]],8));leaves(x,z,17.5,.1,.4,8)}
      const win={a:c-.95,b:c+.95,sill:20.7,spring:32.3,q:.95};wall(()=>pierced(k,P,{u0:0,u1:L,y0:HIGH,y1:CROWN,holes:[win],deep:.5,top:u=>SPRING+(CROWN-SPRING)*f((u-c)/c),n:10}));pane(k,P,win,tall[i%3],.45,glow);bars(P,win,.4,10);trim(RIB,()=>moulding(k,P,win,.08,{off:.07,d:-.01,n:10,legs:true}))
      if(i){const a=a0*PI/180,x=X*sin(a),z=APSE-X*cos(a);pier(x,z,i%2,{r:.56});shafts((W-.1)*sin(a),APSE-(W-.1)*cos(a),[-sin(a),cos(a)])}}
    const pts=Array.from({length:8},(_,i)=>{const a=(-90+i*da)*PI/180;return [X*sin(a),APSE-X*cos(a)]});cover(pts,SPRING,CROWN,{middle:[0,APSE],sides:[0,1,2,3,4,5,6],m:8});daylight(k,0,27,-41,day(170),{size:4,reach:44});daylight(k,0,27,-20,day(60),{size:4,reach:30})}

  // ---- The way around the choir, and three chapels
  k.zone('round');{const da=180/7,at=(r,i,o=0)=>{const a=(-90+(i+o)*da)*PI/180;return [r*sin(a),APSE-r*cos(a)]};k.use('stone','#c8bca2',()=>k.sheet(28,8,(u,v)=>{const a=(-90+180*u)*PI/180,r=mix(W+.4,29,v);return [r*sin(a),0,APSE-r*cos(a)]},{uv:(u,v)=>{const a=(-90+180*u)*PI/180,r=mix(W+.4,29,v);return [r*sin(a)*.42,r*cos(a)*.42]}}))
    const B=ring(0,APSE,X+.66),bw=da*PI/180*(X+.66);for(let i=0;i<7;i++){const u=B.at(-90+i*da),P=(x,y,d=0)=>B(u+bw-x,y,-d),o={a:.68,b:bw-.68,sill:0,spring:CAP+2.1,q:1.1};wall(()=>pierced(k,P,{u0:0,u1:bw,y0:0,y1:14.15,holes:[o],stand:CAP,n:12}))
      cover([at(X,i),at(A1,i),at(A1,i+1),at(X,i+1)],CAP,14.1,{rib:.12,n:8,m:4});cover([at(A1,i),at(A2,i),at(A2,i+1),at(A1,i+1)],CAP,14.1,{rib:.12,n:8,m:4});arch(...at(X,i),...at(A1,i));arch(...at(A1,i),...at(A2,i));arch(...at(A1,i),...at(A1,i+1));pier(...at(A1,i),i%2,{r:.5});if(i===6)pier(...at(A1,7),1,{r:.5});const a=(-90+i*da)*PI/180;if(i)respond(...at(A2-.1,i),-sin(a),cos(a))
      const p=at(A2-.05,i),q=at(A2-.05,i+1),F=line(p,q),L=F.long
      if(i%2){const o={a:L/2-3.1,b:L/2+3.1,sill:0,spring:CAP,q:.9};wall(()=>pierced(k,F,{u0:0,u1:L,y0:0,y1:14.15,holes:[o],deep:.8,n:14}));trim(RIB,()=>moulding(k,F,o,.16,{off:.08,d:-.02,n:14,legs:true}))
        // A chapel: five sides of a round, three windows, an altar
        const m=at(A2+1.2,i,.5),am=(-90+(i+.5)*da),c5=[];for(let j=0;j<=6;j++){const g=(am-108+j*36)*PI/180;c5.push([m[0]+3.5*sin(g),m[1]-3.5*cos(g)])}cover(c5,9.2,14.1,{middle:m,sides:[0,1,2,3,4,5],rib:.1,n:8,m:4,boss:.25})
        for(let j=0;j<6;j++){const S=line(c5[j],c5[j+1]);if(j>0&&j<5)low(S,S.long,undefined,{w:1.35,sill:3.2,spring:8.2,lit:j%2?24:0,top:14.15});else wall(()=>field(k,S,0,S.long,0,14.15,0))}
        const b=at(A2+3.4,i,.5);k.at({x:b[0],z:b[1],turn:-am},()=>{k.use('limestone',STONE,()=>k.box(-.95,.95,0,1,-.5,.45));k.use('linen',()=>k.box(-1,1,1,1.04,-.5,.52));k.use('gold',()=>{for(const x of [-.6,.6])k.lathe(x,-.2,[[.1,1.04],[.03,1.12],[.03,1.4]],8);k.box(-.03,.03,1.04,1.8,-.25,-.19);k.box(-.2,.2,1.5,1.56,-.25,-.19)});k.ghost(()=>k.use('glow',[2.8,1.8,.8],()=>{for(const x of [-.6,.6])k.candle(x,1.5,-.2,.03,6,.05)}))})
      }else for(const e of [0,1]){const S=line(e?[(p[0]+q[0])/2,(p[1]+q[1])/2]:p,e?q:[(p[0]+q[0])/2,(p[1]+q[1])/2]);low(S,S.long,undefined,{w:2,lit:22})}
    }}

  // ---- The screen before the choir: seven arches on slender columns, a platform for the reader, one door
  k.zone('arms');{const z0=-7.4,z1=-10.4,n=7,w=14.4/n,y=3.3
    const P=line([-7.2,z0],[7.2,z0]),holes=Array.from({length:n},(_,i)=>({a:i*w+.14,b:(i+1)*w-.14,sill:0,spring:y,q:.85}));k.use('limestone','#efe4c8',()=>pierced(k,P,{u0:0,u1:14.4,y0:0,y1:5.3,holes,deep:.3,stand:y,n:12,cut:.9}));const Pb=line([7.2,z0-.3],[-7.2,z0-.3]);k.use('limestone','#e4d8ba',()=>pierced(k,Pb,{u0:0,u1:14.4,y0:0,y1:5.3,holes,stand:y,n:12}))
    for(let i=0;i<=n;i++){const x=-7.2+i*w;trim('#f3ead2',()=>k.lathe(x,z0-.15,[[.2,0],[.2,.14],[.11,.26],[.11,y-.42]],12));leaves(x,z0-.15,y-.42,.11,.42,12)}
    // Gables with painted reliefs between them
    for(let i=0;i<n;i++){const c=-7.2+(i+.5)*w;k.use('gold','#d8b066',()=>k.pipe([[c-w*.46,y+.5,z0+.06],[c,5.15,z0+.06],[c+w*.46,y+.5,z0+.06]],.045,6));k.use('scrollblue',()=>k.at({x:c,y:4.72,z:z0+.02},()=>k.plate([[-.42,-.16],[.42,-.16],[0,.36]],0,.02,'z')))}
    for(let i=1;i<n;i++)k.at({x:-7.2+i*w,y:3.55,z:z0+.14,turn:-90,size:.58},()=>k.use('limestone','#e9dcc0',()=>roman(k,{dress:'tunic',ink:['#b8574a','#4f6f9a','#c9a24e'][i%3],edge:'#d8b066',under:'#efe6d2',beard:i%2===0,fine:.3})))
    const D=line([-7.2,z1],[7.2,z1]),door={a:5.95,b:8.45,sill:0,spring:2.5,q:.85};k.use('limestone','#dccfae',()=>{pierced(k,D,{u0:0,u1:14.4,y0:0,y1:5.3,holes:[door],deep:.35,n:10,cut:.9});pierced(k,line([7.2,z1-.35],[-7.2,z1-.35]),{u0:0,u1:14.4,y0:0,y1:6.4,holes:[door],n:10});for(const s of [-1,1]){k.box(s*7.2,s*7.5,0,5.3,z1-.35,z0,{skip:'yY'})}
      k.box(-7.5,7.5,5.05,5.35,z1-.35,z0+.05);k.box(-7.5,7.5,5.35,6.35,z0-.2,z0+.05,{skip:'y'});k.box(-7.55,7.55,6.35,6.5,z0-.26,z0+.12);k.box(-7.5,7.5,5.35,6.4,z1-.35,z1-.15,{skip:'yz'})})
    for(let i=0;i<14;i++){const x=-6.9+i*1.06;k.use(i%2?'scrollblue':'scrollred',()=>k.quad([x-.42,5.5,z0+.06],[x+.42,5.5,z0+.06],[x+.42,6.25,z0+.06],[x-.42,6.25,z0+.06]));k.use('gold','#d8b066',()=>k.pipe([[x-.3,5.6,z0+.08],[x-.3,5.95,z0+.08],[x,6.2,z0+.08],[x+.3,5.95,z0+.08],[x+.3,5.6,z0+.08]],.025,4))}
    for(const s of [-1,1])k.at({x:s*3.6,z:z1+.55},()=>{k.use('limestone',STONE,()=>k.box(-1,1,0,1,-.5,.35));k.use('linen',()=>k.box(-1.05,1.05,1,1.04,-.5,.42));k.use('gold',()=>{for(const x of [-.6,.6])k.lathe(x,-.15,[[.1,1.04],[.03,1.12],[.03,1.36]],8)});k.ghost(()=>k.use('glow',[2.8,1.8,.8],()=>{for(const x of [-.6,.6])k.candle(x,1.46,-.15,.03,6,.05)}));k.lamp(0,1.7,.2,[1.2,.7,.3],{size:.3,reach:6})})
    // A large cross stands above the door
    k.use('oak','#7a4a2c',()=>{k.box(-.1,.1,6.4,9.9,z1-.3,z1-.16);k.box(-1.25,1.25,8.7,8.9,z1-.3,z1-.16)});k.at({x:0,y:7.1,z:z1-.1,turn:-90,size:.9},()=>k.use('skin','#d0b08a',()=>{k.lathe(0,0,[[.06,0],[.09,.5],[.15,.95],[.17,1.4],[.07,1.55]],10);k.ball(.02,1.72,0,.11,10,.14);k.pipe([[.02,1.42,-.1],[.02,1.66,-1.05]],.045,6);k.pipe([[.02,1.42,.1],[.02,1.66,1.05]],.045,6)}))
  }
  // Stalls, shrine and altar of the choir
  k.zone('choir');for(const s of [-1,1]){k.use('ashlar',()=>k.box(s*7.5,s*7.8,0,2.6,-35.6,-11,{skip:'y'}));k.use('oak','#9a7248',()=>{for(let j=0;j<2;j++){const x=s*(7.1-j*1.25);k.box(s*6.6-j*s*1.25,s*7.5-j*s*1.25,0,.36-j*.24+.001,-27.6,-12.2,{skip:'y'})
      for(let i=0;i<20;i++){const z=-12.6-i*.75;k.box(x+.2*s,x+.28*s,.36-j*.24,1.25-j*.2+(j?0:1.5),z-.34,z+.34);k.box(x-.26,x+.2,.74-j*.24,.8-j*.24,z-.3,z+.3);k.box(x-.3,x+.22,.36-j*.24,1.14-j*.24,z+.34,z+.41)}}})}
  k.at({z:-33.4},()=>{k.use('limestone',STONE,()=>{for(let i=0;i<3;i++)k.box(-3+i*.4,3-i*.4,i*.15,(i+1)*.15,-2+i*.3,2.4-i*.45,{skip:'y'});k.box(-1.5,1.5,.45,1.45,-.6,.6)});k.use('linen',()=>k.box(-1.55,1.55,1.45,1.49,-.6,.66));k.use('scrollred',()=>k.quad([-1.4,.5,.63],[1.4,.5,.63],[1.4,1.4,.63],[-1.4,1.4,.63]))
    // The golden shrine with the veil of Mary, for which the pilgrims came
    k.use('gold',()=>{k.box(-.95,.95,1.49,2.15,-.35,.35);k.plate([[-.42,2.15],[.42,2.15],[0,2.62]].map(([a,b])=>[a,b]),-1,1,'x');for(let i=0;i<7;i++)for(const s of [-1,1]){const x=-.84+i*.28;k.pipe([[x-.1,1.56,s*.37],[x-.1,1.88,s*.37],[x,2.02,s*.37],[x+.1,1.88,s*.37],[x+.1,1.56,s*.37]],.016,4)}k.box(-.02,.02,2.62,2.95,-.02,.02);k.box(-.11,.11,2.78,2.82,-.02,.02);for(const x of [-1.3,1.3])k.lathe(x,.1,[[.13,1.49],[.035,1.6],[.035,2]],8)})
    k.use('scrollblue',()=>{for(const s of [-1,1])for(let i=0;i<7;i++){const x=-.84+i*.28;k.at({x,y:1.72,z:s*.356,turn:s>0?0:180},()=>k.quad([-.08,-.14,0],[.08,-.14,0],[.08,.14,0],[-.08,.14,0]))}});k.ghost(()=>k.use('glow',[2.8,1.8,.8],()=>{for(const x of [-1.3,1.3])k.candle(x,2.1,.1,.035,6,.06)}));k.lamp(0,3,1.6,[1.9,1.15,.5],{size:.5,reach:11})})
  for(const [x,z] of [[-2.6,-30.4],[2.6,-30.4]]){k.use('brass',()=>k.lathe(x,z,[[.28,0],[.3,.06],[.06,.2],[.05,1.5],[.16,1.56],[.03,1.6]],12));k.use('linen','#f2ead2',()=>k.lathe(x,z,[[.05,1.58],[.045,2.5]],8));k.ghost(()=>k.use('glow',[2.8,1.8,.8],()=>k.candle(x,2.6,z,.04,6,.08)))}
  // Crowns of candles in nave and crossing
  for(const [id,z,x=0] of [['nave',24],['nave',50],['arms',0]]){k.zone(id);k.use('dark','#4a4138',()=>{k.lathe(x,z,[[1.38,6.1],[1.44,6.1],[1.44,6.28],[1.38,6.28]],28);k.lathe(x,z,[[1.38,6.28],[1.38,6.1]],28)});k.ghost(()=>{k.use('dark',()=>{for(let i=0;i<4;i++){const a=i*PI/2;k.pipe([[x+1.4*cos(a),6.28,z+1.4*sin(a)],[x,8.6,z]],.014,4)}k.pipe([[x,8.6,z],[x,36.5,z]],.016,4)});k.use('linen','#f2ead2',()=>{for(let i=0;i<16;i++){const a=i/16*2*PI;k.cyl(x+1.41*cos(a),z+1.41*sin(a),.025,6.28,6.55,5)}});k.use('glow',[2.8,1.8,.8],()=>{for(let i=0;i<16;i++){const a=i/16*2*PI;k.candle(x+1.41*cos(a),6.62,z+1.41*sin(a),.03,5,.055)}})});k.lamp(x,6.9,z,[7,4.3,1.9],{size:1.2,reach:14})}

  // ---- Pilgrims, clergy, traders' wives
  const wool=['#7c5a3e','#8c3f34','#3f5a74','#6d6f4c','#a07c4a','#5c4a5e','#9a8f7c'],pick=a=>a[next()*a.length|0],someone=(x,z,turn,more={})=>k.at({x,z,turn},()=>k.use('cloth',()=>{const lady=next()<.45;roman(k,{fine:.5,dress:'stola',ink:pick(wool),under:pick(wool),edge:'#4a3626',veil:lady?pick(['#e8e0cc','#d9cfb6','#b9a98c']):undefined,beard:!lady&&next()<.5,hair:pick(['#3a2618','#6b4526','#8d877c']),seed:next()*99|0,...more})}))
  for(const [id,list] of [['nave',[[-2.1,40.2,80],[3.4,42.3,200],[5.6,37.1,300],[-6.1,34.6,100],[-5.4,27,20],[-4.6,27.5,200],[4.8,19,95],[5.5,20,110],[-3,54,90],[-2.1,55,85],[3.2,11.6,90]]],['arms',[[-4.6,2.4,70],[-3.8,3,85],[18,1.4,10],[-20,-2,170],[-20.8,-1.2,190],[3.3,-4.6,95]]],['south',[[12.4,33,0],[13.2,34.2,20],[12,17,90],[20.6,-19.6,10],[19.6,-20.4,0]]],['north',[[-12.6,40,90],[-12,24,180],[-20,-25,120]]],['round',[[0,-49.6,90],[1,-50.3,100],[-12,-46,140]]]]){k.zone(id);for(const [x,z,t] of list)someone(x,z,t)}
  k.zone('choir');someone(-1.1,-30.6,90,{dress:'tunic',ink:'#e9e0c8',edge:'#a33a30',beard:true,veil:undefined,arm:'speak'});for(const [x,z,t] of [[-4.4,-15,0],[-4.4,-16.4,0],[4.4,-17,180]])someone(x,z,t,{ink:'#ece4d0',under:'#3a3230',veil:undefined})
  return Object.assign(k.done(),{start:{at:[0,0,64],to:[0,9,20]}})
}
