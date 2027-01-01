import town from './towns/chartres.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'
import {across,body,plain,portal,radial,roseWall} from './gothicBody.js'

// Chartres Cathedral, drawn after photographs; outline, towers and main heights come from OpenStreetMap. b runs to the west front, a to the south.
const {f,D,back}=axis(133.4),INK=[.73,.69,.61],PALE=[.80,.77,.68],COPPER=[.43,.65,.57],LEAD=[.50,.52,.51],DARK=[.13,.13,.14],both=draw=>{draw(-1);draw(1)},{put}=W
const O={ink:INK,pale:PALE,roof:COPPER,aisle:LEAD,h:8.9,A:18,low:[6,14.6,17.6],high:[21.5,23,35.6,38],double:1.7,ridge:52,arches:[[31.5,28.2,1],[26.6,22.6,1],[36.2,32.4,.6]],spokes:true,pier:{out:3.3,w:2.3,steps:[[6,1.15],[13,1],[20,.8]],top:31.6,figure:20.4},
  runs:[{b0:8,b1:46.6,n:6,skip:[0,6]},{b0:-45.4,b1:-24,n:3,A:24.8,skip:[0,1,3]}],roofs:[[-45.4,58]],
  apse:{b:-45.4,R:18,n:7,chapels:[[-40,23.2,5.8,12.6,4.4],[-140,23.2,5.8,12.6,4.4],[-90,23.2,5.8,12.6,4.4],[-65,21,3.9,11.4,3],[-115,21,3.9,11.4,3],[-14,21,3.9,11.4,3],[-166,21,3.9,11.4,3]]}}
