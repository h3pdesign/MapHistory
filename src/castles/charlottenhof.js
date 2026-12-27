import {surveyed} from './survey.js'
import {arc,ASHLAR,BRICK,frame,GLASS,grow,LEAVES,PAVING,PLAIN,PLASTER,WATER} from './kit.js'
import {drum,face,facesOf,mason} from './facade.js'

// Drawn by hand after photographs, on lines and heights read from the survey and the aerial picture.
// P(u, v): metres from the middle of the house, u to the garden in the east, v to the south.
const TURN=-7.4,T=TURN/57.2958,C=Math.cos(T),S=Math.sin(T),P=(u,v)=>[-12+u*C-v*S,71.6+u*S+v*C],ALONG=90+TURN
const WALL='#e4dac1',FOOT='#dbd0b6',TRIM='#efe8d6',STONE='#cfc6b2',ROOF='#9db0ab',BLUE='#9dbfd1',WHITE='#f0eee6',SAND='#d3c4a7',MARBLE='#dfdcd3',BRONZE='#3f4c42',IVY='#53722f'
const HIGH=1.1,LOW=-1.6
const story=(name,text)=>({item:{name,text}}),box=(u0,v0,u1,v1)=>[[u0,v1],[u1,v1],[u1,v0],[u0,v0]].map(q=>P(...q))
/** The front that looks to n (0 north, 90 east, as on the plan), at the line c from a to b, with the place of u or v on it. */
const front=(n,c,a,b)=>{const f=n===180?face(P(a,c),P(b,c)):n===0?face(P(b,c),P(a,c)):n===90?face(P(c,b),P(c,a)):face(P(c,a),P(c,b));f.on=w=>n===180||n===270?w-a:b-w;return f}
/** Part of a circle: angles as on the plan, 0 north, 90 east. */
const round=(u,v,r,a=0,b=360,n)=>arc(...P(u,v),r,a+TURN,b+TURN,n)
const local=(x,z)=>[(x+12)*C+(z-71.6)*S,-(x+12)*S+(z-71.6)*C]

