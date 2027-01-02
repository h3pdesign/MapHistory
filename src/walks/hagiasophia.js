// Hagia Sophia as it stood in 563, when the dome had been built again. The middle of the dome is 0, x runs to the south, z to the west, in metres. Piers,
// columns and heights follow the survey of Salzenberg; the silver, the pulpit and the lamps follow the poem that Paul the Silentiary read at the dedication.
import {kit,luck} from './kit.js'
import {beam,daylight,field,ledge,line,moulding,pane,pierced,rim,ring,shell,shining,vault,barrel} from './naves.js'
import {passerBy,roman} from './romans.js'

const {sin,cos,PI,max,min,abs,sqrt,hypot,acos}=Math
export const about={id:'hagiasophia',eye:1.62,pace:2.2,exposure:1.12,walk:{cell:.24,figure:{tall:1.7,step:.4,body:.24},box:[-36,36,-45,49],low:-.3,high:17.5,cost:.5}}
const SUN=[-.52,-.74,.42],S=15.8,GOLD=[.92,.84,.68],GREEN='#a3c2aa',PORPHYRY='#7c3540',SILVER='#e9e8e2',E=[12.86,-24.8],G1=13.1,G2=22.9,UP=13.7
const mix=(a,b,t)=>a+(b-a)*t

/** A column of these churches: a slab, a moulded base, bronze rings at both ends, and a basket of cut leaves that grows from round to square. */
function pillar(k,x,z,y0,y1,r,ink=GREEN,{surface='breccia',n=18,gilt=true,base=true}={}){
  const h=r*2.5,top=y1-h
  if(base)k.use('marble','#e6e3da',()=>{k.box(x-r*1.5,x+r*1.5,y0,y0+r*.45,z-r*1.5,z+r*1.5,{skip:'y'});k.lathe(x,z,[[r*1.42,y0+r*.45],[r*1.46,y0+r*.66],[r*1.16,y0+r*.86],[r*1.24,y0+r*1.05],[r,y0+r*1.22]],n)})
  k.use(surface,ink,()=>k.lathe(x,z,[[r,y0+r*1.2],[r*.99,y0+(y1-y0)*.4],[r*.88,top]],n))
  k.use('brass','#a98446',()=>{for(const [y,q] of [[y0+r*1.36,1.03],[top-r*.3,.93]])k.lathe(x,z,[[r*q,y-r*.12],[r*(q+.07),y-r*.06],[r*(q+.07),y+r*.06],[r*q,y+r*.12]],n)})
  const basket=(u,v)=>{const a=-u*2*PI,q=v**1.5,sq=1/max(abs(cos(a)),abs(sin(a))),o=r*(.9+.52*v**1.25),R=mix(o,o*min(sq,1.28),q);return [x+R*cos(a+PI/4),top+h*.78*v,z+R*sin(a+PI/4)]}
  k.use('scrollpale',gilt?'#ffe9b8':'#fff',()=>k.sheet(n*2,4,(u,v)=>basket(u,v),{uv:(u,v)=>[u*9*r,v*h]}))
  k.use('marble',gilt?'#f3dca8':'#eeeae0',()=>{const s=r*1.5;k.box(x-s,x+s,top+h*.78,y1,z-s,z+s);for(let i=0;i<4;i++){const a=(i+.5)*PI/2;k.ball(x+r*1.72*cos(a),top+h*.66,z+r*1.72*sin(a),r*.24,8)}})
}
/** A bronze or wooden door of two leaves that stands ajar or closed, in its marble frame, in the plane z 0. */
function portal(k,w,h,{open=0,frame=.5,cross=true}={}){
  k.use('marble','#c9cdc9',()=>{for(const s of [-1,1])k.box(s*w/2,s*(w/2+frame),0,h+frame,-.12,.2);k.box(-w/2,w/2,h,h+frame,-.12,.2);k.box(-w/2-frame-.15,w/2+frame+.15,h+frame,h+frame+.28,-.12,.42)})
  for(const s of [-1,1])k.at({x:s*w/2,turn:s*open},()=>k.use('brass','#8a6a3c',()=>{k.box(0,-s*w/2,0,h,-.05,.05);for(let j=0;j<4;j++){const a=-s*.18,b=-s*(w/2-.14),y0=.25+j*(h-.3)/4,y1=y0+(h-.3)/4-.2;for(const d of [.055,-.055])k.box(a,b,y0,y1,d-.018,d+.018);if(cross&&j%2)for(const d of [.085,-.085]){const c=(a+b)/2;k.box(c-.05,c+.05,y0+.2,y1-.2,d-.012,d+.012);k.box(c-.28,c+.28,y0+.62*(y1-y0),y0+.62*(y1-y0)+.1,d-.012,d+.012)}}}))
}

