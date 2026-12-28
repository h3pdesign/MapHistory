import {ARCADE,box,chariot,column,drum,extrude,horse,lid,put,statue} from './cityModel.js'
import {lathe} from './saxonModels.js'
import {arc,at2,flat,mould,move,range} from './stonework.js'
import {CORNICE,PLINTH,STRING,around,block,bulge,compass,cover,doric,east,figure,fronts,gabled,gapped,look,north,pilaster,porch,post,railing,rails,rib,root,scaled,seen,south,spun,stairs,storey,trophy,vault,west} from './berlinFronts.js'

// The great buildings on the squares of old Berlin: Pariser Platz, Gendarmenmarkt and Forum Fridericianum. Outlines and heights follow
// the survey, the fronts photographs; where a building was changed later, its older state is estimated.
const SHADE=[.17,.15,.14],GRANITE=[.45,.41,.38],BRONZE='bronze',xz=({x,z})=>({x,z})
const line=(m,f,p,y,rows,ink,k=1,o=k)=>mould(m,f,p,y,scaled(rows,k,o),ink),small=m=>m.posts||m
// Side walls of a part that stands `out` before the wall g.
const cheeks=(m,g,l,out,y0,y1,ink)=>{for(const s of [-1,1])storey(m,{...look({...g,ux:g.ux*s,uz:g.uz*s},0),...xz(move(g,s*l/2,-out/2))},out,y0,y1,ink)}

// Langhans' gate of 1791 after the Propylaea of Athens, with Schadow's chariot, which was in Paris from 1806 to 1814.
export function gate(m,f0,y,ink,year){
  const f=move(f0,-.8,-1.35),L=16.6,c=13.8,D=5.5,p=small(m),axes=range(6,i=>-L+1.5+i*(2*L-3)/5)
  box(m,f,-L-.5,L+.5,-D-.6,D+.6,y-1,y+.25,GRANITE)
  for(const a of axes){box(m,f,a-.62,a+.62,-D+2,D-2,y-1,y+c,ink);for(const s of [-1,1]){doric(m,f,a,s*(D-1),.88,y+.2,y+c,ink,20);const g=east(f,a+.64),h=west(f,a-.64);for(const w of [g,h])if(s>0){box(p,w,-1.6,1.6,0,.08,y+4.4,y+6.6,BRONZE);spun(p,...at2(w,0,.02),y,[[1,8.4],[1,10.4]],ink,12)}}}
  box(m,f,-L,L,-D,D,y+c,y+c+1.3,ink);for(const g of [south(f,D),north(f,-D)]){box(m,g,-L,L,-1,0,y+c+1.3,y+c+2.9,ink);const n=33;for(let i=0;i<n;i++){const a=-L+.4+i*(2*L-.8)/(n-1);for(const o of [-.19,0,.19])box(p,g,a+o-.07,a+o+.07,0,.12,y+c+1.4,y+c+2.7,ink)}for(let i=0;i<n-1;i+=1)if(i%2)figure(m,g,-L+.9+i*(2*L-.8)/(n-1),-.06,y+c+1.5,.95,ink)}
  box(m,f,-L,L,-D+1,D-1,y+c+1.3,y+c+2.9,ink);line(m,f,block(-L,L,-D,D),y+c+2.3,CORNICE,ink,.75,1);box(m,f,-L+.6,L-.6,-D+.8,D-.8,y+c+3.8,y+c+4.7,ink);box(m,f,-L+1.8,L-1.8,-D+1.4,D-1.4,y+c+4.7,y+c+5.5,ink)
  // The block under the chariot, with the procession of Peace.
  for(const s of [-1,1]){const g=s>0?south(f,3.4):north(f,-3.4);box(m,g,-6.6,6.6,-3.4,0,y+c+3.8,y+c+6.9,ink);for(let i=0;i<15;i++)figure(m,g,(i-7)*.8,.05,y+c+4.7,1.6,ink)}line(m,f,block(-6.6,6.6,-3.4,3.4),y+c+6.4,STRING,ink,.6)
  if(year<1807||year>=1814)chariot(m,f,y+c+7,5.6)
  // The houses of the guard and the toll, like temples that look to the city. Strack joined them with open halls in 1868.
  for(const s of [-1,1]){
    const k=move(f0,s*25,8.4),W=5.4,B=13.3,h=8.6;box(m,k,-W-.5,W+.5,-B-.5,B+.5,y-1,y+.3,GRANITE)
    around(k,block(-W+1.7,W-1.7,-B+2.6,B-2.6),(g,l)=>storey(m,g,l,y,y+h,ink,{n:l>10?4:1,w:.6,foot:y+1.4,head:y+4.2,hoods:'flat'}));for(const b of [-1,1])for(let i=0;i<7;i++)doric(m,look(k,0),(i-3)*3.95,b*(W-.7),.52,y+.3,y+h,ink,14);for(const b of [-1,1])for(const a of [-1.7,1.7])doric(m,k,a,b*(B-1.4),.52,y+.3,y+h,ink,14)
    box(m,k,-W,W,-B,B,y+h,y+h+1.5,ink);line(m,k,block(-W,W,-B,B),y+h+1,CORNICE,ink,.5,.8);gabled(m,south(k,B),W*2,y+h+2,2.3,0,2*B,ink,{relief:false});gabled(m,north(k,-B),W*2,y+h+2,2.3,0,.4,ink,{relief:false})
    if(year>=1868){for(const b of [-2.6,2.6])for(const a of [18.4,20.4])if(b<0||a<20)doric(m,f,s*a,b,.4,y+.2,y+7,ink,10);box(m,f,s*18.3-1.5,s*18.3+1.5,-3.2,3.2,y+7,y+8.6,ink)}
  }
}

