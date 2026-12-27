import {caps} from './caps.js'
import {face,facesOf,mason,side} from './facade.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {surveyed} from './survey.js'
import {edge,gap,wards} from './wards.js'

// Hohensalzburg in metres around 13.0473 E, 47.7951 N; level 0 is 400 m above the sea, the large court lies at 139.
// Walls and roofs follow the Austrian surface model of one metre. Windows were measured in ten photographs from all sides, whose
// cameras were solved from the corners of the towers (about 20 cm).
const WHITE='#ece7db',STONE='#8b8881',TRIM='#b3a78f',ROOF='#54545a',COPPER='#52675f',BROWN='#4a3528',DARK='#3b3d40',YELLOW='#e3cf9a'
const COURT=[[30.5,-18],[44,-19.5],[53,-14],[69,-14.5],[84,-17],[95,-22],[100,-20],[107.5,-8],[80,9],[83,17],[76,20],[60,27],[42,28],[40,12],[41,-2],[30.5,-6]]
const LANE=[[42,28],[60,27],[77,20.5],[40,39.5],[37,43.5],[13.5,50],[4,50],[-20,51.5],[-35,46],[-47,9],[-53,8],[-30,-9],[-21,-3],[-31,3],[-26,31],[-26,40],[-20,43],[-13,38],[17,31.5],[34,31],[39,26],[40,12]]
const UPPER=[[-32,3],[-17,2],[-17,18],[15,18],[23,17],[23,-7],[30,-7],[31,-5],[38,-2],[39,20],[37,29],[17,30.5],[-14,32],[-17,41],[-24,40],[-26,31]]
const WEST=[[-89,1.5],[-72.5,28],[-81,34],[-53,62],[-46,58],[-54,19],[-62,18],[-62,8],[-54,7],[-31,-12],[-35,-22],[-38,-28],[-53,-11]]
const SOUTH=[[-46,56],[-49,67],[-36,69],[2,69],[4,57],[-20,58.5],[-34,52.5]]
const KUEN=[[51,-24],[55,-37],[104.4,-46],[107,-40],[101,-31],[94,-31],[69,-27.5]]
// Terraces: ring, level, colour.
const LEVELS=[[COURT,139,'#bdb39c'],[LANE,136.6,'#b8ae98'],[UPPER,148,'#b3a890'],[WEST,133.6,'#b5ab95'],[SOUTH,133.4,'#8b9a5c'],[KUEN,138,'#b9af9a'],[[[112,-48],[113,-62],[125,-62],[128,-48]],112,'#8b9a5c'],[[[112,-48],[128,-48],[133,-31],[118,-31]],116.6,'#8b9a5c'],[[[118,-31],[133,-31],[129.5,-6],[121,-9]],123.6],[[[131,-7],[147,-9],[141,-31],[133,-31]],117,'#8b9a5c'],[[[139,-34],[146,-7],[152,-8],[152.5,-30],[146,-38]],111.4,'#8b9a5c'],[[[52,-54],[106,-71],[106,-46],[54,-38]],103.8,'#8b9a5c'],[[[-34,-9],[-31,-12],[-21,-13],[13,-15],[13,-21],[30,-21],[23,-7],[-17,2]],140]]
const built=[],clear=(x,z)=>LEVELS.some(([r])=>within(r,x,z))||built.some(([a,b,d])=>gap(x,z,a,b)<d)
function land(x,z,natural){let y=natural;for(const [ring,h] of LEVELS)if(within(ring,x,z))y=edge(ring,x,z)>2.6?h:Math.min(y,h-(ring===WEST||ring===KUEN?14:.5));if(z<-36&&x>50&&x<107&&!within(KUEN,x,z)&&edge(KUEN,x,z)<5)y=Math.min(y,103.5);if(y>120&&z<30&&!within(WEST,x,z)&&x<-36&&edge(WEST,x,z)<14)y=Math.min(y,120+Math.max(0,edge(WEST,x,z)-9)*2);return y}
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[r]])=>kind<10||!within([[-95,-35],[40,-60],[115,-85],[140,-60],[140,5],[90,32],[10,85],[-60,80],[-95,30]],...r[0])&&!r.some(q=>within([[104,-75],[126,-75],[150,-40],[140,4],[118,-4]],...q)))
  const m=mason(k,{stone:WHITE,trim:TRIM,roof:ROOF,metal:DARK}),{rows,block,loose}=m,{cap}=caps(k,m),{point,climb:climbed,tower:raised}=wards(k,ground,m,{wall:STONE,tile:STONE,roof:ROOF,metal:DARK,body:WHITE}),{roll}=k
  built.length=0
  const ccw=r=>r.reduce((s,q,i)=>{const n=r[(i+1)%r.length];return s+q[0]*n[1]-n[0]*q[1]},0)>0?[...r].reverse():r
  const mark=(ring,d=4)=>ring.forEach((q,i)=>built.push([q,ring[(i+1)%ring.length],d])),climb=(path,o)=>{path.forEach((q,i)=>i&&built.push([path[i-1],q,3]));climbed(path,o)}
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),on=(q,y)=>[q[0],q[1],y],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const wall=(ring,y0,y1,openings=[],{ink=WHITE,kind=PLASTER,...o}={})=>{mark(ring);paint(ink,kind,()=>k.solid(ccw(ring),y0,y1,{openings,...o}))}
  const square=(x,z,w,d=w,turn=0)=>ccw(rect({x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)},w,d))
  const flue=(x,z,y0,y1,w=1.1,turn=0)=>{wall(square(x,z,w,w*1.25,turn),y0,y1);loose(DARK,SLATE,()=>k.solid(square(x,z,w*1.25,w*1.5,turn),y1,y1+.16))}
  const hole=(w,h,o)=>({n:1,w,h,kind:'rect',over:false,back:'dark',deep:.5,sill:false,frame:[TRIM,.12],...o})
  const tiny=hole(.55,.6,{frame:undefined}),small=hole(.75,.95),glass=hole(.95,1.45,{back:'pane',deep:.3,bars:[2,3,'#5a4d40']}),big=hole(1.2,1.9,{back:'pane',deep:.3,bars:[2,4,'#5a4d40'],frame:[TRIM,.18]}),gate=(w,h)=>hole(w,h,{kind:'round',deep:1.4,frame:['#a79c86',.3]})
  /** Openings by the middle of each: list of [u, y]. */
  const win=(f,list,spec)=>list.flatMap(([u,y])=>rows(f,[[y-spec.h/2,[u],spec]])),line=(us,y)=>us.map(u=>[u,y])
  /** Brown shutters beside a window. */
  const shutters=(f,list,w=1.2,h=1.9)=>loose(BROWN,WOOD,()=>{for(const [u,y] of list)for(const s of [-1,1])block(f,u+s*(w/2+.45)-.3,u+s*(w/2+.45)+.3,y-h/2,y+h/2,.08)})
  /** A roof over a ring with a ridge from a to b, both [x, z, y]. */
  function hip(ring,y,a,b,{over=.5,ink=ROOF}={}){
    ring=ccw(ring);const end=q=>Math.hypot(q[0]-a[0],q[1]-a[1])<Math.hypot(q[0]-b[0],q[1]-b[1])?a:b
    cap(ring.map((q,i)=>{const r=ring[(i+1)%ring.length],s=end(q),t=end(r);return s===t?[on(q,y),on(r,y),s]:[on(q,y),on(r,y),t,s]}),y-.1,{ink,over})
  }
  /** Saw roofs from the outer edge a-b to the inner edge c-d (c beside a); peaks as parts of the length. */
  function saw([a,b,c,d],n,low,high,{gable=true}={}){
    k.using({ink:ROOF,kind:SLATE},()=>{for(let i=0;i<n;i++){const at=(t,y,s)=>{const o=mix(a,b,t),q=mix(c,d,t),e=mix(o,q,s);return [e[0],y,e[1]]},t0=i/n,t1=(i+.5)/n,t2=(i+1)/n,w=Math.hypot(b[0]-a[0],b[1]-a[1])/n/2,l=Math.hypot(a[0]-c[0],a[1]-c[1]),uv=[[0,0],[l,0],[l,w*1.2],[0,w*1.2]]
      k.quad(at(t0,low,1),at(t0,low,0),at(t1,high,0),at(t1,high,1),uv);k.quad(at(t2,low,0),at(t2,low,1),at(t1,high,1),at(t1,high,0),uv)}})
    if(gable)paint(WHITE,PLASTER,()=>{for(let i=0;i<n;i++)for(const [p,q,s] of gable==='a'?[[a,b,0]]:[[a,b,0],[c,d,1]]){const at=(t,y)=>{const e=mix(p,q,t);return [e[0],y,e[1]]},T=[at(i/n,low-.05),at((i+1)/n,low-.05),at((i+.5)/n,high)];const w=Math.hypot(b[0]-a[0],b[1]-a[1])/n;k.tri(...(s?[T[1],T[0],T[2]]:T),[[0,0],[w,0],[w/2,high-low]])}})
  }
  /** Merlons with small tiles on every side of a ring. */
  function crown(ring,y,{every=1.9,wide=1.1,high=1,ink=WHITE}={}){
    for(const f of facesOf(ccw(ring))){const n=Math.max(1,Math.round((f.long+every-wide)/every)),e=n>1?(f.long-wide)/(n-1):0;for(let i=0;i<n;i++){loose(ink,PLASTER,()=>block(f,i*e,i*e+wide,y-.05,y+high,.03,-.5));loose('#8e6a5a',SLATE,()=>block(f,i*e-.06,i*e+wide+.06,y+high,y+high+.12,.1,-.56))}}
  }
  /** A square tower with merlons and a flat roof. */
  function keep(ring,y0,y1,openings=[]){wall(ring,y0,y1-1,openings,{top:['#8a8479',PAVING]});crown(ring,y1-1)}
  /** A small stone turret on the corner of a bastion. */
  function turret(x,z,y,tip,turn=0){
    built.push([[x,z],[x+.1,z],4]);const r=square(x,z,2.6,2.6,turn);k.using({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,.9,1.85,y-4,y-.9,8));raised(r,y-1,y+1.5,tip,facesOf(r).flatMap(f=>rows(f,[[y+.35,[f.long/2],hole(1.1,.32,{frame:undefined})]])),{ink:'#a8a194',over:.4,flare:1})
  }
  const flag=(x,z,y,h)=>{loose('#d9d6cd',PLAIN,()=>k.cone(x,z,.09,.05,y,y+h,6));for(const [i,ink] of ['#c8362f','#f3f0ea','#c8362f'].entries())loose(ink,PLAIN,()=>{const Y=y+h-.4-i*.5;for(const s of [0,1]){const q=[[x,Y-.5,z],[x+2.2,Y-.6,z+.5],[x+2.2,Y-.1,z+.5],[x,Y,z]];k.quad(...s?[...q].reverse():q)}})}
  for(const [ring,y,ink] of LEVELS)if(ink)k.using({ink,kind:ink==='#8b9a5c'?PLAIN:PAVING,loose:true},()=>k.lid(ccw(ring),y+.03))

  /* ---- The highest part ---- */
  k.using(story(['High Castle','Hoher Stock'],['The residence of the archbishops stands on the top of the rock. Leonhard von Keutschach raised it around 1500 and had rooms such as the Golden Chamber decorated in 1501.','Die Residenz der Erzbischöfe steht auf dem Gipfel des Felsens. Leonhard von Keutschach erhöhte sie um 1500 und ließ Räume wie die Goldene Stube 1501 ausschmücken.']),()=>{
    const N=face([13,-15.5],[-21,-14.5]),W=face([-16.5,-3],[-16.5,17.5]),S=face([-16.5,17.5],[16,17.5]),E=face([16,17.5],[16,-7]),n1=[[10,158.3],[12.6,158.3],[15,158.3],[17.5,158.3],[22.9,158.4]],n2=[[11.4,154],[14.9,154.1],[17.5,154]],n3=[[23,154],[28.6,158.6],[31.4,158.3],[28.8,153.9],[31.4,153.9]],s1=[[7.1,159.2],[17.1,158.8],[7,152.9],[17,153.8]],w1=[[11,158.3],[14.9,158.2]]
    wall([[-21,-14.5],[-21,-3],[-16.5,-3],[-16.5,17.5],[16,17.5],[16,-7],[13,-7],[13,-15.5]],130,162.3,[...win(N,[...n1,...n2],glass),...win(N,n3,big),...win(N,[[11.2,150.1],[19.5,150.1],[23.5,150.4],[24.7,160.9],[30.6,143.8]],small),...win(N,[[13.5,143.7],[20.4,144.1],[27.8,144]],hole(1.4,1.9,{kind:'round',deep:1})),...win(S,s1,big),...win(S,[[12.9,157],[1.7,161.2],[9.4,161.3],[18.5,161.4],[3,157],[3,151.5],[12,151.5]],hole(.8,.6,{kind:'round',frame:undefined})),...win(W,w1,big),...win(W,[[11.2,161.3],[14.9,161.3]],hole(.8,.6,{frame:undefined})),...win(E,[[3,158.5],[7,158.5],[11,158.5],[15,158.5],[3,154],[7,154],[11,154],[15,154]],big)])
    shutters(N,n3);shutters(W,w1);shutters(E,[[3,158.5],[15,158.5],[3,154],[15,154]])
    // Oriels and the arched frieze on the north side.
    k.using({ink:WHITE,kind:PLASTER},()=>{for(let i=0;i<5;i++)block(N,18.6+i*1.35,19.5+i*1.35,152.6,155.6,.55);block(N,18.4,25,155.2,155.7,.7);for(const u of [11.8,27.4,33]){block(N,u-1.5,u+1.5,149.4,152.1,.9);block(N,u-1.1,u+1.1,148.8,149.4,.5)}});loose(ROOF,SLATE,()=>block(N,.2,28,162.2,162.45,.6));loose('#3a4046',GLASS,()=>{for(const u of [11.8,27.4,33])block(N,u-.5,u+.5,150.2,151.4,.93)})
    loose(WHITE,PLASTER,()=>block(W,0,W.long,162,162.6,.5));
    // The saw roofs between hipped ends.
    const X0=-17,X1=13,n=7,e=(X1-X0)/n;k.using({ink:ROOF,kind:SLATE},()=>{for(let i=0;i<n;i++){const a=X0+i*e,b=a+e/2,c=a+e;for(const [A,B,za,zb] of [[a,b,-11.5,13.5],[b,c,-11.5,13.5]]){const y=v=>v===b?165.4:163.3;k.quad([A,y(A),zb],[B,y(B),zb],[B,y(B),za],[A,y(A),za],[[0,0],[e/1.4,0],[e/1.4,25],[0,25]]);k.quad([A,162.3,17.9],[B,162.3,17.9],[B,y(B),zb],[A,y(A),zb],[[0,0],[e/2,0],[e/2,5],[0,5]]);k.quad([B,162.3,-15.9],[A,162.3,-15.9],[A,y(A),za],[B,y(B),za],[[0,0],[e/2,0],[e/2,5],[0,5]])}}})
    paint(WHITE,PLASTER,()=>{k.tri([X0,162.3,-15.9],[X0,162.3,17.9],[X0,163.3,13.5],[[0,0],[33,0],[29,1]]);k.tri([X0,162.3,-15.9],[X0,163.3,13.5],[X0,163.3,-11.5],[[0,0],[29,1],[4,1]])})
    hip([[-21,-14.5],[-21,-3],[-16.5,-3],[-16.5,-14.5]],162.3,[-17.5,-11.5,164.3],[-17.5,-6,164.3],{over:.35});hip([[13,-7],[13,17.5],[16,17.5],[16,-7]],162.3,[13.3,-3,164.4],[13.3,14,164.4],{over:.35})
    for(const [x,z] of [[-10,-6],[-3,9],[5,-8],[9,4]])flue(x,z,163,168,1.1,0)
    // North-east wing with its stair tower.
    const ne=[[13,-21],[13,-7],[29.5,-7],[29.5,-21.5]],e2=face([29.5,-7],[29.5,-21.5]),n4=face([29.5,-21.5],[17,-21.1]),se=face([13,-7],[29.5,-7]),pairs=[[4.4,157.8],[8.4,157.8],[4.4,153.6],[8.4,153.6]];wall(ne,130,160.8,[...win(e2,pairs,big),...win(e2,[[12.4,157.8],[12.4,151.5]],glass),...win(n4,[[2,157.7],[8,158],[8,153.8]],big),...win(n4,[[3,151],[9,144.1]],small),...win(se,[[7,157.5],[11,157.5],[7,153.5],[11,153.5]],glass)]);shutters(e2,pairs);shutters(n4,[[2,157.7],[8,158],[8,153.8]])
    hip(ne,160.8,[18,-14,165.4],[25,-14,165.4],{over:.7});const st=[[13,-22.8],[13,-17],[17,-17],[17,-22.8]],sf=face([17,-22.8],[13,-22.8]);wall(st,126,166,[...win(sf,line([2],158.1).concat(line([2],153.8),line([2],149.6)),glass),...win(sf,[[2,143.7],[2,138.2]],small)],{top:[ROOF,SLATE]});loose(TRIM,PLAIN,()=>facesOf(ccw(st)).forEach(f=>block(f,-.15,f.long+.15,165.9,166.15,.18)))
    // Two towers on the south side.
    const ka=[[4.8,10.5],[4.8,18.2],[12.4,18.2],[12.4,10.5]],kb=[[14.8,9.4],[14.8,17.4],[22.2,17.4],[22.2,9.4]],fa=face(ka[1],ka[2]),fb=face(kb[1],kb[2]),fe=face(kb[2],kb[3]),fn=face(kb[3],kb[0])
    wall(ka,140,165.9,[...win(fa,[[4.4,164.8],[4.4,162]],small),...win(fa,[[2.6,159],[5.4,159]],hole(1.7,1.7,{frame:undefined,back:'wall',deep:.15})),...win(fa,[[4.4,153.6]],glass)]);hip(ka,165.9,[7.4,14.2,168.6],[9.8,14.2,168.6],{over:.4})
    wall(kb,140,166.3,[...win(fb,[[4.2,164.8],[4.2,161.8]],small),...win(fb,[[3,154.5]],glass),...[fe,fn].flatMap(f=>win(f,[[3.7,164.8],[3.7,162]],small)),...win(fe,[[3.7,158],[3.7,153.8]],big),...win(fn,[[3.7,158]],big)]);shutters(fe,[[3.7,153.8]]);hip(kb,166.3,[18.4,13.4,169.8],[18.6,13.4,169.8],{over:.45});point(18.5,169.7,13.4,1)
    k.using({ink:WHITE,kind:PLASTER},()=>k.cone(16.5,-.5,1.6,1.6,140,154.5,16));k.using({ink:COPPER,kind:SLATE},()=>{k.cone(16.5,-.5,2,1.7,154.4,155.4,16);k.cone(16.5,-.5,1.7,.3,155.4,157,16)});point(16.5,157,-.5,.8)
    // The wing that closes the small upper court.
    const c1=face([30,14.5],[29.5,-6.8]);wall([[24,-7],[24,14.5],[30,14.5],[29.5,-7]],134,150.8,win(c1,[[3,149],[7,149],[11,149],[15,149],[5,145.6],[13,145.6]],small));hip([[24,-7],[24,14.5],[30,14.5],[29.5,-7]],150.8,[27,-3,152.6],[27,11,152.6],{over:.35})
  })
  const roundRoof=(x,z,r,y)=>{for(let i=0;i<Math.round(r*2.6);i++){const b=i*360/Math.round(r*2.6),f=side(x,z,r,b,1.3);loose(WHITE,PLASTER,()=>block(f,0,1.3,y-.05,y+1.1,.02,-.5));loose('#8e6a5a',SLATE,()=>block(f,-.05,1.35,y+1.1,y+1.22,.1,-.56))}}
  const eyes=(x,z,r,list)=>{for(const [b,y,w=.6,h=.8] of list){const f=side(x,z,r,b,w);loose('#2b2d30',GLASS,()=>block(f,0,w,y-h/2,y+h/2,.04));loose(TRIM,PLAIN,()=>{block(f,-.12,w+.12,y-h/2-.12,y-h/2,.09);block(f,-.12,w+.12,y+h/2,y+h/2+.12,.09);block(f,-.12,0,y-h/2,y+h/2,.09);block(f,w,w+.12,y-h/2,y+h/2,.09)})}}
  k.using(story(['Round tower with the dome','Rundturm mit der Haube'],['Archbishop Burkhard von Weißpriach had round towers built on the ring wall. Four are named in 1465. This one carries a dome of copper.','Erzbischof Burkhard von Weißpriach ließ runde Türme an die Ringmauer bauen. Vier werden 1465 genannt. Dieser trägt eine Haube aus Kupfer.']),()=>{
    const x=-26,z=-15.6,r=5.4;built.push([[x,z],[x+1,z],8]);paint(WHITE,PLASTER,()=>{k.cone(x,z,r+.5,r,128,140,32);k.cone(x,z,r,r,140,164.4,32)});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.15,r+.15,161,161.3,32));k.using({ink:'#8a8479',kind:PAVING},()=>k.lid(ccw(arc(x,z,r,0,360,32)),163.6));roundRoof(x,z,r,164.3)
    eyes(x,z,r,[[62,158,.8,1.3],[62,154,.8,1.3],[48,152],[80,147.6],[30,147.4],[20,162.8,.4,.8],[70,162.8,.4,.8],[320,158],[290,152.4],[250,146.8],[270,159.6,.4,.8]])
    k.using({ink:WHITE,kind:PLASTER},()=>k.cone(x,z,2.3,2.3,163.6,165.6,8));k.using({ink:COPPER,kind:SLATE},()=>{for(const [a,b,c,d] of [[3.5,2.6,165.4,166],[2.6,2.05,166,166.9],[2.05,1.6,166.9,168],[1.6,.7,168,168.9],[1.35,.8,170.2,170.6],[.8,.2,170.6,171.6]])k.cone(x,z,a,b,c,d,8)});loose(COPPER,PLAIN,()=>k.cone(x,z,.65,.65,169,170.4,8));point(x,171.6,z,1.9)
  })
  k.using(story(['Large towers in the west','Große Türme im Westen'],['The angular towers of the ring wall were built from 1496 on under Leonhard von Keutschach.','Die eckigen Türme der Ringmauer entstanden ab 1496 unter Leonhard von Keutschach.']),()=>{
    const A=[[-61.9,8.3],[-62.3,18.2],[-54,18.8],[-54,8.5]],w=face(A[0],A[1]),s=face(A[1],A[2]),n=face(A[3],A[0]);keep(A,126,164,[...win(w,[[4.5,154.8],[5,150.2]],small),...win(w,[[2.8,157.9],[7.6,158.5]],hole(.5,1,{frame:undefined})),...win(s,[[2.5,157.9],[5.4,154.5],[3.1,152.4],[4.4,150.1],[6,144.3],[6.4,158.6]],tiny),...win(n,[[3,157],[5,151]],small)]);flag(-61.3,9,163,7);loose(DARK,PLAIN,()=>k.beam([-59,160.6,18.62],[-54.2,154.8,18.85],.16))
    const B=[[-44.2,42.8],[-42.4,51.2],[-34,52.3],[-36,43]],bw=face(B[0],B[1]),bs=face(B[1],B[2]);keep(B,126,159.3,[...win(bw,[[5,153.2],[4.9,150.3],[2.3,147.5],[6.1,147.3]],small),...win(bs,[[2.7,153.3],[2.6,150.2],[2.8,147.3],[6.1,147.5]],small)])
    const C=[[4.4,53.4],[3.3,62.4],[13.7,62.9],[13.3,53.6]],cw=face(C[0],C[1]),cs=face(C[1],C[2]);keep(C,124,158.7,[...win(cw,[[4.8,153.4],[5.5,150],[5.7,146.6],[5.4,142.3]],small),...win(cs,[[4.9,152.4],[3.2,149.3],[7.6,149.7],[2.6,155.8],[8.7,155.8]],tiny)])
    for(const [f,u,y] of [[cw,4.6,154.6],[cs,5,153.4]]){loose(ROOF,SLATE,()=>block(f,u-1.1,u+1.1,y,y+.2,.7));loose(WHITE,PLASTER,()=>{block(f,u-.9,u-.7,y-1.6,y,.55);block(f,u+.7,u+.9,y-1.6,y,.55)})}
    k.using({ink:WHITE,kind:PLASTER},()=>{block(cs,3.6,6.2,148.6,150.4,.8);block(cs,4.1,5.7,148,148.6,.4)})
  })
  k.using(story(['Ring wall','Ringmauer'],['A covered walk runs along the outer wall. Small openings served guns.','Ein gedeckter Gang läuft an der Außenmauer entlang. Kleine Öffnungen dienten Geschützen.']),()=>{
    const w=face([-54,18.8],[-44.2,42.8]),W=[[-54,18.8],[-44.2,42.8],[-36,43],[-47.5,9],[-54,8.5]],wi=face([-36.4,42],[-47.3,10]);wall(W,126,151.6,[...win(w,line([1.7,5.4,9.1,12.9,16.5,20.3,24.1],147.6),hole(.7,.8)),...win(w,line([7.1,12.1,17.8,23],150.4),hole(.7,.9)),...win(wi,line([4,9,14,19,24,29],148.2),glass),...win(wi,line([4,9,14,19,24,29],144.6),glass),...win(wi,line([6.5,21.5],138.2),hole(1.5,2.6,{back:'door'}))]);wall([[-54,18.8],[-44.2,42.8],[-43.3,42.4],[-53.1,18.4]],151,153.8);saw([[-53,18.6],[-43.4,42.2],[-47,9.6],[-36.2,42.4]],6,151.5,153.2,{gable:false})
    // North-west wall with a small tower.
    const n=face([-30.5,-12.8],[-55,5.6]);wall([[-30.5,-12.8],[-55,5.6],[-53.6,7.6],[-29.2,-10.8]],126,154.5,win(n,[[11,142.3],[26,142.4],[8,149.5],[22,149.5]],small));wall([[-29.2,-10.8],[-53.6,7.6],[-51.8,10],[-27.5,-8.6]],134,149.4,[],{top:[ROOF,SLATE]});raised(square(-43.5,-1.75,3.4,3.4,-36),150,156,158.7,win(face([-42.2,-3.8],[-44.9,-1.8]),[],tiny));loose(WHITE,PLASTER,()=>{block(n,15.6,19,149,155.8,.8);block(n,16.2,18.4,148.2,149,.4)});loose(TRIM,PLAIN,()=>block(n,15.8,16.8,141.7,142.9,.05));loose('#2b2d30',GLASS,()=>block(n,15.93,16.67,141.83,142.77,.07))
    // South wall with the covered walk.
    const o=[[-34,52.3],[-20,58.4],[4,56.8]],i=[[4,50.3],[-20,51.6],[-35.6,46]],f1=face(o[0],o[1]),f2=face(o[1],o[2]);wall([...o,...i],124,148.6,[...win(f1,line([1.6,4.6,8,10.8,13.6],146.7),tiny),...win(f1,[[3.3,147.9],[12.6,147.9]],tiny),...win(f2,line([1.6,4.2,6.6,9.1,11.6,14.2,17,20],146.8),tiny),...win(f2,[[6,147.9],[16,147.9],[12.7,143.4]],tiny)]);const r=[[-33.4,48,151.2],[-20,54.2,151.4],[4,52.8,151.2]],q=z=>on(z,148.6)
    cap([[q(o[0]),q(o[1]),r[1],r[0]],[q(o[1]),q(o[2]),r[2],r[1]],[q(i[0]),q(i[1]),r[1],r[2]],[q(i[1]),q(i[2]),r[0],r[1]]],148.5,{ink:ROOF,over:.5,skirt:{ink:WHITE,kind:PLASTER}});for(const f of [f1,f2])loose(WHITE,PLASTER,()=>{for(let u=1;u<f.long;u+=2.6)block(f,u-.2,u+.2,145.5,145.95,.35)});flue(-24,55,150,153.5,1,20)
  })
  k.using(story(['Buildings in the south','Bauten im Süden'],['A granary and a workhouse are named here for 1484. The long front has seven storeys on the side of the cliff.','Für 1484 werden hier Schüttkasten und Arbeitshaus genannt. Die lange Front hat zur Felswand hin viele Geschosse.']),()=>{
    const a=[13.7,62.9],b=[52,51],c=[13.4,51],d=[42,39.4],f=face(a,b),i=face(d,c),us=[4,9.6,15.7,21.9,27.1,32.4,39.2];wall([a,b,d,[30,46.6],c],122,150.2,[...[148.7,145.8,143.1,140.1].flatMap(y=>win(f,line(us,y),hole(.8,1.15,{back:'pane',bars:[2,2,'#5a4d40']}))),...win(f,[[6.4,135.8],[15.5,135.8],[21.6,135.8]],hole(.95,1.3)),...win(f,[[12.6,148.7],[18.6,148.7],[24.6,148.7],[12,145.8]],hole(.9,1,{back:'wall',deep:.12,frame:undefined})),...win(i,line([4,8,12,16,20,24,28],147),glass),...win(i,line([4,8,12,16,20,24,28],143),glass)]);saw([a,b,c,d],5,150.2,153.4)
    const A=[52,51],B=[83.5,31],C=[77.5,21],D=[42,39.4],g=face(A,B),h=face(C,D),e=face(B,C);wall([A,B,C,D],116,150.2,[...win(g,line([3.6,8.3,12.9,18.2,22.3,26,33.2],148.9),small),...win(g,line([4,7.8,11.4,17.9,21.3,26.2,29.7,33.1],145.3),tiny),...win(g,line([3.4,9,14.3,18.3,22.8,26.5,29.8,33],139),small),...win(g,[[6.7,135.4],[10.4,135.5]],hole(1.1,1.7)),...win(g,line([14.4,19.3,25,32.6],134.7),small),...win(g,[[7.1,131.3],[12.1,131.3],[32.7,132.4]],small),...win(h,line([4,9,14,19,24,29,34],147),glass),...win(h,line([4,9,14,19,24,29,34],142),glass),...win(e,[[3,147],[8,147]],small)]);hip([A,B,C,D],150.2,[52,42.6,155.8],[74,29,155.8],{over:.5});flue(61,38,154,158.5,1.2,-32);flue(69,33,154,158.5,1.2,-32)
    for(const u of [6,12,18.5,25,31]){const q=g.at(u,-3.2),s=g.at(u,-4.6);loose(ROOF,SLATE,()=>k.beam([q[0],152.85,q[1]],[s[0],153.2,s[1]],1.1,.14));loose('#33383c',GLASS,()=>block(g,u-.4,u+.4,152.2,152.8,-3.2,-3.4))}
    wall([[83,31.4],[88,27.5],[84,17],[77.5,21]],118,147.8,[],{top:[ROOF,SLATE]});built.push([[89.6,24],[90,24],8]);paint(WHITE,PLASTER,()=>k.cone(89.6,24,5.2,5,110,149.4,28));k.using({ink:ROOF,kind:SLATE},()=>k.cone(89.6,24,5.4,0,149.45,150.6,28));eyes(89.6,24,5.05,[[165,147,.8,1],[160,143.6,.8,.9],[155,138.6],[130,136],[185,133]])
  })
  k.using(story(['Eastern building','Ostbau'],['The building on the cliff closes the court in the east. Below it the way up passes the inner gates.','Der Bau auf der Felswand schließt den Hof im Osten. Darunter führt der Aufgang an den inneren Toren vorbei.']),()=>{
    const A=[94,20],B=[113.4,8.8],C=[126,1],D=[128.6,-4.4],E=[113,-17],F=[103,-32],G=[99.4,-29.5],H=[100,-20],I=[107.8,-8],J=[80,9],K=[83,17],ring=[A,B,C,D,E,F,G,H,I,J,K],s=face(A,C),n=face(D,E),m2=face(E,F),q=face(I,J),y=v=>on(v,145.4)
    const long=face([126,-4],[103,-32]),far=(list)=>list.map(([u,h])=>{const z=long.at(u);return Math.abs((z[0]-D[0])*(E[1]-D[1])-(z[1]-D[1])*(E[0]-D[0]))>=0&&u<17.5?[n,u,h]:[m2,u-17.6,h]}),on2=(list,spec)=>far(list).flatMap(([f,u,h])=>u>.7&&u<f.long-.7?win(f,[[u,h]],spec):[])
    wall(ring,110,145.4,[...[[4.1,143.7],[10.2,143.7],[18.3,143.3],[26.3,143.4],[34.8,143.2]].flatMap(v=>win(v[0]>21.9?face(B,C):face(A,B),[[v[0]>21.9?Math.min(v[0]-22,14):v[0],v[1]]],small)),...win(face(A,B),[[3.3,138.6],[9.8,138.7],[16.6,138.5]],hole(.6,1.5)),...win(face(A,B),[[1.7,135.4],[1.7,131.5],[13.1,129.9]],small),...win(face(A,B),[[13.1,133.9]],hole(.8,1.5)),...win(face(B,C),[[2.4,138.3]],hole(.6,1.8)),...win(face(B,C),[[13.4,137.8]],small),...win(face(B,C),[[5.3,133.6]],hole(.9,1.5)),...win(face(B,C),[[5.4,126.5],[13,130.1]],small),...on2([[4,143.4],[9.3,141.5],[12.5,143.2],[16,142],[21,143],[26,142.6],[31.2,141.4],[10,138.3],[12,138.3],[15.6,138.4],[26,138.5],[31.4,138.2],[7.6,134.7],[26,133.4],[29.1,133.3]],small),...win(q,line([4,9,14,19,24,29],143),small),...win(q,line([4,9,14,19,24,29],140.4),hole(1.4,2.4,{kind:'round',back:'door'}))])
    const R1=[90,12.4,150],R2=[108.5,1.8,150],R3=[120.5,-4.6,150],R4=[109.6,-13.6,148.3],R5=[102,-26.5,146.6];cap([[y(A),y(B),R2,R1],[y(B),y(C),R3,R2],[y(C),y(D),R3],[y(D),y(E),R4,R3],[y(E),y(F),R5,R4],[y(F),y(G),R5],[y(G),y(H),R4,R5],[y(H),y(I),R3,R4],[y(I),y(J),R1,R3],[y(J),y(K),R1],[y(K),y(A),R1]],145.3,{ink:ROOF,over:.6})
    raised(square(105.8,-22.8,3,3,-35),143,146.4,148.8,[],{over:.4});for(const u of [6,12,18]){const f=face(A,C),a=f.at(u,-3),b=f.at(u,-4.2);loose(ROOF,SLATE,()=>k.beam([a[0],147.7,a[1]],[b[0],148,b[1]],1.1,.14))}
    // Wooden gallery on the north-east front and the walls towards it.
k.using({ink:WHITE,kind:PLASTER},()=>{block(n,.9,9,130.9,132.7,1.1);for(let i=0;i<6;i++)block(n,1.1+i*1.5,1.45+i*1.5,130,130.9,.8)});loose(ROOF,SLATE,()=>{block(n,.5,9.4,132.7,133.1,1.6);block(n,.9,9,130.8,131,1.3)});loose('#2b2d30',GLASS,()=>{for(let i=0;i<5;i++)block(n,1.8+i*1.5,2+i*1.5,131.5,132.3,1.13);for(const u of [2.1,4.8,7.8])block(n,u-.4,u+.4,127.7,128.6,.1)});loose(TRIM,ASHLAR,()=>{for(const u of [2.1,4.8,7.8])block(n,u-.65,u+.65,127.4,128.9,.07)})
    loose('#a79c86',ASHLAR,()=>{for(const u of [6.4,9.6])block(m2,u-.1,u+2.7,130,136,.08)});loose('#2b2622',WOOD,()=>{for(const u of [6.4,9.6]){block(m2,u+.2,u+2.4,130,134.9,.13);block(m2,u+.55,u+2.05,134.9,135.5,.13)}})
    for(const [u,y] of [[6.6,139.5],[6.9,137.4],[11.9,140.6],[15.6,140.7]]){loose(TRIM,PLAIN,()=>block(m2,u-.55,u+.55,y-.65,y+.65,.05));loose('#2b2d30',GLASS,()=>block(m2,u-.38,u+.38,y-.48,y+.48,.07))}
  })
  k.using(story(['Church of Saint George','Georgskirche'],['Leonhard von Keutschach had the church built in 1501 and 1502 on the large court. Its green spire is seen from the town.','Leonhard von Keutschach ließ die Kirche 1501 und 1502 am großen Hof bauen. Ihre grüne Spitze ist von der Stadt aus zu sehen.']),()=>{
    const R=[[51,-24.6],[53.6,-13],[69,-15.5],[67.8,-27.4]],n=face(R[3],R[0]),s=face(R[1],R[2]);wall(R,126,151.6,[...win(n,line([.9,3.8,6.8,9.6,12.6],149),hole(.6,.9)),...win(n,[[4.6,144],[7.4,144],[10.2,144.1]],hole(.8,2.4,{kind:'pointed',back:'pane'})),...win(n,[[3,139.6]],gate(1.6,2.4)),...win(s,[[4,146.5],[8,146.5],[12,146.5]],hole(1.1,3.4,{kind:'pointed',back:'pane'})),...win(s,[[2,140.6]],hole(1.6,2.8,{kind:'pointed',back:'door'}))]);hip(R,151.6,[55,-18.8,156.1],[64.2,-20.6,156.1],{over:.6});point(55,156,-18.8,1.6)
    const [x,z]=[54.2,-18],t=square(x,z,2.4,2.4,-10);wall(t,150,160,facesOf(t).flatMap(f=>win(f,[[1.2,158.6]],hole(.6,1.2,{kind:'round'}))));k.using({ink:COPPER,kind:SLATE},()=>{k.cone(x,z,1.75,.95,159.9,161.2,8);k.cone(x,z,.95,0,161.2,166.7,8)});point(x,166.6,z,1.2)
    // Wall and wooden oriel west of the church.
    const w=face([44,-24],[30,-21.8]);wall([[44,-24],[30,-21.8],[30,-18.6],[44,-20]],126,150.4,[...win(w,[[2,149],[6,149],[10,149],[4,142.6],[9,140]],tiny)]);cap([[on([44,-24],150.4),on([30,-21.8],150.4),[30,-18.6,152],[44,-20,152]]],150.3,{ink:ROOF,over:.3});const T=[[44,-25.4],[44,-18.8],[50.6,-19.4],[51,-24.8]],o=face(T[3],T[0]);wall(T,126,152,win(o,[[3.4,142.4]],hole(.9,1.5,{kind:'round'})));hip(T,152,[47.4,-22.1,155.7],[47.5,-22.1,155.7],{over:.5})
    loose(BROWN,WOOD,()=>{block(o,1.6,5.8,147,151.6,1.4);for(let i=0;i<=6;i++)block(o,1.6+i*.68,1.72+i*.68,147,151.6,1.46);for(const u of [1.8,3.6,5.5])block(o,u-.12,u+.12,146.2,147,.9)});loose('#22262a',GLASS,()=>{block(o,2.5,3.5,149,150.9,1.48);block(o,3.9,4.9,149,150.9,1.48)});loose(ROOF,SLATE,()=>block(o,1.3,6.1,151.6,151.85,1.7))
  })
  k.using(story(['Armoury and round tower','Zeughaus und Rundturm'],['The range north of the court ends in one of the round towers of 1465. Its platform overlooks the town.','Der Trakt nördlich des Hofs endet in einem der Rundtürme von 1465. Seine Plattform überblickt die Stadt.']),()=>{
    const A=[69,-27.4],B=[69,-16.3],C=[84,-17.4],D=[94,-22.4],E=[94,-31.6],s=face(B,C),s2=face(C,D),n=face(E,A);wall([A,B,C,D,E],126,151,[...win(s,line([1.8,5.2,8.4,12],147.4),glass),...win(s,line([1.8,5.2,8.4,12],143.6),glass),...win(s,[[4,140.4],[11,140.4]],hole(1.6,2.6,{kind:'round',back:'door'})),...win(s2,line([2,5.4,9],148.2),glass),...win(s2,line([2,5.4,9],144),glass),...win(n,line([3,7,11,15,19,23],149),hole(.6,.8)),...win(n,[[6,144],[20,144]],small)]);saw([[69,-16.4],[84,-17.4],[69,-27.3],[84,-29.7]],4,151,152.7,{gable:'a'});saw([[84,-17.4],[94,-22.3],[84,-29.7],[94,-31.5]],2,151,152.7,{gable:'a'});loose(WHITE,PLASTER,()=>block(n,0,n.long,150.9,152.9,.02,-.7))
    const x=97.6,z=-33.6,r=4.9;built.push([[x,z],[x+1,z],8]);paint(WHITE,PLASTER,()=>{k.cone(x,z,r+.4,r,128,140,32);k.cone(x,z,r,r,140,157.2,32)});k.using({ink:'#8a8479',kind:PAVING},()=>k.cone(x,z,r-.4,r-.4,156.2,156.5,32));loose(DARK,PLAIN,()=>{for(let i=0;i<24;i++){const [a,b]=[i,i+1].map(j=>[x+Math.cos(j*.2618)*(r-.15),z+Math.sin(j*.2618)*(r-.15)]);k.beam([a[0],158.1,a[1]],[b[0],158.1,b[1]],.05);k.beam([a[0],157.1,a[1]],[a[0],158.1,a[1]],.05)}});eyes(x,z,r,[[45,152,1,1.1],[20,148.7,.8,1],[95,154.3,1,1.4],[85,150,.8,1],[180,153.5],[200,149.7]]);flag(x+1,z,157,8)
    // Bay with a small roof on the tower.
    const f=side(x,z,r,342,3.4);k.using({ink:WHITE,kind:PLASTER},()=>{block(f,.2,3.2,147.4,148.4,1.6);block(f,.7,2.7,146.3,147.4,1);block(f,1.2,2.2,145.3,146.3,.5)});loose(DARK,PLAIN,()=>{block(f,.2,3.2,149.4,149.5,1.6,1.5);for(let i=0;i<=6;i++)block(f,.2+i*.49,.26+i*.49,148.4,149.4,1.6,1.54)});loose(ROOF,SLATE,()=>{const a=f.at(1.7,.2),b=f.at(1.7,2.1);k.beam([a[0],152.3,a[1]],[b[0],151.2,b[1]],3.8,.2)})
    wall([[99,-31],[103,-32],[107.5,-24],[102,-21]],126,143.6,win(face([107.5,-24],[103,-32]),[[3,141.5],[6,141.5]],small),{top:[ROOF,SLATE]})
  })

  /* ---- Courts ---- */
  k.using(story(['Large court','Großer Hof'],['The large court has a cistern from the time of Archbishop Matthäus Lang. The house beside it stands alone.','Im großen Hof liegt eine Zisterne aus der Zeit des Erzbischofs Matthäus Lang. Das Haus daneben steht frei.']),()=>{
    const R=[[42.6,14],[43.4,28],[59.4,20.6],[56,9.8]],fs=facesOf(ccw(R)),lot=f=>win(f,[1,2,3,4].map(i=>[f.long*i/5,145.6]).concat([1,2,4].map(i=>[f.long*i/5,142])),glass);wall(R,132,148,fs.flatMap(lot),{ink:YELLOW});for(const f of fs)for(const u of [0,f.long])m.quoins(f,u,138,147.8,{ink:'#d2a24a',w:.8,h:.5,out:.04});hip(R,148,[47.5,20.4,152.4],[53.4,17,152.4],{over:.7});flue(50,18.6,151,154.4,1,-30)
    paint(TRIM,ASHLAR,()=>{k.cone(68,-1,2.6,2.6,139,139.3,12);k.cone(68,-1,2,2,139.3,140.4,12)});loose('#3c5a62',PLAIN,()=>k.cone(68,-1,1.6,1.6,140.4,140.45,12));loose('#5c5d5e',PLAIN,()=>{for(const s of [-1,1])k.beam([68+s*1.8,140.4,-1],[68+s*1.8,143,-1],.12);k.beam([66.2,143,-1],[69.8,143,-1],.12)})
    // Retaining walls and houses round the upper terrace.
    paint(STONE,RUBBLE,()=>{for(const [r,y] of [[[[-32.6,2.4],[-26.8,31],[-25.6,31],[-31.4,3.4]],149.4],[[[39.6,-2],[40.4,20],[39,20],[38.4,-2]],149]])k.solid(ccw(r),134,y)});built.push([[-20.4,36.4],[-20,36.4],8],[[33.6,24.6],[34,24.6],8]);paint(STONE,RUBBLE,()=>{k.cone(-20.4,36.4,6.6,6.1,134,150.2,24);k.cone(33.6,24.6,5.6,5.2,134,151,24)});k.using({ink:'#8b9a5c',kind:PLAIN},()=>k.cone(-20.4,36.4,5.4,5.4,149.4,149.6,24));k.using({ink:ROOF,kind:SLATE},()=>k.cone(33.6,24.6,5.7,0,150.9,154.2,24))
    const h1=[[-15.6,28],[-15.4,32],[5.6,31.4],[5.4,27]],f1=face(h1[1],h1[2]);wall(h1,133,149.6,[...win(f1,line([3,7,11,15,19],147.6),small),...win(f1,line([5,13],142),small)]);hip(h1,149.6,[-13.5,29.7,151.6],[3.5,29.3,151.6],{over:.35});const h2=[[5.8,20.4],[5.6,32],[16.4,31],[16.6,20]],f2=face(h2[1],h2[2]);wall(h2,133,151.4,[...win(f2,line([2.5,5.4,8.3],149.4),glass),...win(f2,line([3.4,7.4],145),small),...win(face(h2[3],h2[0]),line([3,7],149.4),glass)]);hip(h2,151.4,[11,25.6,157.2],[11.2,25.6,157.2],{over:.5});flue(8,28,153,157,1,0)
    const h3=[[16.6,16.4],[16.6,26],[31,25],[31,15.6]],f3=face(h3[1],h3[2]);wall(h3,133,150.8,[...win(f3,line([2.6,5.6,8.6,11.6],148.8),glass),...win(f3,line([4,9],144.6),small)]);hip(h3,150.8,[20,21,154.4],[28,20.4,154.4],{over:.4});flue(24,20.8,153.4,156.6,1,0)
  })

  /* ---- Bastions ---- */
  const battered=(ring,foot,y,out=2.4)=>{mark(ring,5);paint(STONE,RUBBLE,()=>k.solid(ccw(ring),foot,y,{out}))}
  k.using(story(['Kuenburg Bastion','Kuenburgbastei'],['The dark bastion on the side of the town was built in 1681 under Archbishop Max Gandolf von Kuenburg. It is also called Fire Bastion. His coat of arms is on the wall.','Die dunkle Bastei zur Stadt hin entstand 1681 unter Erzbischof Max Gandolf von Kuenburg. Sie heißt auch Feuerbastei. Sein Wappen ist an der Mauer.']),()=>{
    battered([[51,-24],[55.2,-37],[104.2,-46],[107,-40],[101,-31],[94,-31.4],[69,-27]],99,138.9,2.6);const f=face([104.2,-46],[55.2,-37]);loose('#a8a194',PLAIN,()=>block(f,-.2,f.long+.2,138.2,138.6,.25));turret(55.4,-36.9,139,143.2,10);turret(104,-45.8,139,142.6,10)
    loose('#cfc7b4',ASHLAR,()=>{block(f,31.6,35.2,121.5,125.6,1.9,.4);block(f,31.2,35.6,120.9,121.5,2.1,.4);for(let i=0;i<4;i++)block(f,31.6+i*.45,35.2-i*.45,125.6+i*.4,126+i*.4,1.8,.3)});loose('#efe9da',PLAIN,()=>{block(f,32.3,34.5,122.5,125.2,2.15);block(f,32.7,34.1,122,122.5,2.15);block(f,32.6,34.2,125.6,126.5,2.1)});loose('#8a3f38',PLAIN,()=>block(f,32.6,33.4,123,124.8,2.2));loose('#c9a24a',PLAIN,()=>block(f,33.5,34.2,123,124.8,2.2))
  })
  k.using(story(['Outer works in the west','Vorwerke im Westen'],['Archbishop Paris Lodron had strong outer works built in the west and north from 1631 on. The long building with the inn stands on them today.','Erzbischof Paris Lodron ließ ab 1631 starke Vorwerke im Westen und Norden bauen. Darauf steht heute der lange Bau mit dem Gasthaus.']),()=>{
    battered([[-89,1.5],[-72.5,28],[-66,26],[-54,19],[-54,8],[-31,-12],[-37.6,-28],[-53,-11]],96,134.4,3);const O=[[-81,34],[-53.5,62],[-46,58],[-54,19],[-72.5,27.6]],f=face(O[0],O[1]);battered(O,96,132.5,3);battered([[-54,61.5],[-52,71.5],[-36,71.5],[-30,60],[-46,56]],96,128.6,2);battered([[-37,60],[-36.4,69.4],[2.4,69.4],[4.4,57],[-20,58],[-34,53]],104,133.8,1.6)
    turret(-86.4,1.9,134.6,138.2,40);turret(-38.4,-26.6,134.6,138.8,20);turret(-51.2,71,129,132,30)
    for(const u of [9.3,16.8,24.2]){loose('#a79c86',PLAIN,()=>block(f,u-1.6,u+1.6,127.6,130,.62,-.5));loose('#30363b',GLASS,()=>block(f,u-1.3,u+1.3,127.9,129.7,.66,-.5));loose(BROWN,WOOD,()=>{for(let i=0;i<=4;i++)block(f,u-1.33+i*.65,u-1.27+i*.65,127.9,129.7,.7,.6);block(f,u-1.3,u+1.3,128.8,128.86,.7,.6)})}
    const R=[[-80.9,34],[-53.6,61.8],[-48,54.6],[-60,40],[-67,24],[-73,27.4]];wall(R,132.4,134.7,win(face(R[0],R[1]),[5.6,9.3,13,16.7,20.4,24,27.7,31.2,35.4].map(u=>[u,133.5]),hole(2,1.1,{back:'pane',deep:.2,bars:[5,2,'#5a4d40'],frame:[BROWN,.1]})),{ink:'#b9ae98'});hip(R,134.7,[-71,32,137.2],[-54.5,53,137.2],{over:.8})
    const T=square(-49.4,59.6,5.2,5.2,-44);wall(T,126,137,facesOf(T).flatMap(q=>win(q,[[2.6,135.4]],hole(2.6,1.2,{back:'pane',deep:.2,bars:[5,2,'#5a4d40'],frame:[BROWN,.1]}))),{ink:'#c4b89f'});hip(T,137,[-49.4,59.6,141],[-49.3,59.6,141],{over:.7});const V=[[-74.5,13],[-70,24],[-64.4,21],[-68,11]];wall(V,133,134.8,[],{ink:'#b9ae98'});hip(V,134.8,[-70.6,15.5,136.8],[-68,20,136.8],{over:.6})
    loose('#efe9da',PLAIN,()=>{for(const [x,z] of [[-46,-13],[-50,-6],[-57,-3],[-66,1],[-78,8],[-45,63],[-41,64]]){k.cone(x,z,1.7,0,136.3,137,8);k.cone(x,z,.05,.05,133.6,136.4,5)}})
  })
  k.using(story(['Gates in the east','Tore im Osten'],['The way up from the town passes several gates below the eastern building. The bastions towards Nonnberg were begun in 1526.','Der Aufgang von der Stadt führt unter dem Ostbau durch mehrere Tore. Die Basteien zum Nonnberg hin wurden 1526 begonnen.']),()=>{
    // Upper range: a house, the inner gate and a long wing up to the small tower.
    const P=[[122.5,-11.5],[122.3,-26],[118.5,-36],[114.6,-46],[113,-56]],[f1,f2,f3,f4]=P.slice(1).map((q,i)=>face(P[i],q)),i1=[118.3,-13.5],i2=[118.3,-26],arched=o=>hole(2,3.6,{kind:'round',deep:1.2,frame:['#a79c86',.2],...o})
    paint(STONE,RUBBLE,()=>k.solid(ccw([[112.6,-17.4],i1,i2,[111.5,-29],[103.5,-31]]),110,130,{top:['#b8ae98',PAVING]}))
    wall([P[0],P[1],i2,i1],108,132.8,win(f1,[[8.4,131.6],[4.6,126.7]],small));hip([P[0],P[1],i2,i1],132.8,[120.4,-14.5,135.4],[120.3,-24.5,135.4],{over:.4});flue(120.4,-20,134,136.6,.9)
    const H=[P[1],P[2],[111,-34.5],[111.5,-28],i2];wall(H,108,132.3,[...win(f2,[[1.5,126.6]],arched()),...win(f2,[[3.8,126.6]],arched({back:'door',deep:.4})),...win(f2,[[5.6,131.3],[8,131.3]],small)]);hip(H,132.3,[119.6,-28,134.6],[114.4,-33,134.6],{over:.4})
    const A=[P[2],P[3],P[4],[108.6,-56],[106.6,-44],[108.6,-35]],y=v=>on(v,129.9),r1=[113.6,-37.4,133.2],r2=[110.6,-46,133.2],r3=[110.8,-55,133.2];wall(A,102,129.9,[...win(f3,line([2.8,6,8.1],128.2),small),...win(f4,line([1.4,4.2],128.2),small),...win(f4,[[7.2,126.6],[7.9,126.4]],tiny)])
    cap([[y(A[0]),y(A[1]),r2,r1],[y(A[1]),y(A[2]),r3,r2],[y(A[2]),y(A[3]),r3],[y(A[3]),y(A[4]),r2,r3],[y(A[4]),y(A[5]),r1,r2],[y(A[5]),y(A[0]),r1]],129.8,{ink:ROOF,over:.5});flue(113.6,-39.5,131.5,134,.9)
    const T=square(109.8,-58.4,6.4,6.4,-8);wall(T,96,132.7,facesOf(T).flatMap(f=>win(f,[[3.2,131.6],[3.2,129.4],[3.2,127]],small)));hip(T,132.7,[109.8,-58.4,136.9],[109.9,-58.4,136.9],{over:.5});point(109.8,136.9,-58.4,.8);flue(107.4,-55.6,132,135.6,.8)
    // Round tower in the north-east.
    built.push([[118,-69],[119,-69],11]);paint(WHITE,PLASTER,()=>{k.cone(118,-69,8.8,8.2,90,112,32);k.cone(118,-69,8.2,8.2,112,125.2,32)});k.using({ink:ROOF,kind:SLATE},()=>{k.cone(118,-69,9,3.4,125,127.2,12);k.cone(118,-69,3.4,0,127.2,128,12)});eyes(118,-69,8.25,[[62,123.8,.9,1.2],[20,123.8,.9,1.2],[100,123.8,.9,1.2],[-20,123.8,.9,1.2]])
    for(const [b,h] of [[52,115.6],[84,109.6]]){const f=side(118,-69,8.25,b,1.6);loose('#a79c86',ASHLAR,()=>block(f,0,1.6,h-.8,h+.8,.14));loose('#2b2d30',GLASS,()=>block(f,.4,1.2,h-.4,h+.4,.2))}
    // Wall with arched openings, a covered walk behind it and a small bay.
    const a=[135.8,-32],b=[126.4,-60.8],w=face(a,b),c=w.at(w.long,-2.6),d=w.at(0,-2.6),bay=[w.at(12.8,.35),w.at(17.4,.35),w.at(17.4,-2.4),w.at(12.8,-2.4)]
    wall([a,b,c,d],98,125.5,[...win(w,[1.6,4.4,7,9.6,12.1,18.4,20.6,23,25.4,28].map(u=>[u,123.6]),hole(1.4,1.45,{kind:'round',deep:1,frame:undefined}))]);cap([[on(a,125.5),on(b,125.5),on(c,127.4),on(d,127.4)]],125.4,{ink:ROOF,over:.35});wall([w.at(0,-2.3),w.at(w.long,-2.3),c,d],124,127.35)
    wall(bay,121.8,127,win(face(bay[0],bay[1]),[[2.3,123.6]],hole(1.1,.5,{frame:undefined})));hip(bay,127,[...w.at(14.4,-1),128.7],[...w.at(15.8,-1),128.7],{over:.35});loose(WHITE,PLASTER,()=>{for(let u=.6;u<w.long;u+=2.75)block(w,u-.2,u+.2,121.6,122.1,.45)})
    // The outer gate: three covered walks round a small yard.
    const O=[[130,-6.2],[147.8,-8.2],[141.6,-32],[133.4,-31.6]],I=[[130.6,-9.8],[143,-11.6],[138.4,-27.8],[133.4,-27.6]],g=face(O[1],O[2]),s0=face(O[0],O[1]),n0=face(O[2],O[3]),eave=124.4,mid=O.map((q,i)=>[(q[0]+I[i][0])/2,(q[1]+I[i][1])/2,127.4]),q=v=>on(v,eave)
    for(const i of [0,1,2]){const f=[s0,g,n0][i];wall([O[i],O[i+1],I[i+1],I[i]],i?100:92,eave,i===1?[...win(f,line([1.6,4.6,8.2,12,16,18.9,22.4],122.9),hole(1.3,.95,{frame:undefined})),...win(f,[[16.4,113.8]],arched({h:4.6})),...win(f,[[18.9,113.8]],arched({h:4.6,back:'door',deep:.4}))]:win(f,line(i?[1.6,4.4,7]:[2,5,8,11,14,17],122.9),hole(1.2,.9,{frame:undefined})));cap([[q(O[i]),q(O[i+1]),mid[i+1],mid[i]],[q(I[i+1]),q(I[i]),mid[i],mid[i+1]]],eave-.1,{ink:ROOF,over:.45});loose(WHITE,PLASTER,()=>{for(let u=1;u<f.long;u+=2.2)block(f,u-.2,u+.2,121.1,121.6,.5)})}
    paint(WHITE,PLASTER,()=>{k.tri([O[3][0],eave,O[3][1]],[I[3][0],eave,I[3][1]],[mid[3][0],127.3,mid[3][1]],[[0,0],[4,0],[2,3]]);k.tri([I[0][0],eave,I[0][1]],[O[0][0],eave,O[0][1]],[mid[0][0],127.3,mid[0][1]],[[0,0],[4,0],[2,3]])});wall([[130.6,-9.8],[131.4,-9.8],[134.2,-27.6],[133.4,-27.6]],110,125.4)
    battered([[136,-33],[126.6,-62],[131,-64],[141,-41],[142.2,-33]],84,114,1);battered([[141.8,-32.4],[147.8,-7.6],[152,-8],[152.5,-30],[146,-38]],84,111.4,1);climb([[128,-5,121],[127,0,122]],{thick:1.2,deep:4,merlons:false})
  })
  k.using(story(['Lower ward in the north','Unterer Zwinger im Norden'],['A terrace with its own wall lies at the foot of the Kuenburg Bastion. A small guard house closes it.','Am Fuß der Kuenburgbastei liegt eine Terrasse mit eigener Mauer. Ein kleines Wachhaus schließt sie ab.']),()=>{
    const H=[[44.4,-52],[44.4,-40],[53.6,-39.4],[53.8,-51.6]],n=face(H[3],H[0]),e=face(H[2],H[3]);wall(H,92,112.6,[...win(n,line([2,5,8],110.6),small),...win(n,line([3.4,7],106.6),small),...win(e,line([2,6,10],110.6),small),...win(e,[[9,106.6]],small)]);hip(H,112.6,[49,-47.6,117.4],[49,-43.6,117.4],{over:.6});flue(50.6,-49,114,117.6,.9,0)
    climb([[107,-72.5,110],[80,-63,109.4],[54,-54,108.4]],{thick:1.4,deep:8,merlons:false});climb([[44.4,-52.6,98.6],[20,-58,95],[0,-62,92],[-34,-67.5,88]],{thick:1.2,deep:5,merlons:false})
  })

  // Trees in the courts and the wooded rock.
  for(const [x,z,h] of [[55,-3,7],[73.5,4,5],[92.5,-6,8],[34,3,6],[-68,3,7],[-75,4,7],[-20,36,6],[-45,56,8]])p.tree(x,z,{kind:'round',h,ink:'#4d6a36'})
  for(let i=0;i<3600;i++){
    const a=roll()*6.2832,d=60+Math.sqrt(roll())*165,x=20+Math.cos(a)*d*1.1,z=-5+Math.sin(a)*d*.8,slope=Math.hypot(ground(x+2,z)-ground(x-2,z),ground(x,z+2)-ground(x,z-2))/4
    if(clear(x,z)||slope<.25||slope>2.6||ground(x,z)<44)continue
    const low=slope>1.3||z<0&&z>-60&&x>-40&&x<100,h=low?2+roll()*3:5+roll()*8;p.tree(x,z,{kind:low?'bush':'crown',h,ink:['#4c6632','#5a733c','#66793f','#435a2c','#6f7a3c'][Math.floor(roll()*5)]})
  }
  for(let i=0;i<1500;i++){
    const x=-60+roll()*215,z=-95+roll()*185,slope=Math.hypot(ground(x+1.5,z)-ground(x-1.5,z),ground(x,z+1.5)-ground(x,z-1.5))/3;if(clear(x,z)||slope<.3||slope>3.2||ground(x,z)<70)continue
    p.tree(x,z,{kind:'bush',h:1.6+roll()*(slope>1.6?1.6:3),ink:['#4c6632','#5a733c','#66793f','#435a2c'][Math.floor(roll()*4)]})
  }
  for(let i=0;i<2300;i++){
    const x=-58+roll()*165,z=-88+roll()*78,e=ground(x+1.5,z)-ground(x-1.5,z),f=ground(x,z+1.5)-ground(x,z-1.5);if(clear(x,z)||Math.hypot(e,f)>13||ground(x,z)<62)continue
    p.tree(x,z,{kind:'bush',h:2.6+roll()*2.6,ink:['#4c6632','#567039','#5f783c','#435a2c'][Math.floor(roll()*4)]})
  }
  for(const [x,z,h] of [[138.5,-38,7],[136,-44,8],[133,-51,7],[131,-57,6],[139,-45,6]])p.tree(x,z,{kind:'crown',h,ink:'#567039'})
  for(let i=0;i<34;i++){const [r,y]=i%3?[COURT,139]:i%2?[LANE,136.6]:[KUEN,138],q=r[Math.floor(roll()*r.length)],c=r.reduce((s,v)=>[s[0]+v[0]/r.length,s[1]+v[1]/r.length],[0,0]),t=.15+roll()*.6,x=q[0]+(c[0]-q[0])*t,z=q[1]+(c[1]-q[1])*t;if(within(r,x,z)&&edge(r,x,z)>1.5)p.person(x,z,y+.04,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][i%4],turn:roll()*360})}
}

