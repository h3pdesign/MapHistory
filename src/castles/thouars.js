import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,CLOTH,DARK,IRON,LEAVES,PLAIN,RUBBLE} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Seen from the court, u runs to the right along the house
// and v towards the court, which lies at 0, 80 m above the sea; the river side in the east falls by twenty metres.
// C is the frame of the collegiate church beside it.
const Q=turned(0,0,157),C=turned(0,0,87.5),{P,ring,box}=Q
const BARE=[[[-16,-88],[24,-88],[68,30],[62,46],[40,52],[-34,66],[-68,-8],[-14,-34]]]
const WALL='#e9dfc6',TRIM='#dccfb1',DEEP='#c9bb99',RED='#7f3a36',M=3.65

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,PLAIN],trim:TRIM,slate:'#5a616a',lead:'#7c848c',brick:'#c9a596',bars:RED}),c=manor(k,C,{wall:['#e2d7bc',ASHLAR],trim:TRIM,slate:'#5d646c',lead:'#7c848c'})
  pave(data,ring(area4(-30,-18,38,52)));pave(data,ring(area4(-60,10,-32,21)));pave(data,ring(area4(-58,-17,-32,-6)))
  k.using({ink:WALL,kind:PLAIN},()=>{house(k,t);court(k,t);terrace(k,t,ground);church(k,c)})
}

const w={rows:5,edge:.02,sill:false}
/** Rusticated edges beside windows and a small scroll over them. */
const rust=(t,f,us,wide,y0,y1)=>t.loose(TRIM,PLAIN,()=>{for(const u of us){for(let y=y0,i=0;y<y1-.1;y+=.45,i++){const l=i%2?.4:.68;for(const s of [-1,1])t.block(f,u+s*(wide/2+.02)-(s<0?l:0),u+s*(wide/2+.02)+(s>0?l:0),y,Math.min(y1,y+.42),.05)}t.block(f,u-wide/2-.3,u+wide/2+.3,y1+.02,y1+.32,.08);t.block(f,u-.2,u+.2,y1,y1+.62,.16)}})
const dorm=(t,f,x,y,o={})=>t.dormer(f,x,y,{w:1.9,h:2,deep:2.4,glass:1.05,style:'bow',rise:.5,out:-.1,...o})

