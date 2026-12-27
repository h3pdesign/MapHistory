import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {loire} from './loire.js'
import {ASHLAR,BRICK,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD,grow} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. No wing stands square to the next, so each has its own
// axes: Q the whole castle, N the north wing, E the entrance wing, S the south wing. The zero lies 225 m above the sea, half a metre
// over the court; the water in the moat is 1.6 m below the court.
const Q=turned(0,0,86),q=(u,v)=>Q.P(u,v),N=turned(...q(-5.5,-16.5),79.5),E=turned(...q(11.75,1),93.3),S=turned(...q(-4,20.4),96)
const FARM=[[36,43.4,22,28,7.2,3.9,9.2,3.6,0],[64,52.4,9,22.4,10,7.4,14,0,0],[81.6,-4.4,21.5,17.6,8.6,7.4,13.2,0,0],[100.4,18.8,-13.5,16.6,14.4,7.6,15.6,0,6],[119.4,48.2,97,18.2,16.4,10.4,18.8,0,0],[98,61.6,13,11,6.2,8.2,11.2,0,0]]
const WALL='#cdc1aa',STONE='#e4d8bc',GOLD='#e2d4b2',SLATES='#5f656c',LEAD='#868d94',BRICKS='#b39182',ROUGH='#ada088',DARK='#857a6c',RED='#6e2f33',TILE='#94786a',WATER=-2.1,BED=-3.6
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-34,-26],[26,-26],[24,30],[-20,30],[-38,10]],[[30,36],[64,44],[108,43],[131,46],[128,71],[30,64]],[[74,-12],[104,-6],[124,6],[122,32],[74,32]]]
const MOAT=Q.ring([[-40,-34],[22,-35],[28,-32],[31.4,-27],[32.4,-14],[31.6,-1],[29,1],[29,5.4],[29.6,8],[30.8,12],[28.4,19],[28.8,27],[26,32],[20,34],[14,32.6],[-8,31.6],[-24,29],[-35.6,19],[-38,14],[-37.6,9],[-36,6.6],[-36,-.4],[-38.2,-5],[-38.6,-10],[-39.6,-16]])
const ISLE=Q.ring([[-27.8,-23.4],[-19,-24],[12,-23.6],[22.6,-24],[22.4,-17],[18.6,-14],[17.6,-3.6],[19.8,-3.4],[19.4,6.8],[16.8,7.6],[15.4,18],[17,22],[13.6,25.4],[6,26.8],[-6,25.6],[-12,27.2],[-17,24],[-17.4,20],[-22,14.6],[-26,11],[-29.4,6.6],[-30.6,4.6],[-30.6,1.6],[-29.4,-1],[-25.4,-4.6],[-24.6,-10],[-27.6,-14]])
const at=(D,u,y,v)=>{const [x,z]=D.P(u,v);return [x,y,z]},story=(name,text)=>({item:{name,text}})
const inks={wall:WALL,stone:STONE,shade:'#cfc09c',pane:'#7a4a42',slate:SLATES,lead:LEAD,brick:WALL}
const lit=(o={})=>({hood:'none',rim:.18,rows:5,cols:4,cross:1,...o})

function more(k,ground,p,data){
  // The map draws the moat wider than its walls, so its water is not painted on the banks; the court reaches a little under the walls.
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[ring]])=>kind!==1||!ring.some(([x,z])=>Math.hypot(x,z)<48));
  pave(data,grow(ISLE,1));pave(data,Q.ring([[29,1.4],[44,1.8],[76,1.8],[76,4.4],[44,4.6],[29,5]]))
  k.using({ink:WALL,kind:PLAIN},()=>{
    north(k);east(k);south(k);towers(k);moat(k);farm(k,ground);k.water(MOAT,WATER)
    for(const [x,z,h,kind] of [[6,38,20,'fir'],[-20,45,15,'round'],[-30,48,15,'round'],[12,42,19,'fir'],[-26,58,15,'round'],[14,-56,15,'round'],[-34,-44,8,'round'],[90,-18,15,'round'],[93,-12,14,'round']])p.tree(x,z,{h,kind,ink:kind==='fir'?'#33502f':'#4f6a37'})
    k.using({ink:'#46643a',kind:LEAVES,loose:true},()=>{const bush=(x,z)=>{const y=ground(x,z);k.cone(x,z,1.05,1.3,y-.3,y+1.1,8);k.cone(x,z,1.3,.5,y+1.1,y+1.6,8)};for(let i=0;i<8;i++){bush(42.5+i*4.1,.4);bush(42.5+i*4.1,6.6)}bush(38.4,-3);bush(38.4,8.6);for(let i=0;i<7;i++)bush(76,-3-i*4.4);for(let i=0;i<10;i++)bush(74.4,8.6+i*3.9)
      // Water plants in front of the entrance wing.
      for(let i=0;i<12;i++){const [x,z]=q(21+(i*4.3%8),-24+(i*5.9%19));k.cone(x,z,1.5,1.2,-2.2,-1.95,8)}})
  })
}

