import {inValley} from './valley.js'
import town from './towns/engers.js'
import {pave} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {palace} from './electors.js'
import {arc,ASHLAR,grow,IRON,middle,PAVING,PLAIN,PLASTER,rect,frame,RUBBLE,SLATE} from './kit.js'
import {turned} from './roofs.js'

// Engers Palace. Drawn by hand on the measured outlines, eaves and ridges, after photographs from the river, the court and the air.
// All places are [u, w]: u metres along the front to the river, to the right as seen from there, w metres from that front towards the court.
const L=(u,w)=>[-2.55+u*.9688+w*.248,10.25+u*.248-w*.9688],R=list=>list.map(p=>L(...p)),AXIS=14.35
const WHITE='#f3f0e6',TRIM='#d3d8e2',SLATES='#565a60',CREAM='#ead9ad',SAND='#e4d6b4',LAVA='#6a605a',PIER='#b99b7d',IRONS='#33383a'
const EAVE=20,HOUSE=R([[-28.85,0],[28.85,0],[28.85,20.5],[16.6,20.5],[16.6,12],[-16.6,12],[-16.6,20.5],[-28.85,20.5]])
const mirrored=half=>[...half.map(([u,w])=>[-u,w]).reverse(),...half]
const RIVER=R(mirrored([[5.6,-3.75],[6.45,-3.6],[7.15,-3.05],[7.95,-1.7],[8.3,-.8],[8.35,0],[8.35,3]])),COURT=turned(R(mirrored([[5.3,15],[5.85,14.9],[6.3,14.6],[7,13.3],[7.1,12.7],[7.1,12],[7.1,9]])))
const YARD=R([[-27.5,21],[-27.5,46],[-24,55],[-17,63],[-8,69],[0,71.5],[8,69],[17,63],[24,55],[27.5,46],[27.5,21],[16.8,20.6],[16.8,12.2],[-16.8,12.2],[-16.8,20.6]])
const story=(name,text)=>({item:{name,text}})

