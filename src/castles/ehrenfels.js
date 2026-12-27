import {inValley} from './valley.js'
import town from './towns/ehrenfels.js'
import {pave} from './survey.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,frame,LEAVES,PLAIN,rect,RUBBLE,within} from './kit.js'

// Ehrenfels above the Binger Loch. The survey of the state across the river also covers this bank: walls and tops follow its heights, the rest is drawn after photographs from the river, the vineyards and the air.
const STONE='#a48f7a',PALE='#b3a08a',GREY='#9a9388',RED='#96806c',TRIM='#c2b49c',TERRACE='#a5988a'
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z],GREEN=['#6d8a3a','#7b9343','#62803a']
const WEST=[-1.7,-11.5,3.25],EAST=[13.5,-7.8,3.3],CORNER=[14.6,11.1,3.2]
function draw(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:'#5b5a58',metal:'#4a4d50'}),{block,loose,arch}=m,R=roofer(k,m,{ink:'#8c8378',edge:'#7a6c5c'}),S=battler(k,m,R,{stone:STONE,trim:'#8d7a66',shade:'#54463a',ground}),{roll}=k
  const side=(x,z,r,b,a)=>{const t=b/57.2958,c=[x+Math.sin(t)*r,z-Math.cos(t)*r],l=[c[0]-Math.cos(t)*a,c[1]-Math.sin(t)*a],q=[c[0]+Math.cos(t)*a,c[1]+Math.sin(t)*a],f=face(l,q);return f.n[0]*Math.sin(t)-f.n[1]*Math.cos(t)>0?f:face(q,l)}
  const hole=(f,u,y,w,h,{round=false,edge}={})=>{const q=(s,v,o)=>P(f.at(u+s,o),y+v),out=[[-w/2,0],[w/2,0],[w/2,round?h-w/2:h],...round?[[w*.35,h-w*.15],[0,h],[-w*.35,h-w*.15]]:[],[-w/2,round?h-w/2:h]];loose('#231d19',PLAIN,()=>k.polygon(out.map(([s,v])=>q(s,v,.05))));loose(edge||'#7d6b59',PLAIN,()=>out.forEach((a,i)=>{const b=out[(i+1)%out.length];k.beam(q(a[0],a[1],.05),q(b[0],b[1],.05),edge?.2:.14,.16)}))},slit=(f,u,y,h=1.7)=>loose('#231d19',PLAIN,()=>block(f,u-.09,u+.09,y,y+h,.05))
  const lump=(ink,f,...a)=>k.using({ink,kind:RUBBLE},()=>S.lump(f,...a))
  pave(data,[[-30,-46],[-12,-36],[-2,-31.5],[8,-27.6],[16,-24.4],[45,-21.6],[60,-17],[80,-12],[80,-9.6],[60,-12.6],[44,-18],[16,-20.6],[6,-22],[-4,-27],[-32,-42]])

  k.using(story(['Shield wall','Schildmauer'],['The wall towards the hill is about 20 m high and 4.6 m thick. Two walks run through it and over it, the upper one with merlons on both sides.','Die Mauer zum Berg ist rund 20 m hoch und 4,6 m dick. Zwei Wehrgänge führen durch sie und über sie, der obere mit Zinnen auf beiden Seiten.']),()=>{
    const W=turned([[-1.4,-14.65],[13,-11.2],[12,-7],[-2.4,-10.3]]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(W,69,93.2));loose('#8f8577',PLAIN,()=>k.lid(W,93.24));const n=face([13,-11.2],[-1.4,-14.65]),s=face([-2.4,-10.3],[12,-7]);for(const [f,from,to] of [[n,2.6,n.long-3],[s,4.6,s.long-2.4]]){lump(PALE,f,from,to,93.1,94.1,.02,-.55);for(let u=from+.25,i=0;u<to-.7;u+=1.75,i++)lump(PALE,f,u,u+1.1,94,94.9+(i*7%3)*.14,.02,-.55)}
    for(const u of [5.4,8.4])slit(n,u,86.4,2.3);for(const [u,y] of [[7,88.4],[9.4,88.2]])hole(s,u,y,.75,.8);hole(s,4.4,86.4,1.3,2.5,{round:true});for(const u of [6,8.5])hole(s,u,83.4,.35,.35)
    // Stair turret beside the western tower.
    lump(STONE,s,3.6,5.2,72,97.2,.3,-1.8);S.ruin([[1.6,-12.8,97.6],[2.9,-10.4,96.4],[1.4,-9.3,97.4]],{thick:.6,foot:93,rough:.8})
  })
  k.using(story(['Western tower','Westturm'],['Both towers rise to about 33 m. Their lower parts may belong to the first castle, begun around 1210. The upper ones were renewed in 1357 and 1358.','Beide Türme sind etwa 33 m hoch. Ihre unteren Teile gehören vielleicht zur ersten Burg, begonnen um 1210. Die oberen wurden 1357 und 1358 erneuert.']),()=>{
    const [x,z,r]=WEST;k.using({ink:STONE,kind:RUBBLE},()=>{k.cone(x,z,r+.3,r,66,98.4,16);k.lid(arc(x,z,r-.1,0,360,16),97.6)});for(let i=0;i<8;i++){const f=side(x,z,r,i*45+22,1.35);lump(PALE,f,0,2.7,98.3,99,.0,-.55);lump(PALE,f,.25,1.45,98.9,99.9+(i*5%4)*.2,0,-.55);if(i%3)lump(PALE,f,2.05,2.7,98.9,99.8,0,-.55)}
    for(const [b,ys] of [[190,[94,88.6,81]],[235,[95.2,86]],[150,[95]],[300,[90]]])for(const y of ys)hole(side(x,z,r+.06,b,1),1,y,.6,.95);for(const b of [330,260])slit(side(x,z,r+.1,b,1),1,84)
  })
  k.using(story(['Eastern tower','Ostturm'],['The top storey has eight sides and stands out on small round arches.','Das oberste Geschoss ist achteckig und kragt auf kleinen Rundbögen vor.']),()=>{
    const [x,z,r]=EAST;k.using({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,r+.35,r,64,96.4,20));const o=turned(arc(x,z,r+.42,22.5,382.5,8)),F=o.map((a,i)=>face(a,o[(i+1)%8]));loose('#54463a',PLAIN,()=>k.cone(x,z,r+.03,r+.03,95.7,96.55,20));loose(PALE,PLAIN,()=>{for(const f of F)for(const t of [.17,.5,.83])arch(f,f.long*t,95.5,96.15,f.long*.13,.3,-.02,6)});k.using({ink:PALE,kind:RUBBLE},()=>k.solid(o,96.5,101.1));k.using({ink:'#9b9383',kind:RUBBLE},()=>k.solid(turned(arc(x,z,r+.62,22.5,382.5,8)),101,101.35));F.forEach((f,i)=>hole(f,f.long*.5,98.1,.75,1.5,{round:i%2===0}))
    for(const [b,ys] of [[185,[93,87.6]],[95,[92.4]],[130,[90]],[30,[91]],[60,[84]]])for(const y of ys)hole(side(x,z,r+.1,b,1),1,y,.5,.95);k.using({ink:'#c2ad95',kind:RUBBLE},()=>S.patches((u,v)=>{const a=(.95+u*1.5),y=82+v*10,q=r+.09+(96.4-y)*.011;return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]},10,8,(u,v)=>.55-Math.abs(u-.5)-Math.abs(v-.5)*.6,{ink:'#c6b39c',kind:PLAIN,seed:4}))
    hole(side(x,z,r+.16,215,1.4),1.4,80.8,1.1,2.1,{round:true})
  })
  k.using(story(['Great hall and western wing','Palas und Westflügel'],['The hall stood on the side of the Rhine with three storeys and a balcony. The archbishops of Mainz often stayed here. French troops burnt the castle in 1689, and in 1852 more walls of the hall fell.','Der Palas stand mit drei Geschossen und einem Balkon auf der Rheinseite. Oft weilten hier die Mainzer Erzbischöfe. 1689 brannten französische Truppen die Burg nieder, 1852 stürzten weitere Mauern des Palas ein.']),()=>{
    S.ruin([[-12.8,8.7,84.4],[-4,10.6,84.5],[4.2,12.7,84.3]],{thick:1.7,rough:.3,holes:[[0,3.7,80.7,1.05,1.7],[0,6.4,80.7,.95,1.55],[0,6.5,77.4,1.35,1.6],[1,.1+.3,80.8,.95,1.55],[1,4.4,81,1,1.5],[1,1.4,77.5,1.2,1.5],[1,4.2,77.6,1.1,1.3]]});S.ruin([[4.2,12.7,84.2],[7,12.6,82.6],[8.9,11.2,81.8],[9.3,9.2,80.6]],{thick:1.5,rough:.9});const f=face([-12.8,8.7],[-4,10.6]),g=face([-4,10.6],[4.2,12.7])
    // White frames of two windows, and what is left of the balcony.
    loose('#ddd5c6',PLAIN,()=>{for(const [z,u,y,w,h] of [[f,6.4,80.7,.95,1.55],[g,.4,80.8,.95,1.55]])for(const [a,b,c,d] of [[u-w/2-.2,u-w/2,y-.1,y+h+.2],[u+w/2,u+w/2+.2,y-.1,y+h+.2],[u-w/2-.2,u+w/2+.2,y+h,y+h+.22],[u-w/2-.2,u+w/2+.2,y-.2,y]])block(z,a,b,c,d,.1)});lump(STONE,g,.3,1.1,69,76.8,1.7,0);lump(STONE,g,1,2.4,69,75.6,1.9,0);lump(STONE,g,3.6,4.8,69,75.2,1.4,0);lump(STONE,g,2.3,3.7,69,73.6,1.1,0);lump(STONE,f,0,1.6,66,76,.35,0)
    S.ruin([[-6.2,-8.6,86],[-7.6,-6,85.2],[-8.9,-2,83.4],[-10.2,1.6,84.2],[-12.8,8.7,84.6]],{thick:1.5,rough:.5,holes:[[1,2,78.6,.95,1.4],[2,2,79.6,1.15,2.6,1],[2,2.1,75.6,.95,1.4],[3,2,78.8,.95,1.4],[3,4.6,75.4,1,1.4],[3,5.3,79.4,.9,1.3]]})
    // Low walls of the rooms in the court.
    S.ruin([[-8.6,-.6,75.2],[-1.6,1.4,74.6],[3.4,3,74.8]],{thick:1,rough:.3});S.ruin([[-1.6,1.4,74.8],[.4,-5.6,74],[1,-8,73.8]],{thick:.9,rough:.4});S.ruin([[3.4,3,75.6],[1.4,10.4,76]],{thick:.9,rough:.3});loose('#8d8274',PLAIN,()=>k.band(arc(5.2,-5,1.1,0,360,14),0,6.9,-.1,.3,73,75))
  })
  k.using(story(['Eastern building','Ostbau'],['This house with a rounded corner was added in the middle of the 14th century. It also held the chapel, which is named in 1401.','Dieses Haus mit runder Ecke kam Mitte des 14. Jahrhunderts hinzu. Darin war auch die Kapelle, die 1401 genannt wird.']),()=>{
    S.ruin([[14.6,-4.7,85.6],[13.1,-1.2,85],[12.2,1,85.2],[10.7,4,86.4],[10.2,5.8,88.3],[9.7,8.2,83.4],[10.4,10.4,82.4]],{thick:1.4,rough:.9,holes:[[0,1.7,79,1,2.1,1],[1,1.2,72.6,1.2,2.4,1],[2,1.7,80,1,2,1],[2,1.7,73,.9,1.9],[3,.9,82.6,.7,1.6,1],[4,1.3,76,1,2,1]]});S.ruin([[10.2,6.6,80.2],[13.2,7.6,78.4]],{thick:1,rough:.6});S.ruin([[6.6,4.6,77.4],[8.6,-2.6,79.2],[9.6,-5.4,81]],{thick:1,rough:.8,holes:[[0,3.6,74.6,1.1,2.2,1]]})
    // Rounded corner over the rock, open towards the court.
    const [x,z,r]=CORNER,tops={60:77.4,85:80.6,110:83.6,135:84.6,160:84.8,185:84.8,210:84.6,235:84.2,260:83,285:80.6},bs=Object.keys(tops).map(Number);k.using({ink:STONE,kind:RUBBLE},()=>{k.cone(x,z,r+1.1,r+.12,61,72.4,20)});S.ruin(bs.map(b=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r,tops[b]]).reverse(),{thick:1.1,foot:73,rough:.35,holes:[[4,.7,79.4,.35,1.1],[2,.7,76,.4,1]]});loose('#8b7d6c',PLAIN,()=>k.lid(arc(x,z,r-.4,0,360,18),72.6))
    // Steel bridge of today.
    loose('#3f86c4',PLAIN,()=>{const a=[10.9,81,-4.3],b=[4.4,81,9.9],u=t=>a.map((v,i)=>v+(b[i]-v)*t),L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=[(b[2]-a[2])/L*.6,-(b[0]-a[0])/L*.6],q=(t,s,h)=>{const c=u(t);return [c[0]+n[0]*s,c[1]+h,c[2]+n[1]*s]};k.beam(u(0),u(1),1.2,.14);for(const s of [-1,1]){k.beam(q(0,s,.02),q(1,s,.02),.16,.34);for(const h of [.6,1.1])k.beam(q(0,s,h),q(1,s,h),.06,.06);for(let i=0;i<=12;i++)k.beam(q(i/12,s,0),q(i/12,s,1.1),.06,.06)}for(const s of [-1,1])k.beam(q(.94,s,-6),q(.94,s,0),.18,.18)})
  })
  k.using(story(['Forecourt','Vorhof'],['The way in led from the east past a gatehouse. Its low walls came to light in the excavations from 1988.','Der Zugang führte von Osten an einem Torbau vorbei. Dessen niedrige Mauern kamen bei den Grabungen ab 1988 zutage.']),()=>{
    S.ruin([[17.2,4.4,73.4],[23.6,6.2,73.6],[25.2,1.4,73.6],[17.8,-.4,73.2],[17.2,4.4,73.4]],{thick:.8,rough:.25});S.ruin([[17,10.6,74.6],[19.4,7.6,73.4],[24,8,73.2],[26.6,1,73.4],[28.4,-1.6,73]],{thick:1,rough:.4});S.ruin([[23.2,-10.6,75],[22.2,-4.6,74.2]],{thick:.8,rough:.3});loose('#5f7f9a',PLAIN,()=>{const a=[22,-4],b=[25.2,1];for(let i=0;i<=6;i++){const t=i/6,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;k.beam([x,ground(x,z)-.2,z],[x,74.2,z],.07,.07)}for(const y of [73.4,74.2])k.beam([a[0],y,a[1]],[b[0],y,b[1]],.06,.06)})
  })
  k.using(story(['Outer walls','Zwingermauern'],['Two walls, one below the other, guard the side of the Rhine.','Zwei Mauern untereinander schützen die Rheinseite.']),()=>{
    R.rampart([[-10.6,-21,76.6],[-15.6,-14.4,75],[-19.4,-8.4,71.6],[-22.8,-3.8,69.6],[-27,2.4,68.4],[-28.4,7,68.2],[-27.6,11.6,68],[-24.8,15.4,67.8],[-19.8,16.6,67.8]],ground,{thick:.8,ink:GREY});R.rampart([[-19.8,16.4,67.6],[-16,12.4,67.8],[-13.2,9.4,68.4]],ground,{thick:.7,ink:GREY})
    k.using({ink:GREY,kind:RUBBLE},()=>S.ruin([[-26.8,13.4,66.2],[-24.4,19.4,64.6],[-19.6,24.2,64],[-10,25.6,63.9],[-3,25.4,63.9],[-2.6,23.6,64.2],[2.2,23.2,64.2],[2.6,24.8,63.8],[9.4,25.4,63.6],[9.8,24,63.6],[15.4,23.6,63.2],[21.4,18.6,63]],{thick:.9,rough:.18,ink:GREY,sunk:3}))
    S.ruin([[-14,16.8,67.6],[-4.4,18.6,67]],{thick:.7,rough:.3,ink:GREY})
  })
  S.crag([[-5.4,12.6],[-1,15],[5,16.4],[13,17.2],[19,14.6],[18.8,9],[-4,7]],[[-5,9.9],[-1,12.3],[4.6,14],[11.4,15],[17.6,13.6],[17.4,8.4],[-4,7]],64.5,72.6);S.crag([[-21,32],[-8,35],[4,33],[14,31.6],[22,25],[12,20],[-17,20]],[[-18,26.4],[-9,27.4],[3,26.4],[11,26.8],[17.6,22.4],[10,20],[-15,20]],44,59.5)

  // Terrace walls of the vineyards: each holds the ground behind it.
  k.using({ink:TERRACE,kind:RUBBLE,...story(['Vineyard walls','Weinbergsmauern'],['High dry walls hold the steep vineyards of the Rüdesheimer Schlossberg around the castle.','Hohe Trockenmauern halten die steilen Weinberge des Rüdesheimer Schlossbergs rund um die Burg.'])},()=>{
    const wall=(path,up=2.6,extra=.5)=>S.ruin(path.map(([x,z],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/L*up,-(b[0]-a[0])/L*up];return [x,z,Math.max(ground(x+n[0],z+n[1]),ground(x,z))+extra]}),{thick:1,rough:.12,ink:TERRACE,sunk:2.4})
    wall([[-84,-73.4],[-48.5,-53.6],[-18.4,-38.4],[-1.4,-30.2],[13.5,-26],[25,-24.4],[43,-22.6],[56.5,-19.4],[68.7,-13.6],[79.6,-13],[107.9,-13],[126,-13.4],[140,-16.4],[166,-24]]);wall([[20,-17.4],[31.6,-15.6],[50.6,-13],[61.6,-8.4],[83,-6.2],[107,-6.8],[125,-7.4],[153,-12.8],[175,-19.6]],2,.3)
    wall([[-150,4],[-133,16],[-121.8,30],[-96,40.6],[-59,56.4],[-20.3,68.7],[10,75],[53,87],[100,96.4],[150,104],[190,114]],2.6,.6)
  })
  const field=(ring,step=2.3,long=7,ink)=>loose(ink||GREEN[0],LEAVES,()=>{const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x+=step)for(let z=Math.min(...zs);z<Math.max(...zs);z+=long)if(within(ring,x,z)&&within(ring,x,z+long*.95)){const a=ground(x,z),b=ground(x,z+long*.95);k.beam([x,a+.75,z],[x,b+.75,z+long*.95],.5,1.15)}})
  field([[34,6],[60,10],[100,24],[150,32],[190,40],[190,102],[150,96],[100,88],[56,79],[44,64],[56,44],[54,28]]);field([[-140,-34],[-96,-8],[-60,-40],[-34,-34],[-52,-6],[-78,26],[-100,30],[-126,20]],2.3,7,GREEN[1]);field([[-70,-72],[-30,-52],[4,-38],[30,-32],[64,-26],[110,-22],[160,-32],[160,-86],[60,-92],[-40,-110],[-90,-100]],2.6,8,GREEN[2])
  const wild=[[-44,18],[-28,20],[-22,28],[10,28],[24,22],[34,26],[48,36],[42,58],[8,58],[-20,58],[-48,50],[-60,36]],rocky=[[-20,24],[20,22],[16,34],[-18,34]];for(let i=0;i<150;i++){const x=-60+roll()*110,z=16+roll()*44;if(!within(wild,x,z)||within(rocky,x,z))continue;p.tree(x,z,{kind:'bush',h:1.6+roll()*2.6,ink:['#5d7a3a','#6b8542','#4f6c34'][i%3]})}
  for(const [x,z,h] of [[-16,19,3],[-10,20.4,3.4],[-4,20.6,2.6],[3,20.2,3.4],[9,21,2.8],[13.6,20.2,3.6],[-9,14.4,2.6],[-1,15.6,2.8],[6,17.4,2.4],[12,18.6,2.8],[19.6,14.6,2.4],[-22,20,2.6],[-13.6,12.6,3],[-33,8,4],[-36,-2,4.4],[-31,-12,4],[-27,-20,4.6],[-34,-26,4.6],[-24,-28,4],[25,12,3.4],[30,16,3.6],[20,19,3]])p.tree(x,z,{kind:'bush',h,ink:h>3.2?'#5d7a3a':'#4f6c34'})
  for(const [u,h,o] of [[0,5,1.5],[1.3,8,1.2],[2.6,6.4,1.1]]){for(let y=66;y<67+h+4;y+=.9)k.using({ink:'#4c6a36',kind:LEAVES,loose:true},()=>k.cone(...face([-10.2,1.6],[-12.8,8.7]).at(1.2+u*1.6+(y*3%1)*.3,.1),.95*o*.8,.55,y,y+1.05,6))}
  // The river, its islands, and the Mouse Tower where the toll was taken too.
  const isle=[[66,374],[28,396],[-47,393],[-174,355],[-213,325],[-152,320],[-83,333]];loose('#74884f',PLAIN,()=>k.solid(turned(isle),-4,-1.2));for(let i=0;i<34;i++){const x=-200+i*7,z=326+(x+200)*.22+(i%3)*8-6;if(within(isle,x,z)&&x<0)p.tree(x,z,{kind:'round',h:9+(i*5%4),ink:'#54733a'})}
  k.using({ink:'#e4d3b4',kind:RUBBLE,...story(['Mouse Tower','Mäuseturm'],['It stands on its island in the Rhine and was the lookout of the toll station at Ehrenfels.','Er steht auf seiner Insel im Rhein und war der Wachturm der Zollstelle am Ehrenfels.'])},()=>{const f=frame(24,384,12);k.solid(rect(f,6.6,6.6),-3,17);R.crest(turned(rect(f,7.2,7.2)),17,{merlon:.9,gap:.6});k.solid(rect(frame(27.4,381.6,12),2.6,2.6),-3,22)})
  for(const [x,z,b,c] of [[4,-24.4,190,'#4f6a86'],[5.4,-24,200,'#8a4a4a'],[36,-19.4,90,'#5a6a7a']])p.person(x,z,b,{coat:c})
}
export const castle=inValley(town,{river:-2.4,castles:[[24,382,30]]},{
  id:'ehrenfels',name:['Ehrenfels Castle','Burg Ehrenfels'],place:['Rüdesheim, Germany','Rüdesheim, Deutschland'],spot:[7.8801,49.9755],zero:80,survey:120,office:'rp',park:90,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:TRIM,finial:0},
  clear:(x,z)=>x>-160&&x<200&&z>-120&&z<130,mini:{view:[[2,82,0],190,14,110],foot:58},
  soil:{uGrass:'#71884a',uDry:'#8d8a5e',uSoil:'#94836e',uRock:'#81766c',uTree:'#4c6433',uPath:'#c2b7a2',uWater:'#4f6558'},
  more:(k,ground,p,data)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground,p,data)),
  about:['The survey of Rhineland-Palatinate also covers this bank of the river. Heights of ground, walls and towers come from it, outlines from it and from OpenStreetMap. Windows, broken tops and stonework are drawn by hand after thirty photographs from the river, the vineyards and the air, to about half a metre. The walls inside the court are partly estimated. The Mouse Tower on its island is only sketched here, it has a model of its own.','Die Vermessung von Rheinland-Pfalz deckt auch dieses Ufer ab. Von ihr stammen die Höhen von Gelände, Mauern und Türmen, die Umrisse von ihr und aus OpenStreetMap. Fenster, abgebrochene Kronen und Mauerwerk sind von Hand nach dreißig Fotografien vom Fluss, aus den Weinbergen und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Die Mauern im Hof sind zum Teil geschätzt. Der Mäuseturm auf seiner Insel ist hier nur angedeutet, er hat ein eigenes Modell.'],
  stages:[[2025,['Today','Heute'],['The ruin as secured since 1986.','Die seit 1986 gesicherte Ruine.']]],
  home:[[2,80,2],196,12,96],
  sights:[[['From the Rhine','Vom Rhein'],[2,80,4],182,2,66],[['Shield wall','Schildmauer'],[5,88,-12],15,20,46],[['From the vineyards in the west','Aus den Weinbergen im Westen'],[-2,82,0],300,8,58],[['Eastern side','Ostseite'],[10,82,2],100,12,50],[['Court from above','Hof von oben'],[0,76,0],200,48,64],[['View to the Mouse Tower','Blick zum Mäuseturm'],[2,84,-2],352,24,90]],
  story:[
    ['Philipp of Bolanden, an official of the archbishop of Mainz, built the castle between 1208 and 1220. When he had died, his widow had to hand it to Mainz.','Philipp von Bolanden, ein Beamter des Mainzer Erzbischofs, baute die Burg zwischen 1208 und 1220. Nach seinem Tod musste seine Witwe sie an Mainz geben.'],
    ['With the Mouse Tower in the river it guarded the toll at the narrow passage of the Binger Loch.','Mit dem Mäuseturm im Fluss sicherte sie den Zoll an der Enge des Binger Lochs.'],
    ['In 1357 and 1358 the towers were raised, the shield wall got its double walk and the house in the east was added.','1357 und 1358 wurden die Türme erhöht, die Schildmauer bekam ihren doppelten Wehrgang, und das Haus im Osten kam hinzu.'],
    ['French troops held the castle in 1688 and burnt it in 1689 when they left. The toll moved to Bingen.','Französische Truppen besetzten die Burg 1688 und brannten sie 1689 beim Abzug nieder. Der Zoll zog nach Bingen um.']],
  sources:[['Castle database EBIDAT: Ehrenfels','https://www.ms-visucom.de/cgi-bin/ebidat.pl?id=1984'],['Rheingau: Burg Ehrenfels','https://www.rheingau.de/sehenswertes/burgen/burg-ehrenfels'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']]
})