// Gontard's towers beside the French and the German church, 1780 to 1785: porches on three sides, a round temple, a dome with a gilt figure.
export function gontard(m,f,y,h,ink){
  const C=12,T=1.5,porchTop=13.4,beam=1.9,attic=22.4,{x,z}=f
  for(const p of [block(-C,C,-C,C)]){fronts(m,f,p,y,ink,[{y0:0,y1:T,mould:PLINTH,rough:true,out:.5},{y0:T,y1:7.8,w:.85,foot:3,head:6.4,hoods:'gable'},{y0:7.8,y1:porchTop,w:.7,foot:9.2,head:11.4},{y0:porchTop,y1:porchTop+beam,mould:CORNICE,high:.86},{y0:porchTop+beam,y1:attic,mould:CORNICE,high:.7,sink:.2}],{bay:6,order:[T,porchTop,.55,.25]})}
  cover(m,f,block(-C,C,-C,C),y+attic+1.2);for(const s of [-1,1])for(const t of [-1,1])trophy(m,south(f,t*(C-1.4)),s*(C-1.4),t>0?0:0,y+attic+1.2,3.4,ink)
  for(const g of [east(f,C),south(f,C),north(f,-C)]){const l=19.6,d=6.6;box(m,g,-l/2,l/2,0,d,y-1,y+T,ink);stairs(m,move(g,0,d),l-1,y,T,3,6,GRANITE,1);porch(m,g,l,y+T,y+porchTop,6,ink,{r:.72,deep:d,beam,rise:5,figures:3});storey(m,move(g,0,.15),4,y+T,y+porchTop,ink,{at:[0],w:1.3,foot:y+T+.05,head:y+8.4,arch:true,key:true,pane:SHADE,deep:.8,sill:false})}
  // The round temple of twelve columns, statues in niches behind it.
  const r=6.9,y1=y+attic+1.2;spun(m,x,z,y1,[[9.6,-.4],[9.6,1.2],[9.2,1.3]],ink,36);drum(m,x,z,r,r,y1,y1+16,ink,36)
  compass(f,12,(g,i)=>{column(m,...at2(g,8.5,0),.56,y1+1.3,y1+13.2,ink,12)},Math.PI/12);compass(f,12,(g,i)=>{const w=look(g,r);if(i%2){box(small(m),w,-.75,.75,-.2,.12,y1+2.2,y1+7,SHADE);figure(m,w,0,.35,y1+2.4,2.9,ink)}else{box(small(m),w,-.8,.8,-.2,.08,y1+2.2,y1+6.6,SHADE);box(small(m),w,-.7,.7,-.2,.08,y1+8.4,y1+10.8,SHADE)}})
  spun(m,x,z,y1,[[9.2,13.2],[9.2,14.6],[9.9,15],[9.9,15.6],[7.4,15.7]],ink,36);compass(f,24,g=>railing(m,look(g,9.2),2.42,y1+15.6,ink,{gap:2.42}))
  spun(m,x,z,y1,[[6.7,15.6],[6.7,22.4],[7.4,22.9],[7.4,23.4],[6.3,23.6]],ink,36);compass(f,12,(g,i)=>{const w=look(g,6.62);if(i%2)box(small(m),w,-.6,.6,0,.16,y1+17,y1+22,ink);else{spunRing(m,w,y1+19.6,.95,ink)}});compass(f,12,g=>{const [u,v]=at2(g,7,0);statue(small(m),u,v,y1+23.4,.01+1.7,ink,{fine:false})})
  const rows=bulge(6.3,h-attic-1.2-23.6-12,9,1.5,.85);vault(m,x,z,y1+23.6,rows,'copper',36);compass(f,12,g=>rib(m,g,y1+23.6,rows,.16,'copper',.2));compass(f,6,g=>spunRing(m,look(g,5.5),y1+27.6,.62,'gilt'),.26)
  spun(m,x,z,y,[[1.6,h-12.2],[1.6,h-10.4],[1,h-10.2],[.9,h-6.4],[1.2,h-6.2],[1.2,h-5.8]],'copper',14);statue(m,x,z,y+h-5.8,5.8,'gilt',{turn:Math.atan2(f.ux,f.uz)})
}
// A round window in a frame.
function spunRing(m,w,y,r,ink){const p=small(m),at=flat(w,.08);for(let i=0;i<14;i++){const c=(k,q)=>[q*Math.cos(k/7*Math.PI),y+q*Math.sin(k/7*Math.PI)];p.tri(at(0,y,0),at(...c(i,r),0),at(...c(i+1,r),0),SHADE);p.quad(at(...c(i,r),-.12),at(...c(i,r*1.35),-.12),at(...c(i+1,r*1.35),-.12),at(...c(i+1,r),-.12),ink)}}

// Schinkel's theatre of 1821: a grid of narrow windows between pilasters, two gables above each other, stairs up to six Ionic columns.
export function theatre(m,f,y,ink){
  const T=4.4,grid=(a,b,top)=>[{y0:0,y1:T,w:.55,foot:1.2,head:3,arch:false,rough:true,mould:STRING,high:.8},{y0:T,y1:a,w:.55,foot:T+1,head:a-.8,frame:0,sill:false,deep:.6},{y0:a,y1:b,w:.55,foot:a+.6,head:b-.7,frame:0,sill:false,deep:.6},{y0:b,y1:top,mould:CORNICE,sink:.3}],H=19.4,o=bay=>({bay,least:3,order:[T+.7,H-2.3,.32,.24]})
  // Wings, middle and the shoulders beside the porch.
  for(const s of [-1,1]){const w=s>0?[[22.8,14.4],[39,14.4],[39,-22.7],[14.8,-22.7]]:[[-14.8,-22.7],[-39,-22.7],[-39,14.4],[-22.8,14.4]];fronts(m,f,w,y,ink,grid(11,H-2.3,H),o(2.7));cover(m,f,s>0?block(14.8,39,-22.7,14.4):block(-39,-14.8,-22.7,14.4),y+H+1)
    const g=s>0?east(f,39,-4.1):west(f,-39,-4.1);gabled(m,g,37.1,y+H+1.6,5,0,24,ink,{roof:'copper'});for(const a of [-18,18])figure(m,g,a,-.6,y+H+1.8,2.6,BRONZE);figure(m,g,0,-.4,y+H+7.2,2.8,BRONZE)
    const q=s>0?[[14.4,24.2],[22.8,24.2],[22.8,14.4]]:[[-22.8,14.4],[-22.8,24.2],[-14.4,24.2]];fronts(m,f,q,y,ink,grid(11.4,H-1,H+1.4),{bay:2.8,least:3,order:[T+.7,H-1,.36,.26]});cover(m,f,s>0?block(14.4,22.8,14,24.2):block(-22.8,-14.4,14,24.2),y+H+2.4)}
  const M=block(-14.9,14.9,-26.4,24.2),y2=20.8,y3=26.6;fronts(m,f,[[14.9,-22.7],[14.9,-26.4],[-14.9,-26.4],[-14.9,-22.7]],y,ink,grid(11,H-2.3,H),o(2.7))
  fronts(m,f,M,y,ink,[{y0:H,y1:y2,mould:STRING,high:.7},{y0:y2,y1:y3-1,w:.55,foot:y2+1.1,head:y3-1.8,frame:0,sill:false,deep:.6},{y0:y3-1,y1:y3,mould:CORNICE,sink:.4}],{bay:2.3,foot:false,order:[y2+.8,y3-1,.3,.22]})
  gabled(m,south(f,24.2),29.8,y+y3+1.2,5.4,0,50.6,ink,{roof:'copper'});gabled(m,north(f,-26.4),29.8,y+y3+1.2,5.4,0,.5,ink)
  const top=south(f,24.2);for(const s of [-1,1])spun(small(m),...at2(top,s*14.2,-.8),y,[[.3,y3+1.6],[.3,y3+2.8],[1.1,y3+3.6],[1.1,y3+3.9],[0,y3+4]],BRONZE,12)
  // Apollo's carriage drawn by griffins.
  const c=move(top,0,-2.6);box(m,top,-2.2,2.2,-4.6,-.2,y+y3+5.6,y+y3+7.4,ink);for(const s of [-1,1])horse(m,move(c,s*1.1,1),y+y3+7.4,2.7,BRONZE,.5);statue(m,...at2(c,0,-1.2),y+y3+8,3.6,BRONZE,{turn:seen(top)});box(m,c,-.9,.9,-2,-.4,y+y3+7.4,y+y3+8.6,BRONZE)
  // The porch, its doors, and the great stairs between their blocks.
  const g=top,l=28,d=7.4,P=15.4;box(m,g,-l/2,l/2,0,d,y-1,y+T,ink);storey(m,move(g,0,.05),l,y+T,y+P,ink,{at:range(5,i=>(i-2)*5.1),w:1.1,foot:y+T+.05,head:y+9,pane:SHADE,sill:false,deep:.7});for(let i=0;i<5;i++)box(small(m),g,(i-2)*5.1-1.1,(i-2)*5.1+1.1,0,.2,y+10.4,y+13.4,[.24,.26,.28]);porch(m,g,l,y+T,y+P,6,ink,{r:.8,deep:d,beam:2.4,rise:4.6});figure(m,g,0,d-.8,y+22.8,3.4,BRONZE);for(const s of [-1,1])figure(m,g,s*(l/2-.6),d-.8,y+18.4,3.2,BRONZE)
  stairs(m,move(g,0,d),22,y,T,11,16,GRANITE);for(const s of [-1,1]){box(m,g,s*13.1-2,s*13.1+2,d,d+11,y-1,y+T,ink);line(m,g,block(s*13.1-2,s*13.1+2,d-1,d+11),y+T-.5,STRING,ink,.6);const q=move(g,s*13.1,d+8.4);horse(m,q,y+T+.5,2.4,BRONZE,0);statue(m,q.x,q.z,y+T+2,1.7,BRONZE,{turn:seen(g)})}
}

