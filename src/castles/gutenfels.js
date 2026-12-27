import {inValley} from './valley.js'
import town from './towns/gutenfels.js'
import {face,facesOf,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,DARK,frame,grow,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE} from './kit.js'

// The survey knows plain blocks here: all but the gatehouse is drawn by hand on the measured heights, after photographs and the drawings of 1880 to 1914.
const STONE='#aca190',DARKER='#94877a',TRIM='#e2d6bf',ROSE='#cfa898',SLATES='#75808a'
const story=(name,text)=>({item:{name,text}})
const HOUSE=turned([[-3.5,-13.3],[15.7,-9.6],[12.3,12.2],[-8.7,7.4]]),KEEP=turned([[14.4,-4.5],[24.3,-2.4],[22.1,7.5],[12.2,5.4]]),COURT=[[-1.3,-5.7],[11.6,-3.1],[9.8,3.3],[-2.7,.7]]
const BASTION=turned([[-39.8,-14.6],[-37.6,-16],[-30,-18],[-27.4,-16.4],[-27.5,-8.7],[-37.6,-8.4],[-39.4,-11.6]]),TERRACE=turned([[7.2,11.4],[15.6,11.6],[13.3,20.8],[5.4,18.1]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#33363a'}),{block,arch,loose}=m,R=roofer(k,m,{ink:'#69747e',edge:'#50565c'}),B=battler(k,m,R,{stone:STONE,shade:'#665a49',lead:'#a3a5a4',ground}),{row,hall,tower,stepped,door,yard,flag}=B
  const dress=(f,list)=>m.dress(f.part(0,f.long,.06),list),slit=(a=.35,b=1,more)=>({n:1,w:a,h:b,over:false,sill:false,deep:0,kind:'rect',frame:[TRIM,.1],...more}),small=(b=1.2,more)=>({n:1,w:.75,h:b,over:false,sill:false,deep:0,kind:'rect',frame:[TRIM,.14],bars:[2,2,'#5b4a3c'],...more})
  // A pair or three of round windows with small columns under one large arch, as on the palaces of the Hohenstaufen time.
  const noble=(f,u,y,{n=2,w=.68,h=2,a=1.38,three=false}={})=>{
    const spring=y+h-.35,p=([q,v],o)=>{const [x,z]=f.at(u+q,o);return [x,v,z]},bow=(c,v,r,from,to,n)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)/57.2958;return [c+Math.cos(t)*r,spring+v+Math.sin(t)*r]})
    const edge=q=>[[q,y],...three?[...bow(q-a*.44,0,a*.44,0,75,4),...bow(0,a*.5,q-a*.52,-12,192,8),...bow(a*.44-q,0,a*.44,105,180,4)]:bow(0,0,q,0,180,12),[-q,y]]
    loose('#d0c4ae',PLAIN,()=>k.polygon(edge(a).map(e=>p(e,.05))));loose(TRIM,PLAIN,()=>{for(const [q,o] of [[a+.1,.12],[a-.16,.09]]){const l=edge(q);for(let i=1;i<l.length;i++)k.beam(p(l[i-1],o),p(l[i],o),.2)}})
    m.dress(f.part(0,f.long,.07),[[y+.05,[u],{n,w,h,gap:.2,kind:'round',over:false,sill:false,deep:0,frame:[TRIM,.09]}]]);loose(TRIM,PLAIN,()=>{block(f,u-a-.3,u+a+.3,y-.2,y,.22);for(let i=1;i<n;i++){const [x,z]=f.at(u+(i-n/2)*(w+.2),.2);k.cone(x,z,.09,.09,y,y+h-.35,7);k.cone(x,z,.09,.17,y+h-.35,y+h-.12,7)}})
  }

  /* ---- The house around its small court ---- */
  k.using(story(['Palace','Palas'],['The nearly square house of the 13th century encloses a small court. Its windows with columns under round and three-lobed arches are among the finest of their time on the Rhine.','Das fast quadratische Wohnhaus des 13. Jahrhunderts umschließt einen kleinen Hof. Seine Säulenfenster unter Rund- und Kleeblattbögen gehören zu den schönsten ihrer Zeit am Rhein.']),()=>{
    const [nw,ne,se,sw]=[[-3.5,-13.3],[15.7,-9.6],[12.3,12.2],[-8.7,7.4]],[a,b,c,d]=COURT
    for(const w of [[nw,ne,b,a],[b,ne,se,c],[d,c,se,sw],[nw,a,d,sw]])k.solid(turned(w),-6,17.4);loose('#c2c3c0',PLAIN,()=>{for(const w of [[nw,ne,b,a],[b,ne,se,c],[d,c,se,sw],[nw,a,d,sw]])k.lid(turned(w),17.44)})
    R.crest(HOUSE,17.4,{breast:.95,high:.75,merlon:2.3,gap:.75,thick:.75})
    // Sun panels, a railing and rose walls towards the court.
    loose('#27303f',PLAIN,()=>{for(const [x,z] of [[.7,-9.2],[8.2,-7.8],[-2.6,3.9],[5.2,5.4]])for(let i=0;i<4;i++)k.solid(rect(frame(x-.23*(i-1.5),z+(i-1.5)*1.18,101),6.4,.95),17.7,17.85)})
    loose('#33363a',PLAIN,()=>COURT.forEach((p,i)=>{const q=COURT[(i+1)%4],n=6;k.beam([p[0],18.45,p[1]],[q[0],18.45,q[1]],.08);k.beam([p[0],18,p[1]],[q[0],18,q[1]],.05);for(let j=0;j<n;j++){const x=p[0]+(q[0]-p[0])*j/n,z=p[1]+(q[1]-p[1])*j/n;k.beam([x,17.4,z],[x,18.45,z],.08)}}))
    k.using({ink:ROSE,kind:PLASTER,loose:true},()=>COURT.forEach((p,i)=>{const f=face(p,COURT[(i+1)%4]);block(f,0,f.long,6,17.2,.05)}));COURT.forEach((p,i)=>{const f=face(p,COURT[(i+1)%4]),n=i%2?2:4;m.dress(f.part(0,f.long,.09),[13.6,9.8].map(y=>[y,Array.from({length:n},(_,j)=>(j+.5)*f.long/n),small(1.4)]))});yard(turned(COURT),-2,6.3)
    const w=face(nw,sw),s=face(sw,se),n=face(ne,nw),L=w.long
    noble(s,2.9,9.9);noble(s,8.1,9.9);noble(s,13.3,9.9);noble(s,18.4,9.9);noble(s,2.8,5.9,{three:true,w:.6});noble(s,13.6,5.9,{three:true,w:.6});dress(s,[[5.8,[7.4,9],slit(.55,2,{kind:'round',frame:[TRIM,.22]})],[7.4,[17.4,18.6],slit(.22,1.5)],[2.4,[2.4,5,9.2],small(1.1)]]);door(s,18.4,1.6,.75,3.4,{ink:'#2d2723',edge:TRIM,round:true})
    for(const u of [6.7,12.3]){block(s,u-.75,u+.75,14.6,18.6,.42,-.5,.05);arch(s,u,13.7,14.4,.62,.24,.3,8);dress(s,[[13.7,[u],slit(.3,.9,{kind:'round'})]])}
    noble(w,10.4,9.7,{n:3,w:.62,h:2.1,a:1.5});noble(w,17.6,9.9);noble(w,19.2,5.7,{w:.55,h:1.7,a:1});noble(w,15.6,5.9,{w:.6,h:1.9,a:1.1});dress(w,[[14.2,[2.7],small(1.3)],[14.3,[16.9],slit(.4,.9)],[10,[3.4],{n:2,w:.55,h:1.7,gap:.2,kind:'round',over:false,sill:false,deep:0,frame:[TRIM,.2]}],[6.6,[4],{n:2,w:.55,h:1.9,gap:.2,kind:'round',over:false,sill:false,deep:0,frame:[TRIM,.2]}],[2.2,[19],small(1.1)]]);door(w,10.7,6.1,.85,3.3,{ink:'#2d2723',edge:TRIM,round:true})
    dress(n,[[15.4,[1.6,4.4,8.4,11.4,15.4],small(1)],[12.2,[8,10.8],small(1.2)],[8.6,[8,14.6],small(1.2)],[5.6,[6.4,11.6],slit()]]);const [bx,bz]=n.at(2,.5);k.solid(rect(frame(bx,bz,11),2.2,2),8.4,13);k.cone(bx,bz,.5,1.35,7,8.42,8);k.using({ink:SLATES,kind:SLATE},()=>k.cone(bx,bz,1.7,0,13,16.4,4));dress(n.part(0,n.long,1.5),[[10,[1.5,2.6],small(1.2)]])
    const T=rect(frame(16.2,-6.8,101),2.4,4.6);k.solid(T,-3,18.6);loose(SLATES,PLAIN,()=>k.lid(grow(T,.12),18.7))
  })

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The square keep behind the palace guards the side of the hill. It holds four rooms above each other over a round dungeon.','Der quadratische Bergfried hinter dem Palas deckt die Bergseite. Über einem runden Verlies liegen vier Räume übereinander.']),()=>{
    k.solid(grow(KEEP,.22),-3,18.4);k.solid(KEEP,18.4,34.8);loose(DARKER,PLAIN,()=>k.lid(KEEP,34.84));R.crest(KEEP,34.8,{breast:.75,high:.5,merlon:3.4,gap:1.1,thick:1.7})
    const [n,e,s,w]=facesOf(KEEP);dress(n,[[32,[5],small()],[29.6,[7],small()],[23.4,[3,6],slit()],[20.6,[6.4],slit()]]);dress(s,[[31.4,[5.6],small(1.2)],[27.4,[3.6],small(1.3)],[22.4,[6],slit()],[13,[5],slit()]]);dress(e,[[31.4,[5],small()],[26.6,[5],small()],[21,[5],slit()],[14,[5],slit()]]);dress(w,[[31.4,[5],small()],[29,[2.4],slit()]])
    door(w,6.4,24.4,.5,2.1,{ink:'#2d2723'});loose('#2f3236',PLAIN,()=>{const p=(u,y,o)=>{const [x,z]=w.at(u,o);return [x,y,z]};k.beam(p(6.4,24.3,.7),p(1.4,17.6,.7),.9,.14);for(const o of [.3,1.1])k.beam(p(6.4,25.4,o),p(1.4,18.7,o),.07);block(w,5.7,7.2,24.2,24.4,1.4);for(const u of [5.7,7.2])k.beam(p(u,24.4,1.35),p(u,25.5,1.35),.07);k.beam(p(5.7,25.5,1.35),p(7.2,25.5,1.35),.07)})
  })

  /* ---- Terraces in front of the palace ---- */
  k.using(story(['Upper garden','Oberer Garten'],['Between palace and west tower lies the inner ward with terrace, garden and a covered walk along the north wall.','Zwischen Palas und Westturm liegt der innere Hof mit Terrasse, Garten und einem gedeckten Gang an der Nordmauer.']),()=>{
    yard(turned([[-13.8,-13],[-4.2,-11.4],[-6.8,0],[-14.6,-1.8]]),-1,6,'#8d9298');yard(turned([[-7,.4],[-8.6,7],[-10.4,6.6],[-9.4,0]]),-1,3.6)
    R.rampart([[-27.4,-16.2,10],[-3.8,-13.6,10]],ground,{ink:STONE,thick:1.1,sunk:2});const g=face([-3.8,-13.6],[-27.4,-16.2]).part(0,23.6,-1.1);loose('#8d857c',PLAIN,()=>{const p=(f,u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]};k.quad(p(g,0,10.2,.1),p(g,g.long,10.2,.1),p(g,g.long,9.3,-2.2),p(g,0,9.3,-2.2));k.quad(p(g,0,9.2,-2.2),p(g,g.long,9.2,-2.2),p(g,g.long,10.1,.1),p(g,0,10.1,.1))});loose('#46392f',PLAIN,()=>{for(let i=0;i<=8;i++){const [x,z]=g.at(g.long*i/8,-2);k.beam([x,ground(x,z),z],[x,9.3,z],.16)}});const o=face([-3.8,-13.6],[-27.4,-16.2]);dress(o,[[7.8,Array.from({length:9},(_,i)=>2+i*2.4),slit(.28,.8)],[4.8,[8,13,18],small(.8)]])
    loose('#ded0b4',PAVING,()=>{const y=1.45;k.lid(turned([[-21.6,-2.4],[-16.8,-2.6],[-13,1.4],[-14.6,7.6],[-18,8.6],[-24.6,6.4]]),y)});loose('#b9b2a4',PLAIN,()=>{k.cone(-18.2,1.4,1.3,1.3,1.3,1.9,14);k.cone(-18.2,1.4,.2,.14,1.9,3,8);k.cone(-18.2,1.4,.2,.7,3,3.2,10)})
    loose('#3f6135',LEAVES,()=>{for(const [x,z,r,h] of [[-28.4,-.4,4.4,10],[-14.6,8.4,1,1.6],[-10,8.8,1.2,1.8],[-24.4,-12.6,.7,2.2],[-20.4,-12.2,.7,2.2]]){const y=ground(x,z);k.cone(x,z,r*.8,r,y+h*.12,y+h*.45,10);k.cone(x,z,r,r*.25,y+h*.45,y+h,10)}})
  })
  k.using(story(['West bastion','Westbastion'],['A strong battery with a round stair turret covers the way up to the castle.','Eine starke Batterie mit rundem Treppentürmchen deckt den Aufgang zur Burg.']),()=>{
    k.solid(BASTION,-13,6.9);loose('#a29b90',PAVING,()=>k.lid(BASTION,7));R.crest(BASTION,6.9,{breast:1,high:.9,merlon:5,gap:.6,thick:.9});const fs=facesOf(BASTION);for(const f of fs)if(f.long>4){row(f,.2,f.long-.2,5,{every:.95,ink:'#a9745a',out:.2});dress(f,[[2.4,[f.long*.5],small(.9)]])}
    tower(-29,-16.6,1.75,-9,10.2,10.9,{arches:false,breast:.4,high:.5,merlon:1.5,gap:.35,thick:.4});loose(DARKER,PLAIN,()=>{for(let i=0;i<8;i++)k.solid(rect(frame(-32.6+i*.3,-15.4-i*.08,0),.32,1.4),6.9,7.2+i*.42)});door(facesOf(arc(-29,-16.6,1.78,18,378,10))[5],.55,7,.4,1.9)
  })
  k.using(story(['Round tower and inner wall','Rundturm und innere Mauer'],['A low round tower stands where the inner wall turns towards the Rhine.','Ein niedriger Rundturm steht dort, wo die innere Mauer zum Rhein umbiegt.']),()=>{
    stepped([[-31.4,-8.6,6],[-33,-4.4,5.4],[-34.4,.8,5]],{cope:null,merlon:[1.3,.55,.6]});tower(-35,3,1.85,-12,5.2,5.9,{n:16,ink:'#a9745a',every:.62,breast:.4,high:.7,merlon:.8,gap:.45})
    stepped([[-33.6,5,3.6],[-28.6,7.2,3],[-23.6,9,2.6],[-17.4,10.4,2.6],[-12.6,11.4,2.6]],{cope:null,merlon:[1.8,.7,.5]});const P=[[-14.6,12.6,1.3],[-14.4,16.6,1],[-12,19,1],[-6.6,20,1],[-1,20.6,1],[4,20.6,.8],[6.2,18.6,.8]];R.rampart(P,ground,{ink:STONE,thick:.9,sunk:3});for(let i=1;i<3;i++){const f=face(P[i-1],P[i]);row(f,0,f.long,-1,{every:.9,ink:'#a9745a',out:.18})}
    R.rampart([[-37,6.4,-1],[-33,9.4,-1.6],[-27.4,13,-2.6],[-22.4,15.4,-2.8],[-14.4,15.8,-3]],ground,{ink:DARKER,thick:.7,sunk:2.4})
    stepped([[-36.4,4.4,2.4],[-38.6,7.6,1],[-40.4,9.6,.2]],{cope:null,merlon:[1.4,.6,.5]});const f=frame(-41.2,10,40);k.solid(rect(f,2.2,2.2),-14,.4);k.using({ink:SLATES,kind:SLATE},()=>k.cone(-41.2,10,2,0,.3,3.4,4));R.rampart([[-41.4,10.4,-3],[-43,12.6,-6.4]],ground,{ink:DARKER,thick:1.4,sunk:3});loose('#2b2622',DARK,()=>{for(const g of facesOf(rect(f,2.2,2.2)))block(g,.6,1.6,-1.8,-.4,.03)})
  })
  k.using(story(['Outer ward','Vorburg'],['The outer ward on the tip of the spur is a garden today. The plan of 1914 shows a round bastion at its end.','Die Vorburg auf der Spitze des Sporns ist heute ein Garten. Der Plan von 1914 zeigt an ihrem Ende ein Rondell.']),()=>{
    const P=[[-42.6,8.8,-3.2],[-49,3.4,-3.4],[-55,-1.8,-3.6]];R.rampart(P,ground,{ink:STONE,thick:1,sunk:4});loose('#d5cdbd',PLAIN,()=>{for(const [i,n] of [[1,4],[2,4]]){const f=face(P[i-1],P[i]);for(let j=0;j<n;j++)block(f,f.long*(j+.12)/n,f.long*(j+.82)/n,P[i][2],P[i][2]+.75,.05,-.95)}})
    const Q=[[-55,-1.8,-3.8],[-57.4,-2.4,-4.4],[-59.4,-4.8,-4.8],[-59.6,-8,-4.8],[-57.6,-10.8,-4.8],[-54,-12,-4.6],[-49.6,-11,-4]];R.rampart(Q,ground,{ink:STONE,thick:.9,sunk:4});R.rampart([[-56.4,-3.8,-3.8],[-50,-8.4,-3],[-46.6,-10.4,-2.6]],ground,{ink:DARKER,thick:.6,sunk:1})
    const f=frame(-55.4,-4.6,35),r=rect(f,2.8,2.8);k.solid(r,ground(-55.4,-4.6)-1,-1.2);k.using({ink:SLATES,kind:SLATE},()=>k.cone(-55.4,-4.6,2.5,0,-1.3,2.4,4));for(const g of facesOf(r))dress(g,[[-3,[1.4],small(.9)]])
    loose('#4c7040',LEAVES,()=>{for(let i=0;i<14;i++){const a=i/14*Math.PI*2,x=-45.8+Math.sin(a)*3.4,z=-1.6+Math.cos(a)*2.4,y=ground(x,z);k.cone(x,z,.45,.5,y,y+.55,6)}});loose('#d2c8b6',PLAIN,()=>{const y=ground(-45.8,-1.6);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;k.cone(-45.8+Math.sin(a)*1.4,-1.6+Math.cos(a)*1.4,.1,.1,y,y+2.3,6)}k.cone(-45.8,-1.6,1.6,1.6,y+2.3,y+2.5,12)})
    for(let i=0;i<10;i++){const t=i/9,x=-40+t*6,z=-7.4+t*1.4,y=ground(x,z);loose('#7e776d',PLAIN,()=>k.solid(rect(frame(x,z,75),1.8,.7),y-.5,y+.12))}
  })

  /* ---- Gate terrace and the court under the keep ---- */
  k.using(story(['Gate and terrace','Tor und Terrasse'],['The inner gate lies under the terrace at the corner of the palace.','Das innere Tor liegt unter der Terrasse an der Ecke des Palas.']),()=>{
    k.solid(TERRACE,-12,5.2);loose('#b7ab98',PAVING,()=>k.lid(TERRACE,5.25));R.crest(TERRACE,5.2,{breast:.9,high:.35,merlon:4,gap:.8,thick:.4});const fs=facesOf(TERRACE);for(const f of fs)if(f.long>6)dress(f,[[1.6,[f.long*.35,f.long*.7],small(1)]]);door(fs[0].long>7?face([15.6,11.6],[13.3,20.8]):fs[1],4.4,-.8,1.3,3.6,{ink:'#2b2622',round:true})
    loose('#f2efe6',PLAIN,()=>{const f=frame(10.2,15.6,-14);k.solid(rect(f,6,6.6),8,8.12)});loose('#4a4e52',PLAIN,()=>{for(const [x,z] of rect(frame(10.2,15.6,-14),5.8,6.4))k.beam([x,5.2,z],[x,8,z],.12)})
    R.rampart([[13.4,20.4,2.4],[18,20.6,4],[23,20,4],[27,21.6,3.4],[32,23.6,2.6],[38,23.4,2]],ground,{ink:STONE,thick:.8,sunk:3});R.rampart([[43,19.4,2],[43.4,16.6,2.4],[46,14.4,3],[52,14,4]],ground,{ink:STONE,thick:.8,sunk:2})
    R.rampart([[13.8,9.6,2.6],[20,10.6,2.8],[25.4,9.6,2.6],[27,6,2.2],[26.6,1.6,2]],ground,{ink:DARKER,thick:.5,sunk:1});loose('#d9c9ad',PAVING,()=>{for(const q of [[[26.6,10],[35,4],[36.6,0],[39.6,1.6],[39.8,9],[35,11],[33,19],[24,18.6],[16,15.2],[17.6,12.4]]])k.lid(turned(q),-.72)})
    const h=rect(frame(37.6,15,8),4.4,6);k.solid(h,-2.4,1.4);loose('#7b8289',PLAIN,()=>k.lid(grow(h,.3),1.6))
  })
  k.using(story(['Rocks behind the castle','Felsen hinter der Burg'],['A crag of slate closes the court towards the hill.','Ein Schieferfelsen schließt den Hof zum Berg hin ab.']),()=>R.rampart([[27.6,-9.8,5],[25.6,-6,4],[25.2,-2.6,3]],ground,{ink:DARKER,thick:.8}))
  // Vines in rows along the slope.
  const vines=(path,rows,first,gap)=>loose('#6d7b42',LEAVES,()=>{for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),n=Math.round(f.long/5);for(let j=0;j<rows;j++)for(let q=0;q<n;q++){const at=u=>{const [x,z]=f.at(u,first+j*gap);return [x,ground(x,z)+.75,z]},u=f.long*q/n;k.beam(at(u),at(u+f.long/n*.96),.4,1.1)}}})
  vines([[-4,36],[14,41],[34,52]],5,0,2.6);vines([[17,27],[30,32],[45,40]],5,0,2.5);vines([[50,30],[66,36]],7,0,2.5)
}
const skip=[[-32,-13],[10,15],[0,5],[5,-8],[-4,-3],[16,-7],[-8,-6],[12,9],[18,1],[40,-8]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-98.7},{
  id:'gutenfels',name:['Gutenfels Castle','Burg Gutenfels'],place:['Germany','Deutschland'],spot:[7.76537,50.08775],zero:170,survey:100,office:'rp',park:80,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:TRIM,roof:['#75808a',SLATE],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>x>-62&&x<50&&z>-20&&z<24||x>-8&&x<70&&z>=24&&z<66,mini:{view:[[-14,8,0],215,15,150],foot:-20},
  soil:{uGrass:'#5d6b3b',uDry:'#7a7a4b',uSoil:'#877861',uRock:'#80776b',uTree:'#465a30',uPath:'#a99e88',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground)),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Palace, keep, battlements, windows and walls are drawn by hand after a photograph from the air, photographs of the palace, and the measured drawings by Cohausen and Ebhardt in the inventory of monuments of 1914, to about half a metre. The gatehouse and the side of the palace behind the keep are simplified, and the rooms are not shown.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Palas, Bergfried, Zinnen, Fenster und Mauern sind von Hand nach einem Foto aus der Luft, Fotografien des Palas und den Bauaufnahmen von Cohausen und Ebhardt im Denkmälerverzeichnis von 1914 gezeichnet, auf etwa einen halben Meter genau. Das Torhaus und die Seite des Palas hinter dem Bergfried sind vereinfacht, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Restored from 1889 to 1892 by Gustav Walter, privately owned.','Von 1889 bis 1892 durch Gustav Walter wiederhergestellt, in Privatbesitz.']]],
  home:[[-12,8,0],212,17,130],
  sights:[[['From the Rhine','Vom Rhein'],[-8,8,2],200,3,150],[['Palace','Palas'],[0,9,4],215,8,55],[['Keep','Bergfried'],[16,18,0],150,12,85],[['Round tower','Rundturm'],[-34,2,0],240,14,60],[['Court under the keep','Hof am Bergfried'],[24,4,8],120,22,65],[['From above','Von oben'],[-6,6,0],190,48,125]],
  story:[['The castle was built in the first half of the 13th century on a slate rock about 110 metres above the Rhine and is first named in 1261. In 1277 Count Palatine Louis II bought it. Together with Pfalzgrafenstein in the river it guarded the toll of Kaub.','Die Burg entstand in der ersten Hälfte des 13. Jahrhunderts auf einem Schieferfelsen etwa 110 Meter über dem Rhein und wird 1261 zuerst genannt. 1277 kaufte sie Pfalzgraf Ludwig II. Zusammen mit Pfalzgrafenstein im Strom sicherte sie den Zoll von Kaub.'],
    ['In 1504 it withstood the landgrave of Hesse and has been called Gutenfels since. It escaped the destruction of 1689. In 1806 it was partly pulled down on Napoleon\'s orders. The architect Gustav Walter restored it from 1889 to 1892 with restraint.','1504 hielt sie dem Landgrafen von Hessen stand und heißt seitdem Gutenfels. Der Zerstörung von 1689 entging sie. 1806 wurde sie auf Befehl Napoleons teilweise abgebrochen. Der Architekt Gustav Walter stellte sie von 1889 bis 1892 zurückhaltend wieder her.']],
  sources:[['KuLaDig: Burg Gutenfels','https://www.kuladig.de/Objektansicht/O-102294-20140905-3'],['F. Luthmer, Die Bau- und Kunstdenkmäler des Regierungsbezirks Wiesbaden V, 1914','https://commons.wikimedia.org/wiki/File:Luthmer_V_-_65_-_Kaub_Burg_Gutenfels_Palasfront.jpg']]
})
