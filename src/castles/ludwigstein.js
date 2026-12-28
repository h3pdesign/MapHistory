import {face,facesOf,side} from './facade.js'
import {arc,area,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {nearest} from './ruin.js'
import {surveyed} from './survey.js'
import {carpenter,front,spot} from './timber.js'

// Burg Ludwigstein in metres around 9.90928 E, 51.321685 N; level 0 is 235 m above the sea, the court lies at 5.
// Corners, eaves and ridges follow the roofs of the Hessian survey; every front is drawn after photographs.
const STONE='#a3856f',PALE='#c0a58f',LIME='#f0ebde',BLACK='#2e2723',RED='#a4322a',ORANGE='#c4613c',BROWN='#8d7a6c',GREY='#6f6862',WHITE='#eeece6',YARD=5
const TOWER=[-10.4,12.4,4.55]
// Corners of the castle: outside against the clock from the west, then those of the court.
const [W,S0,S1,S2,S3,S4,E0,E1,N0,N1]=[[-20.6,4.8],[-14.9,9.4],[-7.3,16],[-3.4,20.1],[6.3,12.8],[10.5,9.7],[15.7,3.1],[22.5,-7.5],[5.6,-19.4],[-1.8,-12.6]]
const [C0,C1,C2,P0,P1,B0,B1,A0,A1,A2,T0]=[[-11.6,5.1],[-7.3,2],[-1.9,-3.4],[-.5,-2.4],[2.6,-5.1],[4.4,-7],[11.2,-.9],[5,4],[.8,7.4],[-.6,6.1],[-5.8,10.3]]
const OUTLINE=[W,S0,S1,S2,S3,S4,E0,E1,N0,N1]
const near=(x,z)=>within(OUTLINE,x,z)||nearest(OUTLINE,x,z,true).d<11||x>14&&x<44&&z>-14&&z<34||x>-24&&x<16&&z>10&&z<46
const said=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  // No ring of shade where a tree is left out.
  data.around.trees=data.around.trees.filter(([x,z])=>!near(x,z))
  const T=carpenter(k,{stone:PALE,trim:'#b9a08c',roof:ORANGE}),{block,loose,beams}=T,{roll}=k,paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  // Windows: white with small panes; `red` ones in the timbered walls, `stone` ones in the masonry.
  const red=(f,u,y,n=1,w=.78,h=1.25,o)=>T.lights(f,u,y,{n,w,h,gap:.3,kind:'rect',deep:.12,back:'pane',over:false,sill:false,ink:RED,frame:[RED,.09],bars:[2,3,WHITE],...o})
  const stone=(f,u,y,n=1,w=.7,h=1.25,o)=>T.lights(f,u,y,{n,w,h,gap:.16,kind:'rect',deep:.3,back:'pane',over:false,sill:false,ink:PALE,frame:[PALE,.18],bars:[2,3,WHITE],...o})
  /** A wall between two corners from y0 up to ya at its left and yb at its right end, as seen from outside. */
  const wall=(a,b,y0,ya,yb,open=()=>[],ink=STONE,kind=RUBBLE)=>{const f=face(a,b);paint(ink,kind,()=>front(k,f,[[0,y0],[f.long,y0],[f.long,yb],[0,ya]],open(f)));return f}
  /** Half-timbering of one storey: posts about a metre apart, but for the windows, whose sides are posts. */
  const storey=(f,y0,y1,windows=[],{a=0,b=f.long,step=1.05,struts={},rails=[.36,.74]}={})=>{
    const posts=[a+.1],edge=windows.flatMap(([u,n,w=.78])=>{const q=(n*w+(n-1)*.3)/2+.2;return [u-q,u+q]}).sort((i,j)=>i-j)
    for(const e of [...edge,b-.1]){const from=posts.at(-1),n=Math.max(1,Math.round((e-from)/step)),inside=edge.indexOf(e)%2===1;if(!inside)for(let i=1;i<n;i++)posts.push(from+(e-from)*i/n);posts.push(e)}
    const open=(u,t)=>windows.some(([c,n,w=.78,y=0,h=9])=>Math.abs(u-c)<(n*w+(n-1)*.3)/2+.15&&t>y-.08&&t<y+h+.08)
    loose(BLACK,PLAIN,()=>{block(f,a,b,y0,y0+.26,.1,-.03);block(f,a,b,y1-.24,y1,.08,-.03)})
    loose(RED,PLAIN,()=>block(f,a,b,y0+.26,y0+.31,.09,-.03))
    beams(f,a,b,y0,y1,posts,{ink:BLACK,w:.2,o:.05,rails:[],struts})
    loose(BLACK,PLAIN,()=>{for(const t of rails)for(let i=1;i<posts.length;i++){const y=y0+(y1-y0)*t,c=(posts[i-1]+posts[i])/2;if(!open(c,y))block(f,posts[i-1],posts[i],y-.08,y+.08,.05,-.03)}})
  }
  /** Slopes of a roof: rings of [x, z, y], in any order around. */
  const roof=(list,ink,kind=TILES)=>paint(ink,kind,()=>{for(let r of list){
    let nx=0,ny=0,nz=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length];nx+=(a[2]-b[2])*(a[1]+b[1]);ny+=(a[1]-b[1])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[2]+b[2])});if(ny<0){r=[...r].reverse();nx=-nx;ny=-ny;nz=-nz}
    const l=Math.hypot(nx,nz)||1,lean=l/Math.hypot(nx,ny,nz),uv=q=>[(q[0]*nz-q[1]*nx)/l,q[2]/Math.max(.2,lean)],V=q=>[q[0],q[2],q[1]]
    for(let i=1;i<r.length-1;i++){const t=[r[0],r[i],r[i+1]];k.tri(...t.map(V),t.map(uv));const low=[t[0],t[2],t[1]].map(q=>[q[0],q[1],q[2]-.12]);k.using({ink:'#57483c',kind:WOOD,loose:true},()=>k.tri(...low.map(V),low.map(q=>[q[0],q[1]])))}
  }})
  const ridge=(list,ink)=>loose(ink,TILES,()=>{for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]];k.beam([a[0],a[2]+.04,a[1]],[b[0],b[2]+.04,b[1]],.26,.16)}})
  /** An eave moved outwards: corners [corner, height], out of the ring by .45 m and down with the slope. */
  const eaves=(ring,heights,drop=.42,out=.45)=>grow(ring,out).map((q,i)=>[...q,heights[i]-drop+.2])

  /* ---- The three wings ---- */
  k.using(said(['North-west wing','Nordwestflügel'],['The longest wing, of rubble towards the outside and half-timbered towards the court. Dormitories for young people lie under its roof.','Der längste Flügel, außen aus Bruchstein, zum Hof hin aus Fachwerk. Unter seinem Dach liegen Schlafräume für junge Leute.']),()=>{
    wall(N1,W,-3,13.3,13.3,f=>[...stone(f,23.4,3.4,1,.8,1.4),...stone(f,22.9,7.2,1,.45,.9),...stone(f,22.8,10.6,1,.7,1.5),...stone(f,18.6,3.6,2,.7,1.5),...stone(f,18.8,10.6,2),...stone(f,14.6,3.8,2,.7,1.4),...stone(f,14.6,10.6,2),...stone(f,10.6,7.2,2),...stone(f,10.4,10.6,2),...stone(f,6.4,3.8,2),...stone(f,6.2,10.6,2),...stone(f,2.4,7.2,1),...stone(f,2.4,10.6,2)])
    const end=wall(W,S0,-3,13.3,13.3,f=>[...stone(f,2.3,10.4,2,.6,1.35),...stone(f,5.6,10.4,2,.55,1.2),...stone(f,3.2,7,2,.55,1.1),...stone(f,3.4,3.1,2,.45,1)])
    const long=face(N1,W);T.quoins(end,0,-1,13.1,{ink:'#b18c7a',w:.95,h:.62,out:.06});T.quoins(long,long.long,-1,13.1,{ink:'#b18c7a',w:.95,h:.62,out:.06})
    const ground_=[[1.6,2,.78,1,1.5],[5.8,3,.72,1.1,1.45],[10.9,1,.78,1.3,1.3]],over=[[2.4,2,.78,1.2,1.45],[5.6,2,.72,1.3,1.35],[9.4,1,.72,1.3,1.3],[11,1,.72,1.3,1.3]],f=face(C0,C1),g=face(C1,C2)
    const court=(a,b,low,up,door)=>{const f=wall(a,b,YARD-.5,13.3,13.3,f=>[...low.flatMap(([u,n,w,y,h])=>red(f,u,YARD+y,n,w,h)),...up.flatMap(([u,n,w,y,h])=>red(f,u,9.2+y,n,w,h)),...door?[[f.at(door),YARD+.1,'segment',1.15,2.3,.18,'door']]:[]],LIME,PLASTER);loose('#8f7767',RUBBLE,()=>block(f,0,f.long,YARD-.4,YARD+.4,.08,-.02));storey(f,YARD+.4,9.1,[...low,...door?[[door,1,1.15,-.5,2.6]]:[]]);storey(f,9.2,13.2,up);loose(BLACK,PLAIN,()=>{for(let u=.5;u<f.long;u+=1.05)block(f,u-.1,u+.1,8.92,9.2,.24,-.02)});return f}
    court(C0,C1,[[1.7,2,.78,1.2,1.5]],[[1.7,2,.78,1.2,1.45]])
    court(C1,C2,[[2.1,3,.7,1.3,1.4],[6.6,1,.72,1.5,1.2]],[[1.4,1,.74,1.3,1.35],[3.6,1,.74,1.3,1.35],[6.2,1,.74,1.3,1.35]],4.6)
    // The open gallery in the corner, on a pier of stone.
    const q=face(C2,P0),h=face(P0,P1),i=face(P1,B0)
    paint('#a98f7c',RUBBLE,()=>k.solid([C2,P0,[.7,-3.4],[-.4,-4.8]],YARD-.5,8.9));wall(P1,B0,YARD-.5,12.3,11.6,()=>[],LIME,PLASTER);storey(i,9.2,12.6);wall([.7,-3.4],P1,YARD-.5,8.9,8.9,f=>[[f.at(1.2),YARD+.3,'segment',1,2,.4,'door']],'#a98f7c',RUBBLE)
    paint('#5b4a3d',WOOD,()=>k.solid([C2,P0,P1,[.6,-7]],8.9,9.2))
    for(const e of [q,h]){beams(e,0,e.long,9.2,10.3,Array.from({length:Math.ceil(e.long/.8)+1},(_,n,m)=>Math.min(e.long,n*.8)),{ink:BLACK,w:.15,rails:[],struts:{0:1,2:-1,3:1}});paint(LIME,PLASTER,()=>front(k,e,[[0,9.2],[e.long,9.2],[e.long,10.2],[0,10.2]]));loose(BLACK,WOOD,()=>{for(const u of [.1,e.long/2,e.long-.1])k.beam(spot(e,u,-.08,10.2),spot(e,u,-.08,12.7),.2);block(e,0,e.long,12.5,12.8,.05,-.2)});T.flowers(e,.1,e.long-.1,10.22,.12)}
    wall([.2,-5.2],[2.2,-7.2],9.2,13,13,f=>[...red(f,1.4,10.1,1,.7,1.2)],LIME,PLASTER)
    loose(BLACK,WOOD,()=>{k.beam(spot(h,2.6,-.1,YARD),spot(h,2.6,-.1,9),.26);k.beam(spot(h,2.6,-.1,7.4),spot(h,1.6,-.1,8.9),.18)})
  })
  k.using(said(['North-east wing','Nordostflügel'],['Its end towards the path has a high gable of dark boards with two bands of windows. The courtyard side is half-timbered with a red gate.','Seine Stirnseite zum Weg trägt einen hohen Giebel aus dunklen Brettern mit zwei Fensterbändern. Die Hofseite ist Fachwerk mit einem roten Tor.']),()=>{
    wall(N0,N1,-3,12.1,12.1,f=>[...stone(f,2.6,8.4,2),...stone(f,7,8.4,2),...stone(f,4.8,4,2)]);wall(E1,N0,-3,10.6,12.1,f=>[...stone(f,3,7,2),...stone(f,7.4,7,1),...stone(f,13,7.6,2)])
    const e=wall(E0,E1,-3,10.6,10.6,f=>[...stone(f,3,8.5,2,.75,1.05),...stone(f,8.8,8.6,2,.75,1.1),...stone(f,5.4,5.2,2,.75,1.05),...stone(f,9.2,5.1,3,.62,1.7,{gap:.05})]),c=e.long/2,G=[19.1,-2.2]
    // The boarded gable stands out a little over the wall.
    const g=face(...[E0,E1].map(q=>[q[0]+e.n[0]*.35,q[1]+e.n[1]*.35])),slope=u=>10.4+(19.2-10.4)*(1-Math.abs(u-c)/(c+.1))
    paint('#7b5e47',WOOD,()=>front(k,g,[[0,10.35],[g.long,10.35],[g.long,10.45],[c,19.2],[0,10.45]],[...T.lights(g,c,11.9,{n:6,w:.8,h:1.25,gap:.12,kind:'rect',deep:.15,over:false,sill:false,frame:[WHITE,.1],bars:[2,3,WHITE]}),...T.lights(g,c,15,{n:3,w:.62,h:.85,gap:.12,kind:'rect',deep:.15,over:false,sill:false,frame:[WHITE,.09],bars:[2,2,WHITE]})]))
    paint('#4c3b30',WOOD,()=>k.solid([E0,E1,g.at(g.long),g.at(0)],10.1,10.36));loose('#3a2d25',WOOD,()=>{block(g,0,g.long,10.35,10.75,.14);block(g,1.7,g.long-1.7,13.75,14.05,.12);for(let u=.35;u<g.long;u+=.33)for(const [a,b] of [[10.75,11.7],[13.3,13.75],[14.05,14.85],[16.1,19]]){const top=Math.min(b,slope(u)-.15);if(top>a+.1&&!(a<13.8&&a>13&&Math.abs(u-c)<2.9))block(g,u-.02,u+.02,a,top,.025)}for(const s of [-1,1])k.beam(spot(g,c+s*(c+.35),.12,10.2),spot(g,c,.12,19.35),.34,.14)})
    const f=wall(B0,B1,YARD-.5,12.2,10.7,f=>[[f.at(3.4),YARD+.35,'segment',1.5,2.5,.18,'door'],...red(f,1.2,YARD+1.4,1),...red(f,6.7,YARD+1.4,3,.7,1.3),...red(f,2.1,9.4,1,.7,1.1),...red(f,5.7,9.1,3,.68,1.1),...red(f,8.2,9.1,1,.6,1)],LIME,PLASTER)
    loose('#8f7767',RUBBLE,()=>block(f,0,f.long,YARD-.4,YARD+.45,.1,-.02));storey(f,YARD+.45,8.3,[[1.2,1,.78,.9,1.3],[3.4,1,1.5,-.4,2.6],[6.7,3,.7,.9,1.3]],{struts:{0:1}});storey(f,8.35,10.9,[[2.1,1,.7,1,1.2],[5.7,3,.68,.7,1.2],[8.2,1,.6,.7,1]],{struts:{2:1,3:-1,8:1}})
    for(const [u,inks] of [[5.2,['#3f8a4a','#e6c23c','#b8322a']],[8.1,['#f0ece2','#b8322a']]]){loose('#5d5147',WOOD,()=>k.beam(spot(f,u,.1,9),spot(f,u,1.7,10.4),.07));inks.forEach((ink,i)=>loose(ink,PLASTER,()=>{const o=.5+i*.36,q=[spot(f,u,o,9.35+i*.33-2.1),spot(f,u,o+.36,9.68+i*.33-2.3),spot(f,u,o+.36,9.68+i*.33),spot(f,u,o,9.35+i*.33)];k.quad(...q);k.quad(...q.reverse())}))}
    paint('#a48f7b',RUBBLE,()=>k.solid(rect(frame(15.6,-10.3,54),1.5,1.15),8,25.2));loose('#8d7a69',PLAIN,()=>k.solid(rect(frame(15.6,-10.3,54),1.65,1.3),24.7,24.95))
  })
  k.using(said(['South-east wing','Südostflügel'],['A frieze of carved and painted fans runs along the timbers of its upper storey. Two gabled dormers look into the court.','Ein Fries aus geschnitzten, bemalten Fächern zieht sich am Gebälk des Obergeschosses entlang. Zwei Giebelgauben blicken in den Hof.']),()=>{
    const three=(f,u,y=10.2)=>red(f,u,y,3,.6,1.05,{ink:'#4b3a30',frame:['#4b3a30',.12]})
    wall(S2,S3,-3,12.7,12.1,f=>[...three(f,3.4),...stone(f,7,10,1,.55,1),...stone(f,9.6,10,1,.55,1),...stone(f,4,6,2),...stone(f,8.6,6,2)]);wall(S3,S4,-3,12.1,12.1,f=>[...three(f,2.4),...stone(f,3.4,6,2)]);wall(S4,E0,-3,12.1,12.1,f=>[...stone(f,2,9.6,2),...stone(f,5.8,9.6,2,.6,1),...stone(f,4,5.8,3,.62,1.6,{gap:.05})])
    const s=wall(S1,S2,-3,12.7,12.7,f=>[[f.at(2.3),YARD-.9,'round',2,2.9,.9,'door']]);T.quoins(s,s.long,-1,12.5,{ink:'#b18c7a',w:.8,h:.6,out:.06})
    // The bay with four windows above the gate.
    const b=face(s.at(.7,.55),s.at(4.9,.55));paint('#6a4f3c',WOOD,()=>{front(k,b,[[0,9.7],[b.long,9.7],[b.long,12.3],[0,12.3]],red(b,b.long/2,10.4,4,.68,1.2,{ink:WHITE,frame:[WHITE,.08],gap:.2}));for(const [u,o] of [[0,1],[b.long,-1]]){const g=o>0?face(b.at(0,-.6),b.at(0)):face(b.at(b.long),b.at(b.long,-.6));front(k,g,[[0,9.7],[g.long,9.7],[g.long,12.3],[0,12.3]])}k.solid([b.at(0),b.at(b.long),b.at(b.long,-.6),b.at(0,-.6)],9.5,9.72)});loose(PALE,PLAIN,()=>{for(const u of [.5,2.1,3.7])k.beam(spot(b,u,-.5,8.6),spot(b,u,-.12,9.5),.28,.3)})
    // Towards the court.
    const wing=(a,b,y1,low,up,door)=>{const f=wall(a,b,YARD-.5,y1,y1,f=>[...low.flatMap(([u,n,w,y,h])=>red(f,u,YARD+y,n,w,h)),...up.flatMap(([u,n,w,y,h])=>red(f,u,9.9+y,n,w,h)),...door?[[f.at(door),YARD+1,'pointed',1.1,2.3,.25,'door']]:[]],LIME,PLASTER)
      loose('#8f7767',RUBBLE,()=>block(f,0,f.long,YARD-.4,YARD+1,.12,-.02));storey(f,YARD+1,8.9,[...low.map(([u,n,w,y,h])=>[u,n,w,y-1,h]),...door?[[door,1,1.1,-.4,2.6]]:[]],{rails:[.5]});storey(f,9.75,y1-.05,up,{rails:[.62]})
      paint(BLACK,WOOD,()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,.22),f.at(0,.22)].reverse(),8.85,9.8))
      // The fans: half rosettes in red, green and gold.
      const n=Math.max(1,Math.round(f.long/.95)),e=f.long/n;for(let i=0;i<n;i++){const c=(i+.5)*e,r=Math.min(.42,e*.44);for(let j=0;j<7;j++)loose([['#b23a2c','#dcb444'],['#3f7a4a','#dcb444'],['#c9853a','#8d2f26']][i%3][j%2],PLAIN,()=>{const at=(t,q)=>spot(f,c+Math.cos(t)*r*q,.235,9.12+Math.sin(t)*r*q*1.25),t=j/7*Math.PI,v=(j+1)/7*Math.PI;k.tri(at(0,0),at(t+.05,1),at(v-.05,1),[[0,0],[1,0],[1,1]])});loose('#d9cdb4',PLAIN,()=>block(f,c-r*1.05,c+r*1.05,9.02,9.1,.26,.2))}
      loose(BLACK,PLAIN,()=>{for(let u=.4;u<f.long;u+=1.05)block(f,u-.09,u+.09,8.62,8.86,.26,-.02)});return f}
    wing(B1,A0,12.2,[[2,2,.72,1.7,1.35],[5.4,2,.72,1.7,1.35]],[[2.2,2,.66,.8,1.1],[5.6,2,.66,.8,1.1]])
    wing(A0,A1,12.2,[[4.2,1,.72,1.7,1.35]],[[1.3,2,.66,.8,1.1],[3.7,2,.66,.8,1.1]],2.2)
    wall(A1,A2,YARD-.5,12.4,12.7,()=>[],LIME,PLASTER)
    wing(A2,T0,12.6,[[1.9,2,.72,1.7,1.35],[4.6,2,.72,1.7,1.35]],[[3.3,4,.62,.8,1.15]])
    // Steps to the cellar and the stair with a turned railing.
    const r=face(A2,T0);paint('#9a8574',RUBBLE,()=>{for(let i=0;i<6;i++)k.solid([r.at(3+i*.34,.1),r.at(3.4+i*.34,.1),r.at(3.4+i*.34,1.4),r.at(3+i*.34,1.4)],YARD-.4,YARD+.2+i*.18);k.solid([r.at(5,.1),r.at(6.6,.1),r.at(6.6,1.4),r.at(5,1.4)],YARD-.4,YARD+1.3)});k.using({ink:BLACK,kind:WOOD,loose:true},()=>{for(let i=0;i<16;i++){const u=3.05+i*.22,y=YARD+Math.min(1.3,.2+Math.max(0,(u-3)*.53));k.cone(...r.at(u,1.35),.05,.07,y,y+.8,5)}k.beam(spot(r,3,1.35,YARD+1.05),spot(r,5.1,1.35,YARD+2.15),.12);k.beam(spot(r,5.1,1.35,YARD+2.15),spot(r,6.6,1.35,YARD+2.15),.12)})
    const d=face(A0,A1);loose('#9a8574',RUBBLE,()=>{for(let i=0;i<4;i++)block(d,1.4,3,YARD-.1,YARD+.25+i*.25,1.6-i*.36)})
  })

  /* ---- Roofs ---- */
  const a=eaves([W,S0,C0,C1,C2,P0,P1,N1],[13.3,13.3,13.3,13.3,13.3,13,12.9,13.1],.8),R=[[-15.3,4.3,19.2],[-4.9,-5.4,19.2],[-1.4,-8.8,19.2],[4,-12.4,19.2]]
  roof([[a[7],a[0],R[0],R[1],R[2]],[a[7],R[2],R[3]],[a[0],a[1],R[0]]],'#a0614a');roof([[a[1],a[2],R[0]],[a[2],a[3],R[1],R[0]],[a[3],a[4],R[1]],[a[4],a[5],a[6],R[2],R[1]],[a[6],[5.2,-6,12.2],R[3],R[2]]],ORANGE);ridge(R.slice(0,3),'#a85a3c')
  const b=eaves([N1,B0,B1,E0,E1,N0],[12.4,11.9,10.9,10.6,10.6,12.1],.6),G=[[5.2,-13.4,19.35],[19.55,-1.85,19.35]],g0=[b[3][0]+.35,b[3][1]+.25,b[3][2]],g1=[b[4][0]+.35,b[4][1]+.25,b[4][2]]
  roof([[b[0],b[1],G[0]],[b[1],b[2],G[1],G[0]],[b[2],g0,G[1]]],ORANGE);roof([[g1,b[5],G[0],G[1]],[b[5],b[0],G[0]]],GREY);ridge(G,GREY)
  const c=eaves([S1,S2,S3,S4,E0,B1,A0,A1,A2,T0],[12.7,12.7,12.3,12.2,12.1,12.1,12.2,12.3,12.7,12.7],.62),H=[[-4.3,15.7,17.3],[3.3,10,17.3],[7.5,6.7,17.3],[16.7,-2.7,17.3]]
  roof([[c[0],c[1],H[0]],[c[1],c[2],H[1],H[0]],[c[2],c[3],H[2],H[1]],[c[3],c[4],H[3],H[2]],[c[5],c[6],H[2],H[3]],[c[6],c[7],c[8],H[1],H[2]],[c[8],c[9],H[0],H[1]],[c[9],c[0],H[0]]],BROWN);ridge(H,'#7c6a5e')
  loose('#5a5e60',IRON,()=>{for(const l of [[a[1],a[2],a[3],a[4]],[b[1],b[2]],[c[5],c[6]],[c[8],c[9]],[c[1],c[2],c[3],c[4]],[a[7],a[0]]])for(let i=1;i<l.length;i++)k.beam([l[i-1][0],l[i-1][2]-.02,l[i-1][1]],[l[i][0],l[i][2]-.02,l[i][1]],.15,.13);for(const [f,u,y] of [[face(C1,C2),.2,13],[face(B0,B1),7.9,10.6],[face(B1,A0),.3,12],[face(A0,A1),.2,12]])k.beam(spot(f,u,.2,YARD+.2),spot(f,u,.2,y),.11)})
  /** A row of n panes under a small roof of its own, on the slope above a front. */
  const strip=(f,u,out,y,n,deep,rise,ink)=>{const w=n*.85/2,P=(s,o,v)=>spot(f,u+s,out-o,v);paint('#6b5a4c',WOOD,()=>{k.quad(P(-w,0,y),P(w,0,y),P(w,0,y+.95),P(-w,0,y+.95));k.tri(P(-w,0,y),P(-w,0,y+.95),P(-w,deep,y+rise),[[0,0],[0,1],[1,1]]);k.tri(P(w,0,y+.95),P(w,0,y),P(w,deep,y+rise),[[0,0],[0,1],[1,1]])})
    for(let i=0;i<n;i++){const s=-w+(i+.5)*.85;loose(WHITE,PLAIN,()=>k.quad(P(s-.37,-.03,y+.12),P(s+.37,-.03,y+.12),P(s+.37,-.03,y+.86),P(s-.37,-.03,y+.86)));loose('#4a555c',GLASS,()=>k.quad(P(s-.29,-.05,y+.2),P(s+.29,-.05,y+.2),P(s+.29,-.05,y+.78),P(s-.29,-.05,y+.78)))}
    paint(ink,TILES,()=>{k.quad(P(-w-.15,-.3,y+.85),P(w+.15,-.3,y+.85),P(w+.15,deep+.3,y+rise+.12),P(-w-.15,deep+.3,y+rise+.12))})}
  const leaf_=(f,u,y,w,h)=>{loose(RED,WOOD,()=>block(f,u-w/2,u+w/2,y,y+h,-.02,-.12));loose('#7f241d',PLAIN,()=>{for(let i=1;i<w/.2;i++)block(f,u-w/2+i*.2-.012,u-w/2+i*.2+.012,y,y+h,0,-.05)})}
  leaf_(face(B0,B1),3.4,YARD+.35,1.5,2.28);leaf_(face(C1,C2),4.6,YARD+.1,1.15,2.1)
  const slope=(f,back,low,high)=>({f,at:y=>(y-low)/(high-low)*-back})
  {const s=slope(face(N1,W),3.2,13.3,19.2);for(const u of [4.4,9.6,14.8,20])strip(s.f,u,s.at(14.2)+.12,14.2,4,.95,1.55,'#a0614a')}
  {const s=slope(face(C1,C2),3.5,13.3,19.2);for(const u of [2,5.9])strip(s.f,u,s.at(14.3)+.12,14.3,3,1,1.55,ORANGE)}
  {const s=slope(face(C0,C1),4,13.3,19.2);strip(s.f,2.4,s.at(14.3)+.12,14.3,3,1.1,1.5,ORANGE)}
  {const s=slope(face(B0,B1),5.3,11.5,19.3);strip(s.f,7.2,s.at(14.6)+.1,14.6,2,1,1.4,ORANGE);strip(s.f,.6,s.at(15.4)+.1,15.4,1,1,1.4,ORANGE)}
  /** A dormer with a timbered gable and a roof across. */
  const gabled=(f,u,out,y,w,h,rise,deep,n,ink)=>{
    const g=face(f.at(u-w/2,out),f.at(u+w/2,out));paint(LIME,PLASTER,()=>front(k,g,[[0,y],[w,y],[w,y+h],[w/2,y+h+rise],[0,y+h]],[...red(g,w/2,y+.35,n,.62,1,{gap:.12}),...red(g,w/2,y+h+rise*.3,2,.34,.5,{gap:.12})]))
    beams(g,0,w,y,y+h,[.1,w-.1],{ink:BLACK,w:.18,rails:[]});T.gable(g,0,w,y+h,y+h+rise,{levels:1,ink:BLACK})
    paint('#8a4a3a',TILES,()=>{for(const [s,t] of [[0,1],[w,-1]]){const q=[spot(g,s,0,y),spot(g,s,-deep,y),spot(g,s,-deep,y+h),spot(g,s,0,y+h)];k.quad(...(t>0?[...q].reverse():q))}})
    paint(ink,TILES,()=>{const o=.4,L=(s,a,v)=>spot(g,s,a,v),d=.4*rise/(w/2);for(const t of [-1,1]){const q=[L(w/2+t*(w/2+o),.35,y+h-d),L(w/2,.35,y+h+rise),L(w/2,-deep-2.2,y+h+rise),L(w/2+t*(w/2+o),-deep-1,y+h-d)],r=t>0?q:[...q].reverse();k.quad(...r);k.quad(...[...r].reverse())}})
    loose(BLACK,WOOD,()=>{for(const t of [-1,1])k.beam(spot(g,w/2+t*(w/2+.42),.3,y+h-.5),spot(g,w/2,.3,y+h+rise-.02),.18,.1)})}
  gabled(face(B0,B1),3.6,-.9,12.5,3.3,1.75,2.3,2.4,3,ORANGE)
  gabled(face(B1,A0),2.6,-.35,12.5,2.8,1.7,2.4,2.6,3,BROWN);gabled(face(A2,T0),1.4,-.6,12.9,2.8,1.7,2.4,2.4,3,BROWN)

  /* ---- Tower ---- */
  k.using({...said(['Keep','Bergfried'],['The round keep stands with walls more than two metres thick on the side of attack. A cornice marks where the top storey was added. From its platform one sees Hanstein across the Werra.','Der runde Bergfried steht mit über zwei Meter dicken Mauern auf der Angriffsseite. Ein Gesims zeigt, wo das oberste Geschoss aufgesetzt ist. Von oben sieht man über die Werra zum Hanstein.']),ink:'#a5856c',kind:RUBBLE},()=>{
    const [x,z,r]=TOWER,at=b=>side(x,z,r-.12,b,1).at(.5),o=(b,y,w=.45,h=1.1)=>[at(b),y,'rect',w,h,.7,'dark']
    k.solid(arc(x,z,r,0,360,44),-3,27,{out:.35,openings:[o(225,24.6),o(255,21.4),o(195,18.2),o(235,25.2,.35,.8),o(140,23.8),o(60,22.6),o(300,24.2)]});loose('#b59a82',PLAIN,()=>{k.cone(x,z,r+.02,r+.2,26.85,27.05,44);k.cone(x,z,r+.2,r-.1,27.05,27.3,44)})
    k.solid(arc(x,z,r-.12,0,360,44),27,29.8,{openings:[25,75,125,175,225,275,325].map(b=>[side(x,z,r-.24,b,1).at(.5),28.1,'rect',.6,.95,.6,'dark'])})
    loose('#4d5356',PLAIN,()=>k.cone(x,z,r+.3,r+.42,29.75,30,44));paint('#5d666b',SLATE,()=>k.cone(x,z,r+.42,.12,30,33.4,32))
    loose('#54585a',IRON,()=>{k.cone(x,z,.09,.04,33.2,35.6,6);k.cone(x,z,.2,.2,33.7,33.9,8);k.beam([x-.7,35.3,z-.3],[x+.7,35.5,z+.3],.08,.4)})
  })

  /* ---- Court and surroundings ---- */
  paint('#a3968a',PAVING,()=>k.solid([T0,A2,A1,A0,B1,B0,P1,C2,C1,C0,[-10.6,8.6]],2,YARD,{under:false}))
  k.using({...said(['Terrace before the gate','Terrasse vor dem Tor'],['The way up passes below the keep, within reach of defenders on three sides, before it reaches the gate.','Der Weg führt unter dem Bergfried entlang, von drei Seiten zu beschießen, ehe er das Tor erreicht.']),ink:'#ab917c',kind:RUBBLE},()=>{const r=[[-14.6,15.4],[-18,15.2],[-10.2,20.7],[-4.6,19.6],[-7.2,16.4]];k.solid(r.slice().reverse(),-3,3.9,{top:['#9a8f80',PAVING]});for(const [q,s] of [[r[1],r[2]],[r[2],[-5.4,19.8]]]){const f=face(q,s);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.4),f.at(0,-.4)],3.6,4.7)}
    for(const [q,s,h] of [[[-26,9],[-20.6,16.6],1],[[-20.6,16.6],[-15.6,21.6],1]]){const f=face(q,s);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.5),f.at(0,-.5)],-3,Math.max(ground(...f.at(f.long/2)),0)+h)}})
  // Ivy.
  k.using({ink:'#5b7434',kind:LEAVES,loose:true},()=>{
    const leaf=(f,u,y,i)=>{const r=.28+roll()*.26,o=.06+roll()*.14;k.polygon(Array.from({length:5},(_,j)=>{const a=j*1.2566+i,[x,z]=f.at(Math.max(.1,Math.min(f.long-.1,u+Math.cos(a)*r)),o+.08*Math.sin(a*2));return [x,y+Math.sin(a)*r,z]}))}
    const f=face(N1,W);for(let i=0;i<520;i++){const s=roll()<.3?[24.4,.6,3.6]:roll()<.45?[20.6,.7,9]:[16.8,1.5,7.2],y=.6+roll()*s[2]*1.02;leaf(f,s[0]+(roll()-.5)*2*s[1]*(1.25-y/s[2]*.45),y,i)}
    const h=face(P1,B0);for(let i=0;i<150;i++)leaf(h,h.long*roll(),YARD+.2+roll()*3.7,i);const g=face(E0,E1);for(let i=0;i<120;i++)leaf(g,roll()*2.2,1+roll()*7,i)})
  for(const [u,f] of [[1.6,face(C1,C2)],[2,face(C0,C1)]])loose('#6b5442',WOOD,()=>{const w=1.2;block(f,u-w,u+w,YARD+.42,YARD+.5,.62,.22);for(const s of [-1,1])block(f,u+s*w*.8-.05,u+s*w*.8+.05,YARD,YARD+.42,.58,.26)})
  for(const [x,z] of [[-3,3],[-1,5],[1,1],[2.4,2.6],[5,0],[6.8,-1],[-6,6],[3.6,-2.2],[-9,20.4],[-13,17.6],[26,4],[25,8]])p.person(x,z,roll()*360,{coat:['#4f6a86','#9a5a45','#6d7a4a','#c9a96a','#7a3f3a'][Math.floor(roll()*5)],y:within(OUTLINE,x,z)?YARD:z>15&&x<-4?3.9:ground(x,z)})
  for(const [x,z,h,kind] of [[-19.6,13.4,4.2,'round'],[-17.6,11.6,2,'bush'],[-22,18.6,6,'round'],[-14,24,5,'round'],[-3,23.6,5,'round'],[4,19.6,4.4,'round'],[18.6,7,2.2,'bush'],[24.6,-3.6,2,'bush'],[25,-9,3.6,'round'],[13,13,2.4,'bush'],[31,16,6,'round'],[38,8,7,'round'],[27,24,6.4,'round'],[40,22,8,'round']])p.tree(x,z,{kind,h,ink:roll()<.5?'#6f8440':'#5f7a3a'})
}

