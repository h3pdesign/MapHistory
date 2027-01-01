import town from './towns/karlskirche.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Charles's in Vienna, the Karlskirche, drawn after photographs and a plan of the church; outline and heights from OpenStreetMap. b runs to the
// portico, a across the church.
const {f,back}=axis(243.6),INK=[.86,.84,.78],PALE=[.84,.79,.69],GREEN=[.42,.64,.54],SHAFT=[.82,.77,.67],CUT=[.66,.60,.50],DARK=[.16,.15,.14]
const KEEP=[[-42.3,-7.4],[-38.0,2.7],[-36.1,3.4],[-24.3,-2.6],[-23.6,-5.2],[-18.0,-7.9],[-18.3,-2.2],[-22.1,-0.3],[-22.9,2.9],[-16.2,16.7],[-13.2,17.6],[-9.4,15.6],[-7.8,17.1],[-9.3,19.8],[-0.7,37.0],[18.1,28.9],[30.3,21.6],[30.0,18.3],[22.0,4.4],[18.6,4.3],[18.3,1.6],[21.9,0.2],[23.1,-3.2],[16.8,-16.7],[13.6,-18.2],[9.5,-16.2],[5.0,-19.2],[24.2,-28.3],[24.5,-30.3],[19.5,-38.3],[9.0,-33.7],[6.3,-36.3],[-0.4,-33.0],[-1.4,-31.0],[0.1,-27.7],[-5.7,-34.8],[-24.2,-25.8],[-25.2,-23.7],[-22.7,-17.5],[-25.3,-20.0],[-32.2,-16.7],[-32.1,-13.0]],PLACE=[[-49.1,2.8],[-41.1,12.5],[-29.8,11.5],[-10.5,41.2],[-2.3,46.9],[32.4,32.7],[40.1,23.7],[27.1,-18.3],[33.3,-24.0],[34.1,-33.1],[21.5,-48.1],[-8.7,-44.4],[-30.5,-33.6],[-51.0,-12.2]]
const both=draw=>{draw(-1);draw(1)}
function karl(m){
  const band=(F,pts,y,k=.7)=>W.mould(m,F,pts,y,W.scaled(W.CORNICE,k),PALE),shut=(a0,a1,b0,b1)=>W.block(a0,a1,b0,b1)
  const body=(F,pts,rows,o={})=>{W.walls(m,F,pts,0,INK,rows,{bay:6,least:4,order:[[1.4,20.6]],w:.7,trim:PALE,...o});W.mould(m,F,pts,1.2,W.scaled(W.STRING,.7),PALE);band(F,pts,20.4,.85)},two=[{y0:0,y1:11,w:1,foot:3.6,head:8.4,hoods:'gable',frame:.3},{y0:11,y1:22.2,w:1.05,foot:13,head:18,arch:true,frame:.3}]
  // The oval hall in its square mantle, the arms, and the choir with two stair houses.
  const hall=[[12,15.6],[14,9.5],[13.5,7.4],[20,7.4],[20,-7.4],[13.5,-7.4],[14,-9.5],[12,-13.6],[16,-13.6],[16,-31],[-16,-31],[-16,-13.6],[-12,-13.6],[-14,-9.5],[-13.5,-7.4],[-20,-7.4],[-20,7.4],[-13.5,7.4],[-14,9.5],[-12,15.6]];body(f,hall,two);W.cover(m,f,[...hall,hall[0]],22.2,[.55,.60,.55]);W.around(f,[...hall],(g,l)=>l>5&&W.railing(m,g,l,22.3,PALE,{gap:5}))
  both(s=>{const pts=shut(s*11.5-4.5,s*11.5+4.5,-31,-22.6);W.walls(m,f,pts,22,INK,[{y0:0,y1:3.2}],{bay:9});band(f,pts,24.6,.45);W.slope(m,[W.put(f,s*11.5-4.8,-31.3,25.5),W.put(f,s*11.5+4.8,-31.3,25.5),W.put(f,s*11.5,-27,28)],GREEN,0);W.slope(m,[W.put(f,s*11.5-4.8,-22.3,25.5),W.put(f,s*11.5+4.8,-22.3,25.5),W.put(f,s*11.5,-27,28)],GREEN,0);both(e=>W.slope(m,[W.put(f,s*11.5+e*4.8,-31.3,25.5),W.put(f,s*11.5+e*4.8,-22.3,25.5),W.put(f,s*11.5,-27,28)],GREEN,0))})
  {const C=W.move(f,0,-27);W.compass(C,10,u=>{const g=W.look(u,4.8);W.storey(m,g,2*4.8*Math.tan(Math.PI/10),22,26,INK,{w:.7,foot:23,head:25.2,arch:true,frame:.18})});W.spun(m,C.x,C.z,26,[[5.1,-.4],[5.3,0],[5.1,.1]],PALE,20);W.vault(m,C.x,C.z,26.1,W.bulge(5,3,6,.3),GREEN,20)}
  // Drum: eight pairs of columns with a window between, above them round windows in the foot of the dome.
  const O=W.move(f,0,0),[ra,rb]=[14,16.2],turn=t=>({...O,ux:O.ux*Math.cos(t)-O.uz*Math.sin(t),uz:O.uz*Math.cos(t)+O.ux*Math.sin(t)}),line=W.ovalLine(ra,rb,32)
  W.around(f,W.ovalLine(ra+.7,rb+.7,32),(g,l)=>W.storey(m,g,l,22,24.6,PALE));W.around(f,line,(g,l,i)=>{const k=i%4;W.storey(m,g,l,24.4,37,INK,k===0?{w:1.15,foot:26.4,head:33.4,arch:true,frame:.3,key:true,deep:.7}:{});if(k===2)both(e=>W.column(m.posts||m,...W.at2(g,e*.85,.55),.5,24.6,35.2,PALE,12));if(k===1||k===3)W.pilaster(m,g,0,.5,24.6,35.2,PALE,.3)})
  W.mould(m,f,W.ovalLine(ra+.3,rb+.3,32),35,W.scaled(W.CORNICE,1),PALE);W.cover(m,f,W.ovalLine(ra+1,rb+1,32),37.1,PALE);W.around(f,W.ovalLine(ra-.4,rb-.4,32),(g,l)=>W.storey(m,g,l,37,39.6,INK));W.mould(m,f,W.ovalLine(ra-.4,rb-.4,32),39,W.scaled(W.CORNICE,.4),PALE)
  const dome=[[13.9,16.1,0],[13.8,16,1.2],[13.2,15.2,4],[12,13.7,7],[10.2,11.5,10],[7.8,8.6,12.8],[5,5.4,14.8],[3,3.1,15.6]];W.ovalRows(m,O,dome,39.7,GREEN,64);W.ovalRibs(m,O,dome,39.7,GREEN,64,.05,.06)
  for(let i=0;i<8;i++){const t=i/8*Math.PI*2,R=1/Math.hypot(Math.cos(t)/14,Math.sin(t)/16.2),T=turn(t);
    // A round window in a stone frame with a curved hood and two children beside it; between the windows a broad rib.
    const g=W.look(T,R-.2);W.box(m,g,-2.1,2.1,-3,.4,38.9,43.2,PALE);for(let j=0;j<10;j++){const a=j/10*Math.PI,b=(j+1)/10*Math.PI,q=(r,x,o)=>W.put(g,r*Math.cos(x),o,43.2+r*.85*Math.sin(x));m.quad(q(0,a,.4),q(2.1,a,.4),q(2.1,b,.4),q(0,b,.4),PALE);m.quad(q(2.4,a,.8),q(2.4,a,-3.6),q(2.4,b,-3.6),q(2.4,b,.8),GREEN);m.quad(q(2.1,a,.8),q(2.4,a,.8),q(2.4,b,.8),q(2.1,b,.8),PALE)}W.oculus(m,W.move(g,0,.4),0,42,1.25,1.45,PALE,DARK,.34);both(e=>W.figure(m,g,e*2.7,.2,39.6,2,INK))
    const u=turn(t+Math.PI/8),k=1/Math.hypot(Math.cos(t+Math.PI/8)/13.9,Math.sin(t+Math.PI/8)/16.1)/14.9,rows=dome.map(([a,,h])=>[a*k*14.9/13.9,h]);W.rib(m,u,39.7,rows,.5,GREEN,.3);W.figure(m,W.look(u,k*14.9+.8),0,0,37.2,2.6,INK)
    const v=turn(t),d=dome[4],q=W.look(v,1/Math.hypot(Math.cos(t)/d[0],Math.sin(t)/d[1]));W.lucarne(m,q,49.2,1,1.5,GREEN,GREEN,-2.2)}
  W.spun(m,O.x,O.z,55.2,[[3.2,0],[3.7,.3],[3.7,.8]],GREEN,24);W.compass(O,20,u=>W.box(m.posts||m,W.look(u,3.55),-.04,.04,-.06,.06,55.9,57,DARK));W.spun(m,O.x,O.z,57,[[3.6,0],[3.6,.1],[3.4,.1]],DARK,20);W.lantern(m,O,55.6,2.1,11.5,INK,GREEN);W.cross(m,O,66.6,3.6)
  // The front: curved wings, arched gate pavilions with open gables, the two giant columns and the portico.
  const wing=[[-21,24],[-14,24],[-10.4,26.4],[10.4,26.4],[14,24],[21,24]];W.walls(m,f,wing,0,INK,[{y0:0,y1:22}],{bay:40,order:[[1.4,20.6]],w:.7,trim:PALE});band(f,wing,20.4,.85);W.cover(m,f,[...wing,[21,15],[-21,15],wing[0]],22.2,[.55,.60,.55]);W.mixed(m,W.move(f,0,26.55),20,0,13,INK,[{a:0,w:1.6,foot:1.6,head:8.4,arch:true,sill:false,deep:.1,pane:[.28,.2,.14],frame:.4},...[-6,6].map(a=>({a,figure:3.2,foot:3.4}))]);W.around(f,wing,(g,l)=>W.railing(m,g,l,22.3,PALE,{gap:5}));W.walls(m,f,[[21,15.8],[8,15.8]],0,INK,[{y0:0,y1:22}],{bay:40});W.walls(m,f,[[-8,15.8],[-21,15.8]],0,INK,[{y0:0,y1:22}],{bay:40})
  both(s=>{
    const P=W.move(f,s*27,20),r=5.9,q=4.6,pts=shut(-r,r,-q,q);W.walls(m,P,pts,0,INK,[{y0:0,y1:12.6,w:2.5,foot:.05,head:10.4,arch:true,sill:false,key:true,frame:.45,deep:1.4,pane:DARK},{y0:12.6,y1:22.2,w:1.35,foot:15,head:18.4,hoods:'gable',frame:.35}],{bay:14,order:[[1.2,11.4],[13.6,20.8]],w:.75,trim:PALE});W.mould(m,P,pts,1.2,W.scaled(W.STRING,.7),PALE);band(P,pts,11.6,.75);band(P,pts,20.6,.85);W.cover(m,P,pts,22.4,PALE)
    for(const [g,l] of [[W.move(P,0,q-.4),2*r],[W.look(W.look(P,0),q-.4),2*r]]){const w=l/2-.5;W.gableWall(m,g,[[-w,22.4],[w,22.4],[w-.3,25],[w-1.8,26.4],[w-2.2,28.2],[1.6,29.6],[-1.6,29.6],[-w+2.2,28.2],[-w+1.8,26.4],[-w+.3,25]],INK,1,.35,PALE);W.oculus(m,W.move(g,0,.05),0,25.9,1.35,1.55,PALE,DARK,.36);both(e=>{W.scroll(m,g,e*(w-.9),e,1.2,22.4,3.4,PALE,.8);W.urnOn(m,g,e*(w-.3),-.4,22.4,2.4,PALE)})}
    const tent=[[5.4,4.2,0],[4.6,3.5,.9],[3.3,2.6,2],[2.5,2,2.7],[2.5,2,4],[2.8,2.3,4.3],[1.5,1.2,5.3],[.5,.4,6.2]];for(let j=1;j<tent.length;j++){const [a,b]=[tent[j-1],tent[j]],c=(t,x,y)=>W.put(P,x*t[0],y*t[1],28.6+t[2]),e=[[-1,1],[1,1],[1,-1],[-1,-1]];for(let k=0;k<4;k++)m.quad(c(a,...e[k]),c(a,...e[(k+1)%4]),c(b,...e[(k+1)%4]),c(b,...e[k]),GREEN)}W.walls(m,P,shut(-4.6,4.6,-3.5,3.5),22.4,INK,[{y0:0,y1:6.4}],{bay:40});W.spun(m,P.x,P.z,34.6,[[.1,0],[.5,.5],[.1,1.1],[.02,2]],'gilt',10)
    // A column 33 metres high: the life of Saint Charles winds around it, eagles of the emperor hold the gallery.
    const K=W.move(f,s*18,25.4),{x,z}=K;W.box(m,K,-3.1,3.1,-3.1,3.1,-3,1.4,PALE);W.box(m,K,-2.7,2.7,-2.7,2.7,1.4,7,PALE);W.mould(m,K,shut(-2.7,2.7,-2.7,2.7),6.4,W.scaled(W.CORNICE,.5),PALE);W.box(m,K,-3,3,-3,3,7.4,8,PALE);W.spun(m,x,z,8,[[2.9,0],[3,.5],[2.6,.9],[2.4,1.2]],PALE,24);W.spiral(m,x,z,2.3,9.2,32.6,6.5,SHAFT,CUT);W.spun(m,x,z,32.6,[[2.15,0],[2.5,.3],[2.5,.6],[2.2,.8],[2.7,1.5],[3.3,1.9]],PALE,24);W.box(m,K,-2.9,2.9,-2.9,2.9,34.5,35.2,PALE);for(const u of W.four(K)){W.railing(m,W.look(u,2.9),5.8,35.2,'gilt',{gap:5.8});const e=W.move(u,2.9,2.9);W.eagle(m,{...e,ux:(u.ux-u.uz)*.707,uz:(u.uz+u.ux)*.707},34.6,2.4)}W.lantern(m,K,35.4,1.5,5.8,INK,GREEN,{n:8,scrolls:false});W.cross(m,K,41.1,1.8)
  })
  // Six columns before the door, with the relief of the plague ending, and Saint Charles on top.
  const g=W.move(f,0,26.4);W.porch(m,g,19.6,2,13.4,6,PALE,{r:.78,deep:5.4,beam:2.2,rise:3.9,roof:GREEN,figures:0});for(let i=0;i<11;i++){const a=(i-5)*1.35;W.figure(m,g,a,5.5,16.1,Math.max(.9,(1-Math.abs(a)/9)*2.7),PALE)}W.figure(m,g,0,4.6,19.6,3,INK);both(s=>W.figure(m,g,s*9.2,4.6,16.2,2.5,INK));W.box(m,g,-7.6,7.6,6,6.06,14,14.7,[.62,.5,.26]);W.stairs(m,W.move(g,0,0),19.8,0,2,9.5,9,[.74,.72,.67]);both(s=>{W.box(m,g,s*11-1.1,s*11+1.1,0,9.4,-1,2.4,PALE);W.figure(m,g,s*11,8,2.4,4.2,INK)})
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,karl,{frame:back,wall:PLAIN,parts:[
    [at(14.7,21.3,21.9,30,-9,60),['Two giant columns','Zwei Riesensäulen'],['Modelled on Trajan’s Column in Rome. Reliefs wind upwards and tell the life and miracles of Saint Charles Borromeo.','Nach dem Vorbild der Trajanssäule in Rom. Reliefs winden sich empor und erzählen Leben und Wunder des heiligen Karl Borromäus.']],
    [at(0,12.5,26.3,40,-9,30),['Portico','Portikus'],['Like the front of a Roman temple. The relief in the gable shows the end of the plague in Vienna.','Wie die Front eines römischen Tempels. Das Relief im Giebel zeigt das Ende der Pest in Wien.']],
    [at(21,40,14,30,-9,60),['Gate pavilions','Torpavillons'],['Carriages could drive through their arches. They make the front much wider than the church behind it.','Durch ihre Bögen konnten Wagen fahren. Sie machen die Front viel breiter als die Kirche dahinter.']],
    [at(0,20,-20,20,22.3,90),['Dome','Kuppel'],['An oval dome 72 metres high. Inside, Johann Michael Rottmayr painted the saint asking for an end of the plague.','Eine ovale Kuppel von 72 Metern Höhe. Innen malte Johann Michael Rottmayr, wie der Heilige um das Ende der Pest bittet.']],
    [at(0,40,-40,-13,-9,40),['Choir','Chor'],['Two houses with stairs stand beside the high altar.','Zwei Häuser mit Treppen stehen neben dem Hochaltar.']],
    [at(0,40,-20,30,-9,40),['Oval hall','Ovaler Saal'],['The long side of the oval leads from the door to the altar.','Die lange Seite des Ovals führt vom Tor zum Altar.']]]})
}
export const castle=inTown({
  id:'karlskirche',name:['Karlskirche, Vienna','Karlskirche in Wien'],place:['Vienna, Austria','Wien, Österreich'],spot:[16.37188,48.198274],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-21.9,-44.2,16,16]],reach:95,sun:[285,38],
  stages:[[2026,['Today','Heute'],['The church as Fischer von Erlach father and son built it from 1716 to 1739, on the Karlsplatz of today.','Die Kirche, wie Fischer von Erlach Vater und Sohn sie von 1716 bis 1739 bauten, am Karlsplatz von heute.']]],
  home:[[0,26,0],2,16,167],mini:{view:[[0,27,0],2,12,135]},
  sights:[
    [['Front','Front'],[0,23,0],338,12,120],
    [['Towers and roof','Türme und Dach'],[0,49,0],9,6,75],
    [['The other end','Die andere Seite'],[0,21,0],139,20,125],
    [['In the city','In der Stadt'],[0,16,0],274,32,250]],
  story:[
    ['In 1713 the plague came to Vienna for the last time. Charles VI vowed a church to Saint Charles Borromeo, the bishop who had cared for the sick in Milan. The first stone was laid on 4 February 1716.','1713 kam die Pest zum letzten Mal nach Wien. Karl VI. gelobte dem heiligen Karl Borromäus eine Kirche, dem Bischof, der in Mailand die Kranken gepflegt hatte. Der Grundstein wurde am 4. Februar 1716 gelegt.'],
    ['Johann Bernhard Fischer von Erlach joined what he admired: the portico of a Roman temple, two columns like Trajan’s and a dome like those of Rome. His son Joseph Emanuel finished the work in 1739.','Johann Bernhard Fischer von Erlach verband, was er bewunderte: die Vorhalle eines römischen Tempels, zwei Säulen wie die Trajans und eine Kuppel wie in Rom. Sein Sohn Joseph Emanuel vollendete das Werk 1739.'],
    ['The columns are more than 33 metres high. Johann Christoph Mader and his helpers carved the life of Charles Borromeo on them in a band that winds upwards. Eagles by Lorenzo Mattielli guard their tops.','Die Säulen sind über 33 Meter hoch. Johann Christoph Mader und seine Gehilfen meißelten das Leben des Karl Borromäus als aufsteigendes Band hinein. Adler von Lorenzo Mattielli bewachen die Spitzen.']],
  themes:[['î',['Habsburg Empire','Habsburgerreich']],['6',['Baroque','Barock']]],
  sources:[['Wien Geschichte Wiki: Karlskirche','https://www.geschichtewiki.wien.gv.at/Karlskirche'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