// Knobelsdorff's church after the Pantheon, 1747 to 1773; the dome was tiled until 1887.
export function hedwig(m,f,y,h,ink,year){
  const c=move(f,-3,0),{x,z}=c,R=19.4,ring=arc(0,0,R,180,-180,24),H=16.2
  fronts(m,c,ring,y,ink,[{y0:0,y1:1.4,mould:PLINTH,rough:true,out:.6},{y0:1.4,y1:H-1.4,w:1,foot:4,head:11.4,arch:true,frame:.3},{y0:H-1.4,y1:H,mould:CORNICE,high:.9}],{bay:5.07,least:4,skip:(g,l,i)=>i%3===1&&i>1&&0})
  spun(m,x,z,y,[[R,H+.2],[R-1,H+.4],[R-1,H+2.6],[R-.6,H+2.8],[R-.6,H+3.2]],ink,48);const roof=year<1887?'tile':'copper',rows=bulge(R-.8,h-H-9,10,2.6);vault(m,x,z,y+H+3.2,rows,roof,48);if(year>=1887)compass(c,28,g=>rib(m,g,y+H+3.2,rows,.1,'copper',.1))
  spun(m,x,z,y,[[2.6,h-6],[2.6,h-3.4],[3,h-3.2],[2.4,h-2.4],[.6,h-1.4],[.2,h-1.2]],ink,16);box(m,c,-.08,.08,-.08,.08,y+h-1.4,y+h+1,'gilt');box(m,c,-.08,.08,-.5,.5,y+h+.2,y+h+.36,'gilt')
  // The front: six half columns, three doors, reliefs above, the Adoration in the gable.
  const g=east(f,19.4),L=28,P=13.2;root(m,g,L,y,ink);box(m,f,8,18.6,-L/2+.2,L/2-.2,y-1,y+P,ink);cheeks(m,g,L,6,y,y+P,ink);storey(m,g,L,y,y+P,ink,{at:[-10.2,-5.1,0,5.1,10.2].map(a=>a*1.02),w:1.25,foot:y+1.4,head:y+7,arch:true,frame:.4,deep:.7,sill:false});for(let i=0;i<5;i++){const a=(i-2)*5.2;box(small(m),g,a-1.4,a+1.4,0,.14,y+8.4,y+12,ink);figure(m,g,a-.6,.1,y+8.7,2.7,ink);figure(m,g,a+.6,.1,y+8.7,2.3,ink)}
  box(m,g,-L/2,L/2,0,2,y-1,y+1.4,ink);porch(m,g,L,y+1.4,y+P,6,ink,{r:.8,deep:1.9,beam:2.4,rise:5.6,back:8,roof:'copper'});stairs(m,move(g,0,2),L,y,1.4,3.4,5,GRANITE)
  // The small round chapel behind.
  const k=move(f,-29,0);fronts(m,k,arc(0,0,7.2,180,-180,10),y,ink,[{y0:0,y1:10,w:.8,foot:4,head:8,arch:true,mould:CORNICE,high:.7}],{bay:4.6,least:4});vault(m,k.x,k.z,y+11.4,bulge(7.4,4.8,6),'copper',24)
}