function north(k){
  const t=loire(k,N,inks),{box,P}=N,{loose,block}=t,A=-16.5,B=17,H=10.1,D=5.2
  k.using(story(['North wing','Nordflügel'],['François de Boucard had this front built; the outer chimney carries the date 1560. Six doors and five windows open below, tall windows under small gables above. Tablets with mottoes stand between them.','François de Boucard ließ diese Front bauen; der äußere Kamin trägt die Jahreszahl 1560. Unten öffnen sich sechs Türen und fünf Fenster, oben hohe Fenster unter kleinen Giebeln. Dazwischen sitzen Tafeln mit Wahlsprüchen.']),()=>{
    const s=t.south(D,A,B),n=t.north(-D,A,B),w=t.west(A,-D,D),op=[],on=[]
    for(const [u,l] of [[-12.7,1.5],[-5,.85],[1.65,1.6],[8.4,.85]]){op.push(...t.win(s,u,4.6,l,3.2,lit({hood:'ped',rim:.22,cols:l>1?4:2})));loose(GOLD,PLAIN,()=>{const c=s.c(u);block(s,c-l/2-.4,c+l/2+.4,4.25,4.5,.3);for(const e of [-1,1])block(s,c+e*(l/2+.2)-.12,c+e*(l/2+.2)+.12,2.7,4.25,.08)})}
    for(const [u,l] of [[-12.7,1.5],[-5,.85],[8.4,.85]])op.push(...t.win(s,u,.95,l,1.5,lit({cross:0,rows:3,cols:l>1?4:2,hood:'flat'})))
    for(const u of [-8.7,-2.1,5,10.8]){op.push(...t.win(s,u,-.5,1.1,2.2,{hood:'flat',rim:.24,door:'wood'}));loose(GOLD,PLAIN,()=>{const c=s.c(u);t.slab(s,[[c-.35,2.35],[c+.35,2.35],[c,2.7]],.14,-.02)})}
    op.push(...t.win(s,1.65,-.5,1.8,2.9,{hood:'flat',rim:.25,door:'wood'}),...t.win(s,14.7,-.5,1.3,2.9,{hood:'none',rim:.2,door:'wood'}),...t.win(s,14.7,4.9,1.4,2.7,lit({cross:0,rows:5})))
    for(const u of [-13,-7,-.6,5.6,11.6])on.push(...t.win(n,u,4.6,1.4,2.8,lit()),...t.win(n,u,1,1,1.5,lit({cross:0,rows:3})));on.push(...t.win(w,2.4,4.6,1.2,2.6,lit()))
    k.using({ink:GOLD,kind:ASHLAR},()=>k.solid(box(A,0,B,D),-3,H,{openings:op}));k.using({kind:PLASTER},()=>k.solid(box(A,-D,B,.1),-4,H,{openings:on}))
    t.belt(s,[[-.5,.35,.14],[2.62,.14,.1],[3.6,.12,.08],[4.02,.2,.16],[8.35,.2,.16],[H-.75,.2,.14],[H-.4,.4,.36]],0,s.long,GOLD);for(const f of [n,w])t.belt(f,[[H-.4,.4,.3]],0,f.long)
    // Tablets between the upper windows.
    loose('#d6c18f',PLAIN,()=>{for(const u of [-8.7,-1.8,5.2,11.3]){const c=s.c(u);block(s,c-.42,c+.42,5.7,7.1,.06);block(s,c-.6,c+.6,7.15,7.3,.18);block(s,c-.55,c+.55,5.5,5.66,.12);}});loose('#b39c6e',PLAIN,()=>{for(const u of [-8.7,-1.8,5.2,11.3]){const c=s.c(u);t.slab(s,[[c,5.95],[c+.25,6.3],[c+.2,6.8],[c-.2,6.8],[c-.25,6.3]],.13,.02)}})
    // The gate of columns at the corner, in two orders.
    const g=s.c(14.7);for(const e of [-1,1]){t.m.pillar(s,g+e*1.25,.42,.24,.3,4,{ink:GOLD});t.m.pillar(s,g+e*1.25,.4,.2,4.85,8.35,{ink:GOLD})}loose(GOLD,PLAIN,()=>{for(const e of [-1,1]){block(s,g+e*1.25-.4,g+e*1.25+.4,-.6,.3,.8);block(s,g+e*1.25-.34,g+e*1.25+.34,4.45,4.85,.72)}block(s,g-1.75,g+1.75,4,4.45,.85);block(s,g-1.7,g+1.7,8.35,8.85,.8);t.slab(s,[[g-1.8,8.85],[g+1.8,8.85],[g,9.6]],.8,-.1);t.slab(s,t.arcs(g,2.75,1.7,.85,10),.08,-.05);t.m.arch(s,g,2.75,2.75,.95,.22,.14,10)})
    t.along(A-.1,-D,B,D,H,16.9,{e0:6.4,e1:4.6,over:.5});for(const u of [-10.1,12.4]){const [x,z]=P(u,0);loose('#6b6a66',PLAIN,()=>{k.cone(x,z,.18,.42,16.9,17.4,9);k.cone(x,z,.42,.12,17.4,17.9,9)});}
    for(const [u,l] of [[-12.6,2],[-5,1],[1.65,2],[8.4,1]]){const f=s.part(s.c(u)-1.6,s.c(u)+1.6,.02);if(l<1.5)t.dorm(s,u,H-.05,{w:.75,h:1.45,side:.36,foot:.25,deep:2,top:'arc',crest:.55,ink:GOLD,round:true});else{t.dorm(s,u,H-.05,{w:1.55,h:1.4,side:.4,foot:.25,deep:2.2,top:'arc',crest:.8,ink:GOLD});loose(GOLD,PLAIN,()=>{block(f,1.48,1.72,H+.15,H+1.65,.06);for(const e of [-1,1])block(f,1.6+e*1.05-.1,1.6+e*1.05+.1,H+2,H+2.6,.16)})}}
    loose('#5b4038',WOOD,()=>{for(const [u,l] of [[-12.6,1.5],[-5,.72],[1.65,1.5],[8.4,.72]])block(s,s.c(u)-l/2,s.c(u)+l/2,H+.22,H+1.5,-.12,-.2)})
    for(const u of [-11,-4,3,9.4])t.dorm(n,u,H-.05,{w:.8,h:1.2,side:.25,foot:.3,deep:2,top:'ped',crest:.45,ink:STONE})
    t.flue(-5.6,.1,2,1.2,15,19,{ink:'#c3b69c',kind:ASHLAR});t.flue(11,.6,.8,1.3,14.6,19.2,{ink:'#a99d88',kind:PLASTER})
    loose('#d6c18f',PLAIN,()=>{const f=t.south(.7,-7,-4);block(f,1,1.8,17.2,18,.04)})
    // The low building with a small open chamber between the wing and the round tower.
    const a=-19,f=t.south(D-.05,a,A),f2=t.west(a,-1,D-.05),oo=[...t.win(f,-18.2,4.6,.7,1.1,{hood:'none',rim:.1,cols:2,rows:2}),...t.win(f,-17.2,4.6,.7,1.1,{hood:'none',rim:.1,cols:2,rows:2}),...t.win(f2,3.6,4.6,.8,1.1,{hood:'none',rim:.1,cols:2,rows:2}),...t.win(f2,1.4,-.4,1,2.1,{hood:'none',rim:.2,door:'wood'})]
    k.using({ink:GOLD,kind:ASHLAR},()=>k.solid(box(a,-1,A+.1,D-.05),-3,6.1,{openings:oo}));for(const h of [f,f2])t.belt(h,[[4.2,.18,.14],[5.85,.25,.25]],0,h.long,GOLD);t.along(a,-1.4,A+1,D-.05,6.1,8.6,{e0:1.6,over:.25});k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a-.6,-5,A+.4,-1),-3,7.6));t.along(a-.6,-5.2,A+.6,-.8,7.6,9.6,{e0:1.5,over:.25})
  })
}

