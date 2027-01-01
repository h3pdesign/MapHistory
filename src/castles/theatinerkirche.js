import town from './towns/theatinerkirche.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// The Theatine Church, drawn after photographs; outline and heights of towers and dome from OpenStreetMap. b runs to the front on the Odeonsplatz in the
// east, a across the church, from a point between nave and dome; y 0 is the square.
const {f,back}=axis(14.7),INK=[.80,.67,.36],PALE=[.85,.75,.47],ROOF=[.60,.36,.27],COPPER=[.36,.42,.40],DARK=[.17,.14,.11],STONE=[.66,.64,.58],both=draw=>{draw(-1);draw(1)},sq=r=>W.block(-r,r,-r,r)
const KEEP=[[3.5,20.9],[20.0,25.0],[18.6,33.7],[30.2,36.2],[32.8,27.9],[34.9,26.6],[42.9,-4.2],[42.0,-6.7],[44.0,-17.1],[32.0,-20.3],[28.4,-10.3],[11.8,-14.5],[12.4,-18.0],[11.1,-19.5],[-12.8,-25.5],[-15.7,-20.1],[-23.0,-21.5],[-24.9,-18.1],[-32.4,-17.8],[-36.9,-14.4],[-39.2,-10.0],[-39.8,-3.8],[-37.5,1.4],[-32.4,5.2],[-33.1,11.6],[-24.4,13.9],[-23.2,17.4],[1.0,23.3]],PLACE=[[-49.8,-4.0],[-40.5,18.3],[-27.8,26.3],[8.1,32.4],[13.8,42.6],[32.8,46.0],[44.2,30.1],[53.9,-19.5],[49.0,-25.9],[36.0,-30.1],[26.9,-28.9],[21.4,-22.3],[14.5,-28.9],[-15.6,-35.2],[-45.3,-19.8]]
function theatine(m){
  const cap=(pts,y,k=1,ink=PALE)=>W.mould(m,f,pts,y,W.scaled(W.CORNICE,k),ink)
  // Side chapels, the high nave and transept, the round choir.
  both(s=>{
    const on=pts=>s>0?pts.map(([a,b])=>[a,b]):pts.map(([a,b])=>[-a,b]).reverse(),low=on([[15.3,31],[15.3,5.5]]),arm=on([[11,5.5],[20,5.5],[20,-18],[11,-18]]),high=on([[8.8,37],[8.8,5.5]]),end=on([[11,-18],[14,-18],[13,-27],[8.6,-27]])
    W.walls(m,f,low,0,INK,[{y0:0,y1:9,w:1,foot:2.5,head:6.6,hoods:'bow'},{y0:9,y1:15.4,w:1.2,foot:10.5,head:13.6}],{bay:6.4,order:[[0,15]],w:.6,between:true,trim:PALE});cap(low,15)
    W.walls(m,f,arm,0,INK,[{y0:0,y1:15.4,w:1.3,foot:4,head:10.6,arch:true,key:true},{y0:15.4,y1:27,w:1.5,foot:17.4,head:24,arch:true,key:true}],{bay:9,order:[[0,15],[16,26.6]],w:.7,trim:PALE});cap(arm,15,.8);cap(arm,26.6)
    W.walls(m,f,high,15,INK,[{y0:0,y1:12,w:1.4,foot:3.4,head:8.6,arch:true}],{bay:6.4,order:[[1,11.6]],w:.5,between:true,trim:PALE});cap(high,26.6);W.walls(m,f,end,0,INK,[{y0:0,y1:17}],{order:[[0,16]],w:.5,trim:PALE});cap(end,16,.7)
    W.slope(m,[[s*16,31,17],[s*16,5,17],[s*8.8,5,21],[s*8.8,31,21]].map(p=>W.put(f,...p)),ROOF);W.slope(m,[[s*14.6,-18,18],[s*13.6,-27.6,18],[s*8.6,-27.6,21],[s*8.6,-18,21]].map(p=>W.put(f,...p)),ROOF)
  })
  W.ridged(m,f,8.8,3,37,28.6,35,ROOF);W.ridged(m,{...f,ux:-f.uz,uz:f.ux},11.8,-20.4,20.4,28.6,35.4,ROOF,{wall:INK,a0:-6.3})
  const E=W.arc(0,-26,8.8,0,-180,10),apse=[[8.8,-17],...E,[-8.8,-17]];W.walls(m,f,apse,0,INK,[{y0:0,y1:14},{y0:14,y1:26.8,w:.95,foot:16,head:23.4,arch:true}],{bay:3,least:2.4,order:[[0,26.4]],w:.3,trim:PALE});cap(apse,26.4);for(let i=0;i<10;i++)W.slope(m,[[E[i][0]*1.07,E[i][1]-.6,28],[E[i+1][0]*1.07,E[i+1][1]-.6,28],[0,-26,34.4]].map(p=>W.put(f,...p)),ROOF);W.ridged(m,f,8.8,-26,-17,28.6,34.4,ROOF)
  // The drum between pairs of pilasters, the ribbed dome and its lantern.
  const c=W.move(f,0,-6.8),{x,z}=c;W.box(m,c,-10.8,10.8,-10.8,10.8,27,32.6,INK,ROOF);W.spun(m,x,z,0,[[10.9,32],[10.9,33.6],[10.2,34]],PALE,32)
  W.compass(c,8,g=>{const q=W.look(g,9.85),l=2*9.85*Math.tan(Math.PI/8);W.storey(m,q,l,33.4,46,INK,{w:1.35,foot:35.8,head:42.6,arch:true,key:true,deep:.9});for(const a of [-3.3,-2.2,2.2,3.3])W.pilaster(m,q,a,.36,34,45.6,PALE,.3)})
  const oct=W.range(9,i=>{const t=Math.PI/8+i*Math.PI/4+Math.PI;return [10.66*Math.sin(t),10.66*Math.cos(t)]});W.mould(m,c,oct,45.2,W.scaled(W.CORNICE,.9),PALE);W.spun(m,x,z,0,[[11,47.1],[10,47.3],[10,48.6],[10.4,48.8],[10.4,49.1]],PALE,40)
  const rows=W.bulge(10,11.6,10,2);W.vault(m,x,z,49,rows,COPPER,40);W.compass(c,16,g=>W.rib(m,g,49,rows,.2,[.46,.52,.49],.2),Math.PI/16);W.compass(c,8,g=>W.lucarne(m,W.look(g,8.7),50.4,.85,2,PALE,COPPER,-2));W.lantern(m,c,60.4,2,8,PALE,COPPER);W.cross(m,c,68,3)
  // The front of Cuvilliés: two floors of columns with niches, scrolls and a gable with the arms of Bavaria.
  const g=W.move(f,0,38),line=[[-15.3,31],[-15.3,38],[15.3,38],[15.3,31]];W.root(m,g,30.6,0,INK);for(let i=0;i<4;i++)W.box(m,g,-15.6,15.6,0,3.2-i*.5,i?i*.17:-1,(i+1)*.17,STONE)
  W.mixed(m,g,30.6,0,14.2,INK,[{a:0,w:1.7,foot:.7,head:7.6,arch:true,sill:false,key:true,deep:1,pane:[.27,.19,.13],frame:.5},...[-9.4,9.4].map(a=>({a,w:1,foot:.7,head:4.4,sill:false,pane:[.27,.19,.13],hoods:'bow',deep:.7}))]);for(const a of [-9.4,9.4])W.figure(m,g,a,.6,7.4,3,PALE)
  for(const a of [-14.2,-12.3,-6,-4.1,4.1,6,12.3,14.2]){W.box(m.posts||m,g,a-.95,a+.95,0,2,.6,2.4,PALE);W.post(m,g,a,1,.66,2.4,13.4,PALE,14);W.box(m.posts||m,g,a-.85,a+.85,0,1.85,13.3,14.2,PALE)}
  both(s=>{const w=s<0?[[-15.3,31],[-15.3,38]]:[[15.3,38],[15.3,31]];W.walls(m,f,w,0,INK,[{y0:0,y1:14.2}],{order:[[.6,14.2]],trim:PALE})});W.box(m,f,-15.3,15.3,30,39.7,14,14.6,PALE,ROOF);cap([[-15.3,31],[-15.3,39.5],[-3.4,39.5],[-3.4,40],[3.4,40],[3.4,39.5],[15.3,39.5],[15.3,31]],14.4)
  W.box(m,f,-15.3,15.3,31,38.6,14.5,17.6,INK,PALE);const u=W.move(f,0,37.6);W.mixed(m,u,21,17.4,28.2,INK,[{a:0,w:1.7,foot:19,head:25.8,arch:true,key:true,frame:.4,hoods:'bow'},...[-6.4,6.4].map(a=>({a,figure:3.1,foot:19.6,tint:PALE,pane:[.62,.5,.27]}))])
  for(const a of [-9.7,-8.6,-4,-2.9,2.9,4,8.6,9.7])W.pilaster(m,u,a,.42,17.6,28,PALE,.7);both(s=>{m.quad(...(s>0?[[10.5,37.6],[10.5,31]]:[[-10.5,31],[-10.5,37.6]]).flatMap((p,i,q)=>i?[]:[W.put(f,...q[0],17),W.put(f,...q[1],17),W.put(f,...q[1],29),W.put(f,...q[0],29)]),INK);W.scroll(m,W.move(u,0,-.1),s*10.5,s,4.4,17.7,8.6,PALE,1);W.figure(m,g,s*13.6,.2,17.7,3.4,PALE)})
  cap([[-10.5,31],[-10.5,38.1],[10.5,38.1],[10.5,31]],28);W.gabled(m,u,20,30.1,5.6,.9,6.4,PALE,{roof:ROOF,relief:false,over:.5});W.oculus(m,W.move(u,0,.6),0,32.2,1.5,1.7,PALE,[.45,.55,.68]);both(s=>{W.figure(m,W.move(u,0,.7),s*2.9,0,30.5,2,PALE);W.figure(m,g,s*9.4,-.6,30.6,2.6,PALE);W.box(m.posts||m,W.move(u,0,.7),s*.9-.5,s*.9+.5,0,.3,33.8,34.6,PALE)});W.cross(m,W.move(f,0,37.6),36,3)
  // The towers: five floors, snail-like scrolls around the open top, and a flat cap.
  both(s=>{
    const T=W.move(f,s*21.1,32.5),rows=[[5,0,14.4,{w:1,foot:2.6,head:7.4,hoods:'bow'}],[4.85,16.4,28.4,{w:1.05,foot:18.6,head:24.6,arch:true,key:true}],[4.65,30.4,41,{w:1.05,foot:32,head:37.4,arch:true,key:true,pane:DARK}],[4.4,42.4,51.4,{w:1,foot:43.2,head:47,arch:true,pane:DARK,deep:1}]]
    rows.forEach(([r,y0,y1,o],i)=>{W.walls(m,T,sq(r),i?y0-2:0,INK,[{y0:0,y1:y1-(i?y0-2:0),...o,foot:o.foot-(i?y0-2:0),head:o.head-(i?y0-2:0)}],{bay:12,order:[[i?2:0,y1-(i?y0-2:0)]],w:.62,trim:PALE});W.mould(m,T,sq(r),y1-.2,W.scaled(W.CORNICE,i<3?.95:1.1),PALE);W.cover(m,T,sq(r+.5),y1+1.7,PALE)})
    for(const q of W.four(T)){W.clock(m,W.move(q,0,4.5),0,49.3,1.35)}
    W.spun(m,T.x,T.z,0,[[3.5,53],[3.5,54.4],[3.2,54.6]],PALE,24);W.compass(T,8,g=>{const q=W.look(g,3);W.storey(m,q,2.5,54,58.2,PALE,{w:.62,foot:54.6,head:57.4,arch:true,sill:false,frame:.12,pane:DARK,deep:.4})})
    W.compass(T,8,g=>{const q=W.look(g,3.1);for(const e of [-.2,.2])W.box(m.posts||m,q,e-.16,e+.16,0,1.1,53.6,55.6,PALE);W.oculus(m,{...W.move(g,3.9,0)},0,55.4,.95,.95,PALE,PALE,.34);W.oculus(m,{...W.move({...g,ux:-g.ux,uz:-g.uz},-3.9,0)},0,55.4,.95,.95,PALE,PALE,.34)},Math.PI/8)
    W.spun(m,T.x,T.z,0,[[3.2,58.2],[3.7,58.5],[3.9,58.9],[3.9,59.2]],PALE,24);W.vault(m,T.x,T.z,59.2,W.bulge(3.8,3.1,7,.6),COPPER,24);W.compass(T,8,g=>W.rib(m,g,59.2,W.bulge(3.8,3.1,7,.6),.16,[.46,.52,.49],.14));W.cross(m,T,62.2,3.1)
  })
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,theatine,{frame:back,wall:PLAIN,glazed:true,parts:[
    [at(15.4,30,26,45,-9,70),['Tower','Turm'],['Enrico Zuccalli built the two towers, finished in 1690. Stone scrolls like snail shells curl around their open tops.','Enrico Zuccalli baute die beiden Türme, die 1690 fertig waren. Steinerne Voluten wie Schneckenhäuser rollen sich um ihre offenen Aufsätze.']],
    [at(0,16,30,50,-9,45),['Front','Fassade'],['François de Cuvilliés and his son gave the bare wall its columns, statues and the arms of the elector from 1765 to 1768.','François de Cuvilliés und sein Sohn gaben der kahlen Wand von 1765 bis 1768 ihre Säulen, Statuen und das Wappen des Kurfürsten.']],
    [at(0,13,-20,7,30,80),['Dome','Kuppel'],['The dome is 70 metres high. It follows Sant’Andrea della Valle, the church of the Theatines in Rome.','Die Kuppel ist 70 Meter hoch. Ihr Vorbild ist Sant’Andrea della Valle, die Kirche der Theatiner in Rom.']],
    [at(0,40,-60,40,-9,45),['Nave, transept and choir','Langhaus, Querhaus und Chor'],['Under the yellow walls lies the crypt of the Wittelsbach family, with electors, kings and the emperor Charles VII.','Unter den gelben Mauern liegt die Gruft der Wittelsbacher mit Kurfürsten, Königen und Kaiser Karl VII.']]]})
}
export const castle=inTown({
  id:'theatinerkirche',name:['Theatine Church, Munich','Theatinerkirche München'],place:['Munich, Germany','München, Deutschland'],spot:[11.576567,48.142093],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[51.1,13.4,16,16]],reach:99,sun:[145,42],
  stages:[[2026,['Today','Heute'],['The church with the yellow paint of its restoration of 2014 to 2019.','Die Kirche im Gelb ihrer Restaurierung von 2014 bis 2019.']]],
  home:[[0,26,0],133,16,166],mini:{view:[[0,27,0],133,12,134]},
  sights:[
    [['Front','Front'],[0,23,0],109,12,120],
    [['Towers and roof','Türme und Dach'],[0,49,0],140,6,75],
    [['The other end','Die andere Seite'],[0,21,0],270,20,124],
    [['In the city','In der Stadt'],[0,16,0],45,32,249]],
  story:[
    ['After ten years of waiting Henriette Adelaide of Savoy gave birth in 1662 to Max Emanuel, the heir of Bavaria. She had promised a church and sent for Agostino Barelli of Bologna.','Nach zehn Jahren des Wartens gebar Henriette Adelheid von Savoyen 1662 Max Emanuel, den Erben Bayerns. Sie hatte eine Kirche gelobt und rief Agostino Barelli aus Bologna.'],
    ['Work began in April 1663, and Enrico Zuccalli took over in 1674. He added the towers with their snail-like scrolls, finished in 1690.','Im April 1663 begann der Bau, 1674 übernahm Enrico Zuccalli. Er fügte die Türme mit ihren Schneckenvoluten an, die 1690 fertig waren.'],
    ['The front stayed bare for nearly eighty years. François de Cuvilliés and his son gave it its rococo face from 1765 to 1768. Bombs destroyed much of the church in 1944 and 1945; by 1955 it stood again.','Fast achtzig Jahre blieb die Front kahl. François de Cuvilliés und sein Sohn gaben ihr 1765 bis 1768 ihr Rokokogesicht. 1944 und 1945 zerstörten Bomben große Teile; bis 1955 stand sie wieder.']],
  themes:[['g',['History of Germany','Geschichte Deutschlands']],['6',['Baroque','Barock']]],
  sources:[['muenchen.de: Theatine Church','https://www.muenchen.de/en/sights/churches/theatiner-church-st-kajetan-odeonsplatz-all-you-need-know'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
