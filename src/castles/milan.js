import town from './towns/milan.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'
import {plain} from './gothicBody.js'

// Milan Cathedral, drawn after photographs; outline, piers, lantern tower and main heights come from OpenStreetMap. b runs to the west front, a to the south.
const {f,D,back}=axis(180.5),INK=[.81,.765,.72],PALE=[.90,.87,.83],ROOF=[.80,.78,.75],DARK=[.17,.16,.16],BRONZE=[.27,.25,.20],both=draw=>{draw(-1);draw(1)},{put}=W
/** An outline of one half, from the front to the east end, closed by its mirror image. */
const mirror=L=>[...L,...L.map(([a,b])=>[-a,b]).reverse()]
/** One of the many spires: a shaft with a house for a figure, a slender point and a saint on top. */
const spire=(m,a,b,y,tip,w=.85,rich=true)=>{const p=m.posts||m,c=W.move(f,a,b),h=tip-y;W.box(m,c,-w,w,-w,w,y-6,y+h*.2,INK);for(const u of W.four(c)){const g=W.look(u,w);p.tri(put(g,-w,.05,y+h*.2),put(g,w,.05,y+h*.2),put(g,0,.05,y+h*.3),PALE)}if(rich)for(const u of W.four(c))W.pinnacle(m,u,w*.9,w*.9,w*.24,y,y+h*.16,y+h*.34,PALE,false)
  W.spun(p,c.x,c.z,y,[[w*.72,h*.2],[w*.5,h*.48],[w*.68,h*.49],[w*.66,h*.52],[w*.42,h*.54],[w*.16,h*.86],[w*.42,h*.875],[w*.34,h*.9]],PALE,8);for(let i=0;i<4;i++)for(const u of W.four(c)){const r=w*(.62-.13*i);W.box(p,W.move(u,r,0),-.1,.16,-.1,.1,y+h*(.3+.13*i),y+h*(.33+.13*i),PALE)}W.figure(m,c,0,0,y+h*.9,Math.max(1.5,h*.1),PALE)}
