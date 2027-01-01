import town from './towns/estrela.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// The Estrela Basilica, drawn after photographs of the 19th century and of today; the outline comes from OpenStreetMap. b runs to the front in the north,
// a across the church; y 0 is the square.
const {f,back}=axis(-76),INK=[.80,.77,.70],PALE=[.86,.84,.78],TILE=[.70,.44,.33],DARK=[.2,.18,.16],both=draw=>{draw(-1);draw(1)},sq=r=>W.block(-r,r,-r,r)
const KEEP=[[-78.2,42.7],[2.8,62.4],[10.0,35.4],[8.9,33.6],[1.9,31.8],[4.0,23.1],[15.1,25.7],[17.2,24.4],[20.3,8.7],[8.4,5.1],[13.9,-17.5],[22.0,-16.4],[24.2,-26.9],[16.8,-29.2],[15.6,-32.8],[1.1,-36.3],[-1.2,-33.6],[-30.7,-40.8],[-31.7,-43.8],[-43.7,-46.8],[-46.2,-44.9],[-69.0,-49.8],[-73.1,-34.3],[-66.4,-31.4],[-80.1,24.3],[-87.5,23.8],[-91.4,39.0],[-89.9,41.2],[-80.1,43.6]],PLACE=[[-87.6,13.1],[-96.2,18.8],[-101.1,36.4],[-95.5,49.6],[5.6,72.1],[12.4,65.9],[20.0,34.8],[27.0,26.4],[30.1,6.5],[20.5,-2.3],[31.5,-12.8],[33.9,-29.8],[18.0,-42.5],[-4.8,-44.8],[-42.5,-56.7],[-71.9,-59.4],[-78.7,-53.2],[-82.8,-37.4],[-78.3,-25.0]]
function estrela(m){
  const cap=(pts,y,k=1)=>W.mould(m,f,pts,y,W.scaled(W.CORNICE,k),PALE)
  // Nave, arms and choir: two floors of stone with a parapet before the roofs.
  const half=[[7,22],[7,-4.5],[20.6,-4.5],[20.6,-19.5],[7.4,-19.5],[7.4,-32.5]],ring=[...half,...half.slice().reverse().map(([a,b])=>[-a,b])]
  W.walls(m,f,ring,0,INK,[{y0:0,y1:13,w:1,foot:5.6,head:9.4,hoods:'bow'},{y0:13,y1:25,w:1.05,foot:15.6,head:20.4,hoods:['gable','bow']}],{bay:7.4,order:[[1,12.8],[14.4,24.8]],w:.6,between:true,trim:PALE})
  W.mould(m,f,ring,12.6,W.scaled(W.CORNICE,.7),PALE);cap(ring,24.4,.9);W.cover(m,f,[...ring,ring[0]],26,INK);W.around(f,ring,(g,l)=>{if(l>3)W.railing(m,g,l,26.2,PALE,{gap:5})})
  W.ridged(m,f,6,-31.5,23,27,30.4,TILE,{wall:INK});W.ridged(m,{...W.move(f,0,-12),ux:-f.uz,uz:f.ux},6.4,-19.4,19.4,27,30.4,TILE,{wall:INK})
  // The dome of white stone over the crossing.
  const c=W.move(f,0,-12),{x,z}=c;W.box(m,c,-8.6,8.6,-8.6,8.6,25.5,31,INK);W.spun(m,x,z,0,[[8.6,30.4],[8.6,32],[7.9,32.4]],PALE,32);const s8=2*7.7*Math.tan(Math.PI/8)
  W.compass(c,8,g=>{const q=W.look(g,7.7);W.storey(m,q,s8,32,42.6,INK,{w:1.05,foot:34,head:39.6,hoods:'gable',deep:.7})});W.compass(c,8,g=>{const q=W.look(g,8.05);for(const e of [-.75,.75])W.post(m,q,e,.35,.42,32.4,42,PALE,12);W.box(m.posts||m,q,-1.4,1.4,-.3,1,42,43.6,PALE);W.urnOn(m,q,0,.3,45.8,2.4,PALE)},Math.PI/8)
  W.spun(m,x,z,0,[[8.2,42.4],[8.3,43.4],[9,44],[9.2,44.6],[9.2,45],[7.9,45.1],[7.9,46.4]],PALE,40);const rows=W.bulge(7.9,8.6,10,1.7);W.vault(m,x,z,46.2,rows,PALE,40);W.compass(c,16,g=>W.rib(m,g,46.2,rows,.22,PALE,.24),Math.PI/16);W.compass(c,8,g=>W.lucarne(m,W.look(g,6.9),47.3,.75,1.8,PALE,PALE,-1.6))
  W.lantern(m,c,54.6,1.75,7.8,PALE,PALE);W.cross(m,c,62.2,3.6)
  // The front: three arches of the entrance hall between columns, saints in niches, a low gable.
  const line=[[-7.6,22],[-7.6,34],[7.6,34],[7.6,22]],g=W.move(f,0,34);for(let i=0;i<5;i++)W.box(m,f,-16,16,30,37.4-i*.45,i?i*.17:-3,(i+1)*.17,PALE);W.root(m,g,15.2,0,INK)
  both(s=>{const w=s<0?[[-7.6,22],[-7.6,34]]:[[7.6,34],[7.6,22]];W.walls(m,f,w,0,INK,[{y0:0,y1:25}],{trim:PALE});cap(w,24.4,.9);W.mould(m,f,w,12.6,W.scaled(W.CORNICE,.7),PALE)})
  W.mixed(m,g,15.2,0,13,INK,[-4.8,0,4.8].map(a=>({a,w:a?1.25:1.5,foot:.8,head:a?7:8,arch:true,key:true,sill:false,pane:DARK,deep:1.6})));W.mixed(m,g,15.2,13,25,INK,[...[-4.8,4.8].map(a=>({a,w:.95,foot:16,head:20.6,hoods:'bow'})),{a:0,w:1.25,foot:15.6,head:21.6,arch:true,key:true}])
  for(const a of [-7.1,-2.5,2.5,7.1]){W.box(m.posts||m,g,a-.85,a+.85,0,1.6,.8,2.2,PALE);W.post(m,g,a,.8,.6,2.2,12.2,PALE,14);W.box(m.posts||m,g,a-.8,a+.8,0,1.5,12,13,PALE);W.post(m,g,a,.65,.5,15,23.4,PALE,14);W.box(m.posts||m,g,a-.7,a+.7,0,1.35,23.3,24.5,PALE)}
  W.box(m,g,-7.9,7.9,-1,1.5,12.9,14.3,PALE);W.box(m,g,-7.9,7.9,-1,1.4,24.4,26.2,PALE);cap([[-7.9,30],[-7.9,35.4],[7.9,35.4],[7.9,30]],24.6,.9);W.gabled(m,g,15.4,26.4,3.8,1.2,8,PALE,{roof:TILE,relief:true});for(const [a,y] of [[-7,26.6],[7,26.6],[0,30.8]])W.figure(m,g,a,.4,y,2.8,PALE)
  // Two bell towers on the blocks at both ends of the front.
  both(s=>{
    const T=W.move(f,s*11.6,26),B=W.block(-4.3,4.3,-4,4);W.walls(m,T,B,0,INK,[{y0:0,y1:13,w:1,foot:2,head:6,hoods:'bow'},{y0:13,y1:25,w:1,foot:16,head:20.8,arch:true}],{bay:12,order:[[1,12.8],[14.4,24.8]],w:.7,trim:PALE});W.mould(m,T,B,12.6,W.scaled(W.CORNICE,.7),PALE);W.mould(m,T,B,24.4,W.scaled(W.CORNICE,.9),PALE);W.cover(m,T,W.block(-4.9,4.9,-4.6,4.6),26.2,PALE)
    const q=W.move(T,0,4);W.figure(m,q,0,.4,7.2,3,PALE);W.walls(m,T,sq(3.7),26,INK,[{y0:0,y1:5}],{order:[[0,5]],w:.5,trim:PALE});W.mould(m,T,sq(3.7),30.6,W.scaled(W.STRING,1),PALE);for(const e of W.four(T))W.clock(m,W.move(e,0,3.75),0,28.6,1.1)
    W.cover(m,T,sq(3.9),31.4,PALE);W.walls(m,T,sq(3.1),31.4,INK,[{y0:0,y1:9.4,w:.95,foot:1.2,head:7,arch:true,key:true,pane:null,deep:.8}],{bay:9,order:[[0,9.4]],w:.5,trim:PALE});W.spun(m,T.x,T.z,0,[[.02,37.2],[.5,37],[.7,35.6],[1,34.8],[.02,34.8]],[.34,.38,.32],12);W.box(m,T,-3.4,3.4,-.12,.12,37.2,37.5,DARK)
    W.mould(m,T,sq(3.1),40.4,W.scaled(W.CORNICE,.75),PALE);W.cover(m,T,sq(3.7),42,PALE);for(const i of [-1,1])for(const j of [-1,1])W.urnOn(m,W.move(T,i*3.1,j*3.1),0,0,42,2.8,PALE)
    W.spun(m,T.x,T.z,0,[[2.5,42],[2.4,43],[1.9,44.2],[1.7,45.2]],PALE,16);W.compass(T,8,e=>{const u=W.look(e,1.6);W.storey(m,u,1.34,45.2,48.6,PALE,{w:.36,foot:45.5,head:47.9,arch:true,sill:false,frame:0,pane:null,deep:.25})});W.spun(m,T.x,T.z,0,[[1.7,48.5],[2.1,48.8],[2.1,49.1],[1.6,49.6],[1.5,50.4],[.9,51.6],[.5,52.2],[.4,53],[.02,53.4]],PALE,16);W.cross(m,T,53,3.2)
  })
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,estrela,{frame:back,wall:PLAIN,glazed:true,parts:[
    [at(7.7,20,20,40,-9,70),['Bell tower','Glockenturm'],['The two towers of white stone stand close to the front and carry open belfries with vases at their corners.','Die beiden Türme aus weißem Stein stehen dicht an der Front und tragen offene Glockenstuben mit Vasen an den Ecken.']],
    [at(0,8.5,21,45,-9,40),['Front','Fassade'],['Three arches lead into an entrance hall. Four allegorical figures from the workshop of Joaquim Machado de Castro look down from the front.','Drei Bögen führen in die Vorhalle. Vier allegorische Figuren aus der Werkstatt von Joaquim Machado de Castro blicken von der Front herab.']],
    [at(0,11,-23,-1,30,80),['Dome','Kuppel'],['The dome stands over the crossing. Visitors climb its stairs to the terrace with a view over the city.','Die Kuppel steht über der Vierung. Über eine Treppe gelangt man auf die Terrasse mit Blick über die Stadt.']],
    [at(0,40,-60,40,-9,45),['Nave and arms','Langhaus und Querarme'],['Queen Maria I lies in the south arm. A nativity scene of about 500 figures in cork and clay stands in a room behind.','Königin Maria I. ruht im Querhaus. In einem Raum dahinter steht eine Krippe mit etwa 500 Figuren aus Kork und Ton.']]]})
}
export const castle=inTown({
  id:'estrela',name:['Estrela Basilica, Lisbon','Basílica da Estrela in Lissabon'],place:['Lisbon, Portugal','Lissabon, Portugal'],spot:[-9.16054,38.71317],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[18.6,-74.6,16,16]],sun:[300,38],reach:123,
  stages:[[2026,['Today','Heute'],['The basilica opposite the Estrela garden.','Die Basilika gegenüber dem Estrela-Garten.']]],
  home:[[0,24,0],42,16,159],mini:{view:[[0,25,0],42,12,128]},
  sights:[
    [['Front','Front'],[0,22,0],18,12,114],
    [['Towers and roof','Türme und Dach'],[0,46,0],49,6,72],
    [['The other end','Die andere Seite'],[0,19,0],179,20,119],
    [['In the city','In der Stadt'],[0,14,0],314,32,238]],
  story:[
    ['The princess Maria made her vow before she was queen. Her son José was born, and in 1779 the work began under Mateus Vicente de Oliveira.','Die Prinzessin Maria tat ihr Gelübde, ehe sie Königin war. Ihr Sohn José wurde geboren, und 1779 begann der Bau unter Mateus Vicente de Oliveira.'],
    ['He died before it was done. Reinaldo Manuel dos Santos changed the plan; the towers and dome recall the palace of Mafra.','Er starb vor der Vollendung. Reinaldo Manuel dos Santos änderte den Plan; Türme und Kuppel erinnern an den Palast von Mafra.'],
    ['Four figures on the front come from the workshop of Joaquim Machado de Castro. Inside, marble of many colours forms patterns on floor and walls, and Pompeo Batoni of Rome painted nearly all altarpieces.','Vier Figuren der Front stammen aus der Werkstatt von Joaquim Machado de Castro. Innen bildet Marmor in vielen Farben Muster auf Boden und Wänden, und Pompeo Batoni aus Rom malte fast alle Altarbilder.']],
  themes:[['5',['Baroque','Barock']]],
  sources:[['Infopédia: Basílica da Estrela','https://www.infopedia.pt/artigos/$basilica-da-estrela'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