function east(k){
  const t=loire(k,E,inks),{box,P}=E,{loose,block}=t,W=-4.6,O=4.55,H=7.9,dark={ink:STONE,tooth:.55,rim:.14}
  k.using(story(['Entrance wing','Eingangsflügel'],['The core of this wing goes back to the medieval castle. Windows with stone crosses were cut in later on both sides of the gatehouse.','Der Kern dieses Flügels stammt aus der mittelalterlichen Burg. Fenster mit Steinkreuz wurden später zu beiden Seiten des Torhauses eingebrochen.']),()=>{
    const e=t.east(O,-20.5,20),w=t.west(W,-12.4,17),n=t.north(-20.5,W,O),op=[],ow=[]
    for(const u of [-4.9,-8.7,-14.4])op.push(...t.framed(e,u,3.9,1.35,2.9,lit({...dark,cross:1})));op.push(...t.framed(e,-4.6,.3,.9,2.4,lit({...dark,cross:0,cols:2})),...t.framed(e,-8.7,.4,1.3,2.1,lit(dark)),...t.framed(e,-14.4,.4,1.3,2.1,lit(dark)))
    for(const [u,l,h] of [[8.4,1.4,2.2],[13.6,1.4,2.2],[17.4,.8,2.6]])op.push(...t.framed(e,u,4.2,l,h,lit({...dark,cross:0,rows:4,cols:l>1?4:2})));op.push(...t.framed(e,9.8,.6,.8,.9,lit({...dark,cross:0,cols:2,rows:2})),...t.framed(e,17.2,-.2,.8,2,lit({...dark,cross:0,cols:2})))
    for(const u of [-10.8,-7.4,6.2,10.6])ow.push(...t.framed(w,u,3.9,1.3,2.5,lit({...dark,cross:u>0})));ow.push(...t.framed(w,-11,-.4,.95,2.4,{...dark,hood:'none',door:'wood'}),...t.framed(w,-7.6,.1,1.2,2.1,lit({...dark,cross:0})),...t.framed(w,6.2,.2,1.3,2.4,lit(dark)),...t.framed(w,10.6,.2,1.3,2.4,lit(dark)),...t.framed(w,14.4,-.4,1.1,2.3,{...dark,hood:'none',door:'wood'}),...t.framed(w,.3,4,1.3,2.3,lit({...dark,cross:0,round:true})))
    ow.push([w.at(w.c(.3)),-.4,'segment',2.8,3,.8,'door']);loose(STONE,PLAIN,()=>t.m.arch(w,w.c(.3),1.4,1.4,1.45,.3,.08,10))
    k.using({kind:PLASTER},()=>k.solid(box(W,-20.5,O,20),-4,H,{openings:[...op,...ow,...t.framed(n,.6,4,1.2,2.5,lit(dark))]}));k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(W+.1,-20.62,O+.12,20.1),-4,-.4))
    for(const f of [e,w])t.belt(f,[[H-.3,.3,.24]]);t.belt(w,[[3.2,.16,.1]],w.c(5),w.long);t.across(W,-20.5,O,20,H,14.2,{e0:5,over:.35,e1:.01})
    for(const [u,v,y] of [[-.3,10,16.2],[.6,-12.6,15.6],[.4,17,15.4],[-.6,-6.4,15.8]])t.flue(u,v,.9,1.4,11.6,y,{ink:'#b9ad97',kind:PLASTER});t.dorm(e,15.4,H+.1,{w:.7,h:1,side:.2,foot:.5,deep:1.4,top:'ped',crest:.35,ink:'#8c8478',kind:WOOD})
  })
  k.using(story(['Gatehouse','Torhaus'],['Two round turrets of brick rise from the corners of the gatehouse. Its core is medieval. Two niches flank the gate behind the bridge.','Zwei runde Türmchen aus Ziegeln steigen aus den Ecken des Torhauses auf. Sein Kern ist mittelalterlich. Zwei Nischen rahmen das Tor hinter der Brücke.']),()=>{
    const a=7.1,c=-3.8,d=5.2,Y=10.4,m=(c+d)/2,e=t.east(a,c,d),op=[];for(const o of [-1.6,1.6])op.push(...t.framed(e,m+o,4.7,1.35,2.6,lit({rim:.16,tooth:.8,cross:0})))
    op.push([e.at(e.c(m+.2)),-.4,'segment',2.6,3.7,.9,'door'],...t.framed(e,m-2.9,1,.75,1.8,lit({round:true,cross:0,cols:2,tooth:.4})),...t.win(e,m+3,.9,.3,1.3,{hood:'none',rim:.1,cols:2,rows:2}))
    k.using({ink:'#c3b7a0',kind:PLASTER},()=>k.solid(box(1.5,c,a,d),-4,H,{openings:op}));k.using({ink:'#c3b7a0',kind:PLASTER},()=>k.solid(box(0,c,a,d),H-.02,Y));t.belt(e,[[Y-.25,.25,.2]],1,e.long-1)
    for(const u of [0,e.long])t.m.quoins(e,u,-.4,8.4,{ink:u?STONE:DARK,w:1,h:.42});t.m.quoins(t.north(c,O,a),0,-.4,8.4,{w:.8,h:.42});t.m.quoins(t.south(d,O,a),t.south(d,O,a).long,-.4,8.4,{ink:DARK,w:.8,h:.42})
    const R=[P(2.6,m-1.1),P(2.6,m+1.1)],T=17.8,at3=(p,y)=>[p[0],y,p[1]],I=[at(E,W-.2,H-.1,c-.1),at(E,0,Y,c-.25),at(E,a+.3,Y-.2,c-.25),at(E,a+.3,Y-.2,d+.25),at(E,0,Y,d+.25),at(E,W-.2,H-.1,d+.1)],r=at3(R[0],T),s=at3(R[1],T)
    k.using({ink:SLATES,kind:SLATE},()=>{t.o.up(I[2],I[3],s,r);t.o.up(I[1],I[2],r);t.o.up(I[0],I[1],r);t.o.up(I[3],I[4],s);t.o.up(I[4],I[5],s);t.o.up(I[5],I[0],r,s);k.polygon(I);k.polygon([...I].reverse())});loose(LEAD,PLAIN,()=>k.beam(r,s,.28,.2));for(const p of R)t.point(p[0],p[1],T,1.1)
    k.using({ink:'#c3b7a0',kind:PLASTER},()=>{for(const v of [c,d])for(const s2 of [0]){const f=t.south(v,W,0);t.slab(f,[[0,H-.1],[4.6,H-.1],[4.6,Y]],v===c?.0:0,v===c?.3:-.3)}})
    for(const o of [-1.6,1.6])t.dorm(e,m+o,Y+.2,{w:.85,h:1.3,side:.2,foot:.45,deep:1.6,top:'ped',crest:.5,ink:'#8c8478',kind:WOOD})
    // The frame of the gate with its two niches under a small roof.
    loose('#d9c8a0',ASHLAR,()=>{const u=e.c(m+.2);for(const q of [-1,1]){block(e,u+q*2-.65,u+q*2+.65,-.6,3.9,.3);block(e,u+q*2-.42,u+q*2+.42,.6,2.6,.36,.3)}block(e,u-2.8,u+2.8,3.9,4.3,.5);t.m.arch(e,u,2.5,2.5,1.32,.3,.34,10)});loose('#8f8472',PLAIN,()=>{const u=e.c(m+.2);for(const q of [-1,1])t.slab(e,[[u+q*2-.28,1.1],[u+q*2+.28,1.1],...t.arcs(u+q*2,2.1,.56,.28,8)],.37,.3)});loose(SLATES,PLAIN,()=>{const u=e.c(m+.2);block(e,u-3,u+3,4.3,4.45,.62)})
    for(const v of [c,d]){const [x,z]=t.tower(a-.2,v+(v<0?.25:-.25),1.02,8.9,14.5,[[90,11.6,.45,.7,{hood:'none',rim:.12,cols:2,rows:2}],[v<0?10:170,12.2,.3,.6,{slit:1}]],{n:28,ink:BRICKS,kind:BRICK});k.using({ink:STONE},()=>{k.cone(x,z,.45,.7,7.6,8,18);k.cone(x,z,.78,.95,8,8.45,18);k.cone(x,z,1.02,1.18,8.45,8.95,18);k.cone(x,z,1.05,1.2,14.2,14.55,20);k.cone(x,z,1.05,1.05,13.2,13.36,20)});t.o.bell(x,z,[[1.35,14.5],[.75,15.9],[.05,17.4]],{n:20});t.point(x,z,17.2,.9)}
  })
  k.using(story(['Stair turret','Treppentürmchen'],['Over the door of the stair tower stand the arms of Lancelot de Boucard. Its head is brick.','Über der Tür des Treppenturms sitzt das Wappen des Lancelot de Boucard. Sein Kopf ist aus Ziegeln.']),()=>{
    const [x,z]=t.tower(W+.7,-3.1,1.8,-1.5,8.6,[[270,-.4,.95,2.2,{hood:'flat',door:'wood',rim:.2}],[270,4.8,.5,.9,{hood:'none',cols:2,rows:2}]],{n:28,kind:PLASTER});t.tower(W+.7,-3.1,1.82,8.6,13.7,[[270,10.6,.5,.7,{hood:'none',cols:2,rows:2}],[200,11.6,.4,.6,{slit:1}]],{n:28,ink:BRICKS,kind:BRICK});k.using({ink:STONE},()=>{k.cone(x,z,1.84,1.98,8.5,8.75,28);k.cone(x,z,1.86,2.02,13.4,13.75,28)});t.o.bell(x,z,[[2.2,13.7],[1.2,15.6],[.05,17.9]],{n:28});t.point(x,z,17.7,.8)
  })
}

