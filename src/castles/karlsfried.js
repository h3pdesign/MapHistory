import {caps} from './caps.js'
import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,EARTH,PLAIN,PLASTER,RUBBLE,within,WOOD} from './kit.js'
import {manor} from './manor.js'
import {chance,ruins,tors} from './ruin.js'
import {surveyed} from './survey.js'
import {edge,wards} from './wards.js'

// Karlsfried in metres around 14.792561 E, 50.834767 N; level 0 is 400 m above the sea, the old road lies at 48, the highest rock at 75.
// Ground and rocks follow the Saxon terrain model of one metre. The remains stand where photographs show them. The castle of about 1400 is
// a possible picture after the description of its layout: two houses at right angles, a square tower, a court between walls, a gate at the road.
const SAND='#b3a386',WARM='#a89678',ROCK='#a59a87',SHINGLE='#66584b',OAK='#6d563c',OLD={span:[1357,1442]},NOW={span:[1443,1e4]}
// A right-angled ring around a middle: half its length along the direction `turn` (degrees from north), half its width.
const box=(x,z,a,b,turn)=>{const t=turn/57.2958,u=[Math.sin(t),-Math.cos(t)],v=[-u[1],u[0]],q=(i,j)=>[x+u[0]*a*i+v[0]*b*j,z+u[1]*a*i+v[1]*b*j];return [q(1,-1),q(-1,-1),q(-1,1),q(1,1)]}
const KEEP=box(1.4,-2.6,4.9,4,126),HOUSE=box(-18.6,-4.4,7.2,4.2,97),HALL=box(-7.6,12.2,7.4,3.7,22),GATE=box(-36.6,12.6,3.2,3,132),SOUTH=box(-18.6,42.2,3,2.8,100)
const PLACE=[[-62,-2],[-46,-16],[-30,-24],[4,-36],[16,-14],[14,8],[2,34],[-10,52],[-30,54],[-52,52],[-62,28]]
const bare=(x,z)=>within(PLACE,x,z)||edge(PLACE,x,z)<15||x>-90&&x<-40&&z>-50&&z<20
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  // The wood is thinned out before the rocks, so that they can be seen.
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!bare(x,z))
  const m=mason(k,{stone:SAND,trim:'#c1b294',roof:SHINGLE}),{block,loose}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:null,flue:SAND,roof:SHINGLE}),H=manor(k,m,cap,F,{roof:SHINGLE}),{lay,slopes,on}=H,{roll}=k
  const {wall}=ruins(k,ground),tor=tors(k),{climb,point}=wards(k,ground,m,{wall:'#a89a80',tile:SHINGLE,roof:SHINGLE,metal:'#5b5a55',body:SAND}),paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  const slit=(f,u,y)=>[f.at(u),y,'slit',.2,1.3,.9],pane=(f,u,y,w=.75,h=1.2,kind='rect')=>[f.at(u),y,kind,w,h,.45,'pane'],door=(f,u,y,w=1.2,h=2.1)=>[f.at(u),y,'pointed',w,h,.5,'door']
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  /** A roof with two slopes over four corners; its ridge runs along the longer side, the gables stand in stone. */
  const saddle=(r,y,t,ink=SHINGLE)=>{const g=mid(r[0],r[3]),h=mid(r[1],r[2]);lay([[on(r[0],y),on(r[1],y),[...h,t],[...g,t]],[on(r[2],y),on(r[3],y),[...g,t],[...h,t]]],y,{ink,over:.45,skirt:{ink:SAND,kind:RUBBLE}})}
  const crenels=(r,y,ink=SAND)=>facesOf(r).forEach(f=>{const n=Math.max(2,Math.round(f.long/2)),e=f.long/n;loose(ink,ASHLAR,()=>{block(f,0,f.long,y,y+.9,.12,-.4);for(let i=0;i<n;i++)block(f,(i+.22)*e,(i+.78)*e,y+.9,y+1.75,.12,-.4)})})
  const beam=(a,b,w=.2)=>k.beam(a,b,w),V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}

  /* ---- Rocks ---- */
  k.using({...story(['Sandstone rocks','Sandsteinfelsen'],['The castle grew around these rocks. Their tops carried walls and their clefts served as moats and gates.','Die Burg wuchs um diese Felsen herum. Ihre Kuppen trugen Mauern, ihre Spalten dienten als Gräben und Tore.']),ink:ROCK,kind:PLAIN},()=>{
    for(const [x,z,a,b,t,y0,y1] of [[1.5,-3.6,7.2,4.2,126,60,74.4],[8,-7,3.4,2.8,130,58,71],[-6,1.6,3.4,2.6,120,64,73.4],[-9,13,3.4,2.4,20,62,73.8],[-9.5,18.6,3,2.3,30,60,73],[-26,-6.6,3.8,2.9,70,43,65.5],[-19.5,-9,4.4,2.3,95,52,70],[-20.5,.8,2.8,2,60,58,69.6],[-49,12.6,5.4,2.9,35,46,63.6],[-44,17,4.2,2.6,30,50,66.8],[-40.6,17.4,2.6,2,20,50,66.6],[-53,20,3.6,2.4,20,46,59.5],[-36,28,5,2.7,20,52,68.4],[-41,38,6,2.5,35,50,66],[-46.6,44.6,3.6,2.2,30,48,62.6],[-28.6,35,4.4,2.4,60,56,69.4],[-20.5,41,3.6,3,80,58,72],[-15.4,42.4,2.6,2.2,30,60,71.4],[1.6,-28,3.4,2.5,40,48,66],[-9,30.6,2.4,1.8,40,60,71.4],[-31,3.6,2.8,2,40,43,62.6]])tor(x,z,a,b,t,y0,y1)
  })
  for(const [x,z,a,b,t,h] of [[-34,-12,1.6,1.1,20,1.4],[-28,-18,1.3,1,60,1.2],[-46,2,1.7,1.2,40,1.6],[-14,-20,1.2,.9,10,1],[14,-2,1.5,1,70,1.3],[10,8,1.3,1.1,30,1.1],[-30,22,1.1,.8,50,.9],[-24,8,1.2,.8,80,.8],[-57,6,1.4,1,30,1.3],[4,16,1.2,1,15,1]])paint(ROCK,PLAIN,()=>tor(x,z,a,b,t,ground(x,z)-1,ground(x,z)+h))

  /* ---- The remains of today ---- */
  k.using(NOW,()=>{
    k.using(story(['North wall','Nordmauer'],['The largest piece of the castle still standing: about nine metres of ashlar on the highest rock. After 1442 the stones of the castle were carried away; in 1690 some went into the church of Lückendorf.','Das größte erhaltene Stück der Burg: rund neun Meter Quadermauer auf dem höchsten Felsen. Nach 1442 wurden die Steine der Burg abgetragen; 1690 kamen einige in die Kirche von Lückendorf.']),()=>{
      const f=face(...[[6.6,-9],[-3.4,-1.6]]),l=f.long,at=(u,o)=>f.at(u,o)
      k.using({ink:SAND,kind:ASHLAR},()=>{wall([at(1.2,.1),at(l-1.6,.1),at(l-1.6,-1.2),at(1.2,-1.2)],[[...at(1.2),77.2],[...at(3),78],[...at(4.4),79],[...at(6.4),79.4],[...at(8),78.2],[...at(l-1.6),76.4]],{rag:.45,step:.75,foot:71});wall([at(3.4,-1.1),at(l-3.4,-1.1),at(l-3.8,-2.5),at(3.8,-2.5)],[[...at(3.4,-2),76.6],[...at(6,-2),77.4],[...at(l-3.4,-2),76]],{rag:.6,step:.7,foot:71,seed:4})})
      k.using({ink:WARM,kind:ASHLAR},()=>wall([[-7,.4],[-8.4,3.4],[-7.2,4],[-5.8,1]],[[-7,.4,74.8],[-8.4,3.4,75.8]],{rag:.5,step:.7,foot:69}))
    })
    k.using({...story(['Gate and tower','Tor und Turm'],['Low walls on both sides of the path mark the tower at the entrance.','Niedrige Mauern beiderseits des Weges zeigen den Turm am Eingang an.']),ink:WARM,kind:ASHLAR},()=>{
      for(const [q,h] of [[[[-39.8,9.4],[-41.6,13.4],[-40.4,14],[-38.6,10]],2.4],[[[-34.2,8.2],[-32.6,12.2],[-31.4,11.7],[-33,7.7]],1.9],[[[-36.8,17.6],[-33.4,16.2],[-33.8,15.1],[-37.2,16.5]],1.1]])wall(q,q.map(([x,z])=>[x,z,ground(x,z)+h]),{rag:.5,step:.8,seed:h})
    })
    k.using({...story(['House on the rock','Haus auf dem Felsen'],['Foundations of a small dwelling, almost lost under grass and roots.','Grundmauern eines kleinen Wohnbaus, fast unter Gras und Wurzeln verschwunden.']),ink:SAND,kind:RUBBLE},()=>{const f=facesOf(HOUSE);for(const [i,a,b,h] of [[0,1,8,1],[1,.4,6.6,1.4],[2,5,12.4,.7],[3,1.4,5,.9]])wall([f[i].at(a,0),f[i].at(b,0),f[i].at(b,-1),f[i].at(a,-1)],[[...f[i].at(a),Math.max(69.4,ground(...f[i].at(a,-1)))+h],[...f[i].at(b),Math.max(68.4,ground(...f[i].at(b,-1)))+h*.6]],{rag:.35,step:.9,seed:i})})
    for(let i=0;i<46;i++){const x=-34+roll()*36,z=-6+roll()*42;loose(roll()<.5?SAND:WARM,ASHLAR,()=>k.solid(box(x,z,.25+roll()*.25,.2+roll()*.12,roll()*180),ground(x,z)-.2,ground(x,z)+.12+roll()*.25))}
    for(const [x,z,h,kind,ink] of [[4.8,-3.4,4.2,'round','#7d8a45'],[-11,1.6,7,'round','#6c8040'],[-26,-2,6,'round','#7f8c46'],[-30,20,9,'spruce','#38502f'],[-15,28,11,'spruce','#38502f'],[-43,24,8,'round','#6c8040'],[-24,48,12,'spruce','#38502f'],[-47,32,10,'spruce','#3c5533'],[-3,24,10,'round','#6c8040'],[10,-14,11,'spruce','#38502f']])p.tree(x,z,{kind,h,ink,y:Math.max(ground(x,z),x===4.8?74:0)})
    for(let i=0;i<70;i++){const x=-52+roll()*64,z=-12+roll()*58;p.tree(x,z,{kind:'bush',h:.6+roll()*1.1,ink:['#73813f','#8b8f4a','#64783a','#8a6a3e'][Math.floor(roll()*4)]})}
    for(const [x,z] of [[-37,11.6],[-18,8],[-15,10]])p.person(x,z,roll()*360,{coat:roll()<.5?'#4f6a86':'#9a5a45'})
  })

  /* ---- About 1400 ---- */
  k.using(OLD,()=>{
    k.using(story(['Tower','Turm'],['A square tower belonged to the inner castle. That it stood on the highest rock, and its height, are assumptions.','Zur Kernburg gehörte ein viereckiger Turm. Dass er auf dem höchsten Felsen stand, und seine Höhe sind Annahmen.']),()=>{
      const f=facesOf(KEEP);paint(SAND,ASHLAR,()=>k.solid(KEEP,66,91,{out:.12,openings:[...f.flatMap((g,i)=>[slit(g,g.long/2,79.5+i),slit(g,g.long/2,84+i*.4),pane(g,g.long*.3,88,.7,1.3,'pointed'),pane(g,g.long*.7,88,.7,1.3,'pointed')]),door(f[1],4,80,1.1,2.1)]}))
      k.using({ink:SAND,kind:ASHLAR},()=>k.corbels(KEEP,90.9,{out:.4,every:1,high:.55,wide:.28}));const top=KEEP.map((q,i)=>{const c=[1.4,-2.6];return [c[0]+(q[0]-c[0])*1.09,c[1]+(q[1]-c[1])*1.1]});paint(SAND,ASHLAR,()=>k.solid(top,90.9,91.5));crenels(top,91.5)
      const inn=box(1.4,-2.6,4.2,3.3,126);paint(OAK,WOOD,()=>k.solid(inn,91.4,93.2));lay(slopes(inn,93.2,[[2.6,-1.7,97.4],[.2,-3.5,97.4]].reverse()),93.2,{over:.5});point(.2,97.3,-3.5,1.4);point(2.6,97.3,-1.7,1.4)
      loose(OAK,WOOD,()=>{const g=f[1];block(g,2.6,5.4,79.75,79.95,1.1);beam(V(g,2.8,78.4,.1),V(g,2.8,79.8,1));beam(V(g,5.2,78.4,.1),V(g,5.2,79.8,1));for(const s of [.0,.8])beam(V(g,3.6+s,71.4,3.4),V(g,3.6+s,79.9,1),.12);for(let i=0;i<20;i++)beam(V(g,3.6,71.8+i*.4,3.3-i*.113),V(g,4.4,71.8+i*.4,3.3-i*.113),.07);block(g,2.6,2.7,79.9,80.9,1.1,1);block(g,5.3,5.4,79.9,80.9,1.1,1)})
    })
    k.using(story(['Two houses','Zwei Gebäude'],['Two rectangular buildings stood at right angles to each other. The bailiff of the emperor for Upper Lusatia lived here at first, later the captain of the town of Zittau.','Zwei rechteckige Gebäude standen im rechten Winkel zueinander. Hier saß zuerst der Landvogt des Kaisers für die Oberlausitz, später der Hauptmann der Stadt Zittau.']),()=>{
      let f=facesOf(HOUSE);paint('#c3b494',RUBBLE,()=>k.solid(HOUSE,52,78.5,{openings:[...[3,7,11.4].map(u=>pane(f[0],u,75.4,.8,1.3,'pointed')),...[2.6,5.8].map(u=>pane(f[1],u,75.4,.8,1.3,'pointed')),slit(f[0],5,71.8),slit(f[0],9.4,71.8),slit(f[1],4.2,71),...[2.6,6.6,11.6].map(u=>pane(f[2],u,75.2,.75,1.2)),door(f[2],9,71.3)]}));saddle(HOUSE,78.5,84.4);F.flue(-15,-5,80,86,.9,97)
      f=facesOf(HALL);paint('#bcac8b',RUBBLE,()=>k.solid(HALL,60,81.4,{openings:[...[2.6,5.2,9.6,12.2].map(u=>pane(f[2],u,78,.9,1.6,'pointed')),...[3,7.4,11.8].map(u=>pane(f[0],u,78,.8,1.3)),door(f[0],5.2,73.4),slit(f[2],7.4,74.4),slit(f[3],3.7,75),...[2.4,5].map(u=>pane(f[1],u,78,.8,1.4,'pointed'))]}));saddle(HALL,81.4,87);F.flue(-6,9,83.4,88.6,.9,22)
    })
    k.using(story(['Walls and court','Mauern und Hof'],['High walls closed the court to the south-east and north-west. The court lay in a hollow between the rocks.','Hohe Mauern schlossen den Hof nach Südosten und Nordwesten. Er lag in einer Mulde zwischen den Felsen.']),()=>{
      climb([[-25.8,-5.2,72],[-30.6,2,69.4],[-35.6,11.4,67.6]],{thick:1.3});climb([[-37.8,14,67.6],[-36.6,25,71.4],[-31,34,72.6],[-21.4,40.4,74.6]],{thick:1.3});climb([[-16,39.6,74.8],[-11.4,29,75],[-10.6,19.4,76.6]],{thick:1.3});climb([[-4.4,5.2,77.4],[-1.4,1.8,77.6]],{thick:1.2});climb([[-3.2,-3.4,76],[-11.8,-6.2,75]],{thick:1.2})
      loose(OAK,WOOD,()=>{const r=box(-24,26,4.4,2.6,-28);k.solid(r,ground(-24,26)-1,ground(-24,26)+3.2)});saddle(box(-24,26,4.4,2.6,-28),ground(-24,26)+3.2,ground(-24,26)+6.4)
      const [x,z]=[-20,13],y=ground(x,z);loose(SAND,ASHLAR,()=>{k.cone(x,z,1,1,y-.4,y+.8,14);k.cone(x,z,.72,.72,y+.82,y+.83,14)});loose(OAK,WOOD,()=>{for(const s of [-1.1,1.1])beam([x+s,y,z],[x+s,y+2.4,z]);beam([x-1.2,y+2.3,z],[x+1.2,y+2.3,z])})
    })
    k.using(story(['Gate tower','Torturm'],['Foundations of a tower at the entrance can still be made out. The timber storey is an assumption.','Grundmauern eines Turmes am Eingang sind noch zu erkennen. Das hölzerne Geschoss ist eine Annahme.']),()=>{
      const f=facesOf(GATE),y=56.4;paint(SAND,ASHLAR,()=>k.solid(GATE,50,68.6,{openings:[[f[1].at(3),y+1.4,'pointed',2.5,3.4,1.2,'dark'],[f[3].at(3),y,'pointed',2.5,3.5,1.2,'door'],slit(f[1],3,64),...f.flatMap(g=>[slit(g,g.long*.5,66)])]}))
      const up=box(-36.6,12.6,3.8,3.6,132),g=facesOf(up);paint('#b9a98a',PLASTER,()=>k.solid(up,68.6,71.8,{openings:g.flatMap(h=>[pane(h,h.long*.3,70,.6,.9),pane(h,h.long*.7,70,.6,.9)])}));loose(OAK,WOOD,()=>g.forEach(h=>{for(const v of [68.7,69.75,71.05,71.6])block(h,-.05,h.long+.05,v,v+.18,.07);for(const u of [.1,.45,.55,.9])block(h,u*h.long-.1,u*h.long+.1,68.7,71.7,.09)}));lay(slopes(up,71.8,[[-36.6,12.6,77.6]]),71.8,{over:.5});point(-36.6,77.5,12.6,1.5)
    })
    k.using(story(['Second tower','Zweiter Turm'],['A second tower and earthworks guarded the group of rocks to the south.','Ein zweiter Turm und Erdwälle sicherten die Felsengruppe nach Süden.']),()=>{
      const f=facesOf(SOUTH);paint(WARM,RUBBLE,()=>k.solid(SOUTH,62,82,{openings:f.flatMap(g=>[slit(g,g.long/2,74),pane(g,g.long/2,79,.6,1)])}));lay(slopes(SOUTH,82,[[-18.6,42.2,88]]),82,{over:.5});point(-18.6,87.9,42.2,1.3)
      paint('#7a7548',EARTH,()=>{for(let i=0;i<25;i++){const x=-46+i*1.8,z=58+Math.sin(i*.2)*2;k.cone(x,z,4.2,1,ground(x,z)-1,ground(x,z)+1.9,9)}});loose(OAK,WOOD,()=>{for(let i=0;i<96;i++){const x=-48+i*.5,z=58+Math.sin((x+46)/5.4*.6)*2,y=ground(x,z)+1.2;k.beam([x,y,z],[x,y+2.2+.15*chance(x,z),z],.24)}})
    })
    k.using(story(['Toll gate on the road','Zollschranke an der Straße'],['A wall ran from the castle down to the road and ended in a gate that could be locked. A rampart across the way kept carts from passing anywhere else. The road from Prague by Gabel to Zittau ran through this gap.','Eine Mauer lief von der Burg zur Straße hinab und endete an einem verschließbaren Tor. Ein Wall quer zum Weg verhinderte, dass Fuhrwerke anderswo vorbeikamen. Durch diese Lücke führte die Straße von Prag über Gabel nach Zittau.']),()=>{
      const a=[-52.6,7.4],b=[-57.4,-9.6],c=[-61.2,-15.6],y=k=>ground(...k);climb([[...c,y(c)+3.6],[...b,y(b)+4],[...a,y(a)+5]],{thick:1.1})
      const g=ground(-63.4,-19.2),L=box(-61.9,-16.8,.9,1.5,32),R=box(-65.2,-22.2,.9,1.5,32);paint(SAND,ASHLAR,()=>{k.solid(L,g-2,g+4.4);k.solid(R,g-2,g+4.4)});loose(OAK,WOOD,()=>{const o=box(-63.55,-19.5,2.7,1.2,32);k.solid(o,g+3.7,g+4.4);const h=facesOf(box(-63.55,-19.5,2.3,.14,32));for(let i=0;i<9;i++)block(h[0],.3+i*.45,.62+i*.45,g+.15,g+3.6,.02)});saddle(box(-63.55,-19.5,4.2,1.8,32),g+4.4,g+6.8)
      paint('#7a7548',EARTH,()=>{for(let i=0;i<22;i++){const x=-69-i*1.05,z=-27.4-i*1.42;k.cone(x,z,4.4,1.1,ground(x,z)-1,ground(x,z)+2.2,9)}});loose(OAK,WOOD,()=>{for(let i=0;i<72;i++){const x=-67-i*.32,z=-24.6-i*.435,h=ground(x,z)+1.5;k.beam([x,h,z],[x,h+2.2+.15*chance(x,z),z],.24)}})
      p.cart(-56,-28,58,ground(-56,-28));p.horse(-53,-30.6,58,{y:ground(-53,-30.6)});for(const [x,z] of [[-58,-23],[-61,-24.4],[-66,-15]])p.person(x,z,roll()*360,{coat:'#8a6a48'})
    })
    for(const [x,z] of [[-20,18],[-16,24],[-26,14],[-28,20],[-33,14]])p.person(x,z,roll()*360,{coat:['#8a6a48','#6f6a55','#8c4e3a'][Math.floor(roll()*3)],helmet:roll()<.4,spear:roll()<.4})
  })
}

