import town from './towns/teynkirche.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// The Týn Church, drawn after photographs; outline, towers and all 24 turrets with their heights come from OpenStreetMap. b runs to the front in the west,
// a across the church; y 0 is the ground.
const {f,back}=axis(164.5),INK=[.62,.55,.44],PALE=[.50,.45,.37],SOOT=[.33,.30,.27],SLATE=[.24,.26,.30],TILE=[.58,.33,.24],DARK=[.14,.13,.12],GOLD='gilt',both=draw=>{draw(-1);draw(1)},sq=r=>W.block(-r,r,-r,r)
const KEEP=[[-30.2,-9.1],[-32.5,-4.1],[-29.5,-0.7],[-30.0,2.7],[-27.3,5.7],[-25.2,12.1],[-26.6,13.5],[-26.1,16.0],[-23.5,17.3],[-22.6,19.8],[-24.1,21.3],[-23.6,24.0],[-18.9,26.8],[-15.9,25.7],[-15.6,23.3],[-11.4,24.5],[-9.0,23.5],[-7.9,20.8],[-2.8,21.4],[-1.5,18.9],[4.4,19.0],[7.3,15.7],[10.0,17.3],[14.0,13.7],[14.8,19.0],[17.4,20.8],[26.8,18.0],[28.4,15.0],[26.5,11.6],[29.3,9.8],[28.8,7.1],[31.0,6.5],[31.6,4.1],[28.3,-0.8],[32.4,-0.9],[33.4,-4.0],[31.4,-6.5],[33.5,-8.6],[32.6,-11.5],[29.3,-12.5],[29.2,-15.9],[26.2,-17.1],[24.3,-15.1],[24.6,-20.0],[23.2,-22.1],[20.3,-22.1],[19.6,-24.2],[16.5,-24.8],[11.6,-23.4],[10.7,-21.3],[6.9,-21.9],[3.5,-19.4],[-2.0,-18.9],[-3.2,-16.6],[-8.2,-16.4],[-9.5,-14.2],[-13.0,-13.0],[-14.9,-13.9],[-18.7,-11.2],[-23.6,-11.5],[-26.0,-8.4],[-27.7,-9.8]],PLACE=[[-40.9,-10.8],[-42.3,-2.0],[-32.8,27.9],[-19.8,36.8],[9.3,27.7],[18.1,30.8],[32.2,26.4],[43.3,-2.2],[41.0,-17.0],[29.6,-29.8],[20.0,-34.6],[-33.7,-18.5]]
function tyn(m){
  // Nave and choir under one steep roof, aisles with windows between supports.
  const hall=[[-5.8,26],[-5.8,-25],[-3.4,-29.4],[0,-31],[3.4,-29.4],[5.8,-25],[5.8,26]].reverse();W.around(f,hall,(g,l)=>{const n=l>20?6:1;W.root(m,g,l,0,INK);m.quad(W.put(g,-l/2,0,0),W.put(g,l/2,0,0),W.put(g,l/2,0,l>20?21:9),W.put(g,-l/2,0,l>20?21:9),INK);W.lancets(m,g,-l/2,l/2,l>20?21:9,32.4,n,INK)})
  W.mould(m,f,hall,32.2,W.scaled(W.CORNICE,.55),PALE);W.ridged(m,f,6,-25,23,33,48,TILE,{wall:INK});const e=[[6.5,-25],[3.8,-30],[0,-31.8],[-3.8,-30],[-6.5,-25]];for(let i=0;i<4;i++)W.slope(m,[[...e[i],32.4],[...e[i+1],32.4],[0,-25,48]].map(([a,b,y])=>W.put(f,a,b,y)),TILE)
  both(s=>{
    const o=s<0?-14.6:16,pts=[[s*5.8,-22],[o-s*3,-22],[o,-17],[o,16]],w=s>0?pts.slice().reverse():pts;W.around(f,w,(g,l)=>{W.root(m,g,l,0,INK);const n=l>20?5:1;m.quad(W.put(g,-l/2,0,0),W.put(g,l/2,0,0),W.put(g,l/2,0,3),W.put(g,-l/2,0,3),INK);W.lancets(m,g,-l/2,l/2,3,19,n,INK);if(l>20)for(let i=0;i<=5;i++)W.support(m,g,-l/2+l*i/5,1.1,[[8,1.6],[14,1.1],[18,.6]],-4,INK)})
    W.mould(m,f,w,18.6,W.scaled(W.CORNICE,.5),PALE);W.slope(m,[[o+s*.5,-17,19.4],[o+s*.5,17,19.4],[s*5.8,17,26],[s*5.8,-17,26]].map(p=>W.put(f,...p)),TILE);W.slope(m,[[o+s*.5,-17,19.4],[o-s*3,-22.5,19.4],[s*5.8,-17,26]].map(p=>W.put(f,...p)),TILE);W.slope(m,[[o-s*3,-22.5,19.4],[s*5.8,-22.5,19.4],[s*5.8,-17,26]].map(p=>W.put(f,...p)),TILE)
  })
  // The front between the towers: portal, great window, a passage and the gable with the Virgin.
  const g=W.move(f,1.4,25.2),l=12;W.root(m,g,l,0,INK);m.quad(W.put(g,-6,0,0),W.put(g,6,0,0),W.put(g,6,0,13),W.put(g,-6,0,13),INK);W.lancets(m,g,-6,6,13,35,1,INK);W.box(m,g,-2.2,2.2,.02,.3,.1,6.6,DARK);for(const q of [2.3,2.9,3.5])for(const s of [-1,1])W.box(m,g,s*q-.25,s*q+.25,0,(q-1.9)*.55,0,5.4,PALE);W.wimperg(m,g,0,3.6,5.6,12,PALE,{o:1})
  W.box(m,g,-6,6,-.6,.9,35,35.6,SOOT);W.railing(m,W.move(g,0,.8),12,35.6,SOOT,{gap:3});W.gableWall(m,W.move(g,0,-1),[[-6,35],[6,35],[6,37.4],[0,49.4],[-6,37.4]],INK,.9,.2,SOOT);const G=W.move(g,0,-.9)
  for(const [a,y0,y1,tip] of [[-4.6,39,41.6,45],[4.6,39,41.6,45],[-2.9,42,45,48.6],[2.9,42,45,48.6],[0,47.4,49.6,53]])W.pinnacle(m,G,a,0,.34,y0,y1,tip,SOOT);for(const s of [-1,1])W.buds(m,W.put(G,s*5.8,0,38),W.put(G,0,0,49.2),10,.26,SOOT)
  W.storey(m,W.move(G,0,.04),4,37,45,INK,{w:1,foot:38.6,head:42.8,arch:true,deep:.04,pane:[.5,.42,.24],sill:false});W.spun(m,...W.at2(G,0,.3),0,[[1.15,41.9],[1.15,42.1]],GOLD,18);W.figure(m,G,0,.45,39,3,GOLD);W.compass(f,1,()=>{for(let i=0;i<16;i++){const t=i/16*W.tau,p=(r,w)=>W.put(G,r*Math.cos(t+w),.12,40.8+r*Math.sin(t+w));m.tri(p(1.1,-.12),p(1.1,.12),p(1.9,0),GOLD)}})
  // The towers; the south one is a little wider.
  for(const [a,b,r] of [[-9.1,21.4,4.5],[11.6,20.6,4.85]]){
    const T=W.move(f,a,b);W.walls(m,T,sq(r),0,INK,[{y0:0,y1:19,w:.55,foot:10,head:14},{y0:19,y1:37.4,w:.9,foot:24,head:31,arch:true,frame:.3},{y0:37.4,y1:54.6,w:1.25,foot:41.5,head:50,arch:true,frame:.4,pane:null,deep:1}],{bay:20,least:5});W.box(m,T,-r+1.05,r-1.05,-r+1.05,r-1.05,37,54,[.30,.22,.16])
    for(const q of W.four(T)){const u=W.look(q,r);for(let y=42;y<49;y+=.55)m.quad(W.put(u,-1.25,-.35,y),W.put(u,1.25,-.35,y),W.put(u,1.25,-.75,y+.4),W.put(u,-1.25,-.75,y+.4),[.38,.28,.2]);for(const e of [-1,1])W.support(m,u,e*(r-.55),1.1,[[17,1],[33,.7],[52,.45]],-4,INK)}
    for(const y of [18.6,37])W.mould(m,T,sq(r),y,W.scaled(W.STRING,.8),PALE);W.mould(m,T,sq(r),53.6,W.scaled(W.CORNICE,.75),SOOT);const R=r+.75;W.cover(m,T,sq(R+.2),55.25,SOOT)
    W.around(T,sq(R),(u,l)=>{W.box(m,u,-l/2,l/2,-.3,0,55.2,55.5,SOOT);W.box(m,u,-l/2,l/2,-.35,.06,56.9,57.2,SOOT);const n=7;for(let i=0;i<n;i++){const c=-l/2+l*(i+.5)/n,w=l/n/2;for(const s of [-1,1])for(const e of [-1,1]){const p=(x,y)=>W.put(u,c+x,-.1,y);m.posts;m.quad(p(s*w,56.2+e*.7),p(s*w-s*.16,56.2+e*.7),p(0,56.2+e*.02-.08),p(0,56.2+e*.02+.08),SOOT);m.quad(p(0,56.2+e*.02+.08),p(0,56.2+e*.02-.08),p(s*w-s*.16,56.2+e*.7),p(s*w,56.2+e*.7),SOOT)}}})
    // Spires: eight sides of slate, a turret at each corner of the gallery and four that hang on the slopes.
    const S=W.move(T,0,0),point=(q,y,h)=>{W.spun(m,q.x,q.z,0,[[.09,y-.6],[.09,y+h*.35],[.34,y+h*.42],[.36,y+h*.55],[.06,y+h*.66],[.04,y+h]],GOLD,8);for(let i=0;i<5;i++){const t=i*1.2566;W.limb(m.posts||m,W.put(q,0,0,y+h),W.put(q,.34*Math.cos(t),0,y+h+.34*Math.sin(t)),.05,.01,GOLD,3)}}
    W.spire(m,S,[[r*.94,56],[r*.72,61],[1.3,71],[.16,79.4]],SLATE,{kind:3});point(S,79.3,2.6)
    const turret=(q,t,y0,y1,tip)=>{W.spun(m,q.x,q.z,0,[[.1,y0-2.2],[t*.55,y0-1.2],[t,y0-.4],[t,y0]],SOOT,8);W.compass(q,8,e=>W.storey(m,W.look(e,t*.92),t*.78,y0,y1,SOOT,{w:t*.2,foot:y0+.5,head:y1-.3,arch:true,sill:false,frame:0,pane:DARK,deep:.15}));W.spun(m,q.x,q.z,0,[[t,y1],[t*1.2,y1+.25]],SOOT,8);W.spire(m,q,[[t*1.18,y1+.2],[t*.8,y1+(tip-y1)*.3],[.08,tip]],SLATE,{kind:3});point(q,tip-.1,1.7)}
    for(const i of [-1,1])for(const j of [-1,1])turret(W.move(T,i*(r+.35),j*(r+.35)),1,55,58.6,67.2);W.compass(T,4,q=>turret(W.move(q,r*.56,0),.78,63.4,66,72.4),0)
  }
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  const N=['North tower','Nordturm'],T=[['Eight turrets surround each spire, four on the gallery and four on the slopes. Golden balls and stars end them all.','Acht Türmchen umgeben jeden Helm, vier auf der Galerie und vier an den Schrägen. Goldene Kugeln und Sterne schließen sie alle ab.'],['The southern tower was finished in 1511 and is a little wider than its neighbour. Wooden shutters close the bell room.','Der Südturm war 1511 fertig und ist etwas breiter als sein Nachbar. Hölzerne Läden schließen die Glockenstube.']]
  carve(k,tyn,{frame:back,glazed:true,parts:[
    [at(-16,-4,15.5,30,-9,90),N,T[0]],[at(6,20,15,30,-9,90),['South tower','Südturm'],T[1]],
    [at(-5,8,23,32,34,60),['Gable with the Virgin','Giebel mit der Madonna'],['A golden figure of the Virgin with rays stands on the gable. Until 1626 the Hussite king George of Poděbrady and a gilded chalice stood in this place; the chalice was melted down.','Eine goldene Madonna im Strahlenkranz steht am Giebel. Bis 1626 standen hier der Hussitenkönig Georg von Podiebrad und ein vergoldeter Kelch, den man einschmolz.']],
    [at(-40,40,-50,32,-9,60),['Nave and choir','Langhaus und Chor'],['Three aisles end in three choirs side by side. The astronomer Tycho Brahe, who died in Prague in 1601, is buried before the main altar.','Drei Schiffe enden in drei Chören nebeneinander. Der Astronom Tycho Brahe, der 1601 in Prag starb, liegt vor dem Hauptaltar begraben.']]]})
}
export const castle=inTown({
  id:'teynkirche',name:['Týn Church, Prague','Teynkirche in Prag'],place:['Prague, Czechia','Prag, Tschechien'],spot:[14.4227,50.08772],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-43.5,12.1,16,16]],reach:91,
  stages:[[2026,['Today','Heute'],['The church of Our Lady before Týn behind the houses of the Old Town Square.','Die Kirche der Jungfrau Maria vor dem Teyn hinter den Häusern am Altstädter Ring.']]],
  home:[[0,29,0],282,16,178],mini:{view:[[0,30,0],282,12,145]},
  sights:[
    [['Front','Front'],[0,26,0],258,12,128],
    [['Towers and roof','Türme und Dach'],[0,55,0],289,6,80],
    [['The other end','Die andere Seite'],[0,23,0],59,20,134],
    [['In the city','In der Stadt'],[0,17,0],194,32,267]],
  story:[
    ['The church stands before the Týn, the walled yard of the foreign merchants. It was built from the middle of the 14th to the early 16th century; the southern tower was ready in 1511.','Die Kirche steht vor dem Teyn, dem ummauerten Hof der fremden Kaufleute. Gebaut wurde von der Mitte des 14. bis ins frühe 16. Jahrhundert; der Südturm war 1511 fertig.'],
    ['In the 15th century it was the main church of the Hussites. Later a figure of Mary took the place of their golden chalice on the gable.','Im 15. Jahrhundert war sie die Hauptkirche der Hussiten. Später trat am Giebel eine Marienfigur an die Stelle ihres goldenen Kelches.'],
    ['In 1679 the church burned, and the nave got a lower baroque vault. The two towers are not alike: the southern one is a little wider.','1679 brannte die Kirche, und das Schiff erhielt ein niedrigeres barockes Gewölbe. Die beiden Türme sind nicht gleich: Der südliche ist etwas breiter.']],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']],['A',['Czechia','Tschechien']]],
  sources:[['Guide Prague: Týn Church','https://www.guide-prague.org/en/tynsky-chram'],['Prague City Tourism: Church of Our Lady before Týn','https://prague.eu/en/objevujte/church-of-our-lady-before-tyn-chram-matky-bozi-pred-tynem/'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
