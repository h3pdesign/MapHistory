import town from './towns/paulskirche.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Paul's in Frankfurt as it has stood since 1948, drawn after photographs: an oval hall of red sandstone without a visible roof, two stair towers and
// the bell tower in the south. b runs through the bell tower to the Paulsplatz, a across.
const {f:f0,back:back0}=axis(166),f=W.look(f0,0),INK=[.66,.42,.37],PALE=[.72,.49,.43],GREEN=[.47,.60,.53],BRONZE=[.24,.27,.24],DARK=[.15,.13,.12]
const back=p=>{const [u,v]=back0(p);return [-v,u]}
const KEEP=[[-24.1,-7.1],[-20.6,-4.0],[-21.2,4.1],[-17.9,11.8],[-11.4,17.2],[-2.6,19.2],[0.1,29.1],[13.4,26.6],[11.9,15.6],[19.6,9.4],[22.5,2.0],[22.1,-5.4],[18.0,-12.7],[20.0,-18.1],[18.9,-21.2],[9.1,-24.7],[6.5,-23.4],[4.4,-18.4],[-3.4,-17.8],[-11.1,-14.9],[-15.3,-18.5],[-18.4,-18.7],[-27.6,-10.6],[-27.1,-7.5]],PLACE=[[-36.7,-4.2],[-26.0,17.7],[-10.8,28.0],[-5.9,37.2],[1.8,39.6],[16.8,36.1],[22.6,30.6],[23.1,20.1],[32.3,4.1],[28.5,-24.5],[10.3,-34.7],[-9.2,-26.5],[-22.3,-27.9],[-37.3,-13.2]]
const sq=(r,q=r)=>W.block(-r,r,-q,q)
function paul(m){
  const both=draw=>{draw(-1);draw(1)},rows=[{y0:0,y1:6.4,w:1.05,foot:2,head:4.4,frame:.3},{y0:6.4,y1:19.2,w:1.25,foot:7.8,head:18.2,frame:.3,deep:.6},{y0:19.2,y1:25.4,w:1.25,foot:20.4,head:24.4,arch:true,frame:.3}]
  // The oval hall: slender windows between flat strips, an attic that hides the flat dome.
  const ring=W.ovalLine(20.3,15.8,28,0,0);W.around(f,ring,(g,l,i)=>{const open=i%2===0;W.root(m,g,l,0,INK);for(const r of rows)open?W.storey(m,g,l,r.y0,r.y1,INK,r):W.storey(m,g,l,r.y0,r.y1,INK);W.storey(m,g,l,25.4,28.2,INK);if(!open)W.pilaster(m,g,0,1,6.6,25.2,PALE,.28)})
  W.mould(m,f,ring,5.7,W.scaled(W.STRING,.7),PALE);W.mould(m,f,ring,24.9,W.scaled(W.CORNICE,.75),PALE);W.mould(m,f,ring,27.9,W.scaled(W.STRING,.5),PALE);W.cover(m,f,ring,27.2,GREEN)
  const roof=[[18.6,14.2,0],[16,12,1.5],[11,8.4,3],[5,4,3.8],[1.4,1.4,3.9]];W.ovalRows(m,f,roof,27.3,GREEN,40);W.ovalRibs(m,f,roof,27.3,GREEN,28,.07,.08);W.cover(m,f,W.ovalLine(1.5,1.5,12),31.3,[.5,.55,.58])
  // Two stair towers, set at an angle.
  both(s=>{const T=W.move(f,s*16.6,-13.4),t=s*.52,F={...T,ux:T.ux*Math.cos(t)-T.uz*Math.sin(t),uz:T.uz*Math.cos(t)+T.ux*Math.sin(t)};W.walls(m,F,sq(4.9,3.9),0,INK,[{y0:0,y1:6.4,w:.95,foot:.2,head:5,arch:true,sill:false,pane:[.36,.42,.40]},{y0:6.4,y1:19.2,w:.8,foot:9,head:13},{y0:19.2,y1:25.4,w:.85,foot:20.4,head:24.2,arch:true},{y0:25.4,y1:29}],{bay:9,order:[[6.6,25.2]],w:.6,trim:PALE});for(const [y,q] of [[5.7,W.scaled(W.STRING,.7)],[24.9,W.scaled(W.CORNICE,.75)],[28.7,W.scaled(W.STRING,.55)]])W.mould(m,F,sq(4.9,3.9),y,q,PALE);W.cover(m,F,sq(4.9,3.9),28.9,GREEN)})
  // The bell tower with the main door under a flat gable.
  const T=W.move(f,0,22),{x,z}=T,r=5.1
  for(const u of W.four(T)){const q=W.look(u,r);W.storey(m,q,2*r,0,6.4,INK);W.root(m,q,2*r,0,INK)}
  const front={...W.move(f,0,22+r)}
  W.walls(m,T,sq(r),0,INK,[{y0:6.4,y1:13},{y0:13,y1:25.4,w:1.55,foot:14.6,head:23.6,frame:.36,deep:.6},{y0:25.4,y1:28.4},{y0:28.4,y1:41.4,w:1.5,foot:31.4,head:38.2,arch:true,frame:.4,pane:DARK,deep:.9}],{bay:11,order:[[6.6,25.2],[28.8,40.6]],w:.75,trim:PALE})
  for(const [y,k] of [[5.7,.7],[13,.6],[28.2,.7]])W.mould(m,T,sq(r),y,W.scaled(W.STRING,k),PALE);W.mould(m,T,sq(r),24.9,W.scaled(W.CORNICE,.75),PALE);W.mould(m,T,sq(r),40.6,W.scaled(W.CORNICE,.95),PALE);W.cover(m,T,sq(r+.8),42.7,PALE);for(const u of W.four(T))for(let i=0;i<8;i++)W.box(m.posts||m,W.look(u,r),-1.45,1.45,-.75,-.5,31.7+i*.8,32.1+i*.8,[.33,.3,.27])
  W.box(m,front,-3.3,3.3,0,.75,0,8.7,PALE);W.storey(m,W.move(front,0,.78),6.6,0,8.7,PALE,{w:1.7,foot:.05,head:7.4,arch:true,sill:false,deep:.72,pane:DARK,frame:.3});both(s=>W.pilaster(m,W.move(front,0,.78),s*2.75,.42,.1,8.6,PALE,.3));W.gabled(m,front,7.8,8.9,1.9,1.5,0,PALE,{relief:false,roof:PALE});W.box(m,front,-.9,.9,.7,.85,.1,4.4,[.72,.77,.78])
  both(s=>{W.box(m,front,s*4.35-.68,s*4.35+.68,0,.16,2.6,6.6,BRONZE);W.box(m,front,s*4.35-.5,s*4.35+.5,.16,.24,3.3,5.4,[.32,.35,.31])});for(let i=0;i<3;i++)W.box(m,front,-3.6,3.6,.7,2-i*.42,i?i*.14:-1,(i+1)*.14,[.62,.58,.54])
  // The round lantern with its eight columns and the dome.
  W.spun(m,x,z,0,[[4,42.6],[4,43.6],[3.7,43.8]],PALE,24);W.compass(T,8,u=>W.storey(m,W.look(u,3),2*3*Math.tan(Math.PI/8),43.6,49.4,INK,{w:.72,foot:44.4,head:48.6,arch:true,frame:.2,pane:DARK,deep:.5}));W.compass(T,8,u=>W.post(m,u,0,3.45,.34,43.8,49.4,PALE,10),Math.PI/8);W.spun(m,x,z,0,[[3.4,49.3],[3.9,49.6],[3.9,50.2],[4.15,50.5],[4.15,50.8],[3.7,50.9],[3.5,51.3]],PALE,24)
  const dome=W.bulge(3.5,3.1,7,.3);W.vault(m,x,z,51.3,dome,GREEN,24);W.compass(T,12,u=>W.rib(m,u,51.3,dome,.06,GREEN,.08));W.cross(m,T,54.2,2.8)
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  const STAIR=[['Stair tower','Treppenturm'],['Two towers with stairs led to the gallery, where up to two thousand listeners followed the debates of 1848.','Zwei Türme mit Treppen führten zur Empore, auf der 1848 bis zu zweitausend Zuhörer die Debatten verfolgten.']]
  carve(k,paul,{frame:back,parts:[
    [at(-7,7,16.5,32,-9,70),['Bell tower','Glockenturm'],['The main door of today leads through the foot of the tower into a low hall, and from there up into the light of the oval room.','Der Haupteingang von heute führt durch den Fuß des Turms in eine niedrige Halle und von dort hinauf in das Licht des ovalen Saals.']],
    [at(-30,-11.5,-30,-8.5,-9,40),...STAIR],[at(11.5,30,-30,-8.5,-9,40),...STAIR],
    [at(-30,30,-30,30,27.15,40),['Flat dome','Flache Kuppel'],['A steep slate roof covered the hall until 1944. The low copper dome of 1948 cannot be seen from the street.','Bis 1944 deckte ein steiles Schieferdach den Saal. Die flache Kupferkuppel von 1948 ist von der Straße aus nicht zu sehen.']],
    [at(-30,30,-30,30,-9,28.5),['Oval hall','Ovaler Saal'],['A Protestant church for the sermon: nobody sits far from the speaker. This made it the best room of the city for a parliament.','Eine protestantische Predigtkirche: Niemand sitzt weit vom Redner entfernt. Das machte sie zum besten Saal der Stadt für ein Parlament.']]]})
}
export const castle=inTown({
  id:'paulskirche',name:['St Paul’s, Frankfurt','Paulskirche Frankfurt'],place:['Frankfurt am Main, Germany','Frankfurt am Main, Deutschland'],spot:[8.680748,50.111197],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-40.1,10.0,16,16]],reach:87,
  stages:[[2026,['Today','Heute'],['The hall of today, rebuilt by 1948 with a flat roof, on the Paulsplatz.','Die Halle von heute am Paulsplatz, bis 1948 mit flachem Dach wieder aufgebaut.']]],
  home:[[0,22,0],215,16,140],mini:{view:[[0,22,0],284,12,116]},
  sights:[
    [['Front','Front'],[0,20,0],184,14,110],
    [['Towers and roof','Türme und Dach'],[0,40,0],291,6,66],
    [['The other end','Die andere Seite'],[0,17,0],61,20,110],
    [['In the city','In der Stadt'],[0,13,0],196,32,220]],
  story:[
    ['The church was begun in 1789 from a design by Johann Andreas Liebhardt and finished only in 1833. Its oval hall lets everyone hear and see the speaker.','Die Kirche wurde 1789 nach einem Entwurf von Johann Andreas Liebhardt begonnen und erst 1833 vollendet. In ihrem ovalen Saal kann jeder den Redner hören und sehen.'],
    ['That is why the German National Assembly came here on 18 May 1848. Its members wrote a constitution with basic rights. The king of Prussia refused the crown they offered.','Darum zog am 18. Mai 1848 die deutsche Nationalversammlung hier ein. Ihre Abgeordneten schrieben eine Verfassung mit Grundrechten. Der König von Preußen lehnte die angebotene Krone ab.'],
    ['The church burned out on 18 March 1944. It was the first public building of the city to be rebuilt and opened on 18 May 1948, one hundred years after the assembly. Rudolf Schwarz and his colleagues kept it plain.','Am 18. März 1944 brannte die Kirche aus. Sie wurde vor vielen anderen Bauten wieder errichtet und am 18. Mai 1948 eröffnet, hundert Jahre nach der Versammlung. Rudolf Schwarz und seine Kollegen hielten sie schlicht.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['5',['19th century','19. Jahrhundert']]],
  sources:[['Bauhaus Kooperation: Paulskirche','https://bauhauskooperation.de/reisen/orte/ortsdetailseite/ort-176'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