function south(k){
  const t=loire(k,S,inks),{box,P}=S,A=-5.4,B=15,D=4.1,H=8.2
  k.using(story(['South wing','Südflügel'],['Around 1520 Antoine de Boucard built an early Renaissance wing in the south corner of the court.','Um 1520 baute Antoine de Boucard in der Südecke des Hofs einen Flügel der frühen Renaissance.']),()=>{
    const s=t.south(D,A,B),n=t.north(-D,A,B),w=t.west(A,-D,D),d=lit({rim:.14,tooth:.55}),op=[]
    for(const u of [-2.6,8.6,13.6])op.push(...t.framed(s,u,4.3,1.1,2.6,{...d,cross:1}));op.push(...t.framed(s,8.8,1.4,.7,1.3,{...d,cross:0,cols:2,rows:2}),...t.framed(s,9.8,-.8,.6,.7,{...d,cross:0,cols:2,rows:2}))
    for(const u of [-2.4,1.6,5.6])op.push(...t.framed(n,u,4,1.3,2.4,d),...t.framed(n,u,.2,1.3,2.3,{...d,door:u===1.6?'wood':false,cross:u===1.6?0:1}));op.push(...t.framed(w,-1.6,4.6,.6,.8,{...d,cross:0,cols:2,rows:2}),...t.framed(w,-1.4,1,.9,1.1,{...d,cross:0,cols:2,rows:2}))
    k.using({kind:PLASTER},()=>k.solid(box(A,-D,B,D),-4,H,{openings:op}));k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(A-.1,-D-.1,B+.1,D+.12),-4,-.3));for(const f of [s,n])t.belt(f,[[H-.3,.3,.24]]);t.belt(n,[[3.2,.16,.1]]);t.m.quoins(w,0,-.4,7.8,{ink:DARK,w:.9,h:.45});t.m.quoins(n,n.long,-.4,7.8,{ink:STONE,w:.9,h:.45})
    t.m.buttress(s,s.c(5.2),1.6,-3.5,6.8,{out:1.1,low:1.35,cap:.9});t.along(A,-D,B,D,H,14.1,{over:.35,e1:.01,e0:.01});k.using({kind:PLASTER},()=>t.end(w,H,13.9,.4));t.flue(-4.4,.6,1.4,.9,12,16.2,{ink:'#b9ad97',kind:PLASTER});t.flue(6.2,.2,1.4,.9,12.6,15.8,{ink:'#b9ad97',kind:PLASTER})
  })
}

