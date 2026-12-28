import {ASHLAR,DARK,grow,IRON,PAVING,PLAIN,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {props} from './props.js'
import {southern} from './southern.js'

// The Tower of Belém in the Tagus at Lisbon. Outlines and the main heights from OpenStreetMap (ODbL), all details after
// photographs from the river, the north-west and the bastion. Level 0 is the river at middle tide.
const TOWER=[[12.4,-24.8],[-1.4,-27],[-3.7,-13.4],[10.2,-11.2]],TOP=[[11.3,-24],[-.6,-26],[-2.6,-14.1],[9.3,-12.1]]
const BASTION=[[10.8,-15.1],[-3.1,-17.2],[-8.6,-18],[-12.6,6.1],[-6.2,13.7],[3.4,15.5],[12.1,10.5],[16.3,-14.1]],WELL=[[-.2,-9.1],[-2.1,2.1],[3.8,3],[5.7,-8.2]]
const LANDING=[[18,-23.9],[12.4,-24.8],[11.5,-19.3],[17.1,-18.4]]
/** The stepped bank: a bow around the pool north of the tower. */
const BANK=[[-140,-36],[-48,-40],[-35,-51],[-39,-62],[-26,-63],[-8,-66],[8,-65],[22,-62],[36,-56],[48,-46],[57,-37],[70,-30],[120,-24],[260,-14]]
const bank=x=>{for(let i=1;i<BANK.length;i++)if(x<=BANK[i][0]||i===BANK.length-1){const [a,b]=[BANK[i-1],BANK[i]],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]||1)));return a[1]+(b[1]-a[1])*t}}
export function land(x,z,natural){
  const near=Math.hypot(x,z)<230
  if(!near)return natural<.6?-4:natural
  const d=bank(x)-z;if(d>0)return Math.min(3.6,.4+d*.24)+(Math.max(0,natural-3.6))*Math.min(1,d/150)
  return Math.max(-4,-.35+d*.02-(z>17?(z-17)*.12:0)-(Math.abs(x)>75?1.5:0))
}