function more(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:ROOF}),{block,loose,figure}=m,spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  // The channels and pools of the map are drawn below.
  if(data.around)data.around.lines=data.around.lines.filter(([,ring])=>!ring.some(q=>{const [u,v]=local(...q);return u>13&&u<49&&Math.abs(v)<3}))
  if(data.around)data.around.areas=data.around.areas.filter(([,[ring]])=>{const n=ring.length,[u,v]=local(ring.reduce((a,q)=>a+q[0]/n,0),ring.reduce((a,q)=>a+q[1]/n,0));return !(u>-12&&u<64&&v>-42&&v<18)})
  const wall=(ring,y0,y1,openings=[],ink=WALL,kind=PLASTER,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings,...o})),bar=(f,a,b,y0,y1,o,ink=TRIM,o0)=>loose(ink,PLAIN,()=>block(f,a,b,y0,y1,o,o0))
  const slab=(ring,y,ink=SAND,kind=PAVING,deep=2.6)=>k.using({ink,kind,loose:true},()=>k.solid(ring,y-deep,y,{under:false}))
  /** Panes with a white cross, one bar higher up. */
  const cross=(f,u,y,w,h,n=2,at=[.36,.68],o=-.12)=>loose(WHITE,PLAIN,()=>{for(let i=0;i<=n;i++){const c=u-w/2+i*w/n;block(f,Math.max(u-w/2,c-.05),Math.min(u+w/2,c+.05),y,y+h,o,-.24)}for(const t of [0,...at,1])block(f,u-w/2,u+w/2,Math.max(y,y+h*t-.05),Math.min(y+h,y+h*t+.05),o,-.24)})
  /** Blue and white shutters, closed over the window or folded back beside it. */
  function shutter(f,u,y,w,h){loose(BLUE,PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h,.07,-.05));loose(WHITE,PLAIN,()=>{const n=Math.round(h/.2);for(let i=0;i<n;i++)block(f,u-w/2+.05,u+w/2-.05,y+(i+.55)*h/n,y+(i+.98)*h/n,.09,.05)})}
  function window(f,u,y,w,h,{open=true,lid=true}={}){
    loose(TRIM,PLAIN,()=>{for(const [a,b] of [[-w/2-.12,-w/2],[w/2,w/2+.12]])block(f,u+a,u+b,y,y+h,.05);block(f,u-w/2-.12,u+w/2+.12,y+h,y+h+.12,.06);if(lid){block(f,u-w/2-.3,u+w/2+.3,y+h+.36,y+h+.44,.12);block(f,u-w/2-.36,u+w/2+.36,y+h+.44,y+h+.54,.2)}})
    if(open){for(const s of [-1,1])shutter(f,u+s*(w*.75+.14),y,w*.48,h);cross(f,u,y,w,h);return [f.at(u),y,'rect',w,h,.3,'pane']}
    for(const s of [-1,1])shutter(f,u+s*w*.25,y,w*.48,h);return null
  }
  const small=(f,u,y=-.55,w=1,h=1.15)=>{cross(f,u,y,w,h,2,[.5]);return [f.at(u),y,'rect',w,h,.32,'pane']}
  const cornice=(f,y,h=.42,o=.34,a=0,b=f.long,e=o)=>loose(TRIM,PLAIN,()=>{block(f,a-e*.35,b+e*.35,y,y+h*.4,o*.35);block(f,a-e,b+e,y+h*.4,y+h,o,-.1,o*.65)})
  const wreath=(f,u,y,r=.27)=>loose(TRIM,PLAIN,()=>{for(let i=0;i<10;i++){const q=t=>spot(f,u+Math.cos(t*Math.PI/5)*r,.05,y+Math.sin(t*Math.PI/5)*r);k.beam(q(i),q(i+1),.1,.1)}})
  /** Leaves on a beam or a pier, uneven. */
  const vines=(a,b,n,r=.5,drop=0)=>k.using({ink:IVY,kind:LEAVES,loose:true},()=>{for(let i=0;i<n;i++){const t=(i+.5)/n,s=r*(.7+((i*7)%5)*.13),x=a[0]+(b[0]-a[0])*t+Math.sin(i*2.7)*r*.4,z=a[2]+(b[2]-a[2])*t+Math.cos(i*3.9)*r*.4,y=a[1]+(b[1]-a[1])*t-drop*((i*3)%4)/4;k.cone(x,z,s*.5,s,y-s*.5,y,6,{under:false});k.cone(x,z,s,s*.3,y,y+s*.5,6)}})
  const [N0,N1,S0,S1]=[-13.3,-4.9,4.9,13.5],[A,B]=[-7.5,6.1]

  // ------------------------------------------------------------------ The two sides of the house
  k.using(story(['Crown prince\'s house','Haus des Kronprinzen'],['Karl Friedrich Schinkel turned a plain farmhouse into a Roman villa for Crown Prince Frederick William and his wife Elisabeth from 1826 to 1829. It has only ten rooms. The blue and white shutters recall her home, Bavaria.','Karl Friedrich Schinkel machte von 1826 bis 1829 aus einem schlichten Gutshaus eine römische Villa für Kronprinz Friedrich Wilhelm und seine Frau Elisabeth. Sie hat nur zehn Zimmer. Die weiß-blauen Läden erinnern an ihre Heimat Bayern.']),()=>{
    for(const s of [-1,1]){
      const v0=s<0?N0:S0,v1=s<0?N1:S1,open=[],put=q=>q&&open.push(q),ring=box(A,v0,B,v1),W=front(270,A,v0,v1),E=front(90,B,v0,v1),X=front(s<0?0:180,s<0?v0:v1,A,B)
      for(const d of [1.4,4.1,6.9]){const v=s<0?v0+d:v1-d;put(window(W,W.on(v),1.95,1.05,2.35,{open:d===4.1}));put(small(W,W.on(v)));if(s<0||d>4){put(window(E,E.on(v),1.95,1.05,2.35,{open:false}));put(small(E,E.on(v)))}}
      for(const u of s<0?[-6,4.55]:[-5.6,-.7,4.2]){put(window(X,X.on(u),1.95,1.1,2.35));put(small(X,X.on(u)))}
      wall(ring,1.35,5.35,open.filter(o=>o[1]>1));wall(grow(ring,.12),-3,1.35,open.filter(o=>o[1]<1),FOOT,ASHLAR)
      for(const f of [W,E,X]){bar(f,-.2,f.long+.2,1.28,1.5,.24);bar(f,-.15,f.long+.15,-3,-1.1,.2,STONE);cornice(f,5.3,.42,.32);loose(FOOT,PLAIN,()=>{for(const q of [.12,f.long-.12])block(f,q-.12,q+.12,-2,1.3,.02,-.1,.3)})}
      wall(ring,5.7,6.35);for(const f of [W,E,X])bar(f,-.05,f.long+.05,6.35,6.45,.06,STONE,-.35)
      k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P((A+B)/2,(v0+v1)/2),ALONG),B-A-.6,v1-v0-.6,6.3,.55,{hip:3.6,over:0}))
      // Chimneys.
      const [x,z]=P(s<0?-1.4:.1,s<0?-10:7.4),g=frame(x,z,s<0?ALONG:TURN);if(s>0){k.using({ink:'#c09a7c',kind:BRICK},()=>k.box(g,2.5,1,6.2,8.1));loose(STONE,PLAIN,()=>{k.box(g,2.7,1.2,8.1,8.25);for(const d of [-.8,0,.8]){const [a,b]=P(.1,7.4+d);k.box(frame(a,b,TURN),.35,.4,8.25,8.5)}})}
      else for(const d of [-1.2,0,.9]){const [a,b]=P(-1.4+d,-10+(d?.6:0)),h=d?7.5:8.2,q=frame(a,b,ALONG);k.using({ink:'#94796a',kind:BRICK},()=>k.box(q,.62,.62,6.2,h));loose('#4c4a48',PLAIN,()=>{for(const e of [-.24,.24])k.box(frame(...P(-1.4+d+e,-10+(d?.6:0)),ALONG),.1,.6,h,h+.35);k.box(q,.75,.75,h+.35,h+.45)})}
    }
    // The round bay of the bedroom, decorated like a tent.
    const r=3.15,c=[-.7,N0+.35],flats=[-52,0,52].map(a=>[a+TURN,2.2]),ring=(R,n=36)=>drum(...P(...c),R,flats,n),open=[];for(const a of [-52,0,52]){const at=R=>{const b=(a+TURN)/57.2958,h=Math.sqrt(R*R-1.21),[x,z]=P(...c),q=[x+Math.sin(b)*h,z-Math.cos(b)*h],d=[-Math.cos(b)*1.1,-Math.sin(b)*1.1];return face([q[0]-d[0],q[1]-d[1]],[q[0]+d[0],q[1]+d[1]])};open.push(window(at(r),1.1,1.95,1.05,2.35),small(at(r+.12),1.1))}
    wall(ring(r),1.35,5.35,open.filter(o=>o[1]>1));wall(ring(r+.12),-3,1.35,open.filter(o=>o[1]<1),FOOT,ASHLAR);wall(ring(r),5.7,6.35)
    loose(TRIM,PLAIN,()=>{const q=ring(r),l=k.lengthOf(q);k.band(q,0,l,-.05,.24,1.28,1.5);k.band(q,0,l,-.05,.12,5.3,5.47);k.band(q,0,l,-.05,.32,5.47,5.72);k.band(q,0,l,-.3,.06,6.35,6.45)});k.using({ink:ROOF,kind:PLAIN},()=>k.lid(ring(r-.2),6.36))
  })

  // ------------------------------------------------------------------ The temple across the house
  k.using(story(['Temple front','Tempelfront'],['Four Doric columns carry the gable towards the garden. The crown prince himself drew many sketches for the house, which he called Siam, the land of the free.','Vier dorische Säulen tragen den Giebel zum Garten. Der Kronprinz zeichnete selbst viele Skizzen für das Haus, das er Siam nannte, das Land der Freien.']),()=>{
    const [u0,u1,v0,v1]=[-9.6,9.95,-4.95,4.95],W=front(270,u0,v0,v1),E=front(90,u1,v0,v1),c=W.long/2
    wall(box(u0,v0,6.6,v1),-3,5.25,[]);wall(box(u0,v0,u1,v1),5.25,6.9);const base=front(90,9.95,v0,v1);slab(box(6.4,v0-.1,10.2,v1+.1),1.45,STONE,PAVING,3);for(let i=0;i<2;i++)bar(base,.8,base.long-.8,.6,1.3-i*.16,.55+i*.34,STONE)
    for(const [n,q] of [[0,v0],[180,v1]]){const f=front(n,q,u0,u1);bar(f,0,f.long,5.2,5.4,.1);cornice(f,6.55,.42,.42);bar(f,0,f.long,5.95,6.03,.08);const g=front(n,q,u0,6.6);bar(g,-.1,g.long+.1,1.28,1.5,.16)}
    // Doric columns with a painted hall behind them.
    for(const d of [-1,-1/3,1/3,1]){const [x,z]=P(9.35,d*4.35);loose(STONE,PLAIN,()=>{k.cone(x,z,.46,.38,1.45,4.75,16,{under:false});for(let i=0;i<16;i++){const a=i*Math.PI/8;k.beam([x+Math.sin(a)*.465,1.45,z-Math.cos(a)*.465],[x+Math.sin(a)*.385,4.72,z-Math.cos(a)*.385],.05,.05)}k.cone(x,z,.38,.58,4.75,5,16);k.box(frame(x,z,TURN),1.2,1.2,5,5.25)})}
    const back=front(90,6.6,v0,v1);loose('#6d82a6',PLAIN,()=>block(back,.15,back.long-.15,1.45,5.2,.04));loose('#3d4f70',PLAIN,()=>block(back,.15,back.long-.15,4.5,5.1,.06));loose('#c9b58c',PLAIN,()=>{for(let i=0;i<11;i++){const u=.7+i*.85;for(let j=0;j<6;j++){const q=t=>spot(back,u+Math.cos(t*Math.PI/3)*.2,.08,4.8+Math.sin(t*Math.PI/3)*.2);k.beam(q(j),q(j+1),.05,.04)}}for(const y of [4.45,5.08])block(back,.15,back.long-.15,y,y+.06,.09)})
    for(const d of [-3.1,0,3.1]){const u=back.long/2+d;loose('#c9c2ae',PLAIN,()=>{block(back,u-.95,u-.75,1.45,4.2,.12);block(back,u+.75,u+.95,1.45,4.2,.12);block(back,u-1,u+1,4.2,4.42,.16)});loose('#20262c',GLASS,()=>k.polygon([[-.75,1.47],[.75,1.47],[.75,4.2],[-.75,4.2]].map(([a,b])=>spot(back,u+a,.06,b))));loose('#6d6250',PLAIN,()=>{for(const a of [-.75,-.04,.67])block(back,u+a,u+a+.08,1.47,4.2,.1);for(const y of [1.47,2.4,3.3,4.12])block(back,u-.75,u+.75,y,y+.08,.1)})}
    for(const s of [-1,1]){wall(box(6.5,s<0?-4.95:4.45,8.75,s<0?-4.45:4.95),1.3,5.25)}
    // Beam with wreaths, gable, and leaves on its corners.
    for(const f of [W,E]){
      bar(f,-.05,f.long+.05,5.2,5.42,.1);for(const t of [-.4,-.135,.135,.4])wreath(f,c+t*f.long,6.22);loose(TRIM,PLAIN,()=>{for(let u=.1;u<f.long;u+=.24)block(f,u,u+.12,5.86,5.95,.09)});bar(f,0,f.long,5.95,6.03,.1)
      cornice(f,6.55,.42,.42);wall([f.at(.1,-.05),f.at(f.long-.1,-.05),f.at(f.long-.1,-.5),f.at(.1,-.5)],6.9,6.96)
      k.using({ink:WALL,kind:PLASTER},()=>k.polygon([spot(f,0,.02,6.95),spot(f,f.long,.02,6.95),spot(f,c,.02,8.35)]))
      loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*(c+.45),.18,6.98),spot(f,c,.18,8.5),.5,.22)});for(const [u,y,r] of [[c,8.5,.42],[-.25,7.1,.27],[f.long+.25,7.1,.27]])loose(MARBLE,PLAIN,()=>{const h=spot(f,u,.12,y);k.box(frame(h[0],h[2],f.turn),r*.8,r*.7,y-.08,y+.12);for(let i=0;i<5;i++){const a=(i-2)*.5;k.beam([h[0],y+.1,h[2]],spot(f,u+Math.sin(a)*r*.75,.12,y+.12+Math.cos(a)*r*1.25),r*.3,r*.26)}})
    }
    k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P((u0+u1)/2,0),ALONG),u1-u0+.3,9.9,6.98,1.45,{over:.42}));loose('#8b9d98',PLAIN,()=>{for(let i=0;i<19;i++)for(const s of [-1,1]){const u=u0+.6+i*1.03,[a,b]=P(u,s*5.1),[d,e]=P(u,0);k.beam([a,7.18,b],[d,8.66,e],.06,.08)}})
    // The tall door to the west between benches and bronze stags.
    bar(W,c-1.75,c-1.15,-1.1,4.15,.2,STONE);bar(W,c+1.15,c+1.75,-1.1,4.15,.2,STONE);bar(W,c-1.75,c+1.75,4.05,4.5,.2,STONE);bar(W,c-1.8,c+1.8,4.5,5,.14,TRIM);bar(W,c-2,c+2,5,5.18,.34,TRIM);loose(STONE,PLAIN,()=>{for(let i=0;i<9;i++){const u=c-1.5+i*.375;for(let j=0;j<5;j++){const q=t=>spot(W,u+Math.cos(t*Math.PI/2.5)*.13,.17,4.75+Math.sin(t*Math.PI/2.5)*.13);k.beam(q(j),q(j+1),.05,.05)}}})
    loose('#2a3035',GLASS,()=>k.polygon([[-1.15,-1.1],[1.15,-1.1],[1.15,4.05],[-1.15,4.05]].map(([a,b])=>spot(W,c+a,.02,b))));loose(TRIM,PLAIN,()=>{block(W,c-.14,c+.14,-1.1,4.05,.12);block(W,c-1.15,c+1.15,2.15,2.4,.14);for(const s of [-1,1])for(let i=1;i<3;i++){block(W,c+s*.65-.5+i/3-.02,c+s*.65-.5+i/3+.02,2.4,4.05,.05);block(W,c+s*.65-.5,c+s*.65+.5,2.4+i*.55-.02,2.4+i*.55+.02,.05)}});bar(W,c+.2,c+1.1,-1.1,2.15,.06,'#a39a86');bar(W,c-1.1,c-.2,-1.1,2.15,.06,'#a39a86')
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(-12,-3.6,-9.5,3.6),-3,-1.1);k.solid(box(-12.4,-3.6,-11.9,3.6),-3,-1.27);k.solid(box(-12.8,-3.6,-12.3,3.6),-3,-1.44)})
    for(const s of [-1,1]){const [x,z]=P(-11.6,s*4.4),g=frame(x,z,TURN);loose(STONE,PLAIN,()=>{k.box(g,1.5,1.7,-3,-.1);k.box(g,1.7,1.9,-.1,.05);const w=frame(...P(-10.2,s*3.25),ALONG);k.box(w,1.2,.5,-1.1,-.65);k.box(w,1.4,.6,-.65,-.55)})
      loose(BRONZE,PLAIN,()=>{const q=(a,b,o=0)=>{const [h,j]=P(-11.6+o,s*4.4+a*s);return [h,.05+b,j]};k.beam(q(-.45,.78),q(.4,.84),.24,.3);for(const [a,o] of [[-.42,-.08],[-.42,.08],[.36,-.08],[.36,.08]])k.beam(q(a,.75,o),q(a+(a<0?-.06:.05),0,o),.07);k.beam(q(.38,.88),q(.6,1.28),.13,.15);k.beam(q(.56,1.3),q(.82,1.22),.12);for(const o of [-1,1]){k.beam(q(.58,1.36,o*.04),q(.5,1.72,o*.22),.04);k.beam(q(.54,1.55,o*.13),q(.72,1.72,o*.2),.035)}k.beam(q(-.48,.82),q(-.56,.68),.06)})}
  })

  // ------------------------------------------------------------------ The arbour on the terrace
  k.using(story(['Arbour','Pergola'],['A walk of 13 pairs of white piers, covered with vines, leads from the house to the stone bench at the other end of the garden.','Ein Gang aus 13 weißen Pfeilerpaaren, mit Wein bewachsen, führt vom Haus zur steinernen Bank am anderen Ende des Gartens.']),()=>{
    // The small room before it.
    const R=box(6,9.6,10.2,13.5),E=front(90,10.2,9.6,13.5),N=front(0,9.6,6,10.2),Z=front(180,13.5,6,10.2);wall(R,-3,4.4,[[E.at(E.long/2),1.35,'rect',2.1,2.6,.5,'dark'],[Z.at(2.4),2,'rect',2.2,1.9,.25,'pane'],[N.at(1.7),2,'rect',2,1.9,.25,'pane']]);for(const f of [E,N,Z]){cornice(f,4.1,.4,.3);bar(f,0,f.long,1.2,1.4,.1)}cross(Z,2.4,2,2.2,1.9,3);cross(N,1.7,2,2,1.9,3)
    k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P(8.1,11.55),ALONG),4.3,3.9,4.5,.8,{over:.32}));wall([E.at(.05),E.at(E.long-.05),E.at(E.long/2)].map((q,i)=>q),4.4,4.41)
    k.using({ink:WALL,kind:PLASTER},()=>k.polygon([spot(E,0,.02,4.45),spot(E,E.long,.02,4.45),spot(E,E.long/2,.02,5.3)]))
    slab(box(10,9.7,50,13.9),1.25,'#a8a092');const w=front(180,13.9,10,50);k.using({ink:WALL,kind:PLASTER},()=>block(w,0,w.long,-3,1.1,.1,-.3));bar(w,-.05,w.long+.05,1.1,1.3,.18,STONE)
    const n=14,at=i=>11.2+i*2.93;for(const v of [10.25,13.25]){for(let i=0;i<n;i++){const [x,z]=P(at(i),v),g=frame(x,z,ALONG);k.using({ink:WALL,kind:PLASTER},()=>k.box(g,.52,.52,1.2,3.75));loose(TRIM,PLAIN,()=>{k.box(g,.64,.64,3.6,3.78);k.box(g,.6,.6,1.2,1.36)});if((i*5+(v>12))%3<2){const h=2+((i*7)%4)*.35;vines([x+.1,1.5+h*.9,z],[x-.1,1.7,z],5,.38)}}
      k.using({ink:TRIM,kind:PLAIN},()=>k.box(frame(...P(at(0)+(n-1)*1.465,v),ALONG),(n-1)*2.93+.9,.34,3.76,4.06))}
    loose(TRIM,PLAIN,()=>{for(let i=0;i<54;i++){const u=at(0)-.2+i*.72,[a,b]=P(u,9.65),[c,d]=P(u,13.85);k.beam([a,4.13,b],[c,4.13,d],.1,.14)}});for(let i=0;i<n-1;i++)for(const v of [10.3,11.8,13.2])if((i*3+v*2|0)%4){const [a,b]=P(at(i)+.2,v),[c,d]=P(at(i+1)-.1,v);vines([a,4.2,b],[c,4.2,d],4,.55,1.1)}
    // Steps with statues at its end.
    k.using({ink:STONE,kind:PLAIN},()=>k.stairs([...P(50,11.75),1.25],[...P(55,11.75),-1.4],2.8,{solidTo:-3}));for(const s of [-1,1]){const [x,z]=P(50.6,11.75+s*1.85),g=frame(x,z,ALONG);k.using({ink:STONE,kind:PLAIN},()=>{k.box(g,1.3,.9,-3,1.9);k.box(g,1.45,1.05,1.9,2.05)});figure(x,2.05,z,1.7,{ink:BRONZE,turn:90+TURN,arm:s>0})}
  })

  // ------------------------------------------------------------------ The garden terrace
  k.using(story(['Garden terrace','Gartenterrasse'],['Peter Joseph Lenné laid out the park. The terrace is made of the soil dug out for the lake nearby, and water runs from the bowl through marble channels.','Peter Joseph Lenné legte den Park an. Die Terrasse besteht aus der Erde, die beim Graben des nahen Sees anfiel. Aus der Schale läuft das Wasser durch Rinnen aus Marmor.']),()=>{
    slab(box(10.1,-9,15.3,9.8),HIGH+.02);slab(box(47.2,-9,50.2,9.8),HIGH+.02);slab(box(10.1,-17.4,11.9,-9),HIGH+.02);slab(box(49.9,-17.4,51.6,-6),HIGH+.02)
    // Walls beside the slope, with a marble figure at each end, and the long steps down.
    for(const [n,c,a,b,s] of [[270,10.1,-17.4,-5,-1],[90,51.6,-17.4,-6,1]]){const f=front(n,c,a,b);k.using({ink:WALL,kind:PLASTER},()=>block(f,-.05,f.long+.05,-3,HIGH,.12,-.4));bar(f,-.1,f.long+.1,HIGH-.02,HIGH+.18,.22,STONE,-.5);const q=front(0,-17.4,s<0?10.1:49.9,s<0?11.9:51.6);k.using({ink:WALL,kind:PLASTER},()=>block(q,0,q.long,-3,HIGH,.1,-.4));bar(q,-.1,q.long+.1,HIGH-.02,HIGH+.18,.2,STONE,-.5);const [x,z]=P(s<0?11:50.8,-16.6);loose(MARBLE,PLAIN,()=>k.box(frame(x,z,TURN),.8,.8,HIGH,HIGH+.45));figure(x,HIGH+.45,z,1.6,{ink:MARBLE,turn:TURN});const r=front(s<0?90:270,s<0?11.9:49.9,-17.4,-9);k.using({ink:WALL,kind:PLASTER},()=>block(r,0,r.long,-3,HIGH,.03,-.3))
      k.using({ink:'#8d8678',kind:PLAIN},()=>k.stairs([...P(s<0?13.6:48.3,-9),HIGH],[...P(s<0?13.6:48.3,-17.2),-1.62],3.1,{solidTo:-3.2,tread:.5}))}
    // The bowl with its pool, channels and half pools at both ends.
    const c=[31,.3],[x,z]=P(...c),y=ground(x,z)+.05,ring=(r,n=44)=>arc(x,z,r,0,360,n);loose(MARBLE,PLAIN,()=>{k.solid(ring(3.35),y-1,y+.22);k.solid(ring(3.2),y+.2,y+.62,{holes:[ring(2.75)]});k.band(ring(3.2),0,k.lengthOf(ring(3.2)),-.1,.08,y+.5,y+.64)});k.using({ink:'#4a564c',kind:WATER,loose:true},()=>k.lid(ring(2.8),y+.45))
    loose(MARBLE,PLAIN,()=>{k.cone(x,z,.62,.42,y+.2,y+.75,12);k.cone(x,z,.4,.28,y+.75,y+1.75,12);k.cone(x,z,.3,1.45,y+1.75,y+2.55,24);k.cone(x,z,1.45,1.55,y+2.55,y+2.65,24);for(let i=0;i<24;i++){const a=i*Math.PI/12;k.cone(x+Math.sin(a)*1.42,z-Math.cos(a)*1.42,.14,.2,y+2.5,y+2.66,8)}});loose('#dfe8ec',PLAIN,()=>k.cone(x,z,.06,.03,y+2.6,y+4,6))
    for(const [a,b,e,t] of [[17.2,27.7,16,1],[34.3,45.4,46.4,-1]]){const y0=ground(...P(a,.3))+.08,y1=ground(...P(b,.3))+.08,f=face(P(a,.3),P(b,.3));loose('#5c4636',PLAIN,()=>block(f,0,f.long,Math.min(y0,y1)-.5,Math.max(y0,y1)-.02,.75,-.75));loose(MARBLE,PLAIN,()=>{for(const o of [-.32,.32])k.beam(spot(f,0,o,y0+.05),spot(f,f.long,o,y1+.05),.12,.34)});loose('#c26f95',LEAVES,()=>{for(let i=0;i<34;i++)for(const s of [-1,1]){const h=(i+.5)/34,[g,w]=f.at(h*f.long,s*(.55+(i%3)*.06));k.cone(g,w,.16,.07,y0+(y1-y0)*h-.05,y0+(y1-y0)*h+.24,5,{under:false})}})
      const pool=r=>round(e,.3,r,t>0?0:180,t>0?180:360,14),h=ground(...P(e+t,.3));loose(MARBLE,PLAIN,()=>k.solid(pool(1.55),h-.6,h+.5,{holes:[]}));k.using({ink:'#7a6f63',kind:PLAIN,loose:true},()=>k.lid(pool(1.25),h+.52));loose(MARBLE,PLAIN,()=>{const q=round(e,.3,.62,0,360,16);k.solid(q,h-.6,h+.62,{holes:[round(e,.3,.42,0,360,16)]});k.cone(...P(e,.3),.12,.06,h+.3,h+1,8)})}
  })
  k.using(story(['Exedra','Exedra'],['A half round bench of stone in the Roman manner closes the garden. A striped awning on spears once shaded it.','Eine halbrunde Steinbank nach römischer Art schließt den Garten ab. Früher spannte sich darüber ein gestreiftes Zeltdach auf Speeren.']),()=>{
    const c=[49.8,0],half=(r,a=0,b=180)=>round(...c,r,a,b,26),shell=(r0,r1)=>[...half(r1),...half(r0).reverse()];slab(half(6.7),1.2,'#bdb4a2',PAVING,4);k.using({ink:MARBLE,kind:PLAIN},()=>{k.solid(shell(5.2,5.95),1.1,1.68);k.solid(shell(5.9,6.4),1.1,2.55);k.solid(shell(5.82,6.5),2.55,2.68)})
    k.using({ink:'#a9755b',kind:BRICK},()=>k.solid(shell(6.3,8.2),-3,1.5));k.using({ink:STONE,kind:PLAIN},()=>k.solid(shell(6.3,8.4),1.5,1.75));for(let i=0;i<9;i++){const a=(12+i*19.5+TURN)/57.2958,[x,z]=P(...c),f=face([x+Math.sin(a)*8.16-Math.cos(a)*.8,z-Math.cos(a)*8.16-Math.sin(a)*.8],[x+Math.sin(a)*8.16+Math.cos(a)*.8,z-Math.cos(a)*8.16+Math.sin(a)*.8]);loose('#6b4c3e',PLAIN,()=>k.polygon([[-.55,-1.2],[.55,-1.2],...Array.from({length:9},(_,j)=>[.55*Math.cos(j*Math.PI/8),.35+.55*Math.sin(j*Math.PI/8)])].map(([p,q])=>spot(f,.8+p,.1,q))))}
    for(const s of [-1,1]){const [x,z]=P(50.2,s*6);loose(MARBLE,PLAIN,()=>k.box(frame(x,z,ALONG),.9,1.3,1.1,2.95))}
  })

  // ------------------------------------------------------------------ Pool, column, vine walk and flower beds
  k.using(story(['Pool with column','Becken mit Säule'],['The column in the pool carries a bust of Crown Princess Elisabeth. Water flows from masks at its foot.','Die Säule im Becken trägt eine Büste der Kronprinzessin Elisabeth. An ihrem Fuß fließt Wasser aus Masken.']),()=>{
    const y=-1.5,edge=(o,r)=>[P(16.2-o,-16.8+o),P(45.9+o,-16.8+o),P(45.9+o,-26-o),...arc(...P(31,-26),r,90+TURN,-90+TURN,28),P(16.2-o,-26-o)],outer=edge(.45,8),inner=edge(0,7.5);loose('#a59d8c',PLAIN,()=>k.solid(outer,-3.4,y+.12,{holes:[inner]}));k.using({ink:'#4c5a4a',kind:WATER,loose:true},()=>k.lid(inner,y-.22))
    const [x,z]=P(31,-26.2),g=frame(x,z,TURN);loose(MARBLE,PLAIN,()=>{k.box(g,1.9,1.9,-3.2,-1.55);k.box(g,1.3,1.3,-1.55,-.1);k.box(g,1.5,1.5,-.1,.08);k.cone(x,z,.5,.4,.08,.35,14);k.cone(x,z,.36,.29,.35,5.3,14)});loose(BRONZE,PLAIN,()=>{for(const f of facesOf([[-.65,.65],[.65,.65],[.65,-.65],[-.65,-.65]].map(([a,b])=>P(31+a,-26.2+b)))){const [a,,b]=spot(f,.65,.04,0);k.cone(a,b,.2,.14,-1,-.6,8)}k.cone(x,z,.3,.42,5.3,5.55,12);for(const s of [-1,1]){const [a,b]=P(31+s*.36,-26.2);k.cone(a,b,.15,.15,5.45,5.7,8)}k.box(g,.95,.95,5.7,5.85);k.cone(x,z,.2,.28,5.85,6.25,9);k.cone(x,z,.3,.12,6.25,6.45,9);k.cone(x,z,.13,.17,6.45,6.7,9);k.cone(x,z,.17,.06,6.7,6.95,9)})
    // Flowers round the pool.
    const inks=['#8c8fc4','#e4e2dd','#7f86bd','#c9a2c6','#a9b7d6','#d9c55c'];for(let j=0;j<2;j++){const q=arc(...P(31,-26),8.6+j*.5,90+TURN,-90+TURN,62);q.forEach(([a,b],i)=>loose(inks[(i*5+j)%6],LEAVES,()=>k.cone(a,b,.24,.1,y+.02,y+.36+(i%3)*.07,5,{under:false})));for(const s of [-1,1])for(let i=0;i<10;i++){const [a,b]=P(31+s*(9.2+i*.65),-26.9-j*.45);loose(inks[(i*5+j)%6],LEAVES,()=>k.cone(a,b,.24,.1,y+.02,y+.36,5,{under:false}))}}
    k.using({ink:'#4b6a30',kind:LEAVES,loose:true},()=>{const q=arc(...P(31,-26),14.9,90+TURN,-90+TURN,40),i=arc(...P(31,-26),14.4,90+TURN,-90+TURN,40);k.solid([...q,...i.reverse()],y-.6,y+.3,{under:false})})
    // Clipped trees beyond the way.
    for(const a of [-36,-20,-4,12,28]){const b=(a+TURN)/57.2958,[c,d]=P(31,-26),u=c+Math.sin(b)*21.5,w=d-Math.cos(b)*21.5,h=ground(u,w);loose('#6d5a45',PLAIN,()=>k.cone(u,w,.12,.09,h-.2,h+2.4,7,{under:false}));k.using({ink:'#46682e',kind:LEAVES,loose:true},()=>{k.cone(u,w,.5,1.3,h+2,h+2.7,10);k.cone(u,w,1.3,1.35,h+2.7,h+3.5,10);k.cone(u,w,1.35,.4,h+3.5,h+4.3,10)})}
    // The low walk of rough posts with vines beside the house.
    for(const u of [11.9,15.3])for(let i=0;i<5;i++){const [a,b]=P(u,-26.2+i*2);loose('#5f5140',PLAIN,()=>k.cone(a,b,.17,.13,-2.4,.75,7,{under:false}));vines([a,.5,b],[a,-.9,b],4,.34)}
    loose('#d8d2c2',PLAIN,()=>{for(const u of [11.9,15.3]){const [a,b]=P(u,-26.7),[c,d]=P(u,-17.8);k.beam([a,.82,b],[c,.82,d],.16)}for(let i=0;i<16;i++){const [a,b]=P(11.4,-26.6+i*.57),[c,d]=P(15.8,-26.6+i*.57);k.beam([a,.96,b],[c,.96,d],.07,.1)}});for(let i=0;i<5;i++){const [a,b]=P(12+i*.8,-26.4),[c,d]=P(12+i*.8,-18);vines([a,1.08,b],[c,1.08,d],8,.6)}
    // A fan of flowers below the round bay.
    const c=[-.7,-17.2],fan=['#8b6fb0','#c76fa3','#a43a32','#c76fa3','#8f9ac9'];for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let q=0;q<2+j;q++){const a=-90+i*36+(q+.5)*36/(2+j),r=1+j*.85,b=(a+TURN)/57.2958,[u,w]=P(...c),x1=u+Math.sin(b)*r*1.1,z1=w-Math.cos(b)*r,h=ground(x1,z1);loose(q===0?'#e6e4dc':fan[i],LEAVES,()=>k.cone(x1,z1,.32,.16,h-.05,h+.34,6,{under:false}))}
    for(const [u,v,r] of [[-9.6,-9.2,1.15],[-9.4,8.6,1.2],[8.6,-21.2,.75],[12.5,-29.5,.6],[50.6,-19,.7],[51.6,18,.8]]){const [a,b]=P(u,v),h=ground(a,b);k.using({ink:'#3e5a2b',kind:LEAVES,loose:true},()=>{k.cone(a,b,r,r*1.05,h-.2,h+r*1.1,10,{under:false});k.cone(a,b,r*1.05,r*.25,h+r*1.1,h+r*2.3,10)})}
  })
}

