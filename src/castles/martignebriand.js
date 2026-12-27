import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {side} from './facade.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,PLAIN,RUBBLE,TILES,WOOD} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house towards the east, v towards the
// meadow in the south; the court in the north lies at about 1, 73 m above the sea at 0. C is the frame of the parish church.
const Q=turned(0,0,106.5),C=turned(0,0,104),{P,ring,box}=Q
const BARE=[[[-23,-10],[20,-14],[36,-12],[38,14],[24,22],[-26,18]],[[-24,-48],[-12,-62],[40,-48],[54,-36],[54,-24],[36,-24],[0,-32],[-24,-34]]]
const WALL='#ddd0b3',TRIM='#e4d9c0',OLD='#c9b892',METAL='#454c55'

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:METAL,lead:'#3d444c',brick:'#c0937f',bars:'#8d6a50'}),c=manor(k,C,{wall:['#ddd2b9',ASHLAR],trim:TRIM,slate:'#5e656d',lead:'#7d858c'}),raw=ruins(k,ground),stone=(ink,f)=>(...q)=>k.using({ink,kind:RUBBLE},()=>f(...q)),r={wall:stone('#d6c8a9',raw.wall),line:stone(OLD,raw.line)}
  pave(data,ring(area4(14,-22,34,-8)))
  k.using({ink:WALL,kind:PLAIN},()=>{house(k,t,r);towers(k,t,r);north(k,t,r);gate(k,t,r,ground);church(k,c)})
}
/** Carved panels of late Gothic tracery between the windows of a column. */
const panels=(k,t,f,u,w,list)=>t.loose(TRIM,PLAIN,()=>{for(const [a,b] of list){t.block(f,u-w/2-.2,u+w/2+.2,a,b,.06);const m=(a+b)/2,h=(b-a)/2-.12;for(const s of [-1,0,1]){const q=(x,y)=>t.spot(f,u+s*w*.33+x*w*.15,.13,m+y*h);for(const [p,o] of [[[-1,0],[0,1]],[[0,1],[1,0]],[[1,0],[0,-1]],[[0,-1],[-1,0]]])k.beam(q(...p),q(...o),.08,.07)}}for(const s of [-1,1]){t.block(f,u+s*(w/2+.32)-.08,u+s*(w/2+.32)+.08,list[0][0]-3,list.at(-1)[1]+2.8,.14)}})

