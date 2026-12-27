import {inValley} from './valley.js'
import town from './towns/ockenfels.js'
import {pave} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {palace} from './electors.js'
import {arc,frame,grow,IRON,LEAVES,middle,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {roofer,turned} from './roofs.js'
import {fieldwork,nordic} from './nordic.js'

// Ockenfels Castle. Drawn by hand on the measured outlines and roofs, after photographs from the lane, the wood in the east, the valley and the air.
// Two wings around a court, a round tower in the north, an oriel tower with a timber gallery, a low block above the terrace, and a small round house on its wall.
const STONE='#a3917a',BUFF='#c6b48f',STUCCO='#c9b896',SLATES='#565c66',RED='#70352f',ROSE='#8f5044',MORTAR='#a89b86',BASALT='#5b5a5c'
// Main wing: u from the tower towards the Rhine, v from the lane to the court. East wing: s along its ridge, t to the wood.
const L=(u,v)=>[-5.8-.55*u+.835*v,-12.5+.835*u+.55*v],W=(s,t)=>[4.5+.77*s+.64*t,-12+.64*s-.77*t],high=([x,z],y)=>[x,y,z]
const MAIN=[L(0,0),L(17.8,0),L(17.8,9.5),L(1.2,9.5),[2.6,-15.4],[-3,-15]],EAST=[W(-2.5,3.9),W(-2,-4.5),W(10.5,-4.5),W(10.5,-3),W(12.5,-3),W(12.5,2.65),W(8,2.65),W(8,3.9)],ANNEX=[W(8,-4.3),W(8,-5.85),W(10.5,-5.85),W(10.5,-2.8)]
const SOUTH=[[-16.7,3.4],[-15.6,5.3],[-12.5,8.7],[-12.8,9.2],[-.6,18.3],[.4,18.1],[4.5,12.2],[-4.3,5.4],[-14.9,1.4]],TOWER=[-4,-13.6],ORIEL=[4.8,-14.9],BAY=[14.4,-3.7],TURRET=W(8.1,3.6),GAZEBO=[-21.3,7.7]
const COURT=[[1.6,-6.2],[11.5,-2.6],[10.6,1],[10,5],[8.8,8],[5.6,10.6],[-4.6,4.6]],EDGE=[[-20.4,10.2],[-18.5,13],[-15.6,16],[-12,19],[-8.5,21.9],[-4,24.4],[0,25.8],[5,25.8],[9,24.2],[13,19.6],[16.3,13],[18.8,6],[20.3,0],[20.6,-3]]
const story=(name,text)=>({item:{name,text}}),rnd=(i,j)=>{const v=Math.sin(i*12.9+j*78.2)*4375.5;return v-Math.floor(v)}

function draw(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:STUCCO,roof:SLATES,metal:'#3b3d42'}),{block,loose}=m,r=roofer(k,m,{ink:SLATES,edge:RED}),{stones,cobbles}=fieldwork(k,m,nordic(k,m),{inks:['#7a7166','#8b7f6e','#68625b','#958672','#a08e74','#746a5c','#a99a82','#91826c']}),seen=[],t=palace(k,m,{trim:STUCCO,pale:'#f1efe8',iron:'#33383a',slate:SLATES}),{P}=t
  const wall=(ring,y0,y1,openings=[],ink=STONE,kind=RUBBLE)=>k.using({ink,kind},()=>k.solid(turned(ring),y0,y1,{openings})),slope=(...list)=>k.using({ink:SLATES,kind:SLATE},()=>list.forEach(q=>r.up(q)))
  const win=(f,u,y,w=.9,h=1.3,o)=>{seen.push([f,u,y,w,h]);return t.win(f,u,y,w,h,{kind:'rect',key:false,bars:[2,3],cross:0,e:.07,o:.02,sill:.08,...o})},basalt=(f,y0,y1,on,lean)=>stones(f,y0,y1,{many:11,big:.8,on,lean,clear:seen.filter(q=>q[0]===f).map(q=>q.slice(1))}),dark=o=>({trim:BASALT,ink:BASALT,e:.2,o:.05,...o})
  const board=(...points)=>loose(RED,PLAIN,()=>{for(let i=1;i<points.length;i++)k.beam(points[i-1],points[i],.14,.24)}),ridge=(...points)=>loose(SLATES,PLAIN,()=>{for(let i=1;i<points.length;i++)k.beam(points[i-1],points[i],.2,.14)})
  const rail=(points,h=1)=>loose('#4a5054',IRON,()=>{for(let i=1;i<points.length;i++){const [a,b]=[points[i-1],points[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.3)),q=(j,y)=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n+y,a[2]+(b[2]-a[2])*j/n];for(const y of [.12,h])k.beam(q(0,y),q(n,y),.05);for(let j=0;j<=n;j++)k.beam(q(j,0),q(j,h),j%5?.022:.05)}})
  /** A small house for a window on a roof: its front at a place and turn, a gabled or lean hood, red boards. */
  const dormer=([x,z],turn,y,w=.95,h=1.25,deep=2.2)=>{
    const g=frame(x,z,turn),a=turn/57.2958,n=[Math.sin(a),-Math.cos(a)],e=[-n[1],n[0]],q=(u,v,o)=>[x+e[0]*u-n[0]*o,v,z+e[1]*u-n[1]*o],b=w/2+.2
    loose(SLATES,SLATE,()=>k.solid(turned([[-b,0],[b,0],[b,deep],[-b,deep]].map(([u,o])=>{const c=q(u,0,o);return [c[0],c[2]]})),y-.5,y+h+.1))
    loose(SLATES,SLATE,()=>{for(const s of [-1,1])r.up([q(s*(b+.25),y+h-.02,-.35),q(0,y+h+.62,-.35),q(0,y+h+.62,deep+.7),q(s*(b+.25),y+h-.02,deep)]);k.polygon([q(-b,y+h+.05,-.01),q(b,y+h+.05,-.01),q(0,y+h+.55,-.01)]);k.polygon([q(b,y+h+.05,-.01),q(-b,y+h+.05,-.01),q(0,y+h+.55,-.01)])})
    board(q(-b-.25,y+h-.02,-.38),q(0,y+h+.62,-.38),q(b+.25,y+h-.02,-.38))
    const f0=face([q(-b,0,-.02)[0],q(-b,0,-.02)[2]],[q(b,0,-.02)[0],q(b,0,-.02)[2]]),f=f0.n[0]*n[0]+f0.n[1]*n[1]>0?f0:face(f0.at(f0.long),f0.at(0))
    m.dress(f,[[y+.1,[b],{n:1,w:w-.12,h:h-.18,kind:'rect',over:false,sill:false,deep:0,frame:[RED,.09],bars:[2,2,RED]}]]);return g
  }
  /** A red triangle of a vent on the slates. */
  const vent=(q,n,s=.55)=>{const e=[-n[1],n[0]],c=(u,v,o)=>[q[0]+e[0]*u+n[0]*o,q[1]+v,q[2]+e[1]*u+n[1]*o];loose(RED,PLAIN,()=>k.polygon([c(-s,0,.35),c(s,0,.35),c(0,s,.35)].reverse()));loose(RED,PLAIN,()=>k.polygon([c(-s,0,.35),c(s,0,.35),c(0,s,.35)]));loose(SLATES,SLATE,()=>{r.up([c(-s-.12,-.02,.42),c(0,s+.1,.42),c(0,s+.1,-.5)]);r.up([c(s+.12,-.02,.42),c(0,s+.1,.42),c(0,s+.1,-.5)])})}
  const chimney=(x,z,turn,a,b,y0,y1,ink=SLATES,kind=SLATE)=>{loose(ink,kind,()=>k.solid(rect(frame(x,z,turn),a,b),y0,y1));loose('#8c8983',PLAIN,()=>{k.solid(rect(frame(x,z,turn),a+.16,b+.16),y1,y1+.14);k.solid(rect(frame(x,z,turn),a*.8,b*.7),y1+.14,y1+.5);k.solid(rect(frame(x,z,turn),a+.05,b+.05),y1+.5,y1+.62)})}
  const ivy=(n,seed,place)=>{for(let i=0;i<n;i++){const [x,y,z]=place(rnd(i,seed),rnd(i,seed+1)),q=.45+rnd(i,seed+2)*.45;k.using({ink:['#4d6b33','#587a3a','#456030'][i%3],kind:LEAVES,loose:true},()=>{k.cone(x,z,q*.5,q,y-.45,y,6);k.cone(x,z,q,q*.3,y,y+.6,6)})}}

  // The lane and the yard before the gate, the car park, the terrace and the court.
  for(const q of [[[-7,-26],[-9,-15],[-17.5,-3],[-18.5,4],[-25,3],[-33,-3],[-33,-9],[-22,-20],[-12,-31]],[[-12,-31],[-7,-26],[8,-38],[12,-44],[2,-44]],[[-50,-52],[-42,-61],[-22,-63],[-20,-54],[-30,-34],[-37,-32]],[...EDGE,[16,-3],[11,1],[9,8],[4.6,12.6],[.6,18.6],[-13,10],[-17,6]],COURT])pave(data,q)

  k.using(story(['Main wing','Hauptflügel'],['Franz Velden bought the ruin in 1924 and had a country house built on its walls. The high wall to the lane still has few windows, like a castle.','Franz Velden kaufte 1924 die Ruine und ließ auf ihren Mauern ein Landhaus bauen. Die hohe Mauer zum Weg hat noch immer wenige Fenster, wie eine Burg.']),()=>{
    const F=facesOf(turned(MAIN)),w=F.find(f=>f.n[0]<-.8),s=F.find(f=>f.long<11&&f.n[1]>.75),e=F.find(f=>f.n[0]>.75&&f.long>14),open=[]
    for(const u of [6.4,12.1])for(const [y,h] of [[19.9,1.35],[16.5,1.65]])open.push(win(w,w.long-(17.8-u)<0?1:u-2.2,y,1.1,h))
    for(const u of [2.2,4.9])open.push(win(s,u,17,.95,1.2));open.push(win(s,7.6,17,.95,1.2))
    for(const u of [1.4,3.8,6.4])open.push(win(e,u,16.7,.95,1.35),win(e,u,13.9,.95,1.45));for(const u of [9.2,10.5,11.8,13.1])open.push(win(e,u,13.7,.95,1.6,{bars:[2,4]}))
    basalt(w,7.6,22.1,(u,y)=>y>ground(...w.at(u))+.3&&(y<18||u<15.7));basalt(s,16.9,18.9);basalt(e,13,18,u=>u<8.3);wall(MAIN,7,18.3,open.filter(o=>o[1]+o[4]<18.35),MORTAR,PLASTER)
    const HIGH=[L(0,0),L(16.2,0),L(16.2,4),L(-1,4.6),[-3,-15]];wall(HIGH,18.3,22.35,facesOf(turned(HIGH)).filter(f=>f.n[0]<-.8&&f.long>14).flatMap(f=>[4.2,9.9].map(u=>win(f,u,19.9,1.1,1.35))),MORTAR,PLASTER)
    // Deck over the lane with its railing, and the balcony at its end.
    loose('#8f9296',PLAIN,()=>k.solid(turned(grow(turned(HIGH),.22)),22.3,22.5));loose(RED,PLAIN,()=>{const f=face(L(0,0),L(16.2,0));k.beam(high(L(0,-.12),22.2),high(L(16.3,-.12),22.2),.22,.18)});rail([L(1.2,.05),L(16.1,.05),L(16.1,1.9)].map(q=>high(q,22.5)),1.05);rail([L(5.6,.2),L(5.6,1.6)].map(q=>high(q,22.5)),1.05);rail([L(5.2,4.6),L(1.1,4.75)].map(q=>high(q,22.6)),1.05)
    for(const [u,v] of [[.9,1.2],[3.2,3.1]])loose('#a7b0b4',PLAIN,()=>k.solid(rect(frame(...L(u,v),33),1.2,1.6),22.5,22.85));for(const [u,v] of [[4.2,1.4],[2.2,2.2]]){loose('#ece9e0',PLAIN,()=>k.solid(rect(frame(...L(u,v),33),1.5,.7),22.5,22.95))}
    // Hipped roof above the living rooms: long slopes to the court and the terrace, a steep one to the deck.
    const A=high(L(7.6,4.2),25.6),B=high(L(13.4,4.2),25.6),NE=high(L(6.6,10),19.3),SE=high(L(18.3,10),19.3),sw=high(L(18.3,-.45),19.3),dn=high(L(6,1.5),22.5),ds=high(L(14.6,1.5),22.5),dw=high(L(16.4,2.6),21.6)
    slope([A,B,SE,NE],[B,sw,SE],[A,dn,ds,B],[B,ds,dw,sw],[A,high(L(5.4,4.6),22.6),dn],[A,high(L(5.4,4.6),23.4),NE]);loose(SLATES,SLATE,()=>{k.polygon([A,NE,high(L(6.6,4.8),22)]);k.polygon([NE,A,high(L(6.6,4.8),22)])})
    ridge(A,B);ridge(B,SE);ridge(B,sw);board(NE,SE,sw)
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(turned([L(6.6,3.5),L(17.7,3.5),L(17.7,9.45),L(6.6,9.45)]),18.2,19.35))
    slope([high(L(-2,4.8),23.6),high(L(6.7,4.8),23.6),high(L(6.7,10.6),17.1),high(L(-1,10.6),17.1)]);board(high(L(6.7,10.6),17.1),high(L(.8,10.6),17.1))
    // Balcony in the corner to the Rhine, with a slated hood over its door.
    loose('#8f9296',PLAIN,()=>k.solid(turned([L(16.2,-.1),L(18.4,-.1),L(18.4,3),L(16.2,3)]),18.9,19.15));rail([L(16.4,-.05),L(18.35,-.05),L(18.35,2.9)].map(q=>high(q,19.15)));loose('#2f3338',15,()=>k.solid(turned([L(16.18,.5),L(16.3,.5),L(16.3,3.2),L(16.18,3.2)]),19.2,21.4));slope([high(L(17.9,.1),21.5),high(L(17.9,3.4),21.5),high(L(15.2,3.4),22.9),high(L(15.2,.1),22.9)]);board(high(L(17.92,.1),21.42),high(L(17.92,3.4),21.42));loose(SLATES,SLATE,()=>{for(const v of [.1,3.4]){const q=[high(L(17.9,v),21.5),high(L(15.2,v),22.9),high(L(15.2,v),21.4)];k.polygon(q);k.polygon([...q].reverse())}})
    const out=[.835,.55],turn=Math.atan2(out[0],-out[1])*57.2958,on=(u,y,top=[4.2,25.6],drop=1.086)=>L(u,top[0]+(top[1]-y)/drop+.35)
    for(const u of [10.6,12.2,13.8])dormer(on(u,20.9),turn,20.9,1,1.15,2);for(const u of [.9,3.1,5.3])dormer(on(u,19.9,[4.8,23.6],1.12),turn,19.9,.8,1.05,1.8);for(const u of [2.6,5.5])dormer(on(u,17.6,[4.8,23.6],1.12),turn,17.6,1,1.5,2.6)
    for(const u of [9.6,12.6]){const [x,z]=L(u,5.6);vent([x,24.05,z],out)}{const [x,z]=L(15.3,4.4);vent([x,22.7,z],[-.55,.835])}
    chimney(...L(11.3,3.7),33,1.3,.8,24,26.5)
    // Windows in the lower storeys to the court are framed by ivy.
    ivy(26,3,(a,b)=>{const [x,z]=L(8.2+a*1.6,9.7);return [x,13.4+b*4.3,z]});ivy(60,9,(a,b)=>{const u=3+a*13,[x,z]=L(u,-.25);return [x,ground(x,z)+.4+b*b*4.2,z]})
  })

  k.using(story(['Round tower','Rundturm'],['Pictures from before 1945 show a square top storey here. The tall slate roof came later. The red rooms under the roof open to the terrace on the wing.','Bilder aus der Zeit vor 1945 zeigen hier ein eckiges Obergeschoss. Das hohe Schieferdach kam später. Die roten Räume unter dem Dach öffnen sich zur Dachterrasse.']),()=>{
    const [x,z]=TOWER,n=20,ring=turned(arc(x,z,2.72,0,360,n)),F=facesOf(ring),open=[],near=b=>F.reduce((a,f)=>{const s=q=>q.n[0]*Math.sin(b/57.3)-q.n[1]*Math.cos(b/57.3);return s(f)>s(a)?f:a})
    for(const y of [12.8,16.6,20.2])open.push(win(near(292),.43,y,.62,1.4));for(const b of [262,298,335,10])open.push(win(near(b),.43,23.6,.62,1.35))
    cobbles(x,z,2.74,14.8,22.4,{many:10,big:.8,ends:[12.8,16.6,20.2].map(y=>[292,y,.62,1.4])});cobbles(x,z,2.74,22.4,24.9,{many:8,big:.7,ends:[262,298,335,10].map(b=>[b,23.6,1.6,1.4])});for(let i=0;i<7;i++)cobbles(x,z,2.86+i*.155,14.1-i*.75,14.8-i*.75,{many:9,big:.7,ends:[[292,12.8,.62,1.4]]});k.using({ink:MORTAR,kind:PLASTER},()=>{k.solid(ring,8,25.2,{openings:open});k.cone(x,z,3.9,2.74,9,14.6,n)})
    for(const b of [262,298,335,10]){const f=near(b);loose('#b8302c',PLAIN,()=>{for(const s of [-1,1])block(f,.43+s*.6-.24,.43+s*.6+.24,23.6,24.95,.07)});loose('#efece4',PLAIN,()=>{for(const s of [-1,1]){const a=.43+s*.6;k.polygon([P(f,a-.24,23.6,.08),P(f,a+.24,23.6,.08),P(f,a,24.27,.08)]);k.polygon([P(f,a+.24,24.95,.08),P(f,a-.24,24.95,.08),P(f,a,24.27,.08)])}})}
    {const f=near(292);loose('#b8302c',PLAIN,()=>block(f,.98,1.38,20.2,21.6,.07))}
    // Towards the deck the top storey is of red timber and glass.
    const T=facesOf(turned([...arc(x,z,2.86,80,215,8)]));for(const f of T){if(f.n[0]*.6+f.n[1]*.8<-.1)continue;loose('#39424a',15,()=>block(f,.05,f.long-.05,22.6,25,.04));loose(RED,WOOD,()=>{for(const u of [0,f.long/2,f.long])k.beam(P(f,u,22.5,.08),P(f,u,25.2,.08),.13);for(const y of [22.7,23.4,24.95])k.beam(P(f,0,y,.08),P(f,f.long,y,.08),.12)})}
    k.using({ink:SLATES,kind:SLATE},()=>{const E=[-.79,-.61],at=(a,q,y)=>{const c=Math.sin(a)*q[0],d=-Math.cos(a)*q[0],l=(Math.sin(a)*E[0]-Math.cos(a)*E[1])>0?q[1]:-q[1];return [x+c+E[0]*l*Math.min(1,Math.abs(Math.sin(a)*E[0]-Math.cos(a)*E[1])*3),y,z+d+E[1]*l*Math.min(1,Math.abs(Math.sin(a)*E[0]-Math.cos(a)*E[1])*3)]},R=[[3.75,0,25],[2.75,.05,26.5],[1.2,.45,29.6],[.16,.72,31.2]],N=24;for(let i=0;i<3;i++)for(let j=0;j<N;j++){const a=j*Math.PI*2/N,b=(j+1)*Math.PI*2/N;r.up([at(a,R[i],R[i][2]),at(b,R[i],R[i][2]),at(b,R[i+1],R[i+1][2]),at(a,R[i+1],R[i+1][2])],[x,z])}k.cone(x,z,2.7,3.7,24.75,25,24)})
    loose(RED,PLAIN,()=>k.cone(x,z,2.8,3.62,24.6,24.96,24));rail([[x+.55,31.2,z+.42],[x-.55,31.2,z-.42]],.55);for(const s of [-1,1])r.tip(x+s*.6,31.2,z+s*.46,1.3)
    chimney(-1.1,-14.1,38,.75,.75,18,27.6,STUCCO,PLASTER);loose(ROSE,PLAIN,()=>k.solid(rect(frame(-1.1,-14.1,38),.95,.95),27.2,28));loose(STUCCO,PLAIN,()=>k.solid(rect(frame(-1.1,-14.1,38),.75,.75),28,28.7));loose(BASALT,PLAIN,()=>k.cone(-1.1,-14.1,.5,.2,28.7,29.2,8))
  })

  k.using(story(['East wing with chapel bay','Ostflügel mit Kapellenerker'],['The gable carries a little bell turret, and below it stands a round bay with narrow windows, like the choir of a chapel. Nuns of Cologne ran a home here from 1936.','Der Giebel trägt ein Glockentürmchen, und darunter steht ein runder Erker mit schmalen Fenstern wie der Chor einer Kapelle. Kölner Cellitinnen führten hier ab 1936 ein Heim.']),()=>{
    const N1=turned([W(-2.5,3.9),W(-2.5,1),W(8,1),W(8,3.9)]),N2=turned([W(8,2.65),W(8,1),W(12.5,1),W(12.5,2.65)]),F=facesOf(turned(EAST)),nn=[N1,N2].flatMap(q=>facesOf(q)).filter(f=>f.n[0]*.64-f.n[1]*.77>.9),c=F.find(f=>f.n[1]>.6&&f.long>10),far=nn.reduce((a,f)=>f.long>a.long?f:a),step=nn.reduce((a,f)=>f.long<a.long?f:a),open=[],top=[]
    for(const [u,y,h] of [[2.1,16.4,1.3],[3.2,12.9,1.7],[4.8,13,1.7]])top.push(win(step,Math.min(u,step.long-.7),y,.95,h))
    for(const u of [1.4,3.2,5])if(u<far.long-5)open.push(win(far,u,16.5,.9,1.3),win(far,u,12.7,1,1.7));open.push(win(far,far.long-1.4,17.1,.75,1.1),win(far,far.long-3.4,17.1,.75,1.1))
    const north=open.splice(0);for(const u of [1.6,3.4,5.2,7])open.push(win(c,u,13.7,.95,1.6));basalt(far,7,18.4);basalt(step,6,19.4);basalt(c,13,16.7);wall(EAST.map(q=>{const s=(q[0]-4.5)*.77+(q[1]+12)*.64,t=(q[0]-4.5)*.64-(q[1]+12)*.77;return W(s,Math.min(t,1.5))}),5.5,17,open,MORTAR,PLASTER);wall(N1,5.5,18.7,north,MORTAR,PLASTER);wall(N2,5.5,19.6,top,MORTAR,PLASTER)
    const gy=t=>23-Math.abs(t)*1.18;k.using({ink:MORTAR,kind:PLASTER},()=>{const a=W(12.5,2.65),b=W(12.5,-3),f=face(a,b),G=f.n[0]>0?f:face(b,a),mid=G.long/2,pt=u=>{const q=G.at(u),tt=(q[0]-4.5)*.64+(q[1]+12)*-.77;return gy(tt)};k.plate(G.frame(mid,-.25),[[-mid,16.9],[mid,16.9],[mid,pt(G.long)],[(G===f?2.65:3)-mid,23],[-mid,pt(0)]],[],.5);basalt(G,9,22.6,(u,y)=>y<pt(u)-.4&&(Math.hypot(G.at(u)[0]-BAY[0],G.at(u)[1]-BAY[1])>2.2||y>19.2))})
    // Roof: both slopes, lower over the annex and to the court.
    const K=high(W(-7.4,-1.8),23.1),K1=high(W(0,0),23),K2=high(W(12.95,0),23);slope([K1,K2,high(W(12.95,-3.45),18.9),high(W(10.9,-3.45),18.9),high(W(10.9,-5.05),17),high(W(-5.5,-5.05),17)],[K1,high(W(8.1,0),23),high(W(8.1,4.35),18.5),high(W(-3.2,4.35),18.5)],[high(W(8.1,0),23),K2,high(W(12.95,3.1),19.3),high(W(8.1,3.1),19.3)],[K1,K,[-1.4,19,-15.4],high(W(-3.2,4.35),18.5)])
    ridge(K,K1,K2);board(high(W(12.98,-3.45),18.85),high(W(12.98,0),22.95),high(W(12.98,3.1),19.25));board(high(W(8.1,4.35),18.45),high(W(-3.2,4.35),18.45),[-1.4,18.95,-15.4]);board(high(W(12.95,3.1),19.25),high(W(8.1,3.1),19.25));board(high(W(12.95,-3.45),18.85),high(W(10.9,-3.45),18.85),high(W(10.9,-5.05),16.95));board(high(W(8,-5.05),16.95),high(W(-1,-5.05),16.95))
    k.using({ink:MORTAR,kind:PLASTER},()=>{k.solid(turned([W(10.5,-2.98),W(12.4,-2.98),W(12.4,-1),W(10.5,-1)]),17,19.2)})
    // Annex of pale plaster, set with single stones.
    const Q=facesOf(turned(ANNEX)),q=Q.find(f=>f.n[0]*-.64+f.n[1]*.77>.9),aw=[win(q,1.25,14.3,.7,1)];wall(ANNEX,8.5,16.3,aw,STUCCO,PLASTER);for(const f of Q)loose('#8d7c66',PLAIN,()=>{for(let i=0;i<Math.round(f.long*4);i++){const u=.2+rnd(i,21)*(f.long-.5),y=13.3+rnd(i,22)*2.7;if(f===q&&Math.abs(u-1.1)<.75&&y>13.9&&y<15.6)continue;block(f,u,u+.2,y,y+.14,.03)}})
    slope([high(W(7.5,-6.35),15.95),high(W(11,-6.35),15.95),high(W(9.7,-4.2),18.6),high(W(8.8,-4.2),18.6)],[high(W(9.7,-4.2),18.6),high(W(8.8,-4.2),18.6),high(W(9,-1.7),21),high(W(9.5,-1.7),21)],[high(W(11,-6.35),15.95),high(W(11,-2.8),16.3),high(W(9.5,-1.7),21),high(W(9.7,-4.2),18.6)],[high(W(7.5,-6.35),15.95),high(W(7.5,-4),17),high(W(9,-1.7),21),high(W(8.8,-4.2),18.6)]);board(high(W(7.5,-4.4),16),high(W(7.5,-6.35),15.9),high(W(11,-6.35),15.9),high(W(11,-3),16))
    const back=Math.atan2(.64,.77)*57.2958,court=(s,y)=>W(s,-(23-y)/1.2-.35),turnC=Math.atan2(-.64,-.77)*57.2958
    for(const s of [3.6,10.4])dormer(court(s,20.7),turnC,20.7,.75,1,1.7);for(const s of [2.9,5.9])dormer(court(s,18),turnC,18,1,1.45,2.6);{const [x,z]=W(9.25,-5.3);vent([x,17.1,z],[-.64,.77])}
    for(const s of [5.2,10.6])dormer(W(s,(23-20.6)/1.1+.3),back,20.6,.75,1,1.6)
    // Bell turret on the gable.
    {const [x,z]=W(12.2,0);loose(SLATES,SLATE,()=>k.solid(rect(frame(x,z,40),.95,.95),21.6,24.1));loose(RED,WOOD,()=>{k.cone(x,z,.62,.62,24.1,25.4,8);for(let i=0;i<5;i++)k.cone(x,z,.74,.7,24.2+i*.26,24.3+i*.26,8)});loose(SLATES,SLATE,()=>{k.cone(x,z,.88,.8,25.4,25.6,8);k.cone(x,z,.78,.72,25.6,26,8);k.cone(x,z,.72,.36,26,26.4,8);k.cone(x,z,.36,.06,26.4,26.7,8)});r.vane(x,26.65,z,1.5)}
    // Round bay with narrow windows below the gable, and a niche over it.
    {const [x,z]=BAY,ring=turned(arc(x,z,1.75,0,360,12)),open=facesOf(ring).filter(f=>f.n[0]*.77+f.n[1]*.64>.3).filter((f,i)=>i%2).map(f=>t.win(f,f.long/2,14.1,.6,2.2,{kind:'round',key:false,e:.09,o:.04,ink:ROSE,bars:[1,4],cross:0,sill:0}));k.using({ink:STUCCO,kind:PLASTER},()=>k.solid(ring,7,17,{openings:open}));r.cap(x,z,1.75,17,19.4,{n:16,turn:0,lip:.4,knob:0});const G=face(W(12.5,-3),W(12.5,2.65)),f=G.n[0]>0?G:face(W(12.5,2.65),W(12.5,-3));loose('#39424a',15,()=>block(f,f.long*.5-.18,f.long*.5+.18,20.2,20.9,.04))}
    // Slender round turret and slated chimney to the wood.
    {const [x,z]=TURRET;k.using({ink:STUCCO,kind:PLASTER},()=>k.solid(turned(arc(x,z,1.25,0,360,14)),5.5,19.4));for(const f of facesOf(turned(arc(x,z,1.25,0,360,14))))if(f.n[1]<.2)loose('#a99a7c',PLAIN,()=>block(f,.08,f.long-.08,18.7,19.3,.12));r.cap(x,z,1.25,19.4,21.3,{n:14,turn:0,lip:.5,knob:0});chimney(...W(6.6,2.6),40,1.3,.75,18.5,23.7)}
    // Pale porch in the corner of the court with a rounded top.
    {const f0=face([1.2,-5.4],[4.2,-5.9]),f=f0.n[1]>0?f0:face([4.2,-5.9],[1.2,-5.4]),c=f.long/2;k.using({ink:STUCCO,kind:PLASTER},()=>k.solid(turned([f.at(0),f.at(f.long),f.at(f.long,-2.4),f.at(0,-2.4)]),12.5,16.3,{openings:[t.win(f,c,13,1.7,2.3,{kind:'round',key:false,e:.2,o:.06,sill:0,back:'door',wood:null})]}));k.using({ink:STUCCO,kind:PLASTER},()=>k.plate(f.frame(c,-.2),Array.from({length:13},(_,i)=>[Math.cos(i/12*Math.PI)*1.05,16.3+Math.sin(i/12*Math.PI)*.95]),[],.4));loose('#b5a582',PLAIN,()=>block(f,-.12,f.long+.12,16.15,16.4,.14))}
  })

  k.using(story(['Oriel tower with timber gallery','Erkerturm mit Holzgalerie'],['An eight-sided tower of plaster stands on round arches towards the wood. On top runs an open gallery of red timber.','Ein achteckiger, verputzter Turm steht zum Wald hin auf Rundbögen. Oben läuft eine offene Galerie aus rotem Holz um ihn.']),()=>{
    const [x,z]=ORIEL,ring=turned(arc(x,z,2.45,22.5,382.5,8)),F=facesOf(ring),open=[],low=[];for(const f of F){if(f.n[0]*.5-f.n[1]*.86<.2)continue;const c=f.long/2;for(const y of [14.2,17.9])open.push(win(f,c,y,1.05,1.75,dark()));low.push(t.win(f,c,10.7,1,1.9,{kind:'round',key:false,e:.05,o:.02,sill:0,back:'dark',wood:null}))}
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,7,13.4,{openings:low}));k.using({ink:STUCCO,kind:PLASTER},()=>k.solid(ring,13.4,20.7,{openings:open}))
    const out=turned(arc(x,z,2.6,22.5,382.5,8));loose('#8f8268',PLAIN,()=>k.solid(out,20.7,20.95));loose('#4b4a4d',PLAIN,()=>k.solid(turned(arc(x,z,1.5,22.5,382.5,8)),20.9,23.4))
    loose(RED,WOOD,()=>{for(const f of facesOf(out)){const L=f.long;for(const u of [0,L/2])k.beam(P(f,u,20.95),P(f,u,u?21.95:23.4),u?.1:.18);for(const y of [21.1,21.95,23.35])k.beam(P(f,0,y),P(f,L,y),.14);for(const a of [0,L/2])k.beam(P(f,a,21.1),P(f,a+L/2,21.95),.08),k.beam(P(f,a,21.95),P(f,a+L/2,21.1),.08);for(const s of [0,1])k.beam(P(f,s?L:0,22.6),P(f,s?L*.7:L*.3,23.35),.1)}});r.cap(x,z,2.6,23.4,26.2,{n:8,turn:22.5,lip:.6,knob:.9})
    ivy(12,31,(a,b)=>{const c=(52+a*30)/57.3;return [x+Math.sin(c)*2.5,9.5+b*4.5,z-Math.cos(c)*2.5]})
  })

  k.using(story(['Block above the terrace','Bau über der Terrasse'],['Pictures from before 1945 show only a high wall with ivy here. The block with the flat roof came later. An arched niche marks its corner to the Rhine.','Bilder aus der Zeit vor 1945 zeigen hier nur eine hohe Mauer mit Efeu. Der Bau mit dem flachen Dach kam später. Eine Bogennische betont seine Ecke zum Rhein.']),()=>{
    const ring=turned(SOUTH),OUT=turned(grow(ring,.1)),F=facesOf(ring),G=facesOf(OUT),sw=F.reduce((a,f)=>f.long>a.long&&f.n[1]>.5&&f.n[0]<0?f:a,{long:0}),w=F.find(f=>f.n[0]<-.6&&f.long>4&&f.n[1]>.3),se=F.find(f=>f.n[0]>.6&&f.n[1]>.3&&f.long>5),ne=F.find(f=>f.n[0]>.4&&f.n[1]<-.5&&f.long>8),up=[],low=[]
    const all=sw.long;for(const u of [.9,2,4,5.1,7,8.1,10,11.1])up.push(win(G[F.indexOf(sw)],u,14.2,.85,1.35));up.push(win(G[F.indexOf(sw)],all-1.9,14.2,1.2,1.35));for(const u of [1.2,3.4,5.7,8,10.3,12.8])low.push(win(sw,u,11.1,.75,1.15));for(const u of [2.3,6.8,9.2])low.push(win(sw,u,8.1,1.3,2.1,{bars:[2,2]}));if(w){for(const u of [1.1,3,3.95])up.push(win(G[F.indexOf(w)],Math.min(u,w.long-.6),14.2,.8,1.3));low.push(win(w,w.long-1,10.6,.7,1.6))}
    if(se){for(const u of [2.2,3.3,5.4,6.5])if(u<se.long-.6)up.push(win(G[F.indexOf(se)],u,14.2,.85,1.4));low.push(win(se,3,9.3,.9,1.4))}if(ne)for(const u of [3,6,9])up.push(win(G[F.indexOf(ne)],u,14.2,.95,1.4))
    wall(SOUTH,5.5,13,low,BUFF);wall(OUT,13,16.95,up,BUFF);stones(sw,8,12.6,{many:2,big:.7,clear:seen.filter(q=>q[0]===sw).map(q=>q.slice(1))})
    loose('#8d7c60',PLAIN,()=>{for(const f of F)if(f.n[1]>-.3){block(f,0,f.long,12.82,13.02,.22,-.1)}});loose('#5f6268',PLAIN,()=>k.lid(turned(grow(ring,-.1)),16.99));loose('#8f887a',PLAIN,()=>{for(const f of F)block(f,-.1,f.long+.1,16.9,17.02,.18,-.25)})
    for(const [x,z] of [[-16.6,3.5],[-12.7,8.9],[-6.7,13.6],[4.3,12.2],[-15.6,5.2]])loose(ROSE,PLAIN,()=>{k.solid(rect(frame(x,z,35),.4,.4),17,17.25);k.cone(x,z,.24,.06,17.25,18,8)})
    // The corner with its niche, column and round head.
    {const [x,z]=[-.35,18.05],g=frame(x,z,35);k.using({ink:STUCCO,kind:PLASTER},()=>{k.solid(rect(g,1.5,.7),16.9,18.4);k.plate(frame(x,z,215),Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*.75,18.4+Math.sin(i/10*Math.PI)*.6]),[],.7)});const f=face(...[[-1.5,17.75],[.35,18.7]]);loose('#7a6f5a',PLAIN,()=>{block(f,.45,1.55,13.6,16.2,.12,-.1);m.arch(f,1,16.2,16.2,.55,.2,.3,8)});loose('#ded3b8',PLAIN,()=>{const [a,b]=f.at(1,.25);k.cone(a,b,.17,.14,13.6,15.9,10);k.solid(rect(frame(a,b,35),.45,.45),15.9,16.2);k.solid(rect(frame(a,b,35),1.2,.5),13.3,13.6)})}
    ivy(90,41,(a,b)=>{const u=3+a*(all-5),[x,z]=sw.at(u,.12);return [x,12.2+b*1.1-(rnd(Math.round(a*999),4)>.8?1.2:0),z]})
    // Flags of the photographs are left out; tables, benches and clipped planes stand on the terrace.
    for(let i=0;i<8;i++){const u=.8+i*1.95,[x,z]=sw.at(u,3.6+i*.12),y=ground(x,z);loose('#5d5044',WOOD,()=>{k.cone(x,z,.16,.12,y-.2,y+1.9,7);for(let j=0;j<5;j++){const a=j*1.257+i;k.beam([x,y+1.7,z],[x+Math.cos(a)*1.1,y+2.5,z+Math.sin(a)*1.1],.1)}});loose(i%2?'#6f8440':'#7c8a42',LEAVES,()=>{for(let j=0;j<5;j++){const a=j*1.257+i,X=x+Math.cos(a)*.95,Z=z+Math.sin(a)*.95;k.cone(X,Z,.35,.85,y+1.9,y+2.5,7);k.cone(X,Z,.85,.25,y+2.5,y+3.2,7)}})}
    for(let i=0;i<6;i++){const [x,z]=sw.at(1.8+i*2.3,6.4),y=ground(x,z);if(!within(turned(EDGE),x,z))continue;loose('#8a7a66',PLAIN,()=>{k.solid(rect(frame(x,z,35),1.7,.7),y+.68,y+.75);k.solid(rect(frame(x,z,35),.12,.5),y,y+.7);for(const o of [-.65,.65]){const q=sw.at(1.8+i*2.3,6.4+o);k.solid(rect(frame(...q,35),1.7,.28),y+.4,y+.46)}})}
  })

  k.using(story(['Court and yard','Hof und Vorhof'],['The court lies five metres above the yard. Steps of basalt lead up beside the block above the terrace.','Der Hof liegt fünf Meter über dem Vorhof. Stufen aus Basalt führen neben dem Bau über der Terrasse hinauf.']),()=>{
    r.rampart([[12.6,-1.9,13.3],[10.9,1,13.3],[10.3,5,13.3],[9.3,7.6,13.3]],ground,{thick:.6,ink:STONE});rail([[12.4,13.3,-1.9],[10.7,13.3,1],[10.1,13.3,5],[9.1,13.3,7.6]],.8)
    const steps=(a,b,y0,y1,w)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(Math.abs(y1-y0)/.19);for(let i=0;i<n;i++){const q=(i+.5)/n,x=a[0]+(b[0]-a[0])*q,z=a[1]+(b[1]-a[1])*q;k.using({ink:'#7d766c',kind:RUBBLE,loose:true},()=>k.solid(rect(frame(x,z,Math.atan2(b[0]-a[0],-(b[1]-a[1]))*57.2958),w,L/n+.05),Math.min(y0,y1)-1.2,y0+(y1-y0)*(i+1)/n))}}
    steps([1.6,19.6],[6,13.4],8.2,11.4,1.9);steps([6,13.4],[7.6,9.2],11.4,13,1.9);loose('#6f675c',RUBBLE,()=>k.solid(turned([[5.2,14.2],[6.9,14.4],[7.2,12.6],[5.4,12.4]]),8,11.42));rail([[2.7,8.6,20],[7.1,11.6,13.9],[8.6,13.1,9.6]],.95)
    for(const [x,z,big] of [[4.8,1.6,1],[1.4,2.2,0],[4.4,5.4,0],[8.2,2.4,0]]){const y=13.05;if(big)t.parasol(x,z,y,1.9,'#efece2');loose('#7a7d80',PLAIN,()=>{k.cone(x,z,.65,.65,y+.7,y+.76,10);k.cone(x,z,.06,.06,y,y+.7,6);for(let i=0;i<4;i++){const a=i*1.5708+.4;k.solid(rect(frame(x+Math.sin(a)*1.05,z+Math.cos(a)*1.05,a*57.3),.42,.42),y,y+.46)}})}
    // Gate of the yard beside the bay, hedge on the wall.
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(turned([[15.9,-3.4],[20.4,-3.2],[20.4,-3.9],[15.9,-4.1]]),7,11.6,{openings:[t.win(face([15.9,-3.4],[20.4,-3.2]).n[1]>0?face([15.9,-3.4],[20.4,-3.2]):face([20.4,-3.2],[15.9,-3.4]),2.3,8.7,2.3,2.3,{kind:'round',key:false,e:.22,o:.05,sill:0,back:'door',wood:'#38342f'})]}))
    for(let i=0;i<13;i++){const x=20.1-i*.38,z=-1.6+i*1.15,y=ground(x-.9,z);loose(['#4d6a34','#567539'][i%2],LEAVES,()=>k.solid(rect(frame(x-.5,z,18),1.1,1.35),y-.6,y+3.1+rnd(i,5)*.3))}
  })

  k.using(story(['Terrace wall and round house','Terrassenmauer und Pavillon'],['The wall around the terrace follows the edge of the hill. The small eight-sided house at its end guards the gate from the lane.','Die Mauer der Terrasse folgt der Kante des Berges. Das kleine achteckige Haus an ihrem Ende bewacht das Tor vom Weg her.']),()=>{
    r.rampart(EDGE.slice(0,10).map(([x,z])=>[x,z,9]),ground,{thick:.6,ink:'#a99a80',sunk:2.5});r.rampart(EDGE.slice(9).map(([x,z])=>[x,z,9.3]),ground,{thick:.6,ink:STONE,sunk:2.5});loose('#b7ad9c',PLASTER,()=>{for(const [i,j] of [[2,3],[3,4]]){const f0=face(EDGE[i],EDGE[j]),f=f0.n[1]>0?f0:face(EDGE[j],EDGE[i]);block(f,0,f.long,5.6,8.9,.3,-.2)}})
    ivy(110,51,(a,b)=>{const q=5.2+a*5.6,i=Math.floor(q),A=EDGE[i],B=EDGE[i+1],e=q-i,x=A[0]+(B[0]-A[0])*e,z=A[1]+(B[1]-A[1])*e,o=1+.03;return [x*o+.2,5.6+b*3.4,z*o+.2]})
    const [x,z]=GAZEBO,ring=turned(arc(x,z,2.3,22.5,382.5,8)),open=facesOf(ring).filter(f=>f.n[0]*-.5+f.n[1]*.6>-.45).map(f=>win(f,f.long/2,8.9,1.15,1.6,{bars:[2,2],e:.1}));k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,3.5,11.2,{openings:open}));r.cap(x,z,2.3,11.2,14.3,{n:8,turn:22.5,lip:.65,knob:0,foot:.16})
    // Red gate to the lane under a slated coping.
    const a=[-19.1,6.2],b=[-16.5,3.8],f0=face(a,b),f=f0.n[0]<0?f0:face(b,a),c=f.long/2;k.using({ink:STONE,kind:RUBBLE},()=>k.solid(turned([f.at(-.2),f.at(f.long+.2),f.at(f.long+.2,-.7),f.at(-.2,-.7)]),7,11,{openings:[t.win(f,c,7.95,2.1,2.4,{kind:'round',key:false,e:.1,o:.03,sill:0,back:'door',wood:'#a02a2a'})]}));slope([high(f.at(-.4,.3),10.9),high(f.at(f.long+.4,.3),10.9),high(f.at(f.long+.4,-.35),11.5),high(f.at(-.4,-.35),11.5)],[high(f.at(-.4,-1),10.9),high(f.at(f.long+.4,-1),10.9),high(f.at(f.long+.4,-.35),11.5),high(f.at(-.4,-.35),11.5)])
    // Rusty figures of saints along the edge of the lane.
    for(const [X,Z] of [[-24.5,6.2],[-27.3,3.3],[-30.4,1.4],[-33.8,-.9]]){const y=ground(X,Z);loose('#6d3f30',PLAIN,()=>{k.solid(rect(frame(X,Z,45),.75,.75),y-.4,y+.9);k.solid(rect(frame(X,Z,45),.95,.95),y+.9,y+1.02)});m.figure(X,y+1.02,Z,1.8,{ink:'#7a4635',turn:45})}
    for(const [X,Z] of [[-20.3,4.2],[-18.2,2.4]])t.tub(X,Z,ground(X,Z),{r:.45,h:.6,pot:'#9a5a42'})
    for(const [X,Z,B,C] of [[-23,0,120,'#5b5148'],[3,3.4,40,'#7a4a44'],[-3,20.5,200,'#4a5a72'],[13,9,300,'#4f6a5a']])p.person(X,Z,B,{coat:C})
  })
}

