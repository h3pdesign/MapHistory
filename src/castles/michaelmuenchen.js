import town from './towns/michaelmuenchen.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Michael's in Munich, drawn after photographs of its front and a plate of 1890 with its lower half. b runs to the front on the Neuhauser Strasse,
// a across the church; y 0 is the street.
const {f,back}=axis(108.8),INK=[.77,.79,.81],PALE=[.82,.80,.73],RED=[.60,.38,.32],TILE=[.70,.44,.34],DARK=[.16,.13,.12],OAK=[.24,.22,.16]
const KEEP=[[26.5,-32.8],[21.4,-42.0],[10.5,-46.0],[0.4,-42.7],[-2.7,-36.9],[-7.5,-37.3],[-32.6,36.3],[-32.0,38.5],[1.3,49.9],[3.4,49.3],[28.3,-23.5],[25.6,-26.3]],PLACE=[[8.6,-55.9],[-16.9,-40.8],[-42.7,37.8],[-35.6,47.9],[2.7,59.9],[12.9,52.9],[38.3,-24.8],[35.4,-38.3],[25.2,-51.3]]
function michael(m){
  const g={...W.move(f,0,45)},cap=(a0,a1,b1,b0,y,k=1)=>{const pts=[[a0,b0],[a0,b1],[a1,b1],[a1,b0]];W.mould(m,f,pts,y,W.scaled(W.CORNICE,k),PALE);W.cover(m,f,[...pts,pts[0]],y+2.2*k,[.5,.56,.5])}
  // The front: a floor of portals, a floor of three great windows, a floor of niches and the gable.
  W.root(m,g,34,0,INK)
  W.mixed(m,g,34,0,13.2,INK,[{a:0,figure:4.4,foot:5.2,w:1.5,deep:1.3,pane:[.55,.45,.22],tint:[.34,.38,.28]},...[-7.4,7.4].map(a=>({a,w:1.75,foot:.05,head:6.4,arch:true,sill:false,deep:.7,pane:OAK})),...[-14.4,14.4].map(a=>({a,w:.6,foot:11,head:12.4,deep:.3}))])
  W.box(m,g,-1.5,1.5,0,1,0,4.6,RED);W.box(m,g,-1.9,1.9,0,1.2,4.6,5.1,RED);W.box(m,g,-.9,.9,1,1.1,1.6,3.6,DARK)
  for(const s of [-1,1]){
    const c=s*7.4;W.storey(m,W.move(g,c,.3),7.8,0,10.4,RED,{w:1.75,foot:.05,head:6.4,arch:true,key:true,sill:false,deep:.3,pane:null})
    for(const e of [-1,1]){W.box(m,g,c+e*3-.9,c+e*3+.9,.3,1.5,0,1.7,RED);W.pilaster(m,W.move(g,c+e*3,.9),0,.62,1.7,8,RED,.45);W.box(m,g,c+e*3-.95,c+e*3+.95,.3,1.6,8,9,RED)
      // The broken gable over each door lets a round window through.
      const q=(a,b,y)=>W.put(g,c+e*a,b,y),n=6,arc=i=>{const t=i/n*1.15;return [3.95-2.75*(1-Math.cos(t))-.0,9+2.6*Math.sin(t)]};for(let i=0;i<n;i++){const [u,v]=[arc(i),arc(i+1)],quad=(...p)=>m.quad(...(e>0?p:p.reverse()),RED);quad(q(u[0],1.5,u[1]),q(u[0],.3,u[1]),q(v[0],.3,v[1]),q(v[0],1.5,v[1]));quad(q(u[0]-.5,1.5,u[1]-.35),q(u[0],1.5,u[1]),q(v[0],1.5,v[1]),q(v[0]-.5,1.5,v[1]-.35))}
      W.oculus(m,W.move(g,c+e*1.55,1),0,10.9,.32,.32,RED,RED,.14)}
    W.oculus(m,W.move(g,c,.32),0,10.1,1.15,1.15,RED);W.box(m,g,c-1.9,c+1.9,.3,1.1,11.7,12.2,RED)
    W.oculus(m,g,s*14.4,7.2,.75,1.15,PALE);for(const a of [12.4,16.3,2.9])W.pilaster(m,g,s*a,.62,0,13.2,PALE,.3)
  }
  for(const s of [-1,1])m.quad(...(s<0?[[-17,38],[-17,45]]:[[17,45],[17,38]]).flatMap(([a,b],i,q)=>i?[]:[W.put(f,...q[0],-3),W.put(f,...q[1],-3),W.put(f,...q[1],35),W.put(f,...q[0],35)]),INK)
  for(let i=0;i<4;i++)W.box(m,g,-17-i*.3,17+i*.3,0,1.9+(3-i)*.34,i?i*.16:-1,(i+1)*.16,[.62,.60,.56])
  cap(-17,17,45,38,13.2,.95)
  const BRONZE=[.42,.38,.31];W.mixed(m,g,34,15.2,26,INK,[...[-14.9,-11.5,-3.8,3.8,11.5,14.9].map(a=>({a,figure:2.9,foot:17.2,tint:BRONZE})),...[-7.6,0,7.6].map(a=>({a,w:1.75,foot:16.2,head:24.2,arch:true,frame:.3,key:true,deep:.6}))])
  for(const a of [-16.5,-13.2,-10,-5.3,-2.3,2.3,5.3,10,13.2,16.5]){W.pilaster(m,g,a,.4,15.4,25.9,PALE,.25);}for(const a of [-14.9,-11.5,-3.8,3.8,11.5,14.9])W.box(m,g,a-1.25,a+1.25,0,.1,22.6,24.6,PALE)
  cap(-17,17,45,38,25.9,.85);W.mixed(m,g,34,27.7,34.6,INK,[-14.9,-11.3,-4,4,11.3,14.9].map(a=>({a,figure:2.6,foot:29,tint:BRONZE})));W.oculus(m,g,0,31.1,1.1,1.5,PALE)
  for(const a of [-16.5,-13.1,-9.6,-5.8,-2.2,2.2,5.8,9.6,13.1,16.5])W.pilaster(m,g,a,.4,27.9,34.5,PALE,.22);for(const a of [-7.7,7.7])W.box(m,g,a-1.3,a+1.3,0,.1,28.8,33.2,PALE);cap(-17,17,45,38,34.5,.8)
  // The gable with scrolls, small windows and a last figure of Christ.
  W.gableWall(m,g,[[-14,36.2],[14,36.2],[12.2,38.4],[10.6,38.6],[2.9,46],[2.3,46],[2.3,47.6],[-2.3,47.6],[-2.3,46],[-2.9,46],[-10.6,38.6],[-12.2,38.4]],INK,1.1,.4,PALE);W.gabled(m,g,4.6,47.6,1.1,.4,1,PALE,{relief:false,roof:PALE,over:.3})
  for(const s of [-1,1]){for(const [a,y,r] of [[12.8,37.9,1.05],[10.4,38.7,.6],[3.6,45.4,.55]])W.oculus(m,g,s*a,y,r*.45,r*.45,PALE,PALE,r*.5);W.box(m,f,s*16-.8,s*16+.8,43.2,44.8,36.1,37.4,PALE);W.spun(m,...Object.values(W.at2(f,s*16,44)),0,[[.5,37.4],[.14,39.4],[.3,39.6],[.02,40]],PALE,8);W.figure(m,g,s*16.1,-1,37.3,2.7,[.5,.5,.46])
    for(const [a,y,h] of [[5.2,39.2,1],[3,42,1.9]])W.box(m,g,s*a-.42,s*a+.42,0,.06,y,y+h,DARK);W.box(m,g,s*8.6-.4,s*8.6+.4,0,.06,37.4,38.1,DARK)}
  W.box(m,g,-9.6,9.6,0,.25,41.1,41.5,PALE);W.box(m,g,-.75,.75,0,.08,38.4,40.6,RED);W.figure(m,g,0,.5,38.3,2,BRONZE);W.oculus(m,g,0,43.9,.75,.9,PALE);W.cross(m,W.move(f,0,44.4),48.6,2.6)
  // Nave, narrow choir and its three-sided end; below a gallery of chapels, the barrel vault under one steep roof.
  for(const s of [-1,1]){const side=(b0,b1,a,rows)=>W.walls(m,f,s<0?[[-a,b0],[-a,b1]]:[[a,b1],[a,b0]],0,INK,rows,{bay:7.6,order:[[0,26]],w:.7,between:true,trim:PALE})
    side(-31,38.1,17,[{y0:0,y1:13.5,w:1.5,foot:3.4,head:11,arch:true},{y0:13.5,y1:26.5,w:1.6,foot:15.6,head:24.4,arch:true}]);W.mould(m,f,s<0?[[-17,-31],[-17,38.1]]:[[17,38.1],[17,-31]],25.6,W.scaled(W.CORNICE,.8),PALE);W.mould(m,f,s<0?[[-17,-31],[-17,38.1]]:[[17,38.1],[17,-31]],13.2,W.STRING,PALE)
    m.quad(...(s>0?[[17,-31],[12,-31]]:[[-12,-31],[-17,-31]]).flatMap((p,i,q)=>i?[]:[W.put(f,...q[0],-3),W.put(f,...q[1],-3),W.put(f,...q[1],27),W.put(f,...q[0],27)]),INK)}
  W.ridged(m,f,17,-31.4,43.8,27.2,45,TILE,{wall:INK})
  const ch=[[13,-31],[13,-39],[6,-45],[-6,-45],[-13,-39],[-13,-31]];W.walls(m,f,ch,0,INK,[{y0:0,y1:25,w:1.4,foot:8,head:22.5,arch:true}],{bay:8,order:[[0,24.4]],w:.6,trim:PALE});W.mould(m,f,ch,24,W.scaled(W.CORNICE,.8),PALE)
  const o=ch.map(([a,b])=>[a*1.05,b-(b<-35?.7:0),25.6]),r=[0,-35,39],e=[0,-31,39];for(let i=0;i<5;i++)W.slope(m,[o[i],o[i+1],...i>3||i<1?i<1?[r,e]:[e,r]:[r]].map(p=>W.put(f,...p)),TILE)
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,michael,{frame:back,wall:PLAIN,glazed:true,parts:[
    [at(0,2.2,44,60,-9,12),['Saint Michael','Erzengel Michael'],['Hubert Gerhard cast the archangel in bronze. He thrusts a lance into the devil at his feet, the sign of a church built against the Reformation.','Hubert Gerhard goss den Erzengel in Bronze. Er stößt dem Teufel zu seinen Füßen die Lanze in den Leib, Sinnbild einer Kirche, die gegen die Reformation gebaut wurde.']],
    [at(0,18,44,60,-9,13),['Portals','Portale'],['Two doors of red marble stand at both sides of the archangel. Round windows look through their broken gables.','Zwei Tore aus rotem Marmor stehen zu beiden Seiten des Erzengels. Durch ihre gesprengten Giebel blicken Rundfenster.']],
    [at(0,20,43,60,13,36),['Rulers in niches','Herrscher in Nischen'],['Dukes of Bavaria and emperors of their house stand here as defenders of the faith. Duke William V, the founder, holds a model of the church.','Hier stehen bayerische Herzöge und Kaiser ihres Hauses als Verteidiger des Glaubens. Herzog Wilhelm V., der Gründer, trägt ein Modell der Kirche.']],
    [at(0,20,42,60,36,60),['Gable','Giebel'],['The gable is as tall as that of a town hall, for the church had to do without a tower after the fall of 1590.','Der Giebel ist so hoch wie der eines Rathauses, denn nach dem Einsturz von 1590 musste die Kirche ohne Turm auskommen.']],
    [at(0,30,-60,43,-9,60),['Nave and choir','Langhaus und Chor'],['One barrel vault without a single pillar covers the nave. Chapels at the sides take its thrust.','Ein einziges Tonnengewölbe ohne Pfeiler überspannt das Langhaus. Seitenkapellen nehmen seinen Schub auf.']]]})
}
export const castle=inTown({
  id:'michaelmuenchen',name:['St Michael’s, Munich','St. Michael in München'],place:['Munich, Germany','München, Deutschland'],spot:[11.570437,48.138963],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-17.6,51.6,16,16]],reach:101,
  stages:[[2026,['Today','Heute'],['The church in the Neuhauser Strasse, between the houses of the pedestrian zone.','Die Kirche an der Neuhauser Straße, zwischen den Häusern der Fußgängerzone.']]],
  home:[[0,18,0],227,16,138],mini:{view:[[0,19,0],227,12,108]},
  sights:[
    [['Front','Front'],[0,16,0],203,12,99],
    [['Gable','Giebel'],[-13,36,38],220,4,42],
    [['The other end','Die andere Seite'],[0,14,0],4,20,104],
    [['In the city','In der Stadt'],[0,11,0],139,32,207]],
  story:[
    ['Duke William V of Bavaria laid the first stone in 1583 for the Jesuits, who were to win people back to the Catholic Church.','Herzog Wilhelm V. von Bayern legte 1583 den Grundstein für die Jesuiten, die Menschen für die katholische Kirche zurückgewinnen sollten.'],
    ['On 10 May 1590 the tower fell and crushed the choir. The duke took it as a sign that the church was too small. Friedrich Sustris made it larger, and no new tower was built.','Am 10. Mai 1590 stürzte der Turm ein und zerschlug den Chor. Der Herzog sah darin ein Zeichen, dass die Kirche zu klein sei. Friedrich Sustris vergrößerte sie, und einen neuen Turm gab es nicht.'],
    ['The church was consecrated on 6 July 1597. William V lies in the crypt, and so does Ludwig II, the builder of Neuschwanstein. War damage was repaired by 1953.','Am 6. Juli 1597 wurde die Kirche geweiht. In der Gruft liegt Wilhelm V., ebenso Ludwig II., der Erbauer von Neuschwanstein. Die Kriegsschäden waren 1953 behoben.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['5',['Renaissance','Renaissance']]],
  sources:[['St. Michael München: History of the building','https://www.st-michael-muenchen.de/en/besuch-mitmachen/bauwerk-st-michael/building-history'],['muenchen.de: St. Michael','https://www.muenchen.de/en/sights/churches/jesuit-church-st-michael-germanys-first-renaissance-church'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