// Knobelsdorff's opera of 1742. The stage was raised in 1927.
export function opera(m,f,y,ink,year){
  const B=16.4,a0=-38,a1=44,H=17,rows=[{y0:0,y1:4.2,w:.8,foot:1.4,head:3.2,arch:false,rough:true,mould:STRING},{y0:4.2,y1:12.2,w:.9,foot:6,head:10,hoods:'gable'},{y0:12.2,y1:H,w:.75,foot:13.2,head:15,mould:CORNICE}]
  fronts(m,f,block(a0,a1,-B,B),y,ink,rows,{bay:4.7});rails(m,f,block(a0,a1,-B,B),y+H+2,ink,{gap:9.4});cover(m,f,block(a0,a1,-B,B),y+H+2)
  const q=[a0+2,a1-2],r=(a,b,v)=>put(f,a,b,y+H+2+v),t=6;m.quad(r(q[0],14.4,0),r(q[1],14.4,0),r(q[1]-9,0,t),r(q[0]+9,0,t),'copper');m.quad(r(q[1],-14.4,0),r(q[0],-14.4,0),r(q[0]+9,0,t),r(q[1]-9,0,t),'copper');m.tri(r(q[1],14.4,0),r(q[1],-14.4,0),r(q[1]-9,0,t),'copper');m.tri(r(q[0],-14.4,0),r(q[0],14.4,0),r(q[0]+9,0,t),'copper')
  for(const s of [-1,1]){const g=s>0?south(f,B+1.6,2):north(f,-B-1.6,2),L=19;root(m,g,L,y,ink);for(const {y0,y1,foot,head,...k} of rows)storey(m,g,L,y+y0,y+y1,ink,{...k,n:5,foot:y+foot,head:y+head});cheeks(m,g,L,1.6,y,y+H,ink);line(m,g,[[-L/2,-1.6],[-L/2,0],[L/2,0],[L/2,-1.6]],y+H,CORNICE,ink);for(let i=0;i<6;i++)pilaster(m,g,(i-2.5)*3.6,.42,y+4.6,y+H,ink);for(const a of [-7,0,7])figure(m,g,a,-.8,y+H+2.2,2.7,ink);box(m,g,-L/2,L/2,-3,0,y+H+1.8,y+H+2.2,ink)}
  // Six Corinthian columns above the doors, outside stairs on both sides.
  const g=east(f,a1),L=22.6,d=8,T=4.4,P=15;box(m,g,-L/2,L/2,0,d-.05,y-1,y+T,ink);storey(m,move(g,0,d),L,y,y+T,ink,{n:5,w:1,foot:y+.1,head:y+3,arch:false,rough:true,pane:SHADE,sill:false,deep:.02});storey(m,move(g,0,.05),L,y+T,y+P,ink,{at:[-8,-4,0,4,8],w:.95,foot:y+T+.05,head:y+9,hoods:['','','gable','',''],sill:false,pane:SHADE});for(const s of [-1,1])for(const a of [4,8])figure(m,g,s*a,.4,y+10,2.4,ink)
  porch(m,g,L,y+T,y+P,6,ink,{r:.74,deep:d,beam:2.4,rise:4.8,sides:1,roof:'copper'});figure(m,g,0,d-.7,y+23,3.2,ink);for(const s of [-1,1]){figure(m,g,s*(L/2-.4),d-.7,y+17.9,3,ink);for(let i=0;i<12;i++)box(m,g,s*(L/2+.35+i*.55)-.3,s*(L/2+.35+i*.55)+.3,2,d-.6,y-1,y+T*(1-(i+1)/13),GRANITE);box(m,g,s*(L/2+3.4)-3.4,s*(L/2+3.4)+3.4,d-.6,d-.2,y-1,y+1.2,ink)}
  if(year>=1927){const w=block(-37,-12,-15,15);fronts(m,f,w,y,ink,[{y0:H,y1:27.4,w:.9,foot:22,head:25,mould:CORNICE}],{bay:6,foot:false});rails(m,f,w,y+29.4,ink,{gap:6});cover(m,f,w,y+29.4);for(const s of [-1,1]){const p=s>0?[[a0-.5,B],[a0-.5,27],[-16,27],[-16,B]]:[[-16,-B],[-16,-27],[a0-.5,-27],[a0-.5,-B]];fronts(m,f,p,y,ink,rows,{bay:4.7});cover(m,f,block(a0-.5,-16,...(s>0?[B,27]:[-27,-B])),y+H+1.6)}}
}

// The palace of Prince Henry, the university since 1810. The rear court and the wide wings came in 1913 to 1920.
export function university(m,f,y,ink,year){
  const H=19.6,late=year>=1916,p=[[8.5,13],...(late?[[8.5,37],[-93.5,37],[-93.5,58]]:[[8.5,58]]),...(late?[[31.5,58],[31.5,73.5],[76.5,73.5]]:[[72,58]]),[late?76.5:72,37.5],[28.6,37.5],[28.6,-37.5],[late?76.5:72,-37.5],...(late?[[76.5,-73.5],[31.5,-73.5],[31.5,-58],[-93.5,-58],[-93.5,-37],[8.5,-37]]:[[72,-58],[8.5,-58]]),[8.5,13]]
  const rows=[{y0:0,y1:6.4,w:.85,foot:1.6,head:4.6,arch:true,rough:true,key:true,mould:STRING},{y0:6.4,y1:14,w:.9,foot:8,head:11.8,hoods:['gable','bow'],mould:null},{y0:14,y1:H,w:.8,foot:15,head:17.4,mould:CORNICE}]
  fronts(m,f,p,y,ink,rows,{bay:4.6});rails(m,f,p,y+H+2,ink,{gap:4.6});lid(m,{ring:p.slice(0,-1).map(([a,b])=>at2(f,a,b))},y+H+2,'copper')
  const middle=(g,L,n,r)=>{root(m,g,L,y,ink);storey(m,move(g,0,1.8),L,y,y+6.4,ink,{n:n-1,w:1.15,foot:y+.2,head:y+5,arch:true,rough:true,key:true,sill:false,deep:.8});for(const [v0,v1,a,b,h] of [[6.4,14,8,11.8,'bow'],[14,H,15,17.4]])storey(m,g,L,y+v0,y+v1,ink,{n:n-1,w:.95,foot:y+a,head:y+b,hoods:h});cheeks(m,g,L,2,y,y+H,ink);line(m,g,[[-L/2,-2],[-L/2,0],[L/2,0],[L/2,-2]],y+6.2,STRING,ink)
    root(m,move(g,0,1.8),L,y,ink);cheeks(m,move(g,0,1.8),L,1.8,y-1,y+6.4,ink);line(m,g,[[-L/2,0],[-L/2,1.8],[L/2,1.8],[L/2,0]],y+6,STRING,ink,.7);box(m,g,-L/2,L/2,0,1.8,y+6.3,y+6.6,ink);for(let i=0;i<n;i++)post(m,g,-L/2+1+i*(L-2)/(n-1),.95,r,y+6.6,y+H-.4,ink,12);box(m,g,-L/2,L/2,0,1.7,y+H-.4,y+H+.3,ink);line(m,g,[[-L/2,-2],[-L/2,1.7],[L/2,1.7],[L/2,-2]],y+H-.2,CORNICE,ink,1.05);box(m,g,-L/2,L/2,-3,1.5,y+H+2,y+H+3.4,ink);for(let i=0;i<n;i++)figure(m,g,-L/2+1+i*(L-2)/(n-1),.8,y+H+3.4,3,ink)}
  middle(east(f,30.8),28,6,.74);for(const s of [-1,1])middle(east(f,(late?76.5:72)+.4,s*(late?55.5:47.7)),16.6,4,.66)
  if(year>=1883)for(const s of [-1,1]){const [u,v]=at2(f,80,s*14);box(m,{...f,x:u,z:v},-1.3,1.3,-1.1,1.1,y-1,y+2.2,'marble');statue(m,u,v,y+2.2,2.8,'marble',{turn:Math.atan2(f.ux,f.uz)})}
}

