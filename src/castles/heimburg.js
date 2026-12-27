import {inValley} from './valley.js'
import town from './towns/heimburg.js'
import {face,facesOf,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,frame,grow,LEAVES,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// The Heimburg above Niederheimbach, also called Hohneck. All walls and houses are drawn by hand on the measured heights, after photographs from the hills, the river and the air.
const STONE='#998d7c',PALE='#aa9e8c',TRIM='#a08a70',ROOF='#4c535d',FRAME='#d3bd94',WHITE='#eeece6'
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z]
const KEEP=[10,19.2],ROUND=[-10.6,-9.4]
const RHINE=turned([[16.1,-9.9],[22.6,-13.2],[31.9,.1],[20.5,-2.4]]),SOUTH=turned([[20.5,-2.4],[31.9,.1],[30.1,3.9],[20.7,13.4],[16.2,16.6],[11.4,7]])
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:ROOF,metal:'#3e4247'}),{block,loose}=m,R=roofer(k,m,{ink:ROOF,edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:TRIM,shade:'#51473c',lead:'#c9cbc8',ground})
  const w=(a,b,more)=>({n:1,w:a,h:b,gap:.16,kind:'rect',over:false,sill:false,deep:0,frame:[FRAME,.2],bars:[2,2,FRAME],...more}),slit=(a=.24,b=1.3)=>w(a,b,{frame:[PALE,.08],bars:null}),dress=(f,list,out=.05)=>m.dress(f.part(0,f.long,out),list)
  const ivy=(f,u,wide,y0,y1,ink='#4d6330')=>S.patches((a,b)=>P(f.at(u+(a-.5)*wide,.07),y0+(y1-y0)*b),Math.ceil(wide/.55),Math.ceil((y1-y0)/.6),(a,b)=>1.05-1.1*Math.abs(a-.5)-.55*b,{ink,kind:LEAVES,seed:Math.round(u*7)})

  k.using(story(['Keep','Bergfried'],['The southern of the two round towers was raised to a tall keep of about 25 metres. It looks plain because its battlements are gone.','Der südliche der beiden Rundtürme wurde zum hohen Bergfried von etwa 25 Metern ausgebaut. Er wirkt schlicht, weil ihm die Zinnen fehlen.']),()=>{
    const [x,z]=KEEP,r=y=>5.95-(y-2)*.008;k.cone(x,z,r(0),r(29.6),0,29.6,32);const ring=arc(x,z,r(29.6),0,360,32),lip=arc(x,z,5.2,0,360,32);k.band(ring,0,k.lengthOf(ring),-.55,.02,29.5,30.4);loose('#a59a89',PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.6,.07,30.36,30.5));loose(WHITE,PLAIN,()=>k.lid(lip,29.75))
    // The slanting hatch over the stairs, frames of an old sign and the flagpole.
    loose('#565e66',PLAIN,()=>{const f=frame(9.4,17.6,70);k.solid(rect(f,3.4,1.7),29.7,31.6);k.solid(rect(frame(8.8,17.4,70),1.8,1.7),31.5,33)});loose('#4b4742',PLAIN,()=>{const a=arc(x,z,5.3,95,190,5);for(let i=0;i<a.length;i++){k.beam(P(a[i],30.3),P(a[i],31.7),.08);if(i){k.beam(P(a[i-1],31.7),P(a[i],31.7),.08);k.beam(P(a[i-1],31),P(a[i],31),.06)}}});loose('#dedfdc',PLAIN,()=>k.cone(x-.6,z+.5,.08,.05,29.7,37,6))
    const side=b=>front(ring,b);for(const [b,y,h] of [[20,22.4,1.4],[110,12,1.2],[110,20.5,1.2],[200,16.4,1.2],[265,24,1.2]]){const f=side(b);dress(f,[[y,[f.long/2],slit(.26,h)]])}const f=side(52);loose('#6c6a64',PLAIN,()=>block(f,.5,.64,4,28.6,.12));
  })
  k.using(story(['Shield wall','Schildmauer'],['The mighty wall towards the hill links the two round towers. A walk with broad merlons runs along its top.','Die mächtige Mauer zum Berg verbindet die beiden Rundtürme. Oben läuft ein Wehrgang mit breiten Zinnen.']),()=>{
    const out=[[-12.3,-5.4],[-11.8,-2.5],[-9.6,3.1],[-7,8.6],[-2.5,15.3],[4.4,20.6]],inn=[[-8.3,-5],[-8,-2],[-6.6,1.6],[-3.6,6.4],[.6,11.4],[5.4,14.4]],top=[15.3,15.4,15.5,15.8,16.2,16.8];k.solid(turned([...out,...[...inn].reverse()]),0,15);loose('#9b9689',PLAIN,()=>k.lid(turned([...out,...[...inn].reverse()]),15.05))
    S.stepped(out.map((q,i)=>[...q,top[i]]),{thick:.7,merlon:[1.55,.75,.8],cope:'#7d7364'});R.rampart([...inn].reverse().map(q=>[...q,15.9]),()=>12,{thick:.35,ink:STONE,sunk:0});const f=face([-9.6,3.1],[-7,8.6]),g=face([-7,8.6],[-2.5,15.3]),h=face([-11.8,-2.5],[-9.6,3.1]);dress(h,[[9.4,[3],slit()]]);dress(g,[[9.6,[4],slit()]]);ivy(h,2.6,5,2.6,13.6);ivy(g,5.6,5,2.6,15);ivy(face([-2.5,15.3],[4.4,20.6]),4,7.6,2.6,16,'#566d36')
    // Two garages before the wall, with a small row of merlons of their own.
    for(const [e,u0,u1] of [[f,.6,6],[g,.4,3.6]]){S.lump(e,u0,u1,1.8,6.4,1.1,-.2);const q=e.part(u0,u1,1.1);S.row(q,.1,u1-u0-.1,6.2,{every:.6,out:.16});loose(TRIM,RUBBLE,()=>{for(let u=.1;u<u1-u0-.4;u+=1.15)S.lump(q,u,u+.68,6.35,6.95,.1,-.35)});S.door(q,(u1-u0)/2,Math.max(2.9,ground(...q.at((u1-u0)/2,.4))),1.05,2.4,{ink:'#4a4540',edge:PALE})}
    // The stair on the inner side that climbs to the door of the keep.
    S.stepped([[3.4,14.6,17],[4.6,16.4,18.6],[5.6,17.6,20.6]],{thick:.6,merlon:[.8,.3,.5],cope:null})
  })
  k.using(story(['North-western tower','Nordwestlicher Turm'],['This round tower guards the corner above the gate path. Its top is a terrace with a flagpole today.','Dieser Rundturm bewacht die Ecke über dem Torweg. Oben trägt er heute eine Terrasse mit Fahnenmast.']),()=>{
    const [x,z]=ROUND,r=arc(x,z,4.1,0,360,26);k.solid(r,-1,15.4);loose('#8f9a63',PLAIN,()=>k.lid(grow(r,-.4),15.45));k.band(r,0,k.lengthOf(r),-.45,0,15.3,16.2);loose(PALE,PLAIN,()=>k.band(r,0,k.lengthOf(r),-.5,.06,16.15,16.32));loose('#dedfdc',PLAIN,()=>k.cone(x-1.6,z+1.4,.08,.05,15.4,24.5,6));const f=front(r,265);dress(f,[[8.6,[f.long/2],slit()]]);k.cone(x-.4,z,4.5,4.15,-1,4.6,26)
  })
  k.using(story(['North wall','Nordmauer'],['The wall above the village ends at the gate. Its merlons sit on a slanting cap.','Die Mauer über dem Dorf endet am Tor. Ihre Zinnen tragen schräge Deckplatten.']),()=>{
    const a=[7.3,-19.4],b=[1.6,-18.6],c=[-9.5,-13.3];k.solid(turned([a,b,c,[-7,-11.2],[1.6,-15.5],[7.6,-17.4]]),-1,15);S.stepped([[...a,16.9],[...b,16.6],[...c,15.7]],{thick:.7,merlon:[1.5,.75,.85],cope:'#7d7364'});R.rampart([[-7,-11.2,15.8],[1.6,-15.5,15.8],[7.6,-17.4,15.8]],()=>12,{thick:.35,ink:STONE,sunk:0});const f=face(b,c);dress(f,[[8,[4,9],slit()]]);ivy(f,2.4,4.6,3,14.4)
  })
  k.using(story(['Gate','Tor'],['A walled ramp climbs under the northern wall to the arched gate. The slender turret behind it carries a small crown of merlons.','Unter der Nordmauer steigt eine Rampe zum rundbogigen Tor. Das schlanke Türmchen dahinter trägt einen kleinen Zinnenkranz.']),()=>{
    const G=turned([[3.6,-19.2],[4,-24.8],[9.2,-24.6],[9.4,-19.4]]),f=front(G,265);k.solid(G,-2,12.4);for(const e of facesOf(G)){S.row(e,.1,e.long-.1,12.6,{every:.62,out:.2});S.lump(e,0,e.long,12.4,13.1,.22,-.4);for(let u=.05;u<e.long-.5;u+=1.35)S.lump(e,u,u+.85,13,13.85,.22,-.35)}S.door(f,f.long/2+.3,Math.max(4.6,ground(...f.at(f.long/2,.6))),1.25,3.4,{ink:'#7e3f2c',edge:PALE});dress(f,[[9.6,[2.8],w(.7,1.1)]]);const n=front(G,0);dress(n,[[8.6,[2.6],w(.9,1.3)]])
    S.tower(8.4,-19.2,1.45,8,20.8,21.4,{n:8,turn:22.5,every:.5,out:.2,breast:.35,high:.8,merlon:.62,gap:.42,thick:.28,lid:'#8b8f90'});const r=arc(8.4,-19.2,1.45,22.5,382.5,8);for(const b of [270,90])dress(front(r,b),[[17.6,[.55],slit(.2,1)]]);loose('#dedfdc',PLAIN,()=>k.cone(8.4,-19.2,.06,.04,21.4,27.5,6))
    R.rampart([[-17,-11.6,4.6],[-13,-16.6,5],[-6,-20.6,5.4],[3.6,-24.4,6.2]],ground,{ink:PALE,thick:.6,sunk:3})
  })
  k.using(story(['Rhine wing','Rheinflügel'],['This house with its great hall was put up over the medieval cellar in 1866 to 1868. Its front with small arches and merlons looks down on the river.','Dieses Haus mit seinem Rittersaal entstand 1866 bis 1868 über dem mittelalterlichen Keller. Seine Front mit Bogenfries und Zinnen blickt auf den Fluss.']),()=>{
    S.hall(RHINE,4,15.6,16.4,{arches:f=>f.long>4,every:.8,out:.24,breast:.35,high:.85,merlon:2.1,gap:.8,thick:.45,cope:TRIM});const f=front(RHINE,55),n=front(RHINE,335),o=front(RHINE,232),big=w(1.75,1.9),tall=w(1.75,2.9)
    dress(f,[[12.9,[2.7,8,13.4],big],[8.6,[13.4],tall],[9.2,[8],w(1.9,2.3)]]);dress(n,[[12.9,[2,5.2],w(1,1.8)],[9.2,[2,5.2],w(1,1.9)]]);dress(o,[[13,[2,5],w(.95,1.6,{frame:[WHITE,.12]})],[9.4,[2,5],w(.95,1.7,{frame:[WHITE,.12]})]])
    // The bay on the terrace under its light roof.
    const u=2.7;S.lump(f,u-1.35,u+1.35,7.4,11.9,1.1,-.1);dress(f.part(u-1.35,u+1.35,1.1),[[9.2,[1.35],w(1.7,2.2)]]);loose(WHITE,PLAIN,()=>S.lump(f,u-1.6,u+1.6,11.9,12.1,1.5,0))
    R.slates(grow(RHINE,-.75),16.6,[[20.6,-8.6,18.8],[25.4,-1.8,19.4]],{over:.05});const c=[22.6,-12.4],q=rect(frame(...c,55),1.6,1.6);S.hall(turned(q),6,16.6,17.2,{arches:true,every:.5,out:.18,breast:.25,high:.75,merlon:.7,gap:.4,thick:.3})
  })
  k.using(story(['Middle wing','Mittelbau'],['The wine merchant Eduard Rabeneck added this wing after 1882. The old outer wall towards the south-east keeps its rough stones, with small balconies set into it.','Der Weinhändler Eduard Rabeneck fügte diesen Flügel nach 1882 an. Die alte Außenmauer im Südosten behielt ihre rauen Steine, darin sitzen kleine Balkone.']),()=>{
    S.hall(SOUTH,1,17.2,17.8,{arches:f=>f.n[0]<-.2&&f.long>4,every:.8,out:.2,breast:.3,high:.8,merlon:1.5,gap:.75,thick:.45,cope:TRIM});R.slates(grow(SOUTH,-.75),17.9,[[25.2,1.2,20.2],[16.6,11,20.4]],{over:.05})
    const e=front(SOUTH,136),h=front(SOUTH,115),o=front(SOUTH,316),s=front(SOUTH,205),bal=(f,u,y)=>{k.using({ink:PALE},()=>{S.lump(f,u-.85,u+.85,y-.3,y,1,-.1);S.lump(f,u-.85,u+.85,y,y+.85,1,.82);for(const o of [-1,1])S.lump(f,u+o*.77-.08,u+o*.77+.08,y,y+.85,.9,-.1);for(const o of [-.5,.5])S.lump(f,u+o-.13,u+o+.13,y-.8,y-.28,.55,-.1)});m.dress(f.part(0,f.long,.05),[[y+.1,[u],w(.95,2)]])}
    bal(e,2.4,13);bal(e,2.4,9);bal(h,2,8.6);dress(e,[[13.4,[6.4,10],slit(.4,1.4)],[9.4,[6,10.4],slit(.4,1.4)],[5.4,[4,9],slit(.3,.9)]]);dress(o,[[14.4,[2,4.8,8,11],w(1,1.6,{frame:[WHITE,.12],bars:[2,3,WHITE]})],[10,[2,4.8,11],w(1,1.8,{frame:[WHITE,.12],bars:[2,3,WHITE]})]]);S.door(o,8,8.3,.7,2.5,{ink:'#4a3627',edge:PALE});if(s)dress(s,[[14.2,[s.long/2],slit(.4,1.2)]])
    // Square turret on the corner between the wings, and chimneys.
    S.hall(turned(rect(frame(31,2,30),2.1,2.1)),2,20.2,20.8,{every:.52,out:.2,breast:.3,high:.85,merlon:.72,gap:.45,thick:.3,lid:'#8b8f90'});const t=front(turned(rect(frame(31,2,30),2.1,2.1)),30);dress(t,[[17.2,[t.long/2],w(.6,1.2)]]);loose('#dedfdc',PLAIN,()=>k.cone(31,2,.05,.04,20.8,25,5))
    for(const [x,z] of [[17.6,12.8],[22,3.4],[23,4.4]])m.chimney(x,z,40,18.6,22,{l:.9,w:.7,flues:1,hat:true,ink:'#7d6a58',box:1})
  })
  k.using(story(['House in the court','Haus im Hof'],['A low house under a slate roof leans on the inside of the shield wall.','Ein niedriges Haus unter Schieferdach lehnt innen an der Schildmauer.']),()=>{
    const H=turned([[1.6,3.4],[4.6,1],[11.4,8.2],[11.6,11.4],[7.6,13.4],[5.2,11.6]]),f=front(H,45);k.solid(H,5,14.6);k.using({ink:ROOF,kind:SLATE},()=>{const r=grow(H,.25);const y=([x,z])=>14.6+((x*-.69+z*.72)+6)*.16;R.up(r.map(q=>P(q,y(q))));for(const e of facesOf(H)){const a=e.at(0,.02),b=e.at(e.long,.02);R.up([P(a,14.4),P(b,14.4),P(b,y(b)),P(a,y(a))],[6.8,8])}});dress(f,[[11.4,[2,4.6,7.4],w(.9,1.4,{frame:[WHITE,.12],bars:[2,2,WHITE]})],[8.4,[2,7.4],w(.9,1.5,{frame:[WHITE,.12],bars:[2,2,WHITE]})]]);S.door(f,4.7,8.1,.55,2.2,{ink:'#4a3627',edge:PALE});m.chimney(9.4,10.4,40,15,18.4,{l:.8,w:.7,flues:1,hat:true,ink:'#7d6a58',box:1})
  })
  k.using(story(['Terrace above the village','Terrasse über dem Dorf'],['The outer wall carries a terrace before the house. Buttresses prop it on the slope towards the church.','Die äußere Mauer trägt eine Terrasse vor dem Haus. Am Hang über der Kirche stützen sie Pfeiler.']),()=>{
    const T=[[30.9,4.4],[35,1.2],[34.3,-5],[32.9,-10],[31.6,-14],[28.2,-19],[22,-23.4],[14,-25.6],[9.2,-25]],y=[8.4,8.5,8.5,8.5,8,7.6,7,6.8,6.8];for(let i=1;i<T.length;i++){const f=face(T[i],T[i-1]);S.lump(f,-.1,f.long+.1,Math.min(ground(...f.at(1,1)),ground(...f.at(f.long-1,1)))-2.4,(y[i]+y[i-1])/2-.2,.05,-.9)}
    S.stepped(T.map((q,i)=>[...q,y[i]+.35]).reverse(),{wall:false,thick:.5,merlon:[1.7,.75,.65],cope:'#7d7364'});R.rampart(T.map((q,i)=>[...q,y[i]+.15]).reverse(),()=>4,{ink:PALE,thick:.5,sunk:0});for(const i of [3,5,6]){const f=face(T[i],T[i-1]);S.lump(f,1.4,2.7,ground(...f.at(2,1.6))-2,y[i]-1.4,1.1,-.2)}
    loose(WHITE,PLAIN,()=>{const q=rect(frame(31,-5.4,60),4.6,2.4);k.solid(turned(q),10.6,10.75);for(const c of rect(frame(31,-5.4,60),4.3,2.1))k.cone(...c,.05,.05,7.6,10.6,5)})
  })
  k.using(story(['Steward’s house','Verwalterhaus'],['The small neo-Gothic house in the garden dates from the time after 1882. It copies the merlons of the castle.','Das kleine neugotische Haus im Garten stammt aus der Zeit nach 1882. Es ahmt die Zinnen der Burg nach.']),()=>{
    const H=turned([[-34.2,15.7],[-39.7,27.4],[-30.1,32],[-24.6,20.3]]),A=turned([[-34.2,15.7],[-22.9,21.1],[-20.7,16.4],[-32,11]]),own={frame:[FRAME,.16],bars:[2,2,FRAME]};S.hall(H,1,10.3,10.8,{every:.6,out:.2,breast:.3,high:.75,merlon:1,gap:.6,thick:.35,lid:WHITE});S.hall(A,1,7,7.4,{every:.6,out:.16,breast:.25,high:.65,merlon:.9,gap:.6,thick:.3})
    for(const q of H)S.hall(turned(rect(frame(...q,65),1.1,1.1)),6,10.8,11.3,{arches:false,breast:.2,high:.7,merlon:.5,gap:.3,thick:.25,lid:'#8b8f90'});const o=front(H,295),s=front(H,205),e=front(H,115),n=front(A,25),a=front(A,295);dress(o,[[8,[3,6.4,10],w(1.3,1.4,own)],[4.8,[3,6.4,10],w(1.3,1.7,own)]]);dress(e,[[8,[3,9.6],w(1.2,1.4,own)],[4.8,[3,9.6],w(1.2,1.7,own)]]);dress(s,[[8,[2.6,7.8],w(1.2,1.4,own)],[4.8,[2.6,7.8],w(1.2,1.7,own)]]);dress(n,[[4.6,[2.4,6,9.8],w(1.2,1.7,own)]]);dress(a,[[4.6,[2.6],w(1,1.7,own)]]);S.door(e,6.4,ground(...e.at(6.4,.5)),.55,2.2,{ink:'#4a3627',edge:FRAME})
  })
  // The great conifer in the court, the garden and people.
  loose('#6a5141',WOOD,()=>k.cone(-3,-4,.75,.4,7,18,9));for(const [r0,r1,y0,y1] of [[2.4,4.4,9.6,13.4],[4.4,3.6,13.4,19],[4,2.7,18.4,24],[3,1.7,23.4,28.4],[1.9,.1,27.8,32.6]])loose(y0>18&&y0<23?'#3f5233':'#46593a',LEAVES,()=>k.cone(-3,-4,r0,r1,y0,y1,11))
  for(const [x,z,h,ink] of [[-8,-7.4,5.4,'#6b8a3c'],[-5.6,-9,4.6,'#7a9544'],[10.4,-9,5,'#5f7a38'],[13,-7.4,5,'#6b8a3c'],[1.6,-9,2,'#6f8a40'],[-6.6,22,5.4,'#8a9a5c'],[-28,-5,5,'#6b8a3c'],[-24,30,7,'#5f7a38'],[16,-22,11,'#6f8a40'],[30,14,8,'#7aa03a'],[24,22,7,'#5f7a38']])p.tree(x,z,{kind:h>3?'crown':'bush',h,ink})
  p.person(-14,6,110,{coat:'#4f6a86'});p.person(8,-3,200,{coat:'#8a5a4a'})
}
export const castle=inValley(town,{river:-25.8},{
  id:'heimburg',name:['Heimburg','Heimburg'],place:['Niederheimbach, Germany','Niederheimbach, Deutschland'],spot:[7.8065,50.034],zero:100,survey:110,office:'rp',park:90,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e6dfd0',PLAIN],trim:FRAME,roof:['#5d5a58',SLATE],finial:0,without:[[-42,8],[-13,-14],[7,-24],[14,-24],[38,-8],[38,6],[20,30],[-28,36],[-42,28]]},
  clear:(x,z)=>x>-44&&x<37&&z>-28&&z<35||x>14&&x<70&&z>6&&z<58,mini:{view:[[8,14,0],310,14,110],foot:3},
  soil:{uGrass:'#6b7a40',uDry:'#7f7d50',uSoil:'#8b7a60',uRock:'#7d7468',uTree:'#4c6033',uPath:'#b3a68e',uWater:'#4f6558'},
  more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>{draw(k,ground,p)}),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Towers, walls, wings and windows are drawn by hand after photographs from the hills, the river and the air, to about half a metre. The castle is a private home, so the sides towards the court are less certain.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Türme, Mauern, Flügel und Fenster sind von Hand nach Fotografien von den Höhen, vom Fluss und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Die Burg ist ein privates Wohnhaus, darum sind die Hofseiten weniger sicher.'],
  stages:[[2025,['Today','Heute'],['The old towers and walls hold the neo-Gothic houses of the 19th century. The castle is a private home and cannot be visited.','In den alten Türmen und Mauern stehen die neugotischen Häuser des 19. Jahrhunderts. Die Burg ist privat bewohnt und nicht zu besichtigen.']]],
  home:[[4,13,0],300,16,95],
  sights:[[['From the hill above the village','Vom Hang über dem Dorf'],[0,14,2],290,14,80],[['Rhine front','Rheinfront'],[24,12,-2],40,8,62],[['Keep and old wall','Bergfried und alte Mauer'],[18,14,12],140,6,58],[['Gate and north wall','Tor und Nordmauer'],[0,11,-16],325,12,46],[['From above','Von oben'],[2,10,2],215,45,95]],
  story:[
    ['In 1290 the counts palatine seized the castles of Sooneck and Reichenstein close by. Archbishop Gerhard II of Mainz answered with a castle of his own, built from 1295 to about 1305.','1290 nahmen die Pfalzgrafen die nahen Burgen Sooneck und Reichenstein an sich. Erzbischof Gerhard II. von Mainz antwortete mit einer eigenen Burg, die ab 1295 bis etwa 1305 entstand.'],
    ['After the 17th century it was a ruin that gave stones for houses. From 1866 the master builder Frank of St. Goar made it a home again for Baron Otto von Wackerbarth.','Nach dem 17. Jahrhundert war sie eine Ruine, die Steine für Häuser hergab. Ab 1866 machte sie der Baumeister Frank aus St. Goar für Freiherr Otto von Wackerbarth wieder bewohnbar.'],
    ['The wine merchant Eduard Rabeneck added the middle wing and the steward’s house after 1882. In 1920 the castle went to the industrialist Hugo Stinnes and Nora Dunlop.','Der Weinhändler Eduard Rabeneck fügte nach 1882 den Mittelbau und das Verwalterhaus hinzu. 1920 kam die Burg an den Industriellen Hugo Stinnes und Nora Dunlop.']],
  sources:[['KuLaDig: Heimburg','https://www.kuladig.de/Objektansicht/KLD-291629'],['Burgenwelt: Heimburg','https://burgenwelt.org/deutschland/heimburg_rp/burgenwelt-heimburg_rp-deutschland.pdf']]
})
