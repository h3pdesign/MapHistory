import town from './towns/hagiasophia.js'
import {carve} from './fromCity.js'
import {PLAIN,within} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// Hagia Sophia in Istanbul, drawn after photographs; outlines and main heights from OpenStreetMap. The middle of the dome is the zero point, b runs to
// the entrance in the north-west, a to the south-west, towards the square of Sultanahmet.
const {f,D,back}=axis(213),ROSE=[.79,.58,.50],PINK=[.84,.68,.60],STONE=[.70,.66,.58],PALE=[.83,.79,.71],BRICKS=[.72,.53,.45],LEAD=[.58,.62,.63],DARK=[.14,.13,.13],PANE=[.30,.34,.36]
const both=draw=>{draw(-1);draw(1)},LATTICE={frame:.22,deep:.45,sill:false}
const turned=(t,F=f)=>({...F,ux:F.ux*Math.cos(t)-F.uz*Math.sin(t),uz:F.uz*Math.cos(t)+F.ux*Math.sin(t)})
/** Part of a dome over an arc, seams of lead on it: r wide, h high, from the angle t0 to t1, counted from the direction of a over b. */
function shell(m,F,a,b,r,y,h,t0,t1,{n=14,ink=LEAD,rows=7,seam=true}={}){
  const P=(i,j,o=0)=>{const t=t0+(t1-t0)*i/n,e=j/rows*Math.PI/2,R=r*Math.cos(e)+o;return W.put(F,a+R*Math.cos(t),b+R*Math.sin(t),y+h*Math.sin(e)+o)}
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++)W.slope(m,j===rows-1?[P(i,j),P(i+1,j),P(i,j+1)]:[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],ink,0)
  if(seam)for(let i=0;i<=n;i++)for(let j=0;j<rows-1;j++){const u=P(i,j,.1),v=P(i,j+1,.1);W.limb(m.posts||m,u,v,.09,.09,ink,3)}
}
/** A wall around an arc with arched windows, one in each piece. */
function bend(m,F,a,b,r,y0,y1,t0,t1,n,ink,win){
  const pts=W.range(n+1,i=>{const t=t1+(t0-t1)*i/n;return [a+r*Math.cos(t),b+r*Math.sin(t)]});W.around(F,pts,(g,l)=>W.storey(m,g,l+.02,y0,y1,ink,win?{w:Math.min(win[0],l*.34),foot:win[1],head:win[2],arch:true,...LATTICE}:{}));return pts
}
const finial=(m,x,z,y,h)=>W.spun(m,x,z,y,[[.1*h,0],[.16*h,.12*h],[.05*h,.24*h],[.11*h,.38*h],[.04*h,.5*h],[.07*h,.62*h],[.015*h,1*h]],'gilt',8)
function church1(m){
  const O=W.move(f,0,0),{x,z}=O
  // Lower body: side aisles and galleries under flat lead, with rows of large windows.
  const body=[[-38,40],[36.5,40],[36.5,-37.5],[-38,-37.5],[-38,40]];W.around(f,body,(g,l)=>{W.storey(m,g,l,0,12,STONE,{n:Math.round(l/7),w:1.5,foot:4,head:9.4,arch:true,...LATTICE});W.storey(m,g,l,12,23.6,ROSE,{n:Math.round(l/6),w:1.6,foot:14.4,head:20.6,arch:true,...LATTICE})});W.mould(m,f,body,11.6,W.scaled(W.STRING,.6),PALE);W.mould(m,f,body,23,W.scaled(W.STRING,.8),PALE);W.cover(m,f,body,23.7,LEAD);W.box(m,f,-37.6,36.1,-37.1,39.6,23.4,24.4,LEAD)
  // Low domes of lead over the galleries.
  for(const a of [-29.5,29])for(const b of [-29,30]){bend(m,f,a,b,5.6,24,26.2,0,W.tau,12,ROSE,[.5,24.6,25.8]);shell(m,f,a,b,5.9,26,3.2,0,W.tau,{n:16,rows:5})}for(const a of [-29.5,29])shell(m,f,a,1.5,6.6,24.2,2.8,0,W.tau,{n:16,rows:5})
  // The square under the dome. To the sides a wall full of windows stands deep under a wide arch; before its ends rise the four great supports.
  both(s=>{const T=s>0?f:turned(Math.PI),g=W.look(T,20.6,s*1.5),c=(a,b)=>s>0?[a,b+1.5]:[a,b-1.5]
    const R=10.6,top=36.6,arch=W.range(17,i=>{const t=i/16*Math.PI;return [R*Math.cos(t),top-R+R*Math.sin(t)]})
    W.storey(m,g,R*2+.4,23.6,31,ROSE,{n:7,w:.85,foot:26.4,head:30.2,arch:true,...LATTICE});W.mixed(m,W.move(g,0,-.01),R*2+.4,31,37,ROSE,[-5.4,-2.7,0,2.7,5.4].map(a=>({a,w:a?.8:1,foot:32,head:a?Math.abs(a)>3?33.8:35:35.6,arch:true,...LATTICE})))
    // The arch before it, three metres thick.
    const q=W.move(g,0,3.2),P=(p,o)=>W.put(q,p[0],o,p[1]);for(let i=0;i<16;i++){const [u,v]=[arch[i],arch[i+1]],U=[u[0],41],V=[v[0],41];m.quad(P(u,0),P(U,0),P(V,0),P(v,0),PINK);m.quad(P(u,-3.4),P(u,0),P(v,0),P(v,-3.4),ROSE);const k=(p,d)=>[p[0]*d,top-R+(p[1]-top+R)*d];m.quad(P(u,.12),P(k(u,1.1),.12),P(k(v,1.1),.12),P(v,.12),ROSE)}W.box(m,q,-R-9.5,-R,-3.4,0,23.6,41,PINK);W.box(m,q,R,R+9.5,-3.4,0,23.6,41,PINK);both(e=>m.quad(...(e>0?[P([R,23.6],0),P([R,23.6],-3.4),P([R,top-R],-3.4),P([R,top-R],0)]:[P([-R,23.6],-3.4),P([-R,23.6],0),P([-R,top-R],0),P([-R,top-R],-3.4)]),ROSE))
    both(e=>{const Q=W.move(g,e*15,9.6);W.box(m,Q,-4.1,4.1,-6.6,6.6,23.4,36.4,PINK);W.box(m,Q,-4.1,4.1,-6.6,1.5,36.4,39,PINK);for(const y of [27,31])W.box(m,Q,-.35,.35,6.6,6.64,y,y+1.6,DARK);W.slope(m,[W.put(Q,-4.3,6.8,36.3),W.put(Q,4.3,6.8,36.3),W.put(Q,4.3,1.4,39.2),W.put(Q,-4.3,1.4,39.2)],LEAD,0)
      // A round head with a rosette on top of each support.
      const n=10,H=(i,o)=>{const t=i/n*Math.PI;return W.put(Q,3.1*Math.cos(t),o,39+3.1*Math.sin(t))};W.box(m,Q,-3.1,3.1,-3.4,1.5,38.6,39,PINK);for(let i=0;i<n;i++){m.tri(W.put(Q,0,1.5,39),H(i,1.5),H(i+1,1.5),PINK);m.tri(W.put(Q,0,-3.4,39),H(i+1,-3.4),H(i,-3.4),PINK);m.quad(H(i,1.5),H(i,-3.4),H(i+1,-3.4),H(i+1,1.5),PALE)}W.oculus(m,W.move(Q,0,1.55),0,39.9,1.1,1.1,PALE,STONE,.3)})
  })
  W.box(m,f,-20,20,-18,21,23.6,38,PINK);W.box(m,f,-23.4,23.4,-18,21,37.4,40.2,PINK);both(s=>both(e=>W.box(m,f,Math.min(s*19,s*23.4),Math.max(s*19,s*23.4),e>0?19.5:-18,e>0?21:-16.4,23.6,38,PINK)));W.mould(m,f,[[-23.8,21],[23.8,21],[23.8,-18],[-23.8,-18],[-23.8,21]],40,W.scaled(W.CORNICE,.6),PALE);W.cover(m,f,[[-23.8,21],[23.8,21],[23.8,-18],[-23.8,-18],[-23.8,21]],41.2,LEAD)
  // Half domes before and behind, each with smaller ones at its sides; the apse looks to the south-east.
  both(s=>{const F=s>0?f:turned(Math.PI),b0=s>0?20:17;bend(m,F,0,b0,16.2,23.6,31,0,Math.PI,13,ROSE,[.95,26.6,30.2]);W.mould(m,F,W.range(14,i=>{const t=Math.PI*(1-i/13);return [16.2*Math.cos(t),b0+16.2*Math.sin(t)]}),30.4,W.scaled(W.CORNICE,.5),PALE);shell(m,F,0,b0,16.7,31.4,8.3,0,Math.PI,{n:22,rows:8})
    both(e=>{const t=e>0?.35:Math.PI-.35,a=13.4*Math.cos(t),b=b0+7.8;bend(m,F,a,b,6.6,23.6,26.6,e>0?-1.1:1.1,e>0?2.2:4.2,7,ROSE,[.7,24.4,26]);shell(m,F,a,b,7,26.5,4,0,W.tau,{n:16,rows:5})})})
  const A=turned(Math.PI);bend(m,A,0,36.5,7.4,0,27,-Math.PI/2,Math.PI*1.5,10,ROSE,[1.3,15.6,20.6]);bend(m,A,0,36.5,7.5,0,12,-Math.PI/2,Math.PI*1.5,10,STONE,[1.1,5,9.6]);shell(m,A,0,36.5,7.8,27,5,0,W.tau,{n:20,rows:5})
  // The great dome on forty windows between short supports.
  W.spun(m,x,z,0,[[19.4,41.1],[19.4,41.9],[18.9,42]],PALE,40);W.compass(O,40,u=>{W.storey(m,W.look(u,16.9),2*16.9*Math.tan(Math.PI/40)+.02,41.6,46.6,PALE,{w:.72,foot:42.4,head:45.8,arch:true,...LATTICE,deep:.6});const g=W.look(turned(Math.PI/40,u),16.8);W.box(m,g,-.52,.52,0,2.1,41.6,45,LEAD);m.quad(W.put(g,-.56,2.15,45),W.put(g,.56,2.15,45),W.put(g,.56,.1,46.7),W.put(g,-.56,.1,46.7),LEAD);both(e=>m.tri(...(e>0?[W.put(g,.52,2.1,45),W.put(g,.52,0,45),W.put(g,.52,0,46.7)]:[W.put(g,-.52,0,45),W.put(g,-.52,2.1,45),W.put(g,-.52,0,46.7)]),LEAD))});W.spun(m,x,z,46.4,[[17,0],[17.7,.3],[17.7,.6],[17,.7]],LEAD,40)
  const cup=W.range(11,i=>{const e=i/10*Math.PI/2;return [17.1*Math.cos(e)**.96+.02,8.9*Math.sin(e)]});W.vault(m,x,z,47,cup,LEAD,80);W.compass(O,40,u=>W.rib(m,u,47,cup.slice(0,9),.07,[.66,.70,.71],.14));finial(m,x,z,55.6,5)
  // Porches: the inner hall of two storeys and the low outer one, with the supports of later times before it.
  const hall=[[-38,51],[36.5,51],[36.5,39],[-38,39],[-38,51]];W.around(f,hall,(g,l)=>{if(l<20){W.storey(m,g,l,0,22,ROSE,{w:1.5,foot:13,head:18,arch:true,...LATTICE});return}W.storey(m,g,l,0,9,STONE);W.storey(m,g,l,9,20.6,ROSE,{n:9,w:1.9,foot:12.2,head:18.2,arch:true,...LATTICE})});W.mould(m,f,hall,20,W.scaled(W.STRING,.8),PALE);{const q=(a,b,y)=>W.put(f,a,b,y);W.slope(m,[q(-38.6,51.6,20.6),q(37.1,51.6,20.6),q(37.1,40,24),q(-38.6,40,24)],LEAD,0)}
  const low=[[-36.5,58],[29,58],[29,51],[-36.5,51],[-36.5,58]];W.around(f,low,(g,l)=>W.storey(m,g,l,0,8,STONE,l>20?{n:9,w:1.25,foot:1,head:5.6,arch:true,frame:.3,pane:[.24,.19,.15],sill:false,deep:.8}:{}));{const q=(a,b,y)=>W.put(f,a,b,y);W.slope(m,[q(-37,58.6,7.8),q(29.5,58.6,7.8),q(29.5,51,9.4),q(-37,51,9.4)],LEAD,0)}
  for(const a of [-27,-12.5,-5,2,9,23.3]){W.box(m,f,a-1.2,a+1.2,51,62.4,0,7,STONE);const q=(s,b,y)=>W.put(f,a+s*1.2,b,y);m.quad(q(-1,62.4,7),q(1,62.4,7),q(1,51,12.6),q(-1,51,12.6),PALE);m.tri(q(1,62.4,7),q(1,51,7),q(1,51,12.6),STONE);m.tri(q(-1,51,7),q(-1,62.4,7),q(-1,51,12.6),STONE)}
  for(const [a0,a1] of [[-41,-26]]){W.box(m,f,a0,a1,58,71,0,9,STONE,LEAD);W.mould(m,f,W.block(a0,a1,58,71),8.4,W.scaled(W.STRING,.7),PALE)}
  // Heavy supports of stone that lean against the sides and the east end.
  const prop=(T,a,b,w,l,h)=>{W.box(m,T,a-2,a+2,b-w/2,b+w/2,0,h,STONE);const q=(x,s,y)=>W.put(T,a+x,b+s*w/2,y);for(const s of [-1,1]){const k=[q(1.9,s,0),q(l,s,0),q(l*.55,s,h*.75),q(1.9,s,h)];m.quad(...(s>0?k.reverse():k),STONE)}m.quad(q(l,1,0),q(l,-1,0),q(l*.55,-1,h*.75),q(l*.55,1,h*.75),PALE);m.quad(q(l*.55,1,h*.75),q(l*.55,-1,h*.75),q(1.9,-1,h),q(1.9,1,h),PALE)}
  for(const [b,w,l,h] of [[16.5,8,12,20],[3,7.5,10,16],[-13,8.5,11,20],[-31,9,11.5,19]])prop(f,36,b,w,l,h);for(const [b,w,l,h] of [[-16,8.6,12,20],[2,8.6,11,18],[14.6,9,16,22],[-37,7,10,17]])prop(turned(Math.PI),37.6,b,w,l,h);for(const [b,w,l,h] of [[-14,8,13,20],[17,8,12,20]])prop(turned(-Math.PI/2),37,b,w,l,h)
}
function minarets(m){
  // Two wide ones of stone in the west, one of brick in the south, a slender one in the east.
  const thick=(a,b,base,ink,r,top,tip,n,y0)=>{const M=W.move(f,a,b),{x,z}=M;W.box(m,M,-base,base,-base,base,0,y0,STONE);W.mould(m,M,W.block(-base,base,-base,base),y0-.9,W.scaled(W.STRING,.7),PALE);const P=[[-1,1],[1,1],[1,-1],[-1,-1]],ring=W.range(n,i=>{const t=Math.PI*.75-i/n*W.tau;return [r*1.08*Math.cos(t),r*1.08*Math.sin(t)]}),h=y0+9;for(let k=0;k<4;k++)for(let i=0;i<n/4;i++){const u=ring[(k*n/4+i)%n],v=ring[(k*n/4+i+1)%n],e=(s)=>[P[k][0]+(P[(k+1)%4][0]-P[k][0])*s,P[k][1]+(P[(k+1)%4][1]-P[k][1])*s].map(c=>c*base*.94),U=e(i/(n/4)),V=e((i+1)/(n/4));m.quad(W.put(M,...U,y0),W.put(M,...V,y0),W.put(M,...v,h),W.put(M,...u,h),STONE)}
    W.spun(m,x,z,h,[[r*1.08,0],[r*1.16,.2],[r*1.16,.6],[r,.8],[r*.97,top-h-3.2],[r*1.1,top-h-3],[r*1.18,top-h-2.2],[r*1.34,top-h-1.4],[r*1.52,top-h-.6],[r*1.52,top-h]],ink,n);W.compass(M,n,u=>{W.box(m,W.look(u,r*1.5),-r*1.5*Math.tan(Math.PI/n),r*1.5*Math.tan(Math.PI/n),-.14,0,top,top+1.15,PALE)});W.spun(m,x,z,top,[[r*.72,0],[r*.72,(tip-top)*.36],[r*.86,(tip-top)*.38],[r*.86,(tip-top)*.41]],ink,n);W.box(m,W.look(turned(.4,M),r*.72),-.4,.4,-.1,.04,top+.1,top+2.1,DARK)
    W.spun(m,x,z,top+(tip-top)*.41,[[r*.92,0],[r*.5,(tip-top)*.3],[.06,(tip-top)*.59]],[.42,.47,.52],n);finial(m,x,z,tip-.4,3.4);if(ink!==BRICKS)W.compass(M,n,u=>W.box(m.posts||m,W.look(u,r*.99),-.09,.09,0,.14,h+1,top-3.2,PALE),Math.PI/n)}
  thick(32.6,54.5,3.6,PALE,2.35,51,70,16,31);thick(-39.6,54.8,3.6,PALE,2.35,51,70,16,31);thick(33,-42.4,4,BRICKS,2.1,50,70,16,22);thick(-39.6,-51.6,3.6,PALE,1.6,50,69,16,24)
}
function tombs(m){
  // Burial houses of sultans and princes, and the baptistery of the 6th century.
  const tomb=(a,b,r,h,ink,door,n=8)=>{const T=W.move(f,a,b),{x,z}=T,S=2*r*Math.tan(Math.PI/n);W.compass(T,n,(u,i)=>{const g=W.look(u,r);W.storey(m,g,S+.02,0,h*.5,ink,i===door?{w:1,foot:.2,head:3.6,arch:true,frame:.4,sill:false,pane:[.3,.22,.16]}:{w:.75,foot:1.8,head:4.4,frame:.25,pane:PANE,deep:.4});W.storey(m,g,S+.02,h*.5,h,ink,{w:.8,foot:h*.58,head:h*.86,arch:true,...LATTICE});both(e=>W.box(m,g,e*S/2-.25,e*S/2+.25,0,.2,0,h,PALE))},0);W.spun(m,x,z,h-.5,[[r*1.06,0],[r*1.16,.5],[r*1.16,.9],[r*.98,1]],PALE,n);W.spun(m,x,z,h+.3,[[r*.95,0],[r*.95,1.8],[r,2]],ink,24);shell(m,T,0,0,r*1,h+2.2,r*.72,0,W.tau,{n:24,rows:6});finial(m,x,z,h+2.1+r*.72,2.6)}
  tomb(75.6,-11.5,7.4,11,PALE,5);tomb(89,6.5,7.9,12,PALE,5);tomb(82,-33,8.3,12,PALE,5);tomb(54,29,7.6,9.6,PINK,0)
  // The fountain for washing, with a wide roof on eight arches.
  const B=W.move(f,64,60),{x,z}=B;W.compass(B,8,u=>{const g=W.look(u,4.6),S=2*4.6*Math.tan(Math.PI/8);both(e=>W.column(m.posts||m,...W.at2(g,e*S/2,0),.24,.5,4.2,PALE,10));W.storey(m,g,S,4,6.4,PALE);W.box(m,g,-S/2,S/2,-.3,.1,4,4.4,PALE)});W.spun(m,x,z,0,[[6.4,0],[6.4,.25],[5.7,.3],[5.7,.5],[.1,.52]],PALE,8);W.spun(m,x,z,.5,[[2.4,0],[2.4,2],[1.9,2.3]],[.72,.62,.34],16);W.spun(m,x,z,5.9,[[4.6,.05],[8.2,0],[8.2,.3],[4.2,2.2]],LEAD,8);shell(m,B,0,0,4.2,8,2.6,0,W.tau,{n:16,rows:5});finial(m,x,z,10.4,1.8)
}
export function church(k){
  const parts=[
    [(a,b,y)=>Math.hypot(a,b)<20.4&&y>41.5,['Great dome','Große Kuppel'],['About 31 metres wide, it seems to float on a ring of forty windows. The first dome fell in 558; the new one, finished in 562, rose higher.','Rund 31 Meter weit, scheint sie auf einem Ring von vierzig Fenstern zu schweben. Die erste Kuppel stürzte 558 ein; die neue, 562 vollendet, wurde höher.']],
    [(a,b,y)=>[[32.6,54.5],[-39.6,54.8],[33,-42.4],[-39.6,-51.6]].some(([u,v])=>Math.abs(a-u)<5&&Math.abs(b-v)<5&&(y>24||Math.hypot(a-u,b-v)<4.2)),['Minarets','Minarette'],['Added after the Ottomans took the city in 1453. Each of the four looks a little different.','Nach der Eroberung der Stadt durch die Osmanen 1453 angefügt. Jedes der vier sieht etwas anders aus.']],
    [(a,b)=>a>64&&b<30||Math.hypot(a-54,b-29)<9,['Tombs','Grabbauten'],['Sultans and their families lie buried beside the mosque. The building nearest to the church was once its baptistery.','Sultane und ihre Familien liegen neben der Moschee begraben. Der Bau direkt neben der Kirche war einst ihre Taufkapelle.']],
    [(a,b)=>Math.hypot(a-64,b-60)<9,['Fountain','Brunnen'],['Worshippers wash here before prayer.','Hier waschen sich die Gläubigen vor dem Gebet.']],
    [(a,b,y)=>y>30.8&&Math.abs(a)<19&&Math.abs(b)>17,['Half domes','Halbkuppeln'],['They carry the thrust of the great dome to the front and the back and make the inside one long, open hall.','Sie leiten den Schub der großen Kuppel nach vorn und hinten ab und machen das Innere zu einem langen, offenen Saal.']],
    [(a,b,y)=>y>23.5&&Math.abs(a)>17&&Math.abs(b-1.5)<20,['Great arches and supports','Große Bögen und Stützpfeiler'],['Four arches carry the dome. To the sides their thrust meets these towers of masonry.','Vier Bögen tragen die Kuppel. An den Seiten trifft ihr Schub auf diese Türme aus Mauerwerk.']],
    [(a,b)=>b>39,['Entrance halls','Vorhallen'],['Two halls, one behind the other, lead to nine doors. The middle one was kept for the emperor.','Zwei Hallen hintereinander führen zu neun Türen. Die mittlere war dem Kaiser vorbehalten.']],
    [()=>true,['Aisles and galleries','Seitenschiffe und Emporen'],['Two storeys run around the great hall. Supports outside were added again and again to hold the walls.','Zwei Geschosse laufen um den großen Saal. Immer wieder kamen außen Stützen hinzu, um die Mauern zu halten.']]]
  carve(k,m=>{church1(m);minarets(m);tombs(m)},{frame:back,wall:PLAIN,parts})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-56,-54],[-56,30],[-46,44],[-46,73],[-24,73],[-24,64],[38,64],[38,50],[62,40],[64,22],[50,16],[50,-36],[40,-48],[14,-50],[-30,-50],[-34,-58]],[[65,-22],[84,-24],[98,0],[98,16],[78,16],[66,-4]],W.range(8,i=>[82+11*Math.cos(i/8*W.tau),-33+11*Math.sin(i/8*W.tau)]),W.range(8,i=>[64+10*Math.cos(i/8*W.tau),60+10*Math.sin(i/8*W.tau)])].map(ground)