/** Two floors of a tower of half the width r: pairs of pointed windows between broad supports. */
const floor=(m,T,r,y0,y1,foot,head,n=2,inner=.62)=>{for(const u of W.four(T)){const g=W.look(u,r),q=r*inner;plain(m,g,-r,-q,y0,y1,INK);plain(m,g,q,r,y0,y1,INK);plain(m,g,-q,q,y0,foot,INK);W.lancets(m,g,-q,q,foot,head,n,INK);plain(m,g,-q,q,head,y1,INK);W.mould(m,g,[[-r,0],[r,0]],y1-.5,W.scaled(W.STRING,.7),PALE)}}
const corners=(m,T,r,w,steps)=>{for(const u of W.four(T))for(const e of [-1,1])W.support(m,W.look(u,r),e*(r-w/2),w,steps,-5,INK)}
function west(m){
  // The old south tower: an eight-sided spire of scales over tall gables.
  const S=W.move(f,16,53.3),N=W.move(f,-15.8,53.2);W.box(m,S,-5,5,-5,5,-4,41,DARK);for(const [y0,y1,a,b] of [[0,15.5,4,13],[15.5,28.5,17.4,26.6],[28.5,41.5,30,39.6]])floor(m,S,7,y0,y1,a,b);corners(m,S,7,2.5,[[14,1.5],[27,1.2],[40,.8]]);for(const u of W.four(S)){const g=W.look(u,7.1);for(let i=0;i<3;i++)for(const y of [15.5,28.5])W.box(m,g,-3.1+i*3.1-.2,-3.1+i*3.1+.2,0,.25,y+1,y+10,PALE)}
  W.cover(m,S,W.block(-7.2,7.2,-7.2,7.2).concat([[-7.2,-7.2]]),41.6,INK);W.compass(S,8,u=>{const g=W.look(u,5.9),l=2*5.9*Math.tan(Math.PI/8);plain(m,g,-l/2,l/2,41.5,43,INK);W.lancets(m,g,-l/2,l/2,43,50,1,INK,true);plain(m,g,-l/2,l/2,50,52,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],51,W.scaled(W.STRING,.6),PALE)})
  W.compass(S,8,(u,i)=>{const g=W.look(u,6.1);if(i%2){W.pinnacle(m,u,7,0,.9,41.5,49,57,PALE,false);return}W.gableWall(m,g,[[-2.2,51.5],[2.2,51.5],[0,62]],INK,2,.22,PALE);W.lancets(m,W.move(g,0,.06),-1.1,1.1,51.6,58,1,INK,true)});W.spire(m,S,[[6.1,51.5],[.25,102.5]],[.68,.66,.60],{kind:27,bud:.13,step:2.4,trim:PALE});W.cross(m,S,102,3.4)
  // The north tower: its lace of stone was put on after a fire of 1506.
  W.box(m,N,-4.6,4.6,-4.6,4.6,-4,60,DARK);for(const [y0,y1,a,b] of [[0,15.5,4,13],[15.5,28.5,17.4,26.6],[28.5,45,31,43]])floor(m,N,6.7,y0,y1,a,b);corners(m,N,6.7,2.4,[[14,1.6],[27,1.3],[44,.9]]);floor(m,N,6.3,45,62,47.5,60,2,.66);corners(m,N,6.3,1.7,[[52,1],[59,.7]]);for(const u of W.four(N)){const g=W.look(u,6.4);W.wimperg(m,g,0,2.3,57.5,66.5,PALE,{o:.4});W.railing(m,g,12.6,62,PALE,{gap:3.2,high:1.3});W.railing(m,W.look(u,6.9),13,45,PALE,{gap:3.3,high:1.2})}
  W.cover(m,N,W.block(-6.4,6.4,-6.4,6.4).concat([[-6.4,-6.4]]),62,INK);both(i=>both(j=>{W.pinnacle(m,N,i*5.6,j*5.6,.8,60,68,76,PALE);W.flyer(m,N,[i*2.9,j*2.9,71],[i*5.3,j*5.3,66.5],.4,PALE,.5)}))
  W.spun(m,N.x,N.z,0,[[3.3,62],[3.3,76]],DARK,8);W.compass(N,8,u=>{const g=W.look(u,4.3),l=2*4.3*Math.tan(Math.PI/8);W.lancets(m,g,-l/2,l/2,62.4,74.4,1,INK,true);plain(m,g,-l/2,l/2,74.4,76.4,INK);W.wimperg(m,g,0,1.3,72.5,80.4,PALE,{o:.3});W.railing(m,g,l,76.4,PALE,{gap:1.8,high:1.1})});W.compass(N,8,u=>W.pinnacle(m,u,4.9,0,.36,66,77,83.5,PALE),Math.PI/8);W.spire(m,N,[[3.6,76.4],[2.2,90],[.2,112]],INK,{bud:.24,step:1.3,trim:PALE});W.compass(N,8,u=>W.wimperg(m,W.look(u,2.3),0,.7,88,92.6,PALE,{o:.2,rose:false}));W.cross(m,N,111.6,3)
  // The Royal Portal, three tall windows, the rose, the kings and the gable.
  const g=W.move(f,0,60),L=-9.3,R=9.1;W.root(m,g,18.6,0,INK);plain(m,g,L,R,0,10.8,INK);for(const [a,w,arch] of [[0,1.9,8.9],[-6.1,1.45,7.6],[6.1,1.45,7.6]])portal(m,g,a,{w,door:4.6,arch,depth:1.9,n:4,step:.38,side:a?2.85:3.25,top:()=>a?9.4:10.6,ink:INK,trim:PALE,roof:PALE,figures:2.6})
  W.mixed(m,g,18.6,10.8,23.6,INK,[{a:-5.6,w:1.25,foot:12,head:19.8,arch:true,frame:.5,deep:1},{a:0,w:1.6,foot:12,head:21.8,arch:true,frame:.5,deep:1},{a:5.6,w:1.25,foot:12,head:19.8,arch:true,frame:.5,deep:1}]);W.mould(m,g,[[-9.3,0],[9.3,0]],23.2,W.scaled(W.CORNICE,.5),PALE);roseWall(m,g,L,R,23.6,38,0,30.7,6.3,INK,PALE);both(e=>W.support(m,g,e*8.9,1.1,[[10.8,1.9],[23,1.2],[36,.8]],-5,INK));W.mould(m,g,[[-9.3,0],[9.3,0]],37.4,W.scaled(W.CORNICE,.6),PALE)
  plain(m,W.move(g,0,-.9),L,R,38,43,INK);W.cover(m,g,[[L,.6],[R,.6],[R,-1],[L,-1],[L,.6]],38.4,PALE);for(let i=0;i<16;i++){const a=-8.4+i*1.12;W.figure(m,g,a,-.3,38.4,2.5,PALE);W.column(m,...W.at2(g,a+.56,.2),.1,38.4,41.4,PALE,6)}W.box(m,g,L,R,-1,.45,41.4,42,PALE);W.railing(m,W.move(g,0,.3),18.4,42,PALE,{gap:3,high:1.2})
  W.gableWall(m,W.move(g,0,-2.4),[[-7.4,42],[7.4,42],[0,54]],INK,1,.3,PALE);W.buds(m,put(g,-7.4,-2.2,42),put(g,0,-2.2,54),10,.24,PALE);W.buds(m,put(g,7.4,-2.2,42),put(g,0,-2.2,54),10,.24,PALE);W.figure(m,W.move(g,0,-2.2),0,.1,44.4,3.4,PALE);W.figure(m,W.move(g,0,-2.8),0,.1,54,2.4,PALE);both(e=>W.pinnacle(m,g,e*8.6,-2.6,.7,42,47,52,PALE))
}
function transept(m,s){
  const T=radial(f,0,-8,s>0?0:180),on=(e,x0,x1,y)=>e>0?[[x0,y],[x1,y]]:[[x1,-y],[x0,-y]]
  both(e=>{W.around(T,on(e,8.9,22.4,7.5),(g,l)=>{plain(m,g,-l/2,l/2,17,23,INK);W.lancets(m,g,-l/2,l/2,23,35.6,2,INK);plain(m,g,-l/2,l/2,35.6,38,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],36.8,W.scaled(W.CORNICE,.6),PALE);W.railing(m,g,l,38,PALE,{gap:3.3,high:1.3})});W.around(T,on(e,17,22.4,16),(g,l)=>{W.root(m,g,l,0,INK);plain(m,g,-l/2,l/2,0,6,INK);W.lancets(m,g,-l/2,l/2,6,14.6,1,INK);plain(m,g,-l/2,l/2,14.6,17.6,INK);W.railing(m,g,l,17.6,PALE,{gap:2.6,high:1.3})});W.slope(m,[put(T,8,e*15.8,17.6),put(T,22.4,e*15.8,17.6),put(T,22.4,e*7.5,21.5),put(T,8,e*7.5,21.5)],LEAD,0)
    // The towers beside the front were never finished.
    const Q=W.move(T,26.1,e*11.8);W.box(m,Q,-3.3,3.3,-3.5,3.5,-4,38,DARK);for(const u of W.four(Q)){const g=W.look(u,4.15);for(const [y0,y1,p,q] of [[0,20,13.6,18.8],[20,38,22,36]]){plain(m,g,-4.2,-2.5,y0,y1,INK);plain(m,g,2.5,4.2,y0,y1,INK);plain(m,g,-2.5,2.5,y0,p,INK);W.lancets(m,g,-2.5,2.5,p,q,y0?2:1,INK);plain(m,g,-2.5,2.5,q,y1,INK)}W.mould(m,g,[[-4.2,0],[4.2,0]],19.4,W.scaled(W.STRING,.6),PALE);W.mould(m,g,[[-4.2,0],[4.2,0]],36.8,W.scaled(W.CORNICE,.6),PALE);W.railing(m,g,8.4,38,PALE,{gap:4.2,high:1.3});both(c=>W.support(m,g,c*3.4,1.5,[[12,1.5],[24,1.1],[36,.7]],-5,INK))}W.cover(m,Q,W.block(-4.2,4.2,-4.2,4.2).concat([[-4.2,-4.2]]),38,LEAD)
    const U=W.move(T,29.4,e*7.5);W.spun(m,U.x,U.z,0,[[1.35,0],[1.35,44]],INK,8);for(let i=0;i<8;i++)W.column(m,...W.at2(U,1.5*Math.cos(i/8*W.tau),1.5*Math.sin(i/8*W.tau)),.16,38,44,PALE,6);W.spun(m,U.x,U.z,44,[[1.35,0],[1.75,.3],[1.75,.7],[1.5,.8]],PALE,8);W.spire(m,U,[[1.6,44.8],[.08,54]],INK,{bud:.12,step:1.4,trim:PALE})
  })
  const g=W.look(T,30.3);W.root(m,g,15,0,INK);plain(m,g,-7.5,7.5,0,13.8,INK);W.lancets(m,g,-5.6,5.6,13.8,22.6,5,INK);both(e=>plain(m,g,e<0?-7.5:5.6,e<0?-5.6:7.5,13.8,22.6,INK));W.mould(m,g,[[-7.5,0],[7.5,0]],22.4,W.scaled(W.STRING,.6),PALE);roseWall(m,g,-7.5,7.5,22.6,38,0,30.1,5.7,INK,PALE);W.mould(m,g,[[-7.5,0],[7.5,0]],36.9,W.scaled(W.CORNICE,.6),PALE);W.railing(m,W.move(g,0,.3),15,38,PALE,{gap:3,high:1.3})
  W.gableWall(m,W.move(g,0,-.9),[[-7.4,38],[7.4,38],[0,52.6]],INK,1,.3,PALE);both(e=>W.buds(m,put(g,e*7.5,-.7,38),put(g,0,-.7,52.8),11,.24,PALE));for(const [a,h] of [[0,4],[-2.4,2.6],[2.4,2.6]])W.figure(m,W.move(g,0,-.8),a,.15,40,h,PALE)
  // The porch of three vaults with its crowd of figures.
  for(const [a,w,arch,side,y,top] of [[0,2,8.4,5.05,9.6,15],[-9.4,1.5,6.9,4.25,8.2,12.4],[9.4,1.5,6.9,4.25,8.2,12.4]])portal(m,a?W.move(g,0,-.2):g,a,{w,door:4.6,arch,depth:a?4.7:5.2,n:5,step:.48,side,top:x=>top-(top-y)*Math.abs(x)/side,ink:INK,trim:PALE,roof:LEAD,gable:true,figures:2.3});for(const a of [-13.7,-5.1,5.1,13.7]){W.pinnacle(m,g,a,4.7,.55,0,11.4,15.4,PALE);W.figure(m,g,a,5.5,4.4,2.2,PALE)}
  if(s>0)for(let i=0;i<8;i++)W.box(m,g,-15-i*.3,15+i*.3,4,7.9-i*.32,-.02+i*.2-.2,i*.2,PALE)
}
function chartres(m){
  body(m,f,O);west(m);both(s=>transept(m,s));W.ridged(m,{...W.move(f,0,-8),ux:-f.uz,uz:f.ux},7.5,-29.8,29.8,38,52,COPPER,{kind:0,over:.3})
  // Towers beside the choir, as high as its walls.
  both(s=>{const Q=W.move(f,s*20.4,-39.8);W.box(m,Q,-3.3,3.3,-3.3,3.3,-4,37,DARK);floor(m,Q,4,0,18,7,15.4,1);floor(m,Q,4,18,38,21,35,2,.7);corners(m,Q,4,1.4,[[16,1.3],[28,.9],[36,.6]]);for(const u of W.four(Q))W.railing(m,W.look(u,4.1),8.2,38,PALE,{gap:4,high:1.2});W.cover(m,Q,W.block(-4,4,-4,4).concat([[-4,-4]]),38,LEAD)})
  // Chapel of Vendôme between two supports, the sacristy, and behind the choir the chapel of Saint Piat with two round towers.
  const V=W.look(radial(f,0,16.8,0),21.8);W.box(m,V,-4.6,4.6,-4,-.02,0,17.4,INK);W.lancets(m,V,-4.4,4.4,5,15,1,INK);W.mould(m,V,[[-4.6,0],[4.6,0]],16.4,W.scaled(W.CORNICE,.5),PALE)
  const room=(a0,a1,b0,b1,y,top,n,long)=>{const p=W.block(a0,a1,b0,b1);W.around(f,p,(g,l)=>{W.root(m,g,l,0,INK);plain(m,g,-l/2,l/2,0,5,INK);W.lancets(m,g,-l/2,l/2,5,y-2,l>10?n:1,INK);plain(m,g,-l/2,l/2,y-2,y,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],y-.8,W.scaled(W.CORNICE,.4),PALE)});const M=(a0+a1)/2,B=(b0+b1)/2;if(long)W.ridged(m,W.move(f,M,0),(a1-a0)/2,b0,b1,y,top,[.47,.40,.34],{wall:INK,over:.3});else W.ridged(m,{...W.move(f,M,B),ux:-f.uz,uz:f.ux},(b1-b0)/2,-(a1-a0)/2,(a1-a0)/2,y,top,[.47,.40,.34],{wall:INK,over:.3})}
  room(-43.6,-31,-39.6,-28.6,16,23.6,2,false);room(1,10.2,-89,-73,16,22.6,3,true);both(e=>{const Q=W.move(f,5.6+e*6.5,-88.8);W.spun(m,Q.x,Q.z,-4,[[2.5,0],[2.5,20.6],[2.9,21]],INK,16);W.spun(m,Q.x,Q.z,17,[[3,0],[.05,5]],[.47,.40,.34],16)})
}
const near=(a0,b0,r,y0=-9)=>(a,b,y)=>Math.hypot(a-a0,b-b0)<r&&y>y0
export function church(k){
  carve(k,chartres,{frame:back,wall:PLAIN,parts:[
    [(a,b)=>a>8.9&&b>45.6,['Old tower','Alter Turm'],['The south tower of the 12th century. Its plain spire of scales came unharmed through the fire of 1194.','Der Südturm aus dem 12. Jahrhundert. Sein schlichter Helm aus Schuppen überstand den Brand von 1194.']],
    [(a,b)=>a<-9&&b>45.6,['New tower','Neuer Turm'],['Its lower part is also of the 12th century. Lightning burnt its wooden spire in 1506; Jehan de Beauce then built this one of stone.','Auch sein unterer Teil stammt aus dem 12. Jahrhundert. 1506 zerstörte ein Blitz den hölzernen Helm; danach baute Jehan de Beauce diesen aus Stein.']],
    [(a,b,y)=>b>56&&y<11.5,['Royal Portal','Königsportal'],['Three doors from the middle of the 12th century. They belonged to the church before the fire and were kept.','Drei Türen aus der Mitte des 12. Jahrhunderts. Sie gehörten zur Kirche vor dem Brand und blieben erhalten.']],
    [(a,b)=>b>56,['West front','Westfront'],['Three windows of the 12th century with their old glass, the rose, and a row of kings.','Drei Fenster des 12. Jahrhunderts mit altem Glas, die Rose und eine Reihe von Königen.']],
    [(a,b)=>Math.abs(a)>17.5&&b>-26&&b<9,['Transept','Querhaus'],['Each arm has three doors under deep porches, five tall windows and a rose. The towers beside it were never finished.','Jeder Arm hat drei Türen unter tiefen Vorhallen, fünf hohe Fenster und eine Rose. Die Türme daneben blieben unvollendet.']],
    [(a,b)=>b<-72,['Chapel of Saint Piat','Kapelle Saint-Piat'],['Added behind the choir, with two round towers.','Hinter dem Chor angebaut, mit zwei runden Türmen.']],
    [(a,b)=>b<-24,['Choir','Chor'],['A double passage and a ring of chapels lie around the altar.','Ein doppelter Umgang und ein Kranz von Kapellen liegen um den Altar.']],
    [(a,b,y)=>y>37.8,['Roof','Dach'],['The old timber roof burnt in 1836. Since then a frame of iron carries sheets of copper, which have turned green.','Der alte Dachstuhl aus Holz verbrannte 1836. Seitdem trägt ein Gerüst aus Eisen Platten aus Kupfer, die grün geworden sind.']],
    [()=>true,['Nave','Langhaus'],['Heavy half arches in pairs, joined by short columns like the spokes of a wheel, hold the high walls. So the windows could grow.','Schwere Strebebögen, paarweise durch kurze Säulen wie Radspeichen verbunden, halten die hohen Wände. So konnten die Fenster wachsen.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-25,62],[25,62],[25,45],[22,40],[22,10],[31,10],[40,6],[40,-22],[31,-25],[26,-46],[24,-66],[14,-74],[14,-92],[-4,-92],[-6,-75],[-22,-68],[-26,-46],[-45,-41],[-45,-27],[-31,-25],[-40,-22],[-40,6],[-31,10],[-22,10],[-22,40],[-25,45]]].map(ground),PLACE=ground([[-30,44],[-32,74],[-20,92],[28,92],[40,70],[44,20],[46,-26],[32,-40],[30,-70],[-30,-70],[-46,-44],[-44,8],[-26,14]]),[FX,FZ]=D(4,80)
export const castle=inTown({
  id:'chartres',name:['Chartres Cathedral','Kathedrale von Chartres'],place:['Chartres, France','Chartres, Frankreich'],spot:[1.48778,48.447773],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#b0a78f']],folk:[[FX,FZ,22,26]],reach:130,sun:[215,38],
  stages:[[2026,['Today','Heute'],['The cathedral of the 12th and 13th centuries with its two unequal spires, above the houses of today.','Die Kathedrale des 12. und 13. Jahrhunderts mit ihren zwei ungleichen Türmen, über den Häusern von heute.']]],
  home:[[0,40,0],182,15,260],mini:{view:[[0,44,0],182,14,235]},
  sights:[
    [['West front','Westfront'],[...D(0,50).slice(0,1),38,D(0,50)[1]],226,8,135],
    [['Royal Portal','Königsportal'],[D(0,60)[0],13,D(0,60)[1]],214,4,44],
    [['South porch','Südportal'],[D(24,-8)[0],20,D(24,-8)[1]],152,24,84],
    [['Half arches and choir','Strebewerk und Chor'],[D(0,-40)[0],22,D(0,-40)[1]],72,20,120],
    [['In the city','In der Stadt'],[0,24,0],190,32,330]],
  story:[
    ['In 1194 a fire destroyed most of the cathedral. Only the west front with its two towers and the crypt were left. Building began anew at once, and from 1221 services were held in the new choir.','1194 zerstörte ein Brand den größten Teil der Kathedrale. Nur die Westfront mit ihren zwei Türmen und die Krypta blieben. Man baute sofort neu, und ab 1221 wurde im neuen Chor Gottesdienst gefeiert.'],
    ['The church keeps a cloth that was honoured as the veil of Mary, and pilgrims came from far away. They still walk the labyrinth on the floor of the nave.','Die Kirche bewahrt ein Tuch, das als Schleier Marias verehrt wurde, und Pilger kamen von weit her. Noch heute gehen sie das Labyrinth auf dem Boden des Langhauses.'],
    ['More than 170 windows still have their glass of the 12th and 13th centuries, famous for its blue. Since 1979 the cathedral has been part of the world heritage.','Mehr als 170 Fenster haben noch ihr Glas aus dem 12. und 13. Jahrhundert, berühmt für sein Blau. Seit 1979 gehört die Kathedrale zum Welterbe.']],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Centre des monuments nationaux: the towers of Chartres Cathedral','https://www.chartres-cathedrale.fr/decouvrir/histoire-du-monument'],['Chartres Cathedral: the great dates','https://www.cathedrale-chartres.org/cathedrale/monument/lhistoire/les-grandes-dates/'],['UNESCO: Chartres Cathedral','https://whc.unesco.org/en/list/81/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The cathedral is drawn by hand after photographs. Outline, towers and main heights follow OpenStreetMap; heights in between come by scale from photographs, and the many figures are only hinted at. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level, though in truth it falls behind the choir.','Die Kathedrale ist von Hand nach Fotografien gezeichnet. Umriss, Türme und Haupthöhen folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien im Maßstab bestimmt, und die vielen Figuren sind nur angedeutet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet, obwohl er hinter dem Chor abfällt.']
})
