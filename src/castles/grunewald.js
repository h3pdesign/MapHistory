import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {side} from './facade.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,TILES,WOOD,within} from './kit.js'

// Drawn by hand after photographs; outlines and ridges after the official models of Berlin. The lodge has axes of its own: u along
// the court front to the north-east, v towards the court, the lake lies at negative v. Heights are metres over 32: the court lies at 4.
const WALL='#f1eee6',GREY='#dedcd6',LINE='#d9d6cd',STONE='#c9b68c',TILE='#a85c46',COPPER='#8dbba4',TIMBER='#3b2d27',DOOR='#8a90a2',WHITE='#ebe8df'
const BAR='#eceae2',C=.7743,S=.6328,L=(u,v)=>[3.65+u*C+v*S,-11.45-u*S+v*C],own=(x,z)=>[(x-3.65)*C-(z+11.45)*S,(x-3.65)*S+(z+11.45)*C],box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
const E=18.15,JOINT=8.6
/** A face of a house: looking n (lake), s (court), e or w, from a to b along the front or the depth, at c on the other axis. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
/** All houses drawn here, u0 to u1 and v0 to v1. */
const HOUSES=[[-14.2,13.8,-16,-7],[-11.5,11.5,-7.5,5],[-32.5,-23.2,-7.9,32],[-29.2,33.5,31.5,43.4],[29,33.6,15,34],[29,43.2,8.4,15.2],[21.8,31.8,-13.1,8.5]]