const near=(x,z)=>[MAIN,EAST,ANNEX,SOUTH,COURT].some(q=>within(turned(q),x,z))||[[...TOWER,4.4],[...ORIEL,3.2],[...BAY,2.4],[...TURRET,1.8],[...GAZEBO,3]].some(([a,b,c])=>Math.hypot(x-a,z-b)<c)
const TERRACE=turned([...EDGE,[16,-3],[-15,2]])
export const castle=inValley(town,{river:-59.2},{
  id:'ockenfels',name:['Ockenfels Castle','Burg Ockenfels'],place:['Ockenfels, Germany','Ockenfels, Deutschland'],spot:[7.27265,50.57428],zero:110,survey:100,office:'rp',park:80,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e2d8c4',PLASTER],trim:'#c9c3b4',roof:[SLATES,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{for(const b of data)if(b.foot.some(q=>near(...middle(q))))b.skip=true;return []}},
  clear:(x,z)=>near(x,z)||within(TERRACE,x,z)||x<-9&&x>-34&&z<4&&z>-26&&Math.hypot(x+21,z+1)>2.5&&Math.hypot(x+38,z+13)>5||x<-20&&x>-50&&z<-33&&z>-62,mini:{view:[[0,12,2],200,24,80],foot:-6},
  soil:{uGrass:'#6c8243',uDry:'#7d8052',uSoil:'#7d6f5b',uRock:'#8d8374',uTree:'#4c6433',uPath:'#a49c90',uWater:'#4f6558'},
  more:draw,
  about:['Outlines and heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Fronts, roofs and terrace are drawn by hand after photographs from the lane, the wood, the valley and the air, to about a third of a metre. The castle is private, so the walls towards the court are partly estimated. The rooms are not shown.','Umrisse und Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Fronten, Dächer und Terrasse sind von Hand nach Fotografien vom Weg, aus dem Wald, aus dem Tal und aus der Luft gezeichnet, auf etwa einen Drittelmeter genau. Die Burg ist in Privatbesitz, die Wände zum Hof sind daher teils geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The country house of the 1920s on the walls of the fallen castle, with the later block above the terrace.','Das Landhaus der 1920er Jahre auf den Mauern der gefallenen Burg, mit dem späteren Bau über der Terrasse.']]],
  home:[[0,14,2],200,20,62],
  sights:[[['From the lane','Vom Weg'],[-7,15,-5],298,3,40],[['Round tower','Rundturm'],[-4,20,-13],285,4,28],[['Oriel tower','Erkerturm'],[6,16,-13],20,0,26],[['Court','Hof'],[4,16,-3],150,24,34],[['Terrace','Terrasse'],[-9,11,12],235,10,36],[['From above','Von oben'],[0,8,2],210,48,90]],
  story:[
    ['The castle above the Rhine is first named in 1341. It was the seat of a family of the same name and is also called Burg zur Leyen. Nobody knows how it looked.','Die Burg über dem Rhein wird 1341 zuerst genannt. Sie war Sitz einer Familie gleichen Namens und heißt auch Burg zur Leyen. Wie sie aussah, weiß niemand.'],
    ['It probably fell in 1475, in the war over the archbishopric of Cologne. Only walls stood on the hill for more than four hundred years.','Wahrscheinlich fiel sie 1475 im Krieg um das Erzbistum Köln. Mehr als vierhundert Jahre lang standen nur noch Mauern auf dem Berg.'],
    ['In 1924 Franz Velden bought the ruin and built a house in the style of a castle on it. From 1936 nuns of Cologne ran a home here, from 1960 to 1974 it was a hotel.','1924 kaufte Franz Velden die Ruine und baute darauf ein Haus im Stil einer Burg. Ab 1936 führten Kölner Cellitinnen hier ein Heim, von 1960 bis 1974 war es ein Hotel.'],
    ['Since 1998 a maker of shoes has had its offices here. After a fire in the attic the castle was restored in 2003. It cannot be visited.','Seit 1998 hat ein Schuhhersteller hier seinen Sitz. Nach einem Brand im Dachstuhl wurde die Burg 2003 wiederhergestellt. Besichtigen kann man sie nicht.']],
  sources:[['Linz am Rhein: Burg Ockenfels','https://www.linz.de/en/tourismus-freizeit/explore-linz/places-of-interest/infosystem/Burg-Ockenfels-Burg-zur-Leyen_Linz-am-Rhein/infosystem.html']]
})