export const castle=surveyed({
  id:'ludwigstein',office:'he',region:'werra',survey:170,name:['Ludwigstein Castle','Burg Ludwigstein'],place:['Witzenhausen, Hesse','Witzenhausen, Hessen'],spot:[9.90928,51.321685],zero:235,reach:110,farthest:1400,seed:11,
  soil:{uGrass:'#64803f',uDry:'#7f8a4e',uSoil:'#82735f',uRock:'#94836f',uTree:'#3f5a31'},sun:[195,44],
  stages:[[2025,['Today','Heute'],['The castle of today, a youth hostel and meeting place around a half-timbered court.','Die heutige Burg, Jugendherberge und Begegnungsstätte um einen Fachwerkhof.']]],
  home:[[0,10,2],118,20,84],mini:{view:[[4,6,-8],150,30,112],foot:-6},table:[0,0,46,140],
  sights:[
    [['Ludwigstein, and Hanstein across the Werra','Ludwigstein und jenseits der Werra Hanstein'],[18,22,20],227,4,90],
    [['Keep and north-west wing','Bergfried und Nordwestflügel'],[-12,14,6],246,16,58],[['Courtyard','Innenhof'],[4,8,-2],236,14,15],[['Gable of the north-east wing','Giebel des Nordostflügels'],[18,10,-2],102,5,34],[['Dormers and fan frieze','Gauben und Fächerfries'],[5.2,10.4,4.2],300,9,9],
    [['Gate below the keep','Tor unter dem Bergfried'],[-6,9,16],212,8,34],[['From above','Von oben'],[0,8,0],170,56,110]],
  story:[
    ['Ludwigstein first appears in an account of July 1415. The young Landgrave Ludwig I of Hesse had it built above the Werra, opposite Hanstein, whose lords disputed this border with him. Two more castles for the same purpose bear his name: Ludwigseck and Ludwigsau.','Der Ludwigstein erscheint zuerst in einer Rechnung vom Juli 1415. Der junge Landgraf Ludwig I. von Hessen ließ ihn über der Werra bauen, gegenüber dem Hanstein, dessen Herren ihm diese Grenze streitig machten. Zwei weitere Burgen mit demselben Zweck tragen seinen Namen: Ludwigseck und Ludwigsau.'],
    ['From 1416 a bailiff of the landgrave sat here and held court for the villages around. In 1664 the office moved to Witzenhausen, and the castle became a farming estate. The tower got its present roof in 1857. In 1862 the outer buildings were pulled down, and the castle fell into decay.','Ab 1416 saß hier ein Amtmann des Landgrafen und hielt Gericht über die Dörfer ringsum. 1664 zog das Amt nach Witzenhausen, und die Burg wurde Domäne. Der Turm bekam 1857 sein heutiges Dach. 1862 riss man die Nebengebäude ab, und die Burg verfiel.'],
    ['In 1920 members of the Wandervogel, the German youth movement, bought the half-ruined castle and repaired it as a memorial to their friends killed in the First World War and as a youth hostel. Their archive was founded in 1922. From 1933 the Hitler Youth used the castle as a school for its leaders, and in 1941 the association was banned.','1920 kauften Wandervögel, Mitglieder der deutschen Jugendbewegung, die halb verfallene Burg und richteten sie her, als Denkmal für ihre im Ersten Weltkrieg gefallenen Freunde und als Jugendherberge. 1922 entstand ihr Archiv. Ab 1933 nutzte die Hitlerjugend die Burg als Schule für ihre Führer, 1941 wurde der Verein verboten.'],
    ['After the war the association got its castle back. Since 1970 a foundation owns it, with the youth hostel, a centre for youth education and the Archive of the German Youth Movement. Beside the old walls young people helped to build the Enno Narten house, with walls of straw bales.','Nach dem Krieg bekam der Verein seine Burg zurück. Seit 1970 gehört sie einer Stiftung, mit Jugendherberge, Jugendbildungsstätte und dem Archiv der deutschen Jugendbewegung. Neben den alten Mauern halfen junge Leute, den Enno-Narten-Bau aus Strohballen zu errichten.']],
  about:['Outlines, eaves and ridges of the castle and its neighbours follow the official survey of Hesse, the fronts were drawn by hand after photographs. Heights and widths of single windows are estimates, and the north side of the castle, which no photograph shows whole, is simplified. The new buildings beside it have plain fronts. Some trees before the south-east side are left out so that the walls can be seen. Hanstein lies 2.9 km away and is drawn at its true place. The land between the two in Hesse is measured; in Thuringia parts of it were derived from shaded relief and can be many metres off.','Umrisse, Traufen und Firste der Burg und ihrer Nachbarn folgen der amtlichen Vermessung Hessens, die Fassaden sind von Hand nach Fotografien gezeichnet. Höhe und Breite einzelner Fenster sind geschätzt, und die Nordseite der Burg, die kein Foto ganz zeigt, ist vereinfacht. Die neuen Gebäude daneben haben schlichte Fassaden. Einige Bäume vor der Südostseite fehlen, damit man die Mauern sieht. Der Hanstein liegt 2,9 km entfernt und steht an seinem wahren Ort. Das Land zwischen beiden ist in Hessen gemessen; in Thüringen wurde es teilweise aus einer Schummerungskarte abgeleitet und kann um viele Meter falsch sein.'],
  sources:[['Conze and Rappe-Weber (eds.): Ludwigstein, Annäherungen an die Geschichte der Burg, 2015 (in German)','https://content.e-bookshelf.de/media/reading/L-3902859-4aa74c40ff.pdf'],['Service Civil International, archive: Ludwigstein Castle (in German)','https://archives.sci.ngo/archives/scid/pdf/47_03_17_3.pdf'],['University of Marburg: Ludwigstein Castle and its archive (in German)','https://www.uni-marburg.de/de/fb03/ekw/aktuelles/nachrichten/studierende-der-ee-kw-auf-exkursion-zur-burg-ludwigstein-in-nordhessen'],['Ludwigstein Castle: the castle and its houses today (in German)','https://www.burgludwigstein.de/fileadmin/pdf_jubi/fahrtenziel-ludwigstein-2025-IV-WEB.pdf']],
  look:{wall:['#e6dfd0',PLASTER],trim:'#d5c8b4',windows:{wide:.95,high:1.3,every:2.6,story:2.9,from:1.1,frame:'#efebe2'},chimneys:false,eaves:.3,finial:0,parts:[[-10.4,12.4,{skip:true}],[8,-9,{skip:true}],[-15,4,{skip:true}],[2,-7.6,{skip:true}],[-3,-6,{skip:true}],[6,8,{skip:true}],[10.5,4,{skip:true}],[-7.4,-2,{skip:true}],[-2,13,{skip:true}],...[[-6,-33],[20,-82],[0,-78],[38,-82]].map(q=>[...q,{roof:['#4a4f55',SLATE]}])],roof:[ORANGE,TILES]},
  level:[[grow([W,S0,S1,S2,S3,S4,E0,E1,N0,N1],-1.6),4.7]],clear:near,more
})