// The library of 1780, after a design for Vienna; its hollow front made the people of Berlin call it the chest of drawers.
export function library(m,f0,y,ink){
  // Turned round, so that the front looks to b+.
  const f={...f0,ux:-f0.ux,uz:-f0.uz},T=8.6,H=20.4,curve=s=>[[33.6,14.4],[30,13],[24,9.6],[18,7.7],[10.6,6.9]].map(([a,b])=>[s*a,b]),back=[[48,-1],[43,-1],[34.5,-6.2],[25.9,-9.5],[18.8,-11],[10.6,-11.4]]
  const rows=[{y0:0,y1:.9,rough:true,mould:STRING,high:.5},{y0:.9,y1:4.6,w:.75,foot:1.9,head:3.6,arch:true,rough:true},{y0:4.6,y1:T,w:.75,foot:5.4,head:7.4,rough:true,mould:STRING},{y0:T,y1:15,w:.8,foot:9.8,head:13.6,arch:true,key:true},{y0:15,y1:H,w:.75,foot:15.8,head:18,frame:.2,mould:CORNICE,high:1.1,sink:.4}],o={bay:5,least:4,order:[T+1,H-.6,.42,.25,true]}
  const right=[...curve(1)].reverse();fronts(m,f,curve(-1),y,ink,rows,o);fronts(m,f,right,y,ink,rows,o);const rear=[...back,...back.map(([a,b])=>[-a,b]).reverse()];fronts(m,f,rear,y,ink,rows,{bay:5})
  for(const q of [curve(-1),right])rails(m,f,q,y+H+2,ink,{gap:5,high:1.4});lid(m,{ring:[...curve(-1),...right,...rear].map(([a,b])=>at2(f,a,b))},y+H+2,'copper')
  // A pavilion: rough ground floor, giant columns, railing with figures.
  const pavilion=(g,L,out,cols,at,arms)=>{root(m,g,L,y,ink);storey(m,g,L,y,y+T,ink,{at,w:1.2,foot:y+.15,head:y+6.2,arch:true,rough:true,key:true,sill:false,pane:SHADE,deep:.7});storey(m,g,L,y+T,y+15,ink,{at,w:1,foot:y+9.8,head:y+13.8,arch:true,key:true,hoods:arms?['flat','','flat']:''});storey(m,g,L,y+15,y+H,ink,{at,w:.8,foot:y+16,head:y+18.2,frame:.2});cheeks(m,g,L,out,y,y+H,ink);box(m,g,-L/2,L/2,0,1.9,y-1,y+.6,ink)
    const deck=[[-L/2,-out],[-L/2,1.9],[L/2,1.9],[L/2,-out]];box(m,g,-L/2,L/2,0,1.9,y+T-.9,y+T+.9,ink);line(m,g,deck,y+T-.2,STRING,ink);for(const a of cols){box(m,g,a-.85,a+.85,0,1.75,y+.6,y+T-.9,ink);post(m,g,a,1,.68,y+T+.9,y+H-.4,ink,14);figure(m,g,a,.7,y+H+3.4,3.1,ink)}box(m,g,-L/2,L/2,-out,1.9,y+H-.4,y+H+2.2,ink);line(m,g,deck,y+H,CORNICE,ink,1.05);railing(m,move(g,0,1.4),L,y+H+2,ink,{gap:L,high:1.4})
    if(arms){box(m,g,-3,3,-.4,1.2,y+H+2,y+H+4.4,ink);for(let i=0;i<14;i++){const c=k=>[1.5*Math.cos(k/7*Math.PI),y+H+6.4+2*Math.sin(k/7*Math.PI)],e=flat(g,1);m.tri(e(0,y+H+6.4,-.4),e(...c(i),0),e(...c(i+1),0),ink);m.quad(e(...c(i),0),e(...c(i),.8),e(...c(i+1),.8),e(...c(i+1),0),ink)}for(const s of [-1,1]){figure(m,g,s*2.1,.6,y+H+4.2,2.7,ink)}box(m,g,-.8,.8,.2,1,y+H+8.2,y+H+9.2,ink)}}
  pavilion(south(f,10.6),21.4,4,[-9.7,-7.7,-4,-2,2,4,7.7,9.7].map(a=>a*.98),[-5.8,0,5.8],true)
  for(const s of [-1,1]){const b=17.6,c=s*41;pavilion(south(f,b,c),14.8,6,[-6.5,-4.3,4.3,6.5],[0]);const e=s>0?east(f,48.4,8):west(f,-48.4,8);for(const {y0,y1,foot,head,...k} of rows)storey(m,e,19.2,y+y0,y+y1,ink,foot?{...k,n:4,foot:y+foot,head:y+head}:k);root(m,e,19.2,y,ink);line(m,e,[[-9.6,0],[9.6,0]],y+H,CORNICE,ink);line(m,e,[[-9.6,0],[9.6,0]],y+T,STRING,ink);for(const a of [-9,-4.8,0,4.8,9])pilaster(m,e,a,.42,y+T+1,y+H-.4,ink);rails(m,f,s>0?[[48.4,17],[48.4,-1]]:[[-48.4,-1],[-48.4,17]],y+H+2,ink,{gap:5,high:1.4});cover(m,f,s>0?block(33.6,48.4,-1.6,17.6):block(-48.4,-33.6,-1.6,17.6),y+H+2,'copper')}
}

// Schinkel's guardhouse of 1818: a Roman fort with a Doric porch.
export function guard(m,f,y,ink,year){
  const rows=[{y0:0,y1:.9,mould:PLINTH,rough:true,out:.5},{y0:.9,y1:7.4,w:.6,foot:2.4,head:4.8,frame:.2,rough:true},{y0:7.4,y1:8.8,mould:CORNICE,high:.5}],W=10.6
  fronts(m,f,block(-11,8,-W,W),y,ink,rows,{bay:5,skip:(g,l,i)=>i===1});cover(m,f,block(-11,8,-W,W),y+9)
  for(const a of [-8.8,5.9])for(const s of [-1,1]){const p=block(a-2.7,a+2.7,s*8.6-2.7,s*8.6+2.7);fronts(m,f,p,y,ink,[{y0:0,y1:9,rough:true},{y0:9,y1:9.7,mould:CORNICE,high:.45}]);cover(m,f,p,y+10.7)}
  const g=east(f,8.1);storey(m,g,11.8,y,y+7.4,ink,{at:[-4,0,4],w:.95,foot:y+.9,head:y+4.8,pane:SHADE,sill:false,deep:.6})
  box(m,g,-8.2,8.2,0,5.4,y-1,y+.8,ink);porch(m,g,16.4,y+.8,y+6.9,6,ink,{r:.56,deep:5.4,beam:1.9,rise:2.7,back:1,draw:doric});for(let i=0;i<10;i++)figure(m,g,(i-4.5)*1.66,5.45,y+7.3,.95,ink);stairs(m,move(g,0,5.4),16.4,y,.8,1.6,3,GRANITE)
  if(year>=1822)for(const s of [-1,1]){const p=move(f,18,s*16);box(m,p,-1.1,1.1,-1.1,1.1,y-1,y+.5,'marble');box(m,p,-.85,.85,-.85,.85,y+.5,y+2.9,'marble');statue(m,p.x,p.z,y+2.9,2.9,'marble',{turn:Math.atan2(f.ux,f.uz)})}
}