function house(k,t,r){
  const E=18.9,A=-12.4,B=8,S=7.7,N=-3.4,w={style:'cross',edge:.2,sill:false},{loose,block}=t
  k.using(story(['Main house','Haupthaus'],['The house was finished in 1503 for René de la Jumelière, a companion in arms of King Louis XII. Troops of the Republic burned it in 1794. It stood without a roof for a long time.','Das Haus wurde 1503 für René de la Jumelière vollendet, einen Waffengefährten König Ludwigs XII. Truppen der Republik brannten es 1794 nieder. Lange stand es ohne Dach.']),()=>{
    const f=t.house(A,N,B,S,-4,E,{faces:['s'],eaves:'teeth',belts:[4.6,9,13.6],win:{s:[[5.3,[-8.4,2.6],1.7,3,w],[9.9,[-8.4,2.6],1.7,2.8,w],[14.4,[-8.4,2.6],1.7,2.6,w]],n:[[4,[5.6],1.2,1.8,w],[14.5,[5.6],1,1.5,w],[8.8,[-10.2],1.2,2,w],[13.6,[-10.2],1.2,1.8,w]],e:[[3.4,[2.4],1.5,3,{style:'sash',edge:.3,rows:6,sill:false}],[8.6,[2.4],1.9,3,{...w,edge:.3}]]}}),s=f.s,e=f.e
    for(const u of [-8.4,2.6])panels(k,t,s,s.c(u),1.7,[[8.45,9.7],[12.95,14.2]]);t.teeth(e,3,E-.5,{at:[0],w:1,h:.44});t.teeth(f.n,3,E-.5,{w:1,h:.44})
    // The bay with the balcony over the garden door, under a low arch.
    const c=e.c(2.4);loose(TRIM,PLAIN,()=>{for(const q of [-1,1])block(e,c+q*1.75-.3,c+q*1.75+.3,3,12,.5);block(e,c-2.1,c+2.1,7.3,7.75,.95);block(e,c-2.2,c+2.2,12.6,13,.7);t.m.arch(e,c,11,11,1.5,.5,.5,8,15,165);block(e,c-.9,c+.9,13.6,16,.1);for(const q of [-1.7,1.7]){const [x,,z]=t.spot(e,c+q,.4,0);k.cone(x,z,.28,.05,13,14.2,6)}});t.balustrade(e,c-2.05,c+2.05,7.75,{h:.95,step:.36,every:2.1,out:.75})
    t.roof(A,N,B,S,E,26.2,{along:'u',ends:[0,4.6],over:.2})
    // The great dormer in stone, its opening still closed with boards and glass.
    const d=Q.F(.2,S+.05,5,S+.05),g=t.win(d,2.4,E+.9,2.1,4,{style:'mullion',edge:.25,sill:false});k.solid(box(.2,S-5,5,S+.05),E-.3,24,{openings:g});loose(TRIM,PLAIN,()=>{k.polygon([t.spot(d,0,.02,24),t.spot(d,4.8,.02,24),t.spot(d,2.4,.02,27)]);for(const q of [-1,1])k.beam(t.spot(d,2.4+q*2.55,.1,23.9),t.spot(d,2.4,.1,27.1),.4,.22);for(const u of [.2,4.6])block(d,u-.3,u+.3,E,24.2,.22);for(const u of [1.05,3.75])block(d,u-.1,u+.1,E+.6,24.2,.14);for(let i=1;i<5;i++)for(const q of [-1,1]){const [x,y,z]=t.spot(d,2.4+q*2.5*(1-i/5),.1,24+3.1*i/5);k.cone(x,z,.16,.04,y,y+.5,5)}});t.hip([d.at(0,0),d.at(0,-7),d.at(4.8,-7),d.at(4.8,0)],d.at(2.4,0),d.at(2.4,-7),24,27,{over:.1,gables:[1,1]})
    t.flue(2.6,-2.8,3.2,1.3,E-2,30.4);k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(A,1.6,A+1.6,4),24,28.8));loose(TRIM,PLAIN,()=>k.solid(box(A-.1,1.5,A+1.7,4.1),28.4,28.7))
  })
}

function towers(k,t,r){
  const {loose}=t,w={style:'cross',edge:.18,sill:false}
  k.using(story(['Round towers','Rundtürme'],['Two strong towers flank the southern front. Columns of cross windows climb them, joined by panels of late Gothic tracery. The battlements are lost.','Zwei starke Türme flankieren die Südfront. Säulen aus Kreuzfenstern steigen an ihnen auf, verbunden durch Felder mit spätgotischem Maßwerk. Die Zinnen sind verloren.']),()=>{
    for(const [u,v,q,list,tops,seed] of [[-14.6,9.4,5.05,[158,262],[[-10,-6,19.8],[-14.6,5,20.8],[-19,9,19.2],[-14,14,18.6]],3],[11.6,9.8,5,[205,112],[[8,6,21],[11,5,20.6],[15,8,19.6],[11,15,18.4]],7]]){
      const [x,z]=t.tower(u,v,q,-4.5,17.6,{n:36,belts:[4.4,8.9,13.4],win:list.flatMap(a=>[[5.4,3],[9.9,2.8],[14.3,2.5]].map(([y,h])=>[Q.bear(a),y,1.75,h,w])),eaves:false});r.wall(round(x,z,q+.02,30),tops.map(([a,b,y])=>[...P(a,b),y]),{inner:[round(x,z,q-1.1,24)],foot:17.55,rag:.7,step:.9,seed});k.using({ink:'#b9b2a2',kind:PLAIN},()=>k.cone(x,z,q-1,q-1,17.5,17.75,24))
      for(const a of list){const f=side(x,z,q,Q.bear(a),2.6);panels(k,t,f,1.3,1.6,[[8.5,9.7],[12.8,14.1]])}
      loose(TRIM,PLAIN,()=>{for(let i=0;i<34;i++){const a=i/34*6.2832;k.cone(x+Math.sin(a)*(q+.12),z-Math.cos(a)*(q+.12),.1,.2,16.9,17.6,5)}k.cone(x,z,q+.3,q+.32,17.5,17.8,36)});k.cone(x,z,q+.45,q,-4.5,-1,32)
    }
    k.using({ink:WALL,kind:ASHLAR},()=>{k.solid(box(-16.2,5.6,-14.2,7.4),17.4,21.4);k.solid(box(8.4,5.6,10.4,7.2),17.4,21.6)});t.flue(-15.2,6.4,1.6,1,21.2,28.6);t.flue(9.4,6.4,1.6,1,21.4,29.6)
  })
}

