import town from './towns/reims.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'
import {body,plain,portal,radial,rose,roseWall} from './gothicBody.js'

// Reims Cathedral, drawn after photographs; outline, piers, towers and main heights come from OpenStreetMap. b runs to the west front, a to the south.
const {f,D,back}=axis(149),INK=[.76,.69,.56],PALE=[.83,.77,.65],SLATE=[.40,.42,.45],LEAD=[.50,.52,.52],DARK=[.14,.14,.14],both=draw=>{draw(-1);draw(1)},{put}=W
/** An open arcade with small points on top, as it crowns the walls of nave and chapels. */
const crown=(high,gap=1.5)=>(m,g,l,y)=>{const n=Math.max(2,Math.round(l/gap)),c=l/n,p=m.posts||m;W.box(m,g,-l/2,l/2,-.5,.15,y,y+.3,PALE);for(let i=0;i<=n;i++)W.box(p,g,-l/2+c*i-.12,-l/2+c*i+.12,-.3,-.02,y+.3,y+high*.62,PALE);for(let i=0;i<n;i++){const a=-l/2+c*(i+.5);for(const s of [-1,1])for(const o of [0,-.32]){const q=[put(g,a+s*c/2,o,y+high*.6),put(g,a,o,y+high*.9),put(g,a,o,y+high),put(g,a+s*c/2,o,y+high)];p.quad(...(s*(o?-1:1)<0?q:q.reverse()),PALE)}}W.box(p,g,-l/2,l/2,-.36,.06,y+high,y+high+.2,PALE)}
const O={ink:INK,pale:PALE,roof:SLATE,aisle:LEAD,h:9.2,A:17.6,low:[5.4,15.6,18.4],high:[23.4,25,39.8,42],ridge:57.4,arches:[[38,33.4,1],[31.6,27.2,1]],crown:crown(3.2),pier:{out:3.5,w:2.1,inner:-.9,steps:[[6,1.1],[13,1],[20,.85]],top:30.5,shoulder:36.5,tip:44.5},
  runs:[{b0:14.4,b1:71.4,n:8,skip:[0,8]},{b0:-40.1,b1:-20.3,n:3,skip:[0,3],A:20.6}],roofs:[[-40.1,80]],kind:27,
  apse:{b:-40.1,R:17.6,n:7,pier:20.4,piers:[-23,-66,-114,-157],crown:crown(2.6),chapels:[-3,-44,-90,-136,-177].map(d=>[d,18,6.2,17.2,3.4,5,[5,14.4]])}}
