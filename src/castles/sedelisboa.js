import town from './towns/sedelisboa.js'
import {carve} from './fromCity.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// Lisbon Cathedral, the Sé, drawn after photographs; outline from OpenStreetMap. b runs to the front, a across the church.
const {f,back}=axis(174),INK=[.78,.71,.58],PALE=[.82,.77,.67],WHITE=[.88,.86,.81],TILE=[.66,.42,.32],DARK=[.14,.12,.11],M=-3.3
const KEEP=[[-43.8,-13.9],[-44.5,-10.1],[-42.8,-7.1],[-43.8,-3.6],[-41.8,3.0],[-42.8,6.5],[-41.1,9.7],[-42.1,13.7],[-39.2,16.5],[-36.1,16.3],[-34.9,14.6],[-31.7,15.9],[-22.8,13.4],[-22.1,21.3],[-20.2,22.7],[2.6,20.4],[6.5,16.7],[10.8,17.7],[14.9,15.2],[19.2,15.5],[36.3,19.8],[57.4,28.7],[59.6,27.8],[66.6,29.0],[68.1,30.8],[79.0,27.2],[81.8,-19.2],[60.1,-27.3],[34.2,-31.0],[9.9,-26.3],[8.1,-27.3],[2.2,-25.5],[-2.9,-26.4],[-4.6,-24.8],[-35.0,-21.3],[-37.5,-14.8],[-41.7,-15.8]],PLACE=[[-52.7,-18.9],[-49.4,20.9],[-42.2,26.1],[-31.0,25.9],[-23.7,32.2],[18.4,25.8],[68.3,40.9],[82.5,37.3],[88.8,29.5],[91.2,-22.6],[84.9,-29.5],[61.6,-37.2],[32.9,-40.9],[-37.3,-31.0]]
const both=draw=>{draw(-1);draw(1)},facing=s=>({...f,ux:f.ux*s,uz:f.uz*s})
/** Battlements with pointed stones along a wall. */
const merlons=(m,g,l,y,h=1.5)=>{const n=Math.max(2,Math.round(l/1.9)),s=l/n,p=(a,b,v)=>W.put(g,a,b,v);W.box(m,g,-l/2,l/2,-.7,.06,y-.5,y,INK);for(let i=0;i<n;i++){const a=-l/2+s*(i+.5),w=s*.3;W.box(m,g,a-w,a+w,-.6,.04,y,y+h,INK);const c=p(a,-.28,y+h+.55),q=[p(a-w,.04,y+h),p(a+w,.04,y+h),p(a+w,-.6,y+h),p(a-w,-.6,y+h)];for(let k=0;k<4;k++)m.tri(q[k],q[(k+1)%4],c,INK)}}
/** Two round arches on a small column in one frame. */
const pair=(m,g,a,y,h,w=.55)=>{both(s=>{const c=a+s*(w+.12);W.box(m,g,c-w,c+w,0,.05,y,y+h-w,DARK);for(let i=0;i<8;i++){const t=i/8*Math.PI,u=(i+1)/8*Math.PI;m.tri(W.put(g,c,.05,y+h-w),W.put(g,c+w*Math.cos(t),.05,y+h-w+w*Math.sin(t)),W.put(g,c+w*Math.cos(u),.05,y+h-w+w*Math.sin(u)),DARK);const q=(r,v,o)=>W.put(g,c+r*Math.cos(v),o,y+h-w+r*Math.sin(v));m.quad(q(w,t,.2),q(w*1.35,t,.2),q(w*1.35,u,.2),q(w,u,.2),PALE)}});W.column(m.posts||m,...W.at2(g,a,.1),.13,y,y+h-w,PALE,8);W.box(m,g,a-2*w-.4,a+2*w+.4,0,.18,y-.2,y,PALE)}
function se(m){
  // Two heavy towers with sloping corner supports, set around a deep porch and the rose.
  for(const [a,side] of [[-12.7,-1],[6.1,1]]){
    const T=W.move(f,a,35.5),r=4.7,top=29;W.walls(m,T,W.block(-r,r,-r,r),0,INK,[{y0:0,y1:22.6},{y0:22.6,y1:top,w:1.35,foot:23.4,head:27.4,arch:true,frame:.5,deep:1.5,pane:DARK,sill:false}],{bay:20})
    for(const u of W.four(T)){
      const g=W.look(u,r);both(s=>{for(const [y0,y1,d0,d1] of [[0,11,1.9,1.3],[11,20,1.3,.85],[20,top,.85,.6]]){const c=s*(r-.95),q=(e,o,y)=>W.put(g,c+e*1.35,o,y);m.quad(q(-1,d0,y0),q(1,d0,y0),q(1,d1,y1),q(-1,d1,y1),INK);both(e=>{const p=[q(e,0,y0),q(e,d0,y0),q(e,d1,y1),q(e,0,y1)];m.quad(...(e<0?p:p.reverse()),INK)});if(!y0)W.box(m,g,c-1.35,c+1.35,0,d0,-4,0,INK)}W.box(m,g,s*(r-.95)-1.35,s*(r-.95)+1.35,-.8,.62,top,top+1.5,INK);both(e=>W.box(m,g,s*(r-.95)+e*.95-.34,s*(r-.95)+e*.95+.34,-.6,.6,top+1.5,top+2.4,INK))})
      merlons(m,g,2*r-4.4,top+.5);pair(m,g,0,13.2,2.7);W.box(m,g,-r+2.3,r-2.3,0,.16,22.2,22.6,PALE);W.column(m.posts||m,...W.at2(g,0,-.6),.16,23.4,26.2,PALE,8);for(const k of [1.75,2.15])for(let i=0;i<12;i++){const t=i/12*Math.PI,v=(i+1)/12*Math.PI,q=(R,x)=>W.put(g,R*Math.cos(x),.12+(k-1.75)*.5,26.1+R*Math.sin(x));m.quad(q(k,t),q(k+.28,t),q(k+.28,v),q(k,v),PALE)}
      W.box(m,g,-.13,.13,0,.05,6,8,DARK)}
    W.cover(m,T,W.block(-r,r,-r,r),top,INK);if(side>0)W.clock(m,W.move(T,0,r+.06),0,19.6,1.75,PALE,[.42,.5,.42])
  }
  const g=W.move(f,M,38.4),w=9.8;W.root(m,g,w,0,INK);W.storey(m,g,w,0,12.2,INK,{w:3.5,foot:.9,head:10.9,arch:true,sill:false,frame:.45,deep:5,pane:null});W.cover(m,f,W.block(M-5,M+5,31,38.4),12.2,INK);W.box(m,g,-3.6,3.6,-5.6,-5,0,11.4,INK);const D=W.move(g,0,-4.95);for(let i=0;i<4;i++){const r=1.45+i*.42,o=i*.36,h=5.6;both(s=>W.column(m.posts||m,...W.at2(D,s*r,o+.1),.15,.9,h,PALE,8));for(let j=0;j<12;j++){const t=j/12*Math.PI,v=(j+1)/12*Math.PI,q=(R,x,b)=>W.put(D,R*Math.cos(x),b,h+R*Math.sin(x));m.quad(q(r-.2,t,o+.2),q(r+.24,t,o+.2),q(r+.24,v,o+.2),q(r-.2,v,o+.2),PALE);m.quad(q(r-.2,t,o-.16),q(r-.2,t,o+.2),q(r-.2,v,o+.2),q(r-.2,v,o-.16),PALE)}}W.box(m,D,-1.3,1.3,0,.1,.9,6.6,[.2,.14,.1]);for(let i=0;i<4;i++)W.box(m,g,-3.5,3.5,-5,1.4-i*.5,i?i*.22:-1,(i+1)*.22,PALE)
  // Above the porch: a small gallery, then the rose in its round arch.
  W.railing(m,W.move(g,0,0),w,13,PALE,{gap:w,high:1});const H=W.move(g,0,-1.6);W.storey(m,H,w,12.2,21.8,INK,{w:3.1,foot:13,head:21,arch:true,sill:false,frame:.4,deep:.9,pane:INK});W.cover(m,f,W.block(M-5,M+5,31,36.9),21.8,INK);merlons(m,H,w,22.3);const O=W.move(H,0,-.8);W.oculus(m,O,0,17.4,2.25,2.25,PALE,[.30,.30,.33],.4);for(let i=0;i<12;i++){const t=i/12*Math.PI*2;W.limb(m,W.put(O,.55*Math.cos(t),.2,17.4+.55*Math.sin(t)),W.put(O,1.7*Math.cos(t),.2,17.4+1.7*Math.sin(t)),.09,.09,PALE,5);const c=[1.95*Math.cos(t+.26),17.4+1.95*Math.sin(t+.26)];W.oculus(m,O,c[0],c[1],.18,.18,PALE,DARK,.1)}W.oculus(m,O,0,17.4,.4,.4,PALE,[.5,.3,.25],.16)
  // Nave, aisles and transept under tiles, with battlements.
  const wall=(pts,y0,y1,rows,o={})=>{W.walls(m,f,pts,y0,o.ink||INK,rows,{bay:6.2,...o});if(o.top!==false)W.around(f,pts,(q,l)=>l>3&&merlons(m,q,l,y1+.4,1.2))},row=(h,a,b,w=.5)=>[{y0:0,y1:h,w,foot:a,head:b,arch:true,deep:.8,frame:.3}]
  wall([[M-4.8,1],[M-4.8,31]],11,18.4,row(7.4,2.6,5.6));wall([[M+4.8,31],[M+4.8,1]],11,18.4,row(7.4,2.6,5.6));W.ridged(m,f,4.9,1,31,18.3,21.4,TILE,{a0:M,wall:INK,over:.05})
  wall([[-15.8,1],[-15.8,31]],0,11,row(11,4.2,7.8));wall([[9.2,31],[9.2,1]],0,11,row(11,4.2,7.8));W.slope(m,[W.put(f,-15.8,1,10.9),W.put(f,-15.8,31,10.9),W.put(f,M-4.8,31,13.4),W.put(f,M-4.8,1,13.4)],TILE);W.slope(m,[W.put(f,9.2,1,10.9),W.put(f,9.2,31,10.9),W.put(f,M+4.8,31,13.4),W.put(f,M+4.8,1,13.4)],TILE)
  for(const [a0,a1,s] of [[-24,M-5,-1],[M+5,17,1]]){const end=s<0?[[-24,-11],[-24,1]]:[[17,1],[17,-11]];wall([[a1,-11],[a0,-11]],0,18,row(18,8,13));wall([[a0,1],[a1,1]],0,18,row(18,12.6,15.6));W.walls(m,f,end,0,INK,[{y0:0,y1:18,w:1.1,foot:8,head:14,arch:true,frame:.4,deep:.8}],{bay:20});W.around(f,end,(q,l)=>{W.gableWall(m,q,[[-l/2,18],[l/2,18],[0,21.4]],INK,.7,.2);both(e=>W.support(m,q,e*(l/2-.9),1.8,[[7,1.6],[15,1]],-4,INK))})}
  W.ridged(m,{...W.move(f,0,-5),ux:-f.uz,uz:f.ux},6.1,-17,24,18,21.2,TILE,{over:.03})
  // The stump of the crossing tower that fell in 1755.
  W.walls(m,f,W.block(M-6,M+6,-11,1),18,INK,[{y0:0,y1:7,w:.9,foot:2,head:5.4,arch:true}],{bay:6});W.around(f,W.block(M-6,M+6,-11,1),(q,l)=>W.mould(m,q,[[-l/2,0],[l/2,0]],24.6,W.scaled(W.CORNICE,.4),PALE));W.slope(m,[W.put(f,M-6.5,-11.5,25.3),W.put(f,M+6.5,-11.5,25.3),W.put(f,M,-5,29)],TILE);W.slope(m,[W.put(f,M-6.5,1.5,25.3),W.put(f,M+6.5,1.5,25.3),W.put(f,M,-5,29)],TILE);both(s=>W.slope(m,[W.put(f,M+s*6.5,-11.5,25.3),W.put(f,M+s*6.5,1.5,25.3),W.put(f,M,-5,29)],TILE))
  // The Gothic walk around the choir with its chapels, higher choir in the middle.
  const half=(a0,a1,b0,b1,n=8)=>W.range(n+1,i=>{const t=i/n*Math.PI;return [(a0+a1)/2+(a1-a0)/2*Math.cos(t),b0-(b0-b1)*Math.sin(t)]});const out=[[15,-11],...half(-21,15,-22,-41.5,9),[-21,-11]];W.around(f,out,(q,l)=>{W.root(m,q,l,0,INK);W.storey(m,q,l,0,3,INK);W.lancets(m,q,-l/2+.9,l/2-.9,3,9.4,1,INK);both(e=>m.quad(...[[-.45,3],[.45,3],[.45,9.4],[-.45,9.4]].map(([x,y])=>W.put(q,e*(l/2-.45)+x,0,y)),INK));W.storey(m,q,l,9.4,10.4,INK);both(e=>W.support(m,q,e*(l/2-.5),1.1,[[5,1.5],[9,.9]],-4,INK));merlons(m,q,l,10.8,1.1)})
  const inner=[[4.6,-11],...half(M-8,M+8,-20,-31,7),[M-8,-11]];W.around(f,inner,(q,l)=>{W.storey(m,q,l,10,12.4,WHITE);W.storey(m,q,l,12.4,18.6,WHITE,{w:.9,foot:13.4,head:17,frame:.25});W.mould(m,q,[[-l/2,0],[l/2,0]],18,W.scaled(W.CORNICE,.45),PALE)});for(let i=0;i<out.length-1;i++){const p=out[i],q=out[i+1],k=v=>[M+(v[0]-M)*.5,v[1]<-20?-20+(v[1]+20)*.52:v[1]];W.slope(m,[W.put(f,...p,10.3),W.put(f,...q,10.3),W.put(f,...k(q),12.6),W.put(f,...k(p),12.6)],TILE)}for(let i=0;i<inner.length-1;i++)W.slope(m,[W.put(f,...inner[i],18.9),W.put(f,...inner[i+1],18.9),W.put(f,M,-18,23)],TILE);W.slope(m,[W.put(f,4.6,-11,18.9),W.put(f,M-8,-11,18.9),W.put(f,M,-18,23)],TILE)
  // The cloister behind the choir, open to the excavation in its court.
  const yard=[[13,-45],[13,-61],[-19,-61],[-24,-45]];W.around(f,yard,(q,l)=>{W.root(m,q,l,0,INK);W.storey(m,q,l,0,6.6,INK,{n:Math.round(l/5),w:.5,foot:3,head:5,arch:true});W.mould(m,q,[[-l/2,0],[l/2,0]],6.3,W.scaled(W.STRING,.5),PALE)})
  const court=[[-13,-46],[-13,-55.5],[7,-55.5],[7,-46]];W.around(f,court,(q,l)=>W.storey(m,q,l,0,6.6,INK,{n:Math.round(l/4.6),w:1.6,foot:.9,head:5.2,arch:true,sill:false,pane:DARK,deep:1}));for(const q of [[[-23,-45],[-19,-61],[-13,-55.5],[-13,-46]],[[-19,-61],[13,-61],[7,-55.5],[-13,-55.5]],[[13,-61],[13,-45],[7,-46],[7,-55.5]]])W.slope(m,q.map(([a,b],i)=>W.put(f,a,b,i<2?6.8:8)),TILE)
}
const at=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>a>=a0&&a<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  const TOWER=[['Towers','Türme'],['Battlements and narrow slits make the front look like a castle. It was built right after the Christians had taken the city in 1147.','Zinnen und schmale Schlitze lassen die Front wie eine Burg wirken. Sie entstand, gleich nachdem die Christen 1147 die Stadt erobert hatten.']]
  carve(k,se,{frame:back,glazed:true,parts:[
    [at(-20,-8.1,29.9,45,-9,40),...TOWER],[at(1.5,14,29.9,45,-9,40),...TOWER],
    [at(-8.1,1.5,30,45,12.2,30),['Rose window','Rosette'],['It was put together again from old fragments in the 1930s.','Sie wurde in den 1930er Jahren aus alten Bruchstücken wieder zusammengesetzt.']],
    [at(-8.1,1.5,30,45,-9,12.2),['Porch','Vorhalle'],['Four round arches, one inside the other, rest on columns with carved capitals.','Vier Rundbögen, einer im anderen, ruhen auf Säulen mit gemeißelten Kapitellen.']],
    [at(-30,30,-70,-43.5,-9,20),['Cloister','Kreuzgang'],['King Denis had it built about 1300. Excavations in its court found Roman, Visigothic and Moorish remains.','König Dionysius ließ ihn um 1300 bauen. Grabungen im Hof brachten römische, westgotische und maurische Reste ans Licht.']],
    [at(-30,30,-43.5,-11,-9,30),['Choir walk','Chorumgang'],['Built after the earthquakes of the 14th century, with a ring of chapels. The choir in the middle was renewed in the 18th century.','Nach den Erdbeben des 14. Jahrhunderts gebaut, mit einem Kranz von Kapellen. Der Chor in der Mitte wurde im 18. Jahrhundert erneuert.']],
    [at(-30,30,-11,31,-9,40),['Nave and transept','Langhaus und Querhaus'],['The lantern tower over the crossing collapsed in the earthquake of 1755. A low tiled roof took its place.','Der Vierungsturm stürzte beim Erdbeben von 1755 ein. An seine Stelle trat ein niedriges Ziegeldach.']]]})
}
export const castle=inTown({
  id:'sedelisboa',name:['Lisbon Cathedral','Kathedrale von Lissabon'],place:['Lisbon, Portugal','Lissabon, Portugal'],spot:[-9.1328,38.709818],zero:0,town,church,keep:[KEEP],paved:[[PLACE]],folk:[[-61.8,6.5,16,16]],reach:108,
  stages:[[2026,['Today','Heute'],['The cathedral after the restoration that ended in 1940, with the cloister behind the choir.','Die Kathedrale nach der bis 1940 dauernden Restaurierung, mit dem Kreuzgang hinter dem Chor.']]],
  home:[[0,11,0],292,16,110],mini:{view:[[0,11,0],292,12,82]},
  sights:[
    [['Front','Front'],[-34,13,4],267,10,78],
    [['Towers','Türme'],[-34,20,4],300,14,55],
    [['The other end','Die andere Seite'],[0,9,0],69,20,82],
    [['In the city','In der Stadt'],[0,7,0],204,32,165]],
  story:[
    ['Afonso Henriques, first king of Portugal, took Lisbon in 1147 with the help of crusaders and at once began the cathedral. Master Roberto planned it, and it was complete in the early 13th century.','Afonso Henriques, der erste König Portugals, nahm Lissabon 1147 mit Hilfe von Kreuzfahrern ein und begann sogleich die Kathedrale. Meister Roberto plante sie, im frühen 13. Jahrhundert war sie fertig.'],
    ['King Dinis added the cloister and Afonso IV a Gothic choir with a walk around it. Then the earthquake of 1755 brought down the choir, the roof of the nave, the south tower and the lantern.','König Dinis fügte den Kreuzgang hinzu, Afonso IV. einen gotischen Chor mit Umgang. Dann warf das Erdbeben von 1755 den Chor, das Dach des Schiffs, den Südturm und die Laterne um.'],
    ['Baroque repairs covered the old walls. In the early 20th century Augusto Fuschini and António do Couto Abreu took them away again and gave the church a medieval look. It was opened again in 1940.','Barocke Reparaturen verdeckten die alten Mauern. Im frühen 20. Jahrhundert nahmen Augusto Fuschini und António do Couto Abreu sie wieder weg und gaben der Kirche ein mittelalterliches Gesicht. 1940 wurde sie wieder eröffnet.']],
  themes:[['3',['High Middle Ages','Hochmittelalter']]],
  sources:[['Sé de Lisboa: History','https://www.sedelisboa.pt/history/?lang=en'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The church is drawn by hand after photographs: windows, doors, mouldings, columns and figures are built in the round. Outline and main heights follow OpenStreetMap; heights in between, ornament and figures are estimated. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Kirche ist von Hand nach Fotografien gezeichnet: Fenster, Türen, Gesimse, Säulen und Figuren sind plastisch gebaut. Umriss und Haupthöhen folgen OpenStreetMap; Höhen dazwischen, Schmuck und Figuren sind geschätzt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