function north(k,t,r){
  const {loose,block}=t,w={style:'cross',edge:.22,sill:false}
  k.using(story(['Stair tower','Treppenturm'],['The stair tower on the court carries pairs of round-headed windows, one above the other.','Der Treppenturm am Hof trägt Paare von Rundbogenfenstern übereinander.']),()=>{
    const a=[[-8.2,-1.4],[-8.2,-5.6],[-6.6,-7.6],[-3.2,-7.6],[-1.6,-5.6],[-1.6,-1.4]],R=ring(a),f=t.faces([...R].reverse()),near=(u,v)=>{const q=P(u,v);return f.reduce((b,g)=>{const d=h=>{const p=h.at(h.long/2);return Math.hypot(p[0]-q[0],p[1]-q[1])};return d(g)<d(b)?g:b})},N=near(-4.9,-7.6),W=near(-8.2,-3.5),E=near(-1.6,-3.5),NW=near(-7.4,-6.6),NE=near(-2.4,-6.6),open=[]
    for(const [g,l] of [[N,[2.4,6.4,10.6,14.8]],[W,[7,11.4,15.6]],[E,[12,16]]])for(const y of l)for(const s of [-1,1])open.push(...t.win(g,g.long/2+s*.55,y,.75,2.2,{style:'arch',edge:.12,sill:false}))
    k.solid([...R].reverse(),-1,19.4,{openings:open});for(const g of [N,W,E,NW,NE]){t.belt(g,[[5.6,.22,.12],[9.9,.22,.12],[14.1,.22,.12]]);t.teeth(g,1.5,19,{w:.5,h:.42})}r.wall([...R].reverse(),[[...P(-8,-5),20.4],[...P(-3,-7.6),19.9],[...P(-1.6,-4),20.8],[...P(-5,-1.4),19.6]],{inner:[ring([[-7.2,-2.2],[-7.2,-5.2],[-6.2,-6.6],[-3.6,-6.6],[-2.6,-5.2],[-2.6,-2.2]])],foot:19.35,rag:.5,step:.9,seed:11})
  })
  k.using(story(['North-western house','Nordwesthaus'],['A plainer wing with a gable stands between the western tower and the court wall.','Ein schlichterer Flügel mit Giebel steht zwischen dem Westturm und der Hofmauer.']),()=>{
    t.house(-18.8,-2.9,-12.4,2.9,-4.6,14.2,{kind:RUBBLE,ink:OLD,faces:['w','n'],win:{w:[[5.4,[.2],1.3,2.4,w],[10,[.2],1.2,2,w],[14.6,[.2],.7,.9,{style:'plain',edge:.15}]],n:[[5,[-15.4],1.2,2,w],[10,[-15.4],1.2,1.8,w]]}});t.roof(-18.8,-2.9,-12.4,2.9,14.2,18.4,{along:'u',ends:[0,0]});k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(-17,2.7,-12.2,6),-4.6,16,{openings:t.rows(t.sides(-17,2.7,-12.2,6).w,[[9.6,[4.3],.9,1.8,{style:'plain',edge:.12}],[5.4,[4.3],1,1.7,{style:'plain',edge:.12}],[13.4,[4.3],1,1,{style:'plain',edge:.12}],[-2.6,[4.3],1.8,3,{style:'gate',edge:.15}]])}));r.wall(ring([[-20,-3],[-18.8,-3],[-18.8,1],[-20,1]]),[[...P(-20,-3),11],[...P(-20,0),6]],{rag:.9,step:.7,sink:3,seed:13})
  })
  k.using(story(['Low wing','Niedriger Flügel'],['The low wing with a slanting roof opens to the court in the east through a pointed door.','Der niedrige Flügel mit schrägem Dach öffnet sich zum Hof im Osten mit einer spitzbogigen Tür.']),()=>{
    const A=-3,B=8.6,N=-12.6,S=-3.6,e=t.sides(A,N,B,S).e;k.using({ink:OLD,kind:RUBBLE},()=>{k.solid(box(A,N,B,S),-1,6.2,{openings:[...t.rows(e,[[.2,[-6],1.7,2.7,{style:'pointed',edge:.18,sill:false,back:'door'}],[1,[-10.4],.6,.6,{style:'plain',edge:.1}],[4,[-6.6],.8,1.6,{rows:4,edge:.12}]]),...t.rows(t.sides(A,N,B,S).n,[[2.6,[-.6,4.4],1,1.4,{rows:3,edge:.12}]])]})
      for(const u of [A,B]){const f=u===B?e:t.sides(A,N,B,S).w,p=(q,o,y)=>t.spot(f,q,o,y),L=u===B?[0,f.long]:[f.long,0],pts=[p(L[0],0,6.1),p(L[1],0,6.1),p(L[0],0,9.6)];k.polygon(pts);k.polygon([...pts].reverse())}});k.using({ink:'#6b6f73',kind:TILES},()=>{const a=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},l=[a(A-.3,N-.4,6.05),a(B+.3,N-.4,6.05),a(B+.3,S,9.8),a(A-.3,S,9.8)];k.polygon(l);k.polygon([...l].reverse())});t.teeth(e,0,6,{at:[e.long],w:.9,h:.44})
    // Garden terrace with clipped box, and the steps up to the door.
    r.wall(ring([[8.4,-3.4],[8.4,4.8],[17.6,4.6],[18,-2.6]]),2.3,{rag:.08,sink:2});for(const [u,v] of [[12,-.8],[15,1.8],[11.6,2.6],[15.6,-1]])loose('#47663a',CLOTH,()=>{const [x,z]=P(u,v);for(const q of [.6,1.2])k.band(round(x,z,q,12),0,6.2832*q,-.28,0,2.3,2.8)});k.stairs([P(12.4,-7.4)[0],0,P(12.4,-7.4)[1]],[P(8.8,-2.4)[0],3.3,P(8.8,-2.4)[1]],1.5)
  })
}

