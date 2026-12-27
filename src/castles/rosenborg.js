import {ASHLAR,BRICK,frame,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within} from './kit.js'
import {face,mason} from './facade.js'
import {lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'
import {drawTown,townOf} from './town.js'
import around from './towns/rosenborg.js'

// Rosenborg. Outlines and heights of roofs and towers from OpenStreetMap in metres around 12.5773 E, 55.6858 N, storeys by the scale of a straight
// view of the long front, windows and gables from photographs of three sides. Level 0 is the ground at the castle, the moat lies 4.2 m lower.
const MOAT=-4.2,PARK=-2.2,EAVES=13.3,RIDGE=20.5,TURN=39.7
// u metres along the castle from its north-west end, v metres from the garden front in the north-east to the long front in the south-west.
const P=(u,v)=>[-14.5+u*.769-v*.6393,-18.3+u*.6393+v*.769]
const moat=[[29.1,-49.9],[19.1,-36.7],[39.1,-12.7],[45.4,-20.1],[66.9,-8.2],[45.4,9.6],[39.1,6.1],[11.4,58.8],[-6.5,39.5],[-1.8,34.4],[-35,7.3],[-49.2,28.1],[11.4,79.8],[80.8,-12.7]]
const wall=[[-38.6,12.6],[-35,7.3],[-1.8,34.4],[-6.5,39.5],[11.4,58.8],[28.2,27]],isle=[[-31.4,-30.8],[-72.1,-5.4],...wall,[39.1,6.1],[45.4,9.6],[66.9,-8.2],[45.4,-20.1],[39.1,-12.7],[19.1,-36.7]]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// The King's Garden and the parade ground of the guards: drawn here, the town begins behind them.
const garden=[[67,-162],[-60,-42],[-200,136],[-54,205],[204,322],[224,316],[382,-24],[94,-166]],town=townOf(around)
const water=lakes([moat],{water:MOAT,deep:1.6,bank:3})
export function land(x,z,natural){
  if(within(moat,x,z))return water(x,z,PARK)
  if(within(isle,x,z)){const d=far(moat,x,z),brick=z>8&&x<30;return brick?-.05-(d<1.2?4:0):Math.min(-.05,MOAT+.5+(3.65)*soft(d,.2,9))}
  if(!within(garden,x,z))return town.dry(x,z)?PARK-.4:MOAT-2
  const near=x+z<-38?-.1-2.1*soft(x+z,-60,-30)*(z<-40?1:.4):PARK
  return water(x,z,PARK+(near-PARK)*soft(far(garden,x,z),0,16))
}
const BRICKS='#a98672',STONE='#bdac90',COPPER='#7fb39b',LEAD='#a7adb0',BLACK='#4b484b',GOLD='#d6ac3e',DARKBRONZE='#4f7f70'
const ROWS=[[1.35,2.35],[5.2,2.35],[10,2.35]],LINES=[.6,2.4,3.95,6.3,7.75,8.8,11.1,12.6]

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:'#38423f'}),{rows,ledge,block,arch,loose,figure,quoins,saddle}=m,n=nordic(k,m,{brick:BRICKS,pale:STONE,copper:COPPER,tile:BLACK,gold:GOLD}),{person,tree}=props(k,ground),r=renaissance(k,m,n,{stone:STONE,brick:BRICKS,roof:COPPER,turn:TURN})
  const {cross,bands,peaked,scrolled,dormer,stack,oct,eight,turned,belt,dressed,lantern,span}=r,story=(name,text,draw)=>k.using({item:{name,text}},draw),deck=(ring,ink,y,kind=PAVING)=>k.using({ink,kind,loose:true},()=>k.lid(ring,y)),{roll}=k
  const A=P(0,0),B=P(0,10.6),C=P(45.5,10.6),D=P(45.5,0),S=face(B,C),E=face(C,D),N=face(D,A),W=face(A,B),slope=(RIDGE-EAVES)/5.3,up={eaves:EAVES,slope}
  const win=(f,list,levels=ROWS,o={})=>levels.flatMap(([y,h])=>cross(f,y,list,{w:1.4,h,n:2,...o}))
  /* Iron ties, the ends of the beams in the wall. */
  const ties=(f,list,y)=>loose('#3b3634',IRON,()=>{for(const u of list){block(f,u-.035,u+.035,y-.35,y+.35,.07);block(f,u-.17,u+.17,y+.08,y+.14,.07)}})
  const pipe=(f,u,y1=EAVES)=>loose('#8fb5a3',PLAIN,()=>{const [x,z]=f.at(u,.14);k.cone(x,z,.08,.08,0,y1-.4,6);k.cone(x,z,.1,.2,y1-.5,y1-.1,6)})

  k.using({ink:BRICKS,kind:BRICK},()=>{
    /* ---- The long house ---- */
    const sU=[2.7,5.8,9.1,12.45,15.4,27.6+.9,30.7,33.5,36.5,39.6,42.7],nU=[3.8,17.5,28.4,42.2],south=win(S,sU),north=win(N,nU),slits=rows(S,[[.15,sU.map(u=>u+1.5).filter(u=>u<17||u>28),{n:1,w:.6,h:.4,kind:'rect',over:false,sill:false,back:'dark'}]])
    const doorN=rows(N,[[.9,[30.8],{n:1,w:1.25,h:2.3,kind:'round',back:'door',over:true,sill:false}]])
    story(['Long house','Langhaus'],['In 1606 Christian IV had a summer house of two storeys built in his new garden outside the ramparts. From 1613 to 1615 it was made twice as long, and later it got its third storey.','1606 ließ Christian IV. in seinem neuen Garten vor den Wällen ein Lusthaus mit zwei Geschossen bauen. Von 1613 bis 1615 wurde es doppelt so lang, später kam das dritte Geschoss hinzu.'],()=>{
      k.solid([A,B,C,D],-1,EAVES,{openings:[...south,...north,...slits,...doorN],under:false})
      for(const [f,o] of [[S,south],[N,[...north,...doorN]],[E,[]],[W,[]]]){bands(f,0,f.long,LINES,o);loose(STONE,PLAIN,()=>{ledge(f,0,f.long,.02,.35,.12);for(const y of [4.8,9.6])ledge(f,0,f.long,y,.2,.12);ledge(f,0,f.long,EAVES-.3,.3,.2)});for(const u of [0,f.long])quoins(f,u,.4,EAVES-.3,{ink:STONE,w:.65,h:.46})}
      ties(S,sU.map(u=>u+1.5).filter(u=>u<17||u>28),8.8);ties(S,sU.map(u=>u+1.5).filter(u=>u<17||u>28),4.2);pipe(S,.55);pipe(S,44.9);pipe(N,.6);pipe(N,44.9)
      loose('#4a463f',PLAIN,()=>{for(const u of [4.2,7.4,14,38,41.2,44.1]){block(S,u-.22,u+.22,1.3,1.5,.4);const [x,z]=S.at(u,.28);k.cone(x,z,.2,.12,1.5,1.75,8);k.cone(x,z,.09,.13,1.75,2.05,8);k.cone(x,z,.13,.05,2.05,2.2,8)}})
      saddle(B,A,C,D,P(.2,5.3),P(45.3,5.3),EAVES,RIDGE,{ink:COPPER,seams:.95,over:.3})
      for(const u of [9.3,36.6])dormer(S,u,{...up,w:4.1,top:EAVES+3,wide:[0],size:[1.35,1.75,2,2]});dormer(N,21.8,{...up,w:5.2,top:EAVES+2,wide:[]})
      for(const [u,y] of [[14.2,22.6],[20.2,22.6],[25.4,22.5],[31.1,22.5],[44.2,23.1],[.9,23.1]])stack(...P(u,5.3),RIDGE-1.4,y,{l:.95,w:.75,along:0})
    })
    /* ---- The two gables with their bays ---- */
    story(['Gables with bay windows','Giebel mit Erkern'],['Two bays of sandstone with leaden domes run up each end of the castle. The Knights’ Hall fills the whole top storey; since 1671 three silver lions have guarded the thrones there.','An jedem Ende des Schlosses steigen zwei Erker aus Sandstein mit Bleikuppeln auf. Der Rittersaal nimmt das ganze oberste Geschoss ein, seit 1671 bewachen dort drei silberne Löwen die Throne.'],()=>{
      for(const f of [E,W]){
        const c=f.long/2;for(const u of [2.75,7.85]){
          const w=2.75,o=.95,g=f.part(u-w/2,u+w/2,o),a=face(f.at(u-w/2,.02),g.at(0)),b=face(g.at(w),f.at(u+w/2,.02)),list=[...win(g,[w/2],ROWS,{w:1.65}),...[a,b].flatMap(h=>ROWS.flatMap(([y,H])=>cross(h,y,[[h.long/2,.45,H,1,2]],{hat:false,edge:.08})))]
          k.using({ink:STONE,kind:ASHLAR},()=>k.solid([f.at(u-w/2,-.1),g.at(0),g.at(w),f.at(u+w/2,-.1)],-.6,EAVES+.05,{openings:list,under:false}));loose(STONE,PLAIN,()=>{for(const h of [a,g,b])for(const y of [.6,4.55,8.95,EAVES-.3])ledge(h,0,h.long,y,.26,.15)})
          const [x,z]=g.at(w/2,-o/2+.05),ring=[...Array(14)].map((_,i)=>{const t=i/14*6.2832;return [Math.cos(t),Math.sin(t)]}),q=(R,y)=>ring.map(([s,t])=>[x+(f.d[0]*s*w*.52+f.n[0]*t*o*1.05)*R,y,z+(f.d[1]*s*w*.52+f.n[1]*t*o*1.05)*R]);loose(LEAD,PLAIN,()=>{k.box({...f.frame(0),x,z},w+.3,o+.35,EAVES+.05,EAVES+.2);const L=[[1,.2],[.97,.55],[.84,.95],[.6,1.25],[.3,1.42],[.02,1.48]].map(([R,y])=>q(R,EAVES+y));for(let i=0;i<5;i++)for(let j=0;j<14;j++){const e=(j+1)%14;k.quad(L[i][e],L[i][j],L[i+1][j],L[i+1][e])}k.cone(x,z,.16,.13,EAVES+1.4,EAVES+1.6,8);k.cone(x,z,.13,.01,EAVES+1.6,EAVES+2.6,8)})
        }
        scrolled(f,c,[[5.3,13.3],[5.3,13.9],[4.8,14.3],[4.65,14.8],[4.72,15.5],[4.35,16.1],[3.7,16.42],[3.05,16.5],[2.95,17.95],[2.4,18.15],[2.15,18.9],[1.75,19.65],[1.3,20.15],[1.25,20.4],[1.05,20.65],[1.08,21.2],[.78,21.6],[.78,22.4]],{thick:.65,cap:.0,tip:.01,curls:[[4.15,15,.5],[5,13.65,.3],[3.3,16.95,.26],[1.55,20.6,.2],[.72,20.85,.26]],spikes:[[5.1,14,1]],belts:[[14.05,4.85],[16.45,3.1],[18,3],[20.35,1.35],[22.35,.95]]})
        const g=f.part(0,f.long,.06),z0=f.frame(c,-.27);loose(STONE,PLAIN,()=>{for(const s of [-1,1])k.box({...z0,x:f.at(c+s*.38,-.27)[0],z:f.at(c+s*.38,-.27)[1]},.24,.6,22.5,23.3);arch(f,c,23.2,23.2,.26,.24,-.0,7);k.box(z0,1.15,.75,23.55,23.75);k.cone(z0.x,z0.z,.45,.18,23.75,24.05,8);k.cone(z0.x,z0.z,.18,.02,24.05,25.4,8)
          for(const s of [-1,1]){arch(g,c+s*2.15,15.35,15.35,.5,.17,.08,16,0,360);block(g,c+s*2.15-.1,c+s*2.15+.1,14.3,14.75,.08);block(g,c+s*2.15-.1,c+s*2.15+.1,15.95,16.3,.08);block(g,c+s*1.75-.12,c+s*1.75+.12,16.6,18,.1);block(g,c+s*2.8-.12,c+s*2.8+.12,16.6,18,.1)}
          block(g,c-.75,c+.75,14.45,14.7,.3);for(const s of [-1,1]){block(g,c+s*.65-.12,c+s*.65+.12,14.7,17,.14);k.beam(n.at(g,c+s*.3,14.4,.05),n.at(g,c+s*1.4,13.75,.05),.1,.2)}arch(g,c,17,17,.55,.22,.14,9);block(g,c-.35,c+.35,18.3,18.45,.1);block(g,c-.42,c-.3,18.45,19.9,.1);block(g,c+.3,c+.42,18.45,19.9,.1);arch(g,c,19.8,19.8,.32,.12,.1,7)})
        loose('#dcd4c4',PLAIN,()=>n.sheet(g,[[c-.52,14.7],[c+.52,14.7],[c+.52,17],...Array.from({length:7},(_,i)=>[c+Math.cos(i/6*Math.PI)*.52,17+Math.sin(i/6*Math.PI)*.52]),[c-.52,17]],.02));{const [x,z]=g.at(c,.16);figure(x,14.72,z,2,{ink:STONE,turn:f.turn+90,n:7})}for(const s of [-1,1]){const [x,z]=f.at(c+s*2.7,-.27);figure(x,18.15,z,1.9,{ink:'#a89a80',turn:f.turn+90,arm:s>0,n:7})}
        cross(g,16.75,[[c-1.17,.9,1.05,1,1],[c+1.17,.9,1.05,1,1]],{hat:false,sill:false,edge:.1});loose('#363e45',PLAIN,()=>{for(const s of [-1,1])n.sheet(g,[[c+s*1.17-.45,16.75],[c+s*1.17+.45,16.75],[c+s*1.17+.45,17.8],[c+s*1.17-.45,17.8]],.02)})
        bands(g,.6,10,[14.55],[]);bands(g,1.1,c-3.05,[15.35]);bands(g,c+3.05,9.5,[15.35]);bands(g,3.3,7.3,[18.85]);bands(g,3.9,6.7,[19.7]);ties(g,[c-1,c+1],18.75)
      }
    })
    /* ---- Great tower ---- */
    story(['Great tower','Großer Turm'],['The tallest tower stands on the side facing the old ramparts. Statues guard the corners of its gallery, and three open lanterns of copper stand one above the other in its spire.','Der höchste Turm steht auf der Seite zu den alten Wällen. Statuen bewachen die Ecken seines Umgangs, und in der Spitze stehen drei offene Laternen aus Kupfer übereinander.'],()=>{
      const c=[P(19.6,10.5),P(19.6,17.2),P(26.2,17.2),P(26.2,10.5)],w=face(c[0],c[1]),s=face(c[1],c[2]),e=face(c[2],c[3]),b=face(c[3],c[0]),LV=[...ROWS,[14.9,2.3],[18.95,2.3],[22.9,2.4]],TOP=26.8,o=[...win(s,[3.2],LV),...win(w,[3.6],LV),...LV.slice(1).flatMap(([y,h])=>cross(e,y,[[2,1.1,h,2,2]],{}))],back=win(b,[3.3],[[22.9,2.4]])
      k.solid(c,-1,TOP,{openings:[...o,...back],under:false});for(const f of [w,s,e,b]){const l=f===b?[23.9,25.6]:[...LINES,14.2,15.9,17.4,18.4,20.1,21.5,22.4,24.1,25.6];bands(f,0,f.long,l,[...o,...back]);loose(STONE,PLAIN,()=>{ledge(f,0,f.long,.02,.35,.12);for(const y of [4.8,9.6,14.4,18.6,22.55])ledge(f,0,f.long,y,.2,.12);ledge(f,0,f.long,TOP-.3,.3,.22)});for(const u of [0,f.long])quoins(f,u,f===b?21:.4,TOP-.3,{ink:STONE,w:.7,h:.46});if(f!==b)ties(f,[1.1,5.6],8.8),ties(f,[1.1,5.6],13.2),ties(f,[1.1,5.6],17.9),ties(f,[1.1,5.6],21.9)}
      deck(c,LEAD,TOP+.02,PLAIN);for(const [x,z] of [P(20.1,16.7),P(25.7,16.7),P(20.1,11),P(25.7,11)]){loose(STONE,PLAIN,()=>k.box(frame(x,z,TURN),.75,.75,TOP,TOP+.35));figure(x,TOP+.35,z,1.8,{ink:'#a89a80',turn:TURN+180,arm:x>-3,n:7})}
      const [x,z]=P(22.9,13.9),R=3.42,q=oct(x,z,R,TOP-.2,30.4,Array.from({length:8},(_,i)=>[i,[[27.5,{w:.75,h:1.85}]]]));dressed(x,z,R,[27.2,28.4,29.6],q,[0,1,2,3,4,5,6,7],{y0:TOP,y1:30.1,corner:.45});for(let i=0;i<8;i++){const f=eight(x,z,R,i);peaked(f,f.long/2,29.45,1.2,.25,.14)}belt(x,z,R,30,.3,.25)
      turned(x,z,[[3.95,30.35],[3.85,30.6],[3.2,31.7],[2.65,32.7],[2.55,32.9]],{seams:24});lantern(x,z,2.35,32.8,36,{w:.4});turned(x,z,[[2.3,35.5],[2.5,35.8],[2.45,36.05],[2.9,36.25],[2.8,36.5],[2.1,37.3],[1.7,37.75],[1.65,37.9]],{seams:16});lantern(x,z,1.58,37.8,40.5,{w:.32});turned(x,z,[[1.55,40.2],[1.75,40.4],[1.7,40.6],[1.98,40.75],[1.9,41],[1.4,41.6],[1,42],[.95,42.2]],{seams:16});lantern(x,z,.88,42.1,43.8,{w:.2});turned(x,z,[[.9,43.6],[1.12,43.8],[1.05,44],[.55,44.8],[.25,45.5],[.32,45.8],[.2,46.1],[.07,46.6]],{seams:8});flag(x,z,46.4,6)
      // The small stair beside it and the annexe.
      const [a,d]=P(26.5,11.95);k.solid(r.ring(a,d,1.65),-1,24.6,{under:false});const y=eight(a,d,1.65,2);cross(y,23,[[y.long/2,.55,1,1,1]],{hat:false});loose(STONE,PLAIN,()=>{for(const i of [1,2,3])for(const v of [4.8,9.6,14.4,18.6,22.55])ledge(eight(a,d,1.65,i),0,1.26,v,.2,.1)});dressed(a,d,1.65,[1.6,3.2,6.4,8,11.2,12.8,16,17.4,20.1,21.4,24],[],[1,2,3],{y0:.4,y1:24.4,corner:.32});turned(a,d,[[1.9,24.55],[1.85,24.75],[1.5,25.3],[.8,25.8],[.05,25.95]],{ink:LEAD,n:16});loose('#363e45',PLAIN,()=>{for(const v of [2,6.2,10.6,15.2,19.4])n.sheet(y,[[.36,v],[.9,v],[.9,v+1.05],[.36,v+1.05]],.03)})
      const g=[P(16.9,10.5),P(16.9,13.4),P(19.7,13.4),P(19.7,10.5)],h=face(g[1],g[2]),v=win(h,[1.4],ROWS,{w:.9});k.solid(g,-1,EAVES+.2,{openings:v,under:false});for(const f of [h,face(g[0],g[1])]){bands(f,0,f.long,LINES,v);loose(STONE,PLAIN,()=>{for(const y of [4.8,9.6,EAVES-.1])ledge(f,0,f.long,y,.2,.12)});quoins(f,f===h?0:f.long,.4,EAVES-.3,{ink:STONE,w:.55,h:.46})}loose(LEAD,PLAIN,()=>{const q=(p,y)=>[p[0],y,p[1]];k.quad(q(P(16.7,13.6),EAVES+.2),q(P(19.6,13.6),EAVES+.2),q(P(19.6,10.4),EAVES+2.2),q(P(16.7,10.4),EAVES+2.2));k.polygon([q(P(16.7,13.6),EAVES+.2),q(P(16.7,10.4),EAVES+2.2),q(P(16.7,10.4),EAVES+.2)])})
    })
    /* ---- Two towers and the stair on the garden side ---- */
    story(['Garden towers','Gartentürme'],['Two square towers with domes and lanterns stand on the side of the King’s Garden, and between them the eight-sided stair tower of 1634.','Zwei quadratische Türme mit Hauben und Laternen stehen zum Königsgarten hin, dazwischen der achteckige Treppenturm von 1634.'],()=>{
      for(const [u0,u1] of [[6.9,13.3],[31.1,38]]){
        const c=[P(u0,-4.75),P(u0,.1),P(u1,.1),P(u1,-4.75)],w=face(c[0],c[1]),e=face(c[2],c[3]),f=face(c[3],c[0]),L=f.long,TOP=20.8,LV=[...ROWS,[14.3,2.2],[18,2.05]],o=[...win(f,[L/2],LV.slice(0,4)),...win(f,[L/2],[LV[4]],{hat:false}),...[w,e].flatMap(g=>[...win(g,[2.4],LV.slice(0,4),{w:1.15}),...win(g,[2.4],[LV[4]],{hat:false,w:1.15})])],b=face(c[1],c[2]),bo=win(b,[L/2],[LV[4]],{hat:false})
        k.solid(c,-1,TOP,{openings:[...o,...bo],under:false});for(const g of [w,e,f,b]){bands(g,0,g.long,g===b?[18.6,19.8]:[...LINES,14.4,15.3,16.6,18.6,19.8],[...o,...bo]);loose(STONE,PLAIN,()=>{ledge(g,0,g.long,.02,.35,.12);for(const y of g===b?[]:[4.8,9.6,13.7,17.4])ledge(g,0,g.long,y,.2,.12);ledge(g,0,g.long,TOP-.3,.3,.25);for(let i=0;i<=8;i++)block(g,g.long*i/8-.08,g.long*i/8+.08,TOP-.6,TOP-.3,.3)});for(const q of [0,g.long])quoins(g,q,g===b?14:.4,TOP-.6,{ink:STONE,w:.6,h:.46});if(g===f)for(const y of [4.2,8.8,13,16.9])ties(g,[.9,L-.9],y)}
        const ring=[P(u0-.35,-5.1),P(u0-.35,1.6),P(u1+.35,1.6),P(u1+.35,-5.1)];k.solid([P(u0,0),P(u0,1.3),P(u1,1.3),P(u1,0)],15,TOP,{under:false})
        m.hood(ring,[[0,TOP],[.12,TOP+.25],[.45,TOP+1.2],[.9,TOP+2.1],[1.5,TOP+2.9],[2.1,TOP+3.4],[2.3,TOP+3.55]],{ink:COPPER,seams:.85})
        const [x,z]=P((u0+u1)/2,-1.75),y=TOP+3.5;turned(x,z,[[1.65,y-.3],[1.6,y],[1.5,y+.15]],{});lantern(x,z,1.36,y,y+2.9,{w:.3,core:.2});turned(x,z,[[1.35,y+2.55],[1.5,y+2.75],[1.5,y+2.95],[1.8,y+3.1],[1.7,y+3.35],[1.1,y+4.1],[.8,y+4.5]],{seams:8});lantern(x,z,.7,y+4.4,y+5.9,{w:.18});turned(x,z,[[.7,y+5.7],[.9,y+5.9],[.85,y+6.05],[.4,y+6.8],[.2,y+7.3],[.28,y+7.5],[.06,y+8]],{seams:8});flag(x,z,y+7.8,4.4)
        for(const [q,t] of [[u0+1.2,-3.6],[u1-1.2,-3.6]])stack(...P(q,t),TOP+1,TOP+4.7,{l:.8,w:.65,ink:'#a89b8c'})
      }
      const [x,z]=P(23.1,-3.55),R=2.62,F=0,sm=(y,h=1.5)=>[y,{w:.7,h}],o=oct(x,z,R,-1,14.2,[[0,[[.1,{w:1.35,h:2.4,kind:'round',back:'door'}],sm(4),sm(7.4),sm(11.4,1.7)]],[1,[sm(2.4),sm(5.8),sm(9),sm(11.4,1.7)]],[7,[sm(3.2),sm(6.6),sm(9.8),sm(11.9,1.5)]],[2,[sm(6),sm(11.4,1.7)]],[6,[sm(6),sm(11.4,1.7)]]])
      dressed(x,z,R,[1.4,2.9,3.6,5.4,6.7,8.4,10.4,11.2,12.4],o,[0,1,2,6,7],{y0:.4,y1:13.7,corner:.42});for(const y of [4.8,9.6])belt(x,z,R,y,.2,.12);belt(x,z,R,13.7,.35,.3);turned(x,z,[[3.15,14.15],[3.05,14.4],[2.8,15.4],[2.2,16.5],[1.3,17.3],[.6,17.9],[.25,18.6],[.04,20.6]],{seams:16});for(const i of [0,1,7]){const f=eight(x,z,R,i);for(const [y,h] of i?[]:[[4,1.5],[7.4,1.5]])peaked(f,f.long/2,y+h+.15,1.2,.25,.13)}{const f=eight(x,z,R,F);loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,f.long/2+s*.88-.13,f.long/2+s*.88+.13,0,2.7,.2)});peaked(f,f.long/2,2.75,2,.4,.22)}
      k.solid([P(20.6,-1.2),P(20.6,.1),P(25.6,.1),P(25.6,-1.2)],-1,14,{under:false})
      // Steps to the garden door.
      loose(STONE,PLAIN,()=>{for(let i=0;i<5;i++)block(N,29.8-i*.02,31.8+i*.02,-.1,.88-i*.18,.7+i*.32)})
    })
  })
  function flag(x,z,y,h){loose('#3b3f3f',IRON,()=>{k.cone(x,z,.07,.03,y,y+h,6);for(let i=0;i<8;i++){const t=i/8*6.2832;k.beam([x,y+h*.24,z],[x+Math.cos(t)*.42,y+h*.24+(i%2?.16:-.12),z+Math.sin(t)*.42],.04)}});loose(GOLD,IRON,()=>{for(const [q,w] of [[.45,.2]]){k.cone(x,z,.03,w,y+h*q-w,y+h*q,9);k.cone(x,z,w,.03,y+h*q,y+h*q+w,9)}const q=[[x,y+h*.6,z],[x+h*.17,y+h*.6,z+.2],[x+h*.17,y+h*.73,z+.2],[x,y+h*.73,z]];k.quad(...q);k.quad(...[...q].reverse())})}

  /* ---- Bastions, moat and bridge ---- */
  k.using({loose:true},()=>{
    story(['Moat and bastion','Graben und Bastion'],['Brick walls and a moat protected the summer house of the king. The kings lived here at times until the early 18th century. Their treasures have been kept in the castle since the middle of the 17th century, and it opened as a museum in 1838.','Ziegelmauern und ein Graben schützten das Lusthaus des Königs. Bis ins frühe 18. Jahrhundert wohnten die Könige zeitweise hier. Ihre Schätze liegen seit der Mitte des 17. Jahrhunderts im Schloss, 1838 wurde es als Museum geöffnet.'],()=>{
      const line=[...wall.slice(1)];for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),q=(o,t)=>[f.at(-.1,o),f.at(f.long+.1,o),f.at(f.long+.1,-t),f.at(-.1,-t)];k.using({ink:'#9c9488',kind:RUBBLE},()=>k.solid(q(.3,1.4),MOAT-1.8,MOAT+.35,{under:false}));k.using({ink:'#a06f5e',kind:BRICK},()=>k.solid(q(0,1.2),MOAT+.35,.55,{under:false}));loose('#4f4c50',TILES,()=>k.roof(f.frame(f.long/2,-.6),f.long+.3,1.2,.55,.35,{over:.18}))}
      const g=face(wall[0],[-72.1,-5.4]),h=face([-72.1,-5.4],[-31.4,-30.8]);for(const f of [face(g.at(g.long),g.at(0)),h])k.using({ink:'#a06f5e',kind:BRICK},()=>k.solid([f.at(0,.3),f.at(f.long,.3),f.at(f.long,-.3),f.at(0,-.3)],-1,1.7,{under:false}))
      n.shore([[39.1,6.1],[45.4,9.6],[66.9,-8.2],[45.4,-20.1],[39.1,-12.7],[19.1,-36.7]],MOAT-.6,MOAT+.4,{out:1,wide:.6,every:1.8});n.shore([[-49.2,28.1],[11.4,79.8],[80.8,-12.7],[29.1,-49.9]],MOAT-.6,MOAT+.5,{out:-1,wide:.6,every:2})
      // The green bridge to the garden.
      const a=[27.6,22.7],b=[46.6,37.2],f=face(a,b),y=u=>.02-2.1*soft(u,3,f.long),c=8;for(let i=0;i<c;i++){const u=f.long*i/c,v=f.long*(i+1)/c,e=(q,w)=>n.at(f,q,y(q),w);k.using({ink:'#8a7c68',kind:PLAIN},()=>{k.quad(e(u,2),e(v,2),e(v,-2),e(u,-2));k.quad(n.at(f,u,y(u)-.4,2),n.at(f,v,y(v)-.4,2),e(v,2),e(u,2));k.quad(n.at(f,v,y(v)-.4,-2),n.at(f,u,y(u)-.4,-2),e(u,-2),e(v,-2))});loose('#3f5a45',IRON,()=>{for(const w of [-1.9,1.9]){k.beam(e(u,w),n.at(f,u,y(u)+1.15,w),.1);for(const h of [.6,1.1])k.beam(n.at(f,u,y(u)+h,w),n.at(f,v,y(v)+h,w),.06)}if(i%2)for(const w of [-1.5,1.5])k.beam(n.at(f,u,MOAT-1,w),e(u,w),.3)})}
      for(const w of [-2.5,2.5]){const [x,z]=f.at(-.3,w);k.using({ink:'#a06f5e',kind:BRICK},()=>k.box(f.frame(-.3,w),.9,.9,-1,2.3));loose(STONE,PLAIN,()=>{k.box(f.frame(-.3,w),1.15,1.15,2.3,2.5);k.cone(x,z,.35,.35,2.5,2.9,10);k.cone(x,z,.35,.02,2.9,3.2,10)})}
    })
    story(['Two lying lions','Zwei liegende Löwen'],['Two lions lie on stone bases at the bridge from the King’s Garden to the castle. Christian IV laid the garden out in 1606.','Zwei Löwen liegen auf Steinsockeln an der Brücke vom Königsgarten zum Schloss. Christian IV. legte den Garten 1606 an.'],()=>{
      for(const [x,z] of [[50,36.4],[46.7,41]]){const f=frame(x,z,TURN+90),y=ground(x,z),p=(a,b,c)=>[x+a*f.ux-b*f.uz,y+c,z+a*f.uz+b*f.ux];loose(STONE,PLAIN,()=>{k.box(f,2.9,1.2,y-.4,y+.2);k.box(f,2.6,.95,y+.2,y+1)});loose(DARKBRONZE,PLAIN,()=>{k.beam(p(-.95,0,1.35),p(.55,0,1.5),.62,.62);k.beam(p(.4,0,1.55),p(.85,0,2),.62,.6);k.beam(p(.7,0,2.05),p(1.15,0,1.98),.42,.44);k.beam(p(1.1,0,1.92),p(1.32,0,1.88),.28,.24);for(const s of [-.24,.24]){k.beam(p(.3,s,1.12),p(1.25,s,1.1),.17,.17);k.beam(p(-1,s*1.4,1.15),p(-.4,s*1.4,1.15),.22,.3)}k.beam(p(-1.05,0,1.2),p(-1.1,.5,1.1),.1)})}
    })
    deck([P(-7,-1),P(-7,17.6),P(50,17.6),P(50,-1),P(46,-7),P(-3,-7)],'#b0a691',.02);deck([P(46,8),[27,24.2],[29.4,21.4],P(50,5)],'#b0a691',.03)
    const path=(pts,w,ink='#b9ad95')=>loose(ink,PAVING,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.round(f.long/6));for(let j=0;j<c;j++){const a=f.long*j/c,b=f.long*(j+1)/c,g=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+.08,z]};k.quad(g(a,w/2),g(b,w/2),g(b,-w/2),g(a,-w/2))}}})
    path([[-40,70],[-96,146]],64);path([[46.6,37.2],[98,74]],5);path([[-28.5,-86],[-8,-53],[-8,-27]],3.5);path([[2,150],[100,16],[150,-52]],5);path([[50.5,31],[118,-60]],3.5);path([[44,47],[190,165]],5);path([[80,-5],[210,95]],5)
    for(const [u,v] of [[4.2,14.5],[11,14.5],[30,14.5],[37.8,14.5],[44.5,14.5],[17.2,18.5]]){const [x,z]=P(u,v);loose('#6b5a45',PLAIN,()=>{k.box(frame(x,z,TURN),.8,.8,0,.75);k.cone(x,z,.05,.05,.7,1.7,5)});loose('#4d6b33',LEAVES,()=>{k.cone(x,z,.35,.85,1.6,2.1,9);k.cone(x,z,.85,.8,2.1,2.7,9);k.cone(x,z,.8,.2,2.7,3.25,9)})}
    /* ---- Houses round the castle ---- */
    const H=(a,b,d,y,t,o)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=(s,e=3.3)=>[[s,span(1.8,L-1.8,e),{n:1,w:1.1,h:1.6,kind:'rect',over:false,sill:false,rim:0,frame:['#e3dccb',.1],bars:[2,3,'#e9e4d6']}]],g=Math.min(ground(...a),ground(...b));n.house(a,b,d,g-1.5,g+y,g+t,{ink:BRICKS,roof:BLACK,kind:BRICK,front:[...w(g+1),...y>5?w(g+4.2):[]],back:[...w(g+1),...y>5?w(g+4.2):[]],...o})}
    H([-31.6,-18.5],[-12.7,-35.4],6.3,5.6,10.3,{});H([-32.5,-74.8],[-41,-83.3],19,6,11.5,{ink:'#d9cfb4',kind:PLAIN});H([-54.5,-69.8],[-45.9,-61.3],.6,3,3.2,{ink:'#a4614c'})
    const red={ink:'#a96a55'};H([-85.9,-16],[-201.5,129.4],8,5.4,8.6,red);H([-64.4,-42],[-78.4,-24.4],7,5.4,8.6,red);H([35.3,-140],[-6.9,-101.3],10,4.5,8,{ink:'#d9cfb4',kind:PLAIN});H([3.2,-89.8],[14.9,-79.6],11,4,7.4,{ink:'#d9cfb4',kind:PLAIN});H([-65.7,4.8],[-73.1,13.8],12,3.2,5,red)
    // The pavilion at the corner of the garden and the parade ground.
    H([14,92],[20,97],6,3,6.4,{ink:'#e0c062',roof:'#b5573c',kind:PLAIN,hip:3})
    const hedge=(q,h=1.4)=>{for(let i=0;i<q.length-1;i++){const [a,b]=[q[i],q[i+1]],y=Math.max(ground(...a),ground(...b));n.hedge([a,b],y,{h,w:1})}}
    hedge([[-57.5,28.1],[11.1,84.9]]);hedge([[82.3,-8.3],[80.8,-14.1],[19.7,-58.1]]);hedge([[41.4,-74.7],[93.2,-38.1]]);hedge([[98,-36.6],[83.3,-16.6]]);hedge([[-44.1,-56.9],[-26.9,-37.8]]);hedge([[-49.3,-52.8],[-32.2,-33.6]]);hedge([[73.9,39.6],[64,32.1],[71.9,21.7]]);hedge([[75.4,17.1],[82.7,7.5],[93,15.3]]);hedge([[97.1,41.5],[89.5,51.4],[79.2,43.6]])
    // Rose garden with its beds.
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){const x=27+i*8.6+j*3.7,z=-66+i*6-j*5.2;if(Math.hypot(x,z)>50){const y=ground(x,z);loose('#5b7a3a',LEAVES,()=>k.box(frame(x,z,125),6.2,3.6,y,y+.45));loose(['#c0566a','#d98a4e','#e4d6d0'][(i+j)%3],LEAVES,()=>{for(let q=0;q<6;q++)k.cone(x+(q%3-1)*1.6,z+(q%3-1)*1.1+(q>2?1:-1)*.7,.35,.1,y+.4,y+.8,5)})}}
    // The bowling green avenues of limes in the King's Garden.
    const lime=(a,b,e=8)=>{const f=face(a,b);for(let u=0;u<f.long;u+=e){const [x,z]=f.at(u,0);tree(x,z,{h:12+roll()*2,kind:'crown'})}}
    for(const o of [-9,-3.5,3.5,9]){const f=face([52,40],[196,152]).part(42,170,o);lime(f.at(0),f.at(f.long))}for(const o of [-9,-3.5,3.5,9]){const f=face([84,-4],[214,96]).part(24,150,o);lime(f.at(0),f.at(f.long))}lime([2,100],[-62,190],9);lime([96,60],[60,112],9)
    for(let i=0;i<60;i++){const x=95+roll()*150,z=-170+roll()*330;if(x+z*.4<120||!within(garden,x,z))continue;tree(x,z,{h:11+roll()*6,kind:'crown'})}for(const [x,z,h,q] of [[-7,-52,11],[4,-56,12],[22,-52,10],[52,-8,9],[31,-24,11],[-54,-2,9],[-60,-8,8],[-42,-24,9],[30,-54,8,'bush'],[58,-52,12],[-30,-60,12],[-20,-52,10]])tree(x,z,{h,kind:q||'round'})
    for(let i=0;i<22;i++){const [x,z]=i<12?P(2+roll()*44,13.5+roll()*3.6):i<17?P(8+roll()*20,-9-roll()*4):[48+roll()*20,40+roll()*14];person(x,z,roll()*360,{coat:['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'][i%5]})}
    for(const u of [15.4,27.4]){const [x,z]=P(u,15.2);person(x,z,TURN+180,{coat:'#27304a'});loose('#17171a',PLAIN,()=>k.cone(x,z,.17,.13,1.6,1.96,8))}
  })
  story(['The town','Die Stadt'],['Rosenborg once stood outside the ramparts of Copenhagen. Today the city surrounds the King’s Garden, and the Botanical Garden lies across the street.','Rosenborg stand einst vor den Wällen von Kopenhagen. Heute umgibt die Stadt den Königsgarten, und gegenüber liegt der Botanische Garten.'],()=>
    drawTown(k,town,{y:PARK,sea:MOAT,open:garden,clear:(x,z)=>within(garden,x,z)&&Math.hypot(x,z)<170,tree}))
}