function house(k,t){
  const {loose,block,spot}=t,E=11.4,H=14
  k.using(story(['The duchess’s house','Das Haus der Herzogin'],['Marie de La Tour d’Auvergne, duchess of Thouars, found the old fortress cold and dark. From 1638 to 1645 she had this house built to plans by Jacques Lemercier, the king’s architect.','Marie de La Tour d’Auvergne, Herzogin von Thouars, fand die alte Festung kalt und dunkel. Von 1638 bis 1645 ließ sie dieses Haus nach Plänen von Jacques Lemercier bauen, dem Architekten des Königs.']),()=>{
    // Main wing between the corner pavilions.
    const side=[-17.8,-13,-8.6,-4.4,11.7,15.9,20.3,25.1],back=[-17.4,-11.4,-5.4,.6,6.6,12.6,18.6,24.6],f=t.house(-19.8,-36,26.8,-18,-3,E,{faces:['n','s'],eaves:'teeth',belts:[.75,5,5.3],win:{s:[[1.05,side,1.45,3.35,w],[5.95,side,1.45,3.3,w]],n:[[1.05,back,1.4,3.1,w],[5.95,back,1.4,3.4,w]]}})
    rust(t,f.s,side.map(f.s.c),1.45,1.05,4.4);rust(t,f.s,side.map(f.s.c),1.45,5.95,9.25);rust(t,f.n,back.map(f.n.c),1.4,1.05,4.15);rust(t,f.n,back.map(f.n.c),1.4,5.95,9.35)
    t.roof(-19.8,-36,26.8,-18,E,19.6,{mansard:[6.4,18.2],ends:[.01,.01],over:.3});for(const u of side)dorm(t,f.s,u,E+.2);for(const u of back)dorm(t,f.n,u,E+.2);for(const u of [-15.4,-10.8,-6.5,13.8,18.1,22.7])t.dormer(f.s,u,14.4,{style:'eye',w:.95,deep:1,out:-2,ink:'#7c848c'})
    // Middle pavilion: three windows, a clock gable and a square dome with a balustrade.
    const A=-3.2,B=10.5,m=[-.6,M,7.9],g=t.house(A,-22,B,-16.7,-1,14.6,{faces:['s','w','e'],eaves:'teeth',belts:[.75,5.95,10.6,10.9],win:{s:[[1.05,[-.6,7.9],1.6,3.7,w],[.2,[M],2.2,4.4,{style:'arch',back:'door',edge:.25,sill:false}],[6.4,m,1.6,3.6,w],[11.6,m,1.4,2.1,w]]}}),s=g.s
    rust(t,s,[-.6,7.9].map(s.c),1.6,1.05,4.75);rust(t,s,m.map(s.c),1.6,6.4,10);rust(t,s,m.map(s.c),1.4,11.6,13.7);t.pediment(s,.3,s.long-.3,14.6,2.9,{out:.35});loose('#efeee6',PLAIN,()=>{k.polygon(Array.from({length:16},(_,i)=>spot(s,s.long/2+Math.cos(i/16*6.2832)*.55,.22,15.9+Math.sin(i/16*6.2832)*.55)))});loose(DEEP,PLAIN,()=>{t.m.arch(s,s.long/2,15.9,15.9,.56,.18,.24,12,0,360);for(const q of [-1,1])for(let i=0;i<4;i++){const [x,y,z]=spot(s,s.long/2+q*(1.2+i*.8),.18,15.35+(3-i)*.22);k.cone(x,z,.3,.08,y-.25,y+.3,6)}})
    // Porch with free columns that carry a balcony.
    k.using({ink:TRIM,kind:PLAIN},()=>k.solid(box(-2.6,-17,9.9,-14),5.1,5.75));const porch=t.sides(-2.6,-17,9.9,-14);for(const q of [-2.1,1.1,6.2,9.4]){const [x,z]=P(q,-14.6);loose(TRIM,PLAIN,()=>{k.solid(box(q-.42,-15.05,q+.42,-14.2),-.3,.9);k.cone(x,z,.34,.28,.9,4.75,12);k.solid(box(q-.42,-15.05,q+.42,-14.2),4.75,5.1)})}for(const n of ['s','w','e'])t.balustrade(porch[n],0,porch[n].long,5.75,{h:.95,step:.36,every:3.1,out:-.2});k.using({ink:'#cfc4a9',kind:PLAIN},()=>{for(let i=0;i<3;i++)k.solid(box(M-2.6-i*.35,-16.7,M+2.6+i*.35,-15.4+i*.35),-.5,.45-i*.15)})
    t.m.hood(box(A-.3,-27,B+.3,-16.4).reverse(),[[0,14.7],[.5,17],[1.5,19],[2.9,20.6],[3.7,21.2]],{ink:'#5a616a',seams:0});loose('#8a929a',IRON,()=>{const a=box(A+3.6,-23.4,B-3.6,-20);for(let i=0;i<4;i++){const p=a[i],q=a[(i+1)%4];for(const y of [21.4,22.4])k.beam([p[0],y,p[1]],[q[0],y,q[1]],.07);for(let j=0;j<6;j++){const x=p[0]+(q[0]-p[0])*j/6,z=p[1]+(q[1]-p[1])*j/6;k.beam([x,21.2,z],[x,22.4,z],.06)}}});for(const u of [.4,6.9])t.dormer(s,u,16.9,{style:'eye',w:1.2,deep:1.4,out:-.8,ink:'#7c848c'})
    for(const [u,v,l,q,y] of [[-17.6,-33,2.6,1.4,26],[-17.4,-24.4,2.6,1.4,26],[-2,-28.4,1.4,1.6,23.6],[11.6,-25,1.2,1.6,22.6],[24.4,-24.6,1.4,2.4,24.4],[9,-31,1.2,1.6,22]])t.flue(u,v,l,q,12,y)
  })
  const pavilion=(a,b,c,d,win,roof,name)=>k.using(name,()=>{
    const f=t.house(a,b,c,d,-6,H,{faces:['n','s','w','e'],eaves:'teeth',belts:[.75,5,5.3,10.5,10.8],win:Object.fromEntries(Object.entries(win).map(([n,l])=>[n,[[1.05,l,1.45,3.35,w],[5.95,l,1.45,3.3,w],[11.3,l,1.3,1.8,w]]]))});for(const [n,l] of Object.entries(win)){const u=l.map(f[n].c);rust(t,f[n],u,1.45,1.05,4.4);rust(t,f[n],u,1.45,5.95,9.25)}for(const n of ['n','s','w','e'])t.teeth(f[n],.8,H-1,{w:.95,h:.45});roof(f);return f})
  const corner=story(['Corner pavilions','Eckpavillons'],['Taller pavilions with pointed roofs end the main wing on both sides.','Höhere Pavillons mit spitzen Dächern schließen den Hauptflügel auf beiden Seiten ab.'])
  pavilion(-32.8,-39,-19.7,-17.7,{s:[-28.8,-23.6],n:[-28.8,-23.6]},f=>{t.roof(-32.8,-39,-19.7,-17.7,H,21,{along:'v',ends:[8,8],over:.4});for(const u of [-28.8,-23.6]){dorm(t,f.s,u,H+.2);dorm(t,f.n,u,H+.2)}},corner);pavilion(26.8,-39,39.8,-17.7,{s:[30.8,36],n:[30.8,36]},f=>{t.roof(26.8,-39,39.8,-17.7,H,21.6,{along:'v',ends:[8,8],over:.4});for(const u of [30.8,36]){dorm(t,f.s,u,H+.2);dorm(t,f.n,u,H+.2)}},corner)
  pavilion(-45.8,-36,-32.8,-17.9,{s:[-42.9,-39.3,-35.7],n:[-42,-36.6],w:[-32.5,-27,-21.5]},f=>{t.roof(-45.8,-36,-32.8,-17.9,H,20.4,{mansard:[1.7,17.4],ends:[3.4,3.4],over:.35});for(const u of [-42.9,-39.3,-35.7])dorm(t,f.s,u,H+.2,{out:.2});for(const v of [-32.5,-27,-21.5])dorm(t,f.w,v,H+.2,{out:.2});for(const u of [-42,-36.6])dorm(t,f.n,u,H+.2,{out:.2});for(const [u,v] of [[-43,-29.4],[-40.6,-24],[-35.4,-29]])t.flue(u,v,1.5,1.8,17,24.8)},story(['Northern pavilion','Nordpavillon'],['Three floors and a broken roof. A gallery links it to the collegiate church.','Drei Geschosse und ein geknicktes Dach. Eine Galerie verbindet ihn mit der Stiftskirche.']))
  pavilion(39.8,-36.6,60,-18.2,{s:[42.8,47.4,52,56.6],n:[43.4,49,55],e:[-33.4,-28.6,-22]},f=>{t.roof(39.8,-36.6,60,-18.2,H,21.4,{along:'u',ends:[5.6,7],over:.4});for(const u of [42.8,47.4,52,56.6])dorm(t,f.s,u,H+.2);for(const u of [43.4,49,55])dorm(t,f.n,u,H+.2);dorm(t,f.e,-22,H+.2);for(const [u,v] of [[45,-28.8],[53.6,-25],[56.8,-31.6],[58.4,-23]])t.flue(u,v,1.6,2,17,25,{ink:'#e3dcca',kind:ASHLAR})},story(['Southern pavilion','Südpavillon'],['The southern pavilion is the oldest part of the house, begun against the walls of the medieval castle.','Der Südpavillon ist der älteste Teil des Hauses, begonnen an den Mauern der mittelalterlichen Burg.']))
}

