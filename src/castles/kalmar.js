import {area,ASHLAR,frame,grow,IRON,PAVING,PLAIN,PLASTER,RUBBLE,WOOD,within} from './kit.js'
import {face,mason,side} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {renaissance} from './renaissance.js'
import {drawTown,townOf} from './town.js'
import around from './towns/kalmar.js'

// Kalmar. Outlines from OpenStreetMap in metres around 16.3553 E, 56.6582 N. Heights fitted to photographs of the south-west, south-east and north
// fronts with the corners of the plan, windows from photographs of the fronts and the court. Level 0 is the court, about 4.5 m above the sea.
const SEA=-4.5,FOSSE=-1.2,CROWN=14.3,RIDGE=19.5
const court=[[6.9,51.5],[-10.8,38.8],[8.5,.7],[33.3,21.5],[20.8,38.6]]
const shell=[[-2.6,-17.9],[-9.2,-.9],[-20.6,13.2],[-23.5,32.6],[-30.7,41.1],[-21.2,42.8],[3.3,60.6],[4.8,70.5],[15,61.9],[34.5,55.7],[36.1,44.7],[51.9,34.6],[47.8,23.9],[50.3,12.5],[43.5,5.9],[22.2,-16],[5.2,-20.7],[3.1,-29.4]]
const inner=[[12.9,75.1],[28.1,78.7],[68,13.7],[-2.1,-43.3],[-6.3,-41.4],[-16,-26.1],[-54.5,58.9],[-57.4,60.5],[-55.6,63.7],[-.9,80.7],[7.7,77.7]]
const outer=[[-4.1,-72.5],[-23,-67.6],[-82.5,68.7],[-77.2,83.1],[14.6,104],[27.6,98],[86.2,1.5],[83.7,-11.7]]
const isle=[[-14.5,-98.1],[-25.2,-95.8],[-39.7,-74.4],[-37.8,-55.8],[-48.5,-25.9],[-86.5,60.8],[-97.8,65.3],[-103.5,76.1],[-101.3,85.3],[-91.8,94.1],[-79.6,93.9],[3.1,111.5],[12.2,123],[22.5,129.9],[35.9,127.1],[62.3,100.3],[96.8,34.7],[111.5,-7.3],[107.6,-18.3],[99.8,-24.7],[79.6,-27.1],[7,-76.7],[-6.3,-93.8]]
const ravelin=[[-77.7,-33.4],[-90,-38.5],[-89.4,-46.2],[-131.9,-36.9],[-110.1,.5],[-95.2,7.3],[-88,-4],[-80,-12]]
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const town=townOf(around)
export function land(x,z,natural){
  if(within(inner,x,z))return within(shell,x,z)?-.35:FOSSE
  if(within(outer,x,z)){
    // The rampart: a grass slope from the sea wall up to its crest, then the walk above the dry moat.
    const a=far(outer,x,z),b=far(inner,x,z),t=a/(a+b);if(a<2.6)return -3.6;return t<.6?-1+7*Math.min(1,Math.max(0,(t-.06)/.5)):6-1.5*soft(t,.68,.95)
  }
  if(within(ravelin,x,z))return Math.min(-1.3,SEA+.4+far(ravelin,x,z)*1.4)
  if(within(isle,x,z))return Math.min(-3,SEA+.2+far(isle,x,z)*.25)
  const d=Math.hypot(x,z)
  if(d>135&&(town.dry(x,z)||natural>SEA+.9))return Math.max(natural,SEA+.9)
  return SEA-1-Math.min(3,far(isle,x,z)*.2)
}
const OCHRE='#c39a70',CREAM='#ddd2b6',PALE='#b6aa95',LIME='#d5cab0',SLATE_='#686b71',COPPER='#8fbfa9',DARKGREEN='#5b7f77',STONE='#a59a88',WHITE='#ece7da',GOLD='#d6ac3e'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:SLATE_,metal:'#3a4340'}),{rows,ledge,block,arch,loose,hood,pilaster,saddle}=m,n=nordic(k,m,{brick:'#a9694f',pale:LIME,copper:COPPER,tile:SLATE_,gold:GOLD}),{person,banner,boat,tree}=props(k,ground)
  const r=renaissance(k,m,n,{stone:LIME,brick:OCHRE,roof:COPPER,turn:0}),{scrolled}=r,story=(name,text,draw)=>k.using({item:{name,text}},draw),plaster=(ink,draw)=>k.using({ink,kind:PLASTER},draw)
  const V=([x,z],y)=>[x,y,z],mid=(p,q,t=.5)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  /* ---- Windows ---- */
  const pane={n:1,w:1.15,h:2.5,kind:'rect',over:false,sill:false,rim:0,frame:[WHITE,.09],bars:[4,6,WHITE],deep:.35},small={...pane,w:1,h:1.25,bars:[4,3,WHITE]},hole={n:1,w:.45,h:.5,kind:'rect',over:false,sill:false,rim:0,back:'dark',deep:.6},eye={n:1,w:.95,h:1.05,kind:'rect',over:false,sill:false,rim:0,frame:[WHITE,.08],bars:[3,3,WHITE],deep:.35}
  const green={...pane,frame:['#7d8b80',.1],bars:[4,5,'#7d8b80'],w:1.45,h:3},lowgreen={...green,h:2.8},cellar={...hole,w:.9,h:.6}
  /* Small windows under a flat arch of red bricks, just below the eaves. */
  const fan=(f,y,list,o={})=>n.bowed(f,y,list,{...eye,field:OCHRE,arch:'#a2583f',rise:.24,thick:.3,...o})
  const pipe=(f,u,y0,y1)=>loose('#3c3c3e',PLAIN,()=>{const [x,z]=f.at(u,.14);k.cone(x,z,.08,.08,y0,y1,6);k.cone(x,z,.09,.2,y1-.35,y1,6)})
  const door=(o={})=>({n:1,w:1.5,h:2.6,kind:'round',over:false,sill:false,back:'door',deep:.5,...o})

  /* ---- The wings ---- */
  const [A,B,C,D,E]=court,S=face([-21.2,42.8],[3.3,60.6]),Q=face([15,61.9],[36.1,44.7]),P=face([36.1,44.7],[45.4,31.7]),N=face([43.5,5.9],[29.4,-10.1]),G=face([29.4,-10.1],[22.2,-16]),M=face([17.1,-14.3],[5.2,-20.7]),W=face([-2.6,-17.9],[-9.2,-.9]),U=face([-15,15.1],[-23.5,32.6])
  const se=face(D,E),so=face(E,A),sw=face(A,B),we=face(B,C),no=face(C,D)
  const strip=(f,a,b,top,open,deep=6)=>k.solid([f.at(a),f.at(b),f.at(b,-deep),f.at(a,-deep)],FOSSE-1,top,{openings:open,under:false})
  story(['Four wings','Vier Flügel'],['Gustav Vasa began to rebuild the old border castle in 1540, and his sons Erik XIV and Johan III made it a palace of the Renaissance.','Gustav Wasa begann 1540 mit dem Umbau der alten Grenzburg, und seine Söhne Erik XIV. und Johann III. machten daraus einen Palast der Renaissance.'],()=>plaster(OCHRE,()=>{
    strip(S,-3,33,CROWN,[...fan(S,11.8,[2.8,11.3,14.9,20.7,26.8]),...rows(S,[[5.7,[.7,3.2,11.2,15,20.7,26.7,29.3],{...pane,h:2.9}],[2.6,[13.3],small],[7,[6],hole],[1.3,[26.6],{...small,h:1.1}],[FOSSE+.05,[8],door({w:1.7,h:2.5})],[FOSSE+.05,[1.2],door({w:1.2,h:1.1,back:'dark'})]])])
    strip(Q,-3,Q.long,13.5,[...fan(Q,11.2,[4.5,9.5,14.5]),...rows(Q,[[5.6,[3.6,7.8,12,15.6],{...pane,h:2.7}],[1.4,[5.6,11],small]])])
    strip(P,0,P.long+2,13.5,rows(P,[[11,[2.2,6,9.8,13.6],{...eye,w:.6,h:.7}],[5.7,[2.2,6,9.8,13.6],{...pane,h:2.7}],[1.4,[4.1,11.7],hole]]))
    k.solid([[47.8,23.9],[45.8,15],[38,18],[41,26]],FOSSE-1,13.3,{under:false});strip(N,-3,N.long,8.7,rows(N,[[3.5,[8,11,14,16.8,19.7],{...pane,h:2.7}],[3.8,[2.6],small],[.2,[9.5,15.4],cellar]]),7)
    strip(M,-2,M.long+1,12,[...fan(M,9.4,[2.2,6.5,10.8]),...rows(M,[[3.4,[4,7.6,11.1],pane],[.3,[2.4],cellar]])],7)
    strip(W,-2,W.long+1,12.3,rows(W,[[9.6,[6,12.5],eye],[4.6,[9,14.5],{...pane,h:2.2}]]),6)
    strip(U,-1,U.long+3,CROWN,[...fan(U,11.8,[8,14]),...rows(U,[[5.7,[4.4,8.6,11,15.6],{...pane,h:2.9}],[7,[2],hole]])])
    pipe(S,17.6,FOSSE,14.2);pipe(P,7.9,FOSSE,13.4);pipe(U,1,FOSSE,14.2);pipe(N,6.4,FOSSE,8.6)
    // The side towards the court is lime-washed and as high all round.
  }))
  story(['Court','Hof'],['The painted ashlars and the portals of the court were made under Johan III.','Die gemalten Quader und die Portale des Hofes entstanden unter Johann III.'],()=>{
    plaster(CREAM,()=>{
      const up=(f,list,o={})=>rows(f,[[8.6,list,{...green,...o}]]),down=(f,list,o={})=>rows(f,[[2.8,list,{...lowgreen,...o}]])
      const yard=[
        ...up(se,[2.2,6,10,14.2,18.5]),...down(se,[1.2,4.6,8.3,15.8]),...rows(se,[[1.55,[12],door({w:1.3,h:2.3,kind:'rect'})],[4.6,[12],{...small,h:.9,frame:['#7d8b80',.08]}],[.05,[19.2],door({w:2,h:2.8})]]),
        ...up(so,[2.5,8,15.5]),...rows(so,[[4.6,[4.5],{...small,frame:['#7d8b80',.08]}],[.05,[2.2],door()],[1.8,[8,12.5],{...green,w:1.2,h:1.9}],[.2,[15.5],cellar]]),
        ...up(sw,[3,7,10.3,15,19]),...down(sw,[7.5,11.6,15.6,19.4],{h:2.3}),...rows(sw,[[.05,[3.5],door({w:1.5,h:2.5})],[.2,[9.5,17.4],cellar]]),
        ...up(we,[4,8.2,13,17.4,22,27,31.4,36,39.6]),...down(we,[5.6,10.4,20.6,25,34]),...rows(we,[[.05,[15.6,29.6],door()],[.2,[8,23,37],cellar]]),
        ...up(no,[2.4,3.95,7.8,9.35,13.2,14.75,18.7,20.25,29.8,31.2],{w:1.3}),...down(no,[3.2,8.5,14,19.5,30.5]),...rows(no,[[.05,[26.2],door({w:1.7,h:2.7})],[.2,[5.8,11.2,16.8],cellar]])]
      k.solid(grow(court,5),-1,CROWN,{holes:[court],yard,under:false})
    })
    for(const f of [se,so,sw,we,no])loose(LIME,PLAIN,()=>ledge(f,.2,f.long-.2,CROWN-.35,.35,.14));for(const [f,u] of [[se,.3],[so,.3],[sw,.3],[we,.3],[no,.3],[we,24.2],[no,24]])pipe(f,u,0,14)
    // Painted ashlars.
    loose('#b7a98c',PLAIN,()=>{for(const f of [sw,so])for(let y=1,j=0;y<13.4;y+=.85,j++)for(let u=.8+(j%2)*.8;u<f.long-1;u+=1.6)if(k.roll()<.62)n.sheet(f,[[u,y],[u+.62,y],[u+.62,y+.07],[u,y+.07]],.015)})
    // Portal with an attic in the south-west, one with columns and a round pediment in the north.
    const portal=(f,u,w,h,round)=>loose('#8d8272',PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*(w/2+.42)-.32,u+s*(w/2+.42)+.32,0,.75,.55);round?k.column(...f.at(u+s*(w/2+.42),.34),.2,.75,h+.35):pilaster(f,u+s*(w/2+.42),.75,h+.35,{w:.46,ink:'#8d8272'})}arch(f,u,h-w/2,h-w/2,w/2,.24,.12,9);block(f,u-w/2-.85,u+w/2+.85,h+.35,h+.7,.5);block(f,u-w/2-.7,u+w/2+.7,h+.7,h+1.05,.36);block(f,u-w/2-.95,u+w/2+.95,h+1.05,h+1.25,.62);if(round){arch(f,u,h+1.25,h+1.25,.95,.25,.3,9);n.sheet(f,Array.from({length:11},(_,i)=>[u+Math.cos(i/10*Math.PI)*.95,h+1.25+Math.sin(i/10*Math.PI)*.95]),.12)}else{block(f,u-.95,u+.95,h+1.25,h+2.35,.24);block(f,u-1.1,u+1.1,h+2.35,h+2.52,.4);for(const s of [-1,1]){const [x,z]=f.at(u+s*1.3,.25);k.cone(x,z,.2,.03,h+1.25,h+2.2,6)}}})
    portal(sw,3.5,1.5,2.55);portal(no,26.2,1.7,2.75,true)
    // Stone stairs to the door in the south-east.
    loose('#a39a8a',PLAIN,()=>{for(let i=0;i<8;i++){block(se,12-1.1-i*.36,12+1.1+i*.36,0,1.5-i*.19,.9+i*.3)}});loose('#33373a',IRON,()=>{for(const s of [-1,1]){const p=n.at(se,12+s*1.2,2.5,1),q=n.at(se,12+s*3.7,1,3);k.beam(p,q,.06);k.beam([p[0],1.4,p[2]],p,.06);k.beam([q[0],0,q[2]],q,.06)}})
    k.using({ink:'#a29a8c',kind:PAVING,loose:true},()=>k.lid(court,.02))
  })

  /* ---- Roofs ---- */
  const r1=[-18.6,38.9],r2=[8.5,58.5],r3=[27.4,42.6],r4=[40.5,18.5],r5=[3,-9],o=.4,on=(f,u,y,out=o)=>V(f.at(u,out),y)
  story(['Roofs','Dächer'],['The roofs were rebuilt during the restorations of the 19th and 20th centuries.','Die Dächer wurden bei den Restaurierungen des 19. und 20. Jahrhunderts erneuert.'],()=>{
    const R=p=>V(p,RIDGE),s=(...q)=>k.using({ink:SLATE_,kind:PLAIN},()=>{const [a,b,c]=q,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(y>0?q:[...q].reverse())})
    const wA=mid(r5,r1,.2),wB=mid(r5,r1,.55)
    const faces=[
      [[on(S,-4,14.1),on(S,33,14.1)],[R(r1),R(r2)]],[[on(Q,-4,13.3),on(Q,Q.long,13.3)],[R(r2),R(r3)]],[[on(P,0,13.3),on(P,P.long+4,13.3)],[R(r3),R(r4)]],
      [[on(P,P.long+4,13.3),on(N,-1,8.5)],[R(r4),R(r4)]],[[on(N,-1,8.5),on(N,N.long+.2,8.5)],[R(r4),R(mid(r4,r5,.55))]],[[on(N,N.long+.2,8.5),on(M,-4,11.8)],[R(mid(r4,r5,.55)),R(mid(r4,r5,.55))]],[[on(M,-4,11.8),on(M,M.long+2,11.8)],[R(mid(r4,r5,.55)),R(r5)]],
      [[on(M,M.long+2,11.8),on(W,-3,12.1)],[R(r5),R(r5)]],[[on(W,-3,12.1),on(W,W.long+2,12.1)],[R(r5),R(wA)]],[[on(W,W.long+2,12.1),on(U,-1,14.1)],[R(wA),R(wB)]],[[on(U,-1,14.1),on(U,U.long+5,14.1)],[R(wB),R(r1)]],
      [[on(so,so.long,14.1),on(so,0,14.1)],[R(r2),R(r3)]],[[on(se,se.long,14.1),on(se,0,14.1)],[R(r3),R(r4)]],[[on(no,no.long,14.1),on(no,0,14.1)],[R(r4),R(r5)]],[[on(we,we.long,14.1),on(we,0,14.1)],[R(r5),R(r1)]],[[on(sw,sw.long,14.1),on(sw,0,14.1)],[R(r1),R(r2)]]]
    const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
    for(const [[a,b],[c,d]] of faces){
      if(c===d||c[0]===d[0]&&c[2]===d[2])s(a,b,c);else{s(a,b,d);s(a,d,c)}
      // Seams of the sheet metal.
      loose('#54575c',PLAIN,()=>{const l=Math.hypot(b[0]-a[0],b[2]-a[2]),q=Math.round(l/1.5);for(let i=0;i<=q;i++){const p=lerp(a,b,i/q),e=lerp(c,d,i/q);k.beam([p[0],p[1]+.02,p[2]],[e[0],e[1]+.02,e[2]],.06,.07)}k.beam(a,b,.16,.14)})
    }
    loose('#54575c',PLAIN,()=>{for(const [a,b] of [[r1,r2],[r2,r3],[r3,r4],[r4,r5],[r5,r1]])k.beam(R(a),R(b),.3,.16)})
    const chimney=(p,turn,top,ink='#d0a88c')=>n.stack(...p,turn,RIDGE-2.6,top,{l:1.2,w:.85,ink})
    for(const [t,y,i] of [[.6,23.2],[.67,23.6,'#d9c3a0']])chimney(S.at(S.long*t,-4.5),S.turn,y,i);for(const t of [.12,.24,.36,.48])chimney(mid(r4,r5,t),30,23.6);chimney(mid(r3,r4,.5),60,22.6);chimney(mid(r2,r3,.35),130,22.6);for(const t of [.68,.8])chimney(mid(r5,r1,t),65,22.4)
    // Dormer with a hoist over the court.
    const f=se.part(17.2,20,.1);loose('#6e2f2a',WOOD,()=>{k.solid([f.at(0),f.at(2.8),f.at(2.8,-3.6),f.at(0,-3.6)],14.2,17,{under:false});k.beam(n.at(f,1.4,17.7,-.5),n.at(f,1.4,17.7,1.3),.2)});loose('#2f2a28',PLAIN,()=>n.sheet(f,[[.7,14.4],[2.1,14.4],[2.1,16.4],[.7,16.4]],.03));k.using({ink:SLATE_,kind:PLAIN},()=>k.roof(n.inwards(f,1.4,-1.8),3.9,2.8,17,1.3,{over:.25,gable:{ink:'#6e2f2a',kind:WOOD}}))
  })

  /* ---- Gate block and gables ---- */
  const scroll=(f,w,y,h,thick=.6,ink=LIME)=>{
    const c=f.long/2,a=w/2,q=t=>y+h*t
    scrolled(f,c,[[a,q(0)],[a,q(.2)],[a*.98,q(.22)],[a*.8,q(.27)],[a*.72,q(.34)],[a*.72,q(.44)],[a*.7,q(.46)],[a*.52,q(.52)],[a*.46,q(.6)],[a*.46,q(.7)],[a*.43,q(.72)],[a*.28,q(.78)],[a*.25,q(.88)]],{thick,ink,curls:[[a*.84,q(.21),a*.09],[a*.58,q(.45),a*.08],[a*.34,q(.71),a*.06]],spikes:[[a*.95,q(.2),h*.12],[a*.68,q(.44),h*.11],[a*.42,q(.7),h*.1],[0,q(1),h*.1]],belts:[[q(0),a],[q(.2),a],[q(.44),a*.72],[q(.7),a*.46]],cap:.2,tip:.7,over:.1})
    // Pilasters between the bands and a shell on top.
    loose(ink,PLAIN,()=>{for(const [b,t0,t1,e] of [[a*.92,.02,.2,1.45],[a*.64,.23,.44,1.3],[a*.38,.47,.7,1.15]]){const i=Math.max(1,Math.round(b/e));for(let j=-i;j<=i;j++)block(f,c+j*b/i-.13,c+j*b/i+.13,q(t0),q(t1),.14)}arch(f,c,q(.88),q(.88),a*.2,.16,.14,9);k.plate(f.frame(c,-thick/2),Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*a*.2,q(.88)+Math.sin(i/8*Math.PI)*a*.2]),[],thick)})
  }
  story(['Gate block with scroll gable','Torbau mit Volutengiebel'],['The entrance block in the north carries a gable of pilasters and scrolls.','Der Torbau im Norden trägt einen Giebel aus Pilastern und Voluten.'],()=>{
    plaster(OCHRE,()=>k.solid([G.at(-.3,.5),G.at(G.long+.3,.5),G.at(G.long+.3,-13),G.at(-.3,-13)],FOSSE-1,15.2,{under:false,openings:rows(G.part(0,G.long,.5),[[FOSSE+.05,[4.6],door({w:1.5,h:2.6})],[7.4,[6.4],{...hole,w:.35,h:1.2}],[4.6,[3],small],[8.6,[2.9],small]])}))
    const f=G.part(-.3,G.long+.3,.5),b=face(f.at(f.long,-13.5),f.at(0,-13.5));loose('#8c7a62',PLAIN,()=>{for(const u of [2.9,6.7]){n.sheet(f,[[u-.7,11.4],[u+.7,11.4],[u+.7,13.2],...Array.from({length:7},(_,i)=>[u+Math.cos(i/6*Math.PI)*.7,13.2+Math.sin(i/6*Math.PI)*.7]),[u-.7,13.2]],.03);arch(f,u,11.4,13.2,.7,.16,.1,8)}});loose(LIME,PLAIN,()=>ledge(f,0,f.long,14.85,.4,.2))
    saddle(f.at(f.long),f.at(0),b.at(0),b.at(b.long),f.at(f.long/2),b.at(b.long/2),15.2,21.6,{ink:SLATE_,seams:1.2,over:.2});scroll(f.part(0,f.long,0),f.long,15.2,8.6);scroll(b,f.long,15.2,8.6)
    // Lean-to beside the gate and the little bridge to the door.
    const l=G.part(G.long-1.5,G.long+3.4,3);plaster(OCHRE,()=>k.solid([l.at(0),l.at(l.long),l.at(l.long,-3.4),l.at(0,-3.4)],FOSSE-1,1.7,{under:false}));loose('#6f9a86',PLAIN,()=>k.polygon([n.at(l,-.2,1.6,.3),n.at(l,l.long+.2,1.6,.3),n.at(l,l.long+.2,3.4,-3.3),n.at(l,-.2,3.4,-3.3)]))
  })
  story(['Bays towards the sea','Erker zur Seeseite'],['Two broad bays with latticed gables look over the Kalmar Strait to the island of Öland.','Zwei breite Vorbauten mit gegitterten Giebeln blicken über den Kalmarsund zur Insel Öland.'],()=>{
    for(const [q,ridge] of [[[[29.3,50.9],[34.5,55.7],[40.4,48.5],[36.1,44.7]],r3],[[[45.4,31.7],[51.9,34.6],[55,26.7],[47.8,23.9]],mid(r3,r4,.75)]]){
      const f=face(q[1],q[2]),a=face(q[0],q[1]),b=face(q[2],q[3]),c=f.long/2
      plaster(OCHRE,()=>k.solid([a.at(-1.5),q[1],q[2],b.at(b.long+1.5)],FOSSE-1,13.4,{under:false,openings:[...rows(f,[[8.8,[c-1.9,c+1.9],{...pane,h:2.4}],[4.4,[c-1.9,c+1.9],{...pane,h:2.6}],[.6,[c],small]]),...rows(a,[[4.6,[a.long/2],pane]]),...rows(b,[[4.6,[b.long/2],pane]])]}))
      loose(LIME,PLAIN,()=>{for(const g of [a,f,b])ledge(g,0,g.long,13,.4,.18)});scroll(f,f.long,13.4,8.6,.6,CREAM)
      const e=f.at(c),g=[ridge[0],ridge[1]];saddle(q[2],q[1],b.at(b.long+3),a.at(-3),e,g,13.4,18.6,{ink:SLATE_,seams:1.2,over:.15})
    }
  })

  /* ---- Towers ---- */
  const dome=(x,z,ink,list,tip,seams=20)=>{n.turned(x,z,list,{n:26,ink,seams});loose(ink,PLAIN,()=>k.cone(x,z,list[0][0]+.06,list[0][0]+.06,list[0][1]-.22,list[0][1]-.02,28));const top=list.at(-1);n.vane(x,z,top[1]-.1,tip-top[1])}
  const ball=(R,y,H)=>[[R*.35,y-R],[R*.85,y-R*.5],[R,y],[R*.85,y+R*.5],[R*.3,y+(H||R)]]
  const cap=(x,z,R,y,w)=>loose(OCHRE,PLASTER,()=>{for(let i=0;i<w;i++){const f=side(x,z,R,i*360/w,.4);block(f,.02,.38,y-.75,y-.2,.18,-.1,.02)}})
  const round=(x,z,R,top,list)=>plaster(OCHRE,()=>n.round(x,z,R,FOSSE-1,top,list,{n:40}))
  const lite=y=>[y,{...eye,field:OCHRE,arch:'#a2583f',rise:.24,thick:.3},true]
  story(['Kuretornet','Kuretornet'],['The south-western tower with the tallest copper dome of the four round ones.','Der südwestliche Turm mit der höchsten Kupferhaube der vier runden.'],()=>{
    const [x,z]=[-24.8,38.5];round(x,z,5.95,19.6,[[218,[[5.7,{...pane,h:2.7}],lite(14.9)]],[199,[[10.6,small]]],[285,[lite(14.9)]]]);cap(x,z,5.95,19.6,34)
    dome(x,z,COPPER,[[6.5,19.6],[5.5,20.8],[4.4,22.3],[3.6,23.8],[2.35,25.7],[2.1,27.6],[2.5,27.7],[2.45,28],[1.5,28.5],[.9,29.3],[1.25,29.9],[1.55,30.6],[1.2,31.4],[.45,32.3],[.95,32.7],[.95,33],[.4,33.2],...ball(.6,34.2),...ball(.65,35.8,.7)],39.4)
  })
  story(['Southern tower','Südturm'],['A round tower of the outer wall, raised and roofed with copper in the 16th century.','Ein Rundturm der äußeren Mauer, im 16. Jahrhundert erhöht und mit Kupfer gedeckt.'],()=>{
    const [x,z]=[8.8,64.4];round(x,z,6.7,18,[[297,[lite(14.3)]],[243,[lite(14.3)]],[202,[lite(14.3)]],[280,[[6.2,{...pane,h:2.5}]]],[100,[[6.2,{...pane,h:2.5}],lite(14.3)]],[188,[[10.6,small]]],[150,[[6.2,{...pane,h:2.5}]]]]);cap(x,z,6.7,18,38)
    dome(x,z,DARKGREEN,[[7.2,18],[6,19.4],[4.9,20.9],[3.95,22.2],[2.7,23.1],[2.35,23.3],[2.35,25.7],[2.75,25.9],[2.7,26.1],[2,26.4],[1.5,27.3],[.6,28],[.5,28.9],...ball(.55,29.8),...ball(.5,31)],34.8)
    const l=face([-21.2,42.8],[3.3,60.6]).part(26.5,31,2.6);plaster(OCHRE,()=>k.solid([l.at(0),l.at(l.long),l.at(l.long,-3),l.at(0,-3)],FOSSE-1,.7,{under:false}));loose('#5f8a72',PLAIN,()=>k.polygon([n.at(l,-.2,.6,.3),n.at(l,l.long+.2,.6,.3),n.at(l,l.long+.2,2.3,-2.7),n.at(l,-.2,2.3,-2.7)]))
  })
  story(['Eastern tower','Ostturm'],['The tower at the corner between the north wing and the sea.','Der Turm an der Ecke zwischen Nordflügel und Meer.'],()=>{
    const [x,z]=[45,11.7];round(x,z,5.6,16.2,[[48,[[4,{...pane,h:2.7}]]],[120,[[4,{...pane,h:2.7}],lite(12.9)]],[70,[[4,{...pane,h:2.7}]]],[31,[lite(12.9)]],[78+10,[lite(12.9)]]]);cap(x,z,5.6,16.2,32)
    dome(x,z,COPPER,[[6.1,16.2],[5.6,17.9],[4.1,19.6],[3.4,20.8],[2.7,21.2],[2.5,21.3],[2.5,23.2],[2.8,23.4],[2.7,23.6],[1.9,24.1],[1.2,24.9],[1.5,25.9],[.8,26.5],[1.05,27.4],[.35,28.9],[.85,29.2],[.85,29.5],...ball(.6,30.6)],34.7)
  })
  story(['Northern tower','Nordturm'],['The smallest of the four round towers stands beside the gate.','Der kleinste der vier Rundtürme steht neben dem Tor.'],()=>{
    const [x,z]=[-.2,-23.5];round(x,z,6.3,17,[[23,[[3.1,{...pane,h:2.8}],lite(10.3)]],[84-20,[lite(10.3)]],[311,[lite(10.3),[3.4,small]]],[270,[lite(10.3)]],[350,[lite(10.3)]]]);cap(x,z,6.3,17,36)
    dome(x,z,'#a5cbb9',[[6.8,17],[5.8,18.1],[4.85,19.3],[3.6,21.3],[1.9,23],[1.45,23.4],[1.45,25.3],[1.75,25.5],[1.6,25.7],[.9,26.3],[1.2,27.2],[1.35,28],[.9,28.8],[.35,29.4],...ball(.45,30.8)],35.7)
  })
  story(['Great square tower','Großer Viereckturm'],['The mightiest tower is built of limestone and stands beside the inner gate. The first castle here goes back to the 12th and 13th centuries. In 1397 the union of Denmark, Norway and Sweden was agreed at Kalmar.','Der mächtigste Turm ist aus Kalkstein und steht am inneren Tor. Die erste Burg an dieser Stelle geht auf das 12. und 13. Jahrhundert zurück. 1397 wurde in Kalmar die Union von Dänemark, Norwegen und Schweden vereinbart.'],()=>{
    const ring=[[0,2.5],[-14.6,-2.9],[-20.6,13.2],[-5.1,18.8]],fs=ring.map((p,i)=>face(p,ring[(i+1)%4])),[tn,tw,ts,te]=fs,c=[-10.1,7.9]
    const own=[...rows(ts,[[13,[3.4],{...eye,w:1,h:2,kind:'round',over:true}],[19.1,[7.5],hole],[21,[3.4],hole],[7,[10],hole]]),...rows(tw,[[19.3,[9.3],hole],[6.2,[4.5],{...eye,h:1.6}]]),...rows(te,[[20,[5,11],{...eye,h:1.4}]]),...rows(tn,[[19.4,[4.5,10.5],hole],[13,[8],{...eye,h:1.6}]]),...fs.flatMap(f=>rows(f,[[23,[.17,.39,.61,.83].map(t=>f.long*t),{...hole,w:.7,h:.8}]]))]
    k.using({ink:PALE,kind:RUBBLE},()=>k.solid(ring,-2,25,{openings:own,under:false}));loose('#a2957f',PLAIN,()=>{arch(tw,8.7,10.7,14.6,.75,.2,.09,9);n.sheet(tw,[[7.95,10.7],[9.45,10.7],[9.45,14.6],[8.7,15.35],[7.95,14.6]],.015)});loose(PALE,PLAIN,()=>{for(const f of fs)for(let i=0;i<=12;i++){const u=.3+(f.long-.6)*i/12;block(f,u-.2,u+.2,24.1,24.75,.42,-.1,.05)}})
    hood(ring,[[-.62,24.75],[-.2,25.3],[.56,26.5],[1.1,28.5],[1.65,30],[2.6,31.5],[4,32.8],[5,33.6]],{ink:COPPER,seams:1.1})
    loose(COPPER,PLAIN,()=>{for(const f of fs){const g=f.part(f.long/2-1.1,f.long/2+1.1,-.35);k.solid([g.at(0),g.at(2.2),g.at(2.2,-2.4),g.at(0,-2.4)],25.6,28.3,{under:false});arch(g,1.1,28.3,28.3,.85,.2,.2,8);n.sheet(g,Array.from({length:9},(_,i)=>[1.1+Math.cos(i/8*Math.PI)*.85,28.3+Math.sin(i/8*Math.PI)*.85]),.08);block(g,-.2,2.4,28.1,28.35,.2)}});loose('#2f3634',PLAIN,()=>{for(const f of fs){const g=f.part(f.long/2-1.1,f.long/2+1.1,-.35);n.sheet(g,[[.55,26],[1.65,26],[1.65,27.6],[.55,27.6]],.03)}})
    const R=renaissance(k,m,n,{stone:DARKGREEN,brick:OCHRE,roof:DARKGREEN,turn:ts.turn});R.gallery?.(...c,3.6,34.2);R.lantern(...c,2.9,34.2,38,{ink:DARKGREEN,w:.5,core:1.5,rail:true})
    R.turned(...c,[[2.9,37.9],[3.4,38.4],[3.4,38.75],[2.8,39.2],[2.4,40.1],[1.5,41],[.7,41.6],[.55,43.4],[1,43.8],[1,44.1],[.4,44.5],[.3,45.9]],{ink:COPPER});n.turned(...c,ball(.7,46.7),{n:12,ink:COPPER});loose('#3a4340',IRON,()=>k.cone(...c,.12,.05,47,51.8,6))
    loose(GOLD,IRON,()=>{k.cone(...c,.35,.8,49.6,50.3,10,{under:false,over:false});for(let i=0;i<8;i++){const a=i*.7854;k.beam([c[0]+Math.sin(a)*.75,50.2,c[1]+Math.cos(a)*.75],[c[0],51.3,c[1]],.08)}k.cone(...c,.25,.02,51.3,51.9,8)})
  })
  story(['Inner gate','Inneres Tor'],['A wall of rubble with two arches and a portal with fluted columns leads to the court.','Eine Bruchsteinmauer mit zwei Bögen und ein Portal mit kannelierten Säulen führen zum Hof.'],()=>{
    const f=face([-25.5,-6],[-17.6,-3.2]);k.using({ink:'#b09a84',kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-2),f.at(0,-2)],-1.6,5.2,{under:false}));const g=face([-9.2,-.9],[-25.5,-6]);k.using({ink:'#b09a84',kind:RUBBLE},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-1.6),g.at(0,-1.6)],-1.6,5.2,{under:false}))
    loose('#6f9a86',PLAIN,()=>{k.beam(n.at(g,0,5.35,-.8),n.at(g,g.long,5.35,-.8),2.2,.2)});loose('#8d8272',PLAIN,()=>{for(let i=0;i<7;i++){const u=1.5+i*2.3;block(g,u-.2,u+.2,4.6,5.1,.5,-.1,.1)}})
    for(const u of [6,11.5]){loose('#2c2925',PLAIN,()=>n.sheet(g,[[u-1.1,-1.2],[u+1.1,-1.2],[u+1.1,1.2],...Array.from({length:7},(_,i)=>[u+Math.cos(i/6*Math.PI)*1.1,1.2+Math.sin(i/6*Math.PI)*1.1]),[u-1.1,1.2]],.03));loose('#c3b69e',PLAIN,()=>arch(g,u,-1.2,1.2,1.1,.35,.1,9))}
  })
  /* ---- The well ---- */
  story(['Well canopy','Brunnenhaus'],['The well in the court has a canopy in two storeys with columns and pediments, topped by a gilded dolphin.','Der Brunnen im Hof trägt ein zweigeschossiges Säulenhaus mit Giebeln, bekrönt von einem vergoldeten Delfin.'],()=>{
    const [x,z]=[11.3,27.2],six=(R,q=0)=>Array.from({length:6},(_,i)=>{const a=(60*i+q)/57.2958;return [x+R*Math.sin(a),z-R*Math.cos(a)]}),ink='#867b6c',hex=(R,y0,y1)=>loose(ink,PLAIN,()=>k.solid(six(R),y0,y1,{under:false}))
    hex(2.7,0,.2);hex(2.35,.2,.4);hex(1.95,.4,1.5);hex(2.1,1.5,1.62);loose(ink,PLAIN,()=>{for(const [a,b] of six(1.72))k.column(a,b,.17,1.62,4.2,{n:10})});hex(2,4.2,4.75);hex(2.2,4.75,4.95);loose(ink,PLAIN,()=>{const q=six(2.1);q.forEach((p,i)=>{const s=q[(i+1)%6],c=mid(p,s);k.polygon([V(s,4.95),V(p,4.95),V(c,5.85)]);k.polygon([V(p,4.95),V(s,4.95),V(c,5.85)]);k.polygon([V(p,4.95),V(c,5.85),[x,5.85,z]]);k.polygon([V(c,5.85),V(s,4.95),[x,5.85,z]]);k.beam(V(p,4.98),V(c,5.88),.16);k.beam(V(s,4.98),V(c,5.88),.16)})})
    hex(1.05,5.2,6.2);loose(ink,PLAIN,()=>{for(const [a,b] of six(.85))k.column(a,b,.11,6.2,7.9,{n:8})});hex(1.05,7.9,8.25);hex(1.18,8.25,8.4);n.turned(x,z,[[1.1,8.4],[.85,8.75],[.35,9.05],[.2,9.3]],{ink:'#8d9396',n:12});loose(GOLD,IRON,()=>{k.beam([x-.3,9.35,z],[x+.05,9.75,z],.26,.3);k.beam([x+.05,9.75,z],[x+.25,10.25,z],.16,.18);k.beam([x+.25,10.2,z-.2],[x+.25,10.3,z+.2],.1,.12)});loose('#1f2224',PLAIN,()=>k.solid(six(1.2),1.6,1.66))
  })

  /* ---- Fortress ---- */
  story(['Ramparts and dry moat','Wälle und trockener Graben'],['Ramparts of earth and four round gun towers surround the castle. In the Kalmar War the Danes took the town by storm in May 1611, and the castle surrendered soon after.','Erdwälle und vier runde Geschütztürme umgeben das Schloss. Im Kalmarkrieg stürmten die Dänen im Mai 1611 die Stadt, und bald darauf ergab sich das Schloss.'],()=>{
    k.using({ink:'#a89d8b',kind:RUBBLE},()=>{k.band(inner,0,1e4,-.1,1.2,FOSSE-1.4,4.75);k.band(outer,0,1e4,-3.6,.15,SEA-1.6,-.35)});loose('#b7ad9b',PLAIN,()=>{k.band(inner,0,1e4,-.22,1.3,4.75,5);k.band(outer,0,1e4,-3.7,.27,-.35,-.12)})
    // The sea wall in the south is of brick between the towers.
    const sea=face([-77.2,83.1],[14.6,104]);loose('#a8715c',PLAIN,()=>block(sea,9,sea.long-10,SEA+1.4,-.5,.22))
    n.shore([...isle,isle[0]],SEA-.9,SEA+.7,{ink:'#a39d92',out:area(isle)>0?1:-1,wide:3,every:2.6})
    // Guns on the south-western rampart.
    for(let i=0;i<7;i++){const x=-48+i*9.6,z=74.5+i*2.55+4;n.gun(x,z,192,ground(x,z))}
  })
  story(['Gun towers','Geschütztürme'],['Four low round towers with thick walls cover the ramparts from the corners.','Vier niedrige runde Türme mit dicken Mauern decken die Wälle von den Ecken aus.'],()=>{
    const port={n:1,w:.9,h:.8,kind:'rect',over:false,sill:false,rim:0,back:'dark',deep:.9},lid=(x,z,R)=>{n.turned(x,z,[[R+.55,10.35],[R+.5,10.6],[.4,12.2],[.05,12.3]],{n:36,ink:'#b9bcbc',seams:18});loose('#6f6a62',WOOD,()=>k.cone(x,z,R+.35,R+.55,10,10.36,36,{under:false}))}
    for(const [x,z,R,b] of [[92,-7,11,75],[24,107.5,10.4,165],[-86,78,10,230]])k.using({ink:'#ad9f8c',kind:RUBBLE},()=>{n.round(x,z,R,SEA-1.5,10.2,[-80,-40,0,40,80].map((q,i)=>[(b+q+360)%360,[[i%2?1.2:5.6,port],[8.6,{...port,w:.5,h:.5}]]]),{n:40});lid(x,z,R)})
    const ring=[[-27.4,-85.9],[-32.8,-77.1],[-32.8,-73.8],[-29.1,-70.8],[-19,-66.5],[-7.3,-68.9],[-4.1,-72.5],[-2.7,-75.7],[-3.8,-79.3],[-12.5,-90.9],[-19.9,-92.9]];k.using({ink:'#ad9f8c',kind:RUBBLE},()=>k.solid(ring,SEA-1.5,10.2,{under:false,openings:[9,10,0].flatMap(i=>{const f=face(ring[i],ring[(i+1)%11]);return rows(f,[[5,[f.long/2],port]])})}));hood(ring,[[-.5,10.2],[-.45,10.45],[6,11.6],[10,12.1]],{ink:'#b9bcbc',seams:2})
  })
  story(['Bridge and outer gate','Brücke und äußeres Tor'],['A timber bridge with a drawbridge leads over the moat to a vaulted passage through the rampart.','Eine Holzbrücke mit Zugbrücke führt über den Wassergraben zu einem gewölbten Gang durch den Wall.'],()=>{
    const deck=-.95;for(const [a,b] of [[[-84,-22.4],[-53.6,-20.5]],[[-53.6,-20.5],[-44.6,-16.8]]]){const f=face(a,b);loose('#8b7a63',WOOD,()=>{k.solid([f.at(-.2,1.9),f.at(f.long+.2,1.9),f.at(f.long+.2,-1.9),f.at(-.2,-1.9)],deck-.3,deck)});loose('#5d5143',WOOD,()=>{for(let u=0;u<=f.long;u+=3)for(const o of [-1.8,1.8]){k.beam(n.at(f,u,SEA-1.5,o),n.at(f,u,deck+1.1,o),.2);if(u+3<=f.long)for(const h of [.55,1.05])k.beam(n.at(f,u,deck+h,o),n.at(f,u+3,deck+h,o),.09)}})}
    const f=face([-84,-22.4],[-53.6,-20.5]);loose('#5d5143',WOOD,()=>{for(const o of [-1.8,1.8]){k.beam(n.at(f,24,deck,o),n.at(f,24,deck+5,o),.34);k.beam(n.at(f,18.6,deck+5.6,o),n.at(f,29,deck+4.7,o),.26)}k.beam(n.at(f,24,deck+5,-1.9),n.at(f,24,deck+5,1.9),.3);k.beam(n.at(f,18.8,deck+5.5,-1.9),n.at(f,18.8,deck+5.5,1.9),.22)});loose('#33373a',IRON,()=>{for(const o of [-1.7,1.7])k.beam(n.at(f,18.8,deck+5.5,o),n.at(f,18.8,deck,o),.05)})
    // Portals of the passage in the sea wall and above the dry moat.
    const gate=(f,u,y,w,h)=>{k.using({ink:'#b5a893',kind:ASHLAR},()=>k.solid([f.at(u-w,.35),f.at(u+w,.35),f.at(u+w,-1.3),f.at(u-w,-1.3)],y-2,y+h+1.7,{under:false}));loose('#24211e',PLAIN,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],[u+w/2,y+h-w/2],...Array.from({length:9},(_,i)=>[u+Math.cos(i/8*Math.PI)*w/2,y+h-w/2+Math.sin(i/8*Math.PI)*w/2]),[u-w/2,y+h-w/2]],.38));loose('#c3b69e',PLAIN,()=>{arch(f.part(0,f.long,.35),u,y,y+h-w/2,w/2,.35,.12,11);block(f,u-w-.15,u+w+.15,y+h+1.7,y+h+2,.55)})}
    const o=face([-23,-67.6],[-82.5,68.7]),i=face([-54.5,58.9],[-16,-26.1]);gate(o,(-17+67.6)/136.3*o.long,deck,3.2,3.7);gate(i,(58.9+4.3)/85*i.long,FOSSE,3,3.3)
  })
  /* ---- Ravelin, court life, town ---- */
  k.using({ink:'#a89d8b',kind:RUBBLE},()=>k.band(ravelin,0,1e4,-1,.1,SEA-1.6,-.6));n.house([-93.8,-6.5],[-89.2,-16.4],7.6,-2,2.2,6,{ink:'#d8c39a',roof:'#a4573d',kind:PLAIN,front:[[.1,[2.4,5.4,8.4],{...small,w:.95}]],back:[[.1,[2.4,5.4,8.4],{...small,w:.95}]]})
  const path=(pts,w,ink='#b3a88f')=>loose(ink,PAVING,()=>{for(let i=0;i<pts.length-1;i++){const f=face(pts[i],pts[i+1]),c=Math.max(1,Math.round(f.long/4));for(let j=0;j<c;j++){const g=(u,q)=>{const [x,z]=f.at(u,q);return [x,ground(x,z)+.1,z]},a=f.long*j/c,b=f.long*(j+1)/c;k.quad(g(a,w/2),g(b,w/2),g(b,-w/2),g(a,-w/2))}}})
  path([[-84,-22.4],[-104,-22],[-122,-33]],4);path([[-26,-4],[-27,-9],[-20,-14]],3);path([[-26,-4],[-34,22],[-46,55],[-20,64],[2,72]],2.4)
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<24;i++){const [x,z]=i<14?[4+k.roll()*18,14+k.roll()*26]:i<18?[-34+k.roll()*4,10+k.roll()*24]:[-108+k.roll()*14,-26+k.roll()*8];if(i>=14||within(grow(court,-2),x,z))person(x,z,k.roll()*360,{coat:coats[i%5],y:i<14?.02:undefined})}
  banner(-58,72,ground(-58,72),{h:11,wide:3.2,high:2,ink:'#2f5f9e',mark:'cross',markInk:'#e6c44a',turn:110});for(const [x,z,t] of [[-130,60,40],[70,130,80],[150,40,160]])boat(x,z,SEA,t,{long:8,sail:'#f1ede2'})
  story(['Town and park','Stadt und Park'],['The medieval town lay beside the castle. After the wars it was moved in 1647 to the island of Kvarnholmen.','Die mittelalterliche Stadt lag neben dem Schloss. Nach den Kriegen wurde sie 1647 auf die Insel Kvarnholmen verlegt.'],()=>
    drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>Math.hypot(x,z)<137||within(ravelin,x,z)||ground(x,z)<SEA+.5,tree}))
}

