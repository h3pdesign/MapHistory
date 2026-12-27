import {inValley} from './valley.js'
import town from './towns/rolandsbogen.js'
import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {arc,CLOTH,GLASS,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Rolandsbogen, the last window of Rolandseck castle. Everything is drawn by hand on the measured heights, after photographs from the terrace, the slope, the Rhine and the air.
const STONE='#73757a',PALE='#a09b92',FLOOR=15.4,LOW=15.6
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z]
function draw(k,ground,p){
  const m=mason(k,{stone:STONE,trim:PALE,roof:'#4d5157',metal:'#3e4247'}),{loose,block}=m,R=roofer(k,m,{ink:'#4d5157',edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:PALE,shade:'#3f3a34',lead:'#777468',ground})
  const rail=(path,y,ink='#4a4e52')=>loose(ink,PLAIN,()=>{for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),n=Math.max(1,Math.round(f.long/1.6)),h=u=>typeof y==='number'?y:ground(...f.at(u))+.1;for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n;for(const t of [.4,.7,1])k.beam(P(f.at(a),h(a)+t),P(f.at(b),h(b)+t),.045);k.beam(P(f.at(a),h(a)),P(f.at(a),h(a)+1),.06)}}})
  const bush=(x,z,r,h,ink='#5f7a3c')=>loose(ink,LEAVES,()=>{const y=ground(x,z)-.3;k.cone(x,z,r*.8,r,y,y+h*.45,8);k.cone(x,z,r,r*.3,y+h*.45,y+h,8)})

  k.using(story(['Roland’s Arch','Rolandsbogen'],['This window arch is all that stands of the castle of Rolandseck. It fell down in 1839. The poet Ferdinand Freiligrath called for gifts of money, and the arch was put up again in 1840.','Dieser Fensterbogen ist alles, was von der Burg Rolandseck aufrecht steht. 1839 stürzte er ein. Der Dichter Ferdinand Freiligrath rief zu Spenden auf, und 1840 wurde der Bogen wieder aufgebaut.']),()=>{
    // Seen from the terrace; u runs along the wall from the west to the east.
    const A=[-5.75,-.25],B=[3.5,3.55],f=face(A,B),L=f.long,T=1.75,q=(u,y)=>[u-L/2,y],F=FLOOR,W=f.frame(L/2,-T/2),c=4.95,w=1.42,s=F+5.6
    const jag=[[1.55,F+4.9],[1.35,F+5.6],[1.7,F+6.5],[1.5,F+7.1],[2,F+7.9],[2.2,F+8.8],[2.8,F+9.1],[2.95,F+9.6],[3.6,F+9.5],[3.9,F+9.8],[4.7,F+9.35],[5.4,F+9.45],[6,F+9],[6.5,F+9.05],[6.9,F+8.4],[7.4,F+8.1],[7.6,F+7.4],[8.2,F+7],[8.35,F+6],[8.15,F+5.1],[8.45,F+4.2],[8.4,F+3]]
    const edge=[[-.1,8],[L+.2,8],[L+.2,F+1.1],[9.1,F+1.25],[8.6,F+1.9],...[...jag].reverse(),[1.35,F+4],[.9,F+3.4],[.55,F+3.1],[.5,F+2],[-.1,F+1.6]].map(e=>q(...e))
    // The jambs are ragged, wider below on the left where stones are missing.
    const hole=[[c-w-.35,F+.85],[c+w+.05,F+.85],[c+w,F+2.2],[c+w-.12,F+3.6],[c+w+.08,F+4.6],...Array.from({length:11},(_,i)=>{const t=i/10*Math.PI;return [c+Math.cos(t)*w*(i%2?1:.95),s+Math.sin(t)*1.45*(i%2?1:.97)]}),[c-w+.06,F+4.6],[c-w-.15,F+3.7],[c-w+.02,F+2.8],[c-w-.4,F+1.9]].map(e=>q(...e))
    k.using({ink:STONE,kind:RUBBLE},()=>k.plate(W,edge,[hole],T))
    // The ring of thin stones around the arch, on both sides.
    for(const g of [f,face(f.at(L,-T),f.at(0,-T))])loose(PALE,PLAIN,()=>{const m0=g===f?c:L-c;for(let i=0;i<19;i++){const t=(i+.5)/19*Math.PI,a=[Math.cos(t),Math.sin(t)],e=(r,o)=>P(g.at(m0+a[0]*(w+r),.02+o),s+a[1]*(1.45+r));k.beam(e(.02,0),e(.56+(i%3)*.05,0),.14,.09)}})
    // Broken masonry: stones stand out of the ends, the rest of the wall that went on.
    k.using({ink:'#6f7176'},()=>{for(const [u,y,h,o,d] of [[.5,F-.4,2.4,.35,-1.9],[1,F+2.6,.9,.2,-1.8],[8.4,F-.4,2.2,.3,-1.9]])S.lump(f,u-.35,u+.35,y,y+h,o,d)})
    loose('#6d4a35',PLAIN,()=>k.lid(arc(...f.at(8.05,.1),.01,0,360,4),F+2));loose('#4b4038',PLAIN,()=>S.lump(f,7.35,8.05,F+2.3,F+2.75,.1,-.05))
  })
  k.using(story(['Stump of a round tower','Stumpf eines Rundturms'],['Below the arch a round tower props the edge of the rock. Of the castle that the archbishop of Cologne founded in 1122 little else is left.','Unter dem Bogen stützt ein Rundturm die Felskante. Von der Burg, die der Erzbischof von Köln 1122 gründete, ist sonst wenig übrig.']),()=>{
    const [x,z]=[4.3,3.6];k.using({ink:STONE},()=>{k.cone(x,z,4.35,3.95,3.5,FLOOR+.1,24);const a=arc(x,z,3.93,-20,160,12).reverse();S.ruin(a.map((c,i)=>[...c,FLOOR+.95+(i%3)*.08]),{thick:.55,rough:.12,foot:FLOOR,sunk:.4})});loose('#a59f94',PAVING,()=>k.lid(arc(x,z,3.85,0,360,24),FLOOR+.12))
  })
  const YARD=[[-10.4,-6.4],[-8.2,-4.4],[-5.6,-2.2],[-3,-.8],[4,1.6],[7.9,5],[6.4,7],[3.2,7.7],[-1,7.4],[-14,11],[-15,9]]
  k.using(story(['Terrace','Terrasse'],['The view through the arch goes to the Drachenfels. The knight Roland is said to have sat here until his death, looking down at the convent on the island of Nonnenwerth, where his bride had become a nun.','Der Blick durch den Bogen geht zum Drachenfels. Ritter Roland soll hier bis zu seinem Tod gesessen und auf das Kloster der Insel Nonnenwerth geschaut haben, in das seine Braut eingetreten war.']),()=>{
    S.yard(turned(YARD),6,FLOOR,'#a59f94');S.ruin([[7.8,5.4,FLOOR+1],[6.4,7,FLOOR+.9],[3.2,7.8,FLOOR+.9],[-.6,7.6,FLOOR+.9]],{thick:.5,rough:.1,foot:FLOOR-1});S.ruin([[-5.7,-2.1,FLOOR+1],[-8.2,-4.4,FLOOR+1],[-9.6,-5.6,FLOOR+1]],{thick:.5,rough:.1,foot:FLOOR-1})
    for(const [x,z,i] of [[-7.4,1.4,0],[-4.6,3.4,1],[-1.6,4.4,0],[-6.8,4.8,1],[1.4,5.2,0],[4.8,3.6,1],[-3.4,6.2,0]]){loose('#e3dfd6',PLAIN,()=>k.solid(turned([[x-.55,z-.4],[x+.55,z-.4],[x+.55,z+.4],[x-.55,z+.4]]),FLOOR+.7,FLOOR+.76));loose(i?'#b9595a':'#efece4',CLOTH,()=>k.solid(turned([[x-.6,z-.28],[x+.6,z-.28],[x+.6,z+.28],[x-.6,z+.28]]),FLOOR+.76,FLOOR+.79));loose('#4a4e52',PLAIN,()=>{k.cone(x,z,.05,.05,FLOOR,FLOOR+.7,5);for(const o of [-.95,.95]){k.solid(turned([[x+o-.2,z-.2],[x+o+.2,z-.2],[x+o+.2,z+.2],[x+o-.2,z+.2]]),FLOOR+.4,FLOOR+.45);k.beam([x+o*1.2,FLOOR,z],[x+o*1.2,FLOOR+.9,z],.05,.4)}})}
    for(const [x,z] of [[-5.4,1.6],[2.8,6.6],[6.6,4.8]]){loose('#d8d8d4',PLAIN,()=>k.cone(x,z,.04,.04,FLOOR,FLOOR+2.4,6));loose('#f4f1ea',PLAIN,()=>k.cone(x,z,.22,.1,FLOOR+2.3,FLOOR+2.75,8))}
    p.person(.6,4.2,20,{coat:'#8a5a4a'});p.person(-.3,4.4,20,{coat:'#4f6a86'});p.person(-8.6,3.2,80,{coat:'#3f4348'})
  })
  const house=turned([[-21.3,-10.5],[-10.2,-6.6],[-16.6,12],[-25.8,8.9]])
  k.using(story(['Restaurant','Restaurant'],['A long house of dark basalt with a very flat slate roof stands beside the arch. Its glazed front opens to the terrace.','Neben dem Bogen steht ein langes Haus aus dunklem Basalt mit sehr flachem Schieferdach. Seine verglaste Front öffnet sich zur Terrasse.']),()=>{
    k.using({ink:'#7d7a75'},()=>k.solid(house,4,18.7));const top=[[-17,-4.9],[-21,7.4]],near=(x,z)=>Math.hypot(x-top[0][0],z-top[0][1])<Math.hypot(x-top[1][0],z-top[1][1])?0:1,g=house.map(([x,z])=>[x+Math.sign(x+18.6)*.45,z+Math.sign(z-1)*.45])
    k.using({ink:'#4d5157',kind:SLATE},()=>g.forEach((a,i)=>{const b=g[(i+1)%4],r=near(...b),s=near(...a),e=P(a,18.75),h=P(b,18.75);r===s?R.up([e,h,P(top[r],20)]):R.up([e,h,P(top[r],20),P(top[s],20)])}));loose('#3f4348',PLAIN,()=>k.solid(g,18.6,18.76));k.using({ink:'#8d877c'},()=>k.solid(turned([[-21,2.2],[-19.8,2.6],[-20.2,3.8],[-21.4,3.4]]),18.8,20.9))
    // Small white windows in two floors.
    for(let i=0;i<4;i++){const f=face(house[i],house[(i+1)%4]);if(f.n[0]>.6)continue;const n=f.long>14?6:3,us=Array.from({length:n},(_,j)=>(j+.5)*f.long/n);m.dress(f.part(0,f.long,.05),[[16.3,us,{n:2,w:.55,h:1.35,gap:.08,kind:'rect',over:false,sill:true,deep:0,frame:['#e9e6de',.1],bars:[1,1]}],[13,us,{n:1,w:.8,h:1.25,gap:.08,kind:'rect',over:false,sill:true,deep:0,frame:['#e9e6de',.1],bars:[1,1]}]])}
    // The glazed front towards the terrace.
    const v=turned([[-10.2,-6.6],[-8.9,-6.2],[-15.3,12.5],[-16.6,12]]),f=face([-15.3,12.5],[-8.9,-6.2]),o=f.n[0]>0?f:face([-8.9,-6.2],[-15.3,12.5]);loose('#5a5f64',PLAIN,()=>k.solid(v,18.65,18.95));loose('#9fb2b8',GLASS,()=>S.lump(o,.1,o.long-.1,FLOOR,18.65,-.08,-.2));loose('#e9e6de',PLAIN,()=>{for(let i=0;i<=14;i++){const u=.1+i*(o.long-.2)/14;S.lump(o,u-.06,u+.06,FLOOR,18.65,.02,-.2)}S.lump(o,0,o.long,FLOOR,FLOOR+.75,.03,-.2);S.lump(o,0,o.long,17.7,17.8,.03,-.2)})
  })
  k.using(story(['Hall below the glass pavilion','Saal unter dem Glaspavillon'],['Three wide arched windows look out to the Rhine. The town of Remagen holds weddings in the hall. A pavilion of steel and glass stands on its roof.','Drei breite Bogenfenster schauen zum Rhein. In dem Saal schließt die Stadt Remagen Ehen. Auf seinem Dach steht ein Pavillon aus Stahl und Glas.']),()=>{
    const q=turned([[1,14],[-.3,20.2],[-.7,20.6],[-1.4,20.9],[-15.3,18.1],[-16.2,17.8],[-16.8,17.3],[-17.1,16.6],[-16.6,12],[-14.7,10.7]]);k.using({ink:'#83817d'},()=>k.solid(q,4,LOW-.3));loose('#6c675f',PLAIN,()=>k.solid(q.map(([x,z])=>[-8+(x+8)*1.025,15.8+(z-15.8)*1.05]),LOW-.4,LOW-.05));loose('#a59f94',PAVING,()=>k.lid(q,LOW))
    const f=face([-15.3,18.1],[-1.4,20.9]),s=f.n[1]>0?f:face([-1.4,20.9],[-15.3,18.1]),e=face([-.3,20.2],[1,14]),x=e.n[0]>0?e:face([1,14],[-.3,20.2]);m.dress(s.part(0,s.long,.05),[[11.7,[2.6,7.1,11.6],{n:1,w:1.9,h:2.2,gap:.1,kind:'round',over:false,sill:true,deep:0,frame:[PALE,.22],bars:[3,2]}]])
    loose('#ece9e2',PLAIN,()=>S.lump(s,11.5,12.4,ground(...s.at(12,.6))-.3,ground(...s.at(12,.6))+1.9,.06,-.05));S.door(x.part(0,x.long,.03),x.long-1.5,11.2,.85,2.7,{ink:'#eceae3',edge:PALE,round:true});loose('#8e9a9f',GLASS,()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)block(x,x.long-2.15+i*.35,x.long-1.9+i*.35,11.7+j*.42,12.02+j*.42,.12)})
    loose('#8f8a80',PLAIN,()=>{for(let i=0;i<5;i++)S.lump(x,x.long-2.7,x.long-.3,10,11.2-i*.24,.4+i*.35,-.1)})
    // Frame, glass and grey roof of the pavilion; its ridge runs from west to east.
    const g=turned([[-12.4,7.6],[-1.2,10],[-2.6,19.4],[-14.4,17]]),n=[.98,.2],R0=[[-13.6,12.3],[-1.7,14.7]];loose('#565b60',PLAIN,()=>{for(let i=0;i<4;i++){const f=face(g[i],g[(i+1)%4]),c=Math.round(f.long/2.3);for(let j=0;j<=c;j++)k.beam(P(f.at(f.long*j/c),LOW),P(f.at(f.long*j/c),18.3),.1);k.beam(P(g[i],18.3),P(g[(i+1)%4],18.3),.16);k.beam(P(g[i],LOW+1),P(g[(i+1)%4],LOW+1),.06)}});loose('#b9c7ca',GLASS,()=>{for(let i=0;i<4;i++){const f=face(g[i],g[(i+1)%4]);if(f.n[0]>.6)continue;S.lump(f,.1,f.long-.1,LOW,LOW+1,-.03,-.06)}})
    const out=([x,z])=>[-7.6+(x+7.6)*1.05,13.5+(z-13.5)*1.05],h=[...g].map(out).sort((a,b)=>a[0]-b[0]),west=h.slice(0,2).sort((a,b)=>a[1]-b[1]),east=h.slice(2).sort((a,b)=>a[1]-b[1]),r=R0.map(out),slope=(a,b,c,d)=>{k.polygon([P(a,18.35),P(b,18.35),P(d,19.75),P(c,19.75)]);k.polygon([P(b,18.33),P(a,18.33),P(c,19.73),P(d,19.73)])};loose('#cfcdc7',CLOTH,()=>{slope(west[0],east[0],r[0],r[1]);slope(west[1],east[1],r[0],r[1]);for(const [a,b,c] of [[...west,r[0]],[...east,r[1]]]){k.polygon([P(a,18.35),P(b,18.35),P(c,19.75)]);k.polygon([P(b,18.35),P(a,18.35),P(c,19.75)])}})
    for(let i=0;i<8;i++){const u=-12+i*1.45,z=16.6+i*.3;loose('#c0603a',PLAIN,()=>{k.solid(turned([[u-.5,z-.35],[u+.5,z-.35],[u+.5,z+.35],[u-.5,z+.35]]),LOW+.7,LOW+.76);k.cone(u,z,.05,.05,LOW,LOW+.7,5)})}
    rail([[-16.6,16.8],[-15.3,17.9],[-1.4,20.6],[-.5,20],[.7,14.2]],LOW);S.ruin([[1.5,13.6,17.2],[1.9,11.4,17.3],[.8,9.2,17.1],[-.4,8,16.6]],{thick:.7,rough:.2,sunk:2})
    loose('#d9d9d6',PLAIN,()=>k.cone(-1.8,21.3,.07,.05,8,24.5,6));const l=(u,v)=>[-1.75+u,24.3-v,21.3+u*.3];loose('#c8453c',CLOTH,()=>{for(const [a,b] of [[0,.4],[.8,1.2]]){const s=[l(0,b),l(1.5,b+.1),l(1.5,a+.1),l(0,a)];k.polygon(s);k.polygon([...s].reverse())}});loose('#f0eee8',CLOTH,()=>{const s=[l(0,.8),l(1.5,.9),l(1.5,.5),l(0,.4)];k.polygon(s);k.polygon([...s].reverse())})
  })
  k.using(story(['Vineyard and viewpoint','Weinberg und Aussichtsplatz'],['A small vineyard grows below the arch. In January 2015 part of the old supporting wall and the steps slid down the slope. A long pale wall holds it today.','Unter dem Bogen wächst ein kleiner Weinberg. Im Januar 2015 rutschten ein Teil der alten Stützmauer und die Treppe den Hang hinab. Heute sichert ihn eine lange helle Mauer.']),()=>{
    const way=[[2.6,22.6],[5.2,26.2],[10.6,22.8],[17,18.4],[21,15.4],[24,11.4],[31.4,8.6]],y=way.map(([x,z])=>ground(x-1,z-1.4)+1.1);S.ruin(way.map((c,i)=>[...c,y[i]]),{thick:.7,rough:.05,sunk:7,ink:'#c2b9a6'});S.ruin([[31.4,8.6,5.4],[28.6,4],[25.6,2.6]].map(([x,z])=>[x,z,5.4]),{thick:.6,rough:.1,sunk:4})
    S.yard(turned([[31,8.4],[28.4,4],[25.6,2.8],[22.4,8.8],[24.2,11]]),0,4.6,'#9b958b');loose('#77736b',WOOD,()=>{for(const [x,z] of [[27.6,5.4],[25.4,8.4]])k.solid(turned([[x-.8,z-.25],[x+.8,z-.25],[x+.8,z+.25],[x-.8,z+.25]]),5,5.1)});rail([[31,8.3],[28.4,4.1],[25.6,2.9]],4.6)
    // Steps wind down from the hall through the vines.
    loose('#a8a398',PAVING,()=>{const c=[[1.8,18.8],[4.4,21.4],[8.2,20.6],[12,18],[16.6,15.2],[20.6,12.2],[22.8,9.8]];for(let i=1;i<c.length;i++){const f=face(c[i-1],c[i]),n=Math.ceil(f.long/.8);for(let j=0;j<n;j++){const u=f.long*(j+.5)/n,a=f.at(u);k.using({ink:j%4?'#a8a398':'#8e897f'},()=>S.lump(f,u-.38,u+.38,ground(...a)-.4,ground(...a)+.16,.8,-.8))}}})
    loose('#a8a398',PAVING,()=>{const c=[[4.4,21.4],[6.8,17.6],[7.6,13.4],[5.4,10],[2.6,9]];for(let i=1;i<c.length;i++){const f=face(c[i-1],c[i]),n=Math.ceil(f.long/.8);for(let j=0;j<n;j++){const u=f.long*(j+.5)/n;S.lump(f,u-.38,u+.38,ground(...f.at(u))-.4,ground(...f.at(u))+.18,.7,-.7)}}})
    for(let i=0;i<9;i++){const x=9.4+i*1.6,a=7+i*.35,b=17.6-i*1.05;loose(['#6f8a3d','#7a9341','#658038'][i%3],LEAVES,()=>{for(let z=a;z<b-1;z+=2)k.beam([x,ground(x,z)+.75,z],[x,ground(x,z+1.8)+.75,z+1.8],.4,1)});loose('#8d7a60',WOOD,()=>{for(let z=a;z<b;z+=2.6)k.beam([x,ground(x,z)-.2,z],[x,ground(x,z)+1.6,z],.07)})}
    p.person(26.6,6.8,60,{coat:'#5b6b50'})
  })
  for(let i=0;i<16;i++){const a=i*.7;bush(-1+i*1.1,9.2+(i%3)*.9+(i>9?3:0),.55+(i%4)*.12,.8+(i%3)*.3,['#5f7a3c','#74873f','#4f6d34'][i%3])}
  S.crag([[-18,30],[-10,33],[-3,31],[3,29.4],[5,25],[-3,23.6],[-10,22.6],[-17,22]],[[-15.6,25],[-10,27],[-3.4,26.6],[1.6,25.4],[2.6,23.6],[-3,22.8],[-9.6,21.8],[-15,21]],0,8.4,['#8d8272','#7c7265','#9a8e7c'])
  for(const [x,z,h] of [[-14,-14,9],[-7,-12,8],[-20,-16,10],[0,-10,8],[5,-7,6],[10,-3,7],[12,-9,8],[-28,-4,10],[-30,8,11],[-27,18,12],[-22,23,11],[33,-2,8],[38,6,8],[22,-8,8],[30,18,7]])p.tree(x,z,{kind:'crown',h,ink:h>8.5?'#4f6d34':'#5f7a3b'})
}
export const castle=inValley(town,{river:-90.8},{
  id:'rolandsbogen',name:['Rolandsbogen','Rolandsbogen'],place:['Remagen-Rolandswerth, Germany','Remagen-Rolandswerth, Deutschland'],spot:[7.20428,50.64029],zero:140,survey:45,office:'rp',park:50,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{without:[[-40,-25],[20,-25],[20,30],[-40,30]],wall:[STONE,RUBBLE],trim:PALE,roof:['#4d5157',SLATE],chimneys:false,finial:0},
  clear:(x,z)=>x>-29&&x<34&&z>-12&&z<32,mini:{view:[[-5,15,6],155,12,56],foot:9.6},
  soil:{uGrass:'#667a3e',uDry:'#8a7d58',uSoil:'#87735c',uRock:'#7c7468',uTree:'#4a6033',uPath:'#a89d88',uWater:'#4f6558'},
  more:(k,ground,p)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground,p)),
  about:['Outlines and heights of arch, houses and ground come from the official survey of today and its aerial picture. The arch is drawn stone edge by stone edge after photographs from both sides, taken since its ivy was cut off in 2011. The side of the restaurant towards the forest and its windows are estimated.','Umrisse und Höhen von Bogen, Häusern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Die Kanten des Bogens sind nach Fotografien von beiden Seiten gezeichnet, aufgenommen, seit 2011 sein Efeu entfernt wurde. Die Waldseite des Restaurants und ihre Fenster sind geschätzt.'],
  stages:[[2025,['Today','Heute'],['The rebuilt arch with a restaurant and its terrace.','Der wieder aufgebaute Bogen mit Restaurant und Terrasse.']]],
  home:[[-3,16,6],152,8,58],
  sights:[[['Through the arch to the Drachenfels','Durch den Bogen zum Drachenfels'],[-1.2,19.6,1.6],191,-4,13],[['From the slope below','Vom Hang darunter'],[0,17,2],20,-4,26],[['Hall and pavilion','Saal und Pavillon'],[-6,15,16],165,6,34],[['Vineyard and viewpoint','Weinberg und Aussichtsplatz'],[16,8,12],128,22,46],[['From above','Von oben'],[0,12,8],170,55,75]],
  story:[
    ['Archbishop Frederick of Cologne had the castle of Rolandseck built in 1122 to guard the southern border of his lands.','Erzbischof Friedrich von Köln ließ die Burg Rolandseck 1122 zum Schutz der Südgrenze seines Landes bauen.'],
    ['It was destroyed in the Burgundian war of 1475, rebuilt, and badly damaged in 1632. An earthquake in 1673 brought the ruin down, and in 1839 the last arch fell too.','Im Burgundischen Krieg wurde sie 1475 zerstört, wieder aufgebaut und 1632 schwer beschädigt. Ein Erdbeben brachte die Ruine 1673 zum Einsturz, und 1839 fiel auch der letzte Bogen.'],
    ['Ferdinand Freiligrath collected money, and Ernst Friedrich Zwirner, the master builder of Cologne cathedral, drew the plans for the new arch of 1840. It is a favourite sight of the romantic Rhine.','Ferdinand Freiligrath sammelte Geld, und der Kölner Dombaumeister Ernst Friedrich Zwirner zeichnete die Pläne für den neuen Bogen von 1840. Er ist ein Lieblingsziel der Rheinromantik.']],
  sources:[['KuLaDig: Rolandsbogen und Burg Rolandseck','https://www.kuladig.de/Objektansicht/Drucken/KLD-247131']]
})