function towers(k){
  const t=loire(k,Q,inks),d={hood:'none',rim:.16,cols:2,rows:4}
  const one=(u,v,r,eave,tip,list,{collar=false,stack,ink=WALL,name,text})=>k.using(story(name,text),()=>{
    const y=collar?eave-1.05:eave,[x,z]=t.tower(u,v,r,-4,y,list,{n:40,ink,kind:PLASTER});k.using({ink:ROUGH,kind:RUBBLE},()=>k.cone(x,z,r+.45,r+.06,-4,-1.1,40))
    if(collar){const R=r+.42;k.using({ink:STONE},()=>{k.corbels(Array.from({length:44},(_,i)=>[x+Math.sin(-i/44*6.2832)*r,z-Math.cos(-i/44*6.2832)*r]),y-.75,{out:.42,high:.75,wide:.34,every:.85});k.cone(x,z,R,R,y,eave,44)})}else k.using({ink:STONE},()=>k.cone(x,z,r+.03,r+.22,eave-.35,eave,40))
    const R=r+(collar?.75:.5);t.o.bell(x,z,[[R,eave-.05],[r*.62,eave+(tip-eave)*.42],[.06,tip]],{n:40});t.point(x,z,tip-.2,1.7);if(stack)t.flue(u+stack[0],v+stack[1],1,1.3,eave,stack[2],{ink:'#b9ad97',kind:PLASTER})
  })
  const CORNER=['One of the round towers at the corners of the medieval wall.','Einer der Rundtürme an den Ecken der mittelalterlichen Mauer.'],SMALL={slit:1}
  one(-23.4,-18.8,3.9,11.2,18.4,[[250,5.4,.9,1.6,d],[330,5.4,.9,1.8,d],[330,1.2,.7,1.1,{...d,rows:2}],[20,5.4,.9,1.8,d]],{name:['North-west tower','Nordwestturm'],text:CORNER,stack:[1.6,1.9,17]})
  one(18.6,-19.8,3.35,10.9,17.2,[[88,7,.8,1.6,d],[70,3.6,.8,1.6,d],[88,.4,.8,1.6,d],[30,6.6,.8,1.6,d]],{name:['North-east tower','Nordostturm'],text:CORNER,ink:'#c6baa2',stack:[.6,-1.7,15.4]})
  one(13.4,21.9,3,11.8,17.9,[[118,6.6,1,2.1,d],[172,.6,.8,.9,{...d,rows:2}],[85,3,.9,1.8,d],[200,6.8,.5,.9,SMALL]],{collar:true,name:['South-east tower','Südostturm'],text:CORNER,ink:'#d0b8a0',stack:[-1.9,-1,18]})
  one(-12.4,22.2,4.4,11.7,18.6,[[300,6.2,.6,.8,SMALL],[320,1,.8,.4,SMALL],[200,5.4,1,1.9,d],[160,5.4,1,1.9,d],[230,.6,.7,1.2,{...d,rows:2}]],{collar:true,name:['South-west tower','Südwestturm'],text:CORNER,ink:'#c3b8a4',stack:[2,1.4,18]})
}