function court(k,t){
  const {loose,block}=t
  k.using(story(['Court of honour','Ehrenhof'],['Arcades run along both sides of the great court, with a terrace on top. Gates lead through them in the middle.','An beiden Seiten des großen Hofs laufen Arkaden mit einer Terrasse darüber. In ihrer Mitte führen Tore hindurch.']),()=>{
    for(const [a,b,n,o,gate] of [[-33.4,-29,'e','w',16.5],[36.4,41,'w','e',16.5]]){
      const at=Array.from({length:15},(_,i)=>-14.6+i*4.45).filter(v=>Math.abs(v-gate)>3),f=t.sides(a,-17.8,b,53);k.solid(box(a,-17.8,b,53),-2,5.6,{top:['#a09c92',CLOTH],openings:[...t.rows(f[n],[[-.1,at,3,4.1,{style:'gate',edge:.02}],[-.1,[gate],3.2,4.4,{style:'gate',edge:.2}]]),...t.rows(f[o],[[-.1,[gate],3.2,4.4,{style:'gate',edge:.2}]])]})
      for(const q of [n,o]){t.cornice(f[q],5.6,'plain');loose(TRIM,PLAIN,()=>block(f[q],0,f[q].long,5.6,6.1,.05,-.35));const c=f[q].c(gate);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f[q],c+s*2.2-.4,c+s*2.2+.4,0,5.2,.3);block(f[q],c-2.9,c+2.9,5.1,5.7,.45)});t.pediment(f[q],c-2.8,c+2.8,5.7,1.5,{out:.4})}
      loose('#3b3f44',IRON,()=>{const g=f[o],c=g.c(gate);for(let i=-7;i<8;i++)block(g,c+i*.2-.025,c+i*.2+.025,0,3.6,.02,-.04);for(const y of [.3,2,3.5])block(g,c-1.5,c+1.5,y,y+.08,.03,-.05)});loose(TRIM,PLAIN,()=>{for(const v of at)for(const s of [-1,1])block(f[n],f[n].c(v)+s*2.02-.18,f[n].c(v)+s*2.02+.18,0,4.7,.18)})
    }
    const wall=t.sides(-5,51,36.4,54.4);k.solid(box(-5,51,36.4,54.4),-4,4.8,{top:['#a09c92',CLOTH],openings:t.rows(wall.n,[[-.1,[2,7.5,13,18.5,24,29.5],3,3.8,{style:'gate',edge:.02}]])});t.cornice(wall.s,4.8,'plain');t.cornice(wall.n,4.8,'plain');k.using({ink:'#c9bda3',kind:RUBBLE},()=>k.solid(box(-29,53.2,-5,54.2),-5,.9));t.balustrade(t.sides(-29,53.2,-5,54.2).s,0,24,.9,{h:.9,step:.6,every:4})
    t.house(41,-12.6,47.8,13.8,-1,4.8,{flat:'#8f918f',eaves:'plain',win:{e:[[1,[-9,-3,3,9],1.4,2.2,{rows:4}]]}})
    loose('#4d6a40',LEAVES,()=>{for(const [a,b,c,d] of [[-39.4,-9,-36.6,10.4],[-53,10.4,-36.6,12.6],[-53,22.4,-36.6,24.6],[-39.4,24.6,-36.6,49]])k.solid(box(a,b,c,d),-.6,1.5)})
  })
}

