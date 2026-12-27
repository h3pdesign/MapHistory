import {inValley} from './valley.js'
import town from './towns/sooneck.js'
import {face,facesOf,mason,side} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,DARK,frame,grow,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE} from './kit.js'

// The survey knows five plain blocks here: all is drawn by hand on the measured heights and the aerial picture, after photographs.
const STONE='#ab9779',CREAM='#c8b593',DARKER='#8f8172',CAP='#cfc39c',SLATES='#7f8d9b',TEAL='#2f6067',FRAME='#5b5550'
const story=(name,text)=>({item:{name,text}})
const KEEP=turned([[-27,-3.8],[-30.8,4],[-22.6,8.2],[-18.8,.3]]),TIPS=[[-26.8,-3.2],[-30.2,3.8],[-22.8,7.5],[-19.4,.5]]
const HOUSE=turned([[-27,-3.8],[-22.8,-11.4],[-20,-12.7],[-13.4,-11],[-8.4,-6.8],[-7.4,-4.2],[-12.2,1.2],[-18.8,.3]]),WALL=turned([[-22.4,8.2],[-21.4,10.4],[-7.4,-4.2],[-8.8,-5.8],[-20.6,6.8]])
const BASTION=turned([[-10.6,-20.4],[-6.4,-20.8],[-3.2,-17],[-6.4,-14.2],[-10.4,-16.6]]),GATE=turned([[1.2,-20.6],[4.2,-23.8],[11.6,-18.6],[9.4,-15]]),LOWER=turned([[13.2,1.8],[17.7,-1.3],[21.7,5.2],[16.5,9.8]])
const COURT=turned([[-4.4,-15],[0,-18.8],[9.4,-15.4],[17.4,-12],[20.4,-9.4],[10.4,-3.6],[1.2,-9.4]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:FRAME,roof:SLATES,metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:'#66727e',edge:'#50565c'}),B=battler(k,m,R,{stone:STONE,shade:'#5c5143',lead:'#8d979e',ground}),{row,hall,tower,stepped,flag,door,yard}=B
  const pale='#e4e0d4',w=(n,a,b,more)=>({n,w:a,h:b,gap:.16,kind:'rect',over:false,sill:false,deep:0,frame:[FRAME,.17],bars:[2,3,pale],...more}),slit=(a=.35,b=1,more)=>w(1,a,b,{bars:null,frame:[FRAME,.1],...more}),pair=(b=2.2,more)=>w(2,.72,b,{kind:'round',gap:.12,...more})
  const dress=(f,list)=>m.dress(f.part(0,f.long,.06),list),own={cope:CAP}
  // Turrets that stand on a corner and hang on small arches.
  const horn=(x,z,r,y,floor,{list=[],n=8,breast=.6,high=1.1,foot=true,cope=CAP}={})=>{const ring=arc(x,z,r,22.5,382.5,n);if(foot){k.solid(ring,y,floor);for(const f of facesOf(ring))row(f,0,f.long,y+.55,{every:f.long,out:.16});k.cone(x,z,r*.45,r*.9,y-1.2,y+.02,14)}hall(ring,floor-.6,floor,floor+.3,{arches:false,breast,high,merlon:.8,gap:.55,thick:.32,cope});for(const [b,h] of list)dress(front(ring,b),[[h,[r*.383],slit(.42,.8)]])}

  /* ---- The keep ---- */
  k.using(story(['Keep','Bergfried'],['The square keep rises over the palace with a turret on each corner. The side of the hill still shows its old plaster.','Der quadratische Bergfried überragt den Palas mit einem Türmchen an jeder Ecke. Zur Bergseite trägt er noch alten Putz.']),()=>{
    hall(KEEP,12,44.7,45.6,{out:.4,every:.95,breast:.75,high:1,merlon:1.2,gap:.75,...own});for(const [x,z] of TIPS)horn(x,z,1.75,42,48.8,{list:[[90,46.4],[0,46.4],[180,46.4],[270,46.4]]})
    const sw=face([-30.8,4],[-22.6,8.2]),se=face([-22.6,8.2],[-18.8,.3]),nw=face([-27,-3.8],[-30.8,4]),ne=face([-18.8,.3],[-27,-3.8])
    k.using({ink:CREAM,kind:PLASTER,loose:true},()=>{for(const f of [sw,nw])block(f,.05,f.long-.05,16,44.1,.05);for(const f of [se,ne])block(f,.05,f.long-.05,37.4,44.1,.05)})
    const q=f=>f.part(0,f.long,.05);dress(q(se),[[39.7,[4.9],w(1,1,2.3,{bars:[2,4,pale]})],[34.8,[4.9],w(1,1,2.1,{bars:[2,4,pale]})]]);door(se,4.7,28.4,.62,3.2,{ink:TEAL,edge:FRAME});dress(q(ne),[[39.7,[4.4],w(1,1,2.3,{bars:[2,4,pale]})],[35.2,[4.4],w(1,1,1.7)]]);k.using({ink:'#a4604a',kind:PLAIN},()=>block(ne,3.2,5.6,33.4,34.7,.9,-.05,.5))
    dress(q(sw),[[40.6,[2.4],slit()],[38,[4.6],slit(.4,.8)],[36.4,[6.2],slit(.4,.8)],[31.6,[6.2],slit(.6,1.2)],[27.4,[4.6],w(1,1.05,2,{bars:[2,4,pale]})],[23.8,[4.6],w(1,.95,1.4)]]);dress(q(nw),[[38,[4.4],slit()],[30,[4.4],slit()],[22,[4.4],slit()]])
    flag(-24.8,2.2,45.8,11.6)
  })

  /* ---- The palace around the keep ---- */
  k.using(story(['Palace','Palas'],['The house is wrapped around the keep. Its rooms were furnished as a hunting seat for the king and his brothers.','Das Wohnhaus legt sich um den Bergfried. Seine Räume waren als Jagdsitz für den König und seine Brüder eingerichtet.']),()=>{
    hall(HOUSE,2,26.8,27.6,{out:.36,every:.92,breast:.85,high:1,merlon:1.25,gap:.7,...own});hall(WALL,6,26.8,27.6,{out:.36,every:.92,breast:.8,high:1,merlon:1.7,gap:.8,thick:.4,...own})
    k.using({ink:'#74808c',kind:SLATE},()=>{const t=[-17,29.9,-4.4],p=turned(grow(HOUSE,-1.4)).map(([x,z])=>[x,28,z]);p.forEach((a,i)=>R.up([a,p[(i+1)%p.length],t]))});loose('#c5d0d8',PLAIN,()=>{for(const [x,z] of [[-24,-4.4],[-21,-10.4],[-13.8,-9.4],[-9.4,-4.6],[-13,-.4]])k.beam([x,28.1,z],[-17,29.98,-4.4],.3,.06)})
    horn(-8.9,-5.2,2.05,22.8,30.6,{list:[[45,28.2],[135,28.2]]});k.solid(arc(-8.9,-5.2,1.95,0,360,20),4,23);horn(-21.6,-11,2,23.2,30.6,{list:[[0,28.2],[45,28.2]]});k.solid(arc(-21.6,-11,1.9,0,360,20),6,23.4);horn(-21.5,9,1.55,24.6,30.2,{list:[[180,28.2]]})
    hall(arc(-16.2,1.1,1.9,22.5,382.5,8),12,29.4,29.7,{arches:false,breast:.4,high:.9,merlon:.8,gap:.55,thick:.3,...own});k.using({ink:'#a9c4d2',kind:PLAIN},()=>k.cone(-16.2,1.1,1.4,.1,29.8,30.7,10))
    const s=face([-21.4,10.4],[-7.4,-4.2]),e=face([-8.4,-6.8],[-13.4,-11]),n=face([-13.4,-11],[-20,-12.7]),o=face([-22.8,-11.4],[-27,-3.8])
    dress(s,[[22.3,[10],w(1,.6,1.4)],[22,[12.6,16],w(1,.95,2.1,{kind:'round',bars:[3,4,pale]})],[19.6,[10],w(1,.6,1.3)],[17.4,[12.6],w(1,.95,2.1,{bars:[3,4,pale]})],[16.6,[10],w(1,.6,1.3)]]);door(s,4,16.8,1,3.1,{ink:'#3f4d4c',edge:STONE})
    dress(e,[[22.3,[3.6],pair()],[17.6,[2,5],pair()]]);door(e,2.2,12.6,.6,2.2,{ink:TEAL,edge:FRAME});dress(n,[[22.3,[1.7],pair()],[22.3,[5.4],w(1,.9,2.2,{kind:'round'})],[17.6,[1.7],pair()],[17.6,[5.4],w(1,.9,2.2,{kind:'round'})],[13,[5.4],w(1,.9,1.7,{kind:'round'})]]);dress(o,[[22.3,[2.6,6],w(1,.9,2.1)],[17.6,[2.6,6],w(1,.9,2.1)]])
    for(const [x,z] of [[-19.4,-8.6],[-12.2,-7.6],[-11.4,-2],[-23.4,-5.6],[-15,-6.6]])m.chimney(x,z,45,27.6,31,{l:.75,w:.65,flues:0,hat:false,ink:'#a5614c',box:1})
    loose('#6f7f86',PLAIN,()=>k.beam([-21,14.2,11.8],[-20,19.4,9.4],1.2,.2))
  })
  k.using(story(['Lawn below the keep','Rasenplatz am Bergfried'],['A small lawn behind a low wall on the side of the hill.','Ein kleiner Rasenplatz hinter einer niedrigen Mauer auf der Bergseite.']),()=>{
    const P=[[-30.8,3.6],[-32.8,7.8],[-22.8,11.2],[-21.6,9.2]];R.rampart(P.map(([x,z])=>[x,z,17.3]),ground,{ink:STONE,thick:.7});loose('#ddd2b8',PLAIN,()=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]);block(f,-.1,f.long+.1,17.3,17.5,.12,-.8)}})
  })

  /* ---- Gate, service house and the walk to the round turret ---- */
  k.using(story(['Gate','Tor'],['The gate lies between the service house and a curved wall with a turret. The road from the forest ends here.','Das Tor liegt zwischen dem Wirtschaftsbau und einer geschwungenen Mauer mit Türmchen. Hier endet der Weg aus dem Wald.']),()=>{
    hall(BASTION,-2,11.8,12.4,{every:.9,out:.3,breast:.6,high:.85,...own});horn(-9.4,-19.6,1.7,9.6,13.8,{list:[[0,12.2],[315,12.2]]});stepped([[-10.4,-17,13.2],[-13.4,-14.2,13.8],[-15.8,-12.6,14.4]],{cope:CAP})
    const a=[-6.4,-20.8],b=[1.4,-20.4];R.rampart([[...a,11.4],[...b,10]],ground,{ink:STONE,thick:1.3,merlon:[1.1,.7,.8]});const f=face(b,a);row(f,0,f.long,9.6,{every:.9});door(f,2,ground(...f.at(2,1)),1.35,5,{ink:'#33424a',edge:DARKER})
    hall(GATE,-10,8.4,9,{every:.8,out:.24,breast:.5,high:.8,merlon:.95,gap:.6,...own});horn(4.3,-23.1,1.05,7.6,11.8,{n:8,high:.8,breast:.4});m.chimney(9.4,-18,-35,9,12.4,{l:.6,w:.6,flues:0,hat:false,ink:'#a5614c',box:1})
    const n=face([11.6,-18.6],[4.2,-23.8]),o=face([4.2,-23.8],[1.2,-20.6]);dress(n,[[4.4,[5.6],w(2,.62,1.6,{gap:.12})],[.6,[5.6],w(1,.85,1.8,{kind:'pointed'})],[4.8,[1,2.1,3.2],slit(.45,.6)],[.4,[1.6],w(1,.6,1.2)]]);dress(o,[[4.4,[1.2,3],w(1,.6,1.5)]])
    // The north wall carries the walk on arches towards the court.
    const N=turned([[1.2,-20.6],[18.4,-12.9],[17.2,-10.4],[1,-17.8]]);k.solid(N,-6,8.6);loose('#b9ab93',PAVING,()=>k.lid(N,8.65));k.parapet([[1.4,-20.4],[18.6,-12.8]].reverse(),8.6,{closed:false,thick:.5,breast:.85,high:.95,merlon:1.5,gap:.85,loops:false,cope:CAP})
    const c=face([1,-17.8],[17.2,-10.4]);row(c,0,c.long,8.6,{every:.95});for(const [u,ink] of [[2,TEAL],[4.6,TEAL],[6.6,'#2b2724']])door(c,u,3.6,.62,2.3,{ink,edge:DARKER,round:true});door(c,13.2,3.8,1.3,2.9,{ink:'#5e3b2c',edge:'#b0674e',round:true})
    const x=face([18.4,-12.9],[11.6,-16]);loose('#a4604a',PLAIN,()=>{block(x,1.6,5.2,2.6,3.7,.95,-.05,.6);arch(x,3.4,3.7,4.3,1.5,.24,.12,10)});dress(x,[[3.9,[3.4],w(3,.62,1.7,{kind:'round',gap:.14,bars:null})]])
    const T=[19.7,-11];k.solid(arc(...T,1.35,22.5,382.5,8),-6,9.6);for(const y of [9.6,13])for(const f of facesOf(arc(...T,1.35,22.5,382.5,8)))row(f,0,f.long,y,{every:f.long,out:.18});tower(...T,1.45,9.4,13.2,13.5,{n:8,turn:22.5,arches:false,breast:.3,high:.8,merlon:.6,gap:.4,cope:CAP});k.cone(...T,1.2,.2,13.5,14,8)
    yard(COURT,-3,4);loose('#7c8c54',LEAVES,()=>{for(const [x,z,r] of [[5.6,-10.8,1],[-2,-14.6,.9],[-3.4,-11.6,1.1],[-6.4,-9.6,1.2]]){const y=Math.max(4,ground(x,z));k.cone(x,z,r*.6,r,y,y+r,8);k.cone(x,z,r,r*.2,y+r,y+r*1.8,8)}})
    for(let i=0;i<14;i++){const t=i/13;k.solid(rect(frame(-1.6-t*3.4,-15.4+t*.6,-55),1.6,.6),2,4.3+t*7.4)}
  })

  /* ---- Walls on both sides of the zigzag way ---- */
  k.using(story(['Upper wall','Obere Mauer'],['The wall climbs in steps from the court to the door of the palace.','Die Mauer steigt in Stufen vom Hof zur Tür des Palas hinauf.']),()=>{
    stepped([[-17.2,11,16.4],[-12,6.9,14.2],[-9,4.2,12.8],[-4.4,-.4,10],[.4,-8.8,8.6]]);stepped([[-19.8,8,17.4],[-17.2,11,16.4]]);stepped([[.6,-9,8],[4.6,-6.2,6.8],[10.2,-2.4,5.2]],{thick:.6,merlon:[5,.02,.05]});const f=face([-17.2,11],[-12,6.9]);loose('#2b2622',DARK,()=>k.polygon([[4.1,8.6],[6.3,8.6],[6.3,11],[5.9,11.8],[5.2,12.1],[4.5,11.8],[4.1,11]].map(([u,y])=>{const [x,z]=f.at(u,.05);return [x,y,z]})));arch(f,5.2,8.6,11,1.1,.24,.1,8)
    stepped([[10.4,-3.2,5.4],[13.8,1.4,5.2]],{thick:.7,merlon:[5,.02,.05]});stepped([[20.2,-9.2,5.4],[15.4,-7.2,5.4],[13.4,-6.2,5.4],[10.4,-3.8,5.4]],{thick:.8,merlon:[4,.02,.1]})
    R.rampart([[-7.4,6.8,3.9],[-2,2.2,3.4],[3,-1.2,2.9],[8,-3,2.7]],ground,{ink:DARKER,thick:.45,sunk:.9});R.rampart([[-3.4,14,-2.2],[0,8.6,-1.2],[4.4,3.2,.3],[7,1.2,.6]],ground,{ink:DARKER,thick:.45,sunk:.9});R.rampart([[9.8,14.4,-6],[14,9.4,-5.2]],ground,{ink:DARKER,thick:.45,sunk:.9})
  })
  k.using(story(['Lower tower','Unterer Turm'],['The tower on the edge of the rock is the last of the old towers of the outer castle.','Der Turm am Rand des Felsens ist der letzte der alten Türme der Vorburg.']),()=>{
    hall(LOWER,-24,5.4,6,{out:.3,every:.82,breast:.5,high:.85,merlon:1.15,gap:.65,cope:SLATES,lid:'#a08582'});hall(arc(11.9,3.7,1.7,22.5,382.5,8),-12,8.6,9,{out:.18,every:1.3,breast:.35,high:.75,merlon:.7,gap:.5,thick:.3,cope:SLATES});k.using({ink:'#a9c4d2',kind:PLAIN},()=>k.cone(11.9,3.7,1.35,.1,9.1,10.1,10))
    const a=face([13.2,1.8],[16.5,9.8]),b=face([16.5,9.8],[21.7,5.2]),c=face([21.7,5.2],[17.7,-1.3]),two=w(2,.62,1.9,{gap:.1,bars:[2,3,pale]});dress(a,[[2,[4.4],two],[-1.8,[4.4],two],[-6.2,[4.4],w(1,.75,1.6,{kind:'pointed'})]]);dress(b,[[2,[2,5],w(1,.95,1.9)],[-1.8,[2,5],w(1,.95,1.9)],[-6.4,[2],w(1,.75,1.6,{kind:'pointed'})]]);door(b,4.2,-8,.55,2.6,{ink:'#2b2724',edge:DARKER});dress(c,[[2,[2.2,5.4],w(1,.95,1.9)],[-1.8,[3.8],w(1,.95,1.9)]])
    const t=front(arc(11.9,3.7,1.7,22.5,382.5,8),225);dress(t,[[-1.6,[.65],slit()],[3.4,[.65],slit()]]);door(front(arc(11.9,3.7,1.7,22.5,382.5,8),180),.65,-7.6,.45,2.1,{ink:TEAL,edge:DARKER});door(front(arc(11.9,3.7,1.7,22.5,382.5,8),315),.65,5.4,.42,1.9,{ink:TEAL,edge:DARKER});m.chimney(16.2,6.6,30,6,8.4,{l:.6,w:.6,flues:0,hat:false,ink:'#8c8074',box:1})
  })
  k.using(story(['Bastion with pergola','Bastion mit Pergola'],['The round bastion looks up and down the Rhine.','Die runde Bastion blickt den Rhein hinauf und hinab.']),()=>{
    const P=[[20.8,-16.6],[22.6,-19.6],[24.6,-21.2],[27,-21.9],[29.6,-21.4],[31.8,-19.6],[32.8,-16.8],[31.4,-14],[29.4,-11.4]].reverse();R.rampart(P.map(([x,z])=>[x,z,-2.6]),ground,{ink:STONE,thick:1,sunk:3,merlon:[2,.35,.5]});for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]);row(f,0,f.long,-6.2,{every:.95,out:.22})}
    R.rampart([[29,-10.4,-.2],[25.4,-7.2,.2],[23.2,-4,.4],[20.2,-1.2,.6]],ground,{ink:STONE,thick:.8,sunk:3});stepped([[29,-10.4,.2],[25.4,-7.2,.4],[23.2,-4,.6],[20.4,-1,.8]],{merlon:[4,.02,.1]});R.rampart([[29.4,-11.4,-2.6],[29,-10.4,.2]],ground,{ink:STONE,thick:.8,sunk:3})
    R.rampart([[21.6,5,-5.4],[25,2.4,-5.4],[25,-1,-5.4],[23.4,-3,-5.4]],ground,{ink:STONE,thick:.6,sunk:2})
    loose('#9fb3bf',PLAIN,()=>{const y=ground(27.6,-17);for(const [r,n] of [[3.4,8],[1.6,4]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=27.6+Math.sin(a)*r,z=-17+Math.cos(a)*r;k.beam([x,y-.2,z],[x,y+2.7,z],.12);if(r>2){k.beam([27.6,y+2.8,-17],[x+Math.sin(a)*.5,y+2.8,z+Math.cos(a)*.5],.14);const b=(i+1)/n*Math.PI*2;k.beam([x,y+2.7,z],[27.6+Math.sin(b)*r,y+2.7,-17+Math.cos(b)*r],.12)}}})
    loose('#6f6a63',PLAIN,()=>k.beam([22.8,-4,-8.2],[22.8,.8,-8.2],.7))
  })
  k.using(story(['Lower garden','Unterer Garten'],['A way in bends leads down between hedges to a terrace on the rock.','Ein Weg in Kehren führt zwischen Hecken hinab zu einer Terrasse auf dem Felsen.']),()=>{
    stepped([[-16.8,11.4,12],[-13,14,8],[-8.8,17.6,1.6]],{cope:null,merlon:[2,.6,.5]});stepped([[-8.8,17.6,1.2],[-6.4,16.2,1.2],[0,19.6,-.4],[4,21,-1.4],[7.6,22.2,-2.4]],{cope:null});R.rampart([[9.4,21.8,-7.4],[11.6,19.6,-7.2],[13.8,16.4,-7],[16.4,10,-6.8]],ground,{ink:STONE,thick:.7,sunk:3});for(let i=0;i<9;i++)block(face([9.4,21.8],[16.4,10]),i*1.5,i*1.5+1.6,-14.5,-7.6,.25+i%2*.12)
    const T=[8.5,22.2],r=arc(...T,1.35,22.5,382.5,8);k.solid(r,-22,-2.8);for(const f of facesOf(r))row(f,0,f.long,-2.6,{every:f.long,out:.14});tower(...T,1.42,-3.2,-2.6,-2.2,{n:8,turn:22.5,arches:false,breast:.3,high:.7,merlon:.6,gap:.4});dress(front(r,200),[[-6,[.5],slit()]])
    loose('#eee9dd',PLAIN,()=>{const y=ground(11,15.4);k.solid(rect(frame(11.2,14.6,30),5.4,2.8),y+2,y+2.2);for(const [a,b] of [[-2.6,-1.3],[2.6,-1.3],[2.6,1.3],[-2.6,1.3]]){const c=.52;k.beam([11.2+a*c-b*.85,y,14.6-a*.85-b*c],[11.2+a*c-b*.85,y+2,14.6-a*.85-b*c],.1)}})
    loose('#5f7a41',LEAVES,()=>{for(const [x,z,r] of [[7,3.4,2.2],[6.4,9,1.6],[8.8,9.6,1.8],[4.6,17.2,2],[-1.4,16.4,1.6],[-5.4,13,1.2],[3,-3.6,1.6],[-1.4,4.6,1.3],[-4.6,7.4,1.2]]){const y=ground(x,z);k.cone(x,z,r*.7,r,y,y+r*.7,9);k.cone(x,z,r,r*.3,y+r*.7,y+r*1.5,9)}})
  })
}
const skip=[[-6,-17],[-18,-5],[-14,-9],[-10,-6],[-22,-6],[7,-20],[-25,-1],[8,-22]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-136.1},{
  id:'sooneck',name:['Sooneck Castle','Burg Sooneck'],place:['Germany','Deutschland'],spot:[7.82493,50.01943],zero:210,survey:80,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:FRAME,roof:['#74808c',SLATE],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>x>-34&&x<34&&z>-26&&z<24||x>-46&&x<2&&z>-46&&z<-20,mini:{view:[[-6,15,0],150,12,145],foot:-22},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#94836c',uTree:'#465a30',uPath:'#a99e88',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground)),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Keep, palace, turrets, battlements, windows and walls are drawn by hand after photographs from the Rhine side, the forest side and the air, to about half a metre. The west side towards the hill and the small inner yard are estimated, and the rooms are not shown.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Bergfried, Palas, Türmchen, Zinnen, Fenster und Mauern sind von Hand nach Fotografien von der Rheinseite, der Waldseite und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Die Westseite zum Berg und der kleine innere Hof sind geschätzt, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Rebuilt from 1843 to 1861 as a hunting seat of the Prussian royal family.','Von 1843 bis 1861 als Jagdsitz der preußischen Königsfamilie wieder aufgebaut.']]],
  home:[[-6,18,0],152,12,130],
  sights:[[['From the Rhine','Vom Rhein'],[-2,12,0],60,2,150],[['Keep and palace','Bergfried und Palas'],[-18,26,0],140,10,75],[['Gate','Tor'],[0,7,-18],10,8,55],[['Lower tower','Unterer Turm'],[15,-1,4],160,12,50],[['Bastion','Bastion'],[25,-2,-13],95,14,60],[['From above','Von oben'],[-6,8,-1],195,46,115]],
  story:[['The castle stands on a spur of the Soonwald high over the Rhine. Its keepers lived as robber knights; in 1282 King Rudolf of Habsburg took and destroyed it, and he forbade its rebuilding. In 1346 the knight Johann Marschall of Waldeck received it from Mainz and built it anew.','Die Burg steht auf einem Ausläufer des Soonwalds hoch über dem Rhein. Ihre Vögte lebten als Raubritter; 1282 eroberte und zerstörte sie König Rudolf von Habsburg und verbot den Wiederaufbau. 1346 erhielt sie der Ritter Johann Marschall von Waldeck von Mainz zu Lehen und baute sie neu auf.'],
    ['French troops burned it in 1689. In 1834 Crown Prince Frederick William of Prussia and his brothers bought the ruin, and the fortress engineer Karl Schnitzler rebuilt it from 1843 to 1861 as a hunting castle. Today it belongs to the state of Rhineland-Palatinate and can be visited.','1689 brannten französische Truppen sie nieder. 1834 kauften der preußische Kronprinz Friedrich Wilhelm und seine Brüder die Ruine, und der Festungsbaumeister Karl Schnitzler baute sie von 1843 bis 1861 als Jagdschloss wieder auf. Heute gehört sie dem Land Rheinland-Pfalz und kann besichtigt werden.']],
  sources:[['Burgenwelt: Burg Sooneck','https://www.burgenwelt.org/deutschland/sooneck/burgenwelt-sooneck-deutschland.pdf']]
})
