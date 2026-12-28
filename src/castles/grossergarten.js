import {grossergartenPark,HOUSES,STATUES} from './grossergartenPark.js'
import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {arc,ASHLAR,DARK,frame,IRON,PAVING,PLAIN,PLASTER,SLATE,within} from './kit.js'

// Drawn by hand after photographs; outlines, eaves and ridges after the official models of Saxony. The palace has axes of its own: u from the
// middle towards the pond (south-east), v along the great court fronts to the south-west, both in metres. Heights are metres over the
// ground at the palace, 113.85 metres over the sea.
const ROCK='#c4aa80',JOINT='#a08763',WALL='#e2d5b4',PALE='#dccda8',TRIM='#d0be95',DEEP='#bfaa7e',STONE='#d2cab6',ROOF='#5f6260',LEAD='#5c5b59',DOOR='#77704f',BARS='#8a7a56'
const C=.84656,S=.5323,L=(u,v)=>[-.43+u*C-v*S,.53+u*S+v*C],own=(x,z)=>[(x+.43)*C+(z-.53)*S,-(x+.43)*S+(z-.53)*C],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)]
/** A face of the palace that looks to n (-v), s, e (+u) or w, from a to b on the axis along it, at c on the other. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
const LOW=6.5,HIGH=13.45,E=17

/** Palace and garden. src/greatGarden.js draws them into the city of Dresden as well. */
export function more(k,ground,p,data){
  const inside=(x,z)=>{const [u,v]=own(x,z);return Math.abs(u)<20&&Math.abs(v)<26}
  data.around.trees=data.around.trees.filter(([x,z])=>!inside(x,z));data.around.areas=data.around.areas.filter(([kind,[r]])=>kind<10||!r.some(q=>inside(...q)))
  for(const s of [-1,1])pave(data,box(Math.min(s*7,s*19.5),Math.max(s*7,s*19.5),-12.6,12.6))
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:ROOF,dark:'#3b3a38',bar:BARS}),{loose,block,arch,vase,balustrade}=m
  const {u,up,item,wall,some,gothic}=scrollwork(k,m,ground,{wall:WALL,trim:TRIM,tile:ROOF,slate:ROOF,pale:[]}),both=draw=>{draw(1);draw(-1)}
  const plain=(ink,draw)=>loose(ink,PLAIN,draw),roof=list=>u({ink:ROOF,kind:PLAIN,loose:'roof'},()=>list.forEach(q=>{for(let i=2;i<q.length;i++)up([q[0],q[i-1],q[i]])})),win=(f,c,y,w,h,bars)=>some(f,[[c,y,w,h]],{bars,ink:PALE,frame:.16})
  /** The joints of the ground floor between its openings [middle, width, top]. */
  const joints=(f,gaps=[])=>plain(JOINT,()=>{for(let y=.95;y<6.1;y+=.53){let a=.02;for(const [c,w] of [...gaps.filter(g=>y<g[2]).sort((q,r)=>q[0]-r[0]),[f.long+9,18]]){const b=Math.min(f.long-.02,c-w/2-.05);if(b-a>.15)block(f,a,b,y,y+.045,.012);a=c+w/2+.05}}})
  /** A wall of the palace: ochre stone below, pale stone above, with its cornices. */
  const walls=(f,low=[],high=[],gaps=[],{top=E,ends=true}={})=>{
    wall(f,LOW,low,{ink:ROCK});wall(f,top,high,{y0:LOW});joints(f,gaps);const e=ends?.05:0
    plain(DEEP,()=>{let a=-.03;for(const [c,w] of [...gaps.filter(g=>g[3]).sort((q,r)=>q[0]-r[0]),[f.long+9,17.94]]){block(f,a,c-w/2,-.2,.55,.1);a=c+w/2}block(f,-.12,f.long+.12,6.15,6.42,.2);block(f,-e,f.long+e,6.42,6.72,.42)})
    plain(TRIM,()=>{block(f,-.08,f.long+.08,HIGH-.95,HIGH-.75,.12);block(f,-.12,f.long+.12,HIGH-.02,HIGH+.18,.3);block(f,-.2,f.long+.2,HIGH+.18,HIGH+.42,.55);block(f,0,f.long,7.72,7.86,.08);if(top===E){block(f,-.1,f.long+.1,E-.55,E-.3,.2);block(f,-.2,f.long+.2,E-.3,E+.02,.5)}
      const n=Math.max(1,Math.round(f.long/.62));for(let i=0;i<n;i++){const c=f.long*(i+.5)/n;block(f,c-.14,c+.14,HIGH-.68,HIGH-.2,.07)}})
  }
  /** A pilaster with an Ionic head on its pedestal, and the strip above it. */
  const pil=(f,c,w=.62)=>{plain(PALE,()=>{block(f,c-w*.62,c+w*.62,6.72,7.72,.24);block(f,c-w/2,c+w/2,7.86,12,.14);block(f,c-w/2,c+w/2,HIGH+.42,E-.55,.1)});plain(TRIM,()=>{block(f,c-w*.58,c+w*.58,7.86,8.06,.22);block(f,c-w*.52,c+w*.52,12,12.2,.2);block(f,c-w*.72,c+w*.72,12.2,12.5,.3)})}
  /** Fruit and leaves that hang on a wall. */
  const drop=(f,c,y0,y1,w=.24)=>plain(DEEP,()=>{for(let y=y0,i=0;y<y1-.05;y+=.3,i++){const q=w*(i%2?.55:1)/2;block(f,c-q,c+q,y,y+.24,.12)}})
  const swag=(f,c,y,w=1.3)=>plain(DEEP,()=>{for(const s of [-1,1]){const q=t=>spot(f,c+s*(.05+.45*t)*w,.05,y+.27-.27*Math.sin(Math.PI*t));for(let i=0;i<8;i++)k.beam(q(i/8),q((i+1)/8),.12+.08*Math.sin(Math.PI*(i+.5)/8),.14)}block(f,c-.11,c+.11,y-.02,y+.36,.12);for(const s of [-1,1])block(f,c+s*w*.5-.05,c+s*w*.5+.05,y-.06,y+.32,.1)})
  /** A bust in its niche, with a cloth held up behind it. */
  const bust=(f,c,y=14.1,r=.72)=>{const q=y+.95;plain(DEEP,()=>{arch(f,c,q,q,r,.16,.1,14,0,360);for(const s of [-1,1]){k.beam(spot(f,c+s*.1,.1,q+r+.3),spot(f,c+s*(r+.42),.08,q+r+.05),.2,.12);k.beam(spot(f,c+s*(r+.42),.08,q+r+.05),spot(f,c+s*(r+.3),.06,q-r-.1),.26,.12)}});loose('#b9a988',PLASTER,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,c+Math.cos(i*.4488)*r,.015,q+Math.sin(i*.4488)*r))))
    const [x,z]=f.at(c,.1);plain(STONE,()=>{k.cone(x,z,.16,.2,q-r+.02,q-r+.3,7);k.cone(x,z,.2,.4,q-r+.3,q-.12,8);k.cone(x,z,.4,.12,q-.12,q+.12,8);k.cone(x,z,.1,.19,q+.1,q+.3,8,{under:false});k.cone(x,z,.19,.08,q+.3,q+.52,8,{under:false})})}
  /** A figure of the ground floor or the main floor in its niche. */
  const niche=(f,c,y,w,h,fig=h*.72,ink=STONE)=>{const [x,z]=f.at(c,-.12);if(fig){plain(DEEP,()=>k.cone(x,z,w*.36,w*.3,y,y+.3,8));m.figure(x,y+.3,z,fig,{ink,turn:f.turn,n:8})}return [[f.at(c),y,'round',w,h,.55,'wall']]}
  const shell=(f,c,y,r)=>plain(PALE,()=>{arch(f,c,y,y,r,.2,.14,10);for(let i=1;i<8;i++){const t=i*Math.PI/8;k.beam(spot(f,c,.05,y+.05),spot(f,c+Math.cos(t)*r*.92,.03,y+Math.sin(t)*r*.92),.09,.07)}block(f,c-.2,c+.2,y-.02,y+.26,.16)})
  const wedges=(f,c,y0,y1,w=.5)=>plain(PALE,()=>{const q=(a,b,t,d)=>k.polygon([spot(f,c+a,.06,y0),spot(f,c+b,.06,y0),spot(f,c+d,.06,y1),spot(f,c+t,.06,y1)]);q(-w*.35,w*.35,-w*.75,w*.75);q(w*.5,w*1.1,w*1,w*2.3);q(-w*1.1,-w*.5,-w*2.3,-w*1)})
  const pointed=(f,c,y,w,h=.85,o=.36)=>{plain(TRIM,()=>{block(f,c-w/2,c+w/2,y,y+.16,o);for(const s of [-1,1])k.beam(spot(f,c+s*w/2,o*.5,y+.18),spot(f,c,o*.5,y+h),o,.18)});loose(PALE,PLASTER,()=>k.polygon([spot(f,c-w/2+.1,.03,y+.16),spot(f,c+w/2-.1,.03,y+.16),spot(f,c,.03,y+h)]));plain(DEEP,()=>block(f,c-.24,c+.24,y-.12,y+.42,.2))}
  const bars=(f,c,y,w,h)=>loose('#33383a',IRON,()=>{for(let i=0;i<=5;i++)k.beam(spot(f,c-w/2+i*w/5,.03,y),spot(f,c-w/2+i*w/5,.03,y+h),.035,.035);for(let i=0;i<=5;i++)k.beam(spot(f,c-w/2,.03,y+i*h/5),spot(f,c+w/2,.03,y+i*h/5),.035,.035)})
  /** A great window under a round arch, with balusters before its foot. */
  const great=(f,c,w,top,rail=true)=>{if(rail)balustrade(f,c-w/2+.02,c+w/2-.02,6.75,{h:1.05,every:9,step:.27,out:.02,ink:PALE,pier:.12});plain(BARS,()=>{for(const y of [8.6,9.3,10])block(f,c-w/2,c+w/2,y,y+.05,-.2,-.26);for(const s of w>2?[-.28,.28]:[])block(f,c+s*w-.03,c+s*w+.03,7.8,top-w*.2,-.2,-.26)});return gothic(f,c,7.8,w,top-7.8,{kind:'round',ink:PALE,rim:.22})}
  /** The three windows that each end of a wing has on all its sides: tall, arched with a head over it, tall. */
  const three=(f,c,d,w=1.3)=>{
    const o=[...win(f,c-d,7.9,w,2.8,[3,5]),...win(f,c+d,7.9,w,2.8,[3,5]),...great(f,c,1.45,11.65),...win(f,c-d,14.35,w,1.3,[3,3]),...win(f,c+d,14.35,w,1.3,[3,3])]
    for(const s of [-1,1]){swag(f,c+s*d,11.65);drop(f,c+s*1.02,8.1,11.4,.3);plain(DEEP,()=>k.beam(spot(f,c+s*1.02,.1,11.4),spot(f,c+s*.3,.12,12.3),.3,.16));plain(PALE,()=>block(f,c+s*d-w*.6,c+s*d+w*.6,6.85,7.6,.06));swag(f,c+s*d,7.25,1)}
    const [x,z]=f.at(c,.16);plain(STONE,()=>{k.cone(x,z,.2,.3,11.85,12.2,8);k.cone(x,z,.3,.12,12.2,12.62,8)});bust(f,c);return o
  }
  const eyes=(f,c,y,a,b)=>{m.oval(f,c,y,a,b,{ink:PALE});loose('#33383a',IRON,()=>{for(const t of [-.4,0,.4])k.beam(spot(f,c+t*a*1.6,.05,y-b*.8),spot(f,c+t*a*1.6,.05,y+b*.8),.03,.03)})}
  const door=(f,c,w,h)=>{plain(DOOR,()=>{for(const s of [-1,1])for(const [a,b] of [[.08,.34],[.4,.64],[.7,.93]])block(f,c+s*w*.25-w*.18,c+s*w*.25+w*.18,h*a,h*b,-.2,-.3);block(f,c-w/2,c+w/2,0,h,-.27,-.32);block(f,c-.05,c+.05,0,h,-.18,-.3)})}

  item(['Garden fronts','Gartenfronten'],['The two long sides look to the side avenues. Behind the three arches of the ground floor lies a hall open to the garden, with vaults and stucco.','Die beiden langen Seiten blicken zu den Nebenalleen. Hinter den drei Bögen im Erdgeschoss liegt ein Saal zum Garten hin, mit Gewölben und Stuck.'],()=>both(long))
  item(['Wings','Flügel'],['Four corner parts of the same form stand around the middle, so that the palace has the outline of an H. Garlands, heads and busts cover the pale stone.','Vier gleiche Eckteile stehen um die Mitte, so hat das Palais den Grundriss eines H. Girlanden, Köpfe und Büsten bedecken den hellen Stein.'],()=>both(s=>both(t=>wing(s,t))))
  item(['Stair fronts','Treppenfronten'],['Double stairs lead outside the walls to the festive hall on the main floor. The front to the pond and the front to the city are almost the same.','Doppelte Treppen führen außen zum Festsaal im Hauptgeschoss. Die Front zum Teich und die Front zur Stadt sind fast gleich.'],()=>both(middle))
  item(['Open stairs','Freitreppen'],['Each flight turns three times before it reaches a door in the side of the middle part.','Jeder Lauf wendet dreimal, ehe er eine Tür in der Seite des Mittelteils erreicht.'],()=>both(s=>both(t=>stair(s,t))))
  item(['Roof','Dach'],['The high middle roof carries a railing of iron flowers. It burned in 1945 and was made anew.','Das hohe Mitteldach trägt ein Geländer aus eisernen Blüten. Es verbrannte 1945 und wurde erneuert.'],top)
  grossergartenPark({k,ground,p,data,m,item,L,own,at,box,both})

  function long(s){
    const d=s>0?'s':'n',A=W(d,-7.05,7.05,s*23.26),q=[-3.75,0,3.75].map(A.of),up=q.flatMap(c=>great(A,c,2.65,11.7)),low=q.flatMap(c=>gothic(A,c,.1,2.65,4.75,{kind:'round',ink:PALE,rim:.3}))
    for(const c of q)plain(DOOR,()=>{block(A,c-1.32,c+1.32,3.3,3.5,-.18,-.3);for(const t of [-.45,.45])block(A,c+t-.05,c+t+.05,.1,4.6,-.18,-.3);block(A,c-1.32,c+1.32,.1,.9,-.2,-.3)})
    walls(A,low,[...up,...win(A,A.of(-3.75),14.35,1.35,1.3,[3,3]),...win(A,A.of(3.75),14.35,1.35,1.3,[3,3])],q.map(c=>[c,3.3,5.2,true]));bust(A,A.of(0))
    for(const c of [-6.5,-5.62,-1.88,1.88,5.62,6.5])pil(A,A.of(c),Math.abs(c)<2?.8:.6);for(const c of [-1.88,1.88])drop(A,A.of(c),8.3,11.8,.3);for(const c of q)plain(DEEP,()=>{block(A,c-.22,c+.22,4.7,5.6,.28);block(A,c-.22,c+.22,11.6,12.5,.3)})
    // The gable with the arms, its vases and the shield held by two figures.
    const c=A.long/2;u({ink:WALL,kind:PLASTER},()=>k.polygon([spot(A,0,.12,E),spot(A,A.long,.12,E),spot(A,c,.12,20.4)]));plain(TRIM,()=>{for(const a of [-.45,A.long+.45])k.beam(spot(A,a,.3,E+.12),spot(A,c,.3,20.75),.95,.32)})
    plain(DEEP,()=>{arch(A,c,18.5,18.5,.62,.2,.24,14,0,360);block(A,c-.5,c+.5,19.2,19.5,.3);for(const t of [-1,1]){k.beam(spot(A,c+t*.9,.25,18.9),spot(A,c+t*2.3,.22,17.75),.5,.35);k.beam(spot(A,c+t*2.3,.22,17.75),spot(A,c+t*3.4,.2,17.5),.34,.3);k.beam(spot(A,c+t*3.5,.18,17.5),spot(A,c+t*5,.16,17.3),.3,.22);const [x,z]=A.at(c+t*1.5,.3);k.cone(x,z,.17,.15,18.75,19.05,7)}block(A,c-.3,c+.3,18.15,18.85,.26)})
    for(const a of [.35,A.long-.35]){const [x,z]=A.at(a,-.2);plain(PALE,()=>k.solid(arc(x,z,.45,A.turn+45,A.turn+405,4).reverse(),E,17.5));vase(x,17.5,z,1.75,{ink:STONE})}
    for(const t of [-1,1]){const f=W(t>0?'e':'w',Math.min(s*22.66,s*23.26),Math.max(s*22.66,s*23.26),t*7.05);wall(f,LOW,[],{ink:ROCK});wall(f,E,[],{y0:LOW})
      const B=W(d,Math.min(t*7.05,t*17),Math.max(t*7.05,t*17),s*22.66),o=v=>B.of(t*v),mid=o(11.95);walls(B,[...[9.65,14.25].flatMap(v=>some(B,[[o(v),1.15,1.4,2.95]],{bars:0,ink:PALE,frame:.2})),...niche(B,mid,.75,1.15,2.95,2.05)],three(B,mid,2.3),[[o(9.65),2,5.1],[o(14.25),2,5.1],[mid,1.4,4]])
      for(const v of [9.65,14.25]){bars(B,o(v),1.15,1.4,2.95);shell(B,o(v),4.32,.86)}for(const v of [16.6,15.75,7.95])pil(B,o(v),.58);drop(B,o(8.6),8.3,11.8)}
  }
  function wing(s,t){
    const X=W(t>0?'e':'w',Math.min(s*12.56,s*22.66),Math.max(s*12.56,s*22.66),t*17),c=X.long/2;walls(X,[[X.at(c),.1,'rect',1.4,2.85,.35,'dark']],three(X,c,2.2),[[c,2.3,4.7,true]])
    door(X,c,1.4,2.9);plain(PALE,()=>{for(const q of [-1,1])block(X,c+q*.92-.2,c+q*.92+.2,.1,3.1,.16);block(X,c-1.1,c+1.1,2.95,3.5,.14)});pointed(X,c,3.6,2.5,.85,.34);wedges(X,c,4.75,6.15);for(const v of [.45,1.3,X.long-1.3,X.long-.45])pil(X,v,.58);for(const v of [.88,X.long-.88])drop(X,v,8.3,11.8,.2)
    // The side towards the court has the same windows over a closed ground floor.
    const Y=W(s>0?'n':'s',Math.min(t*7.08,t*17),Math.max(t*7.08,t*17),s*12.56),y=Y.of(t*12.1);walls(Y,[],three(Y,y,2.3));wedges(Y,y,4.6,6.15);for(const v of [16.6,15.75,7.75,8.5])pil(Y,Y.of(t*v),.58)
    // Stone dormer with scrolls and a crown.
    const D=X.part(0,X.long,-1.1);plain(PALE,()=>{block(D,c-1.15,c+1.15,17,19.15,0,-2.3);for(const q of [-1,1]){block(D,c+q*.95-.2,c+q*.95+.2,17,19.1,.14);k.beam(spot(D,c+q*1.6,.05,17.25),spot(D,c+q*1.2,.05,18.3),.34,.3);const [x,z]=D.at(c+q*1.6,0);k.cone(x,z,.27,.27,17,17.4,8)}});plain(TRIM,()=>{block(D,c-1.5,c+1.5,19.15,19.38,.34,-2.4);arch(D,c,19.38,19.38,.7,.32,.24,8);block(D,c-.35,c+.35,19.4,20.35,.2);k.cone(...D.at(c,0),.45,.62,20.3,20.6,8);k.cone(...D.at(c,0),.4,.05,20.6,21,8)});loose('#363e45',DARK,()=>block(D,c-.62,c+.62,17.35,18.8,.04));plain(BARS,()=>{block(D,c-.04,c+.04,17.35,18.8,.08);for(const v of [17.8,18.3])block(D,c-.62,c+.62,v,v+.05,.08)})
    // Roof, a little steeper above than at its foot, and the pine cone on the end of its ridge.
    const e=E+.03,o=.45,P=(a,b,h)=>at(t*a,s*b,h),R=P(9.9,17.61,20.75),M=P(0,17.61,20.75),a0=P(17+o,12.56-o,e),a1=P(17+o,22.66+o,e),b0=P(0,12.56-o,e),b1=P(0,22.66+o,e);roof([[a0,a1,R],[a1,b1,M,R],[b0,a0,R,M]]);seams(a1,b1,R,M);seams(a0,b0,R,M)
    const [x,z]=L(t*9.9,s*17.61);urn(x,z,20.6);const [x2,z2]=L(t*4.4,s*22);for(const q of [0])plain(LEAD,()=>{k.cone(x2,z2,.55+q,.55,17.6,19,8);k.cone(x2,z2,.72,.3,19,19.25,8)})
  }
  function seams(a,b,c,d,step=1.1){const n=Math.round(Math.hypot(a[0]-b[0],a[2]-b[2])/step),t=(p,q,i)=>p.map((v,j)=>v+(q[j]-v)*i/n+(j===1?.03:0));plain(ROOF,()=>{for(let i=1;i<n;i++)k.beam(t(a,b,i),t(c,d,i),.05,.07)})}
  function urn(x,z,y){plain(LEAD,()=>{k.cone(x,z,.7,.2,y,y+.45,10);k.cone(x,z,.18,.2,y+.45,y+.95,8);k.cone(x,z,.3,.62,y+.95,y+1.5,10);k.cone(x,z,.62,.66,y+1.5,y+1.75,10);for(let i=0;i<3;i++)k.cone(x,z,.58-i*.13,.42-i*.13,y+1.75+i*.28,y+2.1+i*.28,9)})}
  function middle(s){
    const d=s>0?'e':'w',f=W(d,-5.5,5.5,s*10.1),c=5.5
    both(t=>{
      const g=W(d,Math.min(t*5.5,t*12.56),Math.max(t*5.5,t*12.56),s*7.08),o=v=>g.of(t*v),q=[7.45,10.9].map(o);walls(g,win(g,o(10.9),4.85,1.4,.95,[3,2]),q.flatMap(v=>[...win(g,v,7.9,1.35,2.65,[3,5]),...win(g,v,14.3,1.4,1.3,[3,3])]),[[o(10.9),1.8,9]]);for(const v of q){pointed(g,v,10.95,2.5,.85,.4);balustrade(g,v-.68,v+.68,6.8,{h:.95,every:9,step:.26,out:.08,ink:PALE,pier:.14});for(const r of [-1,1])plain(TRIM,()=>block(g,v+r*.86-.09,v+r*.86+.09,9.9,10.95,.2))}
      // The side of the middle part with the door to which the stair leads.
      const h=W(t>0?'s':'n',Math.min(s*7.08,s*10.1),Math.max(s*7.08,s*10.1),t*5.5);walls(h,[],[[h.at(h.of(s*8.1)),6.5,'rect',1.2,2.9,.35,'dark']],[],{ends:false});plain(PALE,()=>{const v=h.of(s*8.1);for(const r of [-.72,.72])block(h,v+r-.12,v+r+.12,6.5,9.5,.12);block(h,v-.95,v+.95,9.4,9.65,.22)})
      // Columns in pairs below and above, each pair with its piece of the cornice.
      const v=c+t*2.31;plain(ROCK,()=>{block(f,v-.98,v+.98,5.3,6.42,.86);block(f,v-.98,v+.98,-.2,.3,.95)});plain(PALE,()=>{block(f,v-.98,v+.98,6.75,7.75,.86);block(f,v-.92,v+.92,12.55,HIGH-.02,.82)});plain(TRIM,()=>{block(f,v-1.15,v+1.15,6.42,6.76,1.12);block(f,v-1.08,v+1.08,HIGH-.02,HIGH+.18,1);block(f,v-1.25,v+1.25,HIGH+.18,HIGH+.42,1.24);block(f,v-1.02,v+1.02,12.35,12.55,.9)})
      for(const r of [-.48,.48]){const [x,z]=f.at(v+r,.5);plain('#cdb893',()=>{k.cone(x,z,.44,.36,.3,.55,12);k.cone(x,z,.34,.29,.55,4.85,12,{under:false,over:false});k.cone(x,z,.3,.42,4.85,5.1,12);block(f,v+r-.42,v+r+.42,5.1,5.3,.92)});plain(PALE,()=>{k.cone(x,z,.38,.3,7.75,7.98,12);k.cone(x,z,.28,.235,7.98,12,12,{under:false,over:false});k.cone(x,z,.25,.36,12,12.18,10);block(f,v+r-.4,v+r+.4,12.15,12.36,.88)});drop(f,v+r,14.2,16.3,.4);plain('#6d675d',()=>k.cone(...f.at(v+r,.25),.2,.34,14,14.45,8))}
      const n=c+t*4.25;swag(f,n,11.5,1);plain(PALE,()=>block(f,n-.55,n+.55,6.9,7.6,.08));plain(DEEP,()=>{block(f,n-.42,n+.42,-.2,5.4,.12);block(f,n-.55,n+.55,5.4,5.65,.22)});for(const r of [-.85,.85])plain(PALE,()=>block(f,n+r-.2,n+r+.2,7.86,12.2,.1))
      const [x,z]=f.at(c+t*5.05,-.15);plain(PALE,()=>k.solid(arc(x,z,.5,f.turn+45,f.turn+405,4).reverse(),E,17.4));vase(x,17.4,z,1.6,{ink:STONE})
    })
    const n=[c-4.25,c+4.25];walls(f,gothic(f,c,.1,2.6,4.6,{kind:'round',ink:PALE,rim:.34}),[...great(f,c,2.6,11.85),...n.flatMap(v=>[...niche(f,v,8.05,1.1,2.6,1.85),...win(f,v,14.3,1.05,1.25,[2,3])])],[[c,3.4,5.6,true]])
    door(f,c,2.6,3.2);loose('#2f3437',IRON,()=>{for(let i=1;i<8;i++){const a=i*Math.PI/8;k.beam(spot(f,c,-.2,3.35),spot(f,c+Math.cos(a)*1.25,-.2,3.35+Math.sin(a)*1.25),.05,.05)}arch(f,c,3.35,3.35,.6,.06,-.17,10)});plain(DOOR,()=>block(f,c-1.3,c+1.3,3.18,3.36,-.12,-.3))
    // The mask over the door, the head over the window, the bust between the two pairs.
    const [x,z]=f.at(c,.2);plain(PALE,()=>{k.cone(x,z,.2,.5,4.75,5.15,9);k.cone(x,z,.5,.42,5.15,5.6,9);for(const t of [-1,1]){k.beam(spot(f,c+t*.35,.3,5.5),spot(f,c+t*.95,.2,5.95),.22,.2);k.beam(spot(f,c+t*.95,.2,5.95),spot(f,c+t*.7,.2,5),.18,.16)}block(f,c-.2,c+.2,11.75,12.5,.3)});bust(f,c,14,.85)
    // Segmental gable with the arms of Saxony between fighting figures.
    const r=6.9,y0=16.95,rise=t=>Math.sqrt(r*r-t*t)-Math.sqrt(r*r-4.75*4.75),ring=Array.from({length:13},(_,i)=>-4.75+i*9.5/12);u({ink:WALL,kind:PLASTER},()=>k.polygon(ring.map(t=>spot(f,c+t,.3,y0+rise(t)))));plain(TRIM,()=>{for(let i=1;i<13;i++)k.beam(spot(f,c+ring[i-1]*1.03,.45,y0+rise(ring[i-1])+.1),spot(f,c+ring[i]*1.03,.45,y0+rise(ring[i])+.1),.95,.28);block(f,c-4.9,c+4.9,E-.05,E+.12,.9)})
    plain(STONE,()=>{block(f,c-.55,c+.55,17.25,18.4,.5);k.cone(...f.at(c,.45),.62,.4,18.35,18.75,8);both(t=>{k.beam(spot(f,c+t*.8,.45,18.2),spot(f,c+t*2.2,.42,17.5),.5,.4);k.beam(spot(f,c+t*2.2,.42,17.5),spot(f,c+t*3.7,.4,17.3),.34,.32);k.cone(...f.at(c+t*1.15,.5),.2,.16,18.25,18.6,7);k.beam(spot(f,c+t*1.4,.45,17.9),spot(f,c+t*2.5,.4,18.25),.16,.16)})})
    // Roof behind the gable.
    const q=Array.from({length:9},(_,i)=>{const v=-5.8+i*1.45;return [v,17.02+3.75*Math.cos(v/5.8*Math.PI/2)]});roof(q.slice(1).map(([v,h],i)=>{const [w,g]=q[i],e=(b,y,back)=>at(s*(back?1:10),b,y);return [e(w,g),e(v,h),e(v,h,1),e(w,g,1)]}))
  }
  /** One of the four stairs: up beside the court, along the wing, back along the core to the door. */
  function stair(s,t){
    const P=(a,b)=>L(s*a,t*b),put=(a,b,c,d,y0,y1,ink=ROCK,kind=ASHLAR)=>{const q=[P(a,c),P(b,c),P(b,d),P(a,d)];u({ink,kind},()=>k.solid(s*t>0?q.reverse():q,y0,y1))},tread='#a89c86'
    for(let i=0;i<14;i++){const b=4.9+i*.346;put(13.4,15.4,b,b+.36,-.2,(i+1)*.164,tread,PAVING)}put(13.4,15.4,9.74,12.56,-.2,2.3)
    for(let i=0;i<13;i++){const a=13.4-i*.346;put(a-.36,a,9.9,12.56,-.2,2.3+(i+1)*.162,tread,PAVING)}put(7.08,8.95,9.7,12.56,-.2,4.42)
    for(let i=0;i<12;i++){const b=9.7-i*.29;put(7.08,8.95,b-.3,b,Math.max(3.55,3.4+i*.17),4.42+(i+1)*.173,tread,PAVING)}put(7.08,8.95,5.5,6.24,5.6,6.5)
    // Below the upper flight: the wall with its niche and two oval windows.
    const f=W(s>0?'e':'w',Math.min(t*5.5,t*9.75),Math.max(t*5.5,t*9.75),s*8.95),o=v=>f.of(t*v),line=[[o(9.75),4.3],[o(9.7),4.3],[o(6.2),6.3],[o(5.5),6.3]].sort((a,b)=>b[0]-a[0]);u({ink:ROCK,kind:PLASTER},()=>front(k,f,[[0,-.3],[f.long,-.3],...line.filter((q,i)=>!i||q[0]!==line[i-1][0])],niche(f,o(7.85),.1,1.15,3.1,0)));joints(f,[[o(7.85),1.4,3.4]]);for(const v of [6.65,9.05])eyes(f,o(v),2.05,.3,.45)
    // The outer wall of the landing, the pier at the foot and the coping.
    const g=W(s>0?'e':'w',Math.min(t*4.9,t*12.56),Math.max(t*4.9,t*12.56),s*15.43),e=[[g.of(t*4.9),.1],[g.of(t*9.74),2.32],[g.of(t*12.56),2.32]].sort((a,b)=>a[0]-b[0]);u({ink:ROCK,kind:ASHLAR},()=>front(k,g,[[0,-.3],[g.long,-.3],...e.slice().reverse().filter(q=>q[1]>0)]));plain(TRIM,()=>{for(let i=1;i<3;i++)k.beam(spot(g,e[i-1][0],-.05,e[i-1][1]+.05),spot(g,e[i][0],-.05,e[i][1]+.05),.4,.16)});put(13.25,15.55,4,4.85,-.2,1);put(13.15,15.65,3.9,4.95,1,1.18,TRIM,PLAIN)
    // Railings.
    const rail=(...list)=>loose('#3c4144',IRON,()=>{for(let i=1;i<list.length;i++){const [a,b,y]=list[i-1],[c,d,z]=list[i],n=Math.max(1,Math.round(Math.hypot(a-c,b-d)/.75)),q=(j,h)=>{const [x,w]=P(a+(c-a)*j/n,b+(d-b)*j/n);return [x,y+(z-y)*j/n+h,w]};for(const h of [.3,.6,.98])k.beam(q(0,h),q(n,h),.045,.045);for(let j=0;j<=n;j++){k.beam(q(j,0),q(j,1.02),.05,.05);const [x,yy,w]=q(j,1.02);k.cone(x,w,.06,.02,yy,yy+.12,5)}}})
    rail([15.3,5,.16],[15.3,9.74,2.3],[15.3,12.4,2.3]);rail([13.5,5,.16],[13.5,9.8,2.3],[8.9,9.8,4.42],[8.9,6.3,6.5],[8.9,5.55,6.5])
  }
  function top(){
    // Middle roof with a flatter foot, a dark band under the ridge and the railing on it.
    both(s=>{const e=[at(s*7.55,-15,17.02),at(s*7.55,15,17.02)],a=[at(s*5.9,-17.6,18.55),at(s*5.9,17.6,18.55)],b=[at(s*.7,-17.6,22),at(s*.7,17.6,22)];roof([[e[0],e[1],a[1],a[0]],[a[0],a[1],b[1],b[0]]]);seams(e[0],e[1],a[0],a[1]);seams(a[0],a[1],b[0],b[1]);plain(LEAD,()=>k.beam(at(s*1.15,-17,21.75),at(s*1.15,17,21.75),.22,.3))
      // Behind the gables of the garden fronts.
      const r=[at(0,s*17.6,20.95),at(0,s*23.4,20.55)];roof([[at(7.4,s*17.6,17.05),at(7.4,s*23.4,17.05),r[1],r[0]],[at(-7.4,s*17.6,17.05),at(-7.4,s*23.4,17.05),r[1],r[0]],[at(-5.9,s*17.6,18.55),at(5.9,s*17.6,18.55),at(.7,s*17.6,22),at(-.7,s*17.6,22)]]);
      // Dormers over the windows of the core.
      const f=W(s>0?'e':'w',-12.56,12.56,s*6.9);for(const v of [-10.9,-7.45,7.45,10.9]){const c=f.of(v);plain(PALE,()=>{block(f,c-.62,c+.62,17.95,19.25,0,-1.9);arch(f,c,19.05,19.05,.38,.24,.1,8);block(f,c-.78,c+.78,19.2,19.35,.16,-2)});loose('#363e45',DARK,()=>block(f,c-.36,c+.36,18.1,19.1,.03));plain(BARS,()=>{block(f,c-.03,c+.03,18.1,19.1,.06);block(f,c-.36,c+.36,18.6,18.65,.06)});plain(LEAD,()=>{k.cone(...f.at(c,-.9),.7,.35,19.35,19.75,8);k.cone(...f.at(c,-3.9),.24,.24,21,21.4,8)})}
      // The tall stone pillars at both ends of the railing.
      const [x,z]=L(0,s*15.9),g=frame(x,z,32);u({ink:PALE,kind:ASHLAR,loose:'roof'},()=>k.box(g,1.2,1.05,21.2,24.9));plain(TRIM,()=>{k.box(g,1.5,1.35,22,22.4);k.box(g,1.45,1.3,24.7,25);for(const y of [23,23.5,24])k.box(g,1.26,.45,y,y+.35);k.cone(x,z,.62,.42,25,25.4,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+.56,c=[x+Math.cos(a)*.4,z+Math.sin(a)*.4];k.cone(...c,.16,.3,25.3,25.75,6);k.cone(...c,.3,.1,25.75,26.1,6)}});plain(LEAD,()=>{k.cone(x,z,.3,.24,25.4,26.5,8);k.cone(x,z,.24,.5,26.5,26.9,8);k.cone(x,z,.5,.42,26.9,27.2,8);k.cone(x,z,.42,.1,27.2,27.75,8)})})
    u({ink:LEAD,kind:SLATE,loose:'roof'},()=>k.lid(box(-.75,.75,-17.6,17.6).reverse(),22.02))
    const GREEN='#5a5f5e';both(s=>{const f=W(s>0?'e':'w',-15.3,15.3,s*.62);loose(GREEN,IRON,()=>{for(const y of [22.1,23.2])block(f,0,f.long,y,y+.12,.05,-.05);for(let i=0;i<8;i++){const a=i*3.825+.3,w=3.225/3;for(let j=0;j<3;j++){const c=a+w*(j+.5),r=.4;for(let q=0;q<6;q++){const t=q*Math.PI/3,n=t+Math.PI/3;k.beam(spot(f,c+Math.cos(t)*r,0,22.72+Math.sin(t)*r),spot(f,c+Math.cos(n)*r,0,22.72+Math.sin(n)*r),.07,.07)}k.beam(spot(f,c,0,22.2),spot(f,c,0,23.2),.05,.05);k.beam(spot(f,c-w/2,0,22.72),spot(f,c-r,0,22.72),.05,.05);k.beam(spot(f,c+r,0,22.72),spot(f,c+w/2,0,22.72),.05,.05)}}})})
    for(let i=-3;i<=3;i++){const [x,z]=L(0,i*3.825),g=frame(x,z,122);plain(LEAD,()=>k.box(g,1.4,.5,22,23.4));if(!i){m.figure(x,23.4,z,2.3,{ink:STONE,turn:122,arm:true,n:9});continue}plain('#4a4a49',()=>{k.cone(x,z,.09,.09,23.4,23.9,6);k.cone(x,z,.22,.3,23.85,24.15,8);k.cone(x,z,.16,.24,24.15,24.7,8);for(let j=0;j<6;j++){const a=j*Math.PI/3,o=(r,y)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];k.beam(o(.12,24.2),o(.5,24.65),.16,.08);k.beam(o(.5,24.65),o(.62,24.5),.12,.08)}k.cone(x,z,.24,.05,24.7,25.1,8)})}
  }
}