function draw(k,ground,p,data){
  const m=mason(k,{stone:WHITE,trim:TRIM,roof:SLATES,metal:'#3b3d42'}),{block,loose}=m,t=palace(k,m,{trim:TRIM,iron:IRONS,slate:SLATES}),{P,win,strip}=t,wall=(ring,y0,y1,openings,ink=WHITE)=>k.using({ink,kind:PLASTER},()=>k.solid(ring,y0,y1,{openings}))
  const V=(u,w,y)=>{const [x,z]=L(u,w);return [x,y,z]}
  pave(data,YARD)

  // Floors by the height of their sills: towards the river tall windows with railings, towards the court shorter ones.
  const river=(f,u,w=1.4,more)=>[win(f,u,6.95,w,3.75,{railing:.85,bars:[4,7],...more}),win(f,u,12.15,w,3.65,{railing:.85,bars:[4,7],...more}),win(f,u,17.45,w,1.65,{railing:.7,bars:[4,3],cross:0,...more})]
  const court=(f,u,w=1.25,more)=>[win(f,u,8.65,w,2.3,{bars:[4,4],...more}),win(f,u,13.3,w,2.25,{bars:[4,4],...more}),win(f,u,17.7,w,1.25,{bars:[4,2],cross:0,...more})]
  const belts=[[11.72,.34],[16.75,.34]],yard=[[12.25,.34],[16.75,.34]]

  k.using(story(['Main house','Hauptbau'],['Three wings around a court open to the village. The elector of Trier had them built from 1759 to 1762 by his court architect Johannes Seiz. The walls are white, their strips and frames a pale blue.','Drei Flügel um einen zum Ort hin offenen Hof. Der Kurfürst von Trier ließ sie von 1759 bis 1762 von seinem Hofbaumeister Johannes Seiz bauen. Die Wände sind weiß, ihre Streifen und Rahmen hellblau.']),()=>{
    const F=facesOf(HOUSE),open=[],mid=28.85,axes=[9.5,12.6,16,19.4,22.9,26.4]
    for(const a of axes)for(const s of [-1,1]){open.push(...river(F[0],mid+s*a));open.push(win(F[0],mid+s*a,3.5,1.35,1.15,{bars:[4,2],cross:0,key:false,e:.16}))}
    for(const s of [-1,1])for(const a of [21.15,28.35])strip(F[0],mid+s*a,2.2,19.4,[[6.3,.3],...belts])
    // Court side of the long house and the fronts of the two wings.
    for(const a of [8.75,11.75,14.85])for(const s of [-1,1]){open.push(...court(F[4],16.6+s*a));open.push(win(F[4],16.6+s*a,7.5,1.2,.5,{kind:'rect',bars:[2,1],cross:0,key:false,e:.12,sill:0}))}
    for(const f of [F[2],F[6]]){for(const u of [2.6,6.1,9.6])open.push(...court(f,u));for(const u of [.55,11.7])strip(f,u,6.8,19.4,yard);loose('#5d6266',PLAIN,()=>block(f,f===F[2]?1.35:10.75,f===F[2]?1.47:10.87,7.2,19.6,.16))}
    for(const f of [F[3],F[5]]){const far=f===F[3];for(const u of [1.9,4.2,6.7]){const v=far?u:8.5-u;if(u===6.7){open.push(...court(f,v,.95).slice(1));open.push(win(f,v,7.5,1.1,2.9,{back:'door',bars:[2,2],sill:0}))}else open.push(...court(f,v,.95))}strip(f,far?.5:8,6.8,19.4,yard)}
    // The ends of the house: the two axes next to the river are painted or walled up above.
    for(const f of [F[1],F[7]]){const e=f===F[1];for(const [i,w] of [2.6,5.9,9.2,12.3,15.4,18.4].entries()){const u=e?w:20.5-w;if(i<2){open.push(win(f,u,7,1.3,3.5,{bars:[4,7]}));t.rim(f,u,12.4,1.3,3.2,{o:.05});t.rim(f,u,17.6,1.3,1.4,{o:.05})}else open.push(...court(f,u,1.2,{key:false}))}for(const u of [.5,20])strip(f,u,2.4,19.4,yard)}
    wall(HOUSE,-1,EAVE,open)
    // Belts: the river side has its rooms a little lower.
    for(const [f,list] of F.map((f,i)=>[f,i?yard:belts]))for(const [y,h] of [...list,...f===F[0]?[[6.3,.3]]:[]])loose(TRIM,PLAIN,()=>{block(f,-.08,f.long+.08,y,y+h,.11);block(f,-.14,f.long+.14,y+h*.68,y+h,.2)})
    t.cornice(HOUSE,EAVE)
    const at=(d,y)=>[grow(HOUSE,d),y];t.mansard([at(.5,19.92),at(-.15,20.3),at(-.85,21.55),at(-1.2,22.75),at(-1.05,22.8),at(-1.1,23)])
    const b=grow(HOUSE,-1.1).map(([x,z])=>[x,22.98,z]),top=25.95,[A,B,C,D]=[V(-22.75,14.4,top),V(-22.75,6,top),V(22.75,6,top),V(22.75,14.4,top)]
    t.slopes([[b[0],b[1],C,B],[b[1],b[2],D,C],[b[2],b[3],D],[b[3],b[4],C,D],[b[4],b[5],B,C],[b[5],b[6],A,B],[b[6],b[7],A],[b[7],b[0],B,A]]);t.ridge(A,B,C,D);for(const [i,q] of [[0,B],[1,C],[2,D],[3,D],[6,A],[7,A]])t.ridge(b[i],q)
    const low=(f,u)=>t.dormer(f,u,20.85,.5,{w:1.15,h:1.6,wide:.78,high:1.35,deep:1.5}),high=(f,u)=>t.dormer(f,u,24.1,2.9,{w:.85,h:1,wide:.5,high:.75,deep:1.9,rise:.36,bars:false})
    for(const a of [10.8,14.3,17.8,21.3,24.8])for(const s of [-1,1])low(F[0],mid+s*a);for(const u of [-20.2,-13.6,-9.2,9.6,16,22.4])high(F[0],mid+u)
    for(const a of [8.7,14.2])for(const s of [-1,1])low(F[4],16.6+s*a);for(const a of [8.4,13.8])for(const s of [-1,1])high(F[4],16.6+s*a)
    for(const f of [F[2],F[6]]){low(f,3);low(f,9.3);high(f,6.1)}for(const f of [F[1],F[7]]){for(const u of [4.5,10.2,16])low(f,u);for(const u of [7.5,13.2])high(f,u)}for(const f of [F[3],F[5]]){low(f,f===F[3]?3:5.5);high(f,f===F[3]?1.6:6.9)}
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(rect(frame(...L(21.6,6.3),AXIS+90),1.9,1.1),24.5,27.6));loose(TRIM,PLAIN,()=>k.solid(rect(frame(...L(21.6,6.3),AXIS+90),2.15,1.35),27.4,27.7))
  })

  /** The hood over a bay: a steep slope along its outline, then a flat one up to the point in the middle of the house. */
  const hood=(ring,tip,eave)=>{const at=(d,y)=>[grow(ring,d),y];t.mansard([at(-.45,eave),at(-.9,21.7),at(-1.35,22.85),at(-1.2,22.9),at(-1.25,23.08)]);const b=grow(ring,-1.25).map(([x,z])=>[x,23.06,z]);t.slopes(b.map((q,i)=>[q,b[(i+1)%b.length],tip]))}
  const bay=(ring,belts,foot,eave)=>{for(const [y,h] of belts)t.belt(ring,y,h,.14);t.cornice(ring,eave,{o:.55});loose(TRIM,PLAIN,()=>k.solid(grow(ring,.1),eave-.02,eave+.28));t.belt(ring,foot,.4,.16)}
  const flat=(ring,long)=>facesOf(ring).find(f=>Math.abs(f.long-long)<.05),corners=ring=>facesOf(ring).filter(f=>Math.abs(f.long-Math.hypot(.8,1.35))<.06||Math.abs(f.long-Math.hypot(.7,1.3))<.06)
  const TIP=V(0,4.6,26.85),TOP=V(0,7.4,26.85)

  k.using(story(['Bay towards the river','Risalit zum Rhein'],['The bay with its round corners holds the Hall of Diana, painted by Januarius Zick in 1760. Today it is a concert hall. The gilded arms on the balcony are those of the elector Johann Philipp of Walderdorff.','Hinter dem Risalit mit den runden Ecken liegt der Dianasaal, den Januarius Zick 1760 ausmalte. Heute finden hier Konzerte statt. Das vergoldete Wappen am Balkon ist das des Kurfürsten Johann Philipp von Walderdorff.']),()=>{
    const f=flat(RIVER,11.2),c=f.long/2,open=[]
    for(const a of [-3.4,0,3.4]){const w=a?1.45:1.75;open.push(win(f,c+a,6.75,w,4,{railing:a?.9:0,bars:[4,7]}),win(f,c+a,12.05,w,3.75,{bars:[4,7]}),win(f,c+a,17.45,w,1.75,{bars:[4,3],cross:0}))}
    for(const g of corners(RIVER)){open.push(...river(g,g.long/2,1.05,{e:.16}));open.push(win(g,g.long/2,3.3,.95,1.3,{bars:[2,2],cross:0,key:false,e:.14}))}
    wall(RIVER,-1,20.3,open);for(const a of [-5.15,-1.72,1.72,5.15])strip(f,c+a,6.2,19.7,belts,{w:a*a>9?1.05:.9,o:.2})
    bay(RIVER,[...belts,[6.1,.4]],2,20.3);hood(RIVER,TIP,20.5)
    // The balcony on four heads.
    loose(TRIM,PLAIN,()=>{k.solid(turned([f.at(-.5,-.1),f.at(c*2+.5,-.1),f.at(c*2+.5,1.5),f.at(-.5,1.5)]),11.62,11.92);block(f,-.6,c*2+.6,11.8,11.95,1.6);for(const a of [-5.15,-1.72,1.72,5.15]){block(f,c+a-.24,c+a+.24,11.05,11.62,1.05);block(f,c+a-.2,c+a+.2,10.45,11.05,.7);const [x,z]=f.at(c+a,.5);k.cone(x,z,.16,.27,9.9,10.5,7)}})
    t.scrolls(f,[-.45,11.95],[c*2+.45,11.95],{h:1,out:1.42,every:.95});for(const s of [0,1]){const g=face(f.at(s?c*2+.45:-.45,s?1.42:0),f.at(s?c*2+.45:-.45,s?0:1.42));t.scrolls(g,[0,11.95],[1.42,11.95],{h:1,out:0,every:.7})}
    loose('#d9a637',PLAIN,()=>{const q=i=>P(f,c+Math.cos(i*.5236)*.55,12.55+Math.sin(i*.5236)*.65,1.5);k.polygon(Array.from({length:12},(_,i)=>q(i)));for(let i=0;i<12;i++)k.beam(q(i),q(i+1),.2,.12)});loose('#b5533a',PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>P(f,c+Math.cos(i*.628)*.36,12.55+Math.sin(i*.628)*.44,1.6))))
    t.arms(f.part(0,c*2,-.3),c,20.55,4.6);for(const [a,e] of [[-4.7,-.4],[4.7,-.4]]){const [x,z]=f.at(c+a,e);loose(TRIM,PLAIN,()=>k.solid(rect(frame(x,z,f.turn),1.1,.8),20.5,20.8));m.figure(x-.25,20.8,z,1.9,{ink:'#efece2',turn:f.turn+80});m.figure(x+.35,20.8,z+.1,1.5,{ink:'#efece2',turn:f.turn+110,arm:true})}
    for(const s of [-1,1]){const [x,z]=L(s*7.3,-1.9);m.vase(x,20.5,z,2,{ink:'#efece2'})}for(const a of [-3.3,3.3])t.dormer(f,c+a,21.05,.75,{w:1,h:1.35,wide:.66,high:1.05,deep:1.6})
  })

  k.using(story(['Bay towards the court','Risalit zum Hof'],['The portal in the middle axis leads to the staircase. Above it stand the arms of the builder with putti and griffins.','Das Portal in der Mittelachse führt ins Treppenhaus. Darüber steht das Wappen des Bauherrn mit Putten und Greifen.']),()=>{
    const f=flat(COURT,10.6),c=f.long/2,open=[]
    for(const a of [-3.4,3.4])open.push(win(f,c+a,7.85,1.45,3.55,{bars:[4,7]}),win(f,c+a,12.95,1.45,3.25,{railing:.95,bars:[4,6]}),win(f,c+a,17.6,1.45,1.8,{railing:.9,bars:[4,3],cross:0}))
    open.push(win(f,c,7.45,2.15,3.75,{back:'door',sill:0,e:.3,o:.16}),win(f,c,13,1.75,3.3,{bars:[4,6]}),win(f,c,17.6,1.75,1.8,{railing:.9,bars:[4,3],cross:0}))
    for(const g of corners(COURT))open.push(win(g,g.long/2,8.5,.85,2.9,{bars:[2,6],e:.15}),win(g,g.long/2,12.95,.85,3.2,{railing:.95,bars:[2,6],e:.15}),win(g,g.long/2,17.6,.85,1.75,{railing:.9,bars:[2,3],cross:0,e:.15}))
    wall(COURT,4,20.4,open);for(const a of [-4.95,-1.75,1.75,4.95])strip(f,c+a,7.1,19.8,yard,{w:a*a>9?1:.85,o:.2})
    // Rusticated piers beside the door, and the balcony with its balusters.
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<8;i++)block(f,c+s*1.7-.42,c+s*1.7+.42,7.35+i*.52,7.82+i*.52,.32);for(const s of [-1,1]){block(f,c+s*1.7-.35,c+s*1.7+.35,11.5,12.2,.95);block(f,c+s*1.7-.28,c+s*1.7+.28,11,11.5,.6)}block(f,c-.3,c+.3,11.25,12.2,.8);block(f,c-2.3,c+2.3,12.2,12.5,1.35)});m.balustrade(f,c-2.2,c+2.2,12.5,{h:1,every:4.4,step:.42,out:1.15,ink:TRIM});for(const s of [-1,1]){const g=face(f.at(c+s*2.05,s<0?0:1.15),f.at(c+s*2.05,s<0?1.15:0));m.balustrade(g,0,1.15,12.5,{h:1,every:3,step:.42,ink:TRIM,pier:.2})}
    bay(COURT,yard,7,20.4);hood(COURT,TOP,20.6);t.slopes([[V(-6,4.6,24.4),V(-6,7.4,24.4),TOP,TIP],[V(6,4.6,24.4),V(6,7.4,24.4),TOP,TIP]]);t.ridge(TIP,TOP);t.flag(...L(0,6),26.8,5.6,'#efeee8')
    t.arms(f.part(0,c*2,-.3),c,20.6,3.9,{beasts:false});for(const s of [-1,1]){const [x,z]=f.at(c+s*1.5,-.3);m.figure(x,20.7,z,2.3,{ink:'#efece2',turn:f.turn+90-s*30,arm:true});const [a,b]=f.at(c+s*4.75,-.35);loose(TRIM,PLAIN,()=>k.solid(rect(frame(a,b,f.turn),.9,.8),20.6,20.95));m.figure(a,20.95,b,1.75,{ink:'#efece2',turn:f.turn+90,arm:s>0});m.vase(a,21.7,b,1,{ink:'#efece2'});const [e,g]=L(s*6.5,13.6);m.vase(e,20.6,g,2.1,{ink:'#efece2'})}
    for(const a of [-3.1,3.1])t.dormer(f,c+a,21.15,.75,{w:1,h:1.35,wide:.62,high:1,deep:1.6});t.dormer(f,c,24,3.1,{w:.85,h:1,wide:.5,high:.75,deep:1.9,bars:false})
  })

  k.using(story(['Stairs to the river','Treppe zum Rhein'],['From the hall two pairs of flights go down to the garden terrace on the bank, with railings of wrought iron between piers of sandstone.','Vom Saal führen zwei Paar Treppenläufe hinab zur Gartenterrasse am Ufer, mit schmiedeeisernen Geländern zwischen Pfeilern aus Sandstein.']),()=>{
    const f=face(L(-20,-3.75),L(20,-3.75)),u=a=>a+20,plaster='#efece2',G=2,H=4.35,T=6.35,M=3,slab=(a,b,o0,o1,y)=>{k.using({ink:plaster,kind:PLASTER},()=>k.solid(turned([f.at(u(a),o0),f.at(u(b),o0),f.at(u(b),o1),f.at(u(a),o1)]),0,y-.22));loose(LAVA,PLAIN,()=>k.solid(turned([f.at(u(a)-.05,o0),f.at(u(b)+.05,o0),f.at(u(b)+.05,o1+.08),f.at(u(a)-.05,o1+.08)]),y-.24,y))}
    const pier=(a,o,y,h=1.25,ink=PIER)=>{const [x,z]=f.at(u(a),o),g=frame(x,z,f.turn);loose(ink,PLAIN,()=>{k.solid(rect(g,.52,.52),y-.1,y+h);k.solid(rect(g,.68,.68),y+h,y+h+.16)})},iron=(a,y0,b,y1,o)=>t.scrolls(f.part(0,40,o),[u(a),y0],[u(b),y1],{out:0,every:.85})
    slab(-1.9,1.9,.05,3.1,T);slab(-1.6,1.6,4.7,8.6,M)
    for(const s of [-1,1]){
      t.steps(f,[u(s*5.3),H],[u(s*1.9),T],.25,3,{ink:LAVA,under:[plaster,PLASTER,0]});slab(Math.min(s*5.3,s*8.4),Math.max(s*5.3,s*8.4),.05,5.9,H)
      t.steps(f,[u(s*1.6),M],[u(s*5.3),H],3.4,5.9,{ink:LAVA,under:[plaster,PLASTER,0]});t.steps(f,[u(s*4.6),G],[u(s*1.6),M],6.2,8.6,{ink:LAVA,under:[plaster,PLASTER,0]})
      iron(...s<0?[-5.3,H,-1.9,T]:[1.9,T,5.3,H],3);iron(...s<0?[-5.3,H,-1.6,M]:[1.6,M,5.3,H],5.9);iron(...s<0?[-4.6,G,-1.6,M]:[1.6,M,4.6,G],8.55);iron(Math.min(s*5.5,s*8.3),H,Math.max(s*5.5,s*8.3),H,5.85)
      const g=face(f.at(u(s*8.35),s<0?.1:5.8),f.at(u(s*8.35),s<0?5.8:.1));t.scrolls(g,[0,H],[g.long,H],{out:0,every:.85})
      for(const [a,o,y] of [[1.9,3,T],[5.35,3,H],[8.3,5.8,H],[5.35,5.8,H],[1.7,5.8,M],[1.6,8.5,M],[4.7,8.5,G],[8.3,.4,H]])pier(s*a,o,y)
    }
    iron(-1.8,T,1.8,T,3);iron(-1.5,M,1.5,M,8.5)
    // The arched door under the upper landing.
    loose('#d8d4ca',PLAIN,()=>m.arch(f,u(0),M,4.6,.62,.3,3.2,8));loose('#4d5a5c',PLAIN,()=>k.polygon([P(f,u(-.62),M,3.13),P(f,u(.62),M,3.13),...Array.from({length:7},(_,i)=>P(f,u(Math.cos(i*.5236)*.62),4.6+Math.sin(i*.5236)*.62,3.13))]))
  })

  k.using(story(['Garden terrace','Gartenterrasse'],['Clipped plane trees shade the tables on the terrace above the towpath.','Geschnittene Platanen beschatten die Tische auf der Terrasse über dem Treidelpfad.']),()=>{
    const path=[[-31.5,-6],[-31.5,-15],[-30.6,-17.6],[-28.6,-18.7],[-1.8,-18.9]],end=[[1.8,-18.9],[24.5,-18.9],[25,-18.6],[25,-9.5]]
    for(const q of [path,end])for(let i=1;i<q.length;i++){const f=face(L(...q[i-1]),L(...q[i]));k.using({ink:'#eceae1',kind:PLASTER},()=>k.solid(rect(f.frame(f.long/2),f.long+.3,.5),-.8,2.75));loose('#c9c4b8',PLAIN,()=>k.solid(rect(f.frame(f.long/2),f.long+.4,.66),2.7,2.85))}
    const g=face(L(-28,-18.9),L(24,-18.9));loose('#b8432f',14,()=>{for(let u=1.2;u<51;u+=2.6)if(Math.abs(u-28)>2.5){const [x,z]=g.at(u,.42);k.cone(x,z,.34,.4,2.45,2.95,6)}})
    for(const [a,b] of [[-29,-9.6],[4.8,23.4]])t.clipped(L(a,-14.6),L(b,-14.6),2,2.1,4.7,3.6,{every:3.3})
    for(const [u,w,r] of [[-14,-6,1.7],[-18,-9,1.4],[-22.6,-6.5,1.4],[10.6,-6,1.5],[13.6,-8.4,1.5],[16.5,-6.2,1.5],[19.4,-8.6,1.6]]){const [x,z]=L(u,w);t.parasol(x,z,2,r)}
    for(const [u,w] of [[-26,-3],[25.6,-4.5]]){const f=face(L(u-2.2,w-4),L(u+2.2,w-4));loose('#efece4',9,()=>{for(let i=0;i<6;i++){const a=i/6*Math.PI,b=(i+1)/6*Math.PI,q=(c,o)=>P(f,2.2-Math.cos(c)*2.2,4.4+Math.sin(c)*.75,o);if(u<0)k.quad(q(a,3.5),q(b,3.5),q(b,-3.5),q(a,-3.5))}});if(u<0)loose('#8c8a84',PLAIN,()=>{for(const a of [0,4.4])for(const o of [3.4,-3.4])k.beam(P(f,a,1.8,o),P(f,a,4.45,o),.1)})}
  })

  k.using(story(['Court and gate','Ehrenhof und Tor'],['Two small guard houses and a gate of wrought iron close the court towards the village. Lions with shields sit on the piers.','Zwei kleine Wachhäuser und ein schmiedeeisernes Tor schließen den Hof zum Ort ab. Auf den Pfeilern sitzen Löwen mit Wappenschilden.']),()=>{
    // The ring of cobbles in the gravel.
    const egg=(a,b,c)=>Array.from({length:40},(_,i)=>{const q=i/40*2*Math.PI,s=Math.sin(q);return [Math.cos(q)*a*(1+.12*s),c-s*b]}),E1=egg(9.6,17.6,37.5),E2=egg(6.6,14.2,37.5),lay=(u,w,h=.05)=>{const [x,z]=L(u,w);return [x,ground(x,z)+h,z]}
    loose('#8f8778',PAVING,()=>{E1.forEach((a,i)=>{const b=E1[(i+1)%40],c=E2[(i+1)%40],d=E2[i];t.up([a,b,c,d].map(q=>lay(...q)))});for(const [a,b,w0,w1] of [[5.6,4.6,15.1,22],[4.2,2.4,53,72]])for(let i=0;i<8;i++){const w=w0+(w1-w0)*i/8,v=w0+(w1-w0)*(i+1)/8,x=a+(b-a)*i/8,y=a+(b-a)*(i+1)/8;t.up([[-x,w],[x,w],[y,v],[-y,v]].map(q=>lay(...q,.2)))}})
    for(let i=0;i<40;i+=1)if(E2[i][1]>38&&i%3===0){const [x,z]=L(E2[i][0]*.94,E2[i][1]);t.tub(x,z,ground(x,z),{r:.32,h:.5,pot:'#6e4a3a'})}for(const [u,w] of [[-2.6,16],[2.6,16],[0,21.8]]){const [x,z]=L(u,w);t.tub(x,z,ground(x,z),{r:.46,h:u?.7:1.05})}
    const pier=(u,w,h,s=.9,cap)=>{const [x,z]=L(u,w),y=ground(x,z),g=frame(x,z,AXIS+90);k.using({ink:'#e7e6e2',kind:ASHLAR},()=>k.solid(rect(g,s,s),y-1,y+h));loose(TRIM,PLAIN,()=>{k.solid(rect(g,s+.18,s+.18),y-.2,y+.5);k.solid(rect(g,s+.3,s+.3),y+h-.05,y+h+.25)});cap?.(x,y+h+.25,z);return y+h}
    const lion=s=>(x,y,z)=>{const f=face(L(s*2.4+s*.9,72.3),L(s*2.4-s*.9,72.3));loose('#ebe6d8',PLAIN,()=>{const c=f.long/2,q=(a,b)=>P(f,c+a,y+b,s>0?-.3:.3);k.solid(rect(frame(x,z,AXIS+90),1.1,.8),y,y+.2);k.beam(q(-.5,.4),q(.15,1.3),.62,.6);k.beam(q(-.55,.3),q(.3,.3),.35,.5);k.beam(q(.3,1.1),q(.42,.2),.22,.4);const [a,b,e]=q(.3,1.45);k.cone(a,e,.34,.4,b-.15,b+.2,8);k.cone(a,e,.4,.12,b+.2,b+.55,8);k.cone(a,e,.22,.3,b+.5,b+.8,7);const [g,h,i]=q(.62,.85);k.cone(g,i,.34,.34,h-.45,h+.35,8)})}
    const gate=72,vase=(x,y,z)=>m.vase(x,y,z,1.5,{ink:'#ebe6d8'});for(const s of [-1,1]){pier(s*2.55,gate,4,1.25,lion(s));pier(s*7.4,70.4,3,.8,vase)}
    // Gate wings stand open; over them an arch of scrolls with crown and cross.
    const f=face(L(2,gate),L(-2,gate)),y=ground(...L(0,gate));for(const s of [-1,1]){const g=face(L(s*1.95,gate),L(s*1.75,gate-2));t.scrolls(g,[0,y+.1],[g.long,y+.1],{h:1.7,out:0,every:.65});t.scrolls(g,[0,y+1.85],[g.long,y+1.85],{h:1.75,out:0,every:.65})}
    loose(IRONS,IRON,()=>{const c=f.long/2,q=(a,r,b=0)=>P(f,c+Math.cos(a)*r*1,y+3.6+Math.sin(a)*r*.42+b,0),n=14;for(const [r,b] of [[2,0],[1.95,.35]])for(let i=0;i<n;i++)k.beam(q(i/n*Math.PI,r,b),q((i+1)/n*Math.PI,r,b),.09,.08);for(let i=0;i<11;i++){const a=-1.75+i*.35,h=1.75-Math.abs(a)*.62;let last;for(let j=0;j<=8;j++){const s=j*.85,r=(1-j*.09)*.42,p=P(f,c+a+Math.cos(s)*r*(i%2?1:-1),y+4.35+h*.5+Math.sin(s)*r,0);if(last)k.beam(last,p,.05,.05);last=p}}k.beam(P(f,c,y+4.4),P(f,c,y+7.2),.07);k.beam(P(f,c-.28,y+6.85),P(f,c+.28,y+6.85),.07);const [x,,z]=P(f,c,0);k.cone(x,z,.3,.42,y+5.8,y+6.1,8);k.cone(x,z,.42,.1,y+6.1,y+6.5,8)})
    // Fences between piers, on a low wall.
    const fence=(a,b,h=1.9)=>{const f=face(L(...a),L(...b)),n=Math.round(f.long/2);for(let i=0;i<n;i++){const u=f.long*i/n,v=f.long*(i+1)/n,y=ground(...f.at((u+v)/2));k.using({ink:'#e7e6e2',kind:PLASTER},()=>k.solid(rect(f.frame((u+v)/2),v-u+.02,.4),y-.8,y+.6));loose(IRONS,IRON,()=>{for(const b of [.75,h])k.beam(P(f,u,y+b),P(f,v,y+b),.05);for(let q=u;q<v;q+=.24)k.beam(P(f,q,y+.6),P(f,q,y+h+.25),.032)})}}
    for(const s of [-1,1]){const g=face(L(s*3.2,72),L(s*7,70.6)),q=face(L(s*7.8,70.2),L(s*11.6,67.6));for(const f of [g,q]){const y=ground(...f.at(1));k.using({ink:'#e7e6e2',kind:PLASTER},()=>k.solid(rect(f.frame(f.long/2),f.long,.4),y-.8,y+.7));t.scrolls(f,[0,y+.7],[f.long,y+.7],{h:1.5,out:0,every:.95})}
      const ring=[[28,21.4],[27.3,30],[27,39],[26.3,47],[23.8,54.5],[19.4,61]].map(([u,w])=>[s*u,w]);ring.forEach((a,i)=>{pier(...a,2.5,.7);if(i)fence(ring[i-1],a)})}
    // The guard houses: eight sides, a bell-shaped slate roof, round windows of the porches.
    for(const s of [-1,1]){const [x,z]=L(s*15,64.6),y=ground(x,z),ring=turned(arc(x,z,3.75,AXIS+22.5,AXIS+382.5,8)),F=facesOf(ring),open=[];F.forEach((f,i)=>{const c=f.long/2;open.push(i%2?win(f,c,y+1,1,1.75,{bars:[2,3],e:.16}):win(f,c,y+.9,.9,1.6,{bars:[2,3],e:.16}));loose(TRIM,PLAIN,()=>{block(f,-.05,.32,y,y+3.8,.12);block(f,f.long-.32,f.long+.05,y,y+3.8,.12)})});wall(ring,y-1.5,y+3.9,open,'#efeee9');t.belt(ring,y-.2,.7,.1);t.cornice(ring,y+4)
      const at=(d,h)=>[grow(ring,d),y+h];t.mansard([at(.45,3.95),at(-.2,4.35),at(-.95,5.3),at(-1.3,6),at(-1.15,6.05),at(-2.3,6.7),at(-3.3,7.1)]);loose(SLATES,PLAIN,()=>k.lid(grow(ring,-3.2),y+7.05));m.finial(x,y+7.1,z,1.1)}
    for(const [u,ink] of [[-5.5,'#c23a30'],[-2.8,'#f0efea'],[2.8,'#f0efea'],[5.5,'#c23a30']]){const [x,z]=L(u,65);t.flag(x,z,ground(x,z),6.6,ink)}
    for(const [u,w,b,c] of [[3.6,24,200,'#5b5148'],[4.4,24.4,190,'#7a4a44'],[-7,31,120,'#4f6a5a'],[.8,60,195,'#4a5a72']]){const [x,z]=L(u,w);p.person(x,z,b,{coat:c})}
  })

  k.using(story(['House at the landing stage','Haus an der Anlegestelle'],['The neighbour of about 1900 with its round turret stands over the landing stage.','Das Nachbarhaus aus der Zeit um 1900 mit seinem Erkerturm steht über der Anlegestelle.']),()=>{
    const ring=turned([[32.4,3.3],[43.9,5.5],[41.9,16.8],[39.3,30.9],[28.8,28.8]]),F=facesOf(ring),open=[],stone={ink:SAND,wood:'#f0eee6',e:.18}
    for(const f of F){const n=Math.max(1,Math.floor((f.long-1.6)/2.9)),south=f.n[1]>.8;for(let i=0;i<n;i++){const u=f.long/2+(i-(n-1)/2)*(f.long-2)/n;if(south&&i===0)continue;open.push(win(f,u,2.1,1.1,1.3,{...stone,bars:[2,2],cross:0,key:false}),win(f,u,6.6,1.2,2.2,{...stone,kind:south?'round':'rect',bars:[2,3]}),win(f,u,11.4,1.15,2.1,{...stone,kind:'rect',bars:[2,3]}),win(f,u,15.3,1.05,1.5,{...stone,kind:'rect',bars:[2,2],cross:0}))}}
    wall(ring,-1,18,open,CREAM);loose(SAND,PLAIN,()=>{for(const [y,h] of [[4.4,.3],[9.9,.45],[14.6,.25]])k.band(ring,0,k.lengthOf(ring),-.05,.14,y,y+h)});t.cornice(ring,18.1,{ink:SAND});const at=(d,y)=>[grow(ring,d),y];t.mansard([at(.4,18),at(-.4,18.5),at(-1.5,20.6),at(-1.4,20.7)])
    const b=grow(ring,-1.45).map(([x,z])=>[x,20.68,z]),a=[39,22.6,9.5],c=[34.8,22.6,24.5],near=q=>Math.hypot(q[0]-a[0],q[2]-a[2])<Math.hypot(q[0]-c[0],q[2]-c[2])?a:c;t.slopes(b.map((q,i)=>{const r=b[(i+1)%b.length],s=near(q),e=near(r);return s===e?[q,r,s]:[q,r,e,s]}));t.ridge(a,c)
    const f=F.find(f=>f.n[1]>.8),[x,z]=f.at(2.6,.35),o=arc(x,z,1.85,0,360,16);k.using({ink:CREAM,kind:PLASTER},()=>{k.solid(o,6,19.6);k.cone(x,z,.5,1.85,4.6,6.05,16)});loose(SAND,PLAIN,()=>{for(const y of [6,10,14.6,19.3])k.band(o,0,k.lengthOf(o),-.05,.16,y,y+.35)});for(const g of [f.part(1.7,3.5,2.12)])m.dress(g,[[7,[.9],{n:2,w:.6,h:2.1,gap:.16,kind:'rect',over:false,ink:SAND}],[11.4,[.9],{n:2,w:.6,h:2,gap:.16,kind:'rect',over:false,ink:SAND}],[16,[.9],{n:2,w:.6,h:1.7,gap:.16,kind:'rect',over:false,ink:SAND}]])
    m.cupola(x,z,[[2.15,19.65],[1.7,20.3],[1.5,21.2],[.7,22],[.6,22.2]],{n:12,ink:SLATES});loose('#dfe3e2',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.sin(a)*.55,z+Math.cos(a)*.55,.08,.08,22.1,23.5,5)}});m.cupola(x,z,[[.8,23.5],[.65,23.9],[.12,24.7],[.03,25.6]],{n:12,ink:'#cfd6d6',kind:PLAIN});for(const g of F)for(let u=3;u<g.long-2;u+=4.6)t.dormer(g,u,18.9,.6,{w:1.1,h:1.3,wide:.7,high:1,deep:1.4,ink:SAND})
  })
}

