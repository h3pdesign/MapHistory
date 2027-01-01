import town from './towns/hedwig.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Hedwig's in Berlin as it stands today, drawn after photographs; outline and heights from OpenStreetMap. b runs to the portico, a across the church.
const {f,back}=axis(236.6),INK=[.68,.63,.54],PALE=[.77,.71,.60],GREEN=[.45,.72,.61],DARK=[.17,.16,.15]
const KEEP=[[-9.1,-10.7],[-4.2,-2.7],[-5.0,4.4],[-3.4,11.0],[2.4,19.0],[10.9,23.6],[21.4,23.8],[22.7,31.4],[28.1,35.9],[34.0,36.3],[39.8,32.9],[42.1,28.4],[41.7,22.3],[38.3,17.6],[34.0,15.6],[37.9,6.7],[37.8,-1.9],[31.5,-13.1],[20.2,-18.7],[15.4,-25.9],[12.8,-27.4],[-8.8,-13.5]],PLACE=[[-19.0,-15.5],[-8.4,22.1],[12.9,34.1],[20.8,43.4],[36.3,46.0],[49.2,36.8],[52.3,24.0],[46.9,11.9],[45.9,-9.3],[19.7,-35.4],[8.4,-36.5],[-14.1,-21.9]]
const both=draw=>{draw(-1);draw(1)}
function hedwig(m){
  // The round church in courses of stone, with one tall window in every other bay, under a dome like a helmet.
  const C=W.move(f,-13,-11.5),R=19.3,{x,z}=C,n=20,l=2*R*Math.tan(Math.PI/n)
  W.compass(C,n,(u,i)=>{const g=W.look(u,R);W.root(m,g,l,0,INK);W.storey(m,g,l,0,16.4,INK,i%2?{w:1.35,foot:4.4,head:13.4,arch:true,frame:.34,deep:.6}:{});for(let k=1;k<11;k++)W.box(m,g,-l/2,l/2,0,.05,k*1.45+.18,k*1.45+1.38,INK)})
  W.spun(m,x,z,0,[[19.9,-.5],[19.9,1.1],[19.5,1.3]],PALE,60);W.spun(m,x,z,0,[[19.5,16.2],[19.9,16.4],[19.9,17.2],[20.5,17.6],[20.5,18],[19.6,18.1],[19.6,19.6],[20,19.8],[20,20.1],[19.2,20.2]],PALE,60)
  const dome=[[19.1,0],[18.3,2.4],[16.6,5.4],[14.1,8.4],[11,11.1],[7.6,13.3],[4.3,14.7],[3.3,15]];W.vault(m,x,z,20.1,dome,GREEN,60);W.compass(C,84,u=>W.rib(m,u,20.1,dome,.05,GREEN,.1));W.spun(m,x,z,35,[[3.2,-.1],[3.5,.2],[3.5,.7],[3.2,.8]],GREEN,30);W.cover(m,C,W.ovalLine(3.2,3.2,20),35.7,[.5,.58,.58]);W.box(m,C,-.11,.11,-.11,.11,35.6,39,'gilt');W.box(m,C,-.95,.95,-.1,.1,37.4,37.65,'gilt')
  // The small round chapel behind.
  const S=W.move(f,-12.5,-39),k=14,q=2*7.9*Math.tan(Math.PI/k);W.compass(S,k,(u,i)=>{const g=W.look(u,7.9);W.root(m,g,q,0,INK);W.storey(m,g,q,0,15,INK,i%2?{w:.9,foot:4.4,head:11.4,arch:true,frame:.28}:{})});W.spun(m,S.x,S.z,0,[[8.4,-.5],[8.4,1.1],[8,1.3]],PALE,36);W.spun(m,S.x,S.z,0,[[8,14.4],[8.3,14.6],[8.7,15.3],[8.7,15.7],[8,15.8]],PALE,36);const low=[[8.2,0],[7.6,2.4],[6.2,4.6],[4,6.2],[1.6,7]];W.vault(m,S.x,S.z,15.7,low,GREEN,36);W.compass(S,36,u=>W.rib(m,u,15.7,low,.05,GREEN,.08));W.lantern(m,S,22.6,1,3.6,PALE,GREEN,{scrolls:false,n:6})
  // The portico: six half columns before a wall with doors, niches and reliefs, below a gable full of figures.
  const g=W.move(f,-12.5,13),w=24.6;for(const s of [-1,1]){const p=W.look({...f,ux:f.ux*s,uz:f.uz*s},-12.5*s+w/2,s*8);W.root(m,p,10,0,INK);W.storey(m,p,10,0,16.8,INK);W.pilaster(m,p,-s*4,.75,1.7,14.6,PALE,.3)}W.root(m,g,w,0,INK)
  const bay=w/5.35,at=i=>(i-2)*bay;W.mixed(m,g,w,1.6,9.3,INK,[0,1,2,3,4].map(i=>i%2?{a:at(i),w:1.15,foot:2.2,head:7.8,arch:true,deep:.9,pane:INK}:{a:at(i),w:1.25,foot:1.65,head:8,arch:true,sill:false,deep:.7,frame:.3}));W.storey(m,g,w,0,1.6,INK);W.storey(m,g,w,9.3,16.8,INK)
  for(let i=0;i<5;i++){const a=at(i);W.box(m,g,a-1.45,a+1.45,0,.14,9.8,13.6,PALE);W.box(m,g,a-1.25,a+1.25,.05,.17,10,13.4,INK);for(const [e,h] of [[-.7,1.7],[.1,2.3],[.8,1.5]])W.figure(m,g,a+e,.2,10.1,h,PALE)}
  for(let i=0;i<6;i++)W.post(m,g,(i-2.5)*bay,.55,.78,1.6,14.7,[.74,.64,.52],20),W.box(m,g,(i-2.5)*bay-1.05,(i-2.5)*bay+1.05,0,1.6,0,1.6,PALE)
  const beam=[[-w/2,-9],[-w/2,1.3],[w/2,1.3],[w/2,-9]];W.around(g,beam,(p,d)=>W.storey(m,p,d,14.7,16.8,PALE));W.mould(m,g,beam,16.2,W.scaled(W.CORNICE,.75),PALE);W.box(m,g,-9.6,9.6,1.3,1.36,15.3,15.9,[.6,.52,.36]);W.cover(m,g,[...beam,beam[0]],17.6,PALE);W.gabled(m,g,w,17.8,5.6,1.4,12,PALE,{roof:GREEN})
  for(let i=0;i<11;i++){const a=(i-5)*1.62,h=Math.max(1,(1-Math.abs(a)/11)*4);W.figure(m,g,a,1.15,18.3,h,PALE)}for(let i=0;i<6;i++)W.box(m,f,-26.2-(5-i)*.4,1.2+(5-i)*.4,4,15+(5-i)*.42,i?i*.27:-1,(i+1)*.27,PALE)
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,hedwig,{frame:back,parts:[
    [at(-27,2,12.2,30,-9,26),['Portico','Portikus'],['Half columns stand before a closed wall. The large relief in the gable, the Adoration of the Magi, was finished only in 1897.','Halbsäulen stehen vor einer geschlossenen Wand. Das große Relief im Giebel, die Anbetung der Könige, wurde erst 1897 vollendet.']],
    [at(-40,12,-31.2,12,19.7,50),['Dome','Kuppel'],['It follows the Pantheon in Rome. The dome of wood burned in 1943; the present one is a shell of concrete segments under copper.','Sie folgt dem Pantheon in Rom. Die hölzerne Kuppel verbrannte 1943; die heutige ist eine Schale aus Betonsegmenten unter Kupfer.']],
    [at(-24,0,-50,-31,-9,40),['Sacristy','Sakristei'],['A second, smaller round building behind the altar.','Ein zweiter, kleinerer Rundbau hinter dem Altar.']],
    [at(-40,12,-32,12,-9,20),['Round church','Rundkirche'],['The hall is a pure circle. Since 2024 the altar stands in its middle.','Der Saal ist ein reiner Kreis. Seit 2024 steht der Altar in seiner Mitte.']]]})
}
export const castle=inTown({
  id:'hedwig',name:['St Hedwig’s Cathedral, Berlin','St.-Hedwigs-Kathedrale Berlin'],place:['Berlin, Germany','Berlin, Deutschland'],spot:[13.3946,52.5158],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-24.4,-37.0,16,16]],reach:90,sun:[275,38],
  stages:[[2026,['Today','Heute'],['The round church with its copper dome beside the opera, reopened in November 2024.','Die Rundkirche mit ihrer Kupferkuppel neben der Oper, seit November 2024 wieder offen.']]],
  home:[[0,13,0],355,16,118],mini:{view:[[0,14,0],355,12,90]},
  sights:[
    [['Front','Front'],[0,12,0],331,12,85],
    [['Towers and roof','Türme und Dach'],[0,20,0],350,8,80],
    [['The other end','Die andere Seite'],[0,10,0],132,20,88],
    [['In the city','In der Stadt'],[0,8,0],267,32,177]],
  story:[
    ['Frederick II had conquered Silesia and its Catholics. In 1747 he gave their church a site on his new square. It is dedicated to Hedwig, the saint of Silesia.','Friedrich II. hatte Schlesien mit seinen Katholiken erobert. 1747 schenkte er ihrer Kirche einen Platz an seinem neuen Forum. Sie ist Hedwig geweiht, der Heiligen Schlesiens.'],
    ['Georg Wenzeslaus von Knobelsdorff worked out the king’s idea. War and lack of money held up the work; the church was consecrated on 1 November 1773, and only in 1887 was it complete with a copper dome, lantern and cross.','Georg Wenzeslaus von Knobelsdorff arbeitete die Idee des Königs aus. Krieg und Geldmangel hielten den Bau auf; geweiht wurde er am 1. November 1773, und erst 1887 war er mit Kupferkuppel, Laterne und Kreuz vollendet.'],
    ['Bombs burned it out on 1 March 1943. Its dome was rebuilt from 1952, without the lantern. Hans Schwippert opened the floor to the crypt; this opening was closed in the renovation that ended in 2024.','Am 1. März 1943 brannte sie nach Bomben aus. Ab 1952 wurde die Kuppel ohne Laterne erneuert. Hans Schwippert öffnete den Boden zur Unterkirche; bei der Sanierung bis 2024 wurde er wieder geschlossen.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['6',['Baroque','Barock']]],
  sources:[['Katholisch.de: Hedwigs-Kathedrale','https://www.katholisch.de/kirche-in-deutschland/hedwigs-kathedrale-berlin-symbol-religioeser-toleranz-und-streitobjekt'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