function terrace(k,t,ground){
  k.using(story(['Terrace walls','Terrassenmauern'],['On the river side high walls carry the house. The medieval castle stood on the same rock above the Thouet.','Auf der Flussseite tragen hohe Mauern das Haus. Auf demselben Felsen über dem Thouet stand die mittelalterliche Burg.']),()=>{
    k.using({ink:'#a59a86',kind:RUBBLE},()=>{
      const wall=t.sides(-19.7,-40.4,26.8,-36);k.solid(box(-19.7,-40.4,26.8,-35.8),-24,.2,{top:['#b8ad97',CLOTH],openings:t.rows(wall.n,[[-6.4,[-16.6,-10.6,-4.6,1.4,7.4,13.4,19.4,24.4],1.1,2.2,{style:'low',edge:.2,rows:3}]])});for(let u=-18;u<26;u+=4.4){const [x,z]=P(u,-40.6),y=ground(x,z);k.solid(box(u-.7,-42,u+.7,-40.3),Math.min(-10,y-3),-7.6)}
      for(const [a,b] of [[-32.9,-19.6],[26.7,39.9]])k.solid(box(a,-40.2,b,-38.4),-24,.4);k.solid(box(-46.2,-37.4,-32.8,-35.6),-22,.4);k.solid(box(39.8,-38,60.4,-36.2),-12,.4)});t.balustrade(t.sides(-19.7,-40.2,26.8,-36).n,0,46.5,.2,{h:1,step:.6,every:4.2,ink:DEEP})
  })
}