function more(k,ground,p,data){
  const free=(u,v)=>!HOUSES.some(([a,b,c,d])=>u>a-1.5&&u<b+1.5&&v>c-1.5&&v<d+1.5)&&!(u>-23&&u<29&&v>-13&&v<31)&&!(Math.abs(u)<24&&v>-48&&v<-12)
  data.around.trees=data.around.trees.filter(([x,z])=>free(...own(x,z)))
  pave(data,box(-24,29,-15.5,32))
  // The far shore is wooded, but the survey flew before the leaves came out.
  let seed=7;const roll=()=>(seed=seed*16807%2147483647)/2147483647,wet=data.around.areas.filter(a=>a[0]===1).map(a=>a[1][0]);for(let i=0;i<1500&&seed;i++){const x=-240+roll()*480,z=-240+roll()*480,[u,v]=own(x,z);if((v<-62||Math.abs(u)>75&&v<-20)&&!wet.some(r=>[0,1,2,3].some(q=>within(r,x+Math.cos(q*1.571)*4,z+Math.sin(q*1.571)*4)))&&!data.around.trees.some(([a,b])=>Math.hypot(a-x,b-z)<8.5))data.around.trees.push([x,z,13+roll()*8])}
  const m=carpenter(k,{stone:STONE,trim:STONE,roof:TILE,dark:'#3b3a38'}),{loose,block,arch,cupola,truss}=m
  const {u,item,wall,roof,some,eaves,band,gothic,brow}=scrollwork(k,m,ground,{wall:WALL,trim:STONE,tile:TILE,slate:'#8f9493',pale:[GREY,STONE]})
  const plain=(f,ring,ops=[],ink=WALL)=>u({ink,kind:PLASTER},()=>front(k,f,ring,ops))
  const win=(f,c,y,h,w=1.18,o)=>some(f,[[c,y,w,h]],{bars:[4,h>2?6:4,BAR],ink:GREY,...o})
  /** A ground-floor window behind its lattice of iron bars. */
  const lattice=(f,c,y,h=2.45,w=1.25)=>{loose('#aeb4b4',IRON,()=>{for(let t=-w+.12;t<h;t+=.42)for(const s of [1,-1]){const a=Math.max(0,-t),b=Math.min(w,h-t);if(b-a>.1)k.beam(spot(f,c+s*(a-w/2),-.1,y+t+a),spot(f,c+s*(b-w/2),-.1,y+t+b),.035,.02)}});return some(f,[[c,y,w,h]],{bars:[2,4,BAR],ink:GREY,frame:0,deep:.28})}
  /** Joints of the ground floor between its openings [middle, width]. */
  const grooves=(f,y0,gaps=[])=>{const list=[];let a=.02;for(const [c,w] of [...gaps.slice().sort((q,r)=>q[0]-r[0]),[f.long+5,9.96]]){const b=Math.min(f.long-.02,c-w/2-.06);if(b-a>.12)list.push([a,b]);a=c+w/2+.06}loose('#cfccc4',PLAIN,()=>{for(let y=y0;y<JOINT;y+=.42)for(const [a,b] of list)block(f,a,b,y,y+.035,.008);block(f,0,f.long,JOINT-.05,JOINT+.04,.03);for(const [c,w] of gaps)if(w>1)for(const s of [-1,0,1])k.beam(spot(f,c+s*w*.32,.012,7.75),spot(f,c+s*w*.5,.012,8.5),.03,.02)})}
  const foot=f=>loose('#e6e2d8',PLAIN,()=>block(f,-.06,f.long+.06,2.6,5,.07))
  const crown=(f,a=0,b=f.long)=>loose(WHITE,PLAIN,()=>{block(f,a-.04,b+.04,17.15,17.3,.07);block(f,a-.1,b+.1,17.62,17.8,.16);block(f,a-.24,b+.24,17.8,17.98,.32);block(f,a-.34,b+.34,17.98,E,.44)})
  const pipe=(f,c,y0,y1)=>loose('#dfe1e0',PLAIN,()=>{const [x,z]=f.at(c,.14);k.cone(x,z,.075,.075,y0,y1,6)})
  const stack=(a,b,y0,y1,s=.6,t=.45)=>{u({ink:WALL,kind:PLASTER,loose:'roof'},()=>k.solid(box(a-s,a+s,b-t,b+t).reverse(),y0,y1));loose('#bdb9ae',PLAIN,()=>k.solid(box(a-s*1.08,a+s*1.08,b-t*1.1,b+t*1.1).reverse(),y1,y1+.1))}
  const ledge=(a,b)=>loose('#8d4d3b',TILES,()=>k.beam(a,b,.3,.16))
  /** A wide eyebrow dormer with a white front: its sill at y, the slope rises from the eaves e to t over run metres. */
  const eye=(f,c,y,[e,t,run],w,h,ink='#e9e7e2',shut=false)=>{
    const s=(t-e)/run,o=v=>.35-(v-e)/s,n=14,H=q=>h*(q=>q>=1?0:Math.cos(q*Math.PI/2)**1.25)(Math.abs(q)),half=w*.72,o0=o(y)+.04,P=(q,h,d=0)=>spot(f,c+q*w,o0+d,y+h)
    loose(ink,PLASTER,()=>k.polygon([P(-1,0),P(1,0),...Array.from({length:n-1},(_,i)=>1-2*(i+1)/n).map(q=>P(q,H(q)))]))
    u({ink:TILE,kind:TILES,loose:'roof'},()=>{for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n,q=(a,back)=>{const v=y+H(a)+.07;return back?spot(f,c+a*w*1.12,o(v+H(a)*.9)-.1,v+H(a)*.9):spot(f,c+a*w*1.12,o0+.16,v)};k.quad(q(a),q(b),q(b,1),q(a,1))}})
    const g=f.part(0,f.long,o0),lights=shut?[-.42,.42]:[-.5,0,.5];loose('#3c4850',GLASS,()=>{for(const q of lights){const r=shut?.1:.2,b=H(Math.abs(q)+r)-.16,d=H(Math.max(0,Math.abs(q)-r))-.16;k.polygon((q<0?[[q-r,.14],[q+r,.14],[q+r,d],[q-r,b]]:q>0?[[q-r,.14],[q+r,.14],[q+r,b],[q-r,d]]:[[-r,.14],[r,.14],[r,b],[-r,b]]).map(([a,v])=>P(a,v,.015)))}})
    loose('#f3f1ea',PLAIN,()=>{for(const q of lights)for(const t of shut?[0]:[-.1,0,.1])block(g,c+(q+t)*w-.025,c+(q+t)*w+.025,.14+y,y+H(Math.abs(q)+.08)-.16,.04);block(g,c-half,c+half,y+h*.38,y+h*.38+.05,.04);block(g,c-w*.98,c+w*.98,y-.05,y+.05,.12)});if(shut)loose(DOOR,WOOD,()=>block(g,c-w*.26,c+w*.26,y+.08,y+h*.8,.05))}
  /** A stag's head with antlers on a wall. */
  const antlers=(f,c,y,s=1)=>loose('#b7a98c',PLAIN,()=>{const q=(a,b,o=.15)=>spot(f,c+a*s,o,y+b*s);k.beam(q(0,-.18,.1),q(0,.12,.3),.16,.16);for(const e of [-1,1]){const l=[[.05,.1],[.35,.2],[.55,.5],[.5,.85]].map(([a,b])=>[a*e,b]);for(let i=1;i<4;i++)k.beam(q(...l[i-1],.3),q(...l[i],.35),.06,.06);k.beam(q(.35*e,.2,.3),q(.25*e,.55,.4),.045,.045);k.beam(q(.55*e,.5,.35),q(.8*e,.75,.4),.045,.045)}})
  /** A gate of boards laid slantwise, under a round arch or straight. */
  const door=(f,c,y,w,h,kind='rect',ink=DOOR)=>{const e=kind==='rect'?h:h-w/2,q=(a,v,o=-.2)=>spot(f,c+a,o,y+v);loose(ink,PLAIN,()=>k.polygon([q(-w/2,0),q(w/2,0),...kind==='rect'?[q(w/2,h),q(-w/2,h)]:Array.from({length:11},(_,i)=>q(Math.cos(i*Math.PI/10)*w/2,e+Math.sin(i*Math.PI/10)*w/2))]));loose('#5d6170',PLAIN,()=>{const n=Math.round(e/.4);for(const s of [-1,1])for(let i=0;i<n;i++)k.beam(q(s*.08,(i+.75)*e/n,-.19),q(s*(w/2-.05),(i+.25)*e/n,-.19),.035,.03);block(f,c-.02,c+.02,y,y+e,-.17,-.22)});return [[f.at(c),y,kind,w,h,.3,'door']]}
  const lamp=(f,c,y)=>{const [x,z]=f.at(c,.55);loose('#2c3033',IRON,()=>{k.beam(spot(f,c,0,y),[x,y,z],.05,.05);k.cone(x,z,.1,.2,y+.05,y+.5,6);k.cone(x,z,.24,.04,y+.5,y+.75,6)})}

  item(['Hunting lodge','Jagdschloss'],['The “house in the green wood” of Elector Joachim II is the oldest palace still standing in Berlin. The two bay windows look out over the lake.','Das „Haus zum grünen Wald“ des Kurfürsten Joachim II. ist das älteste erhaltene Schloss Berlins. Die beiden Erker blicken auf den See.'],lodge)
  item(['Porch and stair tower','Portalbau und Treppenturm'],['The relief over the door shows two stags locking antlers, the lines below it the year 1542. The winding stair stands in the tower behind.','Das Relief über der Tür zeigt zwei Hirsche im Kampf, die Zeilen darunter das Jahr 1542. Im Turm dahinter liegt die Wendeltreppe.'],porch)
  item(['Hunting magazine','Jagdzeugmagazin'],['Frederick the Great, who cared little for hunting, had the gear of the court hunt brought together here around 1770. It holds a collection on hunting today.','Friedrich der Große, der wenig von der Jagd hielt, ließ hier um 1770 das Gerät der Hofjagd zusammentragen. Heute zeigt es eine Sammlung zur Jagd.'],magazine)
  item(['Gatehouse','Torhaus'],['The way from the forest leads through this gate into the court.','Der Weg aus dem Wald führt durch dieses Tor in den Hof.'],gate)
  item(['Farm buildings','Wirtschaftsgebäude'],['Stables, kitchens and rooms for the huntsmen close the court on both sides.','Ställe, Küchen und Räume für die Jäger schließen den Hof auf beiden Seiten.'],farm)
  item(['Lakeside','Seeseite'],['The lodge once stood in water. The moat was filled in, and steps lead down to the Grunewald lake.','Einst stand das Schloss im Wasser. Der Graben wurde zugeschüttet, eine Treppe führt zum Grunewaldsee hinab.'],lake)
  plants()

  function lodge(){
    // Lake side between the towers: two of the windows on the ground floor are blind.
    const M=W('n',-6.4,6,-7.4),us=[4.62,1.33,-1.72,-4.98];wall(M,E,us.flatMap((q,i)=>[...win(M,M.of(q),14.55,1.75),...win(M,M.of(q),9.75,2.45),...i>1?lattice(M,M.of(q),4.95,2.45):[]]))
    loose('#e4e0d7',PLASTER,()=>{for(const q of us.slice(0,2))block(M,M.of(q)-.66,M.of(q)+.66,5,7.45,.03)});foot(M);crown(M);grooves(M,5.3,us.map(q=>[M.of(q),1.3]))
    for(const s of [1,-1]){
      const [a,b]=s>0?[6,13.7]:[-14.1,-6.4],D=W('n',a,b,-14.7),c=s>0?9.75:-10.2,oriel=D.of(c+.04*s)
      // Front of a tower with its bay window on two corbels.
      wall(D,E,[...win(D,D.of(c+1.52),14.55,1.75),...win(D,D.of(c-1.52),14.55,1.75),...lattice(D,D.of(c-.1),5.2)]);foot(D);crown(D);grooves(D,5.3,[[D.of(c-.1),1.3]]);for(const q of [.3,D.long-.3])pipe(D,q,4,17.7)
      loose(STONE,PLAIN,()=>{arch(D,oriel,14.62,15.35,.36,.2,.08,8);block(D,oriel-.6,oriel+.6,14.48,14.62,.14)});loose('#e4e0d7',PLASTER,()=>block(D,oriel-.36,oriel+.36,14.62,15.5,.02))
      const w=1.62,o=1.2,B=D.part(oriel-w,oriel+w,o),X=F(D.at(oriel-w,0),D.at(oriel-w,o)),Y=F(D.at(oriel+w,o),D.at(oriel+w,0))
      u({ink:WALL,kind:PLASTER},()=>{front(k,B,[[0,9.15],[w*2,9.15],[w*2,13.5],[0,13.5]],[...some(B,[[w-.62,10.35,.92,2],[w+.62,10.35,.92,2]],{bars:[3,4,BAR],ink:STONE,frame:.17})]);for(const q of [X,Y])front(k,q,[[0,9.15],[o,9.15],[o,13.5+(q===Y?.0:0)],[0,13.5]],some(q,[[o/2,10.5,.42,1.7]],{bars:[2,4,BAR],ink:STONE,frame:.16}))
        k.polygon([spot(D,oriel-w,0,13.5),spot(D,oriel-w,o,13.5),spot(D,oriel-w,0,14.35)]);k.polygon([spot(D,oriel+w,o,13.5),spot(D,oriel+w,0,13.5),spot(D,oriel+w,0,14.35)])})
      loose(STONE,PLAIN,()=>{block(B,w-.09,w+.09,10.25,12.5,.12);block(B,w-1.35,w+1.35,12.48,12.66,.14);block(B,w-1.35,w+1.35,10.08,10.24,.14);for(const q of [-1.2,-.04,1.2])block(B,w+q-.09,w+q+.13,11.4,11.62,.15);block(D,oriel-w-.1,oriel+w+.1,8.98,9.17,o+.1);block(D,oriel-w-.02,oriel+w+.02,8.8,8.98,o)
        for(const q of [-.92,.92]){block(D,oriel+q-.62,oriel+q+.62,8.5,8.8,o-.1,-.1);block(D,oriel+q-.45,oriel+q+.45,8.15,8.5,o-.3,-.1,o-.5);block(D,oriel+q-.3,oriel+q+.3,7.65,8.15,.7,-.1,.4);block(D,oriel+q-.24,oriel+q+.24,7.3,7.65,.4,-.1,.32)}})
      roof([[spot(D,oriel-w-.18,o+.22,13.42),spot(D,oriel+w+.18,o+.22,13.42),spot(D,oriel+w+.18,0,14.45),spot(D,oriel-w-.18,0,14.45)]])
      // Sides of the tower.
      const I=W(s>0?'w':'e',-14.7,-7.4,s>0?6:-6.4),i=I.of(-10.1);wall(I,E,[...win(I,i,14.55,1.75),...win(I,i,9.75,2.45),...lattice(I,i,4.95)]);foot(I);crown(I);grooves(I,5.3,[[i,1.3]])
      const O=W(s>0?'e':'w',-14.7,-7.4,s>0?13.7:-14.1),e=O.of(-11.5),small=(q,y,w,h)=>some(O,[[O.of(q),y,w,h]],{ink:STONE,frame:.22,bars:[2,2,BAR]});wall(O,E,s>0?[...win(O,e,14.55,1.75),...win(O,e,9.75,2.45),...lattice(O,e,6.4,1.1,1)]:[...small(-9.6,14.9,.7,.75),...small(-12.9,14.9,.7,.75),...small(-9.8,10.6,.62,.75),...small(-12.9,11.6,.7,.8),...small(-12.9,5.9,.7,.9)]);foot(O);crown(O);grooves(O,5.3,s>0?[[e,1.1]]:[[O.of(-9.9),1.1],[O.of(-12.9),1.2]])
      if(s<0)loose(STONE,PLAIN,()=>{arch(O,O.of(-9.9),7.2,7.2,.24,.28,.08,16,0,360);k.polygon(Array.from({length:12},(_,j)=>spot(O,O.of(-9.9)+Math.cos(j*.5236)*.26,.03,7.2+Math.sin(j*.5236)*.26)))})
      const J=s>0?W('s',11.4,13.7,-7.4):W('s',-14.1,-11.3,-7.4);wall(J,E,s<0?some(J,[[J.of(-12.1),14.95,.4,.8],[J.of(-12.1),11.9,.4,.85]],{ink:STONE,frame:.2,bars:[1,2,BAR]}):[]);foot(J);crown(J);grooves(J,5.3)
      // Narrow side of the main house.
      const K=W(s>0?'e':'w',-7.4,0,s>0?11.4:-11.3),z=s>0?[K.of(-1.9),K.of(-5.2)]:[K.of(-3.6)];wall(K,E,z.flatMap(q=>[...win(K,q,14.75,1.68),...win(K,q,9.95,2.5),...lattice(K,q,5.15)]));foot(K);crown(K);grooves(K,5.3,z.map(q=>[q,1.3]))
    }
    // The little hut over the cellar steps.
    const H=W('e',-12.9,-11,14.9);wall(H,5.8,door(H,.95,3.9,.75,1.5,'round'));for(const [d,v] of [['n',-12.9],['s',-11]])wall(W(d,13.7,14.9,v),5.8);plain(H,[[0,5.8],[1.9,5.8],[.95,6.75]]);roof([[at(15.1,-10.85,5.7),at(15.1,-11.95,6.85),at(13.7,-11.95,6.85),at(13.7,-10.85,5.7)],[at(15.1,-13.05,5.7),at(15.1,-11.95,6.85),at(13.7,-11.95,6.85),at(13.7,-13.05,5.7)]])
    // Court front, on both sides of the porch.
    const Q=W('s',-11.3,11.4,0),q=[-8.45,-5.2,4.25,8];wall(Q,E,q.flatMap(c=>[...win(Q,Q.of(c),14.75,1.68),...win(Q,Q.of(c),9.95,2.5),...lattice(Q,Q.of(c),5.15,2.5)]));foot(Q);crown(Q);grooves(Q,5.3,[...q.map(c=>[Q.of(c),1.3]),[Q.of(.4),6.7]]);pipe(Q,.35,4,17.7);pipe(Q,Q.long-.3,4,17.7)
    // The roof has a break: a steep lower part, a small step, and a flatter part that ends in one long ridge and two short ones.
    const e=E+.02,y=20.12,g=20.28,T=22,x=.42,i=1.25,j=.98,ring=[[-14.1,-14.7],[-6.4,-14.7],[-6.4,-7.4],[6,-7.4],[6,-14.7],[13.7,-14.7],[13.7,-7.4],[11.4,-7.4],[11.4,0],[-11.3,0],[-11.3,-7.4],[-14.1,-7.4]],grow=d=>ring.map((q,n)=>{const p=ring.at(n-1),r=ring[(n+1)%12],v=[p,r].reduce((o,t)=>[o[0]||Math.sign(t[0]-q[0]),o[1]||Math.sign(t[1]-q[1])],[0,0]),turn=(q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])>0?1:-1;return [q[0]+v[0]*d*turn,q[1]+v[1]*d*turn]})
    const r0=grow(-x),r1=grow(i),r2=grow(j),P=(q,y)=>at(...q,y);roof(ring.map((_,n)=>[P(r0[n],e),P(r0[(n+1)%12],e),P(r1[(n+1)%12],y),P(r1[n],y)]))
    loose('#6e3a2b',TILES,()=>r2.forEach((q,n)=>k.beam(P(q,g-.06),P(r2[(n+1)%12],g-.06),.1,.16)))
    const A=[-10.25,-10.85],B=[9.85,-10.85],a=[-8.85,-3.7],b=[8.85,-3.7],R=r2.map(q=>P(q,g)),[A1,B1,a1,b1]=[A,B,a,b].map(q=>P(q,T));roof([[R[0],R[1],A1],[R[1],R[2],a1,A1],[R[2],R[3],b1,a1],[R[3],R[4],B1,b1],[R[4],R[5],B1],[R[5],R[6],b1,B1],[R[6],R[7],b1],[R[7],R[8],b1],[R[8],R[9],a1,b1],[R[9],R[10],a1],[R[10],R[11],a1],[R[11],R[0],A1,a1]])
    for(const [p,q] of [[A1,a1],[a1,b1],[b1,B1],[A1,R[0]],[A1,R[1]],[B1,R[4]],[B1,R[5]],[b1,R[8]],[a1,R[9]]])ledge(p,q);for(const [p,q] of [[0,0],[1,1],[4,4],[5,5],[8,8],[9,9],[6,6],[11,11]])ledge(P(r0[p],e+.05),P(r1[q],y+.02))
    const s=[e,y,1.67];for(const [d,c] of [[W('n',6,13.7,-14.7),9.75],[W('n',-14.1,-6.4,-14.7),-10.2]])eye(d,d.of(c),18.5,s,1.75,.95);for(const c of [-6.55,5.9])eye(Q,Q.of(c),18.5,s,1.75,.95)
    stack(2.35,-5.9,18.6,22.35);stack(4.9,-5.2,19.5,22.75);stack(-7.6,-5.4,19.4,22.6);loose('#7c8084',IRON,()=>{const [x,z]=L(8.9,-6);k.cone(x,z,.06,.03,21.8,27.2,5)})
  }

  function porch(){
    const f=W('s',-2.9,1.8,4.6),c=f.long/2,curve=[[2.35,11.7],[2.3,12.35],[2.05,12.95],[1.6,13.5],[1.05,13.95],[.55,14.25],[.22,14.6],[0,15]],ring=[...curve.map(([a,y])=>[c+a,y]),...curve.slice(0,-1).reverse().map(([a,y])=>[c-a,y])]
    plain(f,[[0,2.4],[f.long,2.4],...ring],[...door(f,c,3.95,1.1,2.6,'rect','#7d5a42'),...some(f,[[c-.5,9.85,.72,1.45],[c+.5,9.85,.72,1.45]],{bars:[2,4,BAR],ink:STONE,frame:.16})]);const g=F(f.at(f.long,-.4),f.at(0,-.4));plain(g,[[0,11.4],[f.long,11.4],...ring.map(([a,y])=>[a,y])])
    loose(STONE,PLAIN,()=>{for(let i=1;i<ring.length;i++)k.beam(spot(f,ring[i-1][0],-.18,ring[i-1][1]),spot(f,ring[i][0],-.18,ring[i][1]),.62,.17);const [x,z]=f.at(c,-.18);k.cone(x,z,.14,.2,15,15.3,6);k.cone(x,z,.26,.12,15.3,15.62,7)})
    // Portal of sandstone: door, lines of writing, the two stags, a double window under a shell.
    loose(STONE,PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*1.22-.2,c+s*1.22+.2,3.6,7.65,.16);block(f,c+s*.68-.1,c+s*.68+.1,3.9,6.75,.1);block(f,c+s*1.32-.13,c+s*1.32+.13,7.85,9.4,.14);block(f,c+s*1.12-.1,c+s*1.12+.1,9.7,11.4,.16)}block(f,c-.78,c+.78,6.55,6.8,.1);block(f,c-1.55,c+1.55,7.6,7.85,.32);block(f,c-1.62,c+1.62,9.4,9.68,.34);block(f,c-1.3,c+1.3,11.4,11.68,.3);block(f,c-1.18,c+1.18,7.85,9.4,.02);arch(f,c,11.68,11.68,.95,.18,.2,12);block(f,c-.24,c+.24,12.72,13.35,.16)
      for(let i=1;i<8;i++){const t=i*Math.PI/8;k.beam(spot(f,c,.05,11.72),spot(f,c+Math.cos(t)*.92,.05,11.7+Math.sin(t)*.92),.09,.07)}})
    loose('#a8946a',PLAIN,()=>{block(f,c-1,c+1,6.88,7.52,.04);for(const t of [-.92,-.55,0,.6,.95])block(f,c+t-.05,c+t+.05,7.9,9.1,.05)});loose('#8b7850',PLAIN,()=>{for(let y=6.94;y<7.5;y+=.12)block(f,c-.94,c+.94,y,y+.045,.05)})
    loose('#d8c79e',PLAIN,()=>{for(const s of [-1,1]){const q=(a,b,o=.12)=>spot(f,c+s*a,o,b);k.beam(q(.85,8.5),q(.38,8.5),.22,.28);k.beam(q(.4,8.52),q(.2,8.72),.18,.2);k.beam(q(.24,8.72),q(.1,8.5),.13,.13);for(const [a,b] of [[.82,.92],[.7,.68],[.45,.5],[.36,.28]])k.beam(q(a,8.42),q(b,7.95),.07,.07);for(const [a,b] of [[.02,9.05],[.32,9.12]])k.beam(q(.18,8.8),q(a,b),.05,.05);k.beam(q(1,8.85,.06),q(.6,8.8,.06),.12,.2)}for(let i=0;i<9;i++)block(f,c-1.1+i*.25,c-.95+i*.25,9.12+(i%2)*.06,9.32,.09)})
    for(const [d,x] of [['w',-2.9],['e',1.8]]){const h=W(d,0,4.6,x),ops=d==='w'?some(h,[[2.1,6.2,.42,1.35],[2.1,9.5,.42,1.7]],{ink:STONE,frame:.17,bars:[2,4,BAR]}):[];wall(h,11.75,ops);foot(h);eaves(h,11.75,{ink:WHITE,h:.3});band(h,JOINT,GREY,.08,.03)}foot(f.part(0,.75));foot(f.part(f.long-.75,f.long))
    const e=11.8,r=14.15,o=.3;roof([[at(-2.9-o,4.2,e-.1),at(-.55,4.2,r),at(-.55,-.2,r),at(-2.9-o,-.2,e-.1)],[at(1.8+o,4.2,e-.1),at(-.55,4.2,r),at(-.55,-.2,r),at(1.8+o,-.2,e-.1)]]);ledge(at(-.55,4.2,r+.05),at(-.55,0,r+.05))
    // Stair tower with eight sides, half of it in the wall.
    const [x,z]=L(1.75,.05),turn=Math.atan2(L(0,1)[0]-L(0,0)[0],-(L(0,1)[1]-L(0,0)[1]))*57.2958,R=1.92,ap=R*Math.cos(Math.PI/8),ww=2*R*Math.sin(Math.PI/8),eight=q=>arc(x,z,q,turn+22.5,turn+382.5,8).reverse()
    u({ink:WALL,kind:PLASTER},()=>{for(let i=0;i<8;i++){const h=side(x,z,ap,turn+i*45,ww),c=ww/2,court=i<=2||i>=6;front(k,h,[[0,2.4],[ww,2.4],[ww,20.45],[0,20.45]],court?[...i===7?[]:i===0||i===1?some(h,(i?[[c,18.85,.55,.85],[c,11.1,.55,.8],[c,8.3,.55,.8]]:[[c,18.85,.5,.8]]),{ink:STONE,frame:.17,bars:[2,2,BAR]}):[]]:[]);if(court){loose(WHITE,PLAIN,()=>{block(h,-.05,ww+.05,17.2,17.42,.12);block(h,-.08,ww+.08,20.25,20.45,.14)});if(i===7||i===2)loose('#dcd8ce',PLASTER,()=>block(h,c-.35,c+.35,18.8,19.75,.03))}}})
    const bell=[[2.2,20.42],[2.12,20.75],[1.95,21.3],[1.6,22],[1.12,22.7],[.72,23.4],[.42,24.2],[.2,25.1]];u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>{for(let j=1;j<bell.length;j++){const p=eight(bell[j-1][0]),q=eight(bell[j][0]);for(let i=0;i<8;i++){const n=(i+1)%8;k.quad([p[i][0],bell[j-1][1],p[i][1]],[p[n][0],bell[j-1][1],p[n][1]],[q[n][0],bell[j][1],q[n][1]],[q[i][0],bell[j][1],q[i][1]])}}})
    loose('#79a68f',PLAIN,()=>{for(let i=0;i<8;i++)for(let j=1;j<bell.length;j++){const p=eight(bell[j-1][0])[i],q=eight(bell[j][0])[i];k.beam([p[0],bell[j-1][1],p[1]],[q[0],bell[j][1],q[1]],.07,.07)}k.solid(eight(2.25),20.36,20.46);k.cone(x,z,.2,.1,25.1,25.4,8);k.cone(x,z,.1,.2,25.4,25.55,8);k.cone(x,z,.2,.06,25.55,25.75,8)});loose('#3a3f42',IRON,()=>{k.cone(x,z,.04,.03,25.7,27,5);k.beam([x,26.6,z],[x-.75,26.6,z+.2],.03,.42)})
  }

  /** A house with a saddle roof; along u or v, gables as [side, openings]. */
  function saddle(a,b,c,d,e,t,along,gables=[],o=.35){
    const m=along==='u'?(c+d)/2:(a+b)/2,run=along==='u'?(d-c)/2:(b-a)/2,low=e-(t-e)*o/run
    if(along==='u'){roof([[at(a,d+o,low),at(b,d+o,low),at(b,m,t),at(a,m,t)],[at(b,c-o,low),at(a,c-o,low),at(a,m,t),at(b,m,t)]]);ledge(at(a,m,t+.04),at(b,m,t+.04))}
    else{roof([[at(b+o,d,low),at(b+o,c,low),at(m,c,t),at(m,d,t)],[at(a-o,c,low),at(a-o,d,low),at(m,d,t),at(m,c,t)]]);ledge(at(m,c,t+.04),at(m,d,t+.04))}
    for(const [f,ops=[],y0=2] of gables)plain(f,[[0,y0],[f.long,y0],[f.long,e],[f.long/2,t-.05],[0,e]],ops)
  }

  function magazine(){
    const e=9.6,t=14.7,f=W('s',0,1,0),N=F(L(-24.35,31.9),L(29.05,33.2)),front2=F(N.at(N.long),N.at(0)),M=front2,of=q=>N.long-(q+24.35)
    const doors=[-13.5,13.2],small=[-20.5,-17,-9.5,-6,-2,2,6,9.8,17.5,21],w=q=>some(M,[[of(q),5.95,1.15,2]],{bars:[4,5,BAR],ink:GREY,frame:.08})
    wall(M,e,[...small.flatMap(w),...doors.flatMap(q=>door(M,of(q),4.6,2.1,3.3,'round')),...[-13.5,13.2,24.5].flatMap(q=>some(M,[[of(q),8.45,.85,.7]],{bars:[3,2,BAR],ink:GREY,frame:0}))]);eaves(M,e,{ink:WHITE,h:.45})
    loose(DOOR,WOOD,()=>{for(const q of small)block(M,of(q)-1.5,of(q)-.68,5.9,8,.08)});loose('#6e7485',PLAIN,()=>{for(const q of small)k.beam(spot(M,of(q)-1.45,.1,6.1),spot(M,of(q)-.74,.1,7.8),.08,.03)});for(const q of [-15.7,-4,7.8,15.5])pipe(M,of(q),4.6,9.2)
    const X=W('n',-28.9,33.2,43.1),B=W('s',-28.9,33.2,43.1),U=W('w',31.8,43.1,-28.9),V=W('e',31.8,43.1,33.2),slits=Array.from({length:14},(_,i)=>3+i*4.3);wall(B,e,slits.flatMap(q=>[[B.at(q),7.4,'rect',.35,.9,.4,'dark']]));eaves(B,e,{ink:WHITE,h:.4});wall(U,e,some(U,[[3,6.6,.9,1.2],[8.2,6.6,.9,1.2]],{bars:[3,3,BAR],ink:GREY}));wall(V,e,some(V,[[3,6.6,.9,1.2],[8.2,6.6,.9,1.2]],{bars:[3,3,BAR],ink:GREY}))
    const p=([a,b,y])=>at(a,b,y),l=e-.3,q=[[-29.3,31.5,l],[33.6,32.9,l],[33.6,43.5,l],[-29.3,43.5,l]],r=[[-23.9,37.4,t],[28.2,38,t]];roof([[q[0],q[1],r[1],r[0]],[q[1],q[2],r[1]],[q[2],q[3],r[0],r[1]],[q[3],q[0],r[0]]].map(o=>o.map(p)));ledge(p(r[0]),p(r[1]));for(const [i,j] of [[0,0],[3,0],[1,1],[2,1]])ledge(p(q[i]),p(r[j]))
    const s=[e-.1,t,5.6];for(const c of [-18.5,-10,-1.5,7,15.5,23.5])eye(M,of(c),9.95,s,2.2,1.35,'#e6e4df',true);stack(20,38.6,14.2,15.5,.4,.4)
  }

  function gate(){
    // Gate tower with antlers over the arch, a deep open arch and a lower link beside it.
    const e=12.1,t=16.8,A=W('w',22,27,29.1),Z=W('e',22,27,33.4),c=A.of(24.6);wall(A,e,[...some(A,[[A.of(25.55),10.1,.62,.95],[A.of(23.6),10.1,.62,.95]],{ink:STONE,frame:.2,bars:[2,2,BAR]}),[A.at(c),3.6,'round',2.9,3.8,1.1,'open']]);wall(Z,e,[[Z.at(Z.of(24.6)),3.6,'round',2.9,3.8,1.1,'open'],...some(Z,[[1.5,10.1,.62,.95],[3.5,10.1,.62,.95]],{ink:STONE,frame:.2,bars:[2,2,BAR]})]);eaves(A,e,{ink:WHITE,h:.3});eaves(Z,e,{ink:WHITE,h:.3});antlers(A,c,8.7);lamp(A,A.of(22.55),7.5);loose('#a29c90',ASHLAR,()=>{for(const s of [-1,1]){const [x,z]=A.at(c+s*1.5,.15);k.cone(x,z,.2,.13,3.8,4.7,6)}})
    saddle(29.1,33.4,22,27,e,t,'v',[[W('n',29.1,33.4,22)],[W('s',29.1,33.4,27)]].map(([f])=>[f,[],8]))
    const G=W('w',27,32.2,29.1),r=[13,9.45];wall(G,r[1],[...some(G,[[G.of(27.95),5.4,1.2,1.25]],{kind:'segment',ink:STONE,frame:.1,bars:[4,3,BAR]}),...gothic(G,G.of(29.65),4.5,.95,2.25,{kind:'round',back:'door'}),...some(G,[[G.of(31.5),6.3,.75,1.05]],{bars:[3,3,BAR],ink:GREY,frame:0})]);eaves(G,r[1],{ink:WHITE,h:.25});const K=W('e',27,33,33.4);wall(K,r[1]);saddle(29.1,33.4,27,35.5,r[1],r[0],'v');stack(31.4,29.2,12.6,13.7,.45,.35)
    const O=W('w',15,22,29.1);wall(O,r[1],[[O.at(O.of(18.6)),3.7,'round',5.2,4.6,.45,'open']]);eaves(O,r[1],{ink:WHITE,h:.25});const Y=W('w',15,22,32.6);wall(Y,r[1]);wall(W('e',15,22,33.5),r[1]);saddle(29.1,33.4,15,22,r[1],r[0],'v');u({ink:WALL,kind:PLASTER},()=>{for(const [d,v] of [['s',15.02],['n',21.98]])front(k,W(d,29.2,32.6,v),[[0,3],[3.4,3],[3.4,9.4],[0,9.4]])});loose('#8d7a5c',WOOD,()=>k.lid(box(29.2,32.6,15,22),8.9));loose(STONE,PLAIN,()=>{for(const v of [17.4,19]){const f=Y;block(f,f.of(v)-.3,f.of(v)+.3,6.6,6.8,.4);block(f,f.of(v)-.18,f.of(v)+.18,6.3,6.6,.25)}});loose('#7c7a5c',WOOD,()=>{block(Y,1.2,4.6,4.5,4.6,1.1,.6);block(Y,1.2,4.6,4.75,5.2,.65,.58);for(const a of [1.3,4.5])block(Y,a-.05,a+.05,3.9,4.5,1.1,.6)})
    // The cross wing with its steep gable to the court.
    const D=W('w',8.5,15,29.1),g=10.2,h=15.6,low=q=>some(D,[[D.of(q),4.95,1.3,1.4]],{kind:'segment',ink:STONE,frame:.1,bars:[5,3,BAR]});saddle(29.1,43,8.5,15,g,h,'u',[[D,[...low(12.9),...low(10.6),...some(D,[[D.of(12.4),11.2,.62,.7],[D.of(11.1),11.2,.62,.7]],{back:'dark',bars:null,frame:0,ink:GREY})]],[W('e',8.5,15,43),[]]]);for(const f of [W('n',29.1,43,8.5),W('s',33.4,43,15)]){const n=f.long>12?[2.5,6,9.5,12]:[3,6.5];wall(f,g,n.flatMap(q=>win(f,q,5.6,1.7,1,{frame:0})));eaves(f,g,{ink:WHITE,h:.25})}
  }

  function farm(){
    // North-eastern barn: white gable to the lake, timber front to the court.
    const e=7.9,t=12.8,G=W('n',21.9,31.7,-12.9),V=W('w',-12.9,8.2,21.9);saddle(21.9,31.7,-12.9,8.2,e,t,'v',[[G,[...some(G,[[G.of(26.6),8.75,.95,.95],[G.of(28),5.8,1,1],[G.of(25.4),5.8,1,1]],{bars:[2,2,BAR],ink:'#4a4a48',frame:.05})]],[W('s',21.9,31.7,8.2)]]);loose('#4b4a48',IRON,()=>{for(const [a,b,c,d] of [[26.4,10.1,26.4,10.7],[24.5,9.8,24.5,10.3],[28.5,7.5,28.25,8.05],[24.7,7.5,25,8.05]])k.beam(spot(G,G.of(a),.05,b),spot(G,G.of(c),.05,d),.06,.05)});antlers(G,G.of(22.2),7.9,.9);wall(W('e',-12.9,8.2,31.7),e)
    const ds=[-9.5,1.5],ws=[-11.5,-7,-4.5,-2,4,6.4];wall(V,e,[...ds.flatMap(q=>door(V,V.of(q),4,1.5,2.3)),...ws.flatMap(q=>some(V,[[V.of(q),5.4,.85,1]],{bars:[2,3,BAR],ink:GREY,frame:0}))]);truss(V,4,[[0,e-.15],[V.long,e-.15]],[4],{step:1.05,ink:TIMBER,w:.18,rails:[.36],free:[...ds.map(q=>[V.of(q)-.75,V.of(q)+.75,3.8,6.3]),...ws.map(q=>[V.of(q)-.42,V.of(q)+.42,5.4,6.4])]});for(const q of [-8.5,-1.5,5.5])eye(V,V.of(q),8.4,[e,t,4.9],1.6,.9,WHITE,true)
    // South-western barn.
    const l=7.1,h=11.5,N=W('n',-31.3,-23.4,-7.7),D=W('e',-7.7,9.8,-23.4),grey=[-3.4,6],w=[-6,-1.4,1,3.4,8.2];saddle(-31.3,-23.4,-7.7,10.5,l,h,'v',[[N,some(N,[[N.of(-26.45),7.6,.62,1],[N.of(-27.65),7.6,.62,1]],{bars:[2,3,BAR],ink:'#6b6a66',frame:.04})]]);wall(W('w',-7.7,9.8,-31.3),l);wall(D,l,[...grey.flatMap(q=>door(D,D.of(q),4,1,2.2)),...w.flatMap(q=>some(D,[[D.of(q),5.6,.55,.85]],{bars:[2,3,BAR],ink:GREY,frame:0}))]);truss(D,4,[[0,l-.15],[D.long,l-.15]],[4],{step:1,ink:TIMBER,w:.18,rails:[.3],free:[...grey.map(q=>[D.of(q)-.5,D.of(q)+.5,3.8,6.2]),...w.map(q=>[D.of(q)-.28,D.of(q)+.28,5.6,6.45])]});lampAt(N)
    const Y=D.part(D.of(5.4),D.of(2.4),-.7);u({ink:WALL,kind:PLASTER,loose:'roof'},()=>{front(k,Y,[[0,7.6],[3,7.6],[3,9.1],[0,9.1]],some(Y,[[.9,7.95,.7,.8],[2.1,7.95,.7,.8]],{bars:[2,2,BAR],ink:GREY,frame:0}));for(const [v,s] of [[2.4,-1],[5.4,1]]){const r=[at(-24.1,v,7.6),at(-24.1,v,9.1),at(-26.6,v,10.5)];k.polygon(s<0?r:r.reverse())}});roof([[at(-23.8,5.7,9),at(-23.8,2.1,9),at(-26.7,2.1,10.6),at(-26.7,5.7,10.6)]]);loose(TIMBER,PLAIN,()=>{for(const a of [.05,1.5,2.95])block(Y,a-.08,a+.08,7.6,9.1,.04);block(Y,0,3,8.95,9.1,.05)});stack(-27.6,8.2,10.9,12.4,.45,.45)
    // Hipped coach house with two grey gates.
    const H=W('e',9.8,20.4,-24.1),b=10.3,T=14.6,gs=[17.95,13.1];wall(H,b,[...gs.flatMap(q=>door(H,H.of(q),4,2.9,3)),...[18.95,17.05,14.05,12.25].flatMap(q=>some(H,[[H.of(q),8.25,1,1.05]],{n:1,bars:[2,3,BAR],ink:GREY,frame:0}))]);eaves(H,b,{ink:WHITE,h:.35});loose('#e6e2d8',PLASTER,()=>{for(const q of gs){const c=H.of(q);k.polygon([...Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return spot(H,c+Math.cos(t)*1.45,.04,7.1+Math.sin(t)*.6)})])}});antlers(H,H.of(15.6),8.8,.8)
    for(const [d,c] of [['n',9.8],['s',20.4]])wall(W(d,-32,-24.1,c),b);wall(W('w',9.8,20.4,-32),b,some(W('w',9.8,20.4,-32),[[2.5,8.2,1,1.05],[8,8.2,1,1.05]],{bars:[2,3,BAR],ink:GREY,frame:0}));const q=[at(-32.4,9.4,b),at(-23.7,9.4,b),at(-23.7,20.8,b),at(-32.4,20.8,b)],r=[at(-28.05,13.4,T),at(-28.05,17,T)];roof([[q[0],q[1],r[0]],[q[1],q[2],r[1],r[0]],[q[2],q[3],r[1]],[q[3],q[0],r[0],r[1]]]);ledge(r[0],r[1]);for(const [i,j] of [[0,0],[1,0],[2,1],[3,1]])ledge(q[i],r[j]);stack(-28,14.6,14,15.3,.35,.35)
    // Link with the large arch.
    const K=W('e',20.4,32.2,-24.3),y=9.5;wall(K,y,[...door(K,K.of(23.3),4.1,3.4,3.5,'round','#6d6a66'),...[[26.9,0],[28.7,0]].flatMap(([q])=>gothic(K,K.of(q),5.4,1,1.7,{kind:'round',ink:'#a08a66'})),...gothic(K,K.of(30.7),4.5,1.05,2.6,{kind:'round',ink:'#a08a66',back:'door'}),...some(K,[26.9,28.7,30.7].map(q=>[K.of(q),7.9,1,.75]),{ink:'#a08a66',frame:.2,bars:[3,2,BAR]})]);eaves(K,y,{ink:WHITE,h:.3});wall(W('w',20.4,31.9,-30.4),y);saddle(-30.4,-24.3,20.4,35.5,y,13.3,'v');lamp(K,K.of(21),7.6);antlers(K,K.of(23.3),8.4,.8)
    // Pump and hedge in the court.
    const [px,pz]=L(-22.6,10.6),o=ground(px,pz);loose('#5f9fa6',IRON,()=>{k.cone(px,pz,.2,.17,o,o+1.5,8);k.cone(px,pz,.22,.05,o+1.5,o+1.95,8);k.beam([px,o+1.2,pz],[px+.5,o+1.1,pz-.2],.07,.07)})
    for(const [a,b,c,d] of [[-23.6,-17,25.6,25.6],[-17,-17,25.6,30.5]]){const f=F(L(a,c),L(b,d)),y=Math.min(ground(...L(a,c)),ground(...L(b,d)));loose('#4c6b35',LEAVES,()=>k.solid([f.at(0,.35),f.at(f.long,.35),f.at(f.long,-.35),f.at(0,-.35)],y-.3,y+1.35,{under:false}))}
    function lampAt(f){lamp(f,f.of(-23.9),6.8)}
  }

  function lake(){
    // Twelve steps between curved walls, with stone baskets of fruit at their top.
    const top=4,low=2.35,n=12;for(let i=0;i<n;i++){const v=-21-i*.44,h=top-(top-low)*(i+1)/n,w=3+i*.1;u({ink:'#a08d7c',kind:PAVING,loose:true},()=>k.solid(box(-1.4-w,-1.4+w,v-.46,v).reverse(),h-1,h))}
    for(const s of [-1,1]){const p=[[3.25,-20.7,4.35],[3.3,-22.2,4.15],[3.5,-23.7,3.6],[3.9,-25,3.1],[4.6,-26,2.85],[5.4,-26.3,2.8]].map(([a,b,y])=>at(-1.4+s*a,b,y));u({ink:'#8f7a68',kind:ASHLAR,loose:true},()=>{for(let i=1;i<p.length;i++)k.beam(p[i-1].map((v,j)=>j===1?v-.55:v),p[i].map((v,j)=>j===1?v-.55:v),.55,1.3)})
      const [x,z]=L(-1.4+s*3.3,-20.3);loose('#c2b394',ASHLAR,()=>{const q=t=>box(-1.4+s*3.3-t,-1.4+s*3.3+t,-20.3-t,-20.3+t).reverse();k.solid(q(.42),3,4.3);k.solid(q(.34),4.3,5.2);k.solid(q(.42),5.2,5.35)});loose('#8a8270',PLAIN,()=>{k.cone(x,z,.24,.14,5.35,5.6,8);k.cone(x,z,.16,.5,5.6,5.95,10);k.cone(x,z,.5,.52,5.95,6.25,10);for(let i=0;i<9;i++){const a=i*2.4,r=i<6?.32:.12,y=i<6?6.2:6.45;k.cone(x+Math.cos(a)*r,z+Math.sin(a)*r,.17,.1,y,y+.3,6)}})}
    // Wooden fences beside the lodge.
    const fence=(a,b)=>{const f=F(L(...a),L(...b)),n=Math.round(f.long/.22);loose('#8f7f66',WOOD,()=>{for(let i=0;i<=n;i++){const [x,z]=f.at(f.long*i/n),y=ground(x,z);if(i%11===0)k.beam(spot(f,f.long*i/n,-.06,y),spot(f,f.long*i/n,-.06,y+1.2),.13,.13);k.beam([x,y+.1,z],[x,y+1.1,z],.09,.03)}for(let i=0;i<4;i++){const p=[f.at(f.long*i/4,-.03),f.at(f.long*(i+1)/4,-.03)];for(const h of [.35,.85])k.beam([p[0][0],ground(...p[0])+h,p[0][1]],[p[1][0],ground(...p[1])+h,p[1][1]],.05,.08)}})};fence([21.9,-13.4],[13.9,-13.4]);fence([-14.3,-14.9],[-23.5,-8.2])
    const bench=(a,b,d,ink='#8d8a68')=>{const [x,z]=L(a,b),y=ground(x,z),f=W(d,a-.9,a+.9,b);loose(ink,WOOD,()=>{block(f,0,1.8,y+.42,y+.48,.5,0);block(f,0,1.8,y+.6,y+.95,.04,0);for(const q of [.1,1.7])block(f,q-.04,q+.04,y,y+.6,.5,0)})};bench(9.6,-15.1,'n');bench(-9,.6,'s','#8f8b80');bench(-6.6,.6,'s','#8f8b80');bench(12,29.8,'n');bench(18,29.8,'n')
  }

  function plants(){
    // Two old trees before the porch, young beeches at the top of the slope.
    for(const [a,b,h] of [[-5.6,9.4,7.5],[5,11.4,8.5],[23.6,14.6,6]])p.tree(...L(a,b),{kind:'round',h,ink:'#5c7340'})
    for(const a of [-15,-12.6,-10.2,-7.8,5.6,7.8,10,12.2]){const [x,z]=L(a,-20.4),y=ground(x,z);loose(['#7f8f3f','#6f8438'][Math.round(a)&1],LEAVES,()=>{k.cone(x,z,.28,.6,y+.25,y+.9,7);k.cone(x,z,.6,.12,y+.9,y+2.2,7,{under:false})})}
  }
}

