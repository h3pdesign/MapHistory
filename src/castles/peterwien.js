import town from './towns/peterwien.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Peter's in Vienna, drawn after photographs; outline and main heights from OpenStreetMap. b runs to the portal, a across the church.
const {f,back}=axis(141.3),INK=[.88,.87,.83],PALE=[.80,.74,.62],GREEN=[.47,.70,.60],GREY=[.52,.48,.43],LEAD=[.27,.26,.26],DARK=[.16,.15,.14]
const KEEP=[[-23.9,9.4],[-23.2,12.6],[-24.5,15.9],[-19.9,21.5],[-12.8,21.9],[-10.2,25.8],[-3.8,23.5],[-1.9,17.1],[1.0,18.6],[4.1,17.6],[12.3,10.5],[14.5,6.6],[13.1,4.0],[18.4,5.1],[21.9,2.3],[21.8,-0.0],[24.8,-3.4],[24.4,-6.4],[21.8,-9.0],[24.4,-12.0],[24.0,-16.7],[19.2,-22.2],[14.7,-23.0],[11.6,-21.1],[6.5,-24.7],[1.7,-22.8],[-16.9,-7.1],[-19.2,0.2],[-24.3,0.2],[-27.5,6.3]],PLACE=[[-37.4,4.6],[-32.5,22.1],[-24.2,30.6],[-11.4,35.7],[0.7,32.4],[30.3,7.7],[34.7,-2.2],[33.0,-21.2],[22.1,-31.8],[6.7,-34.7],[-3.1,-31.6],[-32.4,-5.7]]
const turned=(a,b,t)=>{const T=W.move(f,a,b);return {...T,ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)}},both=draw=>{draw(-1);draw(1)}
function peter(m){
  const floors=(F,pts,top,rows,o={})=>{W.walls(m,F,pts,0,INK,rows,{bay:4.6,least:3.4,order:[[1.2,11.4],[13.2,top-1]],w:.5,trim:PALE,...o});W.mould(m,F,pts,1,W.scaled(W.STRING,.5),PALE);W.mould(m,F,pts,11.3,W.scaled(W.CORNICE,.8),PALE);W.mould(m,F,pts,top-1,W.scaled(W.CORNICE,.85),PALE)}
  // The oval body under the dome and the long choir.
  const oval=W.ovalLine(13,15.5,24,-.5,2);floors(f,oval,24,[{y0:0,y1:12.4},{y0:12.4,y1:24}],{least:9});W.cover(m,f,W.ovalLine(13.8,16.3,24,-.5,2),24.9,GREEN)
  const choir=W.block(-12.5,11.5,-20,-9);floors(f,choir,19,[{y0:0,y1:12.4,w:.8,foot:4,head:8.6,arch:true},{y0:12.4,y1:19,w:.8,foot:14,head:17}]);W.slope(m,[W.put(f,-13,-20.5,19.8),W.put(f,12,-20.5,19.8),W.put(f,8,-14,23.5),W.put(f,-9,-14,23.5)],GREEN,0);W.cover(m,f,W.block(-13,12,-20.5,-9),19.9,GREEN)
  const apse=[[5.6,-19],[5,-24.6],[2,-27],[-3.6,-27],[-6.6,-24.6],[-7,-19]];floors(f,apse,24,[{y0:0,y1:12.4},{y0:12.4,y1:24,w:.95,foot:14.2,head:21,arch:true}]);const e=apse.map(([a,b])=>[a*1.06,b-.5,24.9]);for(let i=0;i<5;i++)W.slope(m,[W.put(f,...e[i]),W.put(f,...e[i+1]),W.put(f,-.7,-17,29)],GREEN,0);W.slope(m,[W.put(f,...e[0]),W.put(f,-.7,-17,29),W.put(f,6.5,-8,25)],GREEN,0);W.slope(m,[W.put(f,...e[5]),W.put(f,-.7,-17,29),W.put(f,-8,-8,25)],GREEN,0)
  // Drum, dome with twelve ribs and small windows, and the white lantern.
  const C=W.move(f,-.5,2),R=[11.6,14.2],drum=W.ovalLine(...R,24,-.5,2);W.around(f,drum,(g,l,i)=>{W.storey(m,g,l,24.6,30,INK,i%3===0?{w:1.15,foot:26,head:28.9,arch:true,key:true,frame:.25}:{});if(i%3===1)W.pilaster(m,g,l/2,.42,25,29.6,PALE,.25)});W.mould(m,f,drum,29.4,W.scaled(W.CORNICE,.55),PALE)
  const dome=[[12.2,14.8,0],[12.3,14.9,1],[12,14.5,3.4],[11.2,13.4,6.4],[9.8,11.6,9.4],[7.6,9,12.2],[5,5.8,14.4],[2.7,2.9,15.7]];W.ovalRows(m,C,dome,30.6,GREEN,48);W.ovalRibs(m,C,dome,30.6,GREEN,12,.3,.14);W.ovalRibs(m,C,dome,30.6,GREEN,48,.05,.06)
  for(let i=0;i<12;i++){const t=i/12*Math.PI*2,G={...C,ux:C.ux*Math.cos(t)-C.uz*Math.sin(t),uz:C.uz*Math.cos(t)+C.ux*Math.sin(t)};for(const [y,q,w,h] of i%3?[[33,13.1,.6,1]]:[[38.6,11,1.1,2.3]]){const k=i%6===0?.845:i%3===0?1:(1/Math.hypot(Math.cos(t)/12,Math.sin(t)/14.5)/14.5);W.lucarne(m,W.look(G,q*k),y,w,h,GREEN,GREEN,-1.6)}}
  W.spun(m,C.x,C.z,46,[[3,0],[3.3,.3],[3.3,.6]],GREEN,16);W.compass(C,20,u=>W.box(m.posts||m,W.look(u,3.15),-.03,.03,-.05,.05,46.5,47.5,DARK));W.spun(m,C.x,C.z,47.45,[[3.15,0],[3.2,.08],[3.05,.1]],DARK,20);W.lantern(m,C,46.6,1.9,9.6,INK,GREEN,{scrolls:false});W.cross(m,C,55.6,2.9)
  // Two towers set at an angle, so that the front swings inwards.
  both(s=>{
    const T=turned(s*11.3-.1,19.4,s*-.3),r=3.5,pts=W.block(-r,r,-r,r),{x,z}=T
    floors(T,pts,24,[{y0:0,y1:12.4,w:.72,foot:4.8,head:8.6,arch:true,deep:.8,pane:[.66,.60,.48]},{y0:12.4,y1:24,w:.72,foot:15.6,head:19.6,arch:true,deep:.8,pane:[.66,.60,.48]},{y0:24,y1:34,w:.9,foot:27.4,head:31.6,arch:true,pane:DARK,key:true}],{bay:9,order:[[1.2,11.4],[13.2,23],[25.4,33.2]],w:.55})
    for(const u of W.four(T)){const q=W.look(u,r);for(const [y,h] of [[4.9,3],[15.7,3]]){W.figure(m,q,0,-.35,y,h,INK);W.box(m,q,-1.1,1.1,0,.45,y-.5,y,PALE);W.gabled(m,q,2.5,y+h+1.5,.7,.5,0,PALE,{relief:false,roof:PALE,over:.15})}W.gabled(m,q,2*r,34.2,1.3,.5,1.5,PALE,{relief:false,roof:GREEN,over:.35});W.box(m,q,-1.1,1.1,0,.3,26.6,27.2,PALE)}
    W.mould(m,T,pts,33.1,W.scaled(W.CORNICE,.6),PALE);W.spun(m,x,z,34.4,[[4.9,0],[4.4,1],[3.2,1.9],[2.7,2.4],[2.9,2.8],[2.5,3.2]],GREEN,4);W.compass(T,4,u=>W.box(m,u,-1.9,1.9,.5,1.9,37,39,GREEN));W.spun(m,x,z,39,[[2.8,0],[2.6,.3],[1.6,1],[.9,1.5],[.6,2.1]],GREEN,8);W.spun(m,x,z,41,[[.1,0],[.55,.4],[.1,.9]],'gilt',10);W.cross(m,T,41.6,2.6)
  })
  // The middle of the front swings between the towers: a great window with the clock above it and a balustrade.
  const line=[[-8,21.4],[-5,22.5],[-2.6,23.2],[2.4,23.2],[4.8,22.5],[7.8,21.4]];W.around(f,line,(g,l,i)=>{W.root(m,g,l,0,INK);W.storey(m,g,l,0,12.4,INK);W.storey(m,g,l,12.4,24,INK,i===2?{w:1.45,foot:13.8,head:19.2,arch:true,frame:.3,deep:.7}:{});for(const e of [-1,1]){W.pilaster(m,g,e*(l/2-.55),.45,1.2,11.4,PALE,.3);W.pilaster(m,g,e*(l/2-.55),.45,13.2,23,PALE,.3)}if(i===2){W.clock(m,W.move(g,0,.15),0,21.5,1.1,[.25,.25,.27]);W.oculus(m,g,0,21.5,1.15,1.15,PALE,[.25,.25,.27],.28)}W.railing(m,W.move(g,0,-.3),l,25.1,PALE,{gap:l});})
  for(const [y,k] of [[1,.5]])W.mould(m,f,line,y,W.scaled(W.STRING,k),PALE);W.mould(m,f,line,11.3,W.scaled(W.CORNICE,.8),PALE);W.mould(m,f,line,23,W.scaled(W.CORNICE,.85),PALE);W.cover(m,f,[...line,[7.8,10],[-8,10],line[0]],25,GREEN)
  // The portal of Andrea Altomonte, with figures of lead on its broken gable.
  const g=W.move(f,-.1,23.2);W.storey(m,W.move(g,0,2.6),6,0,7.2,GREY,{w:1.35,foot:.1,head:5.8,arch:true,sill:false,deep:1.6,pane:DARK,frame:.25});both(s=>{m.quad(...(s>0?[[3,2.6],[3,-.2]]:[[-3,-.2],[-3,2.6]]).flatMap((p,i,q)=>i?[]:[W.put(g,...q[0],-1),W.put(g,...q[1],-1),W.put(g,...q[1],7.2),W.put(g,...q[0],7.2)]),GREY);for(const [a,b] of [[2.1,3.2],[2.95,2.6],[3.5,1.4]])W.column(m.posts||m,...W.at2(g,s*a,b),.3,.9,7,GREY,12),W.box(m,g,s*a-.42,s*a+.42,b-.42,b+.42,-1,.9,GREY);W.scroll(m,W.move(g,0,2.9),s*.9,s,2.7,8.4,2,GREY,1);W.figure(m,g,s*2.9,2.3,8.5,2,LEAD);W.figure(m,g,s*1.5,2.9,9.6,1.7,LEAD)})
  W.box(m,g,-3.9,3.9,-.2,3.3,7.1,7.7,GREY);W.box(m,g,-4.2,4.2,-.2,3.7,7.7,8.2,GREY);W.box(m,g,-1,1,1,2.6,8.2,10.6,GREY);W.oculus(m,W.move(g,0,2.6),0,9.5,.55,.7,[.75,.62,.3],LEAD,.2);W.figure(m,g,0,1.9,10.6,2.9,LEAD);for(let i=0;i<4;i++)W.box(m,g,-3.4-(3-i)*.35,3.4+(3-i)*.35,0,3.6+(3-i)*.35,i?i*.15:-1,(i+1)*.15,[.64,.62,.58])
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  const TOWER=[['Towers','Türme'],['They are turned a little to the side, so the front opens like a stage towards the Graben.','Sie sind leicht zur Seite gedreht, so öffnet sich die Front wie eine Bühne zum Graben hin.']]
  carve(k,peter,{frame:back,wall:PLAIN,parts:[
    [at(-5,5,23.3,32,-9,14.5),['Portal','Portal'],['Andrea Altomonte added it in 1753. Figures of lead stand on the gable: Faith, Hope and Charity.','Andrea Altomonte fügte es 1753 hinzu. Auf dem Giebel stehen Figuren aus Blei: Glaube, Hoffnung und Liebe.']],
    [at(7.1,20,14.8,30,-9,60),...TOWER],[at(-20,-7.1,14.8,30,-9,60),...TOWER],
    [at(-20,20,-12,20,24.5,70),['Dome','Kuppel'],['It rises over an oval room. Because the square is narrow, the dome stands close behind the front.','Sie erhebt sich über einem ovalen Raum. Weil der Platz eng ist, steht sie dicht hinter der Front.']],
    [at(-20,20,20,30,-9,30),['Front','Front'],['The middle swings inwards between the towers. The great window lights the organ loft.','Die Mitte schwingt zwischen den Türmen zurück. Das große Fenster erhellt die Orgelempore.']],
    [at(-20,20,-40,20,-9,40),['Oval nave and choir','Ovales Schiff und Chor'],['Johann Lukas von Hildebrandt took over the building in 1703 and finished the long oval hall.','Johann Lukas von Hildebrandt übernahm 1703 den Bau und vollendete den ovalen Saal.']]]})
}
export const castle=inTown({
  id:'peterwien',name:['St Peter’s, Vienna','Peterskirche in Wien'],place:['Vienna, Austria','Wien, Österreich'],spot:[16.369994,48.209441],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-31.5,25.2,16,16]],reach:86,
  stages:[[2026,['Today','Heute'],['The church of 1702 to 1733 with the portal of 1753, behind the Graben.','Die Kirche von 1702 bis 1733 mit dem Portal von 1753, hinter dem Graben.']]],
  home:[[0,24,0],240,22,118],mini:{view:[[0,22,0],259,12,118]},
  sights:[
    [['Front','Front'],[0,19,0],235,12,107],
    [['Towers and roof','Türme und Dach'],[0,40,0],266,6,67],
    [['The other end','Die andere Seite'],[0,17,0],36,20,111],
    [['In the city','In der Stadt'],[0,13,0],171,32,222]],
  story:[
    ['A church of Saint Peter is named here in 1137, but legend makes it far older and gives it to Charlemagne. It burned in 1276, 1327 and 1661 and was pulled down in 1701.','Eine Peterskirche wird hier 1137 genannt, doch die Legende macht sie viel älter und schreibt sie Karl dem Großen zu. Sie brannte 1276, 1327 und 1661 und wurde 1701 abgetragen.'],
    ['Emperor Leopold I laid the first stone of the new church in 1702. Gabriele Montani drew the plan, and Johann Lukas von Hildebrandt probably changed it and finished the walls by about 1708.','Kaiser Leopold I. legte 1702 den Grundstein der neuen Kirche. Gabriele Montani zeichnete den Plan, den wohl Johann Lukas von Hildebrandt änderte; um 1708 stand der Rohbau.'],
    ['Johann Michael Rottmayr painted the dome in 1713 and 1714. Cardinal Kollonitsch consecrated the church on 17 May 1733. Andrea Altomonte designed the portal, built from 1751 to 1753.','Johann Michael Rottmayr malte 1713 und 1714 die Kuppel aus. Kardinal Kollonitsch weihte die Kirche am 17. Mai 1733. Das Portal entstand 1751 bis 1753 nach Entwurf von Andrea Altomonte.']],
  themes:[['î',['Habsburg Empire','Habsburgerreich']],['6',['Baroque','Barock']]],
  sources:[['Wien Geschichte Wiki: Peterskirche','https://www.geschichtewiki.wien.gv.at/Peterskirche'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