const PLACE=ground([[-62,-60],[-62,34],[-50,76],[-20,78],[40,70],[78,72],[78,46],[104,20],[104,-44],[72,-50],[44,-56],[10,-58]]),[FX,FZ]=D(66,46)
export const castle=inTown({
  id:'hagiasophia',name:['Hagia Sophia, Istanbul','Hagia Sophia in Istanbul'],place:['Istanbul, Turkey','Istanbul, Türkei'],spot:[28.980059,41.00852],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#a49d90']],folk:[[FX,FZ,14,24]],reach:150,sun:[235,38],
  // The park between the church and the Blue Mosque, and the garden around the walls; trees where no house or street is.
  more(k,{tree,data}){
    const {roll}=k,street=(x,z)=>data.streets.some(([w,l])=>l.some(([u,v],i)=>{const q=l[i+1];if(!q)return false;const [p,r]=[q[0]-u,q[1]-v],t=Math.max(0,Math.min(1,((x-u)*p+(z-v)*r)/(p*p+r*r||1)));return Math.hypot(x-u-t*p,z-v-t*r)<w/2+2}))
    const free=(x,z)=>data.dry(x,z)&&!street(x,z)&&!KEEP.some(r=>within(r,x,z))&&!data.houses.some(({rings:[r]})=>Math.hypot(r[0][0]-x,r[0][1]-z)<70&&(within(r,x,z)||r.some(([u,v])=>Math.hypot(u-x,v-z)<4)))
    for(const [a0,a1,b0,b1,n] of [[100,210,-70,90,130],[50,100,-60,70,26],[-75,-50,-60,70,16]])for(let i=0;i<n;i++){const a=a0+(a1-a0)*roll(),b=b0+(b1-b0)*roll(),[x,z]=D(a,b);if(Math.hypot(a-66,b-46)>15&&Math.abs(b-10-(a-100)*.1)>7&&free(x,z))tree(x,z,{h:7+roll()*6,kind:'round'})}
  },
  stages:[[2026,['Today','Heute'],['Emperor Justinian’s church of 537 with the minarets, tombs and supports of the Ottoman time.','Die Kirche Kaiser Justinians von 537 mit den Minaretten, Grabbauten und Stützpfeilern der osmanischen Zeit.']]],
  home:[[0,24,0],196,17,235],mini:{view:[[0,22,0],196,16,225]},
  sights:[
    [['From the square','Vom Platz'],[0,26,0],210,10,165],
    [['Dome and half domes','Kuppel und Halbkuppeln'],[0,40,0],255,28,110],
    [['Entrance side','Eingangsseite'],[0,24,0],312,14,170],
    [['Apse','Apsis'],[0,24,0],112,16,165],
    [['In the city','In der Stadt'],[0,16,0],180,36,330]],
  story:[
    ['Two earlier churches stood here. The first was dedicated in 360 and destroyed in riots in 404, the second burned in the Nika revolt of 532. Emperor Justinian I then ordered a third, larger than all others.','Hier standen zwei ältere Kirchen. Die erste wurde 360 geweiht und 404 bei Unruhen zerstört, die zweite brannte 532 im Nika-Aufstand ab. Kaiser Justinian I. befahl dann eine dritte, größer als alle anderen.'],
    ['Anthemios of Tralles and Isidoros of Miletos built it in less than six years. It was opened on 27 December 537. Walls shone with coloured marble, and a great cross looked down from the gold of the dome.','Anthemios von Tralles und Isidor von Milet bauten sie in weniger als sechs Jahren. Am 27. Dezember 537 wurde sie eröffnet. Die Wände glänzten von farbigem Marmor, und aus dem Gold der Kuppel blickte ein großes Kreuz herab.'],
    ['In 1453 Mehmed II took Constantinople and made the church a mosque. In 1934 it became a museum; since 2020 it has been a mosque again.','1453 eroberte Mehmed II. Konstantinopel und machte die Kirche zur Moschee. 1934 wurde sie ein Museum; seit 2020 ist sie wieder eine Moschee.']],
  themes:[['B',['Byzantine Empire','Byzantinisches Reich']]],
  sources:[['Museums of Türkiye: Hagia Sophia','https://muze.gen.tr/muze-detay/ayasofya'],['The Metropolitan Museum of Art: Hagia Sophia, 532–37','https://www.metmuseum.org/essays/hagia-sophia-532-37'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The building is drawn by hand after photographs. Outlines and main heights follow OpenStreetMap; heights in between come by scale from photographs. The many small additions of later centuries are simplified. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Der Bau ist von Hand nach Fotografien gezeichnet. Umrisse und Haupthöhen folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien geschätzt. Die vielen kleinen Anbauten späterer Jahrhunderte sind vereinfacht. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