/** The crown along every wall: pointed arches that stand open against the sky. */
const crown=(m,g,l,y,high=2.8)=>{const p=m.posts||m,n=Math.max(1,Math.round(l/1.7)),c=l/n;W.box(m,g,-l/2,l/2,-.4,.25,y-.5,y,PALE);for(let i=0;i<=n;i++)W.box(p,g,-l/2+c*i-.1,-l/2+c*i+.1,-.16,.08,y,y+high*.62,PALE);for(let i=0;i<n;i++){const a=-l/2+c*(i+.5);for(const s of [-1,1])for(const o of [.06,-.16]){const q=[put(g,a+s*c/2,o,y+high*.48),put(g,a,o,y+high*.84),put(g,a,o,y+high),put(g,a+s*c/2,o,y+high*.62)];p.quad(...(s*(o>0?1:-1)<0?q:q.reverse()),PALE)}W.box(p,g,a-.09,a+.09,-.12,.06,y+high,y+high*1.3,PALE)}}
/** Blind arches below the crown. */
const comb=(m,g,l,y0,y1)=>{const n=Math.round(l/1.3);for(let i=0;i<=n;i++)W.box(m.posts||m,g,-l/2+l*i/n-.09,-l/2+l*i/n+.09,0,.16,y0,y1,PALE);W.box(m,g,-l/2,l/2,0,.22,y1-.3,y1,PALE)}
const LOW=31.5,MID=39.5,TOP=47.5
/** The high piers of the outside, with figures on brackets one above the other. */
const pier=(m,g,a,wide,out,top=LOW,figures=true)=>{W.support(m,g,a,wide,[[5.5,out+.5],[5.9,out+.3],[17,out],[26,out*.86],[top,out*.72]],-5,INK);const p=m.posts||m;for(const e of [-1,0,1])W.box(p,g,a+e*wide*.38-.09,a+e*wide*.38+.09,0,out*.86+.14,6,25.6,PALE);if(figures)for(const y of [8.5,14.5,21])W.figure(m,g,a,out+.35,y,2.2,PALE);for(const y of [13.4,20])W.box(p,g,a-wide*.5,a+wide*.5,0,out+.5,y,y+.4,PALE)}
function outside(m){
  const L=mirror([[30.7,75],[30.7,-2.3],[38.2,-2.3],[41,-5],[41,-15.1],[44.4,-19.2],[44.4,-27.4],[41,-31.5],[41,-42],[38.2,-44.7],[30.7,-44.7],[30.7,-63.6],[22.6,-63.6],[9.3,-76.4]])
  W.cover(m,f,[...L,L[0]],LOW+.1,ROOF);const N=L.length;
  for(let i=0;i<N-1;i++)W.around(f,[L[i],L[i+1]],(g,l)=>{
    W.root(m,g,l,0,INK);const long=l>60,great=l>17.5&&l<20.5&&Math.min(L[i][1],L[i+1][1])<-70,n=great?1:long?8:Math.max(1,Math.round(l/10)),c=l/n,w=great?5.8:Math.min(2.6,l*.3)
    W.mould(m,g,[[-l/2,0],[l/2,0]],3.6,W.scaled(W.CORNICE,.7),PALE);W.mould(m,g,[[-l/2,0],[l/2,0]],1,W.scaled(W.STRING,.8),PALE);comb(m,g,l,27.4,LOW-.5);crown(m,g,l,LOW)
    for(let k=0;k<n;k++){const a=-l/2+c*(k+.5);plain(m,g,a-c/2,a-w,0,LOW,INK);plain(m,g,a+w,a+c/2,0,LOW,INK);plain(m,g,a-w,a+w,0,5.6,INK);W.lancets(m,g,a-w,a+w,5.6,26.2,1,INK);plain(m,g,a-w,a+w,26.2,LOW,INK);if(great)for(const s of [-1,1])W.figure(m,g,a+s*7.2,.5,15,2.4,PALE)}
    if(long)for(let k=1;k<n;k++)pier(m,g,-l/2+c*k,2.5,2.2)
  })
  // Piers and spires at the corners.
  both(s=>{for(const [a,b,t,w] of [[41,-4,52,1.05],[43.6,-18.4,54,.95],[43.6,-28.2,54,.95],[41,-43,52,1.05],[30.7,-54,51,.95],[30.7,-64,51,1],[22.6,-64.4,54,1],[9.8,-77,56,1.05]]){const c=W.move(f,s*a,b);W.spun(m,c.x,c.z,-5,[[2.1,0],[2.1,9],[1.75,9.4],[1.75,29],[1.45,30],[1.45,LOW+5]],INK,8);for(const y of [8,15,22])W.compass(c,4,u=>W.figure(m,u,1.8,0,y,2.1,PALE),Math.PI/4);spire(m,s*a,b,LOW+2,t,w)}
    for(let k=1;k<8;k++){const b=75-77.3*k/8;spire(m,s*31.6,b,LOW+1,50,.85)}})
}
/** The inner aisles and the nave rise in steps above the outer aisles; flying buttresses like stairs join them. */
function inside(m){
  const wall=(P,y0,y1,w,n0=0)=>{for(let i=0;i<P.length-1;i++)W.around(f,[P[i],P[i+1]],(g,l)=>{const n=n0||Math.max(1,Math.round(l/9.7)),c=l/n;comb(m,g,l,y1-1.9,y1-.4);crown(m,g,l,y1);for(let k=0;k<n;k++){const a=-l/2+c*(k+.5);plain(m,g,a-c/2,a-w,y0,y1,INK);plain(m,g,a+w,a+c/2,y0,y1,INK);plain(m,g,a-w,a+w,y0,y0+1.4,INK);W.lancets(m,g,a-w,a+w,y0+1.4,y1-2.1,1,INK);plain(m,g,a-w,a+w,y1-2.1,y1,INK)}})}
  both(s=>{const at=L=>s>0?L:L.map(([a,b])=>[-a,b]).reverse()
    wall(at([[20.2,74.4],[20.2,-11.6]]),LOW-.3,MID,1.5,9);wall(at([[20.2,-34.9],[20.2,-60],[9,-72]]),LOW-.3,MID,1.5)
    wall(at([[10.2,74.4],[10.2,-11.6]]),MID-.3,TOP,1.3,9);wall(at([[10.2,-11.6],[41,-11.6],[41,-34.8],[10.2,-34.8]]),LOW-.3,TOP,1.6);wall(at([[10.2,-34.8],[10.2,-64.3],[5.6,-70.4]]),MID-.3,TOP,1.3)})
  wall([[9,-72],[-9,-72]],LOW-.3,MID,2);wall([[5.6,-70.4],[-5.6,-70.4]],MID-.3,TOP,1.6)
  both(s=>{W.cover(m,f,[[s*10,74.4],[s*20.2,74.4],[s*20.2,-11.6],[s*10,-11.6],[s*10,74.4]],MID+.1,ROOF);W.cover(m,f,[[0,-34.9],[s*20.2,-34.9],[s*20.2,-60],[s*9,-72],[0,-72],[0,-34.9]],MID+.1,ROOF);
    const X={...W.move(f,0,-23.2),ux:-f.uz*s,uz:f.ux*s};W.ridged(m,X,11.6,8,41,TOP,TOP+3.6,ROOF,{kind:0,wall:INK,over:0})
    for(let k=1;k<8;k++){const b=75-77.3*k/8;spire(m,s*20.2,b,MID+1,57,.72,false);spire(m,s*10.2,b,TOP+1,65,.75,false)
      for(const [a0,a1,y0,y1] of [[20.2,31,MID-2.6,LOW+3.4],[10.2,20.2,TOP-2.6,MID+3.2]]){W.flyer(m,f,[s*a0,b,y0],[s*a1,b,y1],.55,PALE,.9);for(let i=1;i<7;i++){const t=i/7,q=put(f,s*(a0+(a1-a0)*t),b,y0+(y1-y0)*t);W.spun(m.posts||m,q[0],q[2],q[1]+.3,[[.1,0],[.24,.35],[.05,1]],PALE,4)}}}
    for(const [a,b,t] of [[41,-11.6,60],[41,-34.8,60],[30,-11.6,62],[30,-34.8,62],[20,-11.6,64],[20,-34.8,64],[10.2,-46,64],[10.2,-56,64],[10.2,-64.3,64],[5.6,-70.4,64]])spire(m,s*a,b,TOP+1,t,.75,false);for(const [a,b] of [[20.2,-46],[20.2,-58],[14.6,-66],[9,-72]])spire(m,s*a,b,MID+1,56,.72,false)})
  W.ridged(m,f,10.2,-64,74.6,TOP,TOP+3.6,ROOF,{kind:0,wall:INK,over:0});W.cover(m,f,[[-10.2,-64.3],[10.2,-64.3],[5.6,-70.4],[-5.6,-70.4],[-10.2,-64.3]],TOP+.1,ROOF)
}
/** The lantern tower over the crossing and the great spire with the Madonna. */
function lantern(m){
  const C=W.move(f,0,-23.1),R=9.9,l=2*R*Math.tan(Math.PI/8);W.compass(C,8,u=>{const g=W.look(u,R);plain(m,g,-l/2,l/2,46,54,INK);both(s=>plain(m,g,s<0?-l/2:2.4,s<0?-2.4:l/2,54,64,INK));W.lancets(m,g,-2.4,2.4,54,64,1,INK);plain(m,g,-l/2,l/2,64,68,INK);comb(m,g,l,64.6,67.4);crown(m,g,l,68,2.6);W.mould(m,g,[[-l/2,0],[l/2,0]],53,W.scaled(W.STRING,.8),PALE)})
  W.cover(m,C,W.arc(0,0,R/Math.cos(Math.PI/8),22.5,382.5,8).reverse(),68.1,ROOF)
  W.compass(C,8,(u,i)=>{const r=R/Math.cos(Math.PI/8);W.box(m,u,r-.6,r+.9,-.7,.7,46,69,INK);for(const y of [56,62])W.figure(m,u,r+1.1,0,y,2,PALE);const c=W.at2(u,r,0),rel=[(c[0]-f.x)*f.ux+(c[1]-f.z)*f.uz,-(c[0]-f.x)*f.uz+(c[1]-f.z)*f.ux];spire(m,...rel,69,i%2?81:78,.66)
    // Ribs swing up from the corners to the spire.
    const q=t=>put(u,r*(1-t)+3.3*t,0,70+13*t**2.1);for(let k=0;k<7;k++){W.limb(m,q(k/7),q((k+1)/7),.3,.3,PALE,5);const [x,y,z]=q((k+.5)/7);W.spun(m.posts||m,x,z,y,[[.1,0],[.26,.4],[.05,1.1]],PALE,4);const e=put(u,r*(1-(k+.5)/7)+3.3*(k+.5)/7,0,68);W.limb(m.posts||m,e,[x,y,z],.1,.1,PALE,4)}},Math.PI/8)
  both(i=>both(j=>{const c=W.move(C,i*9.4,j*9.4);W.spun(m,c.x,c.z,46,[[1,0],[1,27]],INK,8);for(let k=0;k<8;k++)W.column(m,...W.at2(c,1.35*Math.cos(k*Math.PI/4),1.35*Math.sin(k*Math.PI/4)),.15,46,73,PALE,6);W.spun(m,c.x,c.z,73,[[1.6,0],[1.6,.6],[1,.8],[.9,3],[1.2,3.3],[.7,3.7],[.1,9]],PALE,8);W.figure(m,c,0,0,81.6,2,PALE)}))
  const r=3.3,w=2*r*Math.tan(Math.PI/8);W.spun(m,C.x,C.z,68,[[1.5,0],[1.5,17]],DARK,8);W.compass(C,8,u=>{const g=W.look(u,r);plain(m,g,-w/2,w/2,68,72,INK);W.lancets(m,g,-w/2+.2,w/2-.2,72,83,1,INK,true);both(s=>plain(m,g,s<0?-w/2:w/2-.2,s<0?-w/2+.2:w/2,72,83,INK));plain(m,g,-w/2,w/2,83,85,INK);crown(m,g,w,85,1.8)});W.compass(C,8,u=>{W.pinnacle(m,u,3.5,0,.34,80,86,90,PALE);W.figure(m,u,3.7,0,78,1.7,PALE)},Math.PI/8)
  W.spun(m,C.x,C.z,85,[[2.7,0],[2.2,2],[1.5,7],[1.7,7.3],[1.7,7.9],[1.1,8.3],[.75,13],[1.15,13.3],[1.15,14],[.6,14.5],[.34,18.6],[.7,19],[.5,19.5]],PALE,8);W.compass(C,8,u=>{for(let k=0;k<6;k++)W.box(m.posts||m,W.move(u,2.25-.26*k,0),-.1,.25,-.12,.12,86.5+k*2,87.3+k*2,PALE);W.pinnacle(m,u,1.5,0,.16,92,94,96,PALE,false)},Math.PI/8);W.figure(m,C,0,0,104.4,4.1,'gilt')
}
/** The front: five doors of the 16th century under Gothic windows, six piers with spires and a gable over all. */
function west(m){
  const g=W.move(f,0,75.4),E=32.6,top=a=>33+22.5*(1-Math.abs(a)/E),X=[[0,5.1,1],[-13.9,4,2],[13.9,4,2],[-24.3,3.1,3],[24.3,3.1,3]]
  W.root(m,g,2*E,0,INK);const xs=[-E,-27.4,-21.2,-17.9,-9.9,-5.1,5.1,9.9,17.9,21.2,27.4,E];for(let i=0;i<xs.length-1;i++){const [a,b]=[xs[i],xs[i+1]],mid=(a+b)/2,z=X.find(([x])=>Math.abs(x-mid)<.8),t0=top(a),t1=top(b);const fill=y=>{if(a<0&&b>0){m.quad(put(g,a,0,y),put(g,0,0,y),put(g,0,0,top(0)),put(g,a,0,t0),INK);m.quad(put(g,0,0,y),put(g,b,0,y),put(g,b,0,t1),put(g,0,0,top(0)),INK)}else m.quad(put(g,a,0,y),put(g,b,0,y),put(g,b,0,t1),put(g,a,0,t0),INK)}
    if(!z){fill(0);continue}const [x,,k]=z,w=k===1?4:k===2?1.9:1.7,[y0,y1]=k===1?[23,39]:k===2?[21.5,33]:[19,27.4];plain(m,g,a,b,0,y0,INK);plain(m,g,a,x-w,y0,y1,INK);plain(m,g,x+w,b,y0,y1,INK);W.lancets(m,g,x-w,x+w,y0,y1,k===1?3:1,INK);fill(y1)
    // Door and window below, with pediments and columns.
    const dw=k===1?2.3:1.55,dh=k===1?8.4:k===2?6.4:5.8,ped=(aw,y,h,d=.9)=>{W.box(m,g,x-aw,x+aw,0,d,y,y+.5,PALE);const q=[put(g,x-aw,d,y+.5),put(g,x+aw,d,y+.5),put(g,x,d,y+.5+h)];m.tri(...q,PALE);for(const s of [-1,1])W.limb(m,put(g,x+s*aw,d-.2,y+.55),put(g,x,d-.2,y+.55+h),.26,.26,PALE,5)}
    m.quad(put(g,x-dw,.08,0),put(g,x+dw,.08,0),put(g,x+dw,.08,dh),put(g,x-dw,.08,dh),BRONZE);for(let i=0;i<2;i++)for(let j=0;j<5;j++){const q=x-dw/2+i*dw,h=dh/5.3;W.box(m.posts||m,g,q-dw*.4,q+dw*.4,.08,.2,.25+j*h,.15+(j+.88)*h,BRONZE)}W.box(m,g,x-.06,x+.06,.08,.24,0,dh,DARK)
    both(s=>W.column(m,...W.at2(g,x+s*(dw+.75),.5),.36,.9,dh+.5,PALE,10));both(s=>W.box(m,g,x+s*(dw+.75)-.5,x+s*(dw+.75)+.5,0,1,0,.9,PALE));ped(dw+1.35,dh+.6,k===1?1.9:1.3);for(const s of [-1,0,1])W.figure(m,g,x+s*dw*.7,.5,dh+1.2,k===1?1.5:1.1,PALE)
    const v=k===1?[12.6,19.6]:k===2?[10.4,16.4]:[9.6,14.8],vw=k===1?1.9:1.2;m.quad(put(g,x-vw,.07,v[0]),put(g,x+vw,.07,v[0]),put(g,x+vw,.07,v[1]),put(g,x-vw,.07,v[1]),DARK);for(const s of [-1,1])W.box(m,g,x+s*(vw+.35)-.32,x+s*(vw+.35)+.32,0,.5,v[0]-.4,v[1]+.3,PALE);W.box(m.posts||m,g,x-.07,x+.07,0,.16,...v,PALE);W.box(m.posts||m,g,x-vw,x+vw,0,.16,(v[0]+v[1])/2-.07,(v[0]+v[1])/2+.07,PALE);W.box(m,g,x-vw-1,x+vw+1,0,.7,v[0]-.8,v[0]-.4,PALE);ped(vw+1,v[1]+.3,1.1,.7)}
  // Slender ribs run up the whole front and end in small arches, in rows one above the other.
  const p=m.posts||m,free=(a,y0,y1)=>{for(const [x,,k] of X){const w=k===1?4.3:2.2,[u,v]=k===1?[22,39.6]:k===2?[20.5,33.6]:[18,28];if(Math.abs(a-x)<w&&y0<v&&y1>u)return false;if(Math.abs(a-x)<(k===1?3.9:2.7)&&y0<u-.5)return false}return true}
  for(let a=-32;a<=32.01;a+=1){const e=top(a)-3;for(let y=4;y<e;y+=6.5){const z=Math.min(y+6.5,e);if(z-y<1||!free(a,y,z))continue;W.box(p,g,a-.13,a+.13,0,.38,y,z,PALE);if(z===y+6.5&&free(a+1,y,z)&&a<31.5)for(const s of [-1,1])W.limb(p,put(g,a+.5+s*.5,.22,z-1.1),put(g,a+.5,.22,z-.15),.14,.14,PALE,3)}}
  for(const [y,d] of [[9.6,.25],[22.4,.25],[35.4,.25]])for(let i=0;i<xs.length-1;i++){const [a,b]=[xs[i],xs[i+1]];if(top(a)>y+2&&top(b)>y+2&&!X.some(([x])=>x>a&&x<b))W.box(m,g,a,b,0,d,y,y+.4,PALE)}both(s=>W.box(m,g,s*7.65-.8,s*7.65+.8,0,1.4,0,top(8)-.5,INK))
  // The back of the gable and its crown, rising to the middle.
  both(s=>{const q=(a,o,y)=>put(g,s*a,o,y),t=[q(0,-1.2,top(0)),q(E,-1.2,top(E)),q(E,-1.2,20),q(0,-1.2,20)];m.quad(...(s>0?t:t.reverse()),INK);W.slope(m,s>0?[q(0,.1,top(0)),q(E,.1,top(E)),q(E,-1.3,top(E)),q(0,-1.3,top(0))]:[q(E,.1,top(E)),q(0,.1,top(0)),q(0,-1.3,top(0)),q(E,-1.3,top(E))],PALE,0);const n=20;for(let i=0;i<n;i++){const a=E*(i+.5)/n,c=E/n,y=top(a);for(const e of [-1,1])W.limb(m.posts||m,q(a+e*c*.45,-.1,top(a+e*c*.45)+.9),q(a,-.1,y+2.6),.12,.12,PALE,4);W.box(m.posts||m,g,s*(a-c/2)-.1,s*(a-c/2)+.1,-.2,.05,top(a-c/2),top(a-c/2)+1.2,PALE);W.box(m.posts||m,g,s*a-.09,s*a+.09,-.18,.02,y+2.5,y+3.6,PALE)}W.limb(m,q(0,.15,top(0)-.3),q(E,.15,top(E)-.3),.34,.34,PALE,5);for(let i=0;i<22;i++){const a=E*(i+.5)/22;W.box(m.posts||m,g,s*a-.09,s*a+.09,0,.18,top(a)-3,top(a)-.5,PALE)}
    for(const [a,w,tip,out] of [[30.9,2.2,58,2.6],[28.5,1.6,55,2.2],[19.5,2.6,62,2.6],[8.9,1.8,67,2.6],[6.4,1.8,67,2.6]]){const T=top(a);pier(m,g,s*a,w,out,T-.5,a!==28.5&&a!==6.4);W.box(m,g,s*a-w*.45,s*a+w*.45,-.6,out*.66,T-3,T+2,INK);spire(m,s*a,75.4+.5,T+1,tip,.8);W.figure(m,g,s*a,out*.72+.5,29,2.4,PALE);W.box(m,g,s*a-w/2-.3,s*a+w/2+.3,0,out+1,3.2,3.8,PALE)}})
  spire(m,0,75,top(0)+.5,67,.6);for(let i=0;i<5;i++)W.box(m,g,-34-i*.4,34+i*.4,0,4+i*.45,-.05+(4-i)*.15-.15,(4-i)*.15,PALE)
}
export function church(k){
  carve(k,m=>{outside(m);inside(m);lantern(m);west(m)},{frame:back,wall:PLAIN,parts:[
    [(a,b,y)=>Math.hypot(a,b+23.1)<5&&y>67.9,['Great spire','Großer Turmhelm'],['Finished in 1769. On its tip, 108 metres above the square, stands the Madonnina of gilded copper, put up in 1774.','1769 vollendet. Auf der Spitze steht 108 Meter über dem Platz die Madonnina aus vergoldetem Kupfer, 1774 aufgestellt.']],
    [(a,b,y)=>Math.hypot(a,b+23.1)<14&&y>51.2,['Lantern tower','Vierungsturm'],['The eight-sided tower over the crossing was closed around 1500. Ribs swing up from its corners to the spire.','Der achteckige Turm über der Vierung wurde um 1500 geschlossen. Von seinen Ecken schwingen sich Rippen zum Helm empor.']],
    [(a,b,y)=>b>74.9&&y<20,['Doors','Türen'],['Five doors with bronze leaves of the 20th century. Columns and pediments were begun in the early 17th century, when Gothic was out of fashion.','Fünf Türen mit Bronzeflügeln des 20. Jahrhunderts. Säulen und Giebel wurden im frühen 17. Jahrhundert begonnen, als die Gotik aus der Mode war.']],
    [(a,b)=>b>74.3,['West front','Westfront'],['For centuries the front stood unfinished. Napoleon ordered its completion in 1805, before he was crowned king of Italy inside.','Jahrhundertelang blieb die Front unvollendet. Napoleon befahl 1805 ihre Vollendung, bevor er innen zum König von Italien gekrönt wurde.']],
    [(a,b)=>b<-45,['Apse','Chorhaupt'],['Here the work began in 1386. Three huge windows with wheels of tracery light the choir.','Hier begann 1386 der Bau. Drei riesige Fenster mit Rädern aus Maßwerk erhellen den Chor.']],
    [(a,b)=>Math.abs(a)>31&&b<-1,['Transept','Querhaus'],['Each arm ends in a small apse.','Jeder Arm endet in einer kleinen Apsis.']],
    [(a,b,y)=>y>31.4,['Terraces and spires','Terrassen und Spitzen'],['Visitors walk on the marble roof between 135 spires, each with its own statue.','Besucher gehen auf dem Dach aus Marmor zwischen 135 Spitzen umher, jede mit eigener Statue.']],
    [()=>true,['Side walls','Seitenwände'],['All the marble comes from Candoglia near Lake Maggiore and travelled to the city by lake, river and canal.','Aller Marmor kommt aus Candoglia nahe dem Lago Maggiore und reiste über See, Fluss und Kanal in die Stadt.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-36,80],[36,80],[36,2],[48,0],[48,-46],[35,-48],[35,-68],[12,-81],[-12,-81],[-35,-68],[-35,-48],[-48,-46],[-48,0],[-36,2]]].map(ground),PLACE=ground([[-40,76],[-44,104],[-40,190],[40,190],[46,104],[42,76],[42,6],[52,0],[52,-48],[40,-56],[36,-74],[0,-90],[-36,-74],[-40,-56],[-52,-48],[-52,0],[-40,6]]),[FX,FZ]=D(0,108)
export const castle=inTown({
  id:'milan',name:['Milan Cathedral','Mailänder Dom'],place:['Milan, Italy','Mailand, Italien'],spot:[9.1916,45.464183],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#bdb5aa']],folk:[[FX,FZ,28,40]],reach:140,sun:[236,38],
  stages:[[2026,['Today','Heute'],['The cathedral of pale marble in the middle of Milan, built from 1386 until the 20th century.','Der Dom aus hellem Marmor mitten in Mailand, gebaut von 1386 bis ins 20. Jahrhundert.']]],
  home:[[0,38,0],236,17,270],mini:{view:[[0,44,0],236,15,270]},
  sights:[
    [['West front','Westfront'],[D(0,75)[0],30,D(0,75)[1]],272,7,120],
    [['Doors','Türen'],[D(0,76)[0],14,D(0,76)[1]],258,4,60],
    [['Roof and lantern tower','Dach und Vierungsturm'],[D(0,0)[0],56,D(0,0)[1]],222,24,105],
    [['Apse','Chorhaupt'],[D(0,-60)[0],28,D(0,-60)[1]],112,10,115],
    [['In the city','In der Stadt'],[0,24,0],240,34,350]],
  story:[
    ['Around 1386 the archbishop began a new cathedral, and Gian Galeazzo Visconti soon made it the great work of his state. He wanted marble instead of the brick of Lombardy and called masters from France and Germany.','Um 1386 begann der Erzbischof einen neuen Dom, und Gian Galeazzo Visconti machte ihn bald zum großen Werk seines Staates. Er wollte Marmor statt des Backsteins der Lombardei und rief Meister aus Frankreich und Deutschland.'],
    ['The workshop that was founded for it in 1387 still exists. It owns the quarry and replaces worn stones every year.','Die Bauhütte, die 1387 dafür gegründet wurde, besteht noch heute. Ihr gehört der Steinbruch, und sie ersetzt jedes Jahr verwitterte Steine.'],
    ['On 26 May 1805 Napoleon was crowned king of Italy here with the iron crown of the Lombards. The last door was hung only in 1965.','Am 26. Mai 1805 wurde Napoleon hier mit der eisernen Krone der Langobarden zum König von Italien gekrönt. Die letzte Tür wurde erst 1965 eingesetzt.']],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/'],['Veneranda Fabbrica del Duomo: the cathedral','https://www.duomomilano.it/en/art-and-culture/the-cathedral/'],['Veneranda Fabbrica: the fifth door','https://www.duomomilano.it/cultura-e-arte/catalogo-opere/quinta-porta-luciano-minguzzi/'],['Chiesa di Milano: 250 years of the Madonnina','https://www.chiesadimilano.it/news/arte-cultura/250-anni-madonnina-duomo-di-milano-2822899.html'],['Storia di Milano: front and great spire','https://www.storiadimilano.it/citta/Piazza_Duomo/il_duomo_-_parte_ii.htm']],
  about:['The cathedral is drawn by hand after photographs. Outline, piers and the lantern tower follow OpenStreetMap; heights in between come by scale from photographs. Of its more than three thousand statues only some are shown. Streets and houses around it are those of today, with estimated roofs and windows.','Der Dom ist von Hand nach Fotografien gezeichnet. Umriss, Pfeiler und Vierungsturm folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien im Maßstab bestimmt. Von seinen mehr als dreitausend Statuen sind nur einige gezeigt. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern.']
})