export const castle=surveyed({
  id:'grossergarten',region:'grossergarten',name:['Great Garden of Dresden','Großer Garten Dresden'],city:['#dresden-city-3d?year=1930&at=13.7629,51.0379',['In Dresden around 1930, in 3D','In Dresden um 1930, in 3D']],place:['Germany','Deutschland'],spot:[13.76286,51.03785],zero:113.85,survey:170,park:250,reach:170,office:'sn',more,
  sun:[165,44],lawns:STATUES,soil:{uGrass:'#587339',uDry:'#5f7a3d',uSoil:'#6d7c48',uPath:'#c4b18d',uRock:'#8f8a7f',uTree:'#3a5230'},
  look:{loose:true,wall:['#e6dcc6',PLASTER],roof:['#5f6266',SLATE],chimneys:false,openings:(k,ground,data)=>{for(const b of data){const q=b.foot[0];if(!q)continue;const x=q.reduce((n,o)=>n+o[0]/q.length,0),z=q.reduce((n,o)=>n+o[1]/q.length,0);if(Math.hypot(x,z)<30||[...HOUSES,[59.9,155.2]].some(h=>Math.hypot(x-h[0],z-h[1])<9))b.skip=true}return []}},
  home:[at(0,0,9),142,15,125],mini:{view:[at(0,0,8),150,22,95],foot:0},table:[...L(0,0),48,140],
  about:['Outline, eaves and ridges of the palace come from the official 3D survey of Saxony, ground, lawns and trees from its laser scan and aerial picture, ways, waters and houses around the park also from OpenStreetMap. The palace, the cavaliers\' houses, the statues and the fountains are drawn by hand after about 40 photographs. Figures and ornament are simplified. Estimated are the courtyard sides of the wings, the backs of the cavaliers\' houses, the depth of the stairs and the size of the mosaic fountain. Zoo, botanical garden and the town are plain boxes, the rooms are not shown. Since 2024 at the latest scaffolding has stood around the palace; it is left out.','Umriss, Traufen und Firste des Palais stammen aus der amtlichen 3D-Vermessung von Sachsen, Gelände, Rasen und Bäume aus ihrem Laserscan und Luftbild, Wege, Gewässer und Häuser um den Park auch aus OpenStreetMap. Palais, Kavaliershäuser, Statuen und Brunnen sind von Hand nach etwa 40 Fotografien gezeichnet. Figuren und Schmuck sind vereinfacht. Geschätzt sind die Hofseiten der Flügel, die Rückseiten der Kavaliershäuser, die Tiefe der Treppen und die Größe des Mosaikbrunnens. Zoo, Botanischer Garten und Stadt sind einfache Kästen, die Räume sind nicht gezeigt. Spätestens seit 2024 steht ein Gerüst um das Palais, es ist weggelassen.'],
  stages:[[2025,['Today','Heute'],['The palace, burned out in 1945 and rebuilt over decades, in a park of about 150 hectares.','Das Palais, 1945 ausgebrannt und über Jahrzehnte wiederaufgebaut, in einem Park von rund 150 Hektar.']]],
  sights:[[['Pond front','Teichseite'],at(8,0,10),122,7,62],[['Stairs and hall','Treppen und Saal'],at(11,4,8),104,9,27],[['Garden front','Gartenfront'],at(0,22,10),212,6,50],[['Palace over the pond','Palais über dem Teich'],[78,8,49],122,5,175],[['Main avenue','Hauptallee'],[-290,7,-182],302,3,150],
    [['Flower beds','Blumenbeete'],[-75,2,-47],302,30,120],[['Time abducts Beauty','Die Zeit entführt die Schönheit'],[-121,4,-76],302,10,17],[['Cavaliers\' houses','Kavaliershäuser'],[-19,5,-85],185,12,36],[['Centaurs','Kentauren'],[-226,4.3,-150],60,8,9],[['Mosaic fountain','Mosaikbrunnen'],[-624,2.6,-304],35,12,13],[['Park railway','Parkeisenbahn'],[72,2,444],140,9,25],[['Whole garden','Der ganze Garten'],[-20,0,40],205,33,1150]],
  story:[
    ['In 1676 Elector Johann Georg II had a pleasure garden begun outside the city walls. Johann Georg Starcke designed the summer palace in its middle, built from 1678 to 1683. It counts as the first great building of the Baroque in Saxony.','1676 ließ Kurfürst Johann Georg II. vor den Mauern der Stadt einen Lustgarten beginnen. Johann Georg Starcke entwarf das Sommerpalais in seiner Mitte, gebaut von 1678 bis 1683. Es gilt als der erste große Barockbau in Sachsen.'],
    ['From 1683 Johann Friedrich Karcher turned the garden into a French park with straight avenues that cross at the palace. Augustus the Strong gave feasts here and set up marble statues between the trees.','Ab 1683 machte Johann Friedrich Karcher aus dem Garten einen französischen Park mit geraden Alleen, die sich am Palais kreuzen. August der Starke feierte hier Feste und stellte Marmorstatuen zwischen den Bäumen auf.'],
    ['After the battle of 1813 the Russian governor Repnin-Volkonsky opened the park to everyone. In the 19th century lakes and winding paths were added, the zoo in 1861 and the botanical garden from 1889.','Nach der Schlacht von 1813 öffnete der russische Gouverneur Repnin-Wolkonski den Park für alle. Im 19. Jahrhundert kamen Seen und geschwungene Wege hinzu, 1861 der Zoo und ab 1889 der Botanische Garten.'],
    ['In February 1945 the palace burned out. Its walls were secured and the roof was built anew; work on the inside still goes on. Since 1950 a park railway has run through the garden.','Im Februar 1945 brannte das Palais aus. Die Mauern wurden gesichert, das Dach neu gebaut, im Inneren dauert die Arbeit an. Seit 1950 fährt eine Parkeisenbahn durch den Garten.']],
  sources:[['State Palaces, Castles and Gardens of Saxony: Great Garden of Dresden (German)','https://wissen.schloesserland-sachsen.de/haus-garten/grosser-garten-desden/'],['Historisches Sachsen: The Great Garden (German)','https://www.historisches-sachsen.net/garten.htm']]
})