function moat(k){
  const rough=f=>k.using({ink:ROUGH,kind:RUBBLE,loose:true},f),cope=f=>k.using({ink:'#bdb3a2',kind:PLAIN,loose:true},f)
  const line=(pts,y0,y1,w,top=true)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]].map(p=>q(...p)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2],r=e=>{const n=[-d[1]*e,d[0]*e];return [[a[0]-d[0]*.6+n[0],a[1]-d[1]*.6+n[1]],[b[0]+d[0]*.6+n[0],b[1]+d[1]*.6+n[1]],[b[0]+d[0]*.6-n[0],b[1]+d[1]*.6-n[1]],[a[0]-d[0]*.6-n[0],a[1]-d[1]*.6-n[1]]]};rough(()=>k.solid(r(1),y0,y1));if(top)cope(()=>k.solid(r(1.2),y1-.02,y1+.16))}}
  k.using(story(['Moat and bridges','Wassergraben und Brücken'],['The castle stands in a wide moat. The marshal of Navailles, held here from 1671 to 1674, opened the court towards the river Sauldre.','Das Schloss steht in einem breiten Wassergraben. Der Marschall von Navailles, von 1671 bis 1674 hierher verbannt, öffnete den Hof zur Sauldre.']),()=>{
    line([[-24.6,-9.6],[-25.2,-4.8],[-28,-3],[-29.8,-.6],[-30.4,1.4]],-4,.35,.7);line([[-30.4,4.8],[-29.6,7],[-26.6,10.6],[-22.6,14.4],[-17.6,19]],-4,.35,.7)
    line([[-36.4,1.4],[-36.6,-1],[-38.6,-5],[-38.8,-10]],-4,.3,.7);line([[-36.4,4.8],[-36.6,7],[-38,10],[-38.2,14],[-36,19]],-4,.3,.7)
    line([[22,-35.4],[28.4,-32.4],[31.8,-27],[32.8,-14],[32,-1.4],[29.2,1]],-4,.35,.7,false);line([[29.2,5.6],[30,8],[31.2,12],[28.8,19],[29.2,27],[26.4,32.4],[20,34.6],[14,33]],-4,.35,.7,false);line([[-39,-34.4],[22,-35.4]],-4,.2,.6,false);line([[14,33],[-8,32],[-24,29.4],[-36,19]],-4,.1,.6,false)
    // Bridges on an arch: to the east at the gate, to the west out of the court.
    const bridge=(u0,u1,v0,v1,low)=>{const s=t.south(v1,u0,u1),n=t.north(v0,u0,u1),m=(u0+u1)/2,l=Math.min(4.4,u1-u0-1.6);rough(()=>{for(const f of [s,n]){const g=f.frame(f.long/2,-.3),e=[[-f.long/2,low],[-l/2,low],...Array.from({length:11},(_,i)=>{const a=Math.PI*(1-i/10);return [Math.cos(a)*l/2,-2.1+Math.sin(a)*1.45]}),[l/2,low],[f.long/2,low],[f.long/2,-.45],[-f.long/2,-.45]];k.plate(g,e,[],.6)}k.solid(Q.box(u0,v0,u1,v1),-.55,-.38)});line([[u0,v0+.2],[u1,v0+.2]],-.5,.4,.5);line([[u0,v1-.2],[u1,v1-.2]],-.5,.4,.5)},t=loire(k,Q,{...inks,wall:ROUGH})
    bridge(18.4,29.6,.8,5.2,-4);bridge(-36.8,-30,1,5.2,-4)
    // Stone baskets of fruit on the posts of the western bridge.
    for(const v of [.9,5.3]){const [x,z]=q(-30.2,v);cope(()=>{k.solid([[x-.45,z-.45],[x+.45,z-.45],[x+.45,z+.45],[x-.45,z+.45]],-.5,.95);k.cone(x,z,.3,.48,.95,1.35,9);k.cone(x,z,.48,.15,1.35,2,9)})}
  })
}