export const castle={
  id:'rosenborg',name:['Rosenborg Castle','Schloss Rosenborg'],place:['Denmark','Dänemark'],spot:[12.5773,55.6858],zero:9,dem:'rosenborg',usual:2025,seed:31,reach:230,
  soil:{uGrass:'#6b8a40',uDry:'#7f8f4a',uSoil:'#837a62',uRock:'#7f7a62',uTree:'#435a2c'},sun:[235,38],air:['#86acd2','#dbe4e6'],haze:.00014,sea:{y:MOAT,ink:'#3d5a58'},fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The castle in the King’s Garden in the middle of Copenhagen.','Das Schloss im Königsgarten mitten in Kopenhagen.']]],
  home:[[0,14,4],188,13,98],cover:[[0,15,3],180,8,84],mini:{view:[[0,12,4],190,24,110],foot:-5},
  sights:[
    [['Long front','Langseite'],[-3,16,4],219,4,76],[['Gable and bays','Giebel und Erker'],[17,12,15],128,4,42],[['Garden towers','Gartentürme'],[4,12,-5],38,6,66],[['Spire of the great tower','Spitze des großen Turms'],[-6,36,6],205,8,44],
    [['Bridge and lions','Brücke und Löwen'],[36,3,28],118,8,46],[['Moat and bastion','Graben und Bastion'],[6,6,30],176,8,76],[['King’s Garden from above','Königsgarten von oben'],[30,0,10],215,40,240]
  ],
  cuts:[],
  story:[
    ['In 1606 Christian IV bought land outside the ramparts of Copenhagen, laid out the King’s Garden and had a small house of two storeys built in it. By 1615 it was twice as long and had towers and bay windows, later came a third storey. It has been called Rosenborg since 1624, and the stair tower of 1634 completed it.','1606 kaufte Christian IV. Land vor den Wällen von Kopenhagen, legte den Königsgarten an und ließ darin ein kleines Haus mit zwei Geschossen bauen. Bis 1615 wurde es doppelt so lang und erhielt Türme und Erker, später ein drittes Geschoss. Seit 1624 heißt es Rosenborg, der Treppenturm von 1634 vollendete es.'],
    ['In February 1648 the dying king had himself brought to Rosenborg, where he died in his bedroom. His successors used the castle until the early 18th century and kept their treasures in it. In 1838 it opened as a museum.','Im Februar 1648 ließ sich der sterbende König nach Rosenborg bringen und starb dort in seinem Schlafzimmer. Seine Nachfolger nutzten das Schloss bis ins frühe 18. Jahrhundert und verwahrten hier ihre Schätze. 1838 wurde es als Museum geöffnet.']
  ],
  themes:[],
  sources:[['lex.dk: Rosenborg Slot','https://lex.dk/Rosenborg_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Outlines and heights of roofs and towers follow OpenStreetMap; the storeys were read by scale from a straight view of the long front, windows and gables from photographs of three sides. Expected error of the heights: about one metre. The north-west gable is drawn like the south-east one. Garden and trees are simplified. The houses of the town stand on their real outlines, their heights are partly recorded and partly estimated, and their windows and colours are only a likeness.','Umrisse und Höhen von Dächern und Türmen folgen OpenStreetMap, die Geschosse wurden nach Maßstab aus einer geraden Ansicht der Langseite abgelesen, Fenster und Giebel aus Fotografien von drei Seiten. Erwarteter Fehler der Höhen: etwa ein Meter. Der Nordwestgiebel ist wie der im Südosten gezeichnet. Garten und Bäume sind vereinfacht. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind teils verzeichnet, teils geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