function gate(k,t,r,ground){
  const {loose,block}=t
  k.using(story(['Northern entrance','Nordeinfahrt'],['Between the church and a round tower a wide gate and a small door lead into the court. Two shields are carved above them. Drawbridges once hung in the slots.','Zwischen der Kirche und einem Rundturm führen ein breites Tor und eine kleine Pforte in den Hof. Darüber sind zwei Wappen gemeißelt. In den Schlitzen hingen einst Zugbrücken.']),()=>{
    const f=t.face([43,-33.4],[34.4,-36.9]),L=f.long,wall=[f.at(0),f.at(L),f.at(L,-1),f.at(0,-1)];r.wall(wall,5.4,{rag:0,step:50,windows:[[...f.at(5.4),-.6,2.9,4,'round'],[...f.at(2.7),-.6,1,2.9,'round']]})
    loose(TRIM,PLAIN,()=>{for(const [a,b] of [[0,1.9],[2.3,3.5],[3.9,6.9],[7.3,L]]){block(f,a,b,5.3,7.3,.12,-.8);block(f,a,b,7.2,7.5,.3,-.9);block(f,a+.15,b-.15,5.7,6.9,.18);block(f,a,b,5.15,5.4,.26,-.9)}t.m.arch(f,5.4,1.95,1.95,1.48,.3,.08,10);t.m.arch(f,2.7,1.8,1.8,.52,.22,.08,8);for(const u of [4.8,6]){const [x,y,z]=t.spot(f,u,.22,6.3);k.cone(x,z,.28,.42,y-.4,y+.1,6);k.cone(x,z,.42,.3,y+.1,y+.4,6)}});loose('#5b4634',WOOD,()=>{for(let i=-3;i<4;i++)block(f,5.4+i*.4-.05,5.4+i*.4+.05,-.3,1.8,-.4,-.5);for(let y=.1;y<1.9;y+=.42)block(f,4,6.8,y,y+.09,-.4,-.5)})
    const [x,z]=[46.6,-30],g=ground(x+4,z);k.using({ink:OLD,kind:RUBBLE},()=>k.solid(round(x,z,4.5,14),g-2,8.4,{openings:[]}));k.using({ink:'#77736c',kind:TILES},()=>k.cone(x,z,4.8,.4,8.3,10.2,14));t.flue(...(q=>[q[0]*Math.cos(.288)+q[1]*Math.sin(.288),-q[0]*Math.sin(.288)+q[1]*Math.cos(.288)])([48,-32]),1,.8,8.6,11.6)
    // Retaining wall of the court above the lane in the west.
    for(const [a,b,h] of [[[-20.4,-40],[-26.4,-27],3],[[-26.4,-27.2],[-29.6,-12],2.9],[[-29.8,-12.2],[-19,-7],2.8]])r.line(a,b,.8,h,{rag:.25,sink:3})
  })
}