function church(k,c){
  const {loose,block}=c,w={style:'pointed',edge:.16,sill:true},A=-9,B=17,g='#d9cdb1'
  k.using(story(['Collegiate church','Stiftskirche'],['The castle church of Notre-Dame is all that is left of the medieval site. Its western front, with spires and a deep portal, is rich late Gothic work, and the dukes of La Trémoille are buried in it.','Die Schlosskirche Notre-Dame ist alles, was von der mittelalterlichen Anlage blieb. Ihre Westfront mit Türmchen und tiefem Portal ist reiche Spätgotik, in ihr sind die Herzöge von La Trémoille begraben.']),()=>{
    const V=-70.6,bays=[-5.4,-.4,4.6,9.6,14.2],aisle=(a,b,n)=>{const f=c.house(A,a,B,b,-2,12,{faces:[n,'e','w'],flat:'#8d9193',eaves:'plain',win:{[n]:[[4.6,bays,2,5.4,w]],e:[[4,[(a+b)/2],1.8,5.4,w]],w:[[3.6,[(a+b)/2],1.8,4.2,{...w,edge:.3}]]}});return f}
    const n=aisle(-80.2,-75.2,'n'),s=aisle(-66,-60.4,'s');for(const f of [n.n,s.s]){c.balustrade(f,0,f.long,12,{h:1,step:.7,every:5});for(const u of [-8.2,-2.9,2.1,7.1,12,16.6]){const x=f.c(u);k.using({ink:'#dfd4b9',kind:ASHLAR},()=>{k.solid([f.at(x-.55,-.1),f.at(x+.55,-.1),f.at(x+.55,1.7),f.at(x-.55,1.7)],-2,7);k.solid([f.at(x-.45,-.1),f.at(x+.45,-.1),f.at(x+.45,1),f.at(x-.45,1)],7,12.6)});loose(g,PLAIN,()=>{const [a,b]=f.at(x,.5);k.cone(a,b,.5,.42,12.6,14.2,4);k.cone(a,b,.55,.04,14.2,17.2,4)})}}
    // Nave, its steep roof, the gable to the river and the flèche.
    c.house(A,-75.4,B,-65.8,-2,16,{win:{e:[[5,[V],3.2,9,w]],s:[[12.7,bays,1.4,2.4,w]],n:[[12.7,bays,1.4,2.4,w]]}});c.roof(A,-75.4,B,-65.8,16,24.4,{along:'u',ends:[0,0],over:.25});const [x,z]=C.P(-4.6,V);loose('#8a9299',PLAIN,()=>{k.cone(x,z,1,1,24,26.4,8);for(let i=0;i<8;i++){const a=i/8*6.2832;k.beam([x+Math.sin(a)*.85,26.3,z-Math.cos(a)*.85],[x+Math.sin(a)*.85,29,z-Math.cos(a)*.85],.14)}k.cone(x,z,1.15,.05,29,36,8)});c.m.finial(x,35.6,z,1.8)
    for(const v of [-75.8,-65.4])k.using({ink:'#dfd4b9',kind:ASHLAR},()=>{k.solid(C.box(B-1.2,v-1,B+1.4,v+1),-16,19);loose(g,PLAIN,()=>{const [a,b]=C.P(B,v);k.cone(a,b,1.3,1.2,19,20.4,8);k.cone(a,b,1.35,.05,20.4,25,8)})});k.using({ink:'#cfc3a7',kind:ASHLAR},()=>k.solid(C.box(B-.2,-79.8,B+3,-60.8),-20,3))
    // Western front: the deep portal with a tall window, an arcade, the gable with its rose and slender spires on both sides.
    const F=c.sides(A-1.4,-75.6,A,-65.6).w,q=F.long/2;k.using({ink:'#e6dbc0',kind:ASHLAR},()=>k.solid(C.box(A-1.4,-75.6,A,-65.6),-2,16.4,{openings:[...c.win(F,q,6,2.4,5.8,{...w,edge:.1}),...c.win(F,q,.1,2.2,3.6,{style:'arch',back:'door',edge:.2,sill:false})]}))
    k.using({ink:'#e6dbc0',kind:ASHLAR},()=>{const a=[c.spot(F,0,0,16.3),c.spot(F,F.long,0,16.3),c.spot(F,q,0,27)],b=a.map((_,i)=>c.spot(F,[0,F.long,q][i],-1.3,[16.3,16.3,27][i]));k.polygon(a);k.polygon([...b].reverse());for(let i=0;i<3;i++)k.quad(a[(i+1)%3],a[i],b[i],b[(i+1)%3])})
    loose(g,PLAIN,()=>{
      for(let i=0;i<4;i++)c.m.arch(F,q,9.2,9.2,1.7+i*.42,.24,.75-i*.18,14,0,180);for(const e of [-1,1])for(let i=0;i<4;i++)block(F,q+e*(1.8+i*.42)-.12,q+e*(1.8+i*.42)+.12,0,9.2,.75-i*.18);for(let u=.6;u<F.long-.4;u+=.95){block(F,u-.09,u+.09,13.4,15.4,.3);c.m.arch(F,u+.47,15.2,15.2,.38,.12,.28,5)}block(F,0,F.long,13.1,13.4,.45);block(F,0,F.long,15.7,16.1,.5);c.m.arch(F,q,19.4,19.4,1.05,.28,.22,16,0,360);for(let i=0;i<6;i++){const a=i/6*Math.PI;k.beam(c.spot(F,q+Math.cos(a)*1.05,.12,19.4+Math.sin(a)*1.05),c.spot(F,q-Math.cos(a)*1.05,.12,19.4-Math.sin(a)*1.05),.1)}
      for(const e of [-1,1]){k.beam(c.spot(F,q+e*5.2,.1,16.2),c.spot(F,q,.1,27.3),.5,.34);for(let i=1;i<8;i++){const [a,y,b]=c.spot(F,q+e*5.1*(1-i/8),.1,16.4+10.8*i/8);k.cone(a,b,.24,.05,y,y+.8,5)}}
    });loose('#5a5148',DARK,()=>k.polygon(Array.from({length:14},(_,i)=>c.spot(F,q+Math.cos(i/14*6.2832),.03,19.4+Math.sin(i/14*6.2832)))))
    for(const [u,v,r,y,top] of [[A-1.2,-76.2,.95,21,29],[A-1.2,-65,.95,21,29],[A-.9,-80,.85,13.5,20],[A-.9,-60.6,.85,13.5,20]]){const [a,b]=C.P(u,v);k.using({ink:'#dfd4b9',kind:ASHLAR},()=>k.cone(a,b,r+.1,r,-2,y,8));loose(g,PLAIN,()=>{for(const h of [5,10,y-.3])k.cone(a,b,r+.14,r+.14,h,h+.3,8);k.cone(a,b,r+.12,.04,y,top,8);for(let i=0;i<4;i++){const e=i*1.5708+.78;k.cone(a+Math.sin(e)*r,b-Math.cos(e)*r,.2,.02,y,y+2.4,4)}})}
    // Gallery between church and castle.
    c.house(5.6,-60.6,12.4,-52.4,-6,10.6,{win:{w:[[5.6,[-57],1.3,2.6,{rows:4}]],e:[[5.6,[-57],1.3,2.6,{rows:4}]]},top:14.6,along:'v',ends:[0,0]})
  })
}