// Waesemann's town hall of red brick, 1861 to 1869: tall round arches, a frieze of terracotta, the tower like that of Laon.
export function redhall(m,f,y,h,ink){
  const TERRA=[.70,.40,.28],H=24.4,A=49.5,B=44.5,rows=[{y0:0,y1:1.4,rough:false,mould:PLINTH,out:.6,ink:GRANITE,ink2:GRANITE},{y0:1.4,y1:8.6,w:1.25,foot:2.6,head:7.4,arch:true,frame:.4,mould:STRING,ink2:TERRA},{y0:8.6,y1:10.6,mould:STRING,ink2:TERRA},{y0:10.6,y1:H-3,w:1.35,foot:11.6,head:19.6,arch:true,frame:.5,deep:.8},{y0:H-3,y1:H,w:.45,foot:H-2.5,head:H-.9,frame:.12,sill:false,mould:CORNICE,ink2:TERRA}]
  const g=north(f,-B),gaps=gapped(-A,A,-B,B,7.6,[2]);for(const p of gaps){fronts(m,f,p,y,ink,rows,{bay:5});around(f,p,(w,l)=>{const n=Math.round(l/5);for(let i=0;i<=n;i++){const a=Math.max(-l/2+.4,Math.min(l/2-.4,-l/2+l*i/n));box(m,w,a-.42,a+.42,0,.42,y,y+H,ink);box(small(m),w,a-.3,a+.3,0,.5,y+H+2.2,y+H+4.4,ink)}});rails(m,f,p,y+H+2.2,ink,{gap:5})}
  const hole=([a0,a1,b0,b1])=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>at2(f,...q)),courts=[[-36,-7,5,31],[7,36,5,31],[-36,-7,-31,-5],[7,36,-31,-5]];extrude(m,{ring:hole([-A,A,-B,B]),holes:courts.map(hole)},y+H+1.8,y+H+2.2,ink,'lead')
  for(const [a0,a1,b0,b1] of courts)around(f,[...block(a0,a1,b0,b1)].reverse(),(w,l)=>{for(const [v0,v1,u,q] of [[0,9,2.6,7.4],[9,H+2,11.6,19.6]])storey(m,w,l,y+v0,y+v1,ink,{n:Math.round(l/5),w:1.2,foot:y+u,head:y+q,arch:true,frame:0,sill:false})})
  for(const s of [-1,1])for(const t of [-1,1]){const p=block(s*A-5.4,s*A+5.4,t*B-5.4,t*B+5.4),q=block(s*(A-4.6)-5.4,s*(A-4.6)+5.4,t*(B-4.6)-5.4,t*(B-4.6)+5.4);fronts(m,f,q,y,ink,[...rows.slice(0,4),{y0:H-3,y1:H+3,w:.9,foot:H-1.4,head:H+1.6,arch:true,frame:.3,mould:CORNICE,ink2:TERRA}],{bay:5});cover(m,f,q,y+H+5);rails(m,f,q,y+H+5,ink,{gap:5})}
  // The tower: a great portal, tall blind arches, a clock on each side between open turrets.
  const t=move(f,0,-B+5.4),S=7.6,top=43;around(t,block(-S,S,-S,S),(w,l,i)=>{root(m,w,l,y,ink);const front=i===2;storey(m,w,l,y,y+13.4,ink,front?{at:[0],w:2.9,foot:y+.2,head:y+10.6,arch:true,frame:.9,deep:2.4,pane:SHADE,sill:false}:{});storey(m,w,l,y+13.4,y+27.4,ink,front?{n:3,w:1.2,foot:y+15.4,head:y+24,arch:true,frame:.45}:{});storey(m,w,l,y+27.4,y+top,ink,{n:3,w:1.15,foot:y+30,head:y+39,arch:true,frame:.4,deep:.8})
    for(const s of [-1,1])box(m,w,s*(S-.6)-.6,s*(S-.6)+.6,-.6,.55,y,y+top,ink)
    // Clock storey and the open one above it.
    const c=move(w,0,-1.7),L=l-3.4;storey(m,c,L,y+top,y+56.4,ink,{n:3,w:.95,foot:y+top+2,head:y+53,arch:true,frame:.3,deep:1.2,pane:SHADE});storey(m,c,L,y+56.4,y+67.6,ink,{at:[-3.6,3.6],w:.8,foot:y+58,head:y+65,arch:true,frame:.3,deep:1.2,pane:SHADE});spunFace(m,c,y+61.6,2.3);railing(m,c,L,y+69.4,ink,{gap:2.4})})
  for(const [v,k] of [[13,.9],[27,.9],[top-.8,1.2]])line(m,t,block(-S,S,-S,S),y+v,k>1?CORNICE:STRING,TERRA,k);for(const v of [56,67.4])line(m,t,block(-S+1.7,S-1.7,-S+1.7,S-1.7),y+v,CORNICE,TERRA,.9);lid(m,{ring:block(-S,S,-S,S).slice(0,-1).map(q=>at2(t,...q))},y+top+1.6,'lead');cover(m,t,block(-S+1.7,S-1.7,-S+1.7,S-1.7),y+69.4)
  for(const s of [-1,1])for(const u of [-1,1]){const c=move(t,s*(S-1.5),u*(S-1.5));for(const [v0,v1] of [[top+1.6,54.6],[56,66]]){spun(m,c.x,c.z,y,[[1.7,v0],[1.7,v0+1]],ink,8);compass(c,8,q=>column(m,...at2(q,1.25,0),.24,y+v0+1,y+v1-.6,ink,6,false));spun(m,c.x,c.z,y,[[.75,v0+1],[.75,v1]],ink,6);spun(m,c.x,c.z,y,[[1.7,v1-.6],[1.9,v1],[1.9,v1+.6],[1.5,v1+.8]],TERRA,8)}spun(m,c.x,c.z,y,[[1.5,66.8],[1.5,70],[1.8,70.2],[0,71]],ink,8)}
  spun(m,t.x,t.z,y,[[2.2,69.4],[2.2,71],[.4,72],[.3,h],[.12,h+16]],'marble',8)
}
function spunFace(m,w,y,r){const at=flat(w,.14);for(let i=0;i<24;i++){const c=(k,q)=>[q*Math.cos(k/12*Math.PI),y+q*Math.sin(k/12*Math.PI)];m.tri(at(0,y,0),at(...c(i,r),0),at(...c(i+1,r),0),'marble');m.quad(at(...c(i,r),-.1),at(...c(i,r*1.18),-.1),at(...c(i+1,r*1.18),-.1),at(...c(i+1,r),-.1),[.70,.40,.28])}for(const [a,b,c,d] of [[-.09,.09,-.3,r*.8],[-.1,.1,-.3,r*.55]])box(m,w,c<0&&d<r*.6?0:a,d<r*.6?d:b,.14,.24,d<r*.6?y-.1:y,d<r*.6?y+.1:y+d,SHADE)}