export const castle=inValley(town,{river:-1.05,vines:600},{
  id:'engers',name:['Engers Palace','Schloss Engers'],place:['Neuwied, Germany','Neuwied, Deutschland'],spot:[7.54346,50.4225],zero:60,survey:90,office:'rp',park:90,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#e3ddcf',PLASTER],trim:'#c9c3b4',roof:[SLATES,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{const inside=([x,z])=>{const dx=x+2.55,dz=z-10.25,u=dx*.9688+dz*.248,w=dx*.248-dz*.9688;return Math.abs(u)<31&&w>-6&&w<74||x>28&&x<45&&z>2&&z<32};for(const b of data)if(b.foot.some(r=>inside(middle(r))))b.skip=true;return []}},
  clear:(x,z)=>{const dx=x+2.55,dz=z-10.25,u=dx*.9688+dz*.248,w=dx*.248-dz*.9688;return Math.abs(u)<31.5&&w>-24&&w<74||x>27&&x<46&&z>1&&z<34},mini:{view:[[0,8,14],196,20,120],foot:0},
  soil:{uGrass:'#6f8a45',uDry:'#87865a',uSoil:'#8c8270',uRock:'#9a9384',uTree:'#4c6433',uPath:'#cfc5b0',uWater:'#4f6558'},
  more:draw,
  about:['Outlines and heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Fronts, roofs, stairs, railings and figures are drawn by hand after photographs from the far bank, the court and the air, to about a quarter of a metre. The two ends of the house are half hidden by trees and neighbours, so some of their windows are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Fronten, Dächer, Treppen, Geländer und Figuren sind von Hand nach Fotografien vom anderen Ufer, aus dem Hof und aus der Luft gezeichnet, auf etwa einen Viertelmeter genau. Die beiden Schmalseiten sind halb von Bäumen und Nachbarn verdeckt, einige ihrer Fenster sind daher geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace of 1762 as it stands today, white with pale blue strips.','Das Schloss von 1762 in seiner heutigen Gestalt, weiß mit hellblauen Streifen.']]],
  home:[[-1,9,12],178,11,88],
  sights:[[['Front to the river','Front zum Rhein'],[-2,9,14],194,7,72],[['Hall of Diana and stairs','Dianasaal und Treppe'],[-1.6,9,14],186,8,34],[['Arms above the bay','Wappen über dem Risalit'],[-1.6,20,13],200,4,16],[['Court','Ehrenhof'],[2,9,-4],14,8,62],[['Gate','Tor'],[14.5,6,-56],14,3,24],[['From above','Von oben'],[4,4,-10],150,42,125]],
  story:[
    ['A castle called Kunostein stood here from 1371. The archbishop and elector of Trier, Kuno of Falkenstein, built it on the bank of the Rhine.','Hier stand seit 1371 eine Burg namens Kunostein. Kuno von Falkenstein, Erzbischof und Kurfürst von Trier, baute sie am Rheinufer.'],
    ['Elector Johann Philipp of Walderdorff had the ruin pulled down in 1758. From 1759 to 1762 his architect Johannes Seiz, a pupil of Balthasar Neumann, built a palace for hunting and feasts.','Kurfürst Johann Philipp von Walderdorff ließ die baufällige Burg 1758 abbrechen. Sein Baumeister Johannes Seiz, ein Schüler Balthasar Neumanns, errichtete von 1759 bis 1762 ein Schloss für Jagd und Feste.'],
    ['Januarius Zick painted the ceiling of the hall with Diana, goddess of the hunt, in 1760.','Januarius Zick malte 1760 an die Decke des Saals Diana, die Göttin der Jagd.'],
    ['Prussia used the house as a school for officers from 1863, later it was a hospital. Since 1995 young musicians have lived, practised and given concerts here.','Preußen nutzte das Haus ab 1863 als Kriegsschule, später war es ein Krankenhaus. Seit 1995 wohnen, üben und spielen hier junge Musiker.']],
  sources:[['KuLaDig: Schloss Engers','https://www.kuladig.de/Objektansicht/O-110929-20150102-4'],['Rheinsteig: Schloss Engers','https://www.rheinsteig.de/en/a-schloss-engers'],['Deutsche Digitale Bibliothek: Januarius Zick, Engers 1760','https://www.deutsche-digitale-bibliothek.de/item/XEEH2NGX4TCLQOBLOTLBWOY4EPFDBMWD'],['Ancient History Sites: Schloss Engers','https://www.ancient-history-sites.com/sites/schloss-engers/']]
})
