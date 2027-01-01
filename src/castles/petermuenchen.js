import town from './towns/petermuenchen.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Peter's in Munich, Old Peter; outline, floors and main heights from OpenStreetMap, details after the look of the church of today. b runs to the tower.
const {f,back}=axis(193.3),INK=[.80,.74,.63],PALE=[.84,.80,.71],STONE=[.66,.58,.47],TILE=[.66,.37,.28],GREEN=[.42,.55,.48],DARK=[.16,.14,.13]
const KEEP=[[-40.8,-1.4],[-41.6,4.4],[-35.4,6.6],[-34.1,8.9],[15.2,21.0],[16.5,22.6],[22.8,24.2],[40.0,15.9],[43.1,3.6],[31.3,-11.3],[25.1,-12.8],[23.0,-11.7],[-26.2,-23.9],[-28.2,-22.5],[-34.7,-23.5],[-36.6,-18.1],[-40.0,-15.8],[-40.5,-8.5],[-42.7,-5.4]],PLACE=[[-49.8,-18.2],[-49.5,10.6],[-38.5,17.9],[22.4,34.1],[46.9,23.2],[53.1,3.7],[46.6,-9.5],[35.7,-20.3],[-25.7,-33.9],[-36.6,-33.5],[-43.3,-29.0]]
const both=draw=>{draw(-1);draw(1)}
function peter(m){
  const side=(s,a,b0,b1)=>s<0?[[-a,b0],[-a,b1]]:[[a,b1],[a,b0]],trim=(pts,y,k=.6)=>W.mould(m,f,pts,y,W.scaled(W.CORNICE,k),PALE)
  // Nave with two rows of side rooms, each under its own slanting roof.
  both(s=>{
    const low=side(s,14.7,-19,31),mid=side(s,11.2,-19,31),high=side(s,6.5,-19,31),q=(a,b,y)=>W.put(f,s*a,b,y)
    W.walls(m,f,low,0,INK,[{y0:0,y1:11.6,w:1.1,foot:3.2,head:9,arch:true,frame:.3}],{bay:7.1,order:[[0,10.9]],w:.5,between:true,trim:PALE});trim(low,10.8);W.slope(m,[q(15.3,-19.2,11.9),q(15.3,31,11.9),q(11.2,31,13.6),q(11.2,-19.2,13.6)],TILE)
    W.walls(m,f,mid,13,INK,[{y0:0,y1:3.4,w:.7,foot:1,head:2.6,frame:.2}],{bay:7.1});trim(mid,15.8,.45);W.slope(m,[q(11.7,-19.2,16.7),q(11.7,31,16.7),q(6.5,31,19.2),q(6.5,-19.2,19.2)],TILE)
    W.walls(m,f,high,19,INK,[{y0:0,y1:8.6,w:1.2,foot:1.6,head:7,arch:true,frame:.3}],{bay:7.1,order:[[0,8]],w:.5,between:true,trim:PALE});trim(high,26.7,.6)
    for(const b of [-19,31]){const y=[[15,0],[15,11.9],[11.2,13.6],[11.2,16.7],[6.5,19.2],[6.5,0]].map(([a,v])=>q(a,b,v));for(let i=1;i<5;i++)(s>0)===(b>0)?m.tri(y[0],y[i],y[i+1],INK):m.tri(y[0],y[i+1],y[i],INK)}
  })
  W.ridged(m,f,7,-20,31.4,28,39,TILE,{wall:INK,over:.06})
  // The choir with three round arms under copper.
  const arm=(a,b,r,turn,y)=>{const T=W.move(f,a,b),line=W.ovalLine(r,r,20);W.walls(m,T,line,0,INK,[{y0:0,y1:13},{y0:13,y1:y}],{least:9});W.compass(T,10,u=>{const g=W.look(u,r*.985);W.pilaster(m,g,0,.5,0,y-1,PALE,.3)},Math.PI/10);W.compass(T,10,u=>{const g=W.look(u,r*.99);W.box(m,g,-.85,.85,-.1,.08,5,10.6,DARK);W.box(m,g,-.85,.85,-.1,.08,15,y-3.4,DARK);for(const [v0,v1] of [[5,10.6],[15,y-3.4]]){both(e=>W.box(m,g,e*1-.15,e*1+.15,-.1,.26,v0-.2,v1+.2,PALE));W.box(m,g,-1.3,1.3,-.1,.4,v1+.2,v1+.6,PALE);W.box(m,g,-1.25,1.25,-.1,.4,v0-.5,v0-.2,PALE);for(let i=1;i<5;i++)W.box(m,g,-.85,.85,.05,.14,v0+(v1-v0)*i/5-.05,v0+(v1-v0)*i/5+.05,PALE);W.box(m,g,-.05,.05,.05,.14,v0,v1,PALE)}});W.mould(m,T,line,y-1,W.scaled(W.CORNICE,.7),PALE);W.vault(m,T.x,T.z,y+.7,[[r+.5,0],[r*.94,1.5],[r*.72,3.7],[r*.38,5.6],[.3,6.6]],GREEN,24)}
  arm(0,-32,8.6,0,23.5);both(s=>arm(s*8.2,-24.6,7.6,s,23.5));W.walls(m,f,W.block(-13,13,-22.5,-18.6),0,INK,[{y0:0,y1:27}],{bay:30,order:[[0,26]],trim:PALE});W.ridged(m,f,7.4,-33,-19,27,35,GREEN,{kind:0,wall:INK,over:.05});both(s=>{W.ridged(m,{...W.move(f,0,-25),ux:-f.uz*s,uz:f.ux*s},6.4,-13,0,24.2,32.6,GREEN,{kind:0,wall:INK,over:.05})})
  // The west block: two stumps of the first church's towers beside the single tower of today.
  both(s=>{const F=W.move(f,s*10,34.4),pts=W.block(-3.6,3.6,-3.6,3.6);W.walls(m,F,pts,0,INK,[{y0:0,y1:13,w:.8,foot:5,head:9,arch:true},{y0:13,y1:25,w:.7,foot:17,head:21.4,arch:true},{y0:25,y1:35,w:.7,foot:28,head:32,arch:true}],{bay:9,order:[[0,34.6]],w:.6,trim:STONE});for(const y of [12.4,24.4])W.mould(m,F,pts,y,W.scaled(W.STRING,.7),PALE);W.mould(m,F,pts,34.3,W.scaled(W.CORNICE,.6),PALE);const q=(a,b,y)=>W.put(F,s*a,b,y);W.slope(m,[q(4.2,-4,35.4),q(4.2,4,35.4),q(-3.6,4,40.4),q(-3.6,-4,40.4)],TILE);for(const b of [-3.6,3.6])m.tri(...((s>0)===(b>0)?[q(-3.6,b,35),q(3.6,b,35),q(-3.6,b,40)]:[q(3.6,b,35),q(-3.6,b,35),q(-3.6,b,40)]),INK)})
  // The tower: wide from the front and shallow from the side, with eight clocks, a gallery and the long lantern.
  const T=W.move(f,-.4,34.6),A=6.4,B=3.9,pts=W.block(-A,A,-B,B);W.walls(m,T,pts,0,INK,[{y0:0,y1:14},{y0:14,y1:28,w:1,foot:17,head:25,arch:true},{y0:28,y1:42}],{bay:14,order:[[0,55.4]],w:.9,trim:STONE})
  W.around(T,pts,(g,l)=>{const n=l>10?2:1,c=l/n;for(let i=0;i<n;i++){const o=-l/2+c*(i+.5);W.clock(m,W.move(g,o,.12),0,45,1.75,[.88,.86,.79],[.2,.2,.22]);W.box(m,g,o-.5,o+.5,0,.06,31,35,DARK);both(e=>W.box(m,g,o+e*.62-.12,o+e*.62+.12,0,.22,30.8,35.2,PALE))}W.storey(m,g,l,42,48,INK);W.storey(m,g,l,48,55.6,INK,{n:n*2,w:.62,foot:49.6,head:53.6,arch:true,frame:.24,pane:DARK,deep:.7});for(let i=0;i<n;i++){const o=-l/2+c*(i+.5);W.box(m,g,o-1.9,o+1.9,0,.24,54,54.4,PALE)}})
  for(const [y,k] of [[13.4,.8],[27.4,.8],[41.4,.7],[47.6,.5]])W.mould(m,T,pts,y,W.scaled(W.STRING,k),PALE);W.mould(m,T,pts,54.8,W.scaled(W.CORNICE,1),PALE);const G=W.block(-A-1.1,A+1.1,-B-1.1,B+1.1);W.cover(m,T,G,57,PALE);W.cover(m,T,G,56.95,PALE);W.around(T,G,(g,l)=>{W.box(m,g,-l/2,l/2,-.3,0,56.4,57,PALE);W.box(m,g,-l/2,l/2,-.12,0,58.2,58.34,DARK);for(let i=0;i<=l/.45;i++)W.box(m.posts||m,g,-l/2+i*.45-.035,-l/2+i*.45+.035,-.1,-.03,57,58.2,DARK);for(let i=0;i<Math.round(l/1.6);i++)W.box(m,g,-l/2+.8+i*1.6-.22,-l/2+.8+i*1.6+.22,-1.1,-.15,55.5,56.4,PALE)})
  const {x,z}=T;W.spun(m,x,z,0,[[4,57],[4,58.2],[3.7,58.5]],INK,8);W.compass(T,8,u=>{const g=W.look(u,3.4),l=2*3.4*Math.tan(Math.PI/8);W.storey(m,g,l,58,68.4,INK,{w:.8,foot:60,head:66.4,arch:true,key:true,frame:.24,pane:DARK,deep:.6});W.mould(m,g,[[-l/2-.1,0],[l/2+.1,0]],67.8,W.scaled(W.CORNICE,.55),PALE)});W.compass(T,8,u=>W.post(m,u,3.75,0,.3,58.6,67.8,PALE,10),Math.PI/8)
  W.vault(m,x,z,69,[[4.3,0],[4.1,1.4],[3.4,2.9],[2.3,4],[1.8,4.5]],GREEN,16);W.compass(T,8,u=>W.rib(m,u,69,[[4.3,0],[4.1,1.4],[3.4,2.9],[2.3,4]],.1,GREEN,.1));W.lantern(m,T,73.3,1.45,8,GREEN,GREEN,{scrolls:false});W.spun(m,x,z,0,[[.9,79.4],[.62,81],[.34,85],[.12,88]],GREEN,8);W.cross(m,T,87.4,3.6)
  // Main door in the foot of the tower.
  const g=W.move(T,0,B);W.storey(m,W.move(g,0,.6),5.4,0,8,STONE,{w:1.5,foot:.05,head:6.4,arch:true,sill:false,key:true,deep:.55,pane:DARK,frame:.3});W.box(m,g,-2.7,2.7,0,.58,0,8,STONE);both(s=>W.pilaster(m,W.move(g,0,.6),s*2.25,.35,0,7.9,PALE,.25));W.gabled(m,g,6.2,8.2,1.7,1,0,PALE,{relief:false,roof:PALE});for(let i=0;i<3;i++)W.box(m,g,-3,3,.5,2-i*.4,i?i*.15:-1,(i+1)*.15,STONE)
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,peter,{frame:back,wall:PLAIN,glazed:true,parts:[
    [at(-9,9,28,45,55.4,100),['Gallery and lantern','Galerie und Laterne'],['Three hundred and six steps lead up. In clear weather one sees the Alps from here.','306 Stufen führen hinauf. Bei klarem Wetter sieht man von hier die Alpen.']],
    [at(-6.9,6.2,30.5,45,-9,56),['Tower','Turm'],['It has eight clock faces. Karl Valentin joked that eight people can thus read the time at once.','Er trägt acht Zifferblätter. Karl Valentin scherzte, so könnten acht Leute gleichzeitig auf die Uhr sehen.']],
    [at(-15,15,30.5,45,-9,56),['Stumps of older towers','Stümpfe älterer Türme'],['The church once had two towers. After lightning struck in 1607, one tower was built in the middle between them.','Die Kirche hatte einst zwei Türme. Nach einem Blitzschlag 1607 baute man einen einzigen in der Mitte zwischen ihnen.']],
    [at(-30,30,-50,-18.6,-9,60),['Choir','Chor'],['Three round arms surround the high altar, added in the 17th century.','Drei runde Arme umgeben den Hochaltar, im 17. Jahrhundert angebaut.']],
    [at(-30,30,-20,31,-9,60),['Nave','Langhaus'],['The walls of the 13th century stand under the plaster. Almost everything above them was rebuilt after 1945.','Unter dem Putz stehen die Mauern des 13. Jahrhunderts. Fast alles darüber entstand nach 1945 neu.']]]})
}
export const castle=inTown({
  id:'petermuenchen',name:['St Peter’s, Munich','Alter Peter in München'],place:['Munich, Germany','München, Deutschland'],spot:[11.576031,48.136472],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-48.3,-11.4,16,16]],reach:96,
  stages:[[2026,['Today','Heute'],['The church on the Petersbergl above the Viktualienmarkt, with the gallery from which people look over the city.','Die Kirche auf dem Petersbergl über dem Viktualienmarkt mit der Galerie, von der man über die Stadt blickt.']]],
  home:[[0,33,0],311,16,193],mini:{view:[[0,35,0],311,12,159]},
  sights:[
    [['Front','Front'],[0,30,0],287,12,139],
    [['Towers and roof','Türme und Dach'],[-33,68,-8],310,8,62],
    [['The other end','Die andere Seite'],[0,26,0],88,20,145],
    [['In the city','In der Stadt'],[0,20,0],223,32,290]],
  story:[
    ['A church stood on this small hill before 1180, when Munich was very young. A new one, begun in 1278, was damaged in the city fire of 1327.','Auf diesem kleinen Hügel stand schon vor 1180 eine Kirche, als München noch sehr jung war. Ein Neubau von 1278 litt 1327 im Stadtbrand.'],
    ['From 1381 to 1386 the tower got two spires and the first public clock of the city. Lightning destroyed the spires in 1607. Heinrich Schön the Elder drew the lantern that was finished in 1621.','Von 1381 bis 1386 erhielt der Turm zwei Spitzen und die erste öffentliche Uhr der Stadt. 1607 zerstörte ein Blitz die Spitzen. Heinrich Schön der Ältere entwarf die Laterne, die 1621 fertig war.'],
    ['The new choir of 1636 has the form of a clover leaf. An air raid on 25 February 1945 left little but the tower. Munich rebuilt the church, and the high altar was consecrated again in 1954.','Der neue Chor von 1636 hat die Form eines Kleeblatts. Ein Luftangriff am 25. Februar 1945 ließ kaum mehr als den Turm übrig. München baute die Kirche wieder auf; 1954 wurde der Hochaltar neu geweiht.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  sources:[['Alter Peter: Pfarrkirche St. Peter','https://alterpeter.de/pfarrkirche-st-peter/'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
