import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {arc,ASHLAR,CLOTH,frame,IRON,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand on the measured plan after photographs of all its fronts.
const OCHRE='#e3c48f',RED='#b0705f',DEEP='#8d4a40',PALE='#ece5d3',LEAD='#666d72',FOOT='#a68f7e'
const POND=[[-1,-33.1],[7.6,-27.8],[9.8,-31],[33.7,-21.4],[52.1,-12.5],[67.2,2.3],[54.6,32.7],[41.3,34.7],[13.1,24.7],[-5.4,17.1],[-4,12.5],[-14.6,5.7],[-42.9,-6.3],[-45.9,-8.3],[-30.1,-45.1]],GATE=[[2,14],[12,16],[8,26],[-3,22]]
const story=(name,text)=>({item:{name,text}})
function more(k,ground,p,data){
  // The water reaches the walls: no bank around the castle.
  for(const a of data.around?.areas||[])if(a[0]===1&&a[1].length>1&&within(a[1][0],20,-8))a[1].length=1
  k.using({ink:OCHRE,kind:PLASTER},()=>draw(k,ground))
}
function draw(k,ground){
  const m=mason(k,{stone:OCHRE,trim:RED,roof:LEAD,metal:'#6d6a5c'}),{rows,ledge,block,arch,loose}=m
  const wall=(r,y0,y1,openings=[],o)=>k.solid(r,y0,y1,{openings,...o}),deep=-3.5
  const twin={n:2,w:.62,h:1.6,gap:.14,kind:'rect',over:false,frame:[RED,.2],bars:[2,3]},one={...twin,n:1,w:.7},slit={...twin,n:1,w:.42,h:1.05,frame:[RED,.16],bars:[1,2]}
  const slates=(a0,a1,b0,b1,ra,rb,y,top,o)=>m.saddle(a0,a1,b0,b1,ra,rb,y,top,{kind:SLATE,ink:LEAD,over:.4,...o})
  const foot=(f,a=0,b=f.long,y=.35)=>k.using({ink:FOOT,kind:ASHLAR},()=>block(f,a,b,-3,y,.1))
  const gutter=(f,a,b,y)=>loose(DEEP,PLAIN,()=>block(f,a,b,y-.75,y-.45,.24,-.1,.08))
  const pipe=(f,u,y0,y1)=>loose('#5d5048',IRON,()=>block(f,u-.06,u+.06,y0,y1,.16,.04))
  /** Rings of a turned roof: [[radius, height]]. */
  const turned=(x,z,list,n=28,ink=LEAD,kind=SLATE)=>k.using({ink,kind},()=>{for(let i=0;i<list.length-1;i++)k.cone(x,z,list[i][0],list[i+1][0],list[i][1],list[i+1][1],n)})
  /** A round wall with its windows: [[bearing, [[sill, options]]]]. */
  const round=(x,z,r,y0,y1,list,n)=>{const flat=list.map(([b,own])=>[b,Math.max(...own.map(([,o])=>(o.n>1?1.35:o.w)+.25))]);wall(drum(x,z,r,flat,n),y0,y1,list.flatMap(([b,own],i)=>rows(side(x,z,Math.sqrt(r*r-flat[i][1]**2/4),b),own.map(([y,o])=>[y,[1],o]))))}
  /** Breastwork of pierced panels: posts, rail and rings in lozenges. */
  const pierced=(a,b,y,h=.95,every=.95)=>loose(RED,PLAIN,()=>{const g=face(a,b),n=Math.max(1,Math.round(g.long/every)),e=g.long/n;block(g,0,g.long,y,y+.14,.06,-.22);block(g,0,g.long,y+h-.16,y+h,.08,-.24);for(let i=0;i<=n;i++)block(g,Math.max(0,i*e-.08),Math.min(g.long,i*e+.08),y,y+h,.05,-.2);const p=(u,v)=>{const [x,z]=g.at(u,-.08);return [x,v,z]};for(let i=0;i<n;i++){const c=(i+.5)*e,d=(y+h/2)-.01;arch(g,c,d,d,.12,.07,0,8,0,360);for(const [q,s] of [[-1,-1],[1,-1],[1,1],[-1,1]])k.beam(p(c+q*e*.42,d+s*(h/2-.18)),p(c+q*.14,d+s*.14),.08)}})

  /* ---- The round tower ---- */
  k.using(story(['Round tower','Rundturm'],['The only part left from the fortified house of 1427. Its door lies high above the court and was reached by a ladder, today by an open stair from the bridge.','Der einzige Rest des befestigten Hauses von 1427. Seine Tür liegt hoch über dem Hof und war über eine Leiter erreichbar, heute über eine offene Treppe von der Brücke.']),()=>{
    const [x,z,r]=[11.7,-1.7,3.78],w={...one,w:.6,h:1.05,frame:[RED,.2],sill:false}
    round(x,z,r,deep,19.6,[[297,[[16.3,w],[9.1,{...w,w:.7,h:1.45}]]],[211,[[9,{...w,h:1.5}]]],[258,[[4.6,{...w,w:.16,frame:[RED,.12],bars:null}]]],[120,[[15.6,{...w,h:.95}]]],[150,[[6.8,{...w,w:.8,h:1.9,kind:'round',back:'door',bars:null,frame:null,over:true}]]]],40)
    round(x,z,r-.09,19.6,22.9,[325,219,100,20].map(b=>[b,[[21.1,w]]]),40)
    k.using({ink:FOOT,kind:RUBBLE},()=>k.cone(x,z,r+.24,r+.1,deep,.45,40));loose('#a5806a',PLAIN,()=>k.cone(x,z,r+.02,r+.13,19.45,19.6,40));loose('#a5806a',PLAIN,()=>k.cone(x,z,r+.13,r-.05,19.6,19.75,40))
    turned(x,z,[[r+.02,22.75],[r+.18,23],[r+.18,23.08],[r+.42,23.4]],40,DEEP,PLAIN)
    turned(x,z,[[r+.46,23.38],[r+.2,23.62],[3.25,24],[3.12,24.45],[2.95,25],[2.6,25.6],[2.05,26.15],[1.3,26.6],[.75,26.9],[.4,27.25],[.14,27.8]],40)
    loose('#6d6a5c',IRON,()=>{k.cone(x,z,.1,.05,27.7,30.2,7);k.cone(x,z,.04,.27,28.05,28.3,10);k.cone(x,z,.27,.04,28.3,28.56,10);k.beam([x-.45,29.9,z],[x+.35,29.9,z],.05,.05);k.quad([x+.05,29.5,z],[x+.6,29.5,z],[x+.6,29.85,z],[x+.05,29.8,z]);k.quad([x+.6,29.5,z],[x+.05,29.5,z],[x+.05,29.8,z],[x+.6,29.85,z])})
    for(const b of [340,250,160,70]){const a=b*Math.PI/180;m.dormer(x+Math.sin(a)*3.12,z-Math.cos(a)*3.12,b,24.45,{w:.62,h:.5,deep:1.1,ink:RED,kind:PLAIN})}
    // The privy on the north side, the hoist hooks and the open stair to the high door.
    {const f=side(x,z,r,2);k.using({ink:OCHRE},()=>{block(f,.5,1.5,14.6,16.2,.75);k.using({ink:LEAD,kind:SLATE},()=>{const p=(u,o,y)=>{const [a,b]=f.at(u,o);return [a,y,b]};k.quad(p(.4,.9,16.1),p(1.6,.9,16.1),p(1.6,0,17),p(.4,0,17))});loose(RED,PLAIN,()=>{for(const u of [.7,1.3])block(f,u-.12,u+.12,13.8,14.6,.6,-.1,.1)})})}
    loose('#55524d',IRON,()=>{for(let i=0;i<14;i++){const q=(184-i*2.6)*Math.PI/180,o=r+.05,y=4.6+i*.17,d=[Math.sin(q),-Math.cos(q)],t=[Math.cos(q),Math.sin(q)],p=(s,u)=>[x+d[0]*s+t[0]*u,z+d[1]*s+t[1]*u];k.solid([p(o,-.13),p(o+1,-.13),p(o+1,.13),p(o,.13)],y,y+.05);const c=p(o+.98,0);k.beam([c[0],y,c[1]],[c[0],y+1,c[1]],.035)}const e=i=>{const q=(184-i*2.6)*Math.PI/180;return [x+Math.sin(q)*(r+1.03),5.6+i*.17,z-Math.cos(q)*(r+1.03)]};for(let i=0;i<13;i++)k.beam(e(i),e(i+1),.05)})
  })

  /* ---- The chapel tower ---- */
  k.using(story(['Chapel tower','Kapellenturm'],['The chapel on the ground floor has a pointed window to the pond.','Im Erdgeschoss liegt die Kapelle mit einem Spitzbogenfenster zum Weiher.']),()=>{
    const [x,z,r]=[18.6,-17.8,3.72],pair={n:2,w:.56,h:2.05,gap:.16,kind:'round',over:false,frame:[RED,.24],bars:[2,4],shaft:RED}
    round(x,z,r,5.4,9.5,[270,331,30].map(b=>[b,[[6.7,pair]]]))
    round(x,z,r,deep,5.4,[[286,[[1.9,{n:1,w:1.05,h:2.6,kind:'pointed',back:'glass',over:false,bars:[2,5,RED]}]]],...[321,248].map(b=>[b,[[1.2,{n:1,w:.42,h:.42,kind:'rect',over:false,frame:[RED,.2],sill:false}]]])])
    {const f=side(x,z,r-.04,286);loose(RED,PLAIN,()=>{arch(f,1,1.9,3.55,.55,.24,.1,10,0,62);arch(f,1,1.9,3.55,.55,.24,.1,10,118,180);block(f,.4,1.6,1.68,1.9,.12);const p=(u,y)=>{const [a,b]=f.at(u,.05);return [a,y,b]};k.beam(p(.6,3.95),p(1,4.7),.16,.24);k.beam(p(1.4,3.95),p(1,4.7),.16,.24)})}
    k.using({ink:FOOT,kind:RUBBLE},()=>k.cone(x,z,r+.16,r+.05,deep,.1,36));turned(x,z,[[r,9.3],[r+.3,9.62]],36,DEEP,PLAIN)
    turned(x,z,[[r+.42,9.58],[r-.05,9.95],[3.1,10.6],[2.4,11.4],[1.75,12.2],[1.3,12.75]],36);turned(x,z,[[1,12.7],[1.05,13.25]],10,'#4b4744',PLAIN);turned(x,z,[[1.5,13.2],[1.42,13.32],[.98,13.65],[.92,14.1],[.78,14.6],[.5,14.95],[.12,15.2]],24);m.finial(x,15.1,z,1.2)
    m.chimney(20.4,-20.2,20,9,14.2,{l:.9,w:.7,flues:1,hat:false,ink:FOOT})
  })

  /* ---- The north wing with the gable to the pond ---- */
  const A=[17.4,-14.3],B=[13.4,-5.75],C=[34.3,2.9],D=[41.7,5.9],E=[46.4,-4.6],F=[21.3,-14.5]
  k.using(story(['North wing','Nordflügel'],['The main house of 1551 to 1569, built by Peter Echter and Gertraud of Adelsheim. The knights’ hall lies behind the arcade; the portal in the corner shows the builder and his wife.','Der Hauptbau von 1551 bis 1569, errichtet von Peter Echter und Gertraud von Adelsheim. Hinter der Arkade liegt der Rittersaal, das Portal in der Ecke zeigt den Bauherrn und seine Frau.']),()=>{
    const W=face(A,B),S=face(B,D),N=face(E,F),G=face(D,E),open=[]
    open.push(...rows(W,[[6.65,[1.85,3.95],{...twin,h:1.75}],[1.55,[1.75,4.05],{...twin,w:.7,h:2.05,bars:[2,4]}],[.1,[7.95],{n:1,w:1.15,h:3.5,over:false,back:'dark',deep:1.4,sill:false}],[6.7,[7],{n:2,w:.8,h:2.2,gap:.2,over:false,back:'dark',deep:1.3,sill:false,shaft:RED}]]))
    // The hall above the arcade, the portal at its end.
    open.push(...rows(S,[[5.3,[4.4,6.4,14.4],{...one,w:.6,h:1.35,kind:'round',over:true,frame:null}],[4.9,[11.2],{n:2,w:.85,h:2.3,gap:.14,kind:'round',over:false,frame:[RED,.24],bars:[2,4]}],[5.2,[17,19.8],{...twin,w:.6,h:1.9}]]))
    const outer=rows(N,[[5.6,[3.4,7.2,11,14.8,18.6,22.4],twin],[1.9,[5.3,9.1,12.9,20.5],one]]),east=rows(G,[[6,[3.2,8.2],twin],[2,[5.7],twin]])
    const ring=[A,B,D,E,F];wall(ring,3.7,9,[...open.filter(o=>o[1]>3.5),...outer.filter(o=>o[1]>3.5),...east.filter(o=>o[1]>3.5&&o[1]<9)],{under:false})
    // Ground floor: behind the arcade the wall lies 2.7 m back.
    const q=S.part(0,13.2,-2.7)
    wall([A,W.at(6.55),q.at(.35),q.at(13.2),S.at(13.2),D,E,F],deep,3.75,[...open.filter(o=>o[1]<3.5&&o[1]>1),...outer.filter(o=>o[1]<3.5),...east.filter(o=>o[1]<3.5),...rows(q,[[1.2,[4,7],{...twin,w:.8,h:1.9}],[.3,[10.5],{n:1,w:1.1,h:2.5,back:'door',sill:false}],[1.2,[12.2],{...one,h:1.8}]]),...rows(S,[[.3,[17.3],{n:1,w:1.35,h:2.7,back:'door',sill:false,over:false}],[.35,[20.55],{n:1,w:1.45,h:2.55,back:'door',sill:false,over:false}]])],{under:false})
    // The pond end of the arcade with its door in dressed stone.
    {const f=W.part(6.5,W.long);const r=[[-.575,.1],[.575,.1]];for(let i=0;i<=8;i++){const a=i/8*Math.PI;r.push([.575*Math.cos(a),3.05+.575*Math.sin(a)])}k.plate(f.frame(f.long/2,-.3),[[-f.long/2,deep],[f.long/2,deep],[f.long/2,3.75],[-f.long/2,3.75]],[r.map(([a,b])=>[a+(7.95-6.5-f.long/2),b])],.6);loose(RED,PLAIN,()=>{arch(W,7.95,.1,3.05,.6,.5,.08,10);for(let i=0;i<7;i++)block(W,6.72-(i%2?.3:0),7.32,.1+i*.45,.5+i*.45,.09)})}
    {const n=4,edge=[],L=13.2,holes=[],span=[1.9,3.45,3.45,3.45];let u=.55;const cols=[];for(let i=0;i<n;i++){const w=span[i],r=w/2-.12,c=u+w/2,rise=i?1.25:1,y=2.35,h=[[c-r-L/2,.25],[c+r-L/2,.25]];for(let j=0;j<=12;j++){const a=j/12*Math.PI;h.push([c-L/2+Math.cos(a)*r,y+Math.sin(a)*rise])}holes.push(h);cols.push(u+w);loose(RED,PLAIN,()=>{const p=(a,o,t)=>{const [x,z]=S.at(c+Math.cos(a)*(r+t),o);return [x,y+Math.sin(a)*(rise+t),z]};for(let j=0;j<14;j++){const a=j/14*Math.PI,b=(j+1)/14*Math.PI;k.quad(p(a,.06,0),p(a,.06,.26),p(b,.06,.26),p(b,.06,0));k.quad(p(a,.06,.26),p(a,-.02,.26),p(b,-.02,.26),p(b,.06,.26))}});u+=w}
      edge.push([-L/2,-1],[L/2,-1],[L/2,3.75],[-L/2,3.75]);k.plate(S.frame(L/2,-.25),edge,holes,.5)
      loose(RED,PLAIN,()=>{for(const c of cols.slice(0,3)){const [x,z]=S.at(c,-.22);k.cone(x,z,.42,.36,.2,.55,12);k.column(x,z,.27,.55,1.75,{n:12});k.cone(x,z,.28,.46,1.75,2.2,12);k.box(S.frame(c,-.22),.9,.9,2.18,2.36)}})}
    gutter(S,0,20.6,9);gutter(N,0,N.long,9);foot(N);foot(G);foot(W,0,W.long,.12);foot(S,13.2,22.4,.7)
    // The gable: steps, clock, figure and the hall's balcony.
    m.steps(W,9,17.7,{mid:3.75,half:5.75,n:7,ink:RED});m.steps(G,9,17.6,{n:7,ink:RED});m.dress(W.part(0,W.long,.13),[[10.7,[2.35,5.3],{...one,w:.66,h:1.35}]]);m.dress(G.part(0,G.long,.13),[[10.6,[5.7],{...one,h:1.2}]])
    loose(DEEP,PLAIN,()=>{ledge(W,.2,W.long,6.38,.2,.12);block(W,5.95,8.25,9.1,9.24,.3);block(W,5.85,6,8.8,9.24,.3);block(W,8.2,8.35,8.8,9.24,.3)});loose(RED,PLAIN,()=>{for(const a of [1.75,4.05]){block(W,a-.92,a+.92,.35,1.5,.05);for(const s of [-.42,.42])for(const d of [-1,1]){const p=(u,y)=>{const [x,z]=W.at(u,.08);return [x,y,z]};k.beam(p(a+s-.3*d,.5),p(a+s+.3*d,1.35),.09)}}block(W,5.85,8.15,5.55,5.75,.62);arch(W,6.5,6.7,8.5,.4,.14,.08,8);arch(W,7.5,6.7,8.5,.4,.14,.08,8)});pierced(W.at(5.95,.6),W.at(8.05,.6),5.7,.95,.7);pierced(W.at(5.95,0),W.at(5.95,.6),5.7,.95,.6);pierced(W.at(8.05,.6),W.at(8.05,0),5.7,.95,.6)
    {const c=(r,y,o,n=20)=>k.polygon(Array.from({length:n},(_,i)=>{const [x,z]=W.at(3.75+Math.sin(-i/n*6.2832)*r,o);return [x,y+Math.cos(i/n*6.2832)*r,z]}));loose('#3d3b38',PLAIN,()=>{c(.68,14.2,.16);for(let i=0;i<12;i++){const a=i/12*6.2832,p=(q,s)=>{const [x,z]=W.at(3.75+Math.sin(a)*q,s);return [x,14.2+Math.cos(a)*q,z]};k.beam(p(.6,.2),p(.82,.2),.14)}for(const [y,h] of [[15.2,.8],[16,.5],[12,.55]])block(W,3.75-h*.35,3.75+h*.35,y,y+h,.22)});loose('#dfe0d6',PLAIN,()=>c(.36,14.2,.2));loose('#3d3b38',PLAIN,()=>{const p=(u,y)=>{const [x,z]=W.at(u,.24);return [x,y,z]};k.beam(p(3.75,14.2),p(3.95,14.4),.05);k.beam(p(3.75,14.2),p(3.7,14.5),.04)});const [x,z]=W.at(3.75,.24);loose(PALE,PLAIN,()=>{k.cone(x,z,.16,.26,10.2,10.5,8);k.cone(x,z,.2,.13,10.5,11.5,8);k.cone(x,z,.12,.09,11.5,11.8,8)});loose(DEEP,PLAIN,()=>k.cone(x,z,.05,.26,9.8,10.2,8))}
    pipe(W,-.1,.2,9.2);slates(A.map((v,i)=>v+(F[i]-v)*.02),B,E,D,W.at(3.75,-.35),G.at(G.long/2,-.35),9,16.9)
    // Dormers over the court, the large one of stone.
    const ridge=face(W.at(3.75),G.at(G.long/2)),t=S.turn+90;for(const u of [3,6.2,9.4])m.dormer(...S.at(u,-1.5),t,10.9,{w:1.05,h:1.2,deep:2.6,ink:DEEP,kind:PLAIN});for(const u of [5,12,19])m.dormer(...N.at(u,-1.9),N.turn+90,11.4,{w:1,h:1,deep:2.4,ink:DEEP,kind:PLAIN})
    {const f=S.part(15,18.3,-.7),o=rows(f,[[10.6,[1.65],{...one,w:.8,h:1.5}]]);wall([f.at(0),f.at(f.long),f.at(f.long,-3.6),f.at(0,-3.6)],8.6,12.7,o,{under:false});m.gable(f,12.65,15.2,{thick:.4,cope:RED,copeWide:.3,openings:[[1.65,13,'round',.4,.8]]});const p=(u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]};k.using({ink:LEAD,kind:SLATE},()=>{k.quad(p(-.25,-.3,12.45),p(1.65,-.3,15),p(1.65,-5.4,15),p(-.25,-3.6,12.45));k.quad(p(1.65,-.3,15),p(3.55,-.3,12.45),p(3.55,-3.6,12.45),p(1.65,-5.4,15))})}
    for(const [u,o] of [[8,.9],[19,-1]])m.chimney(...ridge.at(u,o),ridge.turn,14,18.2,{l:1.1,w:.75,flues:1,hat:false,ink:'#d8c3a4',box:.9})
    // The portal of 1569: columns, coats of arms, the busts of the couple, a small pediment.
    loose(RED,PLAIN,()=>{
      const c=20.55;block(S,c-1.5,c+1.5,.2,.35,.7);arch(S,c,.35,2.17,.75,.18,.12,12);block(S,c-1.05,c+1.05,3.05,3.3,.16);for(const s of [-1,1]){const [x,z]=S.at(c+s*1.22,.24);k.cone(x,z,.34,.3,.3,1.35,12);k.cone(x,z,.3,.27,1.35,1.75,12);k.column(x,z,.2,1.75,2.85,{n:12});k.cone(x,z,.2,.33,2.75,3.2,12)}
      block(S,c-1.6,c+1.6,3.25,3.45,.42);block(S,c-1.45,c+1.45,3.45,4.05,.2);block(S,c-1.62,c+1.62,4.05,4.22,.46);block(S,c-1.45,c+1.45,4.22,5.7,.16);for(const s of [-1.32,1.32]){block(S,c+s-.17,c+s+.17,4.22,5.7,.34);const [x,z]=S.at(c+s,.2);k.cone(x,z,.16,.1,6,6.3,8);k.cone(x,z,.06,.2,6.3,6.45,8);k.cone(x,z,.2,.04,6.45,6.68,8)}block(S,c-.13,c+.13,4.22,5.7,.3);block(S,c-1.62,c+1.62,5.7,6,.4);const p=(u,y)=>{const [x,z]=S.at(u,.28);return [x,y,z]};k.tri(p(c-1,6),p(c+1,6),p(c,6.5),[[0,0],[2,0],[1,.5]])
      for(const s of [-.72,.72]){arch(S,c+s,4.3,5.1,.42,.08,.24,8);const [x,z]=S.at(c+s,.22);k.cone(x,z,.34,.26,4.35,4.75,8);k.cone(x,z,.27,.12,4.75,4.98,8);k.cone(x,z,.15,.15,4.98,5.25,8);k.cone(x,z,.2,.06,5.25,5.36,8);block(S,c+s-.24,c+s+.24,3.5,4,.32)}
      arch(S,17.3,.3,2.3,.72,.42,.14,10);ledge(S,13.2,19,3.85,.22,.16)
    })
    loose('#4d3a2e',PLAIN,()=>{for(let i=-3;i<4;i++)block(S,20.55+i*.2-.012,20.55+i*.2+.012,.4,2.7-Math.abs(i)*.12,-.3,-.34)})
  })

  /* ---- The east wing on its columns ---- */
  const H=[29.1,14.4],I=[39.5,10.1],J=[35.3,19.7]
  const panels=(f,list,y0,y1)=>loose(PALE,PLASTER,()=>{for(const [a,b] of list)block(f,a,b,y0,y1,.03);block(f,0,f.long,y0-.75,y0-.6,.03);block(f,0,f.long,4.42,4.56,.03);block(f,0,f.long,y1+.35,y1+.5,.03)})
  const beamed=f=>loose(RED,PLAIN,()=>{block(f,0,f.long,3.7,3.95,.08);block(f,0,f.long,3.95,4.15,.26,-.1,.12);block(f,0,f.long,4.15,4.28,.34)}),lintel=(f,c,y=7.5)=>loose(DEEP,PLAIN,()=>{block(f,c-1.25,c+1.25,y,y+.2,.45);block(f,c-1.1,c+1.1,5.05,5.2,.2)})
  const framed={n:2,w:.8,h:1.75,gap:.22,kind:'rect',over:false,frame:[RED,.26],bars:[2,3],sill:false}
  k.using(story(['East wing','Ostflügel'],['A timber-framed upper floor rests on columns of red sandstone and joins the two long wings.','Ein Obergeschoss aus Fachwerk ruht auf Säulen aus rotem Sandstein und verbindet die beiden langen Flügel.']),()=>{
    const f=face(C,H),out=face(J,I);wall([C,H,J,I,D],3.7,8.6,[...rows(f,[[5.3,[2.4,6.2,10],framed]]),...rows(out,[[5.4,[2.4,6,9],twin]])],{under:true});for(const c of [2.4,6.2,10])lintel(f,c)
    wall([f.at(3.1,-.9),f.at(8.2,-.9),f.at(8.2,-7),f.at(3.1,-7)],deep,3.75,rows(f.part(3.1,8.2,-.9),[[1.4,[1.3],{...one,h:1.4}]]),{under:false});wall([f.at(-.3,-4.6),f.at(f.long+.6,-4.6),J,I],deep,3.75,rows(out,[[1.7,[3,7.5],one]]),{under:false})
    panels(f,[[.3,.75],[.95,1.3],[3.55,3.95],[4.2,4.6],[7.4,7.8],[8.05,8.5],[11.2,11.6],[11.8,12.2]],5.3,6.9);beamed(f);gutter(f,.6,f.long-1,8.6);foot(out)
    loose(RED,PLAIN,()=>{const [x,z]=f.at(9.9,-.35);k.box(f.frame(9.9,-.35),.95,.95,.2,.75);k.column(x,z,.32,.75,2.9,{n:14});k.cone(x,z,.33,.5,2.9,3.4,14);k.box(f.frame(9.9,-.35),1.05,1.05,3.38,3.72);k.box(f.frame(3,-.4),.6,.8,.2,3.72)})
    slates(C,D,H,J,face(C,D).at(3.4,3.4),[31.3,18],8.6,11.4,{over:.3})
    for(const u of [4.4,8.2])m.dormer(...f.at(u,-1.5),f.turn+90,9.75,{w:.6,h:.35,deep:1,ink:DEEP,kind:PLAIN})
    // The lantern on the ridge.
    const [x,z]=[35.7,8.3],g=frame(x,z,f.turn),p8=r=>arc(x,z,r,22,382,8);k.using({ink:LEAD,kind:SLATE},()=>k.box(g,1.5,1.5,10.4,12.1));k.using({ink:LEAD,kind:SLATE},()=>k.cone(x,z,1.1,.72,12.1,12.35,8));k.using({ink:'#a8413a',kind:WOOD},()=>k.solid(p8(.68),12.3,13.8));loose('#3a3432',PLAIN,()=>{for(let i=0;i<8;i++){const b=(44.5+i*45)*Math.PI/180,c=side(x,z,.66,b*57.2958,.5);block(c,.12,.38,12.7,13.55,.02)}});loose(DEEP,PLAIN,()=>k.cone(x,z,.72,.95,13.7,13.95,8));turned(x,z,[[.98,13.92],[.62,14.25],[.55,14.7],[.3,15.4],[.05,16.4]],8);m.finial(x,16.2,z,1.4)
  })
  k.using(story(['Annex','Anbau'],['A small building in the moat behind the east wing.','Ein kleiner Bau im Graben hinter dem Ostflügel.']),()=>{
    const a=[41.7,5.5],b=[46.1,7.35],c=[44.1,12],d=[39.5,10.1],f=face(c,b);wall([a,d,c,b],deep,8,[...rows(f,[[5,[1.5,3.6],one],[1.8,[2.5],one]]),...rows(face(d,c),[[5,[2.4],twin]])],{under:false});foot(f);slates(a,d,b,c,[40.7,7.7],f.at(f.long/2,-.3),8,10.6)
    const e=[[-2.6,8],[2.6,8]];for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;e.push([2.6-1.3*Math.sin(t),8+.2+1.5*(1-Math.cos(t))])}for(let i=0;i<=8;i++){const t=i/8*Math.PI;e.push([1.15*Math.cos(t),9.9+1.15*Math.sin(t)])}for(let i=5;i>=0;i--){const t=i/5*Math.PI/2;e.push([-2.6+1.3*Math.sin(t),8.2+1.5*(1-Math.cos(t))])}
    k.plate(f.frame(f.long/2,-.18),e,[],.4);loose(RED,PLAIN,()=>{const p=([u,y])=>{const [x,z]=f.at(u+f.long/2,-.18);return [x,y,z]};for(let i=2;i<e.length-1;i++)k.beam(p(e[i]),p(e[i+1]),.55,.16)})
  })

  /* ---- The south wing: gate, bridge and bay ---- */
  k.using(story(['South wing','Südflügel'],['The way in: a sandstone gate with the arms of the counts of Ingelheim. The family, heirs of the Echters, still lives here.','Der Zugang: ein Sandsteintor mit den Wappen der Grafen von Ingelheim. Die Familie, Erben der Echter, wohnt bis heute hier.']),()=>{
    const a=[7.9,6.9],b=[5.9,11.8],c=[31.4,21.05],S=face(b,c),W=face(a,b),N=face(H,a),L=N.long
    const outer=rows(S,[[5.35,[3.1],{...twin,w:.72,h:1.65}],[5.3,[9.95,18.1,20.8],{...twin,w:.55,h:1.55}],[5.5,[13.4],slit],[5.3,[15,25.5],{...one,w:.55,h:1.5}],[1.75,[8.7,20.9],{...twin,w:.55,h:1.4}],[1.6,[18.1],{...one,w:.5,h:1.4}],[1.9,[13.4,24.4],slit]])
    const court=[...rows(N,[[5.3,[4,8.2,12.4],framed],[4.6,[21.2],{...framed,n:1,w:1,h:2.3}],[.75,[8.2],{n:1,w:1.25,h:2.5,back:'door',sill:false,over:false}],[1.6,[3.6,12.6],{...twin,w:.6,h:1.4}]])]
    // The passage behind the gate goes through to the court.
    const p0=1.75,p1=4.45,q0=L-5.6,q1=L-.7;wall([a,b,c,J,H],3.75,8.2,[...outer,...court].filter(o=>o[1]>3.7),{under:true})
    wall([S.at(5),c,J,H,N.at(q0-.6)],deep,3.8,[...outer,...court].filter(o=>o[1]<3.7),{under:false});wall([S.at(0),S.at(.95),face(S.at(.95),N.at(q1+.4)).at(5),a],deep,3.8,[],{under:false})
    {const u=(p0+p1)/2,r=(p1-p0)/2,h=[[p0-3,.15],[p1-3,.15]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([u-3+Math.cos(t)*r,1.95+Math.sin(t)*r])}k.plate(S.frame(3,-.35),[[-2.1,-1],[2.1,-1],[2.1,3.8],[-2.1,3.8]],[h],.7)
      k.using({ink:'#9b8a78',kind:ASHLAR},()=>k.solid([S.at(.9,0),S.at(5.1,0),N.at(q0),N.at(q1)],-1,.18))
      loose(RED,PLAIN,()=>{
        for(const s of [-1,1]){for(let i=0;i<5;i++)block(S,u+s*(r+.42)-.42+(i%2?.06:0),u+s*(r+.42)+.42-(i%2?.06:0),.1+i*.52,.58+i*.52,.2);block(S,u+s*(r+.45)-.42,u+s*(r+.45)+.42,3.35,3.7,.26);block(S,u+s*(r+.45)-.5,u+s*(r+.45)+.5,3.7,3.86,.36)}
        for(let i=0;i<9;i++){const a0=i/9*Math.PI,a1=(i+1)/9*Math.PI-.03,o=i%2?.2:.14,e=i===4?.75:.55,p=(t,q,d)=>{const [x,z]=S.at(u+Math.cos(t)*q,d);return [x,1.95+Math.sin(t)*q,z]};k.quad(p(a0,r,o),p(a0,r+e,o),p(a1,r+e,o),p(a1,r,o));k.quad(p(a0,r,o),p(a1,r,o),p(a1,r,-.05),p(a0,r,-.05))}
        k.plate(S.frame(3,.05),[[p0-3.86,.1],[p1-2.14,.1],[p1-2.14,3.9],[p0-3.86,3.9]],[h],.12);block(S,p0-.95,p1+.95,3.86,4.15,.2);block(S,p0-1.15,p1+1.15,4.15,4.36,.5,-.1,.3)
        const p=(q,y,d=.3)=>{const [x,z]=S.at(q,d);return [x,y,z]};for(const s of [-1,1]){const e=[[2.4,4.4],[2.15,4.6],[1.75,4.72],[1.55,4.95],[1.38,5.2],[1.12,5.28]];for(let i=0;i<e.length-1;i++)k.beam(p(u+s*e[i][0],e[i][1]),p(u+s*e[i+1][0],e[i+1][1]),.62,.17);block(S,u+(s>0?.6:-1.5),u+(s>0?1.5:-.6),4.36,4.6,.12)}k.polygon([[-2.1,4.3],[2.1,4.3],[1.75,4.55],[1.3,4.62],[.8,4.95],[.5,5.05],[-.5,5.05],[-.8,4.95],[-1.3,4.62],[-1.75,4.55]].map(([q,y])=>p(u+q,y,.1)));block(S,u-.2,u+.2,3.3,4,.32)
      })
      const d=(list,ink,o)=>k.using({ink,kind:PLAIN,loose:true},()=>k.polygon(list.map(([q,y])=>{const [x,z]=S.at(u+q,o);return [x,4.72+y*.9,z]})));d([[-.62,-.3],[0,-.45],[.62,-.3],[.7,.3],[.4,.55],[-.4,.55],[-.7,.3]],RED,.18);d([[-.5,-.25],[-.05,-.32],[-.05,.3],[-.5,.3]],'#3d5a8c',.2);d([[.05,-.32],[.5,-.25],[.5,.3],[.05,.3]],'#caa748',.2);d([[-.35,.5],[.35,.5],[.45,.8],[0,.95],[-.45,.8]],'#b98a5a',.2)
      // The gate leaves and the shutters in blue and white.
      const clip=(r,lo,hi)=>{for(const [v,s] of [[lo,1],[hi,-1]]){const out=[];r.forEach((p,i)=>{const q=r[(i+1)%r.length],a=(p[1]-v)*s,b=(q[1]-v)*s;if(a>=0)out.push(p);if(a>=0!==b>=0){const t=a/(a-b);out.push([p[0]+(q[0]-p[0])*t,v])}});r=out;if(!r.length)break}return r}
      const stripes=(f,u0,u1,y0,y1,o,down)=>{const w=u1-u0,h=y1-y0,e=.42,p=(q,y)=>{const [x,z]=f.at(u0+q,o);return [x,y0+y,z]};loose('#f1f0ea',PLAIN,()=>k.quad(p(0,0),p(w,0),p(w,h),p(0,h)));loose('#2f5a94',PLAIN,()=>{for(let s=-w;s<h;s+=2*e){const line=[];for(const [c,t] of [[0,s],[w,s+w],[w,s+w+e],[0,s+e]])line.push([down?w-c:c,t]);const cut=clip(line,0,h);if(cut.length>2)k.polygon((down?[...cut].reverse():cut).map(([q,y])=>{const [x,z]=f.at(u0+q,o+.01);return [x,y0+y,z]}))}})}
      loose('#2f5a94',PLAIN,()=>{block(S,1.18,2.1,5.3,7,.09);block(S,4.1,5.02,5.3,7,.09)});stripes(S,1.18,2.1,5.3,7,.1,true);stripes(S,4.1,5.02,5.3,7,.1,false)
      const leaf=face(S.at(u+.1,-.5),S.at(p1-.05,-.35));loose('#3a2f28',PLAIN,()=>block(leaf,0,leaf.long,.2,2.6,0,-.1));stripes(leaf,.08,leaf.long-.05,.35,2.55,.02,true)}
    foot(S,6,S.long,.75);gutter(S,0,S.long-.5,8.2);pipe(S,6.3,.3,8);pipe(S,S.long-.6,.3,8)
    // Court side: the arch of the passage and the door of 1773 with its coat of arms.
    {const w=q1-q0,L2=q1-q0+1.2,h=[[-w/2,.1],[w/2,.1]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;h.push([Math.cos(t)*w/2,2.45+Math.sin(t)*.95])}k.plate(N.frame((q0+q1)/2,-.3),[[-L2/2,-1],[L2/2,-1],[L2/2,3.8],[-L2/2,3.8]],[h],.6);loose(RED,PLAIN,()=>{const p=(t,o,e)=>{const [x,z]=N.at((q0+q1)/2+Math.cos(t)*(w/2+e),o);return [x,2.45+Math.sin(t)*(.95+e),z]};for(let j=0;j<14;j++){const a=j/14*Math.PI,b=(j+1)/14*Math.PI;k.quad(p(a,.05,0),p(a,.05,.3),p(b,.05,.3),p(b,.05,0))}
      for(const u of [q0-.02,q1+.02]){const [x,z]=N.at(u,-.15);k.box(N.frame(u,-.15),.85,.85,.1,.45);k.column(x,z,.3,.45,1.75,{n:12});k.cone(x,z,.3,.48,1.75,2.2,12);k.box(N.frame(u,-.15),.95,.95,2.18,2.48)}
      const c=8.2;for(const s of [-1,1])block(N,c+s*.88-.2,c+s*.88+.2,.6,3.35,.12);block(N,c-1.2,c+1.2,3.3,3.55,.22);arch(N,c,.75,2.62,.64,.16,.16,10);block(N,c-.55,c+.55,3.4,4.3,.26);k.box(N.frame(c,.55),2.4,1,.1,.38);k.box(N.frame(c,.35),1.8,.7,.38,.6)});loose('#2d2b29',IRON,()=>{for(const s of [-1.9,1.9])block(N,8.2+s-.12,8.2+s+.12,2.2,2.75,.4,.15)})
      for(const c of [4,8.2,12.4])lintel(N,c);panels(N,[[.4,1.1],[1.5,2.2],[5.5,6],[6.25,6.7],[9.7,10.2],[10.45,10.9],[14,14.7],[15.1,15.8],[16.2,16.9],[17.3,18],[18.4,19.1]],5.3,6.9);beamed(N);gutter(N,.5,L,8.6)}
    k.using({ink:LEAD,kind:SLATE},()=>k.polygon([[c[0],8.4,c[1]],[J[0],8.4,J[1]],[31.3,11.35,18]]));slates(a,b,H,c,W.at(W.long/2,-.35),[31.3,18],8.5,11.3);m.steps(W,8.2,12.2,{n:6,ink:RED})
    const ridge=face(W.at(W.long/2),[31.3,18]);for(const u of [11,15.5,22.5])m.chimney(...ridge.at(u,1.1),ridge.turn,9.8,12.3,{l:.95,w:.7,flues:1,hat:false,ink:'#c9b5a0',box:.94});for(const u of [6,19])m.dormer(...S.at(u,-1.4),S.turn+90,9.2,{w:.62,h:.55,deep:1.3,ink:DEEP,kind:PLAIN})
    // The bay over the water, on corbels.
    {const u=2.75,w=2.9,o=1.35,r=[W.at(u-w/2,-.3),W.at(u-w/2,o),W.at(u+w/2,o),W.at(u+w/2,-.3)],f=face(r[1],r[2]),l=face(r[0],r[1]),g=face(r[2],r[3]),glass=(q,list)=>rows(q,[[5,list,{n:1,w:.5,h:1.55,kind:'rect',over:false,sill:false,deep:.12,bars:[2,3],back:'glass'}],[6.72,list,{n:1,w:.5,h:.62,kind:'rect',over:false,sill:false,deep:.12,bars:[2,2],back:'glass'}]])
      k.using({ink:'#a8604f',kind:PLAIN},()=>k.solid(r,3.9,7.6,{openings:[...glass(f,[.42,1.1,1.8,2.48]),...glass(l,[.95]),...glass(g,[.7])]}));loose(RED,PLAIN,()=>{for(const q of [f,l,g]){block(q,0,q.long,4.62,4.85,.12);block(q,0,q.long,3.85,4.05,.16)}for(let i=0;i<5;i++){const c=u-w/2+.25+(w-.5)*i/4;for(let j=0;j<5;j++)block(W,c-.13,c+.13,2.5+j*.28,2.76+j*.28,.35+j*.25)}})
      const e=[W.at(u-w/2-.35,-.1),W.at(u-w/2-.35,o+.35),W.at(u+w/2+.35,o+.35),W.at(u+w/2+.35,-.1)],tip=W.at(u,.15),ringAt=(t,y)=>e.map(([x,z])=>[x+(tip[0]-x)*t,y,z+(tip[1]-z)*t]),lev=[ringAt(0,7.5),ringAt(.3,8.05),ringAt(.6,8.95),ringAt(.82,10),ringAt(.985,11.3)];k.using({ink:LEAD,kind:SLATE},()=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++)k.quad(lev[i][j],lev[i][j+1],lev[i+1][j+1],lev[i+1][j])});loose(DEEP,PLAIN,()=>k.solid([e[0],e[1],e[2],e[3]],7.4,7.55));m.finial(tip[0],11.2,tip[1],.9)}
    k.using({ink:FOOT,kind:RUBBLE},()=>{block(W,0,W.long,-3,1.7,.14);const top=[b[0]+.3,3.4,b[1]-.2],t2=[b[0]+1,3.4,b[1]+.35],lo=[[3.2,-3,11.2],[4,-3,15],[7.6,-3,14.2]];k.tri(lo[0],lo[1],top,[[0,0],[4,0],[2,6]]);k.quad(lo[1],lo[2],t2,top)})
    // The bridge to the round tower over the arch of the court.
    {const f=face([10.2,1.75],a),l=f.long,r=2.35,h=[[-r,-.35],[r,-.35]];for(let i=0;i<=14;i++){const t=i/14*Math.PI;h.push([Math.cos(t)*r,1.45+Math.sin(t)*r])}
      for(const o of [-.3,-2.5]){k.plate(f.frame(l/2,o),[[-l/2-.3,deep],[l/2+.1,deep],[l/2+.1,4.5],[-l/2-.3,4.5]],[h],.6)}k.solid([f.at(-.3,0),f.at(l,0),f.at(l,-2.8),f.at(-.3,-2.8)],4.05,4.5);loose(RED,PLAIN,()=>{arch(f,l/2,-.3,1.45,r,.42,.1,18);const g=face(f.at(l,-2.8),f.at(-.3,-2.8));arch(g,l/2+.15,-.3,1.45,r,.42,.1,18);for(const q of [f,g]){block(q,-.1,q.long,4.4,4.6,.22);for(let u=.3;u<l;u+=.62)block(q,u-.1,u+.1,4.15,4.4,.2);}for(const u of [.45,l-.45])arch(f,u,3.75,3.75,.12,.12,.06,10,0,360)})
      pierced(f.at(.1,.1),f.at(l-.1,.1),4.6,1);pierced(f.at(l-.1,-2.9),f.at(1,-2.9),4.6,1);const [x,z]=f.at(l*.56,-.5);loose('#d7d5cd',PLAIN,()=>k.beam([x,4.5,z],[x,9.4,z],.07))
      const flag=(ink,u0,u1,o)=>k.using({ink,kind:CLOTH,loose:true},()=>{const p=(u,y)=>{const [a,b]=f.at(l*.56+u,-.5+o+Math.sin(u*4+y)*.06);return [a,y,b]};k.quad(p(u0,5.9),p(u1,5.8),p(u1,8.9),p(u0,8.9));k.quad(p(u1,5.8),p(u0,5.9),p(u0,8.9),p(u1,8.9))});flag('#2c2b2b',-.95,-.5,0);flag('#e8b92c',-.5,-.05,0)}
  })
  // The court, the way over the moat and the walls of the pond.
  k.using({ink:'#a59c8e',kind:PAVING},()=>k.solid([[14.6,-8.3],[38,1.4],[32.5,14],[29.1,14.4],[7.9,6.9],[10,1.9]],-3,.18))
  {const f=face([5.9,11.8],[31.4,21.05]),u=3.1;k.using({ink:'#a59c8e',kind:PAVING},()=>k.solid([f.at(u-1.9),f.at(u+1.9),f.at(u+3.4,10.5),f.at(u-1.9,10.5)],-3,.16));k.using({ink:FOOT,kind:RUBBLE},()=>{for(const [a,b] of [[[u-2.2,3],[u-2.2,10.8]],[[u+2.2,1.6],[u+3.2,5]],[[u+3.2,5],[u+4.4,10.8]]]){const g=face(f.at(...a),f.at(...b));k.solid([g.at(0,.22),g.at(g.long,.22),g.at(g.long,-.22),g.at(0,-.22)],-3,1.15);loose(FOOT,ASHLAR,()=>k.solid([g.at(-.05,.3),g.at(g.long+.05,.3),g.at(g.long+.05,-.3),g.at(-.05,-.3)],1.13,1.28))}});loose('#6b5a48',WOOD,()=>{for(const y of [.55,.95])k.beam([...f.at(u+1.75,.2)].toSpliced(1,0,y),[...f.at(u+2.1,1.7)].toSpliced(1,0,y),.1)})}
  loose('#a08a7c',RUBBLE,()=>{POND.forEach((a,i)=>{const f=face(a,POND[(i+1)%POND.length]),n=Math.ceil(f.long/4);for(let j=0;j<n;j++){const g=f.part(j*f.long/n,(j+1)*f.long/n),o=within(POND,...g.at(g.long/2,1))?-1:1,y=Math.min(3.6,Math.max(.1,ground(...g.at(g.long/2,o*3)))) +.1;if(within(GATE,...g.at(g.long/2)))continue;k.solid([g.at(0,.3),g.at(g.long+.02,.3),g.at(g.long+.02,-.3),g.at(0,-.3)],-2.5,y)}})})
  k.using(story(['Corner tower','Eckturm'],['Round tower at the moat in the south-east.','Runder Turm am Graben im Südosten.']),()=>{
    const [x,z,r]=[33.9,21.9,2.58];round(x,z,r,deep,8.4,[[200,[[5.6,{...one,h:1.4}],[1.8,{n:1,w:.42,h:.42,kind:'rect',over:false,frame:[RED,.18],sill:false}]]],[130,[[5.6,{...one,h:1.4}]]],[70,[[5.6,{...one,h:1.4}]]]],32);k.using({ink:FOOT,kind:ASHLAR},()=>k.cone(x,z,r+.12,r+.08,deep,.75,32));turned(x,z,[[r,8.2],[r+.25,8.45]],32,DEEP,PLAIN)
    turned(x,z,[[r+.36,8.42],[r+.05,8.7],[2.45,9.2],[2.2,9.8],[1.7,10.45],[1,10.95],[.4,11.3],[.1,11.9]],32);m.finial(x,11.8,z,1.1)
  })
}
export const castle=surveyed({
  id:'mespelbrunn',name:['Mespelbrunn Castle','Schloss Mespelbrunn'],place:['Germany','Deutschland'],spot:[9.307,49.9054],zero:273,survey:75,park:35,mini:{view:[[26,5,0],285,24,100],foot:-2},
  look:{wall:['#d8ccb4',PLASTER],trim:'#a5745f',windows:{wide:1,high:1.5,every:3.3,story:3.6,frame:'#a5745f'},parts:[[22,-8,{skip:true}],[12,-1,{skip:true}],[4,-34,{wall:['#b39a8c',RUBBLE],trim:'#a5705f',windows:{wide:.8,high:1.1,every:3,story:2.9,from:2},name:['Mill','Mühle'],text:['The old mill at the pond, of undressed red sandstone.','Die alte Mühle am Weiher aus rohem rotem Sandstein.']}]]},
  more,level:[[POND,-.45]],clear:(x,z)=>Math.hypot(x-26,z-1)<27,

  stages:[[2025,['Today','Heute'],['The castle in its pond in a side valley of the Spessart.','Das Schloss in seinem Weiher in einem Seitental des Spessarts.']]],
  table:[24,3,46,282],
  home:[[22,7,1],278,14,66],
  sights:[[['Across the pond','Über den Weiher'],[22,7,0],283,4,62],[['Gate','Tor'],[10,4,13],205,7,24],[['Court','Hof'],[30,4,5],250,14,17],[['Arcade','Arkade'],[21,4,-1],178,8,15],[['From above','Von oben'],[24,3,3],240,55,65]],
  about:['Plan and heights come from the official 3D survey of today. The castle is drawn by hand after photographs of the pond side, the gate side and the court, with windows, gables and portals in their real places, to about half a metre. The fronts to the slope in the north and to the moat in the east are partly estimated. The mill and the farm buildings keep their measured walls. The inside is not shown.','Grundriss und Höhen stammen aus der amtlichen 3D-Vermessung von heute. Das Schloss ist von Hand nach Fotografien der Weiherseite, der Torseite und des Hofes gezeichnet, Fenster, Giebel und Portale stehen auf etwa einen halben Meter genau an ihrem Platz. Die Seiten zum Hang im Norden und zum Graben im Osten sind teils geschätzt. Mühle und Wirtschaftsgebäude behalten ihre vermessenen Mauern. Das Innere fehlt.'],
  story:[['On 1 May 1412 the archbishop of Mainz gave his forester Hamann Echter a site by a pond. The son of Hamann, of the same name, fortified the house from 1427 with walls, towers and a moat.','Am 1. Mai 1412 schenkte der Mainzer Erzbischof seinem Forstmeister Hamann Echter einen Platz an einem Weiher. Dessen gleichnamiger Sohn befestigte das Haus ab 1427 mit Mauern, Türmen und Wassergraben.'],
    ['Peter Echter and Gertraud of Adelsheim turned it into the Renaissance house of today, which was ready in 1569. Their son Julius became prince-bishop of Würzburg and founded its university. Hidden in the forest, the castle came through the Thirty Years’ War unharmed.','Peter Echter und Gertraud von Adelsheim machten daraus das Renaissanceschloss von heute, fertig 1569. Ihr Sohn Julius wurde Fürstbischof von Würzburg und gründete dort die Universität. Im Wald verborgen überstand das Schloss den Dreißigjährigen Krieg unbeschadet.']],
  sources:[['Castle Landscape: Mespelbrunn','https://burglandschaft.de/burg-land-schaft/wasserschloss-mespelbrunn/historisches/']]
})