const floor=(m,T,r,y0,y1,foot,head,n=2,inner=.62,slats=false)=>{for(const u of W.four(T)){const g=W.look(u,r),q=r*inner;plain(m,g,-r,-q,y0,y1,INK);plain(m,g,q,r,y0,y1,INK);plain(m,g,-q,q,y0,foot,INK);W.lancets(m,g,-q,q,foot,head,n,INK,slats);plain(m,g,-q,q,head,y1,INK);W.mould(m,g,[[-r,0],[r,0]],y1-.5,W.scaled(W.STRING,.7),PALE)}}
/** A little house of stone for a figure, with a point: on the supports of the front. */
const house=(m,g,a,o,y,w,h,tip,tall=3.4)=>{const c=W.move(g,a,o);for(const i of [-1,1])for(const j of [-1,1])W.column(m,...W.at2(c,i*w*.8,j*w*.8),.13,y,y+h,PALE,6);W.figure(m,c,0,0,y,tall,PALE);for(const u of W.four(c)){const q=W.look(u,w);m.tri(put(q,-w,.05,y+h),put(q,w,.05,y+h),put(q,0,.05,y+h+w*2.2),PALE)}W.box(m,c,-w,w,-w,w,y+h-.1,y+h+.25,PALE);W.pinnacle(m,c,0,0,w*.72,y+h,y+h+1,tip,PALE)}
function west(m){
  const g=W.move(f,0,82.6);
  both(s=>{const T=W.move(f,s*12.9,76.9),r=6.3;W.box(m,T,-4.6,4.6,-4.6,4.6,-4,41,DARK);floor(m,T,r,0,18,5,15.4,1);floor(m,T,r,18,36,19.6,34,2,.66,true);for(const u of W.four(T)){plain(m,W.look(u,r),-r,r,36,43,INK);for(const e of [-1,1])W.support(m,W.look(u,r),e*(r-1.1),2.1,[[10,1.6],[18,1.3],[35,.9]],-5,INK)}W.cover(m,T,W.block(-r,r,-r,r).concat([[-r,-r]]),43,LEAD)
    // The open upper storey: eight sides, and at each corner a turret of thin columns.
    W.spun(m,T.x,T.z,0,[[2.5,42],[2.5,70]],DARK,8);W.compass(T,8,u=>{const q=W.look(u,4.9),l=2*4.9*Math.tan(Math.PI/8);plain(m,q,-l/2,l/2,43,45,INK);W.lancets(m,q,-l/2,l/2,45,73,1,INK,true);plain(m,q,-l/2,l/2,73,76.6,INK);W.mould(m,q,[[-l/2,0],[l/2,0]],75.4,W.scaled(W.CORNICE,.6),PALE);W.wimperg(m,q,0,1.6,70,77.6,PALE,{o:.25});W.railing(m,q,l,76.6,PALE,{gap:2,high:1.5})});W.compass(T,8,u=>W.pinnacle(m,u,5.2,0,.42,74,79,81.6,PALE),Math.PI/8);W.cover(m,T,W.arc(0,0,5.2,0,360,8),76.7,LEAD)
    both(i=>both(j=>{const c=W.move(T,i*4.9,j*4.9);W.spun(m,c.x,c.z,0,[[1.75,42.8],[1.75,45]],INK,8);for(const [y0,y1] of [[45,54],[54,63],[63,72.4]]){for(let k=0;k<8;k++)W.column(m,...W.at2(c,1.45*Math.cos(k/8*W.tau),1.45*Math.sin(k/8*W.tau)),.17,y0,y1,PALE,6);W.spun(m,c.x,c.z,y1-1.5,[[1.35,0],[1.7,.5],[1.7,1.3],[1.35,1.5]],PALE,8)}W.spun(m,c.x,c.z,45,[[.5,0],[.5,27]],INK,8);W.spun(m,c.x,c.z,72.4,[[1.5,0],[1.9,.5],[1.9,1],[1.4,1.2],[1.4,3.2],[1.7,3.5],[1.7,4],[.05,4.4]],PALE,8);for(let k=0;k<4;k++)W.pinnacle(m,c,1.4*Math.cos(k*Math.PI/2+.8),1.4*Math.sin(k*Math.PI/2+.8),.24,76,77.6,79.6,PALE,false)}))})
  // Between the towers: the great rose under a pointed arch, the kings, the gable.
  W.root(m,g,14,0,INK);plain(m,g,-6.7,6.7,0,18.6,INK);roseWall(m,g,-6.7,6.7,18.6,36,0,27.2,5.7,INK,PALE);{const L=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/3;L.push([-6.4+12.8*(1-Math.cos(t)),25+10.6*Math.sin(t)/.866])}for(let i=1;i<L.length;i++)both(s=>{W.limb(m,put(g,s*L[i-1][0],.35,L[i-1][1]),put(g,s*L[i][0],.35,L[i][1]),.35,.35,PALE,6)})}
  // Three deep doorways with gables; above the doors the field is glass.
  for(const [a,w,arch,side,y,top] of [[0,2.5,11.6,6,12.4,21.6],[-12.6,1.8,9.4,5.7,10.4,18.2],[12.6,1.8,9.4,5.7,10.4,18.2]]){const q=W.move(g,0,a?.78:.1);if(a)W.box(m,q,a-5.2,a+5.2,-.3,0,0,18,INK);portal(m,q,a,{w,door:5,arch,depth:a?3.6:4.4,n:5,step:.6,side,top:x=>top-(top-y)*Math.abs(x)/side,ink:INK,trim:PALE,roof:PALE,gable:true,figures:2.7});rose(m,W.move(q,0,.22),a,5+w*1.15,w*.78,INK,PALE);for(const e of a?[-1,1]:[])W.pinnacle(m,q,a+e*(side+.1),3.2,.55,0,12.4,18,PALE);for(const [x,h,v] of [[0,2.6,.52],[-1.3,2,.36],[1.3,2,.36]])W.figure(m,q,a+x,(a?3.6:4.4)+.3,arch+3.2+(a?-.5:0)+v*.5,h*.85,PALE)}
  both(s=>{for(const a of [6.9,18.7])house(m,g,s*a,1.3,19.4,.95,8,37.5)});both(s=>both(e=>{const c=radial(f,0,76.9,s>0?0:180);house(m,W.look(c,19.3),e*5.1,1.1,19.4,.9,8,37)}))
  // The kings: figures more than four metres high stand around the whole front.
  const row=(q,l)=>{const n=Math.round(l/1.9),c=l/n;W.box(m,q,-l/2,l/2,-.1,1,36,36.5,PALE);W.box(m,q,-l/2,l/2,-.1,1,42.2,42.8,PALE);for(let i=0;i<n;i++){const a=-l/2+c*(i+.5);W.figure(m,q,a,.5,36.5,4.3,PALE);W.wimperg(m,q,a,c*.4,40.6,45,PALE,{o:1,rose:false,bud:.12})}for(let i=0;i<=n;i++)W.column(m,...W.at2(q,-l/2+c*i,.85),.12,36.5,41.4,PALE,6)}
  plain(m,g,-6.7,6.7,36,43,INK);row(W.move(g,0,.7),38.6);both(s=>row(W.look(radial(f,0,76.9,s>0?0:180),19.3),12));W.gableWall(m,W.move(g,0,-1),[[-6.4,42.8],[6.4,42.8],[0,53]],INK,1,.3,PALE);both(s=>W.buds(m,put(g,s*6.5,-.8,42.8),put(g,0,-.8,53),9,.24,PALE));W.oculus(m,W.move(g,0,-1),0,46.4,1.3,1.3,PALE)
  for(let i=0;i<5;i++)W.box(m,g,-19-i*.3,19+i*.3,0,6.6-i*.4,-.05+i*.14-.14,i*.14,PALE)
}
function transept(m,s){
  const T=radial(f,0,-3,s>0?0:180),on=(e,x0,x1,y)=>e>0?[[x0,y],[x1,y]]:[[x1,-y],[x0,-y]]
  both(e=>{W.around(T,on(e,9.2,28,8),(g,l)=>{plain(m,g,-l/2,l/2,18,25,INK);W.lancets(m,g,-l/2,l/2,25,39.8,3,INK);plain(m,g,-l/2,l/2,39.8,42,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],40.8,W.scaled(W.CORNICE,.6),PALE);O.crown(m,g,l,42)})
    const Q=W.move(T,20.8,e*11.7),r=5.7;W.box(m,Q,-4.4,4.4,-4.4,4.4,-4,41,DARK);floor(m,Q,r,0,18.4,5.4,15.4,1);floor(m,Q,r,18.4,42,24,39,2,.66,true);for(const u of W.four(Q)){const g=W.look(u,r);both(c=>W.support(m,g,c*(r-1),1.9,[[12,1.6],[24,1.2],[40,.8]],-5,INK));W.railing(m,g,2*r,42,PALE,{gap:2.9,high:1.6})}both(i=>both(j=>W.pinnacle(m,Q,i*5.1,j*5.1,.6,42,45.5,49.5,PALE)));const p=(i,j)=>put(Q,i*5.2,j*5.2,42.3);for(const [u,v] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])W.slope(m,[p(...u),p(...v),put(Q,0,0,48)],SLATE,27)})
  const g=W.look(T,28.1);W.root(m,g,16,0,INK);plain(m,g,-8,8,0,14.6,INK);W.lancets(m,g,-6,6,14.6,23.6,3,INK);both(e=>{plain(m,g,e<0?-8:6,e<0?-6:8,14.6,23.6,INK);W.support(m,g,e*7.6,1.7,[[13,2],[24,1.5],[36,1]],-5,INK);W.pinnacle(m,g,e*7.6,.4,.8,36,46,55,PALE)});W.mould(m,g,[[-8,0],[8,0]],23.2,W.scaled(W.STRING,.6),PALE);roseWall(m,g,-8,8,23.6,42,0,31.4,6,INK,PALE);W.box(m,g,-7,7,0,.6,38.6,39,PALE);for(let i=0;i<7;i++){const a=-5.4+i*1.8;W.figure(m,g,a,.32,39,2.6,PALE)}W.railing(m,W.move(g,0,.5),14,42,PALE,{gap:2.3,high:1.4})
  W.gableWall(m,W.move(g,0,-.9),[[-7.8,42],[7.8,42],[0,58.4]],INK,1,.3,PALE);both(e=>W.buds(m,put(g,e*7.9,-.7,42),put(g,0,-.7,58.4),12,.25,PALE));W.figure(m,W.move(g,0,-.9),0,.2,45,3.4,PALE);both(e=>W.figure(m,W.move(g,0,-.9),e*2.3,.2,44.4,2.6,PALE))
  if(s<0)for(const [a,w,arch,side] of [[0,1.9,9,3.8],[-5.6,1.3,7.4,1.95],[5.6,1.3,7.4,1.95]])portal(m,g,a,{w,door:4.6,arch,depth:1.8,n:4,step:a?.15:.42,side,top:()=>a?8.2:10.4,ink:INK,trim:PALE,roof:PALE,figures:a?0:2.3});else W.lancets(m,W.move(g,0,.05),-6,6,4,12.6,3,INK)
}
function cathedral(m){
  body(m,f,O);both(s=>{for(const [b0,b1] of [[4.8,14.5],[-20.4,-10.8]])W.around(f,s<0?[[-O.h,b0],[-O.h,b1]]:[[O.h,b1],[O.h,b0]],(g,l)=>{plain(m,g,-l/2,l/2,17,25,INK);W.lancets(m,g,-l/2+1.4,l/2-1.4,25,39.8,1,INK);both(e=>plain(m,g,e<0?-l/2:l/2-1.4,e<0?-l/2+1.4:l/2,25,39.8,INK));plain(m,g,-l/2,l/2,39.8,42,INK);O.crown(m,g,l,42)})});west(m);both(s=>transept(m,s));W.ridged(m,{...W.move(f,0,-3),ux:-f.uz,uz:f.ux},8,-27.4,27.4,42,57.4,SLATE,{kind:27,over:.3})
  // Lilies along the ridges, and over the choir the spire with the angel.
  const r=(F,b0,b1)=>{for(let b=b0;b<b1;b+=1.5)W.spun(m.posts||m,...W.at2(F,0,b),57.5,[[.05,0],[.06,.5],[.28,.75],[.05,1.3]],'gilt',5)};r(f,-38,80);r({...W.move(f,0,-3),ux:-f.uz,uz:f.ux},-27,27)
  const C=W.move(f,0,-38.5);W.spun(m,C.x,C.z,0,[[1.9,50],[1.9,58.6],[2.2,59]],LEAD,8);W.compass(C,8,u=>W.column(m,...W.at2(u,1.55,0),.16,59,63,LEAD,6),Math.PI/8);W.spun(m,C.x,C.z,59,[[.9,0],[.9,4]],DARK,8);W.compass(C,8,u=>W.wimperg(m,W.look(u,1.6),0,.5,62,65,LEAD,{o:.1,rose:false,bud:0}));W.spire(m,C,[[1.8,63],[1,67],[.1,78]],LEAD,{bud:.14,step:1.5});W.figure(m,C,0,0,77.8,2.6,'gilt')
}
export function church(k){
  carve(k,cathedral,{frame:back,wall:PLAIN,parts:[
    [(a,b,y)=>b>69.5&&y>43&&Math.abs(a)>6.2,['Towers','Türme'],['81 metres high. Spires were planned but never built.','81 Meter hoch. Helme waren geplant, wurden aber nie gebaut.']],
    [(a,b,y)=>b>69.5&&y>35.9,['Gallery of the Kings','Königsgalerie'],['A row of kings, each more than four metres high. In the middle Clovis is baptised.','Eine Reihe von Königen, jeder mehr als vier Meter hoch. In der Mitte wird Chlodwig getauft.']],
    [(a,b,y)=>b>81&&y<19,['Doorways','Portale'],['At the left door stands the angel with the smile. Its head broke off in the fire of 1914 and was put back after the war.','Am linken Portal steht der lächelnde Engel. Sein Kopf brach beim Brand von 1914 ab und wurde nach dem Krieg wieder aufgesetzt.']],
    [(a,b)=>b>69.5,['West front','Westfront'],['A great rose between two towers. Behind the gables of the doors the fields are not carved but glass.','Eine große Rose zwischen zwei Türmen. Die Felder über den Türen sind nicht aus Stein, sondern aus Glas.']],
    [(a,b)=>b>-21&&b<15&&Math.abs(a)>9,['Transept','Querhaus'],['Each arm was to have two towers of its own.','Jeder Arm sollte zwei eigene Türme bekommen.']],
    [(a,b,y)=>b<-34&&y>57,['Angel spire','Engelsturm'],['A spire of lead and timber with an angel on top.','Ein Helm aus Blei und Holz mit einem Engel auf der Spitze.']],
    [(a,b)=>b<-20,['Choir and chapels','Chor und Kapellen'],['Five chapels surround the choir. The windows by Marc Chagall in the middle one date from 1974.','Fünf Kapellen umgeben den Chor. Die Fenster von Marc Chagall in der mittleren sind von 1974.']],
    [(a,b,y)=>y>41.8,['Roof','Dach'],['The timber roof burnt in September 1914. Its new frame is made of concrete.','Der hölzerne Dachstuhl verbrannte im September 1914. Der neue ist aus Beton.']],
    [()=>true,['Nave and piers','Langhaus und Pfeiler'],['On every pier stands an angel in a small house of stone.','Auf jedem Pfeiler steht ein Engel in einem kleinen Haus aus Stein.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-25,88],[25,88],[25,70],[22,66],[22,16],[30,14],[32,-20],[27,-22],[27,-46],[14,-62],[0,-67],[-14,-62],[-27,-46],[-27,-22],[-32,-20],[-30,14],[-22,16],[-22,66],[-25,70]]].map(ground),PLACE=ground([[-30,70],[-34,96],[-22,122],[22,122],[34,96],[30,70],[30,20],[38,10],[36,-30],[30,-56],[0,-76],[-30,-58],[-38,-26],[-38,16],[-28,22]]),[FX,FZ]=D(0,104)
export const castle=inTown({
  id:'reims',name:['Reims Cathedral','Kathedrale von Reims'],place:['Reims, France','Reims, Frankreich'],spot:[4.034,49.25385],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#b3ab98']],folk:[[FX,FZ,26,26]],reach:130,sun:[228,38],
  stages:[[2026,['Today','Heute'],['The coronation church of the kings of France, rebuilt after the fire of 1914.','Die Krönungskirche der Könige von Frankreich, nach dem Brand von 1914 wiederhergestellt.']]],
  home:[[0,36,0],196,15,265],mini:{view:[[0,38,0],196,14,275]},
  sights:[
    [['West front','Westfront'],[D(0,76)[0],38,D(0,76)[1]],240,7,125],
    [['Doorways','Portale'],[D(0,82)[0],13,D(0,82)[1]],226,5,58],
    [['Piers and half arches','Pfeiler und Strebebögen'],[D(16,38)[0],27,D(16,38)[1]],175,16,74],
    [['Choir and chapels','Chor und Kapellen'],[D(0,-40)[0],24,D(0,-40)[1]],70,12,120],
    [['In the city','In der Stadt'],[0,24,0],290,32,330]],
  story:[
    ['Here bishop Remigius baptised Clovis, king of the Franks. For that reason the kings of France came to Reims to be crowned, almost without a break until 1825.','Hier taufte Bischof Remigius den Frankenkönig Chlodwig. Deshalb kamen die Könige von Frankreich zur Krönung nach Reims, fast ohne Ausnahme bis 1825.'],
    ['After a fire the present church was begun in 1211. In 1429 Joan of Arc stood beside Charles VII when he was crowned in the middle of a war.','Nach einem Brand wurde 1211 die heutige Kirche begonnen. 1429 stand Jeanne d’Arc neben Karl VII., als er mitten im Krieg gekrönt wurde.'],
    ['In September 1914 German shells set the cathedral on fire, and more followed until 1918. The repair, paid for in part by John D. Rockefeller, took until 1938.','Im September 1914 setzten deutsche Granaten die Kathedrale in Brand, weitere folgten bis 1918. Der Wiederaufbau, zum Teil von John D. Rockefeller bezahlt, dauerte bis 1938.']],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['History of the cathedral (reims.cc)','https://reims.cc/en/when-was-reims-cathedral-built/'],['Enciclopedia dell’Arte Medievale: Reims','https://www.treccani.it/enciclopedia/reims_(Enciclopedia-dell\'-Arte-Medievale)/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The cathedral is drawn by hand after photographs. Outline, piers, towers and main heights follow OpenStreetMap; heights in between come by scale from photographs. Of its more than two thousand figures only some are hinted at. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kathedrale ist von Hand nach Fotografien gezeichnet. Umriss, Pfeiler, Türme und Haupthöhen folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien im Maßstab bestimmt. Von ihren mehr als zweitausend Figuren sind nur einige angedeutet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