function farm(k,ground){
  k.using(story(['Outer court and dovecote','Vorhof und Taubenhaus'],['Farm buildings under tiled roofs and a round dovecote stand around the outer court.','Wirtschaftsgebäude unter Ziegeldächern und ein rundes Taubenhaus stehen um den Vorhof.']),()=>{
    FARM.forEach(([x,z,turn,l,w,eave,top,e0,e1],i)=>{const D=turned(x,z,turn+90),t=loire(k,D,inks),n=t.north(-w/2,0,l),s=t.south(w/2,0,l),op=[],f=i===2||i===3?s:n
      if(i===0)for(const [u,y,a,b,door] of [[8,1.6,1.1,2],[14,0,1.2,2.2,1],[21,1.4,.7,1.3],[23.4,1.4,.7,1.3]])op.push(...t.win(f,u,y,a,b,{hood:'none',rim:.16,cols:2,door:door?'wood':false}));if(i===1){for(const [u,y,a,b,door] of [[4,3,.8,1.3],[6.4,2.4,.8,1.7,1],[6,5.2,.7,1.1],[15.6,5.2,.7,1.1],[20,5.2,.9,1.1],[18,3,.7,1.4]])op.push(...t.win(f,u,y,a,b,{hood:'none',rim:.16,cols:2,rows:2,door:door?'wood':false}));const c=f.c(13);op.push([f.at(c),2.2,'round',2.6,3.4,.8,'dark']);t.loose('#efe6d2',PLAIN,()=>{t.m.arch(f,c,2.2,4.3,1.3,.6,.12,10);t.block(f,c-2.2,c+2.2,6.05,6.3,.25);t.slab(f,[[c-2.1,6.3],[c+2.1,6.3],[c,7.2]],.16,-.02)})}if(i>1&&i<5)for(const u of [l*.3,l*.7])op.push(...t.win(f,u,i===4?8:2.6,2,i===4?2:2.6,{hood:'none',rim:.2,door:'wood'}))
      k.using({ink:'#c6b9a1',kind:PLASTER},()=>{k.solid(D.box(0,-w/2,l,w/2),-2,eave,{openings:op});if(!e0)t.end(t.west(0,-w/2,w/2),eave,top-.3,.4);if(!e1)t.end(t.east(l,-w/2,w/2),eave,top-.3,.4)});for(const u of [0,f.long])t.m.quoins(f,u,ground(x,z),eave-.4,{ink:DARK,w:.8,h:.45});t.along(0,-w/2,l,w/2,eave,top,{e0,e1,ink:TILE,kind:TILES,ridge:'#a58b7b',over:.35});if(i===1)t.flue(.9,0,.9,1.4,13,15.6,{ink:'#b9ad97',kind:PLASTER})})
    const [x,z]=[82.4,22.2],y=ground(x,z);k.using({ink:'#d6cbb5',kind:PLASTER},()=>k.cone(x,z,4,4,y-1,7,32));k.using({ink:ROUGH,kind:RUBBLE},()=>k.cone(x,z,4.12,4.04,y-1,y+.6,32));k.using({ink:STONE},()=>k.cone(x,z,4.02,4.3,6.7,7.05,32));k.using({ink:TILE,kind:TILES},()=>k.cone(x,z,4.6,.1,6.95,12.4,32));k.using({ink:STONE,loose:true},()=>k.cone(x,z,.16,.05,12.2,13.2,7))
    // Garden wall to the north.
    k.using({ink:ROUGH,kind:RUBBLE,loose:true},()=>{for(let i=0;i<9;i++){const a=24+i*5.9,y=ground(a+3,-36.4);k.solid([[a,-36],[a+5.9,-36.2],[a+5.9,-36.8],[a,-36.6]],y-1,y+1.6)}})
  })
}