function church(k,c){
  const S='#5e656d',{loose}=c,w={style:'pointed',edge:.14,sill:true}
  k.using(story(['Parish church','Pfarrkirche'],['The church of Martigné stands close to the castle, with a tall spire at its western front.','Die Kirche von Martigné steht dicht am Schloss, mit einem hohen Turm an der Westfront.']),()=>{
    c.house(-22,-55,-6,-38.4,-3,13,{win:{s:[[4.5,[-18,-13.4,-9],1.3,4.6,w]],n:[[4.5,[-18,-13.4,-9],1.3,4.6,w]],w:[[6,[-46.7],3,5,w]]},eaves:'plain'});c.roof(-22,-55,-6,-38.4,13,18.2,{along:'u',ends:[0,0]});c.house(-6.2,-59.2,4.4,-34.2,-3,12.6,{win:{s:[[4,[-.9],2.4,5.6,w]],n:[[4,[-.9],2.4,5.6,w]],w:[[5,[-36.4,-57],1,3,w]]},eaves:'plain'});c.roof(-6.2,-59.2,4.4,-34.2,12.6,18.6,{along:'v',ends:[0,0]})
    c.house(4.2,-53.4,12,-38.6,-3,11,{win:{s:[[4,[8],1.1,4,w]],n:[[4,[8],1.1,4,w]]},top:15.6,along:'u',ends:[0,0]});const [x,z]=c.tower(13.4,-46,9.4,-3,9.2,{n:24,win:[70,105,140,40].map(a=>[C.bear(a),3.4,1.2,3.6,w]),cap:[[9.8,9.2],[1,16.8]],point:1.4,capInk:S});loose(TRIM,PLAIN,()=>{for(let i=0;i<48;i++){const a=i/48*6.2832;k.cone(x+Math.sin(a)*9.55,z-Math.cos(a)*9.55,.14,.24,8.2,9,4)}})
    c.house(3,-49.4,9.6,-43,8,20,{win:{s:[[15.6,[6.3],1,2.6,w]],n:[[15.6,[6.3],1,2.6,w]],e:[[15.6,[-46.2],1,2.6,w]]},top:22.4,ends:[3.1,3.1]})
    const f=c.house(-28,-41.4,-20.6,-34,-4,27,{eaves:'teeth',belts:[9,17],win:Object.fromEntries(['n','s','w','e'].map(n=>[n,[[18.6,n==='n'||n==='s'?[-26.1,-22.5]:[-39.5,-35.9],1.2,6,w],[10.4,n==='n'||n==='s'?[-24.3]:[-37.7],1,3.6,w]]]))}),[a,b]=C.P(-24.3,-37.7);for(const n of ['n','s','w','e'])c.teeth(f[n],0,26,{w:.9,h:.6});k.cone(a,b,3.5,.12,27,52,8);loose(TRIM,PLAIN,()=>{for(let i=1;i<9;i++)k.cone(a,b,3.5*(1-i/9)+.16,3.5*(1-i/9)+.12,27+25*i/9-.15,27+25*i/9+.1,8);for(const [u,v] of [[-27.4,-40.8],[-21.2,-40.8],[-21.2,-34.6],[-27.4,-34.6]]){const [p,q]=C.P(u,v);k.cone(p,q,.75,.7,26.6,30.4,8);k.cone(p,q,.85,.05,30.4,36,8)}});c.m.finial(a,51.8,b,2)
  })
}

