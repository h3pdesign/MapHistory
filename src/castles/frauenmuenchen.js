import town from './towns/frauenmuenchen.js'
import {carve} from './fromCity.js'
import {BRICK} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// Our Lady's Church in Munich, drawn after photographs. Outline and heights follow OpenStreetMap. b runs to the west front, a across the church.
const {f,back}=axis(178.8),INK=[.60,.47,.40],PALE=[.76,.70,.60],TILE=[.60,.29,.21],GREEN=[.36,.52,.45],DARK=[.15,.13,.12]
const KEEP=[[10.5,-18.9],[-56.9,-17.2],[-56.6,25.1],[34.8,24.2],[49.7,19.7],[56.0,9.8],[55.8,-4.4],[52.7,-8.7],[57.2,-13.6],[51.5,-20.4],[35.5,-25.6],[12.3,-25.1],[10.4,-23.6]],PLACE=[[1.8,-28.8],[-63.6,-24.7],[-67.8,-15.4],[-64.1,31.8],[-54.7,36.0],[35.0,34.2],[56.6,27.0],[65.5,12.8],[67.2,-13.2],[58.8,-27.2],[35.0,-35.6],[9.7,-34.8]]
/** A band of small crossed arches in pale plaster, as on every floor of the towers. */
const frieze=(m,g,a0,a1,y,h=1.3)=>{const p=m.posts||m,n=Math.max(2,Math.round((a1-a0)/.95)),s=(a1-a0)/n;W.box(p,g,a0,a1,0,.1,y,y+h,PALE);for(let i=0;i<n;i++){const u=a0+i*s;W.box(p,g,u+s*.24,u+s*.76,.05,.13,y+.08,y+h*.62,INK);W.box(p,g,u+s*.4,u+s*.6,.05,.13,y+h*.62,y+h*.84,INK)}W.box(p,g,a0-.1,a1+.1,0,.26,y+h,y+h+.22,PALE)}
function frauen(m){
  const C=3,A=20
  // The long hall: between tall windows the supports stay inside, outside only flat strips show.
  for(const s of [-1,1]){const side=s<0?[[C-A,-34],[C-A,41]]:[[C+A,41],[C+A,-34]];W.around(f,side,(g,l)=>{W.root(m,g,l,0,INK);const n=10;W.storey(m,g,l,0,6.6,INK,{n,w:.5,foot:2.2,head:5,arch:true,frame:.2});W.lancets(m,g,-l/2,l/2,6.6,27.8,n,INK);W.storey(m,g,l,27.8,30.4,INK);for(let i=0;i<=n;i++){const a=-l/2+l*i/n;W.box(m,g,Math.max(a-.62,-l/2),Math.min(a+.62,l/2),0,.42,0,28,INK)}for(let i=0;i<n;i++)frieze(m,g,-l/2+l*i/n+.65,-l/2+l*(i+1)/n-.65,28);W.mould(m,f,side,29.8,W.scaled(W.STRING,.9),PALE);W.mould(m,f,side,1.1,W.scaled(W.STRING,.5),PALE);W.mould(m,f,side,6.1,W.scaled(W.STRING,.45),PALE)})}
  const apse=[[C+A,-34],[C+A-1.6,-43],[C+A-8.5,-50.5],[C+4.2,-54],[C-4.2,-54],[C-A+8.5,-50.5],[C-A+1.6,-43],[C-A,-34]];W.around(f,apse,(g,l)=>{W.root(m,g,l,0,INK);W.storey(m,g,l,0,6.6,INK);W.lancets(m,g,-l/2+.6,l/2-.6,6.6,27.8,1,INK);W.storey(m,g,l,27.8,30.4,INK);for(const e of [-1,1]){W.box(m,g,e*(l/2-.4)-.45,e*(l/2-.4)+.45,0,.42,0,28,INK);m.quad(...[[-.3,6.6],[.3,6.6],[.3,27.8],[-.3,27.8]].map(([x,y])=>W.put(g,e*(l/2-.3)+x,0,y)),INK)}frieze(m,g,-l/2+.8,l/2-.8,28)});W.mould(m,f,apse,29.8,W.scaled(W.STRING,.9),PALE)
  W.ridged(m,f,A,-34,43,30.4,60,TILE,{a0:C,over:.03});m.tri(W.put(f,C-A,42.9,30.4),W.put(f,C+A,42.9,30.4),W.put(f,C,42.9,59.8),INK);for(let i=0;i<apse.length-1;i++)W.slope(m,[W.put(f,C+(apse[i][0]-C)*1.03,apse[i][1]-.4,30.1),W.put(f,C+(apse[i+1][0]-C)*1.03,apse[i+1][1]-.4,30.1),W.put(f,C,-34,60)],TILE)
  for(const s of [-1,1])for(let j=0;j<2;j++)for(let i=0;i<7;i++){const y=38+j*8,a=A*(1-(y-30.4)/29.6);const g=W.look({...f,ux:f.ux*s,uz:f.uz*s},a+C*s,s*(-26+i*9.5));W.box(m,g,-.7,.7,-1.6,.5,y-.3,y+1,TILE);W.box(m,g,-.42,.42,.4,.55,y,y+.75,DARK);W.gabled(m,g,1.7,y+1,.8,2,-1.6,TILE,{relief:false,roof:TILE,over:.15})}
  // The west wall between the towers with the main door.
  const g=W.move(f,C,47.6);W.root(m,g,16,0,INK);W.storey(m,g,16,0,15,INK,{w:2.5,foot:.05,head:11.2,arch:true,sill:false,deep:1.6,pane:null,frame:.7});W.box(m,g,-3,3,-2,-1.6,0,11.6,INK);W.box(m,g,-2.4,2.4,-1.7,-1.5,0,7,[.34,.24,.17]);W.figure(m,g,0,-1.1,7.1,2.5,PALE);W.box(m,g,-.16,.16,-1.5,-1.3,0,7,PALE);for(const s of [-1,1])for(let i=0;i<4;i++){const a=s*(2.7+i*.28);W.limb(m,W.put(g,a,-1.2+i*.34,0),W.put(g,a,-1.2+i*.34,7.6),.12,.12,PALE,5);W.figure(m,g,s*(2.5+i*.2),-.9+i*.3,5,1.3,PALE)}
  W.lancets(m,g,-4,4,15,33,1,INK);for(const s of [-1,1])m.quad(...[[4,15],[8,15],[8,33],[4,33]].map(([a,y])=>W.put(g,s>0?a:-12+a,0,y)),INK);W.storey(m,g,16,33,36,INK);frieze(m,g,-7.8,7.8,33.6,1.5);W.mould(m,g,[[-8,0],[8,0]],14,W.scaled(W.STRING,.6),PALE);W.gableWall(m,g,[[-8,36],[8,36],[0,49]],INK,.8,.2,PALE);for(const x of [-4,-2,0,2,4])W.box(m,g,x-.35,x+.35,0,.08,37,37+(8-Math.abs(x))*1.05,PALE);W.ridged(m,f,8,38,47,36,49,TILE,{a0:C})
  // Two towers: six square floors, an octagon and the round caps of 1525.
  for(const s of [-1,1]){
    const T=W.move(f,C+s*14,48),{x,z}=T,h=[0,12.5,23,33.5,44,54.5,64.5]
    for(let i=0;i<6;i++){const r=6.9-i*.12,[y0,y1]=[h[i],h[i+1]];for(const u of W.four(T)){const q=W.look(u,r);if(!i)W.root(m,q,2*r,0,INK);if(i===5){W.storey(m,q,2*r,y0,y1,INK);W.clock(m,W.move(q,0,.1),0,y0+4.6,2.5,[.9,.89,.84],[.14,.14,.15])}else W.storey(m,q,2*r,y0,y1,INK,{w:i?.55:.9,foot:y0+(i?3.4:2.6),head:y0+(i?6.6:8.4),arch:true,frame:.25});for(const e of [-1,1]){W.box(m,q,e*(r-1.15)-1.15,e*(r-1.15)+1.15,0,.5,y0,y1-1.7,INK);frieze(m,W.move(q,0,.5),e*(r-1.15)-1.1,e*(r-1.15)+1.1,y1-2.1,1.2)}frieze(m,q,-r+2.4,r-2.4,y1-2.1,1.2);W.mould(m,q,[[-r-.4,.4],[r+.4,.4]],y1-.7,W.scaled(W.STRING,.75),PALE)}}
    W.spun(m,x,z,64,[[5.3,0],[5.3,15]],DARK,8);W.cover(m,T,W.block(-6.9,6.9,-6.9,6.9),64.6,[.45,.47,.46])
    W.compass(T,8,u=>{const q=W.look(u,6.1),l=2*6.1*Math.tan(Math.PI/8);W.lancets(m,q,-l/2,l/2,64.5,78.6,1,INK,true);W.storey(m,q,l,78.6,86,PALE,{n:2,w:.5,foot:81.6,head:84.2,arch:true,frame:.16});frieze(m,q,-l/2+.1,l/2-.1,79,1.3);W.mould(m,q,[[-l/2-.1,0],[l/2+.1,0]],85.2,W.scaled(W.CORNICE,.45),PALE)});W.compass(T,8,u=>W.box(m,W.look(u,6.55),-.55,.55,-.9,.25,64.5,78.4,INK),Math.PI/8)
    const cap=[[6.5,86],[6.9,87.2],[7,88.6],[6.75,90.3],[6,92],[4.7,93.4],[3,94.3],[1.1,94.9],[.5,95.3],[.35,96.6]].map(([r,y])=>[r,y-86]);W.vault(m,x,z,86,cap,GREEN,32);W.compass(T,32,u=>W.rib(m,u,86,cap.slice(0,8),.06,GREEN,.1));W.spun(m,x,z,96.4,[[.1,0],[.8,.35],[1.05,1.05],[.8,1.75],[.1,2.2]],'gilt',14)
  }
  // Chapels and the low vestry at the choir, and the bride's door in the south.
  for(const [s,b] of [[1,24],[-1,24],[1,-22],[-1,-22]]){const q=W.look({...f,ux:f.ux*s,uz:f.uz*s},A+C*s+.1,s*b);W.box(m,q,-2.3,2.3,0,.7,0,6.8,PALE);W.box(m,q,-1.5,1.5,.5,.75,0,4.6,DARK);W.gableWall(m,W.move(q,0,.72),[[-2.5,6.6],[2.5,6.6],[0,10.6]],PALE,.7,.12);W.figure(m,q,0,.9,6.8,1.9,INK)}
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  const CAP=[['Domes','Hauben'],['The towers ended flat for more than thirty years. In 1525 they received the round caps that became the emblem of Munich.','Mehr als dreißig Jahre endeten die Türme flach. 1525 erhielten sie die runden Hauben, die zum Wahrzeichen Münchens wurden.']],TOWER=[['Towers','Türme'],['Strips of brick and pale friezes run up floor by floor. No new high building in the inner city may hide them.','Lisenen aus Backstein und helle Friese steigen Geschoss um Geschoss empor. Kein neues Hochhaus in der Innenstadt darf sie verdecken.']]
  carve(k,frauen,{frame:back,wall:BRICK,parts:[
    [at(-20,26,40.9,56,85.5,110),...CAP],[at(-20,-3.9,40.9,56,-9,86),...TOWER],[at(9.9,26,40.9,56,-9,86),...TOWER],
    [at(-4,10,43,56,-9,52),['Main door','Hauptportal'],['Mary stands on the middle post, with saints at both sides.','Am Mittelpfeiler steht Maria, zu beiden Seiten Heilige.']],
    [at(-40,40,-60,48,30,62),['Roof','Dach'],['The brick roof is as high as the walls under it. Its first timber frame was floated down the Isar.','Das Ziegeldach ist so hoch wie die Mauern darunter. Das Holz für den ersten Dachstuhl kam auf der Isar.']],
    [at(-40,40,-60,48,-9,31),['Hall','Halle'],['Nave and aisles have one height. The supports stand inside between the chapels, so the outer wall is smooth.','Mittelschiff und Seitenschiffe sind gleich hoch. Die Strebepfeiler stehen innen zwischen den Kapellen, daher ist die Außenwand glatt.']]]})
}
export const castle=inTown({
  id:'frauenmuenchen',name:['Frauenkirche, Munich','Frauenkirche München'],place:['Munich, Germany','München, Deutschland'],spot:[11.573602,48.138602],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-63.9,1.3,16,16]],reach:110,
  stages:[[2026,['Today','Heute'],['The cathedral in the old town, with its towers just under 99 metres high.','Der Dom in der Altstadt mit seinen knapp 99 Meter hohen Türmen.']]],
  home:[[0,35,0],297,16,203],mini:{view:[[0,37,0],297,12,168]},
  sights:[
    [['Front','Front'],[-30,42,1],273,8,175],
    [['Towers and roof','Türme und Dach'],[-46,76,1],300,6,75],
    [['The other end','Die andere Seite'],[0,28,0],74,20,152],
    [['In the city','In der Stadt'],[0,21,0],209,32,304]],
  story:[
    ['Jörg von Halspach laid the first stone in 1468, in place of an older church of Our Lady. Stone was far away and dear, so he built with brick.','Jörg von Halspach legte 1468 den Grundstein anstelle einer älteren Marienkirche. Naturstein war fern und teuer, also baute er mit Backstein.'],
    ['The walls and vaults stood after about twenty years. Money then ran out for spires, and around 1525 the towers received round copper caps instead.','Nach etwa zwanzig Jahren standen Mauern und Gewölbe. Für spitze Helme fehlte das Geld, und um 1525 erhielten die Türme stattdessen runde Hauben aus Kupfer.'],
    ['Since 1821 it has been the cathedral of the archbishop of Munich and Freising. The bombs of the Second World War left ruins, but the towers stood.','Seit 1821 ist sie Kathedrale des Erzbischofs von München und Freising. Die Bomben des Zweiten Weltkriegs hinterließen eine Ruine, doch die Türme standen.']],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']],['g',['History of Germany','Geschichte Deutschlands']]],
  sources:[['Münchner Dom: Baugeschichte','https://www.muenchner-dom.de/die-kathedrale/geschichte/baugeschichte/'],['Historisches Lexikon Bayerns: Frauenkirche','https://www.historisches-lexikon-bayerns.de/Lexikon/Frauenkirche,_M%C3%BCnchen'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