export const castle=surveyed({
  id:'thouars',name:['Château des ducs de La Trémoille','Schloss Thouars'],place:['Thouars, France','Thouars, Frankreich'],spot:[-0.2171,46.971],zero:80,survey:200,office:'fr',park:150,reach:240,woods:[60,.2],themes:[['6',['Baroque','Barock']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e4dac4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The rock above the Thouet, trees and houses of the town come from the laser survey of the French mapping agency, and so do the outlines and heights of house, court and church. The court front and the western front of the church are drawn by hand after photographs. The river front follows views from below. The southern end and the inner sides of the arcades are estimated. Carvings are simplified.','Der Felsen über dem Thouet, Bäume und Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Haus, Hof und Kirche. Die Hoffront und die Westfront der Kirche sind von Hand nach Fotografien gezeichnet. Die Flussfront folgt Ansichten von unten. Das Südende und die Innenseiten der Arkaden sind geschätzt. Der Bauschmuck ist vereinfacht.'],
  stages:[[2026,['Today','Heute'],['The ducal house above the river, now a school, with the collegiate church beside it.','Das herzogliche Haus über dem Fluss, heute eine Schule, mit der Stiftskirche daneben.']]],
  mini:{view:[[P(5,-10)[0],5,P(5,-10)[1]],Q.bear(205),34,230],foot:-4},home:[[P(4,-10)[0],6,P(4,-10)[1]],Q.bear(206),22,150],cover:[[P(0,-20)[0],8,P(0,-20)[1]],Q.bear(212),16,120],
  sights:[[['Court of honour','Ehrenhof'],[P(M,-17)[0],8,P(M,-17)[1]],Q.bear(180),6,62],[['Porch and dome','Portal und Kuppel'],[P(M,-16)[0],10,P(M,-16)[1]],Q.bear(190),6,32],[['Collegiate church','Stiftskirche'],[C.P(-10,-70.6)[0],12,C.P(-10,-70.6)[1]],C.bear(282),6,44],[['River front','Flussfront'],[P(0,-37)[0],2,P(0,-37)[1]],Q.bear(-18),10,110],[['From above','Von oben'],[P(0,0)[0],0,P(0,0)[1]],Q.bear(200),52,220]],
  story:[['A medieval castle of the lords of Thouars stood on the rock. The collegiate church of Notre-Dame beside it is the only part that is left.','Auf dem Felsen stand eine mittelalterliche Burg der Herren von Thouars. Nur die Stiftskirche Notre-Dame daneben ist von ihr geblieben.'],
    ['Marie de La Tour d’Auvergne, wife of Duke Henri de La Trémoille, first added a small pavilion to it. In 1638 Jacques Lemercier advised her to pull the old walls down. The new house was finished in the main in 1645.','Marie de La Tour d’Auvergne, Gemahlin des Herzogs Henri de La Trémoille, fügte ihr zuerst einen kleinen Pavillon an. 1638 riet ihr Jacques Lemercier, die alten Mauern abzureißen. Das neue Haus war 1645 im Wesentlichen vollendet.'],
    ['The family of La Trémoille held it until the Revolution. The house has been protected since 1862 and is a school today, named after the duchess.','Die Familie La Trémoille besaß es bis zur Revolution. Das Haus steht seit 1862 unter Schutz und ist heute eine Schule, die den Namen der Herzogin trägt.']],
  sources:[['Town of Thouars: Marie de la Tour d’Auvergne','https://thouars.fr/ville-dhistoire/decouvrir-le-territoire/points-dinterets/chateaudesducs/marie-de-la-tour-dauvergne/'],['Les châteaux de France: Château des ducs de la Trémoïlle','https://les-chateaux-de-france.fr/chateau/chateau-des-ducs-de-la-tremoille-thouars/']]
})