export const castle=surveyed({
  id:'boucard',name:['Château de Boucard','Schloss Boucard'],place:['Le Noyer, France','Le Noyer, Frankreich'],spot:[2.6817,47.3505],zero:225,survey:200,office:'fr',park:140,reach:230,woods:[110,0.15],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,MOAT,[[22,-38],[78,-34],[78,48],[30,40]]]),
  level:[[grow(ISLE,i=>i<1?-7:i<4||i>25?-4.5:i>16&&i<26?-.7:-1.9),(x,z,y)=>Math.min(-.35,Math.max(y,-.6))],[grow(MOAT,-.4),BED]],
  look:{loose:true,wall:['#d2c6af',6],trim:'#e0d5bd',windows:{wide:.9,high:1.2,every:6,story:3},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the wings and of the farm come from the laser survey of the French mapping agency, which is less sure over the water and under the trees. The court front of the north wing, the gatehouse, the entrance side, the court and the south-east corner are drawn by hand after photographs, to about half a metre. Estimated are the north side towards the moat, the court side of the south wing and part of the windows of the towers. The height of the towers and the water level are taken from photographs. The inside is not shown.','Gelände, Umrisse und Höhen der Flügel und des Wirtschaftshofs stammen aus der Laservermessung des französischen Kartenamts, die über dem Wasser und unter den Bäumen unsicherer ist. Die Hoffront des Nordflügels, das Torhaus, die Eingangsseite, der Hof und die Südostecke sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Nordseite zum Graben, die Hofseite des Südflügels und ein Teil der Turmfenster. Die Höhe der Türme und der Wasserstand sind aus Fotografien genommen. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['Three wings in the moat, open to the west, with the outer court in the east.','Drei Flügel im Wassergraben, nach Westen offen, mit dem Vorhof im Osten.']]],
  mini:{view:[at(Q,-2,5,0),232,28,130],foot:-5},home:[at(Q,-1,4,0),244,22,78],cover:[at(Q,-3,5,-6),222,10,56],
  sights:[[['Front of the north wing','Front des Nordflügels'],at(Q,-4,6,-11),172,5,24],[['Gatehouse','Torhaus'],at(Q,18,7,1.6),88,5,32],[['Entrance side','Eingangsseite'],at(Q,16,6,0),80,6,56],[['South-east corner','Südostecke'],at(Q,9,6,15),124,7,37],[['Court from the west bridge','Hof von der Westbrücke'],at(Q,-4,5,2),268,5,36],[['Outer court','Vorhof'],at(Q,74,5,30),318,16,64],[['From above','Von oben'],at(Q,4,0,2),245,46,120]],
  story:[['The Boucard family, from Gascony, moved the castle here from an older hill on the other side of the Sauldre. Gatehouse, outer walls and corner towers keep parts of the medieval building.','Die Familie Boucard aus der Gascogne verlegte die Burg von einem älteren Hügel auf der anderen Seite der Sauldre hierher. Torhaus, Außenmauern und Ecktürme bewahren Teile des mittelalterlichen Baus.'],
    ['Around 1520 Antoine de Boucard added a wing of the early Renaissance. In 1560 the north wing rose for François de Boucard, a Protestant in the Wars of Religion.','Um 1520 fügte Antoine de Boucard einen Flügel der frühen Renaissance an. 1560 entstand der Nordflügel für François de Boucard, einen Protestanten der Religionskriege.'],
    ['Louis XIV confined the marshal of Navailles to the castle from 1671 to 1674. He opened the court towards the river.','Ludwig XIV. verbannte den Marschall von Navailles von 1671 bis 1674 in das Schloss. Dieser öffnete den Hof zum Fluss.']],
  sources:[['Ministry of Culture, Mérimée IA18002241: Château de Boucard','https://pop.culture.gouv.fr/notice/merimee/IA18002241'],['Monumentum: Château de Boucard, Le Noyer','https://monumentum.fr/monument-historique/pa00096859/le-noyer-chateau-de-boucard']]
})