export const castle=surveyed({
  id:'hohensalzburg',office:'at',survey:20,name:['Hohensalzburg Fortress','Festung Hohensalzburg'],place:['Salzburg, Austria','Salzburg, Österreich'],spot:[13.0473,47.7951],zero:400,seed:17,reach:190,farthest:1400,
  field:[20,0,330,330],shade:[20,0,170],soil:{uGrass:'#5f7f3c',uDry:'#7c8c4c',uSoil:'#8a7d66',uRock:'#96928a',uTree:'#3b5730'},sun:[62,42],air:['#6f9fd2','#dce6ec'],
  stages:[[1681,['Finished fortress, 1681','Fertige Festung, 1681'],['The archbishops of Salzburg enlarged the fortress for six centuries. The model shows it as it stands today, without the funicular, the platforms and other modern additions.','Die Erzbischöfe von Salzburg bauten die Festung sechs Jahrhunderte lang aus. Das Modell zeigt sie, wie sie heute steht, ohne die Standseilbahn, die Plattformen und andere neue Zutaten.']]],
  home:[[22,132,-10],38,12,250],mini:{view:[[20,130,0],35,20,390],foot:60},
  sights:[
    [['From the town','Von der Stadt'],[20,134,-20],345,3,215],[['From the Kapuzinerberg','Vom Kapuzinerberg'],[30,134,-20],43,6,240],[['From the south','Von Süden'],[20,135,30],172,12,235],[['Western towers','Westliche Türme'],[-45,142,25],235,6,130],
    [['Gates in the east','Tore im Osten'],[115,122,-40],70,10,125],[['Large court','Großer Hof'],[70,141,-4],150,40,85],[['High Castle from the north','Hoher Stock von Norden'],[4,148,-14],15,6,85],[['From above','Von oben'],[22,130,5],180,64,300]],
  story:[
    ['Archbishop Gebhard began the castle in 1077, in the quarrel between Pope Gregory VII and King Henry IV. His successors replaced the first building with a residence and a ring wall of stone. Burkhard von Weißpriach added round towers in the 15th century.','Erzbischof Gebhard begann die Burg 1077, im Streit zwischen Papst Gregor VII. und König Heinrich IV. Seine Nachfolger ersetzten den ersten Bau durch einen Wohnbau und eine Ringmauer aus Stein. Burkhard von Weißpriach fügte im 15. Jahrhundert runde Türme hinzu.'],
    ['Leonhard von Keutschach gave the fortress most of its present shape between 1495 and 1519. He raised the residence and built the angular towers and the church. A goods lift on rails, the Reißzug, is named in 1504. Strong bastions followed in the 17th century.','Leonhard von Keutschach gab der Festung zwischen 1495 und 1519 weitgehend ihre heutige Gestalt. Er erhöhte den Wohnbau und baute die eckigen Türme und die Kirche. Ein Lastenaufzug auf Schienen, der Reißzug, wird 1504 genannt. Im 17. Jahrhundert folgten starke Basteien.']
  ],
  themes:[['A',['Austria','Österreich']]],
  about:['The ground, walls and roofs follow the official Austrian laser survey of one metre. Towers and windows were measured in ten photographs from all sides, most of them to within about half a metre. The sides towards the courts, the houses in the inner lane and the lower gates are simplified, and many trees are placed freely. The model does not show the rooms.','Gelände, Mauern und Dächer folgen der amtlichen österreichischen Laservermessung von einem Meter. Türme und Fenster wurden in zehn Fotos von allen Seiten gemessen, meist auf etwa einen halben Meter genau. Die Hofseiten, die Häuser in der inneren Gasse und die unteren Tore sind vereinfacht, viele Bäume frei gesetzt. Die Räume zeigt das Modell nicht.'],
  sources:[['Austria-Forum: Hohensalzburg (in German)','https://austria-forum.org/af/AEIOU/Hohensalzburg'],['Burgen und Schlösser Salzburg: history of the fortress','https://salzburg-burgen.at/en/hohensalzburg-castle/plan-visit/history']],
  look:{wall:['#ddd4c0',PLASTER],roof:['#6a625a']},woods:[900,.1],clear,land,more
})
