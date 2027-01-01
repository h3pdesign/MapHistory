import town from './towns/stpauls.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Paul's in London, drawn after photographs; outline and main heights from OpenStreetMap. The middle of the dome is the zero point, b runs to the
// west front, a to the right of a person who stands before it.
const {f,D,back}=axis(173.7),INK=[.80,.78,.71],PALE=[.88,.86,.80],LEAD=[.60,.63,.65],DARK=[.13,.13,.13],ROOF=[.50,.52,.53]
const both=draw=>{draw(-1);draw(1)}
const HALF=[[13.5,78],[13.5,85],[27,85],[27,54.5],[19,54.5],[19,26],[26,25],[26,19],[38,18.5],[38,-18.5],[26,-19],[25,-25],[19,-25.5],[19,-62],[9,-62],...W.arc(0,-62,8.6,-6,-90,3)],LINE=[...HALF,...HALF.slice(0,-1).reverse().map(([a,b])=>[-a,b])]
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10))
function paul(m){
  const O=W.move(f,0,0),{x,z}=O
  // Two storeys of the same height all around: round windows below, niches with gables above, pilasters in pairs.
  W.around(f,LINE,(g,l)=>{
    const n=l<8?l>6.5||l>4&&l<4.4?1:0:Math.max(1,Math.round(l/10.2)),c=l/n,apse=l>4&&l<4.4;if(Math.abs(l-37)<.1)return
    W.storey(m,g,l+.02,0,15.4,INK,n?{n,w:apse?1:1.55,foot:5.2,head:11.6,arch:true,frame:.5,key:true,deep:.9}:{});W.storey(m,g,l+.02,15.4,28.2,INK,n?{n,w:apse?.9:1.15,foot:18.6,head:23,hoods:'gable',frame:.45,deep:.8}:{})
    const at=l<3?[]:apse?[-l/2+.42,l/2-.42]:n?W.range(n,i=>[-l/2+c*i+.95,-l/2+c*i+2.1,-l/2+c*(i+1)-2.1,-l/2+c*(i+1)-.95]).flat():[-l/2+1,l/2-1];for(const a of at){W.pilaster(m,g,a,.46,2,13.4,PALE,.32);W.pilaster(m,g,a,.44,17,26.4,PALE,.3)}
  })
  W.mould(m,f,LINE,1.3,W.scaled(W.STRING,.8),PALE);W.mould(m,f,LINE,13.4,W.scaled(W.CORNICE,1),PALE);W.mould(m,f,LINE,26.4,W.scaled(W.CORNICE,1),PALE);W.around(f,LINE,(g,l)=>{if(l>2)W.railing(m,g,l,28.5,PALE,{gap:5,high:2})});W.cover(m,f,[...LINE,LINE[0]],28.3,ROOF)
  // Lead roofs of nave, choir and transepts behind the screen walls.
  W.ridged(m,f,7.6,20,84,30.6,35,LEAD,{kind:0,wall:INK});W.ridged(m,f,7.6,-64,-20,30.6,35,LEAD,{kind:0,wall:INK});for(const [b0,b1] of [[22,83],[-62,-22]])both(s=>{const q=s>0?[[8,b1],[8,b0]]:[[-8,b0],[-8,b1]];W.walls(m,f,q,28,INK,[{y0:0,y1:3,w:.8,foot:.7,head:2.3,frame:.15,sill:false}],{bay:7})})
  both(s=>{
    const T={...O,ux:O.ux*s,uz:O.uz*s},g=W.look(T,38);W.ridged(m,g,7.8,-22,0,30.6,35.4,LEAD,{kind:0})
    // The transept: one tall wall with a gable, a large window and a round porch of six columns.
    W.storey(m,g,37,0,15.4,INK,{at:[-12.4,12.4],w:1.6,foot:4.6,head:11.4,arch:true,frame:.5,key:true,deep:.9});W.mixed(m,g,37,15.4,28.2,INK,[{a:-12.4,w:1.2,foot:18.6,head:23,hoods:'gable',frame:.45,deep:.8},{a:0,w:2.2,foot:17.4,head:25.6,arch:true,frame:.5,deep:1},{a:12.4,w:1.2,foot:18.6,head:23,hoods:'gable',frame:.45,deep:.8}])
    for(const a of [4.4,7.4,8.6,16.2,17.6])both(e=>{W.pilaster(m,g,e*a,.5,2,13.4,PALE,.34);W.pilaster(m,g,e*a,.46,17,26.4,PALE,.32)});W.gabled(m,g,19,28.4,5,.7,1.4,PALE,{roof:LEAD,relief:true});for(const a of [-17,-9.6,0,9.6,17])W.figure(m,g,a,-.2,a?30.6:34.4,3.4,PALE)
    const half=(r,q=r)=>W.range(13,i=>{const t=-Math.PI/2+i/12*Math.PI;return [r*Math.sin(t),q*Math.cos(t)]}),arc=half(7,6.6);for(let i=0;i<6;i++){const t=-1.28+i/5*2.56;W.column(m,...W.at2(g,6.1*Math.sin(t),5.8*Math.cos(t)),.58,2.2,12.8,PALE,16)}W.around(g,arc,(q,l)=>{W.storey(m,q,l+.02,12.8,15,PALE);W.railing(m,q,l,15.2,PALE,{gap:9})});W.mould(m,g,arc,13.4,W.scaled(W.CORNICE,.8),PALE);W.cover(m,g,[...arc,arc[0]],15.2,ROOF);W.cover(m,g,[...arc,arc[0]].reverse(),12.8,PALE)
    for(let i=0;i<9;i++)W.around(g,half(9.6-i*.35),(q,l)=>W.box(m,q,-l/2,l/2,-.5,0,i*.24,(i+1)*.24,PALE));W.cover(m,g,[...arc,arc[0]],2.2,PALE);W.box(m,g,-1.5,1.5,0,.12,2.2,9.4,[.25,.18,.12]);both(e=>W.box(m,g,e*1.75-.25,e*1.75+.25,0,.3,2.2,9.6,PALE));W.box(m,g,-2.1,2.1,0,.4,9.4,10,PALE)
  })
  // The dome: a ring of 32 columns with every fourth bay closed, an attic, the shell of lead, the lantern of stone.
  W.spun(m,x,z,28,[[21.4,0],[21.4,2.4],[20.6,2.8],[20.3,12.6],[20.9,12.9],[20.9,13.5],[16,13.6]],PALE,64)
  W.compass(O,32,(u,i)=>{const g=W.look(u,16.9),l=2*16.9*Math.tan(Math.PI/32)+.03;W.storey(m,g,l,41.3,53,INK,i%4?{w:.72,foot:43,head:49,frame:.26,deep:.6}:{});if(i%4===0){const q=W.look(u,19.6);W.box(m,q,-1.5,1.5,-2.8,-.25,41.4,53,PALE);W.box(m,q,-.8,.8,-.3,-.2,43.6,49,[.62,.52,.38]);both(e=>W.box(m,q,e*.95-.15,e*.95+.15,-.3,0,43.4,49.2,PALE));W.figure(m,q,0,-.05,43.6,2.6,PALE)}})
  W.compass(O,32,u=>W.column(m,...W.at2(W.look(u,19.3),0,0),.62,41.6,52.6,PALE,14),Math.PI/32);W.spun(m,x,z,0,[[18.4,52.6],[20.1,52.7],[20.1,54],[21.1,54.9],[21.1,55.5],[16.4,55.6]],PALE,64);W.compass(O,32,u=>W.railing(m,W.look(u,20.7),2*20.7*Math.tan(Math.PI/32),55.5,PALE,{gap:9,high:1.6}))
  W.compass(O,32,u=>{const g=W.look(u,16.5),l=2*16.5*Math.tan(Math.PI/32)+.03;W.storey(m,g,l,55.5,64.6,INK,{w:.66,foot:60.2,head:62,frame:.22,deep:.6,sill:false});W.pilaster(m,W.move(g,l/2,0),0,.34,56.4,63.6,PALE,.3)});W.spun(m,x,z,0,[[16.6,63.4],[16.9,63.6],[17.7,64.5],[17.7,65],[16.9,65.2],[16.9,66.4],[16.2,66.5]],PALE,64)
  const shell=W.range(14,i=>{const t=i/13*1.36;return [15.9*Math.cos(t)+1.2*(i/13)**2,18.3*Math.sin(t)/Math.sin(1.36)]});W.vault(m,x,z,66.3,shell,LEAD,64);W.compass(O,32,u=>W.rib(m,u,66.3,shell,.24,[.70,.72,.73],.34));W.compass(O,8,u=>{const [r,y]=shell[11],g=W.look(u,r+.1);W.lucarne(m,g,66.3+y-1,.55,1,LEAD,LEAD,-1.2)},Math.PI/32)
  W.spun(m,x,z,84.2,[[4.8,0],[5.3,.3],[5.3,.9],[3.9,1],[3.7,3.6],[3.9,3.8],[3.9,4.1]],PALE,24);W.compass(O,24,u=>W.box(m.posts||m,W.look(u,5.2),-.05,.05,-.07,.07,85.1,86.3,'gilt'));W.spun(m,x,z,86.2,[[5.3,0],[5.3,.12],[5.1,.12]],'gilt',24)
  W.compass(O,4,u=>{const g=W.look(u,2.5);W.storey(m,g,5,88.2,96,PALE,{w:.72,foot:89.4,head:94.6,arch:true,frame:.24,deep:.6,pane:DARK});both(e=>{W.column(m.posts||m,...W.at2(g,e*1.25,.75),.3,88.6,94.8,PALE,10);W.column(m.posts||m,...W.at2(g,e*2.1,.5),.3,88.6,94.8,PALE,10)});W.box(m,g,-2.6,2.6,0,1.15,94.8,95.8,PALE);W.box(m,g,-2.8,2.8,0,1.4,95.8,96.2,PALE);both(e=>W.urnOn(m,g,e*2.3,.9,96.2,1.5,PALE))})
  W.spun(m,x,z,96,[[2.6,0],[2.1,.3],[2,3],[2.4,3.3],[2.4,3.6]],PALE,16);W.compass(O,8,u=>W.oculus(m,W.look(u,2.02),0,97.6,.4,.4,PALE,DARK,.12));W.vault(m,x,z,99.6,W.bulge(2.2,2.5,6,.6),LEAD,24);W.spun(m,x,z,102,[[.6,0],[1,.6],[.5,1.5],[.9,2.2],[.4,2.7],[1,3.2],[1.15,4],[.8,4.8],[.1,5.1]],'gilt',14);W.box(m,O,-.16,.16,-.16,.16,107,111,'gilt');W.box(m,O,-1.1,1.1,-.16,.16,109.2,109.6,'gilt')
  west(m)
}
function west(m){
  // Two porches, one above the other, of columns in pairs, between two towers.
  const g=W.move(f,0,78),DOOR=[.25,.18,.12];W.mixed(m,g,27,0,15.4,INK,[{a:-9,w:1.3,foot:2.6,head:8.6,pane:DOOR,frame:.4,sill:false},{a:0,w:2,foot:2.6,head:11.4,arch:true,pane:DOOR,frame:.5,sill:false},{a:9,w:1.3,foot:2.6,head:8.6,pane:DOOR,frame:.4,sill:false}]);W.storey(m,g,27,15.4,28.4,INK,{at:[-6,0,6],w:1.2,foot:17.8,head:23.4,arch:true,frame:.35,deep:.8,pane:DARK})
  const pair=(a,r,y0,y1)=>both(e=>W.column(m,...W.at2(g,a+e*.95,6.6),r,y0,y1,PALE,16));W.box(m,g,-13.5,13.5,-.1,8.6,0,2.5,PALE);for(const a of [-12,-7.6,-2.75,2.75,7.6,12])pair(a,.64,2.6,13.4);W.box(m,g,-13.5,13.5,0,7.7,13.4,15.6,PALE);W.mould(m,g,[[-13.6,7.7],[13.6,7.7]],13.6,W.scaled(W.CORNICE,.9),PALE)
  for(const a of [-7.6,-2.75,2.75,7.6])pair(a,.58,16.6,26.2);W.railing(m,W.move(g,0,7.4),19,15.6,PALE,{gap:4.8});both(s=>W.pilaster(m,g,s*12,.6,16.6,26.2,PALE,.5));W.box(m,g,-9.8,9.8,0,7.6,26.2,28.2,PALE);W.mould(m,g,[[-9.8,0],[-9.8,7.6],[9.8,7.6],[9.8,0]],26.4,W.scaled(W.CORNICE,.9),PALE);W.gabled(m,g,19.6,28.3,5.4,7.6,1,PALE,{roof:LEAD,relief:true});for(const [a,y] of [[0,34.2],[-9.3,29.4],[9.3,29.4]]){W.box(m,g,a-.7,a+.7,6.2,7.6,y-.6,y,PALE);W.figure(m,g,a,6.9,y,3.7,PALE)}
  W.stairs(m,W.move(g,0,7),34,0,2.5,11,14,[.78,.76,.70])
  both(s=>{
    const T=W.move(f,s*20.25,78),{x,z}=T,A=6.75,P=W.block(-A,A,-A,A),Q=W.block(-5.9,5.9,-5.9,5.9);W.box(m,T,-A,A,-A,A,28,31,INK)
    // Clock storey: a clock in the right tower, an open ring in the left one.
    W.around(T,Q,(q,l)=>{W.storey(m,q,l,31,40.4,INK);both(e=>W.pilaster(m,q,e*(l/2-.9),.55,31.6,39.4,PALE,.35));W.oculus(m,W.move(q,0,.05),0,35.6,2.1,2.1,PALE,DARK,.5);if(s>0)W.clock(m,W.move(q,0,.12),0,35.6,2.1,[.1,.1,.1]);W.box(m,q,-3,3,0,.5,38.6,39.2,PALE)});W.mould(m,T,P,30.2,W.scaled(W.CORNICE,.5),PALE);W.mould(m,T,Q,39.2,W.scaled(W.CORNICE,.8),PALE);W.cover(m,T,W.block(-6.6,6.6,-6.6,6.6),40.9,PALE)
    for(const u of W.four(T))W.urnOn(m,W.move(u,5.3,5.3),0,0,40.9,2.6,PALE)
    // A round temple whose columns step forward in pairs at the corners, under a curved cap with a pineapple.
    W.spun(m,x,z,40.9,[[4.4,0],[4.4,1],[3,1.05]],PALE,24);W.compass(T,8,u=>W.storey(m,W.look(u,3.1),2*3.1*Math.tan(Math.PI/8)+.03,41.9,51,INK,{w:.66,foot:42.6,head:48.8,arch:true,frame:.2,deep:.6,pane:DARK,sill:false}));W.compass(T,4,u=>{const q=W.look(u,4);both(e=>W.column(m,...W.at2(q,e*.75,.5),.36,42,49.4,PALE,12));W.box(m,q,-1.3,1.3,-1.4,1.1,49.4,51.4,PALE);W.box(m,q,-1.5,1.5,-1.4,1.35,51,51.5,PALE);both(e=>W.urnOn(m,q,e*.8,.5,51.5,1.8,PALE))},Math.PI/4);W.compass(T,4,u=>both(e=>W.column(m.posts||m,...W.at2(W.look(u,3.6),e*1.05,0),.3,42,49.4,PALE,10)));W.spun(m,x,z,49.4,[[3.5,0],[4.2,.6],[4.5,1.7],[4.5,2.1],[3,2.2],[2.8,4.6],[3.2,4.9],[3.2,5.2]],PALE,24);W.compass(T,8,u=>{W.oculus(m,W.look(u,2.85),0,53.4,.5,.6,PALE,DARK,.16);W.box(m,W.look(u,2.7),-1.3,-1,0,1.1,51.6,53.6,PALE)},Math.PI/8);W.vault(m,x,z,54.6,[[3.1,0],[3,1],[2.6,2],[1.9,2.9],[1.4,3.7],[1.2,4.6],[.8,5.2]],LEAD,24);W.spun(m,x,z,59.8,[[.5,0],[.95,.4],[1.15,1.4],[1,2.4],[.5,3.2],[.1,3.7]],'gilt',12);for(let i=0;i<8;i++){const t=i/8*W.tau;W.limb(m.posts||m,[x+.4*Math.cos(t),62.8,z+.4*Math.sin(t)],[x+.8*Math.cos(t),64.2,z+.8*Math.sin(t)],.14,.02,'gilt',4)}
  })
  // Queen Anne before the steps.
  const Q=W.move(f,0,112);W.box(m,Q,-3,3,-3,3,0,.5,PALE);W.spun(m,Q.x,Q.z,.5,[[2.4,0],[2.3,1],[1.5,1.3],[1.4,3.6],[1.8,4],[.1,4.02]],PALE,16);W.figure(m,Q,0,0,4.5,3.6,[.9,.88,.83]);W.compass(Q,4,u=>W.figure(m,W.look(u,2.1),0,0,1.4,2,PALE),Math.PI/4)
}
export function church(k){
  carve(k,paul,{frame:back,wall:PLAIN,parts:[
    [(a,b,y)=>Math.hypot(a,b)<21.8&&y>28.4,['Dome','Kuppel'],['Three shells in one: a low dome inside, a hidden cone of brick in the middle, and the outer dome of wood and lead. The cross stands 111 metres high.','Drei Schalen in einer: innen eine niedrige Kuppel, in der Mitte verborgen ein Kegel aus Ziegeln und außen die Kuppel aus Holz und Blei. Das Kreuz steht 111 Meter hoch.']],
    [(a,b)=>b>71&&Math.abs(a)>13.4&&Math.abs(a)<30,['Towers','Türme'],['The right tower carries the clock. Golden pineapples stand on top.','Der rechte Turm trägt die Uhr. Auf den Spitzen sitzen goldene Ananasfrüchte.']],
    [(a,b)=>b>104,['Queen Anne','Königin Anne'],['She reigned when the church was finished.','Sie regierte, als die Kirche fertig wurde.']],
    [(a,b)=>b>71,['West front','Westfront'],['Two rows of columns in pairs, one above the other, under a gable with Saint Paul on the road to Damascus.','Zwei Reihen von Säulenpaaren übereinander, darüber ein Giebel mit Paulus auf dem Weg nach Damaskus.']],
    [(a,b)=>Math.abs(a)>25&&Math.abs(b)<30,['Transept','Querhaus'],['A round porch leads into the arm of the cross.','Eine runde Vorhalle führt in den Arm des Kreuzes.']],
    [(a,b)=>b<-18,['Choir','Chor'],['The first service was held in 1697, when dome and west end were not yet finished.','Der erste Gottesdienst fand 1697 statt, als Kuppel und Westteil noch nicht fertig waren.']],
    [()=>true,['Nave','Langhaus'],['The upper storey is only a screen. It hides the lower side aisles and the supports of the vault.','Das obere Geschoss ist nur eine Blende. Es verbirgt die niedrigeren Seitenschiffe und die Stützen des Gewölbes.']]]})
}
const KEEP=[LINE.map(([a,b])=>{const l=Math.hypot(a,b)||1;return [a*(1+3.5/l),b*(1+3.5/l)]}),[[-18,84],[18,84],[18,104],[5,106],[5,118],[-5,118],[-5,106],[-18,104]],...[-1,1].map(s=>[[s*36,12],[s*49,12],[s*49,-12],[s*36,-12]])].map(ground),PLACE=ground([[-46,58],[-34,92],[-22,122],[22,122],[34,92],[46,58],[50,16],[50,-16],[32,-34],[26,-70],[0,-80],[-26,-70],[-32,-34],[-50,-16],[-50,16]]),[FX,FZ]=D(4,104)
export const castle=inTown({
  id:'stpauls',name:['St Paul’s Cathedral, London','St Paul’s Cathedral in London'],place:['London, England','London, England'],spot:[-.098306,51.513787],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#a7a196']],folk:[[FX,FZ,20,24]],reach:120,sun:[235,36],
  stages:[[2026,['Today','Heute'],['Sir Christopher Wren’s church, built from 1675 to 1710 after the Great Fire, among the houses of today.','Die Kirche von Sir Christopher Wren, von 1675 bis 1710 nach dem Großen Brand gebaut, zwischen den Häusern von heute.']]],
  home:[[0,38,0],294,14,255],mini:{view:[[0,40,0],294,14,245]},
  sights:[
    [['West front','Westfront'],[D(0,70)[0],30,D(0,70)[1]],268,9,125],
    [['Dome','Kuppel'],[0,72,0],300,7,105],
    [['Choir from the east','Chor von Osten'],[0,34,0],62,16,190],
    [['In the city','In der Stadt'],[0,24,0],205,30,330]],
  story:[
    ['There has been a church of Saint Paul in London since 604. The fourth one, Old St Paul’s, lost its tall spire in 1561 and was gutted by the Great Fire of 1666.','Seit 604 gibt es in London eine Kirche des heiligen Paulus. Die vierte, Old St Paul’s, verlor 1561 ihre hohe Spitze und brannte beim Großen Brand von 1666 aus.'],
    ['Christopher Wren needed nine years for the final design. Then the work took 35 years. In 1710 his son placed the last stone. Wren lies buried in the crypt.','Christopher Wren brauchte neun Jahre für den endgültigen Entwurf. Dann dauerte der Bau 35 Jahre. 1710 setzte sein Sohn den letzten Stein. Wren liegt in der Krypta begraben.'],
    ['In 1940 a photograph of the dome above the smoke of burning London became a sign of the city’s courage. For more than 250 years the cathedral was the tallest building in London.','1940 wurde ein Foto der Kuppel über dem Rauch des brennenden London zum Zeichen für den Mut der Stadt. Über 250 Jahre lang war die Kathedrale das höchste Gebäude Londons.']],
  themes:[['6',['Baroque','Barock']]],
  sources:[['London Museum: A history of St Paul’s Cathedral','https://londonmuseum.org.uk/collections/london-stories/a-history-of-st-pauls-cathedral'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs. Outline and main heights follow OpenStreetMap; heights in between come by scale from photographs, ornament and figures are drawn freely. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien geschätzt, Schmuck und Figuren frei gezeichnet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