export const castle=surveyed({
  id:'karlsfried',office:'sn',survey:220,usual:1400,name:['Karlsfried Castle','Burg Karlsfried'],place:['Lückendorf near Zittau, Saxony','Lückendorf bei Zittau, Sachsen'],spot:[14.792561,50.834767],zero:400,seed:47,reach:110,farthest:1100,
  field:[-20,10,260,260],shade:[-20,10,95],fields:0,soil:{uGrass:'#667a40',uDry:'#7f8248',uSoil:'#7d7057',uRock:'#a59a87',uTree:'#3f5a31'},sun:[250,40],air:['#7ea9d3','#dde6ea'],
  stages:[[1400,['About 1400','Um 1400'],['A possible picture of the castle in the days when Zittau held it and carts paid toll below it. Only the outline of its layout is known.','Ein mögliches Bild der Burg, als Zittau sie innehatte und unter ihr Fuhrwerke Zoll zahlten. Bekannt ist nur ihre Anlage in groben Zügen.']],[2025,['Today','Heute'],['Rocks, a piece of the north wall and a few foundations in the woods.','Felsen, ein Stück der Nordmauer und wenige Grundmauern im Wald.']]],
  home:[[-20,72,10],292,20,110],mini:{view:[[-20,72,10],292,26,150],foot:-8},
  sights:[
    [['North wall today','Nordmauer heute'],[1,76,-4],325,2,25,2025],[['Remains from the court','Reste vom Hof aus'],[0,75,-3],205,10,24,2025],[['Way up to the gate','Weg hinauf zum Tor'],[-36.6,61,12.6],312,8,24,2025],[['Rocks from above','Felsen von oben'],[-20,66,14],205,48,90,2025],
    [['Gate tower','Torturm'],[-36.6,64,12.6],318,6,38,1400],[['Toll gate','Zolltor'],[-62,52,-18],332,9,30,1400],[['Court','Hof'],[-20,68,6],205,38,46,1400],[['Tower on the rock','Turm auf dem Felsen'],[-4,80,0],340,8,62,1400]],
  story:[
    ['In 1357 Emperor Charles IV had the castle built to guard the road from Bohemia to Zittau and to collect the toll. It was called Neuhaus at first. His bailiff for Upper Lusatia had his seat here.','1357 ließ Kaiser Karl IV. die Burg bauen, um die Straße von Böhmen nach Zittau zu schützen und Zoll zu erheben. Zuerst hieß sie Neuhaus. Hier saß sein Landvogt für die Oberlausitz.'],
    ['From 1364 the town of Zittau held the castle. Hussites burned it in 1424; it was won back and repaired. When it became a den of robbers under Johann von Wartenberg, the towns had it razed in 1442.','Seit 1364 hatte die Stadt Zittau die Burg inne. Hussiten brannten sie 1424 aus, sie wurde zurückgewonnen und ausgebessert. Als sie unter Johann von Wartenberg zum Raubnest wurde, ließen die Städte sie 1442 schleifen.'],
    ['Its stones were used elsewhere, in 1690 for the church of Lückendorf. Today a piece of the north wall and a few foundations stand on the rocks.','Ihre Steine wurden anderswo verbaut, 1690 für die Kirche von Lückendorf. Heute stehen ein Stück der Nordmauer und wenige Grundmauern auf den Felsen.']],
  about:['The ground and the rocks follow the official terrain model of Saxony, and the remains of today were drawn after photographs. The castle of about 1400 is a reconstruction by the makers of this app: two houses at right angles, a square tower, walls around the court, a gate at the road, a rampart and a second tower are described, but their exact places, heights, roofs and windows are assumptions.','Gelände und Felsen folgen dem amtlichen Geländemodell Sachsens, die heutigen Reste wurden nach Fotos gezeichnet. Die Burg um 1400 ist eine eigene Rekonstruktion: Zwei Gebäude im rechten Winkel, ein viereckiger Turm, Mauern um den Hof, ein Tor an der Straße, ein Wall und ein zweiter Turm sind beschrieben, ihre genauen Plätze, Höhen, Dächer und Fenster sind Annahmen.'],
  sources:[['Historisches Sachsen: Karlsfried Castle (in German)','https://www.historisches-sachsen.net/karlsfried.htm']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#7a4a3c']},woods:[3200,.75],land:(x,z,natural)=>Math.hypot(x-1,z+2)<8?Math.min(natural,74.4):natural,more
})