export function build(){
  const k=kit({grid:1.25}),next=luck(563),both=['nave','dome','south','north','west','upper']
  const day=(f,c=[1,.95,.86])=>c.map(v=>v*f),lattice=shining(k,'lattice',1.4,2.6,{n:4}),wide=shining(k,'lattice',3,3,{n:8}),heaven=shining(k,'heaven',9,9,{sharp:1})
  k.zone('nave',{ambient:[.15,.135,.11],sees:both,near:['dome','south','north'],bounce:.75})
  k.zone('dome',{ambient:[.15,.13,.1],sees:both,near:['nave'],bounce:.8})
  for(const id of ['south','north'])k.zone(id,{ambient:[.085,.075,.062],sees:both,near:['nave'],bounce:.7})
  k.zone('west',{ambient:[.085,.07,.055],sees:both,near:['nave'],bounce:.7});k.zone('upper',{ambient:[.11,.095,.075],sees:both,near:['nave','dome'],bounce:.7})
  const flip=draw=>k.at({turn:180,flip:true},draw),east=draw=>{draw(1);k.at({flip:true},()=>draw(-1))}
  /** Draws for the south side and, mirrored, for the north. */
  const sides=draw=>{draw('south');flip(()=>draw('north'))}
  const corners=draw=>sides(a=>east(e=>draw(a,e)))
  const CORNICE=[[0,0],[.12,.05],[.16,.2],[.42,.34],[.5,.4],[.5,.56],[0,.6]]
  const shelf=(P,a,b,y,q=1)=>k.use('scrollpale','#f0e6cf',()=>ledge(k,P,a,b,y,CORNICE.map(([o,u])=>[o*q,u*q])))
  /** Marble from the floor to a cornice: slabs opened like a book between bands of other stone. */
  const revet=(P,a,b,y0,y1,inks=['#dedcd6','#c9cfc8','#dccdb4'])=>{
    const n=max(1,Math.round((b-a)/2.2)),w=(b-a)/n,hs=y1-y0>7?[.62,.2,.18]:[.62,.38];k.use('marble','#8e8a82',()=>field(k,P,a,b,y0,y1,0));let y=y0+.12
    hs.forEach((h,j)=>{const t=(y1-y0-.2)*h;for(let i=0;i<n;i++)k.use(j===1?'breccia':'revet',inks[(i+j)%3===0?1:(i+j)%3===1?0:2],()=>field(k,P,a+i*w+.07,a+(i+1)*w-.07,y,y+t-.14,-.025,{uv:(s,v)=>[s*2.6,v*t/3]}));y+=t})
  }

  // ---- The nave: floor of Proconnesian marble with four green bands, as the poem has it
  k.zone('nave');const bands=[-22.4,-8.6,8.6,22.4]
  k.use('flow','#e8e8e6',()=>k.quad([-21,0,37.8],[21,0,37.8],[21,0,-44],[-21,0,-44],{cut:1.1}));k.use('breccia','#7f9a86',()=>{for(const z of bands)k.quad([-15.6,.006,z+.55],[15.6,.006,z+.55],[15.6,.006,z-.55],[-15.6,.006,z-.55],{cut:1.1})})
  const inlay=['inlay','#efe7d6']
  /** One floor of columns with their arches: edges of the openings along the wall, in its own measure. */
  const arcade=(P,ends,y0,spring,y1,{half=.5,r=.5,ink=GREEN,deep=1.55,foot=0,d=deep/2,rail=false}={})=>{
    const holes=ends.slice(1).map((b,i)=>({a:ends[i]+(i?half:.05),b:b-(i<ends.length-2?half:.05),sill:y0,spring}))
    k.use(...inlay,()=>pierced(k,P,{u0:ends[0],u1:ends.at(-1),y0,y1,holes,deep,n:12,stand:spring,reveal:['goldmosaic',GOLD]}))
    k.use('marble','#f2ead6',()=>{for(const h of holes)moulding(k,P,h,.07,{off:.1,d:-.02,n:12})})
    for(const u of ends.slice(1,-1)){const [cx,,cz]=P(u,0,d);pillar(k,cx,cz,y0,spring,r,ink,{n:r>.4?20:14});}
    if(rail)for(const h of holes){k.use('revet','#e9e6de',()=>{field(k,P,h.a,h.b,y0,y0+1.02,d-.07);const Q=(u,y,e=0)=>P(h.b+h.a-u,y,d+.07-e);field(k,Q,h.a,h.b,y0,y0+1.02,0)});k.use('marble','#efeae0',()=>{rim(k,P,h.a,h.b,y0,y0+1.02,.13,-(d-.1)+.02);ledge(k,(u,y,e)=>P(u,y,e+d),h.a,h.b,y0+1.02,[[.14,0],[.14,.1],[-.14,.1],[-.14,0]])})}
    return holes
  }
  const L=line([16.6,-11.4],[16.6,11.4]),ground=[0,4.2,9,13.9,18.6,22.8],upstairs=[0,3.3,6.6,9.8,13.1,16.3,19.55,22.8]
  sides(side=>{
    k.zone('nave');arcade(L,ground,0,10.8,G1,{r:.53});arcade(L,upstairs,UP,20.8,G2-.6,{half:.34,r:.36,rail:true});shelf(L,0,22.8,G1);shelf(L,0,22.8,G2-.6)
    // The side of the arcades that looks to the aisle and the gallery
    k.zone(side);const B=line([18.15,11.4],[18.15,-11.4]);for(const [e,y0,s,y1,half] of [[ground,0,10.8,UP,.5],[upstairs,UP,20.8,G2,.34]])k.use('revet','#d8d2c4',()=>pierced(k,B,{u0:0,u1:22.8,y0,y1,holes:e.slice(1).map((b,i)=>({a:22.8-b+(i<e.length-2?half:.05),b:22.8-e[i]-(i?half:.05),sill:y0,spring:s})),n:10,stand:s}))
    // The wall under the great arch with its two rows of windows
    k.zone('dome');const T=line([17.2,-S],[17.2,S]),c=S,arch={a:0,b:S*2,spring:G2+.4},low=Array.from({length:7},(_,i)=>{const x=c+(i-3)*3.15;return {a:x-.85,b:x+.85,sill:24.3,spring:26.4}}),high=Array.from({length:5},(_,i)=>{const x=c+(i-2)*3.3,h=abs(i-2)*.5;return {a:x-(i===2?1.1:.9),b:x+(i===2?1.1:.9),sill:29.5,spring:33.4-h}})
    k.use('goldmosaic',GOLD,()=>pierced(k,T,{u0:0,u1:S*2,y0:G2-.1,y1:40,holes:[...low,...high],deep:.9,top:u=>G2+.4+sqrt((S+.5)**2-(u-c)**2),reveal:['glow',[1.1,1,.84]]}))
    k.use('scrollgold',()=>k.sheet(40,2,(u,v)=>{const a=u*PI;return [mix(S-.05,17.25,1-v),G2+.4+S*sin(a),-S*cos(a)]}))
    for(const h of [...low,...high]){pane(k,T,h,lattice,.34,side==='south'?[2.3,2.2,2]:[1.7,1.8,1.95]);k.use('scrollblue',()=>moulding(k,T,h,.09,{off:.14,d:-.02,n:10,legs:true}))}
    k.use('scrollblue','#e8dcc0',()=>{ledge(k,T,S-11,S+11,28.1,[[0,0],[.06,.05],[.06,.7],[0,.75]]);ledge(k,T,S-12,S+12,23.3,[[0,0],[.05,.05],[.05,.6],[0,.65]])})
    if(side==='south')for(const h of low.filter((_,i)=>i%2===0))beam(k,T((h.a+h.b)/2,25.6,-.3),[0,0,1],1.7,2.9,SUN,.02,[.034,.029,.019],{sheets:2,patch:13})
    if(side==='south')for(const h of high)beam(k,T((h.a+h.b)/2,(h.sill+h.spring)/2+.4,-.3),[0,0,1],1.9,4.4,SUN,.02,[.034,.029,.019],{sheets:2,patch:13})
  })

  // ---- Piers, bays with two storeys of columns, and the half domes above them
  corners((side,e)=>{
    k.zone('nave');const face=[[15.8,-19.2,15.8,-11.4],[17.9,-21.3,15.8,-19.2]],jamb=line([15.8,-11.4],[18.2,-11.4])
    for(const [x0,z0,x1,z1] of face){const P=line([x0,z0],[x1,z1]);revet(P,0,P.long,0,G1);revet(P,0,P.long,UP,G2-.6,['#dccdb4','#dedcd6','#cdbfc0']);shelf(P,-.2,P.long+.2,G1);shelf(P,-.2,P.long+.2,G2-.6)}
    k.use('revet','#cfd0c8',()=>field(k,jamb,0,jamb.long,0,G2,0))
    const R=ring(E[0],E[1],6.3),at=R.at,three=[6,44,85,122].map(at),seven=Array.from({length:8},(_,i)=>at(6+116*i/7))
    arcade(R,three,0,10.4,G1,{r:.58,ink:PORPHYRY,half:.58,deep:1.35});arcade(R,seven,UP,20.9,G2-.6,{half:.3,r:.32,deep:1.2,rail:true});shelf(R,at(-4),at(126),G1);shelf(R,at(-4),at(126),G2-.6)
    k.use('goldmosaic',GOLD,()=>{for(const [a,b] of [[-4,6],[122,127]])for(const [y0,y1] of [[0,G1],[UP,G2-.6]])field(k,R,at(a),at(b),y0,y1,0)})
    k.zone(side);const back=(u,y,d=0)=>R(at(128)-u,y,1.36-d);for(const [es,y0,s,y1,half] of [[three,0,10.4,UP,.58],[seven,UP,20.9,G2,.3]])k.use('revet','#d8d2c4',()=>pierced(k,back,{u0:at(1),u1:at(127),y0,y1,n:8,stand:s,holes:es.slice(1).map((b,i)=>({a:at(128)-b+(i<es.length-2?half:.05),b:at(128)-es[i]-(i?half:.05),sill:y0,spring:s}))}))
    // The wall at the end, between this bay and the next
    k.zone('nave');const end=line([7.2,-31.1],[12.5,-31.1]);revet(end,0,end.long,0,G1);revet(end,0,end.long,UP,G2-.6);shelf(end,-.45,end.long,G1);shelf(end,-.45,end.long,G2-.6)
    // The shell over the bay, cut off where the half dome begins
    k.zone('dome');const Z0=-15.6,R0=16.4,r=6.75
    const D=hypot(E[0],E[1]-Z0),o=[E[0]/D,(E[1]-Z0)/D],far=(a,t)=>{const q=r*sin(a)*cos(t),w=r*cos(a);return [E[0]+o[0]*q-o[1]*w,G2+r*sin(a)*sin(t),E[1]+o[1]*q+o[0]*w]},until=a=>acos(max(-1,(R0*R0-D*D-r*r)/(2*D*r)/max(.01,sin(a))))
    k.use('goldmosaic',GOLD,()=>k.sheet(36,14,(u,v)=>far(u*PI,min(PI,until(u*PI)+.05)*v),{both:true}))
    for(let i=0;i<5;i++){const a=18+i*23,C=ring(E[0],E[1],r),h={a:C.at(a)-.5,b:C.at(a)+.5,sill:0,spring:1.5},Q=(u,y,d)=>{const t=.11+y/r,q=(r+d-.02)*cos(t);return [E[0]+q*sin(u/r),G2+(r+d-.02)*sin(t),E[1]-q*cos(u/r)]};pane(k,Q,h,lattice,-.05,e>0?[2.1,2,1.8]:[1.4,1.45,1.5]);k.use('scrollblue',()=>moulding(k,Q,h,.1,{off:.06,d:-.06,n:8,legs:true}))}
    k.use('scrollgold',()=>k.pipe(Array.from({length:61},(_,i)=>{const a=mix(.126,PI-.126,i/60);return far(a,until(a))}),()=>.27,6,{caps:false}))
  })
  // Half domes to the east and west, open towards the bays and the chancel
  const Z0=-15.6,R0=16.4,open=(x,y,z)=>hypot(abs(x)-E[0],y-G2,z-E[1])<6.55||abs(x)<7.15&&y<G2+sqrt(max(0,7.15**2-x*x))
  const half=(a,t)=>[R0*cos(t)*sin(a),G2+R0*sin(t),Z0-R0*cos(t)*cos(a)],foot=a=>{for(let t=1.2;t>=0;t-=.01)if(open(...half(a,t)))return t+.005;return 0}
  east(e=>{k.zone('dome')
    const n=150,feet=Array.from({length:n+1},(_,i)=>foot(mix(-90,90,i/n)*PI/180))
    k.use('goldmosaic',GOLD,()=>k.sheet(n,12,(u,v)=>{const f=u*n,i=min(n-1,f|0),t=mix(feet[i],feet[i+1],f-i);return half(mix(-90,90,u)*PI/180,mix(t,PI/2,v))}))
    for(let i=0;i<5;i++){const a=(i-2)*25*PI/180,Q=(u,y,d)=>{const t=.535+y/R0;const q=(R0+d)*cos(t);return [q*sin(a+u/(R0*.86)),G2+(R0+d)*sin(t),Z0-q*cos(a+u/(R0*.86))]},h={a:-.85,b:.85,sill:0,spring:2.2};pane(k,Q,h,lattice,-.07,e>0?[2.4,2.25,1.95]:[1.5,1.55,1.65]);k.use('scrollblue',()=>moulding(k,Q,h,.13,{off:.12,d:-.07,n:10,legs:true}))
      if(e>0&&i>1)beam(k,Q(0,1.3,-.4),[cos(a),0,sin(a)],1.7,3,[-.3,-.72,.62],.02,[.03,.025,.017],{sheets:2,patch:9})}
    // Bands of pattern follow the great arch and the crown
    k.use('scrollgold',()=>{shell(k,0,Z0,t=>(R0-.03)*cos(mix(.98,1.1,t)),t=>G2+(R0-.03)*sin(mix(.98,1.1,t)),{from:-90,to:90,n:40,m:1});k.sheet(48,1,(u,v)=>{const a=PI-u*PI,q=mix(S-.05,S+1.2,v);return [q*cos(a),G2+.4+q*sin(a),-S-.02]});k.sheet(48,2,(u,v)=>{const a=PI-u*PI;return [(S-.02)*cos(a),G2+.4+(S-.02)*sin(a),mix(-S-.02,-S+.9,1-v)]})})
    k.use('scrollgold','#e4cfa0',()=>k.sheet(28,1,(u,v)=>{const a=PI-u*PI,q=mix(7.0,8,v),x=q*cos(a),y=q*sin(a),z=Z0-sqrt(max(0,(R0-.04)**2-x*x-y*y));return [x,G2+y,z]}))
  })
  // The four triangles that carry the round dome on the square, the ring, the dome of forty ribs
  k.zone('dome');const edge=a=>S/max(abs(cos(a)),abs(sin(a))),base=G2+.4
  k.use('goldmosaic',GOLD,()=>shell(k,0,0,(t,a)=>mix(edge(a),S,t),(t,a)=>base+sqrt(max(0,2*S*S-mix(edge(a),S,t)**2)),{n:128,m:10}))
  const RING=ring(0,0,S-.05),round=RING.at(360),top=base+S
  k.use('scrollblue','#e8dcb8',()=>field(k,RING,0,round,top-.05,top+1.1,0));k.use('scrollpale','#f2e4c0',()=>ledge(k,RING,0,round,top+1,[[0,0],[.1,.05],[.2,.3],[.62,.5],[.7,.56],[.7,.75],[-.3,.8]],{cut:1}))
  const d0=top+1.75,rise0=13.8,dr=t=>15.95*cos(t*PI/2*.997),dy=t=>d0+rise0*sin(t*PI/2)
  k.use('goldmosaic',GOLD,()=>shell(k,0,0,dr,dy,{n:120,m:16}))
  for(let i=0;i<40;i++){
    const a=i*9,w=(i+.5)*9,A=a*PI/180,pts=Array.from({length:13},(_,j)=>{const t=mix(0,.84,j/12);return [(dr(t)-.12)*sin(A),dy(t)-.05,-(dr(t)-.12)*cos(A)]});k.use('scrollgold','#fff0c8',()=>k.pipe(pts,t=>mix(.42,.1,t),5,{caps:false}))
    const D=ring(0,0,15.95),q=D.at(w),Q=(u,y,d)=>{const t=.035+y/21,f=(dr(t)+d);return [f*sin(u/15.95),dy(t),-f*cos(u/15.95)]},h={a:q-.68,b:q+.68,sill:0,spring:2.2},s=sin(w*PI/180);pane(k,Q,h,lattice,-.08,s>.1?[2.6,2.45,2.15]:[1.9,2,2.15])
    if(i%4===0&&s>.25)beam(k,Q(q,1.5,-.5),[cos(w*PI/180),0,sin(w*PI/180)],1.4,2.8,SUN,.02,[.03,.026,.017],{sheets:2,patch:10})
  }
  k.ghost(()=>k.use('sign:'+heaven,[.52,.47,.38],()=>shell(k,0,0,t=>5.6*(1-t),t=>{const r=5.6*(1-t)/15.95;return d0+rise0*sqrt(1-r*r)-.14},{n:32,m:4,uv:(u,v)=>{const a=u*2*PI,r=.5*(1-v);return [.5+r*sin(a),.5-r*cos(a)]}})))
  k.use('scrollblue','#ead9a8',()=>{for(const [a,b] of [[.735,.79],[.86,.885]].slice(0,1))shell(k,0,0,t=>dr(mix(a,b,t))-.08,t=>dy(mix(a,b,t))-.06,{n:80,m:1})})

  // ---- Chancel and apse: marble, silver and gold
  k.zone('nave');const bema=s=>s>0?line([7.2,-37.2],[7.2,-31.1]):line([-7.2,-31.1],[-7.2,-37.2]),A=ring(0,-37.2,7.2),as=[A.at(-90),A.at(90)]
  for(const s of [1,-1]){const P=bema(s);revet(P,0,P.long,0,G1);revet(P,0,P.long,UP,G2-.6);shelf(P,0,P.long,G1);shelf(P,0,P.long,G2-.6)}
  const light3=y=>[-36,0,36].map(a=>({a:A.at(a)-1,b:A.at(a)+1,sill:y,spring:y+3.6})),w1=light3(6.4),w2=light3(15.2)
  for(const [y0,y1,w] of [[0,G1,w1],[UP,G2-.6,w2]]){k.use('revet','#dccfb8',()=>pierced(k,A,{u0:as[0],u1:as[1],y0,y1,holes:w,deep:.8,n:10,cut:1,reveal:['glow',[1.1,1,.84]]}));for(const h of w){pane(k,A,h,lattice,.3,[2.5,2.3,1.95]);k.use('marble','#e9dcc0',()=>moulding(k,A,h,.1,{off:.14,d:-.03,legs:true}))}shelf(A,as[0],as[1],y1)}
  for(const a of [-63,-18,18,63])k.use('breccia','#8fa892',()=>{field(k,A,A.at(a)-.75,A.at(a)+.75,4.6,11.6,-.03)})
  for(const h of w1)beam(k,A((h.a+h.b)/2,9,-.4),[cos(((h.a+h.b)/2)/7.2),0,sin(((h.a+h.b)/2)/7.2)],1.9,4,[-.16,-.5,.85],.5,[.05,.042,.028],{sheets:2,patch:5})
  k.zone('dome');k.use('goldmosaic',GOLD,()=>{shell(k,0,-37.2,t=>7.25*cos(t*PI/2),t=>G2+7.25*sin(t*PI/2),{from:-90,to:90,n:28,m:10})});k.use('scrollgold','#ffe9bd',()=>barrel(k,-7.2,7.2,-37.2,-29.5,G2,G2+7.2,{n:20}))
  // Mary is not there yet: the poem names no figures in the gold, only the cross.
  k.use('gold',()=>k.at({y:25.6,z:-43.2,tip:0,roll:-28},()=>{k.box(-.16,.16,-1.7,1.3,0,.08);k.box(-1,1,.3,.6,0,.08)}))

  k.zone('nave')
  // Steps and seats of the priests in the round
  k.use('marble','#e4e2da',()=>{k.box(-7.2,7.2,0,.5,-44,-31.3,{skip:'yz'});for(let i=0;i<5;i++){const r=7-i*.5,y=.5+(5-i)*.36;k.lathe(0,-37.2,[[r-.52,.5],[r-.52,y],[7.15,y]],28,{from:0,part:180})}for(const [z,y] of [[-31.02,.25]])k.box(-7.2,7.2,0,y,z-.28,z+.28,{skip:'y'})})
  k.use('silver',SILVER,()=>{for(let i=0;i<9;i++){const a=(-72+i*18)*PI/180,q=5.9;k.at({x:q*sin(a),y:1.94,z:-37.2-q*cos(a),turn:-a*180/PI},()=>{const big=i===4?1.25:1;k.box(-.34*big,.34*big,0,.46,-.28,.28);k.box(-.34*big,.34*big,.46,1.25*big,-.3,-.2);for(const s of [-1,1])k.ball(s*.3*big,1.3*big,-.25,.07,8)})}})
  // Altar of gold under a roof of silver on four columns
  k.at({y:.5,z:-34.6},()=>{
    k.use('gold',()=>{k.box(-1.15,1.15,.86,1,-.62,.62);for(const x of [-.95,.95])for(const z of [-.45,.45])k.cyl(x,z,.07,0,.86,10)});k.use('gold',()=>k.box(-.95,.95,0,.08,-.45,.45));const cloth=k.signs.push({text:'',w:2.3,h:.9,kind:'altarcloth',border:false})-1
    k.use('sign:'+cloth,()=>{k.quad([-1.17,.1,.64],[1.17,.1,.64],[1.17,1.01,.64],[-1.17,1.01,.64],{uv:[0,0,1,1]})});k.use('cloth','#5b1f4a',()=>{k.box(-1.17,1.17,.1,1.015,-.64,.63,{skip:'y'})})
    for(const x of [-1.9,1.9])for(const z of [-1.6,1.6])pillar(k,x,z,0,4.2,.17,SILVER,{surface:'silver',n:12})
    k.use('silver',SILVER,()=>{for(const [a,b] of [[[-1.9,1.6],[1.9,1.6]],[[1.9,1.6],[1.9,-1.6]],[[1.9,-1.6],[-1.9,-1.6]],[[-1.9,-1.6],[-1.9,1.6]]]){const P=line(a,b),h={a:.2,b:P.long-.2,sill:4.2,spring:4.2};pierced(k,P,{u0:-.15,u1:P.long+.15,y0:4.2,y1:6.3,holes:[h],deep:.25,n:12,cut:.8});const Q=(u,y,d=0)=>P(P.long-u,y,.25-d);pierced(k,Q,{u0:-.15,u1:P.long+.15,y0:4.2,y1:6.3,holes:[h],n:12,cut:.8})}
      k.lathe(0,0,[[2.75,6.3],[2.85,6.42],[2.6,6.5],[.14,9.3]],8,{from:22.5});for(let i=0;i<8;i++){const a=(i+.5)*PI/4;k.pipe([[2.6*cos(a),6.5,2.6*sin(a)],[.14*cos(a),9.3,.14*sin(a)]],.05,6)}k.ball(0,9.55,0,.28,14)})
    k.use('gold',()=>{k.box(-.06,.06,9.8,10.9,-.05,.05);k.box(-.36,.36,10.4,10.52,-.05,.05);for(const s of [-1,1])for(const z of [-1.6,1.6]){k.lathe(s*1.9,z,[[.02,6.3],[.17,6.42],[.2,6.7],[.04,6.8]],10)}})
    k.ghost(()=>k.use('glow',[2.6,1.6,.7],()=>{for(const x of [-.8,.8])k.candle(x,1.42,.2,.035,6)}));k.use('gold',()=>{for(const x of [-.8,.8]){k.cyl(x,.2,.03,1,1.36,8);k.lathe(x,.2,[[.12,1],[.03,1.06]],10)}})
  })
  // The silver screen: twelve columns, three doors, round pictures of saints on the beam
  k.at({z:-29.6},()=>{
    const xs=[-7.1,-4.95,-2.9,-1.1,1.1,2.9,4.95,7.1]
    k.use('marble','#dcdcd4',()=>k.box(-7.6,7.6,0,.22,-1.9,.5,{skip:'y'}));for(const x of xs)for(const z of x===7.1||x===-7.1||abs(x)===1.1?[0,-1.25]:[0])pillar(k,x,z,.22,5,.17,SILVER,{surface:'silver',n:12})
    k.use('silver',SILVER,()=>{k.box(-7.45,7.45,5,5.75,-.2,.2);k.box(-7.55,7.55,5.75,5.9,-.3,.3);for(const s of [-1,1]){k.box(s*6.9,s*7.3,5,5.75,-1.5,-.2)}for(const [a,b] of [[-7.1,-4.95],[-2.9,-1.1],[1.1,2.9],[4.95,7.1]].filter((_,i)=>i%1===0)){k.box(a+.17,b-.17,.22,1.4,-.07,.07)}})
    k.use('scrollgold',()=>{for(const [a,b] of [[-7.1,-4.95],[-2.9,-1.1],[1.1,2.9],[4.95,7.1]])for(const s of [1,-1])k.at({turn:s>0?0:180},()=>k.quad([s>0?a+.35:-b+.35,.4,.08],[s>0?b-.35:-a-.35,.4,.08],[s>0?b-.35:-a-.35,1.25,.08],[s>0?a+.35:-b+.35,1.25,.08]))})
    const busts=k.signs.push({text:'',w:14.4,h:.62,kind:'busts',border:false,clear:true,sharp:2})-1;k.ghost(()=>k.use('sign:'+busts,()=>k.quad([-7.2,5.06,.21],[7.2,5.06,.21],[7.2,5.68,.21],[-7.2,5.68,.21],{uv:[0,0,1,1]})))
    k.use('silver',SILVER,()=>{for(const x of xs)k.lathe(x,0,[[.02,5.9],[.16,6],[.18,6.25],[.03,6.35]],10)});k.use('gold',()=>{k.box(-.05,.05,5.9,7.1,-.04,.04);k.box(-.34,.34,6.6,6.71,-.04,.04)})
  })
  // The pulpit, a tower of stone on eight columns with stairs at both ends, ringed by columns, and the fenced path to the chancel
  k.at({z:-17.4},()=>{
    const PAV='#cbb9c6',ell=(a,rx,rz)=>[rx*cos(a),rz*sin(a)],oval=(rx,rz,n=28)=>Array.from({length:n},(_,i)=>ell(i/n*2*PI,rx,rz))
    k.use('marble','#dedbd2',()=>k.plate(oval(3.7,4.7,32).map(([x,y])=>[x,y]),0,.3))
    for(let i=0;i<8;i++){const a=(i+.5)*PI/4,[x,z]=ell(a,1.15,1.3);pillar(k,x,z,.3,2.5,.12,'#d9a6a0',{surface:'revet',n:10})}
    k.use('breccia','#8fa892',()=>k.plate(oval(1.65,1.85),2.5,2.78));k.use('silver',SILVER,()=>k.plate(oval(1.72,1.92),2.62,2.7))
    for(const s of [1,-1])k.at({turn:s>0?0:180},()=>{k.use('marble','#e6e2d8',()=>{for(let i=0;i<10;i++)k.box(-.62,.62,i?.3:.3,2.78-i*.25,1.6+i*.27,1.6+(i+1)*.27+.02,{skip:'yz'})});k.use('revet',PAV,()=>{for(const x of [-.72,.72])k.plate([[1.5,.3],[4.4,.3],[4.4,1.2],[1.5,3.7]].map(([z,y])=>[-z,y]).reverse(),x-.07,x+.07,'x')})})
    k.use('revet',PAV,()=>{for(const s of [1,-1]){const n=10;k.sheet(n,1,(u,v)=>{const a=mix(-.95,.95,u)+(s>0?0:PI);return [1.62*cos(a),2.78+v*1,-1.82*sin(a)]},{both:true})}})
    k.use('gold',()=>{for(const s of [1,-1])k.pipe(Array.from({length:13},(_,i)=>{const a=mix(-.95,.95,i/12)+(s>0?0:PI);return [1.62*cos(a),3.8,-1.82*sin(a)]}),.05,6);for(const z of [-4.9,4.9])for(const x of [1]){k.box(x-.04,x+.04,0,3.1,z-.03,z+.03);k.box(x-.32,x+.32,2.45,2.54,z-.03,z+.03)}})
    for(const s of [1,-1])for(const t of [-.95,-.34,.34,.95]){const a=t+(s>0?0:PI),x=3.25*cos(a),z=4.1*sin(a);pillar(k,x,z,.3,4.6,.2,'#d3a79c',{surface:'revet',n:12})}
    k.use('silver',SILVER,()=>{for(const s of [1,-1]){k.sheet(12,1,(u,v)=>{const a=mix(-1.05,1.05,u)+(s>0?0:PI);return [3.07*cos(a),4.6+v*.5,-3.92*sin(a)]},{both:true});k.sheet(12,1,(u,v)=>{const a=mix(-1.05,1.05,u)+(s>0?0:PI);return [3.43*cos(a),4.6+v*.5,-4.28*sin(a)]},{both:true});k.sheet(12,1,(u,v)=>{const a=mix(-1.05,1.05,u)+(s>0?0:PI),q=mix(3.43,3.07,v),w=mix(4.28,3.92,v);return [q*cos(a),5.1,-w*sin(a)]},{both:true})
      // Silver trees with lights instead of fruit stand on the beam
      for(let i=0;i<6;i++){const a=mix(-.95,.95,i/5)+(s>0?0:PI),x=3.25*cos(a),z=-4.1*sin(a);k.lathe(x,z,[[.03,5.1],[.34,5.4],[.24,5.42],[.27,5.7],[.17,5.72],[.18,5.95],[0,6.3]],9)}}})
    k.ghost(()=>k.use('glow',[2.7,1.7,.75],()=>{for(const s of [1,-1])for(let i=0;i<6;i++){const a=mix(-.95,.95,i/5)+(s>0?0:PI);for(let j=0;j<5;j++){const b=j/5*2*PI;k.candle(3.25*cos(a)+.34*cos(b),5.44,-4.1*sin(a)+.34*sin(b),.035,5)}}}))
    k.use('revet',PAV,()=>{for(const s of [1,-1])k.sheet(14,1,(u,v)=>{const a=mix(-1.02,1.02,u)+(s>0?0:PI);return [3.25*cos(a),.3+v*1.05,-4.1*sin(a)]},{both:true})})
    k.use('revet','#a9b8a8',()=>{for(const x of [-1.15,1.15])k.box(x-.07,x+.07,0,1.05,-11.5,-5.1,{skip:'y'})});k.use('marble','#eae6dc',()=>{for(const x of [-1.15,1.15]){k.box(x-.12,x+.12,1.05,1.15,-11.55,-5.05);for(const z of [-11.5,-9.3,-7.2,-5.1])k.box(x-.13,x+.13,0,1.3,z-.13,z+.13,{skip:'y'})}})
  })

  // ---- Lamps: silver discs with glasses on long chains from the cornice, in two rings, and a smaller one in the middle
  const disc3=(x,z,y,r=.42,from=40)=>{k.use('silver',SILVER,()=>{k.lathe(x,z,[[r*.45,y],[r,y],[r,y+.025],[r*.45,y+.025]],14);k.pipe([[x,y+.02,z],[x,y+1,z]],.012,4);for(let i=0;i<3;i++){const a=i/3*2*PI;k.pipe([[x+r*.85*cos(a),y+.02,z+r*.85*sin(a)],[x,y+1,z]],.008,3,{caps:false})}})
    k.ghost(()=>{k.use('dark',()=>{k.pipe([[x,y+1,z],[x*1.02,from,z*1.02]],.011,3,{caps:false})});k.use('glow',[2.5,1.6,.7],()=>{for(let i=0;i<7;i++){const a=i/7*2*PI;k.candle(x+r*.86*cos(a),y+.06,z+r*.86*sin(a),.035,5)}})})}
  k.zone('nave');for(let i=0;i<24;i++){const a=(i+.5)*15*PI/180;disc3(13.4*sin(a),-13.4*cos(a),4.1)}for(let i=0;i<12;i++){const a=(i+.5)*30*PI/180;disc3(8.2*sin(a),-8.2*cos(a),4.9)}
  k.use('silver',SILVER,()=>{k.lathe(0,0,[[1.9,5.4],[2,5.38],[2,5.6],[1.9,5.6]],32);k.lathe(0,0,[[1.9,5.6],[1.9,5.4]],32);for(let i=0;i<4;i++){const a=i*PI/2;k.pipe([[1.95*cos(a),5.6,1.95*sin(a)],[0,8.4,0]],.015,4)}k.box(-.05,.05,5.5,6.9,-.04,.04);k.box(-.4,.4,6.3,6.42,-.04,.04)});k.ghost(()=>{k.use('glow',[2.7,1.7,.75],()=>{for(let i=0;i<20;i++){const a=i/20*2*PI;k.candle(1.95*cos(a),5.66,1.95*sin(a),.045,5)}});k.use('dark',()=>k.pipe([[0,8.4,0],[0,54,0]],.014,3,{caps:false}))})
  sides(()=>{k.zone('nave');for(const z of [-9.3,-4.8,0,4.8,9.3])k.ghost(()=>{k.use('silver',SILVER,()=>{k.pipe([[16,9.2,z],[15.1,9.2,z],[15.1,6.6,z]],.02,4);k.at({x:15.1,y:6.5,z},()=>k.sheet(8,4,(u,v)=>{const a=u*2*PI;return [.18*cos(a)*sin(v*PI),-.12*cos(v*PI)*-1-.1,-.48*sin(a)*sin(v*PI)]}))});k.use('glow',[2.6,1.7,.75],()=>{for(const q of [-.25,0,.25])k.candle(15.1,6.62,z+q,.04,5)})})})

  // ---- Aisles and galleries
  const cell=(x0,x1,z0,z1,s,c,ink='#f4dfb0',surface='scrollgold')=>k.use(surface,ink,()=>vault(k,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],s,c,{rib:0,boss:0,n:8,m:4}))
  /** Floor (up 1) or ceiling (-1) between the round wall of a bay and the straight lines x 20.8, z -34 and z -19. */
  const around=(y,up)=>k.sheet(24,4,(u,v)=>{const a=mix(-2,128,up>0?u:1-u)*PI/180,dx=sin(a),dz=-cos(a),r=min(dx>.01?(20.8-E[0])/dx:99,dz<-.01?(-34-E[1])/dz:99,dz>.01?(-19-E[1])/dz:99),q=mix(7.6,max(7.6,r),1-v);return [E[0]+q*dx,y,E[1]+q*dz]},{lie:true})
  sides(side=>{k.zone(side)
    const xs=[18.15,20.8,30.9,34.8],south=side==='south',bright=south?[2.3,2.15,1.9]:[1.5,1.6,1.75]
    k.use('flow','#dcdcd8',()=>{k.quad([18.15,0,37.8],[34.8,0,37.8],[34.8,0,-37.8],[18.15,0,-37.8],{cut:1.4})});k.use('flow','#d4d2cc',()=>{k.quad([18.15,UP,11.4],[34.8,UP,11.4],[34.8,UP,-11.4],[18.15,UP,-11.4],{cut:1.4});east(()=>{around(UP,1);for(const [a,b,z0,z1] of [[20.8,34.8,-34,-11.4],[13,34.8,-37.8,-34]])k.quad([a,UP,z1],[b,UP,z1],[b,UP,z0],[a,UP,z0],{cut:1.4})})})
    for(const [y0,s,c,r] of [[0,9.4,12.7,.45],[UP,18.9,22.4,.36]]){
      const zs=[-11.4,-2.4,2.4,11.4];for(let i=0;i<3;i++)for(let j=0;j<3;j++)cell(xs[i],xs[i+1],zs[j],zs[j+1],s,c,(i+j)%2?'#f4dfb0':'#ffe9be',y0?'goldmosaic':(i===1&&j===1?'scrollblue':'scrollgold'))
      for(const x of [20.8,30.9])for(const z of [-2.4,2.4])pillar(k,x,z,y0,s,r,y0?'#d9d7cf':GREEN,{surface:y0?'revet':'breccia',n:14})
      // The corners beyond the great piers, under a flat ceiling with one vault
      east(e=>{k.use('scrollgold','#ecd6a4',()=>{const f=(a,b,z0,z1)=>k.quad([a,c,z0],[b,c,z0],[b,c,z1],[a,c,z1]);f(13,34.8,-37.8,-34);around(c,-1);f(30.9,34.8,-34,-19);f(20.8,30.9,-20.4,-19);f(21.4,28.9,-19,-11.4)});cell(20.8,30.9,-34,-20.4,s,c)
        k.use('revet','#d4cdbe',()=>{for(const [a,b] of [[[20.8,-34],[20.8,-20.4]],[[20.8,-20.4],[30.9,-20.4]],[[30.9,-20.4],[30.9,-34]],[[30.9,-34],[20.8,-34]]]){for(const turn of [0,1]){const P=turn?line(b,a):line(a,b);pierced(k,P,{u0:0,u1:P.long,y0:s,y1:c,holes:[{a:.02,b:P.long-.02,sill:s-1,spring:s-.02+(c-s)-P.long/2>s?s-.02:s-.02,q:.5}].map(h=>({...h})),n:12,top:()=>c})}}})
        for(const x of [20.8,30.9])for(const z of [-34,-20.4])pillar(k,x,z,y0,s,r,y0?'#d9d7cf':GREEN,{surface:y0?'revet':'breccia',n:14})
        // Great pier and buttress with the passage between them
        const box=[[18.15,-11.4,21.4,-11.4],[21.4,-11.4,21.4,-19],[21.4,-19,17.9,-21.3]],but=[[28.9,-19,28.9,-11.4],[28.9,-11.4,34.8,-11.4],[34.8,-19,28.9,-19]];for(const [a,b,f,g] of [...box,...but]){const P=line([a,b],[f,g]);revet(P,0,P.long,y0,y0?c:G1)}})
      // Outer wall with groups of three windows
      const O=line([34.8,-37.8],[34.8,37.8]),holes=[];for(const z of [-27,-6.9,0,6.9,27])for(const q of [-1.55,0,1.55])holes.push({a:37.8+z+q-.58,b:37.8+z+q+.58,sill:y0+(y0?1.6:4),spring:y0+(y0?4.3:7.6)})
      k.use('revet','#e2dbcc',()=>pierced(k,O,{u0:0,u1:75.6,y0,y1:y0?c:UP,holes,deep:.8,n:6,cut:1.6,reveal:['glow',[1,.95,.82]]}));for(const h of holes){pane(k,O,h,lattice,.3,bright)}
      if(south&&!y0)for(const z of [-27,-6.9,0,6.9,27])beam(k,O(37.8+z,6.4,-.3),[0,0,1],3.9,4.2,SUN,.02,[.045,.038,.024],{sheets:2,patch:8})
      for(const z of [-27,-6.9,0,6.9,27])daylight(k,32,y0+(y0?4:6.4),z,day(south?34:22,south?[1,.93,.8]:[.84,.92,1]),{size:3,reach:26})
      const ea=line([13,-37.8],[34.8,-37.8]),ew=[{a:10.5,b:13.5,sill:y0+(y0?1.6:4),spring:y0+(y0?4:7.4)}];k.use('revet','#dcd4c2',()=>pierced(k,ea,{u0:0,u1:21.8,y0,y1:y0?c:UP,holes:ew,deep:.8,n:10,reveal:['glow',[1,.95,.82]]}));for(const h of ew)pane(k,ea,h,wide,.3,[2.1,1.95,1.7])
    }
  })

  // ---- The west end: three doors from the vestibule, the gallery of the empress above them, the vestibule itself
  k.zone('nave');const W=line([7.2,37.7],[-7.2,37.7]),doors=[{a:1.1,b:3.7,sill:0,spring:5.6,q:0},{a:5.1,b:9.3,sill:0,spring:7.4,q:0},{a:10.7,b:13.3,sill:0,spring:5.6,q:0}]
  const w3=[{a:1,b:4.4,sill:UP,spring:18.6},{a:5,b:9.4,sill:UP,spring:18.6},{a:10,b:13.4,sill:UP,spring:18.6}]
  k.use('revet','#dccfb8',()=>{pierced(k,W,{u0:0,u1:14.4,y0:0,y1:G1,holes:doors,deep:1.7});pierced(k,W,{u0:0,u1:14.4,y0:UP,y1:G2-.6,holes:w3,deep:1.4,n:12})});shelf(W,0,14.4,G1);shelf(W,0,14.4,G2-.6)
  for(const s of [1,-1]){const P=s>0?line([7.2,31.1],[7.2,37.7]):line([-7.2,37.7],[-7.2,31.1]);revet(P,0,P.long,0,G1);revet(P,0,P.long,UP,G2-.6);shelf(P,0,P.long,G1);shelf(P,0,P.long,G2-.6)}
  for(const u of [4.7,9.7])for(const d of [.4,1])pillar(k,...(([x,,z])=>[x,z])(W(u,0,d)),UP,18.6,.24,GREEN,{n:12})
  k.use('marble','#efeae0',()=>{for(const h of w3)k.box(7.2-h.a,7.2-h.b,UP,UP+1,38.1,38.3)})
  for(const [x,w,h] of [[0,4.2,7.4],[-4.8,2.6,5.6],[4.8,2.6,5.6]])k.at({x,z:37.55,turn:180},()=>portal(k,w,h,{open:x?0:104,frame:.4}))
  k.zone('dome');k.use('scrollgold','#ffe9bd',()=>barrel(k,-7.2,7.2,29.5,37.7,G2,G2+7.2,{n:20}));const big={a:1.5,b:12.9,sill:G2+.4,spring:G2+.5};k.use('goldmosaic',GOLD,()=>pierced(k,W,{u0:0,u1:14.4,y0:G2,y1:G2+7.2,holes:[big],deep:.6,n:16,top:u=>G2+sqrt(max(0,7.2**2-(u-7.2)**2))}));pane(k,W,big,wide,.55,[1.7,1.75,1.85],[0,0,3,1.5]);k.use('marble','#e9dcc0',()=>{for(const u of [5.2,9.2])k.at({},()=>{const [x]=W(u,0);k.box(x-.18,x+.18,G2+.4,G2+5.6,37.6,37.95)})})
  sides(side=>{k.zone(side);const P=line([34.8,37.7],[13,37.7]),H=[5.2,10.4,15.4].map(c=>({a:c-1.3,b:c+1.3,sill:0,spring:5.2,q:0}));k.use('revet','#dcd4c2',()=>{pierced(k,P,{u0:0,u1:21.8,y0:0,y1:UP,holes:H,deep:1.7});field(k,P,0,21.8,UP,22.4,0)});for(const h of H){const [x]=P((h.a+h.b)/2,0);k.at({x,z:37.55,turn:180},()=>portal(k,2.6,5.2,{open:x===19.4||h.a<5?102:0,frame:.36}))}
    k.zone('west');const Q=line([13,39.4],[34.8,39.4]);k.use('revet','#dccfb8',()=>pierced(k,Q,{u0:0,u1:17.7,y0:0,y1:UP,holes:H.map(h=>({a:21.8-h.b,b:21.8-h.a,sill:0,spring:h.spring,q:0}))}))})
  k.zone('west')
  k.use('flow','#dedcd6',()=>{k.quad([-30.7,0,47.9],[30.7,0,47.9],[30.7,0,37.6],[-30.7,0,37.6],{cut:1.3})});const N=line([-13,39.4],[13,39.4]);k.use('revet','#dccfb8',()=>pierced(k,N,{u0:0,u1:26,y0:0,y1:UP,holes:[{a:6.9,b:9.5,sill:0,spring:5.6,q:0},{a:10.9,b:15.1,sill:0,spring:7.4,q:0},{a:16.5,b:19.1,sill:0,spring:5.6,q:0}]}))
  for(const [x,w,h] of [[0,4.2,7.4],[-4.8,2.6,5.6],[4.8,2.6,5.6]])k.at({x,z:39.5},()=>k.use(x?'marble':'brass',x?'#c9cdc9':'#a98446',()=>{for(const s of [-1,1])k.box(s*w/2,s*(w/2+.4),0,h+.4,-.1,.12);k.box(-w/2,w/2,h,h+.4,-.1,.12)}))
  k.use('scrollpale','#f0e6cf',()=>{for(const [a,b] of [[[-30.7,39.4],[30.7,39.4]],[[30.7,47.9],[-30.7,47.9]]])ledge(k,line(a,b),0,61.4,8.7,CORNICE.map(([o,u])=>[o*.7,u*.7]))})
  for(let i=0;i<9;i++)cell(-30.7+i*6.822,-30.7+(i+1)*6.822,39.4,47.9,9.3,12.8,i%2?'#f4dfb0':'#ffe9be',i%2?'goldmosaic':'scrollblue')
  const F=line([30.7,47.9],[-30.7,47.9]),out=[-4,-2,0,2,4].map(i=>({a:30.7+i*6.1-1.3,b:30.7+i*6.1+1.3,sill:0,spring:5,q:0})),sun=[-3,-1,1,3,-4,-2,0,2,4].map(i=>({a:30.7+i*6.822-1.2,b:30.7+i*6.822+1.2,sill:9.5,spring:10.6}));k.use('revet','#d8cbb6',()=>pierced(k,F,{u0:0,u1:61.4,y0:0,y1:12.9,holes:[...out,...sun],deep:.7,n:10}));for(const h of sun)pane(k,F,h,lattice,.6,[1.5,1.55,1.7]);for(const h of out)k.at({x:F((h.a+h.b)/2,0)[0],z:47.95,turn:180},()=>portal(k,2.6,5,{frame:.36}))
  for(const s of [1,-1])k.use('revet','#d8cbb6',()=>{const P=s>0?line([30.7,39.4],[30.7,47.9]):line([-30.7,47.9],[-30.7,39.4]);pierced(k,P,{u0:0,u1:8.5,y0:0,y1:12.9,holes:[{a:2.9,b:5.6,sill:0,spring:4.4,q:0}],deep:.5})})
  for(const s of [1,-1])k.at({x:s*30.95,z:43.65,turn:s>0?-90:90},()=>portal(k,2.7,4.4,{frame:.34}))
  for(const x of [-24,-12,0,12,24])daylight(k,x,10.2,46,day(26,[.9,.94,1]),{size:3,reach:22});for(const x of [-20,0,20])disc3(x,43.6,4.2,.55,11.5)
  // The gallery of the empress: seen from here the whole church lies open
  k.zone('upper');k.use('flow','#dcd8d0',()=>k.quad([-30.7,UP,47.9],[30.7,UP,47.9],[30.7,UP,37.7],[-30.7,UP,37.7],{cut:1.3}));k.use('revet','#dccfb8',()=>{pierced(k,line([-13,39.1],[13,39.1]),{u0:0,u1:26,y0:UP,y1:22.3,holes:w3.map(h=>({...h,a:h.a+5.8,b:h.b+5.8})),n:12});for(const s of [1,-1])field(k,s>0?line([13,39.1],[30.7,39.1]):line([-30.7,39.1],[-13,39.1]),0,17.7,UP,22.3,0)
    const H=Array.from({length:9},(_,i)=>({a:2.2+i*6.822,b:4.62+i*6.822,sill:15.4,spring:18.6}));pierced(k,F,{u0:0,u1:61.4,y0:UP,y1:22.3,holes:H,deep:.7,n:10});for(const h of H)pane(k,F,h,lattice,.6,[1.6,1.65,1.8]);for(const s of [1,-1])field(k,s>0?line([30.7,39.1],[30.7,47.9]):line([-30.7,47.9],[-30.7,39.1]),0,8.8,UP,22.3,0)})
  k.use('scrollgold','#ecd6a4',()=>barrel(k,-30.7,30.7,39.1,47.9,18.9,22.2,{turned:true,n:14}));for(const x of [-22,-8,8,22])daylight(k,x,18.5,45.5,day(26,[.92,.95,1]),{size:3,reach:24})
  k.use('breccia','#7f9a86',()=>k.lathe(0,40.9,[[1.1,UP+.012],[0,UP+.012]],28));k.use('walnut',()=>{k.soft(-.62,.62,UP+.42,UP+.5,40.9,41.6,.03);for(const x of [-.55,.55])for(const z of [40.97,41.53])k.cyl(x,z,.05,UP,UP+.42,8);k.soft(-.62,.62,UP+.5,UP+1.35,41.55,41.65,.03)});k.use('cloth','#5b1f4a',()=>k.soft(-.55,.55,UP+.5,UP+.6,40.92,41.52,.05))

  // ---- Daylight of the nave, and people
  k.zone('dome');for(const [x,z,f] of [[9,0,1.15],[-9,0,.85],[0,9,1],[0,-9,1]])daylight(k,x,43.4,z,day(300*f),{size:5,reach:60});for(const s of [1,-1]){daylight(k,s*14,27,0,day(s>0?210:150,s>0?[1,.94,.82]:[.86,.93,1]),{size:4.5,reach:50})}for(const s of [1,-1])daylight(k,0,32,s*25,day(s<0?180:110),{size:4,reach:44})
  k.zone('nave');for(const [x,z,f] of [[9,0,1.15],[-9,0,.85],[0,9,1],[0,-9,1]])daylight(k,x,43.4,z,day(330*f),{size:5,reach:64});for(const s of [1,-1]){daylight(k,s*14,26.5,0,day(s>0?190:140,s>0?[1,.94,.82]:[.86,.93,1]),{size:4,reach:44});daylight(k,s*13,10,0,day(26),{size:4,reach:20})}
  daylight(k,0,32,-25,day(180),{size:4,reach:44});daylight(k,0,30,27,day(110),{size:4,reach:44});daylight(k,0,9.5,-41.5,day(46),{size:2.5,reach:26});daylight(k,0,18,-41.5,day(46),{size:2.5,reach:26});k.lamp(0,6.2,0,[6,3.6,1.5],{size:1.5,reach:14});k.lamp(0,3.6,-34.6,[3,1.8,.8],{size:.6,reach:9})
  for(const z of ['nave','dome']){k.zone(z);for(const a of [1,-1])for(const b of [1,-1])daylight(k,a*14,25.4,b*26,day(b<0?52:38),{size:2,reach:26});daylight(k,0,26,-38.5,day(50),{size:2,reach:22})}
  k.zone('nave')
  const folk=(x,y,z,turn,more)=>k.at({x,y,z,turn},()=>k.use('cloth',()=>roman(k,{fine:.6,...more}))),priest={dress:'tunic',ink:'#ece6d6',edge:'#5b1f4a',under:'#ece6d6',beard:true}
  folk(1,.5,-32.6,90,{...priest,arm:'speak'});folk(-3.4,.5,-33.6,60,priest);folk(3.6,.5,-33.8,120,{...priest,hair:'#8d877c'})
  folk(-.3,2.78,-17.4,-90,{...priest,arm:'speak'});for(const [x,z,t] of [[-4.6,-9,80],[-3.5,-8.2,95],[4.9,-9.6,110],[5.8,-8.7,100],[6.7,-10.2,120],[-11.5,3.2,20],[-10.6,3.9,200],[9.6,6.4,140],[10.9,6.9,150],[-6.2,13,60],[3.2,17.5,92],[2.2,18.4,85],[-9,24,45],[23.5,-5.6,180],[24.6,-5.1,200],[-25,3.6,10],[-14,43,20],[-13,43.9,200],[9,42.5,160]])k.at({x,z,turn:t},()=>k.use('cloth',()=>passerBy(k,next,{fine:.5})))
  folk(-1.9,UP,41,80,{dress:'stola',ink:'#5b1f4a',under:'#d9a63c',beard:false,veil:'#d8c48a'});folk(2.1,UP,41.6,110,{dress:'stola',ink:'#3f6a5a',under:'#e7dcc4',beard:false,veil:'#e7dcc4'})
  k.link([[-28.6,0,46],[-28.6,UP,45]]);
  return Object.assign(k.done(),{start:{at:[0,0,45.6],to:[0,5,30]}})
}