// alone: only the tower with its bastion and footbridge, for the city of Lisbon in 3D.
export function build(k,ground,alone){
  const {person,tree,rock,boat,banner}=props(k,ground),{palm}=southern(k,ground),{roll}=k,u=k.using
  const STONE='#e2ddd0',TRIM='#ece8dd',WET='#8a8376',m=mason(k,{stone:STONE,trim:TRIM,roof:STONE,metal:'#4a4640'}),{block,arch,loose,figure}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),stone=draw=>u({ink:STONE,kind:ASHLAR},draw),lit=draw=>loose(TRIM,PLAIN,draw)
  const p3=(f,v,y,o)=>{const [x,z]=f.at(v,o);return [x,y,z]},sides=ring=>ring.map((p,i)=>face(p,ring[(i+1)%ring.length]))
  const dark=(f,v,y,w,h,o=.04)=>loose('#24262a',DARK,()=>k.polygon([[v-w/2,y],[v+w/2,y],...Array.from({length:9},(_,i)=>[v+Math.cos(i/8*Math.PI)*w/2,y+h-w/2+Math.sin(i/8*Math.PI)*w/2])].map(([a,b])=>p3(f,a,b,o))))
  /** The twisted rope of stone that runs around tower and bastion. */
  const rope=(f,y,{u0=0,u1=f.long,r=.13,out=.1,step=.34}={})=>lit(()=>{block(f,u0,u1,y-r,y+r,out,-.05);const n=Math.round((u1-u0)/step),e=(u1-u0)/n;for(let i=0;i<n;i++)k.beam(p3(f,u0+i*e,y-r*.9,out+.03),p3(f,u0+(i+1)*e,y+r*.9,out+.03),.1,.12)})
  const ropes=(ring,y,o)=>sides(ring).forEach(f=>rope(f,y,o)),hoop=(x,z,r,y,t=.1)=>lit(()=>{k.cone(x,z,r-.02,r+t,y-t,y,16);k.cone(x,z,r+t,r-.02,y,y+t,16)})
  /** A merlon like a shield with the cross of the Order of Christ. */
  const shield=(f,v,y,{w=1.16,h=1.25,out=.12}={})=>{lit(()=>{k.plate(f.frame(v,out-.2),[[-w/2,y],[w/2,y],[w/2,y+h*.8],[w*.3,y+h],[-w*.3,y+h],[-w/2,y+h*.8]],[],.4)});loose('#d3cdbf',PLAIN,()=>{for(const [a,b,c,d] of [[-.09,.09,.18,.9],[-.36,.36,.47,.63],[-.17,.17,.16,.27],[-.17,.17,.82,.93],[-.4,-.31,.38,.72],[.31,.4,.38,.72]])block(f,v+a*w,v+b*w,y+c*h,y+d*h,out+.07,out-.02)})}
  const shields=(f,y,{every=1.68,breast=.75,u0=.1,u1=f.long-.1}={})=>{lit(()=>block(f,u0-.1,u1+.1,y,y+breast,.12,-.28));const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)shield(f,u0+(i+.5)*e,y+breast-.02)}
  /** A ribbed melon dome with its knob. */
  const dome=(x,z,r,y,h,tip=1.9)=>{const steps=[[1.06,0],[1.04,.2],[.93,.45],[.72,.7],[.42,.9],[.2,1]];lit(()=>{for(let i=1;i<steps.length;i++)k.cone(x,z,r*steps[i-1][0],r*steps[i][0],y+h*steps[i-1][1],y+h*steps[i][1],16);for(let j=0;j<12;j++){const a=j/12*6.283,q=([s,t])=>[x+Math.sin(a)*r*s*1.02,y+h*t,z-Math.cos(a)*r*s*1.02];for(let i=1;i<steps.length;i++)k.beam(q(steps[i-1]),q(steps[i]),r*.17,r*.12)}
    const t=y+h;k.cone(x,z,r*.16,r*.12,t-.05,t+tip*.25,8);for(const [a,b] of [[.25,.34],[.5,.26],[.76,.16]]){k.cone(x,z,r*.08,r*b,t+tip*a,t+tip*(a+.1),8);k.cone(x,z,r*b,r*.06,t+tip*(a+.1),t+tip*(a+.22),8)}k.cone(x,z,r*.05,.02,t+tip*.9,t+tip*1.1,6)})}
  /** A round watch turret on a stem of rings. */
  const watch=(x,z,r,y0,y1,y2,h,{stem=2.6,tip=1.9,look=0}={})=>{lit(()=>{const n=5;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;k.cone(x,z,r*(.18+.95*a**.8),r*(.18+.95*b**.8),y0-stem*(1-a),y0-stem*(1-b)+.02,16);if(i)k.cone(x,z,r*(.24+.95*a**.8),r*(.24+.95*a**.8),y0-stem*(1-a)-.05,y0-stem*(1-a)+.07,16)}});stone(()=>k.cone(x,z,r,r,y0-.02,y1,18));hoop(x,z,r,y0+.05);hoop(x,z,r,y0+(y1-y0)*.42,.07);hoop(x,z,r+.03,y1-.05,.12)
    for(const b of [0,90,180,270])loose('#24262a',DARK,()=>block(side(x,z,r,look+b,.9),.2,.7,y0+(y1-y0)*.52,y0+(y1-y0)*.82,.05,-.05));dome(x,z,r,y1,h,tip);void y2}

  named(['Bastion','Bastion'],['A platform with six sides pushes out into the river like the bow of a ship. Seventeen guns stood in the vaulted room below and fired just above the water.','Eine sechseckige Plattform schiebt sich wie ein Schiffsbug in den Fluss. Siebzehn Geschütze standen im gewölbten Raum darunter und schossen dicht über dem Wasser.'],()=>{
    stone(()=>k.solid(BASTION,1.9,7.95,{holes:[WELL],top:['#cfc8b8',PAVING]}));u({ink:WET,kind:ASHLAR},()=>k.solid(BASTION,-3,2,{out:1.7,holes:[WELL]}));loose('#cfc8b8',PAVING,()=>k.lid(WELL,3.24))
    const outer=grow(BASTION,.02);sides(outer).forEach((f,i)=>{if(i===0)return;const n=[0,0,5,2,2,2,5,0][i];rope(f,7.55);rope(f,2.05,{r:.1});for(let j=0;j<n;j++){const v=f.long*(j+1)/(n+1)+(i===2||i===6?-.4:0);loose('#1f2124',DARK,()=>block(f,v-.42,v+.42,3.7,4.6,.03));lit(()=>{const q=(a,b,o)=>p3(f,v+a,b,o),A=[[-.95,3.25],[.95,3.25],[.95,5.05],[-.95,5.05]],B=[[-.42,3.7],[.42,3.7],[.42,4.6],[-.42,4.6]];for(let e=0;e<4;e++){const g=(e+1)%4;k.quad(q(...A[e],.1),q(...A[g],.1),q(...B[g],.045),q(...B[e],.045))}})}
      if(i===1)shields(f,7.95,{u0:.4,u1:f.long-1});else shields(f,7.95,{u0:1.5,u1:f.long-1.5})})
    for(const [i,[x,z]] of [[2,BASTION[2]],[3,BASTION[3]],[4,BASTION[4]],[5,BASTION[5]],[6,BASTION[6]],[7,BASTION[7]]]){const c=[1.5,-1],d=Math.hypot(x-c[0],z-c[1]),q=[x+(x-c[0])/d*.15,z+(z-c[1])/d*.15];watch(...q,1.42,8.2,11.7,0,1.75,{look:Math.atan2(x-c[0],-(z-c[1]))*57.3,stem:3});void i}
    // The opening over the small cloister, with crosses in its balustrade, pinnacles and Our Lady.
    const well=[...WELL].reverse();for(const f of sides(well)){for(let i=0,n=Math.round(f.long/1.5),e=f.long/n;i<n;i++){const v=(i+.5)*e;lit(()=>{block(f,v-e/2,v+e/2,7.95,8.15,.12,-.12);block(f,v-e/2,v+e/2,8.85,9.02,.14,-.14);block(f,v-e/2,v-e/2+.14,8.1,8.9,.1,-.1);for(let j=0;j<4;j++){const a=j*Math.PI/2+.785;k.beam(p3(f,v,8.5,0),p3(f,v+Math.cos(a)*.48,8.5+Math.sin(a)*.36,0),.12,.14)}k.beam(p3(f,v,8.36,0),p3(f,v,8.64,0),.24,.16)})}
      const g=face(f.at(f.long),f.at(0));for(let i=0;i<Math.max(2,Math.round(f.long/2.9));i++){const n=Math.max(2,Math.round(f.long/2.9)),e=f.long/n,v=(i+.5)*e;loose('#2b2a28',DARK,()=>k.polygon([[v-e*.36,3.25],[v+e*.36,3.25],...Array.from({length:7},(_,j)=>[v+Math.cos(j/6*Math.PI)*e*.36,5.4+Math.sin(j/6*Math.PI)*e*.36])].map(([a,b])=>p3(g,a,b,.04))));lit(()=>arch(g,v,3.25,5.4,e*.36,.16,.12,8))}}
    for(const [x,z] of [...WELL,[-1.15,-3.5],[4.75,-2.6]])lit(()=>{k.cone(x,z,.32,.26,7.95,9.6,8);k.cone(x,z,.36,.36,9.55,9.75,8);k.cone(x,z,.24,.05,9.75,11.6,6);k.cone(x,z,.02,.16,11.5,11.7,6);k.cone(x,z,.16,.03,11.7,11.95,6)})
    const [sx,sz]=[.9,2.75];lit(()=>{k.cone(sx,sz,.75,.6,7.95,9.5,8);k.cone(sx,sz,.5,.8,9.5,9.8,8);for(const s of [-1,1])k.column(sx+s*.62,sz+.1,.1,9.8,12.3,{n:8});k.cone(sx,sz-.45,.75,.75,9.8,12.3,8);k.cone(sx,sz,.95,.8,12.3,12.7,8);k.cone(sx,sz,.62,.42,12.7,13.7,8);k.cone(sx,sz,.4,.06,13.7,15,8)});figure(sx,9.8,sz+.35,2.2,{ink:'#f1ede3',turn:188})
  })

  const [N,W,S,E]=sides(TOWER)
  named(['Tower','Turm'],['Four storeys above the guns: the governor’s hall, the king’s hall, the audience hall and the chapel. Stone ropes, armillary spheres and crosses are signs of King Manuel and of the voyages.','Vier Geschosse über den Geschützen: Gouverneurssaal, Königssaal, Audienzsaal und Kapelle. Steinerne Taue, Armillarsphären und Kreuze sind Zeichen König Manuels und der Seefahrten.'],()=>{
    u({ink:WET,kind:ASHLAR},()=>k.solid(TOWER,-3,2.1,{out:1.5}));stone(()=>{k.solid(TOWER,2,23.5);k.solid(TOP,23.4,29.2)});loose('#cfc8b8',PAVING,()=>k.lid(TOP,29.25))
    for(const f of [N,W,E]){rope(f,2.2,{r:.12});rope(f,6.8,{r:.17})}
    // Walk on two rows of corbels, with shields.
    const wide=grow(TOWER,.95);stone(()=>k.solid(wide,23.35,23.6,{top:['#cfc8b8',PAVING]}));for(const f of [N,W,S,E]){const n=17,e=f.long/n;lit(()=>{for(let i=0;i<=n;i++){const v=Math.min(f.long-.16,Math.max(.16,i*e));block(f,v-.16,v+.16,22.35,22.75,.4,-.05,.05);block(f,v-.16,v+.16,22.75,23.38,.95,-.05,.42)}for(let i=0;i<n;i++)arch(f,(i+.5)*e,23,23,e*.32,.1,.93,5)})}
    for(const f of sides(wide)){rope(f,23.45,{r:.12});shields(f,23.6)}
    ropes(TOP,28.8,{r:.12});for(const f of sides(TOP)){lit(()=>{block(f,0,f.long,29.2,29.95,.05,-.35);const n=7,e=(f.long-2)/n;for(let i=0;i<n;i++){const v=1+(i+.5)*e;block(f,v-.32,v+.32,29.95,30.55,.05,-.35);const c=f.at(v,-.15);k.cone(c[0],c[1],.5,.04,30.5,31.25,4,45)}})}
    TOP.forEach(([x,z],i)=>watch(x,z,.95,28.3,31.6,0,1.15,{stem:1.9,tip:1.5,look:i*90+10}));watch(.4,-15.9,1.35,29.3,32,0,1.3,{stem:.5,tip:1.6})
    // Corner turrets at the height of the rope on the landward side, with figures above them.
    for(const [[x,z],b] of [[TOWER[0],54],[TOWER[1],324]]){watch(x,z,1.25,6.9,11.2,0,1.55,{stem:2.7,tip:1.6,look:b});const a=b/57.3;figure(x+Math.sin(a)*.3,17,z-Math.cos(a)*.3,1.9,{ink:TRIM,turn:b});lit(()=>{k.cone(x+Math.sin(a)*.25,z-Math.cos(a)*.25,.1,.5,16,17,8);k.cone(x+Math.sin(a)*.25,z-Math.cos(a)*.25,.55,.1,19.2,20.6,8)})}
    // The rhinoceros below the north-western turret: head and shoulders, worn by the weather.
    {const [x,z]=TOWER[1],b=324/57.3,[sx,sz]=[Math.sin(b),-Math.cos(b)],q=(o,y,s=0)=>[x+sx*o-sz*s,y,z+sz*o+sx*s];loose('#c9c2b2',PLAIN,()=>{k.beam(q(-.1,3.75),q(.55,3.72),.95,.95);k.beam(q(.45,3.8),q(1,3.55),.72,.7);k.beam(q(.95,3.52),q(1.42,3.3),.5,.46);k.beam(q(1.3,3.45),q(1.52,3.95),.14,.14);for(const s of [-.26,.26]){k.beam(q(.62,4.05,s),q(.6,4.4,s*1.25),.14,.1);k.beam(q(.35,3.4,s*1.2),q(.55,2.75,s*1.2),.26,.26)}k.beam(q(-.1,2.68),q(.8,2.68),1,.16)})}
    // Balconies with two arches, twin windows and the plain window below, on three sides.
    for(const [f,c] of [[N,6.3],[W,7.2],[E,7.2]]){dark(f,c,9.7,1.15,2.5);lit(()=>arch(f,c,9.7,11.62,.6,.3,.09,10))
      const w=1.55,y=13.7;lit(()=>{for(const s of [-1.2,-.4,.4,1.2])for(let i=0;i<3;i++)block(f,c+s-.16,c+s+.16,y-1.25+i*.4,y-.83+i*.4,.35*(i+1));block(f,c-w,c+w,y-.05,y+.18,1.25);for(const [a,b] of [[-w,-w+.14],[w-.14,w]])block(f,c+a,c+b,y+.15,y+1.15,1.2,0);block(f,c-w,c+w,y+1.05,y+1.2,1.25,1.05);for(const s of [-.76,.76]){for(const [a,b,g,h] of [[-.62,.62,.52,.72],[-.1,.1,.2,1.05]])block(f,c+s+a,c+s+b,y+g,y+h,1.18,1.08);for(let j=0;j<8;j++){const a=j*.785,b=(j+1)*.785;k.beam(p3(f,c+s+Math.cos(a)*.56,y+.62+Math.sin(a)*.42,1.13),p3(f,c+s+Math.cos(b)*.56,y+.62+Math.sin(b)*.42,1.13),.09)}}
        for(const s of [-1.42,0,1.42]){const q=f.at(c+s,1.08);k.column(q[0],q[1],.1,y+1.2,y+2.75,{n:8});k.cone(q[0],q[1],.11,.24,y+2.6,y+2.85,8)}const G={at:(v,o)=>f.at(v,o+1.05)};for(const s of [-.71,.71])arch({...f,...G},c+s,y+2.8,y+2.8,.56,.2,.12,8);block(f,c-w,c+w,y+3.4,y+3.75,1.3)})
      dark(f,c-.55,y+.2,.85,2.7);dark(f,c+.55,y+.2,.85,2.7);const a=f.at(c-w-.1,1.4),b=f.at(c+w+.1,1.4),d=f.at(c+w+.1,0),e=f.at(c-w-.1,0),t=p3(f,c,y+5.6,.15);lit(()=>{const P=q=>[q[0],y+3.75,q[1]];k.polygon([P(a),P(b),t]);k.polygon([P(b),P(d),t]);k.polygon([P(e),P(a),t]);for(let i=0;i<=6;i++){const v=f.at(c-w-.1+(2*w+.2)*i/6,1.42);k.beam(P(v),t,.1,.08)}const q=f.at(c,.2);k.cone(q[0],q[1],.1,.3,y+5.5,y+5.9,8);k.cone(q[0],q[1],.3,.04,y+5.9,y+6.5,8)})
      for(const s of [-.42,.42]){dark(f,c+s,20.1,.66,2.05);lit(()=>arch(f,c+s,20.1,21.82,.35,.13,.09,8))}lit(()=>{const q=f.at(c,.1);k.column(q[0],q[1],.08,20.1,21.8,{n:7});block(f,c-1,c+1,19.85,20.05,.18)})
      loose('#24262a',DARK,()=>{block(f,1.8,1.95,18.2,19.2,.03);block(f,f.long-2.2,f.long-2.05,14.5,15.5,.03)})}
    // Small bay beside the west balcony and the arched niche on the upper terrace.
    lit(()=>{for(let i=0;i<4;i++)block(W,W.long-2.1,W.long-.7,11.3+i*.3,11.62+i*.3,.2*(i+1));block(W,W.long-2.1,W.long-.7,12.5,15.2,.85);block(W,W.long-2.25,W.long-.55,15.2,15.4,.95);block(W,W.long-2.1,W.long-.7,15.4,16.4,.8,0,.05)});loose('#24262a',DARK,()=>block(W,W.long-1.7,W.long-1.1,13.4,14.3,.89))
    for(const f of [sides(TOP)[0],sides(TOP)[2]]){dark(f,6,23.6,1.5,2.9);lit(()=>arch(f,6,23.6,25.75,.8,.3,.12,10))}
  })
  named(['Loggia','Loggia'],['The balcony towards the river has seven arches in the manner of Venice. Above it are the arms of Portugal between two armillary spheres.','Der Balkon zum Fluss hat sieben Bögen nach venezianischer Art. Darüber sitzt das Wappen Portugals zwischen zwei Armillarsphären.'],()=>{
    const f=S,n=7,a=.55,e=(f.long-2*a)/n,o=1;loose('#4c4a46',DARK,()=>block(f,.5,f.long-.5,12.9,16.3,.03));lit(()=>{const c=16;for(let i=0;i<=c;i++){const v=.2+(f.long-.4)*i/c;block(f,v-.16,v+.16,11.5,12,.5,-.05,.06);block(f,v-.16,v+.16,12,12.55,o,-.05,.5)}block(f,-.1,f.long+.1,12.5,12.85,o+.1);block(f,-.05,.35,12.8,16.4,o);block(f,f.long-.35,f.long+.05,12.8,16.4,o);block(f,0,f.long,13.7,13.85,o+.05,o-.15)
      for(let i=0;i<=n;i++){const q=f.at(a+i*e,o-.1);k.column(q[0],q[1],.12,12.85,15,{n:8});k.cone(q[0],q[1],.13,.27,14.85,15.12,8)}for(let i=0;i<n;i++){const v=a+(i+.5)*e,g=f.frame(v,o-.12);k.plate(g,[[-e/2,15.1],...Array.from({length:9},(_,j)=>[-Math.cos(j/8*Math.PI)*(e/2-.14),15.1+Math.sin(j/8*Math.PI)*(e/2-.14)]),[e/2,15.1],[e/2,16.4],[-e/2,16.4]],[],.3);for(let j=0;j<3;j++){const x=v+(j-1)*e*.3;for(const s of [-1,1]){k.beam(p3(f,x-s*e*.15,12.9,o-.05),p3(f,x+s*e*.15,13.7,o-.05),.08,.1)}}}
      block(f,-.1,f.long+.1,16.35,16.6,o+.12)});const q=(v,y,d)=>p3(f,v,y,d);loose(STONE,PLAIN,()=>{k.quad(q(-.1,16.6,o+.1),q(f.long+.1,16.6,o+.1),q(f.long+.1,17.4,.02),q(-.1,17.4,.02));k.polygon([q(-.1,16.6,0),q(-.1,16.6,o+.1),q(-.1,17.4,0)]);k.polygon([q(f.long+.1,16.6,o+.1),q(f.long+.1,16.6,0),q(f.long+.1,17.4,0)])});rope(f,17.5,{r:.12})
    const c=f.long/2;for(const v of [c-2.45,c+2.45]){dark(f,v,18.05,1.25,2.85);lit(()=>{arch(f,v,18.05,20.28,.66,.3,.12,10);block(f,v-.95,v+.95,17.85,18.05,.35);block(f,v-.9,v+.9,18.8,18.92,.32,.2);for(let i=0;i<6;i++)block(f,v-.85+i*.31,v-.74+i*.31,18.05,18.85,.3,.22)})}
    lit(()=>{k.plate(f.frame(c,.05),[[-.95,18.9],[-.8,18],[0,17.75],[.8,18],[.95,18.9],[.95,20.3],[-.95,20.3]],[],.3);block(f,c-1.05,c+1.05,20.3,20.65,.35);for(let i=0;i<5;i++){const [x,z]=f.at(c-.8+i*.4,.2);k.cone(x,z,.16,.04,20.65,21.35,5)}});loose('#cfc8b9',PLAIN,()=>{block(f,c-.5,c+.5,18.35,19.9,.3)});loose('#8f897b',PLAIN,()=>{for(const [s,y] of [[0,19.5],[0,19.1],[0,18.7],[-.25,19.1],[.25,19.1]])block(f,c+s-.08,c+s+.08,y-.12,y+.12,.31)})
    // Armillary spheres: rings for the horizon, the meridian and the slanting path of the sun around a small globe.
    for(const v of [1.35,f.long-1.35]){const [x,z]=f.at(v,.6),y=19.35;lit(()=>{block(f,v-.12,v+.12,18,18.5,.6);k.cone(x,z,.1,.34,18.2,18.62,8);k.cone(x,z,.16,.24,y-.24,y,10);k.cone(x,z,.24,.16,y,y+.24,10);k.beam([x,y-.8,z],[x,y+1.05,z],.05)
      const ring=(a,b,w)=>{const at=i=>{const t=i/18*2*Math.PI;return [0,1,2].map(j=>[x,y,z][j]+.64*(Math.cos(t)*a[j]+Math.sin(t)*b[j]))};for(let i=0;i<18;i++)k.beam(at(i),at(i+1),w)}
      const [p,q]=[f.at(0,0),f.at(1,0)],u=[q[0]-p[0],0,q[1]-p[1]],n=[-u[2],0,u[0]];ring(u,n,.08);ring(u,[0,1,0],.08);ring(n,[0,1,0],.07);ring(u.map((c,j)=>c*.88+(j===1?.47:0)),n,.1)})}
    loose('#d8d4ca',PLAIN,()=>k.beam([3.4,24,-11.7],[3.4,38.5,-11.5],.14));banner(3.4,-11.5,24,{h:14.6,wide:2.8,high:1.8,ink:'#3e7d43',mark:'none'})
  })
  named(['Entrance','Eingang'],['A footbridge leads over the pool to a small drawbridge.','Ein Steg führt über das Becken zu einer kleinen Zugbrücke.'],()=>{
    u({ink:WET,kind:ASHLAR},()=>k.solid(LANDING,-3,1,{out:1}));stone(()=>k.solid(LANDING,.9,3.24,{top:['#cfc8b8',PAVING]}));const [n1,,,e1]=sides(LANDING);for(const [f,a,b] of [[n1,0,n1.long],[e1,0,.9],[e1,3.6,e1.long]])stone(()=>loose(STONE,ASHLAR,()=>block(f,a,b,3.2,7.4,0,-.9)));shields(n1,7.4,{breast:.5});rope(n1,7.2)
    const f=sides(BASTION)[0],v=2.6;dark(f,v,3.3,1.7,3.3);lit(()=>{arch(f,v,3.3,5.75,.88,.35,.18,10);block(f,v-1,v+1,6.9,8,.18)})
    const way=[[17.3,-21.2],[31.1,-19],[57,-41]];loose('#8a5a44',WOOD,()=>{for(let i=1;i<3;i++){const a=way[i-1],b=way[i];k.beam([a[0],3.15,a[1]],[b[0],3.15,b[1]],2.4,.16)}});loose('#4a4744',IRON,()=>{for(let i=1;i<3;i++){const f=face(way[i-1],way[i]),n=Math.round(f.long/2.2);for(const s of [-1.1,1.1]){for(const y of [3.7,4.2])k.beam(p3(f,0,y,s),p3(f,f.long,y,s),.05);for(let j=0;j<=n;j++)k.beam(p3(f,f.long*j/n,3.1,s),p3(f,f.long*j/n,4.2,s),.05);for(let j=0;j<=n;j+=2)k.beam(p3(f,f.long*j/n,-1.6,s),p3(f,f.long*j/n,3.1,s),.12)}}})
  })

  if(alone===true)return
  // River, rocks, stepped bank and park.
  k.water([[-7000,3200],[7000,3200],[7000,-900],[260,-14],[120,-10],[60,-20],[60,-70],[-45,-70],[-60,-30],[-7000,-30]],0)
  loose('#cfc6b2',PAVING,()=>{for(let i=2;i<BANK.length-2;i++){const f=face(BANK[i+1],BANK[i]);for(let j=0;j<7;j++)block(f,-.3,f.long+.3,-1,.35+j*.42,-j*1.25,-j*1.25-1.35)}})
  for(let i=0;i<190;i++){const t=roll(),on=i<48?[[-50,-25],[-22,-28.5],[-15,-26.5],[-9.5,-18.5]]:i<96?[[19,-23],[25,-19.5],[25.6,-13],[29.8,-8],[36,-7],[65,-14]]:[[-15,-6],[-15.5,7.5],[-8,17],[4,19.5],[15,13.5],[19.5,-8]],s=t*(on.length-1),j=Math.min(on.length-2,Math.floor(s)),a=on[j],b=on[j+1],x=a[0]+(b[0]-a[0])*(s-j)+(roll()-.5)*3,z=a[1]+(b[1]-a[1])*(s-j)+(roll()-.5)*3;rock(x,z,1+roll()*1.1,'#8f897c')}
  for(let i=0;i<120;i++){const x=-150+roll()*330,z=bank(x)-24-roll()*110;if(Math.abs(x-62)<9||z<-190)continue;i%7===0?palm(x,z):tree(x,z,{h:7+roll()*6,kind:'round',ink:['#4b6138','#57693c','#41562f'][i%3]})}
  for(let i=0;i<40;i++){const x=-45+roll()*110;person(x,bank(x)-9-roll()*11,roll()*360,{coat:['#3f5a78','#a44b3c','#d9d4c7','#54603f'][i%4]})}for(const [x,z,y] of [[24,-20,3.25],[38,-25,3.25],[48,-33,3.25],[-6,0,7.96],[8,8,7.96],[-4,10,7.96],[6,-16,23.62],[2,12.6,7.96]])person(x,z,roll()*360,{y,coat:'#445a70'})
  boat(-70,60,0,70,{long:9,sail:'#f1ede2'});boat(95,120,0,250,{long:10,sail:'#f1ede2'})
}