export const castle={
  id:'kalmar',name:['Kalmar Castle','Schloss Kalmar'],place:['Sweden','Schweden'],spot:[16.3553,56.6582],zero:4.5,dem:'kalmar',usual:2025,seed:47,reach:230,sea:{y:SEA,ink:'#3f6072'},
  soil:{uGrass:'#6f8b42',uDry:'#8a9150',uSoil:'#857b60',uRock:'#7b8a4c',uTree:'#465d2d'},sun:[222,36],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:600,
  stages:[[2025,['Today','Heute'],['The Renaissance castle behind its ramparts on the Kalmar Strait.','Das Renaissanceschloss hinter seinen Wällen am Kalmarsund.']]],
  home:[[4,11,20],232,16,150],cover:[[2,13,20],232,13,135],mini:{view:[[6,10,20],232,26,190],foot:-1},
  sights:[
    [['South-west front','Südwestfront'],[-10,12,46],222,8,72],[['Great tower and gate','Großer Turm und Tor'],[-13,17,4],262,12,66],[['Court and well','Hof und Brunnen'],[11,5,26],20,34,46],[['Gate block','Torbau'],[22,12,-8],35,9,62],
    [['Sea front','Seeseite'],[36,12,38],118,10,92],[['Bridge','Brücke'],[-58,2,-18],285,14,62],[['Ramparts and gun towers','Wälle und Geschütztürme'],[0,0,15],200,48,270]
  ],
  cuts:[],
  story:[
    ['Kalmar lay close to the old border with Denmark. The castle goes back to the 12th and 13th centuries, and in 1397 the meeting that joined Denmark, Norway and Sweden in one union took place here. From 1540 Gustav Vasa had the fortress rebuilt, and his sons turned it into a palace of the Renaissance, which is among the best preserved in Sweden.','Kalmar lag nahe der alten Grenze zu Dänemark. Die Burg geht auf das 12. und 13. Jahrhundert zurück, und 1397 fand hier die Versammlung statt, die Dänemark, Norwegen und Schweden in einer Union verband. Ab 1540 ließ Gustav Wasa die Festung umbauen, und seine Söhne machten daraus einen Renaissancepalast, einen der besterhaltenen Schwedens.'],
    ['In May 1611 Danish troops stormed the town in the Kalmar War, and the castle surrendered later that year. The town, which had stood beside the castle, was moved to the island of Kvarnholmen in 1647.','Im Mai 1611 stürmten dänische Truppen im Kalmarkrieg die Stadt, und noch im selben Jahr ergab sich das Schloss. Die Stadt, die neben dem Schloss gestanden hatte, wurde 1647 auf die Insel Kvarnholmen verlegt.']
  ],
  themes:[],
  sources:[['lex.dk: Kalmar slott','https://lex.dk/Kalmar_slott'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Walls, towers, court and ramparts follow the outlines in OpenStreetMap. Heights were worked out from photographs of the south-west, south-east and north sides, and windows, gables and domes drawn after them. Expected error of the heights: about one metre. The west side between the towers and the west front of the court are filled in after the rest, and the passage through the rampart is closed. The houses of the town stand on their real outlines, their heights are partly recorded and partly estimated, and their windows and colours are only a likeness.','Mauern, Türme, Hof und Wälle folgen den Umrissen in OpenStreetMap. Die Höhen sind aus Fotografien der Südwest-, Südost- und Nordseite errechnet, Fenster, Giebel und Hauben danach gezeichnet. Erwarteter Fehler der Höhen: etwa ein Meter. Die Westseite zwischen den Türmen und die Westfront des Hofes sind nach dem Übrigen ergänzt, der Gang durch den Wall ist geschlossen. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind teils verzeichnet, teils geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