// Wallot's Reichstag of 1894, lighter than in the gallery of castles. The dome burned out in 1933.
export function parliament(m,f,y,ink,year){
  const A=66,B=46,FOOT=7.2,HEAD=23.4,H=27.2,p=small(m)
  const rows=[{y0:0,y1:1.6,rough:true,mould:PLINTH,out:1},{y0:1.6,y1:6.2,w:1.05,foot:2.4,head:5.2,arch:false,rough:true,mould:STRING,high:1.1},{y0:6.2,y1:16.6,w:1.55,foot:8.4,head:15,arch:true,key:true,frame:.45,deep:.9},{y0:16.6,y1:HEAD,w:1.15,foot:18.2,head:21.8,hoods:'flat'},{y0:HEAD,y1:HEAD+1.4,mould:CORNICE,high:1.15}]
  const sides=gapped(-A,A,-B,B,18,[2]);for(const l of sides){fronts(m,f,l,y,ink,rows,{bay:7.2});around(f,l,(g,w)=>{const n=Math.round(w/7.2);for(let i=0;i<=n;i++)post(m,g,Math.max(-w/2+1,Math.min(w/2-1,-w/2+w*i/n)),.35,.85,y+FOOT,y+HEAD,ink,12)});rails(m,f,l,y+H,ink,{gap:7.2,high:1.5})}
  const ring=([a0,a1,b0,b1])=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>at2(f,...q)),courts=[[-44,-20,-26,26],[20,44,-26,26]];extrude(m,{ring:ring([-A,A,-B,B]),holes:courts.map(ring)},y+H-.4,y+H,ink,'copper')
  for(const [a0,a1,b0,b1] of courts)around(f,[...block(a0,a1,b0,b1)].reverse(),(g,l)=>{for(const [v0,v1,a,b] of [[0,8,2.6,6.2],[8,H,10,16.6]])storey(m,g,l,y+v0,y+v1,ink,{n:Math.round(l/6),w:1.2,foot:y+a,head:y+b,arch:true,frame:0,sill:false})})
  // Four towers, each with figures of the trades and arts at its corners.
  for(const s of [-1,1])for(const t of [-1,1]){const c=[s*57,t*37.4],w=10.4,q=block(c[0]-w,c[0]+w,c[1]-w,c[1]+w);fronts(m,f,q,y,ink,[...rows.slice(0,4),{y0:HEAD,y1:HEAD+1.4,mould:CORNICE,high:1.15},{y0:HEAD+1.4,y1:35.4,w:1.2,foot:29.4,head:33.4,arch:true,mould:CORNICE,high:1.1}],{bay:7,order:[FOOT,HEAD,.8,.5]});cover(m,f,q,y+37.8,ink)
    for(const u of [-1,1])for(const v of [-1,1]){const g=v>0?south(f,c[1]+v*(w-1.2),c[0]+u*(w-1.2)):north(f,c[1]+v*(w-1.2),c[0]+u*(w-1.2));box(m,g,-1,1,-1,1,y+37.8,y+39.2,ink);figure(m,g,0,0,y+39.2,4,ink)}const k=move(f,...c);box(m,k,-6,6,-6,6,y+37.8,y+40.6,ink,'copper');line(m,k,block(-6,6,-6,6),y+39.8,STRING,ink)}
  // The west front: six columns, "Dem deutschen Volke" from 1916, the arms in the gable, wide stairs with ramps.
  const g=north(f,-B);root(m,g,36,y,ink);storey(m,g,36,y,y+H,ink,{at:[-12.6,-6.3,0,6.3,12.6],w:1.7,foot:y+5.1,head:y+15.6,arch:true,key:true,frame:.5,deep:1.2,sill:false,pane:SHADE});for(const a of [-12.6,-6.3,0,6.3,12.6])box(p,g,a-1.7,a+1.7,0,.25,y+17.4,y+21,ink)
  box(m,g,-18,18,0,10,y-1,y+5,ink);porch(m,g,35,y+5,y+21,6,ink,{r:1.18,deep:9.4,beam:3.8,rise:6.6,sides:1,roof:'copper',back:4});if(year>=1917)box(p,g,-10,10,9.4,9.5,y+22,y+23,[.36,.34,.28]);const e=move(g,0,9);trophy(m,e,0,-.6,y+32,3.4,ink);for(const s of [-1,1]){stairs(m,move(g,0,10),26,y,5,s>0?14:.1,s>0?14:1,GRANITE);box(m,g,s*15.6-2.4,s*15.6+2.4,9.6,20,y-1,y+5,ink);figure(m,g,s*15.6,18.6,y+5,3.2,BRONZE)}
  // The block under the dome, and the dome of steel and glass.
  const d=f,r=15,p2=p,STEEL=[.42,.46,.46];fronts(m,f,block(-r-3,r+3,-r-1,r+1),y,ink,[{y0:H-.4,y1:35,w:1.2,foot:29.4,head:33.6,arch:true,mould:CORNICE,high:.9}],{bay:4.6,foot:false});cover(m,f,block(-r-3,r+3,-r-1,r+1),y+37)
  const q=[[r,37],[r*.98,45],[r*.84,53],[r*.6,59],[r*.32,63]];q.slice(1).forEach(([r1,q1],k)=>{const [r0,q0]=q[k],c=(r,v)=>[[-r,-r*1.14],[r,-r*1.14],[r,r*1.14],[-r,r*1.14]].map(([a,b])=>put(d,a,b,y+v)),u=c(r0,q0),v=c(r1,q1);u.forEach((p,i)=>{const n=(i+1)%4;m.quad(u[n],p,v[i],v[n],year<1933?'glass':SHADE);const mix=(a,b,t)=>a.map((c,j)=>c+(b[j]-c)*t),out=c=>[c[0]+(c[0]-d.x)*.012,c[1]+.12,c[2]+(c[2]-d.z)*.012],bar=(a,b,c,e)=>p2.quad(out(a),out(b),out(c),out(e),STEEL);for(let t=1;t<10;t++){const w=.006;bar(mix(u[n],p,t/10-w),mix(u[n],p,t/10+w),mix(v[n],v[i],t/10+w),mix(v[n],v[i],t/10-w))}for(const t of [.02,.5]){bar(mix(u[n],v[n],t),mix(p,v[i],t),mix(p,v[i],t+.035),mix(u[n],v[n],t+.035))}});for(const i of [-1,1])for(const j of [-1,1]){const a=put(d,i*r0,j*r0*1.14,y+q0),b=put(d,i*r1,j*r1*1.14,y+q1),t=.5,x=v=>[v[0]+t,v[1],v[2]+t],z=v=>[v[0]-t,v[1]+.3,v[2]-t];m.quad(z(a),x(a),x(b),z(b),'gilt');m.quad(x(a),z(a),z(b),x(b),'gilt')}})
  lathe(m,d.x,d.z,[[4.4,y+63],[4.6,y+64,'gilt'],[2.8,y+64,'gilt'],[2.8,y+69,'gilt',ARCADE,8],[3.4,y+70,'gilt'],[1.4,y+72.6,'gilt'],[0,y+75,'gilt']],12)
}