export const castle=surveyed({
  id:'grunewald',name:['Grunewald Hunting Lodge','Jagdschloss Grunewald'],place:['Germany','Deutschland'],spot:[13.2614,52.4672],zero:32,survey:250,reach:250,park:150,office:'be',more,woods:[800,.45],
  level:[[box(-7.2,4.4,-26.9,-20.9),(x,z)=>3.75-Math.max(0,-20.9-own(x,z)[1])*.29]],
  clear:(x,z)=>{const [u,v]=own(x,z);return u>-24&&u<30&&v>-32&&v<32||HOUSES.some(([a,b,c,d])=>u>a-2&&u<b+2&&v>c-2&&v<d+2)},
  look:{loose:true,wall:['#ece8dd',PLASTER],roof:['#ab5a42',TILES],openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0].map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(HOUSES.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d))b.skip=true}return []}},
  home:[at(0,-6,10),340,12,78],mini:{view:[at(0,-4,10),330,22,95],foot:3},table:[...L(0,10),52,321],
  about:['Outlines, ridges and ground come from the official 3D survey of Berlin. Windows, bay windows, cornices and the porch are drawn by hand after 15 photographs by the palace foundation; places and heights of the windows on the lake side and the court front are read from two of them. No good photographs were found of the outer sides of the farm buildings and the back of the magazine, so windows there are estimates. The magazine is shown with its tiled roof, though it stood under a tent for repairs when the survey was flown. The survey missed most trees, so the woods on the far shore are placed freely. The two trees before the porch are drawn smaller than they are, so that the door can be seen. The relief is simplified and the rooms are not shown.','Umrisse, Firste und Gelände stammen aus der amtlichen 3D-Vermessung von Berlin. Fenster, Erker, Gesimse und Portalbau sind von Hand nach 15 Fotografien der Schlösserstiftung gezeichnet; Lage und Höhe der Fenster an Seeseite und Hoffront sind aus zwei davon abgelesen. Von den Außenseiten der Wirtschaftsgebäude und der Rückseite des Magazins fanden sich keine guten Fotografien, dort sind die Fenster geschätzt. Das Magazin ist mit seinem Ziegeldach gezeigt, obwohl es beim Vermessungsflug für Bauarbeiten eingehaust war. Der Flug erfasste die meisten Bäume nicht, daher ist der Wald am anderen Ufer frei gesetzt. Die beiden Bäume vor dem Portal sind kleiner gezeichnet als in Wirklichkeit, damit die Tür zu sehen ist. Das Relief ist vereinfacht, die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The hunting lodge with its farm court between forest and lake.','Das Jagdschloss mit seinem Wirtschaftshof zwischen Wald und See.']]],
  sights:[[['Lake side','Seeseite'],at(0,-8,11),326,6,58],[['Bay window','Erker'],at(-10,-15,11),340,8,18],[['Steps to the lake','Treppe zum See'],at(-1.4,-22,5),322,16,30],[['Porch and stair tower','Portalbau und Treppenturm'],at(-2,4,12),152,8,34],[['Stags over the door','Hirsche über der Tür'],at(-.5,4.6,8.4),138,0,9],[['Hunting magazine','Jagdzeugmagazin'],at(13,32,8),318,10,25],[['Gatehouse','Torhaus'],at(29,20,9),238,8,36],[['Coach house and barn','Remise und Scheune'],at(-24,12,8),66,12,25],[['The court from above','Der Hof von oben'],at(0,14,4),190,42,105]],
  story:[['Elector Joachim II of Brandenburg was a keen hunter. In 1542 he had a strong house built by the lake and called it the “house in the green wood”. The forest around it took the name Grunewald. The house stood in water and could be defended: where the magazine stands today there were loopholes and a wall walk.','Kurfürst Joachim II. von Brandenburg war ein leidenschaftlicher Jäger. 1542 ließ er am See ein festes Haus bauen und nannte es „Haus zum grünen Wald“. Von ihm hat der Grunewald seinen Namen. Das Haus stand im Wasser und ließ sich verteidigen: Wo heute das Magazin steht, gab es Schießscharten und einen Wehrgang.'],
    ['Anna Sydow, who lived with the elector for years, was locked up in Spandau by his son after Joachim’s death in 1571 and died there in 1575. In legend she lived on as the White Lady: she is said to have appeared to that son eight days before he died in 1598.','Anna Sydow, die viele Jahre mit dem Kurfürsten lebte, wurde nach Joachims Tod 1571 von dessen Sohn in Spandau eingesperrt und starb dort 1575. In der Sage lebte sie als Weiße Frau weiter: Diesem Sohn soll sie 1598 acht Tage vor seinem Tod erschienen sein.'],
    ['King Frederick I had the lodge enlarged at the beginning of the 18th century and added smaller buildings for the court. Around 1770 Frederick the Great gathered the hunting gear of several lodges in the long magazine.','König Friedrich I. ließ das Schloss zu Beginn des 18. Jahrhunderts erweitern und kleinere Hofgebäude errichten. Um 1770 sammelte Friedrich der Große im langen Magazin das Jagdgerät mehrerer Schlösser.'],
    ['In June 1814 the wagons with the Quadriga of the Brandenburg Gate, which Napoleon had carried off to Paris, stopped here. The team was put together again on the ground of the lodge before it returned to the gate. William II modernised the house from 1901 to 1909. It has been a museum since 1932 and shows nearly 30 paintings by Lucas Cranach the Elder and his son.','Im Juni 1814 hielten hier die Wagen mit der Quadriga des Brandenburger Tores, die Napoleon nach Paris entführt hatte. Auf dem Gelände des Schlosses wurde das Gespann wieder hergerichtet, bevor es auf das Tor zurückkehrte. Wilhelm II. ließ das Haus von 1901 bis 1909 modernisieren. Seit 1932 ist es Museum und zeigt fast 30 Gemälde von Lucas Cranach dem Älteren und seinem Sohn.']],
  sources:[['Prussian Palaces and Gardens Foundation: Grunewald Hunting Lodge','https://www.spsg.de/en/palaces-gardens/object/grunewald-hunting-lodge'],['Prussian Palaces and Gardens Foundation: Hunting magazine (German)','https://www.spsg.de/schloesser-gaerten/objekt/jagdzeugmagazin-am-jagdschloss-grunewald'],['Prussian Palaces and Gardens Foundation: secrets of the hunting lodge (German)','https://www.spsg.de/blog/article/2022/03/04/geheimnisse-des-jagdschlosses-grunewald'],['Prussian Palaces and Gardens Foundation: Grunewald in 1814 (German)','https://www.spsg.de/schauplaetze-der-geschichte/jagdschloss-grunewald-1814']]
})
