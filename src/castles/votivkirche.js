import town from './towns/votivkirche.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// The Votivkirche, drawn after photographs; towers, supports and roofs with their heights come from OpenStreetMap. b runs to the front in the
// south-east, a across the church; y 0 is the terrace before the doors.
const {f,back}=axis(32.7),INK=[.88,.84,.74],PALE=[.92,.89,.81],SLATE=[.47,.49,.50],DARK=[.16,.15,.14],both=draw=>{draw(-1);draw(1)},turned=s=>({...f,ux:f.ux*s,uz:f.uz*s})
const KEEP=[[-42.0,-16.0],[-41.5,-7.7],[-34.4,0.6],[-35.8,3.2],[-35.1,6.3],[-30.7,8.1],[-29.9,12.1],[-26.9,14.1],[-27.1,19.2],[-14.9,26.8],[-11.9,24.2],[-8.0,25.9],[-4.2,24.9],[-0.2,20.3],[15.5,29.9],[15.6,33.8],[22.0,35.4],[22.0,37.7],[24.7,39.5],[31.3,37.9],[32.3,33.1],[36.8,29.0],[34.7,23.6],[36.3,21.2],[42.1,20.8],[43.7,18.2],[43.2,15.5],[47.8,11.7],[46.2,5.0],[43.3,3.5],[41.4,4.6],[37.7,-0.3],[34.2,0.8],[18.3,-9.2],[20.9,-14.5],[19.9,-18.5],[16.6,-21.3],[17.6,-25.0],[5.4,-33.0],[2.1,-30.6],[-2.4,-32.3],[-7.5,-29.2],[-11.5,-33.1],[-18.9,-32.5],[-24.7,-34.3],[-27.7,-32.1],[-31.2,-32.5],[-34.9,-29.7],[-35.2,-27.6],[-38.8,-26.2]],PLACE=[[-52.3,-17.3],[-50.6,-3.5],[-34.2,26.2],[-16.8,36.6],[1.0,33.5],[21.9,49.1],[38.4,45.0],[57.5,14.4],[53.8,-1.5],[30.9,-13.7],[24.9,-31.8],[8.1,-42.6],[-34.9,-41.8],[-47.0,-31.9]]
function votive(m){
  const wall=(g,l,y0,y1)=>m.quad(W.put(g,-l/2,0,y0),W.put(g,l/2,0,y0),W.put(g,l/2,0,y1),W.put(g,-l/2,0,y1),INK),path=(...p)=>p,P=(a,b,y)=>W.put(f,a,b,y)
  // Bays of the nave: aisles, upper windows, half arches to their piers.
  both(s=>{
    const on=(a,b0,b1)=>s<0?path([-a,b0],[-a,b1]):path([a,b1],[a,b0]),low=on(15.6,1,31.5),high=on(6.8,1,33),back=on(6.8,-27,-13.5),choir=on(15.6,-27,-13.5)
    for(const [w,n] of [[low,5],[choir,2]])W.around(f,w,(g,l)=>{W.root(m,g,l,0,INK);wall(g,l,0,3.4);W.lancets(m,g,-l/2,l/2,3.4,16,n,INK);wall(g,l,16,18);W.mould(m,g,[[-l/2,0],[l/2,0]],16.6,W.scaled(W.CORNICE,.5),PALE);W.railing(m,g,l,18,PALE,{gap:l/n,high:1.1})
      for(let i=0;i<n;i++){const c=-l/2+l*(i+.5)/n;W.wimperg(m,g,c,1.9,14.4,20.2,PALE,{o:.25})}})
    for(const [w,n] of [[high,5],[back,2]])W.around(f,w,(g,l)=>{wall(g,l,16,20.4);W.lancets(m,g,-l/2,l/2,20.2,28.6,n,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],28.2,W.scaled(W.CORNICE,.55),PALE);W.railing(m,g,l,29.4,PALE,{gap:l/n,high:1.1});for(let i=0;i<n;i++)W.wimperg(m,g,-l/2+l*(i+.5)/n,1.8,27,33,PALE,{o:.2})})
    for(const [b0,b1] of [[1,31.5],[-27,-13.5]])W.slope(m,[P(s*15.4,b0,18),P(s*15.4,b1,18),P(s*6.8,b1,21),P(s*6.8,b0,21)],SLATE,3)
    for(const b of [7,13,19,25,31,-20]){const q=W.look(turned(s),15.6,s*b);W.support(m,q,0,1.3,[[5,2.1],[12,1.7],[19,1.4]],-5,INK,{b:.7,w:.62,y:19,y1:25,tip:30});W.flyer(m,f,[s*6.8,b,26.4],[s*16,b,20.6],.7,PALE,.8);W.pinnacle(m,f,s*6.9,b,.42,28,31.4,35.4,PALE)}
  })
  // Transept with a great window in each front, then the choir with its ring of chapels.
  both(s=>{
    const q=W.look(turned(s),28.6,-s*6);W.root(m,q,14,0,INK);wall(q,14,0,12);W.lancets(m,q,-4.6,4.6,11.4,29,1,INK);for(const e of [-1,1]){m.quad(W.put(q,e*5.8-1.2,0,12),W.put(q,e*5.8+1.2,0,12),W.put(q,e*5.8+1.2,0,29),W.put(q,e*5.8-1.2,0,29),INK);W.support(m,q,e*6.6,1.9,[[6,2],[16,1.6],[26,1.2]],-5,INK,{b:.3,w:.85,y:26,y1:35,tip:42});W.wimperg(m,q,e*4.1,1.7,6.4,11.6,PALE,{o:1.2});W.box(m,q,e*4.1-1.1,e*4.1+1.1,.02,.12,.3,6.6,DARK)}
    W.box(m,q,-1.5,1.5,.02,.2,.3,7,DARK);W.wimperg(m,q,0,2.4,7,13.4,PALE,{o:1.5});for(const e of [-2.1,2.1,-5.9,5.9])W.box(m,q,e-.35,e+.35,0,1.4,-3,6.9,PALE);W.gableWall(m,W.move(q,0,.05),[[-6.8,29],[6.8,29],[0,41.6]],INK,1,.3,PALE);W.oculus(m,W.move(q,0,.05),0,33.4,1.9,1.9,PALE);W.buds(m,W.put(q,-7,.1,29),W.put(q,0,.1,41.8),10,.24,PALE);W.buds(m,W.put(q,7,.1,29),W.put(q,0,.1,41.8),10,.24,PALE);W.railing(m,W.move(q,0,.6),13.6,28.6,PALE,{gap:3.4,high:1.1})
    for(const e of [-1,1]){const b=-6+e*7,w=e>0?(s>0?path([15.6,b],[28.6,b]):path([-28.6,b],[-15.6,b])):(s>0?path([28.6,b],[15.6,b]):path([-15.6,b],[-28.6,b]));W.around(f,w,(g,l)=>{W.root(m,g,l,0,INK);wall(g,l,0,6);W.lancets(m,g,-l/2,l/2,5,28.6,2,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],28.2,W.scaled(W.CORNICE,.55),PALE);W.railing(m,g,l,29.4,PALE,{gap:l/2,high:1.1});W.support(m,g,0,1.2,[[8,1.6],[18,1.2],[26,.7]],-5,INK,{b:.2,w:.45,y:26,y1:32,tip:36.4})})}
  })
  const N=W.arc(0,-27,15.2,0,-180,7),I=W.arc(0,-27,6.8,0,-180,7);W.around(f,N,(g,l)=>{W.root(m,g,l,0,INK);wall(g,l,0,3.8);W.lancets(m,g,-l/2,l/2,3.4,15.6,l>6?2:1,INK);wall(g,l,15.6,18);W.mould(m,g,[[-l/2,0],[l/2,0]],15.4,W.scaled(W.CORNICE,.5),PALE);W.railing(m,g,l,18,PALE,{gap:l/2,high:1.1});for(const c of [-l/4,l/4])W.wimperg(m,g,c,1.3,13.8,18.8,PALE,{o:.25});W.support(m,g,0,.9,[[6,1.5],[14,1]],-5,INK,{b:.3,w:.4,y:14,y1:20,tip:24})})
  N.forEach(([a,b],i)=>{const t=(-180*i/7)*Math.PI/180,g={...W.move(f,a,b),ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)},q=W.look(g,0);W.support(m,q,0,1.3,[[5,2],[13,1.6],[18,1.2]],-5,INK,{b:.2,w:.6,y:18,y1:25,tip:30});W.flyer(m,f,[I[i][0],I[i][1],26],[a*1.02,b+(b+27)*.02,20],.7,PALE,.8);W.pinnacle(m,f,...I[i],.42,28,31.4,35.4,PALE)
    if(i)W.slope(m,[P(...N[i-1],18),P(...N[i],18),P(...I[i],21),P(...I[i-1],21)],SLATE,3)})
  W.around(f,I,(g,l)=>{wall(g,l,16,20);W.lancets(m,g,-l/2,l/2,19.6,28.6,1,INK);W.mould(m,g,[[-l/2,0],[l/2,0]],28.2,W.scaled(W.CORNICE,.55),PALE);W.railing(m,g,l,29.4,PALE,{gap:3,high:1.1});W.wimperg(m,g,0,1.2,27,32,PALE,{o:.2})});for(let i=1;i<I.length;i++)W.slope(m,[P(I[i-1][0]*1.02,I[i-1][1],29.4),P(I[i][0]*1.02,I[i][1],29.4),P(0,-27,40)],SLATE,3)
  W.ridged(m,f,6.8,-27,36,29.4,40,SLATE);W.ridged(m,{...W.move(f,0,-6),ux:-f.uz,uz:f.ux},6.8,-28.2,28.2,29.4,40.4,SLATE)
  const C=W.move(f,0,-6);W.spun(m,C.x,C.z,0,[[1.9,38],[1.9,41],[1.5,42]],SLATE,8);W.compass(C,8,q=>W.pinnacle(m,q,1.6,0,.14,41,45.6,48,SLATE,false));W.spire(m,C,[[1.45,42],[1.3,47],[1.6,47.3],[.1,62]],SLATE,{bud:.16,step:1.8});W.cross(m,C,61.6,3)
  // The front between the towers: three porches, the rose, the gable.
  const g=W.move(f,0,40),q=W.move(f,0,36);W.root(m,g,8,0,INK);for(let i=0;i<6;i++)W.box(m,f,-17,17,30,46.4-i*.5,i?i*.15:-3,(i+1)*.15,PALE);W.storey(m,g,8.4,.9,12,INK,{w:2.2,foot:.9,head:9.6,arch:true,sill:false,deep:2.2,pane:[.25,.17,.12],frame:.5});W.wimperg(m,g,0,3.1,8.4,16,PALE,{o:.8});wall(g,8.4,12,16);W.mould(m,g,[[-4.2,0],[4.2,0]],15.4,W.scaled(W.CORNICE,.6),PALE);for(let i=0;i<7;i++){const a=-3.6+i*1.2;W.figure(m,W.move(g,0,.5),a,.1,13,2,PALE)}
  wall(q,8.4,15,29);W.cover(m,f,[[-4.2,40],[4.2,40],[4.2,36],[-4.2,36],[-4.2,40]],16.6,PALE);W.railing(m,g,8.4,16.6,PALE,{gap:2.8});m.quad(W.put(q,-4.1,.1,18),W.put(q,4.1,.1,18),W.put(q,4.1,.1,27.6),W.put(q,-4.1,.1,27.6),INK,27,1,1);W.railing(m,W.move(q,0,.5),8.4,29,PALE,{gap:2.1});W.gableWall(m,q,[[-4.4,29],[4.4,29],[0,40.5]],INK,1,.3,PALE);W.oculus(m,q,0,32.4,1.2,1.2,PALE);for(const e of [-1,1])W.buds(m,W.put(q,e*4.5,.1,29),W.put(q,0,.1,40.6),8,.24,PALE)
  // The towers: four floors of windows, then an open spire of stone.
  both(s=>{
    const T=W.move(f,s*10,37),r=5.1;W.box(m,T,-3.6,3.6,-3.6,3.6,-3,50,[.3,.28,.25]);for(const u of W.four(T)){const e=W.look(u,r);W.root(m,e,2*r,0,INK);const F=[[0,14.6,1,3],[16,29,1,0],[30.4,46,2,0]];wall(e,2*r,0,3);for(const [y0,y1,n,o] of F){W.lancets(m,e,-3.3,3.3,y0+o,y1,n,INK,n>1);for(const c of [-1,1])m.quad(W.put(e,c*4.2-.9,0,y0+o),W.put(e,c*4.2+.9,0,y0+o),W.put(e,c*4.2+.9,0,y1),W.put(e,c*4.2-.9,0,y1),INK);wall(e,2*r,y1,y1+1.6);W.mould(m,e,[[-r,0],[r,0]],y1+.1,W.scaled(W.CORNICE,.5),PALE);W.railing(m,W.move(e,0,.3),2*r,y1+1.3,PALE,{gap:3.4,high:1.1})}
      W.wimperg(m,e,0,2.5,12.6,20,PALE,{o:.35});W.wimperg(m,e,0,2.5,26.6,34.4,PALE,{o:.35});W.wimperg(m,e,0,2.9,44.4,55.5,PALE,{o:.3});for(const c of [-1,1])W.support(m,e,c*(r-.35),1.5,[[8,1.9],[18,1.5],[30,1.1],[40,.7]],-5,INK,{b:.35,w:.5,y:40,y1:47,tip:52})}
    for(const i of [-1,1])for(const j of [-1,1]){const c=W.move(T,i*(r-.7),j*(r-.7));W.pinnacle(m,c,0,0,1.15,46,54.5,64,INK);for(const [x,z] of [[i,0],[0,j]])W.pinnacle(m,c,x*1.3,z*1.3,.34,46,51.5,57,PALE)}
    W.compass(T,8,u=>{const e=W.look(u,4.1),l=2*4.1*Math.tan(Math.PI/8);W.lancets(m,e,-l/2,l/2,47.6,63,1,INK,true);wall(e,l,63,64.4);W.mould(m,e,[[-l/2,0],[l/2,0]],63.2,W.scaled(W.CORNICE,.5),PALE);W.wimperg(m,e,0,1.3,61,69.4,PALE,{o:.25})});W.compass(T,8,u=>W.pinnacle(m,u,4.5,0,.34,60,66.6,72,PALE),Math.PI/8);W.spun(m,T.x,T.z,0,[[3.1,47],[3.1,62]],[.3,.28,.25],8)
    // Between eight ribs the spire is open: rings of stone with circles in them.
    const S=W.move(T,0,0),R=y=>4.2*(97-y)/(97-64.4)+.12,edge=(i,y,o=0)=>{const t=Math.PI/8+i/8*W.tau;return W.put(S,(R(y)+o)*Math.cos(t),-(R(y)+o)*Math.sin(t),y)};for(let i=0;i<8;i++){for(let j=0;j<8;j++){const y0=64.4+j*4,y1=y0+4;W.limb(m,edge(i,y0),edge(i,y1),.24-j*.015,.24-j*.017,PALE,4);if(j<7){W.limb(m,edge(i,y0),edge(i+1,y0),.15,.15,PALE,4);const a=edge(i,y0),b=edge(i+1,y0),c=edge(i,y1),d=edge(i+1,y1),x=[0,1,2].map(k=>(a[k]+b[k])/2),z=[0,1,2].map(k=>(c[k]+d[k])/2),l=[0,1,2].map(k=>(a[k]+c[k])/2),h=[0,1,2].map(k=>(b[k]+d[k])/2);for(const [p,q2] of [[x,l],[l,z],[z,h],[h,x]])W.limb(m,p,q2,.1,.1,PALE,3)}}W.buds(m,edge(i,65),edge(i,95.5),15,.26,PALE)}
    W.spun(m,S.x,S.z,0,[[.3,95.6],[.3,96.6],[.85,97.1],[.35,97.5],[.6,98],[.02,99.2]],PALE,8)
  })
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,votive,{frame:back,parts:[
    [at(4.3,20,31,50,-9,110),['Tower','Turm'],['Both spires are open stonework, finished in 1868. They follow French cathedrals and the spire of Freiburg.','Beide Helme sind durchbrochener Stein, 1868 vollendet. Ihre Vorbilder sind französische Kathedralen und der Helm in Freiburg.']],
    [at(0,4.5,33,50,-9,45),['Front','Fassade'],['A porch, a gallery of figures, a rose and a gable stand between the towers, as at Reims.','Portal, Figurengalerie, Rose und Giebel stehen zwischen den Türmen, wie in Reims.']],
    [at(0,30,-14,1.5,-9,70),['Transept','Querhaus'],['Three open arches lead into each arm. Above them stands one window as tall as a house.','Drei offene Bögen führen in jeden Querarm. Darüber steht ein Fenster, so hoch wie ein Haus.']],
    [at(0,40,-60,-13,-9,60),['Choir','Chor'],['Half arches carry the thrust of the vault over the ring of chapels to piers outside.','Strebebögen leiten den Schub des Gewölbes über den Kapellenkranz zu den äußeren Pfeilern.']],
    [at(0,40,-60,60,-9,60),['Nave','Langhaus'],['Five bays with tall windows. Most of the glass is new since 1945.','Fünf Joche mit hohen Fenstern. Das Glas ist seit 1945 meist neu.']]]})
}
export const castle=inTown({
  id:'votivkirche',name:['Votivkirche, Vienna','Votivkirche in Wien'],place:['Vienna, Austria','Wien, Österreich'],spot:[16.35913,48.215438],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[48.0,30.8,16,16]],reach:103,
  stages:[[2026,['Today','Heute'],['Heinrich Ferstel’s church of 1856 to 1879 beside the Ringstrasse.','Heinrich Ferstels Kirche von 1856 bis 1879 an der Ringstraße.']]],
  home:[[0,36,0],151,16,204],mini:{view:[[0,38,0],151,12,169]},
  sights:[
    [['Front','Front'],[0,32,0],127,12,147],
    [['Towers and roof','Türme und Dach'],[23,62,15],150,8,95],
    [['The other end','Die andere Seite'],[0,29,0],288,20,153],
    [['In the city','In der Stadt'],[0,22,0],63,32,306]],
  story:[
    ['On 18 February 1853 Johann Libényi stabbed at Emperor Franz Joseph on the city wall. The emperor’s brother Maximilian, later emperor of Mexico, called for gifts to build a church of thanks.','Am 18. Februar 1853 stach Johann Libényi auf der Stadtmauer auf Kaiser Franz Joseph ein. Dessen Bruder Maximilian, später Kaiser von Mexiko, rief zu Spenden für eine Dankkirche auf.'],
    ['Heinrich Ferstel was still in his twenties when he won the competition. The first stone was laid on 24 April 1856, before the wall fell and the Ringstrasse was laid out. The towers were finished in 1868.','Heinrich Ferstel war noch keine dreißig, als er den Wettbewerb gewann. Der Grundstein wurde am 24. April 1856 gelegt, noch ehe die Mauer fiel und die Ringstraße entstand. 1868 waren die Türme fertig.'],
    ['The church was consecrated on 24 April 1879, for the silver wedding of Franz Joseph and Elisabeth. In 1945 its stained glass was destroyed; the window of the emperor was made again.','Die Weihe folgte am 24. April 1879 zur Silberhochzeit von Franz Joseph und Elisabeth. 1945 gingen die Glasfenster verloren; das Kaiserfenster wurde erneuert.']],
  themes:[['î',['Habsburg Empire','Habsburgerreich']],['5',['19th century','19. Jahrhundert']]],
  sources:[['Wien Geschichte Wiki: Votivkirche','https://www.geschichtewiki.wien.gv.at/Votivkirche'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