// Knoblauch and Stüler's synagogue of 1866: yellow brick with red bands, and a dome with golden ribs.
export function newsynagogue(m,f,y,h){
  const ink=[.76,.56,.36],RED=[.60,.31,.22],roof=[.33,.46,.46],e=move(f,41,0),{x,z}=move(e,-7,0),p=small(m)
  // The great hall behind, tall windows between buttresses under an iron roof.
  for(const l of [[[-46,15],[27,15]],[[27,-15],[-46,-15]],[[-46,-15],[-46,15]]]){fronts(m,f,l,y,ink,[{y0:0,y1:6,w:.8,foot:2,head:4.6,arch:true,mould:STRING,ink2:RED},{y0:6,y1:19,w:1.5,foot:7.6,head:16.8,arch:true,frame:.4,mould:CORNICE,high:.6}],{bay:6});around(f,l,(g,w)=>{const n=Math.round(w/6);for(let i=0;i<=n;i++)box(m,g,-w/2+w*i/n-.45,-w/2+w*i/n+.45,-.4,.6,y,y+19.6,ink)})}
  gabled(m,west(f,-46),31,y+20.2,5,0,73,ink,{relief:false})
  // The street front between two octagonal towers.
  const g=east(e,2),L=16.6,bands=[2.4,4.4,8.6,10.6,12.6,16.4,18.4];root(m,g,29,y,ink);storey(m,g,L,y,y+7.6,ink,{at:[-4.6,0,4.6],w:1.5,foot:y+.3,head:y+6,arch:true,frame:.45,deep:1.4,pane:SHADE,sill:false});storey(m,g,L,y+7.6,y+15,ink,{at:[-4.6,0,4.6],w:1.55,foot:y+8.8,head:y+13.8,arch:true,frame:.4});storey(m,g,L,y+15,y+21,ink,{n:7,w:.62,foot:y+16.2,head:y+19.4,arch:true,frame:.2})
  for(const a of [-7.2,-2.3,2.3,7.2])post(m,g,a,.3,.28,y+.3,y+4.6,GRANITE,8);for(const v of [7.4,14.8])line(m,g,[[-L/2,0],[L/2,0]],y+v,STRING,RED,.8);line(m,g,[[-L/2,0],[L/2,0]],y+19.8,CORNICE,ink,.6);for(let i=0;i<13;i++)box(p,g,-L/2+.4+i*1.3,-L/2+1.1+i*1.3,-.5,.1,y+21,y+22,ink);box(m,e,-14,1.4,-L/2,L/2,y+20.4,y+21,ink,'lead')
  for(const s of [-1,1]){const w=s>0?south(e,14.4,-6):north(e,-14.4,-6);for(const [v0,v1,a,b] of [[0,7.6,2,6],[7.6,15,8.8,13.8],[15,21,16.2,19.4]])storey(m,w,16,y+v0,y+v1,ink,{n:3,w:1.1,foot:y+a,head:y+b,arch:true});box(m,e,-14,1.4,...(s>0?[8.2,14.4]:[-14.4,-8.2]),y+20,y+21,ink,'lead')
    const t=move(e,-1,s*11.4),q=block(-3.1,3.1,-3.1,3.1);around(t,q,(k,l)=>{root(m,k,l,y,ink);storey(m,k,l,y,y+7.6,ink,{w:1.05,foot:y+2,head:y+6,arch:true});storey(m,k,l,y+7.6,y+15,ink,{w:1.05,foot:y+8.8,head:y+13.6,arch:true});storey(m,k,l,y+15,y+24,ink,{n:2,w:.6,foot:y+17,head:y+22,arch:true,frame:.2});for(const v of bands)box(p,k,-l/2,l/2,0,.05,y+v,y+v+.35,RED)});for(const [v,k] of [[7.4,.8],[14.8,.8],[22.6,1]])line(m,t,q,y+v,k===1?CORNICE:STRING,k===1?ink:RED,k===1?.65:k);cover(m,t,q,y+24,ink)
    // An open crown of eight columns with an onion dome.
    spun(m,t.x,t.z,y,[[2.9,24],[2.9,24.8]],ink,8);compass(t,8,k=>{post(m,look(k,2.5),0,0,.26,y+24.8,y+28.6,GRANITE,8)},Math.PI/8);spun(m,t.x,t.z,y,[[1.5,24.8],[1.5,28.6]],SHADE,8);spun(m,t.x,t.z,y,[[2.9,28.6],[3.3,29.2],[3.3,29.6]],ink,8);vault(m,t.x,t.z,y+29.6,[[3.1,0],[3.6,1.4],[3.4,3],[2.4,4.9],[1.1,6.2],[.35,7.2]],roof,16);compass(t,8,k=>rib(m,k,y+29.6,[[3.1,0],[3.6,1.4],[3.4,3],[2.4,4.9],[1.1,6.2],[.35,7.2]],.12,'gilt',.12));spun(m,t.x,t.z,y,[[.35,36.6],[.5,37.2],[.12,37.8],[0,39.4]],'gilt',8)}
  // The drum with its ring of windows, and the great dome.
  spun(m,x,z,y,[[7.6,20.6],[7.6,22.4]],ink,20);const D=move(e,-7,0),n=16;compass(D,n,k=>{const w=look(k,7.4*Math.cos(Math.PI/n)),l=2*7.4*Math.sin(Math.PI/n);storey(m,w,l,y+22.4,y+29,ink,{w:.72,foot:y+23.4,head:y+27.6,arch:true,frame:.2,sill:false});post(m,look(k,7.5),l/2,0,.2,y+22.6,y+28.4,GRANITE,6)})
  const rows=[[8.2,0],[8.8,2.2],[8.7,4.8],[7.9,7.8],[6.2,10.8],[3.8,13.2],[1.6,14.9]];spun(m,x,z,y,[[7.4,29],[8.2,29.4],[8.2,30]],'gilt',24);vault(m,x,z,y+30,rows,roof,32);compass(D,16,k=>rib(m,k,y+30,rows,.2,'gilt',.14));for(const v of [2.2,7.8])spun(p,x,z,y,[[v<3?8.95:8.05,30+v-.2],[v<3?8.95:8.05,30+v+.2]],'gilt',32)
  spun(m,x,z,y,[[1.6,44.9],[1.9,45.2],[1.9,45.6],[1.3,45.7],[1.3,47.4],[1.7,47.7],[1.2,48.8],[.3,49.6],[.1,h]],'gilt',12)
}