export const castle=surveyed({
  id:'charlottenhof',region:'potsdam',name:['Charlottenhof Palace','Schloss Charlottenhof'],place:['Germany','Deutschland'],spot:[13.0257,52.3962],zero:33,survey:170,park:90,office:'bb',
  look:{wall:[WALL,PLASTER],trim:TRIM,chimneys:false,windows:null,finial:0,roof:[ROOF,PLAIN],parts:[],without:box(-11,-18,12,16)},
  more,level:[[box(-9,-14,8,13),-1.7],[box(-8,13,52,18),-1.7],[box(17.5,-25.5,44.5,-18.5),-2.7],[arc(...P(31,-26),6.4,0,360,24),-2.7]],
  clear:(x,z)=>{const [u,v]=local(x,z);return u>-27&&u<62&&v>-18&&v<17||u>10&&u<52&&v>-50&&v<=-18},
  about:['Plan, heights and ground come from the official survey and aerial picture of today. House, arbour and garden are drawn by hand on them, after about 40 photographs. The colours of the painted hall behind the columns, the south side of the house and the back of the bench are partly estimated. The inside is not shown.','Grundriss, Höhen und Gelände stammen aus amtlicher Vermessung und Luftbild von heute. Haus, Pergola und Garten sind darauf von Hand nach etwa 40 Fotografien gezeichnet. Die Farben der bemalten Halle hinter den Säulen, die Südseite des Hauses und die Rückseite der Bank sind teilweise geschätzt. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['A Roman villa in the park of Sanssouci, built by Schinkel from 1826 to 1829.','Eine römische Villa im Park Sanssouci, von Schinkel 1826 bis 1829 gebaut.']]],
  mini:{view:[[12,4,66],35,24,170],foot:0},
  home:[[10,1,62],38,38,74],
  sights:[[['Garden side','Gartenseite'],[...P(9,0)].flatMap((q,i)=>i?[4,q]:[q]),90+TURN,5,20],[['Pool with column','Becken mit Säule'],[...P(20,-14)].flatMap((q,i)=>i?[3,q]:[q]),35,9,40],[['Round bay','Runder Erker'],[...P(-.7,-13)].flatMap((q,i)=>i?[3,q]:[q]),10,6,22],[['Door to the west','Westportal'],[...P(-9,0)].flatMap((q,i)=>i?[3,q]:[q]),262,6,24],[['Bench at the end','Bank am Ende'],[...P(50,0)].flatMap((q,i)=>i?[2,q]:[q]),280,11,24],[['From above','Von oben'],[14,1,62],20,55,105]],
  story:[['In 1825 King Frederick William III gave the land to his eldest son. Schinkel and his pupil Persius rebuilt the old farmhouse on its own foundations, with little money, after Roman villas the prince knew from books and travels.','1825 schenkte König Friedrich Wilhelm III. das Land seinem ältesten Sohn. Schinkel und sein Schüler Persius bauten das alte Gutshaus auf seinen Grundmauern mit wenig Geld um, nach römischen Villen, die der Prinz aus Büchern und von Reisen kannte.'],
    ['The naturalist Alexander von Humboldt was a guest here in the 1830s and 1840s. A room with a ceiling and beds like a blue and white striped tent is linked with his name.','Der Naturforscher Alexander von Humboldt war hier in den 1830er und 1840er Jahren zu Gast. Mit seinem Namen verbindet sich das Zimmer, das wie ein blau-weiß gestreiftes Zelt gestaltet ist.']],
  sources:[['Prussian Palaces and Gardens Foundation','https://www.spsg.de/schloesser-gaerten/objekt/schloss-charlottenhof/']]
})