export const castle={
  id:'belem',name:['Tower of Belém','Turm von Belém'],place:['Lisbon, Portugal','Lissabon, Portugal'],spot:[-9.21595,38.69155],zero:0,dem:'belem',usual:2026,seed:19,reach:200,
  soil:{uGrass:'#84935f',uDry:'#b9ab86',uSoil:'#b8a682',uRock:'#8f887a',uTree:'#4b6138'},sun:[222,40],air:['#6fa8e0','#e2e8ec'],haze:.00012,
  stages:[[2026,['Today','Heute'],['The tower after the restoration of 1845, which added shields, balustrades and pinnacles.','Der Turm nach der Restaurierung von 1845, die Schilde, Balustraden und Fialen hinzufügte.']]],
  home:[[2,11,-6],205,9,78],cover:[[1,14,-8],208,6,62],mini:{view:[[2,10,-8],208,24,86],foot:-2},
  sights:[
    [['Loggia over the river','Loggia über dem Fluss'],[3.2,16,-12],190,4,24],[['Our Lady and the bastion','Muttergottes und Bastion'],[1.5,11.5,-2],190,8,20],[['Balcony and corner turret','Balkon und Ecktürmchen'],[-1,14,-23],318,2,24],[['From the bank','Vom Ufer'],[2,12,-14],322,5,64],[['Rhinoceros','Nashorn'],[-2.2,4.6,-27.8],324,8,11],[['Shields and turrets','Schilde und Türmchen'],[4,27.5,-19],215,14,26],[['Watch turret of the bastion','Wachtürmchen der Bastion'],[-6,9.5,13],215,4,15],[['From above','Von oben'],[2,6,-6],200,52,70]
  ],
  cuts:[],
  story:[['King Manuel I had the tower built to guard the mouth of the Tagus. Work ran from about 1514 to 1520, led from 1516 by Francisco de Arruda. The ships to India and Brazil sailed past here.','König Manuel I. ließ den Turm bauen, um die Mündung des Tejo zu sichern. Gebaut wurde von etwa 1514 bis 1520, ab 1516 unter Francisco de Arruda. Hier fuhren die Schiffe nach Indien und Brasilien vorbei.'],['Under a turret in the north-west sits a carved rhinoceros. The model was an animal that came to Lisbon from India. Later the tower was a prison, a customs post and a lighthouse.','Unter einem Türmchen im Nordwesten sitzt ein steinernes Nashorn. Vorbild war ein Tier, das aus Indien nach Lissabon kam. Später war der Turm Gefängnis, Zollstelle und Leuchtturm.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']],['i',['Spanish, Portuguese and Dutch expansion','Spanische, portugiesische und niederländische Expansion']]],
  about:['Outlines and the main heights come from the map. Windows, turrets and ornaments follow photographs from the river, the north-west and the bastion. Carved ornament is simplified, and the rooms are left out.','Umrisse und Haupthöhen stammen aus der Karte. Fenster, Türmchen und Schmuck folgen Fotografien vom Fluss, von Nordwesten und von der Bastion. Der Bauschmuck ist vereinfacht, und die Räume fehlen.'],
  sources:[['getLISBON','https://getlisbon.com/discovering/belem-tower-the-landmark-of-lisbon/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