export const castle=surveyed({
  id:'martignebriand',name:['Château de Martigné-Briand','Schloss Martigné-Briand'],place:['Terranjou, France','Terranjou, Frankreich'],spot:[-0.4299,47.2324],zero:73,survey:200,office:'fr',park:150,reach:220,woods:[60,.2],themes:[['5',['Late Gothic','Spätgotik']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e6dcc6',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, trees and houses of the village come from the laser survey of the French mapping agency, and so do the outlines and heights of castle and church. The fronts to the south, east and west, the stair tower and the northern gate are drawn by hand after photographs. The windows on the court side are partly estimated, the church is simplified. The new roof is shown as it looks in photographs of recent years.','Gelände, Bäume und Häuser des Dorfs stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Schloss und Kirche. Die Fronten nach Süden, Osten und Westen, der Treppenturm und das Nordtor sind von Hand nach Fotografien gezeichnet. Die Fenster zum Hof sind teils geschätzt, die Kirche ist vereinfacht. Das neue Dach ist gezeigt, wie es auf Fotografien der letzten Jahre aussieht.'],
  stages:[[2026,['Today','Heute'],['The burned-out castle with its tall chimneys, now under a new roof.','Das ausgebrannte Schloss mit seinen hohen Kaminen, heute unter einem neuen Dach.']]],
  mini:{view:[[P(-2,3)[0],8,P(-2,3)[1]],Q.bear(200),24,92],foot:-3},home:[[P(-2,2)[0],9,P(-2,2)[1]],Q.bear(196),14,86],cover:[[P(-1,3)[0],12,P(-1,3)[1]],Q.bear(200),9,66],
  sights:[[['Southern front','Südfront'],[P(-2,7)[0],12,P(-2,7)[1]],Q.bear(180),3,52],[['Balcony and low wing','Balkon und niedriger Flügel'],[P(8,-1)[0],9,P(8,-1)[1]],Q.bear(78),8,42],[['Western tower','Westturm'],[P(-16,5)[0],9,P(-16,5)[1]],Q.bear(262),6,46],[['Stair tower and court','Treppenturm und Hof'],[P(-5,-6)[0],9,P(-5,-6)[1]],Q.bear(338),16,38],[['Northern entrance','Nordeinfahrt'],[40,3,-34],20,10,20],[['From above','Von oben'],[4,0,-12],160,48,150]],
  story:[['A first castle with a square keep stood here in the 12th century. Its lords gave the village the second half of its name.','Eine erste Burg mit viereckigem Wohnturm stand hier im 12. Jahrhundert. Ihre Herren gaben dem Dorf den zweiten Teil seines Namens.'],
    ['Pierre Peyret built the present castle for René de la Jumelière and finished it in 1503. King Charles IX spent a night here in October 1565.','Pierre Peyret baute das heutige Schloss für René de la Jumelière und vollendete es 1503. König Karl IX. verbrachte hier im Oktober 1565 eine Nacht.'],
    ['In 1794, in the war of the Vendée, the columns of General Turreau burned it. A princess of Croÿ left the ruin to an association of friends in 1956. The whole castle has been a listed monument since 2015.','1794, im Krieg der Vendée, brannten es die Kolonnen des Generals Turreau nieder. Eine Prinzessin von Croÿ vermachte die Ruine 1956 einem Verein von Freunden. Seit 2015 steht das ganze Schloss unter Denkmalschutz.']],
  sources:[['French Ministry of Culture, Mérimée PA00109172','https://pop.culture.gouv.fr/notice/merimee/PA00109172'],['montjoye.net: Château de Martigné-Briand','https://montjoye.net/chateau-de-martigne-briand']]
})
